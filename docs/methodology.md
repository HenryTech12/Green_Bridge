# Methodology

This document explains how every figure, model, rule and calculator in PHANTOM Green Bridge is produced. File and line references point to the code that implements each step.

- [1. Scope and population](#1-scope-and-population)
- [2. Weights and uncertainty](#2-weights-and-uncertainty)
- [3. Definitions](#3-definitions)
- [4. Country figures and gaps](#4-country-figures-and-gaps)
- [5. Barriers and proposed actions](#5-barriers-and-proposed-actions)
- [6. Models](#6-models)
- [7. Fairness checks](#7-fairness-checks)
- [8. IMF access points](#8-imf-access-points)
- [9. Firm energy and credit screen](#9-firm-energy-and-credit-screen)
- [10. Calculators](#10-calculators)
- [11. Explore tab statistics](#11-explore-tab-statistics)
- [12. What the method cannot show](#12-what-the-method-cannot-show)

---

## 1. Scope and population

| Item | Choice |
|---|---|
| Survey | World Bank Global Findex 2025 microdata (WLD_2024_FINDEX_v02_M), interviews in 2024, adults aged 15 and over |
| Countries | All economies with `regionwb` starting "Sub-Saharan", plus Algeria, Egypt, Libya, Morocco and Tunisia (Djibouti is in the filter but not in the 2025 data). **40 countries, 40,115 adults** |
| Represented population | About **804 million adults** (sum of population weights) |
| Code | `src/analysis.py`, lines 18–24 |

Three countries (Algeria, Libya, Mauritius) used a shorter phone interview. The page flags them, because phone-related figures may not compare well (`src/build_data.py`).

## 2. Weights and uncertainty

**Within a country,** figures use the survey weight `wgt` supplied by the World Bank.

**Across countries,** each country's weights are rescaled to its adult population, so a large country counts for more:

```
pw = wgt × pop_adult / Σ wgt (within the country)
```

Regional totals, such as 54.9% with an account, use `pw` (`src/analysis.py`, line 23).

**Margins of error** (the ± values) are approximate 95% intervals for a proportion, using Kish's effective sample size to allow for unequal weights (`src/build_data.py`, `moe()`):

```
n_eff = (Σ wgt)² / Σ wgt²
MOE   = 1.96 × √( p (1 − p) / n_eff )
```

This ignores the survey's clustering, so the true uncertainty is somewhat larger. Group figures (women, poorest fifth) use smaller samples and are less precise; the page says so.

## 3. Definitions

| Measure | Definition | Findex variables |
|---|---|---|
| Has an account | Account at a bank or similar financial institution, or a mobile money account | `account` |
| Borrowed (bank or mobile money) | Borrowed from a bank or similar financial institution, or through a mobile money account, in the past 12 months. **Credit cards are excluded.** | `fin22a == 1` or `fin22a_1 == 1` |
| Owns a mobile phone | Owns a mobile phone | `con1 == 1` |
| Phone but no account | Owns a phone and has no account | `con1 == 1` and `account == 0` |
| Women / men | | `female == 1` / `2` |
| Poorest / richest fifth | Within-country income quintile 1 / 5 | `inc_q` |

The World Bank's published "borrowed formally" also counts credit cards, so our borrowing figure is never higher (see `docs/validation.md`).

## 4. Country figures and gaps

For each country, `src/build_data.py` computes weighted shares of:
- account ownership
- borrowing
- account ownership among women, men, the poorest fifth and the richest fifth

It also computes the margins of error. The Include tab shows the gender gap (men − women) and the income gap (richest − poorest fifth), each as the difference of two weighted shares.

The **benchmark chart** ranks all 40 countries by account ownership and draws the 40-country population-weighted level (54.9%).

## 5. Barriers and proposed actions

**Question.** Adults without an account were asked why they have no mobile money account (`fin14a`–`fin14e`) or no bank account (`fin11a`–`fin11f`). Several answers were allowed.

**Basis rule** (`src/build_data.py`, lines 28–35): for each country, the mobile money question is used if at least 100 adults without an account answered it **and** they make up at least half of all adults without an account. Otherwise the bank question is used if it meets the same rule. Otherwise no barrier view is shown, and the page asks the user to interview people locally. In practice, 32 countries use the mobile money basis; Kenya, Mauritania and Mauritius have too few responses.

**Shares** are weighted percentages **among adults without an account who were asked**, not among all adults. The page shows the basis and sample size every time.

**"Most common"** is the barrier with the highest share.

**"Stands out locally"** compares each barrier (except "Not enough money", which is common everywhere) with the median across countries that use the same question. It is the barrier furthest above that median. For example, Tanzania's documents barrier is 50.0%, 19 points above the median of 32 countries.

**Proposed actions** are a fixed text per barrier, written by the team and labelled "Proposal to test" on the page. They are not survey findings.

**Check against the report.** The mobile money codes were checked against the Findex 2025 report's Sub-Saharan figures. Our shares run about 1.1 times higher because the denominator is adults who were asked; the ranking of barriers is the same.

## 6. Models

| Item | Choice |
|---|---|
| Targets | Account ownership; borrowing (definition above) |
| Features | Gender, age, education, income quintile, workforce status, urban/rural, phone ownership, internet use |
| Main model | `HistGradientBoostingClassifier(max_depth=3, learning_rate=0.05, max_iter=250, min_samples_leaf=100, random_state=0)` |
| Baseline | Logistic regression with one-hot encoded categories (age numeric) |
| Training weights | Survey weight `wgt` |
| Validation | **5-fold GroupKFold by country**: each country is scored by a model that never saw any of its respondents |
| Metrics | Pooled weighted AUC; median and minimum within-country AUC; average precision; the rate among the top-scored 10% |
| Feature importance | Permutation importance on held-out folds (AUC drop) |
| Saved models | Retrained on all 40 countries (`src/train_final.py`); `models/*.joblib` |

**Results.** Held-out AUC is 0.75 for account ownership and 0.68 for borrowing (0.5 is guessing, 1 is perfect). Logistic regression scores almost the same (0.75 and 0.68), so the gain from boosting is small. Phone ownership and internet use are the strongest predictors of having an account.

**Why grouped validation.** A product manager uses the tool to look at a country. Testing on unseen countries shows how well the model transfers, rather than how well it remembers respondents from countries it trained on.

**Intended use.** Research and planning only. The models predict **use** of accounts and borrowing, not creditworthiness, and they must never approve, reject or exclude anyone (see section 7).

## 7. Fairness checks

`src/build_data.py`, lines 47–56, uses the held-out predictions. For each target and group (women, men, poorest fifth, richest fifth):

| Column | Meaning |
|---|---|
| Actual | Weighted share who actually have an account or borrowed |
| Predicted | Weighted mean predicted probability (calibration check) |
| Selected | Share of the group that falls in the top-scored set: the top 50% for accounts, the **top 10% for borrowing** |
| Missed | Share of actual holders or borrowers in the group who are **not** selected |
| AUC | Within-group weighted AUC |

The key finding: at the top-10% cut, the borrowing model misses **99% of actual borrowers in the poorest fifth**, against 68% in the richest fifth, and 90% of women borrowers against 83% of men. Average predictions are well calibrated, but selection by score would exclude poorer and female borrowers. That is why scores are never used for decisions.

## 8. IMF access points

`src/imf.py` takes the latest value **since 2021** for four indicators from the IMF Financial Access Survey tidy table:

| Shown as | FAS code | Unit | Sector |
|---|---|---|---|
| Active mobile money agents per 100,000 adults | FA5 | per 100,000 adults | Not applicable |
| ATMs per 100,000 adults | FA18 | per 100,000 adults | Not applicable |
| Deposit-taker branches (excl. HQ) per 100,000 adults | FA22 | per 100,000 adults | Deposit-taking corporations except the central bank |
| SME loans at deposit-takers, % of GDP | OUTL (SME counterparty) | % of GDP | same |

Missing values are shown as **"Not available"**, never zero. Each value is compared with the median of the countries that report it. Nigeria's agent figure is withheld: the reported count jumps from about 129,000 (2020) to over 10 million (2021), and we could not confirm that the years are comparable.

How the tidy table is built from the raw IMF API responses is documented in `data/IMF_README.md`.

## 9. Firm energy and credit screen

`src/firms.py` reads Enterprise Surveys country indicators (custom query layout; `src/fetch_wbes.py` downloads them from the public API). For each African economy it keeps the **latest survey from 2018 onwards**. That leaves 45 economies with both measures.

| Measure | Enterprise Surveys indicator |
|---|---|
| Energy action | Percent of firms adopting energy management measures to reduce emissions over the last 3 years (`in26`) |
| Bank credit | Percent of firms with a bank loan/line of credit (`fin14`) |

The page compares the selected country with the 45-economy medians (23.1% energy action, 21.9% bank credit):
- **Candidate for an energy-finance study:** energy action minus 1.96 SE is above the median, **and** bank credit plus 1.96 SE is below the median. The pattern holds even allowing for sampling error.
- **Possible candidate, uncertain:** the point estimates show the pattern, but the intervals cross a median.
- **Not flagged:** otherwise.

This is a country-level screen of **formal firms only**. It suggests where to research demand. It does **not** show that the firms taking energy measures are the ones lacking credit.

## 10. Calculators

All calculator logic is in `src/js/`, inlined into the page and tested by `node --test`.

### Step 2: account pilot (`pilot()` in `calculators.js`)

```
sign-ups         = reached × sign-up %
active           = sign-ups × active-at-90-days %
cost             = reached × cost per person + sign-ups × cost per sign-up
cost per active  = cost ÷ active
```

| Result | Rule |
|---|---|
| Worth testing | Cost per active user is at or below the limit the user enters |
| Revise | Cost per active user is above the limit |
| Cannot assess | No users are active at 90 days |
| *(no result)* | No limit has been entered yet |

The default placeholders (5,000 reached, 10% sign-up, 50% active, $2 per person, $3 per sign-up) give 500 sign-ups, 250 active users, $11,500 in total and $46 per active user. They are labelled as placeholders.

### Step 3: affordability, the Half-Savings Test (`assess()` in `affordability.js`)

```
R (monthly repayment) = (P − D) × r / (1 − (1 + r)^−n)     or (P − D) / n when r = 0
S (monthly saving)    = current energy cost − expected new cost
margin                = S − R − M
stressed margin       = S × (1 − cut) − R − M
```

P is the price, D the deposit, r the monthly interest rate, n the term in months, M the added monthly maintenance, and cut the savings stress cut (default 50%, a team assumption).

| Result | Rule |
|---|---|
| Do not finance | margin < 0 |
| Revise or test further | margin ≥ 0 but stressed margin < 0 |
| Eligible for pilot review | stressed margin ≥ 0 |

Comparisons use a tolerance of 10⁻⁹, so a stressed margin of exactly zero counts as eligible.

**Invalid input** shows a message and no result:
- empty, non-numeric or negative values
- a term that isn't a whole number of at least 1 month
- a deposit above the price
- a cut above 100%

**Why a 50% cut.** Real savings often fall far short of predictions. In a Mexican household appliance programme, refrigerator replacement saved about a quarter of what was predicted (Davis, Fuchs and Gertler (2014), "Cash for Coolers: Evaluating a Large-Scale Appliance Replacement Program in Mexico", *American Economic Journal: Economic Policy* 6(4): 207–38, doi:10.1257/pol.6.4.207). In an off-grid refrigerator study, 48% of users called the repayments a burden. The cut is editable, and 50% may still be optimistic.

The pre-pilot checklist never changes the result, and the page states that the result is not a credit decision.

### Step 3: illustrative pilot scenario (`scenario()` in `scenario.js`)

An estimate before any pilot, labelled "Illustrative estimate, not a measured result" on the page.

```
saving per shop at full realisation = (6.7 − 2.7) kWh/day × 365 = 1,460 kWh/year
kWh saved per year, pilot           = shops × 1,460 × share         share = 0.25 (low), 0.5 (base), 1.0 (high)
money saved per shop per month      = 1,460 × share ÷ 12 × price     (only when a price is entered)
covers the cost                     = money saved ≥ repayment + maintenance   (only when both are entered)
```

- **Energy figures:** the maximum daily consumption of a drinks cabinet (beverage cooler) with 1 m² total display area at the low-efficiency (6.7 kWh/d) and high-efficiency (2.7 kWh/d) tiers. Source: UNEP United for Efficiency (2021), *Energy-Efficient and Climate-Friendly Commercial Refrigeration Equipment: Supporting Information*, Table 22, https://united4efficiency.org/wp-content/uploads/2021/11/U4E_CommercialRefrig_Supporting-Info_20211109.pdf. These are guideline limits, not measurements of coolers in use in African shops. Older coolers in use may consume more; we assume nothing beyond the published limit.
- **Shares:** low = about a quarter, from Davis, Fuchs and Gertler (2014), "Cash for Coolers: Evaluating a Large-Scale Appliance Replacement Program in Mexico", *American Economic Journal: Economic Policy* 6(4): 207–38, doi:10.1257/pol.6.4.207; base = the Half-Savings Test assumption (50%); high = the full estimate.
- **No defaults** for the electricity price or the monthly cost, and no emission factor.
- **Reading:** passes the Half-Savings Test when the base case covers the cost. "A debt trap" when only the full saving covers it. "Should not be offered" when even the full saving does not.

### Step 4: impact (`impact()` in `calculators.js`)

```
energy saved      = (baseline energy per unit − new energy per unit) × new output
emissions avoided = energy saved × emission factor      (only when the factor AND its source are entered)
on-time share     = repayments paid on time ÷ repayments due
```

- There is no default emission factor.
- Negative savings are shown as they are, not clipped.
- Results are labelled "Calculated from entered values; not verified".

## 11. Explore tab statistics

- **Ranking:** countries sorted by the chosen metric. Countries without a value stay listed as "No data" and are never treated as zero.
- **Medians:** taken across the countries with data for each metric.
- **Correlation:** Pearson's r across countries with both values (`pearson()` in `calculators.js`), described in words:

| Size of r | Wording |
|---|---|
| below 0.2 | little or no linear association |
| 0.2 to under 0.5 | weak |
| 0.5 to under 0.7 | moderate |
| 0.7 and above | strong |

Each point is a country, not a person, and the page says the association is not a cause.

## 12. What the method cannot show

- **Causes.** Every relationship is an association.
- **Firm-level matching.** Findex covers individuals and the Enterprise Surveys cover formal firms. Nothing links excluded adults to energy-using businesses; that link is a hypothesis to test.
- **Measured impact.** No pilot, interview or user test has taken place, and no savings or emissions have been measured.
- **Creditworthiness.** The models predict account use and borrowing, not repayment.
- **Small-area access.** IMF figures are national and can't show distance to services in a particular place.
