import { chapterFields, recall } from './metabolism-chapters.mjs';
import { readFileSync } from 'node:fs';

const bench = readFileSync(new URL('../templates/metabolism-muscle.html', import.meta.url), 'utf8');
const muscle = readFileSync(new URL('../assets/metabolism/muscle.svg', import.meta.url), 'utf8');

// Pins are [x, y, label row] on the 720 × 510 drawing. Negative rows sit on the left.
// Detail windows crop that same drawing. The order here is also the reading order.
const cell = {
  capillary:    { pin: [213, 63, -28], zoom: '99 30 242 76' },
  membrane:     { pin: [554, 146, 115], zoom: '481 127 141 44' },
  glut4:        { pin: [272, 152, -190], zoom: '169 112 236 74' },
  cytosol:      { pin: [396, 200, 200], zoom: '152 133 438 138' },
  glycogen:     { pin: [545, 308, 365], zoom: '305 201 480 151' },
  mitochondria: { pin: [151, 312, -276], zoom: '-21 278 396 125' },
  fibrils:      { pin: [475, 450, 473], zoom: '164 422 275 87' }
};
const pathways = {
  uptake:      { pin: [287, 107, -113], site: 'glut4' },
  glycolysis:  { pin: [244, 265, -234], site: 'cytosol' },
  respiration: { pin: [181, 352, -404], site: 'mitochondria' },
  work:        { pin: [416, 391, 446], site: 'fibrils' },
  build:       { pin: [401, 233, 190], site: 'glycogen' },
  release:     { pin: [403, 279, 363], site: 'glycogen' }
};
const groups = { cell, pathways };
const stations = [...Object.keys(cell), ...Object.keys(pathways)];
// Glucose, insulin, activity, initial stock. Each setting is an ordinal level.
const scenarios = ['1001', '2201', '2211', '1021', '2100'];

function drawing(copy) {
  const links = [];
  const guides = [];
  const options = [];
  for (const [mode, items] of Object.entries(groups)) {
    const choices = [];
    for (const [id, { pin: [x, y, row], site }] of Object.entries(items)) {
      const left = row < 0;
      const lineY = Math.abs(row);
      const bend = x + (left ? -1 : 1) * Math.min(42, Math.abs(lineY - y));
      const name = copy.content[id].name;
      const number = choices.length + 1;
      const attrs = `data-group="${mode}" data-station="${id}"`;
      links.push(`<a href="#${id}" ${attrs} data-target="${site || id}" class="tag ${left ? 'left' : 'right'}" style="top:${(lineY / 5.1).toFixed(3)}%" aria-label="${name}">
        <span class="tag-name">${name}</span><span class="tag-number">${number}</span>
      </a>`);
      guides.push(`<g ${attrs} class="leader">
        <path d="M${left ? 42 : 678} ${lineY}H${bend}L${x} ${y}"/>
        <circle cx="${x}" cy="${y}" r="4"/>
      </g>`);
      choices.push(`<option value="${id}">${number} · ${name}</option>`);
    }
    options.push(`<optgroup label="${copy[mode]}">${choices.join('')}</optgroup>`);
  }
  return {
    muscle: muscle.replace('<svg ', '<svg class="section-art" aria-hidden="true" ')
      .replace('</svg>', guides.join('\n') + '</svg>'),
    pins: links.join('\n'),
    options: options.join('\n')
  };
}

function illustration(id, item) {
  if (cell[id]) {
    return `<div class="detail-window" data-theme="dark">
      <svg viewBox="${cell[id].zoom}" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
        <use href="#muscle-section"/>
        ${id === 'cytosol' ? '<use href="#traffic"/>' : ''}
      </svg>
    </div>`;
  }
  return `<ol class="reaction" data-theme="dark">${item.steps.map(step => `<li>${step}</li>`).join('')}</ol>`;
}

