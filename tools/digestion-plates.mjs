import { readFileSync } from 'node:fs';
import { experiment } from './experiment.mjs';
import model from '../digestion-model.js';
import art from '../digestion-charts.js';

const {charts,repeat,dot,rect,path,arrow,hex,mint,gold,pale,dim,purple} = art;
const bread = readFileSync(new URL('../assets/metabolism/bread.svg',import.meta.url),'utf8');
const text = (x,y,label,tone='') => `<text x="${x}" y="${y}" class="${tone}">${label}</text>`;
const svg = (content,width=420,height=288) =>
  `<svg aria-hidden="true" viewBox="0 0 ${width} ${height}" fill="none" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`;
const box = (x,y,width,label,color=mint) =>
  `<rect x="${x-width/2}" y="${y-21}" width="${width}" height="42" stroke="${color}" fill="#173745"/>`+
  text(x,y+6,label,color===mint?'mint':color===pale?'muted':'gold');
const axes = (name,unit,max,xTicks,yTicks,scale) =>
  text(210,21,name)+path('M54 43V218H386')+
  xTicks.map(v=>text(54+332*v/max,240,v,'tick')+path(`M${54+332*v/max} 218v5`)).join('')+
  yTicks.map(v=>text(29,224-scale*v,v,'tick')+path(`M54 ${218-scale*v}H386`,'#425c65',1)).join('')+
  text(210,275,unit);
const rows = (t,gap=80) => t.slice(0,3).map((label,i)=>text(210,23+i*gap,label)).join('');
const cells = (x,y,n,pitch) => repeat(n,i=>{
  const u=x+i*pitch;
  return rect(u,y,pitch-2,56,'#24565c')+dot(u+pitch/2-1,y+36,6,pale)+
    path(`M${u} ${y}h${pitch-2}`,mint,4)+repeat(5,j=>path(`M${u+2+j*(pitch-5)/4} ${y}v-11`,mint,2));
});

export function cover(labels) {
  const shape=`<defs>${bread}</defs>`+
    path('M7 22H613M7 266H613M7 13V31M613 13V31M7 257V275M613 257V275','#3f666a',1)+
    repeat(19,i=>path(`M${31*(i+1)} 22v6M${31*(i+1)} 260v6`,'#3f666a',1))+
    '<g transform="translate(2 54) scale(.8)"><use href="#loaf"/></g>'+
    arrow(178,126,37,0,pale)+
    path('M240 126H354',gold,5)+repeat(5,i=>hex(240+28*i,126,13))+
    arrow(379,126,42,0,pale)+
    repeat(3,i=>hex(484+46*i,80,11))+cells(439,129,5,37)+
    arrow(530,96,40,90,gold)+hex(530,147,9)+
    text(89,235,labels[0])+text(296,235,labels[1])+text(530,54,labels[2],'gold')+text(530,235,labels[3]);
  return svg(shape,620,291);
}

