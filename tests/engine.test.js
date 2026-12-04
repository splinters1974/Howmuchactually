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
