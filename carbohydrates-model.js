// Lab 04. Pure calculations shared by the renderer, the controls and the tests.
const Carbohydrates = (() => {
  'use strict';

  // Substrates are limited to the three disaccharides in this exercise.
  const pairs = {
    sucrose: { units: ['Glc', 'Fru'], bond: 'α(1↔2)β', enzymes: ['si'] },
    maltose: { units: ['Glc', 'Glc'], bond: 'α(1→4)', enzymes: ['mg', 'si'] },
    lactose: { units: ['Gal', 'Glc'], bond: 'β(1→4)', enzymes: ['lactase'] }
  };
  function cleave(pair, enzyme) {
    const { units, enzymes } = pairs[pair];
    return enzymes.includes(enzyme) ? [...units] : null;
  }

  // One unbranched glucose chain. Each cut releases a unit from the left end.
  // Nominal molar masses in g/mol, using C = 12, H = 1, O = 16.
  function chain(length, cuts) {
    if (!Number.isInteger(length) || length < 2 || length > 10 ||
        !Number.isInteger(cuts) || cuts < 0 || cuts >= length) {
      throw new RangeError('Check chain length and number of cuts');
    }
    const remaining = length - cuts;
    const bonds = remaining - 1;
    const mass = 162 * length + 18;
    return {
      remaining, bonds, fragments: cuts + 1, free: bonds ? cuts : length,
      atoms: [6 * remaining, 10 * remaining + 2, 5 * remaining + 1],
      mass, water: 18 * cuts, combined: 180 * cuts + 162 * remaining + 18
    };
  }

  // Matvaretabellen, grams per 100 g edible portion. Values are independent
  // entries in the source. Never infer starch by subtracting sugars on a label.
  const foods = {
    apple: { carbohydrate: 11, sugars: 10.6, starch: 0.4, fibre: 2 },
    potato: { carbohydrate: 19.9, sugars: 2, starch: 17.9, fibre: 2 }
  };
  function portion(food, grams) {
    if (!Number.isFinite(grams) || grams < 0) throw new RangeError('Check portion mass');
    const values = {};
    for (const [key, per100] of Object.entries(foods[food])) {
      values[key] = per100 * grams / 100;
    }
    return values;
  }
  function matchPotato(appleGrams) {
    return Math.round(appleGrams * foods.apple.carbohydrate / foods.potato.carbohydrate);
  }

  // Same readouts for the static page and subsequent interactions.
  function chainValues(state) {
    const { bonds, free, fragments, mass, water, combined, atoms } = state;
    const sub = n => String(n).replace(/[0-9]/g, digit => '₀₁₂₃₄₅₆₇₈₉'[digit]);
    return {
      bonds, free, fragments,
      formula: `C${sub(atoms[0])}H${sub(atoms[1])}O${sub(atoms[2])}`,
      balance: `${mass} g + ${water} g = ${combined} g`,
      water: `${water / 18} mol H₂O`
    };
  }
  function formatGrams(lang) {
    const format = new Intl.NumberFormat(lang, { maximumFractionDigits: 2 });
    return value => format.format(value) + ' g';
  }
  // 300 g of the higher-carbohydrate food contains 59.7 g.
  const barWidth = grams => (100 * grams / 60) + '%';

  return { pairs, cleave, chain, chainValues, foods, portion, matchPotato, formatGrams, barWidth };
})();
if (typeof module !== 'undefined') module.exports = Carbohydrates;