const chainView = t=>text(210,22,t[0])+arrow(210,94,34,90)+text(210,157,t[1]);
const drawings = {
  digestion: t => text(210,24,t[0])+path('M110 57H310',gold,5)+
    repeat(6,i=>hex(110+40*i,57,14))+arrow(210,82,35,90)+
    text(210,147,t[1])+repeat(6,i=>hex(60+60*i,181,14))+
    arrow(210,207,35,90)+text(210,272,t[2]),
  chewing: t => text(96,25,t[0])+text(305,25,t[1])+text(210,278,t[2],'mint'),
  saliva: chainView,
  waves: t => text(210,23,t[0])+path('M40 209H380')+
    [0,5,10,15,20].map(v=>path(`M${40+v*17} 209v6`)+text(40+v*17,239,v,'tick')).join('')+
    text(210,272,t[1]),
  mixing: t => '<g transform="translate(210 139) scale(2.42) translate(-352 -306)"><use href="#shape-stomach"/></g>'+
    path('M290 80Q327 164 247 213Q212 239 168 216l8 -2m-8 2 4 9','#083e49',5)+
    path('M176 231Q243 257 293 192l-1 10m1 -10 -10 3',gold,4)+
    path('M107 203L69 178H14M257 53L216 29H139',pale)+
    text(72,159,t[0])+text(80,34,t[1])+text(213,281,t[2],'gold'),
  acidity: t => text(210,22,t[0])+path('M40 100H380')+
    repeat(6,i=>path(`M${40+68*i} 91v18`)+text(40+68*i,140,i+1))+
    text(210,222,t[1])+text(210,265,t[2],'mint'),
  pepsin: t => text(210,22,t[0])+path('M80 60Q140 24 171 62T240 65T340 55',mint,3)+
    [[80,60],[112,47],[144,46],[171,62],[205,82],[240,65],[272,49],[305,47],[340,55]].map(([x,y])=>dot(x,y,8,mint)).join('')+
    arrow(210,97,28,90)+text(210,153,t[1])+path('M66 180H354',mint,4)+
    repeat(9,i=>dot(66+36*i,180,8,mint))+path('M197 163l-10 34',gold,3)+
    text(210,230,t[2])+path('M42 262H150M216 262H360',mint,4)+
    repeat(9,i=>dot((i<4?42:72)+36*i,262,8,mint)),
  emptying: t => axes(t[0],t[1],120,[0,30,60,90,120],[0,25,50,75,100],1.64),
  neutral: t => rows(t,90)+text(210,280,'H⁺ + HCO₃⁻ → CO₂ + H₂O','mint'),
  activation: t => box(210,29,220,t[0],gold)+arrow(210,56,57,90)+text(315,91,t[1])+
    box(210,141,176,t[2])+path('M119 141H39V83H193',mint)+arrow(193,83,10)+
    arrow(210,169,38,90)+box(210,235,354,t[3]),
  hydrolysis: t => text(210,22,t[0])+text(210,267,t[1]),
  starch: t => text(210,23,t[0])+path('M54 161H366M210 161V82H288',gold,5)+
    repeat(5,i=>hex(54+i*78,161,19))+hex(210,82,19)+hex(288,82,19)+
    text(249,52,'α(1→4)','gold')+text(141,119,'α(1→6)','gold')+
    path('M187 113H209',pale)+text(91,204,'α(1→4)','gold')+
    text(210,265,t[1]),
  peptides: chainView,
  emulsion: t => text(210,22,t[0])+text(210,266,t[1],'mint'),
  lipolysis: t => text(95,22,t[0])+text(323,22,t[1])+arrow(184,103,39,0)+
    text(210,222,t[2],'mint')+text(210,261,t[3],'gold'),
  area: t => text(210,23,t[0])+text(210,272,t[1]),
  diffusion: t => text(99,24,t[0])+text(322,24,t[1])+rect(18,44,174,138,dim)+
    rect(228,44,174,138,dim)+repeat(7,i=>rect(203,44+21*i,14,10,mint))+
    text(210,272,t[2]),
  sodium: t => rows(t)+text(210,268,t[3]),
  sugars: t => axes(t[0],t[1],18,[0,3,6,9,12,15,18],[0,3,6,9,12],164/12)+path('M54 136H109.33V218',pale),
  nitrogen: t => text(210,23,t[0])+cells(27,119,12,30.5)+arrow(210,89,101,90,gold)+text(210,266,t[1]),
  water: t => rows(t,85)+text(210,278,t[3]),
  passage: t => text(210,23,t[0])+path('M28 215H392')+repeat(3,i=>text(91+i*119,248,(i+1)*24+' h')),
  microbes: t => box(210,27,222,t[0],gold)+arrow(210,54,39,90)+
    text(98,81,t[1])+box(210,122,222,t[2])+arrow(210,150,39,90)+
    text(98,177,t[3])+box(210,218,222,t[4])+text(210,273,t[5],'mint'),
  acids: t => text(210,22,t[0])+text(210,240,t[1],'mint')+text(110,271,t[2])+text(314,271,t[3]),
  marker: t => rows(t,80)+text(210,272,t[3]),
  evidence: t => axes(t[0],t[1],10,[0,2,4,6,8,10],[0,10,25,40,50,60],2.8)+
    path('M54 148H386','#bdabff',2)
};

