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

  // Update only the geometry that changes, leaving axes and captions in place.
  function plot(stage,id,input,result) {
    const find = selector => stage.querySelector(selector);
    function marker(x,y) {
      find('[data-marker]').setAttribute('cx',x);
      find('[data-marker]').setAttribute('cy',y);
    }
    function line(name,points) {
      find(`[data-line="${name}"]`).setAttribute('points',points.join(' '));
    }
    switch (id) {
      case 'branching':
        for (const layer of stage.querySelectorAll('[data-branches]')) {
          layer.setAttribute('opacity',Number(layer.dataset.branches)===input.branches ? 1 : 0);
        }
        break;
      case 'kinetics':
        find('[data-enzyme-scale]').setAttribute('transform',`scale(1 ${input.enzyme/100})`);
        marker(58+10.5*input.substrate,201-.6*result.rate);
        break;
      case 'glucose':
        line('glucose',[[0,5],[10,result.concentration]]);
        marker(394,219-18*result.concentration);
        break;
      case 'curve': {
        const {points} = model.timeCourse(input);
        line('curve',points);
        find('[data-area]').setAttribute('points',points.map(([x,y])=>[x,Math.max(0,y)]).join(' '));
        for (const [x,y] of points) {
          if (x%30===0) find(`[data-sample="${x}"]`).setAttribute('cy',165-36*y);
        }
        break;
      }
      case 'load':
        line('load',[[0,0],[80,.8*input.gi]]);
        marker(58+4.2*input.available,201-1.8*result.load);
        break;
      case 'evidence': {
        const x = 42+1.9*(input.last-60);
        find('[data-pair="5"]').setAttribute('x2',x);
        find('[data-chilled="5"]').setAttribute('x',x-5);
        break;
      }
    }
  }

  function investigation(stage,id) {
    const fields = stage.querySelectorAll('input');
    const format = new Intl.NumberFormat(document.documentElement.lang, { maximumFractionDigits: id === 'atoms' ? 3 : 2 });
    function update() {
      const input = {};
      for (const field of fields) {
        const value = field.valueAsNumber;
        const reading = format.format(value)+field.dataset.unit;
        input[field.id] = value;
        field.setAttribute('aria-valuetext',reading);
        stage.querySelector(`output[for="${field.id}"]`).value = reading;
      }
      const result = model.exercises[id](input);
      plot(stage,id,input,result);
      for (const item of stage.querySelectorAll('[data-result]')) {
        item.textContent = format.format(result[item.dataset.result]);
      }
    }
    stage.addEventListener('input',update);
    stage.querySelector('[data-restore]').addEventListener('click',()=>{
      for (const field of fields) field.value = field.defaultValue;
      update();
    });
    update();
  }

  for (const stage of document.querySelectorAll('.carb-stage')) {
    const id = stage.closest('.chapter').id;
    if (model.exercises[id]) investigation(stage,id);
    else if (stage.querySelector('.split-chain')) hydrolysis(stage);
    else if (stage.querySelector('.food-chart')) portions(stage);
    else if (stage.querySelector('[data-view]')) illustrations(stage);
    for (const controls of stage.querySelectorAll('[data-controls]')) controls.hidden = false;
  }
})();
