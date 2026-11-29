// Illustrative pilot scenario (src/js/scenario.js): sourced constants, arithmetic and the debt-trap reading.
const test = require("node:test");
const assert = require("node:assert/strict");
const {COOLER, CASES, scenario, trapMessage} = require("../src/js/scenario.js");

const near = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} is not within ${tol} of ${b}`);

test("constants match the cited sources (U4E Table 22; Davis et al. 2014; Half-Savings Test)", () => {
  assert.deepEqual(COOLER, {oldKwhDay: 6.7, newKwhDay: 2.7});
  assert.deepEqual(CASES.map(c => c.share), [0.25, 0.5, 1.0]);
});
test("500 shops: 1,460 kWh per cooler per year at full saving; 182,500 / 365,000 / 730,000 kWh for the pilot", () => {
  const r = scenario({shops: 500});
  near(r.kwhYearFull, 1460);
  assert.deepEqual(r.cases.map(c => Math.round(c.kwhYearPilot)), [182500, 365000, 730000]);
  assert.ok(r.cases.every(c => c.moneyMonthShop === undefined && c.covers === undefined));
});
test("money appears only when a price is entered", () => {
  const r = scenario({shops: 1, price: 0.2});
  near(r.cases[2].moneyMonthShop, 1460 / 12 * 0.2);
  assert.ok(r.cases.every(c => c.covers === undefined));
});
test("debt-trap reading for each pattern", () => {
  // full saving at $0.20/kWh = $24.33/month; half = $12.17; quarter = $6.08
  const msg = cost => trapMessage(scenario({shops: 1, price: 0.2, monthlyCost: cost}));
  assert.match(msg(5), /every case/);
  assert.match(msg(10), /Passes the Half-Savings Test/);
  assert.match(msg(20), /debt trap/);
  assert.match(msg(30), /should not be offered/);
  assert.equal(trapMessage(scenario({shops: 1, price: 0.2})), "");
});
test("exactly breaking even counts as covering the cost", () => {
  const r = scenario({shops: 1, price: 0.12, monthlyCost: 1460 * 0.5 / 12 * 0.12});
  assert.equal(r.cases[1].covers, true);
});
test("invalid inputs are rejected", () => {
  for (const bad of [{shops: 0}, {shops: 2.5}, {shops: NaN}, {shops: 1e8}, {shops: 5, price: -1}, {shops: 5, monthlyCost: Infinity}])
    assert.ok(scenario(bad).error, JSON.stringify(bad));
});
