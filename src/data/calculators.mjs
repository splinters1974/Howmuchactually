// Single source of truth for every calculator: drives the hub, homepage, finder, related links and search.
// impact: rough size of the money at stake for a typical home ('big' = hundreds of £ a year or a big purchase).
// score: finder weights. Keys: base, heat_<gas|electric|heatpump|oil>, use_<item>, goal_<cut|buy|jan|xmas>.
// why: the reason shown when that key lifts this calculator into someone's picks.
export const CALCS = [
  { id: 'home-running-costs', path: 'uk/home-energy/home-running-costs/', q: 'What does my home cost to run?', short: 'Every appliance plus gas and standing charges, ranked by cost.', tag: 'Start here', cluster: 'bills', impact: 'big', thumb: 'photo-smart-meter-720',
    keys: ['home', 'house', 'whole', 'appliances', 'running costs', 'monthly'],
    score: { base: 4, goal_cut: 3 }, why: { base: 'Shows where your money actually goes, so you know what to tackle first.', goal_cut: 'The quickest way to see which habits cost you most.' } },
  { id: 'energy-bill-increase', path: 'uk/home-energy/energy-bill-increase/', q: 'How much will my energy bill go up?', short: 'Your usage at October and January rates, for the year and for the winter quarter.', tag: 'January change', cluster: 'bills', impact: 'big', thumb: 'thumb-savings',
    keys: ['bill', 'price cap', 'january', 'increase', 'go up'],
    score: { base: 4, goal_jan: 8 }, why: { base: 'Prices rise 26% on 1 January.', goal_jan: 'Puts your own usage against the new January rates.' } },
  { id: 'fixed-vs-variable-tariff', path: 'uk/home-energy/fixed-vs-variable-energy/', q: 'Should I fix my energy tariff?', short: 'Compare a fixed quote with the price cap, and see where it breaks even.', tag: 'Bills', cluster: 'bills', impact: 'big', thumb: 'thumb-gas-hob',
    keys: ['fix', 'fixed', 'variable', 'tariff', 'deal', 'switch'],
    score: { base: 2, goal_cut: 2, goal_jan: 4 }, why: { goal_jan: 'If you have a fixed quote, this shows whether it beats the cap.', goal_cut: 'A good fix can beat the cap by more than any single habit.' } },
  { id: 'economy-7', path: 'uk/home-energy/economy-7/', q: 'Is Economy 7 worth it for me?', short: 'Day and night rates against a single rate, and how much you need to use at night.', tag: 'Bills', cluster: 'bills', impact: 'big', thumb: 'photo-smart-meter-720',
    keys: ['economy 7', 'e7', 'night rate', 'off peak', 'time of use', 'storage heater'],
    score: { base: 0, use_e7: 9, heat_electric: 4 }, why: { use_e7: "You're on Economy 7, so your day and night split decides whether it pays.", heat_electric: 'Electric heating can make night rates pay, if you can shift the heat.' } },
  { id: 'electric-heater-running-costs', path: 'uk/home-energy/electric-heater-running-costs/', q: 'How much does an electric heater cost to run?', short: 'Fan, oil-filled or convector, by the hour, day and season.', tag: 'Heating', cluster: 'heating', impact: 'big', thumb: 'thumb-thermostat',
    keys: ['heater', 'oil filled', 'radiator', 'fan heater', 'convector', 'halogen', '2kw'],
    score: { base: 0, use_heater: 7, heat_electric: 5 }, why: { use_heater: 'A 2kW heater is often the most expensive thing people plug in.', heat_electric: 'With electric heating, this is most of your bill.' } },
  { id: 'gas-vs-electric-heating', path: 'uk/home-energy/gas-vs-electric-heating/', q: 'Is gas or electric heating cheaper?', short: 'Boiler, plug-in heater and heat pump, per kWh of heat.', tag: 'Heating', cluster: 'heating', impact: 'big', thumb: 'thumb-heat-pump',
    keys: ['gas vs electric', 'boiler', 'central heating', 'one room'],
    score: { base: 1, heat_gas: 2, use_heater: 4 }, why: { use_heater: 'Checks whether your plug-in heater is really cheaper than the boiler.', heat_gas: 'Shows when heating one room beats heating the whole house.' } },
  { id: 'electric-blanket-vs-heating', path: 'uk/home-energy/electric-blanket-running-costs/', q: 'Electric blanket or heating the room?', short: 'What each costs a night, and over a winter.', tag: 'Heating', cluster: 'heating', impact: 'medium', thumb: 'photo-home-heating-720',
    keys: ['blanket', 'heated throw', 'throw', 'bed'],
    score: { base: 0, use_blanket: 4, use_heater: 2 }, why: { use_blanket: 'Shows how much a blanket saves over heating the room.', use_heater: 'A blanket can do the job of a heater for a fraction of the cost.' } },
  { id: 'shower-cost', path: 'uk/home-energy/shower-cost/', q: 'How much does a shower cost?', short: 'Electric or gas, energy and water, and what a shorter shower saves.', tag: 'Hot water', cluster: 'water', impact: 'medium', thumb: 'photo-family-kitchen-720',
    keys: ['shower', 'bath', 'hot water', 'water bill', 'water meter'],
    score: { base: 2, use_eshower: 5, goal_cut: 1 }, why: { use_eshower: 'Electric showers are among the most powerful things in a home.', base: 'Hot water is a bigger share of bills than most people think.' } },
  { id: 'heated-airer-vs-tumble-dryer', path: 'uk/home-energy/heated-airer-vs-tumble-dryer/', q: 'Heated airer or tumble dryer: which is cheaper?', short: 'Airer, three kinds of dryer and a dehumidifier, per load.', tag: 'Laundry', cluster: 'water', impact: 'medium', thumb: 'thumb-laundry',
    keys: ['airer', 'tumble', 'dryer', 'drying', 'heat pump dryer'],
    score: { base: 1, use_dryer: 6 }, why: { use_dryer: 'Vented and condenser dryers cost two to three times as much per load as an airer.' } },
  { id: 'washing-machine-and-dishwasher', path: 'uk/home-energy/washing-machine-and-dishwasher/', q: 'What does a wash cost, and is the dishwasher cheaper?', short: 'Cost per load at 20, 30 or 40°C, and dishwasher against washing up.', tag: 'Laundry', cluster: 'water', impact: 'small', thumb: 'thumb-laundry',
    keys: ['washing machine', 'wash', 'dishwasher', 'washing up', '30 degrees', 'laundry'],
    score: { base: 1, goal_cut: 1 }, why: { base: 'Small, easy wins: wash cooler and run full loads.', goal_cut: 'Washing at 30°C instead of 40°C cuts the energy by about a third.' } },
  { id: 'dehumidifier-running-costs', path: 'uk/home-energy/dehumidifier-running-costs/', q: 'How much does a dehumidifier cost to run?', short: 'Compressor or desiccant, including drying washing indoors.', tag: 'Laundry', cluster: 'water', impact: 'small', thumb: 'photo-appliances-720',
    keys: ['dehumidifier', 'damp', 'condensation', 'mould'],
    score: { base: 0, use_dehum: 5 }, why: { use_dehum: 'See what running yours costs, and whether it can replace the dryer.' } },
  { id: 'cooking-costs', path: 'uk/home-energy/cooking-costs/', q: 'Which is the cheapest way to cook?', short: 'Oven, hob, induction, microwave, slow cooker and air fryer, side by side.', tag: 'Cooking', cluster: 'kitchen', impact: 'small', thumb: 'thumb-gas-hob',
    keys: ['cooking', 'cheapest way to cook', 'microwave', 'slow cooker', 'induction', 'hob', 'gas hob'],
    score: { base: 1, use_airfryer: 1 }, why: { base: 'Small sums per meal, but they add up over a year.' } },
  { id: 'air-fryer-vs-oven', path: 'uk/home-energy/air-fryer-vs-oven/', q: 'Is an air fryer cheaper to run than an oven?', short: 'The same meal, cooked both ways.', tag: 'Cooking', cluster: 'kitchen', impact: 'small', thumb: 'thumb-air-fryer',
    keys: ['air fryer', 'oven'],
    score: { base: 0, use_airfryer: 4 }, why: { use_airfryer: "Check when your air fryer really beats the oven, and when it doesn't." } },
  { id: 'appliance-running-costs', path: 'uk/home-energy/appliance-running-costs/', q: 'What does any appliance cost to run?', short: 'Enter the watts from the label and how long you use it.', tag: 'Any appliance', cluster: 'kitchen', impact: 'small', thumb: 'photo-kitchen-720',
    keys: ['appliance', 'kettle', 'tv', 'telly', 'kwh', 'watts', 'electricity cost', 'fridge', 'computer'],
    score: { base: 1 }, why: { base: 'For anything else you plug in.' } },
  { id: 'device-charging', path: 'uk/home-energy/device-charging-cost/', q: 'How much does it cost to charge my devices?', short: 'Phone, tablet, laptop, watch, e-bike and more, per charge and per year.', tag: 'Gadgets', cluster: 'kitchen', impact: 'small', thumb: 'photo-kitchen-720',
    keys: ['charge', 'charging', 'phone', 'iphone', 'ipad', 'tablet', 'laptop', 'macbook', 'devices', 'e-bike', 'ebike', 'scooter', 'watch', 'gadgets'],
    score: { base: 1, use_ebike: 4 }, why: { base: 'Quick reassurance: phones and tablets cost very little to charge.', use_ebike: 'An e-bike or e-scooter costs more to charge than a phone, but still far less than fuel.' } },
  { id: 'heat-pump-worth-it', path: 'uk/home-energy/is-a-heat-pump-worth-it/', q: 'Is a heat pump worth it?', short: 'Running costs against your boiler, the £7,500 grant and the payback.', tag: 'Worth it?', cluster: 'upgrades', impact: 'big', thumb: 'thumb-heat-pump',
    keys: ['heat pump', 'air source', 'boiler upgrade', 'grant', 'bus'],
    score: { base: 0, goal_buy: 7, heat_gas: 1, heat_oil: 4, heat_heatpump: -20 }, why: { goal_buy: 'The biggest heating decision most homes will make.', heat_oil: 'Off-gas homes can get a £9,000 grant until March 2027.' } },
  { id: 'solar-panels-worth-it', path: 'uk/home-energy/are-solar-panels-worth-it/', q: 'Are solar panels worth it?', short: 'Savings, export payments and payback, with or without a battery.', tag: 'Worth it?', cluster: 'upgrades', impact: 'big', thumb: 'thumb-solar-home',
    keys: ['solar', 'panels', 'pv', 'battery', 'export', 'seg'],
    score: { base: 0, goal_buy: 6, use_solar: 4 }, why: { goal_buy: 'A typical system costs £7,000 or more, so the payback matters.', use_solar: 'Already have panels? Check whether a battery would pay.' } },
  { id: 'christmas-lights', path: 'uk/home-energy/christmas-lights-cost/', q: 'How much do Christmas lights cost to run?', short: 'Every set of lights, from 1 December to Twelfth Night.', tag: 'Christmas', cluster: 'christmas', impact: 'small', thumb: 'photo-home-heating-720', seasonal: true,
    keys: ['christmas lights', 'fairy lights', 'lights', 'inflatable', 'decorations'],
    score: { base: 1, goal_xmas: 8 }, why: { goal_xmas: 'Usually pennies a day for LEDs. Old filament lights cost much more.', base: 'Seasonal: worth a quick check this month.' } },
  { id: 'christmas-dinner', path: 'uk/home-energy/cost-of-cooking-christmas-dinner/', q: 'What does Christmas dinner cost to cook?', short: 'Oven, hob, air fryer and microwave, for the whole table.', tag: 'Christmas', cluster: 'christmas', impact: 'small', thumb: 'photo-family-kitchen-720', seasonal: true,
    keys: ['christmas dinner', 'turkey', 'roast', 'christmas'],
    score: { base: 0, goal_xmas: 8 }, why: { goal_xmas: 'See what the big day costs to cook, oven to microwave.', base: 'Seasonal: worth a quick check this month.' } },
  // ---- Money & bills ----
  { id: 'subscription-audit', area: 'money', path: 'uk/money/subscription-cost-calculator/', q: 'Which subscriptions should I cancel?', short: 'List what you pay for, mark what you use, and see what to cut first.', tag: 'Money', cluster: 'subscriptions', impact: 'medium', thumb: 'thumb-savings',
    keys: ['subscription', 'subscriptions', 'cancel', 'streaming', 'gym', 'direct debit', 'standing order', 'monthly payments', 'apps', 'membership', 'netflix', 'spotify', 'disney'],
    score: { base: 2, goal_cut: 4 }, why: { base: 'Most people pay for at least one thing they no longer use.', goal_cut: 'Cancelling one unused subscription often beats a month of switching lights off.' } },
  // ---- Car & travel ----
  { id: 'ev-vs-petrol', area: 'car', path: 'uk/car/electric-vs-petrol-car-running-costs/', q: 'Is an electric car cheaper to run than petrol?', short: 'Fuel against charging at home and on the road, per mile and per year.', tag: 'Car', cluster: 'motoring', impact: 'big', thumb: 'thumb-solar-home',
    keys: ['electric car', 'ev', 'petrol', 'diesel', 'charging', 'charge', 'car', 'mpg', 'miles', 'fuel', 'running costs'],
    score: { base: 1, goal_buy: 3 }, why: { base: 'Running costs can differ by hundreds of pounds a year.', goal_buy: 'Weighing up your next car? Start with what it costs to run.' } }
];
CALCS.forEach((c) => { if (!c.area) c.area = 'home-energy'; });

export const AREAS = {
  'home-energy': { name: 'Home & energy', path: 'uk/home-energy/', nav: 'hub' },
  money: { name: 'Money & bills', path: 'uk/money/', nav: 'money', soon: ['TV and broadband: what you really pay', 'Phone contract or SIM-only?'] },
  car: { name: 'Car & travel', path: 'uk/car/', nav: 'car', soon: ['Lease, PCP or buy outright?', 'What does my car cost a mile?'] }
};

export const byId = Object.fromEntries(CALCS.map((c) => [c.id, c]));

export const CLUSTERS = [
  ['bills', 'Bills and tariffs'],
  ['heating', 'Heating and keeping warm'],
  ['water', 'Hot water and laundry'],
  ['kitchen', 'Cooking, appliances and gadgets'],
  ['upgrades', 'Is it worth it?'],
  ['christmas', 'Christmas'],
  ['subscriptions', 'Subscriptions and regular payments'],
  ['motoring', 'Running a car']
];

export const IMPACT = { big: 'Big money', medium: 'Worth a look', small: 'Small but quick' };
