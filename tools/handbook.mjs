// The text, examples and chapter links work as static HTML. The browser only
// filters these entries and evaluates the same examples with different inputs.
import { readFileSync } from 'node:fs';
import formulas from '../handbook-model.js';
import units from '../handbook-units.js';
import { referenceTables } from './handbook-tables.mjs';

export const sections = ['glossary', 'formulas', 'units', 'tables'];
const groups = ['processes', 'macronutrients', 'micronutrients', 'planning'];
const read = (file, lang) => JSON.parse(readFileSync(new URL(
  `../locales/handbook/${file}.${lang}.json`, import.meta.url), 'utf8'));
const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');

export function directories(lang) {
  const collator = new Intl.Collator(lang, { sensitivity: 'base', numeric: true });
  const glossary = groups.flatMap(group => read(group, lang))
    .sort((a, b) => collator.compare(a.term, b.term));
  return [glossary, read('formulas', lang), read('units', lang), referenceTables(lang)];
}

const groupIds = ['term', 'formula', 'unit', 'table'];
const urlId = (kind, id) => groupIds[kind] + '-' + id;

// Cross-references between directories are reciprocal. Keep the more specific
// associations within glossary entries in the translation files.
const connections = {
  'formula-portion': ['term-portion-size', 'term-food-value', 'unit-mass'],
  'formula-daily-average': ['term-daily-average', 'unit-time', 'formula-coverage'],
  'formula-coverage': ['term-plan-balance', 'term-plan-target', 'unit-fraction'],
  'formula-nutrient-density': ['term-nutrient-density', 'term-comparison-basis'],
  'formula-energy-density': ['unit-density', 'unit-energy', 'term-energy'],
  'formula-food-energy': ['term-atwater-factors', 'table-energy-factors', 'unit-energy'],
  'formula-fat-share': ['term-energy-percentage', 'table-macronutrients', 'unit-fraction'],
  'formula-carbohydrate-mass': ['term-energy-percentage', 'table-macronutrients'],
  'formula-daily-expenditure': ['term-pal', 'term-basal-metabolic-rate', 'term-energy-expenditure'],
  'formula-energy-balance': ['term-energy-balance', 'unit-energy', 'term-energy-expenditure'],
  'formula-daily-power': ['term-power', 'unit-power', 'unit-time'],
  'formula-protein-reference': ['table-macronutrients', 'table-amino-acids', 'unit-mass'],
  'formula-nitrogen-balance': ['term-nitrogen-balance', 'term-urea-cycle', 'formula-protein-reference'],
  'formula-glycaemic-load': ['term-glycaemic-load', 'term-glycaemic-index', 'term-portion-size'],
  'formula-salt-equivalent': ['term-salt', 'term-sodium', 'table-food-labels'],
  'formula-water-balance': ['term-water-balance', 'term-water', 'unit-volume'],
  'formula-absorption': ['term-intestinal-absorption', 'unit-fraction'],
  'formula-concentration': ['unit-concentration', 'unit-volume', 'unit-mass'],
  'formula-vitamin-retention': ['term-vitamin', 'term-preparation-state'],
  'formula-folate-equivalents': ['term-folic-acid', 'term-folate', 'term-folate-equivalents', 'table-equivalents', 'unit-mass'],
  'formula-enzyme-rate': ['term-enzyme-kinetics', 'unit-molarity', 'unit-amount'],
  'formula-sodium-loss': ['term-sweat', 'term-sodium', 'unit-molarity'],
  'table-vitamins': ['term-vitamin', 'term-folate', 'term-folic-acid', 'term-folate-equivalents'],
  'table-equivalents': ['term-folic-acid', 'term-folate-equivalents', 'term-retinol-equivalents', 'term-niacin-equivalents'],
  'table-minerals': ['term-major-mineral', 'term-mineral'],
  'table-trace-elements': ['term-trace-element', 'table-zinc'],
  'table-zinc': ['term-zinc', 'term-phytate'],
  'table-upper-levels': ['term-tolerable-upper-intake-level', 'table-safe-levels'],
  'table-safe-levels': ['term-safe-level-of-intake'],
  'table-food-labels': ['term-nutrient-reference-value', 'term-food-label'],
  'table-energy-factors': ['term-atwater-factors', 'unit-density'],
  'table-macronutrients': ['table-fatty-acids', 'table-amino-acids', 'term-reference-intake-range', 'term-protein', 'term-carbohydrate', 'term-fat', 'term-fibre'],
  'table-amino-acids': ['term-amino-acid', 'term-essential-amino-acids', 'term-diaas'],
  'table-fatty-acids': ['term-fatty-acid', 'term-essential-fatty-acids', 'term-omega-3', 'term-omega-6']
};

