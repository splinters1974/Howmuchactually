import { page, relatedCard, CHECKED, SITE, ogSlug } from '../lib/layout.mjs';
import { createRequire } from 'node:module';

const REVIEWED = '5 December 2026';
const article = (path, headline, description, published = '2026-12-05') => ({ '@type': 'Article', '@id': SITE + path + '#article', headline, description, datePublished: published, dateModified: '%%UPDATED%%', inLanguage: 'en-GB', mainEntityOfPage: { '@id': SITE + path + '#page' }, image: SITE + 'assets/og/' + ogSlug(path) + '.png', author: { '@id': SITE + '#org' }, publisher: { '@id': SITE + '#org' } });

function guide({ festive = false, path, crumb, title, description, h1, standfirst, photo, photoAlt, body, related, sources, published, reviewed = REVIEWED, meta }) {
  return page({
    path, title, description, active: 'guides', festive,
    crumbs: [['Home', 'uk/'], ['Guides', 'uk/guides/'], [crumb, path]],
    jsonld: article(path, h1, description, published), ogType: 'article', ogHeadline: h1, ogKicker: 'Guide',
    body: (L) => `<article class="wrap prose guide" style="padding-bottom:40px">
      <h1 class="calc-h1">${h1}</h1>
      <p class="hero-lede">${standfirst}</p>
      <div class="page-meta">${meta || `<span>Reviewed ${reviewed}</span><span>Rates checked ${CHECKED}</span>`}</div>
      ${photo ? `<img class="guide-photo" src="${L('assets/img/' + photo + '.webp')}" alt="${photoAlt}" width="1200" height="675">` : ''}
      ${body(L)}
      <h2>Sources</h2><ul>${sources}</ul>
      <h2>${related.heading || 'Work it out for your home'}</h2>
      <div class="grid grid-2" style="margin-top:8px">${related.map((id) => relatedCard(L, id)).join('')}</div>
    </article>`
  });
}
const ext = (href, text) => `<li><a href="${href}" rel="noopener">${text}</a></li>`;

export const janGuide = guide({
  path: 'uk/guides/january-2027-energy-price-cap/', crumb: 'January 2027 price cap',
  title: "Energy price cap January 2027: new rates per kWh, explained",
  description: 'Prices rise 26% on 1 January 2027. Electricity goes up to 32.69p per kWh and gas to 10.96p. What it means for your bill, who it affects and what you can still do.',
  h1: "January's energy price rise, explained",
  standfirst: "From 1 January, energy prices for most homes go up by about a quarter. If that's got you worried, you're far from alone. Here's what's changing, who it affects, and what you can still do about it.",
  photo: 'photo-smart-meter-1200', photoAlt: 'Smart energy display on a kitchen worktop',
  body: (L) => `
  <h2>What's changing</h2>
  <p>Ofgem, the energy regulator, sets a limit on what suppliers can charge for each unit of energy, and for the daily standing charge, if you're on a standard variable tariff. That limit is the price cap. From 1 January to 31 March 2027 it goes up by 26% for a typical home that has gas and electricity and pays by Direct Debit.</p>
  <table class="period-table num" style="max-width:620px"><caption class="sr-only">GB average price cap rates, Direct Debit</caption>
    <thead><tr><th scope="col">GB average, Direct Debit</th><th scope="col">Oct–Dec 2026</th><th scope="col">Jan–Mar 2027</th></tr></thead>
    <tbody><tr><td>Electricity, per kWh</td><td>26.32p</td><td>32.69p</td></tr><tr><td>Electricity, per day</td><td>54.83p</td><td>54.77p</td></tr>
    <tr><td>Gas, per kWh</td><td>7.97p</td><td>10.96p</td></tr><tr><td>Gas, per day</td><td>29.68p</td><td>29.65p</td></tr>
    <tr><td>Typical yearly bill</td><td>£1,723</td><td>£2,166</td></tr></tbody></table>
  <h2>How much is electricity going up in January?</h2>
  <p>Electricity goes up from 26.32p to 32.69p per kWh, a rise of 24% on the unit price. Because the daily standing charge stays almost the same, a typical home's electricity bill goes up by about 19%, from around £858 to £1,017 a year.</p>
  <p>Gas goes up more. The unit price rises from 7.97p to 10.96p per kWh, 38% higher, and a typical home's gas bill goes up by about 33%, from around £866 to £1,149 a year.</p>
  <p>All of the rise is in the price per unit. The daily standing charges hardly change, which means the more energy you use, the more the rise will cost you.</p>
  <h2>Why your bill could be higher or lower than £2,166</h2>
  <p>It's easy to read "£2,166" and think that's what your bill will be. It's what a typical home would pay over a year at January's prices, using 2,500 kWh of electricity and 9,500 kWh of gas. If you use more, you'll pay more, and if you use less, you'll pay less. Prices also vary a little by region and by how you pay. Prepayment prices per unit are slightly lower than Direct Debit, and paying when the bill arrives costs a bit more.</p>
  <h2>Who it affects</h2>
  <p>If you're on a standard variable tariff, which is where you end up if you've never switched or your fixed deal has ended, your prices change on 1 January.</p>
  <p>If you're on a fixed deal, nothing changes until it ends. It's worth checking the end date, though, because that's when you'll move onto the capped prices.</p>
  <p>The price cap doesn't cover Northern Ireland, so if you live there, your supplier will tell you about any changes.</p>
  <h2>VAT</h2>
  <p>Gas has 5% VAT on it, and that's already included in the prices above. Electricity on the price cap has no VAT at all from 1 October 2026 to 30 June 2027.</p>
  <h2>What you can still do</h2>
  <p>First, find out what it means for you rather than an average home. Put your yearly use, your area and how you pay into the <a href="${L('uk/home-energy/energy-bill-increase/')}">bill increase calculator</a>. It takes a minute, and it's usually less frightening once you've got a real number.</p>
  <p>Next, see whether a fixed deal would help. Fixing locks in your prices, but it only saves you money if the price cap ends up higher than your fix. The <a href="${L('uk/home-energy/fixed-vs-variable-energy/')}">fixed or variable calculator</a> shows you how much prices would need to rise for it to pay off.</p>
  <p>Then look at where your money goes. In most homes it's heating, drying clothes and hot water that cost the most, far more than lights or chargers. <a href="${L('uk/home-energy/home-running-costs/')}">See what costs most in yours</a>.</p>
  <p>And if you're worried about paying, please don't wait. Get in touch with your supplier early and ask about a payment plan or any help they offer. Citizens Advice can help too, for free.</p>
  <h2>What happens next</h2>
  <p>Ofgem will announce the price cap for 1 April to 30 June 2027 by 23 February. We'll update our calculators as soon as it does.</p>`,
  sources: ext('https://www.ofgem.gov.uk/news/changes-energy-price-cap-between-1-january-and-31-march-2027', 'Ofgem: changes to the price cap, 1 January to 31 March 2027') + ext('https://www.ofgem.gov.uk/your-energy-supply/your-energy-bill/energy-price-cap-unit-rates-and-standing-charges', 'Ofgem: price cap unit rates and standing charges') + ext('https://www.ofgem.gov.uk/energy-regulation/domestic-and-non-domestic/energy-pricing-rules/energy-price-cap', 'Ofgem: energy price cap dates'),
  related: ['energy-bill-increase', 'fixed-vs-variable-tariff']
});

