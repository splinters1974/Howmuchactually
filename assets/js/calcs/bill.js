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
    // Quarter: 90 days of standing charges plus the quarter's usage
    const q = (t) => annualFuelCost({ kwh: qE, unitPence: t.electricity.unit, standingPencePerDay: t.electricity.standing, days: 90 }).total + (noGas ? 0 : annualFuelCost({ kwh: qG, unitPence: t.gas.unit, standingPencePerDay: t.gas.standing, days: 90 }).total);
    const qOld = q(T.current), qNew = q(T.next);
    out(root, 'q-old', m(qOld, { whole: true })); out(root, 'q-new', m(qNew, { whole: true }));
    // Headline: this winter first, because that's what people will actually pay
    const pct = r.pct * 100;
    const pctText = Math.abs(pct) < 1 ? 'less than 1%' : Math.round(pct) + '%';
    out(root, 'verdict', `From January to March, you'll pay about <strong>${m(qNew, { whole: true })}</strong>, which is ${m(qNew - qOld, { whole: true })} more than at today's prices.`);
    out(root, 'q-diff', (r.diff >= 0 ? `If January's prices lasted a whole year, you'd pay about <strong>${m(r.diff / 12)}</strong> more a month, a rise of ${pctText}.` : `If January's prices lasted a whole year, you'd pay about ${m(-r.diff / 12)} less a month.`) + ` If finding the extra is going to be hard, talk to your supplier early. Suppliers are expected to work with you on a payment plan you can afford.`);
    // Gentle sense checks: the sums still run, but we flag figures that look like typing slips
    const fmt = (n) => Math.round(n).toLocaleString('en-GB');
    const checks = [];
    if (e < 500) checks.push(`${fmt(e)} kWh is very little electricity for a whole year. A typical home uses about 2,500 kWh, so it's worth checking the figure on your annual statement.`);
    else if (e > 20000) checks.push(`${fmt(e)} kWh is a lot of electricity for a year, about eight times a typical home. Is that the right number?`);
    if (!noGas && g > 0 && g < 1000) checks.push(`${fmt(g)} kWh is very little gas for a year. A typical home uses about 9,500 kWh.`);
    else if (!noGas && g > 50000) checks.push(`${fmt(g)} kWh is a lot of gas for a year, about five times a typical home. Is that the right number?`);
    if (qE > e || (!noGas && qG > g)) checks.push("Your January to March figure is more than your figure for the whole year. Winter is usually between a quarter and a third of a year's use, so one of them may need changing.");
    else if (qE > 20000 / 4 * 1.5) checks.push(`${fmt(qE)} kWh of electricity in three months is far more than most homes use. Is that the right number?`);
    out(root, 'check', checks.join(' '));
    const rows = [['Electricity units', r.before.electricity.usage, r.after.electricity.usage], ['Electricity standing', r.before.electricity.standing, r.after.electricity.standing]];
    if (!noGas) rows.push(['Gas units', r.before.gas.usage, r.after.gas.usage], ['Gas standing', r.before.gas.standing, r.after.gas.standing]);
    out(root, 'table', rows.map(([l, a, b]) => `<tr><td>${l}</td><td>${m(a, { whole: true })}</td><td>${m(b, { whole: true })}</td><td>${Math.abs(b - a) < 0.5 ? '£0' : (b > a ? '+' : '') + m(b - a, { whole: true })}</td></tr>`).join(''));
  });
})();
