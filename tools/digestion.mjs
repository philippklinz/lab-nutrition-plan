import { readFileSync } from 'node:fs';

import { courseFields } from './course.mjs';
import { digestionPlate, cover } from './digestion-plates.mjs';

const atlasTemplate = readFileSync(new URL('../templates/digestion-atlas.html', import.meta.url), 'utf8');
const drawing = readFileSync(new URL('../assets/digestion/anatomy.svg', import.meta.url), 'utf8');
const route = ['mouth', 'pharynx', 'oesophagus', 'stomach', 'small', 'large', 'rectum'];
const accessory = { salivary: 'mouth', liver: 'small', gallbladder: 'small', pancreas: 'small' };

// Each pin is [x, y, label row]. Negative rows put the label on the left.
// Detail pins use the same anatomical coordinates as the map. Only label rows
// are measured in the enlarged view. All dimensions refer to SVG viewBoxes.
const atlas = {
  mouth: {
    pin: [283, 88, -63], focus: [289, 90, 4.65], context: ['outline', 'pharynx'],
    parts: [[275, 86, -46], [296, 79, 45], [294, 94, 140]]
  },
  pharynx: {
    pin: [316, 101, 127], focus: [313, 90, 2.45], context: ['outline', 'mouth', 'oesophagus'],
    parts: [[307, 84, -50], [313, 92, 63], [307, 107, -145]]
  },
  oesophagus: {
    pin: [319, 190, -183], focus: [321, 200, .91], context: ['pharynx', 'stomach'],
    parts: [[319, 122, 34], [322, 209, -96], [328, 276, 155]]
  },
  stomach: {
    pin: [376, 293, 266], focus: [352, 308, 1.65], context: ['oesophagus'],
    parts: [[336, 284, -51], [371, 269, 37], [311, 335, -148]]
  },
  small: {
    pin: [350, 442, 438], focus: [310, 417, .9],
    parts: [[285, 359, -40], [350, 442, 86], [254, 481, -150]]
  },
  large: {
    pin: [237, 425, -411], focus: [320, 443, .89], context: ['rectum'],
    parts: [[236, 480, -141], [331, 387, 41], [328, 510, 149]]
  },
  rectum: {
    pin: [320, 535, -523], focus: [320, 537, 3.5], context: ['large'],
    parts: [[321, 518, 34], [317, 535, -91], [320, 553, 150]]
  },
  salivary: {
    pin: [327, 78, 56], focus: [310, 87, 2.85], context: ['outline', 'mouth'],
    parts: [[327, 74, 44], [289, 101, -143], [311, 105, 154]]
  },
  liver: {
    pin: [255, 285, -246], focus: [293, 296, 1.58],
    parts: [[264, 280, -40], [327, 287, 58], [266, 318, -152]]
  },
  gallbladder: {
    pin: [265, 325, -323], focus: [278, 328, 2.85],
    parts: [[266, 326, -78], [289, 320, 44], [293, 349, 156]]
  },
  pancreas: {
    pin: [350, 359, 346], focus: [347, 359, 1.94],
    parts: [[310, 364, -141], [348, 360, 147], [387, 349, 49]]
  }
};

function mapMarkup(organs) {
  const labels = [];
  const guides = [];
  for (const [id, { pin: [x, y, row] }] of Object.entries(atlas)) {
    const left = row < 0;
    const lineY = Math.abs(row);
    const bend = x + (left ? -1 : 1) * Math.abs(y - lineY);
    const side = left ? 'left' : 'right';
    labels.push(`<a href="#${id}" data-organ="${id}" class="pin ${side}" style="top:${(lineY / 5.7).toFixed(3)}%">${organs[id].name}</a>`);
    guides.push(`<g class="guide" data-organ="${id}">
      <path d="M${left ? 176 : 464} ${lineY}H${bend}L${x} ${y}"/>
      <circle cx="${x}" cy="${y}" r="3.7"/>
    </g>`);
  }

  const map = drawing.replace('<svg ', '<svg class="anatomy" aria-hidden="true" ')
    .replace(/<use href="#shape-([a-z]+)"\/>/g, '<use href="#shape-$1" class="organ" data-organ="$1"/>')
    .replace('</svg>', guides.join('\n') + '</svg>');
  return map + labels.join('\n');
}

