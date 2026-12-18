import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const pages = [
  ['index.html', '01_verdauung.html', '02_stoffwechsel.html', '03_energiehaushalt.html', '04_kohlenhydrate.html', '05_fette.html', '06_proteine.html', '07_vitamine.html', '08_mineralstoffe.html', '09_ballaststoffe.html', '10_wasser.html', '11_naehrstoffbedarf.html'],
  ['en.html', '01_digestion.html', '02_metabolism.html', '03_energy.html', '04_carbohydrates.html', '05_fats.html', '06_proteins.html', '07_vitamins.html', '08_minerals.html', '09_fibre.html', '10_water.html', '11_requirements.html']
];
const topics = ['', 'digestion', 'metabolism', 'energy', 'carbohydrates', 'fats', 'protein', 'vitamins', 'minerals', 'fibre', 'water', 'requirements'];

for (const edition of pages) {
  test(`${edition[0]} · the overview and all labs share the Learning Labs footer`, () => {
    const footer = file => read(file).match(/<footer\b[\s\S]*?<\/footer>/g);
    const expected = footer(edition[0]);
    assert.equal(expected.length, 1);
    const labs = 'https://philipp-klinz.net/learning-labs/' + (edition[0] === 'en.html' ? 'en.html' : '');
    assert.deepEqual([...expected[0].matchAll(/href="([^"]+)"/g)].map(match => match[1]), [
      labs, 'https://github.com/philippklinz/lab-nutrition-plan',
      'https://philipp-klinz.net/modern-objectivity-style/', 'LICENSE'
    ]);
    for (const file of edition.slice(1)) assert.deepEqual(footer(file), expected, file);
  });

  for (const [lab, file] of edition.entries()) {
    const html = read(file);
    const header = html.match(/<header\b[\s\S]+?<\/header>/)[0];
    const main = html.match(/<main\b[\s\S]+?<\/main>/)[0];
    test(`${file} · one masthead, a home link and only relevant controls`, () => {
      const home = lab ? edition[0] + '#' + topics[lab] : '#top';
      assert.match(header, /class="brand"/);
      assert.ok(header.includes(`href="${home}"`));
      assert.ok(header.includes('class="language"') && header.includes('class="mo-btn theme"'));
      assert.equal(header.includes('class="chapter-menu"'), lab > 0);
      assert.doesNotMatch(main, /class="(?:lab-nav|chapter-nav|chapter-menu|contents|bridge)"/);
      if (lab) assert.match(main, /<p class="label">[^<]+<\/p>\s*<h1>/);
    });

    if (lab < 1) continue;
    test(`${file} · menu and text share every chapter in reading order`, () => {
      const chapters = [...main.matchAll(/<section class="chapter" id="([^"]+)"[^>]*>\s*<div class="chapter-text">\s*<p class="label">(\d+) \/ ([^<]+)<\/p>/g)];
      const entries = [...header.matchAll(/<a href="#([^"]+)"><b>(\d+)<\/b> <span>([^<]+)<\/span>/g)];
      assert.equal(chapters.length, ({ digestion: 33, metabolism: 33, energy: 33, carbohydrates: 33, fats: 31, protein: 33, vitamins: 37, minerals: 41, fibre: 41, water: 41, requirements: 41 })[topics[lab]]);
      assert.deepEqual(entries.map(row => row.slice(1)), chapters.map(row => row.slice(1)));
      // In-page shortcuts can skip ahead or go back, but must not duplicate the next heading.
      for (const [i, chapter] of chapters.entries()) {
        const previous = chapters[i - 1]?.index ?? 0;
        // An in-chapter subject index can include every entry, even an adjacent one.
        const body = main.slice(previous, chapter.index).replace(/<nav class="fibre-index"[\s\S]*?<\/nav>/g, '');
        assert.ok(!body.includes(`href="#${chapter[1]}"`), chapter[1]);
      }
    });
  }
}
