import { page, finder, impactBadge, CHECKED } from '../lib/layout.mjs';
import { CALCS, CLUSTERS } from '../data/calculators.mjs';

export const hub = page({
  path: 'uk/home-energy/', active: 'hub',
  listItems: CALCS.filter((c) => c.area === 'home-energy' && !c.path.includes('#')).map((c) => [c.q, c.path]),
  title: 'Home and energy calculators UK | How Much Actually?',
  description: 'Free UK calculators for heating, laundry, cooking and energy bills. See what things actually cost to run at current and January 2027 rates.',
  crumbs: [['Home', 'uk/'], ['Home & energy', 'uk/home-energy/']],
  body: (L) => `<div class="wrap">
  <div class="hub-hero">
    <div><h1 class="calc-h1">Home &amp; energy calculators</h1>
      <p class="hero-lede" style="margin:12px 0 0">What things really cost to run in a UK home, at today's prices and January's. We start you off with typical figures, and you can change every one of them.</p>
      <div class="page-meta"><span>Rates checked ${CHECKED}</span><span>${CALCS.filter((c) => c.area === 'home-energy').length} calculators</span><span>Answer three questions to see your top picks</span></div></div>
    <img src="${L('assets/img/photo-smart-meter-720.webp')}" alt="Kitchen with a smart energy display on the worktop" width="720" height="405" class="hub-photo">
  </div>
  ${finder({ heading: 'Not sure where to start?' })}
  <div class="hub-list">
  ${CLUSTERS.filter(([k]) => CALCS.some((c) => c.cluster === k && c.area === 'home-energy')).map(([k, t]) => `<section class="hub-group" id="${k}" aria-labelledby="g-${k}"><h2 id="g-${k}">${t}</h2>
    <ul>${CALCS.filter((c) => c.cluster === k).map((c) => `<li data-calc-row="${c.path}"><a href="${L(c.path)}">${impactBadge(c)}<strong>${c.q}</strong><span>${c.short}</span></a></li>`).join('')}</ul></section>`).join('')}
  </div>
</div>`
});

