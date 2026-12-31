/* Mileage tax relief, inside the guide: this year and the four before */
(function () {
  const { kit, mileageRelief, mileageYears } = window.HMA; const { num, bind, out, m, anyNull } = kit;
  const root = document.querySelector('[data-calc]');
  const years = mileageYears(new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' }));
  const w = (x) => m(x, { whole: true });
  bind(root, () => {
    const v = { miles: num(root, 'mr-miles'), paidPence: num(root, 'mr-paid') };
    if (anyNull(v)) return false;
    const ratePct = Number(root.querySelector('#mr-rate').value);
    const rows = years.map((y) => ({ ...y, ...mileageRelief({ ...v, ratePct, year: y.year }) }));
    const now = rows[0], before = rows.slice(1).reduce((s, r) => s + r.relief, 0);
    out(root, 'verdict', now.relief < 1 ? `There's nothing to claim. You're paid the full approved amount for this tax year.`
      : `You could get about <span class="save">${w(now.relief)}</span> back for this tax year${before >= 1 ? `, and up to ${w(before)} more for the four years before` : ''}.`);
    out(root, 'years', rows.map((r) => `<tr><td>${r.year}</td><td>${w(r.relief)}</td><td>${r.by}</td></tr>`).join(''));
    const notes = ['This assumes the same miles and the same pay per mile each year. Work out each year on its own if yours changed.'];
    if (rows.some((r) => r.gap > 2500)) notes.unshift("The amount you'd claim on is over £2,500 in at least one year, so you'd need to use a Self Assessment tax return for that year.");
    if (now.relief >= 1 && before < 1) notes.unshift("You'd have nothing to claim for earlier years, because the approved rates were lower then.");
    if (now.paid > now.approved) notes.unshift('Anything your employer pays above the approved amount is taxed as pay.');
    out(root, 'note', notes.join(' '));
  });
})();
