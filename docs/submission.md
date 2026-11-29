# Submission text

**Project name:** PHANTOM Green Bridge

**Tagline:** Get included. Use finance well. Save energy. Grow.

**One-line problem:** Green equipment can trap small businesses in debt. Green Bridge only finances upgrades that pay for themselves.

**Description:** A mobile-first decision-support page for fintech and lender product managers, covering 40 African countries in four steps:
- **Include:** account and borrowing gaps, reported barriers and a proposal to test.
- **Use:** an account pilot judged by cost per account still active at 90 days.
- **Upgrade:** a country energy and credit screen, then the **Half-Savings Test**: we stress-test savings at half their expected value, and equipment passes only if repayment and maintenance are still covered. An illustrative scenario (500 shops replacing a drinks cooler, UN Environment U4E figures) estimates 182,500–730,000 kWh saved a year before any pilot.
- **Verify:** how to calculate impact from pilot measurements.

An Explore tab ranks, plots and compares all 40 countries on 14 measures. A Trust tab shows model fairness, sources and limits.

**Methodology:** Population-weighted analysis of Global Findex 2025 (40,115 adults, surveyed 2024). Gradient boosting and logistic regression predict account ownership and borrowing, validated on held-out countries (AUC 0.75 and 0.68), with fairness checks by gender and income. IMF Financial Access Survey adds access points. World Bank Enterprise Surveys country indicators screen firm energy action against bank credit.

**Validation:** All three datasets were re-downloaded from official sources on 29 November 2026 and the pipeline re-run: every displayed figure was reproduced. Account and phone ownership match the published Global Findex 2025 report for all 40 countries.

**SDG link:** SDG 12.2 (primary): finance efficient equipment only when savings carry the cost, and measure energy per unit of output. SDG 8.10 (supporting): access to financial services.

**Status:** Built and tested as a prototype. No interviews, partners, pilots or impact measurements yet.

**Limits:** No firm-level model; a weak borrowing model with unequal errors, never used for decisions; proposed actions untested.
