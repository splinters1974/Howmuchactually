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

// ---------- Low standing charge tariff ----------
// Example low tariff: no standing charge, unit rate raised so a typical home pays the same. Clearly labelled as an example.
const TYP = { electricity: 2500, gas: 9500 };
const EL = T.current.electricity;
const lowUnit = (r, use) => Math.round((r.unit + r.standing * 365 / use) * 100) / 100;
const LU = lowUnit(EL, TYP.electricity);
const sc = (kwh) => E.standingChargeTradeOff({ kwh, stdStanding: EL.standing, stdUnit: EL.unit, lowStanding: 0, lowUnit: LU });
const low1000 = sc(1000), high4000 = sc(4000);

export const pages7 = [
calcPage({
  calc: byId['low-standing-charge'], crumb: 'Low standing charge tariffs', script: 'calcs/standing.js',
  title: 'Would a low or no standing charge tariff save me money? UK calculator',
  description: 'Low standing charge tariffs swap a smaller daily charge for a higher price per kWh. See whether one would cost you more or less, and the yearly use where they cost the same.',
  h1: 'Would a low standing charge tariff save me money?',
  answer: `<strong>Only if you use less energy than average.</strong> A low or no standing charge tariff cuts the daily charge but puts up the price of each unit you use, so it suits small flats and low users and costs most other homes more. In our example, a home using 1,000 kWh of electricity a year would save about ${gbp(low1000.saving)}, but one using 4,000 kWh would pay about ${gbp(-high4000.saving)} more. Put in your own use and the prices you've been offered to see which side of the line you're on.`,
  inputs: `<fieldset><legend>What you're comparing</legend>
      <div class="form-row">${sel('fuel', 'Fuel', [['electricity', 'Electricity', 1], ['gas', 'Gas']])}${sel('per', 'Price cap period', [['current', T.current.label, 1], ['next', T.next.label]], 'Our starting prices for the normal tariff follow this and your area')}</div>
      <div class="form-row">${field('kwh', 'Your use a year', TYP.electricity, 'kWh', { step: 100, hint: "On your annual statement. Ofgem's typical home uses 2,500 kWh of electricity and 9,500 kWh of gas" })}</div></fieldset>
    <fieldset><legend>Your normal tariff</legend>
      <div class="form-row">${field('ss', 'Standing charge', EL.standing, 'p/day', { step: 0.01 })}${field('su', 'Unit rate', EL.unit, 'p/kWh', { step: 0.01, hint: 'Price cap rates to start with. Change them to match your bill' })}</div></fieldset>
    <fieldset><legend>The low standing charge tariff</legend>
      <p class="hint" style="margin-top:0">Our starting figures are an example only: no standing charge, with the unit rate raised so a typical home pays the same as now. Put in the prices your supplier has offered you.</p>
      <div class="form-row">${field('ls', 'Standing charge', 0, 'p/day', { step: 0.01 })}${field('lu', 'Unit rate', LU, 'p/kWh', { step: 0.01 })}</div></fieldset>`,
  result: `${head()}<div class="cost-split num"><div data-box="a"><div class="label">Normal tariff, a year</div><div class="val" data-out="std">–</div></div><div data-box="b"><div class="label">Low standing charge, a year</div><div class="val" data-out="low">–</div></div></div>
    <div class="result-panel" style="margin-top:14px" data-out="be"></div><p class="result-note" data-out="note"></p>`,
  changes: `<ul><li>The daily standing charge covers costs like the network and metering, so cutting it means those costs move onto the price of each unit instead. That's why these tariffs help low users and cost high users more.</li><li>Your use isn't the same every year. If you're close to the break-even point, a cold winter or working from home could tip you over it.</li><li>For now, these tariffs are trials. British Gas, EDF, E.ON and Octopus are offering them to eligible customers, and some have a minimum use or other conditions. Check the terms, and any exit fees, before you switch.</li><li>If you have gas and electricity, check both. A low standing charge might suit your electricity but not your gas, or the other way round.</li></ul>`,
  method: '<p>For each tariff, we multiply your yearly use by the unit rate and add 365 days of the standing charge. The break-even point is where the two cost the same: the money you save on standing charges in a year, divided by the extra you pay on each unit. Below that use, the low standing charge tariff is cheaper. Above it, your normal tariff is.</p>',
  sources: ext('https://www.ofgem.gov.uk/policy/lower-standing-charge-tariffs-next-steps', 'Ofgem: lower standing charge tariffs, next steps') + ext('https://www.moneysavingexpert.com/news/2026/07/low-or-no-standing-charge-trials/', "MoneySavingExpert: 'low or no Standing Charge' trials, and who they suit") + ext('https://www.ofgem.gov.uk/your-energy-supply/your-energy-bill/energy-price-cap-unit-rates-and-standing-charges', 'Ofgem: price cap unit rates and standing charges') + ext('https://www.ofgem.gov.uk/press-release/energy-price-cap-will-fall-7-april', 'Ofgem: lower standing charge pilot from spring 2026'),
  faq: [['What is a standing charge?', "A fixed amount you pay for every day you're connected, whether you use any energy or not. It covers costs like the network that brings energy to your home and the meter. On the price cap it's about 55p a day for electricity and about 30p a day for gas."], ['Who gains from a low standing charge tariff?', "People who use little energy, such as those in small flats, or homes that are empty for long spells. For them, the standing charge is a big share of the bill. Medium and high users usually end up paying more, because of the higher unit rate."], ['How do I find my yearly use?', "It's on your annual statement, or in your supplier's app. If you only have monthly figures, add up the last 12 months. A smart meter makes this easy."], ['Can I get one?', "At the moment they're being trialled by British Gas, EDF, E.ON and Octopus with eligible customers. Ask your supplier whether you can join, and for the exact prices, then put them in here."]],
  related: ['energy-bill-increase', 'fixed-vs-variable-tariff']
}),

// ---------- State pension tax 2027/28 ----------
(() => {
  const P = E.PENSION_TAX;
  const full = E.statePensionTax({ statePension: P.fullNewSP });
  const withSav = E.statePensionTax({ statePension: P.fullNewSP, savings: 500 });
  const fullPta = P.ptaRate * (P.fullNewSP - P.personalAllowance);
  const limit = P.fullNewSP + fullPta * P.ptaTaper;
  return calcPage({
    calc: byId['state-pension-tax'], crumb: 'Tax on your State Pension', script: 'calcs/sp-tax.js', areaBar: false, explain: false,
    meta: '<span>Tax rules for 2027/28, including the October 2026 Budget</span><span>Your own figures</span>',
    title: 'Will I pay tax on my State Pension in 2027/28? UK calculator',
    description: 'From April 2027 the full new State Pension (£13,036.40) is above the £12,570 Personal Allowance. See what tax you would pay, including the new Pension Tax Allowance.',
    h1: 'Will I pay tax on my State Pension?',
    answer: `<strong>If the State Pension is your only income, almost certainly not.</strong> From April 2027 the full new State Pension is ${gbp2(P.fullNewSP)} a year, above the ${gbp(P.personalAllowance)} tax-free Personal Allowance. That would mean ${gbp2(full.before)} of tax, but a new Pension Tax Allowance wipes it out. It shrinks as your income rises and is gone by about ${gbp(limit)}, so even a small private pension, a part-time job or ${gbp(500)} of savings interest can mean you pay. With the full State Pension and ${gbp(500)} of interest, the tax is ${gbp2(withSav.tax)}. Put in your own income to see yours.`,
    inputs: `<fieldset><legend>Your income in 2027/28 (6 April 2027 to 5 April 2028)</legend>
      <div class="form-row">${field('sp', 'State Pension a year', P.fullNewSP, '£', { step: 0.01, hint: `The full new State Pension is ${gbp2(P.fullNewSP)}. Your award letter or gov.uk account shows yours. Multiply a weekly amount by 52` })}${field('op', 'Other pensions a year', 0, '£', { step: 100, hint: 'Workplace and personal pensions, before tax. Leave out any tax-free lump sum' })}</div>
      <div class="form-row">${field('earn', 'Earnings a year', 0, '£', { step: 100, hint: 'From a job or self-employment profits, before tax' })}${field('rent', 'Rent from property', 0, '£', { step: 100, hint: 'Profit after allowable expenses. Taxed at 24% from April 2027 outside Scotland' })}</div>
      <div class="form-row">${field('sav', 'Savings interest a year', 0, '£', { step: 50, hint: "Interest from accounts outside an ISA. ISA interest doesn't count. Above your tax-free allowances it's taxed at 24% from April 2027" })}${sel('nation', 'Where you live', [['ruk', 'England, Wales or Northern Ireland', 1], ['scot', 'Scotland']])}</div>
      <label class="check"><input type="checkbox" id="spa" checked> I'm over State Pension age, or reach it before 6 April 2028</label></fieldset>`,
    result: `${head('2027/28')}<div class="cost-split num"><div><div class="label">Tax for the year</div><div class="val" data-out="tax">–</div></div><div><div class="label">A month</div><div class="val" data-out="month">–</div></div></div>
      <table class="period-table num"><tbody data-out="table"></tbody></table><p class="result-note" data-out="note"></p>`,
    changes: `<ul><li>The Pension Tax Allowance takes up to ${gbp2(fullPta)} off your tax bill. For every £3 your total income goes above ${gbp2(P.fullNewSP)}, it falls by £1, so it's gone at about ${gbp(limit)}. It's applied automatically, and it can't be passed to a partner.</li><li>From April 2027, savings interest and rent are taxed at their own, higher rates: 24% for basic-rate taxpayers, rather than 20%. Savings interest is often tax-free, though, through the starting rate for savings and the Personal Savings Allowance. Either way, it still counts towards your total income. That means it can reduce or remove the Pension Tax Allowance even when the interest itself isn't taxed.</li><li>If you have a workplace or private pension, HMRC usually collects tax on your State Pension through that pension's tax code. If not, you may get a Simple Assessment letter asking you to pay.</li><li>In Scotland, the Pension Tax Allowance is worked out at 20%, the same as elsewhere. Scottish tax rates for 2027/28, including any separate rates for rent, hadn't been confirmed when we last checked, so we use 2026/27 Scottish rates for pensions, earnings and rent. Savings interest is taxed at the UK savings rates wherever you live.</li><li>The Personal Allowance stays at ${gbp(P.personalAllowance)} until 2031, while the State Pension rises each April, so more pensioners will pay tax each year.</li></ul>`,
    method: `<p>We add up your income. From April 2027 the ${gbp(P.personalAllowance)} Personal Allowance goes against your pensions and earnings first, which are taxed at 20% (or Scottish rates) above it. Rent from property comes next, taxed at the new 24% property rate outside Scotland. Savings interest comes last: any allowance left over, then the starting rate for savings (up to ${gbp(P.startingSavings)}, reduced by your other income above the allowance), then the Personal Savings Allowance (${gbp(P.psaBasic)} for basic-rate taxpayers) are tax-free, and the rest is taxed at the new 24% savings rate. Then we take off the Pension Tax Allowance: 20% of the gap between the full new State Pension and the Personal Allowance, reduced by £1 for every £3 of total income above ${gbp2(P.fullNewSP)}. It can bring your tax down to zero, but not below. We've checked our figures against the government's worked examples.</p>`,
    sources: ext('https://www.gov.uk/government/publications/pension-tax-allowance-explainer/pension-tax-allowance-explainer', 'gov.uk: Pension Tax Allowance explainer, 2027/28 figures and worked examples') + ext('https://www.gov.uk/government/publications/income-tax-changes-to-tax-rates-for-property-and-savings-income/income-tax-changes-to-tax-rates-for-property-and-savings-income', 'gov.uk: tax rates for property and savings income from April 2027 (24%, 44% and 49%)') + ext('https://www.gov.uk/apply-tax-free-interest-on-savings', 'gov.uk: tax on savings interest, the starting rate and Personal Savings Allowance') + ext('https://www.which.co.uk/news/article/people-relying-solely-on-the-state-pension-will-not-pay-income-tax-a5PJu6c56BWB', 'Which?: most State Pensions could still be taxed despite the new exemption') + ext('https://www.gov.uk/new-state-pension/what-youll-get', 'gov.uk: the new State Pension, what you\'ll get'),
    faq: [['Is the State Pension taxable?', "Yes. It's paid without tax taken off, but it counts as taxable income. Until now the full new State Pension has been below the £12,570 Personal Allowance, so people with no other income paid nothing. From April 2027 it's above it, which is why the Pension Tax Allowance was brought in."], ['Do I need to claim the Pension Tax Allowance?', "No. HMRC applies it automatically if you're over State Pension age and your income qualifies."], ['Why does my savings interest matter if it isn\'t taxed?', "Because the Pension Tax Allowance looks at your total income, including savings interest, even the part that's tax-free. Moving savings into a cash ISA can help, because ISA interest doesn't count at all."], ['What if I get the old basic State Pension?', "Put in what you actually get, including any additional State Pension. The Pension Tax Allowance works the same way for both, because it's based on your total income."], ['Will I get a tax bill in the post?', "If tax is due and HMRC can't collect it through a pension or job, it usually sends a Simple Assessment letter after the end of the tax year. If the Pension Tax Allowance removes all your tax, you won't get one."]],
    related: ['pay-rise', 'savings-growth']
  });
})(),

// ---------- Mortgage rate rise ----------
(() => {
  const small = E.mortgageRateChange({ balance: 150000, years: 20, fromPct: 4, toPct: 4.25 });
  const svr = E.mortgageRateChange({ balance: 150000, years: 20, fromPct: 4, toPct: 6.74 });
  return calcPage({
    calc: byId['mortgage-rate-rise'], crumb: 'Mortgage rate rise', script: 'calcs/rate-rise.js', areaBar: false, explain: false,
    meta: '<span>Bank Rate 4% from 5 November 2026</span><span>Your own figures</span>',
    title: 'How much will my mortgage go up? Mortgage rate rise calculator UK',
    description: 'See how much your monthly mortgage payment changes when your rate goes up, whether your tracker moves with Bank Rate, your fixed deal ends or you move to your lender\'s standard rate.',
    h1: 'How much will my mortgage go up?',
    answer: `<strong>Each quarter-point rise adds about ${gbp(small.month)} a month to a £150,000 repayment mortgage with 20 years left.</strong> That's if your rate goes from 4% to 4.25%, as a tracker would after the Bank of England raised Bank Rate to 4% on 5 November 2026. The bigger jump comes when a fixed deal ends and you move to your lender's standard rate: from 4% to 6.74%, the same mortgage would cost about ${gbp(svr.month)} a month more. Put in your own figures to see yours.`,
    inputs: `<fieldset><legend>Your mortgage</legend>
      <div class="form-row">${field('bal', 'What you still owe', 150000, '£', { step: 1000, hint: 'On your latest mortgage statement or app' })}${field('yrs', 'Years left', 20, 'years', { step: 1 })}</div>
      <label class="check"><input type="checkbox" id="io"> It's interest-only</label></fieldset>
    <fieldset><legend>The rate change</legend>
      <div class="form-row">${field('from', 'Your rate now', 4, '%', { step: 0.01 })}${field('to', 'Your new rate', 4.25, '%', { step: 0.01, hint: "A tracker moves with Bank Rate. If your fixed deal is ending, put the rate you've been offered, or your lender's standard variable rate if you don't switch. Nationwide's is 6.74% from 1 December 2026, for example" })}</div></fieldset>`,
    result: `${head()}<div class="cost-split num"><div><div class="label">Extra a month</div><div class="val" data-out="month">–</div></div><div><div class="label">Extra a year</div><div class="val" data-out="year">–</div></div></div>
      <table class="period-table num"><tbody data-out="table"></tbody></table><p class="result-note" data-out="note"></p>`,
    changes: `<ul><li>If your fixed deal ends soon, most lenders let you lock in a new rate up to six months ahead, so you don't drop onto the standard variable rate.</li><li>A lender's standard variable rate is usually much higher than its fixed deals. Even a few months on it can cost hundreds of pounds.</li><li>Extending your term lowers the monthly payment but means paying more interest overall. Overpaying does the opposite. Our <a href="../mortgage-overpayment-calculator/">mortgage calculator</a> shows both.</li><li>If you're worried about paying, talk to your lender early. They have to consider options like a payment holiday or a longer term. MoneyHelper's free mortgage advice service can help too.</li><li>This is a guide, not advice. Your lender's figures are the ones to go by, because some work out interest daily or have fees.</li></ul>`,
    method: '<p>For a repayment mortgage, we work out the monthly payment that would clear what you owe over the years left, at each rate, with interest worked out monthly at a twelfth of the yearly rate, as most UK lenders do. For interest-only, the payment is just what you owe times the rate, divided by 12. The difference is what the change costs you each month.</p>',
    sources: ext('https://www.nationwide.co.uk/mortgages/bank-of-england-base-rate-changes-and-your-mortgage', "Nationwide: Bank Rate up to 4% on 5 November 2026, and its standard mortgage rate of 6.74% from 1 December 2026") + ext('https://www.bankofengland.co.uk/monetary-policy/the-interest-rate-bank-rate', 'Bank of England: Bank Rate') + ext('https://www.moneyhelper.org.uk/en/homes/buying-a-home/remortgaging-to-cut-costs', 'MoneyHelper: remortgaging'),
    faq: [['When does a Bank Rate rise reach my payments?', "A tracker usually changes within a month or so of the Bank's decision. A standard variable rate can change too, at the lender's choice. A fixed rate doesn't change until the deal ends."], ['What happens when my fixed deal ends?', "Unless you switch, you'll usually move onto your lender's standard variable rate, which is often much higher. Most lenders let you pick a new deal up to six months before the old one ends."], ['Is it better to fix or track now?', "It depends on whether you want certainty or flexibility, and what rates you're offered. A fixed rate protects you from rises but you pay to leave early. A tracker falls when rates fall but rises when they rise. A broker or MoneyHelper can talk it through."], ['Does this include fees?', "No. Arrangement fees and any early repayment charges come on top. If you add a fee to the mortgage, put it in what you owe."]],
    related: ['mortgage-overpay', 'moving-house']
  });
})()
];
