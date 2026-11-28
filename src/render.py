"""Builds the page. Usage: python render.py <template.html> <dashboard_data.json> <out.html>
Inlines the dashboard data at __DATA__ and the shared calculator code (src/js/*.js) at __JS__,
so the page and the tests use one copy of the logic."""
import sys, os
t, d, o = sys.argv[1:]
here = os.path.dirname(os.path.abspath(__file__))
js = "\n".join(open(os.path.join(here, "js", n), encoding="utf-8").read()
               for n in ("affordability.js", "calculators.js"))
data = open(d, encoding="utf-8").read().replace("NaN", "null").replace("</", "<\\/")
page = open(t, encoding="utf-8").read()
assert page.count("__DATA__") == 1 and page.count("__JS__") == 1, "template placeholders missing"
page = page.replace("__JS__", js.replace("</script", "<\\/script")).replace("__DATA__", data)
open(o, "w", encoding="utf-8").write(page)
print("wrote", o, len(page), "bytes")
