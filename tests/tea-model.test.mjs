import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import tea from '../tea-model.js';

const data = name => JSON.parse(readFileSync(new URL('../data/tea/' + name + '.json', import.meta.url), 'utf8'));
const { defaults, limits, calculate } = tea;
const result = changes => calculate({ ...defaults, ...changes });
const references = data('extraction');
const observations = data('observations');

test('Starting ratio uses the mass and initial volume only, with no chemical estimates', () => {
  assert.deepEqual(result({}), { gramsPer100ml: 1, gramsPerLitre: 10, minutes: 10, temperature: 100 });
  for (const cut of ['whole', 'cut', 'powder']) {
    for (const state of ['fresh', 'dry']) {
      const input = { mass: 2.5, water: 125, plant: 'sage', temperature: 95, time: 4.5, state, cut };
      const expected = { gramsPer100ml: 2, gramsPerLitre: 20, minutes: 4.5, temperature: 95 };
      assert.deepEqual(result(input), expected);
      assert.deepEqual(result({ ...input, mass: 5, water: 250 }), expected);
    }
  }
  assert.equal(result({ mass: 1, water: 300 }).gramsPer100ml, 1 / 3);
});

test('Preparation controls enforce ranges and step sizes without silently changing input', () => {
  for (const [key, { min, max, step }] of Object.entries(limits)) {
    for (const n of [min, min + step, max - step, max]) assert.ok(result({ [key]: n }), key);
    for (const n of [null, undefined, Infinity, NaN, 0, String(min), min - step, max + step, min + step / 2]) {
      assert.equal(result({ [key]: n }), null, key + ' ' + n);
    }
  }
  assert.ok(result({ mass: 0.1 + 0.2 }));
  for (const bad of [undefined, null, {}, { ...defaults, plant: '' }, { ...defaults, state: 'unknown' }, { ...defaults, cut: 'fresh' }]) {
    assert.equal(calculate(bad), null);
  }
});

test('Bilingual chapters, observations and analytical references have resolvable sources', () => {
  const sources = data('method-sources');
  const chapters = data('foundations');
  const plants = data('taxonomy');
  const translated = value => {
    for (const language of ['de', 'en']) assert.ok(value[language].trim());
  };
  const sourced = entry => {
    assert.ok(entry.sources.length > 0);
    for (const id of entry.sources) {
      const source = sources[id];
      assert.ok(source?.title.trim(), id);
      assert.equal(new URL(source.url).protocol, 'https:');
    }
  };
  assert.ok(plants[defaults.plant]);
  assert.ok(chapters.length > 0);
  assert.equal(new Set(chapters.map(c => c.id)).size, chapters.length);
  for (const chapter of chapters) {
    translated(chapter.title);
    assert.ok(chapter.paragraphs.length > 0);
    chapter.paragraphs.forEach(translated);
    sourced(chapter);
  }
  for (const [group, keys] of Object.entries({
    state: ['fresh', 'dry'], cut: ['whole', 'cut', 'powder'], temperature: ['boiling', 'lower'], time: ['general']
  })) {
    for (const key of keys) {
      const item = observations[group][key];
      translated(item.text);
      sourced(item);
    }
  }
  for (const study of references) {
    assert.ok(plants[study.plant], study.plant);
    [study.protocol, study.note, study.analyte].forEach(translated);
    sourced(study);
    assert.ok(study.unit && study.measurements.length);
    for (const measurement of study.measurements) {
      translated(measurement.label);
      assert.ok(Number.isFinite(measurement.value) && measurement.value >= 0);
    }
  }
});

test('Reference values retain the assay units and the published normalisation volume', () => {
  const sage = references.find(item => item.plant === 'sage' && item.sources.includes('m-phenolics'));
  assert.equal(sage.unit, 'mg GAE/150 ml');
  assert.deepEqual(sage.measurements.map(item => item.value), [76.4, 86.6, 110.1, 132.5]);
  const peppermint = references.find(item => item.plant === 'peppermint' && item.sources.includes('m-flavones'));
  assert.equal(peppermint.unit, 'µg/ml');
  assert.deepEqual(peppermint.measurements.map(item => item.value), [375.4, 30.4]);
  for (const lang of ['de', 'en']) {
    assert.match(sage.protocol[lang], /100 ml.*150 ml/);
    assert.match(peppermint.analyte[lang], /hydrolys/i);
  }
});
