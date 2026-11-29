// Cross-check of our committed analysis against the published Global Findex 2025 report (Table B.1).
// See docs/validation.md. If this fails, investigate: never edit numbers to match.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const D = require("../outputs/dashboard_data.json");

// Minimal CSV reader (quoted fields may contain commas).
function readCsv(path) {
  const lines = fs.readFileSync(path, "utf8").trim().split(/\r?\n/);
  const split = l => {
    const out = []; let cur = "", q = false;
    for (let i = 0; i < l.length; i++) {
      const ch = l[i];
      if (q) { if (ch === '"' && l[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
      else if (ch === '"') q = true; else if (ch === ",") { out.push(cur); cur = ""; } else cur += ch;
    }
    out.push(cur); return out;
  };
  const head = split(lines.shift());
  return lines.map(l => Object.fromEntries(split(l).map((v, i) => [head[i], v])));
}
const R = Object.fromEntries(readCsv("data/report_findex2025_tableB1.csv").map(o => [o.economy, o]));

test("the report table covers all 40 countries", () => {
  assert.equal(Object.keys(R).length, 40);
  for (const c of D.countries) assert.ok(R[c.name], c.name);
});

test("account ownership matches the published rounded figure for every country", () => {
  for (const c of D.countries) {
    const pub = Number(R[c.name].has_account_pct);
    assert.ok(Math.abs(c.account - pub) <= 0.5, `${c.name}: ours ${c.account}, report ${pub}`);
  }
});

test("our borrowing (credit cards excluded) never exceeds the report's formal borrowing (credit cards included)", () => {
  for (const c of D.countries) {
    const pub = Number(R[c.name].borrowed_formally_pct);
    assert.ok(c.loan <= pub + 0.5, `${c.name}: ours ${c.loan}, report ${pub}`);
  }
});

test("Tanzania matches the report: 60% account, 9% borrowed formally", () => {
  const t = D.countries.find(c => c.name === "Tanzania");
  assert.equal(R.Tanzania.has_account_pct, "60");
  assert.equal(R.Tanzania.borrowed_formally_pct, "9");
  assert.equal(Math.round(t.account), 60);
  assert.equal(Math.round(t.loan), 9);
});

test("mobile phone ownership matches the published rounded figure for every country", () => {
  let n = 0;
  for (const row of readCsv("outputs/country_scorecard.csv")) {
    const ours = Number(row.phone_pct), pub = Number(R[row.economy].owns_mobile_phone_pct);
    assert.ok(Number.isFinite(ours) && Number.isFinite(pub), row.economy);
    assert.ok(Math.abs(ours - pub) <= 0.5, `${row.economy}: ours ${ours}, report ${pub}`);
    n++;
  }
  assert.equal(n, 40);
});
