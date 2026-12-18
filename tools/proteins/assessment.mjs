import { chapterNumber, chapterOpening } from '../chapters.mjs';

function dataTable(rows) {
  const [headers,...body] = rows;
  return `<table class="exam-data">
    <thead><tr>${headers.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead>
    <tbody>${body.map(row=>`<tr>${row.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody>
  </table>`;
}

function response(t,task,id) {
  if(task.options) {
    return task.options.map((option,i)=>
      `<label class="exam-choice"><input type="radio" name="${id}" value="${i}">${option}</label>`
    ).join('\n');
  }
  if(task.rubric) return `<label>${t.answer}<textarea rows="4" class="mo-textarea"></textarea></label>`;
  return `<label class="exam-number">${t.answer}
    <input class="mo-input numeric" type="text" inputmode="decimal" autocomplete="off" spellcheck="false"
      data-answer="${task.answer}" data-tolerance="${task.tolerance}"> ${task.unit}</label>
    <small>${t.decimal}</small>`;
}

function question(t,level,task,i,chapters) {
  const index = chapters.findIndex(row=>row.id===task.chapter);
  if(index<0) throw new Error('Review target missing for '+task.chapter);
  const review = `${chapterNumber(index)} · ${chapters[index].short}`;
  const rubric = task.rubric ? `<div data-enhanced hidden>
      <h4>${t.flag} <span data-tally></span></h4>
      ${task.rubric.map(criterion=>`<label class="exam-choice"><input type="checkbox" data-point>${criterion}</label>`).join('\n')}
    </div>` : '';
  return `<div class="exam-question"${task.options ? ` data-correct="${task.correct}"` : ''}>
    <fieldset>
      <legend><span class="label">${t.item} ${chapterNumber(i)} / ${task.rubric?.length||1} P</span>${task.prompt}</legend>
      ${task.table ? dataTable(task.table) : ''}
      ${response(t,task,level.id+'-'+i)}
    </fieldset>
    <details data-feedback>
      <summary><span data-status></span>${t.sol}</summary>
      <p>${task.solution}</p>
      ${rubric}
      <a href="#${task.chapter}">${t.review} · ${review}</a>
    </details>
  </div>`;
}

function assessment(t,level,chapters) {
  const points = level.tasks.reduce((n,task)=>n+(task.rubric?.length||1),0);
  return `<details class="exam-level" id="test-${level.id}" data-manual="${t.self}" data-correct="${t.correct}"
      data-incorrect="${t.incorrect}" data-empty="${t.empty}" data-invalid="${t.invalid}">
    <summary>${level.title} <small>${level.tasks.length} ${t.tasks} · ${points} ${t.points}</small></summary>
    <div class="exam-body">
      <p>${level.intro}</p>
      <div class="exam-results" id="result-${level.id}" tabindex="-1" hidden>
        <h3>${t.result} · ${level.title}</h3>
        <dl aria-live="polite">
          <div><dt>${t.auto}</dt><dd data-auto></dd></div>
          <div><dt>${t.self}</dt><dd data-self></dd></div>
          <div><dt>${t.total}</dt><dd data-total></dd></div>
        </dl>
        <p>${t.hint}</p>
        <button type="button" class="mo-btn" data-edit>${t.retry}</button>
      </div>
      ${level.tasks.map((task,i)=>question(t,level,task,i,chapters)).join('\n')}
      <div data-enhanced hidden>
        <p>${t.progress} <strong data-progress></strong> · ${t.unanswered}</p>
        <div class="exam-actions">
          <button type="button" class="mo-btn mo-btn-primary" data-mark>${t.mark}</button>
          <a data-marks class="mo-btn mo-btn-primary" href="#result-${level.id}" hidden>${t.goBack} · <span></span></a>
          <button type="button" class="mo-btn" data-clear>${t.restart}</button>
          <div data-confirm hidden>
            <button type="button" class="mo-btn" data-cancel>${t.cancel}</button>
            <button type="button" class="mo-btn mo-btn-danger" data-restart>${t.clear}</button>
          </div>
        </div>
      </div>
    </div>
  </details>`;
}

export function finalTests(t,levels,chapters) {
  return `${chapterOpening('assessment','heading-assessment',chapters.length,t)}
    <div class="exam-list">${levels.map(level=>assessment(t,level,chapters)).join('\n')}</div>
  </section>`;
}
