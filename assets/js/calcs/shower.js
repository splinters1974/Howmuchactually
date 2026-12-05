/* Shower cost: energy + water */
(function () {
  const { kit, hotWaterKwh, electricShowerFlow } = window.HMA; const { num, rate, bind, out, m, T } = kit;
  const root = document.querySelector('[data-calc]');
  bind(root, () => {
    const type = root.querySelector('#type').value;
    root.querySelectorAll('[data-show]').forEach((el) => { el.hidden = !el.dataset.show.split(' ').includes(type); });
    const metered = root.querySelector('#metered').checked; root.querySelector('#water').disabled = !metered;
    const v = { p: rate(root, 'rate'), mins: num(root, 'mins'), rise: num(root, 'rise'), wk: num(root, 'per-week'), water: metered ? num(root, 'water') : 0 };
    let kwh, litres, energyCost;
    if (type === 'e') { const kw = num(root, 'kw'); if (kw === null) return false; kwh = kw * v.mins / 60; litres = electricShowerFlow({ kw, riseC: v.rise || 0 }) * v.mins; if (v.p !== null) energyCost = kwh * v.p / 100; }
    else { const flow = num(root, 'flow'), eff = num(root, 'eff'); if (flow === null || eff === null || eff === 0) return false; litres = flow * v.mins; kwh = hotWaterKwh({ litres, riseC: v.rise || 0 }) / (type === 'g' ? eff / 100 : 1); energyCost = kwh * (type === 'g' ? T.current.gas.unit : v.p) / 100; }
    if (Object.values(v).some((x) => x === null) || energyCost === undefined) return false;
    const waterCost = litres / 1000 * v.water, each = energyCost + waterCost;
    out(root, 'rate-label', type === 'g' ? `Gas ${T.current.gas.unit}p/kWh` : `At ${v.p}p/kWh`);
    out(root, 'each', m(each)); out(root, 'year', m(each * v.wk * 52, { whole: true }));
    out(root, 'verdict', `${Math.round(litres)} litres and ${kwh.toFixed(1)} kWh per shower.`);
    const rows = [['Energy', energyCost], ['Water', waterCost]]; const max = Math.max(energyCost, waterCost) || 1;
    out(root, 'bars', rows.map(([n, c]) => `<li><span>${n}</span><span class="track" aria-hidden="true"><span class="fill" style="width:${c / max * 100}%"></span></span><span class="v">${m(c)}</span></li>`).join(''));
    const save = v.mins > 0 ? each * (2 / v.mins) * v.wk * 52 : 0;
    out(root, 'save', v.mins > 2 ? `Showers two minutes shorter would save your household about <strong>${m(save, { whole: save >= 10 })} a year</strong>.` : '');
  });
})();
