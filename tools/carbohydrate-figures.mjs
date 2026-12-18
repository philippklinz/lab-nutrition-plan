// Schematic plates. Glc, Gal and Fru symbols identify units, not ring conformations.
import { readFileSync } from 'node:fs';

const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
const group = (x, y, scale, shape) => `<g transform="translate(${x} ${y}) scale(${scale})">${shape}</g>`;
const edge = (d, stroke = '#98c6ce', width = 2) =>
  `<path d="${d}" stroke="${stroke}" stroke-width="${width}"/>`;
const label = (x, y, text, tone = '') => `<text x="${x}" y="${y}" class="${tone}">${text}</text>`;
const svg = (height, content, width = 420) =>
  `<svg aria-hidden="true" viewBox="0 0 ${width} ${height}" fill="none" stroke-linejoin="round" stroke-linecap="round">${content}</svg>`;
export const unit = (id, x, y, size = 1) => group(x, y, size, `<use href="#unit-${id}"/>`);
const grain = (x, y, scale) => group(x, y, scale,
  `<g transform="rotate(-26)"><ellipse rx="39" ry="27" fill="#82633e" stroke="#ffe2a0" stroke-width="2"/>
   ${repeat(6, i => `<ellipse cx="${12 - 2*i}" rx="${4 + i*5.7}" ry="${3 + i*3.8}" stroke="#ffda91" stroke-width="1.35"/>`)}</g>`);

function symbols() {
  const gradient = (id, start, end) => `<radialGradient id="tone-${id}" cx=".34" cy=".2" r=".84">
    <stop stop-color="${start}"/><stop offset="1" stop-color="${end}"/></radialGradient>`;
  return `<defs>
    ${gradient('Glc', '#fff1be', '#ec9a31')}
    ${gradient('Fru', '#d2fff2', '#37c6b5')}
    ${gradient('Gal', '#f3e8ff', '#be98ef')}
    <path id="unit-Glc" d="M-20 0L-10 -17.32H10L20 0 10 17.32H-10Z" fill="url(#tone-Glc)" stroke="#ffdd8a" stroke-width="1.6"/>
    <circle id="unit-Fru" r="18" fill="url(#tone-Fru)" stroke="#97f7de" stroke-width="1.6"/>
    <rect id="unit-Gal" x="-17" y="-17" width="34" height="34" fill="url(#tone-Gal)" stroke="#d7bbff" stroke-width="1.6"/>
    <pattern id="plate-grid" width="24" height="24" patternUnits="userSpaceOnUse">
      ${edge('M0 24V0H24', '#24404a', 1)}
    </pattern>
  </defs>`;
}

export function cover(names) {
  // Retain the same fruit section as the overview, without its measuring grid.
  const source = readFileSync(new URL('../assets/apple-section.svg', import.meta.url), 'utf8');
  const apple = source.slice(source.indexOf('<defs>'), source.indexOf('<!-- Reference grid')) +
    source.slice(source.indexOf('<!-- The fruit'), source.lastIndexOf('</svg>'));
  const lens = (x, diagram) => group(x, 239, 1, `<circle r="71" fill="#0f3039" stroke="#87c7c7" stroke-width="1.6"/>
    <circle r="64" stroke="#50838a" stroke-dasharray="2 6"/>${diagram}`);
  return svg(360, `${symbols()}
    <rect x="3" y="6" width="594" height="316" fill="url(#plate-grid)" opacity=".67"/>
    ${edge('M3 25V6H22M578 6H597V25M3 303V322H22M578 322H597V303M300 6V322', '#4e8084', 1.4)}
    ${group(-26, 5, .52, apple)}
    <image href="assets/carbohydrates/potato.svg" x="368" y="21" width="197" height="161"/>
    ${edge('M88 115V239H122M507 119V239H478', '#a8fff2', 2)}
    <g stroke="#d6fff9" stroke-width="2.5" fill="#10685f"><circle cx="88" cy="115" r="5"/><circle cx="507" cy="119" r="5"/></g>
    ${lens(180, unit('Fru',-28,-17,.64)+unit('Glc',9,-29,.61)+unit('Fru',33,3,.54)+
      edge('M-25 23H6','#ffd794',4)+unit('Glc',-25,23,.59)+unit('Fru',6,23,.59))}
    ${lens(420, edge('M-42 14H42M0 14V-13L22-31','#ffd794',4) +
      repeat(5, i => unit('Glc',-42+21*i,14,.47))+unit('Glc',0,-13,.47)+unit('Glc',22,-31,.47))}
    ${label(98,276,names[0],'specimen-left') }${label(502,276,names[1],'specimen-right')}
    ${label(180,349,names[2],'gold-text') }${label(420,349,names[3],'gold-text')}`,600);
}

