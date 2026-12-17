// Editorial helper. The checked-in HTML needs no build or runtime data fetch.
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');
const template = read('templates/overview.html');
const symbols = read('assets/topics.svg');
const illustrations = [...symbols.matchAll(/<symbol id="([a-z]+)"[^>]*>([\s\S]*?)<\/symbol>/g)];
const editions = [
  { lang: 'de', label: 'Deutsch', file: 'index.html' },
  { lang: 'en', label: 'English', file: 'en.html' }
];

function escape(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function render(edition) {
  const { topics, ...copy } = JSON.parse(read(`locales/${edition.lang}.json`));
  if (copy.lang !== edition.lang || topics.length !== illustrations.length || topics.length !== 13) {
    throw new Error(`Check language, topic count and artwork for ${edition.lang}`);
  }
  const fields = Object.fromEntries(Object.entries(copy).map(([key, value]) => [key, escape(value)]));
  fields.currentLanguage = edition.label;
  fields.languages = editions.map(item => {
    const current = item === edition ? ' aria-current="page"' : '';
    return `<a href="${item.file}" lang="${item.lang}" hreflang="${item.lang}"${current}>${item.label}</a>`;
  }).join('\n          ');

  const entries = topics.map(([title, question], index) => {
    const [, id, artwork] = illustrations[index];
    const number = String(index + 1).padStart(2, '0');
    return `<article class="topic" id="${id}">
            <div class="meta">Lab ${number}<span>${fields.status}</span></div>
            <div class="drawing" aria-hidden="true">
              <svg viewBox="0 0 240 104" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${artwork}
              </svg>
            </div>
            <div class="blurb">
              <h3>${escape(title)}</h3>
              <p>${escape(question)}</p>
            </div>
          </article>`;
  });
  fields.topics = entries.slice(0, 11).join('\n          ');
  fields.applications = entries.slice(11).join('\n          ');

  return template.replace(/{{(\w+)}}/g, (_, key) => {
    if (!Object.hasOwn(fields, key)) throw new Error(`Missing translation for ${key}`);
    return fields[key];
  });
}

for (const edition of editions) {
  const html = render(edition);
  if (process.argv.includes('--check')) {
    if (html !== read(edition.file)) throw new Error(`Outdated output in ${edition.file}`);
  } else {
    writeFileSync(new URL(edition.file, root), html);
  }
}
