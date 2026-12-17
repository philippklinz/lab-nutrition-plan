import * as art from './metabolism-figures.mjs';

const ids = ['metabolism', 'nutrients', 'glucose', 'transport', 'atp', 'muscle', 'network', 'day', 'balance'];
const digits = n => String(n).padStart(2, '0');
const sources = [
  ['Basics of metabolic reactions', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8327831/'],
  ['NIDDK · Your digestive system and how it works', 'https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works'],
  ['Gesundheitsportal Österreich · Kohlenhydrate und Ballaststoffe', 'https://www.gesundheit.gv.at/leben/ernaehrung/info/kohlenhydrate.html'],
  ['Gesundheitsportal Österreich · Vitamine und Mineralstoffe', 'https://www.gesundheit.gv.at/leben/ernaehrung/vitamine-mineralstoffe.html'],
  ['Carbohydrates · Nordic Nutrition Recommendations 2023', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10710865/'],
  ['PubChem · D-Glucose', 'https://pubchem.ncbi.nlm.nih.gov/compound/D-Glucose'],
  ['Glycogen metabolism in humans', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4802397/'],
  ['Intestinal lymphatics and lipid transport', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7000543/'],
  ['Endotext · Glucagon physiology', 'https://www.ncbi.nlm.nih.gov/books/NBK279127/'],
  ['Alberts et al. · Catalysis and the use of energy by cells', 'https://www.ncbi.nlm.nih.gov/books/NBK26838/'],
  ['Alberts et al. · How cells obtain energy from food', 'https://www.ncbi.nlm.nih.gov/books/NBK26882/'],
  ['Biochemistry · Protein catabolism', 'https://www.ncbi.nlm.nih.gov/books/NBK556047/'],
  ['Hepatic glucose production', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4674831/'],
  ['Physiology · Carbon dioxide transport', 'https://www.ncbi.nlm.nih.gov/books/NBK532988/'],
  ['Biochemistry · Nutrients', 'https://www.ncbi.nlm.nih.gov/books/NBK554545/']
];
const citations = [[0, 1], [1, 2, 3, 14], [4, 5, 6], [1, 7, 8, 12], [9, 10], [], [0, 10, 11], [6, 8, 12], [10, 13]];

function contents(b) {
  const links = b.chapters.map(({ short }, i) =>
    `<a href="#${ids[i]}"><b>${digits(i + 1)}</b> ${short}</a>`);
  return `<nav class="chapter-nav" aria-label="${b.contents}">
    <div class="wrap">
      <details>
        <summary>${b.contents}</summary>
        <div class="directory">${links.join('')}</div>
      </details>
      <span class="reading-position"></span>
      <div class="quick">${b.chapters.map(({ short }, i) =>
        `<a href="#${ids[i]}" title="${short}" aria-label="${digits(i + 1)} ${short}">${digits(i + 1)}</a>`).join('')}</div>
    </div>
  </nav>`;
}

function heading(row, i) {
  return `<section class="chapter" id="${ids[i]}" aria-labelledby="chapter-title-${i + 1}">
    <div class="chapter-text">
      <p class="label">${digits(i + 1)} / ${row.short}</p>
      <h2 id="chapter-title-${i + 1}">${row.title}</h2>
      <p>${row.lead}</p>
      <p>${row.body}</p>
    </div>`;
}

function day(b) {
  const [time, title, meal, rest, walk, note] = b.dayLabels;
  const times = Array.from({ length: 24 }, (_, i) => {
    const food = [8, 13, 19].includes(i);
    return `<span class="${i < 6 || i >= 22 ? 'night' : 'light'}${food ? ' meal' : ''}">${food ? '◆' : ''}</span>`;
  });
  return `<div class="clock">
    <div class="clock-head"><label for="hour">${time}</label><output for="hour">08:00</output></div>
    <div class="day-scale" aria-hidden="true">${times.join('')}</div>
    <div class="day-ticks" aria-hidden="true"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>
    <input id="hour" type="range" min="0" max="23" value="8" autocomplete="off" hidden>
    <p class="day-key">${title} &nbsp; · &nbsp; <span>◆</span> ${meal}</p>
    <div class="walk-toggle" hidden>
      <button type="button" class="mo-btn" data-walk="0">${rest}</button>
      <button type="button" class="mo-btn" data-walk="1">${walk}</button>
    </div>
    <p>${note}</p>
  </div>`;
}

function atoms(b) {
  const [oxygen, before, after, ...names] = b.atoms;
  return `<div class="atom-board">
    <div class="sum" dir="ltr">C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> + <span id="pairs">6</span> O<sub>2</sub> → 6 CO<sub>2</sub> + 6 H<sub>2</sub>O</div>
    <div class="pair-control" hidden>
      <label for="pairs-in">${oxygen}</label><output for="pairs-in"></output>
      <input id="pairs-in" type="range" min="0" max="9" value="3" autocomplete="off">
    </div>
    <div class="counts" hidden>
      <span></span><b>${before}</b><b>${after}</b>
      ${['C','H','O'].map((el, i) => `<b title="${names[i]}">${el}</b>
        <span data-before="${i}"></span><span data-after="${i}"></span>`).join('')}
    </div>
    <p class="comparison" aria-live="polite" data-even="${names[3]}" data-low="${names[4]}" data-high="${names[5]}"></p>
    <p>${names[6]}</p>
  </div>`;
}

function stage(b, i) {
  const row = b.chapters[i];
  const figures = [art.exchange, art.gallery, n => art.gallery(n, true), art.transport, art.coupling,
    null, art.network, () => day(b), () => atoms(b)];
  const clock = ids[i] === 'day';
  const illustration = figures[i](b.figures[i]);
  const diagram = ['transport', 'network'].includes(ids[i])
    ? `<label class="zoom-label"><input type="checkbox" autocomplete="off"> ${b.zoom}</label>
       <div class="chart-scroll">${illustration}</div>`
    : illustration;
  const options = row.views.map(([title], j) =>
    `<button type="button" class="mo-btn" data-view="${j}" aria-controls="${ids[i]}-result">${title}</button>`);
  const panels = row.views.map(([, title, body], j) =>
    `<div data-explanation="${j}"><h3>${title}</h3><p>${body}</p></div>`);
  return `<div class="investigation" data-topic="${ids[i]}">
    <div class="illustration" data-theme="dark">${diagram}</div>
    <div class="discovery">
      <p class="assignment"><strong>${b.guide}</strong> ${row.task}</p>
      ${clock ? '' : `<div class="choices" hidden>${options.join('')}</div>`}
      <div id="${ids[i]}-result" aria-live="polite">${panels.join('')}
        ${clock ? `<p data-walking hidden>${b.move}</p>` : ''}
      </div>
      ${clock ? `<a class="example-link" data-muscle-link href="#experiment">${b.openExample} ↗</a>` : ''}
    </div>
  </div>`;
}

function ending(c, i) {
  const b = c.book;
  const { insight, next } = b.chapters[i];
  const de = c.lang === 'de';
  const references = citations[i].map(index => {
    const [label, href] = sources[index];
    return `<li><a href="${href}">${label}</a></li>`;
  });
  const related = [[0], [], [0], [1], [4], [1, 2, 3], [3], [6], [5, 4]][i];
  const hrefs = [de ? '01_verdauung.html#small' : '01_digestion.html#small',
    '#glucose', '#transport', '#atp', '#metabolism', '#day', '#experiment'];
  const destination = ids[i + 1] ? '#' + ids[i + 1] : de ? '03_energiehaushalt.html#power' : '03_energy.html#power';
  return `<div class="connection"><div><h3>${insight[0]}</h3><p>${insight[1]}</p></div>
    <div class="crosslinks">
      ${related.map(k => `<a ${k === 0 ? 'data-local' : k === 6 ? 'data-muscle-link' : ''} href="${hrefs[k]}">${b.cross[k]} ↗</a>`).join('')}
      ${references.length ? `<details><summary>${b.read}</summary><ul>${references.join('')}</ul></details>` : ''}
    </div>
  </div>
  <a class="bridge" ${i === 8 ? 'data-local' : ''} href="${destination}">
    <b>${i === 8 ? b.cross[7] : digits(i + 2)}</b><span>${next}</span><span aria-hidden="true">→</span>
  </a></section>`;
}

export function chapterFields(c) {
  const b = c.book;
  if (b.chapters.length !== ids.length) throw Error('Expected nine metabolism chapters');
  function section(row, i) {
    return heading(row, i) + stage(b, i) + ending(c, i);
  }
  return {
    coverArt: art.frontispiece(b), start: b.start, skipCell: b.skip, caption: b.caption,
    chaptersNav: contents(b), readingNote: b.noScript,
    beforeCell: b.chapters.slice(0, 5).map(section).join('\n'),
    cellHeading: heading(b.chapters[5], 5), cellEnding: ending(c, 5),
    afterCell: b.chapters.slice(6).map((row, i) => section(row, i + 6)).join('\n')
  };
}

export function recall(c, id) {
  const glossary = {
    glucose: ['capillary', 'glycolysis', 'glycogen', 'build'],
    transport: ['membrane', 'glut4', 'uptake', 'release'],
    atp: ['cytosol', 'mitochondria', 'respiration', 'fibrils', 'work']
  };
  const key = Object.keys(glossary).find(topic => glossary[topic].includes(id));
  if (!key) throw Error(`Missing reference chapter for ${id}`);
  const index = ids.indexOf(key);
  return `<a class="recall" href="#${key}">${c.book.more} · ${digits(index + 1)} ${c.book.chapters[index].short}</a>`;
}
