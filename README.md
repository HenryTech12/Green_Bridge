# PHANTOM Green Bridge

**Get included. Use finance well. Save energy. Grow.**

10Alytics Global Hackathon 2026 · Finance track · SDG 12 (responsible consumption and production)

**Team PHANTOM:** Fakorode Odunayo Henry (software engineer) · Oluwadamilare Isaiah (project manager)

**Live page: https://henrytech12.github.io/Green_Bridge/** (a single self-contained file, `index.html`; works offline on a phone)

![Desktop dashboard: Step 1, Include](docs/screenshots/desktop-include.png)

| Phone: Step 1, Include | Phone: Step 3, Upgrade | Desktop: Trust |
|---|---|---|
| ![Include step on a phone](docs/screenshots/phone-include.png) | ![Upgrade step on a phone](docs/screenshots/phone-upgrade.png) | ![Trust and method on desktop](docs/screenshots/desktop-trust.png) |

## Documentation

| Document | What it covers |
|---|---|
| [User guide](docs/user_guide.md) | How a product manager uses each tab, and how to read every result |
| [Methodology](docs/methodology.md) | Population, weights, definitions, barrier rules, models, fairness, IMF and firm screens, calculator formulas |
| [Data dictionary](docs/data_dictionary.md) | Every field in `outputs/` and `data/` |
| [Architecture](docs/architecture.md) | Pipeline diagram, scripts, how the page is built, design choices |
| [Validation](docs/validation.md) | Re-run from fresh official downloads; cross-check with the published Findex 2025 report |
| [Testing](docs/testing.md) | What the 48 tests and the browser check cover |
| [Deployment](docs/deployment.md) | GitHub Pages step by step, local use, updating, troubleshooting |
| [Data folder](data/README.md) | What's in `data/`, what is deliberately absent, licences |
| [IMF data](data/IMF_README.md) · [Findex report table](data/FINDEX_REPORT_README.md) | Source details for each dataset |
| [User test script](docs/user_test_script.md) · [Pitch deck outline](docs/pitch_deck_outline.md) | Running a 15-minute user test; the 12-slide deck plan |
| [Judge Q&A](docs/judge_qa.md) · [Demo script](docs/demo_script.md) · [Submission text](docs/submission.md) · [Final report](docs/final_report.md) | Pitch and submission materials |

## Problem

