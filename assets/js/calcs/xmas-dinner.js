/* Christmas dinner cooking cost */
(function () {
  const { kit } = window.HMA; const { num, period, bind, out, m, T } = kit;
  const root = document.querySelector('[data-calc]');
  const val = (id) => root.querySelector('#' + id).value;
  bind(root, () => {
    const sel = period(root, 'period');
    root.querySelector('.own-rate').hidden = sel !== 'own';
    const e = sel === 'own' ? num(root, 'period-own-val') : T.current.electricity.unit;
    const g = sel === 'own' ? num(root, 'gas-own') : T.current.gas.unit;
    const v = { e, g, kw: num(root, 'ov-kw'), h: num(root, 'ov-h'), rings: num(root, 'rings'), hm: num(root, 'hob-min'), af: num(root, 'af-min'), mw: num(root, 'mw-min'), n: num(root, 'guests') };
    if (Object.values(v).some((x) => x === null)) return false;
    const ovKwh = v.kw * (Math.min(0.25, v.h) + Math.max(0, v.h - 0.25) * 0.6);
    const ovCost = ovKwh * (val('ov-fuel') === 'g' ? v.g : v.e) / 100;
    const ringKw = val('hob-fuel') === 'g' ? 2.5 : 1.8;
    const hobCost = v.rings * ringKw * v.hm / 60 * 0.7 * (val('hob-fuel') === 'g' ? v.g : v.e) / 100;
    const afCost = 1.5 * v.af / 60 * 0.6 * v.e / 100, mwCost = 0.9 * v.mw / 60 * v.e / 100;
    const rows = [['Oven', ovCost], ['Hob', hobCost], ['Air fryer', afCost], ['Microwave', mwCost]].filter((r) => r[1] > 0).sort((a, b) => b[1] - a[1]);
    const total = rows.reduce((s, r) => s + r[1], 0);
    out(root, 'rate-label', sel === 'own' ? 'Your rates' : `Electricity ${v.e}p · gas ${v.g}p`);
    out(root, 'total', m(total)); out(root, 'per', v.n > 0 ? m(total / v.n) : '–');
    out(root, 'verdict', `About ${m(total)} to cook the whole meal${v.n > 0 ? `, which is ${m(total / v.n)} a head` : ''}.`);
    const max = rows[0] ? rows[0][1] : 1;
    out(root, 'bars', rows.map(([n, c]) => `<li><span>${n}</span><span class="track" aria-hidden="true"><span class="fill" style="width:${c / max * 100}%"></span></span><span class="v">${m(c)}</span></li>`).join(''));
  });
})();
