/* Tax on savings interest, 2026/27 and 2027/28 */
(function () {
  const { kit, savingsTax } = window.HMA; const { num, bind, out, m } = kit;
  const root = document.querySelector('[data-calc]');
  bind(root, () => {
    const inc = num(root, 'inc'), bal = num(root, 'bal'), rate = num(root, 'rate');
    if ([inc, bal, rate].some((x) => x === null)) return false;
    const interest = bal * rate / 100;
    const a = savingsTax({ income: inc, interest, year: '2026' });
    const b = savingsTax({ income: inc, interest, year: '2027' });
    out(root, 'now', m(a.tax)); out(root, 'next', m(b.tax));
    const rows = [['Interest a year', m(interest)]];
    if (b.fromPA > 0) rows.push(['Covered by your Personal Allowance', m(b.fromPA)]);
    if (b.srs > 0) rows.push(['Starting rate for savings (0%)', m(b.srs)]);
    rows.push([`Personal Savings Allowance (${m(b.psaAllowance)})`, m(b.psa)]);
    rows.push(['Interest that\'s taxed', m(b.taxed)]);
    rows.push(['Tax from April 2027', m(b.tax)]);
    out(root, 'table', rows.map(([x, y]) => `<tr><td>${x}</td><td>${y}</td></tr>`).join(''));
    const extra = b.tax - a.tax;
    let verdict;
    if (b.tax < 0.005) verdict = `No tax to pay. All ${m(interest)} of your interest is within your tax-free allowances.`;
    else verdict = `From April 2027 you'd pay about ${m(b.tax)} a year in tax on your interest, ${m(extra)} more than this year.`;
    out(root, 'verdict', verdict);
    let note = '';
    if (b.tax >= 0.005) note = `In a cash ISA, this interest would be tax-free, saving you ${m(b.tax)} a year from April.`;
    else if (b.psaAllowance > 0 && b.psa > 0 && b.psaAllowance - b.psa < 200) note = `You're close to your allowance: about ${m(b.psaAllowance - b.psa)} more interest a year and you'd start paying tax.`;
    if (b.band === 'higher' && inc - 12570 <= 37700) note += ' Your interest takes you into the higher rate band, which halves your allowance to £500.';
    out(root, 'note', note.trim());
  });
})();
