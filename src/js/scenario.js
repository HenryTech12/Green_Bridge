// PHANTOM Green Bridge: illustrative pilot scenario (Step 3, Upgrade).
// One copy only: render.py inlines this file into index.html and the tests load it with require().
// ILLUSTRATIVE: an estimate before any pilot, built from published figures. Not a measured result.

// Energy per drinks cooler (beverage cooler, 1 m2 total display area), from the maximum daily
// consumption allowed at each efficiency tier of the UN Environment U4E Model Regulation Guidelines.
// Source: UNEP United for Efficiency (2021), "Energy-Efficient and Climate-Friendly Commercial
// Refrigeration Equipment: Supporting Information", Table 22 (RDC-BC, 1 m2 TDA: 6.7 kWh/d low
// efficiency, 2.7 kWh/d high efficiency).
// https://united4efficiency.org/wp-content/uploads/2021/11/U4E_CommercialRefrig_Supporting-Info_20211109.pdf
const COOLER = {oldKwhDay: 6.7, newKwhDay: 2.7};

// Share of the engineering saving that is actually realised.
// high: the full engineering estimate.
// base: the Half-Savings Test assumption (50%): a cautious team assumption, not a research finding.
// low: about a quarter, as found for refrigerator replacement in Mexico: Davis, Fuchs and Gertler (2014),
//      "Cash for Coolers", American Economic Journal: Economic Policy 6(4): 207-38, doi:10.1257/pol.6.4.207.
const CASES = [
  {key: "low", label: "Low", share: 0.25},
  {key: "base", label: "Base", share: 0.5},
  {key: "high", label: "High", share: 1.0},
];

// shops: whole number >= 1. price: US$ per kWh, or null if not entered.
// monthlyCost: loan repayment + maintenance per shop per month (US$), or null if not entered.
function scenario({shops, price = null, monthlyCost = null}) {
  const bad = v => v != null && (!Number.isFinite(v) || v < 0);
  if (!Number.isInteger(shops) || shops < 1 || shops > 1e7 || bad(price) || bad(monthlyCost))
    return {error: "Check the inputs"};
  const kwhYearFull = (COOLER.oldKwhDay - COOLER.newKwhDay) * 365;
  const cases = CASES.map(c => {
    const kwhYearShop = kwhYearFull * c.share;
    const out = {...c, kwhYearShop, kwhYearPilot: kwhYearShop * shops};
    if (price != null) {
      out.moneyMonthShop = kwhYearShop / 12 * price;
      if (monthlyCost != null) {
        out.gapMonthShop = out.moneyMonthShop - monthlyCost;
        out.covers = out.gapMonthShop >= -1e-9;
      }
    }
    return out;
  });
  return {kwhYearFull, cases};
}

// Plain-language reading of the debt-trap check, when price and monthly cost are both entered.
function trapMessage(r) {
  const c = Object.fromEntries(r.cases.map(x => [x.key, x]));
  if (c.high.covers == null) return "";
  if (!c.high.covers) return "Even the full engineering saving does not cover the monthly cost: this loan should not be offered on energy savings.";
  if (c.base.covers && c.low.covers) return "Savings cover the monthly cost in every case, even at a quarter of the estimate.";
  if (c.base.covers) return "Passes the Half-Savings Test. If savings fall to a quarter of the estimate, the shop would be short each month, so check repayments against a weak month.";
  return "A debt trap: the loan only works if the full saving appears. The Half-Savings Test would not pass it. Lower the price, extend the term or measure real savings first.";
}

if (typeof module === "object" && module.exports) module.exports = {COOLER, CASES, scenario, trapMessage};
