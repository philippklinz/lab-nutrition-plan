import model from '../metabolism-model.js';
import charts from '../metabolism-charts.js';

const mint = '#76f0d7', gold = '#ffcf80', pale = '#a0cee3';
const text = (x,y,label,tone='') => `<text x="${x}" y="${y}" class="${tone}">${label}</text>`;
const edge = (d,stroke=pale,width=2) => `<path d="${d}" stroke="${stroke}" stroke-width="${width}"/>`;
const dot = (x,y,r=8,fill=gold) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const repeat = (count,fn) => Array.from({length:count},(_,i)=>fn(i)).join('');
const arrow = (x,y,length,angle=90,color=mint) =>
  `<g transform="translate(${x} ${y}) rotate(${angle})">${edge(`M0 0h${length}m-8 -6 8 6 -8 6`,color,3)}</g>`;
const box = (x,y,width,label,color=mint) =>
  `<rect x="${x-width/2}" y="${y-21}" width="${width}" height="42" stroke="${color}" fill="#173745"/>` +
  text(x,y+6,label,color===mint?'mint':'gold');
const triad = (x,y) => repeat(3,i=>dot(x+22*(i-1),y,9));
const axes = (name,unit,x0,x1,xTicks,yTicks,y0=214) =>
  text(210,23,name)+edge(`M${x0} 40V${y0}H${x1}`) +
  xTicks.map(([x,label])=>edge(`M${x} ${y0}v5`)+text(x,241,label,'tick')).join('') +
  yTicks.map(([y,label])=>edge(`M${x0} ${y}H${x1}`,'#425c65',1)+text(x0-22,y+6,label,'tick')).join('') +
  text(210,273,unit);
const rows = (t,gap=78) => t.slice(0,3).map((label,i)=>text(210,24+gap*i,label)).join('');

// Each drawing has its own explanatory caption. Numbers in this layer
// are fixed reference values or fixed scales, never live control values.
const drawings = {
  reactions: (t,n) => text(200,20,'2 mmol','gold')+edge('M90 31V224H310V31',pale,3)+
    [0,0.5,1,1.5,2].map(v=>edge(`M312 ${222-v*88}h11`)+text(360,228-v*88,n(v)+' L','tick')).join('')+
    text(210,268,'c = n / V','mint'),
  enzymes: t => text(210,20,t[0]) +
    edge('M45 40V240H399') + edge('M45 198H390M45 228H390M45 108H226M45 38H226','#485d68',1) +
    edge('M48 198H94C147 198 140 38 210 38S275 228 340 228H388',gold,4)+
    edge('M48 198H94C147 198 170 108 210 108S275 228 340 228H388',mint,4)+
    text(94,53,'80','gold')+text(88,119,'45','mint')+text(24,204,'0','tick')+
    text(23,234,'−15','tick')+text(210,270,t[1]),
  kinetics: t => axes('v  /  (µmol/min)','S  /  (mmol/L)',52,388,
    [0,4,8,12,16].map(x=>[52+21*x,x]),[[214,0],[136,6],[58,12]]),
  driving: (t,n) => axes('ΔG  /  (kJ/mol)','Q = [B] / [A]',54,384,
    [0,.2,.4,.6,.8,1].map(x=>[54+330*x,n(x)]),[[195,'−5'],[120,0],[45,5]])+
    edge('M54 120H384',pale,2),
  redox: t => text(210,23,t[0])+box(77,83,133,'NAD⁺')+box(343,83,133,'NADH',gold)+
    arrow(154,83,112,0)+text(210,59,'2 e⁻ + H⁺','mint')+
    edge('M18 132H402','#456671',1)+text(210,170,t[1])+
    box(77,234,133,'FAD')+box(343,234,133,'FADH₂',gold)+
    arrow(154,234,112,0)+text(210,210,'2 e⁻ + 2 H⁺','mint'),
  glycolytic: t => rows(t)+text(210,263,t[3],'mint'),
  lactate: t => text(210,22,t[0])+edge('M35 76H385M35 171H385','#496675',1)+
    text(210,112,t[1],'gold')+text(210,145,t[2],'mint')+text(210,236,t[3]),
  pyruvate: t => text(210,23,t[0])+triad(210,55)+
    edge('M210 74V117H89M210 117H331',mint,3)+arrow(89,117,43)+arrow(331,117,43)+
    text(324,95,'NAD⁺ → NADH','mint')+dot(78,187,9)+dot(100,187,9)+dot(331,187,9)+
    text(89,233,'Acetyl-CoA')+text(331,233,'CO₂')+text(210,272,t[1]),
  cycle: t => text(210,19,'+ Acetyl-CoA · C₂','gold')+arrow(210,30,31,90,gold)+
    box(94,77,174,t[0])+box(323,77,172,t[1],gold)+
    arrow(187,77,42,0)+arrow(323,105,38)+box(323,171,184,t[2])+
    arrow(217,171,47,180)+box(94,171,124,t[3])+arrow(94,143,38,-90)+
    text(210,237,'2 CO₂ · 3 NADH · 1 FADH₂','gold')+text(210,271,'1 GTP','mint'),
  chain: t => text(210,24,t[0])+repeat(4,i=>text(40,74+i*44,'2 e⁻'))+
    text(211,255,t[1]),
  synthase: t => text(210,20,t[0])+edge('M17 114H403M17 145H403',pale,4)+
    text(126,206,t[1],'mint')+text(298,206,t[2],'gold'),
  yield: t => rows(t,68)+[0,8,16,24,32].map(v=>edge(`M${30+v*11.25} 211v6`)+
    text(30+v*11.25,240,v,'tick')).join('')+text(210,270,'ATP'),
  reserves: t => text(210,20,t[0])+text(210,210,t[1],'mint')+text(210,258,t[2]),
  gluconeogenesis: t => rows(t,94),
  lipids: t => text(210,23,t[0])+text(210,193,'Acetyl-CoA','gold')+
    text(210,255,t[1]),
  nitrogen: t => text(210,21,t[0])+
    box(100,65,182,'NH₄⁺',gold)+box(320,65,182,t[1],gold)+
    edge('M100 87V115H152M320 87V115H268',gold)+arrow(152,115,41,90,gold)+arrow(268,115,41,90,gold)+
    text(210,191,'C','gold')+text(140,191,'H₂N','gold')+text(280,191,'NH₂','gold')+
    edge('M166 185H196M224 185H254M206 200V221M214 200V221',pale)+
    text(210,245,'O')+text(210,278,t[2]),
  ketones: t => text(210,21,t[0])+box(210,67,228,'2 Acetyl-CoA')+
    arrow(210,98,35)+box(210,164,218,t[1],gold)+arrow(210,195,34)+text(210,265,t[2]),
  signals: t => box(210,24,226,t[0],gold)+arrow(210,51,26)+
    text(210,104,'cAMP → '+t[1])+arrow(210,117,22)+
    box(210,167,300,t[2],gold)+edge('M210 189V209H100M210 209H319',pale)+
    arrow(100,209,23)+arrow(319,209,23)+text(100,263,t[3])+text(319,263,t[4]),
  workload: (t,n) => axes(t[0],t[1],56,386,
    [0,6,12,18,24,30].map(v=>[56+v*11,v]),[0,.25,.5].map(v=>[207-300*v,n(v)]),207)+
    edge('M56 207L386 57',mint,3),
  pool: t => text(210,23,'20 µmol')+edge('M108 43H312V193H108Z',pale,2)+
    repeat(20,i=>dot(134+i%5*38,66+Math.floor(i/5)*34,9)) + text(210,222,t[0]),
  branches: t => text(210,21,t[0])+edge('M210 71V93H91M210 93H317',pale,2)+
    arrow(91,93,29,90,gold)+arrow(317,93,29)+text(91,150,t[1],'gold')+
    text(317,150,t[2],'mint')+text(210,250,t[3]),
  tracer: t => rows(t),
  evidence: t => axes(t[0],t[1],54,390,[4,8,12,16,20].map(v=>[54+21*(v-4),v]),
    [0,10,20,30,40,50].map(v=>[214-3.2*v,v]))
};

