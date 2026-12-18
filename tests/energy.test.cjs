const test = require('node:test');
const assert = require('node:assert/strict');
const model = require('../energy-model.js');

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8, actual + ' vs ' + expected);
const person = { age: 35, mass: 65, height: 170, sex: 'f' };
const basal = model.resting(person).basal;

test('thermochemical kcal, joules and average power are consistent', () => {
  assert.deepEqual(model.units, { J: 1, kJ: 1000, MJ: 1e6, Wh: 3600, kWh: 3.6e6, kcal: 4184 });
  close(model.toKcal(100, 24), 8640000 / 4184);
  close(model.toKcal(100, 24), model.toKcal(200, 12));
  close(model.watts(model.toKcal(100, 24)), 100);
  close(model.toKcal(0, .5), 0);
});

test('energy crosses the boundary once, with signed storage', () => {
  assert.equal(model.exchange(2400, 200, 2200), 0);
  assert.equal(model.exchange(2400, 300, 2200), -100);
  assert.equal(model.exchange(2500, 200, 2200), 100);
});

test('the organ example accounts for all 65 kg', () => {
  close(model.tissues.reduce((n, t) => n + t.mass, 0), 65);
  close(model.tissueTotal, 1570.3);
  assert.equal(model.tissues.find(t => t.id === 'heart').daily, 132);
  assert.equal(model.tissues.find(t => t.id === 'muscle').daily, 338);
});

test('basal and resting equations differ in height and age dependence', () => {
  close(basal, 1373.79);
  close(model.resting(person).mifflin, 1376.5);
  const taller = model.resting({ ...person, height: 180 });
  close(taller.basal, basal);
  close(taller.mifflin, 1439);
  for (const [sex, rates] of [['f', [14.818, 8.126, 9.082]], ['m', [15.057, 11.472, 11.711]]]) {
    const estimate = age => model.resting({ ...person, age, sex });
    for (const [i, age] of [29, 30, 60].entries()) assert.equal(estimate(age).a, rates[i]);
    assert.equal(estimate(59).a, rates[1]);
    close(estimate(29).mifflin - estimate(30).mifflin, 5);
  }
});

test('gross cycling power is split between crank work and heat', () => {
  const ride = model.cycling(100, 20, 30);
  close(ride.metabolic, 500);
  close(ride.heat, 400);
  close(ride.kcal, 900000 / 4184);
  close(model.cycling(100, 25, 30).kcal, .8 * ride.kcal);
});

test('equal-energy meals can have different processing costs', () => {
  const a = model.meal({ carbs: 85, protein: 20, fat: 20 });
  const b = model.meal({ carbs: 55, protein: 50, fat: 20 });
  close(a.energy, 600);
  close(b.energy, a.energy);
  close(a.lo, 33);
  close(b.hi, 87.4);
  close(model.meal({ carbs: 0, protein: 0, fat: 0 }).hi, 0);
});

test('the time integral equals the PAL estimate across the whole day', () => {
  const slots = model.schedule();
  const day = model.day(basal, slots);
  close(day.weighted, 36.1);
  close(day.total, 2066.409125);
  close(day.periods.reduce((n, period) => n + period.kcal, 0), day.total);
  close(day.periods.reduce((n, period) => n + period.hours, 0), 24);
  close(model.toKcal(day.average, 24), day.total);
  const edited = model.change(slots, 18, 19, 'walk');
  assert.equal(slots[18], 'desk');
  close(model.day(basal, edited).total - day.total, basal * (3.2 - 1.5) * .5 / 24);
  const sleeping = model.day(basal, model.change(edited, 0, 48, 'sleep'));
  close(sleeping.total, basal);
  assert.equal(sleeping.periods.length, 1);
});

test('reversed, empty, incomplete and unknown periods are rejected', () => {
  for (const [a, b] of [[2, 1], [1, 1], [0, 49], [.5, 3], [-1, 2]]) {
    assert.throws(() => model.change(model.schedule(), a, b, 'walk'), RangeError);
  }
  assert.throws(() => model.day(basal, ['sleep']), RangeError);
  assert.throws(() => model.change(model.schedule(), 1, 2, 'invalid'), RangeError);
  assert.throws(() => model.day(basal, Array(48).fill('invalid')), RangeError);
});

