// Single source of truth for every calculator: drives the hub, homepage, finder, related links and search.
// impact: rough size of the money at stake for a typical home ('big' = hundreds of £ a year or a big purchase).
// score: finder weights. Keys: base, heat_<gas|electric|heatpump|oil>, use_<item>, goal_<cut|buy|jan|xmas>.
// why: the reason shown when that key lifts this calculator into someone's picks.
export const CALCS = [
  { id: 'home-running-costs', path: 'uk/home-energy/home-running-costs/', q: 'What does my home cost to run?', short: "See what each appliance costs you a month, with gas and standing charges added in.", tag: 'Start here', cluster: 'bills', impact: 'big', thumb: 'photo-smart-meter-720',
    keys: ['home', 'house', 'whole', 'appliances', 'running costs', 'monthly', 'smart meter', 'standing charge', 'where my money goes'],
    score: { base: 4, goal_cut: 3 }, why: { base: "See where your money really goes, so you know what's worth tackling first.", goal_cut: 'The quickest way to spot which habits cost you most.' } },
  { id: 'energy-bill-increase', path: 'uk/home-energy/energy-bill-increase/', q: 'How much has my energy bill gone up?', short: "Put in what you use and see your bill before and after the January rise.", tag: 'January change', cluster: 'bills', impact: 'big', thumb: 'thumb-energy-bill',
    keys: ['bill', 'price cap', 'january', 'increase', 'go up', 'standing charge', 'standing charges', 'smart meter', 'unit rate', 'energy prices', 'meter reading'],
    score: { base: 4, goal_jan: 8 }, why: { base: 'Energy prices went up by about a quarter on 1 January.', goal_jan: "See what January's prices mean for your home, not an average one." } },
  { id: 'fixed-vs-variable-tariff', path: 'uk/home-energy/fixed-vs-variable-energy/', q: 'Should I fix my energy tariff?', short: "Compare a fixed deal you've been offered with staying on the price cap.", tag: 'Bills', cluster: 'bills', impact: 'big', thumb: 'thumb-gas-hob',
    keys: ['fix', 'fixed', 'variable', 'tariff', 'deal', 'switch', 'standing charge', 'standing charges', 'unit rate'],
    score: { base: 2, goal_cut: 2, goal_jan: 4 }, why: { goal_jan: "If you've been offered a fixed deal, this shows whether it's likely to be worth it.", goal_cut: 'A good fixed deal can save more than any single change of habit.' } },
  { id: 'economy-7', path: 'uk/home-energy/economy-7/', q: 'Is Economy 7 worth it for me?', short: "Find out whether you use enough at night for cheaper night rates to pay.", tag: 'Bills', cluster: 'bills', impact: 'big', thumb: 'photo-smart-meter-720',
    keys: ['economy 7', 'e7', 'night rate', 'off peak', 'time of use', 'storage heater', 'night storage', 'storage heaters', 'off-peak'],
    score: { base: 0, use_e7: 9, heat_electric: 4 }, why: { use_e7: "You're on Economy 7, so how much you use at night decides whether it's worth it.", heat_electric: 'With electric heating, cheap night rates can pay off if you can heat overnight.' } },
  { id: 'energy-payment', area: 'home-energy', path: 'uk/home-energy/100-energy-payment-checker/', q: 'Will I get the £100 energy payment?', short: 'Check if you get the £100 Household Energy Payment from 4 January 2027, and how it will be paid.', tag: 'Bills', cluster: 'bills', impact: 'medium', thumb: 'thumb-energy-payment',
    keys: ['£100 energy payment', '100 energy payment', 'household energy payment', 'energy payment', 'council tax energy payment', 'gov energy payment', 'energy bill help', 'cost of living payment', 'bands a to d', 'council tax band', 'winter payment'],
    score: { base: 3, goal_jan: 6 }, why: { base: 'Most homes in England get £100 from 4 January 2027. Check you will.' } },
  { id: 'energy-direct-debit', path: 'uk/home-energy/energy-direct-debit-checker/', q: 'Is my energy Direct Debit right?', short: 'Check whether you pay too much or too little each month, with your balance and the 2027 price cap.', tag: 'Bills', cluster: 'bills', impact: 'big', thumb: 'thumb-energy-direct-debit',
    keys: ['direct debit', 'energy direct debit', 'monthly payment', 'payment too high', 'direct debit too high', 'direct debit increase', 'credit balance', 'in credit', 'in debit', 'energy debt', 'refund credit', 'energy account balance'],
    score: { base: 2, goal_jan: 6 }, why: { base: 'Suppliers often change Direct Debits after prices change. Check the new figure is fair.', goal_jan: 'Prices went up on 1 January, so many Direct Debits are being reset now.' } },
  { id: 'low-standing-charge', path: 'uk/home-energy/low-standing-charge-tariff/', q: 'Would a low standing charge tariff save me money?', short: 'See whether a lower daily charge and higher unit rate would cost you more or less.', tag: 'Bills', cluster: 'bills', impact: 'medium', thumb: 'photo-smart-meter-720',
    keys: ['standing charge', 'standing charges', 'daily charge', 'low standing charge', 'no standing charge', 'zero standing charge', 'low user', 'low use', 'small flat'],
    score: { base: 1 }, why: { base: 'Standing charges are the most complained-about part of energy bills.' } },
  { id: 'electric-heater-running-costs', path: 'uk/home-energy/electric-heater-running-costs/', q: 'How much does an electric heater cost to run?', short: 'What a fan, oil-filled or convector heater costs by the hour, the day and the winter.', tag: 'Heating', cluster: 'heating', impact: 'big', thumb: 'thumb-thermostat',
    keys: ['heater', 'oil filled', 'radiator', 'fan heater', 'convector', 'halogen', '2kw'],
    score: { base: 0, use_heater: 7, heat_electric: 5 }, why: { use_heater: 'A 2kW heater is often the most expensive thing in the house to run.', heat_electric: 'With electric heating, this is most of your bill.' } },
  { id: 'gas-vs-electric-heating', path: 'uk/home-energy/gas-vs-electric-heating/', q: 'Is gas or electric heating cheaper?', short: 'Compare a gas boiler, a plug-in heater and a heat pump for the same amount of heat.', tag: 'Heating', cluster: 'heating', impact: 'big', thumb: 'thumb-heat-pump',
    keys: ['gas vs electric', 'boiler', 'central heating', 'one room', 'heating', 'heating costs'],
    score: { base: 1, heat_gas: 2, use_heater: 4 }, why: { use_heater: 'Check whether your plug-in heater really is cheaper than putting the heating on.', heat_gas: 'See when warming one room beats heating the whole house.' } },
  { id: 'electric-blanket-vs-heating', path: 'uk/home-energy/electric-blanket-running-costs/', q: 'Electric blanket or heating the room?', short: 'What each costs for an evening, and over a whole winter.', tag: 'Heating', cluster: 'heating', impact: 'medium', thumb: 'photo-home-heating-720',
    keys: ['blanket', 'heated throw', 'throw', 'bed'],
    score: { base: 0, use_blanket: 4, use_heater: 2 }, why: { use_blanket: 'See how much a blanket saves compared with heating the room.', use_heater: 'A blanket can keep you as cosy as a heater for a fraction of the cost.' } },
  { id: 'shower-cost', path: 'uk/home-energy/shower-cost/', q: 'How much does a shower cost, and is a bath cheaper?', short: 'The cost of a shower, with the water, and what a shorter one saves.', tag: 'Hot water', cluster: 'water', impact: 'medium', thumb: 'thumb-shower-cost',
    keys: ['shower', 'bath', 'hot water', 'water bill', 'water meter', 'water company', 'water rates', 'sewerage', 'metered', 'immersion', 'immersion heater'],
    score: { base: 2, use_eshower: 5, goal_cut: 1 }, why: { use_eshower: 'An electric shower uses more power than almost anything else in your home.', base: 'Hot water is a bigger part of most bills than people expect.' } },
  { id: 'heated-airer-vs-tumble-dryer', path: 'uk/home-energy/heated-airer-vs-tumble-dryer/', q: 'Heated airer or tumble dryer: which is cheaper?', short: 'What it costs to dry a load on an airer, in a tumble dryer or with a dehumidifier.', tag: 'Laundry', cluster: 'water', impact: 'medium', thumb: 'thumb-laundry',
    keys: ['airer', 'tumble', 'dryer', 'drying', 'heat pump dryer'],
    score: { base: 1, use_dryer: 6 }, why: { use_dryer: 'An older tumble dryer can cost two or three times as much per load as an airer.' } },
  { id: 'washing-machine-and-dishwasher', path: 'uk/home-energy/washing-machine-and-dishwasher/', q: 'What does it cost to wash clothes and dishes, and is the dishwasher cheaper?', short: 'What a wash costs at different temperatures, and whether the dishwasher is cheaper than the sink.', tag: 'Laundry', cluster: 'water', impact: 'small', thumb: 'thumb-laundry',
    keys: ['washing machine', 'wash', 'dishwasher', 'washing up', '30 degrees', 'laundry', 'water bill', 'water meter', 'water company', 'sewerage', 'metered'],
    score: { base: 1, goal_cut: 1 }, why: { base: 'Some of the easiest savings there are: wash cooler and wait for full loads.', goal_cut: 'Washing at 30°C instead of 40°C uses about a third less energy.' } },
  { id: 'dehumidifier-running-costs', path: 'uk/home-energy/dehumidifier-running-costs/', q: 'How much does a dehumidifier cost to run?', short: 'What a dehumidifier costs to run, including when you use it to dry washing.', tag: 'Laundry', cluster: 'water', impact: 'small', thumb: 'photo-appliances-720',
    keys: ['dehumidifier', 'damp', 'condensation', 'mould'],
    score: { base: 0, use_dehum: 5 }, why: { use_dehum: 'See what yours costs to run, and whether it could replace the tumble dryer.' } },
  { id: 'cooking-costs', path: 'uk/home-energy/cooking-costs/', q: 'Which is the cheapest way to cook?', short: 'Oven, hob, microwave, slow cooker and air fryer, compared for the same meal.', tag: 'Cooking', cluster: 'kitchen', impact: 'small', thumb: 'thumb-gas-hob',
    keys: ['cooking', 'cheapest way to cook', 'microwave', 'slow cooker', 'induction', 'hob', 'gas hob', 'cooker'],
    score: { base: 1, use_airfryer: 1 }, why: { base: 'Pennies a meal, but it adds up over a year.' } },
  { id: 'air-fryer-vs-oven', path: 'uk/home-energy/air-fryer-vs-oven/', q: 'Is an air fryer cheaper to run than an oven?', short: 'Cook the same meal both ways and see which costs less.', tag: 'Cooking', cluster: 'kitchen', impact: 'small', thumb: 'thumb-air-fryer',
    keys: ['air fryer', 'oven'],
    score: { base: 0, use_airfryer: 4 }, why: { use_airfryer: "Find out when your air fryer really beats the oven, and when it doesn't." } },
  { id: 'appliance-running-costs', path: 'uk/home-energy/appliance-running-costs/', q: 'What does any appliance cost to run?', short: "Put in the watts from the label and how long it's on, and we'll do the rest.", tag: 'Any appliance', cluster: 'kitchen', impact: 'small', thumb: 'photo-kitchen-720',
    keys: ['appliance', 'kettle', 'tv', 'telly', 'kwh', 'watts', 'electricity cost', 'fridge', 'computer', 'freezer', 'fridge freezer', 'chest freezer', 'toaster', 'microwave', 'games console', 'console', 'ps5', 'playstation', 'xbox', 'nintendo', 'vacuum', 'vacuum cleaner', 'hoover', 'hair dryer', 'hairdryer', 'straighteners', 'hair straighteners', 'pc', 'gaming pc', 'router', 'wifi router', 'led', 'bulb', 'bulbs', 'light bulb', 'lighting', 'standby', 'fan', 'iron', 'coffee machine', 'bread maker', 'blender'],
    score: { base: 1 }, why: { base: 'For anything else you plug in.' } },
  { id: 'device-charging', path: 'uk/home-energy/device-charging-cost/', q: 'How much does it cost to charge my devices?', short: 'What it costs to charge your phone, tablet, laptop or e-bike over a year.', tag: 'Gadgets', cluster: 'kitchen', impact: 'small', thumb: 'thumb-device-charging',
    keys: ['charge', 'charging', 'phone', 'iphone', 'ipad', 'tablet', 'laptop', 'macbook', 'devices', 'e-bike', 'ebike', 'scooter', 'watch', 'gadgets'],
    score: { base: 1, use_ebike: 4 }, why: { base: 'Good news: phones and tablets cost very little to charge.', use_ebike: 'An e-bike costs more to charge than a phone, but still far less than petrol.' } },
  { id: 'heat-pump-worth-it', path: 'uk/home-energy/is-a-heat-pump-worth-it/', q: 'Is a heat pump worth it?', short: 'Running costs against your boiler, the £7,500 grant, and how long it takes to pay back.', tag: 'Worth it?', cluster: 'upgrades', impact: 'big', thumb: 'thumb-heat-pump',
    keys: ['heat pump', 'air source', 'boiler upgrade', 'grant', 'bus'],
    score: { base: 0, goal_buy: 7, heat_gas: 1, heat_oil: 4, heat_heatpump: -20 }, why: { goal_buy: 'The biggest heating decision most homes will ever make.', heat_oil: 'Off-gas homes can get a £9,000 grant until March 2027.' } },
  { id: 'new-boiler', path: 'uk/home-energy/is-a-new-boiler-worth-it/', q: 'Is a new boiler worth it?', short: 'What a more efficient boiler would save on gas, and how long it takes to pay for itself.', tag: 'Worth it?', cluster: 'upgrades', impact: 'big', thumb: 'thumb-new-boiler',
    keys: ['boiler', 'new boiler', 'replace boiler', 'boiler replacement', 'combi', 'condensing', 'old boiler', 'boiler efficiency', 'gas boiler', 'central heating'],
    score: { base: 0, goal_buy: 6, heat_gas: 2, heat_heatpump: -20 }, why: { goal_buy: 'A new boiler costs thousands, so check what it really saves first.', heat_gas: 'An old boiler can waste a third of the gas you pay for.' } },
  { id: 'solar-panels-worth-it', path: 'uk/home-energy/are-solar-panels-worth-it/', q: 'Are solar panels worth it?', short: 'How long panels take to pay for themselves, and whether a battery is worth adding.', tag: 'Worth it?', cluster: 'upgrades', impact: 'big', thumb: 'thumb-solar-roof',
    keys: ['solar', 'solar panels', 'panels', 'pv', 'battery', 'solar battery', 'home battery', 'battery storage', 'add a battery', 'export', 'seg'],
    score: { base: 0, goal_buy: 6, use_solar: 4 }, why: { goal_buy: 'A typical system costs £7,000 or more, so it\'s worth knowing when you\'d get it back.', use_solar: 'Already have panels? See whether adding a battery would pay.' } },
  { id: 'christmas-lights', path: 'uk/home-energy/christmas-lights-cost/', q: 'How much do Christmas lights cost to run?', short: 'What your lights cost to run from 1 December to Twelfth Night.', tag: 'Christmas', cluster: 'christmas', impact: 'small', thumb: 'photo-home-heating-720', seasonal: true,
    keys: ['christmas lights', 'fairy lights', 'lights', 'inflatable', 'decorations'],
    score: { base: 1, goal_xmas: 8 }, why: { goal_xmas: 'LEDs cost pennies a day. Old-style bulbs cost a lot more.', base: 'A quick one to check this month.' } },
  { id: 'christmas-dinner', path: 'uk/home-energy/cost-of-cooking-christmas-dinner/', q: 'What does Christmas dinner cost to cook?', short: 'What the big meal costs to cook, from the turkey to the pudding.', tag: 'Christmas', cluster: 'christmas', impact: 'small', thumb: 'thumb-family-evening', seasonal: true,
    keys: ['christmas dinner', 'turkey', 'roast', 'christmas'],
    score: { base: 0, goal_xmas: 8 }, why: { goal_xmas: 'See what the big day costs to cook. It\'s less than you might think.', base: 'Seasonal: worth a quick check this month.' } },
  // ---- Money & bills ----
  { id: 'council-tax-band', area: 'money', path: 'uk/money/council-tax-band-checker/', q: 'Am I in the wrong council tax band?', short: "Estimate what your home was worth in 1991 (2003 in Wales) and see whether your band looks right.", tag: 'Money', cluster: 'bills', impact: 'big', thumb: 'thumb-council-tax-band',
    keys: ['council tax', 'council tax band', 'wrong band', 'challenge council tax', 'rebanding', 'council tax refund', 'band a', 'band d', '1991 value', 'valuation office', 'voa'],
    score: { base: 2, goal_cut: 4 }, why: { base: 'Some homes are in too high a band, and a lower one can mean a refund going back years.' } },
  { id: 'budget-planner', area: 'money', path: 'uk/money/budget-planner/', q: 'Budget planner: where does my money go?', short: "Put in what comes in and goes out, weekly, monthly or yearly, and see what's left and where it goes.", tag: 'Money', cluster: 'saving', impact: 'big', thumb: 'thumb-budget-planner',
    keys: ['budget', 'budget planner', 'budgeting', 'monthly budget', 'household budget', 'budget calculator', 'spending', 'outgoings', 'income and expenditure', 'money left', 'where does my money go', 'cost of living', 'bills'],
    score: { base: 2, goal_jan: 6, goal_cut: 4 }, why: { base: 'Seeing every cost in one place is the quickest way to find where to cut.', goal_jan: 'January is when most people sit down to sort their budget.' } },
  { id: 'subscription-audit', area: 'money', path: 'uk/money/subscription-cost-calculator/', q: 'Which subscriptions should I cancel?', short: 'List what you pay for, mark what you use, and see what to cancel first.', tag: 'Money', cluster: 'subscriptions', impact: 'medium', thumb: 'thumb-subscriptions',
    keys: ['subscription', 'subscriptions', 'cancel', 'streaming', 'gym', 'direct debit', 'standing order', 'monthly payments', 'apps', 'membership', 'netflix', 'spotify', 'disney', 'ai', 'ai assistant', 'chatgpt', 'claude', 'gemini', 'copilot'],
    score: { base: 2, goal_cut: 4 }, why: { base: 'Most of us pay for at least one thing we no longer use.', goal_cut: 'Cancelling one forgotten subscription can save more than months of switching lights off.' } },
  { id: 'gym-membership', area: 'money', path: 'uk/money/is-my-gym-membership-worth-it/', q: 'Is my gym membership worth it?', short: 'See what each visit really costs you, and how often you need to go for it to beat paying as you go.', tag: 'Money', cluster: 'subscriptions', impact: 'medium', thumb: 'thumb-gym',
    keys: ['gym', 'gym membership', 'membership', 'fitness', 'leisure centre', 'swimming', 'classes', 'pay as you go', 'cost per visit', 'cancel gym', 'january', 'new year', 'subscription', 'subscriptions', 'puregym', 'david lloyd', 'the gym group'],
    score: { base: 1, goal_cut: 3 }, why: { base: 'January is when people join, and February is when many stop going.', goal_cut: 'A membership you rarely use can cost more per visit than a day pass.' } },
  { id: 'habit-savings', area: 'money', path: 'uk/money/what-would-i-save-if-i-quit/', q: 'What would I save if I quit?', short: 'Coffees, cigarettes, drinks or takeaways: see what stopping or cutting down saves over a month and a year.', tag: 'Money', cluster: 'saving', impact: 'medium', thumb: 'thumb-savings-jar',
    keys: ['habit', 'give up', 'giving up', 'quit', 'stop', 'cut down', 'resolution', 'new year', 'resolutions', 'lent', 'stoptober', 'coffee', 'costa', 'starbucks', 'latte', 'smoking', 'cigarettes', 'vape', 'alcohol', 'dry january', 'beer', 'wine', 'pub', 'takeaway', 'lunch', 'save money'],
    score: { base: 1, goal_cut: 4 }, why: { base: 'Small things you buy every week add up to more than you might expect.', goal_cut: 'See what one small change is worth over a year.' } },
  { id: 'bill-split', area: 'money', path: 'uk/money/moving-in-together-bill-split/', q: 'Moving in together: how should we split the bills?', short: 'Split rent and bills by take-home pay, 50/50 or your own way, and see what you each have left.', tag: 'Money', cluster: 'subscriptions', impact: 'big', thumb: 'thumb-moving-in-couple',
    keys: ['split bills', 'split', 'splitting', 'share bills', 'couple', 'couples', 'partner', 'moving in', 'moving in together', 'living together', 'rent', 'mortgage', 'household bills', 'council tax', '50/50', 'joint account', 'fair', 'take home', 'housemate', 'girlfriend', 'boyfriend', 'husband', 'wife', 'valentine'],
    score: { base: 1, goal_cut: 2, goal_buy: 3 }, why: { base: 'Settle who pays what before you move in, not after.', goal_buy: 'See what you each have left before you take on a home together.' } },
  { id: 'tv-broadband', area: 'money', path: 'uk/money/tv-and-broadband-cost/', q: 'What am I really paying for TV and broadband?', short: 'See what your package costs over the next year, and whether switching now or later would save you money.', tag: 'Money', cluster: 'contracts', impact: 'big', thumb: 'thumb-broadband',
    keys: ['tv', 'broadband', 'sky', 'virgin', 'virgin media', 'freeview', 'bt', 'talktalk', 'internet', 'wifi', 'package', 'bundle', 'contract', 'price rise', 'streaming', 'cancel'],
    score: { base: 2, goal_cut: 4 }, why: { base: 'TV and broadband is one of the biggest monthly bills after energy.', goal_cut: 'Moving off an expensive package can save hundreds of pounds a year.' } },
  { id: 'phone-contract', area: 'money', path: 'uk/money/phone-contract-or-sim-only/', q: 'Phone contract or SIM-only: which is cheaper?', short: 'Compare a phone contract with buying the handset and a SIM-only deal, over the whole contract.', tag: 'Money', cluster: 'contracts', impact: 'medium', thumb: 'thumb-phone-contract',
    keys: ['phone', 'mobile', 'sim only', 'sim-only', 'sim', 'contract', 'iphone', 'samsung', 'handset', 'upgrade', 'airtime', 'ee', 'o2', 'vodafone', 'three'],
    score: { base: 1, goal_cut: 3, goal_buy: 3 }, why: { base: 'The gap is often several hundred pounds over two years.', goal_cut: 'Coming to the end of a phone contract is one of the easiest times to save.', goal_buy: 'Getting a new phone? Check this before you sign.' } },
  { id: 'take-home-pay', area: 'money', path: 'uk/money/take-home-pay-calculator/', q: 'What will I take home from my salary?', short: 'Your pay after Income Tax, National Insurance, pension and student loan, a year, month and week.', tag: 'Money', cluster: 'pay', impact: 'big', thumb: 'thumb-take-home-pay',
    keys: ['take home pay', 'take-home pay', 'salary calculator', 'net pay', 'after tax', 'salary after tax', 'income tax calculator', 'tax calculator', 'paye', 'national insurance', 'how much will i get paid', 'monthly pay', 'wage calculator', 'hourly rate', 'payslip'],
    score: { base: 2, goal_jan: 3 }, why: { base: 'Knowing what really lands in your account is the starting point for any budget.' } },
  { id: 'side-income', area: 'money', path: 'uk/money/side-income-tax-checker/', q: 'Do I need to tell HMRC about my side income?', short: 'A yes or no for online selling, gigs and freelance work, what tax you\'d owe, and what changes in April 2027.', tag: 'Money', cluster: 'pay', impact: 'medium', thumb: 'thumb-planning',
    keys: ['side income', 'side hustle', 'side hustle tax', 'hmrc', 'trading allowance', 'vinted', 'ebay', 'etsy', 'selling online', 'online selling', 'self employed', 'self-employed', 'self assessment', 'tax return', 'freelance', 'gig work', 'extra income', 'second income', 'delivery driver', 'dog walking', 'tutoring', 'content creator', '£1,000 allowance', '£3,000 allowance'],
    score: { base: 1, goal_jan: 2 }, why: { base: 'Tax return deadlines are easy to miss if you earn a bit on the side.' } },
  { id: 'pay-rise', area: 'money', path: 'uk/money/pay-rise-take-home-calculator/', q: 'How much of my pay rise will I actually keep?', short: 'See what a pay rise really adds to your take-home pay, after tax, National Insurance, pension and student loan.', tag: 'Money', cluster: 'pay', impact: 'medium', thumb: 'thumb-payslip',
    keys: ['pay rise', 'payrise', 'salary', 'take home', 'take-home', 'tax', 'income tax', 'national insurance', 'ni', 'net pay', 'wage', 'promotion', 'bonus', 'student loan', '100k', 'scotland', 'scottish tax'],
    score: { base: 1 }, why: { base: 'Useful any time a pay rise or a new job is on the table.' } },
  { id: 'baby-costs', area: 'money', path: 'uk/money/maternity-pay-calculator/', q: 'What will we live on during maternity leave?', short: 'Your take-home month by month on maternity pay, with Child Benefit, against what your baby costs.', tag: 'Money', cluster: 'pay', impact: 'big', thumb: 'thumb-baby-costs',
    keys: ['maternity pay', 'maternity leave', 'smp', 'statutory maternity pay', 'baby costs', 'cost of a baby', 'new baby', 'having a baby', 'parental leave', 'shared parental leave', 'child benefit', 'pregnant', 'pregnancy', 'paternity'],
    score: { base: 1 }, why: { base: 'For parents-to-be working out what they will live on during leave.' } },
  { id: 'redundancy-pay', area: 'money', path: 'uk/money/redundancy-pay-calculator/', q: 'How much redundancy pay will I get?', short: 'Your statutory redundancy pay, notice period and what\'s tax-free, from your age, service and pay.', tag: 'Money', cluster: 'pay', impact: 'big', thumb: 'thumb-redundancy-pay',
    keys: ['redundancy', 'redundancy pay', 'made redundant', 'statutory redundancy', 'redundancy calculator', 'notice pay', 'pay in lieu of notice', 'pilon', 'laid off', 'job loss', 'lost my job'],
    score: { base: 1 }, why: { base: 'For anyone facing redundancy who wants to check what they are owed.' } },
  { id: 'nursery', area: 'money', path: 'uk/money/nursery-costs-calculator/', q: 'What will nursery really cost us?', short: 'Your nursery bill after the free hours and Tax-Free Childcare, what is left of your pay, and the £100,000 cliff edge.', tag: 'Money', cluster: 'pay', impact: 'big', cluster: 'pay', impact: 'big', thumb: 'thumb-planning',
    keys: ['nursery', 'nursery fees', 'childcare', 'child care', 'childminder', 'free hours', '30 hours', '15 hours', 'free childcare', 'tax-free childcare', 'tax free childcare', 'going back to work', 'return to work', 'maternity', 'baby', 'toddler', 'preschool', '100k', '£100,000', 'adjusted net income', 'working parents'],
    score: { base: 1 }, why: { base: 'For parents weighing up nursery fees against going back to work.' } },
  { id: 'new-job', area: 'money', path: 'uk/money/is-a-new-job-worth-it/', q: 'Is the new job worth it?', short: 'Compare take-home pay after tax, pension and the commute, and what you earn for every hour including travel.', tag: 'Money', cluster: 'pay', impact: 'medium', thumb: 'thumb-job-offer',
    keys: ['new job', 'job offer', 'job', 'salary', 'commute', 'commuting', 'travel to work', 'office', 'hybrid', 'work from home', 'season ticket', 'train', 'pension', 'employer pension', 'take home', 'take-home', 'pay rise', 'career', 'change jobs'],
    score: { base: 1 }, why: { base: 'A bigger salary can shrink fast once tax and a longer commute are taken off.' } },
  { id: 'savings-growth', area: 'money', path: 'uk/money/savings-and-pension-growth-calculator/', q: 'What could my savings or pension grow to?', short: 'See how monthly saving grows with compound interest, tax relief and your employer\'s money, after fees and inflation.', tag: 'Money', cluster: 'saving', impact: 'big', thumb: 'thumb-savings-jar',
    keys: ['compound interest', 'compound', 'interest', 'savings', 'saving', 'invest', 'investing', 'investment', 'pension', 'pensions', 'retirement', 'isa', 'stocks and shares', 'grow', 'growth', 'workplace pension', 'tax relief', 'employer contribution'],
    score: { base: 1 }, why: { base: 'The earlier you start, the harder your money works. See it for yourself.' } },
  { id: 'junior-isa', area: 'money', path: 'uk/money/junior-isa-calculator/', q: 'What could a Junior ISA be worth at 18?', short: 'What regular payments could grow to in cash or investments, and what you\'d need to put in to reach a target.', tag: 'Money', cluster: 'saving', impact: 'medium', thumb: 'thumb-junior-isa',
    keys: ['junior isa', 'jisa', 'junior isa calculator', 'children\'s savings', 'child savings', 'kids savings', 'saving for children', 'saving for a child', 'grandchildren', 'grandparents', 'baby', 'child trust fund', 'ctf', 'isa', 'savings', 'invest', 'uni fund', 'first car'],
    score: { base: 1 }, why: { base: 'A little each month from when they\'re small can add up by 18.' } },
  { id: 'moving-house', area: 'money', path: 'uk/money/cost-of-moving-house/', q: 'How much will it cost to move house?', short: 'Stamp Duty, LBTT or LTT, plus solicitor, survey, estate agent, mortgage fees and removals, all added up.', tag: 'Money', cluster: 'home-buying', impact: 'big', thumb: 'thumb-moving-house',
    keys: ['moving house', 'moving home', 'move house', 'stamp duty', 'sdlt', 'lbtt', 'ltt', 'land transaction tax', 'buying a house', 'buying a home', 'first time buyer', 'first-time buyer', 'conveyancing', 'solicitor', 'estate agent', 'survey', 'removals', 'house', 'property', 'second home', 'buy to let'],
    score: { base: 1 }, why: { base: 'Moving soon? Stamp Duty and fees can add up to more than you think.' } },
  { id: 'mortgage-overpay', area: 'money', path: 'uk/money/mortgage-overpayment-calculator/', q: 'What will my mortgage cost, and is it worth overpaying?', short: 'Your monthly payment, the total interest, and how much overpaying would save.', tag: 'Money', cluster: 'home-buying', impact: 'big', thumb: 'thumb-mortgage',
    keys: ['mortgage', 'mortgages', 'overpay', 'overpayment', 'overpaying', 'repayment', 'interest only', 'interest-only', 'remortgage', 'interest rate', 'lump sum', 'pay off mortgage', 'early repayment'],
    score: { base: 1, goal_cut: 2 }, why: { base: 'For most homeowners the mortgage is the biggest bill of all.', goal_cut: 'A small overpayment each month can save thousands in interest.' } },
  { id: 'mortgage-rate-rise', area: 'money', path: 'uk/money/mortgage-rate-rise-calculator/', q: 'How much will my mortgage go up?', short: 'What a rate rise, or the end of a fixed deal, adds to your monthly payment.', tag: 'Money', cluster: 'home-buying', impact: 'big', thumb: 'thumb-mortgage',
    keys: ['mortgage rate', 'rate rise', 'interest rate rise', 'base rate', 'bank rate', 'tracker', 'fixed rate ending', 'fix ending', 'svr', 'standard variable rate', 'remortgage', 'mortgage payment', 'mortgage go up'],
    score: { base: 1 }, why: { base: 'Bank Rate rose to 4% in November 2026, and many fixed deals are ending.' } },
  { id: 'premium-bonds', area: 'money', path: 'uk/money/premium-bonds-calculator/', q: 'What would I really win from Premium Bonds?', short: 'What you\'d typically win in a year, not just the average, against a savings account after tax.', tag: 'Money', cluster: 'saving', impact: 'medium', thumb: 'thumb-premium-bonds',
    keys: ['premium bonds', 'ns&i', 'nsi', 'prize draw', 'premium bond odds', 'premium bonds calculator', 'ernie', 'are premium bonds worth it', 'savings'],
    score: { base: 1 }, why: { base: 'Shows what a typical person really wins, which is usually less than the headline rate.' } },
  { id: 'savings-tax', area: 'money', path: 'uk/money/savings-tax-calculator/', q: 'How much tax will I pay on my savings?', short: 'Tax on your savings interest now and from April 2027, when the rates rise to 24%, 44% and 49%.', tag: 'Money', cluster: 'saving', impact: 'medium', thumb: 'thumb-savings-tax',
    keys: ['savings tax', 'tax on savings', 'savings interest', 'interest tax', 'personal savings allowance', 'psa', 'starting rate for savings', 'isa', 'cash isa', 'savings', 'interest', 'tax', '24%', 'budget'],
    score: { base: 0 }, why: { base: 'Tax on savings interest rises to 24% for basic-rate taxpayers from April 2027.' } },
  { id: 'state-pension-tax', area: 'money', path: 'uk/money/state-pension-tax-calculator/', q: 'Will I pay tax on my State Pension?', short: 'Your 2027/28 tax, including the new Pension Tax Allowance.', tag: 'Money', cluster: 'saving', impact: 'medium', thumb: 'thumb-retired-couple',
    keys: ['state pension', 'state pension tax', 'pension tax', 'pensioner', 'pensioners', 'retired', 'retirement', 'pension tax allowance', 'simple assessment', 'personal allowance', 'tax on pension'],
    score: { base: 0 }, why: { base: 'From April 2027 the full State Pension is above the tax-free allowance.' } },
  // ---- Car & travel ----
  { id: 'commute', area: 'car', path: 'uk/car/train-commute-cost-calculator/', q: 'Which train ticket is cheapest for my commute?', short: 'Season, Flexi or day returns for the days you actually go in, and what each office day costs.', tag: 'Travel', cluster: 'motoring', impact: 'medium', thumb: 'thumb-commute',
    keys: ['season ticket', 'flexi season', 'train ticket', 'commute', 'commuting', 'rail fare', 'train fare', 'annual season ticket', 'monthly season ticket', 'hybrid working', 'office days', 'travel to work'],
    score: { base: 1, goal_jan: 2 }, why: { base: 'With hybrid working, a full season ticket is often no longer the cheapest option.' } },
  { id: 'ev-vs-petrol', area: 'car', path: 'uk/car/electric-vs-petrol-car-running-costs/', q: 'Is an electric car cheaper to run than petrol?', short: 'Petrol against charging at home and on the road, per mile and per year.', tag: 'Car', cluster: 'motoring', impact: 'big', thumb: 'thumb-ev-charging',
    keys: ['electric car', 'ev', 'petrol', 'diesel', 'charging', 'charge', 'car', 'mpg', 'miles', 'fuel', 'running costs'],
    score: { base: 1, goal_buy: 3 }, why: { base: 'The running costs can differ by hundreds of pounds a year.', goal_buy: 'Thinking about your next car? Start with what it costs to run.' } },
  { id: 'lease-pcp-buy', area: 'car', path: 'uk/car/lease-pcp-or-buy/', q: 'Should I lease, take PCP or buy my next car?', short: 'Compare a lease, a PCP deal and buying over the same time, counting what the car is worth at the end.', tag: 'Car', cluster: 'motoring', impact: 'big', thumb: 'thumb-car-finance',
    keys: ['lease', 'leasing', 'car lease', 'pcp', 'pch', 'personal contract hire', 'personal contract purchase', 'hire purchase', 'hp', 'car finance', 'balloon', 'buy a car', 'new car', 'car loan', 'car'],
    score: { base: 1, goal_buy: 3 }, why: { base: 'The cheapest monthly payment is not always the cheapest deal.', goal_buy: 'Getting a new car? Check the full cost of each way to pay.' } },
  { id: 'company-car', area: 'car', path: 'uk/car/company-car-or-allowance/', q: 'Should I take the company car or the car allowance?', short: "Company car tax against what's left of an allowance after tax, with your mileage, fuel and salary sacrifice counted.", tag: 'Car', cluster: 'motoring', impact: 'big', thumb: 'thumb-car-finance',
    keys: ['company car', 'company car tax', 'car allowance', 'cash allowance', 'benefit in kind', 'bik', 'p11d', 'salary sacrifice', 'electric company car', 'ev salary sacrifice', 'mileage allowance', '55p', '45p', 'amap', 'business miles', 'mileage relief', 'fuel card', 'fuel benefit', 'work car'],
    score: { base: 1, goal_buy: 2 }, why: { base: 'The right choice can be worth thousands of pounds a year.', goal_buy: 'If your employer offers a car or cash, compare them before you buy.' } },
  { id: 'car-cost-per-mile', area: 'car', path: 'uk/car/car-cost-per-mile/', q: 'What does my car cost a mile?', short: 'Fuel, insurance, tax, servicing and lost value, added up per mile and per year.', tag: 'Car', cluster: 'motoring', impact: 'big', thumb: 'thumb-petrol-pump',
    keys: ['cost per mile', 'per mile', 'car cost', 'running costs', 'car running costs', 'mileage', 'mpg', 'insurance', 'car tax', 'ved', 'depreciation', 'amap', 'running a car'],
    score: { base: 1 }, why: { base: 'Most people only count the fuel. The real cost per mile is usually far higher.' } }
];
CALCS.forEach((c) => { if (!c.area) c.area = 'home-energy'; });

