const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { acid, phases, omega, oxidize, blend, exercises, tracer } = require('../fats-model.js');

test('each carbon–carbon double bond reduces the hydrogen count by two', () => {
  for (let n = 12; n <= 22; n += 2) {
    for (let d = 0; d <= 3; d++) {
      const { groups, hydrogen } = acid(n,d);
      const [cooh, ch2, ch, ch3] = groups;
      assert.equal(cooh + ch2 + ch + ch3,n);
      assert.equal(cooh + 2*ch2 + ch + 3*ch3,hydrogen);
      assert.equal(hydrogen,2*n - 2*d);
      assert.equal(ch,2*d);
    }
  }
  assert.equal(acid(18,2).formula,'C₁₈H₃₂O₂');
  assert.throws(() => acid(18,4),RangeError);
});

test('each reference point has a separate phase boundary', () => {
  const limits = [69,45,13];
  for (let t = 0; t <= 80; t++) {
    assert.deepEqual(phases(t),limits.map(n => t < n ? 'solid' : t > n ? 'liquid' : 'boundary'));
  }
  assert.throws(() => phases(81),RangeError);
});

test('the first bond counted from the methyl end determines the omega family', () => {
  assert.deepEqual([0,1,2].map(i=>omega(i).family),[9,6,3]);
  assert.deepEqual(omega(2).delta,[9,12,15]);
  assert.equal(omega(2).shorthand,'18:3 n−3');
});

test('all beta-oxidation steps conserve carbons and the last cycle gives two units', () => {
  for (let n = 12; n <= 20; n += 2) {
    const limit = n/2 - 1;
    for (let i = 0; i <= limit; i++) {
      const state = oxidize(n,i);
      assert.equal(state.limit,limit);
      assert.equal(state.acetyl*2 + state.remaining,n);
      assert.equal(state.acetyl,i === limit ? n/2 : i);
      const oxygen = Number(state.equation.match(/(\d+) O₂/)[1]);
      assert.equal(2 + 2*oxygen,3*n);
    }
    assert.throws(() => oxidize(n,limit+1),RangeError);
  }
  assert.equal(oxidize(16,7).equation,'C₁₆H₃₂O₂ + 23 O₂ → 16 CO₂ + 16 H₂O');
  assert.throws(() => oxidize(15,1),RangeError);
});

test('fat and saturated fatty acids respond independently at fixed ingredient mass', () => {
  assert.deepEqual(blend(20,0).values,{fat:16.4,saturated:10.4,mono:3.96,poly:0.36});
  assert.deepEqual(blend(20,100).values,{fat:19.8,saturated:1.46,mono:11.86,poly:5.54});
  const half = blend(20,50);
  assert.equal(half.kJ,670);
  assert.equal(half.kcal,163);
  for (let g = 5; g <= 50; g++) {
    let last = blend(g,0);
    for (let percent = 5; percent <= 100; percent += 5) {
      const mix = blend(g,percent);
      assert.equal(mix.butter + mix.oil,g);
      assert.ok(mix.values.saturated < last.values.saturated);
      assert.ok(mix.values.fat > last.values.fat);
      assert.ok(mix.values.fat <= g);
      last = mix;
    }
  }
  assert.throws(() => blend(20,-5),RangeError);
});


const { within } = require('../assessment.js');
const close = (x,y) => assert.ok(Math.abs(x-y)<1e-8, `${x} ≠ ${y}`);

test('one pH unit changes the ratio tenfold, with complementary species', () => {
  for (const step of [-2,-1,0,1,2]) {
    const {ratio,ionised,neutral} = exercises.acid({ph:4.8+step});
    close(ratio,10**step);
    close(ionised/neutral,ratio);
    close(ionised+neutral,100);
  }
  assert.equal(exercises.acid({ph:4.8}).ionised,50);
});

test('smaller droplets conserve oil volume and increase the total surface', () => {
  for (let division=1;division<=4;division++) {
    const {count,radius,area} = exercises.emulsion({division});
    close(count*radius**3,1);
    close(count*radius**2,area);
    assert.equal(area,division);
  }
  assert.throws(()=>exercises.emulsion({division:0}),RangeError);
});

test('the same plasma pool can be maintained at different turnover rates', () => {
  for (const clearance of [0.25,0.5,1]) {
    const inputRate = 600*clearance;
    assert.deepEqual(exercises.delivery({inputRate,clearance}),
      {removal:inputRate,change:0,steady:600,concentration:200});
  }
  const curve = tracer(Math.log(2));
  for (let t=0;t<=6;t++) {
    assert.equal(curve[10*t][0],t);
    close(curve[10*t][1],100/2**t);
  }
  const fast = exercises.delivery({inputRate:300,clearance:1});
  assert.equal(fast.change,-300);
  assert.equal(fast.steady,300);
});

test('oxidation of palmitate pays the activation cost once', () => {
  assert.deepEqual(exercises.yield({chainSize:16}),{nadh:31*2.5,fadh:15*1.5,direct:8,net:106});
  for (let chainSize=12;chainSize<=20;chainSize+=2) {
    const units = chainSize/2;
    assert.equal(exercises.yield({chainSize}).net,units*10+(units-1)*4-2);
  }
  assert.throws(()=>exercises.yield({chainSize:17}),RangeError);
});

