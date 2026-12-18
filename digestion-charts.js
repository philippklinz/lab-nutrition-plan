// Digestion diagrams · numeric geometry only. Fixed labels are localised at build time.
const DigestionCharts = (() => {
  'use strict';
  const model = typeof module==='undefined' ? DigestionModel : require('./digestion-model.js');
  const mint='#76f0d7', gold='#ffcf80', pale='#a0cee3', dim='#294957', purple='#bbadff';
  const repeat = (count,fn) => Array.from({length:count},(_,i)=>fn(i)).join('');
  const dot = (x,y,r=8,fill=gold) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const rect = (x,y,w,h,fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
  const path = (d,stroke=pale,width=2) => `<path d="${d}" stroke="${stroke}" stroke-width="${width}"/>`;
  const arrow = (x,y,length,angle=0,color=mint,width=3) =>
    `<g transform="translate(${x} ${y}) rotate(${angle})">${path(`M0 0h${length}m-8 -6 8 6 -8 6`,color,width)}</g>`;
  const hex = (x,y,r=12,color=gold) =>
    `<path transform="translate(${x} ${y}) scale(${r/12})" d="M-12 0l6 -10.39h12l6 10.39 -6 10.39h-12Z" fill="${color}" stroke="#fff1ce" stroke-width="1"/>`;
  const strip = (y,count,on,color,rest=dim) => {
    const w=360/count;
    return repeat(count,i=>rect(31+i*w,y,w-2,19,i<on?color:rest));
  };
  function linePlot(max,xValue,fn,scale) {
    const x = t=>54+332*t/max, y = t=>218-scale*fn(t);
    const points=repeat(101,i=>{
      const t=max*i/100;
      return (i===0?'M':'L')+x(t).toFixed(2)+' '+y(t).toFixed(2);
    });
    return path(points,mint,3)+path(`M${x(xValue)} 218V${y(xValue)}`,gold)+dot(x(xValue),y(xValue),7);
  }
  function cube(x,y,s) {
    // Orthographic projection with the verticals kept upright.
    const a=0.8660254*s, b=s/2;
    return `<g transform="translate(${x} ${y})" stroke="#0e2028" stroke-width="1.25">
      <path d="M0 0L${a} ${b} 0 ${s} ${ -a} ${b}Z" fill="${gold}"/>
      <path d="M0 ${s}L${ -a} ${b}v${s}L0 ${2*s}Z" fill="#c9813d"/>
      <path d="M0 ${s}L${a} ${b}v${s}L0 ${2*s}Z" fill="#975427"/>
    </g>`;
  }
  function chain(id,cuts) {
    const sugar=id==='saliva',length=sugar?12:10;
    const split=model.breaks[id].slice(0,cuts);
    const dx=sugar?30:36,position=i=>210+(i-(length-1)/2)*dx;
    const piece=(x,y)=>sugar?hex(x,y,11):dot(x,y,11,mint);
    return repeat(length,i=>{
      const x=position(i),cut=split.includes(i+1);
      const group=split.filter(k=>k<=i).length;
      const h=group%2===0 ? 191:229;
      const bond=y=>i===length-1?'':path(`M${x} ${y}h${dx}`,pale,4);
      const mark=cut ? path(`M${x+dx/2+4} 38l-8 44`,purple,3):'';
      return bond(60)+piece(x,60)+mark+(cut?'':bond(h))+piece(x,h);
    });
  }
  const charts = {
    chewing({n}) {
      const pitch=109/n, side=pitch*0.78;
      const slices=repeat(n,z=>repeat(n,x=>repeat(n,y=>
        cube(305+(x-y)*pitch*0.8660254,146-(n-1)*pitch-side+((x+y)/2+z)*pitch,side))));
      return cube(96,61,85)+arrow(183,146,24)+slices;
    },
    saliva: ({cuts})=>chain('saliva',cuts),
    waves(v,r) {
      const x=40+17*r.distance;
      const side=sign=>repeat(101,i=>{
        const u=40+3.4*i;
        const radius=50-39*Math.exp(-(((u-x)/25)**2));
        return (i===0?'M':'L')+u.toFixed(1)+' '+(131+sign*radius).toFixed(1);
      });
      return path(side(1),mint,9)+path(side(-1),mint,9)+
        path(`M${x} 56V210`,gold)+dot(x,131,5);
    },
    acidity({ph}) {
      // Equal spacing on the pH scale corresponds to powers of ten.
      const x=40+(ph-1)*68;
      return path(`M${x} 59V117`,gold,3)+dot(x,100,10)+
        (ph===4?'':arrow(244,181,Math.abs(ph-4)*68,ph<4?180:0,gold));
    },
    emptying: ({minutes})=>linePlot(120,minutes,model.retention,1.64),
    neutral({base},r) {
      return repeat(10,i=>{
        const x=48+36*i;
        return (i<6?dot(x,56,11,i<r.reacted?gold:purple):'')+
          (i<base?dot(x,146,11,i<r.reacted?mint:pale):'')+
          (i<r.reacted?path(`M${x} 71v15m0 35v10`,gold)+dot(x,239,10,mint):'');
      });
    },
    hydrolysis({converted}) {
      return repeat(10,i=>{
        const x=48+36*i,split=i<converted;
        const maltose=y=>path(`M${x} ${y-12}v24`,gold,4)+hex(x,y-12,9)+hex(x,y+12,9);
        return maltose(61)+(split?arrow(x,96,55,90,mint,2)+hex(x,180,10,mint)+hex(x,216,10,mint):maltose(198));
      });
    },
    peptides: ({cuts})=>chain('peptides',cuts),
    emulsion({halvings},r) {
      const n=[1,4,8][halvings],rows=r.droplets/n;
      const unit=176/Math.max(n,rows);
      return repeat(r.droplets,i=>{
        const x=210+unit*(i%n-(n-1)/2),y=140+unit*(Math.floor(i/n)-(rows-1)/2);
        // Keep a common radius scale in all three views.
        const radius=r.radius*0.47;
        return dot(x,y,radius,gold)+dot(x-radius*.26,y-radius*.29,radius*.32,'#fff0c2');
      });
    },
    lipolysis({split}) {
      return repeat(6,i=>{
        const x=43+56*(i%3),y=62+82*Math.floor(i/3);
        const intact=path(`M${x} ${y-17}v34`,mint,8)+
          repeat(3,j=>path(`M${x+6} ${y-16+j*16}l9 -4 9 4 9 -4`,gold,4));
        const left=245+56*(i%3);
        const product=path(`M${left} ${y-17}v34`,mint,8)+
          repeat(3,j=>path(`M${left+(j===1?6:15)} ${y-23+j*23}l9 -4 9 4 9 -4`,gold,4));
        return i<split ? product : intact;
      });
    },
    area({count,height}) {
      const base=rect(21,217,378,18,dim)+path('M21 217H399',mint,2);
      const top=217-height*106;
      return base+repeat(count,i=>{
        const x=31+23*i;
        return rect(x,top,10.6,217-top,'#2c817b')+
          path(`M${x} 217V${top}h10.6V217`,mint,2);
      });
    },
    diffusion({left},r) {
      const field=(n,x)=>repeat(n,i=>dot(x+31*(i%4),72+37*Math.floor(i/4),8));
      return field(left,53)+field(3,272)+
        (r.net===0 ? path('M183 218h54M183 231h54',mint,4):
          arrow(r.net>0?142:278,224,136,r.net>0?0:180,mint,2+Math.abs(r.difference)));
    },
    sodium({glucose},r) {
      return strip(42,24,glucose,gold)+strip(122,24,r.imported,mint)+strip(202,24,r.cost,purple);
    },
    sugars: ({concentration})=>linePlot(18,concentration,model.uptake,164/12),
    nitrogen({triples}) {
      return repeat(12,i=>{
        const x=40+31*i;
        const bond=i<3*triples&&i%3!==2;
        return (bond?path(`M${x} 68h31`,mint,5):'')+dot(x,68,10,i<3*triples?mint:gold)+dot(x,213,10);
      });
    },
    water({small,large}) {
      const bar=(y,length,color)=>rect(30,y,40*length,21,color);
      return bar(49,9,pale)+bar(49,2,gold)+bar(134,9,mint)+bar(134,small,dim)+
        bar(219,9,gold)+bar(219,small+large,dim);
    },
    passage({early},r) {
      return [early,5,r.late].map((n,i)=>repeat(n,j=>dot(91+119*i,194-j*31,12,i===1?mint:gold))).join('');
    },
    acids({absorbed}) {
      return repeat(100,i=>rect(61+30*(i%10),37+17*Math.floor(i/10),27,14,i<absorbed?mint:i<absorbed+5?purple:gold));
    },
    marker({sample},r) {
      return rect(30,44,360,22,pale)+rect(30,124,4.5*sample,22,gold)+rect(30,204,4.5*r.outflow,22,mint);
    },
    evidence(v,r) {
      const y=218-2.8*r.final;
      return path(`M54 148L386 ${y}`,mint,4)+dot(54,148,6)+dot(386,y,7);
    }
  };
  return {charts,repeat,dot,rect,path,arrow,hex,mint,gold,pale,dim,purple};
})();
if (typeof module !== 'undefined') module.exports = DigestionCharts;
