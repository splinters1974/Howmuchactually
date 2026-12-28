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
})()
];
