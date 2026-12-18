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
    const { chapters } = JSON.parse(read(`locales/carbohydrates.${lang}.json`));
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
      assert.ok(drawing.includes(chapters[0].labels.steps[i]));
      assert.equal((drawing.match(/<path /g) || []).length, [1,3,0][i]);
    }
  }
});

test('plant anatomy precedes the comparison and each view labels only what it shows', () => {
  const labelsIn = svg => [...svg.matchAll(/<text\b[^>]*>([^<]+)<\/text>/g)].map(match => match[1]).sort();
  for (const [lang, file] of editions) {
    const { chapters, sugars } = JSON.parse(read(`locales/carbohydrates.${lang}.json`));
    const { parts, labels } = chapters.find(row => row.parts);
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