export const xmasGuide = guide({
  festive: true,
  path: 'uk/guides/cost-of-cooking-christmas-dinner/', crumb: 'Cost of cooking Christmas dinner',
  title: 'What does Christmas dinner cost to cook? UK energy guide 2026 | How Much Actually?',
  description: 'The energy cost of cooking Christmas dinner on an electric or gas cooker, worked through for six people, plus what your Christmas lights cost.',
  h1: 'What does Christmas dinner cost to cook?',
  standfirst: "Less than you might think. A full roast for six costs about £2.28 to cook on an electric cooker, and about 82p on gas, at the prices that apply on Christmas Day. Here's how we worked it out, and a few easy ways to trim it.",
  photo: 'photo-kitchen-1200', photoAlt: 'Sunny kitchen with an oven and a red kettle',
  body: (L) => `
  <h2>Our worked example</h2>
  <p>We pictured a roast for six. The oven's on for four hours for the turkey, then the roast potatoes and veg. Three rings on the hob are going for about 40 minutes each, and the microwave does ten minutes of pudding, gravy and warming things up. Christmas Day falls in the October to December price cap, so we've used those prices: 26.32p a kWh for electricity and 7.97p for gas.</p>
  <table class="period-table num" style="max-width:560px"><thead><tr><th scope="col">Appliance</th><th scope="col">Electric</th><th scope="col">Gas</th></tr></thead>
    <tbody><tr><td>Oven, 4 hours</td><td>£1.58</td><td>50p</td></tr><tr><td>Hob, 3 rings for 40 minutes</td><td>66p</td><td>28p</td></tr><tr><td>Microwave, 10 minutes</td><td>4p</td><td>4p</td></tr>
    <tr><td><strong>Total</strong></td><td><strong>£2.28</strong></td><td><strong>82p</strong></td></tr><tr><td>Per person (six)</td><td>38p</td><td>14p</td></tr></tbody></table>
  <p class="hint">These are estimates. We've assumed the oven runs flat out for 15 minutes to heat up, then at about 60% of its power as it switches on and off, and the hob rings at about 70%. We've used a 2.4kW electric oven, 1.8kW electric rings and 2.5kW gas burners. Yours may be a little different.</p>
  <h2>Why gas comes out cheaper</h2>
  <p>Gas costs about a third as much as electricity for the same amount of energy. A gas hob does waste more heat up the side of the pan, but nowhere near enough to make up the difference.</p>
  <h2>A few easy ways to trim it</h2>
  <ul>
    <li>Once the oven's hot, put the potatoes, stuffing and veg in alongside the turkey. It costs almost nothing extra.</li>
    <li>Keep the lids on your pans, and you can turn the heat down and still keep them simmering.</li>
    <li>Boil the kettle and pour it into the pan, rather than heating cold water on an electric ring.</li>
    <li>On Boxing Day, warm the leftovers in the microwave rather than heating the oven up again.</li>
  </ul>
  <p>To be fair, the energy is a tiny part of what Christmas dinner costs. The turkey costs a lot more than cooking it, so don't let the oven spoil your day.</p>
  <h2>And the lights?</h2>
  <p>Modern LED lights use about 5 to 10 watts for every 100 bulbs. A 10W set that's on for six hours a day costs less than 2p a day, or about 61p from 1 December to Twelfth Night, even with January's higher prices. Older-style bulbs use several times more.</p>`,
  sources: ext('https://www.ofgem.gov.uk/your-energy-supply/your-energy-bill/energy-price-cap-unit-rates-and-standing-charges', 'Ofgem: price cap unit rates, 1 October to 31 December 2026') + ext('https://www.edfenergy.com/energywise/how-much-electricity-do-christmas-lights-use', 'EDF: how much electricity Christmas lights use'),
  related: ['christmas-dinner', 'christmas-lights']
});


