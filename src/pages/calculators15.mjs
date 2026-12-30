import { calcPage, field } from '../lib/layout.mjs';
import { byId } from '../data/calculators.mjs';
import { createRequire } from 'node:module';
const E = createRequire(import.meta.url)('../../assets/js/engine.js');

const gbp = (n) => '£' + Math.round(n).toLocaleString('en-GB');
const near = (n) => gbp(Math.round(n / 100) * 100);
const ext = (href, text) => `<li><a href="${href}" rel="noopener">${text}</a></li>`;

export const pages15 = [
// ---------- Junior ISA ----------
(() => {
  const J = E.JUNIOR_ISA, ex = E.juniorIsa({ age: 0, monthly: 50 });
  return calcPage({
    calc: byId['junior-isa'], crumb: 'Junior ISA calculator', script: 'calcs/junior-isa.js', areaBar: false, ofgem: false, explain: false,
    meta: `<span>Reviewed 28 December 2026</span><span>Rules for ${J.year}</span><span>Examples, not advice</span>`,
    photo: 'photo-junior-isa-720', photoOnPhones: true, photoAlt: 'A mum and her young son putting a pound coin into a clay money pot at home',
    title: 'Junior ISA calculator: what could it be worth at 18? UK',
    description: 'See what regular payments into a Junior ISA could be worth when your child turns 18, in cash or investments, and how much to put in each month to reach a target.',
    h1: 'What could a Junior ISA be worth at 18?',
    answer: `<strong>Put in £50 a month from birth and it could be worth about ${near(ex.cash.pot)} at 18 in cash.</strong> You'd have paid in ${gbp(ex.paid)}. If it was invested instead, it could be anywhere from about ${near(ex.low.pot)} to ${near(ex.high.pot)}, using typical example growth rates, and it could be less. The money is locked away until your child is 18, and then it's theirs.`,
    inputs: `<fieldset><legend>Your child's savings</legend>
      <div class="form-row">${field('age', 'How old is your child?', 0, 'years', { step: 1, hint: 'Put 0 for a baby' })}${field('monthly', 'How much would go in each month?', 50, '£', { step: 5, hint: 'From everyone, including grandparents' })}</div>
      <div class="form-row">${field('start', 'Already saved for them', 0, '£', { step: 50, hint: 'Money you\'d put in now, or what\'s already in there' })}${field('target', 'What would you like them to have?', 10000, '£', { step: 500, hint: 'We\'ll show what it takes to get there' })}</div></fieldset>
    <details class="more-figures"><summary>Change the interest rate or charges</summary>
      <div class="form-row">${field('cash', 'Interest on a cash Junior ISA', J.cashRate, '% a year', { step: 0.05, hint: `We've started with ${J.cashName.replace('&', '&amp;')}'s rate in December 2026` })}${field('fee', 'Yearly charges on investments', J.feePct, '%', { step: 0.05, hint: 'Platform and fund charges added together' })}</div></details>`,
    result: `<span class="tag" data-out="rate-label">At 18</span><p class="verdict" data-out="verdict">–</p>
      <div class="cost-split lead-first num"><div><div class="label">Paid in by 18</div><div class="val" data-out="paid">–</div></div><div><div class="label">In cash, about</div><div class="val" data-out="cash">–</div></div><div><div class="label">Invested, middle example</div><div class="val" data-out="mid">–</div></div></div>
      <table class="period-table num"><caption class="sr-only">What it could be worth at 18</caption><thead><tr><th scope="col"><span class="sr-only">Type</span></th><th scope="col">At 18</th><th scope="col">In today's money</th></tr></thead><tbody data-out="table"></tbody></table>
      <div class="result-panel" style="margin-top:14px" data-out="need"></div><p class="result-note" data-out="note"></p>`,
    changes: `<ul>
      <li><strong>When you start.</strong> Early payments have the longest to grow. £50 a month from birth means ${gbp(ex.paid)} paid in, and £50 a month from age 10 means ${gbp(E.juniorIsa({ age: 10, monthly: 50 }).paid)}.</li>
      <li><strong>Cash or investments.</strong> Cash won't fall in value, but prices may rise faster than the interest. Investments can grow more over a long time, or lose money. The closer your child is to 18, the less time there is to recover from a fall.</li>
      <li><strong>The rate you get.</strong> Cash rates go up and down, so today's won't last for 18 years. Check yours every so often. You can move a Junior ISA to a better one.</li>
      <li><strong>Charges on investments.</strong> They come out every year, so even half a percent adds up.</li>
      <li><strong>Who's paying in.</strong> Anyone can, up to ${gbp(J.limit)} in total each tax year. Birthday money from grandparents counts towards that.</li></ul>`,
    method: `<p>We add up monthly payments from now until your child's 18th birthday, counting whole years, with growth added every month. For cash, we use one interest rate the whole way through. For investments, we use growth of ${J.growth.low}%, ${J.growth.mid}% and ${J.growth.high}% a year and take off your charges. Those are the low, middle and high rates that investment firms commonly use in their own examples. They aren't a forecast, and real results could be lower than the low one.</p>
      <p>For today's money, we assume prices rise by ${J.inflationPct}% a year, the Bank of England's target. To reach your target, we work out the monthly payment that gets there by 18, after counting anything already saved.</p>
      <p>There's no tax to take off, because interest and growth in a Junior ISA are tax-free. This is information, not advice.</p>`,
    sources: ext('https://www.gov.uk/junior-individual-savings-accounts', `gov.uk: Junior ISAs, including the ${gbp(J.limit)} limit for ${J.year}`) + ext('https://www.which.co.uk/money/savings-and-isas/isas/best-junior-cash-isas-aTblN9u99wlN', 'Which?: cash Junior ISA rates, 1 December 2026') + ext('https://handbook.fca.org.uk/handbook/COBS/13/Annex2.html', 'FCA Handbook: growth rates used in examples') + ext('https://www.gov.uk/child-trust-funds', 'gov.uk: Child Trust Funds') + ext('https://www.bankofengland.co.uk/monetary-policy/inflation', 'Bank of England: the 2% inflation target'),
    faq: [
      ['How much can I put in a Junior ISA?', `Up to ${gbp(J.limit)} for each child in the ${J.year} tax year, which ends on 5 April. That covers everyone's payments, across cash and investments together. It doesn't use up any of your own ISA allowance.`],
      ['Can grandparents open a Junior ISA?', "Not usually. A parent or guardian has to open it, and children of 16 or 17 can open their own. Once it's open, grandparents and anyone else can pay in."],
      ['Can I take money out of a Junior ISA?', "No. It's locked until your child is 18, except in very rare cases such as a terminal illness. If you might need the money, use an account you can get at."],
      ['What happens when my child turns 18?', "It turns into an adult ISA in their name, and they can take the money out or leave it there. It's legally theirs, so you can't decide how it's spent."],
      ['Can my child have a Junior ISA and a Child Trust Fund?', "No, only one or the other. If they were born between 1 September 2002 and 2 January 2011 they may have a Child Trust Fund. You can ask a Junior ISA provider to move it across."]
    ],
    related: ['savings-growth', 'baby-costs']
  });
})()
];
