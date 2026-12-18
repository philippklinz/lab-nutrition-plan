import model from '../../protein-model.js';

const charts = {
  // x min, max, step, initial value / y min and max / result precision
  charge: [0,8,0.1,4,0,100,2],
  stability: [280,360,0.1,300,-20,10,2],
  binding: [0,16,0.1,6,0,100,1],
  kinetics: [0,40,0.5,4,0,120,2],
  inhibition: [0,80,0.5,4,0,120,2],
  tracing: [0,15,0.5,3,0,80,2],
  quality: [0,100,1,50,0,150,1]
};
const colours = ['#76f0d7','#ffcf80','#bbadff'];
const format = (c,n,digits=2) => n.toLocaleString(c.lang,{maximumFractionDigits:digits});
const button = (label, action) => `<button type="button" class="mo-btn" ${action}>${label}</button>`;
const axis = (x,y,text,align='middle') => `<text x="${x}" y="${y}" text-anchor="${align}">${text}</text>`;
const controls = (c,prompt,inputs) => `<div class="experiment-controls" data-controls hidden>
      <p><strong>${c.tryIt}</strong> ${prompt}</p>
      ${inputs}
      ${button(c.reset,'data-reset')}
    </div>`;

function slider(c,id,name,min,max,step,value,unit='') {
  return `<div class="protein-range"><label for="${id}">${name}</label>
    <output class="protein-value" for="${id}">${format(c,value)}</output>
    <input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-unit="${unit}"></div>`;
}

function readout(c, names, values, units, digits=2, seriesCount=0) {
  return `<dl class="protein-readout">${names.map((name,i) =>
    `<div><dt>${i < seriesCount ? `<i class="series-${i}" aria-hidden="true"></i>` : ''}${name}</dt>
      <dd><span data-result="${digits}">${format(c,values[i],digits)}</span> ${units[i]}</dd></div>`
  ).join('')}</dl>`;
}

function chart(c,id) {
  const [lo,hi,step,x0,bottom,top,digits] = charts[id];
  const [xLabel,yLabel,first,prompt,...more] = c.charts[id];
  const fn = model.curves[id];
  const values = fn(x0);
  const x = t => Math.round(100*(53 + 343*(t-lo)/(hi-lo)))/100;
  const y = t => Math.round(100*(219 - 170*(t-bottom)/(top-bottom)))/100;
  let grid = '';
  for(let i=0;i<=4;i++) {
    const t = lo+(hi-lo)*i/4;
    grid += `<path d="M${x(t)} 49V219" stroke="#31525d"/>${axis(x(t),250,format(c,t))}`;
  }
  const intervals = bottom<0 || top===150 ? 3 : 4;
  for(let i=0;i<=intervals;i++) {
    const t = bottom+(top-bottom)*i/intervals;
    grid += `<path d="M53 ${y(t)}H396" stroke="${t===0?'#99bec7':'#45626a'}"/>${axis(42,y(t)+5,format(c,t),'end')}`;
  }
  const curves = values.map((value,i) => {
    const points = Array.from({length:121},(_,j)=>{
      const t = lo+(hi-lo)*j/120;
      return `${x(t)},${y(fn(t)[i])}`;
    });
    return `<polyline points="${points.join(' ')}" fill="none" stroke="${colours[i]}" stroke-width="3.3" stroke-dasharray="${['none','10 5','3 5'][i]}"/>`;
  });
  const units = {charge:'%', binding:'%', stability:'kJ/mol', kinetics:'µmol/(L·min)', inhibition:'µmol/(L·min)', quality:'%'};
  const names = [first,...more];
  if(id==='quality') {
    names.push(c.labs.minimum);
    values.push(Math.min(...values));
  }
  const plot = `<svg class="protein-graph" data-bottom="${bottom}" data-top="${top}" viewBox="0 0 420 288" aria-hidden="true">
      ${axis(53,24,yLabel,'start')}${grid}${curves.join('')}
      <path d="M0 49V219" data-cursor transform="translate(${x(x0)} 0)" stroke="#fffc" stroke-width="2" stroke-dasharray="4 4"/>
      ${curves.map((_,i)=>`<circle cx="${x(x0)}" cy="${y(values[i])}" r="6" fill="${colours[i]}" stroke="#10252b" stroke-width="2"/>`).join('')}
      ${axis(224,279,xLabel)}</svg>`;
  return plot + `<noscript>${xLabel} = ${format(c,x0)}</noscript>` + readout(c,names,values,names.map(()=>units[id]||''),digits,curves.length) +
    controls(c,prompt,slider(c,'input-'+id,xLabel,lo,hi,step,x0));
}

function chain(c) {
  const t = c.labs;
  const controlsHtml = `<div class="protein-buttons">${['G','A','S'].map(code=>button('+ '+code,`data-add="${code}"`)).join('')}</div>
    ${button(t.sub,'data-pop')}`;
  return `<div class="sequence" aria-live="polite">${[...'GAS'].map(code=>`<span>${code}</span>`).join('')}</div>` +
    readout(c,[t.bonds,t.sum,t.product],model.peptide('GAS'),['','g/mol','g/mol'],0) +
    controls(c,t.chainTask,controlsHtml);
}

function translation(c) {
  const t = c.labs;
  const options = ['GAA','GAG','GUG','UAA'].map(code=>`<option>${code}</option>`);
  return `<div class="translation"><b>mRNA · 5′ → 3′</b>
    <div>${['AUG','GAA','GGU','UAA'].map((code,i)=>`<span data-triplet>${code}</span>`).join('')}</div>
    <div>${['Met','Glu','Gly',t.stop].map(code=>`<span data-product>${code}</span>`).join('')}</div>
    <p>${t.peptide} <strong data-chain>Met–Glu–Gly</strong></p></div>` +
    controls(c,t.translateTask,`<label for="codon">${t.codon}</label>
      <select class="mo-select" id="codon" data-stop="${t.stop}">${options.join('')}</select>`);
}

function quantities(c,id) {
  const t = c.labs;
  const food = id==='portions';
  const names = food ? [t.lentils,t.rice,t.total] : [t.input,t.loss,t.balance];
  const values = food ? model.portions(150,100) : model.balance(75,9);
  const unit = food ? 'g' : 'g N';
  const sliders = food ?
    slider(c,'lentils',t.lentils,0,400,5,150,'g') + slider(c,'rice',t.rice,0,400,5,100,'g') :
    slider(c,'protein-in',t.eaten,0,150,1,75,'g') + slider(c,'nitrogen-out',t.urine,0,24,0.5,9,'g N');
  const initial = food ? `${t.lentils} 150 g · ${t.rice} 100 g` : `${t.eaten} 75 g · ${t.urine} 9 g N`;
  return `<noscript>${initial}</noscript>` + readout(c,names,values,[unit,unit,unit]) + controls(c,food?t.portionTask:t.balanceTask,sliders);
}

export function experiment(c,id) {
  if(Object.hasOwn(charts,id)) return chart(c,id);
  if(id==='sequence') return chain(c);
  if(id==='translation') return translation(c);
  if(id==='portions' || id==='balance') return quantities(c,id);
  return '';
}
