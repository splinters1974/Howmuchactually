/* Electric car through salary sacrifice, inside the guide: cost a month from take-home pay, year by year */
(function () {
  const { kit, evSacrifice, companyCarRules, livingWage, sacrificeFloor } = window.HMA; const { num, bind, out, m, anyNull } = kit;
  const root = document.querySelector('[data-calc]'), today = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' });
  const rules = companyCarRules(today), rate = livingWage(today);
  const w = (x) => m(x, { whole: true });
  bind(root, () => {
    const v = { salary: num(root, 'es-salary'), sacrificeMonth: num(root, 'es-give'), listPrice: num(root, 'es-list'), hours: num(root, 'es-hours') };
    if (anyNull(v)) return false;
    if (v.sacrificeMonth * 12 > v.salary) return "That's more pay than you earn. Check the pay you'd give up each month.";
    const r = evSacrifice({ ...v, scotland: root.querySelector('#es-nation').value === 'scot', rules });
    const floor = sacrificeFloor({ sacrificeMonth: v.sacrificeMonth, hours: v.hours, rate }), low = v.salary < floor;
    out(root, 'verdict', low ? `You may not be able to do this. It would take your pay below the minimum wage. For ${v.hours} hours a week, you'd need to earn about ${w(floor)}.`
      : `The car would take about <span class="save">${w(r.month)} a month</span> from your take-home pay, not ${w(v.sacrificeMonth)}.`);
    out(root, 'years', r.rows.map((y) => `<tr><td>${y.year}</td><td>${y.pct}%</td><td>${w(y.carTax)}</td><td>${w(y.month)}</td></tr>`).join(''));
    const notes = [];
    if (!low) notes.push(`Over four years that averages ${w(r.average)} a month. Leasing the same car yourself only works out cheaper if the lease, insurance, servicing and tyres come to less than that.`);
    if (!low && v.salary > 100000) notes.push('Your saving is bigger because giving up pay over £100,000 wins back some of your tax-free allowance.');
    notes.push(`The minimum wage check uses £${rate.toFixed(2)} an hour, the rate for people aged 21 and over. This assumes your pay, tax bands and the amount you give up all stay the same.`);
    out(root, 'note', notes.join(' '));
  });
})();
