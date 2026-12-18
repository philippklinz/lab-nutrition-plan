// Variable geometry shared by the static page and the live instruments.
// Keep text and fixed scales in tools/metabolism-plates.mjs.
const MetabolismCharts = (() => {
  'use strict';
  const model = typeof module === 'undefined' ? MetabolismModel : require('./metabolism-model.js');
  const mint = '#76f0d7', gold = '#ffcf80', pale = '#a0cee3', dim = '#254554';
  const repeat = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join('');
  const dot = (x,y,color=gold,r=7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const rect = (x,y,w,h,fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
  const path = (d,stroke=mint,width=3) => `<path d="${d}" stroke="${stroke}" stroke-width="${width}"/>`;
  const curve = (x, y, start, end, selected) => {
    const points = repeat(101,i => {
      const t = start+(end-start)*i/100;
      return (i===0 ? 'M' : 'L') + x(t).toFixed(2) + ' ' + y(t).toFixed(2);
    });
    return path(points) + path(`M${x(selected)} 214V${y(selected)}`,gold,1.5) + dot(x(selected),y(selected));
  };
  const strip = (y,count,n,color,rest=dim) => {
    const w = 360/count;
    return repeat(count,i => rect(31+i*w,y,w-2,20,i<n?color:rest));
  };
  return {
    reactions({volume}) {
      const h = 88*volume;
      return rect(92,222-h,216,h,'#174856') + path(`M92 ${222-h}h216`) +
        repeat(24,i => dot(109+36*(i%6),222-h*((Math.floor(i/6)+.5)/4),gold,Math.min(5,h/10)));
    },
    kinetics({substrate,km}) {
      return path(`M52 136H${52+21*km}V214`,pale,2) +
        curve(t=>52+21*t,t=>214-13*model.rate(t,km),0,16,substrate);
    },
    driving({quotient}) {
      return curve(t=>54+330*t,t=>120-15*(5+model.mixing(t)),.02,1,quotient);
    },
    glycolytic(v,r) {
      return strip(41,20,r.invested,gold)+strip(119,20,r.formed,mint)+strip(197,20,r.net,pale);
    },
    lactate({split}) {
      return repeat(10,i => {
        const color = i<split ? gold : mint;
        return dot(48+i*36,55,color,9) + dot(48+i*36,192,color,9);
      });
    },
    chain({complexOne}) {
      return repeat(4,i => {
        const n = i<complexOne ? 10 : 6;
        return repeat(10,j => dot(100+j*29,68+i*44,j<n?(n===10?mint:gold):dim,9));
      });
    },
    synthase({leak},r) {
      return repeat(40,i => dot(39+i%20*18,53+Math.floor(i/20)*23,i<r.useful?mint:gold,6)) +
        path('M126 95v75m-9 -10 9 10 9 -10',mint,2+(100-leak)/12) +
        (leak ? path('M298 95v75m-9 -10 9 10 9 -10',gold,2+leak/12) : '') +
        strip(238,10,r.estimate,mint);
    },
    yield(v,r) {
      const bar = (y,xs) => {
        let start = 30;
        return xs.map(([value,fill]) => {
          const width = value*11.25;
          const part = rect(start,y,width,28,fill);
          start += width;
          return part;
        }).join('');
      };
      return bar(40,[[4,pale]])+bar(108,[[r.viaFirst,mint],[r.viaQ,gold]])+
        bar(176,[[4,pale],[r.viaFirst,mint],[r.viaQ,gold]]);
    },
    reserves({fromStock}) {
      return repeat(4,i => {
        const stock = i<fromStock;
        const x = 63+i*98;
        return dot(x,53,stock?mint:gold,13) + path(`M${x} 77V130m-6 -7 6 7 6 -7`,pale) +
          repeat(stock?3:2,j => dot(x+(j-(stock?1:.5))*24,158,mint,9));
      });
    },
    gluconeogenesis({cycles}) {
      return strip(46,30,cycles*2,mint) + strip(140,30,cycles*6,gold) + strip(234,30,cycles*4,pale);
    },
    lipids({carbon}) {
      const first = 210-9*(carbon-1);
      return repeat(carbon,i => dot(first+i*18,58,i%2?mint:pale,8)) +
        repeat(carbon/2,i => {
          const x = first+9+i*36;
          return path(`M${x} 80V115m-5 -6 5 6 5 -6`,pale,2) +
            dot(x-7,142,gold,7)+dot(x+7,142,gold,7);
        });
    },
    workload({seconds}) {
      const x = 56+11*seconds;
      return path(`M56 207H${x}V${207-5*seconds}`,pale,1.5) + dot(x,207-5*seconds);
    },
    pool({flow}) {
      const arrow = x => path(`M${x} 120h68m-14 -14 14 14 -14 14`,mint,2+flow);
      return arrow(22) + arrow(326) +
        repeat(10,i => dot(48+36*i,242,i<flow?gold:dim,10));
    },
    branches({stored}) {
      return repeat(10,i => dot(48+36*i,52,i<stored?gold:mint,9)) +
        repeat(stored,i => dot(35+28*(i%5),174+24*Math.floor(i/5),gold,9)) +
        repeat(10-stored,i => {
          const x = 252+30*(i%5), y = 174+24*Math.floor(i/5);
          return dot(x-6,y,mint,5.5) + dot(x+6,y,mint,5.5);
        });
    },
    tracer({marked},r) {
      return strip(40,50,20,gold) + strip(118,50,marked/2,gold) +
        strip(196,20,r.share/5,mint,pale);
    },
    evidence({fraction}) {
      return curve(t=>54+(t-4)*21,t=>214-3.2*(200/t-2),4,20,fraction);
    }
  };
})();
if (typeof module !== 'undefined') module.exports = MetabolismCharts;
