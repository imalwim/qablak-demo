import { STRINGS, t, pick } from './i18n.js';

const $ = (sel) => document.querySelector(sel);
const api = async (path, options = {}) => {
  const res = await fetch(`/api${path}`, {
    headers: { 'content-type': 'application/json' },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || res.statusText);
  return res.json();
};

const ui = {
  lang: localStorage.getItem('qablak-lang') || 'ar',
  config: null,
  state: null,
  lease: null,
  caseData: null,
  pendingText: null,
  nafathAnswer: null,
  pollTimer: null,
  lastCaseJson: '',
  lastStateJson: '',
  lastMessageCount: 0,
};

const DEFAULT_NAME = { ar: 'خالد', en: 'Khalid' };

// ---------- Language ----------
function applyLang() {
  const { lang } = ui;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(lang, el.dataset.i18n); });
  document.querySelectorAll('[data-chip]').forEach((el) => { el.textContent = t(lang, el.dataset.chip); });
  document.querySelectorAll('.lang-switch button').forEach((b) => b.classList.toggle('on', b.dataset.lang === lang));
  $('#chat-input').placeholder = t(lang, 'typeMessage');
  const nameInput = $('#tenant');
  if (!nameInput.value || Object.values(DEFAULT_NAME).includes(nameInput.value)) nameInput.value = DEFAULT_NAME[lang];
  renderModeBadge();
  renderScenarios();
  renderUnits();
  renderAll();
}

function setLang(lang) {
  ui.lang = lang;
  localStorage.setItem('qablak-lang', lang);
  applyLang();
  if (ui.caseData) api(`/cases/${ui.caseData.id}/lang`, { method: 'POST', body: { lang } }).catch(() => {});
}

// ---------- Static bits ----------
function renderModeBadge() {
  if (!ui.config) return;
  const badge = $('#mode-badge');
  const live = ui.config.mode === 'live';
  badge.textContent = live ? `${t(ui.lang, 'modeLive')}` : t(ui.lang, 'modeDemo');
  badge.classList.toggle('live', live);
  badge.title = live && ui.config.model ? ui.config.model : '';
}

function renderScenarios() {
  if (!ui.config) return;
  const sel = $('#scenario');
  const current = sel.value;
  sel.innerHTML = '';
  for (const s of ui.config.scenarios) {
    const opt = document.createElement('option');
    opt.value = s.unitId;
    opt.textContent = pick(ui.lang, s.title);
    sel.appendChild(opt);
  }
  if (current) sel.value = current;
}

function renderUnits() {
  if (!ui.state) return;
  const sel = $('#unit');
  const current = sel.value || $('#scenario').value || 'U6';
  sel.innerHTML = '';
  for (const u of ui.state.units) {
    const opt = document.createElement('option');
    opt.value = u.id;
    opt.textContent = `${pick(ui.lang, u.label)}، ${pick(ui.lang, ui.state.building.name)}`.replace('،', ui.lang === 'ar' ? '،' : ',');
    sel.appendChild(opt);
  }
  sel.value = current;
  $('#building-name').textContent = `${pick(ui.lang, ui.state.building.name)} (${ui.state.building.panelId})`;
}

function formatDate(iso) {
  const locale = ui.lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB';
  return new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(`${iso}T12:00:00`));
}

function formatTime(iso) {
  const locale = ui.lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-GB';
  return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
}

// ---------- Lease (Ejar, simulated) ----------
function renderLease() {
  const done = !!ui.lease;
  $('#lease-form').hidden = done;
  $('#lease-done').hidden = !done;
  if (!done) return;
  const unit = ui.state.units.find((u) => u.id === ui.lease.unitId);
  $('#lease-id').textContent = ui.lease.id;
  $('#lease-unit').textContent = `${pick(ui.lang, unit.label)}`;
  $('#lease-start').textContent = formatDate(ui.lease.start);
  $('#ready-box').hidden = !!ui.caseData;
  $('#request-sent').hidden = !ui.caseData;
  if (ui.caseData) $('#case-id').textContent = ui.caseData.id;
}

async function signLease(e) {
  e.preventDefault();
  try {
    ui.lease = await api('/leases', { method: 'POST', body: { unitId: $('#unit').value, tenantName: $('#tenant').value.trim() || DEFAULT_NAME[ui.lang], moveIn: $('#movein').value } });
    renderAll();
  } catch (err) {
    alertError(err);
  }
}

// ---------- Nafath (simulated) ----------
function openNafath() {
  const answer = 10 + Math.floor(Math.random() * 89);
  const decoys = new Set([answer]);
  while (decoys.size < 3) decoys.add(10 + Math.floor(Math.random() * 89));
  const options = [...decoys].sort(() => Math.random() - 0.5);
  ui.nafathAnswer = answer;
  $('#nafath-number').textContent = answer;
  const box = $('#nafath-options');
  box.innerHTML = '';
  for (const n of options) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = n;
    b.addEventListener('click', () => (n === ui.nafathAnswer ? approveNafath() : b.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 200)));
    box.appendChild(b);
  }
  $('#nafath').hidden = false;
  box.querySelector('button').focus();
}

