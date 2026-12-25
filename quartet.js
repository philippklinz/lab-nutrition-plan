// Lab 15 · Render both games and the collection from one local deck.
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const t = JSON.parse(byId('quartet-copy').textContent);
  const { cards, groups } = t;
  const fields = t.nutrients.concat(t.plantFields || []);
  const ids = cards.map(card => card.id);
  const byCard = new Map(cards.map(card => [card.id, card]));
  const groupCards = letter => cards.filter(card => card.id[0] === letter);
  const number = new Intl.NumberFormat(document.documentElement.lang, { maximumFractionDigits: 2 });
  function value(card, i) {
    const raw = card.values[i];
    if (raw === '-') return `<abbr title="${t.missing}">–</abbr>`;
    if (raw === '<LOD') return `<abbr title="${t.detection}">&lt; ${t.lod}</abbr>`;
    return number.format(raw) + (t.units[i] ? ' ' + t.units[i] : '');
  }
  const label = id => id + ' · ' + byCard.get(id).name;
  const board = byId('board');
  const dialog = byId('detail');
  const rules = document.querySelector('[data-action="rules"]');
  let mode, game, current, filter = '';

  function action(key, text, primary = false) {
    return `<button type="button" class="q-button${primary ? ' primary' : ''}" data-action="${key}">${text}</button>`;
  }

  function illustration(card) {
    const key = t.folder + card.id;
    const image = `<img src="assets/quartet/${key}.webp" alt="">`;
    let plate = image;
    if (card.view) {
      // The window isolates the specimen from the margins of the scanned page.
      const [x, y, width, height, fullWidth, fullHeight] = card.view;
      plate = `<span class="q-window" style="--ratio:${width / height};--full:${100 * fullWidth / width}%;--x:${-100 * x / width}%;--y:${-100 * y / height}%">${image}</span>`;
    }
    return `<span class="q-plate" data-plate="${key}">${plate}</span>`;
  }

  // Container units keep the lettering and plate in proportion at every size.
  function plantFace(card) {
    return card.growth && card.values.slice(0, card.growth.offset).filter(Number.isFinite).length < 2;
  }

  function face(card, field = null, available = null, botanical = plantFace(card)) {
    const group = groups[card.id[0]];
    const featured = card.id === t.fan[2];
    const coverSize = card.growth ? 99 : 79;
    const size = Math.min(13.2, (featured ? coverSize : 162) / card.name.length);
    const labels = botanical ? t.plantFields : t.nutrients;
    const rows = labels.map((name, index) => {
      const i = botanical ? card.growth.offset + index : index;
      const row = `<span>${name}</span><b>${value(card, i)}</b>`;
      if (!available) return `<div${i === field ? ' class="selected"' : ''}>${row}</div>`;
      const disabled = available.includes(i) ? '' : ` disabled title="${t.blocked}"`;
      return `<button type="button" data-field="${i}"${disabled}>${row}</button>`;
    }).join('');
    return `<div class="q-card${botanical ? ' q-botanical' : ''}">
      <div class="q-band"><b>${card.id}</b><strong style="font-size:${Math.min(5.0, 84 / group.length)}cqi">${group}</strong><span>LAB 15</span></div>
      <div class="q-picture" data-id="${t.folder + card.id}">
        <strong style="font-size:${size}cqi">${card.name}<span>.</span></strong>
        <i lang="la">${card.latin}</i>
        ${illustration(card)}<small>${card.credit}</small>
      </div>
      <div class="q-units"><b>${botanical ? t.plantTitle : t.values}</b><span>${botanical ? t.plantLabel : t.raw}</span></div>
      <div class="q-values">${rows}</div>
    </div>`;
  }

  function sample() {
    const [left, right, cover] = t.fan;
    byId('fan').innerHTML = `<div class="fan-side" aria-hidden="true">${face(byCard.get(left))}</div>
      <div class="fan-side" aria-hidden="true">${face(byCard.get(right))}</div>
      <div class="fan-front">${face(byCard.get(cover), t.highlight)}
        <button type="button" data-card="${cover}" aria-label="${t.profile} · ${label(cover)}"></button>
      </div>`;
    byId('modes').hidden = false;
  }

  function showDialog(title, body) {
    byId('detail-title').textContent = title;
    byId('detail-body').innerHTML = body;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }

  function attribution(card) {
    if (!card.license) return '';
    const license = card.license === 'CC BY 4.0'
      ? '<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0 ↗</a>'
      : t.publicDomain;
    const note = t.artNotes?.[card.id];
    return `<br><small>${t.openLicense} · ${license} · ${t.changes}${note ? '<br>' + note : ''}</small>`;
  }

  function dataSources(card) {
    const link = ({ url, source }) => `<a href="${url}" target="_blank" rel="noopener">${source} ↗</a>`;
    let food;
    if (card.code) {
      const url = t.explorer + location.search + '#scope=all&query=' + card.code + '&food=' + card.code;
      food = `<dt>BLS 4.0 · ${card.code}</dt><dd><a href="${url}" data-local target="_blank" rel="noopener">${t.source} ↗</a></dd>`;
    } else {
      // A single reported nutrient still belongs in the profile.
      const numbers = plantFace(card) ? t.nutrients.flatMap((name, i) =>
        Number.isFinite(card.values[i]) ? [name + ' · ' + value(card, i) + '<br>'] : []).join('') : '';
      food = `<dt>${t.values} · ${t.raw}</dt><dd>${numbers}${card.nutrition ? link(card.nutrition) : t.noData}</dd>`;
    }
    if (!card.growth) return food;
    const sizes = plantFace(card) ? '' : t.plantFields.map((name, i) =>
      name + ' · ' + value(card, card.growth.offset + i) + '<br>').join('');
    return `<dt>${t.plantTitle}</dt><dd>${sizes}${link(card.growth)}<br><small>${t.sizeNote}</small></dd>` + food;
  }

  function profile(id) {
    current = id;
    const card = byCard.get(id);
    const ranks = Quartet.ranks(card, cards);
    const first = plantFace(card) ? card.growth.offset : 0;
    const best = Math.min(...ranks.slice(first).filter(Number.isFinite));
    const notes = [];
    if (!plantFace(card) && card.values.includes('-')) notes.push('– · ' + t.missing);
    if (card.values.includes('<LOD')) notes.push('&lt; ' + t.lod + ' · ' + t.detection);
    const places = fields.flatMap((name, i) => {
      if (i < first || ranks[i] !== best) return [];
      const count = cards.filter(item => Number.isFinite(item.values[i])).length;
      const rank = (count === cards.length ? t.rank : t.pool).replace('{rank}', best).replace('{count}', count);
      return [name + ' · ' + rank];
    });
    const browse = !game ? `<div class="q-switch">${action('prev', '← ' + t.previous)}
      ${action('next', t.next + ' →')}</div>` : '';
    showDialog(t.profile + ' · ' + label(id), `<div class="q-profile">${face(card)}
      <div>${browse}${notes.length ? `<small>${notes.join('<br>')}</small>` : ''}<dl>
        <dt>${t.family}</dt><dd lang="la">${card.family}</dd>
        <dt>${t.best}</dt><dd>${places.join('<br>')}</dd>
        <dt>${t.art}</dt><dd>${card.credit}<br><a href="${card.url}" target="_blank" rel="noopener">${card.work} ↗</a>${attribution(card)}</dd>
        ${dataSources(card)}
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
    const available = Quartet.available(game, cards);
    const botanical = available[0] >= t.nutrients.length;
    let status = botanical ? t.plantPlay : available.length === t.nutrients.length ? t.play : t.limited;
    let button = '';
    if (result) {
      status = `${fields[field]} · ${value(mine, field)} / ${value(theirs, field)} · ${t.point[result.won ?? 2]}`;
      button = action('advance', t.turn + ' →', true);
    } else if (turn) {
      status = (botanical ? t.plantTurn : t.declared).replace('{field}', fields[field]);
      button = action('reveal', t.reveal, true);
    }
    const back = `<div class="q-back" role="img" aria-label="${t.hidden}">
      <img src="assets/nutrition-mark.svg" width="82" height="82" alt=""><b>LAB 15</b></div>`;
    const cardView = (card, owner, playable) => `<div class="q-player">
      <div class="q-owner">${owner}<button type="button" data-card="${card.id}">${t.profile} ↗</button></div>
      ${face(card, field, playable ? available : null, botanical)}</div>`;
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
