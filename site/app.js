// قبلك v6: the screens. "#" is the war room (map, agent feed, Khaled's phone, results, presenter
// controls). "#phone" is a real phone: it receives the agent's messages live and can reply.
(function () {
  'use strict';
  const S = window.SIM, A = window.AGENT, B = window.BUS;
  const ar = A.ar, clock = A.clock;
  const $ = (sel, el = document) => el.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const app = $('#app');

  // ---------------- phone (shared by the mock and the real phone) ----------------
  function Phone(root, { solo, onReply }) {
    const notes = [];
    root.innerHTML = `<div class="phone">
      <div class="bar"><span class="num" data-t></span><span>5G ▮▮▮▮</span></div>
      <div class="who"><div class="t num" data-big></div><div class="n">${solo ? 'جوالك الحين جوال خالد' : 'جوال خالد'} · ${esc(A.OP)}</div></div>
      <div class="list"><p class="hint">ما فيه شي للحين.<br>أول ما يلقى الوكيل مشكلة تخصك، توصلك هنا.</p></div>
    </div>`;
    const list = $('.list', root);
    function time() {
      const d = new Date();
      const t = solo ? d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : String(Math.floor(S.state.minute / 60)).padStart(2, '0') + ':' + String(S.state.minute % 60).padStart(2, '0');
      $('[data-t]', root).textContent = t;
      $('[data-big]', root).textContent = solo ? t : clock(S.state.minute).replace(/ [صم]$/, '');
    }
    time();
    setInterval(time, solo ? 5000 : 400);
    function draw() {
      if (!notes.length) { list.innerHTML = '<p class="hint">ما فيه شي للحين.<br>أول ما يلقى الوكيل مشكلة تخصك، توصلك هنا.</p>'; return; }
      list.innerHTML = notes.map((n, i) => `<div class="note-card" data-i="${i}">
        <div class="h"><b>${esc(n.title)}</b><span>الحين</span></div>
        <div class="b">${esc(n.body)}</div>
        ${n.replied ? `<div class="sent">انرسل ردك: ${esc(n.replied)}</div>` : n.actions && n.actions.length ? `<div class="acts">${n.actions.map((a) => `<button data-a="${esc(a)}">${esc(a)}</button>`).join('')}</div>` : ''}
      </div>`).join('');
    }
    list.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-a]');
      if (!b) return;
      const n = notes[+b.closest('.note-card').dataset.i];
      if (!n || n.replied) return;
      n.replied = b.dataset.a;
      draw();
      onReply && onReply({ caseId: n.caseId, choice: n.replied });
    });
    return {
      push(msg) { notes.unshift({ title: msg.title, body: msg.body, actions: msg.actions, caseId: msg.caseId }); draw(); if (solo && navigator.vibrate) navigator.vibrate([60, 40, 60]); },
      clear() { notes.length = 0; draw(); },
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
    if (c.fault === 0) return '#111111';
    const sc = S.score(S.throughput(id, m));
    if (sc >= 72) return mix('#eef2fd', '#c3d2f7', S.load(id, m));
    if (sc >= 50) return mix('#f7dedb', '#f0a59d', (72 - sc) / 22);
    return mix('#e8655b', '#d02b20', (50 - sc) / 50);
  }

  function warRoom() {
    const phoneLink = location.origin + location.pathname + '#phone' + (B.room !== 'demo' ? '' : '');
    app.innerHTML = `<div class="room">
      <header class="top">
        <div class="brand"><b>قبلك<i></i></b><span>نعرف بالمشكلة قبلك</span></div>
        <div class="watch">
          <span class="pill ok live"><span class="dot"></span>الوكيل يراقب ${ar(S.N)} مشترك و${ar(S.CELLS.length)} برج</span>
          <span class="pill" id="ignored"></span>
          <span class="pill" id="phones" hidden></span>
        </div>
        <div class="grow"></div>
        <div class="clock"><div class="t num" id="clock"></div><div class="d">${S.state.day} · الرياض · بيانات محاكاة</div></div>
      </header>
      <div class="main">
        <section class="panel">
          <div class="ph"><h2>تجربة الشبكة الحين</h2><small>كل خلية برج، ولونها من سرعة المشتركين عليه</small></div>
          <div class="map" id="map"></div>
        </section>
        <section class="panel">
          <div class="ph"><h2>الوكيل</h2><small id="feedSub">يرصد ويحلل ويتصرف</small></div>
          <div class="feed" id="feed"></div>
        </section>
        <section class="panel side">
          <div class="ph" style="align-self:stretch"><h2>جوال العميل</h2></div>
          <div class="mock" id="mock"></div>
          <div class="qr"><div class="code" id="qr"></div><p><b>امسح وصِر خالد</b>توصلك رسائل الوكيل على جوالك مباشرة.</p></div>
        </section>
      </div>
      <footer class="bottom">
        <div>
          <div class="kpis" id="kpis"></div>
          <div class="note">تقديرات بافتراضات معلنة: ${ar(A.CALL_RATE * 100)}٪ من المتأثرين يتصلون عادة، و${ar(A.SAVE_RATE * 100)}٪ من المهددين بالترك يبقون بعد الحل، ومتوسط إيراد المشترك ${ar(S.avgArpu())} ريال شهرياً. الشبكة والمشتركين محاكاة.</div>
        </div>
        <div class="ctl">
          <button class="btn light" data-k="1">١ سرعة عميل</button>
          <button class="btn light" data-k="2">٢ مكان دوام</button>
          <button class="btn light" data-k="3">٣ انقطاع حي</button>
          <button class="btn light" data-k="p" id="pause">إيقاف الوقت</button>
          <button class="btn" data-k="r">من جديد</button>
        </div>
      </footer>
    </div>`;

    // Map.
    const s = S.HEX;
    const labels = FOCUS_LABELS.map((n) => { const d = S.DISTRICTS.find((x) => x[0] === n); const p = S.KM(d[1], d[2]); return `<text class="lbl" data-d="${n}" x="${p[0].toFixed(2)}" y="${(p[1] + 0.35).toFixed(2)}" text-anchor="middle">${n}</text>`; }).join('');
    $('#map').innerHTML = `<svg viewBox="-1.5 -1.5 ${S.W + 3} ${S.H + 3}" role="img" aria-label="خريطة تجربة الشبكة في الرياض">
      <g id="hexes">${S.CELLS.map((c) => `<polygon class="hex" data-id="${c.id}" points="${hexPoints(c.x, c.y, s * 0.97)}"/>`).join('')}</g>
      <g class="me" id="me"><circle r=".42"/><text x="0" y="-.75" text-anchor="middle">خالد</text></g>
      ${labels}
    </svg>
    <div class="legend"><span><i style="background:#c3d2f7"></i>سليم</span><span><i style="background:#f0a59d"></i>ضغط</span><span><i style="background:#d02b20"></i>سيئ</span><span><i style="background:#111"></i>متوقف</span></div>`;
    const polys = Array.from(document.querySelectorAll('#hexes polygon'));

    // Phone mock and QR.
    const mock = Phone($('#mock'), { solo: false, onReply: (r) => A.reply(r) });
    if (window.qrcode) {
      const q = window.qrcode(0, 'M'); q.addData(phoneLink); q.make();
      const n = q.getModuleCount(); let d = '';
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + 1} ${r + 1}h1v1h-1z`;
      $('#qr').innerHTML = `<a href="${esc(phoneLink)}" target="_blank" rel="noopener"><svg viewBox="0 0 ${n + 2} ${n + 2}" shape-rendering="crispEdges"><rect width="${n + 2}" height="${n + 2}" fill="#fff"/><path d="${d}" fill="#111"/></svg></a>`;
    }
    const send = B.send.bind(B);
    B.send = (msg) => { const m = send(msg); if (msg.type === 'notify') mock.push(m); return m; };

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
      const el = $('#phones'); el.hidden = !k; el.textContent = `📱 ${ar(k)} جوال متصل`;
    }, 1500);

    // Feed.
    const seenSteps = {};
    function spark() {
      const days = [0.62, 0.6, 0.64, 0.3, 0.28, 0.66, 0.63, 0.98, 1.12, 1.18, 0.34, 0.31, 1.2, 1.25];
      const w = 300, h = 34;
      const pts = days.map((v, i) => `${(i / (days.length - 1) * w).toFixed(1)},${(h - 3 - v / 1.3 * (h - 6)).toFixed(1)}`).join(' ');
      const lim = (h - 3 - 1 / 1.3 * (h - 6)).toFixed(1);
      return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-label="الزحمة اليومية آخر أسبوعين"><line x1="0" x2="${w}" y1="${lim}" y2="${lim}" stroke="#d02b20" stroke-dasharray="3 3" stroke-width="1"/><polyline points="${pts}" fill="none" stroke="#111" stroke-width="2"/></svg>`;
    }
    function stepHtml(c, st, i) {
      const isNew = i >= (seenSteps[c.id] || 0);
      let extra = '';
      if (st.spark) extra += spark();
      if (st.table) extra += `<table class="rank"><tr><th>المنطقة</th><th>إنذارات</th><th>مهددين</th><th>ريال/سنة</th></tr>${st.table.map((r, k) => `<tr class="${k === 0 ? 'first' : ''}"><td>${k === 0 ? '١. ' : ar(k + 1) + '. '}${r[0]}</td><td class="num">${ar(r[1])}</td><td class="num">${ar(r[2])}</td><td class="num ${k === 0 ? 'r' : ''}">${ar(r[3])}</td></tr>`).join('')}</table>`;
      const tag = st.tag ? `<span class="tag">${st.tag}</span>` : st.auto ? '<span class="tag auto">ينفّذ تلقائياً</span>' : st.approval ? '<span class="tag" style="background:var(--red-wash);color:var(--red)">يحتاج موافقة</span>' : '';
      return `<li class="${isNew ? 'new' : ''}"><span class="ph-chip ph-${st.phase}">${st.phase}</span><div class="${st.strong ? 'strong' : ''}">${esc(st.text)}${tag}${extra}</div></li>`;
    }
    function renderFeed() {
      const feed = $('#feed');
      if (!A.cases.length) {
        feed.innerHTML = `<div class="empty">كل شي طبيعي. الوكيل يقرأ تجربة كل مشترك وكل برج كل دقيقة، ويتجاهل التذبذب الطبيعي.<br>جرّب الأزرار تحت: كل زر يخرّب شي في الشبكة، والوكيل لازم يلقاه بنفسه.</div>`;
        return;
      }
      feed.innerHTML = A.cases.map((c) => {
        const cls = c.status === 'done' ? '' : c.status === 'await' ? 'wait' : 'live';
        const when = clock(c.start) + (c.end != null ? ` ← ${clock(c.end)}` : '');
        let tail = '';
        if (c.approval) tail = `<div class="approve"><p><b>يحتاج موافقة ${esc(c.approval.who)}.</b> ${esc(c.approval.why)}</p><div class="row"><button class="btn" data-approve="${c.id}">موافقة</button><button class="btn light" data-approve="${c.id}" data-later="1">أراجعها بعدين</button></div></div>`;
        if (c.waitingFix) tail = `<div class="approve" style="background:var(--gypsum)"><p>الفريق الميداني يصلّح الكيبل. الوكيل يتابع البلاغ.</p><div class="row"><button class="btn light" data-fix="${c.id}">رجعت الخدمة</button></div></div>`;
        if (c.summary) tail = `<div class="done">${esc(c.summary)}</div>`;
        const html = `<article class="case ${cls}"><h3>${esc(c.title)}<small class="num">${when}</small></h3><div class="where">${esc(c.place)} · ${c.ref}</div><ul class="steps">${c.steps.map((st, i) => stepHtml(c, st, i)).join('')}</ul>${tail}</article>`;
        seenSteps[c.id] = c.steps.length;
        return html;
      }).join('');
      const live = feed.querySelector('.case.live, .case.wait');
      if (live) { const last = live.querySelector('.approve, .steps li:last-child'); if (last) last.scrollIntoView({ block: 'nearest' }); }
    }
    $('#feed').addEventListener('click', (e) => {
      const a = e.target.closest('[data-approve]');
      if (a && !a.dataset.later) A.approve(a.dataset.approve);
      const f = e.target.closest('[data-fix]');
      if (f) A.restore(f.dataset.fix);
    });
    A.onChange(() => { renderFeed(); renderKpis(); renderControls(); });

    function renderKpis() {
      const k = A.kpi;
      const avg = k.minutes.length ? Math.round(k.minutes.reduce((a, b) => a + b, 0) / k.minutes.length) : 0;
      $('#kpis').innerHTML = [
        ['blue', ar(k.calls), 'مكالمة شكوى ما صارت'],
        ['blue', ar(k.kept), 'عميل باقي'],
        ['', ar(k.revenue), 'ريال محمي سنوياً'],
        ['', avg ? ar(avg) + ' د' : '—', 'من الرصد للحل'],
        ['', `${ar(k.auto)} · ${ar(k.approved)}`, 'تلقائي · بموافقة'],
      ].map(([c, v, l]) => `<div class="kpi ${c}"><div class="v num">${v}</div><div class="k">${l}</div></div>`).join('');
    }
    function renderControls() {
      document.querySelectorAll('.ctl [data-k]').forEach((b) => {
        const k = b.dataset.k;
        if (k === '1') b.disabled = A.busy.speed;
        if (k === '2') b.disabled = A.busy.zone;
        if (k === '3') b.disabled = A.busy.outage;
      });
      $('#pause').textContent = S.state.paused ? 'تشغيل الوقت' : 'إيقاف الوقت';
    }
    function act(k) {
      if (k === '1' || k === '2' || k === '3') A.trigger(+k);
      if (k === 'p') { S.state.paused = !S.state.paused; renderControls(); }
      if (k === 'r') { S.reset(); A.reset(); mock.clear(); B.send({ type: 'reset' }); }
      if (k === 'a') { const c = A.cases.find((x) => x.approval); if (c) A.approve(c.id); }
      if (k === 'f') { const c = A.cases.find((x) => x.waitingFix); if (c) A.restore(c.id); }
      draw();
    }
    document.querySelector('.ctl').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b && !b.disabled) act(b.dataset.k); });
    document.addEventListener('keydown', (e) => {
      if (e.target.closest('input,textarea')) return;
      const map = { '1': '1', '2': '2', '3': '3', '١': '1', '٢': '2', '٣': '3', ' ': 'p', r: 'r', R: 'r', a: 'a', f: 'f' };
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
      $('#clock').textContent = clock(m);
      $('#ignored').textContent = `تجاهل ${ar(A.ignored)} تذبذب طبيعي`;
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

  if (location.hash === '#phone') phoneView(); else warRoom();
  window.addEventListener('hashchange', () => location.reload());
})();
