# Impact assessment

**Status: estimates, not measurements.** No pilot has run yet, so nothing below has been measured. Each figure is one of three kinds, and is labelled:

| Label | Meaning |
|---|---|
| **Data** | From our analysis of official datasets (World Bank Global Findex 2025, IMF Financial Access Survey, World Bank Enterprise Surveys). Reproduced and validated: see `validation.md` |
| **Sourced** | From a published source, cited where used |
| **Illustrative** | A planning estimate built from data or sourced figures plus stated assumptions. Change the assumptions and the result changes |

Green Bridge targets two outcomes:
- **SDG 8.10** (access to financial services)
- **SDG 12.2** (efficient use of natural resources)

Below is how it creates impact in each area, what it could plausibly achieve, and how a pilot would measure it.

---

## 1. Financial inclusion (SDG 8.10)

### The need (data)
| Measure | Value |
|---|---|
| Adults with a mobile phone but no financial account, 40 African countries | **218.6 million** |
| Of whom in Nigeria | 30.67 million |
| Of whom in Tanzania | 8.24 million |
| Adults with an account (40 countries) | 54.9% |
| Gap in account ownership, men vs women | 61.4% vs 48.8% (12.6 points) |
| Gap, richest vs poorest fifth | 68.8% vs 39.8% (29 points) |

### What Green Bridge changes
It helps a fintech decide **where to act, which barrier to test, and whether a pilot pays off**, judged by **accounts still active at 90 days** rather than sign-ups. That avoids spending on accounts that are opened and then abandoned.

### Potential at scale (illustrative)
Using the tool's "If this works at scale" panel with its placeholder pilot rates:
- reach 1% of the target group
- 10% sign up
- 50% still active at 90 days
- $2 per person reached and $3 per sign-up

| Scope | Adults reached | New accounts active at 90 days | Total cost | Cost per active account |
|---|---|---|---|---|
| Nigeria | 306,700 | **15,335** | $705,410 | $46 |
| All 40 countries | 2,186,027 | **109,301** | $5,027,862 | $46 |

**Assumptions:** the pilot's rates and costs hold at scale, and everyone in the target group is reachable. Neither is guaranteed, which is why the tool says to test them in a pilot first.

---

## 2. Financial harm avoided (responsible green lending)

### The risk (sourced)
- In an off-grid refrigerator study, **48% of consumers** called their repayments a burden.
- In Mexico's appliance replacement programme, refrigerator replacement saved about **a quarter** of the electricity predicted. Source: Davis, Fuchs and Gertler (2014), "Cash for Coolers: Evaluating a Large-Scale Appliance Replacement Program in Mexico", *American Economic Journal: Economic Policy* 6(4), doi:10.1257/pol.6.4.207.

### What Green Bridge changes
The Upgrade step passes an equipment loan only if **half** the expected energy savings still cover the repayment and maintenance. Loans that only work when every bit of saving appears are flagged before money is lent.

### Example (illustrative)
| | Monthly |
|---|---|
| Expected saving | $60 |
| Repayment + maintenance | $50 |
| Margin on paper | +$10 |
| Margin if half the saving appears | **−$20** |

The tool flags this loan as "Revise or test further". If savings came in at half, the business would be **$20 short every month, or $240 a year**, on a loan that looked profitable on paper. For a lender screening **500** such loans, that's **$120,000 a year** of shortfall *not pushed onto small businesses*. These are illustrative values; in naira the same case is ₦20,000 a month.

---

## 3. Energy and resource efficiency (SDG 12.2)

### Where the opportunity is (data)
In Tanzania, **57.2%** of formal firms adopted energy management measures, but only **16.7%** have a bank loan or credit line. The medians across 45 African economies are 23.1% and 21.9% (Enterprise Surveys, 2023 survey). Firms act on energy, but few get credit: that's the gap well-screened green finance could fill.

### Energy saved (illustrative, sourced inputs)
Example: a small shop replaces an old drinks cooler with an efficient one. The UN Environment United for Efficiency guidelines set the maximum daily energy use for a beverage cooler with 1 m² of display area at **6.7 kWh a day** (low-efficiency tier) and **2.7 kWh a day** (high-efficiency tier). Source: UNEP U4E (2021), *Energy-Efficient and Climate-Friendly Commercial Refrigeration Equipment: Supporting Information*, Table 22.

Full saving per cooler: (6.7 − 2.7) × 365 = **1,460 kWh a year**. Because real savings often fall short, we show three cases:

| Case | Share of saving realised | Why | Per shop, per year | 500 shops, per year |
|---|---|---|---|---|
| Low | 25% | Mexico result (Davis et al. 2014) | 365 kWh | **182,500 kWh** |
| Base | 50% | Green Bridge's half-savings test | 730 kWh | **365,000 kWh** |
| High | 100% | Full engineering estimate | 1,460 kWh | **730,000 kWh** |

The guideline values are *maximum allowed* use per efficiency tier, not measurements of coolers in African shops; real old coolers may use more. Green Bridge would only finance the upgrade if the base case (half) still covers the loan.

### Emissions
We **don't state a CO₂ figure**. It depends on the local electricity source (grid or diesel generator) and on an emission factor we haven't verified for each country. The tool's Verify step calculates emissions only when a user enters a factor **and its source**:

```
emissions avoided = energy saved × emission factor
```

### Waste
Replaced equipment must be disposed of safely. The pilot plan tracks disposal of old equipment as a measure, so efficiency gains don't create e-waste.

---

## 4. How a pilot would measure real impact

The Verify step and the pilot plan define what to measure, against a comparison group that doesn't receive the offer:

| Outcome | Measure |
|---|---|
| Inclusion | Accounts still active after 90 days, by gender and income |
| Efficiency of spending | Cost per active account |
| Financial health | On-time repayment; hardship cases |
| Energy | Energy or fuel used per unit of output, before and after |
| Emissions | Energy saved × a sourced local emission factor |
| Safeguards | Complaints, fraud, safe disposal of replaced equipment |

Report measured results separately from these estimates.

## 5. Limits
- Every figure in sections 1–3 marked *illustrative* is an estimate, not a result.
- Country-level data can't show that the same people or firms who are excluded would take up green equipment. That link is a hypothesis for a pilot to test.
- The models predict account use and borrowing, not creditworthiness, and are never used to approve or reject anyone.
