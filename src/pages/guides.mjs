import { page, relatedCard, CHECKED, SITE, ogSlug, signup, field, dated } from '../lib/layout.mjs';
import { exTable } from '../lib/tables.mjs';
import { GUIDE_INDEX } from '../data/calculators.mjs';
import { nextSteps } from '../data/next.mjs';
import { createRequire } from 'node:module';
import { CAR_EX, carEx } from './calculators5.mjs';
import { PPM, GYM_EX, GYM_PRICES, WHICH_GYMS, JOB_EX } from './calculators8.mjs';
import { NURSERY_EX } from './calculators11.mjs';

const REVIEWED = '5 December 2026';
const article = (path, headline, description, published = '2026-12-05') => ({ '@type': 'Article', '@id': SITE + path + '#article', headline, description, datePublished: published, dateModified: '%%UPDATED%%', inLanguage: 'en-GB', mainEntityOfPage: { '@id': SITE + path + '#page' }, image: SITE + 'assets/og/' + ogSlug(path) + '.png', author: { '@id': SITE + '#org' }, publisher: { '@id': SITE + '#org' } });

// Every guide registers itself here, so build.mjs publishes it and adds it to the sitemap without a hand-kept list
export const GUIDE_PAGES = {};
function guide({ scripts = [], festive = false, path, crumb, title, description, h1, standfirst, photo, photoAlt, body, related, sources, published, reviewed = REVIEWED, meta }) {
  return (GUIDE_PAGES[path] = page({
    path, title, description, active: 'guides', festive, scripts,
    crumbs: [['Home', 'uk/'], ['Guides', 'uk/guides/'], [crumb, path]],
    jsonld: article(path, h1, description, published), ogType: 'article', ogHeadline: h1, ogKicker: 'Guide',
    body: (L) => `<article class="wrap prose guide" style="padding-bottom:40px">
      <h1 class="calc-h1">${h1}</h1>
      <p class="hero-lede">${standfirst}</p>
      <div class="page-meta">${meta || `<span>Reviewed ${reviewed}</span><span>Rates checked ${CHECKED}</span>`}</div>
      ${photo ? `<picture><source media="(max-width: 700px)" srcset="${L('assets/img/' + photo.replace(/-1200$/, '-720') + '.webp')}"><img class="guide-photo" src="${L('assets/img/' + photo + '.webp')}" alt="${photoAlt}" width="1200" height="675" fetchpriority="high"></picture>` : ''}
      ${body(L)}
      ${path === 'uk/guides/january-2027-energy-price-cap/' ? signup(L, 'january-guide') : ''}
      ${nextSteps(L, path)}
      <h2>Sources</h2><ul>${sources}</ul>
      <h2>${related.heading || 'Work it out for your home'}</h2>
      <div class="grid grid-2" style="margin-top:8px">${related.map((id) => relatedCard(L, id)).join('')}</div>
    </article>`
  }));
}
const ext = (href, text) => `<li><a href="${href}" rel="noopener">${text}</a></li>`;

