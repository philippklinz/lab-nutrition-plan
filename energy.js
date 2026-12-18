// Lab 03 · Each experiment runs in memory. Only the chapter has a URL fragment.
(() => {
  'use strict';
  const model = EnergyModel;
  const byId = id => document.getElementById(id);
  const number = id => byId(id).valueAsNumber;
  const action = id => document.querySelector(`[data-action="${id}"]`);
  const locale = document.documentElement.lang === 'de' ? 'de-DE' : 'en-GB';
  const formats = new Map();

  function fmt(value, digits = 1) {
    if (!formats.has(digits)) {
      formats.set(digits, new Intl.NumberFormat(locale, { maximumFractionDigits: digits }));
    }
    const clean = Math.abs(value) < .5 * 10 ** -digits ? 0 : value;
    return formats.get(digits).format(clean).replace('-', '−');
  }
  const signed = n => (n >= .05 ? '+' : '') + fmt(n);
  const kcal = n => fmt(n) + ' kcal';
  const watt = n => fmt(n) + ' W';
  function show(key, value) {
    document.querySelector(`[data-value="${key}"]`).textContent = value;
  }
  function bar(key, percent) {
    document.querySelector(`[data-bar="${key}"]`).style.width = percent + '%';
  }
  function trace(id, ...rows) {
    document.querySelector(`[data-trace="${id}"]`).replaceChildren(...rows.map(text => {
      const row = document.createElement('p');
      row.textContent = text;
      return row;
    }));
  }

  // Every plot uses its actual CSS width, so labels stay legible on a phone.
  // All SVG coordinates and tick labels below come from numeric calculations.
  function plot(svg, { ticks, limit, days = false, draw }) {
    const width = Math.max(220, svg.clientWidth);
    const left = days ? 60 : 38;
    const bottom = 219;
    const right = width - 18;
    const x = t => left + (right - left) * t / (days ? 7 : 24);
    const y = v => bottom - 190 * (v - ticks[0]) / (limit - ticks[0]);
    const grid = ticks.map(v => `<path d="M${left} ${y(v)}H${right}"/>
      <text x="${left - 7}" y="${y(v) + 4}" text-anchor="end">${fmt(v, 0)}</text>`);
    const step = days ? 1 : width < 380 ? 6 : width < 560 ? 4 : 2;
    for (let t = 0; t <= (days ? 7 : 24); t += step) {
      grid.push(`<path d="M${x(t)} 29V${bottom}"/>
        <text x="${x(t)}" y="240" text-anchor="middle">${t}</text>`);
    }
    svg.setAttribute('viewBox', `0 0 ${width} 250`);
    svg.innerHTML = `<g class="grid">${grid.join('')}</g>
      <text x="${left}" y="16">${days ? 'kcal' : 'W'}</text>
      <text x="${width - 1}" y="240" text-anchor="end">${days ? 'd' : 'h'}</text>
      <path d="M${left} ${y(0)}H${right}" stroke="#789ca4"/>${draw(x, y)}`;
  }

  function power() {
    const p = number('watts');
    const hours = number('hours');
    const joules = p * hours * 3600;
    plot(byId('rectangle'), {
      ticks: [0, 100, 200, 300, 400, 500], limit: 500,
      draw: (x, y) => `<path class="area" d="M${x(0)} ${y(0)}V${y(p)}H${x(hours)}V${y(0)}"/>
        <circle class="point" cx="${x(hours)}" cy="${y(p)}" r="4"/>`
    });
    show('wh', fmt(p * hours) + ' Wh');
    show('kcal', kcal(model.toKcal(p, hours)));
    show('joules', `${watt(p)} · ${fmt(hours)} h = ${fmt(joules)} J`);
    const unit = byId('unit').value;
    for (const [symbol, factor] of Object.entries(model.units)) {
      const converted = number('quantity') * model.units[unit] / factor;
      const result = converted > 0 && converted < .000001
        ? converted.toExponential(3).replace('.', locale === 'de-DE' ? ',' : '.') : fmt(converted, 8);
      show('in-' + symbol, byId('quantity').validity.valid ? result : '—');
    }
    trace('power',
      `t = ${fmt(hours)} h · 3 600 s/h = ${fmt(hours * 3600)} s`,
      `E = ${fmt(p)} J/s · ${fmt(hours * 3600)} s = ${fmt(joules)} J`,
      `${fmt(joules)} J / 3 600 J/Wh = ${fmt(p * hours)} Wh = ${fmt(p * hours / 1000, 4)} kWh`,
      `${fmt(joules)} J / 4 184 J/kcal ≈ ${kcal(model.toKcal(p, hours))}`);
  }

  function boundary() {
    const input = number('supply');
    const work = number('external');
    const heat = number('thermal');
    const diff = model.exchange(input, work, heat);
    const graph = byId('exchange');
    const mode = diff === 0 ? 'even' : diff > 0 ? 'gain' : 'loss';
    graph.dataset.mode = mode;
    graph.style.setProperty('--work', 100 * work / (work + heat) + '%');
    show('incoming', kcal(input));
    show('external', kcal(work));
    show('thermal', kcal(heat));
    show('direction', graph.dataset[mode]);
    show('stored', signed(diff) + ' kcal');
    trace('boundary', `ΔE = ${kcal(input)} − ${kcal(work)} − ${kcal(heat)} = ${signed(diff)} kcal`,
      `ΔE = ${signed(diff)} kcal · 4 184 J/kcal ≈ ${fmt(diff * 4184 / 1e6, 3)} MJ`);
  }

  let selected = 'brain';
  let perKg = false;
  function organs() {
    const field = perKg ? 'rate' : 'daily';
    const peak = Math.max(...model.tissues.map(t => t[field]));
    for (const tissue of model.tissues) {
      const id = tissue.id;
      const active = selected === id;
      document.querySelector(`[data-organ="${id}"]`).setAttribute('aria-pressed', active);
      document.querySelector(`[data-tissue="${id}"]`).classList.toggle('selected', active);
      document.querySelector(`[data-about="${id}"]`).hidden = !active;
      show('rate-' + id, fmt(tissue[field]) + (perKg ? ' kcal/(kg·d)' : ' kcal/d'));
      bar('rate-' + id, 100 * tissue[field] / peak);
    }
    action('total').setAttribute('aria-pressed', !perKg);
    action('specific').setAttribute('aria-pressed', perKg);
    const { mass, rate, daily } = model.tissues.find(t => t.id === selected);
    const share = daily / model.tissueTotal * 100;
    show('kg', fmt(mass) + ' kg');
    show('specific', fmt(rate) + ' kcal/(kg·d)');
    show('share', fmt(share) + ' %');
    show('tissueSum', kcal(model.tissueTotal) + '/d');
    trace('organs',
      `${fmt(mass)} kg · ${fmt(rate)} kcal/(kg·d) = ${kcal(daily)}/d`,
      `∑ = (${model.tissues.map(t => fmt(t.daily)).join(' + ')}) kcal/d = ${kcal(model.tissueTotal)}/d`,
      `${kcal(daily)}/d / (${kcal(model.tissueTotal)}/d) · 100 % ≈ ${fmt(share)} %`);
  }

  // Only the Schofield estimate is the baseline of the schedule.
  let basal;
  function rest() {
    const [age, mass, height] = ['age', 'mass', 'height'].map(number);
    const est = model.resting({ age, mass, height, sex: byId('sex').value });
    basal = est.basal;
    show('basal', kcal(basal) + '/d');
    show('basalW', watt(model.watts(basal)));
    show('resting', kcal(est.mifflin) + '/d');
    show('restW', watt(model.watts(est.mifflin)));
    trace('rest',
      `Schofield · (${fmt(est.a, 3)} · ${mass} + ${fmt(est.b)}) kcal/d = ${fmt(basal, 3)} kcal/d`,
      `Mifflin–St Jeor · (10 · ${mass} + ${fmt(6.25, 2)} · ${height} − 5 · ${age} ${est.c < 0 ? '− 161' : '+ 5'}) kcal/d = ${fmt(est.mifflin, 2)} kcal/d`,
      `${fmt(basal, 3)} kcal/d · 4 184 J/kcal / (86 400 s/d) ≈ ${watt(model.watts(basal))}`);
    schedule();
  }

  function cycling() {
    const [crank, efficiency, minutes] = ['crank', 'efficiency', 'minutes'].map(number);
    const result = model.cycling(crank, efficiency, minutes);
    bar('crank', efficiency);
    bar('waste', 100 - efficiency);
    show('crank', watt(crank));
    show('waste', watt(result.heat));
    show('metabolic', watt(result.metabolic));
    show('ride', kcal(result.kcal));
    trace('cycling',
      `η = ${efficiency} % = ${fmt(efficiency / 100, 2)}`,
      `${watt(crank)} / ${fmt(efficiency / 100, 2)} ≈ ${watt(result.metabolic)}`,
      `${watt(result.metabolic)} − ${watt(crank)} ≈ ${watt(result.heat)}`,
      `${watt(result.metabolic)} · ${fmt(minutes * 60)} s / (4 184 J/kcal) ≈ ${kcal(result.kcal)}`);
  }

  const macros = Object.keys(model.nutrients);
  function food() {
    const grams = Object.fromEntries(macros.map(key => [key, number(key)]));
    const { parts, energy, lo, hi } = model.meal(grams);
    const rows = parts.map(({ id, energy: amount }) => {
      bar('meal-' + id, energy ? 100 * amount / energy : 0);
      show('meal-' + id, kcal(amount));
      const [factor, low, high] = model.nutrients[id];
      return `${grams[id]} g · ${factor} kcal/g = ${kcal(amount)}  (× ${fmt(low * 100)}–${fmt(high * 100)} %)`;
    });
    show('meal', kcal(energy));
    show('cost', fmt(lo, 2) + '–' + fmt(hi, 2) + ' kcal');
    trace('food', ...rows, ...['lo', 'hi'].map(key =>
      `∑ = (${parts.map(p => fmt(p[key], 2)).join(' + ')}) kcal = ${fmt(key === 'lo' ? lo : hi, 2)} kcal`));
  }

  let slots = model.schedule();
  let day;
  const periodRows = byId('period-rows');
  const times = [...byId('from').options].map(option => option.text).concat('24:00');
  const names = Object.fromEntries([...byId('activity').options].map(o => [o.value, o.text]));
  const periodTitle = p => `${times[p.start]}–${times[p.end]}`;
  function timeline() {
    const peak = Math.max(...day.periods.map(p => p.power));
    const step = Math.max(25, Math.ceil(peak / 100) * 25);
    const ticks = [0, 1, 2, 3, 4].map(i => step * i);
    const start = Number(byId('from').value);
    const end = Number(byId('until').value);
    plot(byId('timeline'), {
      ticks, limit: step * 4,
      draw(x, y) {
        const path = day.periods.map(p => `V${y(p.power)}H${x(p.end / 2)}`).join('');
        const focus = end > start ? `<rect class="window" x="${x(start / 2)}" y="29"
          width="${x(end / 2) - x(start / 2)}" height="190"/>` : '';
        const panels = day.periods.map(p => `<rect data-slot="${p.start}" x="${x(p.start / 2)}" y="29"
          width="${x(p.end / 2) - x(p.start / 2)}" height="190"><title>${periodTitle(p)} · ${names[p.id]} · ${watt(p.power)}</title></rect>`);
        return `<path class="area" d="M${x(0)} ${y(0)}${path}V${y(0)}"/>
          <path class="mean" d="M${x(0)} ${y(day.average)}H${x(24)}"/>${focus}${panels.join('')}`;
      }
    });
  }

  function preview(apply = false) {
    const start = Number(byId('from').value);
    const end = Number(byId('until').value);
    const text = document.querySelector('.proposal').dataset;
    action('apply').disabled = start >= end;
    if (start >= end) {
      show('proposal', text.error);
    } else {
      const proposed = model.change(slots, start, end, byId('activity').value);
      const delta = model.day(basal, proposed).total - day.total;
      if (apply) {
        slots = proposed;
        schedule();
      }
      show('proposal', `${apply ? text.applied : text.forecast} · ${signed(delta)} kcal`);
    }
    timeline();
  }

  function schedule() {
    day = model.day(basal, slots);
    const difference = day.total - model.day(basal, model.schedule()).total;
    show('baseDay', kcal(basal) + '/d');
    show('daily', kcal(day.total));
    show('mean', watt(day.average));
    show('pal', fmt(day.pal, 3));
    show('difference', signed(difference) + ' kcal');
    periodRows.replaceChildren(...day.periods.map(p => {
      const row = document.createElement('tr');
      const edit = document.createElement('button');
      edit.type = 'button';
      edit.textContent = periodTitle(p);
      edit.dataset.slot = p.start;
      edit.setAttribute('aria-label', periodRows.dataset.edit + ' · ' + edit.textContent + ' · ' + names[p.id]);
      row.insertCell().append(edit);
      for (const value of [names[p.id], fmt(p.factor), fmt(p.power), fmt(p.kcal)]) {
        row.insertCell().textContent = value;
      }
      return row;
    }));
    const first = day.periods[0];
    trace('schedule',
      `${periodTitle(first)} · ${watt(first.power)} · ${fmt(first.hours * 3600)} s / (4 184 J/kcal) ≈ ${kcal(first.kcal)}`,
      `∑ (PAR · Δt) = (${day.periods.map(p => fmt(p.factor) + ' × ' + fmt(p.hours)).join(' + ')}) h = ${fmt(day.weighted, 2)} h`,
      `PAL = ${fmt(day.weighted, 2)} h / 24 h ≈ ${fmt(day.pal, 5)}`,
      `E ≈ ${fmt(basal, 3)} kcal/d · ${fmt(day.pal, 5)} · 1 d ≈ ${kcal(day.total)}`,
      `P = E / t ≈ ${kcal(day.total)} · 4 184 J/kcal / 86 400 s ≈ ${watt(day.average)}`);
    preview();
    balance();
  }

  const weekInputs = [...document.querySelectorAll('.week-inputs input')];
  // Retain full precision on equalisation until each individual value is edited.
  const unrounded = new Map();
  function fillWeek(equal) {
    const intake = equal ? day.total : number('all-days');
    unrounded.clear();
    for (const field of weekInputs) {
      field.value = equal ? intake.toFixed(2) : intake;
      if (equal) unrounded.set(field, intake);
    }
    balance();
  }
  function balance() {
    action('uniform').disabled = !byId('all-days').validity.valid;
    const intakes = weekInputs.map((field, i) => {
      const value = field.validity.valid ? unrounded.get(field) ?? field.valueAsNumber : NaN;
      show('balance-' + i, Number.isFinite(value) ? signed(value - day.total) : '—');
      return value;
    });
    const sum = intakes.reduce((a, b) => a + b, 0);
    const valid = Number.isFinite(sum);
    const points = valid ? model.balance(intakes, day.total) : [];
    const net = points.at(-1);
    const peak = Math.max(1, ...points.map(Math.abs));
    const unit = 10 ** Math.floor(Math.log10(peak));
    const limit = Math.max(2, Math.ceil(peak / unit) * unit);
    plot(byId('week'), {
      ticks: [-limit, -limit / 2, 0, limit / 2, limit], limit, days: true,
      draw(x, y) {
        if (!valid) return '';
        const pointsText = points.map((n, i) => `${x(i)},${y(n)}`).join(' ');
        const dots = points.map((n, i) => `<circle class="point" cx="${x(i)}" cy="${y(n)}" r="4"><title>${signed(n)} kcal</title></circle>`);
        return `<polyline class="curve" points="${pointsText}"/>${dots.join('')}`;
      }
    });
    show('repeat', kcal(day.total));
    show('sevenIn', valid ? kcal(sum) : '—');
    show('sevenOut', kcal(day.total * 7));
    show('sevenNet', valid ? signed(net) + ' kcal' : '—');
    trace('balance', valid ? `∑ = (${intakes.map(n => fmt(n, 2)).join(' + ')}) kcal ≈ ${kcal(sum)}` : '—',
      `7 · ${kcal(day.total)} ≈ ${kcal(7 * day.total)}`,
      valid ? `ΔE ≈ ${kcal(sum)} − ${kcal(7 * day.total)} ≈ ${signed(net)} kcal` : '—');
  }

  function readings(form) {
    for (const slider of form.querySelectorAll('input[type="range"]')) {
      const text = fmt(slider.valueAsNumber) + ' ' + slider.dataset.unit;
      slider.previousElementSibling.value = text;
      slider.setAttribute('aria-valuetext', text);
    }
  }

  const refresh = { power, boundary, organs, rest, cycling, food, schedule, balance };
  for (const form of document.querySelectorAll('.experiment')) {
    const id = form.dataset.lab;
    function reset() {
      form.reset();
      if (id === 'schedule') slots = model.schedule();
      if (id === 'balance') unrounded.clear();
      if (id === 'organs') {
        selected = 'brain';
        perKg = false;
      }
      readings(form);
      refresh[id]();
    }
    form.addEventListener('submit', event => event.preventDefault());
    form.addEventListener('input', ({ target }) => {
      readings(form);
      unrounded.delete(target);
      if (id === 'schedule') preview();
      else refresh[id]();
    });
    form.querySelector('[data-action="reset"]').addEventListener('click', reset);
    form.hidden = false;
    reset();
  }
  byId('organs').addEventListener('click', event => {
    const choice = event.target.closest('[data-organ], [data-tissue]');
    if (!choice) return;
    selected = choice.dataset.organ || choice.dataset.tissue;
    organs();
  });
  for (const mode of ['specific', 'total']) {
    action(mode).addEventListener('click', () => {
      perKg = mode === 'specific';
      organs();
    });
  }
  for (const [preset, values] of Object.entries({ mix: [85, 20, 20], rich: [55, 50, 20] })) {
    action(preset).addEventListener('click', () => {
      macros.forEach((id, i) => { byId(id).value = values[i]; });
      readings(byId('carbs').form);
      food();
    });
  }
  byId('schedule').addEventListener('click', event => {
    const slot = event.target.closest('[data-slot]');
    if (!slot) return;
    const p = day.periods.find(item => item.start === Number(slot.dataset.slot));
    byId('from').value = p.start;
    byId('until').value = p.end;
    byId('activity').value = p.id;
    preview();
    if (slot.tagName === 'BUTTON') byId('activity').focus();
  });
  action('apply').addEventListener('click', () => preview(true));
  action('equal').addEventListener('click', () => fillWeek(true));
  action('uniform').addEventListener('click', () => fillWeek(false));

  for (const controls of document.querySelectorAll('[data-adjust]')) {
    const id = controls.dataset.adjust;
    const plate = controls.closest('figure');
    const inputs = controls.querySelectorAll('input');
    const digits = model.controls[id].digits ?? 3;
    function update() {
      const parameters = {};
      for (const input of inputs) {
        parameters[input.dataset.key] = input.valueAsNumber;
        const label = fmt(input.valueAsNumber,digits)+' '+input.dataset.unit;
        input.previousElementSibling.value = label;
        input.setAttribute('aria-valuetext',label);
      }
      const result = model.investigations[id](parameters);
      for (const span of plate.querySelectorAll('[data-reading]')) {
        span.textContent = fmt(result[span.dataset.reading],digits);
      }
      plate.querySelector('[data-motion]').innerHTML = EnergyCharts[id](parameters,result);
    }
    controls.addEventListener('input',update);
    controls.querySelector('[data-initial]').addEventListener('click',()=>{
      for (const input of inputs) input.value = input.defaultValue;
      update();
    });
    controls.hidden = false;
    update();
  }

  const resize = new ResizeObserver(entries => {
    for (const { target } of entries) {
      ({ rectangle: power, timeline, week: balance })[target.id]();
    }
  });
  document.querySelectorAll('.plot').forEach(svg => resize.observe(svg));
})();
