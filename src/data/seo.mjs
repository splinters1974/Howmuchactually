// Search titles and descriptions, set in one place (SEO audit, 21 December 2026).
// page() uses these in place of the title and description written on each page, so every change is listed here
// and deleting an entry puts that page back as it was. Titles stay at 60 characters or fewer, descriptions 120-158.
// Prices are worked out from the rates file and stated as January to March 2027 prices, which stays true until the April cap.
import { createRequire } from 'node:module';
const T = createRequire(import.meta.url)('../../assets/js/tariffs.js');

const p = (x) => `${Math.round(x)}p`;
const N = T.next;
const BOILER = 0.85, SCOP = 2.8; // the same efficiencies the gas vs electric calculator uses
const E = createRequire(import.meta.url)('../../assets/js/engine.js');
const shower = (type, water) => `${Math.round(E.showerCost({ type, mins: 10, elecPence: T.next.electricity.unit, gasPence: T.next.gas.unit, water }).total * 100)}p`;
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
  'uk/all-calculators/': {
    title: 'Free UK cost calculators A-Z: bills, tax, cars and savings',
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
    title: 'How to claim back tax on pension contributions (40% and 45%)',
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
    title: 'How much does a gym membership cost in the UK? 2027 prices',
    description: 'The average UK gym membership is about £40 a month. Compare prices at PureGym, The Gym Group, David Lloyd and more, and see what each visit costs you.'
  },
  'uk/guides/is-a-new-job-worth-it/': {
    description: 'A bigger salary can shrink fast after tax, National Insurance and a longer commute. How to compare a job offer properly, with real 2026/27 figures.'
  },

  // Home and energy calculators
  'uk/home-energy/gas-vs-electric-heating/': {
    title: "Is gas or electric heating cheaper? UK cost calculator",
    description: `Gas: heat costs about ${p(N.gas.unit / BOILER)} a kWh from a boiler, ${p(N.electricity.unit)} from a plug-in heater and ${p(N.electricity.unit / SCOP)} from a heat pump. Compare them for your own home with our free UK calculator.`
  },
  'uk/home-energy/electric-heater-running-costs/': {
    title: '2kW heater cost per hour UK: electric heater running costs',
    description: `A 2kW electric heater costs about ${p(2 * N.electricity.unit)} an hour at January 2027 prices. See the cost per hour, day and month for 1kW, 2kW and 3kW heaters, at your rates.`
  },
  'uk/home-energy/device-charging-cost/': {
    title: "How much does it cost to charge an iPhone or iPad? UK",
    description: "About half a penny for an iPhone and a penny for an iPad. Free UK calculator: the cost per charge, month and year for your phone, tablet, laptop or e-bike."
  },
  'uk/home-energy/energy-bill-increase/': {
    title: 'How much has my energy bill gone up? Free UK calculator',
    description: `Bills rose about ${rise}% on 1 January. See your own increase by region and payment method, or enter a quote to compare, per month, quarter and year.`
  },
  'uk/home-energy/home-running-costs/': {
    title: 'What does my home cost to run? UK energy calculator',
  },
  'uk/home-energy/fixed-vs-variable-energy/': {
    title: "Should I fix my energy? Fixed vs variable UK calculator",
    description: "Compare a fixed energy deal with the Ofgem price cap over 12 months, and see how much prices would need to rise for fixing to save you money. Free to use."
  },
  'uk/home-energy/low-standing-charge-tariff/': {
    title: 'Low or no standing charge tariff: would it save me money?',
    description: 'Low standing charge tariffs swap a smaller daily charge for a dearer kWh. See whether one would cost you more or less, and where the two cost the same.'
  },
  'uk/home-energy/electric-blanket-running-costs/': {
    description: 'What an electric blanket or heated throw costs to run per hour, per night and over a winter, compared with heating the room, at UK electricity prices.'
  },
  'uk/home-energy/shower-cost/': {
    title: "How much does a shower cost? UK cost per shower calculator",
    description: `A 10-minute shower costs about ${shower('e', 4.21)} electric or ${shower('g', 4.21)} on gas with a water meter, less without. Work out yours a day and a year with our free UK calculator.`
  },
  'uk/home-energy/washing-machine-and-dishwasher/': {
    title: 'Washing machine and dishwasher cost per load: UK calculator',
    description: "What a wash costs at 20, 30 and 40°C, and whether the dishwasher beats washing up by hand. Free UK calculator with the cost per load, month and year."
  },
  'uk/home-energy/cooking-costs/': {
    title: 'Cheapest way to cook: oven, hob, microwave or air fryer?',
    description: "What the same meal costs in an oven, on a hob, in a microwave, slow cooker or air fryer, and which is cheapest. Free UK cooking cost calculator."
  },
  'uk/home-energy/air-fryer-vs-oven/': {
    title: 'Is an air fryer cheaper than an oven? UK calculator',
    description: "For one or two people, usually yes. Compare the same meal in your own air fryer and oven at January to March 2027 UK prices, and see what you'd save a year."
  },
  'uk/home-energy/is-a-heat-pump-worth-it/': {
    title: 'Is a heat pump worth it? UK running cost and payback',
  },
  'uk/home-energy/is-a-new-boiler-worth-it/': {
    title: 'Is a new boiler worth it? Savings and payback calculator',
  },
  'uk/home-energy/cost-of-cooking-christmas-dinner/': {
    title: 'What does it cost to cook Christmas dinner? UK calculator',
  },

  'uk/home-energy/economy-7/': {
    title: "Is Economy 7 worth it? Day and night rate calculator UK",
    description: "Economy 7 only pays if you use enough electricity at night. Find out how much you'd need, using your own bill or typical UK rates. Free, and no sign-up."
  },

  'uk/home-energy/appliance-running-costs/': {
    title: "Appliance running cost calculator UK: cost per hour",
    description: "Find out what any appliance costs to run per hour, day, month and year. Pick one from the list or put in its watts, at January to March 2027 UK prices. Free."
  },

  'uk/home-energy/heated-airer-vs-tumble-dryer/': {
    description: "Free UK calculator: compare the cost per load of a heated airer, a dehumidifier and each type of tumble dryer, and see what switching would save a year."
  },

  'uk/home-energy/dehumidifier-running-costs/': {
    description: "Most home dehumidifiers cost a few pence an hour to run. Work out yours per hour, day, month and year at January to March 2027 UK prices. Free to use."
  },

  'uk/guides/lease-pcp-or-buy-car-finance-explained/': {
    title: "PCP vs lease vs hire purchase: what's the difference?",
    description: "PCP or lease? The difference between PCP, leasing, hire purchase and a loan in plain English: what you pay, who owns the car, and how to compare two quotes."
  },

  'uk/car/train-commute-cost-calculator/': {
    description: "Free UK calculator: compare day returns, Flexi Season, weekly, monthly and annual tickets for the days you really go in, and see which is cheapest for a year."
  },

  // Money calculators
  'uk/money/subscription-cost-calculator/': {
    title: 'Which subscriptions should I cancel? Subscription calculator',
    description: "List your subscriptions, mark what you actually use, and see the yearly total and how much you'd save by cancelling the rest. Free UK calculator, no sign-up."
  },
  'uk/money/tv-and-broadband-cost/': {
    title: 'What am I really paying for TV and broadband? UK calculator',
    description: 'Add up what your TV and broadband will cost over two years, price rises included, and see whether switching now or at the end of your contract saves more.'
  },
  'uk/money/phone-contract-or-sim-only/': {
    title: 'Phone contract or SIM-only: which is cheaper? UK calculator',
    description: "Is it cheaper to buy the phone and go SIM-only? Compare both over the whole contract, with price rises included. Free UK calculator, using your own quotes."
  },
  'uk/money/pay-rise-take-home-calculator/': {
    title: "Pay rise calculator UK: your pay increase after tax",
    description: "Free pay increase calculator for 2026/27. Put in a percentage or new salary and see the extra you'll take home after tax, NI, pension and student loan."
  },
  'uk/money/is-a-new-job-worth-it/': {
    title: "Is a new job or a longer commute worth it? UK calculator",
    description: "Is the extra pay worth the longer commute? Free UK calculator: compare take-home pay less fuel, fares and childcare, and what you gain per extra hour."
  },
  'uk/money/savings-and-pension-growth-calculator/': {
    title: 'Compound interest calculator UK: savings and pension growth',
    description: 'See how regular saving grows with compound interest, pension tax relief and employer contributions, after charges and inflation. Now vs starting later.'
  },
  'uk/money/cost-of-moving-house/': {
    title: 'Cost of moving house UK: Stamp Duty and fees calculator',
    description: "Add up what moving will really cost: Stamp Duty (or LBTT and LTT), solicitor, survey, estate agent and removals. Free calculator for all four UK nations."
  },
  'uk/money/mortgage-overpayment-calculator/': {
    title: 'Mortgage repayment and overpayment calculator UK',
  },
  'uk/money/mortgage-rate-rise-calculator/': {
    title: 'How much will my mortgage go up? UK calculator',
    description: "See your new monthly payment when your fixed deal ends or your tracker goes up, and the extra you'd pay over a year. Free UK calculator, no sign-up needed."
  },
  'uk/money/savings-tax-calculator/': {
    title: 'Savings tax calculator UK: tax on interest from April 2027',
    description: "Working or retired, see the tax on your savings interest now and at the new 24% rate from April 2027, and what your Personal Savings Allowance covers. Free."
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
    description: "Is PCP worth it? Sometimes, if the interest rate is low. See a £30,000 car paid for four ways, then compare your own PCP, lease and loan quotes for free."
  },
  'uk/car/car-cost-per-mile/': {
    title: 'What does my car cost per mile? UK running cost calculator',
  },

  // Set 31 December 2026 (SEO, AEO and GEO brief)
  "uk/guides/100-household-energy-payment/": { title: "The £100 energy payment: who gets it, and when it's paid", description: "Most homes in England in council tax bands A to D get £100 from 4 January 2027. Who qualifies, when it's paid, and what to do if you aren't covered." },
  "uk/guides/are-premium-bonds-worth-it/": { title: "Are Premium Bonds worth it? What you'd really win", description: "What a typical saver wins from Premium Bonds in a year, how that compares with a savings account after tax, and who they suit. With real prize odds." },
  "uk/guides/energy-direct-debit-gone-up/": { title: "Why has my energy Direct Debit gone up, and is it right?", description: "Why suppliers put Direct Debits up, how to check whether yours is fair, when you can ask for a refund of your credit, and what to say to get it lowered." },
  "uk/guides/how-take-home-pay-works/": { title: "How take-home pay works: UK tax and payslip explained", description: "Where your pay goes: Income Tax, National Insurance, pension and student loan explained with 2026/27 examples, plus how to check your payslip and tax code." },
  "uk/guides/how-to-make-a-budget/": { title: "How to make a budget that works, in half an hour", description: "A simple way to make a household budget: start from take-home pay, count the yearly bills most people forget, and cut the biggest costs first." },
  "uk/guides/is-an-electric-car-cheaper-to-run/": { title: "Is an electric car cheaper to run than petrol? UK 2027", description: "Usually yes if you can charge at home, and often no if you rely on rapid chargers. What each mile costs, and what else to weigh up before you switch." },
  "uk/guides/junior-isa-explained/": { title: "Junior ISA explained: is one right for your child?", description: "How a Junior ISA works, cash or investments, what £50 a month could be worth at 18, who controls the money, and when ordinary savings are the better choice." },
  "uk/guides/made-redundant-what-youre-owed/": { title: "Made redundant? What you're owed and what to do first", description: "Redundancy pay, notice, holiday pay and tax if you're made redundant in England, Wales or Scotland, with worked examples and the time limits to know about." },
  "uk/guides/maternity-pay-explained/": { title: "Maternity pay explained: how much you'll get in 2026/27", description: "Statutory Maternity Pay is 90% of your pay for 6 weeks, then £194.32 a week for 33. What that leaves after tax, who qualifies and how to plan for the drop." },
  "uk/guides/season-ticket-or-flexi-season/": { title: "Season ticket, Flexi Season or day tickets: which is best?", description: "How to find the cheapest train ticket for the days you really travel, when a Flexi Season beats an annual, the refund rule to know, and fares from March 2027." },
  "uk/guides/side-income-tax/": { title: "Side income tax: when do you need to tell HMRC?", description: "You can take up to £1,000 a year from a side income before telling HMRC, rising to £3,000 in April 2027. What counts, deadlines, and selling your own things." },
  "uk/guides/what-nursery-really-costs/": { title: "How much does nursery cost? Free hours and tax help", description: "What a nursery place costs a working family in England once 30 free hours and Tax-Free Childcare come off, with a full worked example and what to watch for." },
  "uk/guides/wrong-council-tax-band/": { title: "Are you in the wrong council tax band? How to check", description: "How to check your council tax band against your neighbours, how to challenge it, what you could get back, and the risk that your band goes up instead." },
  "uk/home-energy/100-energy-payment-checker/": { title: "Will I get the £100 energy payment? Free checker", description: "Answer four quick questions to see if you'll get the £100 Household Energy Payment, how it's paid, and what to do if you're in band E or above or rent." },
  "uk/home-energy/energy-direct-debit-checker/": { title: "Is my energy Direct Debit too high? UK calculator", description: "See what your energy Direct Debit should be from your own use and the January 2027 price cap, and whether you're paying too much or building up a debt." },
  "uk/money/maternity-pay-calculator/": { title: "Maternity pay calculator UK: your take-home each month" },
  "uk/money/nursery-costs-calculator/": { title: "Nursery cost calculator: after free hours and tax help", description: "What nursery will really cost you a month after 30 free hours and Tax-Free Childcare in England, and how much of your take-home pay is left at the end." },
  "uk/money/redundancy-pay-calculator/": { title: "Redundancy pay calculator UK 2026/27: what you're owed" },
  "uk/money/take-home-pay-calculator/": { title: "Take-home pay calculator UK 2026/27: after tax and NI", description: "Your pay after Income Tax, National Insurance, pension and student loan, a month and a year, for England, Wales, Northern Ireland or Scotland. 2026/27 rates." },
  "uk/home-energy/are-solar-panels-worth-it/": { title: "Are solar panels worth it? UK payback calculator", description: "How long solar panels and a battery take to pay for themselves in a home like yours, what you'd save a year, and what you're paid for the spare power." },
  "uk/money/budget-planner/": { description: "Free UK budget planner. Put in what comes in and goes out, weekly, monthly or yearly, and see what's left and where it all goes. Nothing leaves your device." },
  "uk/money/council-tax-band-checker/": { description: "Estimate the council tax band your home should be in from its value today, and see whether it's worth challenging. For England, Scotland and Wales." },
  "uk/money/junior-isa-calculator/": { description: "See what paying into a Junior ISA could be worth at 18, in cash or investments, and what you'd need to save each month to reach a target. Free UK calculator." },
  "uk/money/premium-bonds-calculator/": { description: "See what you'd typically win from Premium Bonds in a year with the amount you hold, how likely you are to win nothing, and what savings would pay instead." },
  "uk/money/side-income-tax-checker/": { description: "Check whether you need to tell HMRC about money from selling, freelancing or renting something out, how much tax you might pay, and when it's due." },
  "uk/money/": { title: "UK money calculators: pay, tax, bills, savings and moving", description: "Free UK calculators and plain answers on take-home pay, childcare, household bills, savings, pensions and moving home, with real figures for 2026/27." },
  "uk/home-energy/": { title: "Home energy costs UK: what everything costs to run in 2027", description: "What a home costs to heat and power in the UK, what each appliance adds, and which changes save the most, with January 2027 prices and free calculators." },
  "uk/car/": { title: "Cost of running a car UK: fuel, finance and cost per mile", description: "What a car really costs a year and a mile in the UK, petrol against electric, and lease against PCP or buying, with worked examples and free calculators." },
};
