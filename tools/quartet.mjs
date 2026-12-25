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
  },
  herbs: {
    file: 'herbs', artwork: 'herb-artwork', folder: 'herbs/',
    metrics: ['WATER', 'ENERCC', 'FIBT', 'VITC', 'VITK', 'FOLFD', 'CA', 'FE'],
    fan: ['G2', 'G1', 'A2'], highlight: 4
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
  const units = fields.map(index => components[index].unit);
  const art = JSON.parse(read('data/quartet/' + artwork + '.json'));
  const supplements = file === 'herbs' ? JSON.parse(read('data/quartet/herb-nutrients.json')) : {};
  const cards = JSON.parse(read('data/quartet/' + file + '.json')).map(
    ([id, code, latin, family, de, en]) => {
      const row = foods.get(code);
      const [extra, source, url] = supplements[id] || [];
      const outsideBls = file === 'herbs' && code === null;
      if (!art[id] || (!outsideBls && !row?.[1].includes('roh')) ||
          (extra && (!outsideBls || extra.length !== fields.length || !source || !url))) {
        throw new Error('Check ' + file + ' card ' + id);
      }
      accessSync(new URL('assets/quartet/' + folder + id + '.webp', root));
      const raw = outsideBls ? extra || fields.map(() => '-') : fields.map(index => row[4][index]);
      const values = raw.map(value => {
        if (value === '-' || value === '<LOD') return value;
        if (!Number.isFinite(value)) throw new Error('Unknown nutrient value for ' + file + ' ' + id);
        return Math.round(value * 100) / 100;
      });
      return { id, code, latin, family, de, en, values, ...art[id], ...(extra && { nutrition: { source, url } }) };
    }
  );
  if (file === 'herbs') {
    const sizes = JSON.parse(read('data/quartet/herb-growth.json'));
    for (const card of cards) {
      const [height, spread, source, url] = sizes[card.id];
      const familySize = cards.filter(item => item.family === card.family).length;
      card.growth = { source, url, offset: fields.length };
      card.values.push(height, spread, familySize);
    }
    units.push('cm', 'cm', '');
  }
  return { cards, folder, fan, highlight, units };
}

const db = database();
const decks = Object.fromEntries(Object.entries(definitions).map(([key, config]) => [key, loadDeck(config, db)]));

export function quartetFields(fields, edition, { ui, groups, nutrients, comparisonCopy, herbCopy }, route) {
  const deck = decks[route];
  const cards = deck.cards.map(({ de, en, ...card }) => ({
    ...card, name: edition.lang === 'de' ? de : en
  }));
  const copy = { ...ui, ...deck, cards, groups, nutrients, explorer: edition.explorer };
  if (route === 'fruit' || route === 'herbs') {
    Object.assign(copy, comparisonCopy);
    copy.trumpRules = [ui.trumpRules[0], comparisonCopy.comparison, ...ui.trumpRules.slice(1)];
  }
  if (route === 'herbs') {
    Object.assign(copy, herbCopy);
    copy.trumpRules = [...herbCopy.startRules, herbCopy.sizeNote, ...ui.trumpRules.slice(1)];
  }
  const link = (key, label) => '<a data-local href="' + edition[key] + '"' +
    (key === route ? ' aria-current="page"' : '') + ' aria-label="' + label + '">' +
    '<span>' + label + '</span><span class="q-short">' + fields.shortDecks[key] + '</span></a>';
  return {
    deckLinks: link('quartet', fields.vegetableDeck) + link('fruit', fields.fruitDeck),
    printLink: fields.printFile ? `
          <a class="q-print" href="assets/quartet/${fields.printFile}" download>
            <svg viewBox="0 0 36 36" aria-hidden="true"><path d="M18 3v19m-8-8 8 8 8-8M5 22v8h26v-8"/></svg>
            <span><b>${fields.printLabel}</b><small>${fields.printHint}</small></span>
          </a>` : '',
    extras: '\n  <link rel="stylesheet" href="quartet.css">\n  <script defer src="quartet-model.js"></script>\n  <script defer src="quartet.js"></script>',
    quartetCopy: JSON.stringify(copy).replaceAll('<', '\\u003c')
  };
}
