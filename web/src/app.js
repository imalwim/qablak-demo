/* ===== App: the hub and the four apps, routed on the page's #hash ===== */
const App = (() => {
  const ARTIFACT_URL = '__ARTIFACT_URL__';
  const root = document.getElementById('app');
  let S = null;
  let current = null;
  let currentName = null;
  let mountedLang = null;
  let pendingLang = null;
  let pendingLangAt = 0;

  // ---------- Language and text ----------
  const L = () => {
    if (pendingLang && Date.now() - pendingLangAt < 4000 && S && S.lang !== pendingLang) return pendingLang;
    return S ? S.lang : 'ar';
  };
  function t(key, vars) {
    let s = STRINGS[L()][key];
    if (s === undefined) s = STRINGS.en[key];
    if (s === undefined) return key;
    if (typeof s === 'string' && vars) s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
    return s;
  }
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const T = (k, v) => esc(t(k, v));
  const pk = (v) => (v == null ? '' : typeof v === 'string' ? v : v[L()] ?? v.en ?? '');
  const P = (v) => esc(pk(v));
  const comma = () => (L() === 'ar' ? '، ' : ', ');
  function plural(key, n) {
    const m = t(key);
    const form = n === 0 ? m[0] : n === 1 ? m[1] : n === 2 ? m[2] : n <= 10 ? m.few : m.many;
    return form.replace('{n}', fmtNum(n));
  }

  // ---------- Formatting (Western digits in both languages) ----------
  const loc = () => (L() === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB');
  const fmtNum = (n, d = 0) => new Intl.NumberFormat(L() === 'ar' ? 'ar-SA-u-nu-latn' : 'en-GB', { maximumFractionDigits: d }).format(n);
  const fmtDate = (d, o = { weekday: 'long', day: 'numeric', month: 'long' }) => (d ? new Intl.DateTimeFormat(loc(), o).format(new Date(`${d.slice(0, 10)}T12:00:00`)) : '');
  const fmtTime = (iso) => (iso ? new Intl.DateTimeFormat(L() === 'ar' ? 'ar-SA-u-nu-latn' : 'en-GB', { hour: 'numeric', minute: '2-digit' }).format(new Date(iso)) : '');
  const fmtSAR = (n) => (L() === 'ar' ? `${fmtNum(n)} ريال` : `SAR ${fmtNum(n)}`);
  function fmtDur(ms) {
    if (ms == null) return '–';
    const s = ms / 1000;
    if (s < 60) return L() === 'ar' ? `${fmtNum(s, s < 10 ? 1 : 0)} ثانية` : `${fmtNum(s, s < 10 ? 1 : 0)} sec`;
    const m = Math.floor(s / 60);
    return L() === 'ar' ? `${m} د ${Math.round(s % 60)} ث` : `${m} min ${Math.round(s % 60)} s`;
  }
  const fmtVisit = (tc) => (tc ? `${fmtDate(tc.date)}${comma()}${pk(Engine.WINDOWS[tc.window])}` : '');
  const flat = (n) => t('flat', { n });

  // ---------- Icons ----------
  const ic = (d, fill) => `<svg viewBox="0 0 24 24" fill="${fill ? 'currentColor' : 'none'}" stroke="${fill ? 'none' : 'currentColor'}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    laptop: ic('<rect x="4" y="5" width="16" height="11" rx="1.6"/><path d="M2 19h20"/>'),
    phone: ic('<rect x="7" y="2.5" width="10" height="19" rx="2.6"/><path d="M11 18.5h2"/>'),
    bolt: ic('<path d="M13 2 4 14h6.5L9 22l9-12h-6.5z"/>', true),
    drop: ic('<path d="M12 2.5s7 7.4 7 12.6a7 7 0 0 1-14 0C5 9.9 12 2.5 12 2.5z"/>', true),
    fiber: ic('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3" fill="currentColor"/>'),
    check: ic('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    refresh: ic('<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v5h-5"/>'),
    grid: ic('<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>'),
    home: ic('<path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>'),
    shield: ic('<path d="M12 3l7.5 3v5.6c0 4.8-3.2 8-7.5 9.4-4.3-1.4-7.5-4.6-7.5-9.4V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>'),
    door: ic('<path d="M6 21V4h12v17"/><path d="M3 21h18"/><circle cx="14.5" cy="12.5" r="1" fill="currentColor"/>'),
    port: ic('<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/><path d="M12 2.5v2M12 19.5v2"/>'),
    radar: ic('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12l6-6"/>'),
    list: ic('<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/>'),
    send: ic('<path d="M3 11.5 20.5 4 13 21l-2.2-7.3z"/>', true),
    msg: ic('<path d="M4 5h16v11H9l-5 4z"/>'),
    house: ic('<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M9.5 20v-6h5v6"/>'),
  };
  const LOGO = (dark) => `<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="10" fill="${dark ? '#14202E' : '#F3C32B'}"/><circle cx="20" cy="20" r="10.5" fill="#fff" stroke="${dark ? '#F3C32B' : '#14202E'}" stroke-width="3.2"/><circle cx="20" cy="20" r="3.8" fill="#EE7C1A"/></svg>`;
  const FACE = '<svg class="face" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="14" fill="#F3C32B"/><circle cx="14" cy="14" r="7.5" fill="#fff" stroke="#14202E" stroke-width="2.4"/><circle cx="14" cy="14" r="2.8" fill="#EE7C1A"/></svg>';
  const stamp = () => `<svg class="stamp" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="55" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="60" r="46" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="60" y="58" text-anchor="middle" font-family="${L() === 'ar' ? 'Noto Kufi Arabic' : 'Barlow Condensed'}" font-weight="700" font-size="${L() === 'ar' ? 19 : 21}" fill="currentColor">${T('stamp')}</text><text x="60" y="80" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="14" fill="currentColor">${esc(S.today)}</text></svg>`;

  // ---------- Small pieces ----------
  function toast(msg, ok) {
    let box = document.querySelector('.toasts');
    if (!box) {
      box = document.createElement('div');
      box.className = 'toasts';
      box.setAttribute('role', 'status');
      document.body.appendChild(box);
    }
    const el = document.createElement('div');
    el.className = `toast${ok ? ' ok' : ''}`;
    el.innerHTML = '<i></i><span></span>';
    el.querySelector('span').textContent = msg;
    box.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }
  const langSeg = () => `<div class="seg" role="group" aria-label="Language"><button type="button" data-lang="ar" class="${L() === 'ar' ? 'on' : ''}" aria-pressed="${L() === 'ar'}"><span>عربي</span></button><button type="button" data-lang="en" class="${L() === 'en' ? 'on' : ''}" aria-pressed="${L() === 'en'}"><span>EN</span></button></div>`;
  const langSegSm = () => `<div class="seg" role="group" aria-label="Language"><button type="button" data-lang="ar" class="${L() === 'ar' ? 'on' : ''}"><span>ع</span></button><button type="button" data-lang="en" class="${L() === 'en' ? 'on' : ''}"><span>EN</span></button></div>`;
  function bindLang(el) {
    el.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
  }
  function setLang(lang) {
    if (lang === L()) return;
    pendingLang = lang;
    pendingLangAt = Date.now();
    Sync.dispatch({ type: 'lang', lang });
    remount();
  }
  function qrSvg(text) {
    if (!text || typeof qrcode !== 'function') return '';
    const q = qrcode(0, 'M');
    q.addData(text);
    q.make();
    const n = q.getModuleCount();
    let d = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + 2} ${r + 2}h1v1h-1z`;
    return `<svg viewBox="0 0 ${n + 4} ${n + 4}" shape-rendering="crispEdges" role="img" aria-label="QR"><rect width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${d}" fill="#14202E"/></svg>`;
  }
  function shareUrl(view) {
    let base = ARTIFACT_URL.startsWith('https://') ? ARTIFACT_URL : '';
    if (!base && /^https?:$/.test(location.protocol) && !/claudeusercontent|claude\.ai/.test(location.host)) base = location.href.split('#')[0];
    return base ? `${base}#${view}` : '';
  }
  const latestCase = () => (S.cases.length ? S.cases[S.cases.length - 1] : null);
  const stepOf = (c, key) => c.steps.find((s) => s.key === key).status;
  const statusLabel = (st) => t('caseStatus')[st] || st;
  const approvalLabel = (st) => t('approval')[st] || st;

  // Tracker, fiber panel, agent log: shared by the console and the stage view
  function stepsHtml(c) {
    const steps = c ? c.steps : [];
    const marks = { done: I.check, blocked: '!', skipped: '–' };
    return `<ol class="steps">${steps.map((s, i) => `<li class="step ${s.status}"><span class="step-ic">${marks[s.status] || i + 1}</span><div><div class="step-t"><span>${P(s.label)}</span><span class="step-s">${esc(t('stepState')[s.status])}</span></div>${s.detail ? `<div class="step-d">${P(s.detail)}</div>` : ''}</div></li>`).join('')}</ol>`;
  }
  function panelHtml(focusUnit) {
    return `<div class="panel">${S.units.map((u) => { const p = S.ports[u.portId]; return `<div class="port ${p.status}${u.id === focusUnit ? ' focus' : ''}" title="${esc(u.portId)}"><span class="ring"><span class="core"></span></span><span>${P(u.label)}</span></div>`; }).join('')}</div>
      <ul class="legend"><li><span class="sw active"></span>${T('legendActive')}</li><li><span class="sw held"></span>${T('legendHeld')}</li><li><span class="sw free"></span>${T('legendFree')}</li><li><span class="sw reserved"></span>${T('legendReserved')}</li></ul>`;
  }
  function logHtml(entries) {
    if (!entries.length) return `<p class="muted" style="margin-top:12px">${T('noLog')}</p>`;
    return `<ol>${entries.map((e) => `<li class="${esc(e.type)}"><b>${esc(e.type === 'tool' ? `${e.tool}()` : e.type)}</b><pre>${esc(e.type === 'tool' ? `in:  ${JSON.stringify(e.input)}\nout: ${JSON.stringify(e.output, null, 1)}` : e.message || e.reason || '')}</pre></li>`).join('')}</ol>`;
  }
  function smsHtml() {
    const n = S.notifications[S.notifications.length - 1];
    if (!n) return '';
    return `<div class="card sms"><h3>${I.msg}${T('smsTitle')}</h3><p class="to ltr">${esc(n.to)}</p><p>${P(n.text)}</p></div>`;
  }

  // ---------- Phone frame: a device on a laptop, the whole screen on a phone ----------
  function clock() {
    return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' }).format(new Date());
  }
  const sbar = () => `<div class="sbar"><span class="clk">${clock()}</span><span class="island"></span><span class="icons"><svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor"/><rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor"/><rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor"/><rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor"/></svg><svg viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3" fill="none" stroke="currentColor"/><rect x="2.5" y="2.5" width="15" height="7" rx="1.5" fill="currentColor"/><rect x="23.5" y="4" width="2" height="4" rx="1" fill="currentColor"/></svg></span></div>`;
  setInterval(() => document.querySelectorAll('.sbar .clk').forEach((el) => { el.textContent = clock(); }), 20000);

  // ================= HUB =================
  const STATIONS = [
    { app: 'ejar', name: 'appEjar', who: 'appEjarWho', dev: 'laptop' },
    { app: 'tenant', name: 'appTenant', who: 'appTenantWho', dev: 'phone' },
    { app: 'landlord', name: 'appLandlord', who: 'appLandlordWho', dev: 'phone' },
    { app: 'ops', name: 'appOps', who: 'appOpsWho', dev: 'laptop' },
  ];
  function scenarioOptions(selected) {
    return Engine.SCENARIOS.map((s) => `<option value="${s.unitId}"${s.unitId === selected ? ' selected' : ''}>${P(s.title)}</option>`).join('');
  }
  function resetTo(unitId) {
    Sync.dispatch({ type: 'reset', unitId });
    EJ.clear();
    toast(t('resetDone'), true);
  }
  function syncChip(el) {
    const st = Sync.status();
    el.className = `sync ${st.mode === 'shared' ? 'shared' : ''}`;
    const screens = st.peers.length > 1 ? `${comma()}${plural('nScreens', st.peers.length)}` : '';
    el.textContent = st.mode === 'shared' ? `${t('syncShared')}${screens}` : st.mode === 'local' ? `${t('syncLocal')}${screens}` : t('syncStarting');
  }
  const Hub = {
    mount(el) {
      el.innerHTML = `<div class="hub">
        <header class="hub-top">
          <a class="brand" href="#hub">${LOGO(true)}<span class="wm">Qablak</span><span class="wm-ar">قبلك</span></a>
          <div class="hub-ctrl">
            <label class="pick"><span>${T('scenario')}</span><select id="h-scn">${scenarioOptions(S.selectedUnit)}</select></label>
            ${langSeg()}
            <button type="button" class="btn line sm" id="h-reset">${I.refresh}${T('reset')}</button>
          </div>
        </header>
        <section class="hub-head">
          <h1>${T('hubTitle')}</h1>
          <p class="hub-lead">${T('hubLead')}</p>
          <p class="hub-pick">${T('hubPick')}</p>
        </section>
        <section class="route" aria-label="${T('hubTitle')}">
          <div class="cable" aria-hidden="true"><span class="pulse"></span></div>
          <ol class="stations">${STATIONS.map((s) => `
            <li class="station" data-app="${s.app}">
              <span class="plug" aria-hidden="true"><i></i></span>
              <div class="st-card">
                <div class="st-meta"><span class="dev">${I[s.dev]}${T(s.dev === 'phone' ? 'onPhone' : 'onLaptop')}</span><span class="st-live">${T('notOpen')}</span></div>
                <h2>${T(s.name)}</h2>
                <p>${T(s.who)}</p>
                <div class="st-act">${s.dev === 'phone' && shareUrl(s.app)
                  ? `<div class="qr">${qrSvg(shareUrl(s.app))}</div><div class="qr-side"><span>${T('scanWithPhone')}</span><a class="st-go" href="#${s.app}">${T('openHere')}</a></div>`
                  : `<a class="btn ink st-go" href="#${s.app}">${T('open')}</a>`}</div>
              </div>
            </li>`).join('')}</ol>
        </section>
        <section class="hub-live" id="h-live" aria-live="polite"></section>
        <div class="hub-spacer"></div>
        <footer class="hub-foot">
          <a class="btn line sm" href="#stage">${I.grid}${T('stageView')}</a>
          <span class="sync" id="h-sync"></span>
          <span class="hub-stat" id="h-stat"></span>
        </footer>
      </div>`;
      bindLang(el);
      el.querySelector('#h-scn').addEventListener('change', (e) => resetTo(e.target.value));
      el.querySelector('#h-reset').addEventListener('click', () => resetTo(el.querySelector('#h-scn').value));
    },
    render(el) {
      const sel = el.querySelector('#h-scn');
      if (sel && document.activeElement !== sel) sel.value = S.selectedUnit;
      const open = new Set(Sync.status().peers.map((p) => p.app));
      el.querySelectorAll('.station').forEach((li) => {
        const on = open.has(li.dataset.app) || (li.dataset.app === 'ops' && open.has('radar'));
        li.classList.toggle('on', on);
        li.querySelector('.st-live').textContent = on ? t('liveNow') : t('notOpen');
      });
      syncChip(el.querySelector('#h-sync'));
      // The request in flight, live: who, where it is now, and how fast the port was released
      const c = latestCase();
      const live = el.querySelector('#h-live');
      if (!c) live.innerHTML = `<p class="hl-empty">${T('hubEmpty')}</p>`;
      else {
        const unit = S.units.find((u) => u.id === c.unitId);
        const h = headline(c);
        live.innerHTML = `<div class="hl-id"><span class="num ltr">${esc(c.id)}</span><span><bdi>${esc(c.tenantName)}</bdi>${comma()}${P(unit.label)}</span></div>
          <div class="hl-now"><b>${esc(h.head)}</b><span class="hl-dots">${c.steps.map((s) => `<i class="${esc(s.status)}" title="${P(s.label)}"></i>`).join('')}</span></div>
          <div class="hl-time"><span>${T('kpiRelease')}</span><b>${c.portReleasedAt ? esc(fmtDur(new Date(c.portReleasedAt) - new Date(c.createdAt))) : '–'}</b></div>`;
      }
      const waiting = S.cases.filter((c) => c.landlordApproval === 'pending').length;
      el.querySelector('#h-stat').textContent = S.cases.length ? t('statLine', { cases: plural('nCases', S.cases.length), waiting: plural('nWaiting', waiting) }) : '';
    },
  };

  // ================= EJAR (simulated) =================
  // What this screen did: which lease it documented and whether it sent the request. Kept per demo run.
  const EJ = {
    epoch: null, leaseReq: null, caseSent: false, consent: false, form: { unitId: null, name: null, moveIn: null }, nafath: null,
    sync() {
      if (this.epoch !== S.epoch) {
        if (this.epoch === null) this.load();
        if (this.epoch !== S.epoch) { this.epoch = S.epoch; this.leaseReq = null; this.caseSent = false; this.consent = false; this.form.unitId = null; this.form.moveIn = null; }
        this.save();
      }
    },
    clear() { this.epoch = null; try { sessionStorage.removeItem('qablak.ej'); } catch (e) { /* ignore */ } },
    load() { try { Object.assign(this, JSON.parse(sessionStorage.getItem('qablak.ej') || '{}')); } catch (e) { /* ignore */ } },
    save() { try { sessionStorage.setItem('qablak.ej', JSON.stringify({ epoch: this.epoch, leaseReq: this.leaseReq, caseSent: this.caseSent, consent: this.consent, form: this.form })); } catch (e) { /* ignore */ } },
    lease() { return this.leaseReq ? Object.values(S.leases).find((l) => l.reqId === this.leaseReq) || null : null; },
    kase() { const l = this.lease(); return l ? S.cases.find((c) => c.leaseId === l.id) || null : null; },
    unitId() { return this.form.unitId || S.selectedUnit; },
    name() { return this.form.name || (L() === 'ar' ? 'خالد' : 'Khalid'); },
    moveIn() { return this.form.moveIn || S.defaultMoveIn; },
    document() {
      this.leaseReq = Sync.rid();
      this.save();
      Sync.dispatch({ type: 'lease', unitId: this.unitId(), tenantName: this.name(), moveIn: this.moveIn(), reqId: this.leaseReq });
    },
    request() {
      const l = this.lease();
      if (!l) return;
      this.caseSent = true;
      this.save();
      Sync.dispatch({ type: 'case', leaseId: l.id });
    },
  };

  function unitOptions(selected) {
    return S.units.map((u) => `<option value="${u.id}"${u.id === selected ? ' selected' : ''}>${P(u.label)}${comma()}${P(S.building.name)}</option>`).join('');
  }
  function nafathHtml() {
    return `<div class="modal" id="nafath" hidden><div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="nf-h">
      <h3 id="nf-h">${T('nafathTitle')} <span class="sim">${T('simulated')}</span></h3>
      <p class="muted">${T('nafathBody')}</p>
      <div class="nf-num" id="nf-num"></div>
      <p style="font-size:14px">${T('nafathPick')}</p>
      <div class="nf-opts" id="nf-opts"></div>
      <button type="button" class="btn ghost" id="nf-cancel">${T('cancel')}</button>
    </div></div>`;
  }
  function openNafath(el) {
    const answer = 10 + Math.floor(Math.random() * 89);
    const opts = new Set([answer]);
    while (opts.size < 3) opts.add(10 + Math.floor(Math.random() * 89));
    el.querySelector('#nf-num').textContent = answer;
    const box = el.querySelector('#nf-opts');
    box.innerHTML = '';
    [...opts].sort(() => Math.random() - 0.5).forEach((n) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = n;
      b.addEventListener('click', () => {
        if (n !== answer) { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); return; }
        el.querySelector('#nafath').hidden = true;
        EJ.request();
        renderNow();
      });
      box.appendChild(b);
    });
    el.querySelector('#nafath').hidden = false;
    box.querySelector('button').focus();
  }
  // Binds whatever parts of the Ejar flow are on screen (the full portal or the stage card).
  function bindEjarForm(el) {
    const unit = el.querySelector('#e-unit');
    const name = el.querySelector('#e-name');
    const date = el.querySelector('#e-date');
    const form = el.querySelector('#e-form');
    if (unit) unit.addEventListener('change', () => { EJ.form.unitId = unit.value; EJ.save(); });
    if (name) name.addEventListener('input', () => { EJ.form.name = name.value; EJ.save(); const u = el.querySelector('#e-user'); if (u) u.textContent = name.value; const a = el.querySelector('#e-av'); if (a) a.textContent = (name.value.trim()[0] || '·'); });
    if (date) date.addEventListener('change', () => { EJ.form.moveIn = date.value; EJ.save(); });
    if (form) form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (EJ.leaseReq && !EJ.lease()) return;
      if (name) EJ.form.name = name.value.trim() || EJ.name();
      EJ.document();
      renderNow();
    });
    const consent = el.querySelector('#e-consent');
    if (consent) consent.addEventListener('change', () => { EJ.consent = consent.checked; EJ.save(); renderNow(); });
    const nb = el.querySelector('#e-nafath');
    if (nb) nb.addEventListener('click', () => openNafath(el));
  }
  function bindNafathCancel(el) {
    el.querySelector('#nf-cancel').addEventListener('click', () => { el.querySelector('#nafath').hidden = true; });
  }
  const formHtml = () => `
    <form class="ej-form" id="e-form">
      <label class="field"><span>${T('unit')}</span><select id="e-unit">${unitOptions(EJ.unitId())}</select></label>
      <label class="field"><span>${T('tenantName')}</span><input id="e-name" type="text" maxlength="40" autocomplete="off" value="${esc(EJ.name())}"></label>
      <label class="field"><span>${T('moveIn')}</span><input id="e-date" type="date" value="${esc(EJ.moveIn())}"></label>
      <div class="field"><span>${T('landlord')}</span><span class="ro">${P(S.building.landlord)}</span></div>
      <button type="submit" class="btn blue" id="e-sign">${T('signLease')}</button>
    </form>`;
  const fiberBoxHtml = () => `
    <div class="fiber-box" id="e-fiber">
      <p>${T('readyBody')}</p>
      <label class="check"><input type="checkbox" id="e-consent"${EJ.consent ? ' checked' : ''}><span>${T('consent')}</span></label>
      <button type="button" class="btn blue" id="e-nafath"${EJ.consent ? '' : ' disabled'}>${I.shield}${T('approveNafath')}</button>
    </div>`;
  const handoffHtml = () => `
    <div class="handoff" id="e-handoff">
      ${shareUrl('tenant') ? `<div class="qr">${qrSvg(shareUrl('tenant'))}</div>` : ''}
      <div class="handoff-t">
        <span class="ok"><span class="ok-dot"></span>${T('requestSent')}</span>
        <span>${T('caseNo')} <b class="num ltr" id="e-caseid"></b> <span class="pill" id="e-casepill"></span></span>
        ${shareUrl('tenant') ? `<strong>${T('continueOnPhone')}</strong>` : ''}
        <a href="#tenant">${T('openTenantHere')}</a>
      </div>
    </div>`;

  const Ejar = {
    mount(el) {
      EJ.sync();
      el.innerHTML = `<div class="ej">
        <header class="ej-bar">
          <div class="ej-brand"><span class="ej-mark">${I.house}</span><span class="ej-word">${T('ejarName')}</span><span class="sim">${T('simulated')}</span></div>
          <nav class="ej-crumbs" aria-label="breadcrumb"><span>${T('contracts')}</span><span aria-hidden="true">/</span><b>${T('newLease')}</b></nav>
          <div class="ej-tools">
            <span class="ej-user"><span class="av" id="e-av"></span><span id="e-user"></span></span>
            ${langSeg()}
            <a class="btn line sm" href="#hub">${I.grid}${T('hub')}</a>
          </div>
        </header>
        <main class="ej-main">
          <div class="ej-title">
            <h1>${T('ejarPageTitle')}</h1>
            <ol class="ej-steps" id="e-steps">
              <li data-s="1"><span class="n">1</span>${T('stLease')}</li>
              <li data-s="2"><span class="n">2</span>${T('stDoc')}</li>
              <li data-s="3"><span class="n">3</span>${T('stServices')}</li>
            </ol>
          </div>
          <div class="ej-grid">
            <div class="ej-col">
              <section class="card" id="e-form-card"><div class="card-h"><h2>${T('leaseDetails')}</h2></div>${formHtml()}</section>
              <section class="lease-doc" id="e-doc" hidden></section>
              <section class="card">
                <div class="card-h"><h2>${T('services')}</h2></div>
                <ul class="svc-list">
                  <li class="svc" id="e-elec"><span class="svc-ic">${I.bolt}</span><span class="svc-t"><strong>${T('electricity')}</strong><span>${T('linkedToday')}</span></span><span class="svc-state"></span></li>
                  <li class="svc" id="e-water"><span class="svc-ic">${I.drop}</span><span class="svc-t"><strong>${T('water')}</strong><span>${T('linkedToday')}</span></span><span class="svc-state"></span></li>
                  <li class="svc fiber" id="e-fib"><span class="svc-ic">${I.fiber}</span><span class="svc-t"><strong>${T('fiber')}<span class="tag-new">${T('newTag')}</span></strong><span>${T('fiberBy')}</span></span><span class="svc-state" id="e-fib-state"></span>
                    ${fiberBoxHtml()}${handoffHtml()}
                  </li>
                </ul>
              </section>
            </div>
            <aside class="card ej-next">
              <h2>${T('nextTitle')}</h2>
              <ol>
                <li><span class="ic">${I.port}</span><span>${T('next1')}</span></li>
                <li><span class="ic">${I.check}</span><span>${T('next2')}</span></li>
                <li><span class="ic">${I.door}</span><span>${T('next3')}</span></li>
              </ol>
              <p class="note">${I.shield}<span>${T('privacyNote')}</span></p>
            </aside>
          </div>
        </main>
        ${nafathHtml()}
      </div>`;
      bindLang(el);
      bindEjarForm(el);
      bindNafathCancel(el);
    },
    render(el) {
      EJ.sync();
      const lease = EJ.lease();
      const c = EJ.kase();
      const who = lease ? lease.tenant.en : EJ.name();
      el.querySelector('#e-user').textContent = who;
      el.querySelector('#e-av').textContent = who.trim()[0] || '·';
      const sign = el.querySelector('#e-sign');
      sign.classList.toggle('busy', !!EJ.leaseReq && !lease);
      el.querySelector('#e-form-card').hidden = !!lease;
      const doc = el.querySelector('#e-doc');
      doc.hidden = !lease;
      if (lease && doc.dataset.id !== lease.id + L()) {
        doc.dataset.id = lease.id + L();
        const unit = S.units.find((u) => u.id === lease.unitId);
        doc.innerHTML = `<header><h2>${T('contractTitle')}</h2><span class="num ltr">${esc(lease.id)}</span></header>
          <dl>
            <div><dt>${T('lessor')}</dt><dd>${P(S.building.landlord)}</dd></div>
            <div><dt>${T('lessee')}</dt><dd>${esc(lease.tenant.en)}</dd></div>
            <div><dt>${T('status')}</dt><dd>${T('statusActive')}</dd></div>
            <div><dt>${T('property')}</dt><dd>${P(unit.label)}${comma()}${P(S.building.name)}</dd></div>
            <div><dt>${T('starts')}</dt><dd>${esc(fmtDate(lease.start))}</dd></div>
            <div><dt>${T('ends')}</dt><dd>${esc(fmtDate(lease.end, { day: 'numeric', month: 'long', year: 'numeric' }))}</dd></div>
          </dl>${stamp()}`;
      }
      for (const id of ['#e-elec', '#e-water']) {
        el.querySelector(id).classList.toggle('done', !!lease);
        el.querySelector(`${id} .svc-state`).textContent = lease ? t('meterMoved') : t('servicesLocked');
      }
      el.querySelector('#e-fib').classList.toggle('ready', !!lease);
      el.querySelector('#e-fib-state').textContent = lease ? '' : t('servicesLocked');
      el.querySelector('#e-fiber').hidden = !lease || !!c;
      const nb = el.querySelector('#e-nafath');
      nb.disabled = !EJ.consent;
      nb.classList.toggle('busy', EJ.caseSent && !c);
      el.querySelector('#e-handoff').hidden = !c;
      if (c) {
        el.querySelector('#e-caseid').textContent = c.id;
        const pill = el.querySelector('#e-casepill');
        pill.textContent = statusLabel(c.status);
        pill.className = `pill ${c.status}`;
      }
      const steps = el.querySelectorAll('#e-steps li');
      steps[0].className = lease ? 'done' : 'now';
      steps[1].className = lease ? 'done' : '';
      steps[2].className = c ? 'done' : lease ? 'now' : '';
    },
  };

  // ================= TENANT APP =================
  const TN = { pending: null, lastKey: '', lastCount: 0 };
  function tenantInner() {
    return `<div class="screen tn">${sbar()}
      <header class="tn-head">
        <span class="logo">${LOGO(false)}</span>
        <span class="who"><b>${T('phoneTitle')}</b><span>${T('phoneOnline')}</span></span>
        <span class="tn-case ltr" id="t-case"></span>
        ${langSegSm()}
        <a class="icon-btn" href="#hub" aria-label="${T('hub')}">${I.grid}</a>
      </header>
      <section class="tn-wait" id="t-wait"><div class="wait-mark"><span></span></div><h2>${T('noCaseTitle')}</h2><p>${T('noCaseBody')}</p></section>
      <section class="tn-home" id="t-home" hidden aria-live="polite">
        <p class="where">${T('yourHome')} <b id="t-where"></b></p>
        <h2 id="t-head"></h2>
        <p class="sub" id="t-sub"></p>
        <ol class="strand" id="t-strand">${['mLease', 'mPort', 'mLandlord', 'mVisit', 'mLive'].map((k) => `<li><span class="dot">${I.check}</span>${T(k)}</li>`).join('')}</ol>
      </section>
      <div class="chat" id="t-chat" hidden aria-live="polite"></div>
      <div class="chips" id="t-chips" hidden>${['chipStatus', 'chipReschedule', 'chipBills', 'chipHuman'].map((k) => `<button type="button" class="chip" data-k="${k}">${T(k)}</button>`).join('')}</div>
      <form class="composer" id="t-form" hidden><input id="t-in" type="text" maxlength="500" autocomplete="off" placeholder="${T('typeMessage')}" aria-label="${T('typeMessage')}"><button type="submit" aria-label="${T('send')}">${I.send}</button></form>
    </div>`;
  }
  function bindTenant(el) {
    bindLang(el);
    const send = (text) => {
      const c = latestCase();
      if (!c || !text || TN.pending) return;
      const id = Sync.dispatch({ type: 'chat', caseId: c.id, text });
      TN.pending = { id, text, at: Date.now() };
      el.querySelector('#t-in').value = '';
      renderTenant(el);
    };
    el.querySelector('#t-form').addEventListener('submit', (e) => { e.preventDefault(); send(el.querySelector('#t-in').value.trim()); });
    el.querySelectorAll('.chip').forEach((b) => b.addEventListener('click', () => send(t(b.dataset.k))));
  }
  function milestones(c) {
    const lease = stepOf(c, 'lease_verified');
    const rel = stepOf(c, 'port_released');
    const blocked = rel === 'blocked' || stepOf(c, 'previous_lease_checked') === 'blocked';
    const ll = stepOf(c, 'landlord_approval');
    return [
      lease === 'done' ? 'done' : lease === 'blocked' ? 'blocked' : 'active',
      rel === 'done' ? 'done' : blocked ? 'blocked' : lease === 'done' ? 'active' : '',
      ll === 'done' ? 'done' : ll === 'blocked' ? 'blocked' : ll === 'active' ? 'active' : '',
      stepOf(c, 'technician_booked') === 'done' ? 'done' : ll === 'done' ? 'active' : '',
      stepOf(c, 'online') === 'done' ? 'done' : '',
    ];
  }
  // What the tenant should read first, from the case: used by the tenant app and the hub's live strip
  function headline(c) {
    let head = t('headStart');
    let sub = '';
    if (c.status === 'online') { head = t('headLive'); sub = t('subLive'); }
    else if (c.status === 'needs_review') head = t('headReview');
    else if (c.technician) { head = t('headVisit', { when: fmtVisit(c.technician) }); sub = t('subVisit', { name: pk(c.technician.technician) }); }
    else if (c.landlordApproval === 'pending') { head = t('headLandlord'); sub = t('subLandlord'); }
    else if (stepOf(c, 'lease_verified') === 'done') head = t('headPort');
    if (!sub && stepOf(c, 'port_released') === 'done') sub = c.memo && c.memo.portWasFree ? t('subPortFree') : t('subPortReleased');
    return { head, sub };
  }
  function renderTenant(el) {
    const c = latestCase();
    if (TN.pending && c && (c.messages.some((m) => m.reqId === TN.pending.id) || Date.now() - TN.pending.at > 8000)) TN.pending = null;
    el.querySelector('#t-wait').hidden = !!c;
    for (const id of ['#t-home', '#t-chat', '#t-chips', '#t-form']) el.querySelector(id).hidden = !c;
    el.querySelector('#t-case').textContent = c ? c.id : '';
    if (!c) return;
    const unit = S.units.find((u) => u.id === c.unitId);
    el.querySelector('#t-where').textContent = `${pk(unit.label)}${comma()}${pk(S.building.name)}`;
    const { head, sub } = headline(c);
    el.querySelector('#t-head').textContent = head;
    el.querySelector('#t-sub').textContent = sub;
    el.querySelector('#t-home').classList.toggle('live', c.status === 'online');
    const ms = milestones(c);
    el.querySelectorAll('#t-strand li').forEach((li, i) => { li.className = ms[i]; });
    el.querySelectorAll('.chip').forEach((b) => { b.disabled = !!TN.pending; });

    const busy = Engine.busy(c) || !!TN.pending;
    const key = `${c.id}|${c.messages.length}|${L()}|${TN.pending ? TN.pending.id : ''}|${busy}`;
    if (key === TN.lastKey) return;
    TN.lastKey = key;
    const chat = el.querySelector('#t-chat');
    let html = `<span class="day">${T('today')}</span>`;
    let prev = null;
    for (const m of c.messages) {
      const cont = prev === m.from;
      html += `<div class="msg ${m.from === 'tenant' ? 'tenant' : 'agent'}${cont ? ' cont' : ''}">${m.from === 'tenant' ? '' : FACE}<div class="bub">${P(m.text)}<time>${esc(fmtTime(m.at))}</time></div></div>`;
      prev = m.from;
    }
    if (TN.pending) html += `<div class="msg tenant pending"><div class="bub">${esc(TN.pending.text)}</div></div>`;
    if (busy) html += '<div class="typing"><span></span><span></span><span></span></div>';
    chat.innerHTML = html;
    chat.scrollTop = chat.scrollHeight;
    const count = c.messages.length;
    if (count > TN.lastCount && TN.lastCount && navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(30);
    TN.lastCount = count;
  }
  const Tenant = {
    mount(el) {
      TN.lastKey = '';
      el.innerHTML = `<div class="stagebox"><div class="stagebox-top"><h1>${T('appTenant')}</h1><a class="btn line sm" href="#hub">${I.grid}${T('hub')}</a></div><div class="device">${tenantInner()}</div></div>`;
      bindTenant(el);
    },
    render(el) { renderTenant(el); },
  };

  // ================= LANDLORD APP =================
  const LL = { seen: null, busy: {} };
  function facadeSvg(litUnits, ringUnits) {
    // Four floors, two flats each, flat 1 bottom right; the requesting flat glows.
    let wins = '';
    let rings = '';
    for (const u of S.units) {
      const row = 4 - u.floor;
      const col = u.number % 2 === 1 ? 1 : 0;
      const x = 22 + col * 48;
      const y = 34 + row * 36;
      const lit = litUnits.has(u.id);
      wins += `<rect class="win${lit ? ' lit' : ''}" x="${x}" y="${y}" width="34" height="22" rx="3"/>`;
      if (ringUnits.has(u.id)) rings += `<rect class="ring on" x="${x}" y="${y}" width="34" height="22" rx="3" style="transform-origin:${x + 17}px ${y + 11}px"/>`;
    }
    return `<svg class="facade" viewBox="0 0 126 196" aria-hidden="true"><rect x="8" y="18" width="110" height="178" rx="6" fill="#36606E"/><rect x="8" y="18" width="110" height="10" rx="5" fill="#2B4E5A"/><rect x="0" y="190" width="126" height="6" rx="2" fill="#1C3640"/>${wins}${rings}<rect x="52" y="168" width="22" height="24" rx="2" fill="#1C3640"/></svg>`;
  }
  function llInner() {
    return `<div class="screen ll">${sbar()}
      <header class="ll-head"><span class="t"><b>${T('ejarLandlord')}</b><span class="sim">${T('simulated')}</span></span>${langSegSm()}<a class="icon-btn" href="#hub" aria-label="${T('hub')}">${I.grid}</a></header>
      <div id="l-banner" class="ll-banner" role="status" hidden><i></i><span></span></div>
      <div class="ll-body">
        <section class="ll-hero"><div><h1>${T('hello', { name: pk(S.building.landlord) })}</h1><p>${T('yourBuilding', { building: pk(S.building.name), flats: S.units.length })}</p></div><div id="l-facade"></div></section>
        <main class="ll-main">
          <section><h2 class="ll-sec">${T('waitingForYou')} <span class="ll-count" id="l-count" hidden></span></h2><div id="l-pending"></div><p class="ll-empty" id="l-empty">${T('noRequests')}</p></section>
          <section id="l-hist-wrap" hidden><h2 class="ll-sec">${T('historyTitle')}</h2><ul class="hist" id="l-hist"></ul></section>
        </main>
      </div>
    </div>`;
  }
  function reqCardHtml(c) {
    const unit = S.units.find((u) => u.id === c.unitId);
    const lease = S.leases[c.leaseId];
    const busy = !!LL.busy[c.id];
    return `<article class="req"><div class="req-top"><span class="req-ic">${I.fiber}</span><div><h3>${T('reqTitle')}</h3><time>${esc(fmtTime(c.approvalRequestedAt))}</time></div></div>
      <p>${T('reqBody', { flat: pk(unit.label), tenant: c.tenantName })}</p>
      <dl><div><dt>${T('reqLease')}</dt><dd class="ltr num">${esc(c.leaseId)}</dd></div><div><dt>${T('reqMoveIn')}</dt><dd>${esc(fmtDate(lease ? lease.start : ''))}</dd></div><div class="wide"><dt>${T('reqFrom')}</dt><dd>${T('reqFromValue')}</dd></div></dl>
      <div class="req-act"><button type="button" class="btn green${busy ? ' busy' : ''}" data-act="approve" data-case="${esc(c.id)}"${busy ? ' disabled' : ''}>${I.check}${T('approve')}</button><button type="button" class="btn ghost" data-act="decline" data-case="${esc(c.id)}"${busy ? ' disabled' : ''}>${T('decline')}</button></div></article>`;
  }
  function decide(caseId, decision) {
    LL.busy[caseId] = decision;
    Sync.dispatch({ type: 'decide', caseId, decision });
    toast(t(decision === 'approve' ? 'youApproved' : 'youDeclined'), decision === 'approve');
    renderNow();
  }
  function renderLandlordInto(el) {
    const pending = S.cases.filter((c) => c.landlordApproval === 'pending');
    const history = S.cases.filter((c) => !['pending', 'not_requested'].includes(c.landlordApproval)).reverse();
    for (const id of Object.keys(LL.busy)) if (!pending.some((c) => c.id === id)) delete LL.busy[id];
    const lit = new Set(pending.map((c) => c.unitId));
    el.querySelector('#l-facade').innerHTML = facadeSvg(lit, lit);
    const box = el.querySelector('#l-pending');
    const key = pending.map((c) => c.id + (LL.busy[c.id] || '')).join(',') + L();
    if (box.dataset.key !== key) {
      box.dataset.key = key;
      box.innerHTML = pending.map(reqCardHtml).join('');
      box.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => decide(b.dataset.case, b.dataset.act)));
    }
    el.querySelector('#l-empty').hidden = pending.length > 0;
    const cnt = el.querySelector('#l-count');
    cnt.hidden = !pending.length;
    cnt.textContent = pending.length;
    el.querySelector('#l-hist-wrap').hidden = !history.length;
    el.querySelector('#l-hist').innerHTML = history.map((c) => {
      const unit = S.units.find((u) => u.id === c.unitId);
      return `<li><span class="w"><b>${P(unit.label)}: <bdi>${esc(c.tenantName)}</bdi></b><span>${T('reqTitle')}</span></span><span class="e"><span class="pill ${esc(c.landlordApproval)}">${esc(t('decided')[c.landlordApproval] || '')}</span><time class="muted" style="font-size:13px">${esc(fmtTime(c.approvalDecidedAt))}</time></span></li>`;
    }).join('');
    // A new request: banner and a buzz
    const ids = pending.map((c) => c.id);
    if (LL.seen === null || LL.seenEpoch !== S.epoch) { LL.seen = new Set(ids); LL.seenEpoch = S.epoch; }
    const fresh = pending.find((c) => !LL.seen.has(c.id));
    ids.forEach((id) => LL.seen.add(id));
    if (fresh) {
      const unit = S.units.find((u) => u.id === fresh.unitId);
      const banner = el.querySelector('#l-banner');
      if (banner) {
        banner.querySelector('span').textContent = t('newRequestBanner', { flat: pk(unit.label) });
        banner.hidden = false;
        clearTimeout(LL.bannerTimer);
        LL.bannerTimer = setTimeout(() => { banner.hidden = true; }, 3800);
      }
      if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate([120, 60, 120]);
    }
  }
  const Landlord = {
    mount(el) {
      el.innerHTML = `<div class="stagebox"><div class="stagebox-top"><h1>${T('appLandlord')}</h1><a class="btn line sm" href="#hub">${I.grid}${T('hub')}</a></div><div class="device">${llInner()}</div></div>`;
      bindLang(el);
    },
    render(el) { renderLandlordInto(el); },
  };

  // ================= OPERATOR CONSOLE =================
  const OPS = { selected: null, follow: true, seenScan: null, revealed: Infinity, timer: null, tab: 'eligible', price: Number((() => { try { return localStorage.getItem('qablak.price'); } catch (e) { return null; } })()) || 287.5 };
  function detailHtml(c) {
    const unit = S.units.find((u) => u.id === c.unitId);
    return `<div class="card"><div class="card-h"><span class="cid ltr">${esc(c.id)}</span><span class="pill ${esc(c.status)}">${esc(statusLabel(c.status))}</span></div>
        <p class="who">${esc(c.tenantName)}${comma()}${P(unit.label)}${comma()}${P(S.building.name)}</p>${stepsHtml(c)}</div>
      <div class="card"><div class="card-h"><h3>${T('panel')}</h3><span class="muted" style="font-size:13px">${esc(S.building.panelId)}</span></div>${panelHtml(c.unitId)}
        <p class="ll-line">${T('landlordLine')} <span class="pill ${esc(c.landlordApproval)}">${esc(approvalLabel(c.landlordApproval))}</span></p>
        <button type="button" class="btn ghost" style="margin-top:14px;width:100%" data-install="${esc(c.id)}"${c.technician && c.status !== 'online' ? '' : ' disabled'}>${I.check}${T('completeInstall')}</button></div>
      ${smsHtml()}
      <details class="card log" data-log><summary><span>${T('agentLog')} <span class="muted" style="font-family:var(--f);font-size:14px">(${c.log.length})</span></span></summary>${logHtml(c.log)}</details>`;
  }
  function bindDetail(box) {
    box.querySelectorAll('[data-install]').forEach((b) => b.addEventListener('click', () => { Sync.dispatch({ type: 'install', caseId: b.dataset.install }); b.disabled = true; }));
  }
  function opsRequests() {
    return `<div class="ops-h"><div><h1>${T('requestsTitle')}</h1><p>${T('requestsSub')}</p></div></div>
      <div class="kpis">
        <div class="kpi hero"><span class="l">${T('kpiRelease')}</span><span class="v" id="k-rel">–</span><span class="was">${T('kpiWas')}</span></div>
        <div class="kpi"><span class="v" id="k-open">0</span><span class="l">${T('kpiOpen')}</span></div>
        <div class="kpi"><span class="v" id="k-rev">0</span><span class="l">${T('kpiReview')}</span></div>
        <div class="kpi"><span class="v" id="k-live">0</span><span class="l">${T('kpiLive')}</span></div>
      </div>
      <div class="req-grid">
        <div class="card tbl-card"><table class="tbl"><thead><tr><th>${T('colCase')}</th><th>${T('colTenant')}</th><th>${T('colUnit')}</th><th>${T('colStatus')}</th><th class="hide-sm">${T('colProgress')}</th><th class="r">${T('colOpened')}</th></tr></thead><tbody id="o-cases"></tbody></table><p class="empty" id="o-empty">${T('noCases')}</p></div>
        <div class="detail" id="o-detail"></div>
      </div>`;
  }
  function opsRadar() {
    return `<div class="ops-h"><div><h1>${T('radarTitle')}</h1><p>${T('radarSub')}</p></div><div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px"><button type="button" class="btn ink" id="r-scan">${I.radar}<span id="r-scan-t"></span></button><span class="muted" style="font-size:13px">${T('nightly')}</span></div></div>
      <div class="rk-row">
        <div class="rk"><span class="v" id="r-b">–</span><span class="l" id="r-p"></span></div>
        <div class="rk ghost"><span class="v" id="r-g">–</span><span class="l">${T('kGhosts')}</span></div>
        <div class="rk"><span class="v"><span id="r-lost">–</span> <small class="unit">${T('sar')}</small></span><span class="l">${T('kLost')}</span></div>
        <div class="rk back"><span class="v"><span id="r-back">–</span> <small class="unit">${T('sar')}</small></span><span class="l">${T('kBack')}</span></div>
        <div class="rk price"><label for="r-price">${T('price')}</label><span class="price-in"><input id="r-price" type="number" min="0" step="0.5" inputmode="decimal" value="${OPS.price}"><span>${T('sar')}</span></span><p>${T('priceNote')}</p></div>
      </div>
      <div class="wall-card"><div class="wall" id="r-wall"></div>
        <ul class="legend"><li><span class="wd"></span>${T('wActive')}</li><li><span class="wd free"></span>${T('wFree')}</li><li><span class="wd held"></span>${T('wSuspended')}</li><li><span class="wd eligible"></span>${T('wGhost')}</li><li><span class="wd living"></span>${T('wLiving')}</li><li><span class="wd review"></span>${T('wReview')}</li><li><span class="wd released"></span>${T('wReleased')}</li></ul></div>
      <div class="card fnd">
        <div class="fnd-h"><div class="tabs" role="tablist">${['eligible', 'living', 'review'].map((k) => `<button type="button" role="tab" data-tab="${k}">${T({ eligible: 'tabEligible', living: 'tabLiving', review: 'tabReview' }[k])}<span class="n" id="n-${k}"></span></button>`).join('')}</div><button type="button" class="btn green" id="r-rel"></button></div>
        <p class="done-line" id="r-done" hidden></p>
        <p class="empty" id="r-before">${T('beforeScan')}</p>
        <div class="scroll"><table class="tbl" id="r-tbl" hidden><thead><tr><th>${T('colBuilding')}</th><th>${T('colPort')}</th><th class="hide-sm">${T('colAccount')}</th><th class="r">${T('colBalance')}</th><th>${T('colEjar')}</th><th class="r">${T('colIdle')}</th><th>${T('colDecision')}</th></tr></thead><tbody id="r-body"></tbody></table></div>
      </div>`;
  }
  function renderRequests(el) {
    const cases = S.cases.slice().reverse();
    const open = cases.filter((c) => c.status !== 'online').length;
    el.querySelector('#k-open').textContent = open;
    el.querySelector('#k-rev').textContent = cases.filter((c) => c.status === 'needs_review').length;
    el.querySelector('#k-live').textContent = cases.filter((c) => c.status === 'online').length;
    const timed = cases.find((c) => c.portReleasedAt);
    el.querySelector('#k-rel').textContent = timed ? fmtDur(new Date(timed.portReleasedAt) - new Date(timed.createdAt)) : '–';
    if (!cases.length) { OPS.selected = null; } else if (OPS.follow || !cases.some((c) => c.id === OPS.selected)) OPS.selected = cases[0].id;
    el.querySelector('#o-empty').hidden = cases.length > 0;
    el.querySelector('#o-cases').innerHTML = cases.map((c) => {
      const unit = S.units.find((u) => u.id === c.unitId);
      const done = c.steps.filter((s) => s.status === 'done' || s.status === 'skipped').length;
      return `<tr data-case="${esc(c.id)}" class="${c.id === OPS.selected ? 'on' : ''}"><td class="cid ltr">${esc(c.id)}</td><td>${esc(c.tenantName)}</td><td>${P(unit.label)}</td><td><span class="pill ${esc(c.status)}">${esc(statusLabel(c.status))}</span></td><td class="hide-sm"><span class="prog"><span class="bar"><span style="width:${Math.round((done / c.steps.length) * 100)}%"></span></span><span class="num">${done}/${c.steps.length}</span></span></td><td class="r num">${esc(fmtTime(c.createdAt))}</td></tr>`;
    }).join('');
    el.querySelectorAll('#o-cases tr').forEach((tr) => tr.addEventListener('click', () => { OPS.selected = tr.dataset.case; OPS.follow = OPS.selected === cases[0].id; renderNow(); }));
    const box = el.querySelector('#o-detail');
    const c = cases.find((x) => x.id === OPS.selected);
    const openLog = box.querySelector('[data-log]') && box.querySelector('[data-log]').open;
    box.innerHTML = c ? detailHtml(c) : '';
    if (openLog && box.querySelector('[data-log]')) box.querySelector('[data-log]').open = true;
    bindDetail(box);
  }
  function startSweep(el) {
    const total = Engine.buildings(S).length;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { OPS.revealed = Infinity; return; }
    OPS.revealed = 0;
    clearInterval(OPS.timer);
    OPS.timer = setInterval(() => {
      OPS.revealed += 1;
      if (OPS.revealed >= total) { clearInterval(OPS.timer); OPS.revealed = Infinity; }
      if (currentName === 'radar') renderRadar(el);
    }, Math.max(28, Math.round(2400 / total)));
  }
  function renderRadar(el) {
    if (OPS.seenScan === null) OPS.seenScan = S.radar.scanSeq;
    if (S.radar.scanSeq !== OPS.seenScan) { OPS.seenScan = S.radar.scanSeq; if (S.radar.scanAt) startSweep(el); }
    const scanned = !!S.radar.scanAt;
    const scanning = OPS.revealed !== Infinity;
    const blds = Engine.buildings(S);
    const all = scanned ? Engine.findings(S) : [];
    const shownIds = new Set(blds.slice(0, scanning ? OPS.revealed : blds.length).map((b) => b.id));
    const byId = new Map(all.map((f) => [f.id, f]));
    const wall = el.querySelector('#r-wall');
    wall.classList.toggle('scanning', scanning);
    wall.innerHTML = blds.map((b, i) => {
      const shown = scanned && shownIds.has(b.id);
      let ghost = false;
      const dots = b.ports.map((p) => {
        let cls = p.status === 'active' ? '' : p.status;
        if (p.released && p.status === 'free') cls = 'released';
        const f = shown ? byId.get(`${b.id}:${p.id}`) : null;
        if (f) cls = f.released ? 'released' : f.verdict;
        if (cls === 'eligible') ghost = true;
        return `<span class="wd ${cls}" title="${esc(flat(p.unit))}"></span>`;
      }).join('');
      const cls = `bld${b.live ? ' live' : ''}${ghost ? ' ghosty' : ''}${scanning && i === OPS.revealed - 1 ? ' sweep' : ''}${scanning && !shownIds.has(b.id) ? ' wait' : ''}`;
      return `<div class="${cls}"><b title="${P(b.name)}">${P(b.name)}${b.live ? ` (${T('liveBuilding')})` : ''}</b><div class="dots">${dots}</div></div>`;
    }).join('');
    const shown = all.filter((f) => shownIds.has(f.buildingId));
    const eligible = shown.filter((f) => f.verdict === 'eligible');
    const pending = eligible.filter((f) => !f.released);
    const ports = blds.filter((b) => shownIds.has(b.id)).reduce((n, b) => n + b.ports.length, 0);
    el.querySelector('#r-b').textContent = scanned ? fmtNum(shownIds.size) : '–';
    el.querySelector('#r-p').textContent = scanned ? t('kBuildings', { n: fmtNum(ports) }) : '';
    el.querySelector('#r-g').textContent = scanned ? fmtNum(pending.length) : '–';
    el.querySelector('#r-lost').textContent = scanned ? fmtNum(Math.round((eligible.reduce((n, f) => n + f.idleDays, 0) * OPS.price) / 30)) : '–';
    el.querySelector('#r-back').textContent = scanned ? fmtNum(Math.round(eligible.length * OPS.price)) : '–';
    el.querySelectorAll('.rk .unit').forEach((u) => { u.hidden = !scanned; });
    el.querySelector('#r-scan-t').textContent = scanning ? t('scanning') : scanned ? t('rescan') : t('scan');
    el.querySelector('#r-scan').disabled = scanning;
    const counts = { eligible: 0, living: 0, review: 0 };
    shown.forEach((f) => { counts[f.verdict] += 1; });
    Object.keys(counts).forEach((k) => { el.querySelector(`#n-${k}`).textContent = scanned ? counts[k] : ''; });
    el.querySelectorAll('.tabs button').forEach((b) => { b.classList.toggle('on', b.dataset.tab === OPS.tab); b.setAttribute('aria-selected', String(b.dataset.tab === OPS.tab)); });
    const rel = el.querySelector('#r-rel');
    rel.hidden = !scanned;
    const allDone = !pending.length && eligible.some((f) => f.released);
    rel.innerHTML = `${I.check}${allDone ? T('allReleased') : T('releaseN', { n: fmtNum(pending.length) })}`;
    rel.disabled = scanning || !pending.length;
    const done = el.querySelector('#r-done');
    done.hidden = !S.radar.summary || scanning;
    if (S.radar.summary) done.textContent = t('releasedSummary', { n: fmtNum(S.radar.summary.released), debt: fmtNum(S.radar.summary.debt) });
    el.querySelector('#r-before').hidden = scanned;
    el.querySelector('#r-tbl').hidden = !scanned || scanning;
    if (!scanned || scanning) return;
    el.querySelector('#r-body').innerHTML = shown.filter((f) => f.verdict === OPS.tab).map((f) => {
      const say = f.verdict === 'eligible' ? t('ejarEnded', { n: f.leaseEndedDaysAgo }) : f.verdict === 'living' ? t('ejarActive', { n: f.overdueDays }) : t('ejarNone');
      const dec = f.released ? 'released' : f.verdict;
      const decT = f.released ? t('released') : { eligible: t('decRelease'), living: t('decBilling'), review: t('decReview') }[f.verdict];
      return `<tr><td>${P(f.building)}<span class="sub">${P(f.district)}</span></td><td>${esc(flat(f.unit))}<span class="sub">${esc(f.portId)}</span></td><td class="hide-sm ltr num">${esc(f.accountId)}</td><td class="r nowrap">${esc(fmtSAR(f.balanceSAR))}</td><td>${esc(say)}</td><td class="r nowrap">${f.verdict === 'eligible' ? esc(`${fmtNum(f.idleDays)} ${t('days')}`) : '–'}</td><td><span class="vd ${dec}">${esc(decT)}</span></td></tr>`;
    }).join('');
  }
  const Ops = {
    mount(el, name) {
      const radar = name === 'radar';
      el.innerHTML = `<div class="ops">
        <aside class="ops-side">
          <div><a class="brand" href="#hub">${LOGO(false)}<span class="wm">Qablak</span><span class="wm-ar">قبلك</span></a><p class="sub">${T('opsName')}</p></div>
          <nav class="ops-nav"><a href="#ops" class="${radar ? '' : 'on'}">${I.list}${T('navRequests')}<span class="count" id="o-count"></span></a><a href="#radar" class="${radar ? 'on' : ''}">${I.radar}${T('navRadar')}</a></nav>
          <div class="ops-foot"><span class="sync" id="o-sync"></span>${langSeg()}<button type="button" class="btn line sm" id="o-reset">${I.refresh}${T('reset')}</button><a class="btn line sm" href="#hub">${I.grid}${T('hub')}</a></div>
        </aside>
        <main class="ops-main">${radar ? opsRadar() : opsRequests()}</main>
      </div>`;
      bindLang(el);
      el.querySelector('#o-reset').addEventListener('click', () => resetTo(S.selectedUnit));
      if (radar) {
        el.querySelector('#r-scan').addEventListener('click', () => { Sync.dispatch({ type: 'scan' }); OPS.tab = 'eligible'; });
        el.querySelector('#r-rel').addEventListener('click', (e) => { e.currentTarget.disabled = true; Sync.dispatch({ type: 'release' }); });
        el.querySelectorAll('.tabs button').forEach((b) => b.addEventListener('click', () => { OPS.tab = b.dataset.tab; renderRadar(el); }));
        el.querySelector('#r-price').addEventListener('input', (e) => {
          OPS.price = Math.max(0, Number(e.target.value) || 0);
          try { localStorage.setItem('qablak.price', String(OPS.price)); } catch (err) { /* ignore */ }
          renderRadar(el);
        });
      }
    },
    render(el, name) {
      el.querySelector('#o-count').textContent = S.cases.filter((c) => c.status !== 'online').length || '';
      syncChip(el.querySelector('#o-sync'));
      if (name === 'radar') renderRadar(el);
      else renderRequests(el);
    },
  };

  // ================= STAGE: everything on one screen =================
  const Stage = {
    mount(el) {
      EJ.sync();
      el.innerHTML = `<div class="stage">
        <header class="stage-top"><a class="brand" href="#hub">${LOGO(true)}<span class="wm">Qablak</span><span class="wm-ar">قبلك</span></a>
          <div class="ctrl"><label class="pick"><span>${T('scenario')}</span><select id="s-scn">${scenarioOptions(S.selectedUnit)}</select></label>${langSeg()}<button type="button" class="btn line sm" id="s-reset">${I.refresh}${T('reset')}</button><a class="btn line sm" href="#hub">${I.grid}${T('hub')}</a></div></header>
        <div class="stage-grid">
          <section class="stage-col mini-ej ej"><h2>${T('stageEjar')} <span class="sim">${T('simulated')}</span></h2><p>${T('stageEjarSub')}</p>
            <div class="card" id="s-ej"></div>
          </section>
          <section class="stage-col" style="align-items:center"><div class="device">${tenantInner()}</div></section>
          <section class="stage-col"><h2>${T('behind')}</h2><p>${T('behindSub')}</p><div id="s-ll"></div><div id="s-detail" class="detail" style="position:static"></div></section>
        </div>
        ${nafathHtml()}
      </div>`;
      bindLang(el);
      bindTenant(el);
      el.querySelector('#s-scn').addEventListener('change', (e) => resetTo(e.target.value));
      el.querySelector('#s-reset').addEventListener('click', () => resetTo(el.querySelector('#s-scn').value));
      bindNafathCancel(el);
      Stage.ejKey = '';
    },
    render(el) {
      EJ.sync();
      const sel = el.querySelector('#s-scn');
      if (document.activeElement !== sel) sel.value = S.selectedUnit;
      // Ejar card: form, then the lease and the fiber box, then the hand-off.
      // Opened mid-demo, the card follows the latest request instead of showing an empty form.
      const lc0 = latestCase();
      const lease = EJ.lease() || (!EJ.leaseReq && lc0 ? S.leases[lc0.leaseId] : null);
      const c = EJ.kase() || (!EJ.leaseReq && lc0 ? lc0 : null);
      const box = el.querySelector('#s-ej');
      const key = `${lease ? lease.id : ''}|${c ? c.id : ''}|${L()}|${EJ.leaseReq || ''}`;
      if (key !== Stage.ejKey) {
        Stage.ejKey = key;
        if (!lease) {
          box.innerHTML = formHtml();
        } else {
          const unit = S.units.find((u) => u.id === lease.unitId);
          box.innerHTML = `<p class="ok-row" style="display:flex;gap:8px;align-items:center;color:var(--green-ink);font-weight:700;margin-bottom:12px"><span class="ok-dot"></span>${T('stamp')}</p>
            <dl class="lease-mini"><div><dt>${T('leaseNo')}</dt><dd class="ltr num">${esc(lease.id)}</dd></div><div><dt>${T('unit')}</dt><dd>${P(unit.label)}</dd></div><div><dt>${T('lessee')}</dt><dd>${esc(lease.tenant.en)}</dd></div><div><dt>${T('starts')}</dt><dd>${esc(fmtDate(lease.start))}</dd></div></dl>
            ${c ? handoffHtml() : fiberBoxHtml()}`;
        }
        bindEjarForm(el);
      }
      const sign = box.querySelector('#e-sign');
      if (sign) sign.classList.toggle('busy', !!EJ.leaseReq && !lease);
      const nb = box.querySelector('#e-nafath');
      if (nb && lease) { nb.disabled = !EJ.consent; nb.classList.toggle('busy', EJ.caseSent && !c); }
      if (c) {
        const id = box.querySelector('#e-caseid');
        if (id) id.textContent = c.id;
        const pill = box.querySelector('#e-casepill');
        if (pill) { pill.textContent = statusLabel(c.status); pill.className = `pill ${c.status}`; }
      }
      renderTenant(el);
      // Behind the scenes: landlord card (approve here when there's no landlord phone) and the case detail
      const lc = latestCase();
      const ll = el.querySelector('#s-ll');
      if (lc && lc.landlordApproval !== 'not_requested') {
        const unit = S.units.find((u) => u.id === lc.unitId);
        const busy = !!LL.busy[lc.id];
        ll.innerHTML = `<div class="card ll-mini"><div class="card-h"><h3>${T('appLandlord')}</h3><span class="pill ${esc(lc.landlordApproval)}">${esc(approvalLabel(lc.landlordApproval))}</span></div><p style="font-size:14px;color:var(--body)">${T('reqBody', { flat: pk(unit.label), tenant: lc.tenantName })}</p>${lc.landlordApproval === 'pending' ? `<div class="req-act"><button type="button" class="btn green${busy ? ' busy' : ''}" data-act="approve"${busy ? ' disabled' : ''}>${I.check}${T('approve')}</button><button type="button" class="btn ghost" data-act="decline"${busy ? ' disabled' : ''}>${T('decline')}</button></div>` : ''}</div>`;
        ll.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => decide(lc.id, b.dataset.act)));
      } else ll.innerHTML = '';
      const det = el.querySelector('#s-detail');
      const openLog = det.querySelector('[data-log]') && det.querySelector('[data-log]').open;
      det.innerHTML = lc ? detailHtml(lc) : `<div class="card"><div class="card-h"><h3>${T('panel')}</h3></div>${panelHtml(EJ.unitId())}</div>`;
      if (openLog && det.querySelector('[data-log]')) det.querySelector('[data-log]').open = true;
      bindDetail(det);
    },
  };

  // ================= Router =================
  const ROUTES = { hub: Hub, ejar: Ejar, tenant: Tenant, landlord: Landlord, ops: Ops, radar: Ops, stage: Stage };
  function nameFromHash() {
    const n = location.hash.replace(/^#/, '');
    return ROUTES[n] ? n : 'hub';
  }
  function mount() {
    if (!S) return;
    currentName = nameFromHash();
    current = ROUTES[currentName];
    mountedLang = L();
    document.documentElement.lang = mountedLang;
    document.documentElement.dir = mountedLang === 'ar' ? 'rtl' : 'ltr';
    root.innerHTML = '';
    const el = document.createElement('div');
    el.className = `view view-${currentName}`;
    el.style.minHeight = '100%';
    el.style.height = '100%';
    root.appendChild(el);
    current.mount(el, currentName);
    current.render(el, currentName);
    Sync.setRole(currentName === 'radar' ? 'ops' : currentName);
  }
  function remount() {
    const y = window.scrollY;
    mount();
    window.scrollTo(0, y);
  }
  function renderNow() {
    if (!S || !current) return;
    if (L() !== mountedLang) { remount(); return; }
    const el = root.firstElementChild;
    if (el) current.render(el, currentName);
  }
  function start() {
    Sync.on((state) => {
      S = state;
      if (!current) mount();
      else renderNow();
    });
    Sync.onStatus(() => renderNow());
    window.addEventListener('hashchange', () => { clearInterval(OPS.timer); OPS.revealed = Infinity; mount(); window.scrollTo(0, 0); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') document.querySelectorAll('.modal').forEach((m) => { m.hidden = true; }); });
    Sync.start();
  }
  return { start };
})();
App.start();
