// Independent classroom models. Keep full precision until a result is displayed.
const FibreModel = (() => {
  'use strict';
  const dial = (key,min,max,value,step=1,unit='') => ({key,min,max,value,step,unit});
  const controls = {
    chains: [dial('cuts',0,11,3)],
    cellulose: [dial('strands',1,6,6)],
    pectin: [dial('ester',0,20,8)],
    starch: [dial('digested',0,40,35,1,'g')],
    matrix: [dial('removed',0,5,4,0.25,'g')],
    solution: [dial('soluble',0,6,4,1,'g'), dial('fermented',0,6,3,1,'g')],
    hydration: [dial('dry',1,8,4,1,'g'), dial('retention',0,4,3,0.5,'g/g')],
    viscosity: [dial('stress',0.5,4,2,0.5,'Pa'), dial('rate',5,25,10,5,'s⁻¹')],
    diffusion: [dial('mobility',0.25,1,1,0.25), dial('thickness',1,4,1,0.5)],
    transit: [dial('early',0,5,2)],
    arrival: [dial('marker',20,80,40,5,'E/L'), dial('residue',0,10,6,0.5,'g/L')],
    partnership: [dial('used',0,12,9)],
    competition: [dial('first',0,100,60,5), dial('share',0,100,50,5,'%')],
    abundance: [dial('other',20,180,180,10)],
    richness: [dial('draws',5,500,100,5)],
    entropy: [dial('dominant',25,100,70,3,'%')],
    distance: [dial('moved',0,60,40,2)],
    fermentation: [dial('glucose',1,6,3)],
    acids: [dial('acetate',0,8,6,1,'mmol'), dial('propionate',0,8,2,1,'mmol'), dial('butyrate',0,8,2,1,'mmol')],
    carbon: [dial('acid',0,65,50,5,'mmol')],
    gases: [dial('hydrogen',0,20,14), dial('dioxide',0,5,4)],
    acidity: [dial('ph',2.8,6.8,5.8,0.1)],
    uptake: [dial('entered',0,100,90,5), dial('used',0,100,60,5)],
    sample: [dial('mass',0.1,0.5,0.2,0.05,'kg')],
    measurement: [dial('reads',500,2500,2000,100)],
    label: [dial('mass',0,150,50,5,'g')],
    causality: [dial('active',0,100,50,5,'%')],
    apple: [dial('acid',0,70,50,5), dial('share',0,100,80,5,'%')]
  };
  const units = {
    chains: {pieces:'', intact:''},
    cellulose: {units:'', bonds:''},
    pectin: {degree:'%', free:''},
    starch: {left:'g', fraction:'%'},
    matrix: {passed:'g', yield:'%'},
    solution: {minimum:'g', maximum:'g'},
    hydration: {water:'g', wet:'g'},
    viscosity: {eta:'Pa·s', ratio:''},
    diffusion: {flux:'%'},
    transit: {late:'', mean:'h'},
    arrival: {volume:'L/d', flow:'g/d'},
    partnership: {left:'', fraction:'%'},
    competition: {available:'', second:'', rest:''},
    abundance: {total:'', percent:'%'},
    richness: {miss:'%', detect:'%'},
    entropy: {each:'%', entropy:'', effective:''},
    distance: {first:'', second:'', third:'', distance:''},
    fermentation: {lactate:'', carbon:''},
    acids: {total:'mmol', carbon:'mmol'},
    carbon: {rest:'mmol', recovered:'%'},
    gases: {methane:'', water:'', unused:'', remaining:''},
    acidity: {ratio:'', anion:'%', acid:'%'},
    uptake: {local:'', onward:'', left:''},
    sample: {concentration:'mmol/kg'},
    measurement: {fraction:'%', factor:''},
    label: {fibre:'g', energy:'kJ', calories:'kcal'},
    causality: {high:'%', low:'%'},
    apple: {rest:'', absorbed:'', remaining:'', total:''}
  };

  const detection = n => 1-0.99**n;
  const ionised = ph => 1/(1+10**(4.8-ph));
  const shannon = shares => shares.reduce((h,p)=>p>0 ? h-p*Math.log(p) : h,0);
  const brayCurtis = (a,b) => a.reduce((n,x,i)=>n+Math.abs(x-b[i]),0) /
    a.reduce((n,x,i)=>n+x+b[i],0);

  const calculate = {
    chains: ({cuts}) => ({pieces:cuts+1,intact:11-cuts}),
    cellulose: ({strands}) => ({units:12*strands,bonds:11*strands}),
    pectin: ({ester}) => ({degree:5*ester,free:20-ester}),
    starch: ({digested}) => ({left:40-digested,fraction:100*(40-digested)/40}),
    matrix: ({removed}) => ({passed:5-removed,yield:100*(5-removed)/5}),
    // Marginal totals leave a whole interval of possible intersections.
    solution: ({soluble,fermented}) => ({
      minimum:Math.max(0,soluble+fermented-6),maximum:Math.min(soluble,fermented)
    }),
    hydration: ({dry,retention}) => ({water:dry*retention,wet:dry*(1+retention)}),
    viscosity: ({stress,rate}) => ({eta:stress/rate,ratio:stress/rate/0.05}),
    diffusion: ({mobility,thickness}) => ({flux:100*mobility/thickness}),
    transit: ({early}) => ({late:5-early,mean:(12*early+24*5+48*(5-early))/10}),
    arrival: ({marker,residue}) => ({volume:100/marker,flow:100*residue/marker}),

    partnership: ({used}) => ({left:12-used,fraction:100*used/12}),
    competition: ({first,share}) => {
      const available=100-first, second=available*share/100;
      return {available,second,rest:available-second};
    },
    abundance: ({other}) => ({total:20+other,percent:100*20/(20+other)}),
    richness: ({draws}) => ({miss:100*0.99**draws,detect:100*detection(draws)}),
    entropy: ({dominant}) => {
      const each=(100-dominant)/3;
      const entropy=shannon([dominant,each,each,each].map(p=>p/100));
      return {each,entropy,effective:Math.exp(entropy)};
    },
    distance: ({moved}) => {
      const first=60-moved, second=30+moved/2, third=10+moved/2;
      return {first,second,third,distance:brayCurtis([60,30,10],[first,second,third])};
    },

    fermentation: ({glucose}) => ({lactate:2*glucose,carbon:6*glucose}),
    acids: ({acetate,propionate,butyrate}) => ({
      total:acetate+propionate+butyrate,carbon:2*acetate+3*propionate+4*butyrate
    }),
    carbon: ({acid}) => ({rest:65-acid,recovered:35+acid}),
    gases: ({hydrogen,dioxide}) => {
      const methane=Math.min(Math.floor(hydrogen/4),dioxide);
      return {methane,water:2*methane,unused:hydrogen-4*methane,remaining:dioxide-methane};
    },
    acidity: ({ph}) => ({ratio:10**(ph-4.8),anion:100*ionised(ph),acid:100*(1-ionised(ph))}),
    uptake: ({entered,used}) => {
      const local=Math.min(entered,used);
      return {local,onward:entered-local,left:100-entered};
    },

    sample: ({mass}) => ({concentration:12/mass}),
    measurement: ({reads}) => ({fraction:100*100/reads,factor:1000/reads}),
    label: ({mass}) => {
      const fibre=mass*8/100;
      return {fibre,energy:fibre*8,calories:fibre*2};
    },
    causality: ({active}) => {
      const high=active*8/80+(100-active)*6/20;
      const low=active*2/20+(100-active)*24/80;
      return {high,low};
    },
    // The host receives a subset of acid carbon. Count each atom once.
    apple: ({acid,share}) => {
      const rest=70-acid, absorbed=acid*share/100, remaining=acid-absorbed;
      return {rest,absorbed,remaining,total:rest+absorbed+remaining+10+20};
    }
  };

  const initial = id => Object.fromEntries(controls[id].map(({key,value})=>[key,value]));
  function formatter(lang) {
    const number = new Intl.NumberFormat(lang,{maximumFractionDigits:3});
    return value => number.format(Math.abs(value)<1e-10 ? 0 : value).replace('-', '−');
  }
  return {controls,units,calculate,initial,formatter,detection,ionised,shannon,brayCurtis};
})();
if (typeof module !== 'undefined') module.exports = FibreModel;
