import { calcPage, field } from '../lib/layout.mjs';
import { byId } from '../data/calculators.mjs';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const E = req('../../assets/js/engine.js');

const gbp = (n) => '£' + Math.round(n).toLocaleString('en-GB');
const ext = (href, text) => `<li><a href="${href}" rel="noopener">${text}</a></li>`;
const head = (tag = '') => `<span class="tag" data-out="rate-label">${tag}</span><p class="verdict" data-out="verdict">–</p>`;
const sel = (id, label, opts, hint = '') => `<div><label for="${id}">${label}</label><select id="${id}">${opts.map(([v, t, s]) => `<option value="${v}"${s ? ' selected' : ''}>${t}</option>`).join('')}</select>${hint ? `<p class="hint field-hint">${hint}</p>` : ''}</div>`;
const C = E.CHILDCARE;

// ---------- Nursery costs (England) ----------
export const NURSERY_EX = { age: 'toddler', daysWeek: 4, hoursDay: 10, dayRate: 75, weeks: 51, extrasWeek: 10, parents: [{ gross: 32000, pensionPct: 5 }, { gross: 45000, pensionPct: 5 }] };

export const pages11 = [
(() => {
  const r = E.nurseryCost(NURSERY_EX);
  const over = E.nurseryCost({ ...NURSERY_EX, parents: [NURSERY_EX.parents[0], { gross: 110000, pensionPct: 5 }] });
  return calcPage({
    calc: byId.nursery, crumb: 'Nursery costs', script: 'calcs/nursery.js', areaBar: false, explain: false, ofgem: false,
    meta: `<span>England, tax year ${E.TAX.year}</span><span>Your own figures</span>`,
    title: 'Nursery costs calculator UK: free hours, Tax-Free Childcare and your take-home pay',
    description: 'Work out what nursery really costs after the 30 free hours and Tax-Free Childcare, how much of your take-home pay is left, and what you lose if either parent earns over £100,000.',
    h1: 'What will nursery really cost us?',
    answer: `<strong>Usually far less than the nursery's price list, as long as you both work and neither of you earns over £100,000.</strong> In our example, a 2-year-old at nursery 4 days a week at £75 a day comes to ${gbp(r.fee + r.extras)} a year with meals and nappies. The ${C.workingHours.toLocaleString('en-GB')} free hours and Tax-Free Childcare bring that down to about ${gbp(r.net)}, or ${gbp(r.net / 12)} a month. If one parent earned ${gbp(110000)} (with a 5% pension), the family would lose both and pay about ${gbp(over.net)}.`,
    inputs: `<fieldset><legend>Your child and the nursery</legend>
      <div class="form-row">${sel('age', "Child's age", [['baby', 'Under 9 months'], ['toddler', '9 months to 2 years', 1], ['preschool', '3 or 4, not yet at school']])}${field('rate', 'Nursery price a day', NURSERY_EX.dayRate, '£', { step: 1 })}</div>
      <div class="form-row">${field('hours', 'Hours in a nursery day', NURSERY_EX.hoursDay, 'hrs', { step: 0.5, hint: 'A full day is usually 10 or 11 hours' })}${field('days', 'Days a week', NURSERY_EX.daysWeek, 'days', { step: 0.5 })}</div>
      <div class="form-row">${field('weeks', 'Weeks a year at nursery', NURSERY_EX.weeks, 'weeks', { step: 1, hint: 'Most nurseries charge for 51 weeks. Term time only is 38' })}${field('extras', 'Extra charges a week', NURSERY_EX.extrasWeek, '£', { step: 1, hint: 'Meals, nappies, trips. Free hours don\'t cover these' })}</div>
      <label class="check"><input type="checkbox" id="stretch" checked> The nursery spreads the free hours across the year</label>
      <label class="check"><input type="checkbox" id="disabled"> My child is disabled (higher Tax-Free Childcare limit)</label></fieldset>
    <fieldset><legend>You</legend>
      <div class="form-row">${field('a-sal', 'Your salary before tax', NURSERY_EX.parents[0].gross, '£ a year', { step: 500, hint: 'If you\'re going back to work, the salary you\'ll earn' })}${field('a-pen', 'Your pension contribution', NURSERY_EX.parents[0].pensionPct, '%', { step: 0.5 })}</div></fieldset>
    <fieldset><legend>Your partner</legend>
      <label class="check"><input type="checkbox" id="single"> I'm a single parent</label>
      <div class="form-row" data-partner>${field('b-sal', 'Their salary before tax', NURSERY_EX.parents[1].gross, '£ a year', { step: 500 })}${field('b-pen', 'Their pension contribution', NURSERY_EX.parents[1].pensionPct, '%', { step: 0.5 })}</div>
      <label class="check"><input type="checkbox" id="sac"> Our pensions are paid by salary sacrifice</label></fieldset>`,
    result: `${head()}<div class="cost-split num"><div><div class="label">Nursery costs you a year</div><div class="val" data-out="year">–</div></div><div><div class="label">A month</div><div class="val" data-out="month">–</div></div></div>
      <table class="period-table num"><thead><tr><th scope="col"><span class="sr-only">Item</span></th><th scope="col">A year</th></tr></thead><tbody data-out="table"></tbody></table><p class="result-note" data-out="note"></p>`,
    changes: `<ul>
      <li><strong>Both parents must earn enough.</strong> For the 30 hours and Tax-Free Childcare, each of you needs to expect to earn at least ${gbp(C.minEarnYear)} a year (16 hours a week at the National Living Wage if you're 21 or over). Parental leave counts as working.</li>
      <li><strong>The £100,000 cliff edge.</strong> If either of you has adjusted net income over £100,000, the family loses both the working-parent hours and Tax-Free Childcare. If your child is 3 or 4, you still get the 15 hours a week (570 a year) that every child that age gets. Paying more into a pension lowers adjusted net income and can bring you back under. Our <a href="../../guides/100k-tax-trap/">£100,000 tax trap guide</a> explains how.</li>
      <li><strong>How your nursery uses the hours matters.</strong> The ${C.workingHours.toLocaleString('en-GB')} hours are 30 a week for ${C.termWeeks} weeks. Many nurseries spread them over the whole year instead, which means fewer free hours each week but some in every month.</li>
      <li><strong>Universal Credit is different.</strong> It pays back up to 85% of childcare costs instead of Tax-Free Childcare. You can't have both, and this calculator doesn't cover it.</li>
      <li><strong>England only.</strong> Scotland, Wales and Northern Ireland have their own schemes. Tax-Free Childcare works across the UK.</li></ul>`,
    method: `<p>Our guide to <a href="../../guides/what-nursery-really-costs/">what nursery really costs</a> explains the free hours, Tax-Free Childcare and the extra charges to ask about, with a worked example.</p>
      <p>The yearly fee is the day rate times days a week times weeks a year. We value the free hours at your nursery's hourly price (the day rate divided by the hours in a day) and take them off. A child aged 9 months to 4 gets ${C.workingHours.toLocaleString('en-GB')} free hours a year if both parents (or a single parent) earn at least ${gbp(C.minEarnYear)} and neither has adjusted net income over ${gbp(C.aniLimit)}. Children aged 3 or 4 get ${C.universalHours} hours a year (15 hours a week for 38 weeks) whatever you earn, including families over the £100,000 limit. We never count more free hours than your child actually attends. Extra charges are added back, because free hours don't cover them.</p>
      <p>Tax-Free Childcare adds £2 for every £8 you pay, so it covers 20% of what you pay the nursery, up to ${gbp(C.tfcCap)} a year per child (${gbp(C.tfcCapDisabled)} if disabled). Take-home pay uses the same Income Tax, National Insurance and pension sums as our pay rise calculator for the ${E.TAX.year} tax year, without student loans. Adjusted net income is salary less pension contributions; other income, like savings interest or rent, would add to it.</p>
      <p>For one child. If you have two at nursery, run it once for each: the free hours and Tax-Free Childcare limits are per child.</p>`,
    sources: ext('https://www.gov.uk/free-childcare-if-working/check-youre-eligible', "gov.uk: Free Childcare for Working Parents, check if you're eligible (30 hours, 38 weeks, minimum earnings, £100,000 limit)") + ext('https://www.gov.uk/tax-free-childcare', 'gov.uk: Tax-Free Childcare, £2 for every £8, up to £2,000 a year per child') + ext('https://www.gov.uk/help-with-childcare-costs/free-childcare-and-education-for-3-to-4-year-olds', 'gov.uk: 15 hours free childcare for 3 and 4-year-olds') + ext('https://www.gov.uk/guidance/adjusted-net-income', 'gov.uk: adjusted net income') + ext('https://www.gov.uk/help-with-childcare-costs/universal-credit', 'gov.uk: Universal Credit childcare costs'),
    faq: [
      ['Are the 30 free hours really free?', "The hours themselves must be. Nurseries can charge for meals, nappies and activities, but government guidance says these can't be a condition of getting your free hours. Many also limit which sessions the free hours can be used for. Ask for the nursery's prices for a funded place and its list of chargeable extras."],
      ['Can I get the free hours and Tax-Free Childcare together?', "Yes. In England, working parents can use both: the free hours cut the bill, and Tax-Free Childcare pays 20% of what's left, up to £2,000 a year per child."],
      ['What happens if I earn over £100,000?', "If either parent's adjusted net income is expected to be over £100,000 for the tax year, the family loses the 30 hours for working parents and Tax-Free Childcare. Once your child is 3, you still get the universal 15 hours a week for 38 weeks, whatever you earn. Pension contributions reduce adjusted net income, so paying more into a pension can bring you back under the limit."],
      ['When do the free hours start?', "From the term after your child turns 9 months old, if you're eligible. You can apply from when your child is 23 weeks old, and you must reconfirm your details every 3 months."],
      ['Is it worth going back to work after paying for nursery?', "Look at what's left of your take-home pay after nursery, which this calculator shows. Even when it's small, the free hours grow as your child gets older and you keep building your pension and career."]
    ],
    related: ['baby-costs', 'new-job']
  });
})()
];