// ---------- Compound interest (9 December 2026) ----------
const E = createRequire(import.meta.url)('../../assets/js/engine.js');
const gbp = (n) => '£' + Math.round(n).toLocaleString('en-GB');
const G = (o) => E.savingsGrowth({ growthPct: 5, feePct: 0.5, ...o });
// £1,000 left alone at 5%
const lump = [1, 10, 20, 30].map((y) => [y, E.savingsGrowth({ start: 1000, years: y, growthPct: 5 }).pot]);
// £100 a month to 65, starting at 25, 35 and 45
const starts = [25, 35, 45].map((a) => { const r = G({ monthly: 100, years: 65 - a }); return [a, 65 - a, r.paid, r.pot]; });
// Auto-enrolment minimums on a £30,000 salary
const QE = [6240, 50270], SAL = 30000;
const qe = Math.min(SAL, QE[1]) - QE[0];
const empGross = qe * 0.05 / 12, empNet = empGross * 0.8, er = qe * 0.03 / 12;
const ae = G({ monthly: empNet, employer: er, years: 35, pension: true, taxRatePct: 20 });
const ae2 = G({ monthly: empNet, employer: er, years: 35, pension: true, taxRatePct: 20, inflationPct: 2, real: true });
// Charges and inflation
const fee05 = G({ monthly: 100, years: 35 }), fee15 = G({ monthly: 100, years: 35, feePct: 1.5 });
const real35 = G({ monthly: 100, years: 35, inflationPct: 2, real: true });

export const compoundGuide = guide({
  path: 'uk/guides/compound-interest-start-early/', crumb: 'Compound interest',
  published: '2026-12-09', reviewed: '9 December 2026',
  meta: '<span>Reviewed 9 December 2026</span><span>Pension rules for 2026/27</span><span>Examples, not advice</span>',
  title: 'Compound interest explained: why starting early matters so much | How Much Actually?',
  description: 'How compound interest works, why ten years can halve your pension, and how tax relief and your employer give a pension a head start. Plain English, with worked UK examples.',
  h1: 'Compound interest: why starting early matters so much',
  photo: 'photo-compound-1200', photoAlt: 'Stacks of pound coins growing taller from left to right on a wooden table',
  standfirst: `Put £100 a month away from 25 and you could have about ${gbp(starts[0][3])} by 65. Wait until 35 and it's about ${gbp(starts[1][3])}, even though you'd only have paid in ${gbp(starts[0][2] - starts[1][2])} less. That gap is compound interest at work. Here's how it works, why pensions get a head start, and the few things worth doing now.`,
  body: (L) => `
  <h2>The short version</h2>
  <p>Compound interest means your money earns growth, and then that growth earns growth of its own. It's slow at first, so slow you'll barely notice. But give it twenty or thirty years and the growth on earlier growth becomes the biggest part of what you've got. That's why the most powerful thing you have isn't a big salary or a clever fund. It's time.</p>

  <h2>How it works, with £1,000</h2>
  <p>Say you put £1,000 somewhere that grows by 5% a year, and you leave it alone. After a year you've got £1,050. The next year, the 5% is on £1,050, not £1,000, so you gain £52.50 rather than £50. It doesn't sound like much. Here's what happens if you keep going:</p>
  <table class="period-table num" style="max-width:520px"><caption class="sr-only">£1,000 growing at 5% a year</caption>
    <thead><tr><th scope="col">After</th><th scope="col">Worth</th><th scope="col">Of which, growth</th></tr></thead>
    <tbody>${lump.map(([y, v]) => `<tr><td>${y} year${y > 1 ? 's' : ''}</td><td>${gbp(v)}</td><td>${gbp(v - 1000)}</td></tr>`).join('')}</tbody></table>
  <p>In the first ten years it grows by about ${gbp(lump[1][1] - 1000)}. In the last ten, from year 20 to year 30, it grows by about ${gbp(lump[3][1] - lump[2][1])}. Same money, same rate. The only difference is time.</p>
  <p class="hint">We've used 5% a year to keep the maths simple. It's an example, not a forecast. Cash savings often pay less, and investments go up and down, sometimes a lot.</p>

  <h2>The real cost of waiting</h2>
  <p>Now imagine three people who each put £100 a month away until they're 65, all growing at 5% a year with 0.5% taken off in charges. The only difference is when they start.</p>
  <table class="period-table num" style="max-width:620px"><caption class="sr-only">£100 a month until 65, by starting age</caption>
    <thead><tr><th scope="col">Starts at</th><th scope="col">Pays in</th><th scope="col">Could have at 65</th></tr></thead>
    <tbody>${starts.map(([a, y, paid, pot]) => `<tr><td>${a} (${y} years)</td><td>${gbp(paid)}</td><td>${gbp(pot)}</td></tr>`).join('')}</tbody></table>
  <p>The person who starts at 25 pays in ${gbp(starts[0][2] - starts[1][2])} more than the one who starts at 35, but ends up with about ${gbp(starts[0][3] - starts[1][3])} more. Almost all of that extra is growth on the money they put in during their twenties, which had ten more years to compound.</p>
  <p>If you're in your thirties or forties, that isn't a reason to give up. It's a reason to start now rather than next year, because the same rule works from wherever you are. A year sooner is always worth more than a year later.</p>

  <h2>Why a pension gets a head start</h2>
  <p>A pension grows in exactly the same way, but two things put more money in before any growth happens at all.</p>
  <p><strong>Tax relief.</strong> The government adds back the Income Tax you paid on what you put in. In many schemes, every £80 you pay becomes £100 in your pension straight away. If you pay tax at 40% or 45%, you can claim even more back through your tax return, so £100 in your pension can cost you as little as £60 or £55. In some workplace schemes it's taken before tax instead, which works out the same.</p>
  <p><strong>Your employer.</strong> If you're 22 or over, under State Pension age and earn at least £10,000 a year, your employer has to put you in a workplace pension and pay in too. Together you must pay at least 8% of your pay between £6,240 and £50,270, and at least 3% of that has to come from your employer.</p>
  <p>Here's what the minimum looks like on a £30,000 salary:</p>
  <table class="period-table num" style="max-width:560px"><caption class="sr-only">Minimum workplace pension payments on £30,000</caption>
    <tbody><tr><td>From your take-home pay</td><td>${gbp(empNet)} a month</td></tr><tr><td>Tax relief</td><td>${gbp(empGross - empNet)} a month</td></tr><tr><td>From your employer</td><td>${gbp(er)} a month</td></tr><tr class="total-row"><td>Into your pension</td><td>${gbp(empNet + (empGross - empNet) + er)} a month</td></tr></tbody></table>
  <p>So every pound that leaves your pay puts about two in your pension. Keep that up for 35 years at our example 5% growth, and it could grow to about ${gbp(ae.pot)}, from ${gbp(ae.paid)} out of your own pocket. In today's money, allowing for 2% inflation a year, that's about ${gbp(ae2.pot)}.</p>
  <p>That's also why opting out of a workplace pension is usually such an expensive decision. You don't just lose your own payments. You lose your employer's money and the tax relief too, and all the growth they'd have earned.</p>
  <p>Many employers pay more than the minimum, and some will match extra payments you make up to a limit. If yours does, it's worth finding out. It's the closest thing to free money most people will ever be offered.</p>

  <h2>What slows it down</h2>
  <p><strong>Charges.</strong> A charge of 0.5% or 1.5% a year sounds tiny either way. But it comes off every year, including off the growth from every year before. Over 35 years, £100 a month with 1.5% charges could end up about ${gbp(fee05.pot - fee15.pot)} smaller than with 0.5% (${gbp(fee15.pot)} rather than ${gbp(fee05.pot)}). For workplace pensions, the default fund's charges are capped at 0.75% a year, which helps. If you've picked your own funds or have an older pension, it's worth checking what you pay.</p>
  <p><strong>Inflation.</strong> Prices rise, so a pound in 35 years will buy less than a pound today. The ${gbp(fee05.pot)} in our example would buy about what ${gbp(real35.pot)} buys now, if inflation averages 2% a year, the Bank of England's target. It's still a big number. It's just smaller than it looks.</p>
  <p><strong>The ups and downs.</strong> Real growth isn't a smooth 5% a year. Some years investments fall, sometimes sharply. Over long periods, shares have usually beaten cash, but there's no guarantee, and the value can go down as well as up. Time helps here too: the longer you have, the more chance there is to ride out a bad patch.</p>

  <h2>It works on debt too</h2>
  <p>Compound interest doesn't care which side you're on. On a credit card or an overdraft, the interest is added to what you owe, and then you're charged interest on that interest. Card rates are usually far higher than anything you could expect to earn by saving. So if you've got expensive debt, paying it off is usually the best return you'll find, before you think about investing.</p>

  <h2>Three things worth doing this week</h2>
  <ul>
    <li><strong>Find out what's going into your pension.</strong> Your payslip shows what you and your employer pay. Your pension provider's app or annual statement shows the pot and the charges.</li>
    <li><strong>Ask whether your employer will match more.</strong> If they'll add an extra pound for every pound you put in, that's an instant 100% return before any growth.</li>
    <li><strong>Nudge it up with your next pay rise.</strong> Putting even 1% of a pay rise into your pension is easy to miss from your take-home pay. Our <a href="${L('uk/money/pay-rise-take-home-calculator/')}">pay rise calculator</a> shows what you'd keep.</li>
  </ul>
  <p>Lost track of an old workplace pension? The government's free Pension Tracing Service can help you find it.</p>
  <p class="hint">This guide explains how things work. It isn't personal financial advice, and we don't recommend any provider or fund. For free, impartial help with pensions, try MoneyHelper.</p>

  <h2>Try it with your own numbers</h2>
  <p>Our <a href="${L('uk/money/savings-and-pension-growth-calculator/')}">savings and pension growth calculator</a> shows how your own payments could grow, with tax relief, your employer's money, charges and inflation, and what waiting ten years would cost you.</p>`,
  sources: ext('https://www.gov.uk/tax-on-your-private-pension/pension-tax-relief', 'gov.uk: tax relief on private pension contributions') + ext('https://www.litrg.org.uk/pensions/paying-pensions/pensions-auto-enrolment-workplace-pensions/pensions-auto-enrolment-contributions', 'LITRG: auto-enrolment minimum contributions, 2026/27 (8% total, 3% from your employer, on £6,240 to £50,270)') + ext('https://www.gov.uk/workplace-pensions', 'gov.uk: workplace pensions and who gets automatically enrolled') + ext('https://www.gov.uk/government/publications/the-charge-cap-guidance-for-trustees-and-managers-of-occupational-schemes/the-charge-cap-guidance-for-trustees-and-managers-of-occupational-schemes', 'gov.uk: the 0.75% charge cap on default funds') + ext('https://www.bankofengland.co.uk/monetary-policy/inflation', 'Bank of England: the 2% inflation target') + ext('https://www.gov.uk/find-pension-contact-details', 'gov.uk: Pension Tracing Service') + ext('https://www.moneyhelper.org.uk/en/pensions-and-retirement', 'MoneyHelper: free, impartial pensions guidance'),
  related: Object.assign(['savings-growth', 'pay-rise'], { heading: 'Work it out for yourself' })
});

