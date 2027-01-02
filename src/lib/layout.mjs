// Shared page shell. Every page is generated through page(); nothing is hand-copied.
import { createRequire } from 'node:module';
import { CALCS, IMPACT, AREAS, GUIDE_INDEX, CALC_GUIDES, CLUSTERS } from '../data/calculators.mjs';
import { SEO } from '../data/seo.mjs';
import { nextSteps } from '../data/next.mjs';
import { TOPICS, topicOf } from '../data/topics.mjs';
import { LEAD, exampleTable } from '../data/examples.mjs';
import { START, GOALS } from '../data/start.mjs';
import { readFileSync, existsSync } from 'node:fs';

// The answers each calculator gives with its starting figures, read off the real calculators by tools/default-results.py.
// They go into the page as it's served, so there's a real answer there before (or without) any JavaScript.
const RESULTS_FILE = './src/data/default-results.json';
const RESULTS = existsSync(RESULTS_FILE) ? JSON.parse(readFileSync(RESULTS_FILE, 'utf8')) : {};
const BUILD_DAY = process.env.BUILD_DATE || new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' });
const PERIOD = BUILD_DAY >= '2027-01-01' ? 'jan' : 'now';
const defaults = (id) => (RESULTS[id] || {})[PERIOD] || {};
const fillResults = (id, html) => Object.entries(defaults(id)).reduce((h, [k, v]) => h.replace(new RegExp(`(<[a-z0-9]+(?=[^>]*\\bdata-out="${k}")(?![^>]*\\shidden)[^>]*>)(?:–)?(</)`), (_, a, b) => a + v + b), html);

