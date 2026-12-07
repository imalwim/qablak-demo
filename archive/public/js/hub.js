import { $, app, pick, initPage, onLang, resetDemo, qrSvg, phoneUrl, showError } from './lib.js';

function renderScenarios() {
  const sel = $('#scenario');
  sel.innerHTML = '';
  for (const s of app.config.scenarios) {
    const opt = document.createElement('option');
    opt.value = s.unitId;
    opt.textContent = pick(s.title);
    sel.appendChild(opt);
  }
  sel.value = app.state.selectedUnit || 'U6';
}

function renderQr() {
  $('#qr-tenant').innerHTML = qrSvg(phoneUrl('/tenant'));
  $('#qr-landlord').innerHTML = qrSvg(phoneUrl('/landlord'));
  $('#lan-url').textContent = phoneUrl('').replace(/^https?:\/\//, '');
}

function renderCounts(s) {
  $('#count-cases').textContent = s.caseCount;
  $('#count-approvals').textContent = s.pendingApprovals;
  $('#count-approvals-wrap').hidden = !s.pendingApprovals;
  if ($('#scenario').value !== s.selectedUnit && document.activeElement !== $('#scenario')) $('#scenario').value = s.selectedUnit;
}

async function init() {
  await initPage({ onState: renderCounts });
  renderScenarios();
  renderQr();
  onLang(renderScenarios);
  $('#scenario').addEventListener('change', (e) => resetDemo(e.target.value).catch(showError));
  $('#reset').addEventListener('click', () => resetDemo($('#scenario').value).catch(showError));
}

init().catch(showError);
