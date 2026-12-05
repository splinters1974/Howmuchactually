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

  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-pending]');
    if (!a) return;
    e.preventDefault();
    say(`Mockup: ${a.dataset.pending} is next on the build list`);
  });

  // Search: index generated at build time from src/data/calculators.mjs.
  // Results are real links (works in sandboxed previews and without scripted navigation).
  const index = window.HMA_SEARCH || [];
  const escH = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function rank(q) {
    const words = q.split(/\s+/).filter((w) => w.length > 2);
    return index.map((c) => {
      const hay = (c.q + ' ' + c.keys.join(' ')).toLowerCase();
      let s = c.keys.some((k) => q.includes(k) || (q.length > 3 && k.startsWith(q))) ? 5 : 0;
      s += words.filter((w) => hay.includes(w)).length;
      return [s, c];
    }).filter(([s]) => s > 0).sort((a, b) => b[0] - a[0]).slice(0, 5).map(([, c]) => c);
  }
  document.querySelectorAll('[data-search]').forEach((form, n) => {
    const input = form.querySelector('input');
    const box = document.createElement('div');
    box.className = 'search-results'; box.id = 'sr-' + n; box.hidden = true;
    form.appendChild(box);
    input.setAttribute('aria-controls', box.id); input.setAttribute('aria-autocomplete', 'list');
    const show = () => {
      const q = input.value.trim().toLowerCase();
      if (q.length < 2) { box.hidden = true; return; }
      const hits = rank(q);
      box.innerHTML = hits.length
        ? hits.map((c) => `<a href="${url(c.path)}">${escH(c.q)}</a>`).join('')
        : `<p>Nothing for "${escH(q)}" yet. Try heater, tumble dryer or bill.</p>`;
      box.hidden = false;
    };
    input.addEventListener('input', show);
    input.addEventListener('focus', show);
    document.addEventListener('click', (e) => { if (!form.contains(e.target)) box.hidden = true; });
    input.addEventListener('keydown', (e) => { if (e.key === 'Escape') box.hidden = true; });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!input.value.trim()) return input.focus();
      show();
      const first = box.querySelector('a');
      if (first) first.click(); else say(`Nothing for "${input.value.trim()}" yet. Try heater, tumble dryer or bill.`);
    });
  });
})();
