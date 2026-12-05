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
  };
  // ---------- Brand: a station on the line. Sign black, line green, the white roundel is the stop ----------
  const NIGHT = '#16181A';
  const LIGHT = '#00843D';
  const GYPSUM = '#EEF0EC';
  const MARK = (v = 'sign', cls = 'mark') => {
    const bg = v === 'bare' ? '' : `<rect width="40" height="40" rx="6" fill="${v === 'white' ? '#FFFFFF' : NIGHT}"/>`;
    return `<svg class="${cls}" viewBox="0 0 40 40" aria-hidden="true">${bg}<path d="M5 20h30" stroke="${LIGHT}" stroke-width="6"/><circle cx="20" cy="20" r="8.5" fill="#fff" stroke="${LIGHT}" stroke-width="4.5"/></svg>`;
  };
  const FACE = MARK('sign', 'face');
  const stamp = () => `<svg class="stamp" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="55" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="60" r="46" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="60" y="58" text-anchor="middle" font-family="Noto Kufi Arabic, Noto Sans Arabic, sans-serif" font-weight="800" font-size="${L() === 'ar' ? 19 : 16}" fill="currentColor">${T('stamp')}</text><text x="60" y="80" text-anchor="middle" font-family="Noto Sans, sans-serif" font-weight="600" font-size="13" fill="currentColor">${esc(S.today)}</text></svg>`;
  const PHOTO = { building: '__PHOTO_building__', panel: '__PHOTO_panel__', city: '__PHOTO_city__' };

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

  // ================= THE LINE: five stations, one request =================
  const LINE = [
    { id: 'ejar', n: 1, name: 'st1', dev: 'laptop', say: 'lS1' },
    { id: 'tenant', n: 2, name: 'st2', dev: 'phone', say: 'lS2' },
    { id: 'landlord', n: 3, name: 'st3', dev: 'phone', say: 'lS3' },
    { id: 'ops', n: 4, name: 'st4', dev: 'laptop', say: 'lS4' },
    { id: 'radar', n: 5, name: 'st5', dev: 'laptop', say: 'lS5' },
  ];
  const stationOf = (name) => LINE.find((x) => x.id === name) || null;
  // Where the request is on the line: done, waiting for someone, stopped, or not reached yet
  function lineState() {
    const c = latestCase();
    const ll = c ? c.landlordApproval : 'not_requested';
    const stopped = !!c && c.status === 'needs_review' && ll === 'not_requested';
    const done = [
      !!c,
      !!c && (ll !== 'not_requested' || c.status === 'online'),
      !!c && ['approved', 'auto_approved', 'declined'].includes(ll),
      !!c && c.status === 'online',
      !!(S.radar && S.radar.summary),
    ];
    const tag = done.map((d) => (d ? 'done' : ''));
    if (stopped) tag[1] = 'stop';
    if (ll === 'pending') tag[2] = 'wait';
    const next = done.indexOf(false);
    return { c, done, tag, next: next < 0 ? 4 : next };
  }
  function ghostCount() {
    const tmp = Engine.fresh({ unitId: S.selectedUnit });
    tmp.radar.scanAt = tmp.today || new Date().toISOString();
    return Engine.findings(tmp).filter((f) => f.verdict === 'eligible').length;
  }
  function lineHtml(here, big) {
    const st = lineState();
    return `<ol class="line${big ? ' big' : ''}">${LINE.map((x, i) => {
      const isHere = x.id === here || (here === 'radar' && x.id === 'radar');
      const tag = isHere ? 'here' : st.tag[i];
      return `<li class="stn ${st.tag[i]}${isHere ? ' here' : ''}${!st.done[i] && i === st.next ? ' next' : ''}"><a href="#${x.id}"${isHere ? ' aria-current="page"' : ''}><span class="rd">${st.done[i] && !isHere ? I.check : x.n}</span><span class="nm">${T(x.name)}</span>${tag ? `<span class="tg">${esc(t('stTag')[tag])}</span>` : ''}</a></li>`;
    }).join('')}</ol>`;
  }
  // The sign band on top of every page: the brand, the line with you-are-here, language and the presenter page
  function navHtml(name) {
    const here = stationOf(name);
    return `<div class="gn-in">
      <a class="gn-brand" href="#home" aria-label="${T('navHome')}">${MARK('bare')}<span>قبلك</span></a>
      <nav class="gn-line" aria-label="${T('navLabel')}">${lineHtml(name)}</nav>
      <button type="button" class="gn-menu" aria-expanded="false">${here ? `<span class="rd">${here.n}</span><span>${T(here.name)}</span>` : `<span>${T('menu')}</span>`}${I.menu}</button>
      <div class="gn-tools">${langSeg()}<a class="gn-setup${name === 'setup' ? ' on' : ''}" href="#setup">${T('navSetup')}</a></div>
    </div>`;
  }
  // The station sign under the band: which station, what to do here now, and the way to the next one
  function guideFor(name) {
    const st = lineState();
    const c = st.c;
    const ll = c ? c.landlordApproval : 'not_requested';
    if (name === 'ejar') {
      const lease = EJ.lease();
      return { say: EJ.kase() || (c && !EJ.leaseReq) ? t('g1c') : lease ? t('g1b') : t('g1a'), go: c ? 'tenant' : null };
    }
    if (name === 'tenant') {
      if (!c) return { say: t('g2none'), go: 'ejar', back: true };
      if (st.tag[1] === 'stop') return { say: t('g2stop'), go: 'ops' };
      if (c.status === 'online') return { say: t('g2live'), go: 'radar' };
      if (c.technician) return { say: t('g2done'), go: 'ops' };
      if (ll === 'pending') return { say: t('g2ll'), go: 'landlord' };
      return { say: t('g2run'), go: null };
    }
    if (name === 'landlord') {
      if (!c) return { say: t('g3none'), go: 'ejar', back: true };
      if (ll === 'pending') return { say: t('g3pending'), go: null };
      if (ll === 'not_requested') return { say: t('g3wait'), go: 'tenant' };
      return { say: t('g3done'), go: 'ops' };
    }
    if (name === 'ops') {
      if (!c) return { say: t('g4none'), go: 'ejar', back: true };
      if (c.status === 'online') return { say: t('g4live'), go: 'radar' };
      if (c.technician) return { say: t('g4install'), go: null };
      return { say: t('g4run'), go: ll === 'pending' ? 'landlord' : null };
    }
    if (name === 'radar') {
      if (S.radar.summary) return { say: t('g5done'), go: 'home', restart: true };
      if (S.radar.scanAt) {
        const n = Engine.findings(S).filter((f) => f.verdict === 'eligible' && !f.released).length;
        return { say: t('g5found', { n: fmtNum(n) }), go: null };
      }
      return { say: t('g5scan'), go: null };
    }
    return null;
  }
  function guideHtml(name) {
    const x = stationOf(name);
    const g = x && guideFor(name);
    if (!g) return '';
    const to = g.go && stationOf(g.go);
    const act = g.restart
      ? `<a class="btn go" href="#home">${T('restartAll')}${I.arrow}</a>`
      : to ? `<a class="btn ${g.back ? 'quiet' : 'go'}" href="#${to.id}">${g.back ? T('backToStart') : T('nextTo', { name: t(to.name) })}${I.arrow}</a>` : '';
    return `<div class="gd-in"><span class="gd-rd">${x.n}</span><div class="gd-t"><h2>${T('stOf', { n: x.n })} · ${T(x.name)}</h2><p>${esc(g.say)}</p></div>${act}</div>`;
  }

  function scenarioOptions(selected) {
    return Engine.SCENARIOS.map((s) => `<option value="${s.unitId}"${s.unitId === selected ? ' selected' : ''}>${P(s.title)}</option>`).join('');
  }
  function resetTo(unitId) {
    Sync.dispatch({ type: 'reset', unitId });
    EJ.clear();
    toast(t('resetDone'), true);
  }
  function syncChip(el) {
    if (!el) return;
    const st = Sync.status();
    el.className = `sync ${st.mode === 'shared' ? 'shared' : ''}`;
    const screens = st.peers.length > 1 ? `${comma()}${plural('nScreens', st.peers.length)}` : '';
    el.textContent = st.mode === 'shared' ? `${t('syncShared')}${screens}` : st.mode === 'local' ? `${t('syncLocal')}${screens}` : t('syncStarting');
  }

  // ================= HOME: the landing page =================
  const Home = {
    mount(el) {
      const n = ghostCount();
      el.innerHTML = `<div class="home">
        <section class="h-hero">
          <img class="h-photo" src="${PHOTO.building}" alt="${T('lPhotoAlt')}">
          <div class="h-sign">
            <h1>${T('lTitle')}</h1>
            <p>${T('lLead')}</p>
            <div class="h-cta"><a class="btn go lg" href="#ejar">${T('startJourney')}${I.arrow}</a><a class="h-more" href="#problem">${T('lMore')}</a></div>
          </div>
          <div class="h-band"><nav aria-label="${T('navLabel')}" id="h-line">${lineHtml('home', true)}</nav></div>
        </section>

        <section class="h-prob" id="problem">
          <figure class="h-prob-ph"><img src="${PHOTO.panel}" alt="${T('lPanelAlt')}"></figure>
          <div class="h-prob-t">
            <h2>${T('lProbTitle')}</h2>
            <p>${T('lProbBody')}</p>
            <p class="src">${T('lProbSrc')}</p>
          </div>
        </section>

        <section class="h-idea">
          <h2>${T('lIdeaTitle')}</h2>
          <p class="h-lead">${T('lIdeaBody')}</p>
          <table class="board">
            <tbody>
              <tr><th>${I.bolt}${T('electricity')}</th><td>${T('lMoves')}</td><td class="ok">${I.check}</td></tr>
              <tr><th>${I.drop}${T('water')}</th><td>${T('lMoves')}</td><td class="ok">${I.check}</td></tr>
              <tr class="new"><th>${I.fiber}${T('fiber')}</th><td>${T('lMovesNew')}</td><td class="ok">${I.check}</td></tr>
            </tbody>
          </table>
          <p class="h-rule">${I.shield}<span>${T('lRule')}</span></p>
        </section>

        <section class="h-route">
          <h2>${T('lLineTitle')}</h2>
          <p class="h-lead">${T('lLineBody')}</p>
          <ol class="route-v">${LINE.map((x) => `
            <li>
              <span class="rd">${x.n}</span>
              <div class="rv-t">
                <h3>${T(x.name)} <span class="dev">${I[x.dev]}${T(x.dev === 'phone' ? 'onPhone' : 'onLaptop')}</span></h3>
                <p>${T(x.say)}</p>
              </div>
              <div class="rv-act">
                ${x.dev === 'phone' && shareUrl(x.id) ? `<span class="rv-qr" title="${T('lScan')}">${qrSvg(shareUrl(x.id))}</span>` : ''}
                <a class="btn ${x.n === 1 ? 'go' : 'quiet'}" href="#${x.id}">${T('lGo')} ${x.n}${I.arrow}</a>
              </div>
            </li>`).join('')}
          </ol>
        </section>

        <section class="h-radar">
          <img class="h-photo" src="${PHOTO.city}" alt="${T('lCityAlt')}">
          <div class="h-sign">
            <h2>${T('lRadarTitle')}</h2>
            <p>${T('lRadarBody', { n: fmtNum(n) })}</p>
            <p>${T('lRadarBack', { sar: fmtNum(Math.round(n * OPS.price)) })}</p>
            <a class="btn go" href="#radar">${T('lRadarGo')}${I.arrow}</a>
          </div>
        </section>

        <section class="h-priv">
          <h2>${T('lPrivTitle')}</h2>
          <div class="priv">
            <div class="yes"><h3>${I.check}${T('lPrivYesH')}</h3><p>${T('lPrivYes')}</p></div>
            <div class="no"><h3>${I.close}${T('lPrivNoH')}</h3><p>${T('lPrivNo')}</p></div>
          </div>
        </section>

        <footer class="h-foot">
          <p>${T('lFoot')}</p>
          <p class="cred">${T('lCredits')}: <a href="https://commons.wikimedia.org/wiki/File:Residential_building_on_Olaya_street_(12753702893).jpg" class="ltr">Francisco Anzola, CC BY 2.0</a> · <a href="https://commons.wikimedia.org/wiki/File:Optical_fibre_distribution_mess_in_France_patch_panel.jpg" class="ltr">InfosReseaux, CC BY 4.0</a> · <a href="https://commons.wikimedia.org/wiki/File:Riyadh_aerial_highway.jpg" class="ltr">Ville Hyvönen, CC BY-SA 2.0</a></p>
          <a class="gn-setup" href="#setup">${T('navSetup')}</a>
        </footer>
      </div>`;
    },
    render(el) {
      const box = el.querySelector('#h-line');
      if (box) box.innerHTML = lineHtml('home', true);
    },
  };

  // ================= SETUP: the presenter's page (scenario, reset, codes for the phones) =================
  const Setup = {
    mount(el) {
      el.innerHTML = `<div class="setup">
        <header class="su-h"><h1>${T('setupTitle')}</h1><p>${T('setupLead')}</p></header>
        <div class="su-ctrl">
          <label class="field"><span>${T('scenario')}</span><select id="h-scn">${scenarioOptions(S.selectedUnit)}</select></label>
          <button type="button" class="btn quiet" id="h-reset">${I.refresh}${T('reset')}</button>
          <span class="sync" id="h-sync"></span>
        </div>
        <h2 class="su-sec">${T('setupScreens')}</h2>
        <ol class="su-list">${LINE.map((x) => `
          <li class="su-st" data-app="${x.id}">
            <span class="rd">${x.n}</span>
            <div><h3>${T(x.name)}</h3><p class="dev">${I[x.dev]}${T(x.dev === 'phone' ? 'onPhone' : 'onLaptop')} <span class="su-live">${T('setupLive')}</span></p></div>
            ${x.dev === 'phone' && shareUrl(x.id) ? `<span class="rv-qr">${qrSvg(shareUrl(x.id))}</span>` : ''}
            <a class="btn quiet" href="#${x.id}">${T('open')}${I.arrow}</a>
          </li>`).join('')}
        </ol>
        <p class="su-note">${I.wifi}<span>${T('setupWifi')}</span></p>
        <p class="su-note">${I.grid}<a href="#stage">${T('stageView')}</a></p>
      </div>`;
      el.querySelector('#h-scn').addEventListener('change', (e) => resetTo(e.target.value));
      el.querySelector('#h-reset').addEventListener('click', () => resetTo(el.querySelector('#h-scn').value));
    },
    render(el) {
      const sel = el.querySelector('#h-scn');
      if (sel && document.activeElement !== sel) sel.value = S.selectedUnit;
      const open = new Set(Sync.status().peers.map((p) => p.app));
      el.querySelectorAll('.su-st').forEach((li) => {
        const on = open.has(li.dataset.app) || (li.dataset.app === 'ops' && open.has('radar'));
        li.classList.toggle('on', on);
      });
      syncChip(el.querySelector('#h-sync'));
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
      <p class="fb-plan">${I.wifi}<span>${T('fiberUses')}</span></p>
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
            <div><dt>${T('unitType')}</dt><dd>${T('unitTypeValue', { floor: unit.floor })}</dd></div>
            <div class="wide"><dt>${T('roomsLbl')}</dt><dd>${esc(Planner.ejarRooms(unit.layout, L()).join(comma()))}</dd></div>
            <div><dt>${T('acsLbl')}</dt><dd>${T('acsValue', { n: (Planner.EJAR[unit.layout] || Planner.EJAR.A).acs })}</dd></div>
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
      <section class="tn-wait" id="t-wait"><h2>${T('noCaseTitle')}</h2><p>${T('noCaseBody')}</p><a class="btn go" href="#ejar">${T('backToStart')}${I.arrow}</a></section>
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
      <aside class="ph-side"><p>${T(app === 'tenant' ? 'phoneSideTenant' : 'phoneSideLandlord')}</p>${url ? `<div class="ph-qr">${qrSvg(url)}<span>${T('phoneScan')}</span></div>` : ''}</aside></div>`;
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
      <header class="ll-head"><span class="t"><b>${T('ejarLandlord')}</b><span class="sim">${T('simulated')}</span></span></header>
      <div id="l-banner" class="ll-banner" role="status" hidden><i></i><span></span></div>
      <div class="ll-body">
        <section class="ll-hero"><div><h1>${T('hello', { name: pk(S.building.landlord) })}</h1><p>${T('yourBuilding', { building: pk(S.building.name), flats: S.units.length })}</p></div><div id="l-facade"></div></section>
        <main class="ll-main">
          <section><h2 class="ll-sec">${T('waitingForYou')} <span class="ll-count" id="l-count" hidden></span></h2><div id="l-pending"></div><div class="ll-empty" id="l-empty"><p>${T('noRequests')}</p><a class="btn quiet sm" href="#ejar">${T('backToStart')}${I.arrow}</a></div></section>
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
      el.innerHTML = phonePage('landlord', llInner());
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
      ${installPlanHtml(c)}
      ${smsHtml()}
      <details class="card log" data-log><summary><span>${T('agentLog')} <span class="muted" style="font-family:var(--f);font-size:14px">(${c.log.length})</span></span></summary>${logHtml(c.log)}</details>`;
  }
  function installPlanHtml(c) {
    const st = c.home && c.home.sent;
    if (!st) return '';
    const m = Engine.homeModel(S, c);
    const room = Planner.roomName(m.rooms[st.room] || m.rooms[0], L(), true);
    const meshRoom = st.meshRoom >= 0 ? Planner.roomName(m.rooms[st.meshRoom], L(), true) : null;
    return `<div class="card iplan"><div class="card-h"><h3>${I.wifi}${T('installPlan')}</h3><span class="pill online">${T('ipFromTenant')}</span></div>
      <img class="iplan-img" src="${planImage(c)}" alt="${T('planCanvas')}">
      <dl class="iplan-dl"><div><dt>${T('ipRouter')}</dt><dd>${esc(room)}</dd></div><div><dt>${T('ipCable')}</dt><dd>${st.cable} ${T('m')}</dd></div><div><dt>${T('ipCov')}</dt><dd>${st.pct}٪</dd></div>${meshRoom ? `<div><dt>${T('ipMesh')}</dt><dd>${esc(meshRoom)}</dd></div>` : ''}${st.tier ? `<div><dt>${T('ipTier')}</dt><dd>${st.tier >= 1000 ? `1 ${T('gbps')}` : `${st.tier} ${T('mbps')}`}</dd></div>` : ''}</dl></div>`;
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
        <div class="card tbl-card"><table class="tbl"><thead><tr><th>${T('colCase')}</th><th>${T('colTenant')}</th><th>${T('colUnit')}</th><th>${T('colStatus')}</th><th class="hide-sm">${T('colProgress')}</th><th class="r">${T('colOpened')}</th></tr></thead><tbody id="o-cases"></tbody></table><div class="empty" id="o-empty"><p>${T('noCases')}</p><a class="btn quiet sm" href="#ejar">${T('backToStart')}${I.arrow}</a></div></div>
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
      el.innerHTML = `<div class="ops"><main class="ops-main">${radar ? opsRadar() : opsRequests()}</main></div>`;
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
      if (name === 'radar') renderRadar(el);
      else renderRequests(el);
    },
  };

  // ================= STAGE: everything on one screen =================
  const Stage = {
    mount(el) {
      EJ.sync();
      el.innerHTML = `<div class="stage">
        <header class="stage-top"><h1>${T('stageView')}</h1>
          <div class="ctrl"><label class="pick"><span>${T('scenario')}</span><select id="s-scn">${scenarioOptions(S.selectedUnit)}</select></label><button type="button" class="btn quiet sm" id="s-reset">${I.refresh}${T('reset')}</button></div></header>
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
  const ROUTES = { home: Home, setup: Setup, ejar: Ejar, tenant: Tenant, landlord: Landlord, ops: Ops, radar: Ops, stage: Stage };
  function nameFromHash() {
    const n = location.hash.replace(/^#/, '');
    if (n === 'hub') return 'setup';
    if (n === 'problem') return 'home';
    return ROUTES[n] ? n : 'home';
  }
  // The band and the station sign live outside the view, so they survive the view's own re-renders
  function renderChrome() {
    const nav = document.getElementById('gnav');
    if (!nav) return;
    const open = nav.classList.contains('open');
    nav.innerHTML = navHtml(currentName);
    nav.classList.toggle('open', open);
    nav.querySelector('.gn-menu').setAttribute('aria-expanded', String(open));
    nav.querySelector('.gn-menu').addEventListener('click', () => { const o = !nav.classList.contains('open'); nav.classList.toggle('open', o); nav.querySelector('.gn-menu').setAttribute('aria-expanded', String(o)); });
    bindLang(nav);
    const gd = document.getElementById('guide');
    const html = guideHtml(currentName);
    gd.hidden = !html;
    if (gd.dataset.html !== html) { gd.dataset.html = html; gd.innerHTML = html; }
  }
  function mount() {
    if (!S) return;
    currentName = nameFromHash();
    current = ROUTES[currentName];
    mountedLang = L();
    document.documentElement.lang = mountedLang;
    document.documentElement.dir = mountedLang === 'ar' ? 'rtl' : 'ltr';
    root.innerHTML = `<header class="gnav" id="gnav"></header><div class="guide" id="guide" role="status" aria-live="polite"></div>`;
    const el = document.createElement('div');
    el.className = `view view-${currentName}`;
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
    window.addEventListener('hashchange', () => { clearInterval(OPS.timer); OPS.revealed = Infinity; mount(); window.scrollTo(0, 0); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') document.querySelectorAll('.modal').forEach((m) => { m.hidden = true; }); });
    Sync.start();
  }
  return { start };
})();
App.start();
