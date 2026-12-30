/* global TeaModel */
(() => {
  'use strict';

  const { ui, plants, compounds, sources, basics, series, observations } =
    JSON.parse(document.getElementById('tea-data').textContent);
  const lang = document.documentElement.lang;
  const view = document.getElementById('tea-view');
  const tabs = document.querySelector('.tea-tabs');
  const byId = list => Object.fromEntries(list.map(item => [item.id, item]));
  const plant = byId(plants);
  const compound = byId(compounds);
  const alphabetical = (a, b) => a.name.localeCompare(b.name, lang);
  const named = list => Object.fromEntries(list.map(item => [item.id, item.name]));
  const plantNames = named(plants.sort(alphabetical));
  compounds.sort(alphabetical);
  const format = value => value.toLocaleString(lang, { maximumSignificantDigits: 5 });
  const clean = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const normalize = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ß', 'ss');
  const number = n => String(n).padStart(2, '0');
  const displayFormula = value => value.replace(/\d+/g, '<sub>$&</sub>');
  const members = p => compounds.filter(c => c.plants.includes(p.id));
  const link = (path, title) => `<a href="#${path}">${clean(title)}</a>`;
  const collection = (page, list) => `<div class="tea-links">${list.map(item =>
    link(page + '/' + item.id, item.name)).join('')}</div>`;
  const block = (title, body) => `<section class="tea-block"><h3>${title}</h3>${body}</section>`;
  const note = text => `<p class="tea-note">${clean(text)}</p>`;
  const options = (values, active) => Object.entries(values).map(([id, title]) =>
    `<option value="${id}"${id === active ? ' selected' : ''}>${clean(title)}</option>`).join('');
  const select = (name, title, values, active) => `<label>${title}
    <select name="${name}" class="mo-select">${options(values, active)}</select></label>`;
  const search = hint => `<label class="tea-search">${ui.search}
    <input type="search" class="mo-input" name="query" placeholder="${hint}"></label>`;
  const reset = `<button type="button" class="mo-btn" data-reset>${ui.reset}</button>`;
  const matched = (text, query) => normalize(query).trim().split(/\s+/).every(word => normalize(text).includes(word));
  const tags = e => `<div class="tea-tags"><b>${ui.forms[e.form]}</b><span>${ui.evidence[e.evidence]}</span></div>`;
  const effect = (e, showSystems) => `<div class="tea-effect">${tags(e)}
    <h4>${clean(e.title)}</h4><p>${clean(e.detail)} ${refs(e)}</p>
    ${showSystems ? e.systems.map(id => link('systems/' + id, ui.systems[id])).join(' · ') : ''}</div>`;

  // Numbers are stable across languages. Reverse links are derived from the same
  // records as the inline citations, including individual preparation types.
  const citations = Object.entries(sources).map(([id, source], index) =>
    ({ ...source, id, n: index + 1, uses: new Map() }));
  const citation = byId(citations);
  function cite(item, path, title) {
    for (const id of item.sources) citation[id].uses.set(path, title);
  }
  for (const p of plants) {
    cite(p, 'plants/' + p.id, p.name);
    for (const e of p.effects) cite(e, 'plants/' + p.id, p.name);
  }
  for (const c of compounds) cite(c, 'compounds/' + c.id, c.name);
  for (const b of basics) cite(b, 'basics/' + b.id, b.title);
  for (const s of series) cite(s, 'preparation/' + s.plant, ui.observed + ' · ' + plant[s.plant].name);
  for (const group of Object.values(observations)) {
    for (const obs of Object.values(group)) cite(obs, 'preparation', ui.experiment);
  }
  function refs(record) {
    return record.sources.map(id => {
      const { n, title } = citation[id];
      return `<a class="tea-ref" href="#sources/${id}" aria-label="${ui.source} ${n}" title="${clean(title)}">[${n}]</a>`;
    }).join(' ');
  }

  function illustration(p) {
    return `<figure class="tea-plate">
      <a href="${p.image}"><img src="${p.image}" alt="${clean(p.latin)}"></a>
      <figcaption><a href="${clean(p.url)}" title="${clean(p.work)} · ${p.license}">${clean(p.credit)} ↗</a>
      ${p.id === 'fennel' ? '<br>' + ui.species : ''}</figcaption></figure>`;
  }

  function plantProfile(p, effects) {
    return `<article class="tea-profile">
      <div class="tea-sheet">
        ${illustration(p)}
        <div class="tea-specimen" data-theme="dark">
          <div class="label">${p.family}</div><h2>${clean(p.name)}</h2>
          <p class="tea-latin">${clean(p.latin)}</p>
          <dl><dt>${ui.part}</dt><dd>${clean(p.part)}</dd>
          <dt>${ui.origin}</dt><dd>${clean(p.origin)}</dd>
          <dt>${ui.constituents}</dt><dd>${clean(p.constituents)}</dd></dl>
          ${collection('compounds', members(p))}
        </div>
      </div>
      <div class="tea-byline"><div>${ui.tabs.sources} ${refs(p)}</div>
        <div>${link('preparation/' + p.id, ui.tabs.preparation + ' →')} ${link('compare/' + p.id, ui.compareAction + ' →')}</div></div>
      ${block(ui.effects, note(ui.evidenceNote) + effects.map(e => effect(e, true)).join(''))}
      ${block(ui.prep, `<p>${clean(p.preparation)} ${refs(p)}</p>` + note(ui.prepNote))}
      ${block(ui.safety, `<p>${clean(p.safety)}</p><h4>${ui.interactions}</h4>
        <p>${clean(p.interactions)} ${refs(p)}</p>`)}
    </article>`;
  }

  function compoundProfile(c) {
    return `<article class="tea-profile">
      <div class="tea-sheet">
        <figure class="tea-plate molecule"><img src="assets/tea/compounds/${c.id}.svg" alt="${ui.structure} · ${clean(c.name)}"></figure>
        <div class="tea-specimen" data-theme="dark">
          <div class="label">${ui.tabs.compounds}</div><h2>${clean(c.name)}</h2>
          <dl><dt>${ui.formula}</dt><dd>${displayFormula(c.formula)}</dd>
          <dt>${ui.molarMass}</dt><dd>${format(c.mass)} g/mol</dd>
          <dt>${ui.occurrence}</dt><dd>${collection('plants', c.plants.map(id => plant[id]))}</dd></dl>
        </div>
      </div>
      <div class="tea-byline"><div>${ui.tabs.sources} ${refs(c)}</div></div>
      ${note(ui.compoundNote)}
      ${['properties', 'mechanism', 'metabolism'].map(key =>
        block(ui[key], `<p>${clean(c[key])}</p>` + (key === 'properties' ? note(ui.partition) : ''))).join('')}
    </article>`;
  }

  function filterOptions(values, key) {
    const used = new Set(plants.flatMap(p => p.effects.map(e => e[key])));
    return { '': ui.all, ...Object.fromEntries(Object.entries(values).filter(([id]) => used.has(id))) };
  }

  // The three filters have to match one finding, not three unrelated studies.
  function findings(p, filters) {
    const identity = [p.name, p.latin, p.family, p.part, p.constituents, ...members(p).map(c => c.name)];
    return p.effects.filter(e => (!filters.system || e.systems.includes(filters.system)) &&
      (!filters.form || filters.form === e.form) && (!filters.evidence || filters.evidence === e.evidence) &&
      matched([...identity, e.title, e.detail].join(' '), filters.query));
  }

  function directory(page, preferred) {
    const isPlant = page === 'plants';
    const list = isPlant ? plants : compounds;
    const caption = isPlant ? ui.plantIndex : ui.compoundIndex;
    const filters = isPlant ? select('system', ui.system, { '': ui.all, ...ui.systems }) +
      select('form', ui.form, filterOptions(ui.forms, 'form')) +
      select('evidence', ui.level, filterOptions(ui.evidence, 'evidence')) : '';
    view.innerHTML = `<button type="button" class="mo-btn tea-filter-toggle" aria-expanded="false" aria-controls="tea-search">${ui.filter}</button>
      <div id="tea-search" class="tea-filters">${search(isPlant ? ui.plantSearch : ui.compoundSearch)}${filters}${reset}</div>
      <div class="tea-columns"><div class="tea-directory"></div><div class="tea-detail"></div></div>`;
    const controls = view.querySelector('.tea-filters');
    const toggle = view.querySelector('.tea-filter-toggle');
    toggle.onclick = () => toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
    const index = view.querySelector('.tea-directory');
    const profile = view.querySelector('.tea-detail');
    let active = preferred;
    function update(id = active) {
      const criteria = Object.fromEntries([...controls.querySelectorAll('[name]')].map(el => [el.name, el.value]));
      const results = list.filter(item => {
        if (!isPlant) return matched([item.name, item.formula, ...item.plants.map(key => plant[key].name)].join(' '), criteria.query);
        return findings(item, criteria).length;
      });
      const selected = results.find(item => item.id === id) || results[0];
      active = selected?.id;
      index.innerHTML = `<div class="tea-count" role="status">${caption}<b>${results.length} / ${list.length}</b></div>` +
        (selected ? `<label class="tea-pick"><span class="mo-sr-only">${ui.selected}</span>
          <select class="mo-select">${options(named(results), active)}</select></label>
          <nav aria-label="${caption}">${results.map(item =>
            `<a href="#${page}/${item.id}"${item === selected ? ' aria-current="true"' : ''}>
              ${isPlant ? `<img src="${item.image}" alt="">` : ''}
              <span><b>${clean(item.name)}</b>${isPlant ? `<i>${clean(item.latin)}</i>` : displayFormula(item.formula)}</span></a>`
          ).join('')}</nav>` : '');
      profile.innerHTML = !selected ? `<p role="status">${ui.none}</p>` :
        isPlant ? plantProfile(selected, findings(selected, criteria)) : compoundProfile(selected);
    }
    function clear() {
      for (const field of controls.querySelectorAll('[name]')) field.value = '';
      update(preferred);
    }
    controls.addEventListener('input', () => {
      update();
      rememberSelection();
    });
    function rememberSelection() {
      const path = '#' + page + (active ? '/' + active : '');
      if (location.hash === path) return;
      try {
        history.replaceState(null, '', path);
        for (const a of document.querySelectorAll('.language a')) a.hash = path;
      } catch {
        // A local file preview may restrict history updates.
      }
    }
    controls.querySelector('[data-reset]').onclick = () => {
      clear();
      rememberSelection();
    };
    index.onchange = event => { location.hash = page + '/' + event.target.value; };
    update();
    return update;
  }

  function fundamentals(id) {
    const current = basics.find(b => b.id === id) || basics[0];
    const index = basics.indexOf(current);
    const next = basics[index + 1];
    view.innerHTML = `<div class="tea-columns">
      <nav class="tea-toc" aria-label="${ui.tabs.basics}">${basics.map((b, i) =>
        `<a href="#basics/${b.id}"${b === current ? ' aria-current="true"' : ''}>
          <span>${number(i + 1)}</span>${clean(b.title)}</a>`).join('')}</nav>
      <article class="tea-article">
        <p class="label">${ui.tabs.basics} / ${number(index + 1)}</p>
        <h2>${clean(current.title)}</h2>
        ${current.paragraphs.map(p => `<p>${clean(p)}</p>`).join('')}
        <div class="tea-byline"><div>${ui.tabs.sources} ${refs(current)}</div></div>
        <p>${next ? link('basics/' + next.id, next.title + ' →') : link('plants', ui.plantIndex + ' →')}</p>
      </article></div>`;
  }

  function anatomy(id) {
    const current = Object.hasOwn(ui.systems, id) ? id : 'digestive';
    const filter = name => view.querySelector(`.tea-map [name="${name}"]`)?.value || '';
    const list = plants.flatMap(p => p.effects.filter(e => e.systems.includes(current)).map(e => ({ p, e })));
    view.innerHTML = `<div class="tea-map">
      <div><div class="tea-atlas" data-theme="dark">
        <div class="tea-body"></div>
        <nav class="tea-toc" aria-label="${ui.map}">${Object.entries(ui.systems).map(([key, title]) =>
          `<a href="#systems/${key}"${key === current ? ' aria-current="true"' : ''}>${title}</a>`).join('')}</nav></div>
        ${note(ui.mapHint)}
      </div>
      <div><h2>${ui.systems[current]}</h2>
        <div class="tea-filters">${select('form', ui.form, filterOptions(ui.forms, 'form'), filter('form'))}
          ${select('evidence', ui.level, filterOptions(ui.evidence, 'evidence'), filter('evidence'))}</div>
        <div class="tea-findings"></div></div></div>`;
    const diagram = document.getElementById('tea-anatomy').content.cloneNode(true);
    diagram.querySelector('svg').setAttribute('aria-label', ui.map);
    for (const a of diagram.querySelectorAll('a')) {
      const system = a.getAttribute('href').split('/')[1];
      a.setAttribute('aria-label', ui.systems[system]);
      if (system === current) a.setAttribute('aria-current', 'true');
    }
    view.querySelector('.tea-body').append(diagram);
    function update() {
      const form = filter('form');
      const evidence = filter('evidence');
      const hits = list.filter(({ e }) => (!form || e.form === form) && (!evidence || e.evidence === evidence));
      view.querySelector('.tea-findings').innerHTML = `<div class="tea-count" role="status">${ui.effects}<b>${hits.length}</b></div>` +
        (hits.map(({ p, e }) => `<article class="tea-finding">
          <h3>${link('plants/' + p.id, p.name)}</h3>${effect(e, false)}
          <div class="tea-occurrence">${ui.listed} ${collection('compounds', members(p))}</div></article>`).join('') || note(ui.emptySystem));
    }
    view.querySelector('.tea-filters').onchange = update;
    update();
  }

  function measurements(p) {
    const studies = series.filter(s => s.plant === p.id);
    if (!studies.length) {
      const available = [...new Set(series.map(s => plant[s.plant]))];
      return block(ui.observed, note(ui.noData) + collection('preparation', available));
    }
    return block(ui.observed, note(ui.measuredNote) + studies.map(s => {
      const max = Math.max(...s.measurements.map(m => m.value));
      return `<article class="tea-study">
        <div><h4>${clean(s.analyte)} · ${clean(s.unit)}</h4><dl>${s.measurements.map(m =>
          `<div><dt>${clean(m.label)}</dt><dd><span style="width:${100 * m.value / max}%"></span></dd>
            <dd>${format(m.value)}</dd></div>`).join('')}</dl></div>
        <div><h4>${ui.protocol}</h4><p>${clean(s.protocol)}</p><p>${clean(s.note)} ${refs(s)}</p></div></article>`;
    }).join(''));
  }

  const settings = { ...TeaModel.defaults };
  function experiment(id) {
    if (Object.hasOwn(plant, id)) settings.plant = id;
    const p = plant[settings.plant];
    function numeric(name) {
      const { min, max, step } = TeaModel.limits[name];
      return `<label>${ui[name]}<input class="mo-input" name="${name}" type="number" inputmode="decimal"
        min="${min}" max="${max}" step="${step}" value="${settings[name]}" required>
        <small>${format(min)} – ${format(max)}</small></label>`;
    }
    view.innerHTML = `<h2>${ui.experiment}</h2><div class="tea-experiment">
      <div class="tea-fields">
        ${select('plant', ui.plant, plantNames, p.id)}
        ${select('state', ui.state, ui.states, settings.state)}
        ${select('cut', ui.cut, ui.cuts, settings.cut)}
        ${['mass', 'water', 'temperature', 'time'].map(numeric).join('')}
        ${reset}
      </div>
      <div>
        <div class="tea-output" data-theme="dark">
          <h3>${ui.ratio}</h3><output aria-live="polite"></output>${note(ui.ratioNote)}
          <div class="tea-warning" role="status"></div>
        </div>
        <div class="tea-monograph">
          <h3>${link('plants/' + p.id, p.name)} · ${ui.prep}</h3>
          <p>${clean(p.preparation)} ${refs(p)}</p>${note(ui.prepNote)}
          <p>${link('plants/' + p.id, ui.safety + ' →')}</p>
        </div>
      </div></div>
      <div class="tea-conditions"></div>${measurements(p)}`;
    const fields = view.querySelector('.tea-fields');
    function update() {
      const values = { ...settings };
      for (const el of fields.querySelectorAll('[name]')) {
        values[el.name] = el.type === 'number' ? el.valueAsNumber : el.value;
        el.setAttribute('aria-invalid', String(!el.validity.valid));
        if (el.validity.valid) settings[el.name] = values[el.name];
      }
      const result = TeaModel.calculate(values);
      view.querySelector('output').innerHTML = result ?
        `<span><b>${format(result.gramsPer100ml)}</b> g / 100 ml</span>
        <span><b>${format(result.gramsPerLitre)}</b> g / l</span>` : ui.invalid;
      const conditions = [
        [ui.states[values.state], observations.state[values.state]],
        [ui.cuts[values.cut], observations.cut[values.cut]],
        [format(values.temperature) + ' °C', observations.temperature[values.temperature === 100 ? 'boiling' : 'lower']],
        [format(values.time) + ' min', observations.time.general]
      ];
      view.querySelector('.tea-conditions').innerHTML = result ? block(ui.variables,
        `<div class="tea-variables">${conditions.map(([title, item]) =>
          `<div><h4>${title}</h4><p>${clean(item.text)} ${refs(item)}</p></div>`).join('')}</div>`) : '';
      const warning = observations.temperature.boiling;
      view.querySelector('.tea-warning').innerHTML = result && (result.temperature < 100 || result.minutes < 5) ?
        `<b>${ui.precaution}</b> ${clean(warning.text)} ${refs(warning)}` : '';
    }
    fields.oninput = event => {
      if (event.target.name === 'plant') location.hash = 'preparation/' + event.target.value;
      else update();
    };
    fields.querySelector('[data-reset]').onclick = () => {
      Object.assign(settings, TeaModel.defaults, { plant: p.id });
      experiment(p.id);
    };
    update();
  }

  function comparison(ids) {
    const choices = [...new Set([...ids, 'peppermint', 'chamomile'].filter(id => Object.hasOwn(plant, id)))];
    const selected = choices.slice(0, ids.length > 2 ? 3 : 2).map(id => plant[id]);
    const used = selected.map(p => p.id);
    const picker = i => {
      const candidates = plants.filter(p => !used.includes(p.id) || p.id === used[i]);
      const values = i === 2 ? { '': ui.optional, ...named(candidates) } : named(candidates);
      return select('column' + i, ui.plant + ' ' + (i + 1), values, used[i]);
    };
    const row = (title, cell) => `<tr><th scope="row">${title}</th>
      ${selected.map(p => `<td>${cell(p)}</td>`).join('')}</tr>`;
    view.innerHTML = `<h2>${ui.comparison}</h2>
      <div class="tea-filters">${[0, 1, 2].map(picker).join('')}</div>${note(ui.prepNote)}
      <div class="tea-scroll" tabindex="0" role="region" aria-label="${ui.comparison}">
        <table><thead><tr><th scope="col">${ui.feature}</th>${selected.map(p =>
          `<th scope="col">${link('plants/' + p.id, p.name)}<i>${clean(p.latin)}</i></th>`).join('')}</tr></thead>
          <tbody>${row(ui.part, p => clean(p.part))}
          ${row(ui.constituents, p => clean(p.constituents) + collection('compounds', members(p)))}
          ${row(ui.prep, p => clean(p.preparation))}
          ${row(ui.effects, p => p.effects.map(e => `<div class="tea-summary">${tags(e)}${clean(e.title)} ${refs(e)}</div>`).join(''))}
          ${row(ui.safety, p => clean(p.safety))}${row(ui.interactions, p => clean(p.interactions))}
          ${row(ui.tabs.sources, refs)}</tbody>
        </table></div>${note(ui.evidenceNote)}`;
    view.querySelector('.tea-filters').onchange = () => {
      const values = [...view.querySelectorAll('select')].map(el => el.value).filter(Boolean);
      location.hash = 'compare/' + values.join('/');
    };
  }

  function bibliography(id) {
    const focus = Object.hasOwn(citation, id) ? citation[id] : null;
    view.innerHTML = `<h2>${ui.tabs.sources}</h2>
      <div class="tea-filters">${search(ui.sourceSearch)}${reset}</div>
      <div class="tea-results"></div>`;
    const field = view.querySelector('input');
    const results = view.querySelector('.tea-results');
    function update(single) {
      const shown = single ? [focus] : citations.filter(source =>
        matched([source.title, source.year, source.n, ...source.uses.values()].join(' '), field.value));
      const images = single ? [] : plants.filter(p =>
        matched([p.name, p.latin, p.credit, p.work].join(' '), field.value));
      results.innerHTML = `<div class="tea-count" role="status">${ui.tabs.sources}<b>${shown.length} / ${citations.length}</b></div>` +
        shown.map(source => `<article class="tea-source">
          <div class="mo-mono">[${source.n}]</div>
          <div><h3><a href="${clean(source.url)}">${clean(source.title)} ↗</a></h3>
            <div class="tea-occurrence">${ui.cited}<div class="tea-links">${[...source.uses].map(([path, title]) =>
              link(path, title)).join('')}</div></div></div>
          <div class="mo-mono">${clean(source.year)}</div></article>`).join('') +
        (single ? `<p>${link('sources', ui.clear + ' →')}</p>` : '') +
        (images.length ? block(ui.artwork, images.map(p =>
          `<p>${link('plants/' + p.id, p.name)} · <a href="${clean(p.url)}">${clean(p.work)} ↗</a> · ${clean(p.credit)} · ${p.license}</p>`
        ).join('')) : '') + (!shown.length && !images.length ? note(ui.none) : '');
    }
    field.oninput = () => update(false);
    view.querySelector('[data-reset]').onclick = () => {
      field.value = '';
      if (focus) location.hash = 'sources';
      else update(false);
    };
    update(Boolean(focus));
  }

  const menu = document.createElement('label');
  menu.className = 'tea-mobile';
  menu.innerHTML = `${ui.area}<select class="mo-select">${options(ui.tabs)}</select>`;
  tabs.after(menu);
  const mobile = menu.querySelector('select');
  mobile.onchange = () => { location.hash = mobile.value; };
  let previous;
  let choose;
  function navigate() {
    const [key, ...ids] = location.hash.slice(1).split('/');
    if (key === 'main' && previous) return;
    const page = Object.hasOwn(ui.tabs, key) ? key : 'plants';
    mobile.value = page;
    for (const tab of tabs.children) {
      if (tab.hash === '#' + page) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    }
    const [id] = ids;
    const keepFilters = previous === page && choose && id;
    if (keepFilters) {
      choose(id);
    } else {
      choose = null;
      switch (page) {
        case 'basics': fundamentals(id); break;
        case 'plants': choose = directory(page, Object.hasOwn(plant, id) ? id : 'peppermint'); break;
        case 'compounds': choose = directory(page, Object.hasOwn(compound, id) ? id : 'menthol'); break;
        case 'systems': anatomy(id); break;
        case 'preparation': experiment(id); break;
        case 'compare': comparison(ids); break;
        case 'sources': bibliography(id); break;
      }
    }
    if (previous) {
      const target = keepFilters ? view.querySelector('.tea-detail') : view;
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      const top = document.querySelector('.masthead').getBoundingClientRect().bottom;
      const navigation = tabs.offsetWidth ? tabs : menu;
      if (navigation.getBoundingClientRect().top < top) navigation.scrollIntoView();
    }
    previous = page;
  }
  window.addEventListener('hashchange', navigate);
  navigate();
})();
