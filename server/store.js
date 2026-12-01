// In-memory state for the demo. One process, one building; reset any time from the UI.
const { createSeed } = require('./data/seed');

const STEP_DEFS = [
  { key: 'lease_verified', label: { ar: 'التحقق من العقد في إيجار', en: 'Lease verified on Ejar' } },
  { key: 'port_checked', label: { ar: 'فحص منفذ الألياف', en: 'Fiber port checked' } },
  { key: 'previous_lease_checked', label: { ar: 'التأكد من انتهاء عقد الساكن السابق', en: 'Previous lease confirmed ended' } },
  { key: 'port_released', label: { ar: 'تحرير المنفذ', en: 'Port released' } },
  { key: 'previous_tenant_notified', label: { ar: 'إشعار الساكن السابق', en: 'Previous tenant notified' } },
  { key: 'landlord_approval', label: { ar: 'موافقة المالك على دخول غرفة الاتصالات', en: 'Landlord approves building access' } },
  { key: 'technician_booked', label: { ar: 'حجز موعد الفني', en: 'Technician booked' } },
  { key: 'online', label: { ar: 'الإنترنت يشتغل', en: 'Internet live' } },
];

let state = createSeed();

function getState() {
  return state;
}

function reset() {
  state = createSeed();
  return state;
}

function nowIso() {
  return new Date().toISOString();
}

function createCase({ leaseId, unitId, tenantName, lang }) {
  state.counters.caseNo += 1;
  const id = `QB-${state.counters.caseNo}`;
  const c = {
    id,
    leaseId,
    unitId,
    tenantName,
    lang: lang || 'ar',
    status: 'processing', // processing | waiting | scheduled | needs_review | online
    createdAt: nowIso(),
    steps: STEP_DEFS.map((s) => ({ key: s.key, label: s.label, status: 'pending', detail: null, at: null })),
    messages: [],
    log: [],
    technician: null,
    landlordApproval: 'not_requested',
    newAccountId: null,
    pendingSlotOptions: null,
    history: [], // live-mode conversation in Messages API format
  };
  state.cases[id] = c;
  return c;
}

function getCase(id) {
  return state.cases[id] || null;
}

function setStep(caseId, key, status, detail) {
  const c = getCase(caseId);
  if (!c) return;
  const step = c.steps.find((s) => s.key === key);
  if (!step) return;
  step.status = status; // pending | active | done | blocked | skipped
  if (detail !== undefined) step.detail = detail;
  step.at = nowIso();
}

function addMessage(caseId, from, text) {
  const c = getCase(caseId);
  if (!c) return null;
  // text is either a string (live mode, one language) or { ar, en } (demo mode, both languages).
  const msg = { id: `${caseId}-m${c.messages.length + 1}`, from, text, at: nowIso() };
  c.messages.push(msg);
  return msg;
}

function addLog(caseId, entry) {
  const c = getCase(caseId);
  if (!c) return;
  c.log.push({ at: nowIso(), ...entry });
}

module.exports = { getState, reset, createCase, getCase, setStep, addMessage, addLog, STEP_DEFS };
