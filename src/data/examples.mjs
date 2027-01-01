// Worked examples written into each calculator page at build time, so the answer can be read without running the calculator.
// LEAD: the situation, in plain words. It must match the calculator's starting figures; the answer itself comes from
// default-results.json, which tools/default-results.py reads off the real calculator.
// TABLES: comparisons worked out by the same engine the calculators use.
import { createRequire } from 'node:module';
import { exTable } from '../lib/tables.mjs';
const req = createRequire(import.meta.url);
const E = req('../../assets/js/engine.js'), T = req('../../assets/js/tariffs.js');
const N = T.next, C = T.current, EL = N.electricity.unit, GAS = N.gas.unit;
const gbp = (x) => (x < 0 ? '−' : '') + '£' + Math.abs(Math.round(x)).toLocaleString('en-GB');
const gbp2 = (x) => '£' + x.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pp = (x) => (x < 100 ? (x < 10 ? x.toFixed(1) : Math.round(x)) + 'p' : gbp2(x / 100));
const JAN = `These use the price cap rate from 1 January 2027 (${EL}p a kWh for electricity).`;

export const LEAD = {
  'commute': "You go in three days a week, 44 weeks a year. A day return is £30, a Flexi Season £190, a weekly ticket £120, a monthly £460 and an annual £4,800.",
  'ev-vs-petrol': "You drive 8,000 miles a year. The petrol car does 35 miles to the gallon at 165p a litre. The electric one does 3.5 miles per kWh and is charged at home 80% of the time.",
  'company-car': "You earn £60,000 in England and drive 8,000 personal and 6,000 business miles a year. You could have a £40,000 electric company car, or £500 a month towards a £30,000 petrol car of your own, with 55p a mile for work trips. This uses company car tax for 2026/27.",
  'car-cost-per-mile': "A petrol car does 8,000 miles a year at 35 miles to the gallon, with petrol at 165p a litre. It was bought for £20,000 and will be worth £11,000 in four years. Insurance is £600, car tax £200, servicing £300, tyres and repairs £250, and other costs £100 a year.",
  'energy-payment': "You live in England, in a band C home you live in yourself, and pay your council tax by Direct Debit.",
  'air-fryer-vs-oven': "The same meal takes 18 minutes in a 1,500W air fryer or 30 minutes in a 2,400W oven, plus time to heat up. You cook it four times a week.",
  'appliance-running-costs': "A 2,000W electric heater is on for four hours a day, every day.",
  'solar-panels-worth-it': "A typical home in the Midlands with two or three people puts 10 panels (4.5kWp) on a roof facing south-east or south-west with no shade, for £7,600, and adds a 5kWh battery for £4,600. Someone's at home about half the week.",
  'cooking-costs': "You cook the same meal five ways: 45 minutes in an electric or gas oven, on the hob, in a microwave or in an air fryer.",
  'dehumidifier-running-costs': "A 220W compressor dehumidifier, which suits most homes, runs for eight hours a day.",
  'economy-7': "You use 3,400 kWh of electricity a year and 42% of it is during the cheap night hours.",
  'electric-blanket-vs-heating': "You use a 100W electric blanket for three hours a night, instead of a 2,000W heater for the same time.",
  'electric-heater-running-costs': "A 2,000W fan heater is on for four hours a day, every day.",
  'energy-bill-increase': "A typical home uses 2,500 kWh of electricity and 9,500 kWh of gas a year, and pays by Direct Debit.",
  'energy-direct-debit': "A typical home uses 2,500 kWh of electricity and 9,500 kWh of gas a year. It pays £150 a month and is £80 in credit.",
  'fixed-vs-variable-tariff': "A typical home is offered a one-year fix at exactly January's price cap rates, with no exit fee.",
  'gas-vs-electric-heating': "You could heat the whole house with an 85% efficient gas boiler for five hours, or just the room you're in with a 2kW plug-in heater.",
  'heated-airer-vs-tumble-dryer': "You dry four loads a week in a condenser dryer that uses 5.2 kWh a load. A 250W heated airer takes six hours a load.",
  'heat-pump-worth-it': "A typical three-bed semi in England uses 10,900 kWh of gas a year in an 85% efficient boiler. Its owners swap to a £12,800 heat pump that gives 2.8 units of heat for each unit of electricity, get the £7,500 grant, and come off gas completely.",
  'new-boiler': "A home using 9,500 kWh of gas a year has an old G-rated boiler, at 70% efficiency, and could fit a 92% efficient one for £3,700.",
  'low-standing-charge': "You use 2,500 kWh of electricity a year, and you're offered a tariff with no standing charge but a dearer unit rate of 34.33p a kWh.",
  'washing-machine-and-dishwasher': "A 40°C wash uses 0.7 kWh of electricity and 50 litres of metered water.",
  'moving-house': "You sell a £250,000 home in England and buy one for £300,000, with a solicitor for each, a survey, a 1.5% estate agent's fee, a mortgage fee and removals.",
  'council-tax-band': "Your home in the North West would sell for about £250,000 today and is in band D.",
  'gym-membership': "Membership is £30 a month and you go four times. Paying for one visit without joining costs £8.",
  'junior-isa': "You start when your child is born and pay in £50 a month until they're 18.",
  'baby-costs': "You earn £32,000 a year, pay 5% into a pension, take 39 weeks off and get only the legal minimum maternity pay.",
  'mortgage-overpay': "You owe £200,000 at 4.5% with 25 years left, and pay an extra £100 a month.",
  'mortgage-rate-rise': "You owe £150,000 with 20 years left, and your rate goes from 4% to 4.25%.",
  'bill-split': "One of you earns £40,000 and the other £28,000. You split the bills in line with what you each take home.",
  'nursery': "A couple in England have a child aged 9 months to 2 at nursery four days a week, at £75 a day plus £10 a week for extras. One parent earns £32,000 and both work.",
  'phone-contract': "A two-year contract is £45 a month, rising by £2. The same phone costs £799 to buy, with a SIM-only deal at £10 a month.",
  'premium-bonds': "You put £10,000 in Premium Bonds for a year. The other choice is a savings account paying 4%.",
  'redundancy-pay': "You're 45, have been there 10 full years and earn £650 a week before tax.",
  'savings-growth': "You're 30 and start paying £100 a month into a pension as a basic-rate taxpayer. It grows by 5% a year before a 0.5% charge.",
  'savings-tax': "You earn £35,000 and have £40,000 in a savings account paying 4.5%.",
  'side-income': "You earn £30,000 in your job and take £2,400 in a year from things you make to sell, which cost you £300.",
  'state-pension-tax': "You get the full new State Pension, £13,036.40 a year from April 2027, and nothing else.",
  'subscription-audit': "You pay for video streaming, music, a gym, cloud storage and a few others, and hardly use two of them.",
  'take-home-pay': "You earn £35,000 a year in England and pay 5% into your pension.",
  'tv-broadband': "You pay £75 a month for a TV and broadband bundle with 14 months left, and it goes up to £90 when the contract ends. Broadband on its own would be £30.",
  'habit-savings': "You buy five £3.80 coffees a week and stop altogether."
};

