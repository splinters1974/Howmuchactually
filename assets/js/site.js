/* Shared page behaviour: mobile menu, calculator search, mockup notices */
(function () {
  'use strict';
  const root = document.documentElement.dataset.root || '';
  const preview = document.documentElement.dataset.preview === '1';
  const url = (p) => { let [a, h] = p.split('#'); if (preview && (a === '' || a.endsWith('/'))) a += 'index.html'; return root + a + (h ? '#' + h : ''); };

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

  // Search: index generated at build time from src/data/calculators.mjs
  const index = window.HMA_SEARCH || [];
  function find(q) {
    const words = q.split(/\s+/).filter((w) => w.length > 2);
    let best = null, score = 0;
    for (const c of index) {
      const hay = (c.q + ' ' + c.keys.join(' ')).toLowerCase();
      let s = c.keys.some((k) => q.includes(k)) ? 5 : 0;
      s += words.filter((w) => hay.includes(w)).length;
      if (s > score) { score = s; best = c; }
    }
    return best;
  }
  document.querySelectorAll('[data-search]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = form.querySelector('input').value.trim().toLowerCase();
      if (!q) return form.querySelector('input').focus();
      const hit = find(q);
      if (hit) location.href = url(hit.path);
      else say(`Nothing for "${q}" yet. Try heater, tumble dryer or bill.`);
    });
  });
})();
