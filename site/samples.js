// قبلك v6: sample records in the shape an operator's systems already hold (xDR, PCRF, PM counters,
// OSS alarms, an anonymised aggregate). Network values come from the simulation, so they match the
// map and the agent's feed; system fields (profile names, alarm codes) are illustrative.
(function () {
  'use strict';
  const S = window.SIM;
  const A = () => window.AGENT;
  const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]).replace('.', '٫');
  const t = (m) => { m = ((m % 1440) + 1440) % 1440; return ar(String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')); };
  const code = (id) => S.CELLS[id].code;

  // The moment each case starts, as the presenter keys stage it.
  const AT = { speed: 8 * 60 + 2, zone: 9 * 60 + 5, outage: 19 * 60 + 40 };

  // Run fn on the network as it looked when a case began, then put everything back.
  function during(kind, fn) {
    const keep = S.CELLS.map((c) => [c.fault, c.boost, c.demand, c.noise]);
    const prof = S.state.khaledProfile;
    S.CELLS.forEach((c) => { c.fault = 1; c.boost = 1; c.demand = 1; c.noise = 0; });
    if (kind === 'zone') A().zoneCells().forEach((id) => (S.CELLS[id].demand = 3.4));
    if (kind === 'outage') A().outageCells().forEach((id) => (S.CELLS[id].fault = 0));
    try { return fn(); } finally {
      S.CELLS.forEach((c, i) => { [c.fault, c.boost, c.demand, c.noise] = keep[i]; });
      S.state.khaledProfile = prof;
    }
  }

  // ---------- 1. xDR: Khaled's data sessions ----------
  function xdr(start) {
    const m0 = start == null ? AT.speed : start;
    // The tower serving him when the agent caught it: the same tower the agent's feed names.
    const cell = S.servingCell(S.KHALED, m0);
    const at = () => cell;
    const base = during('speed', () => Math.round(S.throughput(cell, m0)));
    const speed = (dm, j) => base + j;
    const rows = [
      [t(m0 - 22), code(at(-22)), '5G NSA', 'AMBR-300M', ar(speed(-22, -3)), 'تصفح'],
      [t(m0 - 16), code(at(-16)), '5G NSA', 'AMBR-300M', ar(speed(-16, 1)), 'فيديو'],
      [t(m0 - 11), code(at(-11)), '5G NSA', 'AMBR-300M', ar(speed(-11, -2)), 'تصفح'],
      [t(m0 - 8), code(at(-8)), 'LTE', '—', '—', 'جلسة جديدة (إعادة اتصال)'],
      [t(m0 - 7), code(at(-7)), '5G NSA', 'AMBR-8M', ar(7), 'مكالمة فيديو'],
      [t(m0 - 4), code(at(-4)), '5G NSA', 'AMBR-8M', ar(6), 'مكالمة فيديو'],
      [t(m0 - 1), code(at(-1)), '5G NSA', 'AMBR-8M', ar(7), 'تصفح'],
    ];
    return {
      id: 'xdr', icon: 'pulse', title: 'جلسات المشترك ••٤٤١٢', sys: 'xDR من بوابة البيانات (PGW/UPF)', every: 'سجل لكل جلسة، لحظي',
      cols: [['الوقت', 'num'], ['البرج', 'code'], ['التقنية', 'code'], ['ملف الجودة', 'code'], ['ميجا', 'num'], ['الاستخدام', '']],
      rows, hit: [4],
      finding: 'بعد إعادة الاتصال الساعة ' + t(m0 - 8) + ' صارت جلساته على ملف AMBR-8M، والسرعة نزلت إلى ٧ ميجا. البرج اللي يخدمه يعطي غيره ~' + ar(base) + ' ميجا.',
    };
  }

  // ---------- 2. CRM / PCRF: Khaled's plan and the profile the network applies ----------
  function profile() {
    return {
      id: 'profile', icon: 'plan', title: 'ملف المشترك والباقة', sys: 'CRM للباقة، وPCRF للملف المطبّق في الشبكة', every: 'عند كل تغيير',
      cols: [['الحقل', ''], ['القيمة', ''], ['النظام', 'code']],
      rows: [
        ['المشترك', '••٤٤١٢ · شريحة مفوترة', 'CRM'],
        ['الباقة', 'شهرية ١٥٠ جيجا، سرعة حتى ٣٠٠ ميجا', 'CRM'],
        ['آخر تجديد', 'أمس ٢٣:٥٠ · مدفوع', 'BSS'],
        ['الملف المفروض', 'AMBR-300M', 'CRM'],
        ['الملف المطبّق الحين', 'AMBR-8M (حد الباقة المنتهية)', 'PCRF'],
        ['آخر تحديث للملف', 'قبل ٣٢ يوم', 'PCRF'],
        ['شكاوى مفتوحة', 'لا يوجد', 'CRM'],
      ],
      hit: [4],
      finding: 'الباقة تجدّدت، لكن ملف الجودة في الشبكة ما تحدّث. هذا السبب، والوكيل لقى ١٧٣ مشترك ثاني جدّدوا بنفس الساعة وعندهم نفس الخلل.',
    };
  }

  // ---------- 3. PM counters: per-cell load and speed every 15 minutes ----------
  function pmRow(id, m) {
    const c = S.CELLS[id];
    const down = c.fault === 0;
    return [t(m - (m % 15)), c.code, c.district,
      down ? '—' : ar(Math.round(100 * S.load(id, m))) + '٪',
      down ? ar(0) : ar(Math.round(S.present(id, m) * S.activity(m))),
      down ? ar(0) : ar(Math.round(S.throughput(id, m))),
      down ? ar(0) + '٪' : ar(100) + '٪'];
  }
  function pm(kind, start) {
    const out = {
      id: 'pm', icon: 'tower', title: 'عدادات الأبراج', sys: 'عدادات الأداء (PM) من نظام إدارة الشبكة', every: 'كل ١٥ دقيقة لكل برج',
      cols: [['الفترة', 'num'], ['البرج', 'code'], ['الحي', ''], ['الحمل', 'num'], ['مستخدمين نشطين', 'num'], ['متوسط ميجا', 'num'], ['التوفر', 'num']],
      rows: [], hit: [],
    };
    const add = (k, ids, hit) => during(k, () => ids.forEach((id) => { if (hit) out.hit.push(out.rows.length); out.rows.push(pmRow(id, AT[k])); }));
    if (kind === 'speed') {
      const home = S.servingCell(S.KHALED, start == null ? AT.speed : start);
      add('speed', [home], true);
      add('speed', S.neighbours(home, 3), false);
      out.finding = 'البرج اللي يخدم خالد ' + code(home) + ' سليم والمشتركين عليه سرعتهم طبيعية. يعني المشكلة في حسابه هو، مو في الشبكة.';
    } else if (kind === 'zone') {
      const z = A().zoneCells();
      add('zone', z, true);
      out.finding = 'أبراج المركز المالي ومحيطه شايلة أكثر من قدرتها وقت الدوام، والسرعة نازلة. والنمط يتكرر كل يوم دوام.';
    } else if (kind === 'outage') {
      const o = A().outageCells();
      add('outage', o, true);
      add('outage', S.cellsIn('النرجس').filter((x) => !o.includes(x)).slice(0, 3), false);
      out.finding = 'ثلاث أبراج في النرجس صفر مستخدمين وصفر توفر من نفس الدقيقة، والأبراج اللي جنبها شغالة.';
    } else {
      add('speed', [S.servingCell(S.KHALED, AT.speed)], false);
      add('zone', A().zoneCells().slice(0, 3), true);
      add('outage', A().outageCells().slice(0, 2), true);
      out.finding = 'نفس العدادات لكل الأبراج، كل ١٥ دقيقة. الوكيل يقارن كل برج بنفسه وبجيرانه، مو بحد ثابت.';
    }
    return out;
  }

  // ---------- 4. OSS alarms ----------
  function oss() {
    const o = A().outageCells().map(code);
    const m = AT.outage;
    return {
      id: 'oss', icon: 'alert', title: 'إنذارات الشبكة', sys: 'نظام الإنذارات (OSS/NMS)', every: 'لحظي',
      cols: [['الوقت', 'num'], ['الموقع', 'code'], ['الإنذار', 'code'], ['الخطورة', ''], ['الوصف', '']],
      rows: [
        [t(m - 28), 'RYD-140', 'HIGH_TEMP', 'منخفضة', 'حرارة غرفة المعدات ارتفعت، وانحلت لحالها بعد ٤ دقائق'],
        [t(m), o[0], 'S1_LINK_DOWN', 'حرجة', 'البرج فقد الاتصال بالشبكة الأساسية'],
        [t(m), o[1], 'S1_LINK_DOWN', 'حرجة', 'البرج فقد الاتصال بالشبكة الأساسية'],
        [t(m), o[2], 'S1_LINK_DOWN', 'حرجة', 'البرج فقد الاتصال بالشبكة الأساسية'],
        [t(m), 'TX-RING-N7', 'LOS', 'حرجة', 'فقد إشارة على حلقة الألياف اللي تغذي المواقع الثلاثة'],
        [t(m + 1), o[1], 'MAINS_OK', 'معلومة', 'الكهرباء في الموقع سليمة'],
      ],
      hit: [4],
      finding: 'ثلاث إنذارات منفصلة لها سبب واحد: فقد إشارة على حلقة ألياف واحدة، والكهرباء سليمة. يعني قطع كيبل، فيفتح بلاغ واحد مو ثلاثة.',
    };
  }

  // ---------- 5. Anonymised aggregate for the workplace zone ----------
  function aggregate() {
    const z = A().zoneCells();
    const workers = S.workersIn(z);
    const atRisk = Math.round(workers * 0.12);
    const gb = [1.92, 1.88, 1.95, 1.14, 0.74];
    const base = 1.92;
    const rows = gb.map((v, i) => [
      ['قبل ٤ أسابيع', 'قبل ٣ أسابيع', 'قبل أسبوعين', 'الأسبوع الماضي', 'هذا الأسبوع'][i],
      ar(Math.round(workers * (0.97 + i * 0.01))),
      ar(v.toFixed(2)),
      i < 3 ? '—' : '−' + ar(Math.round(100 * (1 - v / base))) + '٪',
      i < 3 ? ar(Math.round(atRisk * 0.08 * (i + 1))) : i === 3 ? ar(Math.round(atRisk * 0.55)) : ar(atRisk),
    ]);
    return {
      id: 'agg', icon: 'chart', title: 'نمط مجمّع للمنطقة', sys: 'تحليلات NWDAF، مجمّعة على مستوى البرج', every: 'يومي',
      private: true,
      cols: [['الفترة', ''], ['مشتركين وقت الدوام', 'num'], ['بيانات/يوم (جيجا)', 'num'], ['التغيّر', 'num'], ['نزل استخدامهم +٦٠٪', 'num']],
      rows, hit: [4],
      finding: ar(atRisk) + ' مشترك نزل استخدامهم في مكان الدوام أكثر من ٦٠٪ من أسبوعين، وهذي علامة إنهم صاروا يعتمدون على شبكة ثانية. الأرقام مجمّعة، وما فيها اسم أو رقم.',
    };
  }

  const SAMPLES = {
    AT, during, xdr, profile, pm, oss, aggregate,
    all: () => [xdr(), profile(), pm('all'), oss(), aggregate()],
    byCase(kind, start) {
      if (kind === 'speed') return [xdr(start), profile(), pm('speed', start)];
      if (kind === 'zone') return [pm('zone'), aggregate()];
      if (kind === 'outage') return [oss(), pm('outage')];
      return [];
    },
  };
  window.SAMPLES = SAMPLES;
})();
