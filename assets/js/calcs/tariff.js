/* Fixed vs variable */
(function () {
  const { kit, fixedVsVariable } = window.HMA; const { num, bind, out, m, anyNull, T } = kit;
  const root = document.querySelector('[data-calc]');
  bind(root, () => {
    const noGas = root.querySelector('#nogas').checked;
    ['g', 'fg', 'fgs'].forEach((id) => { root.querySelector('#' + id).disabled = noGas; });
    const v = { e: num(root, 'e'), g: noGas ? 0 : num(root, 'g'), fe: num(root, 'fe'), fes: num(root, 'fes'), fg: noGas ? 0 : num(root, 'fg'), fgs: noGas ? 0 : num(root, 'fgs'), exit: num(root, 'exit') };
    if (anyNull(v)) return false;
    const chg = Number(root.querySelector('#chg').value) / 100;
    out(root, 'chg-label', `${chg > 0 ? '+' : ''}${Math.round(chg * 100)}%`);
    const r = fixedVsVariable({ elecKwh: v.e, gasKwh: v.g, hasGas: !noGas, fixed: { electricity: { unit: v.fe, standing: v.fes }, gas: { unit: v.fg, standing: v.fgs } }, cap: T.next, change: chg });
    out(root, 'fixed', m(r.fixed, { whole: true })); out(root, 'variable', m(r.variable, { whole: true }));
    root.querySelector('[data-box="f"]').classList.toggle('winner', r.fixed < r.variable - 0.5);
    root.querySelector('[data-box="v"]').classList.toggle('winner', r.variable < r.fixed - 0.5);
    out(root, 'verdict', Math.abs(r.diff) < 1 ? 'On your guess, they cost about the same.' : r.diff > 0 ? `On your guess, fixing saves about <span class="save">${m(r.diff, { whole: true })}</span> over the year.` : `On your guess, staying on the cap saves about <span class="save">${m(-r.diff, { whole: true })}</span> over the year.`);
    const be = r.breakEven;
    out(root, 'be', be === null ? '–' : Math.abs(be) < 0.0005 ? 'This fix costs the same as the cap staying at January\'s level all year.' : be <= 0 ? `This fix is cheaper unless the cap falls more than ${Math.abs(be * 100).toFixed(1)}% from April.` : `Fixing pays off only if the cap rises more than ${(be * 100).toFixed(1)}% from April and stays there.`);
    out(root, 'exit-note', v.exit > 0 ? `If you leave early you'd pay up to ${m(v.exit * (noGas ? 1 : 2), { whole: true })} in exit fees on top.` : 'No exit fee entered.');
  });
})();
