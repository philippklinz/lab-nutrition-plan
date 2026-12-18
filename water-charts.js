// Only geometry varies at runtime. The renderer adds the translated keys and axes.
const WaterCharts = (() => {
  'use strict';
  const model = typeof module==='undefined' ? WaterModel : require('./water-model.js');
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
  // A signed balance has a shared zero. A negative value extends to the left.
  const balance = (y,fraction) => rect(30,y,360,26,dim)+
    rect(210+180*Math.min(fraction,0),y,180*Math.abs(fraction),26,fraction<0?gold:mint)+
    path(`M210 ${y-7}v40`,pale,2);
  const curve = (x,y,fn,min,max,value) => {
    const points=repeat(101,i=>{
      const t=min+(max-min)*i/100;
      return (i?'L':'M')+x(t).toFixed(2)+' '+y(fn(t)).toFixed(2);
    });
    const px=x(value),py=y(fn(value));
    return path(points,mint,3)+path(`M56 ${py}H${px}V223`,gold)+dot(px,py,6,gold);
  };
  const spots = (count,x,y,w,h,cols,colour) => {
    const rows=Math.ceil(count/cols);
    return repeat(count,i=>dot(x+(i%cols+0.5)*w/cols,y+(Math.floor(i/cols)+0.5)*h/rows,6,colour));
  };
  const tank = (x,y,w,h) => rect(x,y-h,w,h,'#175776')+path(`M${x} ${y-h}h${w}`,pale);
  const rows = (y,count,on,colour) => repeat(count,i=>
    rect(32+i*360/count,y,360/count-4,24,i<on?colour:dim));
  const charts = {
    amount: ({mass},r) => bar(54,mass/1170,pale)+stack(170,1170,[[r.sodium,gold],[r.chloride,mint]]),
    concentration: (_,r) => {
      const h=90*r.volume;
      return tank(91,236,230,h)+spots(10,91,236-h,230,h,5,gold);
    },
    particles: ({amount}) => repeat(3,j=>repeat(12,i=>{
      const x=44+i*30,y=53+83*j;
      const colour=i<amount?[gold,mint,pale][j]:dim;
      if(j===0) return dot(x,y,6,colour);
      if(j===1) return dot(x-6,y,5,colour)+dot(x+6,y,5,colour);
      return dot(x,y-7,5,colour)+dot(x-6,y+5,5,colour)+dot(x+6,y+5,5,colour);
    })),
    diffusion: ({start},r) => [start,r.left].map((n,i)=>{
      const y=43+i*117;
      return rect(30,y,176,68,dim)+rect(214,y,176,68,dim)+
        spots(n,33,y,170,68,4,gold)+spots(16-n,217,y,170,68,4,gold);
    }).join(''),
    osmosis: ({left},r) => {
      const w=36*left;
      return rect(30,53,w,178,'#16465a')+rect(30+w,53,360-w,178,'#215458')+
        spots(left,30,53,w,178,left,gold)+spots(r.right,30+w,53,360-w,178,r.right,gold)+
        path(`M${30+w} 49v186`,mint,4)+
        repeat(12,i=>path(`M210 ${53+i*15}v5`,pale));
    },
    tonicity: ({permeant},r) => {
      // Draw a spherical cell in section. Radius is proportional to the cube root of volume.
      const radius=60*Math.cbrt(r.relative/100);
      return stack(45,300,[[300-permeant,gold],[permeant,purple]])+
        dot(110,174,60,'#235766')+dot(311,174,radius,'#235766')+
        path(`M50 174h120M${311-radius} 174h${2*radius}`,mint,2)+arrow(185,174,39);
    },
    compartments: (_,r) => stack(54,54,[[r.inside,mint],[r.outside,pale]])+
      stack(170,18,[[r.plasma,gold],[r.tissue,pale]]),
    tracer: (_,r) => three(r.water/50,r.outside/50,r.inside/50),
    distribution: (_,r) => stack(54,45,[[28,mint],[14,pale]])+
      stack(170,45,[[r.cells,mint],[r.outside,pale]])+path('M254 87V101M366 87V101M254 153V164M366 153V164',gold),
    capillary: ({lymph},r) => bar(41,3/4,pale)+bar(124,lymph/4,mint)+balance(207,r.net),
    membrane: ({cycles}) => repeat(6,i=>{
      const x=60+i*60,on=i<cycles;
      return repeat(3,j=>dot(x-16+j*16,60,7,on?gold:dim))+
        arrow(x,133,51,-90,on?gold:dim)+arrow(x,157,49,90,on?mint:dim)+
        dot(x-9,228,7,on?mint:dim)+dot(x+9,228,7,on?mint:dim);
    }),
    potential: ({outside}) => curve(x=>56+x*330/16,y=>47-y*176/140,model.nernst,1,16,outside),
    intestine: ({sugar,sodium},r) => repeat(8,i=>{
      const x=56+44*i;
      return dot(x,65,11,i<sugar?gold:dim)+
        repeat(2,j=>dot(x-9+j*18,110,7,2*i+j<sodium?mint:dim))+
        (i<r.pairs?arrow(x,136,51,90)+dot(x,215,10,gold)+
          dot(x-9,239,7,mint)+dot(x+9,239,7,mint):'');
    }),

    filtration: ({gfr}) => bar(54,gfr/625,mint)+stack(170,625,[[625-gfr,pale]]),
    load: ({gfr,sodium},r) => three(gfr/150,sodium/150,r.minute/22.5),
    balance: ({back,secreted},r) => stack(54,25,[[100-back,pale],[secreted,gold]])+bar(170,r.excreted/25),
    proximal: (_,r) => stack(54,180,[[r.returned,mint],[r.left,pale]])+
      stack(170,54000,[[54000-r.osmoles,mint],[r.osmoles,pale]]),
    loop: ({salt},r) => {
      const n=salt/10;
      return rect(31,58,162,165,'#16465a')+rect(227,58,162,165,dim)+
        spots(r.left/10,31,58,162,165,5,gold)+spots(n,227,58,162,165,5,gold)+
        (n?arrow(197,134,26):'');
    },
    clearance: ({flow},r) => bar(41,flow/12,pale)+bar(124,r.osm/12,mint)+balance(207,r.free/8),
    volume: ({space},r) => two(space/16,r.concentration/170),
    aldosterone: (_,r) => rows(54,10,r.lost,gold)+rows(170,10,5,mint),
    feedback: ({urine},r) => bar(41,120/150,pale)+stack(124,150,[[urine,mint],[10,gold]])+balance(207,r.change/30),
    sweat: ({litres,concentration},r) => three(litres/2,concentration/90,r.amount/180),
    cooling: ({sweat},r) => stack(54,1000,[[r.mass,mint],[sweat*1000-r.mass,pale]])+bar(170,r.power/(2400/3.6),gold),
    losses: ({osm},r) => bar(54,osm/300,gold)+balance(170,(r.concentration-300)/8),

    day: ({drink,skin},r) => stack(41,3.5,[[drink,mint],[0.7,gold],[0.3,pale]])+
      stack(124,3.5,[[1.5,mint],[skin,gold],[0.4,pale],[0.1,purple]])+balance(207,r.change/2),
    turnover: ({days}) => curve(x=>56+330*x/36,y=>223-176*y,model.remaining,0,36,days),
    samples: ({water}) => tank(91,236,230,60*water)+spots(12,91,236-60*water,230,60*water,4,gold),
    scale: (_,r) => two(r.difference/1.3,r.sweat/1.3),
    label: (_,r) => two(r.sodium/300,r.equivalent/300),
    walk: ({absorbed}) => curve(x=>56+330*x,y=>223-176*(y-298)/8,x=>model.calculate.walk({absorbed:x}).osm,0,1,absorbed)
  };
  return {charts,repeat,dot,rect,path,arrow,bar,mint,gold,pale,dim,purple};
})();
if (typeof module!=='undefined') module.exports = WaterCharts;
