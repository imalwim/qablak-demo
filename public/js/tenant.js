// Tenant app: follows one request and chats with the agent. Opens on ?case=QB-xxxx, or picks up the
// newest request on its own, so a phone that scanned the hub's QR code just waits for the request.
import { $, $$, app, t, pick, api, initPage, onLang, poll, formatTime, formatVisit, showError } from './lib.js';

const params = new URLSearchParams(location.search);
const ui = { caseId: params.get('case'), caseData: null, pendingText: null, lastJson: '', lastCount: 0 };

const step = (c, key) => c.steps.find((s) => s.key === key).status;

function milestones(c) {
  const lease = step(c, 'lease_verified');
  const released = step(c, 'port_released');
  const portBlocked = released === 'blocked' || step(c, 'previous_lease_checked') === 'blocked';
  const landlord = step(c, 'landlord_approval');
  const booked = step(c, 'technician_booked');
  const online = step(c, 'online');
  const m = {
    lease: lease === 'done' ? 'done' : lease === 'blocked' ? 'blocked' : 'active',
    port: released === 'done' ? 'done' : portBlocked ? 'blocked' : lease === 'done' ? 'active' : 'pending',
    landlord: landlord === 'done' ? 'done' : landlord === 'blocked' ? 'blocked' : landlord === 'active' ? 'active' : 'pending',
    visit: booked === 'done' ? 'done' : landlord === 'done' ? 'active' : 'pending',
    live: online === 'done' ? 'done' : 'pending',
  };
  return m;
}

function headline(c) {
  if (c.status === 'online') return t('headLive');
  if (c.status === 'needs_review') return t('headReview');
  if (c.technician) return t('headVisit', { when: formatVisit(c.technician) });
  if (c.landlordApproval === 'pending') return t('headLandlord');
  if (step(c, 'lease_verified') === 'done') return t('headPort');
  return t('headStart');
}

function render() {
  const c = ui.caseData;
  $('#waiting').hidden = !!c;
  for (const id of ['#home', '#chat', '#chips', '#chat-form']) $(id).hidden = !c;
  $('#t-case').hidden = !c;
  if (!c) return;

  const unit = app.state.units.find((u) => u.id === c.unitId);
  $('#t-case').textContent = c.id;
  $('#t-unit').textContent = `${pick(unit.label)}${app.lang === 'ar' ? '، ' : ', '}${pick(app.state.building.name)}`;
  $('#t-headline').textContent = headline(c);
  $('#home').classList.toggle('live', c.status === 'online');
  const m = milestones(c);
  $$('#strand li').forEach((li) => { li.className = m[li.dataset.m]; });

  renderChat(c);
}

function renderChat(c) {
  const chat = $('#chat');
  $$('.chip').forEach((b) => { b.disabled = !!ui.pendingText; });
  chat.innerHTML = '';
  for (const msg of c.messages) {
    const div = document.createElement('div');
    div.className = `bubble ${msg.from === 'tenant' ? 'tenant' : 'agent'}`;
    div.textContent = pick(msg.text);
    const time = document.createElement('time');
    time.textContent = formatTime(msg.at);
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
  if (count !== ui.lastCount || busy) chat.scrollTop = chat.scrollHeight;
  if (count > ui.lastCount && ui.lastCount && navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(40);
  ui.lastCount = count;
}

async function sendChat(text) {
  if (!ui.caseData || !text || ui.pendingText) return;
  ui.pendingText = text;
  $('#chat-input').value = '';
  render();
  try {
    ui.caseData = await api(`/cases/${ui.caseData.id}/messages`, { method: 'POST', body: { text, lang: app.lang } });
  } catch (err) {
    showError(err);
  } finally {
    ui.pendingText = null;
    render();
  }
}

function dropCase() {
  ui.caseId = null;
  ui.caseData = null;
  ui.lastJson = '';
  ui.lastCount = 0;
  if (params.has('case')) history.replaceState(null, '', '/tenant');
  render();
}

async function refresh() {
  if (ui.pendingText) return;
  if (!ui.caseId) {
    const { cases } = await api('/cases');
    if (!cases.length) return;
    ui.caseId = cases[0].id;
  }
  try {
    const c = await api(`/cases/${ui.caseId}`);
    const json = JSON.stringify(c);
    if (json === ui.lastJson) return;
    ui.lastJson = json;
    ui.caseData = c;
    render();
  } catch (err) {
    if (err.status === 404) dropCase();
    else throw err;
  }
}

async function init() {
  await initPage({ onReset: dropCase, onState: () => { if (ui.caseData) render(); } });
  onLang(render);
  await refresh().catch(() => {});
  render();
  poll(refresh, 900);
  $('#chat-form').addEventListener('submit', (e) => { e.preventDefault(); sendChat($('#chat-input').value.trim()); });
  $$('.chip').forEach((b) => b.addEventListener('click', () => sendChat(t(b.dataset.i18n))));
}

init().catch(showError);
