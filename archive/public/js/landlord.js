// Landlord app (simulated Ejar landlord view): approve the technician's visit with one tap.
import { $, app, t, pick, api, initPage, onLang, poll, formatDate, formatTime, showError } from './lib.js';

const ui = { data: null, lastJson: '', seen: new Set(), first: true, busy: new Set() };

function render() {
  const d = ui.data;
  if (!d) return;
  const name = pick(d.landlord.name).replace(/\s*\(.*\)\s*/, '');
  $('#hello').textContent = t('hello', { name });
  $('#property').textContent = pick(d.building);

  const box = $('#pending');
  box.innerHTML = '';
  for (const r of d.pending) box.appendChild(requestCard(r));
  $('#pending-count').textContent = d.pending.length || '';
  $('#empty').hidden = d.pending.length > 0;

  $('#history-wrap').hidden = d.history.length === 0;
  const list = $('#history');
  list.innerHTML = '';
  const decided = t('decided');
  for (const r of d.history) {
    const li = document.createElement('li');
    li.innerHTML = '<span class="who"><strong><span class="u"></span>: <bdi></bdi></strong><span class="small muted"></span></span><span class="when"><span class="pill"></span><time class="small muted"></time></span>';
    li.querySelector('strong .u').textContent = pick(r.unitLabel);
    li.querySelector('strong bdi').textContent = r.tenantName;
    li.querySelector('.who .small').textContent = t('reqTitle');
    li.querySelector('.pill').textContent = decided[r.status] || r.status;
    li.querySelector('.pill').className = `pill ${r.status}`;
    li.querySelector('time').textContent = formatTime(r.decidedAt);
    list.appendChild(li);
  }
}

function requestCard(r) {
  const node = $('#request-tpl').content.firstElementChild.cloneNode(true);
  node.querySelector('.l-req-title').textContent = t('reqTitle');
  node.querySelector('.l-req-time').textContent = formatTime(r.requestedAt);
  node.querySelector('.l-req-body').textContent = t('reqBody', { tenant: r.tenantName, flat: pick(r.unitLabel) });
  node.querySelector('.m-lease').textContent = t('reqLease');
  node.querySelector('.v-lease').textContent = r.leaseId;
  node.querySelector('.m-movein').textContent = t('reqMoveIn');
  node.querySelector('.v-movein').textContent = formatDate(r.moveIn, { weekday: 'long', day: 'numeric', month: 'long' });
  node.querySelector('.m-from').textContent = t('reqFrom');
  node.querySelector('.v-from').textContent = t('reqFromValue');
  const approve = node.querySelector('.l-approve');
  const decline = node.querySelector('.l-decline');
  approve.textContent = t('approve');
  decline.textContent = t('decline');
  const busy = ui.busy.has(r.caseId);
  approve.disabled = busy;
  decline.disabled = busy;
  approve.addEventListener('click', () => decide(r.caseId, 'approve'));
  decline.addEventListener('click', () => decide(r.caseId, 'decline'));
  return node;
}

async function decide(caseId, decision) {
  ui.busy.add(caseId);
  render();
  try {
    await api(`/approvals/${caseId}`, { method: 'POST', body: { decision } });
  } catch (err) {
    if (err.status !== 409) showError(err); // 409: already decided (for example by the demo's timeout)
  } finally {
    ui.busy.delete(caseId);
    await refresh();
  }
}

function announce(r) {
  const banner = $('#banner');
  banner.textContent = t('newRequestBanner', { flat: pick(r.unitLabel) });
  banner.hidden = false;
  if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate([120, 60, 120]);
  clearTimeout(announce.timer);
  announce.timer = setTimeout(() => { banner.hidden = true; }, 3500);
}

async function refresh() {
  const d = await api('/approvals');
  const json = JSON.stringify(d);
  if (json === ui.lastJson) return;
  ui.lastJson = json;
  ui.data = d;
  for (const r of d.pending) {
    if (!ui.seen.has(r.caseId) && !ui.first) announce(r);
    ui.seen.add(r.caseId);
  }
  ui.first = false;
  render();
}

async function init() {
  await initPage({ onReset: () => { ui.seen.clear(); ui.lastJson = ''; ui.first = true; } });
  onLang(render);
  await refresh();
  poll(refresh, 900);
}

init().catch(showError);
