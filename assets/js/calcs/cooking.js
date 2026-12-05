/* Cheapest way to cook */
(function () {
  const { kit } = window.HMA; const { num, period, bind, out, m, T } = kit;
  const root = document.querySelector('[data-calc]');
  // [name, kW, minutes, % at full power (estimate), fuel e|g, on]
  const items = [['Electric oven', 2.4, 45, 70, 'e', 1], ['Gas oven', 2.5, 45, 70, 'g', 1], ['Electric hob ring', 1.8, 25, 70, 'e', 1], ['Induction hob', 1.8, 20, 60, 'e', 1], ['Gas hob', 2.5, 25, 70, 'g', 1], ['Microwave', 0.9, 10, 100, 'e', 1], ['Slow cooker', 0.2, 360, 60, 'e', 1], ['Air fryer', 1.5, 25, 60, 'e', 1]];
  const list = root.querySelector('[data-rows]');
  list.innerHTML = items.map(([n, kw, min, d, f, on], i) => `<div class="row-item" data-i="${i}">
    <label class="check"><input type="checkbox" checked data-on><span>${n}</span></label><div class="row-fields">
    <div class="input-unit"><label class="sr-only" for="k${i}">${n} power</label><input id="k${i}" type="number" inputmode="decimal" min="0" step="0.1" value="${kw}" data-kw><span>kW</span></div>
    <div class="input-unit"><label class="sr-only" for="t${i}">${n} minutes</label><input id="t${i}" type="number" inputmode="decimal" min="0" step="5" value="${min}" data-min><span>mins</span></div>
    <div class="input-unit"><label class="sr-only" for="d${i}">${n} percent of time at full power</label><input id="d${i}" type="number" inputmode="decimal" min="0" max="100" step="5" value="${d}" data-d><span>%</span></div></div></div>`).join('');
  bind(root, () => {
    const sel = period(root, 'period'); root.querySelector('.own-rate').hidden = sel !== 'own';
    const e = sel === 'own' ? num(root, 'period-own-val') : T[sel].electricity.unit;
    const g = sel === 'own' ? num(root, 'gas-own') : T[sel].gas.unit;
    const wk = num(root, 'per-week');
    if ([e, g, wk].includes(null)) return false;
    const rows = [];
    list.querySelectorAll('.row-item').forEach((r) => { const it = items[+r.dataset.i]; const on = r.querySelector('[data-on]').checked; r.classList.toggle('off', !on); if (!on) return;
      const c = +r.querySelector('[data-kw]').value * +r.querySelector('[data-min]').value / 60 * +r.querySelector('[data-d]').value / 100 * (it[4] === 'g' ? g : e) / 100; rows.push([it[0], c]); });
    rows.sort((a, b) => a[1] - b[1]);
    if (!rows.length) return true;
    const max = rows[rows.length - 1][1] || 1;
    out(root, 'rate-label', sel === 'own' ? 'Your rates' : `${T[sel].shortLabel} · electricity ${e}p, gas ${g}p`);
    out(root, 'verdict', `The ${rows[0][0].toLowerCase()} is cheapest, at ${m(rows[0][1])} a meal. The ${rows[rows.length - 1][0].toLowerCase()} costs ${m(rows[rows.length - 1][1])}.`);
    out(root, 'bars', rows.map(([n, c], i) => `<li><span>${n}</span><span class="track" aria-hidden="true"><span class="fill${i === 0 ? ' best' : ''}" style="width:${c / max * 100}%"></span></span><span class="v">${m(c)}</span></li>`).join(''));
    const yr = (rows[rows.length - 1][1] - rows[0][1]) * wk * 52;
    out(root, 'year', `Cooking ${wk} meals a week, the difference between the cheapest and most expensive way adds up to about ${m(yr, { whole: true })} a year.`);
  });
})();
