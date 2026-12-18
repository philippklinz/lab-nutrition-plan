/* global ProteinLab */
(() => {
  'use strict';
  const m = ProteinLab;
  const language = document.documentElement.lang;
  const fmt = (n, precision=2) => n.toLocaleString(language,{maximumFractionDigits:precision});
  const all = (root, selector) => Array.from(root.querySelectorAll(selector));

  function setupExperiment(stage) {
    const id = stage.closest('.chapter').id;
    const plot = stage.querySelector('svg[data-top]');
    const inputs = all(stage,'input[type="range"]');
    const outputs = all(stage,'[data-result]');
    const triplet = stage.querySelector('#codon');
    const chain = stage.querySelector('.sequence');
    let codes = 'GAS';
    function update() {
      const values = inputs.map(el => {
        const val = el.valueAsNumber;
        const text = [fmt(val),el.dataset.unit].filter(Boolean).join(' ');
        el.setAttribute('aria-valuetext',text);
        stage.querySelector(`[for="${el.id}"].protein-value`).value = text;
        return val;
      });
      let result;
      if (plot) {
        const [slider] = inputs;
        const x = 53 + 343*(values[0]-Number(slider.min))/(Number(slider.max)-Number(slider.min));
        result = m.curves[id](values[0]);
        const top = Number(plot.dataset.top), bottom = Number(plot.dataset.bottom);
        plot.querySelector('[data-cursor]').setAttribute('transform', `translate(${x} 0)`);
        all(plot,'circle').forEach((marker,i) => {
          marker.setAttribute('cx',x);
          marker.setAttribute('cy',219 - 170*(result[i]-bottom)/(top-bottom));
        });
        if (id==='quality') result.push(Math.min(...result));
      } else if (chain) {
        chain.replaceChildren(...[...codes].map(code => {
          const node = document.createElement('span');
          node.textContent = code;
          return node;
        }));
        for (const add of all(stage,'[data-add]')) add.disabled = codes.length>=8;
        stage.querySelector('[data-pop]').disabled = codes.length<=1;
        result = m.peptide(codes);
      } else if (triplet) {
        const protein = m.translate(triplet.value);
        all(stage,'[data-triplet]')[1].textContent = triplet.value;
        all(stage,'[data-product]').forEach((el,i) => {
          el.textContent = protein[i] || (i===protein.length ? triplet.dataset.stop : '–');
          el.classList.toggle('stop', i===protein.length);
        });
        stage.querySelector('[data-chain]').textContent = protein.join('–');
        return;
      } else {
        result = m[id](...values);
      }
      outputs.forEach((el,i)=> { el.textContent = fmt(result[i],Number(el.dataset.result)); });
    }

    stage.addEventListener('input',update);
    stage.addEventListener('click',e=>{
      const button = e.target.closest('button');
      if(!button) return;
      if(button.hasAttribute('data-reset')) {
        for(const input of inputs) input.value = input.defaultValue;
        if(triplet) triplet.selectedIndex = 0;
        codes = 'GAS';
      }
      if(button.hasAttribute('data-pop')) codes = codes.slice(0,-1);
      if(button.dataset.add) codes += button.dataset.add;
      update();
    });
    update();
    stage.querySelector('[data-controls]').hidden = false;
  }

  for(const node of all(document,'[data-experiment]')) setupExperiment(node);
})();
