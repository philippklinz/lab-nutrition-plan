import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import explorer from '../explorer-model.js';
import plan from '../planning-model.js';
import schedule from '../meal-schedule.js';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const context = {};
for (const [, file] of read('13_planning.html').matchAll(/src="(data\/bls\/\w+\.js)"/g)) {
  runInNewContext(read(file), context);
}
const db = await explorer.load(context.BLS4);
const recipes = ['breakfast', 'snacks', 'vegan', 'mixed', 'everyday'].flatMap(file =>
  JSON.parse(read('data/meals/' + file + '.json')));
const byId = new Map(recipes.map(recipe => [recipe.id, recipe]));
const kcal = plan.dailyEnergy(plan.create().profile);
const defaults = { pattern: 'mixed', goal: 'maintain', days: 7, people: 1, budget: 2, effort: 2 };
const make = (changes = {}, reference = kcal) =>
  schedule.generate(recipes, { ...defaults, ...changes }, db, reference);

test('both offline pages contain the same recipes, translated day labels and complete presets', () => {
  for (const [file, lang, day] of [['13_nahrungsplanung.html', 'de', 'Tag'], ['13_planning.html', 'en', 'Day']]) {
    const html = read(file);
    const ui = JSON.parse(html.match(/id="plan-copy">([^<]+)<\/script>/)[1]);
    assert.equal(ui.meals.day, day);
    assert.equal(ui.meals.slots.length, 4);
    assert.equal(ui.meals.labels.length, Object.keys(schedule.presets).length);
    for (const [key, values] of Object.entries(schedule.presets)) {
      assert.equal(ui.meals[key].length, values.length, key);
    }
    assert.deepEqual(ui.packs, JSON.parse(read('data/meals/packs.json')));
    assert.equal(ui.recipes.length, byId.size);
    for (const { id, title, steps, reheat, ingredients } of ui.recipes) {
      const source = byId.get(id);
      assert.deepEqual(reheat ? [title, steps, reheat] : [title, steps], source[lang]);
      assert.deepEqual(ingredients, source.ingredients);
    }
    assert.doesNotMatch(html, /\b(Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/i);
    for (const file of ['meal-schedule', 'meal-plan', 'meal-board']) {
      assert.ok(html.includes('src="' + file + '.js"'));
      assert.doesNotMatch(read(file + '.js'), /localStorage|sessionStorage|indexedDB|fetch\(|innerHTML/);
    }
  }
});

test('recipe choices have bilingual instructions and weigh each known BLS ingredient once', () => {
  assert.equal(byId.size, recipes.length);
  for (const recipe of recipes) {
    assert.match(recipe.id, /^[a-z0-9-]+$/);
    for (const lang of ['de', 'en']) {
      const [name, steps] = recipe[lang];
      assert.ok(name.trim() && steps.trim(), recipe.id);
    }
    assert.ok(['breakfast', 'main', 'snack'].includes(recipe.slot));
    assert.ok(['vegan', 'vegetarian', 'meat', 'fish'].includes(recipe.diet));
    assert.ok([1, 2, 3].includes(recipe.budget) && Number.isInteger(recipe.minutes) && recipe.minutes > 0);
    const codes = new Set();
    for (const [code, grams] of recipe.ingredients) {
      assert.ok(db.foods.has(code) && !codes.has(code), recipe.id + ' ' + code);
      assert.ok(Number.isInteger(grams) && grams > 0, recipe.id);
      codes.add(code);
      if (recipe.diet === 'vegan') assert.doesNotMatch(code, /^(M|E1|T|U|V)/, recipe.id);
      if (recipe.diet === 'vegetarian') assert.doesNotMatch(code, /^(T|U|V)/, recipe.id);
    }
    assert.ok(schedule.energy(db, recipe.ingredients) > 0);
    assert.deepEqual(schedule.scale(recipe, 1).ingredients, recipe.ingredients);
  }
});

test('manual swaps respect the meal slot and selected dietary pattern', () => {
  for (const recipe of recipes) {
    for (const [i, slot] of ['breakfast', 'main', 'main', 'snack'].entries()) {
      const same = slot === recipe.slot;
      assert.equal(schedule.allowed(recipe, 'mixed', i), same);
      assert.equal(schedule.allowed(recipe, 'light', i), same);
      assert.equal(schedule.allowed(recipe, 'vegetarian', i), same && ['vegetarian', 'vegan'].includes(recipe.diet));
      assert.equal(schedule.allowed(recipe, 'vegan', i), same && recipe.diet === 'vegan');
    }
  }
});

function checkDays(days, options) {
  assert.equal(days.length, options.days);
  const dishes = days.flat().map(meal => byId.get(meal.recipe));
  const count = diet => dishes.filter(recipe => recipe.diet === diet).length;
  const mixed = options.pattern === 'mixed';
  const light = options.pattern === 'light';
  const long = options.days === 7;
  assert.equal(count('meat'), mixed ? (long ? 3 : 2) : Number(light));
  assert.equal(count('fish'), mixed && long ? 2 : Number(mixed || light));
  assert.equal(count('vegetarian') > 0, options.pattern !== 'vegan');
  if (options.budget === 1) assert.ok(dishes.every(recipe => recipe.budget < 3));
  const mains = dishes.filter(recipe => recipe.slot === 'main');
  assert.ok(new Set(mains).size >= (long ? 8 : 4));
  let energy = 0;
  for (const [index, day] of days.entries()) {
    const previous = days[index - 1] || [];
    assert.equal(day.length, 4);
    assert.equal(new Set(day.map(meal => meal.recipe)).size, 4);
    const reuse = (options.effort === 1 || options.budget === 1) && [1, 4].includes(index);
    for (const [slot, meal] of day.entries()) {
      const recipe = byId.get(meal.recipe);
      assert.ok(schedule.allowed(recipe, options.pattern, slot));
      if (reuse && slot === 1) {
        assert.equal(recipe.diet, 'vegan');
        assert.ok(schedule.canBatch(recipe.id));
        assert.deepEqual(meal, previous[2]);
        assert.notEqual(meal.ingredients[0], previous[2].ingredients[0]);
      } else {
        assert.ok(!previous.some(other => other.recipe === recipe.id));
      }
      assert.deepEqual(meal.ingredients.map(pair => pair[0]), recipe.ingredients.map(pair => pair[0]));
      for (const [code, grams] of meal.ingredients) {
        assert.ok(Number.isInteger(grams) && grams > 0);
        if (code === 'E111100') assert.equal(grams % 55, 0);
      }
      energy += schedule.energy(db, meal.ingredients);
    }
  }
  return energy / days.length;
}

test('all 648 combinations preserve meal frequencies and per-person quantities across household sizes', () => {
  const tiers = [1, 2, 3];
  let combinations = 0;
  for (const pattern of ['mixed', 'light', 'vegetarian', 'vegan']) {
    for (const days of [3, 7]) {
      const previousCosts = new Map();
      for (const budget of tiers) {
        let previousTime = 0;
        for (const effort of tiers) {
          let previous = 0;
          let selected;
          for (const [goal, ratio] of [['lose', 0.9], ['maintain', 1], ['gain', 1.1]]) {
            const options = { pattern, goal, days, budget, effort };
            const result = make(options);
            const average = checkDays(result, options);
            assert.ok(average > previous);
            assert.ok(Math.abs(average / kcal - ratio) < 0.04, JSON.stringify({ options, average }));
            previous = average;
            const ids = result.flat().map(meal => meal.recipe);
            if (selected) assert.deepEqual(ids, selected);
            selected = ids;
            for (const people of [2, 3]) assert.deepEqual(make({ ...options, people }), result);
            combinations += 3;
          }
          const cost = selected.reduce((sum, id) => sum + byId.get(id).budget, 0);
          const time = selected.reduce((sum, id) => sum + byId.get(id).minutes, 0);
          const label = JSON.stringify({ pattern, days, budget, effort });
          assert.ok(cost > (previousCosts.get(effort) || 0), label);
          assert.ok(time > previousTime, label);
          previousCosts.set(effort, cost);
          previousTime = time;
        }
      }
    }
  }
  assert.equal(combinations, 648);
});

test('extreme energy inputs stop at the recipe bounds and never mutate the original portions', () => {
  const snapshot = structuredClone(recipes);
  for (const [reference, factor] of [[1, 0.65], [20000, 1.65]]) {
    for (const meal of make({}, reference).flat()) {
      assert.deepEqual(meal, schedule.scale(byId.get(meal.recipe), factor));
    }
  }
  for (const factor of [-1, 0, Infinity, NaN, Number.MAX_VALUE]) {
    assert.throws(() => schedule.scale(recipes[0], factor));
  }
  for (const changes of [{ pattern: 'x' }, { goal: '' }, { days: 8 }, { people: 0 }, { effort: 4 }, { budget: '1' }]) {
    assert.throws(() => make(changes), /settings/);
  }
  assert.throws(() => schedule.energy(db, [['missing', 30]]), /ingredient/);
  assert.deepEqual(recipes, snapshot);
});
