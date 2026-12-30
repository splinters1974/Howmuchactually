/* Premium Bonds: typical win from a simulation, against a savings account after tax */
(function () {
  const { kit, premiumBonds, PREMIUM_BONDS: P } = window.HMA; const { num, bind, out, m, anyNull } = kit;
  const root = document.querySelector('[data-calc]');
  const $ = (id) => root.querySelector('#' + id);
  bind(root, () => {
    const v = { amt: num(root, 'amt'), rate: num(root, 'rate') };
    if (anyNull(v)) return false;
    if (v.amt < 25) return 'The least you can hold is £25.';
    if (v.amt > P.max) return `The most you can hold is £${P.max.toLocaleString('en-GB')}.`;
    const months = +$('months').value, tax = +$('tax').value / 100, yrs = months / 12;
    const r = premiumBonds({ amount: v.amt, months });
    const saved = v.amt * (Math.pow(1 + v.rate / 100, yrs) - 1) * (1 - tax);
    const w = (x) => m(x, { whole: true }), per = months === 12 ? 'a year' : `over ${yrs} years`;
    const pc = (x) => (Math.round(x / v.amt / yrs * 1000) / 10).toLocaleString('en-GB') + '% a year';
    out(root, 'median', w(r.median));
    out(root, 'save', w(saved));
    const better = saved > r.median;
    out(root, 'verdict', r.median === 0
      ? `Most people with ${w(v.amt)} would win <strong>nothing</strong> ${per}. ${Math.round(r.pNothing * 100)}% win no prize at all. A savings account would pay you ${w(saved)} after tax.`
      : better
        ? `A savings account would likely pay you more: <span class="save">${w(saved)}</span> after tax, against a typical win of ${w(r.median)} ${per}.`
        : `Premium Bonds would likely pay you more: a typical win of <span class="save">${w(r.median)}</span> ${per}, tax-free, against ${w(saved)} from the savings account after tax.`);
    out(root, 'table', [['Unlucky (1 in 10 win this or less)', r.p10], ['Typical (half win more, half less)', r.median], ['Lucky (1 in 10 win this or more)', r.p90], [`Average (the ${(P.rate * 100).toFixed(2)}% prize rate)`, r.mean], ['Savings account, after tax', saved]]
      .map(([l, x]) => `<tr${l.startsWith('Typical') ? ' class="total-row"' : ''}><td>${l}</td><td>${w(x)}${x > 0 ? ` <span class="hint">(${pc(x)})</span>` : ''}</td></tr>`).join(''));
    out(root, 'note', r.pNothing > 0.05 ? `${Math.round(r.pNothing * 100)}% of people with this much win nothing ${per}.` : `You'd expect about ${Math.round(r.expectedPrizes)} prizes ${per}, nearly all of them £25 to £100.`);
    out(root, 'rate-label', `Odds ${P.odds.toLocaleString('en-GB')} to 1`);
  });
})();
