import { calcPage, rateField, field, engineMenu, MPG_SOURCES, MPG_METHOD } from '../lib/layout.mjs';
import { byId } from '../data/calculators.mjs';
import { createRequire } from 'node:module';
const FUEL = createRequire(import.meta.url)('../../assets/js/tariffs.js').fuel;
const MPG = createRequire(import.meta.url)('../../assets/js/tariffs.js').mpg;

const ext = (href, text) => `<li><a href="${href}" rel="noopener">${text}</a></li>`;
const head = (tag) => `<span class="tag" data-out="rate-label">${tag}</span><p class="verdict" data-out="verdict">–</p>`;
const FUEL_CHECKED = '5 Dec 2026';

export const pages3 = [

// ELECTRIC VS PETROL
calcPage({
  calc: byId['ev-vs-petrol'], crumb: 'Electric vs petrol running costs', script: 'calcs/ev.js',
  meta: `<span>Prices checked ${FUEL_CHECKED}</span><span>Sources: Zapmap, Ofgem</span><span>Fuel and charging only</span>`,
  title: 'Is an electric car cheaper to run than petrol? UK calculator | How Much Actually?',
  description: 'Compare petrol or diesel with charging an electric car at home, on public chargers and on rapid chargers. Per mile and per year, with your own mileage and prices.',
  h1: 'Is an electric car cheaper to run than petrol?',
  answerMax: 52,
  answer: `<strong>Usually, as long as you can charge at home.</strong> Driving 8,000 miles a year, an electric car charged mostly on your driveway costs about £840 in electricity, against about £${(Math.round(8000 / MPG.petrol * 4.54609 * FUEL.petrol / 100 / 10) * 10).toLocaleString('en-GB')} in petrol. But if you had to rely on rapid chargers, it would be about £1,870, which is more than petrol. Where you charge makes more difference than which car you buy.`,
  photo: 'thumb-ev-charging', photoAlt: 'An electric car charging on the driveway of a brick house',
  inputs: `<fieldset><legend>Your driving</legend><div class="form-row">${field('miles', 'Miles a year', 8000, 'miles', { step: 500, hint: 'Just an example. Your MOT history on gov.uk shows your real mileage.' })}</div></fieldset>
    <fieldset><legend>Petrol or diesel car</legend><div style="margin-bottom:14px">${engineMenu()}</div><div class="form-row">${field('mpg', 'Real-world fuel economy', MPG.petrol, 'mpg', { step: 1, hint: "Your car's trip computer will give you a truer figure than the brochure." })}</div><div class="form-row"><div><label for="ftype">Fuel</label><select id="ftype"><option value="petrol" selected>Petrol</option><option value="diesel">Diesel</option></select></div>${field('ppl', 'Fuel price', FUEL.petrol, 'p/litre', { step: 0.1, hint: 'Our starting figure. Change it to what you pay at the pump.' })}</div></fieldset>
    <fieldset><legend>Electric car</legend><div class="form-row">${field('mpk', 'Efficiency', 3.5, 'miles/kWh', { step: 0.1, hint: "Our estimate. You'll get less in winter and on the motorway." })}${field('loss', 'Home charging losses', 10, '%', { step: 1, hint: 'Our estimate of the energy lost as heat while it charges.' })}</div></fieldset>
    ${rateField('rate', { label: 'Home charging rate' })}
    <p class="hint" style="margin:-6px 0 14px">If you're on an EV tariff with a cheap overnight rate, choose "From my bill" and put it in.</p>
    <fieldset><legend>Where you charge</legend>
      <div class="form-row three">${field('home', 'At home', 80, '%', { step: 5 })}${field('pub', 'Street or car park chargers', 10, '%', { step: 5 })}${field('rap', 'Rapid chargers', 10, '%', { step: 5 })}</div>
      <div class="form-row">${field('pubp', 'Street or car park price', 54, 'p/kWh', { step: 1, hint: "Zapmap's average for October 2026" })}${field('rapp', 'Rapid charger price', 82, 'p/kWh', { step: 1, hint: "Zapmap's average for October 2026" })}</div>
    </fieldset>`,
  result: `${head('Per year')}<div class="cost-split num"><div data-box="f"><div class="label" data-out="fuel-l">Petrol, a year</div><div class="val" data-out="fuel">–</div></div><div data-box="e"><div class="label">Electric, a year</div><div class="val" data-out="ev">–</div></div></div>
    <table class="period-table num"><thead><tr><th scope="col"><span class="sr-only">Period</span></th><th scope="col" data-out="fuel-h">Petrol</th><th scope="col">Electric</th></tr></thead><tbody data-out="table"></tbody></table>
    <h2 class="side-h">A year, if you only ever charged…</h2><ul class="bars num" data-out="bars"></ul>`,
  changes: `<ul><li>Without a driveway, public charging costs two to three times as much as charging at home. Try putting "At home" down to 0% and see what happens.</li><li>EV tariffs often have overnight rates that are a fraction of the price cap, which makes the gap much bigger.</li><li>Electric cars go less far on a charge in the cold. Try 2.8 miles per kWh to see a winter month.</li><li>This only compares fuel with charging. The price of the car, how fast it loses value, insurance, road tax and servicing can matter more, so look at those too before you decide.</li></ul>`,
  method: "<p>For petrol, we divide your miles by the miles per gallon, turn gallons into litres (4.546 to the gallon) and multiply by the price per litre. For electric, we divide your miles by the miles per kWh and split that between where you charge. Charging at home includes the energy lost as heat, because your meter counts it. Public chargers only bill for what goes into the car. We've left out everything except fuel and charging.</p>" + MPG_METHOD,
  sources: ext('https://www.zapmap.com/charging-price-index/', 'Zapmap Price Index: average public charging prices, October 2026') + MPG_SOURCES.map((s) => ext(...s)).join(''),
  faq: [['Is charging at home always cheapest?', 'Almost always. Even at the price cap, charging at home is about half the price of a street charger, and EV tariffs with cheap overnight rates are cheaper still.'], ['Does this include road tax?', "No, just fuel and charging. Road tax, insurance and servicing depend on the car, so it's worth adding those separately when you compare."]],
  related: ['car-cost-per-mile', 'lease-pcp-buy', 'economy-7']
}),

// SUBSCRIPTIONS
calcPage({
  calc: byId['subscription-audit'], crumb: 'Subscription calculator', script: 'calcs/subs.js', areaBar: false, ofgem: false,
  meta: '<span>Uses only the figures you enter</span><span>Nothing leaves your phone or computer</span>',
  title: 'Which subscriptions should I cancel? Subscription cost calculator | How Much Actually?',
  description: 'List your subscriptions, mark what you actually use, and see the yearly total and how much you would save by cancelling the ones you don\'t.',
  h1: 'Which subscriptions should I cancel?',
  answer: "<strong>Start with anything you haven't used in the last month.</strong> Most of us have at least one subscription we've forgotten about, and a £10 a month one is £120 a year. List what you pay for, mark what you still use, and seeing the yearly total usually makes the decision for you.",
  photo: 'thumb-subscriptions', photoAlt: 'A hand holding a phone full of app icons in a living room',
  inputs: `<fieldset><legend>Your subscriptions</legend>
      <p class="hint" style="margin-top:0">We've put in a few examples to get you started. Change them to yours or clear the list. The quickest way to find them all is to scroll through the regular payments in your banking app.</p>
      <div class="subs-list" data-subs></div>
      <div class="subs-add"><button type="button" class="btn btn-ghost btn-sm" data-add>Add a subscription</button><button type="button" class="btn btn-ghost btn-sm" data-clear>Clear the list</button></div>
      <p class="hint">Or tap to add:</p>
      <div class="chips" data-chips>${['Video streaming', 'Music', 'Gym', 'Cloud storage', 'AI assistant', 'News or magazine', 'Gaming', 'Fitness app', 'Food or delivery club', 'Software', 'Phone insurance', 'Breakdown cover', 'Charity'].map((c) => `<button type="button" class="chip" data-chip="${c}">+ ${c}</button>`).join('')}</div>
    </fieldset>
    <div class="save-row" data-no-share><label class="check"><input type="checkbox" id="subs-save"> Remember my list on this device</label><p class="hint field-hint">It's saved only on this phone or computer, so you can come back and tick things off as you cancel them. Untick the box and it's deleted.</p></div>`,
  result: `${head('Your subscriptions')}<div class="cost-split num"><div><div class="label">Per month</div><div class="val" data-out="month">–</div></div><div><div class="label">Per year</div><div class="val" data-out="year">–</div></div></div>
    <ul class="bars num" data-out="bars"></ul>
    <div class="reminders" style="margin-top:14px"><button type="button" class="btn btn-ghost btn-sm" data-review>Remind me to review in 3 months</button></div>`,
  changes: `<ul><li>Paying for a year up front is often cheaper, but only if you'd have kept it all year anyway. Make a note of when it renews.</li><li>Lots of free trials turn into paid ones without warning. It's worth adding them here on the day you sign up.</li><li>If a family plan costs less than two single ones, sharing it with someone in your home can halve the cost.</li><li>Some services let you pause for a few months instead of cancelling, so you keep your settings.</li></ul>`,
  method: '<p>We turn each one into a yearly cost: weekly ones times 52, monthly times 12, and every three months times 4. Anything you\'ve marked "Not used" or "Rarely" counts towards what you could save. We only use the figures you put in.</p>',
  sources: "<li>Just your own figures. We don't keep prices for any service, because they change too often for us to keep them right.</li>",
  faq: [['How do I find all my subscriptions?', "Scroll back through two or three months of payments in your banking app. Look at card payments as well as Direct Debits, because a lot of subscriptions are taken from your card."], ['Can I cancel a subscription through my bank?', "You can usually cancel a Direct Debit through your bank, but that doesn't always end the contract. Cancel with the company as well, so you don't end up owing them money."]],
  related: ['home-running-costs', 'energy-bill-increase']
})
];
