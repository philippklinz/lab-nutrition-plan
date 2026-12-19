import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import explorer from '../explorer-model.js';
import model from '../planning-model.js';
import meals from '../meal-plan.js';
import schedule from '../meal-schedule.js';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const data = file => JSON.parse(read('data/meals/' + file + '.json'));
const context = {};
for (const [, path] of read('13_planning.html').matchAll(/src="(data\/bls\/\w+\.js)"/g)) {
  runInNewContext(read(path), context);
}
const db = await explorer.load(context.BLS4);
const item = (plan, code) => plan.items.find(entry => entry.code === code);
const edit = (plan, day, slot, replacement) => meals.edit(plan, day, slot, replacement, model.maxGrams);

// Fixed examples make the gram totals independent of recipe selection.
const oats = { id: 'oats', slot: 'breakfast', diet: 'vegetarian', ingredients: [['C133000', 60], ['M111300', 150]] };
const eggs = { id: 'eggs', slot: 'breakfast', diet: 'vegetarian', ingredients: [['E111100', 110]] };
const stew = { id: 'potato-lentil-goulash', slot: 'main', diet: 'vegan', ingredients: [['H730132', 200], ['K110132', 250]] };
const examples = [oats, eggs, stew];
const serving = recipe => schedule.scale(recipe, 1);
function example() {
  return meals.reconcile(model.create(), {
    pattern: 'vegetarian', goal: 'maintain', budget: 1, effort: 1, people: 1, kcal: 2200,
    meals: [
      [serving(oats), null, serving(stew), null],
      [serving(oats), serving(stew), null, null],
      [serving(eggs), null, null, null]
    ]
  }, model.maxGrams);
}

test('swapping, removing and restoring meals preserves additions and only invalidates changed checks', () => {
  const plan = example();
  model.addFood(plan, 'C133000', 20);
  model.addFood(plan, 'H210100', 30);
  for (const entry of plan.items) entry.checked = true;
  item(plan, 'C133000').note = 'Großblatt';
  const swapped = edit(plan, 0, 0, serving(eggs));
  assert.deepEqual(item(swapped, 'C133000'), { code: 'C133000', grams: 80, checked: false, note: 'Großblatt' });
  assert.equal(item(swapped, 'E111100').grams, 220);
  assert.equal(item(swapped, 'H730132').checked, true);
  assert.deepEqual(item(swapped, 'H210100'), item(plan, 'H210100'));
  const removed = edit(swapped, 1, 0, null);
  assert.equal(item(removed, 'C133000').grams, 20);
  assert.equal(item(removed, 'M111300'), undefined);
  const restored = edit(removed, 1, 0, serving(oats));
  assert.deepEqual(item(restored, 'M111300'), { code: 'M111300', grams: 150, checked: false, note: '' });
  assert.deepEqual(meals.totals(restored.menu), meals.totals(swapped.menu));
  assert.equal(item(plan, 'C133000').grams, 140);
});

test('a batch counts both servings once and separates when one serving changes', () => {
  const plan = example();
  assert.equal(meals.batch(plan.menu, 0, 2), 1);
  assert.equal(meals.batch(plan.menu, 1, 1), -1);
  assert.equal(item(plan, 'H730132').grams, 400);
  const half = edit(plan, 1, 1, schedule.scale(stew, 0.5));
  assert.equal(meals.batch(half.menu, 0, 2), 0);
  assert.equal(meals.batch(half.menu, 1, 1), 0);
  assert.equal(item(half, 'H730132').grams, 300);
  const before = model.balance(db, plan)[0].total;
  const after = model.balance(db, half)[0].total;
  assert.ok(Math.abs(before - after - schedule.energy(db, half.menu.meals[1][1].ingredients)) < 1e-8);
});

test('choosing the same cold salad for two meals does not create a cooking batch', () => {
  const salad = data('vegan').find(recipe => recipe.id === 'apple-lentil-salad');
  const dinner = edit(example(), 0, 2, serving(salad));
  const repeated = edit(dinner, 1, 1, serving(salad));
  assert.equal(meals.batch(repeated.menu, 0, 2), 0);
  assert.equal(meals.batch(repeated.menu, 1, 1), 0);
});

test('an edit that would overflow an added quantity leaves the original basket intact', () => {
  const plan = example();
  model.addFood(plan, 'C133000', model.maxGrams - item(plan, 'C133000').grams);
  const before = structuredClone(plan);
  assert.throws(() => edit(plan, 0, 0, schedule.scale(oats, 2)), /quantity/);
  assert.deepEqual(plan, before);
});

