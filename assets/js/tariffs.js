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

  // ---------- Economy 7 starting figures: [day p/kWh, night p/kWh, standing p/day], Direct Debit, no VAT on electricity ----------
  // There's no official Economy 7 average (Ofgem caps the total, suppliers choose the day/night split), so we use EDF's
  // Standard (Variable) Economy 7 prices by region. EDF's single-rate prices match the cap figures above exactly.
  //   Oct-Dec 2026: https://www.edfenergy.com/sites/default/files/2026-09/DM1903-STANDARD-VARIABLE-DEEMED-AND-WELCOME-OCT26-RATES.pdf
  //   Jan-Mar 2027: https://www.edfenergy.com/sites/default/files/2026-12/DM1903-Standard-%28Variable%29-Deemed-and-Welcome-Jan-27-rates.pdf
  // Rows follow REGIONS order. UPDATE EACH QUARTER with the price cap.
  TARIFFS.e7 = {
    source: 'EDF Standard (Variable) Economy 7, Direct Debit',
    current: [[32.499, 14.624, 45.128], [31.363, 14.113, 60.978], [31.384, 14.593, 61.134], [32.072, 15.074, 55.553], [32.46, 14.769, 47.747], [31.854, 14.812, 61.717], [34.262, 15.246, 67.019], [32.348, 15.041, 42.569], [33.073, 14.717, 52.482], [32.727, 14.727, 51.947], [31.106, 14.308, 51.021], [31.537, 14.349, 56.89], [33.656, 13.279, 55.8], [32.776, 14.585, 54.638]],
    next: [[40.866, 18.39, 45.024], [39.566, 17.804, 60.849], [39.86, 18.534, 60.991], [39.967, 18.784, 55.427], [40.766, 18.548, 47.641], [40.268, 18.724, 61.564], [42.916, 19.098, 66.884], [40.8, 18.971, 42.512], [41.526, 18.478, 52.41], [41.194, 18.537, 51.86], [39.357, 18.104, 50.926], [39.933, 18.169, 56.772], [42.189, 16.646, 55.712], [41.187, 18.328, 54.523]]
  };
  // Rates for a period and region ('gb' or 'ni' = simple mean of the 14 regions), rounded to 2dp
  TARIFFS.e7For = function (period, region) {
    const t = TARIFFS.e7[period === 'next' ? 'next' : 'current'];
    const r = region == null ? TARIFFS.area.region : String(region);
    const pick = r === 'gb' || r === 'ni' || !t[Number(r)] ? [0, 1, 2].map((k) => t.reduce((s, x) => s + x[k], 0) / t.length) : t[Number(r)];
    const r2 = (n) => Math.round(n * 100) / 100;
    return { day: r2(pick[0]), night: r2(pick[1]), standing: r2(pick[2]) };
  };

  // ---------- Pump prices: the starting figures on the car pages (people change them to what they pay) ----------
  // Set by the site owner on 9 Dec 2026. Change them here and every car page follows.
  TARIFFS.fuel = { petrol: 165, diesel: 185, set: '9 Dec 2026' };
  // Starting real-world fuel economy for each fuel, also set by the owner
  TARIFFS.mpg = { petrol: 35, diesel: 45 };
  // Typical mpg by engine size: HMRC's mean mpg (advisory fuel rates, 1 December 2026: petrol 50.7, 42.8, 27.2; diesel 55.7, 49.6, 36.6),
  // which comes from makers' figures, so we allow for real driving using more: 23.7% for petrol, 18.1% for diesel (European Commission, March 2024).
  // HMRC reviews its figures every March, June, September and December.
  // HMRC advisory fuel rates from 1 December 2026, in pence a business mile, for company cars. Same engine sizes. Reviewed 1 March, June, September, December.
  TARIFFS.companyMileage = { petrol: [16, 19, 29], diesel: [16, 18, 25], e: 7, ePublic: 15, set: '1 Dec 2026' };
  TARIFFS.mpgBySize = { petrol: [41, 35, 22], diesel: [47, 42, 31] };

  // ---------- Water: metered household charges per cubic metre, 2026/27 (1 April 2026 to 31 March 2027) ----------
  // From each company's 2026/27 charges scheme, as compiled by TariffTracker (Aug 2026). Spot-checked against the company's
  // own pages for Thames, Severn Trent, Northumbrian, Affinity, Yorkshire, Wessex, United Utilities and Bournemouth.
  // Yorkshire's sewerage includes its highway drainage charge (270.53p foul + 27.08p). UPDATE EVERY APRIL.
  // w = water supply £/m3; s = sewerage £/m3 (only for companies that do sewerage).
  TARIFFS.water = {
    year: '2026/27',
    companies: [
      ['anglian', 'Anglian Water', 2.9538, 2.5607],
      ['dcww', 'Dŵr Cymru Welsh Water', 1.9527, 2.7418],
      ['hafren', 'Hafren Dyfrdwy', 2.4247, 2.5404],
      ['northumbrian', 'Northumbrian Water', 1.6169, 1.6121],
      ['severn', 'Severn Trent', 2.5503, 1.6255],
      ['southern', 'Southern Water', 3.518, 3.545],
      ['sww', 'South West Water', 3.0158, 4.6858],
      ['thames', 'Thames Water', 2.7346, 1.4721],
      ['uu', 'United Utilities', 3.235, 2.275],
      ['wessex', 'Wessex Water', 3.0573, 3.1124],
      ['yorkshire', 'Yorkshire Water', 2.1838, 2.9761],
      ['affinity-c', 'Affinity Water (Central)', 1.7463, null],
      ['affinity-e', 'Affinity Water (East or Southeast)', 2.47, null],
      ['bournemouth', 'Bournemouth Water', 1.5511, null],
      ['bristol', 'Bristol Water', 1.8795, null],
      ['cambridge', 'Cambridge Water', 1.4373, null],
      ['essex', 'Essex & Suffolk Water', 2.067, null],
      ['portsmouth', 'Portsmouth Water', 1.1783, null],
      ['ses-n', 'SES Water (Northern)', 1.4678, null],
      ['ses-s', 'SES Water (Southern)', 1.811, null],
      ['sew', 'South East Water (Sussex or Kent)', 3.01, null],
      ['sew-ms', 'South East Water (Mid Southern)', 2.28, null],
      ['staffs', 'South Staffs Water', 1.7634, null]
    ]
  };
  TARIFFS.waterRate = (sup, sew) => {
    const c = Object.fromEntries(TARIFFS.water.companies.map((x) => [x[0], x]));
    if (!c[sup] || !c[sew] || c[sew][3] == null) return null;
    return Math.round((c[sup][2] + c[sew][3]) * 100) / 100;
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
