import { courseFields } from './course.mjs';
import { energyPlate } from './energy-figures.mjs';
import { readFileSync } from 'node:fs';
import model from '../energy-model.js';

const asset = name => readFileSync(new URL('../assets/energy/' + name + '.svg', import.meta.url), 'utf8');
const pad = n => String(n).padStart(2, '0');
const sources = [
  ['NIST · Guide for the Use of the International System of Units, Appendix B', 'https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication811e2008.pdf'],
  ['Hargrove (2006) · History of the calorie in nutrition', 'https://pubmed.ncbi.nlm.nih.gov/17116702/'],
  ['The importance of energy balance', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6003580/'],
  ['Wang et al. (2010) · Specific metabolic rates of major organs and tissues across adulthood', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2980962/'],
  ['DGE · FAQ Energiezufuhr', 'https://www.dge.de/gesunde-ernaehrung/faq/energiezufuhr/'],
  ['FAO/WHO/UNU · Human energy requirements, tables 5.1 &amp; 5.2', 'https://www.fao.org/4/y5686e/y5686e07.htm'],
  ['Mifflin et al. (1990) · A new predictive equation for resting energy expenditure', 'https://pubmed.ncbi.nlm.nih.gov/2305711/'],
  ['Ettema &amp; Lorås (2009) · Efficiency in cycling', 'https://pubmed.ncbi.nlm.nih.gov/19229554/'],
  ['EU 1169/2011 · Annex XIV, conversion factors for energy', 'https://eur-lex.europa.eu/eli/reg/2011/1169/oj/eng'],
  ['Westerterp (2004) · Diet induced thermogenesis', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC524030/'],
  ['Muscle glycogen and hydration', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9823884/'],
  ['Energy · Nordic Nutrition Recommendations 2023, scoping review', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10710868/'],
  ['Hall et al. (2011) · Quantification of the effect of energy imbalance on bodyweight', 'https://pubmed.ncbi.nlm.nih.gov/21872751/'],
  ['Analysis of energy metabolism in humans · Methods', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5081410/'],
  ['Diet-induced thermogenesis · Nutrient ranges, section 4.1', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9408971/']
];
const person = { age: 35, mass: 65, height: 170, sex: 'f' };
const example = model.day(model.resting(person).basal, model.schedule());

function skyline(c) {
  const x = h => 54 + 22 * h;
  const y = power => 264 - power * .91;
  const curve = 'M54 264' + example.periods.map(p =>
    `V${y(p.power).toFixed(2)}H${x(p.end / 2)}`).join('');
  const grid = [0, 50, 100, 150, 200, 250].map(w =>
    `<path d="M54 ${y(w)}H582"/><text x="40" y="${y(w) + 5}" text-anchor="end">${w}</text>`);
  const ticks = [0, 4, 8, 12, 16, 20, 24].map(h =>
    `<path d="M${x(h)} 24V264"/><text x="${x(h)}" y="291" text-anchor="middle">${pad(h)}</text>`);
  const stars = [[72,47],[199,73],[184,119],[96,110],[170,43],[85,78],[210,140],[63,156],[144,135],[110,155],[191,32]];
  return `<svg viewBox="0 0 606 304" aria-hidden="true" fill="none">
    <defs>
      <linearGradient id="twilight" x2="0" y2="1">
        <stop stop-color="#1b5175" stop-opacity=".58"/><stop offset="1" stop-color="#1c617f" stop-opacity=".1"/>
      </linearGradient>
      <linearGradient id="under-curve" x2="0" y2="1">
        <stop stop-color="#57e5cf" stop-opacity=".52"/><stop offset="1" stop-color="#3ad6cc" stop-opacity=".09"/>
      </linearGradient>
    </defs>
    <path d="M54 24H230V264H54Z" fill="url(#twilight)"/>
    <g stroke="#32515a">${grid.join('')}${ticks.join('')}</g>
    <path d="${curve}V264Z" fill="url(#under-curve)"/>
    <path d="${curve}" stroke="#78e4d3" stroke-width="3" stroke-linejoin="round"/>
    <path d="M54 ${y(example.average)}H582" stroke="#ffc171" stroke-width="1.8" stroke-dasharray="6 6"/>
    <g fill="#b0d7ec">${stars.map(([cx, cy], i) => `<circle cx="${cx}" cy="${cy}" r="${i % 3 ? 1 : 1.8}"/>`).join('')}</g>
    <path d="M145 61A25 25 0 1 0 166 100A27 27 0 0 1 145 61Z" fill="#cfeefe"/>
    <path d="M162 59V74M155 66H169" stroke="#e2fcff" stroke-width="2"/>
    <g stroke="#ffd293" transform="translate(296 79)" stroke-width="2.8" stroke-linecap="round">
      <circle r="16" fill="#e5aa54" fill-opacity=".26"/>
      ${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30})" d="M0 -23V-30"/>`).join('')}
    </g>
    <text class="sky-label" x="142" y="137">${c.night}</text>
    <text class="sky-label" x="296" y="137">${c.daytime}</text>
  </svg>`;
}

const output = key => `<span data-value="${key}"></span>`;
const measure = (label, key) => `<div><dt>${label}</dt><dd>${output(key)}</dd></div>`;
const stats = rows => `<dl class="stats">${rows.map(args => measure(...args)).join('')}</dl>`;
const bars = items => `<div class="proportions">${items.map(([id, name]) =>
  `<div><span>${name}</span><strong>${output(id)}</strong><div class="track"><i data-bar="${id}"></i></div></div>`).join('')}</div>`;
const dark = html => `<div class="instrument" data-theme="dark">${html}</div>`;
const knobs = html => `<div class="knobs">${html}</div>`;
const split = (left, right) => `<div class="split">${left}${right}</div>`;
const button = (key, text) => `<button type="button" class="mo-btn" data-action="${key}">${text}</button>`;
const range = (id, label, min, max, step, value, unit) => `<div class="adjust">
  <label for="${id}">${label}</label><output for="${id}"></output>
  <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}" data-unit="${unit}">
</div>`;
const select = (id, label, choices, current) => `<label>${label}<select id="${id}">${Object.entries(choices).map(([v, name]) =>
  `<option value="${v}"${String(current) === v ? ' selected' : ''}>${name}</option>`).join('')}</select></label>`;
const amount = (id, title, initial, max, step = 1) => `<label>${title}<input type="number" id="${id}" min="0" max="${max}" step="${step}" value="${initial}" required></label>`;
const plot = (id, title) => `<svg class="plot" id="${id}" role="img" aria-label="${title}"></svg>`;

function power(c) {
  const choices = Object.fromEntries(Object.keys(model.units).map(key => [key, key]));
  return split(dark(plot('rectangle', c.powerAxis) + stats([[c.area, 'wh'], [c.turnover, 'kcal']])),
    knobs(range('watts', c.power, 0, 500, 5, 100, 'W') +
      range('hours', c.duration, .5, 24, .5, 24, 'h') +
      `<p class="equation">${output('joules')}</p>`)) +
    `<div class="converter"><h4>${c.convert}</h4>
      <div class="fields">${amount('quantity', c.quantity, 1, 1e10, 'any')}${select('unit', c.unit, choices, 'kcal')}</div>
      ${stats(Object.keys(choices).map(unit => [unit, 'in-' + unit]))}
    </div>`;
}

function boundary(c) {
  return split(dark(`<div id="exchange" data-gain="${c.gain}" data-loss="${c.loss}" data-even="${c.even}">
    <div class="flow-in">${c.intake}<strong>${output('incoming')}</strong></div>
    <div class="flow-split" aria-hidden="true"><i></i><i></i></div>
    <div class="flow-out"><div>${c.work}<strong>${output('external')}</strong></div><div>${c.heat}<strong>${output('thermal')}</strong></div></div>
    <div class="flow-net">${output('direction')}<strong>${output('stored')}</strong></div>
  </div>`), knobs(range('supply', c.intake, 1000, 4000, 50, 2400, 'kcal') +
    range('external', c.work, 0, 800, 25, 200, 'kcal') +
    range('thermal', c.heat, 1000, 3500, 50, 2200, 'kcal')));
}

function organs(c) {
  const rows = model.tissues.map(({ id }) =>
    `<button type="button" data-organ="${id}"><span>${c.tissues[id][0]}</span><b>${output('rate-' + id)}</b>
      <span class="track"><i data-bar="rate-${id}"></i></span></button>`);
  const notes = Object.entries(c.tissues).map(([id, [name, note]]) =>
    `<div data-about="${id}" hidden><h4>${name}</h4><p>${note}</p></div>`);
  return `<div class="atlas">${dark(asset('body'))}<div class="tissue-data">
    <div class="choices">${button('total', c.tissueModes[0])}${button('specific', c.tissueModes[1])}</div>
    <div class="ranking">${rows.join('')}</div>
    <div class="tissue-reading" aria-live="polite">${notes.join('')}</div>
  </div></div>` + stats([[c.mass, 'kg'], [c.rate, 'specific'], [c.share, 'share'], [c.tissueTotal, 'tissueSum']]);
}

function rest(c) {
  return split(knobs(select('sex', c.sex, { f: c.sexes[0], m: c.sexes[1] }, person.sex) +
    range('age', c.age, 19, 78, 1, person.age, c.years) +
    range('mass', c.mass, 45, 120, 1, person.mass, 'kg') +
    range('height', c.height, 145, 205, 1, person.height, 'cm')),
  dark(`<div class="estimates">
    <div><h4>Schofield</h4>${c.basal}<strong>${output('basal')}</strong>${output('basalW')}</div>
    <div><h4>Mifflin–St Jeor</h4>${c.resting}<strong>${output('resting')}</strong>${output('restW')}</div>
  </div>`)) + `<p class="explain">${c.personNote}</p>`;
}

function cycling(c) {
  return split(dark(asset('ergometer') + bars([['crank', c.pedals], ['waste', c.heat]])),
    knobs(range('crank', c.pedals, 50, 300, 5, 100, 'W') +
    range('efficiency', c.efficiency, 15, 25, 1, 20, '%') +
    range('minutes', c.duration, 5, 120, 5, 30, 'min') +
    stats([[c.metabolic, 'metabolic'], [c.ride, 'ride']])));
}

function food(c) {
  return split(knobs(`<div class="choices">${button('mix', c.mix)}${button('rich', c.rich)}</div>` +
    range('carbs', c.carbs, 0, 150, 5, 85, 'g') + range('protein', c.protein, 0, 100, 5, 20, 'g') +
    range('fat', c.fat, 0, 80, 5, 20, 'g')),
  dark(bars(Object.keys(model.nutrients).map(id => ['meal-' + id, c[id]])) +
    stats([[c.meal, 'meal'], [c.cost, 'cost']])));
}

function schedule(c) {
  const times = Array.from({ length: model.count + 1 }, (_, i) => pad(Math.floor(i / 2)) + (i % 2 ? ':30' : ':00'));
  return `<div class="day-board" data-theme="dark">
    <div class="day-bar"><a href="#rest">${c.fromPerson}</a> <strong>${output('baseDay')}</strong></div>
    ${plot('timeline', c.powerAxis)}
    ${stats([[c.daily, 'daily'], [c.mean, 'mean'], ['PAL', 'pal'], [c.difference, 'difference']])}
  </div>
  <div class="edit-day">
    <p>${c.editTime}</p>
    <div class="fields">
      ${select('from', c.from, times.slice(0, -1), 18)}
      ${select('until', c.until, Object.fromEntries(Object.entries(times).slice(1)), 19)}
      ${select('activity', c.activity, c.activities, 'walk')}
      ${button('apply', c.apply)}
    </div>
    <div class="proposal" aria-live="polite" data-error="${c.intervalError}" data-applied="${c.newDay}" data-forecast="${c.forecast}">${output('proposal')}</div>
    <details class="periods">
      <summary>${c.periods}</summary>
      <table><thead><tr>${[c.time, c.activity, 'PAR', 'W', 'kcal'].map(t => `<th scope="col">${t}</th>`).join('')}</tr></thead>
      <tbody id="period-rows" data-edit="${c.edit}"></tbody></table>
    </details>
  </div>`;
}

function balance(c) {
  const inputs = Array.from({ length: 7 }, (_, i) =>
    `<div>${amount('day-' + i, c.day + ' ' + (i + 1), 2100, 9000, 'any')}${output('balance-' + i)}</div>`);
  return `<div class="day-board" data-theme="dark">
    <div class="day-bar"><a href="#schedule">${c.daily}</a><strong>${output('repeat')}</strong></div>
    ${plot('week', c.week)}
    ${stats([[c.intake, 'sevenIn'], [c.turnover, 'sevenOut'], [c.weekTotal, 'sevenNet']])}
  </div>
  <div class="edit-week">
    <div class="fields">${amount('all-days', c.setAll + ' (kcal)', 2100, 9000, 'any')}
      ${button('uniform', c.applyAll)}${button('equal', c.equalize)}</div>
    <h4>${c.weekIntake} · kcal</h4>
    <div class="week-inputs">${inputs.join('')}</div>
    <p class="explain">${c.net} · kcal &nbsp;·&nbsp; ${c.exactNote}</p>
  </div>`;
}

function equations(c) {
  const de = c.lang === 'de';
  const sub = (symbol, text) => `<i>${symbol}</i><sub>${text}</sub>`;
  const delta = '<i>ΔE</i>';
  const power = '<i>P</i>';
  const total = sub('E', de ? 'Tag' : 'day');
  const input = sub('E', de ? 'zu' : 'in');
  const base = de ? 'GU' : 'BMR';
  return {
    lift: ['<i>W</i> = <i>m</i> · <i>g</i> · <i>h</i>'],
    units: ['1 kcal = 4 184 J', '1 Wh = 3 600 J'],
    power: ['1 W = 1 J/s', `${sub('P', de ? 'mittel' : 'mean')} = <i>ΔE</i>/<i>Δt</i>`, '<i>E</i> = <i>P</i> · <i>t</i> &nbsp; (<i>P</i> = const.)'],
    integral: ['<i>P</i>(<i>t</i>) = <i>dE</i>/<i>dt</i>', '<i>ΔE</i> = ∫ₐᵇ <i>P</i>(<i>t</i>) <i>dt</i>'],
    boundary: [`${delta} = ${input} − ${sub('W', de ? 'außen' : 'out')} − ${sub('Q', de ? 'ab' : 'out')}`],
    atp: ['<i>ΔG</i> = <i>ΔG</i>₁ + <i>ΔG</i>₂'],
    calorimeter: ['<i>Q</i> = <i>C</i> · <i>ΔT</i>'],
    organs: [`${sub('E', 'i')} = ${sub('k', 'i')} · ${sub('m', 'i')} · 1 d`, `<i>E</i> = ∑ ${sub('E', 'i')}`],
    rest: [`${base} = <i>a</i> · <i>m</i> + <i>b</i>`, `${sub('P', base)} = ${base} · 4 184 J/kcal` + ' / (86 400 s/d)'],
    ratio: ['RER = V̇CO₂ / V̇O₂'],
    weir: [de ? 'kcal/min ≈ 3,941 · V̇O₂ + 1,106 · V̇CO₂' : 'kcal/min ≈ 3.941 · V̇O₂ + 1.106 · V̇CO₂',
      de ? 'Gasströme in L/min' : 'Gas flows in L/min'],
    cycling: [`<i>η</i> = ${sub('P', de ? 'Kurbel' : 'crank')} / ${sub('P', 'met')}`, `${sub('P', de ? 'Wärme' : 'heat')} = (1 − <i>η</i>) · ${sub('P', 'met')}`],
    heat: [de ? 'ΔE<sub>therm</sub> = (P<sub>met</sub> − P<sub>außen</sub> − P<sub>ab</sub>) · Δt' :
      'ΔE<sub>thermal</sub> = (P<sub>met</sub> − P<sub>out</sub> − P<sub>loss</sub>) · Δt'],
    evaporation: [de ? 'Q ≈ m<sub>verdunstet</sub> · 2,4 kJ/g' : 'Q ≈ m<sub>evaporated</sub> · 2.4 kJ/g'],
    food: [`<i>E</i> = ∑ ${sub('m', 'i')} · ${sub('e', 'i')}`, `${sub('E', 'TEF')} ≈ ∑ ${sub('E', 'i')} · ${sub('f', 'i')}`],
    schedule: [`${total} = <span class="integral"><span>∫</span><sup>24 h</sup><sub>0</sub></span> ${power}(<i>t</i>) <i>dt</i> ≈ ∑ ${sub('P', 'i')} · <i>Δt</i><sub>i</sub>`,
      `PAL = ∑ (PAR<sub>i</sub> · <i>Δt</i><sub>i</sub>) / 24 h`, `${total} ≈ ${base} · PAL · 1 d`],
    balance: [`${delta} = ∑ (${sub('E', de ? 'zu,i' : 'in,i')} − ${sub('E', de ? 'Tag,i' : 'day,i')})`]
  };
}

const equation = items => items.map(item=>`<span>${item}</span>`).join('');

function reference(c, formulas, chapters) {
  const block = (name, body) => `<details><summary>${name}</summary>${body}</details>`;
  const list = chapters.map(({id,short},index)=>{
    if (!formulas[id]) return '';
    const formula = equation(formulas[id]);
    return `<div><dt><a href="#${id}">${pad(index+1)} · ${short}</a></dt>
        <dd class="equation">${formula}</dd></div>`;
  });
  const terms = c.glossary.map(([name,text])=>`<div><dt>${name}</dt><dd>${text}</dd></div>`);
  const links = sources.map(([name,url],i)=>`<li id="ref-${i+1}"><a href="${url}">${name}</a></li>`);
  return `
    <div class="reference-index">
      ${block(c.formulas,`<dl class="formula-list">${list.join('')}</dl>`)}
      ${block(c.terms,`<dl class="terms">${terms.join('')}</dl>`)}
      ${block(c.limits,`<p>${c.limitText}</p>`)}
      ${block(c.reading,`<ol class="reading">${links.join('')}</ol>`)}
    </div>`;
}

const stages = {power, boundary, organs, rest, cycling, food, schedule, balance};
function instrument(c,id,formula) {
  const row = c.instruments[id];
  const explore = id !== 'organs';
  return `
    <div class="equation rule">${formula}</div>
    <form class="experiment" data-lab="${id}"${explore?' data-experiment':''} autocomplete="off" hidden>
      <div class="stage-head"><h3>${row.lab}</h3>${button('reset', c.reset)}</div>
      <p class="task"><strong>${explore ? c.tryIt : c.observe}</strong> ${row.task}</p>
      ${stages[id](c)}
      <details class="derivation">
        <summary>${c.showMath}</summary>
        <div class="trace" data-trace="${id}"></div>
      </details>
      <details class="derivation">
        <summary>${c.solution}</summary>
        <p>${row.example}</p>
      </details>
    </form>
    <noscript><p>${row.task}</p><p>${row.example}</p></noscript>`;
}

export function energyFields(c) {
  const formulas = equations(c);
  const modules = c.modules.map(rows=>rows.map(row=>{
    const link = c.connections[row.id];
    return link ? {...row,sources:[...row.sources,link]} : row;
  }));
  const chapters = modules.flat();
  function display(copy,{id}) {
    if (stages[id]) return { instrument:instrument(copy,id,equation(formulas[id])) };
    const result = energyPlate(copy,id);
    if (id==='reference') result.appendix = reference(copy,formulas,chapters);
    return result;
  }
  return { ...courseFields({...c,modules},'','energy',display), examplePower:String(Math.round(example.average)), skyline:skyline(c) };
}