export const AREAS = {
  'home-energy': { name: 'Home & energy', path: 'uk/home-energy/', nav: 'hub' },
  money: { name: 'Money & bills', path: 'uk/money/', nav: 'money', soon: [] },
  car: { name: 'Car & travel', path: 'uk/car/', nav: 'car', soon: [] }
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
  ['contracts', 'Phone, TV and broadband'],
  ['pay', 'Work and pay'],
  ['saving', 'Saving and pensions'],
  ['home-buying', 'Buying and owning a home'],
  ['motoring', 'Buying and running a car']
];

// When each calculator first went on the site, from git history (the build runs where the repo is).
// A calculator counts as new for NEW_DAYS after it's added, but only if added after the launch batch.
import { execSync } from 'node:child_process';
export const NEW_SINCE = '2026-12-15', NEW_DAYS = 21;
const ADDED = (() => {
  const map = {};
  try {
    const log = execSync("git log --diff-filter=A --format=@%as --name-only -- 'uk/*/*/index.html'", { encoding: 'utf8' });
    let d = '';
    log.split('\n').forEach((l) => { if (l.startsWith('@')) d = l.slice(1); else if (l.trim()) map[l.trim().replace(/index\.html$/, '')] = d; });
  } catch { /* no git: nothing is marked new */ }
  return map;
})();
const TODAY = new Date().toISOString().slice(0, 10);
const addDays = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
// A page git knows about but never 'added' was renamed from an older one, so it isn't new. Only untracked pages default to today.
const TRACKED = (() => { try { return new Set(execSync("git ls-files 'uk/*/*/index.html'", { encoding: 'utf8' }).split('\n').map((l) => l.replace(/index\.html$/, ''))); } catch { return new Set(); } })();
CALCS.forEach((c) => { c.added = ADDED[c.path] || (TRACKED.has(c.path) ? '2026-12-01' : TODAY); c.newUntil = c.added >= NEW_SINCE ? addDays(c.added, NEW_DAYS) : null; });

