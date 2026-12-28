/* Commute: cheapest rail ticket for the days you travel */
(function () {
  const { kit, commuteCost } = window.HMA; const { num, bind, out, m, anyNull } = kit;
  const root = document.querySelector('[data-calc]');
  bind(root, () => {
    const v = { days: num(root, 'days'), weeks: num(root, 'weeks'), day: num(root, 'day'), flexi: num(root, 'flexi'), weekly: num(root, 'weekly'), monthly: num(root, 'monthly'), annual: num(root, 'annual'), drive: num(root, 'drive') };
    if (anyNull(v)) return false;
    if (v.days <= 0 || v.days > 7) return 'Put in how many days a week you travel, from 1 to 7.';
    if (v.weeks <= 0 || v.weeks > 52) return 'Put in the weeks a year you travel, up to 52.';
    const r = commuteCost({ days: v.days, weeks: v.weeks, dayReturn: v.day, weekly: v.weekly, monthly: v.monthly, annual: v.annual, flexi: v.flexi, drive: v.drive });
    if (!r.best) return 'Put in at least one fare.';
    const w = (x) => m(x, { whole: true }), p = (x) => m(x);
    const next = r.options[1];
    out(root, 'verdict', `Your cheapest option is <span class="save">${r.best.name}</span>, about ${w(r.best.cost)} a year${next ? `, ${w(next.cost - r.best.cost)} less than ${next.name}` : ''}.`);
    out(root, 'best', w(r.best.cost));
    out(root, 'perday', p(r.best.perDay));
    out(root, 'table', r.options.map((o, i) => `<tr${i === 0 ? ' class="total-row"' : ''}><td>${o.name[0].toUpperCase() + o.name.slice(1)}</td><td>${w(o.cost)}</td><td>${p(o.perDay)}</td></tr>`).join(''));
    const notes = [];
    if (v.flexi && v.days * 4 > 8 && !v.day) notes.push('A Flexi Season only covers 8 days in 28. Add a day return fare so we can price the extra days.');
    if (v.days <= 2 && v.flexi) notes.push('At 2 days a week or fewer, one Flexi Season covers every trip.');
    out(root, 'note', notes.join(' '));
    out(root, 'rate-label', `${Math.round(r.trips)} days in the office a year`);
  });
})();
