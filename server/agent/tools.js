// The tools Qablak's agent can use. Both modes call these same functions:
// demo mode runs them in a fixed order, live mode lets Claude choose them.
// Policy is enforced HERE, in code, not only in the prompt: a port is released only when
// the new lease is active and the account holding the port has no active lease on the unit.
const store = require('../store');
const ejar = require('../services/ejar');
const operator = require('../services/operator');

// The landlord answers from the landlord app. If nobody taps within this time, the demo approves on its
// own so a stage demo never stalls; the agent log records that it was a fallback.
const LANDLORD_TIMEOUT_MS = Number(process.env.QABLAK_LANDLORD_TIMEOUT_MS || 30000);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const WINDOW_LABELS = {
  '09:00-12:00': { ar: 'من 9 الصبح إلى 12 الظهر', en: '9am to 12pm' },
  '13:00-16:00': { ar: 'من 1 الظهر إلى 4 العصر', en: '1pm to 4pm' },
  '17:00-20:00': { ar: 'من 5 العصر إلى 8 الليل', en: '5pm to 8pm' },
};

function formatDate(iso, lang) {
  const d = new Date(`${iso}T12:00:00`);
  const locale = lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB';
  return new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' }).format(d);
}

function both(fn) {
  return { ar: fn('ar'), en: fn('en') };
}

function slotText(date, window, lang) {
  return `${formatDate(date, lang)}${lang === 'ar' ? '، ' : ', '}${WINDOW_LABELS[window][lang]}`;
}

function unitLabel(unitId) {
  const s = store.getState();
  const u = s.units.find((x) => x.id === unitId);
  return u ? u.label : { ar: unitId, en: unitId };
}

// ---------- Tool definitions (Anthropic Messages API format) ----------
const DEFINITIONS = [
  {
    name: 'verify_lease',
    description: 'Check a lease on Ejar (simulated). Returns the unit, the start (move-in) date and whether the lease is active.',
    input_schema: { type: 'object', properties: { lease_id: { type: 'string' } }, required: ['lease_id'] },
  },
  {
    name: 'get_port_status',
    description: 'Ask the operator for the fiber port of a unit: free, active (in use), held (old account blocking it) or reserved, plus the holding account status and balance.',
    input_schema: { type: 'object', properties: { unit_id: { type: 'string' } }, required: ['unit_id'] },
  },
  {
    name: 'get_unit_lease_history',
    description: 'List the leases Ejar holds for a unit, newest first, and assess whether the account holding the port still has an active lease there.',
    input_schema: { type: 'object', properties: { unit_id: { type: 'string' } }, required: ['unit_id'] },
  },
  {
    name: 'release_port',
    description: 'Release the unit’s port from the old account and reserve it for the new lease. Refused unless the new lease is active and nobody else holds an active lease on the unit. The old account keeps its balance.',
    input_schema: { type: 'object', properties: { unit_id: { type: 'string' }, lease_id: { type: 'string' } }, required: ['unit_id', 'lease_id'] },
  },
  {
    name: 'notify_previous_tenant',
    description: 'Send the previous tenant a notice that their lease ended, the port was released and their balance stays on their account.',
    input_schema: { type: 'object', properties: { account_id: { type: 'string' } }, required: ['account_id'] },
  },
  {
    name: 'request_landlord_approval',
    description: 'Ask the landlord (a party to the Ejar lease) to approve technician access to the building’s telecom room. Waits for the answer.',
    input_schema: { type: 'object', properties: { unit_id: { type: 'string' } }, required: ['unit_id'] },
  },
  {
    name: 'get_available_slots',
    description: 'Free technician visit windows from a date (YYYY-MM-DD).',
    input_schema: { type: 'object', properties: { from_date: { type: 'string' }, count: { type: 'integer' } }, required: ['from_date'] },
  },
  {
    name: 'book_technician',
    description: 'Book a technician visit window for this case.',
    input_schema: { type: 'object', properties: { date: { type: 'string' }, window: { type: 'string', enum: Object.keys(WINDOW_LABELS) } }, required: ['date', 'window'] },
  },
  {
    name: 'reschedule_technician',
    description: 'Move this case’s technician visit to another free window.',
    input_schema: { type: 'object', properties: { date: { type: 'string' }, window: { type: 'string', enum: Object.keys(WINDOW_LABELS) } }, required: ['date', 'window'] },
  },
  {
    name: 'escalate_to_human',
    description: 'Hand the case to a human agent with a short reason. Use when the policy does not allow an automatic decision.',
    input_schema: { type: 'object', properties: { reason: { type: 'string' } }, required: ['reason'] },
  },
  {
    name: 'get_case_status',
    description: 'Current status of this case: each step, the technician visit and the landlord approval.',
    input_schema: { type: 'object', properties: {} },
  },
];

