# Validation against the published Global Findex 2025 report

We can't re-run the Findex pipeline in this environment: the microdata needs a World Bank login, and World Bank hosts are blocked here. Instead, we checked the committed results (`outputs/dashboard_data.json` and `outputs/country_scorecard.csv`) against the World Bank's own published figures in *The Global Findex Database 2025* (Klapper, Singer, Starita and Norris, 2025; doi:10.1596/978-1-4648-2204-9; CC BY 3.0 IGO). `npm test` runs these checks (`tests/report.test.js`).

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
