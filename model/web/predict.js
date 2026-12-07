/* قبلك: تشغيل محرّك القرار في المتصفح، بدون خادم وبدون أي خدمة خارجية.
   يحتاج model.js قبله (window.QABLAK_MODEL).
   QModel.decide(readings) -> { cause, causeKey, confidence, action, authority, review, probabilities }
   readings: كائن فيه الخصائص بأسمائها (QModel.features). القيمة الناقصة null أو غير موجودة. */
(function (root) {
  'use strict';
  function build(M) {
    const K = M.classes.length;
    const AUTH = { benign: 'لا إجراء', quota: 'لا إجراء', profile: 'ينفّذه الوكيل لحاله', congestion: 'يوقف عند مدير الشبكة', outage: 'ينفّذه الوكيل لحاله', device: 'يتحوّل لموظف' };
    function leaf(t, x) {
      let i = 0;
      while (t.f[i] !== -1) {
        const v = x[t.f[i]];
        i = (v === null || v === undefined || Number.isNaN(v)) ? (t.m[i] ? t.l[i] : t.r[i]) : (v <= t.t[i] ? t.l[i] : t.r[i]);
      }
      return t.v[i];
    }
    function proba(readings) {
      const x = M.features.map((f) => { const v = readings[f]; return (v === null || v === undefined || v === '') ? null : Number(v); });
      const raw = M.base.slice();
      for (const it of M.trees) for (let k = 0; k < K; k++) raw[k] += leaf(it[k], x);
      const mx = Math.max(...raw), e = raw.map((r) => Math.exp(r - mx)), s = e.reduce((a, b) => a + b, 0);
      return e.map((v) => v / s);
    }
    function decide(readings) {
      const p = proba(readings);
      let i = 0; for (let k = 1; k < K; k++) if (p[k] > p[i]) i = k;
      const review = M.opFault.includes(i) && p[i] < M.tau;
      return {
        cause: M.labels[i], causeKey: M.classes[i], confidence: p[i], review, tau: M.tau,
        action: review ? 'مراجعة بشرية: الثقة دون العتبة' : M.actions[i],
        authority: review ? 'مراجعة بشرية' : AUTH[M.classes[i]],
        probabilities: M.labels.map((cause, k) => ({ cause, key: M.classes[k], p: p[k] })),
      };
    }
    return { features: M.features, classes: M.classes, labels: M.labels, tau: M.tau, proba, decide };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = build;
  else root.QModel = build(root.QABLAK_MODEL);
})(typeof window !== 'undefined' ? window : globalThis);
