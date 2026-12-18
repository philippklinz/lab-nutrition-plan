const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { cleave, chain, chainValues, portion, matchPotato, barWidth, formatGrams } = require('../carbohydrates-model.js');

test('disaccharide specificity includes the two routes to hydrolyse maltose', () => {
  for (const enzyme of ['si', 'mg', 'lactase']) {
    assert.deepEqual(cleave('sucrose', enzyme), enzyme === 'si' ? ['Glc', 'Fru'] : null);
    assert.deepEqual(cleave('maltose', enzyme), enzyme === 'lactase' ? null : ['Glc', 'Glc']);
    assert.deepEqual(cleave('lactose', enzyme), enzyme === 'lactase' ? ['Gal', 'Glc'] : null);
  }
});

test('each end cut conserves atoms, including the water used for that cut', () => {
  for (let n = 2; n <= 10; n++) {
    for (let cuts = 0; cuts < n; cuts++) {
      const state = chain(n, cuts);
      const [c,h,o] = state.atoms;
      assert.deepEqual([c + 6*cuts, h + 12*cuts, o + 6*cuts],
        [6*n, 12*n - 2*state.bonds, 6*n - state.bonds]);
      assert.equal(state.bonds + state.fragments, n);
      assert.equal(state.mass + state.water, state.combined);
      assert.equal(state.combined, 180*cuts + 12*c + h + 16*o);
      assert.equal(state.free, cuts === n-1 ? n : cuts);
    }
  }
  assert.equal(chainValues(chain(6,0)).formula, 'C₃₆H₆₂O₃₁');
  assert.equal(chainValues(chain(6,4)).formula, 'C₁₂H₂₂O₁₁');
  assert.equal(chainValues(chain(6,5)).balance, '990 g + 90 g = 1080 g');
  assert.equal(chainValues(chain(6,5)).formula, 'C₆H₁₂O₆');
  for (const [n,cuts] of [[1,0],[11,1],[2,2],[5,-1],[5,1.5]]) {
    assert.throws(() => chain(n,cuts), RangeError);
  }
});

test('the example portions use the same scale and list fibre separately', () => {
  assert.deepEqual(portion('apple',100), { carbohydrate:11, sugars:10.6, starch:0.4, fibre:2 });
  assert.deepEqual(portion('potato',100), { carbohydrate:19.9, sugars:2, starch:17.9, fibre:2 });
  assert.equal(matchPotato(150),83);
  assert.equal(formatGrams('de')(portion('apple',150).sugars),'15,9 g');
  assert.equal(formatGrams('en')(portion('potato',83).sugars),'1.66 g');
  assert.throws(() => portion('apple',-1),RangeError);
  for (let g = 50; g <= 300; g++) {
    const matched = matchPotato(g);
    assert.ok(matched >= 10 && matched <= 300);
    const diff = Math.abs(portion('apple',g).carbohydrate - portion('potato',matched).carbohydrate);
    assert.ok(diff <= 0.199/2 + 1e-10);
    for (const food of ['apple','potato']) {
      const {carbohydrate,sugars,starch} = portion(food,g);
      assert.ok(Math.abs(carbohydrate - sugars - starch) < 1e-10);
      assert.ok(parseFloat(barWidth(carbohydrate)) <= 100);
    }
  }
});

const read = path => readFileSync(join(__dirname, '..', path), 'utf8');
const editions = [['de', '04_kohlenhydrate.html'], ['en', '04_carbohydrates.html']];

test('the first chapter introduces the symbols and tracks eight units through digestion', () => {
  const unitsIn = svg => [...svg.matchAll(/href="#unit-(\w+)"/g)].map(match => match[1]);
  for (const [lang, file] of editions) {
    const { activities } = JSON.parse(read(`locales/carbohydrates.${lang}.json`));
    const sections = read(file).split('<section class="chapter" id="');
    assert.ok(sections[1].startsWith('basics"') && sections[2].startsWith('stores"'));
    const [intro, stages] = sections[1].split('<div class="carb-stage">');
    const examples = [...intro.matchAll(/<svg\b[\s\S]*?<\/svg>/g)].map(match => match[0]);
    assert.equal(examples.length, 3);
    assert.deepEqual(examples[0].split('</text>').slice(1,4).map(row => (row.match(/<circle /g) || []).length), [6,12,6]);
    assert.deepEqual(unitsIn(examples[0]), ['Glc']);
    assert.deepEqual(unitsIn(examples[1]), ['Glc','Fru']);
    assert.ok(unitsIn(examples[2]).length > 2 && unitsIn(examples[2]).every(unit => unit === 'Glc'));

    const pictures = [...stages.matchAll(/<div data-picture="\d">([\s\S]*?)<\/div>/g)];
    assert.equal(pictures.length, 3);
    for (const [i, [, drawing]] of pictures.entries()) {
      assert.deepEqual(unitsIn(drawing), Array(8).fill('Glc'));
      assert.ok(drawing.includes(activities.basics.labels.steps[i]));
      assert.equal((drawing.match(/<path /g) || []).length, [1,3,0][i]);
    }
  }
});