async function approveNafath() {
  $('#nafath').hidden = true;
  try {
    ui.caseData = await api('/cases', { method: 'POST', body: { leaseId: ui.lease.id, lang: ui.lang } });
    $('#chat-input').disabled = false;
    $('#chat-send').disabled = false;
    $('.col-ops').scrollTop = 0;
    startPolling();
    renderAll();
  } catch (err) {
    alertError(err);
  }
}

// ---------- Chat ----------
function renderChat() {
  const chat = $('#chat');
  const c = ui.caseData;
  const chipsOn = !!c;
  document.querySelectorAll('.chip').forEach((b) => { b.disabled = !chipsOn || !!ui.pendingText; });
  if (!c) {
    chat.innerHTML = `<p class="chat-empty">${t(ui.lang, 'phoneEmpty')}</p>`;
    return;
  }
  chat.innerHTML = '';
  for (const m of c.messages) {
    const div = document.createElement('div');
    div.className = `bubble ${m.from === 'tenant' ? 'tenant' : 'agent'}`;
    div.textContent = pick(ui.lang, m.text);
    const time = document.createElement('time');
    time.textContent = formatTime(m.at);
    div.appendChild(time);
    chat.appendChild(div);
  }
  if (ui.pendingText) {
    const div = document.createElement('div');
    div.className = 'bubble tenant';
    div.textContent = ui.pendingText;
    chat.appendChild(div);
  }
  const agentBusy = ui.pendingText || (c.status === 'processing' && !c.steps.some((s) => s.status === 'blocked'));
  if (agentBusy) {
    const typing = document.createElement('div');
    typing.className = 'typing';
    typing.innerHTML = '<span></span><span></span><span></span>';
    chat.appendChild(typing);
  }
  const count = c.messages.length + (ui.pendingText ? 1 : 0);
  if (count !== ui.lastMessageCount || agentBusy) chat.scrollTop = chat.scrollHeight;
  ui.lastMessageCount = count;
}

async function sendChat(text) {
  if (!ui.caseData || !text || ui.pendingText) return;
  ui.pendingText = text;
  $('#chat-input').value = '';
  renderChat();
  try {
    ui.caseData = await api(`/cases/${ui.caseData.id}/messages`, { method: 'POST', body: { text, lang: ui.lang } });
  } catch (err) {
    alertError(err);
  } finally {
    ui.pendingText = null;
    renderAll();
  }
}

// ---------- Behind the scenes ----------
const ICONS = { done: '✓', blocked: '!', skipped: '–', active: '•' };

function renderSteps() {
  const list = $('#steps');
  const pillEl = $('#case-status');
  const c = ui.caseData;
  const steps = c ? c.steps : Object.keys(STEP_LABEL_FALLBACK).map((key) => ({ key, label: STEP_LABEL_FALLBACK[key], status: 'pending' }));
  list.innerHTML = '';
  steps.forEach((s, i) => {
    const li = document.createElement('li');
    li.className = `step ${s.status}`;
    const stateKey = { pending: 'stepPending', active: 'stepActive', done: 'stepDone', blocked: 'stepBlocked', skipped: 'stepSkipped' }[s.status];
    li.innerHTML = `
      <span class="step-icon" aria-hidden="true">${ICONS[s.status] || i + 1}</span>
      <div>
        <div class="step-title"><span></span><span class="step-state"></span></div>
        <div class="step-detail"></div>
      </div>`;
    li.querySelector('.step-title span').textContent = pick(ui.lang, s.label);
    li.querySelector('.step-state').textContent = t(ui.lang, stateKey);
    li.querySelector('.step-detail').textContent = pick(ui.lang, s.detail);
    list.appendChild(li);
  });
  pillEl.hidden = !c;
  if (c) {
    pillEl.textContent = STRINGS[ui.lang].caseStatus[c.status] || c.status;
    pillEl.className = `pill ${c.status}`;
  }
}

// Labels shown before a case exists (same keys as the server's steps).
const STEP_LABEL_FALLBACK = {
  lease_verified: { ar: 'التحقق من العقد في إيجار', en: 'Lease verified on Ejar' },
  port_checked: { ar: 'فحص منفذ الألياف', en: 'Fiber port checked' },
  previous_lease_checked: { ar: 'التأكد من انتهاء عقد الساكن السابق', en: 'Previous lease confirmed ended' },
  port_released: { ar: 'تحرير المنفذ', en: 'Port released' },
  previous_tenant_notified: { ar: 'إشعار الساكن السابق', en: 'Previous tenant notified' },
  landlord_approval: { ar: 'موافقة المالك على دخول غرفة الاتصالات', en: 'Landlord approves building access' },
  technician_booked: { ar: 'حجز موعد الفني', en: 'Technician booked' },
  online: { ar: 'الإنترنت يشتغل', en: 'Internet live' },
};

