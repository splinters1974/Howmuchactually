import { page, finder, impactBadge, CHECKED } from '../lib/layout.mjs';
import { CALCS, CLUSTERS } from '../data/calculators.mjs';

export const hub = page({
  path: 'uk/home-energy/', active: 'hub',
  title: 'Home and energy calculators UK | How Much, Actually?',
  description: 'Free UK calculators for heating, laundry, cooking and energy bills. See what things actually cost to run at current and January 2027 rates.',
  crumbs: [['Home', 'uk/'], ['Home & energy', 'uk/home-energy/']],
  body: (L) => `<div class="wrap">
  <div class="hub-hero">
    <div><h1 class="calc-h1">Home &amp; energy calculators</h1>
      <p class="hero-lede" style="margin:12px 0 0">What things really cost to run in a UK home, at the October to December price cap and January's. Every figure is editable.</p>
      <div class="page-meta"><span>Rates checked ${CHECKED}</span><span>${CALCS.filter((c) => c.area === 'home-energy').length} calculators</span><span>Your top picks are highlighted</span></div></div>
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
  title: 'How we calculate | How Much, Actually?',
  description: 'The formulas, data sources and assumptions behind every How Much, Actually? calculator.',
  crumbs: [['Home', 'uk/'], ['How we calculate', 'uk/how-we-calculate/']],
  body: () => `<div class="wrap prose" style="padding-bottom:40px">
  <h1 class="calc-h1">How we calculate</h1>
  <p class="hero-lede">Plain formulas, named sources and assumptions you can change. If a number is an estimate, we say so next to it.</p>
  <h2>The core formula</h2>
  <p>Electricity used (kWh) = power in watts ÷ 1,000 × hours. Cost = kWh × your unit rate. A 2,000W heater running for 4 hours uses 8 kWh. At 27p per kWh that's £2.16.</p>
  <h2>Rates we use</h2>
  <p>By default, the Ofgem price cap for Direct Debit customers, averaged across England, Scotland and Wales. Every calculator lets you enter your own rate instead, which is more accurate.</p>
  <table class="period-table num" style="max-width:560px"><thead><tr><th>Rate</th><th>To 31 Dec 2026</th><th>From 1 Jan 2027</th></tr></thead><tbody>
    <tr><td>Electricity unit</td><td>26.32p/kWh</td><td>32.69p/kWh</td></tr><tr><td>Electricity standing</td><td>54.83p/day</td><td>54.77p/day</td></tr>
    <tr><td>Gas unit</td><td>7.97p/kWh</td><td>10.96p/kWh</td></tr><tr><td>Gas standing</td><td>29.68p/day</td><td>29.65p/day</td></tr></tbody></table>
  <p>Typical use is Ofgem's benchmark of 2,500 kWh electricity and 9,500 kWh gas a year.</p>
  <h2>Estimates we label</h2>
  <ul class="assume-list">
    <li><strong>Thermostat duty cycle, 60%.</strong> Ovens, air fryers and heaters on a thermostat don't draw full power all the time. Real figures vary.</li>
    <li><strong>Gas boiler efficiency, 85%.</strong> Typical real-world figure. Older boilers are lower.</li>
    <li><strong>Heat pump SCOP, 2.8.</strong> A UK average. Well-designed installs do better.</li>
    <li><strong>Tumble dryer kWh per load.</strong> Manufacturer examples for 9kg machines. Your energy label is better.</li>
  </ul>
  <h2>Rounding</h2>
  <p>We calculate with full precision and round only what you see, to the nearest penny. Totals are rounded once, so rows can differ from the total by a penny.</p>
  <h2 id="sources">Sources</h2>
  <ul>
    <li><a href="https://www.ofgem.gov.uk/your-energy-supply/your-energy-bill/energy-price-cap-unit-rates-and-standing-charges" rel="noopener">Ofgem: price cap unit rates and standing charges</a></li>
    <li><a href="https://www.ofgem.gov.uk/news/changes-energy-price-cap-between-1-january-and-31-march-2027" rel="noopener">Ofgem: changes to the cap, 1 January to 31 March 2027</a></li>
    <li><a href="https://octopus.energy/heat-pump-hub/" rel="noopener">Octopus Energy: typical gas boiler efficiency</a></li>
    <li><a href="https://ovoenergy.com/guides/energy-guides/air-source-heat-pump-efficiency" rel="noopener">OVO: UK average heat pump SCOP</a></li>
    <li><a href="https://www.currys.co.uk/techtalk/kitchen-and-home/appliances-advice/run-tumble-dryer-cost.html" rel="noopener">Currys: tumble dryer energy per load</a></li>
  </ul>
  <h2>Independence</h2>
  <p>We don't sell energy and we aren't paid for switching. If that ever changes, we'll say so on the page.</p>
</div>`
});
