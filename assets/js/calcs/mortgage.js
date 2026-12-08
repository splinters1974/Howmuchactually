/* Mortgage repayments and overpayments */
(function () {
  const { kit, mortgage } = window.HMA; const { num, bind, out, m, anyNull } = kit;
  const root = document.querySelector('[data-calc]');
  const money = (x) => m(x, { whole: true });
  const span = (n) => { const y = Math.floor(n / 12), mo = n % 12; return [y ? `${y} year${y === 1 ? '' : 's'}` : '', mo ? `${mo} month${mo === 1 ? '' : 's'}` : ''].filter(Boolean).join(' ') || '0 months'; };
  bind(root, () => {
    const v = { loan: num(root, 'loan'), rate: num(root, 'rate'), years: num(root, 'years'), over: num(root, 'over'), lump: num(root, 'lump') };
    if (anyNull(v)) return false;
    if (v.years < 1 || v.years > 40) return 'Put in a term between 1 and 40 years.';
    if (v.rate > 25) return 'That interest rate looks too high. Put it in as a percentage, for example 4.5.';
    const io = root.querySelector('#type').value === 'io';
    const r = mortgage({ loan: v.loan, ratePct: v.rate, years: v.years, interestOnly: io, monthlyOver: v.over, lump: v.lump });
    out(root, 'pay', m(r.payment));
    out(root, 'saved', r.hasOver ? money(r.interestSaved) : '–');
    if (!r.hasOver) out(root, 'verdict', `You'll pay <strong>${m(r.payment)} a month</strong>, and ${money(r.plain.interest)} in interest over the term.`);
    else if (io) out(root, 'verdict', `Overpaying would cut what you still owe at the end from ${money(r.plain.left)} to <span class="save">${money(r.over.left)}</span>, and save ${money(r.interestSaved)} in interest.`);
    else out(root, 'verdict', `Overpaying would clear your mortgage <span class="save">${span(r.monthsSaved)} sooner</span> and save you ${money(r.interestSaved)} in interest.`);
    const rows = [['Monthly payment', m(r.payment), r.hasOver ? m(r.payment + v.over) : '–']];
    if (!io) rows.push(['Paid off in', span(r.plain.months), r.hasOver ? span(r.over.months) : '–']);
    rows.push(['Total interest', money(r.plain.interest), r.hasOver ? money(r.over.interest) : '–']);
    if (io) rows.push(['Still owed at the end', money(r.plain.left), r.hasOver ? money(r.over.left) : '–']);
    out(root, 'table', rows.map(([l, a, b]) => `<tr><td>${l}</td><td>${a}</td><td>${b}</td></tr>`).join(''));
    const notes = [];
    const firstYear = v.over * 12 + v.lump;
    if (firstYear > v.loan * 0.1) notes.push(`That's ${money(firstYear)} in the first year, more than 10% of what you owe. On many fixed deals that would mean an early repayment charge, so check your limit first.`);
    if (io && !r.hasOver) notes.push(`With interest-only, you'll still owe the full ${money(v.loan)} at the end, so you'll need a plan to pay it off.`);
    out(root, 'note', notes.join(' '));
    out(root, 'rate-label', io ? 'Interest-only' : 'Repayment');
  });
})();
