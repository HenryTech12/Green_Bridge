#!/bin/sh
# Usage: sh run_all.sh <findex_csv> <wbes_custom_query_xlsx> [imf_tidy_csv]
set -e
F="$1"; W="$2"; I="${3:-data/imf_fas_africa_tidy.csv}"
${PY:-python} src/analysis.py "$F" outputs > outputs/log.txt
${PY:-python} src/firms.py "$W" outputs/country_scorecard.csv outputs
${PY:-python} src/build_data.py "$F" outputs
${PY:-python} src/imf.py "$I" "$F" outputs
${PY:-python} src/render.py src/template.html outputs/dashboard_data.json index.html
${PY:-python} src/train_final.py "$F" models
