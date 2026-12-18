import { courseFields } from './course.mjs';
import { experiment, gallery } from './experiment.mjs';
import model from '../water-model.js';
import art from '../water-charts.js';

const {charts,repeat,dot,rect,path,arrow,bar,mint,gold,pale,dim,purple}=art;
const text=(x,y,label,tone='')=>`<text x="${x}" y="${y}" class="${tone}">${label}</text>`;
const svg=(body,w=420,h=300)=>
  `<svg aria-hidden="true" viewBox="0 0 ${w} ${h}" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const box=(x,y,width,label,tone='mint')=>
  `<rect x="${x-width/2}" y="${y-21}" width="${width}" height="42" stroke="${tone==='mint'?mint:gold}" fill="#173745"/>`+
  text(x,y+6,label,tone);
const two=t=>text(210,30,t[0])+text(210,147,t[1])+(t.length===4?text(210,273,t[2]):'');
const three=t=>t.slice(0,3).map((label,i)=>text(210,24+83*i,label)).join('')+text(210,279,t[3]);
const ends=t=>text(210,25,t[0])+text(210,279,t[1]);
// Oxygen sits at the origin. Both O–H bonds point towards positive x.
function molecule(x,y,angle,size) {
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">`+
    path('M17 -22L0 0L17 22',pale,5)+dot(0,0,16,'#54c5c6')+
    dot(17,-22,10,'#e5f7fb')+dot(17,22,10,'#e5f7fb')+'</g>';
}
function shell(x,y,positive) {
  const centre=dot(x,y,28,positive?gold:purple)+text(x,y+7,positive?'Na⁺':'Cl⁻','dark');
  return centre+repeat(6,i=>{
    const angle=i*Math.PI/3, distance=positive?57:74;
    return molecule(x+distance*Math.cos(angle),y+distance*Math.sin(angle),i*60+(positive?0:180),0.72);
  });
}
function cover(c) {
  return svg('<defs><clipPath id="water-glass"><rect width="286" height="280"/></clipPath></defs>'+
    '<image href="assets/minerals/foods.svg" x="-4" y="12" width="620" height="228" clip-path="url(#water-glass)"/>'+
    path('M197 110L307 23H606M197 126L307 222H606','#547d83',1)+
    dot(189,118,12,'#10344d')+dot(189,118,7,mint)+
    shell(343,123,true)+shell(533,123,false)+
    text(147,278,c.waterLabel)+text(438,278,c.saltLabel,'mint'),640,308);
}
function water(t) {
  return text(91,28,t[0])+text(314,28,t[1])+
    path('M17 227H399','#deb690',8)+
    '<path d="M27 218C35 180 53 155 94 155S153 180 161 218Z" fill="#184e66" stroke="#81d3eb" stroke-width="2"/>'+
    repeat(9,i=>dot(60+i%3*34,171+18*Math.floor(i/3),6,i%4?mint:gold))+
    arrow(181,176,49,0,pale)+
    repeat(6,i=>dot(265+i%3*41,67+50*Math.floor(i/3)+12*(i%2),6,mint))+
    repeat(3,i=>rect(278+23*i,202,15,16,gold))+text(310,267,t[2],'gold');
}
function polarity(t,i) {
  if(i===0) return molecule(210,123,90,3.2)+text(210,129,'O','dark')+
    text(140,184,'H','dark')+text(280,184,'H','dark')+
    text(210,48,t[0]+' · δ−')+text(210,267,t[1]+' · δ+')+
    path('M141 218V231L159 243M279 218V231L261 243');
  return molecule(85,150,52.3,1.9)+molecule(283,150,0,1.9)+
    '<path d="M164 150H246" stroke="#ffcf80" stroke-width="3" stroke-dasharray="6 7"/>'+
    text(210,52,t[2],'gold')+path('M210 69V134',gold)+
    text(85,156,'O','dark')+text(138,156,'H','dark')+text(283,156,'O','dark')+
    text(138,199,'δ+')+text(283,211,'δ−');
}
function ions(t,i) {
  if(i) return shell(107,128,true)+shell(311,128,false)+text(107,260,t[1])+text(311,260,t[2]);
  return text(210,27,t[0])+repeat(18,j=>{
    const x=52+(j%6)*63,y=83+74*Math.floor(j/6);
    const positive=(j+Math.floor(j/6))%2===0;
    return dot(x,y,27,positive?gold:purple)+text(x,y+6,positive?'Na⁺':'Cl⁻','dark');
  });
}

