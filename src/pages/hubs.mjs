// Topic hubs: the main question answered, the key figures, worked examples, then every calculator and guide on that topic.
// Three are the existing area pages (home energy, money, car); four sit under money. All figures come from the engine or the
// rates file, and every other fact is already sourced on one of our own pages. UPDATE EACH APRIL with the tax year.
import { page, dated, impactBadge, finder, CHECKED, SITE } from '../lib/layout.mjs';
import { CALCS, CLUSTERS, AREAS, GUIDE_INDEX } from '../data/calculators.mjs';
import { TOPICS } from '../data/topics.mjs';
import { exTable } from '../lib/tables.mjs';
import { HEAT, HEATER, BILL } from '../data/figures.mjs';
import { CAR_EX, carEx } from './calculators5.mjs';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const E = req('../../assets/js/engine.js'), T = req('../../assets/js/tariffs.js');
const N = T.next, EL = N.electricity.unit, GAS = N.gas.unit;
const gbp = (x) => (x < 0 ? '−' : '') + '£' + Math.abs(Math.round(x)).toLocaleString('en-GB');
const gbp2 = (x) => '£' + x.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const ext = (href, text) => `<li><a href="${href}" rel="noopener">${text}</a></li>`;
const plain = (h) => String(h).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const calc = (id) => { const c = CALCS.find((x) => x.id === id); if (!c) throw new Error('Hub lists an unknown calculator: ' + id); return c; };
const guide = (slug) => { const g = GUIDE_INDEX.find((x) => x.path === `uk/guides/${slug}/`); if (!g) throw new Error('Hub lists an unknown guide: ' + slug); return g; };

const list = (L, calcs) => `<ul>${calcs.map((c) => `<li data-calc-row="${c.path}"><a href="${L(c.path)}">${impactBadge(c)}<strong>${c.q}</strong><span>${c.short}</span></a></li>`).join('')}</ul>`;

function topicHub(key, { h1, answer, groups, body, guides, faq, sources, title, description, photo, photoAlt, top = '' }) {
  const t = TOPICS[key], area = AREAS[t.area], isArea = t.path === area.path;
  const calcs = groups.flatMap(([, , ids]) => ids).map(calc);
  return page({
    path: t.path, active: area.nav, title, description,
    crumbs: isArea ? [['Home', 'uk/'], [area.name, area.path]] : [['Home', 'uk/'], [area.name, area.path], [t.name, t.path]],
    listItems: calcs.map((c) => [c.q, c.path]), ogHeadline: plain(h1), ogKicker: area.name,
    jsonld: { '@type': 'FAQPage', '@id': SITE + t.path + '#faq', inLanguage: 'en-GB', isPartOf: { '@id': SITE + t.path + '#page' }, mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: plain(q), acceptedAnswer: { '@type': 'Answer', text: plain(typeof a === 'function' ? a((x) => x) : a) } })) },
    body: (L) => `<div class="wrap" style="padding-bottom:48px">
  <div class="hub-hero">
    <div><h1 class="calc-h1">${h1}</h1>
      <div class="answer-box">${typeof answer === 'function' ? answer(L) : answer}</div>
      <div class="page-meta"><span>Figures checked ${CHECKED}</span><span>${calcs.length} calculators</span></div></div>
    <img src="${L(`assets/img/${photo}-720.webp`)}" alt="${photoAlt}" width="720" height="405" class="hub-photo" fetchpriority="high">
  </div>
  <nav class="topic-links hub-jump" aria-label="On this page"><a href="#calculators">Calculators</a><a href="#figures">Key figures</a><a href="#guides">Guides</a><a href="#questions">Questions people ask</a></nav>
  ${typeof top === 'function' ? top(L) : top}
  <h2 id="calculators" class="hub-h">Work it out with your own figures</h2>
  <div class="hub-list" style="margin-top:0">
  ${groups.map(([id, name, ids]) => `<section class="hub-group" id="${id}" aria-labelledby="g-${id}"><h3 id="g-${id}">${name}</h3>${list(L, ids.map(calc))}</section>`).join('')}
  </div>
  <div class="prose hub-prose" id="figures">${body(L)}
    <h2 id="guides">Guides on this</h2><ul class="hub-guides">${guides.map(guide).map((g) => `<li><a href="${L(g.path)}">${g.q}</a><span>${g.short}</span></li>`).join('')}</ul>
    <h2 id="questions">Questions people ask</h2>${faq.map(([q, a]) => `<details class="faq"><summary>${q}</summary><p>${typeof a === 'function' ? a(L) : a}</p></details>`).join('')}
    <h2>Where our figures come from</h2><ul>${sources}</ul><p class="hint">We explain the sums and our assumptions on <a href="${L('uk/how-we-calculate/')}">how we work things out</a>.</p>
    <nav class="sibling-links" aria-label="Related topics"><h2>Related topics</h2><ul>${t.related.map((k) => `<li><a href="${L(TOPICS[k].path)}">${TOPICS[k].name}</a></li>`).join('')}</ul></nav>
  </div>
</div>`
  });
}
const cluster = (k, area) => CALCS.filter((c) => c.cluster === k && c.area === area && !c.path.includes('#')).map((c) => c.id);
const cname = (k) => CLUSTERS.find(([x]) => x === k)[1];

const OFGEM = ext('https://www.ofgem.gov.uk/your-energy-supply/your-energy-bill/energy-price-cap-unit-rates-and-standing-charges', `Ofgem: energy price cap unit rates and standing charges, checked ${CHECKED}`);
const TDCV = ext('https://www.ofgem.gov.uk/sites/default/files/2026-05/Review%20of%20typical%20domestic%20consumption%20values%20decision.pdf', 'Ofgem: how much energy low, medium and high-use homes use (May 2026)');
const RATES = ext('https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027', 'gov.uk: Income Tax, National Insurance and student loan rates, 2026 to 2027');
const SCOT = ext('https://www.gov.uk/scottish-rate-income-tax', 'gov.uk: Income Tax in Scotland');

