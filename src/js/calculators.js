// PHANTOM Green Bridge: Step 2 (Use) account pilot and Step 4 (Verify) impact calculators.
// Inlined into index.html by render.py; tested with node --test. Uses toNumber() from affordability.js.

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
}

// Step 2. cost = reached x costPerPerson + signups x costPerSignup; cost per active = cost / active.
// limit is optional: null or "" means the user has not set one yet.
function pilot(raw) {
  const num = typeof toNumber === "function" ? toNumber : require("./affordability.js").toNumber;
  const keys = ["reached", "signupPct", "activePct", "costPerPerson", "costPerSignup"];
  const v = {};
  for (const k of keys) {
    v[k] = num(raw[k]);
    if (Number.isNaN(v[k])) return {error: "Fill in every field with a number"};
    if (v[k] < 0) return {error: "Values cannot be negative"};
  }
  if (v.signupPct > 100 || v.activePct > 100) return {error: "Percentages cannot be above 100"};
  let limit = null;
  if (raw.limit != null && String(raw.limit).trim() !== "") {
    limit = num(raw.limit);
    if (Number.isNaN(limit) || limit < 0) return {error: "The limit must be a number of zero or more"};
  }
  const signups = v.reached * v.signupPct / 100;
  const active = signups * v.activePct / 100;
  const cost = v.reached * v.costPerPerson + signups * v.costPerSignup;
  const perActive = active > 0 ? cost / active : null;
  let result;
  if (active <= 0) result = "Cannot assess";
  else if (limit == null) result = null;
  else result = perActive <= limit + 1e-9 ? "Worth testing" : "Revise";
  return {signups, active, cost, perActive, limit, result};
}

// Step 4. energy_saved = (baseline_intensity - new_intensity) x new_output.
// Emissions only when both a factor and its source are entered; there is no default factor.
function impact(raw) {
  const num = typeof toNumber === "function" ? toNumber : require("./affordability.js").toNumber;
  const req = ["baseline", "newIntensity", "output"];
  const v = {};
  for (const k of req) {
    v[k] = num(raw[k]);
    if (Number.isNaN(v[k])) return {error: "Enter baseline energy per unit, new energy per unit and new output"};
    if (v[k] < 0) return {error: "Energy per unit and output cannot be negative"};
  }
  const opt = k => (raw[k] == null || String(raw[k]).trim() === "") ? null : num(raw[k]);
  const factor = opt("factor"), moneySaved = opt("moneySaved"), due = opt("loansDue"), onTime = opt("loansOnTime");
  for (const x of [factor, moneySaved, due, onTime])
    if (x !== null && Number.isNaN(x)) return {error: "Optional fields must be numbers or left empty"};
  if (factor !== null && factor < 0) return {error: "The emission factor cannot be negative"};
  if ((due !== null && due < 0) || (onTime !== null && onTime < 0)) return {error: "Loan counts cannot be negative"};
  if (due !== null && onTime !== null && onTime > due) return {error: "Loans paid on time cannot exceed loans due"};
  const source = String(raw.factorSource || "").trim();
  const unit = String(raw.unit || "").trim() || "units";
  const energySaved = (v.baseline - v.newIntensity) * v.output;
  const emissions = factor !== null && source !== "" ? energySaved * factor : null;
  const onTimePct = due !== null && onTime !== null && due > 0 ? onTime / due * 100 : null;
  return {energySaved, unit, emissions, factor, source, moneySaved, onTimePct,
    emissionsNote: emissions === null ? (factor === null ? "Enter an emission factor and its source to estimate emissions." : "Enter the source of the emission factor to estimate emissions.") : null};
}

// Step 2, "If this works at scale": applies the pilot's own rates and costs to a share of the country's
// adults who have a phone but no account. Illustrative: every input is the user's assumption.
function scaleUp(raw) {
  const num = typeof toNumber === "function" ? toNumber : require("./affordability.js").toNumber;
  const pool = Number(raw.phoneNoAccM) * 1e6;
  if (!Number.isFinite(pool) || pool < 0) return {error: "No population figure for this country"};
  const v = {};
  for (const k of ["reachPct", "signupPct", "activePct", "costPerPerson", "costPerSignup"]) {
    v[k] = num(raw[k]);
    if (Number.isNaN(v[k])) return {error: "Fill in every field with a number"};
    if (v[k] < 0) return {error: "Values cannot be negative"};
  }
  if (v.reachPct > 100 || v.signupPct > 100 || v.activePct > 100) return {error: "Percentages cannot be above 100"};
  const reached = pool * v.reachPct / 100;
  const signups = reached * v.signupPct / 100;
  const active = signups * v.activePct / 100;
  const cost = reached * v.costPerPerson + signups * v.costPerSignup;
  return {pool, reached, signups, active, cost, perActive: active > 0 ? cost / active : null};
}

// Explore tab: Pearson correlation over pairs where both values are finite numbers.
// Returns r = null when fewer than 3 pairs or no variation.
function pearson(xs, ys) {
  const p = [];
  for (let i = 0; i < Math.min(xs.length, ys.length); i++)
    if (Number.isFinite(xs[i]) && Number.isFinite(ys[i])) p.push([xs[i], ys[i]]);
  const n = p.length;
  if (n < 3) return {r: null, n};
  const mx = p.reduce((s, a) => s + a[0], 0) / n, my = p.reduce((s, a) => s + a[1], 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (const [x, y] of p) { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; }
  return {r: sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : null, n};
}

// Plain-words description of a correlation coefficient.
function describeR(r) {
  if (r == null) return "Not enough data to measure";
  const a = Math.abs(r), dir = r > 0 ? "positive" : "negative";
  if (a < 0.2) return "Little or no linear association";
  return (a < 0.5 ? "Weak " : a < 0.7 ? "Moderate " : "Strong ") + dir + " association";
}

if (typeof module === "object" && module.exports) module.exports = {pilot, impact, escapeHtml, pearson, describeR, scaleUp};