// Keep the filter, tubular path and surrounding capillaries in place across views.
function nephron(t,i) {
  const blood=i===1?dim:gold, fluid=i===0?dim:mint;
  const bloodPath='M23 76H67C110 18 123 119 71 88S114 40 112 78Q105 98 72 115L57 146V238Q57 265 94 265H287V138Q287 115 320 115H396';
  const lumen='M132 84C151 84 141 56 160 56S165 110 188 110V218Q188 246 213 246T237 218V75Q237 44 260 65T292 62Q312 46 350 69V262';
  const frame=path('M56 49A46 46 0 1 1 51 108',fluid,6)+
    path(bloodPath,blood,6)+path('M57 147H137V224H57M137 188H57M287 147H264V222H287',blood,3)+
    path(lumen,fluid,8)+path('M330 45L350 69M368 48L350 69',fluid,6);
  if(i===0) return frame+text(47,24,t[0],'gold')+arrow(20,76,30,0,gold)+
    text(200,24,t[1],'gold')+path('M167 18H139L105 58',gold,1.8)+dot(105,58,4,gold)+
    text(169,292,t[2],'gold')+text(345,94,t[3],'gold')+arrow(365,115,31,0,gold);
  if(i===1) return frame+text(73,24,t[4],'mint')+text(173,24,t[5],'mint')+
    text(270,24,t[7],'mint')+text(207,292,t[6],'mint')+
    `<g transform="translate(390 190) rotate(-90)">${text(0,0,t[8],'mint')}</g>`+
    arrow(188,129,56,90,pale)+arrow(237,191,56,-90,pale)+arrow(350,167,61,90,pale);
  return frame+text(210,24,t[9])+
    [155,190,218].map(y=>arrow(182,y,37,180,gold)).join('')+
    arrow(344,179,49,180,gold)+arrow(365,115,31,0,gold);
}
function collecting(t,i) {
  const count=i?4:1;
  return text(64,27,t[0])+text(205,27,t[1])+text(354,27,t[2])+
    rect(120,50,162,183,'#224650')+path('M120 50V233M282 50V233',pale,6)+
    repeat(4,j=>{
      const y=76+42*j;
      return dot(49,y,7,pale)+rect(270,y-12,24,24,purple)+
        (j<count?rect(108,y-12,24,24,mint)+arrow(65,y,34)+arrow(141,y,113)+arrow(302,y,30):'')+
        repeat(3,k=>dot(351+17*k,y+6*(k%2),5,gold));
    })+text(50,269,t[3])+text(122,269,t[4],'mint')+text(284,269,t[5],'purple');
}
function thirst(t,i) {
  const intake=i?mint:gold;
  return box(110,53,191,t[0],i?'mint':'gold')+box(321,53,165,t[3],'gold')+
    box(110,231,173,t[1])+box(321,231,165,t[2])+
    arrow(110,89,109,90,mint)+text(53,150,t[4],'mint')+
    (i?arrow(207,231,23,0,intake)+text(208,188,t[5],'mint')+arrow(321,197,110,-90,gold):
      arrow(209,53,23,0,intake));
}
function renin(t,i) {
  if(!i) return box(210,36,212,t[0])+box(210,149,212,t[2])+box(210,262,212,t[4])+
    arrow(210,66,54,90,gold)+arrow(210,179,54,90,gold)+text(268,99,t[1],'gold')+text(266,211,t[3],'gold');
  return box(210,36,220,t[4])+path('M210 58V91H100V214M210 91H319V154',gold,3)+
    arrow(100,185,34,90,gold)+arrow(319,129,30,90,gold)+arrow(210,91,16,90,gold)+
    box(100,253,176,t[5],'gold')+box(210,138,124,t[6],'gold')+box(319,193,172,t[7],'gold');
}
function reference(t,f) {
  return text(210,24,t[5])+
    [1.5,0.7,0.3].map((n,i)=>text(145,62+i*41,t[i])+text(330,62+i*41,'+ '+f(n),i===2?'gold':'mint')).join('')+
    path('M39 163H381',dim)+
    text(138,206,t[3])+text(320,206,f(2.2)+' L','mint')+
    text(138,257,t[4])+text(320,257,f(2.5)+' L','gold');
}
function trial(t,i,f) {
  const arms=[[12,99],[27,100]];
  if(!i) return text(210,27,t[2])+arms.map(([events,n],j)=>{
    const x=111+199*j;
    return text(x,64,t[j])+repeat(n,k=>dot(x-72+16*(k%10),92+16*Math.floor(k/10),6,k<events?gold:dim))+
      text(x,276,events+' / '+n,'gold');
  }).join('');
  return text(210,26,t[3])+arms.map(([events,n],j)=>{
    const risk=events/n;
    return text(210,81+116*j,t[j]+' · '+f(Math.round(risk*1000)/10)+' %')+bar(108+116*j,risk/0.3,j?gold:mint);
  }).join('');
}
function axes(t,f,xticks,yticks,highlight=-1) {
  return text(210,20,t[0])+path('M56 39V223H386')+
    yticks.map((v,i)=>{
      const y=223-176*i/(yticks.length-1);
      return text(29,y+5,f(v),'tick')+path(`M56 ${y}H386`,i===highlight?pale:'#415b66',1);
    }).join('')+xticks.map((v,i)=>{
      const x=56+330*i/(xticks.length-1);
      return text(x,248,f(v),'tick')+path(`M${x} 223v6`);
    }).join('')+text(210,287,t[1]);
}
const vessel=(t,f,step)=>ends(t)+path('M86 46V239H326V46')+
  repeat(5,i=>path(`M326 ${236-45*i}h13`)+text(365,241-45*i,f(step*i),'tick'));
