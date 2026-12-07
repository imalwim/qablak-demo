// Operator console: live fiber requests, and the ghost-port radar across the portfolio.
import { $, $$, app, t, pick, api, initPage, onLang, resetDemo, poll, formatTime, formatNumber, formatSAR, formatDuration, showError } from './lib.js';
import { renderSteps, renderPanel, renderLog, statusLabel, approvalLabel, latestNotice } from './render.js';

const ui = {
  view: 'requests',
  cases: [],
  selected: null,
  follow: true,
  caseData: null,
  lastJson: '',
  portfolio: null,
  scan: null,
  revealed: Infinity,
  scanning: false,
  tab: 'eligible',
  releaseSummary: null,
  price: Number(localStorage.getItem('qablak-price')) || 287.5,
  dots: new Map(),
  blds: new Map(),
};

const flat = (n) => (app.lang === 'ar' ? `شقة ${n}` : `Flat ${n}`);
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Views ----------
function setView(view) {
  ui.view = view === 'radar' ? 'radar' : 'requests';
  $('#view-requests').hidden = ui.view !== 'requests';
  $('#view-radar').hidden = ui.view !== 'radar';
  $$('.ops-nav a').forEach((a) => a.classList.toggle('on', a.dataset.view === ui.view));
  if (ui.view === 'radar' && !ui.scanning) loadPortfolio().catch(showError);
}

// ---------- Requests ----------
async function refreshCases() {
  const { cases } = await api('/cases');
  ui.cases = cases;
  if (!cases.length) {
    ui.selected = null;
    ui.caseData = null;
  } else if (ui.follow || !cases.some((c) => c.id === ui.selected)) {
    ui.selected = cases[0].id;
  }
  const c = ui.selected ? await api(`/cases/${ui.selected}`).catch(() => null) : null;
  const json = JSON.stringify([cases, c]);
  if (json === ui.lastJson) return;
  ui.lastJson = json;
  ui.caseData = c;
  renderRequests();
}

function renderRequests() {
  const cases = ui.cases;
  const open = cases.filter((c) => c.status !== 'online').length;
  $('#kpi-open').textContent = open;
  $('#kpi-review').textContent = cases.filter((c) => c.status === 'needs_review').length;
  $('#kpi-live').textContent = cases.filter((c) => c.status === 'online').length;
  const timed = cases.find((c) => c.portReleaseMs != null);
  $('#kpi-release').textContent = timed ? formatDuration(timed.portReleaseMs) : '–';
  $('#nav-count').textContent = open || '';

  const body = $('#cases-body');
  body.innerHTML = '';
  for (const c of cases) {
    const tr = document.createElement('tr');
    tr.className = c.id === ui.selected ? 'on' : '';
    tr.innerHTML = `<td class="case-id ltr"></td><td></td><td></td><td><span class="pill"></span></td><td><span class="progress"><span class="bar"><span></span></span><span class="num"></span></span></td><td class="num"></td>`;
    const tds = tr.children;
    tds[0].textContent = c.id;
    tds[1].textContent = c.tenantName;
    tds[2].textContent = pick(c.unitLabel);
    tds[3].firstChild.textContent = statusLabel(c.status);
    tds[3].firstChild.className = `pill ${c.status}`;
    tds[4].querySelector('.bar span').style.width = `${Math.round((c.stepsDone / c.stepsTotal) * 100)}%`;
    tds[4].querySelector('.num').textContent = `${c.stepsDone}/${c.stepsTotal}`;
    tds[5].textContent = formatTime(c.createdAt);
    tr.addEventListener('click', () => {
      ui.selected = c.id;
      ui.follow = c.id === ui.cases[0].id;
      ui.lastJson = '';
      refreshCases().catch(showError);
    });
    body.appendChild(tr);
  }
  $('#no-cases').hidden = cases.length > 0;
  $('#cases-table').hidden = cases.length === 0;

  const d = ui.caseData;
  $('#detail').hidden = !d;
  if (!d) return;
  const unit = app.state.units.find((u) => u.id === d.unitId);
  $('#d-title').textContent = d.id;
  $('#d-status').textContent = statusLabel(d.status);
  $('#d-status').className = `pill ${d.status}`;
  $('#d-sub').textContent = `${d.tenantName}${app.lang === 'ar' ? '، ' : ', '}${pick(unit.label)}${app.lang === 'ar' ? '، ' : ', '}${pick(app.state.building.name)}`;
  renderSteps($('#d-steps'), d);
  $('#d-building').textContent = `${pick(app.state.building.name)} (${app.state.building.panelId})`;
  renderPanel($('#d-panel'), app.state, d.unitId);
  $('#d-landlord').textContent = approvalLabel(d.landlordApproval);
  $('#d-landlord').className = `pill ${d.landlordApproval}`;
  $('#complete-btn').disabled = !(d.technician && d.status !== 'online');
  const notice = latestNotice(app.state);
  $('#d-sms').hidden = !notice;
  $('#d-sms-text').textContent = notice;
  renderLog($('#d-log'), d.log, $('#d-log-count'));
}

