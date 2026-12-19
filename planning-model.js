// Lab 13. Daily adult references, plan arithmetic and the portable JSON contract.
// Sources and the scope of each comparison are listed in templates/planning.html.
const NutritionPlan = (() => {
  'use strict';

  const format = 'nutrition-plan';
  const version = 1;
  const database = 'BLS-4.0';
  const reference = 'EFSA-adults-WHO-v1';
  const maxBytes = 2 * 1024 * 1024;
  const maxGrams = 1000000;
  const activity = [1.4, 1.6, 1.8, 2];
  const phytates = [300, 600, 900, 1200];
  // EFSA DRV summary, table 1. MJ/day, alternating men and women by PAL.
  const energyRows = {
    18: [9.8, 7.9, 11.2, 9.0, 12.6, 10.1, 14.0, 11.2],
    30: [9.5, 7.6, 10.8, 8.7, 12.2, 9.8, 13.5, 10.8],
    40: [9.3, 7.5, 10.7, 8.6, 12.0, 9.7, 13.4, 10.7],
    50: [9.2, 7.5, 10.5, 8.5, 11.9, 9.6, 13.2, 10.7],
    60: [8.4, 6.8, 9.6, 7.8, 10.9, 8.8, 12.1, 9.7],
    70: [8.3, 6.8, 9.5, 7.7, 10.7, 8.7, 11.9, 9.6]
  };

  function create() {
    return {
      format, version, database, reference, name: '', days: 7,
      profile: { group: 'men', age: 30, kg: 75, pal: 1.6, phytate: 900, kcal: null },
      options: { daily: false, plant: false, basket: false, sort: 'density' },
      items: []
    };
  }

  function dailyEnergy(profile) {
    const row = energyRows[profile.age === 25 ? 18 : profile.age];
    const column = activity.indexOf(profile.pal) * 2 + Number(profile.group !== 'men');
    return profile.kcal ?? Math.round(row[column] * 238.83);
  }

  function references(profile) {
    const male = profile.group === 'men';
    const kcal = dailyEnergy(profile);
    const mj = kcal / 238.83;
    const zinc = (male ? [9.4, 11.7, 14, 16.3] : [7.5, 9.3, 11, 12.7])[phytates.indexOf(profile.phytate)];
    const rows = [];
    let group = 'main';
    function add(code, unit, low, type = 'ai', extra = {}) {
      rows.push({ code, group, unit, low, type, ...extra });
    }

    // EFSA tables 2–3. Grams for energy percentages use the planned energy.
    add('ENERCC', 'kcal', kcal, 'energy');
    add('PROT625', 'g', 0.83 * profile.kg, 'pri');
    add('CHO', 'g', kcal * 0.45 / 4, 'range', { high: kcal * 0.60 / 4 });
    add('FAT', 'g', kcal * 0.20 / 9, 'range', { high: kcal * 0.35 / 9 });
    add('FIBT', 'g', 25);
    add('WATER', 'g', male ? 2500 : 2000);
    add('F18:2CN6', 'g', kcal * 0.04 / 9);
    add('F18:3CN3', 'g', kcal * 0.005 / 9);
    add('EPA_DHA', 'mg', 250, 'ai', { components: ['F20:5CN3', 'F22:6CN3'], factor: 1000 });

    // EFSA vitamin tables. K is based on phylloquinone. A uses RE, not RAE.
    group = 'vitamins';
    add('VITA', 'µg', male ? 750 : 650, 'pri');
    add('THIA', 'mg', 0.1 * mj, 'pri');
    add('RIBF', 'mg', 1.6, 'pri');
    add('NIAEQ', 'mg', 1.6 * mj, 'pri');
    add('PANTAC', 'mg', 5);
    add('VITB6', 'mg', male ? 1.7 : 1.6, 'pri', { factor: 0.001, ul: 12 });
    add('BIOT', 'µg', 40);
    add('FOL', 'µg', 330, 'pri');
    add('VITB12', 'µg', 4);
    add('VITC', 'mg', male ? 110 : 95, 'pri');
    add('VITD', 'µg', 15, 'ai', { ul: 100 });
    add('VITE', 'mg', male ? 13 : 11, 'ai', { ul: 300 });
    add('VITK1', 'µg', 70);

    group = 'minerals';
    add('CA', 'mg', profile.age === 18 ? 1000 : 950, 'pri', { ul: 2500 });
    add('FE', 'mg', profile.group === 'pre' ? 16 : 11, 'pri', { safe: 40 });
    add('MG', 'mg', male ? 350 : 300);
    add('K', 'mg', 3500);
    add('P', 'mg', 550);
    add('ZN', 'mg', zinc, 'pri', { ul: 25 });
    add('ID', 'µg', 150, 'ai', { ul: 600 });
    add('CU', 'mg', male ? 1.6 : 1.3, 'ai', { factor: 0.001, ul: 5 });
    add('MN', 'mg', 3, 'ai', { factor: 0.001, safe: 8 });
    add('MO', 'µg', 65, 'ai', { ul: 600 });
    add('CLD', 'mg', 3100, 'adequate');

    // Keep an upper constraint separate from an intake goal. No sugar target:
    // total sugars in the BLS cannot be interpreted as free sugars.
    group = 'limits';
    add('NACL', 'g', null, 'limit', { high: 5, strict: true });
    add('NA', 'mg', null, 'limit', { high: 2000, strict: true });
    add('FASAT', 'g', null, 'limit', { high: kcal * 0.1 / 9 });
    add('RETOL', 'µg', null, 'limit', { high: 3000, ul: 3000 });
    add('FD', 'mg', null, 'limit', { high: 3.3, safe: 3.3, factor: 0.001 });
    add('SUGAR', 'g', null, 'info');
    add('ALC', 'g', null, 'info');
    // No corresponding BLS 4.0 component. Preserve the reference without a fake zero.
    group = 'unavailable';
    add('SELENIUM', 'µg', 70, 'ai', { ul: 255, unavailable: true });
    add('CHOLINE', 'mg', 400, 'ai', { unavailable: true });
    return rows;
  }

  function portion(db, food, ref, grams) {
    let value = 0;
    for (const code of ref.components || [ref.code]) {
      const component = db.nutrients.get(code);
      const raw = component && food.values[component.index];
      if (!Number.isFinite(raw)) return { flag: raw || '-', value: null };
      value += raw;
    }
    return { value: value * (ref.factor ?? 1) * (grams / 100) };
  }

  // A partial sum can already cross a limit. It cannot establish an exact deficit.
  function balance(db, plan) {
    return references(plan.profile).map(ref => {
      const { days } = plan;
      const goal = ref.low === null ? null : ref.low * days;
      const high = ref.high === undefined ? null : ref.high * days;
      const limit = ref.ul ?? ref.safe;
      const contributions = ref.unavailable ? [] : plan.items.map(({ code, grams }) => ({
        code, grams, ...portion(db, db.foods.get(code), ref, grams)
      }));
      const missing = contributions.filter(part => part.value === null).length;
      const known = contributions.filter(part => part.value !== null);
      const total = ref.unavailable || (missing && !known.length) ? null
        : known.reduce((sum, part) => sum + part.value, 0);
      const partial = !!missing || total === null;
      const round = x => Number(x.toPrecision(12));
      const over = total !== null && high !== null && (ref.strict
        ? round(total) >= round(high) : round(total) > round(high));
      const warning = total !== null && limit !== undefined && round(total) > round(limit * days);
      const gap = partial || goal === null ? null : Math.max(0, round(goal) - round(total));
      const ratio = total === null || !(goal || high) ? null : total / (goal || high);
      let status = 'met';
      if (warning) status = ref.ul ? 'ul' : 'safe';
      else if (over) status = ref.type === 'limit' ? 'aboveLimit' : 'aboveRange';
      else if (partial) status = 'unknown';
      else if (ref.type === 'info') status = 'info';
      else if (ref.type === 'limit') status = 'within';
      else if (gap > 0) status = 'open';
      else if (ref.type === 'energy' && round(total) > round(goal)) status = 'surplus';
      return { ref, goal, high, total, ratio, gap, missing, partial, status, contributions };
    });
  }

  function addFood(plan, code, grams) {
    const existing = plan.items.find(item => item.code === code);
    const sum = (existing?.grams || 0) + grams;
    if (!Number.isInteger(grams) || grams < 1 || sum > maxGrams) throw Error('quantity');
    if (existing) {
      existing.grams = sum;
      existing.checked = false;
    } else plan.items.push({ code, grams, checked: false, note: '' });
  }

  // Explicit editorial subset of the everyday list. Do not infer recipe ingredients.
  const excluded = new Set('E111132 M111300 M141300 M304600 M402600 M713100 N110000 Q630000 T410052 V416172'.split(' '));
  const plant = (food, everyday) => everyday.has(food.code) && !excluded.has(food.code);

  function suggestions(db, plan, rows, row, everyday) {
    if (!row?.gap || row.ref.type === 'adequate') return [];
    const { options } = plan;
    const candidates = options.basket ? plan.items.map(item => item.code) : everyday;
    const open = rows.filter(r => r.gap > 0 && !['energy', 'adequate'].includes(r.ref.type));
    const results = [];
    for (const code of candidates) {
      const food = db.foods.get(code);
      if (options.plant && !plant(food, everyday)) continue;
      const density = portion(db, food, row.ref, 100).value;
      if (!(density > 0)) continue;
      const grams = Math.ceil(Number((100 * row.gap / density).toPrecision(12)));
      const kcal = food.values[db.energy] * grams / 100;
      // Count other open targets to which 100 g contributes at least 10% of one daily target.
      const also = open.filter(r => r !== row && portion(db, food, r.ref, 100).value >= 0.1 * r.ref.low);
      results.push({ code, grams, kcal, density, also });
    }
    const byDensity = (a, b) => b.density - a.density || a.kcal - b.kcal;
    if (options.sort === 'energy') results.sort((a, b) => a.kcal - b.kcal || byDensity(a, b));
    else if (options.sort === 'several') results.sort((a, b) => b.also.length - a.also.length || byDensity(a, b));
    else results.sort(byDensity);
    return results;
  }

  function record(value, keys) {
    return value !== null && typeof value === 'object' && !Array.isArray(value) &&
      Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
  }
  const integer = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
  const text = (s, max) => typeof s === 'string' && s.length <= max && !/[\u0000-\u001f\u007f]/.test(s);

  function validate(plan, db, recipes) {
    const base = create();
    // Keep the original basket format for files without a meal schedule.
    if (plan?.version === 2) {
      base.version = 2;
      base.menu = null;
    }
    if (!record(plan, Object.keys(base)) || plan.format !== format) throw Error('format');
    if (plan.version !== base.version || plan.database !== database || plan.reference !== reference) throw Error('version');
    if (!text(plan.name, 80) || !integer(plan.days, 1, 365)) throw Error('settings');
    const p = plan.profile, o = plan.options;
    if (!record(p, Object.keys(base.profile)) || !['men', 'pre', 'post'].includes(p.group) ||
        ![18, 25, 30, 40, 50, 60, 70].includes(p.age) || !activity.includes(p.pal) ||
        !phytates.includes(p.phytate) || !Number.isFinite(p.kg) || p.kg < 1 || p.kg > 500 ||
        (p.kcal !== null && !integer(p.kcal, 1, 20000))) throw Error('settings');
    if (!record(o, Object.keys(base.options)) || !['daily', 'plant', 'basket'].every(key => typeof o[key] === 'boolean') ||
        !['density', 'energy', 'several'].includes(o.sort)) throw Error('settings');
    if (!Array.isArray(plan.items) || plan.items.length > db.foods.size) throw Error('items');
    const seen = new Set();
    for (const item of plan.items) {
      if (!record(item, ['code', 'grams', 'checked', 'note']) || !db.foods.has(item.code) ||
          seen.has(item.code) || !integer(item.grams, 1, maxGrams) ||
          typeof item.checked !== 'boolean' || !text(item.note, 120)) throw Error('items');
      seen.add(item.code);
    }
    if (plan.version === 2) {
      const meals = typeof module !== 'undefined' ? require('./meal-plan.js') : MealPlan;
      meals.validate(plan, db, recipes);
    }
    return plan;
  }

  function decode(raw, db, recipes) {
    if (typeof raw !== 'string' || new TextEncoder().encode(raw).length > maxBytes) throw Error('size');
    let parsed;
    try { parsed = JSON.parse(raw.replace(/^\uFEFF/, '')); } catch { throw Error('format'); }
    // The exported snapshot is for readers. Never use file-supplied targets in the calculation.
    if (parsed && Object.hasOwn(parsed, 'dailyReferences')) delete parsed.dailyReferences;
    return validate(parsed, db, recipes);
  }

  function encode(plan, db, recipes) {
    validate(plan, db, recipes);
    const dailyReferences = references(plan.profile).map(({ code, type, unit, low, high, strict, ul, safe }) =>
      ({ code, type, unit, low, high, strict, ul, safe }));
    const raw = JSON.stringify({ ...plan, dailyReferences }, null, 2) + '\n';
    if (new TextEncoder().encode(raw).length > maxBytes) throw Error('size');
    return raw;
  }

  return { create, dailyEnergy, references, portion, balance, addFood, suggestions, plant, encode, decode,
    maxBytes, maxGrams };
})();

if (typeof module !== 'undefined') module.exports = NutritionPlan;
