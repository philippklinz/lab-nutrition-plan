import { chapterMenu, chapterOpening } from './chapters.mjs';
import { cover, diagram, vial } from './fat-figures.mjs';
import model from '../fats-model.js';

const ids = ['samples','glycerol','saturation','geometry','melting','omega','digestion','oxidation','portion'];
const text = (key, value) => `<span data-result="${key}">${value}</span>`;
const button = (name, action) => `<button type="button" class="mo-btn" ${action}>${name}</button>`;
const buttons = items => `<div class="fat-buttons">${items.join('\n          ')}</div>`;

function range(id, title, min, max, value, step = 1, unit = '') {
  return `<div class="fat-range">
        <label for="${id}">${title}</label><output for="${id}">${value}${unit}</output>
        <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}" data-unit="${unit}">
      </div>`;
}

function sources(c, id) {
  const de = c.lang === 'de';
  const basics = ['OpenStax · Waxes, fats, and oils','https://openstax.org/books/organic-chemistry/pages/27-1-waxes-fats-and-oils'];
  const butter = ['University of Wisconsin · Butter science','https://cdr.wisc.edu/butter-science-101'];
  const structure = ['LibreTexts · Fatty acids','https://chem.libretexts.org/Bookshelves/Organic_Chemistry/Supplemental_Modules_%28Organic_Chemistry%29/Lipids/Properties_and_Classification_of_Lipids/Fatty_Acids'];
  const oil = ['Matvaretabellen · Oil, rapeseed','https://www.matvaretabellen.no/en/oil-rapeseed/'];
  const entries = {
    samples: [butter, ['Canadian Dairy Commission · Dairy ingredients','https://cdc-ccl.ca/en/node/804']],
    glycerol: [basics, [c.links[0],de ? '04_kohlenhydrate.html#hydrolysis' : '04_carbohydrates.html#hydrolysis']],
    saturation: [basics, structure],
    geometry: [structure, basics],
    melting: [basics, structure, butter],
    omega: [['NIH · Omega-3 fatty acids','https://ods.od.nih.gov/factsheets/Omega3FattyAcids-HealthProfessional/'], oil],
    digestion: [
      [c.links[1],de ? '01_verdauung.html#pancreas' : '01_digestion.html#pancreas'],
      [c.links[2],de ? '04_kohlenhydrate.html#absorption' : '04_carbohydrates.html#absorption'],
      ['Intestinal lipid absorption','https://pmc.ncbi.nlm.nih.gov/articles/PMC2692399/'],
      ['Endotext · Introduction to lipids and lipoproteins','https://www.ncbi.nlm.nih.gov/books/NBK305896/']
    ],
    oxidation: [[c.links[3],de ? '02_stoffwechsel.html#atp' : '02_metabolism.html#atp'],
      ['NCBI · Biochemistry of fatty acid oxidation','https://www.ncbi.nlm.nih.gov/books/NBK556002/'],
      ['OpenStax · β-Oxidation','https://openstax.org/books/organic-chemistry/pages/29-3-catabolism-of-triacylglycerols-b-oxidation']],
    portion: [
      [c.links[4],de ? '03_energiehaushalt.html#power' : '03_energy.html#power'],
      ['Matvaretabellen · Butter','https://www.matvaretabellen.no/en/butter/'], oil,
      [de ? 'Verordnung (EU) 1169/2011 · Anhänge XIV und XV' : 'Regulation (EU) 1169/2011 · Annexes XIV and XV',
        `https://eur-lex.europa.eu/legal-content/${c.lang.toUpperCase()}/TXT/?uri=CELEX%3A02011R1169-20250401`]
    ]
  };
  return entries[id].map(([title,href])=>
    `<li><a${href.startsWith('https:') ? '' : ' data-local'} href="${href}">${title}</a></li>`).join('\n          ');
}

function illustrations(c, id, row) {
  const plates = [], controls = [], captions = [];
  row.views.forEach(([name,heading,body], i) => {
    plates.push(`<div data-plate="${i}"><noscript><strong>${name}</strong></noscript>${diagram(c,id,i)}</div>`);
    controls.push(button(name, `data-view="${i}"`));
    captions.push(`<div data-caption="${i}"><h3><noscript>${name} · </noscript>${heading}</h3><p>${body}</p></div>`);
  });
  return {
    plate: plates.join('\n        '),
    controls: `<div data-controls hidden role="group" aria-label="${row.short}">${buttons(controls)}</div>
        <div aria-live="polite">${captions.join('\n          ')}</div>`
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
    controls: `<div data-controls hidden>
        ${range('carbons',t[0],12,22,18,2)}
        ${range('bonds',t[1],0,3,0)}
        <p class="fat-response" role="status">${t.slice(5,8).map((name,i)=>`<span data-class="${i}">${name}</span>`).join('')}</p>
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
    controls: `<div data-controls hidden>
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
    controls: `<div data-controls hidden>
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
    controls: `<div data-controls hidden>
      ${range('grams',t[0],5,50,20,1,' g')}
      ${range('share',t[1],0,100,0,5,' %')}
      ${buttons([0,50,100].map((n,i)=>button(t[2+i],`data-set="${n}"`)))}
    </div>`
  };
}

function chapter(c,row,i) {
  const id = ids[i];
  const experiment = { saturation, melting, oxidation, portion }[id];
  const {plate, controls} = experiment ? experiment(c) : illustrations(c,id,row);
  const detail = row.detail ? `<details><summary>${row.detail[0]}</summary><p>${row.detail[1]}</p></details>` : '';
  return `${chapterOpening(id,'heading-'+id,i,row)}
    <div class="fat-stage">
      <div class="fat-plate" data-theme="dark">
        ${plate}
      </div>
      <div class="fat-reading">
        <p class="fat-task"><strong>${experiment ? c.tryIt : c.observe}</strong> ${row.task}</p>
        ${controls}
      </div>
    </div>
    <div class="fat-insight"><h3>${row.insight[0]}</h3><p>${row.insight[1]}</p></div>
    <div class="notes">
      ${detail}
      <details><summary>${c.read}</summary>
        <ul>${sources(c,id)}</ul>
      </details>
    </div>
  </section>`;
}

export function fatFields(c) {
  return {
    chapterMenu: chapterMenu(c,ids,c.chapters),
    cover: cover(c.art),
    articles: c.chapters.map((row,i)=>chapter(c,row,i)).join('\n      ')
  };
}
