/* Side income: do you need to tell HMRC, what tax you'd owe, and by when */
(function () {
  const { kit, sideIncome, SIDE_INCOME: S } = window.HMA; const { num, bind, out, m, anyNull } = kit;
  const root = document.querySelector('[data-calc]');
  const $ = (id) => root.querySelector('#' + id);
  const show = (q, on) => root.querySelectorAll(q).forEach((el) => { el.hidden = !on; });
  const w = (x) => m(x, { whole: true });
  const day = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' });
  bind(root, () => {
    const type = $('type').value, own = type === 'own', year = +$('year').value, Y = S[year];
    show('[data-trade]', !own); show('[data-own]', own);
    const v = { income: num(root, 'inc') };
    if (!own) { v.costs = num(root, 'costs'); v.job = num(root, 'job'); }
    if (anyNull(v)) return false;
    const opts = { ...v, type: own ? 'own' : 'trade', scotland: $('scot').checked, noAllowance: $('linked').checked, bigItem: $('big').checked };
    const r = sideIncome({ ...opts, year }), filing = $('sa').value === 'yes', t = today();
    let verdict, tell = 'No', tax = '£0', rows = [], dates = [], note = [];

    if (r.tell === 'own') {
      verdict = `<span class="save">No, you're unlikely to need to.</span> Selling your own belongings isn't trading, however many things you sell.`;
      note.push("It's different if you buy things to sell on for a profit, or make things to sell. If that's you, change where the money comes from.");
    } else if (r.tell === 'gains') {
      tell = 'Maybe'; tax = 'Depends';
      verdict = `Possibly, because of the item over ${w(S.possession)}. If you sold it for more than it cost you, there may be Capital Gains Tax to pay on it. The rest of your own things don't count.`;
      note.push("Cars and things with a limited life, like clocks, are usually exempt. HMRC's guide to Capital Gains Tax on personal possessions explains how to work it out.");
    } else if (r.tell === 'no') {
      verdict = `<span class="save">No.</span> You took ${w(v.income)}, and you don't need to tell HMRC about up to ${w(r.limit)} in this tax year. There's no tax to pay on it either.`;
      if (r.limit - v.income < 250) note.push("You're close to the limit, so keep an eye on it, and remember it covers all your side work added together.");
      note.push('Keep a note of what you were paid, in case HMRC ever asks.');
      if (v.costs > v.income) note.push('You made a loss. You could choose to register so you can claim it against other income.');
    } else {
      tell = 'Yes'; tax = w(r.total);
      const why = opts.noAllowance ? 'Income from your own employer, or a company or partnership you\'re connected with, can\'t use the tax-free allowance' : `You took ${w(v.income)}, which is over the ${w(r.limit)} limit for this tax year`;
      const owe = r.total >= 0.5 ? `You'd pay about ${w(r.total)} in tax.` : `But there's no tax to pay on it.`;
      verdict = `<strong>Yes.</strong> ${why}. ${owe}`;
      rows = [['You took', v.income], [r.usesAllowance ? 'Tax-free allowance' : 'Your costs', -r.deduct], ['Taxable profit', r.profit], ['Income Tax', r.tax]];
      if (r.ni) rows.push(['National Insurance', r.ni]);
      const regLate = t > Y.register, payLate = t > Y.pay;
      if (!filing) dates.push(regLate ? ['Now', `Register for Self Assessment on gov.uk. The date for this tax year was ${day(Y.register)}`] : ['By ' + day(Y.register), 'Register for Self Assessment on gov.uk']);
      if (!filing && regLate) dates.push(['Within 3 months', 'Send your tax return. HMRC will write to you with the exact date']);
      else dates.push(payLate ? ['Now', `Send your tax return. It was due by ${day(Y.pay)}`] : ['By ' + day(Y.pay), filing ? 'Add it to your tax return and send it online' : 'Send your tax return online']);
      if (r.total >= 0.5) dates.push(payLate ? ['Now', `Pay the tax. It was due by ${day(Y.pay)}, and interest is added until you do`] : ['By ' + day(Y.pay), 'Pay the tax you owe']);
      if (!filing && regLate && !payLate) note.push(r.total >= 0.5 ? `Don't panic about registering late. HMRC bases the penalty on tax still unpaid after ${day(Y.pay)}, so if you register now and pay by then, you may not get one.` : 'Don\'t panic about registering late. The penalty is based on unpaid tax, and you don\'t owe any.');
      if (r.usesAllowance && v.costs > 0) note.push(`We've used the ${w(r.limit)} allowance because it's bigger than your costs. You can't take off both.`);
      if (!r.usesAllowance && !opts.noAllowance) note.push(`We've used your costs because they're bigger than the ${w(r.limit)} allowance. Keep the receipts.`);
      if (r.loss > 0) note.push('You made a loss. You may be able to set it against other income on your tax return.');
      if (v.job <= 60000 ? v.job + r.profit > 60000 : v.job < 80000) note.push('With income over £60,000, you may have to pay back some Child Benefit. We haven\'t included that.');
    }
    if (!own && !opts.noAllowance && year < 2027 && v.income > 1000) {
      const n = sideIncome({ ...opts, year: 2027 });
      note.push(n.tell === 'no' ? `From 6 April 2027 the limit is due to be £3,000, so on the same amount you'd have nothing to report and nothing to pay.` : `From 6 April 2027 the allowance is due to be £3,000. On the same amount you'd still need to tell HMRC, and pay about ${w(n.total)}.`);
    }
    if (year === 2027 && !own) note.push('The £3,000 limit has been announced but still has to be passed by Parliament.');
    show('[data-sums]', rows.length > 0); show('[data-dates]', dates.length > 0);
    out(root, 'verdict', verdict); out(root, 'tell', tell); out(root, 'tax', tax);
    out(root, 'table', rows.map(([l, x]) => `<tr${l === 'Taxable profit' ? ' class="total-row"' : ''}><td>${l}</td><td>${x < 0 ? '−' : ''}${w(Math.abs(x))}</td></tr>`).join(''));
    out(root, 'dates', dates.map(([d, x]) => `<tr><td>${d}</td><td style="text-align:left">${x}</td></tr>`).join(''));
    out(root, 'note', note.join(' '));
    out(root, 'rate-label', `Tax year ${Y.label}${opts.scotland && !own ? ', Scotland' : ''}`);
    return true;
  });
})();
