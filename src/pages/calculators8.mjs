import { calcPage, field } from '../lib/layout.mjs';
import { byId } from '../data/calculators.mjs';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const E = req('../../assets/js/engine.js');
const T = req('../../assets/js/tariffs.js');

const gbp = (n) => '£' + Math.round(n).toLocaleString('en-GB');
const gbp2 = (n) => '£' + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const ext = (href, text) => `<li><a href="${href}" rel="noopener">${text}</a></li>`;
const head = (tag = '') => `<span class="tag" data-out="rate-label">${tag}</span><p class="verdict" data-out="verdict">–</p>`;
const sel = (id, label, opts, hint = '') => `<div><label for="${id}">${label}</label><select id="${id}">${opts.map(([v, t, s]) => `<option value="${v}"${s ? ' selected' : ''}>${t}</option>`).join('')}</select>${hint ? `<p class="hint field-hint">${hint}</p>` : ''}</div>`;

const SUBS_RULES = 'https://www.gov.uk/government/news/pm-starts-roll-out-of-everyday-fixes-on-the-cost-of-living-ending-rip-off-discounts-and-subscription-traps';

// Fuel-only cost of driving a mile, from the owner's default pump price and mpg
export const PPM = Math.round(T.fuel.petrol * 4.54609 / T.mpg.petrol * 10) / 10;

// ---------- Gym membership ----------
export const GYM_EX = { monthly: 30, joinFee: 0, visitsMonth: 4, payg: 8, termMonths: 12 };

// ---------- New job ----------
export const JOB_EX = {
  now: { gross: 35000, pensionPct: 5, employerPct: 3, hoursWeek: 37.5, officeDays: 2, milesEachWay: 8, travelMonth: 0, minsEachWay: 20 },
  offer: { gross: 40000, pensionPct: 5, employerPct: 3, hoursWeek: 37.5, officeDays: 5, milesEachWay: 25, travelMonth: 0, minsEachWay: 45 }
};

const jobFields = (p, j, title) => `<fieldset><legend>${title}</legend>
      <div class="form-row">${field(p + 'sal', 'Salary a year', j.gross, '£', { step: 500, hint: 'Before tax' })}${field(p + 'hrs', 'Hours a week', j.hoursWeek, 'hrs', { step: 0.5 })}</div>
      <div class="form-row">${field(p + 'pen', 'Your pension', j.pensionPct, '%', { step: 0.5, hint: 'Of your salary' })}${field(p + 'emp', "Employer's pension", j.employerPct, '%', { step: 0.5, hint: 'What they put in on top' })}</div>
      <div class="form-row">${field(p + 'days', 'Days a week you travel in', j.officeDays, 'days', { step: 0.5, hint: 'Put 0 if you work from home' })}${field(p + 'mins', 'Travel time each way', j.minsEachWay, 'mins', { step: 5 })}</div>
      <div class="form-row">${field(p + 'miles', 'Miles each way, if you drive', j.milesEachWay, 'miles', { step: 1 })}${field(p + 'travel', 'Tickets, parking and other travel', j.travelMonth, '£ a month', { step: 5, hint: 'Train or bus season ticket, parking, tolls' })}</div></fieldset>`;

