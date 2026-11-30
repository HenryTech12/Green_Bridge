const test = require("node:test");
const assert = require("node:assert/strict");
const {assess, assessForm, toNumber} = require("../src/js/affordability.js");

const near = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) < tol, `${a} is not close to ${b}`);
const base = {deposit: 0, rate: 0, months: 12};

test("480 / 100-40 / maint 10 / cut 50%: margin 10, stressed -20, Revise", () => {
  const r = assess({...base, price: 480, currentCost: 100, newCost: 40, maintenance: 10, cut: 0.5});
  near(r.repayment, 40); near(r.margin, 10); near(r.stressed, -20);
  assert.equal(r.result, "Revise or test further");
});

test("same case with no stress cut: Eligible", () => {
  const r = assess({...base, price: 480, currentCost: 100, newCost: 40, maintenance: 10, cut: 0});
  assert.equal(r.result, "Eligible for pilot review");
});

test("saving 45: margin -5, Do not finance", () => {
  const r = assess({...base, price: 480, currentCost: 85, newCost: 40, maintenance: 10, cut: 0.5});
  near(r.margin, -5);
  assert.equal(r.result, "Do not finance");
});

test("price 240, maint 5: stressed 5, Eligible", () => {
  const r = assess({...base, price: 240, currentCost: 100, newCost: 40, maintenance: 5, cut: 0.5});
  near(r.stressed, 5);
  assert.equal(r.result, "Eligible for pilot review");
});

test("stressed margin exactly 0 is Eligible", () => {
  const r = assess({...base, price: 240, currentCost: 100, newCost: 40, maintenance: 10, cut: 0.5});
  near(r.stressed, 0);
  assert.equal(r.result, "Eligible for pilot review");
});

test("amortised repayment: 500 price, 50 deposit, 3% a month, 12 months is about 45.21", () => {
  const r = assess({price: 500, deposit: 50, rate: 0.03, months: 12, currentCost: 100, newCost: 40, maintenance: 0});
  near(r.repayment, 45.21, 0.005);
});

test("default cut is 50%", () => {
  const r = assess({...base, price: 480, currentCost: 100, newCost: 40, maintenance: 10});
  near(r.stressed, -20);
});

test("errors: zero months, deposit above price, fractional months, cut above 1", () => {
  const ok = {...base, price: 480, currentCost: 100, newCost: 40, maintenance: 10, cut: 0.5};
  assert.ok(assess({...ok, months: 0}).error);
  assert.ok(assess({...ok, price: 480, deposit: 500}).error);
  assert.ok(assess({...ok, months: 6.5}).error);
  assert.ok(assess({...ok, cut: 1.2}).error);
});

test("errors: negative, NaN and infinite values", () => {
  const ok = {...base, price: 480, currentCost: 100, newCost: 40, maintenance: 10, cut: 0.5};
  for (const k of ["price", "deposit", "rate", "currentCost", "newCost", "maintenance", "cut"]) {
    assert.ok(assess({...ok, [k]: -1}).error, k + " negative");
    assert.ok(assess({...ok, [k]: NaN}).error, k + " NaN");
    assert.ok(assess({...ok, [k]: Infinity}).error, k + " Infinity");
  }
});

test("new cost above current cost gives a negative saving and Do not finance", () => {
  const r = assess({...base, price: 120, currentCost: 40, newCost: 50, maintenance: 0, cut: 0.5});
  near(r.saving, -10);
  assert.equal(r.result, "Do not finance");
});

test("toNumber rejects empty, blank and non-numeric text", () => {
  for (const s of ["", "  ", null, undefined, "abc", "12abc", "1,000", "1e3", "0x10", "--5"])
    assert.ok(Number.isNaN(toNumber(s)), JSON.stringify(s));
  assert.equal(toNumber(" 12.5 "), 12.5);
  assert.equal(toNumber("-3"), -3);
  assert.equal(toNumber(".5"), 0.5);
});

const form = {price: "480", deposit: "0", ratePct: "0", months: "12", currentCost: "100", newCost: "40", maintenance: "10", cutPct: "50"};

test("form: percentages are converted and a reason is given", () => {
  const r = assessForm(form);
  assert.equal(r.result, "Revise or test further");
  assert.match(r.why, /50% cut/);
  assert.equal(assessForm({...form, cutPct: "0"}).result, "Eligible for pilot review");
  near(assessForm({...form, price: "500", deposit: "50", ratePct: "3"}).repayment, 45.21, 0.005);
});

test("form: empty, non-numeric and negative fields give an error and no result", () => {
  for (const k of Object.keys(form)) {
    for (const bad of ["", "abc", "-1"]) {
      const r = assessForm({...form, [k]: bad});
      assert.ok(r.error, `${k}=${bad}`);
      assert.equal(r.result, undefined);
    }
  }
  assert.ok(assessForm({...form, months: "0"}).error);
  assert.ok(assessForm({...form, deposit: "500"}).error);
  assert.ok(assessForm({...form, cutPct: "101"}).error);
});

test("naira: same rule, amounts explained with the naira sign and thousands separators", () => {
  const r = assessForm({price: "480000", deposit: "0", ratePct: "0", months: "12", currentCost: "100000", newCost: "40000", maintenance: "10000", cutPct: "50", currency: "NGN"});
  assert.equal(r.result, "Revise or test further");
  assert.equal(r.sym, "₦");
  assert.match(r.why, /₦20,000\.00 a month short/);
  assert.equal(assessForm({...form, currency: "XYZ"}).sym, "$");
});
