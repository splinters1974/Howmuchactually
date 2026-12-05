const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../assets/js/engine.js');
const T = require('../assets/js/tariffs.js');
const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test('brief check: 2 kW x 4 hours at 27p = £2.16', () => {
  const r = E.applianceCost({ watts: 2000, hours: 4, pencePerKwh: 27 });
  close(r.kwh, 8); close(r.pounds, 2.16);
  assert.equal(E.formatMoney(r.pounds), '£2.16');
});

test('zero usage costs nothing', () => {
  assert.equal(E.applianceCost({ watts: 2000, hours: 0, pencePerKwh: 27 }).pounds, 0);
});

test('negative, NaN and infinite inputs are rejected', () => {
  for (const bad of [-1, NaN, Infinity, '2']) {
    assert.throws(() => E.applianceCost({ watts: bad, hours: 1, pencePerKwh: 27 }), RangeError);
  }
});

test('pence to pounds conversion', () => { close(E.penceToPounds(26.32), 0.2632); });

test('price cap check: Ofgem typical bill reproduces £1,723 and £2,166', () => {
  const r = E.billChange({ elecKwh: T.typicalUse.electricityKwh, gasKwh: T.typicalUse.gasKwh, hasGas: true, from: T.current, to: T.next });
  assert.equal(Math.round(r.before.total), 1724); // Ofgem rounds per component; within £1
  assert.ok(Math.abs(r.before.total - T.current.typicalAnnual) < 1.5);
  assert.ok(Math.abs(r.after.total - T.next.typicalAnnual) < 1.5);
  assert.ok(Math.abs(r.pct - 0.26) < 0.005);
});

test('electric-only home ignores gas', () => {
  const r = E.billChange({ elecKwh: 2500, gasKwh: 9500, hasGas: false, from: T.current, to: T.next });
  assert.equal(r.before.gas.total, 0);
});

test('flagship example total from the brief: £75.03 a month at 26.32p', () => {
  const items = [[2000, 80], [2500, 12], [1500, 12.5], [120, 90], [250, 100], [9000, 4.5]];
  const total = items.reduce((s, [w, h]) => s + E.applianceCost({ watts: w, hours: h, pencePerKwh: 26.32 }).pounds, 0);
  assert.equal(E.formatMoney(total), '£75.03');
  // Brief lists the air fryer at £4.93; correct rounding of £4.935 is £4.94
  assert.equal(E.formatMoney(E.applianceCost({ watts: 1500, hours: 12.5, pencePerKwh: 26.32 }).pounds), '£4.94');
});

test('cooking energy: preheat at full power, cook at duty cycle', () => {
  close(E.cookingEnergyKwh({ kw: 1.5, preheatMins: 3, cookMins: 18, duty: 0.6 }), 0.345);
  close(E.cookingEnergyKwh({ kw: 2.4, preheatMins: 12, cookMins: 30, duty: 0.6 }), 1.2);
});

test('heat cost per useful kWh: gas boiler 85%, heat pump COP 3, resistive heater', () => {
  close(E.heatCostPence({ pencePerKwh: 10.96, efficiency: 0.85 }), 12.894117647058824);
  close(E.heatCostPence({ pencePerKwh: 32.69, efficiency: 3 }), 10.896666666666667);
  close(E.heatCostPence({ pencePerKwh: 32.69, efficiency: 1 }), 32.69);
  assert.throws(() => E.heatCostPence({ pencePerKwh: 10, efficiency: 0 }), RangeError);
});

test('fixed vs variable: fixing at cap rates breaks even at 0% change', () => {
  const r = E.fixedVsVariable({ elecKwh: 2500, gasKwh: 9500, hasGas: true, fixed: T.next, cap: T.next, change: 0 });
  close(r.fixed, r.variable, 1e-6);
  close(r.breakEven, 0, 1e-9);
  // 12 months at January cap = Ofgem's £2,166 typical
  assert.ok(Math.abs(r.fixed - 2166) < 1.5);
});

test('fixed vs variable: a 10% dearer fix needs the cap up ~13.3% from April to pay off', () => {
  const dear = { electricity: { unit: 32.69 * 1.1, standing: 54.77 * 1.1 }, gas: { unit: 10.96 * 1.1, standing: 29.65 * 1.1 } };
  const r = E.fixedVsVariable({ elecKwh: 2500, gasKwh: 9500, hasGas: true, fixed: dear, cap: T.next });
  close(r.breakEven, 0.1 * 12 / 9, 1e-9);
});

