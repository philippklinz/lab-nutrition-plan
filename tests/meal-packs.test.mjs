import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import explorer from '../explorer-model.js';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const packs = JSON.parse(read('data/meals/packs.json'));
const context = {};
for (const [, path] of read('13_planning.html').matchAll(/src="(data\/bls\/\w+\.js)"/g)) {
  runInNewContext(read(path), context);
}
const db = await explorer.load(context.BLS4);

test('Purchase examples refer to exact BLS foods and positive, whole packs', () => {
  for (const [code, pack] of Object.entries(packs)) {
    assert.ok(db.foods.has(code), code);
    assert.ok(Array.isArray(pack) && pack.length === 3, code);
    const [unit, size, gramsPerUnit] = pack;
    assert.ok(['g', 'ml', 'egg'].includes(unit), code);
    assert.ok(Number.isSafeInteger(size) && size > 0, code);
    assert.ok(Number.isFinite(gramsPerUnit) && gramsPerUnit > 0, code);
    if (unit === 'g') assert.equal(gramsPerUnit, 1, code);
    if (unit === 'ml') assert.ok(gramsPerUnit > 0.8 && gramsPerUnit < 1.3, code);
    if (unit === 'egg') assert.equal(code, 'E111100');
  }
});

test('Example pack sizes use edible weight and keep preparation states distinct', () => {
  assert.deepEqual(packs.C133000, ['g', 500, 1]); // dry oat flakes
  assert.deepEqual(packs.M111300, ['ml', 1000, 1.03]);
  assert.deepEqual(packs.E111100, ['egg', 10, 55]); // excludes shells
  for (const code of ['H720902', 'H730902', 'H742902']) {
    assert.match(db.foods.get(code).de, /abgetropft/);
    assert.deepEqual(packs[code], ['g', 240, 1]);
  }
  // Loose apples, cooked oats and boiled lentils do not inherit a pack size.
  for (const code of ['F110100', 'C133032', 'H730132']) assert.equal(packs[code], undefined);
});
