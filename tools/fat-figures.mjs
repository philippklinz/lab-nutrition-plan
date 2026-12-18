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

// These plates introduce the notation before the reader encounters it in a model.
const dashed = (d,colour=blue) => `<path d="${d}" stroke="${colour}" stroke-width="2.5" stroke-dasharray="4 7"/>`;
const tag = (x,y,w,name,colour=white) =>
  `<rect x="${x-w/2}" y="${y-22}" width="${w}" height="44" stroke="${colour}" fill="#173745"/>` +
  label(x,y+7,name,colour,19);
const ribbon = (x,y,n=8,w=14) => group(x,y,0,edge('M0 0'+repeat(n,i=>`l${w} ${i%2?7:-7}`),gold,5));

function fat(t) {
  return svg(290,label(210,24,t[0],white,22)+
    edge('M92 75V189',mint,13)+repeat(3,i=>{
      const y=75+57*i;
      return ribbon(103,y,[12,10,14][i],18)+dot(92,y,9,mint);
    })+edge('M92 208v27',mint,2)+edge('M204 209v13h159v-13M283.5 222v13',gold,2)+
    label(92,264,t[1],mint,18)+label(283.5,264,t[2],gold,18));
}

function atoms(t) {
  return svg(240,[0,1].map(i=>{
    const x=104+212*i;
    const bond=i?'M-21 -5H21M-21 5H21':'M-21 0H21';
    return group(x,110,0,edge(bond,mint,4)+[-1,1].map(side=>group(side*36,0,0,
      label(0,8,'C',gold,25)+edge('M0 -19V-47M0 18V46',white,2.5)+
      label(0,-58,'H')+label(0,70,'H')+(i?'':edge(`M${side*16} 0h${side*20}`,white,2.5)+label(side*50,7,'H'))
    )).join(''))+label(x,225,t[i],mint,19);
  }).join(''));
}

function water(t) {
  const atom=(x,y,o)=>dot(x,y,o?23:17,o?'#285875':'#1c5653')+
    label(x,y+7,o?'O':'H',o?blue:mint,20);
  return svg(280,edge('M72 199L89 132H157M300 80L261 132L300 184',white,4)+
    dashed('M179 132H233',gold)+atom(89,132,true)+atom(157,132,false)+atom(72,199,false)+
    atom(261,132,true)+atom(300,80,false)+atom(300,184,false)+
    label(46,125,'δ−',blue)+label(158,105,'δ+',mint)+label(45,236,'δ+',mint)+
    label(244,91,'δ−',blue)+label(341,83,'δ+',mint)+label(341,192,'δ+',mint)+
    label(89,30,t[0],blue)+edge('M89 43V95',blue,2)+
    label(300,30,t[1],mint)+edge('M300 43V53',mint,2)+
    edge('M206 147V233',gold,1.7)+label(206,263,t[2],gold));
}

function alcohol(t) {
  return svg(299,label(210,25,t[0],mint,20)+edge('M88 61V49H332V61',mint,2)+
    repeat(3,i=>group(94+i*116,0,0,label(0,91,'OH',mint,24)+
      edge('M0 105V140',mint)+label(0,168,'C',gold,27)+edge('M0 178V212',white)+label(0,237,'H',white,22)))+
    edge('M42 159H75M113 159H191M229 159H307M345 159H379',white)+
    label(26,167,'H',white,22)+label(395,167,'H',white,22)+label(210,282,t[1]+' · C₃H₈O₃',gold,22));
}

function packing(t) {
  const ties = (n,y)=>repeat(n,j=>dashed(`M${93+j*47} ${y}v27`,mint));
  return svg(294,label(210,24,t[0],white,20)+ribbon(70,58,14,20)+
    ties(6,63)+ribbon(70,104,14,20)+label(210,158,t[1],white,20)+
    ribbon(70,194,14,20)+ties(3,200)+ribbon(70,240,6,20)+
    edge('M190 240l20 -7 17 21 21 -4 17 21 21 -4 17 21',gold,5));
}

function membrane(t) {
  const head=(x,y)=>dot(x,y,8,mint)+dot(x-2,y-2,3,'#cef9ed');
  const lipid = (x,y,a)=>group(x,y,a,edge('M-3 2L-5 21L-4 47M4 3L6 21L4 47',gold,3)+head(0,0));
  return svg(259,label(98,28,t[0])+label(306,28,t[1])+
    repeat(18,i=>group(98,125,20*i,edge('M0 -64V-11',gold,4)+head(0,-65)))+
    repeat(8,i=>lipid(222+i*24,76,0)+lipid(222+i*24,174,180))+
    head(30,232)+label(50,239,t[2],mint,18,'start')+
    edge('M220 232h21',gold,4)+label(253,239,t[3],gold,18,'start'));
}

