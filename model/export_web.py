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
LR = float(m.learning_rate)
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
                    # v: قيمة كل عقدة. الورقة = مساهمتها الفعلية، والعقدة الداخلية = قيمتها × معدل التعلم (للتفسير فقط)
                    "v": [round(float(n["value"][i]) * (1.0 if leaf[i] else LR), 6) for i in R]})
    trees.append(row)
FEATURE_AR = {
    "thr_now": "السرعة الحالية (ميجا)", "thr_base": "معدّله المعتاد (ميجا)", "thr_ratio": "السرعة الحالية نسبةً لمعدّله",
    "thr_cv": "تذبذب السرعة", "stall_rate": "نسبة التقطيع", "rsrp_dbm": "قوة الإشارة (dBm)",
    "cell_thr_ratio": "سرعة البرج نسبةً لمعدّله", "cell_load": "حمل البرج ٪", "cell_users_ratio": "المتصلين بالبرج نسبةً للمعتاد",
    "peers_ratio": "سرعة الجيران نسبةً لمعدّلهم", "peers_degraded_share": "نسبة الجيران المتأثرين", "drop_rate": "نسبة انقطاع الجلسات",
    "plan_mbps": "سرعة الباقة (ميجا)", "applied_ambr_mbps": "الحد المطبّق فعلاً في الشبكة (ميجا)",
    "hours_since_renewal": "ساعات من تجديد الباقة", "quota_used_pct": "المستهلك من الباقة ٪", "device_change_recent": "تغيير جهاز أو شريحة قريب",
    "alarm_cell": "إنذار على البرج", "alarm_backhaul": "إنذار على رابط التغذية",
    "hour": "الساعة", "is_workday": "يوم دوام", "cell_business": "برج في منطقة أعمال"}
SOURCE_OF = {"xdr": ["thr_now", "thr_base", "thr_ratio", "thr_cv", "stall_rate", "rsrp_dbm"],
             "pm": ["cell_thr_ratio", "cell_load", "cell_users_ratio", "peers_ratio", "peers_degraded_share", "drop_rate"],
             "crm": ["plan_mbps", "applied_ambr_mbps", "hours_since_renewal", "quota_used_pct", "device_change_recent"],
             "oss": ["alarm_cell", "alarm_backhaul"], "ctx": ["hour", "is_workday", "cell_business"]}
SOURCES = {"xdr": ["جلسات المشترك", "xDR"], "pm": ["عدادات البرج", "PM"], "crm": ["ملف الباقة", "CRM · PCRF"],
           "oss": ["إنذارات الشبكة", "OSS"], "ctx": ["السياق", "الوقت والمكان"]}
assert sorted(sum(SOURCE_OF.values(), [])) == sorted(FEATURES) and set(FEATURE_AR) == set(FEATURES)
metrics0 = json.loads((HERE / "metrics.json").read_text(encoding="utf-8"))
CARD = {
    "name": "نموذج قبلك", "id": "qablak-0.1", "stage": "نموذج أولي (MVP)",
    "kind": "أشجار قرار معزَّزة (Gradient Boosting)", "kindShort": "تعلّم آلة على بيانات جدولية، مو نموذج لغوي",
    "library": "scikit-learn · HistGradientBoostingClassifier",
    "rounds": len(trees), "trees": len(trees) * len(CLASSES), "nodes": sum(len(t["f"]) for it in trees for t in it),
    "features": len(FEATURES), "classes": len(CLASSES),
    "trainRows": metrics0["الإعداد"]["حالات_التدريب"], "testRows": metrics0["الإعداد"]["حالات_الاختبار"],
    "trainSeconds": 20, "trainedOn": "جهاز عادي بدون كرت شاشة", "msPerDecision": 0.04,
    "data": "بيانات محاكاة بنفس شكل سجلات المشغّل (xDR, PM, CRM/PCRF, OSS)",
    "runs": "داخل المتصفح أو داخل بيئة المشغّل، بدون خادم وبدون إرسال بيانات لأي طرف",
    "llm": "النموذج اللغوي يكتب نص الرسالة فقط، وما يشارك في القرار",
}
model = {"card": CARD, "featureLabels": [FEATURE_AR[f] for f in FEATURES],
         "featureSource": [next(k for k, v in SOURCE_OF.items() if f in v) for f in FEATURES], "sources": SOURCES,
         "features": FEATURES, "classes": CLASSES, "labels": [T.AR[c] for c in CLASSES],
         "actions": [T.ACTION[c] for c in CLASSES], "opFault": T.OP_FAULT, "tau": T.TAU,
         "base": [float(x) for x in m._baseline_prediction.ravel()], "trees": trees}
head = "/* نموذج قبلك (qablak-0.1): محرّك القرار. Gradient Boosting مدرَّب على بيانات محاكاة ومصدَّر من scikit-learn. يتولّد من export_web.py، لا تعدّله يدوياً. */\n"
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
zone = {"thr_now": 21, "thr_base": 60, "thr_ratio": 0.35, "thr_cv": 0.42, "stall_rate": 0.07, "drop_rate": 0.03, "rsrp_dbm": -95,
        "cell_thr_ratio": 0.38, "cell_load": 93, "cell_users_ratio": 1.6, "peers_ratio": 0.38, "peers_degraded_share": 0.72,
        "plan_mbps": 300, "applied_ambr_mbps": 300, "hours_since_renewal": 300, "quota_used_pct": 40, "device_change_recent": 0,
        "alarm_cell": 0, "alarm_backhaul": 0, "hour": 9, "is_workday": 1, "cell_business": 1}
outage = {"thr_now": 0.6, "thr_base": 65, "thr_ratio": 0.01, "thr_cv": 0.9, "stall_rate": 0.6, "drop_rate": 0.8, "rsrp_dbm": -93,
          "cell_thr_ratio": 0.02, "cell_load": 4, "cell_users_ratio": 0.15, "peers_ratio": 0.03, "peers_degraded_share": 0.97,
          "plan_mbps": 200, "applied_ambr_mbps": 200, "hours_since_renewal": 200, "quota_used_pct": 35, "device_change_recent": 0,
          "alarm_cell": 1, "alarm_backhaul": 1, "hour": 14, "is_workday": 1, "cell_business": 0}
data = {"summary": summary, "khaled": khaled, "room": {"speed": khaled, "zone": zone, "outage": outage},
        "cases": [{"readings": c["القراءات"], "truth": c["السبب_الحقيقي"]} for c in cases]}
(WEB / "model-data.js").write_text("/* قبلك: حالات اختبار وملخص دقة محرّك القرار. يتولّد من export_web.py. */\nwindow.QABLAK_MODEL_DATA = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
print("تم: web/model.js", (WEB / "model.js").stat().st_size // 1024, "KB، web/model-data.js", (WEB / "model-data.js").stat().st_size // 1024, "KB")