export const IMPACT = { big: 'Big money', medium: 'Worth a look', small: 'Small but quick' };

// Guides, for the site search (kept apart from CALCS so the calculator finder doesn't recommend them)
export const GUIDE_INDEX = [
  { q: 'Junior ISAs explained: is one right for your child?', path: 'uk/guides/junior-isa-explained/', short: 'Cash or investments, what it could be worth at 18, who controls the money, and when an ordinary savings account is better.',
    keys: ['junior isa', 'jisa', 'cash junior isa', 'stocks and shares junior isa', 'children\'s savings', 'saving for children', 'grandparents', 'grandchildren', 'child trust fund', 'ctf', '£100 rule', '£9,000 allowance'] },
  { q: 'Is an electric car through salary sacrifice worth it?', path: 'uk/guides/electric-car-salary-sacrifice/', short: 'What it really takes from your pay each month, how the tax goes up to 2031, and what you could owe if you leave your job.',
    keys: ['salary sacrifice', 'salary sacrifice car', 'ev salary sacrifice', 'electric car salary sacrifice', 'electric car scheme', 'car through work', 'company car tax', 'benefit in kind', 'bik', 'early termination', 'octopus ev', 'tusker'] },
  { q: 'Paid less than 55p a mile for work? How to claim the tax back', path: 'uk/guides/claim-tax-back-on-work-mileage/', short: 'Work out your mileage tax relief for this year and the last four, which miles count, and how to claim.',
    keys: ['mileage tax relief', 'mileage allowance relief', 'mileage claim', 'claim mileage', '55p a mile', '45p a mile', 'business mileage', 'work mileage', 'p87', 'mileage log', 'tax back', 'tax refund', 'hmrc mileage', 'job expenses'] },
  { q: 'Side income and tax: when do you need to tell HMRC?', path: 'uk/guides/side-income-tax/', short: 'The £1,000 limit, why it goes up to £3,000 in April 2027, selling your own things, and what to do if you missed a deadline.',
    keys: ['side income', 'side hustle', 'trading allowance', 'hmrc', 'vinted', 'ebay', 'etsy', 'selling online', 'self assessment', 'tax return', 'freelance', 'gig work', 'late registration', '31 january', '£3,000 allowance'] },
  { q: "Season ticket, Flexi Season or day tickets: what's cheapest?", path: 'uk/guides/season-ticket-or-flexi-season/', short: 'How to find the cheapest train ticket for the days you really travel, the refund rule to know, and fares from March 2027.',
    keys: ['season ticket', 'flexi season', 'flexi season ticket', 'train ticket', 'commute', 'commuting', 'rail fares', 'rail fares 2027', 'fare rise', 'fare freeze', '60p a mile', 'season ticket refund', 'hybrid working', 'railcard'] },
  { q: 'Are Premium Bonds worth it?', path: 'uk/guides/are-premium-bonds-worth-it/', short: "What you'd really win in a typical year, how it compares with savings after tax, and who Premium Bonds suit.",
    keys: ['premium bonds', 'are premium bonds worth it', 'ns&i', 'nsi', 'prize draw', 'premium bond odds', 'ernie', 'savings', 'tax-free savings', 'cash isa'] },
  { q: 'Where does my pay go? How take-home pay works', path: 'uk/guides/how-take-home-pay-works/', short: 'Tax, National Insurance, pension and student loan explained, with examples and how to check your payslip and tax code.',
    keys: ['take home pay', 'take-home pay', 'payslip', 'tax code', '1257l', 'emergency tax', 'income tax', 'national insurance', 'student loan', 'net pay', 'salary after tax', 'marriage allowance', 'personal allowance'] },
  { q: "Maternity pay: what you'll get, and how to plan for the drop", path: 'uk/guides/maternity-pay-explained/', short: 'What each stage of maternity pay leaves you with after tax, who qualifies, the dates to remember and what helps.',
    keys: ['maternity pay', 'maternity leave', 'smp', 'statutory maternity pay', 'maternity allowance', 'matb1', 'keeping in touch days', 'shared parental leave', 'child benefit', 'new baby', 'having a baby', 'pregnant', 'pregnancy'] },
  { q: "Made redundant? What you're owed, and what to do first", path: 'uk/guides/made-redundant-what-youre-owed/', short: "Redundancy pay, notice and tax, your rights before it's final, the deadlines, and what you can claim.",
    keys: ['redundancy', 'redundancy pay', 'made redundant', 'redundancy rights', 'notice pay', 'redundancy tax', 'unfair dismissal', 'consultation', 'job loss', 'lost my job', 'jobseekers allowance', 'insolvent employer'] },
  { q: 'The £100 energy payment: who gets it, and when', path: 'uk/guides/100-household-energy-payment/', short: 'About 20 million homes in England get £100 from 4 January 2027. Who qualifies, how it is paid and what to do if you miss out.',
    keys: ['£100 energy payment', '100 energy payment', 'household energy payment', 'energy payment', 'gov energy payment', 'council tax energy payment', 'energy bill help', 'bands a to d'] },
  { q: 'Are you in the wrong council tax band?', path: 'uk/guides/wrong-council-tax-band/', short: 'Why bands still use 1991 values, the evidence the Valuation Office accepts, the risk of going up a band and how refunds work.',
    keys: ['council tax', 'council tax band', 'wrong band', 'challenge council tax', 'rebanding', 'council tax refund', 'valuation office', 'band review', '1991'] },
  { q: 'Why has my energy Direct Debit gone up, and is it right?', path: 'uk/guides/energy-direct-debit-gone-up/', short: "How suppliers set your energy Direct Debit, why it rises in January, how to check it's fair and how to get credit back.",
    keys: ['direct debit', 'energy direct debit', 'direct debit gone up', 'energy bill', 'credit balance', 'refund energy credit', 'monthly payment', 'price cap', 'debit balance'] },
  { q: 'How to make a budget that actually works', path: 'uk/guides/how-to-make-a-budget/', short: 'Work from take-home pay, turn every bill into a monthly figure, plan for the yearly ones and cut the big three first.',
    keys: ['budget', 'budgeting', 'how to budget', 'monthly budget', 'household budget', '50/30/20', 'save money', 'money tips', 'spending', 'new year'] },
  { q: 'What does nursery really cost? Free hours and Tax-Free Childcare', path: 'uk/guides/what-nursery-really-costs/', short: 'How the free hours and Tax-Free Childcare cut a nursery bill in England, who qualifies, and the extra charges to ask about.',
    keys: ['nursery', 'nursery fees', 'childcare', 'free hours', '30 hours', '15 hours', 'free childcare', 'tax-free childcare', 'tax free childcare', 'childminder', 'going back to work', 'maternity', 'toddler', 'baby', '100k', 'universal credit childcare'] },
  { q: 'Is an electric car cheaper to run than petrol?', path: 'uk/guides/is-an-electric-car-cheaper-to-run/', short: 'Home, street and rapid charging against petrol, vehicle tax, the Electric Car Grant and the pay-per-mile charge from 2028.',
    keys: ['electric car', 'ev', 'electric vehicle', 'charging', 'home charging', 'public charging', 'rapid charging', 'petrol', 'running costs', 'road tax', 'vehicle tax', 'ved', 'pay per mile', 'evED', 'electric car grant', 'expensive car supplement', 'hybrid'] },
  { q: 'Lease, PCP or buy? Car finance explained', path: 'uk/guides/lease-pcp-or-buy-car-finance-explained/', short: 'What leasing, PCP, hire purchase and buying really cost, your right to hand a car back, and where car finance claims stand.',
    keys: ['car finance', 'pcp', 'lease', 'leasing', 'hire purchase', 'hp', 'personal contract hire', 'balloon payment', 'voluntary termination', 'car finance claim', 'commission', 'mis-sold', 'fca', 'compensation', 'buy a car', 'car loan'] },
  { q: 'Is the new job worth it? What to compare beyond the salary', path: 'uk/guides/is-a-new-job-worth-it/', short: 'Take-home pay, the real cost of a longer commute, and your pay per hour including travel.',
    keys: ['new job', 'job offer', 'salary', 'commute', 'commuting', 'take home', 'pension', 'hybrid', 'office', 'travel to work', 'tax relief', 'season ticket'] },
  { q: 'How much does a gym membership cost?', path: 'uk/guides/gym-membership-cost-per-visit/', short: 'Average prices at the big UK gym chains, what each visit costs you, and the new subscription rules from 1 January 2027.',
    keys: ['gym', 'gym prices', 'average gym cost', 'puregym', 'the gym group', 'david lloyd', 'nuffield health', 'day pass', 'gym membership', 'membership', 'cancel', 'subscription', 'subscriptions', 'subscription traps', 'cooling off', 'january', 'new year', 'leisure centre'] },
  { q: 'Will I pay tax on my State Pension from April 2027?', path: 'uk/guides/state-pension-tax-2027/', short: 'Who pays, how the new Pension Tax Allowance works, and worked examples.',
    keys: ['state pension', 'state pension tax', 'pension tax allowance', 'pensioner', 'retired', 'simple assessment', 'personal allowance', 'tax', 'marriage allowance'] },
  { q: 'Savings tax rises to 24%: how to keep your interest tax-free', path: 'uk/guides/savings-tax-2027/', short: 'What changes in April 2027, the allowances that stay, and five ways to pay less.',
    keys: ['savings tax', 'tax on savings', 'interest', 'isa', 'cash isa', 'personal savings allowance', 'fixed rate bond', 'premium bonds', 'savings', '24%'] },
  { q: 'Your fixed mortgage deal is ending: what to do', path: 'uk/guides/fixed-mortgage-ending/', short: 'When to lock in a new rate, the cost of the standard variable rate, and what to do if you can\'t afford it.',
    keys: ['mortgage', 'fixed rate', 'remortgage', 'product transfer', 'standard variable rate', 'svr', 'tracker', 'bank rate', 'interest rate', 'mortgage ending'] },
  { q: 'Higher-rate taxpayer? You may be owed pension tax relief', path: 'uk/guides/claim-higher-rate-pension-tax-relief/', short: 'How to check if you\'re owed extra pension tax relief, how much, and how to claim up to four years back.',
    keys: ['pension tax relief', 'tax relief', 'higher rate', '40%', 'relief at source', 'net pay', 'self assessment', 'tax return', 'claim', 'reclaim', 'backdate', 'sipp', 'nest', 'pension', 'tax refund'] },
  { q: 'Is it cheaper to leave the heating on all day?', path: 'uk/guides/is-it-cheaper-to-leave-heating-on-all-day/', short: 'For most homes with a boiler, no. Why, the exceptions, and what really cuts the bill.',
    keys: ['heating on all day', 'heating on low', 'leave the heating on', 'heating', 'central heating', 'thermostat', 'timer', 'boiler', 'heat pump', 'storage heater', 'myth', 'cheaper heating', 'radiator'] },
  { q: 'The £100,000 tax trap, and how to get out of it', path: 'uk/guides/100k-tax-trap/', short: 'Why you keep only 38p of each extra pound between £100,000 and £125,140, and how pension contributions win it back.',
    keys: ['100k', '100,000', '£100,000', 'tax trap', '60% tax', '60 percent', 'personal allowance', 'taper', 'adjusted net income', 'salary sacrifice', 'childcare', 'tax-free childcare', 'high earner', 'bonus', 'pension', 'tax'] },
  { q: "The power of compound interest: start early, but it's never too late", path: 'uk/guides/compound-interest-start-early/', short: 'What £100 a month could grow to from 25, 35, 45 or 55, and what a Junior ISA could do from birth.',
    keys: ['compound interest', 'compound', 'interest', 'investing', 'invest', 'pension', 'pensions', 'saving', 'savings', 'start early', 'never too late', 'junior isa', 'isa', 'kids', 'children', 'child', 'baby', 'in my 50s', 'retirement', 'workplace pension', 'tax relief', 'employer contribution', 'auto-enrolment'] },
  { q: "January's energy price rise, explained", path: 'uk/guides/january-2027-energy-price-cap/', short: "What the January 2027 price cap rise means, who it affects, and what you can still do.",
    keys: ['price cap', 'january', 'price rise', 'energy prices', 'ofgem', 'bill increase', 'energy bill', 'gas price', 'electricity price'] },
  { q: 'What does Christmas dinner cost to cook?', path: 'uk/guides/cost-of-cooking-christmas-dinner/', short: 'The energy cost of a roast for six on an electric or gas cooker, plus the lights.',
    keys: ['christmas dinner', 'christmas', 'turkey', 'roast', 'cooking', 'oven', 'christmas lights'] }
].map((g) => ({ ...g, areaName: 'Guide' }));