test('plant anatomy precedes the comparison and each view labels only what it shows', () => {
  const labelsIn = svg => [...svg.matchAll(/<text\b[^>]*>([^<]+)<\/text>/g)].map(match => match[1]).sort();
  for (const [lang, file] of editions) {
    const { activities, sugars } = JSON.parse(read(`locales/carbohydrates.${lang}.json`));
    const { parts, labels } = activities.stores;
    const chapter = read(file).split('<section class="chapter" id="stores"')[1].split('</section>')[0];
    const [intro, comparison] = chapter.split('<div class="carb-stage">');
    assert.match(intro, /class="plant-overview"/);
    assert.deepEqual(labelsIn(intro), Object.values(parts).map(([name]) => name).sort());
    for (const [name, description] of Object.values(parts)) {
      assert.ok(description && intro.includes(`<dt>${name}</dt><dd>${description}</dd>`), name);
    }

    assert.doesNotMatch(comparison, /class="unit-key"/);
    const pictures = [...comparison.matchAll(/<div data-picture="\d">([\s\S]*?)<\/div>/g)];
    const common = [parts.nucleus[0], parts.vacuole[0]];
    assert.deepEqual(pictures.map(match => labelsIn(match[1])), [
      [...common, sugars.Glc, sugars.Fru, labels.sucrose].sort(),
      [...common, labels.amyloplast, labels.granule].sort(),
      [...common, labels.cellulose, labels.residue].sort()
    ]);
  }
});

const { within } = require('../assessment.js');
const { exercises, increments, timeCourse } = require('../carbohydrates-model.js');
const close = (a,b) => assert.ok(Math.abs(a-b)<1e-10,`${a} ≠ ${b}`);

test('glucose sample mass is the sum of the three elemental contributions', () => {
  for (let amount=0;amount<=100;amount+=5) {
    const {carbon,hydrogen,oxygen,mass} = exercises.atoms({amount});
    close(carbon+hydrogen+oxygen,mass);
    close(mass,amount*0.18);
  }
  assert.equal(exercises.atoms({amount:25}).mass,4.5);
});

test('each 24-unit tree conserves 23 bonds and adds one non-reducing end per branch', () => {
  for (const [lang,file] of editions) {
    const section = read(file).split('<section class="chapter" id="branching"')[1].split('</section>')[0];
    const layers = section.split('<g data-branches=').slice(1);
    assert.equal(layers.length,4,lang);
    layers.forEach((layer,branches)=>{
      const {linearBonds,branchBonds,ends} = exercises.branching({branches});
      assert.equal(linearBonds+branchBonds,23);
      assert.equal(ends,branches+1);
      assert.equal(layer.match(/href="#unit-Glc"/g).length,24);
      assert.equal(layer.match(/<circle /g).length,ends);
    });
  }
  assert.throws(()=>exercises.branching({branches:4}),RangeError);
});

test('maltose at Km, enzyme doubling and the sodium balance count different events', () => {
  assert.deepEqual(exercises.kinetics({substrate:4,enzyme:100}),{maximum:120,rate:60,released:120});
  assert.equal(exercises.kinetics({substrate:8,enzyme:100}).rate,80);
  assert.equal(exercises.kinetics({substrate:4,enzyme:200}).rate,120);
  assert.deepEqual(exercises.gradient({transported:6}),{sodium:12,potassium:8,cycles:4});
});

