/*
 * HowMuchActually calculation engine.
 * Pure functions only: no DOM, no rounding until display.
 * Works in the browser (window.HMA) and in Node (module.exports) for tests.
 */
(function (root) {
  'use strict';

  function isValidNumber(n) {
    return typeof n === 'number' && Number.isFinite(n) && n >= 0;
  }

  function assertInputs(obj) {
    for (const [k, v] of Object.entries(obj)) {
      if (!isValidNumber(v)) throw new RangeError(`${k} must be a finite number of zero or more`);
    }
  }

  // Pence per kWh (what people type) to pounds per kWh (what we calculate with)
  const penceToPounds = (p) => p / 100;

  // Appliance running cost: kW x hours x duty cycle x £/kWh
  function applianceCost({ watts, hours, duty = 1, pencePerKwh }) {
    assertInputs({ watts, hours, duty, pencePerKwh });
    const kwh = (watts / 1000) * hours * duty;
    return { kwh, pounds: kwh * penceToPounds(pencePerKwh) };
  }

  // Annualised bill = consumption x unit rate + days x standing charge
  function annualFuelCost({ kwh, unitPence, standingPencePerDay, days = 365 }) {
    assertInputs({ kwh, unitPence, standingPencePerDay, days });
    const usage = kwh * penceToPounds(unitPence);
    const standing = days * penceToPounds(standingPencePerDay);
    return { usage, standing, total: usage + standing };
  }

  function billChange({ elecKwh, gasKwh, hasGas, from, to }) {
    const calc = (t) => {
      const e = annualFuelCost({ kwh: elecKwh, unitPence: t.electricity.unit, standingPencePerDay: t.electricity.standing });
      const g = hasGas
        ? annualFuelCost({ kwh: gasKwh, unitPence: t.gas.unit, standingPencePerDay: t.gas.standing })
        : { usage: 0, standing: 0, total: 0 };
      return { electricity: e, gas: g, total: e.total + g.total };
    };
    const before = calc(from);
    const after = calc(to);
    const diff = after.total - before.total;
    return { before, after, diff, pct: before.total > 0 ? diff / before.total : 0 };
  }

  // Cooking energy per use: preheat at full power, then cycling at duty for the cook
  function cookingEnergyKwh({ kw, preheatMins, cookMins, duty }) {
    assertInputs({ kw, preheatMins, cookMins, duty });
    return kw * (preheatMins / 60 + (cookMins / 60) * duty);
  }


  // ---------- Heat pumps ----------
  const HEAT_PUMP = {
    // Gas a year, in hundreds of kWh, by home, bedrooms (1 to 5 or more) and age: before 1919, 1919-1944, 1945-1982, 1983-1999, 2000 on, any age.
    // DESNZ, NEED consumption tables 2026 (gas year 2024, England and Wales): each region's median, averaged by the number of homes. Groups with under 300 homes use the "any age" figure.
    homes: {
      det: [[107, 99, 129, 99, 61, 99], [144, 154, 138, 97, 81, 131], [173, 170, 135, 111, 89, 129], [217, 216, 159, 138, 116, 145], [277, 257, 202, 190, 168, 204]],
      semi: [[91, 101, 75, 54, 49, 69], [114, 103, 91, 71, 58, 88], [138, 122, 106, 87, 72, 109], [185, 159, 129, 117, 99, 143], [234, 186, 145, 153, 150, 200]],
      end: [[81, 78, 62, 54, 49, 63], [105, 96, 86, 70, 59, 85], [129, 114, 98, 88, 79, 103], [165, 143, 120, 120, 108, 132], [208, 174, 143, 147, 148, 186]],
      mid: [[69, 71, 56, 51, 47, 60], [87, 84, 78, 63, 56, 80], [110, 101, 89, 84, 79, 97], [145, 123, 109, 118, 105, 128], [185, 156, 128, 141, 143, 177]],
      bung: [[83, 77, 68, 64, 55, 69], [117, 118, 97, 83, 71, 97], [149, 138, 121, 117, 106, 123], [185, 168, 152, 162, 154, 157], [182, 190, 176, 205, 182, 182]],
      flat: [[61, 57, 48, 44, 38, 49], [81, 78, 67, 58, 51, 65], [102, 92, 83, 85, 78, 88], [130, 104, 98, 113, 107, 113], [151, 135, 135, 135, 135, 135]]
    },
    // Our estimate, based on NEED: cavity wall insulation cuts gas use by a typical 12%, solid wall 17%, loft 3%
    insulation: { good: 0.9, avg: 1, poor: 1.1 },
    boiler: 85, scop: 2.8, goodScop: 3.5,
    tariffCut: 0.15,                           // our assumption: how much less a heat pump tariff costs for each unit, on average. Octopus customers on one saved £151 a year more than on its standard tariff in 2026
    cost: 12800, newBoiler: 3700,              // DESNZ median, July to September 2026; Energy Saving Trust average
    oilPpl: 90, oilKwh: 10.35, lpgPpl: 95, lpgKwh: 7.1, // pence and kWh a litre
    extraUntil: '2027-03-31'                   // the extra £1,500 for oil and LPG homes: "until March 2027"
  };
  function homeGasUse({ type = 'semi', beds = 3, age = 5, insulation = 'avg' } = {}) {
    const row = HEAT_PUMP.homes[type] && HEAT_PUMP.homes[type][Math.min(5, beds) - 1], f = HEAT_PUMP.insulation[insulation];
    if (!row || !row[age] || !f) throw new RangeError('unknown home');
    return Math.round(row[age] * f) * 100;
  }
  // Grant for an air source heat pump. England and Wales: Boiler Upgrade Scheme. Scotland: Home Energy Scotland, up to £7,500. Northern Ireland: none.
  function heatPumpGrant({ nation = 'ew', fuel = 'gas', date = new Date() } = {}) {
    if (nation === 'ni') return 0;
    const offGas = fuel === 'oil' || fuel === 'lpg';
    return nation === 'ew' && offGas && date <= new Date(HEAT_PUMP.extraUntil + 'T23:59:59') ? 9000 : 7500;
  }
  // fuelKwh goes into the boiler or heaters; effPct is how much becomes heat; standing is a yearly charge in pounds you'd stop paying
  function heatPumpPlan({ fuelKwh, effPct = HEAT_PUMP.boiler, scop = HEAT_PUMP.scop, elecPence, fuelPence, standing = 0 }) {
    assertInputs({ fuelKwh, effPct, scop, elecPence, fuelPence, standing });
    if (scop === 0) throw new RangeError('efficiency must be above zero');
    const heat = fuelKwh * effPct / 100, kwh = heat / scop, now = fuelKwh * fuelPence / 100 + standing, hp = kwh * elecPence / 100;
    return { heat, kwh, now, hp, saving: now - hp, needScop: now > 0 ? heat * elecPence / 100 / now : null, maxPence: kwh > 0 ? now / kwh * 100 : null };
  }

  // What a heat pump costs up front, and how long it takes to pay back, if the boiler is worn out anyway and if it still works
  function heatPumpPayback({ install, grant, newBoiler, saving }) {
    assertInputs({ install, grant, newBoiler });
    const upfront = Math.max(0, install - grant), extra = Math.max(0, upfront - newBoiler);
    return { upfront, extra, works: paybackYears({ upfront, annualSaving: saving }), wornOut: paybackYears({ upfront: extra, annualSaving: saving }) };
  }

  // Cost of one useful kWh of heat: fuel price divided by efficiency (boiler ~0.85, resistive 1.0, heat pump COP ~3)
  function heatCostPence({ pencePerKwh, efficiency }) {
    assertInputs({ pencePerKwh, efficiency });
    if (efficiency === 0) throw new RangeError('efficiency must be above zero');
    return pencePerKwh / efficiency;
  }

  // Fixed vs variable over a term. Variable: first `capMonths` at the known cap, the rest at known cap x (1 + change).
  // Usage spread evenly across months (stated on the page). Returns totals and the break-even change.
  function fixedVsVariable({ elecKwh, gasKwh, hasGas, fixed, cap, termMonths = 12, capMonths = 3, change = 0, exitFee = 0 }) {
    assertInputs({ elecKwh, gasKwh, termMonths, capMonths, exitFee });
    const fuels = hasGas ? ['electricity', 'gas'] : ['electricity'];
    const kwh = { electricity: elecKwh, gas: gasKwh };
    const share = (m) => m / 12;
    const days = (m) => 365 * m / 12;
    let F = 0, A = 0, B = 0;
    const known = Math.min(capMonths, termMonths), rest = termMonths - known;
    for (const f of fuels) {
      F += kwh[f] * share(termMonths) * fixed[f].unit / 100 + days(termMonths) * fixed[f].standing / 100;
      A += kwh[f] * share(known) * cap[f].unit / 100 + days(known) * cap[f].standing / 100;
      const restBase = kwh[f] * share(rest) * cap[f].unit / 100 + days(rest) * cap[f].standing / 100;
      A += restBase; B += restBase;
    }
    const variable = A + B * change;
    const breakEven = B > 0 ? (F - A) / B : null;
    return { fixed: F, variable, breakEven, diff: variable - F };
  }


  // Energy to heat water: litres x 4.186 kJ/kg.K x temperature rise / 3600 = kWh
  function hotWaterKwh({ litres, riseC }) {
    assertInputs({ litres, riseC });
    return litres * 4.186 * riseC / 3600;
  }

  // Flow of an electric shower from its power and the temperature rise (litres per minute)
  function electricShowerFlow({ kw, riseC }) {
    assertInputs({ kw, riseC });
    return riseC > 0 ? kw * 60 / (4.186 * riseC) : 0;
  }

  // One shower. type: 'e' electric shower, 'g' mixer on a gas boiler, 'i' mixer on an immersion heater. water is £ per m³ (0 without a meter).
  function showerCost({ type = 'e', mins, kw = 9.5, flow = 9, riseC = 30, effPct = 85, elecPence, gasPence, water = 0 }) {
    assertInputs({ mins, riseC, water });
    const litres = (type === 'e' ? electricShowerFlow({ kw, riseC }) : flow) * mins;
    const kwh = type === 'e' ? kw * mins / 60 : hotWaterKwh({ litres, riseC }) / (type === 'g' ? effPct / 100 : 1);
    const energy = kwh * (type === 'g' ? gasPence : elecPence) / 100, waterCost = litres / 1000 * water;
    return { litres, kwh, energy, water: waterCost, total: energy + waterCost };
  }

  // Simple payback in years; null if it never pays back
  function paybackYears({ upfront, annualSaving }) {
    if (!isValidNumber(upfront) || !Number.isFinite(annualSaving)) throw new RangeError('bad payback inputs');
    return annualSaving > 0 ? upfront / annualSaving : null;
  }

  // Economy 7 vs single rate. Returns annual costs and the night share where they break even.
  // Rough overnight use for a home without a bill to hand, in kWh a year.
  // everyday: Ofgem's typical home (May 2026). everydayNight: Elexon's standard household pattern, midnight to 7am.
  // water: Energy Saving Trust field trial, 4.67 kWh a day. storage: heat for a small home, from Ofgem's low gas figure at 85% boiler efficiency, less hot water.
  // car: 8,000 miles at 3.5 miles a kWh, with 10% lost while charging (our electric car calculator's figures).
  const OVERNIGHT = { everyday: 2500, everydayNight: 0.17, water: 1700, storage: 3400, car: 2540 };
  function overnightUse({ storage = false, water = false, car = false } = {}) {
    const O = OVERNIGHT, moved = (storage ? O.storage : 0) + (water ? O.water : 0) + (car ? O.car : 0);
    const kwh = O.everyday + moved;
    return { kwh, night: moved + O.everyday * O.everydayNight, share: (moved + O.everyday * O.everydayNight) / kwh };
  }

  function economy7({ kwh, nightShare, single, singleStanding, day, night, e7Standing }) {
    assertInputs({ kwh, nightShare, single, singleStanding, day, night, e7Standing });
    const s = (kwh * single + 365 * singleStanding) / 100;
    const e = (kwh * (nightShare * night + (1 - nightShare) * day) + 365 * e7Standing) / 100;
    // solve kwh*(day - x*(day-night)) + 365*e7S = kwh*single + 365*singleS
    const breakEven = day > night && kwh > 0 ? (kwh * (day - single) + 365 * (e7Standing - singleStanding)) / (kwh * (day - night)) : null;
    return { single: s, e7: e, breakEven };
  }

  // ---------- Solar panels and batteries ----------
  // Share of the power you use yourself: our own formula, fitted to the tables in MCS guidance MGD 003 issue 2.0 (2022), by who is home on weekdays,
  // yearly use, yearly generation and usable battery size. Typically within 1 percentage point of the tables, within 4 for ordinary homes
  // (1,500-5,000 kWh used, 2,000-6,000 kWh generated, battery up to 10 kWh usable). The tables stop at 6,000 kWh of each, so beyond that it is an extrapolation.
  const SOLAR = {
    fit: { // [direct ceiling, direct rate, direct power, use power, battery ceiling, battery rate, battery power, days used, sharpness]
      home: [0.5473, 0.754, 0.8069, 0.4248, 0.8743, 1.9121, 1.3097, 1.2871, 1.2883],
      half: [0.3989, 0.9207, 0.8703, 0.3043, 0.8788, 1.8505, 1.2969, 1.2703, 1.3411],
      out: [0.3062, 0.8636, 0.8846, -0.089, 0.8874, 1.7821, 1.295, 1.1857, 1.3895]
    },
    maxShare: 0.95,      // MCS: never more than 95% of what you generate
    usable: 0.9,         // MCS: usable share of a battery's stated size when the datasheet doesn't say
    roundTrip: 0.9,      // our assumption: 10% lost putting power in and out of a battery
    // A solar and battery tariff (Octopus Flux, November 2026, London: import 16.17p, 26.78p and 37.38p, export 11.11p by day and 30.31p from 4pm to 7pm).
    // Import prices are 40% either side of the daytime price, so they follow whatever you pay for electricity now.
    smart: { night: 0.6, peak: 1.4, dayExport: 11.11, peakExport: 30 },
    peakUse: 0.2,        // our assumption: share of a home's electricity used from 4pm to 7pm
    batteryLife: [10, 12], panelLife: 25, inverterLife: 12, // Energy Saving Trust
    kwp: 4.5, cost: 7400, batteryKwh: 5, batteryCost: 4600,  // panels: DESNZ 2025/26 average for existing homes, 4 to 10kW, £1,651 a kW, to the nearest £100. Battery: Energy Saving Trust
    panelWatts: 450,     // our assumption for one panel, so 10 panels make a 4.5kWp system
    // kWh a year for each kWp facing due south at 35 degrees with no shade: SAP 10.2 (kWp x sun on the panels x 0.8), rounded.
    // The keys are the values in the page's region menu, kept as they were so that older shared links still work.
    south: { 950: 950, 850: 900, 800: 860, 750: 830 },
    // Output against a south-facing roof at 35 degrees, worked out from SAP 10.2 Appendix U (Midlands). Flat means panels tilted 10 degrees to the south.
    facing: { s: 1, se: 0.95, e: 0.83, flat: 0.94, ne: 0.69, n: 0.64 },
    // SAP 10.2 Table M1: shade by how much of the southern sky is blocked (under 10%, 10 to 25%, 25 to 60%, 60 to 80%)
    shade: { none: 1, some: 0.8, lot: 0.5, heavy: 0.35 },
    perExtraKwh: [445, 185]                                  // each kWh from 5 to 10, then above 10: gaps between the size bands in DESNZ 2025/26 median prices
  };
  function solarSelfUse({ genKwh, useKwh, home = 'half', batteryKwh = 0 }) {
    assertInputs({ genKwh, useKwh, batteryKwh });
    if (!genKwh || !useKwh) return 0;
    const [a, b, q, e, c, d, h, w, z] = SOLAR.fit[home];
    const r = genKwh / useKwh;
    const direct = a * (1 - Math.exp(-b * r ** q)) * (useKwh / 3000) ** e;
    const room = Math.max(0, c * (1 - Math.exp(-d * r ** h)) - direct);
    const cycles = batteryKwh * SOLAR.usable * w * 365 / useKwh;
    const stored = room > 0 && cycles > 0 ? room * (1 - Math.exp(-((cycles / room) ** z))) : 0;
    return Math.min((direct + stored) * useKwh, genKwh * SOLAR.maxShare, useKwh);
  }
  // Power each kWp makes in a year on this roof, to the nearest 5 kWh
  function solarYield({ region = 850, facing = 'se', shade = 'none' } = {}) {
    const y = SOLAR.south[region] * SOLAR.facing[facing] * SOLAR.shade[shade];
    if (!(y > 0)) throw new RangeError('unknown region, roof direction or shade');
    return Math.round(y / 5) * 5;
  }
  // Typical fitted price of a battery by size
  function batteryPrice(kwh) {
    assertInputs({ kwh });
    const [mid, big] = SOLAR.perExtraKwh, s = SOLAR.batteryKwh;
    return Math.round((kwh <= s ? SOLAR.batteryCost - (s - kwh) * mid : SOLAR.batteryCost + (Math.min(kwh, 10) - s) * mid + Math.max(0, kwh - 10) * big) / 50) * 50;
  }
  // Yearly value with and without a battery, on a flat tariff and on a solar and battery one. Everything is per year, before the kit wears.
  function solarPlan({ kwp, yieldPerKwp, useKwh, home = 'half', importPence, exportPence, batteryKwh = 0, peakExportPence = SOLAR.smart.peakExport }) {
    assertInputs({ kwp, yieldPerKwp, useKwh, importPence, exportPence, batteryKwh });
    const gen = kwp * yieldPerKwp;
    const value = (self, sold) => ({ self, sold, saving: self * importPence / 100, income: sold * exportPence / 100, total: (self * importPence + sold * exportPence) / 100 });
    const direct = solarSelfUse({ genKwh: gen, useKwh, home });
    const panels = value(direct, gen - direct);
    const self = solarSelfUse({ genKwh: gen, useKwh, home, batteryKwh });
    const stored = self - direct;
    const battery = value(self, Math.max(0, gen - direct - stored / SOLAR.roundTrip));
    const extra = battery.total - panels.total;
    // Solar and battery tariff: fill up from spare solar, then overnight, and empty from 4pm to 7pm. That covers the home first and sells the rest.
    // Compared with the same panels, no battery and a flat tariff. Not counted: panels' own sales between 4pm and 7pm at the higher price.
    const t = SOLAR.smart, need = useKwh - direct, through = need > 0 || gen > 0 ? batteryKwh * SOLAR.usable * 365 : 0;
    const evening = Math.min(need, useKwh * SOLAR.peakUse), covered = Math.min(evening, through), sun = Math.min(stored, through);
    const smartBuy = ((need - evening) + (evening - covered) * t.peak + (through - sun) / SOLAR.roundTrip * t.night) * importPence;
    const smartSell = (gen - direct - sun / SOLAR.roundTrip) * t.dayExport + (through - covered) * peakExportPence;
    const smartExtra = through ? (need * importPence - smartBuy + smartSell) / 100 - panels.income : 0;
    return { gen, panels, battery, extra, smartExtra };
  }

  // Car running costs: petrol or diesel vs electric, energy only (no tax, insurance, servicing or depreciation)
  const LITRES_PER_GALLON = 4.54609; // UK gallon
  function carRunningCost({ miles, mpg, pencePerLitre, milesPerKwh, homeShare, publicShare, rapidShare, homePence, publicPence, rapidPence, chargeLoss = 0.1 }) {
    assertInputs({ miles, mpg, pencePerLitre, milesPerKwh, homeShare, publicShare, rapidShare, homePence, publicPence, rapidPence, chargeLoss });
    if (mpg === 0 || milesPerKwh === 0) throw new RangeError('efficiency must be above zero');
    const shareTotal = homeShare + publicShare + rapidShare;
    if (Math.abs(shareTotal - 1) > 1e-6) throw new RangeError('charging shares must add up to 100%');
    const litres = miles / mpg * LITRES_PER_GALLON;
    const fuel = litres * pencePerLitre / 100;
    const kwhAtWheels = miles / milesPerKwh;
    const homeKwh = kwhAtWheels * homeShare * (1 + chargeLoss); // home charging losses paid at the meter
    const pubKwh = kwhAtWheels * publicShare, rapKwh = kwhAtWheels * rapidShare; // public kWh are metered at the charger
    const ev = (homeKwh * homePence + pubKwh * publicPence + rapKwh * rapidPence) / 100;
    return { fuel, ev, litres, kwh: homeKwh + pubKwh + rapKwh, saving: fuel - ev, fuelPerMile: miles ? fuel / miles : 0, evPerMile: miles ? ev / miles : 0 };
  }

  // Subscriptions: normalise to monthly and yearly; 'unused' and 'rarely' rows flagged as candidates to cancel
  const PER_YEAR = { week: 52, month: 12, quarter: 4, year: 1 };
  function subscriptionTotals(items) {
    let month = 0, cancel = 0;
    const rows = items.filter((x) => isValidNumber(x.price) && PER_YEAR[x.every]).map((x) => {
      const yearly = x.price * PER_YEAR[x.every];
      month += yearly / 12;
      if (x.use === 'no' || x.use === 'rarely') cancel += yearly;
      return { ...x, yearly };
    }).sort((a, b) => b.yearly - a.yearly);
    return { rows, month, year: month * 12, cancelYear: cancel };
  }

  // ---------- Contracts: monthly price with fixed £ rises (Ofcom: rises must be set out in pounds and pence) ----------
  // Sums `months` monthly payments. The price rises by `rise` after `monthsToRise` months, then every 12 months.
  function contractCost({ monthly, months, rise = 0, monthsToRise = 12, upfront = 0 }) {
    assertInputs({ monthly, months, rise, monthsToRise, upfront });
    let total = upfront, price = monthly;
    const n = Math.round(months);
    for (let i = 0; i < n; i++) {
      if (rise && i >= monthsToRise && (i - monthsToRise) % 12 === 0) price += rise;
      total += price;
    }
    return { total, endPrice: price };
  }

  // ---------- Take-home pay, 2026/27. Sources: gov.uk rates and thresholds for employers 2026 to 2027; gov.uk Income Tax in Scotland ----------
  const TAX = {
    year: '2026 to 2027',
    personalAllowance: 12570, taperFrom: 100000,
    // limits are on taxable income (after the Personal Allowance)
    ruk: [[37700, 0.20], [125140, 0.40], [Infinity, 0.45]],
    scot: [[3967, 0.19], [16956, 0.20], [31092, 0.21], [62430, 0.42], [125140, 0.45], [Infinity, 0.48]],
    ni: { pt: 12570, uel: 50270, main: 0.08, upper: 0.02 },
    loans: { plan1: [26900, 0.09], plan2: [29385, 0.09], plan4: [33795, 0.09], plan5: [25000, 0.09], pg: [21000, 0.06] }
  };
  function bandTax(taxable, bands) {
    let tax = 0, lower = 0;
    for (const [limit, rate] of bands) { if (taxable <= lower) break; tax += (Math.min(taxable, limit) - lower) * rate; lower = limit; }
    return tax;
  }
  // gross: yearly salary. pensionPct: employee pension as % of salary, taken before tax (net pay or salary sacrifice).
  // sacrifice: if true the pension also comes off before National Insurance. loans: array of plan keys.
  function takeHome({ gross, scotland = false, pensionPct = 0, sacrifice = false, loans = [] }) {
    assertInputs({ gross, pensionPct });
    const pension = gross * pensionPct / 100;
    const taxablePay = Math.max(0, gross - pension);
    const allowance = Math.max(0, TAX.personalAllowance - Math.max(0, taxablePay - TAX.taperFrom) / 2);
    const taxable = Math.max(0, taxablePay - allowance);
    const tax = bandTax(taxable, scotland ? TAX.scot : TAX.ruk);
    const niPay = sacrifice ? taxablePay : gross;
    const ni = Math.max(0, Math.min(niPay, TAX.ni.uel) - TAX.ni.pt) * TAX.ni.main + Math.max(0, niPay - TAX.ni.uel) * TAX.ni.upper;
    const loanPay = sacrifice ? taxablePay : gross;
    const loan = loans.reduce((sum, k) => { const l = TAX.loans[k]; return l ? sum + Math.max(0, loanPay - l[0]) * l[1] : sum; }, 0);
    const net = gross - pension - tax - ni - loan;
    return { gross, pension, allowance, tax, ni, loan, net };
  }
  function payRise(before, after, opts) {
    const a = takeHome({ ...opts, gross: before }), b = takeHome({ ...opts, gross: after });
    const extraGross = after - before, extraNet = b.net - a.net;
    return { a, b, extraGross, extraNet, keep: extraGross > 0 ? extraNet / extraGross : 0, extraPension: b.pension - a.pension };
  }

  // ---------- New job or stay? Take-home after tax, NI, pension, student loan and commuting, plus time spent travelling ----------
  // Working weeks: 52 less the 5.6 weeks' statutory holiday = 46.4 (gov.uk holiday pay guidance).
  const WORK_WEEKS = 46.4;
  // job: gross, pensionPct (yours), employerPct, sacrifice, hoursWeek, officeDays (days a week travelling in),
  // careMonth (childcare the job needs, a month), milesEachWay, pencePerMile (driving), travelMonth (tickets, parking and other travel a month), minsEachWay
  function jobCosts(job, { scotland = false, loans = [], weeks = WORK_WEEKS } = {}) {
    const { gross, pensionPct = 0, employerPct = 0, sacrifice = false, hoursWeek = 0, officeDays = 0, milesEachWay = 0, pencePerMile = 0, travelMonth = 0, minsEachWay = 0, careMonth = 0 } = job;
    assertInputs({ gross, pensionPct, employerPct, hoursWeek, officeDays, milesEachWay, pencePerMile, travelMonth, minsEachWay, careMonth });
    const th = takeHome({ gross, scotland, pensionPct, sacrifice, loans });
    const days = Math.min(officeDays, 7) * weeks;
    const driving = days * 2 * milesEachWay * pencePerMile / 100;
    const commute = driving + travelMonth * 12;
    const commuteHours = days * 2 * minsEachWay / 60;
    const workHours = hoursWeek * weeks;
    const care = careMonth * 12, net = th.net - commute - care;
    const hours = workHours + commuteHours;
    return { th, days, driving, commute, care, net, employer: gross * employerPct / 100, commuteHours, workHours, hours, hourly: hours > 0 ? net / hours : 0 };
  }
  function jobCompare(current, offer, opts = {}) {
    const a = jobCosts(current, opts), b = jobCosts(offer, opts);
    return { a, b, net: b.net - a.net, pension: (b.th.pension + b.employer) - (a.th.pension + a.employer), commuteHours: b.commuteHours - a.commuteHours, hourly: b.hourly - a.hourly, weeks: opts.weeks || WORK_WEEKS };
  }

  // ---------- Nursery costs after free hours and Tax-Free Childcare (England) ----------
  // Sources (checked 27 Dec 2026): gov.uk Free Childcare for Working Parents, check if you're eligible (30 hours a week for 38 weeks,
  // 9 months to 4 years; minimum earnings £2,643.68 over 3 months for 21 and over; neither parent over £100,000 adjusted net income);
  // gov.uk 15 hours free childcare for 3 and 4-year-olds (570 hours a year); gov.uk Tax-Free Childcare (£2 for every £8, up to £2,000 a
  // year per child, £4,000 if disabled). UPDATE EACH APRIL with the new National Living Wage.
  const CHILDCARE = {
    year: TAX.year, nlw: 12.71,
    workingHours: 1140, universalHours: 570, termWeeks: 38,
    minEarnYear: 10574.72, // £2,643.68 every 3 months = 16 hours a week at the National Living Wage
    aniLimit: 100000, tfcShare: 0.2, tfcCap: 2000, tfcCapDisabled: 4000
  };
  // age: 'baby' (under 9 months), 'toddler' (9 months to 2), 'preschool' (3 or 4, before reception)
  // parents: [{ gross, pensionPct, sacrifice }] (one or two). dayRate: nursery price a day. hoursDay: hours in a nursery day.
  // daysWeek, weeks: days a week and weeks a year at nursery. extrasWeek: meals, nappies and other charges a week.
  // stretched: free hours spread over the weeks attended (true) or term time only (false).
  // worker: index of the parent whose take-home pay we set the cost against.
  function nurseryCost({ age, daysWeek, hoursDay, dayRate, weeks, extrasWeek = 0, stretched = true, disabled = false, parents, worker = 0 }) {
    assertInputs({ daysWeek, hoursDay, dayRate, weeks, extrasWeek });
    parents.forEach((p) => assertInputs({ gross: p.gross, pensionPct: p.pensionPct || 0 }));
    const C = CHILDCARE;
    const people = parents.map((p) => {
      const th = takeHome({ gross: p.gross, pensionPct: p.pensionPct || 0, sacrifice: !!p.sacrifice });
      const ani = Math.max(0, p.gross - th.pension); // pension paid before tax lowers adjusted net income
      return { ...p, th, ani, earnsEnough: p.gross >= C.minEarnYear, overLimit: ani > C.aniLimit };
    });
    const allEarn = people.every((p) => p.earnsEnough);
    const anyOver = people.some((p) => p.overLimit);
    const working = allEarn && !anyOver; // the test for both the 30 hours and Tax-Free Childcare
    const hoursWeek = daysWeek * hoursDay;
    const hoursYear = hoursWeek * weeks;
    const fee = dayRate * daysWeek * weeks;
    const extras = extrasWeek * weeks;
    const hourly = hoursDay > 0 ? dayRate / hoursDay : 0;
    const entitled = (w) => age === 'preschool' ? (w ? C.workingHours : C.universalHours) : age === 'toddler' ? (w ? C.workingHours : 0) : 0;
    const usedHours = (allowance) => {
      if (!allowance || !weeks) return 0;
      const termWeekly = allowance / C.termWeeks; // 30 or 15 a week in term time
      if (!stretched) return Math.min(hoursWeek, termWeekly) * Math.min(weeks, C.termWeeks);
      const perWeek = weeks >= C.termWeeks ? allowance / weeks : termWeekly;
      return Math.min(hoursWeek, perWeek) * weeks;
    };
    const cap = disabled ? C.tfcCapDisabled : C.tfcCap;
    const cost = (w) => {
      const freeHours = usedHours(entitled(w));
      const freeValue = Math.min(fee, freeHours * hourly);
      const payable = fee - freeValue + extras;
      const tfc = w ? Math.min(payable * C.tfcShare, cap) : 0;
      return { freeHours, freeValue, payable, tfc, net: payable - tfc };
    };
    const now = cost(working);
    // What a parent over the £100,000 limit is missing, and the pension that would bring them back under it
    const ifEligible = allEarn ? cost(true) : now;
    const lost = anyOver && allEarn ? now.net - ifEligible.net : 0;
    const pensionToFix = people.filter((p) => p.overLimit).map((p) => Math.ceil(p.ani - C.aniLimit));
    const w = people[Math.min(worker, people.length - 1)];
    const left = w.th.net - now.net;
    return { ...now, fee, extras, hoursYear, hoursWeek, hourly, working, allEarn, anyOver, people, entitledHours: entitled(working), lost, pensionToFix, worker: w, left, month: now.net / 12, leftMonth: left / 12 };
  }

  // ---------- Is a membership worth it? Cost per visit against paying each time ----------
  // monthly fee, joinFee (one-off, counted in the first year), visitsMonth, payg (price of one visit without membership), termMonths (minimum term)
  function membershipValue({ monthly, joinFee = 0, visitsMonth, payg = 0, termMonths = 0 }) {
    assertInputs({ monthly, joinFee, visitsMonth, payg, termMonths });
    const year = monthly * 12 + joinFee;
    const visitsYear = visitsMonth * 12;
    const perVisit = visitsYear > 0 ? year / visitsYear : Infinity;
    const paygYear = visitsYear * payg;
    const breakEven = payg > 0 ? (monthly + joinFee / 12) / payg : Infinity; // visits a month where both cost the same
    return { year, visitsYear, perVisit, paygYear, saving: paygYear - year, breakEven, lockedIn: monthly * termMonths + joinFee };
  }

  // ---------- Giving up, or cutting down on, a habit ----------
  // items: [{ price (each), now (how many a week), after (how many a week from now on), swap (cost of what you'd have instead, each) }]
  // A year is 52 weeks and a month is a twelfth of a year, so 3, 6 and 12 months always add up.
  function habitSaving(items) {
    const rows = items.map(({ price, now, after = 0, swap = 0 }) => {
      assertInputs({ price, now, after, swap });
      return { spend: price * now * 52, year: (now - after) * (price - swap) * 52 };
    });
    const year = rows.reduce((s, r) => s + r.year, 0), spend = rows.reduce((s, r) => s + r.spend, 0);
    return { rows, spend, year, month: year / 12, quarter: year / 4, half: year / 2 };
  }

  // ---------- Splitting a home's bills between two people ----------
  // mode: 'pay' (in line with take-home pay), 'half', or 'own' (pctA is what the first person pays)
  function splitBills({ netA, netB, total, mode = 'pay', pctA = 50 }) {
    assertInputs({ netA, netB, total, pctA });
    const shareA = mode === 'pay' ? (netA + netB > 0 ? netA / (netA + netB) : 0.5) : mode === 'half' ? 0.5 : Math.min(100, pctA) / 100;
    // Whole pounds, so the two shares always add up to the total
    const a = Math.round(total * shareA), b = Math.round(total) - a;
    return { shareA, a, b, leftA: netA - a, leftB: netB - b };
  }

  // ---------- Estimating a home's yearly use from its size ----------
  // Anchored to Ofgem's 2026 Typical Domestic Consumption Values (from 1 July 2026):
  // low = flat or 1-bed, 1-2 people; medium = 2-3 bed, 2-3 people; high = 4+ bed, 4-5 people.
  const TDCV = { gas: [6000, 9500, 14000], elec: [1600, 2500, 3800], e7: [1900, 3400, 6100] };
  const lerp3 = (vals, level) => {
    const l = Math.max(0, Math.min(2, level));
    return l <= 1 ? vals[0] + (vals[1] - vals[0]) * l : vals[1] + (vals[2] - vals[1]) * (l - 1);
  };
  // type: flat | terraced | semi | detached | bungalow; beds: 1-5 (5 = 5 or more); people: 1-5 (5 = 5 or more)
  function homeEstimate({ type = 'semi', beds = 3, people = 2 }) {
    assertInputs({ beds, people });
    const bedLevel = { 1: 0, 2: 0.5, 3: 1, 4: 1.5, 5: 2 }[Math.min(5, Math.max(1, Math.round(beds)))];
    const pplLevel = { 1: 0, 2: 0.5, 3: 1, 4: 1.5, 5: 2 }[Math.min(5, Math.max(1, Math.round(people)))];
    const typeAdj = { flat: -0.5, terraced: -0.25, semi: 0, bungalow: 0, detached: 0.5 }[type] ?? 0;
    // Heating (gas) follows the building; electricity follows the people more than the rooms
    const gasLevel = bedLevel + typeAdj;
    const elecLevel = pplLevel * 0.6 + bedLevel * 0.4 + typeAdj * 0.3;
    const round = (n) => Math.round(n / 100) * 100;
    return {
      gas: round(lerp3(TDCV.gas, gasLevel)), elec: round(lerp3(TDCV.elec, elecLevel)), e7: round(lerp3(TDCV.e7, elecLevel)),
      gasLevel: Math.max(0, Math.min(2, gasLevel)), elecLevel: Math.max(0, Math.min(2, elecLevel)),
      showersPerWeek: Math.min(5, Math.round(people)) * 7,
      washesPerWeek: [2, 3, 4, 5, 6][Math.min(5, Math.round(people)) - 1],
      dishLoadsPerWeek: [2, 4, 5, 6, 7][Math.min(5, Math.round(people)) - 1]
    };
  }


  // ---------- Property tax when you buy a home ----------
  // Rates checked 6 December 2026. England and Northern Ireland: SDLT (gov.uk), from 1 April 2025.
  // Scotland: LBTT (Revenue Scotland). Wales: LTT (Welsh Revenue Authority), higher rates from 11 December 2024.
  // Bands are [upper limit, rate]; the last band has no limit.
  const PROPERTY_TAX = {
    eng: {
      name: 'Stamp Duty Land Tax', short: 'Stamp Duty',
      main: [[125000, 0], [250000, 0.02], [925000, 0.05], [1500000, 0.10], [Infinity, 0.12]],
      ftb: [[300000, 0], [500000, 0.05]], ftbMax: 500000,
      surcharge: 0.05, nonResident: 0.02
    },
    sco: {
      name: 'Land and Buildings Transaction Tax', short: 'LBTT',
      main: [[145000, 0], [250000, 0.02], [325000, 0.05], [750000, 0.10], [Infinity, 0.12]],
      ftb: [[175000, 0], [250000, 0.02], [325000, 0.05], [750000, 0.10], [Infinity, 0.12]], ftbMax: Infinity,
      surcharge: 0.08 // Additional Dwelling Supplement, on the whole price
    },
    wal: {
      name: 'Land Transaction Tax', short: 'LTT',
      main: [[225000, 0], [400000, 0.06], [750000, 0.075], [1500000, 0.10], [Infinity, 0.12]],
      higher: [[180000, 0.05], [250000, 0.085], [400000, 0.10], [750000, 0.125], [1500000, 0.15], [Infinity, 0.17]]
    }
  };
  function bandSlices(price, bands) {
    let lower = 0; const rows = [];
    for (const [upper, rate] of bands) {
      const part = Math.max(0, Math.min(price, upper) - lower);
      if (part > 0) rows.push({ from: lower, to: Math.min(price, upper), rate, tax: part * rate });
      lower = upper;
      if (price <= upper) break;
    }
    return rows;
  }
  // nation: eng | sco | wal. Surcharges don't apply under £40,000.
  function propertyTax({ nation = 'eng', price, firstTime = false, additional = false, nonResident = false }) {
    assertInputs({ price });
    const R = PROPERTY_TAX[nation];
    const extraApplies = price >= 40000;
    let bands = R.main, ftbUsed = false, extraRate = 0, extraName = '';
    if (nation === 'wal') {
      if (additional && extraApplies) { bands = R.higher; extraName = 'higher rates for additional homes'; }
    } else {
      if (firstTime && !additional && price <= R.ftbMax) { bands = R.ftb; ftbUsed = true; }
      if (additional && extraApplies) { extraRate += R.surcharge; extraName = nation === 'sco' ? 'Additional Dwelling Supplement' : 'higher rates for additional homes'; }
      if (nation === 'eng' && nonResident && extraApplies) extraRate += R.nonResident;
    }
    const rows = bandSlices(price, bands);
    const base = rows.reduce((a, r) => a + r.tax, 0);
    const extra = nation === 'wal' ? 0 : price * extraRate;
    const tax = Math.round(base + extra);
    const standard = Math.round(bandSlices(price, R.main).reduce((a, r) => a + r.tax, 0));
    return { tax, rows, extra, extraRate, extraName, ftbUsed, ftbSaving: ftbUsed ? standard - Math.round(base) : 0, name: R.name, short: R.short, effective: price > 0 ? tax / price : 0 };
  }

  // The same tax as lines to show: one per band, then any extra on the whole price. Whole pounds that add up to the total exactly.
  function propertyTaxSteps(t) {
    const steps = t.rows.map((r) => ({ from: r.from, part: r.to - r.from, rate: r.rate, tax: Math.round(r.tax) }));
    if (t.extra > 0) steps.push({ whole: true, rate: t.extraRate, tax: Math.round(t.extra) });
    const gap = t.tax - steps.reduce((a, s) => a + s.tax, 0);
    if (gap) steps.reduce((a, s) => (s.tax > a.tax ? s : a)).tax += gap;
    return steps;
  }

  // ---------- Mortgage repayments and overpayments ----------
  // Interest worked out monthly at a twelfth of the yearly rate, as most UK lenders do.
  function mortgagePayment(loan, ratePct, years) {
    const n = Math.round(years * 12), r = ratePct / 100 / 12;
    if (n <= 0) return loan;
    return r === 0 ? loan / n : loan * r / (1 - Math.pow(1 + r, -n));
  }
  function mortgage({ loan, ratePct, years, interestOnly = false, monthlyOver = 0, lump = 0 }) {
    assertInputs({ loan, ratePct, years, monthlyOver, lump });
    const n = Math.round(years * 12), r = ratePct / 100 / 12;
    const payment = interestOnly ? loan * r : mortgagePayment(loan, ratePct, years);
    const run = (over, oneOff) => {
      let bal = Math.max(0, loan - oneOff), interest = 0, paid = oneOff, months = 0;
      for (let i = 0; i < n && bal > 0.005; i++) {
        const int = bal * r;
        let pay = interestOnly ? int + over : payment + over;
        if (pay > bal + int) pay = bal + int;
        bal = bal + int - pay; interest += int; paid += pay; months = i + 1;
      }
      if (bal <= 0.005) bal = 0;
      return { interest, paid, months: bal === 0 ? months : n, left: bal };
    };
    const plain = run(0, 0);
    const over = run(monthlyOver, Math.min(lump, loan));
    return { payment, plain, over, interestSaved: plain.interest - over.interest, monthsSaved: plain.months - over.months, hasOver: monthlyOver > 0 || lump > 0 };
  }

  // ---------- Lease, PCP or buy ----------
  // Every option is costed over the same stretch of time. Running costs (insurance, fuel, tax, servicing) are left out
  // because they're broadly the same whichever way you pay.
  function loanInterest(amount, aprPct, months) {
    if (amount <= 0 || months <= 0) return 0;
    const r = Math.pow(1 + aprPct / 100, 1 / 12) - 1;
    const pay = r === 0 ? amount / months : amount * r / (1 - Math.pow(1 + r, -months));
    return pay * months - amount;
  }
  // Interest your money would have earned in savings: on what you pay upfront, and on each monthly payment from the day you make it
  function savingsForgone({ upfront = 0, monthly = 0, payments = 0, pct = 0, months }) {
    const g = Math.pow(1 + pct / 100, 1 / 12);
    let lost = upfront * (Math.pow(g, months) - 1);
    for (let k = 1; k <= Math.min(payments, months); k++) lost += monthly * (Math.pow(g, months - k) - 1);
    return lost;
  }
  // What a PCP quote really charges: everything you'd pay to own the car, less its cash price, and the APR that implies
  function pcpInterest({ price, deposit, monthly, payments, fees = 0, balloon }) {
    assertInputs({ price, deposit, monthly, payments, fees, balloon });
    const interest = deposit + monthly * payments + fees + balloon - price, loan = price - deposit;
    if (loan <= 0 || interest <= 0) return { interest, apr: 0 };
    const pv = (apr) => { const v = Math.pow(1 + apr, -1 / 12); let s = 0; for (let k = 1; k <= payments; k++) s += monthly * Math.pow(v, k); return s + (balloon + fees) * Math.pow(v, payments); };
    let lo = 0, hi = 5;
    for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (pv(mid) > loan) lo = mid; else hi = mid; }
    return { interest, apr: lo * 100 };
  }
  function carFinance({ months, milesYear, allowanceYear, lease, pcp, buy, savingsPct = 0 }) {
    assertInputs({ months, milesYear, allowanceYear });
    const years = months / 12;
    const excessMiles = Math.max(0, (milesYear - allowanceYear) * years);
    const saved = (upfront, monthly, payments) => savingsForgone({ upfront, monthly, payments, pct: savingsPct, months });
    const lLost = saved(lease.upfront, lease.monthly, lease.payments), pLost = saved(pcp.deposit, pcp.monthly, pcp.payments);
    const L = lease.upfront + lease.monthly * lease.payments + lease.fees + lLost;
    const leaseExcess = excessMiles * lease.excessPence / 100;
    const pcpBase = pcp.deposit + pcp.monthly * pcp.payments + pcp.fees + pLost;
    const handBack = pcpBase + excessMiles * pcp.excessPence / 100;
    const keep = pcpBase + pcp.balloon - pcp.value; // pay the final payment, then own a car worth `value`
    const pcpTotal = Math.min(handBack, keep);
    const borrowed = Math.min(buy.borrow, buy.price);
    const cash = buy.price - borrowed;
    const loanCost = loanInterest(borrowed, buy.apr, months);
    const pct = buy.savingsPct ?? savingsPct;
    const lostInterest = savingsForgone({ upfront: cash, monthly: borrowed > 0 ? (borrowed + loanCost) / months : 0, payments: months, pct, months });
    const buyTotal = buy.price - buy.value + loanCost + lostInterest;
    return {
      excessMiles,
      lease: { total: L + leaseExcess, excess: leaseExcess, lostInterest: lLost, perMonth: (L + leaseExcess) / months },
      pcp: { total: pcpTotal, lostInterest: pLost, handBack, keep, kept: keep < handBack, equity: Math.max(0, pcp.value - pcp.balloon), perMonth: pcpTotal / months },
      buy: { total: buyTotal, loanCost, lostInterest, depreciation: buy.price - buy.value, perMonth: buyTotal / months }
    };
  }


  // ---------- New boiler: running-cost saving ----------
  // The heat the home needs stays the same; a more efficient boiler burns less gas to make it.
  function boilerSaving({ gasKwh, oldEffPct, newEffPct, gasPence }) {
    assertInputs({ gasKwh, oldEffPct, newEffPct, gasPence });
    if (newEffPct <= 0) throw new RangeError('bad efficiency');
    const heat = gasKwh * oldEffPct / 100;
    const newKwh = heat / (newEffPct / 100);
    const kwhSaved = gasKwh - newKwh;
    return { heat, newKwh, kwhSaved, saving: kwhSaved * gasPence / 100 };
  }

  // ---------- Car: cost per mile ----------
  // ---------- Mileage tax relief on your own car ----------
  // UPDATE EACH APRIL: add the new year, drop the oldest. The rate above 10,000 miles is due to be 35p from 6 April 2027.
  const MILEAGE_YEARS = [
    { year: '2027/28', first: 55, after: 35, by: '5 April 2032' }, { year: '2026/27', first: 55, after: 25, by: '5 April 2031' }, { year: '2025/26', first: 45, after: 25, by: '5 April 2030' },
    { year: '2024/25', first: 45, after: 25, by: '5 April 2029' }, { year: '2023/24', first: 45, after: 25, by: '5 April 2028' }, { year: '2022/23', first: 45, after: 25, by: '5 April 2027' }
  ];
  // The tax year we're in and the four before it, on a date given as YYYY-MM-DD. A year opens on 6 April and closes for claims four years after it ends.
  const mileageYears = (iso) => MILEAGE_YEARS.filter((y) => { const start = Number(y.year.slice(0, 4)); return iso >= `${start}-04-06` && iso <= `${start + 5}-04-05`; });
  function mileageRelief({ miles, paidPence, ratePct, year = '2026/27' }) {
    assertInputs({ miles, paidPence, ratePct });
    const y = MILEAGE_YEARS.find((x) => x.year === year);
    const approved = (Math.min(miles, 10000) * y.first + Math.max(0, miles - 10000) * y.after) / 100, paid = miles * paidPence / 100;
    const gap = Math.max(0, approved - paid);
    return { approved, paid, gap, relief: gap * ratePct / 100 };
  }

  // ---------- Company car or car allowance ----------
  // ADD A YEAR EACH APRIL. 2026/27: HMRC EIM24705 (percentages), gov.uk travel rates (55p/25p mileage, fuel multiplier).
  // 2027/28: Budget 2026 OOTLAR Annex A (percentages), 2.6 (fuel multiplier) and 2.7 (35p over 10,000 miles).
  // plugIn: hybrids at 1 to 50g/km, by electric range in miles. low: other cars under 75g/km, by CO2.
  const CAR_SHARED = { max: 37, dieselExtra: 4, opraOver: 75, listContribution: 5000, electricNext: { '2026/27': 4, '2027/28': 5, '2028/29': 7, '2029/30': 9, '2030/31': 10 } };
  const COMPANY_CARS = [
    { ...CAR_SHARED, year: '2027/28', from: '2027-04-06', fuelMultiplier: 30200, zero: 5, plugIn: [[130, 5], [70, 8], [40, 11], [30, 15], [0, 17]],
      low: [[70, 21], [65, 21], [60, 20], [55, 19], [0, 18]], mileage: { first: 55, limit: 10000, after: 35 } },
    { ...CAR_SHARED, year: '2026/27', from: '2026-04-06', fuelMultiplier: 29200, zero: 4, plugIn: [[130, 4], [70, 7], [40, 10], [30, 14], [0, 16]],
      low: [[70, 21], [65, 20], [60, 19], [55, 18], [0, 17]], mileage: { first: 55, limit: 10000, after: 25 } }
  ];
  const COMPANY_CAR = COMPANY_CARS.find((c) => c.year === '2026/27');
  // The rules for a date given as YYYY-MM-DD, so pages move to the new tax year by themselves on 6 April
  const companyCarRules = (iso) => COMPANY_CARS.find((c) => iso >= c.from) || COMPANY_CAR;
  // The percentage of the list price that counts as extra pay. type: 'e' electric, 'phev', 'petrol', 'diesel'
  function companyCarPercent({ type = 'petrol', co2 = 0, range = 0, rde2 = true, rules = COMPANY_CAR }) {
    const C = rules; assertInputs({ co2, range });
    if (type === 'e' || co2 === 0) return C.zero;
    let pct;
    if (co2 <= 50) pct = C.plugIn.find(([mi]) => range >= mi)[1];
    else if (co2 < 75) pct = C.low.find(([g]) => co2 >= g)[1];
    else pct = 21 + Math.floor((co2 - 75) / 5);
    if (type === 'diesel' && !rde2) pct += C.dieselExtra;
    return Math.min(C.max, pct);
  }
  const incomeTaxOn = (income, scotland) => bandTax(Math.max(0, income - Math.max(0, TAX.personalAllowance - Math.max(0, income - TAX.taperFrom) / 2)), scotland ? TAX.scot : TAX.ruk);
  const niOn = (pay) => Math.max(0, Math.min(pay, TAX.ni.uel) - TAX.ni.pt) * TAX.ni.main + Math.max(0, pay - TAX.ni.uel) * TAX.ni.upper;
  // What a company car costs the driver in a year. foregone: cash given up to have it (an allowance turned down); sacrificeMonth: gross pay given up
  function companyCarCost({ salary, scotland = false, listPrice, type, co2 = 0, range = 0, rde2 = true, freeFuel = false, contributionMonth = 0, sacrificeMonth = 0, foregoneYear = 0, fuelCost = 0, businessMiles = 0, mileagePence = 0, rules = COMPANY_CAR }) {
    assertInputs({ salary, listPrice, contributionMonth, sacrificeMonth, foregoneYear, fuelCost, businessMiles, mileagePence });
    const C = rules, pct = companyCarPercent({ type, co2, range, rde2, rules }), carValue = listPrice * pct / 100;
    const given = foregoneYear + sacrificeMonth * 12, opra = type !== 'e' && co2 > C.opraOver && given > carValue;
    const paidIn = contributionMonth * 12, taxable = Math.max(0, (opra ? given : carValue) - paidIn);
    const fuelTaxable = freeFuel && type !== 'e' ? C.fuelMultiplier * pct / 100 : 0;
    const swap = Math.min(sacrificeMonth * 12, salary), pay = salary - swap, tax = (x) => incomeTaxOn(x, scotland);
    const swapCost = swap - (tax(salary) - tax(pay)) - (niOn(salary) - niOn(pay));
    const carTax = tax(pay + taxable) - tax(pay), fuelTax = tax(pay + taxable + fuelTaxable) - tax(pay + taxable);
    const fuel = freeFuel ? 0 : fuelCost, mileage = freeFuel ? 0 : businessMiles * mileagePence / 100;
    return { pct, carValue, opra, taxable, fuelTaxable, carTax, fuelTax, swapCost, paidIn, fuel, mileage, total: carTax + fuelTax + swapCost + paidIn + fuel - mileage };
  }
  // An electric car through salary sacrifice: what it takes from take-home pay, year by year, as the percentage goes up. Pay and tax bands stay as they are now.
  function evSacrifice({ salary, scotland = false, sacrificeMonth, listPrice, rules = COMPANY_CAR, years = 4 }) {
    const list = Object.entries(rules.electricNext), at = list.findIndex(([y]) => y === rules.year);
    const rows = list.slice(at, at + years).map(([year, zero]) => { const c = companyCarCost({ salary, scotland, listPrice, type: 'e', sacrificeMonth, rules: { ...rules, year, zero } }); return { year, pct: zero, carTax: c.carTax, swapCost: c.swapCost, month: (c.carTax + c.swapCost) / 12 }; });
    return { rows, month: rows[0].month, average: rows.reduce((s, r) => s + r.month, 0) / rows.length };
  }
  // National Living Wage for people aged 21 and over (gov.uk). ADD A RATE EACH APRIL.
  const LIVING_WAGE = [{ from: '2027-04-01', rate: 13.21 }, { from: '2026-04-01', rate: 12.71 }];
  const livingWage = (iso) => (LIVING_WAGE.find((r) => iso >= r.from) || LIVING_WAGE[LIVING_WAGE.length - 1]).rate;
  // The least someone can earn and still give up this much, as a salary
  const sacrificeFloor = ({ sacrificeMonth, hours = 37.5, rate }) => rate * hours * 52 + sacrificeMonth * 12;
  // What a car allowance leaves the driver to pay, once the running cost of their own car is counted
  function carAllowanceCost({ salary, scotland = false, allowanceMonth = 0, businessMiles = 0, mileagePence = 0, runningCost = 0, rules = COMPANY_CAR }) {
    assertInputs({ salary, allowanceMonth, businessMiles, mileagePence, runningCost });
    const M = rules.mileage, a = allowanceMonth * 12, tax = (x) => incomeTaxOn(x, scotland), top = salary + a;
    const allowance = a - (tax(top) - tax(salary)) - (niOn(top) - niOn(salary));
    const paid = businessMiles * mileagePence / 100;
    const approved = (Math.min(businessMiles, M.limit) * M.first + Math.max(0, businessMiles - M.limit) * M.after) / 100;
    const over = Math.max(0, paid - approved), under = Math.max(0, approved - paid);
    // Income Tax is due on anything over the approved amount. National Insurance uses 55p for every mile.
    const overTax = (tax(top + over) - tax(top)) + (niOn(top + Math.max(0, paid - businessMiles * M.first / 100)) - niOn(top));
    const relief = tax(top) - tax(Math.max(0, top - under));
    return { allowance, paid, approved, under, over, overTax, relief, runningCost, total: runningCost - allowance - paid + overTax - relief };
  }

  function carCostPerMile({ miles, electric = false, mpg = 0, pencePerLitre = 0, milesPerKwh = 0, pencePerKwh = 0,
    insurance = 0, tax = 0, servicing = 0, repairs = 0, other = 0, price = 0, valueLater = 0, years = 1, finance = 0, leaseYear = 0 }) {
    assertInputs({ miles, insurance, tax, servicing, repairs, other, price, valueLater, years, finance, leaseYear });
    const fuel = electric
      ? (milesPerKwh > 0 ? miles / milesPerKwh * pencePerKwh / 100 : 0)
      : (mpg > 0 ? miles / mpg * LITRES_PER_GALLON * pencePerLitre / 100 : 0);
    // A leased car doesn't lose you any value; the lease payments take its place
    const depreciation = leaseYear > 0 ? 0 : years > 0 ? Math.max(0, price - valueLater) / years : 0;
    const parts = [[electric ? 'Charging' : 'Fuel', fuel], leaseYear > 0 ? ['Lease payments', leaseYear] : ['Lost value', depreciation], ['Insurance', insurance], ['Car tax', tax], ['Servicing and MOT', servicing], ['Tyres and repairs', repairs], ['Finance interest', finance], ['Everything else', other]];
    const total = parts.reduce((a, x) => a + x[1], 0);
    return { parts, total, perMile: miles > 0 ? total / miles : 0, running: fuel / Math.max(miles, 1), perMonth: total / 12 };
  }


  // ---------- Savings and pension growth (compound growth, month by month) ----------
  // growthPct and feePct are yearly; the net yearly rate is turned into an equivalent monthly rate.
  // pension: personal payments get basic-rate relief at source (x 1/0.8); people on higher rates claim the rest back,
  // so it costs them monthly x 1.25 x (1 - taxRate). Payments go in at the end of each month.
  function savingsGrowth({ start = 0, monthly = 0, employer = 0, years, growthPct = 0, feePct = 0, pension = false, taxRatePct = 20, inflationPct = 0, real = false }) {
    assertInputs({ start, monthly, employer, years, feePct, inflationPct });
    if (!Number.isFinite(growthPct)) throw new RangeError('bad growth');
    const months = Math.round(years * 12);
    const net = (1 + growthPct / 100) / (1 + feePct / 100) - 1;
    const r = Math.pow(1 + net, 1 / 12) - 1;
    const gross = pension ? monthly / 0.8 : monthly; // what lands in the pot from you
    const relief = gross - monthly;
    const costYou = pension ? gross * (1 - Math.max(20, taxRatePct) / 100) : monthly; // after any extra relief claimed back
    const infl = Math.pow(1 + inflationPct / 100, 1 / 12);
    // In today's money, each payment is counted at what it's worth in today's pounds when it's made
    let pot = start, paid = start, rel = 0, emp = 0;
    const series = [{ year: 0, pot: start, paid: start }];
    for (let m = 1; m <= months; m++) {
      const dm = real ? Math.pow(infl, m) : 1;
      pot = pot * (1 + r) + gross + employer;
      paid += costYou / dm; rel += (gross - costYou) / dm; emp += employer / dm;
      if (m % 12 === 0 || m === months) series.push({ year: m / 12, pot: pot / dm, paid });
    }
    const d = real ? Math.pow(infl, months) : 1;
    return { pot: pot / d, nominal: pot, paid, relief: rel, employer: emp, growth: pot / d - paid - rel - emp, series, netPct: net * 100, costYouMonthly: costYou, intoPotMonthly: gross + employer, reliefAtSource: relief };
  }

  // ---------- Junior ISA ----------
  // UPDATE EACH APRIL: the yearly limit and tax year. Check the cash rate then too. Growth rates are the 2%, 5% and 8% investment firms use in examples (FCA Handbook, COBS 13 Annex 2).
  const JUNIOR_ISA = { limit: 9000, year: '2026/27', cashRate: 3.9, cashName: 'NS&I', growth: { low: 2, mid: 5, high: 8 }, feePct: 0.5, inflationPct: 2, average: 1570 };
  function juniorIsa({ age, start = 0, monthly = 0, target = 0, cashPct = JUNIOR_ISA.cashRate, feePct = JUNIOR_ISA.feePct }) {
    assertInputs({ age, start, monthly, target, cashPct, feePct });
    const years = 18 - age;
    if (years <= 0) throw new RangeError('must be under 18');
    const { low, mid, high } = JUNIOR_ISA.growth, today = Math.pow(1 + JUNIOR_ISA.inflationPct / 100, years);
    const one = (growthPct, fee) => {
      const run = (o) => savingsGrowth({ years, growthPct, feePct: fee, ...o }).pot;
      const pot = run({ start, monthly }), perPound = run({ monthly: 1 });
      return { pot, today: pot / today, need: Math.max(0, (target - run({ start })) / perPound) };
    };
    return { years, paid: start + monthly * 12 * years, yearly: monthly * 12, over: monthly * 12 > JUNIOR_ISA.limit, cash: one(cashPct, 0), low: one(low, feePct), mid: one(mid, feePct), high: one(high, feePct) };
  }

  // Money formatting happens only here, at display time
  const gbp = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });
  const gbp0 = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 });

  // ---------- Low standing charge tariff against a normal one ----------
  // Yearly cost of each, and the yearly use at which they cost the same.
  function standingChargeTradeOff({ kwh, stdStanding, stdUnit, lowStanding, lowUnit, days = 365 }) {
    assertInputs({ kwh, stdStanding, stdUnit, lowStanding, lowUnit });
    const std = (kwh * stdUnit + days * stdStanding) / 100;
    const low = (kwh * lowUnit + days * lowStanding) / 100;
    const unitGap = lowUnit - stdUnit, standingGap = stdStanding - lowStanding;
    const breakEven = unitGap > 0 && standingGap > 0 ? standingGap * days / unitGap : null;
    return { std, low, saving: std - low, breakEven };
  }

  // ---------- Income tax on the State Pension, 2027/28 ----------
  // Sources: gov.uk Pension Tax Allowance explainer (Oct 2026); gov.uk changes to tax rates for property and savings income
  // (29 Oct 2026: savings 24/44/49% UK-wide, property 24/44/49% in England, Wales and NI from 6 April 2027); gov.uk tax on savings interest.
  const PENSION_TAX = { year: '2027 to 2028', fullNewSP: 13036.40, personalAllowance: 12570, basicBand: 37700, startingSavings: 5000, psaBasic: 1000, psaHigher: 500, ptaRate: 0.20, ptaTaper: 3,
    savBands: [[37700, 0.24], [125140, 0.44], [Infinity, 0.49]], propBands: [[37700, 0.24], [125140, 0.44], [Infinity, 0.49]] };
  const slice = (from, to, bands) => bandTax(to, bands) - bandTax(from, bands);
  // From April 2027 the Personal Allowance goes against pensions and earnings first, then property income, then savings.
  function statePensionTax({ statePension = 0, otherPension = 0, earnings = 0, property = 0, other = 0, savings = 0, scotland = false, overSPA = true }) {
    assertInputs({ statePension, otherPension, earnings, property, other, savings });
    const P = PENSION_TAX;
    const main = statePension + otherPension + earnings + other;
    const total = main + property + savings;
    const pa = Math.max(0, P.personalAllowance - Math.max(0, total - TAX.taperFrom) / 2);
    const tMain = Math.max(0, main - pa); let left = Math.max(0, pa - main);
    const tProp = Math.max(0, property - left); left = Math.max(0, left - property);
    const mainBands = scotland ? TAX.scot : TAX.ruk;
    const mainTax = bandTax(tMain, mainBands);
    // Scotland sets its own property rates, not yet announced for 2027/28, so we use its normal rates
    const propTax = scotland ? slice(tMain, tMain + tProp, TAX.scot) : slice(tMain, tMain + tProp, P.propBands);
    // Savings: any allowance left, then the starting rate for savings, then the Personal Savings Allowance
    const below = tMain + tProp;
    let s = Math.max(0, savings - left);
    const srs = Math.min(s, Math.max(0, P.startingSavings - below)); s -= srs;
    const psa = Math.min(s, below + srs + s > P.basicBand ? P.psaHigher : P.psaBasic); s -= psa;
    const used = below + srs + psa;
    const savTax = slice(used, used + s, P.savBands);
    const before = mainTax + propTax + savTax;
    const fullPta = P.ptaRate * (P.fullNewSP - P.personalAllowance);
    const pta = overSPA ? Math.max(0, fullPta - Math.max(0, total - P.fullNewSP) / P.ptaTaper) : 0;
    const relief = Math.min(pta, before);
    const tax = before - relief;
    return { total, before, pta, relief, tax, monthly: tax / 12, taxFreeSavings: srs + psa + Math.min(savings, Math.max(0, pa - main - property)), savTax, propTax };
  }

  // ---------- Tax on savings interest ----------
  // Sources: gov.uk tax on savings interest; gov.uk changes to tax rates for property and savings income (29 Oct 2026):
  // 24/44/49% from 6 April 2027, UK-wide. Starting rate £5,000 and PSA £1,000/£500/£0 unchanged.
  const SAVINGS_TAX = {
    years: { '2026': { label: '2026/27', bands: [[37700, 0.20], [125140, 0.40], [Infinity, 0.45]] },
             '2027': { label: '2027/28', bands: [[37700, 0.24], [125140, 0.44], [Infinity, 0.49]] } },
    startingSavings: 5000, psa: { basic: 1000, higher: 500, additional: 0 }
  };
  function savingsTax({ income = 0, interest = 0, year = '2027' }) {
    assertInputs({ income, interest });
    const Y = SAVINGS_TAX.years[year];
    const pa = Math.max(0, TAX.personalAllowance - Math.max(0, income + interest - TAX.taperFrom) / 2);
    const tMain = Math.max(0, income - pa);
    const fromPA = Math.min(interest, Math.max(0, pa - income));
    let s = interest - fromPA;
    const srs = Math.min(s, Math.max(0, SAVINGS_TAX.startingSavings - tMain)); s -= srs;
    const taxableAll = tMain + srs + s;
    const band = taxableAll > 125140 ? 'additional' : taxableAll > 37700 ? 'higher' : 'basic';
    const psa = Math.min(s, SAVINGS_TAX.psa[band]); s -= psa;
    const from = tMain + srs + psa;
    const tax = bandTax(from + s, Y.bands) - bandTax(from, Y.bands);
    return { interest, tax, taxed: s, taxFree: interest - s, fromPA, srs, psa, psaAllowance: SAVINGS_TAX.psa[band], band, label: Y.label };
  }

  // ---------- Mortgage rate change ----------
  function mortgageRateChange({ balance, years, fromPct, toPct, interestOnly = false }) {
    assertInputs({ balance, years, fromPct, toPct });
    const pay = (r) => interestOnly ? balance * r / 100 / 12 : mortgagePayment(balance, r, years);
    const from = pay(fromPct), to = pay(toPct);
    return { from, to, month: to - from, year: (to - from) * 12, firstMonthInterest: balance * toPct / 100 / 12 };
  }

  // ---------- Energy Direct Debit check ----------
  // Ofgem expects suppliers to set a Direct Debit from the next 12 months' expected use, and to bring a credit or debit
  // balance back towards zero over those 12 months. balance: positive = in credit, negative = owing.
  function directDebitCheck({ elecKwh, gasKwh = 0, hasGas = true, prices, monthly, balance = 0 }) {
    assertInputs({ elecKwh, gasKwh, monthly });
    if (!Number.isFinite(balance)) throw new RangeError('balance must be a number');
    const e = annualFuelCost({ kwh: elecKwh, unitPence: prices.electricity.unit, standingPencePerDay: prices.electricity.standing });
    const g = hasGas ? annualFuelCost({ kwh: gasKwh, unitPence: prices.gas.unit, standingPencePerDay: prices.gas.standing }) : { total: 0 };
    const annual = e.total + g.total;
    const fair = Math.max(0, (annual - balance) / 12);
    return { annual, elec: e.total, gas: g.total, fair, monthly, diff: monthly - fair, yearEnd: balance + monthly * 12 - annual, balance };
  }

  // ---------- Budget planner ----------
  // Every amount comes with how often it's paid; everything is turned into a monthly figure.
  const PER_MONTH = { week: 52 / 12, fortnight: 26 / 12, '4weeks': 13 / 12, month: 1, quarter: 1 / 3, year: 1 / 12 };
  function budget({ income = [], spend = [] }) {
    const mo = (x) => { if (!(x.per in PER_MONTH)) throw new RangeError('unknown period ' + x.per); assertInputs({ amount: x.amount }); return x.amount * PER_MONTH[x.per]; };
    const inc = income.reduce((s, x) => s + mo(x), 0);
    const groups = {}; const items = [];
    spend.forEach((x) => { const v = mo(x); groups[x.group] = (groups[x.group] || 0) + v; items.push({ ...x, monthly: v }); });
    const out = Object.values(groups).reduce((s, v) => s + v, 0);
    return { income: inc, spend: out, left: inc - out, groups, top: items.filter((x) => x.monthly > 0).sort((a, b) => b.monthly - a.monthly).slice(0, 3) };
  }



  // ---------- Maternity pay and baby costs ----------
  // gov.uk, 2026 to 2027: SMP 90% of average weekly earnings for 6 weeks, then the lower of the flat rate or 90% for 33 weeks.
  // Child Benefit: eldest or only child, a week.
  const MATERNITY = { smpWeeks: 39, higherWeeks: 6, flat: 194.32, childBenefit: 27.05, childBenefitExtra: 17.90, hicbcFrom: 60000, hicbcTo: 80000 };
  // salary: yearly before tax. leaveWeeks: how long you're off. fullWeeks/halfWeeks: employer's own pay, assumed to include SMP
  // unless halfPlusSmp, where half pay is paid on top of SMP (capped at full pay).
  function maternityPay({ salary, pensionPct = 0, sacrifice = false, scotland = false, leaveWeeks = 39, fullWeeks = 0, halfWeeks = 0, halfPlusSmp = false, loans = [] }) {
    assertInputs({ salary, pensionPct, leaveWeeks, fullWeeks, halfWeeks });
    const awe = salary / 52, M = MATERNITY;
    const weekPay = (i) => {
      const smp = i <= M.higherWeeks ? 0.9 * awe : i <= M.smpWeeks ? Math.min(M.flat, 0.9 * awe) : 0;
      const emp = i <= fullWeeks ? awe : i <= fullWeeks + halfWeeks ? (halfPlusSmp ? Math.min(awe, awe / 2 + smp) : awe / 2) : 0;
      return Math.max(smp, emp);
    };
    const netWeek = (g) => g <= 0 ? 0 : takeHome({ gross: g * 52, pensionPct, sacrifice, scotland, loans }).net / 52;
    const phases = [];
    for (let i = 1; i <= leaveWeeks; i++) {
      const g = weekPay(i), last = phases[phases.length - 1];
      if (last && Math.abs(last.grossWeek - g) < 0.005) last.to = i; else phases.push({ from: i, to: i, grossWeek: g });
    }
    phases.forEach((ph) => { ph.weeks = ph.to - ph.from + 1; ph.netWeek = netWeek(ph.grossWeek); ph.netMonth = ph.netWeek * 52 / 12; });
    const normalNetMonth = takeHome({ gross: salary, pensionPct, sacrifice, scotland, loans }).net / 12;
    const totalNet = phases.reduce((t, ph) => t + ph.netWeek * ph.weeks, 0);
    const normalNetLeave = normalNetMonth * 12 / 52 * leaveWeeks;
    return { phases, normalNetMonth, totalNet, drop: normalNetLeave - totalNet, awe };
  }


  // ---------- Redundancy pay ----------
  // gov.uk: half a week's pay for each full year under 22, one week 22 to 40, one and a half weeks 41 and over;
  // up to 20 years; weekly pay capped at 751 for redundancies on or after 6 April 2026. First 30,000 of redundancy pay is tax-free.
  const REDUNDANCY = { weekCap: 751, maxYears: 20, minYears: 2, taxFree: 30000, capFrom: '6 April 2026' };
  function redundancyPay({ age, years, weeklyPay, extra = 0 }) {
    assertInputs({ age, years, weeklyPay, extra });
    const R = REDUNDANCY, yrs = Math.floor(years), a = Math.floor(age);
    const week = Math.min(weeklyPay, R.weekCap);
    let weeks = 0;
    if (yrs >= R.minYears) for (let j = 1; j <= Math.min(yrs, R.maxYears); j++) { const ag = a - j; weeks += ag >= 41 ? 1.5 : ag >= 22 ? 1 : 0.5; }
    const statutory = weeks * week;
    const total = statutory + extra;
    const noticeWeeks = yrs < 2 ? 1 : Math.min(12, yrs);
    return { eligible: yrs >= R.minYears, weeks, week, capped: weeklyPay > R.weekCap, statutory, total, taxFree: Math.min(total, R.taxFree), taxable: Math.max(0, total - R.taxFree), noticeWeeks, noticePay: noticeWeeks * weeklyPay };
  }


  // ---------- Premium Bonds ----------
  // NS&I, products/premium-bonds: prize fund rate 4.35%, odds 21,000 to 1 per 1 Bond each month, max holding 50,000.
  // Prize mix from NS&I's monthly prize allocation, December 2026 draw.
  const PREMIUM_BONDS = { rate: 0.0435, odds: 21000, max: 50000, draw: 'December 2026', savingsDefault: 4.00, savingsName: 'NS&I Direct Saver',
    prizes: [[1000000, 2], [100000, 97], [50000, 193], [25000, 386], [10000, 968], [5000, 1933], [1000, 20138], [500, 60414], [100, 2395289], [50, 2395289], [25, 1738800]] };
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // Simulates many people each holding `amount` for `months` and returns the spread of what they win.
  function premiumBonds({ amount, months = 12, runs = 20000, seed = 1 }) {
    assertInputs({ amount, months });
    const P = PREMIUM_BONDS, rnd = mulberry32(seed);
    const total = P.prizes.reduce((t, [, n]) => t + n, 0);
    const cum = []; let c = 0; P.prizes.forEach(([v, n]) => { c += n / total; cum.push([c, v]); });
    const lambda = Math.floor(amount) * months / P.odds, L = Math.exp(-lambda);
    const wins = new Float64Array(runs);
    for (let r = 0; r < runs; r++) {
      let k = 0, prod = rnd(); while (prod > L) { k++; prod *= rnd(); }
      let w = 0; for (let i = 0; i < k; i++) { const u = rnd(); w += (cum.find(([q]) => u <= q) || cum[cum.length - 1])[1]; }
      wins[r] = w;
    }
    wins.sort();
    const q = (x) => wins[Math.min(runs - 1, Math.floor(x * runs))];
    const nothing = wins.findIndex((w) => w > 0); 
    return { mean: amount * P.rate * months / 12, median: q(0.5), p10: q(0.1), p25: q(0.25), p75: q(0.75), p90: q(0.9), pNothing: (nothing === -1 ? runs : nothing) / runs, expectedPrizes: lambda };
  }


  // ---------- Commuting: which rail ticket is cheapest ----------
  // Flexi Season: any 8 days of travel in 28 days (National Rail). Prices are the user's own; 0 means 'not available'.
  // days: days a week you travel. weeks: weeks a year you travel. Extra days beyond a flexi's 8 are bought as day returns.
  function commuteCost({ days, weeks, dayReturn = 0, weekly = 0, monthly = 0, annual = 0, flexi = 0, drive = 0 }) {
    assertInputs({ days, weeks, dayReturn, weekly, monthly, annual, flexi, drive });
    const trips = days * weeks, periods = weeks / 4;
    const opts = [];
    if (dayReturn) opts.push({ key: 'day', name: 'day returns', cost: dayReturn * trips });
    if (weekly) opts.push({ key: 'week', name: 'weekly season tickets', cost: weekly * weeks });
    if (monthly) opts.push({ key: 'month', name: 'monthly season tickets', cost: monthly * Math.min(12, Math.ceil(weeks / (52 / 12) - 1e-9)) });
    if (annual) opts.push({ key: 'year', name: 'an annual season ticket', cost: annual });
    if (flexi) { const extra = Math.max(0, days * 4 - 8); if (!extra || dayReturn) opts.push({ key: 'flexi', name: extra ? 'Flexi Season tickets, plus day returns for the extra days' : 'Flexi Season tickets', cost: periods * (flexi + extra * dayReturn) }); }
    if (drive) opts.push({ key: 'drive', name: 'driving', cost: drive * trips });
    opts.forEach((o) => { o.perDay = trips ? o.cost / trips : 0; });
    opts.sort((a, b) => a.cost - b.cost);
    return { trips, options: opts, best: opts[0] || null };
  }


  // ---------- Household Energy Payment 2027 (England) ----------
  // gov.uk factsheets (24 November 2026): one-off 100 for homes in council tax bands A to D that are the household's main home on 4 January 2027.
  const ENERGY_PAYMENT = { amount: 100, date: '4 January 2027', bankBy: '1 March 2027', closes: '31 May 2027', fundBy: '12 February 2027' };
  // nation: england|wales|scotland|ni. band: A-I. home: main|second|empty. hmo: landlord pays council tax. dd: pays council tax by Direct Debit.
  function energyPayment({ nation, band, home = 'main', hmo = false, dd = true }) {
    if (nation !== 'england') return { result: nation === 'ni' ? 'no' : 'devolved', reason: nation };
    if (home !== 'main') return { result: 'no', reason: 'not-main' };
    if (hmo) return { result: 'fund', reason: 'hmo' };
    if (!'ABCD'.includes(band)) return { result: 'fund', reason: 'band' };
    return { result: 'yes', how: dd ? 'auto' : 'details' };
  }

  // ---------- Council tax band check ----------
  // Bands: Local Government Finance Act 1992, s.5 (England 1991 values, Wales 2003 values) and s.74 (Scotland 1991 values).
  // Regional average prices: Nationwide House Price Index, UK and regional quarterly series (all properties).
  // Valuation date is 1 April, so we average Q1 and Q2 of that year. 'now' is the latest quarter.
  const CT_BANDS = {
    england: [[40000, 'A'], [52000, 'B'], [68000, 'C'], [88000, 'D'], [120000, 'E'], [160000, 'F'], [320000, 'G'], [Infinity, 'H']],
    wales: [[44000, 'A'], [65000, 'B'], [91000, 'C'], [123000, 'D'], [162000, 'E'], [223000, 'F'], [324000, 'G'], [424000, 'H'], [Infinity, 'I']],
    scotland: [[27000, 'A'], [35000, 'B'], [45000, 'C'], [58000, 'D'], [80000, 'E'], [106000, 'F'], [212000, 'G'], [Infinity, 'H']]
  };
  const CT_REGIONS = {
    ne: { name: 'North East', nation: 'england', then: [46776, 48794], now: 174731 },
    yh: { name: 'Yorkshire and the Humber', nation: 'england', then: [51577, 52872], now: 217029 },
    nw: { name: 'North West', nation: 'england', then: [54837, 55772], now: 231360 },
    em: { name: 'East Midlands', nation: 'england', then: [51787, 52798], now: 237449 },
    wm: { name: 'West Midlands', nation: 'england', then: [56275, 58755], now: 252355 },
    ea: { name: 'East of England (East Anglia)', nation: 'england', then: [59305, 59108], now: 272119 },
    om: { name: 'Commuter belt around London', nation: 'england', then: [77775, 79811], now: 427430 },
    se: { name: 'Rest of the South East', nation: 'england', then: [62950, 64255], now: 337137 },
    ld: { name: 'London', nation: 'england', then: [77146, 77901], now: 529720 },
    sw: { name: 'South West', nation: 'england', then: [59768, 60084], now: 305180 },
    wa: { name: 'Wales', nation: 'wales', then: [87741, 96455], now: 214816 },
    sc: { name: 'Scotland', nation: 'scotland', then: [47415, 48784], now: 196215 }
  };
  const CT_NOW = 'July to September 2026';
  // value: what the home would sell for today. spread: uncertainty either side (0.15 = 15%).
  function councilTaxBand({ value, region, spread = 0.15 }) {
    assertInputs({ value, spread });
    const r = CT_REGIONS[region]; if (!r) throw new RangeError('unknown region ' + region);
    const bands = CT_BANDS[r.nation];
    const ratio = ((r.then[0] + r.then[1]) / 2) / r.now;
    const past = value * ratio;
    const bandOf = (v) => bands.find(([lim]) => v <= lim)[1];
    const low = bandOf(past * (1 - spread)), high = bandOf(past * (1 + spread));
    return { past, band: bandOf(past), low, high, nation: r.nation, year: r.nation === 'wales' ? 2003 : 1991, ratio, bands };
  }

  function formatMoney(pounds, { whole = false } = {}) {
    if (!Number.isFinite(pounds)) return '–';
    if (!whole && Math.abs(pounds) < 1 && pounds !== 0) return `${(pounds * 100).toFixed(1).replace(/\.0$/, '')}p`;
    // toPrecision strips float noise (4.935 is stored as 4.93499...) before rounding half-up to the penny
    return whole ? gbp0.format(pounds) : gbp.format(Math.round(Number((pounds * 100).toPrecision(12))) / 100);
  }

  // ---------- Side income: do I need to tell HMRC, and what tax would I owe ----------
  // gov.uk, tax-free allowances on property and trading income: 1,000 trading allowance on income before costs, or actual costs, not both.
  // Budget 2026 (OOTLAR 1.5): allowance and Self Assessment reporting threshold both rise to 3,000 from 6 April 2027 (Finance Bill 2026-27, not yet law).
  // Scottish bands: gov.uk 2025-26 and 2026-27; gov.scot technical factsheet for 2027-28. Limits are on taxable income.
  // Class 4 National Insurance on profits: 6% from 12,570 to 50,270, then 2%.
  const SCOT_TOP = [[31092, 0.21], [62430, 0.42], [125140, 0.45], [Infinity, 0.48]];
  const SIDE_INCOME = {
    2025: { label: '2025 to 2026', span: '6 April 2025 to 5 April 2026', limit: 1000, register: '2026-10-05', pay: '2027-01-31', scot: [[2827, 0.19], [14921, 0.20], ...SCOT_TOP] },
    2026: { label: '2026 to 2027', span: '6 April 2026 to 5 April 2027', limit: 1000, register: '2027-10-05', pay: '2028-01-31', scot: [[3967, 0.19], [16956, 0.20], ...SCOT_TOP] },
    2027: { label: '2027 to 2028', span: '6 April 2027 to 5 April 2028', limit: 3000, register: '2028-10-05', pay: '2029-01-31', scot: [[4106, 0.19], [17547, 0.20], ...SCOT_TOP] },
    class4: { from: 12570, to: 50270, main: 0.06, upper: 0.02 }, possession: 6000
  };
  // income: all side income before costs. job: yearly pay from employment. noAllowance: income connected to your own employer or company.
  // tell: 'no' | 'yes' | 'own' (your own old belongings) | 'gains' (one item over 6,000)
  function sideIncome({ year = 2026, type = 'trade', income, costs = 0, job = 0, scotland = false, noAllowance = false, bigItem = false }) {
    assertInputs({ income, costs, job });
    const Y = SIDE_INCOME[year], C = SIDE_INCOME.class4;
    const none = { limit: Y.limit, deduct: 0, usesAllowance: false, profit: 0, tax: 0, ni: 0, total: 0, loss: 0 };
    if (type === 'own') return { ...none, tell: bigItem ? 'gains' : 'own', left: income };
    const limit = noAllowance ? 0 : Y.limit;
    if (income <= limit) return { ...none, limit, tell: 'no', left: income - costs };
    const usesAllowance = !noAllowance && limit >= costs;
    const deduct = usesAllowance ? limit : costs;
    const profit = Math.max(0, income - deduct);
    const taxOn = (x) => bandTax(Math.max(0, x - Math.max(0, TAX.personalAllowance - Math.max(0, x - TAX.taperFrom) / 2)), scotland ? Y.scot : TAX.ruk);
    const tax = taxOn(job + profit) - taxOn(job);
    const ni = Math.max(0, Math.min(profit, C.to) - C.from) * C.main + Math.max(0, profit - C.to) * C.upper;
    return { limit, tell: 'yes', deduct, usesAllowance, profit, tax, ni, total: tax + ni, loss: Math.max(0, costs - income), left: income - costs - tax - ni };
  }

  const api = { MILEAGE_YEARS, mileageYears, mileageRelief, COMPANY_CAR, COMPANY_CARS, companyCarRules, evSacrifice, livingWage, sacrificeFloor, companyCarPercent, companyCarCost, carAllowanceCost, nurseryCost, CHILDCARE, isValidNumber, penceToPounds, applianceCost, annualFuelCost, billChange, cookingEnergyKwh, heatCostPence, fixedVsVariable, hotWaterKwh, electricShowerFlow, paybackYears, OVERNIGHT, overnightUse, economy7, HEAT_PUMP, homeGasUse, heatPumpGrant, heatPumpPlan, heatPumpPayback, SOLAR, solarYield, solarSelfUse, solarPlan, batteryPrice, carRunningCost, subscriptionTotals, contractCost, TAX, takeHome, payRise, WORK_WEEKS, jobCosts, jobCompare, membershipValue, splitBills, habitSaving, TDCV, homeEstimate, PROPERTY_TAX, propertyTax, propertyTaxSteps, mortgagePayment, mortgage, loanInterest, carFinance, savingsForgone, pcpInterest, showerCost, boilerSaving, carCostPerMile, savingsGrowth, JUNIOR_ISA, juniorIsa, standingChargeTradeOff, PENSION_TAX, statePensionTax, savingsTax, SAVINGS_TAX, mortgageRateChange, directDebitCheck, PER_MONTH, budget, CT_BANDS, CT_REGIONS, CT_NOW, councilTaxBand, MATERNITY, maternityPay, REDUNDANCY, redundancyPay, PREMIUM_BONDS, premiumBonds, commuteCost, ENERGY_PAYMENT, energyPayment, SIDE_INCOME, sideIncome, formatMoney };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HMA = api;
})(typeof window !== 'undefined' ? window : globalThis);
