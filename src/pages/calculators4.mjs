import { calcPage, field } from '../lib/layout.mjs';
import { byId } from '../data/calculators.mjs';
import { exTable } from '../lib/tables.mjs';
import { createRequire } from 'node:module';
const E = createRequire(import.meta.url)('../../assets/js/engine.js');
const gbp = (n) => '£' + Math.round(n).toLocaleString('en-GB');

// Pay rise examples, worked out by the same sums as the calculator: 5% pension paid before tax, no student loan
const rise = (now, by, o = {}) => E.payRise(now, now + by, { pensionPct: 5, ...o });
function riseTables() {
  const row = (label, now, by) => { const r = rise(now, by); return [label, gbp(by), gbp(by / 12), gbp(r.extraNet), gbp(r.extraNet / 12)]; };
  const heads = (h) => [h, 'Before tax, a year', 'Before tax, a month', 'You take home, a year', 'You take home, a month'];
  const uk = rise(48000, 4000), sc = rise(48000, 4000, { scotland: true }), loan = rise(35000, 2000, { loans: ['plan2'] }), none = rise(35000, 2000);
  return `<h2 id="examples">Percentage pay rises: what 2%, 3%, 5% and 10% are worth</h2>
    <p>These start from a ${gbp(35000)} salary in England, Wales or Northern Ireland, with 5% going into a pension and no student loan.</p>
    ${exTable('What a percentage pay rise on £35,000 adds to take-home pay', heads('Rise on £35,000'), [2, 3, 5, 10].map((p) => row(p + '%', 35000, 35000 * p / 100)))}
    <h2>A £2,000 pay rise at different salaries</h2>
    <p>The same rise is worth less to you once your pay goes over £50,270, where the higher rate of tax starts, and much less over £100,000.</p>
    ${exTable('What a £2,000 pay rise adds to take-home pay at different salaries', heads('Salary now'), [25000, 35000, 45000, 60000, 105000].map((x) => row(gbp(x), x, 2000)))}
    <h2>Which tax year and which part of the UK?</h2>
    <p>The calculator uses the ${E.TAX.year} tax year, which runs from 6 April 2026 to 5 April 2027. England, Wales and Northern Ireland share the same Income Tax rates. Scotland has its own rates and bands, so tick the box if you live there. For example, going from £48,000 to £52,000 adds about ${gbp(uk.extraNet)} a year in England and ${gbp(sc.extraNet)} in Scotland. National Insurance is the same across the UK.</p>
    <p>If you're repaying a student loan, 9% of anything over your plan's threshold goes too. On Plan 2, a £2,000 rise from £35,000 leaves you ${gbp(loan.extraNet)} a year instead of ${gbp(none.extraNet)}. If your rise starts on or after 6 April 2027, the new tax year's rates will apply, so treat the answer as a guide until then.</p>
    <p>Want the whole picture? See <a href="../take-home-pay-calculator/">what you'd take home from any salary</a>. If the rise comes with a new job, <a href="../is-a-new-job-worth-it/">check whether the move is worth it</a> after commuting costs.</p>`;
}

const ext = (href, text) => `<li><a href="${href}" rel="noopener">${text}</a></li>`;
const head = (tag) => `<span class="tag" data-out="rate-label">${tag}</span><p class="verdict" data-out="verdict">–</p>`;
const OFCOM = ext('https://www.ofcom.org.uk/phones-and-broadband/saving-money/telecoms-price-rises-what-are-your-rights', 'Ofcom: telecoms price rises, what are your rights?');
const reminder = '<div class="reminders" style="margin-top:14px"><button type="button" class="btn btn-ghost btn-sm" data-end-reminder>Remind me a month before my contract ends</button></div>';

