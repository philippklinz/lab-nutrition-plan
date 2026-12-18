import { courseFields } from './course.mjs';
import { chapterNumber } from './chapters.mjs';
import { experiment, gallery } from './experiment.mjs';
import model from '../minerals-model.js';
import art from '../minerals-charts.js';

const {charts,repeat,dot,rect,path,arrow,bar,mint,gold,pale,dim,purple}=art;
const text=(x,y,label,tone='')=>`<text x="${x}" y="${y}" class="${tone}">${label}</text>`;
const svg=(body,w=420,h=300)=>
  `<svg aria-hidden="true" viewBox="0 0 ${w} ${h}" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const box=(x,y,width,label,tone='mint')=>
  `<rect x="${x-width/2}" y="${y-21}" width="${width}" height="42" stroke="${tone==='mint'?mint:gold}" fill="#173745"/>`+
  text(x,y+6,label,tone);
const two=t=>text(210,30,t[0])+text(210,147,t[1])+text(210,273,t[2]);
const three=t=>t.slice(0,3).map((label,i)=>text(210,24+83*i,label)).join('')+text(210,279,t[3]);
const ends=t=>text(210,25,t[0])+text(210,279,t[1]);
const axes=(t,max)=>text(210,21,t[0])+path('M56 39V223H386')+
  repeat(5,i=>text(30,228-i*44,i*25,'tick')+path(`M56 ${223-i*44}H386`,'#425c65',1))+
  repeat(6,i=>text(56+i*66,248,i*max/5,'tick')+path(`M${56+i*66} 223v6`))+
  text(210,287,t[1]);

function cover(c) {
  return svg('<image href="assets/minerals/foods.svg" width="620" height="228"/>'+
    text(150,273,'Ca','symbol mint')+text(458,273,'Fe','symbol')+
    text(150,309,c.calcium)+text(458,309,c.iron),620,327);
}

function directory(c) {
  const chapters=c.modules.flat();
  const [instruction,...labels]=c.figures.elements;
  const groups=['major','trace','context'].map((group,i)=>{
    const entries=c.directory[group].map(([id,symbol,name])=>{
      const index=chapters.findIndex(row=>row.id===id);
      if(index<0) throw Error('Missing element chapter '+id);
      return `<a href="#${id}"><b>${symbol}</b><span>${name}</span><small>${chapterNumber(index)}</small></a>`;
    });
    return `<div><h3>${labels[i]}</h3>${entries.join('\n        ')}</div>`;
  });
  return {plate:`<figcaption>${instruction}</figcaption>
    <nav class="mineral-index" aria-label="${c.jump}">
      ${groups.join('\n      ')}
    </nav>`};
}

// Counting diagrams describe relationships. They do not model crystal or molecular geometry.
function environment(t) {
  const atom=(x,y)=>dot(x,y,20,gold)+text(x,y+6,'Fe','dark');
  return text(106,33,t[0])+text(315,33,t[1])+
    repeat(9,i=>atom(52+54*(i%3),94+54*Math.floor(i/3)))+
    repeat(6,i=>{
      const angle=Math.PI*i/3;
      const x=315+67*Math.cos(angle),y=148+76*Math.sin(angle);
      return path(`M315 148L${x} ${y}`)+dot(x,y,15,i%2?mint:pale);
    })+atom(315,148)+text(106,266,t[2],'gold')+text(315,266,t[3],'mint');
}

const labels={
  mineral:environment, charge:two, salts:two, mole:two, fraction:two,
  concentration:(t,f)=>ends(t)+path('M110 43V236H310V43')+
    repeat(5,i=>path(`M310 ${233-44*i}h13`)+text(359,238-44*i,f(i/2)+' L','tick')),
  binding:t=>axes(t,10),
  release:three, enterocyte:two, hepcidin:ends, transferrin:ends, haem:ends,
  affinity:t=>axes(t,100), recycling:two,
  calcium:two, phosphate:two, apatite:three, remodelling:two, regulation:two,
  signal:two, magnesium:three,
  zinc:t=>text(210,23,t[0])+text(210,211,t[1],'gold'),
  iodine:two,
  selenium:t=>text(210,19,t[0])+text(210,198,t[1])+text(210,271,t[2]),
  manganese:three, molybdenum:three,
  boundaries:t=>text(210,24,t[0])+
    repeat(10,i=>dot(309+70*Math.cos(i*Math.PI/5),133+68*Math.sin(i*Math.PI/5),12,pale))+
    path('M239 133H379M309 68V198')+
    [103,309].map(x=>dot(x,133,26,purple)+text(x,139,'Co','dark')).join('')+
    text(103,234,t[1])+text(309,234,t[2])+text(210,279,t[3],'purple'),
  electrolytes:t=>text(210,21,t[0],'gold')+text(210,165,t[1],'mint')+text(210,280,t[2]),
  label:three, balance:three, isotope:two,
  reference:(t,f)=>text(210,23,t[0])+text(105,65,t[1],'tick')+text(310,65,t[2],'tick')+
    [7.5,9.3,11,12.7].map((pri,i)=>{
      const y=94+42*i;
      return text(105,y+5,f(300*(i+1)))+rect(207,y-10,134,20,dim)+
        rect(207,y-10,134*pri/15,20,mint)+text(376,y+6,f(pri),'gold');
    }).join('')+text(210,279,t[3]),
  population:t=>text(210,21,t[0])+path('M45 209H375')+
    repeat(6,i=>path(`M${45+66*i} 209v5`)+text(45+66*i,234,100*i,'tick'))+
    text(210,277,t[1])
};

function markers(t,i) {
  const outcomes=i?[3,4,4]:[3,3,5];
  return outcomes.map((result,j)=>{
    const y=60+j*90;
    return text(118,y+6,t[j])+box(318,y,153,t[result],result===4?'gold':'mint');
  }).join('');
}
function contraction(t,i) {
  const strand=i?63:101;
  const tip=i===0?[183,166]:i===1?[175,114]:[202,114];
  const shift=i===2?27:0;
  return text(50,26,t[0])+text(302,26,t[1],'gold')+
    path('M50 35V61M302 35V50')+
    repeat(8,j=>dot(41+44*j+shift,86,21,pale))+
    path(`M26 ${strand}H394`,gold,9)+dot(115+shift,strand,15,purple)+
    (i?dot(115+shift,43,9,mint)+text(159+shift,47,'Ca²⁺','mint'):'')+
    path(`M${115+shift} ${strand+16}V144H94`,purple)+text(78,168,t[3],'purple')+
    path('M41 236H382',dim,25)+path(`M256 235L${tip[0]} ${tip[1]}`,mint,16)+
    dot(...tip,16,mint)+text(256,286,t[2],'mint')+
    (i===1?text(314,155,t[4]):i===2?arrow(263,149,66)+text(292,183,t[5],'mint'):'');
}
function copper(t,i) {
  return text(210,29,t[i])+
    text(82,84,t[i?3:2])+text(338,84,t[i?4:3])+
    box(82,134,106,i?'Cu⁺':'Fe²⁺','gold')+arrow(154,134,112)+text(210,113,'e⁻','mint')+
    box(338,134,106,i?'O₂':'Cu²⁺')+arrow(82,168,43,90,gold)+
    box(82,252,106,i?'Cu²⁺':'Fe³⁺','gold')+
    (i?text(283,252,'4 e⁻ + O₂ + 4 H⁺ → 2 H₂O'):arrow(338,168,43,90)+box(338,252,106,'Cu⁺'));
}
function enamel(t,i) {
  return text(210,22,t[1])+text(210,281,t[0])+
    repeat(4,j=>dot(67+95*j,60,10,mint))+
    repeat(2,j=>arrow([62,358][j],i?84:147,63,i?90:-90,i?mint:gold))+
    text(210,110,t[2+i],i?'mint':'gold')+
    repeat(36,j=>rect(32+30*(j%12),169+29*Math.floor(j/12),24,24,
      j<12 && j%3===1 ? dim : j%2?pale:gold));
}
function absorption(t,i,f) {
  return text(210,24,t[2+i])+
    [0.051,0.276].map((rate,j)=>{
      const amount=i?rate*200:200;
      return text(210,76+99*j,t[j]+' · '+f(amount)+' mg')+bar(94+99*j,amount/200,j?gold:mint);
    }).join('')+text(210,275,t[4]);
}
function trial(t,i,f) {
  // Published event rates and the cluster-adjusted estimate use distinct scales.
  if(i===0) return [29.14,33.65].map((rate,j)=>
    text(210,45+114*j,t[j]+' · '+f(rate))+bar(68+114*j,rate/40,j?gold:mint)
  ).join('')+text(210,272,t[2]);
  const x=v=>45+(v-0.6)*660;
  return text(210,26,t[3])+path(`M45 190H375M${x(1)} 54V190`)+
    repeat(6,j=>{
      const v=(6+j)/10;
      return path(`M${x(v)} 190v7`)+text(x(v),219,f(v),'tick');
    })+
    path(`M${x(0.77)} 119H${x(0.96)}M${x(0.77)} 108v22M${x(0.96)} 108v22`,mint,4)+
    dot(x(0.86),119,9)+text(210,271,t[4]);
}

const galleries={ferritin:markers,muscle:contraction,copper,fluoride:enamel,availability:absorption,evidence:trial};
export function mineralPlate(c,{id}) {
  if(id==='elements') return directory(c);
  const format=model.formatter(c.lang);
  if(galleries[id]) return gallery(c,id,'mineral',(t,i)=>svg(galleries[id](t,i,format)));
  const copy=c.figures[id];
  const fixed=labels[id](copy,format);
  const diagram=dynamic=>svg(fixed+(dynamic===undefined?'':`<g data-overlay>${dynamic}</g>`))+
    `<figcaption>${copy.at(-1)}</figcaption>`;
  if(!model.controls[id]) return {plate:diagram()};
  return experiment(c,id,'mineral',model,(v,r)=>diagram(charts[id](v,r)));
}

export function mineralFields(copy) {
  const modules=copy.modules.map(rows=>rows.map(row=>({
    ...row,sources:[...row.sources,...(copy.connections[row.id]||[])]
  })));
  return courseFields({...copy,modules},cover(copy),'mineral',mineralPlate);
}