test('blood glucose depends on the difference of fluxes and shuttle choice changes ATP yield', () => {
  assert.deepEqual(exercises.glucose({inflow:1.5,outflow:1}),{net:0.5,total:30,concentration:6});
  for (const rate of [0,0.5,1.9]) assert.equal(exercises.glucose({inflow:rate,outflow:rate}).concentration,5);
  for (const malate of [0,50,100]) assert.equal(exercises.respiration({malate}).yield,30+malate/50);
});

test('separate label factors count sorbitol once and keep fibre outside the carbohydrate total', () => {
  const values = exercises.labels({serving:100});
  assert.equal(values.other+values.sorbitol,30);
  assert.equal(values.fibre,5);
  assert.equal(values.kJ,508);
  close(values.kcal,120.4);
  close(exercises.labels({serving:50}).kcal,60.2);
});

test('incremental area interpolates crossings from either direction and ignores negative triangles', () => {
  const chart = timeCourse({at60:6,at90:4.5});
  assert.equal(chart.area,85);
  assert.ok(chart.points.some(([x,y])=>x===80 && y===0));
  assert.equal(increments([5,4,6,5],30).area,22.5);
  assert.equal(increments([5,3,2,5],30).area,0);
  assert.deepEqual(exercises.curve({at60:7,at90:7}),{area:180,peak:7});
});

test('personal ratios, portion load and paired changes preserve the correct unit of analysis', () => {
  assert.deepEqual(exercises.index({testA:85,testB:60}),{a:50,b:75,average:62.5,pooled:58});
  assert.equal(exercises.load({gi:60,available:25}).load,15);
  assert.deepEqual(exercises.evidence({last:105}),{lastChange:-5,lower:5,average:-70/6});
  assert.deepEqual(exercises.evidence({last:240}),{lastChange:130,lower:4,average:65/6});
});

const blocks = ['foundations','structure','digestion','energy','nutrition'];
const content = (name,lang) => require(`../locales/carbohydrates/${name}.${lang}.json`);
const chapters = lang => blocks.flatMap(block=>content(block,lang));
const ids = chapters('de').map(row=>row.id);
const tests = lang => content('assessment',lang);

test('both courses retain existing anchors and give each chapter its own learning material', () => {
  assert.equal(ids.length,32);
  assert.equal(new Set(ids).size,ids.length);
  for (const id of ['basics','stores','sugars','rings','pairs','polymers','hydrolysis','cooking','absorption','portions']) {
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

test('the reading path distinguishes 14 experiments, seven view-only selectors and static figures', () => {
  for (const [lang,file] of editions) {
    const page = read(file);
    const copy = require(`../locales/${lang}.json`);
    assert.doesNotMatch(page,/undefined|\{\{|\bNaN\b|<script[^>]+src="https?:/);
    const [main,last] = page.split('<section class="chapter" id="assessment"');
    const sections = main.split('<section class="chapter"').slice(1);
    assert.equal(sections.length,32);
    assert.equal(sections.filter(row=>row.includes('data-experiment')).length,14);
    assert.equal(sections.filter(row=>row.includes('data-view=') && !row.includes('data-experiment')).length,7);
    for (const section of sections) {
      const experiment = section.includes('type="range"') || section.includes('data-enzyme=');
      const views = section.includes('data-view=') && !experiment;
      assert.equal(section.includes('data-experiment'),experiment);
      assert.equal(section.includes('<strong>'+copy.tryIt+'</strong>'),experiment);
      assert.equal(section.includes('<strong>'+copy.observe+'</strong>'),views);
      if (!experiment && !views) assert.ok(section.includes('<figcaption>'));
      for (const part of ['class="carb-check"','class="notes"','href="https://']) assert.ok(section.includes(part));
    }
    assert.equal(main.match(/data-picture="/g).length,25);
    assert.equal(main.match(/data-copy="/g).length,25);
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
  const keys = tests('de').flatMap(l=>l.tasks).filter(t=>t.answer!==undefined);
  const target = [3*(6+12+6), 200*11/44, 657/(8*180-7*18)*8, 0.75*(27*4+5*2.4+4*2),
    72*1.5*16/100, (2*4.5+2.4)*2/3, 36+54+12+4.5];
  assert.equal(keys.length,target.length);
  keys.forEach(({answer,tolerance},i)=>assert.ok(within(String(target[i]),answer,tolerance)));
});
