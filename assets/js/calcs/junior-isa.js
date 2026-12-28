/* What could a Junior ISA be worth at 18? Cash and investments side by side, and what to pay in to reach a target */
(function () {
  const { kit, juniorIsa, JUNIOR_ISA: J } = window.HMA; const { num, bind, out, m, anyNull } = kit;
  const root = document.querySelector('[data-calc]');
  // These are examples decades ahead, so don't show false precision
  const w = (x) => m(x, { whole: true }), near = (x) => w(x >= 1000 ? Math.round(x / 100) * 100 : x >= 100 ? Math.round(x / 10) * 10 : x);
  const up = (x) => w(Math.ceil(x - 0.005));
  bind(root, () => {
    const v = { age: num(root, 'age'), monthly: num(root, 'monthly'), start: num(root, 'start'), target: num(root, 'target'), cashPct: num(root, 'cash'), feePct: num(root, 'fee') };
    if (anyNull(v)) return false;
    if (v.age >= 18) return 'Junior ISAs are only for under-18s. At 18 you can open an adult ISA.';
    if (v.cashPct > 15) return 'That interest rate is very high. Try something between 0% and 6%.';
    const r = juniorIsa(v), left = r.years === 1 ? '1 year' : `${Number(r.years.toFixed(1))} years`;
    out(root, 'rate-label', `At 18, in ${left}`);
    out(root, 'paid', w(r.paid)); out(root, 'cash', near(r.cash.pot)); out(root, 'mid', near(r.mid.pot));
    out(root, 'verdict', r.paid ? `You'd have paid in ${w(r.paid)}. In cash, it could be worth about <strong>${near(r.cash.pot)}</strong> when they're 18. Invested, it could be about ${near(r.low.pot)} to ${near(r.high.pot)}, or less if investments do badly.` : 'Put in a monthly amount, or something already saved, to see what it could be worth.');
    out(root, 'table', [[`Cash at ${v.cashPct}%`, r.cash], [`Invested, low (${J.growth.low}%)`, r.low], [`Invested, middle (${J.growth.mid}%)`, r.mid], [`Invested, high (${J.growth.high}%)`, r.high]].map(([l, x]) => `<tr><td>${l}</td><td>${near(x.pot)}</td><td>${near(x.today)}</td></tr>`).join(''));
    const el = root.querySelector('[data-out="need"]'); el.hidden = !v.target;
    if (v.target) {
      const many = r.cash.need * 12 > J.limit;
      out(root, 'need', r.cash.need === 0 && r.mid.need === 0 ? `What's already saved could reach ${w(v.target)} by 18 without paying in any more.`
        : `To reach <strong>${w(v.target)}</strong> by 18, you'd need to put in about <strong>${up(r.cash.need)} a month</strong> in cash, or ${up(r.mid.need)} if it's invested and grows at the middle rate.${v.start ? ' That\'s on top of what\'s already saved.' : ''}${many ? ` That's more than the ${w(J.limit)} a year limit, so you'd need some of it in another account.` : ''}`);
    }
    const note = [];
    if (r.over) note.push(`${w(v.monthly)} a month is ${w(r.yearly)} a year, which is over the ${w(J.limit)} limit for each child. Anything above that would have to go somewhere else.`);
    if (v.start > J.limit) note.push(`You can only add ${w(J.limit)} a year, so if that money isn't already in a Junior ISA or Child Trust Fund, it would take more than one year to move in.`);
    if (r.years <= 5) note.push(`With ${left} to go, investments wouldn't have long to recover from a fall.`);
    note.push('These are examples, not promises.');
    out(root, 'note', note.join(' '));
    return true;
  });
})();