test('hot water: 60 litres heated by 30°C takes about 2.09 kWh', () => {
  close(E.hotWaterKwh({ litres: 60, riseC: 30 }), 60 * 4.186 * 30 / 3600);
  close(E.hotWaterKwh({ litres: 60, riseC: 30 }), 2.093, 1e-3);
});

test('electric shower: 9.5kW with a 30°C rise gives about 4.5 litres a minute', () => {
  close(E.electricShowerFlow({ kw: 9.5, riseC: 30 }), 4.539, 1e-3);
});

test('payback: £4,500 at £300 a year is 15 years; no saving never pays back', () => {
  assert.equal(E.paybackYears({ upfront: 4500, annualSaving: 300 }), 15);
  assert.equal(E.paybackYears({ upfront: 4500, annualSaving: -10 }), null);
});

test('economy 7: equal standing charges break even where blended rate equals single rate', () => {
  const r = E.economy7({ kwh: 3900, nightShare: 0.5, single: 30, singleStanding: 50, day: 40, night: 20, e7Standing: 50 });
  close(r.breakEven, 0.5); close(r.single, r.e7, 1e-9);
});

test('solar: self-use capped at household use; rest exported', () => {
  const r = E.solarValue({ kwp: 4, yieldPerKwp: 850, useKwh: 1000, selfShare: 0.4, importPence: 30, exportPence: 10 });
  assert.equal(r.gen, 3400); assert.equal(r.self, 1000); assert.equal(r.exp, 2400);
  close(r.total, 300 + 240);
});

test('regional data: 14-region Direct Debit average equals Ofgem GB averages, both periods', () => {
  const avg = (p, i) => T.GB[p].dd[i];
  close(avg('current', 0), 26.32, 0.005); close(avg('current', 1), 54.83, 0.005);
  close(avg('current', 2), 7.97, 0.005); close(avg('current', 3), 29.68, 0.005);
  close(avg('next', 0), 32.69, 0.005); close(avg('next', 1), 54.77, 0.005);
  close(avg('next', 2), 10.96, 0.005); close(avg('next', 3), 29.65, 0.005);
});

test('setArea swaps rates; GB Direct Debit restores the averages', () => {
  T.setArea('7', 'dd'); // London
  assert.equal(T.next.electricity.unit, 33.08);
  T.setArea('gb', 'pp');
  assert.ok(T.next.electricity.unit < 32.69); // prepayment cheaper per kWh
  T.setArea('gb', 'dd');
  assert.equal(T.next.electricity.unit, 32.69); assert.equal(T.current.gas.standing, 29.68);
});

test('car: 10,000 miles at 45mpg and 160p/l; EV at 3.5 mi/kWh charged at home only', () => {
  const r = E.carRunningCost({ miles: 10000, mpg: 45, pencePerLitre: 160, milesPerKwh: 3.5, homeShare: 1, publicShare: 0, rapidShare: 0, homePence: 25, publicPence: 54, rapidPence: 82, chargeLoss: 0.1 });
  close(r.litres, 10000 / 45 * 4.54609, 1e-9);
  close(r.fuel, r.litres * 1.6, 1e-9);           // about £1,616
  close(r.ev, 10000 / 3.5 * 1.1 * 0.25, 1e-9);    // about £786
  assert.ok(r.saving > 800 && r.saving < 850);
});

test('car: charging shares must add to 100%, zero mpg rejected', () => {
  assert.throws(() => E.carRunningCost({ miles: 1, mpg: 40, pencePerLitre: 1, milesPerKwh: 3, homeShare: 0.5, publicShare: 0.2, rapidShare: 0.2, homePence: 1, publicPence: 1, rapidPence: 1 }));
  assert.throws(() => E.carRunningCost({ miles: 1, mpg: 0, pencePerLitre: 1, milesPerKwh: 3, homeShare: 1, publicShare: 0, rapidShare: 0, homePence: 1, publicPence: 1, rapidPence: 1 }));
});

test('subscriptions: weekly, monthly and yearly normalised; unused flagged', () => {
  const r = E.subscriptionTotals([{ name: 'A', price: 10, every: 'month', use: 'yes' }, { name: 'B', price: 52, every: 'year', use: 'no' }, { name: 'C', price: 2, every: 'week', use: 'rarely' }, { name: 'D', price: NaN, every: 'month', use: 'no' }]);
  close(r.year, 120 + 52 + 104, 1e-9); close(r.cancelYear, 156, 1e-9);
  assert.equal(r.rows.length, 3); assert.equal(r.rows[0].name, 'A');
});
