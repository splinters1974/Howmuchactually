/* Shared calculator helpers used by every calculator page */
(function () {
  'use strict';
  const { isValidNumber, formatMoney } = window.HMA;
  const T = window.HMA_TARIFFS;

  function num(root, id) {
    const el = root.querySelector('#' + id);
    if (!el) return null;
    const v = el.value === '' ? NaN : Number(el.value);
    const ok = isValidNumber(v);
    el.setAttribute('aria-invalid', String(!ok));
    return ok ? v : null;
  }

  // Reads a rate picker built by rateField(); returns pence per kWh or null
  function rate(root, name) {
    const fs = root.querySelector(`[data-rate="${name}"]`);
    const fuel = fs.dataset.fuel;
    const sel = fs.querySelector(`input[name="${name}"]:checked`).value;
    fs.querySelector('.own-rate').hidden = sel !== 'own';
    if (sel === 'own') return num(root, `${name}-own-val`);
    return T[sel][fuel].unit;
  }
  const period = (root, name) => root.querySelector(`[data-rate="${name}"] input:checked`).value;

  // Runs fn on every change; fn returns false if inputs were invalid
  function bind(root, fn) {
    const err = root.querySelector('[data-err]');
    const run = () => {
      const ok = fn() !== false;
      if (err) err.textContent = ok ? '' : 'Check the highlighted boxes: numbers of zero or more only.';
    };
    root.addEventListener('input', run);
    root.addEventListener('change', run);
    root.querySelector('form')?.addEventListener('submit', (e) => e.preventDefault());
    run();
    stickyBar(root);
  }

  // Phones: keep the headline result visible while editing long forms
  function stickyBar(root) {
    const card = root.querySelector('.result-card');
    const src = root.querySelector('[data-out="month"]') || root.querySelector('[data-out="verdict"]');
    if (!card || !src || !('IntersectionObserver' in window)) return;
    const bar = document.createElement('div');
    bar.className = 'sticky-result'; bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<span></span><button type="button" tabindex="-1">See result</button>';
    document.body.appendChild(bar);
    const label = src.dataset.out === 'month' ? 'This month: ' : '';
    const sync = () => { bar.firstChild.textContent = label + src.textContent.trim(); };
    sync(); root.addEventListener('input', sync); root.addEventListener('change', sync);
    bar.querySelector('button').addEventListener('click', () => card.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    let formSeen = false;
    new IntersectionObserver((es) => es.forEach((e) => { if (e.target === card) bar.classList.toggle('on', !e.isIntersecting && formSeen); else formSeen = e.isIntersecting || formSeen; }))
      .observe(card);
    const formObs = new IntersectionObserver((es) => { formSeen = es[0].isIntersecting; bar.classList.toggle('on', formSeen && !cardVisible()); });
    formObs.observe(root.querySelector('form'));
    function cardVisible() { const r = card.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }
  }

  const out = (root, k, html) => { const el = root.querySelector(`[data-out="${k}"]`); if (el) el.innerHTML = html; };
  const m = (p, o) => formatMoney(p, o);
  const anyNull = (o) => Object.values(o).some((v) => v === null);

  // Rows of [label, multiplier] applied to per-unit costs
  function table(root, rows, costs) {
    out(root, 'table', rows.map(([l, k]) => `<tr><td>${l}</td>${costs.map((c) => `<td>${m(c * k)}</td>`).join('')}</tr>`).join(''));
  }

  // From 1 Jan 2027 default every rate picker to the Jan–Mar period
  if (T.active === 'next') document.querySelectorAll('input[type=radio][value=next]').forEach((r) => { r.checked = true; });

  window.HMA.kit = { num, rate, period, bind, out, m, anyNull, table, T };
})();
