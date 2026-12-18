// Classroom examples only. Keep full precision until a reading is displayed.
const VitaminModel = (() => {
  'use strict';
  const dial = (key,min,max,value,step=1,unit='') => ({key,min,max,value,step,unit});
  const controls = {
    units: [dial('grams',0,250,150,10,'g')],
    partition: [dial('ratio',0.25,5,4,0.25)],
    enzymes: [dial('helpers',0,16,8)],
    carriers: [dial('rounds',0,6,3)],
    release: [dial('freed',0,100,60,5,'%'),dial('fraction',0,100,50,5,'%')],
    micelles: [dial('packed',5,80,60,5),dial('fraction',0,100,70,10,'%')],
    saturation: [dial('concentration',0,18,3,0.5,'µmol/L')],
    ileum: [dial('load',0,20,10)],
    pools: [dial('blood',0,100,10,5,'µg'),dial('volume',1,5,2,0.5,'L')],
    balance: [dial('returned',0,100,70,5,'%'),dial('input',0,15,8)],
    turnover: [dial('time',0,16,4),dial('half',2,8,4)],
    thiamin: [dial('molecules',1,6,3)],
    niacin: [dial('regenerated',0,6,0,2)],
    pyridoxine: [dial('donors',0,8,6),dial('acceptors',0,8,4)],
    biotin: [dial('bicarbonate',0,8,6),dial('atp',0,8,4)],
    folate: [dial('bases',0,10,8),dial('donors',0,10,5)],
    calciferol: [dial('amount',0,25,5,0.5,'µg')],
    quinone: [dial('proteins',1,4,2)],
    reserves: [dial('lossA',1,10,2),dial('lossB',1,10,6)],
    retention: [dial('cooked',100,150,150,5,'g'),dial('density',20,65,60,5,'mg/100 g')],
    label: [dial('volume',0,500,250,25,'mL')],
    equivalents: [dial('retinol',0,300,100,25,'µg'),dial('beta',0,3600,1200,120,'µg'),dial('alpha',0,2400,600,120,'µg')],
    reference: [dial('amount',35,65,60,1,'mg/d')],
    biomarkers: [dial('prevalence',1,50,10,1,'%')],
    limits: [dial('first',0,10,6,0.5,'mg/d'),dial('second',0,10,5,0.5,'mg/d')]
  };
  const units = {
    units: {mg:'mg',ug:'µg',g:'g'},
    partition: {oil:'µg',water:'µg'},
    enzymes: {bound:'',vacant:'',left:''},
    carriers: {pairs:'',electrons:'',ready:''},
    release: {available:'',entered:'',left:''},
    micelles: {entered:'',share:'%',outside:''},
    saturation: {rate:'nmol/min',fraction:'%'},
    ileum: {specific:'',other:'',total:'',remaining:''},
    pools: {tissue:'µg',concentration:'µg/L'},
    balance: {recycled:'',loss:'',change:'',final:''},
    turnover: {elapsed:'',remaining:'',lost:''},
    thiamin: {input:'C',retained:'C',co2:'CO₂'},
    niacin: {glucose:'',transfers:'',left:''},
    pyridoxine: {converted:'',alanine:'',remaining:''},
    biotin: {converted:'',carbon:'C',left:'ATP'},
    folate: {product:'',remaining:'',used:'C'},
    calciferol: {ng:'ng',iu:''},
    quinone: {sites:'',co2:'CO₂',cycles:''},
    reserves: {timeA:'d',timeB:'d'},
    retention: {before:'mg',after:'mg',retained:'%',missing:'mg'},
    label: {amount:'mg',reference:'%'},
    equivalents: {fromBeta:'µg RAE',fromAlpha:'µg RAE',total:'µg RAE'},
    reference: {z:'',covered:'%',above:'%'},
    biomarkers: {truePos:'',falsePos:'',falseNeg:'',trueNeg:'',predictive:'%'},
    limits: {total:'mg/d',delta:'mg/d'}
  };

  const uptake = c => 12*c/(3+c);
  const remainingLabel = (t,h) => 80*0.5**(t/h);
  const normalDensity = z => Math.exp(-z*z/2)/Math.sqrt(2*Math.PI);
  // Simpson integration of the standard normal density between 0 and z.
  // The slider spans three standard deviations on either side of the mean.
  function cumulative(z) {
    const n=96, h=z/n;
    let sum=normalDensity(0)+normalDensity(z);
    for(let i=1;i<n;i++) sum+=(i%2===0 ? 2 : 4)*normalDensity(i*h);
    return 0.5+sum*h/3;
  }
  const calculate = {
    units: ({grams}) => {
      const mg=grams*80/100;
      return {mg,ug:1000*mg,g:mg/1000};
    },
    partition: ({ratio}) => {
      const water=100/(1+ratio);
      return {oil:100-water,water};
    },
    enzymes: ({helpers}) => {
      const bound=Math.min(helpers,12);
      return {bound,vacant:12-bound,left:helpers-bound};
    },
    carriers: ({rounds}) => ({pairs:4*rounds,electrons:8*rounds,ready:4}),
    release: ({freed,fraction}) => {
      const entered=freed*fraction/100;
      return {available:freed,entered,left:100-entered};
    },
    micelles: ({packed,fraction}) => {
      const entered=packed*fraction/100;
      return {entered,share:100*entered/80,outside:80-entered};
    },
    saturation: ({concentration}) => ({rate:uptake(concentration),fraction:100*uptake(concentration)/12}),
    ileum: ({load}) => {
      const specific=Math.min(2,load);
      const other=0.01*(load-specific);
      return {specific,other,total:specific+other,remaining:load-specific-other};
    },
    pools: ({blood,volume}) => ({tissue:100-blood,concentration:blood/volume}),
    balance: ({returned,input}) => {
      const recycled=10*returned/100,loss=10-recycled+5;
      return {recycled,loss,change:input-loss,final:100+input-loss};
    },
    turnover: ({time,half}) => {
      const remaining=remainingLabel(time,half);
      return {elapsed:time/half,remaining,lost:80-remaining};
    },
    thiamin: ({molecules}) => ({input:3*molecules,retained:2*molecules,co2:molecules}),
    // One finite batch. Each of six initial carriers may be regenerated once.
    niacin: ({regenerated}) => ({glucose:(6+regenerated)/2,transfers:6+regenerated,left:6}),
    pyridoxine: ({donors,acceptors}) => {
      const converted=Math.min(donors,acceptors);
      return {converted,alanine:donors-converted,remaining:acceptors-converted};
    },
    biotin: ({bicarbonate,atp}) => {
      const converted=Math.min(bicarbonate,atp,6);
      return {converted,carbon:converted*4,left:atp-converted};
    },
    folate: ({bases,donors}) => {
      const product=Math.min(bases,donors);
      return {product,remaining:bases-product,used:product};
    },
    calciferol: ({amount}) => ({ng:1000*amount,iu:40*amount}),
    quinone: ({proteins}) => ({sites:5*proteins,co2:5*proteins,cycles:5*proteins}),
    reserves: ({lossA,lossB}) => ({timeA:60/lossA,timeB:60/lossB}),
    retention: ({cooked,density}) => {
      const after=cooked*density/100;
      return {before:100,after,retained:100*after/100,missing:100-after};
    },
    label: ({volume}) => {
      const amount=24*volume/100;
      return {amount,reference:100*amount/80};
    },
    equivalents: ({retinol,beta,alpha}) => {
      const fromBeta=beta/12,fromAlpha=alpha/24;
      return {fromBeta,fromAlpha,total:retinol+fromBeta+fromAlpha};
    },
    reference: ({amount}) => {
      const z=(amount-50)/5,covered=100*cumulative(z);
      return {z,covered,above:100-covered};
    },
    biomarkers: ({prevalence}) => {
      // Ten people per percentage point. Sensitivity and specificity both 90%.
      const truePos=9*prevalence, falsePos=100-prevalence;
      return {truePos,falsePos,falseNeg:prevalence,trueNeg:9*(100-prevalence),
        predictive:100*truePos/(truePos+falsePos)};
    },
    limits: ({first,second}) => ({total:2+first+second,delta:2+first+second-12})
  };
  const initial = id => Object.fromEntries(controls[id].map(({key,value})=>[key,value]));
  function formatter(lang) {
    const number = new Intl.NumberFormat(lang,{maximumFractionDigits:3});
    return value => number.format(Math.abs(value)<1e-10 ? 0 : value).replace('-', '−');
  }
  return {controls,units,calculate,initial,formatter,uptake,remainingLabel,normalDensity};
})();
if (typeof module !== 'undefined') module.exports = VitaminModel;
