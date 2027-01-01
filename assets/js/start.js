/* "Not sure where to start?" on the home page: a topic, what sounds like you, and a goal give three tools or guides.
   The choices and reasons come from src/data/start.mjs. */
(function () {
  'use strict';
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' });
  const inDate = (p, day) => (!p.until || day <= p.until) && (!p.months || p.months.includes(Number(day.slice(5, 7))));
  // Every answer ticked in question 2 counts more than the goal, and the goal counts more than the usual order
  function pick(data, { topic, like = [], goal }, day = today) {
    const t = data.topics.find((x) => x.id === topic);
    if (!t) return data.first.filter((p) => inDate(p, day)).slice(0, 3);
    const score = (p) => 10 * p.on.filter((o) => like.includes(o)).length + (p.goal.includes(goal) ? 3 : 0) + p.w;
    return t.picks.filter((p) => inDate(p, day) && !(p.asked && (like.length || goal) && !p.on.some((o) => like.includes(o)))).map((p) => [score(p), p]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(([, p]) => p);
  }
  if (typeof module !== 'undefined') { module.exports = { pick }; return; }

  const box = document.querySelector('[data-start]');
  if (!box) return;
  const data = JSON.parse(box.querySelector('[data-start-data]').textContent);
  const root = document.documentElement.dataset.root || '', preview = document.documentElement.dataset.preview === '1';
  const url = (p) => root + p + (preview && p.endsWith('/') ? 'index.html' : '');
  const $ = (s) => box.querySelector(s), KEY = 'hma-start', OFF = 'hma-finder-off';
  const store = (f) => { try { return f(); } catch (e) { return null; } };
  const remember = $('[data-remember]'), q2 = $('[data-q2]'), q3 = $('[data-q3]'), chips = $('[data-q2-chips]');
  const state = () => ({ topic: $('input[name=topic]:checked')?.value, like: [...box.querySelectorAll('input[name=like]:checked')].map((i) => i.value), goal: $('input[name=aim]:checked')?.value });

  function options(id, like = []) {
    const t = data.topics.find((x) => x.id === id);
    q2.hidden = q3.hidden = !t;
    chips.innerHTML = t ? t.options.map(([v, label]) => `<label class="chip-opt"><input type="checkbox" name="like" value="${v}"${like.includes(v) ? ' checked' : ''}><span>${label}</span></label>`).join('') : '';
  }
  function render() {
    const s = state(), t = data.topics.find((x) => x.id === s.topic);
    store(() => { if (remember.checked) localStorage.setItem(KEY, JSON.stringify(s)); });
    $('[data-picks-title]').textContent = t ? 'Your top three' : 'Good places to start';
    $('[data-picks]').innerHTML = pick(data, s).map((p, i) => `<a class="pick" data-ga-link="finder_pick" href="${url(p.path)}"><span class="pick-n">${i + 1}</span><span class="pick-body"><span class="impact impact-${p.cls}">${p.tag}</span> <strong>${p.q}</strong> <span class="pick-why">${p.why}</span></span><span class="pick-go" aria-hidden="true">→</span></a>`).join('');
    const more = $('[data-more]');
    more.hidden = !t;
    if (t) more.innerHTML = `<a class="link-arrow" href="${url(t.all)}">${t.allText}</a>`;
  }
  box.addEventListener('change', (e) => {
    if (e.target === remember) { store(() => { if (remember.checked) localStorage.removeItem(OFF); else { localStorage.removeItem(KEY); localStorage.setItem(OFF, '1'); } }); }
    if (e.target.name === 'topic') options(e.target.value);
    render();
    if (e.isTrusted && e.target !== remember && window.hmaTrack) window.hmaTrack('tool_action', { calculator_id: 'finder', action: 'answer' }, { once: 'finder' });
  });
  $('[data-jump]').addEventListener('click', () => { const a = $('[data-answers]'); a.scrollIntoView({ behavior: 'smooth', block: 'start' }); a.focus({ preventScroll: true }); });
  $('[data-reset]').addEventListener('click', () => { box.querySelectorAll('input[name=topic], input[name=aim]').forEach((i) => { i.checked = false; }); options(); render(); });

  if (store(() => localStorage.getItem(OFF))) remember.checked = false;
  const old = remember.checked && store(() => JSON.parse(localStorage.getItem(KEY)));
  const radio = old && old.topic && box.querySelector(`input[name=topic][value="${CSS.escape(old.topic)}"]`);
  if (radio) {
    radio.checked = true; options(old.topic, Array.isArray(old.like) ? old.like : []);
    const aim = old.goal && box.querySelector(`input[name=aim][value="${CSS.escape(old.goal)}"]`); if (aim) aim.checked = true;
  }
  render();
})();
