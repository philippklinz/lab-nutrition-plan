// Lab 02 · Chapter navigation and the eight investigations around the cell model.
(() => {
  'use strict';
  const navigation = document.querySelector('.chapter-nav');
  const menu = navigation.querySelector('details');
  const menuButton = menu.querySelector('summary');
  const links = [...navigation.querySelectorAll('.directory a')];
  const sections = links.map(a => document.querySelector(a.hash));
  const position = navigation.querySelector('.reading-position');
  let active;
  function indicateChapter() {
    const limit = navigation.offsetHeight + Math.max(50, innerHeight * .1);
    const index = Math.max(0, sections.findLastIndex(section => section.getBoundingClientRect().top <= limit));
    if (active === index) return;
    active = index;
    position.textContent = links[index].textContent;
    for (const link of navigation.querySelectorAll('a')) {
      if (link.hash === links[index].hash) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  window.addEventListener('scroll', indicateChapter, { passive: true });
  window.addEventListener('resize', indicateChapter);
  document.addEventListener('click', event => {
    if (!menuButton.contains(event.target)) menu.open = false;
  });
  navigation.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menuButton.focus();
    }
  });
  navigation.addEventListener('focusout', event => {
    if (event.relatedTarget && !navigation.contains(event.relatedTarget)) menu.open = false;
  });

  function select(stage, index) {
    stage.dataset.selection = index;
    for (const button of stage.querySelectorAll('[data-view]')) {
      button.setAttribute('aria-pressed', Number(button.dataset.view) === index);
    }
    for (const panel of stage.querySelectorAll('[data-explanation]')) {
      panel.hidden = Number(panel.dataset.explanation) !== index;
    }
    for (const frame of stage.querySelectorAll('[data-frame]')) {
      frame.style.display = Number(frame.dataset.frame) === index ? 'inline' : 'none';
    }
    for (const element of stage.querySelectorAll('[data-lit]')) {
      element.classList.toggle('dim', !element.dataset.lit.includes(index));
    }
  }

  // Illustrative phases, with three meals. No interpolated physiological readings.
  function clock(stage) {
    const hour = stage.querySelector('#hour');
    const bar = stage.querySelector('.day-scale');
    const toggle = stage.querySelector('.walk-toggle');
    let walking = false;
    function update() {
      const h = hour.valueAsNumber;
      const afterMeal = [8, 13, 19].some(meal => h >= meal && h < meal + 2);
      const phase = h < 6 || h >= 22 ? 0 : h < 8 ? 1 : afterMeal ? 2 : 3;
      const time = String(h).padStart(2, '0') + ':00';
      stage.querySelector('output').value = time;
      hour.setAttribute('aria-valuetext', time);
      [...bar.children].forEach((el, i) => el.classList.toggle('now', i === h));
      select(stage, phase);
      for (const button of toggle.children) {
        button.setAttribute('aria-pressed', Number(button.dataset.walk) === Number(walking));
      }
      stage.querySelector('[data-walking]').hidden = !walking;
      // Use the existing cell lab presets where available, or its four ordinal settings.
      const code = afterMeal ? (walking ? '2211' : '2201') : (walking ? '1011' : '1001');
      stage.querySelector('.example-link').hash = 'experiment-' + code;
    }
    hour.hidden = toggle.hidden = false;
    hour.addEventListener('input', update);
    toggle.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      walking = button.dataset.walk === '1';
      update();
    });
    update();
  }

  function countAtoms(stage) {
    const input = stage.querySelector('#pairs-in');
    const feedback = stage.querySelector('.comparison');
    const counts = stage.querySelector('.counts');
    function display(target, n) {
      const dots = document.createElement('span');
      dots.className = 'atoms';
      dots.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < n; i++) dots.append(document.createElement('i'));
      target.replaceChildren(String(n), dots);
    }
    function update() {
      const pairs = input.valueAsNumber;
      stage.querySelector('output').value = pairs;
      stage.querySelector('#pairs').textContent = pairs;
      const before = [6, 12, 6 + 2 * pairs];
      const after = [6, 12, 18];
      before.forEach((value, i) => {
        display(counts.querySelector(`[data-before="${i}"]`), value);
        display(counts.querySelector(`[data-after="${i}"]`), after[i]);
      });
      const missing = after[2] - before[2];
      feedback.textContent = missing === 0 ? feedback.dataset.even
        : (missing > 0 ? feedback.dataset.low : feedback.dataset.high) + ' (' + Math.abs(missing) + ')';
      feedback.classList.toggle('balanced', missing === 0);
    }
    counts.hidden = stage.querySelector('.pair-control').hidden = false;
    input.addEventListener('input', update);
    update();
  }

  for (const stage of document.querySelectorAll('.investigation')) {
    if (stage.dataset.topic === 'day') {
      clock(stage);
      continue;
    }
    const choices = stage.querySelector('.choices');
    choices.hidden = false;
    choices.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (button) select(stage, Number(button.dataset.view));
    });
    select(stage, 0);
    if (stage.dataset.topic === 'balance') countAtoms(stage);
  }
  indicateChapter();
})();
