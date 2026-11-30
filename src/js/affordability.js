// PHANTOM Green Bridge: equipment affordability rule (Step 3, Upgrade).
// One copy only: render.py inlines this file into index.html and the tests load it with require().
// This is a screening rule, not a credit decision.

function assess({price, deposit, rate, months, currentCost, newCost, maintenance, cut = 0.5}) {
  const n = [price, deposit, rate, months, currentCost, newCost, maintenance, cut];
  if (n.some(v => !Number.isFinite(v) || v < 0) || !Number.isInteger(months) ||
      months < 1 || deposit > price || cut > 1) return {error: "Check the inputs"};
  const loan = price - deposit;
  const repayment = rate === 0 ? loan / months
    : loan * rate / (1 - Math.pow(1 + rate, -months));
  const saving = currentCost - newCost;
  const margin = saving - repayment - maintenance;
  const stressed = saving * (1 - cut) - repayment - maintenance;
  const EPS = 1e-9;
  const result = margin < -EPS ? "Do not finance"
    : stressed < -EPS ? "Revise or test further" : "Eligible for pilot review";
  return {repayment, saving, margin, stressed, result};
}

// Converts one form field to a number. Empty or blank text is rejected before conversion
// (Number("") would otherwise be 0), and so is anything that is not a plain decimal number.
function toNumber(text) {
  if (text == null) return NaN;
  const s = String(text).trim();
  if (s === "" || !/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
  return Number(s);
}

// Form entry point: raw strings in, percentages as the user types them (2 means 2%).
function assessForm(raw) {
  const keys = ["price", "deposit", "ratePct", "months", "currentCost", "newCost", "maintenance", "cutPct"];
  const v = {};
  for (const k of keys) {
    v[k] = toNumber(raw[k]);
    if (Number.isNaN(v[k])) return {error: "Fill in every field with a number"};
  }
  const r = assess({price: v.price, deposit: v.deposit, rate: v.ratePct / 100, months: v.months,
    currentCost: v.currentCost, newCost: v.newCost, maintenance: v.maintenance, cut: v.cutPct / 100});
  if (r.error) return {error: "Check the inputs: no negative values, a whole number of months of at least 1, a deposit no larger than the price, and a stress cut of 100% or less"};
  const sym = CURRENCY[raw.currency] || "$";
  return {...r, cutPct: v.cutPct, maintenance: v.maintenance, sym, why: explain(r, v.cutPct, v.maintenance, sym)};
}

// The calculation is unit-free: amounts are entered and shown in one currency, with no exchange rate.
const CURRENCY = {USD: "$", NGN: "₦"};

function money(x, sym = "$") {
  const sign = x < -1e-9 ? "-" : "";
  return sign + sym + Math.abs(x).toLocaleString("en-US", {minimumFractionDigits: 2, maximumFractionDigits: 2});
}

// One plain sentence explaining the result.
function explain(r, cutPct, maintenance, sym = "$") {
  const costs = r.repayment + maintenance;
  if (r.result === "Do not finance")
    return `The expected monthly saving (${money(r.saving, sym)}) does not cover the repayment plus maintenance (${money(costs, sym)}).`;
  if (r.result === "Revise or test further")
    return `The saving covers the costs only if it is fully achieved. After a ${cutPct}% cut it falls ${money(-r.stressed, sym)} a month short, so change the terms or measure real savings first.`;
  return `Even after a ${cutPct}% cut to the expected saving, it still covers the repayment and maintenance (${money(r.stressed, sym)} a month to spare).`;
}

if (typeof module === "object" && module.exports) module.exports = {assess, assessForm, toNumber, explain, money, CURRENCY};
