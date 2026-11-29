# Validation

## Pipeline re-run from the official download (2026-11-29)

We downloaded the Global Findex 2025 microdata from the World Bank Microdata Library on 2026-11-29: study WLD_2024_FINDEX_v02_M, catalogue ID 7860, doi:10.48529/bk9n-8r43. It is a direct download after accepting the Library's terms; we kept the file out of the repository, as those terms require.

| File | SHA-256 |
|---|---|
| `WLD_2024_FINDEX_v02_M_CSV.zip` (8,599,960 bytes) | `4c5720053c72189431c0ca255bea3cf4ec0beed214360ca32102ad61f58a4f8c` |
| `findex_microdata_2025_labelled_update112425.csv` (144,090 adults) | `59f22173a99edf1206504e50cb9329147eae5e944bd6b75c16df5c1b2034472a` |

We re-ran `analysis.py`, `build_data.py`, `imf.py` and `train_final.py` with the pinned library versions (scikit-learn 1.9.1, pandas 3.0.5). Results:
- `outputs/country_scorecard.csv`: **byte-identical** to the earlier run.
- `outputs/dashboard_data.json`: every country figure, barrier, fairness row, gradient-boosting AUC and IMF value is **identical**. Only the logistic-regression baseline differs, from the fifth decimal place onward (account AUC 0.74797 against 0.74794): solver noise that doesn't change any displayed value. The committed outputs are now those from the 2026-11-29 run.
- `models/*.joblib`: retrained models give **identical predictions** for all 40,115 adults (maximum difference 0.0).

### Enterprise Surveys (2026-11-29)

`src/fetch_wbes.py` downloads the indicators from the public API behind the enterprisesurveys.org Custom Query page (`extdataportal.worldbank.org/api/esapi`): all 181 economies, the Finance and Infrastructure topics, every survey year (471 surveys, 45 indicators). It writes them in the custom-query Excel layout. Requests are logged in `data/wbes_download_log.csv`. Running `firms.py` on that file gives `outputs/africa_business_scorecard.csv` **byte-identical** to the committed one (Tanzania 2023: energy measures 57.2%, SE 3.4, n=595; bank credit 16.7%, SE 2.5, n=582).

## Published report cross-check

We also checked the committed results (`outputs/dashboard_data.json` and `outputs/country_scorecard.csv`) against the World Bank's own published figures in *The Global Findex Database 2025* (Klapper, Singer, Starita and Norris, 2025; doi:10.1596/978-1-4648-2204-9; CC BY 3.0 IGO). `npm test` runs these checks (`tests/report.test.js`).

## Country figures (Table B.1, all 40 countries)

| Measure | Result |
|---|---|
| Adults with an account | **40 of 40** countries match the published whole-number figure (within ±0.5 points) |
| Owns a mobile phone | **40 of 40** match |
| Borrowed | Ours is never higher than the report's. **This is expected:** the report's "borrowed formally" includes credit cards (Box 3.2.1), and ours deliberately excludes them. The gap is largest where cards are common: Mauritius 9% vs 19%, South Africa 9% vs 13%, Libya 7% vs 12%. Tanzania matches at 9% |

## Regional figures (Sub-Saharan Africa)

| Measure | Report | Our data | Note |
|---|---|---|---|
| Adults with an account | 58% (42% without, p. 118 of the report text) | 58.2% | 35 Sub-Saharan countries in our 40, weighted by adult population |
| Reasons for no mobile money account, among adults without an account: not enough money / agent too far / too expensive | 59% / 28% / 23% | 66% / 31% / 26% | Our shares are among adults **who were asked**, a smaller group, so they run about 1.1 times higher. The ranking of reasons is the same. The page always states the basis and sample size |

## What this shows

- The account and phone figures shown on the page agree with the World Bank's published numbers.
- The borrowing difference is a definition choice that we state on the page and in the README, not an error.
- It does **not** check the models, the fairness table or the barrier shares country by country: the report doesn't publish those in a comparable form. Those still rest on our pipeline run (`run_all.sh`).
