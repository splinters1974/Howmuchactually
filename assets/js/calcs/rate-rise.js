/* Mortgage rate rise */
(function () {
  const { kit, mortgageRateChange } = window.HMA; const { num, bind, out, m } = kit;
  const root = document.querySelector('[data-calc]');
  bind(root, () => {
    const v = { bal: num(root, 'bal'), yrs: num(root, 'yrs'), from: num(root, 'from'), to: num(root, 'to') };
    if (Object.values(v).some((x) => x === null)) return false;
    if (v.yrs <= 0) return 'Put in how many years are left on your mortgage.';
    if (v.from > 25 || v.to > 25) return 'Put the rates in as percentages, for example 4.25.';
    const io = root.querySelector('#io').checked;
    const r = mortgageRateChange({ balance: v.bal, years: v.yrs, fromPct: v.from, toPct: v.to, interestOnly: io });
    const up = r.month >= 0;
    out(root, 'rate-label', `${v.from}% to ${v.to}%`);
    out(root, 'month', m(Math.abs(r.month), { whole: true }) + (up ? '' : ' less'));
    out(root, 'year', m(Math.abs(r.year), { whole: true }) + (up ? '' : ' less'));
    out(root, 'table', [['Monthly payment now', m(r.from)], ['Monthly payment at the new rate', m(r.to)], ['Of which interest, first month', m(r.firstMonthInterest)]].map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join(''));
    out(root, 'verdict', Math.abs(r.month) < 0.5 ? 'Your payment stays about the same.'
      : up ? `Your payment would go up by about ${m(r.month, { whole: true })} a month, from ${m(r.from, { whole: true })} to ${m(r.to, { whole: true })}.`
      : `Your payment would go down by about <span class="save">${m(-r.month, { whole: true })} a month</span>, from ${m(r.from, { whole: true })} to ${m(r.to, { whole: true })}.`);
    const per25 = mortgageRateChange({ balance: v.bal, years: v.yrs, fromPct: v.from, toPct: v.from + 0.25, interestOnly: io }).month;
    out(root, 'note', `For your mortgage, each 0.25% change in the rate is worth about ${m(per25, { whole: true })} a month.`);
  });
})();
