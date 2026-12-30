import { page, impactBadge, CHECKED, REGION_OPTIONS } from '../lib/layout.mjs';
import { CALCS, CLUSTERS, AREAS, AZ_NAMES, NEW_SINCE } from '../data/calculators.mjs';

const list = (L, calcs) => `<ul>${calcs.map((c) => `<li data-calc-row="${c.path}"><a href="${L(c.path)}">${impactBadge(c)}<strong>${c.q}</strong><span>${c.short}</span></a></li>`).join('')}</ul>`;

function areaHub(key, { title, description, h1, lede, next }) {
  const a = AREAS[key];
  const calcs = CALCS.filter((c) => c.area === key);
  return page({
    path: a.path, active: a.nav, title, description, listItems: calcs.filter((c) => !c.path.includes('#')).map((c) => [c.q, c.path]),
    crumbs: [['Home', 'uk/'], [a.name, a.path]],
    body: (L) => `<div class="wrap" style="padding-bottom:48px">
  <h1 class="calc-h1">${h1}</h1>
  <p class="hero-lede" style="margin:12px 0 0;max-width:60ch">${lede}</p>
  <div class="hub-list" style="margin-top:28px">
  ${CLUSTERS.filter(([k]) => calcs.some((c) => c.cluster === k)).map(([k, t]) => `<section class="hub-group" aria-labelledby="g-${k}"><h2 id="g-${k}">${t}</h2>${list(L, calcs.filter((c) => c.cluster === k))}</section>`).join('')}
  </div>
  ${next ? `<div class="card soon"><h2>Coming next</h2><p>${next}</p></div>` : ''}
</div>`
  });
}

export const moneyHub = areaHub('money', {
  title: 'Money and bills calculators UK | How Much Actually?',
  description: 'Free UK calculators for subscriptions and regular bills. See what you really pay each year and what to cut first.',
  h1: 'Money &amp; bills',
  lede: "It's easy to lose track of the money that goes out every month, and hard to know what you'll really get when your pay goes up. These calculators use your own figures to give you an honest answer.",
  next: "Coming soon: whether a water meter would save you money, and whether overtime is really worth it after tax."
});

export const carHub = areaHub('car', {
  title: 'Car and travel cost calculators UK | How Much Actually?',
  description: 'Free UK calculators for running a car: electric against petrol, charging at home and on the road.',
  h1: 'Car &amp; travel',
  lede: "What a car really costs to run, per mile and over a year, using your own mileage and prices.",
  next: ''
});

const azGroups = () => {
  const missing = CALCS.filter((c) => !AZ_NAMES[c.id]).map((c) => c.id);
  if (missing.length) throw new Error('A to Z name missing for: ' + missing.join(', '));
  const groups = {};
  [...CALCS].sort((a, b) => AZ_NAMES[a.id].localeCompare(AZ_NAMES[b.id], 'en-GB')).forEach((c) => { const l = AZ_NAMES[c.id][0].toUpperCase(); (groups[l] = groups[l] || []).push(c); });
  return Object.entries(groups);
};

export const allCalcs = page({
  path: 'uk/all-calculators/', active: 'all', title: 'All calculators, A to Z | How Much Actually?',
  description: 'Every How Much Actually? calculator in one list, A to Z.',
  crumbs: [['Home', 'uk/'], ['All calculators', 'uk/all-calculators/']], listItems: CALCS.filter((c) => !c.path.includes('#')).map((c) => [c.q, c.path]),
  body: (L) => `<div class="wrap" style="padding-bottom:48px">
  <h1 class="calc-h1">All calculators, A to Z</h1>
  <p class="hero-lede" style="margin:12px 0 0">All ${CALCS.length} of our calculators in one list. You can change every figure in them, and each one shows where its numbers come from.</p>
  <section class="hub-group az-recent" aria-labelledby="az-new"><h2 id="az-new">Recently added</h2><ul>${[...CALCS].filter((c) => c.added >= NEW_SINCE).sort((a, b) => b.added.localeCompare(a.added) || AZ_NAMES[a.id].localeCompare(AZ_NAMES[b.id])).slice(0, 8).map((c) => `<li data-calc-row="${c.path}"><a href="${L(c.path)}">${impactBadge(c)}<strong>${AZ_NAMES[c.id]}</strong><span>${c.q}</span></a></li>`).join('')}</ul></section>
  <nav class="az-nav" aria-label="Jump to a letter">${azGroups().map(([l]) => `<a href="#az-${l.toLowerCase()}">${l}</a>`).join('')}</nav>
  <div class="az-list">${azGroups().map(([l, cs]) => `<section class="hub-group" aria-labelledby="az-${l.toLowerCase()}"><h2 id="az-${l.toLowerCase()}">${l}</h2><ul>${cs.map((c) => `<li data-calc-row="${c.path}"><a href="${L(c.path)}">${impactBadge(c)}<strong>${AZ_NAMES[c.id]}</strong><span>${c.q}</span></a></li>`).join('')}</ul></section>`).join('')}</div>
</div>`
});