const table = {
  'electric-heater-running-costs': () => `<h3>Cost by size of heater</h3><p>${JAN} The month is 30 days at four hours a day on full power. A heater with a thermostat usually costs less, because it switches off once the room is warm.</p>
    ${exTable('Electric heater running cost by power', ['Heater', 'An hour', 'Four hours', 'A month'], [500, 1000, 1500, 2000, 3000].map((w) => [`${(w / 1000)}kW`, pp(w / 1000 * EL), gbp2(w / 1000 * 4 * EL / 100), gbp(w / 1000 * 120 * EL / 100)]), { total: '2kW', width: 560 })}`,
  'gas-vs-electric-heating': () => { const row = (n, u) => [n, pp(u), gbp2(30 * u / 100), gbp(30 * 30 * u / 100)];
    return `<h3>What the same heat costs from each system</h3><p>These use the price cap rates from 1 January 2027 (${EL}p for electricity and ${GAS}p for gas). A cold day for a typical house takes roughly 30 kWh of heat, which is 6kW for five hours.</p>
    ${exTable('Cost of the same heat from gas, a heat pump and electric heaters', ['Heating', '1 kWh of heat', 'A cold day (30 kWh)', '30 cold days'], [row('Gas boiler, 85% efficient', GAS / .85), row('Heat pump, 2.8 units out for 1 in', EL / 2.8), row('Electric heaters or electric boiler', EL)])}
    <p>So for the whole house, a heat pump comes out slightly cheaper than a gas boiler, and electric heaters cost more than twice as much as either. A 2kW heater in one room for five hours is ${gbp2(10 * EL / 100)}, which is why warming only the room you're in can still be cheaper than heating everywhere.</p>`; },
  'appliance-running-costs': () => { const A = [['Electric heater', 2000, 4, 7], ['Electric shower', 9000, .25, 7], ['Tumble dryer', 2500, 1, 4], ['Electric oven', 2000, 1, 5], ['Dehumidifier', 220, 8, 7], ['Desktop PC', 250, 4, 5], ['Air fryer', 1500, .5, 4], ['Iron', 1200, 1, 3], ['TV', 100, 4, 7], ['Hair dryer', 2000, .15, 7], ['Games console', 150, 2, 5], ['Laptop', 60, 6, 5], ['Wi-Fi router', 10, 24, 7]];
    const use = (h, d) => `${h < 1 ? Math.round(h * 60) + ' mins' : h === 24 ? 'Always on' : h + (h === 1 ? ' hour' : ' hours')}${h === 24 ? '' : d === 7 ? ' a day' : `, ${d} days a week`}`;
    const rows = A.map(([n, w, h, d]) => ({ n, w, h, d, y: w / 1000 * h * d * 52 * EL / 100 })).sort((a, b) => b.y - a.y);
    return `<h3 id="appliances">Running costs of common appliances</h3><p>${JAN} The watts are typical, and we've assumed each one draws full power while it's on, so things with a thermostat, like an oven or an iron, will cost less than this.</p>
    ${exTable('Yearly running cost of common household appliances', ['Appliance', 'Power', 'Use', 'An hour', 'A year'], rows.map((r) => [r.n, `${r.w.toLocaleString('en-GB')}W`, use(r.h, r.d), pp(r.w / 1000 * EL), gbp(r.y)]))}
    <p>Fridges and freezers are different, because they run all day but only draw power some of the time. Find the kWh a year on the energy label and multiply it by your unit rate. One labelled 250 kWh costs about ${gbp(250 * EL / 100)} a year to run.</p>
    <p>For some of these we have a calculator that goes further: <a href="../electric-heater-running-costs/">electric heaters</a>, <a href="../shower-cost/">showers</a>, <a href="../heated-airer-vs-tumble-dryer/">tumble dryers and heated airers</a>, <a href="../dehumidifier-running-costs/">dehumidifiers</a>, <a href="../cooking-costs/">ovens and hobs</a>, and <a href="../device-charging-cost/">phones and laptops</a>.</p>`; },
  'dehumidifier-running-costs': () => `<h3>Cost by type of dehumidifier</h3><p>${JAN} The month is 30 days at eight hours a day.</p>
    ${exTable('Dehumidifier running cost by power', ['Dehumidifier', 'An hour', 'Eight hours', 'A month'], [['Small compressor, 160W', 160], ['Typical compressor, 220W', 220], ['Large compressor, 300W', 300], ['Desiccant, 550W', 550]].map(([n, w]) => [n, pp(w / 1000 * EL), pp(w / 1000 * 8 * EL), gbp(w / 1000 * 240 * EL / 100)]))}`,
  'energy-bill-increase': () => `<h3>How much bills go up by size of home</h3><p>These are for a whole year at each set of prices, by Direct Debit, using Ofgem's low, medium and high figures for energy use. January's prices only last until 31 March 2027, so your real year will be a mix.</p>
    ${exTable('Yearly energy bill before and after 1 January 2027 by size of home', ['Home', 'At Oct to Dec prices', 'At Jan to Mar prices', 'Extra a month'], [['Low: flat or one bed', 0], ['Medium: two or three beds', 1], ['High: four beds or more', 2]].map(([n, i]) => { const y = (t) => (E.TDCV.elec[i] * t.electricity.unit + E.TDCV.gas[i] * t.gas.unit + 365 * (t.electricity.standing + t.gas.standing)) / 100; return [n, gbp(y(C)), gbp(y(N)), gbp((y(N) - y(C)) / 12)]; }))}`,
  'take-home-pay': () => `<h3>Take-home pay by salary</h3><p>These are for the ${E.TAX.year} tax year, with 5% of salary going into a pension and no student loan. Scotland has its own Income Tax bands, so it's shown separately.</p>
    ${exTable('Take-home pay a month and a year by salary', ['Salary', 'England, Wales and NI, a month', 'Scotland, a month', 'England, Wales and NI, a year'], [20000, 25000, 30000, 35000, 40000, 50000, 60000, 80000, 100000].map((g) => { const r = E.takeHome({ gross: g, pensionPct: 5 }), s = E.takeHome({ gross: g, pensionPct: 5, scotland: true }); return [gbp(g), gbp(r.net / 12), gbp(s.net / 12), gbp(r.net)]; }))}
    <p>Thinking about more pay? See <a href="../pay-rise-take-home-calculator/">how much of a rise you'd keep</a>, or <a href="../is-a-new-job-worth-it/">whether a new job is worth it</a> after the cost of getting there.</p>`,
  'savings-tax': () => { const t = (inc, pot, year) => E.savingsTax({ income: inc, interest: pot * .045, year }).tax; const row = (inc, pot) => [`${gbp(pot)} saved, earning ${gbp(inc)}`, gbp(pot * .045), gbp(t(inc, pot, '2026')), gbp(t(inc, pot, '2027'))];
    return `<h3>How much tax on different amounts of savings</h3><p>These assume an ordinary account paying 4.5%. Interest in an ISA isn't taxed at all.</p>
    ${exTable('Tax on savings interest now and from April 2027', ['Savings and pay', 'Interest a year', 'Tax in 2026/27', 'Tax from April 2027'], [row(35000, 10000), row(35000, 20000), row(35000, 40000), row(60000, 10000), row(60000, 20000), row(60000, 40000)])}`; },
  'mortgage-overpay': () => `<h3>What different overpayments save</h3><p>This is a £200,000 repayment mortgage at 4.5% with 25 years left. Most fixed deals let you overpay by up to 10% of what you owe each year without a charge, but check yours first.</p>
    ${exTable('Interest and time saved by overpaying a mortgage', ['Extra a month', 'Paid off sooner by', 'Interest saved'], [50, 100, 200, 300, 500].map((x) => { const r = E.mortgage({ loan: 200000, ratePct: 4.5, years: 25, monthlyOver: x }); const y = Math.floor(r.monthsSaved / 12), m = r.monthsSaved % 12; return [gbp(x), `${y ? y + (y === 1 ? ' year' : ' years') : ''}${m ? `${y ? ' ' : ''}${m} month${m === 1 ? '' : 's'}` : ''}`, gbp(r.interestSaved)]; }), { width: 560 })}`,
  'mortgage-rate-rise': () => `<h3>What a rate rise adds to your payment</h3><p>These are repayment mortgages with 20 years left, going up from 4%. The figures show the extra each month.</p>
    ${exTable('Extra monthly mortgage payment when the rate rises from 4%', ['You owe', 'To 4.5%', 'To 5%', 'To 6%'], [100000, 150000, 200000, 300000].map((b) => [gbp(b), ...[4.5, 5, 6].map((r) => gbp(E.mortgageRateChange({ balance: b, years: 20, fromPct: 4, toPct: r }).month))]), { width: 560 })}`,
  'moving-house': () => { const t = (n, p, f) => gbp(E.propertyTax({ nation: n, price: p, firstTime: f }).tax); return `<h3>Property tax by price and nation</h3><p>This is the tax on a home you'll live in, when it'll be the only one you own. England and Northern Ireland charge Stamp Duty, Scotland charges LBTT and Wales charges LTT.</p>
    ${exTable('Property tax when buying a main home in each UK nation', ['Price', 'England and NI', 'England and NI, first home', 'Scotland', 'Wales'], [200000, 250000, 300000, 400000, 500000, 750000].map((p) => [gbp(p), t('eng', p), t('eng', p, true), t('sco', p), t('wal', p)]))}`; },
  'car-cost-per-mile': () => { const row = (n, mi) => { const r = E.carCostPerMile({ miles: mi, mpg: 35, pencePerLitre: 165, insurance: 600, tax: 200, servicing: 300, repairs: 250, other: 100, price: 20000, valueLater: 11000, years: 4 }); return [n, pp(r.running * 100), pp(r.perMile * 100), gbp(r.total)]; };
    return `<h3>The more you drive, the less each mile costs</h3><p>It's the same car each time. In real life one that does more miles also loses value faster and needs more tyres and servicing, so the gap is a bit smaller than this.</p>
    ${exTable('Car cost per mile by yearly mileage', ['Miles a year', 'Fuel per mile', 'Everything per mile', 'Total a year'], [4000, 6000, 8000, 10000, 12000, 15000].map((m) => row(m.toLocaleString('en-GB'), m)), { width: 600 })}`; },
  'ev-vs-petrol': () => { const c = (mi, home) => E.carRunningCost({ miles: mi, mpg: 35, pencePerLitre: 165, milesPerKwh: 3.5, homeShare: home, publicShare: (1 - home) / 2, rapidShare: (1 - home) / 2, homePence: EL, publicPence: 54, rapidPence: 82 });
    const per = (kpence) => kpence / 3.5;
    return `<h3>Cost per mile by where you charge</h3><p>This is fuel or electricity only. The petrol car does 35 miles to the gallon at 165p a litre, and the electric one does 3.5 miles per kWh. Home charging is at the price cap rate from 1 January 2027 (${EL}p) and includes the 10% or so that's lost on the way into the battery.</p>
    ${exTable('Electric and petrol car cost per mile by where you charge', ['How it is fuelled', 'Per mile', '8,000 miles a year'], [['Petrol', 165 * 4.54609 / 35], ['Electric, charged at home', per(EL * 1.1)], ['Electric, street or car park (54p)', per(54)], ['Electric, rapid charger (82p)', per(82)]].map(([n, x]) => [n, pp(x), gbp(x * 80)]), { width: 600 })}
    <p>So an electric car is much cheaper to run if you can charge at home. If you'd rely on rapid chargers, it can cost more than petrol. A cheap overnight tariff brings the home figure down further.</p>`; },
  'redundancy-pay': () => `<h3>Statutory redundancy pay by age and service</h3><p>This is for someone earning £${E.REDUNDANCY.weekCap} a week or more, which is the most that counts, if they're made redundant on or after ${E.REDUNDANCY.capFrom}.</p>
    ${exTable('Maximum statutory redundancy pay by age and years of service', ['Full years there', 'Aged 30', 'Aged 40', 'Aged 50', 'Aged 60'], [2, 5, 10, 15, 20].map((y) => [String(y), ...[30, 40, 50, 60].map((a) => (a - y < 16 ? 'n/a' : gbp(E.redundancyPay({ age: a, years: y, weeklyPay: E.REDUNDANCY.weekCap }).statutory)))]), { width: 600 })}`,
  'state-pension-tax': () => `<h3>Tax with a private pension on top</h3><p>This is for someone who gets the full new State Pension of £${E.PENSION_TAX.fullNewSP.toLocaleString('en-GB', { minimumFractionDigits: 2 })} from April 2027, in England, Wales or Northern Ireland.</p>
    ${exTable('Tax a year on the full State Pension plus a private pension from April 2027', ['Private pension a year', 'Total income', 'Tax a year'], [0, 1000, 2500, 5000, 10000, 20000].map((o) => [gbp(o), gbp(13036.4 + o), gbp(E.statePensionTax({ statePension: 13036.4, otherPension: o }).tax)]), { width: 560 })}`,
  'savings-growth': () => `<h3>What £100 a month could grow to</h3><p>This is growth of 5% a year before a 0.5% charge, in an ordinary account or ISA with no tax relief. It isn't adjusted for inflation, and investments can go down as well as up.</p>
    ${exTable('What £100 a month could grow to over time', ['Years', 'You pay in', 'It could be worth'], [5, 10, 20, 30, 40].map((y) => [String(y), gbp(1200 * y), gbp(E.savingsGrowth({ monthly: 100, years: y, growthPct: 5, feePct: .5 }).pot)]), { width: 520 })}`,
  'nursery': () => { const n = (d) => E.nurseryCost({ age: 'toddler', daysWeek: d, hoursDay: 10, dayRate: 75, weeks: 51, extrasWeek: 0, parents: [{ gross: 32000, pensionPct: 5 }, { gross: 45000, pensionPct: 5 }] }); return NURS(n); },
  'gym-membership': () => `<h3>What each visit really costs</h3>${exTable('Gym cost per visit by monthly fee and how often you go', ['Monthly fee', '2 visits a month', '4 visits', '8 visits', '12 visits'], [20, 30, 45, 70].map((f) => [gbp(f), ...[2, 4, 8, 12].map((v) => gbp2(f / v))]), { width: 600 })}`,
  'new-boiler': () => `<h3>Savings by how old your boiler is</h3><p>This is for a home using 9,500 kWh of gas a year at the price cap rate from 1 January 2027 (${GAS}p), changing to a 92% efficient boiler.</p>
    ${exTable('Yearly gas saving from a new boiler', ['Your boiler now', 'Saving a year', 'Years to pay back £3,700'], [[70, 'G-rated, 70%'], [78, 'About 78%'], [85, 'About 85%']].map(([e, n]) => { const s = 9500 * GAS / 100 * (1 - e / 92); return [n, gbp(s), String(Math.round(3700 / s))]; }), { width: 560 })}`
};
function NURS(n) {
  return `<h3>Cost by days a week</h3><p>This is the same family, at £75 a day for 51 weeks, before extras like meals.</p>
    ${exTable('Nursery cost a year by days a week after free hours and Tax-Free Childcare', ['Days a week', 'Full price a year', 'You pay a year', 'You pay a month'], [2, 3, 4, 5].map((d) => { const r = n(d); const net = r.net; return [String(d), gbp(d * 75 * 51), gbp(net), gbp(net / 12)]; }), { width: 600 })}`;
}
export const exampleTable = (id) => (table[id] ? table[id]() : '');
