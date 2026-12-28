/* Maternity pay and baby costs: take-home through the leave, with Child Benefit and the household budget */
(function () {
  const { kit, maternityPay, MATERNITY: M, TAX } = window.HMA; const { num, bind, out, m, anyNull } = kit;
  const root = document.querySelector('[data-calc]');
  const $ = (id) => root.querySelector('#' + id);
  bind(root, () => {
    const v = { sal: num(root, 'sal'), pen: num(root, 'pen'), full: num(root, 'full'), half: num(root, 'half'), partner: num(root, 'partner'), bills: num(root, 'bills'), baby: num(root, 'baby'), kids: num(root, 'kids') };
    if (anyNull(v)) return false;
    if (v.pen > 100) return 'Your pension needs to be 100% or less.';
    const leave = +$('leave').value;
    const r = maternityPay({ salary: v.sal, pensionPct: v.pen, scotland: $('scot').checked, leaveWeeks: leave, fullWeeks: v.full, halfWeeks: v.half, halfPlusSmp: $('plus').checked });
    // With older children the eldest rate is already counted, so the new baby adds the additional-child rate
    const cbMonth = (v.kids >= 1 ? M.childBenefitExtra : M.childBenefit) * 52 / 12;
    const hicbc = $('hicbc').checked;
    const w = (x) => m(x, { whole: true });
    const rows = r.phases.map((ph) => { const left = ph.netMonth + v.partner + (hicbc ? 0 : cbMonth) - v.bills - v.baby; return { ph, left }; });
    const low = Math.min(...rows.map((x) => x.left));
    out(root, 'drop', w(r.drop));
    out(root, 'low', (low < 0 ? '−' : '') + w(Math.abs(low)));
    out(root, 'table', rows.map(({ ph, left }) => `<tr><td>${ph.from === ph.to ? ph.from : ph.from + ' to ' + ph.to}${ph.grossWeek === 0 ? ' (unpaid)' : ''}</td><td>${w(ph.netMonth)}</td><td>${left < 0 ? '−' : ''}${w(Math.abs(left))}</td></tr>`).join('') + `<tr class="total-row"><td>Normally</td><td>${w(r.normalNetMonth)}</td><td>${(() => { const n = r.normalNetMonth + v.partner - v.bills; return (n < 0 ? '−' : '') + w(Math.abs(n)); })()}</td></tr>`);
    const known = v.bills > 0;
    out(root, 'verdict', known
      ? (low < 0 ? `In the toughest stretch you'd be about <strong>${w(-low)} a month short</strong>. Over the whole leave your own take-home drops by ${w(r.drop)}, so it's worth saving or planning for it now.` : `You'd cover your bills and baby costs all the way through, with at least <span class="save">${w(low)} a month</span> to spare at the lowest point.`)
      : `Over ${leave} weeks your take-home drops by about <strong>${w(r.drop)}</strong>, from ${w(r.normalNetMonth)} a month to as little as ${w(Math.min(...r.phases.map((p) => p.netMonth)))}. Add your bills to see what's left.`);
    const notes = [hicbc ? `We've left out Child Benefit because one of you earns over ${w(M.hicbcFrom)}. Claim it anyway: it protects your State Pension record.` : `Child Benefit adds about ${w(cbMonth)} a month for this baby.`];
    if (leave > 39) notes.push('Weeks 40 to 52 are unpaid unless your employer pays more. Holiday you build up during leave can cover some of them.');
    out(root, 'note', notes.join(' '));
    out(root, 'rate-label', `Tax year ${TAX.year}`);
  });
})();
