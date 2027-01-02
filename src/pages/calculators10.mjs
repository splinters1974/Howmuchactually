import { calcPage, field } from '../lib/layout.mjs';
import { byId } from '../data/calculators.mjs';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const E = req('../../assets/js/engine.js');
const T = req('../../assets/js/tariffs.js');

const gbp = (n) => '£' + Math.round(n).toLocaleString('en-GB');
const ext = (href, text) => `<li><a href="${href}" rel="noopener">${text}</a></li>`;

// ---------- Moving in together: who pays what ----------
// Starting bills, a month. Rent: ONS, average UK one-bedroom, November 2026 (£1,147), rounded. Council Tax: average per home in
// England 2026/27 (£1,868 a year). Energy: Ofgem typical home, January to March 2027. The rest are round examples. UPDATE EACH APRIL.
const ENERGY = Math.round(T.next.typicalAnnual / 12);
export const BILLS = [
  ['home', 'Rent', 1150, 'For a mortgage, put in the monthly payment'],
  ['ct', 'Council Tax', 156, 'Many councils take it over 10 months. Divide the yearly bill by 12'],
  ['energy', 'Gas and electricity', ENERGY, ''],
  ['water', 'Water', 50, ''],
  ['net', 'Broadband and TV', 50, 'Include streaming and the TV Licence'],
  ['ins', 'Home insurance', 15, ''],
  ['food', 'Food shopping', 400, 'Put 0 if you each buy your own'],
  ['other', 'Anything else you share', 0, 'Childcare, pets, a cleaner, a joint car']
];
export const COUPLE = { a: 40000, b: 28000, pen: 5 };
const person = (k, title, salary, net) => `<fieldset><legend>${title}</legend>
      <div class="form-row">${field(k + '-sal', 'Salary a year', salary, '£', { step: 500, hint: 'Before tax' })}${field(k + '-pen', 'Pension paid in', COUPLE.pen, '%', { step: 0.5, hint: 'Of salary. Your payslip shows it' })}</div>
      ${field(k + '-net', 'Take-home pay a month', net, '£', { step: 10, hint: "We work this out for you. If it's not what lands in your bank, type over it" })}
      <button type="button" class="link-btn" data-auto="${k}" hidden>Go back to our estimate</button></fieldset>`;

