import { createRequire } from 'node:module';
import { calcPage, field } from '../lib/layout.mjs';
import { byId } from '../data/calculators.mjs';
import { exTable } from '../lib/tables.mjs';

const require = createRequire(import.meta.url);
const E = require('../../assets/js/engine.js');

const ext = (href, text) => `<li><a href="${href}" rel="noopener">${text}</a></li>`;
const head = (tag) => `<span class="tag" data-out="rate-label">${tag}</span><p class="verdict" data-out="verdict">–</p>`;
const gbp = (n) => '£' + Math.round(n).toLocaleString('en-GB');
const pct = (r) => (Math.round(r * 1000) / 10) + '%';
const sel = (id, label, opts, hint = '') => `<div><label for="${id}">${label}</label><select id="${id}">${opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>${hint ? `<p class="hint field-hint">${hint}</p>` : ''}</div>`;
const CHECKED_TAX = '6 December 2026';

// ---------- One car, paid for four ways. The calculator, its worked example and the car finance guide all start from these ----------
// APR: the average rate people with new cars reported to the FCA (7.4%, Yonder research published September 2025).
// The PCP payment is the one that rate gives. The lease is set at about what the car loses in value: our assumption, not a market price.
export const CAR_EX = {
  months: 36, milesYear: 10000, allowanceYear: 10000, savingsPct: 4,
  lease: { upfront: 2970, monthly: 330, payments: 35, fees: 0, excessPence: 10 },
  pcp: { deposit: 3000, monthly: 461, payments: 36, fees: 10, excessPence: 10, balloon: 15000, value: 15500 },
  buy: { price: 30000, borrow: 27000, apr: 7.4, value: 15500 }
};
export const carEx = (o = {}, value = CAR_EX.buy.value) => {
  const base = { ...CAR_EX, ...o, pcp: { ...CAR_EX.pcp, value } };
  const hp = E.carFinance({ ...base, buy: { ...CAR_EX.buy, value } }), cash = E.carFinance({ ...base, buy: { ...CAR_EX.buy, borrow: 0, value } });
  return { lease: hp.lease, pcp: hp.pcp, hp: hp.buy, cash: cash.buy, excessMiles: hp.excessMiles };
};
function carTable() {
  const r = carEx(), low = carEx({}, 12500), over = carEx({ milesYear: 12000 });
  const x = CAR_EX, hpMonthly = (x.buy.borrow + r.hp.loanCost) / x.months, q = E.pcpInterest({ price: x.buy.price, ...x.pcp });
  const leasePaid = x.lease.upfront + x.lease.monthly * x.lease.payments, pcpPaid = x.pcp.deposit + x.pcp.monthly * x.pcp.payments + x.pcp.fees + x.pcp.balloon;
  const dep = x.buy.price - x.buy.borrow;
  return `<h2 id="pcp-or-lease">What's the difference between PCP and leasing?</h2>
    <p>The difference is what happens at the end. With a lease (personal contract hire, or PCH) you always hand the car back. With PCP you can hand it back, pay the final payment and keep it, or put any value above that payment towards your next car.</p>
    ${exTable('PCP and leasing compared', ['What to compare', 'PCP', 'Lease (PCH)'], [
      ['Upfront', 'A deposit', 'An initial rental, often several months of payments'],
      ['Can you own the car?', 'Yes, if you pay the final payment', 'No'],
      ['Mileage limit', 'Yes, with a charge for extra miles if you hand it back', 'Yes, with a charge for extra miles'],
      ['Who gains if it holds its value?', 'You can', 'The leasing company'],
      ['In our example', gbp(r.pcp.total) + ' over three years', gbp(r.lease.total) + ' over three years']])}
    <p>Lease if you know you'll want to hand the car back. Choose PCP if you might want to keep it. Either way, compare the total over the same months and miles, because the monthly figure on its own can mislead you. Our guide to <a href="../../guides/lease-pcp-or-buy-car-finance-explained/">PCP vs lease vs hire purchase</a> goes through the small print of each.</p>
    <h2 id="is-pcp-worth-it">When is PCP worth it, and when isn't it?</h2>
    <p>PCP can make sense if:</p>
    <ul><li>the interest rate is low, or the maker is paying part of your deposit. At 0% there's no interest to lose</li>
    <li>you want a newer car for a set time and a lower monthly payment than hire purchase</li>
    <li>you'd like protection if the car loses more value than expected, because you can hand it back and the finance company takes the loss</li>
    <li>you know your mileage and look after your cars, so there's little to pay at the end.</li></ul>
    <p>It's usually poor value if:</p>
    <ul><li>you plan to keep the car for years. Hire purchase or a cheaper loan normally costs less, because with PCP you pay interest on the final payment all the way through</li>
    <li>the rate is high. Average reported rates were 7.4% on new cars and 9.1% on used ones, in research for the FCA published in 2025</li>
    <li>you drive a lot, or your mileage is hard to predict</li>
    <li>you couldn't find the final payment, and would have to start another deal to stay on the road.</li></ul>
    <h2 id="example">The same £30,000 car, paid for four ways</h2>
    <p>This example is a new car kept for three years and driven 10,000 miles a year. PCP and hire purchase both charge 7.4% APR, and the car is worth ${gbp(x.buy.value)} at the end. For the lease, we've assumed you pay about what the car loses in value. Real lease quotes can be well above or below that, so don't read this as proof that leasing always wins.</p>
    ${exTable('PCP, lease, hire purchase and cash compared for the same car over three years', ['Over 3 years', 'PCP, then keep it', 'Lease', 'Hire purchase', 'Cash'], [
      ['Deposit or upfront', gbp(x.pcp.deposit), gbp(x.lease.upfront), gbp(dep), gbp(x.buy.price)],
      ['Monthly payment', gbp(x.pcp.monthly), gbp(x.lease.monthly), gbp(hpMonthly), 'None'],
      ['Final payment', gbp(x.pcp.balloon), 'None', 'None', 'None'],
      ['Interest and fees', gbp(q.interest), 'Built into the price', gbp(r.hp.loanCost), 'None'],
      ['Total you pay', gbp(pcpPaid), gbp(leasePaid), gbp(dep + x.buy.borrow + r.hp.loanCost), gbp(x.buy.price)],
      ['Do you own the car?', 'Yes, after the final payment', 'No', 'Yes, at the end', 'Yes, from day one'],
      ["Less what the car's worth", '−' + gbp(x.buy.value), 'Nothing', '−' + gbp(x.buy.value), '−' + gbp(x.buy.value)],
      ['Savings interest you miss', gbp(r.pcp.lostInterest), gbp(r.lease.lostInterest), gbp(r.hp.lostInterest), gbp(r.cash.lostInterest)],
      ['What it really costs', gbp(r.pcp.total), gbp(r.lease.total), gbp(r.hp.total), gbp(r.cash.total)]
    ], { total: 'What it really costs', width: 820 })}
    <p>PCP costs about ${gbp(r.pcp.total - r.hp.total)} more than hire purchase here if you keep the car, even though the monthly payment is ${gbp(hpMonthly - x.pcp.monthly)} lower. If you handed it back instead, you'd have paid ${gbp(pcpPaid - x.pcp.balloon)} and own nothing.</p>
    <h2>Depreciation, mileage and the other charges</h2>
    <p><strong>Depreciation</strong> is the value a car loses, and it's the biggest cost of a newish car however you pay. With PCP the final payment is set at the start, so if the car turns out to be worth less, you can walk away. If this one were worth £12,500 after three years, cash would cost ${gbp(low.cash.total)} and hire purchase ${gbp(low.hp.total)}, while PCP would stop at ${gbp(low.pcp.total)} because you'd hand it back.</p>
    <p><strong>Mileage.</strong> Allowances are often around 10,000 miles a year. Go 2,000 a year over for three years at 10p a mile and you'd owe ${gbp(over.lease.excess)} when a lease or PCP car goes back. If you pay the PCP final payment and keep the car, there's no mileage charge.</p>
    <p><strong>Other charges to look for:</strong> damage beyond fair wear and tear, an option to purchase fee, arrangement or delivery fees on a lease, and a charge for ending a lease early.</p>
    <p>Fuel, insurance and servicing come on top. Our <a href="../car-cost-per-mile/">car cost per mile calculator</a> adds those up, and you can also <a href="../electric-vs-petrol-car-running-costs/">compare an electric car with a petrol one</a>. This page is a guide to the sums and isn't financial advice.</p>`;
}

