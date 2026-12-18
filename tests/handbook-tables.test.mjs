import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { referenceTables } from '../tools/handbook-tables.mjs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const de = referenceTables('de');
const en = referenceTables('en');
const byId = Object.fromEntries(en.map(t => [t.id, t]));

test('both handbook editions have complete, sourced tables with matching quantities', () => {
  const values = rows => rows.map(row =>
    row.map(cell => cell.replaceAll(',', '.').match(/\d+(?:\.\d+)?/g)));
  assert.deepEqual(de.map(t => t.id), en.map(t => t.id));
  assert.equal(new Set(en.map(t => t.id)).size, en.length);
  for (const [i, table] of de.entries()) {
    assert.deepEqual(values(table.rows), values(en[i].rows), table.id);
    assert.deepEqual(table.links, en[i].links);
    for (const t of [table, en[i]]) {
      assert.ok(t.rows.length && t.links.length && t.sources.length);
      for (const row of t.rows) assert.equal(row.length, t.headers.length, t.id);
      for (const cell of [t.title, t.intro, t.note, ...t.headers, ...t.rows.flat()]) {
        assert.ok(typeof cell === 'string' && cell.trim(), t.id);
        assert.doesNotMatch(cell, /NaN|undefined|Infinity/);
      }
      for (const source of t.sources) {
        assert.ok(source.title.trim());
        assert.equal(new URL(source.url).protocol, 'https:');
      }
    }
  }
});

test('table links resolve to the relevant chapter or tool in each edition', () => {
  for (const [overview, tables] of [['index.html', de], ['en.html', en]]) {
    const pages = new Map([...read(overview).matchAll(/href="((\d\d)_[\w-]+\.html)"/g)]
      .map(([, file, lab]) => [lab, read(file)]));
    for (const link of new Set(tables.flatMap(t => t.links))) {
      const [lab, target] = link.split('/');
      assert.ok(pages.get(lab)?.includes('id="' + target + '"'), overview + ' ' + link);
    }
  }
});

test('B9 values distinguish nutrient intake, labelling and forms covered by the UL', () => {
  const row = id => byId[id].rows.find(([label]) => label.includes('B₉'));
  assert.equal(byId.vitamins.rows.length, 13);
  assert.deepEqual(row('vitamins').slice(1), ['330 µg', '330 µg', 'PRI']);
  assert.match(row('vitamins')[0], /DFE/);
  assert.equal(byId.equivalents.rows.find(([label]) => label.includes('Folic acid'))[2], '1.7 µg DFE');
  assert.equal(row('food-labels')[1], '200 µg');
  assert.equal(row('upper-levels')[1], '1000 µg');
  assert.match(row('upper-levels')[2], /supplements/);
  assert.match(byId['upper-levels'].note, /naturally occurring food folate/);
});

test('group, age, phytate and energy-dependent daily values retain their basis', () => {
  assert.deepEqual(byId.zinc.rows[2], ['900 mg', '11 mg', '14 mg']);
  assert.deepEqual(byId.minerals.rows.slice(0, 2).map(row => row[1]), ['1000 mg', '950 mg']);
  assert.deepEqual(byId['trace-elements'].rows.slice(0, 2).map(row => row[1]), ['16 mg', '11 mg']);
  assert.equal(byId.vitamins.rows.find(([label]) => label.includes('Thiamine'))[1], '0.1 mg/MJ');
  assert.equal(byId.vitamins.rows.find(([label]) => label.includes('Niacin'))[2], '1.6 mg/MJ');
  assert.deepEqual(byId['safe-levels'].rows.map(row => row[1]), ['40 mg', '8 mg', '3.3 mg']);
});

test('protein scoring and label energy use their own denominators and factors', () => {
  const amino = byId['amino-acids'];
  assert.equal(amino.rows.length, 9);
  assert.equal(amino.headers[2], 'mg/g protein');
  assert.equal(amino.rows.find(row => row[1] === 'Met + Cys')[2], '23');
  assert.equal(amino.rows.find(row => row[1] === 'Trp')[2], '6.6');
  const factor = name => byId['energy-factors'].rows.find(row => row[0] === name).slice(1);
  assert.deepEqual(factor('Fat'), ['37', '9']);
  assert.deepEqual(factor('Erythritol'), ['0', '0']);
  assert.deepEqual(factor('Polyols except erythritol'), ['10', '2.4']);
});
