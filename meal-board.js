// Lab 13 · Preview and edit a menu. Changes stay in the dialog until Apply.
const MealBoard = (() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const fields = MealSchedule.presets;
  const defaults = { pattern: 'mixed', goal: 'maintain', days: 7, people: 1, budget: 2, effort: 2 };

  function create({ db, t, lang, el, button, fmt, read, commit, go }) {
    const m = t.meals;
    const recipes = t.recipes;
    const index = new Map(recipes.map(r => [r.id, r]));
    const controls = {};
    const form = $('meal-form');
    const preset = $('meal-preset');
    const previewTitle = $('preview-title').textContent;
    for (const id of Object.keys(MealSchedule.everyday)) {
      preset.querySelector('optgroup').append(new Option(m.everyday[id], id));
    }
    const createLabel = $('generate').textContent;
    const dialog = $('recipe-dialog');
    const choice = $('recipe-choice');
    const dayLabel = i => m.day + ' ' + (i + 1);
    const energy = ingredients => Math.round(MealSchedule.energy(db, ingredients));
    const label = (key, value) => m[key][fields[key].indexOf(value)];
    const kcal = ingredients => fmt(energy(ingredients)) + ' kcal';
    const currentEnergy = () => NutritionPlan.dailyEnergy(read().profile);
    const editor = { day: 0, slot: 0, inputs: [] };
    let proposed, resizing;

    for (const [i, [key, values]] of Object.entries(fields).entries()) {
      const field = el('label', '', m.labels[i]);
      const select = el('select', 'mo-select');
      select.id = 'meal-' + key;
      select.name = key;
      for (const value of values) select.add(new Option(label(key, value), value));
      controls[key] = select;
      field.append(select);
      $('meal-options').append(field);
    }

    function options() {
      return Object.fromEntries(Object.entries(fields).map(([key, values]) =>
        [key, values[controls[key].selectedIndex]]));
    }

    function prepare() {
      const plan = read();
      const { menu } = plan;
      const selected = MealSchedule.settings(options(), preset.value);
      const fixed = !!selected.preset;
      $('meal-options').classList.toggle('fixed-menu', fixed);
      for (const key of ['pattern', 'days', 'budget', 'effort']) controls[key].parentElement.hidden = fixed;
      resizing = menu && menu.people !== selected.people && plan.days === selected.days &&
        ['preset', 'pattern', 'goal', 'budget', 'effort'].every(key => menu[key] === selected[key]);
      proposed = resizing
        ? MealPlan.reconcile(plan, { ...menu, people: selected.people }, NutritionPlan.maxGrams)
        : MealPlan.build(plan, selected, recipes, db, currentEnergy(), NutritionPlan.maxGrams);
      $('generate').textContent = resizing ? m.resize : menu ? m.again : createLabel;
      $('vegan-note').hidden = selected.pattern !== 'vegan';
      const percent = Math.round(MealSchedule.portions[selected.goal] * 100);
      $('goal-note').textContent = fixed ? m.everydayText.replace('{percent}', percent) :
        m.goalText.replace('{percent}', percent) + ' ' + m.costNote;
      const days = proposed.menu.meals;
      $('preview-title').textContent = fixed ? m.warmPreview : previewTitle;
      const preview = fixed ? days.map(row => row[1]) : days[0];
      $('preview-list').replaceChildren(...preview.map((meal, i) => {
        const row = el('div');
        row.append(el('span', '', fixed ? dayLabel(i) : m.slots[i]), el('strong', '', meal ? index.get(meal.recipe).title : '—'));
        return row;
      }));
      const grams = (fixed ? days.flat() : days[0]).flatMap(meal => meal?.ingredients || []);
      const estimate = fixed
        ? m.perDay + ' · ' + fmt(Math.round(MealSchedule.energy(db, grams) / days.length)) + ' kcal'
        : kcal(grams) + ' ' + m.perPerson;
      $('menu-estimate').textContent = estimate +
        (selected.people > 1 ? ' · ' + selected.people + ' ' + m.servings : '');
    }

    function configure(open) {
      const { menu, days } = read();
      preset.value = menu?.preset || '';
      const values = menu ? { ...menu, days } : { ...defaults, days: days === 3 ? 3 : 7 };
      for (const key of Object.keys(controls)) controls[key].value = values[key];
      form.hidden = !open;
      $('change-presets').hidden = open;
      $('cancel-presets').hidden = !menu;
      $('meal-output').hidden = open;
      $('menu-summary').hidden = open;
      if (open) prepare();
      else $('vegan-note').hidden = menu.pattern !== 'vegan';
    }

    function nutrientText(ingredients, divisor = 1) {
      const result = [fmt(Math.round(MealSchedule.energy(db, ingredients) / divisor)) + ' kcal'];
      for (const code of ['PROT625', 'CHO', 'FAT']) {
        const values = ingredients.map(([id, grams]) =>
          NutritionPlan.portion(db, db.foods.get(id), { code }, grams).value);
        const known = values.filter(v => v !== null);
        const total = known.reduce((sum, value) => sum + value, 0) / divisor;
        const amount = !known.length ? '—' :
          (known.length < values.length ? '≥ ' : '') + fmt(Math.round(total * 10) / 10) + ' g';
        result.push(t.names[code] + ' ' + amount);
      }
      return result.join(' · ');
    }

    function componentNote(group, day) {
      const part = m.components[group.component];
      if (group.first !== day) {
        return m.componentSaved.replace('{part}', part).replace('{day}', group.first + 1);
      }
      const days = Array.from({ length: group.last - day }, (_, i) => day + i + 2);
      const start = days.length === 1 ? m.componentNext : m.componentStart;
      return start.replace('{part}', part)
        .replace('{days}', days.join(m.dayJoin));
    }

    function render() {
      const { menu, days } = read();
      if (!menu) return;
      const summary = menu.preset
        ? [m.everyday[menu.preset], label('days', days), label('people', menu.people), label('goal', menu.goal)]
        : Object.keys(fields).map(key => label(key, key === 'days' ? days : menu[key]));
      $('menu-summary').textContent = summary.join('  ·  ') +
        (menu.kcal === currentEnergy() ? '' : ' — ' + m.editedProfile);
      const all = menu.meals.flat().flatMap(meal => meal?.ingredients || []);
      $('menu-average').replaceChildren(el('span', 'label', m.perDay + ' · ' + m.recipeOnly),
        el('strong', '', nutrientText(all, days)));
      const grid = $('menu-grid');
      const header = el('div', 'meal-head');
      header.setAttribute('aria-hidden', 'true');
      header.append(el('span', '', m.day), ...m.slots.map(slot => el('span', '', slot)));
      grid.replaceChildren(header);
      $('batch-note').hidden = true;
      for (const [day, meals] of menu.meals.entries()) {
        const row = el('section', 'meal-day');
        const title = el('h3', '', dayLabel(day));
        title.append(el('small', '', kcal(meals.flatMap(meal => meal?.ingredients || []))));
        row.append(title);
        meals.forEach((meal, slot) => {
          const recipe = meal && index.get(meal.recipe);
          const cell = button('', 'meal-cell', () => openRecipe(day, slot));
          cell.dataset.day = day;
          cell.dataset.slot = slot;
          cell.setAttribute('aria-haspopup', 'dialog');
          const title = recipe ? recipe.title : '+ ' + m.add;
          cell.setAttribute('aria-label', [dayLabel(day), m.slots[slot], title].join(' · '));
          cell.append(el('span', 'meal-slot', m.slots[slot]), el('strong', '', title));
          if (meal) {
            const batch = MealPlan.batch(menu, day, slot);
            const group = MealPlan.preparation(menu, index, day, slot);
            const minutes = group && group.first !== day ? recipe.quick : recipe.minutes;
            const time = batch < 0 ? '' : ' · ' + minutes + ' min';
            cell.append(el('small', '', kcal(meal.ingredients) + time));
            if (batch || group) {
              $('batch-note').hidden = false;
              const note = group ? componentNote(group, day) : (batch > 0 ? m.next : m.saved) + ' ' + (day + 1 + batch);
              cell.append(el('span', 'batch', note));
              cell.setAttribute('aria-label', cell.getAttribute('aria-label') + ' · ' + note);
            }
          }
          row.append(cell);
        });
        grid.append(row);
      }
    }

    function refresh() {
      if (!form.hidden) prepare();
      render();
    }

    function draft() {
      return {
        recipe: choice.value,
        ingredients: editor.inputs.map(({ code, input }) => [code, input.valueAsNumber])
      };
    }

    function showAmounts() {
      const { day, slot, inputs } = editor;
      const { menu } = read();
      const valid = inputs.every(({ input }) => input.validity.valid);
      const meal = draft();
      const meals = menu.meals.map(row => row.slice());
      meals[day][slot] = meal;
      const batch = valid ? MealPlan.batch({ meals }, day, slot) : 0;
      const group = valid && MealPlan.preparation({ meals }, index, day, slot);
      const saved = group && group.first !== day;
      const recipe = index.get(meal.recipe);
      const minutes = saved ? recipe.quick : recipe.minutes;
      $('recipe-meta').textContent = [m.diet[recipe.diet], label('budget', recipe.budget), minutes + ' min'].join(' · ');
      $('recipe-steps').textContent = saved ? recipe.reheat : recipe.steps;
      const servings = menu.people * (batch === 1 ? 2 : 1);
      const batchNote = $('recipe-batch');
      batchNote.hidden = !batch && !group;
      batchNote.textContent = group ? componentNote(group, day) + '. ' + (saved ? m.useHelp : m.sharedHelp) :
        batch < 0 ? m.leftover :
        m.make + ' ' + servings + ' ' + m.servings + '. ' + m.safe;
      $('recipe-nutrients').textContent = valid
        ? m.portionTitle + ' · ' + nutrientText(meal.ingredients) : t.invalid;
      $('prep-total').textContent = group ? m.cookToday : batch === 1 ? m.make + ' ' + servings : m.household;
      for (const { code, input, total } of inputs) {
        const shared = group && group.codes.has(code);
        if (shared && saved) {
          total.textContent = m.included;
          continue;
        }
        const grams = input.valueAsNumber * servings * (shared ? group.last - group.first + 1 : 1);
        const pack = t.packs[code];
        const equivalent = pack?.[0] === 'egg' ? ' · ' + grams / pack[2] + ' ' + m.egg :
          pack?.[0] === 'ml' ? ' · ≈ ' + fmt(Math.round(grams / pack[2])) + ' ml' : '';
        total.textContent = input.validity.valid ? fmt(grams) + ' g' + equivalent : '—';
      }
    }

    function fillRecipe(meal) {
      const recipe = index.get(meal.recipe);
      choice.value = recipe.id;
      $('recipe-error').textContent = '';
      const list = $('recipe-ingredients');
      const header = el('div', 'recipe-row recipe-labels');
      const amount = el('span');
      amount.id = 'prep-total';
      header.append(el('span', '', ''), el('span', '', m.each + ' (g)'), amount);
      list.replaceChildren(header);
      editor.inputs = meal.ingredients.map(([code, grams]) => {
        const row = el('div', 'recipe-row');
        const name = (code === 'E401000' && recipe.pasta ? recipe.pasta + ' · ' : '') +
          db.foods.get(code)[lang] + (code === 'E111100' ? ' · ' + m.eggNote : '');
        const input = el('input', 'mo-input grams');
        input.type = 'number';
        input.inputMode = 'numeric';
        input.required = true;
        input.step = input.min = MealSchedule.gramStep(code);
        input.max = MealPlan.maxIngredient;
        input.value = grams;
        input.setAttribute('aria-label', name + ' · ' + m.perBasket);
        input.addEventListener('input', showAmounts);
        const total = el('strong');
        row.append(el('span', '', name), input, total);
        list.append(row);
        return { code, input, total };
      });
      showAmounts();
    }

    function openRecipe(day, slot) {
      Object.assign(editor, { day, slot });
      const { menu } = read();
      const selected = menu.meals[day][slot];
      $('recipe-title').textContent = dayLabel(day) + ' · ' + m.slots[slot];
      $('remove-meal').hidden = !selected;
      const alternatives = recipes.filter(recipe => MealSchedule.allowed(recipe, menu.pattern, slot));
      alternatives.sort((a, b) => a.title.localeCompare(b.title, lang));
      choice.replaceChildren(...alternatives.map(r => new Option(r.title, r.id)));
      fillRecipe(selected || MealSchedule.scale(alternatives[0], 1));
      dialog.showModal();
      dialog.scrollTop = 0;
    }

    function save(meal) {
      const { day, slot } = editor;
      try {
        const next = MealPlan.edit(read(), day, slot, meal, NutritionPlan.maxGrams);
        dialog.close();
        commit(next, 'edit');
        $('menu-grid').querySelector('[data-day="' + day + '"][data-slot="' + slot + '"]').focus({ preventScroll: true });
      } catch (error) {
        $('recipe-error').textContent = t.errors[error.message] || t.invalid;
      }
    }

    choice.addEventListener('change', () => {
      const { day, slot } = editor;
      const original = read().menu.meals[day][slot];
      const recipe = index.get(choice.value);
      if (original?.recipe === recipe.id) return fillRecipe(original);
      // A replacement aims for the energy of the meal being replaced.
      const factor = original ? MealSchedule.energy(db, original.ingredients) / MealSchedule.energy(db, recipe.ingredients) : 1;
      fillRecipe(MealSchedule.scale(recipe, MealSchedule.portionFactor(factor)));
    });
    $('recipe-defaults').addEventListener('click', () => fillRecipe(MealSchedule.scale(index.get(choice.value), 1)));
    $('recipe-form').addEventListener('submit', event => { event.preventDefault(); save(draft()); });
    $('remove-meal').addEventListener('click', () => save(null));
    $('open-basket').addEventListener('click', () => go('basket'));
    $('change-presets').addEventListener('click', () => { configure(true); preset.focus(); });
    $('cancel-presets').addEventListener('click', () => { configure(false); $('change-presets').focus(); });
    form.addEventListener('change', prepare);
    form.addEventListener('submit', event => {
      event.preventDefault();
      prepare();
      commit(proposed, resizing ? 'resize' : 'build');
    });

    return {
      load() { configure(!read().menu); render(); },
      refresh
    };
  }

  return { create };
})();
