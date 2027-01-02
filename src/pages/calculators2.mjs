import { calcPage, rateField, field, periodTable } from '../lib/layout.mjs';
import { HEAT, HEATER, CHARGE, BILL } from '../data/figures.mjs';
import { byId } from '../data/calculators.mjs';
import { exTable } from '../lib/tables.mjs';
import { createRequire } from 'node:module';
const TARIFFS = createRequire(import.meta.url)('../../assets/js/tariffs.js');
const E7 = TARIFFS.e7For('current', 'gb');
const E = createRequire(import.meta.url)('../../assets/js/engine.js');
// Solar headline figures: typical use, every region and every pattern of being home, at both the October and January price caps
const SOL = (() => {
  const all = ['current', 'next'].flatMap((k) => [950, 850, 800, 750].map((region) => E.solarYield({ region })).flatMap((y) => ['home', 'half', 'out'].map((home) => {
    const o = { kwp: E.SOLAR.kwp, yieldPerKwp: y, useKwh: 2500, home, importPence: TARIFFS[k].electricity.unit, exportPence: 12 };
    return { ...E.solarPlan({ ...o, batteryKwh: E.SOLAR.batteryKwh }), big: E.solarPlan({ ...o, batteryKwh: 10 }).smartExtra };
  })));
  const pay = all.map((r) => E.SOLAR.cost / r.panels.total), ex = all.map((r) => r.extra), fl = ex.map((x) => E.SOLAR.batteryCost / x), sm = all.map((r) => E.batteryPrice(10) / r.big), ten = (x) => '£' + Math.round(x / 10) * 10;
  const yr = (f, a) => Math.round(f(...a));
  return { fLo: yr(Math.min, fl), fHi: yr(Math.max, fl), sLo: yr(Math.min, sm), sHi: yr(Math.max, sm), lo: Math.round(Math.min(...pay)), hi: Math.round(Math.max(...pay)), bLo: ten(Math.min(...ex)), bHi: ten(Math.max(...ex)) };
})();

// ---------- Phone charging: worked examples at January's price ----------
// Battery sizes in Wh from Macworld (18 September 2026), SIM-tray versions, which are the ones sold in the UK
const IPHONES = [['iPhone 18 Pro Max', 21.06], ['iPhone 18 Pro', 15.86], ['iPhone 17e', 15.6], ['iPhone 17 Pro Max', 18.75], ['iPhone 17 Pro', 15.53], ['iPhone 17', 14.5], ['iPhone Air', 12.4], ['iPhone 16 Pro Max', 18], ['iPhone 16 Pro', 13.8], ['iPhone 16 Plus', 18], ['iPhone 16', 13.7], ['iPhone 16e', 15.55], ['iPhone 15 Pro Max', 17.11], ['iPhone 15 Pro', 12.7], ['iPhone 15', 12.98], ['iPhone 14', 12.68], ['iPhone 13', 12.41], ['iPhone 12', 10.78], ['iPhone SE (3rd generation)', 7.82]];
// Typical capacities in mAh from Samsung UK's battery guide (read 30 December 2026). The Fold8 is 4,800mAh: the UK page has a typing slip (48000), other Samsung pages have it right.
// The S25 FE is left out because Samsung's own pages disagree about it.
const GALAXY = [['Galaxy S26 Ultra', 5000], ['Galaxy S26+', 4900], ['Galaxy S26', 4300], ['Galaxy S26 FE', 4900], ['Galaxy S25 Ultra', 5000], ['Galaxy S25+', 4900], ['Galaxy S25', 4000], ['Galaxy S25 Edge', 3900], ['Galaxy S24 Ultra', 5000], ['Galaxy S24+', 4900], ['Galaxy S24', 4000], ['Galaxy S23 Ultra', 5000], ['Galaxy S23', 3900], ['Galaxy S22', 3700], ['Galaxy A57, A56, A55 or A54', 5000], ['Galaxy A37, A36, A35 or A34', 5000], ['Galaxy A27', 5000], ['Galaxy A18, A17, A16 or A15', 5000], ['Galaxy Z Fold8', 4800], ['Galaxy Z Fold7', 4400], ['Galaxy Z Flip8', 4300], ['Galaxy Z Flip7', 4300], ['Galaxy Z Flip6', 4000]];
// Battery sizes in Wh from Apple's UK spec pages (read 1 January 2027). Older iPads from Apple Support's UK spec pages.
const IPADS = [['iPad Pro 13-inch (M5)', 38.99], ['iPad Pro 11-inch (M5)', 31.29], ['iPad Air 13-inch', 36.59], ['iPad Air 11-inch', 28.93], ['iPad (A16)', 28.93], ['iPad mini', 18.9], ['iPad (10th generation)', 28.6], ['iPad (9th generation)', 32.4]];
// Typical capacities in mAh from Samsung (read 1 January 2027)
const TABS = [['Galaxy Tab S11 Ultra', 11600], ['Galaxy Tab S11', 8400], ['Galaxy Tab S10 FE+', 10090], ['Galaxy Tab S10 FE', 8000], ['Galaxy Tab A11+', 7040]];
const LAPTOPS = [['MacBook Pro 16-inch', 100], ['MacBook Pro 14-inch', 72.4], ['MacBook Air 15-inch', 66.5], ['MacBook Air 13-inch', 53.8], ['MacBook Neo', 36.5]];
const mahToWh = (mah) => Math.round(mah * 3.85 / 100) / 10;
const NP = TARIFFS.next.electricity.unit;
const pp = (x) => (Math.round(x * 100) / 100).toFixed(2) + 'p';
const chargeRow = (wh, eff = 0.85) => { const c = wh / eff / 1000 * NP; return { c, each: pp(c), month: c * 365 / 12 < 100 ? Math.round(c * 365 / 12) + 'p' : '£' + (c * 365 / 1200).toFixed(2), year: '£' + (c * 365 / 100).toFixed(2) }; };
const PH = (() => { const r = chargeRow(14.5); return { ...r, year: '£' + Math.round(r.c * 3.65), kwh: (14.5 / 0.85 / 1000).toFixed(3), kwhYear: Math.round(14.5 / 0.85 / 1000 * 365) }; })();
const IPAD = chargeRow(28.93), MBA = chargeRow(53.8);
function padTables() {
  const row = ([label, w]) => { const r = chargeRow(w); return [label, `${w}Wh`, r.each, r.month, r.year]; };
  const heads = (x) => [x, 'Battery', 'Per charge', 'A month', 'A year'];
  const desk = 30 * 8 / 1000 * NP;
  return `<h2 id="ipad-costs">What it costs to charge an iPad</h2>
    <p>A full charge of a standard iPad costs about ${IPAD.each}. That's roughly twice as much as a phone, because the battery is about twice the size. These are full charges from empty, once a day, at the price cap rate from 1 January 2027 (${NP}p a kWh). If you only charge yours every other day, halve the month and year figures.</p>
    ${exTable('Cost to charge an iPad per charge, month and year', heads('iPad'), IPADS.map(row))}
    <h2 id="samsung-tablet-costs">What it costs to charge a Samsung tablet</h2>
    <p>A Galaxy Tab costs about the same as an iPad of a similar size. These are full charges once a day, at the same price.</p>
    ${exTable('Cost to charge a Samsung Galaxy Tab per charge, month and year', heads('Tablet'), TABS.map(([n, mah]) => row([n, mahToWh(mah)])))}
    <h2 id="laptop-costs">What it costs to charge a MacBook or laptop</h2>
    <p>A full charge of a 13-inch MacBook Air costs about ${MBA.each}. For any other laptop, look for the battery size in Wh in its specs and use the nearest row.</p>
    ${exTable('Cost to charge a MacBook or laptop per charge, month and year', heads('Laptop'), [...LAPTOPS, ['Any laptop, 40Wh battery', 40], ['Any laptop, 60Wh battery', 60]].map(row))}
    <p>That's for filling the battery. If you work with it plugged in all day, it costs a bit more, because it's running as well as charging. A laptop drawing 30W for eight hours, for example, would cost about ${pp(desk)} a day.</p>`;
}
function phoneTables() {
  const wh = Object.fromEntries(IPHONES);
  const row = (label, w) => { const r = chargeRow(w); return [label, `${w}Wh`, r.each, r.month, r.year]; };
  const w = chargeRow(14.5, 0.6), c = chargeRow(14.5);
  return `${padTables()}
    <h2 id="iphone-costs">What it costs to charge each iPhone</h2>
    <p>These are full charges from empty, once a day, at the price cap rate from 1 January 2027 (${NP}p a kWh), with a cable.</p>
    ${exTable('Cost to charge an iPhone per charge, month and year', ['Phone', 'Battery', 'Per charge', 'A month', 'A year'], ['iPhone 18 Pro Max', 'iPhone 17 Pro Max', 'iPhone 18 Pro', 'iPhone 17', 'iPhone 16', 'iPhone 15', 'iPhone 13', 'iPhone SE (3rd generation)'].map((n) => row(n, wh[n])))}
    <h2 id="samsung-costs">What it costs to charge a Samsung Galaxy</h2>
    <p>A Samsung costs about the same as an iPhone. These are also full charges once a day, with a cable. Most Galaxy A phones have the same size battery as the S26 Ultra, so they cost the same to charge.</p>
    ${exTable('Cost to charge a Samsung Galaxy per charge, month and year', ['Phone', 'Battery', 'Per charge', 'A month', 'A year'], [['Galaxy S26 Ultra'], ['Galaxy S26+'], ['Galaxy S26'], ['Galaxy S25'], ['Galaxy S23'], ['Galaxy A57, A37 or A17', 5000], ['Galaxy Z Fold8'], ['Galaxy Z Flip8']].map(([n, x]) => row(n, mahToWh(x || Object.fromEntries(GALAXY)[n]))))}
    <h2>Got a different phone? Go by the battery size</h2>
    <p>Phone batteries are usually quoted in milliamp hours (mAh). To turn that into watt-hours (Wh), multiply by about 3.85 and divide by 1,000. So a 5,000mAh battery, common on Android phones, holds about 19Wh.</p>
    ${exTable('Cost to charge a phone by battery size', ['Battery', 'In Wh', 'Per charge', 'A month', 'A year'], [3000, 4000, 5000, 6000].map((m) => { const x = mahToWh(m); return row(m.toLocaleString('en-GB') + 'mAh', x); }))}
    <h2 id="overnight">Does charging overnight cost more?</h2>
    <p>No, it costs about the same as charging during the day. Once the battery is full, the phone or iPad takes very little. Even if it went on drawing a full watt for six hours after that, it would add about ${pp(6 / 1000 * NP)} a night. It only costs less overnight if you're on a tariff with a cheaper night rate, like <a href="../economy-7/">Economy 7</a>.</p>
    <h2>Cable or wireless, and where the electricity goes</h2>
    <p>Your meter counts what the charger draws, which is a bit more than what reaches the battery. We assume 85% gets there through a cable. Wireless charging wastes more. If only 60% got through, an iPhone 17 would cost ${w.each} a charge instead of ${c.each}, or ${w.year} a year instead of ${c.year}.</p>
    <p>So there's very little to save here. If you want to bring your bill down, look at <a href="../home-running-costs/">what costs most in your home</a>, check any plug-in gadget with the <a href="../appliance-running-costs/">appliance calculator</a>, or see <a href="../electric-heater-running-costs/">what an electric heater costs to run</a>.</p>`;
}