// ---------- Home energy ----------
const bill = (i) => (E.TDCV.elec[i] * EL + E.TDCV.gas[i] * GAS + 365 * (N.electricity.standing + N.gas.standing)) / 100;
const yr = (w, h, d) => gbp(w / 1000 * h * d * 52 * EL / 100);
export const hub = topicHub('energy', {
  title: 'Home and energy calculators UK | How Much Actually?', description: '',
  h1: 'Home energy: what everything costs to run',
  photo: 'photo-smart-meter', photoAlt: 'Kitchen with a smart energy display on the worktop',
  answer: `<strong>A typical UK home with gas and electricity costs about ${BILL.jan} a year to run at the prices from 1 January 2027, or around ${gbp(N.typicalAnnual / 12)} a month.</strong> Heating and hot water usually make up the biggest share, so that's where the biggest savings are. Phone chargers, LED bulbs and TVs barely register.`,
  top: finder({ heading: 'Not sure where to start?' }),
  groups: ['bills', 'heating', 'water', 'kitchen', 'upgrades', 'christmas'].map((k) => [k, cname(k), cluster(k, 'home-energy')]),
  body: (L) => `<h2>What a year of energy costs, by size of home</h2>
    <p>These use Ofgem's figures for low, medium and high energy use, at the price cap from 1 January to 31 March 2027, paying by Direct Debit. Standing charges are included.</p>
    ${exTable('Yearly energy cost by size of home at January 2027 prices', ['Home', 'Electricity', 'Gas', 'A year', 'A month'], [['Flat or one bed', 0], ['Two or three beds', 1], ['Four beds or more', 2]].map(([n, i]) => [n, E.TDCV.elec[i].toLocaleString('en-GB') + ' kWh', E.TDCV.gas[i].toLocaleString('en-GB') + ' kWh', i === 1 ? BILL.jan : gbp(bill(i)), gbp(bill(i) / 12)]))}
    <h2>What each unit costs</h2>
    ${exTable('Price cap unit rates and standing charges', ['Direct Debit, GB average', 'Until 31 Dec 2026', 'From 1 Jan 2027'], [['Electricity, a kWh', T.current.electricity.unit + 'p', EL + 'p'], ['Electricity, a day', T.current.electricity.standing + 'p', N.electricity.standing + 'p'], ['Gas, a kWh', T.current.gas.unit + 'p', GAS + 'p'], ['Gas, a day', T.current.gas.standing + 'p', N.gas.standing + 'p']], { width: 560 })}
    <p>Electricity costs about three times as much as gas for each unit. That's why anything that makes heat with electricity, like a plug-in heater, a tumble dryer or an electric shower, costs so much more to run than anything else you plug in.</p>
    <h2>What uses the most electricity?</h2>
    <p>Here's what some common things cost a year if they're used the way we describe. There's a longer list on our <a href="${L('uk/home-energy/appliance-running-costs/')}#appliances">appliance running costs</a> page.</p>
    ${exTable('Yearly cost of common appliances at January 2027 prices', ['Appliance', 'How it is used', 'A year'], [['2kW heater', 'Four hours a day, for 26 weeks', gbp(2 * 4 * 7 * 26 * EL / 100)], ['Electric shower', '15 minutes a day', yr(9000, .25, 7)], ['Tumble dryer', 'An hour, four days a week', yr(2500, 1, 4)], ['Electric oven', 'An hour, five days a week', yr(2000, 1, 5)], ['TV', 'Four hours a day', yr(100, 4, 7)], ['Wi-Fi router', 'Always on', yr(10, 24, 7)]])}
    <h2>What's the cheapest way to heat a home?</h2>
    <p>For the same warmth, a kWh of heat costs about ${HEAT.jan.hp} from a heat pump, ${HEAT.jan.gas} from a gas boiler and ${HEAT.jan.elec} from an electric heater. If you've got gas, heating the whole house with it is much cheaper than plugging in heaters. A 2kW heater in one room, at ${HEATER['2kW'].jan} an hour, can still be the cheaper choice if you'd otherwise be heating empty rooms. <a href="${L('uk/home-energy/gas-vs-electric-heating/')}">Compare them for your home</a>.</p>
    <h2>Where to look for savings first</h2>
    <p>Start with your tariff and your Direct Debit, because fixing those takes minutes: <a href="${L('uk/home-energy/fixed-vs-variable-energy/')}">see if a fixed deal beats the price cap</a> and <a href="${L('uk/home-energy/energy-direct-debit-checker/')}">check your payment is right</a>. Then look at heating, <a href="${L('uk/home-energy/shower-cost/')}">showers</a> and <a href="${L('uk/home-energy/heated-airer-vs-tumble-dryer/')}">drying clothes</a>. If you live in England, also <a href="${L('uk/home-energy/100-energy-payment-checker/')}">check whether you'll get the £100 energy payment</a>.</p>`,
  guides: ['january-2027-energy-price-cap', 'is-it-cheaper-to-leave-heating-on-all-day', 'energy-direct-debit-gone-up', '100-household-energy-payment', 'cost-of-cooking-christmas-dinner'],
  faq: [['How much is the average energy bill in the UK?', `For a typical home with gas and electricity paying by Direct Debit, about ${BILL.jan} a year at the price cap from 1 January 2027. That's up from ${BILL.now} at October to December 2026 prices. Yours depends on how much you use.`],
    ['Is it cheaper to use gas or electricity?', `Gas, for each unit. From 1 January 2027 it's ${GAS}p a kWh against ${EL}p for electricity. A heat pump closes the gap, because it gives you nearly three units of heat for each unit of electricity.`],
    ['How much does it cost to run a 2kW heater for an hour?', `About ${HEATER['2kW'].jan} at the price cap rate from 1 January 2027. Four hours a day for a month comes to about ${HEATER['2kW'].monthJan}.`],
    ['Does the price cap apply to me?', "It does if you're on a standard variable tariff in England, Scotland or Wales. If you're on a fixed deal, your prices stay the same until it ends. Northern Ireland isn't covered by the cap."]],
  sources: OFGEM + TDCV + ext('https://www.ofgem.gov.uk/news/changes-energy-price-cap-between-1-january-and-31-march-2027', 'Ofgem: changes to the price cap, 1 January to 31 March 2027') + ext('https://ovoenergy.com/guides/energy-guides/air-source-heat-pump-efficiency', 'OVO: average UK heat pump efficiency')
});

