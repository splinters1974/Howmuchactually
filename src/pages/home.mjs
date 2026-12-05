import { page, toolCard, finder, CHECKED } from '../lib/layout.mjs';
import { CALCS, CLUSTERS, byId } from '../data/calculators.mjs';

const svg = {
  check: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M20 6 9 17l-5-5"/></svg>',
  pen: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4z"/></svg>',
  book: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/></svg>',
  clock: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  up: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#C8102E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>'
};


export const home = page({
  path: 'uk/', active: '',
  title: 'How Much, Actually? Free UK cost calculators and comparisons',
  description: 'Free calculators and straightforward comparisons for everyday spending. See what your appliances, heating and energy bills actually cost you, using current UK rates.',
  jsonld: { '@context': 'https://schema.org', '@type': 'WebSite', name: 'How Much, Actually?', url: 'https://howmuchactually.com/uk/' },
  scripts: ['home.js'], area: true,
  body: (L) => `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      <h1>Life's expensive. <span class="swoosh">Let's make sense of it.<svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path d="M4 15 C 90 4, 210 3, 296 9" stroke="#F57C00" stroke-width="6" fill="none" stroke-linecap="round"/></svg></span></h1>
      <p class="hero-lede">Free calculators and straightforward comparisons for everyday spending. Put in your own numbers and see what it actually costs you.</p>
      <form class="big-search" role="search" data-search>
        <label class="sr-only" for="q">What would you like to work out?</label>
        <input id="q" type="search" placeholder="What would you like to work out?" autocomplete="off">
        <button class="btn btn-primary" type="submit">Calculate your costs</button>
      </form>
      <div class="chips"><span>Try:</span>
        <a class="chip" href="${L(byId['electric-heater-running-costs'].path)}">Electric heater</a>
        <a class="chip" href="${L(byId['air-fryer-vs-oven'].path)}">Air fryer</a>
        <a class="chip" href="${L(byId['heated-airer-vs-tumble-dryer'].path)}">Drying clothes</a>
        <a class="chip" href="${L(byId['fixed-vs-variable-tariff'].path)}">Should I fix?</a>
      </div>
    </div>
    <div class="hero-art">
      <picture><source media="(max-width: 700px)" srcset="${L('assets/img/photo-family-kitchen-720.webp')}"><img class="hero-photo" src="${L('assets/img/photo-family-kitchen-1200.webp')}" width="1200" height="675" alt="A family round a kitchen table looking at a laptop, with a calculator and notepad" fetchpriority="high"></picture>
      <div class="hero-badge">
        <div class="icon-tile red" aria-hidden="true">${svg.up}</div>
        <div><strong class="num">£2,166</strong><small>Typical yearly bill from 1 Jan 2027, up 26% (Ofgem)</small></div>
      </div>
    </div>
  </div>
</section>

<section class="section" id="popular" aria-label="Find my savings">
  <div class="wrap">${finder()}
    <p style="margin:16px 4px 0"><a class="link-arrow" href="${L('uk/home-energy/')}">Or browse all ${CALCS.length} calculators</a></p>
  </div>
</section>

<section class="section" id="jan-2027" style="padding-top:0" aria-labelledby="jan-h">
  <div class="wrap">
    <div class="feature">
      <div>
        <div class="eyebrow">Price cap change · 1 January 2027</div>
        <h2 id="jan-h">What will it cost to run your home in 2027?</h2>
        <p>Ofgem's cap rises 26% for a typical home paying by Direct Debit. That's a headline, not your bill. What you pay depends on how much you use, where you live and how you pay.</p>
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
        <p class="feature-note">Source: Ofgem, checked ${CHECKED}. Change your area and payment method at the top of the page. England, Scotland and Wales only. Gas includes 5% VAT; electricity has no VAT from 1 Oct 2026 to 30 Jun 2027. Fixed tariffs aren't affected by the cap.</p>
        <a class="btn btn-light" href="${L(byId['fixed-vs-variable-tariff'].path)}">Should I fix instead?</a>
      </div>
      <div class="feature-calc" data-bill-calc>
        <h3>Your bill, before and after</h3>
        <p class="hint">Starts at Ofgem's typical use. Swap in the figures from your bill.</p>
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
        <p class="hint" style="margin-top:12px">Yearly figures at each rate, including standing charges. Winter months cost more than this average suggests.</p>
      </div>
    </div>
  </div>
</section>



<section class="section" style="padding-top:0" aria-labelledby="fl-h">
  <div class="wrap">
    <div class="card flagship">
      <div class="flagship-side">
        <div class="eyebrow">Our flagship tool</div>
        <h2 id="fl-h">What does my home cost to run?</h2>
        <p>Tick what you use, tell us roughly how long, and see which appliances cost you most. No account, no email.</p>
        <img src="${L('assets/img/photo-appliances-720.webp')}" width="720" height="405" alt="Open-plan kitchen with an air fryer, washing machine and clothes airer" class="side-photo" loading="lazy">
        <a class="btn btn-primary" href="${L(byId['home-running-costs'].path)}" style="margin-top:18px">Open the full version</a>
        <p class="hint" style="margin-top:10px">The full version adds gas, standing charges, your own appliances and a shareable link.</p>
      </div>
      <div class="flagship-main" data-flagship>
        <fieldset style="border:0;padding:0;margin:0 0 6px"><legend class="sr-only">Electricity rate</legend>
          <div class="segmented" role="radiogroup">
            <input type="radio" name="fl-rate" id="fl-now" value="current" checked><label for="fl-now">Oct–Dec · <span data-rl="current">26.32p</span></label>
            <input type="radio" name="fl-rate" id="fl-jan" value="next"><label for="fl-jan">Jan–Mar · <span data-rl="next">32.69p</span></label>
            <input type="radio" name="fl-rate" id="fl-own" value="own"><label for="fl-own">My own</label>
          </div>
        </fieldset>
        <div id="fl-own-wrap" hidden style="margin-top:12px;max-width:220px"><label for="fl-own-rate">Your unit rate</label><div class="input-unit"><input id="fl-own-rate" type="number" inputmode="decimal" min="0" step="0.01" value="26.32"><span>p/kWh</span></div></div>
        <div class="appliance-list" data-appliances></div>
        <div class="total-box" aria-live="polite">
          <div><small>Selected appliances, per month</small><div class="big num" data-out="month">–</div></div>
          <div style="text-align:right"><small>Per year</small><div class="num" style="font-size:1.3rem;font-weight:800" data-out="year">–</div></div>
        </div>
        <ul class="bars num" data-bars aria-label="Cost per month by appliance, highest first"></ul>
        <p class="hint" style="margin-top:14px">Full rated power for the hours entered, so an upper estimate. Excludes standing charges.</p>
      </div>
    </div>
  </div>
</section>

<section class="section" style="padding-top:0" aria-labelledby="big-h">
  <div class="wrap">
    <div class="section-head"><div><div class="eyebrow">Big decisions, and this month</div><h2 id="big-h">Is it worth it?</h2></div>
      <p>The two biggest home energy purchases, and two quick checks for December.</p></div>
    <div class="grid grid-4">${['heat-pump-worth-it', 'solar-panels-worth-it', 'christmas-lights', 'christmas-dinner'].map((id) => toolCard(L, byId[id])).join('')}</div>
  </div>
</section>

<section class="section" style="padding-top:0">
  <div class="wrap">
    <div class="banner banner-photo">
      <div class="banner-copy">
        <div class="eyebrow">Built for UK homes</div>
        <h2>Your home, not an average one</h2>
        <p>Flat or semi, renting or paying a mortgage, living alone or in a busy house. Every calculator starts with sensible UK defaults, then lets you change all of them.</p>
        <a class="btn btn-ghost" href="${L(byId['home-running-costs'].path)}">Start with your home</a>
      </div>
      <img src="${L('assets/img/photo-home-heating-1200.webp')}" width="1200" height="675" alt="Living room with a radiator, smart thermostat and log burner" loading="lazy">
    </div>
  </div>
</section>

<section class="section" style="padding-top:0" aria-labelledby="cat-h">
  <div class="wrap">
    <div class="section-head"><div><div class="eyebrow">Explore</div><h2 id="cat-h">Browse by topic</h2></div></div>
    <div class="topic-row">${CLUSTERS.map(([k, t]) => `<a class="topic" href="${L('uk/home-energy/#' + k)}">${t}<span>${CALCS.filter((c) => c.cluster === k).length}</span></a>`).join('')}</div>
    <p class="hint" style="margin-top:14px">Motoring, money and property calculators are coming in 2027.</p>
  </div>
</section>

<section class="section" style="padding-top:0" aria-labelledby="g-h">
  <div class="wrap">
    <div class="section-head"><div><div class="eyebrow">Practical guides</div><h2 id="g-h">Five minutes, then you'll know</h2></div></div>
    <div class="grid grid-3">
      <a class="card guide-card" href="${L('uk/guides/january-2027-energy-price-cap/')}"><img src="${L('assets/img/photo-smart-meter-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag red">Bills</span><h3>The January price cap rise, in plain English</h3><p>What's changing, who it affects and what you can still control.</p><div class="guide-meta">5 min read</div></div></a>
      <a class="card guide-card" href="#" data-pending="/uk/guides/dry-clothes-indoors/"><img src="${L('assets/img/photo-appliances-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag">Laundry</span><h3>Drying clothes indoors in winter: what it really costs</h3><p>Airer, dryer, dehumidifier or radiator. The honest trade-offs, damp included.</p><div class="guide-meta">6 min read · Draft</div></div></a>
      <a class="card guide-card" href="${L('uk/guides/cost-of-cooking-christmas-dinner/')}"><img src="${L('assets/img/photo-kitchen-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag orange">December</span><h3>What does Christmas dinner cost to cook?</h3><p>Electric and gas cookers worked through for six, plus the lights.</p><div class="guide-meta">4 min read</div></div></a>
    </div>
  </div>
</section>

<section class="section" style="padding-top:0" aria-label="Why you can trust these numbers">
  <div class="wrap">
    <div class="trust">
      <div>${svg.check}<p style="margin:0"><strong>Free to use</strong><span>No sign-up, no paywall, no pop-ups.</span></p></div>
      <div>${svg.pen}<p style="margin:0"><strong>Change every assumption</strong><span>Rates, hours and wattage are yours to edit.</span></p></div>
      <div>${svg.book}<p style="margin:0"><strong>Named sources</strong><span>Ofgem rates, linked on every page.</span></p></div>
      <div>${svg.clock}<p style="margin:0"><strong>Dated and reviewed</strong><span>Every page shows when we last checked it.</span></p></div>
    </div>
  </div>
</section>`
});
