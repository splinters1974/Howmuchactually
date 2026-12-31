import { calcPage, rateField, field, periodTable } from '../lib/layout.mjs';
import { HEAT, HEATER, CHARGE, BILL } from '../data/figures.mjs';
import { byId } from '../data/calculators.mjs';

const resultHead = (tag = 'At 26.32p/kWh') => `<span class="tag" data-out="rate-label">${tag}</span><p class="verdict" data-out="verdict">–</p>`;
const ext = (href, text) => `<li><a href="${href}" rel="noopener">${text}</a></li>`;

export const pages = [

// 1. APPLIANCE
calcPage({
  calc: byId['appliance-running-costs'], crumb: 'Appliance running costs', script: 'calcs/appliance.js',
  title: 'Appliance running cost calculator UK | How Much Actually?',
  description: 'Work out what any appliance costs to run per hour, day, month and year from its watts, using current and January 2027 UK electricity rates.',
  h1: 'What does any appliance cost to run?',
  answer: "<strong>It comes down to two things: how many watts the appliance uses, and how long it's on.</strong> A 2,000W heater left on for four hours uses 8 kWh, which costs about £2.11 at today's price cap. Pick something from the list below, or type in the watts from the label on yours.",
  photo: 'photo-kitchen-720', photoAlt: 'Kitchen with a red kettle, oven and fridge',
  inputs: `${rateField('rate')}
    <fieldset><legend>Your appliance</legend>
      <label for="preset">Start from</label>
      <select id="preset" data-preset>
        <optgroup label="Kitchen">
          <option value="3000|0.25|7">Kettle (3,000W)</option>
          <option value="1000|0.1|7">Toaster (1,000W)</option>
          <option value="900|0.2|7">Microwave (900W)</option>
          <option value="2000|1|5">Electric oven (2,000W)</option>
          <option value="2000|0.5|5">Electric hob ring (2,000W)</option>
          <option value="1500|0.5|4">Air fryer (1,500W)</option>
          <option value="200|8|1">Slow cooker (200W)</option>
          <option value="1400|0.1|7">Coffee machine (1,400W)</option>
          <option value="600|3|1">Bread maker (600W)</option>
          <option value="400|0.1|5">Blender or food processor (400W)</option>
        </optgroup>
        <optgroup label="Around the house">
          <option value="2000|4|7" selected>Electric heater (2,000W)</option>
          <option value="9000|0.25|7">Electric shower (9,000W)</option>
          <option value="800|0.5|3">Vacuum cleaner (800W)</option>
          <option value="1200|1|3">Iron (1,200W)</option>
          <option value="220|8|7">Dehumidifier (220W)</option>
          <option value="100|2|7">Electric blanket (100W)</option>
          <option value="40|8|7">Desk or pedestal fan (40W)</option>
          <option value="2500|1|4">Tumble dryer (2,500W)</option>
        </optgroup>
        <optgroup label="Entertainment and work">
          <option value="100|4|7">TV (100W)</option>
          <option value="150|2|5">Games console (150W)</option>
          <option value="60|6|5">Laptop (60W)</option>
          <option value="250|4|5">Desktop PC (250W)</option>
          <option value="30|4|7">Soundbar or speaker (30W)</option>
          <option value="10|24|7">Wi-Fi router (10W)</option>
        </optgroup>
        <optgroup label="Personal care">
          <option value="2000|0.15|7">Hair dryer (2,000W)</option>
          <option value="50|0.25|7">Hair straighteners (50W)</option>
        </optgroup>
        <option value="custom">Something else</option>
      </select>
      <div class="form-row three" style="margin-top:14px">
        ${field('watts', 'Power', 2000, 'W', { step: 10, hint: "It's on a sticker on the back or underneath" })}
        ${field('hours', 'Hours a day', 4, 'hrs', { step: 0.25 })}
        ${field('days', 'Days a week', 7, 'days', { step: 1 })}
      </div>
    </fieldset>`,
  result: `${resultHead()}${periodTable(['Cost'])}<p class="hint" style="margin-top:12px" data-out="kwh"></p>`,
  changes: `<ul><li>Anything with a thermostat, like an oven, an iron, a fridge or a heater, switches itself on and off to hold its temperature, so it uses less than its full power over time. For those, think of our figure as the most it could cost.</li><li>Fridges and freezers have an energy label showing how many kWh they use a year. That's more accurate than working it out from the watts.</li><li>Things left on standby add up slowly. A TV box drawing 5W all year uses about 44 kWh, which is around £12.</li></ul>`,
  method: '<p>We divide the watts by 1,000 to get kilowatts, multiply by the hours it\'s on to get kWh, then multiply by your price per kWh. A month is a year\'s worth of weeks divided by 12. We assume the appliance runs at full power the whole time, which is the most it can use.</p>',
  faq: [['Where do I find how many watts something uses?', "Look for a number followed by W or kW on the sticker on the back or bottom, on the plug, or in the manual. If it gives a range, use the higher number and you'll be on the safe side."], ['Is it worth switching things off standby?', "One device on its own, not really: something on 5W standby all year costs about £12. But most homes have several, and ten of them is more like £120 a year."]],
  related: ['home-running-costs', 'electric-heater-running-costs']
}),

// 2. ELECTRIC HEATER
calcPage({
  calc: byId['electric-heater-running-costs'], crumb: 'Electric heater running costs', script: 'calcs/heater.js',
  title: 'How much does an electric heater cost to run? UK calculator',
  description: 'Running costs for 1kW, 2kW and 3kW electric heaters per hour, day and winter, at current and January 2027 UK rates.',
  h1: 'How much does an electric heater cost to run?',
  answer: `<strong>A typical 2kW heater costs about ${HEATER['2kW'].now} an hour to run until the end of December, and about ${HEATER['2kW'].jan} an hour from 1 January.</strong> It doesn't really matter what type it is. Every plug-in heater turns electricity into heat just as efficiently, so the cost comes down to its wattage and how long you have it on.`,
  photo: 'thumb-thermostat', photoAlt: 'Hand adjusting a wall thermostat',
  inputs: `${rateField('rate')}
    <fieldset><legend>Your heater</legend>
      <label for="type">Type</label>
      <select id="type" data-preset>
        <option value="2000">Fan heater</option>
        <option value="1500">Oil-filled radiator</option>
        <option value="2000">Convector heater</option>
        <option value="1200">Halogen heater</option>
        <option value="600">Infrared panel</option>
        <option value="3000">Large fan heater</option>
      </select>
      <div class="form-row three" style="margin-top:14px">
        ${field('watts', 'Power', 2000, 'W', { step: 50 })}
        ${field('hours', 'Hours a day', 4, 'hrs', { step: 0.5 })}
        ${field('days', 'Days a week', 7, 'days', { step: 1 })}
      </div>
      <div class="form-row">
        ${field('weeks', 'Weeks you use it', 26, 'weeks', { step: 1, hint: '26 weeks is roughly October to March' })}
      </div>
      <label class="check"><input type="checkbox" id="thermo"> It has a thermostat that switches it on and off</label>
      <p class="hint" style="margin:0">If you tick this, we'll assume it's running at full power about 60% of the time. That's our best guess, and the real figure depends on how cold the room is and how well it holds heat.</p>
    </fieldset>`,
  result: `${resultHead()}<div class="cost-split num"><div><div class="label">Per hour</div><div class="val" data-out="hour">–</div></div><div><div class="label">This winter</div><div class="val" data-out="season">–</div></div></div>${periodTable(['Cost'])}`,
  changes: `<ul><li>A heater with a thermostat switches off once the room is warm, so in a room that holds its heat it can cost a lot less than our full-power figure.</li><li>If you've got gas central heating, gas costs about a third as much as electricity for the same amount of heat. Even so, warming just the room you're sitting in with a plug-in heater can work out cheaper than heating the whole house. <a href="../gas-vs-electric-heating/">See how they compare</a>.</li><li>Oil-filled radiators give a gentler, steadier warmth than fan heaters, but they don't make the heat any cheaper.</li></ul>`,
  method: "<p>We multiply the heater's power in kilowatts by the hours it's on. If you tick the thermostat box, we assume it's only drawing power 60% of the time, which is an estimate. Then we multiply by your price per kWh. The winter figure is the daily cost times the days a week times the weeks you use it.</p>",
  faq: [['How much does a 2kW heater cost per hour?', `About ${HEATER['2kW'].now} an hour on full power until 31 December and ${HEATER['2kW'].jan} from 1 January, at the price cap average. A 1kW heater costs half that (${HEATER['1kW'].jan} an hour from January) and a 3kW heater ${HEATER['3kW'].jan}. With a thermostat it often costs less, because it switches off once the room is warm.`],
    ['How much does electric heating cost a month?', `Running a 2kW heater for 4 hours a day costs about ${HEATER['2kW'].monthJan} a month from 1 January, or ${HEATER['2kW'].monthNow} at December's prices. A 3kW heater for the same time costs about ${HEATER['3kW'].monthJan}. Put your own hours and days into the calculator above to see yours.`],
    ['What is the cheapest electric heater to run?', "The one with the lowest wattage that still keeps you comfortable, on for as little time as you can manage. Plug-in heaters are all equally good at turning electricity into heat, so there's no magic model that's cheaper per hour of warmth."], ['Is an oil-filled radiator cheaper than a fan heater?', "Only because most of them use fewer watts. A 1.5kW oil-filled radiator costs less an hour than a 2kW fan heater, but it may take longer to warm the room up."]],
  related: ['gas-vs-electric-heating', 'electric-blanket-vs-heating']
}),

// 3. GAS VS ELECTRIC
calcPage({
  calc: byId['gas-vs-electric-heating'], crumb: 'Gas vs electric heating', script: 'calcs/gas-vs-electric.js',
  title: 'Gas vs electric heating: which is cheaper? UK calculator',
  description: 'Compare the cost of a kWh of heat from a gas boiler, a plug-in electric heater and a heat pump, and test heating one room versus the whole house.',
  h1: 'Is gas or electric heating cheaper?',
  answer: `<strong>From 1 January, a kWh of heat costs about ${HEAT.jan.gas} from a gas boiler, ${HEAT.jan.hp} from a heat pump and ${HEAT.jan.elec} from a plug-in electric heater.</strong> So for the same heat, gas or a heat pump costs well under half as much. But if you only need one room warm, a heater in that room can still cost less than heating the whole house with gas. It depends how much of your home you need to keep warm.`,
  photo: 'thumb-heat-pump', photoAlt: 'Air source heat pump outside a brick house',
  inputs: `<fieldset class="rate-field" data-rate="period" data-fuel="electricity"><legend>Which prices?</legend>
      <div class="segmented" role="radiogroup">
        <input type="radio" name="period" id="p-now" value="current" checked><label for="p-now">Oct–Dec 2026</label>
        <input type="radio" name="period" id="p-jan" value="next"><label for="p-jan">Jan–Mar 2027</label>
        <input type="radio" name="period" id="p-own" value="own"><label for="p-own">From my bill</label>
      </div>
      <div class="own-rate form-row" hidden>
        ${field('period-own-val', 'Electricity', 26.32, 'p/kWh', { step: 0.01 })}
        ${field('gas-own', 'Gas', 7.97, 'p/kWh', { step: 0.01 })}
      </div>
    </fieldset>
    <fieldset><legend>Efficiency</legend>
      <div class="form-row">
        ${field('boiler', 'Gas boiler', 85, '%', { step: 1, hint: 'Typical for a boiler in a real home' })}
        ${field('scop', 'Heat pump efficiency (SCOP)', 2.8, 'x', { step: 0.1, hint: 'How many units of heat it gives you for each unit of electricity. 2.8 is the UK average; good installs manage 3.5 or more.' })}
      </div>
    </fieldset>
    <fieldset><legend>One room or the whole house?</legend>
      <div class="form-row">
        ${field('room', 'Plug-in heater for one room', 2, 'kW', { step: 0.1 })}
        ${field('house', 'Heat the whole house needs', 6, 'kW', { step: 0.5, hint: 'Our rough guess for a typical semi on a cold day' })}
      </div>
      <div class="form-row">${field('hours', 'Hours a day', 5, 'hrs', { step: 0.5 })}</div>
    </fieldset>`,
  result: `<span class="tag" data-out="rate-label">Oct–Dec 2026</span>
    <h2 style="margin:10px 0 6px;font-size:1rem">What one unit (kWh) of heat costs</h2>
    <ul class="bars num" data-out="perkwh"></ul>
    <h2 style="margin:18px 0 6px;font-size:1rem">Your day, heated each way</h2>
    <ul class="bars num" data-out="scenario"></ul>
    <p class="verdict" style="font-size:1.08rem;margin-top:14px" data-out="verdict">–</p>`,
  changes: `<ul><li>A big or draughty room needs more than a 2kW heater to stay warm, and that tips things back towards central heating.</li><li>Turning off the radiators in rooms you're not using cuts how much gas the whole house burns, which narrows the gap with heating one room.</li><li>Some electricity tariffs have cheap overnight rates or special rates for heat pumps. On those, a heat pump can be a lot cheaper than gas.</li></ul>`,
  method: "<p>We take the price of each fuel and divide by how efficiently it's turned into heat. A gas boiler turns about 85% of the gas into heat. A plug-in heater turns all of its electricity into heat. A heat pump gathers heat from the air outside, so it gives you several units of heat for each unit of electricity (that's its SCOP). For your day, we multiply the heat needed by the hours, adjust for efficiency, and multiply by the price. How much heat a whole house needs varies a lot, so if you know your figure, use it instead of our 6kW guess.</p>",
  sources: ext('https://octopus.energy/heat-pump-hub/', 'Octopus Energy: typical UK gas boiler efficiency of 85%') + ext('https://ovoenergy.com/guides/energy-guides/air-source-heat-pump-efficiency', 'OVO: UK average heat pump SCOP of 2.8'),
  faq: [['Is electric heating cheaper than gas?', `Not for the same amount of heat. From 1 January electricity costs ${HEAT.rateJan.elec}p a kWh and gas ${HEAT.rateJan.gas}p. Even allowing for a boiler losing about 15% of its gas, a kWh of heat costs about ${HEAT.jan.gas} from gas against ${HEAT.jan.elec} from a plug-in heater. Electric heating wins when you only heat one room, and a heat pump at the UK average efficiency costs about ${HEAT.jan.hp}, close to gas.`],
    ['Which is cheaper per kWh, gas or electricity?', `Gas, by about three times. Under the price cap from 1 January, gas is ${HEAT.rateJan.gas}p a kWh and electricity ${HEAT.rateJan.elec}p (Direct Debit, GB average, including VAT). Until 31 December it's ${HEAT.rateNow.gas}p and ${HEAT.rateNow.elec}p. Your own rates are on your bill.`],
    ['Is it cheaper to heat one room with an electric heater?', "Often, yes, as long as the rest of the house can stay cool. Each unit of electric heat costs more, but you need far fewer of them."], ['Are heat pumps cheaper to run than gas boilers?', "On our standard figures, a little cheaper at January's prices. With a well-fitted heat pump or a heat pump tariff, the difference gets bigger."]],
  related: ['electric-heater-running-costs', 'electric-blanket-vs-heating']
}),

// 4. BLANKET VS HEATING
calcPage({
  calc: byId['electric-blanket-vs-heating'], crumb: 'Electric blanket vs heating', script: 'calcs/blanket.js',
  title: 'Electric blanket vs heating: running cost calculator UK',
  description: 'Compare the cost of an electric blanket or heated throw with heating the room, per night and over a winter.',
  h1: 'Electric blanket or heating the room?',
  answer: "<strong>An electric blanket costs about 8p for a three-hour evening.</strong> Running a 2kW heater for the same three hours costs around £1.58, about twenty times as much. Keeping yourself warm is much cheaper than heating the whole room.",
  photo: 'photo-home-heating-720', photoAlt: 'Living room with a knitted throw on the sofa and a radiator',
  inputs: `${rateField('rate')}
    <fieldset><legend>Electric blanket or throw</legend>
      <div class="form-row">${field('bw', 'Power', 100, 'W', { step: 5, hint: 'Most are between 60W and 150W' })}${field('bh', 'Hours a night', 3, 'hrs', { step: 0.5 })}</div>
    </fieldset>
    <fieldset><legend>Heating the room instead</legend>
      <div class="form-row">${field('hw', 'Heater power', 2000, 'W', { step: 50 })}${field('hh', 'Hours a night', 3, 'hrs', { step: 0.5 })}</div>
    </fieldset>
    <fieldset><legend>How often</legend>
      <div class="form-row">${field('nights', 'Nights a week', 7, 'nights', { step: 1 })}${field('weeks', 'Weeks of winter', 20, 'weeks', { step: 1 })}</div>
    </fieldset>`,
  result: `${resultHead()}<div class="cost-split num"><div data-box="a"><div class="label">Blanket, per night</div><div class="val" data-out="a">–</div></div><div data-box="b"><div class="label">Heater, per night</div><div class="val" data-out="b">–</div></div></div>${periodTable(['Blanket', 'Heater'])}`,
  changes: `<ul><li>A blanket is great when you're sitting still or in bed, but please don't let the house get too cold. A cold home can lead to damp and is hard on your health, especially for older people and young children.</li><li>If the room would be heated by gas instead, the gap is smaller. <a href="../gas-vs-electric-heating/">Compare gas and electric</a>.</li></ul>`,
  method: "<p>For both, we multiply the power in kilowatts by the hours and by your price per kWh. Blankets and throws on a lower setting use less than their full power, so the blanket figure is the most it's likely to cost.</p>",
  faq: [['Is it safe to leave an electric blanket on all night?', "Only if the label says it's made for all-night use. It's also worth replacing a blanket that's more than 10 years old or has worn or damaged wiring."]],
  related: ['electric-heater-running-costs', 'home-running-costs']
}),

// 5. AIRER VS DRYER
calcPage({
  calc: byId['heated-airer-vs-tumble-dryer'], crumb: 'Heated airer vs tumble dryer', script: 'calcs/drying.js',
  title: 'Heated airer vs tumble dryer: cost to dry a load UK',
  description: 'Compare the cost per load of a heated airer, vented, condenser and heat pump tumble dryers and a dehumidifier.',
  h1: 'Heated airer or tumble dryer: which is cheaper?',
  answer: "<strong>If you've got the time and the space, a heated airer is usually the cheapest way to dry a load.</strong> If you need it done quickly, a heat pump dryer is the cheapest kind of tumble dryer, at less than half the running cost of a vented or condenser one. Tell us which you've got, and we'll show what you'd save by changing.",
  photo: 'thumb-laundry', photoAlt: 'Washing machine and a basket of towels',
  inputs: `<fieldset><legend>Your dryer</legend><label for="anow">What do you dry clothes in now?</label><select id="anow"><option value="vent">A vented dryer</option><option value="cond" selected>A condenser dryer</option><option value="hp">A heat pump dryer</option></select><p class="hint" style="margin-bottom:0">Not sure? A vented dryer has a hose to the outside. A condenser or heat pump dryer usually collects water in a tank, and a heat pump one says so in its manual or on its energy label.</p></fieldset>
    ${rateField('rate')}
    <fieldset><legend>Heated airer</legend><div class="form-row">${field('aw', 'Power', 250, 'W', { step: 10, hint: 'Most are between 200W and 300W' })}${field('ah', 'Hours per load', 6, 'hrs', { step: 0.5 })}</div></fieldset>
    <fieldset><legend>Tumble dryers: energy per full load</legend><div class="form-row three">${field('vent', 'Vented', 5.3, 'kWh', { step: 0.1 })}${field('cond', 'Condenser', 5.2, 'kWh', { step: 0.1 })}${field('hp', 'Heat pump', 2.2, 'kWh', { step: 0.1 })}</div><p class="hint" style="margin:0">These are examples for a 9kg dryer. Your dryer's energy label will show the figure for yours.</p></fieldset>
    <fieldset><legend>Dehumidifier</legend><div class="form-row">${field('dw', 'Power', 220, 'W', { step: 10 })}${field('dh', 'Hours per load', 7, 'hrs', { step: 0.5 })}</div></fieldset>
    <fieldset><legend>Extra heating when drying indoors</legend>
      <p class="hint" style="margin-top:0">Drying clothes indoors can mean putting the heating on for longer. If it doesn't make a difference in your home, leave this at 0.</p>
      <div class="form-row">${field('xheat', 'Extra heat per load', 0, 'kWh', { step: 0.5, hint: 'For example, a 2kW heater on for an hour is 2 kWh' })}<div><label for="xfuel">Heated by</label><select id="xfuel"><option value="g">Gas central heating</option><option value="e">Electric heating</option></select></div></div></fieldset>
    <fieldset><legend>How often</legend><div class="form-row">${field('loads', 'Loads a week', 4, 'loads', { step: 1 })}</div></fieldset>
    <fieldset><legend>Thinking of buying a heated airer?</legend>
      <div class="form-row">${field('aprice', 'Price of the airer', 100, '£', { step: 5, hint: 'Our estimate for a decent one. Put in the price of the one you\'re looking at' })}</div></fieldset>`,
  result: `${resultHead()}<h2 class="side-h">Cost per load</h2><ul class="bars num" data-out="bars"></ul><table class="period-table num"><thead><tr><th scope="col"><span class="sr-only">How often</span></th><th scope="col">Your dryer</th><th scope="col" data-out="alt-head">Heated airer</th></tr></thead><tbody data-out="table"></tbody></table><div class="result-panel" style="margin-top:14px" data-out="payback"></div>`,
  changes: `<ul><li>Drying clothes on an airer puts a lot of water into the air. Opening a window or running a dehumidifier alongside it costs a little more, but it helps keep mould away.</li><li>Dryers use less on a half load, but not half as much, so you get the most for your money from full loads.</li><li>A fast spin (1,400rpm or more) gets more water out before you start, which makes every method cheaper.</li></ul>`,
  method: "<p>For the airer and the dehumidifier, we multiply the power in kilowatts by the hours and by your price per kWh, then add any extra heating you've told us about (gas, allowing for an 85% efficient boiler, or electric). For the dryers, we multiply the kWh per full load by your price. The dryer figures are manufacturer examples for a full load of cottons, and real cycles vary with the load and the programme.</p>",
  sources: ext('https://www.currys.co.uk/techtalk/kitchen-and-home/appliances-advice/run-tumble-dryer-cost.html', 'Currys: example kWh per load for 9kg vented, condenser and heat pump dryers'),
  faq: [["Does drying washing indoors cause damp?", "It can. A full load gives off a lot of water as it dries. Opening a window a little, closing the door of the room it's in, or running a dehumidifier helps stop it settling on cold walls and windows."], ["Is a heat pump tumble dryer worth the extra cost?", "If you use a dryer most days, often yes, because it uses less than half the electricity of a vented or condenser dryer. If you only use one now and then, the saving takes much longer to cover the higher price."]],
  related: ['dehumidifier-running-costs', 'home-running-costs']
}),

// 6. DEHUMIDIFIER
calcPage({
  calc: byId['dehumidifier-running-costs'], crumb: 'Dehumidifier running costs', script: 'calcs/dehumidifier.js',
  title: 'How much does a dehumidifier cost to run? UK calculator',
  description: 'Running costs for compressor and desiccant dehumidifiers per hour, day, month and year at current and January 2027 UK rates.',
  h1: 'How much does a dehumidifier cost to run?',
  answer: "<strong>Most home dehumidifiers cost around 5p to 7p an hour to run.</strong> Desiccant ones use more electricity, but they keep working well in cold spaces like a garage or conservatory, where the usual kind struggles.",
  photo: 'photo-appliances-720', photoAlt: 'Clothes drying on an airer near a washing machine',
  inputs: `${rateField('rate')}
    <fieldset><legend>Your dehumidifier</legend>
      <label for="type">Type</label>
      <select id="type" data-preset><option value="220">Compressor, 12 to 20 litre (220W)</option><option value="160">Small compressor (160W)</option><option value="550">Desiccant (550W)</option><option value="300">Large compressor (300W)</option></select>
      <div class="form-row three" style="margin-top:14px">${field('watts', 'Power', 220, 'W', { step: 10 })}${field('hours', 'Hours a day', 8, 'hrs', { step: 0.5 })}${field('days', 'Days a week', 7, 'days', { step: 1 })}</div>
    </fieldset>`,
  result: `${resultHead()}<div class="cost-split num"><div><div class="label">Per hour</div><div class="val" data-out="hour">–</div></div><div><div class="label">Per month</div><div class="val" data-out="month">–</div></div></div>${periodTable(['Cost'])}`,
  changes: `<ul><li>Many dehumidifiers switch themselves off once the room is dry enough, so they often run for fewer hours than you set.</li><li>The usual compressor type works less well below about 15°C. Desiccant ones cost more an hour but carry on working in the cold.</li><li>A dehumidifier with your washing on an airer is often cheaper than a vented or condenser dryer. <a href="../heated-airer-vs-tumble-dryer/">Compare ways of drying</a>.</li></ul>`,
  method: "<p>We multiply the power in kilowatts by the hours it runs, then by your price per kWh. The power on the label is the most it will draw. If yours switches off when the room is dry, it'll cost less.</p>",
  faq: [["What's the difference between a compressor and a desiccant dehumidifier?", "A compressor dehumidifier cools the air to pull water out of it, which works well in a normal warm room. A desiccant one uses a material that soaks up water. It uses more electricity, but it carries on working in cold places like a garage or conservatory."], ["How many hours a day should I run a dehumidifier?", "As long as it takes to keep the humidity down, which is often a few hours a day. Many have a setting that switches them off when the room reaches the level you choose, so they don't run longer than they need to."]],
  related: ['heated-airer-vs-tumble-dryer', 'appliance-running-costs']
}),

// 7. AIR FRYER (ported)
calcPage({
  calc: byId['air-fryer-vs-oven'], crumb: 'Air fryer vs oven', script: 'air-fryer.js',
  title: 'Is an air fryer cheaper to run than an oven? Calculator | How Much Actually?',
  description: "Compare the cost of cooking the same meal in an air fryer and an oven, using your own appliance and October 2026 or January 2027 UK energy rates.",
  h1: 'Is an air fryer cheaper to run than an oven?',
  answer: "<strong>For one or two people, usually yes.</strong> An air fryer only has to heat a small space, and it does it quickly, so it uses less electricity for each meal. If you're feeding a family and would need two or three batches, or you're filling the oven anyway, the oven can catch up and even come out cheaper.",
  photo: 'thumb-air-fryer', photoAlt: 'Air fryer with chips at 180°C',
  inputs: `${rateField('rate')}
    <fieldset><legend>Air fryer</legend><div class="form-row three">${field('af-w', 'Power', 1500, 'W', { step: 50 })}${field('af-p', 'Preheat', 3, 'mins', { step: 1 })}${field('af-c', 'Cook time', 18, 'mins', { step: 1 })}</div>
      <div class="form-row">${field('af-b', 'Batches for this meal', 1, 'batch', { step: 1, hint: "Feeding four? You'll probably need two." })}</div></fieldset>
    <fieldset><legend>Electric oven</legend><div class="form-row three">${field('ov-w', 'Power', 2400, 'W', { step: 50 })}${field('ov-p', 'Preheat', 12, 'mins', { step: 1 })}${field('ov-c', 'Cook time', 30, 'mins', { step: 1 })}</div></fieldset>
    <fieldset><legend>Gas oven</legend>
      <label class="check"><input type="checkbox" id="gas-on"> I have a gas oven</label>
      <div data-gas hidden><div class="form-row three">${field('go-w', 'Power', 2500, 'W', { step: 50, hint: 'The manual or the rating plate shows it' })}${field('go-p', 'Preheat', 15, 'mins', { step: 1 })}${field('go-c', 'Cook time', 30, 'mins', { step: 1 })}</div></div></fieldset>
    <fieldset><legend>How often</legend><div class="form-row">${field('per-week', 'Meals like this per week', 4, 'meals', { step: 1 })}</div></fieldset>`,
  result: `${resultHead()}<div class="cost-split num"><div data-box="af"><div class="label">Air fryer, per meal</div><div class="val" data-out="af">–</div></div><div data-box="ov"><div class="label">Oven, per meal</div><div class="val" data-out="ov">–</div></div></div>${periodTable(['Air fryer', 'Oven', 'Difference'])}<div class="result-panel" style="margin-top:14px" data-out="gas" hidden></div><p class="hint" style="margin-top:14px">Once they're up to temperature, both switch their heating on and off. We assume they're on about 60% of the time, which is our best estimate.</p>`,
  changes: `<ul><li>A full oven tray for six can beat two or three rounds in the air fryer. Try setting batches to 2 or 3 and see what happens.</li><li>Gas costs about a third as much as electricity for the same energy, so a gas oven closes the gap.</li><li>If the oven's on anyway, cooking a second dish alongside spreads the cost of heating it up.</li><li>For stews and casseroles, a slow cooker usually beats both.</li></ul>`,
  method: "<p>For each, we take the power in kilowatts and multiply it by the preheat time plus the cooking time. Once they're hot, ovens and air fryers switch on and off to hold their temperature, so we count the cooking time at 60%. That's our estimate. Then we multiply by your price per kWh.</p>",
  faq: [["Is an air fryer cheaper than a microwave?", "Usually not. A microwave is normally the cheapest way to heat food, because it's quick and only heats what's in it. An air fryer is better for anything you want crisp."], ["Should I preheat an air fryer?", "Only if the recipe needs it. Most air fryers heat up in two or three minutes, so preheating adds very little to the cost."]],
  related: ['appliance-running-costs', 'home-running-costs']
}),

// 8. FIXED VS VARIABLE
calcPage({
  calc: byId['fixed-vs-variable-tariff'], crumb: 'Fixed vs variable tariff', script: 'calcs/tariff.js',
  metaNote: "Prices after March are your guess, and ours",
  title: 'Fixed vs variable energy tariff calculator UK | How Much Actually?',
  description: 'Compare a fixed energy deal with the Ofgem price cap over 12 months from January 2027, and see how much the cap would need to rise for fixing to pay off.',
  h1: 'Should I fix my energy tariff?',
  answer: "<strong>Fixing pays off if prices go up by more than your fixed deal allows for.</strong> We already know the price cap for January to March, but nobody knows what happens after that. So rather than guess, this works out how much prices would need to rise from April for your fix to come out cheaper. Then you can decide whether that feels likely.",
  photo: 'thumb-gas-hob', photoAlt: 'Pan on a lit gas hob',
  inputs: `<fieldset><legend>Your yearly use</legend>
      <div class="form-row">${field('e', 'Electricity', 2500, 'kWh', { step: 50 })}${field('g', 'Gas', 9500, 'kWh', { step: 50 })}</div>
      <label class="check"><input type="checkbox" id="nogas"> My home doesn't have gas</label></fieldset>
    <fieldset><legend>The fixed deal you've been offered</legend>
      <p class="hint" style="margin-top:0">We've filled these in with January's price cap rates. Swap in the figures from the quote you've been given.</p>
      <div class="form-row">${field('fe', 'Electricity unit rate', 32.69, 'p/kWh', { step: 0.01 })}${field('fes', 'Electricity standing charge', 54.77, 'p/day', { step: 0.01 })}</div>
      <div class="form-row">${field('fg', 'Gas unit rate', 10.96, 'p/kWh', { step: 0.01 })}${field('fgs', 'Gas standing charge', 29.65, 'p/day', { step: 0.01 })}</div>
      <div class="form-row">${field('exit', 'Fee for leaving early, per fuel', 0, '£', { step: 5 })}</div></fieldset>
    <fieldset><legend>What might the cap do from April?</legend>
      <p class="hint" style="margin-top:0">We've started with prices falling 10%, staying the same, and rising 10% compared with January. They're there to test your deal against, not predictions. Change them to whatever you think is likely.</p>
      <div class="form-row three">${field('lo', 'If prices fall', -10, '%', { step: 1, min: -100 })}${field('base', 'If they stay level', 0, '%', { step: 1, min: -100 })}${field('hi', 'If they rise', 10, '%', { step: 1, min: -100 })}</div></fieldset>`,
  result: `<span class="tag">12 months from 1 Jan 2027</span><p class="verdict" data-out="verdict">–</p>
    <div class="cost-split num"><div data-box="f"><div class="label">Fixed deal</div><div class="val" data-out="fixed">–</div></div><div data-box="v"><div class="label">Price cap, if prices hold</div><div class="val" data-out="variable">–</div></div></div>
    <table class="period-table num"><thead><tr><th scope="col">If from April prices…</th><th scope="col">Price cap</th><th scope="col">Against your fix</th></tr></thead><tbody data-out="scen"></tbody></table>
    <div class="result-panel" style="margin-top:14px"><div class="label" style="font-size:.8rem;font-weight:700;color:var(--muted)">WHERE IT TIPS</div><div data-out="be" style="font-weight:700"></div></div>
    <p class="hint" style="margin-top:12px" data-out="exit-note"></p>`,
  changes: `<ul><li>We've spread your use evenly across the year. In reality most homes use more in January to March, when we already know the price, so your guess about April matters a little less than it looks.</li><li>If you might move home or want to switch before the fix ends, a fee for leaving early can wipe out a small saving.</li><li>Some people fix because knowing exactly what they'll pay makes budgeting easier, and that's a perfectly good reason, even if it costs a little more.</li></ul>`,
  method: "<p>For the price cap, we use the published rates for January to March, then January's rates adjusted by your guess for April to December. That goes for both the price per kWh and the daily standing charge. For the fix, we use your quoted rates for all 12 months. We spread your use evenly by month. We show three possibilities because nobody knows in advance what the cap will be. The tipping point is the April change where both cost the same.</p>",
  faq: [["What happens when my fixed deal ends?", "You'll move onto your supplier's standard variable tariff, which follows the price cap, unless you choose a new deal. You won't be cut off and nothing bad happens, but it may cost more than a new fix."], ["Can I leave a fixed deal early?", "Yes, but many fixes charge an exit fee, often per fuel. You can switch without paying it in the last 49 days of your fix, so that's the time to compare deals."], ["Is a fixed deal ever worth it if it costs more?", "It can be. Some people would rather know exactly what they'll pay all year, even if it might cost a little more, because it makes budgeting easier. That's a perfectly good reason to fix."]],
  related: ['home-running-costs', 'gas-vs-electric-heating']
}),

// 9. HOME RUNNING COSTS (standalone flagship)
calcPage({
  calc: byId['home-running-costs'], crumb: 'Home running costs', script: 'calcs/home-costs.js', active: 'home-running-costs',
  title: 'What does my home cost to run? Household energy calculator UK',
  description: 'Add up what your appliances, heating and standing charges cost each month, ranked from most to least expensive, at current and January 2027 UK rates.',
  h1: 'What does my home cost to run?',
  answer: "<strong>Tick the things you use and roughly how long they're on, and we'll show you where your money goes each month.</strong> We put everything in order from most to least expensive and add your gas and daily standing charges. In most homes, anything that makes heat, like a heater, an electric shower or a tumble dryer, ends up at the top.",
  photo: 'photo-smart-meter-720', photoAlt: 'Smart energy display on a kitchen worktop',
  inputs: `${rateField('rate')}
    <fieldset><legend>Appliances</legend><div class="appliance-list" data-appliances></div>
      <button type="button" class="btn btn-ghost" data-add style="min-height:42px">Add your own appliance</button></fieldset>
    <fieldset><legend>Gas and standing charges</legend>
      <div class="form-row">${field('gas', 'Gas used this month', 790, 'kWh', { step: 10, hint: "A typical home averages about 790 a month over a year, but winter months are a lot higher" })}</div>
      <label class="check"><input type="checkbox" id="standing" checked> Include standing charges</label>
      <label class="check"><input type="checkbox" id="nogas"> My home has no gas</label></fieldset>
    <fieldset><legend>Check against your bill (optional)</legend>
      <div class="form-row">${field('billkwh', 'Electricity you use a year', '', 'kWh', { step: 50, hint: "It's on your annual statement or in your supplier's app. We'll show what your list has missed" })}</div></fieldset>`,
  result: `<span class="tag" data-out="rate-label">At 26.32p/kWh</span>
    <div class="total-box" style="margin-top:12px"><div><small>Estimated a month</small><div class="big num" data-out="month">–</div></div><div style="text-align:right"><small>Per year at this rate</small><div class="num" style="font-size:1.3rem;font-weight:800" data-out="year">–</div></div></div>
    <h2 class="side-h">Cost a month</h2><ul class="bars num" data-out="bars"></ul>
    <div class="result-panel" style="margin-top:12px" data-out="recon" hidden></div>
    <p class="hint" style="margin-top:12px">We've worked out each appliance at full power, so these are the most they're likely to cost. Add your yearly use from your bill and we'll show what's missing, like the fridge, lights and things on standby.</p>`,
  changes: `<ul><li>Heating and drying take over in winter, so the same home can easily cost twice as much in January as in July.</li><li>How you pay makes a small difference. Tap "Change" at the top of the calculator to see prepayment, or paying when the bill arrives.</li></ul>`,
  method: "<p>For each appliance, we turn the time you give us into hours a month (a month is 30.4 days, or 52 weeks divided by 12), then multiply by its power in kilowatts and by your electricity price per kWh. For gas, we multiply the kWh by the gas price. Standing charges are the daily charge times 30.4 days. If you choose January's prices, gas follows too. If you enter your own electricity price, we use today's gas price.</p>",
  faq: [["What is the standing charge?", "It's a set amount you pay every day for each fuel, whatever you use, to cover keeping your home connected. You pay it even on days you use nothing, which is why it shows up in this calculator as a fixed cost."], ["Why is my winter bill so much higher than my summer one?", "Heating, hot water, lighting and drying clothes all go up in winter, and in many homes gas use in January is several times what it is in July. Tick what you use in winter to see the difference."], ["Which appliances cost the most to run?", "Usually the ones that make heat: plug-in heaters, electric showers, tumble dryers and ovens. Things like phone chargers, routers and LED bulbs cost very little, even if they're on all the time."]],
  related: ['appliance-running-costs', 'fixed-vs-variable-tariff']
})
];
