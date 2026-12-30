/* Shower cost: energy + water */
(function () {
  const { kit, hotWaterKwh, electricShowerFlow } = window.HMA; const { num, rate, gasFor, bind, out, m } = kit;
  const root = document.querySelector('[data-calc]');
  bind(root, () => {
    const type = root.querySelector('#type').value;
    root.querySelectorAll('[data-show]').forEach((el) => { el.hidden = !el.dataset.show.split(' ').includes(type); });
    const metered = root.querySelector('#metered').checked; root.querySelector('#water').disabled = !metered;
    const v = { p: rate(root, 'rate'), mins: num(root, 'mins'), rise: num(root, 'rise'), wk: num(root, 'per-week'), water: metered ? num(root, 'water') : 0 };
    let kwh, litres, energyCost;
    if (type === 'e') { const kw = num(root, 'kw'); if (kw === null) return false; kwh = kw * v.mins / 60; litres = electricShowerFlow({ kw, riseC: v.rise || 0 }) * v.mins; if (v.p !== null) energyCost = kwh * v.p / 100; }
    else { const flow = num(root, 'flow'), eff = num(root, 'eff'); if (flow === null || eff === null || eff === 0) return false; litres = flow * v.mins; kwh = hotWaterKwh({ litres, riseC: v.rise || 0 }) / (type === 'g' ? eff / 100 : 1); energyCost = kwh * (type === 'g' ? gasFor(root, 'rate') : v.p) / 100; }
    if (Object.values(v).some((x) => x === null) || energyCost === undefined) return false;
    const waterCost = litres / 1000 * v.water, each = energyCost + waterCost;
    out(root, 'rate-label', type === 'g' ? `Gas ${gasFor(root, 'rate')}p/kWh` : `At ${v.p}p/kWh`);
    out(root, 'each', m(each)); out(root, 'year', m(each * v.wk * 52, { whole: true }));
    out(root, 'day', m(each * v.wk / 7)); out(root, 'month', m(each * v.wk * 52 / 12));
    out(root, 'verdict', `Each shower costs about ${m(each)}, or ${m(each * v.wk * 52, { whole: true })} a year. That's ${Math.round(litres)} litres of water and ${kwh.toFixed(1)} kWh of energy.`);
    const rows = [['Energy', energyCost], ['Water', waterCost]]; const max = Math.max(energyCost, waterCost) || 1;
    out(root, 'bars', rows.map(([n, c]) => `<li><span>${n}</span><span class="track" aria-hidden="true"><span class="fill" style="width:${c / max * 100}%"></span></span><span class="v">${m(c)}</span></li>`).join(''));
    const bl = num(root, 'bath-l'), bh = root.querySelector('#bath-heat').value, beff = num(root, 'eff') || 85;
    if (bl !== null && v.p !== null) {
      const bk = hotWaterKwh({ litres: bl, riseC: v.rise || 0 }) / (bh === 'g' ? beff / 100 : 1);
      const bath = bk * (bh === 'g' ? gasFor(root, 'rate') : v.p) / 100 + bl / 1000 * v.water;
      const diff = bath - each;
      out(root, 'bath', `A bath of ${bl} litres costs about <strong>${m(bath)}</strong>. ${Math.abs(diff) < 0.01 ? "That's about the same as your shower." : diff > 0 ? `That's ${m(diff)} more than your shower.` : `That's ${m(-diff)} less than your shower, so a long shower can cost more than a bath.`}`);
    } else out(root, 'bath', '');
    const save = v.mins > 0 ? each * (2 / v.mins) * v.wk * 52 : 0;
    out(root, 'save', v.mins > 2 ? `Showers two minutes shorter would save your household about <strong>${m(save, { whole: save >= 10 })} a year</strong>.` : '');
  });
})();
