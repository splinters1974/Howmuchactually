import { calcPage, field } from '../lib/layout.mjs';
import { byId } from '../data/calculators.mjs';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const E = req('../../assets/js/engine.js');
const T = req('../../assets/js/tariffs.js');

const gbp = (n) => '£' + Math.round(n).toLocaleString('en-GB');
const ext = (href, text) => `<li><a href="${href}" rel="noopener">${text}</a></li>`;
const head = (tag = '') => `<span class="tag" data-out="rate-label">${tag}</span><p class="verdict" data-out="verdict">–</p>`;
const sel = (id, label, opts, hint = '') => `<div><label for="${id}">${label}</label><select id="${id}">${opts.map(([v, t, s]) => `<option value="${v}"${s ? ' selected' : ''}>${t}</option>`).join('')}</select>${hint ? `<p class="hint field-hint">${hint}</p>` : ''}</div>`;

// ---------- Energy Direct Debit check ----------
const P = T.next; // the price cap from 1 January 2027
export const DD_EX = { elecKwh: 2500, gasKwh: 9500, monthly: 150, balance: 80 };

// ---------- Budget planner ----------
// [id, label, calculator id that helps work it out, default amount, default period]
export const BUDGET = [
  ['home', 'Home', [['rent', 'Rent or mortgage', 'mortgage-overpay'], ['ctax', 'Council tax', null, 0, 'month'], ['energy', 'Gas and electricity', 'energy-direct-debit'], ['water', 'Water', null], ['hins', 'Home and contents insurance', null], ['bb', 'Broadband and TV', 'tv-broadband'], ['phone', 'Mobile phones', 'phone-contract'], ['tvl', 'TV licence', null, 0, 'year']]],
  ['travel', 'Getting around', [['carpay', 'Car finance or lease', 'lease-pcp-buy'], ['fuel', 'Fuel or charging', 'car-cost-per-mile'], ['carins', 'Car insurance, tax and servicing', 'car-cost-per-mile', 0, 'year'], ['fares', 'Bus, train and taxi fares', null]]],
  ['everyday', 'Food and everyday', [['food', 'Food shopping', null, 0, 'week'], ['house', 'Toiletries and household', null], ['clothes', 'Clothes and shoes', null]]],
  ['family', 'Children', [['childcare', 'Childcare', 'nursery'], ['kids', 'Clubs, activities and pocket money', null]]],
  ['money', 'Borrowing and saving', [['debt', 'Loans and credit cards', null], ['saving', 'Saving', 'savings-growth'], ['pension', 'Pension (not taken from your pay)', 'savings-growth']]],
  ['fun', 'Treats and the rest', [['subs', 'Subscriptions and streaming', 'subscription-audit'], ['out', 'Eating out and takeaways', 'habit-savings'], ['gym', 'Gym and sport', 'gym-membership'], ['hols', 'Holidays', null, 0, 'year'], ['gifts', 'Christmas and birthdays', null, 0, 'year'], ['pets', 'Pets', null], ['other', 'Anything else', null]]]
];
const PERS = [['week', 'a week'], ['fortnight', 'a fortnight'], ['4weeks', 'every 4 weeks'], ['month', 'a month'], ['quarter', 'a quarter'], ['year', 'a year']];
const perSel = (id, def, label) => `<select id="${id}-per" aria-label="${label}: how often">${PERS.map(([v, t]) => `<option value="${v}"${v === def ? ' selected' : ''}>${t}</option>`).join('')}</select>`;
const budRow = (id, label, value, per, calc) => `<div class="bud-row" data-bud="${id}"><div class="bud-label"><label for="${id}">${label}</label>${calc ? `<a class="bud-help" href="../../${byId[calc].path.slice(3)}">Work this out</a>` : ''}</div><div class="input-unit"><input id="${id}" type="number" inputmode="decimal" min="0" step="any" value="${value}"><span>£</span></div>${perSel(id, per, label)}</div>`;
const TYP_ENERGY = Math.round(E.directDebitCheck({ elecKwh: 2500, gasKwh: 9500, prices: T.next, monthly: 0 }).fair);

