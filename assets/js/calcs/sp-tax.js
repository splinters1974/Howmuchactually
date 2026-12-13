/* Tax on the State Pension, 2027/28 */
(function () {
  const { kit, statePensionTax } = window.HMA; const { num, bind, out, m } = kit;
  const root = document.querySelector('[data-calc]');
  const p2 = (n) => m(n);
  bind(root, () => {
    const v = { sp: num(root, 'sp'), op: num(root, 'op'), earn: num(root, 'earn'), rent: num(root, 'rent'), sav: num(root, 'sav') };
    if (Object.values(v).some((x) => x === null)) return false;
    const scotland = root.querySelector('#nation').value === 'scot';
    const overSPA = root.querySelector('#spa').checked;
    const r = statePensionTax({ statePension: v.sp, otherPension: v.op, earnings: v.earn, property: v.rent, savings: v.sav, scotland, overSPA });
    out(root, 'tax', p2(r.tax)); out(root, 'month', p2(r.monthly));
    const rows = [['Total income', p2(r.total)], ['Tax before the Pension Tax Allowance', p2(r.before)], ['Pension Tax Allowance used', r.relief > 0 ? '−' + p2(r.relief) : p2(0)]];
    if (r.taxFreeSavings > 0) rows.splice(1, 0, ['Savings interest that\'s tax-free', p2(r.taxFreeSavings)]);
    rows.push(['Tax to pay', p2(r.tax)]);
    out(root, 'table', rows.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join(''));
    let verdict;
    if (r.before <= 0) verdict = 'You won\'t pay any tax. Your income is within your tax-free allowances.';
    else if (r.tax <= 0.005) verdict = `You won't pay any tax. The Pension Tax Allowance cancels the ${p2(r.before)} you'd otherwise owe.`;
    else if (r.relief > 0) verdict = `You'd pay about ${p2(r.tax)} in tax for the year. The Pension Tax Allowance takes ${p2(r.relief)} off.`;
    else verdict = `You'd pay about ${p2(r.tax)} in tax for the year.`;
    out(root, 'verdict', verdict);
    let note = '';
    if (!overSPA) note = 'The Pension Tax Allowance is only for people over State Pension age.';
    else if (r.pta <= 0 && r.before > 0) note = 'Your total income is too high for the Pension Tax Allowance, which is gone by about £13,316.';
    else if (r.pta > 0 && r.pta < 93.27) note = 'Your income is in the range where the Pension Tax Allowance shrinks: it falls by £1 for every £3 above £13,036.40.';
    if (v.sav > 0 && r.pta < 93.27 && overSPA) note += ' Savings interest counts towards your total income even when it isn\'t taxed. Interest in a cash ISA doesn\'t.';
    out(root, 'note', note.trim());
  });
})();
