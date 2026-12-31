import { page, CHECKED } from '../lib/layout.mjs';
import { CALCS } from '../data/calculators.mjs';
import { OPERATOR } from './legal.mjs';

export const method = page({
  path: 'uk/how-we-calculate/', active: 'method',
  title: "How we work things out | How Much Actually?",
  description: 'The formulas, data sources and assumptions behind every How Much Actually? calculator.',
  crumbs: [['Home', 'uk/'], ['How we work things out', 'uk/how-we-calculate/']],
  body: () => `<div class="wrap prose" style="padding-bottom:40px">
  <h1 class="calc-h1">How we work things out</h1>
  <p class="hero-lede">We'd like you to be able to check our working, so here it is: the sums, where our figures come from, and the guesses we've had to make. Wherever we've guessed, we say so on the page, and you can change it.</p>
  <p>In short: every calculator uses official UK figures where they exist, shows its sums on the page, and starts with typical numbers that you can swap for your own. We checked our main prices on ${CHECKED}.</p>
  <h2>How we put a calculator together</h2>
  <ol>
    <li><strong>We start with the question people ask,</strong> and work out what you'd need to know to answer it.</li>
    <li><strong>We find the official figure first.</strong> That means Ofgem for energy, gov.uk and HMRC for tax, benefits and Stamp Duty, and Revenue Scotland and the Welsh Government for their own taxes. We only use companies or the press when there's no official source, and we name them.</li>
    <li><strong>We test the sums.</strong> Before anything goes live, automatic checks compare our formulas with answers we've worked out separately.</li>
    <li><strong>We say what's a guess.</strong> If a starting figure is our estimate, the page says so, and you can change it.</li>
  </ol>
  <h2>When we check and update things</h2>
  <ul>
    <li>Energy prices: every time Ofgem changes the price cap, in January, April, July and October.</li>
    <li>Tax, National Insurance, benefits and student loans: each April, when the new tax year starts.</li>
    <li>Petrol and public charging prices: every month.</li>
    <li>Everything else: when the rules change, or when someone tells us something looks wrong.</li>
  </ul>
  <p>The date on each page is when its content last changed. We don't move dates forward just to make a page look new.</p>
  <h2>If we get something wrong</h2>
  <p>Email ${OPERATOR.email} and tell us which page. We'll look into it, put it right if we've got it wrong, and note the change on the page.</p>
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
  <h2>Childcare and maternity pay</h2>
  <p>Our nursery sums take the free hours for working parents in England, spread them over the weeks your nursery opens, then take off Tax-Free Childcare from what's left. Maternity pay uses the statutory rates on gov.uk, with tax and National Insurance worked out month by month.</p>
  <h2>Savings, pensions and mortgages</h2>
  <p>Growth is worked out monthly from the rate you choose, after any charge. Nobody can promise a growth rate, so treat the answer as an example rather than a forecast. Mortgage payments use the standard repayment formula, with interest charged monthly. We don't know your lender's fees or early repayment charges, so you'll need to add those.</p>
  <h2>Worked examples and tables</h2>
  <p>The example tables next to our calculators use the same formulas as the calculators themselves. They show a typical case, and yours will be different.</p>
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
