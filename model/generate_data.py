"""قبلك — مولّد بيانات محاكاة بنفس شكل بيانات المشغّلين.

كل صف = «حالة مرشّحة»: مشترك نزلت سرعته عن معدّله ثلاث نوافذ متتالية (كل نافذة 15 دقيقة).
الفرز الأول (هل نزلت السرعة وثبت النزول؟) قاعدة بسيطة تسبق النموذج. شغل النموذج هو السؤال الأصعب:
ليش نزلت؟ وهل هو خلل من المشغّل يستحق إصلاحاً ورسالة، أو شي ثاني؟

الخصائص، مجمّعة من مصادر المشغّل الأربعة:
  جلسات المشترك (xDR)   : thr_now, thr_base, thr_ratio, thr_cv, stall_rate, drop_rate, rsrp_dbm
  عدادات البرج (PM)     : cell_thr_ratio, cell_load, cell_users_ratio, peers_ratio, peers_degraded_share
  ملف الباقة (CRM/PCRF) : plan_mbps, applied_ambr_mbps, hours_since_renewal, quota_used_pct, device_change_recent
  إنذارات الشبكة (OSS)  : alarm_cell, alarm_backhaul

السبب الحقيقي مزروع من المولّد:
  0 benign      لا خلل: استخدام خفيف أو تذبذب طال قليلاً     -> لا إجراء
  1 profile     خلل ملف الباقة بعد التجديد                   -> إصلاح تلقائي + تعويض + رسالة
  2 congestion  ازدحام في البرج                              -> طلب موافقة مدير الشبكة + رسالة
  3 outage      انقطاع كامل أو جزئي (قطع ألياف/عطل)          -> بلاغ + رسالة بالموعد
  4 quota       خفض سرعة نظامي بعد انتهاء الباقة             -> لا إجراء (ليس خللاً)
  5 device      سبب من جهة العميل (تغطية داخلية/جهاز)        -> تحويل لموظف، بلا تعويض

الصعوبات المزروعة عمداً، لأنها موجودة في الواقع:
  - سرعة منخفضة لا تعني تجربة سيئة: مشترك يستخدم واتساب فقط سرعته «نازلة» وما عنده مشكلة.
  - قراءة ملف الباقة تجي ناقصة أو قديمة، وعداد الباقة متأخر أو غير متاح.
  - انقطاعات بلا إنذار، وانقطاع جزئي يشبه الازدحام.
  - برج مشغول طبيعياً يشبه برجاً مزدحماً، وإشارة ضعيفة صدفةً عند مشترك سليم.
`shift=True` يزيد هذه الصعوبات ويغيّر نسب الأسباب، لاختبار المتانة على بيانات تختلف عن بيانات التدريب.
"""
import numpy as np
import pandas as pd

CLASSES = ["benign", "profile", "congestion", "outage", "quota", "device"]
MIX = {"benign": 0.45, "profile": 0.05, "congestion": 0.18, "outage": 0.05, "quota": 0.12, "device": 0.15}
MIX_SHIFT = {"benign": 0.55, "profile": 0.03, "congestion": 0.14, "outage": 0.04, "quota": 0.12, "device": 0.12}

FEATURES = [
    "thr_now", "thr_base", "thr_ratio", "thr_cv", "stall_rate", "drop_rate", "rsrp_dbm",
    "cell_thr_ratio", "cell_load", "cell_users_ratio", "peers_ratio", "peers_degraded_share",
    "plan_mbps", "applied_ambr_mbps", "hours_since_renewal", "quota_used_pct", "device_change_recent",
    "alarm_cell", "alarm_backhaul", "hour", "is_workday", "cell_business",
]


