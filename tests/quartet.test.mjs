import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import model from '../quartet-model.js';
import explorer from '../explorer-model.js';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const parse = path => JSON.parse(read(path).match(/id="quartet-copy">(.+?)<\/script>/)[1]);
const de = parse('15_gemuesequartett.html');
const en = parse('15_quartet.html');
const fruit = parse('15_obstquartett.html');
const englishFruit = parse('15_fruit_quartet.html');
const cards = de.cards;
const ids = cards.map(card => card.id);
const metrics = ['WATER', 'ENERCC', 'PROT625', 'FIBT', 'VITC', 'FOLFD', 'K', 'FE'];
const fruitMetrics = ['WATER', 'ENERCC', 'SUGAR', 'FIBT', 'VITC', 'FOLFD', 'K', 'VITE'];

test('both editions link to a complete, local deck with attributed illustrations', () => {
  assert.match(read('index.html'), /href="15_gemuesequartett.html"/);
  assert.match(read('en.html'), /href="15_quartet.html"/);
  assert.deepEqual(ids, [...'ABCDEFGH'].flatMap(letter => [1, 2, 3, 4].map(n => letter + n)));
  assert.equal(new Set(cards.map(card => card.code)).size, 32);
  assert.equal(new Set(cards.map(card => card.url)).size, 32);
  assert.deepEqual(Object.keys(de), Object.keys(en));
  for (const article of [de, en]) {
    assert.equal(typeof article.cardCount, 'string');
    assert.equal(article.nutrients.length, 8);
    assert.deepEqual(Object.keys(article.groups), [...'ABCDEFGH']);
    assert.equal(article.cards.length, 32);
    for (const [i, { name, ...item }] of article.cards.entries()) {
      const { name: original, ...expected } = cards[i];
      assert.deepEqual(item, expected);
      assert.ok(name && item.family && item.latin && item.work && item.credit && item.url.startsWith('https://'));
      assert.equal(read('assets/quartet/' + item.id + '.webp').slice(0, 4), 'RIFF');
    }
  }
});

test('both overview links and the language and edition menus lead to the right deck', () => {
  for (const [home, vegPath, fruitPath, translation] of [
    ['index.html', '15_gemuesequartett.html', '15_obstquartett.html', '15_fruit_quartet.html'],
    ['en.html', '15_quartet.html', '15_fruit_quartet.html', '15_obstquartett.html']
  ]) {
    for (const file of [home, vegPath, fruitPath]) {
      const html = read(file);
      for (const link of [vegPath, fruitPath]) assert.ok(html.includes('href="' + link + '"'));
      if (file !== home) assert.ok(html.includes('href="' + file + '" aria-current="page"'));
    }
    assert.ok(read(fruitPath).includes('href="' + translation + '" lang='));
  }
});

test('fruit · a distinct bilingual deck with 32 complete illustration records', () => {
  assert.deepEqual(fruit.cards.map(card => card.id), ids);
  assert.equal(new Set(fruit.cards.map(card => card.code)).size, 32);
  assert.equal(new Set(fruit.cards.map(card => card.url)).size, 32);
  assert.deepEqual(Object.keys(fruit.groups), [...'ABCDEFGH']);
  assert.deepEqual(Object.keys(fruit), Object.keys(englishFruit));
  assert.deepEqual(fruit.units, englishFruit.units);
  assert.equal(fruit.fan[2], 'C1');
  for (const [i, { name, ...item }] of fruit.cards.entries()) {
    const { name: translated, ...english } = englishFruit.cards[i];
    assert.deepEqual(english, item);
    assert.ok(name && translated && item.latin && item.family && item.work && item.credit);
    assert.ok(item.url.startsWith('https://commons.wikimedia.org/wiki/File:'));
    assert.ok(['Public domain', 'CC BY 4.0'].includes(item.license));
    const [x, y, w, h, fullWidth, fullHeight] = item.view;
    assert.ok(x >= 0 && y >= 0 && w > 0 && h > 0);
    assert.ok(x + w <= fullWidth && y + h <= fullHeight);
    const image = readFileSync(new URL('../assets/quartet/fruit/' + item.id + '.webp', import.meta.url));
    assert.equal(image.toString('ascii', 8, 12), 'WEBP');
  }
});