function renderPanel() {
  if (!ui.state) return;
  const panel = $('#panel');
  const focusUnit = ui.lease ? ui.lease.unitId : $('#unit').value;
  panel.innerHTML = '';
  for (const u of ui.state.units) {
    const p = ui.state.ports[u.portId];
    const div = document.createElement('div');
    div.className = `port ${p.status}${u.id === focusUnit ? ' focus' : ''}`;
    div.innerHTML = '<span class="port-ring"><span class="port-core"></span></span><span class="port-label"></span>';
    div.querySelector('.port-label').textContent = pick(ui.lang, u.label);
    div.title = `${u.portId}: ${p.status}`;
    panel.appendChild(div);
  }
  const c = ui.caseData;
  $('#complete-btn').disabled = !(c && c.technician && c.status !== 'online');
}

function renderSms() {
  const card = $('#sms-card');
  const list = ui.state ? ui.state.notifications : [];
  card.hidden = list.length === 0;
  if (list.length) $('#sms-text').textContent = pick(ui.lang, list[list.length - 1].text);
}

function renderLog() {
  const list = $('#log');
  const c = ui.caseData;
  const entries = c ? c.log : [];
  $('#log-count').textContent = entries.length ? `(${entries.length})` : '';
  if (!entries.length) {
    list.innerHTML = `<li class="muted small">${t(ui.lang, 'noLog')}</li>`;
    return;
  }
  list.innerHTML = '';
  for (const e of entries) {
    const li = document.createElement('li');
    li.className = `log-item ${e.type}`;
    const title = document.createElement('strong');
    const pre = document.createElement('pre');
    if (e.type === 'tool') {
      title.textContent = `${e.tool}()`;
      pre.textContent = `in:  ${JSON.stringify(e.input)}\nout: ${JSON.stringify(e.output, null, 1)}`;
    } else {
      title.textContent = e.type;
      pre.textContent = e.message || e.reason || '';
    }
    li.append(title, pre);
    list.appendChild(li);
  }
}

function renderAll() {
  renderLease();
  renderChat();
  renderSteps();
  renderPanel();
  renderSms();
  renderLog();
}

// ---------- Polling ----------
function startPolling() {
  stopPolling();
  ui.pollTimer = setInterval(async () => {
    try {
      const [c, s] = await Promise.all([
        ui.caseData ? api(`/cases/${ui.caseData.id}`) : null,
        api('/state'),
      ]);
      const cJson = JSON.stringify(c);
      const sJson = JSON.stringify(s);
      if (cJson !== ui.lastCaseJson || sJson !== ui.lastStateJson) {
        ui.lastCaseJson = cJson;
        ui.lastStateJson = sJson;
        if (c && !ui.pendingText) ui.caseData = c;
        ui.state = s;
        renderAll();
      }
    } catch (err) {
      // The server may be restarting; keep trying quietly.
    }
  }, 800);
}

function stopPolling() {
  if (ui.pollTimer) clearInterval(ui.pollTimer);
  ui.pollTimer = null;
}

async function resetDemo() {
  stopPolling();
  ui.state = await api('/reset', { method: 'POST' });
  ui.lease = null;
  ui.caseData = null;
  ui.pendingText = null;
  ui.lastCaseJson = '';
  ui.lastStateJson = '';
  $('#consent').checked = false;
  $('#nafath-btn').disabled = true;
  $('#chat-input').disabled = true;
  $('#chat-send').disabled = true;
  $('#movein').value = ui.state.defaultMoveIn;
  $('#unit').value = $('#scenario').value;
  renderAll();
}

function alertError(err) {
  console.error(err);
  alert(`${t(ui.lang, 'errorGeneric')}\n${err.message}`);
}

// ---------- Wire up ----------
async function init() {
  [ui.config, ui.state] = await Promise.all([api('/config'), api('/state')]);
  $('#movein').value = ui.state.defaultMoveIn;
  applyLang();
  $('#scenario').value = 'U6';
  $('#unit').value = 'U6';
  renderAll();

  document.querySelectorAll('.lang-switch button').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
  $('#scenario').addEventListener('change', async (e) => {
    await resetDemo();
    $('#unit').value = e.target.value;
    renderPanel();
  });
  $('#unit').addEventListener('change', renderPanel);
  $('#reset').addEventListener('click', resetDemo);
  $('#lease-form').addEventListener('submit', signLease);
  $('#consent').addEventListener('change', (e) => { $('#nafath-btn').disabled = !e.target.checked; });
  $('#nafath-btn').addEventListener('click', openNafath);
  $('#nafath-cancel').addEventListener('click', () => { $('#nafath').hidden = true; });
  $('#chat-form').addEventListener('submit', (e) => { e.preventDefault(); sendChat($('#chat-input').value.trim()); });
  document.querySelectorAll('.chip').forEach((b) => b.addEventListener('click', () => sendChat(t(ui.lang, b.dataset.chip))));
  $('#complete-btn').addEventListener('click', async () => {
    try {
      ui.caseData = await api(`/cases/${ui.caseData.id}/complete-install`, { method: 'POST' });
      ui.state = await api('/state');
      renderAll();
    } catch (err) {
      alertError(err);
    }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') $('#nafath').hidden = true; });
  startPolling();
}

init().catch(alertError);
