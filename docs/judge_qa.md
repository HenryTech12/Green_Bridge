# Likely judge questions and honest answers

**1. Who is the user, and have you spoken to any?**
A product manager at a fintech or lender choosing a market and a first pilot. We have not yet run interviews or user tests; the interview guide is ready. Every recommendation on the page is marked as a proposal to test.

**2. What is new here? Inclusion dashboards and loan calculators exist.**
The parts are not new. The link is: from who is excluded and why, to a cost per *active* account, to an equipment-finance check that passes only when cautiously stressed savings cover repayment and maintenance. That guards against green loans that leave a small business worse off.

**3. Does the prototype work?**
Yes, offline in any browser, on a phone. 48 automated tests cover every case in our brief, the illustrative scenario, invalid input, the committed data figures and a cross-check with the World Bank's published report. A browser check loads all 40 countries on every tab at 360 px, 390 px and desktop widths, in light and dark mode, with no errors.

**4. Why a 50% savings cut?**
It is a cautious team assumption, not a research finding, and it is editable. In a Mexican appliance programme, savings were about a quarter of predictions. In an off-grid refrigerator study, 48% of users called the repayments a burden. 50% may still be too optimistic.

**5. Can a lender use your model to approve loans?**
No. The models predict use of accounts and borrowing, not creditworthiness. At the top-10% cut, the borrowing model misses 99% of actual borrowers in the poorest fifth. We show this on the page and say scores must never approve, reject or exclude anyone.

**6. How good are the models?**
On countries they were not trained on, AUC is about 0.75 for account ownership and 0.68 for borrowing (0.5 is guessing). Logistic regression does almost as well. Phone and internet use are the strongest predictors. These are associations, not causes.

**7. What is your measurable impact?**
Nothing has been measured yet, and we do not claim savings. Step 4 defines how a pilot would measure: active accounts by gender and income, cost per active user, on-time repayment, energy per unit of output against a comparison group, complaints, fraud, hardship and equipment disposal.

**8. Where does the SDG 12 link come in?**
Target 12.2, efficient use of natural resources. Finance goes to efficient equipment only when the savings carry the cost, and success is measured as energy or fuel per unit of output. SDG 8.10 (access to finance) is supporting.

**9. Does "50% lack documents" mean half of Tanzanians have no ID?**
No. It is 50% of the 288 adults without an account who were asked about mobile money, with several answers allowed. "Documents" can include more than ID. In 2023, 57% of Tanzanian adults had a National Identification Number, according to FSD Tanzania citing FinScope.

**10. Do the people without accounts actually run energy-using businesses?**
We don't know. Findex covers individuals and Enterprise Surveys covers formal firms, so we treat the link as a hypothesis to test in interviews and a pilot.

**11. How do we know your numbers are right?**
We re-downloaded all three datasets from the World Bank and IMF on 29 November and re-ran the pipeline. Every figure on the page came out the same, and the retrained models give identical predictions. Account and phone ownership also match the published *Global Findex 2025* report for all 40 countries; our tests check this on every run.

**12. Why Enterprise Surveys, which is not on the suggested data list?**
It is public World Bank data with firm energy and credit measures. The organisers' list are "suggested starting points". We cite it and label its limits: formal firms only, country level, survey years differ.

**13. How would this scale, and who pays?**
One business type, one location and one licensed partner first, with agreed stop limits. Expand only if savings and repayment hold up, then go one country at a time. The business model to test is lenders paying a fee per assessment; the price and willingness to pay are unknown.

**14. What about privacy and regulation?**
The page collects no personal data and makes no network calls. Raw survey records are not in the repository. Any account or lending action needs legal review, a licensed partner and informed consent.

**15. Why not ship a firm-level green-potential model?**
It would need firm-level Enterprise Surveys microdata under its own licence, and it risks being misused as a credit score. It is our next step if time and data allow, used for targeting research and never for approvals.

**16. What did AI do?**
The analysis code, the page and the documentation were developed with AI assistance (Claude). We reviewed it, and we can explain and defend every figure. The page says so too.
