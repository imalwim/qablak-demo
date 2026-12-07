"""قبلك — تصدير محرّك القرار للمتصفح.
يكتب web/model.js (النموذج) و web/model-data.js (حالات العرض وملخص الدقة).
شغّله بعد train_eval.py:  python3 export_web.py
"""
import json, pathlib, joblib
from generate_data import CLASSES, FEATURES
import train_eval as T

HERE = pathlib.Path(__file__).parent
WEB = HERE / "web"; WEB.mkdir(exist_ok=True)
m = joblib.load(HERE / "qablak_decision_model.joblib")
trees = []
for it in m._predictors:
    row = []
    for p in it:
        n = p.nodes; leaf = n["is_leaf"].astype(bool); R = range(len(n))
        row.append({"f": [-1 if leaf[i] else int(n["feature_idx"][i]) for i in R],
                    "t": [0 if leaf[i] else float(n["num_threshold"][i]) for i in R],
                    "l": [0 if leaf[i] else int(n["left"][i]) for i in R],
                    "r": [0 if leaf[i] else int(n["right"][i]) for i in R],
                    "m": [0 if leaf[i] else int(n["missing_go_to_left"][i]) for i in R],
                    "v": [round(float(n["value"][i]), 6) if leaf[i] else 0 for i in R]})
    trees.append(row)
model = {"features": FEATURES, "classes": CLASSES, "labels": [T.AR[c] for c in CLASSES],
         "actions": [T.ACTION[c] for c in CLASSES], "opFault": T.OP_FAULT, "tau": T.TAU,
         "base": [float(x) for x in m._baseline_prediction.ravel()], "trees": trees}
head = "/* قبلك: محرّك القرار. Gradient Boosting مدرَّب على بيانات محاكاة ومصدَّر من scikit-learn. يتولّد من export_web.py، لا تعدّله يدوياً. */\n"
(WEB / "model.js").write_text(head + "window.QABLAK_MODEL = " + json.dumps(model, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")

metrics = json.loads((HERE / "metrics.json").read_text(encoding="utf-8"))
cases = json.loads((HERE / "eval_cases.json").read_text(encoding="utf-8"))
def pick(d):
    keys = ("أعطال_التُقطت_تلقائياً", "الإنذار_الكاذب", "التعويض_الخاطئ", "نسبة_المراجعة_البشرية_من_كل_الحالات")
    return {k: d[k] for k in keys}
summary = {
    "train": metrics["الإعداد"]["حالات_التدريب"], "test": metrics["الإعداد"]["حالات_الاختبار"], "tau": T.TAU,
    "accuracy": metrics["الاختبار"]["الدقة_الكلية_في_السبب"],
    "perCause": metrics["الاختبار"]["لكل_سبب"],
    "test_rows": [["كل نزول = خلل", pick(metrics["الاختبار"]["كل_نزول_خلل"])],
                  ["محرّك قواعد يدوي بسيط", pick(metrics["الاختبار"]["محرّك_القواعد_اليدوي"])],
                  ["نموذج قبلك مع بوابة الثقة", pick(metrics["الاختبار"]["النموذج_مع_البوابة"])]],
    "shift_rows": [["محرّك قواعد يدوي بسيط", pick(metrics["اختبار_المتانة"]["محرّك_القواعد_اليدوي"])],
                   ["نموذج قبلك مع بوابة الثقة", pick(metrics["اختبار_المتانة"]["النموذج_مع_البوابة"])]],
    "note": "الأرقام على بيانات محاكاة، وهي سقف أعلى. الدقة على شبكة حقيقية تُقاس في مرحلة «القراءة فقط» مع المشغّل.",
}
khaled = {"thr_now": 7, "thr_base": 72, "thr_ratio": 0.097, "thr_cv": 0.08, "stall_rate": 0.05, "drop_rate": 0.01, "rsrp_dbm": -92,
          "cell_thr_ratio": 1.0, "cell_load": 55, "cell_users_ratio": 1.0, "peers_ratio": 1.0, "peers_degraded_share": 0.03,
          "plan_mbps": 300, "applied_ambr_mbps": 8, "hours_since_renewal": 8.2, "quota_used_pct": 1, "device_change_recent": 0,
          "alarm_cell": 0, "alarm_backhaul": 0, "hour": 8, "is_workday": 1, "cell_business": 1}
data = {"summary": summary, "khaled": khaled,
        "cases": [{"readings": c["القراءات"], "truth": c["السبب_الحقيقي"]} for c in cases]}
(WEB / "model-data.js").write_text("/* قبلك: حالات اختبار وملخص دقة محرّك القرار. يتولّد من export_web.py. */\nwindow.QABLAK_MODEL_DATA = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
print("تم: web/model.js", (WEB / "model.js").stat().st_size // 1024, "KB، web/model-data.js", (WEB / "model-data.js").stat().st_size // 1024, "KB")
