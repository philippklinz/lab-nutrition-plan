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

  return { units, watts, toKcal, exchange, tissues, tissueTotal, resting, cycling, nutrients,
    meal, par, count, slotHours, schedule, change, day, balance };
})();

if (typeof module !== 'undefined') module.exports = EnergyModel;
