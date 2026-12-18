// Only geometry varies at runtime. The renderer adds the translated keys and axes.
const MineralCharts = (() => {
  'use strict';
  const model = typeof module==='undefined' ? MineralModel : require('./minerals-model.js');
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
  const strip = (y,count,on,color=mint) => repeat(count,i=>
    rect(32+i*360/count,y,360/count-4,24,i<on?color:dim));
  const two = (a,b) => bar(54,a,gold)+bar(170,b);
  const three = (a,b,c) => bar(41,a,pale)+bar(124,b,gold)+bar(207,c);
  const track = (x,y,colour) => path(`M${x} 223V${y}H56`,colour)+dot(x,y,6,colour);
  // Both plots show a fraction from zero to one on the same vertical scale.
  const graph = (fn,max,value) => {
    const x=t=>56+330*t/max, y=t=>223-176*fn(t);
    const curve=repeat(101,i=>(i?'L':'M')+x(max*i/100).toFixed(2)+' '+y(max*i/100).toFixed(2));
    return path(curve,mint,3)+track(x(value),y(value),gold);
  };
  const ion = (x,y,colour,positive) => dot(x,y,12,colour)+
    (colour===dim?'':path(`M${x-5} ${y}h10${positive?'m-5 -5v10':''}`,'#0e2028',2));
  const iodineRow = (y,total,count) => repeat(5,i=>{
    const x=34+i*74;
    return rect(x,y,56,41,i<total?'#335565':'#1c3440')+
      repeat(count,j=>dot(x+16+24*(j%2),y+11+19*Math.floor(j/2),7,i<total?gold:dim));
  });

  const charts = {
    charge({lost},r) {
      // Counting arrays, not electron orbitals.
      const particles=(y,n,colour)=>repeat(26,i=>dot(42+28*(i%13),y+25*Math.floor(i/13),9,i<n?colour:dim));
      return particles(56,26,gold)+particles(172,r.electrons,mint);
    },
    salts({formula}) {
      return repeat(6,i=>{
        const x=60+i*60;
        return dot(x,65,17,i<formula?gold:dim)+
          repeat(2,j=>ion(x-14+28*j,181,i<formula?mint:dim,false))+
          (i<formula?path(`M${x-9} 65h6m-3 -3v6m9 -3h6m-3 -3v6`,'#0e2028',2):'');
      });
    },
    mole: (v,r) => two(r.calcium/20,r.magnesium/20),
    fraction: ({mass},r) => bar(54,mass/1000,pale)+stack(170,1000,[[r.calcium,mint],[r.remainder,gold]]),
    concentration(v,r) {
      const height=r.volume*88;
      return rect(116,233-height,188,height,'#26536a')+
        repeat(8,i=>dot(141+46*(i%4),233-height*(i<4?0.25:0.75),7));
    },
    binding: ({free}) => graph(model.bindingFraction,10,free),

    release: (v,r) => three(1,r.available/10,r.entered/10),
    enterocyte: (v,r) => stack(64,100,[[80,dim],[r.retained,gold],[r.exported,mint]])+
      stack(181,20,[[r.retained,gold],[r.exported,mint]]),
    hepcidin(v,r) {
      return path('M28 117H392M28 150H392',dim,12)+repeat(10,i=>{
        const x=48+36*i;
        return rect(x-12,96,24,76,i<r.active?pale:dim)+
          (i<r.active?arrow(x,71,126,90,'#70f6cf')+dot(x,81,7)+dot(x,182,7):'');
      });
    },
    transferrin({bound}) {
      return repeat(12,i=>{
        const x=67+95*(i%4), y=68+69*Math.floor(i/4);
        return path(`M${x-25} ${y}q25 22 50 0`,pale,10)+
          repeat(2,j=>dot(x+42*j-21,y-11,13,pale)+dot(x+42*j-21,y-11,8,2*i+j<bound?gold:dim));
      });
    },
    haem({molecules},r) {
      return repeat(6,i=>{
        const x=83+127*(i%3),y=88+109*Math.floor(i/3);
        return repeat(4,j=>{
          const cx=x+(j%2?21:-21), cy=y+(j>1?21:-21);
          return dot(cx,cy,20,i<molecules?'#34657a':dim)+
            (i<molecules?dot(cx,cy,11,'#64513c')+dot(cx,cy,7,gold):'')+
            (i*4+j<r.bound?dot(cx-5,cy-12,5,mint)+dot(cx+5,cy-12,5,mint):'');
        });
      });
    },
    affinity({pressure,half}) {
      const fn=p=>model.saturation(p,half);
      return path(`M${56+3.3*half} 223V135H56`,purple)+
        dot(386,223-176*fn(100),8,pale)+graph(fn,100,pressure);
    },
    recycling({reused,absorbed},r) {
      return stack(54,28,[[reused,gold],[absorbed,mint]])+
        rect(30,170,360,26,dim)+rect(210+Math.min(0,r.change)*90,170,90*Math.abs(r.change),26,r.change<0?gold:mint)+
        path('M210 159V207',pale,3);
    },

    calcium: (v,r) => bar(54,1,pale)+stack(170,2.4,[[r.free,mint],[r.other,gold]]),
    phosphate: ({groups},r) => strip(54,8,groups,pale)+stack(170,760,[[r.phosphorus,gold],[r.oxygen,mint]]),
    apatite({calcium,phosphate},r) {
      const row=(y,n,per,colour)=>repeat(per*5,i=>{
        const x=32+Math.floor(i/per)*73+(i%per)*(61/(per-1));
        return dot(x,y,per===10?3:5,i<n?colour:dim);
      });
      return row(52,calcium,10,gold)+row(135,phosphate,6,mint)+strip(207,5,r.units,purple);
    },
    remodelling: ({removed,formed}) => two(removed/20,formed/20),
    regulation: (v,r) => stack(54,100,[[r.returned,mint],[r.lost,gold]])+bar(170,r.lost/10,gold),
    signal: ({peak}) => two(0.1/2,peak/2),
    magnesium({atp,ions},r) {
      return repeat(10,i=>{
        const x=48+36*i;
        return rect(x-14,49,28,25,i<atp?pale:dim)+dot(x,136,11,i<ions?gold:dim)+
          (i<r.pairs?rect(x-14,208,28,25,mint)+dot(x,210,10,gold):'');
      });
    },

    zinc(v,r) {
      return repeat(8,i=>{
        const x=73+(i%4)*91,y=70+65*Math.floor(i/4);
        return path(`M${x-20} ${y-10}l10 23h20l10 -23`,pale,7)+(i<r.occupied?dot(x,y,9):'');
      })+repeat(r.extra,i=>dot(156+i*36,248,9));
    },
    iodine: ({four,three}) => iodineRow(50,four,4)+iodineRow(166,three,3),
    selenium({converted}) {
      return repeat(6,i=>{
        const x=60+60*i;
        // Two columns per molecule represent the inner and outer rings.
        const active=i<converted;
        const pair=(y,skip)=>repeat(4,j=>j===skip?'':dot(x-12+24*(j%2),y+22*Math.floor(j/2),8));
        return pair(45,-1)+arrow(x,83,29,90,active?mint:purple)+
          pair(136,active?3:2)+dot(x,223,8,pale);
      });
    },
    manganese({radicals},r) {
      return repeat(8,i=>{
        const x=53+45*i;
        return dot(x-10,57,8,i*2<radicals?gold:dim)+dot(x+10,57,8,i*2+1<radicals?gold:dim)+
          dot(x,140,11,i<r.peroxide?mint:dim)+dot(x,223,11,i<r.oxygen?pale:dim);
      });
    },
    molybdenum({oxidised}) {
      return repeat(8,i=>{
        const x=53+45*i;
        return rect(x-13,44,26,26,i<oxidised?dim:gold)+rect(x-13,127,26,26,i<oxidised?mint:dim)+
          repeat(2,j=>dot(x-10+20*j,223,8,i<oxidised?pale:dim));
      });
    },
    electrolytes({cycles}) {
      return repeat(6,i=>{
        const x=60+60*i;
        return repeat(3,j=>ion(x,52+28*j,i<cycles?gold:dim,true))+
          repeat(2,j=>ion(x,192+28*j,i<cycles?mint:dim,true));
      });
    },
    label: ({mass},r) => three(mass/500,r.salt/4,r.sodium/1600),
    balance: ({endogenous},r) => stack(41,1000,[[800-endogenous,dim],[endogenous,gold]])+
      stack(124,1000,[[r.apparent,pale],[endogenous,mint]])+
      rect(30,207,360,26,dim)+rect(210+Math.min(0,r.net),207,Math.abs(r.net),26,r.net<0?gold:mint)+
      path('M210 198V242',pale,3),
    isotope: (v,r) => two(r.oral/10/0.25,r.vein/2/0.25),
    population({fifth},r) {
      const x=v=>45+330*v/500;
      return model.samples(fifth).map((v,i)=>path(`M45 ${53+30*i}H375`,dim,2)+
        dot(x(v),53+30*i,9,i===2?mint:pale)).join('')+
        path(`M${x(r.mean)} 35V191`,gold,3);
    }
  };
  return {charts,repeat,dot,rect,path,arrow,bar,mint,gold,pale,dim,purple};
})();
if (typeof module !== 'undefined') module.exports = MineralCharts;
