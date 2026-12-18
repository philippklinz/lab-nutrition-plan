// The text and SVGs are present without JavaScript. Enhance the links into
// a single, reversible selection shared by the map, the menu and the reader.
(() => {
  'use strict';
  const masthead = document.querySelector('.masthead');
  const stage = document.querySelector('.explorer');
  const map = stage.querySelector('.map-frame');
  const labelButton = stage.querySelector('.toggle-labels');
  const picker = stage.querySelector('.picker');
  const select = picker.querySelector('select');
  const portraits = new Map([...stage.querySelectorAll('.portrait')].map(node => [node.id, node]));
  const marks = [...map.querySelectorAll('[data-organ]')];

  function show(id, focusHeading = false) {
    const current = portraits.get(id);
    if (!current) return;
    for (const article of portraits.values()) article.hidden = article !== current;
    for (const mark of marks) {
      const active = mark.dataset.organ === id;
      mark.classList.toggle('selected', active);
      if (mark.matches('a')) {
        if (active) mark.setAttribute('aria-current', 'location');
        else mark.removeAttribute('aria-current');
      }
    }
    select.value = id;
    if (focusHeading) current.querySelector('h2').focus({ preventScroll: true });
  }

  function choose(id, source) {
    if (!portraits.has(id)) return;
    if (location.hash !== '#' + id) {
      try {
        history.pushState(null, '', '#' + id);
      } catch {
        location.hash = id;
      }
    }
    const step = source.closest('.step-controls');
    show(id, !!step);
    const panel = portraits.get(id);
    const stacked = panel.getBoundingClientRect().top >= map.getBoundingClientRect().bottom;
    if (stacked && source !== select) {
      panel.scrollIntoView({ block: 'start' });
    } else if (step && panel.getBoundingClientRect().top < masthead.offsetHeight) {
      stage.scrollIntoView({ block: 'start' });
    }
  }

  stage.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const target = event.target.closest('[data-organ], .step-controls a');
    if (!target) return;
    event.preventDefault();
    choose(target.dataset.organ || target.hash.slice(1), target);
  });
  select.addEventListener('change', () => choose(select.value, select));
  labelButton.addEventListener('click', () => {
    const off = map.classList.toggle('unlabelled');
    labelButton.setAttribute('aria-pressed', String(!off));
  });

  // A chapter link should not change the selection inside the atlas.
  function fromLocation() {
    const id = location.hash.slice(1);
    if (!portraits.has(id)) return;
    show(id);
    stage.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  show(portraits.has(location.hash.slice(1)) ? location.hash.slice(1) : 'mouth');
  window.addEventListener('load', fromLocation, {once:true});
  labelButton.hidden = false;
  picker.hidden = false;
  stage.classList.add('interactive');
  window.addEventListener('hashchange', fromLocation);

  for (const views of document.querySelectorAll('.digestive-views')) {
    const scenes = views.closest('figure').querySelectorAll('[data-scene]');
    function selectView(index) {
      for (const button of views.children) {
        button.setAttribute('aria-pressed', button.dataset.view === index);
      }
      for (const scene of scenes) scene.hidden = scene.dataset.scene !== index;
    }
    views.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (button) selectView(button.dataset.view);
    });
    views.hidden = false;
    selectView('0');
  }

  // The initial SVG and readings work offline. Redraw only the variable layer.
  const format = DigestionModel.formatter(document.documentElement.lang);
  for (const controls of document.querySelectorAll('[data-adjust]')) {
    const id = controls.dataset.adjust;
    const plate = controls.closest('figure');
    const inputs = controls.querySelectorAll('input');
    const overlay = plate.querySelector('[data-overlay]');
    const readings = plate.querySelectorAll('[data-reading]');
    function update() {
      const values = {};
      for (const input of inputs) {
        values[input.dataset.key] = input.valueAsNumber;
        const label = (format(input.valueAsNumber)+' '+input.dataset.unit).trim();
        input.previousElementSibling.value = label;
        input.setAttribute('aria-valuetext',label);
      }
      const result = DigestionModel.calculate[id](values);
      for (const span of readings) span.textContent = format(result[span.dataset.reading]);
      overlay.innerHTML = DigestionCharts.charts[id](values,result);
    }
    controls.addEventListener('input',update);
    controls.querySelector('[data-initial]').addEventListener('click',() => {
      for (const input of inputs) input.value = input.defaultValue;
      update();
    });
    controls.hidden = false;
    update();
  }
})();
