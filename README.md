# HowMuchActually.com: UK mockup (v0.6)

Static, clickable mockup of the UK site from the 4 Dec 2026 brief. Plain HTML, CSS and JS so it can be reviewed and deployed today. The production build moves to Astro (see "Next steps"); the calculation engine and tariff data are written to carry straight over.

## What's here

| Path | What it is |
|---|---|
| `build.mjs`, `src/` | **Edit here.** Node build (no dependencies) that generates every page in `uk/` from shared layout, page definitions and `src/data/calculators.mjs`. Run `npm run build` after any change |
| `uk/index.html` | Homepage: hero and search, January 2027 bill-change calculator, popular tools, flagship "What does my home cost to run?", comparisons, categories, guides, trust strip |
| `uk/home-energy/` | Hub (finder + grouped list) and 19 calculators. Launch set: home running costs, bill increase (homepage), appliance, electric heater, gas vs electric heating, blanket vs heating, airer vs tumble dryer, dehumidifier, air fryer vs oven, fixed vs variable. Added in v0.3: device charging, Christmas lights, Christmas dinner, shower cost, Economy 7, cheapest way to cook, washing machine and dishwasher, heat pump worth it, solar worth it |
| `assets/js/finder.js` | "Find my savings": 3 questions rank the calculators by money at stake. Weights and reasons live in `src/data/calculators.mjs` (`score`, `why`, `impact`) |
| `uk/how-we-calculate/` | Formulas, rates, labelled estimates and sources |
| `assets/js/kit.js`, `assets/js/calcs/` | Shared calculator helpers (rate picker, validation, sticky mobile result) and one small script per calculator |
| `assets/js/engine.js` | Pure calculation functions. No rounding until display |
| `assets/js/tariffs.js` | Versioned price-cap data with effective dates and source |
| `assets/css/site.css` | Design tokens and components |
| `tests/engine.test.js` | Unit tests from the brief's acceptance checklist |

Links to pages not built yet show a "Mockup: next on the build list" notice instead of a 404.

## Run it

```bash
npm run serve      # http://localhost:8080/uk/
npm test           # node 18+
```

Deploys to Netlify as-is (`netlify.toml` sets `/` → `/uk/` and a strict CSP).

## Design decisions

Colours are taken from the logo, then toned for long reading:

- Navy `#0B1B3F`: headings, navigation, primary buttons
- Red `#C8102E`: wordmark emphasis, price-rise flags, key figures. Used sparingly so the site doesn't read as alarming
- Orange `#F57C00`: underlines, icons, decoration only. It fails contrast as text, so `#B45309` is used where orange text is needed
- Warm cream `#FBF2E4` hero and `#FAF8F4` page background, from the brief

The brief's teal `#164E48` is not used because it clashes with the logo. Manrope is self-hosted (variable, latin subset).

The two Drive illustrations had a fake transparency grid baked in. Backgrounds were removed and they're exported as WebP.

## Tariff data and updates

`assets/js/tariffs.js` holds GB-average Direct Debit price-cap rates from Ofgem, checked 4 Dec 2026:

| | 1 Oct to 31 Dec 2026 | 1 Jan to 31 Mar 2027 |
|---|---|---|
| Electricity unit | 26.32p/kWh | 32.69p/kWh |
| Electricity standing | 54.83p/day | 54.77p/day |
| Gas unit | 7.97p/kWh | 10.96p/kWh |
| Gas standing | 29.68p/day | 29.65p/day |

Typical use is Ofgem's 2026 TDCV (2,500 kWh electricity, 9,500 kWh gas), which reproduces Ofgem's £1,723 and £2,166 to within £1. Next cap is published by 23 Feb 2027 for April to June: add a new entry, don't overwrite.

## Calculation notes

- The brief's flagship table lists the air fryer at £4.93. Correct rounding of £4.935 is £4.94. The £75.03 total is right. A float-rounding guard in `formatMoney` handles this, and a test covers it.
- Air fryer vs oven uses an **estimated** 60% thermostat duty cycle after preheat. This is labelled on the page and should be replaced with measured data when there's time.

## Outstanding

- [ ] Decide whether to move to Astro. The Node build now gives shared components; Astro adds islands and image handling but isn't needed yet
- [ ] Regional rates (14 GB regions) and payment-method options
- [x] All 10 launch calculators from the brief
- [x] Sticky result bar on phones; shareable link on home running costs
- [ ] Gas oven option on air fryer vs oven
- [ ] Tumble dryer and airer defaults are manufacturer examples (Currys); replace with averaged energy-label data
- [ ] Photos are AI-generated. Decide on disclosure, and keep the corner watermark cropped from Family_Bills
- [ ] About, How we calculate, Sources, Contact, Privacy, Cookies, Accessibility pages
- [ ] Keyword validation in Keyword Planner and Trends before adding URLs. No keyword data in this repo has been verified
- [ ] Confirm domain ownership, renewal and trademark status

## Defaults and their sources