// ---------- Ghost-port radar ----------
async function loadPortfolio() {
  ui.portfolio = await api('/portfolio');
  ui.scan = ui.portfolio.lastScan;
  buildWall();
  paint();
}

function buildWall() {
  const wall = $('#wall');
  wall.innerHTML = '';
  ui.dots.clear();
  ui.blds.clear();
  for (const b of ui.portfolio.buildings) {
    const card = document.createElement('div');
    card.className = 'bld';
    const name = document.createElement('span');
    name.className = 'bld-name';
    name.textContent = b.live ? `${pick(b.name)} (${t('liveBuilding')})` : pick(b.name);
    name.title = `${pick(b.name)}, ${pick(b.district)}`;
    const dots = document.createElement('div');
    dots.className = 'dots';
    for (const p of b.ports) {
      const dot = document.createElement('span');
      dot.className = 'wd';
      dot.title = `${flat(p.unit)} (${p.id})`;
      dots.appendChild(dot);
      ui.dots.set(`${b.id}:${p.id}`, { el: dot, port: p });
    }
    card.append(name, dots);
    wall.appendChild(card);
    ui.blds.set(b.id, card);
  }
}

function paint() {
  if (!ui.portfolio) return;
  const buildings = ui.portfolio.buildings;
  const findings = ui.scan ? ui.scan.findings : [];
  const byId = new Map(findings.map((f) => [f.id, f]));
  const revealedIds = new Set(buildings.slice(0, ui.revealed === Infinity ? buildings.length : ui.revealed).map((b) => b.id));

  buildings.forEach((b, i) => {
    let ghost = false;
    for (const p of b.ports) {
      const { el } = ui.dots.get(`${b.id}:${p.id}`);
      const f = byId.get(`${b.id}:${p.id}`);
      let cls = p.status;
      if (p.released && p.status === 'free') cls = 'released';
      if (f && revealedIds.has(b.id)) cls = f.released ? 'released' : f.verdict;
      if (cls === 'eligible') ghost = true;
      el.className = `wd ${cls}`;
    }
    const card = ui.blds.get(b.id);
    card.className = `bld${b.live ? ' live' : ''}${ghost ? ' has-ghost' : ''}${ui.scanning && i === ui.revealed - 1 ? ' sweep' : ''}`;
  });

  const scanned = !!ui.scan;
  const shown = findings.filter((f) => revealedIds.has(f.buildingId));
  const eligible = shown.filter((f) => f.verdict === 'eligible');
  const pending = eligible.filter((f) => !f.released);
  const portsShown = buildings.filter((b) => revealedIds.has(b.id)).reduce((n, b) => n + b.ports.length, 0);
  $('#rk-buildings').textContent = scanned ? formatNumber(revealedIds.size) : '–';
  $$('.rk .unit').forEach((u) => { u.hidden = !scanned; });
  $('#rk-ports').textContent = scanned ? t('kBuildingsPorts', { n: formatNumber(portsShown) }) : '';
  $('#rk-ghosts').textContent = scanned ? formatNumber(pending.length) : '–';
  $('#rk-lost').textContent = scanned ? formatNumber(Math.round((eligible.reduce((n, f) => n + f.idleDays, 0) * ui.price) / 30)) : '–';
  $('#rk-back').textContent = scanned ? formatNumber(Math.round(eligible.length * ui.price)) : '–';

  $('#scan-btn').textContent = ui.scanning ? t('scanning') : scanned ? t('rescan') : t('scan');
  $('#scan-btn').disabled = ui.scanning;
  const counts = { eligible: 0, living: 0, review: 0 };
  for (const f of shown) counts[f.verdict] += 1;
  for (const k of Object.keys(counts)) $(`#n-${k}`).textContent = scanned ? counts[k] : '';
  $$('.tabs button').forEach((b) => {
    b.classList.toggle('on', b.dataset.tab === ui.tab);
    b.setAttribute('aria-selected', String(b.dataset.tab === ui.tab));
  });
  const release = $('#release-btn');
  const allDone = pending.length === 0 && eligible.some((f) => f.released);
  release.textContent = allDone ? t('released') : t('releaseN', { n: formatNumber(pending.length) });
  release.disabled = ui.scanning || pending.length === 0;
  release.hidden = !scanned;

  const summary = $('#release-summary');
  summary.hidden = !ui.releaseSummary;
  if (ui.releaseSummary) summary.textContent = t('releasedSummary', { n: formatNumber(ui.releaseSummary.released), debt: formatNumber(ui.releaseSummary.debtRetainedSAR) });

  $('#before-scan').hidden = scanned;
  const table = $('#findings-table');
  table.hidden = !scanned || ui.scanning;
  if (!scanned || ui.scanning) return;
  const body = $('#findings-body');
  body.innerHTML = '';
  for (const f of shown.filter((x) => x.verdict === ui.tab)) body.appendChild(findingRow(f));
}

