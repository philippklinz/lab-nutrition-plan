import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import model from '../explorer-model.js';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const scripts = html => [...html.matchAll(/src="(data\/bls\/\w+\.js)"/g)].map(match => match[1]);
const data = scripts(read('12_lebensmittel.html'));
const context = {};
for (const path of data) runInNewContext(read(path), context);
const db = await model.load(context.BLS4);
const search = (query, options = {}) => model.rank(db, {
  query, scope: 'all', nutrient: 'PROT625', basis: 'mass', portions: new Map(), ...options
}, 'de');
const get = (code, nutrient, mass = 100) => model.amount(db.foods.get(code), db.nutrients.get(nutrient), mass);

test('BLS 4.0 · complete bilingual records with an origin/reference for each cell', () => {
  assert.equal(db.foods.size, 7140);
  assert.equal(db.nutrients.size, 138);
  assert.equal(db.sources.length, 2207);
  const symbols = new Set([null, '-', 'TR', '<LOD', '<LOQ', '<LOD or <LOQ']);
  for (const food of db.foods.values()) {
    assert.ok(food.de && food.en && food.group);
    assert.equal(food.values.length, 138);
    assert.equal(food.sources.length, 138);
    assert.ok(food.values.every(value => Number.isFinite(value) || symbols.has(value)));
    assert.ok(food.sources.every(i => db.sources[i]?.length === 2));
  }
  assert.equal([...db.foods.values()].filter(food => food.note).length, 4);
  for (const item of db.nutrients.values()) assert.ok(item.de && item.en && item.unit && item.group.length === 2);
  assert.equal(get('K110132', 'ENERCC'), 76);
  assert.equal(get('K110132', 'WATER'), 76.3);
  assert.equal(get('K110132', 'CHO'), 15.832);
  assert.equal(get('K110132', 'FIBT'), 2.05);
  const oats = db.foods.get('C133000');
  const [origin, reference] = db.sources[oats.sources[db.nutrients.get('PROT625').index]];
  assert.equal(origin, 'Analyse');
  assert.equal(reference, '-');
  const [method, citation] = db.sources[oats.sources[db.nutrients.get('CARTB').index]];
  assert.equal(method, 'Literatur');
  assert.match(citation, /Carotenoids and Retinoids in Finnish Foods/);
});

test('Basics, Austrian aliases, English plurals and BLS codes preserve the exact preparation', () => {
  assert.equal(search('', { scope: 'everyday' }).rows.length, 87);
  for (const [query, code] of [
    ['Erdäpfel gekocht', 'K110132'], ['Topfen', 'M713100'], ['Karfiol', 'G311132'],
    ['Brokkoli', 'G312132'], ['Haferflocken', 'C133000'], ['Kidneybohnen', 'H742132'],
    ['lentils cooked', 'H730132'], ['chickpeas', 'G770432'], ['potatoes', 'K110132']
  ]) {
    assert.ok(search(query, { scope: 'everyday' }).rows.some(row => row.food.code === code), query);
  }
  assert.deepEqual(model.searchCounts(db, 'Erdäpfel'), { basics: 4, total: 204 });
  assert.equal(search('k110132').rows.length, 1);
  assert.equal(search('k110132').rows[0].food.de, 'Kartoffel geschält, gekocht');
  assert.equal(search('K110132', { scope: 'fruit' }).rows.length, 0);
});

test('Numerical order precedes rounding, equal values share a rank, missing entries come last', () => {
  const { rows } = search('', { scope: 'cooked' });
  assert.deepEqual(rows.slice(0, 3).map(row => row.food.code), ['G750432', 'H740132', 'H730132']);
  assert.ok(rows.every(row => row.food.de.includes('gekocht')));
  assert.equal(rows[1].value.toFixed(2), rows[2].value.toFixed(2));
  assert.equal(rows[2].position, 3);
  for (const order of ['asc', 'desc']) {
    const { rows, count } = search('', { nutrient: 'CARTB', order });
    assert.ok(count > 0 && count < rows.length);
    assert.ok(rows.slice(count).every(row => !row.position && !Number.isFinite(row.value)));
    for (let i = 1; i < count; i++) {
      const current = rows[i], prev = rows[i - 1];
      assert.ok(order === 'asc' ? current.value >= prev.value : current.value <= prev.value);
      assert.equal(current.position, current.value === prev.value ? prev.position : i + 1);
    }
  }
});

test('Cooked lentil example, serving-specific weights and energy conversions', () => {
  const food = db.foods.get('H730132');
  const portions = new Map([[food.code, 200]]);
  assert.equal(model.grams(food, 'portion', portions, db.energy), 200);
  assert.equal(model.grams(db.foods.get('H861000'), 'portion', portions, db.energy), 100);
  assert.equal(get(food.code, 'PROT625', 200), 18.166);
  assert.equal(search('', { scope: 'cooked', basis: 'portion', portions }).rows[0].food.code, food.code);
  assert.equal(search(food.code, { basis: 'kcal' }).rows[0].value.toFixed(2), '7.63');
  const equalEnergy = search('', { nutrient: 'ENERCC', basis: 'kcal' });
  assert.equal(equalEnergy.count, 7106);
  assert.ok(equalEnergy.rows.slice(0, equalEnergy.count).every(row => row.position === 1));
  assert.equal(get('N110000', 'ENERCC'), 0);
  assert.equal(search('N110000', { basis: 'kcal' }).count, 0);
});

test('Trace and limit flags survive serving conversion without implying zero', () => {
  for (const [food, item, flag] of [
    ['B101000', 'OLSAC', '-'], ['B111000', 'CARTB', '<LOD or <LOQ'],
    ['B121000', 'ALC', '<LOD'], ['B121000', 'TOCPHD', '<LOQ'],
    ['B121000', 'CHORL', 'TR'], ['F549100', 'ZN', null]
  ]) {
    assert.equal(get(food, item, 350), flag);
    assert.equal(search(food, { nutrient: item }).count, 0);
  }
});

for (const [lang, home, page] of [
  ['de', 'index.html', '12_lebensmittel.html'], ['en', 'en.html', '12_foods.html']
]) {
  test(`${lang} · local data, attribution, course links and the shared navigation`, () => {
    const html = read(page);
    const copy = JSON.parse(html.match(/<script type="application\/json" id="copy">(.*)<\/script>/)[1]);
    assert.deepEqual(scripts(html), data);
    assert.deepEqual(scripts(read(home)), []);
    assert.ok(read(home).includes(`href="${page}"`));
    assert.ok(html.includes(`href="${home}#explorer"`));
    assert.doesNotMatch(html, /aria-label="[^"]*undefined|class="chapter-menu"|src="https?:/);
    assert.match(html, /10\.25826\/Data20251217-134202-0/);
    assert.match(html, /creativecommons\.org\/licenses\/by\/4\.0\//);
    const footer = source => source.match(/<footer\b[\s\S]*?<\/footer>/)[0];
    assert.equal(footer(html), footer(read(home)));
    for (const food of db.foods.values()) assert.ok(copy.group[food.group]);
    for (const code of Object.keys(copy.short)) assert.ok(db.nutrients.has(code));
    const chapters = new Map();
    for (const [, lab, id] of read('explorer.js').matchAll(/'(\d\d)\/([\w-]+)'/g)) {
      if (!chapters.has(lab)) chapters.set(lab, read(copy.pages[lab]));
      assert.ok(chapters.get(lab).includes(`id="${id}"`), lab + '/' + id);
      assert.ok(copy.links[lab]);
    }
    assert.equal(chapters.size, 9);
  });
}
