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

  document.addEventListener('DOMContentLoaded', () => {
    const menu = document.querySelector('.language');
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
    menu.addEventListener('toggle', updateLinks);
    menu.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false;
        menu.querySelector('summary').focus();
      }
    });
    document.addEventListener('click', event => {
      if (!menu.contains(event.target)) menu.open = false;
    });
    menu.addEventListener('focusout', event => {
      if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
    });
    device.addEventListener('change', render);
    window.addEventListener('hashchange', updateLinks);
    render();
    toggle.hidden = false;
    if (layouts) layouts.hidden = false;
  });
})();
