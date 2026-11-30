// Optional browser check (needs Playwright + Chromium): node tests/ui/check_ui.js
// Drives the real page: acceptance cases through the forms, keyboard tabs, all countries at phone width.
const {chromium} = require("playwright");
const assert = require("node:assert/strict");
const path = require("path");
const url = "file://" + path.resolve(__dirname, "../../index.html");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({viewport: {width: 390, height: 844}});
  const errors = [];
  page.on("pageerror", e => errors.push(String(e)));
  page.on("console", m => m.type() === "error" && errors.push(m.text()));
  page.on("request", r => { if (!r.url().startsWith("file:")) errors.push("network: " + r.url()); });
  await page.goto(url);
  const verdict = async box => (await page.locator(`#${box} .verdict`).first().innerText()).replace(/^[^A-Za-z]+/, "");
  const fill = async vals => { for (const [id, v] of Object.entries(vals)) await page.fill("#" + id, String(v)); };

  // Keyboard: arrow keys move between step tabs
  await page.focus("#tab-include"); await page.keyboard.press("ArrowRight");
  assert.equal(await page.getAttribute("#tab-use", "aria-selected"), "true");
  assert.ok(await page.isVisible("#p-use"));

  // Step 2 defaults
  const pilotTxt = await page.innerText("#pilotOut");
  assert.match(pilotTxt, /500\s+sign-ups/); assert.match(pilotTxt, /250\s+active/);
  assert.match(pilotTxt, /\$11,500/); assert.match(pilotTxt, /\$46\.00/);
  assert.equal(await verdict("pilotOut"), "Enter a limit to assess");
  await fill({pLimit: 50}); assert.equal(await verdict("pilotOut"), "Worth testing");
  await fill({pLimit: 40}); assert.equal(await verdict("pilotOut"), "Revise");
  await fill({pActive: 0}); assert.equal(await verdict("pilotOut"), "Cannot assess");
  await fill({pActive: ""}); assert.match(await verdict("pilotOut"), /Fill in every field/);

  // Step 2 at scale: Tanzania default, 1% of 8.24 m, pilot defaults (limit currently 40 with active 0 above, so reset)
  await fill({pActive: 50});
  const sc = await page.innerText("#scaleOut");
  assert.match(sc, /82,400\s+adults reached/); assert.match(sc, /4,120\s+new accounts/); assert.match(sc, /\$46\.00/);
  await page.fill("#sReach", "150"); assert.match(await page.innerText("#scaleOut"), /cannot be above 100/);
  await page.fill("#sReach", "1");

  // Step 3 cases from the brief
  await page.click("#tab-upgrade");
  const base = {uDeposit: 0, uRate: 0, uMonths: 12, uNew: 40};
  const cases = [
    [{uPrice: 480, uCurrent: 100, uMaint: 10, uCut: 50}, "Revise or test further", /-\$20\.00/],
    [{uPrice: 480, uCurrent: 100, uMaint: 10, uCut: 0}, "Eligible for pilot review"],
    [{uPrice: 480, uCurrent: 85, uMaint: 10, uCut: 50}, "Do not finance", /-\$5\.00/],
    [{uPrice: 240, uCurrent: 100, uMaint: 5, uCut: 50}, "Eligible for pilot review", /\$5\.00/],
    [{uPrice: 240, uCurrent: 100, uMaint: 10, uCut: 50}, "Eligible for pilot review"],
    [{uPrice: 500, uDeposit: 50, uRate: 3, uCurrent: 100, uMaint: 0, uCut: 50}, null, /\$45\.21/],
    [{uPrice: 480, uMonths: 0, uCurrent: 100, uMaint: 10, uCut: 50}, "No result"],
    [{uPrice: 480, uDeposit: 500, uCurrent: 100, uMaint: 10, uCut: 50}, "No result"],
    [{uPrice: "", uCurrent: 100, uMaint: 10, uCut: 50}, "No result"],
    [{uPrice: "abc", uCurrent: 100, uMaint: 10, uCut: 50}, "No result"],
    [{uPrice: -5, uCurrent: 100, uMaint: 10, uCut: 50}, "No result"],
  ];
  for (const [vals, want, re] of cases) {
    await fill({...base, ...vals});
    if (want) assert.equal(await verdict("upOut"), want, JSON.stringify(vals));
    if (re) assert.match(await page.innerText("#upOut"), re, JSON.stringify(vals));
  }
  // Naira: same rule, naira formatting, labels switch
  await page.selectOption("#uCur", "NGN");
  assert.match(await page.innerText("#upForm"), /Equipment price \(₦\)/);
  await page.click("#upExample");
  assert.equal(await verdict("upOut"), "Revise or test further");
  assert.match(await page.innerText("#upOut"), /₦20,000\.00 a month short/);
  await page.selectOption("#uCur", "USD");

  // Ticking every check never changes the result
  await fill({...base, uPrice: 480, uCurrent: 85, uMaint: 10, uCut: 50});
  for (const c of ["c1", "c2", "c3", "c4"]) await page.check("#" + c);
  assert.equal(await verdict("upOut"), "Do not finance");

  // Step 4: no default factor; user text is escaped
  await page.click("#tab-verify");
  await page.click("#vExample");
  let v = await page.innerText("#vOutBox");
  assert.match(v, /600 kWh/); assert.ok(!/CO₂e/.test(v)); assert.match(v, /not verified/);
  await fill({vUnit: "<img src=x onerror=alert(1)>", vFactor: 0.5, vSource: "<b>x</b>"});
  assert.equal(await page.locator("#vOutBox img").count(), 0);
  assert.ok((await page.innerText("#vOutBox")).includes("<img src=x onerror=alert(1)>"));
  assert.ok((await page.innerText("#vOutBox")).includes("from: <b>x</b>"));
  assert.match(await page.innerText("#vOutBox"), /kg CO₂e/);
  await fill({vNew: 2.5}); assert.match(await page.innerText("#vOutBox"), /-750/);

  // Missing IMF values read "Not available", never 0
  await page.click("#tab-include"); await page.selectOption("#country", "Nigeria");
  assert.match(await page.innerText("#imf"), /Not available/);
  assert.match(await page.innerText("#imf"), /withheld/);
  await page.selectOption("#country", "Algeria");
  assert.match(await page.innerText("#phoneNote"), /phone interview/);

  // Explore: ranking, search, sort, scatter axes, click-to-activate, compare
  await page.click("#tab-explore");
  assert.equal(await page.locator("#exList .rrow").count(), 40);
  assert.match(await page.innerText("#exCount"), /40 of 40/);
  let first = await page.locator("#exList .rrow").first().innerText();
  await page.click("#exSort");
  assert.notEqual(await page.locator("#exList .rrow").first().innerText(), first);
  await page.selectOption("#exMetric", "sme");
  assert.match(await page.innerText("#exNote"), /No data:/);
  assert.equal(await page.locator("#exList .rrow").count(), 40); // countries without data stay listed, marked "No data"
  await page.fill("#exSearch", "ken");
  assert.equal(await page.locator("#exList .rrow").count(), 1);
  await page.fill("#exSearch", "");
  await page.selectOption("#exX", "phonePct"); await page.selectOption("#exY", "docs");
  assert.match(await page.innerText("#exCorr"), /association|Not enough data/);
  assert.ok(await page.locator("#exChart circle").count() > 10);
  await page.click('#exList .rrow[data-country="Kenya"]');
  assert.equal(await page.inputValue("#country"), "Kenya");
  assert.equal(await page.getAttribute('#exList .rrow[data-country="Kenya"]', "aria-current"), "true");
  await page.selectOption("#exAdd", "Ghana"); await page.selectOption("#exAdd", "Nigeria");
  const head = await page.innerText("#exTable thead");
  assert.match(head, /Kenya/i); assert.match(head, /Ghana/i); assert.match(head, /Nigeria/i);
  assert.equal(await page.locator("#exTable tbody tr").count(), 14);
  await page.click('#exChips [data-remove="Ghana"]');
  assert.ok(!/Ghana/i.test(await page.innerText("#exTable thead")));
  assert.match(await page.innerText("#exTable"), /n\/a/); // Kenya and Nigeria lack some IMF values

  // Country brief: print is stubbed; the brief must hold the active country's figures
  await page.click("#tab-include"); await page.selectOption("#country", "Tanzania");
  await page.evaluate(() => { window.print = () => { window.__printed = true; }; });
  await page.click("#briefBtn");
  assert.equal(await page.evaluate(() => window.__printed), true);
  const brief = await page.evaluate(() => document.getElementById("brief").textContent);
  assert.match(brief, /Tanzania: financial inclusion brief/); assert.match(brief, /59\.8% \(±3\.7\)/);
  assert.match(brief, /Proposal to test/); assert.match(brief, /must never approve, reject or exclude/);

  assert.deepEqual(errors, []);
  console.log("UI checks passed");
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
