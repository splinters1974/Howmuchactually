// Seasonal decorations: shown 1 Dec to 6 Jan (Twelfth Night), UK time, then switch off by themselves.
// Add ?festive=1 to a page URL to preview them out of season.
(function () {
  if (!document.body.hasAttribute('data-festive')) return;
  const md = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' }).slice(5);
  const force = /[?&]festive=1\b/.test(location.search);
  if (force || md >= '12-01' || md <= '01-06') document.documentElement.classList.add('is-festive');
})();
/* Shared page behaviour: mobile menu, calculator search, mockup notices */
(function () {
  'use strict';
  const root = document.documentElement.dataset.root || '';
  const preview = document.documentElement.dataset.preview === '1';
  const url = (p) => { let [a, h] = p.split('#'); if (preview && (a === '' || a.endsWith('/'))) a += 'index.html'; return root + a + (h ? '#' + h : ''); };

  // Safety net: if the price data has expired, say so on every page until it's updated
  const T = window.HMA_TARIFFS;
  if (T && T.stale) {
    const main = document.getElementById('main');
    const bar = document.createElement('div');
    bar.className = 'stale-banner'; bar.setAttribute('role', 'status');
    bar.textContent = `Heads up: the price cap rates on this page ran until ${T.next.label.split(' to ')[1]}. New rates now apply. Use "My own" and enter the rate from your bill for an accurate answer.`;
    if (main) main.prepend(bar);
  }

  const btn = document.querySelector('[data-menu]');
  const nav = document.getElementById('main-nav');
  if (btn && nav) {
    btn.addEventListener('click', () => { const open = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', String(open)); });
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
  }

  const toast = document.querySelector('[data-toast]');
  let t;
  function say(msg) {
    if (!toast) return;
    toast.textContent = msg; toast.classList.add('show');
    clearTimeout(t); t = setTimeout(() => toast.classList.remove('show'), 3200);
  }
  window.HMA.say = say;

  // Date-aware content: <el data-until="YYYY-MM-DD"> hides after that day, <el data-from="YYYY-MM-DD" hidden> shows from it (UK time)
  const todayUK = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' });
  document.querySelectorAll('[data-until]').forEach((el) => { if (todayUK > el.dataset.until) el.hidden = true; });
  document.querySelectorAll('[data-from]').forEach((el) => { if (todayUK >= el.dataset.from) el.hidden = false; });
  try { if (localStorage.getItem('hma-home')) document.querySelectorAll('[data-home-dot]').forEach((d) => { d.hidden = false; }); } catch (e) { /* ignore */ }

  // Calendar reminders: <button data-ics data-date="YYYY-MM-DD" data-title="..." data-desc="..." data-url="...">
  // Builds an all-day .ics file in the browser. Nothing is sent anywhere.
  function icsEscape(s) { return String(s || '').replace(/[\\;,]/g, (c) => '\\' + c).replace(/\n/g, '\\n'); }
  function downloadIcs({ date, title, desc, url }) {
    const d = date.replace(/-/g, '');
    const next = new Date(date + 'T12:00:00Z'); next.setUTCDate(next.getUTCDate() + 1);
    const d2 = next.toISOString().slice(0, 10).replace(/-/g, '');
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//HowMuchActually.com//Reminders//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
      `UID:${d}-${Math.random().toString(36).slice(2)}@howmuchactually.com`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${d2}`,
      `SUMMARY:${icsEscape(title)}`, `DESCRIPTION:${icsEscape(desc + (url ? '\n' + url : ''))}`, url ? `URL:${url}` : '',
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEscape(title)}`, 'TRIGGER:PT9H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' }));
    a.download = (title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'reminder') + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    say('Your reminder has downloaded. Open it to add it to your calendar.');
  }
  // Let people pick their calendar: Google and Outlook open a pre-filled event in a new tab; Apple and others get the .ics file.
  let calDlg = null;
  function addToCalendar(o) {
    const d1 = o.date.replace(/-/g, '');
    const nx = new Date(o.date + 'T12:00:00Z'); nx.setUTCDate(nx.getUTCDate() + 1);
    const d2iso = nx.toISOString().slice(0, 10), d2 = d2iso.replace(/-/g, '');
    const details = o.desc + (o.url ? '\n\n' + o.url : '');
    const q = (obj) => Object.entries(obj).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
    const google = 'https://calendar.google.com/calendar/render?' + q({ action: 'TEMPLATE', text: o.title, dates: d1 + '/' + d2, details });
    const outlook = (host) => `https://${host}/calendar/0/deeplink/compose?` + q({ subject: o.title, startdt: o.date, enddt: d2iso, allday: 'true', body: details, path: '/calendar/action/compose', rru: 'addevent' });
    if (!calDlg) {
      calDlg = document.createElement('dialog'); calDlg.className = 'cal-dialog'; calDlg.setAttribute('aria-labelledby', 'cal-h');
      document.body.appendChild(calDlg);
      calDlg.addEventListener('click', (e) => { if (e.target === calDlg || e.target.closest('[data-cal-close]')) calDlg.close(); if (e.target.closest('a[target]')) setTimeout(() => calDlg.close(), 100); });
    }
    calDlg.innerHTML = `<h2 id="cal-h">Add a reminder to your calendar</h2><p class="hint">${o.title}, on ${new Date(o.date + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}.</p>
      <div class="cal-opts"><a class="btn btn-ghost" href="${google}" target="_blank" rel="noopener">Google Calendar</a><a class="btn btn-ghost" href="${outlook('outlook.live.com')}" target="_blank" rel="noopener">Outlook or Hotmail</a><a class="btn btn-ghost" href="${outlook('outlook.office.com')}" target="_blank" rel="noopener">Outlook for work (Microsoft 365)</a><button type="button" class="btn btn-ghost" data-cal-ics>Apple Calendar or other (download)</button></div>
      <button type="button" class="reset-btn" data-cal-close>Cancel</button>`;
    calDlg.querySelector('[data-cal-ics]').addEventListener('click', () => { calDlg.close(); downloadIcs(o); });
    if (calDlg.showModal) calDlg.showModal(); else downloadIcs(o);
  }
  window.HMA.ics = addToCalendar;
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ics]');
    if (!b || !b.dataset.date) return;
    e.preventDefault();
    addToCalendar({ date: b.dataset.date, title: b.dataset.title, desc: b.dataset.desc, url: b.dataset.url || location.href.split('#')[0] });
  });

  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-pending]');
    if (!a) return;
    e.preventDefault();
    say(`Mockup: ${a.dataset.pending} is next on the build list`);
  });

  // Search: index generated at build time from src/data/calculators.mjs.
  // Results are real links (works in sandboxed previews and without scripted navigation).
  const index = (window.HMA_SEARCH || []).concat(window.HMA_GUIDES || []);
  const escH = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // Search: forgiving about spelling and everyday words. Scores phrases, then words, then near-misses.
  const SYN = { drier: 'dryer', driers: 'dryer', dryers: 'dryer', telly: 'tv', television: 'tv', leccy: 'electricity', lecky: 'electric', electricty: 'electricity', elec: 'electricity',
    hoover: 'vacuum', subs: 'subscription', subscriptions: 'subscription', netflix: 'subscription', spotify: 'subscription', disney: 'subscription', prime: 'subscription', gym: 'subscription', streaming: 'subscription',
    ev: 'electric car', evs: 'electric car', tesla: 'electric car', diesel: 'petrol', fuel: 'petrol', mpg: 'petrol', motor: 'car', vehicle: 'car', mobile: 'phone', iphone: 'phone', ipad: 'tablet', laptop: 'laptop', heatpump: 'heat pump', ashp: 'heat pump', pv: 'solar', panels: 'solar', e7: 'economy 7', xmas: 'christmas', turkey: 'christmas dinner', rad: 'radiator', rads: 'radiator', bill: 'bill', bills: 'bill', jan: 'january', airfryer: 'air fryer', dehumidifer: 'dehumidifier', dehumidifyer: 'dehumidifier', washer: 'washing machine', telly_: '' };
  const STOP = new Set(['how', 'much', 'does', 'do', 'cost', 'costs', 'to', 'run', 'running', 'the', 'is', 'it', 'my', 'a', 'an', 'of', 'what', 'whats', 'for', 'in', 'on', 'i', 'me', 'should', 'can', 'and', 'or', 'vs', 'versus', 'per', 'use', 'uses', 'cheaper', 'cheapest', 'worth', 'uk', 'calculator', 'calc']);
  const norm = (t) => t.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9£ ]+/g, ' ').replace(/\s+/g, ' ').trim();
  function terms(q) {
    const out = [];
    norm(q).split(' ').forEach((w) => { if (!w || STOP.has(w)) return; const sw = SYN[w]; if (sw === '') return; (sw || w).split(' ').forEach((x) => out.push(x)); });
    return out;
  }
  function near(a, b) {
    if (a === b) return true;
    if (Math.abs(a.length - b.length) > 2 || a.length < 4) return false;
    const max = a.length > 6 ? 2 : 1;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i]; let rowMin = i;
      for (let j = 1; j <= b.length; j++) { cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); rowMin = Math.min(rowMin, cur[j]); }
      if (rowMin > max) return false; prev = cur;
    }
    return prev[b.length] <= max;
  }
  const prepared = index.map((c) => {
    const title = norm(c.q), keys = c.keys.map(norm), hay = norm(c.q + ' ' + c.short + ' ' + c.keys.join(' '));
    return { c, title, keys, hay, words: [...new Set(hay.split(' '))] };
  });
  function rank(q) {
    const t = terms(q); const phrase = t.join(' ');
    if (!t.length) return [];
    return prepared.map((p) => {
      let s = 0;
      // Whole words only, so "car" doesn't match inside "childcare" (plurals still count)
      const padded = ' ' + phrase + ' ';
      p.keys.forEach((k) => { if (padded.includes(' ' + k + ' ') || padded.includes(' ' + k + 's ')) s += 6 + k.split(' ').length; else if (phrase.length > 3 && k.startsWith(phrase)) s += 4; });
      t.forEach((w) => {
        if (p.title.split(' ').includes(w)) s += 3;
        else if (p.words.includes(w)) s += 2;
        else if (w.length > 2 && p.words.some((x) => x.startsWith(w))) s += 1.5;
        else if (p.words.some((x) => near(w, x))) s += 1;
      });
      return [s, p.c];
    }).filter(([s]) => s >= 1.5).sort((a, b) => b[0] - a[0])
      // Drop weak tail matches (spelling near-misses) once there's a strong hit
      .filter(([s], i, arr) => i === 0 || s >= arr[0][0] * 0.3)
      .slice(0, 6).map(([, c]) => c);
  }
  // Topics people search for that we don't have a calculator for yet: say so rather than show near-misses
  const NOT_YET = [['council tax', 'council tax'], ['car insurance', 'car insurance'], ['home insurance', 'home insurance'], ['life insurance', 'life insurance'], ['childcare cost', 'childcare costs'], ['rent', 'rent'], ['dog', 'owning a dog'], ['pet', 'owning a pet'], ['holiday', 'holidays']];
  function notYet(q) { const n = ' ' + norm(q) + ' '; const hit = NOT_YET.find(([k]) => n.includes(' ' + k + ' ') || n.includes(' ' + k + 's ')); return hit ? hit[1] : null; }
  window.HMA.searchNotYet = notYet;
  window.HMA.searchRank = rank;
  document.querySelectorAll('[data-search]').forEach((form, n) => {
    const input = form.querySelector('input');
    const box = document.createElement('div');
    box.className = 'search-results'; box.id = 'sr-' + n; box.hidden = true;
    form.appendChild(box);
    input.setAttribute('aria-controls', box.id); input.setAttribute('aria-autocomplete', 'list');
    const show = () => {
      const q = input.value.trim().toLowerCase();
      if (q.length < 2) { box.hidden = true; return; }
      const missing = notYet(q);
      const hits = missing ? [] : rank(q);
      box.innerHTML = missing
        ? `<p>We don't have a calculator for ${escH(missing)} yet. <a href="${url('uk/all-calculators/')}">Browse every calculator</a>, or tell us at <a href="mailto:enquiries@howmuchactually.com">enquiries@howmuchactually.com</a> if you'd like one.</p>`
        : hits.length
        ? hits.map((c) => `<a href="${url(c.path)}"><strong>${escH(c.q)}</strong><small>${escH(c.areaName || '')}${c.areaName ? ' · ' : ''}${escH(c.short)}</small></a>`).join('')
        : `<p>Sorry, we haven't got anything for "${escH(q)}" yet. Try heater, tumble dryer, subscriptions or electric car, or <a href="${url('uk/all-calculators/')}">browse every calculator</a>.</p>`;
      box.hidden = false;
    };
    input.addEventListener('input', show);
    input.addEventListener('focus', show);
    document.addEventListener('click', (e) => { if (!form.contains(e.target)) box.hidden = true; });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') box.hidden = true;
      if (e.key === 'ArrowDown') { const f = box.querySelector('a'); if (f) { e.preventDefault(); f.focus(); } }
    });
    box.addEventListener('keydown', (e) => {
      const links = [...box.querySelectorAll('a')]; const i = links.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' && i < links.length - 1) { e.preventDefault(); links[i + 1].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); (i > 0 ? links[i - 1] : input).focus(); }
      if (e.key === 'Escape') { box.hidden = true; input.focus(); }
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!input.value.trim()) return input.focus();
      show();
      const first = box.querySelector('a');
      if (first) first.click(); else say(`Sorry, we haven't got anything for "${input.value.trim()}" yet. Try heater, tumble dryer, subscriptions or electric car.`);
    });
  });
})();
