// Use the very same raw food records as the explorer, without loading the
// BLS database on the player's device. Round once, before scoring and display.
import { readFileSync, accessSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { gunzipSync } from 'node:zlib';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const unpack = text => JSON.parse(gunzipSync(Buffer.from(text, 'base64')));
const codes = ['WATER', 'ENERCC', 'PROT625', 'FIBT', 'VITC', 'FOLFD', 'K', 'FE'];

function loadDeck() {
  const context = {};
  for (const name of ['catalog', 'fgh', 'kmnp']) {
    runInNewContext(read('data/bls/' + name + '.js'), context);
  }
  const { catalog, blocks } = context.BLS4;
  const { components } = unpack(catalog);
  const fields = codes.map(code => components.findIndex(item => item.code === code));
  const foods = new Map(blocks.flatMap(unpack).map(row => [row[0], row]));
  const art = JSON.parse(read('data/quartet/artwork.json'));
  const cards = JSON.parse(read('data/quartet/vegetables.json')).map(
    ([id, code, latin, family, de, en]) => {
      const row = foods.get(code);
      if (!row || !row[1].includes('roh') || !art[id]) throw new Error('Check quartet card ' + id);
      accessSync(new URL('assets/quartet/' + id + '.webp', root));
      const values = fields.map(index => {
        const value = row[4][index];
        if (!Number.isFinite(value)) throw new Error('Missing nutrient for ' + id);
        return Math.round(value * 100) / 100;
      });
      return { id, code, latin, family, de, en, values, ...art[id] };
    }
  );
  return { cards, units: fields.map(index => components[index].unit) };
}

const deck = loadDeck();

export function quartetFields(fields, edition, { ui }) {
  const cards = deck.cards.map(({ de, en, ...card }) => ({
    ...card, name: edition.lang === 'de' ? de : en
  }));
  const copy = { ...ui, cards, units: deck.units, explorer: edition.explorer };
  return {
    extras: '\n  <link rel="stylesheet" href="quartet.css">\n  <script defer src="quartet-model.js"></script>\n  <script defer src="quartet.js"></script>',
    quartetCopy: JSON.stringify(copy).replaceAll('<', '\\u003c')
  };
}
