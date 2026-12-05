import { page, toolCard, finder, CHECKED } from '../lib/layout.mjs';
import { CALCS, AREAS, byId } from '../data/calculators.mjs';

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
        <a class="chip" href="${L(byId['energy-bill-increase'].path)}">January bill</a>
        <a class="chip" href="${L(byId['heated-airer-vs-tumble-dryer'].path)}">Drying clothes</a>
        <a class="chip" href="${L(byId['subscription-audit'].path)}">Subscriptions</a>
        <a class="chip" href="${L(byId['ev-vs-petrol'].path)}">Electric car</a>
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

<section class="section" style="padding-bottom:0" aria-label="My home">
  <div class="wrap">
    <div class="home-strip" data-home-strip>
      <div class="home-strip-icon" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/></svg></div>
      <p data-home-text><strong>Make every answer yours.</strong> Save your area, tariff and yearly use once, and each calculator starts with your figures. Stored only on this device.</p>
      <a class="btn btn-primary" href="${L('uk/my-home/')}" data-home-btn>Set up My home</a>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="areas-h">
  <div class="wrap">
    <div class="section-head"><div><div class="eyebrow">Browse</div><h2 id="areas-h">What do you want to work out?</h2></div></div>
    <div class="grid grid-3 area-cards">${Object.entries(AREAS).map(([k, a]) => { const cs = CALCS.filter((c) => c.area === k); const top = cs.filter((c) => c.impact === 'big').concat(cs.filter((c) => c.impact !== 'big')).slice(0, 3); return `<div class="card area-card">
      <h3><a href="${L(a.path)}">${a.name.replace('&', '&amp;')}</a></h3><p class="area-count">${cs.length} calculator${cs.length === 1 ? '' : 's'}</p>
      <ul>${top.map((c) => `<li><a href="${L(c.path)}">${c.q}</a></li>`).join('')}${(a.soon || []).slice(0, 3 - top.length).map((t) => `<li class="soon-item">${t} <span>Coming soon</span></li>`).join('')}</ul>
      <a class="link-arrow" href="${L(a.path)}">See all</a></div>`; }).join('')}</div>
  </div>
</section>

<section class="section" id="popular" style="padding-top:0" aria-label="Find my savings">
  <div class="wrap">${finder()}
    <p style="margin:16px 4px 0"><a class="link-arrow" href="${L('uk/all-calculators/')}">Or see all ${CALCS.length} calculators, A to Z</a></p>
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



<section class="section" style="padding-top:0" aria-labelledby="g-h">
  <div class="wrap">
    <div class="section-head"><div><div class="eyebrow">Practical guides</div><h2 id="g-h">Five minutes, then you'll know</h2></div></div>
    <div class="grid grid-2">
      <a class="card guide-card" href="${L('uk/guides/january-2027-energy-price-cap/')}"><img src="${L('assets/img/photo-smart-meter-720.webp')}" alt="" width="720" height="405" loading="lazy"><div class="guide-body"><span class="tag red">Bills</span><h3>The January price cap rise, in plain English</h3><p>What's changing, who it affects and what you can still control.</p><div class="guide-meta">5 min read</div></div></a>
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