// ---------- Showers: worked examples at January's price, with the calculator's own starting figures ----------
const SHP = { elecPence: TARIFFS.next.electricity.unit, gasPence: TARIFFS.next.gas.unit };
const WATER_M3 = 4.21; // Thames Water 2026/27, clean and waste, the calculator's default
const pence0 = (x) => (x < 1 ? Math.round(x * 100) + 'p' : '£' + x.toFixed(2));
const shw = (type, mins, o = {}) => E.showerCost({ type, mins, ...SHP, water: WATER_M3, ...o });
const SH = (() => { const o = {}; for (const t of ['e', 'g']) for (const n of [5, 10, 15]) { o[t + n] = pence0(shw(t, n).total); o[t + n + 'n'] = pence0(shw(t, n).energy); } o.eYear = '£' + Math.round(shw('e', 10).total * 14 * 52 / 10) * 10; return o; })();
// A full bath: 80 litres (Consumer Council for Water), warmed by the same 30°C as our showers
function bathTable() {
  const c = (o) => pence0(shw(o.type, 1, { flow: 80, water: WATER_M3, ...o }).total);
  return `<h2 id="bath">How much does a bath cost, and is a shower cheaper?</h2>
    <p>A full bath takes about 80 litres, so heated by a gas boiler it costs about ${c({ type: 'g', water: 0 })} without a water meter, or ${c({ type: 'g' })} with one. A ten-minute shower at 9 litres a minute uses 90 litres, which is slightly more. So a short shower is cheaper than a bath, but a long one isn't.</p>
    ${exTable('Cost of a full bath, by how the water is heated', ['One full bath (80 litres)', 'No water meter', 'On a water meter'], [['Gas boiler', c({ type: 'g', water: 0 }), c({ type: 'g' })], ['Electric immersion heater, normal rate', c({ type: 'i', water: 0 }), c({ type: 'i' })]])}`;
}
function showerTables() {
  const pounds = (x) => '£' + Math.round(x).toLocaleString('en-GB');
  const mins = [5, 10, 15];
  const house = (t, label) => mins.map((n) => { const c = shw(t, n).total; return [`${label}, ${n} minutes`, '£' + (c * 2).toFixed(2), pounds(c * 14 * 52 / 12), pounds(c * 14 * 52)]; });
  const kw = (k) => pence0(shw('e', 10, { kw: k }).energy), fl = (x) => pence0(shw('g', 10, { flow: x }).total);
  return `<h2 id="examples">What a 5, 10 or 15-minute shower costs</h2>
    <p>These use the price cap from 1 January 2027 (electricity ${SHP.elecPence}p a kWh, gas ${SHP.gasPence}p), a 9.5kW electric shower, and a mixer shower running at 9 litres a minute from a gas boiler that's 85% efficient. The water is warmed by 30°C and costs £${WATER_M3} a cubic metre.</p>
    ${exTable('Cost of one shower, electric and gas-heated', ['One shower', 'Electric, no water meter', 'Electric, on a meter', 'Gas boiler, no water meter', 'Gas boiler, on a meter'], mins.map((n) => [`${n} minutes`, pence0(shw('e', n).energy), pence0(shw('e', n).total), pence0(shw('g', n).energy), pence0(shw('g', n).total)]))}
    <h2>What that adds up to for a household</h2>
    <p>This is for two showers a day (14 a week) in a home with a water meter.</p>
    ${exTable('Household shower costs a day, month and year', ['Two showers a day', 'A day', 'A month', 'A year'], [...house('e', 'Electric'), ...house('g', 'Gas boiler')])}
    <h2>What makes a shower cost more</h2>
    <ul><li><strong>The power of an electric shower.</strong> Ten minutes costs ${kw(7.5)} in electricity at 7.5kW and ${kw(10.5)} at 10.5kW. The stronger one also uses more water.</li>
    <li><strong>The flow of a mixer shower.</strong> On a gas boiler and a water meter, ten minutes costs ${fl(6)} with a 6-litre-a-minute shower head, ${fl(9)} at 9 litres and ${fl(15)} at 15 litres, which is power shower territory.</li>
    <li><strong>Your energy prices.</strong> If you're <a href="../fixed-vs-variable-energy/">on a fixed deal</a>, your prices may differ from the cap, so use the ones on your bill.</li>
    <li><strong>Your water company.</strong> Prices per cubic metre vary a lot around the country, and you only pay by the litre if you have a meter.</li></ul>
    <p>To see where showers sit in your whole bill, try <a href="../home-running-costs/">what your home costs to run</a>. It's also worth checking <a href="../gas-vs-electric-heating/">whether gas or electric heat is cheaper</a>.</p>`;
}

// January's rise by region, typical home, Direct Debit. Plain HTML so search engines and AI answers can read it without running the calculator.
function regionTable() {
  const year = (r) => (r[0] * 2500 + r[1] * 365 + r[2] * 9500 + r[3] * 365) / 100;
  const gbp = (n) => '£' + Math.round(n).toLocaleString('en-GB');
  const rows = TARIFFS.REGIONS.map((name, i) => {
    const a = year(TARIFFS.RATES.current.dd[i]), b = year(TARIFFS.RATES.next.dd[i]);
    return { name, a, b };
  }).sort((x, y) => x.name.localeCompare(y.name));
  const the = (n) => (/Midlands$/.test(n) ? 'the ' + n : n);
  const rises = rows.map((r) => Math.round((r.b - r.a) / 12));
  const lo = Math.min(...rises), hi = Math.max(...rises);
  const dear = rows.reduce((m, r) => (r.b > m.b ? r : m)), cheap = rows.reduce((m, r) => (r.b < m.b ? r : m));
  return `<h2 id="by-region">January's rise in each region</h2>
    <p>This is what a typical home paying by Direct Debit would pay over a year at each set of prices, using 2,500 kWh of electricity and 9,500 kWh of gas. The rise is much the same everywhere, ${lo === hi ? `about £${lo}` : `between £${lo} and £${hi}`} a month. What differs more is the bill itself: at January's prices it's highest in ${the(dear.name)} (${gbp(dear.b)} a year) and lowest in ${the(cheap.name)} (${gbp(cheap.b)}). Your region is the one your electricity network covers, which isn't always the same as the county you live in. If you're not sure, choose your area in the calculator above.</p>
    <div class="table-scroll"><table class="period-table num region-table"><caption class="sr-only">Typical yearly energy bill by region, October to December 2026 prices against January to March 2027 prices</caption><thead><tr><th scope="col">Region</th><th scope="col">Oct–Dec prices</th><th scope="col">Jan–Mar prices</th><th scope="col">Extra a month</th></tr></thead>
    <tbody>${rows.map((r) => `<tr><th scope="row">${r.name}</th><td>${gbp(r.a)}</td><td>${gbp(r.b)}</td><td>${gbp((r.b - r.a) / 12)}</td></tr>`).join('')}
    <tr class="total-row"><th scope="row">Great Britain average</th><td>£${TARIFFS.current.typicalAnnual.toLocaleString('en-GB')}</td><td>£${TARIFFS.next.typicalAnnual.toLocaleString('en-GB')}</td><td>${gbp((TARIFFS.next.typicalAnnual - TARIFFS.current.typicalAnnual) / 12)}</td></tr></tbody></table></div>
    <p class="hint">Worked out from Ofgem's price cap rates for each region and rounded to the nearest pound. The yearly figures imagine each set of prices lasting a whole year. Northern Ireland isn't covered by the price cap.</p>`;
}


// Unit rates and standing charges for both sets of prices. Filled from the cap for the chosen area and payment method;
// people can overwrite them with a fixed deal or a quote. Defaults are the GB Direct Debit rates so the page works without JavaScript.
function priceBoxes() {
  const set = (k, t, legend, hint) => `<fieldset class="price-group"><legend>${legend}</legend>${hint ? `<p class="hint" style="margin-top:0">${hint}</p>` : ''}
      <p class="fuel-label" aria-hidden="true">Electricity</p><div class="form-row">${field(k + '-eu', '<span class="sr-only">Electricity </span>Unit rate', t.electricity.unit, 'p/kWh', { step: 0.01 })}${field(k + '-es', '<span class="sr-only">Electricity </span>Standing charge', t.electricity.standing, 'p/day', { step: 0.01 })}</div>
      <p class="fuel-label" aria-hidden="true">Gas</p><div class="form-row">${field(k + '-gu', '<span class="sr-only">Gas </span>Unit rate', t.gas.unit, 'p/kWh', { step: 0.01 })}${field(k + '-gs', '<span class="sr-only">Gas </span>Standing charge', t.gas.standing, 'p/day', { step: 0.01 })}</div></fieldset>`;
  return `<fieldset class="price-boxes"><legend>Your prices</legend><p class="hint" style="margin-top:0" data-out="price-hint">We've filled these in from the price cap for your area and how you pay. On a fixed deal, or got a quote? Put those prices in instead. They're on your bill or the quote, including VAT.</p>
      ${set('now', TARIFFS.current, 'What you paid before', "October to December's price cap to start with. Comparing a quote? Put the prices you pay now here.")}
      ${set('new', TARIFFS.next, 'What you pay since January', "January's price cap to start with. To check a quote or a new deal, put its prices here.")}
      <button type="button" class="link-btn" data-cap-reset hidden>Go back to price cap prices</button></fieldset>`;
}

// Heat pump: worked figures at January's prices for the page's tables and headline
const hpPounds = (n) => '£' + (Math.round(n / 10) * 10).toLocaleString('en-GB');
const HP_STAND = 365 * TARIFFS.next.gas.standing / 100;
const hpCase = (o = {}, fuel = 'gas') => {
  const H = E.HEAT_PUMP, gasKwh = E.homeGasUse(o), heat = gasKwh * H.boiler / 100;
  const price = { gas: TARIFFS.next.gas.unit, oil: H.oilPpl / H.oilKwh, lpg: H.lpgPpl / H.lpgKwh, elec: TARIFFS.next.electricity.unit }[fuel];
  const base = { fuelKwh: fuel === 'elec' ? heat : gasKwh, effPct: fuel === 'elec' ? 100 : H.boiler, elecPence: TARIFFS.next.electricity.unit, fuelPence: price, standing: fuel === 'gas' ? HP_STAND : 0 };
  const p = E.heatPumpPlan(base), g = E.heatPumpPlan({ ...base, scop: H.goodScop });
  const t = E.heatPumpPlan({ ...base, elecPence: base.elecPence * (1 - H.tariffCut) }), gt = E.heatPumpPlan({ ...base, elecPence: base.elecPence * (1 - H.tariffCut), scop: H.goodScop });
  return { gasKwh, p, g, t, gt, now: hpPounds(p.now), hp: hpPounds(p.hp), good: hpPounds(g.hp) };
};
const hpBack = (plan) => { const H = E.HEAT_PUMP, b = E.heatPumpPayback({ install: H.cost, grant: 7500, newBoiler: H.newBoiler, saving: plan.saving }), y = (n) => `${Math.round(n)} years`; return { worn: y(b.wornOut), works: y(b.works) }; };
const HP = { ...hpBack(hpCase().p), gas: hpCase(), oil: hpCase({}, 'oil'), standing: '£' + Math.round(HP_STAND) };
function heatPumpTables() {
  const heads = (x) => [x, 'Gas used', 'Gas boiler', 'Heat pump', 'Heat pump, fitted well'];
  const row = (label, o) => { const c = hpCase(o); return [label, c.gasKwh.toLocaleString('en-GB') + ' kWh', c.now, c.hp, c.good]; };
  const back = (label, fuel) => { const c = hpCase({}, fuel), H = E.HEAT_PUMP, up = H.cost - E.heatPumpGrant({ fuel, date: new Date('2027-01-01') }); const y = (u) => { const n = Math.round(u / c.p.saving); return c.p.saving <= 0 ? 'Never' : n > 25 ? 'Over 25 years' : n < 1 ? 'Under a year' : `${n} year${n > 1 ? 's' : ''}`; }; return [label, c.now, c.hp, y(up), fuel === 'elec' ? 'Not needed' : y(Math.max(0, up - H.newBoiler))]; };
  return `<h2 id="home">What would a heat pump cost to run in a home like yours?</h2>
    <p>These are yearly costs at January to March 2027 prices (electricity ${TARIFFS.next.electricity.unit}p a kWh, gas ${TARIFFS.next.gas.unit}p). The gas figures include the standing charge, and the heat pump figures assume you've come off gas.</p>
    ${exTable('Yearly cost of a gas boiler and a heat pump by type of home', heads('Home'), [row('Two-bed flat', { type: 'flat', beds: 2 }), row('Two-bed terrace', { type: 'mid', beds: 2 }), row('Three-bed terrace', { type: 'mid' }), row('Three-bed semi', {}), row('Three-bed bungalow', { type: 'bung' }), row('Four-bed detached', { type: 'det', beds: 4 })])}
    <h2 id="tariff">How much does a heat pump tariff save?</h2>
    <p>Several suppliers sell electricity at a lower price at set times of day to homes with a heat pump. Cosy Octopus, for example, charges 51% less than its daytime price for eight hours a day, but 50% more from 4pm to 7pm. This is a typical three-bed semi coming off gas, where the boiler costs ${HP.gas.now} a year.</p>
    ${exTable('Heat pump running cost and payback by tariff and how well it is fitted', ['Heat pump and tariff', 'A year', 'Saves against gas', 'Pays back if your boiler needs replacing', 'If your boiler still works'], [['Typical, normal tariff', 'p'], ['Typical, heat pump tariff', 't'], ['Fitted well, normal tariff', 'g'], ['Fitted well, heat pump tariff', 'gt']].map(([l, k]) => { const x = hpCase()[k], b = hpBack(x); return [l, hpPounds(x.hp), hpPounds(x.saving), b.worn, b.works]; }))}
    <p>We've assumed a heat pump tariff makes its electricity ${Math.round(E.HEAT_PUMP.tariffCut * 100)}% cheaper on average, which is our own estimate. It's in line with Octopus's figures for 2026: customers with its own heat pump saved £220 a year against gas on its heat pump tariff, and £69 on its standard one. If you do most of your heating at the dearer times, you could save nothing.</p>
    <h2 id="old-house">Is a heat pump worth it in an old house?</h2>
    <p>Older homes cost more to heat, whatever you heat them with. But research for the government in 2026 found no clear link between the age or insulation of a home and how efficient its heat pump is. What matters more is whether it's designed and set up well. This is a three-bed semi built at different times.</p>
    ${exTable('Yearly cost of a gas boiler and a heat pump in a three-bed semi by age', heads('Built'), [['Before 1919', 0], ['1919 to 1944', 1], ['1945 to 1982', 2], ['1983 to 1999', 3], ['2000 or later', 4]].map(([l, age]) => row(l, { age })))}
    <h2 id="payback">How long does a heat pump take to pay back?</h2>
    <p>It depends most on what you heat with now, and whether your boiler needs replacing anyway. This is a typical three-bed semi in England or Wales, with a heat pump costing £${E.HEAT_PUMP.cost.toLocaleString('en-GB')} before the grant. We've used £${E.HEAT_PUMP.newBoiler.toLocaleString('en-GB')} for a new boiler.</p>
    ${exTable('Heat pump payback by current heating', ['You heat with', 'Now, a year', 'Heat pump, a year', 'Pays back in', 'If your boiler needs replacing'], [back('Gas', 'gas'), back('Oil', 'oil'), back('LPG', 'lpg'), back('Electric heaters', 'elec')])}
    <p>The oil and LPG rows use the £9,000 grant, which is for homes with no mains gas connection and runs until March 2027. Electric heaters are at the normal daytime price. Storage heaters on a cheap night rate cost less to run than that, so the saving would be smaller. If you don't already have radiators and pipes, fitting them costs extra too, so the payback would be longer than it looks here.</p>`;
}

