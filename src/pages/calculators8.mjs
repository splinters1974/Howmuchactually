import { calcPage, field } from '../lib/layout.mjs';
import { byId } from '../data/calculators.mjs';
import { exTable } from '../lib/tables.mjs';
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
// Average monthly prices from Which?'s gym comparison (read 1 January 2027). The guide's table uses the same figures. CHECK each January.
export const GYM_PRICES = { puregym: 24.99, nuffield: 77 };
const SWIM_EX = 6; // an example, labelled as one
export const WHICH_GYMS = 'https://www.which.co.uk/reviews/gyms/article/best-and-worst-gyms-rated-azhqg5g2z1B6';
export const WHICH_GYM_SAVE = 'https://www.which.co.uk/news/article/how-to-save-money-on-a-gym-membership-azBLx1W3yjlh';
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
      <div class="form-row">${field(p + 'miles', 'Miles each way, if you drive', j.milesEachWay, 'miles', { step: 1 })}${field(p + 'travel', 'Tickets, parking and other travel', j.travelMonth, '£ a month', { step: 5, hint: 'Train or bus season ticket, parking, tolls' })}</div>
      <div class="form-row">${field(p + 'care', 'Childcare this job needs', 0, '£ a month', { step: 10, hint: 'Such as breakfast club or extra nursery hours, after any free hours or Tax-Free Childcare' })}</div></fieldset>`;

// ---------- Commuting examples ----------
// The salary before tax you'd need for `extra` more a year in take-home pay
const grossFor = (from, extra) => { let lo = from, hi = from + 200000; const net = (g) => E.takeHome({ gross: g, pensionPct: 5 }).net, want = net(from) + extra; for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (net(mid) < want) lo = mid; else hi = mid; } return hi; };
const MPH = 30; // our assumption for an average drive to work
const drive = (mins, from = 35000) => {
  const j = E.jobCosts({ gross: from, pensionPct: 5, hoursWeek: 37.5, officeDays: 5, milesEachWay: mins / 60 * MPH, minsEachWay: mins, pencePerMile: PPM });
  const hourly = j.th.net / j.workHours;
  return { ...j, miles: mins / 60 * MPH, fuelRise: grossFor(from, j.commute) - from, allRise: grossFor(from, j.commute + j.commuteHours * hourly) - from };
};
function jobTables() {
  const d = drive(40), now = { ...JOB_EX.now, pencePerMile: PPM };
  const far = { ...JOB_EX.offer, milesEachWay: 40 / 60 * MPH, minsEachWay: 40, pencePerMile: PPM };
  const offer = (label, o) => { const r = E.jobCompare(now, { ...far, ...o }), h = r.b.hours - r.a.hours; return [label, (r.net < 0 ? '−' : '') + gbp(Math.abs(r.net)), Math.round(h) + ' hours', (r.net < 0 ? '−' : '') + gbp2(Math.abs(r.net / h))]; };
  const per = (g, x) => gbp(Math.ceil(g / x) * x);
  return `<h2 id="40-minutes">Is driving 40 minutes to work worth it?</h2>
    <p>It costs more than most people expect. A 40-minute drive each way, five days a week, takes about ${Math.round(d.commuteHours)} hours a year, roughly ${Math.round(d.commuteHours / 7.5)} working days. If you average ${MPH}mph, that's ${d.miles} miles each way and about ${gbp(d.commute)} a year in fuel. From a £35,000 salary, you'd need a rise of around ${per(d.fuelRise, 100)} just to cover the fuel, and around ${per(d.allRise, 100)} for the travel time to pay as well as your working hours do.</p>
    ${exTable('What a daily drive to work costs, and the pay rise that covers it', ['Drive each way', 'Fuel a year', 'Time a year', 'Rise to cover fuel', 'Rise to cover fuel and time'], [20, 40, 60].map((m) => { const x = drive(m); return [`${m} minutes, ${x.miles} miles`, gbp(x.commute), Math.round(x.commuteHours) + ' hours', per(x.fuelRise, 100), per(x.allRise, 100)]; }))}
    <p>This compares the drive with working from home, at ${PPM}p a mile for fuel, with 5% going into a pension. Driving three days a week instead of five cuts the fuel and the time by two fifths.</p>
    <h2>Higher pay with a longer commute: five offers compared</h2>
    <p>You're on £35,000 and drive 20 minutes to work two days a week. Each offer is five days a week with a 40-minute drive, unless we say otherwise. The last column is what you gain for each extra hour the job takes out of your week, travel included.</p>
    ${exTable('Five job offers with a longer commute, after tax and travel', ['Offer', 'Better off a year', 'Extra time a year', 'Gain per extra hour'], [
      offer('£38,000', { gross: 38000 }), offer('£40,000', { gross: 40000 }), offer('£45,000', { gross: 45000 }),
      offer('£45,000, plus £150 a month childcare', { gross: 45000, careMonth: 150 }),
      offer('£45,000, by train at £250 a month', { gross: 45000, milesEachWay: 0, travelMonth: 250 })])}
    <p>To check your own journey, use our <a href="../../car/train-commute-cost-calculator/">train commute calculator</a> for tickets and our <a href="../../car/car-cost-per-mile/">car cost per mile calculator</a> for driving. If longer days mean more childcare, our <a href="../nursery-costs-calculator/">nursery costs calculator</a> works out what you'd pay after free hours. You can also see <a href="../take-home-pay-calculator/">what you'd take home from the new salary</a>.</p>
    <h2>Things a calculator can't price</h2>
    <p>Money and hours are only part of it. Before you decide, it's worth thinking about these too:</p>
    <ul><li>how the job itself compares: the work, the people, your manager and where it could lead</li>
    <li>how secure it is, including the notice period and any probation. You usually need two years in a job to qualify for statutory redundancy pay</li>
    <li>holiday, sick pay, flexible hours and whether you can work from home</li>
    <li>what a longer day would do to family time, sleep and exercise</li>
    <li>how reliable the journey is, and what happens when the train is cancelled or the motorway's shut.</li></ul>`;
}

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
    extra: `<h2 id="extras">Is it worth paying more for a pool and classes?</h2>
    <p>Only if you'd use them often enough. Take the extra you'd pay each month and divide it by what one swim or class costs on its own. For example, Which? puts the average price at ${gbp2(GYM_PRICES.puregym)} a month for PureGym and ${gbp(GYM_PRICES.nuffield)} for Nuffield Health, which has pools, saunas and classes. That's ${gbp(GYM_PRICES.nuffield - GYM_PRICES.puregym)} more a month. If a swim at your leisure centre cost ${gbp(SWIM_EX)}, you'd need to swim about ${Math.round((GYM_PRICES.nuffield - GYM_PRICES.puregym) / SWIM_EX)} times a month to make it pay.</p>
    <p>Check what the cheaper gym includes first, as some budget chains have free classes. Our guide has <a href="../../guides/gym-membership-cost-per-visit/#prices">prices for the big UK gym chains</a>.</p>
    <h2 id="downgrade">When should I switch to a cheaper membership?</h2>
    <p>Give it two or three months, then look at what you've really used. Count how many times you went, and how many of those visits used something the cheaper membership or gym doesn't have.</p>
    <ul><li><strong>You go a lot, but only use the gym floor.</strong> You're paying for extras you don't use, so a cheaper gym would do the same job.</li>
    <li><strong>You use the pool or classes, but not often.</strong> If paying for those one at a time would cost less than the extra each month, switch down and pay as you go for them.</li>
    <li><strong>You hardly go at all.</strong> Work out your cost per visit above. If it's more than a day pass, a cheaper membership may not be the answer. Paying as you go might be.</li></ul>
    <p>Check your notice period before you switch. Most gyms want a month's notice, but Which? found some David Lloyd and Village contracts can ask for up to three.</p>`,
    changes: `<ul><li>New rules now protect you on subscriptions taken out on or after 1 January 2027. You get clearer information before you sign, regular reminders, 14 days to change your mind after a free or cheap trial ends or a contract renews for a year or more, and an easier way to leave. Memberships you took out before then aren't covered, even when they renew.</li><li>Many gyms offer cheaper off-peak memberships if you can go at quiet times, or let you freeze your membership for a fee instead of cancelling.</li><li>A joining fee makes a short membership much dearer per visit. If you only plan to go for a few months, a no-contract gym or paying as you go may cost less.</li><li>If the membership includes classes, a pool or sauna you'd otherwise pay for separately, set the price of one visit to what that would cost you.</li><li>Not using it? Check the minimum term and notice period in your contract before you stop paying. Cancelling the direct debit doesn't end the contract on its own.</li></ul>`,
    method: '<p>We add twelve months of the monthly fee to any joining fee to get the cost of the first year. We divide that by the visits you make in a year (your visits a month times 12) to get the cost per visit. Paying as you go costs your visits in a year times the price of one visit. The break-even point is the monthly cost, including a twelfth of the joining fee, divided by the price of one visit. The amount you\'re locked into is the monthly fee times the minimum term, plus any joining fee.</p>',
    sources: ext(WHICH_GYMS, 'Which?: average monthly price at each gym chain') + ext(WHICH_GYM_SAVE, 'Which?: notice periods and ways to save on a gym membership') + ext(SUBS_RULES, 'gov.uk: new rules to end subscription traps, brought forward to January 2027') + ext('https://assets.publishing.service.gov.uk/media/6b198c6032c9f5eec411ecb6/subscription-contracts-rules-guidance.pdf', 'gov.uk: guidance on the subscription contracts rules, for contracts from 1 January 2027') + ext('https://www.gov.uk/consumer-protection-rights', 'gov.uk: consumer protection rights'),
    faq: [['How often do I need to go to make a gym worth it?', "More often than the break-even point the calculator shows. It's the monthly fee divided by the price of a single visit. With a £30 membership and £8 day passes, that's about four times a month."], ['Can I cancel my gym membership?', "It depends on your contract. Many gyms have no minimum term and a month's notice; others lock you in for 12 months. Check your terms before you cancel the direct debit, because stopping the payment doesn't end the contract on its own."], ['What changed in January 2027?', "New rules under the Digital Markets, Competition and Consumers Act 2024 apply to subscriptions taken out on or after 1 January 2027. They cover clear information before you sign, regular reminders, a 14-day cooling-off period after a trial ends or a contract renews for a year or more, and an easier way to cancel. Older contracts aren't covered, even when they renew."], ['Does this work for other memberships?', "Yes. It works for anything you pay for monthly and use a set number of times, like a swimming pass, a climbing wall or a car club. Put in the monthly fee and what one go costs without it."]],
    related: ['subscription-audit', 'tv-broadband']
  });
})(),