export const pages12 = [
calcPage({
  calc: byId['budget-planner'], photo: 'thumb-budget-planner', photoAlt: 'A couple at their dining table working through their budget with a notebook, calculator and laptop', crumb: 'Budget planner', script: 'calcs/budget.js', areaBar: false, explain: false, ofgem: false,
  meta: '<span>Your own figures</span><span>Nothing is saved or sent anywhere</span>',
  title: 'Budget planner UK: free monthly budget calculator for 2027',
  description: "A free UK budget planner. Put in what comes in and what goes out, weekly, monthly or yearly, and see what's left each month, where it goes, and which of our calculators could help you cut it.",
  h1: 'Budget planner: where does my money go?',
  answer: "<strong>Add up what comes in and what goes out each month, then look at the biggest three costs first.</strong> That's where any saving is worth the effort. Put in each amount the way you pay it, weekly, monthly or yearly, and we'll turn it all into monthly figures. Next to the bills our calculators cover, there's a link to work out whether you're paying too much.",
  inputs: `<fieldset><legend>What comes in</legend><p class="hint" style="margin-top:0">Take-home pay, after tax, National Insurance and pension. Not sure? Our <a href="../take-home-pay-calculator/">take-home pay calculator</a> works it out.</p>
      ${budRow('in-a', 'Your take-home pay', 0, 'month')}${budRow('in-b', "Partner's take-home pay", 0, 'month')}${budRow('in-ben', 'Benefits and Child Benefit', 0, '4weeks')}${budRow('in-oth', 'Anything else (rent from a lodger, maintenance)', 0, 'month')}</fieldset>
    ${BUDGET.map(([g, legend, rows]) => `<fieldset data-group="${g}"><legend>${legend}</legend>${rows.map(([id, label, calc, v, per]) => budRow('bd-' + id, label, id === 'energy' ? TYP_ENERGY : v || 0, per || 'month', calc)).join('')}</fieldset>`).join('')}
    <p class="hint">We've started gas and electricity at about ${'£' + TYP_ENERGY} a month, a typical home on the price cap from 1 January 2027. Change it to what you pay.</p>`,
  result: `${head('A month')}<div class="cost-split num"><div><div class="label">In</div><div class="val" data-out="in">–</div></div><div><div class="label">Out</div><div class="val" data-out="out">–</div></div></div>
    <table class="period-table num"><thead><tr><th scope="col">Where it goes</th><th scope="col">A month</th><th scope="col">Share</th></tr></thead><tbody data-out="table"></tbody></table><p class="result-note" data-out="note"></p>`,
  changes: `<ul>
    <li><strong>Start with the big three.</strong> For most homes that's rent or mortgage, food and energy or the car. A small cut there usually beats cancelling lots of little things.</li>
    <li><strong>Bills that come yearly catch people out.</strong> Car insurance, the TV licence, holidays and Christmas are easy to forget. Put them in as yearly amounts and set aside the monthly figure we show.</li>
    <li><strong>Check your bank statements.</strong> Go through the last two or three months. Most people find a subscription or direct debit they'd forgotten.</li>
    <li><strong>Struggling to make it add up?</strong> Free, confidential help is available from <a href="https://www.moneyhelper.org.uk/en/money-troubles/dealing-with-debt/debt-advice-locator" rel="noopener">MoneyHelper's debt advice locator</a>, StepChange and Citizens Advice. It's worth talking to someone early.</li></ul>`,
  method: '<p>We turn every amount into a monthly figure: weekly amounts are times 52 and divided by 12, fortnightly times 26, every 4 weeks times 13, quarterly divided by 3 and yearly divided by 12. Then we add up what comes in, what goes out and what\'s left. Your figures stay on this page in your browser: nothing is saved or sent to us. Use the share or print buttons if you want to keep a copy.</p>',
  sources: ext('https://www.moneyhelper.org.uk/en/everyday-money/budgeting/budget-planner', 'MoneyHelper: budget planner and budgeting help') + ext('https://www.moneyhelper.org.uk/en/money-troubles/dealing-with-debt/debt-advice-locator', 'MoneyHelper: free debt advice locator'),
  faq: [
    ['How do I make a budget?', "Write down everything that comes in and everything that goes out, using your bank statements for the last couple of months. Turn it all into monthly figures, which this planner does for you, and see what's left. Then look at your biggest costs first."],
    ['Should I put in my pay before or after tax?', 'After. Use your take-home pay, the amount that actually reaches your bank account, after tax, National Insurance, pension and any student loan.'],
    ['What about bills I pay once a year?', "Put them in as yearly amounts. We'll show the monthly figure, and setting that aside each month means the bill isn't a shock when it arrives."],
    ['What if I spend more than I earn?', "Look first at the biggest costs and anything you could switch or cancel. If you're behind on bills or borrowing to get by, free debt advice from MoneyHelper, StepChange or Citizens Advice can help, and it's worth getting early."]
  ],
  related: ['subscription-audit', 'energy-direct-debit']
}),

(() => {
  const r = E.directDebitCheck({ ...DD_EX, prices: P });
  const typ = E.directDebitCheck({ elecKwh: 2500, gasKwh: 9500, prices: P, monthly: 0, balance: 0 });
  return calcPage({
    calc: byId['energy-direct-debit'], crumb: 'Energy Direct Debit check', script: 'calcs/direct-debit.js', photo: 'thumb-energy-direct-debit', photoAlt: 'A man at his kitchen table checking his energy account on his phone, with a smart meter display and a bill beside him',
    title: 'Is my energy Direct Debit right? UK checker for the 2027 price cap',
    description: 'Check whether your energy Direct Debit is too high or too low. Put in your yearly use, what you pay each month and your balance to see a fair monthly payment at the price cap from 1 January 2027.',
    h1: 'Is my energy Direct Debit right?',
    answer: `<strong>A fair Direct Debit is roughly your yearly energy cost, less any credit on your account, divided by 12.</strong> For a typical home on the price cap from 1 January 2027 (2,500 kWh of electricity and 9,500 kWh of gas, paying by Direct Debit), that's about ${gbp(typ.fair)} a month. In our example, a home paying £${DD_EX.monthly} a month with £${DD_EX.balance} in credit should be paying about ${gbp(r.fair)}, so it's ${gbp(r.fair - DD_EX.monthly)} a month short and would end the year about ${gbp(-r.yearEnd)} in debt. Put in your own figures to check yours.`,
    inputs: `<fieldset><legend>Your yearly use</legend><p class="hint" style="margin-top:0">On your annual statement or in your supplier's app, in kWh. We've started with Ofgem's typical home.</p>
      <div class="form-row">${field('e', 'Electricity', DD_EX.elecKwh, 'kWh', { step: 50 })}${field('g', 'Gas', DD_EX.gasKwh, 'kWh', { step: 50 })}</div>
      <label class="check"><input type="checkbox" id="nogas"> My home doesn't have gas</label></fieldset>
    <fieldset><legend>Your account</legend>
      <div class="form-row">${field('dd', 'What you pay each month', DD_EX.monthly, '£', { step: 1 })}${field('bal', 'Your balance today', DD_EX.balance, '£', { step: 1, hint: 'On your latest bill or in the app' })}</div>
      <div class="form-row">${sel('baltype', 'Your balance is', [['credit', 'In credit (they owe you)', 1], ['debit', 'In debit (you owe them)']])}</div></fieldset>
    <fieldset><legend>Your prices</legend><p class="hint" style="margin-top:0">We've used the price cap from 1 January 2027 for your area and payment method. On a fixed deal? Put in the prices from your bill.</p>
      <div class="form-row">${field('eu', 'Electricity unit rate', P.electricity.unit, 'p/kWh', { step: 0.01 })}${field('es', 'Electricity standing charge', P.electricity.standing, 'p/day', { step: 0.01 })}</div>
      <div class="form-row">${field('gu', 'Gas unit rate', P.gas.unit, 'p/kWh', { step: 0.01 })}${field('gs', 'Gas standing charge', P.gas.standing, 'p/day', { step: 0.01 })}</div>
      <button type="button" class="link-btn" data-cap-reset hidden>Go back to price cap prices</button></fieldset>`,
    result: `${head()}<div class="cost-split num"><div><div class="label">You pay a month</div><div class="val" data-out="now">–</div></div><div><div class="label">A fair payment</div><div class="val" data-out="fair">–</div></div></div>
      <table class="period-table num"><thead><tr><th scope="col"><span class="sr-only">Item</span></th><th scope="col">Amount</th></tr></thead><tbody data-out="table"></tbody></table><p class="result-note" data-out="note"></p>`,
    changes: `<ul>
      <li><strong>Winter debit is normal.</strong> Most homes use far more energy from November to March, but a Direct Debit stays the same every month. So your account usually builds up credit over summer and runs it down in winter. Being a little in debit in February doesn't mean your payment is wrong. What matters is where you'd be after a full year, which is what we check.</li>
      <li><strong>Prices can change in April.</strong> Ofgem sets the price cap every three months. The cap from 1 April 2027 is due to be announced by late February, and VAT on electricity is due to come back from 1 July 2027. Either could move your fair payment.</li>
      <li><strong>Your supplier should explain its figure.</strong> Ofgem expects suppliers to base Direct Debits on accurate, up-to-date information and to bring a credit or debit balance back towards zero over the next 12 months. If yours looks too high, send a meter reading and ask how it was worked out.</li>
      <li><strong>You can ask for credit back.</strong> If you've built up more credit than you need, your supplier must refund it promptly when you ask. Keeping a small buffer going into winter can still make sense.</li></ul>`,
    method: `<p>We work out your yearly cost: your electricity and gas use times the unit rates, plus 365 days of each standing charge. Then we take off any credit (or add any debt) and divide by 12. That's the payment that would bring your account back to about zero after a year, which is how Ofgem expects suppliers to set Direct Debits. We also show where your account would be after 12 more months at what you pay now.</p>
      <p>Our starting prices are the price cap for ${T.next.label}, for the area and payment method you choose at the top of the page. We assume prices stay the same for the year, which they won't exactly, and that you use the same amount as last year.</p>`,
    sources: ext('https://www.ofgem.gov.uk/decision/direct-debit-market-compliance-review-progress-update', 'Ofgem: Direct Debit compliance review (balances returned towards zero over 12 months)') + ext('https://www.ofgem.gov.uk/sites/default/files/2024-03/Customer%20credit%20balance%20explanatory%20note.pdf', 'Ofgem: customer credit balances, Direct Debits based on accurate information') + ext('https://www.ofgem.gov.uk/your-energy-supply/your-energy-bill/how-your-electricity-or-gas-bill-calculated', 'Ofgem: how your electricity or gas bill is calculated') + ext('https://www.ofgem.gov.uk/your-energy-supply/your-energy-bill/energy-price-cap-unit-rates-and-standing-charges', 'Ofgem: price cap unit rates and standing charges'),
    faq: [
      ['Why has my Direct Debit gone up?', "Usually for one of three reasons: prices have gone up (prices under the cap are higher from 1 January 2027), your supplier expects you to use more, or your account is in debit and it's spreading that over the next 12 months. Ask your supplier which, and send a meter reading so it isn't working from an estimate."],
      ['Can I change my energy Direct Debit?', "You can ask. Most suppliers let you change it in the app, but may refuse if the new amount wouldn't cover what you use. If you think their figure is too high, show them your yearly use and balance, and ask how they worked it out."],
      ['Should I be in credit or debit?', "It depends on the time of year. With a fixed monthly payment, most homes build up credit in summer and use it in winter, so a small debit in late winter and a small credit in early autumn are both normal. The aim is to be close to zero after a full year."],
      ['How do I get my energy credit back?', "Ask your supplier for a refund. Ofgem says suppliers must refund credit promptly when you ask. If you're switching supplier, your old one refunds any credit in your final bill."],
      ['Where do I find my yearly use?', "On your annual statement, or in your supplier's app. If you only have monthly bills, add up the last 12 months. A smart meter makes this easy."]
    ],
    related: ['energy-bill-increase', 'home-running-costs']
  });
})()
];
