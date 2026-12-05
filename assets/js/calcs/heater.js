/* Electric heater running costs */
(function () {
  const { kit, applianceCost } = window.HMA; const { num, rate, bind, out, m, anyNull, table } = kit;
  const root = document.querySelector('[data-calc]');
  root.querySelector('#type').addEventListener('change', (e) => { root.querySelector('#watts').value = e.target.value; });
  bind(root, () => {
    const v = { p: rate(root, 'rate'), w: num(root, 'watts'), h: num(root, 'hours'), d: num(root, 'days'), wk: num(root, 'weeks') };
    if (anyNull(v)) return false;
    const duty = root.querySelector('#thermo').checked ? 0.6 : 1;
    const hour = applianceCost({ watts: v.w, hours: 1, duty, pencePerKwh: v.p }).pounds;
    const perDay = v.h, perWeek = v.h * v.d;
    out(root, 'rate-label', `At ${v.p}p/kWh${duty < 1 ? ' · thermostat on' : ''}`);
    out(root, 'hour', m(hour));
    out(root, 'season', m(hour * perWeek * v.wk, { whole: true }));
    out(root, 'verdict', `That's ${m(hour * perDay)} a day, or about ${m(hour * perWeek * 52 / 12)} a month while you're using it.`);
    table(root, [['Per hour', 1], ['Per day', perDay], ['Per week', perWeek], ['Per month', perWeek * 52 / 12], [`Winter (${v.wk} weeks)`, perWeek * v.wk]], [hour]);
  });
})();
