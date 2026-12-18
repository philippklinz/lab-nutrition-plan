// Classroom examples are independent. X is fictional throughout the course.
const RequirementsModel = (() => {
  'use strict';
  const dial = (key,min,max,value,step=1,unit='') => ({key,min,max,value,step,unit});
  const intake = (key,min,max,value,step) => dial(key,min,max,value,step,'mg/d');
  const percent = (key,min,max,value,step) => dial(key,min,max,value,step,'%');
  const repeats = dial('days',1,16,4);
  const controls = {
    units: [dial('mass',0,200,80,10,'mg')],
    portion: [dial('volume',0,500,200,25,'mL')],
    label: [dial('content',0,160,80,4,'mg')],
    absorption: [dial('eaten',0,20,10,1,'mg'),percent('fraction',10,100,30,5)],
    losses: [intake('loss',1,5,3,0.5),percent('fraction',10,100,30,5)],
    stores: [dial('middle',0,8,5,1,'mg')],
    balance: [dial('urine',6,10,8,0.5,'g/d'),dial('other',0,2,1,0.25,'g/d')],
    protein: [dial('mass',50,100,60,5,'kg')],
    factorial: [intake('growth',0,1.5,0.6,0.1),percent('fraction',15,60,30,5)],
    response: [intake('dose',0,20,8,0.5)],
    spread: [intake('gap',0,5,2,0.5)],
    average: [intake('threshold',4,16,10,0.5)],
    coverage: [intake('sd',1,3,2,0.25),dial('steps',0,3,2,0.01)],
    skew: [percent('target',10,100,90,5)],
    range: [dial('energy',1600,2800,2000,100,'kcal/d'),percent('share',45,60,50,1)],
    energy: [dial('basal',1200,1800,1500,50,'kcal/d'),dial('pal',1.2,2.4,1.6,0.1)],
    zinc: [intake('phytate',300,1200,600,300)],
    upper: [intake('natural',0,400,300,25),intake('added',0,350,200,25)],
    uncertainty: [dial('factor',1,10,3)],
    usual: [dial('days',1,4,4)],
    bias: [percent('reported',50,100,75,5),dial('database',6,10,8,0.5,'mg/100 g')],
    variance: [repeats],
    individual: [intake('amount',4,16,12,0.5)],
    confidence: [intake('observed',6,14,12,0.5),repeats],
    sources: [intake('product',1,8,4,1),intake('supplement',0,16,6,1)],
    population: [intake('gap',0,6,6,1)],
    cutpoint: [intake('cut',5,19,10,1)],
    probability: [dial('low',0,8,4)],
    adjustment: [repeats],
    planning: [intake('mean',12,28,14,0.5)],
    verdict: [intake('other',0,80,20,5)]
  };
  const mg = 'mg/d', grams = 'g/d', pct = '%';
  const units = {
    units: {grams:'g',micrograms:'µg'},
    portion: {amount:'mg',left:'mg'},
    label: {share:pct},
    absorption: {absorbed:'mg',remainder:'mg'},
    losses: {needed:mg,unabsorbed:mg},
    stores: {first:'mg',second:'mg',last:'mg',change:'mg'},
    balance: {lost:grams,net:grams},
    protein: {ar:grams,pri:grams},
    factorial: {retained:mg,needed:mg},
    response: {signal:'',gain:''},
    spread: {low:mg,high:mg,sd:mg,cv:pct},
    average: {covered:pct,shortfall:pct},
    coverage: {reference:mg,covered:pct,shortfall:pct},
    skew: {rank:'',value:mg,covered:pct},
    range: {carbEnergy:'kcal/d',mass:grams},
    energy: {total:'kcal/d',difference:'kcal/d'},
    zinc: {women:mg,men:mg},
    upper: {total:mg,counted:mg,difference:mg},
    uncertainty: {limit:mg},
    usual: {sum:'mg',average:mg},
    bias: {mass:'g',estimate:'mg',error:'mg'},
    variance: {within:mg,overall:mg},
    individual: {z:'',risk:pct},
    confidence: {gap:mg,sd:mg,z:'',confidence:pct},
    sources: {total:mg,added:mg},
    population: {mean:mg,low:pct},
    cutpoint: {count:'',below:pct},
    probability: {high:'',risk:pct},
    adjustment: {sd:mg,observed:pct,usual:pct},
    planning: {low:pct,high:pct,shortfall:pct},
    verdict: {label:pct,total:mg,ar:pct,pri:pct}
  };

  // Standard normal CDF. Integrate the normal density from 0 to |z|
  // using the power series for Φ(z) - 1/2 divided by the density.
  function normal(z) {
    if (z <= -8) return 0;
    if (z >= 8) return 1;
    let term=z, sum=z;
    for (let k=3; k<301; k+=2) {
      term*=z*z/k;
      const next=sum+term;
      if (next===sum) break;
      sum=next;
    }
    return Math.max(0,Math.min(1,0.5+sum*Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)));
  }
  const distribution = (level,sd=2) => {
    const covered=100*normal((level-10)/sd);
    return {covered,shortfall:100-covered};
  };
  const fourNeeds=[8,8,12,12];
  const ranked=[6,7,8,9,10,10,11,12,15,22];
  const sample=[6,8,9,11,12,12,13,15,16,18];
  const record=[6,14,8,12];
  const zincPRI=[[7.5,9.4],[9.3,11.7],[11,14],[12.7,16.3]];
  const response = dose => Math.min(20,2*dose);
  const population = gap => [-1,-2/3,0,2/3,1].map(f=>12+gap*f);
  const strata = low => [low,4,4,8-low];
  const riskAt = value => 100*normal((10-value)/2);
  const combinedSD = days => Math.sqrt(4+16/days);
  const sum = values => values.reduce((a,b)=>a+b,0);

  const calculate = {
    units: ({mass}) => ({grams:mass/1000,micrograms:mass*1000}),
    portion: ({volume}) => ({amount:volume*0.4,left:(500-volume)*0.4}),
    label: ({content}) => ({share:100*content/80}),
    absorption: ({eaten,fraction}) => {
      const absorbed=eaten*fraction/100;
      return {absorbed,remainder:eaten-absorbed};
    },
    losses: ({loss,fraction}) => {
      const needed=loss*100/fraction;
      return {needed,unabsorbed:needed-loss};
    },
    stores: ({middle}) => {
      const first=20+2-3, second=first+middle-3, last=second+2-3;
      return {first,second,last,change:last-20};
    },
    balance: ({urine,other}) => ({lost:urine+1+other,net:10-urine-1-other}),
    protein: ({mass}) => ({ar:0.66*mass,pri:0.83*mass}),
    factorial: ({growth,fraction}) => ({retained:3+growth,needed:(3+growth)*100/fraction}),
    response: ({dose}) => ({signal:response(dose),gain:response(dose+1)-response(dose)}),
    spread: ({gap}) => ({low:10-gap,high:10+gap,sd:gap,cv:gap*10}),
    average: ({threshold}) => {
      const covered=100*fourNeeds.filter(n=>n<=threshold).length/fourNeeds.length;
      return {covered,shortfall:100-covered};
    },
    coverage: ({sd,steps}) => {
      const reference=10+steps*sd;
      return {reference,...distribution(reference,sd)};
    },
    skew: ({target}) => {
      const rank=Math.ceil(target/10),value=ranked[rank-1];
      return {rank,value,covered:10*ranked.filter(x=>x<=value).length};
    },
    range: ({energy,share}) => ({carbEnergy:energy*share/100,mass:energy*share/400}),
    energy: ({basal,pal}) => ({total:basal*pal,difference:basal*(pal-1)}),
    zinc: ({phytate}) => {
      const [women,men]=zincPRI[phytate/300-1];
      return {women,men};
    },
    upper: ({natural,added}) => ({total:natural+added,counted:added,difference:added-250}),
    uncertainty: ({factor}) => ({limit:90/factor}),
    usual: ({days}) => {
      const total=sum(record.slice(0,days));
      return {sum:total,average:total/days};
    },
    bias: ({reported,database}) => {
      const mass=150*reported/100,estimate=mass*database/100;
      return {mass,estimate,error:estimate-12};
    },
    variance: ({days}) => ({within:4/Math.sqrt(days),overall:combinedSD(days)}),
    individual: ({amount}) => ({z:(amount-10)/2,risk:riskAt(amount)}),
    confidence: ({observed,days}) => {
      const gap=observed-10,sd=combinedSD(days),z=gap/sd;
      return {gap,sd,z,confidence:100*normal(z)};
    },
    sources: ({product,supplement}) => ({total:8+product+supplement,added:product-1+supplement}),
    population: ({gap}) => {
      const group=population(gap);
      return {mean:sum(group)/5,low:20*group.filter(x=>x<10).length};
    },
    cutpoint: ({cut}) => {
      const count=sample.filter(x=>x<cut).length;
      return {count,below:10*count};
    },
    probability: ({low}) => ({
      high:8-low,risk:sum(strata(low).map((count,i)=>count*riskAt(8+i*2)))/16
    }),
    adjustment: ({days}) => {
      const sd=combinedSD(days);
      return {sd,observed:100*normal(-2/sd),usual:100*normal(-1)};
    },
    planning: ({mean}) => ({
      low:100*normal((10-mean)/2),high:100*normal((mean-30)/2),
      shortfall:100*normal((10-mean)/Math.sqrt(8))
    }),
    verdict: ({other}) => {
      const total=80+other;
      return {label:100,total,ar:100*total/90,pri:100*total/110};
    }
  };

  const initial = id => Object.fromEntries(controls[id].map(({key,value})=>[key,value]));
  function formatter(lang) {
    const number = new Intl.NumberFormat(lang,{maximumFractionDigits:3});
    return value => number.format(Math.abs(value)<0.0005 ? 0 : value).replace('-', '−');
  }
  return {controls,units,calculate,initial,formatter,normal,fourNeeds,ranked,sample,record,zincPRI,
    response,population,strata,riskAt,combinedSD};
})();
if (typeof module!=='undefined') module.exports = RequirementsModel;