export const pages8 = [
(() => {
  const ex = E.membershipValue(GYM_EX);
  const twice = E.membershipValue({ ...GYM_EX, visitsMonth: 2 });
  return calcPage({
    calc: byId['gym-membership'], photo: 'thumb-gym', photoAlt: 'Dumbbells and weights machines in a bright gym', crumb: 'Gym membership', script: 'calcs/gym.js', areaBar: false, explain: false, ofgem: false,
    meta: '<span>Your own figures</span><span>New subscription rules from 1 January 2027</span>',
    title: 'Is my gym membership worth it? Cost per visit calculator UK',
    description: 'Work out what each gym visit really costs you, how often you need to go for a membership to beat paying as you go, and what a minimum term locks you into.',
    h1: 'Is my gym membership worth it?',
    answer: `<strong>Only if you go more often than the break-even point.</strong> Divide what a year of membership costs by the visits you actually make, and compare that with the price of a single visit. In our example, a ${gbp(GYM_EX.monthly)} a month membership used ${GYM_EX.visitsMonth} times a month costs ${gbp2(ex.perVisit)} a visit, against ${gbp2(GYM_EX.payg)} for a day pass. Drop to twice a month and each visit costs ${gbp2(twice.perVisit)}, so paying as you go would save ${gbp(-twice.saving)} a year. Put in your own figures to see yours.`,
    inputs: `<fieldset><legend>Your membership</legend>
      <p class="hint" style="margin-top:0">Our starting figures are an example only. Put in your own price from your gym's website or your bank statement.</p>
      <div class="form-row">${field('monthly', 'Monthly fee', GYM_EX.monthly, '£', { step: 0.5 })}${field('join', 'Joining fee', GYM_EX.joinFee, '£', { step: 1, hint: 'A one-off fee, counted in the first year' })}</div>
      <div class="form-row">${field('term', 'Minimum term', GYM_EX.termMonths, 'months', { step: 1, hint: 'Put 0 if you can cancel any month' })}</div></fieldset>
    <fieldset><legend>How you use it</legend>
      <div class="form-row">${field('visits', 'Visits a month', GYM_EX.visitsMonth, 'visits', { step: 0.5, hint: 'Count your actual visits over the last few months, not what you plan. Your gym app or entry history may show them' })}${field('payg', 'Price of one visit without membership', GYM_EX.payg, '£', { step: 0.5, hint: 'A day pass, single swim or class at your gym or the local leisure centre. Check their price list' })}</div></fieldset>`,
    result: `${head('Your figures')}<div class="cost-split num"><div><div class="label">Cost per visit</div><div class="val" data-out="per">–</div></div><div><div class="label">Visits a month to break even</div><div class="val" data-out="be">–</div></div></div>
      <table class="period-table num"><tbody data-out="table"></tbody></table><p class="result-note" data-out="note"></p>`,
    changes: `<ul><li>New rules for subscriptions are due to apply to contracts taken out from 1 January 2027, once Parliament approves them. They're meant to give you clearer information before you sign, reminders before a contract renews, a cooling-off period after a renewal and an easier way to cancel. How they apply when an older membership renews isn't settled yet.</li><li>Many gyms offer cheaper off-peak memberships if you can go at quiet times, or let you freeze your membership for a fee instead of cancelling.</li><li>A joining fee makes a short membership much dearer per visit. If you only plan to go for a few months, a no-contract gym or paying as you go may cost less.</li><li>If the membership includes classes, a pool or sauna you'd otherwise pay for separately, set the price of one visit to what that would cost you.</li><li>Not using it? Check the minimum term and notice period in your contract before you stop paying. Cancelling the direct debit doesn't end the contract on its own.</li></ul>`,
    method: '<p>We add twelve months of the monthly fee to any joining fee to get the cost of the first year. We divide that by the visits you make in a year (your visits a month times 12) to get the cost per visit. Paying as you go costs your visits in a year times the price of one visit. The break-even point is the monthly cost, including a twelfth of the joining fee, divided by the price of one visit. The amount you\'re locked into is the monthly fee times the minimum term, plus any joining fee.</p>',
    sources: ext(SUBS_RULES, 'gov.uk: new rules to end subscription traps, brought forward to January 2027') + ext('https://www.osborneclarke.com/insights/draft-regulations-set-out-uk-dmcca-subscription-contracts-regime-ahead-january-2027-launch', 'Osborne Clarke: draft regulations set the start date of 1 January 2027 for new subscription contracts') + ext('https://www.gov.uk/consumer-protection-rights', 'gov.uk: consumer protection rights'),
    faq: [['How often do I need to go to make a gym worth it?', "More often than the break-even point the calculator shows. It's the monthly fee divided by the price of a single visit. With a £30 membership and £8 day passes, that's about four times a month."], ['Can I cancel my gym membership?', "It depends on your contract. Many gyms have no minimum term and a month's notice; others lock you in for 12 months. Check your terms before you cancel the direct debit, because stopping the payment doesn't end the contract on its own."], ['What changes from January 2027?', "New rules under the Digital Markets, Competition and Consumers Act 2024 are due to apply to subscriptions taken out from 1 January 2027, subject to Parliament approving them. They cover clear information before you sign, reminders, a cooling-off period after renewals and an easier way to cancel."], ['Does this work for other memberships?', "Yes. It works for anything you pay for monthly and use a set number of times, like a swimming pass, a climbing wall or a car club. Put in the monthly fee and what one go costs without it."]],
    related: ['subscription-audit', 'tv-broadband']
  });
})(),

(() => {
  const r = E.jobCompare({ ...JOB_EX.now, pencePerMile: PPM }, { ...JOB_EX.offer, pencePerMile: PPM });
  const extraGross = JOB_EX.offer.gross - JOB_EX.now.gross;
  return calcPage({
    calc: byId['new-job'], photo: 'thumb-new-job', photoAlt: 'A family at a kitchen table working through figures with a calculator and laptop', crumb: 'New job: is it worth it?', script: 'calcs/new-job.js', areaBar: false, explain: false, ofgem: false,
    meta: `<span>Tax year ${E.TAX.year}</span><span>Your own figures</span>`,
    title: 'Is the new job worth it? Salary and commute comparison calculator UK',
    description: 'Compare your job now with a job offer: take-home pay after tax, National Insurance, pension and student loan, minus commuting costs, plus what you earn for every hour including travel.',
    h1: 'Is the new job worth it?',
    answer: `<strong>Not always as much as the salary suggests.</strong> Tax and National Insurance take a share of any rise, and a longer commute costs money and time. In our example, a job paying ${gbp(extraGross)} more, with a 25-mile drive five days a week instead of 8 miles twice a week, leaves you about ${gbp(r.net)} a year better off after tax and fuel. Counting travel time, your pay per hour goes from ${gbp2(r.a.hourly)} to ${gbp2(r.b.hourly)}. Put in your own figures to see yours.`,
    inputs: `${jobFields('a-', JOB_EX.now, 'Your job now')}${jobFields('b-', JOB_EX.offer, 'The new job')}
    <fieldset><legend>About you</legend>
      <div class="form-row">${field('ppm', 'Cost of driving a mile', PPM, 'p', { step: 0.1, hint: `Fuel only, at ${T.fuel.petrol}p a litre and ${T.mpg.petrol} mpg. Our <a href="../../car/car-cost-per-mile/">car cost per mile calculator</a> adds servicing, tyres and lost value` })}${sel('loan', 'Student loan', [['', 'None', 1], ['plan1', 'Plan 1'], ['plan2', 'Plan 2'], ['plan4', 'Plan 4 (Scotland)'], ['plan5', 'Plan 5']])}</div>
      <label class="check"><input type="checkbox" id="scot"> I pay Scottish Income Tax</label>
      <label class="check"><input type="checkbox" id="sac"> My pension is paid by salary sacrifice in both jobs</label></fieldset>`,
    result: `${head()}<div class="cost-split num"><div><div class="label">Better off a year, after commuting</div><div class="val" data-out="year">–</div></div><div><div class="label">A month</div><div class="val" data-out="month">–</div></div></div>
      <table class="period-table num"><thead><tr><th scope="col"><span class="sr-only">Item</span></th><th scope="col">Now</th><th scope="col">New job</th></tr></thead><tbody data-out="table"></tbody></table><p class="result-note" data-out="note"></p>`,
    changes: `<ul><li>You can't get tax relief on the cost of getting to your normal workplace. HMRC calls it ordinary commuting, so the whole cost comes out of your take-home pay.</li><li>Your employer's pension payments aren't in your take-home pay, but they're part of what the job is worth. We show them separately.</li><li>Holiday, bonuses, flexible hours, sick pay and progression matter too, and don't show up here. A job with more holiday pays more for each hour you actually work.</li><li>Moving into the higher-rate band (over £50,270 outside Scotland) means you keep less of each extra pound. Our <a href="../pay-rise-take-home-calculator/">pay rise calculator</a> shows how much of a rise you keep.</li><li>If you'd drive more, insurance and servicing can go up too. For the full cost of each mile, use the car cost per mile calculator and put the figure in above.</li><li>This is a guide, not advice. It uses ${E.TAX.year} tax rates and assumes you work all year at both jobs.</li></ul>`,
    method: `<p>For each job we work out take-home pay for the ${E.TAX.year} tax year: salary less your pension contribution, Income Tax, National Insurance and any student loan, using the same sums as our pay rise calculator. We assume ${E.WORK_WEEKS} working weeks a year, which is 52 weeks less the 5.6 weeks' paid holiday most workers get. Commuting costs are days travelled in a year times two journeys times the miles and the cost per mile, plus twelve months of tickets, parking and other travel. Pay per hour is take-home pay after commuting, divided by your working hours plus your travel time over those weeks.</p>`,
    sources: ext('https://www.gov.uk/income-tax-rates', 'gov.uk: Income Tax rates and Personal Allowances, 2026 to 2027') + ext('https://www.gov.uk/guidance/ordinary-commuting-and-private-travel-490-chapter-3', 'gov.uk: ordinary commuting and private travel, no tax relief for travel to your permanent workplace') + ext('https://www.gov.uk/government/publications/simplifying-holiday-entitlement-and-holiday-pay-calculations/holiday-pay-and-entitlement-reforms-from-1-january-2024', 'gov.uk: holiday entitlement, 5.6 weeks and 46.4 working weeks a year') + ext('https://www.gov.uk/workplace-pensions/what-you-your-employer-and-the-government-pay', 'gov.uk: workplace pensions, what you and your employer pay'),
    faq: [['How do I compare two job offers?', "Look at take-home pay, not salary. Then take off what it costs to get there, and add what the employer puts into your pension. Finally, think about the hours: a job with a long commute pays less for each hour you spend on it."], ['Can I claim tax relief on my commute?', "No. Travel between home and your normal workplace counts as ordinary commuting, and there's no tax relief on it. You can claim for business travel to other places, but not for the daily journey."], ['How much is my commute costing me?', "Put the same salary in both columns and change only the travel. The difference is what the commute costs you each year, in money and in hours."], ['Should I count my employer\'s pension?', "Yes, but separately. It's money you won't see until you retire, so we keep it out of the take-home figure. If one employer pays much more into your pension, it can make up for a lower salary."]],
    related: ['pay-rise', 'car-cost-per-mile']
  });
})()
];
