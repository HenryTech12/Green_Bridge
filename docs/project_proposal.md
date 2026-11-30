# Project proposal: PHANTOM Green Bridge

**10Alytics Global Hackathon 2026 · Finance Track · SDG 12.2 (primary), SDG 8.10 (supporting)**
**Team PHANTOM:** Fakorode Odunayo Henry (software engineer, team lead) · Oluwadamilare Isaiah (project manager)

## 1. Problem statement

**Track question:** how can financial technology providers expand access to financial services and support business growth while encouraging responsible consumption, resource-efficient production and environmentally sustainable investment?

**The problem we address:**
- **Exclusion.** About **219 million adults** in 40 African countries have a mobile phone but no financial account (World Bank Global Findex 2025). Women and the poorest are furthest behind. One example: when a fire destroyed the Lagos shop of Rukayat Kolawole-Bello's mother, she needed ₦100,000 to restart, and lenders refused her for lack of collateral, records and banking history (TechCabal, 22 November 2025).
- **Green loans that trap.** Efficient equipment can cut a small business's energy costs. But if the savings fall short of what was promised, the loan repayment can cost more than the energy it saves. Real savings often do fall short: about a quarter of predictions in a Mexican appliance programme (Davis, Fuchs and Gertler 2014).
- **A blind spot for providers.** Fintech product managers lack one place that shows who is excluded, why, whether a pilot will keep people active, and when an equipment loan is truly affordable.

## 2. Objectives

1. **Show who is excluded** in each of 40 African countries, with gaps by gender and income and margins of error.
2. **Identify the barrier to test** in each country (for example, missing documents in Tanzania: 50% of adults without an account who were asked).
3. **Judge account pilots by lasting use:** cost per account still active after 90 days, not sign-ups.
4. **Screen equipment loans for affordability:** pass a loan only if half the expected energy savings still cover repayment and maintenance.
5. **Define how impact is measured** in a pilot (energy per unit of output, active accounts, repayment) against a comparison group.
6. **Be trustworthy:** reproduce every figure from official data, test the models on countries they never saw, check fairness, and never use scores to decide credit.

## 3. Proposed solution

**Green Bridge** is a free, mobile-first decision tool (one web page that works offline, with no login and no personal data) in four steps:

| Step | What it does |
|---|---|
| **Include** | Account and borrowing rates, gender and income gaps, reported barriers and a "proposal to test", IMF access points, and a downloadable one-page country brief |
| **Use** | Account pilot calculator (cost per account active at 90 days), plus an illustrative "if this works at scale" projection |
| **Upgrade** | Country screen of firm energy action against bank credit; affordability check using the half-savings test, in US dollars or naira |
| **Verify** | Impact calculator from pilot measurements: energy saved, emissions only with a sourced factor, repayment |

Plus **Explore** (rank, plot and compare 40 countries on 14 measures) and **Trust** (model results, fairness check, sources, limits).

## 4. Users
- **Primary:** product managers at fintechs and lenders choosing a market and a first pilot
- **Beneficiaries:** micro and small business owners, who get accounts and equipment without harmful repayments
- **Supporting:** field agents (which barrier stops people), regulators and development partners (fairness, legality, impact)

## 5. Data and methods
- **Data:** World Bank Global Findex 2025 microdata (40 countries, 40,115 adults), IMF Financial Access Survey, World Bank Enterprise Surveys. All re-downloaded from official sources; see `validation.md`.
- **Methods:**
  - survey-weighted rates and margins of error
  - population-weighted totals
  - barrier analysis
  - gradient boosting and logistic regression, validated by grouping countries (AUC 0.75 for accounts, 0.68 for borrowing)
  - a fairness check by gender and income

  Full detail is in `methodology.md`.

## 6. Deliverables
| Deliverable | Where |
|---|---|
| Working prototype and interactive dashboard | https://henrytech12.github.io/Green_Bridge/ |
| GitHub repository, README and documentation | https://github.com/HenryTech12/Green_Bridge |
| Datasets (processed, and raw where licences allow) | `data/`, `outputs/` |
| Python scripts and a Jupyter notebook | `src/`, `notebooks/green_bridge_analysis.ipynb` |
| Machine learning models | `models/` |
| Impact assessment | `docs/impact_assessment.md` |
| Pitch deck (PDF) and demo video | `docs/PHANTOM_Green_Bridge_Pitch_Deck.pdf`, `docs/Green_Bridge_demo.mp4` |

## 7. Success measures (for a pilot)
- Accounts still active after 90 days, by gender and income
- Cost per active account within a limit agreed before launch
- On-time repayment, and no rise in hardship or complaints
- Energy or fuel used per unit of output, against a comparison group

## 8. Risks and responses
| Risk | Response |
|---|---|
| Savings are lower than promised | The half-savings test; measure before expanding |
| Repayments cause hardship | Weak-week repayment check, normal credit review, right to refuse |
| Models treat groups unequally | Scores never approve, reject or exclude anyone; the fairness check is shown openly |
| Excluded adults may not own energy-using businesses | Treat the link as a hypothesis; test it in interviews and a pilot |
| Country-level data hides local detail | Use the tool to choose where to research, then gather local evidence |

## 9. Next steps
1. User tests with product managers and loan officers.
2. A pilot with one licensed partner in one country, with agreed stop limits.
3. Collect firm-level data (with consent) to move from country screens to business-level assessment.
