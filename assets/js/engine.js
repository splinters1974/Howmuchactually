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

  // Simple payback in years; null if it never pays back
  function paybackYears({ upfront, annualSaving }) {
    if (!isValidNumber(upfront) || !Number.isFinite(annualSaving)) throw new RangeError('bad payback inputs');
    return annualSaving > 0 ? upfront / annualSaving : null;
  }

  // Economy 7 vs single rate. Returns annual costs and the night share where they break even.
  function economy7({ kwh, nightShare, single, singleStanding, day, night, e7Standing }) {
    assertInputs({ kwh, nightShare, single, singleStanding, day, night, e7Standing });
    const s = (kwh * single + 365 * singleStanding) / 100;
    const e = (kwh * (nightShare * night + (1 - nightShare) * day) + 365 * e7Standing) / 100;
    // solve kwh*(day - x*(day-night)) + 365*e7S = kwh*single + 365*singleS
    const breakEven = day > night && kwh > 0 ? (kwh * (day - single) + 365 * (e7Standing - singleStanding)) / (kwh * (day - night)) : null;
    return { single: s, e7: e, breakEven };
  }

  // Solar: annual value from self-use (avoided import) and export
  function solarValue({ kwp, yieldPerKwp, useKwh, selfShare, importPence, exportPence }) {
    assertInputs({ kwp, yieldPerKwp, useKwh, selfShare, importPence, exportPence });
    const gen = kwp * yieldPerKwp;
    const self = Math.min(gen * selfShare, useKwh);
    const exp = gen - self;
    return { gen, self, exp, saving: self * importPence / 100, exportIncome: exp * exportPence / 100, total: (self * importPence + exp * exportPence) / 100 };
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

  // Money formatting happens only here, at display time
  const gbp = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });
  const gbp0 = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 });
  function formatMoney(pounds, { whole = false } = {}) {
    if (!Number.isFinite(pounds)) return '–';
    if (!whole && Math.abs(pounds) < 1 && pounds !== 0) return `${(pounds * 100).toFixed(1).replace(/\.0$/, '')}p`;
    // toPrecision strips float noise (4.935 is stored as 4.93499...) before rounding half-up to the penny
    return whole ? gbp0.format(pounds) : gbp.format(Math.round(Number((pounds * 100).toPrecision(12))) / 100);
  }

  const api = { isValidNumber, penceToPounds, applianceCost, annualFuelCost, billChange, cookingEnergyKwh, heatCostPence, fixedVsVariable, hotWaterKwh, electricShowerFlow, paybackYears, economy7, solarValue, carRunningCost, subscriptionTotals, formatMoney };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HMA = api;
})(typeof window !== 'undefined' ? window : globalThis);