export const janGuide = guide({
  path: 'uk/guides/january-2027-energy-price-cap/', crumb: 'January 2027 price cap',
  title: "Energy price cap January 2027: new rates per kWh, explained",
  description: 'Prices rose 26% on 1 January 2027. Electricity went up to 32.69p per kWh and gas to 10.96p. What it means for your bill, who it affects and what you can still do.',
  h1: "January's energy price rise, explained",
  standfirst: "On 1 January, energy prices for most homes went up by about a quarter. If you're on a fixed deal, nothing changes until it ends. If you're not, there are still a few things you can do, and the first is to work out your own figure.",
  photo: 'photo-energy-bill-family-1200', photoAlt: 'Three generations of a family reading an energy bill together in their kitchen, with a smart meter display on the worktop',
  body: (L) => `
  <h2>What's changed</h2>
  <p>Ofgem, the energy regulator, sets a limit on what suppliers can charge for each unit of energy, and for the daily standing charge, if you're on a standard variable tariff. That limit is the price cap. From 1 January to 31 March 2027 it's 26% higher than it was in the autumn for a typical home that has gas and electricity and pays by Direct Debit.</p>
  <table class="period-table num" style="max-width:620px"><caption class="sr-only">GB average price cap rates, Direct Debit</caption>
    <thead><tr><th scope="col">GB average, Direct Debit</th><th scope="col">Oct–Dec 2026</th><th scope="col">Jan–Mar 2027</th></tr></thead>
    <tbody><tr><td>Electricity, per kWh</td><td>26.32p</td><td>32.69p</td></tr><tr><td>Electricity, per day</td><td>54.83p</td><td>54.77p</td></tr>
    <tr><td>Gas, per kWh</td><td>7.97p</td><td>10.96p</td></tr><tr><td>Gas, per day</td><td>29.68p</td><td>29.65p</td></tr>
    <tr><td>Typical yearly bill</td><td>£1,723</td><td>£2,166</td></tr></tbody></table>
  <h2>How much did electricity go up in January?</h2>
  <p>Electricity went up from 26.32p to 32.69p per kWh, a rise of 24% on the unit price. Because the daily standing charge stayed almost the same, a typical home's electricity bill went up by about 19%, from around £858 to £1,017 a year.</p>
  <p>Gas went up more. The unit price rose from 7.97p to 10.96p per kWh, 38% higher, and a typical home's gas bill went up by about 33%, from around £866 to £1,149 a year.</p>
  <p>All of the rise is in the price per unit. The daily standing charges hardly changed, which means the more energy you use, the more the rise costs you.</p>
  <h2>Why your bill could be higher or lower than £2,166</h2>
  <p>It's easy to read "£2,166" and think that's what your bill will be. It's what a typical home would pay over a year at January's prices, using 2,500 kWh of electricity and 9,500 kWh of gas. If you use more, you'll pay more, and if you use less, you'll pay less. Prices also vary a little by region and by how you pay. Prepayment prices per unit are slightly lower than Direct Debit, and paying when the bill arrives costs a bit more.</p>
  <h2>Who it affects</h2>
  <p>If you're on a standard variable tariff, which is where you end up if you've never switched or your fixed deal has ended, your prices changed on 1 January.</p>
  <p>If you're on a fixed deal, nothing changes until it ends. It's worth checking the end date, though, because that's when you'll move onto the capped prices.</p>
  <p>The price cap doesn't cover Northern Ireland, so if you live there, check with your supplier for its prices.</p>
  <h2>VAT</h2>
  <p>Gas has 5% VAT on it, and that's already included in the prices above. Electricity on the price cap has no VAT at all from 1 October 2026 to 30 June 2027.</p>
  <h2>What you can still do</h2>
  <p>First, find out what it means for you rather than an average home. Put your yearly use, your area and how you pay into the <a href="${L('uk/home-energy/energy-bill-increase/')}">bill increase calculator</a>. It takes a minute, and then you're working with a real number.</p>
  <p>Next, see whether a fixed deal would help. Fixing locks in your prices, but it only saves you money if the price cap ends up higher than your fix. The <a href="${L('uk/home-energy/fixed-vs-variable-energy/')}">fixed or variable calculator</a> shows you how much prices would need to rise for it to pay off.</p>
  <p>Then look at where your money goes. In most homes it's heating, drying clothes and hot water that cost the most, far more than lights or <a href="${L('uk/home-energy/device-charging-cost/')}">phone and iPad chargers</a>. <a href="${L('uk/home-energy/home-running-costs/')}">See what costs most in yours</a>.</p>
  <p>And if you're worried about paying, please don't wait. Get in touch with your supplier early and ask about a payment plan or any help they offer. Citizens Advice can help too, for free.</p>
  <h2>Would a low standing charge tariff help?</h2>
  <p>Some suppliers are now offering tariffs with a low or no daily standing charge, in exchange for a higher price for each unit. They suit homes that use little energy, like small flats, because the standing charge is a big part of their bill. Most other homes end up paying more, and with January's rise all in the unit price, a higher unit rate costs more than it did. Put your yearly use and the prices you're offered into our <a href="${L('uk/home-energy/low-standing-charge-tariff/')}">low standing charge calculator</a> to see which side of the line you're on.</p>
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
  standfirst: "Less than you might think. A full roast for six costs about £2.28 to cook on an electric cooker, and about 82p on gas, at the prices that apply on Christmas Day. The oven does most of the damage, so that's where the savings are.",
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
  <p>To be fair, the energy is a tiny part of what Christmas dinner costs. The turkey costs a lot more than cooking it, so the shopping is the place to save.</p>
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
// £100 a month to 65, starting at 25, 35, 45 and 55: [age, years, paid in, pot, pot in today's money at 2% inflation]
const starts = [25, 35, 45, 55].map((a) => { const o = { monthly: 100, years: 65 - a }; const r = G(o); return [a, 65 - a, r.paid, r.pot, G({ ...o, inflationPct: 2, real: true }).pot]; });
// £25 a month from birth to 18, then left alone until 65
const JISA = 25, at18 = G({ monthly: JISA, years: 18 }), jisa65 = G({ start: at18.pot, years: 47 }).pot;
const at18Today = at18.pot / 1.02 ** 18, jisa65Today = jisa65 / 1.02 ** 65;
// Starting at 55 and paying in more, for ten years
const late300 = G({ monthly: 300, years: 10 });
const late = starts[3];
const latePension = G({ monthly: 100, years: 10, pension: true, taxRatePct: 20 });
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
  published: '2026-12-09', reviewed: '24 December 2026',
  meta: '<span>Reviewed 24 December 2026</span><span>Pension and ISA rules for 2026/27</span><span>Examples, not advice</span>',
  title: 'The power of compound interest: start early, but it is never too late | How Much Actually?',
  description: 'How compound interest works, why ten years can halve your pension, and how tax relief and your employer give a pension a head start. Plain English, with worked UK examples.',
  h1: "The power of compound interest: start early, but it's never too late",
  photo: 'photo-compound-1200', photoAlt: 'Stacks of pound coins growing taller from left to right on a wooden table',
  standfirst: `It's the thing a lot of us wish we'd been told in our twenties. Put £100 a month away from 25 and you could have about ${gbp(starts[0][3])} by 65, having paid in ${gbp(starts[0][2])}. Start at 55 and ten years still turns ${gbp(late[2])} into about ${gbp(late[3])}. Early is best, but late is a lot better than never.`,
  body: (L) => `
  <h2>The short version</h2>
  <p>Compound interest means your money earns growth, and then that growth earns growth of its own. It's slow at first, so slow you'll barely notice. But give it twenty or thirty years and the growth on earlier growth becomes the biggest part of what you've got. That's why the most powerful thing you have isn't a big salary or a clever fund. It's time.</p>

  <h2>How it works, with £1,000</h2>
  <p>Say you put £1,000 somewhere that grows by 5% a year, and you leave it alone. After a year you've got £1,050. The next year, the 5% is on £1,050, not £1,000, so you gain £52.50 rather than £50. It doesn't sound like much. Keep going, though, and it adds up:</p>
  <table class="period-table num" style="max-width:520px"><caption class="sr-only">£1,000 growing at 5% a year</caption>
    <thead><tr><th scope="col">After</th><th scope="col">Worth</th><th scope="col">Of which, growth</th></tr></thead>
    <tbody>${lump.map(([y, v]) => `<tr><td>${y} year${y > 1 ? 's' : ''}</td><td>${gbp(v)}</td><td>${gbp(v - 1000)}</td></tr>`).join('')}</tbody></table>
  <p>In the first ten years it grows by about ${gbp(lump[1][1] - 1000)}. In the last ten, from year 20 to year 30, it grows by about ${gbp(lump[3][1] - lump[2][1])}. Same money, same rate. The only difference is time.</p>
  <p class="hint">We've used 5% a year to keep the maths simple. It's an example, not a forecast. Cash savings often pay less, and investments go up and down, sometimes a lot.</p>

  <h2>What starting age does to it</h2>
  <p>Now imagine four people who each put £100 a month away until they're 65, all growing at 5% a year with 0.5% taken off in charges. The only difference is when they start.</p>
  <div class="table-scroll"><table class="period-table num" style="max-width:660px"><caption class="sr-only">£100 a month until 65, by starting age</caption>
    <thead><tr><th scope="col">Starts at</th><th scope="col">Pays in</th><th scope="col">Could have at 65</th><th scope="col">In today's money</th></tr></thead>
    <tbody>${starts.map(([a, y, paid, pot, real]) => `<tr><td>${a} (${y} years)</td><td>${gbp(paid)}</td><td>${gbp(pot)}</td><td>${gbp(real)}</td></tr>`).join('')}</tbody></table></div>
  <p>The person who starts at 25 pays in ${gbp(starts[0][2] - starts[1][2])} more than the one who starts at 35, but ends up with about ${gbp(starts[0][3] - starts[1][3])} more. Almost all of that extra is growth on the money they put in during their twenties, which had ten more years to compound.</p>
  <p class="hint">"Today's money" allows for prices rising by 2% a year, so you can picture what it would buy.</p>

  <h2>Starting from birth</h2>
  <p>Nobody has more time than a baby. Say you put ${gbp(JISA)} a month into a Junior ISA from the day your child is born until they turn 18. You'd pay in ${gbp(at18.paid)}, and with the same 5% growth and 0.5% charges it could be worth about ${gbp(at18.pot)} on their 18th birthday, or about ${gbp(at18Today)} in today's money.</p>
  <p>Then suppose they leave it alone and never add another penny. By 65 it could be about ${gbp(jisa65)}. Prices will have gone up a lot over 65 years, so that's more like ${gbp(jisa65Today)} in today's money, but it's still far more than the ${gbp(at18.paid)} you put in.</p>
  <p>You can pay up to £9,000 a year into a child's Junior ISA in 2026/27, and there's no tax on the growth. Only a parent or guardian can open one, but anyone can pay in, so it's a good answer when grandparents ask what to get. Bear in mind that the money belongs to the child. They can't take it out until they're 18, and after that it's theirs to spend as they like.</p>

  <p>Try your own figures in our <a href="${L('uk/money/junior-isa-calculator/')}">Junior ISA calculator</a>, or read <a href="${L('uk/guides/junior-isa-explained/')}">Junior ISAs explained</a>.</p>

  <h2>Why it's never too late</h2>
  <p>If you're in your forties or fifties, it's easy to look at that table and feel you've missed it. You haven't. Ten years is still long enough for compounding to do something useful. Starting at 55, £100 a month could turn ${gbp(late[2])} into about ${gbp(late[3])} by 65. That's about ${gbp(late[3] - late[2])} you wouldn't have had.</p>
  <p>A pension can do more over the same ten years. If you pay basic-rate tax, tax relief turns £100 from your pocket into £125 in your pension, so the same £100 a month could reach about ${gbp(latePension.pot)}. You'd usually pay some tax when you take it out, and you can't touch it until you reach the minimum pension age.</p>
  <p>Later on, you may also be able to put more in, because the mortgage is smaller or the kids have left home. At £300 a month, the same ten years could give you about ${gbp(late300.pot)} from ${gbp(late300.paid)} paid in. And 65 doesn't have to be the finish line. Money you don't need straight away can carry on growing.</p>
  <p>With less time, there's less room to recover from a bad year in the markets, so think about when you'll need the money before you choose where to put it. If you've got expensive debt, like a credit card, clearing that usually comes first.</p>
  <p>You can't go back and start at 25. But next to starting next year, starting now wins at any age.</p>

  <h2>Why a pension gets a head start</h2>
  <p>A pension grows in exactly the same way, but two things put more money in before any growth happens at all.</p>
  <p><strong>Tax relief.</strong> The government adds back the Income Tax you paid on what you put in. In many schemes, every £80 you pay becomes £100 in your pension straight away. If you pay tax at 40% or 45%, you can claim even more back through your tax return, so £100 in your pension can cost you as little as £60 or £55. In some workplace schemes it's taken before tax instead, which works out the same.</p>
  <p><strong>Your employer.</strong> If you're 22 or over, under State Pension age and earn at least £10,000 a year, your employer has to put you in a workplace pension and pay in too. Together you must pay at least 8% of your pay between £6,240 and £50,270, and at least 3% of that has to come from your employer.</p>
  <p>On a £30,000 salary, the minimum looks like this:</p>
  <table class="period-table num" style="max-width:560px"><caption class="sr-only">Minimum workplace pension payments on £30,000</caption>
    <tbody><tr><td>From your take-home pay</td><td>${gbp(empNet)} a month</td></tr><tr><td>Tax relief</td><td>${gbp(empGross - empNet)} a month</td></tr><tr><td>From your employer</td><td>${gbp(er)} a month</td></tr><tr class="total-row"><td>Into your pension</td><td>${gbp(empNet + (empGross - empNet) + er)} a month</td></tr></tbody></table>
  <p>So every pound that leaves your pay puts about two in your pension. Keep that up for 35 years at our example 5% growth, and it could grow to about ${gbp(ae.pot)}, from ${gbp(ae.paid)} out of your own pocket. In today's money, allowing for 2% inflation a year, that's about ${gbp(ae2.pot)}.</p>
  <p>That's also why opting out of a workplace pension is usually such an expensive decision. You don't just lose your own payments. You lose your employer's money and the tax relief too, and all the growth they'd have earned.</p>
  <p>Many employers pay more than the minimum, and some will match extra payments you make up to a limit. If yours does, it's worth finding out. It's the closest thing to free money most people will ever be offered.</p>

  <h2>What slows it down</h2>
  <p><strong>Charges.</strong> A charge of 0.5% or 1.5% a year sounds tiny either way. But it comes off every year, including off the growth from every year before. Over 35 years, £100 a month with 1.5% charges could end up about ${gbp(fee05.pot - fee15.pot)} smaller than with 0.5% (${gbp(fee15.pot)} rather than ${gbp(fee05.pot)}). For workplace pensions, the default fund's charges are capped at 0.75% a year, which helps. If you've picked your own funds or have an older pension, it's worth checking what you pay.</p>
  <p><strong>Inflation.</strong> Prices rise, so a pound in 35 years will buy less than a pound today. The ${gbp(fee05.pot)} in our example would buy about what ${gbp(real35.pot)} buys now, if inflation averages 2% a year, the Bank of England's target. It's still a big number. It's just smaller than it looks.</p>
  <p><strong>The ups and downs.</strong> Real growth isn't a smooth 5% a year. Some years investments fall, sometimes sharply. Over long periods, shares have usually beaten cash, but there's no guarantee, and the value can go down as well as up. Time helps here too: the longer you have, the more chance there is to ride out a bad patch.</p>

  <h2>Where the money could come from</h2>
  <p>It doesn't have to be a big sum. A £3.80 coffee five days a week comes to about £${Math.round(3.8 * 5 * 52 / 12)} a month. Saved instead, with the same 5% growth and 0.5% charges, that could be worth about ${gbp(G({ monthly: 3.8 * 5 * 52 / 12, years: 10 }).pot)} after ten years. See what your own habits add up to with <a href="${L('uk/money/what-would-i-save-if-i-quit/')}">What would I save if I quit?</a></p>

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
  sources: ext('https://www.gov.uk/tax-on-your-private-pension/pension-tax-relief', 'gov.uk: tax relief on private pension contributions') + ext('https://www.litrg.org.uk/pensions/paying-pensions/pensions-auto-enrolment-workplace-pensions/pensions-auto-enrolment-contributions', 'LITRG: auto-enrolment minimum contributions, 2026/27 (8% total, 3% from your employer, on £6,240 to £50,270)') + ext('https://www.gov.uk/workplace-pensions', 'gov.uk: workplace pensions and who gets automatically enrolled') + ext('https://www.gov.uk/government/publications/the-charge-cap-guidance-for-trustees-and-managers-of-occupational-schemes/the-charge-cap-guidance-for-trustees-and-managers-of-occupational-schemes', 'gov.uk: the 0.75% charge cap on default funds') + ext('https://www.gov.uk/junior-individual-savings-accounts', 'gov.uk: Junior ISAs, the £9,000 limit for 2026/27 and who can take the money out') + ext('https://www.bankofengland.co.uk/monetary-policy/inflation', 'Bank of England: the 2% inflation target') + ext('https://www.gov.uk/find-pension-contact-details', 'gov.uk: Pension Tracing Service') + ext('https://www.moneyhelper.org.uk/en/pensions-and-retirement', 'MoneyHelper: free, impartial pensions guidance'),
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
  photo: 'photo-single-parent-1200', photoAlt: 'A mum working at her laptop at home while her son does his homework beside her',
  standfirst: `Earn between £100,000 and £125,140 and you keep only about ${Math.round(keepTrap * 100)}p of every extra pound. That's more tax on each extra pound than someone earning £200,000 pays. Cross £100,000 by a single pound and some parents can lose thousands in childcare help too. There's a simple, legal way out, and for most people it's paying more into a pension.`,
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
  <p>For a family with two young children in nursery, that can easily be worth more than the whole pay rise that pushed them over. In Scotland, the 30 hours for three and four year olds don't depend on income, but Tax-Free Childcare still does. Our <a href="${L('uk/money/nursery-costs-calculator/')}">nursery costs calculator</a> shows what you'd lose in England, and how much extra pension would bring you back under.</p>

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
  <p>Our <a href="${L('uk/money/pay-rise-take-home-calculator/')}">pay rise calculator</a> shows exactly what you'd keep from a rise or a bonus, and what a pension contribution does to it. If you get a car allowance, our <a href="${L('uk/car/company-car-or-allowance/')}">company car or allowance calculator</a> takes the £100,000 band into account too. And to see what that extra pension money could grow into, try our <a href="${L('uk/money/savings-and-pension-growth-calculator/')}">savings and pension growth calculator</a>.</p>`,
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
  standfirst: "For most homes with a gas boiler, no. Heating your home only when you need it uses less energy than keeping it warm all day, even if the boiler works harder when it comes on. Heat pumps are the main exception, and there are a few others.",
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
  <p>Heating is where the money is. Unplugging small things makes very little difference: <a href="${L('uk/home-energy/device-charging-cost/')}">charging an iPad or phone</a> costs about a penny or less a time.</p>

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
  h1: 'How to claim higher-rate pension tax relief, and how much you could be owed',
  photo: 'photo-pension-couple-1200', photoAlt: 'A couple going through their pension paperwork together at a table',
  standfirst: `If you pay tax at 40% or 45% and your pension takes your payments after tax, there's a good chance HMRC owes you money. Paying ${gbp(relMonthly)} a month in, that's about ${gbp(relExtra)} a year, and you can usually claim up to four years back. One look at your payslip should tell you. If you claim through Self Assessment, the deadline is 31 January.`,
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

// ---------- State Pension tax, 2027/28 ----------
const SP = E.PENSION_TAX;
const spT = (o) => E.statePensionTax({ statePension: SP.fullNewSP, ...o });
const sp0 = spT({}), sp150 = spT({ savings: 150 }), sp500 = spT({ savings: 500 }), sp3k = spT({ otherPension: 3000 });
const spFullPta = SP.ptaRate * (SP.fullNewSP - SP.personalAllowance);
const spLimit = SP.fullNewSP + spFullPta * SP.ptaTaper;
const gbp2 = (n) => '£' + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const spGuide = guide({
  path: 'uk/guides/state-pension-tax-2027/', crumb: 'Tax on the State Pension',
  published: '2026-12-13', reviewed: '13 December 2026',
  meta: '<span>Reviewed 13 December 2026</span><span>Rules for 2027/28</span><span>Examples, not advice</span>',
  title: 'Will I pay tax on my State Pension from April 2027? The Pension Tax Allowance explained',
  description: `From April 2027 the full new State Pension (${gbp2(SP.fullNewSP)}) is above the £12,570 tax-free allowance. Who will pay tax, how the new Pension Tax Allowance works, and worked examples.`,
  h1: 'Will I pay tax on my State Pension from April 2027?',
  photo: 'photo-retired-couple-1200', photoAlt: 'A retired couple smiling on a sofa at home with mugs of tea',
  standfirst: `From April 2027 the full new State Pension goes above the amount you can earn tax-free for the first time. If it's your only income, you still won't pay tax, because a new Pension Tax Allowance cancels it out. But even a small private pension, or a few hundred pounds of savings interest, can mean a tax bill.`,
  body: (L) => `
  <h2>The short version</h2>
  <ul>
    <li>The full new State Pension will be ${gbp2(SP.fullNewSP)} a year from April 2027. The tax-free Personal Allowance stays at ${gbp(SP.personalAllowance)}.</li>
    <li>On the State Pension alone, that would mean ${gbp2(sp0.before)} of tax. The new Pension Tax Allowance wipes it out, so you pay nothing.</li>
    <li>The allowance shrinks as your other income goes up, and it's gone once your total income reaches about ${gbp(spLimit)}.</li>
    <li>Above that, you pay tax at 20% on everything over ${gbp(SP.personalAllowance)}, like anyone else.</li>
  </ul>

  <h2>Why this is happening now</h2>
  <p>The Personal Allowance has been frozen at ${gbp(SP.personalAllowance)} and stays there until 2031. The State Pension goes up every April. In April 2027 it overtakes the allowance, so for the first time, someone with nothing but the full new State Pension would owe Income Tax. The government brought in the Pension Tax Allowance so that they don't.</p>

  <h2>How the Pension Tax Allowance works</h2>
  <p>It takes up to ${gbp2(spFullPta)} off your tax bill. That's exactly the tax you'd otherwise pay on the full new State Pension: 20% of the gap between ${gbp2(SP.fullNewSP)} and ${gbp(SP.personalAllowance)}.</p>
  <p>For every £3 your total income goes over ${gbp2(SP.fullNewSP)}, the allowance falls by £1. So it shrinks quickly, and it's gone at about ${gbp(spLimit)}. Total income means everything: pensions, earnings, rent and savings interest, including interest that isn't taxed itself.</p>
  <p>You don't need to claim it. HMRC applies it if you're over State Pension age and your income qualifies. It can't be passed to a husband, wife or civil partner.</p>

  <h2>Four examples</h2>
  <table class="period-table num" style="max-width:640px"><caption class="sr-only">Tax in 2027/28 for someone on the full new State Pension</caption>
    <thead><tr><th scope="col">Full new State Pension plus…</th><th scope="col">Tax before the allowance</th><th scope="col">Tax to pay</th></tr></thead>
    <tbody>
      <tr><td>Nothing else</td><td>${gbp2(sp0.before)}</td><td>${gbp2(sp0.tax)}</td></tr>
      <tr><td>£150 of savings interest</td><td>${gbp2(sp150.before)}</td><td>${gbp2(sp150.tax)}</td></tr>
      <tr><td>£500 of savings interest</td><td>${gbp2(sp500.before)}</td><td>${gbp2(sp500.tax)}</td></tr>
      <tr><td>A £3,000 private pension</td><td>${gbp2(sp3k.before)}</td><td>${gbp2(sp3k.tax)}</td></tr>
    </tbody></table>
  <p>The savings examples catch people out. The interest itself is tax-free, thanks to the savings allowances, but it still counts towards your total income. That shrinks or removes the Pension Tax Allowance, so you pay tax on your State Pension instead.</p>

  <h2>How you'll pay</h2>
  <p>If you have a workplace or private pension, HMRC usually takes the tax on your State Pension through that pension's tax code, so it comes out bit by bit and you may not notice. If the State Pension is your main income and HMRC can't collect it that way, it usually sends a letter called a Simple Assessment after the tax year ends, telling you what you owe and when to pay. If the Pension Tax Allowance cancels all your tax, you won't get one.</p>
  <p>Check any Simple Assessment letter against your own figures. If something looks wrong, you can ask HMRC to look again.</p>

  <h2>Ways to pay less</h2>
  <ul>
    <li><strong>Move savings into a cash ISA.</strong> ISA interest doesn't count towards your total income at all, so it can't reduce your Pension Tax Allowance. The cash ISA limit is staying at £20,000 a year.</li>
    <li><strong>Think about when you take a private pension.</strong> Drawing it in smaller amounts, or in years when your other income is lower, can keep more of it in the lower tax bands. A pension's tax-free lump sum doesn't count as income.</li>
    <li><strong>Claim what you're owed.</strong> If you or your partner don't use all your Personal Allowance, the Marriage Allowance can move part of it across and save up to £252 a year, if neither of you pays higher-rate tax.</li>
  </ul>
  <p class="hint">This guide explains how the rules work. It isn't personal tax advice. MoneyHelper and Age UK give free guidance on pensions and tax in retirement.</p>

  <h2>Check your own figures</h2>
  <p>Put your State Pension and any other income into our <a href="${L('uk/money/state-pension-tax-calculator/')}">State Pension tax calculator</a> to see what you'd pay in 2027/28. If you have savings outside an ISA, our <a href="${L('uk/money/savings-tax-calculator/')}">savings tax calculator</a> shows how much of the interest is taxed.</p>`,
  sources: ext('https://www.gov.uk/government/publications/pension-tax-allowance-explainer/pension-tax-allowance-explainer', 'gov.uk: Pension Tax Allowance explainer, 2027/28 figures and worked examples') + ext('https://www.gov.uk/new-state-pension/what-youll-get', "gov.uk: the new State Pension, what you'll get") + ext('https://www.gov.uk/simple-assessment', 'gov.uk: Simple Assessment') + ext('https://www.gov.uk/marriage-allowance', 'gov.uk: Marriage Allowance') + ext('https://www.which.co.uk/news/article/people-relying-solely-on-the-state-pension-will-not-pay-income-tax-a5PJu6c56BWB', 'Which?: most State Pensions could still be taxed despite the new exemption'),
  related: Object.assign(['state-pension-tax', 'savings-tax'], { heading: 'Work it out for yourself' })
});

// ---------- Savings tax, 2027/28 ----------
const sv = (i, x, y = '2027') => E.savingsTax({ income: i, interest: x, year: y }).tax;
const svNow = sv(35000, 1800, '2026'), svNext = sv(35000, 1800);
const svHiNow = sv(60000, 2500, '2026'), svHiNext = sv(60000, 2500);
const svBondOnce = sv(35000, 2700), svBondYear = sv(35000, 900);
const svCoupleHi = sv(60000, 2000), svCoupleLo = sv(20000, 2000);
export const savGuide = guide({
  path: 'uk/guides/savings-tax-2027/', crumb: 'Savings tax from April 2027',
  published: '2026-12-13', reviewed: '13 December 2026',
  meta: '<span>Reviewed 13 December 2026</span><span>Rates from the October 2026 Budget</span><span>Examples, not advice</span>',
  title: 'Savings tax rises to 24% in April 2027: how to keep your interest tax-free',
  description: 'From 6 April 2027, tax on savings interest rises to 24%, 44% and 49%. Who it affects, the allowances that still apply, the cash ISA limit and five ways to pay less.',
  h1: 'Savings tax rises to 24%: how to keep your interest tax-free',
  photo: 'photo-pension-paperwork-1200', photoAlt: 'A woman at her dining table going through statements with a laptop and a calculator',
  standfirst: `From 6 April 2027, the tax on savings interest goes up by four percentage points. Most savers still won't pay any, thanks to the tax-free allowances, but with interest rates where they are, more people are going over them. There are five simple ways to pay less.`,
  body: (L) => `
  <h2>What's changing</h2>
  <p>The October 2026 Budget raised the tax on savings interest for a second time. From 6 April 2027 it will be:</p>
  <table class="period-table num" style="max-width:560px"><caption class="sr-only">Tax rates on savings interest</caption>
    <thead><tr><th scope="col">You pay tax at</th><th scope="col">Now (2026/27)</th><th scope="col">From April 2027</th></tr></thead>
    <tbody><tr><td>Basic rate</td><td>20%</td><td>24%</td></tr><tr><td>Higher rate</td><td>40%</td><td>44%</td></tr><tr><td>Additional rate</td><td>45%</td><td>49%</td></tr></tbody></table>
  <p>These rates apply across the UK, including Scotland. If you read about 22%, 42% and 47%, that was last year's plan, and it's been overtaken.</p>

  <h2>What hasn't changed</h2>
  <ul>
    <li><strong>The Personal Savings Allowance:</strong> £1,000 of interest a year is tax-free if you're a basic-rate taxpayer, £500 if you're a higher-rate taxpayer, and nothing at the additional rate.</li>
    <li><strong>The starting rate for savings:</strong> if your other income is below £17,570, up to £5,000 more interest can be tax-free. It's frozen until 2031.</li>
    <li><strong>The cash ISA limit:</strong> still £20,000 a year for everyone. The cut to £12,000 for under-65s was scrapped in the October 2026 Budget, so ignore older articles that say otherwise.</li>
  </ul>

  <h2>What it means in pounds</h2>
  <p>Someone earning £35,000 with £40,000 saved at 4.5% gets £1,800 of interest a year. The first £1,000 is tax-free, so they pay tax on £800: ${gbp(svNow)} this year, and ${gbp(svNext)} from April.</p>
  <p>A higher-rate taxpayer earning £60,000 with £2,500 of interest only gets a £500 allowance. They pay ${gbp(svHiNow)} this year, and ${gbp(svHiNext)} from April.</p>

  <h2>Five ways to pay less</h2>
  <p><strong>1. Use your cash ISA first.</strong> Interest in an ISA is tax-free and doesn't count towards your allowances or your income. You can put in up to £20,000 a year, and a new allowance starts on 6 April, so this tax year and next give you two chances in a few months.</p>
  <p><strong>2. Watch fixed-rate bonds that pay out at the end.</strong> Interest is taxed in the tax year it's paid. A bond that pays all its interest when it matures puts several years' worth into one year. Take £20,000 in a three-year bond at 4.5%: paid in one go, the £2,700 of interest would mean ${gbp(svBondOnce)} of tax for a basic-rate taxpayer earning £35,000 from April. Paid yearly, at £900 a year, it would all be within the allowance. If you're choosing a bond, look for one that pays interest each year or each month.</p>
  <p><strong>3. Share savings with a partner who pays less tax.</strong> Each of you has your own allowances. If a higher-rate taxpayer on £60,000 has £2,000 of interest, they pay ${gbp(svCoupleHi)} a year from April. If their partner earns £20,000 and holds the same savings instead, the tax is ${gbp(svCoupleLo)}. The money does become theirs, though, so only do it if you're both comfortable with that.</p>
  <p><strong>4. Don't forget Premium Bonds.</strong> Prizes are tax-free and don't use up your allowances. You don't earn a fixed rate, and most people win less than the advertised prize rate, so treat them as a home for some savings, not all.</p>
  <p><strong>5. If you're a pensioner, check the knock-on effect.</strong> From April 2027, savings interest can shrink the new Pension Tax Allowance even when the interest itself isn't taxed. Our guide on <a href="${L('uk/guides/state-pension-tax-2027/')}">tax on the State Pension</a> explains how.</p>

  <h2>Do you need to do anything?</h2>
  <p>Usually not. Banks and building societies tell HMRC how much interest you've earned. If you're employed or get a private pension, HMRC normally collects any tax by changing your tax code. Otherwise it may send a Simple Assessment letter. If you already fill in a Self Assessment return, include your interest on it.</p>
  <p class="hint">This guide explains how the rules work. It isn't personal financial or tax advice.</p>

  <h2>Check your own figures</h2>
  <p>Our <a href="${L('uk/money/savings-tax-calculator/')}">savings tax calculator</a> shows what you'd pay this year and from April, and how much a cash ISA would save you.</p>`,
  sources: ext('https://www.gov.uk/government/publications/income-tax-changes-to-tax-rates-for-property-and-savings-income/income-tax-changes-to-tax-rates-for-property-and-savings-income', 'gov.uk: tax rates for savings income from April 2027 (24%, 44% and 49%), published October 2026') + ext('https://www.gov.uk/apply-tax-free-interest-on-savings', 'gov.uk: tax on savings interest, the starting rate and Personal Savings Allowance') + ext('https://www.moneysavingexpert.com/news/2026/10/cash-isa-limit-cut-cancelled/', 'MoneySavingExpert: cash ISA limit to stay at £20,000') + ext('https://www.raisin.com/en-gb/newsroom/autumn-budget-2026/', 'Raisin: Autumn Budget 2026, what it means for savings') + ext('https://www.gov.uk/individual-savings-accounts', 'gov.uk: Individual Savings Accounts (ISAs)'),
  related: Object.assign(['savings-tax', 'savings-growth'], { heading: 'Work it out for yourself' })
});

// ---------- Fixed mortgage ending ----------
const mSvr = E.mortgageRateChange({ balance: 150000, years: 20, fromPct: 4, toPct: 6.74 });
const mNew = E.mortgageRateChange({ balance: 150000, years: 20, fromPct: 4, toPct: 4.5 });
const mLong = E.mortgageRateChange({ balance: 150000, years: 25, fromPct: 4, toPct: 4.5 });
export const mortGuide = guide({
  path: 'uk/guides/fixed-mortgage-ending/', crumb: 'Fixed mortgage ending',
  published: '2026-12-13', reviewed: '13 December 2026',
  meta: '<span>Reviewed 13 December 2026</span><span>Bank Rate 4% from 5 November 2026</span><span>Examples, not advice</span>',
  title: 'Fixed-rate mortgage ending? What to do in the last six months',
  description: 'Your fixed mortgage deal is ending. When to lock in a new rate, what happens if you drop onto the standard variable rate, whether to extend your term, and where to get help.',
  h1: 'Your fixed mortgage deal is ending: what to do in the last six months',
  photo: 'photo-couple-bills-1200', photoAlt: 'A couple on a sofa reading a letter together with a laptop',
  standfirst: `If your fixed rate ends in the next six months, the most expensive thing you can do is nothing. Let it run out and you'll usually move onto your lender's standard variable rate, which can cost hundreds of pounds a month more. Here's what to do, and when.`,
  body: (L) => `
  <h2>The short version</h2>
  <ul>
    <li>Start looking about six months before your deal ends. Many lenders let you lock in a new rate that far ahead.</li>
    <li>Lock in a rate, then keep watching. If rates fall before your deal ends, you can usually switch to a cheaper one.</li>
    <li>Don't drift onto the standard variable rate. On a £150,000 mortgage with 20 years left, going from 4% to 6.74% would add about ${gbp(mSvr.month)} a month.</li>
  </ul>

  <h2>What happens when a fixed deal ends</h2>
  <p>Unless you've arranged something new, your mortgage moves onto your lender's standard variable rate (SVR). It's usually much higher than the deals on offer, and your lender can change it whenever it likes. Nationwide's, for example, is 6.74% from 1 December 2026.</p>
  <table class="period-table num" style="max-width:600px"><caption class="sr-only">Monthly payment on £150,000 over 20 years</caption>
    <thead><tr><th scope="col">£150,000, 20 years left</th><th scope="col">Monthly payment</th><th scope="col">Change</th></tr></thead>
    <tbody><tr><td>Your old fixed rate, 4%</td><td>${gbp(mNew.from)}</td><td>–</td></tr>
    <tr><td>A new fixed rate, 4.5%</td><td>${gbp(mNew.to)}</td><td>+${gbp(mNew.month)}</td></tr>
    <tr><td>Standard variable rate, 6.74%</td><td>${gbp(mSvr.to)}</td><td>+${gbp(mSvr.month)}</td></tr></tbody></table>
  <p class="hint">The 4.5% is an example, not a rate we've found for you. Use what you're offered.</p>

  <h2>Your two main options</h2>
  <p><strong>Stay with your lender (a product transfer).</strong> Your lender offers you a new deal. It's usually quick, often needs no new affordability checks or valuation, and can have low or no fees. Your lender will usually write to you a few months before your deal ends, but you can ask sooner.</p>
  <p><strong>Move to a new lender (a remortgage).</strong> You might get a better rate, especially if your home has gone up in value and you now owe a smaller share of it. It takes longer, and there are checks, a valuation and sometimes legal fees. Start earlier if you want to do this.</p>
  <p>A fee-free broker can compare both for you. Look at the total cost over the deal, including fees, not just the rate. A low rate with a £1,000 fee can cost more than a slightly higher rate with none, especially on a smaller mortgage.</p>

  <h2>Fixed or tracker?</h2>
  <p>A fixed rate means your payment can't go up during the deal, but you'll usually pay a fee to leave early. A tracker follows Bank Rate, so it falls when rates fall and rises when they rise. Bank Rate went up to 4% on 5 November 2026, and the Bank of England kept it there on 17 December. Its next decision is on 4 February 2027. If certainty matters more to you than the chance of a lower payment, fixing makes more sense.</p>

  <h2>If the new payment is too much</h2>
  <p><strong>Extending your term</strong> lowers the monthly payment but means paying more interest overall. At 4.5%, taking our example from 20 years to 25 cuts the payment to about ${gbp(mLong.to)} a month, ${gbp(mNew.to - mLong.to)} less than over 20 years. You can often shorten it again later, or overpay to catch up.</p>
  <p><strong>Talk to your lender early</strong> if you're worried about paying. Lenders have to look at options, such as a longer term or a short spell of lower payments. The FCA says just talking to your lender about your options won't affect your credit score. MoneyHelper gives free guidance, and StepChange and Citizens Advice give free debt advice.</p>

  <h2>Before you sign</h2>
  <ul>
    <li>Check the date your current deal ends, and any early repayment charge if you leave before then.</li>
    <li>Ask for the total cost over the new deal, fees included.</li>
    <li>Keep the offer in writing, and diary a reminder a few weeks before the switch date to check rates again.</li>
  </ul>
  <p class="hint">This guide explains how things usually work. It isn't mortgage advice. Your lender's figures are the ones to go by.</p>

  <h2>Check your own figures</h2>
  <p>Our <a href="${L('uk/money/mortgage-rate-rise-calculator/')}">mortgage rate rise calculator</a> shows exactly what a new rate would do to your monthly payment. To compare a longer term with overpaying, use our <a href="${L('uk/money/mortgage-overpayment-calculator/')}">mortgage calculator</a>.</p>`,
  sources: ext('https://www.moneyhelper.org.uk/en/homes/buying-a-home/remortgaging-to-cut-costs', 'MoneyHelper: remortgaging, and when to start looking') + ext('https://www.moneyhelper.org.uk/content/dam/maps/en/homes/problems-paying-your-mortgage-april-2026.pdf', 'MoneyHelper: problems paying your mortgage (April 2026)') + ext('https://www.nationwide.co.uk/mortgages/bank-of-england-base-rate-changes-and-your-mortgage', 'Nationwide: Bank Rate up to 4% on 5 November 2026, and its standard mortgage rate of 6.74% from 1 December 2026') + ext('https://www.bankofengland.co.uk/monetary-policy/the-interest-rate-bank-rate', 'Bank of England: Bank Rate and decision dates') + ext('https://www.fca.org.uk/news/press-releases/fca-confirms-help-mortgage-borrowers-struggling-payments', 'FCA: help for mortgage borrowers struggling with payments, and talking to your lender won\'t affect your credit rating'),
  related: Object.assign(['mortgage-rate-rise', 'mortgage-overpay'], { heading: 'Work it out for yourself' })
});

// ---------- Gym membership guide ----------
const gymRows = [1, 2, 4, 8].map((v) => [v, E.membershipValue({ ...GYM_EX, visitsMonth: v })]);
const gymBE = E.membershipValue(GYM_EX).breakEven;
// Which?'s average monthly price and range for each chain, read 1 January 2027. CHECK each January.
const CHAINS = [['The Gym Group', 23.99, '£12.99 to £37.99', 'Free classes'], ['PureGym', GYM_PRICES.puregym, '£10.50 to £49.99', 'Free classes'], ['JD Gyms', 26.99, '£13.50 to £29.99', 'Free classes'], ['Everyone Active', 34.99, '£14.99 to £52.49', 'Pool at some'], ['Anytime Fitness', 39.99, '£26.99 to £65.95', 'Open 24/7'], ['Better', 40, '£19.95 to £95', 'Some online classes'], ['Bannatyne', 58.99, '£35.99 to £89.99', 'Pool at some'], ['Nuffield Health', GYM_PRICES.nuffield, '£52 to £125', 'Pool, sauna, classes'], ['Virgin Active', 119.99, '£69.99 to £299', 'Pool, sauna, classes'], ['David Lloyd', 144, '£62 to £329', 'Pool, spa, studios']];
// Cheapest monthly and day prices at the two biggest budget chains, MoneySavingExpert (updated 3 March 2026)
const DAYPASS = [['PureGym', 17.99, 5.99], ['The Gym Group', 15.99, 8.99]];
const gymP = (n) => (n % 1 ? '£' + n.toFixed(2) : '£' + n);
const SUBS_GOV = 'https://www.gov.uk/government/news/pm-starts-roll-out-of-everyday-fixes-on-the-cost-of-living-ending-rip-off-discounts-and-subscription-traps';
const gbp2g = (n) => '£' + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const gymGuide = guide({
  path: 'uk/guides/gym-membership-cost-per-visit/', crumb: 'How much does a gym membership cost?',
  published: '2026-12-14', reviewed: '1 January 2027',
  meta: '<span>Reviewed 1 January 2027</span><span>New subscription rules from 1 January 2027</span>',
  title: 'How much does a gym membership cost in the UK? Prices at the big chains',
  description: 'Average UK gym membership prices at the big chains, how a monthly fee compares with day passes, and what the new subscription rules from 1 January 2027 mean for memberships.',
  h1: 'How much does a gym membership cost in the UK?',
  photo: 'photo-gym-1200', photoAlt: 'A bright gym with a rack of dumbbells, a woman on a cross-trainer and a man using a cable machine',
  standfirst: `About £40 a month on average, according to Which?. Budget chains average around £24 to £27, and health clubs with a pool can be £60 to well over £100. What matters more is how often you'll go, so here are the prices, what each visit works out at, and the new rules on leaving.`,
  body: (L) => `
  <h2>The short version</h2>
  <ul>
    <li>The average across the chains Which? compared is £40 a month. The Gym Group was the cheapest at £23.99.</li>
    <li>Divide what the membership costs in a year by the number of times you actually go. That's your cost per visit.</li>
    <li>Compare it with the price of a day pass, a single swim or one class. If paying each time is cheaper, the membership isn't saving you money.</li>
    <li>With a £${GYM_EX.monthly} a month membership and £${GYM_EX.payg} visits, you need to go about ${Math.round(gymBE)} times a month to break even.</li>
  </ul>

  <h2 id="prices">What the big UK gyms charge</h2>
  <p>These are average monthly prices from Which?'s gym comparison, with the lowest and highest it found for each chain. Prices vary a lot from one branch to the next, so check your local one. Joining fees are extra.</p>
  ${exTable('Average monthly gym membership price by UK chain', ['Gym', 'Average a month', 'Lowest to highest', 'What you get', 'A year'], CHAINS.map(([n, p, r, w]) => [n, gymP(p), r, w, gbp(p * 12)]))}

  <h2>Monthly membership or day passes?</h2>
  <p>If you only go now and then, a day pass can work out cheaper, and it doesn't tie you in. These are the lowest prices MoneySavingExpert listed in March 2026, so yours may be higher:</p>
  ${exTable('Monthly membership against day passes at two budget gyms', ['Gym', 'Monthly from', 'Day pass from', 'Monthly wins if you go'], DAYPASS.map(([n, mo, day]) => [n, gymP(mo), gymP(day), (Math.floor(mo / day) === 1 ? 'More than once a month' : `More than ${Math.floor(mo / day)} times a month`)]))}

  <h2>What each visit costs you</h2>
  <p>Using our example of £${GYM_EX.monthly} a month, with a single visit costing £${GYM_EX.payg} if you pay as you go:</p>
  <table class="period-table num" style="max-width:600px"><caption class="sr-only">Cost per visit by how often you go</caption>
    <thead><tr><th scope="col">Visits a month</th><th scope="col">Cost per visit</th><th scope="col">Paying as you go instead</th></tr></thead>
    <tbody>${gymRows.map(([v, r]) => `<tr><td>${v}</td><td>${gbp2g(r.perVisit)}</td><td>${r.saving >= 0 ? 'Costs ' + gbp(r.saving) + ' more a year' : 'Saves ' + gbp(-r.saving) + ' a year'}</td></tr>`).join('')}</tbody></table>
  <p class="hint">These are example prices. Put in your own in the <a href="${L('uk/money/is-my-gym-membership-worth-it/')}">gym membership calculator</a>.</p>

  <h2>What changed on 1 January 2027</h2>
  <p>New subscription rules are now in force. They cover contracts taken out on or after 1 January 2027. If you joined before then, your membership isn't covered, even when it renews, so go by the terms in your contract. If you join now, you should get:</p>
  <ul>
    <li><strong>Clearer information before you sign</strong>, including the price and how to cancel.</li>
    <li><strong>Regular reminders</strong>, at least every six months on a rolling monthly membership, so it doesn't carry on without you noticing.</li>
    <li><strong>A new 14-day cooling-off period</strong> after a free or cheap trial ends, or when a contract renews for a year or more.</li>
    <li><strong>An easier way to leave.</strong> If you could join online, you must be able to leave online too.</li>
  </ul>

  <h2>Ways to pay less</h2>
  <ul>
    <li><strong>Go off-peak.</strong> Many gyms charge less if you can go at quieter times.</li>
    <li><strong>Avoid a long minimum term</strong> if you're not sure you'll keep going. A 12-month contract you stop using after March still costs a full year.</li>
    <li><strong>Freeze rather than cancel</strong> if you'll be away for a while. Some gyms let you pause for a small fee.</li>
    <li><strong>Check your local leisure centre.</strong> Council-run centres often sell single swims and classes, which can be cheaper if you only go now and then.</li>
    <li><strong>Read your contract before you stop paying.</strong> Cancelling the direct debit doesn't end the contract on its own, and the gym could chase you for what's owed.</li>
  </ul>

  <h2>Check your own figures</h2>
  <p>Our <a href="${L('uk/money/is-my-gym-membership-worth-it/')}">is it worth it calculator</a> works out your cost per visit and how often you need to go. It also covers <a href="${L('uk/money/is-my-gym-membership-worth-it/')}#extras">whether a pool and classes are worth paying more for</a>. For everything else you pay for each month, try our <a href="${L('uk/money/subscription-cost-calculator/')}">subscription audit</a>.</p>`,
  sources: ext(WHICH_GYMS, 'Which?: average monthly price at each gym chain') + ext('https://www.moneysavingexpert.com/deals/cheap-gym-membership/', 'MoneySavingExpert: gym day pass and monthly prices (updated 3 March 2026)') + ext(SUBS_GOV, 'gov.uk: new subscription rules to come into force in January 2027 (9 August 2026)') + ext('https://assets.publishing.service.gov.uk/media/6b198c6032c9f5eec411ecb6/subscription-contracts-rules-guidance.pdf', 'gov.uk: guidance on the subscription contracts rules, for contracts from 1 January 2027') + ext('https://www.gov.uk/consumer-protection-rights', 'gov.uk: consumer protection rights'),
  related: Object.assign(['gym-membership', 'subscription-audit'], { heading: 'Work it out for yourself' })
});

// ---------- New job guide ----------
const jobEx = E.jobCompare({ ...JOB_EX.now, pencePerMile: PPM }, { ...JOB_EX.offer, pencePerMile: PPM });
const commuteRows = [[5, 20], [10, 30], [25, 45], [40, 60]].map(([mi, mins]) => [mi, mins, E.jobCosts({ gross: 35000, hoursWeek: 37.5, officeDays: 5, milesEachWay: mi, pencePerMile: PPM, minsEachWay: mins })]);
const rise5 = E.payRise(35000, 40000, {});

export const jobGuide = guide({
  path: 'uk/guides/is-a-new-job-worth-it/', crumb: 'Is the new job worth it?',
  published: '2026-12-14', reviewed: '14 December 2026',
  meta: `<span>Reviewed 14 December 2026</span><span>Tax year ${E.TAX.year}</span>`,
  title: 'Is a new job worth it? What to compare beyond the salary',
  description: 'A higher salary can shrink fast once tax, National Insurance and a longer commute are taken off. How to compare a job offer properly, with real figures for the 2026 to 2027 tax year.',
  h1: 'Is the new job worth it? What to compare beyond the salary',
  photo: 'photo-job-offer-1200', photoAlt: 'A woman at a desk at home thinking over a job offer on her laptop, with a rail ticket and notebook beside her',
  standfirst: `A job offer usually comes with one number: the salary. But what you keep depends on tax, your pension, and what it costs you, in money and time, to get there. Here's how to compare an offer properly.`,
  body: (L) => `
  <h2>The short version</h2>
  <ul>
    <li>Compare take-home pay, not salary. On ${gbp(35000)}, a ${gbp(5000)} rise adds about ${gbp(rise5.extraNet)} a year to your take-home pay.</li>
    <li>Take off what the commute costs. There's no tax relief on travel to your normal workplace, so it all comes out of your take-home pay.</li>
    <li>Count your time. A job that pays more but takes longer to reach can pay less for every hour you give it.</li>
  </ul>

  <h2>Start with take-home pay</h2>
  <p>In the ${E.TAX.year} tax year, most people pay 20% Income Tax and 8% National Insurance on pay between ${gbp(12570)} and ${gbp(50270)}. So of a ${gbp(5000)} rise on ${gbp(35000)}, you keep about ${Math.round(rise5.keep * 100)}p in every pound. Above ${gbp(50270)} you keep less, and between ${gbp(100000)} and ${gbp(125140)} much less. Our <a href="${L('uk/money/pay-rise-take-home-calculator/')}">pay rise calculator</a> shows the exact figure for you.</p>

  <h2>Then take off the commute</h2>
  <p>HMRC treats the journey between home and your normal workplace as ordinary commuting, and you can't get tax relief on it. Here's what driving in five days a week costs someone on ${gbp(35000)}, counting fuel only at ${PPM}p a mile:</p>
  <table class="period-table num" style="max-width:640px"><caption class="sr-only">Cost and time of commuting by car, five days a week</caption>
    <thead><tr><th scope="col">Each way</th><th scope="col">Fuel a year</th><th scope="col">Hours a year</th><th scope="col">Pay per hour, with travel</th></tr></thead>
    <tbody>${commuteRows.map(([mi, mins, r]) => `<tr><td>${mi} miles, ${mins} mins</td><td>${gbp(r.commute)}</td><td>${Math.round(r.commuteHours)}</td><td>${gbp2g(r.hourly)}</td></tr>`).join('')}</tbody></table>
  <p class="hint">Based on ${E.WORK_WEEKS} working weeks a year: 52 weeks less the 5.6 weeks' paid holiday most workers get. Fuel only: servicing, tyres and lost value add more.</p>

  <h2>An example</h2>
  <p>Say you earn ${gbp(JOB_EX.now.gross)}, work from home three days a week and drive 8 miles to the office on the other two. You're offered ${gbp(JOB_EX.offer.gross)}, but it's five days a week in an office 25 miles away. After tax, National Insurance, pension and fuel, the new job leaves you about ${gbp(jobEx.net)} a year better off. It also adds about ${Math.round(jobEx.commuteHours)} hours of travel a year, and your pay for each hour of work and travel falls from ${gbp2g(jobEx.a.hourly)} to ${gbp2g(jobEx.b.hourly)}.</p>

  <h2>What the salary doesn't show</h2>
  <ul>
    <li><strong>Pension.</strong> By law, an employer must pay at least 3% of qualifying earnings into a workplace pension, but many pay more. An extra few per cent can be worth more than a small pay rise.</li>
    <li><strong>Holiday.</strong> More paid holiday means more pay for each day you actually work.</li>
    <li><strong>Flexibility.</strong> Days at home save travel costs and time. They can also cut childcare costs.</li>
    <li><strong>Travel help.</strong> Some employers pay for parking, offer a season ticket loan or run a cycle to work scheme.</li>
  </ul>
  <p class="hint">This guide explains how things usually work. It isn't financial advice.</p>

  <h2>Check your own figures</h2>
  <p>Our <a href="${L('uk/money/is-a-new-job-worth-it/')}">new job calculator</a> compares your job now with an offer, side by side. For the full cost of each mile you drive, use our <a href="${L('uk/car/car-cost-per-mile/')}">car cost per mile calculator</a>.</p>`,
  sources: ext('https://www.gov.uk/income-tax-rates', 'gov.uk: Income Tax rates and Personal Allowances, 2026 to 2027') + ext('https://www.gov.uk/guidance/ordinary-commuting-and-private-travel-490-chapter-3', 'gov.uk: ordinary commuting and private travel, no tax relief for travel to your permanent workplace') + ext('https://www.gov.uk/government/publications/simplifying-holiday-entitlement-and-holiday-pay-calculations/holiday-pay-and-entitlement-reforms-from-1-january-2024', 'gov.uk: holiday entitlement, 5.6 weeks and 46.4 working weeks a year') + ext('https://www.gov.uk/workplace-pensions/what-you-your-employer-and-the-government-pay', 'gov.uk: workplace pensions, 8% minimum with at least 3% from your employer'),
  related: Object.assign(['new-job', 'pay-rise'], { heading: 'Work it out for yourself' })
});

// ---------- What nursery really costs (England), alongside the nursery calculator ----------
const NX = NURSERY_EX;
const nr = E.nurseryCost(NX);
const nC = E.CHILDCARE;
const nSessions = nr.fee + nr.extras;
const nHourly = NX.dayRate / NX.hoursDay;
const nYouTH = nr.people[0].th.net, nPartnerTH = nr.people[1].th.net;
const nTerm = E.nurseryCost({ ...NX, stretched: false });

export const nurseryGuide = guide({
  path: 'uk/guides/what-nursery-really-costs/', crumb: 'What nursery really costs',
  published: '2026-12-28', reviewed: '28 December 2026',
  meta: '<span>Reviewed 27 December 2026</span><span>England, 2026/27</span><span>Examples, not advice</span>',
  title: 'What does nursery really cost? Free hours and Tax-Free Childcare explained (England) | How Much Actually?',
  description: 'How the 15 and 30 free hours and Tax-Free Childcare cut a nursery bill in England, who qualifies, the £100,000 limit, the extra charges to ask about, and a worked example for a working couple.',
  h1: 'What does nursery really cost once the free hours and Tax-Free Childcare are taken off?',
  photo: 'photo-nursery-play-1200', photoAlt: 'Four young children building with wooden blocks at a nursery table while a member of staff smiles beside them',
  standfirst: `A nursery's price list can look like a second mortgage. But for a working couple in England, the free hours and Tax-Free Childcare can cut the bill by around two thirds. In our example, ${gbp(nSessions)} a year becomes about ${gbp(nr.net)}, or ${gbp(nr.month)} a month.`,
  body: (L) => `
  <h2>The short version</h2>
  <p>In England, working parents of children from 9 months old can get 30 hours of free childcare a week for 38 weeks of the year. Every 3 and 4-year-old gets at least 15 hours, whatever their parents earn. On top of that, Tax-Free Childcare pays £2 for every £8 you pay, so it covers 20% of what's left, up to ${gbp(nC.tfcCap)} a year per child.</p>
  <p>You'll still pay for hours over the free ones, and for extras like meals and nappies if you choose them. Our <a href="${L('uk/money/nursery-costs-calculator/')}">nursery costs calculator</a> works it out from your nursery's price and your pay.</p>

  <h2>What help you get, by age</h2>
  <table class="period-table" style="max-width:680px"><caption class="sr-only">Free childcare hours in England by age</caption>
    <thead><tr><th scope="col" style="text-align:left">Child's age</th><th scope="col" style="text-align:left">Both parents working</th><th scope="col" style="text-align:left">Otherwise</th></tr></thead>
    <tbody>
      <tr><td style="text-align:left">Under 9 months</td><td style="text-align:left">No free hours yet. Tax-Free Childcare only</td><td style="text-align:left">Nothing</td></tr>
      <tr><td style="text-align:left">9 months to 2</td><td style="text-align:left">30 hours a week, 38 weeks a year, plus Tax-Free Childcare</td><td style="text-align:left">15 hours for some 2-year-olds if the family gets certain benefits</td></tr>
      <tr><td style="text-align:left">3 and 4, before school</td><td style="text-align:left">30 hours a week, 38 weeks a year, plus Tax-Free Childcare</td><td style="text-align:left">15 hours a week, 38 weeks a year, for every child</td></tr>
    </tbody></table>
  <p>The 30 hours don't start on the day your child turns 9 months. They start on the next 1 January, 1 April or 1 September, so a baby who turns 9 months in October gets them from January. You can apply from when your child is 23 weeks old, and you have to reconfirm your details every 3 months or the hours stop.</p>

  <h2>A worked example</h2>
  <p>Take a couple in England with a 2-year-old at nursery ${NX.daysWeek} days a week, for ${NX.weeks} weeks a year. The nursery charges £${NX.dayRate} for a ${NX.hoursDay}-hour day, plus about £${NX.extrasWeek} a week for meals and nappies. One parent earns ${gbp(NX.parents[0].gross)} and the other ${gbp(NX.parents[1].gross)}, and both pay ${NX.parents[0].pensionPct}% into a pension.</p>
  <table class="period-table num" style="max-width:560px"><caption class="sr-only">Worked example: yearly nursery cost after free hours and Tax-Free Childcare</caption>
    <tbody>
      <tr><td>Nursery fees (${NX.daysWeek} days × £${NX.dayRate} × ${NX.weeks} weeks)</td><td style="white-space:nowrap">${gbp(nr.fee)}</td></tr>
      <tr><td>Meals and nappies</td><td style="white-space:nowrap">${gbp(nr.extras)}</td></tr>
      <tr><td>Free hours (${Math.round(nr.freeHours).toLocaleString('en-GB')} hours at £${nHourly.toFixed(2)})</td><td style="white-space:nowrap">−${gbp(nr.freeValue)}</td></tr>
      <tr><td>Tax-Free Childcare (20% of what's left)</td><td style="white-space:nowrap">−${gbp(nr.tfc)}</td></tr>
      <tr class="total-row"><td>They pay a year</td><td style="white-space:nowrap">${gbp(nr.net)}</td></tr>
      <tr class="total-row"><td>A month</td><td style="white-space:nowrap">${gbp(nr.month)}</td></tr>
    </tbody></table>
  <p>That's about a third of the ${gbp(nSessions)} on the price list. Against the lower earner's take-home pay of ${gbp(nYouTH)} a year, it leaves ${gbp(nYouTH - nr.net)}. Set against the higher earner's ${gbp(nPartnerTH)}, the bill looks smaller still. Which pay you count is up to you; the cost is the family's either way.</p>
  <p class="hint">We value the free hours at the nursery's own hourly rate (the day rate divided by the hours in a day). Nurseries work out funded and paid hours in different ways, so your bill can differ by a few hundred pounds a year.</p>

  <h2>Why your bill may not match the sums</h2>
  <ul>
    <li><strong>How the hours are spread.</strong> The 30 hours are for 38 weeks. If your nursery is open 51 weeks, many spread the same ${nC.workingHours.toLocaleString('en-GB')} hours across the year, so you get fewer free hours each week but some in every month. In our example the total is the same either way, ${gbp(nr.net)} with the hours spread and ${gbp(nTerm.net)} if they're used in term time only, but the monthly bills look very different.</li>
    <li><strong>Extra charges.</strong> Nurseries can charge for meals, nappies, trips and activities. Government guidance says the free hours must be free, and these charges can't be a condition of getting them. Ask for the nursery's list of chargeable extras and what happens if you provide your own food or nappies.</li>
    <li><strong>Which sessions you can use.</strong> Some nurseries only take free hours in set sessions, such as mornings, so a full day may be part free and part paid. Ask how they'd fit your pattern of days.</li>
    <li><strong>Price rises.</strong> Many nurseries put prices up each spring or September. A rise only applies to the paid hours, not the free ones.</li>
  </ul>

  <h2>Who qualifies</h2>
  <p>For the 30 hours and Tax-Free Childcare, you and your partner, if you have one, must each expect to earn at least ${gbp(nC.minEarnYear / 4)} over the next 3 months if you're 21 or over. That's 16 hours a week at the National Living Wage, or ${gbp(nC.minEarnYear)} a year. Maternity, paternity, shared parental and adoption leave count as working, and so does sick leave.</p>
  <p>There's an upper limit too. If either of you expects adjusted net income over ${gbp(nC.aniLimit)} this tax year, the family loses both the 30 hours and Tax-Free Childcare. Your 3 or 4-year-old still gets the universal 15 hours. Pension contributions lower adjusted net income, so paying more into a pension can bring you back under. Our guide to <a href="${L('uk/guides/100k-tax-trap/')}">the £100,000 tax trap</a> explains how.</p>
  <p>If you get Universal Credit, you can claim back up to 85% of childcare costs through it instead. You can't get Tax-Free Childcare at the same time, so compare the two before you choose.</p>

  <h2>Ways to bring the cost down</h2>
  <ul>
    <li><strong>Open a Tax-Free Childcare account.</strong> It's free and you pay the nursery through it. Have more than one child in childcare? Each gets their own ${gbp(nC.tfcCap)} limit.</li>
    <li><strong>Apply for the hours on time.</strong> Miss the deadline and the hours start a term later. The deadlines are 31 December, 31 March and 31 August.</li>
    <li><strong>Check your income if you're near ${gbp(nC.aniLimit)}.</strong> A bonus can push you over. A larger pension payment before 5 April may keep the family's help.</li>
    <li><strong>Ask about funded-place prices.</strong> Get the nursery's costs for your exact pattern of days with the free hours taken off, not just its day rate.</li>
  </ul>
  <p class="hint">This guide covers England. Scotland, Wales and Northern Ireland have their own free childcare schemes, though Tax-Free Childcare works across the UK. It explains the rules, and isn't personal financial advice.</p>

  <h2>Check your own numbers</h2>
  <p>Put your nursery's price, your days and both salaries into our <a href="${L('uk/money/nursery-costs-calculator/')}">nursery costs calculator</a>. It shows what you'd pay after the free hours and Tax-Free Childcare, what's left of your take-home pay, and what you'd lose if either of you went over ${gbp(nC.aniLimit)}.</p>`,
  sources: ext('https://www.gov.uk/free-childcare-if-working/check-youre-eligible', "gov.uk: Free Childcare for Working Parents, check if you're eligible") + ext('https://www.gov.uk/free-childcare-if-working/when-to-apply', 'gov.uk: Free Childcare for Working Parents, when to apply and when the hours start') + ext('https://www.gov.uk/tax-free-childcare', 'gov.uk: Tax-Free Childcare') + ext('https://www.gov.uk/help-with-childcare-costs/free-childcare-and-education-for-3-to-4-year-olds', 'gov.uk: 15 hours free childcare for 3 and 4-year-olds') + ext('https://www.gov.uk/government/publications/early-education-and-childcare--2', 'Department for Education: early education and childcare statutory guidance, including charging') + ext('https://www.gov.uk/help-with-childcare-costs/universal-credit', 'gov.uk: Universal Credit childcare costs'),
  related: Object.assign(['nursery', 'new-job'], { heading: 'Work it out for yourself' })
});

// ---------- Is an electric car cheaper to run? (27 December 2026) ----------
const T_ = createRequire(import.meta.url)('../../assets/js/tariffs.js');
const EV_MILES = 8000, EV_MPK = 3.5, EV_LOSS = 0.1, EV_PUB = 54, EV_RAP = 82;
const evHomeP = T_.GB.next.dd[0]; // January to March 2027 price cap, Direct Debit
const evRun = (o) => E.carRunningCost({ miles: EV_MILES, mpg: T_.mpg.petrol, pencePerLitre: T_.fuel.petrol, milesPerKwh: EV_MPK, chargeLoss: EV_LOSS, homePence: evHomeP, publicPence: EV_PUB, rapidPence: EV_RAP, homeShare: 0, publicShare: 0, rapidShare: 0, ...o });
const evRows = [
  ['Petrol, at ' + T_.fuel.petrol + 'p a litre and ' + T_.mpg.petrol + ' mpg', evRun({ homeShare: 1 }).fuel],
  ['Electric, overnight EV tariff at 8p', evRun({ homeShare: 1, homePence: 8 }).ev],
  [`Electric, charged at home at the price cap (${evHomeP}p)`, evRun({ homeShare: 1 }).ev],
  ['Electric, 80% at home, 10% street, 10% rapid', evRun({ homeShare: 0.8, publicShare: 0.1, rapidShare: 0.1 }).ev],
  [`Electric, street chargers only (${EV_PUB}p)`, evRun({ publicShare: 1 }).ev],
  [`Electric, rapid chargers only (${EV_RAP}p)`, evRun({ rapidShare: 1 }).ev]
];
const evPetrol = evRows[0][1], evMix = evRows[3][1];
const eVED = EV_MILES * 0.03;

export const evGuide = guide({
  path: 'uk/guides/is-an-electric-car-cheaper-to-run/', crumb: 'Is an electric car cheaper to run?',
  published: '2026-12-27', reviewed: '27 December 2026',
  meta: `<span>Reviewed 27 December 2026</span><span>Prices from 1 January 2027</span><span>Examples, not advice</span>`,
  title: 'Is an electric car cheaper to run than petrol? Charging, tax and the 2028 pay-per-mile charge | How Much Actually?',
  description: 'What an electric car really costs to run in the UK: home, street and rapid charging against petrol, vehicle tax, the Electric Car Grant, and the 3p-a-mile charge due from April 2028. Worked examples.',
  h1: 'Is an electric car cheaper to run than petrol?',
  photo: 'photo-ev-charging-1200', photoAlt: 'An electric car charging on the gravel driveway of a red-brick house at sunset',
  standfirst: `Yes, if you can charge at home. Driving ${EV_MILES.toLocaleString('en-GB')} miles a year, petrol costs about ${gbp(evPetrol)}, while an electric car charged mostly on the driveway costs about ${gbp(evMix)}. Rely on rapid chargers, though, and it can cost more than petrol.`,
  body: (L) => `
  <h2>The short version</h2>
  <p>Electricity is cheaper per mile than petrol, but only at home prices. At typical prices, street chargers cost over one and a half times as much per kWh as charging at home on the price cap, and rapid chargers about two and a half times as much. Rely on them and the saving can disappear. Where you charge makes more difference than which car you buy.</p>
  <p>Our <a href="${L('uk/car/electric-vs-petrol-car-running-costs/')}">electric vs petrol calculator</a> works it out with your mileage and prices.</p>

  <h2>What it costs a year, by where you charge</h2>
  <table class="period-table num" style="max-width:640px"><caption class="sr-only">Yearly fuel or charging cost for ${EV_MILES.toLocaleString('en-GB')} miles</caption>
    <thead><tr><th scope="col" style="text-align:left">${EV_MILES.toLocaleString('en-GB')} miles a year</th><th scope="col">A year</th><th scope="col">A mile</th></tr></thead>
    <tbody>${evRows.map(([l, c]) => `<tr><td style="text-align:left">${l}</td><td style="white-space:nowrap">${gbp(c)}</td><td style="white-space:nowrap">${(c / EV_MILES * 100).toFixed(1)}p</td></tr>`).join('')}</tbody></table>
  <p class="hint">Our assumptions: the electric car does ${EV_MPK} miles per kWh and loses ${EV_LOSS * 100}% of the energy as heat when charging at home. Street and rapid prices are Zapmap's averages for October 2026. The 8p overnight rate is an example: check your own tariff. Fuel and charging only.</p>
  <p>The price cap rate goes up to ${evHomeP}p a kWh on 1 January 2027. Even at that price, home charging is far cheaper than petrol. On an overnight EV tariff the gap gets much wider.</p>

  <h2>Why public charging costs so much more</h2>
  <p>At home you pay 5% VAT on electricity. At public chargers you pay 20%, and the price includes the cost of the charger, the grid connection and the operator's profit. Rapid chargers cost the most because they're the most expensive to build.</p>
  <p>Help is coming. From spring 2027 the government is putting £100 million over two years into cutting prices at lower-powered public chargers near homes, the kind found on residential streets. It says this should save drivers who rely on them around £150 a year. Since October 2026, you also no longer need planning permission for a cross-pavement charger running from your house to your car, which can open up home charging if you park on the street.</p>

  <h2>Vehicle tax</h2>
  <p>Electric cars have paid vehicle tax since April 2025. A new electric car pays £10 in its first year, then the standard rate, which is £200 a year in 2026/27, the same as a petrol car.</p>
  <p>If an electric car registered from April 2025 had a list price over £50,000, you also pay the expensive car supplement of £440 a year for five years, starting in the second year. For petrol and diesel cars the threshold is £40,000.</p>

  <h2>The pay-per-mile charge from April 2028</h2>
  <p>From 1 April 2028, electric cars will pay an extra 3p a mile, and plug-in hybrids 1.5p, on top of vehicle tax. You'll give a mileage reading and an estimate for the year when you tax the car, and the rate will rise with inflation from 2029.</p>
  <p>At ${EV_MILES.toLocaleString('en-GB')} miles a year that's about ${gbp(eVED)}. It narrows the gap, but an electric car charged mostly at home would still cost about ${gbp(evPetrol - evMix - eVED)} a year less to fuel than petrol in our example.</p>

  <h2>Buying one: the Electric Car Grant</h2>
  <p>Some new electric cars priced at £37,000 or less come with a government discount of up to £3,750 (Band 1) or £1,500 (Band 2). You don't apply: the dealer takes it off the price. The list of eligible cars on gov.uk changes, so check it before you buy.</p>

  <h2>What else to weigh up</h2>
  <ul>
    <li><strong>The price of the car.</strong> Electric cars often cost more to buy, so the running cost saving needs time to pay it back. Our <a href="${L('uk/car/car-cost-per-mile/')}">car cost per mile calculator</a> adds in insurance, servicing and lost value.</li>
    <li><strong>Insurance.</strong> It can cost more for some electric models. Get quotes before you choose.</li>
    <li><strong>Winter.</strong> Range and efficiency drop in cold weather, so you'll use more electricity per mile in winter.</li>
    <li><strong>A home charger.</strong> A wall charger has to be fitted by an electrician, so get quotes. A normal socket works, but slowly.</li>
  </ul>

  <h2>Check your own numbers</h2>
  <p>Put your own mileage, fuel price and electricity tariff into our <a href="${L('uk/car/electric-vs-petrol-car-running-costs/')}">electric vs petrol calculator</a> to see what you'd save, and how much depends on where you charge.</p>`,
  sources: ext('https://www.gov.uk/guidance/vehicle-tax-for-electric-and-low-emissions-vehicles', 'gov.uk: vehicle tax for electric, zero and low emission vehicles') + ext('https://www.gov.uk/vehicle-tax-rate-tables', 'gov.uk: vehicle tax rate tables, 2026/27') + ext('https://www.gov.uk/government/publications/electric-vehicle-excise-duty-eved/electric-vehicle-excise-duty-eved', 'HMRC: Electric Vehicle Excise Duty (eVED), 3p a mile from April 2028') + ext('https://www.gov.uk/zero-emission-vehicle-grants/cars', 'gov.uk: cars eligible for the Electric Car Grant') + ext('https://www.gov.uk/government/news/cutting-electric-vehicle-charging-costs', 'gov.uk: cutting electric vehicle charging costs (Budget 2026)') + ext('https://www.gov.uk/government/news/drivers-to-save-up-to-300-when-installing-ev-chargers-at-home-as-government-slashes-unnecessary-red-tape', 'gov.uk: no planning permission needed for cross-pavement chargers') + ext('https://www.zapmap.com/ev-stats/charging-price-index', 'Zapmap: charging price index') + ext('https://www.ofgem.gov.uk/information-consumers/energy-advice-households/energy-price-cap', 'Ofgem: energy price cap'),
  related: Object.assign(['ev-vs-petrol', 'car-cost-per-mile'], { heading: 'Work it out for yourself' })
});

// ---------- Lease, PCP or buy? (27 December 2026) ----------
// Same example as the calculator page, from calculators5.mjs
const CF = carEx(), CF2 = carEx({ milesYear: 13000 });

export const financeGuide = guide({
  path: 'uk/guides/lease-pcp-or-buy-car-finance-explained/', crumb: 'Lease, PCP or buy?',
  published: '2026-12-27', reviewed: '30 December 2026',
  meta: '<span>Reviewed 30 December 2026</span><span>UK rules</span><span>Examples, not advice</span>',
  title: 'Lease, PCP, HP or buy? Car finance explained, and where car finance claims stand | How Much Actually?',
  description: 'How leasing, PCP, hire purchase and buying outright really compare, the costs hidden in each, your right to hand a car back, and what the end of the FCA compensation scheme means for car finance claims.',
  h1: 'Lease, PCP or buy? Car finance explained',
  photo: 'photo-car-finance-1200', photoAlt: 'Car keys and a finance agreement on a kitchen table, with a car parked outside the window',
  standfirst: `The monthly payment is the least useful number in a car deal. What matters is the total you pay over the time you have the car, minus anything you own at the end. On the same £30,000 car over three years, our example ranges from ${gbp(Math.min(CF.lease.total, CF.pcp.total, CF.hp.total, CF.cash.total))} to ${gbp(Math.max(CF.lease.total, CF.pcp.total, CF.hp.total, CF.cash.total))}.`,
  body: (L) => `
  <h2>The four ways to pay</h2>
  <ul>
    <li><strong>Leasing (personal contract hire, PCH).</strong> You rent the car for a fixed time, usually 2 to 4 years. You pay an upfront payment, often several months' worth, then a fixed monthly payment. You hand it back at the end and never own it. You pay extra if you go over the mileage or return it damaged beyond fair wear and tear.</li>
    <li><strong>PCP (personal contract purchase).</strong> A loan for the drop in the car's value, not the whole price. You pay a deposit and monthly payments, then choose at the end: hand it back, pay the final "balloon" payment and keep it, or trade it in. Mileage and condition limits apply if you hand it back.</li>
    <li><strong>Hire purchase (HP).</strong> You pay off the whole car in monthly payments, usually after a deposit. Monthly payments are higher than PCP, but you own the car at the end, and there's no mileage limit.</li>
    <li><strong>Buying outright.</strong> Cash or a personal loan. You own the car from day one. Your cost is the value it loses, plus any loan interest, plus the interest your savings would have earned.</li>
  </ul>

  <h2>A worked example</h2>
  <p>Take a £30,000 car kept for 3 years and driven 10,000 miles a year. Lease: ${gbp(CAR_EX.lease.upfront)} upfront, then 35 payments of ${gbp(CAR_EX.lease.monthly)}. PCP: £3,000 deposit, 36 payments of ${gbp(CAR_EX.pcp.monthly)} and a £15,000 final payment, which is 7.4% APR, the average rate people with new cars reported in <a href="https://www.fca.org.uk/publication/external-research/motor-vehicle-finance-consumer-research.pdf" rel="noopener">research for the FCA</a>. Hire purchase: the same deposit and the same rate. The car is worth £15,500 at the end, and savings earn 4%. The lease price is our assumption, set at about what the car loses in value.</p>
  <table class="period-table num" style="max-width:560px"><caption class="sr-only">Total cost over 3 years: lease, PCP, hire purchase and cash</caption>
    <thead><tr><th scope="col" style="text-align:left">Over 3 years</th><th scope="col">10,000 miles a year</th><th scope="col">13,000 miles a year</th></tr></thead>
    <tbody>
      <tr><td style="text-align:left">Lease</td><td>${gbp(CF.lease.total)}</td><td>${gbp(CF2.lease.total)}</td></tr>
      <tr><td style="text-align:left">PCP</td><td>${gbp(CF.pcp.total)}</td><td>${gbp(CF2.pcp.total)}</td></tr>
      <tr><td style="text-align:left">Hire purchase</td><td>${gbp(CF.hp.total)}</td><td>${gbp(CF2.hp.total)}</td></tr>
      <tr><td style="text-align:left">Buying with cash</td><td>${gbp(CF.cash.total)}</td><td>${gbp(CF2.cash.total)}</td></tr>
    </tbody></table>
  <p>Buying with cash loses ${gbp(CF.cash.depreciation)} in value plus about ${gbp(CF.cash.lostInterest)} in lost savings interest. Every total here counts that lost interest from the day each payment is made. With PCP, the car is worth a little more than the final payment, so paying it and keeping the car comes out slightly better than handing it back. Drive 3,000 miles a year more than the allowance and the lease picks up about ${gbp(CF2.lease.excess)} in excess mileage charges. PCP doesn't change here, because keeping the car avoids the mileage charge, and buying doesn't change in our sums (in real life, more miles would also lower what the car is worth).</p>
  <p class="hint">An example, not a quote. Real deals vary a lot, so put your own quotes for the same car over the same time into the calculator.</p>

  <h2>The costs that catch people out</h2>
  <ul>
    <li><strong>Mileage.</strong> Your agreement sets a charge for every mile over the allowance. At 10p a mile, going 3,000 miles a year over on a 3-year deal adds £900. Set the allowance at what you really drive.</li>
    <li><strong>Damage at hand-back.</strong> Leases and PCP charge for anything beyond fair wear and tear. Check the guidelines in your agreement before you hand it back.</li>
    <li><strong>Fees.</strong> Look for arrangement, admin and collection fees, and option-to-purchase fees on PCP and HP.</li>
    <li><strong>The APR.</strong> On PCP and HP the interest is charged on the full amount borrowed, including the final payment, so the rate matters even if the monthly payment looks low. Compare the total amount payable.</li>
  </ul>

  <h2>If you need to get out early</h2>
  <p>With PCP and HP, the Consumer Credit Act gives you the right to "voluntary termination": once you've paid half of the total amount payable, including any final payment, you can hand the car back and owe nothing more, as long as it's in reasonable condition. Below halfway, you can pay up to the half to end it. You can also settle early by paying off the rest, with a rebate on interest.</p>
  <p>Leases don't have this right. Ending one early usually means paying a large share of the remaining payments, so check the early termination terms before you sign.</p>

  <h2>Car finance commission claims: where things stand</h2>
  <p>The Financial Conduct Authority (FCA) set up a compensation scheme in March 2026 for people treated unfairly over commission on car finance taken out between 2007 and 2024. On 15 December 2026 it said it would no longer defend legal challenges to the scheme, so the scheme won't go ahead. It's very unlikely to set up a new one.</p>
  <p>Instead, complaints will be handled under the normal rules once the court case is paused, which the FCA has asked for until 16 February 2027. Your lender must reply within 8 weeks, and if you're not happy you can take it to the Financial Ombudsman Service for free. The FCA is also discussing faster redress arrangements with individual lenders, and says it will give a further update by the end of January 2027.</p>
  <ul>
    <li><strong>Already complained?</strong> You don't need to complain again. Keep your letters and wait for an update.</li>
    <li><strong>Not complained yet?</strong> If you think you had finance with commission, the FCA says to complain to your lender now.</li>
    <li><strong>You don't need a claims firm.</strong> Complaining is free. The FCA warns claims firms and law firms can take up to 36% of any compensation.</li>
  </ul>
  <p class="hint">This guide explains how car finance works. It isn't financial advice, and we don't recommend any lender, dealer or claims firm. MoneyHelper has free, impartial guidance on car finance.</p>

  <h2>Check your own numbers</h2>
  <p>Put your quotes into our <a href="${L('uk/car/lease-pcp-or-buy/')}">lease, PCP or buy calculator</a> to see which really costs least over the same time. Our <a href="${L('uk/car/car-cost-per-mile/')}">car cost per mile calculator</a> adds fuel, insurance and servicing on top.</p>`,
  sources: ext('https://www.fca.org.uk/news/statements/fca-not-defend-motor-finance-scheme-legal-challenges-sets-out-no-scheme-plans', 'FCA: will not defend motor finance scheme legal challenges, 15 December 2026') + ext('https://www.fca.org.uk/publications/policy-statements/ps26-3-motor-finance-consumer-redress-scheme', 'FCA: PS26/3 motor finance consumer redress scheme (March 2026)') + ext('https://www.moneyhelper.org.uk/en/everyday-money/buying-and-running-a-car/financing-buying-car-personal-contract-purchase-pcp', 'MoneyHelper: buying a car with PCP, including voluntary termination') + ext('https://www.moneyhelper.org.uk/en/everyday-money/buying-and-running-a-car/if-you-cant-afford-your-car-payments', "MoneyHelper: if you can't afford your car payments") + ext('https://www.financial-ombudsman.org.uk/', 'Financial Ombudsman Service'),
  related: Object.assign(['lease-pcp-buy', 'car-cost-per-mile'], { heading: 'Work it out for yourself' })
});

// ---------- Energy Direct Debit ----------
const DD_P = T_.next, DD_PREV = T_.current;
const DD_TYP = E.directDebitCheck({ elecKwh: 2500, gasKwh: 9500, prices: DD_P, monthly: 0, balance: 0 });
const DD_OLD = E.directDebitCheck({ elecKwh: 2500, gasKwh: 9500, prices: DD_PREV, monthly: 0, balance: 0 });
const DD_EXG = E.directDebitCheck({ elecKwh: 2500, gasKwh: 9500, prices: DD_P, monthly: 150, balance: 80 });
export const ddGuide = guide({
  path: 'uk/guides/energy-direct-debit-gone-up/', crumb: 'Energy Direct Debit',
  published: '2026-12-28', reviewed: '28 December 2026',
  meta: '<span>Reviewed 28 December 2026</span><span>Prices from Ofgem</span>',
  title: 'Why has my energy Direct Debit gone up, and is it right? | How Much Actually?',
  description: `How suppliers set your energy Direct Debit, why it rises with the price cap from 1 January 2027, how to check it's fair, how to challenge it and how to get credit back.`,
  h1: 'Why has my energy Direct Debit gone up, and is it right?',
  standfirst: `A typical home's bill on the energy price cap is about 26% higher from 1 January 2027, so many suppliers are raising Direct Debits. For a typical home, a fair payment at the new prices is about ${gbp(DD_TYP.fair)} a month, up from about ${gbp(DD_OLD.fair)} at October to December prices. Here's how to check whether yours is right, and what to do if it isn't.`,
  photo: 'photo-energy-direct-debit-1200', photoAlt: 'A man at his kitchen table checking his energy account on his phone, with a smart meter display and a bill beside him',
  body: (L) => `
  <h2>The short answer</h2>
  <p>A fair Direct Debit is roughly what you'll use over the next year, at today's prices, less any credit you already have (or plus any debt), split into 12. If your payment is well above that, ask your supplier to lower it. If it's below, it's better to pay a bit more now than to build up debt over winter.</p>

  <h2>Why it's going up now</h2>
  <p>There are usually three reasons, and often more than one applies:</p>
  <ul>
    <li><strong>Prices have risen.</strong> On the price cap, electricity goes from ${DD_PREV.electricity.unit}p to ${DD_P.electricity.unit}p per kWh and gas from ${DD_PREV.gas.unit}p to ${DD_P.gas.unit}p from 1 January 2027 (GB average, Direct Debit). Your supplier will often review your payment around a price change. Our guide to <a href="${L('uk/guides/january-2027-energy-price-cap/')}">January's price rise</a> explains it in full.</li>
    <li><strong>Your account is in debit.</strong> If you owe money, your supplier will usually spread it over the next 12 months, on top of what you're using.</li>
    <li><strong>Your supplier expects you to use more.</strong> If it's working from estimated readings, it may be guessing high. A meter reading fixes that.</li>
  </ul>

  <h2>Being in debit in winter is normal</h2>
  <p>Most homes use far more energy from November to March, but a Direct Debit is the same every month. So a well-set payment builds up credit in summer and uses it in winter. That means a small debit in February, or a credit balance in September, doesn't on its own mean your payment is wrong. What matters is where you'd be after a full year.</p>

  <h2>How to check yours in five minutes</h2>
  <ol>
    <li><strong>Find your yearly use</strong> in kWh, on your annual statement or in your supplier's app. Ofgem's typical home uses 2,500 kWh of electricity and 9,500 kWh of gas.</li>
    <li><strong>Note your balance</strong> today, and whether it's in credit or debit.</li>
    <li><strong>Note your prices</strong>, the unit rates and daily standing charges, from your bill. On a fixed deal these won't change until it ends.</li>
    <li><strong>Put them into our <a href="${L('uk/home-energy/energy-direct-debit-checker/')}">Direct Debit checker</a>.</strong> It works out a fair monthly payment and where your account would be after 12 more months at what you pay now.</li>
  </ol>
  <p>For example, a typical home paying £150 a month with £80 in credit should be paying about ${gbp(DD_EXG.fair)} at January's prices. At £150 it would end the year about ${gbp(-DD_EXG.yearEnd)} in debt.</p>

  <h2>What the rules say</h2>
  <p>Ofgem expects suppliers to base Direct Debits on accurate, up-to-date information, including your meter readings, and to set them so that any credit or debit is brought back towards zero over the next 12 months. Your supplier should explain how it worked out your payment if you ask.</p>
  <p>If you've built up more credit than you need, you can ask for it back, and your supplier must refund it promptly. Keeping a modest buffer going into winter can still make sense.</p>

  <h2>If you think it's too high</h2>
  <ul>
    <li><strong>Send a meter reading</strong>, with a photo, so your supplier isn't working from an estimate. A smart meter should do this for you; check it's sending readings.</li>
    <li><strong>Ask how it was worked out.</strong> Ask for the yearly use and prices it used, and compare them with your own.</li>
    <li><strong>Check what's really using the energy</strong> if the yearly figure looks high. It'll be heating, hot water and big appliances. Small things barely count, and <a href="${L('uk/home-energy/device-charging-cost/')}">charging your phone, iPad and laptop</a> comes to a few pounds a year each.</li>
    <li><strong>Ask for a lower amount</strong> in the app or by phone, showing your own sums. Suppliers can refuse if your figure wouldn't cover what you use.</li>
    <li><strong>Complain if it isn't sorted.</strong> Use your supplier's complaints process. After 8 weeks, or if you get a final answer you're unhappy with, you can go to the Energy Ombudsman for free.</li>
  </ul>
  <p>Don't cancel the Direct Debit to get round it. You'll usually lose the Direct Debit price, which is lower than paying on receipt of a bill, and you'll still owe what you use.</p>

  <h2>If you're struggling to pay</h2>
  <p>Contact your supplier before you fall behind and ask about a payment plan or any hardship support. Suppliers must take your ability to pay into account. Citizens Advice can help for free.</p>`,
  sources: ext('https://www.ofgem.gov.uk/decision/direct-debit-market-compliance-review-progress-update', 'Ofgem: Direct Debit compliance review (balances returned towards zero over 12 months)') + ext('https://www.ofgem.gov.uk/sites/default/files/2024-03/Customer%20credit%20balance%20explanatory%20note.pdf', 'Ofgem: customer credit balances, Direct Debits based on accurate information') + ext('https://www.ofgem.gov.uk/news/changes-energy-price-cap-between-1-january-and-31-march-2027', 'Ofgem: changes to the price cap, 1 January to 31 March 2027') + ext('https://www.ofgem.gov.uk/your-energy-supply/your-energy-bill/energy-price-cap-unit-rates-and-standing-charges', 'Ofgem: price cap unit rates and standing charges') + ext('https://www.energyombudsman.org/', 'Energy Ombudsman') + ext('https://www.citizensadvice.org.uk/consumer/energy/energy-supply/', 'Citizens Advice: energy supply help'),
  related: Object.assign(['energy-direct-debit', 'energy-bill-increase'], { heading: 'Work it out for your home' })
});

// ---------- Budget ----------
const BUD_EX = E.budget({
  income: [{ amount: 2400, per: 'month' }, { amount: 1650, per: 'month' }],
  spend: [
    { group: 'Home', amount: 1800, per: 'month', label: 'Rent or mortgage' }, { group: 'Home', amount: 175, per: 'month', label: 'Council tax' }, { group: 'Home', amount: Math.round(DD_TYP.fair), per: 'month', label: 'Gas and electricity' },
    { group: 'Food', amount: 110, per: 'week', label: 'Food shopping' }, { group: 'Getting around', amount: 650, per: 'year', label: 'Car insurance' }, { group: 'Getting around', amount: 160, per: 'month', label: 'Fuel' },
    { group: 'Treats', amount: 1800, per: 'year', label: 'Holidays' }, { group: 'Treats', amount: 600, per: 'year', label: 'Christmas and birthdays' }, { group: 'Treats', amount: 65, per: 'month', label: 'Subscriptions' }
  ]
});
const YEARLY = 650 + 1800 + 600;
export const budgetGuide = guide({
  path: 'uk/guides/how-to-make-a-budget/', crumb: 'How to make a budget',
  published: '2026-12-28', reviewed: '28 December 2026',
  meta: '<span>Reviewed 28 December 2026</span><span>About 5 minutes to read</span>',
  title: 'How to make a budget that actually works (UK) | How Much Actually?',
  description: 'A simple way to budget: work from take-home pay, turn every bill into a monthly figure, plan for the yearly ones, and cut the big three before the small stuff. With a free budget planner.',
  h1: 'How to make a budget that actually works',
  standfirst: "Budgets usually go wrong in one of two ways: they miss the bills that only come once a year, or they try to cut lots of small things instead of a few big ones. Here's a way of doing it that avoids both, and takes about half an hour.",
  photo: 'photo-budget-planner-1200', photoAlt: 'A couple at their dining table working through their budget with a notebook, calculator and laptop',
  body: (L) => `
  <h2>1. Start with what actually reaches your account</h2>
  <p>Use your take-home pay, after tax, National Insurance, pension and any student loan, not your salary. Add Child Benefit, other benefits and anything else that comes in regularly. If your pay varies, use a typical month, not your best one. Not sure of the figure? Our <a href="${L('uk/money/take-home-pay-calculator/')}">take-home pay calculator</a> works it out.</p>

  <h2>2. Get your real spending from your bank statements</h2>
  <p>Go through the last two or three months of statements and list every regular payment: Direct Debits, standing orders, card subscriptions, and the rough amount you spend on food and fuel. People who guess usually come in low. Most find at least one subscription or payment they'd forgotten about.</p>

  <h2>3. Turn everything into the same period</h2>
  <p>Bills come weekly, monthly, quarterly and yearly, so put them all on the same footing. A month is easiest, because most pay and bills are monthly. A weekly amount times 52 and divided by 12 gives the monthly figure (it's not times 4, which leaves out about one month a year). A yearly bill divided by 12 is what to set aside each month.</p>

  <h2>4. Don't forget the yearly bills</h2>
  <p>This is where most budgets go wrong. Car insurance, the TV licence, holidays, Christmas and birthdays don't show up every month, so they're easy to leave out, and then they arrive as a shock. In our example below they add up to ${gbp(YEARLY)} a year, or ${gbp(YEARLY / 12)} a month that needs putting aside. A separate savings pot for them, topped up each payday, takes the sting out.</p>

  <h2>5. Look at the biggest three costs first</h2>
  <p>For most homes the biggest costs are housing, food and energy or the car. A small saving on one of those usually beats cancelling lots of little things. Ask, for each one: am I on the best deal I can get, and is there a cheaper way to get the same thing? For example, check your <a href="${L('uk/home-energy/energy-direct-debit-checker/')}">energy Direct Debit is right</a>, look at your <a href="${L('uk/money/council-tax-band-checker/')}">council tax band</a>, and see <a href="${L('uk/money/subscription-cost-calculator/')}">which subscriptions you could cancel</a>.</p>

  <h2>A worked example</h2>
  <p>A couple taking home £2,400 and £1,650 a month, renting for £1,800, with a car and a typical energy bill. Every figure here is an example, not an average.</p>
  <table class="period-table num" style="max-width:560px"><caption class="sr-only">Example monthly budget</caption>
    <thead><tr><th scope="col" style="text-align:left">A month</th><th scope="col">Amount</th></tr></thead>
    <tbody>
      <tr><td style="text-align:left">Comes in</td><td>${gbp(BUD_EX.income)}</td></tr>
      ${Object.entries(BUD_EX.groups).map(([g, v]) => `<tr><td style="text-align:left">${g}</td><td>${gbp(v)}</td></tr>`).join('')}
      <tr class="total-row"><td style="text-align:left">Left over</td><td>${gbp(BUD_EX.left)}</td></tr>
    </tbody></table>
  <p>Food at £110 a week is ${gbp(110 * 52 / 12)} a month, not £440. And the three yearly bills alone need ${gbp(YEARLY / 12)} a month. Leave them out and this couple would think they had ${gbp(BUD_EX.left + YEARLY / 12)} spare, and be caught out in the summer.</p>

  <h2>What about rules like 50/30/20?</h2>
  <p>The 50/30/20 rule says spend about half your take-home pay on needs, 30% on wants and 20% on saving or paying off debt. It's a useful sense check, but for many people in the UK, housing alone takes more than half their pay. Don't feel you've failed if your numbers don't fit. What matters is that more comes in than goes out, and that you know where it goes.</p>

  <h2>If it doesn't add up</h2>
  <p>If you're spending more than comes in, start with the biggest costs, and check you're getting all the help you're entitled to: a benefits check takes ten minutes on MoneyHelper. If you're behind on bills or borrowing to get by, free, confidential debt advice from MoneyHelper, StepChange or Citizens Advice can help, and it's worth talking to them early.</p>

  <h2>Do it now</h2>
  <p>Our <a href="${L('uk/money/budget-planner/')}">budget planner</a> does the sums for you. Put in each amount the way you pay it, weekly, monthly or yearly, and it turns everything into a monthly figure and shows your three biggest costs. Nothing you type is saved or sent anywhere.</p>`,
  sources: ext('https://www.moneyhelper.org.uk/en/everyday-money/budgeting/budget-planner', 'MoneyHelper: budget planner and budgeting help') + ext('https://www.moneyhelper.org.uk/en/benefits/benefits-calculator', 'MoneyHelper: benefits calculator') + ext('https://www.moneyhelper.org.uk/en/money-troubles/dealing-with-debt/debt-advice-locator', 'MoneyHelper: free debt advice locator') + ext('https://www.stepchange.org/', 'StepChange: free debt advice') + ext('https://www.citizensadvice.org.uk/debt-and-money/', 'Citizens Advice: debt and money'),
  related: Object.assign(['budget-planner', 'take-home-pay'], { heading: 'Work it out for yourself' })
});

// ---------- £100 Household Energy Payment ----------
export const epGuide = guide({
  path: 'uk/guides/100-household-energy-payment/', crumb: '£100 energy payment',
  published: '2026-12-28', reviewed: '28 December 2026',
  meta: '<span>Reviewed 28 December 2026</span><span>England</span><span>From gov.uk</span>',
  title: '£100 Household Energy Payment 2027: who gets it, when and how | How Much Actually?',
  description: 'About 20 million homes in England get a one-off £100 from 4 January 2027. Who qualifies, how it is paid, the 1 March bank details deadline, and what to do if you are in band E to H.',
  h1: 'The £100 energy payment: who gets it, and when',
  standfirst: "About 20 million homes in England, roughly 4 in every 5, get a one-off £100 towards energy bills from 4 January 2027. Most people won't need to do anything. Here's who qualifies, how it's paid, and what to do if you miss out.",
  photo: 'photo-energy-payment-1200', photoAlt: 'A woman in her kitchen checking her phone, with a smart meter display and a bill on the worktop',
  body: (L) => `
  <h2>Who gets it</h2>
  <p>Your household gets £100 if your home is in council tax band A, B, C or D, and it's your main home on 4 January 2027. That's it. It doesn't matter how old you are, what you earn, or how you heat your home, so homes on heating oil qualify too.</p>
  <ul>
    <li><strong>One payment per home.</strong> If two of you share the council tax bill, one of you gets it.</li>
    <li><strong>Only your main home.</strong> Second homes and empty homes don't qualify, and owning two homes in bands A to D still means one payment.</li>
    <li><strong>You don't have to pay council tax.</strong> Homes where everyone is a student, or where council tax support takes the bill to zero, still qualify in bands A to D.</li>
    <li><strong>Shared houses.</strong> If you rent a room and your landlord pays the council tax, nobody in the house gets the main payment.</li>
  </ul>
  <p>Not sure of your band? It's on your council tax bill, or you can look it up on gov.uk. Our <a href="${L('uk/home-energy/100-energy-payment-checker/')}">£100 payment checker</a> takes four quick questions.</p>

  <h2>How you'll be paid</h2>
  <ul>
    <li><strong>If you pay council tax by Direct Debit</strong>, your council should pay the £100 straight into that account from 4 January. You don't need to apply.</li>
    <li><strong>If you pay another way</strong>, your council will write asking for your bank details. Councils must also offer a way to do it if you can't go online.</li>
    <li><strong>If you don't send your details by 1 March 2027</strong>, the council can put the £100 on your council tax account as a credit instead. You can ask for it back if you'd rather have the money.</li>
  </ul>
  <p>Every eligible home should get a letter in January. Most payments are expected by 31 March, and it shows on bank statements as GOV ENERGY PAYMENT. The £100 isn't taxable, you don't need to tell HMRC, and it doesn't count as income for benefits.</p>

  <h2>Watch out for scams</h2>
  <p>A payment that needs your bank details is an easy target. Only give them through your council's own website or the letter it sends you. If you get a text, email or call asking for them, don't reply: contact your council directly using the details on its website or your bill.</p>

  <h2>If you're in band E to H</h2>
  <p>You won't get the main payment. Councils have a £100 million fund to help households who struggle with energy bills but don't qualify, for example low-income, disabled or older people in bigger homes, tenants in shared houses, and some households using heating oil. Each council sets its own rules and should publish them by 12 February 2027, so check your council's website then.</p>
  <p>Challenging your band now won't help with this payment. It's your band on 4 January 2027 that counts, even if a change is later backdated. If you do think your band is wrong, our <a href="${L('uk/guides/wrong-council-tax-band/')}">council tax band guide</a> explains how to check safely.</p>

  <h2>Wales, Scotland and Northern Ireland</h2>
  <p>The payment is for England. The Welsh and Scottish governments have said they'll provide something similar, with details in their own budgets. Northern Ireland isn't covered by this scheme.</p>

  <h2>Put it in context</h2>
  <p>The £100 arrives just as prices under the energy price cap go up. A typical home's bill is about 26% higher from 1 January 2027, so £100 covers a bit over two weeks of a typical energy bill at the new prices. It's worth checking your <a href="${L('uk/home-energy/energy-direct-debit-checker/')}">Direct Debit is set right</a> too, and our guide to <a href="${L('uk/guides/january-2027-energy-price-cap/')}">January's price rise</a> explains what's changing.</p>`,
  sources: ext('https://www.gov.uk/government/publications/household-energy-payment-2027-factsheet-for-households/household-energy-payment-2027-factsheet-for-households', 'gov.uk: Household Energy Payment 2027, factsheet for households') + ext('https://www.gov.uk/government/news/100-household-energy-payment-factsheet', 'gov.uk: £100 Household Energy Payment factsheet and questions') + ext('https://www.gov.uk/council-tax-bands', 'gov.uk: check your council tax band') + ext('https://www.ofgem.gov.uk/news/changes-energy-price-cap-between-1-january-and-31-march-2027', 'Ofgem: price cap, 1 January to 31 March 2027'),
  related: Object.assign(['energy-payment', 'energy-direct-debit'], { heading: 'Check your own' })
});

// ---------- Council tax band ----------
const CTD = 2392; // average Band D in England, 2026-27 (MHCLG)
const ctBand = (n) => Math.round(CTD * n / 9);
const CT_EX = E.councilTaxBand({ value: 250000, region: 'nw' });
export const ctGuide = guide({
  path: 'uk/guides/wrong-council-tax-band/', crumb: 'Wrong council tax band?',
  published: '2026-12-28', reviewed: '28 December 2026',
  meta: '<span>Reviewed 28 December 2026</span><span>England, Wales and Scotland</span>',
  title: 'Are you in the wrong council tax band? How to check and challenge it | How Much Actually?',
  description: 'Council tax bands still use 1991 values (2003 in Wales). How to tell if yours is wrong, the evidence the Valuation Office accepts, the risk of going up a band, and how refunds work.',
  h1: 'Are you in the wrong council tax band?',
  standfirst: `Council tax bands in England and Scotland are still based on what homes were worth on 1 April 1991, and in Wales on 1 April 2003. Some homes were put in the wrong band at the start and never moved. With the average Band D bill in England at ${gbp(CTD)} this year, being in Band E when you should be in D costs about ${gbp(ctBand(11) - CTD)} a year. Here's how to check, and how to challenge it safely.`,
  photo: 'photo-council-tax-band-1200', photoAlt: 'A red-brick semi-detached house on a quiet street in autumn',
  body: (L) => `
  <h2>How bands work</h2>
  <p>Every home is in a band, A to H in England and Scotland and A to I in Wales, based on what it would have sold for on the valuation date. Your council sets one Band D charge, and the other bands are a fixed share of it. In England, Band A pays six-ninths of Band D and Band H pays twice Band D.</p>
  <table class="period-table num" style="max-width:620px"><caption class="sr-only">Council tax bands in England and what each pays</caption>
    <thead><tr><th scope="col" style="text-align:left">England</th><th scope="col">Value on 1 April 1991</th><th scope="col">Average bill 2026-27</th></tr></thead>
    <tbody>
      <tr><td style="text-align:left">A</td><td>Up to £40,000</td><td>${gbp(ctBand(6))}</td></tr>
      <tr><td style="text-align:left">B</td><td>£40,001 to £52,000</td><td>${gbp(ctBand(7))}</td></tr>
      <tr><td style="text-align:left">C</td><td>£52,001 to £68,000</td><td>${gbp(ctBand(8))}</td></tr>
      <tr><td style="text-align:left">D</td><td>£68,001 to £88,000</td><td>${gbp(CTD)}</td></tr>
      <tr><td style="text-align:left">E</td><td>£88,001 to £120,000</td><td>${gbp(ctBand(11))}</td></tr>
      <tr><td style="text-align:left">F</td><td>£120,001 to £160,000</td><td>${gbp(ctBand(13))}</td></tr>
      <tr><td style="text-align:left">G</td><td>£160,001 to £320,000</td><td>${gbp(ctBand(15))}</td></tr>
      <tr><td style="text-align:left">H</td><td>Over £320,000</td><td>${gbp(ctBand(18))}</td></tr>
    </tbody></table>
  <p class="hint">Bills are the England average Band D of ${gbp(CTD)} for 2026-27, shared out by the legal ratios. Your council's own charge will differ, from about £1,000 to over £2,700 at Band D.</p>
  <p>Wales has nine bands from 2003 values (up to £44,000 for Band A, over £424,000 for Band I). Scotland has eight from 1991 values, but lower thresholds (up to £27,000 for Band A, over £212,000 for Band H).</p>

  <h2>Signs your band might be wrong</h2>
  <ul>
    <li>Homes just like yours on the same street are in a lower band.</li>
    <li>Your home was built or converted around 1991 to 1993 (2003 to 2005 in Wales), when banding was done quickly.</li>
    <li>It was a flat or house that's been split up, merged or changed use, and the band was never looked at again.</li>
    <li>Our <a href="${L('uk/money/council-tax-band-checker/')}">council tax band checker</a> puts it lower than your band, and not just by a whisker.</li>
  </ul>
  <p>Extensions and improvements don't count. Your band reflects the home as it was on the valuation date, and isn't changed by work you've done since until the home is sold.</p>

  <h2>Check your neighbours first</h2>
  <p>This is the single most useful step. Look up your street on <a href="https://www.gov.uk/council-tax-bands" rel="noopener">gov.uk</a> (England and Wales) or the <a href="https://www.saa.gov.uk/" rel="noopener">Scottish Assessors</a> site. If identical homes nearby, the same type, size, age and style, are in a lower band, you may have a case. If they're all in your band, you very probably don't.</p>

  <h2>The risk: a challenge can put you up</h2>
  <p>When the Valuation Office looks again, it can decide your home is in too low a band. Similar homes nearby can be looked at too. That's why you should only go ahead with good evidence.</p>

  <h2>What evidence counts</h2>
  <p>The Valuation Office asks for up to five similar homes in a lower band, in the same street or estate (or the same village in the countryside). Sale prices also help, if they're close to the valuation date: sales between April 1989 and March 1993 in England, or April 2001 and March 2005 in Wales. You can look up sale prices from 1995 on gov.uk.</p>
  <p>Estimates from house price indexes or property websites don't count as strong evidence. That includes our checker, which uses Nationwide's regional averages. It's a good first test, but your challenge needs real homes and real sales.</p>

  <h2>How to challenge</h2>
  <p>In England and Wales, use the gov.uk online service. There are two routes:</p>
  <ul>
    <li><strong>A proposal</strong>, if you've been paying council tax at the home for less than 6 months, the band changed in the last 6 months, or the home or area has physically changed. A decision usually takes up to 4 months, and you can appeal to the Valuation Tribunal if you disagree.</li>
    <li><strong>A band review</strong>, if you've been there longer and nothing has changed but you think the band is wrong. You'll need the evidence above. It can take up to 12 months, and there's no right of appeal.</li>
  </ul>
  <p>In Scotland, contact your local Assessor. Keep paying your current bill while it's looked at.</p>
  <p>It's free. You don't need to pay a firm to do it for you.</p>

  <h2>If you win</h2>
  <p>The Valuation Office changes your band and tells your council, which revises your bill and pays back what you've overpaid. If the band was wrong from when you moved in, the refund can cover several years. For example, a D that should have been a C, at the England average, is about ${gbp(CTD - ctBand(8))} a year.</p>

  <h2>What's happening in Wales</h2>
  <p>A revaluation of Welsh homes had been due to take effect on 1 April 2028. In November 2026 the Welsh Government asked the Senedd to delay it to 1 April 2032. Until then, Welsh bands keep using 2003 values.</p>

  <h2>Check yours</h2>
  <p>Put what your home would sell for today and your area into our <a href="${L('uk/money/council-tax-band-checker/')}">council tax band checker</a>. For example, a home worth ${gbp(250000)} in the North West would have been worth roughly ${gbp(CT_EX.past)} in 1991, which is band ${CT_EX.band}. If yours is higher, check your neighbours' bands before you do anything else.</p>`,
  sources: ext('https://www.gov.uk/challenge-council-tax-band', 'gov.uk: challenge your council tax band (routes, evidence, timescales, appeals)') + ext('https://www.gov.uk/council-tax-bands', 'gov.uk: check your council tax band') + ext('https://www.legislation.gov.uk/ukpga/1992/14/section/5', 'Local Government Finance Act 1992, section 5 (bands and ratios in England and Wales)') + ext('https://www.legislation.gov.uk/ukpga/1992/14/section/74', 'Local Government Finance Act 1992, section 74 (bands in Scotland)') + ext('https://www.gov.uk/government/statistics/council-tax-levels-set-by-local-authorities-in-england-2026-to-2027/council-tax-levels-set-by-local-authorities-in-england-2026-to-2027', 'MHCLG: council tax levels in England 2026 to 2027 (average Band D £2,392)') + ext('https://www.gov.wales/written-statement-laying-council-tax-revaluation-year-amendment-wales-order-2026', 'Welsh Government: revaluation date to move from 2028 to 2032, 24 November 2026') + ext('https://www.saa.gov.uk/', 'Scottish Assessors Association'),
  related: Object.assign(['council-tax-band', 'budget-planner'], { heading: 'Work it out for your home' })
});

// ---------- Premium Bonds ----------
const PB = E.PREMIUM_BONDS;
const pct1 = (x) => (Math.round(x * 1000) / 10).toLocaleString('en-GB') + '%';
const pct2 = (x) => (Math.round(x * 10000) / 100).toLocaleString('en-GB') + '%';
const PB_ROWS = [1000, 5000, 10000, 20000, 50000].map((amount) => ({ amount, ...E.premiumBonds({ amount }) }));
const PB_TOTAL = PB.prizes.reduce((t, [, n]) => t + n, 0);
const jackpotOdds = (amount) => Math.round(1 / (amount * 12 / PB.odds * PB.prizes[0][1] / PB_TOTAL) / 1000) * 1000;
const PB_1K = PB_ROWS[0], PB_10K = PB_ROWS[2], PB_50K = PB_ROWS[4];
export const premiumBondsGuide = guide({
  path: 'uk/guides/are-premium-bonds-worth-it/', crumb: 'Are Premium Bonds worth it?',
  published: '2026-12-28', reviewed: '28 December 2026',
  meta: `<span>Reviewed 28 December 2026</span><span>Prize rate ${pct2(PB.rate)}</span><span>From NS&amp;I</span>`,
  title: "Are Premium Bonds worth it? What you'd really win | How Much Actually?",
  description: `The Premium Bonds prize rate is ${pct2(PB.rate)}, but most people win less. See what a typical year brings with £1,000 to £50,000, how that compares with savings after tax, and who they suit.`,
  h1: 'Are Premium Bonds worth it?',
  standfirst: `They can be if you pay tax on your savings interest and have a fairly large amount to put in. If your interest is tax-free anyway, a good savings account or cash ISA will usually beat a typical year of prizes. The prize rate is ${pct2(PB.rate)}, but most people win less than that, and with ${gbp(1000)} the most likely result in a year is nothing at all.`,
  photo: 'photo-premium-bonds-couple-1200', photoAlt: 'A couple on their sofa looking at their savings on a laptop, with a money jar and a notebook on the table',
  body: (L) => `
  <h2>Why most people win less than ${pct2(PB.rate)}</h2>
  <p>Premium Bonds don't pay interest. Each £1 you put in is a Bond, and every month each Bond has a ${PB.odds.toLocaleString('en-GB')} to 1 chance of winning a prize, from £25 up to £1 million. The ${pct2(PB.rate)} is the size of the whole prize pot compared with all the money in Premium Bonds.</p>
  <p>A slice of that pot goes on big prizes that hardly anyone wins. They push the average up without helping the typical person, in the same way that one millionaire walking into a pub raises the average wealth in the room. So it's better to look at a typical year.</p>

  <h2>What a typical year looks like</h2>
  <p>We ran 20,000 pretend people through a year of draws, using NS&amp;I's odds and the real mix of prizes from ${PB.draw}. "Typical" is the middle result: half of people win more, and half win less.</p>
  <table class="period-table num" style="max-width:660px"><caption class="sr-only">Typical Premium Bonds winnings in a year by amount held, against a savings account</caption>
    <thead><tr><th scope="col" style="text-align:left">You have</th><th scope="col">Win nothing</th><th scope="col">Typical year</th><th scope="col">Savings at ${pct2(PB.savingsDefault / 100)}</th></tr></thead>
    <tbody>${PB_ROWS.map((r) => `<tr><td style="text-align:left">${gbp(r.amount)}</td><td>${r.pNothing < 0.01 ? 'Under 1%' : Math.round(r.pNothing * 100) + '%'}</td><td>${gbp(r.median)}</td><td>${gbp(r.amount * PB.savingsDefault / 100)}</td></tr>`).join('')}</tbody></table>
  <p class="hint">The savings column is before any tax, at ${pct2(PB.savingsDefault / 100)}, the rate on ${PB.savingsName} when we checked. Other banks may pay more.</p>
  <p>With ${gbp(1000)}, more than half of people win nothing in a year. With ${gbp(10000)} you'd almost certainly win something, and a typical year brings about ${gbp(PB_10K.median)}. Even with the maximum ${gbp(PB.max)}, the typical year is about ${gbp(PB_50K.median)}, or ${pct1(PB_50K.median / PB.max)}.</p>

  <h2>When they can beat a savings account</h2>
  <p>Premium Bond prizes are free of tax. Savings interest might not be. Most basic rate taxpayers can earn £1,000 of interest a year before paying tax on it, higher rate taxpayers £500, and additional rate taxpayers nothing. At ${pct2(PB.savingsDefault / 100)}, you'd reach £1,000 of interest with about ${gbp(1000 / PB.savingsDefault * 100)} in savings.</p>
  <p>Once you're over your allowance, the sums change. Take someone with ${gbp(PB.max)} in Premium Bonds and a typical year of ${gbp(PB_50K.median)}. To match that from a savings account where all the interest is taxed, a basic rate taxpayer would need a rate of about ${pct2(PB_50K.median / PB.max / 0.8)}, and a higher rate taxpayer about ${pct2(PB_50K.median / PB.max / 0.6)}.</p>
  <p>The gap widens from 6 April 2027, when tax on savings interest goes up to 24%, 44% and 49%. Premium Bond prizes stay tax-free. Our <a href="${L('uk/guides/savings-tax-2027/')}">guide to the savings tax rise</a> explains who's affected.</p>

  <h2>Try a cash ISA first</h2>
  <p>If tax is your reason for looking at Premium Bonds, check whether you've used your ISA allowance. You can put up to £20,000 into ISAs this tax year, the interest is tax-free, and you know what you'll get. NS&amp;I's own Direct ISA was paying 4.05% when we checked, which is more than a typical year of Premium Bonds at any amount in our table.</p>

  <h2>What are the chances of winning a million?</h2>
  <p>Two people win £1 million every month. With ${gbp(1000)} in Premium Bonds for a whole year, the odds of being one of them are about 1 in ${jackpotOdds(1000).toLocaleString('en-GB')}. With the maximum ${gbp(PB.max)}, they're about 1 in ${jackpotOdds(PB.max).toLocaleString('en-GB')}. It does happen, but it isn't a reason to pick them on its own.</p>
  <p>Every eligible Bond has the same chance in each draw, however old it is or wherever you live. People with more money in simply have more Bonds.</p>

  <h2>Who they suit</h2>
  <ul>
    <li>You've used your ISA allowance and pay tax on your savings interest.</li>
    <li>You have several thousand pounds or more to put in, so your winnings are less of a lottery from year to year.</li>
    <li>You want your money backed by the Treasury in full. Bank and building society savings are protected up to £120,000 per person, per banking group.</li>
    <li>You'd enjoy the monthly draw and wouldn't mind a year when you win less than you'd have earned in interest.</li>
  </ul>
  <p>They're a poor fit if you need a regular income from your savings, or you only have a small amount to put away and would rather see it grow steadily. And if you have debts on a credit card or overdraft, paying those off will nearly always save you more than any savings can earn.</p>

  <h2>Check your own figures</h2>
  <p>Our <a href="${L('uk/money/premium-bonds-calculator/')}">Premium Bonds calculator</a> shows a typical win, an unlucky year and a lucky one for the amount you have, against a savings account at any rate and after tax. We're not financial advisers, so treat it as a way of checking the sums.</p>`,
  sources: ext('https://www.nsandi.com/products/premium-bonds', 'NS&amp;I: Premium Bonds, prize fund rate, odds and limits') + ext('https://www.nsandi.com/get-to-know-us/monthly-prize-allocation', 'NS&amp;I: how prizes are shared out, December 2026 draw') + ext('https://www.nsandi.com/products/direct-saver', 'NS&amp;I: Direct Saver rate') + ext('https://www.nsandi.com/products/direct-isa', 'NS&amp;I: Direct ISA rate') + ext('https://www.gov.uk/apply-tax-free-interest-on-savings', 'gov.uk: tax on savings interest and your allowance') + ext('https://www.gov.uk/government/publications/budget-2026-overview-of-tax-legislation-and-rates-ootlar/annex-a-rates-and-allowances', 'gov.uk: Budget 2026 tax rates, including savings rates from April 2027'),
  related: Object.assign(['premium-bonds', 'savings-tax'], { heading: 'Work it out for yourself' })
});

// ---------- Commuting by train ----------
const CM = { weeks: 44, dayReturn: 30, weekly: 120, monthly: 460, annual: 4800, flexi: 190 };
const CM_ROWS = [1, 2, 3, 4, 5].map((days) => { const o = E.commuteCost({ ...CM, days }).options, c = (k) => (o.find((x) => x.key === k) || {}).cost; return { days, day: c('day'), flexi: c('flexi'), annual: c('year'), best: o[0] }; });
const CM_BREAK = CM.annual / CM.dayReturn;
export const commuteGuide = guide({
  path: 'uk/guides/season-ticket-or-flexi-season/', crumb: 'Season ticket or Flexi Season?',
  published: '2026-12-28', reviewed: '28 December 2026',
  meta: '<span>Reviewed 28 December 2026</span><span>From National Rail and gov.uk</span>',
  title: "Season ticket, Flexi Season or day tickets: what's cheapest? | How Much Actually?",
  description: "How to work out the cheapest train ticket for the days you're really in the office, what's happening to rail fares in March 2027, and the refund rule that catches people out.",
  h1: "Season ticket, Flexi Season or day tickets: what's cheapest for your commute?",
  standfirst: "It mostly comes down to how many days a week you travel. One day usually means day tickets, two is what a Flexi Season is made for, and five means a full season ticket. Three and four are the ones to check, because the answer depends on your own fares. Here's how to work it out, and what we know so far about fares from March 2027.",
  photo: 'photo-commute-1200', photoAlt: 'A commuter waiting on a station platform with her ticket as the train pulls in',
  body: (L) => `
  <h2>The tickets, in plain terms</h2>
  <ul>
    <li><strong>Day returns</strong> cost the most for each trip, but you only pay when you go.</li>
    <li><strong>A Flexi Season</strong> gives you any 8 days of travel in 28 days, and costs at least 20% less than a monthly season ticket. You don't have to choose the days in advance.</li>
    <li><strong>A weekly or monthly season</strong> covers as many trips as you like on your route, weekends included.</li>
    <li><strong>An annual season</strong> is the cheapest way to travel every day, usually costing about the same as 40 weekly tickets, but you pay for the year up front.</li>
  </ul>

  <h2>A worked example</h2>
  <p>Here's what a year costs for someone who travels ${CM.weeks} weeks of it. We've made up the fares to show how the sums work: a ${gbp(CM.dayReturn)} day return, a ${gbp(CM.flexi)} Flexi Season and an annual season at ${gbp(CM.annual)}.</p>
  <table class="period-table num" style="max-width:660px"><caption class="sr-only">Example yearly commuting cost by days a week and ticket type</caption>
    <thead><tr><th scope="col" style="text-align:left">Days a week</th><th scope="col">Day returns</th><th scope="col">Flexi Season</th><th scope="col">Annual season</th></tr></thead>
    <tbody>${CM_ROWS.map((r) => { const m = Math.min(r.day, r.flexi, r.annual), f = (v) => v === m ? `<strong>${gbp(v)}</strong>` : gbp(v); return `<tr><td style="text-align:left">${r.days}</td><td>${f(r.day)}</td><td>${f(r.flexi)}</td><td>${f(r.annual)}</td></tr>`; }).join('')}</tbody></table>
  <p class="hint">The cheapest is in bold. For 3 or more days, the Flexi Season column adds day returns for the extra days.</p>
  <p>On these fares a Flexi Season wins from two days to four, though by four days there's only ${gbp(CM_ROWS[3].annual - CM_ROWS[3].flexi)} a year in it, and the annual ticket would cover your weekends too. On your line it could flip at three.</p>

  <h2>A quick sum for your own route</h2>
  <p>Look up your fares on National Rail's season ticket calculator, then divide the annual price by the day return. In our example that's ${gbp(CM.annual)} divided by ${gbp(CM.dayReturn)}, which is ${CM_BREAK} days. If you'll travel more days than that in a year, the annual ticket beats day returns. Over ${CM.weeks} weeks it works out at about ${(Math.round(CM_BREAK / CM.weeks * 10) / 10).toLocaleString('en-GB')} days a week.</p>
  <p>Do it with the days you really go in, not the days in your contract. Holidays, sick days, school plays and working from home when the trains are bad all bring the number down.</p>

  <h2>Will fares go up in March 2027?</h2>
  <p>It hasn't been announced yet, as far as we can find (28 December 2026). Regulated fares in England, which include most season tickets, have been frozen since March 2026, and National Rail says the freeze runs until March 2027. In the last rise before that, in March 2025, they went up by 4.6%.</p>
  <p>If fares do rise, each 1% would add ${gbp(CM.annual / 100)} a year to a ${gbp(CM.annual)} season ticket. When you buy a season ticket you pay the price on the day, so renewing before any rise takes effect keeps the old price for as long as the ticket lasts. That's only worth doing if you're sure you'll keep commuting, because of the refund rule below. Scotland, Wales and Transport for London set their own fares.</p>

  <h2>What about the 60p-a-mile cap?</h2>
  <p>On 17 December 2026 the government said it will cap long-distance Anytime tickets at 60p a mile once Great British Railways starts, which is due in 2027. It could make a big difference if you go in now and then from a long way off: the government says the London to Bristol Anytime fare will halve. The announcement doesn't mention season tickets, so don't count on it for a daily commute.</p>

  <h2>The refund rule that catches people out</h2>
  <p>You can hand back a season ticket and get some money back, but not a simple share of what's left. The train company works out what you'd have paid for shorter tickets up to that day, takes it off, and may charge up to £10. Because an annual ticket is priced so much lower, that eats up the refund quickly. National Rail says an annual ticket may be worth nothing after 10 months and 12 days.</p>
  <p>So if you might change jobs, move, or be asked to work from home, a monthly ticket or Flexi Season could be the safer choice even if it costs a little more.</p>

  <h2>Ways to pay less</h2>
  <ul>
    <li><strong>Ask about a season ticket loan.</strong> Many employers will buy the annual ticket and take it back from your pay over the year, with no interest.</li>
    <li><strong>Use a railcard on day returns.</strong> Most railcards don't work on season tickets or Flexi Seasons, but they can cut the cost of day tickets. Check the times, as some don't apply in the morning peak.</li>
    <li><strong>Go in later if you can.</strong> An Off-Peak return on a couple of days a week can beat every other option.</li>
    <li><strong>In London, compare contactless.</strong> Flexi Seasons aren't sold for trips entirely within zones 1 to 6. Pay as you go has a weekly cap, so from Monday to Sunday it won't cost more than a 7-day Travelcard.</li>
    <li><strong>Claim when trains are late.</strong> You can claim Delay Repay on season tickets and Flexi Seasons too. It's easy to forget, and it adds up over a year.</li>
  </ul>

  <h2>Check yours</h2>
  <p>Put your own fares and days into our <a href="${L('uk/car/train-commute-cost-calculator/')}">train commute calculator</a> and it'll show the cheapest ticket and what each day in the office costs. Thinking about a job with a longer trip? Our <a href="${L('uk/money/is-a-new-job-worth-it/')}">new job calculator</a> sets the travel against the extra pay.</p>`,
  sources: ext('https://www.nationalrail.co.uk/tickets-railcards-and-offers/ticket-types/flexi-season-tickets/', 'National Rail: Flexi Season tickets') + ext('https://www.nationalrail.co.uk/tickets-railcards-and-offers/ticket-types/season-tickets/', 'National Rail: season tickets, refunds and London travel') + ext('https://www.nationalrail.co.uk/tickets-railcards-and-offers/ticket-types/season-ticket-calculator/', 'National Rail: season ticket calculator') + ext('https://www.nationalrail.co.uk/faresfreeze/', 'National Rail: fares frozen in England until March 2027') + ext('https://www.bbc.co.uk/news/articles/cwygx71g3n7o', 'BBC News: rail fares to be frozen, and the March 2025 rise') + ext('https://www.gov.uk/government/news/pms-10-year-plan-for-britain-end-to-rip-off-rail-fares-and-free-bus-travel-for-16-and-17-year-olds-17-december-2026', 'gov.uk: 60p-a-mile cap on long-distance Anytime fares, 17 December 2026'),
  related: Object.assign(['commute', 'new-job'], { heading: 'Work it out for your commute' })
});

// ---------- Maternity pay ----------
const MT = E.MATERNITY;
const MT_ROWS = [24000, 32000, 45000].map((salary) => ({ salary, ...E.maternityPay({ salary, pensionPct: 5, leaveWeeks: 39 }) }));
const MT32 = MT_ROWS[1], MT_YEAR = E.maternityPay({ salary: 32000, pensionPct: 5, leaveWeeks: 52 });
export const maternityGuide = guide({
  path: 'uk/guides/maternity-pay-explained/', crumb: 'Maternity pay explained',
  published: '2026-12-28', reviewed: '28 December 2026',
  meta: `<span>Reviewed 28 December 2026</span><span>Tax year ${E.TAX.year}</span><span>From gov.uk</span>`,
  title: "Maternity pay explained: what you'll get and how to plan for the drop | How Much Actually?",
  description: `How Statutory Maternity Pay works, what it leaves you with after tax, who qualifies, the dates to tell your employer, and how to plan for the months when your pay falls to £${MT.flat} a week.`,
  h1: "Maternity pay: what you'll get, and how to plan for the drop",
  standfirst: `By law, most employees get 90% of their pay for 6 weeks, then £${MT.flat} a week for 33 weeks, then nothing if they take the full year. On a ${gbp(32000)} salary, that takes you from about ${gbp(MT32.normalNetMonth)} a month after tax to about ${gbp(MT32.phases[1].netMonth)}. It's a big drop, but it's one you can see coming, and your employer may pay more.`,
  photo: 'photo-baby-costs-1200', photoAlt: 'Parents on the sofa with their newborn, a bottle, nappies and a notebook on the table',
  body: (L) => `
  <h2>What you'll have each month</h2>
  <p>Statutory Maternity Pay (SMP) is paid through your wages, so tax and National Insurance come off as usual. This is roughly what's left each month if your employer pays only the legal minimum and you pay 5% into a pension.</p>
  <table class="period-table num" style="max-width:660px"><caption class="sr-only">Monthly take-home pay on Statutory Maternity Pay by salary</caption>
    <thead><tr><th scope="col" style="text-align:left">Salary</th><th scope="col">Normal month</th><th scope="col">Weeks 1 to 6</th><th scope="col">Weeks 7 to 39</th></tr></thead>
    <tbody>${MT_ROWS.map((r) => `<tr><td style="text-align:left">${gbp(r.salary)}</td><td>${gbp(r.normalNetMonth)}</td><td>${gbp(r.phases[0].netMonth)}</td><td>${gbp(r.phases[1].netMonth)}</td></tr>`).join('')}</tbody></table>
  <p>From week 7, everyone in the table gets the same amount, so the more you earn, the further you fall. Over 39 weeks, someone on ${gbp(32000)} takes home about ${gbp(MT32.drop)} less than if they'd been at work. If they take the full 52 weeks, the last 13 are unpaid and the gap grows to about ${gbp(MT_YEAR.drop)}.</p>
  <p>The weekly rate is due to go up to £201.11 in April 2027, so if your leave runs past then, those weeks will be a little better.</p>

  <h2>Check what your employer pays first</h2>
  <p>Many employers pay more than the minimum, for example some weeks at full pay and then some at half. It'll be in your contract or staff handbook, or you can ask HR without giving a reason. Look for two things: how long you need to have worked there, and whether you'd have to pay any of the extra back if you don't return.</p>

  <h2>Who gets Statutory Maternity Pay</h2>
  <p>You need to have worked for the same employer without a break for at least 26 weeks, up to and into the 15th week before the week your baby is due. You also need to earn at least £129 a week on average. That's going up to £133 in April 2027.</p>
  <p>If you've not been there long enough, you still get the time off. Employees can take up to 52 weeks of maternity leave from their first day in a job.</p>

  <h2>If you don't qualify, look at Maternity Allowance</h2>
  <p>This is for people who are self-employed, have changed jobs recently or have stopped working. You need to have been employed or self-employed for at least 26 of the 66 weeks before your baby is due. If you were employed, it's £${MT.flat} a week or 90% of your average earnings, whichever is less, for up to 39 weeks. If you're self-employed, it's between £27 and £${MT.flat} a week, depending on your National Insurance. You claim it from the government on gov.uk, and your employer isn't involved.</p>
  <p>If you get Universal Credit, it goes down by the same amount as your Maternity Allowance, so use a benefits calculator before you plan around it.</p>

  <h2>Dates to put in your diary</h2>
  <ul>
    <li><strong>15 weeks before you're due:</strong> the latest you should tell your employer you're pregnant, when the baby is due and when you want to start your leave.</li>
    <li><strong>28 days before you want your pay to start:</strong> ask for Statutory Maternity Pay. You'll also need to give proof, normally the MATB1 certificate from your midwife or doctor.</li>
    <li><strong>11 weeks before you're due:</strong> usually the earliest your leave can start.</li>
    <li><strong>48 hours after you register the birth:</strong> you can claim Child Benefit. It can only be backdated 3 months, so don't leave it.</li>
    <li><strong>8 weeks before you go back:</strong> the notice you need to give if you want to change your return date.</li>
  </ul>

  <h2>Money that helps fill the gap</h2>
  <ul>
    <li><strong>Child Benefit</strong> is £${MT.childBenefit} a week for your first child, which is about ${gbp(MT.childBenefit * 52 / 12)} a month, and £${MT.childBenefitExtra.toFixed(2)} for each one after that. If either parent's income is over ${gbp(MT.hicbcFrom)}, some of it is paid back in tax, and all of it from ${gbp(MT.hicbcTo)}. It's still worth making a claim, because it gives the parent at home National Insurance credits towards their State Pension.</li>
    <li><strong>Holiday</strong> keeps building up while you're off. Tacked on to the end of your leave, it can replace some of the unpaid weeks with full pay.</li>
    <li><strong>Keeping in touch days</strong> let you work up to 10 days without ending your maternity pay, if you and your employer both want to. Agree what you'll be paid before you go in.</li>
    <li><strong>Sharing the leave</strong> can help if your partner earns less than you or their employer pays more. You can split up to 50 weeks of leave and 37 weeks of pay between you.</li>
    <li><strong>The Sure Start Maternity Grant</strong> is a one-off £500, usually for a first child, if you already get certain benefits. Claim within 6 months of the birth. Scotland has its own Pregnancy and Baby Payment instead.</li>
  </ul>

  <h2>How to plan for it</h2>
  <p>Work out the shortfall in your lowest month, then multiply it by the number of months. On ${gbp(32000)}, that's about ${gbp(MT32.normalNetMonth - MT32.phases[1].netMonth)} a month from week 7. Then look at it from both ends: what you could put aside before the baby comes, and which bills you could bring down before your pay does. Our <a href="${L('uk/money/budget-planner/')}">budget planner</a> is a good place to start.</p>
  <p>It's a good idea to look ahead to childcare too, since it can cost more than you'd expect in the first few months back. Our <a href="${L('uk/guides/what-nursery-really-costs/')}">nursery guide</a> explains the free hours and when they start.</p>

  <h2>Your job while you're away</h2>
  <p>If you take 26 weeks or less, you have the right to come back to the same job. If you take longer, it should be the same job or, if that isn't possible, a similar one on terms at least as good. You're still entitled to pay rises while you're off. If your role is made redundant, your employer has to offer you a suitable alternative job if there is one, and that protection lasts until 18 months after the birth.</p>

  <h2>See your own months</h2>
  <p>Our <a href="${L('uk/money/maternity-pay-calculator/')}">maternity pay calculator</a> works out each stage of your leave after tax, including your employer's scheme, Child Benefit and your partner's pay, against your usual bills.</p>`,
  sources: ext('https://www.gov.uk/maternity-pay-leave/pay', 'gov.uk: Statutory Maternity Pay') + ext('https://www.gov.uk/maternity-pay-leave/eligibility', 'gov.uk: who qualifies') + ext('https://www.gov.uk/maternity-pay-leave/how-to-claim', 'gov.uk: how to claim, and the notice to give') + ext('https://www.gov.uk/maternity-allowance', 'gov.uk: Maternity Allowance') + ext('https://www.gov.uk/employee-rights-when-on-leave', 'gov.uk: your rights during leave, keeping in touch days and redundancy') + ext('https://www.gov.uk/shared-parental-leave-and-pay', 'gov.uk: Shared Parental Leave and Pay') + ext('https://www.gov.uk/child-benefit', 'gov.uk: Child Benefit') + ext('https://www.gov.uk/sure-start-maternity-grant', 'gov.uk: Sure Start Maternity Grant') + ext('https://www.gov.uk/government/publications/benefit-and-pension-rates-2027-to-2028', 'gov.uk: benefit rates 2027 to 2028') + ext('https://sdworx-payhr.co.uk/2026/11/26/statutory-parental-leave-rates-for-april-2027-confirmed/', 'SD Worx: statutory parental pay rates from April 2027'),
  related: Object.assign(['baby-costs', 'nursery'], { heading: 'Work it out for your family' })
});

// ---------- Redundancy ----------
const RD = E.REDUNDANCY;
const RD_ROWS = [[24, 3, 450], [35, 6, 600], [45, 10, 650], [52, 20, 900]].map(([age, years, weeklyPay]) => ({ age, years, weeklyPay, ...E.redundancyPay({ age, years, weeklyPay }) }));
const RD45 = RD_ROWS[2];
export const redundancyGuide = guide({
  path: 'uk/guides/made-redundant-what-youre-owed/', crumb: 'Made redundant',
  published: '2026-12-28', reviewed: '28 December 2026',
  meta: '<span>Reviewed 28 December 2026</span><span>England, Wales and Scotland</span><span>From gov.uk and Acas</span>',
  title: "Made redundant? What you're owed and what to do first | How Much Actually?",
  description: `What you're owed if you're made redundant: statutory pay up to ${gbp(RD.weekCap * 30)}, notice, holiday and what's taxed, plus your rights, the deadlines and what you can claim.`,
  h1: "Made redundant? What you're owed, and what to do first",
  standfirst: "If you've just been told your job is at risk, it's a horrible thing to have to deal with, and you don't have to sort it all today. Start with the money. You should get your notice and any holiday you're owed, and if you've been there at least 2 years, redundancy pay on top. Here's how to check the figures, and what to do next.",
  photo: 'photo-redundancy-pay-1200', photoAlt: 'A man at his dining table reading a letter, with a laptop and his glasses beside him',
  body: (L) => `
  <h2>The money you should get</h2>
  <p>There are up to four parts to it, and it's worth checking each one separately:</p>
  <ul>
    <li><strong>Statutory redundancy pay</strong>, if you're an employee with at least 2 years' service. This is the legal minimum.</li>
    <li><strong>Extra redundancy pay</strong>, if your contract or your employer offers more than the minimum. Many do.</li>
    <li><strong>Notice pay.</strong> You either work your notice and are paid as normal, or you're paid instead of working it. By law it's at least a week if you've been there between a month and 2 years, then a week for each full year, up to 12 weeks. Your contract may give you more.</li>
    <li><strong>Holiday</strong> you've built up and not taken, plus any wages, overtime or bonus you're owed.</li>
  </ul>

  <h2>How statutory redundancy pay is worked out</h2>
  <p>For each full year you've worked there, you get half a week's pay for years when you were under 22, a week's pay from 22 to 40, and a week and a half from 41. Only your last ${RD.maxYears} years count, and a week's pay is capped at £${RD.weekCap}. That makes the most anyone can get ${gbp(RD.weekCap * 30)}.</p>
  <table class="period-table num" style="max-width:660px"><caption class="sr-only">Examples of statutory redundancy pay and minimum notice</caption>
    <thead><tr><th scope="col" style="text-align:left">Age and service</th><th scope="col">Weekly pay</th><th scope="col">Redundancy pay</th><th scope="col">Weeks of notice</th></tr></thead>
    <tbody>${RD_ROWS.map((r) => `<tr><td style="text-align:left">${r.age}, with ${r.years} years</td><td>${gbp(r.weeklyPay)}</td><td>${gbp(r.statutory)}</td><td>${r.noticeWeeks}</td></tr>`).join('')}</tbody></table>
  <p>The person on ${gbp(RD_ROWS[3].weeklyPay)} a week is held back by the cap. Notice isn't capped in the same way: it's based on what you really earn. For the 45-year-old, ${RD45.noticeWeeks} weeks' notice is worth another ${gbp(RD45.noticePay)} before tax.</p>
  <p>These figures are for people made redundant on or after ${RD.capFrom}. The cap usually changes each April. Northern Ireland has its own.</p>

  <h2>What's taxed and what isn't</h2>
  <p>The first ${gbp(RD.taxFree)} of redundancy pay is tax-free, counting statutory and any extra together. You pay Income Tax on anything above that, but not National Insurance.</p>
  <p>Notice pay, holiday pay, wages and bonuses are taxed like normal pay. There's one trap: if you leave without working your full notice, part of any extra redundancy payment can be treated as notice pay and taxed, even if the total is under ${gbp(RD.taxFree)}. Your employer has to work this out, so ask for it in writing.</p>

  <h2>Your rights before it's final</h2>
  <ul>
    <li><strong>You should be consulted.</strong> Your employer has to talk to you about why it's happening and whether there's another way. If 20 or more people are going, there are stricter rules, and it has to start at least 30 days before anyone leaves (45 days for 100 or more).</li>
    <li><strong>You should be considered for other jobs there.</strong> If you're offered one, you can try it for 4 weeks. If it isn't right, say so before the 4 weeks are up and you keep your redundancy pay. Turning down a suitable job without a good reason can lose you your redundancy pay.</li>
    <li><strong>You can take time off to look for work</strong> if you'll have 2 years' service by the end of your notice. Your employer only has to pay you up to 40% of a week's pay for it.</li>
    <li><strong>There's extra protection</strong> if you're on maternity or other parental leave, or came back recently. You must be offered a suitable alternative job if there is one.</li>
  </ul>

  <h2>What changes on 1 January 2027</h2>
  <p>If your job ends on or after 1 January 2027, you can claim unfair dismissal once you've worked there for 6 months. Until then it's 2 years. The limit on compensation for unfair dismissal goes at the same time. This matters if you think redundancy was used as an excuse, or that you were picked unfairly.</p>
  <p>It doesn't change redundancy pay. You still need 2 years' service for that.</p>

  <h2>Don't miss the deadlines</h2>
  <p>You have 6 months from the day your job ends to claim statutory redundancy pay. Most other employment tribunal claims now have a limit of 6 months less a day, for problems on or after 1 October 2026. You need to contact Acas before you can claim, and going through your employer's appeal process doesn't stop the clock.</p>

  <h2>If your employer has gone bust</h2>
  <p>You can still be paid. If your employer is insolvent and can't pay, you claim redundancy pay, unpaid wages, holiday and notice from the government through the Insolvency Service. You'll need a case reference number, which should come from whoever is handling the insolvency.</p>

  <h2>What to do in the first week</h2>
  <ol>
    <li><strong>Get it in writing.</strong> Ask for your leaving date, a breakdown of each payment and how it was worked out.</li>
    <li><strong>Check the sums</strong> with our <a href="${L('uk/money/redundancy-pay-calculator/')}">redundancy pay calculator</a>, and check your contract for anything better.</li>
    <li><strong>See if you're covered.</strong> Some mortgage, loan and income protection policies pay out for redundancy, and there may be legal cover on your home insurance.</li>
    <li><strong>Work out how long the money will last.</strong> Our <a href="${L('uk/money/budget-planner/')}">budget planner</a> will give you a monthly figure to divide it by.</li>
    <li><strong>Claim what you can as soon as your job ends.</strong> New Style Jobseeker's Allowance depends on your National Insurance record, lasts up to 182 days, and isn't affected by savings, so a redundancy payment won't rule you out. Universal Credit does look at savings, and you can't normally get it with more than £16,000.</li>
  </ol>
  <p>If you think you'll struggle with the mortgage, rent or bills, tell the lender, landlord or supplier early, before you miss a payment. They have more ways to help at that point.</p>

  <h2>Free help</h2>
  <p>Acas runs a free helpline on your rights at work. Citizens Advice can help with benefits and with talking to your employer, and MoneyHelper is good on making the money last. If you're in a union, call them first. If you're offered a settlement agreement, you'll need independent legal advice before you sign, and employers often pay towards it.</p>`,
  sources: ext('https://www.gov.uk/redundancy-your-rights/redundancy-pay', 'gov.uk: statutory redundancy pay and the weekly cap') + ext('https://www.gov.uk/redundancy-your-rights/notice-periods', 'gov.uk: notice periods and notice pay') + ext('https://www.gov.uk/redundancy-your-rights/consultation', 'gov.uk: consultation') + ext('https://www.gov.uk/redundancy-your-rights/suitable-alternative-employment', 'gov.uk: alternative jobs, trial periods and time off') + ext('https://www.gov.uk/termination-payments-and-tax-when-you-leave-a-job/what-you-pay-tax-and-national-insurance-on', "gov.uk: what's taxed when you leave a job") + ext('https://www.acas.org.uk/dismissals/law-changes', 'Acas: dismissal law changes on 1 January 2027') + ext('https://www.acas.org.uk/employment-tribunal-time-limits', 'Acas: employment tribunal time limits') + ext('https://www.gov.uk/claim-redundancy', 'gov.uk: claim if your employer is insolvent') + ext('https://www.gov.uk/guidance/new-style-jobseekers-allowance', "gov.uk: New Style Jobseeker's Allowance") + ext('https://www.gov.uk/universal-credit/eligibility', 'gov.uk: Universal Credit and savings'),
  related: Object.assign(['redundancy-pay', 'budget-planner'], { heading: 'Work it out for yourself' })
});

// ---------- Take-home pay ----------
const TH_ROWS = [25000, 35000, 45000, 60000, 80000].map((gross) => E.takeHome({ gross, pensionPct: 5 }));
const TH35 = TH_ROWS[1], TH35L = E.takeHome({ gross: 35000, pensionPct: 5, loans: ['plan2'] });
const TAXC = E.TAX, HR = 50270;
const keepOf = (from, loans = []) => Math.round(E.payRise(from, from + 100, { loans }).extraNet);
export const takeHomeGuide = guide({
  path: 'uk/guides/how-take-home-pay-works/', crumb: 'How take-home pay works',
  published: '2026-12-28', reviewed: '28 December 2026',
  meta: `<span>Reviewed 28 December 2026</span><span>Tax year ${TAXC.year}</span><span>From gov.uk</span>`,
  title: 'How take-home pay works: what comes off your salary and why | How Much Actually?',
  description: `Where your salary goes before it reaches your bank: Income Tax, National Insurance, pension and student loan for ${TAXC.year}, with examples from £25,000 to £80,000, and how to check your payslip and tax code.`,
  h1: 'Where does my pay go? How take-home pay works',
  standfirst: `On a ${gbp(35000)} salary, about ${gbp(TH35.net / 12)} a month reaches your bank if you pay 5% into a pension. The rest goes on Income Tax, National Insurance and that pension, and a student loan if you're repaying one. Here's how each one is worked out, and how to spot when your payslip is wrong.`,
  photo: 'photo-take-home-pay-1200', photoAlt: 'A woman at a desk at home checking her payslip with a calculator and laptop',
  body: (L) => `
  <h2>What people really take home</h2>
  <p>These are for England, Wales and Northern Ireland, for someone with one job, no student loan and 5% of their pay going into a workplace pension.</p>
  <table class="period-table num" style="max-width:680px"><caption class="sr-only">Take-home pay by salary, ${TAXC.year}</caption>
    <thead><tr><th scope="col" style="text-align:left">Salary</th><th scope="col">Tax</th><th scope="col">NI</th><th scope="col">Pension</th><th scope="col">A month</th></tr></thead>
    <tbody>${TH_ROWS.map((r) => `<tr><td style="text-align:left">${gbp(r.gross)}</td><td>${gbp(r.tax)}</td><td>${gbp(r.ni)}</td><td>${gbp(r.pension)}</td><td>${gbp(r.net / 12)}</td></tr>`).join('')}</tbody></table>
  <p class="hint">Tax, National Insurance (NI) and pension are for the year. The last column is what reaches your bank each month.</p>

  <h2>Income Tax</h2>
  <p>You don't pay tax on the first ${gbp(TAXC.personalAllowance)} you earn. After that it's 20% on pay up to ${gbp(HR)}, 40% on the part above that, and 45% on anything over £125,140. Only the slice inside each band is taxed at that rate, so a pay rise that takes you into the 40% band never leaves you with less.</p>
  <p>Scotland has its own rates and more bands, so the same salary can come out differently there. Wales sets part of its own rate, though for now it comes to the same total as England.</p>
  <p>Above ${gbp(TAXC.taperFrom)}, you start to lose your tax-free allowance, which makes the next slice of pay very expensive. Our <a href="${L('uk/guides/100k-tax-trap/')}">guide to the £100,000 tax trap</a> covers it.</p>

  <h2>National Insurance</h2>
  <p>This is 8% of what you earn between ${gbp(TAXC.ni.pt)} and ${gbp(TAXC.ni.uel)} a year, and 2% above that. It goes towards your State Pension and some benefits. It's worked out on each payday separately, so a month with a bonus or lots of overtime can look odd, and you don't normally get it evened out later like tax. You stop paying it when you reach State Pension age.</p>

  <h2>Your pension</h2>
  <p>What you pay in comes out of your pay, but it costs you less than it looks. On ${gbp(35000)}, putting in 5% is ${gbp(TH35.pension)} a year, and your tax bill drops by ${gbp(TH35.pension * 0.2)} because of it. Your employer pays in as well, and you'd lose that if you opted out.</p>
  <p>If your employer offers salary sacrifice, you save National Insurance on your contributions too. Higher rate taxpayers in some schemes have to claim part of their tax relief themselves, and lots of people don't realise. Our <a href="${L('uk/guides/claim-higher-rate-pension-tax-relief/')}">pension tax relief guide</a> shows you how to check.</p>

  <h2>Student loan</h2>
  <p>You repay 9% of whatever you earn above the threshold for your plan, before tax. It has nothing to do with how much you owe. A postgraduate loan is 6%, and it's taken on top of the other plans.</p>
  <table class="period-table num" style="max-width:480px"><caption class="sr-only">Student loan repayment thresholds, ${TAXC.year}</caption>
    <thead><tr><th scope="col" style="text-align:left">Plan</th><th scope="col">You repay above</th></tr></thead>
    <tbody>${[['Plan 1', 'plan1'], ['Plan 2', 'plan2'], ['Plan 4 (Scotland)', 'plan4'], ['Plan 5', 'plan5'], ['Postgraduate', 'pg']].map(([n, k]) => `<tr><td style="text-align:left">${n}</td><td>${gbp(TAXC.loans[k][0])}</td></tr>`).join('')}</tbody></table>
  <p>On ${gbp(35000)} with a Plan 2 loan, that's ${gbp(TH35L.loan)} a year, which brings the monthly figure down from ${gbp(TH35.net / 12)} to ${gbp(TH35L.net / 12)}.</p>

  <h2>What you keep of a pay rise</h2>
  <p>From each extra £100 before pension, a basic rate taxpayer keeps £${keepOf(35000)}, and someone earning between ${gbp(HR)} and ${gbp(TAXC.taperFrom)} keeps £${keepOf(60000)}. With a Plan 2 student loan it's £${keepOf(35000, ['plan2'])} and £${keepOf(60000, ['plan2'])}. Our <a href="${L('uk/money/pay-rise-take-home-calculator/')}">pay rise calculator</a> does the sum for your own offer.</p>
  <p>The tax-free allowance and the 40% starting point are staying the same in 2027 to 2028. So if your pay goes up next year, a bigger share of it will go in tax, even though the rates on wages haven't changed.</p>

  <h2>How to check your payslip</h2>
  <ol>
    <li><strong>Find your tax code.</strong> Most people with one job have 1257L. If yours is different there may be a good reason, such as a company car or medical insurance, but it's worth knowing what it is.</li>
    <li><strong>Look for W1, M1, X or NONCUM</strong> after or near it. That means you're on an emergency code, often because you've just started a job. You could be paying the wrong amount of tax until it's sorted. Giving your employer your P45 usually fixes it.</li>
    <li><strong>Be wary of BR or 0T on your main job.</strong> Those codes give you no tax-free allowance. BR is normal for a second job.</li>
    <li><strong>Check your student loan plan</strong> is the right one, and that repayments stop when you've paid it off.</li>
    <li><strong>Compare the total</strong> with our <a href="${L('uk/money/take-home-pay-calculator/')}">take-home pay calculator</a>. A few pounds out is normal. If it's a lot more, ask your payroll team first.</li>
  </ol>
  <p>You can see and update your tax code in your personal tax account on gov.uk or in the HMRC app. If you've paid too much, you normally get it back through your wages in the same tax year, or as a refund afterwards.</p>

  <h2>Married, and one of you earns under ${gbp(TAXC.personalAllowance)}?</h2>
  <p>You may be able to move £1,260 of the lower earner's tax-free allowance to the other, as long as they're a basic rate taxpayer (or on the starter, basic or intermediate rate in Scotland). It's called Marriage Allowance, it's for civil partners too, and it's worth up to ${gbp(1260 * 0.2)} a year. It's free to claim on gov.uk, so there's no need to pay a company to do it.</p>`,
  sources: ext('https://www.gov.uk/income-tax-rates', 'gov.uk: Income Tax rates and Personal Allowances') + ext('https://www.gov.uk/national-insurance-rates-letters', 'gov.uk: National Insurance rates') + ext('https://www.gov.uk/repaying-your-student-loan/what-you-pay', 'gov.uk: student loan repayments and thresholds') + ext('https://www.gov.uk/tax-on-your-private-pension/pension-tax-relief', 'gov.uk: tax relief on pension contributions') + ext('https://www.gov.uk/tax-codes', 'gov.uk: tax codes and what they mean') + ext('https://www.gov.uk/marriage-allowance', 'gov.uk: Marriage Allowance') + ext('https://www.gov.uk/scottish-rate-income-tax', 'gov.uk: Income Tax in Scotland') + ext('https://www.gov.uk/government/publications/budget-2026-overview-of-tax-legislation-and-rates-ootlar/annex-a-rates-and-allowances', 'gov.uk: tax rates and allowances for 2027 to 2028'),
  related: Object.assign(['take-home-pay', 'pay-rise'], { heading: 'Work it out for yourself' })
});
// ---------- Mileage tax relief ----------
const MR = (miles, paid, ratePct, year = '2026/27') => E.mileageRelief({ miles, paidPence: paid, ratePct, year });
const MR_A = MR(5000, 25, 20), MR_B = MR(5000, 25, 20, '2025/26');
const MR_ROWS = [[2000, 25], [5000, 25], [5000, 0], [8000, 19], [12000, 30]];
const mrTable = (year) => exTable(`Mileage tax relief for ${year}`, ['Miles and pay', 'Gap you claim on', 'Back at 20%', 'Back at 40%'], MR_ROWS.map(([mi, pd]) => { const r = MR(mi, pd, 20, year); return [`${mi.toLocaleString('en-GB')} miles at ${pd}p`, gbp(r.gap), gbp(r.relief), gbp(r.relief * 2)]; }));
export const mileageGuide = guide({
  path: 'uk/guides/claim-tax-back-on-work-mileage/', crumb: 'Mileage tax relief',
  published: '2026-12-31', reviewed: '31 December 2026',
  meta: '<span>Reviewed 31 December 2026</span><span>From gov.uk and HMRC</span>',
  scripts: ['calcs/mileage-relief.js'],
  title: 'Mileage tax relief: how to claim if you get less than 55p',
  description: 'Paid less than 55p a mile for work trips in your own car? Work out your tax relief for this year and the last four, then see how to claim it from HMRC.',
  h1: 'Paid less than 55p a mile for work? How to claim the tax back',
  standfirst: `If you use your own car for work and your employer pays you less than 55p a mile, you can claim tax relief on the difference. Someone paid 25p a mile for 5,000 miles gets ${gbp(MR_A.relief)} back this year as a basic-rate taxpayer, or ${gbp(MR_A.relief * 2)} at the higher rate. You can also claim for the four years before, and the oldest one closes on ${dated('5 April 2027', '5 April 2028')}.`,
  photo: 'photo-petrol-pump-1200', photoAlt: 'Filling a car at a petrol station',
  body: (L) => `
  <h2 id="calculator">Work out what you can claim</h2>
  <div class="calc-layout" data-calc="mileage-tax-relief">
    <form class="card calc-panel" novalidate>
      <fieldset><legend>Your work mileage</legend>
        <div class="form-row">${field('mr-miles', 'Business miles a year', 5000, 'miles', { step: 100, hint: 'Your normal commute doesn\'t count' })}${field('mr-paid', 'What your employer pays', 25, 'p a mile', { step: 1, hint: 'Put 0 if you get nothing' })}</div>
        <div><label for="mr-rate">Your top rate of Income Tax</label><select id="mr-rate"><optgroup label="England, Wales and Northern Ireland"><option value="20" selected>20% (up to £50,270)</option><option value="40">40% (£50,270 to £125,140)</option><option value="45">45% (over £125,140)</option></optgroup><optgroup label="Scotland"><option value="19">19% starter rate</option><option value="20.0">20% basic rate</option><option value="21">21% intermediate rate</option><option value="42">42% higher rate</option><option value="45.0">45% advanced rate</option><option value="48">48% top rate</option></optgroup></select></div>
      </fieldset><p class="field-error" data-err aria-live="polite"></p></form>
    <aside class="card result-card" aria-live="polite" aria-label="Result"><span class="tag">Tax you could get back</span>
      <p class="verdict" data-out="verdict">You could get about <span class="save">${gbp(MR_A.relief)}</span> back for this tax year, and up to ${gbp(MR_B.relief * 4)} more for the four years before.</p>
      <table class="period-table num"><thead><tr><th scope="col">Tax year</th><th scope="col">Tax back</th><th scope="col">Claim by</th></tr></thead><tbody data-out="years">${E.mileageYears('2026-12-31').map((y) => `<tr><td>${y.year}</td><td>${gbp(MR(5000, 25, 20, y.year).relief)}</td><td>${y.by}</td></tr>`).join('')}</tbody></table>
      <p class="result-note" data-out="note">This assumes the same miles and the same pay per mile each year. Work out each year on its own if yours changed.</p></aside>
  </div>
  <p class="hint">This is an estimate, not tax advice. You can't get back more tax than you paid in that year.</p>

  <h2>How mileage tax relief works</h2>
  <p>HMRC sets an approved amount for using your own car or van for work. ${dated("For 2026/27 it's 55p a mile for the first 10,000 business miles and 25p after that. Before 6 April 2026 the first rate was 45p.", "For 2027/28 it's 55p a mile for the first 10,000 business miles and 35p after that. The second rate was 25p until 5 April 2027, and the first was 45p until 5 April 2026.")} It covers fuel, insurance, servicing and wear, so you can't claim those separately.</p>
  <p>Your employer doesn't have to pay that much. If they pay less, or nothing, you can claim tax relief on the gap. You don't get the whole gap back, only the tax on it.</p>
  <p>Take 5,000 miles paid at 25p. The approved amount is ${gbp(MR_A.approved)} and you were paid ${gbp(MR_A.paid)}, so the gap is ${gbp(MR_A.gap)}. At 20%, that's ${gbp(MR_A.relief)} back.</p>
  ${dated(mrTable('2026/27'), mrTable('2027/28'), 'div')}
  <p>If your gap is over £2,500 in a year, you'll need to claim on a Self Assessment tax return.</p>
  <p>The rate is the same for petrol, diesel, hybrid and electric cars. For a motorbike it's 24p a mile, and for a bicycle 20p.${dated(' The rate for miles over 10,000 is due to go up from 25p to 35p in April 2027.', '')}</p>

  <h2>Which miles count</h2>
  <p>Trips you make to do your job count. Travelling to and from your usual workplace doesn't, however far away it is.</p>
  <ul>
    <li><strong>Usually counts:</strong> visiting customers, driving between two workplaces for the same employer, going to a meeting or course elsewhere, and travelling to a temporary workplace.</li>
    <li><strong>Doesn't count:</strong> your normal commute, or a personal trip with a quick work stop added on.</li>
  </ul>
  <p>A workplace is usually temporary if you go there for a short time or a one-off task. If you expect to work mostly at one site for more than 24 months, HMRC treats it as a normal workplace, so those miles stop counting. The rules on this are detailed, so check HMRC's guidance if you work at one site for long stretches.</p>

  <h2>What you'll need: a mileage log</h2>
  <p>HMRC asks for a copy of your mileage log with your claim. For every journey, it has to show:</p>
  <ul><li>the reason for the trip</li><li>the postcode you started from</li><li>the postcode you went to.</li></ul>
  <p>Add the date and the miles too, as you'll need them for the sums. If you haven't kept a log, your work calendar, expense claims and phone's location history can help you put one together. Only claim for trips you can back up.</p>
  <p>You'll also need to know what your employer paid you for mileage that year. It should be on your payslips or expenses system.</p>

  <h2>How to claim</h2>
  <ol>
    <li><strong>Add up your business miles</strong> for each tax year, which runs from 6 April to 5 April.</li>
    <li><strong>Work out the approved amount</strong>, then take off what your employer paid you.</li>
    <li><strong>Claim on gov.uk.</strong> Use the <a href="https://www.gov.uk/tax-relief-for-employees/vehicles-you-use-for-work" rel="noopener">vehicles you use for work</a> page if you don't fill in a tax return. You can also post form P87.</li>
    <li><strong>Use your tax return instead</strong> if you already do Self Assessment, or if the gap plus your other job expenses is more than £2,500 in a year.</li>
  </ol>
  <p>For this tax year, HMRC usually changes your tax code so you pay less tax. For earlier years, you'll get a refund or a new tax code.</p>
  <p>It's free to claim yourself. Refund companies will do it for you, but they take a cut, so check the fee before you sign anything.</p>

  <h2>How far back can you go?</h2>
  <p>You can claim for this tax year and the four before it. Each one closes four years after it ended, so ${dated('2022/23 closes on 5 April 2027', '2023/24 closes on 5 April 2028')}. For years before 2026/27, use 45p a mile for the first 10,000 miles, not 55p.${dated('', ' For 2026/27 and earlier, use 25p for any miles over 10,000.')}</p>

  <h2>If you get a car allowance</h2>
  <p>A car allowance is taxed as pay, so it doesn't count as mileage money. If you get an allowance and 15p a mile, you can still claim on the difference between 15p and 55p. Our <a href="${L('uk/car/company-car-or-allowance/')}">company car or allowance calculator</a> includes this when it compares the two.</p>

  <h2>If you drive a company car</h2>
  <p>The 55p rate isn't for you, because your employer pays for the car. But if you pay for fuel or electricity on work trips and get back less than it cost, you can claim tax relief on the difference. Keep records of what the fuel really cost.</p>

  <h2>Questions people ask</h2>
  <details class="faq"><summary>Can I claim mileage back from the government?</summary><p>You can claim the tax back, not the full 55p. If your employer pays you nothing, a basic-rate taxpayer gets 11p for each of the first 10,000 miles and a higher-rate taxpayer gets 22p.</p></details>
  <details class="faq"><summary>Does my employer have to pay 55p a mile?</summary><p>No. There's no law that says they must pay for business mileage at that rate. It's the most they can pay you tax-free. Your contract or expenses policy will say what you get.</p></details>
  <details class="faq"><summary>What if my employer pays more than 55p?</summary><p>The extra counts as pay, so you're taxed on it.</p></details>
  <details class="faq"><summary>Can I claim mileage for an electric car?</summary><p>Yes, at the same 55p a mile if it's your own car. The rates for electric company cars are different and much lower.</p></details>
  <details class="faq"><summary>Can I claim for driving to work?</summary><p>Not to your usual workplace. You may be able to claim for travel to a temporary one.</p></details>`,
  sources: ext('https://www.gov.uk/tax-relief-for-employees/vehicles-you-use-for-work', 'gov.uk: tax relief for vehicles you use for work') + ext('https://www.gov.uk/guidance/send-an-income-tax-relief-claim-for-job-expenses-by-post-or-phone', 'gov.uk: claim job expenses by post, evidence and the £2,500 limit (updated 21 December 2026)') + ext('https://www.gov.uk/government/publications/rates-and-allowances-travel-mileage-and-fuel-allowances/travel-mileage-and-fuel-rates-and-allowances', 'gov.uk: approved mileage rates for 2026/27 and earlier years') + ext('https://www.gov.uk/guidance/ordinary-commuting-and-private-travel-490-chapter-3', 'HMRC: what counts as ordinary commuting') + ext('https://www.litrg.org.uk/working/employment/taxable-employment-income/employment-expenses-using-your-own-car', 'Low Incomes Tax Reform Group: using your own car for work') + ext('https://www.litrg.org.uk/tax-nic/how-tax-collected/tax-refunds', 'Low Incomes Tax Reform Group: deadlines for claiming tax back') + ext('https://www.gov.uk/government/publications/budget-2026-overview-of-tax-legislation-and-rates-ootlar/budget-2026-overview-of-tax-legislation-and-rates-ootlar', 'gov.uk: the rate above 10,000 miles going up to 35p from April 2027'),
  related: Object.assign(['company-car', 'car-cost-per-mile'], { heading: 'Work it out for yourself' })
});


// ---------- Electric car salary sacrifice ----------
// Starting example: an all-in £550 a month for a £40,000 car, the same as the company car calculator. CHECK EACH APRIL.
const ES = { give: 550, list: 40000, salary: 45000, hours: 37.5 };
const esRules = ['2026-12-31', '2027-04-06'].map(E.companyCarRules);
const esCost = (salary, rules) => E.evSacrifice({ salary, sacrificeMonth: ES.give, listPrice: ES.list, rules });
const ES_A = esCost(ES.salary, esRules[0]), ES_B = esCost(ES.salary, esRules[1]), ES_HI = esCost(60000, esRules[0]), ES_HI_B = esCost(60000, esRules[1]);
const esFloor = (iso) => E.sacrificeFloor({ sacrificeMonth: ES.give, hours: ES.hours, rate: E.livingWage(iso) });
const gbpK = (n) => gbp(Math.round(n / 100) * 100);
const esTable = (rules) => exTable(`Giving up £550 a month for a £40,000 electric car, ${rules.year}`, ['Salary', 'Tax and NI saved a month', 'Tax on the car a month', 'What it costs you a month'], [45000, 60000, 110000, 140000].map((s) => { const r = esCost(s, rules).rows[0]; return [gbp(s), gbp(ES.give - r.swapCost / 12), gbp(r.carTax / 12), gbp(r.month)]; }));
export const evSacrificeGuide = guide({
  path: 'uk/guides/electric-car-salary-sacrifice/', crumb: 'Electric car salary sacrifice',
  published: '2027-01-01', reviewed: '1 January 2027',
  meta: '<span>Reviewed 1 January 2027</span><span>From gov.uk and HMRC</span>',
  scripts: ['calcs/ev-sacrifice.js'],
  title: 'Is electric car salary sacrifice worth it? Costs and catches',
  description: 'What an electric car through work really takes from your pay each month, how the tax goes up to 2031, and what happens if you leave, go on leave or change your mind.',
  h1: 'Is an electric car through salary sacrifice worth it?',
  standfirst: `Often, yes, if you wanted a new car anyway and you expect to stay in your job. Giving up ${gbp(ES.give)} of pay a month for a ${gbp(ES.list)} electric car takes about ${dated(gbp(ES_A.month), gbp(ES_B.month))} from your take-home pay on a ${gbp(ES.salary)} salary, or ${dated(gbp(ES_HI.month), gbp(ES_HI_B.month))} on £60,000. That usually covers insurance and servicing too. The main risk is a big bill if you hand it back early, so check those terms before you sign.`,
  photo: 'photo-ev-charging-1200', photoAlt: 'An electric car charging on the gravel driveway of a red-brick house at sunset',
  body: (L) => `
  <h2 id="calculator">What it would really cost you</h2>
  <div class="calc-layout" data-calc="ev-salary-sacrifice">
    <form class="card calc-panel" novalidate>
      <fieldset><legend>Your pay and the car</legend>
        <div class="form-row">${field('es-salary', 'Your salary before tax', ES.salary, '£ a year', { step: 500, hint: 'Take off any pension payments' })}${field('es-give', 'Pay you give up, before tax', ES.give, '£ a month', { step: 10, hint: 'An example. Use the gross cost on your quote' })}</div>
        <div class="form-row">${field('es-list', 'List price of the car', ES.list, '£', { step: 500, hint: 'Called the P11D value on your quote' })}${field('es-hours', 'Hours you work a week', ES.hours, 'hours', { step: 0.5, hint: 'To check against the minimum wage' })}</div>
        <div><label for="es-nation">Where you live</label><select id="es-nation"><option value="ruk" selected>England, Wales or Northern Ireland</option><option value="scot">Scotland</option></select></div>
      </fieldset><p class="field-error" data-err aria-live="polite"></p></form>
    <aside class="card result-card" aria-live="polite" aria-label="Result"><span class="tag">From your take-home pay</span>
      <p class="verdict" data-out="verdict">The car would take about <span class="save">${gbp(ES_A.month)} a month</span> from your take-home pay, not ${gbp(ES.give)}.</p>
      <table class="period-table num"><thead><tr><th scope="col">Tax year</th><th scope="col">Rate</th><th scope="col">Car tax a year</th><th scope="col">Cost a month</th></tr></thead><tbody data-out="years">${ES_A.rows.map((y) => `<tr><td>${y.year}</td><td>${y.pct}%</td><td>${gbp(y.carTax)}</td><td>${gbp(y.month)}</td></tr>`).join('')}</tbody></table>
      <p class="result-note" data-out="note">Over four years that averages ${gbp(ES_A.average)} a month. Leasing the same car yourself only works out cheaper if the lease, insurance, servicing and tyres come to less than that.</p></aside>
  </div>
  <p class="hint">This is an estimate, not financial advice. It doesn't count charging, which you pay for either way.</p>

  <h2>How it works</h2>
  <p>You agree to a lower salary, and your employer leases an electric car and gives it to you to use. The pay you give up comes off before Income Tax and National Insurance, so you save both. You then pay company car tax, which for an electric car is small.</p>
  <p>That tax is worked out on a percentage of the car's list price. ${dated("It's 4% in 2026/27, so a £40,000 car adds £1,600 to your taxable pay. That's £320 a year in tax at 20%, or £640 at 40%.", "It's 5% in 2027/28, so a £40,000 car adds £2,000 to your taxable pay. That's £400 a year in tax at 20%, or £800 at 40%.")}</p>
  ${dated(esTable(esRules[0]), esTable(esRules[1]), 'div')}
  <p class="hint">For England, Wales and Northern Ireland, with no student loan. You save more in Scotland at some salaries, so use the calculator above.</p>
  <p>Higher-rate taxpayers save more. People earning just over £100,000 save the most, because of how the <a href="${L('uk/guides/100k-tax-trap/')}">£100,000 tax trap</a> works.</p>

  <h2>What you usually get for the money</h2>
  <p>Most schemes roll the lease, insurance, servicing, tyres, breakdown cover and road tax into one payment, usually with no deposit. That's why you can't compare it with a bare lease advert. Add insurance, servicing and tyres to the advert price first.</p>
  <p>You'll still pay for charging, any miles over your limit and damage beyond normal wear. You hand the car back at the end, so you won't own anything. And if you already have a car that's paid for and runs well, keeping it may well be cheaper than any of this.</p>

  <h2>The tax goes up every year until 2031</h2>
  <p>The percentage for electric cars is ${dated('4% in 2026/27, 5% in 2027/28', '5% in 2027/28')}, 7% in 2028/29, 9% in 2029/30 and 10% in 2030/31. For a £40,000 car, each extra 1% costs a basic-rate taxpayer £80 a year and a higher-rate taxpayer £160. So by the last year of a four-year agreement, you'd pay more than your first quote shows. Ask for the cost in every year, not just the first.</p>
  <p>Electric cars will also start paying 3p a mile in road tax from 1 April 2028. That's £240 a year for 8,000 miles. The government is still working out how leased cars will pay it, so ask whether the scheme will cover it or pass it on to you.</p>

  <h2>What happens if you leave your job?</h2>
  <p>The car is tied to your employer, so it normally goes back. Whether that costs you anything depends on the scheme.</p>
  <p>Many have cover for leaving, which often only starts once you've had the car for a few months. Without it, the bill can be big. One large provider charges half of what's left on the contract if you simply change your mind. With two years to go at ${gbp(ES.give)} a month, that would be ${gbp(ES.give * 24 / 2)}.</p>
  <p>Get the answers in writing for each of these: resigning, redundancy, being dismissed, long-term sickness, and maternity or other parental leave.</p>

  <h2>What a lower salary can change</h2>
  <ul>
    <li><strong>Your pension.</strong> Some employers work out pension payments from your old salary, and some use the new one. If yours pays in 5% and uses the new one, giving up ${gbp(ES.give * 12)} a year means ${gbp(ES.give * 12 * .05)} less from them.</li>
    <li><strong>Maternity, paternity and sick pay.</strong> Statutory pay can be based on your lower earnings. If you're planning a baby, read our <a href="${L('uk/guides/maternity-pay-explained/')}">maternity pay guide</a> and ask HR what you'd get before you sign.</li>
    <li><strong>Your mortgage.</strong> Lenders look at your income, so a lower salary can mean a smaller offer. If you're about to buy or remortgage, speak to your lender or broker first.</li>
    <li><strong>Student loan and childcare.</strong> These can go in your favour. You'd repay your student loan more slowly, and if you earn just over £100,000, it could bring you back under the limit for Tax-Free Childcare. The car's taxable value counts towards that limit.</li>
  </ul>

  <h2>Who can't do it</h2>
  <p>Salary sacrifice can't take your pay below the minimum wage. At ${dated("£12.71 an hour, or £13.21 from April 2027, someone", "£13.21 an hour, someone")} aged 21 or over working ${ES.hours} hours a week would need to earn about ${dated(`${gbpK(esFloor('2026-12-31'))} now, and ${gbpK(esFloor('2027-04-06'))} from April,`, gbpK(esFloor('2027-04-06')))} to give up ${gbp(ES.give)} a month. Your employer also has to offer a scheme. You can't set one up yourself.</p>

  <h2>Petrol cars and plug-in hybrids</h2>
  <p>It rarely works for petrol or diesel. If the car puts out more than 75g/km of CO2, you're taxed on the pay you gave up when that's higher than the car's taxable value, so you lose most of the saving.</p>
  <p>Be careful with plug-in hybrids too. Ones with a long electric range are taxed at a low rate for now, but from April 2028 they all go to at least 18%. On a £40,000 car, that's £2,880 a year for a 40% taxpayer.</p>

  <h2>Seven questions to ask before you sign</h2>
  <ol>
    <li>What will it take from my pay in each year of the agreement?</li>
    <li>Is insurance included, and what's the excess?</li>
    <li>What would I owe if I resigned, lost my job or changed my mind?</li>
    <li>What happens if I'm on maternity leave or off sick for a long time?</li>
    <li>Will my pension and life cover still use my old salary?</li>
    <li>How many miles do I get, and what does each extra one cost?</li>
    <li>Who pays the 3p a mile from April 2028?</li>
  </ol>
  <p>Your employer saves National Insurance too. Some put that towards the car, so ask if yours does.</p>

  <h2>Questions people ask</h2>
  <details class="faq"><summary>Is salary sacrifice cheaper than leasing a car myself?</summary><p>Often, for an electric car, because you pay from your salary before tax. But scheme prices vary, so don't assume it. Compare what the scheme takes from your take-home pay with a personal lease plus insurance, servicing and tyres.</p></details>
  <details class="faq"><summary>Did the October 2026 Budget change car salary sacrifice?</summary><p>No. It set the electric car rate at 10% for 2030/31, but left the salary sacrifice rules for cars alone. The £2,000 limit you may have read about is for pensions, and starts in April 2029.</p></details>
  <details class="faq"><summary>Do I own the car at the end?</summary><p>No, you hand it back. If you think you might want to keep it, ask whether the scheme would let you buy it, and for how much.</p></details>
  <details class="faq"><summary>Can I claim mileage for work trips?</summary><p>Yes, but at HMRC's lower rate for company cars, not 55p a mile, because you aren't using your own car.</p></details>
  <details class="faq"><summary>What if I'm offered a car allowance instead?</summary><p>An allowance is taxed like the rest of your pay. Our <a href="${L('uk/car/company-car-or-allowance/')}">company car or allowance calculator</a> compares the two, with your own miles.</p></details>`,
  sources: ext('https://www.gov.uk/guidance/salary-sacrifice-and-the-effects-on-paye', 'gov.uk: salary sacrifice rules, the minimum wage, statutory pay and pensions') + ext('https://www.gov.uk/government/publications/budget-2026-overview-of-tax-legislation-and-rates-ootlar/annex-a-rates-and-allowances', 'gov.uk: company car percentages from 2026/27 to 2030/31') + ext('https://www.gov.uk/hmrc-internal-manuals/employment-income-manual/eim44070', 'HMRC: how a car is taxed when you give up cash for it') + ext('https://www.gov.uk/national-minimum-wage-rates', 'gov.uk: minimum wage rates for April 2026 and April 2027') + ext('https://www.gov.uk/government/publications/electric-vehicle-excise-duty-eved/electric-vehicle-excise-duty-eved', 'gov.uk: the 3p a mile charge for electric cars from April 2028') + ext('https://octopusev.com/ev-hub/guide-to-ev-salary-sacrifice', "Octopus EV: what one provider's scheme includes, and its terms for leaving early (we aren't paid for this link)"),
  related: Object.assign(['company-car', 'ev-vs-petrol'], { heading: 'Work it out for yourself' })
});

// ---------- Side income ----------
const SI = E.SIDE_INCOME;
const SI_ROWS = [[800, 100], [2400, 300], [3500, 400], [6000, 1500]].map(([income, costs]) => { const o = { income, costs, job: 30000 }; return { income, costs, a: E.sideIncome({ ...o, year: 2026 }), b: E.sideIncome({ ...o, year: 2027 }) }; });
export const sideIncomeGuide = guide({
  path: 'uk/guides/side-income-tax/', crumb: 'Side income and tax',
  published: '2026-12-28', reviewed: '28 December 2026',
  meta: '<span>Reviewed 28 December 2026</span><span>From gov.uk</span>',
  title: 'Side income and tax: when do you need to tell HMRC? | How Much Actually?',
  description: 'The £1,000 limit on side income, why it is due to rise to £3,000 in April 2027, what counts when you sell on Vinted or eBay, how much tax you would pay, and what to do if you missed the deadline.',
  h1: 'Side income and tax: when do you need to tell HMRC?',
  standfirst: `If you take more than ${gbp(SI[2026].limit)} in a tax year from selling things, gigs or freelance work, you need to tell HMRC, even if you made very little after costs. From 6 April 2027 the limit is due to go up to ${gbp(SI[2027].limit)}. Clearing out your own wardrobe on Vinted is different, and usually doesn't count at all.`,
  photo: 'photo-planning-1200', photoAlt: 'A couple at a table at home with a laptop, calculator and notebook',
  body: (L) => `
  <h2>Which limit applies to you</h2>
  <p>There's been a lot in the news about a ${gbp(SI[2027].limit)} limit, and it's easy to think it's already here. It depends when you were paid.</p>
  <table class="period-table num" style="max-width:660px"><caption class="sr-only">Side income limit and deadlines by tax year</caption>
    <thead><tr><th scope="col" style="text-align:left">Paid between</th><th scope="col">Limit</th><th scope="col">Register by</th><th scope="col">Return and tax due</th></tr></thead>
    <tbody>
      <tr><td style="text-align:left">6 April 2025 and 5 April 2026</td><td>${gbp(SI[2025].limit)}</td><td>5 Oct 2026</td><td>31 Jan 2027</td></tr>
      <tr><td style="text-align:left">6 April 2026 and 5 April 2027</td><td>${gbp(SI[2026].limit)}</td><td>5 Oct 2027</td><td>31 Jan 2028</td></tr>
      <tr><td style="text-align:left">6 April 2027 and 5 April 2028</td><td>${gbp(SI[2027].limit)}</td><td>5 Oct 2028</td><td>31 Jan 2029</td></tr>
    </tbody></table>
  <p class="hint">The ${gbp(SI[2027].limit)} limit was announced in the October 2026 Budget and still has to be passed by Parliament.</p>

  <h2>What counts, and what doesn't</h2>
  <p>HMRC is interested in whether you're trading. You probably are if you make things to sell, buy things to sell on for more, or get paid for doing something: dog walking, tutoring, deliveries, cleaning, making videos. Hiring out your tools counts too. If you're given free products for promoting something online, their value counts as income.</p>
  <p>Selling your own belongings is usually fine. HMRC says it's unlikely you'll need to tell them about clearing out the loft, however many things you sell. The exception is a single item, or a matching set, that goes for more than ${gbp(SI.possession)}, when there may be Capital Gains Tax to pay on any profit.</p>
  <p>The line gets crossed when a clear-out turns into a small business. If you start picking things up at car boot sales to sell on, that part is trading.</p>

  <h2>The mistake that catches people out</h2>
  <p>The limit is on everything you're paid, before you take off fees, postage or materials. Say you sell ${gbp(1500)} of cakes and spend ${gbp(1300)} making them. You've only made ${gbp(200)}, but you still need to tell HMRC, because ${gbp(1500)} is over the limit.</p>
  <p>It's also one limit for all your side work together. ${gbp(700)} from selling candles and ${gbp(700)} from babysitting puts you over.</p>

  <h2>What tax you'd pay</h2>
  <p>Once you're over the limit, you can take off either the tax-free allowance or your real costs, whichever is bigger, and you pay tax on the rest. You can't use both. Here's what it comes to for someone with a ${gbp(30000)} job in England, Wales or Northern Ireland.</p>
  <table class="period-table num" style="max-width:660px"><caption class="sr-only">Tax on side income now and from April 2027 for someone earning £30,000</caption>
    <thead><tr><th scope="col" style="text-align:left">You take</th><th scope="col">Your costs</th><th scope="col">Tax now</th><th scope="col">From April 2027</th></tr></thead>
    <tbody>${SI_ROWS.map((r) => `<tr><td style="text-align:left">${gbp(r.income)}</td><td>${gbp(r.costs)}</td><td>${gbp(r.a.total)}</td><td>${gbp(r.b.total)}</td></tr>`).join('')}</tbody></table>
  <p>A basic rate taxpayer can save up to ${gbp((SI[2027].limit - SI[2026].limit) * 0.2)} a year from the higher allowance, and a higher rate taxpayer up to ${gbp((SI[2027].limit - SI[2026].limit) * 0.4)}. If your real costs are already more than ${gbp(SI[2027].limit)}, it won't change your tax.</p>
  <p>You only pay National Insurance on side income if your profit is over ${gbp(SI.class4.from)}.</p>

  <h2>If you've missed the date to register</h2>
  <p>If you went over ${gbp(SI[2025].limit)} between April 2025 and April 2026, the date to register was 5 October 2026. Lots of people miss it. Here's what to do:</p>
  <ol>
    <li><strong>Register for Self Assessment on gov.uk now.</strong> You'll be sent a tax reference number, which you need before you can file.</li>
    <li><strong>Pay what you owe by 31 January 2027</strong>, even if your return isn't finished. HMRC bases the penalty for registering late on the tax still unpaid after that date, so paying on time can mean there's no penalty.</li>
    <li><strong>Send your return by the date HMRC gives you.</strong> If you register after 5 October, that's 3 months from the date on its letter or email.</li>
  </ol>
  <p>If you'd already registered, your return is due by 31 January, and sending it late means a £100 penalty even if you owe nothing. Can't pay it all at once? You may be able to set up a payment plan with HMRC. It's better to ask before the deadline than after.</p>

  <h2>Vinted or eBay says it's told HMRC about me</h2>
  <p>Selling sites have to send HMRC the details of anyone who sells 30 or more items, or takes more than about £1,700, in a calendar year. It isn't a new tax, and it doesn't mean you owe anything. If you were selling your own things, you usually don't need to do anything. If you were trading, check that what you've told HMRC matches. The site counts from January to December, and the tax year runs from April to April, so the figures won't be the same.</p>

  <h2>When it's worth registering anyway</h2>
  <p>You can choose to register even if you're under the limit. It might help if you made a loss you'd like to claim, or if you need to show you're self-employed to get Tax-Free Childcare or Maternity Allowance.</p>

  <h2>When the allowance doesn't help</h2>
  <ul>
    <li>You can't use it on money from your own employer, your husband, wife or civil partner's employer, or a company or partnership that one of you is connected with.</li>
    <li>It doesn't count for Universal Credit. Report what you earn as usual.</li>
    <li>It doesn't cover rent. Letting a room, home or driveway has a separate ${gbp(1000)} allowance, and there's a Rent a Room Scheme if you take in a lodger.</li>
  </ul>

  <h2>Keep it simple</h2>
  <p>Write down what you're paid and what you spend as you go, even if you think you'll stay under. A note on your phone or a basic spreadsheet is enough to start with. If you're near ${gbp(SI[2026].limit)} in March, it's useful to know that the date you're paid decides which tax year it falls in.</p>

  <h2>Check yours</h2>
  <p>Our <a href="${L('uk/money/side-income-tax-checker/')}">side income checker</a> gives you a yes or no, a rough tax bill and the dates to act by, for any of the three tax years. If you're close to the limit, check with <a href="https://www.gov.uk/check-additional-income-tax" rel="noopener">HMRC's own tool</a> too.</p>`,
  sources: ext('https://www.gov.uk/guidance/tax-free-allowances-on-property-and-trading-income', 'gov.uk: tax-free allowances on property and trading income') + ext('https://www.gov.uk/guidance/check-if-you-need-to-tell-hmrc-about-your-income-from-online-platforms', 'gov.uk: income from online platforms') + ext('https://www.gov.uk/government/publications/income-tax-increasing-the-trading-allowance/increasing-the-trading-allowance', 'gov.uk: increasing the trading allowance to £3,000') + ext('https://www.gov.uk/self-assessment-tax-returns/deadlines', 'gov.uk: Self Assessment deadlines') + ext('https://www.gov.uk/self-assessment-tax-returns/penalties', 'gov.uk: Self Assessment penalties') + ext('https://www.gov.uk/guidance/selling-goods-or-services-on-a-digital-platform', 'gov.uk: what selling sites report to HMRC') + ext('https://www.gov.uk/capital-gains-tax-personal-possessions', 'gov.uk: Capital Gains Tax on personal possessions') + ext('https://www.gov.uk/difficulties-paying-hmrc', "gov.uk: if you can't pay your tax bill"),
  related: Object.assign(['side-income', 'take-home-pay'], { heading: 'Check your own' })
});

// ---------- Junior ISAs ----------
const JI = E.JUNIOR_ISA, near = (n) => gbp(Math.round(n / 100) * 100);
const JI_ROWS = [0, 5, 10, 15].map((age) => [age, E.juniorIsa({ age, monthly: 50, target: 10000 })]);
export const juniorIsaGuide = guide({
  path: 'uk/guides/junior-isa-explained/', crumb: 'Junior ISAs explained',
  published: '2026-12-28', reviewed: '28 December 2026',
  meta: `<span>Reviewed 28 December 2026</span><span>Rules for ${JI.year}</span><span>Examples, not advice</span>`,
  title: 'Junior ISAs explained: is one right for your child? | How Much Actually?',
  description: 'How Junior ISAs work in 2026/27: the £9,000 limit, cash or stocks and shares, what £50 a month could be worth at 18, who controls the money, Child Trust Funds and when another account is better.',
  h1: 'Junior ISAs explained: is one right for your child?',
  standfirst: `A Junior ISA is a tax-free account for a child's savings or investments. It's a good fit if you're happy for the money to be locked away until they're 18, and for them to decide what happens to it then. If either of those bothers you, another account may suit you better.`,
  photo: 'photo-junior-isa-1200', photoAlt: 'A mum and her young son putting a pound coin into a clay money pot at home',
  body: (L) => `
  <h2>The rules in short</h2>
  <ul>
    <li><strong>You can pay in up to ${gbp(JI.limit)} a year for each child.</strong> That's the total from everyone, across cash and investments, from 6 April to 5 April. You can't carry over what you don't use, and it doesn't touch your own ISA allowance.</li>
    <li><strong>A parent or guardian opens it, and anyone can pay in.</strong> That includes grandparents, aunts and friends. At 16 or 17, a child can open their own.</li>
    <li><strong>It's locked until they're 18.</strong> Nobody can take money out before then, including you, except in very rare cases such as a terminal illness.</li>
    <li><strong>The money is your child's.</strong> They can take over running the account at 16. At 18 it turns into an adult ISA in their name, and they can spend it or keep it.</li>
    <li><strong>There's no tax</strong> on the interest or growth.</li>
  </ul>

  <h2>Cash or investments?</h2>
  <p>There are two kinds of Junior ISA, and a child can have one of each.</p>
  <p><strong>Cash</strong> works like a savings account. The balance won't fall, and you'll know roughly what you're getting. At the start of December 2026 you could get around 4%, and a little more from some local building societies. The risk is that prices rise faster than the interest.</p>
  <p><strong>Stocks and shares</strong> means the money is invested, and it can go down as well as up. Over long periods, investments have usually grown faster than cash, but there's no guarantee, and you'll pay charges.</p>
  <p>Time makes the biggest difference. With a new baby, there are 18 years to get over any bad ones. With a 15-year-old, a fall just before their birthday could be hard to make up. Some families start with investments and move to cash as 18 gets closer. You can switch between the two types without losing the tax benefits, as long as you ask the new provider to do the transfer.</p>

  <h2>What £50 a month could be worth at 18</h2>
  <table class="period-table num" style="max-width:660px"><caption class="sr-only">What £50 a month in a Junior ISA could be worth at 18, by the child's age when you start</caption>
    <thead><tr><th scope="col" style="text-align:left">Start at</th><th scope="col">You pay in</th><th scope="col">Cash</th><th scope="col">Invested</th></tr></thead>
    <tbody>${JI_ROWS.map(([a, r]) => `<tr><td style="text-align:left">${a ? 'Age ' + a : 'Birth'}</td><td>${gbp(r.paid)}</td><td>${near(r.cash.pot)}</td><td>${near(r.low.pot)} to ${near(r.high.pot)}</td></tr>`).join('')}</tbody></table>
  <p class="hint">Cash at ${JI.cashRate}%, the rate on ${JI.cashName.replace('&', '&amp;')}'s Junior ISA, as if it never changed. Investments growing by ${JI.growth.low}% to ${JI.growth.high}% a year, with ${JI.feePct}% in charges. These are examples, and investments could do worse than this.</p>
  <p>Notice that cash beats the lower investment figure. Investing isn't automatically better. It gives you a chance of more, along with a chance of less.</p>
  <p>Prices will go up over 18 years too. If they rise by ${JI.inflationPct}% a year, ${near(JI_ROWS[0][1].cash.pot)} at 18 would buy about what ${near(JI_ROWS[0][1].cash.today)} does now.</p>

  <h2>Working back from a target</h2>
  <p>It can be easier to start with what you'd like them to have. To reach ${gbp(10000)} by 18 in a cash Junior ISA paying ${JI.cashRate}%, you'd need to put in about:</p>
  <ul>${JI_ROWS.map(([a, r]) => `<li><strong>${gbp(Math.ceil(r.cash.need))} a month</strong> ${a ? `if you start when they're ${a}` : 'from birth'}</li>`).join('')}</ul>
  <p>The average paid into a Junior ISA was ${gbp(JI.average)} in 2024/25, according to HMRC. Nobody needs to get anywhere near the ${gbp(JI.limit)} limit for it to be worthwhile, and many accounts let you start with ${gbp(1)} or a small monthly amount.</p>

  <h2>When something else might be better</h2>
  <ul>
    <li><strong>You might need the money.</strong> You can't get it back, even in an emergency. Build up your own savings first.</li>
    <li><strong>You want a say in how it's spent.</strong> At 18 it's theirs, whether it goes on uni, a car or a very good summer. If you'd rather decide, save in your own name, perhaps in your own ISA.</li>
    <li><strong>They'll want it before 18.</strong> A children's savings account lets you get at it for a school trip or a bike.</li>
    <li><strong>You have expensive debts.</strong> Clearing a credit card will almost always save you more than a Junior ISA earns.</li>
  </ul>

  <h2>The £100 rule for parents</h2>
  <p>If you give your child money and it earns more than £100 a year in interest in an ordinary account, all of that interest is taxed as if it were yours. The £100 is for each parent, and it doesn't apply to money from grandparents or friends. Junior ISAs aren't affected at all, which is one of the best reasons for a parent to use one. At ${JI.cashRate}%, you'd reach £100 with about ${near(100 / JI.cashRate * 100)} saved.</p>

  <h2>If they were born before 2011</h2>
  <p>Children born between 1 September 2002 and 2 January 2011 may have a Child Trust Fund, which the government set up with a payment to start it off. A child can't have both, so if you'd like a Junior ISA, ask the provider to move the trust fund into it. It's worth comparing, as Child Trust Funds sometimes have higher charges or lower rates. If you've lost track of one, you can <a href="https://www.gov.uk/child-trust-funds/find-a-child-trust-fund" rel="noopener">find it for free on gov.uk</a>, so don't pay anyone to look.</p>

  <h2>Before you open one</h2>
  <ol>
    <li><strong>Check for a Child Trust Fund</strong> if your child was born before 3 January 2011.</li>
    <li><strong>Decide on cash, investments or some of each.</strong> Think about how many years are left.</li>
    <li><strong>Compare rates or charges.</strong> For cash, look at the rate, and whether it includes a bonus that runs out. For investments, add up the platform and fund charges.</li>
    <li><strong>Set up a monthly payment you won't miss</strong>, and tell grandparents how to pay in. It beats another plastic toy.</li>
    <li><strong>Talk to your child about it</strong> as they get older, so it doesn't come as a surprise at 18.</li>
  </ol>
  <p>This is general information, not advice. If you're not sure about investing, <a href="https://www.moneyhelper.org.uk/" rel="noopener">MoneyHelper</a> is free and independent.</p>

  <h2>Try your own figures</h2>
  <p>Our <a href="${L('uk/money/junior-isa-calculator/')}">Junior ISA calculator</a> shows what your payments could be worth at 18, in cash and in investments, and what you'd need to put in to reach a target.</p>`,
  sources: ext('https://www.gov.uk/junior-individual-savings-accounts', 'gov.uk: Junior ISAs, who can have one and how they work') + ext('https://www.gov.uk/child-trust-funds', 'gov.uk: Child Trust Funds') + ext('https://www.which.co.uk/money/savings-and-isas/isas/best-junior-cash-isas-aTblN9u99wlN', 'Which?: cash Junior ISA rates, 1 December 2026') + ext('https://www.which.co.uk/money/savings-and-isas/savings-accounts/childrens-savings-accounts/children-and-income-tax-aK3586V9ocjp', 'Which?: the £100 rule on children\'s savings') + ext('https://www.gov.uk/government/statistics/annual-savings-statistics-2026/commentary-for-annual-savings-statistics-september-2026', 'HMRC: savings statistics, September 2026') + ext('https://handbook.fca.org.uk/handbook/COBS/13/Annex2.html', 'FCA Handbook: growth rates used in examples'),
  related: Object.assign(['junior-isa', 'savings-growth'], { heading: 'Check your own' })
});

export const guidesIndex = page({
  path: 'uk/guides/', title: 'UK money guides: energy bills, tax, savings, pensions and mortgages | How Much Actually?', description: 'Plain-English guides with real figures: tax on the State Pension and savings from April 2027, fixed mortgages ending, the January price cap rise and the £100k tax trap. Each links to a free calculator.', active: 'guides',
  crumbs: [['Home', 'uk/'], ['Guides', 'uk/guides/']], listItems: GUIDE_INDEX.map((g) => [g.q, g.path]),
  body: (L) => `<div class="wrap" style="padding-bottom:40px"><h1 class="calc-h1">Guides</h1><p class="hero-lede">Short, plain-English guides to the costs people are asking about right now. Each one links to a calculator, so you can check your own numbers.</p>
    <div class="grid grid-2" style="margin-top:24px">
      <a class="card guide-card" href="${L('uk/guides/electric-car-salary-sacrifice/')}"><img src="${L('assets/img/photo-ev-charging-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Car</span><h2>Is an electric car through salary sacrifice worth it?</h2><p>What it really takes from your pay, how the tax goes up, and what you could owe if you leave your job.</p><div class="guide-meta">5 min read · Reviewed 1 January 2027</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/claim-tax-back-on-work-mileage/')}"><img src="${L('assets/img/photo-petrol-pump-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Car</span><h2>Paid less than 55p a mile for work? How to claim the tax back</h2><p>What you can claim for this year and the last four, which miles count, the log HMRC asks for, and how to do it.</p><div class="guide-meta">5 min read · Reviewed 31 December 2026</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/junior-isa-explained/')}"><img src="${L('assets/img/photo-junior-isa-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Money</span><h2>Junior ISAs explained: is one right for your child?</h2><p>Cash or investments, what it could be worth at 18, who controls the money, and when an ordinary account is better.</p><div class="guide-meta">5 min read · Reviewed 28 December 2026</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/side-income-tax/')}"><img src="${L('assets/img/photo-planning-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Money</span><h2>Side income and tax: when do you need to tell HMRC?</h2><p>Which limit applies, what counts if you sell online, the tax you'd pay, and what to do if you missed the deadline.</p><div class="guide-meta">5 min read · Reviewed 28 December 2026</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/season-ticket-or-flexi-season/')}"><img src="${L('assets/img/photo-commute-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Travel</span><h2>Season ticket, Flexi Season or day tickets?</h2><p>How to find the cheapest ticket for the days you really travel, and what we know about fares from March 2027.</p><div class="guide-meta">5 min read · Reviewed 28 December 2026</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/are-premium-bonds-worth-it/')}"><img src="${L('assets/img/photo-premium-bonds-couple-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Money</span><h2>Are Premium Bonds worth it?</h2><p>What you'd really win in a typical year, how it compares with savings after tax, and who they suit.</p><div class="guide-meta">4 min read · Reviewed 28 December 2026</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/how-take-home-pay-works/')}"><img src="${L('assets/img/photo-take-home-pay-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Money</span><h2>Where does my pay go? How take-home pay works</h2><p>Tax, National Insurance, pension and student loan explained, with examples and how to check your payslip.</p><div class="guide-meta">5 min read · Reviewed 28 December 2026</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/maternity-pay-explained/')}"><img src="${L('assets/img/photo-baby-costs-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Money</span><h2>Maternity pay: what you'll get, and how to plan for the drop</h2><p>What each stage leaves you with after tax, who qualifies, the dates to remember and what helps fill the gap.</p><div class="guide-meta">5 min read · Reviewed 28 December 2026</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/made-redundant-what-youre-owed/')}"><img src="${L('assets/img/photo-redundancy-pay-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Money</span><h2>Made redundant? What you're owed, and what to do first</h2><p>Redundancy pay, notice and tax, your rights before it's final, the deadlines and what you can claim.</p><div class="guide-meta">6 min read · Reviewed 28 December 2026</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/100-household-energy-payment/')}"><img src="${L('assets/img/photo-energy-payment-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag red">Bills</span><h2>The £100 energy payment: who gets it, and when</h2><p>Who qualifies, how it's paid, the 1 March deadline for bank details, and what to do in bands E to H.</p><div class="guide-meta">4 min read · Reviewed 28 December 2026</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/wrong-council-tax-band/')}"><img src="${L('assets/img/photo-council-tax-band-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Money</span><h2>Are you in the wrong council tax band?</h2><p>Why bands still use 1991 values, the evidence that works, the risk of going up a band, and how refunds work.</p><div class="guide-meta">5 min read · Reviewed 28 December 2026</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/energy-direct-debit-gone-up/')}"><img src="${L('assets/img/photo-energy-direct-debit-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag red">Bills</span><h2>Why has my energy Direct Debit gone up, and is it right?</h2><p>How suppliers set your payment, why it rises in January, how to check it's fair, and how to get credit back.</p><div class="guide-meta">4 min read · Reviewed 28 December 2026</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/how-to-make-a-budget/')}"><img src="${L('assets/img/photo-budget-planner-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Money</span><h2>How to make a budget that actually works</h2><p>Work from take-home pay, plan for the yearly bills, and cut the big three before the small stuff.</p><div class="guide-meta">4 min read · Reviewed 28 December 2026</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/what-nursery-really-costs/')}"><img src="${L('assets/img/photo-nursery-play-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Money</span><h2>What does nursery really cost?</h2><p>How the free hours and Tax-Free Childcare cut the bill in England, who qualifies, the extra charges to ask about, and a worked example.</p><div class="guide-meta">5 min read · Reviewed 27 December 2026</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/is-an-electric-car-cheaper-to-run/')}"><img src="${L('assets/img/photo-ev-charging-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Car</span><h2>Is an electric car cheaper to run than petrol?</h2><p>Home, street and rapid charging against petrol, vehicle tax, the Electric Car Grant and the 3p-a-mile charge from 2028.</p><div class="guide-meta">5 min read · Reviewed 27 December 2026</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/lease-pcp-or-buy-car-finance-explained/')}"><img src="${L('assets/img/photo-car-finance-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Car</span><h2>Lease, PCP or buy? Car finance explained</h2><p>What each really costs, your right to hand a car back, and where car finance commission claims stand now.</p><div class="guide-meta">6 min read · Reviewed 27 December 2026</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/is-a-new-job-worth-it/')}"><img src="${L('assets/img/photo-job-offer-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Money</span><h2>Is the new job worth it? What to compare beyond the salary</h2><p>Take-home pay, the real cost of a longer commute, and what you earn for every hour including travel.</p><div class="guide-meta">5 min read · Reviewed 14 December 2026</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/gym-membership-cost-per-visit/')}"><img src="${L('assets/img/photo-gym-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Money</span><h2>How much does a gym membership cost?</h2><p>Average prices at the big UK chains, what each visit works out at, and the new subscription rules from 1 January 2027.</p><div class="guide-meta">4 min read · Reviewed 1 January 2027</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/state-pension-tax-2027/')}"><img src="${L('assets/img/photo-retired-couple-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Money</span><h2>Will I pay tax on my State Pension from April 2027?</h2><p>Who pays, how the new Pension Tax Allowance works, and why a little savings interest can mean a tax bill.</p><div class="guide-meta">5 min read · Reviewed 13 December 2026</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/savings-tax-2027/')}"><img src="${L('assets/img/photo-savings-tax-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Money</span><h2>Savings tax rises to 24%: how to keep your interest tax-free</h2><p>What changes in April 2027, the allowances that don't, and five ways to pay less, including the fixed-bond trap.</p><div class="guide-meta">5 min read · Reviewed 13 December 2026</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/fixed-mortgage-ending/')}"><img src="${L('assets/img/photo-mortgage-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Home</span><h2>Your fixed mortgage deal is ending: what to do</h2><p>When to lock in a new rate, what the standard variable rate costs you, and what to do if the new payment is too much.</p><div class="guide-meta">5 min read · Reviewed 13 December 2026</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/claim-higher-rate-pension-tax-relief/')}"><img src="${L('assets/img/photo-pension-couple-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Money</span><h2>Higher-rate taxpayer? You may be owed pension tax relief</h2><p>How to check if you're missing out, how much it could be, and how to claim up to four years back before the 31 January deadline.</p><div class="guide-meta">5 min read · Reviewed 9 December 2026</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/is-it-cheaper-to-leave-heating-on-all-day/')}"><img src="${L('assets/img/photo-home-heating-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag red">Bills</span><h2>Is it cheaper to leave the heating on all day?</h2><p>For most homes, no. Why, the exceptions (including heat pumps), and what really cuts your heating bill.</p><div class="guide-meta">4 min read · Reviewed 9 December 2026</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/100k-tax-trap/')}"><img src="${L('assets/img/photo-single-parent-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Money</span><h2>The £100,000 tax trap, and how to get out of it</h2><p>Why you keep only 38p of each extra pound between £100,000 and £125,140, the childcare cliff edge, and how pension contributions win it back.</p><div class="guide-meta">6 min read · Reviewed 9 December 2026</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/compound-interest-start-early/')}"><img src="${L('assets/img/photo-compound-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Money</span><h2>The power of compound interest: start early, but it's never too late</h2><p>What £100 a month could grow to from 25, 35, 45 or 55, what a Junior ISA could do from birth, and how tax relief and your employer give you a head start.</p><div class="guide-meta">7 min read · Reviewed 24 December 2026</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/january-2027-energy-price-cap/')}"><img src="${L('assets/img/photo-energy-bill-family-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag red">Bills</span><h2>January's energy price rise, explained</h2><p>What's changed, who it affects, and the things you can still do about it.</p><div class="guide-meta">5 min read · Reviewed ${REVIEWED}</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/cost-of-cooking-christmas-dinner/')}"><img src="${L('assets/img/photo-kitchen-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag orange">December</span><h2>What does Christmas dinner cost to cook?</h2><p>We worked it out for a family of six, on an electric cooker and a gas one, plus the lights.</p><div class="guide-meta">4 min read · Reviewed ${REVIEWED}</div></div></a>
    </div></div>`
});
