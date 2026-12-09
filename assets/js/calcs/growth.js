/* What could my savings or pension grow to? Compound growth, tax relief, employer money, charges and inflation */
(function () {
  const { kit, savingsGrowth } = window.HMA; const { num, bind, out, m, anyNull } = kit;
  const root = document.querySelector('[data-calc]');
  const money = (x) => m(x, { whole: true });
  const INFL = 2;
  function chart(series) {
    const W = 560, H = 200, P = { l: 8, r: 8, t: 10, b: 22 };
    const maxY = Math.max(...series.map((s) => s.pot), 1), maxX = series[series.length - 1].year || 1;
    const x = (v) => P.l + v / maxX * (W - P.l - P.r), y = (v) => H - P.b - v / maxY * (H - P.t - P.b);
    const line = (k) => series.map((s, i) => `${i ? 'L' : 'M'}${x(s.year).toFixed(1)},${y(s[k]).toFixed(1)}`).join(' ');
    const area = `${line('pot')} L${x(maxX)},${y(0)} L${x(0)},${y(0)} Z`;
    const ticks = [0, Math.round(maxX / 2), maxX].map((t) => `<text x="${x(t)}" y="${H - 6}" text-anchor="${t === 0 ? 'start' : t === maxX ? 'end' : 'middle'}">${t ? t + ' yrs' : 'Now'}</text>`).join('');
    return `<svg viewBox="0 0 ${W} ${H}" role="img"><path d="${area}" class="g-area"/><path d="${line('pot')}" class="g-pot"/><path d="${line('paid')}" class="g-paid"/>${ticks}</svg>
      <div class="g-key"><span class="k-pot">Your pot</span><span class="k-paid">What it cost you</span></div>`;
  }
  bind(root, () => {
    const pension = root.querySelector('#kind').value === 'pension';
    root.querySelectorAll('[data-show]').forEach((el) => { el.hidden = !pension; });
    root.querySelector('#trate').closest('div').hidden = !pension;
    const v = { start: num(root, 'start'), monthly: num(root, 'monthly'), employer: pension ? num(root, 'employer') : 0, age: num(root, 'age'), until: num(root, 'until'), fee: num(root, 'fee') };
    const growthEl = root.querySelector('#growth'); const growth = growthEl.value === '' ? null : Number(growthEl.value);
    if (anyNull(v) || growth === null || !Number.isFinite(growth)) return false;
    if (v.until <= v.age) return 'The age you want it by needs to be later than your age now.';
    if (v.until - v.age > 70) return 'Put in a gap of 70 years or less.';
    if (growth > 15) return 'That growth rate is very high. Try something between 0% and 8%.';
    const real = root.querySelector('#real').checked;
    const base = { start: v.start, monthly: v.monthly, employer: v.employer, growthPct: growth, feePct: v.fee, pension, taxRatePct: Number(root.querySelector('#trate').value), inflationPct: INFL, real };
    const years = v.until - v.age;
    const r = savingsGrowth({ ...base, years });
    out(root, 'rate-label', `By age ${v.until}${real ? ", in today's money" : ''}`);
    out(root, 'pot', money(r.pot));
    out(root, 'paid', money(r.paid));
    out(root, 'verdict', `By ${v.until}, your ${pension ? 'pension' : 'savings'} could be worth about <strong>${money(r.pot)}</strong>${real ? " in today's money" : ''}.`);
    out(root, 'chart', chart(r.series));
    const rows = [['You put in', r.paid]];
    if (pension) rows.push(['Tax relief', r.relief], ['Your employer', r.employer]);
    rows.push(['Growth, after charges', r.growth], ['Your pot', r.pot]);
    out(root, 'table', rows.map(([l, x], i) => `<tr${i === rows.length - 1 ? ' class="total-row"' : ''}><td>${l}</td><td>${money(x)}</td></tr>`).join(''));
    // The point of compound growth: what waiting costs
    const wait = Math.min(10, years - 1);
    if (wait >= 1) {
      const later = savingsGrowth({ ...base, years: years - wait });
      const laterPot = real ? later.nominal / Math.pow(1 + INFL / 100, years) : later.pot;
      const laterPaid = real ? later.paid / Math.pow(1 + INFL / 100, wait) : later.paid;
      out(root, 'later', `Start ${wait} year${wait > 1 ? 's' : ''} later, at ${v.age + wait}, and it could be about <strong>${money(laterPot)}</strong>. Waiting saves you ${money(r.paid - laterPaid)} in payments, but costs you about <strong>${money(r.pot - laterPot)}</strong> by ${v.until}.`);
    } else out(root, 'later', '');
    out(root, 'note', pension
      ? `Every ${money(v.monthly)} you pay puts ${money(r.intoPotMonthly - v.employer)} in your pension${Number(root.querySelector('#trate').value) > 20 ? `, and costs you ${money(r.costYouMonthly)} once you've claimed your extra relief` : ''}.${real ? ` On your statement it would show as about ${money(r.nominal)}, but that will buy less by then.` : ''} Growth is an example, not a promise.`
      : 'Growth is an example, not a promise. Investments can fall as well as rise.');
  });
})();
