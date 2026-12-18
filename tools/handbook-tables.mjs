// Lab 14 · build the same plain HTML tables for disk and static hosting.
// Keep planning values in Lab 13. Label references, food composition factors
// and FAO protein scoring denominators answer different questions.
import { readFileSync } from 'node:fs';
import plan from '../planning-model.js';

const read = file => JSON.parse(readFileSync(new URL('../locales/' + file, import.meta.url), 'utf8'));
const urls = {
  efsa: 'https://www.efsa.europa.eu/sites/default/files/assets/DRV_Summary_tables_jan_17.pdf',
  chloride: 'https://doi.org/10.2903/j.efsa.2019.5779',
  limits: 'https://www.efsa.europa.eu/sites/default/files/2024-05/ul-summary-report.pdf',
  dge: 'https://www.dge.de/wissenschaft/referenzwerte/vitamin-a/',
  who: 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet',
  fao: 'https://www.fao.org/4/i3124e/i3124e.pdf#page=38'
};

// FAO table 5. Values in mg per gram of protein for the older age group.
const scoringPattern = {
  His: 16, Ile: 30, Leu: 61, Lys: 48, 'Met + Cys': 23, 'Phe + Tyr': 41, Thr: 25, Trp: 6.6, Val: 40
};

// EU 1169/2011, annex XIII. Percentages on food labels use these denominators.
const labelReferences = {
  ENERCC: '8400 kJ / 2000 kcal', FAT: '70 g', FASAT: '20 g', CHO: '260 g', SUGAR: '90 g',
  PROT625: '50 g', NACL: '6 g', VITA: '800 µg', THIA: '1.1 mg', RIBF: '1.4 mg', NIAEQ: '16 mg',
  PANTAC: '6 mg', VITB6: '1.4 mg', BIOT: '50 µg', FOL: '200 µg', VITB12: '2.5 µg', VITC: '80 mg',
  VITD: '5 µg', VITE: '12 mg', VITK1: '75 µg', CA: '800 mg', CLD: '800 mg', CR: '40 µg',
  FE: '14 mg', FD: '3.5 mg', ID: '150 µg', K: '2000 mg', CU: '1 mg', MG: '375 mg', MN: '2 mg',
  MO: '50 µg', P: '700 mg', SELENIUM: '55 µg', ZN: '10 mg'
};

// Annex XIV. The two columns have independently rounded kJ/g and kcal/g.
const energyFactors = {
  CHO: [17, 4], PROT625: [17, 4], FAT: [37, 9], FIBT: [8, 2], ALC: [29, 7],
  polyols: [10, 2.4], erythritol: [0, 0], organic: [13, 3], salatrims: [25, 6]
};

function references(group, settings = {}) {
  const values = plan.references({ ...plan.create().profile, group, ...settings });
  return Object.fromEntries(values.map(row => [row.code, row]));
}

