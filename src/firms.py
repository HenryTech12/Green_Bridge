"""Country-level business finance and green-practice indicators (WBES custom query) joined to Findex.
Usage: python firms.py <wbes_xlsx> <findex_scorecard_csv> <output_dir>"""
import sys, re, pandas as pd, numpy as np, matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
src, findex, out = sys.argv[1:]
d = pd.read_excel(src, header=None)
lab = d[0].astype(str).str.strip()
want = {"bank_loan_pct": "Percent of firms with a bank loan/line of",
        "finance_obstacle_pct": "Percent of firms identifying access to finance as a major",
        "energy_measures_pct": "Percent of firms adopting energy management measures",
        "co2_monitoring_pct": "Percent of firms monitoring own CO2",
        "weather_damage_pct": "Percent of firms experiencing damage of physical assets due to extreme weather",
        "electricity_obstacle_pct": "Percent of firms identifying electricity as a major"}
rows = {}
for k, s in want.items():
    hit = [i for i, v in lab.items() if s in v]
    assert hit, s
    rows[k] = hit[0]; print(k, "|", lab[hit[0]], "| SE/N:", lab[hit[0] + 1], "/", lab[hit[0] + 2])
fx = pd.read_csv(findex)
africa = set(fx.economy) | {"Angola","Burundi","Cabo Verde","Central African Republic","Djibouti","Equatorial Guinea",
                            "Guinea-Bissau","Rwanda","Seychelles","South Sudan","Sudan","Eritrea","Somalia"}
rec = {}
for c in d.columns[1:]:
    m = re.match(r"(.+?)\s*\((\d{4})\)", str(d.at[0, c]).replace("\n", " "))
    if not m or m[1] not in africa or int(m[2]) < 2018: continue
    if int(m[2]) <= rec.get(m[1], {}).get("year", 0): continue
    r = {"economy": m[1], "year": int(m[2])}
    for k, i in rows.items():
        for suffix, off in (("", 0), ("_se", 1), ("_n", 2)):
            r[k + suffix] = pd.to_numeric(str(d.at[i + off, c]).strip("()"), errors="coerce")
    rec[m[1]] = r
w = pd.DataFrame(rec.values()).sort_values("economy")
j = w.merge(fx[["economy", "account_pct", "formal_loan_pct", "phone_no_account_m"]], on="economy", how="left")
j.to_csv(f"{out}/africa_business_scorecard.csv", index=False)
k = j.dropna(subset=["energy_measures_pct", "bank_loan_pct"]).copy()
mx, my = k.energy_measures_pct.median(), k.bank_loan_pct.median()
gap = k[(k.energy_measures_pct > mx) & (k.bank_loan_pct < my)].sort_values("energy_measures_pct", ascending=False)
print("African economies", len(j), "| with both:", len(k), "| also in Findex:", int(k.account_pct.notna().sum()))
print("medians energy", mx, "loan", my, "spearman", k.energy_measures_pct.corr(k.bank_loan_pct, method="spearman"))
print(j[list(want)].median())
print(gap[["economy","year","energy_measures_pct","energy_measures_pct_se","energy_measures_pct_n","bank_loan_pct","bank_loan_pct_se","finance_obstacle_pct"]].to_string(index=False))
print(j[j.economy=="Nigeria"].T.to_string())
fig, ax = plt.subplots(figsize=(11, 7.5))
ax.scatter(k.energy_measures_pct, k.bank_loan_pct, color="#9aa5b1")
ax.scatter(gap.energy_measures_pct, gap.bank_loan_pct, color="#d9480f", label="Above-median energy action, below-median bank credit")
for _, r in k.iterrows(): ax.annotate(r.economy, (r.energy_measures_pct, r.bank_loan_pct), fontsize=7, xytext=(3, 3), textcoords="offset points")
ax.axvline(mx, ls="--", lw=.8, color="grey"); ax.axhline(my, ls="--", lw=.8, color="grey")
ax.set_xlabel("Firms adopting energy management measures, last 3 years (%)"); ax.set_ylabel("Firms with a bank loan or line of credit (%)")
ax.set_title("Where might green-active firms be short of credit? (country-level)"); ax.legend(fontsize=8)
fig.text(.01, .01, "Source: World Bank Enterprise Surveys, latest survey per economy (2018 onwards). Estimates have sampling error.", fontsize=7)
fig.tight_layout(rect=(0, .02, 1, 1)); fig.savefig(f"{out}/green_credit_gap.png", dpi=180)
