/* Mass of plant material relative to the starting water volume.
   This ratio does not describe dissolved material or systemic exposure. */
const TeaModel = (() => {
  'use strict';

  const defaults = Object.freeze({
    plant: 'peppermint', mass: 2, water: 200, state: 'dry',
    cut: 'cut', temperature: 100, time: 10
  });
  const limits = Object.freeze({
    mass: Object.freeze({ min: 0.1, max: 50, step: 0.1 }),
    water: Object.freeze({ min: 10, max: 2000, step: 1 }),
    temperature: Object.freeze({ min: 1, max: 100, step: 1 }),
    time: Object.freeze({ min: 0.5, max: 120, step: 0.5 })
  });

  function calculate(input) {
    if (!input || typeof input.plant !== 'string' || !input.plant.trim() ||
        !['dry', 'fresh'].includes(input.state) ||
        !['whole', 'cut', 'powder'].includes(input.cut)) return null;

    for (const [field, { min, max, step }] of Object.entries(limits)) {
      const n = input[field];
      if (!Number.isFinite(n) || n < min || n > max) return null;
      const steps = (n - min) / step;
      if (Math.abs(steps - Math.round(steps)) > 1e-8) return null;
    }

    return {
      gramsPer100ml: input.mass * 100 / input.water,
      gramsPerLitre: input.mass * 1000 / input.water,
      minutes: input.time,
      temperature: input.temperature
    };
  }

  return Object.freeze({ defaults, limits, calculate });
})();

if (typeof module !== 'undefined' && module.exports) module.exports = TeaModel;
