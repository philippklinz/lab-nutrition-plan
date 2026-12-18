import { chapterMenu, chapterOpening } from './chapters.mjs';
import { finalTests } from './assessment.mjs';

const explain = ([title,paragraph]) => `<div><h3>${title}</h3><p>${paragraph}</p></div>`;
function article(c,row,i,prefix,display) {
  const {id,steps,example,check,related,sources} = row;
  const { plate, interactive, introduction = '', stepsBeside = 2 } = display(c,row);
  const remaining = steps.slice(stepsBeside);
  const left = remaining.length ? remaining.map(explain).join('\n        ') : explain(example);
  const right = remaining.length ? explain(example)+'\n        ' : '';
  const links = sources.map(([title,url])=>`<li><a${url.startsWith('https:') ? '' : ' data-local'} href="${url}">${title}</a></li>`);
  const background = related.map(([topic,why])=>`<li><strong>${topic}</strong> · ${why}</li>`);
  return `${chapterOpening(id,'heading-'+id,i,row)}${introduction}
    <div class="${prefix}-stage">
      <figure class="${prefix}-plate" data-theme="dark"${interactive?' data-experiment':''}>
        ${plate}
      </figure>
      <div class="${prefix}-reading">${steps.slice(0,stepsBeside).map(explain).join('\n        ')}</div>
    </div>
    <div class="${prefix}-depth">
      <div>${left}</div>
      <div>
        ${right}<div class="${prefix}-check">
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

export function courseFields(c,cover,prefix,display) {
  const chapters = c.modules.flatMap((rows,i)=>
    rows.map((row,j)=>j===0 ? {...row,group:c.parts[i]} : row)
  );
  const menu = [...chapters,{id:'assessment',short:c.exam.short}];
  return {
    chapterMenu: chapterMenu(c,menu.map(row=>row.id),menu),
    cover,
    articles: [...chapters.map((row,i)=>article(c,row,i,prefix,display)),finalTests(c.exam,c.tests,chapters)].join('\n      ')
  };
}
