/* global Carbohydrates */
(() => {
  'use strict';
  const model = Carbohydrates;
  const grams = model.formatGrams(document.documentElement.lang);
  const mark = (buttons, active) => {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button === active));
  };

  function enzymeTrial(stage) {
    const enzymes = stage.querySelectorAll('[data-enzyme]');
    const result = stage.querySelector('.reaction');
    const initial = result.textContent;
    const found = new Set();
    let sugar;
    function reset() {
      found.clear();
      stage.classList.remove('split');
      mark(enzymes, null);
      result.textContent = initial;
    }
    for (const enzyme of enzymes) {
      enzyme.addEventListener('click', () => {
        mark(enzymes, enzyme);
        const products = model.cleave(sugar.substrate, enzyme.dataset.enzyme);
        stage.classList.toggle('split', Boolean(products));
        const { miss, hit, both, more } = result.dataset;
        result.textContent = products ? `${hit} ${sugar.products}.` : miss;
        if (products && sugar.substrate === 'maltose') {
          found.add(enzyme.dataset.enzyme);
          result.textContent += ' ' + (found.size === 2 ? both : more);
        }
      });
    }
    stage.querySelector('[data-restore]').addEventListener('click', reset);
    return choice => {
      sugar = choice.dataset;
      reset();
    };
  }

  function illustrations(stage) {
    const choices = stage.querySelectorAll('[data-view]');
    const panels = stage.querySelectorAll('[data-picture], [data-copy]');
    const trial = stage.querySelector('.assay') && enzymeTrial(stage);
    function select(choice) {
      mark(choices, choice);
      for (const panel of panels) {
        panel.hidden = (panel.dataset.picture ?? panel.dataset.copy) !== choice.dataset.view;
      }
      if (trial) trial(choice);
    }
    for (const choice of choices) choice.addEventListener('click', () => select(choice));
    select(choices[0]);
  }

  function hydrolysis(stage) {
    const size = stage.querySelector('input');
    const nodes = stage.querySelectorAll('.split-chain span');
    const cut = stage.querySelector('[data-cut]');
    const finish = stage.querySelector('[data-finish]');
    const rebuild = stage.querySelector('[data-rebuild]');
    let cuts;
    function render(count) {
      cuts = count;
      const length = size.valueAsNumber;
      const state = model.chain(length, cuts);
      const values = model.chainValues(state);
      stage.querySelector('output').value = length;
      nodes.forEach((node, i) => {
        node.hidden = i >= length;
        node.classList.toggle('separate', i <= cuts);
        node.classList.toggle('free', i < state.free);
      });
      for (const cell of stage.querySelectorAll('[data-quantity]')) {
        cell.textContent = values[cell.dataset.quantity];
      }
      cut.disabled = finish.disabled = !state.bonds;
      rebuild.disabled = !cuts;
      stage.querySelector('[data-complete]').hidden = Boolean(state.bonds);
    }
    size.addEventListener('input', () => render(0));
    cut.addEventListener('click', () => render(cuts + 1));
    finish.addEventListener('click', () => render(size.valueAsNumber - 1));
    rebuild.addEventListener('click', () => render(0));
    render(0);
  }

  function portions(stage) {
    const apple = stage.querySelector('#apple');
    const potato = stage.querySelector('#potato');
    function measure(input) {
      const amount = input.valueAsNumber;
      const chart = stage.querySelector(`[data-food="${input.id}"]`);
      const values = model.portion(input.id, amount);
      input.setAttribute('aria-valuetext', grams(amount));
      stage.querySelector(`output[for="${input.id}"]`).value = grams(amount);
      chart.querySelector('h3 span').textContent = grams(amount);
      stage.querySelector(`[data-sugar="${input.id}"]`).textContent = grams(values.sugars);
      for (const cell of chart.querySelectorAll('[data-value]')) {
        cell.textContent = grams(values[cell.dataset.value]);
      }
      for (const bar of chart.querySelectorAll('.carb-bar span')) {
        bar.style.width = model.barWidth(values[bar.className]);
      }
      return values.carbohydrate;
    }
    function render() {
      const difference = Math.abs(measure(apple) - measure(potato));
      stage.querySelector('[data-difference]').textContent = grams(difference);
      stage.querySelector('[data-matched]').hidden = potato.valueAsNumber !== model.matchPotato(apple.valueAsNumber);
    }
    stage.addEventListener('input', render);
    stage.querySelector('[data-match]').addEventListener('click', () => {
      potato.value = model.matchPotato(apple.valueAsNumber);
      render();
    });
    stage.querySelector('[data-reset]').addEventListener('click', () => {
      apple.value = potato.value = 100;
      render();
    });
    render();
  }

  for (const stage of document.querySelectorAll('.carb-stage')) {
    if (stage.querySelector('.split-chain')) hydrolysis(stage);
    else if (stage.querySelector('.food-chart')) portions(stage);
    else illustrations(stage);
    for (const controls of stage.querySelectorAll('[data-controls]')) controls.hidden = false;
  }
})();
