const test = require('node:test');
const assert = require('node:assert/strict');
const model = require('../energy-model.js');

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8, actual + ' vs ' + expected);
const person = { age: 35, mass: 65, height: 170, sex: 'f' };
const basal = model.resting(person).basal;

test('thermochemical kcal, joules and average power are consistent', () => {
  assert.deepEqual(model.units, { J: 1, kJ: 1000, MJ: 1e6, Wh: 3600, kWh: 3.6e6, kcal: 4184 });
  close(model.toKcal(100, 24), 8640000 / 4184);
  close(model.toKcal(100, 24), model.toKcal(200, 12));
  close(model.watts(model.toKcal(100, 24)), 100);
  close(model.toKcal(0, .5), 0);
});

test('energy crosses the boundary once, with signed storage', () => {
  assert.equal(model.exchange(2400, 200, 2200), 0);
  assert.equal(model.exchange(2400, 300, 2200), -100);
  assert.equal(model.exchange(2500, 200, 2200), 100);
});

test('the organ example accounts for all 65 kg', () => {
  close(model.tissues.reduce((n, t) => n + t.mass, 0), 65);
  close(model.tissueTotal, 1570.3);
  assert.equal(model.tissues.find(t => t.id === 'heart').daily, 132);
  assert.equal(model.tissues.find(t => t.id === 'muscle').daily, 338);
});

test('basal and resting equations differ in height and age dependence', () => {
  close(basal, 1373.79);
  close(model.resting(person).mifflin, 1376.5);
  const taller = model.resting({ ...person, height: 180 });
  close(taller.basal, basal);
  close(taller.mifflin, 1439);
  for (const [sex, rates] of [['f', [14.818, 8.126, 9.082]], ['m', [15.057, 11.472, 11.711]]]) {
    const estimate = age => model.resting({ ...person, age, sex });
    for (const [i, age] of [29, 30, 60].entries()) assert.equal(estimate(age).a, rates[i]);
    assert.equal(estimate(59).a, rates[1]);
    close(estimate(29).mifflin - estimate(30).mifflin, 5);
  }
});

test('gross cycling power is split between crank work and heat', () => {
  const ride = model.cycling(100, 20, 30);
  close(ride.metabolic, 500);
  close(ride.heat, 400);
  close(ride.kcal, 900000 / 4184);
  close(model.cycling(100, 25, 30).kcal, .8 * ride.kcal);
});

test('equal-energy meals can have different processing costs', () => {
  const a = model.meal({ carbs: 85, protein: 20, fat: 20 });
  const b = model.meal({ carbs: 55, protein: 50, fat: 20 });
  close(a.energy, 600);
  close(b.energy, a.energy);
  close(a.lo, 33);
  close(b.hi, 87.4);
  close(model.meal({ carbs: 0, protein: 0, fat: 0 }).hi, 0);
});

test('the time integral equals the PAL estimate across the whole day', () => {
  const slots = model.schedule();
  const day = model.day(basal, slots);
  close(day.weighted, 36.1);
  close(day.total, 2066.409125);
  close(day.periods.reduce((n, period) => n + period.kcal, 0), day.total);
  close(day.periods.reduce((n, period) => n + period.hours, 0), 24);
  close(model.toKcal(day.average, 24), day.total);
  const edited = model.change(slots, 18, 19, 'walk');
  assert.equal(slots[18], 'desk');
  close(model.day(basal, edited).total - day.total, basal * (3.2 - 1.5) * .5 / 24);
  const sleeping = model.day(basal, model.change(edited, 0, 48, 'sleep'));
  close(sleeping.total, basal);
  assert.equal(sleeping.periods.length, 1);
});

test('reversed, empty, incomplete and unknown periods are rejected', () => {
  for (const [a, b] of [[2, 1], [1, 1], [0, 49], [.5, 3], [-1, 2]]) {
    assert.throws(() => model.change(model.schedule(), a, b, 'walk'), RangeError);
  }
  assert.throws(() => model.day(basal, ['sleep']), RangeError);
  assert.throws(() => model.change(model.schedule(), 1, 2, 'invalid'), RangeError);
  assert.throws(() => model.day(basal, Array(48).fill('invalid')), RangeError);
});

test('weekly balance is cumulative with no daily rounding', () => {
  const total = model.day(basal, model.schedule()).total;
  const inputs = Array(7).fill(total);
  inputs[0] += 200;
  inputs[1] -= 200;
  const result = model.balance(inputs, total);
  assert.equal(result.length, 8);
  close(result[1], 200);
  close(result.at(-1), 0);
  close(model.balance(Array(7).fill(2100), total).at(-1), 7 * (2100 - total));
});
