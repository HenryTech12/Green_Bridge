"""Downloads World Bank Enterprise Surveys indicators from the public API behind the
enterprisesurveys.org Custom Query page, and writes an Excel file in the same layout as the
site's custom-query export (one column per "Economy (Year)" survey; for each indicator a value
row, then a standard-error row and a sample-size row), so firms.py can read it unchanged.
Usage: python fetch_wbes.py <out.xlsx> [log.csv]"""
import sys, json, csv, datetime, urllib.request
import pandas as pd

API = "https://extdataportal.worldbank.org/api/esapi"
TOPICS = "7,8"  # Finance; Infrastructure (includes the green-economy indicators)
out = sys.argv[1]
log_path = sys.argv[2] if len(sys.argv) > 2 else None
log = []

def call(path, body=None):
    t = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")
    req = urllib.request.Request(API + path, data=None if body is None else json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json", "User-Agent": "green-bridge-pipeline"},
                                 method="GET" if body is None else "POST")
    with urllib.request.urlopen(req, timeout=180) as r:
        raw = r.read(); log.append({"url": API + path, "method": req.get_method(), "http_status": r.status,
                                    "bytes": len(raw), "requested_utc": t, "body": "" if body is None else json.dumps(body)})
    return json.loads(raw)

econ = call("/GetAllEconomies?lang=en")
names = {i["queryFieldName"]: i["name"] for i in call("/CustomQuery/GetAllTopicsIndicators?lang=en")}
ids = [str(e["economyID"]) for e in econ]
rows = []
for k in range(0, len(ids), 40):
    rows += call("/CustomQuery/GetCustomQueryData", {"economyIds": ",".join(ids[k:k + 40]), "topicIds": TOPICS,
                                                    "cutsIds": "", "indicatorIds": "", "isMostRecent": "", "onlyBReady": 0})
surveys = {}
for r in rows:
    if r.get("ecoID") in (-1, 0) or not r.get("year"):
        continue  # "All" and regional averages
    surveys[f'{r["economy"]} ({r["year"]})'] = r
fields = sorted({k for r in surveys.values() for k in r if "~" in k})
cols = sorted(surveys)
grid = [["Indicator"] + cols]
for fld in fields:
    label = names.get(fld.split("~", 1)[1], fld)
    vals, ses, ns = [label], ["Standard error"], ["Observations"]
    for c in cols:
        v = surveys[c].get(fld)
        if v and "|" in v:
            val, rest = v.split("|", 1); se, n = (rest.split("/", 1) + [""])[:2]
        else:
            val, se, n = (v or ""), "", ""
        vals.append(val); ses.append(f"({se})" if se else ""); ns.append(f"({n})" if n else "")
    grid += [vals, ses, ns]
pd.DataFrame(grid).to_excel(out, header=False, index=False)
print("wrote", out, len(cols), "surveys,", len(fields), "indicators")
if log_path:
    with open(log_path, "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(log[0])); w.writeheader(); w.writerows(log)