// Which guides each calculator points to (shown as a "Read the guide" box on the calculator page)
const G = { sacrifice: 'uk/guides/electric-car-salary-sacrifice/', mileage: 'uk/guides/claim-tax-back-on-work-mileage/', jisa: 'uk/guides/junior-isa-explained/', side: 'uk/guides/side-income-tax/', rail: 'uk/guides/season-ticket-or-flexi-season/', pb: 'uk/guides/are-premium-bonds-worth-it/', pay: 'uk/guides/how-take-home-pay-works/', mat: 'uk/guides/maternity-pay-explained/', red: 'uk/guides/made-redundant-what-youre-owed/', ep: 'uk/guides/100-household-energy-payment/', ct: 'uk/guides/wrong-council-tax-band/', dd: 'uk/guides/energy-direct-debit-gone-up/', budget: 'uk/guides/how-to-make-a-budget/', nursery: 'uk/guides/what-nursery-really-costs/', ev: 'uk/guides/is-an-electric-car-cheaper-to-run/', finance: 'uk/guides/lease-pcp-or-buy-car-finance-explained/', heat: 'uk/guides/is-it-cheaper-to-leave-heating-on-all-day/', cap: 'uk/guides/january-2027-energy-price-cap/', k100: 'uk/guides/100k-tax-trap/', relief: 'uk/guides/claim-higher-rate-pension-tax-relief/', compound: 'uk/guides/compound-interest-start-early/', xmas: 'uk/guides/cost-of-cooking-christmas-dinner/', sp: 'uk/guides/state-pension-tax-2027/', sav: 'uk/guides/savings-tax-2027/', mort: 'uk/guides/fixed-mortgage-ending/', gym: 'uk/guides/gym-membership-cost-per-visit/', job: 'uk/guides/is-a-new-job-worth-it/' };
export const CALC_GUIDES = {
  'junior-isa': [G.jisa, G.compound],
  'company-car': [G.sacrifice, G.mileage],
  'side-income': [G.side, G.pay],
  'commute': [G.rail, G.job], 'premium-bonds': [G.pb, G.sav], 'take-home-pay': [G.pay], 'baby-costs': [G.mat, G.nursery], 'redundancy-pay': [G.red, G.budget],
  'home-running-costs': [G.heat, G.cap], 'energy-bill-increase': [G.cap], 'energy-direct-debit': [G.dd, G.cap], 'budget-planner': [G.budget], 'council-tax-band': [G.ct, G.ep], 'energy-payment': [G.ep, G.ct], 'fixed-vs-variable-tariff': [G.cap],
  'electric-heater-running-costs': [G.heat], 'gas-vs-electric-heating': [G.heat], 'electric-blanket-vs-heating': [G.heat],
  'economy-7': [G.heat], 'heat-pump-worth-it': [G.heat], 'new-boiler': [G.heat],
  'christmas-dinner': [G.xmas], 'christmas-lights': [G.xmas],
  'nursery': [G.nursery, G.k100], 'pay-rise': [G.k100, G.relief], 'low-standing-charge': [G.cap], 'savings-growth': [G.relief, G.sav], 'state-pension-tax': [G.sp, G.sav], 'savings-tax': [G.sav, G.sp], 'mortgage-rate-rise': [G.mort], 'mortgage-overpay': [G.mort], 'car-cost-per-mile': [G.k100, G.job], 'gym-membership': [G.gym], 'subscription-audit': [G.gym], 'new-job': [G.job]
};
// More guide links where the guide genuinely helps with that calculator (the January guide sets out the new per-kWh rates every appliance calculator uses)
[['pay-rise', G.pay], ['new-job', G.rail], ['savings-tax', G.pb], ['nursery', G.mat], ['take-home-pay', G.budget], ['subscription-audit', G.budget], ['energy-bill-increase', G.dd], ['energy-direct-debit', G.ep], ['savings-growth', G.compound], ['savings-growth', G.jisa], ['baby-costs', G.jisa], ['habit-savings', G.compound], ['new-job', G.nursery], ['ev-vs-petrol', G.ev], ['lease-pcp-buy', G.finance], ['car-cost-per-mile', G.ev], ['car-cost-per-mile', G.finance], ['mortgage-overpay', G.compound], ['pay-rise', G.job], ['moving-house', G.mort],
 ['cooking-costs', G.xmas], ['air-fryer-vs-oven', G.xmas],
 ...['appliance-running-costs', 'cooking-costs', 'air-fryer-vs-oven', 'shower-cost', 'washing-machine-and-dishwasher', 'heated-airer-vs-tumble-dryer', 'dehumidifier-running-costs', 'device-charging'].map((id) => [id, G.cap])
].forEach(([id, g]) => { const l = (CALC_GUIDES[id] = CALC_GUIDES[id] || []); if (!l.includes(g)) l.push(g); });


