// The menu and the corresponding section share an ID, a number and a short title.
export const chapterNumber = index => String(index + 1).padStart(2, '0');

export function chapterMenu(copy, ids, rows) {
  if (rows.length !== ids.length || new Set(ids).size !== ids.length) {
    throw new Error('Chapter IDs and titles must match');
  }
  const links = rows.map(({ short, group }, i) => {
    const heading = group ? `<strong class="menu-group">${group}</strong>` : '';
    return `<li>${heading}<a href="#${ids[i]}"><b>${chapterNumber(i)}</b> <span>${short}</span></a></li>`;
  });
  return `
      <details class="chapter-menu" name="masthead">
        <summary class="mo-btn" data-theme="dark"><span>${copy.chapter}<span class="chapter-position"></span><span class="chapter-name"></span></span></summary>
        <nav aria-label="${copy.chapterList}">
          <ol>
            ${links.join('\n            ')}
          </ol>
        </nav>
      </details>`;
}

export function chapterOpening(id, headingId, index, row) {
  return `<section class="chapter" id="${id}" aria-labelledby="${headingId}" tabindex="-1">
    <div class="chapter-text">
      <p class="label">${chapterNumber(index)} / ${row.short}</p>
      <h2 id="${headingId}">${row.title}</h2>
      <p class="question">${row.lead}</p>
      <p>${row.body}</p>
    </div>`;
}