// ---------- The £100,000 tax trap (9 December 2026) ----------
const TH = (o) => E.takeHome(o);
const trapRows = [100000, 105000, 110000, 115000, 120000, 125140].map((g) => [g, TH({ gross: g })]);
const t100 = TH({ gross: 100000 }), t110 = TH({ gross: 110000 }), t125 = TH({ gross: 125140 });
const keepTrap = (t125.net - t100.net) / (125140 - 100000);
const sac = TH({ gross: 110000, pensionPct: 10000 / 110000 * 100, sacrifice: true });
const sacCost = t110.net - sac.net;
const s100 = TH({ gross: 100000, scotland: true }), s110 = TH({ gross: 110000, scotland: true });
const pct = (x) => Math.round(x * 100) + '%';

export const trapGuide = guide({
  path: 'uk/guides/100k-tax-trap/', crumb: 'The £100,000 tax trap',
  published: '2026-12-09', reviewed: '9 December 2026',
  meta: '<span>Reviewed 9 December 2026</span><span>Tax rates for 2026/27</span><span>Examples, not advice</span>',
  title: 'The £100,000 tax trap explained: the 60% tax rate and how to avoid it | How Much Actually?',
  description: 'Why people earning between £100,000 and £125,140 keep only 38p of each extra pound, how it can cost you free childcare, and how pension contributions can win it back. Worked UK examples for 2026/27.',
  h1: 'The £100,000 tax trap, and how to get out of it',
  photo: 'photo-planning-1200', photoAlt: 'A couple going through their finances with a calculator and a laptop at a kitchen table',
  standfirst: `Earn between £100,000 and £125,140 and you keep only about ${Math.round(keepTrap * 100)}p of every extra pound. That's more tax on each extra pound than someone earning £200,000 pays. Cross £100,000 by a single pound and some parents can lose thousands in childcare help too. Here's how the trap works, and the simple, legal way most people get out of it.`,
  body: (L) => `
  <h2>The short version</h2>
  <p>Everyone gets a tax-free Personal Allowance of £12,570. Once your income goes over £100,000, you lose £1 of that allowance for every £2 you earn above it, until it's gone completely at £125,140. So on each extra £1 in that band, you pay 40p in higher-rate tax, plus another 20p because £0.50 of your allowance is now taxed too. That's 60% Income Tax, and with 2% National Insurance on top, you keep 38p.</p>
  <p>The thresholds are frozen until April 2031, so as pay rises, more people find themselves in this band every year.</p>

  <h2>What it looks like in pounds</h2>
  <table class="period-table num" style="max-width:640px"><caption class="sr-only">Take-home pay from £100,000 to £125,140, 2026/27, England, Wales and Northern Ireland</caption>
    <thead><tr><th scope="col">Salary</th><th scope="col">Personal Allowance left</th><th scope="col">Take-home a year</th></tr></thead>
    <tbody>${trapRows.map(([g, t]) => `<tr><td>${gbp(g)}</td><td>${gbp(t.allowance)}</td><td>${gbp(t.net)}</td></tr>`).join('')}</tbody></table>
  <p>Going from £100,000 to £125,140 is a pay rise of ${gbp(125140 - 100000)}. Your take-home goes up by just ${gbp(t125.net - t100.net)}, or ${pct(keepTrap)} of it. Above £125,140 you're back to keeping 53p in the pound, more than you kept in the trap.</p>
  <p class="hint">These figures are for England, Wales and Northern Ireland in 2026/27, for someone with no pension contributions or student loan. In Scotland the trap sits in the 45% band, so it's worse: going from £100,000 to £110,000 there adds only ${gbp(s110.net - s100.net)} to take-home pay.</p>

  <h2>The childcare cliff edge</h2>
  <p>For parents, there's a sharper drop. If either parent's adjusted net income is expected to be over £100,000, the family loses Tax-Free Childcare, worth up to £2,000 a year for each child, and in England the free hours of childcare for working parents too. It isn't tapered. A pound over the line and it all goes.</p>
  <p>For a family with two young children in nursery, that can easily be worth more than the whole pay rise that pushed them over. In Scotland, the 30 hours for three and four year olds don't depend on income, but Tax-Free Childcare still does.</p>

  <h2>What counts as "income"</h2>
  <p>The test isn't just your salary. It's your adjusted net income: your pay, bonuses and benefits in kind such as a company car, plus things like rent, savings interest and dividends. Then you take off certain pension contributions and Gift Aid donations. That last part is the key to getting out of the trap.</p>
  <p>It also means a one-off bonus can tip you over, even if your salary is below £100,000. If you're close to the line, it's worth checking before the end of the tax year on 5 April.</p>

  <h2>How people get out of it: pension contributions</h2>
  <p>Paying more into your pension brings your adjusted net income down, and with it your Personal Allowance comes back. Because you're getting relief at 60%, it's one of the best deals in the tax system.</p>
  <p>Take someone on £110,000 who asks their employer to swap £10,000 of salary for a £10,000 pension contribution, called salary sacrifice:</p>
  <table class="period-table num" style="max-width:560px"><caption class="sr-only">Salary sacrifice of £10,000 on a £110,000 salary</caption>
    <tbody><tr><td>Into their pension</td><td>${gbp(sac.pension)}</td></tr><tr><td>Fall in their take-home pay</td><td>${gbp(sacCost)}</td></tr><tr><td>Personal Allowance</td><td>${gbp(t110.allowance)} → ${gbp(sac.allowance)}</td></tr></tbody></table>
  <p>So ${gbp(sac.pension)} lands in their pension for a cost of ${gbp(sacCost)} in take-home pay. Every £1 in the pension costs them ${Math.round(sacCost / sac.pension * 100)}p. And if they have young children, their income is now back under £100,000, so their childcare help returns as well.</p>
  <p>If your employer doesn't offer salary sacrifice, paying into a personal pension works too. You get 20% added by your provider, and you claim the rest through Self Assessment. Gift Aid donations to charity bring your adjusted net income down in the same way.</p>

  <h2>Things to watch</h2>
  <ul>
    <li><strong>You can't spend it yet.</strong> Money in a pension is locked away until your late 50s. The minimum age rises from 55 to 57 in April 2028. Make sure you can manage on the lower take-home pay first.</li>
    <li><strong>Salary sacrifice is changing.</strong> From April 2029, only the first £2,000 a year sacrificed into a pension will be free of National Insurance. You'll still get the Income Tax saving, which is the big part, but the deal gets a little less generous.</li>
    <li><strong>A lower salary can affect other things.</strong> With salary sacrifice, your official salary falls. That can change how much a mortgage lender will offer, and benefits worked out from your salary, such as life cover or some sick pay. Check before you commit.</li>
    <li><strong>There's a limit on pension saving.</strong> Most people can put in up to £60,000 a year, including their employer's money, with tax relief. Most people in the trap are nowhere near it, but very high earners can have a lower limit.</li>
  </ul>
  <p class="hint">This guide explains how the rules work. It isn't personal tax or financial advice, and your own situation may be different. If you're unsure, a tax adviser or MoneyHelper's free pensions guidance can help.</p>

  <h2>Check your own numbers</h2>
  <p>Our <a href="${L('uk/money/pay-rise-take-home-calculator/')}">pay rise calculator</a> shows exactly what you'd keep from a rise or a bonus, and what a pension contribution does to it. If you get a car allowance, our <a href="${L('uk/car/car-cost-per-mile/')}">car cost calculator</a> has an option for the £100,000 band too. And to see what that extra pension money could grow into, try our <a href="${L('uk/money/savings-and-pension-growth-calculator/')}">savings and pension growth calculator</a>.</p>`,
  sources: ext('https://www.gov.uk/income-tax-rates/income-over-100000', 'gov.uk: Income Tax rates and the Personal Allowance on income over £100,000') + ext('https://www.gov.uk/government/publications/maintaining-income-tax-and-equivalent-national-insurance-contributions-thresholds-until-5-april-2031', 'gov.uk: thresholds frozen until 5 April 2031') + ext('https://www.gov.uk/tax-free-childcare/eligibility', 'gov.uk: Tax-Free Childcare eligibility, including the £100,000 limit') + ext('https://www.gov.uk/30-hours-free-childcare/eligibility', 'gov.uk: free childcare for working parents, eligibility') + ext('https://www.gov.uk/government/publications/changes-to-salary-sacrifice-for-pensions-from-april-2029', 'gov.uk: changes to salary sacrifice for pensions from April 2029') + ext('https://www.gov.uk/tax-on-your-private-pension/pension-tax-relief', 'gov.uk: tax relief on pension contributions') + ext('https://www.gov.uk/tax-on-your-private-pension/annual-allowance', 'gov.uk: the pension annual allowance'),
  related: Object.assign(['pay-rise', 'savings-growth'], { heading: 'Work it out for yourself' })
});

