/* My home: saves the user's area, tariff and yearly use in this browser only, when they press Save */
(function () {
  'use strict';
  const { kit, say, ics } = window.HMA; const T = kit.T;
  const form = document.querySelector('[data-myhome]'); if (!form) return;
  const $ = (id) => form.querySelector('#' + id);
  const fixedBox = form.querySelector('[data-fixed]'), forget = form.querySelector('[data-forget]'), err = form.querySelector('[data-err]');
  const status = document.querySelector('[data-mh-status]'), summary = document.querySelector('[data-mh-summary]'), fixBtn = document.querySelector('[data-fix-reminder]');
  const fmt = (n) => Number(n).toLocaleString('en-GB');

  function fill(h) {
    $('mh-region').value = h ? h.region : T.area.region; $('mh-pay').value = h ? h.pay : T.area.pay;
    if (!h) return;
    $('mh-nogas').checked = h.gas === false;
    form.querySelector(`input[name=mh-tariff][value=${h.tariff === 'fixed' ? 'fixed' : 'cap'}]`).checked = true;
    const o = h.own || {}; $('mh-eu').value = o.eUnit ?? ''; $('mh-es').value = o.eSc ?? ''; $('mh-gu').value = o.gUnit ?? ''; $('mh-gs').value = o.gSc ?? '';
    $('mh-fixend').value = h.fixEnd || ''; $('mh-ek').value = h.kwh?.e ?? ''; $('mh-gk').value = h.kwh?.g ?? '';
  }
  function sync() {
    fixedBox.hidden = form.querySelector('input[name=mh-tariff]:checked').value !== 'fixed';
    const noGas = $('mh-nogas').checked;
    form.querySelectorAll('[data-gas-row]').forEach((r) => { r.hidden = noGas; });
  }
  function reminderDate(end) {
    if (!end) return null;
    const d = new Date(end + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - 42);
    const iso = d.toISOString().slice(0, 10);
    return iso > T.today ? iso : null;
  }
  function show(h) {
    forget.hidden = !h;
    document.querySelectorAll('[data-home-dot]').forEach((d) => { d.hidden = !h; });
    if (!h) { status.textContent = 'Not saved yet'; summary.textContent = 'Once you\'ve saved your details, these calculators will use them straight away.'; fixBtn.hidden = true; return; }
    const bits = [T.areaLabel()];
    bits.push(h.tariff === 'fixed' && h.own?.eUnit ? `fixed deal at ${h.own.eUnit}p electricity` : 'price cap rates');
    if (h.kwh?.e) bits.push(`${fmt(h.kwh.e)} kWh electricity`);
    if (h.gas === false) bits.push('no gas'); else if (h.kwh?.g) bits.push(`${fmt(h.kwh.g)} kWh gas`);
    status.textContent = 'Saved on this device';
    summary.textContent = 'Your calculators will now start with: ' + bits.join(', ') + '.';
    const rd = h.tariff === 'fixed' ? reminderDate(h.fixEnd) : null;
    fixBtn.hidden = !rd; if (rd) fixBtn.dataset.date = rd;
  }

  const numOrNull = (id) => { const el = $(id); if (el.value === '') { el.setAttribute('aria-invalid', 'false'); return { ok: true, v: null }; } const v = Number(el.value); const ok = Number.isFinite(v) && v >= 0; el.setAttribute('aria-invalid', String(!ok)); return { ok, v: ok ? v : null }; };
  form.addEventListener('change', sync); form.addEventListener('input', sync);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = ['mh-eu', 'mh-es', 'mh-gu', 'mh-gs', 'mh-ek', 'mh-gk'].map(numOrNull);
    if (f.some((x) => !x.ok)) { err.textContent = 'Please check the boxes in red. They need a number of zero or more.'; return; }
    err.textContent = '';
    const [eu, es, gu, gs, ek, gk] = f.map((x) => x.v);
    const fixed = form.querySelector('input[name=mh-tariff]:checked').value === 'fixed';
    const h = { v: 1, region: $('mh-region').value, pay: $('mh-pay').value, gas: !$('mh-nogas').checked, tariff: fixed ? 'fixed' : 'cap',
      own: fixed ? { eUnit: eu, eSc: es, gUnit: gu, gSc: gs } : null, kwh: { e: ek, g: gk }, fixEnd: fixed ? $('mh-fixend').value || null : null, saved: T.today };
    try {
      localStorage.setItem('hma-home', JSON.stringify(h));
      T.setArea(h.region, h.pay);
      if (h.region === 'gb' && h.pay === 'dd') localStorage.removeItem('hma-area'); else localStorage.setItem('hma-area', JSON.stringify(T.area));
      show(h); say('Saved. Every calculator will now start with your figures.');
    } catch (x) { say("Sorry, your browser wouldn't let us save. Private browsing can stop this."); }
  });
  forget.addEventListener('click', () => {
    try { localStorage.removeItem('hma-home'); localStorage.removeItem('hma-area'); } catch (x) { /* ignore */ }
    T.setArea('gb', 'dd'); form.reset(); fill(null); sync(); show(null); say("Done. We've cleared your details from this device.");
  });
  fixBtn.addEventListener('click', () => ics({ date: fixBtn.dataset.date, title: 'Energy fix ends in 6 weeks', desc: 'Your fixed energy deal ends in about six weeks. Compare a new fix with the price cap before it rolls onto a standard tariff.', url: location.origin + location.pathname.replace(/my-home\/(index\.html)?$/, 'home-energy/fixed-vs-variable-energy/') }));

  const h = kit.readHome(); fill(h); sync(); show(h);
})();