// Rates table for the moving house page, built from the same figures the calculator uses
function taxTable() {
  const T = E.PROPERTY_TAX;
  const rows = (bands) => bands.map(([upper, rate], i) => {
    const lower = i === 0 ? 0 : bands[i - 1][0];
    const span = upper === Infinity ? `Over ${gbp(lower)}` : i === 0 ? `Up to ${gbp(upper)}` : `${gbp(lower + 1)} to ${gbp(upper)}`;
    return `<tr><td>${span}</td><td>${pct(rate)}</td></tr>`;
  }).join('');
  const tbl = (cap, bands) => `<table class="period-table num rates-table"><caption>${cap}</caption><thead><tr><th scope="col">Part of the price</th><th scope="col">Rate</th></tr></thead><tbody>${rows(bands)}</tbody></table>`;
  return `<h2>The rates we use</h2>
    <p>You pay each rate only on the part of the price that falls in that band, like Income Tax. So on a £926,000 home in England, only the last £1,000 is taxed at 10%, and the total is ${gbp(E.propertyTax({ price: 926000 }).tax)}. Checked ${CHECKED_TAX}.</p>
    <div class="grid grid-2">${tbl('England and Northern Ireland: Stamp Duty', T.eng.main)}${tbl('Scotland: LBTT', T.sco.main)}${tbl('Wales: LTT', T.wal.main)}${tbl('Wales: LTT higher rates (additional homes)', T.wal.higher)}</div>
    <p>First-time buyers in England and Northern Ireland pay nothing up to £300,000 and 5% from £300,001 to £500,000, but get no relief at all if the price is over £500,000. In Scotland, first-time buyers pay nothing on the first £175,000. Wales has no first-time buyer relief. Buying an additional home adds 5% of the whole price in England and Northern Ireland and 8% in Scotland. Buyers who aren't UK resident pay a further 2% in England and Northern Ireland.</p>`;
}