test('weekly balance is cumulative with no daily rounding', () => {
  const total = model.day(basal, model.schedule()).total;
  const inputs = Array(7).fill(total);
  inputs[0] += 200;
  inputs[1] -= 200;
  const result = model.balance(inputs, total);
  assert.equal(result.length, 8);
  close(result[1], 200);
  close(result.at(-1), 0);
  close(model.balance(Array(7).fill(2100), total).at(-1), 7 * (2100 - total));
});

const charts = require('../energy-charts.js');
const { investigations: lab, controls } = model;

test('lifting, power samples and constant-volume heat have consistent signs and dimensions', () => {
  close(lab.lift({kg:10,rise:2}).work,196.2);
  assert.equal(lab.lift({kg:10,rise:0}).work,0);
  assert.deepEqual(lab.integral({middle:180}),{average:120,total:144,endpoints:72});
  assert.equal(lab.integral({middle:60}).total,72);
  for (const [capacity,delta] of [[8,2.5],[4,5]]) {
    assert.deepEqual(lab.calorimeter({capacity,delta}),{captured:20,reaction:-20});
  }
});

test('moving an energy loss across the digestive boundary changes only the intermediate total', () => {
  assert.deepEqual(lab.usable({faeces:70,urine:30}),{digested:630,available:600});
  assert.deepEqual(lab.usable({faeces:50,urine:50}),{digested:650,available:600});
});

test('gas flows, caloric equivalent and daily extrapolation use matching time units', () => {
  close(lab.breathing({expired:17.5}).uptake,.34875);
  const {rate,power,daily} = lab.weir({oxygen:.25,carbon:.2});
  close(rate,1.20645);
  close(daily,1737.288);
  close(power,model.watts(daily));
  close(lab.weir({oxygen:.5,carbon:.4}).power,power*2);
  assert.equal(lab.field({rq:.8}).oxygen,450);
  close(lab.field({rq:.8}).daily,450*3.941+360*1.106);
  assert.ok(lab.field({rq:.7}).daily>lab.field({rq:1}).daily);
});

test('heat production and loss differ during thermal storage and dripping provides no latent cooling', () => {
  for (const exported of [350,400,450]) {
    const {change,retained} = lab.heat({exported,minutes:10});
    close(change,(400-exported)*.6);
    close(retained+100+exported,500);
  }
  assert.deepEqual(lab.evaporation({fraction:60}),{evaporated:180,cooling:432,power:120});
  assert.equal(lab.evaporation({fraction:0}).power,0);
});

test('a substitution can increase, preserve or decrease expenditure over the same hour', () => {
  for (const [previous,expected] of [[1.5,102],[3.2,0],[4,-48]]) {
    close(lab.replacement({duration:60,previous}).difference,expected);
  }
});

test('the feedback series has the expected geometric limit and a separate linear case', () => {
  for (const weeks of [1,2,10,20]) {
    assert.equal(lab.adaptation({weeks,percent:0}).stored,700*weeks);
    const {stored,next} = lab.adaptation({weeks,percent:10});
    close(stored,7000*(1-.9**weeks));
    close(next,700*.9**weeks);
  }
});

test('maximum bounds and independent standard uncertainties use different arithmetic', () => {
  const {min,max,standard} = lab.uncertainty({intakeError:150,outputError:120});
  assert.equal(min,2050-2220);
  assert.equal(max,2350-1980);
  close(standard,Math.sqrt(150**2+120**2));
});

test('all twelve diagrams produce finite results and geometry at each control boundary', () => {
  assert.equal(Object.keys(controls).length,12);
  for (const [id,{inputs,units}] of Object.entries(controls)) {
    const initial = Object.fromEntries(inputs.map(([key,,,n])=>[key,n]));
    for (const [key,min,max,start] of inputs) for (const n of [min,start,max]) {
      const values = {...initial,[key]:n};
      const outputs = lab[id](values);
      assert.deepEqual(Object.keys(outputs),Object.keys(units),id);
      assert.ok(Object.values(outputs).every(Number.isFinite),id);
      const marks = charts[id](values,outputs);
      assert.doesNotMatch(marks,/NaN|undefined|Infinity/,id);
      for (const [,points] of marks.matchAll(/<polyline points="([^"]+)"/g)) {
        for (const pair of points.split(' ')) {
          const [x,y] = pair.split(',').map(Number);
          assert.ok(x>=57 && x<=395 && y>=38 && y<=212,id+' '+pair);
        }
      }
    }
  }
});

const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { within } = require('../assessment.js');
const read = file=>readFileSync(join(__dirname,'..',file),'utf8');
const editions = [['de','03_energiehaushalt.html'],['en','03_energy.html']];

