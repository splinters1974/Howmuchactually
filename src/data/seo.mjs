// Search titles and descriptions, set in one place (SEO audit, 21 December 2026).
// page() uses these in place of the title and description written on each page, so every change is listed here
// and deleting an entry puts that page back as it was. Titles stay at 60 characters or fewer, descriptions 120-158.
// Prices are worked out from the rates file and stated as January to March 2027 prices, which stays true until the April cap.
import { createRequire } from 'node:module';
const T = createRequire(import.meta.url)('../../assets/js/tariffs.js');

const p = (x) => `${Math.round(x)}p`;
const N = T.next;
const BOILER = 0.85, SCOP = 2.8; // the same efficiencies the gas vs electric calculator uses
const rise = Math.round((N.typicalAnnual / T.current.typicalAnnual - 1) * 100);

export const SEO = {
  // The title and description for 'uk/' are in home.mjs
  'uk/how-we-calculate/': {
    description: 'The sums, data sources and assumptions behind every How Much Actually? calculator, where we have had to guess, and how to check our working yourself.'
  },
  'uk/about/': {
    description: "Who runs How Much Actually?, why we don't sell energy or earn when you switch, how we check our figures, and how to contact us or report a mistake."
  },
  'uk/terms/': {
    description: 'The terms for using How Much Actually?: our calculators and guides give general estimates, not financial, tax or legal advice. What you can rely on.'
  },
  'uk/privacy/': {
    description: "No account needed, and the numbers you type stay on your device. What How Much Actually? collects, what our host logs, and your rights."
  },
  'uk/accessibility/': {
    description: 'How we make How Much Actually? usable for everyone: keyboard and screen reader support, the WCAG standard we aim for, known limits and how to report problems.'
  },
  'uk/guides/': {
    title: 'UK money guides: energy bills, tax, pensions and mortgages',
    description: 'Plain-English guides with real UK figures on energy bills, tax, pensions, savings, mortgages and work. Each one links to a free calculator.'
  },
  'uk/car/': {
    description: 'Free UK car cost calculators: electric vs petrol running costs, lease vs PCP vs buying, and the true cost per mile with your own figures.'
  },
  'uk/all-calculators/': {
    title: 'All UK cost calculators, A to Z | How Much Actually?',
    description: 'Every free calculator in one list: energy bills and appliances, take-home pay and tax, savings, mortgages, cars and subscriptions.'
  },

  // Guides
  'uk/guides/january-2027-energy-price-cap/': {
    description: `Prices rose ${rise}% on 1 January 2027: electricity to ${N.electricity.unit}p a kWh and gas to ${N.gas.unit}p. What it means for your bill and what you can still do.`
  },
  'uk/guides/cost-of-cooking-christmas-dinner/': {
    title: 'What does Christmas dinner cost to cook? UK energy guide',
    description: 'The energy cost of cooking Christmas dinner for six on an electric or gas cooker, worked through step by step, plus what your Christmas lights cost.'
  },
  'uk/guides/compound-interest-start-early/': {
    title: 'The power of compound interest: it is never too late',
    description: 'What £100 a month could grow to if you start at 25, 35, 45 or 55, what a Junior ISA could do from birth, and why ten years still counts. UK examples.'
  },
  'uk/guides/100k-tax-trap/': {
    title: 'The £100,000 tax trap: the 60% rate and how to avoid it',
    description: 'Between £100,000 and £125,140 you keep only 38p of each extra pound and can lose free childcare. How pension contributions win it back, for 2026/27.'
  },
  'uk/guides/is-it-cheaper-to-leave-heating-on-all-day/': {
    title: 'Is it cheaper to leave the heating on all day? UK answer',
    description: 'For most homes with a gas boiler, no. Why heating only when you need it costs less, the exceptions such as heat pumps, and what really cuts the bill.'
  },
  'uk/guides/claim-higher-rate-pension-tax-relief/': {
    title: 'How to claim higher-rate pension tax relief (4 years back)',
    description: "Pay 40% or 45% tax into a relief at source pension? You may be owed hundreds a year. Check whether you're owed, how much, and how to claim from HMRC."
  },
  'uk/guides/state-pension-tax-2027/': {
    title: 'Will I pay tax on my State Pension from April 2027?',
    description: 'From April 2027 the full new State Pension is above the £12,570 tax-free allowance. Who will pay tax, how the Pension Tax Allowance works, and examples.'
  },
  'uk/guides/savings-tax-2027/': {
    title: 'Savings tax rises to 24% in April 2027: how to pay less',
    description: 'From 6 April 2027, tax on savings interest rises to 24%, 44% and 49%. Who it affects, the allowances that still apply, the ISA limit and five ways to pay less.'
  },
  'uk/guides/fixed-mortgage-ending/': {
    title: 'Fixed-rate mortgage ending? What to do in the last 6 months',
    description: 'When to lock in a new rate, what happens if you drop onto the standard variable rate, whether to extend your term, and where to get free help.'
  },
  'uk/guides/gym-membership-cost-per-visit/': {
    title: 'Is your gym membership worth it? Cost per visit, UK',
    description: 'What each gym visit really costs, how often you need to go to beat paying as you go, and what the new subscription rules from 1 January 2027 mean.'
  },
  'uk/guides/is-a-new-job-worth-it/': {
    description: 'A bigger salary can shrink fast after tax, National Insurance and a longer commute. How to compare a job offer properly, with real 2026/27 figures.'
  },

  // Home and energy calculators
  'uk/home-energy/gas-vs-electric-heating/': {
    description: `A kWh of heat now costs about ${p(N.gas.unit / BOILER)} from a gas boiler, ${p(N.electricity.unit)} from a plug-in heater and ${p(N.electricity.unit / SCOP)} from a heat pump. Compare for your home.`
  },
  'uk/home-energy/electric-heater-running-costs/': {
    title: '2kW heater cost per hour UK: electric heater running costs',
    description: `A 2kW electric heater costs about ${p(2 * N.electricity.unit)} an hour at January 2027 prices. See the cost per hour, day and month for 1kW, 2kW and 3kW heaters, at your rates.`
  },
  'uk/home-energy/device-charging-cost/': {
    title: 'How much does it cost to charge an iPhone? UK calculator',
    description: 'Charging an iPhone costs about half a penny, or around £2 a year. See the cost per charge, month and year for any phone, iPad or laptop at UK prices.'
  },
  'uk/home-energy/energy-bill-increase/': {
    title: 'How much has my energy bill gone up? Free UK calculator',
    description: `Bills rose about ${rise}% on 1 January. See your own increase by region and payment method, or enter a quote to compare, per month, quarter and year.`
  },
  'uk/home-energy/home-running-costs/': {
    title: 'What does my home cost to run? UK energy calculator',
  },
  'uk/home-energy/fixed-vs-variable-energy/': {
    title: 'Fixed vs variable energy tariff calculator UK',
  },
  'uk/home-energy/low-standing-charge-tariff/': {
    title: 'Low or no standing charge tariff: would it save me money?',
    description: 'Low standing charge tariffs swap a smaller daily charge for a dearer kWh. See whether one would cost you more or less, and where the two cost the same.'
  },
  'uk/home-energy/electric-blanket-running-costs/': {
    description: 'What an electric blanket or heated throw costs to run per hour, per night and over a winter, compared with heating the room, at UK electricity prices.'
  },
  'uk/home-energy/shower-cost/': {
    title: 'How much does a shower cost? UK shower cost calculator',
    description: "What 5, 10 and 15-minute showers cost with an electric shower or gas boiler, with or without a water meter, and your household's cost a month and year."
  },
  'uk/home-energy/washing-machine-and-dishwasher/': {
    title: 'Washing machine and dishwasher cost per load: UK calculator',
  },
  'uk/home-energy/cooking-costs/': {
    title: 'Cheapest way to cook: oven, hob, microwave or air fryer?',
  },
  'uk/home-energy/air-fryer-vs-oven/': {
    title: 'Is an air fryer cheaper than an oven? UK calculator',
    description: 'Compare the cost of cooking the same meal in an air fryer and an oven, with your own appliance and January to March 2027 UK energy prices.'
  },
  'uk/home-energy/is-a-heat-pump-worth-it/': {
    title: 'Is a heat pump worth it? UK running cost and payback',
  },
  'uk/home-energy/is-a-new-boiler-worth-it/': {
    title: 'Is a new boiler worth it? Savings and payback calculator',
  },
  'uk/home-energy/are-solar-panels-worth-it/': {
    title: 'Are solar panels worth it? UK payback calculator',
  },
  'uk/home-energy/cost-of-cooking-christmas-dinner/': {
    title: 'What does it cost to cook Christmas dinner? UK calculator',
  },

  // Money calculators
  'uk/money/subscription-cost-calculator/': {
    title: 'Which subscriptions should I cancel? Subscription calculator',
  },
  'uk/money/tv-and-broadband-cost/': {
    title: 'What am I really paying for TV and broadband? UK calculator',
    description: 'Add up what your TV and broadband will cost over two years, price rises included, and see whether switching now or at the end of your contract saves more.'
  },
  'uk/money/phone-contract-or-sim-only/': {
    title: 'Phone contract or SIM-only: which is cheaper? UK calculator',
  },
  'uk/money/pay-rise-take-home-calculator/': {
    title: 'Pay rise calculator UK: how much extra will you take home?',
    description: 'Put in a percentage or new salary to see the real increase in your take-home pay, a month and a year, after tax, NI, pension and student loan.'
  },
  'uk/money/is-a-new-job-worth-it/': {
    title: 'Is a new job worth it? Salary and commuting cost calculator',
    description: 'Compare a job offer with your job now: take-home pay less fuel, fares, parking and childcare, and what you gain for each extra hour of work and travel.'
  },
  'uk/money/savings-and-pension-growth-calculator/': {
    title: 'Compound interest calculator UK: savings and pension growth',
    description: 'See how regular saving grows with compound interest, pension tax relief and employer contributions, after charges and inflation. Now vs starting later.'
  },
  'uk/money/cost-of-moving-house/': {
    title: 'Cost of moving house UK: Stamp Duty and fees calculator',
    description: 'Add up the full cost of moving: Stamp Duty (or LBTT and LTT), solicitor, survey, estate agent, mortgage fees and removals, for all four UK nations.'
  },
  'uk/money/mortgage-overpayment-calculator/': {
    title: 'Mortgage repayment and overpayment calculator UK',
  },
  'uk/money/mortgage-rate-rise-calculator/': {
    title: 'How much will my mortgage go up? UK calculator',
    description: 'See your new monthly payment when your fixed deal ends, your tracker rate rises or you move to the standard variable rate, and the extra over a year.'
  },
  'uk/money/savings-tax-calculator/': {
    title: 'Savings tax calculator UK: tax on interest from April 2027',
    description: 'See the tax on your savings interest now and at the new 24% rate from April 2027, what your Personal Savings Allowance covers and what an ISA would save.'
  },
  'uk/money/state-pension-tax-calculator/': {
    description: 'From April 2027 the full new State Pension is above the £12,570 Personal Allowance. See what tax you would pay, including the new Pension Tax Allowance.'
  },

  // Car calculators
  'uk/car/electric-vs-petrol-car-running-costs/': {
    title: 'Electric vs petrol car running costs: UK calculator',
    description: 'Compare petrol or diesel with charging an electric car at home, on public chargers and rapid chargers, per mile and per year, with your own figures.'
  },
  'uk/car/lease-pcp-or-buy/': {
    title: 'Is PCP worth it? Compare PCP, leasing and buying a car',
    description: 'Is PCP worth it? See when it is and when it is not, with a worked example, then compare your own quotes for PCP, a lease, hire purchase and cash.'
  },
  'uk/car/car-cost-per-mile/': {
    title: 'What does my car cost per mile? UK running cost calculator',
  },
};
