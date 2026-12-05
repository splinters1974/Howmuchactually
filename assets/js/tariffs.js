/*
 * Versioned tariff dataset. GB average, Direct Debit, Ofgem price cap.
 * Source: https://www.ofgem.gov.uk/your-energy-supply/your-energy-bill/energy-price-cap-unit-rates-and-standing-charges
 * Checked: 4 Dec 2026. Gas includes 5% VAT. Electricity carries 0% VAT 1 Oct 2026 to 30 Jun 2027.
 * Does not cover Northern Ireland. Regional rates differ: add per-region rows before launch.
 */
(function (root) {
  const TARIFFS = {
    current: {
      id: 'gb-dd-2026-q4',
      label: '1 Oct to 31 Dec 2026',
      shortLabel: 'Oct–Dec 2026',
      effectiveFrom: '2026-10-01',
      effectiveTo: '2026-12-31',
      electricity: { unit: 26.32, standing: 54.83 },
      gas: { unit: 7.97, standing: 29.68 },
      typicalAnnual: 1723
    },
    next: {
      id: 'gb-dd-2027-q1',
      label: '1 Jan to 31 Mar 2027',
      shortLabel: 'Jan–Mar 2027',
      effectiveFrom: '2027-01-01',
      effectiveTo: '2027-03-31',
      electricity: { unit: 32.69, standing: 54.77 },
      gas: { unit: 10.96, standing: 29.65 },
      typicalAnnual: 2166
    },
    typicalUse: { electricityKwh: 2500, gasKwh: 9500, source: 'Ofgem TDCV, medium use, from 1 Jul 2026' },
    checked: '2026-12-04'
  };
  // Which period applies today (UK dates as ISO strings compare correctly)
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' });
  TARIFFS.today = today;
  TARIFFS.active = today >= TARIFFS.next.effectiveFrom ? 'next' : 'current';
  TARIFFS.stale = today > TARIFFS.next.effectiveTo;
  if (typeof module !== 'undefined' && module.exports) module.exports = TARIFFS;
  else root.HMA_TARIFFS = TARIFFS;
})(typeof window !== 'undefined' ? window : globalThis);
