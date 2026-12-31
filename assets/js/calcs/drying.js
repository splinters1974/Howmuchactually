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
    // Everything below is measured against the dryer you've got
    const now = root.querySelector('#anow').value;
    const [mine, kwh] = { vent: ['Vented dryer', v.vent], cond: ['Condenser dryer', v.cond], hp: ['Heat pump dryer', v.hp] }[now];
    const your = 'your ' + mine.toLowerCase(), cost = kwh * r, perYear = v.loads * 52;
    const cost1 = (name) => rows.find((x) => x[0] === name)[1];
    const best = rows[0][0] === mine ? rows[1] : rows[0]; // the cheapest thing that isn't yours
    const saves = (cost - best[1]) * perYear;
    out(root, 'bars', rows.map(([n, c], i) => `<li${n === mine ? ' class="mine"' : ''}><span>${n === mine ? 'Your ' + n.toLowerCase() : n}</span><span class="track" aria-hidden="true"><span class="fill${i === 0 ? ' best' : ''}" style="width:${c / max * 100}%"></span></span><span class="v">${m(c)}</span></li>`).join(''));
    out(root, 'verdict', saves > 0
      ? `Your ${mine.toLowerCase()} costs ${m(cost)} a load. A ${best[0].toLowerCase()} costs ${m(best[1])}, which would save you about <span class="save">${m(saves, { whole: true })} a year</span>.`
      : `Your ${mine.toLowerCase()} is already the cheapest of these, at ${m(cost)} a load, or about ${m(cost * perYear, { whole: true })} a year.`);
    out(root, 'alt-head', best[0]);
    table(root, [['Per load', 1], ['Per week', v.loads], ['Per year', perYear]], [cost, best[1]]);
    // What a heat pump dryer would save, then payback on buying an airer
    const hpSave = (cost - cost1('Heat pump dryer')) * perYear, saveYr = (cost - cost1('Heated airer')) * perYear, price = num(root, 'aprice');
    const lines = [];
    if (now !== 'hp' && hpSave > 0) lines.push(`Changing to a heat pump dryer would save about <strong>${m(hpSave, { whole: true })} a year</strong> against ${your}. Set that against the price of a new one.`);
    if (price !== null && saveYr <= 0) lines.push(`With these figures, a heated airer doesn't cost less to run than ${your}, so it would never pay for itself.`);
    else if (price !== null) { const yrs = price / saveYr, mo = Math.max(1, Math.round(yrs * 12)); lines.push(`A ${m(price, { whole: true })} airer would save about ${m(saveYr, { whole: true })} a year, so it pays for itself in <strong>${yrs < 1 ? mo + ' month' + (mo > 1 ? 's' : '') : (Math.round(yrs * 10) / 10) + ' years'}</strong>.`); }
    out(root, 'payback', lines.map((x, i) => `<p style="margin:${i ? '8px' : '0'} 0 0">${x}</p>`).join(''));
  });
})();
