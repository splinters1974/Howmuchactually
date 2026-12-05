/* Pay rise: take-home before and after, 2026/27 rates */
(function () {
  const { kit, payRise, TAX } = window.HMA; const { num, bind, out, m, anyNull } = kit;
  const root = document.querySelector('[data-calc]');
  const chk = (id) => root.querySelector('#' + id).checked;
  bind(root, () => {
    const v = { now: num(root, 'now'), nw: num(root, 'new'), pen: num(root, 'pen') };
    if (anyNull(v)) return false;
    if (v.pen > 100) return 'Your pension needs to be 100% or less.';
    const loans = ['plan1', 'plan2', 'plan4', 'plan5', 'pg'].filter(chk);
    const scot = chk('scot');
    const r = payRise(v.now, v.nw, { scotland: scot, pensionPct: v.pen, sacrifice: chk('sac'), loans });
    const yr = (x) => m(x, { whole: true });
    if (r.extraGross <= 0) {
      out(root, 'verdict', v.nw === v.now ? 'Put in your new salary to see how much of the rise you keep.' : `Your take-home pay would go down by about ${yr(-r.extraNet)} a year, which is ${m(-r.extraNet / 12, { whole: true })} a month.`);
      out(root, 'month', m(r.extraNet / 12, { whole: true })); out(root, 'keep', '–');
    } else {
      out(root, 'verdict', `Of your ${yr(r.extraGross)} rise, you'll keep about <span class="save">${yr(r.extraNet)} a year</span>. That's ${m(r.extraNet / 12, { whole: true })} more in your pocket each month.`);
      out(root, 'month', m(r.extraNet / 12, { whole: true }));
      out(root, 'keep', Math.round(r.keep * 100) + 'p');
    }
    const rows = [['Salary', r.a.gross, r.b.gross], ['Pension', -r.a.pension, -r.b.pension], ['Income Tax', -r.a.tax, -r.b.tax], ['National Insurance', -r.a.ni, -r.b.ni]];
    if (loans.length) rows.push(['Student loan', -r.a.loan, -r.b.loan]);
    rows.push(['Take-home a year', r.a.net, r.b.net], ['Take-home a month', r.a.net / 12, r.b.net / 12]);
    out(root, 'table', rows.map(([l, a, b]) => `<tr${l.startsWith('Take-home') ? ' class="total-row"' : ''}><td>${l}</td><td>${a < 0 ? '−' : ''}${yr(Math.abs(a))}</td><td>${b < 0 ? '−' : ''}${yr(Math.abs(b))}</td></tr>`).join(''));
    // Plain-English note on why the figure is what it is
    const lo = Math.min(v.now, v.nw), hi = Math.max(v.now, v.nw);
    const notes = [];
    if (hi > 100000 && lo < 125140) notes.push("Part of this rise falls between £100,000 and £125,140, where you lose £1 of your tax-free allowance for every £2 you earn. That's why you keep so little of it. Paying more into your pension could bring your income back below £100,000.");
    else if (scot && hi > 43662 && lo < 75000 && hi > 43662) notes.push('In Scotland, the 42% higher rate starts at £43,663, so more of your rise is taxed at that rate.');
    else if (!scot && lo < 50270 && hi > 50270) notes.push('Part of your rise takes you over £50,270, where the higher rate of tax (40%) starts. You only pay it on the part above that line.');
    if (r.extraPension > 1) notes.push(`An extra ${yr(r.extraPension)} a year also goes into your pension. That's still your money, just for later.`);
    out(root, 'note', notes.join(' '));
    out(root, 'rate-label', `Tax year ${TAX.year}${scot ? ', Scotland' : ''}`);
  });
})();
