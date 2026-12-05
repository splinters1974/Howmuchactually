/* Homepage tools: bill change and flagship home running costs */
(function () {
  'use strict';
  const { billChange, applianceCost, formatMoney, isValidNumber } = window.HMA;
  const T = window.HMA_TARIFFS;

  // ---------- Bill change ----------
  const bc = document.querySelector('[data-bill-calc]');
  if (bc) {
    const e = bc.querySelector('#bc-e');
    const g = bc.querySelector('#bc-g');
    const noGas = bc.querySelector('#bc-nogas');
    const out = (k) => bc.querySelector(`[data-out="${k}"]`);

    function read(input) {
      const err = input.closest('div').parentElement.querySelector('.field-error');
      const v = input.value === '' ? NaN : Number(input.value);
      const ok = isValidNumber(v);
      err.textContent = ok ? '' : 'Enter a number of zero or more';
      input.setAttribute('aria-invalid', String(!ok));
      return ok ? v : null;
    }

    function run() {
      g.disabled = noGas.checked;
      const elecKwh = read(e);
      const gasKwh = noGas.checked ? 0 : read(g);
      if (elecKwh === null || gasKwh === null) return;
      const r = billChange({ elecKwh, gasKwh, hasGas: !noGas.checked, from: T.current, to: T.next });
      out('before').textContent = formatMoney(r.before.total, { whole: true });
      out('after').textContent = formatMoney(r.after.total, { whole: true });
      const perMonth = r.diff / 12;
      out('headline').innerHTML = r.diff >= 0
        ? `If January's prices lasted all year, that's about <strong>${formatMoney(perMonth)}</strong> more a month (${(r.pct * 100).toFixed(0)}%).`
        : `That's about <strong>${formatMoney(-perMonth)}</strong> less a month.`;
    }
    [e, g, noGas].forEach((el) => el.addEventListener('input', run));
    bc.addEventListener('input', run);
    run();
    // Area-dependent labels on the rate table
    const paintTable = () => {
      document.querySelectorAll('[data-pct]').forEach((el) => { const f = el.dataset.pct; const pc = (T.next[f].unit / T.current[f].unit - 1) * 100; el.textContent = `${pc >= 0 ? '+' : ''}${Math.round(pc)}%`; });
      const nm = document.querySelector('[data-area-name]'); if (nm) nm.textContent = T.areaLabel();
    };
    paintTable(); bc.addEventListener('input', paintTable);
  }

  // ---------- Flagship: home running costs ----------
  const fl = document.querySelector('[data-flagship]');
  if (!fl) return;

  // Illustrative defaults from the brief. Hours are per month. Rated power, not measured.
  const APPLIANCES = [
    { id: 'heater', name: 'Electric heater', watts: 2000, hours: 80, on: true },
    { id: 'shower', name: 'Electric shower', watts: 9000, hours: 4.5, on: true },
    { id: 'dryer', name: 'Tumble dryer', watts: 2500, hours: 12, on: true },
    { id: 'dehum', name: 'Dehumidifier', watts: 250, hours: 100, on: true },
    { id: 'airfryer', name: 'Air fryer', watts: 1500, hours: 12.5, on: true },
    { id: 'blanket', name: 'Electric blanket', watts: 120, hours: 90, on: true },
    { id: 'kettle', name: 'Kettle', watts: 3000, hours: 3, on: false },
    { id: 'telly', name: 'TV', watts: 100, hours: 120, on: false }
  ];

  const list = fl.querySelector('[data-appliances]');
  list.innerHTML = APPLIANCES.map((a) => `
    <div class="appliance${a.on ? '' : ' off'}" data-id="${a.id}">
      <label class="check"><input type="checkbox" ${a.on ? 'checked' : ''} data-on>
        <span>${a.name}<span class="meta">${a.watts >= 1000 ? (a.watts / 1000) + ' kW' : a.watts + ' W'} rated</span></span></label>
      <div class="input-unit"><label class="sr-only" for="h-${a.id}">${a.name} hours per month</label>
        <input id="h-${a.id}" type="number" inputmode="decimal" min="0" step="0.5" value="${a.hours}" data-hours><span>hrs/mo</span></div>
    </div>`).join('');

  const ownWrap = fl.querySelector('#fl-own-wrap');
  const ownRate = fl.querySelector('#fl-own-rate');

  function rate() {
    const sel = fl.querySelector('input[name="fl-rate"]:checked').value;
    ownWrap.hidden = sel !== 'own';
    if (sel === 'own') { const v = Number(ownRate.value); return isValidNumber(v) && ownRate.value !== '' ? v : null; }
    return T[sel].electricity.unit;
  }

  function run() {
    const p = rate();
    const rows = [];
    APPLIANCES.forEach((a) => {
      const row = list.querySelector(`[data-id="${a.id}"]`);
      const on = row.querySelector('[data-on]').checked;
      row.classList.toggle('off', !on);
      const h = Number(row.querySelector('[data-hours]').value);
      if (!on || p === null || !isValidNumber(h)) return;
      rows.push({ name: a.name, pounds: applianceCost({ watts: a.watts, hours: h, pencePerKwh: p }).pounds });
    });
    const month = rows.reduce((s, r) => s + r.pounds, 0);
    fl.querySelector('[data-out="month"]').textContent = p === null ? '–' : formatMoney(month);
    fl.querySelector('[data-out="year"]').textContent = p === null ? '–' : formatMoney(month * 12, { whole: true });
    rows.sort((a, b) => b.pounds - a.pounds);
    const max = rows[0] ? rows[0].pounds : 1;
    fl.querySelector('[data-bars]').innerHTML = rows.map((r) => `
      <li><span>${r.name}</span><span class="track" aria-hidden="true"><span class="fill" style="width:${max ? (r.pounds / max) * 100 : 0}%"></span></span><span class="v">${formatMoney(r.pounds)}</span></li>`).join('');
  }
  fl.addEventListener('input', run);
  fl.addEventListener('change', run);
  run();
})();
