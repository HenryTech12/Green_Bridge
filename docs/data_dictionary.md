# Data dictionary

Every file in `outputs/` and `data/` that the page or the tests read, with each field defined. All values are country-level or aggregate: no respondent-level data is in this repository.

Percentages are 0–100 unless stated. "Weighted" means survey-weighted within a country, or population-weighted across countries (see `docs/methodology.md`, section 2).

---

## `outputs/dashboard_data.json`

The single data file the page uses. `src/render.py` inlines it into `index.html`. Built by `build_data.py`, with `imf.py` adding the IMF fields.

### `overall`: 40-country totals (population-weighted)

| Field | Type | Meaning |
|---|---|---|
| `n` | integer | Adults surveyed (40,115) |
| `adults_m` | number | Adults represented, millions (about 804) |
| `account` | % | Adults with an account |
| `formal_loan` | % | Adults who borrowed from a bank or mobile money (credit cards excluded) |
| `saved` | % | Adults who saved in the past year (any method) |
| `anydigpayment` | % | Adults who made or received a digital payment |
| `phone` | % | Adults who own a mobile phone |
| `phone_no_acc_m` | number | Adults with a phone but no account, millions (about 219) |

### `countries[]`: one object per country (40)

| Field | Type | Meaning |
|---|---|---|
| `name` | string | Economy name as in Findex (e.g. `"Congo, Dem. Rep."`) |
| `n` | integer | Adults surveyed in the country |
| `account`, `account_moe` | % | Weighted share with an account, and its ± 95% margin of error |
| `loan`, `loan_moe` | % | Weighted share who borrowed (bank or mobile money), and its margin of error |
| `women`, `men` | % or null | Account ownership by gender |
| `poor`, `rich` | % or null | Account ownership in the poorest and richest income fifths |
| `phone_no_acc_m` | number | Adults with a phone but no account, millions |
| `phone_no_acc_pct` | % | The same as a share of adults |
| `phone_survey` | boolean | `true` where a shorter phone interview was used (Algeria, Libya, Mauritius) |
| `basis` | object or null | Which barrier question is used: `{type: "mobile money" or "bank account", n: adults asked}`; null if there are too few responses |
| `barriers[]` | array | `{name, pct}`, sorted by `pct` descending; shares among adults without an account who were asked. Empty when `basis` is null |
| `auc_account`, `auc_loan` | number or null | Held-out AUC of the account and borrowing models within this country |
| `imf` | object | `agents`, `atms`, `branches`, `sme`: each `{v, year}` (latest value since 2021) or `null` when not available |
| `imf_note` | string, optional | Explanation when a value is withheld (Nigeria's agents) |

Barrier names: `Not enough money`, `Lacks documents`, `Agent too far`, `Too expensive`, `Safety worries` (mobile money); `Bank too far`, `Fees too expensive`, `Lack of trust` (bank question).

### `business[]`: Enterprise Surveys, one object per African economy with both measures (45)

| Field | Type | Meaning |
|---|---|---|
| `name` | string | Economy name |
| `year` | integer | Survey year (latest since 2018) |
| `energy_measures_pct`, `_se`, `_n` | %, SE, count | Formal firms adopting energy management measures in the last 3 years; standard error; firms answering |
| `bank_loan_pct`, `_se`, `_n` | %, SE, count | Formal firms with a bank loan or line of credit |
| `finance_obstacle_pct` | % | Firms naming access to finance as a major or very severe constraint |

### `fairness[]`: 8 rows (2 targets × 4 groups)

| Field | Meaning |
|---|---|
| `target` | `account` or `formal_loan` |
| `group` | `Women`, `Men`, `Poorest fifth`, `Richest fifth` |
| `actual` | Weighted share of the group who have an account or borrowed |
| `predicted` | Weighted mean predicted probability |
| `selected` | Share of the group in the top-scored set (top 50% for accounts, top 10% for borrowing) |
| `missed_positives` | Share of actual holders or borrowers in the group who were not selected |
| `auc` | AUC within the group |

### `models`

`models.account` and `models.formal_loan` each hold:
- `logistic` and `boosting`, each with: `pooled_auc`, `median_within_country_auc`, `min_within_country_auc`, `avg_precision`, `base_rate` (0–1), `top_decile_rate` (0–1)
- `importance`: the permutation-importance AUC drop for each feature

### `imf_labels`

The display label for each key in `countries[].imf`.

---

## `outputs/results.json`

Full output of `analysis.py`:
- `n`, `countries`, `adults_m`
- `overall` rates
- `groups`: account and borrowing rates and `n` for each value of `female`, `inc_q`, `educ`, `urbanicity`, `emp_in`, `phone`, `internet_use`
- `segments`: millions and % of adults with no account, with a phone but no account, and with an account and savings but no formal loan
- `models`: as above

## `outputs/country_scorecard.csv`

One row per country (40), from `analysis.py`.

| Column | Meaning |
|---|---|
| `economy` | Country name |
| `n` | Adults surveyed |
| `account_pct` | % with an account |
| `formal_loan_pct` | % who borrowed (bank or mobile money) |
| `saved_pct` | % who saved (any method) |
| `phone_pct` | % who own a mobile phone |
| `phone_no_account_pct` | % with a phone but no account |
| `phone_no_account_m` | Adults with a phone but no account, millions |

## `outputs/africa_business_scorecard.csv`

One row per African economy with an Enterprise Survey since 2018, from `firms.py`. For each indicator below there is a value column, `_se` (standard error) and `_n` (firms answering):

| Indicator column | Enterprise Surveys indicator |
|---|---|
| `bank_loan_pct` | Percent of firms with a bank loan/line of credit |
| `finance_obstacle_pct` | Percent of firms identifying access to finance as a major or very severe constraint |
| `energy_measures_pct` | Percent of firms adopting energy management measures to reduce emissions over the last 3 years |
| `co2_monitoring_pct` | Percent of firms monitoring their own CO₂ emissions over the last 3 years |
| `weather_damage_pct` | Percent of firms experiencing damage to physical assets due to extreme weather |
| `electricity_obstacle_pct` | Percent of firms identifying electricity as a major or very severe constraint |

Plus `economy` and `year`, and the Findex columns `account_pct`, `formal_loan_pct` and `phone_no_account_m` (blank for economies not in Findex).

## `outputs/green_credit_gap.png`

Static scatter of energy action against bank credit (`firms.py`). It's for slides; the page draws its own interactive version.

## `models/account.joblib`, `models/formal_loan.joblib`

Each is a dictionary: `{"model": HistGradientBoostingClassifier, "features": [...8 names...], "sklearn": "1.9.1"}`. They contain fitted trees only, no respondent records. Load them with the same scikit-learn version.

---

## `data/imf_fas_africa_tidy.csv`

IMF Financial Access Survey subset in long format, 16,932 rows. The columns are documented in `data/IMF_README.md`: `country_code, country, year, indicator_code, indicator, sector, counterparty_sector, transformation_code, unit, scale, value, source_file`.

## `data/coverage_latest_year_by_country.csv`

The latest year with a reported IMF value, per country and indicator: `country_code, country, indicator_code, indicator, latest_year`.

## `data/report_findex2025_tableB1.csv`

Published Findex 2025 report figures (Table B.1) for our 40 countries, used by `tests/report.test.js`:
- `economy`
- `report_name`
- `has_account_pct`
- `made_digital_payment_pct`
- `saved_formally_pct`
- `borrowed_formally_pct`
- `owns_mobile_phone_pct`

All are whole percentages as printed. See `data/FINDEX_REPORT_README.md`.

## `data/download_log.csv`, `data/wbes_download_log.csv`

Request logs for the IMF and Enterprise Surveys downloads: `url`, method (Enterprise Surveys only), `http_status`, `bytes`, `requested_utc`, and the file name (IMF) or POST body (Enterprise Surveys).