> How can financial technology providers expand access to financial services and support business growth while encouraging responsible consumption, resource-efficient production and environmentally sustainable investment? (Organisers' Finance track problem statement)

**Green equipment can trap small businesses in debt. Green Bridge only finances upgrades that pay for themselves.**

The route in is inclusion. In the 40 African countries we analysed, about **219 million adults have a mobile phone but no financial account**. A fintech that wants to reach them has to decide where to act and which barrier to test. Green finance carries its own risk. A business that buys efficient equipment on credit can end up worse off when the repayment costs more each month than the energy it saves.

Green Bridge is a decision-support tool for a **fintech or lender product manager**, often working on a phone. In four steps it shows:

1. **Include:** who is excluded in a country, the gaps by gender and income, and which reported barrier to test.
2. **Use:** whether an account pilot is worth testing, measured as cost per account still active after 90 days rather than per sign-up.
3. **Upgrade:** whether a piece of efficient equipment is affordable, using the **Half-Savings Test**: we stress-test savings at half their expected value before any loan, and an upgrade passes only if the repayment and maintenance are still covered. An illustrative pilot scenario shows the possible impact before any pilot runs.
4. **Verify:** how to calculate energy, emissions and repayment results from real pilot measurements.

An **Explore** tab supports open-ended analysis across all 40 countries:
- rank countries by any of 14 metrics, with search and sort
- plot any two metrics against each other, with a plain-words correlation
- compare up to four countries side by side against the 40-country median

Clicking a country there makes it the active country in every step.

A **Trust** tab shows the model results, a fairness table, sources, limits and AI disclosure.

![Explore: ranking, relationship explorer and comparison](docs/screenshots/desktop-explore.png)

## SDG link

| Goal | How Green Bridge contributes | Pilot measure |
|---|---|---|
| SDG 12, target 12.2 (primary): efficient use of natural resources | Screens finance for efficient equipment, so it goes ahead only when savings carry the cost | Energy or fuel per unit of output, against a comparison group |
| SDG 8, target 8.10 (supporting): access to financial services | Finds excluded adults and the barriers to test | Accounts still active after 90 days, by gender and income |

## What is built, assumed and untested

| Status | Items |
|---|---|
| **Built and tested** | Country analysis of Global Findex 2025; two models evaluated on countries they were not trained on; barrier view; IMF access points; Enterprise Surveys energy and credit screen; the account pilot, affordability (Half-Savings Test) and impact calculators; the illustrative pilot scenario; the Explore tab (ranking, relationship explorer, comparison); validation against fresh official downloads and the published Findex report; 48 automated tests plus browser checks |
| **Assumed** | Pilot placeholder values; the 50% savings stress cut (a cautious team assumption, not a research finding); the proposed actions for each barrier; the illustrative scenario (published efficiency limits, not measured coolers) |
| **Untested** | No interviews, user tests, partners or pilots have taken place. No savings or environmental impact have been measured |

## Data

| Source | Used for | In this repository? |
|---|---|---|
| World Bank, Global Findex 2025 microdata, WLD_2024_FINDEX_v02_M, https://doi.org/10.48529/bk9n-8r43 (downloaded 28 Nov 2026 and again 29 Nov 2026; the re-run reproduces every displayed figure, see `docs/validation.md`). On the organisers' suggested list | Individual analysis and models | **No.** Only country-level aggregates and the trained models are committed. Download the microdata from the World Bank Microdata Library under its terms |
| IMF Financial Access Survey, https://data.imf.org/en/datasets/IMF.STA:FAS (accessed 28 Nov 2026). On the organisers' suggested list | Access points, SME lending | Yes: raw API responses (`data/raw/`), request log, build script and the tidy subset. Rebuilt from a 2026-11-29 download, byte-identical to the analysis input; see `data/IMF_README.md` |
| World Bank, *The Global Findex Database 2025* report, Table B.1 (doi:10.1596/978-1-4648-2204-9, CC BY 3.0 IGO) | Cross-check of published country figures | Yes: the 40 rows we use, `data/report_findex2025_tableB1.csv` |
| World Bank Enterprise Surveys indicators, https://www.enterprisesurveys.org (custom query 28 Nov 2026; re-downloaded 29 Nov 2026 with `src/fetch_wbes.py`, byte-identical result). **Not on the organisers' suggested list** | Firm energy action and bank credit (country level) | Derived country table only |

The raw Findex and Enterprise Surveys files and `outputs/heldout_predictions.csv` (individual-level predictions) are excluded by `.gitignore` and must never be committed. Licences and download steps are in [`data/README.md`](data/README.md). Kaggle's "Finance" tag, also on the organisers' list, was not used: the official sources cover the question directly.

## Method

In brief below; full detail in [`docs/methodology.md`](docs/methodology.md).

- **Population:** 40 African countries in Findex 2025, 40,115 adults surveyed in 2024. Regional totals weight each country by its adult population, about 804 million adults in total.
- **Targets:** account ownership; and borrowing from a bank, similar institution or mobile money account in the past year (credit cards excluded).
- **Features:** gender, age, education, income group, workforce status, urban or rural, phone ownership, internet use.
- **Models:** gradient boosting (HistGradientBoosting) with a logistic regression baseline. Validation uses five folds grouped by country, so each country is scored by a model that never saw it. The saved models are retrained on all 40 countries.
- **Barriers:** shares are among adults without an account who were asked. Mobile money codes `fin14a`–`fin14e` were checked against the Findex 2025 report's Sub-Saharan figures.
- **Uncertainty:** approximate 95% margins of error from survey weights, shown as ± values.
- **Firm screen:** for each country, the latest Enterprise Survey since 2018. Countries are flagged when energy action is above the median and bank credit below it, after allowing for sampling error.
- **Affordability rule** (`src/js/affordability.js`):
  - Repayment R = (P − D)·r / (1 − (1 + r)^−n), or (P − D) / n when r = 0.
  - Saving S = current monthly energy cost − expected new cost.
  - Margin = S − R − M; stressed margin = S·(1 − cut) − R − M.
  - Result: **Do not finance** if the margin is below zero. **Revise or test further** if the margin is zero or more but the stressed margin is below zero. **Eligible for pilot review** if the stressed margin is zero or more. This is never a credit decision.

## Validation

On 29 Nov 2026 we re-downloaded all three datasets from their official sources and re-ran the pipeline. It reproduces every figure on the page, the firm screen is byte-identical, and the retrained models give identical predictions. We also checked the results against the World Bank's published *Global Findex Database 2025* report (doi:10.1596/978-1-4648-2204-9). Account ownership and mobile phone ownership match the published figures for **all 40 countries**. The Sub-Saharan account rate is 58.2%, against the report's 58%. Our borrowing figure excludes credit cards, so it is never higher than the report's "borrowed formally". `npm test` runs these checks. See [`docs/validation.md`](docs/validation.md).

## Key results

| Measure | Value |
|---|---|
| Adults with an account / borrowed (bank or mobile money) | 54.9% / 10.2% |
| Women vs men with an account | 48.8% vs 61.4% |
| Poorest vs richest fifth with an account | 39.8% vs 68.8% |
| Adults with a phone but no account | about 219 million |
| Held-out-country AUC: account / borrowing | 0.75 / 0.68 (logistic: 0.75 / 0.68) |
| Tanzania: "lacks documents" as a mobile money barrier | 50.0% of 288 adults without an account who were asked; 19 points above the median of 32 comparable countries |
| Tanzania formal firms: energy measures / bank credit (2023) | 57.2% / 16.7% (45-country medians 23.1% / 21.9%) |

## Illustrative impact (an estimate before any pilot, not a measured result)

500 small shops each replace an old drinks cooler. The old one is at the UN Environment U4E guidelines' low-efficiency limit (6.7 kWh a day for a 1 m² display) and the new one at the high-efficiency limit (2.7 kWh a day). That is **1,460 kWh a year per shop** if the full saving appears.

| Case | Share of the saving realised | Why this share | kWh saved per year, 500 shops |
|---|---|---|---|
| Low | 25% | Refrigerator replacement in Mexico saved about a quarter of what was predicted | **182,500** |
| Base | 50% | The Half-Savings Test assumption | **365,000** |
| High | 100% | The full engineering estimate | **730,000** |

**The debt-trap check:** with a local electricity price and the monthly repayment, the page shows whether each case covers the cost. For example, at US$0.20 per kWh the base case saves about US$12 a month per shop. A loan costing US$20 a month only works if the full saving appears, so it fails the Half-Savings Test: that is the debt trap the test prevents. The price and repayment are example inputs, not sourced figures.

Sources: UNEP United for Efficiency (2021), *Energy-Efficient and Climate-Friendly Commercial Refrigeration Equipment: Supporting Information*, Table 22, https://united4efficiency.org/wp-content/uploads/2021/11/U4E_CommercialRefrig_Supporting-Info_20211109.pdf; Davis, Fuchs and Gertler (2014), "Cash for Coolers: Evaluating a Large-Scale Appliance Replacement Program in Mexico", *American Economic Journal: Economic Policy* 6(4): 207–38, doi:10.1257/pol.6.4.207. The guideline limits are maximum allowed use per efficiency tier, not measurements of coolers in African shops. No emissions are shown because no emission factor is assumed.

**Fairness:** at the top-10% cut, the borrowing model misses 99% of actual borrowers in the poorest fifth, against 68% in the richest fifth. **Scores must never approve, reject or exclude anyone.**

## Setup

**View:** open `index.html` in any modern browser. It needs no server, build step, network or login.

**Run the tests** (Node 18 or later):

    npm test

This runs `node --test`: affordability cases, both other calculators, the correlation helper, input validation, regression checks on the committed data, and a check that the page carries the current calculator code.

Optional browser check (needs Playwright and Chromium):

    node tests/ui/check_ui.js

**Rebuild the page** after editing `src/template.html` or `src/js/*.js`:

    npm run build        # = python3 src/render.py src/template.html outputs/dashboard_data.json index.html

**Re-run the full analysis** (Python 3, `pip install -r requirements.txt`). Download the Findex CSV from the World Bank Microdata Library (study WLD_2024_FINDEX_v02_M: accept the terms, then download "Data in CSV Format"). Fetch the Enterprise Surveys indicators with `python3 src/fetch_wbes.py wbes_query.xlsx`, or export the same from the site's Custom Query page. Then:

    sh run_all.sh path/to/findex.csv path/to/wbes_query.xlsx

Set `PY=python3` if needed. The script writes `outputs/` and `index.html`, and retrains `models/`.

## Deploy

`index.html` is the whole site: no build step, server or external requests.

1. Merge the working branch into `main` and make the repository public.
2. Go to **Settings → Pages** and choose *Deploy from a branch*, **main**, **/ (root)**, then **Save**.
3. After about a minute the site is live at `https://henrytech12.github.io/Green_Bridge/`.

Local use, other hosts, updating and troubleshooting: [`docs/deployment.md`](docs/deployment.md).

## Structure

| Path | Contents |
|---|---|
| `index.html` | The built page (generated by `npm run build`; do not edit by hand) |
| `src/template.html` | Page layout, styles and interface code |
| `src/js/affordability.js` | Affordability rule and input parsing, shared by the page and the tests |
| `src/js/scenario.js` | Illustrative pilot scenario and debt-trap reading (Step 3), with its sources |
| `src/js/calculators.js` | Pilot (Step 2) and impact (Step 4) calculators, correlation helper for Explore, HTML escaping |
| `src/render.py` | Inlines the data, JS and font into the template |
| `src/fonts/` | Inter variable font (Latin) and its licence, `OFL-Inter.txt` (SIL Open Font License 1.1) |
| `src/analysis.py` | Findex rates, segments and the two models (grouped by country) |
| `src/firms.py` | Enterprise Surveys firm energy and credit screen |
| `src/build_data.py` | Barriers, margins of error, fairness; writes `dashboard_data.json` |
| `src/imf.py` | Adds the latest IMF access-point values |
| `src/train_final.py` | Retrains and saves the models |
| `src/fetch_wbes.py` | Downloads the Enterprise Surveys indicators from the public API |
| `run_all.sh` | Runs the whole pipeline |
| `outputs/` | Country-level results, dashboard data and chart |
| `models/` | Trained gradient boosting models (joblib) |
| `data/` | IMF raw responses, logs, build script and tidy table; Findex report table; see `data/README.md` |
| `tests/` | `node --test` suites; `tests/ui/check_ui.js` browser check |
| `docs/` | Documentation, pitch materials and screenshots |
| `package.json` | `npm test` and `npm run build` |
| `requirements.txt` | Pinned Python versions for the pipeline |

## Limits and responsible use

- **Do not use the scores to approve, reject or exclude anyone.** The models predict use of accounts and borrowing, not creditworthiness, and they miss poorer and female borrowers far more often.
- Relationships are associations, not causes.
- The firm screen is country-level and covers formal firms only. It does not show that energy-active firms are the ones lacking credit, and there is no firm-level model.
- Adults without accounts may not own energy-using businesses. The link between the Include and Upgrade steps is a hypothesis to test.
- Savings may fall well short of estimates. A 50% stress cut may still be optimistic.
- Account and lending actions need legal review, licensed partners and informed consent. Green Bridge does not open accounts, move money, check IDs or collect personal data.
- The page stores nothing that you enter and makes no network calls.

## Licence

The code in this repository is released under the [MIT Licence](LICENSE). The data keeps its own terms (see [`data/README.md`](data/README.md)), and the Inter font is under the SIL Open Font License 1.1.

## AI assistance

The analysis code, this page and the documentation were developed with AI assistance (Claude). Team PHANTOM reviewed the work and is responsible for explaining and defending it.
