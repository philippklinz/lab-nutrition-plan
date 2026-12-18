import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import model from '../fibre-model.js';
import geometry from '../fibre-charts.js';
import assessment from '../assessment.js';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const values = (html, pattern) => [...html.matchAll(pattern)].map(match => match[1]);
const { charts } = geometry;
const groups = ['foundations','properties','community','metabolites','evidence'];
const content = (name, lang) => JSON.parse(read(`locales/fibre/${name}.${lang}.json`));
const lessons = lang => groups.flatMap(group => content(group,lang));
const chapters = lessons('de').map(row => row.id);

const views = ['wall','geometry','diversity','habitat','functions','prebiotic','intervention'];

for (const [lang,file] of [['de','09_ballaststoffe.html'],['en','09_fibre.html']]) {
  const html = read(file);

  test(lang+' · a complete reading path with valid chapter and control targets', () => {
    assert.equal(chapters.length,40);
    assert.deepEqual(values(html, /<section class="chapter" id="([^"]+)"/g), [...chapters,'assessment']);
    assert.deepEqual(chapters.slice(0,3),['fibre','wall','chains']);
    assert.equal(chapters.at(-1),'apple');
    assert.doesNotMatch(html, /undefined|NaN|\{\{/);
    const ids = values(html, /\sid="([^"]+)"/g);
    const targets = new Set(ids);
    assert.equal(targets.size,ids.length);
    for (const id of values(html, /(?:href="#|aria-controls=")([^"]+)"/g)) assert.ok(targets.has(id),id);
  });

  test(lang+' · the fibre directory links each example to its chapter', () => {
    const {wall,stores} = JSON.parse(read(`locales/fibre.${lang}.json`)).directory;
    const directory = html.split('<nav class="fibre-index"')[1].split('</nav>')[0];
    assert.deepEqual(values(directory, /href="#([^"]+)"/g),['cellulose','pectin','diversity','diversity','starch']);
    for (const [id,name] of [...wall,...stores]) {
      const number=String(chapters.indexOf(id)+1).padStart(2,'0');
      assert.ok(directory.includes(`href="#${id}"><b>${name}</b><small>${number}</small>`));
    }
  });

  test(lang+' · study figures keep their endpoints and scales separate', () => {
    const format = model.formatter(lang);
    const figure = id => html.split(`class="chapter" id="${id}"`)[1].split('</figure>')[0];
    for (const value of [36,9,2]) assert.ok(figure('circulation').includes(' · '+value+' %'));
    const points = values(figure('oats'), /<circle cx="([^"]+)"/g);
    assert.deepEqual(points.map(x=>Math.round((x-148)/551*100-40)),[-21,-26,-19,-10]);
    for (const [i,amounts] of [[0,[21.5,45.1]],[1,[0.4,6.3]]]) {
      const scene=figure('intervention').split(`id="scene-intervention-${i}">`)[1].split('</svg>')[0];
      for (const amount of amounts) assert.ok(scene.includes(' · '+format(amount)+'<'));
    }
  });

  test(lang+' · every view has both an accessible control and a static caption', () => {
    const labels = content('figures',lang);
    assert.equal(values(html,/class="fibre-views"/g).length,views.length);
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
    const page = read(lang==='de' ? '09_ballaststoffe.html' : '09_fibre.html');
    const [main,last] = page.split('<section class="chapter" id="assessment"');
    assert.equal(values(main,/ data-experiment\b/g).length,28);
    assert.equal(values(main,/ data-adjust="/g).length,28);
    assert.doesNotMatch(main,/class="exam-level"/);
    assert.equal(values(last,/class="exam-level"/g).length,3);
    assert.equal(values(last,/data-feedback>/g).length,30);
    assert.doesNotMatch(last,/<section class="chapter"/);
    const sections = main.split('<section class="chapter"').slice(1);
    rows.forEach(({id,steps,example,check,sources,related},i) => {
      assert.ok(steps.length>=3 && example.length===2 && check.length===2);
      assert.ok(sources.length && related.length && sources.every(([,url])=>url.startsWith('https:')));
      const section = sections[i];
      for (const part of ['class="fibre-check"','class="notes"','href="https://']) {
        assert.ok(section.includes(part),id);
      }
      if (id!=='definition' && !views.includes(id)) {
        const caption=labels[id].at(-1);
        assert.ok(section.includes('<figcaption>'+caption+'</figcaption>'),id);
        assert.ok(!section.split('</svg>')[0].includes(caption),id);
      }
      if (!tasks[id]) return;
      assert.ok(tasks[id].solution && section.includes('class="fibre-solution"'),id);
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

test('chain connectivity, esterification and overlap bounds', () => {
  for (let cuts=0;cuts<12;cuts++) {
    const r=calc.chains({cuts});
    assert.equal(r.pieces+r.intact,12);
  }
  assert.deepEqual(calc.cellulose({strands:6}),{units:72,bonds:66});
  assert.deepEqual(calc.pectin({ester:8}),{degree:40,free:12});
  for (let soluble=0;soluble<=6;soluble++) for(let fermented=0;fermented<=6;fermented++) {
    const overlaps=[0,1,2,3,4,5,6].filter(n=>n<=soluble && n<=fermented && soluble+fermented-n<=6);
    assert.deepEqual(calc.solution({soluble,fermented}),{minimum:overlaps[0],maximum:overlaps.at(-1)});
  }
});

test('processing, hydration, shear and flows use explicit denominators', () => {
  assert.deepEqual(calc.starch({digested:35}),{left:5,fraction:12.5});
  assert.deepEqual(calc.matrix({removed:4}),{passed:1,yield:20});
  assert.deepEqual(calc.hydration({dry:4,retention:3}),{water:12,wet:16});
  assert.deepEqual(calc.viscosity({stress:2,rate:10}),{eta:0.2,ratio:4});
  assert.equal(calc.diffusion({mobility:0.5,thickness:2}).flux,25);
  assert.equal(calc.transit({early:2}).mean,28.8);
  assert.equal(calc.transit({early:3}).mean,25.2);
  assert.deepEqual(calc.arrival({marker:40,residue:6}),{volume:2.5,flow:15});
  assert.equal(calc.arrival({marker:20,residue:3}).flow,15);
});

test('population size, sampling, diversity and distance are distinct', () => {
  assert.equal(calc.partnership({used:9}).left,3);
  assert.equal(calc.competition({first:60,share:50}).second,20);
  assert.equal(calc.abundance({other:80}).percent,2*calc.abundance({other:180}).percent);
  close(calc.richness({draws:100}).miss,36.6032341273);
  assert.ok(model.detection(295)<0.95 && model.detection(300)>0.95);
  for (const [dominant,effective] of [[25,4],[70,2.5611285179],[100,1]]) {
    close(calc.entropy({dominant}).effective,effective);
  }
  assert.equal(calc.distance({moved:40}).distance,0.4);
  assert.equal(model.brayCurtis([1,0],[0,1]),1);
  assert.equal(model.brayCurtis([1,1],[1,1]),0);
});

test('carbon, hydrogen and oxygen balance, limiting reactants and ionisation', () => {
  assert.equal(calc.fermentation({glucose:3}).lactate,6);
  assert.equal(calc.acids({acetate:6,propionate:2,butyrate:2}).carbon,26);
  assert.equal(calc.carbon({acid:50}).rest,15);
  for(let hydrogen=0;hydrogen<=20;hydrogen++) for(let dioxide=0;dioxide<=5;dioxide++) {
    const {methane,water,unused,remaining}=calc.gases({hydrogen,dioxide});
    assert.equal(2*hydrogen,4*methane+2*water+2*unused);
    assert.equal(dioxide,methane+remaining);
    assert.equal(2*dioxide,water+2*remaining);
    assert.ok(unused<4 || remaining===0);
  }
  close(calc.acidity({ph:4.8}).anion,50);
  close(calc.acidity({ph:5.8}).anion,1000/11);
  assert.deepEqual(calc.uptake({entered:45,used:60}),{local:45,onward:0,left:55});
});

test('dilution, standardisation and nested carbon pools preserve totals', () => {
  assert.equal(calc.sample({mass:0.4}).concentration,30);
  assert.equal(calc.measurement({reads:2000}).factor,0.5);
  assert.deepEqual(calc.label({mass:50}),{fibre:4,energy:32,calories:8});
  for(const [active,rate] of [[20,26],[50,20],[80,14]]) {
    assert.deepEqual(calc.causality({active}),{high:rate,low:rate});
  }
  for(let acid=0;acid<=70;acid+=5) for(let share=0;share<=100;share+=5) {
    const r=calc.apple({acid,share});
    close(r.absorbed+r.remaining,acid);
    close(r.rest+acid+10+20,100);
    close(r.total,100);
  }
  assert.deepEqual(calc.apple({acid:50,share:80}),{rest:20,absorbed:40,remaining:10,total:100});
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
    const expected = [17-5,6*(1+4),15/24*100,3/12,(3*8+4*20+5*32)/12,144*5/30,202/(1+10**(6.8-4.8))];
    assert.equal(numeric.length,expected.length);
    numeric.forEach(({answer,tolerance,chapter},i) =>
      assert.ok(assessment.within(String(expected[i]),answer,tolerance),chapter));
  }
});