// ---------- Heating on all day? (9 December 2026) ----------
export const heatingGuide = guide({
  path: 'uk/guides/is-it-cheaper-to-leave-heating-on-all-day/', crumb: 'Heating on all day?',
  published: '2026-12-09', reviewed: '9 December 2026',
  meta: '<span>Reviewed 9 December 2026</span><span>Based on Energy Saving Trust advice</span>',
  title: 'Is it cheaper to leave the heating on all day? The answer, and the exceptions | How Much Actually?',
  description: "Is it cheaper to leave your heating on low all day or only when you need it? For most homes with a boiler, no. Here's why, the exceptions (including heat pumps), and what really saves money.",
  h1: 'Is it cheaper to leave the heating on all day?',
  photo: 'photo-home-heating-1200', photoAlt: 'A radiator warming a cosy living room',
  standfirst: "For most homes with a gas boiler, no. Heating your home only when you need it uses less energy than keeping it warm all day, even if the boiler works harder when it comes on. But there are a few important exceptions, including heat pumps. Here's the short version, the why, and what actually cuts the bill.",
  body: (L) => `
  <h2>The short answer</h2>
  <p>Your home loses heat all the time it's warmer inside than outside. The warmer it is, and the longer it stays warm, the more heat leaks out through the walls, windows and roof, and the more your boiler has to burn to replace it. Keep the house warm all day and you're paying to replace that lost heat all day. Let it cool while you're out or asleep, and it loses heat more slowly, because the gap between inside and outside is smaller.</p>
  <p>Yes, the boiler works hard for a while when it comes back on. But warming the house back up uses less energy than keeping it warm for all the hours you didn't need it. That's why the Energy Saving Trust, the UK's main source of independent energy advice, calls the idea that low-all-day is cheaper a myth.</p>

  <h2>Why it feels like it should be cheaper</h2>
  <p>Coming home to a cold house, the heating runs flat out for an hour and it feels like that must cost a fortune. And the walls and furniture take a while to warm through, so the room can feel chilly even when the air is warm. Both are real. They just don't outweigh hours of heat leaking out while nobody's home.</p>

  <h2>The exceptions</h2>
  <ul>
    <li><strong>Heat pumps.</strong> They work most efficiently running gently for long periods at a low temperature, rather than blasting heat in short bursts. With a heat pump, longer, lower heating is often the right way to run it. Follow your installer's advice.</li>
    <li><strong>Storage heaters.</strong> These charge up overnight on cheaper electricity and release heat through the day, so they're designed to work all day. The thing to manage is how much they charge, not when they're on.</li>
    <li><strong>Damp and condensation.</strong> In some homes, letting rooms get very cold lets condensation form on walls and windows. Keeping them from getting really cold can help. Ventilating and drying washing outdoors or with a dehumidifier helps more.</li>
    <li><strong>Keeping safe.</strong> If you or someone you live with is older, unwell or has young children, it matters more to stay warm than to save a few pounds. The usual advice is to keep the rooms you use at 18°C or more.</li>
    <li><strong>Away in a freeze.</strong> Leave the heating on a low or frost setting so pipes don't freeze. A burst pipe costs far more than the gas.</li>
  </ul>

  <h2>What actually cuts the bill</h2>
  <ul>
    <li><strong>Use a timer and a room thermostat.</strong> Have the heating come on shortly before you get up and before you get home, and go off when you leave or go to bed. That gives you the warmth without paying to heat an empty house.</li>
    <li><strong>Turn the thermostat down a degree.</strong> Going from 22°C to 21°C saves around £90 a year in a typical home, according to the Energy Saving Trust, and most people don't notice the difference.</li>
    <li><strong>Turn down the radiators in rooms you don't use,</strong> using the valves on each one, and keep their doors shut.</li>
    <li><strong>Lower your boiler's flow temperature.</strong> Many combi boilers are set hotter than they need to be. A lower setting lets a condensing boiler run more efficiently, and it costs nothing to change.</li>
    <li><strong>Close curtains at dusk</strong> and stop draughts under doors. Cheap, and it keeps the heat you've paid for.</li>
  </ul>

  <h2>Work out your own numbers</h2>
  <p>See how much heating costs in your home, and whether gas or electric heaters are cheaper for you, with our <a href="${L('uk/home-energy/gas-vs-electric-heating/')}">gas or electric heating calculator</a>. Our <a href="${L('uk/home-energy/home-running-costs/')}">home running costs calculator</a> shows how heating compares with everything else. And if your boiler is old, <a href="${L('uk/home-energy/is-a-new-boiler-worth-it/')}">see what a new one would save</a>, or <a href="${L('uk/home-energy/is-a-heat-pump-worth-it/')}">compare a heat pump</a>.</p>`,
  sources: ext('https://www.moneysavingexpert.com/utilities/energy-saving-myths/', "MoneySavingExpert: energy saving myths, including the Energy Saving Trust's answer on heating all day") + ext('https://www.which.co.uk/news/article/central-heating-wars-have-you-switched-off-yours-yet-aOHpY1P3kYZw', 'Which?: how to heat your home efficiently') + ext('https://www.moneysavingexpert.com/utilities/energy-saving-tips', 'MoneySavingExpert: energy saving tips, April 2026 (Energy Saving Trust: about £90 a year for 1°C lower)') + ext('https://www.islington.gov.uk/environment-and-energy/energy/energy-saving-guidance/no-cost-energy-saving-tips', 'Islington Council: no-cost energy saving tips, including keeping rooms at 18°C or more for vulnerable people'),
  related: Object.assign(['gas-vs-electric-heating', 'home-running-costs'], { heading: 'Work it out for your home' })
});

