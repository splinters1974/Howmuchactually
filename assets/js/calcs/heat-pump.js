/* Is a heat pump worth it? */
(function () {
  const { kit, paybackYears } = window.HMA; const { num, period, bind, out, m, T } = kit;
  const root = document.querySelector('[data-calc]');
  const fuel = root.querySelector('#fuel'), grant = root.querySelector('#grant');
  fuel.addEventListener('change', () => { grant.value = fuel.value === 'oil' ? 9000 : 7500; });
  bind(root, () => {
    const sel = period(root, 'period'); root.querySelector('.own-rate').hidden = sel !== 'own';
    const isOil = fuel.value === 'oil';
    const e = sel === 'own' ? num(root, 'period-own-val') : T[sel].electricity.unit;
    const g = sel === 'own' ? num(root, 'gas-own') : T[sel].gas.unit;
    const v = { e, g, use: num(root, 'use'), b: num(root, 'boiler'), s: num(root, 'scop'), inst: num(root, 'install'), gr: num(root, 'grant'), nb: num(root, 'newboiler') };
    if (Object.values(v).some((x) => x === null) || v.s === 0) return false;
    if (isOil && sel !== 'own') { out(root, 'verdict', 'For oil or LPG, choose "My own" and enter your price per kWh.'); }
    const standing = isOil ? 0 : 365 * T[sel === 'own' ? 'current' : sel].gas.standing / 100;
    const disconnect = root.querySelector('#disconnect').checked;
    const nowCost = v.use * v.g / 100 + standing;
    const heat = v.use * v.b / 100, hpKwh = heat / v.s;
    const hpCost = hpKwh * v.e / 100 + (disconnect ? 0 : standing);
    const saving = nowCost - hpCost;
    const replacing = root.querySelector('#replacing').checked;
    const upfront = Math.max(0, v.inst - v.gr - (replacing ? v.nb : 0));
    out(root, 'rate-label', sel === 'own' ? 'Your rates' : `${T[sel].shortLabel} · electricity ${v.e}p, gas ${v.g}p`);
    out(root, 'now', m(nowCost, { whole: true })); out(root, 'hp', m(hpCost, { whole: true }));
    root.querySelector('[data-box="a"]').classList.toggle('winner', nowCost < hpCost);
    root.querySelector('[data-box="b"]').classList.toggle('winner', hpCost < nowCost);
    if (!(isOil && sel !== 'own')) out(root, 'verdict', saving > 0 ? `On these figures, a heat pump would save you about <span class="save">${m(saving, { whole: true })} a year</span>.` : `On these figures, a heat pump would cost about ${m(-saving, { whole: true })} a year more to run.`);
    const pb = paybackYears({ upfront, annualSaving: saving });
    out(root, 'pay', `It would cost you ${m(upfront, { whole: true })} to have fitted${replacing ? ', after the grant and the boiler you\'d have bought anyway' : ', after the grant'}. ` + (upfront === 0 ? "So there's no extra cost up front." : pb === null ? "The running costs alone won't pay that back." : pb > 25 ? `It would take over 25 years to pay back, which is longer than most heat pumps last.` : `It would pay for itself in about <strong>${pb.toFixed(0)} years</strong>.`));
  });
})();
