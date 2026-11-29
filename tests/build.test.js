// The page must carry the same calculator code as src/js (one copy of the logic) and no stale names or network calls.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const page = fs.readFileSync("index.html", "utf8");

test("index.html inlines the current src/js files (run `npm run build` if this fails)", () => {
  for (const f of ["affordability.js", "calculators.js", "scenario.js"])
    assert.ok(page.includes(fs.readFileSync(`src/js/${f}`, "utf8").trim()), f + " is stale in index.html");
});
test("new name throughout; old name and old energy-lending calculator removed", () => {
  assert.match(page, /<title>PHANTOM Green Bridge<\/title>/);
  assert.ok(!/Opportunity Finder/i.test(page));
  assert.ok(!/Energy lending/i.test(page));
});
test("no external scripts, styles, fetches or analytics", () => {
  assert.ok(!/<script[^>]+src=/i.test(page));
  assert.ok(!/<link[^>]+stylesheet/i.test(page));
  assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|localStorage|document\.cookie/.test(page));
});