test('household portions and example packs affect purchases only', () => {
  const one = example();
  one.items[0].checked = true;
  one.items[0].note = 'Vorrat';
  const three = meals.reconcile(one, { ...one.menu, people: 3 }, model.maxGrams);
  assert.equal(three.items[0].checked, false);
  assert.equal(three.items[0].note, 'Vorrat');
  const packs = data('packs');
  const buy = code => meals.purchase(item(three, code).grams, three.menu.people, packs[code]);
  assert.deepEqual(buy('C133000'), { needed: 360, unit: 'g', size: 500, count: 1, buy: 500 });
  assert.deepEqual(buy('E111100'), { needed: 330, unit: 'egg', size: 10, count: 1, buy: 10 });
  assert.equal(meals.purchase(515, 2, packs.M111300).count, 1);
  assert.equal(meals.purchase(516, 2, packs.M111300).count, 2);
  assert.deepEqual(meals.purchase(123, 3), { needed: 369 });
  assert.deepEqual(model.balance(db, three), model.balance(db, one));
});

test('both basket files and edited generated schedules round-trip with recalculated references', () => {
  const recipes = ['breakfast', 'snacks', 'vegan', 'mixed', 'everyday'].flatMap(data);
  const base = model.create();
  base.profile.kcal = 2150;
  base.name = 'Plan Ä';
  const legacy = model.encode(base, db);
  assert.deepEqual(model.decode(legacy, db, recipes), base);
  const settings = { pattern: 'vegan', goal: 'maintain', days: 7, people: 2, budget: 1, effort: 2 };
  const built = meals.build(base, settings, recipes, db, model.dailyEnergy(base.profile), model.maxGrams);
  assert.equal(built.version, 2);
  assert.equal(built.name, base.name);
  assert.deepEqual(new Map(built.items.map(i => [i.code, i.grams])), meals.totals(built.menu));
  const plan = edit(built, 1, 3, null);
  model.addFood(plan, 'C133000', 33);
  item(plan, 'C133000').checked = true;
  item(plan, 'C133000').note = 'Vorrat prüfen';
  const file = JSON.parse(model.encode(plan, db, recipes));
  file.dailyReferences[0].low = 1;
  const restored = model.decode(JSON.stringify(file), db, recipes);
  assert.deepEqual(restored, plan);
  assert.equal(model.balance(db, restored)[0].goal, 2150 * 7);
});

test('v2 imports reject incompatible settings, recipes, ingredients and incomplete baskets', () => {
  const plan = example();
  const { menu } = plan;
  const invalid = value => assert.throws(() => model.decode(JSON.stringify(value), db, examples));
  assert.deepEqual(model.decode(model.encode(plan, db, examples), db, examples), plan);
  for (const patch of [
    { pattern: 'vegan' }, { goal: 'other' }, { people: 4 }, { budget: '1' }, { effort: 1.5 },
    { kcal: 0 }, { other: true }, { meals: [] }, { meals: [[], [], []] }
  ]) invalid({ ...plan, menu: { ...menu, ...patch } });
  for (const meal of [
    serving(stew), { recipe: 'missing', ingredients: [] }, { ...serving(eggs), extra: true },
    ...[[], [['E111100', 42]], [['E111100', 0]], [['E111100', 55.5]], [['M111300', 55]],
      [['E111100', 55, 1]], [['E111100', 55], ['E111100', 55]]].map(ingredients => ({ recipe: 'eggs', ingredients }))
  ]) {
    const copy = structuredClone(plan);
    copy.menu.meals[2][0] = meal;
    invalid(copy);
  }
  invalid({ ...plan, days: 7 });
  invalid({ ...plan, items: plan.items.slice(1) });
  item(plan, 'C133000').grams--;
  invalid(plan);
});

const everyday = data('everyday');
const catalog = new Map(everyday.map(recipe => [recipe.id, recipe]));
function template(preset, people = 1, goal = 'maintain') {
  const options = schedule.settings({ people, goal }, preset);
  return meals.build(model.create(), options, everyday, db, 2200, model.maxGrams);
}

