/* Cheapest way to cook. Rows can be removed (×), brought back, or added. */
(function () {
  const { kit } = window.HMA; const { num, period, bind, out, m, T } = kit;
  const root = document.querySelector('[data-calc]');
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // [name, kW, minutes, % at full power (estimate), fuel e|g, own (added by the user)]
  const DEFAULTS = [['Electric oven', 2.4, 45, 70, 'e'], ['Gas oven', 2.5, 45, 70, 'g'], ['Electric hob ring', 1.8, 25, 70, 'e'], ['Induction hob', 1.8, 20, 60, 'e'], ['Gas hob', 2.5, 25, 70, 'g'], ['Microwave', 0.9, 10, 100, 'e'], ['Slow cooker', 0.2, 360, 60, 'e'], ['Air fryer', 1.5, 25, 60, 'e']];
  let items = DEFAULTS.map((x) => x.slice());
  const list = root.querySelector('[data-rows]'); list.setAttribute('data-no-share', '');
  const restore = root.querySelector('[data-restore]');
  const render = () => {
    list.innerHTML = items.map(([n, kw, min, d, f, own], i) => `<div class="row-item cook-row" data-i="${i}">
      <div class="cook-name">${own ? `<input type="text" class="name-input" aria-label="Name" value="${esc(n)}" data-name><select aria-label="${esc(n)} fuel" data-fuel><option value="e"${f === 'e' ? ' selected' : ''}>Electric</option><option value="g"${f === 'g' ? ' selected' : ''}>Gas</option></select>` : `<span class="row-name">${esc(n)}</span>`}
      <button type="button" class="row-x" data-x aria-label="Remove ${esc(n)}">×</button></div>
      <div class="row-fields">
      <div class="input-unit"><label class="sr-only" for="k${i}">${esc(n)} power</label><input id="k${i}" type="number" inputmode="decimal" min="0" step="0.1" value="${kw}" data-kw><span>kW</span></div>
      <div class="input-unit"><label class="sr-only" for="t${i}">${esc(n)} minutes</label><input id="t${i}" type="number" inputmode="decimal" min="0" step="5" value="${min}" data-min><span>mins</span></div>
      <div class="input-unit"><label class="sr-only" for="d${i}">${esc(n)} percent of time at full power</label><input id="d${i}" type="number" inputmode="decimal" min="0" max="100" step="5" value="${d}" data-d><span>%</span></div></div></div>`).join('');
    restore.hidden = DEFAULTS.every(([n]) => items.some((x) => x[0] === n && !x[5]));
  };
  const sync = () => list.querySelectorAll('.row-item').forEach((r) => {
    const i = +r.dataset.i, nm = r.querySelector('[data-name]'), fu = r.querySelector('[data-fuel]');
    items[i] = [nm ? nm.value || 'My cooker' : items[i][0], +r.querySelector('[data-kw]').value, +r.querySelector('[data-min]').value, +r.querySelector('[data-d]').value, fu ? fu.value : items[i][4], items[i][5]];
  });
  render();
  list.addEventListener('click', (e) => {
    const x = e.target.closest('[data-x]'); if (!x) return;
    sync(); const i = +x.closest('.row-item').dataset.i; const gone = items[i][0];
    items.splice(i, 1); render(); root.dispatchEvent(new Event('input'));
    (list.querySelector('[data-x]') || root.querySelector('[data-add]')).focus();
    if (window.HMA.say) window.HMA.say(`${gone} removed`);
  });
  root.querySelector('[data-add]').addEventListener('click', () => {
    sync(); items.push(['My cooker', 1, 30, 70, 'e', 1]); render();
    const nm = list.lastElementChild.querySelector('[data-name]'); nm.focus(); nm.select(); root.dispatchEvent(new Event('input'));
  });
  restore.addEventListener('click', () => {
    sync(); const own = items.filter((x) => x[5]);
    items = DEFAULTS.map((d) => items.find((x) => x[0] === d[0] && !x[5]) || d.slice()).concat(own);
    render(); root.dispatchEvent(new Event('input')); root.querySelector('[data-add]').focus();
  });
  bind(root, () => {
    sync();
    const sel = period(root, 'period'); root.querySelector('.own-rate').hidden = sel !== 'own';
    const e = sel === 'own' ? num(root, 'period-own-val') : T[sel].electricity.unit;
    const g = sel === 'own' ? num(root, 'gas-own') : T[sel].gas.unit;
    const wk = num(root, 'per-week');
    if ([e, g, wk].includes(null)) return false;
    const rows = items.map(([n, kw, min, d, f]) => [n, kw * min / 60 * d / 100 * (f === 'g' ? g : e) / 100]).sort((a, b) => a[1] - b[1]);
    out(root, 'rate-label', sel === 'own' ? 'Your rates' : `${T[sel].shortLabel} · electricity ${e}p, gas ${g}p`);
    if (!rows.length) { out(root, 'verdict', 'Add a way to cook, or bring back the ones you removed.'); out(root, 'bars', ''); out(root, 'year', ''); return true; }
    const max = rows[rows.length - 1][1] || 1;
    out(root, 'verdict', rows.length === 1 ? `The ${esc(rows[0][0]).toLowerCase()} costs ${m(rows[0][1])} a meal.` : `The ${esc(rows[0][0]).toLowerCase()} is cheapest, at ${m(rows[0][1])} a meal. The ${esc(rows[rows.length - 1][0]).toLowerCase()} costs ${m(rows[rows.length - 1][1])}.`);
    out(root, 'bars', rows.map(([n, c], i) => `<li><span>${esc(n)}</span><span class="track" aria-hidden="true"><span class="fill${i === 0 ? ' best' : ''}" style="width:${c / max * 100}%"></span></span><span class="v">${m(c)}</span></li>`).join(''));
    const yr = (rows[rows.length - 1][1] - rows[0][1]) * wk * 52;
    out(root, 'year', rows.length > 1 ? `Cooking ${wk} meals a week, the difference between the cheapest and most expensive way adds up to about ${m(yr, { whole: true })} a year.` : '');
  });
})();
