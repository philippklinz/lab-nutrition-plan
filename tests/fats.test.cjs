const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { acid, phases, omega, oxidize, blend } = require('../fats-model.js');

test('each carbon–carbon double bond reduces the hydrogen count by two', () => {
  for (let n = 12; n <= 22; n += 2) {
    for (let d = 0; d <= 3; d++) {
      const { groups, hydrogen } = acid(n,d);
      const [cooh, ch2, ch, ch3] = groups;
      assert.equal(cooh + ch2 + ch + ch3,n);
      assert.equal(cooh + 2*ch2 + ch + 3*ch3,hydrogen);
      assert.equal(hydrogen,2*n - 2*d);
      assert.equal(ch,2*d);
    }
  }
  assert.equal(acid(18,2).formula,'C₁₈H₃₂O₂');
  assert.throws(() => acid(18,4),RangeError);
});

test('each reference point has a separate phase boundary', () => {
  const limits = [69,45,13];
  for (let t = 0; t <= 80; t++) {
    assert.deepEqual(phases(t),limits.map(n => t < n ? 'solid' : t > n ? 'liquid' : 'boundary'));
  }
  assert.throws(() => phases(81),RangeError);
});

test('the first bond counted from the methyl end determines the omega family', () => {
  assert.deepEqual([0,1,2].map(i=>omega(i).family),[9,6,3]);
  assert.deepEqual(omega(2).delta,[9,12,15]);
  assert.equal(omega(2).shorthand,'18:3 n−3');
});

test('all beta-oxidation steps conserve carbons and the last cycle gives two units', () => {
  for (let n = 12; n <= 20; n += 2) {
    const limit = n/2 - 1;
    for (let i = 0; i <= limit; i++) {
      const state = oxidize(n,i);
      assert.equal(state.limit,limit);
      assert.equal(state.acetyl*2 + state.remaining,n);
      assert.equal(state.acetyl,i === limit ? n/2 : i);
      const oxygen = Number(state.equation.match(/(\d+) O₂/)[1]);
      assert.equal(2 + 2*oxygen,3*n);
    }
    assert.throws(() => oxidize(n,limit+1),RangeError);
  }
  assert.equal(oxidize(16,7).equation,'C₁₆H₃₂O₂ + 23 O₂ → 16 CO₂ + 16 H₂O');
  assert.throws(() => oxidize(15,1),RangeError);
});

test('fat and saturated fatty acids respond independently at fixed ingredient mass', () => {
  assert.deepEqual(blend(20,0).values,{fat:16.4,saturated:10.4,mono:3.96,poly:0.36});
  assert.deepEqual(blend(20,100).values,{fat:19.8,saturated:1.46,mono:11.86,poly:5.54});
  const half = blend(20,50);
  assert.equal(half.kJ,670);
  assert.equal(half.kcal,163);
  for (let g = 5; g <= 50; g++) {
    let last = blend(g,0);
    for (let percent = 5; percent <= 100; percent += 5) {
      const mix = blend(g,percent);
      assert.equal(mix.butter + mix.oil,g);
      assert.ok(mix.values.saturated < last.values.saturated);
      assert.ok(mix.values.fat > last.values.fat);
      assert.ok(mix.values.fat <= g);
      last = mix;
    }
  }
  assert.throws(() => blend(20,-5),RangeError);
});

test('only the four experiments invite the reader to try a calculation', () => {
  for (const [file,lang] of [['05_fette.html','de'],['05_fats.html','en']]) {
    const read = path => readFileSync(join(__dirname,'..',path),'utf8');
    const page = read(file);
    const copy = JSON.parse(read('locales/'+lang+'.json'));
    const sections = page.split('<section class="chapter"').slice(1);
    assert.equal(sections.length,9);
    for (const section of sections) {
      const label = section.includes('type="range"') ? copy.tryIt : copy.observe;
      assert.ok(section.includes('<strong>'+label+'</strong>'));
      assert.ok(section.includes('href="https://'));
    }
    assert.equal(sections.filter(row=>row.includes('type="range"')).length,4);
    assert.equal(page.match(/data-plate="/g).length,page.match(/data-caption="/g).length);
  }
});
