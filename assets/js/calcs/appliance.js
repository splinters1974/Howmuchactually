/* Appliance running costs */
(function () {
  const { kit, applianceCost } = window.HMA; const { num, rate, bind, out, m, anyNull, table } = kit;
  const root = document.querySelector('[data-calc]');
  const preset = root.querySelector('#preset');
  preset.addEventListener('change', () => {
    if (preset.value === 'custom') return root.querySelector('#watts').focus();
    const [w, h, d] = preset.value.split('|');
    root.querySelector('#watts').value = w; root.querySelector('#hours').value = h; root.querySelector('#days').value = d;
  });
  bind(root, () => {
    const v = { p: rate(root, 'rate'), w: num(root, 'watts'), h: num(root, 'hours'), d: num(root, 'days') };
    if (anyNull(v)) return false;
    const hour = applianceCost({ watts: v.w, hours: 1, pencePerKwh: v.p }).pounds;
    const day = hour * v.h, week = day * v.d;
    out(root, 'rate-label', `At ${v.p}p/kWh`);
    out(root, 'verdict', `That's about <strong>${m(week * 52 / 12)}</strong> a month`);
    table(root, [['Per hour', 1], ['Per day of use', v.h], ['Per week', v.h * v.d], ['Per month', v.h * v.d * 52 / 12], ['Per year', v.h * v.d * 52]], [hour]);
    out(root, 'kwh', `That's ${Math.round(v.w / 1000 * v.h * v.d * 52).toLocaleString('en-GB')} kWh a year if it runs at full power the whole time.`);
  });
})();
