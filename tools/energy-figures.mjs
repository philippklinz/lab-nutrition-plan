import charts from '../energy-charts.js';
import model from '../energy-model.js';

const mint = '#76f0d7', gold = '#ffcf80', pale = '#a0cee3';
const text = (x,y,label,tone='') => `<text x="${x}" y="${y}" class="${tone}">${label}</text>`;
const edge = (d,stroke=pale,width=2) => `<path d="${d}" stroke="${stroke}" stroke-width="${width}"/>`;
const svg = (height,contents) => `<svg aria-hidden="true" viewBox="0 0 420 ${height}" fill="none" stroke-linejoin="round" stroke-linecap="round">${contents}</svg>`;
const dot = (x,y,r,fill=mint)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const repeat = (count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
const box = (x,y,w,name,color=mint) =>
  `<rect x="${x-w/2}" y="${y-22}" width="${w}" height="44" stroke="${color}" fill="#173745"/>`+
  text(x,y+7,name,color===mint?'mint':'gold');
const arrow = (x,y,length,angle=90,color=mint) =>
  `<g transform="translate(${x} ${y}) rotate(${angle})">${edge(`M0 0h${length}m-8 -6 8 6 -8 6`,color,3)}</g>`;
const apparatus = {
  energy: t=>svg(272,box(210,30,222,t[0],gold)+arrow(210,59,38)+
    box(210,127,194,t[1])+edge('M210 150v30H72M210 180H348',mint,3)+
    [72,210,348].map((x,i)=>arrow(x,180,28)+box(x,240,132,t[2+i])).join('')),
  units: t=>svg(267,text(210,22,t[0])+
    [1,2].map((n,i)=>box(108+204*i,61,170,n+' '+t[1],gold)+
      repeat(n,j=>`<rect x="${74+167*i+74*j}" y="106" width="68" height="70" fill="#18455b"/>`+
        edge(`M${74+167*i+74*j} 95v81h68V95`)+
        repeat(8,k=>dot(85+167*i+74*j+15*(k%4),126+25*Math.floor(k/4),4,pale)))+
      text(108+204*i,212,'ΔT = 1 K')+text(108+204*i,252,n+' kcal','gold')).join('')),
  fuels: t=>svg(275,text(210,24,t[0])+text(210,66,'C₆H₁₂O₆  +  6 O₂','gold')+
    repeat(6,i=>dot(60+60*i,101,12,gold)+arrow(60+60*i,122,42)+
      dot(60+60*i,187,11,gold)+dot(42+60*i,187,7,pale)+dot(78+60*i,187,7,pale))+
    text(210,230,'6 CO₂  +  6 H₂O','mint')+text(210,263,t[1])),
  atp: t=>svg(263,text(210,25,t[0])+box(77,77,120,'ATP',gold)+arrow(155,77,93,0)+
    box(331,77,143,'ADP + Pᵢ')+text(196,126,'−50 kJ/mol','gold')+
    text(210,164,t[1])+edge('M42 194H378')+text(210,235,'−50 + 30 = −20 kJ/mol','mint')),
  coupling: t=>svg(302,text(210,22,t[0])+repeat(10,i=>text(31+i*39,65,'H⁺','gold'))+
    edge('M10 105H410M10 152H410',pale,5)+
    [75,213,350].map((x,i)=>`<rect x="${x-31}" y="88" width="62" height="81" fill="#173745" stroke="${mint}"/>`+
      arrow(x,i===0?175:82,92,i===0?-90:90)+text(x,211,t[i+1])).join('')+
    text(75,258,'NADH','gold')+text(213,258,'ATP','mint')+text(350,258,t[4],'gold')+text(210,294,t[5])),
  basal: t=>svg(257,text(210,24,t[0])+edge('M33 106V88H72V106M52 88V58H164')+
    `<rect x="30" y="106" width="360" height="88" stroke="${pale}"/>`+
    repeat(32,i=>`<rect x="${33+45*(i%8)}" y="${109+22*Math.floor(i/8)}" width="39" height="16" fill="${i?'#295263':gold}"/>`)+
    text(210,65,'45 min','gold')+text(210,231,'32 × 45 min = 24 h','mint')),
  ratio: t=>svg(265,[0,1].map(i=>{
    const y=30+127*i;
    return text(210,y,t[i])+text(52,y+40,'O₂','mint')+text(52,y+78,'CO₂','gold')+
      [i?23:6,i?16:6].map((n,j)=>repeat(n,k=>dot(102+12*k,y+33+38*j,5,j?gold:mint))+
        text(396,y+40+38*j,n)).join('');
  }).join('')),
  muscle: t=>svg(264,[100,320].map((x,i)=>text(x,20,t[i])+
    edge(`M${x-78} 232h156`)+
    `<rect x="${x-48}" y="${i?55:155}" width="96" height="76" stroke="${gold}" fill="#443729"/>`+
    text(x,i?100:201,'10 kg','gold')+arrow(x-66,i?120:220,68,-90)+
    (i?arrow(x+66,221,98,-90,gold):'')+text(x,258,i?'Δh > 0':'Δh = 0','mint')).join('')),
  components: t=>svg(249,text(210,23,t[0])+
    [1440,360,200].map((n,i)=>text(104,72+i*56,t[1+i])+
      `<rect x="210" y="${55+i*56}" width="${n/8}" height="21" fill="${[mint,gold,pale][i]}"/>`+
      text(279,98+i*56,n+' kcal')).join('')+edge('M210 43V219')),
  factors: t=>svg(260,text(210,21,t[0])+
    edge('M40 43V203H389')+[8,12,4].map((h,i)=>{
      const x=[40,156,330][i],top=[163,143,83][i];
      return `<rect x="${x}" y="${top}" width="${14.5*h}" height="${203-top}" fill="#215663" stroke="${mint}"/>`+
        text(x+7.25*h,top-12,t[i+1],'mint')+text(x+7.25*h,233,h+' h');
    }).join('')),
  stores: t=>svg(253,text(210,23,t[0])+
    repeat(4,i=>`<rect x="${27+i*93}" y="61" width="88" height="84" fill="${i?'#20495d':'#4c402b'}" stroke="${i?pale:gold}"/>`+
      text(71+i*93,111,'100 g',i?'':'gold'))+
    text(71,181,t[1],'gold')+text(257,181,t[2])+text(210,233,'100 g + 300 g = 400 g','mint')),
  reference: t=>svg(253,text(210,25,t[0])+
    box(105,79,190,t[1],gold)+box(315,79,190,t[2])+arrow(105,109,66)+arrow(315,109,66)+
    box(105,209,190,'180 kJ',gold)+box(315,209,190,t[3])),
};

function plot(id,t,v,result) {
  const variable = `<g data-motion>${charts[id](v,result)}</g>`;
  const labelledBars = (n,extra=0) => svg(n*65+extra,
    repeat(n,i=>text(210,24+65*i,t[i])+edge(`M34 ${39+65*i}v18`,pale,1))+variable);
  switch (id) {
    case 'integral':
    case 'adaptation': {
      const adaptation = id==='adaptation';
      const scale = adaptation ? 14000 : 300;
      const line = adaptation ? 'M58 212L394 44' : 'M58 178.4H394';
      return svg(290,text(32,23,adaptation?'kcal':'W')+text(226,280,t[0])+
        repeat(3,i=>text(58+i*168,242,i*10))+
        repeat(3,i=>edge(`M58 ${212-i*84}h336`,'#466470',1)+text(27,218-i*84,scale*i/2,'tick'))+
        edge('M58 38V212H394')+
        `<path d="${line}" stroke="${gold}" stroke-width="2" stroke-dasharray="6 5"/>`+variable);
    }
    case 'lift':
      return svg(263,edge('M64 53V225H199')+repeat(5,i=>text(29,231-43*i,i+' m','tick')+
        edge(`M56 ${225-43*i}h16`))+text(300,85,t[0])+edge('M236 112V129M361 112V129')+
        text(236,156,'0','tick')+text(361,156,'250 N','tick')+variable);
    case 'calorimeter':
      return svg(253,`<rect x="18" y="58" width="207" height="160" fill="#20495d" stroke="${pale}"/>
        <rect x="46" y="111" width="150" height="76" fill="#0e2028" stroke="${pale}" stroke-width="4"/>
        <rect x="263" y="30" width="20" height="191" stroke="${pale}"/>`+
        edge('M56 111V26H186V111')+text(121,89,t[0])+text(121,155,t[1],'gold')+
        repeat(4,i=>edge(`M287 ${208-56*i}h12`)+text(344,214-56*i,i*2+' K'))+variable);
    case 'usable':
    case 'weir': return labelledBars(3);
    case 'heat': return labelledBars(2,17);
    case 'breathing':
    case 'replacement': return labelledBars(2);
    case 'evaporation':
      return svg(182,variable+dot(23,157,7)+text(114,164,t[0])+dot(225,157,7,'#426786')+text(316,164,t[1]));
    case 'field':
      return svg(267,text(42,21,'kcal/d')+edge('M58 39V202H394')+
        repeat(3,i=>text(26,208-i*80,1700+i*400,'tick')+edge(`M58 ${202-i*80}h336`,'#466470',1))+
        repeat(4,i=>text(58+i*110,231,t[i]))+text(222,260,'RQ')+variable);
    case 'uncertainty':
      return svg(225,edge('M210 35v42m0 32v52',pale,1.5)+text(210,21,t[0])+text(210,99,t[1])+
        edge('M30 166H390')+repeat(5,i=>text(30+i*90,188,300*(i-2),'tick')+
          edge(`M${30+i*90} 164v6`,pale,1))+text(210,219,'kcal')+variable);
    default: throw new Error('Missing chart for '+id);
  }
}

export function energyPlate(c,id) {
  const t = c.figures[id];
  const schema = model.controls[id];
  if (!schema) return {plate:apparatus[id](t)+`<figcaption>${t.at(-1)}</figcaption>`};
  const copy = c.exercises[id];
  const values = Object.fromEntries(schema.inputs.map(([key,,,n])=>[key,n]));
  const results = model.investigations[id](values);
  const number = new Intl.NumberFormat(c.lang,{maximumFractionDigits:schema.digits ?? 3});
  const controls = schema.inputs.map(([key,min,max,value,step,unit])=>
    `<div class="adjust"><label for="control-${key}">${copy[key]}</label><output for="control-${key}">${number.format(value)} ${unit}</output>
      <input id="control-${key}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-unit="${unit}" data-key="${key}"></div>`);
  const rows = Object.entries(results).map(([key,value])=>
    `<div><dt>${copy[key]}</dt><dd><span data-reading="${key}">${number.format(value)}</span> ${schema.units[key]}</dd></div>`);
  const diagram = plot(id,t,values,results) + (t.length>1 ? `<figcaption>${t.at(-1)}</figcaption>` : '');
  const fallback = schema.inputs.map(([key,,,n,,unit])=>copy[key]+' '+number.format(n)+' '+unit).join(' · ');
  return {
    interactive:true, stepsBeside:3,
    plate:`${diagram}
        <noscript>${fallback}</noscript>
        <dl class="energy-results" aria-live="polite">${rows.join('')}</dl>
        <div data-adjust="${id}" hidden>
          <p><strong>${c.tryIt}</strong> ${copy.task}</p>
          ${controls.join('\n          ')}
          <button type="button" class="mo-btn" data-initial>${c.reset}</button>
        </div>`
  };
}