(() => {
  const r = E.jobCompare({ ...JOB_EX.now, pencePerMile: PPM }, { ...JOB_EX.offer, pencePerMile: PPM });
  const extraGross = JOB_EX.offer.gross - JOB_EX.now.gross;
  return calcPage({
    calc: byId['new-job'], photo: 'thumb-job-offer', photoAlt: 'A woman at a desk at home thinking over a job offer on her laptop', crumb: 'New job: is it worth it?', script: 'calcs/new-job.js', areaBar: false, explain: false, ofgem: false,
    meta: `<span>Tax year ${E.TAX.year}</span><span>Your own figures</span>`,
    title: 'Is the new job worth it? Salary and commute comparison calculator UK',
    description: 'Compare your job now with a job offer: take-home pay after tax, National Insurance, pension and student loan, minus commuting costs, plus what you earn for every hour including travel.',
    h1: 'Is a new job, or a longer commute, worth it?',
    answer: `<strong>A new job is worth it financially if the extra take-home pay beats the extra cost and time of getting there.</strong> Tax and National Insurance take a share of any rise, and a longer commute costs money and time. In our example, a job paying ${gbp(extraGross)} more, with a 25-mile drive five days a week instead of 8 miles twice a week, leaves you about ${gbp(r.net)} a year better off after tax and fuel. Counting travel time, your pay per hour goes from ${gbp2(r.a.hourly)} to ${gbp2(r.b.hourly)}. Put in your own figures to see yours.`,
    inputs: `${jobFields('a-', JOB_EX.now, 'Your job now')}${jobFields('b-', JOB_EX.offer, 'The new job')}
    <fieldset><legend>About you</legend>
      <div class="form-row">${field('ppm', 'Cost of driving a mile', PPM, 'p', { step: 0.1, hint: `Fuel only, at ${T.fuel.petrol}p a litre and ${T.mpg.petrol} mpg. Our <a href="../../car/car-cost-per-mile/">car cost per mile calculator</a> adds servicing, tyres and lost value` })}${sel('loan', 'Student loan', [['', 'None', 1], ['plan1', 'Plan 1'], ['plan2', 'Plan 2'], ['plan4', 'Plan 4 (Scotland)'], ['plan5', 'Plan 5']])}</div>
      <label class="check"><input type="checkbox" id="scot"> I pay Scottish Income Tax</label>
      <label class="check"><input type="checkbox" id="sac"> My pension is paid by salary sacrifice in both jobs</label></fieldset>`,
    result: `${head()}<div class="cost-split num"><div><div class="label">Better off a year, after commuting</div><div class="val" data-out="year">–</div></div><div><div class="label">A month</div><div class="val" data-out="month">–</div></div></div>
      <p class="result-note" data-out="perhour"></p>
      <table class="period-table num"><thead><tr><th scope="col"><span class="sr-only">Item</span></th><th scope="col">Now</th><th scope="col">New job</th></tr></thead><tbody data-out="table"></tbody></table><p class="result-note" data-out="note"></p>`,
    extra: jobTables(),
    changes: `<ul><li>You can't get tax relief on the cost of getting to your normal workplace. HMRC calls it ordinary commuting, so the whole cost comes out of your take-home pay.</li><li>Your employer's pension payments aren't in your take-home pay, but they're part of what the job is worth. We show them separately.</li><li>Holiday, bonuses, flexible hours, sick pay and progression matter too, and don't show up here. A job with more holiday pays more for each hour you actually work.</li><li>Moving into the higher-rate band (over £50,270 outside Scotland) means you keep less of each extra pound. Our <a href="../pay-rise-take-home-calculator/">pay rise calculator</a> shows how much of a rise you keep.</li><li>If you'd drive more, insurance and servicing can go up too. For the full cost of each mile, use the car cost per mile calculator and put the figure in above.</li><li>This is a guide, not advice. It uses ${E.TAX.year} tax rates and assumes you work all year at both jobs.</li></ul>`,
    method: `<p>For each job we work out take-home pay for the ${E.TAX.year} tax year: salary less your pension contribution, Income Tax, National Insurance and any student loan, using the same sums as our pay rise calculator. We assume ${E.WORK_WEEKS} working weeks a year, which is 52 weeks less the 5.6 weeks' paid holiday most workers get. Commuting costs are days travelled in a year times two journeys times the miles and the cost per mile, plus twelve months of tickets, parking and other travel. Any childcare the job needs comes off as well. Pay per hour is take-home pay after commuting and childcare, divided by your working hours plus your travel time over those weeks. The gain per extra hour is how much better off you'd be, divided by the extra hours of work and travel. In the commuting examples, the 30mph average speed is our assumption.</p>`,
    sources: ext('https://www.gov.uk/income-tax-rates', 'gov.uk: Income Tax rates and Personal Allowances, 2026 to 2027') + ext('https://www.gov.uk/guidance/ordinary-commuting-and-private-travel-490-chapter-3', 'gov.uk: ordinary commuting and private travel, no tax relief for travel to your permanent workplace') + ext('https://www.gov.uk/government/publications/simplifying-holiday-entitlement-and-holiday-pay-calculations/holiday-pay-and-entitlement-reforms-from-1-january-2024', 'gov.uk: holiday entitlement, 5.6 weeks and 46.4 working weeks a year') + ext('https://www.gov.uk/workplace-pensions/what-you-your-employer-and-the-government-pay', 'gov.uk: workplace pensions, what you and your employer pay'),
    faq: [['Is driving 40 minutes to work worth it?', `It can be, if the job pays enough more. Five days a week, a 40-minute drive each way takes about ${Math.round(drive(40).commuteHours)} hours a year and about ${gbp(drive(40).commute)} in fuel, if you average 30mph. From £35,000 you'd need a rise of about ${gbp(Math.ceil(drive(40).fuelRise / 100) * 100)} before tax to cover the fuel alone.`], ['How do I compare two job offers?', "Look at take-home pay, not salary. Then take off what it costs to get there, and add what the employer puts into your pension. Finally, think about the hours: a job with a long commute pays less for each hour you spend on it."], ['Can I claim tax relief on my commute?', "No. Travel between home and your normal workplace counts as ordinary commuting, and there's no tax relief on it. You can claim for business travel to other places, but not for the daily journey."], ['How much is my commute costing me?', "Put the same salary in both columns and change only the travel. The difference is what the commute costs you each year, in money and in hours."], ['Should I count my employer\'s pension?', "Yes, but separately. It's money you won't see until you retire, so we keep it out of the take-home figure. If one employer pays much more into your pension, it can make up for a lower salary."]],
    related: ['commute', 'car-cost-per-mile', 'pay-rise']
  });
})()
];