// ---------- Money: household budgets and bills ----------
export const moneyHub = topicHub('bills', {
  title: 'Money and bills calculators UK | How Much Actually?', description: '',
  h1: 'Money and household bills',
  photo: 'photo-household-budget', photoAlt: 'A couple working through their household budget at the kitchen table',
  answer: `<strong>Rent or a mortgage, food, energy and Council Tax are where most of a household's money goes, so a small cut to one of those usually beats cancelling lots of little things.</strong> For a typical home, energy is about ${gbp(N.typicalAnnual / 12)} a month from January 2027 and Council Tax averages £156 a month in England. Start with a budget, then check the bills you can change.`,
  groups: [['budget', 'Budgets and bills', ['budget-planner', 'council-tax-band', 'bill-split', 'habit-savings']], ['subscriptions', cname('subscriptions'), ['subscription-audit', 'gym-membership']], ['contracts', cname('contracts'), cluster('contracts', 'money')], ['pay', 'Work and pay', ['take-home-pay', 'pay-rise', 'new-job', 'side-income', 'redundancy-pay']], ['family', 'Family and childcare', ['nursery', 'baby-costs', 'junior-isa']], ['saving', 'Savings and pensions', ['savings-growth', 'savings-tax', 'premium-bonds', 'state-pension-tax']], ['home-buying', 'Buying and owning a home', cluster('home-buying', 'money')]],
  top: (L) => `<h2 class="hub-h">Pick a topic</h2><ul class="choices choices-wide">${[['pay', 'What you take home, and what a rise is worth'], ['family', 'Nursery, maternity pay and Child Benefit'], ['savings', 'Growth, ISAs, pensions and tax'], ['home', 'Stamp Duty, fees and mortgages']].map(([k, h]) => `<li><a class="choice" href="${L(TOPICS[k].path)}"><strong>${TOPICS[k].name}</strong><span>${h}</span></a></li>`).join('')}</ul>`,
  body: (L) => `<h2>What the big bills cost</h2>
    <p>These are averages, so treat them as something to compare yours with rather than a target.</p>
    ${exTable('Average UK household bills', ['Bill', 'A month', 'A year'], [['Rent, one-bed home, UK average', '£1,147', gbp(1147 * 12)], ['Gas and electricity, typical home', gbp(N.typicalAnnual / 12), gbp(N.typicalAnnual)], ['Council Tax, average home in England', gbp(1868 / 12), '£1,868']], { width: 620 })}
    <h2>What small regular payments add up to</h2>
    <p>Monthly prices are easy to wave through. Seen over a year, or five, they look different.</p>
    ${exTable('What a monthly payment adds up to', ['A month', 'A year', 'Five years'], [5, 10, 20, 30, 50].map((x) => [gbp(x), gbp(x * 12), gbp(x * 60)]), { width: 480 })}
    <p>Our <a href="${L('uk/money/subscription-cost-calculator/')}">subscription calculator</a> adds yours up and shows what you'd save by cancelling the ones you don't use.</p>
    <h2>How to compare weekly, monthly and yearly bills</h2>
    <p>Put everything into months. Multiply a weekly amount by 52 and divide by 12, rather than multiplying by four, which misses about a month a year. £50 a week is ${gbp2(50 * 52 / 12)} a month, not £200. Divide yearly bills like car insurance by 12 and put that much aside each month. Our <a href="${L('uk/money/budget-planner/')}">budget planner</a> does this for you.</p>
    <h2>Which bills can you do something about?</h2>
    <ul><li><strong>Energy:</strong> <a href="${L('uk/home-energy/fixed-vs-variable-energy/')}">compare a fixed deal with the price cap</a>, and <a href="${L('uk/home-energy/energy-direct-debit-checker/')}">check your Direct Debit</a>.</li>
    <li><strong>Council Tax:</strong> <a href="${L('uk/money/council-tax-band-checker/')}">see if your home might be in the wrong band</a>.</li>
    <li><strong>Broadband, TV and phone:</strong> contracts taken out since 17 January 2025 have to state any price rise in pounds and pence, so you can <a href="${L('uk/money/tv-and-broadband-cost/')}">add up the real cost</a> before you sign, and <a href="${L('uk/money/phone-contract-or-sim-only/')}">compare a phone contract with SIM-only</a>.</li>
    <li><strong>Mortgage:</strong> if a fixed deal is ending, <a href="${L('uk/money/mortgage-rate-rise-calculator/')}">see what your payment could become</a>.</li></ul>`,
  guides: ['how-to-make-a-budget', 'wrong-council-tax-band', 'energy-direct-debit-gone-up', 'gym-membership-cost-per-visit', '100-household-energy-payment'],
  faq: [['How do I work out my monthly budget?', (L) => `Start with your take-home pay, list every regular payment from your last two or three bank statements, turn weekly and yearly bills into monthly ones, and take the total off your pay. Our <a href="${L('uk/money/budget-planner/')}">budget planner</a> does the sums.`],
    ['What bills do people forget when budgeting?', 'The yearly ones: car insurance, the TV Licence, holidays, birthdays and Christmas. Add them up, divide by 12 and put that amount aside each month.'],
    ['How much is Council Tax a month?', 'The average home in England pays £1,868 for 2026 to 2027, which is about £156 a month over a year. Many councils take it over 10 months instead, which would make it about £187. Yours depends on your band and your council.'],
    ['How should couples split the bills?', (L) => `Splitting in line with take-home pay means you each give up the same share of what you earn, while going halves is simpler. <a href="${L('uk/money/moving-in-together-bill-split/')}">Our bill split calculator</a> shows both.`]],
  sources: OFGEM + ext('https://www.gov.uk/government/statistics/council-tax-levels-set-by-local-authorities-in-england-2026-to-2027/council-tax-levels-set-by-local-authorities-in-england-2026-to-2027', 'gov.uk: average Council Tax per home in England, £1,868 for 2026 to 2027') + ext('https://www.ons.gov.uk/economy/inflationandpriceindices/bulletins/privaterentandhousepricesuk/december2026', 'ONS: average UK rent for a one-bedroom home, £1,147 a month in November 2026') + ext('https://www.ofcom.org.uk/phones-and-broadband/saving-money/telecoms-price-rises-what-are-your-rights', 'Ofcom: telecoms price rises, what are your rights?') + ext('https://www.moneyhelper.org.uk/en/everyday-money/budgeting/budget-planner', 'MoneyHelper: free, impartial help with budgeting')
});

