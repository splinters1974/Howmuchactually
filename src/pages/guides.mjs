import { page, relatedCard, CHECKED, SITE, ogSlug } from '../lib/layout.mjs';

const REVIEWED = '5 December 2026';
const article = (path, headline, description) => ({ '@type': 'Article', '@id': SITE + path + '#article', headline, description, datePublished: '2026-12-05', dateModified: '%%UPDATED%%', inLanguage: 'en-GB', mainEntityOfPage: { '@id': SITE + path + '#page' }, image: SITE + 'assets/og/' + ogSlug(path) + '.png', author: { '@id': SITE + '#org' }, publisher: { '@id': SITE + '#org' } });

function guide({ festive = false, path, crumb, title, description, h1, standfirst, photo, photoAlt, body, related, sources }) {
  return page({
    path, title, description, active: 'guides', festive,
    crumbs: [['Home', 'uk/'], ['Guides', 'uk/guides/'], [crumb, path]],
    jsonld: article(path, h1, description), ogType: 'article', ogHeadline: h1, ogKicker: 'Guide',
    body: (L) => `<article class="wrap prose guide" style="padding-bottom:40px">
      <h1 class="calc-h1">${h1}</h1>
      <p class="hero-lede">${standfirst}</p>
      <div class="page-meta"><span>Reviewed ${REVIEWED}</span><span>Rates checked ${CHECKED}</span></div>
      ${photo ? `<img class="guide-photo" src="${L('assets/img/' + photo + '.webp')}" alt="${photoAlt}" width="1200" height="675">` : ''}
      ${body(L)}
      <h2>Sources</h2><ul>${sources}</ul>
      <h2>Work it out for your home</h2>
      <div class="grid grid-2" style="margin-top:8px">${related.map((id) => relatedCard(L, id)).join('')}</div>
    </article>`
  });
}
const ext = (href, text) => `<li><a href="${href}" rel="noopener">${text}</a></li>`;

export const janGuide = guide({
  path: 'uk/guides/january-2027-energy-price-cap/', crumb: 'January 2027 price cap',
  title: "January 2027's energy price rise, explained | How Much, Actually?",
  description: 'What the 26% price cap rise on 1 January 2027 means, who it affects, and what you can still control, with calculators to check your own bill.',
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
  title: 'What does Christmas dinner cost to cook? UK energy guide 2026 | How Much, Actually?',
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

export const guidesIndex = page({
  path: 'uk/guides/', title: 'Guides | How Much, Actually?', description: 'Plain-English guides to everyday UK costs, each linked to a calculator.', active: 'guides',
  crumbs: [['Home', 'uk/'], ['Guides', 'uk/guides/']],
  body: (L) => `<div class="wrap" style="padding-bottom:40px"><h1 class="calc-h1">Guides</h1><p class="hero-lede">Short, plain-English guides to the costs people are asking about right now. Each one links to a calculator, so you can check your own numbers.</p>
    <div class="grid grid-2" style="margin-top:24px">
      <a class="card guide-card" href="${L('uk/guides/january-2027-energy-price-cap/')}"><img src="${L('assets/img/photo-smart-meter-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag red">Bills</span><h3>January's energy price rise, explained</h3><p>What's changing, who it affects, and the things you can still do about it.</p><div class="guide-meta">5 min read · Reviewed ${REVIEWED}</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/cost-of-cooking-christmas-dinner/')}"><img src="${L('assets/img/photo-kitchen-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag orange">December</span><h3>What does Christmas dinner cost to cook?</h3><p>We worked it out for a family of six, on an electric cooker and a gas one, plus the lights.</p><div class="guide-meta">4 min read · Reviewed ${REVIEWED}</div></div></a>
    </div></div>`
});