// Years to pay back in the roof tables' example, by the way the roof faces
const ROOF = (facing) => Math.round(E.SOLAR.cost / E.solarPlan({ kwp: E.SOLAR.kwp, useKwh: 2500, home: 'half', importPence: NP, exportPence: 12, yieldPerKwp: E.solarYield({ facing }) }).panels.total);
// Solar: how the roof changes the answer, for a typical home in the Midlands at January's price
function roofTables() {
  const base = { kwp: E.SOLAR.kwp, useKwh: 2500, home: 'half', importPence: NP, exportPence: 12 };
  const row = (label, o) => { const y = E.solarYield(o), r = E.solarPlan({ ...base, yieldPerKwp: y }); return [label, (Math.round(r.gen / 10) * 10).toLocaleString('en-GB') + ' kWh', '£' + Math.round(r.panels.total), Math.round(E.SOLAR.cost / r.panels.total) + ' years']; };
  const heads = (x) => [x, 'Power a year', 'Better off a year', 'Pays back in'];
  return `<h2 id="roof">How much does your roof change the answer?</h2>
    <p>These are for a typical home in the Midlands with 10 panels (4.5kWp) costing £${E.SOLAR.cost.toLocaleString('en-GB')}, no battery, and electricity at ${NP}p a kWh. You use 2,500 kWh a year and get paid 12p for each unit you sell.</p>
    ${exTable('Solar panel payback by the way the roof faces', heads('Roof faces'), [['South', 's'], ['South-east or south-west', 'se'], ['Flat roof', 'flat'], ['East or west', 'e'], ['North-east or north-west', 'ne'], ['North', 'n']].map(([l, facing]) => row(l, { facing })))}
    <p>An east or west-facing roof makes about ${Math.round((1 - E.SOLAR.facing.e) * 100)}% less than a south-facing one, but payback stretches by less than that, because what you lose is mostly power you'd have sold cheaply.</p>
    <h3 id="shade-table">And shade?</h3>
    <p>Shade matters more than direction. This is the same home with a roof facing south-east or south-west.</p>
    ${exTable('Solar panel payback by how much shade the roof gets', heads('Shade'), [['None, or very little', 'none'], ['Some: part of the day', 'some'], ['Quite a lot: about half the day', 'lot'], ['Most of the day', 'heavy']].map(([l, shade]) => row(l, { shade })))}
    <p>If only one or two panels are in shade, ask installers about optimisers or microinverters, which stop a shaded panel holding back the others.</p>`;
}

const head = (tag = 'At 26.32p/kWh') => `<span class="tag" data-out="rate-label">${tag}</span><p class="verdict" data-out="verdict">–</p>`;
const ext = (href, text) => `<li><a href="${href}" rel="noopener">${text}</a></li>`;
const sel = (id, label, opts, hint = '') => `<div><label for="${id}">${label}</label><select id="${id}"${hint ? ` aria-describedby="${id}-hint"` : ''}>${opts.map(([v, t, s]) => `<option value="${v}"${s ? ' selected' : ''}>${t}</option>`).join('')}</select>${hint ? `<p class="hint field-hint" id="${id}-hint">${hint}</p>` : ''}</div>`;
const rowsBox = (attr) => `<div class="row-list" ${attr}></div>`;