// Non-quantitative views reveal anatomy or a route. The reader can inspect
// each explanation without scripts, and switch between them with scripts.
function wall(t,selected) {
  const strata=[
    cells(16,54,9,25)+path('M14 30Q64 23 115 30T240 30',pale,5),
    rect(16,111,225,65,'#143542')+path('M29 135H223M29 157H223',pale,11)+
      repeat(6,i=>dot(43+i*32,135,5,gold)+dot(58+i*32,157,4,mint)),
    repeat(2,i=>rect(16,182+42*i,225,37,'#205360')+repeat(8,j=>
      path(`M${24+27*j} ${213+i*42}l14 -24`,i?mint:purple,4)))
  ];
  return strata.map((shape,i)=>{
    const y=[75,142,221][i];
    return `<g opacity="${i===selected?1:0.36}">${shape}</g>`+path(`M245 ${y}h19`)+
      text(339,y+6,t[i],selected===i?'gold':'');
  }).join('');
}
function swallow(t,step) {
  const track='M67 39H211V119L104 214M211 119L317 214';
  const position=[[99,39],[211,107],[301,200]][step];
  return path(track,'#2c6270',38)+path(track,'#10252e',27)+
    text(310,44,t[0])+text(101,261,t[1])+text(312,261,t[2])+
    path('M198 119H107',pale,1)+text(56,125,t[3])+
    (step===0 ? arrow(137,39,47) : path('M158 128L187 160',purple,9)+arrow(239,143,41,42))+
    dot(...position,12,gold);
}
function sequence(stations) {
  return stations.map((name,i)=>box(210,30+i*75,330,name,i===1?gold:mint)+
    (i===stations.length-1?'':arrow(210,57+i*75,21,90))).join('');
}
function routes(t,selected) {
  const column = (x,k)=>t[k].map((name,i)=>
    box(x,34+i*72,191,name,selected===k?gold:pale)+(i===3?'':arrow(x,60+i*72,19,90,selected===k?gold:pale))).join('');
  return column(106,0)+column(314,1);
}
const galleries = {
  layers:wall, swallowing:swallow,
  signals:(t,i)=>sequence(t[i]), lymph:routes, vitamins:(t,i)=>sequence(t[i])
};
function gallery(c,id) {
  const [instruction,labels,...views]=c.figures[id];
  const buttons=views.map(([name],i)=>`<button type="button" class="mo-btn" data-view="${i}" aria-controls="scene-${id}-${i}">${name}</button>`);
  const frames=views.map(([name,caption],i)=>
    `<div data-scene="${i}" id="scene-${id}-${i}">
      ${svg(galleries[id](labels,i))}<p><strong>${name}</strong> · ${caption}</p>
    </div>`);
  return {plate:`<figcaption><strong>${c.observe}</strong> ${instruction}</figcaption>
    <div class="digestive-views" hidden>${buttons.join('')}</div>
    ${frames.join('\n    ')}`};
}
export function digestionPlate(c,id) {
  if (galleries[id]) return gallery(c,id);
  const labels=c.figures[id];
  const fixed=drawings[id](labels);
  const diagram=(dynamic='')=>svg(fixed+(dynamic?`<g data-overlay>${dynamic}</g>`:''))+
    `<figcaption>${labels.at(-1)}</figcaption>`;
  if (!model.controls[id]) return {plate:diagram()};
  return experiment(c,id,'digestive',model,(values,results)=>diagram(charts[id](values,results)));
}
