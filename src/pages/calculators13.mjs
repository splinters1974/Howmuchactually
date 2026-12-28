import { calcPage, field } from '../lib/layout.mjs';
import { byId } from '../data/calculators.mjs';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const E = req('../../assets/js/engine.js');

const gbp = (n) => '£' + Math.round(n).toLocaleString('en-GB');
const ext = (href, text) => `<li><a href="${href}" rel="noopener">${text}</a></li>`;
const head = (tag = '') => `<span class="tag" data-out="rate-label">${tag}</span><p class="verdict" data-out="verdict">–</p>`;
const sel = (id, label, opts, hint = '') => `<div><label for="${id}">${label}</label><select id="${id}">${opts.map(([v, t, s]) => `<option value="${v}"${s ? ' selected' : ''}>${t}</option>`).join('')}</select>${hint ? `<p class="hint field-hint">${hint}</p>` : ''}</div>`;
const LOANS = `<fieldset><legend>Student loan</legend>
      <p class="hint" style="margin-top:0">Tick any you're still repaying. Your payslip shows which plan you're on.</p>
      <div class="check-grid">
        <label class="check"><input type="checkbox" id="plan1"> Plan 1</label>
        <label class="check"><input type="checkbox" id="plan2"> Plan 2</label>
        <label class="check"><input type="checkbox" id="plan4"> Plan 4 (Scotland)</label>
        <label class="check"><input type="checkbox" id="plan5"> Plan 5</label>
        <label class="check"><input type="checkbox" id="pg"> Postgraduate loan</label>
      </div></fieldset>`;
const TAX_SOURCES = ext('https://www.gov.uk/government/publications/rates-and-allowances-income-tax/income-tax-rates-and-allowances-current-and-past', 'gov.uk: Income Tax rates and allowances') + ext('https://www.gov.uk/scottish-rate-income-tax', 'gov.uk: Income Tax in Scotland, 2026 to 2027') + ext('https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027', 'gov.uk: rates and thresholds for employers 2026 to 2027 (National Insurance and student loans)');