const blocks = ['foundations','structure','measurement','activity','nutrition'];
const content = (name,lang) => require(`../locales/energy/${name}.${lang}.json`);
const chapters = lang => blocks.flatMap(block=>content(block,lang));
const ids = chapters('de').map(row=>row.id);
const tests = lang => content('assessment',lang);

test('both courses retain existing anchors and give each chapter its own learning material', () => {
  assert.equal(ids.length,32);
  assert.equal(new Set(ids).size,ids.length);
  for (const id of ['power','boundary','organs','rest','cycling','food','schedule','balance','reference']) {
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

test('the tissue atlas is a view, nineteen experiments are adjustable and the reference links still work', () => {
  for (const [lang,file] of editions) {
    const page = read(file);
    const copy = require(`../locales/${lang}.json`);
    assert.doesNotMatch(page,/undefined|\{\{|\bNaN\b|<script[^>]+src="https?:/);
    const [main,last] = page.split('<section class="chapter" id="assessment"');
    const sections = main.split('<section class="chapter"').slice(1);
    assert.equal(sections.length,32);
    assert.equal(sections.filter(row=>row.includes('data-experiment')).length,19);
    assert.equal(sections.filter(row=>row.includes('data-adjust=')).length,12);
    assert.equal(sections.filter(row=>row.includes('data-lab=')).length,8);
    for (const section of sections) {
      const experiment = section.includes('type="range"') || section.includes('id="from"') || section.includes('id="day-0"');
      assert.equal(section.includes('data-experiment'),experiment);
      assert.equal(section.includes('<strong>'+copy.tryIt+'</strong>'),experiment);
      assert.equal(section.includes('<strong>'+copy.observe+'</strong>'),section.includes('data-organ='));
      for (const part of ['class="energy-check"','class="notes"','href="https://']) assert.ok(section.includes(part));
    }
    assert.equal(main.match(/id="ref-\d+"/g).length,15);
    for (const [,id,num] of main.matchAll(/<dt><a href="#([\w-]+)">(\d+) ·/g)) {
      assert.equal(ids[Number(num)-1],id);
    }
    assert.doesNotMatch(main,/class="exam-level"/);
    assert.equal(last.match(/class="exam-level"/g).length,3);
    assert.equal(last.match(/<details data-feedback>/g).length,30);
    assert.doesNotMatch(last,/<section class="chapter"/);
    for (const [,id] of page.matchAll(/(?:href="#|url\(#)([\w-]+)["\)]/g)) assert.ok(page.includes(`id="${id}"`),id);
  }
});

test('the three final tests use the same marking scheme and link to 30 distinct review chapters', () => {
  const shape = lang => tests(lang).map(level=>[level.id,level.tasks.map(task=>[
    task.chapter,task.options?.length,task.correct,task.answer,task.tolerance,task.rubric?.length,task.table?.length
  ])]);
  assert.deepEqual(shape('de'),shape('en'));
  for (const lang of ['de','en']) {
    const levels = tests(lang);
    assert.deepEqual(levels.map(level=>level.tasks.length),[10,10,10]);
    assert.deepEqual(levels.map(level=>level.tasks.reduce((n,t)=>n+(t.rubric?.length||1),0)),[14,17,30]);
    const tasks = levels.flatMap(level=>level.tasks);
    assert.equal(new Set(tasks.map(t=>t.chapter)).size,30);
    for (const task of tasks) {
      assert.ok(ids.includes(task.chapter) && task.prompt && task.solution);
      assert.equal([task.rubric,task.options,Number.isFinite(task.answer)].filter(Boolean).length,1);
      if (task.rubric) assert.ok(task.rubric.length && task.rubric.every(Boolean));
      if (task.options) assert.ok(task.options[task.correct]);
    }
  }
});

test('numeric exam keys follow independently calculated answers', () => {
  const keys = tests('de').flatMap(level => level.tasks).filter(task => Number.isFinite(task.answer));
  const target = [
    60 * 3, 2 * 200, 18 / 1.5 * 2.5, 12 * 0.209 - 11.9 * 0.17,
    1440 / 24 * (8 + 14 * 1.5 + 2 * 3.2),
    ((80 + 240) * 120 + (240 + 120) * 180) / 2000,
    (3.941 * 7 + 1.106 * 5.6) * 4184 / 1200
  ];
  assert.equal(keys.length, target.length);
  keys.forEach(({answer, tolerance, chapter}, i) =>
    assert.ok(within(String(target[i]), answer, tolerance), chapter));
});
