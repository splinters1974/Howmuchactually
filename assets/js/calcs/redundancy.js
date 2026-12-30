/* Statutory redundancy pay, notice and the tax-free limit */
(function () {
  const { kit, redundancyPay, REDUNDANCY: R } = window.HMA; const { num, bind, out, m, anyNull } = kit;
  const root = document.querySelector('[data-calc]');
  bind(root, () => {
    const v = { age: num(root, 'age'), years: num(root, 'years'), pay: num(root, 'pay'), extra: num(root, 'extra') };
    if (anyNull(v)) return false;
    if (v.age < 16 || v.age > 100) return 'Put in your age in years.';
    if (v.years > v.age - 14) return "That's more years than you could have worked at your age.";
    const r = redundancyPay({ age: v.age, years: v.years, weeklyPay: v.pay, extra: v.extra });
    const w = (x) => m(x, { whole: true });
    out(root, 'verdict', r.eligible
      ? `You're due at least <span class="save">${w(r.statutory)}</span> in statutory redundancy pay${v.extra ? `, ${w(r.total)} with your employer's extra` : ''}${r.taxable ? `. ${w(r.taxable)} of it is over the tax-free limit` : ', all tax-free'}.`
      : `You need 2 full years with your employer for statutory redundancy pay. You're still due at least ${r.noticeWeeks} week${r.noticeWeeks > 1 ? 's' : ''}' notice or pay in lieu.`);
    out(root, 'stat', w(r.statutory));
    out(root, 'weeks', String(r.weeks));
    const rows = [['Weekly pay we used', r.week], ['Statutory redundancy pay', r.statutory]];
    if (v.extra) rows.push(["Your employer's extra", v.extra], ['Total redundancy pay', r.total]);
    rows.push(['Tax-free', r.taxFree], ['Taxable', r.taxable], [`Statutory notice (${r.noticeWeeks} week${r.noticeWeeks > 1 ? 's' : ''}), taxed`, r.noticePay]);
    out(root, 'table', rows.map(([l, x]) => `<tr${l.startsWith('Total') || l === 'Statutory redundancy pay' ? ' class="total-row"' : ''}><td>${l}</td><td>${w(x)}</td></tr>`).join(''));
    const notes = [];
    if (r.capped) notes.push(`Your weekly pay is over the £${R.weekCap} cap, so statutory pay uses £${R.weekCap}. Your notice pay uses your full pay.`);
    if (v.years > R.maxYears) notes.push(`Only your last ${R.maxYears} years count.`);
    out(root, 'note', notes.join(' '));
  });
})();
