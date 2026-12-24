// Lab 15 uses the explorer's raw food records. Round once, before scoring and
// display, and preserve non-numeric BLS markers without assigning them a score.
import { readFileSync, accessSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { gunzipSync } from 'node:zlib';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const unpack = text => JSON.parse(gunzipSync(Buffer.from(text, 'base64')));
const definitions = {
  quartet: {
    file: 'vegetables', artwork: 'artwork', folder: '',
    metrics: ['WATER', 'ENERCC', 'PROT625', 'FIBT', 'VITC', 'FOLFD', 'K', 'FE'],
    fan: ['B4', 'D3', 'D1'], highlight: 0
  },
  fruit: {
    file: 'fruit', artwork: 'fruit-artwork', folder: 'fruit/',
    metrics: ['WATER', 'ENERCC', 'SUGAR', 'FIBT', 'VITC', 'FOLFD', 'K', 'VITE'],
    fan: ['G2', 'D1', 'C1'], highlight: 5
  }
};

function database() {
  const context = {};
  for (const name of ['catalog', 'fgh', 'kmnp']) {
    runInNewContext(read('data/bls/' + name + '.js'), context);
  }
  const { catalog, blocks } = context.BLS4;
  const { components } = unpack(catalog);
  const foods = new Map(blocks.flatMap(unpack).map(row => [row[0], row]));
  return { components, foods };
}

function loadDeck({ file, artwork, folder, metrics, fan, highlight }, { components, foods }) {
  const fields = metrics.map(code => components.findIndex(item => item.code === code));
  const art = JSON.parse(read('data/quartet/' + artwork + '.json'));
  const cards = JSON.parse(read('data/quartet/' + file + '.json')).map(
    ([id, code, latin, family, de, en]) => {
      const row = foods.get(code);
      if (!row || !row[1].includes('roh') || !art[id]) throw new Error('Check ' + file + ' card ' + id);
      accessSync(new URL('assets/quartet/' + folder + id + '.webp', root));
      const values = fields.map(index => {
        const value = row[4][index];
        if (value === '-' || value === '<LOD') return value;
        if (!Number.isFinite(value)) throw new Error('Unknown nutrient value for ' + file + ' ' + id);
        return Math.round(value * 100) / 100;
      });
      return { id, code, latin, family, de, en, values, ...art[id] };
    }
  );
  return { cards, folder, fan, highlight, units: fields.map(index => components[index].unit) };
}

const db = database();
const decks = Object.fromEntries(Object.entries(definitions).map(([key, config]) => [key, loadDeck(config, db)]));

export function quartetFields(fields, edition, { ui, groups, nutrients, fruitCopy }, route) {
  const deck = decks[route];
  const cards = deck.cards.map(({ de, en, ...card }) => ({
    ...card, name: edition.lang === 'de' ? de : en
  }));
  const copy = { ...ui, ...deck, cards, groups, nutrients, explorer: edition.explorer };
  if (route === 'fruit') {
    Object.assign(copy, fruitCopy);
    copy.trumpRules = [ui.trumpRules[0], fruitCopy.comparison, ...ui.trumpRules.slice(1)];
  }
  const link = (key, label) => '<a data-local href="' + edition[key] + '"' +
    (key === route ? ' aria-current="page"' : '') + '>' + label + '</a>';
  return {
    deckLinks: link('quartet', fields.vegetableDeck) + link('fruit', fields.fruitDeck),
    extras: '\n  <link rel="stylesheet" href="quartet.css">\n  <script defer src="quartet-model.js"></script>\n  <script defer src="quartet.js"></script>',
    quartetCopy: JSON.stringify(copy).replaceAll('<', '\\u003c')
  };
}