test('both decks match Lab 12, including every non-numeric result', async () => {
  const context = {};
  for (const block of ['catalog', 'bcde', 'fgh', 'kmnp', 'qrst', 'uvw', 'x', 'y']) {
    runInNewContext(read('data/bls/' + block + '.js'), context);
  }
  const db = await explorer.load(context.BLS4);
  assert.deepEqual(fruit.units, fruitMetrics.map(code => db.nutrients.get(code).unit));
  for (const { id, code, values } of fruit.cards) {
    const food = db.foods.get(code);
    assert.match(food.de, /roh/);
    const raw = fruitMetrics.map(key => food.values[db.nutrients.get(key).index]);
    assert.deepEqual(values, raw.map(n => Number.isFinite(n) ? Math.round(n * 100) / 100 : n), id);
  }
  const markers = fruit.cards.flatMap(card => card.values).filter(n => !Number.isFinite(n));
  assert.deepEqual(markers.sort(), [...Array(7).fill('-'), '<LOD']);
  assert.deepEqual(fruitMetrics.map((_, i) => fruit.cards.filter(c => model.ranks(c, fruit.cards)[i] === 1).map(c => c.id)),
    ['H4', 'F2', 'F2', 'E1', 'E1', 'E1', 'F2', 'E1'].map(id => [id]));
  assert.deepEqual(de.units, metrics.map(code => db.nutrients.get(code).unit));
  for (const { id, code, values } of cards) {
    const food = db.foods.get(code);
    assert.match(food.de, /roh/);
    const raw = metrics.map(key => explorer.amount(food, db.nutrients.get(key), 100));
    assert.deepEqual(values, raw.map(n => Math.round(n * 100) / 100), id);
  }
  assert.deepEqual(cards.find(card => card.id === 'D1').values, [97, 16, 1.06, 0.9, 8, 13, 181, 0.23]);
  assert.deepEqual(metrics.map((_, i) => cards.filter(c => model.ranks(c, cards)[i] === 1).map(c => c.id)),
    ['D1', 'F2', 'H4', 'H3', 'D3', 'B3', 'A2', 'A3'].map(id => [id]));
});

function seeded() {
  let seed = 15;
  return () => (seed = seed * 16807 % 2147483647) / 2147483647;
}

test('fruit · all 992 ordered pairs allow only shared measurements for either player', () => {
  const deck = fruit.cards;
  for (const card of deck) {
    const rank = model.ranks(card, deck);
    for (const other of deck) {
      if (card === other) continue;
      const rest = ids.filter(id => id !== card.id && id !== other.id);
      const game = model.trump([card.id, ...rest.slice(0, 15), other.id, ...rest.slice(15)]);
      const choices = model.available(game, deck);
      assert.ok(choices.length >= 5);
      for (const [i, value] of card.values.entries()) {
        assert.equal(rank[i] === null, !Number.isFinite(value));
        const valid = Number.isFinite(value) && Number.isFinite(other.values[i]);
        assert.equal(choices.includes(i), valid);
        if (!valid) {
          model.reveal(game, deck, i);
          assert.equal(game.result, null);
          assert.deepEqual(game.score, [0, 0]);
        }
      }
      const selected = model.bestField(card, deck, () => 0, choices);
      assert.ok(choices.includes(selected));
      assert.equal(rank[selected], Math.min(...choices.map(i => rank[i])));
    }
  }
});

