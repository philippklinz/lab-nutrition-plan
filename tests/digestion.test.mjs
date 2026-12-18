import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import model from '../digestion-model.js';
import geometry from '../digestion-charts.js';
import assessment from '../assessment.js';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const values = (html, pattern) => [...html.matchAll(pattern)].map(match => match[1]);
const { charts } = geometry;
const groups = ['foundations','gastric','intestinal','absorption','systems'];
const content = (name, lang) => JSON.parse(read(`locales/digestion/${name}.${lang}.json`));
const lessons = lang => groups.flatMap(group => content(group,lang));
const chapters = lessons('de').map(row => row.id);

const organs = ['mouth','pharynx','oesophagus','stomach','small','large','rectum',
  'salivary','liver','gallbladder','pancreas'];
const views = ['layers','swallowing','signals','lymph','vitamins'];

for (const [lang,file,next] of [
  ['de','01_verdauung.html','02_stoffwechsel.html'],
  ['en','01_digestion.html','02_metabolism.html']
]) {
  const html = read(file);

  test(lang+' · readers can follow every chapter and continue into metabolism', () => {
    assert.equal(chapters.length,32);
    assert.deepEqual(values(html, /<section class="chapter" id="([^"]+)"/g), [...chapters,'assessment']);
    assert.deepEqual(chapters.slice(0,3),['digestion','atlas','layers']);
    assert.equal(chapters.at(-1),'evidence');
    assert.doesNotMatch(html, /undefined|NaN|\{\{/);
    assert.ok(html.includes('href="'+next+'#metabolism"'));
    const ids = values(html, /\sid="([^"]+)"/g);
    const targets = new Set(ids);
    assert.equal(targets.size,ids.length);
    for (const id of values(html, /(?:href="#|aria-controls=")([^"]+)"/g)) assert.ok(targets.has(id),id);
  });

  test(lang+' · the eleven original organ links, annotated details and return routes survive in chapter 02', () => {
    const atlas = html.split('<section class="chapter" id="atlas"')[1].split('<section class="chapter"')[0];
    assert.deepEqual(values(atlas, /<article id="([^"]+)" class="portrait"/g),organs);
    assert.deepEqual(values(atlas, /<option value="([^"]+)"/g),organs);
    assert.deepEqual(values(atlas, /<a href="#([^"]+)" data-organ=/g),organs);
    assert.equal(values(atlas, /class="annotation"/g).length,33);
    const exits = [...organs.slice(1,7),'mouth','mouth','small','small','small'];
    assert.deepEqual(values(atlas, /class="mo-btn mo-btn-primary" href="#([^"]+)"/g),exits);
    for (const organ of organs) assert.ok(atlas.includes('id="shape-'+organ+'"'));
  });

  test(lang+' · every view has both an accessible control and a static caption', () => {
    const labels = content('figures',lang);
    assert.equal(values(html,/class="digestive-views"/g).length,views.length);
    for (const id of views) {
      const scenes = labels[id].slice(2);
      for (const [i,[name,caption]] of scenes.entries()) {
        const target = 'scene-'+id+'-'+i;
        assert.ok(html.includes('aria-controls="'+target+'">'+name+'</button>'));
        assert.ok(html.includes('id="'+target+'">'));
        assert.ok(html.includes(caption));
      }
    }
  });
}

test('the same course sequence, illustrations, controls and solutions appear in both editions', () => {
  for (const lang of ['de','en']) {
    const rows = lessons(lang);
    const labels = content('figures',lang);
    const tasks = content('experiments',lang);
    assert.deepEqual(rows.map(row => row.id),chapters);
    assert.deepEqual(Object.keys(labels),chapters.filter(id => id !== 'atlas'));
    assert.deepEqual(Object.keys(tasks),Object.keys(model.controls));
    const page = read(lang==='de' ? '01_verdauung.html' : '01_digestion.html');
    const [main,last] = page.split('<section class="chapter" id="assessment"');
    assert.equal(values(main,/ data-experiment\b/g).length,20);
    assert.equal(values(main,/ data-adjust="/g).length,20);
    assert.doesNotMatch(main,/class="exam-level"/);
    assert.equal(values(last,/class="exam-level"/g).length,3);
    assert.equal(values(last,/data-feedback>/g).length,30);
    assert.doesNotMatch(last,/<section class="chapter"/);
    const sections = main.split('<section class="chapter"').slice(1);
    rows.forEach(({id,steps,example,check,sources,related},i) => {
      assert.ok(steps.length>=3 && example.length===2 && check.length===2);
      assert.ok(sources.length && related.length && sources.every(([,url])=>url.startsWith('https:')));
      const section = sections[i];
      for (const part of ['class="digestive-check"','class="notes"','href="https://']) {
        assert.ok(section.includes(part),id);
      }
      if (!tasks[id]) return;
      assert.ok(tasks[id].solution && section.includes('class="digestive-solution"'),id);
      const result = model.calculate[id](model.initial(id));
      for (const input of model.controls[id]) assert.ok(tasks[id][input.key]);
      for (const [key,value] of Object.entries(result)) {
        assert.ok(tasks[id][key]);
        assert.ok(section.includes(`data-reading="${key}">${model.formatter(lang)(value)}</span>`));
      }
    });
  }
});

test('each allowed control setting gives finite results and a matching chart', () => {
  for (const [id,controls] of Object.entries(model.controls)) {
    const params = model.initial(id);
    function verify(index) {
      if (index === controls.length) {
        const r = model.calculate[id](params);
        assert.deepEqual(Object.keys(r),Object.keys(model.units[id]));
        assert.ok(Object.values(r).every(Number.isFinite),id);
        const drawing = charts[id](params,r);
        assert.ok(drawing.length);
        assert.doesNotMatch(drawing,/NaN|Infinity|undefined|(?:width|height)="-/);
        return;
      }
      const {key,min,max,step} = controls[index];
      for (let k=0;k<=Math.round((max-min)/step);k++) {
        params[key]=min+k*step;
        verify(index+1);
      }
    }
    verify(0);
  }
});

const calc = model.calculate;
const near = (a,b) => assert.ok(Math.abs(a-b)<1e-8, a+' ≠ '+b);

test('subdivision and emulsification conserve volume while exposing new surfaces', () => {
  for (let n=1;n<=4;n++) {
    const r=calc.chewing({n});
    near(r.pieces*r.edge**3,8);
    near(r.surface,6*r.pieces*r.edge**2);
    assert.equal(r.volume,8);
  }
  for (let halvings=0;halvings<=2;halvings++) {
    const r=calc.emulsion({halvings});
    near(r.radius**3*r.droplets,80**3);
    near(r.radius**2*r.droplets,r.relative*80**2);
  }
});

test('each cut removes a link, whereas only certain cuts release a single unit', () => {
  for (const [chain,size,free] of [['saliva',12,[0,0,0,0]],['peptides',10,[0,0,0,1,2]]]) {
    free.forEach((singles,cuts) => {
      assert.deepEqual(calc[chain]({cuts}),{fragments:cuts+1,links:size-1-cuts,singles});
    });
  }
});

test('the moving constriction ends at the segment boundary and a half-time applies to the remainder', () => {
  assert.deepEqual(calc.waves({speed:4,seconds:3}),{distance:12,travel:5});
  assert.equal(calc.waves({speed:4,seconds:8}).distance,20);
  for (let minutes=0;minutes<=90;minutes+=5) {
    const r=calc.emptying({minutes});
    near(r.delivered+r.remaining,100);
    near(calc.emptying({minutes:minutes+30}).remaining,r.remaining/2);
  }
});

test('acid activity and stoichiometric neutralisation use different scales', () => {
  assert.equal(calc.acidity({ph:2}).ratio/calc.acidity({ph:5}).ratio,1000);
  for (let base=0;base<=10;base++) {
    const r=calc.neutral({base});
    assert.equal(r.reacted+r.acidLeft,6);
    assert.equal(r.reacted+r.baseLeft,base);
    assert.equal(r.acidLeft*r.baseLeft,0);
  }
});

test('hydrolysis includes water and conserves glucose units, glycerol and fatty acid residues', () => {
  for (let converted=0;converted<=10;converted++) {
    const r=calc.hydrolysis({converted});
    assert.equal(r.maltoseMass+r.waterMass,r.glucoseMass);
    assert.equal(r.glucose+2*(10-converted),20);
    assert.equal(r.glucoseMass,180*r.glucose);
  }
  for (let split=0;split<=6;split++) {
    const r=calc.lipolysis({split});
    assert.equal(r.intact+r.mono,6);
    assert.equal(3*r.intact+r.mono+r.fatty,18);
    assert.equal(r.water,r.fatty);
  }
});

test('only the sides add surface, diffusion reverses and uptake approaches saturation', () => {
  near(calc.area({count:8,height:1}).total,1+0.8*Math.PI);
  assert.equal(calc.area({count:0,height:1}).total,1);
  assert.equal(calc.diffusion({left:3}).net,0);
  near(calc.diffusion({left:1}).net,-calc.diffusion({left:5}).net);
  assert.deepEqual(calc.sugars({concentration:3}),{rate:6,fraction:50});
  assert.equal(calc.sugars({concentration:6}).rate,8);
  assert.ok(calc.sugars({concentration:18}).rate<12);
});

test('sodium is pumped back in threes and peptide uptake preserves amino acid count', () => {
  for (const glucose of [3,6,9,12]) {
    const r=calc.sodium({glucose});
    assert.equal(r.imported,2*glucose);
    assert.equal(3*r.cost,r.imported);
    assert.equal(r.potassium,2*r.cost);
  }
  for (let triples=0;triples<=4;triples++) {
    const r=calc.nitrogen({triples});
    assert.equal(r.single+3*triples,12);
    assert.equal(r.particles,r.single+triples);
    assert.equal(r.released,12);
  }
});

test('water and fermentation balances distinguish secretion, uptake and outflow', () => {
  for (const small of [6.5,7,7.5]) for (const large of [1,1.4,1.5]) {
    const r=calc.water({small,large});
    near(r.toColon,large+r.left);
    near(r.total-7,2-r.left);
  }
  for (let absorbed=60;absorbed<=95;absorbed++) {
    const r=calc.acids({absorbed});
    assert.equal(r.out+5+absorbed,100);
  }
});

test('daily count windows bound the mean and marker ratios scale sample amounts', () => {
  const transit=calc.passage({early:2});
  near(transit.mean,50.4);
  near(transit.lower,26.4);
  near(transit.mean-calc.passage({early:3}).mean,4.8);
  assert.deepEqual(calc.marker({sample:4}),{outflow:8,disappearance:72,apparent:90});
  assert.equal(calc.marker({sample:8}).apparent,80);
});

test('distinct dietary inflows can yield identical glucose curves', () => {
  for (const gut of [1,2,3]) {
    const r=calc.evidence({gut,removal:gut+1});
    assert.equal(r.change,0);
    assert.equal(r.final,25);
  }
  assert.equal(calc.evidence({gut:3,removal:1}).final,55);
  assert.equal(calc.evidence({gut:1,removal:4}).final,5);
});

test('final tests share their marking keys, review links and point budgets', () => {
  const tests = lang => content('assessment',lang);
  const keys = lang => tests(lang).map(level=>[level.id,level.tasks.map(task=>[
    task.chapter,task.options?.length,task.correct,task.answer,task.tolerance,task.rubric?.length,task.table?.length
  ])]);
  assert.deepEqual(keys('de'),keys('en'));
  for (const lang of ['de','en']) {
    const levels = tests(lang);
    assert.deepEqual(levels.map(level=>level.tasks.length),[10,10,10]);
    assert.deepEqual(levels.map(level=>level.tasks.reduce((n,t)=>n+(t.rubric?.length||1),0)),[14,17,30]);
    const tasks = levels.flatMap(level=>level.tasks);
    assert.equal(new Set(tasks.map(t=>t.chapter)).size,30);
    for (const task of tasks) {
      assert.ok(chapters.includes(task.chapter) && task.prompt && task.solution);
      assert.equal([task.rubric,task.options,Number.isFinite(task.answer)].filter(Boolean).length,1);
      if (task.rubric) assert.ok(task.rubric.length && task.rubric.every(Boolean));
      if (task.options) assert.ok(task.options[task.correct]);
    }
    const numeric = tasks.filter(task=>Number.isFinite(task.answer));
    const expected = [27*6,18/3,10**(5-2),500*0.5**(60/20),
      1.71/342*0.8*2*180,1+8*2*Math.PI*0.04*0.75,2*(27+9)/3];
    assert.equal(numeric.length,expected.length);
    numeric.forEach(({answer,tolerance,chapter},i) =>
      assert.ok(assessment.within(String(expected[i]),answer,tolerance),chapter));
  }
});
