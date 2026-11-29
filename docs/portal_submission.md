# 10Alytics portal submission: copy-paste text

Deadline: **30 November 2026, 10:59 PM GMT** (shown on the portal). The upload locks at the deadline. Submit well before it.

Character counts were checked against the portal's limits. Fields marked **write in your own words** are drafts: the team should rewrite them, because they're personal.

## Project Name
*20 characters*

```text
PHANTOM Green Bridge
```

## One-line Problem Statement
*145 characters*

```text
Fintechs can't see who is excluded from finance, or when a green equipment loan will pay for itself instead of trapping a small business in debt.
```

## Project Description
*915 characters of 1000 max*

```text
Green Bridge is a free, mobile-first decision tool for fintech and lender product managers in Africa. In four steps it shows: who is excluded from finance in each of 40 countries and which barrier to test (Include); whether an account pilot is worth running, judged by accounts still active after 90 days (Use); whether an efficient-equipment loan is affordable, passing it only if half the expected energy savings still cover repayment and maintenance (Upgrade); and how to measure real energy and repayment results in a pilot (Verify). An Explore tab compares all 40 countries on 14 measures. It is built on World Bank Global Findex 2025 (40,115 adults), IMF Financial Access Survey and World Bank Enterprise Surveys data. About 219 million adults in these countries have a phone but no account. Green Bridge helps providers reach them and finance only green upgrades that pay for themselves (SDG 12.2, SDG 8.10).
```

## Methodology / Project Brief
*1400 characters of 1500 max*

```text
Data: Global Findex 2025 microdata (40 African countries, 40,115 adults, 2024), IMF Financial Access Survey (access points, SME lending) and World Bank Enterprise Surveys (firm energy measures and bank credit). All three were downloaded from official sources and the pipeline re-run: every figure reproduced, and account and phone ownership match the published Findex 2025 report for all 40 countries.
Analysis (Python, pandas, scikit-learn): survey-weighted rates with margins of error; population-weighted regional totals; gaps by gender and income; reported barriers among adults asked. Two models (gradient boosting, logistic baseline) predict account ownership (AUC 0.75) and borrowing (AUC 0.68), tested on countries left out of training. A fairness check found the borrowing model misses 99% of the poorest fifth's borrowers at a top-10% cut, so scores never approve or reject anyone.
Tools: the affordability rule computes the loan repayment and passes equipment only if savings cut by 50% still cover repayment and maintenance; a pilot calculator uses cost per active user; an impact calculator uses measured energy per unit of output.
Implementation: one self-contained web page (HTML, CSS, JavaScript) on GitHub Pages; works offline on a phone, no login or data collection. 42 automated tests plus browser checks. Developed with AI assistance (Claude); the team reviewed and owns the work.
```

## Biggest technical challenge faced?
*482 characters of 500 max*

```text
Making the numbers trustworthy. Findex microdata cannot be republished, so we built a pipeline that publishes only country-level results, then re-downloaded all three official datasets and re-ran it to prove every figure reproduces. We also checked our results against the World Bank's published report for all 40 countries. A second challenge was fairness: our borrowing model missed most poor borrowers, so we redesigned the tool so scores inform research but never decide credit.
```

## What winning means to the team?
*409 characters of 500 max* · **write in your own words**

```text
[Draft - replace with your own words] Winning would let us take Green Bridge from a prototype to a real pilot with a licensed lender: 500 small businesses, measured energy savings and accounts still active after 90 days. It would show that a two-person team can build careful, honest tools for financial inclusion in Africa, and give us the support and network to test it with the people it is meant to serve.
```

## What inspired this problem choice?
*500 characters of 500 max*

Structure: one real case of financial exclusion → the problem it shows → why we built Green Bridge → what Green Bridge does.

```text
We were inspired by the story of Rukayat Kolawole-Bello's mother. When fire destroyed her shop in Lagos, her business was gone. She needed ₦100,000 to restart, but lenders refused: no collateral, no records, no banking history. She was financially excluded. She is not alone: 219 million adults in 40 African countries have a phone but no account. So we built Green Bridge. It shows fintechs who is excluded and why, how to include them, and when a loan for efficient equipment truly pays for itself.
```

Sources (open before submitting; checked through search results only):
- Rukayat Kolawole-Bello's mother, and the ₦100,000 figure: TechCabal, "Day 1-1000 of Regxta: The daughter who rebuilt her mother's kolo digitally" (22 Nov 2025), https://techcabal.com/2025/11/22/regxta-day-1-1000/ . Also told by Africa Growth Fund, which gives the amount as $100: https://africagrowthfund.org/stories/how-one-womans-loss-became-a-lifeline-for-23000-women/
- 219 million adults with a phone but no account: our analysis of World Bank Global Findex 2025 (see README)

## Team Bio
*220 characters of 250 max*

```text
Team PHANTOM: Fakorode Odunayo Henry (software engineer, team lead) and Oluwadamilare Isaiah (project manager). We combine data analysis and product thinking to build honest, evidence-based tools for financial inclusion.
```

## Pitch & voting assets

| Field | What to upload or enter |
|---|---|
| Pitch Video * | **Max 2 minutes**, MP4/MOV/MKV/WEBM. Record from the live site with `docs/demo_script.md` (about 2 minutes). The hackathon rules also cap the video at **10 MB**: record at 720p and check the size |
| Presentation Slides * | One **PDF** of **12 slides or fewer**, **under 5 MB**, with "Team PHANTOM" and both members' names on the title slide |
| Demo Link | https://henrytech12.github.io/Green_Bridge/ |
| GitHub | https://github.com/HenryTech12/Green_Bridge |
| Prototype | https://henrytech12.github.io/Green_Bridge/ (same as the demo; the whole tool is this one page) |

## POD members

LinkedIn links are optional. Add your real profile URLs, or leave them blank.

## Before you press Submit

- [ ] Hackathon track: **Finance Track** (it can't be changed after you submit)
- [ ] Rewrite "What winning means to the team?" in your own words
- [ ] Open the TechCabal source under "What inspired this problem choice?" and confirm the ₦100,000 figure and the Lagos location
- [ ] Video: 2 minutes or less, 10 MB or less, uploaded
- [ ] Slides: PDF, 12 slides or fewer, under 5 MB, team name and both members on slide 1
- [ ] Demo and GitHub links open in a private browser window
- [ ] Press **Save Draft** as you go; submit before 10:59 PM GMT on 30 November