| Default | Value | Source |
|---|---|---|
| Gas boiler efficiency | 85% | Octopus Energy (BEIS study figure) |
| Heat pump SCOP | 2.8 | OVO, UK average |
| Tumble dryer kWh per full load | vented 5.3, condenser 5.2, heat pump 2.2 | Currys, 9kg examples |
| Thermostat duty cycle | 60% | Estimate, labelled on page |
| Whole-house heat demand | 6kW | Estimate, labelled on page |
| Water and sewerage | £4.21 per m³ | Thames Water 2026/27 metered charges (example) |
| Economy 7 typical use | 3,900 kWh | Ofgem TDCV for multi-register meters |
| Heat pump install | £12,800 | DESNZ Boiler Upgrade Scheme statistics: £12,826 median, July to September 2026 |
| Boiler Upgrade Scheme | £7,500; £9,000 off-gas to Mar 2027 | GOV.UK |
| New gas boiler | £3,700 | Energy Saving Trust (via Which?) |
| Solar system cost | £7,400 per 4.5kWp | DESNZ 2025/26 average for existing homes, 4 to 10kW, £1,651 a kW |
| Solar yield | 830 to 950 kWh/kWp facing south, by region, then roof direction and shade | SAP 10.2 |
| Solar export price | 12p | Estimate, labelled on page |
| Solar self-use, with and without a battery | Formula in `SOLAR.fit` | Fitted to MCS MGD 003 issue 2.0 tables |
| Battery cost and life | £4,600 for 5kWh, 10 to 12 years | Energy Saving Trust. Extra kWh priced from the gaps in DESNZ 2025/26 medians (£1,300, £890 and £630 per kWh) |
| Solar and battery tariff | Import 40% below and above the day price, export 11p by day and 30p from 4pm to 7pm | Octopus Flux, London, Nov 2026, via Geko Energy. Check when the price cap changes |
| Device battery sizes, charger efficiency | phone 15Wh etc, 85% | Estimates, labelled on page |
| Christmas lights wattage | 5W to 10W per 100 LEDs | EDF |
| Washing temperatures | 30°C = 62%, 20°C = 38% of 40°C energy | Which? |

## Finder logic

There are two sets of questions.

**Home page, "Not sure where to start?"** covers every topic. The topics, answers, suggestions and reasons are in `src/data/start.mjs`, and `assets/js/start.js` picks the top three. When you add a calculator, add it there too: `tests/start.test.js` fails if a calculator can never come up. Use `until` for anything with an end date.

**Home & energy page, "Find my savings"** is the original, and only suggests energy calculators. Each calculator has a base score plus weights for answers (heating type, what you own, your goal). The top three by total score show with the reason attached to the answer that lifted them most. Christmas calculators get +2 in December. Answers are kept in the visitor's browser only (localStorage). To change the ranking, edit `score` in `src/data/calculators.mjs` and rebuild.

## Going live: search engines

One switch. Set `INDEXING = true` in `src/lib/layout.mjs`, run `node build.mjs`, commit and deploy. That removes the noindex tag from every page, opens robots.txt and points it at the sitemap, and lets the IndexNow plugin (`netlify-plugins/indexnow/`) tell Bing about changed pages after each production deploy. The key file is `a01a01d4ed00701d62cd6ccc28184264.txt` at the site root; don't delete it.

On launch day: add the site to Google Search Console and Bing Webmaster Tools (verify with a DNS record at the domain registrar), submit `https://howmuchactually.com/sitemap.xml` to both, and check the first Netlify deploy log shows "IndexNow: HTTP 200 accepted".

- Page dates: the build stores a fingerprint of every page in `src/data/page-dates.json`. When a page's content changes, its date moves to that day. That date goes into the sitemap and the page's structured data. Commit the file with each build.
- Share images: `python3 tools/og-images.py` makes the 1200x630 preview images in `assets/og/` from `tools/og-manifest.json` (written by the build). Run it after changing a page title or calculator question. It only redraws images whose headline changed. Needs Pillow.
- Structured data: every page has one JSON-LD graph (publisher, site, page with date, breadcrumbs). Calculators add a WebApplication and their FAQs; guides add an Article. Test a page at https://validator.schema.org before launch.

## Before launch: legal checklist

Not legal advice. Have a solicitor review the drafts in `src/pages/legal.mjs`.

