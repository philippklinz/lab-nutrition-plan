import { courseFields } from './course.mjs';
import { cover, diagram, vial, plateFor, plotFor } from './fat-figures.mjs';
import model from '../fats-model.js';

const text = (key, value) => `<span data-result="${key}">${value}</span>`;
const button = (name, action) => `<button type="button" class="mo-btn" ${action}>${name}</button>`;
const buttons = items => `<div class="fat-buttons">${items.join('\n          ')}</div>`;

function range(id, title, min, max, value, step = 1, unit = '', lang = 'en') {
  return `<div class="fat-range">
        <label for="${id}">${title}</label><output for="${id}">${value.toLocaleString(lang)}${unit}</output>
        <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}" data-unit="${unit}">
      </div>`;
}

function illustrations(c, id, row) {
  const plates = [], controls = [];
  row.views.forEach(([name,heading,body], i) => {
    plates.push(`<div data-plate="${i}">${diagram(c,id,i)}\n          <div data-caption="${i}"><strong>${heading}</strong><p>${body}</p></div></div>`);
    controls.push(button(name, `data-view="${i}"`));
  });
  return {
    plate: plates.join('\n        '),
    controls: `<div role="group" aria-label="${row.short}">${buttons(controls)}</div>`
  };
}

function saturation(c) {
  const t = c.acid;
  const acid = model.acid(18,0);
  const groups = ['COOH','CH₂','CH','CH₃'].map((name,i)=>
    `<div><dt>${name}</dt><dd>${text('group'+i,acid.groups[i])}</dd></div>`);
  return {
    plate: `<div class="fat-metrics" aria-live="polite">
          <div class="fat-formula">${t[2]}<strong>${text('formula',acid.formula)}</strong></div>
          <div class="fat-tally">${t[3]} <b>${text('shorthand',acid.shorthand)}</b></div>
          <div class="fat-tally">${t[4]} <b>${text('hydrogen',acid.hydrogen)}</b></div>
          <p>${t[8]}</p><dl class="fat-groups">${groups.join('')}</dl>
        </div>`,
    controls: `<div>
        ${range('carbons',t[0],12,22,18,2)}
        ${range('bonds',t[1],0,3,0)}
        <p class="fat-response" role="status">${t.slice(5,8).map((name,i)=>`<span data-class="${i}"${i?' hidden':''}>${name}</span>`).join('')}</p>
        ${button(c.reset,'data-reset')}
      </div>`
  };
}

function melting(c) {
  const values = Object.values(model.melting);
  const phases = model.phases(20);
  const samples = values.map((value,i)=>{
    const labels = Object.entries(c.phases).map(([key,title])=>
      `<span data-state="${key}"${phases[i]===key?'':' hidden'}>${title}</span>`);
    return `<div class="fat-sample" data-phase="${phases[i]}">
        ${vial()}
        <div>
          <div class="fat-tally"><b>${c.melting[i]}</b><span>≈ ${value} °C</span></div>
          <div class="fat-scale" aria-hidden="true" style="--point:${value*100/80}%"></div>
          <div class="phase-label">${labels.join('')}</div>
        </div>
      </div>`;
  });
  return {
    plate: `<div class="fat-samples" aria-live="polite">
      <div class="fat-tally">${c.temperature}<b>${text('degrees','20 °C')}</b></div>
      ${samples.join('\n      ')}
    </div>`,
    controls: `<div>
      ${range('temperature',c.temperature,0,80,20,1,' °C')}
      ${buttons([0,20,50,80].map(n=>button(n+' °C',`data-set="${n}"`)))}
    </div>`
  };
}

function oxidation(c) {
  const t = c.oxidation;
  const initial = model.oxidize(16,0);
  const pairs = Array.from({length:10},(_,i)=>`<i${i>=8?' hidden':''}><span></span></i>`);
  return {
    plate: `<div class="fat-metrics" aria-live="polite">
      <div class="fat-tally">${t[3]}<b>${text('cycles',0)} ${t[9]} ${text('limit',initial.limit)}</b></div>
      <div class="fat-tally">${t[4]}<b>${text('remaining',initial.remaining)}</b></div>
      <div class="fat-tally">${t[5]}<b>${text('acetyl',initial.acetyl)}</b></div>
      <div class="carbon-pairs" aria-hidden="true">${pairs.join('')}</div>
      <div class="fat-key"><span>${t[7]}</span><span>${t[8]}</span></div>
      <div class="net-equation">${t[6]}<strong>${text('equation',initial.equation)}</strong></div>
    </div>`,
    controls: `<div>
      ${range('initial',t[0],12,20,16,2)}
      ${buttons([button(t[1],'data-step'),button(t[2],'data-finish'),button(c.reset,'data-reset')])}
    </div>`
  };
}