// Short topic names for the A to Z page. Every calculator needs one: the build stops if any is missing.
export const AZ_NAMES = {
  'junior-isa': 'Junior ISA', 'side-income': 'Side income and HMRC',
  'air-fryer-vs-oven': 'Air fryer or oven', 'appliance-running-costs': 'Appliance running costs', 'bill-split': 'Bill split for couples', 'budget-planner': 'Budget planner',
  'car-cost-per-mile': 'Car cost per mile', 'company-car': 'Company car or car allowance', 'device-charging': 'Charging phones and laptops', 'christmas-dinner': 'Christmas dinner',
  'christmas-lights': 'Christmas lights', 'cooking-costs': 'Cooking costs compared', 'dehumidifier-running-costs': 'Dehumidifier running costs',
  'economy-7': 'Economy 7', 'energy-direct-debit': 'Energy Direct Debit check', 'electric-blanket-vs-heating': 'Electric blanket or heating', 'ev-vs-petrol': 'Electric car or petrol',
  'electric-heater-running-costs': 'Electric heater running costs', 'energy-bill-increase': 'Energy bill increase',
  'fixed-vs-variable-tariff': 'Fixed or variable energy tariff', 'gas-vs-electric-heating': 'Gas or electric heating',
  'gym-membership': 'Gym membership', 'heat-pump-worth-it': 'Heat pumps', 'heated-airer-vs-tumble-dryer': 'Heated airer or tumble dryer',
  'home-running-costs': 'Home running costs', 'lease-pcp-buy': 'Lease, PCP or buy a car', 'low-standing-charge': 'Low standing charge tariffs',
  'mortgage-overpay': 'Mortgage overpayments', 'mortgage-rate-rise': 'Mortgage rate rise', 'moving-house': 'Moving house costs',
  'new-boiler': 'New boiler', 'new-job': 'New job', 'nursery': 'Nursery costs', 'energy-payment': '£100 energy payment', 'commute': 'Train commute costs', 'premium-bonds': 'Premium Bonds', 'redundancy-pay': 'Redundancy pay', 'baby-costs': 'Maternity pay and baby costs', 'council-tax-band': 'Council tax band check', 'take-home-pay': 'Take-home pay', 'pay-rise': 'Pay rise',
  'phone-contract': 'Phone contract or SIM-only', 'habit-savings': 'Quitting a habit', 'savings-growth': 'Savings and pension growth',
  'shower-cost': 'Showers and baths', 'solar-panels-worth-it': 'Solar panels', 'state-pension-tax': 'State Pension tax',
  'subscription-audit': 'Subscriptions', 'savings-tax': 'Tax on savings', 'tv-broadband': 'TV and broadband',
  'washing-machine-and-dishwasher': 'Washing machine and dishwasher'
};

