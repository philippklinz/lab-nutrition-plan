// Lab 15 · Game rules. Hands contain card IDs. Player 0 is the human.
const Quartet = (() => {
  'use strict';

  function shuffle(items, random = Math.random) {
    const deck = items.slice();
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
  }

  const pick = (items, random) => items[Math.floor(random() * items.length)];
  const winner = ([a, b]) => a === b ? null : a > b ? 0 : 1;

  // Rank against the public collection, never the other player's hand.
  function ranks(card, cards) {
    return card.values.map((value, i) => Number.isFinite(value)
      ? 1 + cards.filter(other => Number.isFinite(other.values[i]) && other.values[i] > value).length
      : null);
  }

  // Only the availability of the two measurements matters here. An unreported
  // value or a result below detection must never participate as a zero.
  function available(game, cards) {
    const [left, right] = game.hands.map(hand => cards.find(card => card.id === hand[0]));
    const shared = left.values.flatMap((value, index) =>
      Number.isFinite(value) && Number.isFinite(right.values[index]) ? [index] : []);
    if (!left.growth) return shared;
    // Keep a choice of at least two fields, even for herbs without food data.
    const nutrients = shared.filter(i => i < left.growth.offset);
    return nutrients.length >= 2 ? nutrients : shared.filter(i => i >= left.growth.offset);
  }

  function bestField(card, cards, random = Math.random, fields = card.values.map((_, i) => i)) {
    const order = ranks(card, cards);
    const valid = fields.filter(i => order[i] !== null);
    const best = Math.min(...valid.map(i => order[i]));
    return pick(valid.filter(i => order[i] === best), random);
  }

  function trump(deck) {
    return { hands: [deck.slice(0, 16), deck.slice(16)], score: [0, 0],
      turn: 0, field: null, result: null, done: false };
  }

  function reveal(game, cards, field) {
    if (game.done || game.result || (game.turn === 1 && field !== game.field)) return;
    if (!available(game, cards).includes(field)) return;
    const pair = game.hands.map(hand => cards.find(card => card.id === hand[0]));
    const won = winner(pair.map(card => card.values[field]));
    if (won === null) {
      game.score[0]++;
      game.score[1]++;
    } else {
      game.score[won] += 2;
      game.turn = won;
    }
    game.field = field;
    game.result = { pair, won };
    game.done = game.hands[0].length === 1;
  }

  function advance(game, cards, random = Math.random) {
    if (game.done || !game.result) return;
    for (const hand of game.hands) hand.shift();
    game.result = null;
    const computer = cards.find(card => card.id === game.hands[1][0]);
    game.field = game.turn ? bestField(computer, cards, random, available(game, cards)) : null;
  }

  function classic(deck) {
    const game = { hands: [deck.slice(0, 7), deck.slice(7, 14)], stock: deck.slice(14),
      books: [[], []], known: new Set(), turn: 0, last: null, done: false };
    settle(game);
    return game;
  }

  // Set aside complete quartets after the deal and after every transfer.
  function settle(game) {
    for (const [player, hand] of game.hands.entries()) {
      const letters = new Set(hand.map(id => id[0]));
      for (const letter of letters) {
        const group = hand.filter(id => id[0] === letter);
        if (group.length !== 4) continue;
        game.books[player].push(letter);
        game.hands[player] = game.hands[player].filter(id => id[0] !== letter);
        for (const id of group) game.known.delete(id);
      }
    }
    for (const hand of game.hands) {
      if (!hand.length && game.stock.length) hand.push(game.stock.pop());
      hand.sort();
    }
    game.done = game.books[0].length + game.books[1].length === 8;
  }

  function requests(hand) {
    return [...new Set(hand.map(id => id[0]))].flatMap(letter =>
      [1, 2, 3, 4].map(number => letter + number).filter(id => !hand.includes(id)));
  }

  function computerRequest(game, random = Math.random) {
    const possible = requests(game.hands[1]);
    const known = possible.filter(id => game.known.has(id));
    return pick(known.length ? known : possible, random);
  }

  function ask(game, id) {
    const player = game.turn;
    const hand = game.hands[player];
    if (game.done || !requests(hand).includes(id)) return;
    const other = game.hands[1 - player];
    const index = other.indexOf(id);
    const hit = index !== -1;
    let draw = null;
    if (hit) {
      hand.push(other.splice(index, 1)[0]);
      // Only a public transfer reveals a specific card to the computer.
      if (player === 0) game.known.add(id);
      else game.known.delete(id);
    } else {
      draw = game.stock.pop();
      hand.push(draw);
      game.turn = 1 - player;
    }
    game.last = { player, id, hit, draw };
    settle(game);
  }

  return { shuffle, winner, ranks, available, bestField, trump, reveal, advance,
    classic, requests, computerRequest, ask };
})();

if (typeof module !== 'undefined') module.exports = Quartet;
