/* Guides page: narrow the list as you type. Uses the same search words as the site search. */
(function () {
  'use strict';
  const form = document.querySelector('[data-guide-search]'), box = form && form.querySelector('input');
  if (!box) return;
  const norm = (s) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9£&]+/g, ' ').trim();
  const SKIP = new Set(['a', 'an', 'and', 'the', 'is', 'it', 'i', 'my', 'me', 'do', 'does', 'to', 'of', 'on', 'in', 'for', 'how', 'what', 'much', 'can', 'if', 'or', 'guide', 'guides']);
  const index = Object.fromEntries((window.HMA_GUIDES || []).map((g) => [g.path, g]));
  const rows = [...document.querySelectorAll('[data-guide]')].map((el) => { const g = index[el.dataset.guide] || { keys: [], short: '' }; return { el, words: norm(`${el.textContent} ${g.short} ${g.keys.join(' ')}`).split(' ') }; });
  const $ = (q) => document.querySelector(q), count = $('[data-guide-count]');
  form.hidden = false;
  form.addEventListener('submit', (e) => { e.preventDefault(); const first = rows.find((r) => !r.el.hidden); if (box.value.trim() && first) first.el.querySelector('a').focus(); });
  function filter() {
    const ask = norm(box.value).split(' ').filter((w) => w && !SKIP.has(w)), on = ask.length > 0;
    // Every word has to start a word in the guide. "bills" also finds "bill".
    const hit = (r) => ask.every((w) => r.words.some((x) => x.startsWith(w) || (w.length > 3 && w.endsWith('s') && x === w.slice(0, -1))));
    let n = 0;
    rows.forEach((r) => { const ok = !on || hit(r); r.el.hidden = !ok; if (ok) n++; });
    document.querySelectorAll('[data-guide-group]').forEach((s) => { s.hidden = !s.querySelector('[data-guide]:not([hidden])'); });
    $('.guide-jump').hidden = $('[data-guide-now]').hidden = on;
    $('[data-guide-none]').hidden = n > 0;
    count.textContent = on ? (n === 1 ? '1 guide' : `${n} guides`) : '';
  }
  box.addEventListener('input', filter);
  if (box.value) filter(); // coming back to the page with a search still in the box
})();
