import { courseFields } from './course.mjs';
import { experiment, gallery } from './experiment.mjs';
import model from '../requirements-model.js';
import art from '../requirements-charts.js';

const {charts,repeat,dot,rect,path,marker,bar,mint,gold,pale,dim,purple}=art;
const text=(x,y,label,tone='')=>`<text x="${x}" y="${y}" class="${tone}">${label}</text>`;
const svg=(body,w=420,h=300)=>
  `<svg aria-hidden="true" viewBox="0 0 ${w} ${h}" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const arrow=(x,y)=>path(`M${x} ${y}v30m-7 -8 7 8 7 -8`,pale,2);
const box=(x,y,w,label,tone='mint')=>rect(x-w/2,y-22,w,44,'#1c3e4a')+text(x,y+6,label,tone);
const two=t=>text(210,30,t[0])+text(210,146,t[1])+text(210,271,t[2]);
const three=t=>t.slice(0,3).map((label,i)=>text(210,24+83*i,label)).join('')+text(210,278,t[3]);
const ends=t=>text(210,26,t[0])+text(210,281,t[1]);

function cover(c) {
  const juice=`<defs>
    <linearGradient id="glass" x2="1" y2="0">
      <stop stop-color="#32606d"/><stop offset=".13" stop-color="#a8e8ed" stop-opacity=".5"/>
      <stop offset=".45" stop-color="#173d4c" stop-opacity=".15"/><stop offset=".9" stop-color="#345a65"/>
      <stop offset="1" stop-color="#b1ecea" stop-opacity=".4"/>
    </linearGradient>
    <linearGradient id="juice" x1="0" x2=".28" y1="0" y2="1">
      <stop stop-color="#ffe595"/><stop offset=".35" stop-color="#ffb534"/><stop offset="1" stop-color="#c86616"/>
    </linearGradient>
  </defs>
  <ellipse cx="149" cy="279" rx="119" ry="12" fill="#06151b"/>
  <path d="M47 48L66 262C68 290 232 290 234 262L253 48Z" fill="url(#glass)" stroke="#bce2ef" stroke-width="2"/>
  <path d="M57 100L71 249C75 277 224 277 229 249L243 100Z" fill="url(#juice)"/>
  <ellipse cx="150" cy="100" rx="93" ry="18" fill="#ffdb6c" stroke="#fff1bc" stroke-width="2"/>
  <path d="M60 51L78 246M73 58L87 219M240 57L222 247" stroke="#f4ffff" opacity=".45" stroke-width="5"/>
  <ellipse cx="150" cy="48" rx="103" ry="21" fill="#3c7281" fill-opacity=".26" stroke="#d4f1f8" stroke-width="2"/>
  <ellipse cx="150" cy="48" rx="99" ry="18" stroke="#7ea4b2"/>
  <path d="M74 258C88 279 209 279 226 258" stroke="#99cbd2" stroke-width="2"/>
  ${repeat(19,i=>dot(99+i*47%107,129+i*37%116,1+i%3,'#ffde86'))}`;
  const header = text(465,71,c.coverTitle,'nutrient')+path('M306 91H624M306 152H624M306 213H624','#45636c',1.5);
  const rows = [1,2].map(n=>{
    const y=65+61*n,tone=n===2?'mint':'';
    return text(360,y,n*100+' mL',tone)+text(474,y,n*40+' mg',tone)+text(578,y,n*50+' %',tone);
  }).join('');
  return svg(juice+path('M210 186H303',mint)+dot(210,186,6,mint)+header+rows+
    text(465,259,c.coverKey,'key'),650,316);
}

// A plate either changes the point of view, or exposes a numerical model.
function need(t) {
  return text(210,29,t[0])+box(210,75,280,'200 mL · 80 mg','gold')+arrow(210,106)+
    text(210,168,t[1])+bar(192,1)+text(210,263,t[2],'gold');
}
function criterion(t,i) {
  return box(210,43,344,t[0])+arrow(210,74)+box(210,135,344,t[1+i],'gold')+
    arrow(210,166)+text(210,238,t[3+i]);
}
function adequate(t,i,f) {
  return text(210,27,t[0])+rect(30,62,360,40,dim)+rect(30,62,252,40,mint)+
    (i?rect(282,62,108,40,gold):'')+
    text(143,141,t[1],'mint')+text(143,174,f(1.4)+' L')+
    text(334,141,t[2],i?'gold':'')+text(334,174,i?f(0.6)+' L':'?')+
    text(210,251,t[i?4:3]);
}
function stages(t,i) {
  const values=i?[19,13]:[1,9,28];
  return text(210,25,t[i])+values.map((n,j)=>{
    const y=66+j*76;
    return text(160,y,t[(i?5:2)+j])+text(340,y,'+ '+n+' g/d','gold')+bar(y+11,n/30);
  }).join('');
}
function authorities(t,i) {
  return text(210,24,t[i])+[80,i?90:80,i?110:95].map((n,j)=>{
    const y=66+76*j;
    return text(116,y,t[2+j])+text(330,y,n+' mg',j?'mint':'gold')+bar(y+11,n/120,j?mint:gold);
  }).join('');
}
function records(t,i) {
  const active=i===0?[5]:i===1?[6,7,8]:[0,1,2,3,4,5];
  return text(210,37,t[i])+repeat(9,j=>rect(32+40*j,117,34,47,active.includes(j)?mint:dim))+
    marker(289,108,72,gold)+text(289,86,t[3],'gold')+
    text(92,197,t[4])+text(348,197,t[5])+text(210,259,t[i+6]);
}
function status(t,i) {
  return box(210,42,320,t[0])+arrow(210,73)+box(210,137,320,t[1],'gold')+
    (i?`<g transform="translate(420 370) rotate(180)">${arrow(210,168)}</g>`+box(210,235,320,t[2],'gold'):
      text(210,241,t[3]));
}
function correlation(t,i) {
  return text(92,33,t[0])+text(318,33,t[1])+[8,10,12].map((n,j)=>{
    const target=i?2-j:j;
    const colour=n>9+target*2?gold:mint;
    return text(92,90+65*j,n)+text(318,90+65*j,n+1)+
      path(`M128 ${84+65*j}L282 ${84+65*target}`,colour,3)+
      dot(128,84+65*j,5,colour)+dot(282,84+65*target,5,colour);
  }).join('')+text(210,276,t[2+i]);
}
function study(t,i,f) {
  const values=i?[62,85,135]:[50.1,33.7,26.7];
  return text(210,25,t[i])+values.map((n,j)=>{
    const y=67+76*j;
    return text(144,y,t[j+2])+text(339,y,f(n)+(i?'':' %'),i?'mint':'gold')+bar(y+10,n/(i?150:100),i?mint:gold);
  }).join('');
}

function axes(t,f,xticks,yticks=[],columns=false) {
  return ends(t)+path('M50 46V228H390')+
    yticks.map((v,i)=>{
      const y=228-180*i/(yticks.length-1);
      return text(25,y+5,f(v),'tick')+path(`M50 ${y}H390`,dim,1);
    }).join('')+xticks.map((v,i)=>{
      const x=50+340*(i+(columns?0.5:0))/(xticks.length-(columns?0:1));
      return text(x,250,f(v),'tick')+path(`M${x} 228v6`);
    }).join('');
}
const normalAxis=(t,f)=>axes(t,f,[0,5,10,15,20]);
const labels={
  need,units:ends,
  portion:t=>text(126,28,t[0])+text(296,28,t[1])+text(210,277,t[2]),
  label:t=>text(210,69,t[0])+text(210,153,t[1])+text(210,261,t[2]),
  absorption:two,losses:two,stores:(t,f)=>axes(t,f,[0,1,2,3],[0,5,10,15,20,25]),
  balance:three,protein:two,factorial:two,
  response:(t,f)=>axes(t,f,[0,5,10,15,20],[0,5,10,15,20]),
  spread:(t,f)=>axes(t,f,[4,6,8,10,12,14,16])+marker(220,51,185),
  average:(t,f)=>axes(t,f,[1,2,3,4],[0,4,8,12,16],true),
  coverage:normalAxis,skew:(t,f)=>axes(t,f,[0,4,8,12,16,20,24]),
  range:two,energy:two,zinc:(t,f)=>axes(t,f,[300,600,900,1200],[0,6,12,18],true),
  upper:two,uncertainty:two,usual:(t,f)=>axes(t,f,[1,2,3,4],[0,4,8,12,16],true),
  bias:two,variance:(t,f)=>axes(t,f,[1,4,7,10,13,16],[0,1,2,3,4,5]),
  individual:normalAxis,confidence:(t,f)=>axes(t,f,[-4,-2,0,2,4]),sources:two,
  population:(t,f)=>axes(t,f,[1,2,3,4,5],[0,5,10,15,20],true),
  cutpoint:normalAxis,probability:(t,f)=>axes(t,f,[8,10,12,14],[0,2,4,6,8],true),
  adjustment:(t,f)=>axes(t,f,[0,4,8,12,16,20,24]),
  planning:(t,f)=>axes(t,f,[0,10,20,30,40]),verdict:three
};
// The same integral drives the table, the sliders and the worked comparisons.
function normalTable(c,format) {
  const [title,explanation,...headers]=c.normalTable;
  const rows=[0,0.5,1,1.96,2,3].map(z=>{
    const left=100*model.normal(z);
    return `<tr><th scope="row">${format(z)}</th><td>${format(10+2*z)}</td><td>${format(left)} %</td><td>${format(100-left)} %</td></tr>`;
  });
  return `<div class="requirements-depth">
    <div><h3>${title}</h3><p>${explanation}</p></div>
    <div><table class="exam-data" aria-label="${title}">
      <thead><tr>${headers.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead>
      <tbody>${rows.join('')}</tbody>
    </table></div>
  </div>`;
}

const galleries={criterion,adequate,stages,authorities,records,status,correlation,study};
export function requirementsPlate(c,{id}) {
  const format=model.formatter(c.lang);
  if(galleries[id]) return gallery(c,id,'requirements',(t,i)=>svg(galleries[id](t,i,format)));
  const copy=c.figures[id];
  const fixed=labels[id](copy,format);
  const diagram=dynamic=>svg(fixed+(dynamic===undefined?'':`<g data-overlay>${dynamic}</g>`))+
    `<figcaption>${copy.at(-1)}</figcaption>`;
  if(!model.controls[id]) return {plate:diagram()};
  const result=experiment(c,id,'requirements',model,(v,r)=>diagram(charts[id](v,r)));
  if(id==='coverage') result.appendix=normalTable(c,format);
  return result;
}

export function requirementsFields(copy) {
  const modules=copy.modules.map(rows=>rows.map(row=>({
    ...row,sources:[...row.sources,...(copy.connections[row.id]||[])]
  })));
  return courseFields({...copy,modules},cover(copy),'requirements',requirementsPlate);
}