test('equal fat, equal food mass and equal food energy are separate comparisons', () => {
  assert.deepEqual(exercises.labels({butterMass:100}),{fat:82,saturated:52,fatKcal:738,totalKcal:744});
  for (let reference=5;reference<=50;reference++) {
    const {fat,oil,butterSaturated,oilSaturated,matchedEnergy} = exercises.exchange({reference});
    close(fat,blend(reference,0).values.fat);
    close(oil*0.99,fat);
    close(butterSaturated,blend(reference,0).values.saturated);
    close(oilSaturated,oil*0.073);
    close(matchedEnergy*8.92,reference*7.44);
    assert.ok(oil<matchedEnergy && matchedEnergy<reference);
  }
});

test('fixed relative risk gives different absolute differences, measurements reverse order', () => {
  assert.deepEqual(exercises.evidence({baseline:100}),{expected:83,difference:17,lower:70,upper:98});
  assert.equal(exercises.evidence({baseline:200}).difference,34);
  [0,2,4].forEach((hour,i)=>close(exercises.conclusion({hour}).delta,[0,0.2,-0.2][i]));
  assert.throws(()=>exercises.conclusion({hour:1}),RangeError);
});

const blocks = ['foundations','structure','transport','energy','nutrition'];
const content = (name,lang) => require(`../locales/fats/${name}.${lang}.json`);
const chapters = lang => blocks.flatMap(block=>content(block,lang));
const ids = chapters('de').map(row=>row.id);
const tests = lang => content('assessment',lang);

test('both courses retain existing anchors and give each chapter its own learning material', () => {
  assert.equal(ids.length,30);
  assert.equal(new Set(ids).size,ids.length);
  for (const id of ['samples','glycerol','saturation','geometry','melting','omega','digestion','oxidation','portion']) {
    assert.ok(ids.includes(id),id);
  }
  for (const lang of ['de','en']) {
    const rows = chapters(lang);
    assert.deepEqual(rows.map(row=>row.id),ids);
    for (const row of rows) {
      assert.ok(row.steps.length>=3 && row.sources.length && row.related.length,row.id);
      for (const pair of [...row.steps,...row.sources,...row.related,row.check,row.example]) {
        assert.equal(pair.length,2);
        assert.ok(pair.every(s=>s.trim()),row.id);
      }
      for (const [,url] of row.sources) assert.equal(new URL(url).protocol,'https:');
    }
  }
});

test('the reading path distinguishes 12 experiments, five view selectors and static figures', () => {
  for (const [file,lang] of [['05_fette.html','de'],['05_fats.html','en']]) {
    const page = readFileSync(join(__dirname,'..',file),'utf8');
    const copy = require(`../locales/${lang}.json`);
    assert.doesNotMatch(page,/undefined|\{\{|\bNaN\b|<script[^>]+src="https?:/);
    const [main,last] = page.split('<section class="chapter" id="assessment"');
    const sections = main.split('<section class="chapter"').slice(1);
    assert.equal(sections.length,30);
    assert.equal(sections.filter(row=>row.includes('data-experiment')).length,12);
    assert.equal(sections.filter(row=>row.includes('data-view=')).length,5);
    for (const section of sections) {
      const experiment = section.includes('type="range"');
      const views = section.includes('data-view=');
      assert.equal(section.includes('data-experiment'),experiment);
      assert.equal(section.includes('<strong>'+copy.tryIt+'</strong>'),experiment);
      assert.equal(section.includes('<strong>'+copy.observe+'</strong>'),views);
      if (!experiment && !views) assert.ok(section.includes('<figcaption>'));
      for (const part of ['class="fat-check"','class="notes"','href="https://']) assert.ok(section.includes(part));
    }
    assert.equal(main.match(/data-plate="/g).length,main.match(/data-caption="/g).length);
    assert.doesNotMatch(main,/class="exam-level"/);
    assert.equal(last.match(/class="exam-level"/g).length,3);
    assert.equal(last.match(/<details data-feedback>/g).length,30);
    assert.doesNotMatch(last,/<section class="chapter"/);
    for (const [,id] of page.matchAll(/(?:href="#|url\(#)([\w-]+)["\)]/g)) assert.ok(page.includes(`id="${id}"`),id);
  }
});

test('the three final tests use the same marking scheme and review every chapter once', () => {
  const shape = lang => tests(lang).map(level=>[level.id,level.tasks.map(task=>[
    task.chapter,task.options?.length,task.correct,task.answer,task.tolerance,task.rubric?.length,task.table?.length
  ])]);
  assert.deepEqual(shape('de'),shape('en'));
  for (const lang of ['de','en']) {
    const levels = tests(lang);
    assert.deepEqual(levels.map(level=>level.tasks.length),[10,10,10]);
    assert.deepEqual(levels.map(level=>level.tasks.reduce((n,t)=>n+(t.rubric?.length||1),0)),[14,17,30]);
    const tasks = levels.flatMap(level=>level.tasks);
    assert.deepEqual(tasks.map(t=>t.chapter).sort(),[...ids].sort());
    for (const task of tasks) {
      assert.ok(task.prompt && task.solution);
      assert.equal([task.rubric,task.options,Number.isFinite(task.answer)].filter(Boolean).length,1);
      if (task.rubric) assert.ok(task.rubric.length && task.rubric.every(Boolean));
      if (task.options) assert.ok(task.options[task.correct]);
    }
  }
});

test('numeric exam keys follow independently calculated answers', () => {
  const keys = tests('de').flatMap(l=>l.tasks).filter(t=>t.answer!==undefined);
  const target = [2*(3+8+3),70+16-9,12*400/100/8,92+256+282+280-3*18,
    2*(3*14/2-1),3*(0.30/1+0.90/5),35*2.2+17*1.3+9-2];
  assert.equal(keys.length,target.length);
  keys.forEach(({answer,tolerance},i)=>assert.ok(within(String(target[i]),answer,tolerance)));
});