test('fruit · 100 full matches score all 16 rounds even with missing values', () => {
  const random = seeded();
  for (let match = 0; match < 100; match++) {
    const game = model.trump(model.shuffle(ids, random));
    for (let round = 0; round < 16; round++) {
      const choices = model.available(game, fruit.cards);
      const field = game.turn ? game.field : choices[round % choices.length];
      assert.ok(choices.includes(field));
      model.reveal(game, fruit.cards, field);
      assert.equal(game.done, round === 15);
      model.advance(game, fruit.cards, random);
    }
    assert.equal(game.score[0] + game.score[1], 32);
  }
});

test('trumps · ties split the pair, repeat clicks cannot score twice, the chooser stays', () => {
  const deck = cards.map(card => ({ ...card, values: [17] }));
  const state = model.trump(ids);
  model.reveal(state, deck, -1);
  assert.equal(state.result, null);
  model.reveal(state, deck, 0);
  model.reveal(state, deck, 0);
  assert.deepEqual(state.score, [1, 1]);
  assert.equal(state.result.won, null);
  assert.equal(state.turn, 0);
  model.advance(state, deck);
  deck[17].values[0]++;
  model.reveal(state, deck, 0);
  assert.deepEqual(state.score, [1, 3]);
  model.advance(state, deck);
  model.reveal(state, deck, 1);
  assert.equal(state.result, null);
  model.reveal(state, deck, 0);
  assert.equal(state.turn, 1);
  assert.deepEqual(state.score, [2, 4]);
});

test('trumps · public ranks drive the computer and exactly 16 pairs score', () => {
  const random = seeded();
  for (let match = 0; match < 100; match++) {
    const deck = model.shuffle(ids, random);
    const game = model.trump(deck);
    const played = [];
    for (let round = 0; round < 16; round++) {
      if (game.turn) {
        const card = cards.find(card => card.id === game.hands[1][0]);
        const rank = model.ranks(card, cards);
        assert.equal(rank[game.field], Math.min(...rank));
      }
      model.reveal(game, cards, game.field ?? round % 8);
      played.push(...game.result.pair.map(card => card.id));
      assert.equal(game.done, round === 15);
      model.advance(game, cards, random);
    }
    assert.equal(game.score[0] + game.score[1], 32);
    assert.deepEqual(played.sort(), ids);
  }
});

test('classic · automatic sets, illegal requests, a transfer and a miss', () => {
  const game = model.classic(ids);
  assert.deepEqual(game.books, [['A'], ['C']]);
  assert.deepEqual(model.requests(game.hands[0]), ['B4']);
  const before = structuredClone(game);
  model.ask(game, 'G1');
  model.ask(game, 'B2');
  assert.deepEqual(game, before);
  model.ask(game, 'B4');
  assert.equal(game.turn, 0);
  assert.deepEqual(game.books[0], ['A', 'B']);
  assert.deepEqual(game.hands[0], ['H4']);
  model.ask(game, 'H2');
  assert.equal(game.turn, 1);
  assert.equal(game.last.draw, 'H3');
  assert.deepEqual(game.hands[0], ['H3', 'H4']);
});

test('classic · no lost cards, hidden draws stay unknown, all games finish', () => {
  const random = seeded();
  for (let match = 0; match < 500; match++) {
    const game = model.classic(model.shuffle(ids, random));
    for (let turn = 0; !game.done; turn++) {
      assert.ok(turn < 350);
      const legal = model.requests(game.hands[game.turn]);
      const request = game.turn ? model.computerRequest(game, random) : legal[Math.floor(random() * legal.length)];
      assert.ok(legal.includes(request));
      model.ask(game, request);
      const sets = game.books.flat().flatMap(key => ids.filter(id => id[0] === key));
      assert.deepEqual([...game.hands.flat(), ...game.stock, ...sets].sort(), ids);
      assert.ok([...game.known].every(id => game.hands[0].includes(id)));
      if (game.last.draw) assert.ok(!game.known.has(game.last.draw));
    }
    assert.equal(game.books.flat().length, 8);
    assert.equal(game.stock.length, 0);
  }
});
