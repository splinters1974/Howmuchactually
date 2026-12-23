/* My home: saves the user's area, tariff and yearly use in this browser only, when they press Save */
(function () {
  'use strict';
  const { kit, say, ics } = window.HMA; const T = kit.T;
  const form = document.querySelector('[data-myhome]'); if (!form) return;
  const $ = (id) => form.querySelector('#' + id);
  const fixedBox = form.querySelector('[data-fixed]'), forget = form.querySelector('[data-forget]'), err = form.querySelector('[data-err]');
  const status = document.querySelector('[data-mh-status]'), summary = document.querySelector('[data-mh-summary]'), fixBtn = document.querySelector('[data-fix-reminder]');
  const fmt = (n) => Number(n).toLocaleString('en-GB');

  const wBox = form.querySelector('[data-mh-water]');
  if (wBox && kit.waterSelects) { wBox.insertAdjacentHTML('beforeend', kit.waterSelects('mh-wsup', 'mh-wsew', {})); kit.wireWater($('mh-wsup'), $('mh-wsew'), () => {}); }
  function fill(h) {
    $('mh-region').value = h ? h.region : T.area.region; $('mh-pay').value = h ? h.pay : T.area.pay;
    if (!h) return;
    $('mh-nogas').checked = h.gas === false;
    form.querySelector(`input[name=mh-tariff][value=${h.tariff === 'fixed' ? 'fixed' : 'cap'}]`).checked = true;
    const o = h.own || {}; $('mh-eu').value = o.eUnit ?? ''; $('mh-es').value = o.eSc ?? ''; $('mh-gu').value = o.gUnit ?? ''; $('mh-gs').value = o.gSc ?? '';
    $('mh-fixend').value = h.fixEnd || ''; $('mh-ek').value = h.kwh?.e ?? ''; $('mh-gk').value = h.kwh?.g ?? '';
    if (wBox && h.water) { $('mh-wsup').value = h.water.sup || ''; $('mh-wsew').value = h.water.sew || ''; }
    const z = h.size || {}; $('mh-type').value = z.type || ''; $('mh-beds').value = z.beds || ''; $('mh-people').value = z.people || '';
  }
  // Estimate from the home's size, anchored to Ofgem's typical homes
  const estBox = form.querySelector('[data-mh-estimate]');
  function readSize() {
    const type = $('mh-type').value, beds = Number($('mh-beds').value) || null, people = Number($('mh-people').value) || null;
    return type || beds || people ? { type: type || null, beds, people } : null;
  }
  function estimate(size) {
    if (!size || !(size.beds || size.people)) return null;
    return window.HMA.homeEstimate({ type: size.type || 'semi', beds: size.beds || size.people || 3, people: size.people || Math.min(5, size.beds || 2) });
  }
  function showEstimate() {
    const est = estimate(readSize()), noGas = $('mh-nogas').checked;
    $('mh-ek').placeholder = est ? est.elec : 2500; $('mh-gk').placeholder = est ? est.gas : 9500;
    estBox.hidden = !est; if (!est) return;
    estBox.innerHTML = 'Our guess for a home like yours: about <strong>' + fmt(est.elec) + ' kWh</strong> of electricity' + (noGas ? '' : ' and <strong>' + fmt(est.gas) + ' kWh</strong> of gas') + ' a year. That\'s based on Ofgem\'s figures for low, medium and high-use homes. How well insulated it is matters just as much, so a figure from your bill is always better.';
  }
  function sync() {
    showEstimate();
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
    const est = estimate(h.size);
    if (h.size?.beds) bits.push(`${h.size.beds}${h.size.beds >= 5 ? '+' : ''} bedroom${h.size.beds > 1 ? 's' : ''}`);
    if (h.size?.people) bits.push(`${h.size.people}${h.size.people >= 5 ? '+' : ''} ${h.size.people > 1 ? 'people' : 'person'}`);
    if (h.kwh?.e) bits.push(`${fmt(h.kwh.e)} kWh electricity`); else if (est) bits.push(`about ${fmt(est.elec)} kWh electricity (our estimate)`);
    if (h.gas === false) bits.push('no gas'); else if (h.kwh?.g) bits.push(`${fmt(h.kwh.g)} kWh gas`); else if (est) bits.push(`about ${fmt(est.gas)} kWh gas (our estimate)`);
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
      own: fixed ? { eUnit: eu, eSc: es, gUnit: gu, gSc: gs } : null, kwh: { e: ek, g: gk }, size: readSize(), water: wBox && $('mh-wsup').value ? { sup: $('mh-wsup').value, sew: $('mh-wsew').value } : null, fixEnd: fixed ? $('mh-fixend').value || null : null, saved: T.today };
    try {
      localStorage.setItem('hma-home', JSON.stringify(h));
      T.setArea(h.region, h.pay);
      if (h.region === 'gb' && h.pay === 'dd') localStorage.removeItem('hma-area'); else localStorage.setItem('hma-area', JSON.stringify(T.area));
      show(h); say('Saved. Every calculator will now start with your figures.'); window.hmaTrack && window.hmaTrack('tool_action', { calculator_id: 'my_home', action: 'save' });
    } catch (x) { say("Sorry, your browser wouldn't let us save. Private browsing can stop this."); }
  });
  forget.addEventListener('click', () => {
    try { localStorage.removeItem('hma-home'); localStorage.removeItem('hma-area'); } catch (x) { /* ignore */ }
    T.setArea('gb', 'dd'); form.reset(); fill(null); sync(); show(null); say("Done. We've cleared your details from this device."); window.hmaTrack && window.hmaTrack('tool_action', { calculator_id: 'my_home', action: 'forget' });
  });
  fixBtn.addEventListener('click', () => (window.hmaTrack && window.hmaTrack('tool_action', { calculator_id: 'my_home', action: 'calendar_reminder' }), ics({ date: fixBtn.dataset.date, title: 'Energy fix ends in 6 weeks', desc: 'Your fixed energy deal ends in about six weeks. Compare a new fix with the price cap before it rolls onto a standard tariff.', url: location.origin + location.pathname.replace(/my-home\/(index\.html)?$/, 'home-energy/fixed-vs-variable-energy/') })));

  const h = kit.readHome(); fill(h); sync(); show(h);
})();