// ---------- Pay, work and tax ----------
const keep = (g) => { const net = E.takeHome({ gross: g + 1000 }).net - E.takeHome({ gross: g }).net; return Math.round(net / 10); };
const th = (g, o = {}) => E.takeHome({ gross: g, ...o }).net;
export const payHub = topicHub('pay', {
  title: 'Pay and tax UK 2026/27: what you take home and why', description: 'What you take home from your salary in 2026/27, how much of a pay rise you keep, and what a new job, redundancy or side income means for your pay.',
  h1: 'Pay, work and tax: what do you really take home?',
  photo: 'photo-take-home-pay', photoAlt: 'Someone checking their pay on a laptop at home',
  answer: `<strong>On £35,000 a year you take home about ${gbp(th(35000) / 12)} a month before any pension payments, and most people keep about 72p of each extra pound they earn.</strong> Above £50,270 that falls to about 58p, and between £100,000 and £125,140 it's only 38p. These are for England, Wales and Northern Ireland in 2026/27. Scotland has its own Income Tax bands.`,
  groups: [['pay', 'Your pay', ['take-home-pay', 'pay-rise', 'new-job']], ['work', 'When work changes', ['side-income', 'redundancy-pay', 'baby-costs', 'commute']]],
  body: (L) => `<h2>Take-home pay by salary</h2>
    <p>This is after Income Tax and National Insurance for 2026/27, with no pension or student loan taken off. Our <a href="${L('uk/money/take-home-pay-calculator/')}">take-home pay calculator</a> adds those in.</p>
    ${exTable('Take-home pay by salary, 2026/27', ['Salary', 'England, Wales and NI, a month', 'Scotland, a month', 'Kept from the next £100'], [25000, 35000, 45000, 60000, 80000, 110000].map((g) => [gbp(g), gbp(th(g) / 12), gbp(th(g, { scotland: true }) / 12), '£' + keep(g)]))}
    <p>The last column is for England, Wales and Northern Ireland. The dip at £110,000 is <a href="${L('uk/guides/100k-tax-trap/')}">the £100,000 tax trap</a>, where you lose your tax-free allowance as you earn more.</p>
    <h2>The tax bands for 2026/27</h2>
    ${exTable('Income Tax and National Insurance rates, 2026/27, England, Wales and Northern Ireland', ['On pay between', 'Income Tax', 'National Insurance'], [['£0 and £12,570', '0%', '0%'], ['£12,570 and £50,270', '20%', '8%'], ['£50,270 and £125,140', '40%', '2%'], ['Above £125,140', '45%', '2%']], { width: 560 })}
    <p>You only pay each rate on the part of your pay in that band, so moving into a higher band never cuts the pay you already had. The thresholds are frozen until April 2031.</p>
    <h2>Is a pay rise or a new job worth it?</h2>
    <p>On £35,000 with 5% going into a pension, a 3% rise is ${gbp(35000 * .03)} before tax and about ${gbp((th(36050, { pensionPct: 5 }) - th(35000, { pensionPct: 5 })) / 12)} a month after it. <a href="${L('uk/money/pay-rise-take-home-calculator/')}">Work out your own rise</a>. For a new job, take off the extra cost of getting there too: <a href="${L('uk/money/is-a-new-job-worth-it/')}">compare the two jobs</a>, and if you'd go by train, <a href="${L('uk/car/train-commute-cost-calculator/')}">find the cheapest ticket</a>.</p>
    <h2>If you're made redundant</h2>
    <p>After two full years with an employer, you're due at least half a week to a week and a half's pay for each year, depending on your age, with a week's pay capped at £${E.REDUNDANCY.weekCap}. A 45-year-old with 10 years' service on £650 a week gets at least ${gbp(E.redundancyPay({ age: 45, years: 10, weeklyPay: 650 }).statutory)}, and the first £30,000 is tax-free. <a href="${L('uk/money/redundancy-pay-calculator/')}">Check what you're owed</a>.</p>
    <h2>Earning on the side</h2>
    <p>You can take up to £1,000 in a tax year from selling or odd jobs before you need to tell HMRC. That rises to £3,000 from 6 April 2027. The limit is on what you take in, before costs. <a href="${L('uk/money/side-income-tax-checker/')}">Check whether you need to tell HMRC</a>.</p>`,
  guides: ['how-take-home-pay-works', 'is-a-new-job-worth-it', '100k-tax-trap', 'claim-higher-rate-pension-tax-relief', 'made-redundant-what-youre-owed', 'side-income-tax', 'claim-tax-back-on-work-mileage', 'electric-car-salary-sacrifice'],
  faq: [['How much tax do I pay on £35,000?', `In England, Wales or Northern Ireland, ${gbp(E.takeHome({ gross: 35000 }).tax)} of Income Tax and ${gbp(E.takeHome({ gross: 35000 }).ni)} of National Insurance in 2026/27, which leaves about ${gbp(th(35000))} a year if you pay nothing into a pension.`],
    ['Will going into a higher tax band leave me worse off?', "Not from tax on its own, because you only pay the higher rate on the part of your pay above the threshold. But some help stops at a set income. Child Benefit starts to be clawed back above £60,000, and Tax-Free Childcare stops if either parent goes over £100,000."],
    ['What is taken off my pay before I get it?', 'Income Tax, National Insurance, your pension contribution if you have a workplace pension, and student loan repayments if you have one and earn enough. Your payslip shows each of them.'],
    ['Do I pay more tax in Scotland?', `It depends on your pay. On £25,000 there's very little difference. On £60,000 you'd take home about ${gbp((th(60000) - th(60000, { scotland: true })) / 12)} a month less than someone in England.`]],
  sources: RATES + SCOT + ext('https://www.gov.uk/government/publications/maintaining-income-tax-and-equivalent-national-insurance-contributions-thresholds-until-5-april-2031', 'gov.uk: Income Tax and National Insurance thresholds frozen until April 2031') + ext('https://www.gov.uk/redundancy-your-rights/redundancy-pay', 'gov.uk: redundancy pay') + ext('https://www.gov.uk/child-benefit-tax-charge', 'gov.uk: High Income Child Benefit Charge')
});

