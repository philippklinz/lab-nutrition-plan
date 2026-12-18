import { courseFields } from './course.mjs';
import { chapterNumber } from './chapters.mjs';
import { experiment, gallery } from './experiment.mjs';
import model from '../fibre-model.js';
import art from '../fibre-charts.js';

const {charts,repeat,dot,chain,rect,path,arrow,bar,mint,gold,pale,dim,purple}=art;
const text=(x,y,label,tone='')=>`<text x="${x}" y="${y}" class="${tone}">${label}</text>`;
const svg=(body,w=420,h=300)=>
  `<svg aria-hidden="true" viewBox="0 0 ${w} ${h}" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const box=(x,y,width,label,tone='mint')=>
  `<rect x="${x-width/2}" y="${y-21}" width="${width}" height="42" stroke="${tone==='mint'?mint:gold}" fill="#173745"/>`+
  text(x,y+6,label,tone);
const two=t=>text(210,30,t[0])+text(210,147,t[1])+(t.length===4?text(210,273,t[2]):'');
const three=t=>t.slice(0,3).map((label,i)=>text(210,24+83*i,label)).join('')+text(210,279,t[3]);
const ends=t=>text(210,25,t[0])+text(210,279,t[1]);
const axes=(t,f,low,step)=>text(210,21,t[0])+path('M56 39V223H386')+
  repeat(5,i=>text(30,228-i*44,i*25,'tick')+path(`M56 ${223-i*44}H386`,'#425c65',1))+
  repeat(5,i=>text(56+i*82.5,248,f(low+i*step),'tick')+path(`M${56+i*82.5} 223v6`))+
  text(210,287,t[1]);

// The same wall pattern is used in the magnified detail of the cover and Chapter 02.
function weave() {
  const bundle=y=>repeat(3,i=>chain(42,y+13*i,22,16,mint,5));
  const strands=repeat(3,i=>path(`M${67+i*116} 103q48 17 10 41t9 48`,gold,5));
  return bundle(73)+bundle(191)+strands+
    path('M60 68q26 -13 50 0t55 0l44 46 62 -8M157 191l32 -29 34 21 55 -25 43 33 42 -5',purple,4);
}
function cover(c) {
  return svg('<image href="assets/apple-section.svg" x="-66" y="12" width="452" height="294"/>'+
    path('M224 170L340 67M224 182L340 249',pale,1)+dot(224,176,10,'#143340')+dot(224,176,6,mint)+
    rect(340,67,280,182,'#15333e')+path('M340 67H620V249H340Z',pale,1)+
    `<g transform="translate(330 54) scale(.72)">${weave()}</g>`+
    text(161,338,c.fruit)+text(480,338,c.structure,'mint'),640,353);
}
function directory(c) {
  const chapters=c.modules.flat();
  const [instruction,...headings]=c.figures.definition;
  const groups=['wall','stores'].map((group,i)=>{
    const entries=c.directory[group].map(([id,name])=>{
      const index=chapters.findIndex(row=>row.id===id);
      if(index<0) throw Error('Missing fibre chapter '+id);
      return `<a href="#${id}"><b>${name}</b><small>${chapterNumber(index)}</small></a>`;
    });
    return `<div><h3>${headings[i]}</h3>${entries.join('\n        ')}</div>`;
  });
  return {plate:`<figcaption>${instruction}</figcaption>
    <nav class="fibre-index" aria-label="${c.jump}">
      ${groups.join('\n      ')}
    </nav>`};
}

function fibre(t) {
  return text(210,28,t[0])+text(210,176,t[1])+
    [[48,92],[85,65],[115,114],[145,79],[175,100],[64,128]].map(([x,y])=>dot(x,y,10)).join('')+
    chain(40,239,6,27,gold,10)+arrow(197,94,49)+arrow(197,239,49)+
    box(330,94,138,t[2])+box(330,239,138,t[3]);
}
function wall(t,i) {
  if(i) return weave()+text(107,26,t[2],'mint')+text(296,26,t[3],'gold')+
    path('M107 37V74',mint)+path('M296 37V101L308 111',gold)+
    text(210,277,t[4],'purple')+path('M210 255V224L222 183',purple);
  return '<path d="M37 121Q39 73 102 73L319 76Q375 77 380 144L373 216Q368 255 302 248L101 245Q44 244 40 202Z" fill="#25544d" stroke="#76f0d7" stroke-width="12"/>'+
    '<path d="M76 131Q87 98 133 102L295 104Q352 104 343 182Q340 224 279 218L120 217Q64 212 76 131Z" fill="#153f54" stroke="#a0cee3" stroke-width="3"/>'+
    text(111,29,t[0],'mint')+path('M111 41V74',mint)+dot(111,74,5,mint)+text(211,166,t[1]);
}

// Side-of-ring convention for D-glucose. Only the first residue sets α or β.
function geometry(t,i) {
  const ring=(x,side)=>`<g transform="translate(${x} 142)">`+
    `<g transform="scale(1 ${side})">`+
    path('M-65 0L-35 -32H21M47 -20L65 0L35 32H-35L-65 0',pale,3)+
    path('M-35 32H35',pale,6)+path('M-35 -32V-63',mint,3)+'</g>'+
    text(34,6-30*side,'O')+text(-35,6-80*side,'C6','mint')+'</g>';
  const y=i?95:189;
  return text(210,23,t[i])+ring(101,1)+ring(319,i?-1:1)+
    path(`M166 142V${y}H195M225 ${y}L254 142`,gold,3)+
    text(210,y+6,'O','gold')+text(74,147,'C5','tick')+
    text(137,147,'C1','tick')+text(284,147,'C4','tick')+
    text(210,265,i?'β(1→4)':'α(1→4)','gold');
}
function diversity(t,i) {
  const key=(x,j,tone)=>dot(x-63,249,8,tone)+text(x,255,t[j]);
  const heading=text(210,29,t[4+i]);
  if(i===0) return heading+chain(34,138,12,32,pale,11)+
    [1,4,6,9].map((j,k)=>{
      const x=34+32*j,y=k%2?191:85;
      return path(`M${x} 138V${y}`)+dot(x,y,11,purple);
    }).join('')+key(119,0,pale)+key(306,1,purple);
  if(i===1) return heading+chain(34,158,4,29,gold,10)+chain(166,112,4,29,gold,10)+
    chain(298,158,4,29,gold,10)+path('M121 158L166 112M253 112L298 158',gold,4)+
    text(106,98,'β(1→3)')+text(210,160,'β(1→4)')+key(210,2,gold);
  return heading+chain(34,138,12,32,mint,11)+dot(34,138,11,gold)+key(119,2,gold)+key(306,3,mint);
}

function habitat(t,i) {
  const background=rect(253,51,74,184,'#28515d')+repeat(4,j=>rect(330,51+47*j,55,43,'#376b66'))+
    text(103,27,t[0])+text(285,27,t[1])+text(355,271,t[2]);
  if(i) return background+repeat(5,k=>repeat(2**k,j=>
    dot(75+60*k+(j%3)*10,70+((j*43)%146),4,pale)))+
    text(81,270,t[5])+text(233,270,t[6]);
  const cells=[[73,75],[136,95],[152,179],[67,154],[187,132],[262,193],[268,117],[274,63]];
  return background+repeat(3,j=>chain(69,105+15*j,4,18,gold,6))+
    cells.map(([x,y],j)=>path(`M${x-8} ${y-5}l16 10`,mint,11)).join('')+
    text(83,270,t[3],'gold')+path('M83 250V193L97 136',gold)+
    text(205,270,t[4],'mint')+path('M205 250V212L262 193',mint);
}
function functions(t,i) {
  const enzyme=(x,y)=>`<path transform="translate(${x} ${y})" d="M-25 -18Q-32 26 0 25T25 -18L9 -21Q0 4 -9 -21Z" fill="${mint}"/>`;
  if(i===2) return text(210,23,t[3])+chain(105,54,8,30,gold,10)+enzyme(210,83)+
    text(290,105,t[2],'mint')+arrow(210,125,51,90)+chain(63,215,4,30,gold,10)+
    chain(267,215,4,30,gold,10)+text(210,268,t[4]);
  const gene=repeat(10,j=>path(`M${82+28*j} 53v25`,pale,3))+
    path('M72 53H344M72 78H344',purple,6)+text(210,27,t[0]);
  return gene+(i?arrow(210,89,34,90)+path('M72 146H344',pale,5)+text(103,179,t[1])+
    arrow(210,164,34,90)+enzyme(210,241)+text(288,248,t[2],'mint'):'')+
    (!i?text(210,168,t[3])+chain(105,206,8,30,gold,10):'');
}
function barrier(t) {
  return rect(18,64,384,42,'#28515d')+text(99,28,t[0])+text(75,91,t[1])+
    repeat(5,j=>rect(20+j*77,111,72,105,'#285350'))+repeat(4,j=>rect(88+j*77,116,14,14,gold))+
    text(295,28,t[2],'mint')+arrow(210,23,126,90)+dot(210,165,11,mint)+
    text(96,187,t[3],'gold')+path('M95 164V123',gold)+
    rect(18,238,384,46,'#1c4960')+text(210,267,t[4])+arrow(210,242,58,-90,pale);
}
function prebiotic(t,i) {
  return repeat(3,j=>{
    const yes=i===2||i===j;
    return text(116,65+88*j,t[j])+box(320,59+88*j,123,t[yes?4:3],yes?'mint':'gold');
  });
}

// Wolever et al. (2010), published differences versus wheat and 95% confidence intervals.
function oats(t,f) {
  const x=value=>148+(value+0.4)*551;
  const trials=[[3,2210,-0.21,-0.30,-0.11],[4,850,-0.26,-0.37,-0.14],
    [3,530,-0.19,-0.30,-0.08],[4,210,-0.10,-0.20,0.02]];
  return text(210,23,t[0])+text(72,58,t[1],'tick')+path(`M${x(0)} 50V222M148 222H396`)+
    trials.map(([mass,kda,estimate,low,high],j)=>{
      const y=85+38*j;
      const colour=high>=0?gold:mint;
      return text(72,y+5,mass+' g · '+f(kda),'tick')+
        path(`M${x(low)} ${y}H${x(high)}M${x(low)} ${y-7}v14M${x(high)} ${y-7}v14`,colour,3)+
        dot(x(estimate),y,7,colour);
    }).join('')+repeat(5,i=>text(x((i-4)/10),245,f((i-4)/10),'tick'))+text(210,279,t[2]);
}
function intervention(t,i,f) {
  const amounts=i?[0.4,6.3]:[21.5,45.1];
  return amounts.map((n,j)=>text(210,30+j*120,t[j]+' · '+f(n))+bar(54+j*120,n/(i?7:50),j?mint:gold)).join('')+
    text(210,268,t[2+i]);
}
const labels={
  fibre, chains:two, cellulose:ends, pectin:ends, starch:ends, matrix:two, solution:two,
  hydration:ends, viscosity:two, diffusion:ends, transit:three, arrival:two,
  partnership:two, competition:three, abundance:two, richness:(t,f)=>axes(t,f,0,125),
  entropy:two, distance:two, fermentation:two, acids:three, carbon:two, gases:three,
  acidity:(t,f)=>axes(t,f,2.8,1), uptake:three, barrier,
  circulation:t=>[36,9,2].map((n,j)=>text(210,24+83*j,t[j]+' · '+n+' %')+
    bar(41+83*j,n/100,[pale,gold,mint][j])).join('')+text(210,279,t[3]),
  sample:t=>ends(t)+path('M89 47V239H331V47'), measurement:two, label:three,
  causality:two, oats, apple:two
};
const galleries={wall,geometry,diversity,habitat,functions,prebiotic,intervention};
export function fibrePlate(c,{id}) {
  if(id==='definition') return directory(c);
  const format=model.formatter(c.lang);
  if(galleries[id]) return gallery(c,id,'fibre',(t,i)=>svg(galleries[id](t,i,format)));
  const copy=c.figures[id];
  const fixed=labels[id](copy,format);
  const diagram=dynamic=>svg(fixed+(dynamic===undefined?'':`<g data-overlay>${dynamic}</g>`))+
    `<figcaption>${copy.at(-1)}</figcaption>`;
  if(!model.controls[id]) return {plate:diagram()};
  return experiment(c,id,'fibre',model,(v,r)=>diagram(charts[id](v,r)));
}

export function fibreFields(copy) {
  const modules=copy.modules.map(rows=>rows.map(row=>({
    ...row,sources:[...row.sources,...(copy.connections[row.id]||[])]
  })));
  return courseFields({...copy,modules},cover(copy),'fibre',fibrePlate);
}
