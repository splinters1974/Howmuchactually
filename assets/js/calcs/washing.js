/* Washing machine and dishwasher */
(function () {
  const { kit, hotWaterKwh } = window.HMA; const { num, rate, gasFor, bind, out, m } = kit;
  const root = document.querySelector('[data-calc]');
  bind(root, () => {
    const metered = root.querySelector('#metered').checked; root.querySelector('#water').disabled = !metered;
    const v = { p: rate(root, 'rate'), wm: num(root, 'wm-kwh'), n: num(root, 'wm-n'), wl: num(root, 'wm-l'), dw: num(root, 'dw-kwh'), dl: num(root, 'dw-l'), hl: num(root, 'hand-l'), dn: num(root, 'dw-n'), w: metered ? num(root, 'water') : 0 };
    if (Object.values(v).some((x) => x === null)) return false;
    const f = Number(root.querySelector('#temp').value);
    const water = (l) => l / 1000 * v.w;
    const wash = v.wm * f * v.p / 100 + water(v.wl);
    const wash40 = v.wm * v.p / 100 + water(v.wl);
    out(root, 'rate-label', `At ${v.p}p/kWh`);
    out(root, 'wm', m(wash)); out(root, 'wm-year', m(wash * v.n * 52, { whole: true }));
    out(root, 'verdict', `Each wash costs about ${m(wash)}${metered ? ', including the water' : '. You\'re not on a water meter, so the water doesn\'t add anything'}.`);
    const s30 = (wash40 - (v.wm * 0.62 * v.p / 100 + water(v.wl))) * v.n * 52;
    out(root, 'temp-save', f === 1 ? `Washing at 30°C instead of 40°C would save about <strong>${m(s30, { whole: s30 >= 10 })} a year</strong>.` : "You're already washing cool, which keeps the cost down.");
    const gasHeat = root.querySelector('#hand-heat').value === 'g';
    const handKwh = hotWaterKwh({ litres: v.hl, riseC: 40 }) / (gasHeat ? 0.85 : 1);
    const hand = handKwh * (gasHeat ? gasFor(root, 'rate') : v.p) / 100 + water(v.hl);
    const dish = v.dw * v.p / 100 + water(v.dl);
    out(root, 'dw', m(dish)); out(root, 'hand', m(hand));
    root.querySelector('[data-box="a"]').classList.toggle('winner', dish < hand);
    root.querySelector('[data-box="b"]').classList.toggle('winner', hand < dish);
  });
})();
