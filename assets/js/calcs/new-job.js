/* New job or stay: take-home after tax, pension, student loan and commuting, plus pay per hour including travel */
(function () {
  const { kit, jobCompare, TAX } = window.HMA; const { num, bind, out, m, anyNull } = kit;
  const root = document.querySelector('[data-calc]');
  const chk = (id) => root.querySelector('#' + id).checked;
  const job = (p) => ({ gross: num(root, p + 'sal'), hoursWeek: num(root, p + 'hrs'), pensionPct: num(root, p + 'pen'), employerPct: num(root, p + 'emp'), officeDays: num(root, p + 'days'), minsEachWay: num(root, p + 'mins'), milesEachWay: num(root, p + 'miles'), travelMonth: num(root, p + 'travel'), careMonth: num(root, p + 'care') });
  bind(root, () => {
    const a = job('a-'), b = job('b-'), ppm = num(root, 'ppm');
    if (anyNull(a) || anyNull(b) || ppm === null) return false;
    if (a.pensionPct > 100 || b.pensionPct > 100) return 'Your pension needs to be 100% or less.';
    if (a.officeDays > 7 || b.officeDays > 7) return 'Days a week you travel in needs to be 7 or less.';
    const loan = root.querySelector('#loan').value;
    const scot = chk('scot'), sac = chk('sac');
    const r = jobCompare({ ...a, sacrifice: sac, pencePerMile: ppm }, { ...b, sacrifice: sac, pencePerMile: ppm }, { scotland: scot, loans: loan ? [loan] : [] });
    const yr = (x) => m(x, { whole: true });
    const signed = (x) => (x < 0 ? '−' : '') + yr(Math.abs(x));
    const better = r.net >= 0, costs = r.a.care || r.b.care ? ', commuting and childcare' : ' and commuting';
    let v = better
      ? `The new job would leave you about <span class="save">${yr(r.net)} a year</span> better off after tax${costs}. That's ${yr(r.net / 12)} a month.`
      : `The new job would leave you about <span class="warn">${yr(-r.net)} a year</span> worse off after tax${costs}. That's ${yr(-r.net / 12)} a month.`;
    if (Math.abs(r.net) < 1) v = `After tax${costs}, both jobs leave you with the same take-home pay.`;
    out(root, 'verdict', v);
    out(root, 'year', signed(r.net)); out(root, 'month', signed(r.net / 12));
    const hrs = (h) => Math.round(h).toLocaleString('en-GB') + ' hrs';
    const rows = [
      ['Salary', yr(r.a.th.gross), yr(r.b.th.gross)],
      ['Take-home pay', yr(r.a.th.net), yr(r.b.th.net)],
      ['Commuting costs', '−' + yr(r.a.commute), '−' + yr(r.b.commute)],
      ...(r.a.care || r.b.care ? [['Childcare', '−' + yr(r.a.care), '−' + yr(r.b.care)]] : []),
      [`Left after commuting${r.a.care || r.b.care ? ' and childcare' : ''}`, yr(r.a.net), yr(r.b.net), true],
      ['Into your pension (you and employer)', yr(r.a.th.pension + r.a.employer), yr(r.b.th.pension + r.b.employer)],
      ['Time commuting a year', hrs(r.a.commuteHours), hrs(r.b.commuteHours)],
      ['Pay per hour, including travel', m(r.a.hourly), m(r.b.hourly), true]
    ];
    out(root, 'table', rows.map(([l, x, y, t]) => `<tr${t ? ' class="total-row"' : ''}><td>${l}</td><td>${x}</td><td>${y}</td></tr>`).join(''));
    // What the move pays for the extra time it takes, work and travel together
    const more = r.b.hours - r.a.hours;
    out(root, 'perhour', more < 1 ? (r.net > 0 ? "You'd be better off without giving up any extra time." : '')
      : r.net > 0 ? `You'd give up about ${hrs(more).replace(' hrs', ' hours')} more a year to work and travel, so you'd gain about <strong>${m(r.net / more)} for each extra hour</strong>.`
        : `You'd give up about ${hrs(more).replace(' hrs', ' hours')} more a year to work and travel, with nothing extra to show for it.`);
    const notes = [];
    if (Math.abs(r.commuteHours) >= 1) notes.push(`The new job ${r.commuteHours > 0 ? 'adds' : 'saves'} about ${hrs(Math.abs(r.commuteHours))} of travel a year, roughly ${Math.round(Math.abs(r.commuteHours) / 7.5)} working days.`);
    if (r.pension >= 1) notes.push(`An extra ${yr(r.pension)} a year would also go into your pension. It's not in your take-home pay, but it's still your money.`);
    else if (r.pension <= -1) notes.push(`${yr(-r.pension)} a year less would go into your pension, which is worth weighing up alongside the pay.`);
    out(root, 'note', notes.join(' '));
    out(root, 'rate-label', `Tax year ${TAX.year}${scot ? ', Scotland' : ''}`);
  });
})();