// ---------- Higher-rate pension tax relief (9 December 2026) ----------
const relMonthly = 200, relGross = relMonthly * 12 / 0.8, relExtra = relGross * 0.2, relAdd = relGross * 0.25;
export const reliefGuide = guide({
  path: 'uk/guides/claim-higher-rate-pension-tax-relief/', crumb: 'Higher-rate pension tax relief',
  published: '2026-12-09', reviewed: '9 December 2026',
  meta: '<span>Reviewed 9 December 2026</span><span>Rules for 2026/27</span><span>Examples, not advice</span>',
  title: 'Higher-rate taxpayer? How to claim the pension tax relief you may be owed | How Much Actually?',
  description: 'If you pay 40% or 45% tax and pay into a relief at source pension, you may be owed hundreds of pounds a year. How to check, how much, and how to claim, including up to four years back.',
  h1: 'Higher-rate taxpayer? You may be owed pension tax relief',
  photo: 'photo-savings-jar-1200', photoAlt: 'A glass jar full of pound coins next to an open notebook',
  standfirst: `If you pay tax at 40% or 45% and your pension takes your payments after tax, there's a good chance HMRC owes you money. Paying ${gbp(relMonthly)} a month in, that's about ${gbp(relExtra)} a year, and you can usually claim up to four years back. Here's how to tell if it applies to you, and how to claim before the 31 January Self Assessment deadline.`,
  body: (L) => `
  <h2>The short version</h2>
  <p>You get tax relief on pension payments at your top rate of Income Tax. Some pensions give you all of it automatically. Others, called "relief at source", only add the basic 20%. If you pay tax at a higher rate and you're in one of those, you have to claim the rest yourself. Plenty of people never do.</p>

  <h2>Does it apply to you?</h2>
  <p>It might if all of these are true:</p>
  <ul>
    <li>You pay Income Tax at 40% or 45% (or above 20% in Scotland).</li>
    <li>You pay into a pension from your own money, not only through salary sacrifice.</li>
    <li>That pension uses relief at source. All personal pensions and SIPPs do, and so do some big workplace schemes, including Nest.</li>
  </ul>
  <p><strong>How to tell from your payslip:</strong> if your pension payment comes off <em>before</em> tax is worked out, so your taxable pay is lower by that amount, you're in a "net pay" scheme and already get full relief. Nothing to do. If it comes off <em>after</em> tax, and your pension statement shows the provider adding 25% on top of what you paid, it's relief at source, and you may need to claim. If you're not sure, ask your HR team or pension provider which it is.</p>

  <h2>How much you could be owed</h2>
  <p>Say you pay ${gbp(relMonthly)} a month from your take-home pay into a relief at source pension. Your provider adds 20%, so ${gbp(relGross)} a year goes into your pension. As a higher-rate taxpayer you can claim a further 20% of that ${gbp(relGross)}:</p>
  <table class="period-table num" style="max-width:560px"><caption class="sr-only">Extra relief on ${gbp(relMonthly)} a month into a relief at source pension</caption>
    <thead><tr><th scope="col">Your top rate</th><th scope="col">Extra relief a year</th><th scope="col">Over four years</th></tr></thead>
    <tbody><tr><td>Higher rate (40%)</td><td>${gbp(relExtra)}</td><td>${gbp(relExtra * 4)}</td></tr><tr><td>Additional rate (45%)</td><td>${gbp(relAdd)}</td><td>${gbp(relAdd * 4)}</td></tr></tbody></table>
  <p>One catch: you only get the extra relief on as much of your pension payments as you paid higher-rate tax on. If only part of your income is over the higher-rate threshold, only that part counts.</p>
  <p>In Scotland the extra you can claim is 1% at the intermediate rate (21%), 22% at the higher rate (42%), 25% at the advanced rate (45%) and 28% at the top rate (48%).</p>

  <h2>How to claim</h2>
  <p><strong>If you fill in a Self Assessment tax return,</strong> put the total that went into your pension, including the 20% your provider added (the ${gbp(relGross)} in our example, not the ${gbp(relMonthly * 12)} you paid), in the pension section of your tax return. HMRC works out the extra relief. The deadline for the 2025/26 return is 31 January 2027.</p>
  <p><strong>If you don't do Self Assessment,</strong> you can claim online through gov.uk, by phone or by letter. You'll need your National Insurance number, your pension details and what you paid in each year.</p>
  <p><strong>Backdating:</strong> you can usually claim for the past four tax years. Claims for 2022/23 have to reach HMRC by 5 April 2027, so if you've never claimed, it's worth doing now before that year drops off.</p>
  <p>The extra relief comes back to you as a tax refund or a lower tax bill, not into your pension. If you want it working for your retirement, you can pay it into your pension yourself, and that payment gets tax relief too.</p>

  <h2>Things to watch</h2>
  <ul>
    <li>If your income is over £100,000, pension payments can also win back some of your Personal Allowance, which is worth even more. Our guide to <a href="${L('uk/guides/100k-tax-trap/')}">the £100,000 tax trap</a> explains how.</li>
    <li>There's a limit on how much you can pay into pensions each year with tax relief. For most people it's £60,000, including your employer's payments, though it can be lower for very high earners.</li>
    <li>Keep your pension statements and payslips. HMRC may ask how you worked out the figures.</li>
  </ul>
  <p class="hint">This guide explains how the rules work. It isn't personal tax advice. If your situation is complicated, a tax adviser can help, and MoneyHelper gives free pensions guidance.</p>

  <h2>See what it adds up to</h2>
  <p>Our <a href="${L('uk/money/savings-and-pension-growth-calculator/')}">savings and pension growth calculator</a> shows what your pension could grow to, and what it really costs you at a higher rate of tax once you've claimed your relief. For why it pays to start early, read our guide to <a href="${L('uk/guides/compound-interest-start-early/')}">compound interest</a>.</p>`,
  sources: ext('https://www.gov.uk/tax-on-your-private-pension/pension-tax-relief', 'gov.uk: tax relief on private pension contributions, including claiming above 20%') + ext('https://www.gov.uk/guidance/claim-tax-relief-on-your-private-pension-payments', 'gov.uk: claim tax relief on your private pension payments (without Self Assessment)') + ext('https://www.gov.uk/self-assessment-tax-returns/deadlines', 'gov.uk: Self Assessment deadlines') + ext('https://www.which.co.uk/news/article/5-questions-for-pension-savers-filing-their-2024-25-tax-return-axOyu4F72qwb', 'Which?: questions for pension savers filing a tax return, including backdating four years') + ext('https://www.ajbell.co.uk/news/40-taxpayers-urged-claim-pension-perk-hmrc-acts-net-pay-anomaly', 'AJ Bell: how to tell net pay from relief at source, and Nest using relief at source') + ext('https://www.gov.uk/tax-on-your-private-pension/annual-allowance', 'gov.uk: the pension annual allowance'),
  related: Object.assign(['savings-growth', 'pay-rise'], { heading: 'Work it out for yourself' })
});