function lesson(id, copy) {
  const item = copy.content[id];
  const mode = cell[id] ? 'cell' : 'pathways';
  const sequence = Object.keys(groups[mode]);
  const position = sequence.indexOf(id) + 1;
  const index = stations.indexOf(id);
  const prev = stations[index - 1];
  const next = stations[index + 1] || 'experiment';
  const action = next === 'experiment' ? copy.experiment
    : next === 'uptake' ? copy.pathways : copy.next + ' · ' + copy.content[next].name;
  const depth = item.details.map(([title, ...paragraphs]) => `<details class="deeper">
    <summary>${copy.depth} · ${title}</summary>
    ${id === 'capillary' ? '<img src="assets/metabolism/glucose.svg" width="360" height="174" alt="α-D-Glucose · C₆H₁₂O₆">' : ''}
    ${paragraphs.map(p => `<p>${p}</p>`).join('\n')}
  </details>`).join('\n');
  return `<article id="${id}" data-lesson="${mode}" aria-labelledby="name-${id}">
    <p class="label">${mode === 'cell' ? copy.basics : copy.mechanisms} · ${position} ${copy.position} ${sequence.length}</p>
    <h2 tabindex="-1" id="name-${id}">${item.name}</h2>
    ${illustration(id, item)}
    <p>${item.text}</p>
    <h3>${item.question}</h3>
    <p class="answer">${item.answer}</p>
    ${depth}
    ${recall(copy, id)}
    <nav class="step-controls" aria-label="${copy[mode]}">
      ${prev ? `<a class="mo-btn" href="#${prev}">${copy.previous}</a>` : ''}
      <a class="mo-btn mo-btn-primary" href="#${next}">${action}</a>
    </nav>
  </article>`;
}

function experiment(copy) {
  const options = scenarios.map((value, i) =>
    `<option value="${value}"${i === 1 ? ' selected' : ''}>${copy.presets[i]}</option>`);
  const sliders = Object.entries(copy.controls).map(([id, [label, ...levels]], i) =>
    `<div class="dial">
      <label for="dial-${id}">${label}</label>
      <output for="dial-${id}">${levels.map((level, n) => `<span data-level="${n}" hidden>${level}</span>`).join('')}</output>
      <input id="dial-${id}" name="${id}" type="range" min="0" max="2" step="1" value="${scenarios[1][i]}">
    </div>`);
  const readouts = Object.entries(copy.results).map(([id, [label, ...values]]) =>
    `<div>${label}<strong data-result="${id}">${values.map(v => `<span hidden>${v}</span>`).join('')}</strong></div>`);
  const findings = ['uptake', 'reserve'].map(key =>
    `<p data-finding="${key}">${copy.findings[key].map(v => `<span hidden>${v}</span>`).join(' ')}
      ${key === 'uptake' ? `<span class="limited" hidden>${copy.findings.lowSupply}</span>` : ''}
    </p>`);
  return {
    presetsMarkup: options.join('') + `<option value="" disabled>${copy.custom}</option>`,
    sliders: sliders.join('\n'),
    readouts: readouts.join('\n'),
    findings: findings.join('\n')
  };
}

export function metabolismFields(copy) {
  if (copy.presets.length !== scenarios.length || Object.keys(copy.controls).join() !== 'glucose,insulin,activity,stock') {
    throw new Error('Check metabolism controls and presets');
  }
  for (const id of stations) {
    const item = copy.content[id];
    if (!item?.name || !item.text || !item.question || !item.answer || !item.details?.length
        || (pathways[id] && !item.steps?.length) || (cell[id] && !muscle.includes(`data-site="${id}"`))) {
      throw new Error(`Incomplete metabolism station: ${id}`);
    }
  }
  const fields = { ...copy, ...drawing(copy), ...experiment(copy), lessonsMarkup: stations.map(id => lesson(id, copy)).join('\n') };
  const markup = bench.replace(/{{(\w+)}}/g, (_, key) => {
    if (typeof fields[key] !== 'string') throw Error('Missing muscle translation for ' + key);
    return fields[key];
  });
  return chapterFields(copy, markup);
}
