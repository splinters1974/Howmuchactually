import { calcPage, field, dated } from '../lib/layout.mjs';
import { byId } from '../data/calculators.mjs';
import { exTable } from '../lib/tables.mjs';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url), E = req('../../assets/js/engine.js'), T = req('../../assets/js/tariffs.js');
const C = E.COMPANY_CAR, M = C.mileage, N = E.companyCarRules('2027-04-06'); // C: 2026/27, N: 2027/28
const gbp = (n) => '£' + Math.round(n).toLocaleString('en-GB');
const near = (n) => gbp(Math.round(n / 10) * 10);
const ext = (href, text) => `<li><a href="${href}" rel="noopener">${text}</a></li>`;
const sel = (id, label, opts, hint = '') => `<div><label for="${id}">${label}</label><select id="${id}">${opts.map(([v, t, s]) => `<option value="${v}"${s ? ' selected' : ''}>${t}</option>`).join('')}</select>${hint ? `<p class="hint field-hint">${hint}</p>` : ''}</div>`;
const SIZES = [['0', 'Small (petrol up to 1.4, diesel up to 1.6 litre)'], ['1', 'Medium (up to 2.0 litre)', 1], ['2', 'Large (2.1 litre or bigger)']];

// The example the page starts with, worked out by the same engine as the calculator. CHECK EACH APRIL.
export const CC = { salary: 60000, list: 40000, personal: 8000, business: 6000, allowance: 500, price: 30000, worth: 16000, years: 4, ins: 600, tax: 200, serv: 300, rep: 250, oth: 100, mpk: 3.5 };
const miles = CC.personal + CC.business;
const own = E.carCostPerMile({ miles, mpg: T.mpg.petrol, pencePerLitre: T.fuel.petrol, insurance: CC.ins, tax: CC.tax, servicing: CC.serv, repairs: CC.rep, other: CC.oth, price: CC.price, valueLater: CC.worth, years: CC.years }).total;
// Home charging at the January to March 2027 price cap, so the words on the page stay right after 1 January
const exCarFor = (rules) => E.companyCarCost({ rules, salary: CC.salary, listPrice: CC.list, type: 'e', foregoneYear: CC.allowance * 12, fuelCost: miles / CC.mpk * T.next.electricity.unit / 100, businessMiles: CC.business, mileagePence: T.companyMileage.e });
const exCar = exCarFor(C), exCarN = exCarFor(N);
const exAll = (p) => E.carAllowanceCost({ salary: CC.salary, allowanceMonth: CC.allowance, businessMiles: CC.business, mileagePence: p, runningCost: own });
const full = exAll(M.first), low = exAll(T.companyMileage.petrol[1]);

const taxRow = (name, o, rules) => { const a = E.companyCarCost({ rules, salary: 35000, listPrice: CC.list, ...o }), pct = a.pct, v = a.carValue; return [name, pct + '%', gbp(v), gbp(v * .2), gbp(v * .4)]; };
const petrolMile = T.fuel.petrol * 4.54609 / T.mpg.petrol; // pence
const freeFuel = (r) => { const v = r.fuelMultiplier * .32; return `If your employer pays for any private petrol or diesel, you're taxed on ${gbp(r.fuelMultiplier)} times your car's percentage. For a car at 32%, that's ${gbp(v)} of extra taxable pay, or ${gbp(v * .4)} a year for a 40% taxpayer. At ${Math.round(petrolMile)}p a mile for petrol, you'd need to drive about ${(Math.round(v * .4 / (petrolMile / 100) / 100) * 100).toLocaleString('en-GB')} private miles a year to break even.`; };
const taxTable = (r) => exTable(`Company car tax a year on a £40,000 car, ${r.year}`, ['Car', 'Percentage', 'Counts as pay', 'Tax at 20%', 'Tax at 40%'], [
  ['Electric', { type: 'e' }], ['Plug-in hybrid, 70 to 129 electric miles', { type: 'phev', co2: 20, range: 80 }], ['Plug-in hybrid, 40 to 69 electric miles', { type: 'phev', co2: 30, range: 45 }],
  ['Petrol, 100g/km of CO2', { type: 'petrol', co2: 100 }], ['Petrol, 130g/km of CO2', { type: 'petrol', co2: 130 }], ['Petrol, 155g/km or more', { type: 'petrol', co2: 160 }]].map(([n, o]) => taxRow(n, o, r)));