function uptake(t) {
  return svg(325,tag(210,29,212,t[0])+
    edge('M210 51V68H107M210 68H313',mint,2.4)+
    [107,313].map((x,i)=>arrow(x,68,28,90)+label(x,122,t[1+i*3])+
      label(x,152,i?'18:1':'4:0',gold,22)+arrow(x,169,26,90)+
      tag(x,228,180,t[2+i*3],mint)+arrow(x,253,26,90)+label(x,308,t[3+i*3])).join(''));
}

function particles(t) {
  return svg(310,dot(208,151,108,'#513927')+repeat(32,i=>group(208,151,11.25*i,
    edge('M-4 -113v21M4 -113v21',gold,3)+dot(0,-116,7,mint)))+
    edge('M126 68Q145 37 194 35Q225 37 248 47','#d0b1fd',16)+
    label(61,34,t[2],'#d0b1fd')+edge('M66 46L135 57','#d0b1fd',2)+
    label(367,68,t[0],mint)+edge('M360 79L315 100',mint,2)+
    label(208,158,t[1],gold,22)+ribbon(161,110,6)+ribbon(161,202,6)+
    label(56,264,t[3],blue));
}

function storage(t) {
  return svg(278,label(210,24,t[0])+
    repeat(4,i=>group(23+i*108,62,0,
      edge('M0 0V70',mint,7)+repeat(3,j=>ribbon(j<i?16:2,j<i?110+17*j:35*j,4,11))+
      (i<3?arrow(55,35,34):'')))+
    edge('M20 247h21',mint,6)+label(51,253,t[1],mint,18,'start')+
    edge('M165 247h21',gold,6)+label(193,253,t[2],gold,18,'start'));
}

function activation(t) {
  return svg(325,label(93,26,t[0])+label(328,26,t[2])+
    tag(93,75,154,t[3],gold)+arrow(93,102,43,90)+label(52,130,'CPT1',mint,17)+
    tag(328,75,154,t[3],gold)+arrow(328,147,43,-90)+label(367,130,'CPT2',mint,17)+
    repeat(14,i=>edge(`M198 ${52+17*i}h24`,'#325767',6)+dot(198,52+17*i,5.5,blue)+dot(222,52+17*i,5.5,blue))+
    tag(93,174,154,t[4],gold)+tag(328,174,154,t[4],gold)+
    arrow(173,174,72)+label(93,258,t[5],mint)+label(328,258,t[5],mint)+arrow(242,252,65,180)+
    label(210,315,t[1],blue));
}

function cycle(t) {
  return svg(310,tag(210,29,227,t[0]+' · 2 C',gold)+arrow(210,55,49,90)+
    edge('M75 186Q49 111 160 112',mint,3)+arrow(160,112,40)+
    arrow(219,112,54)+tag(339,112,123,t[1]+' · 6 C',mint)+
    edge('M339 135Q345 183 296 199',mint,3)+arrow(296,199,22,157)+tag(225,213,94,'5 C',mint)+
    arrow(175,213,16,180)+tag(82,213,148,t[2],mint)+label(82,264,'4 C',mint)+
    arrow(332,166,45)+label(382,152,'CO₂',gold)+arrow(164,224,45,90)+label(164,296,'CO₂',gold));
}

function synthesis(t) {
  return svg(290,label(56,27,t[0],mint)+label(247,27,t[1],gold)+
    repeat(8,i=>{
      const x=42+i*47;
      const pair=(y)=>dot(x-9,y,8,i?gold:mint)+dot(x+9,y,8,i?gold:mint);
      return pair(76)+(i?dot(x,52,7,blue):'')+pair(228);
    })+
    label(214,120,'7 × CO₂',blue)+arrow(46,111,85,90)+arrow(371,111,85,90)+
    label(210,175,'2 + 7 × 2 = 16',white,24)+label(210,276,t[2]+' · 16:0',gold,21));
}

function essential(t) {
  return svg(300,label(104,26,'Omega-6',mint,22)+label(314,26,'Omega-3',gold,22)+
    tag(104,75,194,t[0],mint)+tag(314,75,194,t[2],gold)+
    label(104,126,'18:2 n−6')+label(314,126,'18:3 n−3')+
    arrow(104,141,42,90)+arrow(314,141,42,90)+
    tag(104,216,194,t[1],mint)+label(104,270,'20:4 n−6')+
    label(314,206,'EPA · 20:5 n−3',gold)+arrow(314,216,32,90)+label(314,274,'DHA · 22:6 n−3',gold));
}

const plates = { fat, atoms, water, alcohol, packing, membrane, uptake, particles, storage, activation, cycle, synthesis, essential };
export function plateFor(id,t) {
  if (!plates[id] || !t) throw new Error('Missing fat diagram for '+id);
  return plates[id](t)+`<figcaption>${t.at(-1)}</figcaption>`;
}

