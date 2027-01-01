// "Not sure where to start?" on the home page. Pick a topic, say what sounds like you, get three tools or guides.
// calc: an id from calculators.mjs. guide: the last part of a guide's address. on: the answers it suits.
// w: order within an answer, highest first. goal: spend (less), plan (ahead), claim (not missing out).
// asked: never used to fill a gap when someone has picked a different answer.
// until: last day it shows. months: only in these months. tests/start.test.js checks nothing is left out.
import { byId, GUIDE_INDEX, IMPACT } from './calculators.mjs';

const c = (calc, on, w, goal, why, extra = {}) => ({ calc, on, w, goal, why, ...extra });
const g = (guide, on, w, goal, why, extra = {}) => ({ guide, on, w, goal, why, ...extra });

export const GOALS = [['spend', 'Spend less'], ['plan', 'Plan ahead'], ['claim', "Check I'm not missing out"]];

export const TOPICS = [
  { id: 'energy', label: 'Energy bills', all: 'uk/home-energy/', allText: 'See everything on home energy',
    options: [['up', "My bill's gone up"], ['deal', "I'm choosing a tariff"], ['heat', 'Heating and hot water'], ['wash', 'Washing and drying'], ['cook', 'Cooking'], ['things', 'Appliances and gadgets'], ['upgrade', 'Heat pump, boiler or solar']],
    picks: [
      c('energy-bill-increase', ['up'], 2.9, ['plan'], "See what January's rise adds to your own bill, not an average one."),
      c('energy-direct-debit', ['up'], 2.6, ['claim'], 'Check whether your supplier is asking for the right amount.'),
      c('energy-payment', ['up'], 2.5, ['claim'], 'Most homes in England get £100. Check if yours does.', { until: '2027-02-28' }),
      c('home-running-costs', ['up', 'things'], 2.2, ['spend'], 'See which things in your home cost the most, so you know where to start.'),
      c('fixed-vs-variable-tariff', ['deal'], 2, ['plan', 'spend'], "Compare a fixed deal with the price cap before you sign up."),
      c('low-standing-charge', ['deal'], 1.2, ['spend'], "Can help if you don't use much energy. Costs more if you do."),
      c('economy-7', ['deal'], 1.4, ['spend'], 'Cheaper nights, dearer days. See if you use enough at night.'),
      c('electric-heater-running-costs', ['heat'], 1.8, ['plan'], 'Often the most expensive thing in the house to run.'),
      c('gas-vs-electric-heating', ['heat'], 1.7, ['plan'], 'See whether heating one room beats putting the boiler on.'),
      c('electric-blanket-vs-heating', ['heat'], 1.1, ['spend'], 'Warming you costs far less than warming the room.'),
      c('shower-cost', ['heat'], 1.3, ['spend'], 'See what a shorter shower saves you over a year.'),
      g('is-it-cheaper-to-leave-heating-on-all-day', ['heat'], 1, ['spend'], 'For most homes, no. Here\'s why, and when it\'s different.'),
      c('heated-airer-vs-tumble-dryer', ['wash'], 1.6, ['spend'], 'Drying is one of the easiest places to save.'),
      c('washing-machine-and-dishwasher', ['wash'], 1.2, ['spend'], 'See what cooler washes and full loads save you.'),
      c('dehumidifier-running-costs', ['wash', 'things'], .9, ['plan'], 'What one costs to run, and whether it beats the dryer.'),
      c('cooking-costs', ['cook'], 1.1, ['spend'], 'The same meal cooked different ways, side by side.'),
      c('air-fryer-vs-oven', ['cook'], 1, ['spend'], 'Often cheaper for small meals. See what it saves you.'),
      c('appliance-running-costs', ['things', 'cook'], 1.1, ['plan'], 'Put in the watts from the label and see what it costs.'),
      c('device-charging', ['things'], .8, ['plan'], 'Phones cost pennies. E-bikes and laptops are worth a look.'),
      c('heat-pump-worth-it', ['upgrade'], 1.5, ['plan'], 'Running costs, the grant and how long it takes to pay back.'),
      c('new-boiler', ['upgrade'], 1.4, ['plan'], 'Check what a new one would really save before you spend thousands.'),
      c('solar-panels-worth-it', ['upgrade'], 1.3, ['plan'], "See when you'd get your money back, with or without a battery."),
      c('christmas-lights', ['things'], 2.5, ['plan'], 'LEDs cost pennies. Older bulbs cost a lot more.', { months: [11, 12] }),
      c('christmas-dinner', ['cook'], 2.5, ['plan'], 'Less than you might think.', { months: [11, 12] })
    ] },
  { id: 'bills', label: 'Other household bills', all: 'uk/money/', allText: 'See everything on money and bills',
    options: [['budget', 'Making a budget'], ['council', 'Council tax'], ['tv', 'TV, broadband or phone'], ['subs', 'Subscriptions and gym'], ['habits', 'Cutting back on treats'], ['split', 'Moving in with someone']],
    picks: [
      c('budget-planner', ['budget', 'habits'], 2.5, ['plan'], 'See every cost in one place. It makes it easier to spot what to cut.'),
      g('how-to-make-a-budget', ['budget'], 1.5, ['plan'], 'How to make one that lasts past January.'),
      c('council-tax-band', ['council'], 2.2, ['claim'], "Some homes are in too high a band, and you could get years of it back."),
      g('wrong-council-tax-band', ['council'], 1.2, ['claim'], 'How to challenge it, and the risk of it going up instead.'),
      c('tv-broadband', ['tv'], 2, ['spend'], "See what your package really costs, and what you'd save by changing."),
      c('phone-contract', ['tv'], 1.8, ['spend'], 'Coming to the end of a contract? This is a good time to save.'),
      c('subscription-audit', ['subs', 'habits'], 2.3, ['spend'], "Most of us pay for something we don't use any more."),
      c('gym-membership', ['subs'], 1.4, ['spend'], 'See what each visit costs, and how often you need to go.'),
      c('habit-savings', ['habits'], 1.9, ['spend'], 'See what one small change is worth over a year.'),
      c('bill-split', ['split'], 1.3, ['plan'], 'Agree who pays what before you move in, not after.')
    ] },
  { id: 'pay', label: 'Pay and tax', all: 'uk/money/pay-and-tax/', allText: 'See everything on pay, work and tax',
    options: [['take', "What I'll take home"], ['rise', 'A pay rise or new job'], ['side', 'I earn a bit on the side'], ['drive', 'I drive for work'], ['redundant', 'I might lose my job'], ['high', 'I earn over £50,000']],
    picks: [
      c('take-home-pay', ['take', 'rise'], 2.4, ['plan'], 'Your pay after tax, National Insurance, pension and student loan.'),
      g('how-take-home-pay-works', ['take'], 1, ['plan'], 'What each line on your payslip means.'),
      c('side-income', ['side'], 2.3, ['claim'], 'A yes or no on telling HMRC, and the date you need to do it by.'),
      g('side-income-tax', ['side'], 1.5, ['claim'], 'What counts, what doesn\'t, and how the limit changes in April 2027.'),
      c('pay-rise', ['rise'], 2, ['plan'], 'See how much of it you keep, and how much goes in tax.'),
      c('new-job', ['rise'], 1.9, ['plan'], 'Compares pay, pension and the commute, not just the salary.'),
      g('claim-tax-back-on-work-mileage', ['drive'], 2.1, ['claim'], 'Paid less than 55p a mile? You may be able to claim some tax back.'),
      c('company-car', ['drive'], 1.9, ['plan'], 'Offered a car or the cash? See which leaves you better off.'),
      g('electric-car-salary-sacrifice', ['drive'], 1.3, ['plan'], 'What an electric car through work takes from your pay each month.'),
      c('redundancy-pay', ['redundant'], 1.8, ['claim'], "See the least you're owed by law, and your notice pay.", { asked: true }),
      g('made-redundant-what-youre-owed', ['redundant'], 1.4, ['claim'], 'Your rights, and what to do first.', { asked: true }),
      g('claim-higher-rate-pension-tax-relief', ['high'], 1.8, ['claim'], 'Pay 40% tax? You may be owed extra money on your pension.'),
      g('100k-tax-trap', ['high'], 1.6, ['plan'], 'Near £100,000? Why you keep so little of the next pound, and what helps.')
    ] },
  { id: 'savings', label: 'Savings and pensions', all: 'uk/money/savings-and-pensions/', allText: 'See everything on savings and pensions',
    options: [['tax', 'Tax on my savings'], ['grow', 'What my savings could grow to'], ['bonds', 'Premium Bonds'], ['child', 'Saving for a child'], ['pension', 'My pension']],
    picks: [
      c('savings-tax', ['tax'], 2.2, ['claim'], 'See if you\'ll pay any, and what changes in April 2027.'),
      g('savings-tax-2027', ['tax'], 1.6, ['claim'], 'Ways to keep more of your interest tax-free.'),
      c('savings-growth', ['grow', 'pension'], 2.1, ['plan'], 'See what putting a bit away each month could turn into.'),
      g('compound-interest-start-early', ['grow'], 1.2, ['plan'], 'Why starting early helps, and why it\'s never too late.'),
      c('premium-bonds', ['bonds'], 1.9, ['plan'], "What you'd win in a typical year, against a savings account."),
      g('are-premium-bonds-worth-it', ['bonds'], 1.1, ['plan'], 'Who they suit, and who would do better elsewhere.'),
      c('junior-isa', ['child'], 1.7, ['plan'], 'What regular payments could be worth when they turn 18.'),
      g('junior-isa-explained', ['child'], 1, ['plan'], 'Cash or investments, and who controls the money.'),
      c('state-pension-tax', ['pension'], 1.8, ['plan'], "See whether you'll pay tax on it from April 2027."),
      g('claim-higher-rate-pension-tax-relief', ['pension'], 1.9, ['claim'], 'Pay 40% tax? You may be owed extra money on your pension.'),
      g('state-pension-tax-2027', ['pension'], .9, ['plan'], 'How the new Pension Tax Allowance works, with examples.')
    ] },
  { id: 'family', label: 'Family and childcare', all: 'uk/money/family-and-childcare/', allText: 'See everything on family and childcare',
    options: [['baby', "We're having a baby"], ['nursery', 'Paying for childcare'], ['child', 'Saving for a child'], ['together', 'Moving in together'], ['stretch', 'Making our money go further']],
    picks: [
      c('nursery', ['nursery', 'baby'], 2.3, ['plan', 'claim'], 'Your bill after the free hours and Tax-Free Childcare.'),
      c('baby-costs', ['baby'], 2.4, ['plan'], "See what you'll have coming in each month while you're off.", { asked: true }),
      g('maternity-pay-explained', ['baby'], 1.5, ['claim'], 'What you can get, and how to plan for the drop.', { asked: true }),
      g('what-nursery-really-costs', ['nursery'], 1.4, ['claim'], 'How the free hours work, and the help people miss.'),
      g('100k-tax-trap', ['nursery'], 1, ['claim'], 'One of you earning near £100,000? You could lose the help with childcare.'),
      c('junior-isa', ['child'], 1.9, ['plan'], 'What regular payments could be worth when they turn 18.'),
      g('junior-isa-explained', ['child'], 1.1, ['plan'], 'Cash or investments, and who controls the money.'),
      c('bill-split', ['together'], 1.6, ['plan'], 'Agree who pays what before you move in, not after.'),
      c('budget-planner', ['stretch', 'together', 'baby'], 1.4, ['spend', 'plan'], 'See every cost in one place. It makes it easier to spot what to cut.'),
      c('subscription-audit', ['stretch'], 1.3, ['spend'], "Most of us pay for something we don't use any more."),
      c('council-tax-band', ['stretch'], 1.2, ['claim'], "Some homes are in too high a band, and you could get years of it back.")
    ] },
  { id: 'car', label: 'Car and travel', all: 'uk/car/', allText: 'See everything on cars and travel',
    options: [['next', 'Choosing my next car'], ['electric', 'Going electric'], ['cost', 'What my car costs me'], ['work', 'A company car or work trips'], ['train', 'Commuting by train']],
    picks: [
      c('car-cost-per-mile', ['cost'], 2.2, ['plan', 'spend'], 'Fuel, insurance, tax and lost value, added up for each mile.'),
      c('lease-pcp-buy', ['next'], 2.3, ['plan', 'spend'], 'The cheapest monthly payment isn\'t always the cheapest deal.'),
      c('ev-vs-petrol', ['electric', 'next'], 2.1, ['plan', 'spend'], 'Petrol against charging at home and on the road.'),
      g('lease-pcp-or-buy-car-finance-explained', ['next'], 1.1, ['plan'], 'What each one means, and the costs people miss.'),
      g('is-an-electric-car-cheaper-to-run', ['electric', 'cost'], 1.2, ['plan'], 'It depends on where you charge. Here\'s how it works out.'),
      g('electric-car-salary-sacrifice', ['electric', 'work'], 1.4, ['plan', 'claim'], 'What an electric car through work takes from your pay each month.'),
      g('claim-tax-back-on-work-mileage', ['work', 'cost'], 1.8, ['claim'], 'Paid less than 55p a mile? You may be able to claim some tax back.'),
      c('company-car', ['work'], 1.9, ['plan'], 'Offered a car or the cash? See which leaves you better off.'),
      c('commute', ['train'], 1.5, ['spend'], "Season, Flexi or day tickets, for the days you really travel."),
      g('season-ticket-or-flexi-season', ['train'], 1, ['spend'], 'How to find the cheapest ticket for part-week travel.')
    ] },
  { id: 'home', label: 'Moving and mortgages', all: 'uk/money/buying-and-moving-home/', allText: 'See everything on buying and moving home',
    options: [['move', "I'm moving house"], ['ending', 'My fixed deal is ending'], ['over', 'Paying my mortgage off faster'], ['together', 'Moving in with someone']],
    picks: [
      c('mortgage-rate-rise', ['ending'], 2.3, ['plan'], 'See what your new payment could be before your deal runs out.'),
      c('moving-house', ['move'], 2.2, ['plan'], 'Tax, solicitor, survey, estate agent and removals, added up.'),
      c('mortgage-overpay', ['over'], 2, ['spend'], 'A bit extra each month can save you thousands in interest.'),
      g('fixed-mortgage-ending', ['ending'], 1.7, ['plan', 'claim'], 'When to lock in a new rate, and what happens if you don\'t.'),
      c('bill-split', ['together'], 1.4, ['plan'], 'Agree who pays what before you move in, not after.'),
      c('council-tax-band', ['move'], 1.3, ['claim'], 'Check your new home isn\'t in too high a band.'),
      c('budget-planner', ['move', 'together'], 1.2, ['plan'], 'See what the new place leaves you each month.')
    ] }
];

// Shown before anyone answers. The first three that are in date.
export const FIRST = [
  c('energy-bill-increase', [], 0, [], "See what January's rise adds to your own bill.", { until: '2027-03-31' }),
  c('side-income', [], 0, [], 'Made over £1,000 on the side last tax year? Check by 31 January.', { until: '2027-01-31' }),
  c('budget-planner', [], 0, [], 'See every cost in one place, and what\'s left over.'),
  c('take-home-pay', [], 0, [], 'Your pay after tax, pension and student loan.'),
  c('home-running-costs', [], 0, [], 'See which things in your home cost the most.')
];

// Adds the title, address and label to each pick
export const resolve = (p) => {
  const t = p.calc ? byId[p.calc] : GUIDE_INDEX.find((x) => x.path === `uk/guides/${p.guide}/`);
  if (!t) throw new Error(`start.mjs: no page called ${p.calc || p.guide}`);
  const { calc, guide, ...rest } = p;
  return { ...rest, path: t.path, q: t.q, tag: calc ? IMPACT[t.impact] : 'Guide', cls: calc ? t.impact : 'small' };
};
export const START = { topics: TOPICS.map(({ picks, ...t }) => ({ ...t, picks: picks.map(resolve) })), first: FIRST.map(resolve) };
