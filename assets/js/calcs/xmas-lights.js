/* Christmas lights: December at current cap, January at next */
(function () {
  const { kit } = window.HMA; const { num, bind, out, m, T } = kit;
  const root = document.querySelector('[data-calc]');
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // [name, watts (typical example), count, on]
  const items = [['LED tree lights', 6, 1, 1], ['LED cluster lights, outdoor', 10, 1, 1], ['Light-up inflatable', 24, 0, 1], ['Old filament lights (100 bulbs)', 40, 0, 1], ['Window or mantel lights', 3, 2, 1]];
  const list = root.querySelector('[data-rows]');
  const render = () => { list.innerHTML = items.map(([n, w, c, , own], i) => `<div class="row-item" data-i="${i}">${own ? `<input type="text" class="name-input" aria-label="Name for these lights" value="${esc(n)}" data-name>` : `<span class="row-name">${esc(n)}</span>`}<div class="row-fields two">
      <div class="input-unit"><label class="sr-only" for="w${i}">${esc(n)} watts</label><input id="w${i}" type="number" inputmode="decimal" min="0" step="1" value="${w}" data-w><span>W</span></div>
      <div class="input-unit"><label class="sr-only" for="c${i}">${esc(n)} how many</label><input id="c${i}" type="number" inputmode="numeric" min="0" step="1" value="${c}" data-c><span>sets</span></div></div></div>`).join(''); };
  render();
  root.querySelector('[data-add]').addEventListener('click', () => { sync(); items.push(['My lights', 8, 1, 1, 1]); render(); const nm = list.lastElementChild.querySelector('[data-name]'); nm.focus(); nm.select(); root.dispatchEvent(new Event('input')); });
  function sync() { list.querySelectorAll('.row-item').forEach((r) => { const i = +r.dataset.i; const nm = r.querySelector('[data-name]'); items[i] = [nm ? nm.value || 'My lights' : items[i][0], +r.querySelector('[data-w]').value, +r.querySelector('[data-c]').value, 1, nm ? 1 : 0]; }); }
  bind(root, () => {
    sync();
    const v = { h: num(root, 'hours'), d: num(root, 'dec'), j: num(root, 'jan') };
    if (Object.values(v).some((x) => x === null)) return false;
    const rows = items.filter((r) => r[2] > 0).map(([n, w, c]) => { const kwhDay = w * c / 1000 * v.h; return [n, kwhDay * T.current.electricity.unit / 100, kwhDay * (v.d * T.current.electricity.unit + v.j * T.next.electricity.unit) / 100]; }).sort((a, b) => b[2] - a[2]);
    const day = rows.reduce((s, r) => s + r[1], 0), season = rows.reduce((s, r) => s + r[2], 0);
    out(root, 'day', m(day)); out(root, 'season', m(season));
    out(root, 'verdict', season < 5 ? `About ${m(season)} for the whole season, so leave them on and enjoy them.` : `About ${m(season)} for the season. If you want to bring that down, swapping old bulbs for LEDs makes the biggest difference.`);
    const max = rows[0] ? rows[0][2] : 1;
    out(root, 'bars', rows.map(([n, , s]) => `<li><span>${esc(n)}</span><span class="track" aria-hidden="true"><span class="fill" style="width:${max ? s / max * 100 : 0}%"></span></span><span class="v">${m(s)}</span></li>`).join(''));
  });
})();
