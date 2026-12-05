import { calcPage, rateField, field, periodTable } from '../lib/layout.mjs';
import { byId } from '../data/calculators.mjs';

const head = (tag = 'At 26.32p/kWh') => `<span class="tag" data-out="rate-label">${tag}</span><p class="verdict" data-out="verdict">–</p>`;
const ext = (href, text) => `<li><a href="${href}" rel="noopener">${text}</a></li>`;
const sel = (id, label, opts) => `<div><label for="${id}">${label}</label><select id="${id}">${opts.map(([v, t, s]) => `<option value="${v}"${s ? ' selected' : ''}>${t}</option>`).join('')}</select></div>`;
const rowsBox = (attr) => `<div class="row-list" ${attr}></div>`;

export const pages2 = [

// ENERGY BILL INCREASE
calcPage({
  calc: byId['energy-bill-increase'], crumb: 'Energy bill increase', script: 'calcs/bill.js',
  title: 'How much will my energy bill go up in January 2027? UK calculator',
  description: 'See your energy bill at October 2026 and January 2027 price cap rates for your region and payment method, for the year and for the January to March quarter.',
  h1: 'How much will my energy bill go up?',
  answer: '<strong>For a typical home paying by Direct Debit, the cap rises from £1,723 to £2,166 a year from 1 January, about £37 a month.</strong> Your change depends on your use, your region and how you pay. Set those at the top and enter the figures from your bill.',
  photo: 'photo-smart-meter-720', photoAlt: 'Smart energy display on a kitchen worktop',
  inputs: `<fieldset><legend>Your yearly use</legend><p class="hint" style="margin-top:0">Starts at Ofgem's typical use. Your bill or supplier app shows your annual kWh.</p>
      <div class="form-row">${field('e', 'Electricity', 2500, 'kWh', { step: 50 })}${field('g', 'Gas', 9500, 'kWh', { step: 50 })}</div>
      <label class="check"><input type="checkbox" id="nogas"> My home doesn't have gas</label></fieldset>
    <fieldset><legend>Your January to March use</legend><p class="hint" style="margin-top:0">We start with a quarter of your yearly use. Most homes use more in winter, so if you have last winter's bill, enter those figures.</p>
      <div class="form-row">${field('qe', 'Electricity', 625, 'kWh', { step: 10 })}${field('qg', 'Gas', 2375, 'kWh', { step: 10 })}</div></fieldset>`,
  result: `<span class="tag" data-out="area">GB average, Direct Debit</span><p class="verdict" data-out="verdict">–</p>
    <div class="cost-split num"><div><div class="label">Per year at Oct–Dec rates</div><div class="val" data-out="before">–</div></div><div><div class="label">Per year at Jan–Mar rates</div><div class="val" data-out="after">–</div></div></div>
    <table class="period-table num"><thead><tr><th scope="col">Per year</th><th scope="col">Oct–Dec</th><th scope="col">Jan–Mar</th><th scope="col">Change</th></tr></thead><tbody data-out="table"></tbody></table>
    <h3 style="margin:18px 0 6px;font-size:1rem">The January to March quarter</h3>
    <div class="cost-split num"><div><div class="label">At October's rates</div><div class="val" data-out="q-old">–</div></div><div><div class="label">What you'll pay</div><div class="val" data-out="q-new">–</div></div></div>
    <div class="result-panel" style="margin-top:10px" data-out="q-diff"></div>`,
  changes: `<ul><li><strong>Fixed tariffs.</strong> If you're on a fixed deal, your rates don't change on 1 January. <a href="../fixed-vs-variable-energy/">Check whether fixing now makes sense</a>.</li><li><strong>Winter use.</strong> The yearly figure assumes January's rates for a whole year. The quarter view is closer to what you'll actually pay this winter.</li><li><strong>Northern Ireland.</strong> The cap doesn't apply. Use your supplier's rates.</li></ul>`,
  method: '<p>Yearly cost = kWh × unit rate + 365 × daily standing charge, for each fuel. Quarter cost = your January to March kWh × unit rate + 90 days of standing charges. Rates are the Ofgem price cap for the area and payment method you choose; gas includes 5% VAT and electricity has no VAT from 1 October 2026 to 30 June 2027.</p>',
  sources: ext('https://www.ofgem.gov.uk/sites/default/files/2026-11/energy-price-cap-levels-1-January-to-31-March-2027.pdf', 'Ofgem: price cap levels by region, 1 January to 31 March 2027') + ext('https://www.ofgem.gov.uk/sites/default/files/2026-08/17a-PDF-Cap-Tables.pdf', 'Ofgem: price cap levels by region, 1 October to 31 December 2026') + ext('https://www.ofgem.gov.uk/news/changes-energy-price-cap-between-1-january-and-31-march-2027', 'Ofgem: changes to the cap from 1 January 2027'),
  related: ['fixed-vs-variable-tariff', 'home-running-costs']
}),

// DEVICE CHARGING
calcPage({
  calc: byId['device-charging'], crumb: 'Device charging costs', script: 'calcs/devices.js',
  title: 'How much does it cost to charge a phone, iPad or laptop? UK',
  description: 'The cost to charge your phone, tablet, laptop, watch, e-bike and other devices per charge and per year, at current and January 2027 UK rates.',
  h1: 'How much does it cost to charge my devices?',
  answer: '<strong>A phone charged every day costs about £1.70 a year at the October to December 2026 rate.</strong> Tablets and laptops cost a few pounds a year. Only big batteries, like e-bikes and e-scooters, add up to more, and even they cost far less per mile than fuel.',
  photo: 'photo-kitchen-720', photoAlt: 'Kitchen worktop with a kettle',
  inputs: `${rateField('rate')}
    <fieldset><legend>Your devices</legend>
      <p class="hint" style="margin-top:0">For each device: battery size, charges a week, and how much of the battery you refill each time. Battery sizes are typical examples; your device's spec sheet lists its battery in Wh (watt-hours).</p>
      ${rowsBox('data-rows')}
      <button type="button" class="btn btn-ghost" data-add style="min-height:42px">Add another device</button>
    </fieldset>
    <fieldset><legend>Charging losses</legend><div class="form-row">${field('eff', 'Charger efficiency', 85, '%', { step: 1, hint: 'Estimate: some energy is lost as heat' })}</div></fieldset>`,
  result: `${head()}<div class="total-box" style="margin-top:4px"><div><small>All devices, per year</small><div class="big num" data-out="year">–</div></div><div style="text-align:right"><small>Per month</small><div class="num" style="font-size:1.3rem;font-weight:800" data-out="month">–</div></div></div><ul class="bars num" data-out="bars"></ul>`,
  changes: `<ul><li><strong>Left on charge.</strong> A charger left plugged in with nothing attached uses well under a watt on modern models. Older chargers can be warm to the touch, which means they're wasting power.</li><li><strong>Fast charging.</strong> Fast chargers draw more power, but for less time. The energy per charge barely changes.</li><li><strong>Gaming laptops and consoles.</strong> These draw far more while you're using them than while charging. Use the <a href="../appliance-running-costs/">appliance calculator</a> for those.</li></ul>`,
  method: '<p>Energy per charge = battery size (Wh) × how much of the battery you refill ÷ charger efficiency. Cost = energy (kWh) × unit rate. A full charge from flat counts as 100%; topping up from 50% counts as 50%.</p>',
  faq: [['Does charging my phone overnight cost more?', 'No. Once the battery is full, the phone draws almost nothing. The cost is set by how much energy goes into the battery.'], ['Is it cheaper to charge at night?', 'Only on a time-of-use tariff such as Economy 7. On a single-rate tariff every hour costs the same.']],
  related: ['appliance-running-costs', 'economy-7']
}),

// CHRISTMAS LIGHTS
calcPage({
  calc: byId['christmas-lights'], festive: true, crumb: 'Christmas lights cost', script: 'calcs/xmas-lights.js',
  title: 'How much do Christmas lights cost to run? UK calculator 2026',
  description: 'Work out what your Christmas lights cost to run from 1 December to Twelfth Night, with December and January price cap rates applied automatically.',
  h1: 'How much do Christmas lights cost to run?',
  answer: '<strong>Modern LED lights cost pennies a day.</strong> A string using 10W for six hours a day costs under 2p a day. Old-style filament lights and big outdoor displays are where the cost adds up. January\'s higher rate is applied automatically from 1 January.',
  photo: 'photo-home-heating-720', photoAlt: 'Cosy living room in winter',
  inputs: `<fieldset><legend>Your lights</legend>${rowsBox('data-rows')}<button type="button" class="btn btn-ghost" data-add style="min-height:42px">Add more lights</button></fieldset>
    <fieldset><legend>When they're on</legend><div class="form-row">${field('hours', 'Hours a day', 6, 'hrs', { step: 0.5 })}</div>
      <div class="form-row">${field('dec', 'Days in December', 31, 'days', { step: 1 })}${field('jan', 'Days in January', 6, 'days', { step: 1, hint: 'Up to Twelfth Night' })}</div></fieldset>`,
  result: `<span class="tag">December at 26.32p, January at 32.69p</span><p class="verdict" data-out="verdict">–</p><div class="cost-split num"><div><div class="label">Per day</div><div class="val" data-out="day">–</div></div><div><div class="label">Whole season</div><div class="val" data-out="season">–</div></div></div><ul class="bars num" data-out="bars" style="margin-top:14px"></ul>`,
  changes: `<ul><li><strong>Timers.</strong> A plug-in timer stops lights running all night.</li><li><strong>Old lights.</strong> Filament bulbs use far more power than LEDs, and get hot, which is a fire risk on a dry tree.</li><li><strong>Solar outdoor lights.</strong> No running cost, but they can be dim in a UK December.</li></ul>`,
  method: '<p>Cost = watts ÷ 1,000 × hours a day × days × unit rate. December days use the current cap rate (26.32p) and January days use January\'s (32.69p). Wattage examples are typical figures; the box or plug usually shows yours.</p>',
  sources: ext('https://www.edfenergy.com/energywise/how-much-electricity-do-christmas-lights-use', 'EDF: modern LED lights use about 5W to 10W per 100 lights; a 24W inflatable example'),
  related: ['christmas-dinner', 'appliance-running-costs']
}),

// CHRISTMAS DINNER
calcPage({
  calc: byId['christmas-dinner'], festive: true, crumb: 'Cost of cooking Christmas dinner', script: 'calcs/xmas-dinner.js',
  title: 'What does it cost to cook Christmas dinner? UK energy calculator',
  description: 'The energy cost of cooking Christmas dinner in an electric or gas oven, on the hob, in an air fryer and microwave, at 2026 UK price cap rates.',
  h1: 'What does Christmas dinner cost to cook?',
  answer: '<strong>A full roast for the family costs a couple of pounds in energy.</strong> The oven is the biggest part, because the meat is in for hours. Cooking sides in an air fryer or microwave, rather than a second oven, trims a little more.',
  photo: 'photo-family-kitchen-720', photoAlt: 'A family together at the kitchen table',
  inputs: `<fieldset class="rate-field" data-rate="period" data-fuel="electricity"><legend>Which prices?</legend><div class="segmented" role="radiogroup">
      <input type="radio" name="period" id="p-now" value="current" checked><label for="p-now">25 Dec · Oct–Dec cap</label>
      <input type="radio" name="period" id="p-own" value="own"><label for="p-own">My own</label></div>
      <div class="own-rate form-row" hidden>${field('period-own-val', 'Electricity', 26.32, 'p/kWh', { step: 0.01 })}${field('gas-own', 'Gas', 7.97, 'p/kWh', { step: 0.01 })}</div></fieldset>
    <fieldset><legend>Oven</legend><div class="form-row three">${sel('ov-fuel', 'Fuel', [['e', 'Electric', 1], ['g', 'Gas']])}${field('ov-kw', 'Power', 2.4, 'kW', { step: 0.1 })}${field('ov-h', 'Hours on', 4, 'hrs', { step: 0.25, hint: 'Meat plus roasties' })}</div></fieldset>
    <fieldset><legend>Hob</legend><div class="form-row three">${sel('hob-fuel', 'Fuel', [['e', 'Electric or induction', 1], ['g', 'Gas']])}${field('rings', 'Rings in use', 3, 'rings', { step: 1 })}${field('hob-min', 'Minutes each', 40, 'mins', { step: 5 })}</div></fieldset>
    <fieldset><legend>Extras</legend><div class="form-row">${field('af-min', 'Air fryer', 0, 'mins', { step: 5, hint: 'At 1.5kW. 0 if not used' })}${field('mw-min', 'Microwave', 10, 'mins', { step: 1, hint: 'Pudding, gravy, reheats' })}</div>
      <div class="form-row">${field('guests', 'People eating', 6, 'people', { step: 1 })}</div></fieldset>`,
  result: `<span class="tag" data-out="rate-label">Current cap</span><p class="verdict" data-out="verdict">–</p><div class="cost-split num"><div><div class="label">Whole meal</div><div class="val" data-out="total">–</div></div><div><div class="label">Per person</div><div class="val" data-out="per">–</div></div></div><ul class="bars num" data-out="bars" style="margin-top:14px"></ul>`,
  changes: `<ul><li><strong>Fill the oven.</strong> Roast potatoes, stuffing and veg in the oven alongside the meat cost almost nothing extra.</li><li><strong>Lids on pans.</strong> Simmering with a lid on needs less heat.</li><li><strong>Leftovers.</strong> Reheating in the microwave is far cheaper than turning the oven back on.</li></ul>`,
  method: '<p>Oven: 15 minutes at full power to preheat, then 60% of full power for the rest (an estimate of thermostat cycling). Hob rings: 70% of full power on average (estimate). Electric rings assumed 1.8kW each; gas burners 2.5kW of gas (estimate). Air fryer 1.5kW at 60%, microwave 0.9kW at full power. Gas uses the gas rate, electric the electricity rate. 25 December falls in the current cap period.</p>',
  related: ['cooking-costs', 'christmas-lights']
}),

// SHOWER
calcPage({
  calc: byId['shower-cost'], crumb: 'Shower cost', script: 'calcs/shower.js',
  title: 'How much does a shower cost? Electric and gas shower calculator UK',
  description: 'The cost of a shower in energy and water, for electric showers and gas-heated mixer showers, and what a shorter shower saves a year.',
  h1: 'How much does a shower cost?',
  answer: '<strong>An 8-minute shower costs roughly 40p to 60p once you add water on a meter.</strong> Electric showers use expensive electricity but less water. Gas-heated mixer showers use cheaper energy but more water. Cutting two minutes is one of the easiest savings in the house.',
  photo: 'photo-family-kitchen-720', photoAlt: 'A family at home',
  inputs: `${rateField('rate', { label: 'Your electricity rate' })}
    <fieldset><legend>Your shower</legend>
      <div class="form-row">${sel('type', 'Type', [['e', 'Electric shower', 1], ['g', 'Mixer shower, gas boiler'], ['i', 'Mixer shower, electric immersion']])}${field('mins', 'Minutes per shower', 8, 'mins', { step: 0.5 })}</div>
      <div class="form-row" data-show="e">${field('kw', 'Shower power', 9.5, 'kW', { step: 0.1, hint: 'Usually 7.5kW to 10.5kW' })}</div>
      <div class="form-row" data-show="g i" hidden>${field('flow', 'Flow rate', 9, 'L/min', { step: 0.5, hint: 'Estimate. Fill a bucket for 30 seconds to measure' })}${field('eff', 'Boiler efficiency', 85, '%', { step: 1 })}</div>
      <div class="form-row">${field('rise', 'Water heated by', 30, '°C', { step: 1, hint: 'Mains about 10°C to shower about 40°C' })}${field('per-week', 'Showers a week', 14, 'showers', { step: 1, hint: 'Whole household' })}</div>
    </fieldset>
    <fieldset><legend>Water</legend>
      <label class="check"><input type="checkbox" id="metered" checked> I have a water meter</label>
      <div class="form-row">${field('water', 'Water and sewerage', 4.21, '£ per m³', { step: 0.01, hint: 'Thames Water 2026/27 example; check your bill' })}</div></fieldset>`,
  result: `${head()}<div class="cost-split num"><div><div class="label">Per shower</div><div class="val" data-out="each">–</div></div><div><div class="label">Per year</div><div class="val" data-out="year">–</div></div></div>
    <ul class="bars num" data-out="bars" style="margin-top:14px"></ul><div class="result-panel" style="margin-top:14px" data-out="save"></div>`,
  changes: `<ul><li><strong>No water meter.</strong> Your water bill doesn't change with use, so only the energy counts.</li><li><strong>Baths.</strong> A typical bath uses far more hot water than a short shower.</li><li><strong>Eco shower heads.</strong> A lower-flow head cuts water and gas on mixer showers. Electric showers already have a low flow.</li></ul>`,
  method: '<p>Energy to heat water = litres × 4.186 × temperature rise ÷ 3,600 (kWh). Electric showers: power × minutes, with the flow worked out from the power and temperature rise. Mixer showers: flow × minutes, heated by a gas boiler (gas rate ÷ efficiency) or an immersion (electricity rate). Water cost = litres ÷ 1,000 × your £ per m³.</p>',
  sources: ext('https://www.thameswater.co.uk/my-account/water-meters/more-information/your-metered-bill', 'Thames Water: metered charges from 1 April 2026 (£2.7346 clean, £1.4721 waste per m³)'),
  related: ['washing-machine-and-dishwasher', 'gas-vs-electric-heating']
}),

// ECONOMY 7
calcPage({
  calc: byId['economy-7'], crumb: 'Economy 7', script: 'calcs/economy7.js', metaNote: 'Uses the rates from your bill',
  title: 'Is Economy 7 worth it? UK calculator',
  description: 'Compare Economy 7 day and night rates with a single-rate tariff and find how much electricity you need to use at night for it to pay.',
  h1: 'Is Economy 7 worth it for me?',
  answer: '<strong>Only if enough of your electricity is used at night.</strong> Economy 7 day rates are higher than a single rate, so the cheap night hours have to make up for it. Enter the rates from your bill and we\'ll show the night share you need.',
  photo: 'photo-smart-meter-720', photoAlt: 'Smart energy display in a kitchen',
  inputs: `<fieldset><legend>Your yearly use</legend><div class="form-row">${field('kwh', 'Electricity', 3900, 'kWh', { step: 50, hint: "Ofgem's typical figure for Economy 7 homes" })}${field('night', 'Used at night', 40, '%', { step: 1 })}</div></fieldset>
    <fieldset><legend>Your Economy 7 rates</legend><p class="hint" style="margin-top:0">From your bill. Ofgem doesn't publish one average set of Economy 7 rates, so we don't guess.</p>
      <div class="form-row three">${field('day', 'Day rate', '', 'p/kWh', { step: 0.01 })}${field('nt', 'Night rate', '', 'p/kWh', { step: 0.01 })}${field('e7s', 'Standing', '', 'p/day', { step: 0.01 })}</div></fieldset>
    ${rateField('rate', { label: 'Single rate to compare with' })}
    <div class="form-row">${field('ss', 'Single-rate standing charge', 54.77, 'p/day', { step: 0.01 })}</div>`,
  result: `<span class="tag">Per year</span><p class="verdict" data-out="verdict">Enter the day, night and standing charge from your bill.</p>
    <div class="cost-split num"><div data-box="a"><div class="label">Single rate</div><div class="val" data-out="single">–</div></div><div data-box="b"><div class="label">Economy 7</div><div class="val" data-out="e7">–</div></div></div>
    <div class="result-panel" style="margin-top:14px"><div style="font-size:.8rem;font-weight:700;color:var(--muted)">BREAK-EVEN</div><div data-out="be" style="font-weight:700">–</div></div>`,
  changes: `<ul><li><strong>Storage heaters and hot water.</strong> Homes that heat water or storage heaters overnight often use half or more of their electricity at night.</li><li><strong>Timers.</strong> Dishwashers, washing machines and EV chargers on a timer move use into the cheap hours.</li><li><strong>Smart tariffs.</strong> Some suppliers offer tariffs with cheaper rates at other times of day. The same maths applies.</li></ul>`,
  method: '<p>Single rate cost = kWh × single rate + 365 × standing charge. Economy 7 cost = kWh × (night share × night rate + day share × day rate) + 365 × Economy 7 standing charge. Break-even is the night share where the two are equal.</p>',
  sources: ext('https://www.ofgem.gov.uk/sites/default/files/2026-02/Summary-of-changes-to-energy-price-cap-1-April-to-30-June-2026.pdf', 'Ofgem: typical consumption of 3,900 kWh for multi-register meters such as Economy 7'),
  related: ['fixed-vs-variable-tariff', 'home-running-costs']
}),

// COOKING COSTS
calcPage({
  calc: byId['cooking-costs'], crumb: 'Cheapest way to cook', script: 'calcs/cooking.js',
  title: 'What is the cheapest way to cook? Oven, hob, microwave, slow cooker, air fryer',
  description: 'Compare the energy cost of cooking with an electric or gas oven, electric, induction or gas hob, microwave, slow cooker and air fryer.',
  h1: 'Which is the cheapest way to cook?',
  answer: '<strong>The microwave is usually cheapest per dish, and the oven the dearest.</strong> Gas is cheaper per kWh than electricity, so a gas hob or oven costs less to run than its electric twin, even though it wastes more heat. Set your own cooking times below.',
  photo: 'thumb-gas-hob', photoAlt: 'Pan on a lit gas hob',
  inputs: `<fieldset class="rate-field" data-rate="period" data-fuel="electricity"><legend>Which prices?</legend><div class="segmented" role="radiogroup">
      <input type="radio" name="period" id="p-now" value="current" checked><label for="p-now">Oct–Dec 2026</label>
      <input type="radio" name="period" id="p-jan" value="next"><label for="p-jan">Jan–Mar 2027</label>
      <input type="radio" name="period" id="p-own" value="own"><label for="p-own">My own</label></div>
      <div class="own-rate form-row" hidden>${field('period-own-val', 'Electricity', 26.32, 'p/kWh', { step: 0.01 })}${field('gas-own', 'Gas', 7.97, 'p/kWh', { step: 0.01 })}</div></fieldset>
    <fieldset><legend>Your cooking methods</legend><p class="hint" style="margin-top:0">Example times for a main meal. Change them to match what you cook; untick what you don't have.</p>${rowsBox('data-rows')}</fieldset>
    <fieldset><legend>How often</legend><div class="form-row">${field('per-week', 'Meals a week', 7, 'meals', { step: 1 })}</div></fieldset>`,
  result: `<span class="tag" data-out="rate-label">Oct–Dec 2026</span><p class="verdict" data-out="verdict">–</p><ul class="bars num" data-out="bars"></ul><p class="hint" style="margin-top:12px" data-out="year"></p>`,
  changes: `<ul><li><strong>Batch cooking.</strong> A full oven spreads the cost over several meals.</li><li><strong>Combining.</strong> Part-cooking potatoes in the microwave before crisping them in the oven or air fryer cuts the time on the expensive appliance.</li><li><strong>Kettle first.</strong> Boiling water in the kettle and pouring it into the pan is usually quicker and cheaper than heating it on an electric ring.</li></ul>`,
  method: '<p>Each method: power (kW) × minutes ÷ 60 × the share of time at full power (the % column). Thermostat appliances (ovens, air fryers, slow cookers) and hobs on a simmer don\'t draw full power all the time; the percentages are estimates you can change. Gas appliances use the gas rate; the rest use electricity.</p>',
  related: ['air-fryer-vs-oven', 'christmas-dinner']
}),

// WASHING MACHINE AND DISHWASHER
calcPage({
  calc: byId['washing-machine-and-dishwasher'], crumb: 'Washing machine and dishwasher', script: 'calcs/washing.js',
  title: 'How much does a wash cost? Washing machine and dishwasher calculator UK',
  description: 'Cost per load for washing machines at 20, 30 and 40°C, and whether a dishwasher is cheaper than washing up by hand.',
  h1: 'What does a wash cost, and is the dishwasher cheaper?',
  answer: '<strong>A 40°C wash costs around 15p to 20p in electricity.</strong> Dropping to 30°C cuts the energy by about 38%, according to Which? testing. Dishwasher or washing up is closer than people think: with gas-heated water it\'s roughly a tie, and with an electric immersion the dishwasher wins.',
  photo: 'thumb-laundry', photoAlt: 'Washing machine and towels',
  inputs: `${rateField('rate')}
    <fieldset><legend>Washing machine</legend>
      <div class="form-row">${field('wm-kwh', 'Energy per 40°C wash', 0.7, 'kWh', { step: 0.05, hint: 'Example. Your label shows kWh per 100 cycles; divide by 100' })}${sel('temp', 'Usual temperature', [['1', '40°C', 1], ['0.62', '30°C'], ['0.38', '20°C']])}</div>
      <div class="form-row">${field('wm-n', 'Washes a week', 4, 'washes', { step: 1 })}${field('wm-l', 'Water per wash', 50, 'litres', { step: 1, hint: 'Example; on your label' })}</div></fieldset>
    <fieldset><legend>Dishwasher or washing up</legend>
      <div class="form-row">${field('dw-kwh', 'Dishwasher energy per eco cycle', 0.9, 'kWh', { step: 0.05, hint: 'Example; check your label' })}${field('dw-l', 'Dishwasher water', 10, 'litres', { step: 1 })}</div>
      <div class="form-row">${field('hand-l', 'Hot water to wash the same by hand', 30, 'litres', { step: 1, hint: 'Estimate: two bowls plus rinsing' })}${sel('hand-heat', 'Hot water heated by', [['g', 'Gas boiler', 1], ['e', 'Electric immersion']])}</div>
      <div class="form-row">${field('dw-n', 'Loads a week', 5, 'loads', { step: 1 })}</div></fieldset>
    <fieldset><legend>Water</legend><label class="check"><input type="checkbox" id="metered" checked> I have a water meter</label>
      <div class="form-row">${field('water', 'Water and sewerage', 4.21, '£ per m³', { step: 0.01, hint: 'Thames Water 2026/27 example' })}</div></fieldset>`,
  result: `${head()}<div class="cost-split num"><div><div class="label">Per wash</div><div class="val" data-out="wm">–</div></div><div><div class="label">Laundry per year</div><div class="val" data-out="wm-year">–</div></div></div>
    <div class="result-panel" style="margin-top:12px" data-out="temp-save"></div>
    <h3 style="margin:16px 0 6px;font-size:1rem">Dishes, per load</h3><div class="cost-split num"><div data-box="a"><div class="label">Dishwasher</div><div class="val" data-out="dw">–</div></div><div data-box="b"><div class="label">By hand</div><div class="val" data-out="hand">–</div></div></div>`,
  changes: `<ul><li><strong>Half loads.</strong> Both machines use nearly as much energy half full as full. Wait until they're full.</li><li><strong>Rinsing before the dishwasher.</strong> Rinsing under a hot tap can use more hot water than the machine itself.</li><li><strong>Washing at night.</strong> Only saves money on a time-of-use tariff like Economy 7.</li></ul>`,
  method: '<p>Washing machine: energy per 40°C wash × a temperature factor (30°C uses 62% and 20°C uses 38% of the 40°C energy, from Which? testing) × rate. Washing up: litres of hot water × 4.186 × 40°C rise ÷ 3,600, divided by 85% for a gas boiler, priced at gas or electricity rates. Water cost applies only if you have a meter.</p>',
  sources: ext('https://www.which.co.uk/reviews/washing-machines/article/energy-efficient-washing-machines-aDUNk3I9sAL4', 'Which?: washing at 30°C instead of 40°C cuts energy by 38%, 20°C by 62%') + ext('https://www.thameswater.co.uk/my-account/water-meters/more-information/your-metered-bill', 'Thames Water: metered charges from 1 April 2026'),
  related: ['heated-airer-vs-tumble-dryer', 'shower-cost']
}),

// HEAT PUMP
calcPage({
  calc: byId['heat-pump-worth-it'], crumb: 'Is a heat pump worth it?', script: 'calcs/heat-pump.js', metaNote: 'Install cost and efficiency are estimates you should replace with quotes',
  title: 'Is a heat pump worth it? UK running cost and payback calculator',
  description: 'Compare a heat pump with your gas or oil boiler: running costs at price cap rates, the Boiler Upgrade Scheme grant, and simple payback.',
  h1: 'Is a heat pump worth it?',
  answer: '<strong>On average UK prices, a heat pump costs about the same to run as a gas boiler.</strong> The case is strongest when your boiler needs replacing anyway, when you can drop your gas standing charge, or with a heat pump tariff. The £7,500 grant does most of the work on the upfront cost.',
  photo: 'thumb-heat-pump', photoAlt: 'Air source heat pump outside a brick house',
  inputs: `<fieldset class="rate-field" data-rate="period" data-fuel="electricity"><legend>Which prices?</legend><div class="segmented" role="radiogroup">
      <input type="radio" name="period" id="p-jan" value="next" checked><label for="p-jan">Jan–Mar 2027</label>
      <input type="radio" name="period" id="p-now" value="current"><label for="p-now">Oct–Dec 2026</label>
      <input type="radio" name="period" id="p-own" value="own"><label for="p-own">My own</label></div>
      <div class="own-rate form-row" hidden>${field('period-own-val', 'Electricity', 32.69, 'p/kWh', { step: 0.01, hint: 'A heat pump tariff can be much lower' })}${field('gas-own', 'Gas or oil', 10.96, 'p/kWh', { step: 0.01 })}</div></fieldset>
    <fieldset><legend>Your heating now</legend><div class="form-row">${sel('fuel', 'Fuel', [['gas', 'Mains gas', 1], ['oil', 'Oil or LPG (off the gas grid)']])}${field('use', 'Fuel used a year', 9500, 'kWh', { step: 100, hint: "From your bill. 9,500 is Ofgem's typical gas use" })}</div>
      <div class="form-row">${field('boiler', 'Boiler efficiency', 85, '%', { step: 1 })}${field('scop', 'Heat pump SCOP', 2.8, 'x', { step: 0.1, hint: 'UK average; good installs reach 3.5+' })}</div></fieldset>
    <fieldset><legend>Costs</legend><div class="form-row">${field('install', 'Heat pump installed', 12000, '£', { step: 100, hint: 'Government estimate; use your quote' })}${field('grant', 'Grant', 7500, '£', { step: 100 })}</div>
      <label class="check"><input type="checkbox" id="replacing"> My boiler needs replacing anyway</label>
      <div class="form-row">${field('newboiler', 'Cost of a new boiler', 3700, '£', { step: 100, hint: 'Energy Saving Trust average' })}</div>
      <label class="check"><input type="checkbox" id="disconnect" checked> I'd drop gas completely (no gas standing charge)</label></fieldset>`,
  result: `<span class="tag" data-out="rate-label">Jan–Mar 2027</span><p class="verdict" data-out="verdict">–</p>
    <div class="cost-split num"><div data-box="a"><div class="label">Boiler, per year</div><div class="val" data-out="now">–</div></div><div data-box="b"><div class="label">Heat pump, per year</div><div class="val" data-out="hp">–</div></div></div>
    <div class="result-panel" style="margin-top:14px"><div style="font-size:.8rem;font-weight:700;color:var(--muted)">UPFRONT AND PAYBACK</div><div data-out="pay" style="font-weight:650"></div></div>`,
  changes: `<ul><li><strong>Heat pump tariffs.</strong> Some suppliers sell electricity for heat pumps at well below the cap rate, which can turn a small saving into a large one. Enter it under "My own".</li><li><strong>A good installation.</strong> SCOP depends on design: radiator sizes and flow temperature matter. A SCOP of 3.5 instead of 2.8 cuts running costs by a fifth.</li><li><strong>Off-gas homes.</strong> Oil and LPG homes can get £9,000 until 31 March 2027, and often save more.</li></ul>`,
  method: '<p>Heat delivered = fuel used × boiler efficiency. Heat pump electricity = heat ÷ SCOP. Running cost = kWh × rate, plus the gas standing charge if you keep gas. Upfront = install cost − grant, minus the cost of a new boiler if you need one anyway. Simple payback = upfront ÷ yearly saving; it ignores future price changes, maintenance and borrowing costs.</p>',
  sources: ext('https://www.gov.uk/apply-boiler-upgrade-scheme/what-you-can-get', 'GOV.UK: Boiler Upgrade Scheme, £7,500 for air source heat pumps; £9,000 for eligible oil or LPG homes until March 2027') + ext('https://www.rightmove.co.uk/guides/?p=2759', 'Rightmove: government estimate of around £12,000 for an installed air source heat pump') + ext('https://www.which.co.uk/news/article/heat-pumps-vs-boilers-aGFzZ6o6YtXw', 'Which?: Energy Saving Trust average of £3,700 for a new gas boiler') + ext('https://ovoenergy.com/guides/energy-guides/air-source-heat-pump-efficiency', 'OVO: UK average SCOP of 2.8'),
  related: ['gas-vs-electric-heating', 'solar-panels-worth-it']
}),

// SOLAR
calcPage({
  calc: byId['solar-panels-worth-it'], crumb: 'Are solar panels worth it?', script: 'calcs/solar.js', metaNote: 'Yield, self-use and costs are estimates; use your quote',
  title: 'Are solar panels worth it? UK payback calculator with battery',
  description: 'Estimate solar panel savings, Smart Export Guarantee income and payback in the UK, with and without a home battery.',
  h1: 'Are solar panels worth it?',
  answer: '<strong>On typical figures, solar panels pay for themselves in around 9 to 12 years.</strong> What matters most is how much of the power you use yourself, your export rate and your quote. A battery lets you use more of your own power, but adds cost.',
  photo: 'thumb-solar-home', photoAlt: 'Brick house with solar panels on the roof',
  inputs: `${rateField('rate', { label: 'Electricity you buy' })}
    <fieldset><legend>Your system</legend><div class="form-row">${field('kwp', 'System size', 4, 'kWp', { step: 0.1 })}${sel('region', 'Where you live', [['950', 'South of England'], ['850', 'Midlands and Wales', 1], ['800', 'North of England'], ['750', 'Scotland']])}</div>
      <div class="form-row">${field('yield', 'Generation per kWp', 850, 'kWh a year', { step: 10, hint: 'Estimate; your installer quote will show it' })}${field('cost', 'System cost', 6750, '£', { step: 50, hint: 'Based on £7,600 for 4.5kWp (Energy Saving Trust)' })}</div></fieldset>
    <fieldset><legend>Your home</legend><div class="form-row">${field('use', 'Electricity you use', 2500, 'kWh a year', { step: 50 })}${field('self', 'Share of solar you use yourself', 40, '%', { step: 1, hint: 'Estimate: higher if someone is home in the day' })}</div>
      <div class="form-row">${field('exp', 'Export rate', 12, 'p/kWh', { step: 0.5, hint: 'Deals range from about 4p to 25p' })}</div></fieldset>
    <fieldset><legend>Add a battery?</legend><div class="form-row">${field('bcost', 'Battery cost', 3000, '£', { step: 100, hint: 'Example; use your quote' })}${field('bself', 'Self-use with a battery', 75, '%', { step: 1, hint: 'Estimate' })}</div></fieldset>`,
  result: `<span class="tag" data-out="rate-label">At 26.32p/kWh</span><p class="verdict" data-out="verdict">–</p>
    <div class="cost-split num"><div><div class="label">Panels only, per year</div><div class="val" data-out="a">–</div></div><div><div class="label">With battery, per year</div><div class="val" data-out="b">–</div></div></div>
    <table class="period-table num"><thead><tr><th></th><th>Panels</th><th>+ Battery</th></tr></thead><tbody data-out="table"></tbody></table>`,
  changes: `<ul><li><strong>Export rate.</strong> Rates vary widely, and the best are often only for customers whose supplier installed the panels.</li><li><strong>Daytime use.</strong> Running the washing machine or charging an EV in daylight lifts the share you use yourself.</li><li><strong>Roof.</strong> South-facing and unshaded is best. East-west roofs generate less but spread it across the day.</li></ul>`,
  method: '<p>Generation = system size × generation per kWp. Power you use yourself (capped at your total use) saves the price you would have paid; the rest is exported at your export rate. Payback = cost ÷ yearly value. It ignores panel degradation, inverter replacement and future price changes, so treat it as a guide.</p>',
  sources: ext('https://www.which.co.uk/reviews/solar-panels/article/energy-green-generation/solar-panel-costs-aDxBY2v7kr60', 'Which?: Energy Saving Trust estimate of about £7,600 for a 4.5kWp system; 4kWp generates over 3,000 kWh a year'),
  related: ['heat-pump-worth-it', 'economy-7']
})
];
