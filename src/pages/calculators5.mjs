import { createRequire } from 'node:module';
import { calcPage, field } from '../lib/layout.mjs';
import { byId } from '../data/calculators.mjs';

const require = createRequire(import.meta.url);
const E = require('../../assets/js/engine.js');

const ext = (href, text) => `<li><a href="${href}" rel="noopener">${text}</a></li>`;
const head = (tag) => `<span class="tag" data-out="rate-label">${tag}</span><p class="verdict" data-out="verdict">–</p>`;
const gbp = (n) => '£' + Math.round(n).toLocaleString('en-GB');
const pct = (r) => (Math.round(r * 1000) / 10) + '%';
const sel = (id, label, opts, hint = '') => `<div><label for="${id}">${label}</label><select id="${id}">${opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>${hint ? `<p class="hint field-hint">${hint}</p>` : ''}</div>`;
const CHECKED_TAX = '6 December 2026';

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
    <p>You pay each rate only on the part of the price that falls in that band, like Income Tax. Checked ${CHECKED_TAX}.</p>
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
    <p class="result-note" data-out="note"></p>`,
  extra: taxTable(),
  changes: `<ul><li>If you buy your new home before you've sold your old one, you'll usually pay the higher rates for an additional home. You can normally claim the extra back if you sell your old main home within three years.</li><li>Stamp Duty, LBTT and LTT are due when you complete. Your solicitor normally pays it for you, so it has to be in their account before the day.</li><li>Your deposit isn't a cost, so it isn't in our total. But the money for all of this usually has to come on top of it.</li><li>Leasehold homes often cost more in legal fees, and can come with extra charges from the freeholder.</li><li>Buying a new build, a home with land, or several homes at once can change the tax. Check gov.uk or ask your solicitor.</li></ul>`,
  method: '<p>For the tax, we use the residential rates for wherever the home is: Stamp Duty Land Tax in England and Northern Ireland, Land and Buildings Transaction Tax in Scotland and Land Transaction Tax in Wales. We work out the tax on each band of the price and add them together, then add any surcharge for an additional home or for buyers who aren\'t UK resident. Surcharges don\'t apply to homes under £40,000. The estate agent fee is the percentage you give us, multiplied by the sale price. Every other cost is the figure you put in.</p>',
  sources: ext('https://www.gov.uk/stamp-duty-land-tax/residential-property-rates', 'gov.uk: Stamp Duty Land Tax residential rates') + ext('https://revenue.scot/taxes/land-buildings-transaction-tax/residential-property', 'Revenue Scotland: LBTT residential rates and the Additional Dwelling Supplement') + ext('https://www.gov.wales/land-transaction-tax-rates-and-bands', 'Welsh Government: Land Transaction Tax rates and bands') + ext('https://www.which.co.uk/money/mortgages-and-property/home-movers/cost-of-moving-house', 'Which?: the cost of moving house (for a sense of typical fees)'),
  faq: [['How much Stamp Duty will I pay when moving home?', "It depends on the price and where you live. In England and Northern Ireland a home mover pays nothing on the first £125,000, 2% on the next £125,000 and 5% from £250,000 to £925,000, so a £300,000 home costs £5,000. Scotland and Wales have their own taxes, LBTT and LTT. You pay more if you'll own more than one home. Put your price into the calculator above to see yours."],
    ['Do first-time buyers pay Stamp Duty?', 'In England and Northern Ireland, not on homes up to £300,000. Between £300,001 and £500,000 you pay 5% on the part above £300,000. Over £500,000 you lose the relief and pay the normal rates. In Scotland, first-time buyers pay nothing on the first £175,000, which saves up to £600. Wales has no first-time buyer relief, but nobody pays LTT on homes up to £225,000.'], ['When do I pay Stamp Duty?', "When the purchase completes. In England and Northern Ireland the return and payment are due within 14 days, and your solicitor usually sorts it for you. Make sure the money is with them before completion day."], ['What counts as owning another home?', "Any home you own anywhere in the world, worth £40,000 or more, on the day you complete. If you're replacing your main home and haven't sold yet, you'll usually pay the higher rates first and can claim them back once your old home is sold, normally within three years."], ['Can I add Stamp Duty to my mortgage?', "Not directly, because it has to be paid when you complete. Some people borrow more to cover it, but that means paying interest on it for years. It's worth seeing how much that adds before you decide."]],
  related: ['mortgage-overpay', 'pay-rise']
}),

// MORTGAGE
calcPage({
  calc: byId['mortgage-overpay'], crumb: 'Mortgage and overpayment calculator', script: 'calcs/mortgage.js', areaBar: false, ofgem: false,
  meta: '<span>Your own rate and term</span><span>Monthly interest, as UK lenders work it out</span>',
  title: 'Mortgage repayment and overpayment calculator UK | How Much Actually?',
  description: 'Work out your monthly mortgage payment, the total interest, and how much time and money overpaying each month or paying a lump sum would save you.',
  h1: 'What will my mortgage cost, and is it worth overpaying?',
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
  related: ['moving-house', 'pay-rise']
}),

// LEASE, PCP OR BUY
calcPage({
  calc: byId['lease-pcp-buy'], photo: 'thumb-car-finance', photoAlt: 'Car keys and a finance agreement on a kitchen table, with a car parked outside the window', crumb: 'Lease, PCP or buy', script: 'calcs/carfinance.js', areaBar: false, ofgem: false, explain: false,
  meta: '<span>Your own quotes</span><span>Compared over the same length of time</span>',
  title: 'Lease vs PCP vs buying a car: which is cheapest? UK calculator | How Much Actually?',
  description: 'Compare a car lease (PCH), a PCP deal and buying outright over the same period, counting deposits, fees, final payments, mileage charges and what the car is worth at the end.',
  h1: 'Should I lease, take PCP or buy my next car?',
  answer: "<strong>It comes down to what the car is worth when you're done with it.</strong> A lease fixes your cost at the start, so it can come out cheapest on cars that lose value quickly. Buying tends to win if you keep the car longer or it holds its value well. PCP sits in between, and pays off if the car ends up worth more than the final payment. Put in your quotes for the same car over the same time, and we'll show which really costs less.",
  inputs: `<fieldset><legend>How you'll use it</legend>
      <div class="form-row three">${field('months', 'How long', 36, 'months', { step: 6 })}${field('miles', 'Miles a year', 10000, 'miles', { step: 500 })}${field('allow', 'Mileage allowance', 10000, 'miles a year', { step: 1000, hint: 'In your lease and PCP quotes' })}</div>
    </fieldset>
    <fieldset><legend>Lease (personal contract hire)</legend>
      <div class="form-row">${field('l-up', 'Upfront payment', 2700, '£', { step: 100, hint: 'Often called the initial rental' })}${field('l-mon', 'Monthly payment', 300, '£', { step: 5 })}</div>
      <div class="form-row three">${field('l-n', 'Payments after that', 35, 'payments', { step: 1, hint: 'Check your quote' })}${field('l-fee', 'Fees', 0, '£', { step: 10 })}${field('l-ex', 'Charge for extra miles', 10, 'p/mile', { step: 1 })}</div>
    </fieldset>
    <fieldset><legend>PCP (personal contract purchase)</legend>
      <div class="form-row">${field('p-dep', 'Deposit', 3000, '£', { step: 100, hint: 'Including any dealer contribution you pay' })}${field('p-mon', 'Monthly payment', 330, '£', { step: 5 })}</div>
      <div class="form-row three">${field('p-n', 'Monthly payments', 36, 'payments', { step: 1 })}${field('p-fee', 'Fees', 10, '£', { step: 10, hint: 'Such as the option to purchase fee' })}${field('p-ex', 'Charge for extra miles', 10, 'p/mile', { step: 1 })}</div>
      <div class="form-row">${field('p-bal', 'Optional final payment', 15000, '£', { step: 250, hint: 'Also called the balloon or GMFV' })}${field('p-val', 'What the car will be worth then', 15500, '£', { step: 250, hint: 'Your best guess. This is the big unknown' })}</div>
    </fieldset>
    <fieldset><legend>Buying</legend>
      <div class="form-row">${field('b-price', 'Price', 30000, '£', { step: 250 })}${field('b-val', 'What it will be worth then', 15500, '£', { step: 250, hint: 'Use the same guess as for PCP' })}</div>
      <div class="form-row three">${field('b-loan', 'Amount borrowed', 0, '£', { step: 500, hint: 'On a personal loan or hire purchase' })}${field('b-apr', 'Loan APR', 7, '%', { step: 0.1 })}${field('b-sav', 'Interest your cash earns now', 4, '% a year', { step: 0.1, hint: 'The interest you give up by spending it' })}</div>
    </fieldset>`,
  result: `${head('Over 3 years')}<div class="cost-split num"><div><div class="label" data-out="best-label">Cheapest</div><div class="val" data-out="best">–</div></div><div><div class="label">Cost a month</div><div class="val" data-out="month">–</div></div></div>
    <table class="period-table num"><thead><tr><th scope="col"><span class="sr-only">Option</span></th><th scope="col">Total cost</th><th scope="col">A month</th></tr></thead><tbody data-out="table"></tbody></table>
    <p class="result-note" data-out="note"></p>`,
  changes: `<ul><li>What the car is worth at the end makes the biggest difference to buying and PCP, and nobody knows it for sure. Try a lower figure to see how much it matters.</li><li>Insurance, fuel, servicing and road tax are left out because they're broadly the same whichever way you pay. Some leases include servicing, which would be worth adding to the others.</li><li>Lease and PCP cars have to go back in good condition. Damage beyond fair wear and tear is charged on top.</li><li>Leasing and PCP are credit. The lender will check your credit file, and missing payments can mean losing the car.</li><li>With PCP, once you've paid half the total amount payable you have the legal right to hand the car back and owe nothing more, as long as it's in good condition.</li></ul>`,
  method: "<p>We add up everything you'd pay over the same number of months, then take off anything you'd have left. Lease: the upfront payment, the monthly payments, any fees and the charge for miles over your allowance. PCP: we work out two endings and use the cheaper one. Either you hand the car back and pay any extra mileage charge, or you pay the final payment and own a car worth what you've told us. Buying: the price minus what the car will be worth, plus interest on anything you borrow, plus the interest your cash would have earned in savings.</p>",
  sources: ext('https://www.moneyhelper.org.uk/en/everyday-money/buying-and-running-a-car/financing-buying-car-personal-contract-purchase-pcp', 'MoneyHelper: buying a car with personal contract purchase (PCP)') + ext('https://www.moneyhelper.org.uk/en/everyday-money/buying-and-running-a-car/leasing-a-car-with-personal-contract-hire-pch', 'MoneyHelper: leasing a car with personal contract hire') + ext('https://www.which.co.uk/reviews/new-and-used-cars/article/car-finance-options-explained-how-to-get-the-best-deal-aOFAj9L8DMQv', 'Which?: car finance options explained'),
  faq: [['What is the difference between leasing and PCP?', "Both have lower monthly payments than buying, and both come with a mileage limit. The difference is the end. With a lease you always hand the car back. With PCP you can hand it back, pay the final payment and keep it, or use any value above the final payment towards your next car."], ['Is PCP worth it, or a waste of money?', "It can be worth it. You're paying for the car's drop in value plus interest. If the car ends up worth more than the final payment, that extra is yours. It costs more than buying with cash, but it can cost less than buying with a dear loan."], ['Is PCP better than buying a car outright?', "Usually not on total cost, because PCP adds interest. Buying outright avoids that, though you give up what the money would have earned in savings. PCP can come out ahead if the deal has a low interest rate or a deposit contribution from the maker, or if the car ends up worth more than the final payment. Put both into the calculator above to see which costs less for your car."], ['Why does buying with cash have a cost?', "Because the money could have been earning interest instead. If you take £30,000 out of savings paying 4%, you give up about £3,700 of interest over three years. It's real money, so we count it."], ['What if I drive more than my allowance?', "You'll pay the excess mileage charge for every mile over, usually a few pence to 20p or more. It's often cheaper to agree a higher allowance at the start than to pay the charge at the end."]],
  related: ['ev-vs-petrol', 'pay-rise']
})
];
