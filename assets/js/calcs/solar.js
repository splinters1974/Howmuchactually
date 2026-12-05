/* Are solar panels worth it? */
(function () {
  const { kit, solarValue, paybackYears } = window.HMA; const { num, rate, bind, out, m } = kit;
  const root = document.querySelector('[data-calc]');
  root.querySelector('#region').addEventListener('change', (e) => { root.querySelector('#yield').value = e.target.value; });
  root.querySelector('#kwp').addEventListener('change', (e) => { const k = Number(e.target.value); if (k > 0) root.querySelector('#cost').value = Math.round(7600 / 4.5 * k / 50) * 50; });
  bind(root, () => {
    const v = { p: rate(root, 'rate'), kwp: num(root, 'kwp'), y: num(root, 'yield'), cost: num(root, 'cost'), use: num(root, 'use'), self: num(root, 'self'), exp: num(root, 'exp'), bc: num(root, 'bcost'), bs: num(root, 'bself') };
    if (Object.values(v).some((x) => x === null)) return false;
    const a = solarValue({ kwp: v.kwp, yieldPerKwp: v.y, useKwh: v.use, selfShare: Math.min(v.self, 100) / 100, importPence: v.p, exportPence: v.exp });
    const b = solarValue({ kwp: v.kwp, yieldPerKwp: v.y, useKwh: v.use, selfShare: Math.min(v.bs, 100) / 100, importPence: v.p, exportPence: v.exp });
    const pa = paybackYears({ upfront: v.cost, annualSaving: a.total }), pb = paybackYears({ upfront: v.cost + v.bc, annualSaving: b.total });
    out(root, 'rate-label', `At ${v.p}p/kWh, export ${v.exp}p`);
    out(root, 'a', m(a.total, { whole: true })); out(root, 'b', m(b.total, { whole: true }));
    const yrs = (x) => x === null ? 'never' : `${x.toFixed(1)} years`;
    out(root, 'verdict', `On their own, the panels would pay for themselves in about <strong>${yrs(pa)}</strong>. With the battery, it's about ${yrs(pb)}.`);
    const t = [['Generated', `${Math.round(a.gen).toLocaleString('en-GB')} kWh`, `${Math.round(b.gen).toLocaleString('en-GB')} kWh`], ['Used yourself', `${Math.round(a.self).toLocaleString('en-GB')} kWh`, `${Math.round(b.self).toLocaleString('en-GB')} kWh`], ['Bill saving', m(a.saving, { whole: true }), m(b.saving, { whole: true })], ['Export income', m(a.exportIncome, { whole: true }), m(b.exportIncome, { whole: true })], ['Upfront cost', m(v.cost, { whole: true }), m(v.cost + v.bc, { whole: true })], ['Payback', yrs(pa), yrs(pb)]];
    out(root, 'table', t.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join(''));
  });
})();
