import { courseFields } from './course.mjs';
import { calculation, range } from './carbohydrate-experiments.mjs';
import { buildingBlocks, cover, picture, plantAnatomy, unit, staticPlate } from './carbohydrate-figures.mjs';
import model from '../carbohydrates-model.js';

const substrates = Object.keys(model.pairs);
const button = (text, action) => `<button type="button" class="mo-btn" ${action}>${text}</button>`;

function legend(c, keys) {
  return `<div class="unit-key">${keys.map(key =>
    `<span><svg aria-hidden="true" viewBox="-22 -22 44 44">${unit(key,0,0)}</svg>${c.sugars[key]}</span>`
  ).join('')}</div>`;
}

function assay(c) {
  const [, enzyme, start, miss, hit, alternatives, more] = c.assay;
  const buttons = Object.entries(c.enzymes).map(([id,name])=>button(name,`data-enzyme="${id}"`));
  return `<div class="assay">
      <h3>${enzyme}</h3>
      <div class="carb-buttons" role="group" aria-label="${enzyme}">${buttons.join('')}</div>
      <p class="reaction" role="status" data-miss="${miss}" data-hit="${hit}" data-both="${alternatives}" data-more="${more}">${start}</p>
      ${button(c.reset,'data-restore')}
    </div>`;
}

function basicsIntroduction(c, row) {
  const drawings = buildingBlocks(c,row);
  const examples = Object.entries(row.examples).map(([id, [title,text]]) =>
    `<div class="carb-plate" data-theme="dark">${drawings[id]}</div>
      <div class="carb-reading"><h3>${title}</h3><p>${text}</p></div>`);
  return `
    <div class="carb-examples">
      ${examples.join('\n      ')}
    </div>
    <h3 class="carb-comparison">${row.comparison}</h3>`;
}

function cellIntroduction(row) {
  const definitions = Object.values(row.parts).map(([name,description]) =>
    `<div><dt>${name}</dt><dd>${description}</dd></div>`);
  return `
    <div class="plant-overview">
      <figure class="carb-plate" data-theme="dark">
        ${plantAnatomy(row)}
        <figcaption>${row.scale}</figcaption>
      </figure>
      <div class="carb-reading">
        <h3>${row.anatomy}</h3>
        <dl>${definitions.join('\n          ')}</dl>
      </div>
    </div>
    <h3 class="carb-comparison">${row.comparison}</h3>`;
}

function views(c, id, row) {
  const trial = id==='pairs';
  const choices = [], pictures = [];
  row.views.forEach(([name,heading,explanation], j) => {
    const pair = trial ? model.pairs[substrates[j]] : null;
    const meta = pair ? ` data-substrate="${substrates[j]}" data-products="${pair.units.map(k=>c.sugars[k]).join(' + ')}"` : '';
    choices.push(button(name, `data-view="${j}"${meta}`));
    pictures.push(`<div data-picture="${j}">${picture(c,id,row,j,pair)}
          <div data-copy="${j}"><strong><noscript>${name} · </noscript>${heading}</strong><p>${explanation}</p></div></div>`);
  });
  const units = {pairs:['Glc','Fru','Gal'], polymers:['Glc'], absorption:['Glc','Fru','Gal']};
  const action = `<p class="assignment"><strong>${trial ? c.tryIt : c.observe}</strong> ${row.task}</p>`;
  return {
    plate: `<div aria-live="polite">${pictures.join('\n        ')}</div>
        ${units[id] ? legend(c,units[id]) : ''}
        <div data-controls hidden>
          <div class="carb-buttons" role="group" aria-label="${trial ? c.assay[0] : row.short}">${choices.join('\n          ')}</div>
          ${trial ? action+assay(c) : ''}
        </div>
        ${trial ? '' : action}`,
    stepsBeside: trial ? 3 : 2,
    interactive:trial
  };
}

