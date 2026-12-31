import { calcPage, field, rateField, engineMenu, MPG_SOURCES, MPG_METHOD } from '../lib/layout.mjs';
import { byId } from '../data/calculators.mjs';
import { createRequire } from 'node:module';
const E = createRequire(import.meta.url)('../../assets/js/engine.js');
const MPG = createRequire(import.meta.url)('../../assets/js/tariffs.js').mpg;
const FUEL = createRequire(import.meta.url)('../../assets/js/tariffs.js').fuel;
const EX = E.carCostPerMile({ miles: 8000, mpg: MPG.petrol, pencePerLitre: FUEL.petrol, insurance: 600, tax: 200, servicing: 300, repairs: 250, other: 100, price: 20000, valueLater: 11000, years: 4 }).perMile;
const FUELPM = 4.54609 / MPG.petrol * FUEL.petrol / 100;
// Car allowance: tax bands built from the same 2026/27 rates the take-home pay calculator uses
const NIm = E.TAX.ni.main * 100, NIu = E.TAX.ni.upper * 100, R = E.TAX.ruk, S = E.TAX.scot;
const BANDS = [
  [R[0][1] * 100 + NIm, `Basic rate: ${R[0][1] * 100}% tax + ${NIm}% NI`],
  [R[1][1] * 100 + NIu, `Higher rate: ${R[1][1] * 100}% tax + ${NIu}% NI`, 1],
  [R[1][1] * 150 + NIu, `Earning £100,000 to £125,140: ${R[1][1] * 150}% tax (as you lose your Personal Allowance) + ${NIu}% NI`],
  [R[2][1] * 100 + NIu, `Additional rate: ${R[2][1] * 100}% tax + ${NIu}% NI`],
  [S[2][1] * 100 + NIm, `Scotland, intermediate rate: ${S[2][1] * 100}% tax + ${NIm}% NI`],
  [S[3][1] * 100 + NIu, `Scotland, higher rate: ${S[3][1] * 100}% tax + ${NIu}% NI`],
  [S[4][1] * 100 + NIu, `Scotland, advanced rate: ${S[4][1] * 100}% tax + ${NIu}% NI`],
  [S[4][1] * 150 + NIu, `Scotland, earning £100,000 to £125,140: ${S[4][1] * 150}% tax (as you lose your Personal Allowance) + ${NIu}% NI`],
  [S[5][1] * 100 + NIu, `Scotland, top rate: ${S[5][1] * 100}% tax + ${NIu}% NI`]
];
const INFL = 2;
const gbp = (n) => '£' + Math.round(n).toLocaleString('en-GB');
const TIMES = (() => { const r = EX / FUELPM; return r >= 3.75 ? 'nearly four times' : r >= 3 ? 'more than three times' : r >= 2.75 ? 'nearly three times' : 'more than twice'; })();

const ext = (href, text) => `<li><a href="${href}" rel="noopener">${text}</a></li>`;
const head = (tag = '') => `<span class="tag" data-out="rate-label">${tag}</span><p class="verdict" data-out="verdict">–</p>`;
const sel = (id, label, opts, hint = '') => `<div><label for="${id}">${label}</label><select id="${id}">${opts.map(([v, t, s]) => `<option value="${v}"${s ? ' selected' : ''}>${t}</option>`).join('')}</select>${hint ? `<p class="hint field-hint">${hint}</p>` : ''}</div>`;