export const pages4 = [

// TV AND BROADBAND
calcPage({
  calc: byId['tv-broadband'], crumb: 'TV and broadband costs', script: 'calcs/tv.js', areaBar: false, ofgem: false,
  meta: '<span>Uses the figures from your own contract</span><span>Nothing leaves your phone or computer</span>',
  title: 'What am I really paying for TV and broadband? UK calculator | How Much Actually?',
  description: 'Add up what your TV and broadband package will cost over the next two years, including price rises, and see whether switching now or when your contract ends would save you money.',
  h1: 'What am I really paying for TV and broadband?',
  answer: "<strong>Probably more than you think, especially once your contract ends.</strong> Price rises and the jump to full price when a deal finishes add up quietly. Put in the figures from your bill and we'll show what your package costs over the next two years, and what you'd pay with broadband on its own plus the streaming you'd keep. Freeview is free.",
  photo: 'thumb-broadband', photoAlt: 'A wifi router on a living room shelf',
  inputs: `<fieldset><legend>Your package now</legend>
      <div class="form-row">${field('now', 'What you pay a month now', 75, '£', { step: 0.5, hint: "It's on your bill or in your provider's app" })}${field('left', 'Months left on your contract', 14, 'months', { step: 1, hint: 'Put 0 if your contract has already ended' })}</div>
      <div class="form-row">${field('rise', 'Price rise in your contract', 3, '£ a month', { step: 0.5, hint: 'Contracts taken out since 17 January 2025 must say this in pounds and pence. Put 0 if there isn\'t one' })}${field('torise', 'Months until it goes up', 4, 'months', { step: 1, hint: 'Most rises happen in April' })}</div>
      <div class="form-row">${field('after', 'Price once your contract ends', 90, '£ a month', { step: 0.5, hint: "Your provider should write to you before your contract ends with this price. If you're not sure, check the full price on their website" })}${field('exit', 'Fee to leave early', 0, '£', { step: 5, hint: 'Your account or contract will show it. Put 0 if your contract has ended' })}</div>
    </fieldset>
    <fieldset><legend>What you'd switch to</legend>
      <p class="hint" style="margin-top:0">Most people who drop a TV package keep broadband, watch Freeview for free, and pay for one or two streaming services. These are example prices, so change them to what you'd really choose.</p>
      <div class="form-row">${field('bb', 'Broadband on its own', 30, '£ a month', { step: 0.5 })}${field('setup', 'One-off setup cost', 0, '£', { step: 5 })}</div>
      <div class="form-row three">${field('s1', 'Streaming service 1', 10.99, '£ a month', { step: 0.01 })}${field('s2', 'Streaming service 2', 5.99, '£ a month', { step: 0.01 })}${field('s3', 'Streaming service 3', 0, '£ a month', { step: 0.01 })}</div>
    </fieldset>`,
  result: `${head('Over the next 2 years')}<ul class="bars num" data-out="bars"></ul>
    <table class="period-table num"><thead><tr><th scope="col"><span class="sr-only">Cost</span></th><th scope="col">Your package</th><th scope="col">Switching</th></tr></thead><tbody data-out="table"></tbody></table>${reminder}`,
  changes: `<ul><li>The month your contract ends is the best time to haggle. Ring your provider, tell them what you've found elsewhere, and ask what they can do. You can often keep the same package for less.</li><li>You still need a TV licence to watch live TV or BBC iPlayer, whichever way you watch, so we've left it out of both sides.</li><li>If you're on certain benefits, ask your provider about a social tariff. These are cheaper broadband deals, and providers can't put the price up during the contract.</li><li>Sport and film channels are often the expensive part. Some streaming services sell them on a month-by-month basis, so you can pay only in the months you watch.</li></ul>`,
  method: "<p>For your package, we add up each month for the next 24 months. The price goes up by your contract's rise in the month you tell us, and again every 12 months after that, until your contract ends. After that we use the price you've told us you'll pay. To switch now, we add the fee for leaving early and any setup cost, then 24 months of broadband and streaming. To switch when your contract ends, we keep your package until then, and switch for the rest of the two years.</p>",
  sources: OFCOM + '<li>Everything else comes from the figures you put in. Prices change too often for us to keep them for every provider.</li>',
  faq: [['Can my provider put my price up in the middle of a contract?', "Only by the amount written into your contract. For contracts taken out since 17 January 2025, providers must tell you any price rise in pounds and pence before you sign up, rather than linking it to inflation."], ['Do I need a TV licence if I only use streaming services?', "You need one to watch or record live TV on any channel or service, or to use BBC iPlayer. If you only watch on-demand programmes from other services, you don't."]],
  related: ['subscription-audit', 'phone-contract']
}),

// PHONE CONTRACT OR SIM-ONLY
calcPage({
  calc: byId['phone-contract'], crumb: 'Phone contract or SIM-only', script: 'calcs/phone.js', areaBar: false, ofgem: false,
  meta: '<span>Uses the prices you\'ve been quoted</span><span>Nothing leaves your phone or computer</span>',
  title: 'Phone contract or SIM-only: which is cheaper? UK calculator | How Much Actually?',
  description: 'Compare a phone contract with buying the handset and a SIM-only deal, including price rises, over the whole length of the contract.',
  h1: 'Phone contract or SIM-only: which is cheaper?',
  answer: "<strong>Buying the phone and going SIM-only usually works out cheaper over the length of the contract.</strong> A contract spreads the cost of the phone, which helps if you can't pay for it up front, but you tend to pay more in total. Put in the deals you've been offered and we'll add both up properly.",
  photo: 'thumb-phone-contract', photoAlt: 'A smartphone and a SIM card on a wooden table',
  inputs: `<fieldset><legend>The phone contract</legend>
      <div class="form-row">${field('cm', 'Monthly price', 45, '£', { step: 0.5 })}${field('cup', 'Paid up front', 0, '£', { step: 5 })}</div>
      <div class="form-row">${field('len', 'Length of contract', 24, 'months', { step: 1 })}${field('crise', 'Price rise in the contract', 2, '£ a month', { step: 0.5, hint: 'It should be written in pounds and pence. Put 0 if there isn\'t one' })}</div>
    </fieldset>
    <fieldset><legend>Buying the phone and going SIM-only</legend>
      <div class="form-row">${field('hand', 'Price of the phone', 799, '£', { step: 1, hint: 'Buying it outright, or the total you\'d repay on an interest-free plan' })}${field('sm', 'SIM-only deal', 10, '£ a month', { step: 0.5 })}</div>
      <div class="form-row">${field('srise', 'Price rise on the SIM-only deal', 0, '£ a month', { step: 0.5, hint: 'Many 12-month SIM-only deals have no rise' })}${field('torise', 'Months until prices go up', 4, 'months', { step: 1, hint: 'Most rises happen in April' })}</div>
    </fieldset>`,
  result: `${head('Over the whole contract')}<div class="cost-split num"><div data-box="c"><div class="label">Phone contract</div><div class="val" data-out="contract">–</div></div><div data-box="s"><div class="label">Phone plus SIM-only</div><div class="val" data-out="simonly">–</div></div></div>
    <table class="period-table num"><thead><tr><th scope="col"><span class="sr-only">Cost</span></th><th scope="col">Contract</th><th scope="col">SIM-only</th></tr></thead><tbody data-out="table"></tbody></table>${reminder}`,
  changes: `<ul><li>If you'd keep the phone for longer than the contract, SIM-only looks even better, because a contract keeps charging you for the handset until it ends.</li><li>Selling or trading in your old phone brings the cost of a new one down, whichever way you buy it.</li><li>If you're near the end of a contract and happy with your phone, keeping it and moving to SIM-only is usually the biggest saving of all.</li><li>Spreading the cost on a credit card or a plan with interest makes the phone more expensive. Only count an interest-free plan as the same as buying outright.</li></ul>`,
  method: "<p>For the contract, we add up every monthly payment over its length, plus anything paid up front. The price goes up by the rise in the contract in the month you tell us, and every 12 months after that. For SIM-only, we add the price of the phone to the same number of months of the SIM-only deal, with its own rise if it has one.</p>",
  sources: OFCOM + '<li>The prices are the ones you put in. Phone and network prices change too often for us to keep them up to date.</li>',
  faq: [['Is it better to buy a phone outright?', "If you can afford to, it's usually cheaper overall, and you're free to change network whenever you like. If you can't, an interest-free plan from the shop or manufacturer can be a good middle ground."], ['What happens when my phone contract ends?', "If your contract included the phone, you've usually paid it off by the end, so you shouldn't keep paying the same amount. Your provider should tell you before it ends. It's a good moment to move to a cheaper SIM-only deal."]],
  related: ['tv-broadband', 'subscription-audit']
}),

// PAY RISE
calcPage({
  calc: byId['pay-rise'], crumb: 'Pay rise calculator', script: 'calcs/payrise.js', areaBar: false, ofgem: false,
  meta: '<span>Tax year 2026 to 2027</span><span>From gov.uk tax rates</span>',
  title: 'Pay rise calculator UK 2026/27: how much will you actually keep?',
  description: 'Free UK pay rise and wage increase calculator. See how much a pay rise really adds to your take-home pay after Income Tax, National Insurance, pension and student loan, for England, Wales, Northern Ireland and Scotland.',
  h1: 'Pay rise calculator: your pay increase after tax',
  answer: "<strong>After a pay increase, you keep about 72p of every extra pound at the basic rate of tax, and about 58p at the higher rate.</strong> On a £35,000 salary, a 3% rise adds about £60 a month to your take-home pay. Income Tax and National Insurance take the rest, and a pension or student loan takes a little more. But at some salaries you keep far less, for example between £100,000 and £125,140, where you lose your tax-free allowance and keep only about 38p in the pound. Put in your salary and the rise, as a percentage or a new salary, and we'll show what really lands in your account.",
  photo: 'thumb-payslip', photoAlt: 'A payslip, a calculator and a pen on a desk',
  inputs: `<fieldset><legend>Your pay</legend>
      <div class="form-row">${field('now', 'Your salary now', 35000, '£ a year', { step: 500, hint: 'Before tax, for a full year' })}${field('pct', 'Your pay rise', 8.6, '%', { step: 0.1, hint: "Know the percentage? Put it here and we'll fill in the new salary" })}</div>
      <div class="form-row">${field('new', 'Your salary after the rise', 38000, '£ a year', { step: 500, hint: 'Or put your new salary here' })}</div>
      <label class="check"><input type="checkbox" id="scot"> I live in Scotland</label>
    </fieldset>
    <fieldset><legend>Your pension</legend>
      <div class="form-row">${field('pen', 'Pension you pay in', 5, '% of salary', { step: 0.5, hint: 'Your payslip shows this. We assume it comes off before tax, as it does in most workplace schemes' })}</div>
      <label class="check"><input type="checkbox" id="sac"> It's paid through salary sacrifice</label>
    </fieldset>
    <fieldset><legend>Student loan</legend>
      <p class="hint" style="margin-top:0">Tick any you're still repaying. Your payslip will show which plan you're on.</p>
      <div class="check-grid">
        <label class="check"><input type="checkbox" id="plan1"> Plan 1</label>
        <label class="check"><input type="checkbox" id="plan2"> Plan 2</label>
        <label class="check"><input type="checkbox" id="plan4"> Plan 4 (Scotland)</label>
        <label class="check"><input type="checkbox" id="plan5"> Plan 5</label>
        <label class="check"><input type="checkbox" id="pg"> Postgraduate loan</label>
      </div>
    </fieldset>`,
  result: `${head('Tax year 2026 to 2027')}<div class="cost-split num"><div><div class="label">Extra in your pocket a month</div><div class="val" data-out="month">–</div></div><div><div class="label">You keep, from each extra £1</div><div class="val" data-out="keep">–</div></div></div>
    <table class="period-table num"><thead><tr><th scope="col"><span class="sr-only">A year</span></th><th scope="col">Now</th><th scope="col">After</th><th scope="col">Extra</th></tr></thead><tbody data-out="table"></tbody></table>
    <p class="result-note" data-out="note"></p>`,
  extra: riseTables(),
  changes: `<ul><li>Between £100,000 and £125,140, you lose £1 of your tax-free allowance for every £2 you earn. That means about 62p of each extra pound goes on tax and National Insurance. Paying more into your pension can bring your income back below £100,000 and win the allowance back.</li><li>If you or your partner claim Child Benefit and one of you earns over £60,000, you may have to pay some or all of it back. We haven't included that here, so check gov.uk if it applies to you.</li><li>Your tax code might not be the standard one, for example if you have a company car or pay tax on something else through your salary. Your payslip is the final word.</li><li>The extra you pay into your pension isn't lost. It's still your money, just for later.</li></ul>`,
  method: "<p>We use the 2026 to 2027 rates from gov.uk. First we take your pension off your salary. Your tax-free Personal Allowance is £12,570, reduced by £1 for every £2 you earn over £100,000. We then work out Income Tax using the UK rates, or the Scottish rates if you've ticked Scotland. National Insurance is 8% on earnings between £12,570 and £50,270, and 2% above that. With salary sacrifice, your pension comes off before National Insurance and student loan too. Student loans are 9% of what you earn over your plan's threshold, or 6% for a postgraduate loan. Monthly figures are the yearly amount divided by 12.</p>",
  sources: ext('https://www.gov.uk/government/publications/rates-and-allowances-income-tax/income-tax-rates-and-allowances-current-and-past', 'gov.uk: Income Tax rates and allowances') + ext('https://www.gov.uk/scottish-rate-income-tax', 'gov.uk: Income Tax in Scotland, 2026 to 2027') + ext('https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027', 'gov.uk: rates and thresholds for employers 2026 to 2027 (National Insurance and student loans)') + ext('https://www.gov.uk/child-benefit-tax-charge', 'gov.uk: High Income Child Benefit Charge') + ext('https://www.gov.uk/tax-free-childcare', 'gov.uk: Tax-Free Childcare'),
  faq: [['How do I work out a percentage pay rise?', "Multiply your salary by the percentage and divide by 100. A 3% rise on £35,000 is £1,050 a year before tax. To see what's left after tax, put the percentage into the calculator above."], ['Will a pay rise put me in a higher tax band and leave me worse off?', "Not on tax alone. You only pay the higher rate on the part of your pay above the threshold, never on all of it, so tax and National Insurance never take more than the rise. The exceptions are things that stop at a set income. If you claim Child Benefit, you start paying it back once your adjusted net income goes over £60,000, and it's all gone by £80,000. Go over £100,000 and your family loses Tax-Free Childcare and the free childcare hours for working parents, which can be worth far more than the rise. Paying more into your pension lowers your adjusted net income, so it's worth checking before you accept."], ['What does this calculator leave out?', "Child Benefit, childcare support and Universal Credit, because they depend on your whole household, not just your pay. If any of those apply to you, use GOV.UK's Child Benefit tax calculator or a benefits calculator alongside this one."], ['Does this work for a bonus?', "Roughly, yes. A bonus is taxed in the same way, though it's all taken in the month it's paid, so that month's payslip can look odd. Over the year it evens out."]],
  related: ['take-home-pay', 'new-job', 'budget-planner']
})
];