// ---------- Family finances and childcare ----------
const nurs = (d) => E.nurseryCost({ age: 'toddler', daysWeek: d, hoursDay: 10, dayRate: 75, weeks: 51, extrasWeek: 0, parents: [{ gross: 32000, pensionPct: 5 }, { gross: 45000, pensionPct: 5 }] });
const M = E.MATERNITY;
export const familyHub = topicHub('family', {
  title: 'Family finances UK: childcare, maternity pay and benefits', description: 'What nursery, maternity leave and raising a child cost a UK family, and the free hours, Tax-Free Childcare and Child Benefit that bring the cost down.',
  h1: 'Family finances: childcare, maternity pay and saving for children',
  photo: 'photo-nursery-play', photoAlt: 'A child playing at nursery',
  answer: `<strong>For a working couple in England, four days a week at a £75-a-day nursery costs about ${gbp(nurs(4).net / 12)} a month once free hours and Tax-Free Childcare come off, against ${gbp(75 * 4 * 51 / 12)} at full price.</strong> The other big change is maternity leave: after the first six weeks, the legal minimum is £${M.flat} a week. Both are easier to plan for if you know the figures early.`,
  groups: [['childcare', 'Babies and childcare', ['nursery', 'baby-costs']], ['family-money', 'Family money', ['junior-isa', 'budget-planner', 'bill-split', 'take-home-pay']]],
  body: (L) => `<h2>What nursery costs after the help</h2>
    <p>This is for a child aged 9 months to 2 in England, at £75 for a 10-hour day, 51 weeks a year, with both parents working and neither earning over £100,000. Meals and extras aren't included.</p>
    ${exTable('Nursery cost by days a week after free hours and Tax-Free Childcare', ['Days a week', 'Full price a month', 'You pay a month', 'Help is worth'], [2, 3, 4, 5].map((d) => [String(d), gbp(75 * d * 51 / 12), gbp(nurs(d).net / 12), gbp((75 * d * 51 - nurs(d).net) / 12)]), { width: 620 })}
    <p><a href="${L('uk/money/nursery-costs-calculator/')}">Put in your own nursery's price and your pay</a> to see what's left of each of your wages.</p>
    <h2>What help can you get?</h2>
    ${exTable('Help with childcare and children in England', ['Help', 'What it gives you', 'Who gets it'], [['30 free hours', '30 hours a week for 38 weeks a year', 'Working parents, from 9 months until school'], ['15 free hours', '15 hours a week for 38 weeks a year', 'Every 3 and 4-year-old'], ['Tax-Free Childcare', '£2 for every £8 you pay, up to £2,000 a year for each child', 'Working parents'], ['Child Benefit', `£${M.childBenefit} a week for the first child, £${M.childBenefitExtra.toFixed(2)} for each one after`, 'Most families, but it starts to be clawed back once a parent earns over £60,000']])}
    <p>The working parent schemes stop completely if either parent's income goes over £100,000, even by a pound. If you're near it, read about <a href="${L('uk/guides/100k-tax-trap/')}">the £100,000 threshold</a>, because paying more into a pension can bring you back under. Free hours work differently in Scotland, Wales and Northern Ireland.</p>
    <h2>What maternity pay comes to</h2>
    <p>Statutory Maternity Pay is 90% of your average pay for six weeks, then £${M.flat} a week for 33 weeks. This is what's left after tax and a 5% pension payment if your employer pays only the minimum.</p>
    ${exTable('Monthly take-home on Statutory Maternity Pay, 2026/27', ['Salary', 'Normal month', 'Weeks 1 to 6', 'Weeks 7 to 39'], [['£24,000', '£1,653', '£1,517', '£800'], ['£32,000', '£2,107', '£1,925', '£800'], ['£45,000', '£2,843', '£2,588', '£800']], { width: 560 })}
    <p><a href="${L('uk/money/maternity-pay-calculator/')}">Work out your own leave</a>, with any extra your employer pays, then use the <a href="${L('uk/money/budget-planner/')}">budget planner</a> to see how the months in between would look.</p>
    <h2>Saving for a child</h2>
    <p>Paying £50 a month into a Junior ISA from birth is £10,800 by 18. In cash at ${E.JUNIOR_ISA.cashRate}% it could be worth about £15,500. Invested, it could be more or less than that. You can pay in up to £9,000 a year, and the money belongs to the child, who can take it out at 18. <a href="${L('uk/money/junior-isa-calculator/')}">See what your savings could be worth</a>.</p>`,
  guides: ['what-nursery-really-costs', 'maternity-pay-explained', '100k-tax-trap', 'junior-isa-explained', 'how-to-make-a-budget'],
  faq: [['How much is nursery a month in the UK?', `It depends on the nursery, so ask for its day rate. At £75 a day, full time comes to about ${gbp(75 * 5 * 51 / 12)} a month. A working couple in England with a child aged 9 months or over would pay about ${gbp(nurs(5).net / 12)} after free hours and Tax-Free Childcare.`],
    ['Do free childcare hours cover the full cost of nursery?', "Usually not. They cover up to 30 hours a week for 38 weeks, and most full-time places are more like 50 hours a week all year. Nurseries can also charge for meals, nappies and extras."],
    ['How much is maternity pay after the first six weeks?', `By law, £${M.flat} a week in 2026/27, or 90% of your average pay if that's lower, for up to 33 weeks. It's due to go up to £201.11 in April 2027. Your employer may pay more, so check your contract.`],
    ['How much is Child Benefit?', `£${M.childBenefit} a week for your first or only child and £${M.childBenefitExtra.toFixed(2)} for each other child in 2026/27. That's about ${gbp(M.childBenefit * 52)} a year for one child. If either parent earns over £60,000, some of it has to be paid back, and all of it from £80,000.`]],
  sources: ext('https://www.gov.uk/free-childcare-if-working/check-youre-eligible', 'gov.uk: free childcare for working parents, who qualifies') + ext('https://www.gov.uk/tax-free-childcare', 'gov.uk: Tax-Free Childcare') + ext('https://www.gov.uk/help-with-childcare-costs/free-childcare-and-education-for-3-to-4-year-olds', 'gov.uk: 15 hours for 3 and 4-year-olds') + ext('https://www.gov.uk/maternity-pay-leave/pay', 'gov.uk: Statutory Maternity Pay') + ext('https://www.gov.uk/child-benefit', 'gov.uk: Child Benefit') + ext('https://www.gov.uk/junior-individual-savings-accounts', 'gov.uk: Junior ISAs')
});

