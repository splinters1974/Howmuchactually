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

  // Gas price that goes with a rate picker: the period chosen, or today's price cap when someone types their own electricity rate
  const gasFor = (root, name) => { const sel = period(root, name); return T[sel === 'own' ? T.active : sel].gas.unit; };

  // Runs fn on every change; fn returns false if inputs were invalid
  function bind(root, fn) {
    const err = root.querySelector('[data-err]');
    let lastRes;
    const run = () => {
      const res = fn(); lastRes = res;
      if (err) err.textContent = typeof res === 'string' ? res : res === false ? 'Please check the boxes in red. They need a number of zero or more.' : '';
      autoCheck(root);
    };
    // Analytics: one "started" and one "completed" per calculator per page view. Only the calculator's name is sent,
    // never what was typed or the result. Completed = a valid result 2 seconds after the person last changed something.
    const calcId = calcIdOf(root);
    let started = false, completed = false, timer = null;
    const track = (n) => window.hmaTrack && window.hmaTrack(n, { calculator_id: calcId });
    const touched = (e) => {
      if (!e.isTrusted) return;
      if (!started) { started = true; track('calculator_start'); }
      clearTimeout(timer);
      if (!completed) timer = setTimeout(() => { if (lastRes !== false && typeof lastRes !== 'string') { completed = true; track('calculation_complete'); } }, 2000);
    };
    root.addEventListener('input', touched);
    root.addEventListener('change', touched);
    root.addEventListener('input', run);
    root.addEventListener('change', run);
    root.querySelector('form')?.addEventListener('submit', (e) => e.preventDefault());
    run();
    stickyBar(root);
  }

  // Gentle check for typing slips: a figure ten times bigger than where we started is usually an extra zero.
  // The sums still run; we just say so in the result, beside the answer.
  function autoCheck(root) {
    if (root.querySelector('[data-out="check"]')) return; // page has its own checks
    const card = root.querySelector('.result-card'); if (!card) return;
    let note = card.querySelector('[data-auto-check]');
    if (!note) {
      note = document.createElement('p'); note.className = 'check-note'; note.setAttribute('data-auto-check', ''); note.setAttribute('role', 'status');
      const v = card.querySelector('[data-out="verdict"]'); (v ? v : card.firstElementChild).insertAdjacentElement('afterend', note);
    }
    const odd = [...root.querySelectorAll('form input[type=number]')].filter((el) => {
      if (el.closest('[hidden]') || el.disabled) return false;
      const d = parseFloat(el.defaultValue), v = parseFloat(el.value);
      return d > 0 && v >= d * 10;
    });
    if (!odd.length) { note.textContent = ''; return; }
    const lab = (el) => (root.querySelector(`label[for="${el.id}"]`)?.textContent || 'one of your figures').trim().toLowerCase();
    note.textContent = odd.length === 1
      ? `Your figure for "${lab(odd[0])}" is much higher than usual. If that's right, no problem. If not, check for an extra zero.`
      : `A few of your figures are much higher than usual (${odd.slice(0, 3).map(lab).join(', ')}). If they're right, no problem. If not, check for an extra zero.`;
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
    // Hide the bar while the answer is still an instruction like "Enter your rates"
    const sync = () => { const t = src.textContent.trim().split(/(?<=\.)\s/)[0]; bar.firstChild.textContent = label + t; bar.toggleAttribute('data-empty', /^(Enter|Put in|Add|Fill in)\b/.test(t)); };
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


  // ---------- My home (saved only when the user presses Save on /uk/my-home/) ----------
  // Shape: { v:1, region, pay, gas, tariff:'cap'|'fixed', own:{eUnit,eSc,gUnit,gSc}, kwh:{e,g}, size:{type,beds,people}|null, fixEnd, saved }
  function readHome() { try { const h = JSON.parse(localStorage.getItem('hma-home') || 'null'); return h && h.v === 1 ? h : null; } catch (e) { return null; } }
  const home = readHome();

  // ---------- Share links: inputs travel in the #hash, which browsers never send to a server ----------
  function controls(form) { return [...form.querySelectorAll('input,select,textarea')].filter((el) => (el.id || el.name) && !el.closest('[data-no-share]')); }
  function encodeInputs(form) {
    const p = new URLSearchParams(); p.set('v', '1');
    controls(form).forEach((el) => {
      if (el.type === 'radio') { if (el.checked && !el.defaultChecked) p.set(el.name, el.value); return; }
      if (el.type === 'checkbox') { if (el.checked !== el.defaultChecked) p.set(el.id, el.checked ? '1' : '0'); return; }
      if (el.tagName === 'SELECT') { const d = [...el.options].find((o) => o.defaultSelected) || el.options[0]; if (d && el.value !== d.value) p.set(el.id, el.value); return; }
      if (el.value !== el.defaultValue) p.set(el.id, el.value);
    });
    if (T.area.region !== 'gb' || T.area.pay !== 'dd') { p.set('area', T.area.region); p.set('pay', T.area.pay); }
    return p.toString();
  }
  function applyInputs(form, p) {
    p.forEach((val, key) => {
      if (key === 'v' || key === 'area' || key === 'pay') return;
      const radio = form.querySelector(`input[type=radio][name="${CSS.escape(key)}"][value="${CSS.escape(val)}"]`);
      if (radio) { radio.checked = true; return; }
      const el = form.querySelector('#' + CSS.escape(key));
      if (!el) return;
      if (el.type === 'checkbox') el.checked = val === '1'; else el.value = val;
    });
  }
  function shareParams() {
    const h = location.hash.slice(1);
    if (!/(^|&)v=1(&|$)/.test(h)) return null;
    return new URLSearchParams(h);
  }

  // Prefill order: shared link, then saved home, then page defaults
  const calcRoot = document.querySelector('[data-calc], [data-bill-calc]');
  const shared = shareParams();
  let usedHome = false, usedEstimate = false, usedPeople = false;
  if (shared && shared.get('area')) T.setArea(shared.get('area'), shared.get('pay'));
  if (calcRoot) {
    const form = calcRoot.querySelector('form') || calcRoot;
    if (shared) applyInputs(form, shared);
    else if (home) {
      const set = (id, v) => { const el = form.querySelector('#' + id); if (el && v != null && v !== '') { if (el.type === 'checkbox') el.checked = !!v; else el.value = v; usedHome = true; } };
      // Own bill figures first, then an estimate from the home's size, then the page's typical-home default
      const z = home.size;
      const est = z && (z.beds || z.people) && window.HMA.homeEstimate ? window.HMA.homeEstimate({ type: z.type || 'semi', beds: z.beds || z.people || 3, people: z.people || Math.min(5, z.beds || 2) }) : null;
      const kw = home.kwh || {};
      const eUse = kw.e || (est && est.elec), gUse = home.gas === false ? null : (kw.g || (est && est.gas));
      const before = usedHome;
      set('e', eUse); set('billkwh', eUse); set('g', gUse);
      const id = calcRoot.dataset.calc;
      if (id === 'home-running-costs' && gUse) set('gas', Math.round(gUse / 12 / 10) * 10);
      if (id === 'heat-pump-worth-it') set('use', gUse);
      if (id === 'solar-panels-worth-it' && eUse) { set('level', 'own'); set('use', eUse); }
      if (id === 'car-cost-per-mile' && home.tariff === 'fixed' && home.own && home.own.eUnit) set('ppk', home.own.eUnit);
      if (id === 'economy-7') set('kwh', kw.e || (est && est.e7));
      if (id === 'gas-vs-electric-heating' && gUse) set('house', Math.max(3, Math.round(gUse / 1600 * 2) / 2));
      if (est && id === 'shower-cost') set('per-week', est.showersPerWeek);
      if (est && id === 'washing-machine-and-dishwasher') { set('wm-n', est.washesPerWeek); set('dw-n', est.dishLoadsPerWeek); }
      usedPeople = !!est && (id === 'shower-cost' || id === 'washing-machine-and-dishwasher');
      usedEstimate = !usedPeople && !!est && usedHome && !before && !(kw.e && (kw.g || home.gas === false));
      if (home.gas === false) set('nogas', true);
      if (home.tariff === 'fixed' && home.own) {
        // Energy bill page: a fixed deal doesn't change on 1 January, so the same prices go in both sets of boxes
        if (id === 'energy-direct-debit') { set('eu', home.own.eUnit); set('es', home.own.eSc); if (home.gas !== false) { set('gu', home.own.gUnit); set('gs', home.own.gSc); } }
        if (id === 'energy-bill-increase') ['now', 'new'].forEach((k) => { set(k + '-eu', home.own.eUnit); set(k + '-es', home.own.eSc); if (home.gas !== false) { set(k + '-gu', home.own.gUnit); set(k + '-gs', home.own.gSc); } });
        form.querySelectorAll('[data-rate]').forEach((fs) => {
          const v = fs.dataset.fuel === 'gas' ? home.own.gUnit : home.own.eUnit;
          if (!v) return;
          const own = fs.querySelector('input[value=own]'); const box = fs.querySelector('.own-rate input');
          if (own && box) { own.checked = true; box.value = v; usedHome = true; }
        });
        // Pages that compare gas and electricity use one "From my bill" choice with two boxes
        const pOwn = form.querySelector('input[name=period][value=own]');
        if (pOwn && (home.own.eUnit || home.own.gUnit)) {
          pOwn.checked = true;
          if (home.own.eUnit) set('period-own-val', home.own.eUnit);
          if (home.own.gUnit && home.gas !== false) set('gas-own', home.own.gUnit);
        }
      }
    }
  }

  // Area bar: region and payment method
  const fmt = (v, kind) => kind === 'unit' ? `${v}p` : `${v}p/day`;
  function paintRates() {
    document.querySelectorAll('[data-rl]').forEach((el) => {
      const p = T[el.dataset.rl]; const f = el.dataset.fuel || 'electricity'; const k = el.dataset.field || 'unit';
      el.textContent = fmt(p[f][k], k) + (el.dataset.suffix || '');
    });
  }
  const bar = document.querySelector('[data-area]');
  if (bar) {
    const reg = bar.querySelector('#area-region'), pay = bar.querySelector('#area-pay'), note = bar.querySelector('[data-area-note]');
    reg.value = T.area.region; pay.value = T.area.pay;
    const root = document.documentElement.dataset.root || '';
    const summary = bar.querySelector('[data-area-summary]'), toggle = bar.querySelector('[data-area-toggle]'), body = bar.querySelector('.price-set-body');
    const PAYS = { dd: 'paying by Direct Debit', sc: 'paying when the bill arrives', pp: 'on a prepayment meter' };
    const where = () => T.area.region === 'gb' ? 'an average home in Great Britain' : T.area.region === 'ni' ? 'Northern Ireland (using GB averages)' : 'a home in ' + T.REGIONS[Number(T.area.region)];
    const setNote = () => {
      if (summary) summary.textContent = where() + ', ' + PAYS[T.area.pay];
      let html = '';
      if (shared) html = 'You\'re looking at a result someone shared with you. <a href="' + location.pathname + '">Start with your own figures</a>';
      else if (usedHome) html = (usedPeople ? 'We\'ve started with how many people live in your home. Change the numbers if your house does things differently. ' : usedEstimate ? 'We\'ve started with an estimate from the size of your home. A figure from your bill will be closer. ' : 'We\'re using the home details you saved. ') + '<a href="' + root + 'uk/my-home/' + (document.documentElement.dataset.preview === '1' ? 'index.html' : '') + '">Change them</a>';
      else if (T.area.region === 'ni') html = "The price cap doesn't cover Northern Ireland, so we're using GB averages. For a closer answer, choose 'From my bill' below and put in your own price.";
      note.innerHTML = html; note.hidden = !html;
    };
    if (toggle) toggle.addEventListener('click', () => {
      const open = body.hidden; body.hidden = !open; toggle.setAttribute('aria-expanded', String(open)); toggle.textContent = open ? 'Done' : 'Change';
      if (open) reg.focus();
    });
    const apply = () => {
      T.setArea(reg.value, pay.value);
      try { if (T.area.region === 'gb' && T.area.pay === 'dd') localStorage.removeItem('hma-area'); else localStorage.setItem('hma-area', JSON.stringify(T.area)); } catch (e) { /* storage unavailable */ }
      setNote(); paintRates();
      document.querySelectorAll('[data-calc],[data-bill-calc],[data-flagship]').forEach((el) => el.dispatchEvent(new Event('input', { bubbles: false })));
    };
    reg.addEventListener('change', apply); pay.addEventListener('change', apply);
    setNote();
  }
  paintRates();

  // From 1 Jan 2027 default every rate picker to the Jan–Mar period
  if (T.active === 'next' && !shared) document.querySelectorAll('input[type=radio][value=next]').forEach((r) => { if (!document.querySelector(`input[type=radio][name="${r.name}"][value=own]:checked`)) r.checked = true; });

  // Desktop: scrolling the page over a focused number box shouldn't change the number
  document.addEventListener('wheel', (e) => { const a = document.activeElement; if (a && a.type === 'number' && e.target === a) a.blur(); }, { passive: true });

  // ---------- Result actions: share link and PDF report, added to every calculator ----------
  const calcIdOf = (root) => root.getAttribute('data-calc') || location.pathname.split('/').filter(Boolean).pop() || 'calculator';
  function addActions(root) {
    const card = root.querySelector('.result-card'); if (!card || card.querySelector('.result-actions')) return;
    const box = document.createElement('div'); box.className = 'result-actions';
    box.innerHTML = '<button type="button" class="btn btn-ghost btn-sm" data-act="pdf">Download PDF</button><button type="button" class="btn btn-ghost btn-sm" data-act="share">Share or save link</button><button type="button" class="link-btn reset-btn" data-act="reset">Start again with our figures</button>';
    card.appendChild(box);
    box.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-act]'); if (!b) return;
      const form = root.querySelector('form') || root;
      if (b.dataset.act === 'reset') {
        if (location.hash) { location.href = location.href.split('#')[0]; return; }
        const keep = [...form.querySelectorAll('[data-no-share] select')].map((el) => [el, el.value]);
        form.reset(); keep.forEach(([el, v]) => { el.value = v; });
        form.querySelectorAll('.own-rate').forEach((d) => { d.hidden = true; });
        root.dispatchEvent(new Event('input')); window.HMA.say('Back to our starting figures.');
        return;
      }
      const url = location.href.split('#')[0] + '#' + encodeInputs(form);
      if (b.dataset.act === 'share') {
        const title = document.querySelector('h1')?.textContent.trim() || document.title;
        const shared = (method) => window.hmaTrack && window.hmaTrack('share_result', { calculator_id: calcIdOf(root), method });
        if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ title, url }); shared('native_share'); return; } catch (err) { if (err.name === 'AbortError') return; } }
        try { await navigator.clipboard.writeText(url); shared('copy_link'); window.HMA.say('Link copied. It opens this page with your numbers already filled in.'); }
        catch (err) { history.replaceState(null, '', url); shared('address_bar'); window.HMA.say('The link is in your address bar now. Copy it or bookmark it.'); }
        return;
      }
      b.disabled = true; const label = b.textContent; b.textContent = 'Making your PDF…';
      try { await loadScript('vendor/jspdf.umd.min.js'); await loadScript('report.js'); await window.HMA.report(root, url); window.hmaTrack && window.hmaTrack('report_export', { calculator_id: calcIdOf(root), report_type: 'pdf' }); }
      catch (err) { window.HMA.say("Sorry, the PDF didn't work. Please try again, or use your browser's print option instead."); console.warn(err); }
      finally { b.disabled = false; b.textContent = label; }
    });
  }
  function loadScript(rel) {
    const src = (document.documentElement.dataset.root || '') + 'assets/js/' + rel;
    if (document.querySelector(`script[src="${src}"]`)) return Promise.resolve();
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  }
  document.querySelectorAll('[data-calc]').forEach(addActions);

  // Homepage strip: acknowledge saved home details
  const strip = document.querySelector('[data-home-strip]');
  if (strip && home) {
    strip.classList.add('saved');
    strip.querySelector('[data-home-text]').innerHTML = '<strong>Welcome back.</strong> Your calculators are starting with your home\'s details: ' + T.areaLabel() + (home.kwh && home.kwh.e ? ', ' + Number(home.kwh.e).toLocaleString('en-GB') + ' kWh electricity a year' : '') + '.';
    strip.querySelector('[data-home-btn]').textContent = 'Edit My home';
  }


  // ---------- Water company picker (shower, bath and washing pages; also used on My home) ----------
  // Two questions, because some homes get water from one company and sewerage from another.
  function waterSelects(idW, idS, sel) {
    const cs = T.water.companies;
    const opt = (c, v) => `<option value="${c[0]}"${c[0] === v ? ' selected' : ''}>${c[1]}</option>`;
    return `<div class="form-row water-pick"><div><label for="${idW}">Water supplied by</label><select id="${idW}"><option value="">Choose your company</option><optgroup label="Water and sewerage companies">${cs.filter((c) => c[3] != null).map((c) => opt(c, sel.sup)).join('')}</optgroup><optgroup label="Water-only companies">${cs.filter((c) => c[3] == null).map((c) => opt(c, sel.sup)).join('')}</optgroup></select></div>
      <div><label for="${idS}">Sewerage by</label><select id="${idS}"><option value="">Choose your company</option>${cs.filter((c) => c[3] != null).map((c) => opt(c, sel.sew)).join('')}</select><p class="hint field-hint">Your water bill shows both. They're often the same company.</p></div></div>`;
  }
  function wireWater(sup, sew, onPick) {
    const isBoth = (v) => T.water.companies.some((c) => c[0] === v && c[3] != null);
    sup.addEventListener('change', () => { if (isBoth(sup.value)) sew.value = sup.value; onPick(); });
    sew.addEventListener('change', onPick);
  }
  (function waterPicker() {
    const box = document.querySelector('[data-calc] #water');
    if (!box || !T.water) return;
    const row = box.closest('.form-row');
    const saved = (home && home.water) || {};
    row.insertAdjacentHTML('beforebegin', waterSelects('w-sup', 'w-sew', saved));
    const sup = document.getElementById('w-sup'), sew = document.getElementById('w-sew');
    const hint = row.querySelector('.field-hint');
    const apply = (fire) => {
      const r = T.waterRate(sup.value, sew.value);
      if (r == null) return;
      box.value = r;
      if (hint) hint.textContent = `${T.water.year} price per cubic metre for water and sewerage together. You can change it if your bill says otherwise.`;
      if (fire) box.dispatchEvent(new Event('input', { bubbles: true }));
    };
    wireWater(sup, sew, () => apply(true));
    if (!shared && saved.sup && saved.sew) apply(false);
  })();

  // ---------- Petrol or diesel: fills the pump price from TARIFFS.fuel, unless the person has typed their own ----------
  (function fuelPicker() {
    const ft = document.querySelector('[data-calc] #ftype'), ppl = document.querySelector('[data-calc] #ppl');
    if (!ft || !ppl || !T.fuel) return;
    // Each box follows the fuel choice until the person types their own figure
    const follow = (box, table) => {
      if (!box || !table) return;
      let auto = table[ft.value] != null ? table[ft.value] : Number(box.value);
      if (!shared && Number(box.value) === Number(box.defaultValue)) box.value = auto;
      ft.addEventListener('change', () => {
        const next = table[ft.value];
        if (next == null) return;
        if (Number(box.value) === Number(auto)) { box.value = next; box.dispatchEvent(new Event('input', { bubbles: true })); }
        auto = next;
      });
    };
    const mpg = document.querySelector('[data-calc] #mpg'), size = document.querySelector('[data-calc] #engine');
    follow(ppl, T.fuel); follow(mpg, T.mpg);
    // "Don't know your mpg?" menu: fills in the fuel and a typical mpg. Typing an mpg or changing the fuel puts it back to the start.
    if (!size || !mpg) return;
    let picking = false;
    const set = (el, v, ev) => { el.value = v; el.dispatchEvent(new Event(ev, { bubbles: true })); };
    size.addEventListener('change', () => {
      const [fuel, m2] = size.value ? size.value.split(':') : [ft.value, T.mpg[ft.value]];
      if (m2 == null) return;
      picking = true;
      if (ft.value !== fuel) set(ft, fuel, 'change');
      set(mpg, m2, 'input'); picking = false;
    });
    mpg.addEventListener('input', () => { if (!picking) size.value = ''; });
    ft.addEventListener('change', () => { if (picking || !size.value) return; size.value = ''; if (T.mpg[ft.value] != null) set(mpg, T.mpg[ft.value], 'input'); });
  })();

  window.HMA.kit = { waterSelects, wireWater, num, rate, period, gasFor, bind, out, m, anyNull, table, T, paintRates, home, readHome, encodeInputs, shared, loadScript };
})();
