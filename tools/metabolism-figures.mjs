// Paths express relationships, never measured fluxes. Labels come from both editions.
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../assets/' + path + '.svg', import.meta.url), 'utf8');
const body = read('energy/body');
const bread = read('metabolism/bread');
const svg = (width, height, content) => `<svg viewBox="0 0 ${width} ${height}" fill="none"
  stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${content}</svg>`;
const label = (x, y, name, kind = '') => `<text x="${x}" y="${y}" class="${kind}">${name}</text>`;
const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');
const group = (x, y, scale, shape) => `<g transform="translate(${x} ${y}) scale(${scale})">${shape}</g>`;
const spot = (x, y, r = 9, fill = 'url(#gold)') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const sugar = (x, y, scale = 1) => group(x, y, scale,
  '<path d="M-9 -16H9L18 0 9 16H-9L-18 0Z" fill="url(#gold)" stroke="#ffe0a6" stroke-width="2"/>');

// Indices indicate which views highlight each edge or node.
const highlight = states => `data-lit="${states}"`;
const arrow = (d, states) => `<path class="route-line" ${highlight(states)} d="${d}" marker-end="url(#way)"/>`;
const node = (x, y, width, name, states) => `<g class="route-node" ${highlight(states)}>
  <rect x="${x - width / 2}" y="${y - 19}" width="${width}" height="38"/>${label(x, y + 6, name)}</g>`;

export function frontispiece(copy) {
  const [loaf, glucose, breath] = copy.figureLabels;
  return svg(620, 294, `<defs>
    ${bread}
    <marker id="way" viewBox="0 0 10 10" markerWidth="4.5" markerHeight="4.5" refX="8" refY="5" orient="auto-start-reverse">
      <path d="M0 0L10 5 0 10Z" fill="#70e7d2"/>
    </marker>
    <radialGradient id="oxygen-ball" cx=".35" cy=".2">
      <stop stop-color="#f2ffff"/><stop offset=".45" stop-color="#8fdfda"/><stop offset="1" stop-color="#267b8a"/>
    </radialGradient>
  </defs>
  <g stroke="#3b6469" stroke-width="1">
    <path d="M6 22H614M6 266H614M6 13V31M614 13V31M6 257V275M614 257V275"/>
    ${repeat(19, i => `<path d="M${31 * (i + 1)} 22v6M${31 * (i + 1)} 260v6"/>`)}
  </g>
  ${group(4, 56, .87, '<use href="#loaf"/>')}
  <circle cx="69" cy="147" r="20" stroke="#fff4d8" stroke-width="2"/>
  <path d="M84 133Q170 48 260 107" stroke="#ffcc78" stroke-width="2" stroke-dasharray="4 7"/>
  <circle cx="312" cy="131" r="77" fill="#173440" stroke="#437078"/>
  <path d="M312 45v16M312 201v16M226 131h16M382 131h16" stroke="#72b5b4"/>
  <g stroke="#ffc574" stroke-width="5">
    <path d="M270 131L291 97H333L354 131 333 165H291ZM291 97L273 70"/>
  </g>
  ${[[270,131],[291,97],[354,131],[333,165],[291,165],[273,70]].map(([x,y]) => spot(x, y, 10)).join('')}
  ${spot(333, 97, 10, 'url(#oxygen-ball)')}
  <path d="M355 131H503" stroke="#ffc574" stroke-width="2" stroke-dasharray="4 7"/>
  <g transform="translate(523 131) rotate(-25)">
    <path d="M-55 -4H55M-55 4H55" stroke="#bfe7df" stroke-width="3"/>
    ${spot(-53, 0, 25, 'url(#oxygen-ball)')}${spot(0, 0, 21)}${spot(53, 0, 25, 'url(#oxygen-ball)')}
  </g>
  ${label(98, 239, loaf)}${label(312, 239, glucose)}${label(523, 239, breath)}
  `);
}

