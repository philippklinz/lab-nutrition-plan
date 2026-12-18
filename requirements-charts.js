// Static examples and interactive updates use identical SVG geometry.
const RequirementsCharts = (() => {
  'use strict';
  const model = typeof module==='undefined' ? RequirementsModel : require('./requirements-model.js');
  const mint='#76f0d7', gold='#ffcf80', pale='#a0cee3', dim='#294957', purple='#bbadff';
  const repeat = (count,fn) => Array.from({length:count},(_,i)=>fn(i)).join('');
  const dot = (x,y,r=8,fill=gold) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const rect = (x,y,w,h,fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
  const path = (d,stroke=pale,width=2) => `<path d="${d}" stroke="${stroke}" stroke-width="${width}"/>`;
  const scale = (min,max) => val => 50+340*(val-min)/(max-min);
  const marker = (x,y,length=42,colour=pale) => path(`M${x} ${y-8}v${length}`,colour);
  const stack = (y,max,parts) => {
    let x=30;
    return rect(30,y,360,26,dim)+parts.map(([amount,color])=>{
      const w=360*amount/max;
      const slice=rect(x,y,w,26,color);
      x+=w;
      return slice;
    }).join('');
  };
  const bar = (y,fraction,color=mint) => stack(y,1,[[fraction,color]]);
  const two = (a,b) => bar(54,a,gold)+bar(171,b);
  const point = (x,y) => x.toFixed(2)+' '+y.toFixed(2);
  function trace(x,y,a,b) {
    return repeat(141,i=>{
      const value=a+(b-a)*i/140;
      return (i?'L':'M')+point(x(value),y(value));
    });
  }
  // With variable σ keep the area scale fixed across the curves being compared.
  function bell(mean,sd,x,peak,colour,min,max,areas=[]) {
    const y = t => 228-peak/sd*Math.exp(-0.5*((t-mean)/sd)**2);
    return areas.map(([a,b,fill])=>
      `<path d="${trace(x,y,a,b)}L${x(b)} 228H${x(a)}Z" fill="${fill}" opacity=".38"/>`
    ).join('')+path(trace(x,y,min,max),colour,3);
  }
  const distribution = threshold => {
    const x=scale(0,20);
    return bell(10,2,x,324,mint,0,20,[[0,threshold,mint],[threshold,20,gold]])+
      marker(x(threshold),55,181,gold);
  };
  function lineGraph(values,max) {
    const x=scale(0,values.length-1),y=t=>228-t*180/max;
    return path(values.map((v,i)=>(i?'L':'M')+point(x(i),y(v))).join(''),mint,3)+
      values.map((v,i)=>dot(x(i),y(v),6)).join('');
  }
  function columns(values,max,colour) {
    const step=340/values.length;
    return values.map((v,i)=>{
      const h=180*v/max;
      return rect(50+step*(i+0.15),228-h,step*0.7,h,colour(v,i));
    }).join('');
  }
  function rankedDots(values,x,limit) {
    return values.map((v,i)=>dot(x(v),50+i*18,6,v<limit?gold:mint)).join('')+
      marker(x(limit),43,193,gold);
  }
  const charts = {
    units: ({mass}) => repeat(20,i=>rect(38+35*(i%10),101+50*Math.floor(i/10),29,36,i<mass/10?mint:dim)),
    portion: ({volume}) => {
      const vessel=(x,ml,colour)=>{
        const h=ml*0.36;
        return rect(x,233-h,112,h,colour)+path(`M${x} 46V234h112V46`)+
          repeat(6,i=>path(`M${x-10} ${233-i*36}h17`,pale,1.5));
      };
      return vessel(70,volume,gold)+vessel(240,500-volume,mint);
    },
    label: ({content}) => bar(93,content/160,gold)+marker(210,93,42)+
      bar(174,0.5)+marker(210,174,42),
    absorption: ({eaten},r) => bar(54,eaten/20,pale)+stack(171,20,[[r.absorbed,mint],[r.remainder,gold]]),
    losses: ({loss},r) => bar(54,loss/50)+stack(171,50,[[loss,mint],[r.unabsorbed,gold]]),
    stores: (v,r) => lineGraph([20,r.first,r.second,r.last],25),
    balance: ({urine,other},r) => bar(41,10/13)+stack(124,13,[[urine,pale],[1,purple],[other,gold]])+
      rect(30,207,360,26,dim)+rect(210+60*Math.min(0,r.net),207,60*Math.abs(r.net),26,r.net<0?gold:mint)+
      marker(210,207),
    protein: (v,r) => two(r.ar/90,r.pri/90),
    factorial: ({growth},r) => stack(54,30,[[3,pale],[growth,mint]])+
      stack(171,30,[[3,pale],[growth,mint],[r.needed-r.retained,gold]]),
    response: ({dose},r) => path('M50 228L220 48H390',mint,3)+
      path(`M50 ${228-9*r.signal}H${50+17*dose}V228`,gold)+dot(50+17*dose,228-9*r.signal,6),
    spread: (v,r) => [r.low,r.low,r.high,r.high].map((n,i)=>{
      const x=scale(4,16)(n),y=68+i*44;
      return path(`M220 ${y}H${x}`,pale,3)+dot(x,y,8,n<10?gold:mint);
    }).join(''),
    average: ({threshold}) => columns(model.fourNeeds,16,n=>n<=threshold?mint:gold)+
      path(`M50 ${228-180*threshold/16}H390`,pale,3),
    coverage: ({sd},r) => {
      const x=scale(0,20);
      return bell(10,sd,x,175,mint,0,20,[[0,r.reference,mint],[r.reference,20,gold]])+
        marker(x(r.reference),55,181,gold);
    },
    skew: (v,r) => {
      const x=scale(0,24);
      return model.ranked.map((n,i)=>dot(x(n),50+i*18,6,n<=r.value?mint:gold)).join('')+
        marker(x(r.value),43,193,mint);
    },
    range: ({share,energy},r) => stack(54,2800,[[r.carbEnergy,mint],[energy-r.carbEnergy,pale]])+
      bar(171,share/100)+marker(192,171,42,gold)+marker(246,171,42,gold),
    energy: ({basal},r) => bar(54,basal/4500,pale)+stack(171,4500,[[basal,pale],[r.difference,mint]]),
    zinc: ({phytate}) => model.zincPRI.map(([a,b],i)=>{
      const x=50+(i+0.5)*85;
      return rect(x-30,228-a*10,26,a*10,i===phytate/300-1?mint:'#357f79')+
        rect(x+4,228-b*10,26,b*10,i===phytate/300-1?gold:'#987749');
    }).join(''),
    upper: ({natural,added}) => stack(54,750,[[natural,pale],[added,gold]])+
      bar(171,added/750,gold)+marker(150,171,42,mint),
    uncertainty: ({factor},r) => bar(54,1,pale)+bar(171,r.limit/90)+
      repeat(factor-1,i=>marker(30+360*(i+1)/factor,54,42,dim)),
    usual: ({days},r) => columns(model.record,16,(_,i)=>i<days?mint:dim)+
      path(`M50 ${228-r.average*180/16}h${85*days}`,gold,3),
    bias: (v,r) => two(12/15,r.estimate/15),
    variance: ({days}) => {
      const x=scale(1,16),y=t=>228-36*t;
      return [n=>4/Math.sqrt(n),model.combinedSD].map((fn,i)=>
        path(trace(x,n=>y(fn(n)),1,16),i?gold:mint,3)+dot(x(days),y(fn(days)),6,i?gold:mint)
      ).join('');
    },
    individual: ({amount}) => distribution(amount),
    confidence: (v,r) => {
      const x=scale(-4,4);
      return bell(0,1,x,170,mint,-4,4,[[-4,r.z,mint]])+marker(x(r.z),55,181,gold);
    },
    sources: ({product,supplement}) => stack(54,32,[[9,pale],[product-1,gold],[supplement,mint]])+
      stack(171,32,[[product-1,gold],[supplement,mint]])+marker(30+360*30/32,54,42,purple),
    population: ({gap}) => columns(model.population(gap),20,v=>v<10?gold:mint)+path('M50 138H390',pale,2),
    cutpoint: ({cut}) => rankedDots(model.sample,scale(0,20),cut),
    probability: ({low}) => model.strata(low).map((count,i)=>{
      const x=50+i*85+15,h=22.5*count,risk=model.riskAt(8+i*2)/100;
      return rect(x,228-h,55,h,mint)+rect(x,228-h*risk,55,h*risk,gold);
    }).join(''),
    adjustment: (v,r) => {
      const x=scale(0,24);
      return bell(12,r.sd,x,340,gold,0,24,[[0,10,gold]])+
        bell(12,2,x,340,mint,0,24,[[0,10,mint]])+marker(x(10),55,181);
    },
    planning: ({mean}) => {
      const x=scale(0,40);
      return bell(mean,2,x,340,mint,0,40,[[0,10,gold],[30,40,purple]])+
        marker(x(10),55,181,gold)+marker(x(30),55,181,purple);
    },
    verdict: ({other}) => [80,90,110].map((value,i)=>{
      const y=41+i*83;
      return stack(y,160,[[80,gold],[i?other:0,mint]])+marker(30+360*value/160,y,42);
    }).join('')
  };
  return {charts,repeat,dot,rect,path,marker,bar,mint,gold,pale,dim,purple};
})();
if (typeof module!=='undefined') module.exports = RequirementsCharts;
