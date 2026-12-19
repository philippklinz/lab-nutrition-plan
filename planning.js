// Lab 13. Only an explicit file export leaves the tab. No profile data in URLs or storage.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const lang = document.documentElement.lang;
  const t = JSON.parse($('plan-copy').textContent);
  const model = NutritionPlan;
  const { normalize, everyday } = FoodExplorer;
  const number = new Intl.NumberFormat(lang, { maximumFractionDigits: 2 });
  const fine = new Intl.NumberFormat(lang, { maximumSignificantDigits: 3 });
  const fmt = n => (n > 0 && n < 0.1 ? fine : number).format(n);
  const mass = grams => fmt(grams) + ' g';
  const dayText = days => days + ' ' + (days === 1 ? t.day : t.days);
  const itemName = code => db.foods.get(code)[lang];
  const recipes = new Map(t.recipes.map(recipe => [recipe.id, recipe]));
  const varieties = item => item.code === 'E401000'
    ? MealPlan.pastaPurchases(plan.menu, recipes, item.grams, t.packs[item.code]) : [];
  const varietyLabel = part => (part.shape || t.meals.otherPasta) + ' ' + mass(part.needed);
  const byCode = code => plan.items.find(item => item.code === code);
  const attention = ['aboveRange', 'aboveLimit', 'safe', 'ul', 'surplus'];
  let db, board, plan = model.create(), rows, pending, dirty = false;
  const people = () => plan.menu?.people || 1;
  const household = () => t.meals.people[people() - 1];
  const wide = matchMedia('(min-width: 56.01rem)');
  let matches = [], visible = 0;

  function el(tag, cls = '', text = '') {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  function button(text, cls, click) {
    const control = el('button', cls, text);
    control.type = 'button';
    control.addEventListener('click', click);
    return control;
  }

  function message(text, error = false) {
    $('status').hidden = !text;
    $('status').classList.toggle('error', error);
    $('status').textContent = text;
  }

  function changed() {
    dirty = true;
    message('');
    $('basket-status').textContent = '';
  }

  function show(view) {
    const shopping = view === 'shopping';
    const meals = view === 'meals';
    const current = wide.matches && view === 'balance' ? 'basket' : view;
    $('workspace').dataset.view = view;
    $('workspace').hidden = shopping || meals;
    $('meals').hidden = !meals;
    $('shopping').hidden = !shopping;
    $('manual-days').hidden = meals || !!plan.menu;
    $('days').disabled = $('manual-days').hidden;
    for (const control of document.querySelectorAll('.nav-plan button')) {
      control.setAttribute('aria-pressed', String(control.dataset.view === current));
    }
    if (shopping) showShopping();
  }

  function navigate(view) {
    show(view);
    $(view).scrollIntoView({ block: 'start' });
  }

  function commitMenu(next, action) {
    function apply() {
      plan = next;
      $('days').value = plan.days;
      $('group').value = 'all';
      $('nutrient-query').value = $('food-query').value = '';
      changed();
      hideResults();
      showBasket();
      recalculate();
      $('menu-status').textContent = action === 'build' ? t.meals.starting : t.meals.updated;
      if (action === 'edit') board.refresh();
      else {
        board.load();
        navigate('meals');
        $('change-presets').focus({ preventScroll: true });
      }
    }
    if (action === 'build' && (plan.items.length || plan.menu)) {
      pending = apply;
      $('confirm-copy').textContent = t.meals.replace;
      $('confirm').showModal();
    } else apply();
  }

  function gramsInput(code, value, max = model.maxGrams, title = t.grams) {
    const input = el('input', 'mo-input grams');
    input.type = 'number';
    input.inputMode = 'numeric';
    input.min = 1;
    input.max = max;
    input.required = true;
    input.value = value;
    input.setAttribute('aria-label', title + ' · ' + itemName(code));
    return input;
  }

  function add(code, grams) {
    model.addFood(plan, code, grams);
    changed();
    showBasket();
    recalculate();
    $('basket-status').textContent = t.addSuccess + ' · ' + itemName(code) + ' · ' + mass(grams);
    if ($('detail').open) $('detail').close();
    hideResults();
    $('food-query').value = '';
    show('basket');
    $('basket-items').querySelector('[data-code="' + code + '"]')?.scrollIntoView({ block: 'nearest' });
  }

  function addForm(code, initial, title) {
    const form = el('form', 'add-form');
    const max = model.maxGrams - (byCode(code)?.grams || 0);
    const input = gramsInput(code, Math.min(initial, max), max, title);
    const submit = el('button', 'mo-btn mo-btn-primary', '+');
    submit.setAttribute('aria-label', t.add + ' · ' + itemName(code));
    submit.title = max ? t.add : t.atMax;
    submit.disabled = input.disabled = max === 0;
    form.append(input, el('span', '', 'g'), submit);
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (form.reportValidity() && validPlan()) add(code, input.valueAsNumber);
    });
    return { form, input };
  }

  function hideResults() {
    $('food-results').hidden = true;
    $('browse').setAttribute('aria-expanded', 'false');
    $('matches').replaceChildren();
  }

  function moreResults() {
    const batch = matches.slice(visible, visible + 8);
    for (const food of batch) {
      const row = el('div', 'food-match');
      const name = el('strong', '', food[lang]);
      name.append(el('small', '', food.code + ' · ' + fmt(food.values[db.energy]) + ' kcal / 100 g'));
      row.append(name, addForm(food.code, 100).form);
      $('matches').append(row);
    }
    visible += batch.length;
    $('found').textContent = matches.length ? t.showing + ' ' + visible + ' ' + t.of + ' ' + fmt(matches.length) : t.none;
    $('more').hidden = visible >= matches.length;
  }

  function search() {
    const query = normalize($('food-query').value);
    const words = query.split(' ');
    const source = query ? [...db.foods.values()] : [...everyday].map(code => db.foods.get(code));
    const priority = food => (everyday.has(food.code) ? 0 : 2) + (normalize(food[lang]).startsWith(query) ? 0 : 1);
    const collator = new Intl.Collator(lang);
    matches = source.filter(food => words.every(word => food.search.includes(word)));
    matches.sort((a, b) => priority(a) - priority(b) || collator.compare(a[lang], b[lang]));
    visible = 0;
    $('matches').replaceChildren();
    $('food-results').hidden = false;
    $('browse').setAttribute('aria-expanded', 'true');
    moreResults();
  }

  function showBasket() {
    const required = MealPlan.totals(plan.menu);
    $('mass-note').hidden = !!plan.menu;
    $('meal-mass-note').hidden = !plan.menu;
    $('item-count').textContent = '· ' + plan.items.length;
    $('empty-basket').hidden = !!plan.items.length || !!plan.menu;
    $('basket-help').hidden = !plan.items.length || !!plan.menu;
    const target = $('basket-items');
    target.replaceChildren();
    for (const item of plan.items) {
      const { code, grams } = item;
      const minimum = required.get(code) || 0;
      const row = el('div', 'basket-row');
      row.dataset.code = code;
      const name = el('strong', '', itemName(code));
      const subline = el('small');
      name.append(subline);
      const input = gramsInput(code, grams, model.maxGrams, plan.menu ? t.meals.perBasket : t.grams);
      input.min = minimum || 1;
      const remove = button('×', 'remove', () => {
        if (minimum) {
          item.grams = minimum;
          item.checked = false;
        } else plan.items = plan.items.filter(entry => entry.code !== code);
        changed();
        hideResults();
        showBasket();
        recalculate();
        $('food-query').focus({ preventScroll: true });
      });
      remove.title = minimum ? t.remove + ' · ' + t.meals.extra : t.remove;
      remove.setAttribute('aria-label', remove.title + ' · ' + itemName(code));
      const update = () => {
        const kcal = db.foods.get(code).values[db.energy] * item.grams / 100;
        remove.disabled = item.grams === minimum;
        subline.textContent = plan.menu
          ? [t.meals.household + ' ' + mass(item.grams * people()),
             ...varieties(item).map(varietyLabel),
             minimum && item.grams > minimum ? t.meals.fromPlan + ' ' + mass(minimum * people()) : '',
             item.grams > minimum ? t.meals.extra + ' ' + mass((item.grams - minimum) * people()) : '']
            .filter(Boolean).join(' · ')
          : code + ' · ' + fmt(kcal) + ' kcal';
      };
      input.addEventListener('input', () => {
        if (!input.validity.valid) return;
        item.grams = input.valueAsNumber;
        item.checked = false;
        changed();
        hideResults();
        update();
        recalculate();
      });
      input.addEventListener('change', () => {
        if (!input.validity.valid) input.value = item.grams;
      });
      update();
      row.append(name, input, el('span', '', 'g'), remove);
      target.append(row);
    }
  }

  function validPlan() {
    const invalid = document.querySelector('.setup :invalid, #basket-items :invalid');
    if (!invalid) return true;
    show('basket');
    if (invalid.closest('.setup')) $('toggle-setup').setAttribute('aria-expanded', 'true');
    invalid.reportValidity();
    message(t.invalid, true);
    return false;
  }

  function profileDraft() {
    return {
      group: $('person').value, age: +$('age').value, kg: +$('kg').value,
      pal: +$('pal').value, phytate: +$('phytate').value,
      kcal: $('kcal').value ? $('kcal').valueAsNumber : null
    };
  }

  function previewProfile() {
    const draft = profileDraft();
    $('pal').disabled = draft.kcal !== null;
    $('preview-energy').textContent = $('profile-form').checkValidity()
      ? fmt(model.dailyEnergy(draft)) + ' ' + t.kcalDay : '—';
  }

  function openProfile() {
    for (const [key, value] of Object.entries(plan.profile)) {
      $(key === 'group' ? 'person' : key).value = value ?? '';
    }
    previewProfile();
    $('profile-dialog').showModal();
  }

  function renderBasis() {
    const profile = plan.profile;
    const preset = Object.entries(model.create().profile).every(([key, value]) => profile[key] === value);
    const age = $('age').querySelector('[value="' + profile.age + '"]').textContent;
    $('basis-summary').textContent = [preset ? t.preset : 'EFSA', age, fmt(profile.kg) + ' kg',
      fmt(model.dailyEnergy(profile)) + ' ' + t.kcalDay].join(' · ');
  }

  function recalculate() {
    rows = model.balance(db, plan);
    const daily = plan.options.daily;
    const energy = rows[0];
    $('setup-summary').textContent = fmt(energy.ref.low) + ' ' + t.kcalDay;
    for (const control of $('period').children) {
      control.setAttribute('aria-pressed', String(control.dataset.daily === String(daily)));
    }
    $('summary-period').textContent = (daily ? t.average : t.period) + ' ' + dayText(plan.days) +
      (plan.menu ? ' · ' + t.meals.perPerson : '');
    $('energy').replaceChildren(balanceButton(energy));
    const open = rows.filter(row => row.status === 'open').length;
    const count = rows.filter(row => attention.includes(row.status)).length;
    const incomplete = rows.filter(row => row.partial).length;
    $('summary-counts').textContent = [
      open + ' ' + t.left, count + ' ' + t.alerts,
      incomplete ? incomplete + ' ' + t.unknown : ''
    ].filter(Boolean).join(' · ');
    $('jump').textContent = $('balance-title').textContent + ' · ' + open + ' ' + t.left + ' →';
    showTotals();
  }

  function quantity(row, value) {
    return value === null ? '—' : fmt(value / (plan.options.daily ? plan.days : 1)) + ' ' + row.ref.unit;
  }

  function target(row) {
    const { ref, goal, high } = row;
    if (ref.type === 'info') return '';
    if (ref.type === 'limit') return (ref.strict ? '< ' : '≤ ') + quantity(row, high);
    return high === null ? quantity(row, goal)
      : fmt(goal / (plan.options.daily ? plan.days : 1)) + '–' + quantity(row, high);
  }

  function balanceButton(row) {
    const { ref, total, status, ratio, gap } = row;
    const node = button('', 'nutrient', () => openDetail(row));
    node.dataset.nutrient = ref.code;
    node.dataset.state = status;
    const top = el('span', 'line');
    const value = (row.partial && total !== null ? '≥ ' : '') + quantity(row, total);
    const goal = target(row);
    top.append(el('strong', '', t.names[ref.code]), el('span', 'measured', value + (goal ? ' / ' + goal : '')));
    node.append(top);
    if (ratio !== null) {
      const bar = el('span', 'track');
      bar.style.setProperty('--fill', Math.min(100, 100 * ratio) + '%');
      node.append(bar);
    }
    const bottom = el('span', 'line');
    const percent = ratio === null ? '' : (row.partial ? '≥ ' : '') + fmt(ratio * 100) + ' %';
    let note = t.status[status];
    if (gap > 0) note += ' · ' + quantity(row, gap);
    if (status === 'surplus') note += ' · +' + quantity(row, total - row.goal);
    if (ref.unavailable) note = t.groups.unavailable;
    bottom.append(el('span', 'state', note), el('span', '', percent + ' →'));
    node.append(bottom);
    return node;
  }

  function showTotals() {
    const query = normalize($('nutrient-query').value).replaceAll(' ', '');
    const filter = $('group').value;
    $('totals').replaceChildren();
    let group;
    for (const row of rows) {
      const { ref, status } = row;
      if (ref.code === 'ENERCC' && !query && filter === 'all') continue;
      if (filter === 'attention' ? !attention.includes(status) :
          filter === 'open' ? status !== 'open' : filter !== 'all' && filter !== ref.group) continue;
      const label = t.names[ref.code];
      const searchable = [label, ref.code, db.nutrients.get(ref.code)?.[lang],
        ref.group === 'vitamins' ? 'Vitamin ' + label : '', ref.code === 'PROT625' ? 'Eiweiß' : ''];
      if (!searchable.some(word => word && normalize(word).replaceAll(' ', '').includes(query))) continue;
      if (group !== ref.group) {
        group = ref.group;
        $('totals').append(el('h3', 'label', t.groups[group]));
      }
      $('totals').append(balanceButton(row));
    }
    if (!group) $('totals').append(el('p', 'help', t.none));
  }

  function openDetail(row) {
    const { ref, status, goal, high } = row;
    const targetNode = $('detail-body');
    $('nutrient-title').textContent = t.names[ref.code];
    targetNode.replaceChildren();
    const label = ref.ul && ref.type === 'limit' ? t.ul : ref.safe && ref.type === 'limit' ? t.safe : t.types[ref.type];
    const daily = ref.low ?? ref.high;
    const limitText = ref.type === 'limit' ? (ref.strict ? '< ' : '≤ ') : '';
    const dailyText = daily === undefined ? '' : ' · ' + limitText + fmt(daily) +
      (ref.type === 'range' ? '–' + fmt(ref.high) : '') + ' ' + ref.unit + ' ' + t.perDay;
    targetNode.append(el('strong', '', label + dailyText));
    if (t.notes[ref.code]) targetNode.append(el('p', 'help', t.notes[ref.code]));
    if (ref.type !== 'limit' && (ref.ul || ref.safe)) {
      targetNode.append(el('p', 'help', (ref.ul ? t.ul : t.safe) + ' · ' + fmt(ref.ul || ref.safe) + ' ' + ref.unit + ' ' + t.perDay));
    }
    if (high || ref.ul || ref.safe) targetNode.append(el('p', 'help', t.threshold));
    const total = row.total === null ? '—' : (row.partial ? '≥ ' : '') + fmt(row.total) + ' ' + ref.unit;
    const current = el('div', 'reading-panel');
    current.append(el('span', '', dayText(plan.days) + ' · ' + t.known + ' ' + total +
      (plan.menu ? ' ' + t.meals.perPerson : '')));
    const note = row.gap > 0 ? t.status.open + ' · ' + fmt(row.gap) + ' ' + ref.unit : t.status[status];
    if (goal || high) current.append(el('strong', '', note));
    targetNode.append(current);
    if (row.partial) targetNode.append(el('p', 'help', ref.unavailable ? t.unavailableNote : t.unknownNote));
    if (row.contributions.length) {
      const contributors = el('details', 'contributors');
      contributors.append(el('summary', '', t.details + ' · ' + row.contributions.length));
      for (const part of [...row.contributions].sort((a, b) => (b.value ?? -1) - (a.value ?? -1))) {
        const line = el('div', 'line');
        let value = fmt(part.value) + ' ' + ref.unit;
        if (part.value === null) value = part.flag === '-' ? t.missingValue : part.flag === 'TR' ? t.trace : part.flag;
        line.append(el('span', '', itemName(part.code) + ' · ' + mass(part.grams)), el('strong', '', value));
        contributors.append(line);
      }
      targetNode.append(contributors);
    }
    if (row.gap > 0 && ref.type !== 'adequate') {
      targetNode.append(el('h3', '', t.suggest), el('p', 'help', t.gapNote));
      const controls = el('div', 'suggest-controls');
      const list = el('div', 'suggestions');
      function update() {
        changed();
        fillSuggestions(list, row);
      }
      const order = el('label', '', t.sort);
      const select = el('select', 'mo-select');
      for (const key of ['density', 'energy', 'several']) select.add(new Option(t[key], key));
      select.value = plan.options.sort;
      select.addEventListener('change', () => {
        plan.options.sort = select.value;
        update();
      });
      order.append(select);
      controls.append(order);
      for (const key of ['plant', 'basket']) {
        const label = el('label', 'check');
        const input = el('input');
        input.type = 'checkbox';
        input.checked = plan.options[key];
        input.addEventListener('change', () => {
          plan.options[key] = input.checked;
          update();
        });
        label.append(input, t[key]);
        controls.append(label);
      }
      targetNode.append(controls, el('p', 'help', t.scope), list);
      fillSuggestions(list, row);
    }
    $('detail').showModal();
    $('detail').scrollTop = 0;
  }

  function fillSuggestions(list, row) {
    const candidates = model.suggestions(db, plan, rows, row, everyday);
    list.replaceChildren();
    if (!candidates.length) list.append(el('p', 'help', t.noMatch));
    const more = button($('more').textContent, 'mo-btn', next);
    let offset = 0;
    function next() {
      more.remove();
      for (const candidate of candidates.slice(offset, offset + 5)) {
        const { code, grams, kcal, also, density } = candidate;
        const entry = el('div', 'suggestion');
        const name = el('strong', '', itemName(code));
        const full = t.fullGap + ' · ' + mass(grams) + ' · +' + fmt(kcal) + ' kcal';
        name.append(el('small', '', ' · ' + fmt(density) + ' ' + row.ref.unit + ' / 100 g'));
        entry.append(name, el('p', '', full));
        if (plan.options.sort === 'several') {
          entry.append(el('small', '', t.also + ' · ' + (also.map(r => t.names[r.ref.code]).join(', ') || '—')));
        }
        // Never prefill a full deficit as an instruction to eat that much.
        const { input, form } = addForm(code, Math.min(grams, 100), t.portion);
        const line = el('div', 'line');
        line.append(el('span', '', t.portion), form);
        const preview = el('small', 'preview');
        function updatePreview() {
          if (!input.validity.valid || input.disabled) {
            preview.textContent = input.disabled ? t.atMax : t.invalid;
            return;
          }
          const food = db.foods.get(code);
          const extra = ref => model.portion(db, food, ref, input.valueAsNumber).value;
          const amount = extra(row.ref);
          const energy = extra(rows[0].ref);
          const messages = ['+' + fmt(amount) + ' ' + row.ref.unit, '+' + fmt(energy) + ' kcal',
            t.remaining + ' ' + fmt(Math.max(0, row.gap - amount)) + ' ' + row.ref.unit];
          const over = rows[0].total + energy > rows[0].goal;
          if (over) messages.push(t.overEnergy);
          const warnings = rows.filter(r => {
            const ceiling = r.ref.safe ?? r.ref.ul ?? r.ref.high;
            if (!ceiling || r.ref.type === 'range') return false;
            const sum = (r.total ?? 0) + (extra(r.ref) ?? 0);
            return r.ref.strict ? sum >= ceiling * plan.days : sum > ceiling * plan.days;
          });
          if (warnings.length) messages.push(t.check + ' · ' + warnings.map(r => t.names[r.ref.code]).join(', '));
          preview.classList.toggle('caution', !!warnings.length || over);
          preview.textContent = messages.join(' · ');
        }
        input.addEventListener('input', updatePreview);
        updatePreview();
        if (grams > 100 && grams <= Number(input.max)) {
          entry.append(button(t.useAmount, 'plain', () => {
            input.value = grams;
            updatePreview();
            input.focus();
          }));
        }
        entry.append(line, preview);
        list.append(entry);
      }
      offset += 5;
      if (offset < candidates.length) list.append(more);
    }
    next();
  }

  function showShopping() {
    const list = $('shop-items');
    const template = t.meals.everyday[plan.menu?.preset];
    $('shop-name').textContent = [plan.name || template || $('plan-name').placeholder, dayText(plan.days), household()].join(' · ');
    list.replaceChildren();
    function progress() {
      $('shop-count').textContent = plan.items.filter(item => item.checked).length + ' / ' + plan.items.length + ' ' + t.checked;
    }
    $('print').disabled = !plan.items.length;
    if (!plan.items.length) list.append(el('p', 'help', t.empty));
    progress();
    for (const item of plan.items) {
      const row = el('div', 'shop-row');
      const check = el('label', 'check');
      const input = el('input');
      input.type = 'checkbox';
      input.checked = item.checked;
      input.addEventListener('change', () => {
        item.checked = input.checked;
        changed();
        progress();
      });
      const parts = varieties(item);
      const description = el('span', '', itemName(item.code));
      for (const part of parts) description.append(el('small', '', varietyLabel(part)));
      check.append(input, description);
      const note = el('input', 'mo-input');
      const printed = el('span', 'print-note', item.note);
      note.type = 'text';
      note.maxLength = 120;
      note.placeholder = t.noteExample;
      note.value = item.note;
      note.setAttribute('aria-label', t.note + ' · ' + itemName(item.code));
      note.addEventListener('input', () => {
        item.note = note.value;
        printed.textContent = item.note;
        changed();
      });
      const purchase = MealPlan.purchase(item.grams, people(), t.packs[item.code]);
      const needed = el('strong', '', mass(purchase.needed));
      const unit = purchase.unit === 'egg' ? t.meals.egg : purchase.unit;
      const buy = el('strong', '', purchase.count ? fmt(purchase.buy) + ' ' + unit : mass(purchase.needed));
      if (parts.length > 1) {
        buy.textContent = mass(parts.reduce((sum, part) => sum + part.buy, 0));
        for (const part of parts) {
          buy.append(el('small', '', (part.shape || t.meals.otherPasta) + ' · ' + part.count + ' × ' + mass(part.size)));
        }
      } else if (purchase.count) {
        buy.append(el('small', '', purchase.count + ' × ' + fmt(purchase.size) + ' ' + unit));
      }
      needed.prepend(el('span', 'shop-label', t.meals.required));
      buy.prepend(el('span', 'shop-label', t.meals.purchase));
      row.append(check, needed, buy, note, printed);
      list.append(row);
    }
  }

  function replace(next, imported = false) {
    plan = next;
    dirty = false;
    $('toggle-setup').setAttribute('aria-expanded', 'false');
    for (const input of $('starters').querySelectorAll('input')) input.value = 100;
    $('plan-name').value = plan.name;
    $('menu-status').textContent = '';
    $('days').value = plan.days;
    $('food-query').value = $('nutrient-query').value = '';
    $('basket-status').textContent = '';
    $('group').value = 'all';
    hideResults();
    renderBasis();
    showBasket();
    recalculate();
    board.load();
    show(imported && !plan.menu ? 'basket' : 'meals');
    message(imported ? t.loaded : '');
  }

  function requestReplacement(next, imported) {
    if (!dirty && !plan.items.length && !plan.name && !plan.menu) return replace(next, imported);
    pending = () => replace(next, imported);
    $('confirm-copy').textContent = t.ask + ' ' + (next.name || $('plan-name').placeholder) +
      ' · ' + dayText(next.days) + ' · ' + next.items.length + ' ' + $('basket-title').firstChild.textContent.trim();
    $('confirm').showModal();
  }

  function exportFile() {
    if (!validPlan()) return;
    try {
      const raw = model.encode(plan, db, t.recipes);
      const url = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
      const anchor = el('a');
      anchor.download = (normalize(plan.name).replaceAll(' ', '-') || 'nutrition-plan') + '.json';
      anchor.href = url;
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      dirty = false;
      message(t.saved);
    } catch (error) {
      message(t.errors[error.message] || t.invalid, true);
    }
  }

  async function importFile() {
    const file = $('file').files[0];
    if (!file) return;
    $('file').value = '';
    $('import').disabled = true;
    try {
      if (file.size > model.maxBytes) throw Error('size');
      const next = model.decode(await file.text(), db, t.recipes);
      requestReplacement(next, true);
    } catch (error) {
      message(t.errors[error.message] || t.errors.format, true);
    } finally {
      $('import').disabled = false;
    }
  }

  function bind() {
    $('profile-form').addEventListener('input', previewProfile);
    $('profile-form').addEventListener('submit', event => {
      event.preventDefault();
      plan.profile = profileDraft();
      $('profile-dialog').close();
      changed();
      renderBasis();
      recalculate();
      board.refresh();
    });
    $('settings').addEventListener('click', openProfile);
    $('toggle-setup').addEventListener('click', event => {
      const control = event.currentTarget;
      control.setAttribute('aria-expanded', String(control.getAttribute('aria-expanded') !== 'true'));
    });
    $('plan-name').addEventListener('input', () => {
      plan.name = $('plan-name').value;
      changed();
      if (!$('shopping').hidden) showShopping();
    });
    $('days').addEventListener('input', () => {
      if (!$('days').validity.valid) return;
      plan.days = +$('days').value;
      if (!plan.menu && [3, 7].includes(plan.days)) board.load();
      changed();
      recalculate();
      if (!$('shopping').hidden) showShopping();
    });
    $('days').addEventListener('change', () => {
      if (!$('days').validity.valid) $('days').value = plan.days;
    });
    for (const control of document.querySelectorAll('.nav-plan button')) {
      control.addEventListener('click', () => {
        show(control.dataset.view);
        const section = $(control.dataset.view);
        if (section.getBoundingClientRect().top < control.getBoundingClientRect().bottom) {
          section.scrollIntoView({ block: 'start' });
        }
      });
    }
    wide.addEventListener('change', () => show($('workspace').dataset.view));
    $('list-button').addEventListener('click', () => navigate('shopping'));
    $('return').addEventListener('click', () => navigate(plan.menu ? 'meals' : 'basket'));
    $('jump').addEventListener('click', () => {
      show('balance');
      $('balance').scrollIntoView();
    });
    window.addEventListener('beforeprint', () => {
      if ($('shopping').hidden) showShopping();
    });
    $('print').addEventListener('click', () => window.print());
    $('food-query').addEventListener('input', search);
    $('food-query').addEventListener('keydown', event => {
      if (event.key === 'Escape') hideResults();
    });
    $('browse').addEventListener('click', () => $('food-results').hidden ? search() : hideResults());
    $('hide-results').addEventListener('click', hideResults);
    $('more').addEventListener('click', moreResults);
    $('example').addEventListener('click', () => {
      if (!validPlan()) return;
      for (const [code, grams] of Object.entries({ C133000: 60, H730132: 150, K110132: 250, G312132: 150, H210100: 25 })) {
        model.addFood(plan, code, grams * plan.days);
      }
      changed();
      hideResults();
      showBasket();
      recalculate();
      $('basket-status').textContent = t.sampleNote;
    });
    for (const code of ['C133000', 'K110132', 'H730132', 'H861000']) {
      const row = el('div', 'food-match');
      row.append(el('strong', '', itemName(code)), addForm(code, 100).form);
      $('starters').append(row);
    }
    for (const control of $('period').children) {
      control.addEventListener('click', () => {
        plan.options.daily = control.dataset.daily === 'true';
        changed();
        recalculate();
      });
    }
    $('nutrient-query').addEventListener('input', () => {
      $('group').value = 'all';
      showTotals();
    });
    $('group').addEventListener('change', () => {
      $('nutrient-query').value = '';
      showTotals();
    });
    for (const button of document.querySelectorAll('[data-close]')) {
      button.addEventListener('click', () => button.closest('dialog').close());
    }
    $('import').addEventListener('click', () => $('file').click());
    $('file').addEventListener('change', importFile);
    $('export').addEventListener('click', exportFile);
    $('new').addEventListener('click', () => requestReplacement(model.create(), false));
    $('accept').addEventListener('click', () => {
      $('confirm').close();
      pending();
      pending = null;
    });
    window.addEventListener('beforeunload', event => {
      if (!dirty) return;
      event.preventDefault();
      event.returnValue = true;
    });
  }

  // The handbook can link directly to the mobile balance, basket or settings.
  function followSection() {
    const [id, nutrient] = location.hash.slice(1).split('-');
    if (id === 'setup') $('toggle-setup').setAttribute('aria-expanded', 'true');
    else if (['meals', 'balance', 'basket', 'shopping'].includes(id)) show(id);
    else return;
    if (id === 'balance') {
      $('group').value = 'all';
      $('nutrient-query').value = Object.hasOwn(t.names, nutrient) ? t.names[nutrient] : '';
      showTotals();
    }
    $(id).scrollIntoView();
  }

  async function start() {
    $('status').hidden = false;
    try {
      db = await FoodExplorer.load(globalThis.BLS4);
      board = MealBoard.create({ db, t, lang, el, button, fmt, read: () => plan, commit: commitMenu, go: navigate });
      bind();
      replace(plan);
      $('files').hidden = $('planner').hidden = false;
      followSection();
      window.addEventListener('hashchange', followSection);
    } catch (error) {
      console.error(error);
      message(t.error, true);
    }
  }

  start();
})();
