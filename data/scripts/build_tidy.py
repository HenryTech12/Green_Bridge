"""Builds imf_fas_africa_tidy.csv from the unchanged IMF FAS API responses in raw/.
Usage: python3 build_tidy.py <data folder containing raw/>
Keeps the selected indicators (SME series: counterparty sector = SMEs only), decodes codes to
English labels with the structure file, and copies values exactly as published. Observations
with a STATUS flag but no OBS_VALUE are left out (they remain in the raw files)."""
import sys, os, csv, glob
import xml.etree.ElementTree as ET

base = sys.argv[1] if len(sys.argv) > 1 else "."
raw = os.path.join(base, "raw")
STR = "{http://www.sdmx.org/resources/sdmxml/schemas/v2_1/structure}"
COM = "{http://www.sdmx.org/resources/sdmxml/schemas/v2_1/common}"
KEEP = {"FA22", "FA23", "FA18", "FA57", "FA5", "FA38", "FA67", "FA63", "OUTL", "LOANACC", "FA21"}
SME_ONLY = {"OUTL", "LOANACC", "FA21"}

# Codelists from the structure file
root = ET.parse(os.path.join(raw, "FAS_dataflow_structure.xml")).getroot()
lists = {}
for cl in root.iter(STR + "Codelist"):
    names = {}
    for code in cl.findall(STR + "Code"):
        ns = code.findall(COM + "Name")
        en = [n for n in ns if n.get("{http://www.w3.org/XML/1998/namespace}lang") == "en"] or ns
        names[code.get("id")] = en[0].text if en else code.get("id")
    lists[cl.get("id")] = names
# The structure file does not tie each dimension to a codelist, so the mapping is explicit.
uses = {"COUNTRY": lists["CL_COUNTRY"], "INDICATOR": lists["CL_FAS_INDICATOR"], "SECTOR": lists["CL_SECTOR"],
        "COUNTERPARTY_SECTOR": lists["CL_SECTOR"], "TYPE_OF_TRANSFORMATION": lists["CL_FAS_TYPE_OF_TRANSFORMATION"]}
label = lambda dim, code: uses.get(dim, {}).get(code, code)
sme = [k for k, v in uses["COUNTERPARTY_SECTOR"].items() if "small and medium" in v.lower()]
assert len(sme) == 1, sme

def unit(code, scale):
    u = label("TYPE_OF_TRANSFORMATION", code)
    return u if scale in (None, "0") else f"{u} (x10^{scale})"  # e.g. millions of national currency


cols = ["country_code", "country", "year", "indicator_code", "indicator", "sector", "counterparty_sector",
        "transformation_code", "unit", "scale", "value", "source_file"]
rows = []
for path in sorted(glob.glob(os.path.join(raw, "FAS_???.xml"))):
    for el in ET.parse(path).getroot().iter():
        if not el.tag.endswith("Series"):
            continue
        a = el.attrib
        ind = a.get("INDICATOR")
        if ind not in KEEP or (ind in SME_ONLY and a.get("COUNTERPARTY_SECTOR") != sme[0]):
            continue
        for ob in el:
            v = ob.get("OBS_VALUE")
            if v is None or v == "":
                continue
            rows.append([a["COUNTRY"], label("COUNTRY", a["COUNTRY"]), ob.get("TIME_PERIOD"), ind,
                         label("INDICATOR", ind), label("SECTOR", a.get("SECTOR")),
                         label("COUNTERPARTY_SECTOR", a.get("COUNTERPARTY_SECTOR")),
                         a.get("TYPE_OF_TRANSFORMATION"), unit(a.get("TYPE_OF_TRANSFORMATION"), a.get("SCALE")),
                         a.get("SCALE"), v, os.path.basename(path)])
rows.sort(key=lambda r: (r[0], r[3], r[5], r[6], r[7], int(r[2])))
out = os.path.join(base, "imf_fas_africa_tidy.csv")
with open(out, "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f); w.writerow(cols); w.writerows(rows)
# Latest year with a reported value, per country and indicator
latest = {}
for r in rows:
    key = (r[0], r[1], r[3], r[4])
    latest[key] = max(latest.get(key, 0), int(r[2]))
cov = os.path.join(base, "coverage_latest_year_by_country.csv")
with open(cov, "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f); w.writerow(["country_code", "country", "indicator_code", "indicator", "latest_year"])
    w.writerows([*k, y] for k, y in sorted(latest.items()))
print("wrote", cov, len(latest), "rows")
print("wrote", out, len(rows), "rows from", len(glob.glob(os.path.join(raw, "FAS_???.xml"))), "country files")
