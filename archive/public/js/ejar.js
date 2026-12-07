// Ejar portal (simulated): document a lease, then ask for home fiber with it.
import { $, app, t, pick, api, initPage, onLang, poll, formatDate, qrSvg, phoneUrl, showError } from './lib.js';
import { statusLabel } from './render.js';

const DEFAULT_NAME = { ar: 'خالد', en: 'Khalid' };
const ui = { lease: null, caseData: null, nafathAnswer: null };

// Keep the lease and case across a page refresh, but forget them when any screen resets the demo.
function save() {
  sessionStorage.setItem('qablak-ejar', JSON.stringify({ epoch: app.epoch, lease: ui.lease, caseId: ui.caseData && ui.caseData.id }));
}
async function restore() {
  try {
    const saved = JSON.parse(sessionStorage.getItem('qablak-ejar') || 'null');
    if (!saved || saved.epoch !== app.epoch) return;
    ui.lease = saved.lease;
    if (saved.caseId) ui.caseData = await api(`/cases/${saved.caseId}`);
  } catch (err) {
    ui.lease = null;
    ui.caseData = null;
  }
}

function renderStatic() {
  const s = app.state;
  $('#building-line').textContent = `${pick(s.building.name)}${app.lang === 'ar' ? '، ' : ', '}${pick(s.building.district)}`;
  $('#landlord-name').textContent = pick(s.building.landlord.name);
  const name = $('#tenant');
  if (!name.value || Object.values(DEFAULT_NAME).includes(name.value)) name.value = DEFAULT_NAME[app.lang];
  const who = (ui.lease && ui.lease.tenant.en) || name.value;
  $('#user-name').textContent = who;
  $('#avatar').textContent = who.trim().charAt(0);

  const sel = $('#unit');
  const current = sel.value || s.selectedUnit;
  sel.innerHTML = '';
  for (const u of s.units) {
    const opt = document.createElement('option');
    opt.value = u.id;
    opt.textContent = `${pick(u.label)}${app.lang === 'ar' ? '، ' : ', '}${pick(s.building.name)}`;
    sel.appendChild(opt);
  }
  sel.value = current;
}

function render() {
  const s = app.state;
  const lease = ui.lease;
  const c = ui.caseData;
  $('#lease-form').hidden = !!lease;
  $('#lease-done').hidden = !lease;
  if (lease) {
    const unit = s.units.find((u) => u.id === lease.unitId);
    $('#lease-id').textContent = lease.id;
    $('#lease-unit').textContent = pick(unit.label);
    $('#lease-start').textContent = formatDate(lease.start);
    $('#lease-end').textContent = formatDate(lease.end, { day: 'numeric', month: 'long', year: 'numeric' });
    $('#lease-landlord').textContent = pick(s.building.landlord.name);
  }

  for (const id of ['#svc-electricity', '#svc-water']) {
    $(id).classList.toggle('done', !!lease);
    $(`${id} .svc-state`).textContent = lease ? t('meterMoved') : t('servicesLocked');
  }
  $('#svc-fiber').classList.toggle('active', !!lease);
  $('#fiber-locked').hidden = !!lease;
  $('#fiber-ready').hidden = !lease || !!c;
  $('#fiber-sent').hidden = !c;
  if (c) {
    $('#case-id').textContent = c.id;
    $('#case-pill').textContent = statusLabel(c.status);
    $('#case-pill').className = `pill ${c.status}`;
    const url = phoneUrl(`/tenant?case=${encodeURIComponent(c.id)}`);
    if ($('#qr-case').dataset.url !== url) {
      $('#qr-case').innerHTML = qrSvg(url);
      $('#qr-case').dataset.url = url;
    }
    $('#tenant-link').href = `/tenant?case=${encodeURIComponent(c.id)}`;
  }
}

async function signLease(e) {
  e.preventDefault();
  try {
    ui.lease = await api('/leases', { method: 'POST', body: { unitId: $('#unit').value, tenantName: $('#tenant').value.trim() || DEFAULT_NAME[app.lang], moveIn: $('#movein').value } });
    save();
    renderStatic();
    render();
  } catch (err) {
    showError(err);
  }
}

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
    save();
    render();
  } catch (err) {
    showError(err);
  }
}

function clearLocal() {
  ui.lease = null;
  ui.caseData = null;
  sessionStorage.removeItem('qablak-ejar');
  $('#consent').checked = false;
  $('#nafath-btn').disabled = true;
  $('#movein').value = app.state.defaultMoveIn;
  $('#unit').value = app.state.selectedUnit;
}

async function init() {
  await initPage({
    onReset: () => { clearLocal(); renderStatic(); },
    onState: () => { if (app.config) render(); },
  });
  await restore();
  $('#movein').value = app.state.defaultMoveIn;
  renderStatic();
  $('#unit').value = ui.lease ? ui.lease.unitId : app.state.selectedUnit;
  render();
  onLang(() => { renderStatic(); render(); });

  poll(async () => {
    if (!ui.caseData) return;
    ui.caseData = await api(`/cases/${ui.caseData.id}`);
    render();
  }, 1500);

  $('#lease-form').addEventListener('submit', signLease);
  $('#tenant').addEventListener('input', () => {
    const who = $('#tenant').value || ' ';
    $('#user-name').textContent = who;
    $('#avatar').textContent = who.trim().charAt(0);
  });
  $('#consent').addEventListener('change', (e) => { $('#nafath-btn').disabled = !e.target.checked; });
  $('#nafath-btn').addEventListener('click', openNafath);
  $('#nafath-cancel').addEventListener('click', () => { $('#nafath').hidden = true; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') $('#nafath').hidden = true; });
}

init().catch(showError);