export const SITE = 'https://howmuchactually.com/';
export const CHECKED = '31 Dec 2026';
const PREVIEW = process.env.PREVIEW === '1';
// THE LAUNCH SWITCH. false = every page says noindex and robots.txt blocks all crawlers (mockup).
// true = pages are indexable, robots.txt allows crawling and points to the sitemap, and IndexNow pings Bing on each deploy.
export const INDEXING = true;
const NOINDEX = !INDEXING;
export const SITE_NAME = 'How Much Actually?';
// Every page registers its preview-image headline here; build.mjs writes tools/og-manifest.json from it
export const OG = [];
export const ogSlug = (path) => (path.replace(/^uk\/?/, '').replace(/\/$/, '').replace(/\//g, '-') || 'home');
const ORG = { '@type': 'Organization', '@id': SITE + '#org', name: SITE_NAME, slogan: 'Find out what things really cost.', url: SITE + 'uk/', logo: { '@type': 'ImageObject', url: SITE + 'assets/img/brand/hma-icon-192.png', width: 192, height: 192 }, email: 'enquiries@howmuchactually.com', contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: 'enquiries@howmuchactually.com', availableLanguage: 'en-GB' } };
export const TAGLINE = 'Find out what things really cost.';
const WEBSITE = { '@type': 'WebSite', '@id': SITE + '#website', name: SITE_NAME, slogan: TAGLINE, url: SITE + 'uk/', inLanguage: 'en-GB', publisher: { '@id': ORG['@id'] } };

export function linker(path) {
  const depth = path.split('/').filter(Boolean).length;
  const pre = '../'.repeat(depth);
  // to: site-relative ('uk/home-energy/') or with hash ('uk/#jan-2027')
  return (to) => {
    if (/^(https?:|#|mailto:)/.test(to)) return to;
    let [p, h] = to.split('#');
    if (PREVIEW && (p === '' || p.endsWith('/'))) p += 'index.html';
    return pre + p + (h ? '#' + h : '');
  };
}

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export const icons = {
  home: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/></svg>',
  search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#525C72" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  menu: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0B1B3F" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'
};

// "Don't know your mpg?": fills in a typical figure by fuel and engine size (kit.js does the filling in)
// Words for this tax year and the next. The page swaps them itself on 6 April 2027 (site.js), so nothing goes out of date.
// The old year's words can go at the next yearly update. Don't put one inside another.
export const dated = (now, next, tag = 'span') => `<${tag} data-until="2027-04-05">${now}</${tag}><${tag} data-from="2027-04-06" hidden>${next}</${tag}>`;
const thisYear = (html) => html.replace(/<(span|div) data-from="[^"]*" hidden>[\s\S]*?<\/\1>/g, '');

export const engineMenu = () => { const s = createRequire(import.meta.url)('../../assets/js/tariffs.js').mpgBySize; const row = (f, names) => s[f].map((v, i) => `<option value="${f}:${v}">${names[i]}: ${v} mpg</option>`).join('');
  return `<label for="engine">Don't know your mpg? Pick your engine</label><select id="engine"><option value="" selected>Choose fuel and engine size</option><optgroup label="Petrol">${row('petrol', ['Petrol, 1.4 litre or smaller', 'Petrol, 1.5 to 2.0 litre', 'Petrol, 2.1 litre or bigger'])}</optgroup><optgroup label="Diesel">${row('diesel', ['Diesel, 1.6 litre or smaller', 'Diesel, 1.7 to 2.0 litre', 'Diesel, 2.1 litre or bigger'])}</optgroup></select><p class="hint field-hint">This fills in an average for that size. An SUV or an older car may do fewer miles to the gallon. Your logbook shows the engine size, or <a href="https://www.gov.uk/get-vehicle-information-from-dvla" rel="noopener">look it up on gov.uk</a> with your number plate. Got a hybrid? Use the figure on your dashboard if you can</p>`; };
export const MPG_SOURCES = [['https://www.gov.uk/guidance/advisory-fuel-rates', "HMRC: average mpg by engine size, from its advisory fuel rates, December 2026"], ['https://climate.ec.europa.eu/news-other-reads/news/first-commission-report-real-world-co2-emissions-cars-and-vans-using-data-board-fuel-consumption-2024-03-18_en', 'European Commission: how much more fuel cars use on the road than in tests (23.7% for petrol, 18.1% for diesel)']];
export const MPG_METHOD = "<p>If you pick your engine size instead of typing your mpg, we use HMRC's average for that size. Those averages come from makers' figures, and cars use more on real roads, so we allow for petrol cars using 23.7% more fuel and diesels 18.1% more, which is what the European Commission found. HMRC's figures are for newer company cars, so an older car may do fewer miles to the gallon.</p>";

export function rateField(name, { label = 'Your electricity price', fuel = 'electricity' } = {}) {
  const now = fuel === 'gas' ? '7.97p' : '26.32p';
  const jan = fuel === 'gas' ? '10.96p' : '32.69p';
  return `<fieldset class="rate-field" data-rate="${name}" data-fuel="${fuel}">
    <legend>${label}</legend>
    <div class="segmented" role="radiogroup">
      <input type="radio" name="${name}" id="${name}-now" value="current" checked><label for="${name}-now"><span class="seg-t">Oct–Dec</span> <span class="seg-p" data-rl="current" data-fuel="${fuel}">${now}</span></label>
      <input type="radio" name="${name}" id="${name}-jan" value="next"><label for="${name}-jan"><span class="seg-t">Jan–Mar</span> <span class="seg-p" data-rl="next" data-fuel="${fuel}">${jan}</span></label>
      <input type="radio" name="${name}" id="${name}-own" value="own"><label for="${name}-own">From my bill</label>
    </div>
    <div class="own-rate" hidden><label for="${name}-own-val">Your price per kWh (called the unit rate on your bill)</label>
      <div class="input-unit"><input id="${name}-own-val" type="number" inputmode="decimal" min="0" step="0.01" value="${parseFloat(now)}"><span>p/kWh</span></div></div>
  </fieldset>`;
}

export function field(id, label, value, unit, { step = 'any', hint = '', min = 0 } = {}) {
  return `<div><label for="${id}">${label}</label><div class="input-unit"><input id="${id}" type="number" inputmode="decimal" min="${min}" step="${step}" value="${value}"><span>${unit}</span></div>${hint ? `<p class="hint field-hint">${hint}</p>` : ''}</div>`;
}

function header(L, active) {
  const nav = [['uk/home-energy/', 'Home &amp; energy', 'hub'], ['uk/money/', 'Money &amp; bills', 'money'], ['uk/car/', 'Car &amp; travel', 'car'], ['uk/all-calculators/', 'All calculators', 'all'], ['uk/guides/', 'Guides', 'guides']];
  return `<a class="skip" href="#main">Skip to content</a>
<header class="site-header"><div class="wrap header-inner">
  <a class="brand" href="${L('uk/')}"><img src="${L('assets/img/brand/hma-stacked-light.png')}" alt="How Much Actually?" width="140" height="61"></a>
  <nav class="main-nav" id="main-nav" aria-label="Main"><form class="header-search nav-search" role="search" data-search>${icons.search}<label class="sr-only" for="ms">Search calculators</label><input id="ms" type="search" placeholder="Search, e.g. tumble dryer" autocomplete="off"></form>${nav.map(([h, t, k]) => `<a href="${L(h)}"${k === active ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<a class="nav-home" href="${L('uk/my-home/')}"${active === 'my-home' ? ' aria-current="page"' : ''}><span>My home</span><span class="nav-home-dot" data-home-dot hidden></span></a></nav>
  <form class="header-search" role="search" data-search>${icons.search}<label class="sr-only" for="hs">Search calculators</label><input id="hs" type="search" placeholder="Search calculators" autocomplete="off"></form>
  <button class="menu-btn" aria-expanded="false" aria-controls="main-nav" data-menu><span class="sr-only">Menu</span>${icons.menu}</button>
</div></header>`;
}

function footer(L) {
  return `<footer class="site-footer"><div class="wrap">
  <div class="footer-grid">
    <div><img class="footer-logo" src="${L('assets/img/brand/hma-stacked-dark.png')}" width="200" height="87" alt="How Much Actually?">
      <p class="footer-tagline">${TAGLINE}</p>
      <p style="font-size:.92rem;max-width:36ch">Free calculators. Real UK costs. Better decisions. We don't sell energy, and we don't earn anything if you switch.</p></div>
    <div><h2 class="foot-h">Calculators</h2><ul>${Object.values(AREAS).map((a) => `<li><a href="${L(a.path)}">${a.name.replace('&', '&amp;')}</a></li>`).join('')}${['pay', 'family', 'savings', 'home'].map((k) => `<li><a href="${L(TOPICS[k].path)}">${TOPICS[k].name}</a></li>`).join('')}<li><a href="${L('uk/all-calculators/')}">All calculators, A to Z</a></li><li><a href="${L('uk/my-home/')}">My home settings</a></li><li><a href="${L('uk/guides/')}">Guides</a></li></ul></div>
    <div><h2 class="foot-h">About</h2><ul><li><a href="${L('uk/about/')}">About us</a></li><li><a href="${L('uk/how-we-calculate/')}">How we work things out</a></li><li><a href="${L('uk/how-we-calculate/#sources')}">Sources</a></li><li><a href="${L('uk/how-we-make-money/')}">How we make money</a></li><li><a href="${L('uk/about/#contact')}">Contact and corrections</a></li></ul></div>
    <div><h2 class="foot-h">Legal</h2><ul><li><a href="${L('uk/terms/')}">Terms of use</a></li><li><a href="${L('uk/privacy/')}">Privacy</a></li><li><a href="${L('uk/privacy/#cookies')}">Cookies and storage</a></li><li><a href="${L('uk/accessibility/')}">Accessibility</a></li></ul></div>
  </div>
  <div class="footer-small"><span>© ${BUILD_DAY.slice(0, 4)} HowMuchActually.com · UK edition</span><span>Our figures are estimates to help you think things through, not financial or professional advice. Always check your own bill and supplier.</span></div>
  <p class="footer-licence">Price cap data © Crown copyright, Ofgem. Contains public sector information licensed under the <a href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/" rel="noopener">Open Government Licence v3.0</a>. Other figures are credited to their sources on each page; their use doesn't imply endorsement.</p>
</div></footer>
<div class="toast" role="status" data-toast></div>`;
}

// Bill alerts sign-up. Handled by Netlify Forms: form detection must be switched on for the project, then the site redeployed.
// Set to false and rebuild to take every box off the site. Change CONSENT whenever the wording people agree to changes.
export const SIGNUP = true;
const CONSENT = 'bill-alerts-v1-2027-01';
export function signup(L, place) {
  if (!SIGNUP) return '';
  return `<section class="signup" aria-labelledby="su-h">
    <div><h2 id="su-h">Get a heads-up before your bills go up</h2><p>One short email when something like the energy price cap is about to change: what's going up, by how much, and what you can do about it.</p></div>
    <form name="bill-alerts" method="POST" action="/uk/thanks/" data-netlify="true" netlify-honeypot="website" data-ga-form="bill_alerts" data-ga-event="sign_up" data-ga-success="page">
      <input type="hidden" name="form-name" value="bill-alerts"><input type="hidden" name="consent" value="${CONSENT}"><input type="hidden" name="place" value="${place}">
      <p hidden><label>Leave this empty <input name="website" tabindex="-1" autocomplete="off"></label></p>
      <div class="signup-row"><label class="sr-only" for="su-email">Your email address</label><input id="su-email" name="email" type="email" required autocomplete="email" maxlength="254" placeholder="Your email address"><button class="btn btn-primary" type="submit">Tell me</button></div>
      <p class="hint">Sign up and How Much Actually? will email you about changes to UK household bills. Unsubscribe whenever you like. We won't share your address. <a href="${L('uk/privacy/#alerts')}">How we look after it</a></p>
    </form></section>`;
}

export function page(opts) {
  // Search titles and descriptions set centrally in src/data/seo.mjs override the ones written on each page
  const o = SEO[opts.path];
  return pageInner(o ? { ...opts, title: o.title || opts.title, description: o.description || opts.description } : opts);
}
function pageInner({ path, title, description, body, scripts = [], active = '', crumbs = null, jsonld = null, pageType = 'WebPage', mainEntity = null, listItems = null, ogType = 'website', ogHeadline = null, ogKicker = null, area = false, festive = false }) {
  const L = linker(path);
  const url = SITE + path;
  const slug = ogSlug(path);
  const img = `${SITE}assets/og/${slug}.png`;
  OG.push({ path, slug, headline: ogHeadline || title.replace(/\s*\|\s*How Much Actually\?$/, '').replace(/ UK$/, ''), kicker: ogKicker || '' });
  // One graph per page: who publishes it, the site, this page (with its date) and anything page-specific
  const webPage = { '@type': pageType, '@id': url + '#page', url, name: title, description, inLanguage: 'en-GB', isPartOf: { '@id': WEBSITE['@id'] }, publisher: { '@id': ORG['@id'] }, dateModified: '%%UPDATED%%', primaryImageOfPage: { '@type': 'ImageObject', url: img, width: 1200, height: 630 } };
  if (crumbs) webPage.breadcrumb = { '@id': url + '#crumbs' };
  if (mainEntity) webPage.mainEntity = mainEntity;
  // Hubs and indexes: say what the page lists, so search engines see the collection, not just a page of links
  if (listItems && listItems.length) { webPage['@type'] = 'CollectionPage'; webPage.mainEntity = { '@type': 'ItemList', numberOfItems: listItems.length, itemListElement: listItems.map(([n, p], i) => ({ '@type': 'ListItem', position: i + 1, name: String(n).replace(/&amp;/g, '&'), url: SITE + p })) }; }
  const crumbLd = crumbs && { '@type': 'BreadcrumbList', '@id': url + '#crumbs', itemListElement: crumbs.map(([n, p], i) => ({ '@type': 'ListItem', position: i + 1, name: n.replace(/&amp;/g, '&'), item: SITE + p })) };
  const extra = (Array.isArray(jsonld) ? jsonld : [jsonld]).filter(Boolean).map((o) => { const { '@context': _c, ...rest } = o; return rest; });
  const graph = { '@context': 'https://schema.org', '@graph': [ORG, WEBSITE, webPage, crumbLd, ...extra].filter(Boolean) };
  const ld = `<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>`;
  return `<!doctype html>
<html lang="en-GB" data-root="${L('')}" data-preview="${PREVIEW ? 1 : 0}">
<head>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-GLKBMS967K"></script>
<script src="${L('assets/js/analytics.js')}"></script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="${SITE_NAME}">
<meta property="og:locale" content="en_GB">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(ogHeadline || title)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${img}">
<meta name="theme-color" content="#10243C">
${NOINDEX ? '<meta name="robots" content="noindex, nofollow">\n' : ''}<link rel="icon" href="${L('assets/img/brand/favicon.ico')}" sizes="32x32 48x48"><link rel="icon" href="${L('assets/img/brand/hma-icon-48.png')}" type="image/png" sizes="48x48"><link rel="icon" href="${L('assets/img/brand/hma-icon-192.png')}" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="${L('assets/img/brand/hma-icon-180.png')}">
<link rel="preload" href="${L('assets/fonts/inter-latin-opsz-var.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${L('assets/css/site.css')}">
${ld}
</head>
<body${festive ? ' data-festive' : ''}>
${header(L, active)}
<main id="main">
${crumbs ? `<div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><ol>${crumbs.map(([n, p], i) => i === crumbs.length - 1 ? `<li aria-current="page">${n}</li>` : `<li><a href="${L(p)}">${n}</a></li>`).join('')}</ol></nav></div>` : ''}
${typeof body === 'function' ? body(L) : body}
</main>
${footer(L)}
<script src="${L('assets/js/engine.js')}"></script>
<script src="${L('assets/js/tariffs.js')}"></script>
<script src="${L('assets/js/search-index.js')}"></script>
<script src="${L('assets/js/site.js')}"></script>
<script src="${L('assets/js/kit.js')}"></script>
<script src="${L('assets/js/finder.js')}"></script>
${scripts.map((s) => `<script src="${L('assets/js/' + s)}"></script>`).join('\n')}
</body>
</html>
`;
}

// Calculator page pattern from the brief: answer first, tool, result, when it changes, method, sources, related
// Short plain-English explainer, shown once near the top of every energy calculator
const EXPLAIN = `<details class="explain"><summary>New to kWh and standing charges? Here's the short version</summary>
  <p>Energy is sold in <strong>kilowatt hours (kWh)</strong>. One kWh is the electricity a 1,000-watt appliance uses in an hour, so a 2,000W heater uses 2 kWh every hour it's on. Your <strong>unit rate</strong> is what you pay for each kWh, for example 26.32p.</p>
  <p>On top of that there's a <strong>standing charge</strong>, a set amount you pay every day whatever you use, to cover keeping your home connected. Both are on your bill.</p>
</details>`;

// Plain text for structured data: no tags, no entities
const strip = (h) => String(h).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

// The answer box stays short so the calculator is on screen sooner. The first bold line always stays, whole sentences follow up to
// about 48 words (o.answerMax allows more where a warning has to stay at the top), and the rest goes straight under the calculator. "Put in your own figures" lines are dropped: the form is right there.
const ASK = /^(Put in |Put its |Tell us |Pick |Answer four |Answer a few |Change the cooking |List what |Got a quote )/;
const words = (h) => strip(h).split(' ').filter(Boolean).length;
export function splitAnswer(answer, max = 48) {
  const m = answer.match(/^(<strong>[\s\S]*?<\/strong>)\s*([\s\S]*)$/);
  if (!m) return [answer, ''];
  const rest = m[2].split(/(?<=[.?!])\s+(?=[A-Z£<])/).filter((s) => s && !ASK.test(strip(s)));
  const top = [m[1]]; let n = words(m[1]);
  while (rest.length && n + words(rest[0]) <= max) { n += words(rest[0]); top.push(rest.shift()); }
  return [top.join(' '), rest.join(' ')];
}

// Straight after the result: two or three calculators that follow on from it, and the bill alerts box on pages about household bills
const ALERTS = ['tv-broadband', 'phone-contract', 'budget-planner', 'subscription-audit', 'council-tax-band', 'bill-split', 'mortgage-rate-rise'];
function afterResult(L, c, related) {
  const next = related.slice(0, 3).map((id) => CALCS.find((x) => x.id === id)).filter(Boolean);
  const box = SIGNUP && c.id !== 'christmas-lights' && c.id !== 'christmas-dinner' && (c.area === 'home-energy' || ALERTS.includes(c.id)) ? signup(L, c.id) : '';
  return `<div class="after-result${box ? '' : ' solo'}">
    <nav class="next-calcs" aria-labelledby="next-h"><h2 id="next-h">Worth checking next</h2><ul>${next.map((x) => `<li><a data-ga-link="after_result" href="${L(x.path)}"><strong>${x.q}</strong><span>${x.short}</span></a></li>`).join('')}</ul></nav>
    ${box}
  </div>`;
}

// One line at the top of the form, so nobody gives up for want of a figure. Pages that start blank don't get it.
const NO_START = ['energy-payment', 'budget-planner', 'subscription-audit', 'habit-savings', 'council-tax-band', 'side-income'];
const startNote = (o, c) => NO_START.includes(c.id) ? '' : `<p class="start-note"><strong>Don't know a figure? Leave ours in.</strong></p>`;

export function calcPage(o) {
  const c = o.calc, [answer, more] = splitAnswer(o.answer, o.answerMax), setting = o.areaBar !== false ? priceSetting() : '';
  const regionFirst = c.id === 'energy-bill-increase'; // the answer there depends most on where you live, so ask that first
  return page({
    path: c.path, title: o.title, description: o.description, active: o.active || AREAS[c.area].nav, scripts: [o.script], festive: !!o.festive,
    crumbs: [['Home', 'uk/'], [AREAS[c.area].name, AREAS[c.area].path], [o.crumb, c.path]],
    ogHeadline: c.q, ogKicker: AREAS[c.area].name,
    pageType: o.faq ? 'FAQPage' : 'WebPage',
    mainEntity: o.faq ? o.faq.map(([q, a]) => ({ '@type': 'Question', name: strip(q), acceptedAnswer: { '@type': 'Answer', text: strip(thisYear(a)) } })) : null,
    jsonld: { '@type': 'WebApplication', '@id': SITE + c.path + '#app', name: c.q, description: o.description, url: SITE + c.path, applicationCategory: 'FinanceApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript', isAccessibleForFree: true, inLanguage: 'en-GB', offers: { '@type': 'Offer', price: '0', priceCurrency: 'GBP' }, publisher: { '@id': SITE + '#org' } },
    body: (L) => `<div class="wrap">
  <div class="calc-hero${o.photo ? ' with-photo' : ''}">
    <div>
      <h1 class="calc-h1">${o.h1}</h1>
      <div class="answer-box">${answer}</div>
      <div class="page-meta">${o.meta || `<span>Prices checked ${CHECKED}</span><span>From Ofgem's price cap</span>`}${o.metaNote ? `<span>${o.metaNote}</span>` : ''}</div>
    </div>
    ${o.photo ? `<img class="calc-photo${o.photoOnPhones ? ' on-phones' : ''}" src="${L('assets/img/' + o.photo + '.webp')}" alt="${o.photoAlt}" width="408" height="304">` : ''}
  </div>
  <div class="calc-layout" data-calc="${c.id}">
    <form class="card calc-panel" novalidate>${startNote(o, c)}${regionFirst ? setting : ''}${o.inputs}${regionFirst ? '' : setting}<p class="field-error" data-err aria-live="polite"></p></form>
    <aside class="card result-card" aria-live="polite" aria-label="Result">${fillResults(c.id, o.result)}<noscript><p class="hint">These are the answers for the figures we start you off with. To use your own, you'll need JavaScript switched on in your browser.</p></noscript></aside>
  </div>
  ${afterResult(L, c, o.related || [])}
  <div class="prose section" style="padding-top:40px">
    ${more ? `<h2 id="more">The answer in a bit more detail</h2><p>${more}</p>` : ''}
    ${c.area === 'money' || o.explain === false ? '' : EXPLAIN}
    ${guideLinks(L, c.id)}
    ${o.extra || ''}
    ${workedExample(o, c)}
    ${o.changes ? `<h2>What could change your answer</h2>${o.changes}` : ''}
    <h2 id="method">How we worked it out</h2>${o.method}
    <h2 id="sources">Where our figures come from</h2><ul>${(o.ofgem ?? c.area !== 'money') === false ? '' : `<li><a href="https://www.ofgem.gov.uk/your-energy-supply/your-energy-bill/energy-price-cap-unit-rates-and-standing-charges" rel="noopener">Ofgem: energy price cap unit rates and standing charges</a>, checked ${CHECKED}</li>`}${o.sources || ''}</ul>
    ${o.faq ? `<h2>Questions people ask</h2>${o.faq.map(([q, a]) => `<details class="faq"><summary>${q}</summary><p>${a}</p></details>`).join('')}` : ''}
    ${nextSteps(L, c.id)}
    ${siblingLinks(L, c, (o.related || []).slice(0, 3))}
  </div>
</div>`
  });
}

// A plain-words example with the calculator's own answer, plus a comparison table where one helps
function workedExample(o, c) {
  const v = defaults(c.id).verdict, lead = LEAD[c.id], t = exampleTable(c.id);
  if (!(v && lead) && !t) return '';
  const priced = /data-rate="/.test(o.inputs) ? ` That's at the price cap rates ${PERIOD === 'jan' ? 'for January to March 2027' : 'until 31 December 2026'}.` : '';
  return `<h2 id="example">${v && lead ? 'A worked example' : 'Examples'}</h2>${v && lead ? `<p>${lead}${priced}</p><p class="worked-answer"><span>The answer</span>${v}</p>` : ''}${t}`;
}

// Up to the topic hub, which has the key figures and guides as well as the calculators
const topicLink = (L, c) => { const t = TOPICS[topicOf(c)]; return `<a href="${L(t.path)}">${t.name}: key figures, guides and every calculator</a>`; };

// Every other calculator in the same topic, as plain links, so each topic's pages link to one another
function siblingLinks(L, c, related) {
  const cl = CLUSTERS.find(([k]) => k === c.cluster);
  const sibs = CALCS.filter((x) => x.cluster === c.cluster && x.id !== c.id && !related.includes(x.id) && !x.path.includes('#'));
  if (!cl || !sibs.length) return `<p>${topicLink(L, c)}</p>`;
  return `<nav class="sibling-links" aria-label="More calculators: ${cl[1]}"><h2>More calculators like this</h2><ul>${sibs.map((x) => `<li><a href="${L(x.path)}">${x.q}</a></li>`).join('')}</ul><p>${topicLink(L, c)}</p></nav>`;
}

function guideLinks(L, id) {
  const gs = (CALC_GUIDES[id] || []).map((p) => GUIDE_INDEX.find((g) => g.path === p)).filter(Boolean);
  if (!gs.length) return '';
  return `<aside class="guide-links" aria-label="Related guides"><div class="eyebrow">${gs.length > 1 ? 'Our guides on this' : 'Our guide on this'}</div>${gs.map((g) => `<a href="${L(g.path)}"><strong>${g.q}</strong><span>${g.short}</span></a>`).join('')}</aside>`;
}

export function relatedCard(L, id) {
  const c = CALCS.find((x) => x.id === id);
  return `<a class="card tool-card" href="${L(c.path)}"><h3>${c.q}</h3><p>${c.short}</p><span class="link-arrow">Take a look</span></a>`;
}

export function toolCard(L, c, { thumb = true } = {}) {
  return `<a class="card tool-card${thumb ? ' has-thumb' : ''}" href="${L(c.path)}">
    ${thumb ? `<img class="tool-thumb" src="${L('assets/img/' + c.thumb + '.webp')}" alt="" width="408" height="304" loading="lazy">` : ''}
    <div class="tool-body"><span class="tag${c.tag === 'January change' ? ' red' : c.tag === 'Flagship' ? ' orange' : ''}">${c.tag}</span>
    <h3>${c.q}</h3><p>${c.short}</p><span class="link-arrow">Work it out</span></div></a>`;
}

// Standard result table for periodic costs
export const periodTable = (cols) => `<table class="period-table num"><thead><tr><th scope="col"><span class="sr-only">How often</span></th>${cols.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody data-out="table"></tbody></table>`;

// "Not sure where to start?" on the home page, covering every topic. Choices live in src/data/start.mjs, and assets/js/start.js runs it.
export function startFinder(L) {
  const chip = (name, value, label) => `<label class="chip-opt"><input type="radio" name="${name}" value="${value}"><span>${label}</span></label>`;
  const first = START.first.slice(0, 3).map((p, i) => `<a class="pick" data-ga-link="finder_pick" href="${L(p.path)}"><span class="pick-n">${i + 1}</span><span class="pick-body"><span class="impact impact-${p.cls}">${p.tag}</span> <strong>${p.q}</strong> <span class="pick-why">${p.why}</span></span><span class="pick-go" aria-hidden="true">→</span></a>`).join('');
  return `<div class="finder card" data-start>
    <div class="finder-q">
      <div class="eyebrow">Find the right tool</div>
      <h2 style="margin-bottom:6px">Not sure where to start?</h2>
      <p class="hint" style="font-size:.98rem;margin:0 0 18px">Answer up to three quick questions and we'll suggest the calculators and guides most likely to help.</p>
      <fieldset><legend>1. What do you want help with?</legend><div class="chip-row">${START.topics.map((t) => chip('topic', t.id, t.label)).join('')}</div></fieldset>
      <fieldset data-q2 hidden><legend>2. Which of these sounds like you? <span class="finder-any">Pick any that fit</span></legend><div class="chip-row" data-q2-chips></div></fieldset>
      <fieldset data-q3 hidden><legend>3. What would help most right now?</legend><div class="chip-row">${GOALS.map(([v, l]) => chip('aim', v, l)).join('')}</div></fieldset>
      <div class="finder-actions"><button type="button" class="btn btn-primary finder-jump" data-jump>See my top three ↓</button><button type="button" class="link-btn" data-reset>Clear answers</button></div>
    </div>
    <div class="finder-a" aria-live="polite" tabindex="-1" data-answers>
      <h3 data-picks-title>Good places to start</h3>
      <div class="picks" data-picks>${first}</div>
      <p data-more hidden style="margin:14px 0 0"></p>
      <p class="hint" style="margin:12px 0 0">This is a rough guide rather than advice. Your answers stay on your phone or computer.</p>
      <label class="check" style="font-size:.88rem;font-weight:600"><input type="checkbox" data-remember checked> Remember my answers next time</label>
    </div>
    <script type="application/json" data-start-data>${JSON.stringify(START).replace(/</g, '\\u003c')}</script>
  </div>`;
}

// "Find my savings": three energy questions, live top three. Used on the Home & energy page.
export function finder({ heading = 'Not sure where to start?', intro = "Answer three quick questions and we'll suggest the calculators most likely to save you money in your home, starting with the biggest." } = {}) {
  const chip = (type, name, value, label) => `<label class="chip-opt"><input type="${type}" name="${name}" value="${value}"><span>${label}</span></label>`;
  return `<div class="finder card" data-finder>
    <div class="finder-q">
      <div class="eyebrow">Find my savings</div>
      <h2 style="margin-bottom:6px">${heading}</h2>
      <p class="hint" style="font-size:.98rem;margin:0 0 18px">${intro}</p>
      <fieldset><legend>1. How do you heat your home?</legend><div class="chip-row">
        ${chip('radio', 'heat', 'heat_gas', 'Gas boiler')}${chip('radio', 'heat', 'heat_electric', 'Electric heaters')}${chip('radio', 'heat', 'heat_heatpump', 'Heat pump')}${chip('radio', 'heat', 'heat_oil', 'Oil or LPG')}</div></fieldset>
      <fieldset><legend>2. Do you have or use any of these?</legend><div class="chip-row">
        ${chip('checkbox', 'use', 'use_dryer', 'Tumble dryer')}${chip('checkbox', 'use', 'use_eshower', 'Electric shower')}${chip('checkbox', 'use', 'use_heater', 'Plug-in heater')}${chip('checkbox', 'use', 'use_dehum', 'Dehumidifier')}${chip('checkbox', 'use', 'use_airfryer', 'Air fryer')}${chip('checkbox', 'use', 'use_blanket', 'Electric blanket')}${chip('checkbox', 'use', 'use_e7', 'Economy 7 meter')}${chip('checkbox', 'use', 'use_solar', 'Solar panels')}${chip('checkbox', 'use', 'use_ebike', 'E-bike or scooter')}</div></fieldset>
      <fieldset><legend>3. What would help most?</legend><div class="chip-row">
        ${chip('radio', 'goal', 'goal_cut', 'Cut my bills')}${chip('radio', 'goal', 'goal_jan', "Understand January's rise").replace('<label ', '<label data-until="2027-01-31" ')}${chip('radio', 'goal', 'goal_buy', 'Decide on a big upgrade')}</div></fieldset>
      <div class="finder-actions"><button type="button" class="btn btn-primary finder-jump" data-jump>See my top three ↓</button><button type="button" class="link-btn" data-reset>Clear answers</button></div>
    </div>
    <div class="finder-a" aria-live="polite" tabindex="-1" data-answers>
      <h3 data-picks-title>Good places to start</h3>
      <div class="picks" data-picks></div>
      <p class="hint" style="margin:12px 0 0">This is a rough guide rather than advice. We put calculators in order by how much money is usually at stake for homes like yours. Your answers stay on your phone or computer.</p>
      <label class="check" style="font-size:.88rem;font-weight:600"><input type="checkbox" data-remember checked> Remember my answers next time</label>
    </div>
  </div>`;
}

const TODAY_ISO = new Date().toISOString().slice(0, 10);
export const newBadge = (c) => (c.newUntil && c.newUntil >= TODAY_ISO ? `<span class="new-tag" data-until="${c.newUntil}">New</span>` : '');
export const impactBadge = (c) => { const n = newBadge(c); const i = `<span class="impact impact-${c.impact}">${IMPACT[c.impact]}</span>`; return n ? `<span class="badge-row">${i}${n}</span>` : i; };

// Site-wide "Prices for" bar: region and payment method. Choice is applied to every calculator on the page.
export const REGION_OPTIONS = '<option value="gb">GB average</option><option value="10">East Midlands</option><option value="9">Eastern England</option><option value="7">London</option><option value="6">Merseyside and Northern Wales</option><option value="1">North Eastern England</option><option value="0">North Western England</option><option value="3">Northern Scotland</option><option value="8">South Eastern England</option><option value="12">South Western England</option><option value="4">Southern England</option><option value="5">Southern Scotland</option><option value="13">Southern Wales</option><option value="11">West Midlands</option><option value="2">Yorkshire</option><option value="ni">Northern Ireland</option>';

// "Prices for" setting: a plain sentence at the top of each energy calculator, with two questions behind "Change".
// Keeps the ids kit.js expects (#area-region, #area-pay, [data-area-note]).
export function priceSetting() {
  return `<div class="price-set" data-area data-no-share>
    <p class="price-set-line"><span>We're using prices for <strong data-area-summary>an average home in Great Britain, paying by Direct Debit</strong>.</span>
      <button type="button" class="link-btn" data-area-toggle aria-expanded="false" aria-controls="price-set-body">Change</button></p>
    <div class="price-set-body" id="price-set-body" hidden>
      <p class="hint" style="margin:0 0 4px">Energy prices vary a little depending on where you live and how you pay, so this makes the answer closer to your bill.</p>
      <div class="form-row">
        <div><label for="area-region">Where do you live?</label><select id="area-region">${REGION_OPTIONS.replace('>GB average<', ">Not sure (use the GB average)<")}</select></div>
        <div><label for="area-pay">How do you pay for your energy?</label><select id="area-pay"><option value="dd">By Direct Debit</option><option value="sc">When the bill arrives</option><option value="pp">With a prepayment meter</option></select></div>
      </div>
      <p class="hint" style="margin:0">Prepayment costs slightly less per unit than Direct Debit, and paying when the bill arrives costs a bit more. We'll remember your choice on this device.</p>
    </div>
    <p class="price-set-note" data-area-note hidden></p>
  </div>`;
}
