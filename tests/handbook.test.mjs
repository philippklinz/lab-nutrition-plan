import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { gunzipSync } from 'node:zlib';
import { directories, sections } from '../tools/handbook.mjs';
import search from '../handbook-search.js';
import units from '../handbook-units.js';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const de = directories('de');
const en = directories('en');
const catalog = {};
runInNewContext(read('data/bls/catalog.js'), catalog);
const { components } = JSON.parse(gunzipSync(Buffer.from(catalog.BLS4.catalog, 'base64')));
const nutrients = new Set(components.map(item => item.code));

test('both editions share IDs, chapter links, related terms and BLS components', () => {
  for (const [kind, items] of de.entries()) {
    const other = new Map(en[kind].map(item => [item.id, item]));
    assert.equal(other.size, items.length);
    assert.equal(other.size, en[kind].length);
    assert.equal(new Set(items.map(item => item.id)).size, items.length);
    for (const item of items) {
      assert.match(item.id, /^[a-z0-9-]+$/);
      assert.ok(item.links.length && other.has(item.id), item.id);
      for (const key of ['links', 'related', 'nutrient']) {
        assert.deepEqual(item[key], other.get(item.id)[key], item.id + ' ' + key);
      }
    }
  }
  for (const [terms] of [de, en]) {
    const ids = new Set(terms.map(item => item.id));
    for (const term of terms) {
      assert.ok(term.term.trim() && term.brief.trim() && term.detail.trim(), term.id);
      assert.ok(term.related.length && term.related.every(id => ids.has(id) && id !== term.id), term.id);
      if (term.nutrient) assert.ok(nutrients.has(term.nutrient), term.id);
    }
  }
});

for (const [home, page, dirs] of [['index.html', '14_handbuch.html', de], ['en.html', '14_handbook.html', en]]) {
  const overview = read(home);
  const html = read(page);
  const labs = new Set([...overview.matchAll(/href="(\d\d_\w+\.html)"/g)].map(m => m[1]));
  const articles = [...html.matchAll(/<article id="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)];
  const ids = source => [...source.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);

  test(page + ' · the static handbook is navigable from the overview and internally', () => {
    assert.ok(overview.includes('action="' + page + '"'));
    assert.ok(html.includes('href="' + home + '#handbook"'));
    const targets = new Set(ids(html));
    assert.equal(targets.size, ids(html).length);
    assert.equal(articles.length, dirs.flat().length);
    for (const section of sections) {
      assert.ok(overview.includes('href="' + page + '#' + section + '"') && targets.has(section));
    }
    for (const [, target] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(targets.has(target), target);
    assert.doesNotMatch(html, />undefined<|\b(?:NaN|Infinity)\b|\[object Object\]/);
  });

  test(page + ' · every entry has a working route to a lab in its language', () => {
    const pages = new Map();
    for (const [, id, article] of articles) {
      const links = [...article.matchAll(/data-local href="(\d\d_\w+\.html)(?:#([^"]+))?"/g)];
      assert.ok(links.length, id);
      for (const [, file, anchor] of links) {
        assert.ok(labs.has(file) && file !== page, file);
        if (!pages.has(file)) pages.set(file, new Set(ids(read(file))));
        if (!anchor) continue;
        if (anchor.startsWith('scope=all&amp;nutrient=')) {
          const code = new URLSearchParams(anchor.replaceAll('&amp;', '&')).get('nutrient');
          assert.ok(file.startsWith('12_') && nutrients.has(code), anchor);
        } else if (anchor === 'balance-FOL') {
          assert.ok(file.startsWith('13_') && pages.get(file).has('balance'));
        } else {
          assert.ok(pages.get(file).has(anchor), id + ' → ' + file + '#' + anchor);
        }
      }
    }
    assert.equal(pages.size, 13);
  });

  test(page + ' · B9 leads to distinct rankings, the folate chapter and the planner', () => {
    for (const [name, code] of [['folic-acid', 'FOLAC'], ['folate', 'FOLFD'], ['folate-equivalents', 'FOL']]) {
      const article = articles.find(([, id]) => id === 'term-' + name)[2];
      assert.match(article, /07_\w+\.html#folate"/);
      assert.ok(article.includes('#scope=all&amp;nutrient=' + code + '"'));
      assert.match(article, /13_\w+\.html#balance-FOL"/);
      assert.match(article, /href="#formula-folate-equivalents"/);
    }
  });
}

test('German spellings, vitamin aliases, subscripts and short symbols are searchable', () => {
  const record = term => search.index(term.term, term.aliases || [], term.brief + ' ' + term.detail);
  const lookup = (id, q) => search.score(record(de[0].find(term => term.id === id)), search.query(q));
  for (const q of ['FOLSÄURE', 'Folsaeure', 'Folsaure', 'Folsa\u0308ure']) assert.equal(lookup('folic-acid', q), 0);
  for (const q of ['B9', 'B₉', 'Vitamin B 9', 'vitaminb9']) assert.equal(lookup('folate', q), 1);
  assert.equal(lookup('thiamin', 'B1'), 1);
  assert.equal(lookup('cobalamin', 'B1'), Infinity);
  assert.equal(lookup('cobalamin', 'B12'), 1);
  assert.equal(search.normalize('Vitamine'), 'vitamine');
  assert.equal(search.normalize('µg μg ug'), 'ug ug ug');
  assert.equal(search.matches('umgebung', ['mg']), false);
  assert.equal(search.matches('b12 5 mg', ['b1']), false);
  assert.equal(search.matches('b12 5 mg', ['b12', 'mg']), true);
});

test('both unit directories cover the same conversions and all pairs round-trip', () => {
  const examples = group => group.map(({ id, symbol, from, to, value }) => ({ id, symbol, from, to, value }));
  assert.deepEqual(examples(de[2]), examples(en[2]));
  assert.deepEqual(new Set(de[2].map(item => item.id)), new Set(Object.keys(units.groups)));
  for (const item of de[2]) {
    assert.ok(units.convert(item.id, item.value, item.from, item.to) > 0);
    const names = Object.keys(units.groups[item.id]);
    for (const from of names) {
      for (const to of names) {
        const value = units.convert(item.id, 73.1, from, to);
        assert.ok(Math.abs(units.convert(item.id, value, to, from) - 73.1) < 1e-10);
      }
    }
  }
});

test('unit conversion respects dimensions, prefixes, denominators and numeric limits', () => {
  const { convert } = units;
  assert.ok(Math.abs(convert('mass', 330, 'µg', 'mg') - 0.33) < 1e-12);
  assert.equal(convert('concentration', 10, 'mg/dL', 'mg/L'), 100);
  assert.equal(convert('energy', 1, 'kcal', 'kJ'), 4.184);
  assert.ok(Math.abs(convert('power', 2160, 'kcal/d', 'W') - 104.6) < 1e-10);
  assert.ok(Math.abs(convert('density', 150, 'kcal/100 g', 'kJ/g') - 6.276) < 1e-12);
  assert.equal(convert('fraction', 0, '1', '%'), 0);
  assert.equal(convert('mass', 1, 'mg', 'mL'), null);
  assert.equal(convert('mass', 1, 'constructor', 'g'), null);
  for (const value of [-1, NaN, Infinity, null, '', Number.MAX_VALUE]) {
    assert.equal(convert('mass', value, 'kg', 'ng'), null);
  }
});