test('the four three-day templates have a common base, one fish lunch and one turkey lunch per rotation', () => {
  const rotation = {
    pasta: ['spaghetti-sugo', 'fusilli-sugo', 'fusilli-sugo'],
    potatoes: ['trout-spinach-potatoes', 'spinach-potatoes-eggs', 'fried-potatoes-eggs'],
    stew: Array(3).fill('white-bean-goulash'),
    bake: ['turkey-pasta-bake', 'broccoli-pasta-bake', 'broccoli-pasta-bake']
  };
  assert.deepEqual(Object.keys(schedule.everyday), Object.keys(rotation));
  const common = template('pasta').menu.meals.map(row => [0, 2, 3].map(i => row[i].recipe));
  assert.equal(common[0][1], 'cheese-bread-cucumber');
  for (const [preset, lunches] of Object.entries(rotation)) {
    for (const [goal, multiplier] of Object.entries(schedule.portions)) {
      const single = template(preset, 1, goal);
      for (const people of [1, 2, 3]) {
        const plan = template(preset, people, goal);
        assert.equal(plan.days, 3);
        assert.equal(plan.menu.preset, preset);
        assert.deepEqual(plan.menu.meals.map(row => row[1].recipe), lunches);
        assert.deepEqual(plan.menu.meals.map(row => [0, 2, 3].map(i => row[i].recipe)), common);
        assert.deepEqual(plan.items, single.items);
        const energy = plan.menu.meals.flat().reduce((sum, meal) => sum + schedule.energy(db, meal.ingredients), 0);
        assert.ok(Math.abs(energy / 3 - 2200 * multiplier) < 50);
        assert.ok(Math.abs(energy - model.balance(db, plan)[0].total) < 1e-6);
        assert.deepEqual(model.decode(model.encode(plan, db, everyday), db, everyday), plan);
      }
    }
  }
});

test('preparation groups count only shared ingredients and rebuild when a portion changes', () => {
  for (const [preset, key, fresh] of [
    ['pasta', 'H730000', 'E401000'], ['potatoes', 'K110100', 'T422112'],
    ['stew', 'H740902', null], ['bake', 'G312200', 'V486100']
  ]) {
    const plan = template(preset);
    const group = (p, day) => meals.preparation(p.menu, catalog, day, 1);
    const first = group(plan, 0);
    assert.deepEqual([first.first, first.last], [0, 2]);
    assert.deepEqual(group(plan, 2), first);
    assert.ok(first.codes.has(key));
    assert.ok(!first.codes.has(fresh));
    const portion = structuredClone(plan.menu.meals[0][1]);
    const grams = code => portion.ingredients.find(pair => pair[0] === code);
    assert.equal(item(plan, key).grams, 3 * grams(key)[1]);
    if (fresh) {
      grams(fresh)[1]++;
      assert.deepEqual(group(edit(plan, 0, 1, portion), 0), first);
    }
    grams(key)[1]++;
    const edited = edit(plan, 0, 1, portion);
    assert.equal(group(edited, 0), null);
    assert.equal(group(edited, 2).first, 1);
    assert.equal(item(edited, key).grams, item(plan, key).grams + 1);
    const gap = edit(plan, 1, 1, null);
    assert.equal(group(gap, 0), null);
    assert.equal(group(gap, 2), null);
  }
});

test('dry pasta contributes once to the balance and packs are rounded separately by shape', () => {
  const plan = template('pasta', 2);
  const grams = item(plan, 'E401000').grams;
  const packs = meals.pastaPurchases(plan.menu, catalog, grams, data('packs').E401000);
  assert.deepEqual(packs.map(p => p.shape), ['Spaghetti', 'Fusilli']);
  assert.equal(packs[1].needed, packs[0].needed * 2);
  assert.equal(packs[0].needed + packs[1].needed, 2 * grams);
  for (const pack of packs) assert.equal(pack.buy, Math.ceil(pack.needed / 500) * 500);
});

test('a saved template accepts meal edits but rejects forged template names and incompatible settings', () => {
  const plan = edit(template('stew'), 1, 3, serving(catalog.get('creamy-cucumber-salad')));
  assert.deepEqual(model.decode(model.encode(plan, db, everyday), db, everyday), plan);
  for (const preset of ['potatoes', 'unknown', '__proto__', null, ['stew'], '']) {
    const file = { ...plan, menu: { ...plan.menu, preset } };
    assert.throws(() => model.decode(JSON.stringify(file), db, everyday), /menu/);
  }
  assert.throws(() => schedule.settings({}, 'unknown'), /settings/);
});
