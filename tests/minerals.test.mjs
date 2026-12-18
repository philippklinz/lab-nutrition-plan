import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import model from '../minerals-model.js';
import geometry from '../minerals-charts.js';
import assessment from '../assessment.js';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const values = (html, pattern) => [...html.matchAll(pattern)].map(match => match[1]);
const { charts } = geometry;
const groups = ['foundations','iron','calcium','trace','evidence'];
const content = (name, lang) => JSON.parse(read(`locales/minerals/${name}.${lang}.json`));
const lessons = lang => groups.flatMap(group => content(group,lang));
const chapters = lessons('de').map(row => row.id);

const views = ['ferritin','muscle','copper','fluoride','availability','evidence'];

for (const [lang,file] of [['de','08_mineralstoffe.html'],['en','08_minerals.html']]) {
  const html = read(file);

  test(lang+' · a complete reading path with valid chapter and control targets', () => {
    assert.equal(chapters.length,40);
    assert.deepEqual(values(html, /<section class="chapter" id="([^"]+)"/g), [...chapters,'assessment']);
    assert.deepEqual(chapters.slice(0,3),['mineral','elements','charge']);
    assert.equal(chapters.at(-1),'evidence');
    assert.doesNotMatch(html, /undefined|NaN|\{\{/);
    const ids = values(html, /\sid="([^"]+)"/g);
    const targets = new Set(ids);
    assert.equal(targets.size,ids.length);
    for (const id of values(html, /(?:href="#|aria-controls=")([^"]+)"/g)) assert.ok(targets.has(id),id);
  });

  test(lang+' · all 17 entries point to the chapter for their element', () => {
    const {major,trace,context} = JSON.parse(read(`locales/minerals.${lang}.json`)).directory;
    const directory = html.split('<nav class="mineral-index"')[1].split('</nav>')[0];
    const entries = [...major,...trace,...context];
    assert.deepEqual(major.map(row=>row[1]),['Ca','P','Mg','Na','K','Cl','S']);
    assert.deepEqual(trace.map(row=>row[1]),['Fe','Zn','Cu','I','Se','Mn','Mo']);
    assert.deepEqual(context.map(row=>row[1]),['F','Cr','Co']);
    assert.deepEqual(values(directory, /href="#([^"]+)"/g),[
      'calcium','phosphate','magnesium','electrolytes','electrolytes','electrolytes','molybdenum',
      'release','zinc','copper','iodine','selenium','manganese','molybdenum','fluoride','boundaries','boundaries'
    ]);
    for (const [id,code,name] of entries) {
      const number=String(chapters.indexOf(id)+1).padStart(2,'0');
      assert.ok(directory.includes(`href="#${id}"><b>${code}</b><span>${name}</span><small>${number}</small>`));
    }
  });

  test(lang+' · distinguish the original amounts, event rates and adjusted estimate', () => {
    const format = model.formatter(lang);
    const view = id => html.split(`id="scene-${id}">`)[1].split('</svg>')[0];
    for (const rate of [0.051,0.276]) assert.ok(view('availability-1').includes(format(200*rate)+' mg'));
    assert.equal(values(view('availability-0'),/200 mg</g).length,2);
    for (const rate of [29.14,33.65]) assert.ok(view('evidence-0').includes(format(rate)));
    for (const value of [0.86,0.77,0.96]) assert.ok(view('evidence-1').includes(format(value)));
  });

  test(lang+' · every view has both an accessible control and a static caption', () => {
    const labels = content('figures',lang);
    assert.equal(values(html,/class="mineral-views"/g).length,views.length);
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
    assert.deepEqual(Object.keys(labels),chapters);
    assert.deepEqual(Object.keys(tasks),Object.keys(model.controls));
    const page = read(lang==='de' ? '08_mineralstoffe.html' : '08_minerals.html');
    const [main,last] = page.split('<section class="chapter" id="assessment"');
    assert.equal(values(main,/ data-experiment\b/g).length,30);
    assert.equal(values(main,/ data-adjust="/g).length,30);
    assert.doesNotMatch(main,/class="exam-level"/);
    assert.equal(values(last,/class="exam-level"/g).length,3);
    assert.equal(values(last,/data-feedback>/g).length,30);
    assert.doesNotMatch(last,/<section class="chapter"/);
    const sections = main.split('<section class="chapter"').slice(1);
    rows.forEach(({id,steps,example,check,sources,related},i) => {
      assert.ok(steps.length>=3 && example.length===2 && check.length===2);
      assert.ok(sources.length && related.length && sources.every(([,url])=>url.startsWith('https:')));
      const section = sections[i];
      for (const part of ['class="mineral-check"','class="notes"','href="https://']) {
        assert.ok(section.includes(part),id);
      }
      if (!tasks[id]) return;
      assert.ok(tasks[id].solution && section.includes('class="mineral-solution"'),id);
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
const close = (actual,expected) => assert.ok(Math.abs(actual-expected)<1e-6,`${actual} ≠ ${expected}`);

test('charge, mass, particles and dilution stay consistent', () => {
  for (let lost=0;lost<=3;lost++) {
    const {electrons,charge} = calc.charge({lost});
    assert.equal(electrons+charge,26);
  }
  for (let formula=1;formula<=6;formula++) {
    const {calcium,chloride,positive,negative} = calc.salts({formula});
    assert.equal(positive+negative,0);
    assert.equal(2*calcium,chloride);
  }
  const sample = calc.mole({mass:200});
  close(sample.calcium,5);
  close(sample.magnesium*24.3,200);
  assert.deepEqual(calc.fraction({mass:750}),{calcium:300,remainder:450});
  for (let i=0;i<=15;i++) {
    const {volume,concentration,equivalents} = calc.concentration({added:i/10});
    close(volume*concentration,2);
    close(volume*equivalents,4);
  }
});

test('mean binding and reversible oxygen loading have their own half-saturation points', () => {
  assert.deepEqual(calc.binding({free:2}),{percent:50,occupied:6,vacant:6});
  assert.equal(calc.binding({free:6}).occupied,9);
  for (let half=20;half<=36;half++) {
    close(calc.affinity({pressure:half,half}).remaining,50);
    close(calc.affinity({pressure:100,half}).delivered,0);
    close(calc.affinity({pressure:0,half}).remaining,0);
  }
  close(calc.affinity({pressure:40,half:26}).delivered,20.78826048);
});

test('released, exported, protein-bound and reused iron are distinct quantities', () => {
  assert.deepEqual(calc.release({freed:60,fraction:25}),{available:6,entered:1.5,left:8.5});
  const gut = calc.enterocyte({passed:60});
  assert.equal(gut.exported,12);
  assert.equal(gut.outside+gut.retained+gut.exported,100);
  assert.deepEqual(calc.hepcidin({removed:4}),{active:6,capacity:12});
  assert.deepEqual(calc.transferrin({bound:6}),{vacant:18,saturation:25});
  for (let molecules=1;molecules<=6;molecules++) {
    for (let oxygen=0;oxygen<=24;oxygen++) {
      const {bound,free,spare}=calc.haem({molecules,oxygen});
      assert.equal(bound+free,4*molecules);
      assert.equal(bound+spare,oxygen);
      assert.equal(free*spare,0);
    }
  }
  for (let reused=0;reused<=25;reused++) {
    assert.equal(calc.recycling({reused,absorbed:1}).change,0);
  }
});

test('mineral and charge balance in plasma, ideal apatite, bone and kidney', () => {
  const {free,other}=calc.calcium({percent:40});
  close(free,0.96);
  close(free+other,2.4);
  assert.deepEqual(calc.phosphate({groups:5}),{mass:475,phosphorus:155,oxygen:320});
  for (let calcium=0;calcium<=50;calcium++) {
    for (let phosphate=0;phosphate<=30;phosphate++) {
      const {units,caLeft,pLeft,hydroxide}=calc.apatite({calcium,phosphate});
      assert.ok(caLeft>=0 && pLeft>=0 && (caLeft<10 || pLeft<6));
      assert.equal(caLeft+units*10,calcium);
      assert.equal(pLeft+units*6,phosphate);
      assert.equal(2*(calcium-caLeft)-3*(phosphate-pLeft)-hydroxide,0);
    }
  }
  assert.deepEqual(calc.remodelling({removed:12,formed:10}),{change:-2,total:998,moved:22});
  assert.equal(calc.regulation({recovered:99.5}).lost,0.5);
  assert.deepEqual(calc.signal({peak:1}),{factor:10,rise:0.9});
  assert.deepEqual(calc.magnesium({atp:8,ions:5}),{pairs:5,spareAtp:3,spareMg:0});
});

test('trace element models preserve atoms, electrons and the number of sites', () => {
  assert.deepEqual(calc.zinc({available:12}),{occupied:8,vacant:0,extra:4});
  assert.equal(calc.iodine({four:4,three:3}).total,25);
  for (let converted=0;converted<=6;converted++) {
    const {active,reverse,released,total}=calc.selenium({converted});
    assert.equal(active,converted);
    assert.equal(3*(active+reverse)+released,24);
    assert.equal(total,24);
  }
  assert.deepEqual(calc.manganese({radicals:11}),{peroxide:5,oxygen:5,left:1});
  assert.deepEqual(calc.molybdenum({oxidised:5}),{sulfite:3,sulfate:5,electrons:10});
  assert.deepEqual(calc.electrolytes({cycles:4}),{sodium:12,potassium:8,net:4,cost:4});
});

test('food label, endogenous loss and dose-normalised recovery', () => {
  assert.deepEqual(calc.label({mass:250}),{salt:2,sodium:800});
  for (let endogenous=0;endogenous<=200;endogenous+=10) {
    const {apparent,real,net}=calc.balance({endogenous,urine:150});
    assert.equal(net,0);
    assert.equal(apparent,200);
    assert.equal(real-endogenous-150-50,net);
  }
  for (let uptake=0;uptake<=100;uptake+=5) {
    for (let recovery=5;recovery<=25;recovery+=5) {
      const {oral,vein,ratio}=calc.isotope({uptake,recovery});
      close(ratio,uptake);
      close(oral/vein,uptake/100*5);
    }
  }
});

test('rank the iodine samples again when one observation changes', () => {
  assert.deepEqual(calc.population({fifth:170}),{median:110,mean:110});
  assert.deepEqual(calc.population({fifth:470}),{median:110,mean:170});
  assert.deepEqual(calc.population({fifth:50}),{median:80,mean:86});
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
    const expected = [180*0.25,9*4-7,375*40/100,190*31/95,
      42-6*Math.min(Math.floor(54/10),42/6,8/2),(12-10*0.6)*4/6,5*(18-12)/10];
    assert.equal(numeric.length,expected.length);
    numeric.forEach(({answer,tolerance,chapter},i) =>
      assert.ok(assessment.within(String(expected[i]),answer,tolerance),chapter));
  }
});
