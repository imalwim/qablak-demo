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
    spark: ic('<path d="M12 2.5l2 5.6 5.5 1.9-5.5 1.9-2 5.6-2-5.6L4.5 10l5.5-1.9z"/><path d="M19 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>', true),
    wifi: ic('<path d="M2.5 9.2a14 14 0 0 1 19 0"/><path d="M5.6 12.6a9.4 9.4 0 0 1 12.8 0"/><path d="M8.8 16a4.8 4.8 0 0 1 6.4 0"/><circle cx="12" cy="19.3" r="1.3" fill="currentColor" stroke="none"/>'),
    plan: ic('<rect x="3" y="3" width="18" height="18" rx="2.2"/><path d="M3 12.5h7.5V21M10.5 12.5V3M14.5 3v6.5H21M14.5 14H21"/>'),
    upload: ic('<path d="M12 15.5V4"/><path d="M7.5 8.5 12 4l4.5 4.5"/><path d="M4 15.5V20h16v-4.5"/>'),
    close: ic('<path d="M6 6l12 12M18 6 6 18"/>'),
    chev: ic('<path d="M9.5 6l6 6-6 6"/>'),
    arrow: ic('<path d="M19 12H5.5"/><path d="M11 6l-6 6 6 6"/>'),
    menu: ic('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    chevDown: ic('<path d="M6.5 9.5l5.5 5.5 5.5-5.5"/>'),
    pause: ic('<path d="M9 6v12M15 6v12"/>'),
    play: ic('<path d="M8 5.5v13l10.5-6.5z"/>', true),
  };
  // ---------- Brand: three fiber strands stacked; the last one is lit and ends at the flat ----------
  const NIGHT = '#111111';
  const LIGHT = '#1A4BE0';
  const GYPSUM = '#F4F4F4';
  const MARK = (v = 'ink', cls = 'mark') => {
    const bg = v === 'bare' ? '' : `<rect width="40" height="40" rx="10" fill="${v === 'white' ? '#FFFFFF' : NIGHT}"/>`;
    const fg = v === 'white' ? NIGHT : v === 'bare' ? 'currentColor' : '#FFFFFF';
    return `<svg class="${cls}" viewBox="0 0 40 40" aria-hidden="true">${bg}<path d="M10 13h20M10 20h14" stroke="${fg}" stroke-width="3.4" stroke-linecap="round"/><path d="M10 27h10" stroke="${LIGHT}" stroke-width="3.4" stroke-linecap="round"/><circle cx="27.5" cy="27" r="3.6" fill="${LIGHT}"/></svg>`;
  };
  const FACE = MARK('ink', 'face');
  const stamp = () => `<div class="stamp"><span class="st-rd">${I.check}</span><b>${T('stamp')}</b><span class="num">${esc(S.today)}</span></div>`;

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
    return `<svg viewBox="0 0 ${n + 4} ${n + 4}" shape-rendering="crispEdges" role="img" aria-label="QR"><rect width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${d}" fill="#101C3D"/></svg>`;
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

  // ================= v5: one stage. The building is the screen; the story plays on it =================
  const W = (ar, en) => (L() === 'ar' ? ar : en);
  const OPS = { price: Number((() => { try { return localStorage.getItem('qablak.price'); } catch (e) { return null; } })()) || 287.5 };
  const DM = { mode: 'building', tools: false, nafath: null, consent: false, sceneKey: '', railKey: '', cityKey: '', toolsKey: '' };

  function scenarioOptions(selected) {
    return Engine.SCENARIOS.map((s) => `<option value="${s.unitId}"${s.unitId === selected ? ' selected' : ''}>${P(s.title)}</option>`).join('');
  }
  function resetTo(unitId) {
    Sync.dispatch({ type: 'reset', unitId });
    EJ.clear();
    DM.mode = 'building';
    DM.nafath = null;
    DM.consent = false;
    toast(t('resetDone'), true);
  }
  function syncChip(el) {
    if (!el) return;
    const st = Sync.status();
    el.className = `sync ${st.mode === 'shared' ? 'shared' : ''}`;
    const screens = st.peers.length > 1 ? `${comma()}${plural('nScreens', st.peers.length)}` : '';
    el.textContent = st.mode === 'shared' ? `${t('syncShared')}${screens}` : st.mode === 'local' ? `${t('syncLocal')}${screens}` : t('syncStarting');
  }

  // ---------- The lease this screen documented, and the request it sent. Kept per demo run. ----------
  const EJ = {
    epoch: null, leaseReq: null, caseSent: false,
    sync() {
      if (this.epoch !== S.epoch) {
        if (this.epoch === null) this.load();
        if (this.epoch !== S.epoch) { this.epoch = S.epoch; this.leaseReq = null; this.caseSent = false; DM.nafath = null; DM.consent = false; }
        this.save();
      }
    },
    clear() { this.epoch = null; try { sessionStorage.removeItem('qablak.ej'); } catch (e) { /* ignore */ } },
    load() { try { Object.assign(this, JSON.parse(sessionStorage.getItem('qablak.ej') || '{}')); } catch (e) { /* ignore */ } },
    save() { try { sessionStorage.setItem('qablak.ej', JSON.stringify({ epoch: this.epoch, leaseReq: this.leaseReq, caseSent: this.caseSent })); } catch (e) { /* ignore */ } },
    lease() { return this.leaseReq ? Object.values(S.leases).find((l) => l.reqId === this.leaseReq) || null : null; },
    document() {
      this.leaseReq = Sync.rid();
      this.save();
      Sync.dispatch({ type: 'lease', unitId: S.selectedUnit, tenantName: W('خالد', 'Khalid'), moveIn: S.defaultMoveIn, reqId: this.leaseReq });
    },
    request() {
      const l = this.lease();
      if (!l) return;
      this.caseSent = true;
      this.save();
      Sync.dispatch({ type: 'case', leaseId: l.id });
    },
  };

  // ---------- The screens, for the menu ----------
  const SCREENS = [
    { id: 'demo', dev: 'laptop', ar: 'المسرح', en: 'The stage', dar: 'الرحلة كاملة على شاشة وحدة، من العقد لين يشتغل الإنترنت.', den: 'The whole journey on one screen, from the lease to live internet.' },
    { id: 'tenant', dev: 'phone', ar: 'جوال المستأجر', en: 'Tenant phone', dar: 'خالد يتابع طلبه ويسأل الوكيل.', den: 'Khalid follows his request and asks the agent.' },
    { id: 'landlord', dev: 'phone', ar: 'جوال المالك', en: 'Landlord phone', dar: 'أبو فهد يوافق على دخول الفني بضغطة.', den: 'Abu Fahad lets the technician in with one tap.' },
    { id: 'tools', dev: 'grid', ar: 'أدوات العرض', en: 'Presenter tools', dar: 'السيناريو، البداية من جديد، ورموز الجوالات.', den: 'Scenario, start over, and the codes for the phones.' },
  ];
  function navHtml(name) {
    const onHome = name === 'home';
    return `<div class="nv-in">
      <a class="nv-brand" href="#home" aria-label="${W('قبلك، الصفحة الرئيسية', 'Qablak, home')}">${MARK('ink')}<span>قبلك</span></a>
      <nav class="nv-links" aria-label="${W('التنقل', 'Navigation')}">
        <button type="button" class="nv-mega-btn" aria-expanded="false" aria-controls="nv-mega">${W('شاشات الديمو', 'Demo screens')}${I.chevDown}</button>
        ${onHome ? `<a href="#problem" data-scroll="problem">${W('المشكلة', 'The problem')}</a><a href="#how" data-scroll="how">${W('كيف يشتغل', 'How it works')}</a><a href="#ports" data-scroll="ports">${W('للمشغّل', 'For operators')}</a>` : `<a href="#home">${W('عن قبلك', 'About Qablak')}</a>`}
      </nav>
      <div class="nv-end">${langSeg()}${name === 'demo' || name === 'tools' || name === 'city' ? '' : `<a class="btn solid" href="#demo">${W('شغّل الديمو', 'Run the demo')}</a>`}</div>
    </div>
    <div class="nv-mega" id="nv-mega" hidden><div class="nv-mega-in">${SCREENS.map((s) => `<a class="mg${s.id === name ? ' on' : ''}" href="#${s.id}"><span class="mg-ic">${I[s.dev]}</span><b>${W(s.ar, s.en)}</b><span>${W(s.dar, s.den)}</span></a>`).join('')}</div></div>`;
  }
  function bindNav(nav) {
    const btn = nav.querySelector('.nv-mega-btn');
    const mega = nav.querySelector('#nv-mega');
    const set = (o) => { mega.hidden = !o; btn.setAttribute('aria-expanded', String(o)); nav.classList.toggle('open', o); };
    btn.addEventListener('click', (e) => { e.stopPropagation(); set(mega.hidden); });
    document.addEventListener('click', (e) => { if (!nav.contains(e.target)) set(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
    nav.querySelectorAll('[data-scroll]').forEach((a) => a.addEventListener('click', (e) => {
      const target = document.getElementById(a.dataset.scroll);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }));
    bindLang(nav);
  }

  // ---------- Small product pieces: the real UI, shown in the hero's collage ----------
  const pieces = {
    lease: () => `<div class="pc pc-lease"><div class="pc-h"><b>${W('عقد إيجار سكني', 'Residential lease')}</b><span class="num ltr">L-2026-3102</span></div>
      <div class="pc-row"><span>${W('الوحدة', 'Unit')}</span><b>${W('شقة 6، النرجس', 'Flat 6, Al Narjis')}</b></div>
      <ul class="pc-svc"><li>${I.bolt}${W('الكهرباء', 'Electricity')}<i>${I.check}</i></li><li>${I.drop}${W('المياه', 'Water')}<i>${I.check}</i></li><li class="new">${I.fiber}${W('الإنترنت', 'Internet')}<i>${I.check}</i></li></ul></div>`,
    note: () => `<div class="pc pc-note">${MARK('ink')}<div><b>${W('منفذك تحرر', 'Your port is free')}</b><span>${W('الفني يجيك يوم الاستلام.', 'The technician comes on move-in day.')}</span></div></div>`,
    port: () => `<div class="pc pc-port"><span class="pc-k">${W('منفذ شقة 6', 'Flat 6 port')}</span><div class="pc-ports">${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<i class="${n === 6 ? 'res' : n === 2 ? 'free' : ''}"></i>`).join('')}</div><span class="pc-s">${W('تحرر خلال 9 ثواني', 'Released in 9 seconds')}</span></div>`,
    approve: () => `<div class="pc pc-ok"><b>${W('فني يحتاج يدخل غرفة الاتصالات', 'A technician needs the telecom room')}</b><span>${W('شقة 6 · خالد · 7 ديسمبر', 'Flat 6 · Khalid · 7 December')}</span><div class="pc-btns"><span class="b1">${W('وافق', 'Approve')}</span><span class="b2">${W('اعتذر', 'Decline')}</span></div></div>`,
    tech: () => `<div class="pc pc-tech"><span class="pc-k">${W('موعد الفني', 'Technician')}</span><b class="num">7</b><span>${W('ديسمبر، يوم الاستلام', 'December, move-in day')}</span></div>`,
    debt: () => `<div class="pc pc-debt"><span class="pc-k">${W('الحساب السابق', 'Previous account')}</span><b class="num ltr">ACC-7781</b><span>${W('438 ريال باقية عليه، مو على الشقة', 'SAR 438 stays with it, not the flat')}</span></div>`,
    radar: () => `<div class="pc pc-radar"><div class="pc-h"><b>${W('رادار المنافذ', 'Port radar')}</b><span>36 ${W('عمارة', 'buildings')}</span></div><div class="pc-city">${cityMini()}</div></div>`,
    ghosts: () => `<div class="pc pc-stat"><b class="num">39</b><span>${W('منفذ محجوز لحسابات انتهت عقودها', 'ports held by accounts whose leases ended')}</span></div>`,
  };
  function cityMini() {
    const tmp = Engine.fresh({ unitId: 'U6' });
    tmp.radar.scanAt = tmp.today;
    const ghosts = new Set(Engine.findings(tmp).filter((f) => f.verdict === 'eligible').map((f) => f.id));
    return Engine.buildings(tmp).map((b) => `<span class="cb${b.live ? ' me' : ''}">${b.ports.map((p) => `<i class="${ghosts.has(`${b.id}:${p.id}`) ? 'g' : ''}"></i>`).join('')}</span>`).join('');
  }
  const SETS = [
    [['lease', 8, 7, 58], ['port', 44, 52, 48], ['note', 6, 77, 62]],
    [['approve', 7, 9, 62], ['tech', 56, 44, 36], ['debt', 9, 66, 52]],
    [['radar', 6, 7, 72], ['ghosts', 38, 68, 56]],
  ];

  // ================= HOME =================
  const HOME = { timer: null, set: 0, paused: false, moments: [] };
  function ghostCount() {
    const tmp = Engine.fresh({ unitId: S.selectedUnit });
    tmp.radar.scanAt = tmp.today;
    return Engine.findings(tmp).filter((f) => f.verdict === 'eligible').length;
  }
  const Home = {
    mount(el) {
      const n = ghostCount();
      const back = Math.round(n * OPS.price);
      el.innerHTML = `<main class="home">
        <section class="hero" data-enter>
          <div class="wrap hero-grid">
            <div class="hero-t">
              <h1>${W('الإنترنت يوصل البيت قبلك.', 'Home internet that arrives before you do.')}</h1>
              <p>${W('الألياف تنتقل مع عقد إيجار، مثل الكهرباء والموية. يوم واحد بدل 30 يوم.', 'Fiber moves with your Ejar lease, like electricity and water. One day instead of 30.')}</p>
            </div>
            <div class="collage" id="h-collage" aria-label="${W('شاشات من الديمو', 'Screens from the demo')}">
              ${SETS.map((set, i) => `<div class="cl-set${i === 0 ? ' on' : ''}" aria-hidden="${i === 0 ? 'false' : 'true'}">${set.map(([k, x, y, w]) => `<div class="cl-p" style="inset-inline-start:${x}%;top:${y}%;width:${w}%">${pieces[k]()}</div>`).join('')}</div>`).join('')}
              <button type="button" class="cl-pause" id="h-pause" aria-label="${W('أوقف الحركة', 'Pause')}">${I.pause}</button>
            </div>
            <div class="hero-go"><a class="btn solid xl" href="#demo">${W('شغّل الديمو', 'Run the demo')}${I.arrow}</a><span>${W('3 دقايق · بدون تسجيل', '3 minutes · no sign-up')}</span></div>
          </div>
        </section>

        <section class="sec problem" id="problem">
          <div class="wrap">
            <h2>${W('تستلم المفتاح اليوم،<br><span>والإنترنت بعد شهر.</span>', 'You get the keys today,<br><span>and the internet a month later.</span>')}</h2>
            <div class="pr-grid">
              <div class="days" aria-label="${W('30 يوم مقابل يوم واحد', '30 days against one')}">
                <div class="dl"><span class="dl-k">${W('اليوم', 'Today')}</span><div class="dl-bar">${Array.from({ length: 30 }, () => '<i></i>').join('')}</div><b class="num">30</b></div>
                <div class="dl q"><span class="dl-k">${W('مع قبلك', 'With Qablak')}</span><div class="dl-bar">${Array.from({ length: 30 }, (_, i) => `<i class="${i === 0 ? 'on' : ''}"></i>`).join('')}</div><b class="num">1</b></div>
              </div>
              <div class="pr-t">
                <p>${W('كل شقة لها منفذ ألياف واحد في غرفة الاتصالات. إذا الساكن اللي قبلك ما قفل حسابه أو عليه فواتير، يبقى المنفذ محجوز باسمه، والمشغّل ما يقدر يعطيك إياه.', 'Every flat has one fiber port in the telecom room. If the previous tenant never closed the account or owes bills, the port stays in their name and the operator cannot give it to you.')}</p>
                <p class="src">${W('أكد هذا فنيين ألياف اثنين وخدمة عملاء أحد المشغّلين.', 'Two fiber technicians and an operator’s customer service confirmed this.')}</p>
              </div>
            </div>
          </div>
        </section>

        <section class="sec how" id="how">
          <div class="wrap">
            <h2>${W('الألياف تمشي مع العقد.', 'Fiber follows the lease.')}</h2>
            <p class="lead">${W('إيجار يعرف إن عقدك ساري وعقد اللي قبلك انتهى. قبلك يكمل الباقي في ثلاث مسارات، والدين يبقى على صاحبه.', 'Ejar knows your lease is active and the previous one ended. Qablak does the rest in three lanes, and the debt stays with its owner.')}</p>
            <div class="flow" aria-hidden="true">${flowSvg()}</div>
            <ol class="lanes">
              <li><b>${W('تحرير المنفذ', 'Release the port')}</b><span>${W('خلال ثواني، والحساب السابق يوصله إشعار.', 'In seconds; the previous account is notified.')}</span></li>
              <li><b>${W('موافقة المالك', 'Landlord approval')}</b><span>${W('ضغطة وحدة في إيجار بدل المكالمات.', 'One tap in Ejar instead of phone calls.')}</span></li>
              <li><b>${W('حجز الفني', 'Book the technician')}</b><span>${W('على يوم الاستلام نفسه.', 'On move-in day itself.')}</span></li>
            </ol>
          </div>
        </section>

        <section class="sec band" id="watch" data-moment="line-carries-colour">
          <div class="wrap band-grid">
            <div class="band-t">
              <h2>${W('شوف الرحلة كاملة على شاشة وحدة.', 'Watch the whole journey on one screen.')}</h2>
              <p>${W('عمارة خالد في النرجس، منفذ شقته في غرفة الاتصالات، والمالك والفني. تضغط خطوة، والعمارة تتغير قدامك.', 'Khalid’s building in Al Narjis, his flat’s port in the telecom room, the landlord and the technician. Press a step and the building changes in front of you.')}</p>
              <a class="btn light" href="#demo">${W('افتح المسرح', 'Open the stage')}${I.arrow}</a>
            </div>
            <div class="app-frame"><div class="af-bar"><i></i><i></i><i></i><span>${W('قبلك · المسرح', 'Qablak · stage')}</span></div><div class="af-body">${sceneHtml(previewModel())}</div></div>
          </div>
        </section>

        <section class="sec ports" id="ports">
          <div class="wrap ports-grid">
            <div class="ports-t">
              <h2>${W(`للمشغّل: ${fmtNum(n)} منفذ ترجع للبيع.`, `For operators: ${fmtNum(n)} ports back on sale.`)}</h2>
              <p>${W(`في عيّنة 36 عمارة وهمية في الرياض فيها 486 منفذ، الرادار يقارن كل منفذ محجوز بعقود إيجار. ${fmtNum(n)} منها أصحابها انتهت عقودهم: ما أحد يستخدمها، وما أحد يقدر يشترك عليها.`, `In a sample of 36 fictional Riyadh buildings with 486 ports, the radar checks every held port against Ejar leases. ${fmtNum(n)} belong to accounts whose leases ended: nobody uses them and nobody can subscribe on them.`)}</p>
              <p class="big-line"><b class="num">${fmtNum(back)}</b> ${W('ريال كل شهر ترجع بسعر الباقة الأساسية', 'riyals a month back at the entry plan price')}</p>
              <a class="btn solid" href="#city">${W('افتح الرادار', 'Open the radar')}${I.arrow}</a>
            </div>
            <div class="city-big" aria-hidden="true">${cityMini()}</div>
          </div>
        </section>

        <section class="sec rule" id="rule">
          <div class="wrap rule-grid">
            <div>
              <h2>${W('القاعدة في الكود، مو في تعليمات الذكاء الاصطناعي.', 'The rule is in the code, not in the AI’s instructions.')}</h2>
              <p>${W('المنفذ ما يتحرر إلا إذا عقدك ساري للشقة نفسها، وما فيه أي عقد ثاني ساري عليها. لا الوكيل ولا Claude يقدرون يتجاوزونها.', 'A port is released only when your lease is active for that exact flat and no other lease on it is. Neither the agent nor Claude can get around it.')}</p>
              <ul class="share">
                <li class="y">${I.check}<span><b>${W('نشارك', 'Shared')}</b>${W('رقم الوحدة، حالة العقد، وتواريخه.', 'The unit, the lease status and its dates.')}</span></li>
                <li class="n">${I.close}<span><b>${W('ما نشارك', 'Never shared')}</b>${W('قيمة الإيجار، واسم الساكن السابق ورقمه ورصيده.', 'The rent, and the previous tenant’s name, number and balance.')}</span></li>
              </ul>
            </div>
            <pre class="code ltr" aria-label="release_port"><code><span class="c">// engine.js · release_port (excerpt)</span>
<span class="k">const</span> lease = S.leases[lease_id];
<span class="k">if</span> (!lease || lease.status !== <span class="s">'active'</span>
    || lease.unitId !== unit_id || lease_id !== c.leaseId) {
  <span class="k">return</span> { ok: <span class="k">false</span>, error: <span class="s">'policy_refused'</span>, … };
}
<span class="k">const</span> others = leaseHistory(S, unit_id)
  .filter((l) =&gt; l.status === <span class="s">'active'</span> &amp;&amp; l.id !== lease_id);
<span class="k">if</span> (others.length) {
  <span class="k">return</span> { ok: <span class="k">false</span>, error: <span class="s">'policy_refused'</span>,
    reason: <span class="s">'… A human must review.'</span> };
}</code></pre>
          </div>
        </section>

        <section class="sec close" id="close">
          <div class="wrap">
            <p class="close-word" aria-hidden="true">قبلك</p>
            <div class="close-t"><h2>${W('نفس الربط موجود اليوم للكهرباء والموية. قبلك يضيفه للألياف.', 'Electricity and water already follow the lease. Qablak does it for fiber.')}</h2><a class="btn solid xl" href="#demo">${W('شغّل الديمو', 'Run the demo')}${I.arrow}</a></div>
          </div>
        </section>
      </main>
      <footer class="ft">
        <div class="wrap ft-grid">
          <div class="ft-brand">${MARK('white')}<b>قبلك</b><p>${W('إنترنتك يوصل البيت قبلك.', 'Your internet gets home before you do.')}</p></div>
          <div><h3>${W('الديمو', 'Demo')}</h3><ul>${SCREENS.map((s) => `<li><a href="#${s.id}">${W(s.ar, s.en)}</a></li>`).join('')}</ul></div>
          <div><h3>${W('المشروع', 'Project')}</h3><ul><li>${W('هاكاثون تيليثون 2026', 'Telethon 2026 hackathon')}</li><li>${W('المسار 2 · التحدي 2.1', 'Track 2 · Challenge 2.1')}</li></ul></div>
          <p class="ft-note">${W('إيجار ونفاذ وأنظمة المشغّل محاكاة، وكل الأسماء والعقود والأرقام وهمية.', 'Ejar, Nafath and the operator’s systems are simulated; every name, lease and number is fictional.')}</p>
        </div>
      </footer>`;
      const col = el.querySelector('#h-collage');
      const sets = col.querySelectorAll('.cl-set');
      const show = (i) => { HOME.set = i; sets.forEach((s, j) => { s.classList.toggle('on', i === j); s.setAttribute('aria-hidden', String(i !== j)); }); };
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(max-width: 720px)').matches;
      clearInterval(HOME.timer);
      if (!reduce) HOME.timer = setInterval(() => { if (!HOME.paused && !document.hidden) show((HOME.set + 1) % sets.length); }, 2800);
      HOME.paused = reduce;
      const pb = el.querySelector('#h-pause');
      const setPause = () => { pb.innerHTML = HOME.paused ? I.play : I.pause; pb.setAttribute('aria-label', HOME.paused ? W('شغّل الحركة', 'Play') : W('أوقف الحركة', 'Pause')); };
      setPause();
      pb.addEventListener('click', () => { HOME.paused = !HOME.paused; setPause(); });
      HOME.moments.forEach((m) => m && m.destroy && m.destroy());
      HOME.moments = [];
      if (typeof Moments !== 'undefined') el.querySelectorAll('[data-moment="line-carries-colour"]').forEach((sec) => HOME.moments.push(Moments.lineCarriesColour(sec, { from: 'base' })));
    },
    render() {},
  };
  function flowSvg() {
    // one input, the processor, three parallel lanes, one output; pulses run along the lines. Arabic reads from the right.
    const X = (x) => (L() === 'ar' ? 960 - x : x);
    const R = (x, w) => (L() === 'ar' ? 960 - x - w : x);
    const lanes = [[50, W('تحرير المنفذ', 'Release the port')], [130, W('موافقة المالك', 'Landlord approval')], [210, W('حجز الفني', 'Book the technician')]];
    const lane = (y) => `M${X(450)} 130 C${X(520)} 130 ${X(520)} ${y} ${X(590)} ${y} H${X(730)} C${X(790)} ${y} ${X(790)} 130 ${X(830)} 130`;
    return `<svg viewBox="0 0 960 260" role="presentation">
      <g class="fl-lines"><path id="fl0" d="M${X(150)} 130 H${X(330)}"/>${lanes.map(([y], i) => `<path id="fl${i + 1}" d="${lane(y)}"/>`).join('')}</g>
      <g class="fl-pulse"><circle r="5"><animateMotion dur="2.8s" repeatCount="indefinite"><mpath href="#fl0"/></animateMotion></circle>${lanes.map((_, i) => `<circle r="5"><animateMotion dur="2.8s" begin="-${(1.8 - i * 0.3).toFixed(1)}s" repeatCount="indefinite"><mpath href="#fl${i + 1}"/></animateMotion></circle>`).join('')}</g>
      ${lanes.map(([y, name]) => `<rect class="fl-chip" x="${R(570, 180)}" y="${y - 17}" width="180" height="34" rx="17"/><text class="fl-lane" x="${X(660)}" y="${y + 6}">${name}</text>`).join('')}
      <g class="fl-node"><rect x="${R(20, 130)}" y="96" width="130" height="68" rx="14"/><text x="${X(85)}" y="138">${W('عقد إيجار', 'Ejar lease')}</text></g>
      <g class="fl-node main"><rect x="${R(330, 120)}" y="86" width="120" height="88" rx="18"/><text x="${X(390)}" y="138">${W('قبلك', 'Qablak')}</text></g>
      <g class="fl-node out"><rect x="${R(830, 120)}" y="96" width="120" height="68" rx="14"/><text x="${X(890)}" y="138">${W('شغّال', 'Live')}</text></g>
    </svg>`;
  }

  // ================= THE BUILDING: one cross-section, every port and flat in place =================
  // Geometry in a 720 x 600 box. Flats: odd numbers on the right half, even on the left; floor 1 at the bottom.
  const G = { w: 720, h: 600, x0: 170, x1: 550, ground: 470, floorH: 104, riser: 360, roomY: 484, roomH: 86, portY: 538 };
  const flatBox = (u) => {
    const top = G.ground - u.floor * G.floorH;
    const right = u.number % 2 === 1;
    return { x: right ? G.riser + 8 : G.x0 + 8, y: top + 8, w: G.riser - G.x0 - 16, h: G.floorH - 16, cy: top + G.floorH / 2 };
  };
  const portX = (n) => 272 + (n - 1) * 25;
  const pct = (v, total) => `${((v / total) * 100).toFixed(2)}%`;
  // What the scene shows, from the live state (or a fixed sample for the home page)
  function sceneModel() {
    const c = latestCase();
    const ll = c ? c.landlordApproval : 'not_requested';
    const target = c ? c.unitId : S.selectedUnit;
    const u = S.units.find((x) => x.id === target);
    const acc = S.accounts[(S.ports[u.portId] || {}).accountId] || null;
    const lease = c ? S.leases[c.leaseId] : EJ.lease();
    const prevAcc = c && c.memo && c.memo.prevAccount ? S.accounts[c.memo.prevAccount] : null;
    let phase = 'idle';
    if (lease && !c) phase = 'lease';
    if (c) phase = 'agent';
    if (c && c.status === 'needs_review' && ll === 'not_requested') phase = 'blocked';
    if (ll === 'pending') phase = 'landlord';
    if (c && c.technician) phase = 'booked';
    if (c && c.status === 'online') phase = 'live';
    const units = S.units.map((x) => ({ id: x.id, number: x.number, floor: x.floor, port: S.ports[x.portId].status }));
    return {
      units, target, phase, ll,
      heldAcc: acc && acc.status === 'suspended_unpaid' ? acc : null,
      debt: prevAcc ? { id: prevAcc.id, sar: prevAcc.balanceSAR } : null,
      visit: c && c.technician ? fmtVisit(c.technician) : '',
      started: !!lease,
    };
  }
  function previewModel() {
    const units = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ id: `U${n}`, number: n, floor: Math.ceil(n / 2), port: n === 6 ? 'reserved' : n === 2 ? 'free' : 'active' }));
    return { units, target: 'U6', phase: 'landlord', ll: 'pending', heldAcc: null, debt: { id: 'ACC-7781', sar: 438 }, visit: '', started: true, preview: true };
  }
  function sceneHtml(m) {
    const tu = m.units.find((x) => x.id === m.target);
    const fb = flatBox(tu);
    const px = portX(tu.number);
    const lit = ['booked', 'live'].includes(m.phase) || (m.phase === 'landlord');
    const path = `M${px} ${G.portY - 12} V${G.roomY + 18} H${G.riser} V${fb.cy} H${fb.x + (tu.number % 2 === 1 ? 24 : fb.w - 24)}`;
    const portCls = (x) => (x.port === 'held' ? 'held' : x.port === 'reserved' ? 'res' : x.port === 'free' ? 'free' : 'act');
    const flats = m.units.map((x) => {
      const b = flatBox(x);
      const isT = x.id === m.target;
      return `<g class="fl ${isT ? 'tg' : ''} ${isT && m.phase === 'live' ? 'live' : ''}"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="10"/></g>`;
    }).join('');
    const floors = [1, 2, 3, 4].map((f) => `<line class="slab" x1="${G.x0}" x2="${G.x1}" y1="${G.ground - f * G.floorH}" y2="${G.ground - f * G.floorH}"/>`).join('');
    const branches = [1, 2, 3, 4].map((f) => { const y = G.ground - f * G.floorH + G.floorH / 2; return `<path class="br" d="M${G.riser - 8} ${y} H${G.riser + 8}"/>`; }).join('');
    const ports = m.units.map((x) => `<g class="pt ${portCls(x)}${x.id === m.target ? ' tg' : ''}"><circle cx="${portX(x.number)}" cy="${G.portY}" r="8"/></g>`).join('');
    const locked = !['booked', 'live'].includes(m.phase);
    // labels sit in HTML over the drawing, each tied to its thing with a leader line
    const labels = [];
    const leaders = [];
    const flatLbl = m.units.map((x) => { const b = flatBox(x); return `<span class="lb-flat${x.id === m.target ? ' tg' : ''}" style="left:${pct(b.x + b.w / 2, G.w)};top:${pct(b.y + b.h / 2, G.h)}">${x.number}</span>`; }).join('');
    const portTag = (() => {
      if (!m.started && !m.heldAcc) return null;
      if (m.phase === 'blocked') return { cls: 'stop', t: W('ما تحرر', 'Not released'), s: W('فيه عقد ساري ثاني على الشقة. راح لموظف.', 'Another active lease on this flat. Sent to a person.') };
      if (tu.port === 'held') return { cls: 'stop', t: W(`منفذ شقة ${tu.number}: محجوز`, `Flat ${tu.number} port: held`), s: m.heldAcc ? W(`لحساب الساكن السابق، عليه ${fmtNum(m.heldAcc.balanceSAR)} ريال`, `by the previous tenant, who owes SAR ${fmtNum(m.heldAcc.balanceSAR)}`) : W('لحساب قديم', 'by an old account') };
      if (tu.port === 'reserved' || m.phase === 'live') return { cls: 'ok', t: W(`منفذ شقة ${tu.number}: لخالد`, `Flat ${tu.number} port: Khalid’s`), s: m.debt ? W(`الدين ${fmtNum(m.debt.sar)} ريال باقٍ على ${m.debt.id}`, `SAR ${fmtNum(m.debt.sar)} debt stays on ${m.debt.id}`) : W('كان فاضي، وانحجز له', 'It was free; now reserved for him') };
      return null;
    })();
    if (portTag) {
      labels.push(`<div class="tag ${portTag.cls}" style="left:${pct(6, G.w)};top:${pct(500, G.h)}"><b>${esc(portTag.t)}</b><span>${esc(portTag.s)}</span></div>`);
      leaders.push(`<path class="ld ${portTag.cls}" d="M160 506 H${px - 14} V${G.portY - 10}"/>`);
    }
    const doorTag = m.phase === 'landlord'
      ? { cls: 'wait', t: W('غرفة الاتصالات مقفلة', 'Telecom room locked'), s: W('ننتظر موافقة المالك', 'Waiting for the landlord') }
      : ['booked', 'live'].includes(m.phase) ? { cls: 'ok', t: W('المالك وافق', 'Landlord approved'), s: m.visit ? W(`الفني: ${m.visit}`, `Technician: ${m.visit}`) : '' } : null;
    if (doorTag) {
      labels.push(`<div class="tag r ${doorTag.cls}" style="right:${pct(4, G.w)};top:${pct(522, G.h)}"><b>${esc(doorTag.t)}</b>${doorTag.s ? `<span>${esc(doorTag.s)}</span>` : ''}</div>`);
      leaders.push(`<path class="ld ${doorTag.cls}" d="M566 522 H512"/>`);
    }
    if (m.phase === 'live') labels.push(`<div class="tag live" style="left:${pct(fb.x + fb.w / 2, G.w)};top:${pct(fb.y - 4, G.h)}"><b>${W('شغّال', 'Live')}</b></div>`);
    return `<div class="scene ph-${m.phase}${m.preview ? ' preview' : ''}">
      <svg viewBox="0 0 ${G.w} ${G.h}" role="img" aria-label="${W(`عمارة من 4 أدوار و8 شقق، وغرفة الاتصالات تحتها فيها 8 منافذ ألياف`, 'A building of 4 floors and 8 flats, with the telecom room under it holding 8 fiber ports')}">
        <line class="gnd" x1="20" x2="700" y1="${G.ground}" y2="${G.ground}"/>
        <rect class="bld" x="${G.x0}" y="${G.ground - 4 * G.floorH}" width="${G.x1 - G.x0}" height="${4 * G.floorH}" rx="4"/>
        <rect class="roof" x="${G.x0 - 10}" y="${G.ground - 4 * G.floorH - 10}" width="${G.x1 - G.x0 + 20}" height="10" rx="3"/>
        ${floors}${flats}
        <path class="riser" d="M${G.riser} ${G.roomY + 18} V${G.ground - 4 * G.floorH + G.floorH / 2}"/>${branches}
        <rect class="room" x="246" y="${G.roomY}" width="228" height="${G.roomH}" rx="10"/>
        <path class="feed" d="M20 ${G.portY} H246"/>
        ${ports}
        <g class="lock ${locked ? '' : 'open'}"><rect x="484" y="512" width="24" height="20" rx="4"/><path d="${locked ? 'M489 512 v-6 a7 7 0 0 1 14 0 v6' : 'M489 512 v-6 a7 7 0 0 1 14 0'}"/></g>
        ${leaders.join('')}
        <path class="fib ${lit ? 'on' : ''} ${m.phase === 'live' ? 'live' : ''}" d="${path}"/>
      </svg>
      <span class="lb-room" style="left:${pct(360, G.w)};top:${pct(G.roomY + 16, G.h)}">${W('غرفة الاتصالات', 'Telecom room')}</span>
      <span class="lb-feed" style="left:${pct(30, G.w)};top:${pct(G.portY + 12, G.h)}">${W('شبكة المشغّل', 'Operator network')}</span>
      ${flatLbl}${labels.join('')}
    </div>`;
  }

  // ================= THE STAGE =================
  function chapters() {
    const c = latestCase();
    const lease = c ? S.leases[c.leaseId] : EJ.lease();
    const ll = c ? c.landlordApproval : 'not_requested';
    const stepSt = (k) => (c ? stepOf(c, k) : 'pending');
    const blocked = !!c && c.status === 'needs_review' && ll === 'not_requested';
    const agentDone = !!c && (ll !== 'not_requested' || c.status === 'online');
    const llDone = ['approved', 'auto_approved', 'declined'].includes(ll);
    const live = !!c && c.status === 'online';
    const list = [
      { id: 'lease', who: W('إيجار', 'Ejar'), t: W('خالد يوثّق عقد الشقة', 'Khalid documents the lease'), done: !!lease, line: lease ? `${esc(lease.id)} · ${P(S.units.find((u) => u.id === lease.unitId).label)}` : '' },
      { id: 'consent', who: W('نفاذ', 'Nafath'), t: W('يوافق على مشاركة بيانات العقد', 'He consents to share the lease'), done: !!c, line: W('رقم الوحدة وحالة العقد وتواريخه فقط', 'Only the unit, status and dates') },
      { id: 'agent', who: W('قبلك', 'Qablak'), t: W('قبلك يتحقق ويحرر المنفذ', 'Qablak checks and frees the port'), done: agentDone, stop: blocked, line: c && c.portReleasedAt ? W(`تحرر خلال ${fmtDur(new Date(c.portReleasedAt) - new Date(c.createdAt))}`, `Released in ${fmtDur(new Date(c.portReleasedAt) - new Date(c.createdAt))}`) : '' },
      { id: 'landlord', who: W('المالك', 'Landlord'), t: W('المالك يفتح غرفة الاتصالات', 'The landlord opens the telecom room'), done: llDone, line: ll === 'declined' ? W('اعتذر، وموظف ينسّق معه', 'Declined; a person arranges it') : ll === 'auto_approved' ? W('موافقة تلقائية (وضع العرض)', 'Auto-approved (demo mode)') : W('وافق بضغطة', 'Approved with one tap') },
      { id: 'tech', who: W('الفني', 'Technician'), t: W('الفني يركّب يوم الاستلام', 'The technician installs on move-in day'), done: live, line: c && c.technician ? esc(fmtVisit(c.technician)) : '' },
      { id: 'live', who: W('خالد', 'Khalid'), t: W('الإنترنت شغّال قبل ما يوصل', 'Internet live before he arrives'), done: live && DM.mode === 'city', line: W('يوم واحد بدل 30', 'One day instead of 30') },
      { id: 'city', who: W('المشغّل', 'Operator'), t: W('نطلع للمدينة: كل المنافذ العالقة', 'Zoom out: every stuck port'), done: !!(S.radar && S.radar.summary), line: S.radar && S.radar.summary ? W(`تحرر ${fmtNum(S.radar.summary.released)} منفذ`, `${fmtNum(S.radar.summary.released)} ports released`) : '' },
    ];
    let now = list.findIndex((x) => !x.done);
    if (blocked) now = 2;
    if (DM.mode === 'city') now = list[6].done ? -1 : 6;
    return { list, now, c, lease, ll, blocked };
  }
  function chapterBody(id, st) {
    const c = st.c;
    if (id === 'lease') {
      const u = S.units.find((x) => x.id === S.selectedUnit);
      return `<p>${W(`خالد استأجر ${pk(u.label)} في ${pk(S.building.name)}. لما يوثّق العقد، الكهرباء والموية تنتقل لاسمه، والحين الإنترنت معها.`, `Khalid rented ${pk(u.label)} in ${pk(S.building.name)}. When he documents the lease, electricity and water move to his name, and now internet does too.`)}</p>
        ${pieces.lease()}
        <button type="button" class="btn solid wide" data-do="lease"${EJ.leaseReq && !EJ.lease() ? ' disabled' : ''}>${W('وثّق العقد', 'Document the lease')}${I.arrow}</button>`;
    }
    if (id === 'consent') {
      if (DM.nafath) {
        return `<p>${W('اختار الرقم اللي يطلع في تطبيق نفاذ.', 'Pick the number shown in the Nafath app.')}</p>
          <div class="nf"><b class="num">${DM.nafath.answer}</b><div class="nf-opts">${DM.nafath.opts.map((n) => `<button type="button" class="num" data-pick="${n}">${n}</button>`).join('')}</div></div>
          <button type="button" class="btn ghost wide" data-do="nafath-cancel">${t('cancel')}</button>`;
      }
      return `<label class="consent"><input type="checkbox" data-do="consent"${DM.consent ? ' checked' : ''}><span>${W('أوافق على مشاركة رقم الوحدة وحالة العقد وتواريخه مع المشغّل. بدون قيمة الإيجار.', 'I agree to share the unit, the lease status and its dates with the operator. Never the rent.')}</span></label>
        <button type="button" class="btn solid wide" data-do="nafath"${DM.consent && !EJ.caseSent ? '' : ' disabled'}>${I.shield}${W('أكّد عبر نفاذ', 'Confirm with Nafath')}</button>`;
    }
    if (id === 'agent') {
      const keys = ['lease_verified', 'port_checked', 'previous_lease_checked', 'port_released', 'previous_tenant_notified'];
      const steps = c ? c.steps.filter((s) => keys.includes(s.key)) : [];
      const n = S.notifications[S.notifications.length - 1];
      return `<ol class="sub">${steps.map((s) => `<li class="${esc(s.status)}"><i>${s.status === 'done' ? I.check : s.status === 'blocked' ? '!' : ''}</i><span>${P(s.label)}</span></li>`).join('')}</ol>
        ${st.blocked ? `<p class="warn">${W('فيه عقد ساري لشخص ثاني على نفس الشقة، فالوكيل رفض يحرر المنفذ وحوّل الطلب لموظف. القاعدة في الكود.', 'Someone else has an active lease on this flat, so the agent refused to release the port and sent the case to a person. The rule is in the code.')}</p>` : ''}
        ${n ? `<div class="sms"><span>${W('رسالة للساكن السابق', 'Message to the previous tenant')} · <span class="ltr">${esc(n.to)}</span></span><p>${P(n.text)}</p></div>` : ''}`;
    }
    if (id === 'landlord') {
      const url = shareUrl('landlord');
      const busy = c && LL.busy[c.id];
      return `<p>${W('غرفة الاتصالات مقفلة، والمالك لازم يوافق. بدل المكالمات، الطلب يوصل جواله في إيجار.', 'The telecom room is locked and the landlord must agree. Instead of phone calls, the request reaches his phone in Ejar.')}</p>
        <div class="ask${url ? '' : ' noqr'}">${url ? `<span class="qr">${qrSvg(url)}</span>` : ''}<div><b>${W('افتح جوال المالك', 'Open the landlord’s phone')}</b><span>${W('امسح الرمز ووافق من الجوال، أو وافق من هنا.', 'Scan the code and approve on the phone, or approve here.')}</span><a href="#landlord">${W('أو افتحه هنا', 'or open it here')}</a></div></div>
        <button type="button" class="btn solid wide" data-do="approve"${busy ? ' disabled' : ''}>${I.check}${W('وافق نيابة عن المالك', 'Approve for the landlord')}</button>`;
    }
    if (id === 'tech') {
      return `<p>${W('الفني محجوز على يوم الاستلام، والمنفذ والغرفة جاهزين له.', 'The technician is booked for move-in day; the port and the room are ready.')}</p>
        ${c && c.technician ? `<div class="when"><b>${esc(fmtVisit(c.technician))}</b><span>${P(c.technician.technician)}</span></div>` : ''}
        <button type="button" class="btn solid wide" data-do="install"${c && c.technician ? '' : ' disabled'}>${W('الفني خلّص التركيب', 'The technician finished')}${I.arrow}</button>`;
    }
    if (id === 'live') {
      const rel = c && c.portReleasedAt ? fmtDur(new Date(c.portReleasedAt) - new Date(c.createdAt)) : '–';
      return `<div class="won"><b class="num">1</b><span>${W('يوم، بدل 30', 'day, not 30')}</span></div>
        <p>${W(`المنفذ تحرر خلال ${rel}، والدين باقٍ على صاحبه. خالد مو لحاله: كم منفذ ثاني عالق بنفس الطريقة؟`, `The port was freed in ${rel}, and the debt stayed with its owner. Khalid is not alone: how many other ports are stuck the same way?`)}</p>
        <button type="button" class="btn solid wide" data-do="city">${W('اطلع للمدينة', 'Zoom out to the city')}${I.arrow}</button>`;
    }
    if (id === 'city') {
      const scanned = !!S.radar.scanAt;
      const f = scanned ? Engine.findings(S) : [];
      const pending = f.filter((x) => x.verdict === 'eligible' && !x.released).length;
      const all = f.filter((x) => x.verdict === 'eligible').length;
      if (!scanned) {
        return `<p>${W('الرادار يقارن كل منفذ محجوز في 36 عمارة بعقود إيجار.', 'The radar checks every held port in 36 buildings against Ejar leases.')}</p>
          <button type="button" class="btn solid wide" data-do="scan">${I.radar}${W('افحص كل المنافذ', 'Scan every port')}</button>`;
      }
      if (S.radar.summary && !pending) {
        return `<div class="won"><b class="num">${fmtNum(S.radar.summary.released)}</b><span>${W('منفذ رجع للبيع', 'ports back on sale')}</span></div>
          <p>${W(`حوالي ${fmtNum(Math.round(all * OPS.price))} ريال كل شهر ترجع للمشغّل، والديون باقية على أصحابها.`, `About SAR ${fmtNum(Math.round(all * OPS.price))} a month back for the operator; the debts stay with their owners.`)}</p>
          <button type="button" class="btn ghost wide" data-do="restart">${W('رحلة جديدة من البداية', 'Start a new journey')}</button>`;
      }
      return `<div class="won red"><b class="num">${fmtNum(pending)}</b><span>${st.c && st.c.portReleasedAt && st.c.unitId === 'U6' ? W('منفذ ثاني أصحابها انتهت عقودهم، غير منفذ خالد اللي تحرر قبل شوي', 'more ports whose holders’ leases ended, besides Khalid’s, freed a moment ago') : W('منفذ أصحابها انتهت عقودهم', 'ports whose holders’ leases ended')}</span></div>
        <p>${W('الأحمر: ما أحد يستخدمه ولا أحد يقدر يشترك عليه. الدائرة الفاضية: ساكنه موجود ومتأخر بالسداد، فما نلمسه.', 'Red: nobody uses it and nobody can subscribe on it. Hollow ring: the resident is still there and behind on bills, so we leave it.')}</p>
        <button type="button" class="btn solid wide" data-do="release"${OPS.revealed !== undefined && OPS.revealed !== Infinity ? ' disabled' : ''}>${I.check}${W(`حرر ${fmtNum(pending)} منفذ`, `Release ${fmtNum(pending)} ports`)}</button>`;
    }
    return '';
  }
  function railHtml() {
    const st = chapters();
    const u = S.units.find((x) => x.id === (st.c ? st.c.unitId : S.selectedUnit));
    return `<header class="rl-h"><div><h1>${W(`طلب خالد · ${pk(u.label)}`, `Khalid’s request · ${pk(u.label)}`)}</h1><p>${P(S.building.name)}${st.c ? ` · <span class="ltr num">${esc(st.c.id)}</span>` : ''}</p></div><button type="button" class="rl-again" data-do="restart">${I.refresh}${t('reset')}</button></header>
      <ol class="chs">${st.list.map((x, i) => {
        const state = x.stop ? 'stop' : i === st.now ? 'now' : x.done ? 'done' : 'next';
        return `<li class="ch ${state}"><span class="ch-n">${x.done && state !== 'now' ? I.check : x.stop ? '!' : i + 1}</span><div class="ch-b">
          <h2>${esc(x.t)} <span class="ch-who">${esc(x.who)}</span></h2>
          ${state === 'now' || state === 'stop' ? `<div class="ch-body">${chapterBody(x.id, st)}</div>` : x.done && x.line ? `<p class="ch-line">${x.line}</p>` : ''}
        </div></li>`;
      }).join('')}</ol>`;
  }
  function cityHtml() {
    const scanned = !!S.radar.scanAt;
    const found = scanned ? new Map(Engine.findings(S).map((f) => [`${f.buildingId}:${f.portId}`, f])) : new Map();
    const shown = OPS.revealed === undefined || OPS.revealed === Infinity ? Infinity : OPS.revealed;
    return `<div class="city">${Engine.buildings(S).map((b, i) => {
      const vis = scanned && i < shown;
      let g = 0;
      const dots = b.ports.map((p) => {
        const f = vis ? found.get(`${b.id}:${p.id}`) : null;
        let cls = p.status === 'active' ? '' : p.status === 'free' ? 'free' : p.status === 'reserved' ? 'res' : 'held';
        if (p.released && p.status === 'free') cls = 'rel';
        if (f) cls = f.released ? 'rel' : f.verdict;
        if (cls === 'eligible') g += 1;
        return `<i class="${cls}"></i>`;
      }).join('');
      return `<div class="cb${b.live ? ' me' : ''}${g ? ' gh' : ''}${scanned && i >= shown ? ' wait' : ''}"><b>${P(b.name)}</b><span class="dots">${dots}</span>${g ? `<em>${g}</em>` : ''}</div>`;
    }).join('')}</div>`;
  }
  function timelineHtml(st) {
    const c = st.c;
    const live = !!c && c.status === 'online';
    const doneN = c ? c.steps.filter((s) => s.status === 'done' || s.status === 'skipped').length : 0;
    const k = c ? doneN / c.steps.length : 0;
    return `<div class="tl">
      <div class="tl-row"><span class="tl-k">${W('بدون قبلك', 'Without Qablak')}</span><div class="tl-bar"><i style="width:100%"></i></div><b>${W('حتى 30 يوم', 'up to 30 days')}</b></div>
      <div class="tl-row q"><span class="tl-k">${W('مع قبلك', 'With Qablak')}</span><div class="tl-bar"><i style="width:${Math.max(live ? 3.4 : k * 3.4, c ? 1 : 0)}%"></i></div><b>${live ? W('يوم الاستلام', 'move-in day') : c ? `${Math.round(k * 100)}%` : '–'}</b></div>
    </div>`;
  }
  function toolsHtml() {
    const lc = latestCase();
    return `<div class="tools-in"><header><h2>${W('أدوات العرض', 'Presenter tools')}</h2><button type="button" class="icon-btn" data-do="tools-close" aria-label="${t('cancel')}">${I.close}</button></header>
      <label class="field"><span>${t('scenario')}</span><select id="dm-scn">${scenarioOptions(S.selectedUnit)}</select></label>
      <button type="button" class="btn ghost wide" data-do="restart">${I.refresh}${t('reset')}</button>
      <span class="sync" id="dm-sync"></span>
      <div class="tl-qr">${['tenant', 'landlord'].map((a) => `<a href="#${a}">${shareUrl(a) ? qrSvg(shareUrl(a)) : ''}<b>${W(a === 'tenant' ? 'جوال المستأجر' : 'جوال المالك', a === 'tenant' ? 'Tenant phone' : 'Landlord phone')}</b></a>`).join('')}</div>
      <p class="hint">${t('setupWifi')}</p>
      ${lc ? `<details class="log"><summary>${W('سجل الوكيل', 'Agent log')} (${lc.log.length})</summary>${logHtml(lc.log)}</details>` : ''}</div>`;
  }
  function startSweep(el) {
    const total = Engine.buildings(S).length;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { OPS.revealed = Infinity; return; }
    OPS.revealed = 0;
    clearInterval(OPS.timer);
    OPS.timer = setInterval(() => {
      OPS.revealed += 1;
      if (OPS.revealed >= total) { clearInterval(OPS.timer); OPS.revealed = Infinity; }
      if (currentName === 'demo' || currentName === 'city' || currentName === 'tools') Demo.render(el, currentName);
    }, Math.max(28, Math.round(2000 / total)));
  }
  const Demo = {
    mount(el, name) {
      EJ.sync();
      if (name === 'city') DM.mode = 'city';
      DM.tools = name === 'tools';
      DM.sceneKey = ''; DM.railKey = ''; DM.cityKey = ''; DM.toolsKey = '';
      if (OPS.seenScan === undefined) OPS.seenScan = S.radar.scanSeq;
      el.innerHTML = `<div class="dm${DM.mode === 'city' ? ' city-on' : ''}">
        <section class="dm-stage" aria-label="${W('المشهد', 'The scene')}">
          <div class="dm-scene" id="dm-scene"></div>
          <div class="dm-city" id="dm-city"></div>
          <div class="dm-foot" id="dm-tl"></div>
          <button type="button" class="dm-tools-btn" data-do="tools">${I.grid}${W('أدوات العرض', 'Presenter tools')}</button>
        </section>
        <aside class="dm-rail" id="dm-rail" aria-live="polite"></aside>
        <div class="dm-tools" id="dm-tools"${DM.tools ? '' : ' hidden'}></div>
      </div>`;
      el.addEventListener('click', (e) => {
        const b = e.target.closest('[data-do]');
        const pick = e.target.closest('[data-pick]');
        if (pick && DM.nafath) {
          if (Number(pick.dataset.pick) === DM.nafath.answer) { DM.nafath = null; EJ.request(); }
          else { pick.classList.remove('no'); void pick.offsetWidth; pick.classList.add('no'); return; }
          DM.railKey = ''; renderNow(); return;
        }
        if (!b || b.disabled) return;
        const c = latestCase();
        const act = b.dataset.do;
        if (act === 'lease') { EJ.document(); b.disabled = true; }
        else if (act === 'nafath') { const a = 10 + Math.floor(Math.random() * 89); const o = new Set([a]); while (o.size < 3) o.add(10 + Math.floor(Math.random() * 89)); DM.nafath = { answer: a, opts: [...o].sort(() => Math.random() - 0.5) }; }
        else if (act === 'nafath-cancel') DM.nafath = null;
        else if (act === 'approve' && c) decide(c.id, 'approve');
        else if (act === 'install' && c) { Sync.dispatch({ type: 'install', caseId: c.id }); b.disabled = true; }
        else if (act === 'city') { DM.mode = 'city'; el.querySelector('.dm').classList.add('city-on'); }
        else if (act === 'scan') { Sync.dispatch({ type: 'scan' }); b.disabled = true; }
        else if (act === 'release') { Sync.dispatch({ type: 'release' }); b.disabled = true; }
        else if (act === 'restart') { resetTo(S.selectedUnit); el.querySelector('.dm').classList.remove('city-on'); }
        else if (act === 'tools') { DM.tools = true; }
        else if (act === 'tools-close') { DM.tools = false; if (location.hash === '#tools') history.replaceState(null, '', '#demo'); }
        else return;
        DM.railKey = ''; DM.toolsKey = '';
        renderNow();
      });
      el.addEventListener('change', (e) => {
        if (e.target.matches('[data-do="consent"]')) { DM.consent = e.target.checked; DM.railKey = ''; renderNow(); }
        if (e.target.id === 'dm-scn') resetTo(e.target.value);
      });
    },
    render(el) {
      EJ.sync();
      if (S.radar.scanSeq !== OPS.seenScan) { OPS.seenScan = S.radar.scanSeq; if (S.radar.scanAt) startSweep(el); }
      const st = chapters();
      const m = sceneModel();
      const sk = JSON.stringify([m, L()]);
      if (sk !== DM.sceneKey) { DM.sceneKey = sk; el.querySelector('#dm-scene').innerHTML = sceneHtml(m); }
      const rk = JSON.stringify([st.now, st.list.map((x) => [x.done, x.line, !!x.stop]), st.c && st.c.steps.map((s) => s.status), st.c && st.c.technician, DM.nafath, DM.consent, EJ.caseSent, EJ.leaseReq, S.notifications.length, S.radar.scanAt, S.radar.summary, OPS.revealed, st.c && LL.busy[st.c.id], L()]);
      if (rk !== DM.railKey) { DM.railKey = rk; el.querySelector('#dm-rail').innerHTML = railHtml(); }
      const ck = JSON.stringify([S.radar.scanAt, S.radar.summary, OPS.revealed, DM.mode, L()]);
      if (ck !== DM.cityKey) { DM.cityKey = ck; el.querySelector('#dm-city').innerHTML = cityHtml(); }
      el.querySelector('#dm-tl').innerHTML = timelineHtml(st);
      el.querySelector('.dm').classList.toggle('city-on', DM.mode === 'city');
      const tools = el.querySelector('#dm-tools');
      tools.hidden = !DM.tools;
      if (DM.tools) {
        const tk = JSON.stringify([S.selectedUnit, latestCase() && latestCase().log.length, L()]);
        if (tk !== DM.toolsKey) { DM.toolsKey = tk; tools.innerHTML = toolsHtml(); }
        syncChip(tools.querySelector('#dm-sync'));
      }
    },
  };

  // ================= TENANT APP =================
  // ================= HOME PLAN: the flat, its Wi-Fi coverage, and the speed that suits the household =================
  const RAMP = [[-80, [229, 72, 77]], [-71, [255, 176, 32]], [-64, [183, 216, 75]], [-56, [22, 178, 110]]];
  function ramp(v) {
    if (v <= RAMP[0][0]) return RAMP[0][1];
    for (let i = 1; i < RAMP.length; i++) {
      if (v <= RAMP[i][0]) {
        const [a, ca] = RAMP[i - 1];
        const [b, cb] = RAMP[i];
        const k = (v - a) / (b - a);
        return ca.map((x, j) => Math.round(x + (cb[j] - x) * k));
      }
    }
    return RAMP[RAMP.length - 1][1];
  }
  const easeIO = (k) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);
  // Draws the plan: rooms, heatmap, walls, cable from the fiber point, labels, the router and the mesh point
  function drawPlan(cv, m, st) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cssW = st.width || cv.clientWidth || (cv.parentElement && cv.parentElement.clientWidth) || 320;
    const pad = st.compact ? 10 : 14;
    const s = (cssW - pad * 2) / m.W;
    const cssH = Math.round(m.H * s + pad * 2);
    if (cv.width !== Math.round(cssW * dpr) || cv.height !== Math.round(cssH * dpr)) {
      cv.width = Math.round(cssW * dpr);
      cv.height = Math.round(cssH * dpr);
    }
    cv.style.height = `${cssH}px`;
    if (st.width) cv.style.width = `${cssW}px`;
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, cssW, cssH);
    const X = (x) => pad + x * s;
    const Y = (y) => pad + y * s;
    const roomsPath = () => { g.beginPath(); for (const r of m.rooms) g.rect(X(r.x), Y(r.y), r.w * s, r.h * s); };
    g.fillStyle = '#FFFFFF';
    roomsPath();
    g.fill();
    if (st.f) {
      const off = document.createElement('canvas');
      off.width = m.hc;
      off.height = m.hr;
      const og = off.getContext('2d');
      const img = og.createImageData(m.hc, m.hr);
      for (let k = 0; k < m.hc * m.hr; k++) {
        if (m.inside[k] < 0) continue;
        const [r, gg, b] = ramp(st.f[k]);
        img.data[k * 4] = r; img.data[k * 4 + 1] = gg; img.data[k * 4 + 2] = b; img.data[k * 4 + 3] = 150;
      }
      og.putImageData(img, 0, 0);
      g.save();
      roomsPath();
      g.clip();
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = 'high';
      if ('filter' in g) g.filter = `blur(${Math.max(2, s * 0.22).toFixed(1)}px)`;
      g.drawImage(off, X(0), Y(0), m.W * s, m.H * s);
      if ('filter' in g) g.filter = 'none';
      g.restore();
    }
    // cable from the fiber point to the router, along the walls
    const router = (st.aps || []).find((a) => a.k === 'router');
    if (router && !st.compact) {
      g.save();
      g.strokeStyle = '#B07C00';
      g.lineWidth = 2;
      g.setLineDash([5, 4]);
      g.beginPath();
      g.moveTo(X(m.outlet.x), Y(m.outlet.y));
      g.lineTo(X(router.x), Y(m.outlet.y));
      g.lineTo(X(router.x), Y(router.y));
      g.stroke();
      g.restore();
    }
    // walls
    g.strokeStyle = NIGHT;
    g.lineCap = 'square';
    for (const w of m.segs) {
      g.lineWidth = w.ext ? (st.compact ? 2.6 : 3.4) : (st.compact ? 1.5 : 2);
      g.beginPath();
      if (w.h) { g.moveTo(X(w.a), Y(w.c)); g.lineTo(X(w.b), Y(w.c)); } else { g.moveTo(X(w.c), Y(w.a)); g.lineTo(X(w.c), Y(w.b)); }
      g.stroke();
    }
    if (m.front) {
      const [x1, y1, x2] = m.front;
      g.strokeStyle = '#FFFFFF';
      g.lineWidth = 5;
      g.beginPath(); g.moveTo(X(x1) + 1, Y(y1)); g.lineTo(X(x2) - 1, Y(y1)); g.stroke();
      g.strokeStyle = NIGHT;
      g.lineWidth = 1;
      g.beginPath(); g.arc(X(x1), Y(y1), (x2 - x1) * s, -Math.PI / 2, 0); g.stroke();
    }
    // room labels
    const lang = st.lang || 'ar';
    g.direction = lang === 'ar' ? 'rtl' : 'ltr';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `600 ${st.compact ? 9.5 : 11}px "Readex Pro", system-ui, sans-serif`;
    g.lineJoin = 'round';
    m.rooms.forEach((r) => {
      if (r.w * s < 30 || r.h * s < 18) return;
      const label = Planner.roomName(r, lang, false);
      if (g.measureText(label).width > r.w * s - 8) return;
      const cx = X(r.x + r.w / 2);
      const cy = Y(r.y + r.h / 2);
      g.lineWidth = 3.5;
      g.strokeStyle = 'rgba(255,255,255,.85)';
      g.strokeText(label, cx, cy);
      g.fillStyle = '#3B4660';
      g.fillText(label, cx, cy);
    });
    // search trail
    if (st.scan) {
      for (const p of st.scan) {
        const [r, gg, b] = ramp(-78 + p.v * 24);
        g.fillStyle = `rgba(${r},${gg},${b},.95)`;
        g.beginPath(); g.arc(X(p.x), Y(p.y), st.compact ? 1.6 : 2.2, 0, Math.PI * 2); g.fill();
      }
    }
    // the fiber point: the brand's ب with its lit dot
    const ox = X(m.outlet.x); const oy = Y(m.outlet.y);
    const os = st.compact ? 14 : 18;
    g.fillStyle = NIGHT;
    g.beginPath(); g.roundRect ? g.roundRect(ox - os / 2, oy - os / 2, os, os, 4) : g.rect(ox - os / 2, oy - os / 2, os, os); g.fill();
    g.fillStyle = LIGHT;
    g.beginPath(); g.arc(ox, oy + os * 0.12, os * 0.18, 0, Math.PI * 2); g.fill();
    g.strokeStyle = GYPSUM; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(ox - os * 0.28, oy - os * 0.28); g.lineTo(ox - os * 0.28, oy - os * 0.05); g.lineTo(ox + os * 0.28, oy - os * 0.05); g.lineTo(ox + os * 0.28, oy - os * 0.28); g.stroke();
    // access points
    for (const a of st.aps || []) {
      const ax = X(a.x); const ay = Y(a.y);
      const r = a.k === 'router' ? (st.compact ? 9 : 13) : (st.compact ? 8 : 11);
      if (!st.compact) {
        g.fillStyle = a.k === 'router' ? 'rgba(255,194,51,.28)' : 'rgba(16,28,61,.14)';
        g.beginPath(); g.arc(ax, ay, r + 9, 0, Math.PI * 2); g.fill();
      }
      g.fillStyle = a.k === 'router' ? LIGHT : '#FFFFFF';
      g.strokeStyle = NIGHT;
      g.lineWidth = 2.2;
      g.beginPath(); g.arc(ax, ay, r, 0, Math.PI * 2); g.fill(); g.stroke();
      g.strokeStyle = NIGHT;
      g.lineWidth = 1.7;
      g.lineCap = 'round';
      for (const rr of [r * 0.62, r * 0.36]) { g.beginPath(); g.arc(ax, ay + r * 0.32, rr, -Math.PI * 0.78, -Math.PI * 0.22); g.stroke(); }
      g.fillStyle = NIGHT;
      g.beginPath(); g.arc(ax, ay + r * 0.32, 1.6, 0, Math.PI * 2); g.fill();
      g.lineCap = 'square';
    }
    return { s, pad, cssW, cssH };
  }

  function planSheetHtml() {
    return `<section class="sheet" id="t-plan" hidden role="dialog" aria-modal="true" aria-labelledby="pl-t">
      <header class="sheet-h">
        <span class="sheet-ic">${I.wifi}</span>
        <div class="sheet-t"><b id="pl-t">${T('planTitle')}</b><span id="pl-where"></span></div>
        <button type="button" class="icon-btn" id="pl-close" aria-label="${T('close')}">${I.close}</button>
      </header>
      <div class="sheet-body">
        <p class="pl-src" id="pl-src"></p>
        <div class="pl-stage"><canvas id="pl-cv" role="img" aria-label="${T('planCanvas')}"></canvas><span class="pl-hint" id="pl-hint">${T('planHint')}</span></div>
        <ul class="pl-legend"><li><i class="g"></i>${T('sigGreat')}</li><li><i class="o"></i>${T('sigOk')}</li><li><i class="w"></i>${T('sigWeak')}</li><li><i class="f"></i>${T('sigFiber')}</li></ul>
        <div class="pl-stats">
          <div class="cov"><b id="pl-cov">–</b><span>${T('statCov')}</span></div>
          <div><b id="pl-cab">–</b><span>${T('statCable')}</span></div>
          <div><b id="pl-wal">–</b><span>${T('statWalls')}</span></div>
        </div>
        <p class="pl-why" id="pl-why"></p>
        <div class="pl-act"><button type="button" class="btn light" id="pl-best">${I.spark}${T('planBest')}</button><button type="button" class="btn ink" id="pl-send">${I.send}${T('planSend')}</button></div>
        <p class="pl-sent" id="pl-sent" hidden></p>
        <section class="pl-sec">
          <h3>${T('speedTitle')}</h3>
          <p class="pl-note">${T('speedNote')}</p>
          <div class="pl-q"><span>${T('qPeople')}</span><div class="pills" id="pl-people">${Planner.PEOPLE.map((n) => `<button type="button" data-p="${n}">${T(`people${n}`)}</button>`).join('')}</div></div>
          <div class="pl-q"><span>${T('qUses')}</span><div class="pills wrap" id="pl-uses">${Planner.USES.map((u) => `<button type="button" data-u="${u}" aria-pressed="false">${T(`use_${u}`)}</button>`).join('')}</div></div>
          <div class="tier" id="pl-tier"></div>
        </section>
        <section class="pl-sec pl-up" id="pl-up" hidden>
          <h3>${T('upTitle')}</h3>
          <p class="pl-note">${T('upBody')}</p>
          <label class="btn ghost" id="pl-up-btn">${I.upload}<span id="pl-up-t">${T('upBtn')}</span><input type="file" accept="image/*" id="pl-file" hidden></label>
        </section>
      </div>
    </section>`;
  }

  const PLN = {
    el: null, isOpen: false, caseId: null, mkey: '', m: null, pl: null, router: null, mesh: null, f: null, sc: null, scan: null,
    anim: false, drag: null, geo: null, lastRemote: '', shownCov: null, hh: null, uploading: false,
    model(c) { return Engine.homeModel(S, c); },
    sheet(el) { return el.querySelector('#t-plan'); },
    bind(el) {
      const sh = this.sheet(el);
      if (!sh) return;
      sh.querySelector('#pl-close').addEventListener('click', () => this.close(el));
      sh.querySelector('#pl-best').addEventListener('click', () => this.best(el));
      sh.querySelector('#pl-send').addEventListener('click', (e) => {
        const c = latestCase();
        if (!c) return;
        this.push(c);
        Sync.dispatch({ type: 'plan_send', caseId: c.id });
        e.currentTarget.disabled = true;
        toast(t('planSentToast'), true);
      });
      sh.querySelectorAll('#pl-people button').forEach((b) => b.addEventListener('click', () => this.setHousehold(el, { people: Number(b.dataset.p) })));
      sh.querySelectorAll('#pl-uses button').forEach((b) => b.addEventListener('click', () => {
        const cur = this.household();
        const uses = new Set(cur.uses);
        if (uses.has(b.dataset.u)) uses.delete(b.dataset.u); else uses.add(b.dataset.u);
        this.setHousehold(el, { uses: [...uses] });
      }));
      sh.querySelector('#pl-file').addEventListener('change', (e) => { const file = e.target.files && e.target.files[0]; e.target.value = ''; if (file) this.upload(el, file); });
      const cv = sh.querySelector('#pl-cv');
      const toPlan = (ev) => {
        const r = cv.getBoundingClientRect();
        return { x: (ev.clientX - r.left - this.geo.pad) / this.geo.s, y: (ev.clientY - r.top - this.geo.pad) / this.geo.s };
      };
      cv.addEventListener('pointerdown', (ev) => {
        if (!this.m || !this.geo || this.anim) return;
        const p = toPlan(ev);
        const near = (a) => a && Math.hypot(a.x - p.x, a.y - p.y) < Math.max(1, 26 / this.geo.s);
        const k = near(this.router) ? 'router' : near(this.mesh) ? 'mesh' : null;
        if (!k) return;
        this.drag = k;
        cv.setPointerCapture(ev.pointerId);
        sh.querySelector('#pl-hint').classList.add('gone');
        ev.preventDefault();
      });
      cv.addEventListener('pointermove', (ev) => {
        if (!this.drag) return;
        const p = toPlan(ev);
        const q = Planner.clampInside(this.m, p.x, p.y);
        this[this.drag] = q;
        if (!this.raf) this.raf = requestAnimationFrame(() => { this.raf = null; this.compute(); this.draw(el); this.stats(el, false); });
      });
      const end = () => {
        if (!this.drag) return;
        this.drag = null;
        const c = latestCase();
        if (c) this.push(c);
      };
      cv.addEventListener('pointerup', end);
      cv.addEventListener('pointercancel', end);
      window.addEventListener('resize', () => { if (this.isOpen && this.el === el) this.draw(el); });
    },
    household() {
      const c = latestCase();
      return this.hh || (c && c.home && c.home.household) || { people: 4, uses: [] };
    },
    setHousehold(el, patch) {
      const c = latestCase();
      if (!c) return;
      const cur = this.household();
      this.hh = { people: patch.people || cur.people, uses: patch.uses || cur.uses };
      Sync.dispatch({ type: 'household', caseId: c.id, people: this.hh.people, uses: this.hh.uses });
      this.renderSpeed(el);
    },
    push(c) {
      const k = `${this.router ? `${this.router.x.toFixed(1)},${this.router.y.toFixed(1)}` : ''}|${this.mesh ? `${this.mesh.x.toFixed(1)},${this.mesh.y.toFixed(1)}` : ''}`;
      this.lastRemote = k;
      Sync.dispatch({ type: 'router', caseId: c.id, router: this.router, mesh: this.mesh });
    },
    aps() { return [...(this.router ? [{ ...this.router, k: 'router' }] : []), ...(this.mesh ? [{ ...this.mesh, k: 'mesh' }] : [])]; },
    compute() {
      const aps = this.aps();
      this.f = Planner.field(this.m, aps);
      this.sc = Planner.score(this.m, this.f);
    },
    load(c) {
      this.caseId = c.id;
      this.m = this.model(c);
      this.mkey = this.m.key;
      this.pl = Planner.plan(this.m);
      const h = c.home || {};
      // Start where routers usually end up, by the door, unless someone already chose a spot
      this.router = h.router ? { ...h.router } : { ...this.pl.at };
      this.mesh = h.mesh ? { ...h.mesh } : null;
      this.lastRemote = `${h.router ? `${h.router.x.toFixed(1)},${h.router.y.toFixed(1)}` : ''}|${h.mesh ? `${h.mesh.x.toFixed(1)},${h.mesh.y.toFixed(1)}` : ''}`;
      this.hh = null;
      this.shownCov = null;
      this.compute();
    },
    open(el) {
      const c = latestCase();
      if (!c) return;
      this.el = el;
      this.isOpen = true;
      const sh = this.sheet(el);
      sh.hidden = false;
      sh.classList.remove('in');
      void sh.offsetWidth;
      sh.classList.add('in');
      if (this.caseId !== c.id || this.mkey !== this.model(c).key) this.load(c);
      sh.querySelector('#pl-up').hidden = !AI.images;
      requestAnimationFrame(() => { this.draw(el); this.stats(el, true); this.renderSpeed(el); this.render(el, c); });
      sh.querySelector('#pl-close').focus();
    },
    close(el) {
      this.isOpen = false;
      const sh = this.sheet(el);
      if (sh) sh.hidden = true;
    },
    draw(el) {
      const sh = this.sheet(el);
      if (!sh || sh.hidden || !this.m) return;
      const cv = sh.querySelector('#pl-cv');
      this.geo = drawPlan(cv, this.m, { aps: this.aps(), f: this.f, scan: this.scan, lang: L() });
    },
    stats(el, animate) {
      const sh = this.sheet(el);
      if (!sh || !this.sc) return;
      const cov = Math.round(this.sc.pct * 100);
      const covEl = sh.querySelector('#pl-cov');
      const from = this.shownCov;
      this.shownCov = cov;
      if (animate && from !== null && from !== cov) {
        const t0 = performance.now();
        const tick = (now) => {
          const k = Math.min(1, (now - t0) / 650);
          covEl.textContent = `${Math.round(from + (cov - from) * easeIO(k))}٪`;
          if (k < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      } else covEl.textContent = `${cov}٪`;
      sh.querySelector('.pl-stats .cov').className = `cov ${cov >= 90 ? 'good' : cov >= 70 ? 'mid' : 'low'}`;
      const cab = Planner.cable(this.m, this.router);
      sh.querySelector('#pl-cab').textContent = `${cab} ${t('m')}`;
      const mw = Planner.maxWalls(this.m, this.router);
      sh.querySelector('#pl-wal').textContent = String(mw.n);
      // Why, in one or two sentences
      const lang = L();
      const worst = Planner.worstRoom(this.m, this.sc);
      const roomHere = Planner.roomAt(this.m, this.router.x, this.router.y);
      let why;
      if (cab <= 1) why = t('whyDoor', { room: worst ? Planner.roomName(this.m.rooms[worst.idx], lang, true) : '', n: mw.n });
      else if (cov >= 90) why = t('whyGood', { room: Planner.roomName(this.m.rooms[roomHere] || this.m.rooms[0], lang, true), n: mw.n, cable: cab });
      else why = t('whyMid', { room: worst ? Planner.roomName(this.m.rooms[worst.idx], lang, true) : '' });
      if (this.mesh) {
        const mr = Planner.roomAt(this.m, this.mesh.x, this.mesh.y);
        why += t('whyMesh', { room: Planner.roomName(this.m.rooms[mr] || this.m.rooms[0], lang, true) });
      }
      sh.querySelector('#pl-why').textContent = why;
    },
    best(el) {
      if (this.anim || !this.pl) return;
      this.anim = true;
      const sh = this.sheet(el);
      const btn = sh.querySelector('#pl-best');
      btn.disabled = true;
      const hint = sh.querySelector('#pl-hint');
      hint.classList.remove('gone');
      const ev = this.pl.evaluated;
      const from = { ...this.router };
      const to = this.pl.router;
      const meshTo = this.pl.mesh;
      this.mesh = null;
      const scanMs = 1300; const moveMs = 750; const meshMs = meshTo ? 900 : 0;
      const t0 = performance.now();
      const top = ev.slice().sort((a, b) => b.v - a.v).slice(0, 14);
      const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const finish = () => {
        this.router = { ...to };
        this.mesh = meshTo ? { ...meshTo } : null;
        this.scan = null;
        this.compute();
        this.draw(el);
        this.stats(el, true);
        hint.textContent = t('planHint');
        hint.classList.add('gone');
        btn.disabled = false;
        this.anim = false;
        const c = latestCase();
        if (c) this.push(c);
      };
      if (reduced) { finish(); return; }
      const step = (now) => {
        const e = now - t0;
        if (e < scanMs) {
          const n = Math.ceil(ev.length * (e / scanMs));
          this.scan = ev.slice(0, n);
          hint.textContent = t('scanning', { n });
          this.draw(el);
        } else if (e < scanMs + moveMs) {
          this.scan = top;
          const k = easeIO((e - scanMs) / moveMs);
          this.router = { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k };
          hint.textContent = t('scanDone', { n: ev.length });
          this.compute();
          this.draw(el);
          this.stats(el, false);
        } else if (e < scanMs + moveMs + meshMs) {
          const n = Math.ceil(this.pl.meshEval.length * ((e - scanMs - moveMs) / meshMs));
          this.router = { ...to };
          this.scan = this.pl.meshEval.slice(0, n);
          hint.textContent = t('scanMesh');
          this.compute();
          this.draw(el);
        } else { finish(); return; }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    },
    renderSpeed(el) {
      const sh = this.sheet(el);
      if (!sh) return;
      const h = this.household();
      sh.querySelectorAll('#pl-people button').forEach((b) => { const on = Number(b.dataset.p) === Planner.PEOPLE.find((n) => n >= h.people); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
      sh.querySelectorAll('#pl-uses button').forEach((b) => { const on = h.uses.includes(b.dataset.u); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
      const a = Planner.advise(h);
      const max = Math.max(...a.items.map((i) => i.mbps), 1);
      sh.querySelector('#pl-tier').innerHTML = `<div class="tier-top"><span class="tier-v"><b class="num">${a.tier >= 1000 ? '1' : a.tier}</b><span>${a.tier >= 1000 ? T('gbps') : T('mbps')}</span></span><p>${T('tierWhy', { peak: a.peak })}</p></div>
        <ul class="tier-bars">${a.items.map((i) => `<li><span>${T(`it_${i.k}`)}</span><i style="--w:${Math.max(6, Math.round((i.mbps / max) * 100))}%"></i><b class="num">${i.mbps}</b></li>`).join('')}</ul>
        <p class="tier-game">${T('tierGame', { t: a.gameAt.tier, t100: a.gameAt.t100 })}</p>
        <p class="tier-foot">${T('tierFoot')}</p>`;
    },
    async upload(el, file) {
      const c = latestCase();
      if (!c || (!AI.s && !AI.http) || this.uploading) return;
      const sh = this.sheet(el);
      const label = sh.querySelector('#pl-up-t');
      this.uploading = true;
      sh.querySelector('#pl-up-btn').classList.add('busy');
      label.textContent = t('upReading');
      const prompt = 'This image should be an apartment floor plan. Read it and return JSON only, in this shape: {"rooms":[{"name":"short Arabic room name","kind":"majlis|living|kitchen|master|bed|bath|wc|entry|corridor|maid|room","x":0,"y":0,"w":0,"h":0}],"entrance":{"x":0,"y":0}}. Use metres from the top-left corner of the plan. Draw every room as an axis-aligned rectangle; together they tile the flat without overlaps. Use the dimensions written on the plan when there are any, otherwise estimate from doors (about 0.9 m wide). "entrance" is the point just inside the flat\'s front door. If the image is not a floor plan, return {"rooms":[]}.';
      try {
        let val;
        if (AI.http) {
          const img = await shrinkImage(file);
          const txt = await aiHttp({ prompt, image: img.data, mediaType: img.type });
          const mm = txt.match(/\{[\s\S]*\}/);
          val = mm ? JSON.parse(mm[0]) : null;
        } else if (typeof AI.s.json === 'function') val = await AI.s.json(prompt, { images: [file], modelTier: 'default' });
        else {
          const r = await AI.s(prompt, { images: [file], modelTier: 'default', cache: false });
          const mm = String((r && r.text) || '').match(/\{[\s\S]*\}/);
          val = mm ? JSON.parse(mm[0]) : null;
        }
        const spec = Planner.fromUpload(val);
        if (!spec) throw new Error('not a plan');
        Sync.dispatch({ type: 'plan_upload', caseId: c.id, spec: { rooms: spec.rooms.map((r) => ({ name: r.name || '', kind: r.k, x: r.x, y: r.y, w: r.w, h: r.h })), entrance: spec.outlet } });
        toast(t('upDone'), true);
      } catch (e) {
        if (e && e.code === 'not_granted') { AI.images = false; sh.querySelector('#pl-up').hidden = true; }
        toast(t('upFail'));
      } finally {
        this.uploading = false;
        sh.querySelector('#pl-up-btn').classList.remove('busy');
        label.textContent = t('upBtn');
      }
    },
    // Called on every state change: follow a router moved on another screen, a new plan, what was sent
    render(el, c) {
      const sh = this.sheet(el);
      if (!sh) return;
      if (!c) { if (!sh.hidden) this.close(el); return; }
      if (sh.hidden) return;
      const unit = S.units.find((u) => u.id === c.unitId);
      if (this.caseId !== c.id || this.mkey !== this.model(c).key) { this.load(c); this.draw(el); this.stats(el, false); this.renderSpeed(el); }
      const h = c.home || {};
      const remote = `${h.router ? `${h.router.x.toFixed(1)},${h.router.y.toFixed(1)}` : ''}|${h.mesh ? `${h.mesh.x.toFixed(1)},${h.mesh.y.toFixed(1)}` : ''}`;
      if (!this.anim && !this.drag && remote !== this.lastRemote && h.router) {
        this.lastRemote = remote;
        this.router = { ...h.router };
        this.mesh = h.mesh ? { ...h.mesh } : null;
        this.compute();
        this.draw(el);
        this.stats(el, true);
      }
      if (!this.hh && h.household) this.renderSpeed(el);
      if (this.hh && h.household && h.household.people === this.hh.people && h.household.uses.join() === this.hh.uses.join()) this.hh = null;
      const where = this.m.custom
        ? t('planSrcCustom', { n: this.m.rooms.length, area: Math.round(this.m.area) })
        : t('planSrc', { rooms: Planner.ejarRooms(unit.layout, L()).join(comma()), floor: unit.floor });
      sh.querySelector('#pl-src').textContent = where;
      sh.querySelector('#pl-where').textContent = `${pk(unit.label)}${comma()}${pk(S.building.name)}`;
      const sent = h.sent;
      const sentEl = sh.querySelector('#pl-sent');
      sentEl.hidden = !sent;
      if (sent) sentEl.textContent = t('planSentLine', { room: Planner.roomName(this.m.rooms[sent.room] || this.m.rooms[0], L(), true), pct: sent.pct });
      sh.querySelector('#pl-send').disabled = !!sent && sent.router && this.router && Math.abs(sent.router.x - this.router.x) < 0.05 && Math.abs(sent.router.y - this.router.y) < 0.05;
    },
  };

  // A phone photo shrunk to at most 1600px as JPEG, so it fits a request to /api/ai
  async function shrinkImage(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
      const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
      const cv = document.createElement('canvas');
      cv.width = Math.round(img.naturalWidth * k);
      cv.height = Math.round(img.naturalHeight * k);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      return { type: 'image/jpeg', data: cv.toDataURL('image/jpeg', 0.85).split(',')[1] };
    } finally { URL.revokeObjectURL(url); }
  }

  // The technician's copy of the plan, drawn once per sent plan
  const PIMG = new Map();
  function planImage(c) {
    const st = c.home && c.home.sent;
    if (!st) return '';
    const key = `${c.id}|${st.at}|${c.home.customRev}|${L()}`;
    if (PIMG.has(key)) return PIMG.get(key);
    const m = Engine.homeModel(S, c);
    const aps = [{ ...st.router, k: 'router' }, ...(st.mesh ? [{ ...st.mesh, k: 'mesh' }] : [])];
    const cv = document.createElement('canvas');
    drawPlan(cv, m, { aps, f: Planner.field(m, aps), lang: L(), compact: true, width: 420 });
    const url = cv.toDataURL('image/png');
    PIMG.set(key, url);
    return url;
  }

  const TN = { pending: null, lastKey: '', lastCount: 0, stream: null };
  function tenantInner() {
    return `<div class="screen tn">${sbar()}
      <header class="tn-head">
        <span class="logo">${MARK('white')}</span>
        <span class="who"><b>${T('phoneTitle')}</b><span class="t-ai" id="t-ai">${T('phoneOnline')}</span></span>
        <span class="tn-case ltr" id="t-case"></span>
      </header>
      <section class="tn-wait" id="t-wait"><h2>${T('noCaseTitle')}</h2><p>${T('noCaseBody')}</p><a class="btn solid" href="#demo">${W('ابدأ من المسرح', 'Start on the stage')}${I.arrow}</a></section>
      <section class="tn-home" id="t-home" hidden aria-live="polite">
        <p class="where">${T('yourHome')} <b id="t-where"></b></p>
        <h2 id="t-head"></h2>
        <p class="sub" id="t-sub"></p>
        <ol class="strand" id="t-strand">${['mLease', 'mPort', 'mLandlord', 'mVisit', 'mLive'].map((k) => `<li><span class="dot">${I.check}</span>${T(k)}</li>`).join('')}</ol>
        <button type="button" class="plan-btn" id="t-plan-btn" hidden><span class="pb-ic">${I.wifi}</span><span class="pb-t"><b>${T('planBtn')}</b><span id="t-plan-sub"></span></span><span class="pb-go">${I.chev}</span></button>
      </section>
      <div class="chat" id="t-chat" hidden aria-live="polite"></div>
      <div class="chips" id="t-chips" hidden>${['chipStatus', 'chipWifi', 'chipPackage', 'chipReschedule', 'chipBills', 'chipHuman'].map((k) => `<button type="button" class="chip" data-k="${k}">${T(k)}</button>`).join('')}</div>
      <form class="composer" id="t-form" hidden><input id="t-in" type="text" maxlength="500" autocomplete="off" placeholder="${T('typeMessage')}" aria-label="${T('typeMessage')}"><button type="submit" aria-label="${T('send')}">${I.send}</button></form>
      ${planSheetHtml()}
    </div>`;
  }
  function bindTenant(el) {
    TN.lastKey = '';
    TN.lastCount = 0;
    bindLang(el);
    const send = (text) => {
      const c = latestCase();
      if (!c || !text || TN.pending || TN.stream) return;
      const digitPick = c.pendingSlotOptions && /^[1-3١-٣]$/.test(text.trim());
      const useAI = AI.on && !digitPick && Date.now() > AI.coolUntil;
      const id = Sync.dispatch({ type: 'chat', caseId: c.id, text, ...(useAI ? { ai: true } : {}) });
      TN.pending = { id, text, at: Date.now() };
      el.querySelector('#t-in').value = '';
      if (useAI) askAI(c.id, text, id);
      renderTenant(el);
    };
    el.querySelector('#t-form').addEventListener('submit', (e) => { e.preventDefault(); send(el.querySelector('#t-in').value.trim()); });
    el.querySelectorAll('.chip').forEach((b) => b.addEventListener('click', () => send(t(b.dataset.k))));
    el.querySelector('#t-chat').addEventListener('click', (e) => { if (e.target.closest('[data-open-plan]')) PLN.open(el); });
    el.querySelector('#t-plan-btn').addEventListener('click', () => PLN.open(el));
    PLN.bind(el);
  }

  // ---------- Claude in the chat (when the viewer allows it); the scripted agent answers otherwise ----------
  const AI = { s: null, on: false, images: false, coolUntil: 0, http: false };
  // On a website, Claude answers through /api/ai when the server has an Anthropic API key
  async function aiHttp(body) {
    const r = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.error || String(r.status)), { code: r.status === 429 ? 'rate_limited' : 'http' });
    return String(j.text || '');
  }
  (async () => {
    try {
      if (typeof window.claude === 'undefined' || !window.claude || typeof window.claude.use !== 'function') {
        if (!/^https?:$/.test(location.protocol)) return;
        const r = await fetch('/api/sync', { cache: 'no-store' });
        const info = r.ok ? await r.json() : null;
        if (info && info.ai) { AI.on = true; AI.http = true; AI.images = true; renderNow(); }
        return;
      }
      const s = await window.claude.use('sample');
      if (!s) return;
      AI.s = s;
      AI.on = true;
      try { const lim = await s.limits(); AI.images = !!(lim && lim.images); } catch (e) { AI.images = false; }
      renderNow();
    } catch (e) { AI.on = false; }
  })();
  function aiFacts(c) {
    const u = S.units.find((x) => x.id === c.unitId);
    const lease = S.leases[c.leaseId];
    const f = Engine.homeFacts(S, c);
    const sent = c.home && c.home.sent;
    const m = f.m;
    return {
      today: S.today,
      tenant_first_name: c.tenantName,
      case_id: c.id,
      case_status: c.status,
      steps: Object.fromEntries(c.steps.map((st) => [st.key, st.status])),
      flat: `${pk(u.label)}, ${pk(S.building.name)}, ${pk(S.building.district)}`,
      ejar_unit_data: { unit_type: 'apartment', floor: u.floor, rooms: Planner.ejarRooms(u.layout, 'en'), ac_units: (Planner.EJAR[u.layout] || {}).acs, building_floors: S.building.floors, note: 'The Ejar lease has no floor plan or area; the home plan is an approximation from the room list unless the tenant uploaded a photo.' },
      lease: lease ? { id: lease.id, start: lease.start, end: lease.end } : null,
      landlord_approval: c.landlordApproval,
      technician_visit: c.technician ? { ar: Engine.slotText(c.technician.date, c.technician.window, 'ar'), en: Engine.slotText(c.technician.date, c.technician.window, 'en'), name: 'م. ناصر / Eng. Nasser' } : null,
      previous_tenant: c.memo && c.memo.portWasFree ? 'none on this port' : stepOf(c, 'port_released') === 'done' ? 'their account was closed, their balance stays on their account, they were notified by SMS' : 'not yet checked',
      home_plan: {
        source: f.custom ? 'uploaded floor plan photo' : 'approximate plan from Ejar rooms',
        area_m2: Math.round(m.area),
        coverage_router_by_door_pct: f.at,
        weakest_room_by_door: f.worst,
        best_spot: f.room,
        coverage_best_pct: f.best,
        extra_cable_m: f.pl.cable,
        mesh_point: f.meshRoom,
        coverage_with_mesh_pct: f.mesh,
        sent_to_technician: sent ? { room: { ar: Planner.roomName(m.rooms[sent.room] || m.rooms[0], 'ar', true), en: Planner.roomName(m.rooms[sent.room] || m.rooms[0], 'en', true) }, coverage_pct: sent.pct, cable_m: sent.cable, mesh: !!sent.mesh, plan_mbps: sent.tier } : null,
      },
      household: c.home ? c.home.household : null,
    };
  }
  function aiPrompt(c, text) {
    const lang = /[؀-ۿ]/.test(text) ? 'ar' : 'en';
    const convo = c.messages.slice(-14).filter((m) => !(m.from === 'tenant' && m.reqId && TN.pending && m.reqId === TN.pending.id))
      .map((m) => `${m.from === 'tenant' ? 'Tenant' : 'Agent'}: ${(typeof m.text === 'string' ? m.text : m.text[lang] || m.text.en).replace(/\s+/g, ' ').slice(0, 600)}`).join('\n');
    return `You are «قبلك» (Qablak), the AI agent of a Saudi home-fiber service that links fiber activation to the tenant's Ejar lease. You are chatting with the tenant inside the Qablak app.

How to write:
- Reply in ${lang === 'ar' ? 'Arabic, in a natural, warm Saudi dialect (أبشر، تمام، وش، الحين)' : 'English'}. Short and specific: at most 3 short sentences, or a list of at most 3 lines. No headings, no tables, no emojis, no markdown bold. Use Latin digits.
- Sound like a capable person who already looked into it, not a call-centre script.

Ground rules:
- Use only the facts below and your tools. Never invent prices, dates, names or policies. Operators set package prices: never quote one.
- The previous tenant's unpaid bills stay on their own account. The new tenant owes nothing for them.
- Releasing the port and the technician visit have no extra fee in this service.
- Never share anyone else's personal details.
- Wi-Fi: coverage means the share of the home with full-speed 5 GHz signal (at least -67 dBm), computed wall by wall on the home plan. Use home_plan for numbers, and suggest opening «خطة بيتك» to drag the router.
- Speed: floor area decides coverage; the number of people and their usage decide speed. Call package_advice when you know the household (ask if you don't), and don't upsell.
- To change the visit: call list_slots, offer up to 3, and call book_slot only after the tenant picks one.
- Call escalate only if the tenant asks for a person or a human decision is needed.
- This is a competition demo with fictional data. Say so if asked.

Facts (JSON):
${JSON.stringify(aiFacts(c))}

Conversation so far:
${convo || '(none)'}

Tenant's new message: «${text.slice(0, 500)}»
Write only your reply to the tenant.`;
  }
  function aiTools(caseId) {
    const kase = () => Engine.caseById(S, caseId);
    const slotLabel = (sl) => ({ date: sl.date, window: sl.window, ar: Engine.slotText(sl.date, sl.window, 'ar'), en: Engine.slotText(sl.date, sl.window, 'en') });
    return [
      { name: 'home_plan', description: 'Wi-Fi coverage for the tenant’s flat: router by the door versus the best spot, extra cable, mesh point, and what was sent to the technician.', inputSchema: { type: 'object', properties: {} },
        execute: () => aiFacts(kase()).home_plan },
      { name: 'package_advice', description: 'Recommend a fiber speed tier from the household and save it on the case. uses: work (remote work or study video calls), stream (4K streaming), gaming (online games and big downloads), smart (cameras, smart home).',
        inputSchema: { type: 'object', properties: { people: { type: 'integer', minimum: 1, maximum: 10 }, uses: { type: 'array', items: { type: 'string', enum: Planner.USES } } }, required: ['people'] },
        execute: (inp) => {
          const a = Planner.advise(inp || {});
          Sync.dispatch({ type: 'household', caseId, people: a.people, uses: a.uses });
          return { tier_mbps: a.tier, peak_mbps: a.peak, headroom: 'peak x2', breakdown: a.items, game_100gb_download_minutes: { at_tier: a.gameAt.tier, at_100: a.gameAt.t100, at_1000: a.gameAt.t1000 }, note: 'Illustrative speeds; prices depend on the operator.' };
        } },
      { name: 'list_slots', description: 'The next free technician visit windows, not counting the current booking.', inputSchema: { type: 'object', properties: {} },
        execute: () => {
          const c = kase();
          const from = (S.leases[c.leaseId] || {}).start || S.today;
          const opts = S.slots.filter((sl) => !sl.taken && sl.date >= from && !(c.technician && sl.date === c.technician.date && sl.window === c.technician.window)).slice(0, 3);
          return { current: c.technician ? slotLabel(c.technician) : null, options: opts.map(slotLabel) };
        } },
      { name: 'book_slot', description: 'Move the technician visit to a free window the tenant chose from list_slots.',
        inputSchema: { type: 'object', properties: { date: { type: 'string' }, window: { type: 'string', enum: Object.keys(Engine.WINDOWS) } }, required: ['date', 'window'] },
        execute: (inp) => {
          const c = kase();
          if (!c.technician) throw new Error('No visit is booked yet.');
          if (!S.slots.some((sl) => sl.date === inp.date && sl.window === inp.window && !sl.taken)) throw new Error('That window is not free.');
          Sync.dispatch({ type: 'reschedule', caseId, date: inp.date, window: inp.window });
          return { ok: true, new_visit: slotLabel(inp), technician_calls_30_min_before: true };
        } },
      { name: 'escalate', description: 'Hand the case to a human colleague, who replies within one working day. Only when the tenant asks for a person or a human decision is needed.',
        inputSchema: { type: 'object', properties: { reason: { type: 'string' } }, required: ['reason'] },
        execute: (inp) => { Sync.dispatch({ type: 'escalate', caseId, reason: String((inp && inp.reason) || '').slice(0, 200) }); return { ok: true, eta: '1 working day' }; } },
    ];
  }
  const HTTP_NOTE = `

You have no tools in this session, so answer from the facts above. If the tenant wants a different visit time, tell them to tap «أبي أغير الموعد» and pick a number. For speed advice, estimate peak use as 4 Mbps a person, plus 5 a person for remote work (at most 3 people), 25 per two people for 4K streaming, 25 for online gaming and 10 for cameras; double it and pick the smallest of 100, 300, 500 or 1000 Mbps (at least 300 with gaming).`;
  async function askAI(caseId, text, reqId) {
    const c = Engine.caseById(S, caseId);
    if (!c || (!AI.s && !AI.http)) { Sync.dispatch({ type: 'ai_fail', caseId, reqId }); return; }
    TN.stream = { reqId, text: '' };
    try {
      if (AI.http) {
        const out = (await aiHttp({ prompt: aiPrompt(c, text) + HTTP_NOTE })).trim();
        if (!out) throw new Error('empty');
        Sync.dispatch({ type: 'say', caseId, reqId, text: out });
        return;
      }
      const r = await AI.s(aiPrompt(c, text), {
        modelTier: 'default',
        cache: false,
        tools: aiTools(caseId),
        onText: ({ text: whole }) => { if (TN.stream && TN.stream.reqId === reqId) { TN.stream.text = whole || ''; renderNow(); } },
      });
      const out = String((r && r.text) || '').trim();
      if (!out || out === 'Thinking...') throw new Error('empty');
      Sync.dispatch({ type: 'say', caseId, reqId, text: out });
    } catch (e) {
      if (e && e.code === 'not_granted') AI.on = false;
      if (e && e.code === 'rate_limited') AI.coolUntil = Date.now() + 60000;
      Sync.dispatch({ type: 'ai_fail', caseId, reqId });
    } finally {
      if (TN.stream && TN.stream.reqId === reqId) TN.stream = null;
      renderNow();
    }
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
    const aiEl = el.querySelector('#t-ai');
    aiEl.textContent = AI.on ? t('aiOn') : t('phoneOnline');
    aiEl.classList.toggle('on', AI.on);
    if (!c) { PLN.render(el, null); return; }
    const unit = S.units.find((u) => u.id === c.unitId);
    el.querySelector('#t-where').textContent = `${pk(unit.label)}${comma()}${pk(S.building.name)}`;
    const { head, sub } = headline(c);
    el.querySelector('#t-head').textContent = head;
    el.querySelector('#t-sub').textContent = sub;
    el.querySelector('#t-home').classList.toggle('live', c.status === 'online');
    const ms = milestones(c);
    el.querySelectorAll('#t-strand li').forEach((li, i) => { li.className = ms[i]; });
    el.querySelectorAll('.chip').forEach((b) => { b.disabled = !!TN.pending || !!TN.stream; });
    // The home plan entry: what it found, or what was sent
    const pb = el.querySelector('#t-plan-btn');
    const showPlan = stepOf(c, 'lease_verified') === 'done';
    pb.hidden = !showPlan;
    if (showPlan) {
      const sent = c.home && c.home.sent;
      const f = Engine.homeFacts(S, c);
      el.querySelector('#t-plan-sub').textContent = sent ? t('planBtnSent', { pct: sent.pct }) : t('planBtnSub', { at: f.at, best: f.best, room: f.room[L()] });
      pb.classList.toggle('sent', !!sent);
    }

    const busy = Engine.busy(c) || !!TN.pending;
    const streamText = TN.stream ? TN.stream.text : '';
    const key = `${c.id}|${c.messages.length}|${L()}|${TN.pending ? TN.pending.id : ''}|${busy}|${streamText.length}`;
    if (key !== TN.lastKey) {
      TN.lastKey = key;
      const chat = el.querySelector('#t-chat');
      let html = `<span class="day">${T('today')}</span>`;
      let prev = null;
      for (const m of c.messages) {
        const cont = prev === m.from;
        const card = m.card === 'plan' ? `<button type="button" class="bub-card" data-open-plan>${I.wifi}<span>${T('openPlan')}</span>${I.chev}</button>` : '';
        html += `<div class="msg ${m.from === 'tenant' ? 'tenant' : 'agent'}${cont ? ' cont' : ''}${m.ai ? ' ai' : ''}">${m.from === 'tenant' ? '' : FACE}<div class="bub">${P(m.text)}${card}<time>${m.ai ? `<span class="by">${I.spark}Claude</span>` : ''}${esc(fmtTime(m.at))}</time></div></div>`;
        prev = m.from;
      }
      if (TN.pending && !c.messages.some((m) => m.reqId === TN.pending.id)) html += `<div class="msg tenant pending"><div class="bub">${esc(TN.pending.text)}</div></div>`;
      if (streamText && streamText !== 'Thinking...') html += `<div class="msg agent ai streaming">${FACE}<div class="bub">${esc(streamText)}<span class="caret"></span></div></div>`;
      else if (busy) html += `<div class="typing${TN.stream ? ' ai' : ''}"><span></span><span></span><span></span>${TN.stream ? `<em>${I.spark}${T('aiThinking')}</em>` : ''}</div>`;
      chat.innerHTML = html;
      chat.scrollTop = chat.scrollHeight;
      const count = c.messages.length;
      if (count > TN.lastCount && TN.lastCount && navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(30);
      TN.lastCount = count;
    }
    PLN.render(el, c);
  }
  // A phone app on a laptop: the device, and beside it what this screen is and the code to open it on a real phone
  function phonePage(app, inner) {
    const url = shareUrl(app);
    return `<div class="stagebox"><div class="device">${inner}</div>
      <aside class="ph-side"><h1>${W(app === 'tenant' ? 'جوال خالد' : 'جوال أبو فهد', app === 'tenant' ? 'Khalid’s phone' : 'Abu Fahad’s phone')}</h1><p>${T(app === 'tenant' ? 'phoneSideTenant' : 'phoneSideLandlord')}</p>${url ? `<div class="ph-qr">${qrSvg(url)}<span>${T('phoneScan')}</span></div>` : ''}<a class="btn ghost" href="#demo">${W('ارجع للمسرح', 'Back to the stage')}</a></aside></div>`;
  }
  const Tenant = {
    mount(el) {
      TN.lastKey = '';
      el.innerHTML = phonePage('tenant', tenantInner());
      bindTenant(el);
    },
    render(el) { renderTenant(el); },
  };

  // ================= LANDLORD APP =================
  const LL = { seen: null, busy: {} };
  function llInner() {
    return `<div class="screen ll">${sbar()}
      <header class="ll-head"><span class="t"><b>${T('ejarLandlord')}</b><span class="sim">${T('simulated')}</span></span></header>
      <div id="l-banner" class="ll-banner" role="status" hidden><i></i><span></span></div>
      <div class="ll-body">
        <section class="ll-hero"><div><h1>${T('hello', { name: pk(S.building.landlord) })}</h1><p>${T('yourBuilding', { building: pk(S.building.name), flats: S.units.length })}</p></div></section>
        <main class="ll-main">
          <section><h2 class="ll-sec">${T('waitingForYou')} <span class="ll-count" id="l-count" hidden></span></h2><div id="l-pending"></div><div class="ll-empty" id="l-empty"><p>${T('noRequests')}</p><a class="btn ghost sm" href="#demo">${W('ابدأ من المسرح', 'Start on the stage')}${I.arrow}</a></div></section>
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
      el.innerHTML = phonePage('landlord', llInner());
      bindLang(el);
    },
    render(el) { renderLandlordInto(el); },
  };

  // ================= Router =================
  const ROUTES = { home: Home, demo: Demo, tools: Demo, city: Demo, tenant: Tenant, landlord: Landlord };
  const OLD = { hub: 'tools', setup: 'tools', stage: 'demo', ejar: 'demo', ops: 'demo', radar: 'city', problem: 'home', how: 'home', ports: 'home' };
  function nameFromHash() {
    const n = location.hash.replace(/^#/, '');
    if (OLD[n]) return OLD[n];
    return ROUTES[n] ? n : 'home';
  }
  function renderChrome() {
    const nav = document.getElementById('gnav');
    if (!nav || nav.dataset.name === `${currentName}|${L()}`) return;
    nav.dataset.name = `${currentName}|${L()}`;
    nav.innerHTML = navHtml(currentName);
    bindNav(nav);
  }
  function mount() {
    if (!S) return;
    currentName = nameFromHash();
    current = ROUTES[currentName];
    mountedLang = L();
    document.documentElement.lang = mountedLang;
    document.documentElement.dir = mountedLang === 'ar' ? 'rtl' : 'ltr';
    root.innerHTML = `<a class="skip" href="#main-view">${W('تخطَّ إلى المحتوى', 'Skip to content')}</a><header class="nv" id="gnav"></header>`;
    const el = document.createElement('div');
    el.className = `view view-${currentName}`;
    el.id = 'main-view';
    root.appendChild(el);
    root.className = `on-${currentName}`;
    current.mount(el, currentName);
    renderChrome();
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
    const el = root.querySelector('.view');
    if (el) current.render(el, currentName);
    renderChrome();
  }
  function start() {
    Sync.on((state) => {
      S = state;
      if (!current) mount();
      else renderNow();
    });
    Sync.onStatus(() => renderNow());
    window.addEventListener('hashchange', () => { if (location.hash === '#main-view') return; clearInterval(OPS.timer); OPS.revealed = Infinity; clearInterval(HOME.timer); mount(); window.scrollTo(0, 0); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') document.querySelectorAll('.modal').forEach((m) => { m.hidden = true; }); });
    Sync.start();
  }
  return { start };
})();
App.start();
