// Independent classroom models. Keep full precision until a result is displayed.
const MineralModel = (() => {
  'use strict';
  const dial = (key,min,max,value,step=1,unit='') => ({key,min,max,value,step,unit});
  const controls = {
    charge: [dial('lost',0,3,2)],
    salts: [dial('formula',1,6,4)],
    mole: [dial('mass',0,400,200,10,'mg')],
    fraction: [dial('mass',0,1000,500,25,'mg')],
    concentration: [dial('added',0,1.5,0,0.1,'L')],
    binding: [dial('free',0,10,2,0.25,'µmol/L')],
    release: [dial('freed',0,100,60,5,'%'), dial('fraction',0,100,25,5,'%')],
    enterocyte: [dial('passed',0,100,60,5,'%')],
    hepcidin: [dial('removed',0,10,4)],
    transferrin: [dial('bound',0,24,6)],
    haem: [dial('molecules',1,6,6), dial('oxygen',0,24,18)],
    affinity: [dial('pressure',0,100,40,1,'mmHg'), dial('half',20,36,26,1,'mmHg')],
    recycling: [dial('reused',0,25,20,1,'mg/d'), dial('absorbed',0,3,1,0.1,'mg/d')],
    calcium: [dial('percent',35,65,50,5,'%')],
    phosphate: [dial('groups',1,8,2,1,'mmol')],
    apatite: [dial('calcium',0,50,30), dial('phosphate',0,30,24)],
    remodelling: [dial('removed',0,20,12), dial('formed',0,20,10)],
    regulation: [dial('recovered',90,100,98,0.5,'%')],
    signal: [dial('peak',0.1,2,1,0.1,'µmol/L')],
    magnesium: [dial('atp',0,10,8), dial('ions',0,10,5)],
    zinc: [dial('available',0,12,6)],
    iodine: [dial('four',0,5,4), dial('three',0,5,3)],
    selenium: [dial('converted',0,6,4)],
    manganese: [dial('radicals',0,16,8)],
    molybdenum: [dial('oxidised',0,8,5)],
    electrolytes: [dial('cycles',0,6,4)],
    label: [dial('mass',0,500,250,25,'g')],
    balance: [dial('endogenous',0,200,100,10,'mg/d'), dial('urine',50,300,150,10,'mg/d')],
    isotope: [dial('uptake',0,100,30,5,'%'), dial('recovery',5,25,10,5,'%')],
    population: [dial('fifth',10,500,170,10,'µg/L')]
  };
  const units = {
    charge: {electrons:'', charge:''},
    salts: {calcium:'', chloride:'', positive:'', negative:''},
    mole: {calcium:'mmol', magnesium:'mmol'},
    fraction: {calcium:'mg', remainder:'mg'},
    concentration: {volume:'L', concentration:'mmol/L', equivalents:'mEq/L'},
    binding: {percent:'%', occupied:'', vacant:''},
    release: {available:'mg', entered:'mg', left:'mg'},
    enterocyte: {exported:'', retained:'', outside:''},
    hepcidin: {active:'', capacity:''},
    transferrin: {vacant:'', saturation:'%'},
    haem: {sites:'', bound:'', free:'', spare:''},
    affinity: {loaded:'%', remaining:'%', delivered:''},
    recycling: {supply:'mg/d', change:'mg/d'},
    calcium: {free:'mmol/L', other:'mmol/L'},
    phosphate: {mass:'mg', phosphorus:'mg', oxygen:'mg'},
    apatite: {units:'', caLeft:'', pLeft:'', hydroxide:''},
    remodelling: {change:'', total:'', moved:''},
    regulation: {returned:'', lost:''},
    signal: {factor:'', rise:'µmol/L'},
    magnesium: {pairs:'', spareAtp:'', spareMg:''},
    zinc: {occupied:'', vacant:'', extra:''},
    iodine: {inFour:'', inThree:'', total:''},
    selenium: {active:'', reverse:'', released:'', total:''},
    manganese: {peroxide:'', oxygen:'', left:''},
    molybdenum: {sulfite:'', sulfate:'', electrons:''},
    electrolytes: {sodium:'', potassium:'', net:'', cost:''},
    label: {salt:'g', sodium:'mg'},
    balance: {apparent:'mg/d', real:'mg/d', fraction:'%', net:'mg/d'},
    isotope: {oral:'mg', vein:'mg', ratio:'%'},
    population: {mean:'µg/L', median:'µg/L'}
  };

  const bindingFraction = c => c/(2+c);
  const saturation = (p,half) => p**2.8/(half**2.8+p**2.8);
  const samples = fifth => [60,80,110,130,fifth].sort((a,b)=>a-b);

  const calculate = {
    charge: ({lost}) => ({electrons:26-lost,charge:lost}),
    salts: ({formula}) => ({calcium:formula,chloride:2*formula,positive:2*formula,negative:-2*formula}),
    mole: ({mass}) => ({calcium:mass/40,magnesium:mass/24.3}),
    fraction: ({mass}) => ({calcium:mass*0.4,remainder:mass*0.6}),
    concentration: ({added}) => {
      const volume=0.5+added;
      return {volume,concentration:2/volume,equivalents:4/volume};
    },
    binding: ({free}) => {
      const fraction=bindingFraction(free);
      return {percent:100*fraction,occupied:12*fraction,vacant:12*(1-fraction)};
    },

    // Keep release, uptake by a cell and export to plasma distinct.
    release: ({freed,fraction}) => {
      const available=10*freed/100, entered=available*fraction/100;
      return {available,entered,left:10-entered};
    },
    enterocyte: ({passed}) => {
      const exported=20*passed/100;
      return {exported,retained:20-exported,outside:80};
    },
    hepcidin: ({removed}) => ({active:10-removed,capacity:2*(10-removed)}),
    transferrin: ({bound}) => ({vacant:24-bound,saturation:100*bound/24}),
    haem: ({molecules,oxygen}) => {
      const sites=4*molecules, bound=Math.min(sites,oxygen);
      return {sites,bound,free:sites-bound,spare:oxygen-bound};
    },
    affinity: ({pressure,half}) => {
      const loaded=100*saturation(100,half),remaining=100*saturation(pressure,half);
      return {loaded,remaining,delivered:loaded-remaining};
    },
    recycling: ({reused,absorbed}) => ({supply:reused+absorbed,change:absorbed-1}),

    calcium: ({percent}) => {
      const free=2.4*percent/100;
      return {free,other:2.4-free};
    },
    phosphate: ({groups}) => ({mass:95*groups,phosphorus:31*groups,oxygen:64*groups}),
    apatite: ({calcium,phosphate}) => {
      const units=Math.floor(Math.min(calcium/10,phosphate/6));
      return {units,caLeft:calcium-10*units,pLeft:phosphate-6*units,hydroxide:2*units};
    },
    remodelling: ({removed,formed}) => ({
      change:formed-removed,total:1000+formed-removed,moved:formed+removed
    }),
    regulation: ({recovered}) => ({returned:recovered,lost:100-recovered}),
    signal: ({peak}) => ({factor:peak/0.1,rise:peak-0.1}),
    magnesium: ({atp,ions}) => {
      const pairs=Math.min(atp,ions);
      return {pairs,spareAtp:atp-pairs,spareMg:ions-pairs};
    },

    zinc: ({available}) => {
      const occupied=Math.min(8,available);
      return {occupied,vacant:8-occupied,extra:available-occupied};
    },
    iodine: ({four,three}) => ({inFour:4*four,inThree:3*three,total:4*four+3*three}),
    selenium: ({converted}) => ({
      active:converted,reverse:6-converted,released:6,total:3*converted+3*(6-converted)+6
    }),
    manganese: ({radicals}) => {
      const pairs=Math.floor(radicals/2);
      return {peroxide:pairs,oxygen:pairs,left:radicals%2};
    },
    molybdenum: ({oxidised}) => ({sulfite:8-oxidised,sulfate:oxidised,electrons:2*oxidised}),
    electrolytes: ({cycles}) => ({sodium:3*cycles,potassium:2*cycles,net:cycles,cost:cycles}),
    label: ({mass}) => {
      const salt=mass*0.8/100;
      return {salt,sodium:1000*salt/2.5};
    },
    // The endogenous part of the measured faecal output is already in the 800 mg.
    balance: ({endogenous,urine}) => {
      const apparent=1000-800, real=apparent+endogenous;
      return {apparent,real,fraction:100*real/1000,net:apparent-urine-50};
    },
    isotope: ({uptake,recovery}) => {
      const oral=10*(uptake/100)*(recovery/100),vein=2*recovery/100;
      return {oral,vein,ratio:100*(oral/10)/(vein/2)};
    },
    population: ({fifth}) => {
      const sorted=samples(fifth);
      return {mean:sorted.reduce((a,b)=>a+b)/sorted.length,median:sorted[2]};
    }
  };

  const initial = id => Object.fromEntries(controls[id].map(({key,value})=>[key,value]));
  function formatter(lang) {
    const number = new Intl.NumberFormat(lang,{maximumFractionDigits:3});
    return value => number.format(Math.abs(value)<1e-10 ? 0 : value).replace('-', '−');
  }
  return {controls,units,calculate,initial,formatter,bindingFraction,saturation,samples};
})();
if (typeof module !== 'undefined') module.exports = MineralModel;