export function exchange(names) {
  return svg(470, 369, `<svg x="100" y="12" width="270" height="340" viewBox="0 0 310 416">
    ${body.slice(body.indexOf('<defs>'), body.indexOf('</svg>'))}</svg>
    <g ${highlight('012')}>${label(60, 63, names[0])}${group(30, 65, .25, '<use href="#loaf"/>')}
      ${arrow('M99 81H153L203 72', '012')}</g>
    <g ${highlight('01')}>${label(62, 163, names[1])}${arrow('M27 180H144L193 151', '01')}

      ${label(391, 48, names[2])}${arrow('M266 71H439', '01')}
      ${label(407, 159, names[3])}
      <path d="M369 181q8 -11 16 0t16 0t16 0t16 0M369 192q8 -11 16 0t16 0t16 0t16 0" stroke="#ffbf70" stroke-width="3"/>
      ${label(405, 304, names[4])}${arrow('M280 314H438','01')}</g>
    <g ${highlight('02')}>${label(61, 266, names[5])}
      ${arrow('M98 260H121L198 188','02')}
      ${label(58, 324, names[6])}${arrow('M101 319H186','02')}</g>`);
}

function nutrients(i) {
  switch (i) {
    case 0:
      return repeat(7, j => sugar(60 + j * 50, 124, 1.35)) +
        repeat(3, j => sugar(186 + j * 50, 81, 1.35));
    case 1:
      return `<path d="M35 137Q87 12 135 117T230 114T360 129" stroke="#739aa8" stroke-width="6"/>` +
        [[35,137],[55,98],[80,80],[110,89],[135,117],[153,147],[182,166],[211,148],[230,114],[249,88],[278,67],[313,72],[337,96],[360,129]]
          .map(([x, y], j) => spot(x, y, 15, ['#77ddc8','#8cc3ed','#cbb1f4','url(#gold)'][j % 4])).join('');
    case 2:
      return `<path d="M73 52V178" stroke="#a9e3dd" stroke-width="13"/>` +
        repeat(3, j => group(73, 52 + j * 63, 1,
          `<path d="M0 0l24 -12 23 14 23 -14 23 14 23 -14 23 14 23 -14 23 14 23 -14 23 14 23 -14" stroke="#ffbf64" stroke-width="9"/>`));
    case 3:
      return `<path d="M130 160L205 86 280 160" stroke="#85b5bd" stroke-width="8"/>
        ${spot(205, 86, 45, 'url(#oxygen-ball)')}${label(205, 92, 'O', 'ink')}
        ${[130, 280].map(x => spot(x, 160, 25, '#d6f1f3') + label(x,166,'H','ink')).join('')}`;
    case 4:
      return `<path d="M104 79Q110 47 145 47H265Q300 47 306 79L313 140Q304 180 266 180H144Q106 180 97 140Z"
        fill="#173b44" stroke="#77ddc8" stroke-width="3" stroke-dasharray="4 6"/>${label(205, 133, 'B₁', 'vitamin')}`;
    case 5:
      return ['Na⁺','K⁺','Ca²⁺'].map((ion, j) => spot(81 + j * 124, 111, 44, '#23525a') +
        label(81 + j * 124, 119, ion, 'ions')).join('');
  }
}

export function gallery(names, starch = false) {
  const grain = repeat(9, j => `<ellipse cx="${189 + j * 2}" cy="112" rx="${12 + j * 16}" ry="${10 + j * 10}"
    transform="rotate(-12 205 112)" stroke="#ffdc96" stroke-width="2" fill="#e2a858" fill-opacity=".08"/>`);
  const fragments = repeat(7, j => sugar(48 + j * 50 + (j > 2 ? 18 : 0), 116, 1.25)) +
    '<path d="M183 73V164" stroke="#90ffee" stroke-dasharray="6 6" stroke-width="2"/>';
  const images = [group(64, 1, 1.28, '<use href="#loaf"/>'), grain, fragments,
    '<image href="assets/metabolism/glucose.svg" width="410" height="215"/>'];
  return svg(410, 266, names.map((name, i) => `<g data-frame="${i}">
    ${starch ? images[i] : nutrients(i)}${label(205, 249, name)}</g>`).join(''));
}

