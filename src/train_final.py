"""Trains the final models on all 40 countries and saves them.
Usage: python train_final.py <findex_csv> <model_dir>"""
import sys, os, joblib, pandas as pd, sklearn
from sklearn.ensemble import HistGradientBoostingClassifier
src, out = sys.argv[1:]; os.makedirs(out, exist_ok=True)
df = pd.read_csv(src, low_memory=False, encoding="latin-1")
a = df[df.regionwb.str.startswith("Sub-Saharan") | df.economycode.isin(["DZA","EGY","LBY","MAR","TUN","DJI"])].copy()
a["phone"] = (a.con1 == 1).astype(int)
features = ["female","age","educ","inc_q","emp_in","urbanicity","phone","internet_use"]
targets = {"account": a.account, "formal_loan": ((a.fin22a == 1) | (a.fin22a_1 == 1)).astype(int)}
for name, y in targets.items():
    m = HistGradientBoostingClassifier(max_depth=3, learning_rate=0.05, max_iter=250, min_samples_leaf=100, random_state=0)
    m.fit(a[features].astype(float), y, sample_weight=a.wgt)
    joblib.dump({"model": m, "features": features, "sklearn": sklearn.__version__}, f"{out}/{name}.joblib")
    print("saved", name, len(a))
