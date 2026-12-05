/*
 * Versioned tariff dataset: Ofgem price cap, by region and payment method.
 * GB averages: https://www.ofgem.gov.uk/your-energy-supply/your-energy-bill/energy-price-cap-unit-rates-and-standing-charges
 * Regional figures derived from Ofgem "Benchmark Maximum Charges" (annual GBP excl. VAT at nil and typical use):
 *   Oct-Dec 2026: https://www.ofgem.gov.uk/sites/default/files/2026-08/17a-PDF-Cap-Tables.pdf
 *   Jan-Mar 2027: https://www.ofgem.gov.uk/sites/default/files/2026-11/energy-price-cap-levels-1-January-to-31-March-2027.pdf
 * Standing p/day = nil / 365. Unit p/kWh = (typical - nil) / typical kWh (2,500 elec, 9,500 gas).
 * Gas includes 5 per cent VAT. Electricity carries no VAT 1 Oct 2026 to 30 Jun 2027.
 * Check: the 14-region Direct Debit average reproduces Ofgem's published GB averages exactly.
 * Rows per region: [elec unit, elec standing, gas unit, gas standing]. Checked: 5 Dec 2026.
 * Northern Ireland is not covered by the cap.
 */
(function (root) {
  const REGIONS = ["North Western England", "North Eastern England", "Yorkshire", "Northern Scotland", "Southern England", "Southern Scotland", "Merseyside and Northern Wales", "London", "South Eastern England", "Eastern England", "East Midlands", "West Midlands", "South Western England", "Southern Wales"];
  const GB = {"current": {"dd": [26.32, 54.83, 7.97, 29.68], "sc": [27.8, 63.49, 8.39, 37.49], "pp": [25.52, 54.83, 7.7, 29.68]}, "next": {"dd": [32.69, 54.77, 10.96, 29.65], "sc": [34.52, 63.37, 11.55, 37.38], "pp": [31.7, 54.77, 10.6, 29.65]}}; // GB averages from unrounded regional figures
  const RATES = {"current": {"dd": [[26.49, 45.68, 7.86, 29.81], [25.46, 61.58, 7.92, 29.79], [25.6, 61.67, 7.9, 29.77], [26.35, 55.14, 7.87, 29.87], [26.47, 47.81, 8.17, 29.16], [26.11, 61.41, 7.87, 29.89], [27.86, 67.66, 7.91, 30.08], [26.6, 42.92, 8.15, 30.2], [26.88, 52.32, 8.05, 29.26], [26.61, 51.84, 7.91, 29.34], [25.36, 51.45, 7.82, 29.41], [25.6, 57.23, 7.9, 29.71], [26.58, 55.58, 8.12, 29.31], [26.55, 55.41, 8.09, 29.96]], "sc": [[27.98, 53.73, 8.29, 37.5], [26.89, 70.61, 8.35, 37.5], [27.05, 70.67, 8.32, 37.5], [27.83, 63.67, 8.29, 37.5], [27.95, 56.41, 8.61, 37.48], [27.58, 70.19, 8.29, 37.5], [29.43, 76.72, 8.33, 37.5], [28.09, 50.51, 8.58, 37.49], [28.39, 61.19, 8.48, 37.49], [28.11, 60.62, 8.34, 37.5], [26.78, 60.05, 8.24, 37.5], [27.04, 65.99, 8.33, 37.5], [28.08, 64.55, 8.55, 37.49], [28.05, 63.93, 8.52, 37.49]], "pp": [[25.68, 45.68, 7.58, 29.81], [24.68, 61.58, 7.66, 29.79], [24.82, 61.67, 7.61, 29.77], [25.54, 55.14, 7.57, 29.87], [25.66, 47.81, 7.94, 29.16], [25.31, 61.41, 7.57, 29.89], [27.01, 67.66, 7.62, 30.08], [25.78, 42.92, 7.9, 30.2], [26.06, 52.32, 7.78, 29.26], [25.8, 51.84, 7.68, 29.34], [24.58, 51.45, 7.54, 29.41], [24.82, 57.23, 7.64, 29.71], [25.77, 55.58, 7.89, 29.31], [25.74, 55.41, 7.8, 29.96]]}, "next": {"dd": [[32.85, 45.62, 10.85, 29.78], [31.69, 61.51, 10.92, 29.77], [32.11, 61.59, 10.89, 29.73], [32.4, 55.07, 10.86, 29.84], [32.78, 47.74, 11.16, 29.1], [32.57, 61.33, 10.86, 29.86], [34.44, 67.59, 10.9, 30.06], [33.08, 42.88, 11.14, 30.19], [33.29, 52.25, 11.04, 29.21], [33.05, 51.76, 10.9, 29.28], [31.65, 51.38, 10.81, 29.37], [32.0, 57.16, 10.89, 29.68], [32.86, 55.51, 11.11, 29.26], [32.92, 55.35, 11.08, 29.94]], "sc": [[34.68, 53.62, 11.44, 37.38], [33.46, 70.48, 11.5, 37.38], [33.9, 70.54, 11.47, 37.38], [34.21, 63.55, 11.45, 37.38], [34.61, 56.3, 11.76, 37.37], [34.39, 70.06, 11.45, 37.38], [36.36, 76.6, 11.48, 37.38], [34.92, 50.4, 11.74, 37.37], [35.15, 61.07, 11.63, 37.37], [34.9, 60.5, 11.49, 37.38], [33.42, 59.92, 11.4, 37.38], [33.78, 65.87, 11.48, 37.38], [34.69, 64.43, 11.7, 37.37], [34.76, 63.81, 11.67, 37.37]], "pp": [[31.85, 45.62, 10.49, 29.78], [30.72, 61.51, 10.57, 29.77], [31.13, 61.59, 10.52, 29.73], [31.41, 55.07, 10.48, 29.84], [31.78, 47.74, 10.84, 29.1], [31.58, 61.33, 10.48, 29.86], [33.39, 67.59, 10.53, 30.06], [32.07, 42.88, 10.8, 30.19], [32.28, 52.25, 10.69, 29.21], [32.05, 51.76, 10.58, 29.28], [30.69, 51.38, 10.44, 29.37], [31.02, 57.16, 10.54, 29.68], [31.86, 55.51, 10.79, 29.26], [31.92, 55.35, 10.7, 29.94]]}};
  const PAY = { dd: 'Direct Debit', sc: 'Pay on receipt (standard credit)', pp: 'Prepayment' };
  const row = (r) => ({ electricity: { unit: r[0], standing: r[1] }, gas: { unit: r[2], standing: r[3] } });
  const TARIFFS = {
    current: { id: 'gb-2026-q4', label: '1 Oct to 31 Dec 2026', shortLabel: 'Oct–Dec 2026', effectiveFrom: '2026-10-01', effectiveTo: '2026-12-31',
      electricity: { unit: 26.32, standing: 54.83 }, gas: { unit: 7.97, standing: 29.68 }, typicalAnnual: 1723 },
    next: { id: 'gb-2027-q1', label: '1 Jan to 31 Mar 2027', shortLabel: 'Jan–Mar 2027', effectiveFrom: '2027-01-01', effectiveTo: '2027-03-31',
      electricity: { unit: 32.69, standing: 54.77 }, gas: { unit: 10.96, standing: 29.65 }, typicalAnnual: 2166 },
    typicalUse: { electricityKwh: 2500, gasKwh: 9500, source: 'Ofgem TDCV, medium use, from 1 Jul 2026' },
    checked: '2026-12-05',
    REGIONS, RATES, GB, PAY,
    area: { region: 'gb', pay: 'dd' }
  };
  // GB average per payment method: simple mean of the 14 regions, as Ofgem does
  const gbAverage = (period, pay) => row(GB[period][pay]);
  TARIFFS.rateFor = function (period, region, pay) {
    if (region === 'gb' || region === 'ni') return gbAverage(period, pay);
    return row(RATES[period][pay][Number(region)]);
  };
  // Apply an area choice: overwrites the current/next rates every calculator reads
  TARIFFS.setArea = function (region, pay) {
    region = String(region);
    if (!PAY[pay]) pay = 'dd';
    if (!(region === 'gb' || region === 'ni' || (Number(region) >= 0 && Number(region) < REGIONS.length))) region = 'gb';
    TARIFFS.area = { region, pay };
    for (const p of ['current', 'next']) Object.assign(TARIFFS[p], TARIFFS.rateFor(p, region, pay));
  };
  TARIFFS.areaLabel = function () {
    const r = TARIFFS.area.region;
    const place = r === 'gb' ? 'GB average' : r === 'ni' ? 'Northern Ireland (GB average shown)' : REGIONS[Number(r)];
    return place + ', ' + PAY[TARIFFS.area.pay];
  };
  try {
    const saved = typeof localStorage !== 'undefined' && JSON.parse(localStorage.getItem('hma-area') || 'null');
    if (saved) TARIFFS.setArea(saved.region, saved.pay);
  } catch (e) { /* storage unavailable */ }

  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' });
  TARIFFS.today = today;
  TARIFFS.active = today >= TARIFFS.next.effectiveFrom ? 'next' : 'current';
  TARIFFS.stale = today > TARIFFS.next.effectiveTo;

  if (typeof module !== 'undefined' && module.exports) module.exports = TARIFFS;
  else root.HMA_TARIFFS = TARIFFS;
})(typeof window !== 'undefined' ? window : globalThis);