// ---------- Savings, investments and pensions ----------
const grow = (y, m = 100, g = 5) => E.savingsGrowth({ monthly: m, years: y, growthPct: g, feePct: .5 }).pot;
export const savingsHub = topicHub('savings', {
  title: 'Savings and pensions UK: growth, tax and what to use first', description: 'How savings and pensions grow, how much tax you pay on interest now and from April 2027, and how ISAs, Premium Bonds and pensions compare in the UK.',
  h1: 'Savings and pensions: how much could yours grow, and what gets taxed?',
  photo: 'photo-savings-jar', photoAlt: 'A jar of savings on a table at home',
  answer: `<strong>£100 a month growing at 5% a year, after a 0.5% charge, could be worth about ${gbp(grow(10))} after 10 years and ${gbp(grow(30))} after 30.</strong> Time makes more difference than anything else. Most basic-rate taxpayers can earn £1,000 of interest a year without paying tax on it, but the tax rate on anything above that goes up to 24% in April 2027.`,
  groups: [['growth', 'Growing your savings', ['savings-growth', 'junior-isa', 'premium-bonds', 'habit-savings']], ['tax', 'Tax on savings and pensions', ['savings-tax', 'state-pension-tax']]],
  body: (L) => `<h2>What saving regularly could be worth</h2>
    <p>This is growth of 5% a year before a 0.5% charge, with no tax and not adjusted for rising prices. Investments can fall as well as rise, so treat it as a guide.</p>
    ${exTable('What regular saving could grow to', ['Saved a month', '10 years', '20 years', '30 years', '40 years'], [50, 100, 200, 300].map((m) => [gbp(m), ...[10, 20, 30, 40].map((y) => gbp(grow(y, m)))]))}
    <p>In a pension you'd also get tax relief, so £100 going in costs a basic-rate taxpayer £80, and an employer may add more. <a href="${L('uk/money/savings-and-pension-growth-calculator/')}">Try it with your own figures</a>.</p>
    <h2>How the main choices compare</h2>
    ${exTable('How UK savings and pension accounts compare', ['Where', 'Most you can pay in a year', 'Tax', 'Getting the money out'], [['Savings account', 'No limit', 'Interest is taxed above your allowance', 'Any time, unless it is fixed'], ['Cash or investment ISA', '£20,000 across all your ISAs', 'None on interest or growth', 'Any time, though a fixed ISA may charge you'], ['Premium Bonds', '£50,000 in total', 'None on prizes', 'Any time'], ['Junior ISA', '£9,000 for each child', 'None on interest or growth', 'The child can, from 18'], ['Pension', 'Usually up to £60,000', 'Relief going in, taxed coming out', 'From 55, rising to 57 in April 2028']])}
    <h2>How much interest can you earn before tax?</h2>
    ${exTable('Tax-free savings interest and rates by tax band', ['Your tax band', 'Interest tax-free', 'Rate now', 'Rate from April 2027'], [['Basic rate', '£1,000', '20%', '24%'], ['Higher rate', '£500', '40%', '44%'], ['Additional rate', '£0', '45%', '49%']], { width: 600 })}
    <p>If your other income is low, up to £5,000 more of interest can be tax-free. At 4.5%, a basic-rate taxpayer reaches the £1,000 limit with about ${gbp(Math.round(1000 / .045 / 100) * 100)} in savings. <a href="${L('uk/money/savings-tax-calculator/')}">See what you'd pay</a>.</p>
    <h2>Will your State Pension be taxed?</h2>
    <p>The full new State Pension goes up to ${gbp2(E.PENSION_TAX.fullNewSP)} a year in April 2027, just above the £12,570 you can earn tax-free. If it's all you have, a new allowance cancels the tax. If you have other income too, you may owe some. <a href="${L('uk/money/state-pension-tax-calculator/')}">Check yours</a>.</p>`,
  guides: ['compound-interest-start-early', 'savings-tax-2027', 'claim-higher-rate-pension-tax-relief', 'state-pension-tax-2027', 'are-premium-bonds-worth-it', 'junior-isa-explained'],
  faq: [['How much will £100 a month be worth in 20 years?', `About ${gbp(grow(20))} if it grows by 5% a year with a 0.5% charge. You'd have paid in £24,000 of that. At 2% growth it would be nearer ${gbp(grow(20, 100, 2))}.`],
    ['How much can I have in savings before I pay tax?', `It's the interest that's taxed, not the savings. At 4.5%, a basic-rate taxpayer with one account would go over the £1,000 allowance at about ${gbp(Math.round(1000 / .045 / 100) * 100)}, and a higher-rate taxpayer at half that. Money in an ISA doesn't count.`],
    ['Should I save into a pension or an ISA?', "A pension usually grows faster for the same cost to you, because of tax relief and any money from your employer, but you can't touch it until your mid-fifties. An ISA is there when you need it. It often makes sense to have some easy-access savings first, then take all the pension money your employer offers."],
    ['Are Premium Bonds better than a savings account?', (L) => `For most people a good savings account pays more. In our example, £10,000 typically wins about £350 in a year against £400 of interest at 4%. Premium Bonds look better if you'd pay a lot of tax on the interest. <a href="${L('uk/money/premium-bonds-calculator/')}">Compare them for your amount</a>.`]],
  sources: ext('https://www.gov.uk/apply-tax-free-interest-on-savings', 'gov.uk: tax on savings interest and the Personal Savings Allowance') + ext('https://www.gov.uk/government/publications/income-tax-changes-to-tax-rates-for-property-and-savings-income/income-tax-changes-to-tax-rates-for-property-and-savings-income', 'gov.uk: tax rates for savings income from April 2027') + ext('https://www.gov.uk/individual-savings-accounts', 'gov.uk: Individual Savings Accounts (ISAs)') + ext('https://www.gov.uk/tax-on-your-private-pension/pension-tax-relief', 'gov.uk: pension tax relief') + ext('https://www.gov.uk/tax-on-your-private-pension/annual-allowance', 'gov.uk: the pension annual allowance') + ext('https://www.gov.uk/government/publications/increasing-normal-minimum-pension-age', 'gov.uk: minimum pension age rising to 57 in April 2028') + ext('https://www.moneyhelper.org.uk/en/pensions-and-retirement', 'MoneyHelper: free, impartial pensions guidance')
});

