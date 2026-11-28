"""Adds latest IMF Financial Access Survey values to dashboard_data.json.
Usage: python imf.py <fas_tidy_csv> <findex_csv> <output_dir>"""
import sys, json, pandas as pd
fas, findex, out = sys.argv[1:]
d = pd.read_csv(fas)
codes = pd.read_csv(findex, usecols=["economy", "economycode"], encoding="latin-1").drop_duplicates()
code = dict(zip(codes.economy, codes.economycode))
DTC = "Deposit-taking corporations, except the central bank"
spec = [("agents", "Active mobile money agents per 100,000 adults", "FA5", "PHTADLT_NUM", "Not applicable"),
        ("atms", "ATMs per 100,000 adults", "FA18", "PHTADLT_NUM", "Not applicable"),
        ("branches", "Deposit-taker branches (excl. HQ) per 100,000 adults", "FA22", "PHTADLT_NUM", DTC),
        ("sme", "SME loans at deposit-takers, % of GDP", "OUTL", "POGDP", DTC)]
data = json.load(open(f"{out}/dashboard_data.json"))
data["imf_labels"] = {k: label for k, label, *_ in spec}
for k, label, ind, tr, sec in spec:
    s = d[(d.indicator_code == ind) & (d.transformation_code == tr) & (d.sector == sec) & (d.year >= 2021)]
    last = s.sort_values("year").groupby("country_code").tail(1).set_index("country_code")
    for c in data["countries"]:
        c.setdefault("imf", {})
        i = code[c["name"]]
        c["imf"][k] = {"v": round(float(last.value[i]), 2), "year": int(last.year[i])} if i in last.index else None
    print(k, sum(c["imf"][k] is not None for c in data["countries"]), "of 40")
for c in data["countries"]:
    if c["name"] == "Nigeria":  # outlet count jumps from about 0.13m (2020, registered) to over 10m (2021)
        c["imf"]["agents"] = None
        c["imf_note"] = "Nigeria's IMF agent figures are withheld: the reported outlet count jumps from about 129,000 in 2020 to over 10 million in 2021. We could not confirm that the years are comparable."
json.dump(data, open(f"{out}/dashboard_data.json", "w"), separators=(",", ":"))
print({c["name"]: c["imf"] for c in data["countries"] if c["name"] in ("Tanzania", "Nigeria")})
