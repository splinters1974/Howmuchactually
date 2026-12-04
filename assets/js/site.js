/* Shared page behaviour: mobile menu, calculator search, mockup notices */
(function () {
  'use strict';
  const base = document.documentElement.dataset.base || '';

  // Mobile menu
  const btn = document.querySelector('[data-menu]');
  const nav = document.getElementById('main-nav');
  if (btn && nav) {
    btn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
  }

  // Toast
  const toast = document.querySelector('[data-toast]');
  let t;
  function say(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(t);
    t = setTimeout(() => toast.classList.remove('show'), 3200);
  }
  window.HMA_say = say;

  // Mockup only: links to pages not built yet
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-pending]');
    if (!a) return;
    e.preventDefault();
    say(`Mockup: ${a.dataset.pending} is next on the build list`);
  });

  // Simple calculator search (static index; replace with build-time index in Astro)
  const index = [
    { k: ['air fryer', 'oven', 'cooking', 'cook'], url: base + 'home-energy/air-fryer-vs-oven/', live: true },
    { k: ['bill', 'price cap', 'january', 'increase', 'tariff', 'gas bill', 'energy bill'], url: base + '#jan-2027', live: true },
    { k: ['home', 'house', 'appliances', 'running costs', 'whole'], url: base + '#home-running-costs', live: true },
    { k: ['heater', 'heating', 'radiator', 'oil filled'], pending: '/uk/home-energy/electric-heater-running-costs/' },
    { k: ['dry', 'drying', 'airer', 'tumble', 'dryer', 'laundry', 'washing'], pending: '/uk/home-energy/heated-airer-vs-tumble-dryer/' },
    { k: ['dehumidifier', 'damp'], pending: '/uk/home-energy/dehumidifier-running-costs/' },
    { k: ['blanket', 'throw'], pending: '/uk/home-energy/electric-blanket-running-costs/' }
  ];
  document.querySelectorAll('[data-search]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = form.querySelector('input').value.trim().toLowerCase();
      if (!q) { form.querySelector('input').focus(); return; }
      const hit = index.find((i) => i.k.some((k) => q.includes(k) || k.includes(q)));
      if (!hit) return say(`Nothing for "${q}" yet. Try heater, air fryer or bill.`);
      if (hit.live) location.href = hit.url;
      else say(`Mockup: ${hit.pending} is next on the build list`);
    });
  });
})();