export const guidesIndex = page({
  path: 'uk/guides/', title: 'UK money guides: energy bills, heating, tax and pensions | How Much Actually?', description: 'Plain-English guides with real figures: the January 2027 price cap rise, whether to leave the heating on, the £100k tax trap and claiming pension tax relief. Each links to a free calculator.', active: 'guides',
  crumbs: [['Home', 'uk/'], ['Guides', 'uk/guides/']],
  body: (L) => `<div class="wrap" style="padding-bottom:40px"><h1 class="calc-h1">Guides</h1><p class="hero-lede">Short, plain-English guides to the costs people are asking about right now. Each one links to a calculator, so you can check your own numbers.</p>
    <div class="grid grid-2" style="margin-top:24px">
      <a class="card guide-card" href="${L('uk/guides/claim-higher-rate-pension-tax-relief/')}"><img src="${L('assets/img/photo-savings-jar-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Money</span><h3>Higher-rate taxpayer? You may be owed pension tax relief</h3><p>How to check if you're missing out, how much it could be, and how to claim up to four years back before the 31 January deadline.</p><div class="guide-meta">5 min read · Reviewed 9 December 2026</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/is-it-cheaper-to-leave-heating-on-all-day/')}"><img src="${L('assets/img/photo-home-heating-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag red">Bills</span><h3>Is it cheaper to leave the heating on all day?</h3><p>For most homes, no. Why, the exceptions (including heat pumps), and what really cuts your heating bill.</p><div class="guide-meta">4 min read · Reviewed 9 December 2026</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/100k-tax-trap/')}"><img src="${L('assets/img/photo-planning-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Money</span><h3>The £100,000 tax trap, and how to get out of it</h3><p>Why you keep only 38p of each extra pound between £100,000 and £125,140, the childcare cliff edge, and how pension contributions win it back.</p><div class="guide-meta">6 min read · Reviewed 9 December 2026</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/compound-interest-start-early/')}"><img src="${L('assets/img/photo-compound-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Money</span><h3>Compound interest: why starting early matters so much</h3><p>How your money grows on its growth, why waiting ten years can nearly halve a pension, and how tax relief and your employer give you a head start.</p><div class="guide-meta">6 min read · Reviewed 9 December 2026</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/january-2027-energy-price-cap/')}"><img src="${L('assets/img/photo-smart-meter-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag red">Bills</span><h3>January's energy price rise, explained</h3><p>What's changing, who it affects, and the things you can still do about it.</p><div class="guide-meta">5 min read · Reviewed ${REVIEWED}</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/cost-of-cooking-christmas-dinner/')}"><img src="${L('assets/img/photo-kitchen-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag orange">December</span><h3>What does Christmas dinner cost to cook?</h3><p>We worked it out for a family of six, on an electric cooker and a gas one, plus the lights.</p><div class="guide-meta">4 min read · Reviewed ${REVIEWED}</div></div></a>
    </div></div>`
});
