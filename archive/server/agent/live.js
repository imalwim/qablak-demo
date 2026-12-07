// Live mode: Claude decides which tools to call, through the Anthropic Messages API with tool use.
// No SDK needed: Node 18+ has fetch. Set ANTHROPIC_API_KEY (and optionally QABLAK_MODEL) in .env.
const store = require('../store');
const { DEFINITIONS, runTool } = require('./tools');

const API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = process.env.QABLAK_MODEL || 'claude-sonnet-5-5';
const MAX_TURNS = 14;

function systemPrompt(c) {
  const s = store.getState();
  const lang = c.lang === 'en' ? 'English' : 'Saudi Arabic (Najdi/Gulf dialect, warm and short, the way a helpful Saudi service agent texts)';
  return `You are Qablak, the customer-service agent that gets home fiber working for a tenant who just moved in.
You work for the fiber operator and are connected to Ejar (the national lease platform) through tools.

Case: ${c.id}. Tenant first name: ${c.tenantName}. Lease: ${c.leaseId}. Unit: ${c.unitId}. Building: ${s.building.name.en}. Today: ${s.today}.

How to handle a new request:
1. verify_lease. 2. get_port_status for the unit.
3. If the port is free, call release_port (it reserves the free port).
   If it is held or in use, call get_unit_lease_history first. Release ONLY when the new lease is active and no other lease on the unit is active. If another active lease exists, do not release: call escalate_to_human with the reason.
4. After releasing a held port, call notify_previous_tenant with the previous account id.
5. Call request_landlord_approval (it waits until the landlord answers in their app). If the landlord declines, do not book: call escalate_to_human and tell the tenant their port stays reserved for them.
   If approved, call get_available_slots from the move-in date and book_technician on the first free window.
6. Then write ONE short message to the tenant summarising what happened and the visit time.

Rules:
- Debt follows the person, not the apartment: never ask the new tenant to pay the previous tenant's balance.
- Never reveal the previous tenant's name, phone or balance to the new tenant. Saying "the previous tenant's account" is fine.
- The tools enforce the policy; if a tool refuses, explain plainly and escalate.
- Write every message to the tenant in ${lang}. Plain text, short lines, a few bullet points at most. No markdown headings.
- In later chat, use get_case_status, get_available_slots and reschedule_technician as needed. Keep answers to 1-4 short lines.`;
}

async function callClaude(c, messages) {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({ model: MODEL, max_tokens: 1024, system: systemPrompt(c), tools: DEFINITIONS, messages }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Anthropic API ${res.status}: ${body.slice(0, 300)}`);
  }
  return res.json();
}

// Runs the tool-use loop until Claude answers in text. Returns the final text.
async function loop(caseId) {
  const c = store.getCase(caseId);
  for (let turn = 0; turn < MAX_TURNS; turn++) {
    if (store.getCase(caseId) !== c) return ''; // the demo was reset
    const response = await callClaude(c, c.history);
    c.history.push({ role: 'assistant', content: response.content });
    if (response.stop_reason === 'tool_use') {
      const results = [];
      for (const block of response.content) {
        if (block.type !== 'tool_use') continue;
        const output = await runTool(caseId, block.name, block.input);
        results.push({ type: 'tool_result', tool_use_id: block.id, content: JSON.stringify(output) });
      }
      c.history.push({ role: 'user', content: results });
      continue;
    }
    return response.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
  }
  throw new Error('Too many tool turns');
}

async function runCase(caseId) {
  const c = store.getCase(caseId);
  const lease = require('../services/ejar').getLease(c.leaseId);
  c.history.push({
    role: 'user',
    content: `New fiber request. case_id=${c.id}, lease_id=${c.leaseId}, unit_id=${c.unitId}, move_in=${lease ? lease.start : 'unknown'}, tenant=${c.tenantName}, language=${c.lang}. Process it end to end, then write the message to the tenant.`,
  });
  const text = await loop(caseId);
  if (text) store.addMessage(caseId, 'agent', text);
}

async function chat(caseId, userText) {
  const c = store.getCase(caseId);
  c.history.push({ role: 'user', content: `[language=${c.lang}] ${userText}` });
  const text = await loop(caseId);
  if (text) store.addMessage(caseId, 'agent', text);
}

module.exports = { runCase, chat, MODEL };
