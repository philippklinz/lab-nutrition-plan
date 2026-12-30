// Join editorial records at build time. Local previews need no server or requests.
import { readFileSync } from 'node:fs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const data = file => JSON.parse(read('data/' + file + '.json'));
const tea = name => data('tea/' + name);
const taxonomy = tea('taxonomy');
const herbs = new Map(data('quartet/herbs').map(([key, , latin, family, de, en]) =>
  [key, { latin, family, name: { de, en } }]));
const artwork = data('quartet/herb-artwork');

function identify({ id, ...profile }) {
  const { card, art, ...plant } = taxonomy[id];
  const { credit, work, url, license } = card ? artwork[card] : art;
  const image = card ? `assets/quartet/herbs/${card}.webp` : `assets/tea/${id}.webp`;
  return { id, ...profile, ...herbs.get(card), ...plant, image, credit, work, url, license };
}

function localize(value, lang) {
  if (Array.isArray(value)) return value.map(item => localize(item, lang));
  if (value === null || typeof value !== 'object') return value;
  if (Object.hasOwn(value, 'de') || Object.hasOwn(value, 'en')) {
    if (!value[lang]) throw Error('Missing tea translation for ' + JSON.stringify(value));
    return value[lang];
  }
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, localize(item, lang)]));
}

export function teaFields(fields, { lang }, { ui }) {
  const records = localize({
    plants: tea('plants').map(identify),
    compounds: tea('compounds'),
    basics: tea('foundations'),
    observations: tea('observations'),
    series: tea('extraction'),
    sources: { ...tea('plant-sources'), ...tea('compound-sources'), ...tea('method-sources') }
  }, lang);
  const links = Object.entries(fields.ui.tabs).map(([key, title], index) =>
    `<a href="#${key}"><span>0${index + 1}</span>${title}</a>`);
  // Reuse the anterior silhouette and gastrointestinal tract from Lab 01.
  const shapes = read('assets/digestion/anatomy.svg').match(/<defs>[\s\S]+?<\/defs>/)[0];
  return {
    extras: `
  <link rel="stylesheet" href="tea.css">
  <script defer src="tea-model.js"></script>
  <script defer src="tea.js"></script>`,
    teaNav: links.join('\n        '),
    anatomy: read('templates/tea-anatomy.html').replace('<!-- shapes -->', shapes).trim(),
    teaData: JSON.stringify({ ui, ...records }).replaceAll('<', '\\u003c')
  };
}
