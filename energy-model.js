// Lab 03 numerical core. No browser APIs, rounding or personal data.
// Use the same functions in the static renderer, the browser and the tests.
const EnergyModel = (() => {
  'use strict';
  const units = { J: 1, kJ: 1000, MJ: 1e6, Wh: 3600, kWh: 3.6e6, kcal: 4184 };
  const perDay = 86400;
  const watts = kcalPerDay => kcalPerDay * units.kcal / perDay;
  const toKcal = (power, hours) => power * hours * units.Wh / units.kcal;
  const exchange = (input, work, heat) => input - work - heat;

  // Illustrative 65 kg body. Specific resting rates from Elia, in Wang et al. (2010).
  const tissues = [
    ['brain', 1.4, 240], ['heart', 0.3, 440], ['liver', 1.6, 200],
    ['kidneys', 0.3, 440], ['muscle', 26, 13], ['fat', 15, 4.5], ['other', 20.4, 12]
  ].map(([id, mass, rate]) => ({ id, mass, rate, daily: mass * rate }));
  const tissueTotal = tissues.reduce((sum, tissue) => sum + tissue.daily, 0);

  // FAO/WHO/UNU, Human energy requirements, tables 5.2 and 5.1.
  const schofield = {
    f: [[14.818, 486.6], [8.126, 845.6], [9.082, 658.5]],
    m: [[15.057, 692.2], [11.472, 873.1], [11.711, 587.7]]
  };
  function resting({ age, mass, height, sex }) {
    const [a, b] = schofield[sex][age < 30 ? 0 : age < 60 ? 1 : 2];
    const c = sex === 'f' ? -161 : 5;
    const basal = a * mass + b;
    const mifflin = 10 * mass + 6.25 * height - 5 * age + c;
    return { a, b, c, basal, mifflin };
  }
  function cycling(power, efficiency, minutes) {
    const metabolic = power / (efficiency / 100);
    return { metabolic, heat: metabolic - power, kcal: toKcal(metabolic, minutes / 60) };
  }

  // Energy per gram, then the lower and upper fractions used for processing.
  const nutrients = { carbs: [4, .05, .10], protein: [4, .20, .30], fat: [9, 0, .03] };
  function meal(grams) {
    const parts = Object.entries(nutrients).map(([id, [factor, lo, hi]]) => {
      const energy = grams[id] * factor;
      return { id, energy, lo: energy * lo, hi: energy * hi };
    });
    const sum = key => parts.reduce((total, part) => total + part[key], 0);
    return { parts, energy: sum('energy'), lo: sum('lo'), hi: sum('hi') };
  }

  const par = { sleep: 1, care: 2.3, eat: 1.5, cook: 2.1, desk: 1.5, chores: 2.8, walk: 3.2, leisure: 1.4 };
  const slotHours = .5;
  const count = 24 / slotHours;
  function schedule() {
    // Each entry is [activity, number of half-hour slots]. No gaps or overlaps.
    return [['sleep', 16], ['care', 1], ['eat', 1], ['desk', 8], ['cook', 1],
      ['leisure', 1], ['desk', 8], ['walk', 2], ['chores', 2], ['cook', 1],
      ['eat', 1], ['leisure', 5], ['care', 1]].flatMap(([id, n]) => Array(n).fill(id));
  }
  function change(slots, start, end, id) {
    if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 ||
        end > count || start >= end || !Object.hasOwn(par, id)) {
      throw new RangeError('Invalid day interval or activity');
    }
    return slots.slice().fill(id, start, end);
  }
  function day(basal, slots) {
    if (slots.length !== count) throw new RangeError('A schedule must span exactly 24 hours');
    const periods = [];
    for (const [i, id] of slots.entries()) {
      if (!Object.hasOwn(par, id)) throw new RangeError('Unknown activity');
      if (periods.at(-1)?.id === id) periods.at(-1).end = i + 1;
      else periods.push({ id, start: i, end: i + 1 });
    }
    let weighted = 0;
    for (const period of periods) {
      period.hours = (period.end - period.start) * slotHours;
      period.factor = par[period.id];
      period.power = watts(basal) * period.factor;
      period.kcal = toKcal(period.power, period.hours);
      weighted += period.factor * period.hours;
    }
    const pal = weighted / 24;
    return { periods, weighted, pal, total: basal * pal, average: watts(basal * pal) };
  }
  function balance(intakes, total) {
    const cumulative = [0];
    for (const amount of intakes) cumulative.push(cumulative.at(-1) + (amount - total));
    return cumulative;
  }

  // Independent teaching examples. All gas volumes refer to dry gas at
  // the same standard conditions. The Weir approximation omits urinary N.
  const weir = (oxygen, carbonDioxide) => 3.941 * oxygen + 1.106 * carbonDioxide;
  function responseSeries(weeks, excess, feedback) {
    const series = [0];
    for (let i=0; i<weeks; i++) {
      const current = series.at(-1);
      series.push(current + excess - feedback*current);
    }
    return series;
  }
  // Controls are [key, minimum, maximum, initial value, step, unit].
  const controls = {
    lift: { inputs:[["kg",1,25,10,1,"kg"],["rise",0,4,2,0.25,"m"]], units:{"weight":"N","work":"J"} },
    integral: { inputs:[["middle",60,300,180,10,"W"]], units:{"average":"W","total":"kJ","endpoints":"kJ"} },
    calorimeter: { inputs:[["capacity",4,16,8,1,"kJ/K"],["delta",0,6,2.5,0.1,"K"]], units:{"captured":"kJ","reaction":"kJ"} },
    usable: { inputs:[["faeces",0,140,70,10,"kcal"],["urine",0,90,30,10,"kcal"]], units:{"digested":"kcal","available":"kcal"} },
    breathing: { digits:5, inputs:[["expired",15,20,17.5,0.1,"%"]], units:{"incoming":"L/min","outgoing":"L/min","uptake":"L/min"} },
    weir: { digits:5, inputs:[["oxygen",0.15,0.6,0.25,0.01,"L/min"],["carbon",0.12,0.6,0.2,0.01,"L/min"]], units:{"rate":"kcal/min","power":"W","daily":"kcal"} },
    field: { inputs:[["rq",0.7,1,0.8,0.01,""]], units:{"oxygen":"L/d","daily":"kcal/d"} },
    heat: { inputs:[["exported",250,550,350,10,"W"],["minutes",5,30,10,5,"min"]], units:{"retained":"W","change":"kJ"} },
    evaporation: { inputs:[["fraction",0,100,60,5,"%"]], units:{"evaporated":"g","cooling":"kJ","power":"W"} },
    replacement: { inputs:[["duration",15,120,60,15,"min"],["previous",1,4,1.5,0.1,""]], units:{"before":"kcal","after":"kcal","difference":"kcal"} },
    adaptation: { inputs:[["weeks",1,20,10,1,""],["percent",0,25,10,1,"%"]], units:{"linear":"kcal","stored":"kcal","next":"kcal"} },
    uncertainty: { inputs:[["intakeError",0,250,150,10,"kcal"],["outputError",0,250,120,10,"kcal"]], units:{"min":"kcal","max":"kcal","standard":"kcal"} }
  };
  const investigations = {
    lift({kg,rise}) {
      const weight = kg * 9.81;
      return { weight, work:weight * rise };
    },
    integral({middle}) {
      // Piecewise linear power over two consecutive 600-second intervals.
      const trapezoid = (60+middle)/2 * 600 / 1000;
      return { average:(60+middle)/2, total:2*trapezoid, endpoints:60*1200/1000 };
    },
    calorimeter({capacity,delta}) {
      const captured = capacity * delta;
      return { captured, reaction:-captured };
    },
    usable({faeces,urine}) {
      const digested = 700 - faeces;
      return { digested, available:digested - urine };
    },
    breathing({expired}) {
      const incoming = 10 * 0.209;
      const outgoing = 9.95 * expired/100;
      return { incoming, outgoing, uptake:incoming-outgoing };
    },
    weir({oxygen,carbon}) {
      const rate = weir(oxygen,carbon);
      return { rate, power:rate*4184/60, daily:rate*1440 };
    },
    field({rq}) {
      const oxygen = 360/rq;
      return { oxygen, daily:weir(oxygen,360) };
    },
    heat({exported,minutes}) {
      const retained = 500 - 100 - exported;
      return { retained, change:retained*minutes*60/1000 };
    },
    evaporation({fraction}) {
      const evaporated = 300*fraction/100;
      const cooling = 2.4*evaporated;
      return { evaporated, cooling, power:cooling*1000/3600 };
    },
    replacement({duration,previous}) {
      const before = 1440/24 * previous * duration/60;
      const after = 1440/24 * 3.2 * duration/60;
      return { before, after, difference:after-before };
    },
    adaptation({weeks,percent}) {
      const series = responseSeries(weeks,700,percent/100);
      return { linear:700*weeks, stored:series.at(-1), next:700-series.at(-1)*percent/100 };
    },
    uncertainty({intakeError,outputError}) {
      const width = intakeError + outputError;
      return { min:100-width, max:100+width, standard:Math.hypot(intakeError,outputError) };
    }
  };

  return { controls, investigations, responseSeries, weir, units, watts, toKcal, exchange, tissues, tissueTotal, resting, cycling, nutrients,
    meal, par, count, slotHours, schedule, change, day, balance };
})();

if (typeof module !== 'undefined') module.exports = EnergyModel;
