import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import model from '../water-model.js';
import geometry from '../water-charts.js';
import assessment from '../assessment.js';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const values = (html, pattern) => [...html.matchAll(pattern)].map(match => match[1]);
const { charts } = geometry;
const groups = ['foundations','spaces','kidney','control','evidence'];
const content = (name, lang) => JSON.parse(read(`locales/water/${name}.${lang}.json`));
const lessons = lang => groups.flatMap(group => content(group,lang));
const chapters = lessons('de').map(row => row.id);

const views = ['polarity','ions','nephron','collecting','thirst','renin','trial'];

for (const [lang,file] of [['de','10_wasser.html'],['en','10_water.html']]) {
  const html = read(file);

  test(lang+' · a complete reading path with valid chapter and control targets', () => {
    assert.equal(chapters.length,40);
    assert.deepEqual(values(html, /<section class="chapter" id="([^"]+)"/g), [...chapters,'assessment']);
    assert.deepEqual(chapters.slice(0,3),['water','polarity','ions']);
    assert.equal(chapters.at(-1),'walk');
    assert.doesNotMatch(html, /undefined|NaN|\{\{/);
    const ids = values(html, /\sid="([^"]+)"/g);
    const targets = new Set(ids);
    assert.equal(targets.size,ids.length);
    for (const id of values(html, /(?:href="#|aria-controls=")([^"]+)"/g)) assert.ok(targets.has(id),id);
  });

  test(lang+' · the cover leads to three views of the nephron', () => {
    assert.ok(html.includes('class="water-index-link" href="#nephron"'));
    assert.equal(chapters.indexOf('nephron'),16);
    assert.deepEqual(values(html,/id="scene-nephron-(\d+)"/g),['0','1','2']);
  });

  test(lang+' · raw study groups and risks use the same denominators', () => {
    const format = model.formatter(lang);
    const scene = i => html.split(`id="scene-trial-${i}">`)[1].split('</svg>')[0];
    assert.equal(values(scene(0),/<circle /g).length,199);
    for(const [events,count] of [[12,99],[27,100]]) {
      assert.ok(scene(0).includes(events+' / '+count));
      assert.ok(scene(1).includes(format(Math.round(1000*events/count)/10)+' %'));
    }
  });

  test(lang+' · every view has both an accessible control and a static caption', () => {
    const labels = content('figures',lang);
    assert.equal(values(html,/class="water-views"/g).length,views.length);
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
    const page = read(lang==='de' ? '10_wasser.html' : '10_water.html');
    const [main,last] = page.split('<section class="chapter" id="assessment"');
    assert.equal(values(main,/ data-experiment\b/g).length,31);
    assert.equal(values(main,/ data-adjust="/g).length,31);
    assert.doesNotMatch(main,/class="exam-level"/);
    assert.equal(values(last,/class="exam-level"/g).length,3);
    assert.equal(values(last,/data-feedback>/g).length,30);
    assert.doesNotMatch(last,/<section class="chapter"/);
    const sections = main.split('<section class="chapter"').slice(1);
    rows.forEach(({id,steps,example,check,sources,related},i) => {
      assert.ok(steps.length>=3 && example.length===2 && check.length===2);
      assert.ok(sources.length && related.length && sources.every(([,url])=>url.startsWith('https:')));
      const section = sections[i];
      for (const part of ['class="water-check"','class="notes"','href="https://']) {
        assert.ok(section.includes(part),id);
      }
      if (!views.includes(id)) {
        const caption=labels[id].at(-1);
        assert.ok(section.includes('<figcaption>'+caption+'</figcaption>'),id);
        assert.ok(!section.split('</svg>')[0].includes(caption),id);
      }
      if (!tasks[id]) return;
      assert.ok(tasks[id].solution && section.includes('class="water-solution"'),id);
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

test('salt mass, dilution, diffusion and ideal particle counts', () => {
  for (let i=0;i<=20;i++) {
    const mass=i*58.5;
    const r=calc.amount({mass});
    close(r.sodium+r.chloride,mass);
    close(r.sodium,i*23);
  }
  assert.equal(calc.concentration({added:1.5}).concentration,5);
  assert.deepEqual(calc.particles({amount:10}),{glucose:10,sodium:20,calcium:30});
  for (let start=0;start<=16;start+=4) {
    const r=calc.diffusion({start});
    close(r.left+r.right,16);
    close(r.net,start-r.left);
    close(r.net,r.forward-r.back);
  }
  assert.deepEqual(calc.diffusion({start:8}),{forward:2,back:2,net:0,left:8,right:8});
});

test('equal pressure, trapped particles, dilution and changing volumes', () => {
  for (let left=1;left<=9;left++) {
    const r=calc.osmosis({left});
    close(r.first+r.second,2);
    close(left/r.first,r.right/r.second);
  }
  assert.equal(calc.tonicity({permeant:60}).relative,125);
  assert.deepEqual(calc.compartments({total:42}),{inside:28,outside:14,plasma:3,tissue:11});
  assert.deepEqual(calc.tracer({total:84,extra:28}),{water:42,outside:14,inside:28});
  for (let gain=0;gain<=3;gain+=0.25) {
    const r=calc.distribution({gain});
    close(r.osm*(r.cells+r.outside),12600);
    close(r.cells,28+gain*2/3);
    close(r.outside,14+gain/3);
  }
  close(calc.capillary({lymph:2.8}).net,0.2);
});

test('charge, ion ratios and limiting substrate', () => {
  assert.deepEqual(calc.membrane({cycles:4}),{na:12,k:8,atp:4,net:4});
  close(model.nernst(140),0);
  close(model.nernst(4),-61.5*Math.log10(35));
  close(model.nernst(8)-model.nernst(4),model.nernst(4)-model.nernst(2));
  for(let sugar=0;sugar<=8;sugar++) for(let sodium=0;sodium<=16;sodium++) {
    const r=calc.intestine({sugar,sodium});
    assert.equal(r.left+r.pairs,sugar);
    assert.equal(r.free+2*r.pairs,sodium);
    assert.ok(r.free<2 || r.left===0);
  }
});

test('filtration, excretion and the sign of conventional free water clearance', () => {
  assert.deepEqual(calc.filtration({gfr:125}),{fraction:20,daily:180});
  assert.deepEqual(calc.load({gfr:125,sodium:140}),{minute:17.5,daily:25200});
  assert.deepEqual(calc.balance({back:94,secreted:2}),{excreted:8,clearance:8});
  const proximal=calc.proximal({recovered:65});
  close(proximal.returned+proximal.left,180);
  close(proximal.osmoles/proximal.left,300);
  close(calc.loop({salt:100}).concentration,200);
  for (const [urine,flow,free] of [[600,1,-1],[150,4,2],[300,2,0]]) {
    assert.deepEqual(calc.clearance({urine,flow}),{osm:2,free});
  }
});

test('sodium amount, sweat and evaporative energy', () => {
  assert.equal(calc.volume({space:14}).concentration,140);
  assert.equal(calc.aldosterone({percent:98}).lost,2);
  assert.equal(calc.feedback({urine:110}).change,0);
  assert.equal(calc.sweat({litres:1,concentration:40}).sodium,920);
  for (const [sweat,percent] of [[0.5,60],[1,30]]) {
    assert.deepEqual(calc.cooling({sweat,percent}),{mass:300,heat:720,power:200});
  }
  assert.equal(calc.cooling({sweat:1,percent:0}).power,0);
  close(calc.losses({osm:300}).concentration,300);
});

test('water turnover, dilution and mass accounting', () => {
  close(calc.day({drink:1.5,skin:0.5}).change,0);
  close(calc.turnover({days:12}).fraction,100/Math.E);
  close(calc.samples({water:2}).concentration,300);
  close(calc.scale({after:69.5,other:0}).sweat,0.8);
  assert.deepEqual(calc.label({volume:250}),{sodium:30,equivalent:75});
});

test('replacing pure water alone does not reset extracellular sodium or volume', () => {
  const sweat=calc.losses({osm:80});
  close(calc.walk({absorbed:0}).osm,sweat.concentration);
  for (let i=0;i<=20;i++) {
    const r=calc.walk({absorbed:i/20});
    close(r.pool,r.inside+r.outside);
    close(r.pool*r.osm,12520);
    close(r.inside*r.osm,8400);
    close(r.outside*r.osm,4120);
    close(r.missing,40);
  }
  const end=calc.walk({absorbed:1});
  assert.equal(end.pool,42);
  assert.ok(end.inside>28 && end.outside<14 && end.osm<300);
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
    const expected = [9-4,2400-1370-490-300,351/58.5*23,110/1000*138*60,
      (68000-67400+450-150)/1500,(108-8)/2.5-(45-3)/3,(200-170+18)/2];
    assert.equal(numeric.length,expected.length);
    numeric.forEach(({answer,tolerance,chapter},i) =>
      assert.ok(assessment.within(String(expected[i]),answer,tolerance),chapter));
  }
});
