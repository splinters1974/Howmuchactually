// The topic hubs, and which one each calculator belongs to. Used by the hubs, the homepage and every calculator's "more like this" links.
export const TOPICS = {
  energy: { name: 'Home energy costs', path: 'uk/home-energy/', area: 'home-energy', related: ['bills', 'home', 'car'] },
  bills: { name: 'Money and household bills', path: 'uk/money/', area: 'money', related: ['energy', 'pay', 'family', 'savings', 'home', 'car'] },
  pay: { name: 'Pay, work and tax', path: 'uk/money/pay-and-tax/', area: 'money', related: ['family', 'savings', 'bills', 'car'] },
  family: { name: 'Family finances and childcare', path: 'uk/money/family-and-childcare/', area: 'money', related: ['pay', 'savings', 'bills', 'home'] },
  savings: { name: 'Savings and pensions', path: 'uk/money/savings-and-pensions/', area: 'money', related: ['pay', 'family', 'home', 'bills'] },
  home: { name: 'Buying, owning and moving home', path: 'uk/money/buying-and-moving-home/', area: 'money', related: ['bills', 'energy', 'savings', 'family'] },
  car: { name: 'Car and travel costs', path: 'uk/car/', area: 'car', related: ['pay', 'energy', 'bills'] }
};
const OF = { pay: ['take-home-pay', 'pay-rise', 'new-job', 'side-income', 'redundancy-pay'], family: ['nursery', 'baby-costs', 'junior-isa'], savings: ['savings-growth', 'savings-tax', 'premium-bonds', 'state-pension-tax'], home: ['moving-house', 'mortgage-overpay', 'mortgage-rate-rise'] };
export const topicOf = (c) => Object.keys(OF).find((k) => OF[k].includes(c.id)) || { 'home-energy': 'energy', money: 'bills', car: 'car' }[c.area];
