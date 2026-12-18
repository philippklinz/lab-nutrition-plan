// Lab 12 · no remote requests, storage or account. The fragment travels with the language link.
(() => {
  'use strict';

  const { load, everyday, searchCounts, rank, grams, amount } = FoodExplorer;
  const $ = id => document.getElementById(id);
  const lang = document.documentElement.lang;
  const t = JSON.parse($('copy').textContent);
  const compact = matchMedia('(max-width: 56rem)');
  const pageSize = 12;
  const number = new Intl.NumberFormat(lang, { maximumFractionDigits: 2 });
  const small = new Intl.NumberFormat(lang, { maximumSignificantDigits: 3 });
  const exact = new Intl.NumberFormat(lang, { maximumSignificantDigits: 15 });
  const fmt = value => (value > 0 && value < 0.1 ? small : number).format(value);
  const defaults = () => ({
    scope: 'everyday', query: '', nutrient: 'PROT625', basis: 'mass', order: 'desc',
    selected: '', page: 0, picks: [], portions: new Map()
  });
  const fields = ['scope', 'query', 'nutrient', 'basis'];
  const groups = new Map();
  let db, results, state, autoScope;

  const name = item => item[lang];
  const label = item => t.short[item.code] || name(item);
  const selected = () => db.nutrients.get(state.nutrient);
  const weight = food => grams(food, state.basis, state.portions, db.energy);
  const unit = food => weight(food) === null ? t.zeroEnergy : fmt(weight(food)) + ' g';
  const measure = food => state.basis === 'kcal' && weight(food) !== null
    ? '100 kcal · ' + unit(food) : unit(food);

  function el(tag, className = '', text = '') {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== '') node.textContent = text;
    return node;
  }

  function button(text, className, action, code) {
    const node = el('button', className, text);
    node.type = 'button';
    node.dataset.action = action;
    node.dataset.code = code;
    return node;
  }

  function fillMenus() {
    const scope = $('scope');
    scope.add(new Option(t.everyday + ' · ' + everyday.size, 'everyday'));
    scope.add(new Option(t.all + ' · ' + number.format(db.foods.size), 'all'));
    scope.add(new Option(t.cooked, 'cooked'));
    const categories = el('optgroup');
    categories.label = t.categories;
    const alphabetical = (a, b) => a[1].localeCompare(b[1], lang);
    for (const [key, title] of Object.entries(t.group).sort(alphabetical)) {
      categories.append(new Option(title, key));
    }
    scope.append(categories);
    for (const item of db.nutrients.values()) {
      const group = item.group[lang === 'de' ? 0 : 1];
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push(item);
    }
    const frequent = Object.keys(t.short).map(key => db.nutrients.get(key));
    for (const [group, items] of [[t.frequent, frequent], ...groups]) {
      const options = el('optgroup');
      options.label = group;
      for (const item of items) {
        if (group !== t.frequent && t.short[item.code]) continue;
        options.append(new Option(label(item), item.code));
      }
      if (options.childElementCount) $('nutrient').append(options);
    }
  }

  function restore() {
    const params = new URLSearchParams(location.hash.slice(1));
    state = defaults();
    for (const key of fields) {
      const value = params.get(key);
      if (value && (key === 'query' || [...$(key).options].some(opt => opt.value === value))) {
        state[key] = value.slice(0, 100);
      }
      $(key).value = state[key];
    }
    if (params.get('order') === 'asc') state.order = 'asc';
    state.page = Math.max(0, parseInt(params.get('page'), 10) || 0);
    state.selected = params.get('food') || '';
    const picks = (params.get('compare') || '').split(',').filter(code => db.foods.has(code));
    state.picks = [...new Set(picks)].slice(0, 3);
    for (const entry of (params.get('g') || '').split(',')) {
      const [code, size] = entry.split(':');
      if (db.foods.has(code) && validSize(+size)) state.portions.set(code, +size);
    }
    autoScope = false;
    refresh({ keepAnchor: ['#method', '#sources'].includes(location.hash) });
  }

  function save() {
    const params = new URLSearchParams();
    const base = defaults();
    for (const key of [...fields, 'order', 'page']) {
      if (state[key] !== base[key]) params.set(key, state[key]);
    }
    if (state.selected && state.selected !== results.rows[state.page * pageSize]?.food.code) {
      params.set('food', state.selected);
    }
    if (state.picks.length) params.set('compare', state.picks.join(','));
    if (state.portions.size) params.set('g', [...state.portions].map(pair => pair.join(':')).join(','));
    const url = new URL(location.href);
    url.hash = params.toString();
    try { history.replaceState(null, '', url); } catch { /* Local previews may restrict history. */ }
    for (const link of document.querySelectorAll('.language a')) link.hash = url.hash;
  }

  const symbols = {
    '-': ['—', t.missing], TR: ['TR', t.trace], '<LOD': ['<LOD', t.lod],
    '<LOQ': ['<LOQ', t.loq], '<LOD or <LOQ': ['<LOD/LOQ?', t.limit]
  };

  function valueText(value, item, raw = false) {
    if (typeof value !== 'number') return symbols[value]?.[0] || '—';
    return (raw ? exact.format(value) : fmt(value)) + ' ' + item.unit;
  }

  function reading(food, item, mass) {
    const value = amount(food, item, mass);
    const node = el('span', 'value', valueText(value, item));
    node.dataset.food = food.code;
    node.dataset.component = item.code;
    if (typeof value !== 'number') {
      node.title = mass === null ? t.zeroEnergy : symbols[value]?.[1] || t.missing;
      node.append(el('span', 'mo-sr-only', ' ' + node.title));
    }
    return node;
  }

  function toggleFood(food, icon = false) {
    const picked = state.picks.includes(food.code);
    const title = picked ? t.remove : t.add;
    const node = button(icon ? (picked ? '−' : '+') : title,
      icon ? 'pick' : 'mo-btn pick-text', 'pick', food.code);
    node.disabled = !picked && state.picks.length === 3;
    node.title = node.disabled ? t.full : title;
    node.setAttribute('aria-label', node.title + ' · ' + name(food));
    node.setAttribute('aria-pressed', String(picked));
    return node;
  }

  function showPicks() {
    $('shelf').hidden = !state.picks.length;
    $('picks').replaceChildren(...state.picks.map(code => {
      const title = name(db.foods.get(code));
      const node = button('', 'chip', 'pick', code);
      node.append(el('span', '', title), '×');
      node.setAttribute('aria-label', t.remove + ' · ' + title);
      node.title = title;
      return node;
    }));
    $('compare').disabled = state.picks.length < 2;
    $('compare').textContent = state.picks.length === 1 ? t.one : t.compare + ' (' + state.picks.length + ')';
  }

  function showRows() {
    const { rows, count, maximum } = results;
    const total = Math.ceil(rows.length / pageSize);
    const first = state.page * pageSize;
    $('results-title').textContent = label(selected());
    $('count').textContent = number.format(rows.length) + ' ' + t.hits +
      (rows.length === count ? '' : ' · ' + number.format(rows.length - count) + ' ' + t.unranked);
    const totalMatches = state.query && state.scope !== 'all' ? searchCounts(db, state.query).total : 0;
    $('more').hidden = !rows.length || totalMatches <= rows.length;
    $('more').textContent = t.more.replace('{n}', number.format(totalMatches));
    $('order').textContent = t[state.order];
    $('order').title = t.sort;
    $('rows').replaceChildren();
    for (const row of rows.slice(first, first + pageSize)) {
      const { food, mass, position, value } = row;
      const outer = el('div', 'food-row');
      const open = button('', 'open-food', 'open', food.code);
      if (food.code === state.selected) open.setAttribute('aria-current', 'true');
      const index = el('span', 'position', position || '–');
      index.prepend(el('span', 'mo-sr-only', t.rank + ' '));
      const text = el('span', 'food-name', name(food));
      const subline = state.basis === 'mass' ? t.group[food.group] : unit(food);
      text.append(el('small', '', subline));
      const result = reading(food, selected(), mass);
      if (position && maximum > 0) {
        const bar = el('span', 'bar');
        bar.style.setProperty('--share', 100 * value / maximum + '%');
        result.append(bar);
      }
      open.append(index, text, result);
      outer.append(open, toggleFood(food, true));
      $('rows').append(outer);
    }
    $('empty').hidden = !!rows.length;
    $('expand').hidden = state.scope === 'all';
    $('page').parentElement.hidden = total < 2;
    $('page').textContent = (state.page + 1) + ' ' + t.of + ' ' + total;
    $('previous').disabled = !state.page;
    $('next').disabled = state.page + 1 >= total;
  }

  function source(food, item) {
    const [origin, reference] = db.sources[food.sources[item.index]];
    const node = el('div', 'source');
    const raw = food.values[item.index];
    const meaning = typeof raw === 'number' ? '' : ' · ' + (symbols[raw]?.[1] || t.missing);
    const method = origin && origin !== '-' ? t.origins[origin] || origin : t.none;
    node.append(el('p', '', item.code + ' · ' + name(item)),
      el('strong', '', t.raw + ' · ' + valueText(raw, item, true) + meaning),
      el('p', '', t.origin + ' · ' + method));
    if (reference && reference !== '-') {
      for (const ref of reference.split('#')) node.append(el('p', '', ref));
    }
    return node;
  }

  function lesson(item) {
    const chapters = {
      ENERCJ: '03/units', ENERCC: '03/food', WATER: '10/balance', FIBT: '09/definition',
      PROT625: '06/nitrogen', FAT: '05/fat', CHO: '04/basics', SUGAR: '04/labels',
      STARCH: '04/polymers', LACS: '04/lactose', FASAT: '05/saturation',
      FAPUN3: '05/omega', FAPUN6: '05/omega', AAE9: '06/essential',
      FE: '08/haem', CA: '08/calcium', MG: '08/magnesium', ZN: '08/zinc',
      ID: '08/iodine', CU: '08/copper', NA: '10/ions', K: '10/ions',
      VITB12: '07/cobalamin', VITC: '07/ascorbate', VITD: '07/calciferol', FOL: '07/folate'
    };
    const subjects = {
      'Fettlösliche Vitamine': '07/families', 'Wasserlösliche Vitamine': '07/families',
      'Elemente': '08/elements', 'Fettsäuren': '05/acid', 'Aminosäuren': '06/amino',
      'Ballaststoffe': '09/fibre', 'Kohlenhydrate (ohne Ballaststoffe)': '04/sugars'
    };
    const [lab, chapter] = (chapters[item.code] || subjects[item.group[0]] || '11/portion').split('/');
    const link = el('a', 'lesson', t.explain + ' · ' + lab + ' / ' + t.links[lab] + ' →');
    link.href = t.pages[lab] + '#' + chapter;
    link.dataset.local = '';
    if (location.search) link.search = location.search;
    return link;
  }

  const validSize = value => Number.isInteger(value) && value >= 1 && value <= 10000;
  function sizeControl(food) {
    const wrapper = el('label', 'serving', t.portionLabel);
    const field = el('input', 'mo-input');
    field.type = 'number';
    field.inputMode = 'numeric';
    field.min = '1';
    field.max = '10000';
    field.required = true;
    field.value = weight(food);
    field.dataset.portion = food.code;
    field.setAttribute('aria-label', t.portionLabel + ' · ' + name(food));
    wrapper.append(field);
    return wrapper;
  }

  function composition(food) {
    const chart = el('div', 'composition');
    const mass = weight(food);
    if (mass === null) return chart;
    const caption = el('div', 'chart-caption');
    caption.append(el('span', '', t.composition), reading(food, db.nutrients.get('ENERCC'), mass));
    chart.append(caption);
    for (const code of ['WATER', 'CHO', 'PROT625', 'FAT', 'FIBT']) {
      const item = db.nutrients.get(code);
      const share = food.values[item.index];
      const row = el('div', 'macro');
      const bar = el('span', 'bar');
      bar.style.setProperty('--share', (typeof share === 'number' ? Math.min(100, share) : 0) + '%');
      if (code === state.nutrient) row.classList.add('highlight');
      row.append(el('span', '', label(item)), bar, reading(food, item, mass));
      chart.append(row);
    }
    chart.append(el('small', '', t.byMass));
    return chart;
  }

  function showProfile() {
    const target = $('profile');
    const food = db.foods.get(state.selected);
    $('inspector').hidden = !food;
    const title = $('food-title');
    if (!food) {
      title.textContent = '';
      return target.replaceChildren(title);
    }
    const item = selected();
    const mass = weight(food);
    const top = el('div', 'profile-top');
    top.dataset.theme = 'dark';
    const meta = el('div', 'profile-meta');
    meta.append(el('span', 'label', 'BLS · ' + food.code), toggleFood(food));
    title.textContent = name(food);
    top.append(meta, title);
    if (state.basis === 'portion') top.append(sizeControl(food));
    else top.append(el('p', 'weight', measure(food)));
    const main = el('details', 'main-reading');
    const summary = el('summary');
    summary.append(el('span', '', label(item)), reading(food, item, mass));
    main.append(summary, source(food, item));
    top.append(main, composition(food));
    const body = el('div', 'profile-body');
    if (food.note) body.append(el('p', '', t.note + ' · ' + food.note));
    body.append(lesson(item), el('h3', '', t.breakdown), el('p', '', t.detail));
    for (const [title, items] of groups) {
      const section = el('details', 'group');
      section.append(el('summary', '', title));
      for (const candidate of items) {
        const detail = el('details', 'reading');
        const line = el('summary');
        line.append(el('span', '', name(candidate)), reading(food, candidate, mass));
        detail.append(line);
        detail.addEventListener('toggle', () => {
          detail.append(source(food, candidate));
        }, { once: true });
        section.append(detail);
      }
      body.append(section);
    }
    target.replaceChildren(top, body);
  }

  function showComparison() {
    const foods = state.picks.map(code => db.foods.get(code));
    const matrix = $('matrix');
    const select = $('basis').cloneNode(true);
    select.id = 'comparison-basis';
    select.value = state.basis;
    select.setAttribute('aria-label', $('basis').labels[0].firstChild.textContent.trim());
    select.addEventListener('change', () => {
      $('basis').value = state.basis = select.value;
      refresh();
      $('comparison-basis').focus();
    });
    const head = el('div', 'matrix-head');
    const columns = el('div', 'matrix-columns');
    for (const food of foods) {
      const column = el('div', 'matrix-food');
      column.append(el('small', '', food.code), el('strong', '', name(food)),
        state.basis === 'portion' ? sizeControl(food) : el('span', '', measure(food)));
      columns.append(column);
    }
    head.append(select, columns);
    matrix.style.setProperty('--foods', foods.length);
    matrix.replaceChildren(head);
    function row(item) {
      const line = el('div', 'matrix-row');
      line.append(el('strong', '', label(item)));
      const values = el('div', 'matrix-columns');
      for (const food of foods) {
        const value = reading(food, item, weight(food));
        value.prepend(el('span', 'mo-sr-only', name(food) + ' · '));
        values.append(value);
      }
      line.append(values);
      return line;
    }
    const featured = new Set([state.nutrient, ...Object.keys(t.short)]);
    for (const code of featured) matrix.append(row(db.nutrients.get(code)));
    for (const [title, items] of groups) {
      const more = items.filter(item => !featured.has(item.code));
      if (!more.length) continue;
      const section = el('details', 'group');
      section.append(el('summary', '', title), ...more.map(row));
      matrix.append(section);
    }
  }

  function refresh({ keepAnchor = false } = {}) {
    results = rank(db, state, lang);
    const pages = Math.ceil(results.rows.length / pageSize);
    state.page = Math.min(state.page, Math.max(0, pages - 1));
    if (!results.rows.some(row => row.food.code === state.selected)) {
      state.selected = results.rows[state.page * pageSize]?.food.code || '';
    }
    $('hint').hidden = state.basis === 'mass';
    $('hint').textContent = t[state.basis + 'Hint'] || '';
    showRows();
    showProfile();
    showPicks();
    if ($('comparison').open) showComparison();
    if (!keepAnchor) save();
  }

  function changePage(step) {
    state.page += step;
    state.selected = results.rows[state.page * pageSize].food.code;
    showRows();
    showProfile();
    save();
    $('results-title').focus({ preventScroll: true });
    $('list').scrollIntoView();
  }

  function openFood(code, opener) {
    state.selected = code;
    $('rows').querySelector('[aria-current]')?.removeAttribute('aria-current');
    opener.setAttribute('aria-current', 'true');
    showProfile();
    save();
    if (compact.matches) {
      $('detail').append($('profile'));
      $('detail').showModal();
      $('detail').scrollTop = 0;
    } else {
      const rect = $('profile').getBoundingClientRect();
      if (rect.top < 0 || rect.top > innerHeight * 0.6) $('profile').scrollIntoView();
    }
  }

  function pick(code, opener) {
    if (state.picks.includes(code)) state.picks = state.picks.filter(id => id !== code);
    else if (state.picks.length < 3) state.picks.push(code);
    const inShelf = opener.classList.contains('chip');
    showPicks();
    for (const old of document.querySelectorAll('.pick, .pick-text')) {
      const replacement = toggleFood(db.foods.get(old.dataset.code), old.classList.contains('pick'));
      old.replaceWith(replacement);
      if (old === opener) replacement.focus({ preventScroll: true });
    }
    if (inShelf) ($('picks').firstElementChild || $('query')).focus();
    save();
  }

  function resizePortion(input) {
    const code = input.dataset.portion;
    if (!validSize(input.valueAsNumber)) return;
    if (input.valueAsNumber === 100) state.portions.delete(code);
    else state.portions.set(code, input.valueAsNumber);
    // Update only this food's readings. Preserve focus, text selection and open sources.
    const food = db.foods.get(code);
    results = rank(db, state, lang);
    showRows();
    for (const control of document.querySelectorAll('[data-portion]')) {
      if (control !== input && control.dataset.portion === code) control.value = weight(food);
    }
    for (const node of document.querySelectorAll('#profile .value, #matrix .value')) {
      if (node.dataset.food !== code) continue;
      const item = db.nutrients.get(node.dataset.component);
      const updated = reading(food, item, weight(food));
      if (node.closest('#matrix')) updated.prepend(el('span', 'mo-sr-only', name(food) + ' · '));
      node.replaceWith(updated);
    }
    save();
  }

  function bind() {
    for (const key of fields) {
      $(key).addEventListener(key === 'query' ? 'input' : 'change', () => {
        state[key] = $(key).value;
        // Keep basic ingredients ahead of composite dishes without disturbing the rank order.
        if (key === 'query' && (state.scope === 'everyday' || autoScope)) {
          autoScope = !!state.query && searchCounts(db, state.query).basics === 0;
          $('scope').value = state.scope = autoScope ? 'all' : 'everyday';
        }
        if (key === 'scope') autoScope = false;
        if (key === 'query' || key === 'scope') state.selected = '';
        state.page = 0;
        refresh();
      });
    }
    $('reset').addEventListener('click', () => {
      state = defaults();
      autoScope = false;
      for (const key of fields) $(key).value = state[key];
      refresh();
      $('query').focus();
    });
    function searchAll() {
      $('scope').value = 'all';
      $('scope').dispatchEvent(new Event('change'));
      $('query').focus();
    }
    $('expand').addEventListener('click', searchAll);
    $('more').addEventListener('click', searchAll);
    $('order').addEventListener('click', () => {
      state.order = state.order === 'desc' ? 'asc' : 'desc';
      state.selected = '';
      state.page = 0;
      refresh();
    });
    $('main').addEventListener('click', event => {
      const opener = event.target.closest('button');
      if (!opener) return;
      const { action, code } = opener.dataset;
      if (action === 'pick') pick(code, opener);
      if (action === 'open') openFood(code, opener);
      if (opener.hasAttribute('data-close')) opener.closest('dialog').close();
    });
    $('main').addEventListener('input', event => {
      if (event.target.dataset.portion) resizePortion(event.target);
    });
    $('main').addEventListener('change', event => {
      const field = event.target;
      const code = field.dataset.portion;
      if (code && !validSize(field.valueAsNumber)) {
        field.reportValidity();
        field.value = weight(db.foods.get(code));
      }
    });
    $('previous').addEventListener('click', () => changePage(-1));
    $('next').addEventListener('click', () => changePage(1));
    $('compare').addEventListener('click', () => {
      showComparison();
      $('comparison').showModal();
      $('comparison').scrollTop = 0;
    });
    $('detail').addEventListener('close', () => $('inspector').append($('profile')));
    compact.addEventListener('change', () => {
      if (!compact.matches) $('detail').close();
    });
    window.addEventListener('hashchange', () => {
      if (location.hash === '#main') return;
      for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
      restore();
    });
  }

  async function start() {
    $('status').hidden = false;
    try {
      db = await load(globalThis.BLS4);
      fillMenus();
      restore();
      bind();
      $('workspace').hidden = false;
      $('status').hidden = true;
      if (['#method', '#sources'].includes(location.hash)) $(location.hash.slice(1)).scrollIntoView();
    } catch (error) {
      console.error(error);
      $('status').textContent = t.error;
    }
  }

  start();
})();
