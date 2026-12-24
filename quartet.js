// Lab 15 · Render both games and the collection from one local deck.
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const t = JSON.parse(byId('quartet-copy').textContent);
  const { cards, groups } = t;
  const ids = cards.map(card => card.id);
  const byCard = new Map(cards.map(card => [card.id, card]));
  const groupCards = letter => cards.filter(card => card.id[0] === letter);
  const number = new Intl.NumberFormat(document.documentElement.lang, { maximumFractionDigits: 2 });
  const value = (card, i) => number.format(card.values[i]) + ' ' + t.units[i];
  const label = id => id + ' · ' + byCard.get(id).name;
  const board = byId('board');
  const dialog = byId('detail');
  const rules = document.querySelector('[data-action="rules"]');
  let mode, game, current, filter = '';

  function action(key, text, primary = false) {
    return `<button type="button" class="q-button${primary ? ' primary' : ''}" data-action="${key}">${text}</button>`;
  }

  function illustration(card) {
    return `<span class="q-plate" data-plate="${card.id}"><img src="assets/quartet/${card.id}.webp" alt=""></span>`;
  }

  // Container units keep the lettering and plate in proportion at every size.
  function face(card, field = null, play = false) {
    const group = groups[card.id[0]];
    const size = Math.min(13.2, (card.id === 'D1' ? 79 : 162) / card.name.length);
    const rows = t.nutrients.map((name, i) => {
      const row = `<span>${name}</span><b>${value(card, i)}</b>`;
      return play ? `<button type="button" data-field="${i}">${row}</button>` :
        `<div${i === field ? ' class="selected"' : ''}>${row}</div>`;
    }).join('');
    return `<div class="q-card">
      <div class="q-band"><b>${card.id}</b><strong style="font-size:${Math.min(5.0, 84 / group.length)}cqi">${group}</strong><span>LAB 15</span></div>
      <div class="q-picture" data-id="${card.id}">
        <strong style="font-size:${size}cqi">${card.name}<span>.</span></strong>
        <i lang="la">${card.latin}</i>
        ${illustration(card)}<small>${card.credit}</small>
      </div>
      <div class="q-units"><b>${t.values}</b><span>${t.raw}</span></div>
      <div class="q-values">${rows}</div>
    </div>`;
  }

  function sample() {
    byId('fan').innerHTML = `<div class="fan-side" aria-hidden="true">${face(byCard.get('B4'))}</div>
      <div class="fan-side" aria-hidden="true">${face(byCard.get('D3'))}</div>
      <div class="fan-front">${face(byCard.get('D1'), 0)}
        <button type="button" data-card="D1" aria-label="${t.profile} · ${label('D1')}"></button>
      </div>`;
    byId('modes').hidden = false;
  }

  function showDialog(title, body) {
    byId('detail-title').textContent = title;
    byId('detail-body').innerHTML = body;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }

  function profile(id) {
    current = id;
    const card = byCard.get(id);
    const ranks = Quartet.ranks(card, cards);
    const best = Math.min(...ranks);
    const names = t.nutrients.filter((_, i) => ranks[i] === best).join(' · ');
    const url = t.explorer + location.search + '#scope=all&query=' + card.code + '&food=' + card.code;
    const browse = !game ? `<div class="q-switch">${action('prev', '← ' + t.previous)}
      ${action('next', t.next + ' →')}</div>` : '';
    showDialog(t.profile + ' · ' + label(id), `<div class="q-profile">${face(card)}
      <div>${browse}<dl>
        <dt>${t.family}</dt><dd lang="la">${card.family}</dd>
        <dt>${t.best}</dt><dd>${names} · ${t.rank.replace('{rank}', best)}</dd>
        <dt>${t.art}</dt><dd>${card.credit}<br><a href="${card.url}" target="_blank" rel="noopener">${card.work} ↗</a></dd>
        <dt>BLS 4.0 · ${card.code}</dt><dd><a href="${url}" data-local target="_blank" rel="noopener">${t.source} ↗</a></dd>
      </dl></div></div>`);
  }

  function stepCard(step) {
    const list = filter ? groupCards(filter).map(card => card.id) : ids;
    profile(list[(list.indexOf(current) + step + list.length) % list.length]);
  }

  function tile(card) {
    return `<button type="button" class="q-tile" data-card="${card.id}">
      <span class="q-tile-title"><b>${card.id}</b>${card.name}</span>${illustration(card)}</button>`;
  }

  function collection() {
    const keys = Object.keys(groups);
    const choices = ['', ...keys].map(key => `<option value="${key}"${key === filter ? ' selected' : ''}>
      ${key ? key + ' · ' + groups[key] : t.all}</option>`).join('');
    board.innerHTML = `<div class="q-filter"><p>${t.browse}</p>
      <select aria-label="${t.filter}" id="filter">${choices}</select></div>` +
      keys.filter(key => !filter || key === filter).map(key =>
        `<section class="q-shelf"><h2>${key} · ${groups[key]}</h2>
          <div class="q-grid">${groupCards(key).map(tile).join('')}</div></section>`).join('');
  }

  function scoreline(score, name, centre) {
    return `<div class="q-score">
      <span>${t.you}<strong>${score[0]}</strong></span>
      <span><b>${centre}</b><small>${name}</small></span>
      <span>${t.computer}<strong>${score[1]}</strong></span>
    </div>`;
  }

  function message(score, status, button) {
    const result = t.result[Quartet.winner(score) ?? 2];
    const text = game.done ? result : status;
    byId('announcement').textContent = text;
    return `<div class="q-message"><div><strong tabindex="-1" id="status">${text}</strong>
      ${game.done ? `<div>${status}</div>` : ''}</div>
      ${game.done ? action('again', t.again, true) : button}</div>`;
  }

  function trump() {
    const { hands, field, result, score, turn } = game;
    const [mine, theirs] = hands.map(hand => byCard.get(hand[0]));
    let status = t.play, button = '';
    if (result) {
      status = `${t.nutrients[field]} · ${value(mine, field)} / ${value(theirs, field)} · ${t.point[result.won ?? 2]}`;
      button = action('advance', t.turn + ' →', true);
    } else if (turn) {
      status = t.declared.replace('{field}', t.nutrients[field]);
      button = action('reveal', t.reveal, true);
    }
    const back = `<div class="q-back" role="img" aria-label="${t.hidden}">
      <img src="assets/nutrition-mark.svg" width="82" height="82" alt=""><b>LAB 15</b></div>`;
    const cardView = (card, owner, playable) => `<div class="q-player">
      <div class="q-owner">${owner}<button type="button" data-card="${card.id}">${t.profile} ↗</button></div>
      ${face(card, field, playable)}</div>`;
    board.innerHTML = scoreline(score, t.cardCount, t.round + ' ' + (17 - hands[0].length) + ' / 16') +
      message(score, status, button) +
      `<div class="q-duel">${cardView(mine, t.you, !result && !turn)}
        ${result ? cardView(theirs, t.computer, false) : `<div class="q-player covered">
          <div class="q-owner">${t.computer}</div>${back}</div>`}</div>`;
  }

  function classic() {
    const { books, hands, stock, turn, last, done } = game;
    const score = books.map(groups => groups.length);
    const request = turn ? t.response : t.ask;
    const button = turn ? action('computer', t.computerPlay + ' →', true) : '';
    const history = last ? (last.hit ? t.received : t.miss)[last.player]
      .replace('{card}', label(last.id)).replace('{draw}', last.draw ? label(last.draw) : '') : '';
    const lines = [...new Set(hands[0].map(id => id[0]))].map(key => {
      const row = groupCards(key).map(card => hands[0].includes(card.id) ? tile(card) :
        `<button type="button" class="q-missing" data-ask="${card.id}" ${turn ? 'disabled' : ''}>
          <span>${t.askFor}</span><b>${card.id}</b>${card.name}</button>`).join('');
      return `<section class="q-shelf"><h3>${key} · ${groups[key]}</h3><div class="q-grid">${row}</div></section>`;
    });
    const achieved = books.map((letters, player) => `<div><b>${t.book[player]}</b>
      <p>${letters.map(key => key + ' · ' + groups[key]).join(' / ') || t.empty}</p></div>`).join('');
    board.innerHTML = scoreline(score, t.books, t.stock + ' · ' + stock.length) +
      message(score, done ? history : request, button) +
      (history && !done ? `<p class="q-log">${history}</p>` : '') +
      `<div class="q-books">${achieved}</div>` +
      (done ? '' : `<div class="q-hand"><h2>${t.yourHand} · ${hands[0].length}</h2>
        <span>${t.computer} · ${hands[1].length}</span></div>${lines.join('')}`);
    if (!done && history) byId('announcement').textContent = history + ' ' + request;
  }

  function render() {
    if (mode === 'trump') trump();
    else if (mode === 'classic') classic();
    else if (mode === 'collection') collection();
    const target = byId('status') || byId('mode');
    target.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function start(next) {
    mode = next;
    game = null;
    filter = '';
    byId('lobby').hidden = !!mode;
    byId('table').hidden = !mode;
    if (!mode) {
      byId('announcement').textContent = '';
      board.replaceChildren();
      byId('main').focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    byId('mode').textContent = document.querySelector('[data-mode="' + mode + '"] b').textContent;
    rules.hidden = mode === 'collection';
    if (mode !== 'collection') game = Quartet[mode](Quartet.shuffle(ids));
    byId('table').dataset.mode = mode;
    render();
  }

  board.addEventListener('change', event => {
    if (event.target.id !== 'filter') return;
    filter = event.target.value;
    collection();
    byId('filter').focus();
  });

  dialog.addEventListener('keydown', event => {
    if (game) return;
    if (event.key === 'ArrowLeft') stepCard(-1);
    if (event.key === 'ArrowRight') stepCard(1);
  });

  byId('main').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const data = button.dataset;
    if (data.mode) return start(data.mode);
    if (data.card) return profile(data.card);
    switch (data.action) {
      case 'home': return start(null);
      case 'again': return start(mode);
      case 'rules': return showDialog(rules.textContent,
        `<ol>${t[mode + 'Rules'].map(rule => '<li>' + rule + '</li>').join('')}</ol>`);
      case 'close': return dialog.close();
      case 'prev': case 'next':
        stepCard(data.action === 'next' ? 1 : -1);
        dialog.querySelector('[data-action="' + data.action + '"]').focus({ preventScroll: true });
        return;
      case 'reveal': Quartet.reveal(game, cards, game.field); break;
      case 'advance': Quartet.advance(game, cards); break;
      case 'computer': Quartet.ask(game, Quartet.computerRequest(game)); break;
      default:
        if (data.ask) Quartet.ask(game, data.ask);
        else if (data.field) Quartet.reveal(game, cards, Number(data.field));
        else return;
    }
    render();
  });

  sample();
})();
