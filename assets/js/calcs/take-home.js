/* Take-home pay from a salary, monthly, weekly or hourly pay */
(function () {
  const { kit, takeHome, TAX } = window.HMA; const { num, bind, out, m, anyNull } = kit;
  const root = document.querySelector('[data-calc]');
  const chk = (id) => root.querySelector('#' + id).checked;
  const per = root.querySelector('#per'), hrsRow = root.querySelector('[data-hours]');
  const sync = () => { hrsRow.hidden = per.value !== 'hour'; };
  per.addEventListener('change', sync); sync();
  bind(root, () => {
    const v = { pay: num(root, 'pay'), pen: num(root, 'pen') };
    const hrs = per.value === 'hour' ? num(root, 'hrs') : 0;
    if (anyNull(v) || hrs === null) return false;
    if (v.pen > 100) return 'Your pension needs to be 100% or less.';
    const gross = per.value === 'year' ? v.pay : per.value === 'month' ? v.pay * 12 : per.value === 'week' ? v.pay * 52 : v.pay * hrs * 52;
    const loans = ['plan1', 'plan2', 'plan4', 'plan5', 'pg'].filter(chk);
    const scot = chk('scot'), opts = { scotland: scot, pensionPct: v.pen, sacrifice: chk('sac'), loans };
    const r = takeHome({ ...opts, gross });
    const next = takeHome({ ...opts, gross: gross + 100 });
    const keep = Math.round(next.net - r.net);
    const w = (x) => m(x, { whole: true });
    out(root, 'verdict', `On ${w(gross)} a year you take home about <span class="save">${w(r.net / 12)} a month</span>, or ${w(r.net)} a year.`);
    out(root, 'month', w(r.net / 12));
    out(root, 'keep', keep + 'p');
    const rows = [['Salary', gross], ['Pension', -r.pension], ['Income Tax', -r.tax], ['National Insurance', -r.ni]];
    if (loans.length) rows.push(['Student loan', -r.loan]);
    rows.push(['Take-home', r.net]);
    const cell = (x, d) => `<td>${x < 0 ? '−' : ''}${w(Math.abs(x) / d)}</td>`;
    out(root, 'table', rows.map(([l, x]) => `<tr${l === 'Take-home' ? ' class="total-row"' : ''}><td>${l}</td>${cell(x, 1)}${cell(x, 12)}${cell(x, 52)}</tr>`).join(''));
    const notes = [];
    const ani = gross - r.pension;
    if (ani > 100000 && ani < 125140) notes.push("You're between £100,000 and £125,140, where you lose part of your tax-free allowance. Paying more into your pension would bring your income down and win some back.");
    else if (gross > 60000 && ani <= 100000) notes.push('If you or your partner claim Child Benefit, income over £60,000 means paying some or all of it back. We haven\'t taken that off.');
    if (r.pension > 0) notes.push(`${w(r.pension)} a year goes into your pension. That's still your money, just for later.`);
    out(root, 'note', notes.join(' '));
    out(root, 'rate-label', `Tax year ${TAX.year}${scot ? ', Scotland' : ''}`);
  });
})();