function diagram(id,labels,format,dynamic='') {
  const fixed = drawings[id](labels,format);
  const overlay = dynamic ? `<g data-overlay>${dynamic}</g>` : '';
  return `<svg aria-hidden="true" viewBox="0 0 420 288" fill="none" stroke-linecap="round" stroke-linejoin="round">
    ${fixed}${overlay}
  </svg><figcaption>${labels.at(-1)}</figcaption>`;
}

export function metabolicPlate(c,id) {
  const format = model.formatter(c.lang);
  const labels = c.figures[id];
  const controls = model.controls[id];
  if (!controls) return {plate:diagram(id,labels,format)};
  const copy = c.exercises[id];
  const values = model.initial(id);
  const results = model.calculate[id](values);
  const plot = diagram(id,labels,format,charts[id](values,results));
  const rows = Object.entries(results).map(([key,value]) =>
    `<div><dt>${copy[key]}</dt><dd><span data-reading="${key}">${format(value)}</span> ${model.units[id][key]}</dd></div>`);
  const inputs = controls.map(({key,min,max,value,step,unit})=>{
    const ref = `control-${id}-${key}`;
    return `<div class="metabolic-dial">
      <label for="${ref}">${copy[key]}</label><output for="${ref}">${format(value)} ${unit}</output>
      <input id="${ref}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-key="${key}" data-unit="${unit}" autocomplete="off"></div>`;
  });
  const fallback = controls.map(({key,value,unit})=>copy[key]+' '+format(value)+' '+unit).join(' · ');
  return {
    interactive:true, stepsBeside:3,
    plate:`${plot}
      <noscript>${fallback}</noscript>
      <dl class="metabolic-results" aria-live="polite">${rows.join('')}</dl>
      <div data-adjust="${id}" hidden>
        <p><strong>${c.tryIt}</strong> ${copy.task}</p>
        ${inputs.join('\n        ')}
        <button type="button" class="mo-btn" data-initial>${c.reset}</button>
      </div>
      <details class="metabolic-solution"><summary>${c.interpret}</summary><p>${copy.solution}</p></details>`
  };
}
