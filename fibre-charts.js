// Only geometry varies at runtime. The renderer adds the translated keys and axes.
const FibreCharts = (() => {
  'use strict';
  const model = typeof module==='undefined' ? FibreModel : require('./fibre-model.js');
  const mint='#76f0d7', gold='#ffcf80', pale='#a0cee3', dim='#294957', purple='#bbadff';
  const repeat = (count,fn) => Array.from({length:count},(_,i)=>fn(i)).join('');
  const dot = (x,y,r=8,fill=gold) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const rect = (x,y,w,h,fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
  const path = (d,stroke=pale,width=2) => `<path d="${d}" stroke="${stroke}" stroke-width="${width}"/>`;
  const arrow = (x,y,length,angle=0,color=mint) =>
    `<g transform="translate(${x} ${y}) rotate(${angle})">${path(`M0 0h${length}m-9 -7 9 7 -9 7`,color,3)}</g>`;
  const bar = (y,fraction,color=mint) => rect(30,y,360,26,dim)+rect(30,y,360*fraction,26,color);
  const stack = (y,max,parts) => {
    let x=30;
    return rect(30,y,360,26,dim)+parts.map(([amount,color])=>{
      const w=360*amount/max;
      const slice=rect(x,y,w,26,color);
      x+=w;
      return slice;
    }).join('');
  };
  const two = (a,b) => bar(54,a,gold)+bar(170,b);
  const three = (a,b,c) => bar(41,a,pale)+bar(124,b,gold)+bar(207,c);
  const track = (x,y,colour) => path(`M${x} 223V${y}H56`,colour)+dot(x,y,6,colour);
  // Both plots show a fraction from zero to one on the same vertical scale.
  const graph = (fn,max,value,min=0) => {
    const x=t=>56+330*(t-min)/(max-min), y=t=>223-176*fn(t);
    const curve=repeat(101,i=>(i?'L':'M')+x(min+(max-min)*i/100).toFixed(2)+' '+y(min+(max-min)*i/100).toFixed(2));
    return path(curve,mint,3)+track(x(value),y(value),gold);
  };
  const chain=(x,y,n,pitch,colour=mint,r=8)=>
    path(`M${x} ${y}h${(n-1)*pitch}`,colour,3)+repeat(n,i=>dot(x+pitch*i,y,r,colour));
  const population = (y,counts) => stack(y,100,counts.map((n,i)=>[n,[mint,gold,purple,pale][i]]));
  const charts = {
    chains({cuts}) {
      // Spread cuts through the chain so the fragments remain countable.
      const order=[5,2,8,0,10,3,7,1,4,6,9];
      return chain(34,70,12,32,gold,10)+repeat(12,i=>{
        const x=34+i*32;
        const cut=order.indexOf(i)<cuts;
        return dot(x,189,10,gold)+(i===11?'':cut
          ? path(`M${x+19} 174l-6 30`,mint,2)
          : path(`M${x} 189h32`,gold,3));
      });
    },
    cellulose:({strands})=>repeat(6,i=>chain(34,62+i*34,12,32,i<strands?mint:dim,9)),
    pectin:({ester})=>repeat(20,i=>{
      const x=48+36*(i%10),y=121+103*Math.floor(i/10);
      return (i%10===9?'':path(`M${x} ${y}h36`,pale,3))+
        path(`M${x} ${y}v-37`,pale)+dot(x,y,11,pale)+dot(x,y-37,9,i<ester?gold:mint);
    }),
    starch:({digested})=>repeat(40,i=>
      dot(48+i%10*36,73+49*Math.floor(i/10),13,i<digested?gold:mint)),
    matrix:({removed},r)=>two(removed/5,r.passed/5),
    solution({soluble,fermented}) {
      // Both rows use the same amounts. Slide the second set from right to left.
      return repeat(2,i=>{
        const y=49+117*i;
        const start=i?0:6-fermented;
        return repeat(6,j=>{
          const x=35+j*59;
          return rect(x,y,54,24,j<soluble?gold:dim)+
            rect(x,y+27,54,24,j>=start&&j<start+fermented?mint:dim)+
            (j<soluble&&j>=start&&j<start+fermented?dot(x+27,y+25,6,purple):'');
        });
      });
    },
    hydration:({dry},r)=>repeat(8,i=>{
      const x=53+i*45;
      return rect(x-15,202,30,27,i<dry?gold:dim)+
        (i<dry?rect(x-15,199-36*r.water/dry,30,36*r.water/dry,pale):'');
    }),
    viscosity:(_,r)=>two(0.05/0.8,r.eta/0.8),
    diffusion:({thickness},r)=>{
      const end=74+64*thickness;
      return rect(74,54,end-74,142,dim)+path(`M74 54V196M${end} 54V196`)+
        path(`M32 65H74L${end} 185H388`,gold,4)+bar(212,r.flux/100);
    },
    transit:({early},r)=>[early,5,r.late].map((n,j)=>
      repeat(5,i=>dot(66+i*72,54+83*j,13,i<n?[pale,gold,mint][j]:dim))).join(''),
    arrival:(_,r)=>two(r.volume/5,r.flow/50),

    partnership:({used})=>chain(34,70,12,32,dim,1)+repeat(12,i=>
      dot(34+i*32,70,11,gold)+dot(34+i*32,186,11,i<used?mint:gold)),
    competition:({first},r)=>three(first/100,r.second/100,r.rest/100),
    abundance:({other},r)=>stack(54,200,[[20,mint],[other,gold]])+
      stack(170,r.total,[[20,mint],[other,gold]]),
    richness:({draws})=>graph(model.detection,500,draws),
    entropy:({dominant},r)=>population(54,[dominant,r.each,r.each,r.each])+bar(170,r.effective/4),
    distance:(_,r)=>population(54,[60,30,10])+population(170,[r.first,r.second,r.third]),
    fermentation:({glucose})=>repeat(glucose,i=>{
      const row=Math.floor(i/3),x=37+(i%3)*126;
      return chain(x,54+row*38,6,18,gold,7)+
        chain(x,174+row*38,3,18,mint,7)+chain(x+60,174+row*38,3,18,mint,7);
    }),
    acids:({acetate,propionate,butyrate})=>[acetate,propionate,butyrate].map((n,j)=>
      repeat(8,i=>chain(38+i*46,55+83*j,2+j,10,i<n?[pale,gold,mint][j]:dim,4))).join(''),
    carbon:({acid},r)=>bar(54,1,pale)+population(170,[acid,15,20,r.rest]),
    gases:({hydrogen,dioxide},r)=>repeat(5,i=>{
      const x=65+i*72;
      return repeat(4,j=>dot(x-24+j*16,51,7,4*i+j<hydrogen?gold:dim))+
        dot(x,135,13,i<dioxide?pale:dim)+dot(x,220,13,i<r.methane?mint:dim);
    }),
    acidity:({ph})=>graph(model.ionised,6.8,ph,2.8),
    uptake:(_,r)=>three(r.local/100,r.onward/100,r.left/100),

    sample:({mass})=>{
      const height=360*mass;
      return rect(94,235-height,232,height,dim)+repeat(12,i=>
        dot(123+(i%4)*58,235-height*(0.5+Math.floor(i/4))/3,5,gold));
    },
    measurement:(_,r)=>two(0.5,r.fraction/20),
    label:(_,r)=>three(r.fibre/12,r.energy/96,r.calories/24),
    causality:(_,r)=>bar(54,14/30,mint)+bar(89,26/30,gold)+bar(171,r.high/30,mint)+bar(206,r.low/30,gold),
    apple({acid},r) {
      // Same scale and same left edge. Only the acid segment is subdivided below.
      const end=30+acid*3.6;
      return population(54,[acid,10,20,r.rest])+path(`M30 83V119M${end} 83V119`,mint,1)+
        stack(174,100,[[r.absorbed,mint],[r.remaining,'#408b87']]);
    }
  };
  return {charts,repeat,dot,rect,path,arrow,bar,chain,mint,gold,pale,dim,purple};
})();
if (typeof module!=='undefined') module.exports = FibreCharts;
