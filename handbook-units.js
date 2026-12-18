// Each factor is the value of one unit in its group's common base unit.
const HandbookUnits = (() => {
  'use strict';

  const groups = {
    mass: { kg: 1000, g: 1, mg: 1e-3, 'µg': 1e-6, ng: 1e-9 },
    volume: { 'm³': 1000, L: 1, dL: 0.1, mL: 1e-3, 'µL': 1e-6 },
    energy: { J: 1, kJ: 1000, MJ: 1e6, cal: 4.184, kcal: 4184, Wh: 3600, kWh: 3.6e6 },
    power: { W: 1, kW: 1000, 'kJ/h': 1000 / 3600, 'kcal/h': 4184 / 3600, 'kcal/d': 4184 / 86400 },
    time: { s: 1, min: 60, h: 3600, d: 86400 },
    amount: { mol: 1, mmol: 1e-3, 'µmol': 1e-6, nmol: 1e-9 },
    concentration: { 'g/L': 1, 'mg/L': .001, 'mg/dL': .01, 'µg/mL': .001, 'µg/L': 1e-6 },
    molarity: { 'mol/L': 1, 'mmol/L': .001, 'µmol/L': 1e-6, 'nmol/L': 1e-9 },
    fraction: { '1': 1, '%': .01, '‰': .001, ppm: 1e-6 },
    density: { 'kcal/g': 1, 'kcal/100 g': .01, 'kJ/g': 1 / 4.184, 'kJ/100 g': .01 / 4.184 }
  };

  function convert(group, value, from, to) {
    if (!Number.isFinite(value) || value < 0 || !Object.hasOwn(groups, group)) return null;
    const units = groups[group];
    if (!Object.hasOwn(units, from) || !Object.hasOwn(units, to)) return null;
    const answer = value * (units[from] / units[to]);
    return Number.isFinite(answer) && !(value > 0 && answer === 0) ? answer : null;
  }

  return { groups, convert };
})();

if (typeof module !== 'undefined') module.exports = HandbookUnits;
