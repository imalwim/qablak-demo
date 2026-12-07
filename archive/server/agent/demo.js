// Demo mode: a scripted agent that runs the same tools in a fixed, safe order.
// It needs no internet and no API key, so the stage demo can never fail on a bad connection.
const store = require('../store');
const { runTool, slotText, both } = require('./tools');

const STEP_DELAY_MS = Number(process.env.QABLAK_STEP_DELAY_MS || 1100);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function say(caseId, text) {
  store.addMessage(caseId, 'agent', text);
}

async function runCase(caseId) {
  const c = store.getCase(caseId);
  const name = c.tenantName;

  await sleep(STEP_DELAY_MS);
  const lease = await runTool(caseId, 'verify_lease', { lease_id: c.leaseId });
  if (!lease.ok) {
    c.status = 'needs_review';
    say(caseId, both((l) => (l === 'ar' ? 'ما لقيت عقد ساري بهالرقم. تأكد من توثيق العقد في إيجار وارجع لي.' : 'I couldn’t find an active lease with that number. Please check it’s documented on Ejar.')));
    return;
  }

  await sleep(STEP_DELAY_MS);
  const port = await runTool(caseId, 'get_port_status', { unit_id: c.unitId });

  if (port.status === 'free') {
    await sleep(STEP_DELAY_MS);
    await runTool(caseId, 'release_port', { unit_id: c.unitId, lease_id: c.leaseId });
  } else {
    await sleep(STEP_DELAY_MS);
    const history = await runTool(caseId, 'get_unit_lease_history', { unit_id: c.unitId });
    if (history.other_active_leases_on_unit > 0) {
      await sleep(STEP_DELAY_MS);
      const refused = await runTool(caseId, 'release_port', { unit_id: c.unitId, lease_id: c.leaseId });
      await runTool(caseId, 'escalate_to_human', { reason: refused.reason || 'Another active lease exists on the unit.' });
      say(caseId, both((l) => (l === 'ar'
        ? `${name}، لقيت عقد ساري ثاني على نفس الشقة باسم شخص آخر، فما أقدر أحرر المنفذ تلقائيًا حفاظًا على حقه وحقك. حولت طلبك لموظف يراجعه خلال يوم عمل، ورقم طلبك ${c.id}. ما يحتاج تتصل، بيوصلك التحديث هنا.`
        : `${name}, there’s another active lease on this flat in someone else’s name, so I can’t release the port automatically. That protects both of you. I’ve passed your request to a person who will review it within one working day. Your case number is ${c.id}, and updates will come here, no need to call.`)));
      return;
    }
    await sleep(STEP_DELAY_MS);
    const released = await runTool(caseId, 'release_port', { unit_id: c.unitId, lease_id: c.leaseId });
    if (released.ok && released.previous_account_id) {
      await sleep(STEP_DELAY_MS);
      await runTool(caseId, 'notify_previous_tenant', { account_id: released.previous_account_id });
    }
  }

  await sleep(STEP_DELAY_MS);
  say(caseId, both((l) => (l === 'ar'
    ? 'منفذك صار جاهز. باقي بس موافقة المالك على دخول الفني لغرفة الاتصالات، وأرسلت له طلب في إيجار.'
    : 'Your port is ready. The only thing left is the landlord’s OK for the technician to enter the telecom room, and I’ve sent the request through Ejar.')));
  const approval = await runTool(caseId, 'request_landlord_approval', { unit_id: c.unitId });
  if (!approval.ok) return; // the demo was reset while waiting
  if (approval.status === 'declined') {
    await runTool(caseId, 'escalate_to_human', { reason: 'The landlord declined technician access to the telecom room.' });
    say(caseId, both((l) => (l === 'ar'
      ? `${name}، المالك ما وافق على دخول الفني هالمرة. منفذك محجوز لك وما راح يروح لأحد، وحولت طلبك ${c.id} لموظف يتفاهم مع المالك على وقت يناسبه. بيوصلك التحديث هنا.`
      : `${name}, the landlord didn’t approve the technician’s visit this time. Your port stays reserved for you, and I’ve passed case ${c.id} to a person who will agree a time with the landlord. Updates will come here.`)));
    return;
  }

  await sleep(STEP_DELAY_MS);
  const slots = await runTool(caseId, 'get_available_slots', { from_date: lease.move_in, count: 3 });
  const first = slots.slots[0];
  const booked = await runTool(caseId, 'book_technician', { date: first.date, window: first.window });

  await sleep(600);
  const portLine = port.status === 'free'
    ? { ar: 'منفذ شقتك كان فاضي وحجزناه لك', en: 'Your flat’s port was free, and it’s now reserved for you' }
    : { ar: 'منفذ شقتك كان محجوز باسم الساكن السابق، وحررناه لك. فواتيره باقية عليه، مو عليك', en: 'Your flat’s port was held by the previous tenant’s account. We released it, and their bills stay with them, not you' };
  say(caseId, both((l) => (l === 'ar'
    ? `تم يا ${name}، كل شي جاهز:\n• تأكدنا من عقدك في إيجار\n• ${portLine.ar}\n• المالك وافق على دخول غرفة الاتصالات\n• الفني بيجيك ${slotText(booked.date, booked.window, 'ar')}\nتبي تغير الموعد أو عندك سؤال؟ أنا هنا.`
    : `All set, ${name}:\n• Your lease is confirmed on Ejar\n• ${portLine.en}\n• The landlord approved access to the telecom room\n• The technician comes ${slotText(booked.date, booked.window, 'en')}\nWant a different time, or have a question? I’m here.`)));
}

