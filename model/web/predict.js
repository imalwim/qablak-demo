/* نموذج قبلك (qablak-0.1): تشغيل النموذج وتفسير قراره في المتصفح، بدون خادم وبدون أي خدمة خارجية.
   يحتاج model.js قبله (window.QABLAK_MODEL).

   QModel.decide(readings)  -> { cause, causeKey, confidence, action, authority, review, tau, probabilities }
   QModel.explain(readings) -> ليش هذا القرار: مساهمة كل قراءة في درجة السبب، محسوبة من مسار القراءة داخل الأشجار نفسها
   QModel.rounds(readings)  -> ثقة النموذج في السبب بعد كل جولة تدريب (١ إلى ١٠٥)
   QModel.trace(readings, round) -> الأسئلة اللي سألتها شجرة واحدة فعلاً عن هذي القراءات
   QModel.card              -> بطاقة النموذج (الاسم، النوع، الأحجام)

   readings: كائن فيه الخصائص بأسمائها (QModel.features). القيمة الناقصة null أو غير موجودة.
   الأرقام داخل النصوص لاتينية؛ الواجهة تحوّلها بدالتها (ar). */
(function (root) {
  'use strict';
  function build(M) {
    const K = M.classes.length, F = M.features.length;
    const AUTH = { benign: 'لا إجراء', quota: 'لا إجراء', profile: 'ينفّذه الوكيل لحاله', congestion: 'يوقف عند مدير الشبكة', outage: 'ينفّذه الوكيل لحاله', device: 'يتحوّل لموظف' };
    const miss = (v) => v === null || v === undefined || v === '' || Number.isNaN(v);
    const vec = (readings) => M.features.map((f) => (miss(readings[f]) ? null : Number(readings[f])));
    const next = (t, i, x) => { const v = x[t.f[i]]; return miss(v) ? (t.m[i] ? t.l[i] : t.r[i]) : (v <= t.t[i] ? t.l[i] : t.r[i]); };
    function leaf(t, x) { let i = 0; while (t.f[i] !== -1) i = next(t, i, x); return t.v[i]; }
    function softmax(raw) { const mx = Math.max(...raw), e = raw.map((r) => Math.exp(r - mx)), s = e.reduce((a, b) => a + b, 0); return e.map((v) => v / s); }
    const argmax = (p) => { let i = 0; for (let k = 1; k < p.length; k++) if (p[k] > p[i]) i = k; return i; };

    function proba(readings) {
      const x = vec(readings), raw = M.base.slice();
      for (const it of M.trees) for (let k = 0; k < K; k++) raw[k] += leaf(it[k], x);
      return softmax(raw);
    }
    function decide(readings) {
      const p = proba(readings), i = argmax(p);
      const review = M.opFault.includes(i) && p[i] < M.tau;
      return {
        cause: M.labels[i], causeKey: M.classes[i], confidence: p[i], review, tau: M.tau,
        action: review ? 'مراجعة بشرية: الثقة دون العتبة' : M.actions[i],
        authority: review ? 'مراجعة بشرية' : AUTH[M.classes[i]],
        probabilities: M.labels.map((cause, k) => ({ cause, key: M.classes[k], p: p[k] })),
      };
    }

    // وصف القراءة بكلام عادي. هذا عرض فقط: الحدود هنا ما تدخل في قرار النموذج.
    const pct = (v) => Math.round(v * 100);
    const SAY = {
      thr_now: (v) => `سرعته الحين ${v} ميجا`,
      thr_base: (v) => `معدّله المعتاد ${v} ميجا`,
      thr_ratio: (v) => `سرعته ${pct(v)}٪ من معدّله`,
      thr_cv: (v) => (v < 0.2 ? 'السرعة ثابتة على سقف واحد، مثل حد مفروض' : 'السرعة تتذبذب، مثل الزحمة'),
      stall_rate: (v) => (v >= 0.15 ? 'تقطيع عالي' : v <= 0.01 ? 'ما فيه تقطيع' : 'تقطيع خفيف'),
      drop_rate: (v) => (v >= 0.08 ? 'الجلسات تنقطع' : 'الجلسات ما تنقطع'),
      rsrp_dbm: (v) => (v <= -110 ? 'الإشارة عنده ضعيفة' : 'الإشارة عنده كافية'),
      cell_thr_ratio: (v) => (v < 0.1 ? 'البرج شبه واقف' : v < 0.7 ? 'البرج كله أبطأ من عادته' : 'البرج يعطي سرعته المعتادة'),
      cell_load: (v) => (v >= 80 ? `البرج مزحوم (${Math.round(v)}٪)` : v <= 15 ? `البرج شبه فاضي (${Math.round(v)}٪)` : `حمل البرج عادي (${Math.round(v)}٪)`),
      cell_users_ratio: (v) => (v > 1.3 ? 'المتصلين بالبرج أكثر من المعتاد' : v < 0.5 ? 'المتصلين بالبرج أقل من المعتاد' : 'عدد المتصلين بالبرج عادي'),
      peers_ratio: (v) => (v < 0.7 ? 'الجيران أبطأ من عادتهم' : 'الجيران على سرعتهم'),
      peers_degraded_share: (v) => (v >= 0.4 ? `أغلب الجيران متأثرين (${pct(v)}٪)` : v <= 0.1 ? 'الجيران ما تأثروا' : `بعض الجيران متأثرين (${pct(v)}٪)`),
      plan_mbps: (v) => `باقته ${v} ميجا`,
      applied_ambr_mbps: (v, r) => (!miss(r.plan_mbps) && v < 0.5 * r.plan_mbps ? `الحد المطبّق في الشبكة ${v} ميجا، أقل من باقته` : 'الحد المطبّق في الشبكة مطابق لباقته'),
      hours_since_renewal: (v) => (v <= 36 ? `الباقة تجدّدت قبل ${Math.round(v)} ساعة` : 'ما فيه تجديد قريب'),
      quota_used_pct: (v) => (v >= 86 ? `الباقة خلصت أو قرّبت (${Math.round(v)}٪)` : `الباقة ما خلصت (${Math.round(v)}٪)`),
      device_change_recent: (v) => (v ? 'غيّر جهازه أو شريحته قريب' : 'نفس الجهاز ونفس الشريحة'),
      alarm_cell: (v) => (v ? 'فيه إنذار على البرج' : 'ما فيه إنذار على البرج'),
      alarm_backhaul: (v) => (v ? 'فيه إنذار على رابط التغذية' : 'ما فيه إنذار على رابط التغذية'),
      hour: (v) => `الساعة ${Math.round(v)}`,
      is_workday: (v) => (v ? 'يوم دوام' : 'يوم إجازة'),
      cell_business: (v) => (v ? 'البرج في منطقة أعمال' : 'البرج في حي سكني'),
    };
    function say(key, readings) {
      const v = readings[key];
      if (miss(v)) return `${M.featureLabels[M.features.indexOf(key)]}: القراءة ما وصلت`;
      return SAY[key] ? SAY[key](Number(v), readings) : `${M.featureLabels[M.features.indexOf(key)]}: ${v}`;
    }

    // مساهمة كل قراءة في درجة سبب واحد. نمشي مع القراءة في كل شجرة، وكل ما سألت الشجرة عن قراءة
    // نسجّل لها الفرق اللي سبّبه جوابها. مجموع المساهمات + الأساس = درجة السبب عند النموذج بالضبط.
    function contributions(x, k) {
      const c = new Array(F).fill(0);
      for (const it of M.trees) {
        const t = it[k]; let i = 0, prev = 0;
        while (t.f[i] !== -1) { const f = t.f[i], j = next(t, i, x); c[f] += t.v[j] - prev; prev = t.v[j]; i = j; }
      }
      return c;
    }
    function explain(readings, causeKey) {
      const d = decide(readings), x = vec(readings);
      const k = causeKey ? M.classes.indexOf(causeKey) : M.classes.indexOf(d.causeKey);
      const c = contributions(x, k), total = c.reduce((a, b) => a + Math.abs(b), 0) || 1;
      const items = c.map((push, f) => ({
        key: M.features[f], label: M.featureLabels[f], source: M.featureSource[f], sourceName: M.sources[M.featureSource[f]][0],
        value: x[f], text: say(M.features[f], readings), push, share: Math.abs(push) / total,
      })).sort((a, b) => Math.abs(b.push) - Math.abs(a.push));
      const bySource = Object.keys(M.sources).map((s) => ({
        source: s, name: M.sources[s][0], tag: M.sources[s][1],
        share: items.filter((i) => i.source === s).reduce((a, i) => a + i.share, 0),
      })).sort((a, b) => b.share - a.share);
      return {
        decision: d, cause: M.labels[k], causeKey: M.classes[k],
        base: M.base[k], score: M.base[k] + c.reduce((a, b) => a + b, 0),
        reasons: items,                                  // كل القراءات، الأقوى أولاً
        supports: items.filter((i) => i.push > 0),       // قراءات رجّحت هذا السبب
        against: items.filter((i) => i.push < 0),        // قراءات كانت ضده
        bySource,                                        // وزن كل مصدر بيانات في هذا القرار
      };
    }

    // ثقة النموذج في السبب النهائي بعد كل جولة: تبيّن إن القرار يتراكم من الأشجار، مو قاعدة واحدة.
    function rounds(readings) {
      const x = vec(readings), raw = M.base.slice(), out = [];
      const final = argmax(proba(readings));
      for (const it of M.trees) { for (let k = 0; k < K; k++) raw[k] += leaf(it[k], x); out.push(softmax(raw)[final]); }
      return { cause: M.labels[final], causeKey: M.classes[final], confidence: out };
    }

    // شجرة واحدة فعلية من النموذج: وش سألت عن هذي القراءات، ووش أضافت لدرجة السبب.
    function trace(readings, round, causeKey) {
      const x = vec(readings), r = Math.max(0, Math.min(M.trees.length - 1, (round || 1) - 1));
      const k = causeKey ? M.classes.indexOf(causeKey) : argmax(proba(readings));
      const t = M.trees[r][k], steps = []; let i = 0;
      while (t.f[i] !== -1) {
        const f = t.f[i], v = x[f], j = next(t, i, x);
        steps.push({ key: M.features[f], label: M.featureLabels[f], value: v, threshold: +t.t[i].toFixed(3), answer: miss(v) ? 'ناقصة' : (v <= t.t[i] ? 'نعم' : 'لا') });
        i = j;
      }
      return { round: r + 1, of: M.trees.length, cause: M.labels[k], causeKey: M.classes[k], steps, adds: t.v[i] };
    }

    return { card: M.card, features: M.features, featureLabels: M.featureLabels, sources: M.sources, classes: M.classes, labels: M.labels, tau: M.tau,
      proba, decide, explain, rounds, trace, say };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = build;
  else root.QModel = build(root.QABLAK_MODEL);
})(typeof window !== 'undefined' ? window : globalThis);
