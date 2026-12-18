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

  function exercise(stage,values) {
    const id = stage.closest('.chapter').id;
    const output = Fats.exercises[id](values);
    if (id === 'acid') {
      const x = 52+85*(values.ph-2.8);
      const y = 179-1.42*output.ionised;
      stage.querySelector('[data-ph]').setAttribute('transform',`translate(${x} ${y})`);
    }
    if (id === 'delivery') {
      stage.querySelector('[data-tracer]').setAttribute('points',Fats.tracer(values.clearance).join(' '));
    }
    if (id === 'evidence') {
      const {expected,lower,upper} = output;
      stage.querySelector('[data-baseline]').setAttribute('width',values.baseline);
      stage.querySelector('[data-interval]').setAttribute('d',`M${lower} 97v18m0 -9H${upper}m0 -9v18`);
      stage.querySelector('[data-estimate]').setAttribute('cx',expected);
    }
    if (id === 'emulsion') {
      for (const layer of stage.querySelectorAll('[data-division]')) {
        layer.setAttribute('opacity',Number(layer.dataset.division) === values.division ? 1 : 0);
      }
    }
    if (id === 'conclusion') {
      stage.querySelector('[data-time]').setAttribute('transform',`translate(${74+72*values.hour} 0)`);
    }
    return Object.fromEntries(Object.entries(output).map(([key,value])=>[key,display.format(value)]));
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
    const controls = stage.querySelector('[data-controls]');
    if (!controls) continue;
    const id = stage.closest('.chapter').id;
    const calculate = Fats.exercises[id] ? exercise : models[id];
    if (calculate) experiment(stage,calculate);
    else views(stage);
    controls.hidden = false;
  }
})();
