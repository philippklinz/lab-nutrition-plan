import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import model from '../requirements-model.js';
import geometry from '../requirements-charts.js';
import assessment from '../assessment.js';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const values = (html, pattern) => [...html.matchAll(pattern)].map(match => match[1]);
const { charts } = geometry;
const groups = ['foundations','derivation','references','measurement','evidence'];
const content = (name, lang) => JSON.parse(read(`locales/requirements/${name}.${lang}.json`));
const lessons = lang => groups.flatMap(group => content(group,lang));
const chapters = lessons('de').map(row => row.id);

const views = ['criterion','adequate','stages','authorities','records','status','correlation','study'];

for (const [lang,file] of [['de','11_naehrstoffbedarf.html'],['en','11_requirements.html']]) {
  const html = read(file);

  test(lang+' · a complete reading path with valid chapter and control targets', () => {
    assert.equal(chapters.length,40);
    assert.deepEqual(values(html, /<section class="chapter" id="([^"]+)"/g), [...chapters,'assessment']);
    assert.deepEqual(chapters.slice(0,3),['need','units','portion']);
    assert.equal(chapters.at(-1),'verdict');
    assert.doesNotMatch(html, /undefined|NaN|\{\{/);
    const ids = values(html, /\sid="([^"]+)"/g);
    const targets = new Set(ids);
    assert.equal(targets.size,ids.length);
    for (const id of values(html, /(?:href="#|aria-controls=")([^"]+)"/g)) assert.ok(targets.has(id),id);
  });

  test(lang+' · the overview leads to the course and the cover to the coverage model', () => {
    const overview = read(lang==='de'?'index.html':'en.html');
    assert.ok(overview.includes('data-local href="'+file+'"'));
    assert.ok(html.includes('class="requirements-index-link" href="#coverage"'));
    assert.equal(chapters.indexOf('coverage'),14);
    const links=JSON.parse(read(`locales/requirements.${lang}.json`)).connections;
    for(const [id,targets] of Object.entries(links)) {
      assert.ok(chapters.includes(id));
      for(const [,url] of targets) {
        const [page,fragment]=url.split('#');
        assert.ok(read(page).includes('class="chapter" id="'+fragment+'"'),url);
        assert.ok(html.includes('data-local href="'+url+'"'));
      }
    }
  });

  test(lang+' · published estimates from NHANES use the same source sets', () => {
    const format = model.formatter(lang);
    const scene = i => html.split(`id="scene-study-${i}">`)[1].split('</svg>')[0];
    for(const [percentage,mean] of [[50.1,62],[33.7,85],[26.7,135]]) {
      assert.ok(scene(0).includes(format(percentage)+' %'));
      assert.ok(scene(1).includes('>'+mean+'</text>'));
    }
  });

  test(lang+' · every view has both an accessible control and a static caption', () => {
    const labels = content('figures',lang);
    assert.equal(values(html,/class="requirements-views"/g).length,views.length);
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
    const page = read(lang==='de' ? '11_naehrstoffbedarf.html' : '11_requirements.html');
    const [main,last] = page.split('<section class="chapter" id="assessment"');
    assert.equal(values(main,/ data-experiment\b/g).length,31);
    assert.equal(values(main,/ data-adjust="/g).length,31);
    assert.doesNotMatch(main,/class="exam-level"/);
    assert.equal(values(last,/class="exam-level"/g).length,3);
    assert.equal(values(last,/data-feedback>/g).length,30);
    assert.doesNotMatch(last,/<section class="chapter"/);
    const sections = main.split('<section class="chapter"').slice(1);
    rows.forEach(({id,steps,example,check,sources,related},i) => {
      assert.ok(steps.length>=3 && example.length===2 && check.length===2);
      assert.ok(sources.length && related.length && sources.every(([,url])=>url.startsWith('https:')));
      const section = sections[i];
      for (const part of ['class="requirements-check"','class="notes"','href="https://']) {
        assert.ok(section.includes(part),id);
      }
      if (!views.includes(id)) {
        const caption=labels[id].at(-1);
        assert.ok(section.includes('<figcaption>'+caption+'</figcaption>'),id);
        assert.ok(!section.split('</svg>')[0].includes(caption),id);
      }
      if (!tasks[id]) return;
      assert.ok(tasks[id].solution && section.includes('class="requirements-solution"'),id);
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

test('mass conversions, label percentages and the fixed volume of the bottle', () => {
  assert.deepEqual(calc.units({mass:80}),{grams:0.08,micrograms:80000});
  for(let volume=0;volume<=500;volume+=25) {
    const {amount,left}=calc.portion({volume});
    close(amount+left,200);
    close(calc.label({content:amount}).share,volume/2);
  }
  assert.equal(calc.verdict({other:30}).pri,100);
  assert.equal(calc.verdict({other:30}).label,100);
  close(calc.verdict({other:20}).ar,10000/90);
});

test('inverse absorption, storage across days and nitrogen balance', () => {
  for(const fraction of [10,15,30,60,100]) {
    const r=calc.losses({fraction,loss:3});
    close(r.needed-r.unabsorbed,3);
    close(calc.absorption({fraction,eaten:r.needed}).absorbed,3);
    close(calc.factorial({fraction,growth:0.6}).needed,1.2*r.needed);
  }
  assert.deepEqual(calc.stores({middle:5}),{first:19,second:21,last:20,change:0});
  assert.equal(calc.balance({urine:8,other:0}).net,1);
  assert.equal(calc.balance({urine:8,other:1}).net,0);
  assert.equal(calc.balance({urine:10,other:2}).net,-3);
  assert.deepEqual(calc.protein({mass:60}),{ar:39.6,pri:49.8});
});

test('a change in response at the breakpoint and tied empirical ranks', () => {
  for(const [dose,gain] of [[9,2],[9.5,1],[10,0]]) assert.equal(calc.response({dose}).gain,gain);
  assert.equal(calc.spread({gap:3}).cv,30);
  assert.deepEqual(calc.skew({target:50}),{rank:5,value:10,covered:60});
  assert.equal(calc.skew({target:90}).value,15);
  assert.equal(calc.skew({target:95}).value,22);
});

test('normal probabilities, symmetry, area and inverse scale', () => {
  for(const [z,p] of [[0,0.5],[1,0.8413447461],[1.96,0.9750021049],[2,0.9772498681],[4,0.9999683288]]) {
    close(model.normal(z),p);
    close(model.normal(-z),1-p);
  }
  for(const sd of [1,1.5,2,2.5,3]) {
    const r=calc.coverage({sd,steps:2});
    close(r.reference,10+sd*2);
    close(r.covered,97.724986805);
    close(r.covered+r.shortfall,100);
  }
  close(calc.individual({amount:12}).risk,100*model.normal(-1));
  assert.equal(calc.average({threshold:7}).covered,0);
  assert.equal(calc.average({threshold:8}).covered,50);
  assert.equal(calc.average({threshold:12}).covered,100);
  close(calc.coverage({sd:2,steps:1.96}).covered,97.500210485);
  close(calc.confidence({days:4,observed:12}).confidence,76.02499389);
  assert.equal(calc.confidence({days:16,observed:10}).confidence,50);
});

test('energy shares, phytate table and scope of an upper level', () => {
  assert.equal(calc.range({energy:2000,share:50}).mass,250);
  assert.equal(calc.energy({basal:1500,pal:1.6}).total,2400);
  for(const [phytate,women,men] of [[300,7.5,9.4],[600,9.3,11.7],[900,11,14],[1200,12.7,16.3]]) {
    assert.deepEqual(calc.zinc({phytate}),{women,men});
  }
  assert.deepEqual(calc.upper({natural:300,added:200}),{total:500,counted:200,difference:-50});
  assert.deepEqual(calc.upper({natural:200,added:300}),{total:500,counted:300,difference:50});
  assert.equal(calc.uncertainty({factor:6}).limit,15);
});

test('records, double counting, compensating errors and variance of repeated means', () => {
  assert.equal(calc.usual({days:2}).average,10);
  close(calc.usual({days:3}).average,28/3);
  assert.equal(calc.bias({reported:80,database:10}).error,0);
  assert.deepEqual(calc.sources({product:4,supplement:6}),{total:18,added:9});
  for(let days=1;days<=16;days++) {
    const {within,overall}=calc.variance({days});
    close(within**2,16/days);
    close(overall**2,4+16/days);
    close(calc.adjustment({days}).sd,overall);
    assert.ok(calc.adjustment({days}).observed>calc.adjustment({days}).usual);
  }
});

test('group mean, strict cut-off, weighted risks and distinct planning tails', () => {
  assert.deepEqual(calc.population({gap:0}),{mean:12,low:0});
  assert.deepEqual(calc.population({gap:3}),{mean:12,low:20});
  assert.deepEqual(calc.population({gap:6}),{mean:12,low:40});
  assert.equal(calc.cutpoint({cut:10}).count,3);
  assert.equal(calc.cutpoint({cut:12}).count,4);
  assert.equal(calc.cutpoint({cut:14}).count,7);
  close(calc.probability({low:4}).risk,38.068753299);
  close(calc.probability({low:8}).risk-calc.probability({low:0}).risk,
    (model.riskAt(8)-model.riskAt(14))/2);
  close(calc.planning({mean:12}).low,calc.planning({mean:28}).high);
  close(calc.planning({mean:12}).shortfall,23.975006109);
  close(calc.planning({mean:14}).shortfall,7.864960353);
  close(calc.planning({mean:14}).low,2.275013195);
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
    const expected = [3*18,11+4,(2.4+0.6)/0.25,2400*0.55/4,0.83*80,
      Math.sqrt(2*12-20),(10*84+30*50+40*16+20*2)/100];
    assert.equal(numeric.length,expected.length);
    numeric.forEach(({answer,tolerance,chapter},i) =>
      assert.ok(assessment.within(String(expected[i]),answer,tolerance),chapter));
  }
});
