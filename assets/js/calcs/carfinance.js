/* Lease vs PCP vs buy, over the same number of months */
(function () {
  const { kit, carFinance } = window.HMA; const { num, bind, out, m, anyNull } = kit;
  const root = document.querySelector('[data-calc]');
  const money = (x) => m(x, { whole: true });
  bind(root, () => {
    const ids = ['months', 'miles', 'allow', 'l-up', 'l-mon', 'l-n', 'l-fee', 'l-ex', 'p-dep', 'p-mon', 'p-n', 'p-fee', 'p-ex', 'p-bal', 'p-val', 'b-price', 'b-val', 'b-loan', 'b-apr', 'b-sav'];
    const v = Object.fromEntries(ids.map((id) => [id, num(root, id)]));
    if (anyNull(v)) return false;
    if (v.months < 1) return 'Put in how many months you\'ll have the car.';
    if (v['b-loan'] > v['b-price']) return "You can't borrow more than the price of the car.";
    const r = carFinance({ months: v.months, milesYear: v.miles, allowanceYear: v.allow,
      lease: { upfront: v['l-up'], monthly: v['l-mon'], payments: v['l-n'], fees: v['l-fee'], excessPence: v['l-ex'] },
      pcp: { deposit: v['p-dep'], monthly: v['p-mon'], payments: v['p-n'], fees: v['p-fee'], excessPence: v['p-ex'], balloon: v['p-bal'], value: v['p-val'] },
      buy: { price: v['b-price'], borrow: v['b-loan'], apr: v['b-apr'], savingsPct: v['b-sav'], value: v['b-val'] } });
    const opts = [['Lease', r.lease], ['PCP', r.pcp], ['Buying', r.buy]].sort((a, b) => a[1].total - b[1].total);
    const [best, next] = opts;
    const period = v.months % 12 === 0 ? `${v.months / 12} year${v.months === 12 ? '' : 's'}` : `${v.months} months`;
    out(root, 'rate-label', 'Over ' + period);
    out(root, 'verdict', `<strong>${best[0]}</strong> works out cheapest, at about ${money(best[1].total)} over ${period}. That's <span class="save">${money(next[1].total - best[1].total)} less</span> than ${{ Lease: 'leasing', PCP: 'PCP', Buying: 'buying' }[next[0]]}.`);
    out(root, 'best-label', best[0] + ', in total');
    out(root, 'best', money(best[1].total));
    out(root, 'month', money(best[1].perMonth));
    out(root, 'table', opts.map(([l, o], i) => `<tr${i === 0 ? ' class="total-row"' : ''}><td>${l}</td><td>${money(o.total)}</td><td>${money(o.perMonth)}</td></tr>`).join(''));
    const notes = [];
    notes.push(r.pcp.kept ? `With PCP, paying the final payment and keeping the car works out ${money(r.pcp.handBack - r.pcp.keep)} better than handing it back, because it's worth more than the final payment.` : 'With PCP, handing the car back works out better than paying the final payment, so that\'s the figure we use.');
    if (r.excessMiles > 0) notes.push(`You'd go about ${Math.round(r.excessMiles).toLocaleString('en-GB')} miles over your allowance, which adds ${money(r.lease.excess)} to the lease.`);
    notes.push(`Buying costs ${money(r.buy.depreciation)} in lost value${r.buy.loanCost > 0 ? `, ${money(r.buy.loanCost)} in loan interest` : ''}${r.buy.lostInterest > 0 ? ` and ${money(r.buy.lostInterest)} in savings interest you give up` : ''}.`);
    out(root, 'note', notes.join(' '));
  });
})();
