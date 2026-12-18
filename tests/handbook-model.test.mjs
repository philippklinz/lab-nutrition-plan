import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import handbook from '../handbook-model.js';
import metabolism from '../metabolism-model.js';
import energy from '../energy-model.js';
import carbohydrates from '../carbohydrates-model.js';
import protein from '../protein-model.js';
import vitamins from '../vitamins-model.js';
import water from '../water-model.js';
import requirements from '../requirements-model.js';
import planning from '../planning-model.js';

const { models, calculate } = handbook;
const defaults = id => Object.fromEntries(models[id].inputs.map(({ id, value }) => [id, value]));
const result = (id, changes) => calculate(id, { ...defaults(id), ...changes });
const close = (actual, expected) => {
  assert.ok(Number.isFinite(actual));
  assert.ok(Math.abs(actual - expected) < 1e-9, actual + ' vs ' + expected);
};

test('Handbook examples use the same numerical models and symbols in both languages', () => {
  const links = new Map();
  for (const lang of ['de', 'en']) {
    const path = new URL('../locales/handbook/formulas.' + lang + '.json', import.meta.url);
    const entries = JSON.parse(readFileSync(path, 'utf8'));
    assert.deepEqual(entries.map(row => row.id).sort(), Object.keys(models).sort());
    for (const row of entries) {
      const { inputs } = models[row.id];
      assert.equal(row.labels.length, inputs.length, row.id);
      for (const key of ['title', 'expression', 'intro', 'derivation', 'example']) {
        assert.ok(row[key].trim(), row.id + ' ' + key);
      }
      assert.equal(Object.keys(defaults(row.id)).length, inputs.length);
      inputs.forEach(({ symbol }, i) => {
        assert.ok(row.labels[i].trim() && row.expression.includes(symbol), row.id + ' ' + symbol);
      });
      assert.ok(row.links.length > 0);
      if (lang === 'de') links.set(row.id, row.links);
      else assert.deepEqual(row.links, links.get(row.id));
      for (const source of row.sources ?? []) assert.equal(new URL(source.url).protocol, 'https:');
    }
  }
});

test('All worked results match the initial values of the calculators', () => {
  const expected = {
    portion: 18, 'daily-average': 264, coverage: 80, 'nutrient-density': 8, 'energy-density': 1.6,
    'food-energy': 320, 'fat-share': 30, 'carbohydrate-mass': 262.5, 'daily-expenditure': 2400,
    'energy-balance': -300, 'daily-power': 104.6, 'protein-reference': 49.8, 'nitrogen-balance': 0,
    'glycaemic-load': 11, 'salt-equivalent': 2, 'water-balance': 0, absorption: 3, concentration: 8,
    'vitamin-retention': 90, 'folate-equivalents': 330, 'enzyme-rate': 6, 'sodium-loss': 920
  };
  assert.deepEqual(Object.keys(models).sort(), Object.keys(expected).sort());
  for (const [id, value] of Object.entries(expected)) close(result(id), value);
});

test('The folate examples distinguish dietary folate, added folic acid and a planning reference', () => {
  const reference = planning.references(planning.create().profile).find(ref => ref.code === 'FOL').low;
  assert.equal(reference, defaults('coverage').reference);
  assert.equal(result('folate-equivalents', { folicAcid: 0 }), 160);
  assert.equal(result('folate-equivalents', { folate: 0 }), 170);
  const average = result('daily-average', { total: 3 * result('folate-equivalents'), days: 3 });
  assert.equal(result('coverage', { average, reference }), 100);
  assert.equal(result('coverage', { average: 2 * reference, reference }), 200);
});

test('Handbook arithmetic agrees with the individual labs away from default values', () => {
  close(result('enzyme-rate', { substrate: 5, constant: 3 }), metabolism.rate(5, 3));
  close(result('daily-power', { energy: 1850 }), energy.watts(1850));
  close(result('daily-expenditure', { basal: 1360, pal: 1.9 }),
    requirements.calculate.energy({ basal: 1360, pal: 1.9 }).total);
  close(result('energy-balance', { intake: 2500 }), energy.balance([2500], 2400)[1]);
  close(result('glycaemic-load', { index: 18, available: 80 }),
    carbohydrates.exercises.load({ gi: 18, available: 80 }).load);
  close(result('nitrogen-balance', { protein: 62.5, urine: 12 }), protein.balance(62.5, 12)[2]);
  close(result('vitamin-retention', { cookedMass: 120, cookedContent: 40 }),
    vitamins.calculate.retention({ cooked: 120, density: 40 }).retained);
  close(result('salt-equivalent', { sodium: 120 }), water.calculate.label({ volume: 1000 }).equivalent / 1000);
  close(result('sodium-loss', { volume: 0.8 }), water.calculate.sweat({ litres: 0.8, concentration: 40 }).sodium);
  close(result('water-balance', { drinks: 1.8 }), water.calculate.day({ drink: 1.8, skin: 0.5 }).change);
  close(result('protein-reference', { mass: 82 }), requirements.calculate.protein({ mass: 82 }).pri);
  close(result('absorption', { amount: 8 }), requirements.calculate.absorption({ eaten: 8, fraction: 30 }).absorbed);
});

test('Calculators reject invalid entries without treating missing data as zero', () => {
  for (const id of ['unknown', '__proto__', 'constructor', null]) assert.equal(calculate(id, {}), null);
  for (const [id, model] of Object.entries(models)) {
    assert.equal(calculate(id, null), null);
    assert.equal(calculate(id, {}), null);
    assert.equal(calculate(id, Object.create(defaults(id))), null);
    for (const field of model.inputs) {
      const invalid = [undefined, null, '', '2', NaN, Infinity, field.min - 1, field.max + 1];
      for (const x of invalid) assert.equal(result(id, { [field.id]: x }), null, id + ' ' + field.id);
    }
  }
  assert.equal(result('daily-average', { days: 1.5 }), null);
  assert.equal(result('vitamin-retention', { rawContent: 0 }), null);
  assert.equal(result('concentration', { volume: 0 }), null);
  assert.equal(result('fat-share', { fat: 10, energy: 89 }), null);
  assert.equal(result('fat-share', { fat: 0.1, energy: 0.9 }), 100);
  assert.equal(result('portion', { mass: 0 }), 0);
  assert.equal(result('enzyme-rate', { substrate: 0 }), 0);
});
