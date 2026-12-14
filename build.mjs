// Generates every page from src/. Run: node build.mjs   (PREVIEW=1 for claude.ai preview links)
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { CALCS, AREAS, GUIDE_INDEX } from './src/data/calculators.mjs';
import { SITE, INDEXING, OG } from './src/lib/layout.mjs';
const PREVIEW = process.env.PREVIEW === '1';
const TODAY = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' });
// Each page keeps the date its content last changed. Only the real build updates the record; preview builds just read it.
const DATES_FILE = './src/data/page-dates.json';
const dates = existsSync(DATES_FILE) ? JSON.parse(readFileSync(DATES_FILE, 'utf8')) : {};
function stamp(path, html) {
  const hash = createHash('sha1').update(html).digest('hex').slice(0, 16);
  const rec = dates[path];
  let date = rec ? rec.date : TODAY;
  if (!PREVIEW && (!rec || rec.hash !== hash)) { date = TODAY; dates[path] = { hash, date }; }
  return { html: html.replaceAll('%%UPDATED%%', date), date };
}
const lastmod = {};

const out = process.env.OUT || '.';
const { home } = await import('./src/pages/home.mjs');
const { hub, method } = await import('./src/pages/hub.mjs');
const { pages: p1 } = await import('./src/pages/calculators.mjs');
const { pages2 } = await import('./src/pages/calculators2.mjs');
const { pages3 } = await import('./src/pages/calculators3.mjs');
const { moneyHub, carHub, allCalcs, myHome, notFound } = await import('./src/pages/areas.mjs');
const { pages4 } = await import('./src/pages/calculators4.mjs');
const { pages5 } = await import('./src/pages/calculators5.mjs');
const { pages6 } = await import('./src/pages/calculators6.mjs');
const { pages7 } = await import('./src/pages/calculators7.mjs');
const { pages8 } = await import('./src/pages/calculators8.mjs');
const pages = [...p1, ...pages2, ...pages3, ...pages4, ...pages5, ...pages6, ...pages7, ...pages8];

const { about, terms, privacy, accessibility, money: moneyPage } = await import('./src/pages/legal.mjs');
const { janGuide, xmasGuide, compoundGuide, trapGuide, heatingGuide, reliefGuide, spGuide, savGuide, mortGuide, gymGuide, jobGuide, guidesIndex } = await import('./src/pages/guides.mjs');
const files = { 'uk/': home, 'uk/home-energy/': hub, 'uk/how-we-calculate/': method, 'uk/about/': about, 'uk/terms/': terms, 'uk/privacy/': privacy, 'uk/accessibility/': accessibility, 'uk/how-we-make-money/': moneyPage, 'uk/guides/': guidesIndex, 'uk/money/': moneyHub, 'uk/car/': carHub, 'uk/all-calculators/': allCalcs, 'uk/my-home/': myHome, 'uk/guides/january-2027-energy-price-cap/': janGuide, 'uk/guides/cost-of-cooking-christmas-dinner/': xmasGuide, 'uk/guides/compound-interest-start-early/': compoundGuide, 'uk/guides/100k-tax-trap/': trapGuide, 'uk/guides/is-it-cheaper-to-leave-heating-on-all-day/': heatingGuide, 'uk/guides/claim-higher-rate-pension-tax-relief/': reliefGuide, 'uk/guides/state-pension-tax-2027/': spGuide, 'uk/guides/savings-tax-2027/': savGuide, 'uk/guides/fixed-mortgage-ending/': mortGuide, 'uk/guides/gym-membership-cost-per-visit/': gymGuide, 'uk/guides/is-a-new-job-worth-it/': jobGuide };
CALCS.filter((c) => !c.path.includes('#')).forEach((c, i) => { files[c.path] = pages.find((p) => p.includes(`<link rel="canonical" href="${SITE}${c.path}">`)); });

for (const [path, html] of Object.entries(files)) {
  if (!html) throw new Error('No page built for ' + path);
  mkdirSync(`${out}/${path}`, { recursive: true });
  const st = stamp(path, html); lastmod[path] = st.date;
  writeFileSync(`${out}/${path}index.html`, st.html);
}

// Netlify serves /404.html for any missing address, at any depth, so pin relative links with <base>
mkdirSync(`${out}/uk/page-not-found`, { recursive: true });
const nf = notFound.includes('name="robots"') ? notFound : notFound.replace('<head>', '<head>\n<meta name="robots" content="noindex">');
const nfs = nf.replaceAll('%%UPDATED%%', TODAY).replaceAll('assets/og/page-not-found.png', 'assets/og/home.png');
writeFileSync(`${out}/uk/page-not-found/index.html`, nfs);
writeFileSync(`${out}/404.html`, nfs.replace('<head>', '<head>\n<base href="/uk/page-not-found/">'));

// Search index for site.js
writeFileSync(`${out}/assets/js/search-index.js`, `window.HMA_SEARCH=${JSON.stringify(CALCS.map(({ q, path, keys, short, impact, score, why, seasonal, area }) => ({ q, path, keys, short, impact, score, why, seasonal: !!seasonal, areaName: AREAS[area].name })))};\nwindow.HMA_GUIDES=${JSON.stringify(GUIDE_INDEX)};\n`);

// Sitemap
const urls = Object.keys(files).map((p) => `  <url><loc>${SITE}${p}</loc><lastmod>${lastmod[p]}</lastmod></url>`).join('\n');
writeFileSync(`${out}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
// robots.txt follows the launch switch in src/lib/layout.mjs
writeFileSync(`${out}/robots.txt`, INDEXING
  ? `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`
  : `# Mockup: blocks all crawling. Set INDEXING = true in src/lib/layout.mjs and rebuild to open the site up.\nUser-agent: *\nDisallow: /\n`);

// Preview-image list for tools/og-images.py, and the record of page dates
if (!PREVIEW) {
  writeFileSync('./tools/og-manifest.json', JSON.stringify(OG.filter((o) => o.path in files), null, 1) + '\n');
  writeFileSync(DATES_FILE, JSON.stringify(dates, null, 1) + '\n');
}
console.log(`Built ${Object.keys(files).length} pages into ${out}`);
