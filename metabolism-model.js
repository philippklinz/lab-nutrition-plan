// Lab 02 · Local teaching models. Calculations use full precision in both editions.
// Inputs describe quantities in the stated time windows, never individual targets.
const MetabolismModel = (() => {
  'use strict';
  const dial = (key, min, max, value, step = 1, unit = '') => ({ key, min, max, value, step, unit });
  const units = {
    reactions: { concentration:'mmol/L' },
    kinetics: { rate:'µmol/min', saturation:'%' },
    driving: { correction:'kJ/mol', delta:'kJ/mol' },
    glycolytic: { invested:'ATP', formed:'ATP', net:'ATP', products:'', reduced:'NADH' },
    lactate: { toLactate:'', toOxidation:'', transfer:'' },
    chain: { pumped:'H⁺', oxygen:'O₂', water:'H₂O' },
    synthase: { useful:'H⁺', bypass:'H⁺', estimate:'ATP' },
    yield: { direct:'ATP', viaFirst:'ATP', viaQ:'ATP', total:'ATP' },
    reserves: { saved:'ATP', net:'ATP', products:'' },
    gluconeogenesis: { acid:'', muscleGain:'ATP', liverATP:'ATP', liverGTP:'GTP', deficit:'' },
    lipids: { rounds:'', acetyl:'', pairs:'', net:'ATP' },
    workload: { drain:'mmol/min', drawn:'mmol' },
    pool: { change:'µmol/min', exchanged:'µmol', residence:'min' },
    branches: { stored:'µmol/min', broken:'µmol/min', products:'µmol/min' },
    tracer: { share:'%', other:'%' },
    evidence: { total:'µmol/min', internal:'µmol/min', removal:'µmol/min' }
  };
  const controls = {
    reactions:[dial('volume',0.25,2,0.5,0.25,'L')],
    kinetics:[dial('substrate',0,16,2,0.5,'mmol/L'),dial('km',1,6,2,1,'mmol/L')],
    driving:[dial('quotient',0.02,1,0.1,0.01)],
    glycolytic:[dial('glucose',1,5,1)],
    lactate:[dial('split',0,10,4)],
    chain:[dial('complexOne',0,4,3)],
    synthase:[dial('leak',0,80,20,10,'%')],
    yield:[dial('shuttle',0,2,2)],
    reserves:[dial('fromStock',0,4,2)],
    gluconeogenesis:[dial('cycles',1,5,1)],
    lipids:[dial('carbon',12,20,16,2)],
    workload:[dial('seconds',0,30,6,3,'s')],
    pool:[dial('flow',1,10,4,1,'µmol/min')],
    branches:[dial('stored',0,10,4,1,'µmol/min')],
    tracer:[dial('marked',0,40,12,2,'%')],
    evidence:[dial('fraction',4,20,10,1,'%')]
  };

  const rate = (s, km) => 12 * s / (km + s);
  const mixing = q => 8.314462618e-3 * 310 * Math.log(q);
  const calculate = {
    reactions: ({volume}) => ({concentration:2 / volume}),
    kinetics: ({substrate,km}) => {
      const v = rate(substrate,km);
      return {rate:v, saturation:100 * v / 12};
    },
    driving: ({quotient}) => {
      const correction = mixing(quotient);
      return {correction, delta:5 + correction};
    },
    glycolytic: ({glucose}) => ({
      invested:2*glucose, formed:4*glucose, net:2*glucose, products:2*glucose, reduced:2*glucose
    }),
    lactate: ({split}) => ({toLactate:split, toOxidation:10-split, transfer:10-split}),
    // Four electron pairs, each reducing half an O₂ to one water at complex IV.
    chain: ({complexOne}) => ({pumped:10*complexOne + 6*(4-complexOne), oxygen:2, water:4}),
    synthase: ({leak}) => {
      const bypass = 40 * leak / 100;
      return {useful:40-bypass, bypass, estimate:(40-bypass)/4};
    },
    // Per glucose, 8 matrix NADH and 2 succinate-derived pairs. The
    // other two pairs originate in the cytosol and can enter at I or Q.
    yield: ({shuttle}) => {
      const viaFirst = (8+shuttle)*2.5;
      const viaQ = (4-shuttle)*1.5;
      return {direct:4, viaFirst, viaQ, total:4+viaFirst+viaQ};
    },
    reserves: ({fromStock}) => ({saved:fromStock, net:8+fromStock, products:8}),
    gluconeogenesis: ({cycles}) => ({
      acid:2*cycles, muscleGain:2*cycles, liverATP:4*cycles, liverGTP:2*cycles, deficit:4*cycles
    }),
    lipids: ({carbon}) => {
      const acetyl = carbon / 2;
      const rounds = acetyl - 1;
      return {rounds, acetyl, pairs:rounds * 2, net:acetyl * 10 + rounds * 4 - 2};
    },
    workload: ({seconds}) => {
      const drain = 12 - (8 + 3);
      return {drain, drawn:drain*seconds/60};
    },
    pool: ({flow}) => ({change:0, exchanged:flow*5, residence:20/flow}),
    branches: ({stored}) => ({stored, broken:10-stored, products:2*(10-stored)}),
    tracer: ({marked}) => ({share:100*marked/40, other:100*(40-marked)/40}),
    evidence: ({fraction}) => {
      const total = 2 / (fraction/100);
      return {total, internal:total-2, removal:total};
    }
  };

  const initial = id => Object.fromEntries(controls[id].map(({key,value}) => [key,value]));
  function formatter(lang) {
    const number = new Intl.NumberFormat(lang,{maximumFractionDigits:2});
    return value => number.format(value).replace('-', '−');
  }
  return {controls, units, initial, calculate, rate, mixing, formatter};
})();
if (typeof module !== 'undefined') module.exports = MetabolismModel;
