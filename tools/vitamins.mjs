import { readFileSync } from 'node:fs';
import { courseFields } from './course.mjs';
import { chapterNumber } from './chapters.mjs';
import { experiment } from './experiment.mjs';
import model from '../vitamins-model.js';
import art from '../vitamins-charts.js';

const {charts,repeat,dot,rect,path,arrow,mint,gold,pale,dim,purple}=art;
const pepper=readFileSync(new URL('../assets/vitamins/pepper.svg',import.meta.url),'utf8');
const text=(x,y,label,tone='')=>`<text x="${x}" y="${y}" class="${tone}">${label}</text>`;
const svg=(body,w=420,h=288)=>
  `<svg aria-hidden="true" viewBox="0 0 ${w} ${h}" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const box=(x,y,width,label,color=mint)=>
  `<rect x="${x-width/2}" y="${y-20}" width="${width}" height="40" stroke="${color}" fill="#173745"/>`+
  text(x,y+6,label,color===mint?'mint':'gold');
const rows=t=>t.slice(0,3).map((label,i)=>text(210,24+80*i,label)).join('')+text(210,266,t[3]);
const axes=(title,unit,max,xTicks,yTicks,scale)=>
  text(210,21,title)+path('M54 43V218H386')+
  xTicks.map(v=>text(54+332*v/max,240,v,'tick')+path(`M${54+332*v/max} 218v5`)).join('')+
  yTicks.map(v=>text(29,224-scale*v,v,'tick')+path(`M54 ${218-scale*v}H386`,'#425c65',1)).join('')+
  text(210,276,unit);

// Connectivity of neutral ascorbic acid. Hydrogens are grouped with their
// atoms. The drawing omits spatial configuration and solution equilibria.
function ascorbic() {
  const bonds='M46 81L78 62M123 62L149 82M184 81L218 61M246 61L283 82M291 104L276 145M181 104L197 145'+
    'M218 155H257M218 164H257M199 177L178 210M278 177L298 210M103 36V17M27 109V150'+
    'M310 85L352 77M312 94L354 86';
  return path(bonds,pale,3)+
    text(24,98,'CH₂')+text(102,61,'CH')+text(166,99,'CH')+text(232,61,'O','gold')+
    text(297,99,'C')+text(271,168,'C')+text(203,168,'C')+text(370,87,'O','gold')+
    [[24,175],[103,10],[166,232],[309,232]].map(([x,y])=>text(x,y,'OH','mint')).join('');
}
function cover(c) {
  return svg(`<defs>${pepper}</defs>`+
    '<g transform="translate(6 21) rotate(-8 92 116) scale(.91)"><use href="#pepper"/></g>'+
    '<g transform="translate(222 25)">'+ascorbic()+'</g>'+
    text(98,297,c.food)+text(415,297,'Vitamin C · C₆H₈O₆','mint'),620,316);
}

// Derive target chapter numbers from the same ordering as the main menu.
function directory(c) {
  const chapters=c.modules.flat();
  const [instruction,water,fat]=c.figures.families;
  const group=(title,entries)=>`<div><h3>${title}</h3>${entries.map(([id,code,name])=>{
    const i=chapters.findIndex(row=>row.id===id);
    if(i<0) throw Error('Missing vitamin chapter '+id);
    return `<a href="#${id}"><b>${code}</b><span>${name}</span><small>${chapterNumber(i)}</small></a>`;
  }).join('\n        ')}</div>`;
  return {plate:`<figcaption>${instruction}</figcaption>
    <nav class="vitamin-index" aria-label="${c.jump}">
      ${group(water,c.directory.water)}
      ${group(fat,c.directory.fat)}
    </nav>`};
}

const carrot='<g transform="translate(5 143) rotate(-10 76 63)">'+
  '<path d="M37 69Q18 36 83 44Q137 50 163 66Q127 76 53 80Q39 79 37 69Z" fill="#f58936" stroke="#ffd484" stroke-width="2"/>'+
  path('M53 51l2 9M78 47l-2 12M98 65l-2 10M113 53v7M128 64v7','#ac5323',3)+
  path('M31 58Q18 29 10 29M32 59Q16 56 6 46M30 61L9 70','#9ddb77',8)+'</g>';
const drawings={
  vitamin: t=>'<g transform="translate(39 0) scale(.52)"><use href="#pepper"/></g>'+carrot+
    arrow(175,66,50)+arrow(175,205,50)+text(315,72,'Vitamin C','mint')+
    text(315,165,t[0],'gold')+arrow(315,183,34,90,gold)+text(315,250,'Vitamin A','gold'),
  units: t=>text(210,23,t[0])+text(210,270,t[1],'gold'),
  polarity: t=>'<g transform="translate(71 15) scale(.72)">'+ascorbic()+'</g>'+
    text(210,216,t[0],'mint')+text(210,263,t[1]),
  partition: t=>text(210,33,t[0],'gold')+text(210,143,t[1],'mint')+text(210,253,t[2]),
  enzymes: t=>text(210,22,t[0])+text(210,228,t[1],'gold'),
  carriers: t=>text(210,22,t[0])+text(210,256,t[1],'gold'),
  release: rows, micelles: rows,
  saturation: t=>axes(t[0],t[1],18,[0,3,6,9,12,15,18],[0,3,6,9,12],164/12)+path('M54 136H109.33V218',pale),
  ileum: rows,
  pools: t=>text(94,24,t[0])+text(301,24,t[1])+
    path('M35 44V223H153V44M213 54H393V222H213Z')+repeat(5,i=>path(`M153 ${220-32*(i+1)}h12`))+
    text(210,266,t[2],'gold'),
  balance: rows,
  turnover: t=>axes(t[0],t[1],16,[0,4,8,12,16],[0,20,40,60,80],164/80),
  thiamin: t=>text(82,22,t[0],'gold')+text(291,22,t[1],'gold')+text(357,22,'CO₂')+text(210,269,t[2]),
  niacin: rows,
  pantothenate: t=>text(210,22,t[0])+path('M65 70H105M223 70H343',gold,4)+
    repeat(2,i=>dot(65+40*i,70,12,mint))+repeat(4,i=>dot(223+40*i,70,12,gold))+
    text(164,76,'+')+text(83,111,t[1],'mint')+text(288,111,t[2],'gold')+
    arrow(210,128,40,90)+path('M110 202H310',pale,4)+
    repeat(6,i=>dot(110+40*i,202,12,i<2?mint:gold))+text(210,260,t[3]),
  pyridoxine: t=>text(210,26,t[0])+text(210,241,t[1],'mint')+text(210,274,t[2],'gold'),
  biotin: t=>text(82,22,t[0],'gold')+text(154,22,'HCO₃⁻','purple')+text(309,22,t[1])+text(210,269,t[2]),
  folate: rows,
  ascorbate: t=>text(210,23,t[0])+path('M42 70H378M42 209H378',pale,5)+
    repeat(9,i=>dot(42+42*i,70,12,i===4?gold:pale)+dot(42+42*i,209,12,i===4?gold:pale))+
    arrow(210,92,83,90)+text(100,136,t[1],'mint')+text(318,136,'Fe²⁺')+
    path('M210 216V246',mint,4)+text(210,268,'OH','mint'),
  calciferol: t=>text(210,30,t[0])+text(210,140,t[1])+text(210,251,t[2],'gold'),
  quinone: t=>text(210,19,t[0])+text(210,270,t[1],'gold'),
  network: t=>text(210,21,t[0])+
    repeat(3,i=>{
      const y=65+68*i;
      return dot(44,y,19,[mint,gold,purple][i])+`<text x="44" y="${y+6}" class="dark">${'CDK'[i]}</text>`+
        arrow(74,y,32)+box(263,y,282,t[i+1]);
    })+text(210,267,t[4]),
  reserves: t=>axes(t[0],t[1],60,[0,10,20,30,40,50,60],[0,40,100],1.64)+path('M54 152.4H386',pale,2),
  retention: rows,
  label: t=>text(118,24,t[0])+text(306,24,t[1])+
    path('M69 51V221H168V51M262 51V221H350V51')+text(118,258,'500 mL')+text(307,258,'150 %'),
  equivalents: t=>text(210,29,t[0])+text(210,69,t[1])+
    text(32,171,'0','tick')+text(390,171,'700','tick')+
    text(210,204,t[2])+text(210,239,t[3],'gold')+text(210,272,t[4],'mint'),
  reference: t=>text(210,23,t[0])+path('M54 43V218H386')+
    repeat(5,i=>text(54+i*83,240,30+10*i,'tick')+path(`M${54+i*83} 218v6`))+
    text(210,276,t[1]),
  biomarkers: t=>text(210,23,t[0])+text(210,128,t[1])+text(210,219,t[2],'mint')+text(210,254,t[3],'gold'),
  limits: t=>text(210,22,t[0])+text(210,56,'12 mg/d')+
    text(40,159,'0','tick')+text(373,159,'24','tick')+
    text(210,193,t[1])+text(210,229,t[2],'gold')+text(210,265,t[3],'mint')
};

// Views change the question or the representation. Only quantitative
// interventions are rendered with the experiment controls.
function flavin(t,i) {
  const reduced=i===1;
  return text(210,24,t[i===0?0:1])+path('M68 81H352',pale,4)+
    (i===0?'':path('M172 70H248',pale,3))+
    repeat(4,j=>dot(68+j*94,81,12,pale))+
    (i===0 ? dot(162,116,8,gold)+dot(256,116,8,gold) : '')+
    box(210,196,242,reduced?'FADH₂':'FAD',gold)+
    (reduced?arrow(210,114,49,90,gold):'')+
    (i===2?arrow(210,223,25,90)+text(210,273,t[2],'mint'):text(210,263,t[3]));
}
function sequence(stations) {
  return stations.map((name,i)=>box(210,29+i*76,360,name,i===1?gold:mint)+
    (i===3?'':arrow(210,56+i*76,20,90))).join('');
}
function retinal(t,i) {
  const end=i===0?'M249 146L299 86L367 114':'M249 146L299 206L367 178';
  return text(210,26,t[i],'gold')+path('M37 114L105 86L165 146M165 140H249M165 152H249',mint,4)+
    path(end,gold,4)+dot(165,146,8,mint)+dot(249,146,8,gold)+
    text(153,185,'C11')+text(253,112,'C12')+text(210,263,t[2]);
}
function radical(t,i) {
  return box(113,44,154,'LOO•',gold)+text(210,50,'+')+box(307,44,154,i===0?'LH':'TocOH')+
    arrow(210,83,60,90)+text(247,119,'H')+
    box(113,179,154,'LOOH')+text(210,185,'+')+box(307,179,154,i===0?'L•':'TocO•',gold)+
    text(210,252,t[i]);
}
function trial(t,i,format) {
  // LeBoff et al. (2022), first incident fracture. These observed fractions
  // and the published time-to-event estimate deliberately use different axes.
  if(i===0) {
    const groups=[[769,12927],[782,12944]];
    return groups.map(([cases,n],j)=>{
      const y=25+102*j,share=cases/n;
      return text(210,y,t[j]+' · '+format(cases)+' / '+format(n))+
        rect(30,y+18,360,24,dim)+rect(30,y+18,360*share/0.1,24,j?gold:mint)+
        text(210,y+69,format(share*100)+' %');
    }).join('')+text(210,259,t[2]);
  }
  const x=v=>210+800*(v-1);
  return text(210,24,t[3])+path('M50 190H370M210 59V191',pale,2)+
    repeat(5,j=>{
      const v=(8+j)/10;
      return path(`M${x(v)} 190v8`)+text(x(v),219,format(v),'tick');
    })+
    path(`M${x(0.89)} 119H${x(1.08)}M${x(0.89)} 108v22M${x(1.08)} 108v22`,mint,4)+
    dot(x(0.98),119,9)+text(210,266,t[4]);
}
const galleries={
  riboflavin:flavin, cobalamin:(t,i)=>sequence(t[i]), retinol:retinal,
  tocopherol:radical, evidence:trial
};
function gallery(c,id) {
  const [instruction,labels,...views]=c.figures[id];
  const buttons=views.map(([name],i)=>`<button type="button" class="mo-btn" data-view="${i}" aria-controls="scene-${id}-${i}">${name}</button>`);
  const frames=views.map(([name,caption],i)=>
    `<div data-scene="${i}" id="scene-${id}-${i}">
      ${svg(galleries[id](labels,i,model.formatter(c.lang)))}<p><strong>${name}</strong> · ${caption}</p>
    </div>`);
  return {plate:`<figcaption><strong>${c.observe}</strong> ${instruction}</figcaption>
    <div class="vitamin-views" hidden>${buttons.join('')}</div>
    ${frames.join('\n    ')}`};
}

export function vitaminPlate(c,{id}) {
  if(id==='families') return directory(c);
  if(galleries[id]) return gallery(c,id);
  const labels=c.figures[id];
  const fixed=drawings[id](labels);
  const diagram=dynamic=>svg(fixed+(dynamic===undefined?'':`<g data-overlay>${dynamic}</g>`))+
    `<figcaption>${labels.at(-1)}</figcaption>`;
  if(!model.controls[id]) return {plate:diagram()};
  return experiment(c,id,'vitamin',model,(v,r)=>diagram(charts[id](v,r)));
}

export function vitaminFields(copy) {
  const modules=copy.modules.map(rows=>rows.map(row=>({
    ...row,sources:[...row.sources,...(copy.connections[row.id]||[])]
  })));
  return courseFields({...copy,modules},cover(copy),'vitamin',vitaminPlate);
}