export const method = page({
  path: 'uk/how-we-calculate/', active: 'method',
  title: "How we work things out | How Much Actually?",
  description: 'The formulas, data sources and assumptions behind every How Much Actually? calculator.',
  crumbs: [['Home', 'uk/'], ['How we work things out', 'uk/how-we-calculate/']],
  body: () => `<div class="wrap prose" style="padding-bottom:40px">
  <h1 class="calc-h1">How we work things out</h1>
  <p class="hero-lede">We'd like you to be able to check our working, so here it is: the sums, where our figures come from, and the guesses we've had to make. Wherever we've guessed, we say so on the page, and you can change it.</p>
  <h2>The basic sum</h2>
  <p>Almost everything comes back to one calculation. Take the watts, divide by 1,000 to get kilowatts, and multiply by the hours it's on. That gives you the kWh it uses. Then multiply by the price you pay for each kWh. A 2,000W heater on for four hours uses 8 kWh, so at 26.32p a kWh that's about £2.11.</p>
  <h2>The prices we use</h2>
  <p>Unless you tell us otherwise, we use Ofgem's price cap for Direct Debit customers, averaged across England, Scotland and Wales. You can choose your own area in each calculator, or put in the price from your bill, which will always be more accurate.</p>
  <table class="period-table num" style="max-width:560px"><thead><tr><th>Rate</th><th>To 31 Dec 2026</th><th>From 1 Jan 2027</th></tr></thead><tbody>
    <tr><td>Electricity unit</td><td>26.32p/kWh</td><td>32.69p/kWh</td></tr><tr><td>Electricity standing</td><td>54.83p/day</td><td>54.77p/day</td></tr>
    <tr><td>Gas unit</td><td>7.97p/kWh</td><td>10.96p/kWh</td></tr><tr><td>Gas standing</td><td>29.68p/day</td><td>29.65p/day</td></tr></tbody></table>
  <p>When we talk about a typical home, we mean Ofgem's figure of 2,500 kWh of electricity and 9,500 kWh of gas a year.</p>
  <p>If you tell us your type of home, bedrooms and how many people live there in My home, we estimate your use from Ofgem's low, medium and high figures instead. Ofgem says a low user is roughly a flat or one-bed home with one or two people (1,600 kWh of electricity, 6,000 of gas), medium is a two or three-bed home with two or three people (2,500 and 9,500), and high is four bedrooms or more with four or five people (3,800 and 14,000). We place your home between those points. Bedrooms and the type of home mostly decide the gas, because that's about heating the building. The number of people mostly decides the electricity. It's still a guess: insulation and habits move the real figure a lot, which is why a figure from your bill always comes first.</p>
  <h2>The guesses we've had to make</h2>
  <ul class="assume-list">
    <li>Ovens, air fryers and heaters with a thermostat switch on and off to hold their temperature, so they don't use full power the whole time. We assume they're on about 60% of the time once they're hot. Real figures vary.</li>
    <li>We assume a gas boiler turns 85% of its gas into heat. That's typical for a boiler in a real home, and older ones manage less.</li>
    <li>We assume a heat pump gives you 2.8 units of heat for every unit of electricity. That's the UK average, and well-fitted ones do better.</li>
    <li>Our tumble dryer figures are manufacturer examples for a 9kg machine. The energy label on yours will be more accurate.</li>
  </ul>
  <h2>Money, pay and contracts</h2>
  <p>Our pay rise calculator uses the 2026 to 2027 Income Tax, National Insurance and student loan figures published on gov.uk, including Scotland's own tax bands. We check them every April, when they change.</p>
  <p>For TV, broadband, phones and subscriptions, we don't keep anyone's prices. They change too often for us to keep them right, so these calculators use the figures from your own bill or quote. Contracts taken out since 17 January 2025 have to show any price rises in pounds and pence, which makes this easier.</p>
  <h2>Cars</h2>
  <p>For electric against petrol, we start with the UK average petrol price from the AA and average public charging prices from Zapmap, and we check them every month. Home charging uses the price cap for your area, or the price from your bill.</p>
  <h2>Rounding</h2>
  <p>We do the sums with every decimal place and only round what you see, to the nearest penny. Because totals are rounded separately, the rows might occasionally add up to a penny more or less than the total.</p>
  <h2 id="sources">Where our figures come from</h2>
  <ul>
    <li><a href="https://www.ofgem.gov.uk/your-energy-supply/your-energy-bill/energy-price-cap-unit-rates-and-standing-charges" rel="noopener">Ofgem: price cap unit rates and standing charges</a></li>
    <li><a href="https://www.ofgem.gov.uk/sites/default/files/2026-05/Review%20of%20typical%20domestic%20consumption%20values%20decision.pdf" rel="noopener">Ofgem: typical domestic consumption values, decision (May 2026)</a></li>
    <li><a href="https://www.gov.uk/find-energy-certificate" rel="noopener">GOV.UK: find an energy certificate (EPC)</a></li>
    <li><a href="https://www.ofgem.gov.uk/news/changes-energy-price-cap-between-1-january-and-31-march-2027" rel="noopener">Ofgem: changes to the cap, 1 January to 31 March 2027</a></li>
    <li><a href="https://octopus.energy/heat-pump-hub/" rel="noopener">Octopus Energy: typical gas boiler efficiency</a></li>
    <li><a href="https://ovoenergy.com/guides/energy-guides/air-source-heat-pump-efficiency" rel="noopener">OVO: UK average heat pump SCOP</a></li>
    <li><a href="https://www.currys.co.uk/techtalk/kitchen-and-home/appliances-advice/run-tumble-dryer-cost.html" rel="noopener">Currys: tumble dryer energy per load</a></li>
    <li><a href="https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027" rel="noopener">gov.uk: rates and thresholds for employers, 2026 to 2027</a></li>
    <li><a href="https://www.gov.uk/scottish-rate-income-tax" rel="noopener">gov.uk: Income Tax in Scotland</a></li>
    <li><a href="https://www.ofcom.org.uk/phones-and-broadband/saving-money/telecoms-price-rises-what-are-your-rights" rel="noopener">Ofcom: telecoms price rises, what are your rights?</a></li>
    <li><a href="https://www.zapmap.com/charging-price-index/" rel="noopener">Zapmap: public charging price index</a></li>
  </ul>
  <h2>Whose side we're on</h2>
  <p>We don't sell energy, and we don't earn anything if you switch. If that ever changes, we'll tell you on the page.</p>
</div>`
});
