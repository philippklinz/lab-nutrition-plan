// Editorial helper. The checked-in HTML needs no build or runtime data fetch.
import { readFileSync, writeFileSync } from 'node:fs';
import { digestionFields } from './digestion.mjs';
import { metabolismFields } from './metabolism.mjs';
import { carbohydrateFields } from './carbohydrates.mjs';
import { fatFields } from './fats.mjs';
import { proteinFields } from './protein.mjs';
import { requirementsFields } from './requirements.mjs';
import { waterFields } from './water.mjs';
import { fibreFields } from './fibre.mjs';
import { mineralFields } from './minerals.mjs';
import { vitaminFields } from './vitamins.mjs';
import { energyFields } from './energy.mjs';
import { handbookFields, sections } from './handbook.mjs';
import { teaFields } from './tea.mjs';
import { quartetFields } from './quartet.mjs';

const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');
const shell = read('templates/page.html');
const labs = {
  digestion: digestionFields, metabolism: metabolismFields, energy: energyFields,
  carbohydrates: carbohydrateFields, fats: fatFields, protein: proteinFields,
  vitamins: vitaminFields, minerals: mineralFields, fibre: fibreFields, water: waterFields,
  requirements: requirementsFields, explorer: foodFields, planning: foodFields, handbook: handbookFields, quartet: quartetFields, tea: teaFields
};
// Preserve the reading order of each course independently of its subject names.
const modules = (third, fourth) => ['foundations','structure',third,fourth,'nutrition'];
const courses = {
  digestion: ['foundations','gastric','intestinal','absorption','systems'],
  metabolism: ['foundations','mechanisms','respiration','fuels','systems'],
  energy: modules('measurement','activity'),
  carbohydrates: modules('digestion','energy'),
  fats: modules('transport','energy'),
  protein: modules('function','synthesis'),
  vitamins: ['foundations','transport','coenzymes','functions','evidence'],
  minerals: ['foundations','iron','calcium','trace','evidence'],
  fibre: ['foundations','properties','community','metabolites','evidence'],
  water: ['foundations','spaces','kidney','control','evidence'],
  requirements: ['foundations','derivation','references','measurement','evidence']
};
const pages = ['overview', ...Object.keys(labs)];
const symbols = read('assets/topics.svg');
const illustrations = [...symbols.matchAll(/<symbol id="([a-z]+)"[^>]*>([\s\S]*?)<\/symbol>/g)];
const editions = [
  { lang: 'de', label: 'Deutsch', overview: 'index.html', digestion: '01_verdauung.html', metabolism: '02_stoffwechsel.html', energy: '03_energiehaushalt.html', carbohydrates: '04_kohlenhydrate.html', fats: '05_fette.html', protein: '06_proteine.html', vitamins: '07_vitamine.html', minerals: '08_mineralstoffe.html', fibre: '09_ballaststoffe.html', water: '10_wasser.html', requirements: '11_naehrstoffbedarf.html', explorer: '12_lebensmittel.html', planning: '13_nahrungsplanung.html', handbook: '14_handbuch.html', quartet: '15_gemuesequartett.html', fruit: '15_obstquartett.html', herbs: '15_kraeuterquartett.html', tea: '16_kraeutertees.html' },
  { lang: 'en', label: 'English', overview: 'en.html', digestion: '01_digestion.html', metabolism: '02_metabolism.html', energy: '03_energy.html', carbohydrates: '04_carbohydrates.html', fats: '05_fats.html', protein: '06_proteins.html', vitamins: '07_vitamins.html', minerals: '08_minerals.html', fibre: '09_fibre.html', water: '10_water.html', requirements: '11_requirements.html', explorer: '12_foods.html', planning: '13_planning.html', handbook: '14_handbook.html', quartet: '15_quartet.html', fruit: '15_fruit_quartet.html', herbs: '15_herb_quartet.html', tea: '16_herbal_teas.html' }
];