// ---------- Chat ----------
const has = (text, words) => words.some((w) => text.includes(w));
const DIGITS = { '١': '1', '٢': '2', '٣': '3' };

async function chat(caseId, text) {
  const c = store.getCase(caseId);
  const t = text.toLowerCase().trim();
  const pick = (DIGITS[t] || t).match(/^[123]$/);

  if (pick && c.pendingSlotOptions) {
    const opt = c.pendingSlotOptions[Number(pick[0]) - 1];
    c.pendingSlotOptions = null;
    const res = await runTool(caseId, 'reschedule_technician', { date: opt.date, window: opt.window });
    if (res.ok) {
      say(caseId, both((l) => (l === 'ar' ? `تم، غيرت الموعد إلى ${slotText(opt.date, opt.window, 'ar')}. الفني بيتصل عليك قبل ما يوصل بنص ساعة.` : `Done. Your visit is now ${slotText(opt.date, opt.window, 'en')}. The technician will call 30 minutes before arriving.`)));
    } else {
      say(caseId, both((l) => (l === 'ar' ? 'للأسف هالموعد انحجز قبل شوي. تبي أعرض عليك مواعيد ثانية؟' : 'Sorry, that window was just taken. Shall I show you other times?')));
    }
    return;
  }

  if (has(t, ['أغير', 'اغير', 'تغيير', 'غير الموعد', 'موعد ثاني', 'وقت ثاني', 'يناسبني', 'reschedule', 'change', 'another time', 'different time'])) {
    if (!c.technician) {
      say(caseId, both((l) => (l === 'ar' ? 'ما انحجز موعد للحين، أول ما يجهز المنفذ أحجز لك.' : 'No visit is booked yet. I’ll book one as soon as the port is ready.')));
      return;
    }
    const lease = require('../services/ejar').getLease(c.leaseId);
    const res = await runTool(caseId, 'get_available_slots', { from_date: lease.start, count: 4 });
    const options = res.slots.filter((s) => !(s.date === c.technician.date && s.window === c.technician.window)).slice(0, 3);
    c.pendingSlotOptions = options;
    say(caseId, both((l) => {
      const lines = options.map((o, i) => `${i + 1}. ${slotText(o.date, o.window, l)}`).join('\n');
      return l === 'ar' ? `أكيد، هذي أقرب المواعيد المتاحة:\n${lines}\nاكتب رقم الموعد اللي يناسبك.` : `Sure, here are the nearest free windows:\n${lines}\nReply with the number that suits you.`;
    }));
    return;
  }

  if (has(t, ['فاتور', 'دين', 'الساكن', 'السابق', 'bill', 'debt', 'previous', 'owe'])) {
    say(caseId, both((l) => (l === 'ar'
      ? 'لا تشيل هم، فواتير الساكن السابق باقية على حسابه هو، وما لها أي علاقة فيك ولا في اشتراكك.'
      : 'Don’t worry: the previous tenant’s bills stay on their own account. They have nothing to do with you or your subscription.')));
    return;
  }

  if (has(t, ['كم', 'سعر', 'تكلف', 'رسوم', 'cost', 'price', 'fee', 'pay'])) {
    say(caseId, both((l) => (l === 'ar'
      ? 'تحرير المنفذ وزيارة الفني بدون أي رسوم إضافية. تدفع بس باقة الإنترنت اللي تختارها.'
      : 'Releasing the port and the technician visit cost nothing extra. You only pay for the plan you choose.')));
    return;
  }

  if (has(t, ['موظف', 'شخص', 'بشري', 'human', 'person', 'agent', 'staff'])) {
    await runTool(caseId, 'escalate_to_human', { reason: 'Tenant asked for a person.' });
    say(caseId, both((l) => (l === 'ar' ? `أبشر، حولتك لموظف ومعه كل تفاصيل طلبك ${c.id}، فما بتحتاج تعيد شي.` : `Of course. I’ve passed you to a person, with everything on case ${c.id}, so you won’t need to repeat anything.`)));
    return;
  }

  if (has(t, ['وين', 'وش صار', 'حالة', 'متى', 'status', 'where', 'when', 'update'])) {
    const status = await runTool(caseId, 'get_case_status', {});
    say(caseId, both((l) => {
      if (c.status === 'needs_review') return l === 'ar' ? `طلبك ${c.id} عند موظف للمراجعة، وبيوصلك التحديث هنا خلال يوم عمل.` : `Case ${c.id} is with a person for review. You’ll get an update here within one working day.`;
      if (c.status === 'online') return l === 'ar' ? 'الإنترنت شغال عندك. مبروك البيت الجديد!' : 'Your internet is live. Enjoy the new home!';
      if (status.technician) return l === 'ar' ? `كل شي ماشي: المنفذ جاهز والفني بيجيك ${slotText(status.technician.date, status.technician.window, 'ar')}.` : `Everything’s on track: the port is ready and the technician comes ${slotText(status.technician.date, status.technician.window, 'en')}.`;
      return l === 'ar' ? 'أشتغل على طلبك الحين، وبتشوف كل خطوة في شاشة التتبع.' : 'I’m working on it now. You can follow each step on the tracker.';
    }));
    return;
  }

  if (has(t, ['هلا', 'السلام', 'مرحب', 'hi', 'hello', 'hey'])) {
    say(caseId, both((l) => (l === 'ar' ? `هلا والله ${c.tenantName}! وش أقدر أخدمك فيه؟` : `Hi ${c.tenantName}! How can I help?`)));
    return;
  }

  if (has(t, ['شكر', 'thank'])) {
    say(caseId, both((l) => (l === 'ar' ? 'العفو، أي شي تحتاجه أنا هنا.' : 'You’re welcome. I’m here if you need anything.')));
    return;
  }

  say(caseId, both((l) => (l === 'ar'
    ? 'أقدر أساعدك في حالة طلبك، أو تغيير موعد الفني، أو أي سؤال عن فواتير الساكن السابق. وش تحتاج؟'
    : 'I can help with your request status, changing the technician visit, or questions about the previous tenant’s bills. What do you need?')));
}

module.exports = { runCase, chat };
