/* Fixed vs variable */
(function () {
  const { kit, fixedVsVariable } = window.HMA; const { num, bind, out, m, anyNull, T } = kit;
  const root = document.querySelector('[data-calc]');
  bind(root, () => {
    const noGas = root.querySelector('#nogas').checked;
    ['g', 'fg', 'fgs'].forEach((id) => { root.querySelector('#' + id).disabled = noGas; });
    const v = { e: num(root, 'e'), g: noGas ? 0 : num(root, 'g'), fe: num(root, 'fe'), fes: num(root, 'fes'), fg: noGas ? 0 : num(root, 'fg'), fgs: noGas ? 0 : num(root, 'fgs'), exit: num(root, 'exit') };
    if (anyNull(v)) return false;
    const sc = { lo: Number(root.querySelector('#lo').value), base: Number(root.querySelector('#base').value), hi: Number(root.querySelector('#hi').value) };
    if (Object.values(sc).some((x) => !Number.isFinite(x) || x < -100)) return false;
    const args = { elecKwh: v.e, gasKwh: v.g, hasGas: !noGas, fixed: { electricity: { unit: v.fe, standing: v.fes }, gas: { unit: v.fg, standing: v.fgs } }, cap: T.next };
    const r = fixedVsVariable({ ...args, change: sc.base / 100 });
    out(root, 'scen', [['Low', sc.lo], ['Middle', sc.base], ['High', sc.hi]].map(([n, c]) => { const x = fixedVsVariable({ ...args, change: c / 100 }); const d = x.variable - x.fixed;
      return `<tr><td>${n} (${c > 0 ? '+' : ''}${c}%)</td><td>${m(x.variable, { whole: true })}</td><td>${Math.abs(d) < 1 ? 'Same' : d > 0 ? `Fixing saves ${m(d, { whole: true })}` : `Fixing costs ${m(-d, { whole: true })} more`}</td></tr>`; }).join(''));
    out(root, 'fixed', m(r.fixed, { whole: true })); out(root, 'variable', m(r.variable, { whole: true }));
    root.querySelector('[data-box="f"]').classList.toggle('winner', r.fixed < r.variable - 0.5);
    root.querySelector('[data-box="v"]').classList.toggle('winner', r.variable < r.fixed - 0.5);
    out(root, 'verdict', Math.abs(r.diff) < 1 ? 'If prices hold at January\'s level, fixing and not fixing cost about the same.' : r.diff > 0 ? `If prices hold at January's level, fixing saves you about <span class="save">${m(r.diff, { whole: true })}</span> over the year.` : `If prices hold at January's level, staying on the price cap saves you about <span class="save">${m(-r.diff, { whole: true })}</span> over the year.`);
    const be = r.breakEven;
    out(root, 'be', be === null ? '–' : Math.abs(be) < 0.0005 ? 'This fix costs the same as prices staying at January\'s level all year.' : be <= 0 ? `This fix comes out cheaper unless prices fall by more than ${Math.abs(be * 100).toFixed(1)}% from April.` : `This fix only pays off if prices rise by more than ${(be * 100).toFixed(1)}% from April and stay there.`);
    out(root, 'exit-note', v.exit > 0 ? `If you left early, you'd pay up to ${m(v.exit * (noGas ? 1 : 2), { whole: true })} in fees on top.` : '');
  });
})();
