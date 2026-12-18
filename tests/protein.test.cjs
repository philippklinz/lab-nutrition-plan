const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { curves, peptide, translate, portions, balance } = require('../protein-model.js');
const { number, within } = require('../assessment.js');

const close = (x,y) => assert.ok(Math.abs(x-y)<1e-8, `${x} ≠ ${y}`);
test('each peptide bond accounts for one water equivalent', () => {
  assert.deepEqual(peptide('G'),[0,75,75]);
  assert.deepEqual(peptide('GAS'),[2,269,233]);
  assert.deepEqual(peptide('SAG'),peptide('GAS'));
  assert.deepEqual(peptide('GGGGGGGG'),[7,600,474]);
  for (const invalid of ['','GSH','AAAAAAAAA']) assert.throws(()=>peptide(invalid),RangeError);
});

test('pH and folding plots reproduce the chapter calculations', () => {
  close(curves.charge(4)[0],50);
  close(curves.charge(5)[0],100*10/11);
  close(curves.stability(300)[0],-10);
  close(curves.stability(100/0.3)[0],0);
  close(curves.stability(350)[0],5);
});

test('ligand binding, turnover rate and the two forms of inhibition stay distinct', () => {
  assert.deepEqual(curves.binding(2),[50]);
  assert.deepEqual(curves.binding(6),[75]);
  assert.deepEqual(curves.kinetics(4),[60]);
  assert.deepEqual(curves.kinetics(12),[90]);
  assert.deepEqual(curves.inhibition(0),[0,0,0]);
  assert.deepEqual(curves.inhibition(4),[60,40,30]);
  assert.deepEqual(curves.inhibition(8),[80,60,40]);
  const [control,competitive,noncompetitive] = curves.inhibition(1e8);
  assert.ok(control > 119.99 && competitive > 119.99 && competitive < control);
  close(noncompetitive,control/2);
});

test('a synonymous codon, substitution and early stop have distinct effects', () => {
  assert.deepEqual(translate('GAA'),['Met','Glu','Gly']);
  assert.deepEqual(translate('GAG'),translate('GAA'));
  assert.deepEqual(translate('GUG'),['Met','Val','Gly']);
  assert.deepEqual(translate('UAA'),['Met']);
  assert.throws(()=>translate('invalid'),RangeError);
});

test('the intact signal halves every three hours', () => {
  assert.deepEqual([0,3,6,9,12,15].map(t=>curves.tracing(t)[0]),[80,40,20,10,5,2.5]);
});

test('mix digestible amounts by protein share before taking the minimum', () => {
  assert.deepEqual(curves.quality(0),[140,60]);
  assert.deepEqual(curves.quality(50),[100,100]);
  assert.deepEqual(curves.quality(100),[60,140]);
  close(Math.min(...curves.quality(60)),92);
  for (let x=0;x<=100;x++) close(Math.min(...curves.quality(x)),100-0.8*Math.abs(x-50));
});

test('cooked food portions and daily nitrogen balance use different units', () => {
  assert.deepEqual(portions(0,0),[0,0,0]);
  assert.deepEqual(portions(150,100),[11.7,3,14.7]);
  assert.deepEqual(balance(75,9),[12,11,1]);
  assert.deepEqual(balance(75,10),[12,12,0]);
  assert.deepEqual(balance(75,11),[12,13,-1]);
});

test('numeric answers accept either decimal separator and reject partial input', () => {
  for (const value of ['86,3','86.30',' 86.300 ']) assert.ok(within(value,86.3,0));
  close(number('−0,5'),-0.5);
  assert.equal(within('86,4',86.3,0.06),false);
  for (const value of ['',' ','86.3 g','1,2.3','Infinity','0x0','1e3','--3']) {
    assert.ok(Number.isNaN(number(value)));
    assert.equal(within(value,0,0),false);
  }
});

const parts = ['foundations','structure','function','synthesis','nutrition'];
const content = (name,lang) => require(`../locales/proteins/${name}.${lang}.json`);
const chapters = lang => parts.flatMap(part => content(part,lang));
const tests = lang => content('assessment',lang);
const ids = chapters('de').map(chapter=>chapter.id);

test('all chapters include background, a worked example, a check and sources', () => {
  assert.equal(ids.length,32);
  assert.equal(new Set(ids).size,ids.length);
  for (const lang of ['de','en']) {
    const rows = chapters(lang);
    assert.deepEqual(rows.map(row=>row.id),ids);
    for (const row of rows) {
      assert.ok(row.steps.length>=3 && row.sources.length && row.related.length, row.id);
      for (const pair of [...row.steps,...row.sources,...row.related,row.check,row.example]) {
        assert.equal(pair.length,2);
        assert.ok(pair.every(text=>text.trim()),row.id);
      }
      for (const [,url] of row.sources) assert.equal(new URL(url).protocol,'https:');
    }
  }
});

test('static diagrams, controls and solutions render locally in reading order', () => {
  for (const file of ['06_proteine.html','06_proteins.html']) {
    const html = readFileSync(join(__dirname,'..',file),'utf8');
    assert.doesNotMatch(html,/undefined|\{\{|\bNaN\b|<script[^>]+src="https?:/);
    const [main,last] = html.split('<section class="chapter" id="assessment"');
    assert.equal(main.match(/class="protein-check"/g).length,32);
    assert.equal(main.match(/class="notes"/g).length,32);
    assert.equal(main.match(/ data-experiment>/g).length,11);
    assert.equal(main.match(/ data-controls hidden>/g).length,11);
    assert.doesNotMatch(main,/class="exam-level"/);
    assert.equal(last.match(/class="exam-level"/g).length,3);
    assert.equal(last.match(/<details data-feedback>/g).length,30);
    assert.doesNotMatch(last,/<section class="chapter"/);
    for (const [,id] of html.matchAll(/(?:href="#|url\(#)([\w-]+)["\)]/g)) assert.ok(html.includes(`id="${id}"`),id);
  }
});

test('both editions assess the same skills with matching points and review links', () => {
  const shape = lang => tests(lang).map(level=>[level.id,level.tasks.map(task=>[
    task.chapter,task.options?.length,task.correct,task.answer,task.tolerance,task.rubric?.length,task.table?.length
  ])]);
  assert.deepEqual(shape('de'),shape('en'));
  for (const lang of ['de','en']) {
    const levels = tests(lang);
    assert.deepEqual(levels.map(level=>level.tasks.length),[10,10,10]);
    assert.deepEqual(levels.map(level=>level.tasks.reduce((n,t)=>n+(t.rubric?.length||1),0)),[14,17,30]);
    assert.equal(levels[2].tasks.filter(t=>t.table).length,4);
    for (const {tasks} of levels) for (const task of tasks) {
      assert.ok(ids.includes(task.chapter) && task.prompt && task.solution);
      assert.equal([task.rubric,task.options,Number.isFinite(task.answer)].filter(Boolean).length,1);
      if (task.rubric) assert.ok(task.rubric.length && task.rubric.every(Boolean));
      if (task.options) assert.ok(task.options[task.correct]);
    }
  }
});

test('numeric keys reproduce independent calculations for the assessed cases', () => {
  const keys = tests('de').flatMap(l=>l.tasks).filter(t=>t.answer!==undefined);
  const target = [9-1,40+12-7,4*250/100,peptide('GSSAG')[2],9+4,
    100/(1+10**(6.4-7.2)),3*0.8/(1-0.8)+10*0.8,72*2/0.080/60];
  assert.equal(keys.length,target.length);
  keys.forEach(({answer,tolerance},i)=>assert.ok(within(String(target[i]),answer,tolerance)));
});
