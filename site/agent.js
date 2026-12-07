// قبلك v6: the proactive agent. It watches the simulated network every tick, ignores normal jitter,
// and when something real happens it runs a case end to end: detect → analyse → decide → act → verify.
// Low-risk, reversible actions run on their own; network changes wait for a person to approve.
(function () {
  'use strict';
  const S = window.SIM;
  const OP = 'سما للاتصالات';                    // fictional operator for the demo
  const CALL_RATE = 0.2;                           // assumption: share of affected customers who would call
  const SAVE_RATE = 0.5;                           // assumption: share of at-risk customers kept by the fix
  const ar = (n, d = 0) => Number(n).toLocaleString('ar-SA', { maximumFractionDigits: d, minimumFractionDigits: d });
  const clock = (m) => { m = ((Math.round(m) % 1440) + 1440) % 1440; const h = Math.floor(m / 60), mm = m % 60; const h12 = h % 12 || 12; return ar(h12) + ':' + ar(mm).padStart(2, '٠') + (h < 12 ? ' ص' : ' م'); };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const STEP = 1250;

  const listeners = [];
  const A = {
    OP, CALL_RATE, SAVE_RATE, ar, clock,
    cases: [], ignored: 0, watching: false,
    kpi: { calls: 0, kept: 0, revenue: 0, auto: 0, approved: 0, minutes: [] },
    onChange(fn) { listeners.push(fn); },
  };
  const changed = () => listeners.forEach((f) => f());

  let seq = 0, gen = 0;
  function openCase(kind, title, place) {
    const c = { gen, id: 'C' + (++seq), ref: 'INC-' + (48210 + seq * 7), kind, title, place, status: 'open', start: S.state.minute, steps: [], approval: null };
    A.cases.unshift(c);
    changed();
    return c;
  }
  async function step(c, phase, text, extra) {
    if (c.gen !== gen) throw new Error('reset');
    c.steps.push(Object.assign({ phase, text, at: S.state.minute }, extra || {}));
    changed();
    await wait(STEP);
  }
  function close(c, summary) {
    c.status = 'done';
    c.summary = summary;
    c.end = S.state.minute;
    A.kpi.minutes.push(Math.max(1, c.end - c.start));
    changed();
  }

  // The customer-facing message. Written by Claude when the site has an API key, otherwise the template.
  async function compose(facts, template) {
    if (!window.BUS || !BUS.ai) return template;
    const prompt = `أنت وكيل خدمة عملاء استباقي لشركة اتصالات اسمها "${OP}". اكتب رسالة SMS واحدة للعميل باللهجة السعودية البيضاء المهذبة، أقل من 280 حرف، بدون مقدمات ولا علامات تنصيص، وتنتهي بـ "— ${OP}".
الحقائق (لا تضف شيئاً غيرها): ${facts}
مثال على النبرة: ${template}`;
    try {
      const r = await Promise.race([
        fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt }) }).then((x) => x.json()),
        wait(7000).then(() => ({})),
      ]);
      const t = (r && r.text || '').trim();
      return t && t.length < 420 ? t : template;
    } catch (e) { return template; }
  }
  async function notify(c, to, facts, template, actions) {
    const body = await compose(facts, template);
    if (c.gen !== gen) throw new Error('reset');
    BUS.send({ type: 'notify', to, caseId: c.id, title: OP, body, actions: actions || [] });
    A.lastPhone = { to, caseId: c.id, body, actions: actions || [], at: S.state.minute };
    changed();
    return body;
  }

  // ---------------- scenario 1: one customer's speed collapses ----------------
  async function caseSpeed() {
    const i = S.KHALED, cell = S.servingCell(i, S.state.minute), cellObj = S.CELLS[cell];
    const now = S.subThroughput(i, S.state.minute);
    S.state.khaledProfile = 1; const usual = Math.round(S.subThroughput(i, S.state.minute)); S.state.khaledProfile = 0.08;
    const c = openCase('speed', 'سرعة مشترك نزلت فجأة', cellObj.district);
    await step(c, 'رصد', `سرعة المشترك ••٤٤١٢ نزلت من ${ar(usual)} إلى ${ar(now)} ميجا (−${ar(Math.round(100 - (now / usual) * 100))}٪) خلال ١٠ دقائق. ما اشتكى.`, { tag: 'مؤشرات تجربة فقط' });
    const peers = Math.round(S.present(cell, S.state.minute));
    await step(c, 'تحليل', `البرج ${cellObj.code} في ${cellObj.district} يخدم ${ar(peers)} مشترك الحين، ومتوسط سرعتهم ${ar(Math.round(S.throughput(cell, S.state.minute)))} ميجا. البرج سليم.`);
    await step(c, 'تحليل', 'نفس الجهاز ونفس الشريحة، وما فيه عطل في منطقته.');
    await step(c, 'تحليل', 'تجدّدت باقته أمس ١١:٥٠ م، لكن ملف الجودة في الشبكة بقي على حد الباقة المنتهية (٨ ميجا). هذا هو السبب.', { strong: true });
    await step(c, 'تحليل', 'فحصت كل اللي جددوا أمس بين ١١ م و١ ص: ١٧٣ مشترك ثاني عندهم نفس الخلل، وما أحد منهم اشتكى للحين.', { strong: true });
    await step(c, 'قرار', 'إعادة تطبيق ملف الباقة الصحيح على ١٧٤ مشترك، وتعويض ٥ جيجا لكل واحد. الإجراء قليل الخطورة وينعكس، والتعويض تحت حد ١٠ جيجا: ينفّذه الوكيل بنفسه.', { auto: true });
    S.state.khaledProfile = 1;
    A.kpi.auto++;
    await step(c, 'تنفيذ', `نُفّذ عبر نظام التفعيل. بلاغ ${c.ref} لفريق الفوترة: خلل في ربط التجديد بملف الجودة.`);
    await notify(c, 'khaled',
      'سرعة إنترنت جوال العميل خالد نزلت من الصباح بسبب خلل عند الشركة بعد تجديد باقته، الشركة صلحته وأضافت له ٥ جيجا هدية، وما يحتاج يسوي شيء.',
      `هلا خالد، لاحظنا إن سرعة الإنترنت عندك نزلت من الصباح بسبب خلل عندنا بعد تجديد باقتك. صلّحناه وأضفنا لك ٥ جيجا هدية، وما تحتاج تسوي شي. — ${OP}`,
      ['شكراً 👍', 'المشكلة باقية']);
    await step(c, 'تنفيذ', 'وصلت رسالة لكل متأثر: وش صار، وإنه انحل، والتعويض.');
    await wait(2200);
    const back = Math.round(S.subThroughput(i, S.state.minute));
    await step(c, 'تحقق', `سرعة ••٤٤١٢ رجعت ${ar(back)} ميجا. ١٧١ من ١٧٣ رجعوا طبيعي، و٢ أجهزتهم مطفية: يعيد فحصهم أول ما يشتغلون.`);
    A.kpi.calls += Math.round(174 * CALL_RATE);
    close(c, `انحلت لـ١٧٤ مشترك قبل ما يتصل أحد. ${ar(Math.round(174 * CALL_RATE))} مكالمة ما صارت (تقدير).`);
  }

  // ---------------- scenario 2: a workplace with poor service on weekdays ----------------
  let ZONE = null;
  function zoneCells() { if (ZONE) return ZONE; const k = S.cellsIn('المركز المالي'); return (ZONE = k.concat(S.neighbours(k[0], 10).filter((x) => !k.includes(x) && S.CELLS[x].kind !== 'res')).slice(0, 6)); }
  async function caseZone() {
    const cells = zoneCells(), m = S.state.minute;
    const avgT = Math.round(cells.reduce((s, c) => s + S.throughput(c, m), 0) / cells.length);
    const avgL = Math.round(100 * cells.reduce((s, c) => s + S.load(c, m), 0) / cells.length);
    const subs = S.subsAt(cells, m);
    const atRisk = Math.round(S.workersIn(cells) * 0.12);
    const arpu = S.avgArpu();
    const revenue = atRisk * arpu * 12;
    const c = openCase('zone', 'ضعف الشبكة في مكان دوام', 'المركز المالي ومحيطه');
    await step(c, 'رصد', `${ar(cells.length)} أبراج في المركز المالي ومحيطه: الزحمة ${ar(avgL)}٪ من قدرتها، والسرعة نزلت إلى ${ar(avgT)} ميجا.`, { tag: 'بيانات مجمّعة بدون هوية' });
    await step(c, 'تحليل', 'النمط يتكرر كل أيام الدوام من أسبوعين، من ٨:٣٠ ص إلى ٤ م. قبلها كانت المنطقة طبيعية.', { spark: true });
    await step(c, 'تحليل', `في المنطقة وقت الدوام حوالي ${ar(subs)} مشترك.`);
    await step(c, 'تحليل', `${ar(atRisk)} منهم نزل استخدامهم للبيانات هنا أكثر من ٦٠٪ في أسبوعين، وهذي علامة إنهم صاروا يعتمدون على شبكة ثانية. الإيراد المهدد: ${ar(revenue)} ريال في السنة.`, { strong: true, tag: 'بيانات مجمّعة بدون هوية' });
    await step(c, 'تحليل', 'رتّبت مشاكل الشبكة المفتوحة حسب العملاء المهددين، مو حسب عدد الإنذارات:', {
      table: [
        ['المركز المالي', 4, atRisk, revenue],
        ['البطحاء', 11, 58, 58 * arpu * 12],
        ['السلي', 7, 31, 31 * arpu * 12],
      ],
    });
    c.status = 'await';
    c.approval = {
      who: 'مدير تشغيل الشبكة',
      text: 'تفعيل سعة إضافية مؤقتة على ٦ أبراج (+٨٠٪) من اليوم، وطلب خلية صغيرة دائمة لفريق التخطيط.',
      why: 'تعديل على الشبكة، فيحتاج موافقة شخص.',
    };
    await step(c, 'قرار', c.approval.text, { approval: true });
    await new Promise((res) => (c.approval.resolve = res));
    c.status = 'open';
    const who = c.approval.who;
    c.approval = null;
    A.kpi.approved++;
    cells.forEach((id) => (S.CELLS[id].boost = 1.8));
    await step(c, 'تنفيذ', `وافق ${who} الساعة ${clock(S.state.minute)}. تفعّلت السعة الإضافية على الأبراج.`);
    await notify(c, 'khaled',
      'العميل خالد يداوم في المركز المالي، والشبكة كانت بطيئة هناك وقت الدوام لأسبوعين، والشركة أضافت سعة للمنطقة من اليوم. هذا إشعار خدمة وليس تسويق.',
      `خالد، لاحظنا إن الشبكة كانت بطيئة وقت الدوام في المركز المالي الأسبوعين اللي فاتوا. أضفنا سعة للمنطقة من اليوم، وبتحس بالفرق في مكتبك. شكراً لصبرك. — ${OP}`,
      ['شكراً 👍']);
    await step(c, 'تنفيذ', 'إشعار خدمة (مو تسويق) للمشتركين اللي تأثروا في المنطقة.');
    await wait(1800);
    const m2 = S.state.minute;
    const t2 = Math.round(cells.reduce((s, x) => s + S.throughput(x, m2), 0) / cells.length);
    const l2 = Math.round(100 * cells.reduce((s, x) => s + S.load(x, m2), 0) / cells.length);
    await step(c, 'تحقق', `السرعة رجعت ${ar(t2)} ميجا، والزحمة ${ar(l2)}٪. يتابع استخدام المنطقة أسبوعين عشان يتأكد إن العملاء رجعوا.`);
    const kept = Math.round(atRisk * SAVE_RATE);
    A.kpi.kept += kept;
    A.kpi.revenue += kept * arpu * 12;
    A.kpi.calls += Math.round(atRisk * CALL_RATE);
    close(c, `${ar(kept)} عميل متوقع يبقون بدل ما يروحون للمنافس: ${ar(kept * arpu * 12)} ريال في السنة (تقدير).`);
  }

  // ---------------- scenario 3: a neighbourhood outage ----------------
  function outageCells() { const n = S.cellsIn('النرجس'); return [n[1], n[2], n[3]]; }
  async function caseOutage() {
    const cells = outageCells();
    const affected = Math.round(S.subsAt(cells, S.state.minute));
    const startAt = clock(S.state.minute);
    const eta = clock(S.state.minute + 135);
    const c = openCase('outage', 'انقطاع في حي', 'النرجس');
    await step(c, 'رصد', `٣ أبراج في النرجس وقفت عن نقل البيانات فجأة الساعة ${startAt}.`);
    await step(c, 'تحليل', 'الكهرباء في الموقع سليمة، ورابط الألياف اللي يغذي الموقع مقطوع. السبب المرجّح: قطع أثناء حفريات.', { strong: true });
    await step(c, 'تحليل', `المتأثرين الحين: ${ar(affected)} مشترك.`);
    await step(c, 'قرار', 'فتح بلاغ أولوية قصوى، وإبلاغ المتأثرين بالموعد المتوقع. إجراءات بدون خطورة: ينفّذها الوكيل بنفسه.', { auto: true });
    A.kpi.auto++;
    await step(c, 'تنفيذ', `بلاغ ${c.ref} لمركز التشغيل مع الموقع والسبب. الفريق الميداني بالطريق، والرجوع المتوقع ${eta}.`);
    await notify(c, 'khaled',
      `انقطاع في شبكة الجوال بحي النرجس من الساعة ${startAt} بسبب قطع في كيبل ألياف، الفريق في الطريق، والرجوع المتوقع ${eta}، وبنرسل له أول ما ترجع.`,
      `تنبيه: فيه انقطاع في الشبكة بحي النرجس من ${startAt} بسبب قطع في كيبل. فريقنا بالطريق، والرجوع المتوقع ${eta}. بنرسل لك أول ما ترجع. — ${OP}`);
    await step(c, 'تنفيذ', `وصل تنبيه لـ${ar(affected)} مشترك قبل ما يتصلون.`);
    c.status = 'await-fix';
    c.waitingFix = true;
    changed();
    await new Promise((res) => (c.fixed = res));
    c.status = 'open';
    c.waitingFix = false;
    cells.forEach((id) => (S.CELLS[id].fault = 1));
    await step(c, 'تحقق', `رجعت الخدمة الساعة ${clock(S.state.minute)}. الأبراج الثلاثة تنقل البيانات طبيعي.`);
    await notify(c, 'khaled',
      'الخدمة رجعت في حي النرجس، والشركة أضافت ١ جيجا اعتذار للعميل.',
      `رجعت الخدمة في النرجس ✅ نعتذر عن الانقطاع، وأضفنا لك ١ جيجا. — ${OP}`);
    await step(c, 'تنفيذ', 'رسالة رجوع الخدمة و١ جيجا اعتذار لكل متأثر.');
    A.kpi.calls += Math.round(affected * CALL_RATE);
    close(c, `${ar(Math.round(affected * CALL_RATE))} مكالمة ما صارت (تقدير): المتأثرين عرفوا السبب والموعد قبل ما يسألون.`);
  }

  // ---------------- monitoring ----------------
  const pending = { speed: 0, zone: 0, outage: 0 };
  const busy = { speed: false, zone: false, outage: false };
  const noisy = new Map();
  function run(kind, fn) { busy[kind] = true; fn().catch((e) => { if (e.message !== 'reset') console.error(e); }); }

  A.tick = function (m) {
    // Normal jitter: a cell dips for a moment and recovers. The agent notices and lets it go.
    if (Math.random() < 0.35) {
      const c = S.CELLS[Math.floor(Math.random() * S.CELLS.length)];
      if (c.fault === 1 && c.noise === 0) { c.noise = 0.35 + Math.random() * 0.3; noisy.set(c.id, 2 + Math.floor(Math.random() * 2)); }
    }
    noisy.forEach((left, id) => {
      if (left <= 1) { S.CELLS[id].noise = 0; noisy.delete(id); A.ignored++; } else noisy.set(id, left - 1);
    });
    // Scenario 1: Khaled's speed is far below his own normal while his cell is fine.
    if (!busy.speed && S.state.khaledProfile < 1) { if (++pending.speed >= 3) run('speed', caseSpeed); } else pending.speed = 0;
    // Scenario 2: the workplace cells stay congested.
    if (!busy.zone) {
      const zc = zoneCells();
      const sc = zc.reduce((s, c) => s + S.score(S.throughput(c, m)), 0) / zc.length;
      if (sc < 50) { if (++pending.zone >= 3) run('zone', caseZone); } else pending.zone = 0;
    }
    // Scenario 3: cells carry nothing.
    if (!busy.outage && outageCells().some((c) => S.CELLS[c].fault === 0)) { if (++pending.outage >= 2) run('outage', caseOutage); }
    else if (!busy.outage) pending.outage = 0;
  };

  // Scenario triggers (presenter buttons): they only break the network; the agent has to find it.
  A.trigger = function (k) {
    const st = S.state;
    if (k === 1 && !busy.speed) { if (st.minute > 9 * 60) st.minute = 7 * 60 + 55; st.khaledProfile = 0.08; }
    if (k === 2 && !busy.zone) { if (st.minute < 9 * 60) st.minute = 9 * 60 + 5; zoneCells().forEach((id) => (S.CELLS[id].demand = 3.4)); }
    if (k === 3 && !busy.outage) { if (st.minute < 19 * 60 + 30) st.minute = 19 * 60 + 40; outageCells().forEach((id) => (S.CELLS[id].fault = 0)); }
    changed();
  };
  A.approve = function (caseId) { const c = A.cases.find((x) => x.id === caseId); if (c && c.approval && c.approval.resolve) c.approval.resolve(); };
  A.restore = function (caseId) { const c = A.cases.find((x) => x.id === caseId); if (c && c.fixed) c.fixed(); };
  A.reply = function (msg) {
    const c = A.cases.find((x) => x.id === msg.caseId);
    if (!c) return;
    c.steps.push({ phase: 'العميل', text: msg.choice === 'المشكلة باقية' ? 'العميل ردّ: المشكلة باقية. الوكيل فتح فحص ثاني لجهازه.' : `العميل ردّ: «${msg.choice}»`, at: S.state.minute, reply: true });
    changed();
  };
  A.busy = busy;
  A.active = () => A.cases.some((c) => c.status !== 'done');
  A.zoneCells = zoneCells;
  A.outageCells = outageCells;
  A.reset = function () {
    gen++; A.cases = []; A.ignored = 0; A.lastPhone = null; seq = 0;
    A.kpi = { calls: 0, kept: 0, revenue: 0, auto: 0, approved: 0, minutes: [] };
    Object.keys(busy).forEach((k) => { busy[k] = false; pending[k] = 0; });
    noisy.clear();
    changed();
  };

  window.AGENT = A;
})();
