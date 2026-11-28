// Regression checks on the committed analysis output. If one fails, stop and investigate: never edit numbers to match.
const test = require("node:test");
const assert = require("node:assert/strict");
const D = require("../outputs/dashboard_data.json");

const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} is not within ${tol} of ${b}`);

test("40 countries and 40,115 adults", () => {
  assert.equal(D.countries.length, 40);
  assert.equal(D.overall.n, 40115);
});
test("about 804 million adults represented", () => near(D.overall.adults_m, 804, 0.5));
test("54.9% have an account; 10.2% borrowed", () => {
  near(D.overall.account, 54.9, 0.05);
  near(D.overall.formal_loan, 10.2, 0.05);
});
test("about 219 million have a phone but no account", () => near(D.overall.phone_no_acc_m, 219, 0.5));
test("held-out AUC about 0.75 (account) and 0.68 (borrowing)", () => {
  near(D.models.account.boosting.pooled_auc, 0.75, 0.005);
  near(D.models.formal_loan.boosting.pooled_auc, 0.68, 0.005);
});
test("Tanzania firms: 57.2% energy measures, 16.7% bank credit", () => {
  const t = D.business.find(b => b.name === "Tanzania");
  assert.equal(t.energy_measures_pct, 57.2);
  assert.equal(t.bank_loan_pct, 16.7);
});
test("Tanzania document barrier: 50% of n=288 adults without an account who were asked", () => {
  const t = D.countries.find(c => c.name === "Tanzania");
  assert.equal(t.basis.n, 288);
  assert.equal(t.barriers.find(b => b.name === "Lacks documents").pct, 50.0);
});
test("missing IMF values are null, never zero", () => {
  for (const c of D.countries) for (const v of Object.values(c.imf)) if (v !== null) assert.equal(typeof v.v, "number");
  assert.equal(D.countries.find(c => c.name === "Nigeria").imf.agents, null);
});