export function referenceTables(lang) {
  const copy = read('handbook/tables.' + lang + '.json');
  const { names, types } = read('planning.' + lang + '.json').ui;
  const labels = { ...names, ...copy.names };
  const decimal = new Intl.NumberFormat(lang, { useGrouping: false, maximumFractionDigits: 2 });
  const format = value => decimal.format(value);
  const eu = 'https://eur-lex.europa.eu/legal-content/' + lang.toUpperCase() + '/TXT/?uri=CELEX%3A02011R1169-20250401';
  const table = (id, links, citations, rows) => ({
    id, ...copy.tables[id], links, rows,
    sources: citations.map(key => ({ title: copy.sources[key], url: key === 'eu' ? eu : urls[key] }))
  });

  const women = references('pre');
  const men = references('men');
  const amount = (ref, field = 'low') => format(ref[field]) + ' ' + ref.unit;
  const paired = (code, female = women, male = men, name = labels[code]) => {
    const { type } = female[code];
    const kind = type === 'adequate' ? types.adequate : type.toUpperCase();
    return [name, amount(female[code]), amount(male[code]), kind];
  };
  // Lab 13 scales B1 and B3 with energy. Normalise to one MJ here.
  const vitamins = ['VITA', 'THIA', 'RIBF', 'NIAEQ', 'PANTAC', 'VITB6', 'BIOT', 'FOL',
    'VITB12', 'VITC', 'VITD', 'VITE', 'VITK1'].map(code => {
    if (code !== 'THIA' && code !== 'NIAEQ') return paired(code);
    const perMJ = format(men[code].low / (men.ENERCC.low / 238.83)) + ' mg/MJ';
    return [labels[code], perMJ, perMJ, men[code].type.toUpperCase()];
  });
  const zinc = [300, 600, 900, 1200].map(phytate => [
    format(phytate) + ' mg', amount(references('pre', { phytate }).ZN), amount(references('men', { phytate }).ZN)
  ]);
  const limit = (code, field = 'ul') => [labels[code], amount(men[code], field), copy.scope[code] || copy.scope.total];

  return [
    table('vitamins', ['07/folate', '07/reference', '13/balance'], ['efsa'], vitamins),
    table('equivalents', ['07/folate', '07/equivalents', '07/niacin'], ['efsa', 'dge'], copy.equivalents),
    table('minerals', ['08/calcium', '10/ions', '13/balance'], ['efsa', 'chloride'], [
      paired('CA', references('pre', { age: 18 }), references('men', { age: 18 }), copy.youngCalcium),
      paired('CA', women, men, labels.CA25),
      ...['MG', 'P', 'K', 'CLD'].map(code => paired(code))
    ]),
    table('trace-elements', ['08/haem', '08/selenium', '11/zinc'], ['efsa'], [
      paired('FE', women, men, copy.earlyIron),
      paired('FE', references('post'), men, copy.laterIron),
      ...['ID', 'CU', 'MN', 'MO', 'SELENIUM'].map(code => paired(code))
    ]),
    table('zinc', ['11/zinc', '08/zinc', '13/setup'], ['efsa'], zinc),
    table('macronutrients', ['11/protein', '11/range', '10/reference', '13/balance'], ['efsa', 'who', 'eu'], [
      [names.PROT625, format(men.PROT625.low / plan.create().profile.kg) + ' g/kg', copy.bodyMass],
      [names.CHO, '45–60 %', copy.energyShare],
      [names.FAT, '20–35 %', copy.energyShare],
      [names.FIBT, amount(men.FIBT), types.ai],
      [names.WATER, format(women.WATER.low / 1000) + ' L', copy.women],
      [names.WATER, format(men.WATER.low / 1000) + ' L', copy.men],
      [names.NA, '< ' + amount(men.NA, 'high'), copy.whoLimit],
      [names.NACL, '< ' + amount(men.NACL, 'high'), copy.whoLimit]
    ]),
    table('fatty-acids', ['05/essential', '05/omega', '05/saturation'], ['efsa', 'who'], copy.fattyAcids),
    table('amino-acids', ['06/essential', '06/quality'], ['fao'],
      Object.entries(scoringPattern).map(([code, value]) => [copy.aminoAcids[code], code, format(value)])),
    table('energy-factors', ['03/usable', '04/labels', '05/labels'], ['eu'],
      Object.entries(energyFactors)
        .map(([code, values]) => [copy.energyNames[code] || names[code], ...values.map(format)])),
    table('food-labels', ['11/label', '07/label', '08/label'], ['eu'],
      Object.entries(labelReferences).map(([code, value]) => [
        copy.labelNames[code] || labels[code], lang === 'de' ? value.replace('.', ',') : value
      ])),
    table('upper-levels', ['07/limits', '11/upper', '13/balance'], ['limits'], [
      limit('RETOL'), limit('VITB6'), [copy.folicAcid, '1000 µg', copy.scope.FOL],
      limit('VITD'), limit('CA'), limit('ZN'), limit('ID'), limit('SELENIUM')
    ]),
    table('safe-levels', ['08/boundaries', '11/upper', '13/balance'], ['limits'],
      ['FE', 'MN', 'FD'].map(code => limit(code, 'safe')))
  ];
}
