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

export const pages12 = [
(() => {
  const r = E.directDebitCheck({ ...DD_EX, prices: P });
  const typ = E.directDebitCheck({ elecKwh: 2500, gasKwh: 9500, prices: P, monthly: 0, balance: 0 });
  return calcPage({
    calc: byId['energy-direct-debit'], crumb: 'Energy Direct Debit check', script: 'calcs/direct-debit.js', photo: 'thumb-energy-bill-couple', photoAlt: 'An older couple reading their energy bill at the kitchen table, with a smart meter display behind them',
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
