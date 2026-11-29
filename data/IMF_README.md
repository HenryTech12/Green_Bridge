# IMF Financial Access Survey (FAS): African countries

Branches, ATMs, mobile money agents and accounts, and SME loans for the 54 African countries, taken directly from the IMF's official data portal.

## Source
- **Dataset:** IMF Financial Access Survey (FAS), dataflow `IMF.STA:FAS`, version 9.0.0
- **Portal page:** https://data.imf.org/en/datasets/IMF.STA:FAS
- **API used (public, no login or key):** IMF SDMX 2.1 REST API
  - Structure: `https://api.imf.org/external/sdmx/2.1/dataflow/IMF.STA/FAS/9.0.0?references=all`
  - Data, one request per country: `https://api.imf.org/external/sdmx/2.1/data/IMF.STA,FAS,9.0.0/{ISO3}......`
  - The exact URL, HTTP status and time of every request are in `download_log.csv`.
- **Downloaded:** first on 2026-11-28 (01:54–01:56 UTC), when the tidy CSV was built. The raw files in this repository come from a fresh download on 2026-11-29 (01:50–01:51 UTC), with all 55 requests returning HTTP 200.
- **Reproduction check:** running `scripts/build_tidy.py` on the 2026-11-29 files gives a tidy CSV that is **byte-identical** to the one built on 2026-11-28 (16,932 rows), and the coverage counts below match.

## Licence and citation
These are the IMF Copyright and Usage terms, "Special Terms for Statistical Data" (https://www.imf.org/en/About/copyright-and-terms). A snapshot taken on the download date is in `docs/`.
- You may download, copy, create derivative works from, publish and distribute the data, with attribution to the IMF.
- You must not alter the data in a way that affects its accuracy. Any material transformation must be stated.
- For commercial reuse, ask for permission at copyright@imf.org.

**Suggested citation:** *Source: International Monetary Fund, Financial Access Survey (FAS), https://data.imf.org/en/datasets/IMF.STA:FAS (accessed 28 November 2026).*

**Transformation statement:** the tidy CSV is a subset (selected indicators only), reshaped from SDMX XML into long format. Codes are translated to English labels. Values are copied as published, with no rescaling, rounding or imputation.

## Files
| Path | What it is |
|---|---|
| `raw/FAS_{ISO3}.xml` | Unchanged API response, one per country (all FAS indicators, SDMX 2.1 structure-specific XML) |
| `raw/FAS_dataflow_structure.xml` | Unchanged structure file (data structure definition and codelists) used to decode the codes |
| `imf_fas_africa_tidy.csv` | Tidy long table, 16,932 rows: one row per country × indicator × sector × counterparty sector × unit × year |
| `coverage_latest_year_by_country.csv` | Latest year with a reported value, per country and indicator |
| `download_log.csv` | Request log |
| `scripts/build_tidy.py` | Script that builds the tidy CSV and the coverage table from `raw/` (from the repository root: `python3 data/scripts/build_tidy.py data`) |
| `docs/imf_copyright_and_terms_snapshot.html` | Snapshot of the IMF terms page |

### Tidy CSV columns
`country_code, country, year, indicator_code, indicator, sector, counterparty_sector, transformation_code, unit, scale, value, source_file`

- **unit:** the FAS "type of transformation". `Number` is a raw count. Other units are ratios: per 100,000 adults, per 1,000 km², per 1,000 adults, % of GDP, and "percent of non-financial corporation loan accounts with commercial banks" (`PONFC`, SME series only).
- **Monetary values:** SME outstanding loans in domestic currency (`XDC`) have `scale` = 6, meaning **millions of national currency**. `value` is kept exactly as published, so apply the scale yourself.
- **sector:** the type of institution. Examples are commercial banks, credit unions, deposit-taking or non-deposit-taking microfinance institutions, and other depository corporations. A national total is *not* always provided, so don't add sectors together without checking the definitions.
- **Rows can overlap.** For example, branches are reported both per institution type and per unit. Filter on `sector` and `transformation_code` before comparing countries.

## Indicators included
| Code | Indicator | Filter |
|---|---|---|
| FA22 | Branches excluding headquarters | all sectors |
| FA23 | Branches | all sectors (only "per 100,000 adults" is published) |
| FA18 | Automated teller machines (ATMs) | all |
| FA57 | Registered mobile money agent outlets | all |
| FA5 | Active mobile money agent outlets | all |
| FA38 | Non-branch retail agent outlets | all |
| FA67 | Registered mobile money accounts | all |
| FA63 | Active mobile money accounts | all |
| OUTL | Outstanding loans | counterparty sector = SMEs only |
| LOANACC | Loan accounts | counterparty sector = SMEs only |
| FA21 | Borrowers | counterparty sector = SMEs only |

## Coverage
- **Countries:** data for 52 of 54 African countries. Years 2004–2025, annual. 2025 is the latest year for most countries.
- Counts below are of countries with at least one reported value for each indicator, and how many of those report 2025.

| Indicator | Countries with data | Of which have 2025 | Countries with no value |
|---|---|---|---|
| Branches excl. HQ (FA22) | 52 | 42 | ERI, SOM |
| ATMs (FA18) | 52 | 42 | ERI, SOM |
| Branches, per 100k adults only (FA23) | 26 | 13 | 28 countries (see coverage file) |
| Registered mobile money agent outlets (FA57) | 42 | 28 | DZA, BDI, CPV, COD, DJI, GNQ, ERI, LBR, MAR, STP, SLE, SOM |
| Active mobile money agent outlets (FA5) | 39 | 27 | DZA, BDI, CPV, COD, DJI, EGY, GNQ, ERI, ETH, MAR, MOZ, STP, SOM, TZA, TUN |
| Non-branch retail agent outlets (FA38) | 26 | 21 | 28 countries (see coverage file) |
| Registered mobile money accounts (FA67) | 46 | 34 | DZA, BDI, CPV, DJI, GNQ, ERI, STP, SOM |
| Active mobile money accounts (FA63) | 42 | 31 | DZA, BDI, DJI, GNQ, ERI, ETH, KEN, MAR, MOZ, STP, SOM, TUN |
| SME outstanding loans (OUTL) | 28 | 19 | 26 countries, incl. EGY, GHA, ZAF, TZA, UGA |
| SME loan accounts (LOANACC) | 31 | 17 | 23 countries, incl. EGY, GHA, NGA, ZAF |
| SME borrowers (FA21) | 30 | 19 | 24 countries, incl. EGY, GHA, KEN, NGA, ZAF |

## Missing data (not filled)
- **Eritrea (ERI) and Somalia (SOM):** the API returned HTTP 200 with zero series. FAS has no published data for them.
- **6,220 observations** within the selected series have a `STATUS` flag but no `OBS_VALUE`, so they are **left out** of the tidy CSV. Most are flagged `NA`. Others say `N/D`/`ND`, or carry internal notes such as "temp removed …" or "Removed – Scale?". Some of those notes contain a number. That number is **not** an official published value, so it was not used. All flags remain in the raw files.
- Some series are listed in the structure but have no values for a country (for example, Kenya's active mobile money accounts). These are treated as missing.
- Gaps inside time series were left as they are. No interpolation or carrying values forward.
- FAS reports SME data using each country's own SME definition, so cross-country comparisons need care.
