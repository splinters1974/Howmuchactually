# HowMuchActually.com: UK mockup (v0.2)

Static, clickable mockup of the UK site from the 4 Dec 2026 brief. Plain HTML, CSS and JS so it can be reviewed and deployed today. The production build moves to Astro (see "Next steps"); the calculation engine and tariff data are written to carry straight over.

## What's here

| Path | What it is |
|---|---|
| `build.mjs`, `src/` | **Edit here.** Node build (no dependencies) that generates every page in `uk/` from shared layout, page definitions and `src/data/calculators.mjs`. Run `npm run build` after any change |
| `uk/index.html` | Homepage: hero and search, January 2027 bill-change calculator, popular tools, flagship "What does my home cost to run?", comparisons, categories, guides, trust strip |
| `uk/home-energy/` | Hub plus all 10 launch calculators: home running costs, bill increase (homepage), appliance, electric heater, gas vs electric heating, blanket vs heating, airer vs tumble dryer, dehumidifier, air fryer vs oven, fixed vs variable |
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
