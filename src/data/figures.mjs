// Headline figures written into the page HTML at build time, so search engines and AI answers can quote a number
// without running the calculator. All worked out from the rates file and the calculators' own default assumptions.
import { createRequire } from 'node:module';
const T = createRequire(import.meta.url)('../../assets/js/tariffs.js');

const C = T.current, N = T.next;
const BOILER = 0.85, SCOP = 2.8;      // gas vs electric calculator defaults
const CHARGER = 0.85;                 // device charging calculator default
const pence = (x) => (x < 10 ? (Math.round(x * 10) / 10).toFixed(1) : String(Math.round(x))) + 'p';
const pounds = (x) => '£' + Math.round(x).toLocaleString('en-GB');

// Cost of one kWh of heat
export const HEAT = {
  now: { gas: pence(C.gas.unit / BOILER), elec: pence(C.electricity.unit), hp: pence(C.electricity.unit / SCOP) },
  jan: { gas: pence(N.gas.unit / BOILER), elec: pence(N.electricity.unit), hp: pence(N.electricity.unit / SCOP) },
  rateNow: { gas: C.gas.unit, elec: C.electricity.unit }, rateJan: { gas: N.gas.unit, elec: N.electricity.unit }
};

// Electric heater per hour at full power, and a month of 4 hours a day for 30 days
export const HEATER = Object.fromEntries([1, 2, 3].map((kw) => [kw + 'kW', {
  now: pence(kw * C.electricity.unit), jan: pence(kw * N.electricity.unit),
  monthNow: pounds(kw * 4 * 30 * C.electricity.unit / 100), monthJan: pounds(kw * 4 * 30 * N.electricity.unit / 100)
}]));

// One full charge, from the device calculator's typical batteries
const charge = (wh, p) => pence(wh / CHARGER / 1000 * p);
export const CHARGE = {
  phone: { wh: 15, now: charge(15, C.electricity.unit), jan: charge(15, N.electricity.unit), yearJan: '£' + (15 / CHARGER / 1000 * N.electricity.unit / 100 * 365).toFixed(2) },
  tablet: { wh: 30, now: charge(30, C.electricity.unit), jan: charge(30, N.electricity.unit) }
};

// Typical bill, Direct Debit, GB average
export const BILL = {
  now: pounds(C.typicalAnnual), jan: pounds(N.typicalAnnual), rise: pounds(N.typicalAnnual - C.typicalAnnual),
  month: pounds((N.typicalAnnual - C.typicalAnnual) / 12), pct: Math.round((N.typicalAnnual / C.typicalAnnual - 1) * 100) + '%'
};
