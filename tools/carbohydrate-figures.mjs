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

export { svg, label, edge, repeat };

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

// Keep atom counts distinct from the unit symbols used throughout the lab.
export function atomCounts(name) {
  const atoms = (y, count, element, colour) =>
    label(35,y+7,`${count} ${element}`) +
    repeat(count, i => `<circle cx="${79+15*i}" cy="${y}" r="5.6" fill="${colour}"/>`);
  return svg(144, atoms(22,6,'C','#8dbbda') + atoms(55,12,'H','#e6f4f6') +
    atoms(88,6,'O','#ff9f91') + label(157,133,'C₆H₁₂O₆','gold-text') +
    edge('M264 14h10v33l9 8-9 8v33h-10') +
    unit('Glc',350,55,1.9) + label(350,133,name));
}

export function buildingBlocks({sugars}, {labels}) {
  const main = Array.from({length:8}, (_,i) => [42+i*48,79]);
  return {
    glucose: atomCounts(sugars.Glc),
    sucrose: svg(126, edge('M129 42H291','#ffda91',5) +
      unit('Glc',129,42,1.9) + unit('Fru',291,42,1.9) +
      label(129,113,sugars.Glc) + label(291,113,sugars.Fru)),
    starch: svg(146, edge('M186 79V24','#ffda91',5) +
      strand([[186,24],[234,24],[282,24]]) + strand(main) +
      label(210,137,labels.segment))
  };
}

// Follow the same eight units. The middle view is one possible set of fragments.
function digestionStep(row, view) {
  const pieces = [[8], [3,2,3], [1,1,1,1,1,1,1,1]][view];
  const gap = view===1 ? 70 : 51;
  const pitch = 40;
  const width = (8-pieces.length)*pitch + (pieces.length-1)*gap;
  let left = (420-width)/2;
  const chains = pieces.map(count => {
    const points = Array.from({length:count}, (_,i) => [left+i*pitch,72]);
    left += (count-1)*pitch + gap;
    return count===1 ? unit('Glc',...points[0],.83) : strand(points);
  });
  return svg(160, chains.join('') + label(210,136,row.labels.steps[view],'gold-text'));
}

// Use the same section and the same landmarks in all four cell drawings.
// Wall and membrane have separate contours so their labels point to different layers.
function cellSection(potato = false) {
  const wall = 'M117 65H293Q365 65 380 123L383 192Q380 265 306 265H115Q44 265 36 201L38 128Q45 65 117 65Z';
  const membrane = 'M117 78H293Q354 78 367 125L370 192Q366 252 306 252H115Q55 252 49 200L51 129Q58 78 117 78Z';
  const vacuole = potato
    ? 'M199 125Q209 98 254 98H291Q345 98 346 154L344 193Q341 231 297 232H225Q183 228 188 179Z'
    : 'M134 130Q141 98 193 98H291Q345 98 346 154L344 193Q341 231 297 232H165Q97 231 121 173Z';
  return `<path d="${wall}" fill="#17382e" stroke="#90d5a5" stroke-width="15"/>
    ${edge(wall,'#549674',2)}
    <path d="${membrane}" fill="#25554f" stroke="#79f8df" stroke-width="3.5"/>
    <path d="${vacuole}" fill="#133f5c" stroke="#7abce2" stroke-width="2.5"/>
    <ellipse cx="90" cy="142" rx="26" ry="20" fill="#8061a6" stroke="#d7bbff" stroke-width="2.5"/>
    <ellipse cx="90" cy="142" rx="21" ry="15" stroke="#ae90ce" stroke-width="1.5"/>`;
}

// A dark underlay keeps a pointer distinct where it crosses the cell wall.
function pointer(x, y, end, color = '#effafa') {
  const path = `M${x} ${y}${end}`;
  return edge(path,'#10252b',5) + edge(path,color,2) +
    `<circle cx="${x}" cy="${y}" r="4.3" stroke="#10252b" stroke-width="2" fill="${color}"/>`;
}

export function plantAnatomy({parts}) {
  return svg(334, `${cellSection()}
    ${pointer(121,65,'V48L106 33','#c6f4ce')}
    ${label(92,23,parts.wall[0])}
    ${pointer(298,78,'V48L313 33','#79f8df')}
    ${label(312,23,parts.membrane[0])}
    ${pointer(90,145,'V293','#e1caff')}
    ${label(90,319,parts.nucleus[0])}
    ${pointer(298,242,'V282L311 294','#b9eddf')}
    ${label(311,319,parts.cytoplasm[0])}
    ${label(232,173,parts.vacuole[0])}`);
}