// ---------- Buying, owning and moving home ----------
const pt = (n, p, f) => gbp(E.propertyTax({ nation: n, price: p, firstTime: f }).tax);
export const homeHub = topicHub('home', {
  title: 'Buying and moving home UK: costs, Stamp Duty and mortgages', description: 'What it costs to buy and move home in the UK: Stamp Duty in each nation, fees, monthly mortgage payments by rate, and what overpaying could save you.',
  h1: 'Buying, owning and moving home: what it really costs',
  photo: 'photo-moving-house', photoAlt: 'A couple carrying boxes into a new home',
  answer: `<strong>Selling a £250,000 home in England and buying one for £300,000 costs about £13,800 on top of your deposit, and Stamp Duty is ${pt('eng', 300000)} of that.</strong> A first-time buyer at the same price pays no Stamp Duty. After that, the mortgage is what matters: each extra 1% on a £200,000 loan over 25 years adds about ${gbp(E.mortgagePayment(200000, 5.5, 25) - E.mortgagePayment(200000, 4.5, 25))} a month.`,
  groups: [['moving', 'Moving', ['moving-house', 'bill-split', 'council-tax-band']], ['mortgage', 'Your mortgage', ['mortgage-rate-rise', 'mortgage-overpay']], ['running', 'Running a home', ['energy-bill-increase', 'new-boiler', 'heat-pump-worth-it', 'solar-panels-worth-it']]],
  body: (L) => `<h2>Stamp Duty and its equivalents</h2>
    <p>This is the tax on a home you'll live in, when it'll be the only one you own.</p>
    ${exTable('Property tax by price in each UK nation', ['Price', 'England and NI', 'First home, England and NI', 'Scotland', 'Wales'], [200000, 300000, 400000, 500000].map((p) => [gbp(p), pt('eng', p), pt('eng', p, true), pt('sco', p), pt('wal', p)]))}
    <p>You'd pay more on a second home. <a href="${L('uk/money/cost-of-moving-house/')}">Work out the whole cost of your move</a>, including solicitors, surveys, estate agents and removals.</p>
    <h2>Monthly mortgage payments by rate</h2>
    <p>These are repayment mortgages over 25 years.</p>
    ${exTable('Monthly mortgage payment by loan and interest rate over 25 years', ['Loan', '4%', '4.5%', '5%', '6%'], [100000, 150000, 200000, 250000, 300000].map((l) => [gbp(l), ...[4, 4.5, 5, 6].map((r) => gbp(E.mortgagePayment(l, r, 25)))]))}
    <p>If your fixed deal is coming to an end, you can usually line up a new rate months ahead. <a href="${L('uk/money/mortgage-rate-rise-calculator/')}">See what your payment could become</a>.</p>
    <h2>Does overpaying help?</h2>
    <p>On £200,000 at 4.5% with 25 years left, an extra £100 a month clears it three and a half years early and saves about ${gbp(E.mortgage({ loan: 200000, ratePct: 4.5, years: 25, monthlyOver: 100 }).interestSaved)} in interest. Most fixed deals let you overpay by up to 10% of what you owe each year without a charge, but check yours. <a href="${L('uk/money/mortgage-overpayment-calculator/')}">Try your own figures</a>.</p>
    <h2>The bills that come with the house</h2>
    <p>Before you commit, look up the Council Tax band and the energy certificate. A typical home's energy is about ${BILL.jan} a year at January 2027 prices, and a large one's is about ${gbp(bill(2))}. If the band looks wrong next to the neighbours', <a href="${L('uk/money/council-tax-band-checker/')}">check it here</a>. Moving in with someone? <a href="${L('uk/money/moving-in-together-bill-split/')}">Work out a fair way to split the bills</a>.</p>`,
  guides: ['fixed-mortgage-ending', 'wrong-council-tax-band', 'january-2027-energy-price-cap', 'how-to-make-a-budget'],
  faq: [['How much does it cost to move house in the UK?', 'In our example, selling at £250,000 and buying at £300,000 in England comes to about £13,800, including £5,000 of Stamp Duty. A first-time buyer has far less to pay, because there\'s nothing to sell and no Stamp Duty up to £300,000.'],
    ['How much is Stamp Duty on a £300,000 house?', `${pt('eng', 300000)} in England or Northern Ireland if you've owned a home before, and nothing if it's your first. In Scotland, LBTT on the same price is ${pt('sco', 300000)}, and in Wales, LTT is ${pt('wal', 300000)}.`],
    ['How much is a £200,000 mortgage a month?', `Over 25 years, ${gbp(E.mortgagePayment(200000, 4.5, 25))} a month at 4.5% and ${gbp(E.mortgagePayment(200000, 5.5, 25))} at 5.5%. Spreading it over 30 years would cut the 4.5% payment to ${gbp(E.mortgagePayment(200000, 4.5, 30))}, but you'd pay more interest in total.`],
    ['Is it better to overpay my mortgage or save?', "If your savings earn less after tax than your mortgage rate, overpaying usually wins. Keep enough in easy-access savings for emergencies first, because you can't easily get overpayments back."]],
  sources: ext('https://www.gov.uk/stamp-duty-land-tax/residential-property-rates', 'gov.uk: Stamp Duty Land Tax residential rates') + ext('https://revenue.scot/taxes/land-buildings-transaction-tax/residential-property', 'Revenue Scotland: LBTT residential rates') + ext('https://www.gov.wales/land-transaction-tax-rates-and-bands', 'Welsh Government: Land Transaction Tax rates and bands') + ext('https://www.which.co.uk/money/mortgages-and-property/home-movers/cost-of-moving-house', 'Which?: the cost of moving house') + ext('https://www.moneyhelper.org.uk/en/homes/buying-a-home/should-you-pay-off-your-mortgage-early', 'MoneyHelper: should you pay off your mortgage early?')
});

