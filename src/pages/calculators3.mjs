import { calcPage, rateField, field } from '../lib/layout.mjs';
import { byId } from '../data/calculators.mjs';

const ext = (href, text) => `<li><a href="${href}" rel="noopener">${text}</a></li>`;
const head = (tag) => `<span class="tag" data-out="rate-label">${tag}</span><p class="verdict" data-out="verdict">–</p>`;
const FUEL_CHECKED = '5 Dec 2026';

export const pages3 = [

// ELECTRIC VS PETROL
calcPage({
  calc: byId['ev-vs-petrol'], crumb: 'Electric vs petrol running costs', script: 'calcs/ev.js',
  meta: `<span>Prices checked ${FUEL_CHECKED}</span><span>Sources: AA, Zapmap, Ofgem</span><span>Fuel and charging only</span>`,
  title: 'Is an electric car cheaper to run than petrol? UK calculator | How Much, Actually?',
  description: 'Compare petrol or diesel with charging an electric car at home, on public chargers and on rapid chargers. Per mile and per year, with your own mileage and prices.',
  h1: 'Is an electric car cheaper to run than petrol?',
  answer: "<strong>Usually, if you can charge at home.</strong> On our example of 8,000 miles a year, an electric car charged mostly at home costs about £840 a year in electricity, against about £1,300 in petrol. Rely only on rapid chargers and it's about £1,870, more than petrol. Where you charge matters more than the car.",
  photo: 'thumb-solar-home', photoAlt: 'House with solar panels on the roof',
  inputs: `<fieldset><legend>Your driving</legend><div class="form-row">${field('miles', 'Miles a year', 8000, 'miles', { step: 500, hint: 'An example. Your MOT history shows your real mileage.' })}</div></fieldset>
    <fieldset><legend>Petrol or diesel car</legend><div class="form-row">${field('mpg', 'Real-world fuel economy', 45, 'mpg', { step: 1, hint: 'Your trip computer is more honest than the brochure.' })}${field('ppl', 'Fuel price', 160.8, 'p/litre', { step: 0.1, hint: 'UK average petrol, AA, 23 Nov 2026.' })}</div></fieldset>
    <fieldset><legend>Electric car</legend><div class="form-row">${field('mpk', 'Efficiency', 3.5, 'miles/kWh', { step: 0.1, hint: 'Estimate. Expect less in winter and on motorways.' })}${field('loss', 'Home charging losses', 10, '%', { step: 1, hint: 'Estimate: energy lost as heat while charging.' })}</div></fieldset>
    ${rateField('rate', { label: 'Home charging rate' })}
    <p class="hint" style="margin:-6px 0 14px">On an EV tariff with a cheap overnight rate? Choose "My own" and enter it.</p>
    <fieldset><legend>Where you charge</legend>
      <div class="form-row three">${field('home', 'At home', 80, '%', { step: 5 })}${field('pub', 'Public, slow or fast', 10, '%', { step: 5 })}${field('rap', 'Rapid', 10, '%', { step: 5 })}</div>
      <div class="form-row">${field('pubp', 'Public price', 54, 'p/kWh', { step: 1, hint: 'Zapmap average, Oct 2026.' })}${field('rapp', 'Rapid price', 82, 'p/kWh', { step: 1, hint: 'Zapmap average, Oct 2026.' })}</div>
    </fieldset>`,
  result: `${head('Per year')}<div class="cost-split num"><div data-box="f"><div class="label">Petrol or diesel</div><div class="val" data-out="fuel">–</div></div><div data-box="e"><div class="label">Electric</div><div class="val" data-out="ev">–</div></div></div>
    <table class="period-table num"><thead><tr><th scope="col">&nbsp;</th><th scope="col">Petrol</th><th scope="col">Electric</th></tr></thead><tbody data-out="table"></tbody></table>
    <h3 class="side-h">If you charged only at…</h3><ul class="bars num" data-out="bars"></ul>`,
  changes: `<ul><li><strong>No driveway.</strong> Public charging costs two to three times home rates. Move the sliders to 0% at home and see.</li><li><strong>EV tariffs.</strong> Overnight rates on EV tariffs are often a fraction of the price cap rate, which widens the gap a lot.</li><li><strong>Winter.</strong> Electric cars go fewer miles per kWh in the cold. Try 2.8 miles per kWh for a winter month.</li><li><strong>The rest of the cost.</strong> This compares fuel and charging only. Buying price, depreciation, insurance, road tax and servicing can matter more. Check those before you decide.</li></ul>`,
  method: '<p>Petrol cost = miles ÷ mpg × 4.546 litres per gallon × price per litre. Electric cost = miles ÷ miles per kWh, split by where you charge. Home charging adds your charging losses, because you pay for the energy at the meter; public chargers bill the energy delivered to the car. Fuel and charging only.</p>',
  sources: ext('https://www.theaa.com/about-us/newsroom/petrol-price-collapse-continues', 'AA: UK average pump prices, 23 November 2026') + ext('https://www.zapmap.com/charging-price-index/', 'Zapmap Price Index: average public charging prices, October 2026'),
  faq: [['Is charging at home always cheapest?', 'Almost always. Even at the price cap rate, home charging is about half the price of public charging per kWh, and EV tariffs with cheap overnight rates are cheaper still.'], ['Does this include road tax?', "No. It covers fuel and charging only. Road tax, insurance and servicing differ by car, so add them separately when you compare."]],
  related: ['home-running-costs', 'economy-7']
}),

// SUBSCRIPTIONS
calcPage({
  calc: byId['subscription-audit'], crumb: 'Subscription calculator', script: 'calcs/subs.js', areaBar: false, ofgem: false,
  meta: '<span>Your own figures</span><span>Nothing leaves your device</span>',
  title: 'Which subscriptions should I cancel? Subscription cost calculator | How Much, Actually?',
  description: 'List your subscriptions, mark what you actually use, and see the yearly total and how much you would save by cancelling the ones you don\'t.',
  h1: 'Which subscriptions should I cancel?',
  answer: "<strong>Start with anything you haven't used in the last month.</strong> Add up what you pay, mark what you use, and the yearly total usually makes the decision for you. A £10 a month service you've forgotten about is £120 a year.",
  photo: 'thumb-savings', photoAlt: 'Coins and a savings jar',
  inputs: `<fieldset><legend>Your subscriptions</legend>
      <p class="hint" style="margin-top:0">We've started you with examples. Change them to yours, or clear them. Your bank app's list of regular payments is the quickest place to find them all.</p>
      <div class="subs-list" data-subs></div>
      <div class="subs-add"><button type="button" class="btn btn-ghost btn-sm" data-add>Add a subscription</button><button type="button" class="btn btn-ghost btn-sm" data-clear>Clear the list</button></div>
      <p class="hint">Quick add:</p>
      <div class="chips" data-chips>${['Video streaming', 'Music', 'Gym', 'Cloud storage', 'News or magazine', 'Gaming', 'Fitness app', 'Food or delivery club', 'Software', 'Phone insurance', 'Breakdown cover', 'Charity'].map((c) => `<button type="button" class="chip" data-chip="${c}">+ ${c}</button>`).join('')}</div>
    </fieldset>
    <div class="save-row" data-no-share><label class="check"><input type="checkbox" id="subs-save"> Remember my list on this device</label><p class="hint field-hint">Saved only in this browser, so you can come back and tick things off. Untick to delete it.</p></div>`,
  result: `${head('Your subscriptions')}<div class="cost-split num"><div><div class="label">Per month</div><div class="val" data-out="month">–</div></div><div><div class="label">Per year</div><div class="val" data-out="year">–</div></div></div>
    <ul class="bars num" data-out="bars"></ul>
    <div class="reminders" style="margin-top:14px"><button type="button" class="btn btn-ghost btn-sm" data-review>Remind me to review in 3 months</button></div>`,
  changes: `<ul><li><strong>Annual plans.</strong> Paying yearly is often cheaper, but only if you'd keep it all year. Check the renewal date and set a reminder.</li><li><strong>Free trials.</strong> Many roll onto a paid plan automatically. Add them here the day you start.</li><li><strong>Shared plans.</strong> If a family plan costs less than two single plans, splitting it can halve the cost.</li><li><strong>Pause, don't cancel.</strong> Some services let you pause for a few months, which keeps your settings.</li></ul>`,
  method: '<p>Each subscription is converted to a yearly cost: weekly × 52, monthly × 12, quarterly × 4. Anything you marked as "Not used" or "Rarely" counts towards the saving. The list uses only the figures you enter.</p>',
  sources: '<li>Your own figures. We don\'t hold prices for any service, because they change too often to keep accurate.</li>',
  faq: [['How do I find all my subscriptions?', "Look at regular payments and card payments in your banking app for the last two or three months. Subscriptions paid by card often don't show up as Direct Debits."], ['Can I cancel a subscription through my bank?', "You can usually cancel a Direct Debit through your bank, but that doesn't always end the contract. Cancel with the provider too, so you don't build up a debt."]],
  related: ['home-running-costs', 'energy-bill-increase']
})
];
