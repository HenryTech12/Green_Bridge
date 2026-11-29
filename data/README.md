# Data folder

What is in `data/`, where it came from, and what is deliberately **not** here.

## Contents

| Path | What | Source | Details |
|---|---|---|---|
| `raw/FAS_*.xml`, `raw/FAS_dataflow_structure.xml` | Unchanged IMF API responses for 54 African countries, plus the structure file | IMF Financial Access Survey, SDMX API, downloaded 2026-11-29 | `IMF_README.md` |
| `download_log.csv` | URL, HTTP status, size and time of every IMF request (55, all HTTP 200) | Our download | `IMF_README.md` |
| `scripts/build_tidy.py` | Rebuilds the tidy IMF table and the coverage table from `raw/` | Ours | `IMF_README.md` |
| `imf_fas_africa_tidy.csv` | IMF subset in long format (16,932 rows); the input to `src/imf.py` | Built from `raw/` | Byte-identical when rebuilt |
| `coverage_latest_year_by_country.csv` | Latest year reported, per country and IMF indicator | Built from `raw/` | |
| `docs/imf_copyright_and_terms_snapshot.html` | Snapshot of the IMF terms page on the download date | imf.org | |
| `report_findex2025_tableB1.csv` | Published Findex 2025 figures for our 40 countries, used to validate our results | *The Global Findex Database 2025* report, Table B.1 | `FINDEX_REPORT_README.md` |
| `wbes_download_log.csv` | Every Enterprise Surveys API request (URL, POST body, status, size, time) | Our download with `src/fetch_wbes.py` | `../docs/validation.md` |

## Not in this repository, by design

| Data | Why it's absent | How to get it |
|---|---|---|
| **Global Findex 2025 microdata** (WLD_2024_FINDEX_v02_M, 144,090 respondents) | The Microdata Library terms forbid redistribution; the data are for statistical use and aggregate reporting only | microdata.worldbank.org → study WLD_2024_FINDEX_v02_M (catalogue 7860) → *Get Microdata* → accept the terms → *Data in CSV Format*. Save it under `data/findex_raw/` (ignored by git) |
| **Enterprise Surveys indicator export** (`wbes_query.xlsx`) | Regenerated on demand; only the derived country table is committed | `python3 src/fetch_wbes.py wbes_query.xlsx`, or the Custom Query page at enterprisesurveys.org |
| **`outputs/heldout_predictions.csv`** | One predicted score per respondent: individual-level output | Recreated by `src/analysis.py` |

`.gitignore` blocks `data/findex*`, `*.xlsx`, `*.zip` and `outputs/heldout_predictions.csv`. Check `git status` before every commit.

## Licences and attribution

| Source | Terms | How we comply |
|---|---|---|
| World Bank Global Findex 2025 **microdata** | Microdata Library terms: no redistribution, statistical use, aggregate reporting only, no attempt to identify respondents, cite the source | Only country-level aggregates and fitted models are published. Citation: World Bank, Global Findex Database 2025, doi:10.48529/bk9n-8r43 |
| World Bank *The Global Findex Database 2025* **report** | CC BY 3.0 IGO | Attribution and adaptation notice in `FINDEX_REPORT_README.md` |
| IMF Financial Access Survey | IMF Copyright and Usage, "Special Terms for Statistical Data": reuse with attribution; state any material transformation | Citation and transformation statement in `IMF_README.md`; terms snapshot in `docs/` |
| World Bank Enterprise Surveys indicators | Public indicators on enterprisesurveys.org; cite the World Bank Enterprise Surveys | Checked on 29 Nov 2026 (see below). Only a derived country table of aggregate indicators is committed, with the source cited in the README and on the page. The downloaded export (`wbes_query.xlsx`) is not committed |

### Enterprise Surveys terms (checked 29 November 2026)

- **Citation required:** "Source: World Bank Enterprise Surveys, www.enterprisesurveys.org", with the dataset version and date where possible ([Citing the data](https://www.enterprisesurveys.org/en/citing-the-data)).
- **Downloaded files must not be passed on:** "Authors are not permitted to transfer data sets downloaded from this site to third parties (including journals) … Instead, they should refer them to the Data Portal." So we do **not** commit the downloaded export. `src/fetch_wbes.py` lets anyone download it themselves.
- **Firm-level data stays confidential,** but aggregates are allowed: the [Data Access Protocol](https://www.enterprisesurveys.org/en/data-access-protocol) forbids publishing "any firm-specific information except aggregate data that does not identify specific firms (as a rule, statistics with fewer than five (5) firms may not be reported)". Our committed table holds country-level aggregates only. We use no microdata.
- **Our reading:** publishing country-level aggregate indicators, with the citation and without the downloaded file, fits these terms. This is our interpretation, not legal advice. If in doubt, ask enterprisesurveys@worldbank.org.

## Kaggle

The organisers' list also linked Kaggle's general "Finance" dataset tag, as one of several suggested starting points. We didn't use it: the official World Bank and IMF sources above cover the question directly, are licensed for this use, and reproduce exactly. A Kaggle dataset would be considered only if it filled a specific gap and its origin and licence were clear.
