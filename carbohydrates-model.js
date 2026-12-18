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

  // Each experiment is evaluated for the initial HTML and again for every
  // control change. Keep calculations at full precision until display.
  const mean = values => values.reduce((a,b)=>a+b,0) / values.length;

  function atoms({amount}) {
    const mol = amount/1000;
    return { mol, carbon:72*mol, hydrogen:12*mol, oxygen:96*mol, mass:180*mol };
  }

  // An acyclic 24-unit chain has 23 edges. Each branch replaces one 1→4 bond.
  function branching({branches}) {
    if (!Number.isInteger(branches) || branches<0 || branches>3) throw new RangeError('Choose 0–3 branches');
    return { linearBonds:23-branches, branchBonds:branches, ends:branches+1 };
  }

  function kinetics({substrate,enzyme}) {
    const maximum = 120*enzyme/100;
    const rate = maximum*substrate/(4+substrate);
    return { maximum, rate, released:2*rate };
  }

  // Only count sodium entry due to SGLT1. Three Na⁺ leave per pump cycle.
  function gradient({transported}) {
    const sodium = 2*transported;
    const cycles = sodium/3;
    return { sodium, potassium:cycles*2, cycles };
  }

  // An illustrative, well-mixed 5 L pool with constant rates for ten minutes.
  function glucose({inflow,outflow}) {
    const net = inflow-outflow;
    const total = 25+10*net;
    return { net, total, concentration:total/5 };
  }

  // Conventional ATP equivalents per glucose. Both cytosolic electron
  // pairs use the chosen distribution of mitochondrial shuttles.
  function respiration({malate}) {
    const cytosol = 2*(2.5*malate/100+1.5*(1-malate/100));
    const direct = 4;
    const matrix = 8*2.5+2*1.5;
    return { direct, matrix, cytosol, yield:direct+matrix+cytosol };
  }

  // EU 1169/2011 Annex XIV. In this example sorbitol is the only polyol.
  function labels({serving}) {
    const factor = serving/100;
    const other = (30-6)*factor, sorbitol = 6*factor, fibre = 5*factor;
    return { other, sorbitol, fibre, kJ:17*other+10*sorbitol+8*fibre, kcal:4*other+2.4*sorbitol+2*fibre };
  }

  // Linear interpolation. A crossing of the baseline divides a trapezoid
  // into two triangles. Only the triangle above baseline contributes to iAUC.
  function increments(samples,minutes) {
    const baseline = samples[0];
    const points = [[0,0]];
    let area = 0;
    for (let i=1;i<samples.length;i++) {
      const a = samples[i-1]-baseline, b = samples[i]-baseline;
      const start = (i-1)*minutes;
      if (a*b<0) {
        const toZero = minutes*a/(a-b);
        points.push([start+toZero,0]);
        area += a>0 ? a*toZero/2 : b*(minutes-toZero)/2;
      } else {
        area += minutes*(Math.max(0,a)+Math.max(0,b))/2;
      }
      points.push([i*minutes,b]);
    }
    return {area,points};
  }
  function timeCourse({at60,at90}) {
    return increments([5,7,at60,at90,5],30);
  }
  function curve(input) {
    const {area,points} = timeCourse(input);
    return { peak:5+Math.max(...points.map(([,y])=>y)), area };
  }

  // Two fictional subjects, each with two separate reference sessions.
  function index({testA,testB}) {
    const refA = mean([160,180]), refB = mean([70,90]);
    const a = 100*testA/refA, b = 100*testB/refB;
    return { a, b, average:mean([a,b]), pooled:100*(testA+testB)/(refA+refB) };
  }
  function load({gi,available}) {
    return { load:gi*available/100 };
  }

  // Fictional paired areas in mmol·min/L. Person order stays fixed.
  const fresh = [120,160,100,140,130,110];
  const chilled = last => [100,130,110,120,125,last];
  function evidence({last}) {
    const changes = chilled(last).map((value,i)=>value-fresh[i]);
    return { lastChange:changes.at(-1), lower:changes.filter(d=>d<0).length, average:mean(changes) };
  }

  const exercises = {
    atoms, branching, kinetics, gradient, glucose, respiration, labels, curve, index, load, evidence
  };
  return {
    pairs, cleave, chain, chainValues, foods, portion, matchPotato, formatGrams, barWidth,
    exercises, increments, timeCourse, fresh, chilled
  };
})();
if (typeof module !== 'undefined') module.exports = Carbohydrates;
