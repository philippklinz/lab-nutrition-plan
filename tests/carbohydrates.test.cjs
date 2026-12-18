const test = require('node:test');
const assert = require('node:assert/strict');
const { cleave, chain, chainValues, portion, matchPotato, barWidth, formatGrams } = require('../carbohydrates-model.js');

test('disaccharide specificity includes the two routes to hydrolyse maltose', () => {
  for (const enzyme of ['si', 'mg', 'lactase']) {
    assert.deepEqual(cleave('sucrose', enzyme), enzyme === 'si' ? ['Glc', 'Fru'] : null);
    assert.deepEqual(cleave('maltose', enzyme), enzyme === 'lactase' ? null : ['Glc', 'Glc']);
    assert.deepEqual(cleave('lactose', enzyme), enzyme === 'lactase' ? ['Gal', 'Glc'] : null);
  }
});

test('each end cut conserves atoms, including the water used for that cut', () => {
  for (let n = 2; n <= 10; n++) {
    for (let cuts = 0; cuts < n; cuts++) {
      const state = chain(n, cuts);
      const [c,h,o] = state.atoms;
      assert.deepEqual([c + 6*cuts, h + 12*cuts, o + 6*cuts],
        [6*n, 12*n - 2*state.bonds, 6*n - state.bonds]);
      assert.equal(state.bonds + state.fragments, n);
      assert.equal(state.mass + state.water, state.combined);
      assert.equal(state.combined, 180*cuts + 12*c + h + 16*o);
      assert.equal(state.free, cuts === n-1 ? n : cuts);
    }
  }
  assert.equal(chainValues(chain(6,0)).formula, 'C₃₆H₆₂O₃₁');
  assert.equal(chainValues(chain(6,4)).formula, 'C₁₂H₂₂O₁₁');
  assert.equal(chainValues(chain(6,5)).balance, '990 g + 90 g = 1080 g');
  assert.equal(chainValues(chain(6,5)).formula, 'C₆H₁₂O₆');
  for (const [n,cuts] of [[1,0],[11,1],[2,2],[5,-1],[5,1.5]]) {
    assert.throws(() => chain(n,cuts), RangeError);
  }
});

test('the example portions use the same scale and list fibre separately', () => {
  assert.deepEqual(portion('apple',100), { carbohydrate:11, sugars:10.6, starch:0.4, fibre:2 });
  assert.deepEqual(portion('potato',100), { carbohydrate:19.9, sugars:2, starch:17.9, fibre:2 });
  assert.equal(matchPotato(150),83);
  assert.equal(formatGrams('de')(portion('apple',150).sugars),'15,9 g');
  assert.equal(formatGrams('en')(portion('potato',83).sugars),'1.66 g');
  assert.throws(() => portion('apple',-1),RangeError);
  for (let g = 50; g <= 300; g++) {
    const matched = matchPotato(g);
    assert.ok(matched >= 10 && matched <= 300);
    const diff = Math.abs(portion('apple',g).carbohydrate - portion('potato',matched).carbohydrate);
    assert.ok(diff <= 0.199/2 + 1e-10);
    for (const food of ['apple','potato']) {
      const {carbohydrate,sugars,starch} = portion(food,g);
      assert.ok(Math.abs(carbohydrate - sugars - starch) < 1e-10);
      assert.ok(parseFloat(barWidth(carbohydrate)) <= 100);
    }
  }
});