export const pages2 = [

// ENERGY BILL INCREASE
calcPage({
  calc: byId['energy-bill-increase'], crumb: 'Energy bill increase', script: 'calcs/bill.js',
  title: 'How much has my energy bill gone up in January 2027? UK calculator',
  description: 'Bills rose 26% on 1 January, about £443 a year for a typical home. See your own bill at October 2026 and January 2027 price cap rates for your region and payment method, for the year and for the January to March quarter.',
  h1: 'How much has my energy bill gone up?',
  answer: "<strong>For a typical home paying by Direct Debit, energy went up from £1,723 to £2,166 a year on 1 January. That's about £37 more a month.</strong> Your own rise depends on how much you use, where you live and how you pay. Got a quote for a new deal? Put its prices in to compare.",
  photo: 'photo-smart-meter-720', photoAlt: 'Smart energy display on a kitchen worktop',
  inputs: `<fieldset><legend>Your yearly use</legend><p class="hint" style="margin-top:0">We've started you off with a typical home. Your annual statement or your supplier's app will show how much you really use, in kWh.</p>
      <div class="form-row">${field('e', 'Electricity', 2500, 'kWh', { step: 50 })}${field('g', 'Gas', 9500, 'kWh', { step: 50 })}</div>
      <label class="check"><input type="checkbox" id="nogas"> My home doesn't have gas</label></fieldset>
    <fieldset><legend>Your January to March use</legend><p class="hint" style="margin-top:0">To start with, we've used a quarter of your yearly figure. Most homes use a lot more in winter, though, so if you've got last winter's bill, put those numbers in instead.</p>
      <div class="form-row">${field('qe', 'Electricity', 625, 'kWh', { step: 10 })}${field('qg', 'Gas', 2375, 'kWh', { step: 10 })}</div></fieldset>
    ${priceBoxes()}`,
  result: `<span class="tag" data-out="area">GB average, Direct Debit</span><p class="verdict" data-out="verdict">–</p>
    <p class="check-note" data-out="check" role="status"></p>
    <div class="cost-split num"><div><div class="label" data-out="l-before">A year at last year's prices</div><div class="val" data-out="before">–</div></div><div><div class="label" data-out="l-after">A year at January's prices</div><div class="val" data-out="after">–</div></div></div>
    <table class="period-table num"><thead><tr><th scope="col">Per year</th><th scope="col" data-out="h-before">Oct–Dec</th><th scope="col" data-out="h-after">Jan–Mar</th><th scope="col">Change</th></tr></thead><tbody data-out="table"></tbody></table>
    <h2 style="margin:18px 0 6px;font-size:1rem">What you'll pay from January to March</h2>
    <div class="cost-split num"><div><div class="label" data-out="lq-before">At last year's prices</div><div class="val" data-out="q-old">–</div></div><div><div class="label" data-out="lq-after">At January's prices</div><div class="val" data-out="q-new">–</div></div></div>
    <div class="result-panel" style="margin-top:10px" data-out="q-diff"></div>
    <div class="result-panel" style="margin-top:10px"><strong>Finding this hard to pay?</strong> Speak to your supplier before you miss a payment. You can ask for:
      <ul style="margin:8px 0;padding-left:20px"><li>a payment plan you can afford</li><li>a payment break, or lower payments for a while</li><li>help from its hardship fund, if it has one</li></ul>
      Citizens Advice will help you for free. <a href="https://www.ofgem.gov.uk/information-consumers/energy-advice-households/getting-help-if-you-cant-afford-your-energy-bills" rel="noopener">Ofgem lists who to call</a>.</div>`,
  extra: regionTable(),
  changes: `<ul><li>If you're on a fixed deal, your prices didn't change on 1 January. Put your fixed prices in both sets of boxes, or <a href="../fixed-vs-variable-energy/">see whether fixing now would help</a>.</li><li>The yearly figure imagines January's prices lasting all year, which they may not. The January to March figure is closer to what you'll really pay this winter.</li><li>The price cap doesn't cover Northern Ireland, so if you live there, use the prices from your supplier.</li></ul>`,
  method: "<p>For each fuel, we multiply the kWh you use by the price per kWh, then add the daily standing charge for every day of the year. For January to March, we do the same with your winter use and 90 days of standing charges. We start with Ofgem's price cap for your area and how you pay, and you can swap in your own prices or a quote. Gas includes 5% VAT. Electricity has no VAT from 1 October 2026 to 30 June 2027.</p>",
  sources: ext('https://www.ofgem.gov.uk/sites/default/files/2026-11/energy-price-cap-levels-1-January-to-31-March-2027.pdf', 'Ofgem: price cap levels by region, 1 January to 31 March 2027') + ext('https://www.ofgem.gov.uk/sites/default/files/2026-08/17a-PDF-Cap-Tables.pdf', 'Ofgem: price cap levels by region, 1 October to 31 December 2026') + ext('https://www.ofgem.gov.uk/news/changes-energy-price-cap-between-1-january-and-31-march-2027', 'Ofgem: changes to the cap from 1 January 2027'),
  faq: [['How much did energy bills go up in January?', `For a typical home paying by Direct Debit, from ${BILL.now} to ${BILL.jan} a year: a rise of ${BILL.rise}, or ${BILL.pct}. That's about ${BILL.month} a month. Your own rise depends on where you live, how you pay and how much you use, which is what the calculator above works out.`],
    ["Does the price cap limit how much my bill can be?", "No. The cap limits the price you pay for each kWh and the daily standing charge, not your total bill. If you use more, you pay more. That's why your own figures matter more than the headline number in the news."], ["I'm on a fixed deal. Did my prices go up in January?", "No. Your prices stay the same until your fix ends. When it does, you'll move onto your supplier's standard tariff at price cap rates unless you pick a new deal, so it's worth putting the end date in your diary."], ["When will we know the prices for April?", "Ofgem usually announces the next cap towards the end of February, about five weeks before it starts on 1 April. We update this calculator when it does."], ["What can I do if I'm struggling to pay?", "Talk to your supplier before you fall behind. Suppliers are expected to work with you on a payment plan you can afford. You may also get the Warm Home Discount if you're on certain benefits, and Citizens Advice can help you go through your options."]],
  related: ['fixed-vs-variable-tariff', 'home-running-costs']
}),

// DEVICE CHARGING
calcPage({
  calc: byId['device-charging'], photo: 'thumb-device-charging', photoAlt: 'A laptop, tablet and phone charging on a hallway table in the evening', crumb: 'Device charging costs', script: 'calcs/devices.js',
  title: 'How much does it cost to charge an iPad or iPhone? UK calculator',
  description: 'The cost to charge your phone, tablet, laptop, watch, e-bike and other devices per charge and per year, at current and January 2027 UK rates.',
  h1: 'How much does it cost to charge an iPhone, iPad or laptop?',
  answer: `<strong>Charging an iPhone from empty costs about half a penny, and an iPad costs about a penny.</strong> Do it every day and that's around ${PH.year} a year for the phone and ${'£' + Math.round(IPAD.c * 3.65)} for the iPad. A 13-inch MacBook Air costs about ${Math.round(MBA.c)}p a charge. Our figures are for an iPhone 17 and a standard iPad at the price cap rate from 1 January 2027, ${TARIFFS.next.electricity.unit}p a kWh. Only big batteries, like an e-bike's, add up to much more. Pick your devices below to see yours.`,
  inputs: `${rateField('rate')}
    <fieldset><legend>Your devices</legend>
      <p class="hint" style="margin-top:0">For each one, tell us roughly how often you charge it and how much of the battery you top up each time. We've filled in typical battery sizes, but the exact figure for yours, in Wh (watt-hours), is in its specs.</p>
      <div class="form-row"><div><label for="phone-model">Which phone have you got?</label><select id="phone-model" data-no-share><option value="">A typical phone (15Wh)</option><optgroup label="iPhone">${IPHONES.map(([n, wh]) => `<option value="${wh}">${n} (${wh}Wh)</option>`).join('')}</optgroup><optgroup label="Samsung Galaxy">${GALAXY.map(([n, mah]) => `<option value="${mahToWh(mah)}">${n} (${mahToWh(mah)}Wh)</option>`).join('')}</optgroup></select><p class="hint field-hint">This fills in the battery size for you. If yours isn't here, put its battery size in the box below</p></div></div>
      <div class="form-row"><div><label for="tablet-model">Got an iPad or Samsung tablet?</label><select id="tablet-model" data-no-share><option value="">A typical tablet (30Wh)</option><optgroup label="iPad">${IPADS.map(([n, wh]) => `<option value="${wh}">${n} (${wh}Wh)</option>`).join('')}</optgroup><optgroup label="Samsung Galaxy Tab">${TABS.map(([n, mah]) => `<option value="${mahToWh(mah)}">${n} (${mahToWh(mah)}Wh)</option>`).join('')}</optgroup></select></div>
      <div><label for="laptop-model">Got a MacBook?</label><select id="laptop-model" data-no-share><option value="">A typical laptop (60Wh)</option>${LAPTOPS.map(([n, wh]) => `<option value="${wh}">${n} (${wh}Wh)</option>`).join('')}</select></div></div>
      ${rowsBox('data-rows')}
      <button type="button" class="btn btn-ghost" data-add style="min-height:42px">Add another device</button>
    </fieldset>
    <fieldset><legend>Charging losses</legend><div class="form-row">${field('eff', 'Charger efficiency', 85, '%', { step: 1, hint: "Our estimate for a cable. A little energy is lost as heat, which is why chargers feel warm. For wireless charging, try 60%" })}</div></fieldset>`,
  result: `${head()}<div class="total-box" style="margin-top:4px"><div><small>All devices, per year</small><div class="big num" data-out="year">–</div></div><div style="text-align:right"><small>Per month</small><div class="num" style="font-size:1.3rem;font-weight:800" data-out="month">–</div></div></div><ul class="bars num" data-out="bars"></ul>`,
  extra: phoneTables(),
  changes: `<ul><li>A modern charger left in the wall with nothing plugged in uses well under a watt. If an older one feels warm when nothing's attached, it's wasting a little power.</li><li>Fast chargers put the energy in more quickly, but it's about the same amount of energy, so it costs about the same.</li><li>Gaming laptops and consoles use much more while you're playing than while they charge. For those, try the <a href="../appliance-running-costs/">appliance calculator</a>.</li></ul>`,
  method: "<p>We take the battery size in watt-hours, multiply it by how much of it you top up, and allow for the energy the charger loses as heat. Then we multiply by your price per kWh. Charging from empty to full counts as 100%. Topping up from half counts as 50%.</p><p>The iPad and MacBook sizes are from Apple's own spec pages. It doesn't publish battery sizes for iPhones there, so those come from Macworld's list, and we've used the versions with a SIM tray, which are the ones sold in the UK. The Samsung sizes are from Samsung UK in mAh, and we've turned them into watt-hours using 3.85 volts, a typical phone battery voltage, so they're very close rather than exact. The 85% for a cable and 60% for wireless charging are our estimates. Published figures vary a lot with the phone, the charger and how well they line up.</p>",
  sources: ext('https://www.apple.com/uk/ipad-11/specs/', 'Apple UK: iPad battery size') + ext('https://www.apple.com/uk/ipad-air/specs/', 'Apple UK: iPad Air battery sizes') + ext('https://www.apple.com/uk/ipad-pro/specs/', 'Apple UK: iPad Pro battery sizes') + ext('https://www.apple.com/uk/ipad-mini/specs/', 'Apple UK: iPad mini battery size') + ext('https://support.apple.com/en-gb/111840', 'Apple Support: iPad (10th generation)') + ext('https://support.apple.com/en-gb/111898', 'Apple Support: iPad (9th generation)') + ext('https://www.apple.com/uk/macbook-air/specs/', 'Apple UK: MacBook Air battery sizes') + ext('https://www.apple.com/uk/macbook-pro/specs/', 'Apple UK: MacBook Pro battery sizes') + ext('https://www.apple.com/uk/macbook-neo/specs/', 'Apple UK: MacBook Neo battery size') + ext('https://www.macworld.com/article/678413/iphone-battery-capacities-compared-all-iphones-battery-life-in-mah-and-wh.html', 'Macworld: iPhone battery capacities compared, in mAh and Wh (updated September 2026)') + ext('https://www.macrumors.com/2026/09/10/iphone-18-pro-max-battery-capacities-ram/', 'MacRumors: iPhone 18 Pro battery sizes, and which countries have the SIM tray version') + ext('https://www.samsung.com/uk/mobile-phone-buying-guide/best-battery-life-samsung/', 'Samsung UK: typical battery capacity of each Galaxy phone') + ext('https://www.samsung.com/uk/mobile-phone-buying-guide/samsung-tablets-series-explained/', 'Samsung UK: battery capacity of each Galaxy tablet') + ext('https://news.samsung.com/global/galaxy-tab-s10-fe-series-brings-intelligent-experiences-to-the-forefront-with-premium-versatile-design', 'Samsung: Galaxy Tab S10 FE and S10 FE+ battery capacity'),
  faq: [['How much does it cost to charge an iPhone?', `About ${PH.each} for a full charge of an iPhone 17 at the price cap rate from 1 January 2027, or around ${PH.year} a year if you charge it from empty every day. Most people top up before the battery is flat, so the real figure is usually lower.`],
    ['How much does it cost to charge a Samsung phone?', `About ${chargeRow(mahToWh(4300)).each} for a full charge of a Galaxy S26 and ${chargeRow(mahToWh(5000)).each} for an S26 Ultra or most Galaxy A phones, at the price cap rate from 1 January 2027. Charging from empty every day comes to between ${chargeRow(mahToWh(4300)).year} and ${chargeRow(mahToWh(5000)).year} a year.`],
    ['How much electricity does charging a phone use?', `About ${PH.kwh} kWh for a full charge of an iPhone 17, allowing for the energy the charger loses as heat. Over a year of daily charges that's roughly ${PH.kwhYear} kWh, which is about what a 2kW heater uses in ${Math.round(PH.kwhYear / 2)} hours.`],
    ['How much does it cost to charge an iPad?', `About ${IPAD.each} for a full charge of a standard iPad or 11-inch iPad Air, at the price cap rate from 1 January 2027. An iPad mini costs about ${chargeRow(18.9).each} and a 13-inch iPad Pro about ${chargeRow(38.99).each}. Charging a standard iPad from empty every day comes to about ${IPAD.year} a year.`],
    ['How much does it cost to charge a Samsung tablet?', `About ${chargeRow(mahToWh(8400)).each} for a full charge of a Galaxy Tab S11 and ${chargeRow(mahToWh(7040)).each} for a Tab A11+, at the price cap rate from 1 January 2027.`],
    ['How much does it cost to charge a MacBook?', `About ${MBA.each} for a full charge of a 13-inch MacBook Air, ${chargeRow(72.4).each} for a 14-inch MacBook Pro and ${chargeRow(100).each} for a 16-inch one, at the price cap rate from 1 January 2027.`],
    ['Does fast charging cost more?', "Hardly. A fast charger puts the energy in more quickly, but the battery needs about the same amount, so the cost is about the same."]],
  related: ['home-running-costs', 'appliance-running-costs']
}),

// CHRISTMAS LIGHTS
calcPage({
  calc: byId['christmas-lights'], festive: true, crumb: 'Christmas lights cost', script: 'calcs/xmas-lights.js',
  title: 'How much do Christmas lights cost to run? UK calculator 2026',
  description: 'Work out what your Christmas lights cost to run from 1 December to Twelfth Night, with December and January price cap rates applied automatically.',
  h1: 'How much do Christmas lights cost to run?',
  answer: "<strong>Good news: modern LED Christmas lights cost pennies.</strong> A string using 10W, on for six hours a day, costs less than 2p a day. It's the old-style bulbs and big outdoor displays that add up. We've allowed for prices having gone up on 1 January, so the season total is right.",
  photo: 'photo-home-heating-720', photoAlt: 'Cosy living room in winter',
  inputs: `<fieldset><legend>Your lights</legend>${rowsBox('data-rows')}<button type="button" class="btn btn-ghost" data-add style="min-height:42px">Add another set</button></fieldset>
    <fieldset><legend>When they're on</legend><div class="form-row">${field('hours', 'Hours a day', 6, 'hrs', { step: 0.5 })}</div>
      <div class="form-row">${field('dec', 'Days in December', 31, 'days', { step: 1 })}${field('jan', 'Days in January', 6, 'days', { step: 1, hint: 'Up to Twelfth Night, when they traditionally come down' })}</div></fieldset>`,
  result: `<span class="tag">December at 26.32p a kWh, January at 32.69p</span><p class="verdict" data-out="verdict">–</p><div class="cost-split num"><div><div class="label">Per day</div><div class="val" data-out="day">–</div></div><div><div class="label">Whole season</div><div class="val" data-out="season">–</div></div></div><h2 class="side-h">Cost for the whole season</h2><ul class="bars num" data-out="bars" style="margin-top:14px"></ul>`,
  changes: `<ul><li>A cheap plug-in timer means the lights go off when you go to bed, even if you forget.</li><li>Old-style bulbs use a lot more electricity than LEDs, and they get hot, which isn't ideal on a tree that's drying out.</li><li>Solar lights outside cost nothing to run, though they can be a bit dim in a grey December.</li></ul>`,
  method: "<p>We turn the watts into kilowatts, multiply by the hours a day and the number of days, then by the price per kWh. December days are at the October to December price cap (26.32p) and January days at January's (32.69p). The wattages are typical examples, and the box or plug usually shows yours.</p>",
  sources: ext('https://www.edfenergy.com/energywise/how-much-electricity-do-christmas-lights-use', 'EDF: modern LED lights use about 5W to 10W per 100 lights; a 24W inflatable example'),
  faq: [["Is it safe to leave Christmas lights on overnight?", "It's best to switch them off when you go to bed or go out. A cheap plug-in timer does it for you. Older bulbs get hot, so check any old sets for damaged wires before you put them up."], ["How much more do old-style bulbs cost than LEDs?", "A lot more. LEDs use a small fraction of the electricity of the old filament bulbs for the same light, so swapping an old set for LEDs is one of the few Christmas changes that pays for itself quickly if you use them every year."]],
  related: ['christmas-dinner', 'appliance-running-costs']
}),

// CHRISTMAS DINNER
calcPage({
  calc: byId['christmas-dinner'], festive: true, crumb: 'Cost of cooking Christmas dinner', script: 'calcs/xmas-dinner.js',
  title: 'What does it cost to cook Christmas dinner? UK energy calculator',
  description: 'The energy cost of cooking Christmas dinner in an electric or gas oven, on the hob, in an air fryer and microwave, at 2026 UK price cap rates.',
  h1: 'What does Christmas dinner cost to cook?',
  answer: "<strong>Cooking Christmas dinner for the family costs about a couple of pounds in energy.</strong> Most of that is the oven, because the turkey's in for hours. It's one of the cheapest parts of the day. If you'd like to trim it, doing the sides in the microwave or air fryer instead of a second oven helps a little.",
  photo: 'thumb-family-evening', photoAlt: 'A family at the kitchen table in the evening, the children drawing and playing while the parents look at a laptop',
  inputs: `<fieldset class="rate-field" data-rate="period" data-fuel="electricity"><legend>Which prices?</legend><div class="segmented" role="radiogroup">
      <input type="radio" name="period" id="p-now" value="current" checked><label for="p-now">Christmas Day prices</label>
      <input type="radio" name="period" id="p-own" value="own"><label for="p-own">From my bill</label></div>
      <div class="own-rate form-row" hidden>${field('period-own-val', 'Electricity', 26.32, 'p/kWh', { step: 0.01 })}${field('gas-own', 'Gas', 7.97, 'p/kWh', { step: 0.01 })}</div></fieldset>
    <fieldset><legend>Oven</legend><div class="form-row three">${sel('ov-fuel', 'Fuel', [['e', 'Electric', 1], ['g', 'Gas']])}${field('ov-kw', 'Power', 2.4, 'kW', { step: 0.1 })}${field('ov-h', 'Hours on', 4, 'hrs', { step: 0.25, hint: 'The meat, then the roast potatoes' })}</div></fieldset>
    <fieldset><legend>Hob</legend><div class="form-row three">${sel('hob-fuel', 'Fuel', [['e', 'Electric or induction', 1], ['g', 'Gas']])}${field('rings', 'Rings in use', 3, 'rings', { step: 1 })}${field('hob-min', 'Minutes each', 40, 'mins', { step: 5 })}</div></fieldset>
    <fieldset><legend>Extras</legend><div class="form-row">${field('af-min', 'Air fryer', 0, 'mins', { step: 5, hint: "Leave at 0 if you're not using it" })}${field('mw-min', 'Microwave', 10, 'mins', { step: 1, hint: 'Pudding, gravy and warming things up' })}</div>
      <div class="form-row">${field('guests', 'People eating', 6, 'people', { step: 1 })}</div></fieldset>`,
  result: `<span class="tag" data-out="rate-label">Christmas Day prices</span><p class="verdict" data-out="verdict">–</p><div class="cost-split num"><div><div class="label">Whole meal</div><div class="val" data-out="total">–</div></div><div><div class="label">Per person</div><div class="val" data-out="per">–</div></div></div><ul class="bars num" data-out="bars" style="margin-top:14px"></ul>`,
  changes: `<ul><li>Once the oven's hot, putting the potatoes, stuffing and veg in alongside the meat costs next to nothing extra.</li><li>Pans with the lid on need less heat to keep simmering.</li><li>On Boxing Day, warming leftovers in the microwave costs a fraction of heating the oven again.</li></ul>`,
  method: "<p>These are our estimates. We count the oven at full power for 15 minutes to heat up, then at 60% for the rest, because it switches on and off to hold its temperature. We count hob rings at 70% of full power on average, with electric rings at 1.8kW each and gas burners at 2.5kW. The air fryer is 1.5kW at 60% and the microwave 900W at full power. Gas uses the gas price and electric the electricity price. Christmas Day falls in the October to December price cap.</p>",
  faq: [["Is it cheaper to cook Christmas dinner with gas or electric?", "Gas, usually. Gas costs about a third as much as electricity for the same energy, so a gas oven and hob cost less to run, even though some of the heat is lost."], ["Does using two ovens cost much more?", "A second oven roughly doubles the oven part of the cost while it's on. Cooking the sides in the main oven around the meat, or doing the veg in the microwave, avoids it."]],
  related: ['cooking-costs', 'christmas-lights']
}),

// SHOWER
calcPage({
  calc: byId['shower-cost'], photo: 'thumb-shower-cost', photoAlt: 'A bright bathroom with an electric shower over the bath', crumb: 'Shower cost', script: 'calcs/shower.js',
  title: 'How much does a shower cost, and is a bath cheaper? Shower and bath calculator UK',
  description: 'The cost of a shower in energy and water, for electric showers and gas-heated mixer showers, and what a shorter shower saves a year.',
  h1: 'How much does a shower cost?',
  answer: `<strong>A ten-minute shower costs about ${SH.e10} with an electric shower, or ${SH.g10} with a mixer shower on a gas boiler, if you're on a water meter.</strong> Without a meter it's about ${SH.e10n} and ${SH.g10n}, because only the energy counts. These costs are at the price cap from 1 January 2027. Two ten-minute electric showers a day come to roughly ${SH.eYear} a year on a meter, so cutting a few minutes off is one of the easier savings in the house.`,
  inputs: `${rateField('rate', { label: 'Your electricity rate' })}
    <fieldset><legend>Your shower</legend>
      <div class="form-row">${sel('type', 'Type', [['e', 'Electric shower', 1], ['g', 'Mixer shower, gas boiler'], ['i', 'Mixer shower, electric immersion']])}${field('mins', 'Minutes per shower', 8, 'mins', { step: 0.5 })}</div>
      <div class="form-row" data-show="e">${field('kw', 'Shower power', 9.5, 'kW', { step: 0.1, hint: "It's usually on the front of the unit, between 7.5kW and 10.5kW" })}</div>
      <div class="form-row" data-show="g i" hidden>${field('flow', 'Flow rate', 9, 'L/min', { step: 0.5, hint: 'Our guess. To measure yours, hold a bucket under it for 30 seconds and double the litres' })}${field('eff', 'Boiler efficiency', 85, '%', { step: 1 })}</div>
      <div class="form-row">${field('rise', 'How much the water is warmed', 30, '°C', { step: 1, hint: 'Cold mains water is about 10°C, and a shower about 40°C' })}${field('per-week', 'Showers a week', 14, 'showers', { step: 1, hint: 'For everyone in the house' })}</div>
    </fieldset>
    <fieldset><legend>Compare with a bath</legend>
      <div class="form-row">${field('bath-l', 'Water in a bath', 80, 'litres', { step: 5, hint: 'A full bath is about 80 litres, says the Consumer Council for Water' })}${sel('bath-heat', 'Bath water heated by', [['g', 'Gas boiler', 1], ['i', 'Electric immersion']])}</div>
    </fieldset>
    <fieldset><legend>Water</legend>
      <label class="check"><input type="checkbox" id="metered" checked> I have a water meter</label>
      <div class="form-row">${field('water', 'Water and sewerage', 4.21, '£ per m³', { step: 0.01, hint: "Thames Water's 2026/27 price as an example. Choose your company above, or put in the price from your bill" })}</div></fieldset>`,
  result: `${head()}<div class="cost-split num"><div><div class="label">Per shower</div><div class="val" data-out="each">–</div></div><div><div class="label">Your household, per year</div><div class="val" data-out="year">–</div></div></div>
    <table class="period-table num"><caption class="sr-only">What your household's showers cost</caption><tbody><tr><td>A day, on average</td><td data-out="day">–</td></tr><tr><td>A month</td><td data-out="month">–</td></tr></tbody></table>
    <h2 class="side-h">What each shower is made up of</h2><ul class="bars num" data-out="bars" style="margin-top:14px"></ul><div class="result-panel" style="margin-top:14px" data-out="bath"></div><div class="result-panel" style="margin-top:10px" data-out="save"></div>`,
  extra: showerTables() + bathTable(),
  changes: `<ul><li>Without a water meter, your water bill stays the same however long you shower, so only the energy counts.</li><li>A bath usually takes a lot more hot water than a short shower.</li><li>On a boiler-fed shower, a water-saving shower head cuts both your water and your gas. Electric showers already run at a low flow.</li></ul>`,
  method: "<p>Warming a litre of water by one degree takes a fixed amount of energy, so we multiply the litres by how much they're warmed to get the kWh. For an electric shower, we use its power and the minutes, and work out the water from that. For a boiler-fed shower, we use the flow and the minutes, and price the heat at the gas rate allowing for the boiler's efficiency, or at the electricity rate for an immersion heater. Water costs your price per cubic metre (1,000 litres).</p>",
  sources: ext('https://database.waterwise.org.uk/wp-content/uploads/2019/09/United-Utilities_Water-and-Energy-Efficient-Showers_Project-Report.pdf', 'Waterwise and United Utilities: water and energy use of UK showers') + ext('https://www.thameswater.co.uk/my-account/water-meters/more-information/your-metered-bill', 'Thames Water: metered charges from 1 April 2026 (£2.7346 clean, £1.4721 waste per m³)') + ext('https://tarifftracker.io/water/charges/', 'TariffTracker: every water company\'s 2026/27 metered charges, read from their charges schemes') + ext('https://www.ccw.org.uk/save-money-and-water/averagewateruse/', 'Consumer Council for Water: how much water do you use? (a full bath is 80 litres)'),
  faq: [['How much is a shower?', `At the price cap from 1 January 2027, with a water meter, a five-minute electric shower costs about ${SH.e5}, ten minutes about ${SH.e10} and fifteen minutes about ${SH.e15}. On a gas boiler it's about ${SH.g5}, ${SH.g10} and ${SH.g15}. Without a meter you only pay for the energy.`], ["Is a bath cheaper than a shower?", "Usually not. A bath typically uses more hot water than a short shower. A long shower with a powerful flow can use as much as a bath, though, so it depends on how long you're in."], ["Is an electric shower cheaper than one from the boiler?", "Not by much either way. Electric showers use dearer electricity but less water. Boiler-fed showers use cheaper gas but more water. Put in your own times and prices to see which comes out ahead for you."], ["Does a water meter make showers more expensive?", "On a meter, you pay for the water as well as the energy to heat it, so longer showers cost more. Without one, your water bill is the same however long you shower."]],
  related: ['washing-machine-and-dishwasher', 'home-running-costs', 'gas-vs-electric-heating']
}),

// ECONOMY 7
calcPage({
  calc: byId['economy-7'], crumb: 'Economy 7', script: 'calcs/economy7.js', metaNote: 'Economy 7 prices from EDF, by area',
  title: 'Is Economy 7 worth it? UK calculator',
  description: 'Compare Economy 7 day and night rates with a single-rate tariff and find how much you need to use at night. Use your bill, or let us guess.',
  h1: 'Is Economy 7 worth it for me?',
  answer: "<strong>Economy 7 only pays if you use enough of your electricity at night.</strong> You get seven cheap hours overnight, but you pay more than a normal tariff during the day, so the night savings have to make up for it. We've started with typical Economy 7 prices for your area. Put in the prices from your bill and we'll show you how much needs to be used at night for it to be worth it.",
  photo: 'photo-smart-meter-720', photoAlt: 'Smart energy display in a kitchen',
  inputs: `<fieldset><legend>How much do you use at night?</legend>
      <div class="segmented" role="radiogroup" aria-label="How to work out your night use">
        <input type="radio" name="how" id="how-pct" value="pct" checked><label for="how-pct">Typical home</label>
        <input type="radio" name="how" id="how-bill" value="bill"><label for="how-bill">From my bill</label>
        <input type="radio" name="how" id="how-est" value="est"><label for="how-est">Help me guess</label>
      </div>
      <div data-how="pct" style="margin-top:14px"><div class="form-row">${field('kwh', 'Electricity a year', 3400, 'kWh', { step: 50, hint: "Ofgem's typical figure for an Economy 7 home" })}${field('night', 'Used in the cheap night hours', 42, '%', { step: 1, hint: "Ofgem's typical figure. Change it if you know yours" })}</div></div>
      <div data-how="bill" style="margin-top:14px" hidden><div class="form-row">${field('u-day', 'Day units', 1972, 'kWh', { step: 1, hint: 'Also called normal, high or peak' })}${field('u-night', 'Night units', 1428, 'kWh', { step: 1, hint: 'Also called low or off-peak' })}</div>
        <div class="form-row"><div><label for="u-for">These units cover</label><select id="u-for"><option value="1" selected>A whole year</option><option value="4">Three months</option><option value="12">One month</option></select></div></div>
        <p class="hint" style="margin-bottom:0">Use the units on your bill. If you only have meter readings, take the older one from the newer one for each. A yearly figure is best, because you use more in winter.</p></div>
      <div data-how="est" style="margin-top:14px" hidden><p class="hint" style="margin-top:0">Tick anything that runs on the cheap hours in your home.</p>
        <div class="pick-list"><label class="check"><input type="checkbox" id="o-storage"><span>Storage heaters</span></label><label class="check"><input type="checkbox" id="o-water"><span>Hot water tank heated by electricity</span></label><label class="check"><input type="checkbox" id="o-car"><span>Electric car charging at home</span></label></div>
        <p class="hint" style="margin-bottom:0">Everything else, like the fridge, lights and cooking, is already counted.</p></div>
      <p data-out="night-is" style="margin:12px 0 0;font-weight:600"></p></fieldset>
    <fieldset><legend>Your Economy 7 rates</legend><p class="hint" style="margin-top:0">You'll find these on your bill. There's no official Economy 7 average, because Ofgem caps the total and each supplier chooses its own day and night split. So we start with EDF's standard Economy 7 prices for your area, paying by Direct Debit, which sit at the price cap. Yours may be different, so it's worth checking.</p>
      <div class="form-row three">${field('day', 'Day rate', E7.day, 'p/kWh', { step: 0.01 })}${field('nt', 'Night rate', E7.night, 'p/kWh', { step: 0.01 })}${field('e7s', 'Standing charge', E7.standing, 'p/day', { step: 0.01 })}</div></fieldset>
    ${rateField('rate', { label: 'A normal single-rate tariff to compare with' })}
    <div class="form-row">${field('ss', 'Single-rate standing charge', TARIFFS.current.electricity.standing, 'p/day', { step: 0.01 })}</div>`,
  result: `<span class="tag">Per year</span><p class="verdict" data-out="verdict">–</p>
    <div class="cost-split num"><div data-box="a"><div class="label">Normal tariff</div><div class="val" data-out="single">–</div></div><div data-box="b"><div class="label">Economy 7</div><div class="val" data-out="e7">–</div></div></div>
    <div class="result-panel" style="margin-top:14px"><div style="font-size:.8rem;font-weight:700;color:var(--muted)">WHERE IT TIPS</div><div data-out="be" style="font-weight:700">–</div></div>`,
  changes: `<ul><li>If you have storage heaters or heat your water overnight, you probably already use half or more of your electricity at night.</li><li>Setting your hot water tank or car charger to run on the cheap hours moves more of your use to the night. Fire services say <a href=\"https://www.hantsfire.gov.uk/safety/home-safe-home/how-to-stay-safe/bedtime-fire-safety-checklist\" rel=\"noopener\">never to leave a washing machine, dishwasher or tumble dryer running overnight</a>, so we don't count on those.</li><li>Some suppliers now offer tariffs with cheap hours at other times of day. The same thinking applies.</li></ul>`,
  method: "<p>For a normal tariff, we multiply your yearly use by its price per kWh and add a year of standing charges. For Economy 7, we split your use between the night and day prices, then add a year of its standing charge. The tipping point is how much you'd need to use at night for the two to cost the same.</p><p>If you use \"Help me guess\", we start with Ofgem's typical home, 2,500 kWh a year, with 17% of it between midnight and 7am, which is the usual pattern for a home on one rate. Then we add what you tick, all of it at night: about 3,400 kWh a year for storage heaters, 1,700 for hot water and 2,540 for an electric car driven 8,000 miles. The storage heater figure is our estimate for a small home, based on Ofgem's figure for a home that uses little gas. Yours could be well above or below these, so a bill is always better.</p><p>Our starting Economy 7 prices are EDF's standard variable prices for your area, paying by Direct Debit. For the GB average we take the simple average of the 14 areas. As a check, those average prices give a typical Economy 7 bill of £1,046 a year, which is Ofgem's Economy 7 cap level for October to December 2026. If you pay another way or you're with another supplier, put in your own prices.</p>",
  sources: ext('https://www.ofgem.gov.uk/sites/default/files/2026-08/Summary-of-changes-to-energy-price-cap-1-October-to-31-December-2026.pdf', 'Ofgem: typical consumption of 3,400 kWh for multi-register meters such as Economy 7, and the Economy 7 cap level') + ext('https://www.edfenergy.com/sites/default/files/2026-09/DM1903-STANDARD-VARIABLE-DEEMED-AND-WELCOME-OCT26-RATES.pdf', 'EDF: Standard (Variable) Economy 7 prices by region, 1 October 2026') + ext('https://www.edfenergy.com/sites/default/files/2026-12/DM1903-Standard-%28Variable%29-Deemed-and-Welcome-Jan-27-rates.pdf', 'EDF: Standard (Variable) Economy 7 prices by region, 1 January 2027') + ext('https://www.ofgem.gov.uk/sites/default/files/2026-05/Review%20of%20typical%20domestic%20consumption%20values%20decision.pdf', 'Ofgem: a typical Economy 7 home uses 42% at night, May 2026') + ext('https://greenupgrade.co.uk/energy-bills/cheapest-time', "Green Upgrade: an ordinary home uses about 17% between midnight and 7am, from Elexon's standard household pattern") + ext('https://assets.publishing.service.gov.uk/media/5a75a29ced915d6faf2b4829/3147-measure-domestic-hot-water-consump.pdf', 'Energy Saving Trust: measured hot water use in UK homes') + ext('https://www.hantsfire.gov.uk/safety/home-safe-home/how-to-stay-safe/bedtime-fire-safety-checklist', 'Hampshire and Isle of Wight Fire and Rescue: bedtime fire safety checklist'),
  faq: [["How do I find out how much electricity I use at night?", "Your bill shows two lots of units, usually called day and night, or normal and low. Divide the night units by the total. If you used 1,428 at night and 1,972 in the day, that's 42%. Our calculator does it for you if you choose \"From my bill\"."], ["When are the cheap hours on Economy 7?", "There are seven of them, usually some time between about 10pm and 8am. The exact hours depend on your meter and can shift by an hour when the clocks change. Your supplier can tell you yours."], ["Can I come off Economy 7?", "Yes. Ask your supplier to move you to a single-rate tariff. With a smart meter this can often be done remotely. With an older meter, they may need to change it."]],
  related: ['fixed-vs-variable-tariff', 'home-running-costs']
}),

// COOKING COSTS
calcPage({
  calc: byId['cooking-costs'], crumb: 'Cheapest way to cook', script: 'calcs/cooking.js',
  title: 'What is the cheapest way to cook? Oven, hob, microwave, slow cooker, air fryer',
  description: 'Compare the energy cost of cooking with an electric or gas oven, electric, induction or gas hob, microwave, slow cooker and air fryer.',
  h1: 'Which is the cheapest way to cook?',
  answer: "<strong>The microwave is usually the cheapest way to cook a dish, and the oven the most expensive.</strong> Gas costs about a third as much as electricity, so a gas hob or oven is cheaper to run than an electric one, even though more of its heat goes up the side of the pan. Change the cooking times below to match what you make.",
  photo: 'thumb-gas-hob', photoAlt: 'Pan on a lit gas hob',
  inputs: `<fieldset class="rate-field" data-rate="period" data-fuel="electricity"><legend>Which prices?</legend><div class="segmented" role="radiogroup">
      <input type="radio" name="period" id="p-now" value="current" checked><label for="p-now">Oct–Dec 2026</label>
      <input type="radio" name="period" id="p-jan" value="next"><label for="p-jan">Jan–Mar 2027</label>
      <input type="radio" name="period" id="p-own" value="own"><label for="p-own">From my bill</label></div>
      <div class="own-rate form-row" hidden>${field('period-own-val', 'Electricity', 26.32, 'p/kWh', { step: 0.01 })}${field('gas-own', 'Gas', 7.97, 'p/kWh', { step: 0.01 })}</div></fieldset>
    <fieldset><legend>How you cook</legend><p class="hint" style="margin-top:0">We've used example times for a main meal. Change them to suit what you cook, and remove anything you don't have with the ×.</p>${rowsBox('data-rows')}
      <div class="row-actions"><button type="button" class="btn btn-ghost btn-sm" data-add>Add another way to cook</button><button type="button" class="btn btn-ghost btn-sm" data-restore hidden>Bring back what I removed</button></div></fieldset>
    <fieldset><legend>How often</legend><div class="form-row">${field('per-week', 'Meals a week', 7, 'meals', { step: 1 })}</div></fieldset>`,
  result: `<span class="tag" data-out="rate-label">Oct–Dec 2026</span><p class="verdict" data-out="verdict">–</p><h2 class="side-h">Cost per meal</h2><ul class="bars num" data-out="bars"></ul><p class="hint" style="margin-top:12px" data-out="year"></p>`,
  changes: `<ul><li>Cooking a few meals at once spreads the cost of heating the oven across all of them.</li><li>Giving potatoes a head start in the microwave before crisping them in the oven or air fryer cuts the time on the pricier appliance.</li><li>Boiling water in the kettle and pouring it into the pan is usually quicker and cheaper than heating it on an electric ring.</li></ul>`,
  method: "<p>For each one, we multiply its power in kilowatts by the cooking time, then by how much of that time it's running flat out (the % column). Ovens, air fryers and slow cookers switch on and off to hold their temperature, and a hob on a simmer isn't at full power either. The percentages are our estimates, and you can change them. Gas uses the gas price and everything else uses electricity.</p>",
  faq: [["Is a slow cooker cheap to run?", "Per hour, yes, because it uses very little power. It's on for a long time, though, so a full day of slow cooking can cost about the same as an hour in the oven. It's at its best for stews and tougher cuts that need the time anyway."], ["Is it cheaper to boil water in the kettle or on the hob?", "The kettle, on an electric hob. It heats water faster and loses less heat. On a gas hob, the pan can be cheaper because gas costs less per kWh, though it's slower."]],
  related: ['air-fryer-vs-oven', 'christmas-dinner']
}),

// WASHING MACHINE AND DISHWASHER
calcPage({
  calc: byId['washing-machine-and-dishwasher'], crumb: 'Washing machine and dishwasher', script: 'calcs/washing.js',
  title: 'What does it cost to wash clothes and dishes? Washing machine and dishwasher calculator UK',
  description: 'Cost per load for washing machines at 20, 30 and 40°C, and whether a dishwasher is cheaper than washing up by hand.',
  h1: 'What does it cost to wash clothes and dishes, and is the dishwasher cheaper?',
  answer: "<strong>A wash at 40°C costs around 15p to 20p in electricity.</strong> Turning it down to 30°C uses about 38% less, according to testing by Which?, and most clothes come out just as clean. As for the dishwasher against washing up, it's closer than you'd think. If your hot water comes from a gas boiler, it's about even. If it comes from an electric immersion heater, the dishwasher wins.",
  photo: 'thumb-laundry', photoAlt: 'Washing machine and towels',
  inputs: `${rateField('rate')}
    <fieldset><legend>Washing machine</legend>
      <div class="form-row">${field('wm-kwh', 'Energy per 40°C wash', 0.7, 'kWh', { step: 0.05, hint: 'An example. Your energy label shows kWh per 100 washes, so divide that by 100' })}${sel('temp', 'Usual temperature', [['1', '40°C', 1], ['0.62', '30°C'], ['0.38', '20°C']])}</div>
      <div class="form-row">${field('wm-n', 'Washes a week', 4, 'washes', { step: 1 })}${field('wm-l', 'Water per wash', 50, 'litres', { step: 1, hint: "An example. It's on your energy label" })}</div></fieldset>
    <fieldset><legend>Dishwasher or washing up</legend>
      <div class="form-row">${field('dw-kwh', 'Dishwasher energy per eco wash', 0.9, 'kWh', { step: 0.05, hint: 'An example. Check your energy label' })}${field('dw-l', 'Dishwasher water', 10, 'litres', { step: 1 })}</div>
      <div class="form-row">${field('hand-l', 'Hot water to wash the same by hand', 30, 'litres', { step: 1, hint: 'Our guess: two bowls plus rinsing' })}${sel('hand-heat', 'Hot water heated by', [['g', 'Gas boiler', 1], ['e', 'Electric immersion']])}</div>
      <div class="form-row">${field('dw-n', 'Loads a week', 5, 'loads', { step: 1 })}</div></fieldset>
    <fieldset><legend>Water</legend><label class="check"><input type="checkbox" id="metered" checked> I have a water meter</label>
      <div class="form-row">${field('water', 'Water and sewerage', 4.21, '£ per m³', { step: 0.01, hint: "Thames Water's 2026/27 price as an example. Choose your company above, or put in the price from your bill" })}</div></fieldset>`,
  result: `${head()}<div class="cost-split num"><div><div class="label">Per wash</div><div class="val" data-out="wm">–</div></div><div><div class="label">Laundry per year</div><div class="val" data-out="wm-year">–</div></div></div>
    <div class="result-panel" style="margin-top:12px" data-out="temp-save"></div>
    <h2 style="margin:16px 0 6px;font-size:1rem">The washing up, per load</h2><div class="cost-split num"><div data-box="a"><div class="label">Dishwasher</div><div class="val" data-out="dw">–</div></div><div data-box="b"><div class="label">By hand</div><div class="val" data-out="hand">–</div></div></div>`,
  changes: `<ul><li>Both machines use nearly as much energy half full as they do full, so it's worth waiting until they're full.</li><li>Rinsing plates under a hot tap before they go in can use more hot water than the dishwasher does.</li><li>Running them at night only saves money if you're on a tariff with a cheaper night rate, like Economy 7.</li></ul>`,
  method: "<p>For the washing machine, we take the energy for a 40°C wash and scale it down for cooler washes using Which? test results (30°C uses 62% of the energy, 20°C uses 38%), then multiply by your price. For washing up by hand, we work out the energy to warm that much water by 40°C, allow for an 85% efficient boiler if it's gas, and price it at the gas or electricity rate. Water only counts if you're on a meter.</p>",
  sources: ext('https://www.which.co.uk/reviews/washing-machines/article/energy-efficient-washing-machines-aDUNk3I9sAL4', 'Which?: washing at 30°C instead of 40°C cuts energy by 38%, 20°C by 62%') + ext('https://www.thameswater.co.uk/my-account/water-meters/more-information/your-metered-bill', 'Thames Water: metered charges from 1 April 2026') + ext('https://tarifftracker.io/water/charges/', 'TariffTracker: every water company\'s 2026/27 metered charges, read from their charges schemes'),
  faq: [["Are eco programmes really cheaper?", "Yes. They take longer, but they wash at a lower temperature and use less energy and water. The long running time is how they get things clean without as much heat."], ["Does washing at 30°C get clothes clean?", "For everyday loads, yes. Modern detergents are made to work at low temperatures. It's still worth a hotter wash for towels, bedding and anything heavily soiled."]],
  related: ['heated-airer-vs-tumble-dryer', 'shower-cost']
}),

// HEAT PUMP
calcPage({
  calc: byId['heat-pump-worth-it'], crumb: 'Is a heat pump worth it?', script: 'calcs/heat-pump.js', areaBar: true,
  meta: '<span>Reviewed 2 January 2027</span><span>From government energy and grant figures</span>',
  title: 'Is a heat pump worth it? UK running cost and payback calculator',
  description: 'Compare a heat pump with your gas, oil, LPG or electric heating for a home like yours: running costs, the grant, and how long it takes to pay back.',
  h1: 'Is a heat pump worth it?',
  answer: `<strong>Often, yes, if your boiler needs replacing anyway, or you heat with plug-in or storage heaters.</strong> At January to March 2027 prices, a typical three-bed semi would pay about ${HP.gas.hp} a year to run a heat pump, against ${HP.gas.now} for a gas boiler, as long as it comes off gas completely. That pays back the extra cost in about ${HP.worn} if you need a new boiler anyway, but takes about ${HP.works} if your gas boiler still works, even after the £7,500 grant. A well-fitted one roughly halves both. Put in your own home below.`,
  photo: 'thumb-heat-pump', photoAlt: 'Air source heat pump outside a brick house',
  inputs: `<fieldset><legend>Your home</legend>
      <div class="form-row">${sel('fuel', 'How do you heat it now?', [['gas', 'Gas boiler', 1], ['oil', 'Oil boiler'], ['lpg', 'LPG boiler'], ['elec', 'Electric or storage heaters']])}${sel('nation', 'Where do you live?', [['ew', 'England or Wales', 1], ['scot', 'Scotland'], ['ni', 'Northern Ireland']])}</div>
      <label class="check"><input type="checkbox" id="know"> <span>I know how much <span data-fuel-name>gas</span> I use in a year</span></label>
      <div data-show="kwh" hidden>${field('use', 'How much you use in a year', 10900, 'kWh', { step: 100, hint: "It's on your bill or in your supplier's app" })}</div>
      <div data-show="litres" hidden>${field('litres', 'How much you use in a year', 1050, 'litres', { step: 10, hint: 'Add up your deliveries over the last year' })}</div>
      <div data-show="home"><div class="form-row">${sel('home-type', 'What kind of home?', [['det', 'Detached house'], ['semi', 'Semi-detached house', 1], ['end', 'End of terrace'], ['mid', 'Terraced house'], ['bung', 'Bungalow'], ['flat', 'Flat']])}${sel('beds', 'How many bedrooms?', [['1', '1'], ['2', '2'], ['3', '3', 1], ['4', '4'], ['5', '5 or more']])}</div>
      <div class="form-row">${sel('age', 'When was it built?', [['0', 'Before 1919'], ['1', '1919 to 1944'], ['2', '1945 to 1982'], ['3', '1983 to 1999'], ['4', '2000 or later'], ['5', "I'm not sure", 1]])}${sel('insul', 'How well insulated is it?', [['good', 'Well: walls and loft done'], ['avg', 'Average, or not sure', 1], ['poor', 'Poorly: draughty or bare walls']])}</div></div></fieldset>
    <fieldset><legend>Your plans and prices</legend>
      <label class="check"><input type="checkbox" id="hptariff"> <span>I'd switch to a heat pump tariff, with cheaper electricity at set times <span class="hint">(you'd need a smart meter)</span></span></label>
      <label class="check" data-show="gas"><input type="checkbox" id="disconnect" checked> I'd come off gas completely, so no more gas standing charge</label>
      <div data-show="tank" hidden>${field('ppl', 'What you pay for it', E.HEAT_PUMP.oilPpl, 'p/litre', { step: 1, hint: 'Prices move a lot, so use your last delivery' })}</div>
      <div data-show="elec" hidden>${field('heatp', 'What you pay for heating electricity', NP, 'p/kWh', { step: 0.01, hint: 'If you have storage heaters, put in your night rate' })}</div></fieldset>
    <fieldset class="rate-field" data-rate="period" data-fuel="electricity"><legend>Which energy prices?</legend><div class="segmented" role="radiogroup">
      <input type="radio" name="period" id="p-jan" value="next" checked><label for="p-jan">Jan–Mar 2027</label>
      <input type="radio" name="period" id="p-now" value="current"><label for="p-now">Oct–Dec 2026</label>
      <input type="radio" name="period" id="p-own" value="own"><label for="p-own">From my bill</label></div>
      <div class="own-rate form-row" hidden>${field('period-own-val', 'Electricity', 32.69, 'p/kWh', { step: 0.01 })}<div data-show="gas">${field('gas-own', 'Gas', 10.96, 'p/kWh', { step: 0.01 })}</div></div></fieldset>
    <details class="more-figures"><summary>I've got a quote, or want to change the figures</summary>
      <p class="hint">We've filled these in with typical figures. Your own quote will give a much better answer.</p>
      <div class="form-row">${field('install', 'Heat pump, fitted', E.HEAT_PUMP.cost, '£', { step: 100, hint: 'Before the grant' })}${field('grant', 'Grant', 7500, '£', { step: 100 })}</div>
      <div class="form-row">${field('scop', 'Heat pump efficiency (SCOP)', E.HEAT_PUMP.scop, 'x', { step: 0.1, hint: 'Units of heat for each unit of electricity' })}${field('hpp', 'Electricity price for the heat pump', NP, 'p/kWh', { step: 0.01, hint: 'If you got a heat pump tariff, put in your average price' })}</div>
      <div class="form-row" data-show="boiler">${field('boiler', 'Boiler efficiency', E.HEAT_PUMP.boiler, '%', { step: 1 })}${field('newboiler', 'Cost of a new boiler', E.HEAT_PUMP.newBoiler, '£', { step: 100 })}</div>
    </details>`,
  result: `<span class="tag" data-out="rate-label">Jan–Mar 2027</span><p class="verdict" data-out="verdict">–</p>
    <div class="cost-split num"><div data-box="a"><div class="label" data-out="la">Boiler, a year</div><div class="val" data-out="now">–</div></div><div data-box="b"><div class="label">Heat pump, a year</div><div class="val" data-out="hp">–</div></div></div>
    <h2 class="side-h">How long it takes to pay back</h2><table class="period-table num" style="margin-top:6px"><thead><tr><th scope="col">How well it's fitted</th><th scope="col" data-out="fit-a">Typical</th><th scope="col" data-out="fit-b">Fitted well</th></tr></thead><tbody data-out="fit"></tbody></table>
    <h2 class="side-h">What you'd pay</h2><table class="period-table num" style="margin-top:6px"><caption class="sr-only">Heat needed and cost to fit</caption><tbody data-out="table"></tbody></table><div data-out="note"></div>`,
  extra: heatPumpTables(),
  changes: `<ul><li><strong>Your electricity tariff.</strong> Some suppliers have tariffs for heat pumps with cheaper hours, usually overnight and in the early afternoon, and a dearer spell from 4pm to 7pm. They only save you money if you do most of your heating in the cheap hours.</li><li><strong>How well it's fitted.</strong> This matters more than the age of your house. The right size radiators let the heat pump run cooler, which uses less electricity. Ask what flow temperature it's designed for. 45 to 50°C has been the rule of thumb, and the most efficient ones aim for 40°C or less.</li><li><strong>Whether you can come off gas.</strong> If you keep a gas hob, you keep paying the daily standing charge, which is about ${HP.standing} a year.</li><li><strong>Your quote.</strong> Half of the heat pumps fitted with a grant from July to September 2026 cost between about £10,700 and £15,500 before the grant. Get at least three quotes from MCS-certified installers.</li></ul>`,
  method: `<p>If you don't give us your own figure, we estimate your heating from government statistics on how much gas homes in England and Wales used in 2024, by type of home, bedrooms and age. We average the figures for each region. For insulation we take off or add 10%, which is our own estimate, based on cavity wall insulation cutting gas use by about 12%. Some of that gas is for hot water and cooking, and we treat all of it as heat.</p>
    <p>We turn your fuel into heat, using 85% for a boiler and 100% for electric heaters, then work out how much electricity a heat pump would need to make the same heat. We use ${E.HEAT_PUMP.scop} units of heat for each unit of electricity, which is about what a large government trial measured. Homes that share their data on HeatPumpMonitor.org average about 3.9, and Octopus reports 3.84 over the last year for its own heat pumps. The first group are often enthusiasts with carefully designed systems, and the second is a company's own figure, so we use ${E.HEAT_PUMP.goodScop} for a good installation.</p>
    <p>If you tick the heat pump tariff box, we take ${Math.round(E.HEAT_PUMP.tariffCut * 100)}% off the heat pump's electricity price. That's our estimate of the average saving once you count the cheap hours and the dearer ones.</p>
    <p>A litre of oil holds about ${E.HEAT_PUMP.oilKwh} kWh and a litre of LPG about ${E.HEAT_PUMP.lpgKwh} kWh. Oil starts at ${E.HEAT_PUMP.oilPpl}p a litre with VAT, close to the average on 1 January 2027, and LPG at ${E.HEAT_PUMP.lpgPpl}p, the average for September 2026.</p>
    <p>What you'd pay up front is the price minus the grant. Payback is that divided by what you'd save each year. If your boiler needs replacing anyway, we take off the cost of a new one first, because you'd be spending that either way. It doesn't allow for prices changing, servicing, or the cost of borrowing. Treat it as a guide. An installer has to measure your home's heat loss before giving you a proper design.</p>`,
  sources: ext('https://www.gov.uk/government/statistics/national-energy-efficiency-data-framework-need-consumption-data-tables-2026', 'GOV.UK: gas use by type of home, bedrooms and age (NEED 2026)') + ext('https://assets.publishing.service.gov.uk/media/6a2925376d178a6fb7e31fe8/NEED-report-june-2026.pdf', 'GOV.UK: what insulation saves (NEED report, June 2026)') + ext('https://www.gov.uk/apply-boiler-upgrade-scheme/what-you-can-get', 'GOV.UK: Boiler Upgrade Scheme grants') + ext('https://www.gov.uk/government/statistics/boiler-upgrade-scheme-statistics-november-2026', 'GOV.UK: what heat pumps fitted with a grant cost') + ext('https://www.homeenergyscotland.org/home-energy-scotland-grant-loan', 'Home Energy Scotland: grant and loan') + ext('https://energysavingtrust.org.uk/advice/air-source-heat-pumps/', 'Energy Saving Trust: air source heat pumps, and funding in Northern Ireland') + ext('https://www.cibsejournal.com/technical/bridging-the-heat-pump-efficiency-divide-2/', 'CIBSE Journal: heat pump efficiency in the government trial and on HeatPumpMonitor.org') + ext('https://assets.publishing.service.gov.uk/media/6a4519a2d200ca05e289e2ac/cfp-report-heat-pump-transition.pdf', 'GOV.UK: heat pump efficiency by age of home and insulation (2026)') + ext('https://www.which.co.uk/news/article/heat-pumps-vs-boilers-aGFzZ6o6YtXw', 'Which?: Energy Saving Trust average of £3,700 for a new gas boiler') + ext('https://octopus.energy/cosy-heat-pump-performance/', 'Octopus Energy: measured efficiency and savings of its own heat pumps, by tariff') + ext('https://octopus.energy/smart/cosy-octopus/', 'Octopus Energy: an example of a heat pump tariff') + ext('https://heatpumpcalcs.co.uk/blog/octopus-cosy-vs-standard/', 'Heat Pump Calcs: how heat pump tariffs work and when they save money') + ext('https://www.boilerjuice.com/heating-oil-prices/', 'BoilerJuice: heating oil price today') + ext('https://www.which.co.uk/reviews/home-heating-systems/article/home-heating-systems/lpg-central-heating-axuLz3Y3Iszl', 'Which?: LPG price and energy in a litre'),
  faq: [["Will a heat pump work in an older house?", "Usually, yes. Government research published in 2026 found no clear link between how efficient heat pumps are and how old or well insulated the home is. An older, draughtier house needs more heat, so it costs more to run, just as it does with a boiler. You may need some bigger radiators. An installer has to work out how much heat your home loses before they design it."], ["Is a heat pump cheaper to run than a gas boiler?", `At January to March 2027 prices, usually a little. For a typical three-bed semi it's about ${HP.gas.hp} a year against ${HP.gas.now}, if you come off gas and stop paying the standing charge. If you keep gas for cooking, the gap is much smaller.`], ["Is a heat pump cheaper than oil?", `It depends on the price of oil, which moves a lot. At ${E.HEAT_PUMP.oilPpl}p a litre, a typical three-bed semi would pay about ${HP.oil.now} a year for oil and ${HP.oil.hp} for a heat pump.`], ["How do I get the £7,500 grant?", "In England and Wales it's called the Boiler Upgrade Scheme. Your installer applies for it and takes it off your bill, and they need to be MCS certified. You have to own the home and be replacing gas, oil, LPG or electric heating. Most new builds and social housing can't get it. In Scotland you apply to Home Energy Scotland yourself before work starts. There's no general grant in Northern Ireland."], ["What do I need at home for a heat pump?", "Space outside for a unit, and usually space indoors for a hot water cylinder, because most heat pumps can't heat water instantly like a combi boiler. You may also need some bigger radiators. Most homes don't need planning permission, but check if yours is listed or in a conservation area."]],
  related: ['new-boiler', 'gas-vs-electric-heating', 'solar-panels-worth-it']
}),

// SOLAR
calcPage({
  calc: byId['solar-panels-worth-it'], photo: 'thumb-solar-roof', photoAlt: 'A red-brick semi-detached house with solar panels on the roof', crumb: 'Are solar panels worth it?', script: 'calcs/solar.js', areaBar: false,
  meta: '<span>Reviewed 2 January 2027</span><span>From government, MCS and Energy Saving Trust figures</span>',
  title: 'Are solar panels worth it? UK payback calculator with battery',
  description: 'Answer a few questions about your home and roof to see how long solar panels take to pay for themselves, and whether adding a home battery is worth it, including to panels you already have.',
  h1: 'Are solar panels worth it?',
  answer: `<strong>Solar panels usually pay for themselves in around ${SOL.lo} to ${SOL.hi} years, and should last 25 or more.</strong> A battery is harder to justify. On a normal tariff, a typical one takes about ${SOL.fLo} to ${SOL.fHi} years to pay back, and most last 10 to 12. A bigger battery on a solar tariff can bring that down to about ${SOL.sLo} to ${SOL.sHi}, and a good quote can cut it further.`,
  inputs: `<fieldset><legend>About you</legend>
      <div class="form-row">${sel('plan', 'What are you thinking about?', [['both', 'Solar panels and a battery', 1], ['panels', 'Just solar panels'], ['add', 'A battery for panels I already have']])}${sel('region', 'Where do you live?', [['950', 'South of England'], ['850', 'Midlands and Wales', 1], ['800', 'North of England or Northern Ireland'], ['750', 'Scotland']])}</div>
      <div class="form-row">${sel('level', 'How much electricity do you use?', [['1600', 'Low: 1 or 2 people, or a flat'], ['2500', 'Typical: 2 or 3 people', 1], ['3800', 'High: 4 or more people'], ['own', 'I know my figure']])}${sel('home', 'Is someone home on weekdays?', [['home', 'Yes, most of the day'], ['half', 'About half the day', 1], ['out', 'No, usually out']])}</div>
      <div data-own hidden>${field('use', 'Electricity you use', 2500, 'kWh a year', { step: 50, hint: 'It\'s on your bill or in your supplier\'s app. <span data-add hidden>If you already have panels, add on the solar power you use, because your bill won\'t show it</span>' })}</div></fieldset>
    <fieldset><legend>About your roof</legend>
      <div class="form-row">${sel('facing', 'Which way does it face?', [['s', 'South'], ['se', 'South-east or south-west'], ['e', 'East or west, or panels on both'], ['flat', 'It\'s flat'], ['ne', 'North-east or north-west'], ['n', 'North'], ['', 'I\'m not sure', 1]], 'The side the panels would go on. The compass or maps app on your phone will tell you')}${sel('shade', 'Is it in the shade?', [['none', 'No, or hardly ever', 1], ['some', 'Some: for part of the day'], ['lot', 'Quite a lot: about half the day'], ['heavy', 'Yes, most of the day']], 'From trees, chimneys or other buildings')}</div>
      <div class="form-row">${sel('panels', 'How many panels?', [['6', 'About 6: a small roof or terrace'], ['10', 'About 10: a typical roof', 1], ['14', 'About 14: a large roof'], ['own', 'I know the size in kWp']], 'How many would fit, or how many you\'ve got')}</div></fieldset>
    <details class="more-figures"><summary>I've got a quote, or want to change the figures</summary>
      <p class="hint">We've filled these in with typical prices. Your own quote will give a much better answer.</p>
      <div class="form-row">${field('kwp', 'Size of the panels', E.SOLAR.kwp, 'kWp', { step: 0.1, hint: 'A typical home system is around 4.5' })}<div data-panels>${field('cost', 'Cost of the panels', E.SOLAR.cost, '£', { step: 50, hint: 'Fitted' })}</div></div>
      <div class="form-row" data-batt>${field('bkwh', 'Size of the battery', E.SOLAR.batteryKwh, 'kWh', { step: 0.5 })}${field('bcost', 'Cost of the battery', E.SOLAR.batteryCost, '£', { step: 100, hint: 'Fitted. Bigger ones cost less for each kWh' })}</div>
      <div class="form-row">${field('yield', 'Power made for each kWp', E.solarYield(), 'kWh a year', { step: 5, hint: 'We work this out from your roof. If your quote shows a figure, use that' })}${field('exp', 'What you\'re paid for spare power', 12, 'p/kWh', { step: 0.5, hint: 'Deals vary a lot, so check yours' })}</div>
      <div data-batt>${field('pexp', 'Evening price on a solar tariff', E.SOLAR.smart.peakExport, 'p/kWh', { step: 0.5, hint: 'What some tariffs pay for power you sell from 4pm to 7pm' })}</div>
      ${rateField('rate', { label: 'Electricity you buy' })}
    </details>`,
  result: `<span class="tag" data-out="rate-label">At 26.32p/kWh</span><p class="verdict" data-out="verdict">–</p>
    <div class="cost-split lead-first num"><div><div class="label" data-out="la">Panels pay back in</div><div class="val" data-out="a">–</div></div><div data-batt><div class="label">Battery on normal tariff</div><div class="val" data-out="b">–</div></div><div data-batt><div class="label">Battery on solar tariff</div><div class="val" data-out="c">–</div></div></div>
    <table class="period-table num"><caption class="sr-only">Yearly savings and costs</caption><thead><tr><th scope="col"><span class="sr-only">Item</span></th><th scope="col" data-out="ha">Panels</th><th scope="col" data-out="hb">+ Battery</th></tr></thead><tbody data-out="table"></tbody></table><div data-out="note"></div>`,
  extra: roofTables(),
  changes: `<ul><li><strong>The price you're quoted.</strong> It makes the biggest difference, so get at least three quotes from MCS-certified installers.</li><li><strong>Your tariff.</strong> On a normal one, a battery just saves your spare solar for later. Solar and battery tariffs, such as Octopus Flux, let you fill it cheaply overnight and sell power for much more from 4pm to 7pm. You need panels, a battery and a smart meter to join, and the prices can change.</li><li><strong>What you're paid for spare power.</strong> The better your rate, the quicker panels pay back, and the less a battery adds on a normal tariff, because you'd be giving up those sales.</li><li><strong>The size of the battery.</strong> Bigger ones cost less for each kWh. They mostly pay off on a solar tariff, where you can sell what you don't use.</li><li><strong>When you use power.</strong> Running the washing machine or charging a car while the sun's out means you use more of your own. We haven't allowed for an electric car or heat pump, which would both change the answer.</li><li><strong>The state of your roof.</strong> If it needs work soon, get that done before the panels go on, because taking them off and putting them back costs extra.</li></ul>`,
  method: `<p>We multiply the size of the panels by how much power each kWp makes in a year where you live, then adjust it for your roof. Those figures come from SAP 10.2, the government's method for working out how much energy a home uses. Next to a south-facing roof at a 35 degree pitch, it gives about 95% for south-east or south-west, 83% for east or west, 69% for north-east or north-west and 64% for north. Some other tools put north-facing roofs lower still. If you're not sure which way yours faces, we assume south-east or south-west. For a flat roof we assume the panels are tilted 10 degrees to the south.</p>
    <p>For shade, SAP takes off 20% if 10 to 25% of the southern sky is blocked, 50% if it's 25 to 60%, and 65% if it's 60 to 80%. We've turned those into hours of shade to make them easier to judge, so treat them as rough. An installer will measure it properly. We assume each panel is 450W, and that the price goes up and down in line with the number of panels. Small systems often cost more for each panel than that.</p>
    <p>How much of that you use yourself comes from guidance published by MCS, the body that sets standards for solar installers. It depends on how much electricity you use, whether someone's home on weekdays and the size of any battery. We use our own formula to match its tables, usually to within 1 percentage point. The tables cover homes that use, and panels that make, up to about 6,000 kWh a year, so it's less reliable above that.</p>
    <p>Each unit you use yourself saves you buying one, and the rest is sold at your export price. A battery's value is only the extra it brings in on top of the panels. We assume you can use 90% of a battery's stated size, and that 10% of the power is lost going in and out of it.</p>
    <p>For a solar tariff, we use the pattern of Octopus Flux in November 2026: electricity costs 40% less from 2am to 5am and 40% more from 4pm to 7pm, and pays about 11p for power sold in the day and 30p from 4pm to 7pm. We assume the battery fills from the sun first, then overnight, and empties every evening, covering your home before selling the rest. We also assume a fifth of your electricity is used from 4pm to 7pm. You'd need a battery that can be set to do this. It's our estimate, and it leaves out anything the panels themselves sell at the evening price.</p>
    <p>Panel prices start from £${E.SOLAR.cost.toLocaleString('en-GB')} for 4.5kWp. That's the government's average for systems of 4 to 10kW fitted to existing homes in 2025/26, £1,651 a kW. Half of all systems that size cost £1,546 a kW or less, which would be about £7,000. The Energy Saving Trust puts a typical 4.5kWp system at about £7,600.</p>
    <p>Battery prices start from the Energy Saving Trust's £4,600 for 5kWh. For bigger ones we add about £450 for each kWh up to 10, then about £190, based on the gaps between sizes in government figures. Those figures put typical prices higher than ours, at about £6,600 for 5kWh and £8,700 for 10kWh, for batteries fitted in existing homes in 2025/26. Some big suppliers charge less.</p>
    <p>Payback is the cost divided by what you save and earn in a year. We don't allow for panels and batteries slowly wearing, prices changing, or replacing the inverter, which the Energy Saving Trust says is needed after about 12 years. Treat it as a guide, and check the figures with an installer before you buy.</p>`,
  sources: ext('https://files.bregroup.com/SAP/SAP%2010.2%20-%2017-12-2021.pdf', 'SAP 10.2: how region, roof direction, pitch and shade change what panels make (Appendix M and Appendix U)') + ext('https://mcscertified.com/wp-content/uploads/2025/02/MGD-003-Solar-PV-Self-Consumption-Issue-2.0-Final.pdf', 'MCS: how much solar power homes use themselves, with and without a battery (MGD 003)') + ext('https://www.gov.uk/government/statistics/solar-pv-cost-data', 'GOV.UK: what solar panels cost to fit, 2025/26') + ext('https://energysavingtrust.org.uk/advice/solar-panels/', 'Energy Saving Trust: solar panels, and how long they last') + ext('https://energysavingtrust.org.uk/advice/battery-storage/', 'Energy Saving Trust: batteries, about £4,600 for 5kWh, lasting 10 to 12 years') + ext('https://octopus.energy/smart/flux/', 'Octopus Energy: an example of a solar and battery tariff') + ext('https://www.geko.energy/advice/intelligent-octopus-go-vs-flux-vs-eon-next-drive', 'Geko Energy: prices on that tariff in November 2026') + ext('https://www.gov.uk/government/statistics/mcs-certified-domestic-battery-installation-statistics', 'GOV.UK: what home batteries cost to fit, by size, 2025/26'),
  faq: [["Are solar panels worth it on an east or west-facing roof?", `Often, yes. They make about ${Math.round((1 - E.SOLAR.facing.e) * 100)}% less than on a south-facing roof, so they take a little longer to pay back. In our Midlands example that's about ${ROOF('e')} years instead of ${ROOF('s')}, which is still well within the 25 years or more they should last.`], ["Can you put solar panels on a north-facing roof?", `You can, but it's harder to make them pay. They make about ${Math.round((1 - E.SOLAR.facing.n) * 100)}% less than on a south-facing roof, and some tools say less than that. In our Midlands example they'd take about ${ROOF('n')} years to pay back.`], ["Is a solar battery worth it?", `Often not on savings alone. A typical 5kWh battery costs about £4,600 and saves around ${SOL.bLo} to ${SOL.bHi} a year on a normal tariff, so it takes 20 years or more to pay back, and most last 10 to 12. It gets closer with a bigger battery on a solar tariff, or if you're quoted a good price. Some people still want one to rely less on the grid.`], ["Should I add a battery to my existing panels?", "Choose 'A battery for panels I already have' at the top to check. It's usually cheaper to have a battery fitted at the same time as the panels, so get a price for adding it now and compare that with what it would save."], ["How do I get paid for the power I don't use?", "Through an export tariff with an energy supplier. Larger suppliers have to offer one under the Smart Export Guarantee, as long as your panels were fitted by a certified installer. Rates vary a lot, so shop around."], ["Do I need planning permission for solar panels?", "Usually not for a house, as long as the panels sit close to the roof. It's different for flats, listed buildings and some conservation areas, so check with your council if any of those apply."], ["Do solar panels work in winter?", "Yes, but they make much less power in the short, grey days of December than in summer. A battery can't save summer sun for winter. It only stores enough for a day or so."]],
  related: ['heat-pump-worth-it', 'economy-7', 'ev-vs-petrol']
})
];
