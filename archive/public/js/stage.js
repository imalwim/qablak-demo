// Stage view: the whole story on one screen (Ejar, the tenant's phone, behind the scenes).
// Useful when there is no second device; the four separate apps share the same server state.
import { $, $$, app, t, pick, api, initPage, onLang, resetDemo, poll, formatDate, formatTime, showError } from './lib.js';
import { renderSteps, renderPanel, renderLog, statusLabel, approvalLabel, latestNotice } from './render.js';

const ui = { lease: null, caseData: null, pendingText: null, nafathAnswer: null, lastMessageCount: 0, lastCaseJson: '' };
const DEFAULT_NAME = { ar: 'خالد', en: 'Khalid' };

function renderScenarios() {
  const sel = $('#scenario');
  sel.innerHTML = '';
  for (const s of app.config.scenarios) {
    const opt = document.createElement('option');
    opt.value = s.unitId;
    opt.textContent = pick(s.title);
    sel.appendChild(opt);
  }
  sel.value = app.state.selectedUnit;
}

function renderUnits() {
  const sel = $('#unit');
  const current = sel.value || app.state.selectedUnit;
  sel.innerHTML = '';
  for (const u of app.state.units) {
    const opt = document.createElement('option');
    opt.value = u.id;
    opt.textContent = `${pick(u.label)}${app.lang === 'ar' ? '، ' : ', '}${pick(app.state.building.name)}`;
    sel.appendChild(opt);
  }
  sel.value = current;
  $('#building-name').textContent = `${pick(app.state.building.name)} (${app.state.building.panelId})`;
  const name = $('#tenant');
  if (!name.value || Object.values(DEFAULT_NAME).includes(name.value)) name.value = DEFAULT_NAME[app.lang];
}

// ---------- Ejar (simulated) ----------
function renderLease() {
  const done = !!ui.lease;
  $('#lease-form').hidden = done;
  $('#lease-done').hidden = !done;
  if (!done) return;
  const unit = app.state.units.find((u) => u.id === ui.lease.unitId);
  $('#lease-id').textContent = ui.lease.id;
  $('#lease-unit').textContent = pick(unit.label);
  $('#lease-start').textContent = formatDate(ui.lease.start);
  $('#ready-box').hidden = !!ui.caseData;
  $('#request-sent').hidden = !ui.caseData;
  if (ui.caseData) $('#case-id').textContent = ui.caseData.id;
}

async function signLease(e) {
  e.preventDefault();
  try {
    ui.lease = await api('/leases', { method: 'POST', body: { unitId: $('#unit').value, tenantName: $('#tenant').value.trim() || DEFAULT_NAME[app.lang], moveIn: $('#movein').value } });
    renderAll();
  } catch (err) {
    showError(err);
  }
}

// ---------- Nafath (simulated) ----------
function openNafath() {
  const answer = 10 + Math.floor(Math.random() * 89);
  const options = new Set([answer]);
  while (options.size < 3) options.add(10 + Math.floor(Math.random() * 89));
  ui.nafathAnswer = answer;
  $('#nafath-number').textContent = answer;
  const box = $('#nafath-options');
  box.innerHTML = '';
  for (const n of [...options].sort(() => Math.random() - 0.5)) {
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
    ui.caseData = await api('/cases', { method: 'POST', body: { leaseId: ui.lease.id } });
    $('#chat-input').disabled = false;
    $('#chat-send').disabled = false;
    $('.col-ops').scrollTop = 0;
    renderAll();
  } catch (err) {
    showError(err);
  }
}