function extra() {
  const nx = C.electricNext;
  return `<h2 id="company-car-tax">How much is company car tax in ${dated(C.year, N.year)}?</h2>
    <p>HMRC treats a company car you can use privately as extra pay. The amount is a percentage of the car's list price, and you pay your normal rate of Income Tax on it. There's no National Insurance for you to pay. Commuting counts as private use.</p>
    ${dated(taxTable(C), taxTable(N), 'div')}
    <p>Diesels are the same as petrol if they meet the RDE2 standard. Older ones add four percentage points, up to the 37% limit. The electric rate is going up: ${dated(`${nx['2027/28']}% in 2027/28, `, '')}${nx['2028/29']}% in 2028/29 and ${nx['2029/30']}% in 2029/30.</p>
    <h2 id="mileage">Do you get 55p a mile with a car allowance?</h2>
    <p>Not always. For ${dated(C.year, N.year)}, ${M.first}p a mile for the first ${M.limit.toLocaleString('en-GB')} business miles, then ${dated(M.after + 'p', N.mileage.after + 'p')}, is the most your employer can pay you tax-free for using your own car. They can pay less, and some do because the allowance is meant to cover part of the cost.</p>
    <p>If you're paid less, you can claim tax relief on the difference. Say you drive ${CC.business.toLocaleString('en-GB')} business miles and get ${T.companyMileage.petrol[1]}p a mile. That's ${gbp(low.paid)}, against ${gbp(low.approved)} at the full rate. You can claim relief on the ${gbp(low.under)} between them, which is worth ${gbp(low.relief)} to a 40% taxpayer. Our guide explains <a href="../../guides/claim-tax-back-on-work-mileage/">how to claim it, and how far back you can go</a>.${dated(' The rate for miles over 10,000 is due to go up from 25p to 35p in April 2027.', '')}</p>
    <p>Company cars have their own, lower rates, because your employer already pays for the car. From 1 December 2026 they're ${T.companyMileage.e}p a mile for electric cars charged at home, ${T.companyMileage.petrol[0]}p to ${T.companyMileage.petrol[2]}p for petrol and ${T.companyMileage.diesel[0]}p to ${T.companyMileage.diesel[2]}p for diesel.</p>
    <h2 id="free-fuel">Is free private fuel worth having?</h2>
    <p>Usually not, unless you drive a lot of private miles. ${dated(freeFuel(C), freeFuel(N))} Electricity doesn't count as fuel here, so there's no charge if your employer pays for that.</p>
    <h2 id="salary-sacrifice">How does salary sacrifice for a car work?</h2>
    <p>You give up part of your pay before tax, and your employer leases a car for you. You save Income Tax and National Insurance on what you give up, then pay company car tax. It works well for electric cars because their percentage is so low. For anything over ${C.opraOver}g/km of CO2, you're taxed on the pay you gave up if that's more than the car's taxable value, so most of the saving goes.</p>
    <p>Lower pay can also mean less paid into your pension, a smaller mortgage offer and lower maternity pay. Ask what you'd owe if you left your job before the lease ends. Our guide has <a href="../../guides/electric-car-salary-sacrifice/">the costs year by year, and the questions to ask before you sign</a>.</p>`;
}