function findingRow(f) {
  const tr = document.createElement('tr');
  tr.innerHTML = '<td><span class="b"></span><span class="sub"></span></td><td><span class="u"></span><span class="sub"></span></td><td class="ltr num"></td><td class="num"></td><td></td><td class="num"></td><td><span class="verdict"></span></td>';
  const td = tr.children;
  td[0].querySelector('.b').textContent = pick(f.building);
  td[0].querySelector('.sub').textContent = pick(f.district);
  td[1].querySelector('.u').textContent = flat(f.unit);
  td[1].querySelector('.sub').textContent = f.portId;
  td[2].textContent = f.accountId;
  td[3].textContent = formatSAR(f.balanceSAR);
  td[4].textContent = f.verdict === 'eligible' ? t('ejarEnded', { n: f.leaseEndedDaysAgo }) : f.verdict === 'living' ? t('ejarActive', { n: f.overdueDays }) : t('ejarNone');
  td[5].textContent = f.verdict === 'eligible' ? `${f.idleDays} ${t('days')}` : '–';
  const v = td[6].firstChild;
  const key = f.released ? 'released' : f.verdict;
  v.className = `verdict ${key}`;
  v.textContent = f.released ? t('released') : { eligible: t('decRelease'), living: t('decBilling'), review: t('decReview') }[f.verdict];
  return tr;
}

async function runScan() {
  ui.scanning = true;
  ui.releaseSummary = null;
  ui.tab = 'eligible';
  try {
    const scan = await api('/portfolio/scan', { method: 'POST' });
    ui.portfolio = await api('/portfolio');
    buildWall();
    ui.scan = scan;
    const total = ui.portfolio.buildings.length;
    if (!reducedMotion()) {
      ui.revealed = 0;
      const stepMs = Math.max(30, Math.round(2400 / total));
      await new Promise((resolve) => {
        const timer = setInterval(() => {
          ui.revealed += 1;
          paint();
          if (ui.revealed >= total) {
            clearInterval(timer);
            resolve();
          }
        }, stepMs);
      });
    }
  } catch (err) {
    showError(err);
  } finally {
    ui.revealed = Infinity;
    ui.scanning = false;
    paint();
  }
}

async function releaseEligible() {
  $('#release-btn').disabled = true;
  try {
    const result = await api('/portfolio/release', { method: 'POST', body: {} });
    ui.releaseSummary = result;
    ui.scan = result.lastScan;
    ui.portfolio = await api('/portfolio');
    paint();
  } catch (err) {
    showError(err);
  }
}

// ---------- Wire up ----------
function onReset() {
  ui.selected = null;
  ui.follow = true;
  ui.caseData = null;
  ui.lastJson = '';
  ui.scan = null;
  ui.releaseSummary = null;
  if (ui.view === 'radar') loadPortfolio().catch(showError);
}

async function init() {
  await initPage({
    onReset,
    onState: () => {
      if (!app.config) return;
      if (ui.caseData) renderRequests();
      if (ui.view === 'radar' && !ui.scanning) loadPortfolio().catch(() => {});
    },
  });
  $('#price').value = ui.price;
  setView(location.hash.replace('#', ''));
  window.addEventListener('hashchange', () => setView(location.hash.replace('#', '')));
  onLang(() => {
    renderRequests();
    if (ui.portfolio) { buildWall(); paint(); }
  });

  await refreshCases().catch(() => {});
  renderRequests();
  poll(refreshCases, 1000);

  $('#reset').addEventListener('click', () => resetDemo(app.state.selectedUnit).then(onReset).catch(showError));
  $('#complete-btn').addEventListener('click', async () => {
    try {
      await api(`/cases/${ui.selected}/complete-install`, { method: 'POST' });
      ui.lastJson = '';
      await refreshCases();
    } catch (err) {
      showError(err);
    }
  });
  $('#scan-btn').addEventListener('click', runScan);
  $('#release-btn').addEventListener('click', releaseEligible);
  $$('.tabs button').forEach((b) => b.addEventListener('click', () => { ui.tab = b.dataset.tab; paint(); }));
  $('#price').addEventListener('input', (e) => {
    ui.price = Math.max(0, Number(e.target.value) || 0);
    localStorage.setItem('qablak-price', String(ui.price));
    paint();
  });
}

init().catch(showError);
