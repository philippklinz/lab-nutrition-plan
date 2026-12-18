import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import model from '../metabolism-model.js';
import charts from '../metabolism-charts.js';
import assessment from '../assessment.js';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const values = (html, pattern) => [...html.matchAll(pattern)].map(match => match[1]);
const original = ['metabolism', 'nutrients', 'glucose', 'transport', 'atp', 'muscle', 'network', 'day', 'balance'];
const groups = ['foundations','mechanisms','respiration','fuels','systems'];
const content = (name, lang) => JSON.parse(read(`locales/metabolism/${name}.${lang}.json`));
const lessons = lang => groups.flatMap(group => content(group,lang));
const chapters = lessons('de').map(row => row.id);
const anatomy = ['capillary', 'membrane', 'glut4', 'cytosol', 'glycogen', 'mitochondria', 'fibrils'];
const pathways = ['uptake', 'glycolysis', 'respiration', 'work', 'build', 'release'];

for (const [lang, file, previous, next] of [
  ['de', '02_stoffwechsel.html', '01_verdauung.html', '03_energiehaushalt.html'],
  ['en', '02_metabolism.html', '01_digestion.html', '03_energy.html']
]) {
  const html = read(file);
  const prompts = JSON.parse(read(`locales/${lang}.json`));
  const { book } = JSON.parse(read(`locales/metabolism.${lang}.json`));

  test(`${lang} · 32 lessons and the assessment form a continuous reading path between labs 01 and 03`, () => {
    assert.deepEqual(values(html, /<section class="chapter" id="([^"]+)"/g), [...chapters,'assessment']);
    assert.equal(chapters.length,32);
    assert.equal(chapters[5], 'muscle');
    assert.deepEqual(chapters.filter(id => original.includes(id)),[...original.slice(0,7),'balance','day']);
    assert.doesNotMatch(html, /undefined|NaN|\{\{/);
    assert.ok(html.includes(`href="${next}#power"`));
    assert.ok(html.includes(`href="${previous}#small"`));
    const ids = values(html, /\sid="([^"]+)"/g);
    const targets = new Set(ids);
    assert.equal(targets.size, ids.length);
    for (const id of values(html, /href="#([^"]+)"/g)) assert.ok(targets.has(id), id);
  });

  test(`${lang} · the complete muscle model remains in chapter 06`, () => {
    const cell = html.slice(html.indexOf('<section class="chapter" id="muscle"'),
      html.indexOf('<section class="chapter" id="network"'));
    assert.deepEqual(values(cell, /<article id="([^"]+)" data-lesson="cell"/g), anatomy);
    assert.deepEqual(values(cell, /<article id="([^"]+)" data-lesson="pathways"/g), pathways);
    const links = values(cell, /class="recall" href="#([^"]+)"/g);
    assert.equal(links.length, anatomy.length + pathways.length);
    assert.ok(links.every(link => ['glucose', 'transport', 'atp'].includes(link)));
    assert.deepEqual(values(cell, /<option value="([012]{4})"/g), ['1001', '2201', '2211', '1021', '2100']);
    assert.deepEqual(values(cell, /<input id="dial-([^"]+)"/g), ['glucose', 'insulin', 'activity', 'stock']);
    assert.deepEqual(values(cell, /data-result="([^"]+)"/g), ['uptake', 'demand', 'reserve']);
  });

  test(`${lang} · the eight original investigations outside the muscle include their explanations without scripts`, () => {
    const stages = [...html.matchAll(/<div class="investigation" data-topic="([^"]+)"[^>]*>([\s\S]*?)<div class="metabolic-depth">/g)];
    assert.deepEqual(stages.map(stage => stage[1]), chapters.filter(id => book.instruments[id]));
    assert.equal(stages.length,8);
    for (const [, id, markup] of stages) {
      const row = book.instruments[id];
      const prompt = id === 'day' || id === 'balance' ? prompts.tryIt : prompts.observe;
      assert.ok(markup.includes(`<strong>${prompt}</strong>`), id);
      assert.equal(values(markup, /data-explanation="(\d+)"/g).length, row.views.length);
      if (id !== 'day') assert.equal(values(markup, /data-view="(\d+)"/g).length, row.views.length);
      for (const [, heading] of row.views) assert.ok(markup.includes(heading), heading);
    }
  });
}
test('the same course sequence, illustrations, controls and solutions appear in both editions', () => {
  for (const lang of ['de','en']) {
    const rows = lessons(lang);
    const labels = content('figures',lang);
    const tasks = content('experiments',lang);
    assert.deepEqual(rows.map(row => row.id),chapters);
    assert.deepEqual(Object.keys(labels),chapters.filter(id => !original.includes(id)));
    assert.deepEqual(Object.keys(tasks),Object.keys(model.controls));
    const page = read(lang==='de' ? '02_stoffwechsel.html' : '02_metabolism.html');
    const [main,last] = page.split('<section class="chapter" id="assessment"');
    assert.equal(values(main,/ data-experiment\b/g).length,19);
    assert.equal(values(main,/ data-adjust="/g).length,16);
    assert.doesNotMatch(main,/class="exam-level"/);
    assert.equal(values(last,/class="exam-level"/g).length,3);
    assert.equal(values(last,/data-feedback>/g).length,30);
    assert.doesNotMatch(last,/<section class="chapter"/);
    const sections = main.split('<section class="chapter"').slice(1);
    rows.forEach(({id,steps,example,check,sources,related},i) => {
      assert.ok(steps.length>=3 && example.length===2 && check.length===2);
      assert.ok(sources.length && related.length && sources.every(([,url])=>url.startsWith('https:')));
      const section = sections[i];
      for (const part of ['class="metabolic-check"','class="notes"','href="https://']) {
        assert.ok(section.includes(part),id);
      }
      if (!tasks[id]) return;
      assert.ok(tasks[id].solution && section.includes('class="metabolic-solution"'),id);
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

test('dilution conserves solute and half saturation occurs at Km for each curve', () => {
  for (const volume of [0.25,0.5,1,2]) assert.equal(calc.reactions({volume}).concentration*volume,2);
  for (let km=1;km<=6;km++) {
    assert.equal(model.rate(0,km),0);
    assert.deepEqual(calc.kinetics({substrate:km,km}),{rate:6,saturation:50});
    assert.ok(model.rate(2,km) > model.rate(14,km)-model.rate(12,km));
  }
});

test('the concentration contribution reverses the sign of ΔG around equilibrium', () => {
  assert.equal(calc.driving({quotient:1}).delta,5);
  assert.ok(calc.driving({quotient:0.14}).delta<0);
  assert.ok(calc.driving({quotient:0.15}).delta>0);
  assert.equal(model.formatter('de')(calc.driving({quotient:0.1}).delta),'−0,93');
});

test('glycolysis accounts for investment, carbon and all cytosolic electron pairs', () => {
  const r = calc.glycolytic({glucose:5});
  assert.equal(r.invested,10);
  assert.equal(r.formed-r.invested,r.net);
  assert.equal(r.products*3,30);
  for (let split=0;split<=10;split++) {
    const l=calc.lactate({split});
    assert.equal(l.toLactate+l.toOxidation,r.products);
    assert.equal(l.toLactate+l.transfer,r.reduced);
  }
});

test('entry point changes pumping, leakage changes yield, oxygen follows electron count', () => {
  for (let complexOne=0;complexOne<=4;complexOne++) {
    const r=calc.chain({complexOne});
    assert.equal(r.pumped,24+4*complexOne);
    assert.equal(r.oxygen,2);
    assert.equal(r.water,4);
  }
  for (const leak of [0,20,30,80]) {
    const {useful,bypass,estimate}=calc.synthase({leak});
    assert.equal(useful+bypass,40);
    assert.equal(estimate,10-leak/10);
  }
  assert.deepEqual([0,1,2].map(shuttle=>calc.yield({shuttle}).total),[30,31,32]);
});

test('glycogen entry, Cori cycle and fatty acid oxidation use different accounting boundaries', () => {
  assert.equal(calc.reserves({fromStock:0}).net,8);
  assert.equal(calc.reserves({fromStock:4}).net,12);
  const c=calc.gluconeogenesis({cycles:3});
  assert.deepEqual(c,{acid:6,muscleGain:6,liverATP:12,liverGTP:6,deficit:12});
  assert.equal(c.liverATP+c.liverGTP-c.muscleGain,c.deficit);
  assert.deepEqual(calc.lipids({carbon:16}),{rounds:7,acetyl:8,pairs:14,net:106});
  assert.equal(calc.lipids({carbon:18}).net,120);
});

test('a steady pool can turn over faster, and branch fluxes conserve carbon', () => {
  assert.equal(calc.workload({seconds:6}).drawn,0.1);
  assert.equal(calc.workload({seconds:15}).drawn,0.25);
  for(let flow=1;flow<=10;flow++) {
    const r=calc.pool({flow});
    assert.equal(r.change,0);
    assert.equal(r.residence*flow,20);
    assert.equal(r.exchanged,5*flow);
  }
  for (let stored=0;stored<=10;stored++) {
    const r=calc.branches({stored});
    assert.equal(r.stored*6+r.products*3,60);
  }
});

test('the labelled fraction is distinct from the share of a source and from total turnover', () => {
  assert.deepEqual(calc.tracer({marked:12}),{share:30,other:70});
  assert.equal(calc.tracer({marked:40}).share,100);
  assert.deepEqual(calc.evidence({fraction:10}),{total:20,internal:18,removal:20});
  assert.deepEqual(calc.evidence({fraction:5}),{total:40,internal:38,removal:40});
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
    const expected = [7-1,4*6,0.75*0.9*2/0.3,7*(4-2),4*2-2,
      7+0.008314*310*Math.log(0.04/2),(8*10+(6*2-8)*6)*0.75/4];
    assert.equal(numeric.length,expected.length);
    numeric.forEach(({answer,tolerance,chapter},i) =>
      assert.ok(assessment.within(String(expected[i]),answer,tolerance),chapter));
  }
});
