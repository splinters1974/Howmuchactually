/* Phone contract against buying the handset and a SIM-only deal, over the length of the contract */
(function () {
  const { kit, contractCost, ics } = window.HMA; const { num, bind, out, m, anyNull } = kit;
  const root = document.querySelector('[data-calc]');
  let len = 24;
  root.querySelector('[data-end-reminder]').addEventListener('click', () => {
    const d = new Date(); d.setMonth(d.getMonth() + Math.max(1, len - 1));
    ics({ date: d.toISOString().slice(0, 10), title: 'Phone contract ends next month', desc: "Your phone contract ends next month. If you're keeping your phone, move to a SIM-only deal so you stop paying for the handset.", url: location.href.split('#')[0] });
  });
  bind(root, () => {
    const v = { cm: num(root, 'cm'), cup: num(root, 'cup'), len: num(root, 'len'), crise: num(root, 'crise'), hand: num(root, 'hand'), sm: num(root, 'sm'), srise: num(root, 'srise'), torise: num(root, 'torise') };
    if (anyNull(v)) return false;
    if (v.len < 1) return 'The contract needs to be at least a month long.';
    len = Math.round(v.len);
    const c = contractCost({ monthly: v.cm, months: len, rise: v.crise, monthsToRise: v.torise, upfront: v.cup });
    const s = contractCost({ monthly: v.sm, months: len, rise: v.srise, monthsToRise: v.torise });
    const simTotal = v.hand + s.total;
    out(root, 'contract', m(c.total, { whole: true })); out(root, 'simonly', m(simTotal, { whole: true }));
    root.querySelector('[data-box="c"]').classList.toggle('winner', c.total < simTotal);
    root.querySelector('[data-box="s"]').classList.toggle('winner', simTotal <= c.total);
    const d = Math.abs(c.total - simTotal);
    out(root, 'verdict', d < 1 ? `They cost about the same over ${len} months.`
      : simTotal < c.total ? `Buying the phone and going SIM-only saves you about <span class="save">${m(d, { whole: true })}</span> over ${len} months. That's ${m(d / len, { whole: true })} a month.`
      : `The contract works out about <span class="save">${m(d, { whole: true })}</span> cheaper over ${len} months.`);
    out(root, 'rate-label', `Over ${len} months`);
    out(root, 'table', [['The phone', v.cup, v.hand], ['Monthly payments', c.total - v.cup, s.total], ['Total', c.total, simTotal], ['Works out a month', c.total / len, simTotal / len]].map(([l, a, b]) => `<tr><td>${l}</td><td>${m(a, { whole: l !== 'Works out a month' })}</td><td>${m(b, { whole: l !== 'Works out a month' })}</td></tr>`).join(''));
  });
})();
