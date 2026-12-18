// Locale-independent, variable parts of the diagrams. Only numeric model
// values enter the geometry. Fixed labels and scales live in the page.
const EnergyCharts = (() => {
  'use strict';
  const model = typeof module === 'undefined' ? EnergyModel : require('./energy-model.js');
  const mint = '#76f0d7', gold = '#ffcf80', pale = '#a0cee3';
  const rect = (x,y,w,h,fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
  const point = (x,y,color=gold,r=6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const line = (x,y,x2,y2,stroke=mint,width=3) =>
    `<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}"/>`;

  function curve(points,index,shade=false) {
    const path = points.join(' ');
    const area = shade ? `<polygon points="58,212 ${path} ${points.at(-1)[0]},212" fill="${mint}" opacity=".18"/>` : '';
    return area+`<polyline points="${path}" stroke="${mint}" stroke-width="3"/>`+point(...points.at(index));
  }
  function bars(list,scale) {
    return list.map(([value,fill],i)=>rect(34,40+i*65,value*scale,16,fill)).join('');
  }

  return {
    lift({kg,rise}) {
      const y = 225-43*rise;
      const length = kg*5;
      return `<g transform="translate(134 ${y})">
        <rect x="-49" y="-44" width="98" height="44" stroke="${gold}" fill="#463722" stroke-width="2"/>
        <path d="M-46 -41L46 -3M-46 -3L46 -41" stroke="${gold}" stroke-width="2"/>
      </g>`+line(236,120,236+length,120)+point(236+length,120,mint,4);
    },
    integral({middle}) {
      return curve([[58,178.4],[226,212-.56*middle],[394,178.4]],1,true);
    },
    calorimeter({delta}) {
      const change = delta*28;
      return rect(268,208-change,10,change,gold)+point(273,211,gold,10);
    },
    usable({faeces},r) {
      return bars([[700,pale],[700-faeces,gold],[r.available,mint]],.5);
    },
    breathing(v,r) {
      return bars([[r.incoming,pale],[r.outgoing,gold]],165)+
        rect(34+165*r.outgoing,105,165*r.uptake,16,mint);
    },
    weir({oxygen,carbon}) {
      return bars([[3.941*oxygen,pale],[1.106*carbon,gold]],112)+
        rect(34,170,112*3.941*oxygen,16,pale)+rect(34+112*3.941*oxygen,170,112*1.106*carbon,16,gold);
    },
    field({rq},r) {
      const x = value=>58+1100*(value-.7);
      const y = value=>202-.2*(value-1700);
      const path = Array.from({length:31},(_,i)=>{
        const ratio = .7+i/100;
        return [x(ratio),y(model.investigations.field({rq:ratio}).daily)];
      });
      return `<polyline points="${path.join(' ')}" stroke="${mint}" stroke-width="3"/>`+point(x(rq),y(r.daily));
    },
    heat({exported},r) {
      const end = 34+500*.53;
      return rect(34,40,100*.53,16,gold)+rect(87,40,400*.53,16,mint)+
        rect(34,105,100*.53,16,gold)+rect(87,105,exported*.53,16,pale)+
        line(end,30,end,64,'#e4f6fb',1.5)+line(end,100,end,142,'#e4f6fb',1.5)+
        line(end,136,end-.53*r.retained,136,mint,4)+point(end-.53*r.retained,136,mint,4);
    },
    evaporation({fraction}) {
      // Each drop represents 5% of the fixed mass, or 15 grams.
      return Array.from({length:20},(_,i)=>{
        const x = 30+(i%10)*40, y = 45+55*Math.floor(i/10);
        return `<path transform="translate(${x} ${y})" d="M0 -21 Q-4 -14 -11 -4 A12 12 0 1 0 11 -4 Q4 -14 0 -21Z" fill="${i<fraction/5?mint:'#426786'}"/>`;
      }).join('');
    },
    replacement(v,r) {
      return bars([[r.before,pale],[r.after,mint]],.73);
    },
    adaptation({weeks,percent}) {
      return curve(model.responseSeries(weeks,700,percent/100).map((value,i)=>[58+16.8*i,212-.012*value]),-1);
    },
    uncertainty(v,r) {
      const x = n=>210+n*.3;
      const interval = (low,high,y,color)=>line(x(low),y,x(high),y,color,4)+
        line(x(low),y-7,x(low),y+7,color)+line(x(high),y-7,x(high),y+7,color)+point(x(100),y);
      return interval(r.min,r.max,56,mint)+interval(100-r.standard,100+r.standard,129,pale);
    }
  };
})();
if (typeof module !== 'undefined') module.exports = EnergyCharts;
