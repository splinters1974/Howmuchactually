import { page, toolCard, finder, priceSetting, signup, CHECKED } from '../lib/layout.mjs';
import { CALCS, AREAS, CLUSTERS, byId } from '../data/calculators.mjs';

const AREA_ICONS = {"home-energy": "<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M13 2 4 14h7l-1 8 9-12h-7z\"/></svg>", "money": "<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M16 5.5a4 4 0 0 0-7 2.6V12\"/><path d=\"M6 12h8\"/><path d=\"M8 12v3c0 2-1 3-2.5 4H17\"/></svg>", "car": "<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 17h14v-5l-2-5H7l-2 5z\"/><path d=\"M3 12h18\"/><circle cx=\"7.5\" cy=\"17\" r=\"1.8\"/><circle cx=\"16.5\" cy=\"17\" r=\"1.8\"/></svg>"};

const svg = {
  check: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M20 6 9 17l-5-5"/></svg>',
  pen: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4z"/></svg>',
  book: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/></svg>',
  clock: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  up: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#C8102E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>'
};


// Calculators shown first on the home page topic cards: the ones people are already searching for (Search Console, December 2026)
const FEATURED = {
  'home-energy': ['energy-bill-increase', 'gas-vs-electric-heating', 'electric-heater-running-costs'],
  money: ['savings-tax', 'moving-house', 'pay-rise'],
  car: ['lease-pcp-buy', 'ev-vs-petrol', 'car-cost-per-mile']
};

// The four big choices at the top of the home page: [label, what you get, where it goes]
const CHOICES = [
  ['My energy bill', "What January's price rise adds", byId['energy-bill-increase'].path],
  ['What costs most at home', 'Your appliances and heating, ranked', byId['home-running-costs'].path],
  ['My pay, tax and savings', 'What you really get to keep', AREAS.money.path],
  ['My car', 'Fuel, finance and cost per mile', AREAS.car.path]
];

// Timely calculators, with the dates they're worth showing: [id, label, what you get, show from, show until]
const TIMELY = [
  ['energy-payment', '£100 energy payment', 'Check if your home gets it in January', null, '2027-02-28'],
  ['side-income', 'Side income and tax', 'Do you need to file by 31 January?', null, '2027-01-31'],
  ['savings-tax', 'Tax on your savings', 'What changes in April 2027', '2027-02-01', null],
  ['fixed-vs-variable-tariff', 'Should I fix my energy?', 'Compare a deal with the price cap', null, null],
  ['pay-rise', 'Pay rise calculator', 'What you keep after tax', null, null]
];
// Descriptive links to each topic's own list on its section page
const TOPIC_NAMES = { bills: 'Energy bills and tariffs', upgrades: 'Heat pumps, boilers and solar', pay: 'Pay, tax and childcare', kitchen: 'Cooking and appliances' };
const TOPICS = CLUSTERS.filter(([k]) => k !== 'christmas').map(([k, t]) => { const c = CALCS.find((x) => x.cluster === k); return c && [TOPIC_NAMES[k] || t, AREAS[c.area].path + (c.area === 'home-energy' ? '#' : '#g-') + k]; }).filter(Boolean);

