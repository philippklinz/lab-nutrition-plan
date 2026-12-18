// One index for words, short labels, formula symbols and table cells.
const HandbookSearch = (() => {
  'use strict';

  function normalize(value) {
    return value.normalize('NFKD').toLowerCase().replace(/\p{M}/gu, '')
      .replaceAll('ß', 'ss').replaceAll('μ', 'u')
      .replace(/[^\p{L}\p{N}%‰]+/gu, ' ').trim()
      .replace(/\bvitamin(b\d+)\b/g, 'vitamin $1').replace(/\bb (\d+)\b/g, 'b$1');
  }

  function index(title, aliases, body) {
    const name = normalize(title);
    const labels = aliases.map(normalize);
    return { name, labels, text: [name, ...labels, normalize(body)].join(' ') };
  }

  function matches(text, words) {
    // Keep B1 distinct from B12 and short unit symbols out of ordinary words.
    return words.every(word => /^(?:b\d+|mg|ug|ng|kg|ml|dl|ul|kj|mj|kw|wh)$/.test(word) || word.length === 1
      ? (' ' + text + ' ').includes(' ' + word + ' ')
      : text.includes(word));
  }

  function query(value) {
    const input = normalize(value);
    if (!input) return [];
    const spellings = [input, input.replace(/([aou])e/g, '$1')];
    if (/^vitamin b\d+$/.test(input)) spellings.push(input.slice(8));
    return [...new Set(spellings)].map(term => term.split(' '));
  }

  function score(record, terms) {
    if (!terms.length) return 0;
    let rank = Infinity;
    for (const words of terms) {
      if (!matches(record.text, words)) continue;
      const phrase = words.join(' ');
      if (record.name === phrase) return 0;
      if (record.labels.includes(phrase)) rank = Math.min(rank, 1);
      else if (record.name.startsWith(phrase)) rank = Math.min(rank, 2);
      else if (matches(record.name, words)) rank = Math.min(rank, 3);
      else if (record.labels.some(label => matches(label, words))) rank = Math.min(rank, 4);
      else rank = Math.min(rank, 5);
    }
    return rank;
  }

  return { normalize, index, matches, query, score };
})();

if (typeof module !== 'undefined') module.exports = HandbookSearch;
