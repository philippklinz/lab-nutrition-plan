import { chapterMenu, chapterOpening } from './chapters.mjs';
import { ribbon, diagram } from './proteins/figures.mjs';
import { experiment } from './proteins/experiments.mjs';
import { finalTests } from './proteins/assessment.mjs';

const explain = ([title,paragraph]) => `<div><h3>${title}</h3><p>${paragraph}</p></div>`;
function article(c,row,i) {
  const {id,steps,example,check,related,sources} = row;
  const interactive = experiment(c,id);
  const links = sources.map(([title,url])=>`<li><a href="${url}">${title}</a></li>`);
  const background = related.map(([topic,why])=>`<li><strong>${topic}</strong> · ${why}</li>`);
  return `${chapterOpening(id,'heading-'+id,i,row)}
    <div class="protein-stage">
      <figure class="protein-plate" data-theme="dark"${interactive?' data-experiment':''}>
        ${interactive || diagram(c,id)}
      </figure>
      <div class="protein-reading">${steps.slice(0,2).map(explain).join('\n        ')}</div>
    </div>
    <div class="protein-depth">
      <div>${steps.slice(2).map(explain).join('\n        ')}</div>
      <div>
        ${explain(example)}
        <div class="protein-check">
          <h4>${c.check}</h4>
          <p>${check[0]}</p>
          <details><summary>${c.reveal}</summary><p>${check[1]}</p></details>
        </div>
      </div>
    </div>
    <div class="notes">
      <details><summary>${c.related}</summary><ul>${background.join('\n        ')}</ul></details>
      <details><summary>${c.sources}</summary><ul>${links.join('\n        ')}</ul></details>
    </div>
  </section>`;
}

export function proteinFields(c) {
  const chapters = c.modules.flatMap((rows,i)=>
    rows.map((row,j)=>j===0 ? {...row,group:c.parts[i]} : row)
  );
  const menu = [...chapters,{id:'assessment',short:c.exam.short}];
  return {
    chapterMenu: chapterMenu(c,menu.map(row=>row.id),menu),
    cover: ribbon(),
    articles: [...chapters.map((row,i)=>article(c,row,i)),finalTests(c.exam,c.tests,chapters)].join('\n      ')
  };
}