const labels={
  water,amount:two,concentration:(t,f)=>vessel(t,f,0.5),particles:three,diffusion:two,osmosis:ends,
  tonicity:t=>text(210,23,t[0])+text(110,279,t[1])+text(311,279,t[2]),
  compartments:two,tracer:three,distribution:two,capillary:three,
  membrane:t=>ends(t)+path('M24 144H396',dim,10),
  potential:(t,f)=>axes(t,f,[0,4,8,12,16],[-140,-105,-70,-35,0]),
  intestine:t=>ends(t)+path('M24 160H396',dim,10),
  filtration:two,load:three,balance:two,proximal:two,
  loop:t=>text(111,28,t[0])+text(307,28,t[1])+text(210,272,t[2]),
  clearance:three,volume:two,aldosterone:two,feedback:three,sweat:three,cooling:two,losses:two,
  day:three,turnover:(t,f)=>axes(t,f,[0,9,18,27,36],[0,25,50,75,100]),
  samples:(t,f)=>vessel(t,f,0.75),scale:two,label:two,reference,
  walk:(t,f)=>axes(t,f,[0,0.25,0.5,0.75,1],[298,300,302,304,306],1)
};
const galleries={polarity,ions,nephron,collecting,thirst,renin,trial};
export function waterPlate(c,{id}) {
  const format=model.formatter(c.lang);
  if(galleries[id]) return gallery(c,id,'water',(t,i)=>svg(galleries[id](t,i,format)));
  const copy=c.figures[id];
  const fixed=labels[id](copy,format);
  const diagram=dynamic=>svg(fixed+(dynamic===undefined?'':`<g data-overlay>${dynamic}</g>`))+
    `<figcaption>${copy.at(-1)}</figcaption>`;
  if(!model.controls[id]) return {plate:diagram()};
  return experiment(c,id,'water',model,(v,r)=>diagram(charts[id](v,r)));
}

export function waterFields(copy) {
  const modules=copy.modules.map(rows=>rows.map(row=>({
    ...row,sources:[...row.sources,...(copy.connections[row.id]||[])]
  })));
  return courseFields({...copy,modules},cover(copy),'water',waterPlate);
}