- [x] Operator details in `OPERATOR` in `src/pages/legal.mjs`: Paul Johnston, trading as How Much Actually?, 21 Alresford Road, Winchester SO23 0HG (6 Dec 2026). If a company takes over, add its name, number and registered office there
- [ ] Create the mailbox enquiries@howmuchactually.com once the domain is set up (the site already shows it)
- [x] Hosting provider named in the privacy page (Netlify)
- [ ] Solicitor review of Terms of use, Privacy and cookies, About, Accessibility, How we make money (draft banners removed at the owner's request on 6 Dec 2026, before review)
- [ ] Owner: check the outside-interests clause in your employment contract and decide whether to disclose the site to your employer, given the heat pump and solar calculators
- [ ] Confirm the image generator's licence allows commercial use. `Family_Bills` (both versions) carries a generator watermark and has been removed from the site; don't reuse it
- [ ] Price data: add the April to June 2027 cap when Ofgem publishes it (by 23 Feb 2027). Labels are dated, pickers switch to Jan to Mar automatically on 1 Jan, and every page shows a warning from 1 Apr 2027 if `assets/js/tariffs.js` hasn't been updated
- [ ] Water rates in shower and washing calculators are Thames Water 2026/27; refresh each April
- [ ] If you add analytics, ads or affiliate links: update the privacy page first, add consent where needed, and label any commercial relationship on the pages it affects. The About page's independence statement must stay true
- [ ] Mortgage, salary or other money calculators (later phases): get advice on FCA financial promotion rules first

## What changed in v0.8 (overnight review)

- Design: rate pickers redesigned (equal columns, period over price) so "From my bill" is never cut off on phones; coloured area cards with icons; transparent footer logo; result tags in sentence case; tighter page rhythm; shorter hero photo on phones.
- Usability: every calculator now flags figures ten times above where we started (likely an extra zero); "Start again with our figures" on every result; search inside the mobile menu; proper 404 page (`404.html`, `uk/page-not-found/`); unticked rows stay readable; scrolling over a number box no longer changes it.
- Accessibility: automated axe check (WCAG 2.1 AA) across all pages now reports no issues.
- Content: date-aware homepage (switches to past tense from 1 Jan, swaps the Christmas guide for a new-year money check from 27 Dec); "How we work things out" covers pay, contracts and cars with sources; accessibility statement updated.

## What changed in v0.7

- Money & bills: TV and broadband true cost (two-year cost of staying, switching at contract end or now, with contract-end reminder), phone contract or SIM-only, and pay rise take-home (2026/27 Income Tax for the UK and Scotland, National Insurance, pension, salary sacrifice, student loans).
- Tax data lives in `TAX` in `assets/js/engine.js`. **Update every April** from gov.uk (Income Tax rates and allowances, Income Tax in Scotland, rates and thresholds for employers) and re-run the tests.
- Engine: `contractCost`, `takeHome`, `payRise`, with tests (25 passing).

## Writing style

All copy follows `docs/VOICE.md`: a knowledgeable friend talking to a household watching every pound. Read it before adding a page.

## What changed in v0.6

- **My home** (`/uk/my-home/`): area, tariff, rates, yearly use and fix end date, saved in the browser only when the user presses Save (`hma-home`). Every calculator prefills from it; the area bar says so.
- **Share or save link** on every calculator: inputs go in the URL hash (`#v=1&...`), which browsers never send to the server. Shared links override My home.
- **Download PDF** on every calculator: branded A4 report built in the browser with jsPDF 4.2.1 (MIT, `assets/js/vendor/`, loaded only on click). Reads inputs, result, method and sources from the page; calculators with dynamic lists provide `root.reportInputs()`.
- **Calendar reminders** (`data-ics` buttons): April price cap news, six weeks before a fix ends, review subscriptions.
- **Navigation by area of life:** Home & energy, Money & bills, Car & travel, Guides, plus My home. New hubs and an A to Z page.
- **Search:** handles misspellings, everyday words and synonyms; shows area and a one-line summary; arrow keys work.
- **Homepage** cut from nine sections to seven: My home strip and area cards replace the flagship mini, "Is it worth it?", banner and topic list.
- **New calculators:** electric vs petrol running costs, subscription audit (list saved only if ticked, `hma-subs`).
- Privacy page covers the new storage, share links, PDFs and reminders.
- Next 10 calculators: see ROADMAP.md.

## What changed in v0.5

- Regional rates: all 14 GB regions plus Direct Debit, standard credit and prepayment, from Ofgem's cap tables. The area bar on every calculator saves the choice in the browser (`hma-area`).
- New page: energy bill increase (`/uk/home-energy/energy-bill-increase/`), replacing the homepage anchor.
- Cleaner URLs: fixed vs variable and electric blanket pages moved, with 301s in `netlify.toml`.
- Home running costs can reconcile against your real yearly kWh. Fixed vs variable shows low, base and high scenarios. Drying includes the extra heating an airer needs.
- Guides: `/uk/guides/`, the January 2027 price cap guide and the Christmas dinner cost guide, linked from the homepage and nav.
- Still to do: Phase 2/3 calculators, the drying-indoors guide, accessibility and speed audits, Search Console, keyword checks. April 2027 rates due by 23 Feb 2027.

## What changed for legal risk (v0.4)

- Every price label is dated ("Oct–Dec 2026", "Jan–Mar 2027") instead of "Now", so nothing becomes false when the cap changes
- Finder wording now says it's a rough guide based on our estimates, not data; answers can be kept off the device (opt-out)
- Ofgem Open Government Licence attribution in the footer; third-party figures marked as not implying endorsement
- Footer and terms say results are estimates, not financial or professional advice

## v0.9: home size estimates
- My home asks for type of home, bedrooms and people (all optional). `homeEstimate()` in engine.js places the home between Ofgem's 2026 low, medium and high typical consumption values (gas 6,000/9,500/14,000; electricity 1,600/2,500/3,800; Economy 7 1,900/3,400/6,100).
- Order on every calculator: the person's own bill figure, then the estimate from their home, then the typical home.
- People also set showers, washes and dishwasher loads a week. Gas use sets heat-pump use, monthly gas on home running costs and the heat-loss guess on gas vs electric heating.
- Check the TDCVs whenever Ofgem reviews them (last: decision May 2026, in force 1 July 2026).

## v0.10: search and AI answers
- Launch switch in one place (`INDEXING` in `src/lib/layout.mjs`), generated robots.txt, X-Robots-Tag header removed from netlify.toml.
- Structured data graph on every page, per-page dates that only change when content does, real sitemap lastmod.
- Share preview images for every page, Open Graph and X (Twitter) tags.
- FAQs on all 24 calculators (14 new). Fixed the pay-rise FAQ, which wrongly said a rise always leaves you better off: Child Benefit from £60,000 and childcare support at £100,000 can make it worse.
- Region-by-region table of January's rise on the bill page, in plain HTML.
- IndexNow build plugin for Bing (see "IndexNow" below).

## v0.11: brand v1.0 applied
- Built from the "How Much Actually?" design system (How Much Actually? Brand Guidelines v1.0 and Logo Assets v1.0, Dec 2026). Name is "How Much Actually?" with no comma, always with the question mark.
- Logos in `assets/img/brand/` are the supplied SVGs, byte-for-byte (checked against the design system's sha256). Dark versions match the supplied dark files too. PNGs and favicons are rendered from those SVGs by `tools/brand-icons.py`. Never redraw or recolour them.
- Colour tokens at the top of `assets/css/site.css` follow the design system: navy #10243C, action red #C9252D for buttons and links, signal red #E53535 for large emphasis only, orange #F59A23 for decoration only, paper #F6F2EA, slate #475569. Old token names are mapped onto the brand so existing components follow it.
- Inter (variable, with the optical-size axis for the Display cut) is self-hosted in `assets/fonts/` under the SIL Open Font Licence. No Google Fonts call, so the content security policy is unchanged.
- The cost result is a navy panel. Tokens are re-scoped inside `.result-card`, so new result components need no extra rules.
- Decorative icons removed (the brand defines no icon set yet). Only functional ones remain: search and menu.
- New page: How we make money (`uk/how-we-make-money/`), linked from the footer as the guidelines require.
- Open questions carried over from the guidelines: status colours (we still use green for "cheaper", always with a word), and iconography.
- Owner decisions (6 Dec 2026), also recorded in the design system: red is the only status colour (good news is navy, always in words); calculators keep single figures, not ranges; logo and tagline used the same way everywhere (header logo alone, footer stacked logo plus tagline, homepage headline is the tagline, share images and PDFs carry both).

## v0.12: brand v2.0 logo
- v2.0 (editorial serif wordmark, PNG pack, 6 Dec 2026) changes the logo, favicons and share images only. Font, colours, layouts and calculators stay as they were, as v2.0 requires.
- `assets/img/brand/` now holds the supplied v2.0 PNGs, byte-for-byte (sha256 checked against the design system). The v1.0 SVGs and the script that rendered them are gone. `favicon.ico` packs the supplied 32 and 48px PNGs without changing them.
- Header: horizontal light logo, 240px (220px on small screens, the v2.0 minimum). Footer (navy): stacked dark logo plus the tagline as live text. PDF header (navy): horizontal dark. Share images: horizontal light on paper. Alt text is "How Much Actually?" everywhere.
- Header nav: the desktop menu now needs about 940px to fit on one line with the full logo, so the menu button shows below 940px and the search box from 1180px. Before this, the nav wrapped onto two lines between 761 and 1100px.
- On the navy result panel, links are now white (v2.0 keeps on-dark red for the logo).
- Open: the horizontal PNG's "Actually?" sits lower than "How Much"; a vector redraw should fix it. The 512px icon is upscaled and soft.
- Follow-up (same day): the stacked logo (v2.0's primary) replaces the horizontal in the header, PDF and share images until the vector redraw fixes the horizontal's baseline. Header logo 140px; menu button below 840px, search box from 1080px. Structured-data logo is the sharp 192px tile. Red status on the navy result panel stays on-dark red, an owner-approved exception recorded in the design system.

## v0.14: three new calculators (December 2026)

- **Cost of moving house** (`uk/money/cost-of-moving-house/`): Stamp Duty (England and NI), LBTT (Scotland) and LTT (Wales), with first-time buyer relief, additional-home surcharges (5% / 8% / Welsh higher rates) and the 2% non-resident surcharge. Rates in `PROPERTY_TAX` in engine.js, checked 6 December 2026. **Update these if a Budget changes them** (the rates table on the page is built from the same figures). Other costs are user-editable examples, not averages.
- **Mortgage and overpayments** (`uk/money/mortgage-overpayment-calculator/`): repayment or interest-only, monthly overpayments and a lump sum. Warns when first-year overpayments exceed 10% of the balance.
- **Lease, PCP or buy** (`uk/car/lease-pcp-or-buy/`): compares the user's own quotes over the same period. PCP uses the cheaper of handing back or keeping. Buying counts lost value, loan interest and savings interest given up.
- No referral or affiliate links on the mortgage or car finance pages: FCA financial promotion and credit broking rules apply.
- Engine tests: 41 (15 new, hand-checked against official worked examples).

## v0.15: fixes from the owner's review (8 December 2026)

- Total box in the result panel was white on white (home running costs, device charging). Fixed in CSS.
- Wider number boxes in appliance rows; rows people add get a full-width, editable name (home running costs, devices, Christmas lights).
- Heat pump, cooking and other gas/electric pages now use the own prices saved in My home. Solar picks its sunshine zone from the region.
- Heater types no longer show kW in the name (the power box does that). Economy 7 asks about the cheap night hours. Appliance list grouped and extended to 26 items.
- Washing page renamed to "What does it cost to wash clothes and dishes, and is the dishwasher cheaper?" (URL unchanged). Shower page now compares a bath (80 litres, Consumer Council for Water).
- Heated airer payback; cooking rows can be removed (×), brought back and added; air fryer page has an optional gas oven.
- Calendar reminders open a chooser: Google, Outlook, Microsoft 365, or a downloaded .ics for Apple and others.
- **Logged for later:** choose your water company (on the washing and shower pages, saved in My home). Needs 2026/27 metered prices for around 20 companies, refreshed every April.

## v0.17: pump prices in one place, owned or lease car (9 December 2026)

- Car cost per mile: optional car allowance (£ a month) and top rate of tax; net allowance = allowance × (1 − tax − NI at the top rate), bands built from `TAX` in engine.js (2026/27), shown against the yearly cost.
- Car cost per mile has "My own car / A lease car". Lease sets car tax, servicing, repairs and finance interest to £0 (switching back restores the previous figures) and swaps lost value for lease payments: (upfront + monthly × (months − 1)) spread per year.

- `TARIFFS.fuel` and `TARIFFS.mpg` in tariffs.js hold the starting pump prices (petrol 165p, diesel 185p) and fuel economy (petrol 35mpg, diesel 45mpg), set by the owner on 9 Dec 2026. Both car pages read it and have a Petrol / Diesel choice; a price the person has typed is never overwritten.

## v0.16: water companies, new boiler, car cost per mile (9 December 2026)

- **Water company prices** (`TARIFFS.water` in tariffs.js): metered £/m³ for water and sewerage, 2026/27, for 11 water-and-sewerage and 12 water-only company areas. Two questions ("Water supplied by", "Sewerage by") on the shower and washing pages and in My home. Source: TariffTracker's compilation of each company's 2026/27 charges scheme, spot-checked against company pages. **Update every April.** Sewerage is charged on 100% of water used (most companies use 90 to 95%), so figures lean slightly high.
- **Is a new boiler worth it?** (`uk/home-energy/is-a-new-boiler-worth-it/`): saving from old (by A to G rating) to new efficiency, payback on fitted price plus avoided repairs; "broken anyway" points to the heat pump page.
- **What does my car cost a mile?** (`uk/car/car-cost-per-mile/`): fuel or charging, insurance, VED (£200 standard, £440 supplement, 2026/27), servicing, repairs, finance interest, lost value. Compares with HMRC's 55p approved mileage rate (2026/27).

## v0.18: savings and pension growth calculator, compound interest guide (9 December 2026)

- **What could my savings or pension grow to?** (`uk/money/savings-and-pension-growth-calculator/`): monthly compound growth after charges, pension basic-rate relief at source (£80 → £100) and higher-rate relief claimed back, employer payments, today's-money view at 2% (Bank of England target), and "start 10 years later" comparison. Engine: `savingsGrowth`. Growth rate is a labelled example, not a forecast. No product or provider recommendations (FCA financial promotion rules).
- **Guide: Compound interest: why starting early matters so much** (`uk/guides/compound-interest-start-early/`): all figures computed at build time from the same engine. Auto-enrolment figures for 2026/27 (8% total, 3% employer, £6,240 to £50,270): update each April.
- **Guide: The £100,000 tax trap, and how to get out of it** (`uk/guides/100k-tax-trap/`): take-home table, salary sacrifice example and Scotland figure all computed from `takeHome` at build time. Facts to recheck each Budget: thresholds frozen to 5 April 2031; £100,000 childcare limit; salary sacrifice NI cap of £2,000 from April 2029; annual allowance £60,000; minimum pension age 57 from April 2028.
- Images from the owner's Drive folder (9 Dec 2026): `photo-compound-*` (compound interest guide), `photo-planning-*` (£100,000 guide), `photo-savings-jar-*` and `thumb-savings-jar` (savings growth calculator). Cropped to 16:9 for guides and 408×304 for the calculator thumbnail. Add to the image licence checklist.
- **Guide: Is it cheaper to leave the heating on all day?** (`uk/guides/is-it-cheaper-to-leave-heating-on-all-day/`) and **Guide: Higher-rate taxpayer? You may be owed pension tax relief** (`uk/guides/claim-higher-rate-pension-tax-relief/`). Both in the site search (`GUIDE_INDEX`). Pension guide dates to update each year: Self Assessment deadline (31 January) and the oldest year still claimable (2022/23 until 5 April 2027).
- **Calculator to guide links:** `CALC_GUIDES` in `src/data/calculators.mjs` maps each calculator id to guide paths. `calcPage()` shows them as an "Our guide on this" box above the explainer text. When a guide is added or replaced (for example the April price cap guide), update the map.
- **Everyday units (v0.19):** home running costs asks for time in mins a day, hrs a day or hrs a week (picker on each row), converted to hours a month (30.4 days, or 52/12 weeks). Six main appliances show; the rest sit under "More appliances". Old share links in hours a month are converted to hours a day on load. The phone result bar hides while the answer is still an instruction ("Enter...").
- **Economy 7 starting prices:** `TARIFFS.e7` in tariffs.js holds EDF Standard (Variable) Economy 7 day, night and standing charge by region (Direct Debit) for the current and next cap periods, from EDF's published price PDFs. UPDATE EVERY QUARTER with the price cap. Check: the 14-area average at 3,400 kWh, 42% night, should reproduce Ofgem's Economy 7 cap level (£1,046 for Oct-Dec 2026).
- **v0.20 new calculators:** low standing charge tariff (uk/home-energy/low-standing-charge-tariff/, follows cap rates by area and period; example low tariff is cost-neutral at typical use), State Pension tax 2027/28 (uk/money/state-pension-tax-calculator/, `PENSION_TAX` in engine.js, Pension Tax Allowance with £1 per £3 taper, checked against gov.uk worked examples; UPDATE for 2028/29 each April and when Scottish 2027/28 rates are set), mortgage rate rise (uk/money/mortgage-rate-rise-calculator/; Nationwide SMR 6.74% is cited in the hint, check it when Bank Rate changes).

## v0.26 (GA4 direct, 23 December 2026)
- Switched from the GTM container to gtag.js with GA4 measurement ID G-GLKBMS967K (one Google tag per page). Config sends page_location without the # part, allow_google_signals false, allow_ad_personalization_signals false. Opt-out now sets window['ga-disable-G-GLKBMS967K']. Events unchanged: calculator_start, calculation_complete, outbound_link.

## v0.25 (analytics, 23 December 2026)
- Google tag (GTM-PKFW7VCR) straight after <head> on every page, then assets/js/analytics.js, which runs before GTM loads.
- analytics.js: advertising storage always denied; page_location sent without the # part (share links carry typed figures); events via window.hmaTrack.
- Events: calculator_start and calculation_complete (calculator_id only, once per page view; complete = valid result 2s after the last change), outbound_link (link_domain, link_url without query or #, social yes/no). Page views and traffic sources, social referrals included, come from GA4 itself.
- Never sent: calculator inputs, results, search terms, anything typed.
- Opt-out on the privacy page (hma-analytics-off in local storage) blocks every Google tag via gtm.blocklist. Relies on the UK analytics exemption (Data (Use and Access) Act 2025): statistics only, explained, easy to refuse. Keep Google Signals and ads personalisation off in GA4.
- CSP widened for googletagmanager.com and google-analytics.com only. Privacy page rewritten (Analytics section, local storage table, who we share with), updated 23 December 2026.
- Search Console verification is DNS (domain property), unaffected. No titles, descriptions, canonicals or structured data changed.

## v0.24 (SEO audit, 21 December 2026)
Based on Search Console 21 Nov - 20 Dec: 3,523 impressions, 2 clicks, average position 47. Full audit and plan in the "HowMuchActually SEO audit" Claude doc.
- Titles and descriptions: now set in one place, src/data/seo.mjs, which overrides the page's own. 48 pages changed. To undo any page, delete its entry. Prices in descriptions are worked out from tariffs.js, so they update with the rates file. Home page title left as set on 16 December.
- Headline figures in the static HTML (src/data/figures.mjs): answers and FAQs on gas vs electric heating, electric heater, device charging and the energy bill calculator now state the actual pence and pounds, so Google can read them without running JavaScript.
- New FAQs matching real searches: gas vs electric (2), electric heater per hour and per month, iPhone and iPad charging, January bill rise, Stamp Duty when moving home, PCP worth it and PCP vs buying, savings tax when retired.
- H1s: moving house now mentions Stamp Duty (people search "stamp duty moving home"); pension relief guide H1 matches "how to claim".
- Home page topic cards lead with the calculators people search for (energy bill, gas vs electric, electric heater; savings tax, moving house, pay rise; lease/PCP, EV, cost per mile).
- Car hub: removed "coming soon" text for lease/PCP and cost per mile, which both exist.
- Heading order fixed on gas vs electric, washing machine and EV pages; empty table header on EV page labelled.
- Tested: 14 pages x phone and desktop, axe clean, calculators respond to input, 67 engine tests pass.

## v0.23 (SEO brief)
- Home page title "Free UK Cost Calculators: Energy, Money, Cars & Everyday Bills" and a description covering money, tax, mortgages, cars and subscriptions, not just energy.
- Internal links: every calculator now lists the other calculators in its topic ("More calculators like this") plus a link to its hub. More guide links where they fit (January cap guide on the appliance calculators, compound interest on savings and overpayments, new job on pay rise, Christmas dinner on cooking, fixed mortgage on moving house).
- Structured data: hubs, All calculators and the guides index are CollectionPage with an ItemList; the Organization has a contact email. All JSON-LD parses on every page.
- Sitemap: guides register themselves (GUIDE_PAGES in guides.mjs), and the build fails if any calculator or guide in the search index isn't built, so nothing new is missed.
- Speed: guide photos serve the 720px version on phones with fetchpriority=high; fonts cached a year, images and share images a week (netlify.toml). Lighthouse mobile (local, uncompressed): 94-95 performance, 100 SEO.
- Accessibility: footer headings are now h2 and guide cards h2, fixing heading-order skips site-wide.

## v0.22
- Energy bill increase calculator: editable unit rates and standing charges for "now" and "from January", pre-filled from the cap for the chosen region and payment method. People can swap in a fixed deal or a quote; boxes they've typed in keep their value when the region changes, and "Go back to price cap prices" clears them. A saved fixed deal on My home fills both sets. Result labels switch to "your current/new prices" when edited, and the verdict handles a cheaper quote. Sense checks for pounds-not-pence and swapped figures.
- Fixed a heading-level skip in the bill result card.

## v0.21: gym membership and new job calculators, two guides, guide photo refresh (14 December 2026)

- **Is my gym membership worth it?** (`uk/money/is-my-gym-membership-worth-it/`, cluster `subscriptions`): cost per visit, break-even visits a month, pay-as-you-go comparison, minimum-term lock-in. Engine: `membershipValue`. Starting prices are labelled examples (£30 a month, £8 a visit), not a real gym. Photo `photo-gym-*` and `thumb-gym` from the owner's Drive (`gym-calculator-hero.png`, 14 Dec 2026).
- **Is the new job worth it?** (`uk/money/is-a-new-job-worth-it/`, cluster `pay`): take-home after tax, NI, pension and student loan (same `takeHome` as the pay rise calculator), minus commuting (miles x pence per mile, plus tickets and parking), employer pension shown separately, pay per hour including travel. Engine: `jobCosts`, `jobCompare`, `WORK_WEEKS` (46.4 = 52 less 5.6 weeks' statutory holiday). Default pence per mile is fuel only, from `TARIFFS.fuel.petrol` and `TARIFFS.mpg.petrol`. UPDATE with the tax year each April (it follows `TAX`).
- **Guides:** `uk/guides/gym-membership-cost-per-visit/` (subscription rules due from 1 January 2027, subject to Parliament; recheck once the regulations are made, and how renewals of older contracts are treated) and `uk/guides/is-a-new-job-worth-it/`. Both in `GUIDE_INDEX` and `CALC_GUIDES`.
- **Guide photos:** repeats removed. State Pension guide now `photo-pension-couple-*` (was the same image as the £100,000 guide), January price cap guide `photo-household-budget-*` (was a kitchen close to the Christmas dinner guide), pension relief guide `photo-family-savings-*` (was the savings calculator's jar). New job uses `photo-budget-planning-*` and `thumb-new-job`. All from the owner's Drive folder "How Much Actually?" (Lifestyle_Household_Budget, Lifestyle_Family_Savings, Lifestyle_Budget_Planning, pension-planning-couple-02). Add to the image licence checklist.

## v0.22: January 2027 update

- **Moving in together: how should we split the bills?** (`uk/money/moving-in-together-bill-split/`): splits rent and bills by take-home pay, 50/50 or a chosen share. Take-home pay comes from `takeHome` (5% pension by default) and can be typed over. Engine: `splitBills`. Starting bills are in `BILLS` in `src/pages/calculators10.mjs`: rent from ONS (one-bedroom, UK), Council Tax from MHCLG (average per home, England), energy from `TARIFFS.next`; the rest are examples. UPDATE EACH APRIL.
- `BUILD_DATE=YYYY-MM-DD node build.mjs` stamps changed pages with a set date, for updates prepared ahead of time.
- **Bill alerts sign-up** (`signup()` in `src/lib/layout.mjs`, Netlify form `bill-alerts`): on the home page, the January guide and straight after the result on every home energy calculator (not the two Christmas ones) plus the bill pages in `ALERTS`. One per page. Needs form detection switched on in Netlify, then a redeploy, or sign-ups fail. `SIGNUP = false` removes every box. Each sign-up stores the email, page and wording version (`CONSENT`). Nothing is sent automatically: every email needs an unsubscribe link and a sender address.

## v0.23: side income checker

- **Do I need to tell HMRC about my side income?** (`uk/money/side-income-tax-checker/`, cluster `pay`): yes or no, tax owed and dates to act by, for 2025/26, 2026/27 and 2027/28. Engine: `sideIncome`, figures in `SIDE_INCOME` (limit, register and pay dates, Scottish bands by year). Dates change to "Now" by themselves once a deadline passes. Rental income is left out on purpose.
- **To recheck:** the £3,000 limit once the Finance Bill 2026-27 is law (remove "still has to be passed by Parliament" from the calculator, its script and the guide). Each April, add a new year to `SIDE_INCOME` and the year list, and drop the oldest once its January deadline has passed.
- **Guide:** `uk/guides/side-income-tax/`.

## v0.24: Junior ISA

- **What could a Junior ISA be worth at 18?** (`uk/money/junior-isa-calculator/`, cluster `saving`): cash and investments side by side, today's money, and what to pay in to reach a target. Engine: `juniorIsa`, figures in `JUNIOR_ISA`.
- **UPDATE EACH APRIL:** the yearly limit and tax year (frozen at £9,000 until April 2031, according to Which?). Check the cash rate then too: it's NS&I's Junior ISA, 3.9% in December 2026.
- **Guide:** `uk/guides/junior-isa-explained/`. HMRC's average payment comes out each September.
- No provider links that pay us, and no recommending cash or investments: it's information, not advice (FCA).

## IndexNow

`netlify-plugins/indexnow/` runs after every successful production deploy and tells Bing and the other IndexNow search engines (not Google, which doesn't take part) which public pages are new, materially changed or removed. It reads the sitemap, skips noindex pages and pages whose canonical points elsewhere, and never re-sends unchanged pages. Failed sends retry on the next deploy. The result shows in the Netlify deploy log as "IndexNow: ...". Tests: `node --test netlify-plugins/indexnow/selftest.cjs`. The key file is `a01a01d4ed00701d62cd6ccc28184264.txt` at the site root; don't delete it.

## 6 April 2027 switch (company car page and mileage guide)

Both pages already hold the 2027/28 figures and move to them by themselves at midnight on 6 April 2027. Nothing needs pushing.

- `COMPANY_CARS` and `MILEAGE_YEARS` in `assets/js/engine.js` hold one entry per tax year. `companyCarRules(date)` and `mileageYears(date)` pick the right ones, and years close to claims by themselves.
- `dated(now, next)` in `src/lib/layout.mjs` writes both wordings into the page. `site.js` shows the right one.
- The electric car salary sacrifice guide (`uk/guides/electric-car-salary-sacrifice/`) works the same way. It also uses `LIVING_WAGE` in engine.js (**add the new rate each April**) and `electricNext`, which holds the electric percentages up to 2030/31.
- **Yearly tidy-up:** remove the old wording, add the next year, and update the "2026/27" page title and the worked example on the company car page.
- **Four times a year:** `TARIFFS.companyMileage` follows HMRC's advisory fuel rates, which change on 1 March, June, September and December. The monthly price check looks at them.
- **Device charging and gym pages (1 January 2027):** iPad and MacBook battery sizes (`IPADS`, `LAPTOPS` in calculators2.mjs) are from Apple's spec pages; add new models when they launch. The gym guide (`gym-membership-cost-per-visit`) now answers "how much does a gym membership cost" and the calculator keeps "is it worth it", so the two don't compete. Gym chain prices: `CHAINS` and `DAYPASS` in guides.mjs, `GYM_PRICES` in calculators8.mjs, from Which? and MoneySavingExpert. **Check every January.**
- **Solar calculator, roof questions (1 January 2027):** asks roof direction, shade and number of panels. `SOLAR.south`, `SOLAR.facing` and `SOLAR.shade` in engine.js come from SAP 10.2 (Appendix U and Table M1), and `solarYield()` turns them into kWh per kWp. The region menu's values (950, 850, 800, 750) are now only names, kept so older shared links work. A yield typed in from a quote is used as it is. No referrals, quotes or contact form on this page, by the owner's choice. Samsung tablets (`TABS`) were added to device charging on the same day.
- **Heat pump calculator, home questions (1 January 2027):** asks fuel (gas, oil, LPG, electric), nation, type of home, bedrooms, age and insulation, or takes the person's own yearly use. `HEAT_PUMP.homes` in engine.js comes from the DESNZ NEED "multiple attributes" table (2026 edition, next due June 2027). Age and insulation change how much heat is needed, not efficiency, because the 2026 government research found no link. **Check:** oil and LPG prices (`oilPpl`, `lpgPpl`) each quarter; the £9,000 grant, which the code drops to £7,500 after 31 March 2027 (the page's table and FAQ text need editing then too); the median price each quarter. No referrals, quotes or contact form, by the owner's choice.
- **Top of every calculator page** (`splitAnswer()` and `afterResult()` in `src/lib/layout.mjs`): the answer box shows the bold line plus whole sentences up to about 48 words, and the rest moves below the calculator. Set `answerMax` on a page if a warning needs to stay at the top. "Worth checking next" uses the first three ids in `related`.
- **Guides page** (`guidesIndex` in `src/pages/guides.mjs`, `assets/js/guides.js`): groups and one-line descriptions are in `GUIDE_GROUPS`, and "Worth reading now" is in `GUIDES_NOW`, both in `src/data/calculators.mjs`. A new guide needs an entry in `GUIDE_INDEX` and one group, plus a 176px square picture in `assets/img/guides/`. The search box uses each guide's `keys`. From April 2027, `GUIDES_NOW` needs fresh picks.
