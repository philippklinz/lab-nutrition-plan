// Lab 05. These functions supply both the static worked examples and the controls.
const Fats = (() => {
  'use strict';

  function integer(value, min, max) {
    if (!Number.isInteger(value) || value < min || value > max) {
      throw new RangeError(`Expected an integer between ${min} and ${max}`);
    }
  }

  const sub = n => String(n).replace(/[0-9]/g, digit => '₀₁₂₃₄₅₆₇₈₉'[digit]);

  // Free, unbranched monocarboxylic acid. Each C=C replaces two C–H bonds.
  function acid(carbons, doubleBonds) {
    integer(carbons, 12, 22);
    integer(doubleBonds, 0, 3);
    const hydrogen = 2 * (carbons - doubleBonds);
    return {
      hydrogen,
      formula: `C${sub(carbons)}H${sub(hydrogen)}O₂`,
      shorthand: `${carbons}:${doubleBonds}`,
      // The C=C bonds in this exercise do not share carbon atoms.
      groups: [1, carbons - 2 - 2 * doubleBonds, 2 * doubleBonds, 1]
    };
  }

  // Rounded illustrative melting points in °C, not a phase diagram for food.
  // Stearic and oleic acids follow OpenStax 27.1, elaidic acid follows LibreTexts.
  const melting = { stearic: 69, elaidic: 45, oleic: 13 };
  function phases(temperature) {
    integer(temperature, 0, 80);
    return Object.values(melting).map(point =>
      temperature < point ? 'solid' : temperature === point ? 'boundary' : 'liquid');
  }

  // Double bonds are specified by their lower-numbered carbon from the acid end.
  const positions = [[9], [9, 12], [9, 12, 15]];
  function omega(index) {
    integer(index, 0, positions.length - 1);
    const delta = positions[index];
    const family = 18 - Math.max(...delta);
    return { delta, family, shorthand: `18:${delta.length} n−${family}` };
  }

  // Even, saturated acyl chains. The last cycle yields two acetyl groups.
  function oxidize(carbons, cycles) {
    integer(carbons, 12, 20);
    if (carbons % 2) throw new RangeError('Select an even chain length');
    const limit = carbons / 2 - 1;
    integer(cycles, 0, limit);
    const acetyl = cycles === limit ? cycles + 1 : cycles;
    const oxygen = 3 * carbons / 2 - 1;
    return {
      limit, acetyl, remaining: carbons - 2 * acetyl,
      // Net equation for complete oxidation of the free acid.
      equation: `${acid(carbons, 0).formula} + ${oxygen} O₂ → ${carbons} CO₂ + ${carbons} H₂O`
    };
  }

  // Matvaretabellen, grams per 100 g of food. The fatty acid classes are
  // separate table entries and need not sum to the mass of total fat.
  const foods = {
    butter: { fat: 82, saturated: 52, mono: 19.8, poly: 1.8 },
    oil: { fat: 99, saturated: 7.3, mono: 59.3, poly: 27.7 }
  };
  function blend(grams, oilPercent) {
    integer(grams, 5, 50);
    integer(oilPercent, 0, 100);
    const oil = grams * oilPercent / 100;
    const butter = grams - oil;
    const values = {};
    for (const key of Object.keys(foods.butter)) {
      values[key] = (butter * foods.butter[key] + oil * foods.oil[key]) / 100;
    }
    // EU 1169/2011 annex XIV. Compute both label units independently.
    return { butter, oil, values, kJ: Math.round(values.fat * 37), kcal: Math.round(values.fat * 9) };
  }

  // Numeric readouts use the same functions in the static page and in the browser.
  // Single aqueous carboxyl group, illustrative pKa for butyric acid.
  function ionisation({ph}) {
    const ratio = 10 ** (ph - 4.8);
    const ionised = 100 * ratio / (1 + ratio);
    return { ratio, ionised, neutral: 100 - ionised };
  }

  // At fixed total volume, scaling the radius by 1/k requires k³ spheres.
  function emulsion({division}) {
    integer(division, 1, 4);
    return { count: division**3, radius: 1/division, area: division };
  }

  // Plasma volume 3 L. I and k describe a fictitious one-compartment system.
  function delivery({inputRate, clearance}) {
    const removal = clearance * 600;
    const steady = inputRate / clearance;
    return { removal, change: inputRate-removal, steady, concentration: steady/3 };
  }

  // Fraction of the original label still in the pool, sampled every six minutes.
  // All incoming triglycerides are unlabelled, so inflow does not enter this curve.
  function tracer(clearance) {
    return Array.from({length:61},(_,i)=>[i/10,100*Math.exp(-clearance*i/10)]);
  }

  // ATP equivalents for an even saturated chain with conventional P/O ratios.
  function yieldATP({chainSize}) {
    const {limit} = oxidize(chainSize,0);
    const {acetyl} = oxidize(chainSize,limit);
    const nadh = (limit+3*acetyl)*2.5;
    const fadh = (limit+acetyl)*1.5;
    return { nadh, fadh, direct: acetyl, net: nadh+fadh+acetyl-2 };
  }

  // Matvaretabellen kcal per 100 g of the whole food, including non-fat energy.
  const energy = { butter:744, oil:892 };
  function labels({butterMass}) {
    const {fat,saturated} = foods.butter;
    return {
      fat: butterMass*fat/100, saturated: butterMass*saturated/100,
      fatKcal: butterMass*fat*9/100, totalKcal: butterMass*energy.butter/100
    };
  }
  function exchange({reference}) {
    const fat = reference*foods.butter.fat/100;
    const oil = fat*100/foods.oil.fat;
    return {
      fat, oil, butterSaturated: reference*foods.butter.saturated/100,
      oilSaturated: oil*foods.oil.saturated/100, matchedEnergy: reference*energy.butter/energy.oil
    };
  }

  // Published RR and interval from Hooper et al. (2020), applied to a
  // hypothetical fixed baseline per 1,000. These are not individual predictions.
  function evidence({baseline}) {
    const expected = baseline*0.83;
    return { expected, difference:baseline-expected, lower:baseline*0.70, upper:baseline*0.98 };
  }

  // Invented paired measurements. The graph only exposes the observations.
  const series = [[1,1.6,1.4],[1,1.4,1.6]];
  function conclusion({hour}) {
    if (![0,2,4].includes(hour)) throw new RangeError('Choose a sampling time');
    const [a,b] = series.map(row=>row[hour/2]);
    return { a, b, delta:a-b };
  }

  const exercises = {
    acid:ionisation, emulsion, delivery, yield:yieldATP, labels, exchange, evidence, conclusion
  };

  return { acid, melting, phases, omega, oxidize, blend, exercises, tracer, series };
})();
if (typeof module !== 'undefined') module.exports = Fats;