function drops(t,division) {
  const oilDrop = (x,y,r) => dot(x,y,r,'url(#fat-oil)')+dot(x-r*.32,y-r*.35,r*.18,'#fff6b8');
  return svg(214,oilDrop(89,86,38)+arrow(168,86,43)+repeat(4,i=>{
    const k=i+1, num=k**3, cols=Math.ceil(Math.sqrt(num)), rows=Math.ceil(num/cols);
    const radius=38/k;
    const dx=Math.min(2*radius+6,161/cols);
    const dy=Math.min(2*radius+6,161/rows);
    return `<g data-division="${k}" opacity="${k===division?1:0}">`+repeat(num,j=>
      oilDrop(313+(j%cols-(cols-1)/2)*dx,86+(Math.floor(j/cols)-(rows-1)/2)*dy,radius))+'</g>';
  })+label(89,200,t[4])+label(312,200,t[5]));
}

function titration(t,ph,lang) {
  const x = value=>52+85*(value-2.8);
  const y = value=>179-1.42*model.exercises.acid({ph:value}).ionised;
  const path = repeat(81,i=>{
    const value = 2.8+i/20;
    return (i?'L':'M')+x(value).toFixed(2)+' '+y(value).toFixed(2);
  });
  return svg(249,label(52,21,t[2]+' (%)',mint,18,'start')+
    repeat(3,i=>edge(`M52 ${179-71*i}H392`,'#45626a',1)+label(26,185-71*i,50*i,blue,17))+
    edge('M52 37V179H392',blue,2)+edge(path,mint,3)+
    repeat(5,i=>label(x(2.8+i),207,(2.8+i).toLocaleString(lang),blue,17))+
    label(222,239,t[0])+
    `<g data-ph transform="translate(${x(ph)} ${y(ph)})">${dot(0,0,9,gold)}${dot(0,0,4,'#0e2028')}</g>`);
}

function turnover(t,clearance) {
  return svg(228,label(52,21,t[6],mint,18,'start')+
    repeat(3,i=>edge(`M52 ${158-60*i}H388`,'#45626a',1)+label(26,164-60*i,50*i,blue,17))+
    edge('M52 38V158H388',blue,2)+
    repeat(7,i=>label(52+i*56,184,i,blue,17))+label(220,215,t[7])+
    `<polyline data-tracer points="${model.tracer(clearance).join(' ')}" transform="translate(52 158) scale(56 -1.2)"
      vector-effect="non-scaling-stroke" stroke="${mint}" stroke-width="3"/>`);
}

function interval(t,baseline) {
  const {expected,lower,upper} = model.exercises.evidence({baseline});
  return svg(175,label(30,21,t[0],gold,18,'start')+
    label(30,86,t[5],mint,18,'start')+
    repeat(4,i=>edge(`M${30+120*i} 32V134`,'#45626a',1)+label(30+120*i,157,100*i,blue,17))+
    edge('M30 134H390',blue,2)+
    `<g transform="translate(30 0) scale(1.2 1)">
      <rect data-baseline width="${baseline}" y="36" height="13" fill="${gold}"/>
      <path data-interval d="M${lower} 97v18m0 -9H${upper}m0 -9v18" stroke="${mint}" stroke-width="3"/>
      <circle data-estimate cx="${expected}" cy="106" r="6" fill="${mint}"/>
    </g>`);
}

function observations(t,hour,lang) {
  const x = i=>74+144*i, y=v=>183-165*(v-1);
  const marker=(i,v,j)=>j===0?dot(x(i),y(v),8,mint):
    `<rect x="${x(i)-5}" y="${y(v)-5}" width="10" height="10" fill="${gold}"/>`;
  return svg(300,label(15,22,t[4],white,18,'start')+
    repeat(5,i=>edge(`M54 ${183-33*i}H395`,'#42636e',1)+label(23,189-33*i,(1+0.2*i).toLocaleString(lang,{minimumFractionDigits:1}),blue,17))+
    edge('M54 43V195H395',blue,2)+
    `<path data-time d="M0 42V194" transform="translate(${x(hour/2)} 0)" stroke="#ddf6f7" stroke-width="2" stroke-dasharray="4 5"/>`+
    repeat(3,i=>label(x(i),220,2*i))+label(215,248,t[5])+
    model.series.map((values,j)=>values.map((v,i)=>marker(i,v,j)).join('')).join('')+
    dot(75,278,7,mint)+label(93,284,t[1],mint,18,'start')+
    `<rect x="236" y="272" width="12" height="12" fill="${gold}"/>`+label(258,284,t[2],gold,18,'start'));
}

export function plotFor(id,names,values,lang) {
  if (id==='acid') return titration(names,values.ph,lang);
  if (id==='delivery') return turnover(names,values.clearance);
  if (id==='evidence') return interval(names,values.baseline);
  if (id==='emulsion') return drops(names,values.division);
  if (id==='conclusion') return observations(names,values.hour,lang);
  return '';
}