function amyloplast(x, y, scale) {
  return group(x,y,scale,`<ellipse rx="47" ry="35" transform="rotate(-26)" fill="#214846" stroke="#85f8dd" stroke-width="3"/>
    ${grain(0,0,.92)}`);
}

function sucrose(x,y,size) {
  return group(x,y,size,edge('M-25 0H25','#ffde93',6)+unit('Glc',-25,0)+unit('Fru',25,0));
}

function appleContents(copy, names) {
  const singles = [[157,139],[207,121],[265,163],[313,134],[197,177],[155,205],[307,204]];
  return `${singles.map(([x,y],j)=>unit(j%3?'Fru':'Glc',x,y,.56)).join('')}
    ${sucrose(239,205,.57)}${sucrose(193,149,.53)}
    ${edge('M8 297H412','#50767e',1.5)}
    ${unit('Glc',65,340,.84)}${label(65,390,copy.sugars.Glc)}
    ${unit('Fru',205,340,.84)}${label(205,390,copy.sugars.Fru)}
    ${sucrose(349,340,.84)}${label(349,390,names.sucrose)}`;
}

function potatoContents(names) {
  return `${amyloplast(99,207,.91)}${amyloplast(152,118,.56)}
    ${amyloplast(156,174,.54)}
    ${edge('M73 229L157 343M135 211L252 311','#a4cbcd',1.6)}
    ${amyloplast(210,351,1.31)}
    ${label(70,357,names.amyloplast,'mint-text')}
    ${pointer(152,352,'H134','#85f8dd')}
    ${label(350,357,names.granule,'gold-text')}
    ${pointer(233,352,'H278','#ffde93')}`;
}

function wallDetail(names) {
  const row = y => group(57,y,1,edge('M0 0H306','#ffdc91',4) +
    repeat(10,k=>unit('Glc',34*k,0,.63)));
  return `${edge('M165 265H255','#ffc665',14)}
    ${edge('M165 273L28 301M255 273L392 301','#ffd88d',2)}
    <rect x="28" y="301" width="364" height="72" stroke="#ffcd7b" stroke-width="2" fill="#102d36"/>
    ${row(322)}${row(352)}
    ${label(97,404,names.cellulose)}${unit('Glc',203,397,.52)}${label(311,404,names.residue,'gold-text')}`;
}

