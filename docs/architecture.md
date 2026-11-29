# Architecture

PHANTOM Green Bridge has two halves:

1. **An offline Python pipeline** that turns public survey data into one country-level JSON file.
2. **A static page** (`index.html`) built from that JSON. It has no server, database, API, login, analytics or network calls; it runs entirely in the browser.

```mermaid
flowchart LR
  subgraph Sources["Official sources (downloaded, not all committed)"]
    F["Global Findex 2025 microdata<br/>World Bank Microdata Library<br/><i>not committed</i>"]
    W["Enterprise Surveys indicators<br/>extdataportal API<br/><i>not committed</i>"]
    I["IMF Financial Access Survey<br/>SDMX API<br/><i>committed: data/raw/</i>"]
  end

  F --> A["src/analysis.py<br/>rates, segments, models<br/>(GroupKFold by country)"]
  W -->|src/fetch_wbes.py| X["wbes_query.xlsx"] --> FI["src/firms.py<br/>firm energy and credit screen"]
  I -->|data/scripts/build_tidy.py| T["data/imf_fas_africa_tidy.csv"]

  A --> CS["outputs/country_scorecard.csv<br/>outputs/results.json"]
  A --> HP["outputs/heldout_predictions.csv<br/><i>not committed</i>"]
  CS --> FI --> BS["outputs/africa_business_scorecard.csv"]
  CS --> B["src/build_data.py<br/>barriers, margins of error, fairness"]
  HP --> B
  BS --> B
  B --> DJ["outputs/dashboard_data.json"]
  T --> IM["src/imf.py<br/>latest IMF values"] --> DJ
  F --> TF["src/train_final.py"] --> M["models/*.joblib"]

  DJ --> R["src/render.py"]
  JS["src/js/affordability.js<br/>src/js/calculators.js"] --> R
  TP["src/template.html"] --> R
  R --> P["index.html<br/>(GitHub Pages)"]

  JS --> NT["tests/*.test.js<br/>node --test"]
  DJ --> NT
  P --> UI["tests/ui/check_ui.js<br/>Playwright"]
```

## Pipeline (`run_all.sh`)

| Step | Script | Reads | Writes |
|---|---|---|---|
| 1 | `src/analysis.py` | Findex CSV | `country_scorecard.csv`, `results.json`, `heldout_predictions.csv` (ignored by git) |
| 2 | `src/firms.py` | Enterprise Surveys Excel, `country_scorecard.csv` | `africa_business_scorecard.csv`, `green_credit_gap.png` |
| 3 | `src/build_data.py` | Findex CSV, step 1 and 2 outputs | `dashboard_data.json` |
| 4 | `src/imf.py` | `data/imf_fas_africa_tidy.csv`, Findex CSV (for country codes) | adds IMF fields to `dashboard_data.json` |
| 5 | `src/render.py` | `src/template.html`, `dashboard_data.json`, `src/js/*.js` | `index.html` |
| 6 | `src/train_final.py` | Findex CSV | `models/account.joblib`, `models/formal_loan.joblib` |

Helpers outside `run_all.sh`:
- `src/fetch_wbes.py` downloads the Enterprise Surveys indicators and writes the Excel layout that `firms.py` expects.
- `data/scripts/build_tidy.py` rebuilds the IMF tidy table from the raw API responses.

## The page

**One copy of the logic.** The calculator logic lives in `src/js/affordability.js` and `src/js/calculators.js`. `render.py` inlines those files into the page at `__JS__` and the data at `__DATA__`. The same files are `require`d by the tests, so the page and the tests can't drift apart. `tests/build.test.js` fails if `index.html` is stale.

**Template structure** (`src/template.html`):

| Part | Contents |
|---|---|
| CSS | Design tokens on `:root`, with a dark-mode set under `prefers-color-scheme`. Orange `#e8590c` and indigo `#4f46e5` are the two chart colours (light mode), checked for colour-blind separation and contrast |
| Shell | A sidebar on desktop that becomes a bottom tab bar under 860 px; a sticky top bar with the step title and the country picker |
| Panels | Six `role="tabpanel"` sections: Include, Use, Upgrade, Verify, Explore, Trust |
| Type | Inter (variable, weights 100–900, Latin subset, SIL Open Font License 1.1), embedded by `render.py` as a data URI from `src/fonts/`, so the page still makes no network requests. Minimum text size is 12 px; numbers use tabular figures |
| Script | Render functions per panel (`renderCountry`, `renderBiz`, `drawScatter`, `renderExplore`, `drawExplore`, `renderCompare`, `calcPilot`, `calcUp`, `calcV`). The charts are hand-built HTML/CSS bars and inline SVG, with no chart library |

**State.** The only state is the active country, the form inputs, the compared countries and the Explore choices. Nothing is stored or sent anywhere.

**Accessibility:**
- ARIA tabs with arrow, Home and End keys
- labels on every input
- results announced through `aria-live`
- verdicts in words and icons, not colour alone
- a visible focus ring
- reduced motion respected
- a table view alongside the fairness chart

**Security:**
- all user-entered text goes through `escapeHtml` before it is shown
- no external scripts, styles or requests (`tests/build.test.js` checks this)

## Why this design

- **A static single file** deploys anywhere (GitHub Pages, email, USB) and works offline on a phone. It also can't leak data, because it never sends any.
- **Country-level output only:** the Findex and Enterprise Surveys licences don't allow redistributing respondent-level data, and a planning tool doesn't need it.
- **Grouped validation** matches the tool's real use: looking at a country.