function escape(value) {
  if (Array.isArray(value)) return value.map(escape);
  if (typeof value === 'number') return value;
  if (typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, escape(item)]));
  }
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function render(edition, route, chapters) {
  // All card decks share Lab 15's template, menu and overview anchor.
  const page = ['fruit', 'herbs'].includes(route) ? 'quartet' : route;
  const { topics, ...copy } = JSON.parse(read(`locales/${edition.lang}.json`));
  if (copy.lang !== edition.lang || topics.length !== illustrations.length ||
      illustrations.some(([, id], index) => id !== pages[index + 1])) {
    throw new Error(`Check language, topic count and artwork for ${edition.lang}`);
  }
  const lab = Object.hasOwn(labs, page);
  const extra = lab ? JSON.parse(read(`locales/${page}.${edition.lang}.json`)) : {};
  if (page === 'quartet') Object.assign(extra, extra.decks[route]);
  const course = courses[page];
  if (course) {
    const folder = page === 'protein' ? 'proteins' : page;
    const part = name => JSON.parse(read(`locales/${folder}/${name}.${edition.lang}.json`));
    const common = JSON.parse(read(`locales/course.${edition.lang}.json`));
    Object.assign(extra,common,{exam:{ ...common.exam, title: extra.testTitle }});
    extra.modules = course.map(part);
    // The handbook uses the same translated short titles and numbers as the chapter menus.
    const number = String(pages.indexOf(page)).padStart(2, '0');
    extra.modules.flat().forEach(({ id, short, title }, i) => {
      chapters.set(number + '/' + id, { number: String(i + 1).padStart(2, '0'), short, title });
    });
    extra.tests = part('assessment');
    extra.figures = part('figures');
    if (page !== 'protein') extra.exercises = part('experiments');
  }
  const fields = escape({ ...copy, ...extra });
  fields.description = lab ? fields.intro : fields.note + ' ' + fields.toolsNote;
  fields.home = lab ? edition.overview + '#' + page : '#top';
  fields.brandLabel = lab ? fields.name + ' · ' + fields.back : fields.name;
  fields.chapterMenu = '';
  fields.dePage = editions[0][route];
  fields.enPage = editions[1][route];
  const experiments = ['metabolism','digestion','vitamins','minerals','fibre','water','requirements'].includes(page);
  const chart = experiments || page === 'energy';
  fields.extras = course ? `
  <link rel="stylesheet" href="lab.css">
  <link rel="stylesheet" href="course.css">
  <script defer src="assessment.js"></script>
  <link rel="stylesheet" href="${page}.css">
  <script defer src="${page}-model.js"></script>
  ${experiments ? `<script defer src="experiments.js"></script>\n  ` : ''}${chart ? `<script defer src="${page}-charts.js"></script>\n  ` : ''}<script defer src="${page}.js"></script>` : '';
  if (page === 'metabolism') fields.extras += `
  <link rel="stylesheet" href="metabolism-chapters.css">
  <script defer src="metabolism-chapters.js"></script>`;
  fields.currentLanguage = edition.label;
  fields.languages = editions.map(item => {
    const current = item === edition ? ' aria-current="page"' : '';
    return `<a href="${item[route]}" lang="${item.lang}" hreflang="${item.lang}"${current}>${item.label}</a>`;
  }).join('\n          ');

  Object.assign(fields, lab ? labs[page](fields, edition, extra, route, { chapters, topics }) : overviewFields(edition, fields, topics));
  return shell.replace('{{content}}', read(`templates/${page}.html`)).replace(/{{(\w+)}}/g, (_, key) => {
    if (typeof fields[key] !== 'string') throw new Error(`Missing translation for ${key}`);
    return fields[key];
  });
}

function foodFields(fields, edition, { ui }, page) {
  const routes = Object.keys(courses).concat('explorer').map(key => edition[key]);
  const pages = Object.fromEntries(routes.map(path => [path.slice(0, 2), path]));
  const application = page === 'explorer' ? ['explorer'] :
    ['planning-model', 'meal-schedule', 'meal-plan', 'meal-board', 'planning'];
  let content = { ...ui, pages };
  if (page === 'planning') {
    const load = name => JSON.parse(read('data/meals/' + name + '.json'));
    const recipes = ['breakfast', 'vegan', 'mixed', 'snacks', 'everyday'].flatMap(load).map(({ de, en, ...data }) => {
      const [title, steps, reheat] = edition.lang === 'de' ? de : en;
      return { ...data, title, steps, reheat };
    });
    content = { ...ui, recipes, packs: load('packs') };
  }
  const scripts = ['catalog', 'bcde', 'fgh', 'kmnp', 'qrst', 'uvw', 'x', 'y']
    .map(name => `data/bls/${name}`).concat('explorer-model', application);
  return {
    requirementsPage: edition.requirements,
    explorerPage: edition.explorer,
    [page + 'Copy']: JSON.stringify(content).replaceAll('<', '\\u003c'),
    extras: `
  <link rel="stylesheet" href="lab.css">
  <link rel="stylesheet" href="${page}.css">
  ${scripts.map(name => `<script defer src="${name}.js"></script>`).join('\n  ')}`
  };
}

function overviewFields(edition, fields, topics) {
  const entries = topics.map(([title, question], index) => {
    const [, id, artwork] = illustrations[index];
    const number = String(index + 1).padStart(2, '0');
    const lab = Object.hasOwn(labs, id);
    const open = (path, label) => `<a class="open-lab" data-local href="${path}">${label}</a>`;
    const link = id === 'quartet'
      ? `<div class="deck-links">${open(edition.quartet, fields.vegetableDeck)}${open(edition.fruit, fields.fruitDeck)}</div>`
      : lab ? open(edition[id], fields.openLab) : '';
    return `<article class="topic" id="${id}">
            <div class="meta">Lab ${number}<span>${lab ? fields.available : fields.status}</span></div>
            <div class="drawing" aria-hidden="true">
              <svg viewBox="0 0 240 104" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${artwork.trimEnd()}
              </svg>
            </div>
            <div class="blurb">
              <h3>${escape(title)}</h3>
              <p>${escape(question)}</p>${link}
            </div>
          </article>`;
  });
  return {
    tools: fields.tools.replace('\n', ' <br>'),
    guidePortrait: read('assets/elsie-widdowson.svg').trimEnd(),
    topics: entries.slice(0, 11).join('\n          '),
    applications: [...entries.slice(11, 13), ...entries.slice(14)].join('\n          '),
    handbookPage: edition.handbook,
    handbookLinks: sections.map((id, index) =>
      `<a data-local href="${edition.handbook}#${id}">${fields.directories[index]} <span aria-hidden="true">→</span></a>`
    ).join('\n            '),
    handbookCard: entries[13]
  };
}

for (const edition of editions) {
  const chapters = new Map();
  for (const page of [...pages, 'fruit', 'herbs']) {
    const html = render(edition, page, chapters);
    const file = edition[page];
    if (process.argv.includes('--check')) {
      if (html !== read(file)) throw new Error(`Outdated output in ${file}`);
    } else {
      writeFileSync(new URL(file, root), html);
    }
  }
}