def generate(n, seed, shift=False):
    rng = np.random.default_rng(seed)
    k = 1.5 if shift else 1.0                    # مضاعف ضجيج القياس
    p_pcrf_missing = 0.25 if shift else 0.10     # قراءة ملف الباقة ما وصلت
    p_pcrf_stale = 0.10 if shift else 0.05       # القراءة قديمة وتقول إن الملف سليم
    p_quota_missing = 0.20 if shift else 0.08    # عداد الباقة غير متاح
    p_quota_lag = 0.30 if shift else 0.15        # عداد الباقة متأخر
    p_silent = 0.40 if shift else 0.20           # انقطاع بدون إنذار

    mix = MIX_SHIFT if shift else MIX
    y = rng.choice(len(CLASSES), size=n, p=[mix[c] for c in CLASSES])
    is_ = {c: y == i for i, c in enumerate(CLASSES)}
    U, N, LN = rng.uniform, rng.normal, rng.lognormal

    def put(arr, mask, values):
        arr[mask] = values[mask]

    hour = rng.integers(0, 24, n)
    is_workday = (rng.random(n) < 5 / 7).astype(int)
    cell_business = (rng.random(n) < 0.3).astype(int)
    plan = rng.choice([50, 100, 300], size=n, p=[0.35, 0.4, 0.25]).astype(float)

    # سياق البرج الطبيعي: حمل حسب الساعة، وقد يكون مشغولاً بدون أثر على المشتركين
    work_peak = np.exp(-((hour - 12) ** 2) / 18)
    eve_peak = np.exp(-((hour - 21) ** 2) / 10)
    load = 28 + 45 * np.where(cell_business == 1, work_peak * (0.4 + 0.6 * is_workday), eve_peak) + N(0, 10, n)
    load = np.clip(load, 3, 92)
    cell_thr_ratio = LN(0, 0.15, n) * (1 - np.clip(load - 75, 0, None) / 120)
    peers_ratio = cell_thr_ratio * LN(0, 0.12, n)
    peers_bad = np.clip(np.abs(N(0.04, 0.04, n)) + np.clip(load - 75, 0, None) / 150, 0, 1)
    users_ratio = LN(0, 0.2, n)

    thr_base = np.clip(plan * U(0.18, 0.45, n) * (1 - load / 250) * LN(0, 0.1, n), 3, None)
    thr_ratio = U(0.1, 0.6, n)
    thr_cv = U(0.3, 0.9, n)
    stall = np.abs(N(0.005, 0.005, n))
    drop = np.abs(N(0.01, 0.01, n))
    rsrp = N(-97, 9, n)
    ambr = plan.copy()
    renew_h = U(0, 30 * 24, n)
    quota = rng.beta(2, 2.2, n) * 98
    dev_change = (rng.random(n) < 0.03).astype(int)
    alarm_cell = (rng.random(n) < 0.006).astype(int)      # إنذارات عابرة بلا أثر
    alarm_bh = (rng.random(n) < 0.002).astype(int)

    # --- لا خلل (ب): تذبذب طال قليلاً ثم يتعافى لحاله
    m = is_["benign"] & (rng.random(n) < 0.3)
    put(thr_ratio, m, U(0.3, 0.6, n)); put(stall, m, np.abs(N(0.02, 0.015, n))); put(thr_cv, m, U(0.2, 0.7, n))

    # --- سبب من جهة العميل
    m = is_["device"]
    put(thr_ratio, m, U(0.12, 0.55, n)); put(stall, m, np.abs(N(0.07, 0.04, n)))
    put(drop, m, np.abs(N(0.06, 0.04, n))); put(thr_cv, m, U(0.25, 0.8, n))
    weak = m & (rng.random(n) < 0.7)
    put(rsrp, weak, N(-116, 4, n))
    dev_change[m & ~weak & (rng.random(n) < 0.55)] = 1     # جهاز جديد أو معطوب والإشارة سليمة

    # --- خفض نظامي بعد انتهاء الباقة
    m = is_["quota"]
    qcap = rng.choice([0.5, 1.0, 2.0], n)
    put(ambr, m, qcap)
    put(thr_ratio, m, qcap * U(0.8, 0.98, n) / thr_base)
    put(thr_cv, m, U(0.03, 0.15, n)); put(stall, m, np.abs(N(0.05, 0.03, n)))
    put(quota, m, np.where(rng.random(n) < p_quota_lag, U(86, 100, n), U(100, 104, n)))
    put(renew_h, m, U(5 * 24, 30 * 24, n))

    # --- خلل ملف الباقة: السرعة مقيّدة عند حد قديم
    m = is_["profile"]
    pcap = np.minimum(rng.choice([2.0, 4.0, 8.0, 16.0], n, p=[0.15, 0.3, 0.4, 0.15]), (thr_base * 0.45).round(1))
    put(ambr, m, pcap)
    put(thr_ratio, m, pcap * U(0.8, 0.97, n) / thr_base)
    put(thr_cv, m, U(0.03, 0.18, n)); put(stall, m, np.abs(N(0.05, 0.035, n)))
    recent = rng.random(n) < 0.85                           # 15% خلل غير مرتبط بتجديد قريب
    put(renew_h, m, np.where(recent, U(0.2, 36, n), U(36, 30 * 24, n)))
    put(quota, m, np.where(recent, U(0, 12, n), rng.beta(2, 2.2, n) * 95))

    # --- ازدحام: شدّته متصلة، والخفيف منه يشبه برجاً مشغولاً طبيعياً
    m = is_["congestion"]
    c = U(0.25, 0.7, n)
    put(cell_thr_ratio, m, c)
    put(load, m, np.clip(70 + 30 * (1 - c) + N(0, 6, n), 60, 100))
    put(peers_ratio, m, c * LN(0, 0.2, n))
    put(peers_bad, m, np.clip(1.05 - c + N(0, 0.15, n), 0.05, 1))
    put(users_ratio, m, LN(0.45, 0.25, n))
    put(thr_ratio, m, np.clip(c * LN(0, 0.25, n), 0.05, 0.62))
    put(thr_cv, m, U(0.2, 0.6, n)); put(stall, m, np.abs(N(0.06, 0.035, n))); put(drop, m, np.abs(N(0.03, 0.02, n)))
    put(rsrp, m & (rng.random(n) < 0.05), N(-113, 4, n))    # بعضهم إشارته ضعيفة أيضاً
    # مشترك منتهية باقته وموجود في برج مزدحم: يبقى سببه «خفض نظامي»
    mq = is_["quota"] & (rng.random(n) < 0.06)
    put(cell_thr_ratio, mq, U(0.3, 0.65, n)); put(load, mq, U(82, 100, n)); put(peers_bad, mq, U(0.4, 0.9, n))
    put(peers_ratio, mq, U(0.3, 0.65, n))

    # --- انقطاع: كامل (70%) أو جزئي (30%) يشبه الازدحام لكن الحمل منخفض
    m = is_["outage"]
    full = m & (rng.random(n) < 0.7)
    part = m & ~full
    put(thr_ratio, full, U(0.0, 0.06, n)); put(cell_thr_ratio, full, U(0.0, 0.08, n)); put(peers_ratio, full, U(0.0, 0.1, n))
    put(users_ratio, full, U(0.02, 0.4, n)); put(load, full, U(0, 12, n)); put(drop, full, U(0.35, 0.95, n))
    put(peers_bad, full, U(0.85, 1.0, n)); put(stall, full, U(0.2, 0.8, n)); put(thr_cv, full, U(0.5, 1.5, n))
    pc = U(0.1, 0.4, n)
    put(thr_ratio, part, np.clip(pc * LN(0, 0.3, n), 0.02, 0.6)); put(cell_thr_ratio, part, pc); put(peers_ratio, part, pc * LN(0, 0.2, n))
    put(users_ratio, part, LN(-0.1, 0.25, n)); put(load, part, U(5, 45, n)); put(drop, part, U(0.08, 0.4, n))
    put(peers_bad, part, np.clip(1.0 - pc + N(0, 0.15, n), 0.1, 1)); put(stall, part, np.abs(N(0.12, 0.06, n)))
    alarm_cell[full & (rng.random(n) > p_silent)] = 1
    alarm_cell[part & (rng.random(n) < 0.5 * (1 - p_silent / 2))] = 1
    alarm_bh[m & (alarm_cell == 1) & (rng.random(n) < 0.7)] = 1

    # --- القياس: كل قراءة فيها ضجيج
    thr_now = np.clip(thr_base * thr_ratio * LN(0, 0.06 * k, n), 0, None)
    thr_base_obs = thr_base * LN(0, 0.10 * k, n)
    thr_ratio_obs = thr_now / thr_base_obs
    thr_cv_obs = np.clip(thr_cv * LN(0, 0.25 * k, n), 0.01, None)
    stall_obs = np.clip(stall * LN(0, 0.3 * k, n) + N(0, 0.004 * k, n), 0, None)
    rsrp_obs = rsrp + N(0, 2.5 * k, n)
    cell_ratio_obs = np.clip(cell_thr_ratio * LN(0, 0.08 * k, n), 0, None)
    peers_ratio_obs = np.clip(peers_ratio * LN(0, 0.10 * k, n), 0, None)
    peers_bad_obs = np.clip(peers_bad + N(0, 0.05 * k, n), 0, 1)
    load_obs = np.clip(load + N(0, 3 * k, n), 0, 100)

    # --- عيوب قراءة ملف الباقة وعداد الباقة
    ambr_obs = ambr.copy()
    stale = is_["profile"] & (rng.random(n) < p_pcrf_stale)
    ambr_obs[stale] = plan[stale]                           # القراءة تقول سليم والتنفيذ غلط
    lag_low = ~is_["profile"] & ~is_["quota"] & (rng.random(n) < 0.015)
    ambr_obs[lag_low] = rng.choice([4.0, 8.0, 16.0], n)[lag_low]   # العكس: قراءة منخفضة والملف سليم
    ambr_obs[rng.random(n) < p_pcrf_missing] = np.nan
    quota_obs = quota.copy()
    quota_obs[rng.random(n) < p_quota_missing] = np.nan
    renew_obs = renew_h.copy()
    renew_obs[rng.random(n) < 0.05] = np.nan

    return pd.DataFrame({
        "thr_now": thr_now.round(2), "thr_base": thr_base_obs.round(2), "thr_ratio": thr_ratio_obs.round(3),
        "thr_cv": thr_cv_obs.round(3), "stall_rate": stall_obs.round(4), "drop_rate": drop.round(3), "rsrp_dbm": rsrp_obs.round(1),
        "cell_thr_ratio": cell_ratio_obs.round(3), "cell_load": load_obs.round(1), "cell_users_ratio": users_ratio.round(2),
        "peers_ratio": peers_ratio_obs.round(3), "peers_degraded_share": peers_bad_obs.round(3),
        "plan_mbps": plan, "applied_ambr_mbps": ambr_obs, "hours_since_renewal": renew_obs.round(1),
        "quota_used_pct": quota_obs.round(1), "device_change_recent": dev_change,
        "alarm_cell": alarm_cell, "alarm_backhaul": alarm_bh,
        "hour": hour, "is_workday": is_workday, "cell_business": cell_business,
        "label": y,
    })


if __name__ == "__main__":
    import pathlib
    out = pathlib.Path(__file__).parent / "data"
    out.mkdir(exist_ok=True)
    generate(200_000, seed=11).to_csv(out / "train.csv", index=False)
    generate(60_000, seed=22).to_csv(out / "test.csv", index=False)
    generate(60_000, seed=33, shift=True).to_csv(out / "test_shifted.csv", index=False)
    print("تم: data/train.csv (200 ألف حالة)، data/test.csv (60 ألف)، data/test_shifted.csv (60 ألف)")