export const pages16 = [calcPage({
  calc: byId['company-car'], crumb: 'Company car or allowance', script: 'calcs/company-car.js', areaBar: false, ofgem: false, explain: false,
  photo: 'thumb-car-finance', photoAlt: 'Car keys on a kitchen table, with a car parked outside the window',
  meta: `<span>Company car tax and mileage rates for ${dated(C.year, N.year)}</span><span>Estimates, not tax advice</span>`,
  title: 'Company car or car allowance? UK tax calculator 2026/27',
  description: 'Compare a company car, salary sacrifice or a car allowance after tax, counting benefit in kind, business miles, mileage pay and what your own car costs.',
  h1: 'Should I take the company car or the car allowance?',
  answer: `<strong>It often comes down to what you're paid per mile and how much your own car costs to run.</strong> In our example, a £40,000 electric company car costs a 40% taxpayer about ${dated(near(exCar.total), near(exCarN.total))} a year, charged at home at January 2027 prices. A £500 a month allowance towards a £30,000 petrol car leaves them about ${near(full.total)} to find if they get 55p a mile for work trips, but about ${near(low.total)} if they only get ${T.companyMileage.petrol[1]}p. Put in your own figures to see which is better for you.`,
  inputs: `<fieldset><legend>What would you like to work out?</legend>
      <div class="segmented" role="radiogroup" aria-label="What to work out">
        <input type="radio" name="mode" id="mode-both" value="both" checked><label for="mode-both">Car or allowance</label>
        <input type="radio" name="mode" id="mode-car" value="car"><label for="mode-car">Company car</label>
        <input type="radio" name="mode" id="mode-allow" value="allow"><label for="mode-allow">Allowance</label>
      </div></fieldset>
    <fieldset><legend>You and your miles</legend>
      <div class="form-row">${field('salary', 'Your salary before tax', CC.salary, '£ a year', { step: 500, hint: 'Take off any pension payments. Leave out the car allowance' })}${sel('nation', 'Where you live', [['ruk', 'England, Wales or Northern Ireland', 1], ['scot', 'Scotland']])}</div>
      <div class="form-row">${field('personal', 'Personal miles a year', CC.personal, 'miles', { step: 500, hint: 'Your commute counts as personal' })}${field('business', 'Business miles a year', CC.business, 'miles', { step: 500, hint: 'Trips for work, but not to your usual workplace' })}</div></fieldset>
    <fieldset data-side="car"><legend>The company car</legend>
      <div class="form-row">${sel('c-type', 'What sort of car?', [['e', 'Electric', 1], ['phev', 'Plug-in hybrid'], ['petrol', 'Petrol, or a hybrid you can\'t plug in'], ['diesel', 'Diesel']])}${field('list', 'List price', CC.list, '£', { step: 500, hint: 'The price new, with VAT and extras, before any discount. Not what your employer paid' })}</div>
      <div class="form-row" data-ctype="phev petrol diesel" hidden>${field('co2', 'CO2 emissions', 130, 'g/km', { step: 1, hint: 'On the V5C logbook, or look the car up on gov.uk' })}<div data-ctype="phev" hidden>${field('range', 'Electric-only range', 45, 'miles', { step: 1, hint: 'The official figure' })}</div></div>
      <div data-ctype="diesel" hidden><label class="check"><input type="checkbox" id="rde2" checked><span>It meets the RDE2 standard (Euro 6d)</span></label><p class="hint" style="margin-top:0">Most diesels new since 2021 do. If the car's record on gov.uk doesn't say Euro 6d, untick it.</p></div>
      <div class="form-row">${sel('how', 'How do you get it?', [['emp', 'My employer provides it', 1], ['ss', 'Salary sacrifice']])}<div data-ss hidden>${field('ss', 'Pay you give up, before tax', 550, '£ a month', { step: 10, hint: 'An example. Your quote will show it' })}</div></div>
      <div class="form-row">${field('c-rate', 'What you get per business mile', T.companyMileage.e, 'p', { step: 1, hint: 'We fill in HMRC\'s rate for this kind of car. Put 0 if you don\'t get anything' })}<div></div></div>
      <label class="check"><input type="checkbox" id="free"><span>My employer pays for all my fuel or charging, personal miles too</span></label>
      <details class="more-figures"><summary>Fuel use, and anything you pay towards the car</summary>
        <div class="form-row" data-ctype="phev petrol diesel" hidden>${sel('c-size', 'Engine size', SIZES, 'Sets the mileage rate and a typical mpg')}${field('c-mpg', 'Miles per gallon', T.mpgBySize.petrol[1], 'mpg', { step: 1, hint: 'For a plug-in hybrid, go by your dashboard, as it depends how often you charge' })}</div>
        <div class="form-row" data-ctype="e">${field('c-mpk', 'Efficiency', CC.mpk, 'miles/kWh', { step: 0.1, hint: 'Our estimate' })}<div></div></div>
        <div class="form-row">${field('contrib', 'What you pay for private use', 0, '£ a month', { step: 10, hint: 'From your pay after tax. It cuts the taxable value' })}<div></div></div>
      </details></fieldset>
    <fieldset data-side="allow"><legend>The car allowance</legend>
      <div class="form-row">${field('allow', 'Car allowance', CC.allowance, '£ a month', { step: 25, hint: 'Before tax. An example. Put 0 if there isn\'t one' })}${field('a-rate', 'What you get per business mile', M.first, 'p', { step: 1, hint: `${M.first}p is the most that's tax-free. Check your policy, as yours may be less` })}</div></fieldset>
    <fieldset data-side="allow"><legend>The car you'd run yourself</legend>
      <div class="segmented" role="radiogroup" aria-label="Buy or lease your own car" style="margin-bottom:14px">
        <input type="radio" name="o-own" id="o-buy" value="buy" checked><label for="o-buy">Buy it</label>
        <input type="radio" name="o-own" id="o-lease" value="lease"><label for="o-lease">Lease it</label>
      </div>
      <div class="form-row">${sel('o-type', 'It runs on', [['petrol', 'Petrol', 1], ['diesel', 'Diesel'], ['e', 'Electricity']])}<div></div></div>
      <div class="form-row three" data-own="buy">${field('o-price', 'What you\'d pay', CC.price, '£', { step: 500 })}${field('o-worth', 'What it\'ll be worth', CC.worth, '£', { step: 500, hint: 'When you sell it' })}${field('o-years', 'Years you\'ll keep it', CC.years, 'years', { step: 1 })}</div>
      <div data-own="lease" hidden><div class="form-row three">${field('l-up', 'Deposit', 3150, '£', { step: 100, hint: "The initial rental. You don't get it back" })}${field('l-mon', 'Monthly lease', 350, '£', { step: 5, hint: 'With VAT' })}${field('l-term', 'Length of lease', 36, 'months', { step: 6 })}</div>
        <div class="form-row">${sel('l-serv', 'Servicing and tyres', [['own', 'I\'d pay as they come up', 1], ['pack', 'Add a maintenance package'], ['inc', 'Included in the monthly lease']])}<div data-pack hidden>${field('l-pack', 'Maintenance package', 30, '£ a month', { step: 5, hint: 'An example. Use the price on your quote' })}</div></div>
        <p class="hint" style="margin-top:0">We leave out car tax, as most leases include it. Ask for a quote that covers all your miles and allows business use, or you could face extra charges.</p></div>
      <details class="more-figures"><summary>Fuel use, insurance and upkeep</summary>
        <div class="form-row" data-otype="petrol diesel">${sel('o-size', 'Engine size', SIZES, 'Fills in a typical mpg')}${field('o-mpg', 'Miles per gallon', T.mpgBySize.petrol[1], 'mpg', { step: 1 })}</div>
        <div class="form-row" data-otype="e" hidden>${field('o-mpk', 'Efficiency', CC.mpk, 'miles/kWh', { step: 0.1 })}<div></div></div>
        <div class="form-row">${field('ins', 'Insurance', CC.ins, '£ a year', { step: 25, hint: 'Make sure it covers business use' })}<div data-own="buy">${field('vtax', 'Car tax', CC.tax, '£ a year', { step: 5 })}</div></div>
        <div class="form-row" data-upkeep>${field('serv', 'Servicing and MOT', CC.serv, '£ a year', { step: 25 })}${field('rep', 'Tyres and repairs', CC.rep, '£ a year', { step: 25 })}</div>
        <div class="form-row">${field('oth', 'Everything else', CC.oth, '£ a year', { step: 25, hint: 'Breakdown cover, loan interest' })}<div></div></div>
      </details></fieldset>
    <details class="more-figures"><summary>Fuel and electricity prices</summary>
      <div class="form-row three">${field('p-petrol', 'Petrol', T.fuel.petrol, 'p/litre', { step: 0.1 })}${field('p-diesel', 'Diesel', T.fuel.diesel, 'p/litre', { step: 0.1 })}${field('p-e', 'Electricity', 26.32, 'p/kWh', { step: 0.01, hint: 'The price cap. Less on an EV tariff' })}</div></details>`,
  result: `<span class="tag" data-out="rate-label">Company car rates for ${C.year}</span><p class="verdict" data-out="verdict">–</p>
    <div class="cost-split num"><div data-box="car"><div class="label" data-out="car-label">Company car</div><div class="val" data-out="car">–</div></div><div data-box="allow"><div class="label">Allowance, own car</div><div class="val" data-out="allow">–</div></div></div>
    <div data-side="car"><h2 class="side-h" data-out="car-h">What the company car costs you a year</h2><table class="period-table num"><tbody data-out="car-rows"></tbody></table></div>
    <div data-side="allow"><h2 class="side-h">What the allowance leaves you to pay a year</h2><table class="period-table num"><tbody data-out="allow-rows"></tbody></table></div>
    <p class="result-note" data-out="note"></p>`,
  extra: extra(),
  changes: `<ul><li>The two sides may be very different cars. We compare what each one costs you, so think about which you'd rather drive too.</li><li>An allowance is steady, but running your own car isn't. Repairs and what it's worth when you sell are your risk. With a company car, they're your employer's.</li><li>We've used your salary to work out your tax bands. The value of a company car also counts towards your income for the <a href="../../guides/100k-tax-trap/">£100,000 childcare and tax limit</a> and for the Child Benefit charge, which starts at £60,000. We don't take off any lost Child Benefit or childcare help.</li><li>We haven't counted student loan repayments. An allowance counts as pay for those, but the value of a company car doesn't.</li><li>If you pay towards the price of the car itself, up to £5,000 of it comes off the list price. Take it off before you type the price in.</li><li>If you pay for work fuel in a company car and get back less than it cost, you can claim tax relief on the difference. We haven't counted that.</li><li>If you only have the car for part of the year, you pay tax for that part.</li></ul>`,
  method: `<p>Company car tax is the list price times HMRC's percentage for that car, less anything you pay for private use. We add that to your salary and work out the extra Income Tax. If you turn down cash for a car over ${C.opraOver}g/km of CO2, we use the cash instead when it's higher, which is HMRC's rule. We then add the fuel or charging you pay for, and take off the mileage payments you get back.</p><p>For the allowance, we add it to your salary and take off the extra Income Tax and National Insurance. Mileage payments up to HMRC's approved amount are tax-free. If you're paid less than that, we take off the tax relief you can claim, and if you're paid more, we tax the extra. Then we set all that against the full cost of running your own car: fuel for every mile, insurance, tax, upkeep and either the value it loses or the lease. For a lease, we spread the deposit over the term and add the monthly payments, which usually start a month after the deposit, plus any maintenance package.</p><p>Mpg figures are typical ones by engine size, from HMRC's averages with an allowance for real driving. Your own figure is better. For a plug-in hybrid we only count the fuel, so add what you spend on charging to what you'd compare.</p>`,
  sources: ext('https://www.gov.uk/hmrc-internal-manuals/employment-income-manual/eim24705', 'HMRC: company car percentages for 2026/27, by CO2 and electric range') + ext('https://www.gov.uk/government/publications/rates-and-allowances-travel-mileage-and-fuel-allowances/travel-mileage-and-fuel-rates-and-allowances', 'gov.uk: 55p and 25p mileage rates, and the £29,200 fuel figure, for 2026/27') + ext('https://www.gov.uk/government/publications/budget-2026-overview-of-tax-legislation-and-rates-ootlar/annex-a-rates-and-allowances', 'gov.uk: company car percentages for 2027/28, from the October 2026 Budget') + ext('https://www.gov.uk/government/publications/budget-2026-overview-of-tax-legislation-and-rates-ootlar/budget-2026-overview-of-tax-legislation-and-rates-ootlar', 'gov.uk: the 35p mileage rate and £30,200 fuel figure from April 2027') + ext('https://www.gov.uk/guidance/advisory-fuel-rates', 'HMRC: mileage rates for company cars from 1 December 2026') + ext('https://www.gov.uk/hmrc-internal-manuals/employment-income-manual/eim44070', 'HMRC: how a car is taxed when you give up cash for it') + ext('https://www.gov.uk/government/publications/income-tax-company-car-tax-rates-2028-to-2030/taxation-of-company-cars-the-appropriate-percentage-for-tax-years-2028-to-2029-and-2029-to-2030', 'gov.uk: company car percentages for 2028 to 2030') + ext('https://www.gov.uk/calculate-tax-on-company-cars', 'gov.uk: HMRC\'s own company car tax calculator') + ext('https://www.gov.uk/tax-relief-for-employees/vehicles-you-use-for-work', 'gov.uk: claim tax relief for using your own car for work'),
  faq: [
    ['Is a company car worth it?', `An electric one often is, because only ${dated(`${C.zero}% of its list price is taxed in ${C.year}`, `${N.zero}% of its list price is taxed in ${N.year}`)}. On a £40,000 car that's ${dated(gbp(400 * C.zero * .4), gbp(400 * N.zero * .4))} a year at 40%, and your employer covers the insurance, servicing and lost value. A high-emission petrol car at 37% would cost £5,920 in tax, so an allowance may well be better.`],
    ['Is a car allowance taxed?', "Yes, like the rest of your pay. You pay Income Tax and National Insurance on it, so £500 a month is worth about £290 to a 40% taxpayer and £360 to a basic-rate one."],
    ['Can I get 55p a mile and a car allowance?', `You can, if your employer's policy allows it. The mileage payments are tax-free up to 55p for the first 10,000 business miles and ${dated('25p', '35p')} after that. If they pay less because you get an allowance, <a href="../../guides/claim-tax-back-on-work-mileage/">claim tax relief on the difference</a>.`],
    ['Can I claim 55p a mile in a company car?', "No. That rate is for your own car. For a company car, your employer can use HMRC's lower rates, which only cover the fuel or electricity."],
    ['Does my commute count as business miles?', "No. Travel between home and your usual workplace is personal. Trips to clients, other sites or a temporary workplace normally count as business."],
    ['Can I use my car allowance to lease a car?', "Yes, usually. The allowance is part of your pay, so you can normally spend it on a lease, a loan or a car you already own. Check whether your employer has rules on the car's age or emissions, and make sure the lease allows business use and enough miles."],
    ['Do I pay National Insurance on a company car?', "No, only Income Tax. Your employer pays National Insurance on its value."]
  ],
  related: ['car-cost-per-mile', 'lease-pcp-buy']
})];