export const pages13 = [
// ---------- Take-home pay ----------
(() => {
  const a = E.takeHome({ gross: 35000, pensionPct: 5 });
  const b = E.takeHome({ gross: 60000, pensionPct: 5 });
  return calcPage({
    calc: byId['take-home-pay'], crumb: 'Take-home pay calculator', script: 'calcs/take-home.js', areaBar: false, ofgem: false, explain: false,
    meta: `<span>Tax year ${E.TAX.year}</span><span>From gov.uk tax rates</span>`,
    photo: 'thumb-take-home-pay', photoAlt: 'A woman at a desk at home checking her payslip with a calculator and laptop',
    title: 'Take-home pay calculator UK 2026/27: salary after tax, NI, pension and student loan',
    description: 'Free UK salary calculator. See your take-home pay a year, month and week after Income Tax, National Insurance, pension and student loan, for England, Wales, Northern Ireland and Scotland.',
    h1: 'What will I take home from my salary?',
    answer: `<strong>On a ${gbp(35000)} salary with a 5% pension, you take home about ${gbp(a.net / 12)} a month.</strong> Income Tax takes ${gbp(a.tax)} a year, National Insurance ${gbp(a.ni)} and your pension ${gbp(a.pension)}. On ${gbp(60000)} it's about ${gbp(b.net / 12)} a month. Put in your own salary, or an hourly rate, to see yours for the ${E.TAX.year} tax year.`,
    inputs: `<fieldset><legend>Your pay</legend>
      <div class="form-row">${field('pay', 'Your pay before tax', 35000, '£', { step: 100 })}${sel('per', 'Paid', [['year', 'a year', 1], ['month', 'a month'], ['week', 'a week'], ['hour', 'an hour']])}</div>
      <div class="form-row" data-hours hidden>${field('hrs', 'Hours a week', 37.5, 'hrs', { step: 0.5 })}</div>
      <label class="check"><input type="checkbox" id="scot"> I live in Scotland</label></fieldset>
    <fieldset><legend>Your pension</legend>
      <div class="form-row">${field('pen', 'Pension you pay in', 5, '% of salary', { step: 0.5, hint: 'Your payslip shows this. We assume it comes off before tax, as it does in most workplace schemes' })}</div>
      <label class="check"><input type="checkbox" id="sac"> It's paid through salary sacrifice</label></fieldset>
    ${LOANS}`,
    result: `${head(`Tax year ${E.TAX.year}`)}<div class="cost-split num"><div><div class="label">Take-home a month</div><div class="val" data-out="month">–</div></div><div><div class="label">Of your next £1, you keep</div><div class="val" data-out="keep">–</div></div></div>
      <table class="period-table num"><thead><tr><th scope="col"><span class="sr-only">Item</span></th><th scope="col">A year</th><th scope="col">A month</th><th scope="col">A week</th></tr></thead><tbody data-out="table"></tbody></table>
      <p class="result-note" data-out="note"></p>`,
    changes: `<ul>
      <li><strong>Your tax code.</strong> We use the standard code, 1257L. If yours is different, for example because of a company car or tax owed from an earlier year, your payslip will differ. It shows your code.</li>
      <li><strong>Between £100,000 and £125,140</strong> you lose £1 of your tax-free allowance for every £2 you earn, so you keep only about 38p of each extra pound. Paying more into your pension can bring you back below £100,000. Our <a href="../../guides/100k-tax-trap/">£100,000 tax trap guide</a> explains how.</li>
      <li><strong>Child Benefit.</strong> If you or your partner claim it and either of you has income over £60,000, you start paying it back. We haven't taken that off here.</li>
      <li><strong>Overtime, bonuses and benefits in kind</strong> are taxed in the same way, but a big one-off payment can make one month's payslip look odd. It evens out over the year.</li></ul>`,
    method: `<p>We use the ${E.TAX.year} rates from gov.uk. A monthly or weekly figure is turned into a yearly salary (times 12 or 52), and an hourly rate is multiplied by your hours a week and 52. Your pension comes off first. Your tax-free Personal Allowance is £12,570, reduced by £1 for every £2 over £100,000. Income Tax uses the UK rates, or the Scottish rates if you tick Scotland. National Insurance is 8% between £12,570 and £50,270 and 2% above. With salary sacrifice, your pension also comes off before National Insurance and student loan. Student loans are 9% of pay over your plan's threshold, or 6% for a postgraduate loan. Monthly figures are the year divided by 12 and weekly figures the year divided by 52.</p>
      <p>"Of your next £1" shows how much of a small rise you'd keep at your salary, after tax, National Insurance, pension and student loan. Our <a href="../pay-rise-take-home-calculator/">pay rise calculator</a> works it out for a specific rise.</p>`,
    sources: TAX_SOURCES + ext('https://www.gov.uk/child-benefit-tax-charge', 'gov.uk: High Income Child Benefit Charge') + ext('https://www.gov.uk/tax-codes', 'gov.uk: tax codes'),
    faq: [
      ['How much is £30,000 after tax?', `With no pension or student loan, about ${gbp(E.takeHome({ gross: 30000 }).net / 12)} a month in England, Wales and Northern Ireland, for the ${E.TAX.year} tax year. Put it in above with your pension to see your own figure.`],
      ['Why is my payslip different?', "Usually because of your tax code, a pension paid a different way, a student loan, or a one-off payment like a bonus or overtime. Your first payslip in a new job can also be on an emergency tax code until HMRC catches up."],
      ['Is take-home pay the same as net pay?', 'Yes. Net pay is what reaches your bank account after Income Tax, National Insurance, pension and any student loan or other deductions.'],
      ['Does Scotland pay more tax?', `Scotland has its own Income Tax bands. People earning less than about £30,000 pay slightly less than in the rest of the UK, and people earning more pay more. Tick Scotland above to see the difference.`]
    ],
    related: ['pay-rise', 'budget-planner']
  });
})(),
// ---------- Council tax band check ----------
(() => {
  const ex = E.councilTaxBand({ value: 250000, region: 'nw' });
  const R = E.CT_REGIONS;
  const bandOpts = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'].map((b) => [b, 'Band ' + b, b === 'D']);
  return calcPage({
    calc: byId['council-tax-band'], crumb: 'Council tax band check', script: 'calcs/council-tax.js', areaBar: false, ofgem: false, explain: false,
    meta: `<span>England, Wales and Scotland</span><span>House prices to ${E.CT_NOW}</span>`,
    photo: 'thumb-council-tax-band', photoAlt: 'A red-brick semi-detached house on a quiet street in autumn',
    title: 'Am I in the wrong council tax band? UK band checker',
    description: "Estimate what your home was worth in 1991 (or 2003 in Wales), the date council tax bands are based on, and see whether your band looks right before you challenge it.",
    h1: 'Am I in the wrong council tax band?',
    answer: `<strong>Council tax bands are based on what your home was worth on 1 April 1991 in England and Scotland, or 1 April 2003 in Wales, not what it's worth now.</strong> We take what your home would sell for today and use regional house price changes to estimate what it was worth then. For example, a home worth ${gbp(250000)} today in the North West would have been worth roughly ${gbp(ex.past)} in 1991, which is band ${ex.band}. If your band is higher than our estimate, check your neighbours' bands before you do anything: a challenge can put your band up as well as down.`,
    inputs: `<fieldset><legend>Your home</legend>
      <div class="form-row">${sel('region', 'Where you live', Object.entries(R).map(([k, r]) => [k, r.name, k === 'nw']))}${field('value', 'What it would sell for today', 250000, '£', { step: 5000, hint: 'A recent valuation, or what similar homes nearby have sold for' })}</div>
      <div class="form-row">${sel('band', 'Your band now', bandOpts, 'On your council tax bill, or look it up on gov.uk (Scottish Assessors in Scotland)')}</div></fieldset>
    <fieldset><legend>Has it changed since then?</legend>
      <label class="check"><input type="checkbox" id="ext"> It's been extended or much improved since ${'1991'} (2003 in Wales)</label>
      <p class="hint" style="margin-top:6px">Bands go on the home as it was on the valuation date. Extensions don't change your band until the home is sold, so today's price may overstate it.</p></fieldset>`,
    result: `${head()}<div class="cost-split num"><div><div class="label">Estimated value on the valuation date</div><div class="val" data-out="past">–</div></div><div><div class="label">Likely band</div><div class="val" data-out="likely">–</div></div></div>
      <table class="period-table num"><thead><tr><th scope="col">Band</th><th scope="col">Value on the valuation date</th></tr></thead><tbody data-out="table"></tbody></table><p class="result-note" data-out="note"></p>`,
    changes: `<ul>
      <li><strong>A challenge can put your band up.</strong> The Valuation Office (or the Assessor in Scotland) looks at your home and can move it up a band, and sometimes your neighbours' homes too. Only go ahead if you're confident.</li>
      <li><strong>Compare with your neighbours.</strong> The best evidence is identical homes on your street in a lower band. You can look up any address on gov.uk in England and Wales, or on the Scottish Assessors' site.</li>
      <li><strong>Our estimate is rough, and it isn't evidence.</strong> It uses average price changes for your region since the valuation date, and prices in your street may have moved differently, so treat anything near a band edge as too close to call. The Valuation Office won't accept house price index estimates as strong evidence: it wants similar homes nearby in a lower band, or sale prices from around the valuation date. Our <a href="../../guides/wrong-council-tax-band/">guide to challenging your band</a> explains what works.</li>
      <li><strong>Wales.</strong> A revaluation was due on 1 April 2028, but in November 2026 the Welsh Government asked the Senedd to delay it to 1 April 2032. Until then, Welsh bands use 2003 values.</li>
      <li><strong>Northern Ireland</strong> uses domestic rates, not council tax, so it isn't covered here.</li></ul>`,
    method: `<p>We take your home's value today and multiply it by the average house price in your region on the valuation date, divided by the average now. That's the change in prices since then, from the Nationwide House Price Index regional series (all properties). For the valuation date of 1 April we average the first two quarters of that year (1991, or 2003 for Wales). The latest prices are for ${E.CT_NOW}.</p>
      <p>We then find the band for that value from the Local Government Finance Act 1992: England's bands A to H, Wales's bands A to I (from 2003 values) and Scotland's bands A to H. Because the regional average won't match every street, we also show the bands you'd get 15% either side of our estimate.</p>`,
    sources: ext('https://www.legislation.gov.uk/ukpga/1992/14/section/5', 'legislation.gov.uk: Local Government Finance Act 1992, section 5 (bands in England and Wales)') + ext('https://www.legislation.gov.uk/ukpga/1992/14/section/74', 'legislation.gov.uk: Local Government Finance Act 1992, section 74 (bands in Scotland)') + ext('https://www.nationwide.co.uk/media/hpi/resources/f/uk-and-regional-quarterly-data-all-properties-series', 'Nationwide House Price Index: UK and regional quarterly data, all properties') + ext('https://www.gov.uk/council-tax-bands', 'gov.uk: check or challenge your council tax band (England and Wales)') + ext('https://www.saa.gov.uk/', 'Scottish Assessors: council tax bands in Scotland') + ext('https://www.gov.wales/written-statement-laying-council-tax-revaluation-year-amendment-wales-order-2026', 'Welsh Government: revaluation date to move from 2028 to 2032'),
    faq: [
      ['How do I challenge my council tax band?', "In England and Wales, use the gov.uk service to look up your band and start a challenge with the Valuation Office Agency. In Scotland, contact your local Assessor. You'll need evidence, usually similar homes nearby in a lower band. Keep paying your current bill while it's looked at."],
      ['Can my council tax band go up if I challenge it?', "Yes. The Valuation Office or Assessor reviews your home and can decide it's in too low a band. That's why it's worth comparing with identical homes nearby before you start."],
      ['How much could I get back?', "If your band is lowered, you're usually refunded the overpayment, often back to when you moved in. The difference between two neighbouring bands can be a few hundred pounds a year."],
      ['Why is my band based on 1991?', "Council tax started in 1993, and homes in England and Scotland were valued as at 1 April 1991. They've never been revalued since. Wales revalued in 2005, using values from 1 April 2003."]
    ],
    related: ['budget-planner', 'moving-house']
  });
})(),
// ---------- Maternity pay and baby costs ----------
(() => {
  const M = E.MATERNITY;
  const r = E.maternityPay({ salary: 32000, pensionPct: 5, leaveWeeks: 39 });
  const cbMonth = M.childBenefit * 52 / 12;
  return calcPage({
    calc: byId['baby-costs'], crumb: 'Maternity pay and baby costs', script: 'calcs/baby.js', areaBar: false, ofgem: false, explain: false,
    meta: `<span>Tax year ${E.TAX.year}</span><span>From gov.uk rates</span>`,
    photo: 'thumb-baby-costs', photoAlt: 'Parents on the sofa with their newborn, a bottle, nappies and a notebook on the table',
    title: 'Maternity pay and baby costs calculator UK 2026/27: what will we live on?',
    description: 'See your take-home pay month by month on maternity leave, with Statutory Maternity Pay, your employer\u2019s scheme and Child Benefit, against what your baby costs.',
    h1: 'What will we live on during maternity leave?',
    answer: `<strong>On Statutory Maternity Pay alone, most people's income drops sharply after the first 6 weeks.</strong> You get 90% of your average weekly pay for 6 weeks, then ${gbp(M.flat)} a week (or 90% if that's less) for 33 weeks, and nothing if you take the full year. On a ${gbp(32000)} salary that's about ${gbp(r.phases[0].netMonth)} a month after tax for the first 6 weeks, then about ${gbp(r.phases[1].netMonth)} a month, against ${gbp(r.normalNetMonth)} normally. Child Benefit adds about ${gbp(cbMonth)} a month for a first child. Put in your own pay, your employer's scheme and what your baby will cost.`,
    inputs: `<fieldset><legend>Your pay</legend>
      <div class="form-row">${field('sal', 'Your salary before tax', 32000, '£ a year', { step: 500 })}${field('pen', 'Pension you pay in', 5, '% of pay', { step: 0.5 })}</div>
      <label class="check"><input type="checkbox" id="scot"> I live in Scotland</label></fieldset>
    <fieldset><legend>Your leave</legend>
      <div class="form-row">${sel('leave', 'How long you plan to take', [['26', '6 months (26 weeks)'], ['39', '9 months (39 weeks)', 1], ['52', 'A year (52 weeks)']])}</div>
      <p class="hint" style="margin-top:0">Many employers pay more than the legal minimum. Your contract or staff handbook will say. Leave these at 0 if yours doesn't.</p>
      <div class="form-row">${field('full', 'Weeks at full pay from your employer', 0, 'weeks', { step: 1 })}${field('half', 'Then weeks at half pay', 0, 'weeks', { step: 1 })}</div>
      <label class="check"><input type="checkbox" id="plus"> Half pay is paid on top of Statutory Maternity Pay</label></fieldset>
    <fieldset><legend>The rest of the household</legend>
      <div class="form-row">${field('partner', "Your partner's take-home pay", 0, '£ a month', { step: 50, hint: 'Leave at 0 if you\u2019re on your own' })}${field('bills', 'Your usual bills and spending', 0, '£ a month', { step: 50, hint: 'Our budget planner can work this out' })}</div>
      <div class="form-row">${field('baby', 'Extra your baby costs', 0, '£ a month', { step: 10, hint: 'Nappies, formula, clothes, and so on. It varies a lot, so put in your own estimate' })}${field('kids', 'Children you already have', 0, '', { step: 1 })}</div>
      <label class="check"><input type="checkbox" id="hicbc"> One of us has income over ${gbp(M.hicbcFrom)}</label></fieldset>`,
    result: `${head(`Tax year ${E.TAX.year}`)}<div class="cost-split num"><div><div class="label">Your pay drops by, over the leave</div><div class="val" data-out="drop">–</div></div><div><div class="label">Lowest month for the household</div><div class="val" data-out="low">–</div></div></div>
      <table class="period-table num"><thead><tr><th scope="col">Weeks</th><th scope="col">Your take-home a month</th><th scope="col">Household left a month</th></tr></thead><tbody data-out="table"></tbody></table><p class="result-note" data-out="note"></p>`,
    changes: `<ul>
      <li><strong>Who gets Statutory Maternity Pay.</strong> You need to have worked for your employer for 26 weeks by the 15th week before the baby is due, and earn at least the lower earnings limit on average. If you don't qualify, you may get Maternity Allowance from the Jobcentre instead, which this calculator doesn't work out.</li>
      <li><strong>Your pension keeps going.</strong> Your employer must keep paying in as if you were on full pay while you're paid. You pay in only on what you actually get.</li>
      <li><strong>Holiday builds up while you're off.</strong> Many people use it to stretch their pay at the end of leave, or to go back on fewer days.</li>
      <li><strong>Shared Parental Leave</strong> lets you split up to 50 weeks of leave and 37 weeks of pay with your partner. It's paid at the same ${gbp(M.flat)} a week (or 90% if less).</li>
      <li><strong>Child Benefit and higher earners.</strong> If either of you has adjusted net income over ${gbp(M.hicbcFrom)}, you start paying Child Benefit back, and all of it by ${gbp(M.hicbcTo)}. It's still worth claiming, because it protects your State Pension record.</li></ul>`,
    method: `<p>Your average weekly pay is your salary divided by 52. Statutory Maternity Pay is 90% of that for the first 6 weeks, then ${gbp(M.flat)} a week or 90% (whichever is lower) for the next 33 weeks, at the ${E.TAX.year} rate. If you put in an employer scheme, each week you get whichever is higher, your employer's pay or Statutory Maternity Pay; tick the box if your half pay is paid on top of it (we cap that at your full pay). Weeks after 39 are unpaid.</p>
      <p>Maternity pay is taxed like wages, so we work out take-home pay with the same Income Tax, National Insurance and pension sums as our <a href="../take-home-pay-calculator/">take-home pay calculator</a>, as if you were paid that amount all year. Your real payslips can differ a little in the month your pay changes. Child Benefit is ${gbp(M.childBenefit)} a week for the eldest child and ${gbp(M.childBenefitExtra)} for each other child, turned into a monthly figure (times 52, divided by 12).</p>`,
    sources: ext('https://www.gov.uk/maternity-pay-leave/pay', 'gov.uk: Statutory Maternity Pay, what you get') + ext('https://www.gov.uk/maternity-pay-leave/eligibility', 'gov.uk: Statutory Maternity Pay eligibility') + ext('https://www.gov.uk/maternity-allowance', 'gov.uk: Maternity Allowance') + ext('https://www.gov.uk/child-benefit/what-youll-get', 'gov.uk: Child Benefit rates') + ext('https://www.gov.uk/child-benefit-tax-charge', 'gov.uk: High Income Child Benefit Charge') + ext('https://www.gov.uk/shared-parental-leave-and-pay', 'gov.uk: Shared Parental Leave and Pay') + TAX_SOURCES,
    faq: [
      ['How much is maternity pay in 2026?', `Statutory Maternity Pay is 90% of your average weekly earnings for the first 6 weeks, then ${gbp(M.flat)} a week or 90% of your earnings (whichever is lower) for 33 weeks. It's taxed like your wages. Many employers pay more, so check your contract.`],
      ['Is maternity pay taxed?', 'Yes. Statutory Maternity Pay and any employer maternity pay are paid through payroll, with Income Tax and National Insurance taken off like your normal pay. Because your pay is lower, you often pay much less tax, and some people get a tax refund.'],
      ['When should I claim Child Benefit?', "As soon as you've registered the birth. It can only be backdated 3 months. Claim even if you or your partner earn over £60,000, because it gives the parent at home National Insurance credits towards their State Pension."],
      ['What about nursery when I go back?', 'Our nursery costs calculator works out the bill after the free hours and Tax-Free Childcare, and what is left of your pay.']
    ],
    related: ['nursery', 'budget-planner']
  });
})(),
// ---------- Redundancy pay ----------
(() => {
  const R = E.REDUNDANCY;
  const r = E.redundancyPay({ age: 45, years: 10, weeklyPay: 650 });
  return calcPage({
    calc: byId['redundancy-pay'], crumb: 'Redundancy pay calculator', script: 'calcs/redundancy.js', areaBar: false, ofgem: false, explain: false,
    meta: `<span>From ${R.capFrom}</span><span>From gov.uk rules</span>`,
    photo: 'thumb-redundancy-pay', photoAlt: 'A man at his dining table reading a letter, with a laptop and his glasses beside him',
    title: 'Redundancy pay calculator UK 2026: statutory pay, notice and tax',
    description: `Work out your statutory redundancy pay from your age, years of service and weekly pay, with the ${'£'}${R.weekCap} weekly cap, your notice period and how much is tax-free.`,
    h1: 'How much redundancy pay will I get?',
    answer: `<strong>If you've worked for your employer for at least 2 years, you're due at least statutory redundancy pay: up to 1.5 weeks' pay for each full year you've worked.</strong> Weekly pay is capped at £${R.weekCap}, and only your last 20 years count, so the most anyone gets by law is ${gbp(R.weekCap * 30)}. For example, someone aged 45 with 10 years' service on ${gbp(650)} a week gets ${r.weeks} weeks' pay, ${gbp(r.statutory)}. Many employers pay more. The first ${gbp(R.taxFree)} is tax-free.`,
    inputs: `<fieldset><legend>You and your job</legend>
      <div class="form-row">${field('age', 'Your age when the job ends', 45, 'years', { step: 1 })}${field('years', 'Full years with this employer', 10, 'years', { step: 1 })}</div>
      <div class="form-row">${field('pay', 'Your weekly pay before tax', 650, '£ a week', { step: 10, hint: 'Your average over the last 12 weeks. A yearly salary divided by 52' })}${field('extra', 'Extra your employer is offering', 0, '£', { step: 100, hint: 'On top of statutory pay, if they\u2019ve said. Leave at 0 if not' })}</div></fieldset>`,
    result: `${head(`From ${R.capFrom}`)}<div class="cost-split num"><div><div class="label">Statutory redundancy pay</div><div class="val" data-out="stat">–</div></div><div><div class="label">Weeks' pay</div><div class="val" data-out="weeks">–</div></div></div>
      <table class="period-table num"><thead><tr><th scope="col"><span class="sr-only">Item</span></th><th scope="col">Amount</th></tr></thead><tbody data-out="table"></tbody></table><p class="result-note" data-out="note"></p>`,
    changes: `<ul>
      <li><strong>You need 2 full years with your employer.</strong> Under that, there's no statutory redundancy pay, though you still get notice.</li>
      <li><strong>Notice pay is separate.</strong> You should be paid through your notice period, or paid in lieu of it, on top of redundancy pay. By law that's at least a week for each full year from 2 to 12 years, and 12 weeks after that. Notice pay is taxed like wages.</li>
      <li><strong>Holiday you haven't taken</strong> must be paid too, and is taxed like wages.</li>
      <li><strong>Check your contract.</strong> Many employers pay enhanced redundancy, for example a month's pay per year, or use your full pay without the cap.</li>
      <li><strong>Northern Ireland</strong> has its own weekly cap, so the figures here are for England, Scotland and Wales.</li></ul>`,
    method: `<p>We count back from when your job ends, up to ${R.maxYears} full years. For each year you get half a week's pay if you were under 22 during it, a week's pay if you were 22 to 40, and one and a half weeks' pay if you were 41 or over. Weekly pay is capped at £${R.weekCap} for redundancies on or after ${R.capFrom}. Statutory notice is a week if you've worked there under 2 years, then a week for each full year up to 12.</p>
      <p>Redundancy pay, statutory and enhanced, is tax-free up to ${gbp(R.taxFree)} in total. Anything over that is taxed at your usual rate but has no National Insurance. Notice pay and holiday pay are taxed like normal wages.</p>`,
    sources: ext('https://www.gov.uk/redundancy-your-rights/redundancy-pay', 'gov.uk: redundancy pay, rates and the weekly cap') + ext('https://www.gov.uk/redundancy-your-rights/notice-periods', 'gov.uk: redundancy notice periods and notice pay') + ext('https://www.gov.uk/calculate-your-redundancy-pay', 'gov.uk: calculate your statutory redundancy pay') + ext('https://www.gov.uk/hmrc-internal-manuals/employment-income-manual/eim13005', 'HMRC Employment Income Manual: termination payments and the £30,000 threshold') + ext('https://www.acas.org.uk/your-rights-during-redundancy', 'Acas: your rights during redundancy'),
    faq: [
      ['Is redundancy pay taxed?', `The first ${gbp(R.taxFree)} of redundancy pay is tax-free, including any enhanced amount from your employer. Notice pay, holiday pay and any bonus are taxed like wages.`],
      ['What is the maximum statutory redundancy pay?', `${gbp(R.weekCap * 30)} for redundancies on or after ${R.capFrom}: 20 years at one and a half weeks' pay, with weekly pay capped at £${R.weekCap}.`],
      ['Can I pay my redundancy into my pension?', "Often, yes. Some employers let you sacrifice some of it into your pension, which can save tax if your payment is over the tax-free limit. Ask your employer before your last payslip is run."],
      ['What should I do first?', `Check your figures, then look at what you'll live on. Our <a href="../budget-planner/">budget planner</a> shows how long your money will last. Free, impartial advice is available from Acas and Citizens Advice.`]
    ],
    related: ['budget-planner', 'take-home-pay']
  });
})(),
// ---------- Premium Bonds ----------
(() => {
  const P = E.PREMIUM_BONDS;
  const small = E.premiumBonds({ amount: 1000 }), big = E.premiumBonds({ amount: 50000 });
  const pct = (x) => (Math.round(x * 1000) / 10).toLocaleString('en-GB') + '%';
  return calcPage({
    calc: byId['premium-bonds'], crumb: 'Premium Bonds calculator', script: 'calcs/premium-bonds.js', photo: 'thumb-premium-bonds', photoAlt: 'A woman at her dining table checking her savings on a laptop, with a money jar and coins beside her', areaBar: false, ofgem: false, explain: false,
    meta: `<span>Prize rate ${pct(P.rate)}</span><span>From NS&amp;I</span>`,
    title: 'Premium Bonds calculator: what would I really win?',
    description: `See what you'd typically win from Premium Bonds in a year, not just the average, and compare it with a savings account after tax. Uses NS&I's ${pct(P.rate)} prize fund rate and the real prize mix.`,
    h1: 'What would I really win from Premium Bonds?',
    answer: `<strong>Most people win less than the ${pct(P.rate)} prize fund rate, because a few big prizes pull the average up.</strong> With ${gbp(1000)} in Premium Bonds for a year, ${Math.round(small.pNothing * 100)}% of people win nothing at all. With the maximum ${gbp(50000)}, a typical year brings about ${gbp(big.median)}, which is ${pct(big.median / 50000)}, against the ${gbp(big.mean)} average. Prizes are tax-free, so they can still beat a savings account if you pay tax on your interest.`,
    inputs: `<fieldset><legend>Your Premium Bonds</legend>
      <div class="form-row">${field('amt', 'How much you have in them', 10000, '£', { step: 100, hint: `From £25 up to ${gbp(P.max)}` })}${sel('months', 'For how long', [['12', 'A year', 1], ['24', '2 years'], ['60', '5 years']])}</div></fieldset>
    <fieldset><legend>Compare with a savings account</legend>
      <div class="form-row">${field('rate', 'Savings rate', P.savingsDefault, '% a year', { step: 0.05, hint: `We've started with ${P.savingsName}, an easy access account from NS&I. Use the best rate you can get` })}${sel('tax', 'Tax on savings interest', [['0', "I won't pay any (it's within my allowance, or in an ISA)", 1], ['20', '20% (basic rate)'], ['40', '40% (higher rate)'], ['45', '45% (additional rate)']], 'Our tax on savings calculator can tell you')}</div></fieldset>`,
    result: `${head()}<div class="cost-split num"><div><div class="label">A typical win</div><div class="val" data-out="median">–</div></div><div><div class="label">Savings account, after tax</div><div class="val" data-out="save">–</div></div></div>
      <table class="period-table num"><thead><tr><th scope="col"><span class="sr-only">Outcome</span></th><th scope="col">Winnings</th></tr></thead><tbody data-out="table"></tbody></table><p class="result-note" data-out="note"></p>`,
    changes: `<ul>
      <li><strong>Luck matters more with less in.</strong> The smaller your holding, the more likely you are to win nothing, and the further a typical year sits below the average.</li>
      <li><strong>Prizes are tax-free.</strong> That makes Premium Bonds more competitive for higher and additional rate taxpayers whose savings interest is over their Personal Savings Allowance.</li>
      <li><strong>New Bonds wait a month.</strong> A Bond only enters the draw after it's been held for a full calendar month.</li>
      <li><strong>Rates change.</strong> NS&amp;I can change the prize fund rate and odds at any time, and savings rates move too.</li>
      <li><strong>Your money is safe.</strong> Premium Bonds are backed by HM Treasury, so the full amount is protected, unlike the £120,000 limit on bank savings under the FSCS.</li></ul>`,
    method: `<p>The odds of a £1 Bond winning in any month are ${P.odds.toLocaleString('en-GB')} to 1, from NS&amp;I. We simulate 20,000 people each holding your amount for the time you choose: the number of prizes each wins follows the odds, and each prize is picked at random in line with the real mix of prizes in the ${P.draw} draw (two £1 million jackpots, down to over 1.7 million £25 prizes). The typical win is the middle result: half of people win more and half less. We also show the luckiest and unluckiest 10%. The average is the prize fund rate, ${pct(P.rate)} a year.</p>
      <p>For the savings account, we take your rate for the same time, with interest added once a year, and take off tax at the rate you pick.</p>`,
    sources: ext('https://www.nsandi.com/products/premium-bonds', 'NS&amp;I: Premium Bonds, prize fund rate, odds and limits') + ext('https://www.nsandi.com/get-to-know-us/monthly-prize-allocation', 'NS&amp;I: how prizes are shared out, December 2026 draw') + ext('https://www.nsandi.com/products/direct-saver', 'NS&amp;I: Direct Saver rate') + ext('https://www.gov.uk/apply-tax-free-interest-on-savings', 'gov.uk: tax on savings interest and the Personal Savings Allowance'),
    faq: [
      ['Are Premium Bonds worth it?', "If you pay tax on your savings interest, they can be. If you don't, a good savings account or cash ISA usually pays more than a typical Premium Bonds win, especially with smaller amounts. The trade-off is the small chance of a big prize."],
      ['What are the odds of winning on Premium Bonds?', `${P.odds.toLocaleString('en-GB')} to 1 for each £1 Bond in each monthly draw. With ${gbp(1000)} that's roughly one prize every ${Math.round(P.odds / 1000)} months on average.`],
      ['Are Premium Bonds prizes taxed?', 'No. Prizes are free of UK Income Tax and Capital Gains Tax, and you don\u2019t need to declare them.'],
      ['How much can I put in Premium Bonds?', `From £25 up to ${gbp(P.max)}. You can cash them in whenever you like without a penalty.`]
    ],
    related: ['savings-tax', 'savings-growth']
  });
})(),
// ---------- Commute: cheapest rail ticket ----------
(() => {
  const EX = { days: 3, weeks: 44, dayReturn: 30, weekly: 120, monthly: 460, annual: 4800, flexi: 190, drive: 0 };
  const r = E.commuteCost(EX);
  return calcPage({
    calc: byId['commute'], crumb: 'Commute cost calculator', script: 'calcs/commute.js', areaBar: false, ofgem: false, explain: false,
    meta: '<span>Your own fares</span><span>Season, Flexi and day tickets</span>',
    photo: 'thumb-commute', photoAlt: 'A commuter waiting on a station platform with her ticket as the train pulls in',
    title: 'Season ticket or Flexi? UK train commute cost calculator',
    description: 'Compare an annual, monthly or weekly season ticket, a Flexi Season and day returns for the days you actually travel, and see your cheapest way to commute and what each day costs.',
    h1: 'Which train ticket is cheapest for my commute?',
    answer: `<strong>If you're in the office 3 days a week or fewer, a full season ticket is often no longer the cheapest option.</strong> A Flexi Season gives you any 8 days of travel in 28 days and costs at least 20% less than a monthly season, so it suits 2 days a week. At 3 days you'd need day returns for the extra days, and the sums get close. Put in your own fares, from National Rail or your train company, and how often you travel. With our example fares, the cheapest is ${r.best.name} at ${gbp(r.best.cost)} a year.`,
    inputs: `<fieldset><legend>How often you travel</legend>
      <div class="form-row">${field('days', 'Days a week in the office', EX.days, 'days', { step: 0.5 })}${field('weeks', 'Weeks a year you travel', EX.weeks, 'weeks', { step: 1, hint: 'Take off holidays and bank holidays. 44 to 46 is typical for full-time work' })}</div></fieldset>
    <fieldset><legend>Your fares</legend><p class="hint" style="margin-top:0">These are example prices. Look up yours on National Rail's season ticket calculator or your train company's site. Put 0 for any you can't get.</p>
      <div class="form-row">${field('day', 'Day return', EX.dayReturn, '£', { step: 0.1, hint: 'The ticket you\u2019d buy at peak time' })}${field('flexi', 'Flexi Season (8 days in 28)', EX.flexi, '£', { step: 1 })}</div>
      <div class="form-row">${field('weekly', '7-day season', EX.weekly, '£', { step: 1 })}${field('monthly', 'Monthly season', EX.monthly, '£', { step: 1 })}</div>
      <div class="form-row">${field('annual', 'Annual season', EX.annual, '£', { step: 10 })}${field('drive', 'Or driving, a return trip', EX.drive, '£', { step: 0.5, hint: 'Fuel and parking for the day. Our car cost per mile calculator can help' })}</div></fieldset>`,
    result: `${head()}<div class="cost-split num"><div><div class="label">Cheapest, a year</div><div class="val" data-out="best">–</div></div><div><div class="label">A day in the office</div><div class="val" data-out="perday">–</div></div></div>
      <table class="period-table num"><thead><tr><th scope="col">Ticket</th><th scope="col">A year</th><th scope="col">A day</th></tr></thead><tbody data-out="table"></tbody></table><p class="result-note" data-out="note"></p>`,
    changes: `<ul>
      <li><strong>Season tickets cover every day.</strong> If you sometimes go in more often, or travel at weekends on the same route, a season ticket covers that at no extra cost.</li>
      <li><strong>An annual season can be refunded.</strong> If you stop commuting, you can usually get money back for the unused part, less a fee. Check with your train company.</li>
      <li><strong>Season ticket loans.</strong> Many employers lend you the cost of an annual season interest-free, repaid from your salary. That spreads the cost without paying more.</li>
      <li><strong>Railcards don't work on season tickets</strong>, but they can cut day returns, and the Gold Card that comes with an annual season can save on other journeys.</li>
      <li><strong>In and around London</strong>, pay as you go with contactless has daily and weekly caps that may beat paper tickets.</li></ul>`,
    method: `<p>We work out a year's cost for each ticket from the days you travel. Day returns: the fare times days a week times weeks. Weekly seasons: one for each week you travel. Monthly seasons: one for each month you travel, up to 12. An annual season: its price. A Flexi Season covers 8 days in each 28, so we count one for every 4 weeks you travel; if you go in more than 2 days a week, we add day returns for the extra days. The cost a day is the yearly cost divided by the days you're in.</p>
      <p>We don't include fare rises during the year. Regulated rail fares in England usually change once a year, in March.</p>`,
    sources: ext('https://www.nationalrail.co.uk/tickets-railcards-and-offers/ticket-types/flexi-season-tickets/', 'National Rail: Flexi Season tickets, 8 days in 28, at least 20% off a monthly season') + ext('https://www.nationalrail.co.uk/tickets-railcards-and-offers/ticket-types/season-tickets/', 'National Rail: Season tickets') + ext('https://www.nationalrail.co.uk/tickets-railcards-and-offers/ticket-types/season-ticket-calculator/', 'National Rail: season ticket calculator (look up your fares)') + ext('https://www.transportfocus.org.uk/explainer-flexi-seasons/', 'Transport Focus: flexible season tickets explained'),
    faq: [
      ['Is a Flexi Season worth it?', 'Usually if you travel about 2 days a week. It gives you 8 days in any 28 and costs at least 20% less than a monthly season. At 3 or more days a week, a weekly or monthly season is often cheaper, so put your fares in to check.'],
      ['Is an annual season ticket cheaper than monthly?', 'An annual season usually costs about the same as 10 monthly ones, so it pays off if you travel all year. If you take a lot of holiday or might stop commuting, monthly can work out better.'],
      ['Can I use a railcard on a season ticket?', "No. Railcard discounts don't apply to season tickets, including Flexi Seasons, but they can cut the price of day returns for the extra days."],
      ['How much does my commute really cost me?', `Our <a href="../../money/is-a-new-job-worth-it/">new job calculator</a> puts commuting costs and time against your take-home pay, so you can see what you earn for every hour including travel.`]
    ],
    related: ['new-job', 'car-cost-per-mile']
  });
})(),
// ---------- Household Energy Payment ----------
(() => {
  const P = E.ENERGY_PAYMENT;
  return calcPage({
    calc: byId['energy-payment'], crumb: '£100 energy payment checker', script: 'calcs/energy-payment.js', areaBar: false, ofgem: false, explain: false,
    meta: '<span>England</span><span>From gov.uk</span>',
    photo: 'thumb-energy-payment', photoAlt: 'A woman in her kitchen checking her phone, with a smart meter display and a bill on the worktop',
    title: 'Will I get the £100 energy payment? Household Energy Payment checker 2027',
    description: 'Check whether you get the £100 Household Energy Payment from 4 January 2027, how it will be paid, and what to do if you miss out. Homes in council tax bands A to D in England.',
    h1: 'Will I get the £100 energy payment?',
    answer: `<strong>If your main home is in council tax band A, B, C or D in England on ${P.date}, you should get a one-off £100.</strong> Councils start paying from ${P.date}, usually straight into your bank account. If you pay council tax by Direct Debit it should arrive automatically. If not, your council will ask for your bank details, and if you don't send them by ${P.bankBy} it can go on your council tax bill as a credit instead. Answer four quick questions to check.`,
    inputs: `<fieldset><legend>Your home</legend>
      <div class="form-row">${sel('nation', 'Where you live', [['england', 'England', 1], ['wales', 'Wales'], ['scotland', 'Scotland'], ['ni', 'Northern Ireland']])}${sel('band', 'Your council tax band', ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((x) => [x, 'Band ' + x, x === 'C']), 'On your council tax bill, or look it up on gov.uk')}</div>
      <div class="form-row">${sel('home', 'Is it your main home?', [['main', 'Yes, I live there', 1], ['second', "No, it's a second home"], ['empty', "No, it's empty"]])}${sel('pay', 'How you pay council tax', [['dd', 'By Direct Debit', 1], ['other', 'Another way'], ['none', "I don't pay any (for example, all students)"]])}</div>
      <label class="check"><input type="checkbox" id="hmo"> I rent a room in a shared house and my landlord pays the council tax</label></fieldset>`,
    result: `${head('Household Energy Payment')}<div class="cost-split num"><div><div class="label">You get</div><div class="val" data-out="amount">–</div></div><div><div class="label">How</div><div class="val" data-out="how">–</div></div></div>
      <table class="period-table num"><thead><tr><th scope="col">Date</th><th scope="col">What happens</th></tr></thead><tbody data-out="table"></tbody></table><p class="result-note" data-out="note"></p>`,
    changes: `<ul>
      <li><strong>It's your band on ${P.date} that counts.</strong> Getting your band lowered after that date won't make you eligible, even if the change is backdated.</li>
      <li><strong>One payment per home.</strong> If you share the council tax bill, one of you gets it. Owning two homes in bands A to D still means one payment, for the one you live in.</li>
      <li><strong>Not paying council tax doesn't stop you.</strong> Homes where everyone is a student, or where council tax support brings the bill to zero, still qualify in bands A to D.</li>
      <li><strong>Missed out?</strong> Councils share a £100 million fund for people who struggle with energy bills but don't qualify, for example low-income or disabled households in bands E to H, and tenants whose landlord pays the council tax. Councils are publishing their rules by ${P.fundBy}.</li>
      <li><strong>Watch for scams.</strong> Only give your bank details through your council's own website or letter. If a text or call asks for them, contact your council directly instead.</li></ul>`,
    method: `<p>We follow the government's rules for the Household Energy Payment, published on 24 November 2026. A home qualifies if it's in council tax band A to D and is the household's main home on ${P.date}. Payments start that day. Councils pay automatically where they hold your Direct Debit details, write to everyone else for bank details, and can credit your council tax account if details haven't arrived by ${P.bankBy}. The scheme closes on ${P.closes}.</p>
      <p>Some cases need your council to decide, such as annexes, homes with a disabled band reduction or new homes not yet banded. If yours is one of these, ask your council.</p>`,
    sources: ext('https://www.gov.uk/government/publications/household-energy-payment-2027-factsheet-for-households/household-energy-payment-2027-factsheet-for-households', 'gov.uk: Household Energy Payment 2027, factsheet for households') + ext('https://www.gov.uk/government/news/100-household-energy-payment-factsheet', 'gov.uk: £100 Household Energy Payment factsheet and questions') + ext('https://www.gov.uk/council-tax-bands', 'gov.uk: check your council tax band'),
    faq: [
      ['When will I get the £100 energy payment?', `Councils start paying from ${P.date}, and most payments are expected by 31 March 2027. It shows on your bank statement as GOV ENERGY PAYMENT.`],
      ['Do I need to apply?', "No. If you pay council tax by Direct Debit, your council should pay you automatically. If not, it will write to ask for your bank details. If you don't send them, the £100 goes on your council tax account as a credit, which you can reclaim."],
      ['Is the £100 taxable, or does it affect benefits?', "No. It isn't taxable, you don't need to tell HMRC, and it doesn't count as income for income-related benefits."],
      ['What about Wales and Scotland?', "The payment is for England. The Welsh and Scottish governments have said they will provide something similar, with details in their own budgets. Northern Ireland isn't covered by this scheme."],
      ['I pay for heating oil. Do I get it?', "Yes, if your home is in bands A to D. The payment doesn't depend on how you heat your home."]
    ],
    related: ['council-tax-band', 'energy-direct-debit']
  });
})()
];
