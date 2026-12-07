// In-memory state for the demo. One process, one building with live cases, plus a synthetic
// portfolio for the ghost-port radar. Reset any time from any screen.
const { createSeed } = require('./data/seed');
const { createPortfolio } = require('./data/portfolio');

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

// These live outside the seed on purpose. Case numbers never repeat within one run, so a case still
// running from before a reset can never write into a new case. The language is shared by every screen.
let caseCounter = 1041;
let uiLang = 'ar';

let state = fresh();

function fresh(selectedUnit) {
  const s = createSeed();
  s.portfolio = createPortfolio(s);
  s.selectedUnit = selectedUnit || 'U6';
  s.epoch = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`; // screens notice a reset by this
  return s;
}

function getState() {
  return state;
}

function reset(selectedUnit) {
  state = fresh(selectedUnit);
  return state;
}

function getLang() {
  return uiLang;
}

function setLang(lang) {
  if (lang !== 'ar' && lang !== 'en') return uiLang;
  uiLang = lang;
  for (const c of Object.values(state.cases)) c.lang = lang;
  return uiLang;
}

function nowIso() {
  return new Date().toISOString();
}

function createCase({ leaseId, unitId, tenantName, lang }) {
  caseCounter += 1;
  const id = `QB-${caseCounter}`;
  const c = {
    id,
    leaseId,
    unitId,
    tenantName,
    lang: lang || uiLang,
    status: 'processing', // processing | scheduled | needs_review | online
    createdAt: nowIso(),
    portReleasedAt: null,
    steps: STEP_DEFS.map((s) => ({ key: s.key, label: s.label, status: 'pending', detail: null, at: null })),
    messages: [],
    log: [],
    technician: null,
    landlordApproval: 'not_requested', // not_requested | pending | approved | declined | auto_approved
    approvalRequestedAt: null,
    approvalDecidedAt: null,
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

function listCases() {
  return Object.values(state.cases).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

function setStep(caseId, key, status, detail) {
  const c = getCase(caseId);
  if (!c) return;
  const step = c.steps.find((s) => s.key === key);
  if (!step) return;
  step.status = status; // pending | active | done | blocked | skipped
  if (detail !== undefined) step.detail = detail;
  step.at = nowIso();
  if (key === 'port_released' && status === 'done' && !c.portReleasedAt) c.portReleasedAt = step.at;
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

module.exports = { getState, reset, getLang, setLang, createCase, getCase, listCases, setStep, addMessage, addLog, STEP_DEFS };