export const myHome = page({
  path: 'uk/my-home/', active: 'my-home', scripts: ['my-home.js'],
  title: 'My home settings | How Much Actually?',
  description: 'Save your area, tariff and yearly use once, and every calculator starts with your figures. Saved only on this device.',
  crumbs: [['Home', 'uk/'], ['My home', 'uk/my-home/']],
  body: (L) => `<div class="wrap" style="padding-bottom:48px">
  <div class="myhome-head">
    <h1 class="calc-h1">My home</h1>
    <p class="hero-lede" style="margin:12px 0 0;max-width:58ch">Tell us a bit about your home and every calculator will start with your figures instead of an average home's. Fill in as much or as little as you like.</p>
    <p class="privacy-pill"><span>It's only saved on this phone or computer, and only when you press Save. We never see it. <a href="${L('uk/privacy/')}#storage">How this works</a></span></p>
  </div>
  <div class="calc-layout myhome-layout">
  <form class="card calc-panel" data-myhome novalidate>
    <fieldset><legend>Where you live and how you pay</legend>
      <div class="form-row"><div><label for="mh-region">Area</label><select id="mh-region">${REGION_OPTIONS}</select></div>
      <div><label for="mh-pay">How you pay</label><select id="mh-pay"><option value="dd">Direct Debit</option><option value="sc">Pay on receipt</option><option value="pp">Prepayment</option></select></div></div>
      <label class="check"><input type="checkbox" id="mh-nogas"> My home doesn't have gas</label>
    </fieldset>
    <fieldset><legend>Your tariff</legend>
      <div class="segmented" role="radiogroup" aria-label="Tariff type">
        <input type="radio" name="mh-tariff" id="mh-cap" value="cap" checked><label for="mh-cap">Price cap (variable)</label>
        <input type="radio" name="mh-tariff" id="mh-fixed" value="fixed"><label for="mh-fixed">Fixed deal</label>
      </div>
      <div data-fixed hidden>
        <p class="hint">You'll find these on your bill or in your supplier's app. Leave blank anything you don't know.</p>
        <div class="form-row"><div><label for="mh-eu">Electricity unit rate</label><div class="input-unit"><input id="mh-eu" type="number" inputmode="decimal" min="0" step="0.01"><span>p/kWh</span></div></div>
        <div><label for="mh-es">Electricity standing charge</label><div class="input-unit"><input id="mh-es" type="number" inputmode="decimal" min="0" step="0.01"><span>p/day</span></div></div></div>
        <div class="form-row" data-gas-row><div><label for="mh-gu">Gas unit rate</label><div class="input-unit"><input id="mh-gu" type="number" inputmode="decimal" min="0" step="0.01"><span>p/kWh</span></div></div>
        <div><label for="mh-gs">Gas standing charge</label><div class="input-unit"><input id="mh-gs" type="number" inputmode="decimal" min="0" step="0.01"><span>p/day</span></div></div></div>
        <div class="form-row"><div><label for="mh-fixend">Fixed deal ends</label><input id="mh-fixend" type="date"><p class="hint field-hint">We'll offer you a reminder six weeks before, so you've time to find a new deal.</p></div></div>
      </div>
    </fieldset>
    <fieldset><legend>About your home</legend>
      <p class="hint" style="margin-top:0">If you don't know what you use a year, this lets us make a sensible guess instead of using an average home.</p>
      <div class="form-row three"><div><label for="mh-type">Type of home</label><select id="mh-type"><option value="">Not saying</option><option value="flat">Flat</option><option value="terraced">Terraced house</option><option value="semi">Semi-detached</option><option value="detached">Detached</option><option value="bungalow">Bungalow</option></select></div>
      <div><label for="mh-beds">Bedrooms</label><select id="mh-beds"><option value="">Not saying</option><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5">5 or more</option></select></div>
      <div><label for="mh-people">People living there</label><select id="mh-people"><option value="">Not saying</option><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5">5 or more</option></select></div></div>
      <p class="estimate-note" data-mh-estimate hidden></p>
    </fieldset>
    <fieldset data-mh-water><legend>Your water</legend>
      <p class="hint" style="margin-top:0">If you have a water meter, this lets the shower, bath and washing calculators use your company's prices. In Scotland and Northern Ireland, most homes don't pay by the cubic metre, so you can skip it.</p>
    </fieldset>
    <fieldset><legend>How much you use a year</legend>
      <p class="hint" style="margin-top:0">Your annual statement or supplier's app will show this, and it beats any guess. Leave these blank and we'll use the estimate from your home.</p>
      <p class="hint">No bill to hand? Your home's energy certificate (EPC) gives an estimate of the heating it needs. <a href="https://www.gov.uk/find-energy-certificate" rel="noopener">Find your home's EPC</a> (England, Wales and Northern Ireland). In Scotland, use the <a href="https://www.scottishepcregister.org.uk/" rel="noopener">Scottish EPC register</a>.</p>
      <div class="form-row"><div><label for="mh-ek">Electricity</label><div class="input-unit"><input id="mh-ek" type="number" inputmode="decimal" min="0" step="50" placeholder="2500"><span>kWh</span></div></div>
      <div data-gas-row><label for="mh-gk">Gas</label><div class="input-unit"><input id="mh-gk" type="number" inputmode="decimal" min="0" step="50" placeholder="9500"><span>kWh</span></div></div></div>
    </fieldset>
    <p class="field-error" data-err aria-live="polite"></p>
    <div class="myhome-actions"><button type="submit" class="btn btn-primary">Save on this device</button><button type="button" class="btn btn-ghost" data-forget hidden>Forget my details</button></div>
  </form>
  <aside class="card result-card myhome-side" aria-live="polite">
    <span class="tag" data-mh-status>Not saved yet</span>
    <p class="verdict" data-mh-summary>Once you've saved your details, these calculators will use them straight away.</p>
    <ul class="myhome-links">
      <li><a href="${L('uk/home-energy/energy-bill-increase/')}">How much will my bill go up?</a></li>
      <li><a href="${L('uk/home-energy/fixed-vs-variable-energy/')}">Should I fix my tariff?</a></li>
      <li><a href="${L('uk/home-energy/home-running-costs/')}">What does my home cost to run?</a></li>
      <li><a href="${L('uk/car/electric-vs-petrol-car-running-costs/')}">Electric or petrol car?</a></li>
    </ul>
    <h2 class="side-h">Reminders</h2>
    <p class="hint" style="margin-top:0">We'll pop a reminder in your phone or computer's calendar. There's nothing to sign up for, and we won't email you.</p>
    <div class="reminders">
      <button type="button" class="btn btn-ghost btn-sm" data-ics data-date="2027-02-23" data-title="April energy price cap announced" data-desc="Ofgem announces the price cap for 1 April to 30 June 2027 by today. Check what it means for your bill on HowMuchActually.com.">April price cap news, 23 Feb</button>
      <button type="button" class="btn btn-ghost btn-sm" data-fix-reminder hidden>6 weeks before my fix ends</button>
    </div>
  </aside>
  </div>
</div>`
});

export const notFound = page({
  path: 'uk/page-not-found/', active: '', title: "Sorry, we can't find that page | How Much Actually?",
  description: "The page you were looking for isn't here.",
  body: (L) => `<div class="wrap" style="padding:48px 0 64px;max-width:720px">
  <h1 class="calc-h1">Sorry, we can't find that page</h1>
  <p class="hero-lede" style="margin:12px 0 24px">It may have moved, or the link might have a typo in it. Try searching for what you wanted to work out.</p>
  <form class="big-search" role="search" data-search style="max-width:560px">
    <label class="sr-only" for="q404">What would you like to work out?</label>
    <input id="q404" type="search" placeholder="What would you like to work out?" autocomplete="off">
    <button class="btn btn-primary" type="submit">Find it</button>
  </form>
  <p style="margin-top:28px">Or start from one of these:</p>
  <ul class="myhome-links" style="max-width:560px">
    <li><a href="${L('uk/')}">The homepage</a></li>
    <li><a href="${L('uk/all-calculators/')}">All calculators, A to Z</a></li>
    <li><a href="${L('uk/home-energy/energy-bill-increase/')}">How much has my energy bill gone up?</a></li>
  </ul>
</div>`
});
