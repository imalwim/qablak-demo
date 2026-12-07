// Picks the agent: live (Claude via the API) when QABLAK_MODE=live and a key is set, otherwise demo.
// If a live call fails mid-demo, Qablak falls back to demo mode so the stage demo keeps going.
const store = require('../store');
const demo = require('./demo');
const live = require('./live');

function mode() {
  return process.env.QABLAK_MODE === 'live' && process.env.ANTHROPIC_API_KEY ? 'live' : 'demo';
}

async function withFallback(caseId, liveFn, demoFn) {
  if (mode() !== 'live') return demoFn();
  try {
    return await liveFn();
  } catch (err) {
    store.addLog(caseId, { type: 'error', message: `Live mode failed, switched to demo mode: ${err.message}` });
    return demoFn();
  }
}

function startCase(caseId) {
  const c = store.getCase(caseId);
  // An instant acknowledgement in both modes, so the tenant never waits in silence.
  store.addMessage(caseId, 'agent', {
    ar: `هلا ${c.tenantName}، وصلني طلبك. أتحقق الحين من عقدك في إيجار وأشيك على منفذ الألياف في شقتك.`,
    en: `Hi ${c.tenantName}, I’ve got your request. I’m checking your lease on Ejar and the fiber port in your flat now.`,
  });
  // Not awaited: the UI polls the case and shows each step as it happens.
  withFallback(caseId, () => live.runCase(caseId), () => demo.runCase(caseId)).catch((err) => {
    store.addLog(caseId, { type: 'error', message: err.message });
  });
}

function chat(caseId, text) {
  return withFallback(caseId, () => live.chat(caseId, text), () => demo.chat(caseId, text));
}

module.exports = { mode, startCase, chat, model: live.MODEL };