export function transport(n) {
  return svg(464, 385, `
    ${arrow('M155 40H78V137','0')}
    ${label(78, 99, n[7], 'hint')}
    ${arrow('M309 40H390V137','1')}
    ${arrow('M78 184V252H148','03')}
    ${arrow('M390 184V252H316','1')}
    ${arrow('M232 183V229','23')}
    ${arrow('M154 241L104 184','23')}
    ${arrow('M201 274L109 334','012')}
    ${arrow('M263 274L355 334','12')}
    ${node(232, 40, 154, n[0], '01')}
    ${node(78, 160, 115, n[1], '023')}
    ${node(390, 160, 112, n[2], '1')}
    ${node(232, 160, 181, n[6], '23')}
    ${node(232, 252, 157, n[3], '0123')}
    ${node(97, 357, 151, n[4], '012')}
    ${node(367, 357, 151, n[5], '12')}`);
}

export function coupling(n) {
  const p = i => spot(151 + i * 44, 104, 17) + label(151 + i * 44, 110, 'P', 'ink');
  return svg(430, 298, `
    ${label(215, 26, n[3])}
    <path d="M172 104H260" stroke="#fdd892" stroke-width="4"/>
    ${group(21, 0, 1, repeat(3, p))}
    ${label(215, 73, 'ATP')}
    ${group(0, 128, 1, '<path d="M151 104H194" stroke="#fdd892" stroke-width="4"/>' + repeat(2, p))}
    ${spot(286,232,17)}${label(286,238,'P','ink')}
    ${label(171, 201, 'ADP')}${label(240,239,'+')}${label(286,201,n[2])}
    ${arrow('M119 232C30 232 30 104 154 104','02')}
    ${arrow('M278 104C393 104 393 232 308 232','1')}
    ${label(76, 169, n[0], 'hint')}${label(357, 169, n[1], 'hint')}
    ${label(217,285,n[4])}`);
}

export function network(n) {
  // The amino acid branch shows possible entry points for different carbon skeletons.
  return svg(530, 458, `
    ${arrow('M80 53V94','0')}
    ${arrow('M80 138V201','02')}
    ${arrow('M242 53V164L148 210','1')}
    ${arrow('M409 53V94','2')}
    ${arrow('M459 51H490V224H475','2')}
    ${arrow('M332 115H150','2')}
    ${arrow('M368 137L300 171L149 223','2')}
    ${arrow('M342 135L312 156V297H162','2')}
    ${arrow('M80 246V274','012')}
    ${arrow('M157 311L242 348','012')}
    ${arrow('M304 393V413','012')}
    ${arrow('M158 285H218','012')}
    ${arrow('M473 42H515V274H475','2')}
    ${node(80, 31, 136, n[0], '0')}
    ${node(242, 31, 136, n[1], '1')}
    ${node(409, 31, 136, n[2], '2')}
    ${node(80, 116, 136, n[3], '02')}
    ${node(80, 224, 136, n[4], '012')}
    ${node(409, 224, 128, n[6], '2')}
    ${node(409, 274, 128, n[7], '2')}
    ${node(408, 116, 155, n[10], '2')}
    <g class="route-node" data-lit="012">
      <ellipse cx="85" cy="297" rx="74" ry="25"/>${label(85,303,n[5])}
    </g>
    ${label(244,291,'CO₂')}
    ${node(304, 371, 190, n[8], '012')}
    ${node(304, 436, 190, n[9], '012')}
    ${label(431,442,'ATP')}
    ${arrow('M400 436H410','012')}`);
}
