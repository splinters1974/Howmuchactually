// Generates every page from src/. Run: node build.mjs   (PREVIEW=1 for claude.ai preview links)
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { CALCS, AREAS, GUIDE_INDEX } from './src/data/calculators.mjs';
import { SITE, INDEXING, OG } from './src/lib/layout.mjs';
const PREVIEW = process.env.PREVIEW === '1';
// BUILD_DATE=YYYY-MM-DD stamps changed pages with a set date, for updates prepared ahead of time
const TODAY = process.env.BUILD_DATE || new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' });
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
const { method } = await import('./src/pages/hub.mjs');
const { hub, moneyHub, carHub, TOPIC_PAGES } = await import('./src/pages/hubs.mjs');
const { pages: p1 } = await import('./src/pages/calculators.mjs');
const { pages2 } = await import('./src/pages/calculators2.mjs');
const { pages3 } = await import('./src/pages/calculators3.mjs');
const { allCalcs, myHome, notFound } = await import('./src/pages/areas.mjs');
const { pages4 } = await import('./src/pages/calculators4.mjs');
const { pages5 } = await import('./src/pages/calculators5.mjs');
const { pages6 } = await import('./src/pages/calculators6.mjs');
const { pages7 } = await import('./src/pages/calculators7.mjs');
const { pages8 } = await import('./src/pages/calculators8.mjs');
const { pages9 } = await import('./src/pages/calculators9.mjs');
const { pages10 } = await import('./src/pages/calculators10.mjs');
const { pages11 } = await import('./src/pages/calculators11.mjs');
const { pages12 } = await import('./src/pages/calculators12.mjs');
const { pages13 } = await import('./src/pages/calculators13.mjs');
const { pages14 } = await import('./src/pages/calculators14.mjs');
const { pages15 } = await import('./src/pages/calculators15.mjs');
const { pages16 } = await import('./src/pages/calculators16.mjs');
const pages = [...p1, ...pages2, ...pages3, ...pages4, ...pages5, ...pages6, ...pages7, ...pages8, ...pages9, ...pages10, ...pages11, ...pages12, ...pages13, ...pages14, ...pages15, ...pages16];

const { about, terms, privacy, accessibility, thanks, money: moneyPage } = await import('./src/pages/legal.mjs');
const { GUIDE_PAGES, guidesIndex } = await import('./src/pages/guides.mjs');
const files = { 'uk/': home, 'uk/home-energy/': hub, 'uk/how-we-calculate/': method, 'uk/about/': about, 'uk/terms/': terms, 'uk/privacy/': privacy, 'uk/accessibility/': accessibility, 'uk/how-we-make-money/': moneyPage, 'uk/guides/': guidesIndex, 'uk/money/': moneyHub, ...TOPIC_PAGES, 'uk/car/': carHub, 'uk/all-calculators/': allCalcs, 'uk/my-home/': myHome, ...GUIDE_PAGES };
CALCS.filter((c) => !c.path.includes('#')).forEach((c, i) => { files[c.path] = pages.find((p) => p.includes(`<link rel="canonical" href="${SITE}${c.path}">`)); });

// Sitemap safety net: every calculator and every guide in the site search must be a built page, so nothing new is left out of the sitemap
const missing = [...CALCS.filter((c) => !c.path.includes('#')).map((c) => c.path), ...GUIDE_INDEX.map((g) => g.path)].filter((p) => !files[p]);
if (missing.length) throw new Error('Not built, so not in the sitemap: ' + missing.join(', '));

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

// Thank-you page for bill alerts: real page, but not for search engines
mkdirSync(`${out}/uk/thanks`, { recursive: true });
const ty = thanks.includes('name="robots"') ? thanks : thanks.replace('<head>', '<head>\n<meta name="robots" content="noindex">');
writeFileSync(`${out}/uk/thanks/index.html`, ty.replaceAll('%%UPDATED%%', TODAY).replaceAll('assets/og/thanks.png', 'assets/og/home.png'));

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
