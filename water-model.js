// Independent classroom models. Keep full precision until a result is displayed.
const WaterModel = (() => {
  'use strict';
  const dial = (key,min,max,value,step=1,unit='') => ({key,min,max,value,step,unit});
  const controls = {
    amount: [dial('mass',0,1170,585,58.5,'mg')],
    concentration: [dial('added',0,1.5,0.5,0.1,'L')],
    particles: [dial('amount',1,12,10,1,'mmol')],
    diffusion: [dial('start',0,16,12,4)],
    osmosis: [dial('left',1,9,6,1,'mOsm')],
    tonicity: [dial('permeant',0,120,60,10,'mOsm/L')],
    compartments: [dial('total',30,54,42,3,'L')],
    tracer: [dial('total',70,100,84,2,'mg'), dial('extra',20,36,28,2,'mg')],
    distribution: [dial('gain',0,3,2,0.25,'L')],
    capillary: [dial('lymph',2,4,2.8,0.1,'L/d')],
    membrane: [dial('cycles',0,6,4)],
    potential: [dial('outside',1,16,4,0.5,'mmol/L')],
    intestine: [dial('sugar',0,8,6), dial('sodium',0,16,10)],
    filtration: [dial('gfr',75,150,125,5,'mL/min')],
    load: [dial('gfr',75,150,125,5,'mL/min'), dial('sodium',130,150,140,2,'mmol/L')],
    balance: [dial('back',85,100,94,1,'mg/min'), dial('secreted',0,10,2,1,'mg/min')],
    proximal: [dial('recovered',50,80,65,1,'%')],
    loop: [dial('salt',0,200,100,10,'mOsm')],
    clearance: [dial('urine',100,900,600,50,'mOsm/kg'), dial('flow',0.5,4,1,0.5,'mL/min')],
    volume: [dial('space',12,16,15,0.25,'L')],
    aldosterone: [dial('percent',90,100,95,1,'%')],
    feedback: [dial('urine',80,140,100,5,'mmol/d')],
    sweat: [dial('litres',0,2,1,0.1,'L'), dial('concentration',10,90,40,5,'mmol/L')],
    cooling: [dial('sweat',0.1,1,0.5,0.1,'kg'), dial('percent',0,100,60,5,'%')],
    losses: [dial('osm',0,300,80,10,'mOsm/L')],
    day: [dial('drink',0.5,2.5,1.5,0.1,'L'), dial('skin',0.1,1.5,0.5,0.1,'L')],
    turnover: [dial('days',0,36,12,1,'d')],
    samples: [dial('water',0.5,3,1,0.25,'kg')],
    scale: [dial('after',69,70,69.5,0.1,'kg'), dial('other',0,0.25,0,0.05,'kg')],
    label: [dial('volume',0,1000,250,50,'mL')],
    walk: [dial('absorbed',0,1,1,0.05,'L')]
  };
  const units = {
    amount: {salt:'mmol', sodium:'mg', chloride:'mg'},
    concentration: {volume:'L', concentration:'mmol/L'},
    particles: {glucose:'mOsm', sodium:'mOsm', calcium:'mOsm'},
    diffusion: {forward:'', back:'', net:'', left:'', right:''},
    osmosis: {right:'mOsm', first:'L', second:'L'},
    tonicity: {trapped:'mOsm/L', relative:'%'},
    compartments: {inside:'L', outside:'L', plasma:'L', tissue:'L'},
    tracer: {water:'L', outside:'L', inside:'L'},
    distribution: {osm:'mOsm/L', cells:'L', outside:'L'},
    capillary: {net:'L/d'},
    membrane: {na:'', k:'', atp:'', net:''},
    potential: {ratio:'', voltage:'mV'},
    intestine: {pairs:'', left:'', free:''},
    filtration: {fraction:'%', daily:'L/d'},
    load: {minute:'mmol/min', daily:'mmol/d'},
    balance: {excreted:'mg/min', clearance:'mL/min'},
    proximal: {returned:'L/d', left:'L/d', osmoles:'mOsm/d'},
    loop: {left:'mOsm', concentration:'mOsm/L'},
    clearance: {osm:'mL/min', free:'mL/min'},
    volume: {concentration:'mmol/L'},
    aldosterone: {back:'mmol', lost:'mmol'},
    feedback: {output:'mmol/d', change:'mmol/d'},
    sweat: {amount:'mmol', sodium:'mg'},
    cooling: {mass:'g', heat:'kJ', power:'W'},
    losses: {left:'mOsm', concentration:'mOsm/L'},
    day: {input:'L', output:'L', change:'L'},
    turnover: {times:'', fraction:'%'},
    samples: {concentration:'mOsm/kg'},
    scale: {difference:'kg', sweat:'kg'},
    label: {sodium:'mg', equivalent:'mg'},
    walk: {pool:'L', osm:'mOsm/L', missing:'mmol', inside:'L', outside:'L'}
  };

  // Ideal solutions, a single permeant ion and a well-mixed tracer pool.
  const nernst = outside => 61.5*Math.log10(outside/140);
  const remaining = days => Math.exp(-days*3.5/42);
  const cellVolume = permeant => 300/(300-permeant);
  const initialWater = 42, initialOsmoles = 300*initialWater;
  const sweatVolume = 1, sweatNa = 40;
  const afterLoss = osm => initialOsmoles-sweatVolume*osm;

  const calculate = {
    amount: ({mass}) => {
      const salt=mass/58.5;
      return {salt,sodium:23*salt,chloride:35.5*salt};
    },
    concentration: ({added}) => ({volume:0.5+added,concentration:10/(0.5+added)}),
    particles: ({amount}) => ({glucose:amount,sodium:2*amount,calcium:3*amount}),
    diffusion: ({start}) => {
      const forward=start/4, back=(16-start)/4, net=forward-back;
      return {forward,back,net,left:start-net,right:16-start+net};
    },
    osmosis: ({left}) => ({right:10-left,first:left/5,second:(10-left)/5}),
    tonicity: ({permeant}) => ({trapped:300-permeant,relative:100*cellVolume(permeant)}),
    compartments: ({total}) => {
      const outside=total/3, plasma=outside*3/14;
      return {inside:total-outside,outside,plasma,tissue:outside-plasma};
    },
    tracer: ({total,extra}) => ({water:total/2,outside:extra/2,inside:(total-extra)/2}),
    distribution: ({gain}) => {
      const osm=initialOsmoles/(initialWater+gain);
      return {osm,cells:8400/osm,outside:4200/osm};
    },
    capillary: ({lymph}) => ({net:3-lymph}),
    membrane: ({cycles}) => ({na:3*cycles,k:2*cycles,atp:cycles,net:cycles}),
    potential: ({outside}) => ({ratio:outside/140,voltage:nernst(outside)}),
    intestine: ({sugar,sodium}) => {
      const pairs=Math.min(sugar,Math.floor(sodium/2));
      return {pairs,left:sugar-pairs,free:sodium-2*pairs};
    },

    filtration: ({gfr}) => ({fraction:100*gfr/625,daily:gfr*1440/1000}),
    load: ({gfr,sodium}) => {
      const minute=gfr/1000*sodium;
      return {minute,daily:minute*1440};
    },
    balance: ({back,secreted}) => {
      const excreted=100-back+secreted, plasma=1; // mg/mL of X
      return {excreted,clearance:excreted/plasma};
    },
    proximal: ({recovered}) => {
      const returned=180*recovered/100, left=180-returned;
      return {returned,left,osmoles:left*300};
    },
    loop: ({salt}) => {
      const left=300-salt, volume=1;
      return {left,concentration:left/volume};
    },
    clearance: ({urine,flow}) => {
      const osm=urine*flow/300;
      return {osm,free:flow-osm};
    },

    volume: ({space}) => ({concentration:1960/space}),
    aldosterone: ({percent}) => ({back:percent,lost:100-percent}),
    feedback: ({urine}) => ({output:urine+10,change:120-urine-10}),
    sweat: ({litres,concentration}) => {
      const amount=litres*concentration;
      return {amount,sodium:23*amount};
    },
    cooling: ({sweat,percent}) => {
      const evaporated=sweat*percent/100, heat=2400*evaporated;
      return {mass:evaporated*1000,heat,power:heat*1000/3600};
    },
    losses: ({osm}) => ({left:afterLoss(osm),concentration:afterLoss(osm)/(initialWater-sweatVolume)}),

    day: ({drink,skin}) => {
      const input=drink+0.7+0.3, output=1.5+skin+0.4+0.1;
      return {input,output,change:input-output};
    },
    turnover: ({days}) => ({times:days*3.5/42,fraction:100*remaining(days)}),
    samples: ({water}) => ({concentration:600/water}),
    scale: ({after,other}) => ({difference:70-after,sweat:70-after+0.4-0.1-other}),
    label: ({volume}) => {
      const sodium=120*volume/1000;
      return {sodium,equivalent:2.5*sodium};
    },
    // The added water contains no solute. The sodium deficit persists after absorption.
    walk: ({absorbed}) => {
      const pool=initialWater-sweatVolume+absorbed;
      const osm=afterLoss(2*sweatNa)/pool, inside=8400/osm;
      return {pool,osm,missing:sweatNa*sweatVolume,inside,outside:pool-inside};
    }
  };

  const initial = id => Object.fromEntries(controls[id].map(({key,value})=>[key,value]));
  function formatter(lang) {
    const number = new Intl.NumberFormat(lang,{maximumFractionDigits:3});
    return value => number.format(Math.abs(value)<1e-10 ? 0 : value).replace('-', '−');
  }
  return {controls,units,calculate,initial,formatter,nernst,remaining,cellVolume};
})();
if (typeof module !== 'undefined') module.exports = WaterModel;
