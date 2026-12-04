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

  // Money formatting happens only here, at display time
  const gbp = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });
  const gbp0 = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 });
  function formatMoney(pounds, { whole = false } = {}) {
    if (!Number.isFinite(pounds)) return '–';
    if (!whole && Math.abs(pounds) < 1 && pounds !== 0) return `${(pounds * 100).toFixed(1).replace(/\.0$/, '')}p`;
    // toPrecision strips float noise (4.935 is stored as 4.93499...) before rounding half-up to the penny
    return whole ? gbp0.format(pounds) : gbp.format(Math.round(Number((pounds * 100).toPrecision(12))) / 100);
  }

  const api = { isValidNumber, penceToPounds, applianceCost, annualFuelCost, billChange, cookingEnergyKwh, formatMoney };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HMA = api;
})(typeof window !== 'undefined' ? window : globalThis);
