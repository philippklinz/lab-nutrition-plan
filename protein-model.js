// Static examples and interactive controls share the same calculations.
const ProteinLab = (() => {
  'use strict';

  // Inputs are the horizontal coordinates in the labelled teaching plots.
  const rate = (s, km, vmax) => vmax*s/(km+s);
  const fraction = (x, k) => 100*x/(x+k);
  const curves = {
    charge: pH => [100/(1 + 10**(4-pH))],
    stability: kelvin => [-100 + 0.3*kelvin],
    binding: ligand => [fraction(ligand,2)],
    kinetics: s => [rate(s,4,120)],
    inhibition: s => [rate(s,4,120),rate(s,8,120),rate(s,4,60)],
    tracing: hours => [80 * 2**(-hours/3)],
    quality(percentGrain) {
      // Digestible mg per gram of protein, combined by protein share.
      const grain = percentGrain/100;
      return [(30*grain + 70*(1-grain))/50*100, (35*grain + 15*(1-grain))/25*100];
    }
  };

  function peptide(sequence) {
    if (!/^[GAS]{1,8}$/.test(sequence)) throw new RangeError('Use one to eight G, A or S residues');
    const masses = { G:75, A:89, S:105 };
    const bonds = sequence.length-1;
    const total = [...sequence].reduce((sum, code) => sum + masses[code], 0);
    return [bonds, total, total-18*bonds];
  }

  // A deliberately small set of codons for the fixed reading frame in chapter 21.
  const codons = { AUG:'Met', GAA:'Glu', GAG:'Glu', GUG:'Val', GGU:'Gly', UAA:null };
  function translate(second) {
    if (!Object.hasOwn(codons, second)) throw new RangeError('Unknown codon');
    const product = [];
    for (const codon of ['AUG',second,'GGU','UAA']) {
      if (codons[codon] === null) break;
      product.push(codons[codon]);
    }
    return product;
  }

  // Two dietary examples, using the same units as the chapter text.
  function portions(lentils, rice) {
    const a = 7.8*lentils/100, b = 3*rice/100;
    return [a,b,a+b];
  }
  function balance(protein, urine) {
    const intake = protein/6.25, loss = urine + 1.5 + 0.5;
    return [intake,loss,intake-loss];
  }
  function number(input) {
    const standard = input.trim().replace('−','-').replace(',','.');
    return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(standard) ? Number(standard) : NaN;
  }
  function within(input, answer, tolerance) {
    const n = number(input);
    return Number.isFinite(n) && Math.abs(n-answer) <= tolerance + Number.EPSILON*Math.max(1,Math.abs(answer));
  }
  return { curves, peptide, codons, translate, portions, balance, number, within };
})();
if (typeof module !== 'undefined') module.exports = ProteinLab;
