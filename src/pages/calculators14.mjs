import { calcPage, field } from '../lib/layout.mjs';
import { byId } from '../data/calculators.mjs';
import { createRequire } from 'node:module';
const E = createRequire(import.meta.url)('../../assets/js/engine.js');

const gbp = (n) => '£' + Math.round(n).toLocaleString('en-GB');
const ext = (href, text) => `<li><a href="${href}" rel="noopener">${text}</a></li>`;
const head = (tag = '') => `<span class="tag" data-out="rate-label">${tag}</span><p class="verdict" data-out="verdict">–</p>`;
const sel = (id, label, opts, hint = '') => `<div><label for="${id}">${label}</label><select id="${id}">${opts.map(([v, t, s]) => `<option value="${v}"${s ? ' selected' : ''}>${t}</option>`).join('')}</select>${hint ? `<p class="hint field-hint">${hint}</p>` : ''}</div>`;

export const pages14 = [
// ---------- Side income and HMRC ----------
(() => {
  const S = E.SIDE_INCOME;
  const now = E.sideIncome({ year: 2026, income: 2400, costs: 300, job: 30000 });
  return calcPage({
    calc: byId['side-income'], crumb: 'Side income tax checker', script: 'calcs/side-income.js', areaBar: false, ofgem: false, explain: false,
    meta: '<span>Three tax years</span><span>From gov.uk</span>',
    photo: 'thumb-planning', photoAlt: 'A couple at a table at home with a laptop, calculator and notebook',
    title: 'Do I need to tell HMRC about my side income? UK checker',
    description: 'Check whether you need to tell HMRC about money from online selling, gigs or freelance work, what tax you would owe, the dates to act by, and what changes with the £3,000 limit from April 2027.',
    h1: 'Do I need to tell HMRC about my side income?',
    answer: `<strong>At the moment, yes, if you take more than ${gbp(S[2026].limit)} in a tax year.</strong> That's everything you're paid before you take off any costs, added up across all your side work. From 6 April 2027 the limit is due to go up to ${gbp(S[2027].limit)}. Selling your own old things, like clothes you no longer wear, usually doesn't count at all. For example, someone with a ${gbp(30000)} job who takes ${gbp(2400)} from a side business would owe about ${gbp(now.total)} this tax year, and nothing on the same amount from April.`,
    inputs: `<fieldset><legend>Your side income</legend>
      <div class="form-row">${sel('year', 'Which tax year?', [['2025', '6 April 2025 to 5 April 2026'], ['2026', '6 April 2026 to 5 April 2027', 1], ['2027', '6 April 2027 to 5 April 2028']], 'Tax years run from April to April')}${sel('type', 'Where does the money come from?', [['goods', 'Things I make or buy to sell', 1], ['service', 'Gigs, freelance or odd jobs'], ['content', 'Online content'], ['hire', 'Hiring out tools or equipment'], ['own', 'My own old things, second-hand']], 'If it\u2019s more than one, add up everything except your own old things')}</div>
      <div class="form-row">${field('inc', 'Money you took in', 2400, '£', { step: 50, hint: 'Before fees, postage or any other costs' })}<div data-trade>${field('costs', 'What it cost you', 300, '£', { step: 10, hint: 'Materials, fees, postage, mileage and so on' })}</div></div>
      <label class="check" data-own hidden><input type="checkbox" id="big"> I sold one item, or a matching set, for more than ${gbp(S.possession)}</label>
      <label class="check" data-trade><input type="checkbox" id="linked"> Some of it comes from my employer or a connected company</label>
      <p class="hint field-hint" data-trade>That includes your husband, wife or civil partner's employer, and any company or partnership one of you is involved in. Leave it blank if you're not.</p></fieldset>
    <fieldset data-trade><legend>You</legend>
      <div class="form-row">${field('job', 'Your pay from your main job', 30000, '£ a year', { step: 500, hint: 'Before tax. Put 0 if you don\u2019t have one' })}${sel('sa', 'Do you already send a tax return?', [['no', 'No', 1], ['yes', 'Yes']])}</div>
      <label class="check"><input type="checkbox" id="scot"> I live in Scotland</label></fieldset>`,
    result: `${head()}<div class="cost-split num"><div><div class="label">Tell HMRC?</div><div class="val" data-out="tell">–</div></div><div><div class="label">Tax to pay, about</div><div class="val" data-out="tax">–</div></div></div>
      <div data-sums><table class="period-table num"><caption class="sr-only">How your tax is worked out</caption><thead><tr><th scope="col"><span class="sr-only">Item</span></th><th scope="col">Amount</th></tr></thead><tbody data-out="table"></tbody></table></div>
      <div data-dates><table class="period-table num"><caption class="sr-only">What to do and when</caption><thead><tr><th scope="col">When</th><th scope="col" style="text-align:left">What to do</th></tr></thead><tbody data-out="dates"></tbody></table></div><p class="result-note" data-out="note"></p>`,
    extra: `<h2>Get HMRC's own answer too</h2><p>This checker covers the common cases. If you're close to the limit, or your situation is unusual, use <a href="https://www.gov.uk/check-additional-income-tax" rel="noopener">HMRC's own checker</a> as well. It doesn't store what you type, and neither do we.</p>`,
    changes: `<ul>
      <li><strong>It's what you're paid that counts.</strong> The limit is on the money coming in before costs. If you take ${gbp(1500)} and make ${gbp(200)}, you're still over ${gbp(S[2026].limit)}.</li>
      <li><strong>One limit covers all your side work.</strong> If you sell on Etsy and walk dogs, add the two together.</li>
      <li><strong>You can take off the allowance or your costs.</strong> You can't use both. We pick whichever leaves you with less tax.</li>
      <li><strong>Universal Credit works differently.</strong> The allowance doesn't count there, so report what you earn in the usual way.</li>
      <li><strong>Rent has its own rules.</strong> Letting a room, a home or a driveway isn't covered here. It has a separate ${gbp(1000)} allowance, and there's a Rent a Room Scheme for lodgers.</li>
      <li><strong>Sometimes it helps to tell HMRC anyway.</strong> You might want to register even if you're under the limit, to claim a loss, Tax-Free Childcare or Maternity Allowance, or to pay voluntary National Insurance.</li></ul>`,
    method: `<p>If the money you took in is at or under the limit for the year (${gbp(S[2025].limit)} up to 5 April 2027, ${gbp(S[2027].limit)} after that), the answer is no. If it's over, we take off the allowance or your costs, whichever is bigger, to get your taxable profit. Then we work out Income Tax on your job and profit together, take away the tax on your job alone, and what's left is the tax on your side income. We use the Scottish rates for that year if you live in Scotland.</p>
      <p>If your profit is over ${gbp(S.class4.from)}, we add self-employed National Insurance at 6% (2% above ${gbp(S.class4.to)}). If your income comes from your own employer or a connected company, the allowance can't be used, so we take off your costs only.</p>
      <p>We don't include student loan repayments, or Child Benefit you'd have to pay back if your income is over £60,000. The ${gbp(S[2027].limit)} limit was announced in the October 2026 Budget and still has to be passed by Parliament.</p>`,
    sources: ext('https://www.gov.uk/guidance/tax-free-allowances-on-property-and-trading-income', 'gov.uk: tax-free allowances on property and trading income') + ext('https://www.gov.uk/guidance/check-if-you-need-to-tell-hmrc-about-your-income-from-online-platforms', 'gov.uk: income from online platforms and selling your own things') + ext('https://www.gov.uk/government/publications/income-tax-increasing-the-trading-allowance/increasing-the-trading-allowance', 'gov.uk: increasing the trading allowance to £3,000 from 6 April 2027') + ext('https://www.gov.uk/self-assessment-tax-returns/deadlines', 'gov.uk: Self Assessment deadlines') + ext('https://www.gov.uk/self-assessment-tax-returns/penalties', 'gov.uk: Self Assessment penalties') + ext('https://www.gov.uk/self-employed-national-insurance-rates', 'gov.uk: self-employed National Insurance rates') + ext('https://www.gov.uk/government/publications/rates-and-allowances-income-tax/income-tax-rates-and-allowances-current-and-past', 'gov.uk: Income Tax rates, including Scotland') + ext('https://www.gov.scot/publications/scottish-income-tax-2027-to-2028-technical-factsheet/', 'Scottish Government: Income Tax 2027 to 2028'),
    faq: [
      ['Do I pay tax on things I sell on Vinted or eBay?', `Not usually, if you're clearing out your own things. HMRC says it's unlikely you'll need to tell them, however many items you sell, unless one goes for more than ${gbp(S.possession)}. It's different if you make things to sell, or buy them to sell on at a profit. Then the ${gbp(S[2026].limit)} limit applies.`],
      ['Vinted says it has shared my details with HMRC. Do I owe tax?', "Not necessarily. Selling sites have to pass on details of people who sell 30 or more items or take more than about £1,700 in a calendar year. It isn't a new tax, and it doesn't mean you've done anything wrong. What matters is whether you're trading and how much you took."],
      ['Is the side hustle limit £1,000 or £3,000?', `It's ${gbp(S[2026].limit)} for money you take up to 5 April 2027, and due to be ${gbp(S[2027].limit)} from 6 April 2027. The higher limit doesn't apply to earlier years, so it won't help with a tax return due on 31 January 2027.`],
      ['I missed the 5 October deadline to register. What should I do?', "Register now, and pay what you owe by 31 January. HMRC bases the penalty for registering late on the tax still unpaid after that date, so paying on time can mean there's no penalty. HMRC will give you a new date to send your return, 3 months from its letter or email."],
      ['Do I need to tell HMRC if I made a loss?', "If you took in more than the limit, yes, even if your costs were higher. It can be worth it, because you may be able to set the loss against other income."]
    ],
    related: ['take-home-pay', 'budget-planner']
  });
})()
];