function closeUp(id, organ) {
  const { focus: [cx, cy, scale], parts, context = [] } = atlas[id];
  const neighbours = context.map(key => `<use href="#${key === 'outline' ? key : 'shape-' + key}"/>`).join('');
  const labels = parts.map(([x, y, row], index) => {
    const px = Math.round(232 + (x - cx) * scale);
    const py = Math.round(88 + (y - cy) * scale);
    const left = row < 0;
    const end = left ? 14 : 450;
    const lineY = Math.abs(row);
    const bend = px + (left ? -1 : 1) * Math.min(42, Math.abs(lineY - py));
    return `<g class="annotation">
      <path d="M${px} ${py}L${bend} ${lineY}H${end}"/>
      <circle cx="${px}" cy="${py}" r="3.5"/>
      <text class="part-label" x="${end}" y="${lineY - 8}" text-anchor="${left ? 'start' : 'end'}">${organ.parts[index]}</text>
      <text class="part-number" x="${end}" y="${lineY + 10}" text-anchor="middle">${index + 1}</text>
    </g>`;
  }).join('\n');
  return `<figure class="inset" data-theme="dark">
    <svg viewBox="0 0 464 176" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <g transform="translate(232 88) scale(${scale}) translate(${-cx} ${-cy})">
        <g opacity=".23">${neighbours}</g>
        <use href="#shape-${id}"/>
      </g>
      ${labels}
    </svg>
    <figcaption><ol>${organ.parts.map(part => `<li>${part}</li>`).join('')}</ol></figcaption>
  </figure>`;
}

function portrait(id, copy) {
  const organ = copy.organs[id];
  const index = route.indexOf(id);
  const related = accessory[id];
  const caption = related ? copy.helper : `${copy.route} · ${index + 1} ${copy.position} ${route.length}`;
  const previous = index > 0 ? `<a class="mo-btn" href="#${route[index - 1]}">${copy.previous}</a>` : '';
  const next = route[index + 1];
  const destination = related || next || route[0];
  const direction = related ? copy.return : copy.next;
  const action = next || related ? direction + ' · ' + copy.organs[destination].name : copy.start;
  return `<article id="${id}" class="portrait" aria-labelledby="name-${id}">
    <div class="portrait-heading">
      <p class="label">${caption}</p>
      <h2 tabindex="-1" id="name-${id}">${organ.name}</h2>
    </div>
    ${closeUp(id, organ)}
    <div class="explanation">
      <p>${organ.text}</p>
      <h3>${organ.question}</h3>
      <p>${organ.answer}</p>
    </div>
    <nav class="step-controls" aria-label="${copy.route}">
      ${previous}
      <a class="mo-btn mo-btn-primary" href="#${destination}">${action}</a>
    </nav>
  </article>`;
}

function organAtlas(copy) {
  const keys = [...route, ...Object.keys(accessory)];
  function options(group) {
    return group.map(id => `<option value="${id}">${copy.organs[id].name}</option>`).join('\n');
  }
  for (const id of keys) {
    const organ = copy.organs[id];
    if (!organ || ![organ.name, organ.text, organ.question, organ.answer].every(Boolean)
        || organ.parts?.length !== atlas[id].parts.length || !organ.parts.every(Boolean)) {
      throw new Error(`Incomplete organ entry for ${id}`);
    }
    if (!drawing.includes(`id="shape-${id}"`) || !drawing.includes(`<use href="#shape-${id}"/>`)) {
      throw new Error(`Missing organ in anatomy.svg: ${id}`);
    }
    if (accessory[id] && !route.includes(accessory[id])) {
      throw new Error(`Unknown return station for ${id}`);
    }
  }
  const fields = {
    ...copy,
    anatomy: mapMarkup(copy.organs),
    pathOptions: options(route),
    supportOptions: options(Object.keys(accessory)),
    portraits: keys.map(id => portrait(id, copy)).join('\n')
  };
  return atlasTemplate.replace(/{{(\w+)}}/g, (_, key) => {
    if (typeof fields[key] !== 'string') throw Error('Missing atlas translation for ' + key);
    return fields[key];
  });
}

export function digestionFields(copy) {
  const modules = copy.modules.map(rows => rows.map(row => {
    const sources = [...row.sources];
    for (const link of copy.connections[row.id] || []) {
      if (!sources.some(([,url]) => url === link[1])) sources.push(link);
    }
    return { ...row, sources };
  }));
  function display(c, {id}) {
    if (id === 'atlas') return { instrument:organAtlas(c) };
    return digestionPlate(c,id);
  }
  return courseFields({...copy,modules},cover(copy.labelling),'digestive',display);
}