// ---------- Implementations ----------
const IMPL = {
  async verify_lease(c, { lease_id }) {
    const lease = ejar.getLease(lease_id);
    if (!lease || lease.status !== 'active') {
      store.setStep(c.id, 'lease_verified', 'blocked', both((l) => (l === 'ar' ? 'العقد غير موجود أو غير ساري' : 'Lease not found or not active')));
      return { ok: false, error: 'lease_not_active' };
    }
    store.setStep(c.id, 'lease_verified', 'done', both((l) => (l === 'ar'
      ? `عقد ${lease.id} ساري، يبدأ ${formatDate(lease.start, 'ar')}`
      : `Lease ${lease.id} is active from ${formatDate(lease.start, 'en')}`)));
    return { ok: true, lease_id: lease.id, unit_id: lease.unitId, move_in: lease.start, status: lease.status };
  },

  async get_port_status(c, { unit_id }) {
    const port = operator.getPort(unit_id);
    if (!port) return { ok: false, error: 'unknown_unit' };
    const balance = port.account ? port.account.balanceSAR : 0;
    const DETAILS = {
      free: () => both((l) => (l === 'ar' ? `المنفذ ${port.portId} فاضي` : `Port ${port.portId} is free`)),
      active: () => both((l) => (l === 'ar' ? `المنفذ ${port.portId} مستخدم من حساب ساري` : `Port ${port.portId} is in use by an active account`)),
      held: () => both((l) => (l === 'ar'
        ? `المنفذ ${port.portId} محجوز لحساب قديم موقوف، عليه ${balance} ريال`
        : `Port ${port.portId} is held by a suspended account owing SAR ${balance}`)),
      reserved: () => both((l) => (l === 'ar' ? `المنفذ ${port.portId} محجوز لك` : `Port ${port.portId} is reserved for you`)),
    };
    const detail = (DETAILS[port.status] || DETAILS.active)();
    store.setStep(c.id, 'port_checked', 'done', detail);
    return {
      ok: true,
      port_id: port.portId,
      status: port.status,
      account: port.account ? { account_id: port.account.id, status: port.account.status, balance_sar: port.account.balanceSAR } : null,
    };
  },

  async get_unit_lease_history(c, { unit_id }) {
    const history = ejar.getUnitLeaseHistory(unit_id);
    const port = operator.getPort(unit_id);
    const holderId = port && port.account ? port.account.id : null;
    const othersActive = history.filter((l) => l.status === 'active' && l.id !== c.leaseId);
    const holderLease = holderId ? history.find((l) => l.accountId === holderId) : null;
    const holderLeaseEnded = holderLease ? holderLease.status === 'ended' : null;
    const conflict = othersActive.length > 0;

    if (conflict) {
      store.setStep(c.id, 'previous_lease_checked', 'blocked', both((l) => (l === 'ar'
        ? 'فيه عقد ساري لشخص ثاني على نفس الشقة'
        : 'Another active lease exists on this unit')));
    } else if (holderLease) {
      store.setStep(c.id, 'previous_lease_checked', 'done', both((l) => (l === 'ar'
        ? `عقد الساكن السابق انتهى ${formatDate(holderLease.end, 'ar')}`
        : `The previous lease ended on ${formatDate(holderLease.end, 'en')}`)));
    }
    return {
      ok: true,
      leases: history.map((l) => ({ lease_id: l.id, start: l.start, end: l.end, status: l.status, is_requesting_lease: l.id === c.leaseId })),
      port_holder_account: holderId,
      port_holder_lease_ended: holderLeaseEnded,
      other_active_leases_on_unit: othersActive.length,
    };
  },

  async release_port(c, { unit_id, lease_id }) {
    const s = store.getState();
    const lease = ejar.getLease(lease_id);
    const port = operator.getPort(unit_id);
    if (!lease || lease.status !== 'active' || lease.unitId !== unit_id || lease_id !== c.leaseId) {
      return { ok: false, error: 'policy_refused', reason: 'The lease on this case is not an active lease for this unit.' };
    }
    const raw = s.ports[port.portId];
    if (raw.status === 'reserved' && raw.reservedFor === lease_id) {
      return { ok: true, port_id: port.portId, status: 'reserved', note: 'already reserved for this lease' };
    }
    const history = ejar.getUnitLeaseHistory(unit_id);
    const othersActive = history.filter((l) => l.status === 'active' && l.id !== lease_id);
    if (othersActive.length > 0) {
      store.setStep(c.id, 'port_released', 'blocked', both((l) => (l === 'ar' ? 'ما ينفع التحرير: فيه عقد ساري ثاني' : 'Not released: another active lease exists')));
      return { ok: false, error: 'policy_refused', reason: 'Another tenant has an active lease on this unit. A human must review.' };
    }
    if (port.status === 'free') {
      operator.reservePort({ portId: port.portId, newLeaseId: lease_id });
      store.setStep(c.id, 'previous_lease_checked', 'skipped', both((l) => (l === 'ar' ? 'ما يحتاج: المنفذ فاضي' : 'Not needed: the port was free')));
      store.setStep(c.id, 'port_released', 'done', both((l) => (l === 'ar' ? 'المنفذ كان فاضي، وانحجز لك' : 'The port was free and is now reserved for you')));
      store.setStep(c.id, 'previous_tenant_notified', 'skipped', both((l) => (l === 'ar' ? 'ما فيه ساكن سابق مرتبط بالمنفذ' : 'No previous account on the port')));
      return { ok: true, port_id: port.portId, status: 'reserved', previous_account_id: null };
    }
    const res = operator.releasePort({ portId: port.portId, newLeaseId: lease_id });
    store.setStep(c.id, 'port_released', 'done', both((l) => (l === 'ar'
      ? `تحرر المنفذ ${port.portId} وانحجز لك. المبلغ المستحق (${res.debtRetainedSAR} ريال) باقٍ على صاحبه`
      : `Port ${port.portId} released and reserved for you. The SAR ${res.debtRetainedSAR} balance stays with its owner`)));
    return { ok: true, port_id: port.portId, status: 'reserved', previous_account_id: res.previousAccountId, debt_retained_sar: res.debtRetainedSAR };
  },

  async notify_previous_tenant(c, { account_id }) {
    const s = store.getState();
    const account = s.accounts[account_id];
    if (!account) return { ok: false, error: 'unknown_account' };
    const flat = unitLabel(account.unitId);
    const text = both((l) => (l === 'ar'
      ? `عميلنا العزيز: انتهى عقد إيجارك في ${s.building.name.ar}، ${flat.ar} حسب منصة إيجار، وتم تحرير منفذ الألياف للساكن الجديد. المبلغ المستحق (${account.balanceSAR} ريال) باقٍ على حسابك. انتقلت لبيت جديد؟ نقدر ننقل اشتراكك له.`
      : `Your Ejar lease for ${flat.en}, ${s.building.name.en} has ended, so the fiber port has been released for the new resident. Your outstanding balance of SAR ${account.balanceSAR} stays on your account. Moved somewhere new? We can move your subscription there.`));
    operator.notifyAccount({ accountId: account_id, text });
    store.setStep(c.id, 'previous_tenant_notified', 'done', both((l) => (l === 'ar' ? 'وصلته رسالة إن عقده انتهى والدين باقٍ عليه' : 'Told that the lease ended and the balance stays with them')));
    return { ok: true, notified: true };
  },

  async request_landlord_approval(c, { unit_id }) {
    const s = store.getState();
    if (!s.building.landlordApprovalRequired) {
      store.setStep(c.id, 'landlord_approval', 'skipped');
      return { ok: true, status: 'not_required' };
    }
    if (c.landlordApproval === 'approved' || c.landlordApproval === 'auto_approved') return { ok: true, status: 'approved' };
    if (c.landlordApproval === 'declined') return { ok: true, status: 'declined' };
    c.landlordApproval = 'pending';
    c.approvalRequestedAt = new Date().toISOString();
    store.setStep(c.id, 'landlord_approval', 'active', both((l) => (l === 'ar' ? 'أرسلنا طلب للمالك في إيجار، ننتظر موافقته' : 'Request sent to the landlord through Ejar, waiting')));

    // Wait for the landlord's tap (POST /api/approvals/:caseId), a timeout, or a reset of the demo.
    const deadline = Date.now() + LANDLORD_TIMEOUT_MS;
    while (c.landlordApproval === 'pending' && Date.now() < deadline && store.getCase(c.id) === c) await sleep(250);
    if (store.getCase(c.id) !== c) return { ok: false, error: 'case_closed' };

    if (c.landlordApproval === 'pending') {
      c.landlordApproval = 'auto_approved';
      c.approvalDecidedAt = new Date().toISOString();
      store.addLog(c.id, { type: 'note', message: `No answer from the landlord app within ${Math.round(LANDLORD_TIMEOUT_MS / 1000)}s, so the demo approved automatically.` });
      store.setStep(c.id, 'landlord_approval', 'done', both((l) => (l === 'ar' ? 'تمت الموافقة (تلقائيًا في وضع العرض)' : 'Approved (automatically, demo fallback)')));
      return { ok: true, status: 'approved', unit_id };
    }
    if (c.landlordApproval === 'declined') {
      store.setStep(c.id, 'landlord_approval', 'blocked', both((l) => (l === 'ar' ? `${s.building.landlord.name.ar} اعتذر عن الموعد` : `${s.building.landlord.name.en} declined`)));
      return { ok: true, status: 'declined', unit_id };
    }
    store.setStep(c.id, 'landlord_approval', 'done', both((l) => (l === 'ar' ? `${s.building.landlord.name.ar} وافق بضغطة` : `${s.building.landlord.name.en} approved with one tap`)));
    return { ok: true, status: 'approved', unit_id };
  },

  async get_available_slots(c, { from_date, count }) {
    const slots = operator.availableSlots({ fromDate: from_date, count: count || 3 });
    return { ok: true, slots: slots.map((sl) => ({ date: sl.date, window: sl.window })) };
  },

  async book_technician(c, { date, window }) {
    if (c.technician) return { ok: true, date: c.technician.date, window: c.technician.window, note: 'already booked' };
    const booked = operator.bookSlot({ date, window });
    if (!booked) return { ok: false, error: 'slot_unavailable' };
    c.technician = booked;
    c.status = 'scheduled';
    store.setStep(c.id, 'technician_booked', 'done', both((l) => slotText(date, window, l)));
    return { ok: true, date, window };
  },

  async reschedule_technician(c, { date, window }) {
    const old = c.technician;
    const booked = operator.bookSlot({ date, window });
    if (!booked) return { ok: false, error: 'slot_unavailable' };
    if (old) operator.freeSlot(old);
    c.technician = booked;
    store.setStep(c.id, 'technician_booked', 'done', both((l) => slotText(date, window, l)));
    return { ok: true, date, window, previous: old ? { date: old.date, window: old.window } : null };
  },

  async escalate_to_human(c, { reason }) {
    c.status = 'needs_review';
    store.addLog(c.id, { type: 'escalation', reason });
    return { ok: true, status: 'needs_review', eta: '1 working day' };
  },

  async get_case_status(c) {
    return {
      ok: true,
      status: c.status,
      steps: c.steps.map((s) => ({ step: s.key, status: s.status })),
      technician: c.technician ? { date: c.technician.date, window: c.technician.window } : null,
      landlord_approval: c.landlordApproval,
    };
  },
};

async function runTool(caseId, name, input) {
  const c = store.getCase(caseId);
  if (!c) throw new Error(`Unknown case ${caseId}`);
  const impl = IMPL[name];
  if (!impl) return { ok: false, error: `unknown_tool ${name}` };
  let output;
  try {
    output = await impl(c, input || {});
  } catch (err) {
    output = { ok: false, error: String(err.message || err) };
  }
  store.addLog(caseId, { type: 'tool', tool: name, input: input || {}, output });
  return output;
}

module.exports = { DEFINITIONS, runTool, formatDate, slotText, WINDOW_LABELS, both, unitLabel, LANDLORD_TIMEOUT_MS };
