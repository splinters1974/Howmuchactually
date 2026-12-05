/* Gas vs electric vs heat pump: cost per kWh of heat, and one room vs whole house */
(function () {
  const { kit, heatCostPence } = window.HMA; const { num, period, bind, out, m, anyNull, T } = kit;
  const root = document.querySelector('[data-calc]');
  const bars = (rows) => { const max = Math.max(...rows.map((r) => r[1])) || 1; const min = Math.min(...rows.map((r) => r[1]));
    return rows.map(([n, c, f]) => `<li><span>${n}</span><span class="track" aria-hidden="true"><span class="fill${c === min ? ' best' : ''}" style="width:${c / max * 100}%"></span></span><span class="v">${f(c)}</span></li>`).join(''); };
  bind(root, () => {
    const sel = period(root, 'period');
    root.querySelector('.own-rate').hidden = sel !== 'own';
    const e = sel === 'own' ? num(root, 'period-own-val') : T[sel].electricity.unit;
    const g = sel === 'own' ? num(root, 'gas-own') : T[sel].gas.unit;
    const v = { e, g, b: num(root, 'boiler'), s: num(root, 'scop'), room: num(root, 'room'), house: num(root, 'house'), h: num(root, 'hours') };
    if (anyNull(v) || v.b === 0 || v.s === 0) return false;
    const gasP = heatCostPence({ pencePerKwh: v.g, efficiency: v.b / 100 });
    const elP = heatCostPence({ pencePerKwh: v.e, efficiency: 1 });
    const hpP = heatCostPence({ pencePerKwh: v.e, efficiency: v.s });
    const p = (x) => `${x.toFixed(1)}p`;
    out(root, 'rate-label', sel === 'own' ? 'Your rates' : `${T[sel].shortLabel} · electricity ${v.e}p, gas ${v.g}p`);
    out(root, 'perkwh', bars([['Gas boiler', gasP, p], ['Plug-in heater', elP, p], ['Heat pump', hpP, p]]));
    const roomDay = v.room * v.h * elP / 100, houseGas = v.house * v.h * gasP / 100, houseHp = v.house * v.h * hpP / 100;
    out(root, 'scenario', bars([['One room, plug-in', roomDay, m], ['Whole house, gas', houseGas, m], ['Whole house, heat pump', houseHp, m]]));
    out(root, 'verdict', roomDay < houseGas
      ? `Heating just the room you're in with a plug-in heater is cheaper here, by ${m(houseGas - roomDay)} a day. That works as long as the rest of the house can stay cool.`
      : `Here, gas central heating is cheaper, by ${m(roomDay - houseGas)} a day, and the whole house is warm.`);
  });
})();
