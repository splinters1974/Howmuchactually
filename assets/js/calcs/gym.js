/* Gym or any membership: cost per visit, break-even visits and pay-as-you-go comparison */
(function () {
  const { kit, membershipValue } = window.HMA; const { num, bind, out, m, anyNull } = kit;
  const root = document.querySelector('[data-calc]');
  bind(root, () => {
    const v = { monthly: num(root, 'monthly'), join: num(root, 'join'), term: num(root, 'term'), visits: num(root, 'visits'), payg: num(root, 'payg') };
    if (anyNull(v)) return false;
    const r = membershipValue({ monthly: v.monthly, joinFee: v.join, visitsMonth: v.visits, payg: v.payg, termMonths: v.term });
    const yr = (x) => m(x, { whole: true });
    const be = Number.isFinite(r.breakEven) ? (Math.ceil(r.breakEven * 2) / 2).toLocaleString('en-GB') : '–';
    if (v.visits === 0) {
      out(root, 'verdict', `If you don't go, the membership costs you <span class="warn">${yr(r.year)} a year</span> for nothing. Worth cancelling, once you've checked your minimum term.`);
      out(root, 'per', '–');
    } else if (v.payg === 0) {
      out(root, 'verdict', `Each visit costs you ${m(r.perVisit)}. Put in the price of a single visit to see whether paying as you go would be cheaper.`);
      out(root, 'per', m(r.perVisit));
    } else if (r.saving >= 0) {
      out(root, 'verdict', `<span class="save">Yes, it's worth it.</span> Each visit costs you ${m(r.perVisit)}, against ${m(v.payg)} paying as you go. That saves you about ${yr(r.saving)} a year.`);
      out(root, 'per', m(r.perVisit));
    } else {
      out(root, 'verdict', `<span class="warn">Not at the moment.</span> Each visit costs you ${m(r.perVisit)}, against ${m(v.payg)} paying as you go. Paying each time would save you about ${yr(-r.saving)} a year, unless you go more often.`);
      out(root, 'per', m(r.perVisit));
    }
    out(root, 'be', be);
    const rows = [['Membership, first year', yr(r.year)], ['Paying as you go, a year', v.payg > 0 ? yr(r.paygYear) : '–'], ['Visits a year', Math.round(r.visitsYear).toLocaleString('en-GB')]];
    if (v.term > 0) rows.push([`Locked in for the minimum term (${v.term} months)`, yr(r.lockedIn)]);
    out(root, 'table', rows.map(([l, x]) => `<tr><td>${l}</td><td>${x}</td></tr>`).join(''));
    const notes = [];
    if (v.join > 0) notes.push(`The ${yr(v.join)} joining fee is counted in the first year. In later years, each visit costs ${m(v.visits > 0 ? v.monthly * 12 / r.visitsYear : 0)}.`);
    if (v.payg > 0 && Number.isFinite(r.breakEven) && v.visits > 0 && v.visits < r.breakEven) notes.push(`Going ${be} times a month or more would make the membership the cheaper option.`);
    out(root, 'note', notes.join(' '));
  });
})();
