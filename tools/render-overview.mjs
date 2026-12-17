// Editorial helper. The checked-in HTML needs no build or runtime data fetch.
import { readFileSync, writeFileSync } from 'node:fs';
import { digestionFields } from './digestion.mjs';

const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');
const shell = read('templates/page.html');
const templates = {
  overview: read('templates/overview.html'),
  digestion: read('templates/digestion.html')
};
const symbols = read('assets/topics.svg');
const illustrations = [...symbols.matchAll(/<symbol id="([a-z]+)"[^>]*>([\s\S]*?)<\/symbol>/g)];
const editions = [
  { lang: 'de', label: 'Deutsch', overview: 'index.html', digestion: '01_verdauung.html' },
  { lang: 'en', label: 'English', overview: 'en.html', digestion: '01_digestion.html' }
];

function escape(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function render(edition, page) {
  const { topics, ...copy } = JSON.parse(read(`locales/${edition.lang}.json`));
  if (copy.lang !== edition.lang || topics.length !== illustrations.length || topics.length !== 13) {
    throw new Error(`Check language, topic count and artwork for ${edition.lang}`);
  }
  const lab = page === 'digestion';
  const extra = lab ? JSON.parse(read(`locales/digestion.${edition.lang}.json`)) : {};
  const { organs, ...strings } = { ...copy, ...extra };
  const fields = Object.fromEntries(Object.entries(strings).map(([key, value]) => [key, escape(value)]));
  fields.description = lab ? fields.intro : fields.note + ' ' + fields.toolsNote;
  fields.home = lab ? edition.overview + '#digestion' : '#top';
  fields.dePage = editions[0][page];
  fields.enPage = editions[1][page];
  fields.extras = lab ? '\n  <link rel="stylesheet" href="digestion.css">\n  <script defer src="digestion.js"></script>' : '';
  fields.currentLanguage = edition.label;
  fields.languages = editions.map(item => {
    const current = item === edition ? ' aria-current="page"' : '';
    return `<a href="${item[page]}" lang="${item.lang}" hreflang="${item.lang}"${current}>${item.label}</a>`;
  }).join('\n          ');

  if (lab) {
    for (const organ of Object.values(organs)) {
      for (const [key, value] of Object.entries(organ)) {
        organ[key] = Array.isArray(value) ? value.map(escape) : escape(value);
      }
    }
    Object.assign(fields, digestionFields({ ...fields, organs }));
  } else {
    Object.assign(fields, overviewFields(edition, fields, topics));
  }

  return shell.replace('{{content}}', templates[page]).replace(/{{(\w+)}}/g, (_, key) => {
    if (!Object.hasOwn(fields, key)) throw new Error(`Missing translation for ${key}`);
    return fields[key];
  });
}

function overviewFields(edition, fields, topics) {
  const entries = topics.map(([title, question], index) => {
    const [, id, artwork] = illustrations[index];
    const number = String(index + 1).padStart(2, '0');
    const lab = id === 'digestion';
    const link = lab
      ? `<a class="open-lab" data-local href="${edition.digestion}">${fields.openLab}</a>`
      : '';
    return `<article class="topic" id="${id}">
            <div class="meta">Lab ${number}<span>${lab ? fields.available : fields.status}</span></div>
            <div class="drawing" aria-hidden="true">
              <svg viewBox="0 0 240 104" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${artwork}
              </svg>
            </div>
            <div class="blurb">
              <h3>${escape(title)}</h3>
              <p>${escape(question)}</p>${link}
            </div>
          </article>`;
  });
  return {
    topics: entries.slice(0, 11).join('\n          '),
    applications: entries.slice(11).join('\n          ')
  };
}

for (const edition of editions) {
  for (const page of Object.keys(templates)) {
    const html = render(edition, page);
    const file = edition[page];
    if (process.argv.includes('--check')) {
      if (html !== read(file)) throw new Error(`Outdated output in ${file}`);
    } else {
      writeFileSync(new URL(file, root), html);
    }
  }
}
