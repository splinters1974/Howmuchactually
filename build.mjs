// Generates every page from src/. Run: node build.mjs   (PREVIEW=1 for claude.ai preview links)
import { mkdirSync, writeFileSync } from 'node:fs';
import { CALCS, AREAS } from './src/data/calculators.mjs';
import { SITE } from './src/lib/layout.mjs';

const out = process.env.OUT || '.';
const { home } = await import('./src/pages/home.mjs');
const { hub, method } = await import('./src/pages/hub.mjs');
const { pages: p1 } = await import('./src/pages/calculators.mjs');
const { pages2 } = await import('./src/pages/calculators2.mjs');
const { pages3 } = await import('./src/pages/calculators3.mjs');
const { moneyHub, carHub, allCalcs, myHome, notFound } = await import('./src/pages/areas.mjs');
const { pages4 } = await import('./src/pages/calculators4.mjs');
const pages = [...p1, ...pages2, ...pages3, ...pages4];

const { about, terms, privacy, accessibility } = await import('./src/pages/legal.mjs');
const { janGuide, xmasGuide, guidesIndex } = await import('./src/pages/guides.mjs');
const files = { 'uk/': home, 'uk/home-energy/': hub, 'uk/how-we-calculate/': method, 'uk/about/': about, 'uk/terms/': terms, 'uk/privacy/': privacy, 'uk/accessibility/': accessibility, 'uk/guides/': guidesIndex, 'uk/money/': moneyHub, 'uk/car/': carHub, 'uk/all-calculators/': allCalcs, 'uk/my-home/': myHome, 'uk/guides/january-2027-energy-price-cap/': janGuide, 'uk/guides/cost-of-cooking-christmas-dinner/': xmasGuide };
CALCS.filter((c) => !c.path.includes('#')).forEach((c, i) => { files[c.path] = pages.find((p) => p.includes(`<link rel="canonical" href="${SITE}${c.path}">`)); });

for (const [path, html] of Object.entries(files)) {
  if (!html) throw new Error('No page built for ' + path);
  mkdirSync(`${out}/${path}`, { recursive: true });
  writeFileSync(`${out}/${path}index.html`, html);
}

// Netlify serves /404.html for any missing address, at any depth, so pin relative links with <base>
mkdirSync(`${out}/uk/page-not-found`, { recursive: true });
const nf = notFound.includes('name="robots"') ? notFound : notFound.replace('<head>', '<head>\n<meta name="robots" content="noindex">');
writeFileSync(`${out}/uk/page-not-found/index.html`, nf);
writeFileSync(`${out}/404.html`, nf.replace('<head>', '<head>\n<base href="/uk/page-not-found/">'));

// Search index for site.js
writeFileSync(`${out}/assets/js/search-index.js`, `window.HMA_SEARCH=${JSON.stringify(CALCS.map(({ q, path, keys, short, impact, score, why, seasonal, area }) => ({ q, path, keys, short, impact, score, why, seasonal: !!seasonal, areaName: AREAS[area].name })))};\n`);

// Sitemap
const urls = Object.keys(files).map((p) => `  <url><loc>${SITE}${p}</loc><lastmod>2026-12-05</lastmod></url>`).join('\n');
writeFileSync(`${out}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
console.log(`Built ${Object.keys(files).length} pages into ${out}`);
