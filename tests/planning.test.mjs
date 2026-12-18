import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import explorer from '../explorer-model.js';
import model from '../planning-model.js';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const scripts = file => [...read(file).matchAll(/src="(data\/bls\/\w+\.js)"/g)].map(match => match[1]);
const context = {};
for (const path of scripts('13_planning.html')) runInNewContext(read(path), context);
const db = await explorer.load(context.BLS4);
const row = (rows, code) => rows.find(entry => entry.ref.code === code);
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8, actual + ' vs ' + expected);
const basket = (days, items = {}) => {
  const plan = model.create();
  plan.days = days;
  for (const [code, grams] of Object.entries(items)) model.addFood(plan, code, grams);
  return plan;
};
const daily = changes => {
  const plan = basket(1);
  Object.assign(plan.profile, changes);
  const rows = model.balance(db, plan);
  return code => row(rows, code).ref;
};

test('Both editions share the explorer catalogue, link from home and label every comparison', () => {
  const refs = model.references(model.create().profile);
  assert.equal(new Set(refs.map(ref => ref.code)).size, 42);
  for (const [home, page] of [['index.html', '13_nahrungsplanung.html'], ['en.html', '13_planning.html']]) {
    assert.ok(read(home).includes('href="' + page + '"'));
    assert.equal(scripts(page).length, 8);
    assert.deepEqual(scripts(page), scripts('12_foods.html'));
    const ui = JSON.parse(read(page).match(/id="plan-copy">([^<]+)<\/script>/)[1]);
    for (const ref of refs) {
      assert.ok(ui.names[ref.code] && ui.groups[ref.group] && ui.types[ref.type], ref.code);
    }
    assert.ok(read(page).includes('creativecommons.org/licenses/by/4.0/'));
  }
  assert.doesNotMatch(read('planning.js'), /localStorage|sessionStorage|indexedDB|fetch\(|innerHTML/);
});

test('All source units match the reference units after conversion, including µg and combined omega-3', () => {
  const refs = model.references(model.create().profile);
  for (const ref of refs.filter(r => !r.unavailable)) {
    for (const code of ref.components || [ref.code]) {
      const unit = db.nutrients.get(code).unit;
      const expected = unit === ref.unit ? 1 : { 'µg/mg': 0.001, 'g/mg': 1000 }[unit + '/' + ref.unit];
      assert.equal(ref.factor ?? 1, expected, code);
    }
  }
  const oats = model.balance(db, basket(1, { C133000: 100 }));
  close(row(oats, 'MN').total, 4.93436);
  assert.equal(row(oats, 'MN').status, 'met');
  close(row(model.balance(db, basket(1, { T410052: 50 })), 'EPA_DHA').total, 842.5);
});

test('Adult tables use group, age, activity and phytate. Manual energy changes the energy-linked references', () => {
  for (const age of [18, 25, 30, 40, 50, 60, 70]) {
    for (const group of ['men', 'pre', 'post']) {
      const energy = [1.4, 1.6, 1.8, 2].map(pal => daily({ age, group, pal })('ENERCC').low);
      assert.ok(energy.every((n, i) => n > 0 && (!i || n > energy[i - 1])));
    }
  }
  const first = daily({ age: 18, group: 'pre', pal: 1.4, phytate: 300, kg: 65 });
  assert.equal(first('ENERCC').low, Math.round(7.9 * 238.83));
  close(first('PROT625').low, 53.95);
  assert.equal(first('CA').low, 1000);
  assert.equal(first('FE').low, 16);
  assert.equal(first('ZN').low, 7.5);
  assert.equal(daily({ group: 'post' })('FE').low, 11);
  assert.equal(daily({ age: 25 })('CA').low, 950);
  const custom = daily({ kcal: 2000, phytate: 1200, group: 'men' });
  assert.equal(custom('ZN').low, 16.3);
  assert.equal(custom('CHO').low, 225);
  assert.equal(custom('CHO').high, 300);
  close(custom('FAT').low, 400 / 9);
  close(custom('THIA').low, 200 / 238.83);
  close(custom('NIAEQ').low, 3200 / 238.83);
});

test('The basket holds total grams. Daily mode and shopping checks never change contributions', () => {
  const plan = basket(7, { H730132: 200 });
  const rows = model.balance(db, plan);
  const protein = row(rows, 'PROT625');
  close(protein.total, 18.166);
  close(protein.goal, 7 * 75 * 0.83);
  close(protein.gap, protein.goal - protein.total);
  close(protein.ratio, protein.total / protein.goal);
  plan.items[0].checked = plan.options.daily = true;
  plan.items[0].note = '2 Dosen';
  assert.deepEqual(model.balance(db, plan), rows);
  plan.days = 1;
  close(row(model.balance(db, plan), 'PROT625').total, protein.total);
  model.addFood(plan, 'H730132', 50);
  assert.deepEqual(plan.items, [{ code: 'H730132', grams: 250, note: '2 Dosen', checked: false }]);
  assert.throws(() => model.addFood(plan, 'H730132', model.maxGrams), /quantity/);
  assert.equal(plan.items[0].grams, 250);
});

test('Missing readings, traces and detection limits cannot create a zero or an exact gap', () => {
  for (const [code, nutrient, flag] of [['C133000', 'VITC', '<LOD or <LOQ'], ['N110000', 'VITK1', 'TR'],
    ['H730132', 'NA', '<LOQ'], ['F549100', 'ZN', '-'], ['F549100', 'VITK1', '-']]) {
    const plan = basket(1, { [code]: 100 });
    const unknown = row(model.balance(db, plan), nutrient);
    assert.equal(unknown.contributions[0].flag, flag);
    assert.equal(unknown.total, null);
    assert.equal(unknown.ratio, null);
    assert.equal(unknown.status, 'unknown');
    model.addFood(plan, 'K110132', 100);
    const rows = model.balance(db, plan);
    const partial = row(rows, nutrient);
    assert.equal(partial.missing, 1);
    assert.ok(partial.total > 0);
    assert.equal(partial.gap, null);
    assert.deepEqual(model.suggestions(db, plan, rows, partial, explorer.everyday), []);
  }
  const rows = model.balance(db, basket(1, { C133000: 100 }));
  assert.equal(row(rows, 'EPA_DHA').total, 0);
  assert.equal(row(rows, 'EPA_DHA').status, 'open');
  for (const nutrient of ['SELENIUM', 'CHOLINE']) {
    assert.ok(row(rows, nutrient).goal > 0);
    assert.equal(row(rows, nutrient).total, null);
  }
});

test('Ranges, strict limits, safe intakes and ULs remain distinct even with incomplete data', () => {
  // Synthetic 100 g fixture for exact boundary cases, using the real component indices.
  const values = Array(db.nutrients.size).fill(0);
  const food = { code: 'fixture', values };
  const lookup = { ...db, foods: new Map([...db.foods, [food.code, food]]) };
  const plan = basket(1, { fixture: 100 });
  plan.profile.kcal = 1800;
  const check = (code, value, status) => {
    values[db.nutrients.get(code).index] = value;
    const r = row(model.balance(lookup, plan), code);
    assert.equal(r.status, status, code);
    if (r.ref.type === 'limit') assert.equal(r.gap, null);
  };
  check('ENERCC', 1801, 'surplus');
  check('FAT', 40, 'met');
  check('FAT', 70, 'met');
  check('FAT', 71, 'aboveRange');
  check('FASAT', 20, 'within');
  check('NACL', 5, 'aboveLimit');
  check('MN', 8100, 'safe');
  check('CA', 2500, 'met');
  check('CA', 2501, 'ul');
  check('SUGAR', 35, 'info');
  model.addFood(plan, 'H730132', 50);
  check('NA', 2000, 'aboveLimit');
  assert.equal(row(model.balance(lookup, plan), 'NA').partial, true);
});

test('Suggestions explain a whole-period gap, respect filters and sort before rounding', () => {
  const plan = basket(3, { M111300: 100, H730132: 200 });
  const rows = model.balance(db, plan);
  const ca = row(rows, 'CA');
  const suggestions = () => model.suggestions(db, plan, rows, ca, explorer.everyday);
  const dense = suggestions();
  assert.ok(dense.length > 10);
  assert.ok(dense.every((r, i) => !i || dense[i - 1].density >= r.density));
  for (const result of dense) {
    assert.ok(result.grams * result.density / 100 >= ca.gap - 1e-8);
    assert.ok((result.grams - 1) * result.density / 100 < ca.gap);
  }
  plan.options.sort = 'energy';
  const low = suggestions();
  assert.ok(low.every((r, i) => !i || low[i - 1].kcal <= r.kcal));
  plan.options.sort = 'several';
  const several = suggestions();
  assert.ok(several.every((r, i) => !i || several[i - 1].also.length >= r.also.length));
  plan.options.basket = true;
  assert.equal(suggestions().length, 2);
  plan.options.plant = true;
  assert.deepEqual(suggestions().map(r => r.code), ['H730132']);
  assert.deepEqual(model.suggestions(db, plan, rows, row(rows, 'NACL'), explorer.everyday), []);
  assert.deepEqual(model.suggestions(db, plan, rows, row(rows, 'CLD'), explorer.everyday), []);
});

test('Portable JSON round trip preserves inputs and recomputes references, including after a locale switch', () => {
  const plan = basket(365, { C133000: 125, H730132: 550 });
  plan.name = 'Frühstück & Gemüse';
  plan.options = { daily: true, plant: true, basket: true, sort: 'energy' };
  plan.items[0].checked = true;
  plan.items[1].note = '2 × <Dose>';
  const json = model.encode(plan, db);
  assert.deepEqual(model.decode('\uFEFF' + json, db), plan);
  const edited = JSON.parse(json);
  assert.equal(edited.dailyReferences.length, 42);
  assert.equal(edited.dailyReferences[0].low, model.dailyEnergy(plan.profile));
  edited.profile.kcal = 2100;
  edited.dailyReferences[0].low = 1;
  const restored = model.decode(JSON.stringify(edited), db);
  assert.equal(model.balance(db, restored)[0].goal, 2100 * 365);
  assert.equal(edited.items[0].code, 'C133000');
  assert.ok(!json.includes('contributions'));
});

test('Incompatible and malformed plans are rejected before use', () => {
  const plan = basket(7, { H730132: 250 });
  const item = plan.items[0];
  const invalid = [
    null, [], {}, { ...plan, version: 2 }, { ...plan, database: 'other' }, { ...plan, reference: '' },
    { ...plan, name: 'a\nb' }, { ...plan, name: 'é'.repeat(81) }, { ...plan, totals: {} },
    ...[0, 366, 3.5, '1'].map(days => ({ ...plan, days })),
    ...[{ group: 0 }, { pal: 1 }, { age: 10 }, { kg: 0 }, { kcal: '2000' }, { phytate: -1 }]
      .map(change => ({ ...plan, profile: { ...plan.profile, ...change } })),
    { ...plan, options: { ...plan.options, plant: 'false' } },
    { ...plan, items: [item, item] },
    ...[{ code: 'missing' }, { grams: -1 }, { grams: 0 }, { grams: 1.1 }, { grams: '100' },
      { grams: model.maxGrams + 1 }, { checked: 1 }, { note: 'a'.repeat(121) }]
      .map(change => ({ ...plan, items: [{ ...item, ...change }] }))
  ];
  for (const value of invalid) assert.throws(() => model.decode(JSON.stringify(value), db));
  assert.throws(() => model.decode('{', db), /format/);
  assert.throws(() => model.decode('é'.repeat(model.maxBytes / 2 + 1), db), /size/);
});
