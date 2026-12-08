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
  // The model writes its reading descriptions with Latin digits; the UI shows Arabic ones.
  const arText = (t) => String(t).replace(/\d+(?:\.\d+)?/g, (m) => ar(+m, (m.split('.')[1] || '').length));
  // Confidence as people read it: never «١٠٠٪» for a model.
  const conf = (p) => (p >= 0.995 ? 'أكثر من ٩٩٪' : ar(Math.round(p * 100)) + '٪');
  const STEP = 1250;

  const listeners = [];
  const A = {
    OP, CALL_RATE, SAVE_RATE, ar, clock, arText, conf,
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
    const x = extra || {};
    c.steps.push(Object.assign({ phase, text, at: S.state.minute }, x));
    changed();
    await wait(x.ms || STEP);
    if (c.gen !== gen) throw new Error('reset');
  }
  function close(c, summary) {
    c.status = 'done';
    c.summary = (c.handoff ? 'عند موظف ومعه ملخص الحالة. ' : '') + summary;
    c.end = S.state.minute;
    A.kpi.minutes.push(Math.max(1, c.end - c.start));
    changed();
    // the next key that was pressed while this case ran gets its turn
    const g = gen;
    setTimeout(() => { if (g === gen) next(); }, 1500);
  }

  // The customer-facing message. Written by Claude when the site has an API key, otherwise the template.
  async function compose(facts, template) {
    if (!window.BUS || !BUS.ai) return template;
    const prompt = `أنت وكيل خدمة عملاء استباقي لشركة اتصالات اسمها "${OP}". اكتب رسالة SMS واحدة للعميل باللهجة السعودية البيضاء المهذبة، أقل من 300 حرف، بدون مقدمات ولا علامات تنصيص ولا أي رابط، وتنتهي بـ "— ${OP}".
إذا في الحقائق رقم بلاغ، اكتبه في الرسالة كما هو بالحروف اللاتينية بصيغة "رقم البلاغ: INC-00000".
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
    const body = facts ? await compose(facts, template) : template;
    if (c.gen !== gen) throw new Error('reset');
    BUS.send({ type: 'notify', to, caseId: c.id, title: OP, body, actions: actions || [] });
    A.lastPhone = { to, caseId: c.id, body, actions: actions || [], at: S.state.minute };
    changed();
    return body;
  }

  // ---------------- نموذج قبلك in the room ----------------
  // The trained model (see #model) reads this case's readings and gives its own verdict, with the readings that
  // carried it. null when the model hasn't loaded: the step is then left out, as before.
  function verdictFor(kind, overrides) {
    try {
      const D = window.QABLAK_MODEL_DATA;
      if (!window.QModel || !D || !D.room || !D.room[kind]) return null;
      return window.QModel.explain(Object.assign({}, D.room[kind], overrides || {}));
    } catch (e) { return null; }
  }
  async function modelStep(c, kind, overrides, lead) {
    const v = verdictFor(kind, overrides);
    if (!v) return;
    const top = v.supports.slice(0, 3).map((r) => arText(r.text)).join('، ');
    await step(c, 'تحليل', `نموذج قبلك: ${v.cause}، بثقة ${conf(v.decision.confidence)}. أقوى القراءات: ${top}.${lead ? ' ' + lead : ''}`, { model: kind, ms: 1400 });
  }
  const simHour = () => Math.floor(S.state.minute / 60);

  // ---------------- scenario 1: one customer's speed collapses ----------------
  async function caseSpeed() {
    const i = S.KHALED, cell = S.servingCell(i, S.state.minute), cellObj = S.CELLS[cell];
    const now = S.subThroughput(i, S.state.minute);
    S.state.khaledProfile = 1; const usual = Math.round(S.subThroughput(i, S.state.minute)); S.state.khaledProfile = 0.08;
    const c = openCase('speed', 'سرعة مشترك نزلت فجأة', cellObj.district);
    c.usual = usual;
    await step(c, 'رصد', `سرعة المشترك ••٤٤١٢ نزلت من ${ar(usual)} إلى ${ar(now)} ميجا (−${ar(Math.round(100 - (now / usual) * 100))}٪) خلال ١٠ دقائق. ما اشتكى.`, { tag: 'مؤشرات تجربة فقط' });
    const peers = Math.round(S.present(cell, S.state.minute));
    await step(c, 'تحليل', `البرج ${cellObj.code} في ${cellObj.district} يخدم ${ar(peers)} مشترك الحين، ومتوسط سرعتهم ${ar(Math.round(S.throughput(cell, S.state.minute)))} ميجا. البرج سليم.`);
    await step(c, 'تحليل', 'نفس الجهاز ونفس الشريحة، وما فيه عطل في منطقته.');
    await step(c, 'تحليل', 'تجدّدت باقته أمس ١١:٥٠ م، لكن ملف الجودة في الشبكة بقي على حد الباقة المنتهية (٨ ميجا). هذا هو السبب.', { strong: true });
    await step(c, 'تحليل', 'فحصت كل اللي جددوا أمس بين ١١ م و١ ص: ١٧٣ مشترك ثاني عندهم نفس الخلل، وما أحد منهم اشتكى للحين.', { strong: true });
    await modelStep(c, 'speed', { thr_now: now, thr_base: usual, thr_ratio: Math.min(1, now / usual) });
    c.brief = { cause: 'ملف الجودة بقي على حد الباقة المنتهية (٨ ميجا) بعد التجديد', action: 'إعادة تطبيق ملف الباقة الصحيح، على دفعتين', comp: '٥ جيجا' };
    await step(c, 'قرار', 'إعادة تطبيق ملف الباقة الصحيح على ١٧٤ مشترك على دفعتين، وتعويض ٥ جيجا لكل واحد. الإجراء قليل الخطورة وينعكس، والتعويض تحت حد ١٠ جيجا وتحت السقف الشهري لكل مشترك: ينفّذه الوكيل بنفسه.', { auto: true });
    A.kpi.auto++;
    S.state.khaledProfile = 1;
    await step(c, 'تنفيذ', 'الدفعة الأولى: ملف الباقة الصحيح على ١٠ مشتركين، منهم ••٤٤١٢.', { ms: 1000 });
    const first = Math.round(S.subThroughput(i, S.state.minute));
    await step(c, 'تحقق', `الدفعة الأولى رجعت طبيعية: ١٠ من ١٠، وسرعة ••٤٤١٢ صارت ${ar(first)} ميجا.`, { ms: 900 });
    await notify(c, 'khaled',
      `سرعة إنترنت جوال العميل خالد نزلت من الصباح بسبب خلل عند الشركة بعد تجديد باقته، الشركة صلحته وأضافت له ٥ جيجا هدية، وما يحتاج يسوي شيء. رقم البلاغ: ${c.ref}`,
      `هلا خالد، لاحظنا إن سرعة الإنترنت عندك نزلت من الصباح بسبب خلل عندنا بعد تجديد باقتك. صلّحناه وأضفنا لك ٥ جيجا هدية، وما تحتاج تسوي شي. رقم البلاغ: ${c.ref}. — ${OP}`,
      ['شكراً 👍', 'المشكلة باقية', 'أبي أكلم موظف']);
    await step(c, 'تنفيذ', `الدفعة الثانية: الباقي (١٦٤) عبر نظام التفعيل، ثم ٥ جيجا ورسالة لكل متأثر فيها رقم البلاغ. وبلاغ ${c.ref} لفريق الفوترة: خلل في ربط التجديد بملف الجودة.`);
    await wait(500);
    const back = Math.round(S.subThroughput(i, S.state.minute));
    await step(c, 'تحقق', `سرعة ••٤٤١٢ ثابتة على ${ar(back)} ميجا. ١٧١ من ١٧٣ رجعوا طبيعي، و٢ أجهزتهم مطفية: يعيد فحصهم أول ما يشتغلون.`);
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
    c.brief = { cause: 'زحمة وقت الدوام على ٦ أبراج في المركز المالي ومحيطه', action: 'سعة إضافية مؤقتة بموافقة مدير تشغيل الشبكة', comp: 'ما فيه' };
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
    await modelStep(c, 'zone', { hour: simHour() }, 'على قراءات مشترك من المتأثرين في المنطقة.');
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
      `العميل خالد يداوم في المركز المالي، والشبكة كانت بطيئة هناك وقت الدوام لأسبوعين، والشركة أضافت سعة للمنطقة من اليوم. هذا إشعار خدمة وليس تسويق. رقم البلاغ: ${c.ref}`,
      `خالد، لاحظنا إن الشبكة كانت بطيئة وقت الدوام في المركز المالي الأسبوعين اللي فاتوا. أضفنا سعة للمنطقة من اليوم، وبتحس بالفرق في مكتبك. رقم البلاغ: ${c.ref}. — ${OP}`,
      ['شكراً 👍', 'أبي أكلم موظف']);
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
    c.brief = { cause: 'قطع في رابط الألياف اللي يغذي ٣ أبراج في النرجس', action: `بلاغ أولوية قصوى للفريق الميداني، والرجوع المتوقع ${eta}`, comp: '١ جيجا بعد رجوع الخدمة' };
    await step(c, 'رصد', `٣ أبراج في النرجس وقفت عن نقل البيانات فجأة الساعة ${startAt}.`);
    await step(c, 'تحليل', 'الكهرباء في الموقع سليمة، ورابط الألياف اللي يغذي الموقع مقطوع. السبب المرجّح: قطع أثناء حفريات.', { strong: true });
    await step(c, 'تحليل', `المتأثرين الحين: ${ar(affected)} مشترك.`);
    await modelStep(c, 'outage', { hour: simHour() });
    await step(c, 'قرار', 'فتح بلاغ أولوية قصوى، وإبلاغ المتأثرين بالموعد المتوقع. إجراءات بدون خطورة: ينفّذها الوكيل بنفسه.', { auto: true });
    A.kpi.auto++;
    await step(c, 'تنفيذ', `بلاغ ${c.ref} لمركز التشغيل مع الموقع والسبب. الفريق الميداني بالطريق، والرجوع المتوقع ${eta}.`);
    await notify(c, 'khaled',
      `انقطاع في شبكة الجوال بحي النرجس من الساعة ${startAt} بسبب قطع في كيبل ألياف، الفريق في الطريق، والرجوع المتوقع ${eta}، وبنرسل له أول ما ترجع. رقم البلاغ: ${c.ref}`,
      `تنبيه: فيه انقطاع في الشبكة بحي النرجس من ${startAt} بسبب قطع في كيبل. فريقنا بالطريق، والرجوع المتوقع ${eta}. رقم البلاغ: ${c.ref}. بنرسل لك أول ما ترجع. — ${OP}`,
      ['أبي أكلم موظف']);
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
      `الخدمة رجعت في حي النرجس، والشركة أضافت ١ جيجا اعتذار للعميل. رقم البلاغ: ${c.ref}`,
      `رجعت الخدمة في النرجس ✅ نعتذر عن الانقطاع، وأضفنا لك ١ جيجا. رقم البلاغ: ${c.ref}. — ${OP}`);
    await step(c, 'تنفيذ', 'رسالة رجوع الخدمة و١ جيجا اعتذار لكل متأثر.');
    A.kpi.calls += Math.round(affected * CALL_RATE);
    close(c, `${ar(Math.round(affected * CALL_RATE))} مكالمة ما صارت (تقدير): المتأثرين عرفوا السبب والموعد قبل ما يسألون.`);
  }

  // ---------------- monitoring ----------------
  const pending = { speed: 0, zone: 0, outage: 0 };
  const busy = { speed: false, zone: false, outage: false };
  const noisy = new Map();
  function run(kind, fn) { busy[kind] = true; armed.delete(kind); fn().catch((e) => { if (e.message !== 'reset') console.error(e); }); }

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
  // One case at a time: case 2 moves the clock to working hours and case 3 cuts Khaled's home towers, so a key
  // pressed while another case is running waits its turn instead of changing the network under it.
  const KIND = { 1: 'speed', 2: 'zone', 3: 'outage' };
  const armed = new Set();   // broken, not yet detected
  A.queue = [];
  function fire(k) {
    const st = S.state;
    if (k === 1) { if (st.minute > 9 * 60) st.minute = 7 * 60 + 55; st.khaledProfile = 0.08; }
    if (k === 2) { if (st.minute < 9 * 60) st.minute = 9 * 60 + 5; zoneCells().forEach((id) => (S.CELLS[id].demand = 3.4)); }
    if (k === 3) { if (st.minute < 19 * 60 + 30) st.minute = 19 * 60 + 40; outageCells().forEach((id) => (S.CELLS[id].fault = 0)); }
    armed.add(KIND[k]);
  }
  function next() {
    if (A.active() || armed.size || !A.queue.length) return;
    fire(A.queue.shift());
    changed();
  }
  A.trigger = function (k) {
    const kind = KIND[k];
    if (!kind || busy[kind] || armed.has(kind) || A.queue.includes(k)) return;
    if (A.active() || armed.size) A.queue.push(k); else fire(k);
    changed();
  };
  A.waiting = (k) => armed.has(KIND[k]) || A.queue.includes(k);
  A.approve = function (caseId) { const c = A.cases.find((x) => x.id === caseId); if (c && c.approval && c.approval.resolve) c.approval.resolve(); };
  A.restore = function (caseId) { const c = A.cases.find((x) => x.id === caseId); if (c && c.fixed) c.fixed(); };
  // ---------------- the customer answers back ----------------
  // «المشكلة باقية» makes the agent read the line again; «أبي أكلم موظف», or a second «باقية», hands the case
  // to a person with everything they need. These flows start outside run(), so they catch 'reset' themselves.
  const STAFF = 'أبي أكلم موظف', STILL = 'المشكلة باقية';
  function lastReading(c) {
    const m = S.state.minute;
    if (c.kind === 'speed') return `${ar(Math.round(S.subThroughput(S.KHALED, m)))} ميجا الساعة ${clock(m)}`;
    if (c.kind === 'zone') { const z = zoneCells(); return `${ar(Math.round(z.reduce((a, x) => a + S.throughput(x, m), 0) / z.length))} ميجا متوسط المنطقة الساعة ${clock(m)}`; }
    const down = outageCells().filter((x) => S.CELLS[x].fault === 0).length;
    return down ? `${ar(down)} أبراج متوقفة الساعة ${clock(m)}` : `الأبراج الثلاثة شغّالة الساعة ${clock(m)}`;
  }
  async function handoff(c) {
    c.handoff = true;
    const b = c.brief || {};
    await step(c, 'تنفيذ', 'تحوّلت الحالة لموظف خدمة العملاء، ومعها ملخص يشوفه قبل ما يكلّم العميل:', {
      brief: [['رقم البلاغ', c.ref], ['السبب', b.cause || c.title], ['اللي تنفّذ', b.action || '—'], ['التعويض', b.comp || '—'], ['آخر قراءة', lastReading(c)]],
    });
    await notify(c, 'khaled', null,
      `حوّلنا طلبك لموظف، ومعه كل تفاصيل حالتك وما تحتاج تشرح من جديد. رقم البلاغ: ${c.ref}. — ${OP}`);
    await step(c, 'العميل', 'وصلت خالد رسالة التحويل. الحالة عند موظف.', { ms: 400 });
    if (c.status === 'done' && c.summary && c.summary.indexOf('عند موظف') !== 0) c.summary = 'عند موظف ومعه ملخص الحالة. ' + c.summary;
    changed();
  }
  async function recheck(c) {
    const i = S.KHALED, m = S.state.minute;
    const now = Math.round(S.subThroughput(i, m));
    // Compare with his own usual speed (taken when the case opened), not with his tower right now:
    // a congested tower is slow for everyone, and that is not «طبيعية» for him.
    const usual = c.usual || Math.round(S.throughput(S.servingCell(i, m), m));
    const ok = S.state.khaledProfile >= 1 && now >= usual * 0.6;
    await step(c, 'تحقق', `أعاد قراءة سرعة ••٤٤١٢ الحين: ${ar(now)} ميجا، ومعدّله المعتاد ${ar(usual)}. ${ok ? 'القراءة طبيعية.' : 'القراءة ما هي طبيعية.'}`, { strong: !ok });
    if (!ok) return handoff(c);
    await notify(c, 'khaled', null,
      `فحصنا خطك الحين: السرعة ${ar(now)} ميجا وهي طبيعية. إذا لسه تحس ببطء، نحوّلك لموظف ومعه كل التفاصيل. رقم البلاغ: ${c.ref}. — ${OP}`,
      ['تمام 👍', STAFF]);
    await step(c, 'تنفيذ', 'رسالة ثانية لخالد فيها القراءة الفعلية ورقم البلاغ.', { ms: 400 });
  }
  A.reply = function (msg) {
    const c = A.cases.find((x) => x.id === msg.caseId);
    if (!c || c.gen !== gen) return;
    const still = msg.choice === STILL, staff = msg.choice === STAFF;
    c.steps.push({ phase: 'العميل', text: still ? 'العميل ردّ إن المشكلة باقية.' : staff ? 'العميل طلب يكلّم موظف.' : `العميل ردّ: «${msg.choice}»`, at: S.state.minute, reply: true });
    changed();
    // One follow-up at a time per case, and nothing more once a person has it (many phones can answer the same case).
    if ((!still && !staff) || c.flow || c.handoff) return;
    const toStaff = staff || c.stillCount >= 1 || c.kind !== 'speed';
    if (still) c.stillCount = (c.stillCount || 0) + 1;
    c.flow = true;
    changed();
    (toStaff ? handoff(c) : recheck(c))
      .catch((e) => { if (e.message !== 'reset') console.error(e); })
      .finally(() => { c.flow = false; changed(); });
  };
  A.busy = busy;
  A.active = () => A.cases.some((c) => c.status !== 'done');
  A.verdictFor = verdictFor;
  A.zoneCells = zoneCells;
  A.outageCells = outageCells;
  A.reset = function () {
    gen++; A.cases = []; A.ignored = 0; A.lastPhone = null; seq = 0; A.queue = []; armed.clear();
    A.kpi = { calls: 0, kept: 0, revenue: 0, auto: 0, approved: 0, minutes: [] };
    Object.keys(busy).forEach((k) => { busy[k] = false; pending[k] = 0; });
    noisy.clear();
    changed();
  };

  window.AGENT = A;
})();