const pages6Extra = [];
export const pages6 = [

// NEW BOILER
calcPage({
  calc: byId['new-boiler'], photo: 'thumb-new-boiler', photoAlt: 'A white combi boiler on a navy kitchen wall above a radiator', crumb: 'Is a new boiler worth it?', script: 'calcs/boiler.js',
  title: 'Is a new boiler worth it? Boiler replacement savings and payback calculator UK | How Much Actually?',
  description: 'Work out what a new A-rated gas boiler would save on your gas bill compared with your old one, and how many years it takes to pay for itself.',
  h1: 'Is a new boiler worth it?',
  answer: "<strong>If your boiler is old and G-rated, a new one can cut your gas use by nearly a quarter. But at around £3,700 fitted, it rarely pays for itself quickly on savings alone.</strong> Most people replace a boiler when it breaks or keeps needing repairs. If yours was fitted since about 2005, it's probably a condensing boiler already, and the saving will be much smaller. Put in your gas use and your boiler's rating to see your own figures.",
  inputs: `${rateField('rate', { label: 'Your gas price', fuel: 'gas' })}
    <fieldset><legend>Your gas use</legend>
      <div class="form-row">${field('g', 'Gas used a year', 9500, 'kWh', { step: 100, hint: "Your annual statement shows this. 9,500 kWh is Ofgem's figure for a typical home" })}</div></fieldset>
    <fieldset><legend>Your boiler now</legend>
      <div class="form-row">${sel('old', 'Its efficiency rating', [['70', 'G: 70% or less', 1], ['72', 'F: 70% to 74%'], ['76', 'E: 74% to 78%'], ['80', 'D: 78% to 82%'], ['84', 'C: 82% to 86%'], ['88', 'B: 86% to 90%'], ['90', 'A: 90% or more']], "It's on the boiler's label or in the manual. Most boilers fitted before about 2005 are non-condensing and rated G")}${field('repairs', 'Repairs you expect on it', 0, '£ a year', { step: 25, hint: "Leave at 0 if it's working fine" })}</div>
      <label class="check"><input type="checkbox" id="broken"> It's broken, or has to be replaced anyway</label></fieldset>
    <fieldset><legend>The new boiler</legend>
      <div class="form-row">${field('neweff', 'Efficiency', 92, '%', { step: 1, hint: 'A-rated boilers are over 90%' })}${field('cost', 'Price, fitted', 3700, '£', { step: 100, hint: "The Energy Saving Trust's typical cost for a routine replacement. Get three quotes for yours" })}</div></fieldset>`,
  result: `${head()}<div class="cost-split num"><div><div class="label">Saving a year</div><div class="val" data-out="save">–</div></div><div><div class="label">Pays for itself in</div><div class="val" data-out="payback">–</div></div></div>
    <table class="period-table num"><thead><tr><th scope="col"><span class="sr-only">Measure</span></th><th scope="col">Old boiler</th><th scope="col">New boiler</th></tr></thead><tbody data-out="table"></tbody></table>
    <p class="result-note" data-out="note"></p>`,
  changes: `<ul><li>New heating controls make a difference too. A programmer, room thermostat and thermostatic radiator valves (TRVs) let you heat only the rooms you use, when you use them.</li><li>A condensing boiler only reaches its best efficiency when the water coming back from the radiators is cool enough. Ask your installer to set the flow temperature low, often around 55°C or below. It costs nothing.</li><li>If your boiler was fitted since 2018, it meets newer standards and is probably already fairly efficient, so replacing it early is unlikely to pay.</li><li>If you're replacing it anyway, it's worth comparing a heat pump. The Boiler Upgrade Scheme gives £7,500 towards one in England and Wales, but nothing towards a gas boiler.</li></ul>`,
  method: "<p>Your home needs the same amount of heat whichever boiler makes it. We take the gas you use now and multiply it by your old boiler's efficiency to get that heat. Then we divide by the new boiler's efficiency to get the gas it would use, and multiply the difference by your gas price. For the payback, we divide the price of the new boiler by the yearly saving plus any repairs you'd avoid. We use the middle of each efficiency band, and 70% for a G-rated boiler, so we don't overstate the saving.</p>",
  sources: ext('https://www.rightmove.co.uk/guides/?p=3807', "Rightmove: installing an energy-efficient boiler (reports the Energy Saving Trust's £3,700 typical replacement cost)") + ext('https://www.britishgas.co.uk/heating/guides/boiler-efficiency.html', 'British Gas: boiler efficiency ratings, A (over 90%) to G (under 70%)') + ext('https://assets.publishing.service.gov.uk/government/uploads/system/uploads/attachment_data/file/587340/DECC_factsheet_11.11.16_BOILER_LOCKED.pdf', 'UK Government: condensing boilers became the norm from 2005') + ext('https://www.which.co.uk/reviews/boilers/article/boiler-energy-efficiency', 'Which?: boiler energy efficiency, and boilers fitted since 2018') + ext('https://www.gov.uk/apply-boiler-upgrade-scheme/what-you-can-get', 'gov.uk: Boiler Upgrade Scheme grants'),
  faq: [['Is it worth replacing a boiler that still works?', "Usually only if it's old and G-rated, or it keeps breaking down. A newer condensing boiler saves much less, so the payback can run past the boiler's own working life. Most people get the best value by replacing it when it fails, and planning ahead so they aren't rushed into a quote."], ['How do I find my boiler\'s efficiency?', "Look for the energy label on the boiler or in its manual, or search the make and model online. As a rule of thumb, boilers fitted before about 2005 are usually non-condensing and around 70% efficient or less. Condensing boilers have a plastic pipe that drips water outside."], ['Can I get a grant for a new gas boiler?', "Not through the Boiler Upgrade Scheme, which only covers heat pumps and biomass boilers. Some households on low incomes or certain benefits can get help with heating. Check gov.uk's energy efficiency grants page to see what's available where you live."], ['Should I get a heat pump instead?', "If your boiler needs replacing anyway, it's worth comparing. A heat pump costs more to fit, but the £7,500 grant closes much of the gap, and it can cost less to run. Use our heat pump calculator with the same gas figure."]],
  related: ['heat-pump-worth-it', 'gas-vs-electric-heating']
}),

// CAR COST PER MILE
calcPage({
  calc: byId['car-cost-per-mile'], photo: 'thumb-petrol-pump', photoAlt: 'Someone filling up a car at a petrol pump', crumb: 'Car cost per mile', script: 'calcs/car-mile.js', areaBar: false, explain: false,
  meta: '<span>Car tax and mileage rates for 2026/27</span><span>Your own figures</span>',
  title: 'What does my car cost per mile? UK car running cost calculator | How Much Actually?',
  description: 'Add up fuel or charging, insurance, car tax, servicing, repairs and the value your car loses each year, then see the real cost per mile and per month.',
  h1: 'What does my car cost a mile?',
  answer: `<strong>Usually far more than the fuel.</strong> For a petrol car doing 8,000 miles a year at ${FUEL.petrol}p a litre, fuel is about ${Math.round(FUELPM * 100)}p a mile. Add insurance, tax, servicing, repairs and the value the car loses each year, and our example below comes to about ${Math.round(EX * 100)}p a mile, ${TIMES} as much. Put in your own figures to see yours, and compare it with the 55p a mile HMRC allows for work journeys.`,
  inputs: `<fieldset><legend>Your driving</legend>
      <div class="form-row">${sel('own', 'The car is', [['owned', 'My own car', 1], ['lease', 'A lease car']], 'For a lease, we set car tax, servicing, repairs and finance interest to £0, as most personal leases include the tax and the cost of the car is in your payments. Add them back if your lease doesn\'t cover them')}</div>
      <div class="form-row">${field('miles', 'Miles a year', 8000, 'miles', { step: 500 })}${sel('ftype', 'Your car runs on', [['petrol', 'Petrol', 1], ['diesel', 'Diesel'], ['e', 'Electricity']])}</div>
      <div data-show="petrol diesel" style="margin-bottom:14px">${engineMenu()}</div>
      <div class="form-row" data-show="petrol diesel">${field('mpg', 'Real-world fuel economy', MPG.petrol, 'mpg', { step: 1, hint: "Your trip computer gives a truer figure than the brochure" })}${field('ppl', 'Fuel price', FUEL.petrol, 'p/litre', { step: 0.1, hint: 'Our starting figure. Change it to what you pay at the pump' })}</div>
      <div data-show="e" hidden>
        <div class="form-row">${field('mpk', 'Efficiency', 3.5, 'miles/kWh', { step: 0.1 })}${field('ppk', 'Average charging price', 26.32, 'p/kWh', { step: 0.01, hint: 'Your home price, or less on an EV tariff. Public chargers cost more' })}</div></div></fieldset>
    <fieldset><legend>Each year</legend>
      <p class="hint" style="margin-top:0">Our starting figures are only examples, apart from car tax. Swap in your own.</p>
      <div class="form-row">${field('ins', 'Insurance', 600, '£', { step: 25 })}${field('tax', 'Car tax', 200, '£', { step: 5, hint: 'The standard rate from April 2026. Add £440 if the car cost over £40,000 new (£50,000 for electric) and is two to six years old' })}</div>
      <div class="form-row">${field('serv', 'Servicing and MOT', 300, '£', { step: 25 })}${field('rep', 'Tyres and repairs', 250, '£', { step: 25 })}</div>
      <div class="form-row">${field('fin', 'Finance interest', 0, '£', { step: 25, hint: 'Only the interest part of any loan or PCP payments' })}${field('oth', 'Everything else', 100, '£', { step: 25, hint: 'Breakdown cover, parking, car washes' })}</div></fieldset>
    <fieldset><legend>Car allowance</legend>
      <p class="hint" style="margin-top:0">If your employer pays you a car allowance, it's taxed like the rest of your pay. Leave it at 0 if you don't get one.</p>
      <div class="form-row">${field('allow', 'Car allowance', 0, '£ a month', { step: 25, hint: 'Before tax, as it shows on your payslip' })}${sel('band', 'Your top rate of tax', BANDS.map(([v, t, s]) => [String(v), t, s]), 'The rate you pay on the top slice of your pay. Rates for 2026/27')}</div></fieldset>
    <fieldset data-lease hidden><legend>Your lease</legend>
      <div class="form-row three">${field('l-up', 'Upfront payment', 2700, '£', { step: 100, hint: 'Often called the initial rental' })}${field('l-mon', 'Monthly payment', 300, '£', { step: 5 })}${field('l-term', 'Length of lease', 36, 'months', { step: 6 })}</div></fieldset>
    <fieldset data-owned><legend>The value it loses</legend>
      <div class="form-row three">${field('price', 'What you paid', 20000, '£', { step: 500 })}${field('worth', 'What it\'ll be worth', 11000, '£', { step: 500, hint: 'When you sell it. Your best guess' })}${field('years', 'Years you\'ll keep it', 4, 'years', { step: 1 })}</div></fieldset>`,
  result: `${head('Per mile')}<div class="cost-split num"><div><div class="label">Per mile</div><div class="val" data-out="mile">–</div></div><div><div class="label">Per month</div><div class="val" data-out="month">–</div></div></div>
    <h2 class="side-h">Where the money goes, a year</h2><ul class="bars num" data-out="bars" style="margin-top:14px"></ul><div class="result-panel" style="margin-top:14px" data-out="allow" hidden></div><p class="result-note" data-out="note"></p>`,
  changes: `<ul><li>A car allowance counts as pay, so it can push part of your income into a higher tax band, and it may count towards things like your pension and the High Income Child Benefit Charge. Our <a href="../../money/take-home-pay-calculator/">take-home pay calculator</a> shows the full effect.</li><li>For a lease car, we spread the upfront payment over the lease and add the monthly payments, which usually start a month later. Charges for extra miles or damage when it goes back would come on top.</li><li>Lost value is usually the biggest single cost for a newer car, and the smallest for an old one. Keeping a car longer spreads it over more years.</li><li>Driving more miles lowers the cost per mile, because insurance, tax and lost value are spread more thinly. It doesn't lower the total.</li><li>Insurance varies hugely with your age, address and car. Shop around at renewal rather than letting it roll over.</li><li>Electric cars pay the same £200 standard car tax as petrol and diesel ones from the second year, and their expensive car supplement starts at £50,000 rather than £40,000.</li></ul>`,
  method: "<p>For petrol or diesel, we divide your miles by the miles per gallon, turn gallons into litres (4.546 to the gallon) and multiply by the price per litre. For electric, we divide your miles by the miles per kWh and multiply by your charging price. Lost value is what you paid minus what it'll be worth, spread over the years you keep it. We add the other yearly costs you give us, then divide the total by your miles.</p>" + MPG_METHOD,
  sources: ext('https://www.gov.uk/dvla/electricvehicletax', 'gov.uk: car tax for electric cars, standard rate £200') + ext('https://www.which.co.uk/reviews/new-and-used-cars/article/car-tax-explained-aqnPf4D3c26Y', 'Which?: car tax explained, including the £440 expensive car supplement') + ext('https://www.litrg.org.uk/tax-guides/employment/employment-benefits-and-expenses/what-if-i-use-my-own-car-business-purposes', 'LITRG: approved mileage rates for 2026/27 (55p, then 25p after 10,000 miles)') + MPG_SOURCES.map((s) => ext(...s)).join(''),
  faq: [['What is the 55p a mile rate?', "It's HMRC's approved mileage rate for using your own car or van for work, for the 2026/27 tax year. Your employer can pay you up to 55p a mile for the first 10,000 business miles, and 25p after that, without tax. If they pay less, you can claim tax relief on the difference. It doesn't cover your commute."], ['Why is my cost per mile so much higher than the fuel?', "Because most of the cost of owning a car doesn't depend on how far you drive. Insurance, tax and the value the car loses each year are there even if it sits on the drive. Fuel is often less than half the total."], ['Is it cheaper to run an older car?', "Often, because an older car loses less value each year. But repairs tend to go up, and older cars usually use more fuel. Put both cars into the calculator to compare them."], ['Does this include my car loan payments?', "Not the whole payment, because most of it pays for the car itself, which we count as lost value. Only add the interest part, so it isn't counted twice."]],
  related: ['ev-vs-petrol', 'lease-pcp-buy']
})
];

