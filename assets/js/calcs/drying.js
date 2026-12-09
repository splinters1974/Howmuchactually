/* Heated airer vs tumble dryers vs dehumidifier */
(function () {
  const { kit } = window.HMA; const { num, rate, bind, out, m, anyNull, table, T } = kit;
  const root = document.querySelector('[data-calc]');
  bind(root, () => {
    const v = { p: rate(root, 'rate'), aw: num(root, 'aw'), ah: num(root, 'ah'), vent: num(root, 'vent'), cond: num(root, 'cond'), hp: num(root, 'hp'), dw: num(root, 'dw'), dh: num(root, 'dh'), loads: num(root, 'loads'), xh: num(root, 'xheat') };
    if (anyNull(v)) return false;
    const r = v.p / 100;
    const gasHeat = root.querySelector('#xfuel').value === 'g';
    const per = kit.period(root, 'rate'); const gasP = T[per === 'own' ? 'current' : per].gas.unit;
    const extra = v.xh * (gasHeat ? gasP / 0.85 : v.p) / 100;
    const rows = [
      ['Heated airer', v.aw / 1000 * v.ah * r + extra],
      ['Dehumidifier', v.dw / 1000 * v.dh * r + extra],
      ['Heat pump dryer', v.hp * r],
      ['Condenser dryer', v.cond * r],
      ['Vented dryer', v.vent * r]
    ].sort((a, b) => a[1] - b[1]);
    const max = rows[rows.length - 1][1] || 1;
    out(root, 'rate-label', `At ${v.p}p/kWh · per load`);
    out(root, 'bars', rows.map(([n, c], i) => `<li><span>${n}</span><span class="track" aria-hidden="true"><span class="fill${i === 0 ? ' best' : ''}" style="width:${c / max * 100}%"></span></span><span class="v">${m(c)}</span></li>`).join(''));
    const yr = (rows[rows.length - 1][1] - rows[0][1]) * v.loads * 52;
    out(root, 'verdict', `${rows[0][0]} is cheapest, at ${m(rows[0][1])} a load. Choosing it over a ${rows[rows.length - 1][0].toLowerCase()} saves about <span class="save">${m(yr, { whole: true })} a year</span>.`);
    table(root, [['Per load', 1], ['Per week', v.loads], ['Per year', v.loads * 52]], [rows[0][1], rows[rows.length - 1][1]]);
    // Payback on buying an airer, against the dryer you'd otherwise use
    const price = num(root, 'aprice'), now = root.querySelector('#anow').value;
    const dryer = { vent: ['vented dryer', v.vent], cond: ['condenser dryer', v.cond], hp: ['heat pump dryer', v.hp] }[now];
    const airer = rows.find((x) => x[0] === 'Heated airer')[1];
    const saveYr = (dryer[1] * r - airer) * v.loads * 52;
    if (price === null) out(root, 'payback', '');
    else if (saveYr <= 0) out(root, 'payback', `With these figures, a heated airer doesn't cost less to run than your ${dryer[0]}, so it would never pay for itself.`);
    else { const yrs = price / saveYr; out(root, 'payback', `A ${m(price, { whole: true })} airer would save you about ${m(saveYr, { whole: true })} a year against your ${dryer[0]}, so it pays for itself in <strong>${yrs < 1 ? Math.max(1, Math.round(yrs * 12)) + ' month' + (Math.round(yrs * 12) > 1 ? 's' : '') : (Math.round(yrs * 10) / 10) + ' years'}</strong>.`); }
  });
})();
