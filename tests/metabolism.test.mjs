import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const values = (html, pattern) => [...html.matchAll(pattern)].map(match => match[1]);
const chapters = ['metabolism', 'nutrients', 'glucose', 'transport', 'atp', 'muscle', 'network', 'day', 'balance'];
const anatomy = ['capillary', 'membrane', 'glut4', 'cytosol', 'glycogen', 'mitochondria', 'fibrils'];
const pathways = ['uptake', 'glycolysis', 'respiration', 'work', 'build', 'release'];

for (const [lang, file, previous, next] of [
  ['de', '02_stoffwechsel.html', '01_verdauung.html', '03_energiehaushalt.html'],
  ['en', '02_metabolism.html', '01_digestion.html', '03_energy.html']
]) {
  const html = read(file);
  const prompts = JSON.parse(read(`locales/${lang}.json`));
  const { book } = JSON.parse(read(`locales/metabolism.${lang}.json`));

  test(`${lang} · nine chapters form a continuous reading path between labs 01 and 03`, () => {
    assert.deepEqual(values(html, /<section class="chapter" id="([^"]+)"/g), chapters);
    assert.ok(html.includes(`href="${next}#power"`));
    assert.ok(html.includes(`href="${previous}#small"`));
    const ids = values(html, /\sid="([^"]+)"/g);
    const targets = new Set(ids);
    assert.equal(targets.size, ids.length);
    for (const id of values(html, /href="#([^"]+)"/g)) assert.ok(targets.has(id), id);
  });

  test(`${lang} · the complete muscle model remains in chapter 06`, () => {
    const cell = html.slice(html.indexOf('<section class="chapter" id="muscle"'),
      html.indexOf('<section class="chapter" id="network"'));
    assert.deepEqual(values(cell, /<article id="([^"]+)" data-lesson="cell"/g), anatomy);
    assert.deepEqual(values(cell, /<article id="([^"]+)" data-lesson="pathways"/g), pathways);
    const links = values(cell, /class="recall" href="#([^"]+)"/g);
    assert.equal(links.length, anatomy.length + pathways.length);
    assert.ok(links.every(link => ['glucose', 'transport', 'atp'].includes(link)));
    assert.deepEqual(values(cell, /<option value="([012]{4})"/g), ['1001', '2201', '2211', '1021', '2100']);
    assert.deepEqual(values(cell, /<input id="dial-([^"]+)"/g), ['glucose', 'insulin', 'activity', 'stock']);
    assert.deepEqual(values(cell, /data-result="([^"]+)"/g), ['uptake', 'demand', 'reserve']);
  });

  test(`${lang} · the eight other investigations include their explanations without scripts`, () => {
    const stages = [...html.matchAll(/<div class="investigation" data-topic="([^"]+)">([\s\S]*?)<div class="connection">/g)];
    assert.deepEqual(stages.map(stage => stage[1]), chapters.filter(id => id !== 'muscle'));
    for (const [, id, markup] of stages) {
      const row = book.chapters[chapters.indexOf(id)];
      const prompt = id === 'day' || id === 'balance' ? prompts.tryIt : prompts.observe;
      assert.ok(markup.includes(`<strong>${prompt}</strong>`), id);
      assert.equal(values(markup, /data-explanation="(\d+)"/g).length, row.views.length);
      if (id !== 'day') assert.equal(values(markup, /data-view="(\d+)"/g).length, row.views.length);
      for (const [, heading] of row.views) assert.ok(markup.includes(heading), heading);
    }
  });
}