function plant(i) {
  const wall = 'M55 60Q110 18 178 31L332 38Q383 68 388 138L371 237Q315 274 194 263L74 251Q43 225 33 151Z';
  const vesicle = 'M77 91C131 47 247 72 304 66C357 69 363 129 343 207C308 250 151 222 102 221Q54 193 77 91Z';
  return svg(295, `<path d="${wall}" fill="#21514e" stroke="${i===2?'#faca77':'#77c9a9'}" stroke-width="13"/>
    ${edge(wall,'#112e29',2)}<path opacity="${i===1?0:1}" d="${vesicle}" fill="#113544" stroke="#67aea9" stroke-width="2"/>
    <ellipse cx="176" cy="47" rx="19" ry="11" fill="#5c679c" stroke="#cfbbff"/>
    ${i===0? [[106,102],[153,91],[188,114],[245,96],[308,102],[97,161],[172,187],[257,194],[320,184],[127,199],[257,134]].map(([x,y],j) => unit(j%3?'Fru':'Glc',x,y,.48)).join('')+
      [0,1,2].map(j=>group(126+j*82,145+18*(j%2),1,edge('M0 0H25','#ffde93',4)+unit('Glc',0,0,.56)+unit('Fru',25,0,.56))).join(''):
      i===1? [[108,106,.9],[197,119,1.3],[292,102,.74],[124,189,1.1],[228,197,.8],[312,170,1.1]].map(a=>grain(...a)).join(''):
      `${edge('M62 233L111 198M346 250L315 198','#ffdc99',2)}
       <rect x="89" y="93" width="242" height="116" fill="#0e2732" stroke="#ffce7e"/>
       ${repeat(3,j=>group(109,120+31*j,1,edge('M0 0H199','#aaccbc',4)+repeat(9,k=>unit('Glc',25*k,0,.49))))}`}
    `);
}

function fischer(i) {
  const keto = i === 1;
  const carbonyl = keto ? 1 : 0;
  const groups = repeat(6, j => {
    const y = 33 + 49*j;
    const end = j===5 || (keto && j===0);
    const oxo = j===carbonyl;
    const right = j!==2 && !(i===2 && j===3);
    const tone = oxo ? 'gold-text' : j===3 ? 'mint-text' : '';
    let row = label(97,y+6,j+1,'number');
    if (end) row += label(210,y+7,'C')+label(240,y+7,'H₂OH');
    else if (oxo) row += edge('M223 '+(y-3)+'h36m-36 6h36','#ffca72',2.4) +
      label(210,y+7,'C',tone)+label(277,y+7,'O',tone) +
      (keto ? '' : edge('M156 33H196')+label(141,40,'H'));
    else row += edge(`M168 ${y}H252`, j===3?'#7fe6d6':'#a7cdd0',2.4)+
      label(142,y+7,right?'H':'HO',tone)+label(278,y+7,right?'OH':'H',tone);
    if(j<5)row += edge(`M210 ${y+(oxo||end?14:0)}V${y+49-(j+1===carbonyl||j===4?14:0)}`);
    return row;
  });
  return svg(347, groups+label(210,330,'C₆H₁₂O₆','gold-text'));
}

function ring(i) {
  const beta = i===1;
  return svg(280, `${edge('M329 137L283 91M251 82H147L86 137L147 193H268L329 137','#f8ca83',4)}
    ${edge('M147 193H268','#f8ca83',9)}${edge('M86 137V185M147 193V138M267 193V231M147 82V43','#f8ca83',3)}
    ${label(267,89,'O') }${label(147,30,'C','mint-text')+label(177,30,'H₂OH','mint-text')}
    ${label(86,211,'OH') }${label(147,127,'OH') }${label(267,258,'OH')}
    ${edge('M329 137V'+(beta?90:185),'#7aefda',4)}
    ${label(329,beta?78:211,'OH','mint-text')}
    ${[[352,144],[246,217],[122,217],[63,144],[130,77],[96,30]].map(([x,y],k)=>label(x,y,k+1,'number')).join('')}
    ${label(211,150,beta?'β':'α','anomer')}`);
}

function pair(c, {units: [a,b], bond}) {
  const product = (x,id) => unit(id,x,118,2.4) + label(x,209,c.sugars[id]);
  return svg(263, `<g class="linked">
    ${edge('M115 118H193M227 118H305','#f5c379',4)}${label(210,125,'O','gold-text')}
    ${product(115,a)}${product(305,b)}${label(210,44,bond,'gold-text')}
    </g><g class="released">
    ${product(86,a)}${product(334,b)}${label(210,126,'+')}
    ${label(210,44,'+ H₂O','mint-text')}</g>`);
}

