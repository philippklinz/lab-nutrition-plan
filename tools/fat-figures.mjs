// Original teaching diagrams. Chemical bonds, particle views and food samples
// are shown at independent scales. All visible labels come from the locale.
import model from '../fats-model.js';

const gold = '#ffcd72';
const mint = '#79efda';
const white = '#e8f4f4';
const blue = '#7ec8fc';
const repeat = (count, draw) => Array.from({length: count}, (_, i) => draw(i)).join('');
const group = (x, y, angle, body) => `<g transform="translate(${x} ${y}) rotate(${angle})">${body}</g>`;
const edge = (path, color = gold, width = 3) => `<path d="${path}" stroke="${color}" stroke-width="${width}"/>`;
const dot = (x, y, r, color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const label = (x, y, text, color = white, size = 18, anchor = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-size="${size}">${text}</text>`;
const svg = (height, body, width = 420) =>
  `<svg aria-hidden="true" viewBox="0 0 ${width} ${height}" fill="none" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
const arrow = (x, y, length, angle = 0) => group(x, y, angle,
  edge(`M0 0h${length}m-7 -6 7 6 -7 6`, mint, 2.4));

function gradient(name, colors) {
  const stops = colors.map((color,i) => `<stop offset="${i/(colors.length-1)}" stop-color="${color}"/>`);
  return `<linearGradient id="fat-${name}">${stops.join('')}</linearGradient>`;
}

function butter() {
  const slice = `<path d="M0 0L42 -22 104 -12 64 12Z" fill="#fff3ac"/>
    <path d="M0 0L64 12V24L0 12Z" fill="url(#fat-block)"/>
    <path d="M64 12L104 -12V0L64 24Z" fill="#d99433"/>`;
  return `<ellipse cx="149" cy="197" rx="134" ry="28" fill="#05161d"/>
    <ellipse cx="149" cy="186" rx="137" ry="33" fill="#3c6871" stroke="#88acb1"/>
    <ellipse cx="149" cy="181" rx="139" ry="32" fill="#92c4c6" stroke="#d3edeb" stroke-width="2"/>
    <ellipse cx="149" cy="181" rx="124" ry="25" fill="#508088" stroke="#406d76" stroke-width="2"/>
    <path d="M45 95L112 65L244 85L182 121Z" fill="url(#fat-top)" stroke="#fff1ba" stroke-width="2"/>
    <path d="M45 95L182 121V190L45 164Z" fill="url(#fat-block)" stroke="#ffd574" stroke-width="1.5"/>
    <path d="M182 121L244 85V151L182 190Z" fill="url(#fat-side)" stroke="#efbc56" stroke-width="1.5"/>
    ${edge('M48 96L181 121L243 86M182 121V186','#fff1b1',2)}
    <g opacity=".35">${repeat(8, i=>edge(`M${57+i*16} ${100+i*3}l-1 48`,'#fff6b8',1))}</g>
    ${edge('M104 79L193 94M97 85L172 98M161 109L202 87','#efd074',2)}
    ${group(152,178,-3,slice)}${group(148,164,-6,slice)}`;
}

function oil() {
  return `<ellipse cx="451" cy="207" rx="100" ry="17" fill="#05161d"/>
    <path d="M370 49L357 36Q371 39 383 35Q457 15 533 40L527 190Q525 212 454 212Q381 212 379 190Z"
      fill="#254047" stroke="#95cace" stroke-width="2.5"/>
    <ellipse cx="451" cy="44" rx="81" ry="16" stroke="#a9dadd" stroke-width="2"/>
    <path d="M380 94H523L520 187C515 211 391 212 386 187Z" fill="url(#fat-oil)"/>
    <ellipse cx="451.5" cy="94" rx="71.5" ry="14.5" fill="#fadb57" stroke="#fff3ad" stroke-width="2"/>
    <ellipse cx="450" cy="95" rx="64" ry="10" fill="#eaa12f"/>
    ${edge('M385 59L392 180M519 62L514 183','#b3ddd9',2)}
    <path d="M399 61L410 63L416 191L405 188Z" fill="white" opacity=".34"/>
    ${repeat(8,i=>edge(`M${482+i*.1} ${70+i*15}h${i%2?12:24}`,'#fff7d1',2))}
    ${edge('M380 42Q437 18 510 36M392 196Q443 217 509 197','#e2f5f2',2)}`;
}

const crystal = (x,y,angle) => group(x,y,angle,
  '<path d="M-23 0L-8 -5H14L23 0L10 5H-11Z" fill="#ffda86" stroke="#fff5c3"/>' +
  edge('M-16 0H19','#fff4c2',2));
const moving = (x,y,angle) => group(x,y,angle,
  edge('M-13 0L-6 -4L0 0L6 -4L13 3',gold,3) + dot(-13,0,3,'#ffecac'));

export function cover(names) {
  return svg(382, `<defs>
    ${gradient('top',['#fff5b4','#fff0a2','#f8db71'])}
    ${gradient('block',['#ffdf69','#ffea95','#f3c552'])}
    ${gradient('side',['#d49330','#f6ca52'])}
    ${gradient('oil',['#ac5913','#ffe257','#edac18','#e39918','#af6010'])}
    <pattern id="fat-grid" width="25" height="25" patternUnits="userSpaceOnUse">${edge('M0 25V0H25','#204049',1)}</pattern>
  </defs>
  <rect x="3" y="6" width="594" height="367" fill="url(#fat-grid)" opacity=".7"/>
  ${edge('M3 26V6H23M577 6H597V26M3 353V373H23M577 373H597V353M300 52V369M25 266H575','#4f7d83',1.5)}
  ${label(300,32,'20 °C',mint,21)}
  ${butter()}${oil()}
  ${label(149,249,names[0],white,22)}${label(451,249,names[1],white,22)}
  ${group(149,305,0,edge('M-93 8L-48 -13L0 7L48 -13L93 8','#c3cbac',2)+
    repeat(5,i=>crystal(-76+i*38,i%2?-6:6,i%2?26:-26)))}
  ${repeat(7,i=>moving(359+i*31,304+(i%2?8:-5),[9,63,-29,46,15,68,-20][i]))}
  ${label(149,356,names[2],gold,20)}${label(451,356,names[3],gold,20)}`,600);
}

function sample(c, i) {
  const drops = [[75,90,17],[183,129,23],[312,71,13],[294,181,20],[102,202,15]];
  const sticks = [[49,48,8],[91,48,-10],[127,60,48],[144,98,90],[145,140,80],[152,181,88],
    [163,220,47],[201,227,-8],[241,213,-28],[256,180,-105],[253,141,-80],[268,104,-55],[285,65,-74],
    [225,130,-25],[110,142,-6],[65,153,-24],[153,64,-50],[199,57,25],[234,80,40],[262,102,22],
    [307,123,31],[346,147,27],[359,182,76],[362,222,107]];
  const key = (x, index, color) => dot(x,284,6,color)+label(x+13,290,c.legend[index],white,16,'start');
  return svg(310, `<rect x="16" y="13" width="388" height="241" fill="#543c20" stroke="#cca459"/>
    <g opacity="${i ? .95 : .55}">${repeat(42,k=>moving(47+k%7*54,39+Math.floor(k/7)*38+6*Math.sin(k),k*73))}</g>
    ${i ? '' : drops.map(([x,y,r])=>dot(x,y,r,blue)+dot(x-r*.3,y-r*.35,r*.23,'#d7f3ff')).join('')+
      sticks.map(a=>crystal(...a)).join('')}
    ${i ? key(150,0,gold) : key(20,0,gold)+key(167,1,blue)+key(274,2,'#fff4c2')}`);
}

function molecule(c,i) {
  const m = c.molecule;
  const carbonyl = (x,y) => edge(`M${x-3} ${y-13}v-20m6 0v20`,white,2)+label(x,y-40,'O')+label(x,y+6,'C');
  if (i===1) return svg(280, `${label(210,38,m[1],gold,21)}
    ${label(43,150,'HO',mint)}${edge('M63 144H82',mint)}${carbonyl(96,144)}
    ${edge('M108 144L128 124L159 144L190 124L221 144L252 124L283 144L314 124L345 144')}
    ${label(371,150,'CH₃',gold)}${label(95,222,'COOH',mint)}${label(349,222,'CH₃',gold)}
    ${edge('M22 172v9h98v-9M341 172v9h59v-9',white,1.5)}`);
  const joined = i===2;
  const x = joined ? 57 : 159;
  const rows = repeat(3,j=>{
    const y = 80+79*j;
    const tail = joined ? label(x+66,y+6,'O',mint)+edge(`M${x+79} ${y}h23`,mint,4)+
      carbonyl(x+116,y) + edge(`M${x+130} ${y}l22 -13 26 15 26 -15 26 15 26 -15 26 15 26 -15 26 15`) :
      label(x+78,y+6,'OH',mint,21);
    return label(x,y+6,j===1?'CH':'CH₂',white,20)+edge(`M${x+25} ${y}h28`,mint)+tail;
  });
  return svg(319, `${edge(`M${x-6} 96v48m0 30v48`,white,2)}
    ${rows}
    ${joined ? label(104,295,m[2],mint,17)+label(301,295,m[3],gold,17)+edge('M123 254v14h24v-14',mint,2)
      : label(210,296,m[0],mint,21)}`);
}

function geometry(c,i) {
  const saturated = i===2;
  const bend = i===0 ? -1 : 1;
  const atom = (x,y) => dot(x,y,17,'#805620')+label(x,y+7,'C',white,20);
  const hydrogen = (x,y) => dot(x,y,15,'#18645f')+label(x,y+6,'H',mint,18);
  const right = group(246,131,0,`<g transform="scale(1 ${bend})">${edge('M0 0L37 60H76L91 87H131L143 108',gold,4)}
    ${edge('M0 0L37 -60',mint,3)}</g>`);
  return svg(319, `<path d="M18 131H402" stroke="#98b9c9" stroke-width="2" stroke-dasharray="5 7"/>
    ${edge('M174 131L137 71H98L83 44H43L31 23',gold,4)}
    ${edge('M174 131L137 191',mint,3)}${right}
    ${edge(saturated?'M174 131H246':'M174 126H246M174 136H246',gold,4)}
    ${saturated?edge('M174 131L173 76M246 131L247 186',mint,2)+hydrogen(173,76)+hydrogen(247,186):''}
    ${dot(25,13,2.4,gold)}${dot(19,3,2.4,gold)}${dot(395,131+118*bend,2.4,gold)}${dot(401,131+128*bend,2.4,gold)}
    ${atom(174,131)}${atom(246,131)}${hydrogen(137,191)}${hydrogen(283,131-60*bend)}
    ${label(210,234,saturated?'C₁₈H₃₆O₂':'C₁₈H₃₄O₂',gold,21)}
    ${label(210,293,c.shape[i],mint,19)}`);
}

function ruler(c,i) {
  const {delta, family, shorthand} = model.omega(i);
  const x = n => 23+(n-1)*22;
  const chain = repeat(18,k=>{
    const n = k+1;
    const selected = n === 18-family;
    const double = delta.includes(n);
    const bond = double ? `M${x(n)} 132h22m-22 8h22` : `M${x(n)} 136h22`;
    return (n<18 ? edge(bond,selected ? mint : double ? gold : '#73939d',double?3:2) : '') +
      label(x(n),102,n,selected?mint:white,15)+label(x(n),180,19-n,19-n===family?mint:white,15);
  });
  const ends = c.omega;
  return svg(304, `${label(19,31,ends[0],gold,17,'start')}${label(401,31,ends[1],mint,17,'end')}
    ${label(19,66,'COOH',gold,17,'start')}${label(401,66,'CH₃',mint,17,'end')}
    ${arrow(96,60,225)}
    ${chain}${repeat(18,j=>dot(x(j+1),136,5.4,[17-family,18-family].includes(j)?mint:'#ebf5f2'))}
    ${arrow(397,201,22*(family-1),180)}
    ${label(210,234,ends[2],mint,17)}
    ${label(210,264,delta.map(n=>'Δ'+n).join(' · '),gold,18)}
    ${label(210,294,shorthand,white,20)}`);
}

function digestion(c,i) {
  const g = c.gut;
  const shell = (x,y,r,n) => group(x,y,0,dot(0,0,r,'#62451e')+
    repeat(n,k=>group(0,0,k*360/n,edge(`M0 -${r-8}v-10`,gold,3)+dot(0,-r-3,5,mint))));
  const tail = (x,y,angle) => group(x,y,angle,edge('M0 0l17 -7 17 7 17 -7 17 7 17 -7',gold,4)+dot(0,0,6,mint));
  const tag = (x,y) => edge(`M${x} ${y-23}v46`,white,5)+repeat(3,j=>tail(x,y+(j-1)*23,0));
  const wall = edge('M30 216H390M30 225H390','#64bcb7',3)+repeat(30,k=>edge(`M${36+k*12} 215v-10`,mint,3));
  switch(i) {
    case 0:
      return svg(312, `${shell(173,146,101,29)}${tag(131,146)}
        ${label(173,214,g[0],white,17)}
        ${edge('M233 61L256 39H280',mint,2)}${label(347,45,g[1],mint,17)}
        <path d="M259 135q-4 -28 30 -28q38 8 20 46l-17 10 -8 -18Z" fill="#ceb3fa"/>
        ${label(338,188,g[2],white,17)}${label(210,294,'H₂O',blue,19)}`);
    case 1:
      return svg(305, `${tag(33,147)}${label(83,212,'+ 2 H₂O',blue)}
        ${arrow(141,145,54)}${tail(263,50,0)}${tail(263,249,0)}
        ${edge('M263 124v46',white,5)}${tail(263,147,0)}
        ${label(300,93,g[3],gold,17)}${label(301,208,g[4],mint,17)}
        ${label(300,287,g[3],gold,17)}`);
    case 2:
      return svg(310, `${shell(104,88,60,21)}${tail(62,78,2)}${tail(145,103,172)}
        ${label(104,182,g[5],mint)}${arrow(182,85,40)}
        ${tail(245,86,0)}${label(285,55,g[3],gold,17)}
        ${wall}${arrow(287,110,137,90)}${tail(245,269,0)}
        ${label(104,269,g[6])}`);
    case 3:
      return svg(345, `<rect x="17" y="12" width="386" height="167" fill="#173f46" stroke="#76c5bd"/>
        ${label(100,50,g[6])}${tag(55,111)}${arrow(155,111,45)}
        ${shell(290,90,54,18)}${tag(250,92)}${label(291,171,g[7],gold,17)}
        ${arrow(290,185,42,90)}${label(290,253,g[8],mint)}
        ${arrow(290,267,30,90)}${label(290,326,g[9])}`);
    case 4:
      return svg(304, `<path d="M10 28H410V144H10Z" fill="#153d55"/>
        ${edge('M10 28H410M10 144H410',blue,3)}${label(53,92,g[9])}
        ${shell(210,86,50,18)}${tag(168,89)}${arrow(300,83,70)}
        ${arrow(181,149,91,144)}${arrow(239,149,91,36)}
        ${tail(44,231,0)}${tail(278,231,0)}
        ${label(87,274,g[10])}${label(323,274,g[11])}`);
  }
}

// One indicator per sample. The fill changes at a reference temperature.
export function vial() {
  const liquid = '<path d="M10 44H56V87Q56 99 44 99H22Q10 99 10 87Z" fill="url(#fat-oil)"/>' +
    '<ellipse cx="33" cy="44" rx="23" ry="4" fill="#ffdf7b"/>';
  const solid = repeat(5,j=>group(33,48+j*10,j%2?-8:7,crystal(0,0,0)));
  return svg(110, `<path d="M7 15V87Q7 102 21 102H45Q59 102 59 87V15Z" fill="#203e4a" stroke="#a4d5e0" stroke-width="2"/>
    <ellipse cx="33" cy="15" rx="28" ry="5" stroke="#c3e9ee" stroke-width="2"/>
    <g class="fluid">${liquid}</g><g class="crystals">${solid}</g>
    ${edge('M13 25V84','#e4faff88',2)}`,66);
}

export function diagram(c,chapter,i) {
  const draw = { samples:sample, glycerol:molecule, geometry, omega:ruler, digestion };
  return draw[chapter](c,i);
}
