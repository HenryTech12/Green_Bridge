"""Barriers, fairness and uncertainty checks; writes the dashboard's data file.
Usage: python build_data.py <findex_csv> <output_dir>"""
import sys, json, numpy as np, pandas as pd
from sklearn.metrics import roc_auc_score
src, out = sys.argv[1:]
df = pd.read_csv(src, low_memory=False, encoding="latin-1")
p = pd.read_csv(f"{out}/heldout_predictions.csv")
a = df[df.economy.isin(p.economy.unique())].copy()
a["loan"] = ((a.fin22a == 1) | (a.fin22a_1 == 1)).astype(int)
biz = pd.read_csv(f"{out}/africa_business_scorecard.csv")
score = pd.read_csv(f"{out}/country_scorecard.csv").set_index("economy")
# Mobile money barrier codes: shares match the Findex 2025 report's Sub-Saharan figures
mm = {"fin14a": "Agent too far", "fin14b": "Too expensive", "fin14c": "Lacks documents", "fin14d": "Not enough money", "fin14e": "Safety worries"}
bank = {"fin11a": "Bank too far", "fin11b": "Fees too expensive", "fin11c": "Lacks documents", "fin11d": "Not enough money", "fin11f": "Lack of trust"}
def wm(d, x): return float(np.average(x, weights=d.wgt)) * 100
ssa = a[a.regionwb.str.startswith("Sub-Saharan") & (a.account == 0)]
pw = ssa.wgt * ssa.pop_adult / ssa.economy.map(a.groupby("economy").wgt.sum())
check = {k: round(float(np.average(ssa[k] == 1, weights=pw)) * 100, 1) for k in mm}
print("SSA mobile-money barriers, all adults without account:", check)
def moe(d, col):
    n_eff = d.wgt.sum() ** 2 / (d.wgt ** 2).sum()
    q = np.average(d[col], weights=d.wgt)
    return 1.96 * np.sqrt(q * (1 - q) / n_eff) * 100
def auc(d, t):
    return None if d[t].nunique() < 2 else round(float(roc_auc_score(d[t], d["pred_" + t], sample_weight=d.wgt)), 3)
countries = []
for e, d in a.groupby("economy"):
    un = d[d.account == 0]
    bars, basis = [], None
    for codes, label in ((mm, "mobile money"), (bank, "bank account")):
        cols = list(codes)
        asked = un[un[cols].notna().any(axis=1)]
        if len(asked) >= 100 and len(asked) >= .5 * len(un):
            bars = [{"name": codes[c], "pct": round(wm(asked, asked[c] == 1), 1)} for c in cols]
            basis = {"type": label, "n": int(len(asked))}; break
    g = lambda col, v: None if not (d[col] == v).any() else round(wm(d[d[col] == v], d[d[col] == v].account), 1)
    q = p[p.economy == e]
    countries.append({"name": e, "n": int(len(d)),
        "account": round(wm(d, d.account), 1), "account_moe": round(moe(d, "account"), 1),
        "loan": round(wm(d, d.loan), 1), "loan_moe": round(moe(d, "loan"), 1),
        "women": g("female", 1), "men": g("female", 2), "poor": g("inc_q", 1), "rich": g("inc_q", 5),
        "phone_no_acc_m": round(float(score.loc[e, "phone_no_account_m"]), 2),
        "phone_no_acc_pct": round(float(score.loc[e, "phone_no_account_pct"]), 1),
        "phone_survey": e in ("Algeria", "Libya", "Mauritius"),
        "barriers": sorted(bars, key=lambda b: -b["pct"]), "basis": basis,
        "auc_account": auc(q, "account"), "auc_loan": auc(q, "formal_loan")})
fair = []
for t in ("account", "formal_loan"):
    cut = p["pred_" + t].quantile(.9 if t == "formal_loan" else .5)
    for col, labels in (("female", {1: "Women", 2: "Men"}), ("inc_q", {1: "Poorest fifth", 5: "Richest fifth"})):
        for v, lab in labels.items():
            d = p[p[col] == v]; sel = d["pred_" + t] >= cut; pos = d[t] == 1
            fair.append({"target": t, "group": lab, "auc": auc(d, t), "actual": round(wm(d, d[t]), 1),
                "predicted": round(wm(d, d["pred_" + t]), 1), "selected": round(wm(d, sel), 1),
                "missed_positives": round(wm(d[pos], ~sel[pos]), 1)})
b = []
for _, r in biz.iterrows():
    if pd.isna(r.energy_measures_pct) or pd.isna(r.bank_loan_pct): continue
    b.append({"name": r.economy, "year": int(r.year), **{k: (None if pd.isna(r[k]) else float(r[k])) for k in
        ["energy_measures_pct", "energy_measures_pct_se", "bank_loan_pct", "bank_loan_pct_se", "finance_obstacle_pct", "energy_measures_pct_n", "bank_loan_pct_n"]}})
res = json.load(open(f"{out}/results.json"))
data = {"countries": countries, "business": b, "fairness": fair,
        "overall": {**res["overall"], "adults_m": res["adults_m"], "n": res["n"], "phone_no_acc_m": res["segments"]["phone_but_no_account"]["millions"]},
        "models": res["models"]}
json.dump(data, open(f"{out}/dashboard_data.json", "w"), separators=(",", ":"), default=float)
print(pd.DataFrame(fair).to_string(index=False))
c = pd.DataFrame(countries)
print(c.basis.apply(lambda x: x["type"] if x else None).value_counts(dropna=False))
print(c[c.name.isin(["Nigeria","Tanzania","Egypt, Arab Rep."])].to_dict("records"))
print(c[["auc_account","auc_loan"]].describe().round(3))
