/* global Fats */
(() => {
  'use strict';
  const display = new Intl.NumberFormat(document.documentElement.lang, {maximumFractionDigits:2});
  const grams = value => display.format(value) + ' g';

  function views(stage) {
    const buttons = stage.querySelectorAll('[data-view]');
    const panels = stage.querySelectorAll('[data-caption], [data-plate]');
    function choose(current) {
      for (const button of buttons) button.setAttribute('aria-pressed', String(current === button));
      for (const panel of panels) {
        panel.hidden = (panel.dataset.plate ?? panel.dataset.caption) !== current.dataset.view;
      }
    }
    for (const button of buttons) button.addEventListener('click', () => choose(button));
    choose(buttons[0]);
  }

  function saturation(stage, {carbons, bonds}) {
    const acid = Fats.acid(carbons,bonds);
    for (const label of stage.querySelectorAll('[data-class]')) {
      label.hidden = Number(label.dataset.class) !== Math.min(bonds,2);
    }
    const result = { ...acid };
    acid.groups.forEach((value,i) => { result['group'+i] = value; });
    return result;
  }

  function melting(stage, {temperature}) {
    const phases = Fats.phases(temperature);
    stage.style.setProperty('--reading',temperature * 100 / 80 + '%');
    stage.querySelectorAll('[data-phase]').forEach((sample,i)=>{
      sample.dataset.phase = phases[i];
      for (const tag of sample.querySelectorAll('[data-state]')) {
        tag.hidden = tag.dataset.state !== phases[i];
      }
    });
    return {degrees:temperature + ' °C'};
  }

  function oxidation(stage, {initial}, cycles) {
    const state = Fats.oxidize(initial,cycles);
    stage.querySelectorAll('.carbon-pairs i').forEach((pair,i)=>{
      pair.hidden = i >= initial / 2;
      pair.classList.toggle('released', i < state.acetyl);
    });
    for (const button of stage.querySelectorAll('[data-step], [data-finish]')) {
      button.disabled = cycles === state.limit;
    }
    return { ...state, cycles };
  }

  function portion(stage, {share, grams: mass}) {
    const mix = Fats.blend(mass,share);
    const result = { butter:grams(mix.butter), oil:grams(mix.oil), energy:`${mix.kJ} kJ · ${mix.kcal} kcal` };
    for (const bar of stage.querySelectorAll('[data-nutrient]')) {
      const key = bar.dataset.nutrient;
      const value = mix.values[key];
      result[key] = grams(value);
      bar.querySelector('[aria-hidden] span').style.width = 100 * value / mass + '%';
    }
    return result;
  }

  function experiment(stage, calculate) {
    const inputs = stage.querySelectorAll('input');
    const presets = stage.querySelectorAll('[data-set]');
    const presetInput = stage.querySelector('#temperature, #share');
    let cycles = 0;
    function render() {
      const values = {};
      for (const input of inputs) {
        const value = input.valueAsNumber;
        const reading = display.format(value) + input.dataset.unit;
        values[input.id] = value;
        input.setAttribute('aria-valuetext',reading);
        stage.querySelector(`output[for="${input.id}"]`).value = reading;
      }
      for (const button of presets) {
        button.setAttribute('aria-pressed',String(button.dataset.set === presetInput.value));
      }
      const result = calculate(stage,values,cycles);
      for (const target of stage.querySelectorAll('[data-result]')) {
        target.textContent = result[target.dataset.result];
      }
    }
    stage.addEventListener('input',()=>{
      cycles = 0;
      render();
    });
    for (const button of presets) {
      button.addEventListener('click',()=>{
        presetInput.value = button.dataset.set;
        render();
      });
    }
    stage.querySelector('[data-reset]')?.addEventListener('click',()=>{
      cycles = 0;
      for (const input of inputs) input.value = input.defaultValue;
      render();
    });
    stage.querySelector('[data-step]')?.addEventListener('click',()=>{
      cycles++;
      render();
    });
    stage.querySelector('[data-finish]')?.addEventListener('click',()=>{
      cycles = Fats.oxidize(stage.querySelector('#initial').valueAsNumber,0).limit;
      render();
    });
    render();
  }

  const models = { saturation, melting, oxidation, portion };
  for (const stage of document.querySelectorAll('.fat-stage')) {
    const calculate = models[stage.closest('.chapter').id];
    if (calculate) experiment(stage,calculate);
    else views(stage);
    stage.querySelector('[data-controls]').hidden = false;
  }
})();
