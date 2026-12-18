// Lab 12 · pure food, search and ranking operations, shared with the Node checks.
const FoodExplorer = (() => {
  'use strict';

  // An editorial starting set of everyday foods. The BLS codes identify exact preparations.
  const everyday = new Set(`
    B111000 B121000 C133000 C133032 C320032 C334032 C351032 C352000 C352032
    C660000 C660200 E111132 E401032 E500032 F110100 F130100 F301100 F302100
    F304100 F503100 F603100 F606100 G105100 G210132 G211100 G311132 G312100
    G312132 G332132 G470100 G480100 G490100 G520100 G541100 G542100 G543100
    G561100 G582100 G620100 G620132 G710132 G750432 G760132 G760432 G770432
    G780432 H110600 H120100 H130100 H170100 H210100 H310100 H410100 H420100
    H430100 H702132 H720902 H730032 H730132 H730902 H740132 H742132 H742902
    H750132 H770132 H841100 H841400 H844000 H861000 H861100 K110100 K110132
    K110162 K120134 K701100 M111300 M141300 M304600 M402600 M713100 N110000
    N410100 Q120000 Q180000 Q630000 T410052 V416172
  `.trim().split(/\s+/));

  const mainGroups = {
    B: 'bread', C: 'grain', D: 'baking', E: 'eggsPasta', F: 'fruit', G: 'veg',
    H: 'otherPlants', K: 'potatoes', M: 'dairy', N: 'drinks', P: 'alcohol',
    Q: 'oils', R: 'seasoning', S: 'sweet', T: 'fish', U: 'meat', V: 'meat',
    W: 'processed', X: 'dishes', Y: 'dishes'
  };

  function foodGroup(code) {
    if (/^(G7|H7)/.test(code)) return 'pulses';
    if (/^H[1-4]/.test(code)) return 'seeds';
    if (/^H86/.test(code)) return 'soy';
    return mainGroups[code[0]];
  }

  function normalize(value) {
    return value.toLowerCase().replaceAll('ß', 'ss').normalize('NFD')
      .replace(/\p{M}/gu, '').replace(/[^\p{L}\d]+/gu, ' ').trim();
  }

  // Search both editions, joined words and regional terms. Keep official labels intact.
  const aliases = [
    ['kartoffel', 'erdapfel erdaepfel erdapfeln kartoffeln potatoes'],
    ['tomate', 'paradeiser tomaten tomatoes'], ['quark', 'topfen'], ['blumenkohl', 'karfiol'],
    ['broccoli', 'brokkoli'], ['rosenkohl', 'kohlsprossen'], ['bohne grun', 'fisolen'],
    ['sahne', 'obers'], ['aubergine', 'melanzani'], ['rote bete', 'rote rüben'],
    ['teigwaren', 'nudeln pasta'], ['gurke', 'salatgurke'], ['sojadrink', 'sojamilch soy milk'],
    ['haferdrink', 'hafermilch'], ['linse', 'linsen lentils'], ['erbse', 'erbsen'],
    ['kichererbse', 'kichererbsen chickpeas'], ['kidneybohne', 'kidneybohnen'],
    ['bohne', 'bohnen beans'], ['mandel', 'mandeln almonds'], ['karotte', 'karotten mohren carrots'],
    ['walnuss', 'walnusse walnuts'], ['apfel', 'aepfel apples'], ['banane', 'bananen bananas'],
    ['paprika', 'paprikaschote'], ['kurbiskern', 'kurbiskerne pumpkin seeds'], ['gekocht', 'cooked boiled'],
    ['huhnerei', 'eier eggs'], ['erdbeere', 'erdbeeren strawberries'], ['hafer flocken', 'oats'],
    ['sojabohne', 'soybeans'], ['champignon', 'champignons mushrooms']
  ];

  function makeFood([code, de, en, note, values, sources]) {
    const name = normalize(de);
    const synonyms = aliases.filter(([word]) => name.includes(word)).map(([, list]) => list);
    const search = normalize([code, de, en, ...synonyms].join(' '));
    return { code, de, en, note, values, sources, group: foodGroup(code),
      search: search + ' ' + name.replaceAll(' ', '') + ' ' + normalize(en).replaceAll(' ', '') };
  }

  async function unpack(base64) {
    const bytes = Uint8Array.from(atob(base64), char => char.charCodeAt(0));
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return JSON.parse(await new Response(stream).text());
  }

  async function load({ catalog, blocks }) {
    const { components, sources } = await unpack(catalog);
    const foods = new Map();
    for (const block of blocks) {
      for (const row of await unpack(block)) foods.set(row[0], makeFood(row));
    }
    const nutrients = new Map(components.map((entry, index) => [entry.code, { ...entry, index }]));
    if (foods.size !== 7140 || nutrients.size !== 138) throw new Error('Incomplete BLS 4.0');
    return { foods, nutrients, sources, energy: nutrients.get('ENERCC').index };
  }

  function matches(food, scope, words) {
    if (scope === 'everyday' && !everyday.has(food.code)) return false;
    if (scope === 'cooked') {
      if (food.group !== 'pulses' || !food.de.includes('gekocht')) return false;
    } else if (scope !== 'everyday' && scope !== 'all' && food.group !== scope) return false;
    return words.every(word => food.search.includes(word));
  }

  function searchCounts(db, query) {
    const words = normalize(query).split(' ');
    let total = 0, basics = 0;
    for (const food of db.foods.values()) {
      if (!matches(food, 'all', words)) continue;
      total++;
      if (everyday.has(food.code)) basics++;
    }
    return { total, basics };
  }

  function grams(food, basis, portions, energy) {
    if (basis === 'portion') return portions.get(food.code) ?? 100;
    if (basis === 'kcal') return food.values[energy] > 0 ? 10000 / food.values[energy] : null;
    return 100;
  }

  function amount(food, component, mass) {
    if (mass === null) return null;
    const value = food.values[component.index];
    if (typeof value !== 'number' || mass === 100) return value;
    return value * (mass / 100);
  }

  function rank(db, state, lang) {
    const words = normalize(state.query).split(' ');
    const component = db.nutrients.get(state.nutrient);
    const ranked = [], unranked = [];
    let maximum = 0;
    for (const food of db.foods.values()) {
      if (!matches(food, state.scope, words)) continue;
      const mass = grams(food, state.basis, state.portions, db.energy);
      const value = amount(food, component, mass);
      const row = { food, value, mass };
      if (typeof value === 'number') {
        maximum = Math.max(maximum, value);
        ranked.push(row);
      } else {
        unranked.push(row);
      }
    }
    const collator = new Intl.Collator(lang, { numeric: true });
    const byName = (a, b) => collator.compare(a.food[lang], b.food[lang]);
    const sign = state.order === 'asc' ? 1 : -1;
    // Remove floating point noise from ratios (e.g. comparing kcal per 100 kcal).
    const key = value => Number(value.toPrecision(13));
    for (const item of ranked) item.key = key(item.value);
    ranked.sort((a, b) => sign * (a.key - b.key) || byName(a, b));
    ranked.forEach((row, i) => {
      row.position = row.key === ranked[i - 1]?.key ? ranked[i - 1].position : i + 1;
    });
    return { rows: ranked.concat(unranked.sort(byName)), maximum, count: ranked.length };
  }

  return { load, everyday, normalize, searchCounts, rank, grams, amount };
})();

if (typeof module !== 'undefined') module.exports = FoodExplorer;