// The guides page, grouped by what people need. Each guide goes in one group only, and the build stops if any is missing.
// Small square pictures live in assets/img/guides/<guide>.webp (176 x 176).
export const GUIDE_GROUPS = [
  { id: 'energy', name: 'Energy bills', guides: [
    ['january-2027-energy-price-cap', "What's changed, who it affects and what you can still do."],
    ['100-household-energy-payment', "Who gets it, how it's paid, and the 1 March deadline."],
    ['energy-direct-debit-gone-up', "How to check it's fair, and how to get credit back."],
    ['is-it-cheaper-to-leave-heating-on-all-day', "For most homes, no. Why, and the exceptions."],
    ['cost-of-cooking-christmas-dinner', "The cost for a family of six, on gas or electric."]
  ] },
  { id: 'work', name: 'Work, pay and tax', guides: [
    ['how-take-home-pay-works', "Tax, National Insurance and how to check your payslip."],
    ['side-income-tax', "Selling online, freelancing, and which limit applies to you."],
    ['claim-tax-back-on-work-mileage', "How much you can claim, and how to go back four years."],
    ['is-a-new-job-worth-it', "Pay after tax, the longer commute, and your time."],
    ['made-redundant-what-youre-owed', "Redundancy pay, notice, your rights and the deadlines."],
    ['100k-tax-trap', "Why you keep 38p in the pound, and how to win it back."]
  ] },
  { id: 'savings', name: 'Savings and pensions', guides: [
    ['savings-tax-2027', "What changes in April 2027, and five ways to pay less."],
    ['are-premium-bonds-worth-it', "What you'd really win in a typical year."],
    ['compound-interest-start-early', "What £100 a month could grow to, whenever you start."],
    ['claim-higher-rate-pension-tax-relief', "How to check if you're missing out, and claim it back."],
    ['state-pension-tax-2027', "Who pays, and how the new allowance works."]
  ] },
  { id: 'home', name: 'Home and budget', guides: [
    ['how-to-make-a-budget', "Start from take-home pay, and plan for the yearly bills."],
    ['fixed-mortgage-ending', "When to lock in a rate, and what to do if it's too much."],
    ['wrong-council-tax-band', "How to check, the evidence that works, and the risk."],
    ['gym-membership-cost-per-visit', "Prices at the big chains, and your right to cancel."]
  ] },
  { id: 'family', name: 'Family', guides: [
    ['what-nursery-really-costs', "Free hours, Tax-Free Childcare and the extra charges."],
    ['maternity-pay-explained', "What each stage leaves you with, and how to plan."],
    ['junior-isa-explained', "Cash or investments, and who controls the money."]
  ] },
  { id: 'travel', name: 'Car and travel', guides: [
    ['is-an-electric-car-cheaper-to-run', "Home, street and rapid charging against petrol."],
    ['lease-pcp-or-buy-car-finance-explained', "What each really costs, and handing a car back early."],
    ['electric-car-salary-sacrifice', "What it takes from your pay, and what if you leave."],
    ['season-ticket-or-flexi-season', "The cheapest ticket for the days you really travel."]
  ] }
];
// "Worth reading now" on the guides page. Each changes by itself on the day after its until date (UK time).
export const GUIDES_NOW = [
  [{ id: 'january-2027-energy-price-cap', why: 'Prices went up on 1 January', until: '2027-03-31' }, { id: 'savings-tax-2027', why: 'New rates from 6 April', from: '2027-04-01' }],
  [{ id: '100-household-energy-payment', why: 'Councils start paying on 4 January', until: '2027-03-01' }, { id: 'fixed-mortgage-ending', why: 'Is your deal ending this year?', from: '2027-03-02' }],
  [{ id: 'claim-higher-rate-pension-tax-relief', why: 'Tax returns are due by 31 January', until: '2027-01-31' }, { id: 'state-pension-tax-2027', why: 'The rules change in April 2027', from: '2027-02-01' }]
];
{
  const all = GUIDE_INDEX.map((g) => g.path.split('/')[2]), used = GUIDE_GROUPS.flatMap((g) => g.guides.map((x) => x[0]));
  const bad = [...all.filter((x) => used.filter((y) => y === x).length !== 1), ...[...used, ...GUIDES_NOW.flat().map((x) => x.id)].filter((x) => !all.includes(x))];
  if (bad.length) throw new Error('Guides missing from GUIDE_GROUPS, or listed twice: ' + bad.join(', '));
}
