/* Dehumidifier running costs */
(function () {
  const { kit, applianceCost } = window.HMA; const { num, rate, bind, out, m, anyNull, table } = kit;
  const root = document.querySelector('[data-calc]');
  root.querySelector('#type').addEventListener('change', (e) => { root.querySelector('#watts').value = e.target.value; });
  bind(root, () => {
    const v = { p: rate(root, 'rate'), w: num(root, 'watts'), h: num(root, 'hours'), d: num(root, 'days') };
    if (anyNull(v)) return false;
    const hour = applianceCost({ watts: v.w, hours: 1, pencePerKwh: v.p }).pounds;
    const wk = v.h * v.d;
    out(root, 'rate-label', `At ${v.p}p/kWh`);
    out(root, 'hour', m(hour)); out(root, 'month', m(hour * wk * 52 / 12));
    out(root, 'verdict', `That's ${m(hour * v.h)} a day if it runs for ${v.h} hours.`);
    table(root, [['Per hour', 1], ['Per day', v.h], ['Per week', wk], ['Per month', wk * 52 / 12], ['Per year', wk * 52]], [hour]);
  });
})();