// SAVINGS AND PENSION GROWTH
const G = (o) => E.savingsGrowth({ growthPct: 5, feePct: 0.5, ...o });
const g35 = G({ monthly: 100, years: 35 }), g25 = G({ monthly: 100, years: 25 });
pages6Extra.push(calcPage({
  calc: byId['savings-growth'], crumb: 'Savings and pension growth', script: 'calcs/growth.js', areaBar: false, explain: false,
  meta: '<span>Your own figures</span><span>Tax relief and pension rules for 2026/27</span>',
  title: 'Compound interest calculator: what could my savings or pension grow to? UK | How Much Actually?',
  description: 'See how regular saving grows with compound interest, pension tax relief and employer contributions, after charges and inflation. Compare starting now with starting later.',
  h1: 'What could my savings or pension grow to?',
  answer: `<strong>More than you might expect, if you give it time.</strong> Putting £100 a month away for 35 years, growing at an example 5% a year with 0.5% charges, could build about ${gbp(g35.pot)} from ${gbp(g35.paid)} paid in. Start ten years later and it's about ${gbp(g25.pot)}. That's compound growth: your money earns growth, then that growth earns more. These are examples, not promises. Investments can fall as well as rise.`,
  photo: 'thumb-savings-jar', photoAlt: 'A glass jar full of pound coins next to an open notebook',
  inputs: `<fieldset><legend>What you're saving into</legend>
      <div class="form-row">${sel('kind', "It's going into", [['pension', 'A pension', 1], ['save', 'Savings or an ISA']])}${sel('trate', 'Your top rate of tax', [['20', 'Basic rate (20%)', 1], ['40', 'Higher rate (40%)'], ['45', 'Additional rate (45%)']], 'For pensions only. Higher-rate relief is claimed back through Self Assessment')}</div></fieldset>
    <fieldset><legend>What goes in</legend>
      <div class="form-row">${field('start', 'Already saved', 0, '£', { step: 500 })}${field('monthly', 'You put in each month', 100, '£', { step: 10, hint: 'For a workplace pension, the amount taken from your pay' })}</div>
      <div class="form-row" data-show="pension">${field('employer', 'Your employer adds each month', 0, '£', { step: 10, hint: 'Your payslip shows it. By law it must be at least 3% of your pay between £6,240 and £50,270' })}</div></fieldset>
    <fieldset><legend>How long, and how it grows</legend>
      <div class="form-row">${field('age', 'Your age now', 30, 'years', { step: 1 })}${field('until', 'Age you want it by', 65, 'years', { step: 1 })}</div>
      <div class="form-row">${field('growth', 'Growth a year', 5, '%', { step: 0.5, min: -10, hint: 'An example, not a forecast. Cash savings pay less, and investments can fall as well as rise' })}${field('fee', 'Charges a year', 0.5, '%', { step: 0.05, hint: 'Workplace pension default funds are capped at 0.75%' })}</div>
      <label class="check"><input type="checkbox" id="real" checked> Show it in today's money (allowing for ${INFL}% inflation a year)</label></fieldset>`,
  result: `${head('By age 65')}<div class="cost-split num"><div><div class="label">Your pot could be</div><div class="val" data-out="pot">–</div></div><div><div class="label">It cost you</div><div class="val" data-out="paid">–</div></div></div>
    <div class="growth-chart" data-out="chart" aria-hidden="true"></div>
    <table class="period-table num"><tbody data-out="table"></tbody></table>
    <div class="result-panel" style="margin-top:14px" data-out="later"></div><p class="result-note" data-out="note"></p>`,
  changes: `<ul><li>New to this? Our guide, <a href="../../guides/compound-interest-start-early/">The power of compound interest</a>, explains how it works in plain English.</li><li>Growth is never smooth. Investments go up and down, sometimes a lot, and can fall in value. Over long periods shares have usually grown faster than cash, but there's no guarantee, and past growth doesn't tell you what will happen next.</li><li>Charges matter more than they look. Half a percent a year doesn't sound much, but it comes off every year, including off the growth from earlier years.</li><li>Inflation shrinks what money will buy. That's why we show the result in today's money by default. Untick it to see the actual number you might see on a statement.</li><li>Tax relief on pensions is set by the government and can change. So can the age you can take your pension, which is due to rise from 55 to 57 in April 2028.</li><li>This is a guide, not advice. If you'd like help deciding, MoneyHelper's free pensions guidance is a good place to start.</li></ul>`,
  method: `<p>We work month by month. Each month, your pot grows by a twelfth of the yearly rate (after charges, worked out so twelve months add up to the yearly figure), then your payments go in. For a pension, the government adds basic-rate tax relief at source, so every £80 you pay becomes £100 in your pot. If you pay tax at a higher rate, you can claim the rest back, so we take that off what it costs you. Your employer's payments go straight in. For today's money, we divide each year's figures by ${INFL}% inflation a year, the Bank of England's target. We don't count tax on what you take out, which depends on how and when you do it.</p>`,
  sources: ext('https://www.gov.uk/tax-on-your-private-pension/pension-tax-relief', 'gov.uk: tax relief on private pension contributions') + ext('https://www.litrg.org.uk/pensions/paying-pensions/pensions-auto-enrolment-workplace-pensions/pensions-auto-enrolment-contributions', 'LITRG: auto-enrolment minimum contributions and qualifying earnings for 2026/27') + ext('https://www.gov.uk/government/publications/the-charge-cap-guidance-for-trustees-and-managers-of-occupational-schemes/the-charge-cap-guidance-for-trustees-and-managers-of-occupational-schemes', 'gov.uk: the 0.75% charge cap on default funds') + ext('https://www.bankofengland.co.uk/monetary-policy/inflation', 'Bank of England: the 2% inflation target') + ext('https://www.moneyhelper.org.uk/en/pensions-and-retirement', 'MoneyHelper: free pensions guidance'),
  faq: [['What is compound interest?', "It's growth on your growth. If £1,000 grows by 5%, you have £1,050. Next year, the 5% is on £1,050, not £1,000, so you gain £52.50. The amounts are small at first, but over decades the growth on earlier growth becomes the biggest part of the pot."], ['Is 5% a year realistic?', "It's only an example. Cash savings have often paid much less than that, and shares have sometimes done much better and sometimes fallen sharply. Try a few different rates, including a low one, to see the range."], ['Why does a pension grow faster than an ISA here?', "Because of tax relief and your employer. Every £80 you pay into a pension becomes £100 before any growth, and your employer adds more. You pay tax on most of what you take out later, but you can usually take 25% tax-free."], ['Should I pay into a pension or an ISA?', "It depends on you, including when you'll need the money, because you can't usually touch a pension until your late 50s. If your employer matches extra payments, that's usually hard to beat. This calculator shows the numbers. For help deciding, MoneyHelper's guidance is free."]],
  related: ['pay-rise', 'mortgage-overpay']
}));

pages6.push(...pages6Extra);
