// Rendering pieces shared by the operator console and the stage view.
import { app, t, pick, escapeHtml } from './lib.js';

// Step labels before a case exists (same keys as the server's steps).
export const STEP_FALLBACK = [
  { key: 'lease_verified', label: { ar: 'التحقق من العقد في إيجار', en: 'Lease verified on Ejar' } },
  { key: 'port_checked', label: { ar: 'فحص منفذ الألياف', en: 'Fiber port checked' } },
  { key: 'previous_lease_checked', label: { ar: 'التأكد من انتهاء عقد الساكن السابق', en: 'Previous lease confirmed ended' } },
  { key: 'port_released', label: { ar: 'تحرير المنفذ', en: 'Port released' } },
  { key: 'previous_tenant_notified', label: { ar: 'إشعار الساكن السابق', en: 'Previous tenant notified' } },
  { key: 'landlord_approval', label: { ar: 'موافقة المالك على دخول غرفة الاتصالات', en: 'Landlord approves building access' } },
  { key: 'technician_booked', label: { ar: 'حجز موعد الفني', en: 'Technician booked' } },
  { key: 'online', label: { ar: 'الإنترنت يشتغل', en: 'Internet live' } },
];

const ICONS = { done: '✓', blocked: '!', skipped: '–', active: '•' };
const STATE_KEY = { pending: 'stepPending', active: 'stepActive', done: 'stepDone', blocked: 'stepBlocked', skipped: 'stepSkipped' };

export function renderSteps(list, caseData) {
  const steps = caseData ? caseData.steps : STEP_FALLBACK.map((s) => ({ ...s, status: 'pending' }));
  list.innerHTML = '';
  steps.forEach((s, i) => {
    const li = document.createElement('li');
    li.className = `step ${s.status}`;
    li.innerHTML = `
      <span class="step-icon" aria-hidden="true">${ICONS[s.status] || i + 1}</span>
      <div>
        <div class="step-title"><span></span><span class="step-state"></span></div>
        <div class="step-detail"></div>
      </div>`;
    li.querySelector('.step-title span').textContent = pick(s.label);
    li.querySelector('.step-state').textContent = t(STATE_KEY[s.status]);
    li.querySelector('.step-detail').textContent = pick(s.detail);
    list.appendChild(li);
  });
}

export function renderPanel(el, state, focusUnit) {
  el.innerHTML = '';
  for (const u of state.units) {
    const p = state.ports[u.portId];
    const div = document.createElement('div');
    div.className = `port ${p.status}${u.id === focusUnit ? ' focus' : ''}`;
    div.innerHTML = '<span class="port-ring"><span class="port-core"></span></span><span class="port-label"></span>';
    div.querySelector('.port-label').textContent = pick(u.label);
    div.title = `${u.portId}: ${p.status}`;
    el.appendChild(div);
  }
}

export function renderLog(list, entries, countEl) {
  if (countEl) countEl.textContent = entries.length ? `(${entries.length})` : '';
  if (!entries.length) {
    list.innerHTML = `<li class="muted small">${escapeHtml(t('noLog'))}</li>`;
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

export function statusLabel(status) {
  const map = t('caseStatus');
  return (map && map[status]) || status;
}

export function approvalLabel(status) {
  const map = t('approval');
  return (map && map[status]) || status;
}

export function latestNotice(state) {
  const list = state ? state.notifications : [];
  return list.length ? pick(list[list.length - 1].text) : '';
}

export { app };