// ---------- Car ----------
const cpm = (mi, o = {}) => E.carCostPerMile({ miles: mi, mpg: 35, pencePerLitre: 165, insurance: 600, tax: 200, servicing: 300, repairs: 250, other: 100, price: 20000, valueLater: 11000, years: 4, ...o });
const parts = cpm(8000);
export const carHub = topicHub('car', {
  title: 'Car and travel cost calculators UK | How Much Actually?', description: '',
  h1: 'Car and travel: what does it really cost to run?',
  photo: 'photo-petrol-pump', photoAlt: 'Filling a car with petrol',
  answer: `<strong>A petrol car bought for £20,000 and driven 8,000 miles a year costs about ${Math.round(parts.perMile * 100)}p a mile, or ${gbp(parts.total)} a year.</strong> Only ${Math.round(parts.running * 100)}p of that is fuel. The biggest cost is usually one you never get a bill for: the value the car loses while you own it.`,
  groups: [['running', 'Running a car', ['car-cost-per-mile', 'ev-vs-petrol']], ['work', 'Company cars and allowances', ['company-car']], ['buying', 'Buying one, or going by train', ['lease-pcp-buy', 'commute']]],
  body: (L) => `<h2>Where the money goes</h2>
    <p>This is that same car: 35 miles to the gallon, petrol at 165p a litre, and worth £11,000 after four years. <a href="${L('uk/car/car-cost-per-mile/')}">Put in your own car</a>.</p>
    ${exTable('Yearly cost of running a petrol car', ['Cost', 'A year', 'Per mile'], [...parts.parts.filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).map(([n, v]) => [n, gbp(v), (v / 80).toFixed(1) + 'p']), ['Total', gbp(parts.total), (parts.total / 80).toFixed(1) + 'p']], { total: 'Total', width: 520 })}
    <h2>Is an electric car cheaper to run?</h2>
    <p>For fuel, yes, if you can charge at home. This compares the energy for each mile, with the electric car doing 3.5 miles per kWh.</p>
    ${exTable('Fuel cost per mile, electric and petrol', ['Fuelled by', 'Per mile', '8,000 miles'], [['Petrol, 35 mpg at 165p', 165 * 4.54609 / 35], ['Home charging, ' + EL + 'p a kWh', EL * 1.1 / 3.5], ['Street or car park, 54p', 54 / 3.5], ['Rapid charger, 82p', 82 / 3.5]].map(([n, x]) => [n, Math.round(x) + 'p', gbp(x * 80)]), { width: 520 })}
    <p>Home charging includes about 10% lost on the way into the battery. <a href="${L('uk/car/electric-vs-petrol-car-running-costs/')}">Compare them for the miles you drive</a>.</p>
    <h2>Lease, PCP or buy?</h2>
    <p>There isn't one right answer, because it depends on the quotes you're given and what the car's worth at the end. A lease fixes the cost and you never own the car. PCP has lower monthly payments than hire purchase, with a big final payment if you want to keep it. Hire purchase and cash leave you owning the car. <a href="${L('uk/car/lease-pcp-or-buy/')}">See the same £30,000 car worked through all four ways</a>, then try your own quotes.</p>
    <h2>Company car or car allowance?</h2>
    <p>If your employer offers both, compare what each one costs you after tax. ${dated('In 2026/27 an electric company car is taxed on 4% of its list price, so a £40,000 one costs a 40% taxpayer £640 a year.', 'In 2027/28 an electric company car is taxed on 5% of its list price, so a £40,000 one costs a 40% taxpayer £800 a year.')} A high-emission petrol car is taxed on up to 37%, which would be £5,920. An allowance of £500 a month is worth about £290 to the same person, and you pay for the car out of that. <a href="${L('uk/car/company-car-or-allowance/')}">Compare the two with your own miles</a>.</p>
    <h2>Driving or the train?</h2>
    <p>For a commute, compare the train with what the extra miles cost you, which is mostly fuel if you'd own the car anyway. Twenty miles each way is about ${gbp2(40 * parts.running)} a day in petrol for this car, before parking. <a href="${L('uk/car/train-commute-cost-calculator/')}">Find the cheapest train ticket for the days you go in</a>, or <a href="${L('uk/money/is-a-new-job-worth-it/')}">see whether a job with a longer commute is worth it</a>.</p>`,
  guides: ['electric-car-salary-sacrifice', 'claim-tax-back-on-work-mileage', 'is-an-electric-car-cheaper-to-run', 'lease-pcp-or-buy-car-finance-explained', 'season-ticket-or-flexi-season', 'is-a-new-job-worth-it'],
  faq: [['How much does it cost to run a car per mile in the UK?', `In our example, about ${Math.round(parts.perMile * 100)}p a mile at 8,000 miles a year, counting fuel, insurance, tax, servicing and lost value. Fuel alone is about ${Math.round(parts.running * 100)}p. The more you drive, the lower the cost of each mile.`],
    ['How much does petrol cost per mile?', `At 165p a litre, about ${Math.round(165 * 4.54609 / 30)}p a mile at 30 miles to the gallon, ${Math.round(165 * 4.54609 / 40)}p at 40 and ${Math.round(165 * 4.54609 / 50)}p at 50.`],
    ['Is PCP or leasing better?', "Leasing suits you if you know you'll hand the car back. PCP suits you if you might want to keep it, or if it could be worth more than the final payment. Compare the total you'd pay over the same months, not just the monthly figure."],
    ['Should I take a company car or the cash?', "An electric company car often costs less, because so little of its price is taxed. The cash can win if the company car has high emissions, if you'd run a cheaper car, or if you do a lot of business miles at 55p a mile."],
    ['Do electric cars pay car tax?', 'Yes. Electric cars pay the standard rate, which is £200 a year in 2026/27, the same as most petrol cars.']],
  sources: ext('https://www.zapmap.com/charging-price-index/', 'Zapmap: average public charging prices, October 2026') + OFGEM + ext('https://www.gov.uk/dvla/electricvehicletax', 'gov.uk: car tax for electric cars, standard rate £200') + ext('https://www.moneyhelper.org.uk/en/everyday-money/buying-and-running-a-car/financing-buying-car-personal-contract-purchase-pcp', 'MoneyHelper: personal contract purchase (PCP)')
});
export const TOPIC_PAGES = { [TOPICS.pay.path]: payHub, [TOPICS.family.path]: familyHub, [TOPICS.savings.path]: savingsHub, [TOPICS.home.path]: homeHub };