export const home = page({
  path: 'uk/', active: '',
  title: 'How Much Actually? Free UK cost of living & money calculators',
  description: 'Work out the real cost of everyday life with free UK calculators for energy bills, pay, tax, savings, childcare, moving home and cars, using your own figures.',
  ogHeadline: 'Find out what things really cost.', ogKicker: 'Free UK calculators',
  scripts: ['home.js'],
  body: (L) => `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      <h1>Find out what things <span class="swoosh">really cost.<svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path d="M4 15 C 90 4, 210 3, 296 9" stroke="#F59A23" stroke-width="6" fill="none" stroke-linecap="round"/></svg></span></h1>
      <p class="hero-lede"><strong>Free UK calculators for the real cost of everyday life.</strong> Work out your energy bills, take-home pay, tax, childcare, car and moving costs with your own numbers. You don't need an account.</p>
      <h2 class="choices-h" id="choices-h">What do you want to sort out?</h2>
      <ul class="choices" aria-labelledby="choices-h">${CHOICES.map(([label, hint, path]) => `
        <li><a class="choice" href="${L(path)}" data-ga-link="home_choice"><strong>${label}</strong><span>${hint}</span></a></li>`).join('')}
      </ul>
      <p class="choices-more"><a class="link-arrow" href="#popular">Not sure? Answer three quick questions</a></p>
      <form class="big-search small" role="search" aria-label="Find a calculator" data-search>
        <label class="sr-only" for="q">Search all ${CALCS.length} calculators</label>
        <input id="q" type="search" placeholder="Or search all ${CALCS.length} tools" autocomplete="off">
        <button class="btn btn-ghost" type="submit">Search</button>
      </form>
    </div>
    <div class="hero-art">
      <picture><source media="(max-width: 860px)" srcset="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="><img class="hero-photo" src="${L('assets/img/photo-home-family-1200.webp')}" width="1200" height="675" alt="A family of four smiling at a laptop together at their kitchen table, with mugs of tea" fetchpriority="high"></picture>
      <div class="hero-badge">
        <div><strong class="num">£2,166</strong><small>A typical yearly energy bill from 1 January, up 26% (Ofgem)</small></div>
      </div>
    </div>
  </div>
</section>

<section class="section" id="popular" aria-label="Find my savings">
  <div class="wrap">${finder()}
    <p style="margin:16px 4px 0"><a class="link-arrow" href="${L('uk/all-calculators/')}">Or browse all ${CALCS.length} calculators, A to Z</a></p>
  </div>
</section>

<section class="section" style="padding-top:0" aria-labelledby="areas-h">
  <div class="wrap">
    <div class="section-head"><div><div class="eyebrow">Browse</div><h2 id="areas-h">Every calculator, by topic</h2></div><p>We have ${CALCS.length} calculators for UK households, covering what it costs to run a home, what you keep of your pay and savings, and what a car or a move really costs. Each one shows its sums and where the prices come from.</p></div>
    <h3 class="choices-h" id="topics-h">Go straight to a topic</h3>
    <ul class="topic-links" aria-labelledby="topics-h">${TOPICS.map(([t, path]) => `<li><a class="chip" href="${L(path)}" data-ga-link="home_topic">${t}</a></li>`).join('')}</ul>
    <h3 class="choices-h" id="timely-h">Useful right now</h3>
    <ul class="choices choices-wide" aria-labelledby="timely-h">${TIMELY.map(([id, label, hint, from, until]) => `
      <li${from ? ` data-from="${from}" hidden` : ''}${until ? ` data-until="${until}"` : ''}><a class="choice" href="${L(byId[id].path)}" data-ga-link="home_timely"><strong>${label}</strong><span>${hint}</span></a></li>`).join('')}
    </ul>
    <div class="grid grid-3 area-cards">${Object.entries(AREAS).map(([k, a]) => { const cs = CALCS.filter((c) => c.area === k); const top = [...cs.filter((c) => (FEATURED[k] || []).includes(c.id)).sort((x, y) => FEATURED[k].indexOf(x.id) - FEATURED[k].indexOf(y.id)), ...cs.filter((c) => !(FEATURED[k] || []).includes(c.id) && c.impact === 'big'), ...cs.filter((c) => !(FEATURED[k] || []).includes(c.id) && c.impact !== 'big')].slice(0, 3); return `<div class="card area-card area-${k}">
      <div class="area-head"><div><h3><a href="${L(a.path)}">${a.name.replace('&', '&amp;')}</a></h3><p class="area-count">${cs.length} calculator${cs.length === 1 ? '' : 's'}</p></div></div>
      <ul>${top.map((c) => `<li><a href="${L(c.path)}">${c.q}</a></li>`).join('')}${(a.soon || []).slice(0, 3 - top.length).map((t) => `<li class="soon-item">${t} <span>Coming soon</span></li>`).join('')}</ul>
      <a class="link-arrow" href="${L(a.path)}">See them all</a></div>`; }).join('')}</div>
  </div>
</section>

<section class="section" style="padding-top:0" aria-label="My home">
  <div class="wrap">
    <div class="home-strip" data-home-strip>
      <p data-home-text><strong>Want answers that fit your home?</strong> Tell us your area, your tariff and how much you use, once, and every calculator will start with your figures. It's only saved on your phone or computer.</p>
      <a class="btn btn-primary" href="${L('uk/my-home/')}" data-home-btn>Set up My home</a>
    </div>
  </div>
</section>

<section class="section" id="jan-2027" style="padding-top:0" aria-labelledby="jan-h">
  <div class="wrap">
    <div class="feature">
      <div>
        <div class="eyebrow"><span data-until="2026-12-31">Energy prices go up on 1 January 2027</span><span data-from="2027-01-01" hidden>Energy prices went up on 1 January 2027</span></div>
        <h2 id="jan-h"><span data-until="2026-12-31">What will January's price rise mean for you?</span><span data-from="2027-01-01" hidden>What does January's price rise mean for you?</span></h2>
        <p>Ofgem's price cap goes up 26% for a typical home paying by Direct Debit. That's the figure you'll hear on the news, but your own bill could be quite a bit higher or lower, depending on how much you use, where you live and how you pay. Here's how the prices are changing, and a quick way to see your own.</p>
        <table class="rate-table num">
          <caption class="sr-only">Price cap unit rates and standing charges for the area chosen above</caption>
          <thead><tr><th scope="col" data-area-name>GB average, Direct Debit</th><th scope="col">Oct–Dec 2026</th><th scope="col">Jan–Mar 2027</th></tr></thead>
          <tbody>
            <tr><td>Electricity unit</td><td data-rl="current" data-suffix="/kWh">26.32p/kWh</td><td><span data-rl="next">32.69p</span> <span class="up" data-pct="electricity">+24%</span></td></tr>
            <tr><td>Electricity standing</td><td data-rl="current" data-field="standing">54.83p/day</td><td data-rl="next" data-field="standing">54.77p/day</td></tr>
            <tr><td>Gas unit</td><td data-rl="current" data-fuel="gas" data-suffix="/kWh">7.97p/kWh</td><td><span data-rl="next" data-fuel="gas">10.96p</span> <span class="up" data-pct="gas">+38%</span></td></tr>
            <tr><td>Gas standing</td><td data-rl="current" data-fuel="gas" data-field="standing">29.68p/day</td><td data-rl="next" data-fuel="gas" data-field="standing">29.65p/day</td></tr>
          </tbody>
        </table>
        <p class="feature-note">From Ofgem, checked ${CHECKED}. You can change your area and how you pay in the calculator. The price cap covers England, Scotland and Wales, and if you're on a fixed deal it won't affect you until your deal ends. Gas prices include 5% VAT, and there's no VAT on electricity from 1 October 2026 to 30 June 2027.</p>
        <a class="btn btn-light" href="${L(byId['fixed-vs-variable-tariff'].path)}">Would fixing help?</a>
      </div>
      <div class="feature-calc" data-bill-calc>
        <h3>Your bill, before and after</h3>
        ${priceSetting()}
        <p class="hint">We've started you off with a typical home. If you've got a bill handy, swap in your own figures and the answer will be much closer to yours.</p>
        <div class="form-row">
          <div><label for="bc-e">Electricity per year</label><div class="input-unit"><input id="bc-e" type="number" inputmode="decimal" min="0" step="50" value="2500"><span>kWh</span></div><div class="field-error" aria-live="polite"></div></div>
          <div><label for="bc-g">Gas per year</label><div class="input-unit"><input id="bc-g" type="number" inputmode="decimal" min="0" step="50" value="9500"><span>kWh</span></div><div class="field-error" aria-live="polite"></div></div>
        </div>
        <label class="check"><input type="checkbox" id="bc-nogas"> My home doesn't have gas</label>
        <div class="result-panel" aria-live="polite">
          <div class="result-compare num">
            <div><div class="label">Oct–Dec 2026</div><div class="val" data-out="before">–</div></div>
            <div class="arrow" aria-hidden="true">→</div>
            <div><div class="label">Jan–Mar 2027</div><div class="val" data-out="after">–</div></div>
          </div>
          <div class="result-headline" data-out="headline">–</div>
        </div>
        <p class="hint" style="margin-top:12px">These are yearly totals at each price, including standing charges. Winter months will cost more than the average.</p>
      </div>
    </div>
  </div>
</section>



<div class="wrap" style="padding-bottom:clamp(40px, 6vw, 72px)">${signup(L, 'home')}</div>

<section class="section" style="padding-top:0" aria-labelledby="g-h">
  <div class="wrap">
    <div class="section-head"><div><div class="eyebrow">Guides</div><h2 id="g-h">Worth a read this month</h2></div><a class="btn btn-ghost btn-sm" href="${L('uk/guides/')}">All guides</a></div>
    <div class="grid grid-2">
      <a class="card guide-card" href="${L('uk/guides/january-2027-energy-price-cap/')}"><img src="${L('assets/img/photo-energy-bill-family-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag red">Bills</span><h3>January's energy price rise, explained</h3><p>What's changing, who it affects, and the things you can still do about it.</p><div class="guide-meta">5 min read</div></div></a>
      <a class="card guide-card" data-until="2026-12-26" href="${L('uk/guides/cost-of-cooking-christmas-dinner/')}"><img src="${L('assets/img/photo-kitchen-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag orange">December</span><h3>What does Christmas dinner cost to cook?</h3><p>We worked it out for a family of six, on an electric cooker and a gas one, plus the lights.</p><div class="guide-meta">4 min read</div></div></a>
      <a class="card guide-card" data-from="2026-12-27" hidden href="${L('uk/money/subscription-cost-calculator/')}"><img src="${L('assets/img/photo-subscriptions-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag green">New year</span><h3>A ten-minute money check for the new year</h3><p>Go through your subscriptions, then your phone and broadband contracts. Most people find at least one thing they no longer need.</p><div class="guide-meta">Start with your subscriptions</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/is-it-cheaper-to-leave-heating-on-all-day/')}"><img src="${L('assets/img/photo-home-heating-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag red">Bills</span><h3>Is it cheaper to leave the heating on all day?</h3><p>For most homes, no. Why, the exceptions, and what really cuts your heating bill.</p><div class="guide-meta">4 min read</div></div></a>
      <a class="card guide-card" data-until="2027-01-31" href="${L('uk/guides/claim-higher-rate-pension-tax-relief/')}"><img src="${L('assets/img/photo-pension-couple-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Before 31 January</span><h3>Higher-rate taxpayer? You may be owed pension tax relief</h3><p>How to check, how much it could be, and how to claim up to four years back.</p><div class="guide-meta">5 min read</div></div></a>
      <a class="card guide-card" data-from="2027-02-01" hidden href="${L('uk/guides/savings-tax-2027/')}"><img src="${L('assets/img/photo-savings-tax-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Before April</span><h3>Savings tax rises to 24%: how to keep your interest tax-free</h3><p>What changes in April 2027, and five ways to pay less.</p><div class="guide-meta">5 min read</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/compound-interest-start-early/')}"><img src="${L('assets/img/photo-compound-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Money</span><h3>The power of compound interest: it's never too late</h3><p>What £100 a month could grow to if you start at 25, 35, 45 or 55.</p><div class="guide-meta">7 min read</div></div></a>
      <a class="card guide-card" href="${L('uk/money/moving-in-together-bill-split/')}"><img src="${L('assets/img/photo-moving-house-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">New</span><h3>Moving in together? Work out how to split the bills</h3><p>By take-home pay, 50/50 or your own way, and what you each have left.</p><div class="guide-meta">Try the calculator</div></div></a>
    </div>
  </div>
</section>

<section class="section" style="padding-top:0" aria-label="Why you can trust these numbers">
  <div class="wrap">
    <div class="trust">
      <div><p style="margin:0"><strong>Free, with no account needed</strong><span>You'll never have to give an email to see your answer.</span></p></div>
      <div><p style="margin:0"><strong>Your numbers, not ours</strong><span>You can change every figure we start you with.</span></p></div>
      <div><p style="margin:0"><strong>We show our working</strong><span>Every page links to where our figures come from.</span></p></div>
      <div><p style="margin:0"><strong>Kept up to date</strong><span>Each page says when we last checked the prices.</span></p></div>
    </div>
  </div>
</section>`
});
