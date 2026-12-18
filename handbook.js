// Lab 14. The HTML is the reference book and the source of the search index.
(() => {
  'use strict';

  const { normalize, index, query, score, matches } = HandbookSearch;
  const $ = id => document.getElementById(id);
  const search = $('search');
  const initial = $('initial');
  const results = $('results');
  const entries = $('entries');
  const tabs = [...document.querySelectorAll('.book-filters button')];
  const mobile = matchMedia('(max-width: 52rem)');
  const number = new Intl.NumberFormat(document.documentElement.lang, { maximumSignificantDigits: 9 });
  const catalog = new Map();
  const examples = ['term-folic-acid', 'formula-folate-equivalents', 'unit-mass', 'table-vitamins'];
  let section = 'all';
  let active;
  let terms = [];

  for (const article of entries.querySelectorAll('article')) {
    const { id } = article;
    const title = article.querySelector('h3').textContent;
    const aliases = article.querySelector('.aliases')?.textContent.split(' · ') || [];
    for (const option of article.querySelectorAll('select[name="from"] option')) aliases.push(option.value);
    const kind = article.dataset.section;
    const link = document.createElement('a');
    link.tabIndex = -1;
    link.href = '#' + id;
    link.textContent = title;
    const label = document.createElement('small');
    label.textContent = $(kind).textContent;
    link.prepend(label);
    const body = [...article.querySelectorAll('.entry-body p, th, td, label span, .lesson-links b, .lesson-links span')]
      .map(node => node.textContent).join(' ');
    const letter = normalize(title)[0]?.toUpperCase() || '#';
    catalog.set(id, { id, article, link, kind, letter, aliases, record: index(title, aliases, body) });
    article.hidden = true;
  }
  for (const letter of [...new Set([...catalog.values()].map(item => item.letter))].sort()) {
    initial.add(new Option(letter, letter));
  }

  function filterTable(article, reduced = true) {
    const button = article.querySelector('.row-toggle');
    if (!button) return;
    const rows = [...article.querySelectorAll('tbody tr')];
    const found = rows.filter(row => {
      const text = normalize([...row.cells].map(cell => cell.textContent).join(' '));
      return terms.some(words => matches(text, words));
    });
    button.hidden = found.length === 0 || found.length === rows.length;
    button.textContent = reduced ? entries.dataset.rows : entries.dataset.matches;
    button.setAttribute('aria-expanded', String(!reduced));
    for (const row of rows) {
      row.classList.toggle('match', found.includes(row));
      row.hidden = !button.hidden && reduced && !found.includes(row);
    }
  }

  function select(item, focus = false) {
    if (active) {
      active.article.hidden = true;
      active.link.tabIndex = -1;
      active.link.removeAttribute('aria-current');
    }
    active = item;
    if (!item) return;
    item.article.hidden = false;
    item.link.tabIndex = 0;
    item.link.setAttribute('aria-current', 'true');
    filterTable(item.article);
    const row = item.link.getBoundingClientRect();
    const box = results.getBoundingClientRect();
    if (row.top < box.top || row.bottom > box.bottom) results.scrollTop += row.top - box.top;
    if (focus) {
      item.article.focus({ preventScroll: true });
      const top = item.article.getBoundingClientRect().top;
      if (mobile.matches || top < box.top - 1 || top > innerHeight - 100) item.article.scrollIntoView();
    }
  }

  function filter(requested) {
    terms = query(search.value);
    const literal = search.value.trim();
    const counts = { all: 0 };
    const hits = [];
    for (const item of catalog.values()) {
      if (initial.value && item.letter !== initial.value) continue;
      let rank = score(item.record, terms);
      if (!Number.isFinite(rank)) continue;
      counts.all++;
      counts[item.kind] = (counts[item.kind] || 0) + 1;
      if (section !== 'all' && item.kind !== section) continue;
      // Respect the distinction between e.g. mg (milligrams) and Mg (magnesium).
      if (rank === 1 && item.aliases.includes(literal)) rank = .5;
      if (section === 'all' && !terms.length && !initial.value) {
        const featured = examples.indexOf(item.id);
        if (featured >= 0) rank = featured - examples.length;
      }
      hits.push({ item, rank });
    }
    for (const button of tabs) {
      const name = button.dataset.section;
      button.setAttribute('aria-pressed', String(section === name));
      button.querySelector('span').textContent = counts[name] || 0;
    }
    hits.sort((a, b) => a.rank - b.rank || (a.rank > 0 && a.rank <= 1
      ? a.item.record.name.length - b.item.record.name.length : 0));
    results.replaceChildren(...hits.map(hit => hit.item.link));
    results.scrollTop = 0;
    $('count').textContent = hits.length;
    $('empty').hidden = hits.length > 0;
    $('widen').hidden = section === 'all' && !initial.value;
    entries.hidden = !hits.length;
    select(hits.find(hit => hit.item.id === requested)?.item || hits[0]?.item);
  }

  // Text stays in the fragment, never in a request to the static host.
  function remember() {
    const params = new URLSearchParams();
    if (search.value) params.set('q', search.value);
    if (initial.value) params.set('letter', initial.value);
    if (section !== 'all') params.set('section', section);
    const url = new URL(location.href);
    url.hash = params.toString();
    try { history.replaceState(null, '', url); } catch { /* Local previews may restrict history. */ }
  }

  function restore() {
    const hash = location.hash.slice(1);
    if (hash === 'main') return;
    const params = new URLSearchParams(hash);
    const directory = params.get('section') || hash;
    section = tabs.some(tab => tab.dataset.section === directory) ? directory : 'all';
    initial.value = params.get('letter') || '';
    search.value = (params.get('q') || '').slice(0, search.maxLength);
    filter(hash);
    const target = active;
    if (target && (catalog.has(hash) || (search.value && mobile.matches))) {
      // Measure after the responsive index and the local fonts have settled.
      document.fonts.ready.then(() => requestAnimationFrame(() => requestAnimationFrame(() => {
        if (target === active) target.article.scrollIntoView({ block: 'start', behavior: 'instant' });
      })));
    }
  }

  function reset(keepQuery) {
    section = 'all';
    initial.value = '';
    if (!keepQuery) search.value = '';
    filter();
    remember();
    search.focus();
  }

  search.addEventListener('input', () => {
    initial.value = '';
    filter();
    remember();
  });
  search.addEventListener('keydown', event => {
    if (event.key === 'Enter' && active) select(active, true);
    if (event.key === 'ArrowDown' && active) {
      event.preventDefault();
      active.link.focus();
    }
  });
  initial.addEventListener('change', () => { filter(); remember(); });
  $('clear').addEventListener('click', () => reset(false));
  $('widen').addEventListener('click', () => reset(true));
  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      section = tab.dataset.section;
      initial.value = '';
      filter();
      remember();
    });
  }

  results.addEventListener('keydown', event => {
    const link = event.target.closest('a');
    if (!link || !['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next = {
      ArrowUp: link.previousElementSibling || search, ArrowDown: link.nextElementSibling,
      Home: results.firstElementChild, End: results.lastElementChild
    };
    next[event.key]?.focus();
  });

  // Preserve the filtered list when selecting a hit. Following a related
  // entry outside the results starts a fresh, directly addressable view.
  $('main').addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.classList.contains('back-search')) {
      event.preventDefault();
      search.focus();
      $('finder').scrollIntoView();
      return;
    }
    const item = catalog.get(link.hash.slice(1));
    if (!item) return;
    event.preventDefault();
    if (link.hash !== location.hash) {
      try { history.pushState(null, '', link.hash); } catch { location.hash = link.hash; }
    }
    if (!item.link.isConnected) restore();
    select(item, mobile.matches || !results.contains(link) || event.detail === 0);
  });
  window.addEventListener('hashchange', restore);

  function compute(form) {
    const { id } = form.closest('article');
    const data = form.elements;
    const output = form.querySelector('output');
    let answer, unit;
    if (id.startsWith('unit-')) {
      unit = data.to.value;
      answer = HandbookUnits.convert(id.slice(5), data.value.valueAsNumber, data.from.value, unit);
    } else {
      const code = id.slice(8);
      const model = HandbookModel.models[code];
      unit = model.unit;
      const values = Object.fromEntries(model.inputs.map(input => [input.id, data.namedItem(input.id).valueAsNumber]));
      answer = HandbookModel.calculate(code, values);
    }
    for (const input of form.querySelectorAll('input')) {
      input.setAttribute('aria-invalid', String(!input.validity.valid));
    }
    output.classList.toggle('error', answer === null);
    output.value = answer === null ? entries.dataset.invalid : (number.format(answer) + ' ' + unit).trim();
  }

  for (const form of entries.querySelectorAll('.calculator')) {
    form.hidden = false;
    form.addEventListener('submit', event => event.preventDefault());
    form.addEventListener('input', () => compute(form));
    form.addEventListener('reset', () => queueMicrotask(() => compute(form)));
    form.querySelector('.swap')?.addEventListener('click', () => {
      const { from, to } = form.elements;
      [from.value, to.value] = [to.value, from.value];
      compute(form);
    });
  }
  for (const button of entries.querySelectorAll('.row-toggle')) {
    button.addEventListener('click', () => filterTable(active.article, button.getAttribute('aria-expanded') === 'true'));
  }

  $('main').classList.add('interactive');
  $('finder').hidden = document.querySelector('.book-index').hidden = false;
  restore();
  if (!active && location.hash === '#main') filter();
})();
