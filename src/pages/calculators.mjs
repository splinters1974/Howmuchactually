import { calcPage, rateField, field, periodTable } from '../lib/layout.mjs';
import { byId } from '../data/calculators.mjs';

const resultHead = (tag = 'At 26.32p/kWh') => `<span class="tag" data-out="rate-label">${tag}</span><p class="verdict" data-out="verdict">–</p>`;
const ext = (href, text) => `<li><a href="${href}" rel="noopener">${text}</a></li>`;

export const pages = [

// 1. APPLIANCE
calcPage({
  calc: byId['appliance-running-costs'], crumb: 'Appliance running costs', script: 'calcs/appliance.js',
  title: 'Appliance running cost calculator UK | How Much, Actually?',
  description: 'Work out what any appliance costs to run per hour, day, month and year from its watts, using current and January 2027 UK electricity rates.',
  h1: 'What does any appliance cost to run?',
  answer: '<strong>Watts ÷ 1,000 × hours × your unit rate.</strong> A 2kW heater for 4 hours uses 8 kWh, which is £2.11 at 26.32p. Pick an appliance or type the watts from its label.',
  photo: 'photo-kitchen-720', photoAlt: 'Kitchen with a red kettle, oven and fridge',
  inputs: `${rateField('rate')}
    <fieldset><legend>Your appliance</legend>
      <label for="preset">Start from</label>
      <select id="preset" data-preset>
        <option value="3000|0.25|7">Kettle (3,000W)</option>
        <option value="900|0.2|7">Microwave (900W)</option>
        <option value="2000|1|5">Electric oven (2,000W)</option>
        <option value="100|4|7">TV (100W)</option>
        <option value="150|2|5">Games console (150W)</option>
        <option value="60|6|5">Laptop (60W)</option>
        <option value="250|4|5">Desktop PC (250W)</option>
        <option value="2000|1|5">Hair dryer (2,000W)</option>
        <option value="1200|1|3">Iron (1,200W)</option>
        <option value="9000|0.25|7">Electric shower (9,000W)</option>
        <option value="2000|4|7" selected>Electric heater (2,000W)</option>
        <option value="custom">Something else</option>
      </select>
      <div class="form-row three" style="margin-top:14px">
        ${field('watts', 'Power', 2000, 'W', { step: 10, hint: 'On the label or plug' })}
        ${field('hours', 'Hours a day', 4, 'hrs', { step: 0.25 })}
        ${field('days', 'Days a week', 7, 'days', { step: 1 })}
      </div>
    </fieldset>`,
  result: `${resultHead()}${periodTable(['Cost'])}<p class="hint" style="margin-top:12px" data-out="kwh"></p>`,
  changes: `<ul><li><strong>Thermostats.</strong> Fridges, ovens, heaters and irons switch on and off to hold temperature, so they use less than full power over time. Treat this as an upper estimate for those.</li><li><strong>Standby.</strong> A few watts left on all year adds up. 5W on standby for a year is about 44 kWh.</li><li><strong>Energy labels.</strong> Fridges and freezers show kWh per year on the label, which beats any watts-based estimate.</li></ul>`,
  method: '<p>Energy (kWh) = power (W) ÷ 1,000 × hours. Cost = energy × unit rate. Months are 52 weeks ÷ 12. We assume full rated power, which is the most it will draw.</p>',
  faq: [['How do I find the wattage?', 'Look for a W or kW figure on the rating plate, the plug or the manual. If it shows a range, use the higher number for a worst case.'], ['Is standby worth worrying about?', 'Individually, rarely. A device on 5W standby all year costs around £12 at 26.32p. Ten of them is more like £120.']],
  related: ['home-running-costs', 'electric-heater-running-costs']
}),

// 2. ELECTRIC HEATER
calcPage({
  calc: byId['electric-heater-running-costs'], crumb: 'Electric heater running costs', script: 'calcs/heater.js',
  title: 'How much does an electric heater cost to run? UK calculator',
  description: 'Running costs for 1kW, 2kW and 3kW electric heaters per hour, day and winter, at current and January 2027 UK rates.',
  h1: 'How much does an electric heater cost to run?',
  answer: '<strong>A 2kW heater costs about 53p an hour at the October to December cap, and 65p from 1 January.</strong> Every plug-in electric heater turns 1 kWh into 1 kWh of heat, so the type matters less than its wattage and how long it runs.',
  photo: 'thumb-thermostat', photoAlt: 'Hand adjusting a wall thermostat',
  inputs: `${rateField('rate')}
    <fieldset><legend>Your heater</legend>
      <label for="type">Type</label>
      <select id="type" data-preset>
        <option value="2000">Fan heater (2kW)</option>
        <option value="1500">Oil-filled radiator (1.5kW)</option>
        <option value="2000">Convector heater (2kW)</option>
        <option value="1200">Halogen heater (1.2kW)</option>
        <option value="600">Infrared panel (600W)</option>
        <option value="3000">Large fan heater (3kW)</option>
      </select>
      <div class="form-row three" style="margin-top:14px">
        ${field('watts', 'Power', 2000, 'W', { step: 50 })}
        ${field('hours', 'Hours a day', 4, 'hrs', { step: 0.5 })}
        ${field('days', 'Days a week', 7, 'days', { step: 1 })}
      </div>
      <div class="form-row">
        ${field('weeks', 'Weeks of heating', 26, 'weeks', { step: 1, hint: 'Roughly October to March' })}
      </div>
      <label class="check"><input type="checkbox" id="thermo"> It has a thermostat that switches it on and off</label>
      <p class="hint" style="margin:0">We'll assume it runs at full power 60% of the time. That's an estimate: real figures depend on the room and the weather.</p>
    </fieldset>`,
  result: `${resultHead()}<div class="cost-split num"><div><div class="label">Per hour</div><div class="val" data-out="hour">–</div></div><div><div class="label">This winter</div><div class="val" data-out="season">–</div></div></div>${periodTable(['Cost'])}`,
  changes: `<ul><li><strong>A thermostat.</strong> Once the room is warm, a thermostat cuts power. In a well-insulated room that can be a big saving.</li><li><strong>Gas central heating.</strong> Gas costs about a third as much per kWh as electricity. Heating one small room electrically can still win if it lets you leave the rest of the house cold. <a href="../gas-vs-electric-heating/">Compare them</a>.</li><li><strong>Oil-filled vs fan.</strong> Oil-filled radiators hold heat and feel gentler, but they don't make heat any cheaper.</li></ul>`,
  method: '<p>Energy = power (kW) × hours × duty cycle. Duty is 100% unless you tick the thermostat box, then 60% (estimated). Winter cost = daily cost × days a week × weeks of heating.</p>',
  faq: [['What is the cheapest electric heater to run?', 'The one with the lowest wattage that still keeps you warm, run for the fewest hours. All plug-in resistive heaters are equally efficient at turning electricity into heat.'], ['Is an oil-filled radiator cheaper than a fan heater?', 'Not per kWh. A 1.5kW oil-filled radiator costs less per hour than a 2kW fan heater only because it draws less power, and it may take longer to warm the room.']],
  related: ['gas-vs-electric-heating', 'electric-blanket-vs-heating']
}),

// 3. GAS VS ELECTRIC
calcPage({
  calc: byId['gas-vs-electric-heating'], crumb: 'Gas vs electric heating', script: 'calcs/gas-vs-electric.js',
  title: 'Gas vs electric heating: which is cheaper? UK calculator',
  description: 'Compare the cost of a kWh of heat from a gas boiler, a plug-in electric heater and a heat pump, and test heating one room versus the whole house.',
  h1: 'Is gas or electric heating cheaper?',
  answer: '<strong>Per unit of heat, a gas boiler or a heat pump costs well under half as much as a plug-in electric heater.</strong> But heating one room electrically can still beat heating the whole house with gas. It comes down to how much of the house you need warm.',
  photo: 'thumb-heat-pump', photoAlt: 'Air source heat pump outside a brick house',
  inputs: `<fieldset class="rate-field" data-rate="period" data-fuel="electricity"><legend>Which prices?</legend>
      <div class="segmented" role="radiogroup">
        <input type="radio" name="period" id="p-now" value="current" checked><label for="p-now">Oct–Dec 2026</label>
        <input type="radio" name="period" id="p-jan" value="next"><label for="p-jan">Jan–Mar 2027</label>
        <input type="radio" name="period" id="p-own" value="own"><label for="p-own">My own</label>
      </div>
      <div class="own-rate form-row" hidden>
        ${field('period-own-val', 'Electricity', 26.32, 'p/kWh', { step: 0.01 })}
        ${field('gas-own', 'Gas', 7.97, 'p/kWh', { step: 0.01 })}
      </div>
    </fieldset>
    <fieldset><legend>Efficiency</legend>
      <div class="form-row">
        ${field('boiler', 'Gas boiler', 85, '%', { step: 1, hint: 'Typical in real homes' })}
        ${field('scop', 'Heat pump SCOP', 2.8, 'x', { step: 0.1, hint: 'UK average; good installs reach 3.5+' })}
      </div>
    </fieldset>
    <fieldset><legend>One room or the whole house?</legend>
      <div class="form-row">
        ${field('room', 'Plug-in heater for one room', 2, 'kW', { step: 0.1 })}
        ${field('house', 'Whole-house heat needed', 6, 'kW', { step: 0.5, hint: 'Estimate: a typical semi on a cold day' })}
      </div>
      <div class="form-row">${field('hours', 'Hours a day', 5, 'hrs', { step: 0.5 })}</div>
    </fieldset>`,
  result: `<span class="tag" data-out="rate-label">Oct–Dec 2026</span>
    <h3 style="margin:10px 0 6px;font-size:1rem">Cost of 1 kWh of heat</h3>
    <ul class="bars num" data-out="perkwh"></ul>
    <h3 style="margin:18px 0 6px;font-size:1rem">Your scenario, per day</h3>
    <ul class="bars num" data-out="scenario"></ul>
    <p class="verdict" style="font-size:1.08rem;margin-top:14px" data-out="verdict">–</p>`,
  changes: `<ul><li><strong>Room size and insulation.</strong> A draughty room needs more than 2kW to stay warm, which moves the maths towards central heating.</li><li><strong>Smart radiator valves.</strong> Turning off radiators in empty rooms cuts whole-house gas use, closing the gap with one-room heating.</li><li><strong>Heat pump tariffs.</strong> Cheaper overnight or heat-pump-specific electricity rates can make heat pumps much cheaper than gas.</li></ul>`,
  method: '<p>Cost of 1 kWh of heat = fuel price ÷ efficiency. Gas boilers turn roughly 85% of the gas into heat. Plug-in heaters turn 100% of electricity into heat. Heat pumps move heat from outside, delivering several kWh of heat per kWh of electricity (the SCOP). Scenario cost = heat needed (kW) × hours ÷ efficiency × price. Whole-house heat demand varies hugely; replace the 6kW estimate if you know yours.</p>',
  sources: ext('https://octopus.energy/heat-pump-hub/', 'Octopus Energy: typical UK gas boiler efficiency of 85%') + ext('https://ovoenergy.com/guides/energy-guides/air-source-heat-pump-efficiency', 'OVO: UK average heat pump SCOP of 2.8'),
  faq: [['Is it cheaper to heat one room with an electric heater?', 'Often yes, if the rest of the house can stay cold. Per kWh of heat, electricity costs far more, but you buy far fewer kWh.'], ['Are heat pumps cheaper to run than gas boilers?', 'On these default numbers, slightly cheaper per kWh of heat at January prices. With a better SCOP or a heat pump tariff, the gap widens.']],
  related: ['electric-heater-running-costs', 'electric-blanket-vs-heating']
}),

// 4. BLANKET VS HEATING
calcPage({
  calc: byId['electric-blanket-vs-heating'], crumb: 'Electric blanket vs heating', script: 'calcs/blanket.js',
  title: 'Electric blanket vs heating: running cost calculator UK',
  description: 'Compare the cost of an electric blanket or heated throw with heating the room, per night and over a winter.',
  h1: 'Electric blanket or heating the room?',
  answer: '<strong>A 100W electric blanket costs about 8p for three hours.</strong> A 2kW heater for the same three hours costs around £1.58, twenty times as much. Warming you is far cheaper than warming the air around you.',
  photo: 'photo-home-heating-720', photoAlt: 'Living room with a knitted throw on the sofa and a radiator',
  inputs: `${rateField('rate')}
    <fieldset><legend>Electric blanket or throw</legend>
      <div class="form-row">${field('bw', 'Power', 100, 'W', { step: 5, hint: 'Usually 60W to 150W' })}${field('bh', 'Hours a night', 3, 'hrs', { step: 0.5 })}</div>
    </fieldset>
    <fieldset><legend>Heating the room instead</legend>
      <div class="form-row">${field('hw', 'Heater power', 2000, 'W', { step: 50 })}${field('hh', 'Hours a night', 3, 'hrs', { step: 0.5 })}</div>
    </fieldset>
    <fieldset><legend>How often</legend>
      <div class="form-row">${field('nights', 'Nights a week', 7, 'nights', { step: 1 })}${field('weeks', 'Weeks of winter', 20, 'weeks', { step: 1 })}</div>
    </fieldset>`,
  result: `${resultHead()}<div class="cost-split num"><div data-box="a"><div class="label">Blanket, per night</div><div class="val" data-out="a">–</div></div><div data-box="b"><div class="label">Heater, per night</div><div class="val" data-out="b">–</div></div></div>${periodTable(['Blanket', 'Heater'])}`,
  changes: `<ul><li><strong>You still need a warm house.</strong> Blankets suit sitting or sleeping, but a cold house brings damp and health risks, especially for older people and young children.</li><li><strong>Gas heating.</strong> If the room is heated by gas, the gap is smaller. <a href="../gas-vs-electric-heating/">Compare gas and electric</a>.</li></ul>`,
  method: '<p>Each cost = power (kW) × hours × unit rate. Blankets and throws have controllers and may draw less than full power on lower settings, so the blanket figure is an upper estimate.</p>',
  faq: [['Is it safe to leave an electric blanket on all night?', 'Only if the manufacturer says it is designed for all-night use. Check the label, and replace blankets older than 10 years or with worn wiring.']],
  related: ['electric-heater-running-costs', 'home-running-costs']
}),

// 5. AIRER VS DRYER
calcPage({
  calc: byId['heated-airer-vs-tumble-dryer'], crumb: 'Heated airer vs tumble dryer', script: 'calcs/drying.js',
  title: 'Heated airer vs tumble dryer: cost to dry a load UK',
  description: 'Compare the cost per load of a heated airer, vented, condenser and heat pump tumble dryers and a dehumidifier.',
  h1: 'Heated airer or tumble dryer: which is cheaper?',
  answer: '<strong>A heated airer is usually cheapest per load, then a heat pump dryer.</strong> Vented and condenser dryers cost roughly twice as much as a heat pump dryer. Speed and space matter too, so we show all five side by side.',
  photo: 'thumb-laundry', photoAlt: 'Washing machine and a basket of towels',
  inputs: `${rateField('rate')}
    <fieldset><legend>Heated airer</legend><div class="form-row">${field('aw', 'Power', 250, 'W', { step: 10, hint: 'Typically 200W to 300W' })}${field('ah', 'Hours per load', 6, 'hrs', { step: 0.5 })}</div></fieldset>
    <fieldset><legend>Tumble dryers: energy per full load</legend><div class="form-row three">${field('vent', 'Vented', 5.3, 'kWh', { step: 0.1 })}${field('cond', 'Condenser', 5.2, 'kWh', { step: 0.1 })}${field('hp', 'Heat pump', 2.2, 'kWh', { step: 0.1 })}</div><p class="hint" style="margin:0">Examples for a 9kg machine. Your energy label shows yours.</p></fieldset>
    <fieldset><legend>Dehumidifier</legend><div class="form-row">${field('dw', 'Power', 220, 'W', { step: 10 })}${field('dh', 'Hours per load', 7, 'hrs', { step: 0.5 })}</div></fieldset>
    <fieldset><legend>Extra heating when drying indoors</legend>
      <p class="hint" style="margin-top:0">Drying indoors can mean running the heating more, or longer. Leave at 0 if it doesn't change.</p>
      <div class="form-row">${field('xheat', 'Extra heat per load', 0, 'kWh', { step: 0.5, hint: 'e.g. a 2kW heater for an hour is 2 kWh' })}<div><label for="xfuel">Heated by</label><select id="xfuel"><option value="g">Gas central heating</option><option value="e">Electric heating</option></select></div></div></fieldset>
    <fieldset><legend>How often</legend><div class="form-row">${field('loads', 'Loads a week', 4, 'loads', { step: 1 })}</div></fieldset>`,
  result: `${resultHead()}<ul class="bars num" data-out="bars"></ul>${periodTable(['Cheapest', 'Dearest'])}`,
  changes: `<ul><li><strong>Damp.</strong> An airer adds moisture to the room. Running a dehumidifier alongside it, or opening a window, adds cost but cuts mould risk.</li><li><strong>Half loads.</strong> Dryers use less on smaller loads, but not proportionally less. Full loads are best value.</li><li><strong>A good spin.</strong> A 1,400rpm spin leaves less water in your clothes, so every method costs less.</li></ul>`,
  method: '<p>Airer and dehumidifier: power (kW) × hours × rate, plus any extra heating you enter (gas at 85% boiler efficiency, or electricity). Tumble dryers: kWh per full load × rate. Dryer figures are full cotton loads from manufacturer examples; real cycles vary with load and programme.</p>',
  sources: ext('https://www.currys.co.uk/techtalk/kitchen-and-home/appliances-advice/run-tumble-dryer-cost.html', 'Currys: example kWh per load for 9kg vented, condenser and heat pump dryers'),
  related: ['dehumidifier-running-costs', 'home-running-costs']
}),

// 6. DEHUMIDIFIER
calcPage({
  calc: byId['dehumidifier-running-costs'], crumb: 'Dehumidifier running costs', script: 'calcs/dehumidifier.js',
  title: 'How much does a dehumidifier cost to run? UK calculator',
  description: 'Running costs for compressor and desiccant dehumidifiers per hour, day, month and year at current and January 2027 UK rates.',
  h1: 'How much does a dehumidifier cost to run?',
  answer: '<strong>A typical compressor dehumidifier costs around 5p to 7p an hour.</strong> Desiccant models draw more power, but stay effective in cold rooms like garages and conservatories.',
  photo: 'photo-appliances-720', photoAlt: 'Clothes drying on an airer near a washing machine',
  inputs: `${rateField('rate')}
    <fieldset><legend>Your dehumidifier</legend>
      <label for="type">Type</label>
      <select id="type" data-preset><option value="220">Compressor, 12 to 20 litre (220W)</option><option value="160">Small compressor (160W)</option><option value="550">Desiccant (550W)</option><option value="300">Large compressor (300W)</option></select>
      <div class="form-row three" style="margin-top:14px">${field('watts', 'Power', 220, 'W', { step: 10 })}${field('hours', 'Hours a day', 8, 'hrs', { step: 0.5 })}${field('days', 'Days a week', 7, 'days', { step: 1 })}</div>
    </fieldset>`,
  result: `${resultHead()}<div class="cost-split num"><div><div class="label">Per hour</div><div class="val" data-out="hour">–</div></div><div><div class="label">Per month</div><div class="val" data-out="month">–</div></div></div>${periodTable(['Cost'])}`,
  changes: `<ul><li><strong>Humidistat.</strong> Many units stop once the room hits the target humidity, so they run less than the hours you set.</li><li><strong>Cold rooms.</strong> Compressor units lose efficiency below about 15°C. Desiccant units cost more per hour but keep working.</li><li><strong>Laundry mode.</strong> Pairing a dehumidifier with an airer is often cheaper than a vented or condenser dryer. <a href="../heated-airer-vs-tumble-dryer/">Compare drying methods</a>.</li></ul>`,
  method: '<p>Energy = power (kW) × hours. Cost = energy × unit rate. Rated power is the maximum; with a humidistat the real figure is lower.</p>',
  related: ['heated-airer-vs-tumble-dryer', 'appliance-running-costs']
}),

// 7. AIR FRYER (ported)
calcPage({
  calc: byId['air-fryer-vs-oven'], crumb: 'Air fryer vs oven', script: 'air-fryer.js',
  title: 'Is an air fryer cheaper to run than an oven? Calculator | How Much, Actually?',
  description: "Compare the cost of cooking the same meal in an air fryer and an oven, using your own appliance and October 2026 or January 2027 UK energy rates.",
  h1: 'Is an air fryer cheaper to run than an oven?',
  answer: '<strong>Usually yes, for one or two portions.</strong> An air fryer heats a small space quickly, so it uses less electricity per meal. If you\'re filling the oven, or would need two or three air fryer batches, the gap shrinks and can flip.',
  photo: 'thumb-air-fryer', photoAlt: 'Air fryer with chips at 180°C',
  inputs: `${rateField('rate')}
    <fieldset><legend>Air fryer</legend><div class="form-row three">${field('af-w', 'Power', 1500, 'W', { step: 50 })}${field('af-p', 'Preheat', 3, 'mins', { step: 1 })}${field('af-c', 'Cook time', 18, 'mins', { step: 1 })}</div>
      <div class="form-row">${field('af-b', 'Batches for this meal', 1, 'batch', { step: 1, hint: 'Feeding four? You may need two.' })}</div></fieldset>
    <fieldset><legend>Electric oven</legend><div class="form-row three">${field('ov-w', 'Power', 2400, 'W', { step: 50 })}${field('ov-p', 'Preheat', 12, 'mins', { step: 1 })}${field('ov-c', 'Cook time', 30, 'mins', { step: 1 })}</div></fieldset>
    <fieldset><legend>How often</legend><div class="form-row">${field('per-week', 'Meals like this per week', 4, 'meals', { step: 1 })}</div></fieldset>`,
  result: `${resultHead()}<div class="cost-split num"><div data-box="af"><div class="label">Air fryer, per meal</div><div class="val" data-out="af">–</div></div><div data-box="ov"><div class="label">Oven, per meal</div><div class="val" data-out="ov">–</div></div></div>${periodTable(['Air fryer', 'Oven', 'Difference'])}<p class="hint" style="margin-top:14px">Uses an estimated 60% thermostat duty cycle after preheat.</p>`,
  changes: `<ul><li><strong>Big batches.</strong> A full oven tray for six may beat two or three air fryer rounds. Set batches to 2 or 3 and see.</li><li><strong>Gas ovens.</strong> Gas is about a third of the price per kWh, so a gas oven narrows the gap.</li><li><strong>Using the oven's heat twice.</strong> Cooking two dishes at once spreads the preheat cost.</li><li><strong>Long, slow cooks.</strong> For stews, a slow cooker usually beats both.</li></ul>`,
  method: '<p>Energy per meal = power (kW) × (preheat time + cook time × duty cycle). Ovens and air fryers switch their elements on and off to hold temperature, so after preheating we assume 60% for both. That is an estimate.</p>',
  related: ['appliance-running-costs', 'home-running-costs']
}),

// 8. FIXED VS VARIABLE
calcPage({
  calc: byId['fixed-vs-variable-tariff'], crumb: 'Fixed vs variable tariff', script: 'calcs/tariff.js',
  metaNote: 'Future prices are your assumption, not a forecast',
  title: 'Fixed vs variable energy tariff calculator UK | How Much, Actually?',
  description: 'Compare a fixed energy deal with the Ofgem price cap over 12 months from January 2027, and see how much the cap would need to rise for fixing to pay off.',
  h1: 'Should I fix my energy tariff?',
  answer: '<strong>Only if the fixed price beats what you expect the cap to average.</strong> January to March prices are known. After that, nobody knows. This tool shows the break-even: how much the cap would need to rise from April for your fix to come out cheaper.',
  photo: 'thumb-gas-hob', photoAlt: 'Pan on a lit gas hob',
  inputs: `<fieldset><legend>Your yearly use</legend>
      <div class="form-row">${field('e', 'Electricity', 2500, 'kWh', { step: 50 })}${field('g', 'Gas', 9500, 'kWh', { step: 50 })}</div>
      <label class="check"><input type="checkbox" id="nogas"> No gas</label></fieldset>
    <fieldset><legend>The fixed deal you've been offered</legend>
      <p class="hint" style="margin-top:0">Pre-filled with January's cap rates. Replace them with your quote.</p>
      <div class="form-row">${field('fe', 'Electricity unit', 32.69, 'p/kWh', { step: 0.01 })}${field('fes', 'Electricity standing', 54.77, 'p/day', { step: 0.01 })}</div>
      <div class="form-row">${field('fg', 'Gas unit', 10.96, 'p/kWh', { step: 0.01 })}${field('fgs', 'Gas standing', 29.65, 'p/day', { step: 0.01 })}</div>
      <div class="form-row">${field('exit', 'Exit fee per fuel', 0, '£', { step: 5 })}</div></fieldset>
    <fieldset><legend>What might the cap do from April?</legend>
      <p class="hint" style="margin-top:0">Three scenarios, as a change from January's level. These are examples to test against, not forecasts. Change them to suit your view.</p>
      <div class="form-row three">${field('lo', 'Low', -10, '%', { step: 1, min: -100 })}${field('base', 'Middle', 0, '%', { step: 1, min: -100 })}${field('hi', 'High', 10, '%', { step: 1, min: -100 })}</div></fieldset>`,
  result: `<span class="tag">12 months from 1 Jan 2027</span><p class="verdict" data-out="verdict">–</p>
    <div class="cost-split num"><div data-box="f"><div class="label">Fixed deal</div><div class="val" data-out="fixed">–</div></div><div data-box="v"><div class="label">Price cap, middle</div><div class="val" data-out="variable">–</div></div></div>
    <table class="period-table num"><thead><tr><th scope="col">Cap from April</th><th scope="col">Price cap</th><th scope="col">vs fixed</th></tr></thead><tbody data-out="scen"></tbody></table>
    <div class="result-panel" style="margin-top:14px"><div class="label" style="font-size:.8rem;font-weight:700;color:var(--muted)">BREAK-EVEN</div><div data-out="be" style="font-weight:700"></div></div>
    <p class="hint" style="margin-top:12px" data-out="exit-note"></p>`,
  changes: `<ul><li><strong>Winter-heavy use.</strong> We spread your use evenly over the year. Most homes use more in January to March, when prices are already known, which slightly reduces the effect of your April guess.</li><li><strong>Exit fees.</strong> If you might move or switch, an exit fee can wipe out a small saving.</li><li><strong>Certainty has value.</strong> Some people fix to make budgeting easier, even at a small premium.</li></ul>`,
  method: '<p>Price cap cost = January to March at the published cap, then April to December at January\'s level adjusted by your assumed change, applied to unit rates and standing charges. Fixed cost = 12 months at your quoted rates. Use is spread evenly by month. We show three scenarios for the cap from April (low, middle, high) because nobody can know it in advance. Break-even is the April change where the two totals match.</p>',
  related: ['home-running-costs', 'gas-vs-electric-heating']
}),

// 9. HOME RUNNING COSTS (standalone flagship)
calcPage({
  calc: byId['home-running-costs'], crumb: 'Home running costs', script: 'calcs/home-costs.js', active: 'home-running-costs',
  title: 'What does my home cost to run? Household energy calculator UK',
  description: 'Add up what your appliances, heating and standing charges cost each month, ranked from most to least expensive, at current and January 2027 UK rates.',
  h1: 'What does my home cost to run?',
  answer: '<strong>Tick what you use and roughly how long.</strong> We rank every appliance by monthly cost, add gas and standing charges, and show where your money actually goes. Big heat producers (heaters, showers, dryers) nearly always top the list.',
  photo: 'photo-smart-meter-720', photoAlt: 'Smart energy display on a kitchen worktop',
  inputs: `${rateField('rate')}
    <fieldset><legend>Appliances</legend><div class="appliance-list" data-appliances></div>
      <button type="button" class="btn btn-ghost" data-add style="min-height:42px">Add your own appliance</button></fieldset>
    <fieldset><legend>Gas and standing charges</legend>
      <div class="form-row">${field('gas', 'Gas used this month', 790, 'kWh', { step: 10, hint: "Typical is about 790 a month across the year; winter months are higher" })}</div>
      <label class="check"><input type="checkbox" id="standing" checked> Include standing charges</label>
      <label class="check"><input type="checkbox" id="nogas"> My home has no gas</label></fieldset>
    <fieldset><legend>Check against your bill (optional)</legend>
      <div class="form-row">${field('billkwh', 'Electricity you use a year', '', 'kWh', { step: 50, hint: 'From your bill or supplier app. We\'ll show what your list leaves out' })}</div></fieldset>`,
  result: `<span class="tag" data-out="rate-label">At 26.32p/kWh</span>
    <div class="total-box" style="margin-top:12px"><div><small>Estimated this month</small><div class="big num" data-out="month">–</div></div><div style="text-align:right"><small>Per year at this rate</small><div class="num" style="font-size:1.3rem;font-weight:800" data-out="year">–</div></div></div>
    <ul class="bars num" data-out="bars"></ul>
    <div class="result-panel" style="margin-top:12px" data-out="recon" hidden></div>
    <p class="hint" style="margin-top:12px">Appliances at full rated power for the hours entered, so an upper estimate. Add your yearly use from your bill to see what your list leaves out (fridge, lighting, standby).</p>
    <button type="button" class="btn btn-ghost" style="width:100%;margin-top:6px" data-copy>Copy a link to these settings</button>`,
  changes: `<ul><li><strong>Season.</strong> Heating and drying dominate in winter, so the same home can cost twice as much in January as in July.</li><li><strong>Payment method.</strong> These are Direct Debit cap rates. Prepayment and standard credit differ slightly.</li></ul>`,
  method: '<p>Each appliance: power (kW) × hours per month × electricity rate. Gas: kWh × gas unit rate. Standing charges: daily charge × 30.4 days. Gas rates follow your choice of period (now or from January); your own electricity rate uses the current gas rate.</p>',
  related: ['appliance-running-costs', 'fixed-vs-variable-tariff']
})
];