function strand(points, flip = false) {
  return edge('M'+points.join('L'),'#f7cd8b',5) + points.map(([x,y],j) =>
    unit('Glc',x,y,.83) + (flip ? `<circle cx="${x}" cy="${y+(j%2?7:-7)}" r="3" fill="#6f4219"/>` : '')
  ).join('');
}

function polymer(i) {
  const row = y => Array.from({length:9},(_,j) => [34+j*44,y]);
  const branch = (x,y,dy) => edge(`M${x} ${y}v${dy}`,'#62e3cd',5) +
    strand([[x,y+dy],[x+44,y+dy],[x+88,y+dy]]);
  const branches = i===1 ? branch(166,169,-70) :
    i===2 ? branch(78,150,-68)+branch(254,150,-68)+branch(166,150,68) : '';
  const main = i===0 ? strand(row(154).map(([x,y],j)=>[x,y+40*Math.cos(j*Math.PI/4)])) :
    i===3 ? [91,149,207].map(y=>strand(row(y),true)).join('') :
      strand(row(i===1?169:150));
  return svg(280, branches + main + label(210,265,i===3?'β(1→4)':'α(1→4)','gold-text') +
    (branches ? label(210,38,'α(1→6)','mint-text') : ''));
}

function cooking(i) {
  const water = (x,y) => `<circle cx="${x}" cy="${y}" r="4.3" fill="#69c8ff"/>`;
  const drops = repeat(34, j=>water(210+188*Math.cos(j*.185),154+128*Math.sin(j*.185)));
  const interior = repeat(33, j=>water(66+(j*79)%288,70+(j*57)%164));
  const strands = repeat(5, k=> {
    const ordered = i===0 || (i===2 && k<3);
    const bend = j => i===0 ? (k%2 ? 9*Math.sin(j*1.6) : 0) : ordered ? 0 : 19*Math.cos(j*1.72+k);
    const points = Array.from({length:7},(_,j)=>[
      (ordered?120:70)+(ordered?30:46)*j,
      (i===0?94:i===2?76:65) + k*(ordered?30:43) + bend(j)
    ]);
    return edge('M'+points.join('L'),'#e5b35b',3) +
      points.map(([x,y])=>unit('Glc',x,y,.56)).join('');
  });
  return svg(310, `<ellipse cx="210" cy="154" rx="${i?174:141}" ry="${i?117:97}"
    fill="#463c30" stroke="#ffda91" stroke-width="2" stroke-dasharray="${i?'6 8':'none'}"/>
    ${drops}${i?interior:''}${strands}`);
}

function absorption(c,i) {
  const {route,views} = c.chapters[7];
  const arrow = (x,y,dy) => edge(`M${x} ${y}v${dy}m-6 -6 6 6 6 -6`,'#77e4d7',2.5);
  const start = label(210,31,views[i][0],'gold-text');
  if (i===3) return svg(360, start+strand([[100,72],[144,72],[188,72],[232,72],[276,72],[320,72]],true)+
    label(210,122,route[7])+arrow(210,140,51)+label(210,225,route[5],'mint-text')+
    arrow(210,245,40)+label(210,320,route[6]));
  const carrier = (x,id) => unit(id,x-57,118,.68) + label(x+13,125,c.sugars[id]) +
    arrow(x,137,19) + `<rect x="${x-49}" y="167" width="98" height="32" fill="#503c27" stroke="#f8ca83"/>` +
    label(x,190,id==='Fru'?'GLUT5':'SGLT1','gold-text') + arrow(x,204,17);
  const transport = i===0 ? carrier(210,'Glc') : carrier(110,i===1?'Glc':'Gal')+carrier(310,i===1?'Fru':'Glc');
  return svg(404, `${start}${arrow(210,43,23)}
    <rect x="17" y="183" width="386" height="97" fill="#15424a" stroke="#64b4ac"/>
    ${repeat(38,k=>edge(`M${25+10*k} 171v14`,'#77dccd',4))}
    ${label(210,88,i===0?route[0]+' · '+route[1]:route[1])}${transport}
    ${label(210,248,route[2])}<rect x="161" y="264" width="98" height="32" fill="#503c27" stroke="#f8ca83"/>
    ${label(210,287,'GLUT2','gold-text')}${arrow(210,309,39)}
    ${label(210,382,route[3]+' → '+route[4],'mint-text')}`);
}

export function picture(copy, chapter, view, substrate) {
  switch (chapter) {
    case 0: return plant(view);
    case 1: return fischer(view);
    case 2: return ring(view);
    case 3: return pair(copy,substrate);
    case 4: return polymer(view);
    case 6: return cooking(view);
    case 7: return absorption(copy,view);
    default: throw new Error('Unknown carbohydrate plate');
  }
}