function portion(c) {
  const t = c.blend;
  const sample = model.blend(20,0);
  const format = new Intl.NumberFormat(c.lang,{maximumFractionDigits:2});
  const bars = Object.entries(sample.values).map(([key,value],i)=>
    `<div class="fat-bar" data-nutrient="${key}">
       <div class="fat-tally">${t[i+5]}<b>${text(key,format.format(value)+' g')}</b></div>
       <div aria-hidden="true"><span style="width:${value*5}%"></span></div>
    </div>`);
  return {
    plate: `<div class="fat-comparison" aria-live="polite">
      <div class="ingredients">
        <span>${c.art[0]} <b>${text('butter','20 g')}</b></span>
        <span>${c.art[1]} <b>${text('oil','0 g')}</b></span>
      </div>
      ${bars.join('\n      ')}
      <p>${t[10]}</p>
      <div class="fat-tally">${t[9]}<b>${text('energy',sample.kJ+' kJ · '+sample.kcal+' kcal')}</b></div>
    </div>`,
    controls: `<div>
      ${range('grams',t[0],5,50,20,1,' g')}
      ${range('share',t[1],0,100,0,5,' %')}
      ${buttons([0,50,100].map((n,i)=>button(t[2+i],`data-set="${n}"`)))}
    </div>`
  };
}

// For each control specify input id, lower and upper bounds, initial value, step and unit.
// Values and labels appear in the same order as the corresponding model's result.
const exercises = {
  acid: { inputs: [['ph',2.8,6.8,4.8,0.1]], units: ['', '%', '%'] },
  emulsion: { inputs: [['division',1,4,2]], units: ['', 'mm', '×'] },
  delivery: {
    inputs: [['inputRate',0,600,300,25,' mg/h'],['clearance',0.1,1,0.5,0.05,' h⁻¹']],
    units: ['mg/h','mg/h','mg','mg/L']
  },
  yield: { inputs: [['chainSize',12,20,16,2]], units: ['ATP','ATP','ATP','ATP'] },
  labels: { inputs: [['butterMass',5,100,20,5,' g']], units: ['g','g','kcal','kcal'] },
  exchange: { inputs: [['reference',5,50,20,1,' g']], units: ['g','g','g','g','g'] },
  evidence: { inputs: [['baseline',10,300,100,10]], units: ['','','',''] },
  conclusion: { inputs: [['hour',0,4,2,2,' h']], units: ['mmol/L','mmol/L','mmol/L'] }
};

function calculation(c,id) {
  const {inputs,units} = exercises[id];
  const [task,...names] = c.exercises[id];
  const values = Object.fromEntries(inputs.map(([key,,,start])=>[key,start]));
  const results = model.exercises[id](values);
  const fields = inputs.map(([key,min,max,value,step,unit],i)=>
    range(key,names[i],min,max,value,step,unit,c.lang));
  const summary = inputs.map(([, , , value, , unit=''],i)=>
    `${names[i]} ${value.toLocaleString(c.lang)}${unit}`).join(' · ');
  const lines = Object.entries(results).map(([key,value],i)=>{
    const label = names[inputs.length+i];
    const valueText = value.toLocaleString(c.lang,{maximumFractionDigits:2});
    return `<div class="fat-tally"><span>${label}</span><b>${text(key,valueText)} ${units[i]}</b></div>`;
  });
  return {
    plate: plotFor(id,names,values,c.lang)+`<noscript>${summary}</noscript><div class="fat-numbers" aria-live="polite">${lines.join('')}</div>`,
    controls: `<div>${fields.join('')}${button(c.reset,'data-reset')}</div>`,
    task
  };
}

function display(c,row) {
  const {id} = row;
  const activity = c.activities[id];
  const original = { saturation, melting, oxidation, portion }[id];
  if (!activity && !exercises[id]) return { plate:plateFor(id,c.figures[id]) };
  const views = activity?.views;
  const show = views ? illustrations(c,id,{ ...activity, short:row.short }) :
    original ? original(c) : calculation(c,id);
  const action = `<p class="fat-task"><strong>${views ? c.observe : c.tryIt}</strong> ${activity?.task || show.task}</p>`;
  if (views) {
    return { plate:`<div aria-live="polite">${show.plate}</div>
        <div data-controls hidden>${show.controls}</div>
        ${action}` };
  }
  return {
    plate:`${show.plate}
        <div data-controls hidden>${action}${show.controls}</div>`,
    interactive:true
  };
}

export function fatFields(c) {
  // Retain links to related labs alongside the chapter-specific reading.
  const de = c.lang === 'de';
  const crossLinks = {
    glycerol: [[c.links[0],de ? '04_kohlenhydrate.html#hydrolysis' : '04_carbohydrates.html#hydrolysis']],
    digestion: [[c.links[1],de ? '01_verdauung.html#pancreas' : '01_digestion.html#pancreas']],
    uptake: [[c.links[2],de ? '04_kohlenhydrate.html#absorption' : '04_carbohydrates.html#absorption']],
    oxidation: [[c.links[3],de ? '02_stoffwechsel.html#atp' : '02_metabolism.html#atp']],
    portion: [[c.links[4],de ? '03_energiehaushalt.html#power' : '03_energy.html#power']]
  };
  const modules = c.modules.map(rows=>rows.map(row=>({
    ...row, sources:[...row.sources,...(crossLinks[row.id] || [])]
  })));
  return courseFields({...c,modules},cover(c.art),'fat',display);
}
