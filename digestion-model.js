// Digestion · idealised teaching examples. Keep full precision until display.
// The renderer and the browser run the same calculations without any user data.
const DigestionModel = (() => {
  'use strict';
  const dial = (key,min,max,value,step=1,unit='') => ({key,min,max,value,step,unit});
  const controls = {
    chewing: [dial('n',1,4,2)],
    saliva: [dial('cuts',0,3,2)],
    waves: [dial('seconds',0,10,4,0.5,'s'),dial('speed',2,5,2.5,0.5,'cm/s')],
    acidity: [dial('ph',1,6,2)],
    emptying: [dial('minutes',0,120,30,5,'min')],
    neutral: [dial('base',0,10,4,1,'mmol')],
    hydrolysis: [dial('converted',0,10,5,1,'mmol')],
    peptides: [dial('cuts',0,4,2)],
    emulsion: [dial('halvings',0,2,1)],
    lipolysis: [dial('split',0,6,4)],
    area: [dial('count',0,16,10),dial('height',0.5,1.5,1,0.1,'µm')],
    diffusion: [dial('left',0,10,8,1,'µmol/cm³')],
    sodium: [dial('glucose',3,12,3,3)],
    sugars: [dial('concentration',0,18,3,0.5,'mmol/L')],
    nitrogen: [dial('triples',0,4,2)],
    water: [dial('small',6.5,7.5,7.5,0.1,'L'),dial('large',1,1.5,1.4,0.1,'L')],
    passage: [dial('early',0,5,2)],
    acids: [dial('absorbed',60,95,90,1,'mmol/d')],
    marker: [dial('sample',1,10,4,0.5,'g')],
    evidence: [dial('gut',1,3,2,0.5,'mmol/min'),dial('removal',1,4,3,0.5,'mmol/min')]
  };
  const units = {
    chewing: {pieces:'',edge:'cm',surface:'cm²',volume:'cm³'},
    saliva: {fragments:'',links:'',singles:''},
    waves: {distance:'cm',travel:'s'},
    acidity: {ratio:''},
    emptying: {remaining:'%',delivered:'%'},
    neutral: {reacted:'mmol',acidLeft:'mmol',baseLeft:'mmol'},
    hydrolysis: {glucose:'mmol',maltoseMass:'mg',waterMass:'mg',glucoseMass:'mg'},
    peptides: {fragments:'',links:'',singles:''},
    emulsion: {radius:'µm',droplets:'',relative:''},
    lipolysis: {intact:'',mono:'',fatty:'',water:''},
    area: {extra:'µm²',total:'µm²'},
    diffusion: {difference:'µmol/cm³',net:'µmol/s'},
    sodium: {imported:'Na⁺',potassium:'K⁺',cost:'ATP'},
    sugars: {rate:'µmol/min',fraction:'%'},
    nitrogen: {single:'',particles:'',released:''},
    water: {toColon:'L',total:'L',left:'L'},
    passage: {late:'',mean:'h',lower:'h'},
    acids: {out:'mmol/d',percentage:'%'},
    marker: {outflow:'g',disappearance:'g',apparent:'%'},
    evidence: {inflow:'mmol/min',change:'mmol/min',final:'mmol'}
  };

  // Cut positions are counted from the left end of the original chain.
  const breaks = {saliva:[6,3,9],peptides:[3,7,1,9]};
  function fragments(id,cuts) {
    const size = id==='saliva' ? 12 : 10;
    const boundaries = [0,...breaks[id].slice(0,cuts).sort((a,b)=>a-b),size];
    const lengths = boundaries.slice(1).map((right,i)=>right-boundaries[i]);
    return {fragments:lengths.length,links:size-lengths.length,singles:lengths.filter(n=>n===1).length};
  }

  const retention = minutes => 100 * 0.5 ** (minutes/30);
  const uptake = c => 12*c/(3+c);
  const calculate = {
    chewing: ({n}) => ({pieces:n**3,edge:2/n,surface:24*n,volume:8}),
    saliva: ({cuts}) => fragments('saliva',cuts),
    waves: ({seconds,speed}) => ({distance:Math.min(20,seconds*speed),travel:20/speed}),
    acidity: ({ph}) => ({ratio:10**(4-ph)}),
    emptying: ({minutes}) => {
      const remaining = retention(minutes);
      return {remaining,delivered:100-remaining};
    },
    neutral: ({base}) => {
      const reacted = Math.min(6,base);
      return {reacted,acidLeft:6-reacted,baseLeft:base-reacted};
    },
    hydrolysis: ({converted}) => ({
      glucose:2*converted,maltoseMass:342*converted,waterMass:18*converted,glucoseMass:360*converted
    }),
    peptides: ({cuts}) => fragments('peptides',cuts),
    emulsion: ({halvings}) => ({radius:80/2**halvings,droplets:8**halvings,relative:2**halvings}),
    lipolysis: ({split}) => ({intact:6-split,mono:split,fatty:2*split,water:2*split}),
    area: ({count,height}) => {
      const extra = count*2*Math.PI*0.05*height;
      return {extra,total:1+extra};
    },
    diffusion: ({left}) => ({difference:left-3,net:0.01*10*(left-3)}),
    sodium: ({glucose}) => ({imported:2*glucose,potassium:4*glucose/3,cost:2*glucose/3}),
    sugars: ({concentration}) => ({rate:uptake(concentration),fraction:100*uptake(concentration)/12}),
    nitrogen: ({triples}) => ({single:12-3*triples,particles:12-2*triples,released:12}),
    water: ({small,large}) => ({toColon:9-small,total:small+large,left:9-(small+large)}),
    passage: ({early}) => {
      const late = 5-early;
      const mean = (early*24 + 5*48 + late*72)/10;
      return {late,mean,lower:mean-24};
    },
    acids: ({absorbed}) => ({out:100-5-absorbed,percentage:absorbed}),
    marker: ({sample}) => {
      const outflow = 2*sample;
      return {outflow,disappearance:80-outflow,apparent:100*(80-outflow)/80};
    },
    evidence: ({gut,removal}) => {
      const inflow = gut+1;
      const change = inflow-removal;
      return {inflow,change,final:25+10*change};
    }
  };

  const initial = id => Object.fromEntries(controls[id].map(({key,value})=>[key,value]));
  function formatter(lang) {
    const number = new Intl.NumberFormat(lang,{maximumFractionDigits:2});
    return value => number.format(Math.abs(value)<1e-10 ? 0 : value).replace('-', '−');
  }
  return {controls,units,initial,formatter,calculate,breaks,retention,uptake};
})();
if (typeof module !== 'undefined') module.exports = DigestionModel;
