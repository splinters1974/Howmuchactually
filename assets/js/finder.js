/* Find my savings, on the Home & energy page: three quick questions rank the energy calculators worth your time */
(function () {
  'use strict';
  const box = document.querySelector('[data-finder]');
  if (!box) return;
  const calcs = (window.HMA_SEARCH || []).filter((c) => c.path.startsWith('uk/home-energy/'));
  const root = document.documentElement.dataset.root || '';
  const preview = document.documentElement.dataset.preview === '1';
  const url = (p) => { let [a, h] = p.split('#'); if (preview && (a === '' || a.endsWith('/'))) a += 'index.html'; return root + a + (h ? '#' + h : ''); };
  const IMPACT = { big: 'Big money', medium: 'Worth a look', small: 'Small but quick' };
  const december = new Date().getMonth() === 11;
  const out = box.querySelector('[data-picks]');
  const KEY = 'hma-finder';

  const remember = box.querySelector('[data-remember]');
  const OFF = 'hma-finder-off';
  try { if (localStorage.getItem(OFF)) remember.checked = false; } catch (e) { /* ignore */ }
  remember.addEventListener('change', () => { try { if (remember.checked) { localStorage.removeItem(OFF); } else { localStorage.removeItem(KEY); localStorage.setItem(OFF, '1'); } } catch (e) { /* ignore */ } });
  function answers() {
    const a = new Set();
    box.querySelectorAll('input:checked:not([data-remember])').forEach((i) => { if (!i.closest('[hidden]')) a.add(i.value); });
    return a;
  }
  function rank(a) {
    return calcs.map((c) => {
      let s = c.score.base || 0, best = ['base', 0];
      for (const k of a) { const w = c.score[k] || 0; s += w; if (w > best[1]) best = [k, w]; }
      if (c.seasonal && december) s += 2;
      return { c, s, why: (c.why[best[0]] || c.why.base || c.short) };
    }).filter((x) => x.s > 0).sort((x, y) => y.s - x.s);
  }
  function render() {
    const a = answers();
    try { if (remember.checked) localStorage.setItem(KEY, JSON.stringify([...a])); } catch (e) { /* storage unavailable */ }
    const picks = rank(a).slice(0, 3);
    box.querySelector('[data-picks-title]').textContent = a.size ? 'Your top three' : 'Good places to start';
    out.innerHTML = picks.map(({ c, why }, i) => `
      <a class="pick" data-ga-link="finder_pick" href="${url(c.path)}">
        <span class="pick-n">${i + 1}</span>
        <span class="pick-body"><span class="impact impact-${c.impact}">${IMPACT[c.impact]}</span>
          <strong>${c.q}</strong><span class="pick-why">${why}</span></span>
        <span class="pick-go" aria-hidden="true">→</span>
      </a>`).join('');
    // Mark picks on the hub list, if present
    document.querySelectorAll('[data-calc-row]').forEach((el) => el.classList.toggle('is-pick', picks.some((p) => p.c.path === el.dataset.calcRow)));
  }
  try { if (remember.checked) (JSON.parse(localStorage.getItem(KEY)) || []).forEach((v) => { const i = box.querySelector(`input[value="${v}"]`); if (i) i.checked = true; }); } catch (e) { /* ignore */ }
  box.addEventListener('change', (e) => { render(); if (e.isTrusted && !e.target.hasAttribute('data-remember') && window.hmaTrack) window.hmaTrack('tool_action', { calculator_id: 'finder', action: 'answer' }, { once: 'finder' }); });
  box.querySelector('[data-jump]')?.addEventListener('click', () => { const a = box.querySelector('[data-answers]'); a.scrollIntoView({ behavior: 'smooth', block: 'start' }); a.focus({ preventScroll: true }); });
  box.querySelector('[data-reset]')?.addEventListener('click', () => { box.querySelectorAll('input:not([data-remember])').forEach((i) => { i.checked = false; }); render(); });
  render();
})();
