// Static and live diagrams use the same SVG coordinates. All words live in locales/.
const VitaminCharts = (() => {
  'use strict';
  const model = typeof module==='undefined' ? VitaminModel : require('./vitamins-model.js');
  const mint='#76f0d7', gold='#ffcf80', pale='#a0cee3', dim='#294957', purple='#bbadff';
  const repeat = (count,fn) => Array.from({length:count},(_,i)=>fn(i)).join('');
  const dot = (x,y,r=8,fill=gold) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const rect = (x,y,w,h,fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
  const path = (d,stroke=pale,width=2) => `<path d="${d}" stroke="${stroke}" stroke-width="${width}"/>`;
  const arrow = (x,y,length,angle=0,color=mint,width=3) =>
    `<g transform="translate(${x} ${y}) rotate(${angle})">${path(`M0 0h${length}m-8 -6 8 6 -8 6`,color,width)}</g>`;
  const bar = (y,fraction,color=mint) => rect(30,y,360,22,dim)+rect(30,y,360*fraction,22,color);
  const stack = (y,max,parts) => {
    let x=30;
    return rect(30,y,360,22,dim)+parts.map(([amount,color])=>{
      const w=360*amount/max;
      const slice=rect(x,y,w,22,color);
      x+=w;
      return slice;
    }).join('');
  };
  const strip = (y,count,on,color=mint) =>
    repeat(count,i=>rect(32+i*360/count,y,360/count-4,24,i<on?color:dim));
  const trace = (points,x,y) => repeat(points+1,i=>
    (i===0?'M':'L')+x(i).toFixed(2)+' '+y(i).toFixed(2));
  function curve(max,value,fn,scale) {
    const x=t=>54+332*t/max, y=t=>218-scale*fn(t);
    return path(trace(100,i=>x(max*i/100),i=>y(max*i/100)),mint,3)+
      path(`M${x(value)} 218V${y(value)}H54`,gold)+dot(x(value),y(value),7);
  }
  // One three-carbon unit per row on the left. Carbon is conserved on the right.
  const carbonRow = (y,added) => {
    const chain = (x,count,color) => path(`M${x} ${y}h${(count-1)*23}`,color,4)+
      repeat(count,i=>dot(x+23*i,y,8,color));
    return chain(62,3,gold)+arrow(185,y,47)+chain(277,added?3:2,gold)+
      (added ? dot(152,y,8,purple)+path(`M331 ${y}h15`,purple,3)+dot(346,y,8,purple)
        : dot(355,y,8,pale));
  };
  const charts = {
    units({grams}) {
      return repeat(25,i=>{
        const x=52+(i%5)*79,y=59+Math.floor(i/5)*39;
        return rect(x-24,y-12,48,24,i<grams/10?gold:dim);
      });
    },
    partition(v,r) {
      // Equal volumes. Bar lengths represent solute masses, never liquid levels.
      const fill=(y,amount,color)=>repeat(10,i=>
        rect(41+34*i,y,29,25,dim)+rect(41+34*i,y,29*Math.min(1,Math.max(0,amount/10-i)),25,color));
      return fill(61,r.oil,gold)+fill(171,r.water,mint);
    },
    enzymes(v,r) {
      return repeat(12,i=>{
        const x=62+(i%4)*98,y=70+Math.floor(i/4)*51;
        return path(`M${x-28} ${y-12}h11v18h34v-18h11`,pale,8)+
          (i<r.bound ? rect(x-10,y-19,20,20,gold):'');
      })+repeat(r.left,i=>rect(142+i*39,248,20,20,gold));
    },
    carriers({rounds}) {
      return repeat(4,i=>{
        const y=70+i*43;
        return dot(45,y,12,pale)+path(`M66 ${y}H351`,dim,2)+dot(376,y,12,pale)+
          repeat(6,j=>dot(87+48*j,y,7,j<rounds?gold:dim)+dot(102+48*j,y,7,j<rounds?gold:dim));
      });
    },
    release({freed},r) {
      return bar(43,1,pale)+bar(123,freed/100,gold)+bar(203,r.entered/100);
    },
    micelles({packed},r) {
      return bar(43,1,pale)+bar(123,packed/80,gold)+bar(203,r.entered/80);
    },
    saturation: ({concentration})=>curve(18,concentration,model.uptake,164/12),
    ileum({load},r) {
      return bar(43,load/20,pale)+bar(123,r.specific/2,gold)+bar(203,r.other/0.2);
    },
    pools({blood,volume},r) {
      const height=volume*32;
      return rect(38,220-height,112,height,'#284e67')+
        repeat(blood/5,i=>dot(51+21*(i%5),216-(Math.floor(i/5)+0.5)*(height-8)/4,Math.min(4,(height-8)/10),gold))+
        repeat(r.tissue/5,i=>dot(241+32*(i%5),83+38*Math.floor(i/5),9,gold));
    },
    balance({input},r) {
      return bar(43,input/15,mint)+stack(123,15,[[10-r.recycled,gold],[5,purple]])+
        rect(Math.min(210,210+12*r.change),203,Math.abs(12*r.change),22,r.change>=0?mint:gold)+path('M210 197V231');
    },
    turnover: ({time,half})=>curve(16,time,t=>model.remainingLabel(t,half),164/80),
    thiamin: ({molecules})=>repeat(molecules,i=>carbonRow(53+34*i,false)),
    niacin({regenerated},r) {
      return strip(43,6,6,pale)+strip(123,6,regenerated,gold)+strip(203,6,r.glucose);
    },
    pyridoxine({donors,acceptors},r) {
      return repeat(8,i=>{
        const x=42+i*48;
        return rect(x-16,56,32,28,i<donors?pale:dim)+rect(x-16,177,32,28,i<acceptors?mint:dim)+
          (i<donors ? dot(x,70,8,gold) : '')+
          (i<r.converted ? arrow(x,101,58,90,gold)+dot(x,191,8,gold):'');
      });
    },
    biotin: (v,r)=>repeat(6,i=>{
      const y=53+34*i;
      if(i<r.converted) return carbonRow(y,true);
      return path(`M62 ${y}h46`,dim,4)+repeat(3,j=>dot(62+j*23,y,8,dim));
    }),
    folate({bases,donors},r) {
      return repeat(10,i=>{
        const x=48+36*i;
        return rect(x-12,46,24,31,i<bases?pale:dim)+
          dot(x,125,10,i<donors?gold:dim)+
          (i<r.product?rect(x-12,208,24,31,mint)+dot(x,208,9,gold):'');
      });
    },
    calciferol({amount},r) {
      return bar(55,amount/25,gold)+bar(166,r.iu/1000,mint);
    },
    quinone({proteins}) {
      return repeat(proteins,i=>{
        const y=62+51*i;
        return path(`M46 ${y}H374`,pale,5)+repeat(5,j=>{
          const x=82+64*j;
          return dot(x,y,10,mint)+path(`M${x} ${y-8}v-12`,gold)+dot(x,y-21,6,gold);
        });
      });
    },
    reserves(v,r) {
      const line=(t,color,shape)=>{
        const x=54+332*t/60;
        return path(`M54 54L${x} 152.4V218`,color,3)+
          (shape==='square'?rect(x-10,142.4,20,20,color):dot(x,152.4,6,color));
      };
      return line(r.timeA,gold,'square')+line(r.timeB,mint,'circle');
    },
    retention({cooked,density},r) {
      return bar(43,cooked/200,pale)+bar(123,density/80,gold)+bar(203,r.after/100,mint);
    },
    label({volume},r) {
      return rect(72,218-volume*0.32,93,volume*0.32,'#267479')+
        rect(265,218-r.reference,82,r.reference,gold)+path('M249 118H368',mint,3);
    },
    equivalents({retinol},r) {
      return stack(96,700,[[retinol,pale],[r.fromBeta,gold],[r.fromAlpha,mint]])+
        repeat(8,i=>path(`M${30+i*360/7} 132v12`,pale,2));
    },
    reference({amount}) {
      const x=v=>54+332*(v-30)/40;
      const y=v=>218-400*model.normalDensity((v-50)/5);
      const points=end=>trace(96,i=>x(30+(end-30)*i/96),i=>y(30+(end-30)*i/96));
      return `<path d="${points(amount)}L${x(amount)} 218H54Z" fill="#28736f"/>`+
        path(points(70),mint,3)+path(`M${x(amount)} 218V${y(amount)}`,gold,3)+dot(x(amount),y(amount),6);
    },
    biomarkers(v,r) {
      const pos=r.truePos+r.falsePos;
      return stack(48,1000,[[r.truePos,mint],[r.falseNeg,purple],[r.falsePos,gold],[r.trueNeg,dim]])+
        stack(154,pos,[[r.truePos,mint],[r.falsePos,gold]]);
    },
    limits({first,second}) {
      return stack(103,24,[[2,pale],[first,gold],[second,mint]])+path('M210 68V152','#fcf5e8',3);
    }
  };
  return {charts,repeat,dot,rect,path,arrow,mint,gold,pale,dim,purple};
})();
if (typeof module !== 'undefined') module.exports = VitaminCharts;
