# Final report: PHANTOM Green Bridge build (28 November 2026)

## What works (tested)
- **Single page** `index.html` (about 80 KB): plain HTML, CSS and JS with inline SVG. No framework, CDN, network call, login, storage or analytics. Dashboard layout (dark sidebar on desktop, bottom tab bar on phones), a hero card with headline figures, KPI tiles, and charts with hover or tap tooltips: a 40-country ranking, gap dumbbells, barrier bars, IMF bullets against the median, an energy and credit scatter, and fairness bars. Orange and white, with light and dark mode; motion is turned off for users who ask for reduced motion. The two chart colours (orange and indigo) passed a colour-blind and contrast check in both modes.
- **Four steps plus Trust**, behind keyboard-accessible tabs (arrow keys, Home and End). A global country picker defaults to Tanzania.
- **Step 1 Include:** accounts, borrowing, phone without account, sample size and margins of error; gender and income gaps; barriers with basis and n, marked "Proposal to test"; IMF access points ("Not available" for missing values, never zero); the Nigeria agent note; the phone-survey warning (Algeria, Libya, Mauritius).
- **Step 2 Use:** the pilot calculator. Defaults give 500 sign-ups, 250 active, $11,500 and $46. The limit starts empty ("Enter a limit to assess"). Results are "Worth testing", "Revise" or "Cannot assess".
- **Step 3 Upgrade:** the country screen comes first, with the "formal firms only" label. The affordability checker uses the shared `src/js/affordability.js`, with result words, an icon, a one-sentence reason, a comparison bar, and the pre-pilot checklist (which never changes the result). The old energy-lending calculator has been removed.
- **Step 4 Verify:** the impact calculator. No default emission factor; emissions only appear when a factor and its source are entered. Negative savings are shown as they are. Results are labelled "Calculated from entered values; not verified". There is a marked "made-up example" button.
- **Explore:**
  - Ranking of the 40 countries by any of 14 metrics, with search and sort. Countries without data stay listed, marked "No data" (not zero).
  - A scatter of any two metrics, with a Pearson correlation described in words (countries, not people; association, not cause).
  - A comparison of up to 4 countries against the median.
  - Clicking a country makes it active everywhere.
- **Trust:** model results, the fairness table, the never-approve warning, a built / assumed / untested list, sources with dates, limits, and AI disclosure.
- **Tests:** `npm test` runs 42 `node --test` tests: every brief case, plus negative, empty and non-numeric input, both other calculators, the data regression checks, and checks that the page uses the current JS with no old names and no network code, and the correlation helper. All pass.
- **Browser checks (Playwright, Chromium):**
  - All 40 countries × 6 tabs at 360 px, 390 px and 1280 px, in light and dark mode: 0 console errors, 0 network requests, no page-level sideways scrolling, and no NaN, undefined or null shown.
  - `tests/ui/check_ui.js` drives the acceptance cases through the real forms: escaping of user text, keyboard tabs, the IMF and phone notes, and every Explore control (ranking, search, sort, axes, click-to-activate, compare). All pass.

## Documentation
- `README.md` links to the full documentation set in `docs/` and `data/`: user guide, methodology, data dictionary, architecture (with a pipeline diagram), validation, testing, deployment, a data-folder guide with licences, a 16-question judge Q&A, the demo script and the submission text.

## Validation against published figures
- Account and phone ownership match the World Bank's published *Global Findex 2025* Table B.1 for all 40 countries. The Sub-Saharan account rate is 58.2%, against the published 58%. Borrowing differs only by the credit-card definition. See `docs/validation.md`; the checks run in `npm test`.

## What was not done or not tested
- **Findex pipeline re-run on 2026-11-29** from the official Microdata Library download. It reproduces all displayed figures, and the retrained models give identical predictions (`docs/validation.md`). Enterprise Surveys was re-downloaded through its public API (`src/fetch_wbes.py`); the firm screen it produces is byte-identical.
- **No screen-reader session** (VoiceOver or TalkBack) and no automated contrast audit. What is in place: labels on every input, `role=status` and `aria-live` on results, verdicts in words as well as colour, a visible focus ring, and the deeper orange `#c2410c` used for text and buttons (about 5:1 on white).
- **No real-device test.** The phone checks used browser emulation.
- **The 3-minute first-time-user target has not been tested with people.**
- **Option A** (a firm-level green-potential model) has not started. It needs the Enterprise Surveys microdata.

## Open risks and decisions for the team
1. **Licences.**
   - The IMF terms allow redistribution with attribution.
   - Before publishing, confirm the Findex 2025 microdata terms for derived country aggregates and the two `.joblib` models (they hold no records), and the Enterprise Surveys terms for the derived country CSVs.
2. **IMF data: done.** I re-downloaded it on 2026-11-29 from the official IMF API: 54 countries plus the structure file, all 55 requests HTTP 200, logged in `data/download_log.csv`. `data/scripts/build_tidy.py` rebuilds the tidy CSV byte-identical to the committed one. The coverage table and the IMF terms snapshot are added too, so `data/IMF_README.md` now matches the repository.
   **Findex and Enterprise Surveys: downloaded on 2026-11-29 and the pipeline re-run (see above).**
3. **Caution-study links.** The two studies cited in Step 3 have no links, because I would not guess URLs. Add them from the case study.
4. **Design change from the brief.** The brief asked for a "calm green identity". At Henry's later request, the page now uses orange and white in a modern dashboard layout. Green, amber and red appear only in result verdicts, always with words.
5. **Enterprise Surveys is not on the organisers' suggested list.** This is stated openly in the README and on the page.
6. **Deadline.** Submission closes when the portal locks. Leave time for GitHub Pages and the under-10 MB video.
