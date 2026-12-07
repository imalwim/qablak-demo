"""قبلك — تدريب محرّك القرار وقياس دقته.

يدرّب مصنّفاً (Gradient Boosting من scikit-learn) يحدد سبب نزول سرعة المشترك من قراءات المشغّل،
ثم يحوّل السبب إلى إجراء حسب حدود الصلاحية، ويقيس:
  - دقة تحديد السبب لكل سبب (precision / recall)
  - الإنذار الكاذب: رسائل لمشتركين ما عندهم خلل من المشغّل
  - التعويض الخاطئ: تعويض تلقائي لمن لا يستحقه
  - الأعطال الفائتة
  - المقارنة مع «كل نزول = خلل» ومع محرّك قواعد يدوي
  - بوابة الثقة: القرار اللي ثقته دون العتبة يروح لمراجعة بشرية بدل ما ينفَّذ
  - المتانة على بيانات أصعب ومختلفة عن بيانات التدريب

التشغيل:  python3 train_eval.py
"""
import json, pathlib, time
import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import precision_recall_fscore_support, confusion_matrix, accuracy_score
from sklearn.inspection import permutation_importance
import joblib
from generate_data import generate, CLASSES, FEATURES

HERE = pathlib.Path(__file__).parent
AR = {"benign": "لا خلل", "profile": "خلل ملف الباقة", "congestion": "ازدحام", "outage": "انقطاع",
      "quota": "خفض نظامي (انتهت الباقة)", "device": "سبب من جهة العميل"}
ACTION = {"benign": "لا إجراء", "profile": "إصلاح تلقائي + تعويض + رسالة", "congestion": "طلب موافقة مدير الشبكة + رسالة",
          "outage": "بلاغ واحد + رسالة بالموعد", "quota": "لا إجراء", "device": "تحويل لموظف، بلا تعويض"}
IDX = {c: i for i, c in enumerate(CLASSES)}
OP_FAULT = [IDX["profile"], IDX["congestion"], IDX["outage"]]   # خلل من جهة المشغّل = إجراء ورسالة
TAU = 0.90                                                       # بوابة الثقة المعتمدة


def rules_engine(d):
    """محرّك قواعد يدوي بنفس منطق الديمو الحالي، للمقارنة."""
    out = np.zeros(len(d), dtype=int)
    outage = (d.alarm_cell == 1) | ((d.cell_thr_ratio < 0.15) & (d.peers_ratio < 0.2))
    cong = ~outage & (d.cell_load > 85) & (d.peers_ratio < 0.7)
    quota = ~outage & ~cong & (d.quota_used_pct >= 100)
    prof = ~outage & ~cong & ~quota & (d.applied_ambr_mbps < d.plan_mbps * 0.5) & (d.hours_since_renewal < 48)
    dev = ~outage & ~cong & ~quota & ~prof & (d.rsrp_dbm < -110)
    for mask, name in ((outage, "outage"), (cong, "congestion"), (quota, "quota"), (prof, "profile"), (dev, "device")):
        out[mask.values] = IDX[name]
    return out


def score(y, pred, conf=None, tau=None):
    """مقاييس القرار. مع tau: أي قرار «خلل من المشغّل» ثقته دون العتبة يروح لمراجعة بشرية ولا ينفَّذ."""
    y = np.asarray(y); pred = np.asarray(pred)
    review = np.zeros(len(y), bool)
    if tau is not None:
        review = np.isin(pred, OP_FAULT) & (conf < tau)
    msg = np.isin(pred, OP_FAULT) & ~review                     # إجراء ورسالة تلقائية
    true_fault = np.isin(y, OP_FAULT)
    comp = (pred == IDX["profile"]) & ~review                    # تعويض تلقائي
    f = lambda a, b: round(float(a.sum() / max(b.sum(), 1)), 4)
    return {
        "قرارات_تلقائية": int(msg.sum()),
        "الإنذار_الكاذب": f(msg & ~true_fault, msg),
        "التعويض_الخاطئ": f(comp & (y != IDX["profile"]), comp),
        "أعطال_التُقطت_تلقائياً": f(true_fault & msg, true_fault),
        "أعطال_بسببها_الصحيح_تلقائياً": f(true_fault & msg & (pred == y), true_fault),
        "أعطال_حُوّلت_لمراجعة_بشرية": f(true_fault & review, true_fault),
        "أعطال_فاتت": f(true_fault & ~msg & ~review, true_fault),
        "نسبة_المراجعة_البشرية_من_كل_الحالات": round(float(review.mean()), 4),
    }