function relatedEntries(dirs) {
  const names = new Map();
  const links = new Map();
  dirs.forEach((items, kind) => {
    for (const item of items) {
      const key = urlId(kind, item.id);
      if (names.has(key)) throw new Error('Duplicate handbook ID ' + key);
      names.set(key, item.term || item.title);
      links.set(key, new Set((item.related || []).map(id => urlId(0, id))));
      if (kind === 0 && item.links[0].startsWith('07/') && item.nutrient) {
        links.get(key).add('table-vitamins');
      }
    }
  });
  for (const [id, targets] of Object.entries(connections)) {
    for (const target of targets) {
      if (!links.has(id) || !links.has(target)) throw new Error('Unknown link ' + id + ' → ' + target);
      links.get(id).add(target);
      links.get(target).add(id);
    }
  }
  return key => [...links.get(key)].map(id => {
    if (!names.has(id) || key === id) throw new Error('Invalid relation ' + key + ' → ' + id);
    return `<a href="#${id}">${escape(names.get(id))}</a>`;
  }).join('');
}

function lessons(item, edition, chapters, copy, topics) {
  const routes = Object.values(edition).filter(path => /^\d\d_/.test(path));
  const links = item.links.map(path => {
    const [lab, anchor] = path.split('/');
    const chapter = chapters.get(path);
    const title = chapter ? chapter.number + ' · ' + chapter.short : copy.labActions[path];
    if (!routes[+lab - 1] || (anchor && !title)) throw new Error('Unknown laboratory link ' + path);
    return { lab, href: routes[+lab - 1] + (anchor ? '#' + anchor : ''), title, question: chapter?.title };
  });
  if (item.nutrient) links.push({
    lab: '12',
    href: edition.explorer + '#scope=all&nutrient=' + encodeURIComponent(item.nutrient),
    title: copy.ranking + ' · ' + item.term
  });
  if (['FOLAC', 'FOLFD', 'FOL'].includes(item.nutrient)) {
    links.push({ lab: '13', href: edition.planning + '#balance-FOL', title: copy.labActions['13/balance'] + ' · B₉' });
  }
  return links.map(({ lab, href, title, question }) => {
    const name = topics[+lab - 1][0];
    const detail = question ? ` <small>${escape(question)}</small>` : '';
    return `<a data-local href="${escape(href)}"><b>Lab ${lab}</b><span>${escape(name)}${title ? ' / ' + escape(title) : ''}${detail}</span><span aria-hidden="true">→</span></a>`;
  }).join('\n');
}

function sources(list, t) {
  if (!list?.length) return '';
  const anchors = list.map(({ title, url }) => {
    if (new URL(url).protocol !== 'https:') throw new Error('Expected HTTPS source');
    return `<li><a href="${escape(url)}">${escape(title)} ↗</a></li>`;
  });
  return `<div class="book-sources"><h4>${t.sources}</h4><ul>${anchors.join('')}</ul></div>`;
}

function calculator(content, result, t) {
  return `<form class="calculator" hidden novalidate>
    <h4>${t.calculator}</h4>
    <div class="variables">${content}</div>
    <div class="calculation"><div><span>${t.result}</span><output aria-live="polite">${escape(result)}</output></div>
      <button class="mo-btn" type="reset">${t.defaults}</button>
    </div>
  </form>`;
}

function formula(item, t, number) {
  const model = formulas.models[item.id];
  if (model.inputs.length !== item.labels.length) throw new Error('Variable count ' + item.id);
  const values = {};
  const labels = [];
  const fields = model.inputs.map(({ id, symbol, unit, value, min, max, integer }, i) => {
    values[id] = value;
    const label = `<b>${escape(symbol)}</b> · ${escape(item.labels[i])}${unit ? ' (' + escape(unit) + ')' : ''}`;
    labels.push(label);
    return `<label><span>${label}</span>
      <input class="mo-input" type="number" inputmode="${integer ? 'numeric' : 'decimal'}" name="${id}" value="${value}" min="${min}" max="${max}" step="${integer ? 1 : 'any'}" required>
      <small>${t.valueRange} ${number.format(min)}–${number.format(max)}</small></label>`;
  });
  const result = (number.format(formulas.calculate(item.id, values)) + ' ' + model.unit).trim();
  return `<p class="equation">${escape(item.expression)}</p>
    <noscript><p>${labels.join('<br>')}</p></noscript>
    <h4>${t.derivation}</h4><p>${escape(item.derivation)}</p>
    <h4>${t.example}</h4><p>${escape(item.example)}</p>
    ${calculator(fields.join('\n'), result, t)}`;
}

