const test = require("node:test");
const assert = require("node:assert/strict");
const {pilot, impact, escapeHtml} = require("../src/js/calculators.js");

const near = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) < tol, `${a} is not close to ${b}`);
const defaults = {reached: "5000", signupPct: "10", activePct: "50", costPerPerson: "2", costPerSignup: "3", limit: ""};

test("pilot defaults: 500 sign-ups, 250 active, $11,500, $46 each; no result until a limit is entered", () => {
  const r = pilot(defaults);
  near(r.signups, 500); near(r.active, 250); near(r.cost, 11500); near(r.perActive, 46);
  assert.equal(r.result, null);
});

test("pilot: within the limit is Worth testing, above it is Revise, equal counts as within", () => {
  assert.equal(pilot({...defaults, limit: "50"}).result, "Worth testing");
  assert.equal(pilot({...defaults, limit: "46"}).result, "Worth testing");
  assert.equal(pilot({...defaults, limit: "40"}).result, "Revise");
});

test("pilot: zero active users gives Cannot assess", () => {
  assert.equal(pilot({...defaults, activePct: "0", limit: "50"}).result, "Cannot assess");
  assert.equal(pilot({...defaults, reached: "0"}).result, "Cannot assess");
  assert.equal(pilot({...defaults, activePct: "0"}).perActive, null);
});

test("pilot: empty, non-numeric, negative and over-100% inputs are errors", () => {
  for (const k of ["reached", "signupPct", "activePct", "costPerPerson", "costPerSignup"])
    for (const bad of ["", "x", "-1"]) assert.ok(pilot({...defaults, [k]: bad}).error, `${k}=${bad}`);
  assert.ok(pilot({...defaults, signupPct: "101"}).error);
  assert.ok(pilot({...defaults, limit: "abc"}).error);
  assert.ok(pilot({...defaults, limit: "-5"}).error);
});

const meas = {baseline: "2.0", newIntensity: "1.5", output: "1000", unit: "kWh", factor: "", factorSource: "",
  moneySaved: "", loansDue: "", loansOnTime: ""};

test("impact: energy saved = (baseline - new) x output", () => {
  const r = impact(meas);
  near(r.energySaved, 500);
  assert.equal(r.unit, "kWh");
});

test("impact: negative savings are shown honestly, not clipped", () => {
  near(impact({...meas, newIntensity: "2.5"}).energySaved, -500);
});

test("impact: emissions only when both factor and source are entered (no default factor)", () => {
  assert.equal(impact(meas).emissions, null);
  assert.equal(impact({...meas, factor: "0.4"}).emissions, null);
  assert.equal(impact({...meas, factorSource: "Utility report"}).emissions, null);
  near(impact({...meas, factor: "0.4", factorSource: "Utility report"}).emissions, 200);
});

test("impact: on-time repayment share, and loan count checks", () => {
  near(impact({...meas, loansDue: "20", loansOnTime: "17"}).onTimePct, 85);
  assert.equal(impact({...meas, loansDue: "0", loansOnTime: "0"}).onTimePct, null);
  assert.ok(impact({...meas, loansDue: "5", loansOnTime: "6"}).error);
  assert.ok(impact({...meas, loansDue: "-1"}).error);
});

test("impact: required fields empty or invalid are errors", () => {
  for (const k of ["baseline", "newIntensity", "output"])
    for (const bad of ["", "abc", "-2"]) assert.ok(impact({...meas, [k]: bad}).error, `${k}=${bad}`);
  assert.ok(impact({...meas, factor: "abc", factorSource: "x"}).error);
});

test("escapeHtml neutralises markup in user text", () => {
  assert.equal(escapeHtml(`<img src=x onerror="a('b')">&`), "&lt;img src=x onerror=&quot;a(&#39;b&#39;)&quot;&gt;&amp;");
});

const {pearson, describeR} = require("../src/js/calculators.js");

test("pearson: perfect, inverse and no relationship", () => {
  near(pearson([1, 2, 3, 4], [2, 4, 6, 8]).r, 1);
  near(pearson([1, 2, 3, 4], [8, 6, 4, 2]).r, -1);
  near(pearson([1, 2, 3, 4, 5], [2, 1, 3, 1, 2]).r, 0, 0.3);
});

test("pearson: skips missing values and needs three pairs", () => {
  const r = pearson([1, null, 3, 4, NaN], [2, 5, 6, 8, 1]);
  assert.equal(r.n, 3);
  assert.equal(pearson([1, 2], [3, 4]).r, null);
  assert.equal(pearson([1, 1, 1], [1, 2, 3]).r, null);
});

test("describeR gives words, not just a number", () => {
  assert.equal(describeR(null), "Not enough data to measure");
  assert.equal(describeR(0.1), "Little or no linear association");
  assert.equal(describeR(-0.6), "Moderate negative association");
  assert.equal(describeR(0.8), "Strong positive association");
});

const {scaleUp} = require("../src/js/calculators.js");

test("scaleUp: pilot rates applied to 1% of 30.67 m adults with a phone but no account", () => {
  const r = scaleUp({phoneNoAccM: 30.67, reachPct: "1", signupPct: "10", activePct: "50", costPerPerson: "2", costPerSignup: "3"});
  near(r.reached, 306700); near(r.signups, 30670); near(r.active, 15335);
  near(r.cost, 306700 * 2 + 30670 * 3); near(r.perActive, 46);
});

test("scaleUp: invalid and edge inputs", () => {
  const ok = {phoneNoAccM: 8.24, reachPct: "1", signupPct: "10", activePct: "50", costPerPerson: "2", costPerSignup: "3"};
  assert.ok(scaleUp({...ok, reachPct: ""}).error);
  assert.ok(scaleUp({...ok, reachPct: "101"}).error);
  assert.ok(scaleUp({...ok, costPerPerson: "-1"}).error);
  assert.ok(scaleUp({...ok, phoneNoAccM: NaN}).error);
  assert.equal(scaleUp({...ok, activePct: "0"}).perActive, null);
});
