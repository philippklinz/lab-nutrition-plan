// The basket and reference values use one person's edible grams. Only the
// household quantities and the purchase list include the other portions.
const MealPlan = (() => {
  'use strict';
  const schedule = typeof module !== 'undefined' ? require('./meal-schedule.js') : MealSchedule;
  const maxIngredient = 5000;

  function totals(menu) {
    const grams = new Map();
    for (const meal of menu?.meals.flat() || []) {
      if (!meal) continue;
      for (const [code, amount] of meal.ingredients) grams.set(code, (grams.get(code) || 0) + amount);
    }
    return grams;
  }

  // Manual additions are the grams above the sum of all scheduled meals.
  // Compute them before replacing a recipe, even if it uses the same foods.
  function reconcile(plan, menu, maxGrams) {
    const before = totals(plan.menu);
    const after = totals(menu);
    const items = [];
    for (const item of plan.items) {
      const extra = item.grams - (before.get(item.code) || 0);
      const grams = extra + (after.get(item.code) || 0);
      if (extra < 0 || grams > maxGrams) throw Error('quantity');
      after.delete(item.code);
      if (!grams) continue;
      const checked = item.checked && item.grams === grams && plan.menu?.people === menu.people;
      items.push({ ...item, grams, checked });
    }
    for (const [code, grams] of after) items.push({ code, grams, note: '', checked: false });
    return { ...plan, version: 2, days: menu.meals.length, menu, items };
  }

  function build(plan, options, recipes, db, kcal, maxGrams) {
    const { pattern, goal, budget, effort, people } = options;
    const meals = schedule.generate(recipes, options, db, kcal);
    const menu = { pattern, goal, budget, effort, people, kcal, meals };
    if (options.preset) menu.preset = options.preset;
    const next = reconcile({ ...plan, items: [] }, menu, maxGrams);
    next.options = { ...plan.options, daily: true, plant: ['vegetarian', 'vegan'].includes(pattern) };
    return next;
  }

  function edit(plan, day, slot, replacement, maxGrams) {
    const meals = plan.menu.meals.map(row => row.slice());
    meals[day][slot] = replacement;
    return reconcile(plan, { ...plan.menu, meals }, maxGrams);
  }

  // A pair stops being a batch as soon as either of its recipes or amounts changes.
  function batch(menu, day, slot) {
    if (slot !== 1 && slot !== 2) return 0;
    const dinner = slot === 2 ? day : day - 1;
    const a = menu.meals[dinner]?.[2], b = menu.meals[dinner + 1]?.[1];
    if (!a || !b || !schedule.canBatch(a.recipe) || a.recipe !== b.recipe || a.ingredients.some(([code, grams], i) =>
      b.ingredients[i][0] !== code || b.ingredients[i][1] !== grams)) return 0;
    return slot === 2 ? 1 : -1;
  }

  // Keep the meal's edible portion unchanged. Derive preparation groups from
  // consecutive matching components, including after edits and file imports.
  function preparation(menu, catalog, day, slot) {
    const meal = menu.meals[day][slot];
    const recipe = catalog.get(meal?.recipe);
    if (!recipe?.component) return null;
    const shared = meal.ingredients.filter(([code]) => !recipe.fresh.includes(code));
    const matches = i => {
      const other = menu.meals[i]?.[slot];
      return catalog.get(other?.recipe)?.component === recipe.component &&
        shared.every(([code, grams]) => other.ingredients.some(([c, g]) => c === code && g === grams));
    };
    let first = day;
    while (matches(first - 1)) first--;
    // A longer run starts a new batch every third day.
    first += 3 * Math.floor((day - first) / 3);
    let last = first;
    while (last < first + 2 && matches(last + 1)) last++;
    if (last === first) return null;
    return { first, last, component: recipe.component, codes: new Set(shared.map(([code]) => code)) };
  }

  // BLS combines dry egg-free pasta under one code. Retain the shapes on
  // the shopping list and round each variety to its own pack only there.
  function pastaPurchases(menu, catalog, grams, pack) {
    const shapes = new Map();
    let remaining = grams;
    for (const meal of menu?.meals.flat() || []) {
      const shape = catalog.get(meal?.recipe)?.pasta;
      if (!shape) continue;
      const [, quantity] = meal.ingredients.find(([code]) => code === 'E401000');
      shapes.set(shape, (shapes.get(shape) || 0) + quantity);
      remaining -= quantity;
    }
    if (shapes.size && remaining > 0) shapes.set('', remaining);
    return Array.from(shapes, ([shape, quantity]) => ({ shape, ...purchase(quantity, menu.people, pack) }));
  }

  // An example pack never changes the quantities in the nutrient calculation.
  function purchase(grams, people, pack) {
    const needed = grams * people;
    if (!pack) return { needed };
    const [unit, size, density] = pack;
    // Decimal densities can put an exact multiple just above a whole pack.
    const count = Math.ceil(Number((needed / (size * density)).toPrecision(12)));
    return { needed, unit, size, count, buy: count * size };
  }

  function validate(plan, db, recipes) {
    const m = plan.menu;
    const shape = (obj, keys) => obj && typeof obj === 'object' && !Array.isArray(obj) &&
      Object.keys(obj).length === keys.length && keys.every(k => Object.hasOwn(obj, k));
    const keys = ['pattern', 'goal', 'budget', 'effort', 'people', 'kcal', 'meals'];
    if (m && Object.hasOwn(m, 'preset')) keys.push('preset');
    if (!shape(m, keys) ||
        !schedule.valid({ ...m, days: plan.days }) ||
        !Number.isInteger(m.kcal) || m.kcal < 1 || m.kcal > 20000 ||
        !Array.isArray(m.meals) || m.meals.length !== plan.days ||
        !Array.isArray(recipes)) throw Error('menu');
    const catalog = new Map(recipes.map(r => [r.id, r]));
    for (const day of m.meals) {
      if (!Array.isArray(day) || day.length !== 4) throw Error('menu');
      for (const [slot, meal] of day.entries()) {
        if (meal === null) continue;
        if (!shape(meal, ['recipe', 'ingredients'])) throw Error('menu');
        const base = catalog.get(meal.recipe);
        if (!base || !schedule.allowed(base, m.pattern, slot) ||
            !Array.isArray(meal.ingredients) || meal.ingredients.length !== base.ingredients.length) {
          throw Error('menu');
        }
        for (const [i, pair] of meal.ingredients.entries()) {
          if (!Array.isArray(pair) || pair.length !== 2 || pair[0] !== base.ingredients[i][0] ||
              !db.foods.has(pair[0]) || !Number.isInteger(pair[1]) || pair[1] < 1 || pair[1] > maxIngredient ||
              pair[1] % schedule.gramStep(pair[0]) !== 0) throw Error('menu');
        }
      }
    }
    const items = new Map(plan.items.map(item => [item.code, item.grams]));
    for (const [code, amount] of totals(m)) {
      if (!(items.get(code) >= amount)) throw Error('menu');
    }
  }

  return { build, edit, reconcile, batch, preparation, pastaPurchases, validate, totals, purchase, maxIngredient };
})();
if (typeof module !== 'undefined') module.exports = MealPlan;