function converter(item, t, number) {
  const group = units.groups[item.id];
  const options = Object.keys(group);
  const select = key => `<label><span>${t[key]}</span><select name="${key}" class="mo-select">${options.map(unit =>
    `<option${unit === item[key] ? ' selected' : ''}>${unit}</option>`).join('')}</select></label>`;
  const content = `<label><span>${t.measure} · ${escape(item.symbol)}</span>
    <input class="mo-input" type="number" min="0" step="any" name="value" value="${item.value}" required inputmode="decimal"></label>
    ${select('from')}<button type="button" class="mo-btn swap" title="${t.swap}" aria-label="${t.swap}">⇄</button>${select('to')}`;
  const answer = units.convert(item.id, item.value, item.from, item.to);
  const base = options.find(unit => group[unit] === 1);
  const factors = options.map(unit => `<tr><th scope="row">1 ${unit}</th><td>${number.format(group[unit])} ${base}</td></tr>`).join('');
  return `<p class="equation">${escape(item.symbol)} · ${options.join(' · ')}</p>
    ${calculator(content, number.format(answer) + ' ' + item.to, t)}
    <h4>${t.example}</h4><p>${escape(item.example)}</p>
    <table class="factors"><caption>${t.factors}</caption><tbody>${factors}</tbody></table>`;
}

function reference(item, t) {
  const headings = item.headers.map(title => `<th scope="col">${escape(title)}</th>`).join('');
  const rows = item.rows.map(([heading, ...values]) =>
    `<tr><th scope="row">${escape(heading)}</th>${values.map((value, i) => `<td data-title="${escape(item.headers[i + 1])}">${escape(value)}</td>`).join('')}</tr>`
  );
  return `<button class="mo-btn row-toggle" type="button" hidden>${t.allRows}</button>
    <div class="table-wrap" role="region" aria-label="${escape(item.title)}" tabindex="0">
      <table><thead><tr>${headings}</tr></thead><tbody>${rows.join('\n')}</tbody></table>
    </div><p class="table-note">${escape(item.note)}</p>`;
}

export function handbookFields(t, edition, copy, page, { chapters, topics }) {
  const data = directories(edition.lang);
  const number = new Intl.NumberFormat(edition.lang, { maximumSignificantDigits: 9 });
  const related = relatedEntries(data);
  const names = t.directories;
  const render = [item => `<p>${escape(item.detail)}</p>`, formula, converter, reference];
  const entries = data.map((items, kind) => {
    const articles = items.map(item => {
      const key = urlId(kind, item.id);
      const relations = related(key);
      const aliases = (item.aliases || []).map(escape).join(' · ');
      const references = kind === 2 ? [
        { title: t.prefixes, url: 'https://www.bipm.org/en/measurement-units/si-prefixes' },
        { title: t.conversionSource, url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-5-units-outside-si' }
      ] : item.sources;
      return `<article id="${key}" data-section="${sections[kind]}" tabindex="-1">
        <div class="entry-head"><p class="label">0${kind + 1} / ${names[kind]}</p><a class="permalink" href="#${key}">${t.permalink}</a></div>
        <h3>${escape(item.term || item.title)}</h3>
        ${aliases ? `<p class="aliases">${aliases}</p>` : ''}
        <div class="entry-body"><p class="definition">${escape(item.brief || item.intro)}</p>
          ${render[kind](item, t, number)}
        </div>
        <h4>${t.lessons}</h4><div class="lesson-links">${lessons(item, edition, chapters, copy, topics)}</div>
        ${relations ? `<h4>${t.related}</h4><div class="related">${relations}</div>` : ''}
        ${sources(references, t)}
        <a class="back-search" href="#main">↑ ${t.backToSearch}</a>
      </article>`;
    });
    return `<h2 class="directory-name" id="${sections[kind]}">${names[kind]}</h2>\n${articles.join('\n')}`;
  });
  return {
    entries: entries.join('\n').replace(/^ +$/gm, ''),
    contents: sections.map((id, i) => `<a href="#${id}">${names[i]}</a>`).join(''),
    filters: sections.map((id, i) => `<button type="button" data-section="${id}" aria-pressed="false">${names[i]} <span></span></button>`).join('\n        '),
    extras: `
  <link rel="stylesheet" href="lab.css">
  <link rel="stylesheet" href="handbook.css">
  <script defer src="handbook-model.js"></script>
  <script defer src="handbook-units.js"></script>
  <script defer src="handbook-search.js"></script>
  <script defer src="handbook.js"></script>`
  };
}