export const pages10 = [
(() => {
  const net = (gross, pensionPct = COUPLE.pen) => E.takeHome({ gross, pensionPct }).net / 12;
  const a = Math.round(net(COUPLE.a)), b = Math.round(net(COUPLE.b));
  const total = BILLS.reduce((s, x) => s + x[2], 0);
  const pay = E.splitBills({ netA: a, netB: b, total, mode: 'pay' });
  const half = E.splitBills({ netA: a, netB: b, total, mode: 'half' });
  // The £50,000 and £100,000 example, with no pension taken off
  const n50 = net(50000, 0), n100 = net(100000, 0);
  const share100 = Math.round(n100 / (n50 + n100) * 100);
  const standing = (T.next.electricity.standing + T.next.gas.standing) * 365 / 100;
  return calcPage({
    calc: byId['bill-split'], photo: 'thumb-moving-in-couple', photoAlt: 'A couple who have just moved in together looking at a laptop on the sofa, with boxes behind them', crumb: 'Splitting the bills', script: 'calcs/bill-split.js', areaBar: false, explain: false, ofgem: false,
    meta: `<span>Tax year ${E.TAX.year}</span><span>Nothing leaves your phone or computer</span>`,
    title: 'Moving in together: how should we split the bills? UK',
    description: 'Split rent and bills with your partner by take-home pay, 50/50 or your own percentages. See what you each pay, what you have left and what moving in saves.',
    h1: 'Moving in together: how should we split the bills?',
    answer: `<strong>If one of you earns more, splitting by take-home pay means you both give up the same share of your pay.</strong> In our example, ${gbp(COUPLE.a)} and ${gbp(COUPLE.b)} salaries share bills of ${gbp(total)} a month. Split by take-home pay, that's ${gbp(pay.a)} and ${gbp(pay.b)}. Split 50/50 it's ${gbp(half.a)} each, which takes a bigger bite out of the lower wage. There's no right answer, so try each one and see what feels fair.`,
    
    inputs: `${person('a', 'You', COUPLE.a, a)}
    ${person('b', 'Your partner', COUPLE.b, b)}
    <label class="check"><input type="checkbox" id="scot"> We live in Scotland</label>
    <fieldset><legend>Your home's bills, each month</legend>
      <p class="hint" style="margin-top:0">These are starting figures to give you an idea. Put your own in as you find them.</p>
      <div class="segmented" role="radiogroup" aria-label="Rent or mortgage"><input type="radio" name="tenure" id="t-rent" value="rent" checked><label for="t-rent">We rent</label><input type="radio" name="tenure" id="t-mort" value="mortgage"><label for="t-mort">We have a mortgage</label></div>
      ${[0, 2, 4, 6].map((i) => `<div class="form-row">${BILLS.slice(i, i + 2).map(([id, l, v, hint]) => field('bill-' + id, id === 'home' ? `<span data-home-label>${l}</span>` : l, v, '£', { step: 1, hint })).join('')}</div>`).join('\n      ')}</fieldset>
    <fieldset><legend>How do you want to split them?</legend>
      <div class="segmented" role="radiogroup" aria-label="How to split the bills"><input type="radio" name="split" id="s-pay" value="pay" checked><label for="s-pay">By take-home pay</label><input type="radio" name="split" id="s-half" value="half"><label for="s-half">50/50</label><input type="radio" name="split" id="s-own" value="own"><label for="s-own">Our own split</label></div>
      <div data-own-split hidden style="margin-top:12px">${field('pct', 'You pay', 60, '%', { step: 1, hint: 'Your partner pays the rest' })}</div></fieldset>
    <fieldset><legend>Would moving in save you money?</legend>
      <label class="check"><input type="checkbox" id="compare"> Compare with what we each pay now</label>
      <div data-compare hidden><p class="hint">Add up the same bills in your current homes, including rent and food. Our figures are only examples.</p>
      <div class="form-row">${field('now-a', 'You pay now, a month', 1200, '£', { step: 10 })}${field('now-b', 'Your partner pays now, a month', 1200, '£', { step: 10 })}</div></div></fieldset>`,
    result: `<span class="tag" data-out="mode">Split by take-home pay</span><p class="verdict" data-out="verdict">–</p>
      <div class="cost-split num"><div><div class="label">You pay a month</div><div class="val" data-out="a">–</div></div><div><div class="label">Your partner pays a month</div><div class="val" data-out="b">–</div></div></div>
      <div class="cost-split num"><div><div class="label">You have left</div><div class="val" data-out="left-a">–</div></div><div><div class="label">Your partner has left</div><div class="val" data-out="left-b">–</div></div></div>
      <p class="check-note" data-out="check" role="status"></p>
      <div class="result-panel" style="margin-top:10px" data-out="saving" hidden></div>
      <table class="period-table num"><thead><tr><th scope="col">A month</th><th scope="col">Total</th><th scope="col">You</th><th scope="col">Partner</th></tr></thead><tbody data-out="table"></tbody></table>
      <h2 style="margin:18px 0 6px;font-size:1rem">The other ways to split it</h2>
      <table class="period-table num"><thead><tr><th scope="col">Split</th><th scope="col">You</th><th scope="col">Partner</th></tr></thead><tbody data-out="ways"></tbody></table>`,
    changes: `<ul><li>One home means one set of standing charges. For gas and electricity, that's about ${gbp(standing)} a year you'd stop paying twice, at January to March prices.</li><li>If either of you gets the 25% Council Tax discount for living alone, it stops when you move in together. Tell the council when you move. You'll both be responsible for paying the bill.</li><li>If either of you claims benefits, moving in with a partner can change what you get, and you need to report it.</li><li>The split is only part of it. Agree who pays which bill, or set up a joint account for bills and each pay your share in on payday.</li><li>Look at it again when one of you changes job, goes part time or takes parental leave.</li></ul>`,
    method: `<p>We work out each person's take-home pay from their salary, using the ${E.TAX.year} rates for Income Tax and National Insurance, with their pension taken off before tax. Scotland has its own Income Tax rates, so tick the box if you live there. If you type in your own take-home pay, we use that instead.</p><p>Splitting by take-home pay means each person's share of the bills matches their share of what you bring home between you. 50/50 is half each, and your own split uses the percentage you choose. What's left is take-home pay less your share. We leave out student loans, benefits and overtime, so type over the take-home figure if those apply to you.</p>`,
    sources: ext('https://www.gov.uk/government/publications/rates-and-allowances-income-tax/income-tax-rates-and-allowances-current-and-past', 'gov.uk: Income Tax rates and allowances') + ext('https://www.gov.uk/scottish-rate-income-tax', 'gov.uk: Income Tax in Scotland') + ext('https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027', 'gov.uk: National Insurance rates 2026 to 2027') + ext('https://www.ons.gov.uk/economy/inflationandpriceindices/bulletins/privaterentandhousepricesuk/december2026', 'ONS: average UK rent for a one-bedroom home, £1,147 a month in November 2026') + ext('https://www.gov.uk/government/statistics/council-tax-levels-set-by-local-authorities-in-england-2026-to-2027/council-tax-levels-set-by-local-authorities-in-england-2026-to-2027', 'gov.uk: average Council Tax per home in England, £1,868 for 2026 to 2027') + ext('https://www.gov.uk/council-tax/who-has-to-pay', 'gov.uk: who has to pay Council Tax, and the discount for living alone') + ext('https://www.ofgem.gov.uk/news/changes-energy-price-cap-between-1-january-and-31-march-2027', 'Ofgem: typical energy bill and standing charges, January to March 2027') + ext('https://www.gov.uk/report-benefits-change-circumstances', 'gov.uk: reporting a change if you claim benefits') + '<li>Starting figures for water, broadband, insurance and food are our own round examples.</li>',
    faq: [
      ['Should couples split bills 50/50 or by income?', "If you earn about the same, 50/50 is simple. If one of you earns a lot more, splitting by take-home pay means you each put in the same share of your pay, so neither of you is left short. Some couples pool everything instead. What matters is that you've both agreed to it."],
      ['Should we use salary or take-home pay?', `Take-home pay. Someone on £100,000 doesn't take home twice as much as someone on £50,000, because more of it goes in tax. Before any pension, it's about ${gbp(n100)} a month against ${gbp(n50)}. Split on salary, the higher earner would pay 67% of the bills. Split on take-home pay, it's about ${share100}%.`],
      ['Do we lose the Council Tax discount if we move in together?', "Yes, if one of you gets 25% off for living alone. It ends once there are two adults in the home, unless one of you doesn't count for Council Tax, like a full-time student. Tell your council as soon as you move."],
      ['Does this work for a mortgage?', "Yes. Choose \"We have a mortgage\" and put in the monthly payment. If only one of you owns the home, it's worth agreeing in writing what the other person's payments are for, and getting legal advice if you're not sure."]
    ],
    related: ['budget-planner', 'moving-house', 'subscription-audit']
  });
})()
];