// ---------- Chat ----------
function renderChat() {
  const chat = $('#chat');
  const c = ui.caseData;
  $$('.chip').forEach((b) => { b.disabled = !c || !!ui.pendingText; });
  if (!c) {
    chat.innerHTML = '';
    const p = document.createElement('p');
    p.className = 'chat-empty';
    p.textContent = t('phoneEmpty');
    chat.appendChild(p);
    return;
  }
  chat.innerHTML = '';
  for (const m of c.messages) {
    const div = document.createElement('div');
    div.className = `bubble ${m.from === 'tenant' ? 'tenant' : 'agent'}`;
    div.textContent = pick(m.text);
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
  const busy = ui.pendingText || (c.status === 'processing' && c.landlordApproval !== 'pending' && !c.steps.some((s) => s.status === 'blocked'));
  if (busy) {
    const typing = document.createElement('div');
    typing.className = 'typing';
    typing.innerHTML = '<span></span><span></span><span></span>';
    chat.appendChild(typing);
  }
  const count = c.messages.length + (ui.pendingText ? 1 : 0);
  if (count !== ui.lastMessageCount || busy) chat.scrollTop = chat.scrollHeight;
  ui.lastMessageCount = count;
}

async function sendChat(text) {
  if (!ui.caseData || !text || ui.pendingText) return;
  ui.pendingText = text;
  $('#chat-input').value = '';
  renderChat();
  try {
    ui.caseData = await api(`/cases/${ui.caseData.id}/messages`, { method: 'POST', body: { text, lang: app.lang } });
  } catch (err) {
    showError(err);
  } finally {
    ui.pendingText = null;
    renderAll();
  }
}

// ---------- Behind the scenes ----------
function renderOps() {
  const c = ui.caseData;
  renderSteps($('#steps'), c);
  const pill = $('#case-status');
  pill.hidden = !c;
  if (c) {
    pill.textContent = statusLabel(c.status);
    pill.className = `pill ${c.status}`;
  }
  renderPanel($('#panel'), app.state, ui.lease ? ui.lease.unitId : $('#unit').value);
  $('#complete-btn').disabled = !(c && c.technician && c.status !== 'online');

  // Landlord: approve here when there is no landlord phone in the room.
  const card = $('#landlord-card');
  const show = c && c.landlordApproval !== 'not_requested';
  card.hidden = !show;
  if (show) {
    $('#landlord-status').textContent = approvalLabel(c.landlordApproval);
    $('#landlord-status').className = `pill ${c.landlordApproval}`;
    const unit = app.state.units.find((u) => u.id === c.unitId);
    $('#landlord-text').textContent = t('reqBody', { tenant: c.tenantName, flat: pick(unit.label) });
    $('#landlord-actions').hidden = c.landlordApproval !== 'pending';
  }

  const notice = latestNotice(app.state);
  $('#sms-card').hidden = !notice;
  $('#sms-text').textContent = notice;
  renderLog($('#log'), c ? c.log : [], $('#log-count'));
}

function renderAll() {
  renderLease();
  renderChat();
  renderOps();
}

async function decide(decision) {
  try {
    await api(`/approvals/${ui.caseData.id}`, { method: 'POST', body: { decision } });
    ui.caseData = await api(`/cases/${ui.caseData.id}`);
    renderAll();
  } catch (err) {
    showError(err);
  }
}

function clearLocal() {
  ui.lease = null;
  ui.caseData = null;
  ui.pendingText = null;
  ui.lastCaseJson = '';
  $('#consent').checked = false;
  $('#nafath-btn').disabled = true;
  $('#chat-input').disabled = true;
  $('#chat-send').disabled = true;
  $('#movein').value = app.state.defaultMoveIn;
  $('#unit').value = app.state.selectedUnit;
  $('#scenario').value = app.state.selectedUnit;
}

async function init() {
  await initPage({
    onState: () => { if (app.config) renderAll(); },
    onReset: clearLocal,
  });
  $('#movein').value = app.state.defaultMoveIn;
  renderScenarios();
  renderUnits();
  $('#unit').value = app.state.selectedUnit;
  renderAll();
  onLang(() => { renderScenarios(); renderUnits(); renderAll(); });

  poll(async () => {
    if (!ui.caseData) return;
    const c = await api(`/cases/${ui.caseData.id}`);
    const json = JSON.stringify(c);
    if (json !== ui.lastCaseJson && !ui.pendingText) {
      ui.lastCaseJson = json;
      ui.caseData = c;
      renderAll();
    }
  }, 700);

  $('#scenario').addEventListener('change', (e) => resetDemo(e.target.value).then(() => { clearLocal(); renderAll(); }).catch(showError));
  $('#reset').addEventListener('click', () => resetDemo($('#scenario').value).then(() => { clearLocal(); renderAll(); }).catch(showError));
  $('#unit').addEventListener('change', renderOps);
  $('#lease-form').addEventListener('submit', signLease);
  $('#consent').addEventListener('change', (e) => { $('#nafath-btn').disabled = !e.target.checked; });
  $('#nafath-btn').addEventListener('click', openNafath);
  $('#nafath-cancel').addEventListener('click', () => { $('#nafath').hidden = true; });
  $('#chat-form').addEventListener('submit', (e) => { e.preventDefault(); sendChat($('#chat-input').value.trim()); });
  $$('.chip').forEach((b) => b.addEventListener('click', () => sendChat(t(b.dataset.i18n))));
  $('#ll-approve').addEventListener('click', () => decide('approve'));
  $('#ll-decline').addEventListener('click', () => decide('decline'));
  $('#complete-btn').addEventListener('click', async () => {
    try {
      ui.caseData = await api(`/cases/${ui.caseData.id}/complete-install`, { method: 'POST' });
      renderAll();
    } catch (err) {
      showError(err);
    }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') $('#nafath').hidden = true; });
}

init().catch(showError);
