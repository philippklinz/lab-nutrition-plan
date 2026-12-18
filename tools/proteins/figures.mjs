// Schematic plates. Coordinates stay in one common 420-unit drawing space.
const ink = '#e2f5fa', blue = '#8bc5ef', mint = '#79f2db', gold = '#ffcb79', rose = '#ffab9b';
const repeat = (count, draw) => Array.from({length:count}, (_,i)=>draw(i)).join('');
const group = (transform,body) => `<g transform="${transform}">${body}</g>`;
const path = (d,stroke=mint,width=3,fill='none',dash='none') =>
  `<path d="${d}" stroke="${stroke}" stroke-width="${width}" fill="${fill}" stroke-dasharray="${dash}"/>`;
const dot = (x,y,r,fill,stroke='#0e2429') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
const label = (x,y,name,colour=ink,size=20) =>
  `<text x="${x}" y="${y}" fill="${colour}" font-size="${size}" text-anchor="middle">${name}</text>`;
const box = (x,y,width,height,fill='#143b47',stroke='#598690') =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}" stroke="${stroke}"/>`;
const plate = (h,body) =>
  `<svg viewBox="0 0 420 ${h}" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const arrow = (x,y,toX,toY,colour=mint,w=3) => {
  const angle = Math.atan2(toY-y,toX-x)*180/Math.PI;
  return path(`M${x} ${y}L${toX} ${toY}`,colour,w) +
    group(`translate(${toX} ${toY}) rotate(${angle})`,path('M-10 -6L0 0-10 6',colour,w));
};

// Draw the back of each helix first, then lay the front ribbon over it.
function helix(turns, step, radius) {
  function face(i,front) {
    const x = step*(front ? i+.5 : i);
    const y = front ? radius : -radius;
    const end = x+step/2;
    const a = x+y, b = end+y;
    const side = front ? 'front' : 'back';
    return path(`M${x} ${y} C${a} ${y} ${b} ${-y} ${end} ${-y}
      v15 C${b} ${-y+15} ${a} ${y+15} ${x} ${y+15}Z`,
      front ? mint : '#459e9d',1.25,`url(#jade-${side})`);
  }
  return repeat(turns,i=>face(i,false))+repeat(turns,i=>face(i,true));
}
export function ribbon() {
  const gradient = (id,a,b,c) => `<linearGradient id="${id}" x2="0" y2="1">
    <stop stop-color="${a}"/><stop offset=".47" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  const turn = (x,y,angle,n,step,r) => group(`translate(${x} ${y}) rotate(${angle})`,group(`translate(0 ${r-7.5})`,helix(n,step,r)));
  const loop = d=>path(d,'#122c36',13)+path(d,'#51b5ad',9)+path(d,'#adfff2',2);
  return `<svg viewBox="0 0 552 334" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
    <defs>
      ${gradient('jade-front','#26988e','#acffeb','#259290')}
      ${gradient('jade-back','#133e46','#298483','#144856')}
      ${['#79ebd8','#ffca74','#a4beff','#ff9e86'].map((col,i)=>`<radialGradient id="protein-bead-${i}" cx=".34" cy=".22" r=".79"><stop stop-color="#fff"/><stop offset=".48" stop-color="${col}"/><stop offset="1" stop-color="${col}" stop-opacity=".65"/></radialGradient>`).join('')}
      <pattern id="protein-grid" width="24" height="24" patternUnits="userSpaceOnUse">${path('M0 24V0H24','#28434b',1)}</pattern>
    </defs>
    <rect x="3" y="6" width="546" height="322" fill="url(#protein-grid)"/>
    ${path('M4 28V6H26M526 6H548V28M4 306V328H26M526 328H548V306','#4a7779',1.5)}
    ${loop('M66 175C19 219 93 305 143 242')}
    ${turn(143,242,-67,6,32,31)}
    ${loop('M218 65C252 17 315 30 315 66')}
    ${turn(315,66,78,5,38,33)}
    ${loop('M355 252C365 309 455 272 401 227')}
    ${turn(401,227,-70,4,36,26)}
    ${loop('M450 92C443 19 375 69 362 134')}
    ${turn(362,134,147,5,39,28)}
    ${loop('M198 240C141 269 247 326 296 269')}
  </svg>`;
}

const bead = (x,y,i,r=12) => dot(x,y,r,`url(#protein-bead-${[0,2,1,0,3,2,1,0,2,0,3,1][i%12]})`);
const chain = (points,start=0,r=12) =>
  (points.length>1 ? path('M'+points.join('L'),'#bce3dd',4) : '') +
  points.map(([x,y],i)=>bead(x,y,i+start,r)).join('');
const row = (n,x,y,gap) => Array.from({length:n},(_,i)=>[x+i*gap,y]);
const coil = [[0,60],[28,49],[35,14],[69,0],[98,22],[112,52],[145,41],[144,8],[110,-5],[71,35],[52,68],[80,89]];

function protein(t) {
  return plate(345,bead(71,33,0,16)+label(215,40,t[0]) +
    chain(row(12,29,100,33)) + label(210,144,t[1]) +
    group('translate(139 204)',chain(coil)) + label(210,332,t[2]));
}
function amino(t) {
  return plate(275,
    box(9,99,86,59,'#143d4e',blue)+box(239,25,170,133,'#483929',gold)+
    label(52,137,'H₂N',blue,29)+path('M87 128H156M193 128H256M291 128H336') +
    label(174,137,'C',ink,29)+label(274,137,'C',gold,29)+label(368,137,'OH',gold,29) +
    path('M174 108V71M174 150V197M269 107V74M279 107V74')+
    label(174,55,'H',ink,29)+label(274,59,'O',gold,29)+label(174,226,'R',mint,29)+
    label(68,184,t[0],blue,18)+label(321,184,t[1],gold,18)+label(174,259,t[2],mint));
}
function sides(t) {
  return plate(283, ['–H','–CH₃','–CH₂OH','–CH₂–COO⁻','–(CH₂)₄–NH₃⁺'].map((formula,i)=>{
    const y=30+56*i;
    return label(91,y+6,t[i]) + path(`M177 ${y}h22`,'#64969e',2) +
      label(305,y+7,formula,[ink,gold,mint,rose,blue][i],23);
  }).join(''));
}
function peptide(t) {
  return plate(265,label(96,28,t[0],blue)+label(311,28,t[1],mint)+
    label(96,67,'H₂N–CH₂–COOH',blue,20)+label(207,67,'+')+label(317,67,'H₂N–CH(CH₃)–COOH',mint,19)+
    arrow(210,88,210,128)+label(116,164,'H₂N–CH₂–C(=O)',blue,21)+
    path('M199 157H211',gold,4)+label(306,164,'NH–CH(CH₃)–COOH',mint,19)+
    label(210,202,'+ H₂O',gold,22)+label(210,249,t[2]));
}
function backbone(t) {
  return plate(257,box(144,26,135,202)+
    label(51,137,'N')+label(119,137,'Cα')+label(181,137,'C′',gold)+label(243,137,'N',gold)+label(308,137,'Cα')+label(377,137,'C′')+
    path('M66 130H98M137 130H167M258 130H286M327 130H360')+path('M195 130H229',gold,6)+
    path('M177 111V71M185 111V71M243 150V190',gold,2)+label(181,58,'O')+label(243,216,'H')+
    label(79,98,'φ',mint,28)+label(343,98,'ψ',mint,28)+
    label(75,180,t[0],mint,17)+label(212,249,t[1],gold,18)+label(345,180,t[2],mint,17));
}
function secondary(t) {
  const sheet = path('M235 50H351V39L392 61 351 83V72H235Z',gold,1.8,'#976331');
  return plate(296,group('translate(108 43) rotate(90)',helix(4,39,44)) +
    path('M144 43V121M57 102V180',gold,3,'none','5 6')+
    sheet+group('translate(627 197) rotate(180)',sheet)+group('translate(0 150)',sheet)+
    repeat(4,i=>path(`M${259+32*i} 76v44m0 32v44`,mint,2.4,'none','4 6'))+
    label(103,274,t[0])+label(313,274,t[1]));
}
function folding(t) {
  return plate(315,
    path('M111 221C45 253 13 175 82 157L144 129C187 108 137 30 88 74S185 99 228 63C316 -10 422 110 327 147L271 129C183 105 273 265 347 209',blue,9)+
    path('M145 129H275',gold,5)+dot(188,129,17,'#604421',gold)+dot(231,129,17,'#604421',gold)+
    label(188,136,'S',gold)+label(231,136,'S',gold)+label(84,26,t[0])+label(331,26,t[1])+
    path('M84 37L142 128M331 37L273 126',ink,1.5)+label(210,294,t[2],gold));
}
function assembly(t) {
  const sub = (i,x,y,code,col) => group(`translate(${x} ${y})`,
    path('M-69 -20Q-56 -64 0 -43Q78 -71 75 -5T0 45Q-77 69 -69 -20Z',col,2,i%2?'#164955':'#273956')+
    label(-37,8,code,col,26)+box(1,-20,42,42,'#583b33',rose)+label(22,8,'Fe',ink,18)+
    dot(43,-20,10,rose)+dot(54,-31,10,rose));
  return plate(318,label(210,25,t[0])+sub(0,128,100,'α',blue)+sub(1,291,100,'β',mint)+
    sub(1,128,213,'β',mint)+sub(0,291,213,'α',blue)+label(210,304,t[1],rose));
}
function heat(t) {
  return plate(336,group('translate(164 15) scale(.62)',chain(coil))+label(210,97,t[0])+
    chain(row(12,34,146,32))+label(210,191,t[1])+
    chain(row(6,22,248,29))+chain(row(6,254,248,29),6)+label(210,299,t[2]));
}
function catalysis(t) {
  return plate(295,arrow(28,242,28,21,ink,2)+arrow(28,242,398,242,ink,2)+
    label(126,23,t[0],ink,19)+label(215,282,t[3])+
    path('M50 166C110 166 130 44 204 44S279 208 388 208',gold,4)+
    path('M50 166C110 166 130 125 204 125S279 208 388 208',mint,4)+
    label(322,52,t[1],gold,18)+label(177,111,t[2],mint,18)+
    dot(50,166,6,ink)+dot(388,208,6,ink));
}
function membranes(leftGaps,rightGaps) {
  const membrane = x => repeat(12,i=>{
    const y = 55+i*20;
    if ((x===96 ? leftGaps : rightGaps).includes(y)) return '';
    return path(`M${x} ${y}h26`,'#237267',6) + dot(x,y,5,mint)+dot(x+26,y,5,mint);
  });
  return membrane(96)+membrane(298);
}
function transport(t) {
  return plate(327,membranes([175,195],[75,95])+[52,210,357].map((x,i)=>label(x,27,t[i],ink,18)).join('')+
    box(85,67,48,90,'#3b3f5d',blue)+box(287,118,48,38,'#3b3f5d',blue)+box(287,196,48,80,'#3b3f5d',blue)+
    label(108,191,'SGLT1',blue)+label(313,93,'GLUT2',blue)+
    label(43,70,'2 Na⁺',gold)+arrow(20,88,176,88,gold)+label(48,120,t[3],mint,17)+
    arrow(20,138,394,138)+label(240,202,'3 Na⁺',gold)+arrow(235,219,394,219,gold)+
    arrow(394,253,235,253,blue)+label(233,283,'2 K⁺',blue)+label(317,313,'1 ATP',ink));
}
function mutation(t) {
  return plate(264,label(210,24,t[0])+path('M210 37L291 60',ink,2)+box(273,61,40,164,'#173d46',mint)+
    ['VHLTPEE','VHLTPVE'].map((seq,i)=>{
      const y=88+i*102;
      return label(42,y+6,i?'HbS':'HbA',ink,18)+[...seq].map((aa,j)=>label(87+41*j,y+6,aa,j===5?gold:ink,22)).join('')+
        label(155,y+42,t[1+i]+(i?'  ·  0':'  ·  −1'),gold,19);
    }).join(''));
}
function information(t) {
  return plate(245,label(210,25,t[0]) + ['GAG','GUG'].map((codon,i)=>{
    const y=88+96*i;
    return label(28,y+7,'5′')+label(220,y+7,'3′') +
      [...codon].map((base,j)=>box(47+53*j,y-24,48,48,j===1?'#57462b':'#183849')+
        label(71+53*j,y+8,base,j===1?gold:ink,25)).join('')+
      arrow(247,y,270,y)+label(344,y+7,t[i+1]);
  }).join(''));
}
function transcription(t) {
  return plate(299,[['ATG','GAA','GGT','TAA'],['TAC','CTT','CCA','ATT'],['AUG','GAA','GGU','UAA']].map((bases,i)=>{
    const y=62+101*i;
    return label(210,y-40,t[i]) + label(25,y+7,i===1?'3′':'5′')+label(395,y+7,i===1?'5′':'3′')+
      bases.map((b,j)=>box(47+83*j,y-21,77,43,i===2?'#153f39':'#123148')+label(85+j*83,y+8,b,i===2?mint:blue,23)).join('');
  }).join(''));
}
function targeting(t) {
  return plate(317,label(77,28,t[0])+label(250,28,t[1],blue)+
    path('M118 74H40C-5 74 -5 153 40 153H192Q229 111 192 74H150',mint,6)+
    box(118,58,32,28,'#285474',blue)+path('M245 36L151 61',blue,2)+
    arrow(134,22,134,103,gold)+label(63,121,t[2])+
    repeat(4,i=>path(`M${254+i*19} 79q-22 35 0 70`,mint,8))+
    dot(141,117,10,gold)+arrow(163,115,230,115,gold)+dot(280,115,8,gold)+
    label(313,181,t[3]) + arrow(326,112,358,112,gold)+dot(387,114,24,'#163842',mint)+dot(387,114,8,gold)+
    label(325,55,t[4],ink,17)+path('M355 53L382 88',ink,1.5)+
    arrow(387,150,374,181,gold)+path('M16 246H341C357 246 324 192 366 192S375 246 392 246H411',mint,5)+
    dot(366,215,8,gold)+arrow(366,232,366,259,gold)+dot(366,282,9,gold)+label(199,287,t[5]));
}
function turnover(t) {
  return plate(267,label(75,29,t[0],mint,18)+label(210,29,t[1],ink,18)+label(343,29,t[2],gold,18)+
    [40,300].map((n,i)=>{
      const y=89+114*i;
      return arrow(19,y,132,y,mint,3+i*5)+arrow(288,y,401,y,gold,3+i*5)+
        label(74,y-19,n,mint)+label(345,y-19,n,gold)+box(147,y-30,126,60)+
        label(210,y+8,'1 000',ink,24)+label(210,y+56,t[3+i]);
    }).join(''));
}
function digestion(t) {
  const parts = [[6,6],[3,4,2,3],[2,1,1,3,2,1,1,1]];
  return plate(293,parts.map((segments,i)=>{
    const y=39+i*100;
    let j=0;
    const spread = 370/(11+0.6*(segments.length-1));
    return segments.map((count,k)=>{
      const piece=chain(row(count,25+spread*(j+.6*k),y,spread),j,10);
      j+=count;
      return piece;
    }).join('') + label(210,y+43,t[i]);
  }).join(''));
}
function uptake(t) {
  return plate(321,membranes([155,175,255,275],[])+[54,210,357].map((x,i)=>label(x,28,t[i],ink,17)).join('')+
    box(85,81,48,40)+box(85,193,48,40)+box(287,112,48,51)+
    bead(33,101,0)+arrow(53,101,180,101)+bead(202,101,0)+
    chain([[22,212],[49,212]],1)+arrow(68,212,159,212)+label(113,169,'PEPT1',blue)+
    path('M173 211Q234 211 242 158',gold,2,'none','4 6')+bead(179,210,1)+bead(217,196,2)+
    bead(242,156,2)+bead(237,123,1)+arrow(262,138,370,138)+bead(390,138,1)+
    label(195,63,t[3],mint,17)+label(109,269,t[4],gold,17));
}
function essential(t) {
  return plate(367,[...'HILKMFTWV'].map((code,i)=>
    label(117,31+i*39,code,gold,22)+label(239,31+i*39,t[i])).join(''));
}
function nitrogen(t) {
  return plate(258,label(210,26,t[4],ink,18)+
    label(88,78,t[0],blue)+label(324,78,t[3],mint)+label(88,238,t[2],blue)+label(324,238,t[1],mint)+
    arrow(88,99,88,197,blue)+arrow(324,99,324,197,mint)+
    arrow(121,98,291,197,gold)+dot(206,147,21,'#704d22',gold)+label(206,155,'N',gold,24));
}
function evidence(t,lang) {
  return plate(274,label(210,25,t[2],ink,20)+
    [0.053,0.064].map((n,i)=>{
      const y=88+i*93;
      return label(103,y-11,t[i],ink,18)+box(32,y,350,28)+
        box(32,y,350*n/.08,28,i?mint:gold,'none') +
        label(344,y+21,n.toLocaleString(lang),ink,18);
    }).join('') + label(206,255,lang==='de'?'0 bis 0,08 %/h':'0 to 0.08 %/h',blue,18));
}

const drawings = {
  protein, amino, 'side-chains':sides, peptide, backbone, secondary, folding, assembly, heat,
  catalysis, transport, mutation, information, transcription, targeting, turnover,
  digestion, uptake, essential, nitrogen, evidence
};
export function diagram(c,id) {
  const labels = c.figures[id];
  if (!drawings[id] || !labels) throw new Error('Missing protein diagram for '+id);
  return drawings[id](labels,c.lang)+`<figcaption>${labels.at(-1)}</figcaption>`;
}
