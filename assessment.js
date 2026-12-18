// Both courses mark answers on the page. No responses leave the document.
(() => {
  'use strict';

  function number(input) {
    const standard = input.trim().replace('−','-').replace(',','.');
    return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(standard) ? Number(standard) : NaN;
  }
  function within(input, answer, tolerance) {
    const n = number(input);
    return Number.isFinite(n) && Math.abs(n-answer) <= tolerance + Number.EPSILON*Math.max(1,Math.abs(answer));
  }

  if (typeof module !== 'undefined') module.exports = { number, within };
  if (typeof document === 'undefined') return;

  const language = document.documentElement.lang;
  const fmt = (n, precision=2) => n.toLocaleString(language,{maximumFractionDigits:precision});
  const all = (root, selector) => Array.from(root.querySelectorAll(selector));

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
        if(field.value.trim() && !Number.isFinite(number(field.value))) {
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
            within(value, Number(input.dataset.answer),Number(input.dataset.tolerance)) :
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
  for(const level of all(document,'.exam-level')) setupTest(level);
})();
