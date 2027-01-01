/* Is a heat pump worth it? */
(function () {
  const { kit, paybackYears, HEAT_PUMP, homeGasUse, heatPumpGrant, heatPumpPlan } = window.HMA; const { num, period, bind, out, m, T } = kit;
  const root = document.querySelector('[data-calc]'), $ = (id) => root.querySelector('#' + id);
  const fuel = $('fuel'), w = (x) => m(x, { whole: true }), w10 = (x) => w(Math.round(x / 10) * 10);
  const NAME = { gas: 'gas boiler', oil: 'oil boiler', lpg: 'LPG boiler', elec: 'electric heaters' };
  const tank = () => fuel.value === 'oil' || fuel.value === 'lpg';
  // Gas use saved in My home, or a link shared before the form changed: use that figure instead of an estimate
  if (kit.shared ? !kit.shared.has('home-type') : $('use').value !== $('use').defaultValue) $('know').checked = true;
  if (kit.shared && !kit.shared.has('home-type') && tank()) { $('litres').value = Math.round($('use').value / HEAT_PUMP.oilKwh); $('ppl').value = Math.round($('gas-own').value * HEAT_PUMP.oilKwh); }
  const typed = new Set(['grant', 'ppl'].filter((id) => kit.shared && kit.shared.has(id)));
  let first = true;
  if (kit.shared && !kit.shared.has('home-type') && tank()) typed.add('ppl');
  ['grant', 'ppl', 'heatp', 'hpp'].forEach((id) => $(id).addEventListener('input', () => typed.add(id)));
  const sync = (fuelChanged) => {
    if (fuelChanged) { typed.delete('ppl'); typed.delete('grant'); if (tank()) $('litres').value = Math.round(homeUse() / (fuel.value === 'oil' ? HEAT_PUMP.oilKwh : HEAT_PUMP.lpgKwh) / 10) * 10; }
    if (!typed.has('grant')) $('grant').value = heatPumpGrant({ nation: $('nation').value, fuel: fuel.value });
    if (!typed.has('ppl')) $('ppl').value = fuel.value === 'lpg' ? HEAT_PUMP.lpgPpl : HEAT_PUMP.oilPpl;
  };
  const homeUse = () => homeGasUse({ type: $('home-type').value, beds: Number($('beds').value), age: Number($('age').value), insulation: $('insul').value });
  fuel.addEventListener('change', () => sync(true));
  $('nation').addEventListener('change', () => { typed.delete('grant'); sync(); });
  sync();
  bind(root, () => {
    const sel = period(root, 'period'), f = fuel.value, know = $('know').checked, isTank = tank();
    root.querySelector('.own-rate').hidden = sel !== 'own';
    root.querySelectorAll('[data-show]').forEach((el) => { el.hidden = !({ home: !know, kwh: know && !isTank, litres: know && isTank, tank: isTank, gas: f === 'gas', elec: f === 'elec', boiler: f !== 'elec' })[el.dataset.show]; });
    root.querySelectorAll('[data-fuel-name]').forEach((el) => { el.textContent = { gas: 'gas', oil: 'oil', lpg: 'LPG', elec: 'electricity my heating' }[f]; });
    const e = sel === 'own' ? num(root, 'period-own-val') : T[sel].electricity.unit, g = sel === 'own' ? num(root, 'gas-own') : T[sel].gas.unit;
    if (e !== null && first) { first = false; ['heatp', 'hpp'].forEach((id) => { if (kit.shared && kit.shared.has(id) && Number($(id).value) !== e) typed.add(id); }); }
    if (e !== null) ['heatp', 'hpp'].forEach((id) => { if (!typed.has(id)) $(id).value = e; });
    const v = { e, g, use: num(root, 'use'), litres: num(root, 'litres'), ppl: num(root, 'ppl'), heatp: num(root, 'heatp'), hpp: num(root, 'hpp'), b: num(root, 'boiler'), s: num(root, 'scop'), inst: num(root, 'install'), gr: num(root, 'grant'), nb: num(root, 'newboiler') };
    if (Object.values(v).some((x) => x === null) || v.s === 0) return false;
    const perLitre = f === 'oil' ? HEAT_PUMP.oilKwh : HEAT_PUMP.lpgKwh, eff = f === 'elec' ? 100 : v.b;
    // The estimate is gas put into a typical boiler, so turn it into heat first, then into the fuel this home would use
    const fuelKwh = know ? (isTank ? v.litres * perLitre : v.use) : homeUse() * HEAT_PUMP.boiler / eff;
    const fuelPence = isTank ? v.ppl / perLitre : f === 'elec' ? v.heatp : v.g;
    const standing = f === 'gas' ? 365 * T[sel === 'own' ? T.active : sel].gas.standing / 100 : 0, stop = f === 'gas' && $('disconnect').checked;
    const o = { fuelKwh, effPct: eff, elecPence: v.hpp, fuelPence, standing: stop ? standing : 0 }, kept = stop ? 0 : standing;
    const P = heatPumpPlan({ ...o, scop: v.s }), G = heatPumpPlan({ ...o, scop: Math.max(v.s, HEAT_PUMP.goodScop) });
    const now = P.now + kept, hp = P.hp + kept, name = NAME[f], close = Math.abs(P.saving) < now * 0.03;
    out(root, 'rate-label', isTank ? `Electricity ${v.hpp}p a kWh, ${f === 'oil' ? 'oil' : 'LPG'} ${v.ppl}p a litre` : f === 'elec' ? `Electricity ${v.hpp}p a kWh` : `Electricity ${v.hpp}p, gas ${v.g}p a kWh`);
    out(root, 'la', f === 'elec' ? 'Electric heaters, a year' : 'Boiler, a year');
    out(root, 'now', w10(now)); out(root, 'hp', w10(hp));
    root.querySelector('[data-box="a"]').classList.toggle('winner', P.saving < 0 && !close);
    root.querySelector('[data-box="b"]').classList.toggle('winner', P.saving > 0 && !close);
    const avoided = f !== 'elec' && $('replacing').checked ? v.nb : 0, upfront = Math.max(0, v.inst - v.gr - avoided), pb = paybackYears({ upfront, annualSaving: P.saving });
    const run = close ? `A heat pump would cost about the same to run as your ${name}` : P.saving > 0 ? `A heat pump would cost about <span class="save">${w10(P.saving)} a year less</span> to run than your ${name}` : `A heat pump would cost about ${w10(-P.saving)} a year more to run than your ${name}`;
    const pay = upfront === 0 ? ', with nothing extra to pay up front.' : pb === null || close ? `. You'd pay about ${w(upfront)} up front, and the running costs alone won't pay that back.` : pb > 25 ? `. You'd pay about ${w(upfront)} up front, which would take over 25 years to get back.` : `. You'd pay about ${w(upfront)} up front and get it back in about <strong>${Math.max(1, Math.round(pb))} year${Math.round(pb) > 1 ? 's' : ''}</strong>.`;
    out(root, 'verdict', run + pay);
    const r = (a, b, c) => `<tr${c ? ' class="total-row"' : ''}><td>${a}</td><td>${b}</td></tr>`, k = (x) => (Math.round(x / 10) * 10).toLocaleString('en-GB') + ' kWh';
    out(root, 'table', r('Heat your home needs a year', k(P.heat)) + r('Electricity the heat pump would use', k(P.kwh)) + r('Heat pump, fitted', w(v.inst)) + r('Grant', '−' + w(Math.min(v.gr, v.inst))) + (avoided ? r("Boiler you'd have bought anyway", '−' + w(avoided)) : '') + r("You'd pay up front", w(upfront), 1));
    const notes = [], eff2 = [];
    if (!know) notes.push(`We've estimated your heating from homes like yours${isTank || f === 'elec' ? '' : `, which use about ${(Math.round(fuelKwh / 100) * 100).toLocaleString('en-GB')} kWh of gas a year`}. Homes vary a lot, so use your own figure if you can find it.`);
    if (v.s < HEAT_PUMP.goodScop) eff2.push(`How well it's fitted makes a big difference. A good installation, making ${HEAT_PUMP.goodScop} units of heat from each unit of electricity rather than ${v.s}, would cost about ${w10(G.hp + kept)} a year.`);
    if (f !== 'elec' && P.needScop && P.maxPence) eff2.push(`To match your ${name}, a heat pump would need to make at least ${(Math.ceil(P.needScop * 10) / 10).toFixed(1)} units of heat from each unit of electricity. Or, at ${v.s}, you'd need to pay under ${P.maxPence.toFixed(1)}p a kWh for its electricity.`);
    const grant = [];
    if ($('nation').value === 'ni') grant.push("There's no general grant for heat pumps in Northern Ireland at the moment, so we haven't taken one off. Our gas and electricity prices are for Great Britain, so put in your own from your bill.");
    if ($('nation').value === 'scot') grant.push('In Scotland you apply to Home Energy Scotland for a grant of up to £7,500, or up to £9,000 in rural and island homes, before any work starts. It also offers an interest-free loan.');
    if ($('nation').value === 'ew' && isTank) grant.push(v.gr === 9000 ? "The £9,000 grant for oil and LPG homes is only for homes with no mains gas connection, and it's due to drop back to £7,500 after March 2027." : 'The extra £1,500 for oil and LPG homes was due to end in March 2027, so check what you can get now.');
    if (f === 'elec') grant.push("If you don't already have radiators and pipes, fitting them will cost extra. And if you only heat some rooms now, you'd be saving less than this, but your home would be warmer.");
    if ($('home-type').value === 'flat' && !know) grant.push("In a flat, you'd need somewhere for the outdoor unit, and permission from the freeholder if you don't own it outright.");
    out(root, 'note', [eff2, notes, grant].filter((x) => x.length).map((x) => `<p class="result-note">${x.join(' ')}</p>`).join(''));
  });
})();
