// Local pages use URL parameters only. No account or browser storage.
(() => {
  'use strict';

  const page = document.documentElement;
  const device = window.matchMedia('(prefers-color-scheme: dark)');
  const url = new URL(location.href);
  const preferred = url.searchParams.get('theme');
  let theme = ['light', 'dark'].includes(preferred) ? preferred : null;
  let view = url.searchParams.get('view') === 'list' ? 'list' : 'grid';
  const getTheme = () => theme || (device.matches ? 'dark' : 'light');
  page.dataset.theme = getTheme();

  // Keep the address of the last explicit jump intact while the reader scrolls.
  function trackChapter(masthead, menu) {
    const links = [...menu.querySelectorAll('nav a')];
    const sections = links.map(link => document.getElementById(link.hash.slice(1)));
    const number = menu.querySelector('.chapter-position');
    const name = menu.querySelector('.chapter-name');
    const list = menu.querySelector('nav');
    let active;
    function update() {
      const threshold = masthead.offsetHeight + Math.max(48, innerHeight * .1);
      const index = Math.max(0, sections.findLastIndex(section =>
        section.getBoundingClientRect().top <= threshold));
      if (index === active) return;
      links[active]?.removeAttribute('aria-current');
      active = index;
      const link = links[index];
      link.setAttribute('aria-current', 'location');
      number.textContent = ' ' + link.querySelector('b').textContent;
      name.textContent = ' · ' + link.querySelector('span').textContent;
    }
    menu.addEventListener('toggle', () => {
      if (!menu.open) return;
      const current = links[active];
      list.scrollTop = current.offsetTop - (list.clientHeight - current.offsetHeight) / 2;
    });
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('pageshow', update);
    const observer = new ResizeObserver(update);
    for (const section of sections) observer.observe(section);
    update();
  }

  document.addEventListener('DOMContentLoaded', () => {
    const masthead = document.querySelector('.masthead');
    const language = masthead.querySelector('.language');
    const chapters = masthead.querySelector('.chapter-menu');
    const toggle = document.querySelector('.theme');
    const layouts = document.querySelector('.switch');
    const catalog = document.querySelector('.learning .catalog');

    function updateLinks() {
      for (const link of document.querySelectorAll('.language a, a[data-local]')) {
        const destination = new URL(link.href);
        destination.search = url.search;
        if (link.hasAttribute('hreflang')) destination.hash = location.hash;
        link.href = destination.href;
      }
    }

    function render() {
      page.dataset.theme = getTheme();
      toggle.setAttribute('aria-pressed', String(getTheme() === 'dark'));
      catalog?.classList.toggle('compact', view === 'list');
      for (const button of layouts?.querySelectorAll('button') ?? []) {
        button.setAttribute('aria-pressed', String(button.dataset.view === view));
      }
      updateLinks();
    }

    function changePreference(key, value) {
      url.searchParams.set(key, value);
      url.hash = location.hash;
      try {
        history.replaceState(null, '', url);
      } catch {
        // Local file previews can restrict URL changes.
      }
      render();
    }

    toggle.addEventListener('click', () => {
      theme = getTheme() === 'dark' ? 'light' : 'dark';
      changePreference('theme', theme);
    });
    layouts?.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      view = button.dataset.view;
      changePreference('view', view);
    });
    language.addEventListener('toggle', updateLinks);
    for (const menu of masthead.querySelectorAll('details')) {
      menu.addEventListener('keydown', event => {
        if (event.key === 'Escape' && menu.open) {
          menu.open = false;
          menu.querySelector('summary').focus();
        }
      });
      document.addEventListener('click', event => {
        if (!menu.contains(event.target) || event.target.closest('a')) menu.open = false;
      });
      menu.addEventListener('focusout', event => {
        if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
      });
    }
    if (chapters) trackChapter(masthead, chapters);
    device.addEventListener('change', render);
    window.addEventListener('hashchange', updateLinks);
    render();
    toggle.hidden = false;
    if (layouts) layouts.hidden = false;
  });
})();
