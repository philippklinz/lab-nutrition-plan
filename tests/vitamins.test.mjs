import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import model from '../vitamins-model.js';
import geometry from '../vitamins-charts.js';
import assessment from '../assessment.js';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const values = (html, pattern) => [...html.matchAll(pattern)].map(match => match[1]);
const { charts } = geometry;
const groups = ['foundations','transport','coenzymes','functions','evidence'];
const content = (name, lang) => JSON.parse(read(`locales/vitamins/${name}.${lang}.json`));
const lessons = lang => groups.flatMap(group => content(group,lang));
const chapters = lessons('de').map(row => row.id);

const views = ['riboflavin','cobalamin','retinol','tocopherol','evidence'];

for (const [lang,file] of [['de','07_vitamine.html'],['en','07_vitamins.html']]) {
  const html = read(file);

  test(lang+' · a complete reading path with valid chapter and control targets', () => {
    assert.equal(chapters.length,36);
    assert.deepEqual(values(html, /<section class="chapter" id="([^"]+)"/g), [...chapters,'assessment']);
    assert.deepEqual(chapters.slice(0,3),['vitamin','families','units']);
    assert.equal(chapters.at(-1),'evidence');
    assert.doesNotMatch(html, /undefined|NaN|\{\{/);
    const ids = values(html, /\sid="([^"]+)"/g);
    const targets = new Set(ids);
    assert.equal(targets.size,ids.length);
    for (const id of values(html, /(?:href="#|aria-controls=")([^"]+)"/g)) assert.ok(targets.has(id),id);
  });

  test(lang+' · chapter 02 links each vitamin family to its own lesson', () => {
    const {water,fat} = JSON.parse(read(`locales/vitamins.${lang}.json`)).directory;
    const directory = html.split('<nav class="vitamin-index"')[1].split('</nav>')[0];
    const entries = [...water,...fat];
    assert.deepEqual(water.map(row=>row[1]),['B₁','B₂','B₃','B₅','B₆','B₇','B₉','B₁₂','C']);
    assert.deepEqual(fat.map(row=>row[1]),['A','D','E','K']);
    assert.deepEqual(entries.map(row=>row[0]),chapters.slice(14,27));
    assert.deepEqual(values(directory, /href="#([^"]+)"/g),chapters.slice(14,27));
    entries.forEach(([id,code,name],i)=>{
      assert.ok(directory.includes(`href="#${id}"><b>${code}</b><span>${name}</span><small>${15+i}</small>`));
    });
  });

  test(lang+' · observed fractions and the time-to-event estimate have separate views', () => {
    const format = model.formatter(lang);
    const counts = html.split('id="scene-evidence-0">')[1].split('</svg>')[0];
    for (const [cases,n] of [[769,12927],[782,12944]]) {
      assert.ok(counts.includes(format(cases)+' / '+format(n)));
      assert.ok(counts.includes(format(100*cases/n)+' %'));
    }
    const estimate = html.split('id="scene-evidence-1">')[1].split('</svg>')[0];
    for (const value of [0.98,0.89,1.08]) assert.ok(estimate.includes(format(value)));
  });

  test(lang+' · every view has both an accessible control and a static caption', () => {
    const labels = content('figures',lang);
    assert.equal(values(html,/class="vitamin-views"/g).length,views.length);
    for (const id of views) {
      const scenes = labels[id].slice(2);
      for (const [i,[name,caption]] of scenes.entries()) {
        const target = 'scene-'+id+'-'+i;
        assert.ok(html.includes('aria-controls="'+target+'">'+name+'</button>'));
        assert.ok(html.includes('id="'+target+'">'));
        assert.ok(html.includes(caption));
      }
    }
  });
}

test('the same course sequence, illustrations, controls and solutions appear in both editions', () => {
  for (const lang of ['de','en']) {
    const rows = lessons(lang);
    const labels = content('figures',lang);
    const tasks = content('experiments',lang);
    assert.deepEqual(rows.map(row => row.id),chapters);
    assert.deepEqual(Object.keys(labels),chapters);
    assert.deepEqual(Object.keys(tasks),Object.keys(model.controls));
    const page = read(lang==='de' ? '07_vitamine.html' : '07_vitamins.html');
    const [main,last] = page.split('<section class="chapter" id="assessment"');
    assert.equal(values(main,/ data-experiment\b/g).length,25);
    assert.equal(values(main,/ data-adjust="/g).length,25);
    assert.doesNotMatch(main,/class="exam-level"/);
    assert.equal(values(last,/class="exam-level"/g).length,3);
    assert.equal(values(last,/data-feedback>/g).length,30);
    assert.doesNotMatch(last,/<section class="chapter"/);
    const sections = main.split('<section class="chapter"').slice(1);
    rows.forEach(({id,steps,example,check,sources,related},i) => {
      assert.ok(steps.length>=3 && example.length===2 && check.length===2);
      assert.ok(sources.length && related.length && sources.every(([,url])=>url.startsWith('https:')));
      const section = sections[i];
      for (const part of ['class="vitamin-check"','class="notes"','href="https://']) {
        assert.ok(section.includes(part),id);
      }
      if (!tasks[id]) return;
      assert.ok(tasks[id].solution && section.includes('class="vitamin-solution"'),id);
      const result = model.calculate[id](model.initial(id));
      for (const input of model.controls[id]) assert.ok(tasks[id][input.key]);
      for (const [key,value] of Object.entries(result)) {
        assert.ok(tasks[id][key]);
        assert.ok(section.includes(`data-reading="${key}">${model.formatter(lang)(value)}</span>`));
      }
    });
  }
});

test('each allowed control setting gives finite results and a matching chart', () => {
  for (const [id,controls] of Object.entries(model.controls)) {
    const params = model.initial(id);
    function verify(index) {
      if (index === controls.length) {
        const r = model.calculate[id](params);
        assert.deepEqual(Object.keys(r),Object.keys(model.units[id]));
        assert.ok(Object.values(r).every(Number.isFinite),id);
        const drawing = charts[id](params,r);
        assert.ok(drawing.length);
        assert.doesNotMatch(drawing,/NaN|Infinity|undefined|(?:width|height)="-/);
        return;
      }
      const {key,min,max,step} = controls[index];
      for (let k=0;k<=Math.round((max-min)/step);k++) {
        params[key]=min+k*step;
        verify(index+1);
      }
    }
    verify(0);
  }
});


const calc = model.calculate;
const close = (actual,expected) => assert.ok(Math.abs(actual-expected)<1e-6,`${actual} ≠ ${expected}`);

test('unit conversion, partition, finite binding sites and reuse of carriers', () => {
  assert.deepEqual(calc.units({grams:150}),{mg:120,ug:120000,g:0.12});
  for (let ratio=0.25;ratio<=5;ratio+=0.25) {
    const {oil,water} = calc.partition({ratio});
    close(oil+water,100);
    close(oil/water,ratio);
  }
  for (let helpers=0;helpers<=16;helpers++) {
    const {bound,vacant,left} = calc.enzymes({helpers});
    assert.equal(bound+vacant,12);
    assert.equal(bound+left,helpers);
    assert.equal(left*vacant,0);
  }
  assert.deepEqual(calc.carriers({rounds:5}),{pairs:20,electrons:40,ready:4});
});

test('each absorption step uses the correct denominator and conserves material', () => {
  assert.deepEqual(calc.release({freed:60,fraction:50}),{available:60,entered:30,left:70});
  assert.deepEqual(calc.micelles({packed:60,fraction:70}),{entered:42,share:52.5,outside:38});
  assert.deepEqual(calc.saturation({concentration:3}),{rate:6,fraction:50});
  for (let load=0;load<=20;load++) {
    const {specific,other,total,remaining} = calc.ileum({load});
    close(total+remaining,load);
    close(other,(load-specific)/100);
    assert.ok(specific<=2 && other>=0);
  }
});

test('redistribution, dilution, recycling and disappearance of a tracer', () => {
  for (const volume of [1,2.5,5]) {
    const {tissue,concentration} = calc.pools({blood:20,volume});
    close(tissue+concentration*volume,100);
  }
  for (let returned=0;returned<=100;returned+=5) {
    const {recycled,loss,change,final} = calc.balance({returned,input:8});
    close(recycled+loss,15);
    close(change,8-loss);
    close(final,100+change);
  }
  for (let half=2;half<=8;half++) {
    const {remaining,lost} = calc.turnover({time:2*half,half});
    close(remaining,20);
    close(remaining+lost,80);
  }
  assert.deepEqual(calc.reserves({lossA:2,lossB:6}),{timeA:30,timeB:10});
});

test('carbon, carrier, amino group and energy budgets constrain the B vitamin reactions', () => {
  for (let molecules=1;molecules<=6;molecules++) {
    const {input,retained,co2} = calc.thiamin({molecules});
    assert.equal(input,3*molecules);
    assert.equal(input,retained+co2);
  }
  for (let regenerated=0;regenerated<=6;regenerated+=2) {
    const {glucose,transfers,left} = calc.niacin({regenerated});
    assert.equal(transfers,glucose*2);
    assert.equal(transfers-regenerated,left);
    assert.equal(left,6);
  }
  assert.deepEqual(calc.pyridoxine({donors:7,acceptors:3}),{converted:3,alanine:4,remaining:0});
  assert.deepEqual(calc.biotin({bicarbonate:8,atp:8}),{converted:6,carbon:24,left:2});
  assert.equal(calc.biotin({bicarbonate:7,atp:0}).carbon,0);
  assert.deepEqual(calc.folate({bases:8,donors:5}),{product:5,remaining:3,used:5});
  assert.equal(calc.folate({bases:2,donors:8}).used,2);
});

test('vitamin-specific units, K-dependent sites, food concentration and exposure', () => {
  assert.deepEqual(calc.calciferol({amount:12.5}),{ng:12500,iu:500});
  assert.deepEqual(calc.quinone({proteins:3}),{sites:15,co2:15,cycles:15});
  assert.deepEqual(calc.retention({cooked:150,density:60}),{before:100,after:90,retained:90,missing:10});
  assert.deepEqual(calc.label({volume:250}),{amount:60,reference:75});
  assert.deepEqual(calc.equivalents({retinol:100,beta:1200,alpha:600}),{fromBeta:100,fromAlpha:25,total:225});
  assert.deepEqual(calc.limits({first:6,second:4}),{total:12,delta:0});
});

test('model coverage follows the normal CDF and predictive value depends on prevalence', () => {
  close(calc.reference({amount:50}).covered,50);
  close(calc.reference({amount:60}).covered,97.724986805);
  for (let amount=35;amount<65;amount++) {
    const {covered,above} = calc.reference({amount});
    close(covered+above,100);
    close(above,calc.reference({amount:100-amount}).covered);
    assert.ok(covered<calc.reference({amount:amount+1}).covered);
  }
  for (let prevalence=1;prevalence<=50;prevalence++) {
    const {truePos,falsePos,trueNeg,falseNeg,predictive} = calc.biomarkers({prevalence});
    assert.equal(truePos+falsePos+trueNeg+falseNeg,1000);
    close(truePos/(truePos+falseNeg),0.9);
    close(trueNeg/(trueNeg+falsePos),0.9);
    close(predictive,100*truePos/(truePos+falsePos));
  }
  close(calc.biomarkers({prevalence:10}).predictive,50);
});

test('final tests share their marking keys, review links and point budgets', () => {
  const tests = lang => content('assessment',lang);
  const keys = lang => tests(lang).map(level=>[level.id,level.tasks.map(task=>[
    task.chapter,task.options?.length,task.correct,task.answer,task.tolerance,task.rubric?.length,task.table?.length
  ])]);
  assert.deepEqual(keys('de'),keys('en'));
  for (const lang of ['de','en']) {
    const levels = tests(lang);
    assert.deepEqual(levels.map(level=>level.tasks.length),[10,10,10]);
    assert.deepEqual(levels.map(level=>level.tasks.reduce((n,t)=>n+(t.rubric?.length||1),0)),[14,17,30]);
    const tasks = levels.flatMap(level=>level.tasks);
    assert.equal(new Set(tasks.map(t=>t.chapter)).size,30);
    for (const task of tasks) {
      assert.ok(chapters.includes(task.chapter) && task.prompt && task.solution);
      assert.equal([task.rubric,task.options,Number.isFinite(task.answer)].filter(Boolean).length,1);
      if (task.rubric) assert.ok(task.rubric.length && task.rubric.every(Boolean));
      if (task.options) assert.ok(task.options[task.correct]);
    }
    const numeric = tasks.filter(task=>Number.isFinite(task.answer));
    const expected = [48*1.5,16-10,120/(5+1),96*0.5**(9/3),9*2-7,
      3+0.01*(103-3),130+1440/12+(720+360)/24];
    assert.equal(numeric.length,expected.length);
    numeric.forEach(({answer,tolerance,chapter},i) =>
      assert.ok(assessment.within(String(expected[i]),answer,tolerance),chapter));
  }
});
