/* Energy bill increase: annual and Jan–Mar quarter, for the chosen area and payment method */
(function () {
  const { kit, billChange, annualFuelCost } = window.HMA; const { num, bind, out, m, T } = kit;
  const root = document.querySelector('[data-calc]');
  const qe = root.querySelector('#qe'), qg = root.querySelector('#qg');
  let qeTouched = false, qgTouched = false;
  qe.addEventListener('input', () => { qeTouched = true; }); qg.addEventListener('input', () => { qgTouched = true; });
  // Price boxes: filled from the cap for the area and payment method until someone types their own (a fixed deal or a quote).
  // A box counts as the person's own if it arrived different from the page default (shared link or saved home) or they typed in it.
  const PRICE = { eu: ['electricity', 'unit'], es: ['electricity', 'standing'], gu: ['gas', 'unit'], gs: ['gas', 'standing'] };
  const SETS = { now: 'current', new: 'next' };
  const box = (k, f) => root.querySelector(`#${k}-${f}`);
  const own = new Set();
  Object.keys(SETS).forEach((k) => Object.keys(PRICE).forEach((f) => { const el = box(k, f); if (el.value !== el.defaultValue) own.add(el.id); el.addEventListener('input', () => own.add(el.id)); }));
  const capBtn = root.querySelector('[data-cap-reset]');
  const form = root.querySelector('form') || root;
  form.addEventListener('reset', () => own.clear());
  capBtn.addEventListener('click', () => { own.clear(); root.dispatchEvent(new Event('input')); window.HMA.say && window.HMA.say('Back to the price cap prices for your area.'); });
  const prices = (k, noGas) => {
    Object.keys(PRICE).forEach((f) => { const el = box(k, f); const [fuel, part] = PRICE[f]; if (!own.has(el.id)) el.value = T[SETS[k]][fuel][part]; if (fuel === 'gas') el.disabled = noGas; });
    const v = {}; for (const f of Object.keys(PRICE)) { const [fuel] = PRICE[f]; v[f] = fuel === 'gas' && noGas ? 0 : num(root, `${k}-${f}`); if (v[f] === null) return null; }
    return { electricity: { unit: v.eu, standing: v.es }, gas: { unit: v.gu, standing: v.gs } };
  };
  const ownIn = (k) => [...own].some((id) => id.startsWith(k + '-'));
  bind(root, () => {
    const noGas = root.querySelector('#nogas').checked;
    ['g', 'qg'].forEach((id) => { root.querySelector('#' + id).disabled = noGas; });
    const from = prices('now', noGas), to = prices('new', noGas);
    capBtn.hidden = own.size === 0;
    if (!from || !to) return false;
    const ownNow = ownIn('now'), ownNew = ownIn('new');
    const nowName = ownNow ? 'your current prices' : T.active === 'next' ? "last year's prices" : "today's prices", newName = ownNew ? 'your new prices' : "January's prices";
    out(root, 'l-before', 'A year at ' + nowName); out(root, 'l-after', 'A year at ' + newName);
    out(root, 'lq-before', 'At ' + nowName); out(root, 'lq-after', 'At ' + newName);
    out(root, 'h-before', ownNow ? 'Now' : 'Oct–Dec'); out(root, 'h-after', ownNew ? 'New' : 'Jan–Mar');
    const e = num(root, 'e'), g = noGas ? 0 : num(root, 'g');
    if (e === null || g === null) return false;
    if (!qeTouched) qe.value = Math.round(e / 4);
    if (!qgTouched) qg.value = Math.round(g / 4);
    const qE = num(root, 'qe'), qG = noGas ? 0 : num(root, 'qg');
    if (qE === null || qG === null) return false;
    const r = billChange({ elecKwh: e, gasKwh: g, hasGas: !noGas, from, to });
    out(root, 'area', T.areaLabel() + (ownNow || ownNew ? ', with your own prices' : ''));
    out(root, 'before', m(r.before.total, { whole: true })); out(root, 'after', m(r.after.total, { whole: true }));
    // Quarter: 90 days of standing charges plus the quarter's usage
    const q = (t) => annualFuelCost({ kwh: qE, unitPence: t.electricity.unit, standingPencePerDay: t.electricity.standing, days: 90 }).total + (noGas ? 0 : annualFuelCost({ kwh: qG, unitPence: t.gas.unit, standingPencePerDay: t.gas.standing, days: 90 }).total);
    const qOld = q(from), qNew = q(to);
    out(root, 'q-old', m(qOld, { whole: true })); out(root, 'q-new', m(qNew, { whole: true }));
    // Headline: this winter first, because that's what people will actually pay
    const pct = r.pct * 100;
    const pctText = Math.abs(pct) < 1 ? 'less than 1%' : Math.round(pct) + '%';
    const qd = qNew - qOld;
    out(root, 'verdict', `From January to March, you'll pay about <strong>${m(qNew, { whole: true })}</strong>, which is ` + (Math.abs(qd) < 0.5 ? `the same as at ${nowName}.` : `${m(Math.abs(qd), { whole: true })} ${qd > 0 ? 'more' : 'less'} than at ${nowName}.`));
    out(root, 'q-diff', (r.diff >= 0.5 ? `If ${newName} lasted a whole year, you'd pay about <strong>${m(r.diff / 12)}</strong> more a month, a rise of ${pctText}.` : r.diff <= -0.5 ? `If ${newName} lasted a whole year, you'd pay about <strong>${m(-r.diff / 12)}</strong> less a month.` : `Over a whole year, you'd pay about the same.`) + (r.diff > 0 ? ` If finding the extra is going to be hard, talk to your supplier early. Suppliers are expected to work with you on a payment plan you can afford.` : ''));
    // Gentle sense checks: the sums still run, but we flag figures that look like typing slips
    const fmt = (n) => Math.round(n).toLocaleString('en-GB');
    const checks = [];
    if (e < 500) checks.push(`${fmt(e)} kWh is very little electricity for a whole year. A typical home uses about 2,500 kWh, so it's worth checking the figure on your annual statement.`);
    else if (e > 20000) checks.push(`${fmt(e)} kWh is a lot of electricity for a year, about eight times a typical home. Is that the right number?`);
    if (!noGas && g > 0 && g < 1000) checks.push(`${fmt(g)} kWh is very little gas for a year. A typical home uses about 9,500 kWh.`);
    else if (!noGas && g > 50000) checks.push(`${fmt(g)} kWh is a lot of gas for a year, about five times a typical home. Is that the right number?`);
    if (qE > e || (!noGas && qG > g)) checks.push("Your January to March figure is more than your figure for the whole year. Winter is usually between a quarter and a third of a year's use, so one of them may need changing.");
    else if (qE > 20000 / 4 * 1.5) checks.push(`${fmt(qE)} kWh of electricity in three months is far more than most homes use. Is that the right number?`);
    // Prices that look like a typing slip: pounds instead of pence, or a unit rate and standing charge swapped
    const all = [['now', from], ['new', to]];
    if (all.some(([, t]) => t.electricity.unit > 0 && t.electricity.unit < 1 || (!noGas && t.gas.unit > 0 && t.gas.unit < 1))) checks.push('One of your unit rates is under 1p. Prices are in pence, so 26p goes in as 26, not 0.26.');
    else if (all.some(([, t]) => t.electricity.unit > 100 || (!noGas && t.gas.unit > 40))) checks.push('One of your unit rates looks very high. Is it in pence per kWh, and not the standing charge?');
    if (all.some(([, t]) => t.electricity.standing > 150 || (!noGas && t.gas.standing > 100))) checks.push('One of your standing charges looks very high. It should be in pence a day.');
    out(root, 'check', checks.join(' '));
    const rows = [['Electricity units', r.before.electricity.usage, r.after.electricity.usage], ['Electricity standing', r.before.electricity.standing, r.after.electricity.standing]];
    if (!noGas) rows.push(['Gas units', r.before.gas.usage, r.after.gas.usage], ['Gas standing', r.before.gas.standing, r.after.gas.standing]);
    out(root, 'table', rows.map(([l, a, b]) => `<tr><td>${l}</td><td>${m(a, { whole: true })}</td><td>${m(b, { whole: true })}</td><td>${Math.abs(b - a) < 0.5 ? '£0' : (b > a ? '+' : '') + m(b - a, { whole: true })}</td></tr>`).join(''));
  });
})();
