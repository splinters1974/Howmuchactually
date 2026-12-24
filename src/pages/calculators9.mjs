import { calcPage, field } from '../lib/layout.mjs';
import { byId } from '../data/calculators.mjs';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const E = req('../../assets/js/engine.js');

const gbp = (n) => '£' + Math.round(n).toLocaleString('en-GB');
const gbp2 = (n) => '£' + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const ext = (href, text) => `<li><a href="${href}" rel="noopener">${text}</a></li>`;
const QUIT = 'https://www.nhs.uk/better-health/quit-smoking/';
const DRINK = 'https://www.nhs.uk/live-well/alcohol-advice/alcohol-support/';

// ---------- Giving up a habit ----------
// [id, label, price label, price, how many a week, ticked]. Prices are round examples, labelled as such on the page.
export const HABITS = [
  ['coffee', 'Takeaway coffee', 'Price of one', 3.8, 5, 1],
  ['smoke', 'Cigarettes', 'Price of a pack', 17, 3, 0],
  ['drink', 'Beer, wine or other drinks', 'Price of one', 5, 4, 0],
  ['takeaway', 'Takeaways', 'What you usually spend', 20, 1, 0],
  ['lunch', 'Bought lunches', 'Price of one', 6, 3, 0],
  ['other', 'Something else', 'Price of one', 5, 1, 0]
];
const COUNT = { smoke: 'packs' };
const block = ([id, label, priceLabel, price, n, on]) => `<div class="habit${on ? ' on' : ''}" data-habit="${id}">
      <label class="check"><input type="checkbox" id="h-${id}"${on ? ' checked' : ''}> <strong>${label}</strong></label>
      <div data-habit-body${on ? '' : ' hidden'}>${id === 'other' ? '<div><label for="other-name">What is it?</label><input id="other-name" type="text" maxlength="40" placeholder="Scratch cards, snacks, taxis"></div>' : ''}
        <div class="form-row">${field(id + '-p', priceLabel, price, '£', { step: 0.1 })}${field(id + '-n', 'How many a week now', n, COUNT[id] || 'a week', { step: 1 })}</div>
        <div class="form-row">${field(id + '-a', 'How many from now on', 0, COUNT[id] || 'a week', { step: 1, hint: 'Leave at 0 to stop altogether' })}${field(id + '-s', "Cost of what you'd have instead", 0, '£ each', { step: 0.1, hint: id === 'coffee' ? 'Coffee made at home, for example' : "Leave at 0 if there's nothing" })}</div>
      </div></div>`;

export const pages9 = [
(() => {
  const [, , , p, n] = HABITS[0];
  const ex = E.habitSaving([{ price: p, now: n }]);
  const half = E.habitSaving([{ price: p, now: n, after: 2 }]);
  return calcPage({
    calc: byId['habit-savings'], crumb: 'Give It Up calculator', script: 'calcs/habit.js', areaBar: false, explain: false, ofgem: false,
    meta: '<span>Your own figures</span><span>Nothing leaves your phone or computer</span>',
    title: 'Give It Up calculator: what would quitting a habit save? UK',
    description: 'See what you would save by giving up or cutting down on coffee, cigarettes, alcohol or takeaways, over 1, 3, 6 and 12 months, using your own prices.',
    h1: 'Give It Up calculator: how much would I save?',
    answer: `<strong>A ${gbp2(p)} coffee ${n} days a week comes to about ${gbp(ex.year)} a year.</strong> Stop, and that's about ${gbp(ex.month)} a month back in your pocket. You don't have to stop completely, either: going down to two a week would still save about ${gbp(half.year)} a year. Whether it's a New Year's resolution, Lent or just time for a change, tick your own habits and put in what you really pay.`,
    photo: 'photo-savings-jar-720', photoAlt: 'A jar of savings on a table at home',
    inputs: `<fieldset><legend>What would you give up, or cut down on?</legend>
      <p class="hint" style="margin-top:0">Tick as many as you like. Our prices are only examples, so change them to what you pay.</p>
      ${HABITS.map(block).join('\n      ')}</fieldset>`,
    result: `<span class="tag">Your figures</span><p class="verdict" data-out="verdict">–</p>
      <div class="cost-split num"><div><div class="label">In 1 month</div><div class="val" data-out="m1">–</div></div><div><div class="label">In 3 months</div><div class="val" data-out="m3">–</div></div></div>
      <div class="cost-split num"><div><div class="label">In 6 months</div><div class="val" data-out="m6">–</div></div><div><div class="label">In a year</div><div class="val" data-out="m12">–</div></div></div>
      <div class="result-panel" style="margin-top:10px" data-out="covers"></div>
      <ul class="bars num" data-out="bars"></ul>
      <p class="result-note" data-out="care"></p>`,
    changes: `<ul><li>The money only adds up if you move it. Set up a standing order for the monthly figure on payday, or it tends to get spent on something else.</li><li>If you'd buy something else instead, put its price in. A coffee made at home isn't free, and neither is a soft drink at the pub.</li><li>Count a normal week rather than your best or worst one. Your banking app can show what you spent last month.</li><li>Prices change during the year, so treat the yearly figure as a good guide rather than a promise.</li></ul>`,
    method: "<p>For each habit, we take the number you have a week now, less the number you'd have from now on. We multiply that by the price, less the cost of anything you'd have instead. That gives a week's saving, which we multiply by 52 for the year. One month is a twelfth of the year, three months a quarter and six months a half. When we compare the saving with an energy bill, we use Ofgem's figure for a typical home paying by Direct Debit, at the January to March 2027 price cap.</p>",
    sources: ext('https://www.ofgem.gov.uk/news/changes-energy-price-cap-between-1-january-and-31-march-2027', 'Ofgem: typical yearly energy bill, January to March 2027') + ext(QUIT, 'NHS: free help to quit smoking') + ext(DRINK, 'NHS: alcohol support') + '<li>Starting prices: our own round examples, not averages.</li>',
    faq: [
      ['How much would I save by giving up coffee?', `A ${gbp2(p)} coffee five days a week costs about ${gbp(ex.year)} a year. If you made one at home instead for 50p, you'd save about ${gbp(E.habitSaving([{ price: p, now: n, swap: 0.5 }]).year)}.`],
      ['How much would I save by stopping smoking?', `At ${gbp(HABITS[1][3])} a pack, someone who smokes three packs a week spends about ${gbp(E.habitSaving([{ price: HABITS[1][3], now: 3 }]).year)} a year. Put your own price and number of packs in above. The NHS has a free app and a personal quit plan to help you stop.`],
      ['How much would I save in Dry January?', `Tick the drinks box and look at the 1 month figure. Four ${gbp(HABITS[2][3])} drinks a week comes to about ${gbp(E.habitSaving([{ price: HABITS[2][3], now: 4 }]).month)} a month. If you drink heavily or every day, speak to your GP before you stop, because stopping suddenly can be harmful.`],
      ['Is it better to stop or cut down?', 'Stopping saves more money, but a smaller change you keep up is worth more than a big one that lasts a fortnight. Change the "from now on" number to see what cutting down is worth.']
    ],
    related: ['subscription-audit', 'savings-growth', 'gym-membership']
  });
})()
];