function plant(copy, {parts, labels}, i) {
  const detail = i===0 ? appleContents(copy,labels) : i===1 ? potatoContents(labels) : wallDetail(labels);
  return svg(416, `${cellSection(i===1)}
    ${pointer(90,130,'V35','#e1caff')}
    ${label(90,24,parts.nucleus[0])}
    ${pointer(262,114,'V51L278 34','#9edfff')}
    ${label(279,24,parts.vacuole[0])}
    ${detail}`);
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
    if (end) row += label(234,y+7,'CH₂OH');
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
    ${label(267,89,'O') }${label(171,30,'CH₂OH','mint-text')}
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

function absorption(c, {route,views}, i) {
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

export function picture(copy, chapter, row, view, substrate) {
  switch (chapter) {
    case 'basics': return digestionStep(row,view);
    case 'stores': return plant(copy,row,view);
    case 'sugars': return fischer(view);
    case 'rings': return ring(view);
    case 'pairs': return pair(copy,substrate);
    case 'polymers': return polymer(view);
    case 'cooking': return cooking(view);
    case 'absorption': return absorption(copy,row,view);
    default: throw new Error('Unknown carbohydrate plate');
  }
}

// Additional plates use the same local symbols and colour conventions.
const gold = '#ffcd72', mint = '#76f0d7', blue = '#82c6ed';
const dot = (x,y,r,colour=gold) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${colour}"/>`;
const arrow = (x,y,length,angle=90) => `<g transform="translate(${x} ${y}) rotate(${angle})">${
  edge(`M0 0h${length}m-7 -6 7 6 -7 6`,mint,2.5)}</g>`;
const tag = (x,y,width,text,colour=mint) =>
  `<rect x="${x-width/2}" y="${y-21}" width="${width}" height="42" stroke="${colour}" fill="#173745"/>`+
  label(x,y+7,text,colour===gold?'gold-text':'mint-text');
const carbons = (x,y,n) => repeat(n,i=>dot(x+24*(i-(n-1)/2),y,9));

function groups(t) {
  function chain(x,keto) {
    const y = keto ? 137 : 74;
    return label(x,23,t[Number(keto)])+
      edge(`M${x} 90v31m0 32v31m0 32v25`)+
      repeat(3,i=>{
        const top = 74+63*i;
        const carbonyl = y===top;
        const left = i===2;
        if (keto && i===0) return label(x+24,top+7,'CH₂<tspan class="mint-text">OH</tspan>');
        const h = 'H';
        return label(x,top+7,'C',carbonyl?'gold-text':'')+
          (carbonyl ? edge(`M${x+15} ${top-3}h30m-30 6h30`,gold,3)+label(x+63,top+7,'O','gold-text')+
            (keto?'':edge(`M${x-15} ${top}h-31`)+label(x-62,top+7,h)) :
            edge(`M${x-45} ${top}h30m30 0h30`)+
            label(x-69,top+7,left?'HO':h,left?'mint-text':'')+label(x+69,top+7,left?h:'OH',left?'':'mint-text'));
      })+label(x,266,'⋮')+label(x,309,t[2+Number(keto)],'gold-text');
  }
  return svg(325,chain(103,false)+chain(317,true));
}

function linkage(t) {
  return svg(263,label(210,24,t[2]+' · α(1→4)','gold-text')+
    unit('Glc',84,135,2.65)+unit('Glc',289,135,2.65)+
    edge('M140 135H169M201 135H233',mint,4)+label(185,142,'O','mint-text')+
    label(144,113,'C1')+label(228,113,'C4')+
    edge('M344 135H365',gold,3)+label(388,142,'OH','gold-text')+
    label(185,71,t[0],'mint-text')+edge('M185 82V113',mint,2)+
    label(336,243,t[1],'gold-text')+edge('M343 149V215',gold,2));
}

function fibre(t) {
  return svg(254,label(210,23,t[3])+
    [74,210,346].map((x,i)=>group(x,0,1,
      edge('M-58 52V203H58V52',blue,2)+
      repeat(26,j=>dot(-47+j*37%95,70+j*29%124,2.8,blue))+
      (i===0?repeat(4,j=>edge(`M-39 ${155+j*9}l78 -15`,gold,4)):
        i===1?repeat(3,j=>edge(`M-43 ${86+38*j}q41 -44 56 10t32 -7`,gold,4)):
        repeat(8,j=>edge(`M${-42+j%2*57} ${77+33*Math.floor(j/2)+(j%2)*9}q13 -15 26 6`,gold,4)))+
      label(0,240,t[i]))).join(''));
}

function digestion(t) {
  return svg(327,label(210,24,t[0])+
    edge('M168 151V79',mint,5)+strand([[168,79],[252,79]])+
    strand([[84,151],[168,151],[252,151],[336,151]])+
    label(98,116,'α(1→6)','mint-text')+label(296,116,'α(1→4)','gold-text')+
    arrow(210,181,45)+label(284,211,'+ 5 H₂O')+
    repeat(6,i=>unit('Glc',60+60*i,261,.82))+label(210,316,t[1]));
}

function gradient(t) {
  const membrane = x=>repeat(14,i=>{
    const y=59+i*16;
    return edge(`M${x-8} ${y}h16`,'#397183',5)+dot(x-9,y,5,blue)+dot(x+9,y,5,blue);
  });
  // Both arrows of a carrier pass through the same highlighted membrane region.
  const carrier = (x,name)=>
    `<rect x="${x-42}" y="84" width="84" height="115" fill="#173745" stroke="${mint}"/>`+
    label(x,148,name,'mint-text');
  return svg(290,label(65,24,t[0])+label(208,24,t[1])+label(354,24,t[2])+
    membrane(124)+membrane(296)+carrier(124,'SGLT1')+carrier(296,t[4])+
    label(45,76,t[3],'gold-text')+unit('Glc',44,105,.78)+arrow(66,105,109,0)+
    label(44,184,'2 Na⁺','mint-text')+arrow(77,178,98,0)+
    label(223,87,'3 Na⁺','mint-text')+arrow(233,105,132,0)+
    arrow(367,178,134,180)+label(375,208,'2 K⁺','mint-text')+
    label(209,249,'1 ATP','gold-text')+edge('M238 234L267 199',gold,2));
}

function lactose(t) {
  const pair = x=>edge(`M${x} 69h21`,gold,3)+unit('Gal',x,69,.45)+unit('Glc',x+21,69,.45);
  return svg(278,label(210,23,t[0])+
    repeat(10,i=>pair(19+i*40))+
    edge('M11 96v9H280v-9M294 96v9H409v-9')+arrow(146,108,31)+arrow(351,108,31)+
    repeat(7,i=>unit('Gal',30+i*38,170,.62)+unit('Glc',30+i*38,209,.62))+
    repeat(3,i=>group(0,119,1,pair(301+i*40)))+
    label(146,259,t[1],'mint-text')+label(351,259,t[2],'gold-text'));
}

function fermentation(t) {
  return svg(271,label(210,30,t[0]+' · 6 C')+carbons(210,69,6)+
    edge('M210 89V112H113M210 112H318',mint,2.5)+arrow(113,112,35)+arrow(318,112,35)+
    carbons(113,179,4)+carbons(318,179,2)+
    label(113,220,t[1])+label(318,220,t[2])+label(113,257,'C₄H₈O₂','gold-text')+label(318,257,'2 CO₂','gold-text'));
}

function glycolysis(t) {
  return svg(314,label(210,24,t[0]) + carbons(210,55,6) +
    arrow(210,77,49)+label(102,106,t[1])+label(302,106,'−2 ATP','gold-text')+
    edge('M105 132H315',mint,2)+
    [105,315].map(x=>arrow(x,132,33)+carbons(x,194,3)+label(x,234,t[3])+
      label(x,274,'+2 ATP','mint-text')+label(x,304,'+1 NADH','mint-text')).join('')+
    label(210,276,t[2],'number'));
}

function glycogen(t) {
  return svg(339,tag(104,32,188,t[0],gold)+tag(316,32,188,t[1],gold)+
    [104,316].map(x=>arrow(x,61,73)+arrow(x,188,68)).join('')+
    label(51,106,'−1 ATP','gold-text')+label(254,106,'0 ATP','gold-text')+
    tag(210,161,406,t[2])+
    label(210,230,'−1 ATP + 4 ATP')+
    [104,316].map((x,i)=>tag(x,284,188,t[3])+label(x,334,'+'+(2+i)+' ATP','mint-text')).join(''));
}

function regulation(t) {
  const transporter = (x,y,angle=0)=>`<g transform="rotate(${angle} ${x} ${y})">${edge(`M${x} ${y-10}v20`,mint,7)}</g>`;
  const snapshot = (x,count)=>group(x,0,1,
    edge('M-87 91H87M-87 103H87',blue,2)+repeat(count,i=>transporter((i-(count-1)/2)*29,97))+
    `<circle cy="190" r="51" stroke="${blue}" stroke-width="3"/>`+
    repeat(10-count,i=>{
      const a=i*360/(10-count), r=a*Math.PI/180;
      return transporter(51*Math.sin(r),190-51*Math.cos(r),a);
    }));
  return svg(323,label(210,22,t[0])+label(108,61,t[2])+label(312,61,t[3])+
    snapshot(108,2)+snapshot(312,5)+arrow(184,191,52,0)+
    label(108,275,'8 × 10','mint-text')+label(312,275,'5 × 10','mint-text')+label(210,313,t[1]));
}

function fasting(t) {
  return svg(305,label(210,25,t[2],'gold-text')+
    edge('M342 109V54H78',mint,3)+arrow(78,54,49)+
    tag(78,132,132,t[0])+tag(342,132,132,t[1])+
    edge('M78 158V251H342',mint,3)+arrow(342,251,93,-90)+
    label(156,191,'+2 ATP','mint-text')+label(224,87,'−4 ATP','gold-text')+
    label(224,115,'−2 GTP','gold-text')+label(210,291,t[3],'gold-text'));
}

function fructose(t) {
  return svg(336,tag(104,25,186,t[0],gold)+tag(316,25,186,t[1],gold)+
    [104,316].map((x,i)=>arrow(x,51,36)+tag(x,114,186,t[2+i])+arrow(x,141,55)).join('')+
    label(56,172,'PFK-1','gold-text')+tag(210,223,406,t[4])+arrow(210,250,42)+label(210,325,t[5],'gold-text'));
}

const plates = { groups, linkage, fibre, digestion, gradient, lactose, fermentation,
  glycolysis, glycogen, regulation, fasting, fructose };

export function staticPlate(id,t) {
  if (!plates[id] || !t) throw new Error('Missing carbohydrate plate for '+id);
  return plates[id](t)+`<figcaption>${t.at(-1)}</figcaption>`;
}
