import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const taxonomy = JSON.parse(read('data/tea/taxonomy.json'));
const pages = [
  ['index.html', '16_kraeutertees.html', 'de'],
  ['en.html', '16_herbal_teas.html', 'en']
];
const content = html => JSON.parse(html.match(/<script type="application\/json" id="tea-data">(.*)<\/script>/)[1]);
const keys = items => items.map(item => item.id);

for (const [home, page, lang] of pages) {
  const overview = read(home);
  const html = read(page);
  const { ui, plants, compounds, sources, series, basics, observations } = content(html);
  test(page + ' · overview, alternate language, seven sections and local assets', () => {
    const card = overview.match(/<article class="topic" id="tea">([\s\S]*?)<\/article>/)[1];
    assert.match(card, /Lab 16/);
    assert.ok(card.includes(`href="${page}"`));
    assert.ok(html.includes(`href="${home}#tea"`));
    assert.ok(html.includes(`<html lang="${lang}"`));
    for (const [, file, language] of pages) assert.ok(html.includes(`hreflang="${language}" href="${file}"`));
    const links = html.match(/<nav class="tea-tabs"[^>]*>([\s\S]+?)<\/nav>/)[1];
    assert.deepEqual([...links.matchAll(/href="#(\w+)"/g)].map(m => m[1]),
      ['basics', 'plants', 'compounds', 'systems', 'preparation', 'compare', 'sources']);
    for (const [, file] of html.matchAll(/(?:src|rel="stylesheet" href)="([^"]+)"/g)) {
      assert.doesNotMatch(file, /^(https?:)?\/\//);
      assert.ok(read(file).length);
    }
    assert.doesNotMatch(html, /{{\w+}}|15_(?:kraeuterquartett|herb_quartet)\.html/);
  });

  test(page + ' · every clinical or traditional use has a preparation, evidence and anatomical link', () => {
    const anatomical = [...html.matchAll(/href="#systems\/([a-z]+)"/g)].map(m => m[1]);
    assert.deepEqual(anatomical.sort(), Object.keys(ui.systems).sort());
    assert.deepEqual(keys(plants).sort(), Object.keys(taxonomy).sort());
    const effects = plants.flatMap(p => p.effects);
    assert.deepEqual([...new Set(effects.flatMap(e => e.systems))].sort(), anatomical);
    for (const e of effects) {
      assert.ok(ui.evidence[e.evidence] && ui.forms[e.form] && e.systems.length);
      assert.ok(e.title.trim() && e.detail.trim() && e.sources.length);
    }
    const mint = plants.find(p => p.id === 'peppermint');
    const oil = mint.effects.find(e => e.sources.includes('p-pmid-35942669'));
    assert.equal(oil.form, 'oil');
    assert.equal(mint.effects.find(e => e.sources.includes('p-pmid-40189738')).form, 'infusion');
  });

  test(page + ' · botanical plates, compound structures and cross-references resolve', () => {
    for (const p of plants) {
      for (const key of ['name','latin','family','part','origin','constituents','preparation','safety','interactions']) {
        assert.ok(p[key].trim(), p.id + ' ' + key);
      }
      assert.equal(p.license, 'Public domain');
      assert.ok(p.work && p.credit && p.url.startsWith('https://'));
      assert.ok(read(p.image).startsWith('RIFF'));
      assert.ok(compounds.some(c => c.plants.includes(p.id)), p.id);
    }
    assert.equal(new Set(keys(compounds)).size, compounds.length);
    for (const c of compounds) {
      assert.ok(c.plants.length && c.plants.every(id => taxonomy[id]));
      assert.ok(c.mass > 0 && c.name && c.properties && c.mechanism && c.metabolism);
      assert.match(c.formula, /^(?:[A-Z][a-z]?\d*)+$/);
      const svg = read('assets/tea/compounds/' + c.id + '.svg');
      assert.ok(svg.includes(c.formula));
      const cid = svg.match(/PubChem CID (\d+)/)[1];
      assert.ok(c.sources.some(id => sources[id].url.endsWith('/' + cid)));
    }
  });

  test(page + ' · no missing or orphaned citations', () => {
    const used = new Set();
    const records = [...plants, ...plants.flatMap(p => p.effects), ...compounds, ...series,
      ...basics, ...Object.values(observations).flatMap(group => Object.values(group))];
    for (const record of records) {
      assert.ok(record.sources.length);
      for (const id of record.sources) {
        assert.ok(sources[id]?.title.trim(), id);
        assert.equal(new URL(sources[id].url).protocol, 'https:');
        used.add(id);
      }
    }
    assert.deepEqual([...used].sort(), Object.keys(sources).sort());
  });
}

test('Switching language preserves all record IDs and numbered references', () => {
  const [de, en] = pages.map(([, page]) => content(read(page)));
  for (const section of ['basics', 'plants', 'compounds']) assert.deepEqual(keys(de[section]), keys(en[section]));
  for (const key of ['tabs', 'forms', 'evidence', 'systems']) assert.deepEqual(Object.keys(de.ui[key]), Object.keys(en.ui[key]));
  assert.deepEqual(Object.keys(de.sources), Object.keys(en.sources));
});
