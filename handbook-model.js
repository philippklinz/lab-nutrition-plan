// Lab 14. Inputs describe examples, not clinical cut-offs. Round only for display.
const HandbookModel = (() => {
  'use strict';

  const input = (id, symbol, unit, value, max, min = 0) => ({ id, symbol, unit, value, min, max });
  const formula = (unit, inputs, evaluate) => ({ unit, inputs, evaluate });

  const models = {
    portion: formula('mg', [
      input('content', 'c', 'mg/100 g', 12, 100000),
      input('mass', 'm', 'g', 150, 1000000)
    ], ({ content, mass }) => content * mass / 100),

    'daily-average': formula('µg DFE/d', [
      input('total', 'Q', 'µg DFE', 1848, 10000000),
      { ...input('days', 'd', 'd', 7, 365, 1), integer: true }
    ], ({ total, days }) => total / days),

    coverage: formula('%', [
      input('average', 'A', 'µg DFE/d', 264, 100000),
      input('reference', 'R', 'µg DFE/d', 330, 100000, 0.01)
    ], ({ average, reference }) => 100 * average / reference),

    'nutrient-density': formula('mg/100 kcal', [
      input('amount', 'Q', 'mg', 12, 1000000),
      input('energy', 'E', 'kcal', 150, 100000, 0.01)
    ], ({ amount, energy }) => 100 * amount / energy),

    'energy-density': formula('kcal/g', [
      input('energy', 'E', 'kcal', 240, 100000),
      input('mass', 'm', 'g', 150, 1000000, 0.01)
    ], ({ energy, mass }) => energy / mass),

    'food-energy': formula('kcal', [
      input('carbohydrate', 'C', 'g', 40, 10000),
      input('protein', 'P', 'g', 15, 10000),
      input('fat', 'F', 'g', 10, 10000),
      input('fibre', 'B', 'g', 5, 10000)
    ], ({ carbohydrate, protein, fat, fibre }) => 4 * (carbohydrate + protein) + 9 * fat + 2 * fibre),

    'fat-share': formula('%', [
      input('fat', 'F', 'g', 70, 10000),
      input('energy', 'E', 'kcal', 2100, 100000, 0.01)
    ], ({ fat, energy }) => {
      const ratio = 9 * fat / energy;
      // Decimal entries can differ by one rounding step at exactly 100%.
      return ratio <= 1 + Number.EPSILON ? Math.min(1, ratio) * 100 : null;
    }),

    'carbohydrate-mass': formula('g', [
      input('energy', 'E', 'kcal', 2100, 100000),
      input('percent', 'p', '%', 50, 100)
    ], ({ energy, percent }) => energy * percent / 400),

    'daily-expenditure': formula('kcal/d', [
      input('basal', 'BMR', 'kcal/d', 1500, 10000, 1),
      input('pal', 'PAL', '', 1.6, 5, 1)
    ], ({ basal, pal }) => basal * pal),

    'energy-balance': formula('kcal/d', [
      input('intake', 'I', 'kcal/d', 2100, 100000),
      input('expenditure', 'T', 'kcal/d', 2400, 100000)
    ], ({ intake, expenditure }) => intake - expenditure),

    'daily-power': formula('W', [
      input('energy', 'E', 'kcal', 2160, 100000)
    ], ({ energy }) => energy * 4184 / 86400),

    'protein-reference': formula('g/d', [
      input('mass', 'm', 'kg', 60, 300, 1)
    ], ({ mass }) => 0.83 * mass),

    'nitrogen-balance': formula('g N/d', [
      input('protein', 'P', 'g/d', 75, 1000),
      input('urine', 'U', 'g N/d', 10, 200),
      input('other', 'L', 'g N/d', 2, 200)
    ], ({ protein, urine, other }) => protein / 6.25 - urine - other),

    'glycaemic-load': formula('', [
      input('index', 'GI', '', 55, 200),
      input('available', 'C', 'g', 20, 1000)
    ], ({ index, available }) => index * available / 100),

    'salt-equivalent': formula('g', [
      input('sodium', 'Na', 'mg', 800, 100000)
    ], ({ sodium }) => sodium * 2.5 / 1000),

    'water-balance': formula('L/d', [
      input('drinks', 'D', 'L/d', 1.5, 50),
      input('food', 'F', 'L/d', 0.7, 50),
      input('metabolic', 'M', 'L/d', 0.3, 10),
      input('losses', 'L', 'L/d', 2.5, 100)
    ], ({ drinks, food, metabolic, losses }) => drinks + food + metabolic - losses),

    absorption: formula('mg', [
      input('amount', 'Q', 'mg', 10, 100000),
      input('fraction', 'p', '%', 30, 100)
    ], ({ amount, fraction }) => amount * fraction / 100),

    concentration: formula('mmol/L', [
      input('amount', 'n', 'mmol', 4, 100000),
      input('volume', 'V', 'L', 0.5, 1000, 0.001)
    ], ({ amount, volume }) => amount / volume),

    'vitamin-retention': formula('%', [
      input('rawMass', 'm₁', 'g', 200, 100000, 0.01),
      input('rawContent', 'c₁', 'mg/100 g', 50, 100000, 0.01),
      input('cookedMass', 'm₂', 'g', 150, 100000),
      input('cookedContent', 'c₂', 'mg/100 g', 60, 100000)
    ], ({ rawMass, rawContent, cookedMass, cookedContent }) =>
      100 * cookedMass * cookedContent / (rawMass * rawContent)),

    'folate-equivalents': formula('µg DFE', [
      input('folate', 'F', 'µg', 160, 10000),
      input('folicAcid', 'A', 'µg', 100, 10000)
    ], ({ folate, folicAcid }) => folate + 1.7 * folicAcid),

    'enzyme-rate': formula('µmol/min', [
      input('maximum', 'Vₘₐₓ', 'µmol/min', 12, 10000),
      input('substrate', 'S', 'mmol/L', 2, 10000),
      input('constant', 'Kₘ', 'mmol/L', 2, 10000, 0.001)
    ], ({ maximum, substrate, constant }) => maximum * substrate / (constant + substrate)),

    'sodium-loss': formula('mg', [
      input('volume', 'V', 'L', 1, 50),
      input('concentration', 'c', 'mmol/L', 40, 250)
    ], ({ volume, concentration }) => 23 * volume * concentration)
  };

  function calculate(id, values) {
    if (typeof id !== 'string' || !Object.hasOwn(models, id) ||
        !values || typeof values !== 'object' || Array.isArray(values)) return null;
    const { inputs, evaluate } = models[id];
    for (const { id: key, min, max, integer } of inputs) {
      const x = values[key];
      if (!Object.hasOwn(values, key) || !Number.isFinite(x) || x < min || x > max ||
          (integer && !Number.isInteger(x))) return null;
    }
    const result = evaluate(values);
    return Number.isFinite(result) ? result : null;
  }

  return { models, calculate };
})();

if (typeof module !== 'undefined') module.exports = HandbookModel;
