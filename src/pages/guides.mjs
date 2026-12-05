import { page, relatedCard, CHECKED } from '../lib/layout.mjs';

const REVIEWED = '5 December 2026';
const article = (path, headline, description) => ({ '@context': 'https://schema.org', '@type': 'Article', headline, description, datePublished: '2026-12-05', dateModified: '2026-12-05', mainEntityOfPage: 'https://howmuchactually.com/' + path, author: { '@type': 'Organization', name: 'How Much, Actually?' } });

function guide({ festive = false, path, crumb, title, description, h1, standfirst, photo, photoAlt, body, related, sources }) {
  return page({
    path, title, description, active: 'guides', festive,
    crumbs: [['Home', 'uk/'], ['Guides', 'uk/guides/'], [crumb, path]],
    jsonld: article(path, h1, description),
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
  title: 'The January 2027 energy price cap rise, in plain English | How Much, Actually?',
  description: 'What the 26% price cap rise on 1 January 2027 means, who it affects, and what you can still control, with calculators to check your own bill.',
  h1: 'The January 2027 price cap rise, in plain English',
  standfirst: 'From 1 January, energy prices for most homes go up by about a quarter. Here is what changes, who it affects, and what you can do about it.',
  photo: 'photo-smart-meter-1200', photoAlt: 'Smart energy display on a kitchen worktop',
  body: (L) => `
  <h2>What's changing</h2>
  <p>Ofgem, the energy regulator, sets a cap on what suppliers can charge per unit of energy and per day on standard variable tariffs. From 1 January to 31 March 2027 the cap rises by 26% for a typical home that uses gas and electricity and pays by Direct Debit.</p>
  <table class="period-table num" style="max-width:620px"><caption class="sr-only">GB average price cap rates, Direct Debit</caption>
    <thead><tr><th scope="col">GB average, Direct Debit</th><th scope="col">Oct–Dec 2026</th><th scope="col">Jan–Mar 2027</th></tr></thead>
    <tbody><tr><td>Electricity, per kWh</td><td>26.32p</td><td>32.69p</td></tr><tr><td>Electricity, per day</td><td>54.83p</td><td>54.77p</td></tr>
    <tr><td>Gas, per kWh</td><td>7.97p</td><td>10.96p</td></tr><tr><td>Gas, per day</td><td>29.68p</td><td>29.65p</td></tr>
    <tr><td>Typical yearly bill</td><td>£1,723</td><td>£2,166</td></tr></tbody></table>
  <p>The whole rise is in the unit rates. Standing charges barely move, so the more you use, the more the rise costs you.</p>
  <h2>The cap is a limit on rates, not on your bill</h2>
  <p>The £2,166 figure is what a typical home would pay over a year at January's rates: 2,500 kWh of electricity and 9,500 kWh of gas. Use more and you pay more. Rates also differ by region and by how you pay. Prepayment unit rates are a little lower than Direct Debit, and paying on receipt of a bill costs more.</p>
  <h2>Who it affects</h2>
  <ul>
    <li><strong>Standard variable (default) tariffs:</strong> your rates change on 1 January.</li>
    <li><strong>Fixed tariffs:</strong> your rates don't change until your deal ends.</li>
    <li><strong>Northern Ireland:</strong> the cap doesn't apply. Check with your supplier.</li>
  </ul>
  <h2>VAT</h2>
  <p>Gas carries 5% VAT, which is included in the rates above. Electricity on the cap has no VAT from 1 October 2026 to 30 June 2027.</p>
  <h2>What you can still control</h2>
  <ul>
    <li><strong>Check your own figure.</strong> Put your yearly use, region and payment method into the <a href="${L('uk/home-energy/energy-bill-increase/')}">bill increase calculator</a>.</li>
    <li><strong>Think about fixing.</strong> A fixed deal locks your rates. It only pays if the cap ends up higher than the fix. The <a href="${L('uk/home-energy/fixed-vs-variable-energy/')}">fixed vs variable calculator</a> shows the break-even.</li>
    <li><strong>Find your biggest costs.</strong> Heating, drying clothes and hot water usually dwarf everything else. <a href="${L('uk/home-energy/home-running-costs/')}">See where your money goes</a>.</li>
    <li><strong>If you're struggling to pay,</strong> contact your supplier early and ask about payment plans and support. Citizens Advice can help too.</li>
  </ul>
  <h2>What happens next</h2>
  <p>Ofgem will announce the cap for 1 April to 30 June 2027 by 23 February 2027. We'll update our calculators when it does.</p>`,
  sources: ext('https://www.ofgem.gov.uk/news/changes-energy-price-cap-between-1-january-and-31-march-2027', 'Ofgem: changes to the price cap, 1 January to 31 March 2027') + ext('https://www.ofgem.gov.uk/your-energy-supply/your-energy-bill/energy-price-cap-unit-rates-and-standing-charges', 'Ofgem: price cap unit rates and standing charges') + ext('https://www.ofgem.gov.uk/energy-regulation/domestic-and-non-domestic/energy-pricing-rules/energy-price-cap', 'Ofgem: energy price cap dates'),
  related: ['energy-bill-increase', 'fixed-vs-variable-tariff']
});

export const xmasGuide = guide({
  festive: true,
  path: 'uk/guides/cost-of-cooking-christmas-dinner/', crumb: 'Cost of cooking Christmas dinner',
  title: 'What does Christmas dinner cost to cook? UK energy guide 2026 | How Much, Actually?',
  description: 'The energy cost of cooking Christmas dinner on an electric or gas cooker, worked through for six people, plus what your Christmas lights cost.',
  h1: 'What does Christmas dinner cost to cook?',
  standfirst: 'Less than you might think. A full roast for six costs about £2.28 to cook on an electric cooker, and about 82p on gas, at the rates that apply on Christmas Day.',
  photo: 'photo-kitchen-1200', photoAlt: 'Sunny kitchen with an oven and a red kettle',
  body: (L) => `
  <h2>Our worked example</h2>
  <p>A roast for six: the oven on for four hours (turkey, then roast potatoes and veg), three hob rings for 40 minutes each, and the microwave for ten minutes of pudding, gravy and reheating. Christmas Day falls in the October to December price cap, so we use those GB average rates: 26.32p per kWh for electricity and 7.97p for gas.</p>
  <table class="period-table num" style="max-width:560px"><thead><tr><th scope="col">Appliance</th><th scope="col">Electric</th><th scope="col">Gas</th></tr></thead>
    <tbody><tr><td>Oven, 4 hours</td><td>£1.58</td><td>50p</td></tr><tr><td>Hob, 3 rings for 40 minutes</td><td>66p</td><td>28p</td></tr><tr><td>Microwave, 10 minutes</td><td>4p</td><td>4p</td></tr>
    <tr><td><strong>Total</strong></td><td><strong>£2.28</strong></td><td><strong>82p</strong></td></tr><tr><td>Per person (six)</td><td>38p</td><td>14p</td></tr></tbody></table>
  <p class="hint">Estimates. We assume the oven runs flat out for a 15-minute preheat, then at 60% of its power as the thermostat cycles, and hob rings at 70%. A 2.4kW electric oven, 1.8kW electric rings and 2.5kW gas burners. Your cooker may differ.</p>
  <h2>Why gas is cheaper here</h2>
  <p>Gas costs about a third as much per kWh as electricity. Gas cookers waste more heat up the side of the pan, but not enough to close that gap.</p>
  <h2>Ways to trim it</h2>
  <ul>
    <li><strong>Fill the oven.</strong> Potatoes, stuffing and veg in alongside the meat cost almost nothing extra.</li>
    <li><strong>Lids on.</strong> Simmering with a lid on needs a lower setting.</li>
    <li><strong>Boil the kettle first.</strong> Pour boiling water into the pan rather than heating cold water on an electric ring.</li>
    <li><strong>Reheat leftovers in the microwave</strong> rather than turning the oven back on on Boxing Day.</li>
  </ul>
  <p>Honestly, though, the energy is a tiny part of the cost of Christmas dinner. The turkey costs far more than cooking it.</p>
  <h2>And the lights?</h2>
  <p>Modern LED lights use about 5 to 10 watts per 100 bulbs. A 10W set on for six hours a day costs under 2p a day, or about 61p from 1 December to Twelfth Night, including January's higher rate. Older filament lights use several times more.</p>`,
  sources: ext('https://www.ofgem.gov.uk/your-energy-supply/your-energy-bill/energy-price-cap-unit-rates-and-standing-charges', 'Ofgem: price cap unit rates, 1 October to 31 December 2026') + ext('https://www.edfenergy.com/energywise/how-much-electricity-do-christmas-lights-use', 'EDF: how much electricity Christmas lights use'),
  related: ['christmas-dinner', 'christmas-lights']
});

export const guidesIndex = page({
  path: 'uk/guides/', title: 'Guides | How Much, Actually?', description: 'Plain-English guides to everyday UK costs, each linked to a calculator.', active: 'guides',
  crumbs: [['Home', 'uk/'], ['Guides', 'uk/guides/']],
  body: (L) => `<div class="wrap" style="padding-bottom:40px"><h1 class="calc-h1">Guides</h1><p class="hero-lede">Five minutes, then you'll know. Each guide links to a calculator so you can check your own numbers.</p>
    <div class="grid grid-2" style="margin-top:24px">
      <a class="card guide-card" href="${L('uk/guides/january-2027-energy-price-cap/')}"><img src="${L('assets/img/photo-smart-meter-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag red">Bills</span><h3>The January 2027 price cap rise, in plain English</h3><p>What's changing, who it affects and what you can still control.</p><div class="guide-meta">5 min read · Reviewed ${REVIEWED}</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/cost-of-cooking-christmas-dinner/')}"><img src="${L('assets/img/photo-kitchen-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag orange">December</span><h3>What does Christmas dinner cost to cook?</h3><p>Electric and gas cookers worked through for six, plus the lights.</p><div class="guide-meta">4 min read · Reviewed ${REVIEWED}</div></div></a>
    </div></div>`
});
