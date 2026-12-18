import { chapterMenu, chapterOpening } from './chapters.mjs';
import { cover, picture, plantAnatomy, unit } from './carbohydrate-figures.mjs';
import model from '../carbohydrates-model.js';

const ids = ['stores', 'sugars', 'rings', 'pairs', 'polymers', 'hydrolysis', 'cooking', 'absorption', 'portions'];
const substrates = Object.keys(model.pairs);
const button = (text, action) => `<button type="button" class="mo-btn" ${action}>${text}</button>`;

function references(c, index) {
  const article = (id, name) => [`https://pmc.ncbi.nlm.nih.gov/articles/PMC${id}/`, name];
  const chemistry = (slug, name) => ['https://openstax.org/books/organic-chemistry/pages/25-' + slug, 'OpenStax · ' + name];
  const digestion = article(10710865, 'Nordic Nutrition Recommendations · Carbohydrates');
  const pairs = chemistry('8-disaccharides', 'Disaccharides');
  const sources = [
    [
      ['https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells', 'OpenStax · Eukaryotic cells'],
      article(4220645, 'Malus domestica · Sugar transport'),
      article(4405334, 'Potato tuber · Plastids'),
      chemistry('9-polysaccharides-and-their-synthesis', 'Cellulose and starch')
    ],
    [chemistry('2-representing-carbohydrate-stereochemistry-fischer-projections', 'Fischer projections'),
      chemistry('4-configurations-of-the-aldoses', 'Configurations of the aldoses')],
    [chemistry('5-cyclic-structures-of-monosaccharides-anomers', 'Anomers')],
    [pairs, article(7148966, 'Intestinal disaccharidases · Table 1')],
    [chemistry('9-polysaccharides-and-their-synthesis', 'Polysaccharides'), digestion],
    [pairs, ['https://www.bipm.org/en/si-base-units/mole', 'BIPM · Mole']],
    [article(6267054, 'Starchy carbohydrates in a healthy diet'), article(7984060, 'SPUD · Resistant starch')],
    [digestion, article(4956471, 'Physiology of intestinal absorption and secretion')],
    [['https://www.matvaretabellen.no/en/apple-norwegian-raw/', 'Matvaretabellen · Apple, Norwegian, raw'],
      ['https://www.matvaretabellen.no/en/potatoes-storage-boiled/', 'Matvaretabellen · Potatoes, storage, boiled'],
      [`https://eur-lex.europa.eu/legal-content/${c.lang.toUpperCase()}/TXT/?uri=CELEX%3A02011R1169-20250401`,
        c.lang==='de' ? 'Verordnung (EU) 1169/2011 · Anhänge I und XV' : 'Regulation (EU) 1169/2011 · Annexes I and XV']]
  ];
  const labs = c.lang==='de' ? ['01_verdauung.html#small','02_stoffwechsel.html#muscle','03_energiehaushalt.html#power']
    : ['01_digestion.html#small','02_metabolism.html#muscle','03_energy.html#power'];
  const links = (index===7 ? [0,1] : index===8 ? [2] : []).map(i =>
    `<li><a data-local href="${labs[i]}">${c.links[i]}</a></li>`);
  return `<details><summary>${c.read}</summary><ul>
      ${links.concat(sources[index].map(([href,name])=>`<li><a href="${href}">${name}</a></li>`)).join('\n      ')}
    </ul></details>`;
}

function legend(c, keys) {
  return `<div class="unit-key">${keys.map(key =>
    `<span><svg aria-hidden="true" viewBox="-22 -22 44 44">${unit(key,0,0)}</svg>${c.sugars[key]}</span>`
  ).join('')}</div>`;
}

