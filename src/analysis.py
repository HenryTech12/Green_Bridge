"""PHANTOM: financial inclusion in Africa, Global Findex 2025.
Usage: python analysis.py <findex_csv> <output_dir>
"""
import sys, os, json
import numpy as np, pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GroupKFold
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.metrics import roc_auc_score, average_precision_score
from sklearn.inspection import permutation_importance

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
df = pd.read_csv(src, low_memory=False, encoding="latin-1")
north = ["DZA", "EGY", "LBY", "MAR", "TUN", "DJI"]
a = df[df.regionwb.str.startswith("Sub-Saharan") | df.economycode.isin(north)].copy()

# population weight: each country's survey weights rescaled to its adult population
a["pw"] = a.wgt * a.pop_adult / a.groupby("economy").wgt.transform("sum")
a["formal_loan"] = ((a.fin22a == 1) | (a.fin22a_1 == 1)).astype(int)  # bank or mobile money; credit cards not included
a["phone"] = (a.con1 == 1).astype(int)

def rate(d, col, w="pw"):
    return float(np.average(d[col], weights=d[w])) * 100

res = {"n": len(a), "countries": int(a.economy.nunique()),
       "adults_m": a.pw.sum() / 1e6,
       "overall": {c: rate(a, c) for c in ["account", "formal_loan", "saved", "anydigpayment", "phone"]}}
res["groups"] = {}
for g in ["female", "inc_q", "educ", "urbanicity", "emp_in", "phone", "internet_use"]:
    res["groups"][g] = {str(k): {"account": rate(d, "account"), "formal_loan": rate(d, "formal_loan"), "n": len(d)}
                        for k, d in a.dropna(subset=[g]).groupby(g)}

country = pd.DataFrame([{
    "economy": e, "n": len(d),
    "account_pct": rate(d, "account"), "formal_loan_pct": rate(d, "formal_loan"),
    "saved_pct": rate(d, "saved"), "phone_pct": rate(d, "phone"),
    "phone_no_account_pct": float(np.average((d.phone == 1) & (d.account == 0), weights=d.pw)) * 100,
    "phone_no_account_m": d.pw[(d.phone == 1) & (d.account == 0)].sum() / 1e6,
} for e, d in a.groupby("economy")])
country.round(2).to_csv(f"{out}/country_scorecard.csv", index=False)

def mass(mask):
    return {"millions": a.pw[mask].sum() / 1e6, "pct_adults": a.pw[mask].sum() / a.pw.sum() * 100}

res["segments"] = {
    "no_account": mass(a.account == 0),
    "phone_but_no_account": mass((a.account == 0) & (a.phone == 1)),
    "account_saved_no_bank_or_momo_loan": mass((a.account == 1) & (a.saved == 1) & (a.formal_loan == 0)),
}

features = ["female", "age", "educ", "inc_q", "emp_in", "urbanicity", "phone", "internet_use"]
X = a[features].astype(float)
groups = a.economy
res["models"] = {}
for target in ["account", "formal_loan"]:
    y = a[target]
    res["models"][target] = {}
    for name in ["logistic", "boosting"]:
        pred = np.zeros(len(a)); imps = []
        for tr, te in GroupKFold(5).split(X, y, groups):
            if name == "logistic":
                cats = [f for f in features if f != "age"]
                pre = ColumnTransformer([("c", OneHotEncoder(handle_unknown="ignore"), cats)], remainder="passthrough")
                Xf = X.fillna(-1)
                m = make_pipeline(pre, LogisticRegression(max_iter=5000))
                m.fit(Xf.iloc[tr], y.iloc[tr], logisticregression__sample_weight=a.wgt.iloc[tr])
                pred[te] = m.predict_proba(Xf.iloc[te])[:, 1]
            else:
                m = HistGradientBoostingClassifier(max_depth=3, learning_rate=0.05, max_iter=250,
                                                   min_samples_leaf=100, random_state=0)
                m.fit(X.iloc[tr], y.iloc[tr], sample_weight=a.wgt.iloc[tr])
                pred[te] = m.predict_proba(X.iloc[te])[:, 1]
                r = permutation_importance(m, X.iloc[te], y.iloc[te], scoring="roc_auc", n_repeats=5,
                                           random_state=0, sample_weight=a.wgt.iloc[te])
                imps.append(r.importances_mean)
        if name == "boosting":
            a[f"pred_{target}"] = pred
        within = [roc_auc_score(y[groups == e], pred[groups == e], sample_weight=a.wgt[groups == e])
                  for e in groups.unique() if y[groups == e].nunique() == 2]
        top = pred >= np.quantile(pred, 0.9)
        res["models"][target][name] = {
            "pooled_auc": roc_auc_score(y, pred, sample_weight=a.wgt),
            "median_within_country_auc": float(np.median(within)),
            "min_within_country_auc": float(np.min(within)),
            "avg_precision": average_precision_score(y, pred, sample_weight=a.wgt),
            "base_rate": float(np.average(y, weights=a.wgt)),
            "top_decile_rate": float(np.average(y[top], weights=a.wgt[top]))}
        if imps:
            res["models"][target]["importance"] = dict(sorted(
                zip(features, np.mean(imps, axis=0).tolist()), key=lambda t: -t[1]))

a[["economy","female","inc_q","wgt","account","formal_loan","pred_account","pred_formal_loan"]].to_csv(f"{out}/heldout_predictions.csv", index=False)
json.dump(res, open(f"{out}/results.json", "w"), indent=2, default=float)
print(json.dumps(res, indent=1, default=float))
print(country.sort_values("phone_no_account_m", ascending=False).head(10).round(1).to_string(index=False))
