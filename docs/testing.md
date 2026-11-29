# Testing

## Run

    npm test                      # 48 unit, data and build tests (Node 18+; no installs needed)
    node tests/ui/check_ui.js     # browser check (needs Playwright + Chromium)

## What is covered

| File | Tests | What it checks |
|---|---|---|
| `tests/affordability.test.js` | 13 | Every affordability case in the brief: margin 10 / stressed −20 → *Revise*; cut 0% → *Eligible*; saving 45 → *Do not finance*; stressed +5 and exactly 0 → *Eligible*; a 3% monthly rate gives a repayment of about 45.21. Also zero months, deposit above price, fractional months, cut above 100%, negative/NaN/∞ inputs, empty and non-numeric text, a negative saving |
| `tests/calculators.test.js` | 13 | Pilot defaults (500 / 250 / $11,500 / $46), *Worth testing*, *Revise* and *Cannot assess*, and invalid inputs; impact energy saved, negative savings, emissions only with a factor **and** a source, on-time share; HTML escaping; the Pearson correlation and its wording |
| `tests/scenario.test.js` | 6 | Illustrative scenario: constants match the cited sources; 500 shops give 182,500 / 365,000 / 730,000 kWh; money only with a price; every debt-trap reading; break-even counts as covered; invalid inputs |
| `tests/data.test.js` | 8 | Regression figures: 40 countries, 40,115 adults, about 804 m represented, 54.9% / 10.2%, about 219 m with a phone but no account, AUC 0.75 / 0.68, Tanzania firms 57.2% / 16.7%, Tanzania documents barrier 50% of n=288, missing IMF values null and never 0 |
| `tests/report.test.js` | 5 | Cross-check with the published Findex 2025 report: account and phone ownership match for all 40 countries; our borrowing is never above the report's (credit-card definition); Tanzania 60% / 9% |
| `tests/build.test.js` | 3 | `index.html` carries the current `src/js` code (including `scenario.js`); the new name throughout, no old name, no old energy-lending calculator; no external scripts, styles, fetch, storage or cookies |
| `tests/ui/check_ui.js` | 1 script | Drives the real page in Chromium: keyboard tab navigation; every Step 2 and 3 case typed into the forms; checklist never changes the result; Step 4 example, escaping of `<img onerror>` input, negative savings; "Not available" and the Nigeria note; the phone-survey note; every Explore control (metric, search, sort, axes, click-to-activate, compare add/remove); no console errors or network requests |

**Rule for the data tests:** if one fails, stop and investigate. Never edit numbers to make a test pass.

## Manual checks done for the release

A headless-browser sweep loaded **all 40 countries × 6 tabs** at 360 px, 390 px and 1280 px, in light and dark mode. It found:
- no console errors
- no network requests
- no page-level horizontal scrolling
- no `NaN`, `undefined`, `null` or `Infinity` shown

Phone and desktop screenshots are in `docs/screenshots/`.

## Not yet tested

- A screen-reader session (VoiceOver or TalkBack)
- An automated contrast audit across every state
- Real devices (the checks used emulation)
- A timed test with first-time users against the under-3-minutes goal