function hydrolysis(c) {
  const t = c.chain;
  const state = model.chain(6,0);
  const links = Array.from({length:10},(_,i)=>`<span${i>=6?' hidden':''}></span>`);
  return {
    plate: `<div class="split-chain" aria-hidden="true">${links.join('')}</div>
      <dl class="mass" aria-live="polite" aria-atomic="true">
        ${['bonds','free','fragments','formula','balance','water'].map((key,i)=>
          `<div><dt>${t[3+i]}</dt><dd data-quantity="${key}">${model.chainValues(state)[key]}</dd></div>`
        ).join('\n        ')}
      </dl>`,
    controls: `<div>
      ${range('length',t[0],2,10,6)}
      <div class="carb-buttons">
        ${button(t[1],'data-cut') }${button(t[2],'data-finish') }${button(t[10],'data-rebuild')}
      </div>
      <p class="reaction" data-complete hidden>${t[9]}</p>
    </div>`
  };
}

function portions(c) {
  const foods = Object.keys(model.foods);
  const values = foods.map(id=>model.portion(id,100));
  const grams = model.formatGrams(c.lang);
  const bars = foods.map((id,i)=>`<div data-food="${id}">
        <h3>${c.foods[i]} <span>100 g</span></h3>
        <div class="carb-bar" aria-hidden="true">
          ${['sugars','starch'].map(key=>`<span class="${key}" style="width:${model.barWidth(values[i][key])}"></span>`).join('')}
        </div>
        <dl>${Object.entries(values[i]).map(([key,value],j)=>
          `<div><dt class="${key}">${c.nutrients[j]}</dt><dd data-value="${key}">${grams(value)}</dd></div>`
        ).join('')}</dl>
      </div>`);
  return {
    plate: `<div class="food-chart">${bars.join('\n      ')}<p>${c.compare[3]}</p></div>`,
    controls: `<div>
      <h3>${c.compare[2]}</h3>
      ${foods.map((id,i)=>range(id,c.foods[i],i===0?50:10,300,100,1,' g')).join('\n      ')}
      <div class="carb-buttons">${button(c.compare[1],'data-match') }${button(c.compare[0],'data-reset')}</div>
      <p class="reaction" role="status">${c.compare[4]} <strong data-difference></strong> <span data-matched hidden>${c.compare[5]}</span></p>
      <p class="sugar-comparison">${c.nutrients[1]} · ${c.art[0]} <strong data-sugar="apple"></strong> · ${c.art[1]} <strong data-sugar="potato"></strong></p>
    </div>`
  };
}

function display(c,chapter) {
  const {id,short} = chapter;
  const activity = c.activities[id];
  if (!activity) {
    if (model.exercises[id]) return calculation(c,id);
    return { plate:staticPlate(id,c.figures[id]) };
  }
  if (activity.views) {
    const introduction = id==='basics' ? basicsIntroduction(c,activity)
      : id==='stores' ? cellIntroduction(activity) : '';
    return { introduction, ...views(c,id,{...activity,short}) };
  }
  const {plate,controls} = id==='hydrolysis' ? hydrolysis(c) : portions(c);
  return {
    plate:`${plate}
        <div data-controls hidden><p class="assignment"><strong>${c.tryIt}</strong> ${activity.task}</p>
          ${controls}</div>`,
    stepsBeside: id==='portions' ? 3 : 2,
    interactive:true
  };
}

export function carbohydrateFields(c) {
  const de = c.lang==='de';
  const labs = [
    de ? '01_verdauung.html#small' : '01_digestion.html#small',
    de ? '02_stoffwechsel.html#muscle' : '02_metabolism.html#muscle',
    de ? '03_energiehaushalt.html#power' : '03_energy.html#power',
    de ? '05_fette.html#yield' : '05_fats.html#yield',
    de ? '06_proteine.html#kinetics' : '06_proteins.html#kinetics'
  ];
  const links = { absorption:[0,1], portions:[2], respiration:[3], kinetics:[4] };
  const modules = c.modules.map(rows=>rows.map(row=>{
    const others = (links[row.id] || []).map(i=>[c.links[i],labs[i]]);
    return {...row,sources:[...row.sources,...others]};
  }));
  return courseFields({...c,modules},cover(c.art),'carb',display);
}
