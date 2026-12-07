// قبلك v6: the screens. The world is a lock screen: the Riyadh tower network, drawn faintly over a night
// gradient, is the wallpaper, and notifications are the material. "/" is the story the presenter steps through, "#room" is the
// operator's war room (map, agent, Khaled's phone, results, presenter keys), "#phone" is a real
// phone that receives the agent's messages live and can reply.
(function () {
  'use strict';
  const S = window.SIM, A = window.AGENT, B = window.BUS;
  const ar = A.ar, clock = A.clock;
  const $ = (sel, el = document) => el.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const app = $('#app');
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------------- icons (authored, one stroke) ----------------
  const ICONS = {
    signal: '<path d="M6.5 15.5a7.5 7.5 0 0 1 11 0"/><path d="M9.2 18.2a3.7 3.7 0 0 1 5.6 0"/><path d="M3.8 12.8a11.4 11.4 0 0 1 16.4 0"/>',
    bubble: '<path d="M4.5 5.5h15v10.5H10l-5.5 4z"/>',
    cal: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10.5h16M9 3.5v4M15 3.5v4"/>',
    pulse: '<path d="M3 12.5h4l2.2-5.5 4.2 11 2.3-5.5H21"/>',
    tower: '<circle cx="12" cy="9.5" r="1.6"/><path d="M12 11.5V21M8.5 21h7M8.6 6.1a4.8 4.8 0 0 0 0 6.8M15.4 6.1a4.8 4.8 0 0 1 0 6.8M5.8 3.4a8.6 8.6 0 0 0 0 12.2M18.2 3.4a8.6 8.6 0 0 1 0 12.2"/>',
    plan: '<path d="M7 3.5h7l4 4v13H7z"/><path d="M10 12.5h5M10 16h5"/>',
    chart: '<path d="M4 20.5h16M7 17v-5M12 17V6.5M17 17v-8"/>',
    lock: '<rect x="6" y="11" width="12" height="9" rx="2.2"/><path d="M8.6 11V8.2a3.4 3.4 0 0 1 6.8 0V11"/>',
    up: '<path d="M6.5 14.5 12 9l5.5 5.5"/>',
    left: '<path d="M14.5 6.5 9 12l5.5 5.5"/>',
    right: '<path d="M9.5 6.5 15 12l-5.5 5.5"/>',
    reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/>',
    pause: '<path d="M9 6v12M15 6v12"/>',
    play: '<path d="M8 5.5v13l10-6.5z"/>',
    alert: '<path d="M12 4 21 19.5H3z"/><path d="M12 10v4.2M12 17h.01"/>',
    users: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.8a3 3 0 0 1 0 5.6M17.5 19a5.5 5.5 0 0 0-2.4-4.5"/>',
    cut: '<path d="M4 12h5M15 12h5"/><path d="M10.5 8.5 13.5 15.5"/>',
    check: '<path d="M5 12.5 10 17.5 19 7"/>',
    table: '<rect x="3.5" y="5" width="17" height="14" rx="2.2"/><path d="M3.5 10h17M3.5 14.5h17M9.5 10v9"/>',
    close: '<path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5"/>',
    shield: '<path d="M12 3.5 19 6v5.5c0 4.3-3 7.6-7 9-4-1.4-7-4.7-7-9V6z"/>',
    send: '<path d="M4 11.5 20 4l-6.5 16-2.4-6.6z"/><path d="M11.1 13.4 20 4"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.4M12 18.1v2.4M3.5 12h2.4M18.1 12h2.4M6 6l1.7 1.7M16.3 16.3 18 18M6 18l1.7-1.7M16.3 7.7 18 6"/>',
    gift: '<rect x="4" y="9" width="16" height="11" rx="1.8"/><path d="M12 9v11M4 13h16M12 9c-1.5-3.5-5.5-4-5.5-1.5S10 9 12 9c1.5-3.5 5.5-4 5.5-1.5S14 9 12 9"/>',
    hand: '<path d="M8 12V6.5a1.5 1.5 0 0 1 3 0V11M11 10V5a1.5 1.5 0 0 1 3 0v6M14 10.5V7a1.5 1.5 0 0 1 3 0v6.5c0 4-2.5 6.5-6 6.5-2.6 0-4-1.4-5.4-3.6L4 13.8a1.5 1.5 0 0 1 2.5-1.6L8 14"/>',
  };
  const ic = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
  const statusRight = (weak) => `<span class="r"><span>5G</span><span class="bars${weak ? ' weak' : ''}"><i></i><i></i><i></i><i></i></span><span class="batt"></span></span>`;
  const OPICON = `<span class="app op">${ic('signal')}</span>`;

  function note({ icon, app: appName, time, title, body, cls, actions }) {
    return `<div class="note ${cls || ''}">${icon}<div class="meta"><b>${esc(appName)}</b><span>${esc(time || 'الحين')}</span></div>
      <div class="txt">${title ? `<b>${esc(title)}</b>` : ''}${esc(body)}</div>${actions || ''}</div>`;
  }
  const hm = (m) => { const h = Math.floor(m / 60) % 12 || 12; return ar(h) + ':' + ar(m % 60).padStart(2, '٠'); };

  // ---------------- wallpaper: the network the agent watches ----------------
  // Built from the same tower grid as the map: a quiet night gradient, the hex cells as faint lines,
  // and one amber glow for the agent. Made in code, so it needs no image and no credit.
  function wallpaper() {
    const s = S.HEX * 0.97;
    const lit = new Set(S.cellsIn('النرجس').concat(S.cellsIn('المركز المالي')));
    const hexes = S.CELLS.map((c) => `<polygon class="wph${lit.has(c.id) ? ' wpl' : ''}" points="${hexPoints(c.x, c.y, s)}"/>`).join('');
    // The map alone; the night gradient and glows live on .wall in CSS so they always cover the screen.
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 -3 42.5 45.5" preserveAspectRatio="xMidYMid meet">
      <style>.wph{fill:rgba(255,255,255,.018);stroke:rgba(255,255,255,.11);stroke-width:.05}.wpl{fill:rgba(255,178,63,.09);stroke:rgba(255,178,63,.45)}</style>
      ${hexes}
    </svg>`;
  }
  (function paintWall() {
    const svg = wallpaper();
    const wall = document.querySelector('.wall');
    if (wall) wall.innerHTML = svg;
    document.documentElement.style.setProperty('--wp', `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`);
  })();

  // ---------------- phone lock screen (mock in the war room, and the real phone) ----------------
  function Phone(root, { solo, onReply }) {
    const notes = [];
    root.innerHTML = `<div class="phone">
      <div class="wp"></div>
      <div class="bar"><span class="num" data-t></span>${statusRight(false)}</div>
      <div class="who"><div class="d">${solo ? 'جوالك الحين جوال خالد' : esc(S.state.day)}</div><div class="t num" data-big></div></div>
      <div class="list" aria-live="polite"></div>
      <div class="home-ind"></div>
      <div class="sleep"></div>
    </div>`;
    const ph = $('.phone', root), list = $('.list', root);
    let sleepT = 0;
    function time() {
      const d = new Date();
      const m = solo ? d.getHours() * 60 + d.getMinutes() : S.state.minute;
      $('[data-t]', root).textContent = solo ? d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
      $('[data-big]', root).textContent = hm(m);
    }
    time();
    setInterval(time, solo ? 5000 : 400);
    function draw(fresh) {
      if (!notes.length) { list.innerHTML = `<p class="hint">ما فيه شي للحين.<br>أول ما يلقى الوكيل مشكلة تخصك، توصلك هنا قبل ما تحس فيها.</p>`; return; }
      const shown = solo ? notes : notes.slice(0, 1);
      list.innerHTML = shown.map((n, i) => {
        const acts = n.replied ? `<div class="sent">انرسل ردك: ${esc(n.replied)}</div>`
          : n.actions && n.actions.length ? `<div class="acts">${n.actions.map((a) => `<button data-a="${esc(a)}">${esc(a)}</button>`).join('')}</div>` : '';
        return note({ icon: OPICON, app: n.title, time: n.when, body: n.body, cls: i === 0 && fresh ? 'in' : '', actions: acts }).replace('<div class="note', `<div data-i="${i}" class="note`);
      }).join('') + (!solo && notes.length > 1 ? `<div class="edge"></div><div class="more">+${ar(notes.length - 1)} ${notes.length > 2 ? 'إشعارات سابقة' : 'إشعار سابق'}</div>` : '');

    }
    draw();
    list.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-a]');
      if (!b) return;
      const n = notes[+b.closest('.note').dataset.i];
      if (!n || n.replied) return;
      n.replied = b.dataset.a;
      draw();
      onReply && onReply({ caseId: n.caseId, choice: n.replied });
    });
    // Signature: the screen sleeps until the agent reaches the customer, then wakes with the message.
    function wake() {
      ph.classList.add('awake');
      clearTimeout(sleepT);
      sleepT = setTimeout(() => ph.classList.remove('awake'), solo ? 30000 : 16000);
    }
    return {
      push(msg) {
        notes.unshift({ title: msg.title, body: msg.body, actions: msg.actions, caseId: msg.caseId, when: 'الحين' });
        notes.forEach((n, i) => { if (i) n.when = 'قبل شوي'; });
        wake(); draw(true);
        if (solo && navigator.vibrate) navigator.vibrate([60, 40, 60]);
      },
      clear() { notes.length = 0; ph.classList.remove('awake'); draw(); },
    };
  }

  // ---------------- the real phone ----------------
  function phoneView() {
    document.title = 'قبلك | جوال خالد';
    app.innerHTML = '<div class="solo" id="solo"></div>';
    const ph = Phone($('#solo'), { solo: true, onReply: (r) => B.send(Object.assign({ type: 'reply' }, r)) });
    B.on((m) => {
      if (m.type === 'notify') ph.push(m);
      if (m.type === 'reset') ph.clear();
    });
    B.start({ fromNow: true }).then(() => B.send({ type: 'hello' }));
    setInterval(() => B.send({ type: 'hello' }), 15000);
  }

  // ---------------- the story: four beats on one lock screen ----------------
  const BEATS = [
    {
      clock: 8 * 60 + 14, compact: false, weak: true,
      html: () => `<h1>من الصبح والنت عند خالد ثقيل.<br>ما اتصل، وما اشتكى.</h1>
        <div class="stack">
          ${note({ icon: `<span class="app msg">${ic('bubble')}</span>`, app: 'الرسائل', time: 'قبل دقيقتين', title: 'فهد', body: 'صوتك يقطع، طفّ الكاميرا وكمّل' })}
          ${note({ icon: `<span class="app cal">${ic('cal')}</span>`, app: 'التقويم', time: '٨:٠٠', title: 'اجتماع الفريق', body: 'المركز المالي، الدور ١٢' })}
        </div>
        <div class="note slot">${OPICON}<div class="meta"><b>سما للاتصالات</b><span>—</span></div><div class="txt">ولا رسالة. شركته ما تدري، أو تدري وساكتة.</div></div>
        <p class="src">أداء الشبكة هو أول سبب لولاء العميل لشركته. <cite>Ericsson ConsumerLab، ٢٠١٣</cite></p>`,
    },
    {
      clock: 8 * 60 + 14, compact: true, weak: true,
      html: () => `<h1>وشركته كانت تعرف من الساعة <em>٨:٠٢</em>.<br>البيانات عندها، بس ما أحد يقراها لصالحه.</h1>
        <div class="note group">${OPICON}<div class="meta"><b>سما للاتصالات · اللي يشوفه المشغّل الحين</b><span>بيانات محاكاة</span></div>
          <div class="txt"><b>نفس البيانات اللي عند أي مشغّل اليوم</b></div>
          <div class="rows">
            <div><span class="app data">${ic('pulse')}</span><small>سجلات الجلسات</small><span>سرعة المشترك ••٤٤١٢ نزلت من ٧٢ إلى ٧ ميجا خلال ١٠ دقائق</span></div>
            <div><span class="app data">${ic('tower')}</span><small>عدادات البرج</small><span>البرج RYD-181 سليم، والمشتركين عليه سرعتهم طبيعية</span></div>
            <div><span class="app data">${ic('plan')}</span><small>ملف الباقة</small><span>تجدّدت أمس ١١:٥٠ م، والسرعة بقت على حد الباقة القديمة</span></div>
            <div><span class="app data">${ic('chart')}</span><small>تحليلات NWDAF</small><span>تجربة الخدمة نزلت عند كل اللي جددوا بنفس الوقت <cite style="font-style:normal;color:var(--ink-3)">(3GPP TS 23.288)</cite></span></div>
          </div>
        </div>
        <p class="src">نستخدمها لتصليح خدمة العميل نفسه. والأنماط بين العملاء تكون مجمّعة على مستوى البرج وبدون هوية. <a class="peek" href="#how">شوف عيّنة من البيانات</a></p>`,
    },
    {
      clock: 8 * 60 + 9, compact: true, weak: false, arrive: true,
      html: () => `<h1><em>قبلك</em> يقرأ الشبكة كل دقيقة،<br>ويحل المشكلة قبل ما يتصل خالد.</h1>
        ${note({ icon: OPICON, app: 'سما للاتصالات', time: 'الحين', cls: 'hero-note', body: 'هلا خالد، لاحظنا إن سرعة الإنترنت عندك نزلت من الصباح بسبب خلل عندنا بعد تجديد باقتك. صلّحناه وأضفنا لك ٥ جيجا هدية، وما تحتاج تسوي شي.' })}
        <div class="timeline"><span>رصد <b>٨:٠٢</b></span><span>عرف السبب <b>٨:٠٥</b></span><span>صلّح ١٧٤ مشترك وأرسل <b>٨:٠٩</b></span><span>اتصالات الشكوى <b>صفر</b></span></div>
        <p class="src">وهذا اللي تطلبه أنظمة هيئة الاتصالات أصلاً: الإصلاح يبدأ من لحظة ما يكتشف المشغّل العطل أو يبلّغ العميل، أيهما أسبق، مع رسالة فيها رقم البلاغ والموعد والتعويض.</p>`,
    },
    {
      clock: 8 * 60 + 15, compact: true, weak: false,
      html: () => `<h1>شوفه يشتغل على ثلاث حالات.</h1>
        <div class="stack cases">
          ${note({ icon: `<span class="app amber">${ic('pulse')}</span>`, app: 'قبلك', time: 'ينفّذ بنفسه', title: '١  سرعة عميل نزلت فجأة', body: 'يلقى خلل التجديد، ويكتشف ١٧٣ مشترك ثاني بنفس المشكلة، ويصلحها ويعوّضهم بنفسه.' })}
          ${note({ icon: `<span class="app amber">${ic('users')}</span>`, app: 'قبلك', time: 'يطلب موافقة', title: '٢  الشبكة ضعيفة في مكان الدوام', body: 'زحمة المركز المالي وقت الدوام. يحسب العملاء المهددين بالانتقال لمنافس، ويطلب موافقة مدير الشبكة.' })}
          ${note({ icon: `<span class="app amber">${ic('cut')}</span>`, app: 'قبلك', time: 'ينفّذ بنفسه', title: '٣  انقطاع في حي', body: 'قطع ألياف في النرجس. يفتح بلاغ، ويبلّغ المتأثرين بالسبب والموعد قبل ما يسألون.' })}
        </div>`,
    },
  ];

  function story() {
    document.title = 'قبلك | نعرف بالمشكلة قبلك';
    let i = Math.max(0, Math.min(BEATS.length - 1, +(sessionStorage.getItem('qablak-beat') || 0)));
    app.innerHTML = `<main class="lock" id="lock">
      <div class="sbar"><span class="num" data-t></span><span class="brand"><span>قبلك</span><span class="dot"></span></span><span data-r></span></div>
      <div class="clock-block"><span class="lk">${ic('lock')}</span><div class="date">${esc(S.state.day)}، الرياض</div><div class="big num" data-c></div></div>
      <section class="beat" id="beat" aria-live="polite"></section>
      <nav class="home" aria-label="خطوات القصة">
        <div class="nav">
          <button class="pill" id="prev" aria-label="الخطوة السابقة">${ic('right')}</button>
          <button class="pill go" id="next"></button>
        </div>
        <div class="pager" id="pager">${BEATS.map((_, k) => `<button data-k="${k}" aria-label="الخطوة ${ar(k + 1)}"></button>`).join('')}</div>
        <div class="hint-keys">الأسهم للتنقل · <kbd>Enter</kbd> للتالي</div>
      </nav>
    </main>`;
    const lock = $('#lock');
    function show(k, dir) {
      i = Math.max(0, Math.min(BEATS.length - 1, k));
      sessionStorage.setItem('qablak-beat', i);
      const b = BEATS[i];
      lock.classList.toggle('compact', b.compact);
      $('[data-c]').textContent = hm(b.clock);
      $('[data-t]').textContent = String(Math.floor(b.clock / 60)).padStart(2, '0') + ':' + String(b.clock % 60).padStart(2, '0');
      $('[data-r]').innerHTML = statusRight(b.weak);
      $('#beat').innerHTML = b.html();
      if (b.arrive && !reduced) { const h = $('.hero-note'); h.style.visibility = 'hidden'; setTimeout(() => { h.style.visibility = ''; h.classList.add('arrive'); }, 650); }
      $('#prev').disabled = i === 0;
      const last = i === BEATS.length - 1;
      $('#next').innerHTML = last ? `${ic('up')}افتح غرفة العمليات` : `التالي ${ic('left')}`;
      document.querySelectorAll('#pager button').forEach((p, k) => { if (k === i) p.setAttribute('aria-current', 'step'); else p.removeAttribute('aria-current'); });
    }
    function unlock() { if (reduced) { location.hash = '#room'; return; } lock.classList.add('unlocking'); setTimeout(() => { location.hash = '#room'; }, 520); }
    function next() { if (i === BEATS.length - 1) unlock(); else show(i + 1, 1); }
    function prev() { show(i - 1, -1); }
    $('#next').addEventListener('click', next);
    $('#prev').addEventListener('click', prev);
    $('#pager').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b) show(+b.dataset.k); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'Enter' || e.key === ' ' || e.key === 'PageDown') { e.preventDefault(); next(); }
      if (e.key === 'ArrowRight' || e.key === 'PageUp') { e.preventDefault(); prev(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); unlock(); }
    });
    show(i);
  }

  // ---------------- data samples (shared by #how and the room's data sheet) ----------------
  function dataTable(d) {
    const head = d.cols.map(([h, k]) => `<th class="${k}">${esc(h)}</th>`).join('');
    const body = d.rows.map((r, i) => `<tr class="${d.hit.includes(i) ? 'hit' : ''}">${r.map((v, j) => `<td class="${d.cols[j][1]}">${esc(v)}</td>`).join('')}</tr>`).join('');
    return `<div class="dt">
      <div class="dt-src"><span class="app data">${ic(d.icon)}</span><div><b>${esc(d.title)}</b><span>المصدر: ${esc(d.sys)} · ${esc(d.every)}</span></div>${d.private ? '<span class="tag">بيانات مجمّعة بدون هوية</span>' : ''}</div>
      <div class="dt-scroll"><table class="data-table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>
      <p class="dt-find"><span class="ph-chip ph-تحليل">لقى</span><span>${esc(d.finding)}</span></p>
    </div>`;
  }

  // ---------------- how it works ----------------
  function howView() {
    document.title = 'قبلك | كيف يشتغل';
    document.body.classList.add('room');
    const X = window.SAMPLES;
    const tabs = X.all();
    const src = [
      ['pulse', 'جلسات البيانات', 'xDR', 'لحظي', 'xdr'],
      ['tower', 'عدادات الأبراج', 'PM', 'كل ١٥ دقيقة', 'pm'],
      ['plan', 'ملف المشترك والباقة', 'CRM · PCRF', 'عند كل تغيير', 'profile'],
      ['alert', 'إنذارات الشبكة', 'OSS', 'لحظي', 'oss'],
      ['chart', 'تحليلات الشبكة', 'NWDAF', 'يومي، مجمّع', 'agg'],
    ];
    const acts = [
      ['gear', 'نظام التفعيل', 'يعيد تطبيق ملف الباقة، أو يفعّل سعة إضافية'],
      ['alert', 'بلاغ لمركز التشغيل', 'برقم وموقع وسبب، بدل ثلاث إنذارات'],
      ['send', 'رسالة للعميل', 'وش صار، والموعد، والتعويض. قبل ما يسأل'],
      ['gift', 'تعويض', 'جيجا تنضاف للباقة تلقائياً'],
    ];
    app.innerHTML = `<div class="how">
      <header class="top">
        <div class="brand"><span>قبلك</span><span class="dot"></span></div>
        <div class="who"><b>كيف يشتغل قبلك</b>مشغّل افتراضي · بيانات محاكاة</div>
        <div class="grow"></div>
        <a class="back" href="#">${ic('right')}القصة</a>
        <a class="pill go" href="#room">غرفة العمليات ${ic('left')}</a>
      </header>

      <section class="how-intro">
        <h1>ما يحتاج بيانات جديدة.</h1>
        <p>يقرأ اللي عند المشغّل أصلاً، ويتصرف بحدود واضحة.</p>
      </section>

      <section class="arch" aria-label="مخطط النظام">
        <div class="col">
          <h2>بيانات المشغّل</h2>
          <div class="note group src-list">
            ${src.map(([i, n, sys, ev, tab]) => `<button class="row" data-tab="${tab}"><span class="app data">${ic(i)}</span><span><b>${n}</b><small>${ev}</small></span><span class="sys">${sys}</span></button>`).join('')}
          </div>
        </div>
        <div class="link" aria-hidden="true">${ic('left')}</div>
        <div class="col">
          <h2>وكيل قبلك</h2>
          <div class="agent-card">
            <div class="brand"><span>قبلك</span><span class="dot"></span></div>
            <p>يقرأ كل مشترك وكل برج كل دقيقة، ويقارن كل واحد بنفسه وبجيرانه.</p>
            <ol class="loop">
              <li><span class="ph-chip ph-رصد">رصد</span>تجربة أحد نزلت عن طبيعته</li>
              <li><span class="ph-chip ph-تحليل">تحليل</span>يربط المصادر ويلقى السبب، ومين غيره متأثر</li>
              <li><span class="ph-chip ph-قرار">قرار</span>يختار الإجراء ويقيس خطورته</li>
              <li><span class="ph-chip ph-تنفيذ">تنفيذ</span>ينفّذ ويبلّغ العميل</li>
              <li><span class="ph-chip ph-تحقق">تحقق</span>يتأكد إن التجربة رجعت</li>
            </ol>
          </div>
        </div>
        <div class="link" aria-hidden="true">${ic('left')}</div>
        <div class="col">
          <h2>حدود الصلاحية</h2>
          <div class="gate auto"><b><span class="tag auto">ينفّذ بنفسه</span></b><ul><li>إجراء قليل الخطورة ويرجع</li><li>تعويض تحت ١٠ جيجا</li><li>إبلاغ العميل ببلاغ ومعلومة مؤكدة</li></ul><small>مثل: تصليح ملف الباقة، وبلاغ الانقطاع</small></div>
          <div class="gate ask"><b><span class="tag ask">يحتاج موافقة</span></b><ul><li>أي تعديل على الشبكة</li><li>تعويض أكبر من الحد</li><li>أي شي يمس عملاء ما تأثروا</li></ul><small>مثل: سعة إضافية للمركز المالي</small></div>
        </div>
        <div class="link" aria-hidden="true">${ic('left')}</div>
        <div class="col">
          <h2>الإجراءات</h2>
          <div class="note group act-list">
            ${acts.map(([i, n, d]) => `<div class="row"><span class="app amber">${ic(i)}</span><span><b>${n}</b><small>${d}</small></span></div>`).join('')}
          </div>
        </div>
      </section>
      <p class="src how-law">${ic('shield')}<span>بيانات العميل تُستخدم بس لتصليح خدمته هو. والأنماط بين العملاء مجمّعة على مستوى البرج وبدون هوية، تماشياً مع نظام حماية البيانات الشخصية. والإبلاغ المبكر هو اللي تطلبه هيئة الاتصالات: الإصلاح يبدأ من لحظة ما يكتشف المشغّل العطل.</span></p>

      <section class="samples" aria-labelledby="h-samples">
        <div class="samples-head"><h2 id="h-samples">عيّنة من اللي يقرأه</h2><p>نفس شكل السجلات في أنظمة أي مشغّل. القيم محاكاة، والصف المعلّم هو اللي بنى عليه الوكيل قراره.</p></div>
        <div class="panel">
          <div class="tabs" role="tablist">${tabs.map((d, k) => `<button role="tab" data-tab="${d.id}" aria-selected="${k === 0}">${ic(d.icon)}${esc(d.title)}</button>`).join('')}</div>
          <div id="tabbody"></div>
        </div>
      </section>
    </div>`;
    function pick(id, scroll) {
      const d = tabs.find((x) => x.id === id) || tabs[0];
      document.querySelectorAll('.tabs [data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === d.id)));
      $('#tabbody').innerHTML = dataTable(d);
      if (scroll) $('.samples').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
    document.querySelector('.tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) pick(b.dataset.tab); });
    document.querySelector('.src-list').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) pick(b.dataset.tab, true); });
    pick(tabs[0].id);
  }

  // ---------------- the war room ----------------
  const FOCUS_LABELS = ['النرجس', 'المركز المالي', 'العليا', 'البطحاء', 'السلي', 'الملقا', 'الروضة', 'الملز', 'الشفا', 'الدرعية', 'النسيم', 'طويق'];
  function hexPoints(x, y, s) {
    const p = [];
    for (let k = 0; k < 6; k++) { const a = Math.PI / 180 * (60 * k - 30); p.push((x + s * Math.cos(a)).toFixed(3) + ',' + (y + s * Math.sin(a)).toFixed(3)); }
    return p.join(' ');
  }
  function mix(a, b, t) {
    t = Math.max(0, Math.min(1, t));
    const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
    return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }
  function cellColor(id, m) {
    const c = S.CELLS[id];
    if (c.fault === 0) return '#15161b';
    const sc = S.score(S.throughput(id, m));
    if (sc >= 72) return mix('#e3e6ed', '#bcc3d1', S.load(id, m));
    if (sc >= 50) return mix('#ffd9a0', '#ffa63d', (72 - sc) / 22);
    return mix('#f2675c', '#d02b20', (50 - sc) / 50);
  }
  const CASE_ICON = { speed: 'pulse', zone: 'users', outage: 'cut' };

  function warRoom() {
    document.title = 'قبلك | غرفة العمليات';
    document.body.classList.add('room');
    const phoneLink = location.origin + location.pathname + location.search + '#phone';
    app.innerHTML = `<div class="room">
      <header class="top">
        <div class="brand"><span>قبلك</span><span class="dot"></span></div>
        <div class="who"><b>غرفة عمليات سما للاتصالات</b>مشغّل افتراضي · بيانات محاكاة</div>
        <button class="back" id="back">${ic('right')}القصة</button>
        <a class="back" href="#how">${ic('table')}كيف يشتغل</a>
        <div class="grow"></div>
        <div class="watch" style="display:flex;gap:.5rem;flex-wrap:wrap">
          <span class="chip live"><span class="dot"></span>يراقب ${ar(S.N)} مشترك و${ar(S.CELLS.length)} برج</span>
          <span class="chip" id="ignored"></span>
          <span class="chip" id="phones" hidden></span>
        </div>
        <div class="time"><div class="t num" id="clock"></div><div class="d">${esc(S.state.day)} · الرياض</div></div>
      </header>
      <div class="main">
        <section class="panel mapp" aria-labelledby="h-map">
          <div class="ph"><h2 id="h-map">الشبكة الحين</h2><small>كل خلية برج، ولونها من سرعة المشتركين عليه</small></div>
          <div class="map" id="map"></div>
          <div class="sheet" id="sheet" hidden></div>
        </section>
        <section class="panel" aria-labelledby="h-agent">
          <div class="ph"><h2 id="h-agent">الوكيل</h2><small>يرصد، يحلل، ويتصرف بنفسه</small></div>
          <div class="feed" id="feed" aria-live="polite"></div>
        </section>
        <section class="panel side" aria-labelledby="h-phone">
          <div class="ph"><h2 id="h-phone">جوال خالد</h2><small>يصحى لما يوصله الوكيل</small></div>
          <div class="device"><div class="screen" id="mock"></div></div>
          <div class="qr"><div class="code" id="qr"></div><p><b>امسح وصِر خالد</b>رسائل الوكيل توصل جوالك مباشرة، وتقدر ترد.</p></div>
        </section>
      </div>
      <footer class="bottom">
        <div class="results" id="kpis"></div>
        <div class="ctl" role="group" aria-label="أزرار المقدّم">
          <button class="pill" data-k="1"><kbd>١</kbd>سرعة عميل</button>
          <button class="pill" data-k="2"><kbd>٢</kbd>مكان دوام</button>
          <button class="pill" data-k="3"><kbd>٣</kbd>انقطاع حي</button>
          <button class="pill" data-k="p" id="pause"></button>
          <button class="pill go" data-k="r"><kbd>R</kbd>من جديد</button>
        </div>
      </footer>
    </div>`;
    $('#back').addEventListener('click', () => { location.hash = ''; });

    // Map.
    const s = S.HEX;
    const labels = FOCUS_LABELS.map((n) => { const d = S.DISTRICTS.find((x) => x[0] === n); const p = S.KM(d[1], d[2]); return `<text class="lbl" data-d="${n}" x="${p[0].toFixed(2)}" y="${(p[1] + 0.35).toFixed(2)}" text-anchor="middle">${n}</text>`; }).join('');
    $('#map').innerHTML = `<svg viewBox="-1.5 -1.5 ${S.W + 3} ${S.H + 3}" role="img" aria-label="خريطة تجربة الشبكة في الرياض">
      <g id="hexes">${S.CELLS.map((c) => `<polygon class="hex" data-id="${c.id}" points="${hexPoints(c.x, c.y, s * 0.97)}"/>`).join('')}</g>
      ${labels}
      <g class="me" id="me"><circle class="ring" r=".8"/><circle class="pin" r=".38"/><g class="tagme" transform="translate(1.05,-.55)"><rect width="2.5" height="1.3" rx=".65"/><text x="1.25" y=".93" text-anchor="middle">خالد</text></g></g>
    </svg>
    <div class="legend"><span><i style="background:#c9cfdb"></i>سليم</span><span><i style="background:#ffb23f"></i>ضغط</span><span><i style="background:#e0352b"></i>سيئ</span><span><i style="background:#15161b"></i>متوقف</span></div>`;
    const polys = Array.from(document.querySelectorAll('#hexes polygon'));

    // Phone mock and QR.
    const mock = Phone($('#mock'), { solo: false, onReply: (r) => A.reply(r) });
    if (window.qrcode) {
      const q = window.qrcode(0, 'M'); q.addData(phoneLink); q.make();
      const n = q.getModuleCount(); let d = '';
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + 1} ${r + 1}h1v1h-1z`;
      $('#qr').innerHTML = `<a href="${esc(phoneLink)}" target="_blank" rel="noopener" aria-label="افتح جوال خالد"><svg viewBox="0 0 ${n + 2} ${n + 2}" shape-rendering="crispEdges"><rect width="${n + 2}" height="${n + 2}" fill="#fff"/><path d="${d}" fill="#15161b"/></svg></a>`;
    }
    const reached = {};
    const send = B.send.bind(B);
    B.send = (msg) => { const m = send(msg); if (msg.type === 'notify') { mock.push(m); reached[msg.caseId] = (reached[msg.caseId] || 0) + 1; } return m; };

    // Phones that joined.
    const phones = new Map();
    B.on((m) => {
      if (m.type === 'reply') A.reply(m);
      if (m.type === 'hello') phones.set(m.from, Date.now());
    });
    B.start({ fromNow: true });
    setInterval(() => {
      const now = Date.now(); let k = 0;
      phones.forEach((t) => { if (now - t < 40000) k++; });
      const el = $('#phones'); el.hidden = !k; el.textContent = `${ar(k)} جوال متصل`;
    }, 1500);

    // Feed.
    const seenSteps = {};
    const open = {};
    let sheetFor = null;
    function spark() {
      const days = [0.62, 0.6, 0.64, 0.3, 0.28, 0.66, 0.63, 0.98, 1.12, 1.18, 0.34, 0.31, 1.2, 1.25];
      const w = 300, h = 34;
      const pts = days.map((v, i) => `${(i / (days.length - 1) * w).toFixed(1)},${(h - 3 - v / 1.3 * (h - 6)).toFixed(1)}`).join(' ');
      const lim = (h - 3 - 1 / 1.3 * (h - 6)).toFixed(1);
      return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="الزحمة اليومية آخر أسبوعين، تتجاوز الحد أيام الدوام"><line x1="0" x2="${w}" y1="${lim}" y2="${lim}" stroke="#e0352b" stroke-dasharray="3 3" stroke-width="1"/><polyline points="${pts}" fill="none" stroke="#15161b" stroke-width="2"/></svg>`;
    }
    function stepHtml(c, st, i) {
      const isNew = i >= (seenSteps[c.id] || 0);
      let extra = '';
      if (st.spark) extra += spark();
      if (st.table) extra += `<table class="rank"><tr><th>المنطقة</th><th>إنذارات</th><th>مهددين</th><th>ريال/سنة</th></tr>${st.table.map((r, k) => `<tr class="${k === 0 ? 'first' : ''}"><td>${ar(k + 1)}. ${r[0]}</td><td class="num">${ar(r[1])}</td><td class="num">${ar(r[2])}</td><td class="num ${k === 0 ? 'r' : ''}">${ar(r[3])}</td></tr>`).join('')}</table>`;
      const tag = st.tag ? `<span class="tag">${st.tag}</span>` : st.auto ? '<span class="tag auto">ينفّذ بنفسه</span>' : st.approval ? '<span class="tag ask">يحتاج موافقة</span>' : '';
      return `<li class="${isNew && !reduced ? 'new' : ''}"><span class="ph-chip ph-${st.phase}">${st.phase}</span><div class="${st.strong ? 'strong' : ''}">${esc(st.text)}${tag}${extra}</div></li>`;
    }
    function renderFeed() {
      const feed = $('#feed');
      if (!A.cases.length) {
        feed.innerHTML = `<div class="empty"><b>كل شي طبيعي.</b>الوكيل يقرأ تجربة كل مشترك وكل برج كل دقيقة، ويتجاهل التذبذب العادي. اضغط <kbd>١</kbd> أو <kbd>٢</kbd> أو <kbd>٣</kbd>: كل زر يخرّب شي في الشبكة بس، والوكيل لازم يلقاه بنفسه.</div>`;
        return;
      }
      feed.innerHTML = A.cases.map((c) => {
        const done = c.status === 'done';
        const cls = done ? 'done' : c.status === 'await' ? 'wait' : 'live';
        const when = clock(c.start) + (c.end != null ? ` ← ${clock(c.end)}` : '');
        const tone = done ? 'background:var(--green);color:#fff' : c.status === 'await' ? 'background:var(--ink);color:var(--amber)' : 'background:var(--amber);color:var(--ink)';
        const head = `<header class="ch"><h3><span class="app" style="${tone}">${ic(done ? 'check' : c.approval ? 'hand' : CASE_ICON[c.kind] || 'alert')}</span><span>${esc(c.title)}${reached[c.id] ? `<span class="reached">${ic('check')}وصلت خالد قبل ما يتصل</span>` : ''}</span><small class="num">${when}</small></h3><div class="where"><span>${esc(c.place)} · <span class="ref">${c.ref}</span></span><button class="data-btn${sheetFor === c.id ? ' on' : ''}" data-data="${c.id}" aria-pressed="${sheetFor === c.id}">${ic('table')}البيانات</button></div>${!done && c.steps[0] ? `<p class="det"><span class="ph-chip ph-${c.steps[0].phase}">${c.steps[0].phase}</span><span>${esc(c.steps[0].text)}</span></p>` : ''}</header>`;
        if (done && !open[c.id]) {
          seenSteps[c.id] = c.steps.length;
          return `<article class="case done" data-open="${c.id}" title="اضغط لعرض الخطوات">${head}<div class="done-line">${esc(c.summary)}</div></article>`;
        }
        let tail = '';
        if (c.approval) tail = `<div class="approve"><p><b>يحتاج موافقة ${esc(c.approval.who)}.</b> ${esc(c.approval.why)}</p><div class="row"><button class="btn" data-approve="${c.id}">موافقة <kbd style="font:inherit;opacity:.6">A</kbd></button><button class="btn ghost" data-approve="${c.id}" data-later="1">أراجعها بعدين</button></div></div>`;
        if (c.waitingFix) tail = `<div class="approve field"><p>الفريق الميداني يصلّح الكيبل، والوكيل يتابع البلاغ.</p><div class="row"><button class="btn" data-fix="${c.id}">رجعت الخدمة <kbd style="font:inherit;opacity:.6">F</kbd></button></div></div>`;
        if (c.summary) tail = `<div class="done-line">${esc(c.summary)}</div>`;
        const html = `<article class="case ${cls}" ${done ? `data-open="${c.id}"` : ''}>${head}<ul class="steps">${c.steps.map((st, i) => (i === 0 ? '' : stepHtml(c, st, i))).join('')}</ul>${tail}</article>`;
        seenSteps[c.id] = c.steps.length;
        return html;
      }).join('');
      const live = feed.querySelector('.case.live, .case.wait');
      if (live) { const last = live.querySelector('.approve') || live.querySelector('.steps li:last-child'); if (last) last.scrollIntoView({ block: 'end' }); }
    }
    $('#feed').addEventListener('click', (e) => {
      const db = e.target.closest('[data-data]');
      if (db) { e.stopPropagation(); toggleSheet(db.dataset.data); return; }
      const a = e.target.closest('[data-approve]');
      if (a) { if (!a.dataset.later) A.approve(a.dataset.approve); return; }
      const f = e.target.closest('[data-fix]');
      if (f) { A.restore(f.dataset.fix); return; }
      const o = e.target.closest('[data-open]');
      if (o) { open[o.dataset.open] = !open[o.dataset.open]; renderFeed(); }
    });
    A.onChange(() => { renderFeed(); renderKpis(); renderControls(); });

    // Data sheet: what the agent read for one case, as the network looked when the case began.
    function toggleSheet(id) {
      sheetFor = sheetFor === id ? null : id;
      const sh = $('#sheet');
      const c = A.cases.find((x) => x.id === sheetFor);
      if (!c) { sheetFor = null; sh.hidden = true; renderFeed(); return; }
      const tables = window.SAMPLES.byCase(c.kind, c.kind === 'speed' ? c.start : undefined);
      sh.innerHTML = `<div class="sheet-head"><div><h2>اللي قرأه الوكيل</h2><small>${esc(c.title)} · <span class="ref">${c.ref}</span> · قيم محاكاة</small></div>
        <a class="back dark" href="#how">كيف يشتغل</a><button class="x" data-close aria-label="سكّر البيانات">${ic('close')}</button></div>
        <div class="sheet-body">${tables.map(dataTable).join('')}</div>`;
      // On a phone the sheet covers the screen; a panel with backdrop-filter would trap a fixed child, so it moves to <body>.
      const host = matchMedia('(max-width: 820px)').matches ? document.body : $('.mapp');
      if (sh.parentNode !== host) host.appendChild(sh);
      sh.hidden = false;
      sh.scrollTop = 0;
      renderFeed();
    }
    $('#sheet').addEventListener('click', (e) => { if (e.target.closest('[data-close]')) toggleSheet(sheetFor); });

    function renderKpis() {
      const k = A.kpi;
      const avg = k.minutes.length ? Math.round(k.minutes.reduce((a, b) => a + b, 0) / k.minutes.length) : 0;
      if (!k.minutes.length) { $('#kpis').innerHTML = `<span class="lead">النتيجة</span><span class="wait-r">تبان هنا أول ما تنحل أول حالة.</span><span class="note-a">تقديرات بافتراضات معلنة، والشبكة والمشتركين محاكاة.</span>`; return; }
      const parts = [
        [k.calls, 'مكالمة شكوى ما صارت', 1], [k.kept, 'عميل باقي', 1], [k.revenue, 'ريال محمي سنوياً', 0],
        [avg, 'دقيقة من الرصد للحل', 0],
      ].filter((x) => x[0] > 0).map(([v, l, a]) => `<span class="r${a ? ' amber' : ''}"><b class="num">${ar(v)}</b>${l}</span>`).join(' ');
      $('#kpis').innerHTML = `<span class="lead">النتيجة</span> ${parts} `
        + `<span class="note-a">تقديرات بافتراضات معلنة: ${ar(A.CALL_RATE * 100)}٪ من المتأثرين يتصلون عادة، و${ar(A.SAVE_RATE * 100)}٪ من المهددين بالترك يبقون بعد الحل، ومتوسط إيراد المشترك ${ar(S.avgArpu())} ريال شهرياً. الشبكة والمشتركين محاكاة.</span>`;
    }
    function renderControls() {
      document.querySelectorAll('.ctl [data-k]').forEach((b) => {
        const k = b.dataset.k;
        if (k === '1') b.disabled = A.busy.speed;
        if (k === '2') b.disabled = A.busy.zone;
        if (k === '3') b.disabled = A.busy.outage;
      });
      $('#pause').innerHTML = S.state.paused ? `${ic('play')}شغّل الوقت` : `${ic('pause')}أوقف الوقت`;
    }
    function act(k) {
      if (k === '1' || k === '2' || k === '3') A.trigger(+k);
      if (k === 'p') { S.state.paused = !S.state.paused; renderControls(); }
      if (k === 'r') { S.reset(); A.reset(); mock.clear(); Object.keys(reached).forEach((x) => delete reached[x]); B.send({ type: 'reset' }); if (sheetFor) toggleSheet(sheetFor); }
      if (k === 'a') { const c = A.cases.find((x) => x.approval); if (c) A.approve(c.id); }
      if (k === 'f') { const c = A.cases.find((x) => x.waitingFix); if (c) A.restore(c.id); }
      if (k === 'd') { const c = A.cases.find((x) => x.status !== 'done') || A.cases[0]; if (sheetFor) toggleSheet(sheetFor); else if (c) toggleSheet(c.id); }
      draw();
    }
    document.querySelector('.ctl').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b && !b.disabled) act(b.dataset.k); });
    document.addEventListener('keydown', (e) => {
      if (e.target.closest && e.target.closest('input,textarea')) return;
      const map = { '1': '1', '2': '2', '3': '3', '١': '1', '٢': '2', '٣': '3', ' ': 'p', r: 'r', R: 'r', a: 'a', A: 'a', f: 'f', F: 'f', d: 'd', D: 'd', 'ي': 'd' };
      if (e.key === 'Escape' && sheetFor) { toggleSheet(sheetFor); return; }
      if (map[e.key]) { e.preventDefault(); act(map[e.key]); }
    });

    // Tick: one simulated minute every 200 ms (an hour in 12 seconds).
    function focusCells() {
      const set = new Set();
      A.cases.filter((c) => c.status !== 'done').forEach((c) => {
        if (c.kind === 'speed') set.add(S.servingCell(S.KHALED, S.state.minute));
        if (c.kind === 'zone') A.zoneCells().forEach((x) => set.add(x));
        if (c.kind === 'outage') A.outageCells().forEach((x) => set.add(x));
      });
      return set;
    }
    function draw() {
      const m = S.state.minute;
      const focus = focusCells();
      polys.forEach((p, i) => { p.setAttribute('fill', cellColor(i, m)); p.classList.toggle('focus', focus.has(i)); });
      const kc = S.CELLS[S.servingCell(S.KHALED, m)];
      $('#me').setAttribute('transform', `translate(${kc.x.toFixed(2)},${kc.y.toFixed(2)})`);
      $('#me').classList.toggle('slow', S.state.khaledProfile < 1 || kc.fault < 1 || S.CELLS[S.home[S.KHALED]].fault < 1);
      const hot = new Set(Array.from(focus).map((x) => S.CELLS[x].district));
      document.querySelectorAll('.lbl').forEach((l) => {
        const on = hot.has(l.dataset.d);
        l.classList.toggle('hot', on);
        if (!l.dataset.y) { l.dataset.x = l.getAttribute('x'); l.dataset.y = l.getAttribute('y'); }
        // A hot label rides above its affected cluster so it never sits on the red cells.
        const cells = on ? Array.from(focus).map((x) => S.CELLS[x]).filter((c) => c.district === l.dataset.d) : [];
        if (cells.length) {
          const top = Math.min(...Array.from(focus).map((x) => S.CELLS[x]).filter((c) => Math.abs(c.x - cells[0].x) < S.HEX * 5).map((c) => c.y));
          const cx = cells.reduce((a, c) => a + c.x, 0) / cells.length;
          l.setAttribute('x', cx.toFixed(2)); l.setAttribute('y', (top - S.HEX * 1.15).toFixed(2));
        } else { l.setAttribute('x', l.dataset.x); l.setAttribute('y', l.dataset.y); }
      });
      $('#clock').textContent = clock(m);
      $('#ignored').textContent = `تجاهل ${ar(A.ignored)} تذبذب عادي`;
    }
    // While the agent works a case, time slows to a tenth so its minutes stay realistic on screen.
    let sub = 0;
    setInterval(() => {
      const slow = A.active();
      if (!S.state.paused && (!slow || ++sub % 10 === 0)) S.state.minute = (S.state.minute + 1) % 1440;
      if (!slow || sub % 10 === 0) A.tick(S.state.minute);
      draw();
    }, 200);
    renderFeed(); renderKpis(); renderControls(); draw();
  }

  if (location.hash === '#phone') phoneView();
  else if (location.hash === '#how') howView();
  else if (location.hash === '#room') warRoom();
  else story();
  window.addEventListener('hashchange', () => location.reload());
})();
