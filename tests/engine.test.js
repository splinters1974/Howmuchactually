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

test('heat pump: home estimates, grant by nation and date, and a sum done by hand', () => {
  assert.equal(E.homeGasUse(), 10900);
  assert.equal(E.homeGasUse({ type: 'flat', beds: 2, age: 4 }), 5100);
  assert.equal(E.homeGasUse({ type: 'det', beds: 7, age: 0, insulation: 'poor' }), 30500);
  assert.throws(() => E.homeGasUse({ type: 'castle' }));
  for (const t of Object.values(E.HEAT_PUMP.homes)) { assert.equal(t.length, 5); t.forEach((r) => assert.equal(r.length, 6)); }
  const jan = new Date('2027-01-01'), may = new Date('2027-05-01');
  assert.equal(E.heatPumpGrant({ fuel: 'gas', date: jan }), 7500);
  assert.equal(E.heatPumpGrant({ fuel: 'oil', date: jan }), 9000);
  assert.equal(E.heatPumpGrant({ fuel: 'oil', date: may }), 7500);
  assert.equal(E.heatPumpGrant({ fuel: 'oil', nation: 'scot', date: jan }), 7500);
  assert.equal(E.heatPumpGrant({ nation: 'ni', date: jan }), 0);
  // 10,000 kWh of gas at 10p is £1,000, plus £100 standing. 8,500 kWh of heat at 2.5 is 3,400 kWh, at 30p £1,020
  const r = E.heatPumpPlan({ fuelKwh: 10000, effPct: 85, scop: 2.5, elecPence: 30, fuelPence: 10, standing: 100 });
  close(r.now, 1100); close(r.hp, 1020); close(r.saving, 80); close(r.maxPence, 1100 / 3400 * 100, 1e-9);
  close(E.heatPumpPlan({ fuelKwh: 10000, effPct: 85, scop: r.needScop, elecPence: 30, fuelPence: 10, standing: 100 }).saving, 0, 1e-9);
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

test('solar: share used yourself matches the MCS MGD 003 tables', () => {
  // [home, yearly use, yearly generation, usable battery kWh, MCS share] at the middle of each table band
  [['home', 2750, 3750, 0, 0.23], ['home', 2750, 3750, 1.6, 0.37], ['home', 2750, 3750, 2.6, 0.45], ['home', 2750, 3750, 3.6, 0.50], ['home', 2250, 3150, 4.6, 0.55], ['home', 1750, 2550, 4.6, 0.56]].forEach(([home, useKwh, genKwh, kwh, want]) => {
    close(E.solarSelfUse({ home, useKwh, genKwh, batteryKwh: kwh / E.SOLAR.usable }) / genKwh, want, 0.04);
  });
  // MCS table 4-2: kWh used at 3,500 kWh a year
  [['home', 1140], ['half', 905], ['out', 611]].forEach(([home, want]) => close(E.solarSelfUse({ home, useKwh: 3500, genKwh: 3750 }), want, 75));
});
test('solar: roof direction factors match the SAP 10.2 formula, and yields follow the roof', () => {
  // SAP 10.2 Tables U3 (Midlands), U4 and U5
  const H = [28, 55, 97, 153, 191, 208, 194, 163, 121, 69, 35, 23], dec = [-20.7, -12.8, -1.8, 9.8, 18.8, 23.1, 21.2, 13.7, 2.9, -8.7, -18.4, -23], days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const K = { n: [26.3, -38.5, 14.8, -16.5, 27.3, -11.9, -1.06, 0.0872, -0.191], ne: [0.165, -3.68, 3, 6.38, -4.53, -0.405, -4.38, 4.89, -1.99], e: [1.44, -2.36, 1.07, -0.514, 1.89, -1.64, -0.542, -0.757, 0.604], se: [-2.95, 2.89, 1.17, 5.67, -3.54, -4.28, -2.72, -0.25, 3.07], s: [-0.66, -0.106, 2.93, 3.63, -0.374, -7.4, -2.71, -0.991, 4.59] };
  const sun = (o, tilt) => { const k = K[o], s = Math.sin(tilt / 2 * Math.PI / 180), f = (i) => k[i] * s ** 3 + k[i + 1] * s ** 2 + k[i + 2] * s; return H.reduce((t, h, m) => { const c = Math.cos((52.6 - dec[m]) * Math.PI / 180); return t + days[m] * h * (f(0) * c * c + f(3) * c + f(6) + 1); }, 0) * 0.024; };
  const south = sun('s', 35);
  Object.keys(K).forEach((o) => close(sun(o, 35) / south, E.SOLAR.facing[o], 0.006));
  close(sun('s', 10) / south, E.SOLAR.facing.flat, 0.006);
  close(south * 0.8, E.SOLAR.south[850], 20);
  assert.equal(E.solarYield(), 855);
  assert.equal(E.solarYield({ region: 950, facing: 's' }), 950);
  assert.equal(E.solarYield({ region: 850, facing: 's', shade: 'lot' }), 450);
  assert.throws(() => E.solarYield({ facing: 'up' }));
});
test('solar: self-use never beats what you use or 95% of what you make', () => {
  assert.ok(E.solarSelfUse({ home: 'home', useKwh: 1000, genKwh: 6000, batteryKwh: 20 }) <= 1000);
  assert.ok(E.solarSelfUse({ home: 'home', useKwh: 6000, genKwh: 500, batteryKwh: 20 }) <= 475);
  assert.equal(E.solarSelfUse({ useKwh: 0, genKwh: 3000 }), 0);
});
test('solar plan: energy adds up, battery value and overnight charging', () => {
  const o = { kwp: 4.5, yieldPerKwp: 850, useKwh: 2500, home: 'half', importPence: 26.32, exportPence: 12, batteryKwh: 5 };
  const r = E.solarPlan(o);
  close(r.panels.self + r.panels.sold, r.gen, 1e-9);
  assert.ok(r.battery.self > r.panels.self && r.battery.self < 2500);
  close(r.battery.self - r.panels.self, (r.panels.sold - r.battery.sold) * 0.9, 1e-6);
  close(r.extra, r.battery.total - r.panels.total, 1e-9);
  assert.equal(E.solarPlan({ ...o, batteryKwh: 0 }).smartExtra, 0);
  assert.equal(E.solarPlan({ ...o, batteryKwh: 0 }).extra, 0);
});
test('solar plan: smart tariff saving close to a published model, and to a sum done by hand', () => {
  // Battery Storage Quotes model, Sept 2026: 10 kWh, 4 kWp, 3,000 kWh a year saves £379 to £455 a year on Octopus Flux, £141 to £181 on a flat tariff
  const r = E.solarPlan({ kwp: 4, yieldPerKwp: 950, useKwh: 3000, home: 'half', importPence: 26.35, exportPence: 12, batteryKwh: 10 });
  assert.ok(r.smartExtra > 379 && r.smartExtra < 455, String(r.smartExtra));
  // By hand: no solar stored or used, 2,000 kWh a year at 20p, 5 kWh battery (4.5 usable, 1,642.5 kWh a year). 400 kWh covers the evening, 1,242.5 is sold at 30p.
  // Buy 1,600 at 20p and 1,825 at 12p = £539. Sell £372.75. Against £400: saves £233.75
  const h = E.solarPlan({ kwp: 0, yieldPerKwp: 850, useKwh: 2000, importPence: 20, exportPence: 12, batteryKwh: 5, peakExportPence: 30 });
  close(h.smartExtra, 233.75, 0.01);
});
test('battery price by size', () => {
  assert.equal(E.batteryPrice(5), 4600);
  assert.equal(E.batteryPrice(10), 6850);
  assert.equal(E.batteryPrice(15), 7750);
  assert.ok(E.batteryPrice(2) > 1500);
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

test('contracts: £3 April rise after 4 months, 24 months', () => {
  const r = E.contractCost({ monthly: 40, months: 24, rise: 3, monthsToRise: 4 });
  // 4 x 40, 12 x 43, 8 x 46
  close(r.total, 160 + 516 + 368, 1e-9); close(r.endPrice, 46, 1e-9);
  close(E.contractCost({ monthly: 30, months: 12, upfront: 99 }).total, 459, 1e-9);
});

test('take-home 2026/27, England: £30k, £60k, £110k (tapered allowance)', () => {
  let r = E.takeHome({ gross: 30000 });
  close(r.tax, 3486, 1e-6); close(r.ni, 1394.4, 1e-6); close(r.net, 25119.6, 1e-6);
  r = E.takeHome({ gross: 60000 });
  close(r.tax, 11432, 1e-6); close(r.ni, 3210.6, 1e-6);
  r = E.takeHome({ gross: 110000 });
  close(r.allowance, 7570, 1e-6); close(r.tax, 33432, 1e-6);
  close(E.takeHome({ gross: 130000 }).allowance, 0, 1e-9);
});

test('take-home 2026/27, Scotland £30k and the 100k trap', () => {
  close(E.takeHome({ gross: 30000, scotland: true }).tax, 3451.07, 1e-6);
  const r = E.payRise(100000, 110000, {});
  close(r.keep, (10000 - (10000 * 0.4 + 5000 * 0.4) - 200) / 10000, 1e-9); // 38p in the pound
});

test('take-home: pension and student loan', () => {
  const r = E.takeHome({ gross: 40000, pensionPct: 5, loans: ['plan2'] });
  close(r.pension, 2000, 1e-9); close(r.tax, (38000 - 12570) * 0.2, 1e-6);
  close(r.ni, (40000 - 12570) * 0.08, 1e-6); close(r.loan, (40000 - 29385) * 0.09, 1e-6);
  const s = E.takeHome({ gross: 40000, pensionPct: 5, sacrifice: true });
  close(s.ni, (38000 - 12570) * 0.08, 1e-6);
});

test('home estimate: Ofgem 2026 anchors', () => {
  let r = E.homeEstimate({ type: 'semi', beds: 3, people: 3 });
  assert.equal(r.gas, 9500); assert.equal(r.elec, 2500);            // Ofgem medium
  r = E.homeEstimate({ type: 'flat', beds: 1, people: 1 });
  assert.equal(r.gas, 6000); assert.equal(r.elec, 1600);            // Ofgem low (clamped)
  r = E.homeEstimate({ type: 'semi', beds: 5, people: 5 });
  assert.equal(r.gas, 14000); assert.equal(r.elec, 3800);           // Ofgem high
  r = E.homeEstimate({ type: 'detached', beds: 4, people: 4 });
  assert.equal(r.gas, 14000); assert.ok(r.elec > 3000 && r.elec <= 3800);
  assert.equal(E.homeEstimate({ beds: 3, people: 2 }).showersPerWeek, 14);
});

// ---- Moving house: property tax (hand-checked against gov.uk, Revenue Scotland and WRA examples) ----
test('SDLT: £295,000 standard = £4,750', () => assert.equal(E.propertyTax({ price: 295000 }).tax, 4750));
test('SDLT: first-time buyer £500,000 = £10,000; £350,000 = £2,500', () => {
  assert.equal(E.propertyTax({ price: 500000, firstTime: true }).tax, 10000);
  assert.equal(E.propertyTax({ price: 350000, firstTime: true }).tax, 2500);
});
test('SDLT: first-time relief lost above £500,000', () => {
  const r = E.propertyTax({ price: 510000, firstTime: true });
  assert.equal(r.ftbUsed, false); assert.equal(r.tax, 15500);
});
test('SDLT: additional home £300,000 = £5,000 + 5% = £20,000; non-resident adds 2%', () => {
  assert.equal(E.propertyTax({ price: 300000, additional: true }).tax, 20000);
  assert.equal(E.propertyTax({ price: 300000, additional: true, nonResident: true }).tax, 26000);
});
test('SDLT: £1,600,000 = £105,750', () => assert.equal(E.propertyTax({ price: 1600000 }).tax, 105750));
test('LBTT: £300,000 = £4,600; first-time buyer saves £600', () => {
  assert.equal(E.propertyTax({ nation: 'sco', price: 300000 }).tax, 4600);
  assert.equal(E.propertyTax({ nation: 'sco', price: 300000, firstTime: true }).tax, 4000);
});
test('LBTT: ADS is 8% of the whole price', () => assert.equal(E.propertyTax({ nation: 'sco', price: 200000, additional: true }).tax, 1100 + 16000));
test('LTT: £300,000 = £4,500; higher rates £300,000 = £19,950', () => {
  assert.equal(E.propertyTax({ nation: 'wal', price: 300000 }).tax, 4500);
  assert.equal(E.propertyTax({ nation: 'wal', price: 300000, additional: true }).tax, 9000 + 5950 + 5000);
});
test('no surcharge under £40,000', () => assert.equal(E.propertyTax({ price: 35000, additional: true }).tax, 0));

// ---- Mortgage ----
test('mortgage: £200,000 at 5% over 25 years = £1,169.18 a month', () => {
  const r = E.mortgage({ loan: 200000, ratePct: 5, years: 25 });
  close(r.payment, 1169.18, 0.01); close(r.plain.interest, 1169.18 * 300 - 200000, 2);
  assert.equal(r.plain.months, 300);
});
test('mortgage: overpaying shortens the term and saves interest', () => {
  const r = E.mortgage({ loan: 200000, ratePct: 5, years: 25, monthlyOver: 200 });
  assert.ok(r.monthsSaved > 50 && r.monthsSaved < 80, String(r.monthsSaved));
  assert.ok(r.interestSaved > 30000);
  close(r.over.left, 0);
});
test('mortgage: interest-only pays interest and leaves the loan', () => {
  const r = E.mortgage({ loan: 100000, ratePct: 6, years: 10, interestOnly: true });
  close(r.payment, 500, 1e-6); close(r.plain.left, 100000, 1e-6); close(r.plain.interest, 60000, 1e-6);
});
test('mortgage: 0% rate', () => close(E.mortgage({ loan: 120000, ratePct: 0, years: 10 }).payment, 1000));

// ---- Lease, PCP or buy ----
test('car finance: totals add up', () => {
  const r = E.carFinance({ months: 36, milesYear: 10000, allowanceYear: 8000,
    lease: { upfront: 1800, monthly: 300, payments: 35, fees: 0, excessPence: 10 },
    pcp: { deposit: 3000, monthly: 280, payments: 36, fees: 10, balloon: 12000, value: 13000, excessPence: 10 },
    buy: { price: 28000, borrow: 0, apr: 0, savingsPct: 0, value: 16000 } });
  close(r.excessMiles, 6000); close(r.lease.total, 1800 + 10500 + 600);
  close(r.pcp.handBack, 3000 + 10080 + 10 + 600); close(r.pcp.keep, 3000 + 10080 + 10 + 12000 - 13000);
  assert.equal(r.pcp.kept, true); close(r.buy.total, 12000);
});
test('loan interest: £10,000 at 0% costs nothing', () => assert.equal(E.loanInterest(10000, 0, 36), 0));

test('car finance: a 7.4% APR PCP quote really charges interest', () => {
  // £30,000 car, £3,000 deposit, £15,000 final payment, 36 months at 7.4% APR: annuity formula gives £460.91 a month
  const r = Math.pow(1.074, 1 / 12) - 1, v36 = Math.pow(1 + r, -36);
  const pay = (27000 - 15000 * v36) * r / (1 - v36);
  close(pay, 460.91, 0.01);
  const q = E.pcpInterest({ price: 30000, deposit: 3000, monthly: pay, payments: 36, fees: 0, balloon: 15000 });
  close(q.apr, 7.4, 1e-6); close(q.interest, 3000 + 36 * pay + 15000 - 30000, 1e-9);
  assert.equal(E.pcpInterest({ price: 30000, deposit: 3000, monthly: 330, payments: 36, balloon: 15000 }).apr, 0);
});
test('car finance: savings interest is counted the same way for every option', () => {
  close(E.savingsForgone({ upfront: 30000, pct: 4, months: 36 }), 30000 * (Math.pow(1.04, 3) - 1), 1e-6);
  close(E.savingsForgone({ monthly: 100, payments: 12, pct: 0, months: 12 }), 0);
  const g = Math.pow(1.04, 1 / 12); close(E.savingsForgone({ monthly: 100, payments: 2, pct: 4, months: 2 }), 100 * (g - 1), 1e-9);
  // Borrowing above the savings rate can never beat paying cash
  const base = { months: 36, milesYear: 0, allowanceYear: 0, savingsPct: 4, lease: { upfront: 0, monthly: 0, payments: 0, fees: 0, excessPence: 0 }, pcp: { deposit: 0, monthly: 0, payments: 0, fees: 0, balloon: 0, value: 0, excessPence: 0 } };
  const cash = E.carFinance({ ...base, buy: { price: 30000, borrow: 0, apr: 7.4, value: 15500 } }).buy.total;
  const hp = E.carFinance({ ...base, buy: { price: 30000, borrow: 27000, apr: 7.4, value: 15500 } }).buy.total;
  const even = E.carFinance({ ...base, buy: { price: 30000, borrow: 27000, apr: 4, value: 15500 } }).buy.total;
  assert.ok(hp > cash); close(even, cash, 1e-6);
});

test('shower: ten minutes electric and gas, worked by hand', () => {
  const e = E.showerCost({ type: 'e', mins: 10, kw: 9.5, riseC: 30, elecPence: 30, water: 4 });
  close(e.kwh, 9.5 / 6, 1e-9); close(e.energy, 0.475, 1e-9); close(e.litres, 9.5 * 600 / (4.186 * 30), 1e-9); close(e.water, e.litres * 0.004, 1e-12);
  const g = E.showerCost({ type: 'g', mins: 10, flow: 9, riseC: 30, effPct: 85, gasPence: 10 });
  close(g.kwh, 90 * 4.186 * 30 / 3600 / 0.85, 1e-9); close(g.total, g.kwh * 0.1, 1e-12);
});
test('new job: childcare comes off what is left', () => {
  const a = { gross: 35000, hoursWeek: 37.5 }, r = E.jobCompare(a, { ...a, careMonth: 100 });
  close(r.net, -1200, 1e-9); close(r.b.care, 1200);
});

// ---- New boiler ----
test('boiler: 12,000 kWh at 70% to 92% saves 2,870 kWh', () => {
  const r = E.boilerSaving({ gasKwh: 12000, oldEffPct: 70, newEffPct: 92, gasPence: 10 });
  close(r.heat, 8400); close(r.newKwh, 8400 / 0.92, 1e-6); close(r.kwhSaved, 12000 - 8400 / 0.92, 1e-6); close(r.saving, (12000 - 8400 / 0.92) * 0.1, 1e-6);
});
test('boiler: same efficiency saves nothing', () => close(E.boilerSaving({ gasKwh: 9000, oldEffPct: 90, newEffPct: 90, gasPence: 8 }).saving, 0));

// ---- Car cost per mile ----
test('car: 8,000 miles at 45mpg and 160p a litre = £1,293 fuel', () => {
  const r = E.carCostPerMile({ miles: 8000, mpg: 45, pencePerLitre: 160 });
  close(r.parts[0][1], 8000 / 45 * 4.54609 * 1.6, 1e-6);
});
test('car: totals and per mile', () => {
  const r = E.carCostPerMile({ miles: 10000, electric: true, milesPerKwh: 4, pencePerKwh: 20, insurance: 500, tax: 200, servicing: 200, repairs: 100, other: 0, price: 20000, valueLater: 10000, years: 5 });
  close(r.total, 500 + 2000 + 500 + 200 + 200 + 100); close(r.perMile, 0.35);
});
test('car: a lease replaces lost value with the lease payments', () => {
  const r = E.carCostPerMile({ miles: 10000, mpg: 45, pencePerLitre: 0, insurance: 500, price: 20000, valueLater: 10000, years: 5, leaseYear: 3600 });
  assert.equal(r.parts[1][0], 'Lease payments'); close(r.total, 4100);
});

// ---- Savings and pension growth ----
test('growth: £10,000 at 5% for 10 years = £16,288.95', () => close(E.savingsGrowth({ start: 10000, years: 10, growthPct: 5 }).pot, 16288.95, 0.01));
test('growth: £100 a month at 0% for a year = £1,200', () => { const r = E.savingsGrowth({ monthly: 100, years: 1 }); close(r.pot, 1200); close(r.paid, 1200); close(r.growth, 0); });
test('growth: pension relief and employer money', () => {
  const r = E.savingsGrowth({ monthly: 80, employer: 50, years: 1, pension: true, taxRatePct: 20 });
  close(r.pot, 1800); close(r.paid, 960); close(r.relief, 240); close(r.employer, 600);
  const h = E.savingsGrowth({ monthly: 80, years: 1, pension: true, taxRatePct: 40 });
  close(h.paid, 720); close(h.relief, 480); close(h.pot, 1200);
});
test('growth: fees and inflation reduce the pot', () => {
  const a = E.savingsGrowth({ monthly: 100, years: 30, growthPct: 5 }).pot;
  const b = E.savingsGrowth({ monthly: 100, years: 30, growthPct: 5, feePct: 1 }).pot;
  const c = E.savingsGrowth({ monthly: 100, years: 30, growthPct: 5, inflationPct: 2, real: true }).pot;
  assert.ok(b < a && c < a); close(c, a / Math.pow(1.02, 30), 0.01);
});

// ---- Low standing charge tariffs ----
test('standing charge: break-even use where both cost the same', () => {
  const r = E.standingChargeTradeOff({ kwh: 1000, stdStanding: 50, stdUnit: 30, lowStanding: 0, lowUnit: 40 });
  close(r.std, 482.5); close(r.low, 400); close(r.breakEven, 1825);
  const b = E.standingChargeTradeOff({ kwh: 1825, stdStanding: 50, stdUnit: 30, lowStanding: 0, lowUnit: 40 });
  close(b.saving, 0, 0.001);
});

// ---- State pension tax 2027/28 (gov.uk Pension Tax Allowance examples) ----
test('state pension tax: full new State Pension only pays nothing (Steph)', () => { const r = E.statePensionTax({ statePension: 13036.40 }); close(r.before, 93.28, 0.01); close(r.tax, 0, 0.001); });
test('state pension tax: £12,970 total pays nothing (Anne)', () => { const r = E.statePensionTax({ statePension: 11000, otherPension: 1970 }); close(r.before, 80, 0.01); close(r.tax, 0, 0.001); });
test('state pension tax: tapered allowance at £13,186.40 (Jonathan)', () => { const r = E.statePensionTax({ statePension: 10000, earnings: 3186.40 }); close(r.pta, 43.28, 0.01); close(r.tax, 80, 0.01); });
test('state pension tax: no allowance at £13,400 (Nadia)', () => { const r = E.statePensionTax({ otherPension: 13400 }); close(r.pta, 0); close(r.tax, 166, 0.01); });
test('state pension tax: savings interest is tax-free but still counts towards the limit', () => {
  const r = E.statePensionTax({ statePension: 13036.40, savings: 2000 });
  close(r.taxFreeSavings, 2000); close(r.pta, 0); close(r.tax, 93.28, 0.01);
});

// ---- Mortgage rate change ----
test('mortgage rate change: interest-only rise of 1 point on £120,000 is £100 a month', () => close(E.mortgageRateChange({ balance: 120000, years: 20, fromPct: 4, toPct: 5, interestOnly: true }).month, 100));
test('mortgage rate change: repayment payment matches mortgagePayment', () => {
  const r = E.mortgageRateChange({ balance: 150000, years: 20, fromPct: 4, toPct: 4.25 });
  close(r.from, E.mortgagePayment(150000, 4, 20)); close(r.to, E.mortgagePayment(150000, 4.25, 20)); assert.ok(r.month > 0);
});
test('state pension tax: savings above the allowances taxed at 24% from April 2027', () => {
  const r = E.statePensionTax({ statePension: 13036.40, otherPension: 10000, savings: 7000 });
  close(r.savTax, 1440, 0.01); close(r.tax, 2093.28 + 1440, 0.01);
});
test('state pension tax: rent taxed at the 24% property rate outside Scotland', () => {
  const r = E.statePensionTax({ statePension: 13036.40, property: 1000 });
  close(r.propTax, 240, 0.01); close(r.tax, 93.28 + 240, 0.01);
});
test('savings tax: basic-rate saver, £2,000 interest, 20% now and 24% from April 2027', () => {
  close(E.savingsTax({ income: 30000, interest: 2000, year: '2026' }).tax, 200, 0.01);
  close(E.savingsTax({ income: 30000, interest: 2000, year: '2027' }).tax, 240, 0.01);
});
test('savings tax: low income uses the starting rate for savings', () => {
  const r = E.savingsTax({ income: 15000, interest: 3000 });
  close(r.srs, 2570, 0.01); close(r.tax, 0, 0.01);
});
test('savings tax: higher-rate saver gets £500 and pays 44%', () => {
  const r = E.savingsTax({ income: 60000, interest: 3000 });
  close(r.psa, 500, 0.01); close(r.tax, 1100, 0.01);
});
test('savings tax: interest that pushes into the higher band', () => {
  // taxable 37,430 + 1,000 interest: the £500 PSA still uses up the basic band, so the other £500 is at 44%
  const r = E.savingsTax({ income: 50000, interest: 1000 });
  close(r.psa, 500, 0.01); close(r.tax, 220, 0.01);
});
test('savings tax: additional-rate taxpayer has no allowance', () => {
  const r = E.savingsTax({ income: 200000, interest: 1000 });
  close(r.psa, 0, 0.01); close(r.tax, 490, 0.01);
});

test('membership: cost per visit, break-even and minimum term', () => {
  const r = E.membershipValue({ monthly: 30, joinFee: 24, visitsMonth: 4, payg: 8, termMonths: 12 });
  close(r.year, 384); close(r.visitsYear, 48); close(r.perVisit, 8);
  close(r.paygYear, 384); close(r.saving, 0); close(r.breakEven, 4); close(r.lockedIn, 384);
  const none = E.membershipValue({ monthly: 30, visitsMonth: 0, payg: 8 });
  assert.equal(none.perVisit, Infinity); close(none.saving, -360);
  assert.throws(() => E.membershipValue({ monthly: -1, visitsMonth: 2 }), RangeError);
});

test('new job: commuting comes off take-home, time lowers the hourly rate', () => {
  const now = { gross: 35000, hoursWeek: 37.5, officeDays: 0 };
  const job = { gross: 40000, hoursWeek: 37.5, officeDays: 5, milesEachWay: 10, pencePerMile: 20, travelMonth: 50, minsEachWay: 30 };
  const r = E.jobCompare(now, job);
  const days = 5 * 46.4;
  close(r.b.commute, days * 2 * 10 * 0.20 + 600, 1e-9);
  close(r.b.commuteHours, days, 1e-9); // 30 mins each way = 1 hour a day
  const extraTakeHome = E.takeHome({ gross: 40000 }).net - E.takeHome({ gross: 35000 }).net;
  close(r.net, extraTakeHome - r.b.commute, 1e-9);
  close(r.a.hourly, E.takeHome({ gross: 35000 }).net / (37.5 * 46.4), 1e-9);
  close(r.pension, 0);
  const p = E.jobCompare({ gross: 30000, pensionPct: 5, employerPct: 3 }, { gross: 30000, pensionPct: 5, employerPct: 6 });
  close(p.pension, 900, 1e-9); close(p.net, 0, 1e-9);
});

test('habit saving: stopping, cutting down, a cheaper swap, and periods that add up', () => {
  const stop = E.habitSaving([{ price: 4, now: 5 }]);
  close(stop.year, 1040); close(stop.spend, 1040); close(stop.month * 12, stop.year); close(stop.quarter * 4, stop.year); close(stop.half * 2, stop.year);
  close(E.habitSaving([{ price: 4, now: 5, after: 2 }]).year, 624);
  close(E.habitSaving([{ price: 4, now: 5, swap: 0.5 }]).year, 910);
  const two = E.habitSaving([{ price: 4, now: 5 }, { price: 15, now: 1 }]);
  close(two.year, 1820); close(two.rows[1].year, 780);
  close(E.habitSaving([]).year, 0);
  assert.throws(() => E.habitSaving([{ price: -1, now: 5 }]), RangeError);
});

test('bill split: by take-home pay, 50/50 and a chosen share always add up', () => {
  const pay = E.splitBills({ netA: 3000, netB: 2000, total: 1500, mode: 'pay' });
  close(pay.shareA, 0.6); close(pay.a, 900); close(pay.b, 600); close(pay.leftA, 2100); close(pay.leftB, 1400);
  const half = E.splitBills({ netA: 3000, netB: 2000, total: 1501, mode: 'half' });
  close(half.a + half.b, 1501);
  const own = E.splitBills({ netA: 3000, netB: 2000, total: 2000, mode: 'own', pctA: 65 });
  close(own.a, 1300); close(own.b, 700);
  close(E.splitBills({ netA: 0, netB: 0, total: 100, mode: 'pay' }).a, 50);
  // £100,000 isn't twice £50,000 after tax
  const n = (g) => E.takeHome({ gross: g }).net; const r = n(100000) / n(50000);
  assert.ok(r > 1.7 && r < 1.76, String(r));
  assert.throws(() => E.splitBills({ netA: -1, netB: 0, total: 1 }), RangeError);
});

test('nursery: free hours, Tax-Free Childcare and the £100,000 limit', () => {
  const base = { age: 'toddler', daysWeek: 4, hoursDay: 10, dayRate: 75, weeks: 51, parents: [{ gross: 32000, pensionPct: 5 }, { gross: 45000, pensionPct: 5 }] };
  const r = E.nurseryCost(base);
  // 2,040 hours at £7.50, 1,140 free; 20% of the rest from Tax-Free Childcare
  assert.ok(r.working); close(r.fee, 15300); close(r.freeHours, 1140); close(r.freeValue, 8550); close(r.payable, 6750); close(r.tfc, 1350); close(r.net, 5400);
  close(r.left, E.takeHome({ gross: 32000, pensionPct: 5 }).net - 5400);
  // Under 9 months: nothing free, but Tax-Free Childcare still applies
  const baby = E.nurseryCost({ ...base, age: 'baby' }); close(baby.freeHours, 0); close(baby.tfc, 2000); // 20% of £15,300 is over the £2,000 cap
  close(E.nurseryCost({ ...base, age: 'baby', disabled: true }).tfc, 3060);
  // A partner over £100,000 adjusted net income: no 30 hours, no top-up for a 2-year-old, and the pension that fixes it
  const over = E.nurseryCost({ ...base, parents: [{ gross: 32000, pensionPct: 5 }, { gross: 110000, pensionPct: 5 }] });
  assert.ok(!over.working && over.anyOver); close(over.freeHours, 0); close(over.tfc, 0); close(over.net, 15300);
  close(over.lost, 15300 - 5400); assert.deepEqual(over.pensionToFix, [4500]);
  // 3 or 4: the universal 570 hours still apply when the family isn't eligible
  const pre = E.nurseryCost({ ...base, age: 'preschool', parents: [{ gross: 32000, pensionPct: 5 }, { gross: 8000 }] });
  assert.ok(!pre.working && !pre.allEarn); close(pre.freeHours, 570); close(pre.tfc, 0); close(pre.lost, 0);
  // Single parent, earning just enough
  assert.ok(E.nurseryCost({ ...base, parents: [{ gross: 10575 }] }).working);
  assert.ok(!E.nurseryCost({ ...base, parents: [{ gross: 10500 }] }).working);
  // Term time only: up to 30 a week for 38 weeks. Spread out: the same 1,140 over the year, capped at the hours attended
  close(E.nurseryCost({ ...base, daysWeek: 2, stretched: false }).freeHours, 20 * 38);
  close(E.nurseryCost({ ...base, daysWeek: 2 }).freeHours, 20 * 51);
  close(E.nurseryCost({ ...base, daysWeek: 1 }).freeHours, 10 * 51);
  // Extras (meals, nappies) are paid by the family but can go through Tax-Free Childcare
  const ex = E.nurseryCost({ ...base, extrasWeek: 10 }); close(ex.payable, 6750 + 510); close(ex.tfc, (6750 + 510) * 0.2);
  assert.throws(() => E.nurseryCost({ ...base, dayRate: -1 }), RangeError);
});

test('energy Direct Debit: fair payment spreads the year and the balance over 12 months', () => {
  const prices = { electricity: { unit: 30, standing: 50 }, gas: { unit: 10, standing: 30 } };
  // Electricity 2,500 x 30p + 365 x 50p = 750 + 182.50; gas 9,500 x 10p + 365 x 30p = 950 + 109.50 -> 1,992
  const r = E.directDebitCheck({ elecKwh: 2500, gasKwh: 9500, prices, monthly: 180, balance: 120 });
  close(r.annual, 1992); close(r.fair, (1992 - 120) / 12); close(r.diff, 180 - 156); close(r.yearEnd, 120 + 2160 - 1992);
  // Owing money adds to the fair payment; no gas leaves only electricity
  close(E.directDebitCheck({ elecKwh: 2500, gasKwh: 9500, prices, monthly: 0, balance: -240 }).fair, (1992 + 240) / 12);
  close(E.directDebitCheck({ elecKwh: 2500, hasGas: false, prices, monthly: 100 }).annual, 932.5);
  // A big credit never makes the payment negative
  close(E.directDebitCheck({ elecKwh: 2500, gasKwh: 9500, prices, monthly: 50, balance: 5000 }).fair, 0);
  assert.throws(() => E.directDebitCheck({ elecKwh: -1, prices, monthly: 0 }), RangeError);
});

test('budget planner: everything turned into a monthly figure', () => {
  const r = E.budget({ income: [{ amount: 2000, per: 'month' }, { amount: 100, per: 'week' }],
    spend: [{ id: 'rent', group: 'home', amount: 900, per: 'month' }, { id: 'ct', group: 'home', amount: 1800, per: 'year' }, { id: 'food', group: 'everyday', amount: 80, per: 'week' }, { id: 'ins', group: 'car', amount: 150, per: 'quarter' }] });
  close(r.income, 2000 + 100 * 52 / 12); close(r.groups.home, 1050); close(r.groups.everyday, 80 * 52 / 12); close(r.groups.car, 50);
  close(r.spend, 1050 + 80 * 52 / 12 + 50); close(r.left, r.income - r.spend);
  assert.deepEqual(r.top.map((x) => x.id), ['rent', 'food', 'ct']);
  assert.throws(() => E.budget({ spend: [{ group: 'x', amount: 1, per: 'decade' }] }), RangeError);
  assert.throws(() => E.budget({ spend: [{ group: 'x', amount: -1, per: 'month' }] }), RangeError);
});

test('take-home pay: hand-checked 2026/27 figures', () => {
  // £35,000, 5% net-pay pension: pension 1,750; taxable 33,250 - 12,570 = 20,680 at 20% = 4,136; NI (35,000 - 12,570) x 8% = 1,794.40
  const r = E.takeHome({ gross: 35000, pensionPct: 5 });
  close(r.pension, 1750); close(r.tax, 4136); close(r.ni, 1794.4); close(r.net, 35000 - 1750 - 4136 - 1794.4);
});

test('council tax band estimate: deflates by the regional index and finds the band', () => {
  // North East: 1991 average (46,776 + 48,794)/2 = 47,785; now 174,731. £150,000 today -> about £41,022 in 1991, band B.
  const r = E.councilTaxBand({ value: 150000, region: 'ne' });
  close(r.past, 150000 * 47785 / 174731); assert.equal(r.band, 'B'); assert.equal(r.year, 1991);
  // Wales uses 2003 values and has a band I
  assert.equal(E.councilTaxBand({ value: 2000000, region: 'wa' }).band, 'I');
  assert.equal(E.councilTaxBand({ value: 100000, region: 'sc', spread: 0 }).low, E.councilTaxBand({ value: 100000, region: 'sc', spread: 0 }).band);
});

test('maternity pay: statutory only, £30,000 salary, 39 weeks', () => {
  const r = E.maternityPay({ salary: 30000, leaveWeeks: 39 });
  // AWE 576.92; 90% = 519.23 for 6 weeks, then the flat 194.32 for 33 weeks
  assert.equal(r.phases.length, 2);
  close(r.phases[0].grossWeek, 0.9 * 30000 / 52); assert.equal(r.phases[0].weeks, 6);
  close(r.phases[1].grossWeek, 194.32); assert.equal(r.phases[1].weeks, 33);
  // 52 weeks adds 13 unpaid weeks
  const y = E.maternityPay({ salary: 30000, leaveWeeks: 52 });
  assert.equal(y.phases[2].grossWeek, 0); assert.equal(y.phases[2].weeks, 13);
  // employer full pay for 10 weeks beats SMP
  const e = E.maternityPay({ salary: 30000, leaveWeeks: 39, fullWeeks: 10 });
  close(e.phases[0].grossWeek, 30000 / 52); assert.equal(e.phases[0].weeks, 10);
});

test('statutory redundancy pay: age bands, 20-year limit and weekly cap', () => {
  // 45, 10 years: years aged 44..41 = 4 x 1.5, aged 40..35 = 6 x 1 -> 12 weeks
  const r = E.redundancyPay({ age: 45, years: 10, weeklyPay: 600 });
  assert.equal(r.weeks, 12); close(r.statutory, 7200);
  // the most anyone gets: 20 years all over 41 at the cap = 30 weeks x 751 = 22,530 (gov.uk maximum)
  close(E.redundancyPay({ age: 64, years: 30, weeklyPay: 2000 }).statutory, 22530);
  assert.equal(E.redundancyPay({ age: 30, years: 1, weeklyPay: 600 }).statutory, 0);
  assert.equal(E.redundancyPay({ age: 23, years: 4, weeklyPay: 400 }).weeks, 2.5); // aged 22 (1), 21, 20, 19 (0.5 each)
});

test('Premium Bonds: prize table matches the published total, and simulation behaves', () => {
  const P = E.PREMIUM_BONDS;
  // NS&I December 2026 draw: 6,613,509 prizes worth £503,453,350
  assert.equal(P.prizes.reduce((t, [, n]) => t + n, 0), 6613509);
  assert.equal(P.prizes.reduce((t, [v, n]) => t + v * n, 0), 503453350);
  const r = E.premiumBonds({ amount: 1000, months: 12 });
  // 12,000 bond-months at 21,000 to 1: about 0.57 prizes, so most people win nothing
  assert.ok(r.pNothing > 0.5 && r.pNothing < 0.62); assert.equal(r.median, 0); close(r.mean, 43.5);
  const big = E.premiumBonds({ amount: 50000, months: 12 });
  assert.ok(big.median < big.mean); assert.ok(big.median > 1000);
});

test('commute: flexi tops up with day returns, months capped at 12', () => {
  const r = E.commuteCost({ days: 3, weeks: 44, dayReturn: 20, flexi: 150, monthly: 400, annual: 4200 });
  // flexi: 11 periods x (150 + 4 extra day returns x 20) = 2,530
  close(r.options.find((o) => o.key === 'flexi').cost, 11 * 230);
  close(r.options.find((o) => o.key === 'month').cost, 400 * 11);
  assert.equal(r.best.key, 'flexi');
  assert.equal(E.commuteCost({ days: 5, weeks: 52, monthly: 400 }).options[0].cost, 4800);
});

test('Household Energy Payment: bands A to D main homes in England only', () => {
  assert.equal(E.energyPayment({ nation: 'england', band: 'D' }).result, 'yes');
  assert.equal(E.energyPayment({ nation: 'england', band: 'C', dd: false }).how, 'details');
  assert.equal(E.energyPayment({ nation: 'england', band: 'E' }).result, 'fund');
  assert.equal(E.energyPayment({ nation: 'england', band: 'B', home: 'second' }).result, 'no');
  assert.equal(E.energyPayment({ nation: 'england', band: 'B', hmo: true }).result, 'fund');
  assert.equal(E.energyPayment({ nation: 'wales', band: 'B' }).result, 'devolved');
});

test('side income: the limit is on income before costs, and depends on the tax year', () => {
  assert.equal(E.sideIncome({ year: 2026, income: 1000 }).tell, 'no');
  assert.equal(E.sideIncome({ year: 2026, income: 1001 }).tell, 'yes');
  assert.equal(E.sideIncome({ year: 2025, income: 1500, costs: 1300 }).tell, 'yes'); // small profit, still over the limit
  assert.equal(E.sideIncome({ year: 2027, income: 3000 }).tell, 'no');
  assert.equal(E.sideIncome({ year: 2027, income: 3001 }).tell, 'yes');
});
test('side income: allowance or costs, whichever is bigger, never both', () => {
  const a = E.sideIncome({ year: 2026, income: 2400, costs: 300, job: 30000 });
  assert.equal(a.usesAllowance, true); close(a.profit, 1400, 1e-9); close(a.total, 280, 1e-6);
  const b = E.sideIncome({ year: 2026, income: 5000, costs: 1800, job: 30000 });
  assert.equal(b.usesAllowance, false); close(b.profit, 3200, 1e-9); close(b.total, 640, 1e-6);
  assert.equal(E.sideIncome({ year: 2027, income: 2400, costs: 300, job: 30000 }).total, 0);
  const l = E.sideIncome({ year: 2026, income: 2000, costs: 2600, job: 30000 });
  assert.equal(l.tell, 'yes'); assert.equal(l.total, 0); close(l.loss, 600, 1e-9);
});
test('side income: tax bands, Personal Allowance, Class 4 and Scotland', () => {
  close(E.sideIncome({ year: 2026, income: 5000, job: 0 }).total, 0, 1e-9); // inside the Personal Allowance
  close(E.sideIncome({ year: 2026, income: 3000, job: 49270 }).tax, 1000 * 0.2 + 1000 * 0.4, 1e-6); // crosses into 40%
  close(E.sideIncome({ year: 2026, income: 3000, job: 105000 }).tax, 2000 * 0.6, 1e-6); // loses allowance too
  const f = E.sideIncome({ year: 2026, income: 21000, job: 0 }); // profit 20,000
  close(f.tax, (20000 - 12570) * 0.2, 1e-6); close(f.ni, (20000 - 12570) * 0.06, 1e-6);
  close(E.sideIncome({ year: 2026, income: 2000, job: 35000, scotland: true }).tax, 210, 1e-6);
  close(E.sideIncome({ year: 2025, income: 2000, job: 28000, scotland: true }).tax, 210, 1e-6); // intermediate from 27,492 in 2025-26
  close(E.sideIncome({ year: 2026, income: 2000, job: 28000, scotland: true }).tax, 200, 1e-6); // still basic rate in 2026-27
});
test('side income: own belongings and connected income', () => {
  assert.equal(E.sideIncome({ type: 'own', income: 4000 }).tell, 'own');
  assert.equal(E.sideIncome({ type: 'own', income: 9000, bigItem: true }).tell, 'gains');
  const c = E.sideIncome({ income: 500, costs: 100, job: 30000, noAllowance: true });
  assert.equal(c.tell, 'yes'); close(c.total, 80, 1e-6);
});

test('Junior ISA: pots, target and limit', () => {
  const r = E.juniorIsa({ age: 0, monthly: 50, target: 20000 });
  assert.equal(r.years, 18); assert.equal(r.paid, 10800);
  // Checked against the annuity formula with a monthly rate of 1.039^(1/12) - 1
  const i = 1.039 ** (1 / 12) - 1; close(r.cash.pot, 50 * ((1 + i) ** 216 - 1) / i, 0.01);
  assert.ok(r.paid < r.low.pot && r.low.pot < r.cash.pot && r.cash.pot < r.mid.pot && r.mid.pot < r.high.pot);
  // Paying in what we say you need gets you to the target
  close(E.juniorIsa({ age: 0, monthly: r.mid.need }).mid.pot, 20000, 0.01);
  close(E.juniorIsa({ age: 7, start: 3000, monthly: E.juniorIsa({ age: 7, start: 3000, target: 10000 }).cash.need }).cash.pot, 10000, 0.01);
  close(r.mid.today, r.mid.pot / 1.02 ** 18, 1e-6);
  assert.equal(E.juniorIsa({ age: 10, start: 50000, target: 10000 }).cash.need, 0);
  assert.equal(E.juniorIsa({ age: 5, monthly: 750 }).over, false); assert.equal(E.juniorIsa({ age: 5, monthly: 751 }).over, true);
  assert.throws(() => E.juniorIsa({ age: 18, monthly: 10 }));
});

test('overnight guess: Ofgem typical home plus what runs at night', () => {
  const none = E.overnightUse(), all = E.overnightUse({ storage: true, water: true, car: true });
  close(none.kwh, 2500); close(none.share, 0.17);
  close(all.kwh, 10140); close(all.night, 3400 + 1700 + 2540 + 425);
  const heat = E.overnightUse({ storage: true }); assert.ok(heat.share > 0.6 && heat.share < 0.7);
});

test('mpg by engine size matches HMRC averages less the real-world gap', () => {
  assert.deepEqual(T.mpgBySize.petrol, [50.7, 42.8, 27.2].map((x) => Math.round(x / 1.237)));
  assert.deepEqual(T.mpgBySize.diesel, [55.7, 49.6, 36.6].map((x) => Math.round(x / 1.181)));
});

test('company car percentages match HMRC EIM24705 for 2026/27', () => {
  const p = (co2, o = {}) => E.companyCarPercent({ co2, ...o });
  assert.equal(E.companyCarPercent({ type: 'e' }), 4);
  assert.deepEqual([130, 129, 70, 69, 40, 39, 30, 29].map((range) => p(40, { type: 'phev', range })), [4, 7, 7, 10, 10, 14, 14, 16]);
  assert.deepEqual([51, 54, 55, 60, 65, 70, 74, 75, 79, 80, 100, 130, 154, 155, 250].map((c) => p(c)), [17, 17, 18, 19, 20, 21, 21, 21, 21, 22, 26, 32, 36, 37, 37]);
  assert.equal(p(130, { type: 'diesel', rde2: false }), 36); assert.equal(p(150, { type: 'diesel', rde2: false }), 37);
});

test('company car tax: electric, and the higher-of rule from HMRC EIM44071 and EIM44060', () => {
  const ev = E.companyCarCost({ salary: 70000, listPrice: 40000, type: 'e', foregoneYear: 6000 });
  close(ev.taxable, 1600); close(ev.carTax, 640); assert.equal(ev.opra, false);
  // cash of 5,000 given up for a car worth less than that in tax terms: taxed on the 5,000
  const lo = E.companyCarCost({ salary: 70000, listPrice: 12000, type: 'petrol', co2: 95, foregoneYear: 5000 });
  close(lo.carValue, 3000); close(lo.taxable, 5000); assert.equal(lo.opra, true);
  // private fuel: 29,200 x percentage
  close(E.companyCarCost({ salary: 60000, listPrice: 40000, type: 'petrol', co2: 160, freeFuel: true }).fuelTax, 29200 * .37 * .4);
  // salary sacrifice at 40% + 2%: 500 a month costs 290
  close(E.companyCarCost({ salary: 80000, listPrice: 40000, type: 'e', sacrificeMonth: 500 }).swapCost, 6000 * .58);
});

test('car allowance: tax, mileage and relief', () => {
  const r = E.carAllowanceCost({ salary: 70000, allowanceMonth: 500, businessMiles: 12000, mileagePence: 25, runningCost: 8000 });
  close(r.allowance, 3480); close(r.approved, 6000); close(r.paid, 3000); close(r.relief, 1200); close(r.total, 8000 - 3480 - 3000 - 1200);
  const over = E.carAllowanceCost({ salary: 70000, businessMiles: 1000, mileagePence: 65 });
  close(over.over, 100); close(over.overTax, 42);
});

test('mileage tax relief: LITRG and gov.uk examples', () => {
  close(E.mileageRelief({ miles: 500, paidPence: 45, ratePct: 20 }).gap, 50); // LITRG: 10p on 500 miles
  close(E.mileageRelief({ miles: 12000, paidPence: 0, ratePct: 20 }).approved, 6000); // gov.uk: 10,000 x 55p + 2,000 x 25p
  close(E.mileageRelief({ miles: 5000, paidPence: 25, ratePct: 40, year: '2025/26' }).relief, 400);
  assert.equal(E.mileageRelief({ miles: 5000, paidPence: 60, ratePct: 20 }).relief, 0);
});

test('April 2027 switch: company car and mileage rules by date (Budget 2026 OOTLAR)', () => {
  assert.equal(E.companyCarRules('2027-04-05').year, '2026/27'); assert.equal(E.companyCarRules('2027-04-06').year, '2027/28');
  const rules = E.companyCarRules('2027-04-06'), p = (co2, o = {}) => E.companyCarPercent({ co2, rules, ...o });
  assert.equal(E.companyCarPercent({ type: 'e', rules }), 5); assert.equal(rules.zero, rules.electricNext['2027/28']);
  assert.deepEqual([130, 70, 40, 30, 29].map((range) => p(40, { type: 'phev', range })), [5, 8, 11, 15, 17]);
  assert.deepEqual([51, 54, 55, 60, 65, 70, 74, 75, 80, 100, 130, 154, 155].map((c) => p(c)), [18, 18, 19, 20, 21, 21, 21, 21, 22, 26, 32, 36, 37]);
  close(E.companyCarCost({ rules, salary: 60000, listPrice: 40000, type: 'petrol', co2: 160, freeFuel: true }).fuelTax, 30200 * .37 * .4);
  close(E.carAllowanceCost({ rules, salary: 70000, businessMiles: 12000, mileagePence: 0 }).approved, 6200);
  close(E.mileageRelief({ miles: 12000, paidPence: 0, ratePct: 20, year: '2027/28' }).approved, 6200);
  assert.deepEqual(E.mileageYears('2027-04-05').map((y) => y.year), ['2026/27', '2025/26', '2024/25', '2023/24', '2022/23']);
  assert.deepEqual(E.mileageYears('2027-04-06').map((y) => y.year), ['2027/28', '2026/27', '2025/26', '2024/25', '2023/24']);
});

test('electric car salary sacrifice: cost a month as the percentage rises, and the minimum wage floor', () => {
  const r = E.evSacrifice({ salary: 60000, sacrificeMonth: 550, listPrice: 40000 });
  assert.deepEqual(r.rows.map((y) => [y.year, y.pct]), [['2026/27', 4], ['2027/28', 5], ['2028/29', 7], ['2029/30', 9]]);
  close(r.month, (6600 * .58 + 640) / 12); close(r.rows[3].month, (6600 * .58 + 1440) / 12);
  close(E.evSacrifice({ salary: 45000, sacrificeMonth: 550, listPrice: 40000 }).month, (6600 * .72 + 320) / 12);
  const next = E.evSacrifice({ salary: 60000, sacrificeMonth: 550, listPrice: 40000, rules: E.companyCarRules('2027-04-06') });
  assert.deepEqual(next.rows.map((y) => y.pct), [5, 7, 9, 10]);
  assert.equal(E.livingWage('2027-03-31'), 12.71); assert.equal(E.livingWage('2027-04-01'), 13.21);
  close(E.sacrificeFloor({ sacrificeMonth: 550, rate: 12.71 }), 12.71 * 37.5 * 52 + 6600);
});

test('property tax steps always add up to the total, in every nation', () => {
  const s = E.propertyTaxSteps(E.propertyTax({ price: 926000 }));
  assert.deepEqual(s.map((x) => x.tax), [0, 2500, 33750, 100]);
  for (const nation of ['eng', 'sco', 'wal']) for (const additional of [false, true]) for (const nonResident of [false, true]) for (const firstTime of [false, true]) for (const price of [35000, 126333, 300000, 333333, 499999, 925001, 1234567, 2000001]) {
    const t = E.propertyTax({ nation, price, additional, nonResident, firstTime: firstTime && !additional }), x = E.propertyTaxSteps(t);
    assert.equal(x.reduce((a, r) => a + r.tax, 0), t.tax);
    assert.equal(x.filter((r) => !r.whole).reduce((a, r) => a + r.part, 0), price);
  }
});

test('heat pump payback: worn-out boiler and working boiler', () => {
  const b = E.heatPumpPayback({ install: 12800, grant: 7500, newBoiler: 3700, saving: 200 });
  assert.deepEqual([b.upfront, b.extra, b.works, b.wornOut], [5300, 1600, 26.5, 8]);
  assert.equal(E.heatPumpPayback({ install: 9000, grant: 7500, newBoiler: 3700, saving: 200 }).wornOut, 0);
  assert.equal(E.heatPumpPayback({ install: 12800, grant: 7500, newBoiler: 3700, saving: -5 }).works, null);
});
test('starting price for solar follows the government average for existing homes', () => {
  assert.equal(E.SOLAR.cost, Math.round(E.SOLAR.kwp * 1651 / 100) * 100);
});
