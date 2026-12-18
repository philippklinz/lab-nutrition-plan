// Enhance static, fully rendered figures only after both calculation and chart code load.
function mountExperiments(model, charts) {
  'use strict';
  for (const views of document.querySelectorAll('.digestive-views, .vitamin-views, .mineral-views, .fibre-views, .water-views, .requirements-views')) {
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
  const format = model.formatter(document.documentElement.lang);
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
      const result = model.calculate[id](values);
      for (const span of readings) span.textContent = format(result[span.dataset.reading]);
      overlay.innerHTML = charts[id](values,result);
    }
    controls.addEventListener('input',update);
    controls.querySelector('[data-initial]').addEventListener('click',() => {
      for (const input of inputs) input.value = input.defaultValue;
      update();
    });
    controls.hidden = false;
    update();
  }
}
