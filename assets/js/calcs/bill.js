/* Energy bill increase: annual and Jan–Mar quarter, for the chosen area and payment method */
(function () {
  const { kit, billChange, annualFuelCost } = window.HMA; const { num, bind, out, m, T } = kit;
  const root = document.querySelector('[data-calc]');
  const qe = root.querySelector('#qe'), qg = root.querySelector('#qg');
  let qeTouched = false, qgTouched = false;
  qe.addEventListener('input', () => { qeTouched = true; }); qg.addEventListener('input', () => { qgTouched = true; });
  bind(root, () => {
    const noGas = root.querySelector('#nogas').checked;
    ['g', 'qg'].forEach((id) => { root.querySelector('#' + id).disabled = noGas; });
    const e = num(root, 'e'), g = noGas ? 0 : num(root, 'g');
    if (e === null || g === null) return false;
    if (!qeTouched) qe.value = Math.round(e / 4);
    if (!qgTouched) qg.value = Math.round(g / 4);
    const qE = num(root, 'qe'), qG = noGas ? 0 : num(root, 'qg');
    if (qE === null || qG === null) return false;
    const r = billChange({ elecKwh: e, gasKwh: g, hasGas: !noGas, from: T.current, to: T.next });
    out(root, 'area', T.areaLabel());
    out(root, 'before', m(r.before.total, { whole: true })); out(root, 'after', m(r.after.total, { whole: true }));
    out(root, 'verdict', r.diff >= 0 ? `If January's prices lasted all year, you'd pay about <strong>${m(r.diff / 12)}</strong> more a month. That's a ${(r.pct * 100).toFixed(0)}% rise.` : `If January's prices lasted all year, you'd pay about ${m(-r.diff / 12)} less a month.`);
    // Quarter: 90 days of standing charges plus the quarter's usage
    const q = (t) => annualFuelCost({ kwh: qE, unitPence: t.electricity.unit, standingPencePerDay: t.electricity.standing, days: 90 }).total + (noGas ? 0 : annualFuelCost({ kwh: qG, unitPence: t.gas.unit, standingPencePerDay: t.gas.standing, days: 90 }).total);
    const qOld = q(T.current), qNew = q(T.next);
    out(root, 'q-old', m(qOld, { whole: true })); out(root, 'q-new', m(qNew, { whole: true }));
    out(root, 'q-diff', `From January to March, you'll pay about <strong>${m(qNew - qOld, { whole: true })}</strong> more than you would have at today's prices. If that's going to be hard to find, talk to your supplier early. Suppliers are expected to work with you on a payment plan you can afford.`);
    const rows = [['Electricity units', r.before.electricity.usage, r.after.electricity.usage], ['Electricity standing', r.before.electricity.standing, r.after.electricity.standing]];
    if (!noGas) rows.push(['Gas units', r.before.gas.usage, r.after.gas.usage], ['Gas standing', r.before.gas.standing, r.after.gas.standing]);
    out(root, 'table', rows.map(([l, a, b]) => `<tr><td>${l}</td><td>${m(a, { whole: true })}</td><td>${m(b, { whole: true })}</td><td>${Math.abs(b - a) < 0.5 ? '£0' : (b > a ? '+' : '') + m(b - a, { whole: true })}</td></tr>`).join(''));
  });
})();
