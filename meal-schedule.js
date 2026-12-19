// Lab 13. A schedule always describes one person's meals. The household size
// is applied later, when the planner totals the basket and shopping list.
const MealSchedule = (() => {
  'use strict';

  const slots = ['breakfast', 'main', 'main', 'snack'];
  const plants = ['vegan', 'vegetarian'];
  const mixed = [...plants, 'meat', 'fish'];
  const patterns = { mixed, light: mixed, vegetarian: plants, vegan: ['vegan'] };
  const portions = { maintain: 1, lose: 0.9, gain: 1.1 };
  const presets = {
    pattern: Object.keys(patterns), goal: Object.keys(portions),
    days: [3, 7], people: [1, 2, 3], budget: [1, 2, 3], effort: [1, 2, 3]
  };
  // The three-day menus share breakfast, supper and snack. Their fixed
  // selections leave only household size and portion goal to the planner.
  const everyday = {
    pasta: { pattern: 'vegetarian', lunches: ['spaghetti-sugo', 'fusilli-sugo', 'fusilli-sugo'] },
    potatoes: { pattern: 'mixed', lunches: ['trout-spinach-potatoes', 'spinach-potatoes-eggs', 'fried-potatoes-eggs'] },
    stew: { pattern: 'vegetarian', lunches: Array(3).fill('white-bean-goulash') },
    bake: { pattern: 'mixed', lunches: ['turkey-pasta-bake', 'broccoli-pasta-bake', 'broccoli-pasta-bake'] }
  };

  function settings(options, preset) {
    if (!preset) return options;
    if (!Object.hasOwn(everyday, preset)) throw Error('settings');
    return { ...options, preset, days: 3, pattern: everyday[preset].pattern, budget: 2, effort: 1 };
  }

  function valid(options) {
    if (!Object.entries(presets).every(([key, choices]) => choices.includes(options[key]))) return false;
    if (!Object.hasOwn(options, 'preset')) return true;
    if (typeof options.preset !== 'string' || !Object.hasOwn(everyday, options.preset)) return false;
    const fixed = settings(options, options.preset);
    return ['pattern', 'days', 'budget', 'effort'].every(key => fixed[key] === options[key]);
  }
  const portionFactor = factor => Math.max(0.65, Math.min(1.65, factor));
  const gramStep = code => code === 'E111100' ? 55 : 1;
  const substantialGrams = 70;

  // Cooked plant dishes selected for a second serving the next day.
  const batch = new Set([
    'lentil-pasta', 'corn-bean-pan', 'cabbage-noodles', 'potato-lentil-goulash',
    'green-pea-pasta', 'peanut-cabbage-pasta', 'carrot-oat-patties', 'pea-tofu-soup',
    'carrot-tahini-couscous', 'aubergine-chickpea-tray', 'quinoa-peppers', 'pumpkin-quinoa-tahini'
  ]);
  const canBatch = id => batch.has(id);

  function allowed(recipe, pattern, slotIndex) {
    return slots[slotIndex] === recipe.slot && Object.hasOwn(patterns, pattern) &&
      patterns[pattern].includes(recipe.diet);
  }

  function energy(db, ingredients) {
    return ingredients.reduce((total, [code, grams]) => {
      const density = db.foods.get(code)?.values[db.energy];
      if (!Number.isFinite(density)) throw Error('ingredient');
      return total + grams * density / 100;
    }, 0);
  }

  function scale(recipe, factor) {
    if (!Number.isFinite(factor) || factor <= 0) throw Error('quantity');
    const ingredients = recipe.ingredients.map(([code, grams]) => {
      const step = gramStep(code);
      const amount = Math.max(1, Math.round(grams * factor / step)) * step;
      if (!Number.isSafeInteger(amount)) throw Error('quantity');
      return [code, amount];
    });
    return { recipe: recipe.id, ingredients };
  }

  // The pattern controls frequency, independently of price and preparation.
  // Rows represent days, with lunch first. Unassigned slots draw from both
  // plant-based and lacto-ovo recipes, subject to the selected pattern.
  const rotation = [
    ['meat', null], [null, 'fish'], ['vegetarian', 'meat'], [null, null],
    [null, 'fish'], ['meat', 'vegetarian'], [null, null]
  ];

  function preferredDiet(pattern, day, slot) {
    if (pattern === 'vegan') return 'vegan';
    if (slots[slot] !== 'main') return null;
    const type = rotation[day][slot - 1];
    if (type === 'vegetarian') return type;
    if (pattern === 'mixed' || (pattern === 'light' && day < 2)) return type;
    return null;
  }

  // A 15-minute snack is quite involved, a 15-minute main is quick.
  // Interpolate between short and long preparation times for each slot.
  const minutes = { breakfast: [4, 20], main: [12, 48], snack: [3, 15] };
  function score(recipe, options, history) {
    const [quick, long] = minutes[recipe.slot];
    const effort = 1 + 2 * Math.min(1, Math.max(0, (recipe.minutes - quick) / (long - quick)));
    const priceGap = Math.abs(options.budget - recipe.budget);
    const effortGap = Math.abs(options.effort - effort);
    // Prefer reusing produce, dairy, opened cans and soya products. Staples
    // such as oil, spices or dry oats should not crowd out those matches.
    const shared = recipe.ingredients.filter(([code]) => /^(F|G|M|H7..902|H8)/.test(code) && history.pantry.has(code));
    const overlap = shared.length / recipe.ingredients.length;
    // Reuse yesterday's ingredients but discourage the same substantial
    // component at multiple meals on one day. These weights are editorial
    // preferences for example menus, independent of food prices or nutrition.
    const repeated = recipe.ingredients.some(([code, grams]) => grams >= substantialGrams && history.today.has(code));
    const priorUses = history.uses.get(recipe.id) || 0;
    return priceGap + effortGap + 1.5 * priorUses + 0.7 * repeated - (4 - options.budget) * overlap;
  }

  function choose(recipes, options, day, slot, double, history) {
    const diet = preferredDiet(options.pattern, day, slot);
    let best, lowest = Infinity;
    for (const recipe of recipes) {
      if (!allowed(recipe, options.pattern, slot) || history.recent.has(recipe.id)) continue;
      if (double && !canBatch(recipe.id)) continue;
      if (diet ? recipe.diet !== diet : !plants.includes(recipe.diet)) continue;
      if (options.budget === 1 && recipe.budget === 3) continue;
      const rank = score(recipe, options, history);
      if (rank < lowest) {
        best = recipe;
        lowest = rank;
      }
    }
    if (!best) throw Error('recipe');
    return best;
  }

  function everydayMeals(recipes, options, db, kcal) {
    const index = new Map(recipes.map(r => [r.id, r]));
    const meals = everyday[options.preset].lunches.map((lunch, i) => [
      'orange-almond-muesli', lunch, i === 1 ? 'cheese-bread-peppers' : 'cheese-bread-cucumber', 'chive-dip-crispbread'
    ].map((id, slot) => {
      const recipe = index.get(id);
      if (!recipe || !allowed(recipe, options.pattern, slot)) throw Error('recipe');
      return recipe;
    }));
    // Scale once across the cycle so that shared components divide evenly.
    const total = meals.flat().reduce((sum, r) => sum + energy(db, r.ingredients), 0);
    const factor = portionFactor(kcal * portions[options.goal] * meals.length / total);
    return meals.map(row => row.map(recipe => scale(recipe, factor)));
  }

  function generate(recipes, options, db, kcal) {
    const { goal, days, budget, effort } = options;
    if (!valid(options) || !Number.isFinite(kcal) || kcal <= 0) {
      throw Error('settings');
    }
    if (options.preset) return everydayMeals(recipes, options, db, kcal);
    const batchDay = day => (budget === 1 || effort === 1) && (day === 0 || day === 3);
    const uses = new Map();
    const schedule = [];
    for (let day = 0; day < days; day++) {
      const previous = schedule.at(-1) || [];
      const recent = new Set(previous.map(meal => meal.recipe));
      const pantry = new Set(previous.flatMap(meal => meal.ingredients.map(([code]) => code)));
      const saved = batchDay(day - 1) ? previous[2] : null;
      const today = new Set();
      const history = { uses, recent, pantry, today };
      function remember(ingredients) {
        for (const [code, grams] of ingredients) if (grams >= substantialGrams) today.add(code);
      }
      // Always use the base recipe when choosing dishes. Changing the energy
      // setting should change quantities without replacing the menu.
      if (saved) remember(recipes.find(recipe => recipe.id === saved.recipe).ingredients);
      const picks = slots.map((_, slot) => {
        if (saved && slot === 1) return null;
        const double = batchDay(day) && slot === 2;
        const pick = choose(recipes, options, day, slot, double, history);
        uses.set(pick.id, (uses.get(pick.id) || 0) + 1);
        recent.add(pick.id);
        remember(pick.ingredients);
        return pick;
      });

      // Size only fresh portions. Yesterday's second serving keeps its exact
      // weight but can be edited independently. Extreme custom references
      // should never turn an example recipe into an implausibly large meal.
      const remaining = kcal * portions[goal] - (saved ? energy(db, saved.ingredients) : 0);
      const base = picks.reduce((total, pick) => total + (pick ? energy(db, pick.ingredients) : 0), 0);
      const factor = portionFactor(remaining / base);
      schedule.push(picks.map(pick => pick ? scale(pick, factor) : {
        recipe: saved.recipe, ingredients: saved.ingredients.map(pair => pair.slice())
      }));
    }
    return schedule;
  }

  return { presets, everyday, settings, valid, portions, portionFactor, gramStep, allowed, canBatch, energy, scale, generate };
})();

if (typeof module !== 'undefined') module.exports = MealSchedule;
