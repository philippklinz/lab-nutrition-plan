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

  function setupTest(level) {
    const tasks = all(level,'.exam-question');
    const results = level.querySelector('.exam-results');
    const progress = level.querySelector('[data-progress]');
    const mark = level.querySelector('[data-mark]');
    const notice = level.querySelector('[data-confirm]');
    const clear = level.querySelector('[data-clear]');
    const manual = all(level,'[data-point]');
    const total = tasks.filter(task=>!task.querySelector('textarea')).length;
    const marks = level.querySelector('[data-marks]');
    let scored = false;
    let automatic = 0;

    function answer(task) {
      return task.querySelector('input:checked:not([data-point]), textarea, .numeric')?.value.trim() || '';
    }
    function count() {
      progress.textContent = tasks.filter(task=>answer(task)).length + ' / ' + tasks.length;
      mark.disabled = !tasks.some(task=>answer(task));
    }
    function score() {
      const self = manual.filter(box=>box.checked).length;
      const sum = automatic+self;
      for(const row of tasks) {
        const points = all(row,'[data-point]');
        if(points.length) row.querySelector('[data-tally]').textContent =
          points.filter(el=>el.checked).length+' / '+points.length;
      }
      results.querySelector('[data-auto]').textContent = automatic+' / '+total;
      results.querySelector('[data-self]').textContent = self+' / '+manual.length;
      const summary = sum+' / '+(total+manual.length)+' · '+fmt(100*sum/(total+manual.length),1)+' %';
      results.querySelector('[data-total]').textContent = summary;
      marks.querySelector('span').textContent = summary;
    }
    function evaluate() {
      for(const field of all(level,'.numeric')) {
        if(field.value.trim() && !Number.isFinite(m.number(field.value))) {
          field.setCustomValidity(level.dataset.invalid);
          field.reportValidity();
          field.focus();
          return;
        }
      }
      automatic = 0;
      for(const task of tasks) {
        const value = answer(task);
        const response = task.querySelector('[data-feedback]');
        const criteria = all(task,'[data-point]');
        const input = task.querySelector('.numeric');
        const status = task.querySelector('[data-status]');
        if(!value) status.textContent = level.dataset.empty;
        else if(criteria.length) status.textContent = level.dataset.manual;
        else {
          const right = input ?
            m.within(value, Number(input.dataset.answer),Number(input.dataset.tolerance)) :
            value===task.dataset.correct;
          if(right) automatic++;
          status.textContent = right ? level.dataset.correct : level.dataset.incorrect;
        }
        for(const box of criteria) box.disabled = !value;
        task.querySelector('fieldset').disabled = true;
        response.hidden = false;
        response.open = true;
      }
      scored = true;
      mark.hidden = notice.hidden = true;
      results.hidden = marks.hidden = false;
      score();
      results.focus();
    }

    function edit(reset) {
      scored = false;
      for(const task of tasks) {
        task.querySelector('fieldset').disabled = false;
        const feedback = task.querySelector('[data-feedback]');
        feedback.open = false;
        feedback.hidden = true;
        if(reset) {
          for(const input of all(task,'input:not([type=radio]),textarea')) {
            if(input.type!=='checkbox') input.value = '';
            input.setCustomValidity('');
          }
          for(const radio of all(task,'input[type=radio]')) radio.checked = false;
        }
      }
      for(const box of manual) box.checked = false;
      notice.hidden = results.hidden = marks.hidden = true;
      mark.hidden = false;
      count();
      level.querySelector('summary').focus();
    }
    for(const feedback of all(level,'[data-feedback]')) feedback.hidden = true;
    for(const element of all(level,'[data-enhanced]')) element.hidden = false;
    level.addEventListener('input',event=>{
      event.target.setCustomValidity?.('');
      if(scored) score();
      else count();
    });
    mark.addEventListener('click',evaluate);
    level.querySelector('[data-edit]').addEventListener('click',()=>edit(false));
    clear.addEventListener('click',()=>{
      notice.hidden = false;
      notice.querySelector('[data-cancel]').focus();
    });
    notice.querySelector('[data-cancel]').addEventListener('click',()=>{
      notice.hidden = true;
      clear.focus();
    });
    notice.querySelector('[data-restart]').addEventListener('click',()=>edit(true));
    count();
  }
  for(const node of all(document,'[data-experiment]')) setupExperiment(node);
  for(const level of all(document,'.exam-level')) setupTest(level);
})();
