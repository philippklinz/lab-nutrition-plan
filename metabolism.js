// Ordinal teaching model. Inputs are independent snapshots, not rates or concentrations.
(() => {
  'use strict';

  function response({ glucose, insulin, activity, stock }) {
    // Rows: glucose supply. Columns: combined stimulus for transporter recruitment.
    const recruitment = Math.min(2, insulin + activity);
    const uptake = [[0, 0, 1], [0, 1, 2], [1, 2, 3]][glucose][recruitment];
    const signal = (insulin > 0 ? 1 : 0) + (activity > 0 ? 2 : 0);
    const demand = activity;

    // Do not infer net storage when the cues are mixed. Respect both storage limits.
    const canStore = activity === 0 && insulin > 0 && glucose > 0;
    const drawsOnStock = activity === 2 || (activity === 1 && glucose === 0 && insulin === 0);
    let trend = 'uncertain';
    if (canStore) trend = stock === 2 ? 'full' : 'build';
    else if (drawsOnStock) trend = stock === 0 ? 'empty' : 'release';
    else if (stock === 0) trend = 'empty';
    else if (stock === 2) trend = 'full';
    const reserve = ['build', 'release', 'uncertain', 'full', 'empty'].indexOf(trend);
    return { uptake, signal, demand, recruitment, trend, reserve };
  }

  const bench = document.querySelector('.workbench');
  const menu = document.querySelector('.modes');
  const chapterBar = document.querySelector('.chapter-nav');
  const diagram = bench.querySelector('.diagram');
  const picker = bench.querySelector('.picker');
  const selector = picker.querySelector('select');
  const motion = bench.querySelector('.motion');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const panels = new Map([...bench.querySelectorAll('.reader > [id]')].map(node => [node.id, node]));
  const tags = [...diagram.querySelectorAll('.tag')];
  const marks = [...diagram.querySelectorAll('[data-station]')];
  const structures = [...diagram.querySelectorAll('[data-site]')];
  const streams = [...diagram.querySelectorAll('[data-flow]')];
  const preset = bench.querySelector('.preset select');
  const sliders = [...bench.querySelectorAll('.dial input')];
  const defaults = sliders.map(input => input.defaultValue).join('');
  const settingsCode = () => sliders.map(input => input.value).join('');

  function displayChoice(parent, index) {
    for (const [i, child] of Array.from(parent.children).entries()) child.hidden = i !== index;
  }

  function runExperiment() {
    const inputs = {};
    for (const slider of sliders) {
      const value = slider.valueAsNumber;
      const output = slider.parentElement.querySelector('output');
      displayChoice(output, value);
      slider.setAttribute('aria-valuetext', output.children[value].textContent);
      inputs[slider.name] = value;
    }
    const code = settingsCode();
    preset.value = [...preset.options].some(o => o.value === code) ? code : '';
    const result = response(inputs);
    for (const output of bench.querySelectorAll('[data-result]')) {
      displayChoice(output, result[output.dataset.result]);
    }
    displayChoice(bench.querySelector('[data-finding="uptake"]'), result.signal);
    displayChoice(bench.querySelector('[data-finding="reserve"]'), result.reserve);
    bench.querySelector('.limited').hidden = inputs.glucose !== 0;
    diagram.dataset.stock = inputs.stock;
    diagram.dataset.supply = inputs.glucose;
    diagram.dataset.recruitment = result.recruitment;

    const emphasis = {
      uptake: result.uptake + 1,
      build: result.trend === 'build' ? 3 : 0,
      release: result.trend === 'release' ? 3 : 0,
      glycolysis: Math.min(inputs.activity + 1, result.uptake + 1 + (result.trend === 'release' ? 2 : 0)),
      work: result.demand + 1
    };
    for (const stream of streams) stream.dataset.level = emphasis[stream.dataset.flow];
  }

  function show(key) {
    const settings = /^experiment-([012]{4})$/.exec(key);
    const id = settings ? 'experiment' : panels.has(key) ? key : 'capillary';
    const panel = panels.get(id);
    const mode = panel.dataset.lesson || 'experiment';
    const experiment = mode === 'experiment';
    bench.dataset.mode = mode;
    for (const item of panels.values()) item.hidden = item !== panel;
    for (const link of menu.querySelectorAll('a')) {
      if (link.dataset.mode === mode) {
        link.setAttribute('aria-current', 'location');
        link.hash = id;
      } else {
        link.removeAttribute('aria-current');
      }
    }
    bench.querySelector('.response').hidden = !experiment;
    picker.hidden = experiment;
    for (const mark of marks) {
      const selected = mark.dataset.station === id;
      mark.classList.toggle('selected', selected);
      if (mark.matches('a')) {
        if (selected) mark.setAttribute('aria-current', 'location');
        else mark.removeAttribute('aria-current');
      }
    }
    const site = tags.find(tag => tag.dataset.station === id)?.dataset.target;
    for (const part of structures) part.classList.toggle('lit', part.dataset.site === site);
    for (const stream of streams) {
      const selected = stream.dataset.flow === id || (id === 'respiration' && stream.dataset.flow === 'work');
      stream.classList.toggle('lit', selected);
    }
    if (experiment) {
      if (settings) sliders.forEach((slider, i) => { slider.value = settings[1][i]; });
      runExperiment();
    } else {
      selector.value = id;
    }
    return panel;
  }

  function remember(key, replace = false) {
    if (location.hash === '#' + key) return;
    try {
      if (replace) history.replaceState(null, '', '#' + key);
      else history.pushState(null, '', '#' + key);
    } catch {
      location.hash = key;
    }
  }

  function navigate(key, source) {
    const panel = show(key);
    const experiment = panel.id === 'experiment';
    remember(experiment ? 'experiment-' + settingsCode() : panel.id);
    if (source.hasAttribute('data-muscle-link')) {
      menu.scrollIntoView({ block: 'start' });
      panel.querySelector('h2').focus({ preventScroll: true });
      return;
    }
    const step = source.closest('.step-controls');
    const onMap = diagram.contains(source);
    if (step || onMap) panel.querySelector('h2').focus({ preventScroll: true });
    const stacked = panel.getBoundingClientRect().top >= diagram.getBoundingClientRect().bottom;
    if (stacked && (step || onMap) && !experiment) {
      panel.scrollIntoView({ block: 'start' });
    } else if ((experiment && bench.getBoundingClientRect().bottom > window.innerHeight)
        || (menu.getBoundingClientRect().top < chapterBar.offsetHeight && source !== selector)) {
      menu.scrollIntoView({ block: 'start' });
    }
  }

  document.querySelector('.metabolism').addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button !== 0) return;
    const target = event.target.closest('[data-muscle-link], .modes a, .step-controls a, [data-station], [data-site], [data-flow]');
    if (!target) return;
    const { mode } = bench.dataset;
    let key = target.dataset.station;
    if (target.matches('a')) key = target.hash.slice(1);
    else if (mode === 'cell' && target.dataset.site) key = target.dataset.site;
    else if (mode === 'pathways' && target.dataset.flow) key = target.dataset.flow;
    else if (mode === 'pathways' && target.dataset.site) {
      key = tags.find(tag => tag.dataset.group === mode && tag.dataset.target === target.dataset.site)?.dataset.station || 'uptake';
    }
    if (!key) return;
    event.preventDefault();
    navigate(key, target);
  });
  selector.addEventListener('change', () => navigate(selector.value, selector));
  function updateExperiment() {
    runExperiment();
    remember('experiment-' + settingsCode(), true);
  }
  for (const input of sliders) input.addEventListener('input', updateExperiment);
  function loadPreset(code) {
    sliders.forEach((slider, i) => { slider.value = code[i]; });
    updateExperiment();
  }
  preset.addEventListener('change', () => loadPreset(preset.value));
  bench.querySelector('.reset').addEventListener('click', () => loadPreset(defaults));

  function setMotion(playing) {
    bench.classList.toggle('playing', playing);
    motion.querySelector('span').textContent = playing ? motion.dataset.pause : motion.dataset.play;
  }
  setMotion(!reduced.matches);
  motion.addEventListener('click', () => setMotion(!bench.classList.contains('playing')));
  reduced.addEventListener('change', () => setMotion(!reduced.matches));
  motion.hidden = false;
  bench.querySelector('.settings').hidden = false;
  bench.classList.add('interactive');
  // Chapter jumps leave the selected muscle station and the experiment intact.
  function followStation() {
    const key = location.hash.slice(1);
    if (!panels.has(key) && !/^experiment-[012]{4}$/.test(key)) return;
    show(key);
    menu.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  show('capillary');
  window.addEventListener('hashchange', followStation);
  window.addEventListener('load', followStation, { once: true });
})();
