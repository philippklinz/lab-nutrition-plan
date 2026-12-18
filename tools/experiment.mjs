// Shared presentation for numeric investigations.
// Keep the default values, units and solutions available without a script.
export function experiment(c,id,prefix,model,draw) {
  const format = model.formatter(c.lang);
  const controls = model.controls[id];
  const copy = c.exercises[id];
  const values = model.initial(id);
  const results = model.calculate[id](values);
  const plot = draw(values,results);
  const rows = Object.entries(results).map(([key,value]) =>
    `<div><dt>${copy[key]}</dt><dd><span data-reading="${key}">${format(value)}</span> ${model.units[id][key]}</dd></div>`);
  const inputs = controls.map(({key,min,max,value,step,unit})=>{
    const ref = `control-${id}-${key}`;
    return `<div class="${prefix}-dial">
      <label for="${ref}">${copy[key]}</label><output for="${ref}">${format(value)} ${unit}</output>
      <input id="${ref}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-key="${key}" data-unit="${unit}" autocomplete="off"></div>`;
  });
  const fallback = controls.map(({key,value,unit})=>copy[key]+' '+format(value)+' '+unit).join(' · ');
  return {
    interactive:true, stepsBeside:3,
    plate:`${plot}
      <noscript>${fallback}</noscript>
      <dl class="${prefix}-results" aria-live="polite">${rows.join('')}</dl>
      <div data-adjust="${id}" hidden>
        <p><strong>${c.tryIt}</strong> ${copy.task}</p>
        ${inputs.join('\n        ')}
        <button type="button" class="mo-btn" data-initial>${c.reset}</button>
      </div>
      <details class="${prefix}-solution"><summary>${c.interpret}</summary><p>${copy.solution}</p></details>`
  };
}

// Switching views changes the representation without changing model inputs.
export function gallery(c,id,prefix,draw) {
  const [instruction,labels,...views]=c.figures[id];
  const buttons=views.map(([name],i)=>`<button type="button" class="mo-btn" data-view="${i}" aria-controls="scene-${id}-${i}">${name}</button>`);
  const frames=views.map(([name,caption],i)=>
    `<div data-scene="${i}" id="scene-${id}-${i}">
      ${draw(labels,i)}<p><strong>${name}</strong> · ${caption}</p>
    </div>`);
  return {plate:`<figcaption><strong>${c.observe}</strong> ${instruction}</figcaption>
    <div class="${prefix}-views" hidden>${buttons.join('')}</div>
    ${frames.join('\n    ')}`};
}
