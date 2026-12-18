// Static examples and interactive investigations use the same inputs and model.
import model from '../carbohydrates-model.js';
import { svg, label, edge, unit, repeat, staticPlate, atomCounts } from './carbohydrate-figures.mjs';

export function range(id,name,min,max,start,step=1,suffix='',lang='en') {
  return `<div class="carb-range">
      <label for="${id}">${name}</label><output for="${id}">${start.toLocaleString(lang)}${suffix}</output>
      <input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${start}" data-unit="${suffix}">
    </div>`;
}

// Inputs specify id, bounds, initial value, optional step and unit.
// Output keys must also occur in the localised copy. The order follows the model.
const experiments = {
  atoms: {
    inputs:[['amount',0,100,25,5,' mmol']],
    units:{mol:'mol',carbon:'g',hydrogen:'g',oxygen:'g',mass:'g'}
  },
  branching: {
    inputs:[['branches',0,3,1]],
    units:{linearBonds:'',branchBonds:'',ends:''}
  },
  kinetics: {
    inputs:[['substrate',0,32,4,0.5,' mmol/L'],['enzyme',25,200,100,25,' %']],
    units:{maximum:'µmol/min',rate:'µmol/min',released:'µmol/min'}
  },
  gradient: {
    inputs:[['transported',3,30,6,3]],
    units:{sodium:'Na⁺',potassium:'K⁺',cycles:'ATP'}
  },
  glucose: {
    inputs:[['inflow',0,2,1.5,0.1,' mmol/min'],['outflow',0,2,1,0.1,' mmol/min']],
    units:{net:'mmol/min',total:'mmol',concentration:'mmol/L'}
  },
  respiration: {
    inputs:[['malate',0,100,100,5,' %']],
    units:{direct:'ATP',matrix:'ATP',cytosol:'ATP',yield:'ATP'}
  },
  labels: {
    inputs:[['serving',10,200,100,5,' g']],
    units:{other:'g',sorbitol:'g',fibre:'g',kJ:'kJ',kcal:'kcal'}
  },
  curve: {
    inputs:[['at60',4,8,6,0.1,' mmol/L'],['at90',4,8,4.5,0.1,' mmol/L']],
    units:{peak:'mmol/L',area:'mmol·min/L'}
  },
  index: {
    inputs:[['testA',0,200,85,5],['testB',0,200,60,5]],
    units:{a:'',b:'',average:'',pooled:''}
  },
  load: {
    inputs:[['gi',10,100,60],['available',0,80,25,1,' g']],
    units:{load:''}
  },
  evidence: {
    inputs:[['last',60,240,105,5]],
    units:{lastChange:'mmol·min/L',lower:'',average:'mmol·min/L'}
  }
};

const mint = '#76f0d7', gold = '#ffcd72';
const dot = (x,y,color) => `<circle cx="${x}" cy="${y}" r="6" fill="${color}"/>`;

// A folded main chain with four glucose units moved to each side branch.
// The bend into the second row is still a 1→4 bond.
function tree(n) {
  const halo = ([x,y])=>`<circle cx="${x}" cy="${y}" r="14" stroke="${mint}" stroke-width="2.5"/>`;
  const chain = positions=>edge('M'+positions.join('L'),gold,3)+
    positions.map(([x,y])=>unit('Glc',x,y,.51)).join('')+halo(positions.at(-1));
  const main = Array.from({length:24-4*n},(_,i)=>i<12 ? [23+34*i,165] : [23+34*(23-i),206]);
  const branches = repeat(n,i=>{
    const x = main[2+3*i][0];
    const branch = Array.from({length:4},(_,j)=>[x,131-34*j]);
    return edge(`M${x} 165V131`,mint,4)+chain(branch);
  });
  return branches+chain(main);
}

function branches(t,{branches}) {
  return svg(283,repeat(4,n=>`<g data-branches="${n}" opacity="${branches===n?1:0}">${tree(n)}</g>`)+
    label(210,254,t.legend,'mint-text'));
}

// Coordinates within each plotted series remain in scientific units.
// The SVG transformation maps them onto the labelled axes.
function axes(title,unit,xTicks,yTicks) {
  const start = 58, width = 336;
  const line = repeat(yTicks.length,i=>{
    const y = 201-i*144/(yTicks.length-1);
    return edge(`M58 ${y}H394`,'#466470',1)+label(30,y+6,yTicks[i],'number');
  });
  return label(210,25,title,'mint-text')+line+edge('M58 48V201H394')+
    xTicks.map((tick,i)=>label(start+i*width/(xTicks.length-1),227,tick,'number')).join('')+
    label(226,258,unit);
}
const series = (name,points,color) =>
  `<polyline data-line="${name}" points="${points.join(' ')}" vector-effect="non-scaling-stroke" stroke="${color}" stroke-width="3"/>`;