const mDefault = E.mortgage({ loan: 200000, ratePct: 4.5, years: 25, monthlyOver: 100 });
const yrsMonths = (m) => { const y = Math.floor(m / 12), mo = m % 12; return [y ? `${y} year${y === 1 ? '' : 's'}` : '', mo ? `${mo} month${mo === 1 ? '' : 's'}` : ''].filter(Boolean).join(' and ') || '0 months'; };

export const pages5 = [

// MOVING HOUSE
calcPage({
  calc: byId['moving-house'], crumb: 'Cost of moving house', script: 'calcs/moving.js', areaBar: false, ofgem: false,
  meta: `<span>Tax rates checked ${CHECKED_TAX}</span><span>From gov.uk, Revenue Scotland and the Welsh Revenue Authority</span>`,
  title: 'How much does it cost to move house? Stamp Duty and moving costs calculator UK | How Much Actually?',
  description: 'Work out the full cost of moving house in England, Scotland, Wales or Northern Ireland: Stamp Duty, LBTT or LTT, solicitor, survey, estate agent, mortgage fees and removals.',
  h1: 'How much will it cost to move house, including Stamp Duty?',
  answer: `<strong>Stamp Duty is usually the biggest bill.</strong> On a £300,000 home in England it's ${gbp(E.propertyTax({ price: 300000 }).tax)}, or nothing if you're a first-time buyer. In Scotland the same home costs ${gbp(E.propertyTax({ nation: 'sco', price: 300000 }).tax)} in tax, and in Wales ${gbp(E.propertyTax({ nation: 'wal', price: 300000 }).tax)}. Then come the solicitor, survey, mortgage fees, removals and, if you're selling, the estate agent. Put in your price and your quotes, and we'll add it all up.`,
  photo: 'thumb-moving-house', photoAlt: 'Packed boxes and a set of house keys in a hallway',
  inputs: `<fieldset><legend>The home you're buying</legend>
      <div class="form-row">${sel('nation', 'Where is it?', [['eng', 'England'], ['ni', 'Northern Ireland'], ['sco', 'Scotland'], ['wal', 'Wales']])}${field('price', 'Price', 300000, '£', { step: 5000 })}</div>
      <label class="check"><input type="checkbox" id="ftb"> I'm a first-time buyer <span class="hint">(everyone buying with you must be too)</span></label>
      <label class="check"><input type="checkbox" id="extra"> I'll own another home when I buy this one</label>
      <label class="check" data-only="eng"><input type="checkbox" id="nonres"> I'm not UK resident</label>
    </fieldset>
    <fieldset><legend>Buying costs</legend>
      <p class="hint" style="margin-top:0">Our starting figures are only examples. Swap in your own quotes.</p>
      <div class="form-row">${field('solbuy', 'Solicitor or conveyancer', 1500, '£', { step: 50, hint: 'Including searches and other fees they pay for you' })}${field('survey', 'Survey', 500, '£', { step: 50 })}</div>
      <div class="form-row">${field('mfees', 'Mortgage fees', 1000, '£', { step: 50, hint: 'Arrangement, valuation and broker fees. Put 0 if you\'re buying with cash' })}</div>
    </fieldset>
    <fieldset><legend>Selling a home too?</legend>
      <label class="check"><input type="checkbox" id="selling" checked> I'm selling a home as well</label>
      <div data-sell>
        <div class="form-row">${field('sale', 'Sale price', 250000, '£', { step: 5000 })}${field('agent', 'Estate agent fee', 1.5, '% incl. VAT', { step: 0.1, hint: 'Your agent\'s contract shows this. Check whether it includes VAT' })}</div>
        <div class="form-row">${field('solsell', 'Solicitor for the sale', 1000, '£', { step: 50 })}${field('epc', 'EPC or Home Report', 65, '£', { step: 5, hint: 'Sellers in Scotland need a Home Report, which costs more' })}</div>
      </div>
    </fieldset>
    <fieldset><legend>The move</legend>
      <div class="form-row">${field('removals', 'Removals', 700, '£', { step: 50 })}${field('other', 'Anything else', 300, '£', { step: 50, hint: 'Mail redirection, cleaning, a day off work, bits for the new place' })}</div>
    </fieldset>`,
  result: `${head('Moving costs')}<div class="cost-split num"><div><div class="label" data-out="tax-label">Stamp Duty</div><div class="val" data-out="tax">–</div></div><div><div class="label">Everything else</div><div class="val" data-out="rest">–</div></div></div>
    <table class="period-table num"><thead><tr><th scope="col">Cost</th><th scope="col">Amount</th></tr></thead><tbody data-out="table"></tbody></table>
    <h2 class="side-h" data-out="bands-title">How your Stamp Duty adds up</h2>
    <table class="period-table num" style="margin-top:6px"><thead><tr><th scope="col">Part of the price</th><th scope="col">Rate</th><th scope="col">Tax</th></tr></thead><tbody data-out="bands"></tbody></table>
    <p class="result-note" data-out="note"></p>`,
  extra: taxTable(),
  changes: `<ul><li>If you buy your new home before you've sold your old one, you'll usually pay the higher rates for an additional home. You can normally claim the extra back if you sell your old main home within three years.</li><li>Stamp Duty, LBTT and LTT are due when you complete. Your solicitor normally pays it for you, so it has to be in their account before the day.</li><li>Your deposit isn't a cost, so it isn't in our total. But the money for all of this usually has to come on top of it.</li><li>Leasehold homes often cost more in legal fees, and can come with extra charges from the freeholder.</li><li>Buying a new build, a home with land, or several homes at once can change the tax. Check gov.uk or ask your solicitor.</li></ul>`,
  method: '<p>For the tax, we use the residential rates for wherever the home is: Stamp Duty Land Tax in England and Northern Ireland, Land and Buildings Transaction Tax in Scotland and Land Transaction Tax in Wales. We work out the tax on each band of the price and add them together, then add any surcharge for an additional home or for buyers who aren\'t UK resident. Surcharges don\'t apply to homes under £40,000. The estate agent fee is the percentage you give us, multiplied by the sale price. Every other cost is the figure you put in.</p>',
  sources: ext('https://www.gov.uk/stamp-duty-land-tax/residential-property-rates', 'gov.uk: Stamp Duty Land Tax residential rates') + ext('https://revenue.scot/taxes/land-buildings-transaction-tax/residential-property', 'Revenue Scotland: LBTT residential rates and the Additional Dwelling Supplement') + ext('https://www.gov.wales/land-transaction-tax-rates-and-bands', 'Welsh Government: Land Transaction Tax rates and bands') + ext('https://www.which.co.uk/money/mortgages-and-property/home-movers/cost-of-moving-house', 'Which?: the cost of moving house (for a sense of typical fees)'),
  faq: [['How much Stamp Duty will I pay when moving home?', "It depends on the price and where you live. In England and Northern Ireland a home mover pays nothing on the first £125,000, 2% on the next £125,000 and 5% from £250,000 to £925,000, so a £300,000 home costs £5,000. Scotland and Wales have their own taxes, LBTT and LTT. You pay more if you'll own more than one home. Put your price into the calculator above to see yours."],
    ['Do first-time buyers pay Stamp Duty?', 'In England and Northern Ireland, not on homes up to £300,000. Between £300,001 and £500,000 you pay 5% on the part above £300,000. Over £500,000 you lose the relief and pay the normal rates. In Scotland, first-time buyers pay nothing on the first £175,000, which saves up to £600. Wales has no first-time buyer relief, but nobody pays LTT on homes up to £225,000.'], ['When do I pay Stamp Duty?', "When the purchase completes. In England and Northern Ireland the return and payment are due within 14 days, and your solicitor usually sorts it for you. Make sure the money is with them before completion day."], ['What counts as owning another home?', "Any home you own anywhere in the world, worth £40,000 or more, on the day you complete. If you're replacing your main home and haven't sold yet, you'll usually pay the higher rates first and can claim them back once your old home is sold, normally within three years."], ['Can I add Stamp Duty to my mortgage?', "Not directly, because it has to be paid when you complete. Some people borrow more to cover it, but that means paying interest on it for years. It's worth seeing how much that adds before you decide."]],
  related: ['mortgage-overpay', 'council-tax-band', 'bill-split']
}),

// MORTGAGE
calcPage({
  calc: byId['mortgage-overpay'], crumb: 'Mortgage and overpayment calculator', script: 'calcs/mortgage.js', areaBar: false, ofgem: false,
  meta: '<span>Your own rate and term</span><span>Monthly interest, as UK lenders work it out</span>',
  title: 'Mortgage repayment and overpayment calculator UK | How Much Actually?',
  description: 'Work out your monthly mortgage payment, the total interest, and how much time and money overpaying each month or paying a lump sum would save you.',
  h1: 'What will my mortgage cost, and is it worth overpaying?',
  answerMax: 60,
  answer: `<strong>Overpaying even a little makes a big difference.</strong> A £200,000 mortgage at 4.5% over 25 years costs about ${gbp(mDefault.payment)} a month and ${gbp(mDefault.plain.interest)} in interest. Paying an extra £100 a month would clear it ${yrsMonths(mDefault.monthsSaved)} sooner and save about ${gbp(mDefault.interestSaved)}. Before you overpay, check your deal for early repayment charges.`,
  photo: 'thumb-mortgage', photoAlt: 'Someone reading a mortgage statement at a laptop',
  inputs: `<fieldset><legend>Your mortgage</legend>
      <div class="form-row">${field('loan', 'How much you owe', 200000, '£', { step: 1000 })}${field('rate', 'Interest rate', 4.5, '% a year', { step: 0.05 })}</div>
      <div class="form-row">${field('years', 'Years left to pay', 25, 'years', { step: 1 })}${sel('type', 'Type', [['rep', 'Repayment'], ['io', 'Interest-only']])}</div>
    </fieldset>
    <fieldset><legend>Overpaying</legend>
      <div class="form-row">${field('over', 'Extra each month', 100, '£', { step: 25 })}${field('lump', 'One-off lump sum now', 0, '£', { step: 500 })}</div>
    </fieldset>`,
  result: `${head('Your mortgage')}<div class="cost-split num"><div><div class="label">Monthly payment</div><div class="val" data-out="pay">–</div></div><div><div class="label">Interest saved by overpaying</div><div class="val" data-out="saved">–</div></div></div>
    <table class="period-table num"><thead><tr><th scope="col"><span class="sr-only">Measure</span></th><th scope="col">As it is</th><th scope="col">Overpaying</th></tr></thead><tbody data-out="table"></tbody></table>
    <p class="result-note" data-out="note"></p>`,
  changes: `<ul><li>Your rate will almost certainly change when your fixed or tracker deal ends. We assume it stays the same for the whole term, so treat the totals as a guide.</li><li>Most fixed deals let you overpay up to 10% of what you owe each year without a charge. Go over that and you can be charged an early repayment charge, often between 1% and 5% of the extra. Your mortgage offer shows your limit.</li><li>Ask your lender to use overpayments to shorten your term rather than lower your monthly payment, if that's what you want. Some do one, some the other.</li><li>If your savings earn more after tax than your mortgage rate, keeping the money in savings can come out ahead. Keep an emergency fund before you overpay.</li></ul>`,
  method: '<p>Interest is charged monthly at a twelfth of the yearly rate, which is how most UK lenders work. For a repayment mortgage, the monthly payment is the fixed amount that clears the loan and its interest by the end of the term. For interest-only, it\'s just the interest, and the loan is still owed at the end. Overpayments come off the balance straight away, and your normal payment stays the same, so the mortgage ends sooner. A lump sum comes off the balance before the first payment.</p>',
  sources: ext('https://www.moneyhelper.org.uk/en/homes/buying-a-home/should-you-pay-off-your-mortgage-early', 'MoneyHelper: should you pay off your mortgage early?') + ext('https://www.halifax.co.uk/mortgages/mortgage-information/early-repayment-charges/', 'Halifax: early repayment charges and overpayment allowances (an example lender)') + ext('https://www.lloydsbank.com/mortgages/help-and-guidance/repaying-your-mortgage/what-is-an-early-repayment-charge.html', 'Lloyds Bank: what is an early repayment charge?'),
  faq: [['Is it better to overpay my mortgage or save?', "Compare the rates. If your mortgage costs 4.5% and your savings pay less than that after tax, overpaying wins. But money paid into your mortgage is hard to get back, so keep enough savings to cover a few months of bills first, and pay off dearer debts like credit cards before either."], ['How much can I overpay without a penalty?', "On most fixed deals, up to 10% of the balance a year, though some allow less or more. Tracker and standard variable rate mortgages often let you overpay as much as you like. Your mortgage offer or your lender's app will tell you."], ['Should I shorten my term or lower my payments?', "Shortening the term saves the most interest. Lowering your payments gives you more breathing room each month. If you're not sure, many lenders let you keep the same payment and simply finish sooner."], ['Does this work for a remortgage?', "Yes. Put in what you'll owe, the new rate and the years left, and it shows the new payment. Remember to count any fees for the new deal."]],
  related: ['mortgage-rate-rise', 'savings-growth', 'moving-house']
}),

// LEASE, PCP OR BUY
calcPage({
  calc: byId['lease-pcp-buy'], photo: 'thumb-car-finance', photoAlt: 'Car keys and a finance agreement on a kitchen table, with a car parked outside the window', crumb: 'Lease, PCP or buy', script: 'calcs/carfinance.js', areaBar: false, ofgem: false, explain: false,
  meta: '<span>Your own quotes</span><span>Compared over the same length of time</span>',
  title: 'Is PCP worth it? Compare PCP, leasing and buying a car',
  description: 'Compare a car lease (PCH), a PCP deal and buying outright over the same period, counting deposits, fees, final payments, mileage charges and what the car is worth at the end.',
  h1: 'Is PCP worth it, or should I lease or buy?',
  answer: (() => { const r = carEx(); return `<strong>PCP is worth it if the interest rate is low and you want a newer car for a few years, but it's rarely the cheapest way to own one.</strong> You pay interest on the whole amount you borrow, including the final payment. On a £30,000 car at 7.4% APR, our example costs about ${gbp(r.pcp.total)} over three years with PCP, ${gbp(r.hp.total)} with hire purchase and ${gbp(r.cash.total)} with cash, after taking off what the car's worth. Put in your own quotes for the same car over the same time, and we'll show which really costs less.`; })(),
  inputs: `<fieldset><legend>How you'll use it</legend>
      <div class="form-row three">${field('months', 'How long', 36, 'months', { step: 6 })}${field('miles', 'Miles a year', 10000, 'miles', { step: 500 })}${field('allow', 'Mileage allowance', 10000, 'miles', { step: 1000, hint: 'A year, in your lease and PCP quotes' })}</div>
    </fieldset>
    <fieldset><legend>Lease (personal contract hire)</legend>
      <div class="form-row">${field('l-up', 'Upfront payment', CAR_EX.lease.upfront, '£', { step: 100, hint: 'Often called the initial rental' })}${field('l-mon', 'Monthly payment', CAR_EX.lease.monthly, '£', { step: 5 })}</div>
      <div class="form-row three">${field('l-n', 'Payments after that', 35, 'payments', { step: 1, hint: 'Check your quote' })}${field('l-fee', 'Fees', 0, '£', { step: 10 })}${field('l-ex', 'Charge for extra miles', 10, 'p/mile', { step: 1 })}</div>
    </fieldset>
    <fieldset><legend>PCP (personal contract purchase)</legend>
      <div class="form-row">${field('p-dep', 'Deposit', 3000, '£', { step: 100, hint: 'Including any dealer contribution you pay' })}${field('p-mon', 'Monthly payment', CAR_EX.pcp.monthly, '£', { step: 1 })}</div>
      <div class="form-row three">${field('p-n', 'Monthly payments', 36, 'payments', { step: 1 })}${field('p-fee', 'Fees', 10, '£', { step: 10, hint: 'Such as the option to purchase fee' })}${field('p-ex', 'Charge for extra miles', 10, 'p/mile', { step: 1 })}</div>
      <div class="form-row">${field('p-bal', 'Optional final payment', 15000, '£', { step: 250, hint: 'Also called the balloon or GMFV' })}${field('p-val', 'What the car will be worth then', 15500, '£', { step: 250, hint: 'Your best guess. This is the big unknown' })}</div>
    </fieldset>
    <fieldset><legend>Buying: cash, hire purchase or a loan</legend>
      <div class="form-row">${field('b-price', 'Price', 30000, '£', { step: 250 })}${field('b-val', 'What it will be worth then', 15500, '£', { step: 250, hint: 'Use the same guess as for PCP' })}</div>
      <div class="form-row three">${field('b-loan', "Amount you'd borrow", CAR_EX.buy.borrow, '£', { step: 500, hint: 'On hire purchase or a loan. We compare it with paying cash. Put 0 to leave it out' })}${field('b-apr', 'APR', CAR_EX.buy.apr, '%', { step: 0.1 })}${field('b-sav', 'Interest your savings earn', 4, '% a year', { step: 0.1, hint: 'What you give up as you spend the money. Put 0 to ignore it' })}</div>
    </fieldset>`,
  result: `${head('Over 3 years')}<div class="cost-split num"><div><div class="label" data-out="best-label">Cheapest</div><div class="val" data-out="best">–</div></div><div><div class="label">Cost a month</div><div class="val" data-out="month">–</div></div></div>
    <table class="period-table num"><thead><tr><th scope="col"><span class="sr-only">Option</span></th><th scope="col">Total cost</th><th scope="col">A month</th></tr></thead><tbody data-out="table"></tbody></table>
    <p class="result-note" data-out="note"></p>`,
  extra: carTable(),
  changes: `<ul><li>What the car is worth at the end makes the biggest difference to buying and PCP, and nobody knows it for sure. Try a lower figure to see how much it matters.</li><li>Insurance, fuel, servicing and road tax are left out because they're broadly the same whichever way you pay. Some leases include servicing, which would be worth adding to the others.</li><li>Lease and PCP cars have to go back in good condition. Damage beyond fair wear and tear is charged on top.</li><li>Leasing and PCP are credit. The lender will check your credit file, and missing payments can mean losing the car.</li><li>With PCP, once you've paid half the total amount payable you have the legal right to hand the car back and owe nothing more, as long as it's in good condition.</li></ul>`,
  method: "<p>We add up everything you'd pay over the same number of months, then take off anything you'd have left. Lease: the upfront payment, the monthly payments, any fees and the charge for miles over your allowance. PCP: we work out two endings and use the cheaper one. Either you hand the car back and pay any extra mileage charge, or you pay the final payment and own a car worth what you've told us. Buying: the price minus what the car will be worth, plus interest on anything you borrow. For every option we also add the interest your money would have earned in savings, counted from the day you make each payment, so paying cash and paying monthly are compared fairly. We work out the interest in your PCP quote as everything you'd pay to own the car, less its cash price.</p><p>The starting figures are an example. The 7.4% APR is the average rate people with new cars reported in research for the FCA, and the PCP payment is worked out from it. The lease payments, the car's value at the end and the 4% savings rate are our assumptions.</p>",
  sources: ext('https://www.fca.org.uk/publication/external-research/motor-vehicle-finance-consumer-research.pdf', 'FCA: motor vehicle finance consumer research by Yonder (average reported rates of 7.4% for new, 8.5% for nearly new and 9.1% for used cars)') + ext('https://www.moneyhelper.org.uk/en/everyday-money/buying-and-running-a-car/financing-buying-car-personal-contract-purchase-pcp', 'MoneyHelper: buying a car with personal contract purchase (PCP)') + ext('https://www.moneyhelper.org.uk/en/everyday-money/buying-and-running-a-car/leasing-a-car-with-personal-contract-hire-pch', 'MoneyHelper: leasing a car with personal contract hire') + ext('https://www.which.co.uk/reviews/new-and-used-cars/article/car-finance-options-explained-how-to-get-the-best-deal-aOFAj9L8DMQv', 'Which?: car finance options explained'),
  faq: [['What is the difference between leasing and PCP?', "Both have lower monthly payments than buying, and both come with a mileage limit. The difference is the end. With a lease you always hand the car back. With PCP you can hand it back, pay the final payment and keep it, or use any value above the final payment towards your next car."], ['Is PCP a good idea, or a waste of money?', "It can be worth it if the interest rate is low and you want to change cars every few years. You're paying for the car's drop in value plus interest, and if it ends up worth more than the final payment, that extra is yours. If you want to own the car, hire purchase or cash usually costs less."], ['Is hire purchase cheaper than PCP?', "In total, usually yes at the same interest rate, because you pay the loan off faster and so pay less interest. The monthly payments are higher, though. With PCP you put off a big part of the cost until the final payment."], ['Is PCP better than buying a car outright?', "Usually not on total cost, because PCP adds interest. Buying outright avoids that, though you give up what the money would have earned in savings. PCP can come out ahead if the deal has a low interest rate or a deposit contribution from the maker, or if the car ends up worth more than the final payment. Put both into the calculator above to see which costs less for your car."], ['Why does buying with cash have a cost?', "Because the money could have been earning interest instead. If you take £30,000 out of savings paying 4%, you give up about £3,700 of interest over three years. It's real money, so we count it."], ['What if I drive more than my allowance?', "You'll pay the excess mileage charge for every mile over, usually a few pence to 20p or more. It's often cheaper to agree a higher allowance at the start than to pay the charge at the end."]],
  related: ['car-cost-per-mile', 'ev-vs-petrol', 'company-car']
})
];