function assay(c) {
  const [, enzyme, start, miss, hit, alternatives, more] = c.assay;
  const buttons = Object.entries(c.enzymes).map(([id,name])=>button(name,`data-enzyme="${id}"`));
  return `<div class="assay" data-controls hidden>
      <h3>${enzyme}</h3>
      <div class="carb-buttons" role="group" aria-label="${enzyme}">${buttons.join('')}</div>
      <p class="reaction" role="status" data-miss="${miss}" data-hit="${hit}" data-both="${alternatives}" data-more="${more}">${start}</p>
      ${button(c.reset,'data-restore')}
    </div>`;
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
    <h3 class="plant-comparison">${row.comparison}</h3>`;
}

function views(c, i) {
  const row = c.chapters[i];
  const choices = [], pictures = [], captions = [];
  row.views.forEach(([name,heading,explanation], j) => {
    const pair = i===3 ? model.pairs[substrates[j]] : null;
    const meta = pair ? ` data-substrate="${substrates[j]}" data-products="${pair.units.map(k=>c.sugars[k]).join(' + ')}"` : '';
    choices.push(button(name, `data-view="${j}"${meta}`));
    pictures.push(`<div data-picture="${j}"><noscript><strong>${name}</strong></noscript>${picture(c,i,j,pair)}</div>`);
    captions.push(`<div data-copy="${j}"><h3><noscript>${name} · </noscript>${heading}</h3><p>${explanation}</p></div>`);
  });
  const units = {3:['Glc','Fru','Gal'],4:['Glc'],7:['Glc','Fru','Gal']};
  return {
    plate: pictures.join('\n        ') + (units[i] ? legend(c,units[i]) : ''),
    controls: `<div class="carb-buttons" role="group" aria-label="${i===3 ? c.assay[0] : row.short}" data-controls hidden>
        ${choices.join('\n        ')}
      </div>
      <div aria-live="polite">${captions.join('\n        ')}</div>
      ${i===3 ? assay(c) : ''}`
  };
}

function range(id, name, min, max, start, suffix='') {
  return `<div class="carb-range">
      <label for="${id}">${name}</label><output for="${id}">${start}${suffix}</output>
      <input id="${id}" type="range" min="${min}" max="${max}" value="${start}">
    </div>`;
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
    controls: `<div data-controls hidden>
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
    controls: `<div data-controls hidden>
      <h3>${c.compare[2]}</h3>
      ${foods.map((id,i)=>range(id,c.foods[i],i===0?50:10,300,100,' g')).join('\n      ')}
      <div class="carb-buttons">${button(c.compare[1],'data-match') }${button(c.compare[0],'data-reset')}</div>
      <p class="reaction" role="status">${c.compare[4]} <strong data-difference></strong> <span data-matched hidden>${c.compare[5]}</span></p>
      <p class="sugar-comparison">${c.nutrients[1]} · ${c.art[0]} <strong data-sugar="apple"></strong> · ${c.art[1]} <strong data-sugar="potato"></strong></p>
    </div>`
  };
}

function article(c, row, i) {
  const {plate, controls} = i===5 ? hydrolysis(c) : i===8 ? portions(c) : views(c,i);
  const action = [3,5,8].includes(i) ? c.tryIt : c.observe;
  const [heading, text] = row.insight;
  const detail = row.detail ? `<details><summary>${row.detail[0]}</summary><p>${row.detail[1]}</p></details>` : '';
  return `${chapterOpening(ids[i], 'heading-'+ids[i], i, row)}${i===0 ? cellIntroduction(row) : ''}
    <div class="carb-stage">
      <div class="carb-plate" data-theme="dark">
        ${plate}
      </div>
      <div class="carb-reading">
        <p class="assignment"><strong>${action}</strong> ${row.task}</p>
        ${controls}
      </div>
    </div>
    <div class="carb-note"><h3>${heading}</h3><p>${text}</p></div>
    <div class="notes">${detail}${references(c,i)}</div>
  </section>`;
}

export function carbohydrateFields(c) {
  return {
    chapterMenu: chapterMenu(c,ids,c.chapters),
    specimens: cover(c.art),
    articles: c.chapters.map((row,i)=>article(c,row,i)).join('\n      ')
  };
}