def per_class(y, pred):
    p, r, f, s = precision_recall_fscore_support(y, pred, labels=range(len(CLASSES)), zero_division=0)
    return [{"السبب": AR[c], "precision": round(float(p[i]), 4), "recall": round(float(r[i]), 4),
             "f1": round(float(f[i]), 4), "عدد_الحالات": int(s[i])} for i, c in enumerate(CLASSES)]


def main():
    t0 = time.time()
    train = generate(200_000, seed=11)
    test = generate(60_000, seed=22)
    shifted = generate(60_000, seed=33, shift=True)

    model = HistGradientBoostingClassifier(max_iter=300, learning_rate=0.08, max_leaf_nodes=31,
                                           l2_regularization=1.0, random_state=0)
    model.fit(train[FEATURES], train["label"])
    joblib.dump(model, HERE / "qablak_decision_model.joblib")

    report = {"الإعداد": {"حالات_التدريب": len(train), "حالات_الاختبار": len(test), "حالات_اختبار_المتانة": len(shifted),
                          "بوابة_الثقة": TAU, "النموذج": "HistGradientBoostingClassifier (scikit-learn)، يشتغل محلياً على CPU",
                          "الخصائص": FEATURES}}
    for name, d in (("الاختبار", test), ("اختبار_المتانة", shifted)):
        proba = model.predict_proba(d[FEATURES]); pred = proba.argmax(1); conf = proba.max(1)
        yt = d["label"].values
        naive = np.full(len(d), IDX["profile"])                 # كل نزول ثابت = خلل يستحق رسالة
        report[name] = {
            "توزيع_الأسباب": {AR[c]: int((yt == i).sum()) for i, c in enumerate(CLASSES)},
            "الدقة_الكلية_في_السبب": round(float(accuracy_score(yt, pred)), 4),
            "لكل_سبب": per_class(yt, pred),
            "مصفوفة_الالتباس": confusion_matrix(yt, pred, labels=range(len(CLASSES))).tolist(),
            "النموذج_بدون_بوابة": score(yt, pred),
            "النموذج_مع_البوابة": score(yt, pred, conf, TAU),
            "أثر_عتبة_الثقة": {str(t): score(yt, pred, conf, t) for t in (0.6, 0.8, 0.9, 0.95, 0.99)},
            "محرّك_القواعد_اليدوي": score(yt, rules_engine(d)),
            "كل_نزول_خلل": score(yt, naive),
        }
        if name == "الاختبار":
            sub = d.sample(15_000, random_state=0)
            imp = permutation_importance(model, sub[FEATURES], sub["label"], n_repeats=3, random_state=0, scoring="f1_macro")
            order = np.argsort(-imp.importances_mean)[:10]
            report["أهم_الخصائص"] = [{"الخاصية": FEATURES[i], "الأثر": round(float(imp.importances_mean[i]), 4)} for i in order]
            rows = []                                            # حالات للعرض: 10 من كل سبب
            for i, c in enumerate(CLASSES):
                for j in np.where(yt == i)[0][:10]:
                    r = d.iloc[j]
                    auto = pred[j] not in OP_FAULT or conf[j] >= TAU
                    rows.append({"القراءات": {k: (None if pd.isna(r[k]) else float(r[k])) for k in FEATURES},
                                 "السبب_الحقيقي": AR[c], "قرار_النموذج": AR[CLASSES[pred[j]]], "الثقة": round(float(conf[j]), 3),
                                 "الإجراء": ACTION[CLASSES[pred[j]]] if auto else "مراجعة بشرية (الثقة دون العتبة)",
                                 "صحيح": bool(pred[j] == i)})
            (HERE / "eval_cases.json").write_text(json.dumps(rows, ensure_ascii=False, indent=1), encoding="utf-8")
    report["زمن_التدريب_والتقييم_بالثواني"] = round(time.time() - t0, 1)
    (HERE / "metrics.json").write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding="utf-8")
    return report


if __name__ == "__main__":
    r = main()
    for k in ("الاختبار", "اختبار_المتانة"):
        d = r[k]
        print("\n==", k, "| الدقة الكلية:", d["الدقة_الكلية_في_السبب"])
        for row in d["لكل_سبب"]:
            print("  ", row)
        for kk in ("النموذج_بدون_بوابة", "النموذج_مع_البوابة", "محرّك_القواعد_اليدوي", "كل_نزول_خلل"):
            print(" ", kk, d[kk])
        for t, v in d["أثر_عتبة_الثقة"].items():
            print("   τ", t, v)
        for row in d["مصفوفة_الالتباس"]:
            print("  ", row)
    print(r["أهم_الخصائص"]); print("ثواني:", r["زمن_التدريب_والتقييم_بالثواني"])
