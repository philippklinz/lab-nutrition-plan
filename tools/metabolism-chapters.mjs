import { chapterNumber } from './chapters.mjs';
import { courseFields } from './course.mjs';
import { metabolicPlate } from './metabolism-plates.mjs';
import * as art from './metabolism-figures.mjs';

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

function stage(c, id) {
  const b = c.book;
  const row = b.instruments[id];
  const figures = {
    metabolism: art.exchange, nutrients: art.gallery, glucose: n => art.gallery(n, true),
    transport: art.transport, atp: art.coupling, network: art.network,
    day: () => day(b), balance: () => atoms(b)
  };
  const prompt = ['day', 'balance'].includes(id) ? c.tryIt : c.observe;
  const clock = id === 'day';
  const illustration = figures[id](row.labels);
  const diagram = ['transport', 'network'].includes(id)
    ? `<label class="zoom-label"><input type="checkbox" autocomplete="off"> ${b.zoom}</label>
       <div class="chart-scroll">${illustration}</div>`
    : illustration;
  const options = row.views.map(([title], j) =>
    `<button type="button" class="mo-btn" data-view="${j}" aria-controls="${id}-result">${title}</button>`);
  const panels = row.views.map(([, title, body], j) =>
    `<div data-explanation="${j}"><h3>${title}</h3><p>${body}</p></div>`);
  return `<div class="investigation" data-topic="${id}"${prompt === c.tryIt ? ' data-experiment' : ''}>
    <div class="illustration" data-theme="dark">${diagram}</div>
    <div class="discovery">
      <p class="assignment"><strong>${prompt}</strong> ${row.task}</p>
      ${clock ? '' : `<div class="choices" hidden>${options.join('')}</div>`}
      <div id="${id}-result" aria-live="polite">${panels.join('')}
        ${clock ? `<p data-walking hidden>${b.move}</p>` : ''}
      </div>
      ${clock ? `<a class="example-link" data-muscle-link href="#experiment">${b.openExample} ↗</a>` : ''}
    </div>
  </div>`;
}

export function chapterFields(copy, muscle) {
  const modules = copy.modules.map(rows => rows.map(row => {
    const sources = [...row.sources];
    for (const link of copy.connections[row.id] || []) {
      if (!sources.some(([,url]) => url === link[1])) sources.push(link);
    }
    return { ...row, sources };
  }));
  function display(c, {id}) {
    if (id === 'muscle') return { instrument:muscle };
    if (c.book.instruments[id]) return { instrument:stage(c,id) };
    return metabolicPlate(c,id);
  }
  return {
    ...courseFields({...copy,modules},art.frontispiece(copy.book),'metabolic',display),
    skipCell:copy.book.skip, caption:copy.book.caption
  };
}

export function recall(c,id) {
  const chapters = c.modules[0];
  const glossary = {
    glucose: ['capillary', 'glycolysis', 'glycogen', 'build'],
    transport: ['membrane', 'glut4', 'uptake', 'release'],
    atp: ['cytosol', 'mitochondria', 'respiration', 'fibrils', 'work']
  };
  const key = Object.keys(glossary).find(topic => glossary[topic].includes(id));
  const index = chapters.findIndex(row => row.id === key);
  if (index < 0) throw Error(`Missing reference chapter for ${id}`);
  return `<a class="recall" href="#${key}">${c.book.more} · ${chapterNumber(index)} ${chapters[index].short}</a>`;
}