function kinetics(t,values,result) {
  const points = Array.from({length:129},(_,i)=>[i/4,model.exercises.kinetics({substrate:i/4,enzyme:100}).rate]);
  return svg(270,axes(t.y,t.x,[0,8,16,24,32],[0,60,120,180,240])+
    `<g transform="translate(58 201) scale(10.5 -.6)">
      <g data-enzyme-scale transform="scale(1 ${values.enzyme/100})">${series('kinetics',points,mint)}</g>
    </g>
    <circle data-marker cx="${58+10.5*values.substrate}" cy="${201-.6*result.rate}" r="7" fill="${gold}"/>`);
}

function glucose(t,inputs,{concentration}) {
  return svg(270,axes(t.y,t.x,[0,2,4,6,8,10],[1,3,5,7,9])+
    `<g transform="translate(58 219) scale(33.6 -18)">
      ${series('glucose',[[0,5],[10,concentration]],mint)}
    </g>`+dot(58,129,gold)+
    `<circle data-marker cx="394" cy="${219-18*concentration}" r="7" fill="${gold}"/>`);
}

function curve(t,inputs) {
  const {points} = model.timeCourse(inputs);
  const clipped = points.map(([x,y])=>[x,Math.max(y,0)]);
  return svg(270,axes(t.y,t.x,[0,30,60,90,120],[4,5,6,7,8])+
    edge('M58 165H394',gold,2)+
    `<g transform="translate(58 165) scale(2.8 -36)">
      <polygon data-area points="${clipped.join(' ')}" fill="${mint}" opacity=".28"/>
      ${series('curve',points,mint)}
    </g>`+points.filter(([x])=>x%30===0).map(([x,y])=>
      `<circle data-sample="${x}" cx="${58+x*2.8}" cy="${165-y*36}" r="6" fill="${mint}"/>`).join(''));
}

function evidence(t,{last}) {
  const position = value=>42+1.9*(value-60);
  const chilled = model.chilled(last);
  const rows = model.fresh.map((fresh,i)=>{
    const y = 77+32*i, a = position(fresh), b = position(chilled[i]);
    return label(18,y+6,i+1,'number')+
      `<line data-pair="${i}" x1="${a}" y1="${y}" x2="${b}" y2="${y}" stroke="#c1d9e0" stroke-width="2"/>`+
      `<circle cx="${a}" cy="${y}" r="8" fill="${gold}"/><rect data-chilled="${i}" x="${b-5}" y="${y-5}" width="10" height="10" fill="${mint}"/>`;
  });
  return svg(315,dot(26,22,gold)+label(107,28,t.fresh,'gold-text')+
    `<rect x="216" y="17" width="10" height="10" fill="${mint}"/>`+label(311,28,t.chilled,'mint-text')+
    repeat(4,i=>edge(`M${42+114*i} 48V255`,'#466470',1.2)+label(42+114*i,276,60+60*i,'number'))+
    edge('M42 255H384')+rows.join('')+label(210,305,'iAUC · mmol·min/L'));
}

function load(t,{gi,available}) {
  return svg(270,axes(t.y,t.x,[0,20,40,60,80],[0,20,40,60,80])+
    `<g transform="translate(58 201) scale(4.2 -1.8)">
      ${series('load',[[0,0],[80,.8*gi]],mint)}
    </g>
    <circle data-marker cx="${58+4.2*available}" cy="${201-1.8*gi*available/100}" r="7" fill="${gold}"/>`);
}

const plots = { branching:branches, kinetics, glucose, curve, load, evidence };

export function calculation(c,id) {
  const t = c.exercises[id];
  const {inputs,units} = experiments[id];
  const values = Object.fromEntries(inputs.map(([key,,,start])=>[key,start]));
  const results = model.exercises[id](values);
  const format = new Intl.NumberFormat(c.lang, { maximumFractionDigits: id === 'atoms' ? 3 : 2 });
  const fields = inputs.map(([key,min,max,value,step,unit])=>
    range(key,t[key],min,max,value,step,unit,c.lang));
  const summary = inputs.map(([key,,,value,,unit=''])=>t[key]+' '+format.format(value)+unit).join(' · ');
  const lines = Object.entries(results).map(([key,value])=>{
    if (!t[key] || units[key]===undefined) throw new Error('Missing readout for '+id+'.'+key);
    return `<div><dt>${t[key]}</dt><dd><span data-result="${key}">${format.format(value)}</span> ${units[key]}</dd></div>`;
  });
  const diagram = plots[id]?.(t,values,results) ||
    (id==='atoms' ? atomCounts(c.sugars.Glc) : c.figures[id] ? staticPlate(id,c.figures[id]) : '');
  return {
    plate:`${diagram}
        <noscript>${summary}</noscript>
        <dl class="carb-results" aria-live="polite">${lines.join('')}</dl>
        <div data-controls hidden>
          <p class="assignment"><strong>${c.tryIt}</strong> ${t.task}</p>
          ${fields.join('\n          ')}
          <button type="button" class="mo-btn" data-restore>${c.reset}</button>
        </div>`,
    stepsBeside: diagram ? 3 : 2,
    interactive:true
  };
}
