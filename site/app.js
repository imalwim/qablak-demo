// قبلك v6: the screens. The world is the operator's network at night: graphite, quiet grey towers, amber for the agent
// and red for faults. "/" is the story told on a pinned live map of Riyadh while you scroll,
// "#room" is the operator's war room (map, agent, Khaled's phone, results, presenter keys), "#how" is the back of the
// form (architecture and raw data), "#phone" is a real phone that receives the agent's messages live and can reply.
(function () {
  'use strict';
  const S = window.SIM, A = window.AGENT, B = window.BUS;
  const ar = A.ar, clock = A.clock;
  const $ = (sel, el = document) => el.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const app = $('#app');
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Towers are not built on a lattice: nudge each one a little (same nudge every load) so the map reads as a real network.
  S.CELLS.forEach((c) => { const h = (k) => { let n = Math.imul(c.id + 1, 2654435761) ^ k; n ^= n >>> 15; return ((Math.imul(n, 2246822519) >>> 0) / 4294967296) - 0.5; }; c.x += h(17) * 0.95; c.y += h(91) * 0.95; });

  // ---------------- icons (authored, one stroke) ----------------
  const ICONS = {
    signal: '<path d="M6.5 15.5a7.5 7.5 0 0 1 11 0"/><path d="M9.2 18.2a3.7 3.7 0 0 1 5.6 0"/><path d="M3.8 12.8a11.4 11.4 0 0 1 16.4 0"/>',
    bubble: '<path d="M4.5 5.5h15v10.5H10l-5.5 4z"/>',
    cal: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10.5h16M9 3.5v4M15 3.5v4"/>',
    pulse: '<path d="M3 12.5h4l2.2-5.5 4.2 11 2.3-5.5H21"/>',
    tower: '<circle cx="12" cy="9.5" r="1.6"/><path d="M12 11.5V21M8.5 21h7M8.6 6.1a4.8 4.8 0 0 0 0 6.8M15.4 6.1a4.8 4.8 0 0 1 0 6.8M5.8 3.4a8.6 8.6 0 0 0 0 12.2M18.2 3.4a8.6 8.6 0 0 1 0 12.2"/>',
    plan: '<path d="M7 3.5h7l4 4v13H7z"/><path d="M10 12.5h5M10 16h5"/>',
    chart: '<path d="M4 20.5h16M7 17v-5M12 17V6.5M17 17v-8"/>',
    torch: '<path d="M8 3.5h8v3.2l-2 3V20.5h-4V9.7l-2-3z"/><path d="M8 6.7h8M12 13v2"/>',
    cam: '<path d="M4 8.5h3.2L9 6h6l1.8 2.5H20v11H4z"/><circle cx="12" cy="13.5" r="3.3"/>',
    lock: '<rect x="6" y="11" width="12" height="9" rx="2.2"/><path d="M8.6 11V8.2a3.4 3.4 0 0 1 6.8 0V11"/>',
    up: '<path d="M6.5 14.5 12 9l5.5 5.5"/>',
    down: '<path d="M6.5 9.5 12 15l5.5-5.5"/>',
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
  // iOS status bar, right side: signal bars, 5G, battery (drawn in iOS points).
  const SIGNAL = (weak) => `<svg viewBox="0 0 18 12" aria-hidden="true">${[[0, 8, 4], [4.8, 5.5, 6.5], [9.6, 3, 9], [14.4, .5, 11.5]].map(([x, y, h], i) => `<rect x="${x}" y="${y}" width="3.2" height="${h}" rx="1" fill="currentColor"${weak && i ? ' opacity=".3"' : ''}/>`).join('')}</svg>`;
  const BATTERY = '<svg class="bt" viewBox="0 0 28 13" aria-hidden="true"><rect x=".5" y=".5" width="24" height="12" rx="3.8" fill="none" stroke="currentColor" stroke-opacity=".38"/><rect x="2" y="2" width="17" height="9" rx="2.2" fill="currentColor"/><path d="M26 4.4v4.2c.8-.3 1.4-1.1 1.4-2.1s-.6-1.8-1.4-2.1z" fill="currentColor" fill-opacity=".4"/></svg>';
  const statusRight = (weak) => `<span class="r">${SIGNAL(weak)}<span class="g">5G</span>${BATTERY}</span>`;
  // flashlight on the left, camera on the right, as on every iPhone
  const QUICK = '<div class="quick" aria-hidden="true"><span><svg class="f" viewBox="0 0 24 24"><path fill-rule="evenodd" d="M7.6 2.6h8.8c.6 0 1.1.5 1.1 1.1v2.2l-2.6 3.7v10.6c0 .9-.7 1.6-1.6 1.6h-2.6c-.9 0-1.6-.7-1.6-1.6V9.6L6.5 5.9V3.7c0-.6.5-1.1 1.1-1.1zM11.2 12.3v3.4h1.6v-3.4z"/></svg></span><span><svg class="f" viewBox="0 0 24 24"><path fill-rule="evenodd" d="M8.7 5.2h6.6l1.5 2.1H19c1.1 0 2 .9 2 2v8.9c0 1.1-.9 2-2 2H5c-1.1 0-2-.9-2-2V9.3c0-1.1.9-2 2-2h2.2zM12 9.6a4.1 4.1 0 1 0 0 8.2 4.1 4.1 0 0 0 0-8.2z"/><circle cx="12" cy="13.7" r="2.6"/></svg></span></div>';
  const OPICON = '<span class="app msg"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M12 4.4c-4.5 0-8.2 3-8.2 6.8 0 2.2 1.2 4.1 3.1 5.4-.2 1.1-.8 2.1-1.8 2.9 1.7.1 3.3-.5 4.5-1.6.8.2 1.6.3 2.4.3 4.5 0 8.2-3 8.2-6.9S16.5 4.4 12 4.4z"/></svg></span>';

  function note({ icon, app: appName, time, title, body, cls, actions }) {
    return `<div class="note ${cls || ''}">${icon}<div class="meta"><b>${esc(appName)}</b><span>${esc(time || 'الآن')}</span></div>
      <div class="txt">${title ? `<b>${esc(title)}</b>` : ''}${esc(body)}</div>${actions || ''}</div>`;
  }
  const hm = (m) => { const h = Math.floor(m / 60) % 12 || 12; return ar(h) + ':' + ar(m % 60).padStart(2, '٠'); };

  // The logo, as it always was: the name and the amber dot.
  const MARK = `<a class="brand" href="#" aria-label="قبلك، القصة"><span>قبلك</span><span class="dot"></span></a>`;
  document.documentElement.classList.add('js');

  // ---------------- phone lock screen (mock in the war room, and the real phone) ----------------
  function Phone(root, { solo, onReply }) {
    const notes = [];
    root.innerHTML = `<div class="phone">
      <span class="island"></span>
      <div class="bar"><span class="t" data-t></span>${statusRight(false)}</div>
      <div class="who"><div class="d">${solo ? 'جوالك الحين جوال خالد' : esc(S.state.day)}</div><div class="t num" data-big></div></div>
      <div class="list" aria-live="polite"></div>
      ${QUICK}
      <div class="home-ind"></div>
      <div class="sleep"></div>
    </div>`;
    const ph = $('.phone', root), list = $('.list', root);
    let sleepT = 0;
    function time() {
      const d = new Date();
      const m = solo ? d.getHours() * 60 + d.getMinutes() : S.state.minute;
      $('[data-t]', root).textContent = (Math.floor(m / 60) % 12 || 12) + ':' + String(m % 60).padStart(2, '0');   // iOS: 8:09, no leading zero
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
        notes.unshift({ title: msg.title, body: msg.body, actions: msg.actions, caseId: msg.caseId, when: 'الآن' });
        notes.forEach((n, i) => { if (i) n.when = 'قبل قليل'; });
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

  // ---------------- the story: the network is the stage ----------------
  // One map of Riyadh stays pinned while the story scrolls past it. Each step sets the stage's state;
  // scroll progress inside a step drives the numbers, the wires and the dots.
  const STEPS = ['الشكوى', 'البيانات', 'الحل', 'الرسالة', 'الحالات'];
  const T0 = 8 * 60 + 2;

  // ---------------- the ground: fibre routes behind every page ----------------
  // Faint lines laid on hex angles (the map's own geometry), with traffic running along them: grey packets,
  // and now and then one amber one, the agent's. Quiet enough that the map stays the brightest thing.
  function ambient() {
    const cv = document.createElement('canvas');
    cv.className = 'ground';
    cv.setAttribute('aria-hidden', 'true');
    document.body.prepend(cv);
    const ctx = cv.getContext('2d');
    let routes = [], packets = [], base = null, w = 0, h = 0, dpr = 1, last = 0, nextAmber = 1200;
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    function build() {
      dpr = Math.min(2, devicePixelRatio || 1);
      w = innerWidth; h = innerHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      seed = 7; routes = [];
      const n = Math.max(7, Math.round(h / 90));
      const ANG = [0, Math.PI / 3, -Math.PI / 3];
      for (let i = 0; i < n; i++) {
        const fromRight = rnd() < 0.5;
        let x = fromRight ? w + 20 : -20, y = (i + 0.3 + rnd() * 0.4) * (h / n);
        const pts = [[x, y]];
        while (fromRight ? x > -20 : x < w + 20) {
          const a = pts.length % 2 ? ANG[Math.floor(rnd() * 3)] : 0;
          const len = 70 + rnd() * 170;
          x += (fromRight ? -1 : 1) * Math.cos(a) * len; y += Math.sin(a) * len;
          y = Math.max(10, Math.min(h - 10, y));
          pts.push([x, y]);
        }
        const seg = []; let L = 0;
        for (let k = 1; k < pts.length; k++) { const d = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); seg.push(d); L += d; }
        routes.push({ pts, seg, L });
      }
      base = document.createElement('canvas'); base.width = cv.width; base.height = cv.height;
      const b = base.getContext('2d'); b.scale(dpr, dpr);
      b.lineWidth = 1; b.strokeStyle = 'rgba(70, 56, 36, .09)'; b.fillStyle = 'rgba(70, 56, 36, .16)';
      routes.forEach((r) => {
        b.beginPath(); r.pts.forEach(([x, y], k) => (k ? b.lineTo(x, y) : b.moveTo(x, y))); b.stroke();
        r.pts.slice(1, -1).forEach(([x, y]) => { b.beginPath(); b.arc(x, y, 1.6, 0, Math.PI * 2); b.fill(); });
      });
      packets = routes.map((r, i) => ({ r, t: rnd() * r.L, v: 40 + rnd() * 50, amber: false, len: 46 }));
    }
    function at(r, t) {
      for (let k = 0; k < r.seg.length; k++) {
        if (t <= r.seg[k]) { const f = t / r.seg[k], a = r.pts[k], b = r.pts[k + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
        t -= r.seg[k];
      }
      return r.pts[r.pts.length - 1];
    }
    function frame(now) {
      const dt = Math.min(64, now - (last || now)); last = now;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.drawImage(base, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      nextAmber -= dt;
      if (nextAmber <= 0 && !packets.some((p) => p.amber)) {
        const p = packets[Math.floor(Math.random() * packets.length)];
        p.amber = true; p.t = 0; p.v = 150; p.len = 90; nextAmber = 4200 + Math.random() * 2600;
      }
      ctx.lineCap = 'round';
      packets.forEach((p) => {
        p.t += (p.v * dt) / 1000;
        if (p.t > p.r.L + p.len) { p.t = -Math.random() * 300; if (p.amber) { p.amber = false; p.v = 40 + Math.random() * 50; p.len = 46; } }
        const head = Math.max(0, Math.min(p.r.L, p.t)), tail = Math.max(0, Math.min(p.r.L, p.t - p.len));
        if (head <= tail) return;
        const [x1, y1] = at(p.r, tail), [x2, y2] = at(p.r, head);
        const g = ctx.createLinearGradient(x1, y1, x2, y2);
        g.addColorStop(0, p.amber ? 'rgba(232, 150, 28, 0)' : 'rgba(70, 56, 36, 0)');
        g.addColorStop(1, p.amber ? 'rgba(232, 150, 28, .9)' : 'rgba(70, 56, 36, .35)');
        ctx.strokeStyle = g; ctx.lineWidth = p.amber ? 1.6 : 1.2;
        ctx.beginPath(); ctx.moveTo(x1, y1);
        // follow the route through its corners so a packet bends with the line
        let t = tail;
        for (let k = 0, acc = 0; k < p.r.seg.length; acc += p.r.seg[k], k++) { const c = acc + p.r.seg[k]; if (c > t && c < head) { const q = p.r.pts[k + 1]; ctx.lineTo(q[0], q[1]); } }
        ctx.lineTo(x2, y2); ctx.stroke();
      });
      if (!reduced) requestAnimationFrame(frame);
    }
    build();
    addEventListener('resize', () => { build(); if (reduced) frame(0); });
    if (reduced) frame(0); else requestAnimationFrame(frame);
  }

  function story() {
    document.title = 'قبلك | نعرف بالمشكلة قبلك';
    const s = S.HEX, W = S.W, H = S.H;
    const kc = S.CELLS[S.servingCell(S.KHALED, T0)];
    const zone = new Set(A.zoneCells()), out = new Set(A.outageCells());
    // 173 other subscribers who renewed in the same hour: real subscribers of the simulation, placed where they are at 8:02.
    const hash = (n) => { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3); n = n ^ (n >>> 4); n = Math.imul(n, 0x27d4eb2d); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; };
    const others = [];
    for (let i = 1; others.length < 173 && i < S.N; i += 1) {
      if (i === S.KHALED || hash(i) > 0.0036) continue;
      const c = S.CELLS[S.servingCell(i, T0)];
      others.push([c.x + (hash(i * 7) - 0.5) * s * 1.1, c.y + (hash(i * 13) - 0.5) * s * 1.1]);
    }
    const nodes = [['xDR', 1, 1], ['PM', W - 6.5, 1], ['CRM · PCRF', 1, H - 1.6, 1], ['NWDAF', W - 6.5, H - 1.6]];
    const wire = (x, y) => { const mx = (x + kc.x) / 2; return `M${x.toFixed(2)} ${y.toFixed(2)} C ${mx.toFixed(2)} ${y.toFixed(2)}, ${mx.toFixed(2)} ${kc.y.toFixed(2)}, ${kc.x.toFixed(2)} ${kc.y.toFixed(2)}`; };
    const labels = ['النرجس', 'المركز المالي', 'العليا', 'الملقا', 'الروضة', 'الملز', 'السلي', 'الدرعية', 'النسيم', 'طويق', 'البطحاء', 'الشفا'].map((n) => {
      const d = S.DISTRICTS.find((x) => x[0] === n); const p = S.KM(d[1], d[2]);
      return `<text class="lbl${n === 'المركز المالي' ? ' on' : ''}" x="${p[0].toFixed(2)}" y="${(p[1] + 0.35).toFixed(2)}" text-anchor="middle">${n}</text>`;
    }).join('');
    let zi = 0, oi = 0;
    const city = `<svg class="city" viewBox="-1.5 -1.5 ${W + 3} ${H + 3}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="شبكة الرياض: ${ar(S.CELLS.length)} برج">
      <g class="world" id="world">
        ${basemap()}
        <g id="cells">${S.CELLS.map((c) => {
          // Each tower's shade comes from its real load at 8:02, so busy districts read before anything happens.
          // --b is its distance from Khaled: the city lights up outward from him when the page opens.
          const cls = zone.has(c.id) ? ` z${zi < 2 ? ' hot' : ''}` : out.has(c.id) ? ' o' : '';
          const d = zone.has(c.id) ? (zi++) * 60 : out.has(c.id) ? (oi++) * 80 : 0;
          const f = mix('#aaa294', '#5a5348', S.load(c.id, T0) * 1.15);
          const b = Math.round(Math.hypot(c.x - kc.x, c.y - kc.y) * 34);
          return `<circle class="hex${cls}" data-id="${c.id}" style="--d:${d};--b:${b};--f:${f}" cx="${c.x.toFixed(2)}" cy="${c.y.toFixed(2)}" r=".42"/>`;
        }).join('')}</g>
        ${labels}
        <g id="others">${others.map(([x, y], k) => `<circle class="oth" data-k="${k}" style="--d:${k * 4}" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}"/>`).join('')}</g>
        <g id="wires">${nodes.map(([n, x, y, hit]) => `<path class="wire${hit ? ' hit' : ''}" pathLength="1" d="${wire(x + 2.6, y + 0.6)}"/>`).join('')}</g>
        ${nodes.map(([n, x, y, hit]) => `<g class="srcnode${hit ? ' hit' : ''}" transform="translate(${x},${y})"><rect width="5.2" height="1.25" rx=".3"/><text x="2.6" y=".88" text-anchor="middle">${n}</text></g>`).join('')}
        <g class="kh" transform="translate(${kc.x.toFixed(2)},${kc.y.toFixed(2)})"><circle class="pulse"/><circle class="ring"/><circle class="pin"/><g class="tagme" transform="translate(1.05,-.6)"><rect width="2.4" height="1.25" rx=".62"/><text x="1.2" y=".9" text-anchor="middle">خالد</text></g></g>
        <g class="agent" id="agent" aria-hidden="true"><circle class="glow"/><circle class="halo"/><circle class="core"/></g>
      </g>
    </svg>`;

    app.innerHTML = `<header class="formhead">
      ${MARK}
      <div class="who"><b>سما للاتصالات</b>مشغّل افتراضي · بيانات محاكاة</div>
      <div class="grow"></div>
      <nav class="progress" id="pager" aria-label="أقسام القصة">${STEPS.map((t, k) => `<button data-k="${k}"><span class="n">${ar(k + 1)}</span><span class="t">${t}</span></button>`).join('')}</nav>
      <a class="btn primary sm" href="#room">غرفة العمليات ${ic('left')}</a>
      <div class="scrollbar" aria-hidden="true"><i id="sp"></i></div>
    </header>
    <main class="story">
      <div class="steps-col">
        <section class="step hero" data-s="-1" aria-labelledby="h0">
          <h1 id="h0">نعرف بالمشكلة <span class="a">قبلك</span></h1>
          <p><b>قبلك سوفتوير لشركات الاتصالات، يتركّب داخل أنظمتها.</b> يقرأ بيانات الشبكة اللي عند المشغّل أصلاً، ويلقى مشكلة العميل ويحلها، ويوصله الخبر قبل ما يتصل.</p>
          <div class="acts"><a class="btn primary" href="#room">افتح غرفة العمليات ${ic('left')}</a><button class="btn ghost" data-go="0">شوف كيف ${ic('down')}</button><button class="btn ghost" data-film>${ic('play')}شاهد الدقيقة</button></div>
          <div class="facts"><div><b>${ar(S.CELLS.length)}</b><span>برج في الرياض</span></div><div><b>٥٠٬٠٠٠</b><span>مشترك يقراهم كل دقيقة</span></div><div><b>${ar(3)}</b><span>حالات يحلها قدامك</span></div></div>
        </section>

        <section class="step sec" data-s="0" aria-labelledby="h1">
          <h2 id="h1">الساعة <span class="clk">٨:٠٢</span>، نت خالد صار <em class="r">أبطأ ١٠ مرات</em></h2>
          <div class="meter"><span class="lab">سرعة الإنترنت عند خالد، المركز المالي</span><span class="big" id="speed">٧٢</span><span class="unit"><span>ميجا</span><b id="speed-note">طبيعية</b></span><span class="track" id="track"><i></i></span></div>
          <div class="chat"><span class="lab"><span>الرسائل · فهد</span><span>٨:١٢</span></span><p>صوتك يقطع، اطلع وادخل!</p></div>
          <p>البرج اللي يخدمه سليم. <b>ما اتصل، وما اشتكى.</b> وأغلب العملاء كذا: يتضايقون بصمت، ويوم ينتهي العقد يروحون.</p>
          <p class="src">أداء الشبكة أول سبب لولاء العميل لشركته. <cite>Ericsson ConsumerLab، ٢٠١٣</cite></p>
        </section>

        <section class="step sec" data-s="1" aria-labelledby="h2">
          <h2 id="h2">وشركته كانت تعرف. <em>البيانات عندها</em></h2>
          <div class="ledger" id="ledger">
            <div class="row"><span class="mono">xDR</span><span class="lab">سجلات الجلسات</span><span class="val">سرعة <span dir="ltr">••٤٤١٢</span> نزلت من ٧٢ إلى ٧ ميجا خلال ١٠ دقائق</span></div>
            <div class="row"><span class="mono">PM</span><span class="lab">عدادات البرج</span><span class="val">البرج <span class="mono">RYD-181</span> سليم، والمشتركين عليه طبيعيين</span></div>
            <div class="row hit"><span class="mono">CRM · PCRF</span><span class="lab">ملف الباقة</span><span class="val">تجدّدت أمس ١١:٥٠ م، والسرعة بقت على حد الباقة القديمة</span></div>
            <div class="row"><span class="mono">NWDAF</span><span class="lab">تحليلات الشبكة</span><span class="val">نفس النزول عند كل اللي جدّدوا بنفس الساعة</span></div>
          </div>
          <div class="cause"><span class="lab">السبب</span><b>ملف الجودة ما تحدّث بعد التجديد: خالد على <span class="mono">AMBR-8M</span> وباقته ٣٠٠ ميجا. ومعه <span id="n-others">١٧٣</span> مشترك ثاني بنفس الخلل.</b></div>
          <p class="src">تُستخدم بيانات العميل لتصليح خدمته هو بس، والأنماط بين العملاء مجمّعة وبدون هوية. <a href="#how">شوف عيّنة من البيانات</a></p>
        </section>

        <section class="step sec" data-s="2" aria-labelledby="h3">
          <h2 id="h3"><em>قبلك</em> صلّحها بنفسه في ٧ دقايق</h2>
          <div class="big-count"><b id="fixed">٠</b><span>مشترك رجعت سرعتهم، وانضاف لهم ٥ جيجا تعويض</span></div>
          <div class="timeline"><div><span>رصد</span><b class="clk">٨:٠٢</b></div><div><span>عرف السبب</span><b class="clk">٨:٠٥</b></div><div><span>صلّح وأرسل</span><b class="clk">٨:٠٩</b></div><div><span>مكالمات الشكوى</span><b>صفر</b></div></div>
          <p class="rule"><span class="tag auto">ينفّذ بنفسه</span><span>الإجراء قليل الخطورة ويرجع، والتعويض تحت ١٠ جيجا. أي تعديل على الشبكة نفسها يحتاج موافقة مدير.</span></p>
          <p class="src">وهذا اللي تطلبه هيئة الاتصالات: الإصلاح يبدأ من لحظة ما يكتشف المشغّل العطل أو يبلّغ العميل، أيهما أسبق.</p>
        </section>

        <section class="step sec" data-s="3" aria-labelledby="h4">
          <h2 id="h4">ووصلته الرسالة <em>قبل ما يتصل</em></h2>
          <p>وش صار، وإنه انحل، وتعويضه. خالد ما انتظر على الخط، ولا شرح مشكلته لأحد.</p>
          <p class="src">في غرفة العمليات امسح الكود من جوالك وتصير خالد: رسائل الوكيل توصلك مباشرة، وتقدر ترد.</p>
        </section>

        <section class="step sec" data-s="4" aria-labelledby="h5">
          <h2 id="h5">وهذا يوم كامل على شبكة الرياض</h2>
          <div class="cases" id="cases">
            <a href="#room" data-case="speed"><span class="k">${ic('pulse')}</span><b>سرعة عميل نزلت فجأة</b><span class="tag auto">ينفّذ بنفسه</span><p>يلقى خلل التجديد، ويكتشف ١٧٣ مشترك ثاني بنفس المشكلة، ويصلحها ويعوّضهم.</p></a>
            <a href="#room" data-case="zone"><span class="k">${ic('users')}</span><b>الشبكة ضعيفة في مكان الدوام</b><span class="tag ask">يطلب موافقة</span><p>زحمة المركز المالي وقت الدوام. يحسب المهددين بالانتقال لمنافس، ويطلب موافقة مدير الشبكة.</p></a>
            <a href="#room" data-case="outage"><span class="k">${ic('cut')}</span><b>انقطاع في حي</b><span class="tag auto">ينفّذ بنفسه</span><p>قطع ألياف في النرجس. يفتح بلاغ واحد بدل ثلاث إنذارات، ويبلّغ المتأثرين بالسبب والموعد.</p></a>
          </div>
          <div class="final"><a class="btn primary lg" href="#room">افتح غرفة العمليات ${ic('left')}</a><a class="btn ghost lg" href="#how">${ic('table')}كيف يشتغل</a><a class="btn ghost lg" href="#model">${ic('chart')}نموذج قبلك</a><a class="btn ghost lg" href="#vision">${ic('shield')}قبلك ورؤية ٢٠٣٠</a></div>
          <p class="src">في الغرفة: <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> كل زر يخرّب شي في الشبكة بس، والوكيل لازم يلقاه بنفسه.</p>
        </section>
      </div>
      <div class="stage" id="stage" data-s="-1">
        ${city}
        <div class="handset" aria-hidden="true"><div class="scr"><div class="phone awake"><span class="island"></span>
          <div class="bar"><span class="t">8:09</span>${statusRight(false)}</div><div class="who"><div class="d">${esc(S.state.day)}</div><div class="t num">٨:٠٩</div></div>
          <div class="list"><div class="note">${OPICON}<div class="meta"><b>سما للاتصالات</b><span>الآن</span></div><div class="txt">هلا خالد، لاحظنا إن سرعة الإنترنت عندك نزلت من الصباح بسبب خلل عندنا بعد تجديد باقتك. صلّحناه وأضفنا لك ٥ جيجا هدية، وما تحتاج تسوي شي.</div></div></div>
          ${QUICK}<div class="home-ind"></div></div></div></div>
        <div class="tip" id="tip"></div>
        <a class="osm" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" dir="ltr">© OpenStreetMap</a>
        <div class="stage-cap"><span class="live"><span class="dot"></span><span id="cap">الشبكة مباشرة · ${ar(S.CELLS.length)} برج</span></span>
          <span class="legend"><span><i style="background:#827a6e"></i>سليم</span><span><i style="background:#c4643a"></i>ضغط</span><span><i style="background:#c8352a"></i>عطل</span><span><i style="background:#ffb23f"></i>الوكيل</span></span></div>
      </div>
    </main>
    <footer class="colophon"><span>سما للاتصالات مشغّل افتراضي. الشبكة والمشتركين والأرقام كلها محاكاة.</span><span>قبلك</span></footer>`;

    const stage = $('#stage'), world = $('#world');
    const steps = Array.from(document.querySelectorAll('.step'));
    const secs = steps.slice(1);
    const pager = Array.from(document.querySelectorAll('#pager button'));
    const dots = Array.from(document.querySelectorAll('.oth'));
    const CAPS = { '-1': `الشبكة مباشرة · ${ar(S.CELLS.length)} برج`, 0: 'خالد · المركز المالي · ٨:٠٢ ص', 1: 'الوكيل يربط المصادر', 2: 'يصلّح ١٧٤ مشترك', 3: 'جوال خالد · ٨:٠٩ ص', 4: 'يوم كامل: ثلاث حالات' };
    let cur = null;

    // Camera: step 1 leans in on Khaled's tower; every other step shows the whole city.
    function camera(k) {
      const vb = [W + 3, H + 3];
      if (k === 0) {
        const z = 2.2, cx = vb[0] / 2 - 1.5, cy = vb[1] / 2 - 1.5;
        world.style.transform = `translate(${(cx - z * kc.x).toFixed(2)}px, ${(cy - z * kc.y).toFixed(2)}px) scale(${z})`;
      } else world.style.transform = 'none';
    }
    // The agent is the logo's amber dot, living on the map. It patrols the idle city, closes in on Khaled,
    // stays by him while it fixes and messages, then stands over whichever case you point at.
    const agent = $('#agent');
    let booted = false, wanderT = null;
    const centroid = (set) => { const a = Array.from(set).map((i) => S.CELLS[i]); return [a.reduce((v, c) => v + c.x, 0) / a.length, a.reduce((v, c) => v + c.y, 0) / a.length]; };
    const PLACES = { speed: [kc.x - 1.25, kc.y + 1.05], zone: centroid(zone), outage: centroid(out) };
    const placeAgent = (x, y) => { agent.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`; };
    function agentFor(k) {
      agent.classList.toggle('ping', k === 2);
      if (k === -1) return;
      if (k === 0) placeAgent(kc.x - 2.5, kc.y + 1.9);
      else if (k === 4) { const p = PLACES[stage.dataset.hl] || PLACES.zone; placeAgent(p[0], p[1]); }
      else placeAgent(PLACES.speed[0], PLACES.speed[1]);
    }
    function wander() {
      clearTimeout(wanderT);
      if (reduced || !booted) return;
      wanderT = setTimeout(function hop() {
        if (cur === -1) {
          const c = S.CELLS[Math.floor(Math.random() * S.CELLS.length)];
          placeAgent(c.x, c.y);
          const poly = document.querySelector(`#cells [data-id="${c.id}"]`);
          setTimeout(() => { poly.classList.add('seen'); setTimeout(() => poly.classList.remove('seen'), 900); }, 1300);
        }
        wanderT = setTimeout(hop, 2600);
      }, 400);
    }
    function finishBoot() {
      if (booted) return;
      booted = true;
      stage.classList.remove('boot', 'booting', 'alarm');
      agent.classList.add('on');
      agent.classList.remove('ping');
      const logo = document.querySelector('.formhead .brand .dot'); if (logo) logo.style.opacity = '';
      document.querySelectorAll('.flydot').forEach((f) => f.remove());
      if (cur !== null) agentFor(cur);
      wander();
    }

    function setStep(k) {
      if (k === cur) return;
      const first = cur === null;
      cur = k;
      stage.dataset.s = k;
      camera(k);
      if (!first && !booted) finishBoot();
      if (booted) agentFor(k);
      $('#cap').textContent = CAPS[k];
      if (k >= 0) sessionStorage.setItem('qablak-beat', k);
      pager.forEach((b, j) => { b.classList.toggle('done', j < k); if (j === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    }

    // Each step's text rises once when it first comes into view.
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.classList.add('on'); }), { threshold: 0.2 });
    steps[0].classList.add('on');
    steps.forEach((el) => io.observe(el));

    const clamp = (v) => Math.max(0, Math.min(1, v));
    function onScroll() {
      const vh = innerHeight;
      const docH = document.documentElement.scrollHeight - vh;
      $('#sp').style.setProperty('--sp', docH > 0 ? (scrollY / docH).toFixed(4) : 0);
      let active = -1;
      steps.forEach((el, i) => { const r = el.getBoundingClientRect(); if (r.top < vh * 0.55) active = i - 1; });
      setStep(active);
      secs.forEach((el, k) => {
        const r = el.getBoundingClientRect();
        const p = reduced ? 1 : clamp((vh * 0.8 - r.top) / (r.height * 0.8));
        if (k === 0) {
          const v = Math.round(72 - 65 * clamp(p * 1.6 - 0.1));
          $('#speed').textContent = ar(v);
          $('#speed').classList.toggle('low', v < 30);
          $('#track').classList.toggle('low', v < 30);
          $('#track').style.setProperty('--fill', (v / 72).toFixed(3));
          $('#speed-note').textContent = v < 30 ? 'وباقته ٣٠٠ ميجا' : v < 60 ? 'تنزل' : 'طبيعية';
        }
        if (k === 1) {
          const w = clamp(p * 1.8 - 0.1);
          $('#wires').style.setProperty('--w', w.toFixed(3));
          document.querySelectorAll('#ledger .row').forEach((row, j) => row.classList.toggle('on', w > 0.2 + j * 0.18));
          const n = Math.round(173 * clamp(p * 1.7 - 0.35));
          dots.forEach((d, j) => d.classList.toggle('in', j < n));
          $('#n-others').textContent = ar(Math.max(n, cur === 1 ? 0 : 173));
        }
        if (k === 2) {
          const n = Math.round(174 * clamp(p * 1.7 - 0.2));
          $('#fixed').textContent = ar(n);
          dots.forEach((d, j) => d.classList.toggle('ok', j < n - 1));
        }
      });
    }
    let ticking = false;
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; onScroll(); }); } }, { passive: true });
    // The handset is drawn at one true size and scaled as a whole, so the message never reflows into a squashed phone.
    const handset = $('.handset', stage);
    function fitPhone() {
      const k = Math.min(1, (stage.clientHeight * 0.9) / handset.offsetHeight, (stage.clientWidth * 0.86) / handset.offsetWidth);
      handset.style.setProperty('--k', k.toFixed(3));
    }
    window.addEventListener('resize', () => { fitPhone(); onScroll(); });
    fitPhone();
    onScroll();

    // The map answers the pointer: every tower names itself and its speed at 8:02.
    const tip = $('#tip');
    $('#cells').addEventListener('pointermove', (e) => {
      const h = e.target.closest('.hex'); if (!h) return;
      const c = S.CELLS[+h.dataset.id];
      const v = Math.round(S.throughput(c.id, T0));
      tip.innerHTML = `<span class="mono">${c.code}</span> · <b>${esc(c.district)}</b><br>${ar(v)} ميجا متوسط · ${ar(Math.round(100 * S.load(c.id, T0)))}٪ حمل`;
      const box = stage.getBoundingClientRect();
      tip.style.left = Math.min(box.width - 220, e.clientX - box.left + 14) + 'px';
      tip.style.top = (e.clientY - box.top + 14) + 'px';
      tip.classList.add('on');
    });
    $('#cells').addEventListener('pointerleave', () => tip.classList.remove('on'));

    // The three cases point at their place on the map.
    const cases = $('#cases');
    cases.addEventListener('pointerover', (e) => { const a = e.target.closest('[data-case]'); stage.dataset.hl = a ? a.dataset.case : ''; if (booted) agentFor(cur); });
    cases.addEventListener('pointerleave', () => { stage.dataset.hl = ''; if (booted) agentFor(cur); });

    // A live network breathes: a few towers shift load every moment, only while the city is idle.
    if (!reduced) {
      const polys = Array.from(document.querySelectorAll('#cells .hex'));
      setInterval(() => {
        if (cur !== -1) { polys.forEach((p) => p.classList.remove('br')); return; }
        for (let j = 0; j < 7; j++) polys[Math.floor(Math.random() * polys.length)].classList.toggle('br');
      }, 900);
    }

    // Opening: the city lights up outward from Khaled, his tower turns red, and the dot leaves the logo
    // and lands on the map as the agent. Only on a fresh visit at the top; anything else skips straight to the end.
    const back0 = +(sessionStorage.getItem('qablak-beat') || -1);
    const cap = $('#cap');
    agent.classList.add('still');
    placeAgent(PLACES.speed[0], PLACES.speed[1]);
    requestAnimationFrame(() => requestAnimationFrame(() => agent.classList.remove('still')));
    if (reduced || back0 > 0 || scrollY > 40) finishBoot();
    else {
      stage.classList.add('boot');
      requestAnimationFrame(() => requestAnimationFrame(() => { stage.classList.remove('boot'); stage.classList.add('booting'); }));
      setTimeout(() => { if (booted) return; stage.classList.add('alarm'); cap.textContent = 'المركز المالي · سرعة عميل نزلت فجأة'; }, 1500);
      setTimeout(() => {
        if (booted) return;
        const logo = document.querySelector('.formhead .brand .dot');
        const r = logo.getBoundingClientRect(), m = world.getScreenCTM();
        const tx = m.a * PLACES.speed[0] + m.e, ty = m.d * PLACES.speed[1] + m.f;
        const fly = document.createElement('span');
        fly.className = 'flydot';
        fly.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
        document.body.appendChild(fly);
        logo.style.opacity = '.2';
        const dx = tx - (r.left + r.width / 2), dy = ty - (r.top + r.height / 2), sc = (0.84 * m.a) / r.width;
        fly.animate([
          { transform: 'translate(0, 0) scale(1)' },
          { transform: `translate(${(dx * 0.45).toFixed(1)}px, ${(dy * 0.35 - 50).toFixed(1)}px) scale(1.15)`, offset: 0.45 },
          { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${sc.toFixed(3)})` },
        ], { duration: 1000, easing: 'cubic-bezier(.55, 0, .2, 1)', fill: 'forwards' }).onfinish = () => {
          fly.remove();
          if (booted) return;
          agent.classList.add('on', 'ping');
          logo.style.transition = 'opacity .8s'; logo.style.opacity = '';
          cap.textContent = 'قبلك لقاها قبل ما يتصل أحد';
          setTimeout(() => { if (booted) return; stage.classList.remove('alarm'); agent.classList.remove('ping'); }, 1300);
          setTimeout(() => {
            if (booted) return;
            finishBoot();
            if (cur === -1) cap.textContent = CAPS['-1'];
            wander();
          }, 3200);
        };
      }, 1900);
    }

    function go(k) {
      if (k >= secs.length) { toRoom(); return; }
      const el = k < 0 ? steps[0] : secs[k];
      el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
    pager.forEach((b, k) => b.addEventListener('click', () => go(k)));
    document.querySelector('[data-go]').addEventListener('click', () => go(0));
    // «شاهد الدقيقة»: the 60-second film in a plain player over the page.
    document.querySelector('[data-film]').addEventListener('click', () => {
      const box = document.createElement('div');
      box.className = 'film';
      box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'مقطع قبلك، دقيقة');
      box.innerHTML = `<div class="film-in"><video src="qablak-60s.mp4" poster="qablak-60s.jpg" controls autoplay playsinline></video><button class="x" aria-label="سكّر المقطع">${ic('close')}</button></div>`;
      const shut = () => { box.remove(); document.removeEventListener('keydown', esc1); };
      const esc1 = (e) => { if (e.key === 'Escape') shut(); };
      box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('.x')) shut(); });
      document.addEventListener('keydown', esc1);
      document.body.appendChild(box);
      box.querySelector('video').focus({ preventScroll: true });
    });
    document.addEventListener('keydown', (e) => {
      if (document.querySelector('.film')) return;   // the film has the keys while it is open
      if (['ArrowDown', 'ArrowLeft', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(cur + 1); }
      if (['ArrowUp', 'ArrowRight', 'PageUp'].includes(e.key)) { e.preventDefault(); go(cur - 1); }
      if (e.key === 'Enter' && !e.target.closest('a,button')) { e.preventDefault(); toRoom(); }
    });
    // Leaving for the room is a real navigation so the browser can run a cross-document view transition:
    // the story's map and the room's map share a name, and the browser morphs one into the other on the GPU.
    function toRoom(e) {
      if (e) e.preventDefault();
      if (stage.classList.contains('leaving')) return;
      sessionStorage.setItem('qablak-arrive', '1');
      stage.style.viewTransitionName = 'map';
      const q = new URLSearchParams(location.search); q.set('enter', Date.now().toString(36));
      const go = () => location.assign(location.pathname + '?' + q + '#room');
      // First pull the camera back to the whole city, the same framing the room opens on, so the
      // morph only moves the map into its seat instead of jumping between two different zooms.
      const zoomed = world.style.transform && world.style.transform !== 'none';
      stage.classList.add('leaving');
      if (reduced || !zoomed) { go(); return; }
      world.style.transition = 'transform .55s cubic-bezier(.2, .8, .2, 1)';
      world.style.transform = 'none';
      setTimeout(go, 560);
    }
    document.querySelectorAll('a[href="#room"]').forEach((a) => a.addEventListener('click', toRoom));
    const back = +(sessionStorage.getItem('qablak-beat') || -1);
    if (back > 0 && secs[back]) requestAnimationFrame(() => { secs[back].scrollIntoView({ block: 'start' }); onScroll(); });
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
    document.body.classList.add('how-page');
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
      <header class="formhead">
        ${MARK}
        <div class="who"><b>كيف يشتغل قبلك</b>ظهر النموذج · مشغّل افتراضي · بيانات محاكاة</div>
        <div class="grow"></div>
        <a class="navlink" href="#">${ic('right')}القصة</a>
        <a class="navlink" href="#model">${ic('chart')}نموذج قبلك</a>
        <a class="navlink vz-nav" href="#vision">${ic('shield')}رؤية ٢٠٣٠</a>
        <a class="btn primary sm" href="#room">غرفة العمليات ${ic('left')}</a>
      </header>
      <div class="how-body">

      <section class="how-intro">
        <h1>ما يحتاج بيانات جديدة</h1>
        <p>يقرأ اللي عند المشغّل أصلاً، ويتصرف بحدود واضحة.</p>
      </section>

      <section class="arch" aria-label="مخطط النظام">
        <div class="col">
          <h2>بيانات المشغّل</h2>
          <div class="group src-list">
            ${src.map(([i, n, sys, ev, tab]) => `<button class="row" data-tab="${tab}"><span class="app data">${ic(i)}</span><span><b>${n}</b><small>${ev}</small></span><span class="sys">${sys}</span></button>`).join('')}
          </div>
        </div>
        <div class="link" aria-hidden="true">${ic('left')}</div>
        <div class="col">
          <h2>وكيل قبلك</h2>
          <div class="agent-card">
            <span class="brand"><span>قبلك</span><span class="dot"></span></span>
            <p>يقرأ كل مشترك وكل برج كل دقيقة، ويقارن كل واحد بنفسه وبجيرانه.</p>
            <ol class="loop">
              <li><span class="ph-chip ph-رصد">رصد</span>تجربة أحد نزلت عن طبيعته</li>
              <li><span class="ph-chip ph-تحليل">تحليل</span>نموذج قبلك يربط المصادر ويحدد السبب، ومين غيره متأثر</li>
              <li><span class="ph-chip ph-قرار">قرار</span>يختار الإجراء ويقيس خطورته</li>
              <li><span class="ph-chip ph-تنفيذ">تنفيذ</span>ينفّذ ويبلّغ العميل</li>
              <li><span class="ph-chip ph-تحقق">تحقق</span>يتأكد إن التجربة رجعت</li>
            </ol>
          </div>
          <a class="how-model" href="#model" id="how-model"><span>السبب يحدده نموذج قبلك.</span> <b>شوف كيف يقرر ←</b></a>
        </div>
        <div class="link" aria-hidden="true">${ic('left')}</div>
        <div class="col">
          <h2>حدود الصلاحية</h2>
          <div class="gate auto"><span class="stamp amber">ينفّذ بنفسه</span><ul><li>إجراء قليل الخطورة ويرجع</li><li>تعويض تحت ١٠ جيجا</li><li>إبلاغ العميل ببلاغ ومعلومة مؤكدة</li></ul><small>مثل: تصليح ملف الباقة، وبلاغ الانقطاع</small></div>
          <div class="gate ask"><span class="stamp">يحتاج موافقة</span><ul><li>أي تعديل على الشبكة</li><li>تعويض أكبر من الحد</li><li>أي شي يمس عملاء ما تأثروا</li></ul><small>مثل: سعة إضافية للمركز المالي</small></div>
        </div>
        <div class="link" aria-hidden="true">${ic('left')}</div>
        <div class="col">
          <h2>الإجراءات</h2>
          <div class="group act-list">
            ${acts.map(([i, n, d]) => `<div class="row"><span class="app amber">${ic(i)}</span><span><b>${n}</b><small>${d}</small></span></div>`).join('')}
          </div>
        </div>
      </section>
      <p class="how-law">${ic('shield')}<span>بيانات العميل تُستخدم بس لتصليح خدمته هو. والأنماط بين العملاء مجمّعة على مستوى البرج وبدون هوية، تماشياً مع نظام حماية البيانات الشخصية. والإبلاغ المبكر هو اللي تطلبه هيئة الاتصالات: الإصلاح يبدأ من لحظة ما يكتشف المشغّل العطل.</span></p>

      <section class="how-op" aria-labelledby="h-op">
        <h2 id="h-op">للمشغّل</h2>
        <ul>
          <li>${ic('shield')}<span>يتركّب داخل بيئتكم، وبيانات المشتركين ما تطلع منها.</span></li>
          <li>${ic('plan')}<span>يقرأ من أنظمتكم الحالية وينفّذ عبر واجهاتها، وما يستبدل أي نظام.</span></li>
          <li>${ic('hand')}<span>الصلاحية تتدرج: قراءة فقط، ثم نوع إجراء واحد، ثم التوسع بقراركم.</span></li>
        </ul>
      </section>

      <section class="samples" aria-labelledby="h-samples">
        <div class="samples-head"><h2 id="h-samples">عيّنة من اللي يقرأه</h2><p>نفس شكل السجلات في أنظمة أي مشغّل. القيم محاكاة، والصف المعلّم هو اللي بنى عليه الوكيل قراره.</p></div>
        <div class="board">
          <div class="tabs" role="tablist">${tabs.map((d, k) => `<button role="tab" data-tab="${d.id}" aria-selected="${k === 0}">${ic(d.icon)}${esc(d.title)}</button>`).join('')}</div>
          <div id="tabbody"></div>
        </div>
      </section>
      </div>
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
    // The model's size comes from the model itself, so the line waits for it (it loads lazily, ~750 KB).
    loadModel().then((QM) => {
      const k = QM.card;
      $('#how-model span').textContent = `السبب يحدده نموذج قبلك: ${ar(k.trees)} شجرة قرار تدرّبت على ${ar(k.trainRows / 1000)} ألف حالة.`;
    }).catch(() => {});
  }

  // ---------------- قبلك ورؤية 2030 (#vision) ----------------
  // From a teammate's research (Dec 2026). Only the claims that file marks safe to cite are here; the ones it flags
  // as unverified or conflicting (745.9bn, 19.2%, 75bn, «top 15», article numbers, per-operator CX figures) are left out on purpose.
  function visionView() {
    document.title = 'قبلك | قبلك ورؤية ٢٠٣٠';
    document.body.classList.add('how-page', 'vision-page');
    const L = {
      ntp: ['https://www.vision2030.gov.sa/media/uxhfb5if/ntp_en_annual_report_2025.pdf', 'التقرير السنوي لبرنامج التحول الوطني ٢٠٢٥'],
      idi: ['https://www.cst.gov.sa/en/media-center/news/N2026070101', 'هيئة الاتصالات: مؤشر IDI ٢٠٢٦'],
      speed: ['https://www.cst.gov.sa/en/media-center/news/N2026071901', 'هيئة الاتصالات: الإنترنت السعودي ٢٠٢٥'],
      cx: ['https://www.cst.gov.sa/-/media/7B83009598CF4AA082E80EB8900DFD04.ashx', 'هيئة الاتصالات: تقرير CX Index ٢٠٢٥'],
      cxNews: ['https://www.cst.gov.sa/en/media-center/news/N2026071201', 'هيئة الاتصالات: نشر CX Index'],
      award: ['https://www.cst.gov.sa/en/media-center/news/N2026050601', 'هيئة الاتصالات: جائزة تجربة العميل'],
      rights: ['https://www.cst.gov.sa/ar/RulesandSystems/RegulatoryDocuments/Documents/ICTuser-rights.pdf', 'تنظيمات حماية حقوق مستخدمي خدمات الاتصالات'],
      ntpPlan: ['https://andp.unescwa.org/sites/default/files/2022-11/National%20Transformation%20Program%20Delivery%20Plan_.pdf', 'خطة تنفيذ برنامج التحول الوطني'],
      mcit: ['https://www.mcit.gov.sa/sites/default/files/2026-08/MCIT%20Annual%20Report%202025%20EN.pdf', 'التقرير السنوي لوزارة الاتصالات ٢٠٢٥'],
      ai: ['https://www.arabnews.com/node/2572046/amp', 'Arab News: مؤشر Tortoise ٢٠٢٤'],
      pdpl: ['https://www.dlapiperdataprotection.com/index.html?c=SA&t=law', 'DLA Piper: نظام حماية البيانات الشخصية'],
      sandbox: ['https://www.cst.gov.sa/en/media-center/news/N2025070300', 'هيئة الاتصالات: البيئة التجريبية التنظيمية'],
    };
    const cite = (...ks) => ks.map((k) => `<a href="${L[k][0]}" target="_blank" rel="noopener">${L[k][1]}</a>`).join('، ');
    const ROWS = [
      ['مؤشر تجربة المستخدمين <span class="mono" dir="ltr">CX Index</span> من هيئة الاتصالات', 'الرضا، وصافي الترويج، وسهولة الخدمة، و<b>الشكاوى المصعّدة للهيئة لكل ١٠٠ ألف اشتراك: من ٢ إلى ٢٣١</b> بين المزودين', 'يحل المشكلة قبل ما تصير شكوى، فيخفّ التصعيد والضغط على مراكز الاتصال', 'top', 'مباشر، الأقوى', ['cx', 'cxNews']],
      ['جائزة تجربة العميل من الهيئة', 'تُحسم بنفس المعايير الأربعة، ومنها عدد الشكاوى الواردة للهيئة', 'يحسّن المعايير اللي تحسم الجائزة', 'auto', 'مباشر', ['award']],
      ['تنظيمات حماية حقوق مستخدمي خدمات الاتصالات', 'الإصلاح فور الاكتشاف أو البلاغ؛ رسالة برقم البلاغ ووقت الإصلاح والتسوية؛ إشعار مسبق بالصيانة؛ حل الشكوى خلال ٥ أيام', 'يكتشف العطل ويفتح البلاغ ويرسل الرسالة بنفسه، فيبدأ الإصلاح قبل البلاغ', 'auto', 'مباشر، تنظيمي', ['rights']],
      ['هدف الرؤية <b>٣.٣.٢ تنمية الاقتصاد الرقمي</b> (برنامج التحول الوطني)', 'سوق الاتصالات وتقنية المعلومات <b>١٩٩ مليار ريال</b> في ٢٠٢٥، منها ٨٣٫٦ مليار للاتصالات؛ وهدف أكبر ٢٠ اقتصاداً رقمياً بحلول ٢٠٣٠', 'قيمة بالذكاء الاصطناعي فوق البنية التحتية، ويحمي إيرادات المشغّل من التسرّب', 'auto', 'مباشر', ['ntpPlan', 'mcit']],
      ['الاستراتيجية الوطنية للبيانات والذكاء الاصطناعي', 'من ركائزها تسريع التبنّي؛ والمملكة ١٤ عالمياً والأولى في الاستراتيجية الحكومية في مؤشر Tortoise ٢٠٢٤', 'تبنٍّ فعلي للذكاء الاصطناعي داخل قطاع الاتصالات', 'auto', 'مباشر', ['ai']],
      ['نظام حماية البيانات الشخصية', 'بيانات الموقع من البيانات الحساسة', 'أنماط مجمّعة وبدون هوية، داخل مراكز بيانات المشغّل، وأي تعديل على الشبكة بموافقة بشرية', '', 'امتثال', ['pdpl']],
      ['مؤشرات التغطية في برنامج التحول الوطني', 'الألياف المنزلية من ١٢٪ (٢٠١٥) إلى <b>٧١٪</b> (٢٠٢٥) والمستهدف ٤٨٪', 'التغطية تحققت، وقبلك يشتغل على المرحلة اللي بعدها: التجربة', '', 'سياق', ['ntp']],
      ['مؤشرات تجربة المستفيد في برنامج التحول الوطني (للجهات الحكومية)', 'الاستجابة للشكاوى ٨٠٫٠٥٪ والمستهدف ٨٠٪؛ نضج التجربة الرقمية ٨٦٫٧١٪ والمستهدف ٩٠٪', 'ينقل نفس المبدأ للقطاع الخاص: التجاوب ونضج التجربة', '', 'مقارنة فقط', ['ntp']],
      ['البيئة التجريبية التنظيمية للهيئة، مسار الاتصالات', 'الدفعة الثانية أنجزت ١٥ منتجاً', 'طريق واقعي لتجربة ميدانية مع مشغّل', '', 'فرصة تنفيذ', ['sandbox']],
    ];
    app.innerHTML = `<div class="how vision">
      <header class="formhead">
        ${MARK}
        <div class="who"><b>قبلك ورؤية ٢٠٣٠</b>المواءمة مع الرؤية · من مصادر رسمية</div>
        <div class="grow"></div>
        <a class="navlink" href="#">${ic('right')}القصة</a>
        <a class="navlink" href="#how">${ic('table')}كيف يشتغل</a>
        <a class="btn primary sm" href="#room">غرفة العمليات ${ic('left')}</a>
      </header>
      <div class="how-body">
        <section class="how-intro" aria-labelledby="h-vz">
          <h1 id="h-vz">من التغطية إلى <span class="vz-a">التجربة</span></h1>
          <p>المملكة خلّصت مرحلة التغطية وتجاوزت مستهدفاتها. السؤال الجاي: تجربة كل عميل على الشبكة. وهذا شغل قبلك.</p>
          <div class="mv-facts vz-facts">
            <div><b>٧١٪</b><span class="u">تغطية الألياف المنزلية</span><span class="s">٢٠٢٥، والمستهدف كان ٤٨٪</span></div>
            <div><b>الأولى</b><span class="u">عالمياً في تنمية الاتصالات</span><span class="s">مؤشر IDI ٢٠٢٦، من ١٥٩ اقتصاد</span></div>
            <div><b>٢١٦</b><span class="u">ميجا وسيط سرعة الجوال</span><span class="s">٢٠٢٥، ضمن أفضل خمس في العشرين</span></div>
            <div><b>٢ ← ٢٣١</b><span class="u">شكوى مصعّدة لكل ١٠٠ ألف</span><span class="s">بين أفضل مزوّد وأسوئه، CX Index</span></div>
          </div>
          <p class="src">${cite('ntp', 'idi', 'speed', 'cx')}</p>
        </section>

        <section class="vz-pillars" aria-labelledby="h-pillars">
          <div class="samples-head"><h2 id="h-pillars">ثلاث ركائز</h2><p>بالترتيب اللي نعرضها فيه.</p></div>
          <ol>
            <li><span class="n">١</span><h3>المقياس اللي تستخدمه الهيئة</h3>
              <p>مؤشر تجربة المستخدمين <span class="mono" dir="ltr">CX Index</span> انتشر للعموم لأول مرة، ويرتّب المشغّلين على الرضا وصافي الترويج وسهولة الخدمة و<b>الشكاوى المصعّدة للهيئة</b>. وبنفس المعايير تُعطى جائزة تجربة العميل.</p>
              <p class="vz-q">قبلك يحل المشكلة قبل ما تصير شكوى، فيحرّك الرقم اللي يترتّب عليه المشغّل.</p>
              <p class="src">${cite('cxNews', 'award')}</p></li>
            <li><span class="n">٢</span><h3>النص التنظيمي</h3>
              <p>التنظيمات تُلزم مقدم الخدمة بإصلاح العطل «فور اكتشافها من قبل مقدم الخدمة أو عند إبلاغك عن تعطل الخدمة»، أيهما أولاً، وبرسالة فيها رقم البلاغ ووقت الإصلاح والتسوية.</p>
              <p class="vz-q">قبلك يضمن إن الاكتشاف من المشغّل يجي أول دايماً.</p>
              <p class="src">${cite('rights')}</p></li>
            <li><span class="n">٣</span><h3>الإطار الوطني</h3>
              <p>هدف الرؤية <b>٣.٣.٢ تنمية الاقتصاد الرقمي</b> في سوق بلغ ١٩٩ مليار ريال في ٢٠٢٥، منها ٨٣٫٦ مليار للاتصالات. والاستراتيجية الوطنية للبيانات والذكاء الاصطناعي تدفع للتبنّي الفعلي.</p>
              <p class="vz-q">قبلك ذكاء اصطناعي شغّال داخل قطاع الاتصالات، وبحوكمة تطابق نظام حماية البيانات الشخصية.</p>
              <p class="src">${cite('ntpPlan', 'mcit', 'pdpl')}</p></li>
          </ol>
        </section>

        <section class="vz-gap" aria-labelledby="h-gap">
          <div class="samples-head"><h2 id="h-gap">وين الفجوة بالضبط</h2></div>
          <div class="vz-gap-grid">
            <div class="vz-stat"><b>٦٥٪</b><span>رضا العملاء عن مراكز الاتصال</span></div>
            <div class="vz-stat"><b>٦٧٪</b><span>رضا العملاء عن القنوات الرقمية</span></div>
            <p>أقل درجات الرضا في القطاع، وفي القنوات اللي يلجأ لها العميل لما تتعطل خدمته. وحسب سلّم التقرير هذا مستوى «متوسط». ووسيط السرعة ٢١٦ ميجا، لكن العميل ما يعيش في المتوسط: قبلك يشوف اللي خارج المتوسط ويوصله قبل ما يشتكي. <b>أفضل مكالمة دعم هي اللي ما احتاجها العميل.</b></p>
          </div>
          <p class="src">${cite('cx')}</p>
        </section>

        <section class="vz-map" aria-labelledby="h-map">
          <div class="samples-head"><h2 id="h-map">جدول المواءمة</h2><p>كل صف بمصدره، وقوة الربط مكتوبة بصدق.</p></div>
          <div class="dt-scroll"><table class="data-table vz-table">
            <thead><tr><th>الإطار</th><th>المؤشر أو المستهدف</th><th>دور قبلك</th><th>الربط</th></tr></thead>
            <tbody>${ROWS.map(([f, m, r, cls, s, src]) => `<tr${cls === 'top' ? ' class="vz-top"' : ''}><td><b>${f}</b></td><td>${m}<small>${cite(...src)}</small></td><td>${r}</td><td><span class="tag${cls ? ' auto' : ''}">${s}</span></td></tr>`).join('')}</tbody>
          </table></div>
        </section>

        <p class="how-law">${ic('shield')}<span><b>حدود الربط.</b> ما فيه في الرؤية مؤشر لرضا عملاء الاتصالات، ومؤشرات الاتصالات في برنامج التحول الوطني كلها تغطية. أقرب مقياس رسمي لشغل قبلك هو CX Index من الهيئة. والهدفان ٥.٢.٥ و٥.٣.٣ يخاطبان الجهات الحكومية، فنذكرهم للمقارنة بس. وما فيه نص يُلزم بالإشعار عند الانقطاع غير المخطط له، فقبلك يتجاوز الحد الأدنى التنظيمي.</span></p>
      </div>
    </div>`;
  }

  // ---------------- the decision model (#model) ----------------
  // A gradient-boosted model trained on simulated operator data, exported to plain JS. It loads only when needed,
  // so the story page never pays for its ~630 KB.
  let modelP = null;
  function loadModel() {
    if (window.QModel && window.QABLAK_MODEL_DATA) return Promise.resolve(window.QModel);
    if (modelP) return modelP;
    const one = (src) => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
    modelP = one('model.js').then(() => one('model-data.js')).then(() => one('predict.js')).then(() => window.QModel)
      .catch((e) => { modelP = null; throw e; });
    return modelP;
  }
  window.qablakModel = loadModel;
  // 0.9961 → ٩٩٫٦٪ ، 0.0003 → ٠٫٠٣٪ : one decimal from 10% up, two below, trailing zeros dropped.
  const pct = (x) => { const v = x * 100; const d = v >= 10 ? 1 : 2; let t = v.toFixed(d).replace(/\.?0+$/, ''); const k = (t.split('.')[1] || '').length; return ar(+t, k) + '٪'; };

  function modelView() {
    document.title = 'قبلك | نموذج قبلك';
    document.body.classList.add('how-page', 'model-page');
    const GROUPS = [
      ['جلسات المشترك', 'xDR', [
        ['thr_ratio', 'السرعة الحالية نسبةً لمعدّله', 0, 1, 0.01],
        ['thr_cv', 'تذبذب السرعة', 0, 1.5, 0.01],
        ['stall_rate', 'نسبة التقطيع', 0, 0.3, 0.005],
        ['rsrp_dbm', 'قوة الإشارة (dBm)', -130, -70, 1],
      ]],
      ['عدادات البرج', 'PM', [
        ['cell_load', 'حمل البرج ٪', 0, 100, 1],
        ['cell_thr_ratio', 'سرعة البرج نسبةً لمعدّله', 0, 1.3, 0.01],
        ['peers_degraded_share', 'نسبة الجيران المتأثرين', 0, 1, 0.01],
        ['drop_rate', 'نسبة انقطاع الجلسات', 0, 1, 0.01],
      ]],
      ['ملف الباقة', 'CRM · PCRF', [
        ['plan_mbps', 'سرعة الباقة (ميجا)', 50, 300, 50],
        ['applied_ambr_mbps', 'الحد المطبّق فعلاً في الشبكة (ميجا)', 0.5, 300, 0.5],
        ['hours_since_renewal', 'ساعات من تجديد الباقة', 0, 720, 1],
        ['quota_used_pct', 'المستهلك من الباقة ٪', 0, 104, 1],
      ]],
    ];
    const decs = (step) => (String(step).split('.')[1] || '').length;
    const arText = A.arText, conf = A.conf;
    // up to three decimals, no trailing zeros: 12.1 → ١٢٫١ ، 0.229 → ٠٫٢٢٩
    const num = (v) => { const t = String(+(+v).toFixed(3)); return ar(+t, (t.split('.')[1] || '').length); };
    const share = (s) => ar(Math.round(s * 100)) + '٪';
    // probability bars and the verdict: one decimal, but never «١٠٠٪» for a model
    const confPct = (p) => (p >= 0.995 ? 'أكثر من ٩٩٪' : pct(p));
    const ROUND_MARK = 20;       // the sentence under «القرار يتراكم» quotes the confidence after this many rounds
    app.innerHTML = `<div class="how model">
      <header class="formhead">
        ${MARK}
        <div class="who"><b>نموذج قبلك</b><span><span class="mono" id="mv-id" dir="ltr"></span> · نموذج أولي · بيانات محاكاة</span></div>
        <div class="grow"></div>
        <a class="navlink" href="#">${ic('right')}القصة</a>
        <a class="navlink" href="#how">${ic('table')}كيف يشتغل</a>
        <a class="btn primary sm" href="#room">غرفة العمليات ${ic('left')}</a>
      </header>
      <div class="how-body">
        <section class="how-intro mv-def" aria-labelledby="h-def">
          <h1 id="h-def">نموذج قبلك</h1>
          <p>يعرف ليش نزلت تجربة المشترك، والوكيل يصلحها.</p>
          <div class="mv-facts" id="facts" aria-live="polite"></div>
        </section>

        <section class="mv-steps-wrap" aria-labelledby="h-steps">
          <div class="samples-head"><h2 id="h-steps">كيف يقرر</h2></div>
          <ol class="mv-steps" id="steps"></ol>
        </section>

        <section class="mv-live" id="live" aria-labelledby="h-live">
          <div class="samples-head"><h2 id="h-live">جرّبه بنفسك</h2><p>حرّك أي قراءة، وشوف القرار يتغيّر.</p></div>
          <div class="mv-grid">
            <section class="mv-inputs" aria-label="قراءات المشترك">
              <div class="mv-card">
                <h2>حالات جاهزة</h2>
                <div class="mv-presets" id="presets" role="group" aria-label="حالات جاهزة"><span class="mv-wait">يحمّل النموذج…</span></div>
              </div>
              <div class="mv-card mv-controls" id="controls">
                ${GROUPS.map(([g, sys, rows]) => `<fieldset><legend>${g} <span class="mono">${sys}</span></legend>
                  ${rows.map(([id, label, mn, mx, st]) => `<label class="mv-range"><span class="mv-l">${label}</span><output id="v_${id}" class="num"></output>
                    <input type="range" id="${id}" min="${mn}" max="${mx}" step="${st}" data-d="${decs(st)}"></label>`).join('')}
                </fieldset>`).join('')}
                <fieldset><legend>إنذارات الشبكة وحالة القراءة <span class="mono">OSS</span></legend>
                  <label class="mv-chk"><input type="checkbox" id="alarm_cell"><span>إنذار على البرج</span></label>
                  <label class="mv-chk"><input type="checkbox" id="miss"><span>قراءة ملف الباقة ما وصلت</span></label>
                </fieldset>
              </div>
            </section>
            <section class="mv-out" aria-label="قرار النموذج">
              <div class="mv-card mv-decision" aria-live="polite">
                <h2>قرار نموذج قبلك</h2>
                <div class="mv-cause" id="cause">…</div>
                <div class="mv-auth"><span class="tag" id="auth"></span><span id="action"></span></div>
                <p class="mv-truth" id="truth"></p>
                <div class="mv-bars" id="bars"></div>
                <p class="mv-gate">${ic('shield')}<span id="gate"></span></p>
              </div>
              <div class="mv-card mv-why">
                <h2>ليش هذا القرار</h2>
                <div class="mv-reasons" id="why-for"></div>
                <div id="why-against-wrap" hidden><h3>قراءات كانت ضد هذا السبب</h3><div class="mv-reasons against" id="why-against"></div></div>
                <p class="mv-src" id="why-src"></p>
                <p class="mv-foot">المساهمات محسوبة من مسار القراءات داخل أشجار النموذج نفسها، ومجموعها يساوي درجة السبب.</p>
              </div>
            </section>
          </div>
          <div class="mv-deep">
            <div class="mv-card mv-rounds">
              <h2>القرار يتراكم</h2>
              <div id="rounds-svg"></div>
              <p class="mv-say" id="rounds-say"></p>
            </div>
            <div class="mv-card mv-tree">
              <div class="mv-tree-head"><h2 id="tree-h">شجرة من النموذج</h2>
                <div class="mv-pager"><button type="button" class="mv-step" id="t-prev">${ic('right')}السابقة</button><span class="num" id="t-of"></span><button type="button" class="mv-step" id="t-next">التالية${ic('left')}</button></div>
              </div>
              <ol class="mv-qs" id="tree"></ol>
              <p class="mv-adds" id="tree-adds"></p>
            </div>
          </div>
        </section>
        <div class="mv-mini" id="mini" aria-hidden="true"><b id="mini-c"></b><span class="num" id="mini-p"></span><span class="tag" id="mini-a"></span></div>

        <section class="mv-train" aria-labelledby="h-train">
          <div class="samples-head"><h2 id="h-train">وش تدرّب عليه</h2></div>
          <div class="mv-card"><ul class="mv-list" id="train"></ul></div>
        </section>

        <section class="mv-acc" aria-labelledby="h-acc">
          <div class="samples-head"><h2 id="h-acc">الدقة على حالات ما شافها النموذج</h2><p class="mv-limit" id="limit"></p></div>
          <div class="mv-tables">
            <div class="mv-card"><h3>نفس توزيع التدريب</h3><div id="t-test"></div></div>
            <div class="mv-card"><h3>على بيانات أصعب ومختلفة عن التدريب</h3><div id="t-shift"></div></div>
            <div class="mv-card wide"><h3>لكل سبب</h3><div id="t-cause"></div></div>
          </div>
        </section>

        <section class="mv-limits" aria-labelledby="h-lim">
          <div class="samples-head"><h2 id="h-lim">حدود النموذج الأولي</h2></div>
          <div class="mv-card"><ul class="mv-list" id="limits"></ul></div>
        </section>
      </div>
    </div>`;

    let M, D, R = {}, base = {}, miss = false, truth = null, round = 1;
    const inputs = Array.from(document.querySelectorAll('#controls input[type=range]'));
    function paint() {
      inputs.forEach((i) => {
        const v = R[i.id];
        i.value = v == null ? i.min : v;
        $('#v_' + i.id).textContent = i.id === 'applied_ambr_mbps' && miss ? 'ما وصلت' : ar(+i.value, +i.dataset.d);
      });
      $('#alarm_cell').checked = !!R.alarm_cell;
      $('#miss').checked = miss;
      $('#controls').classList.toggle('missing', miss);
    }
    // Bars are built once and then only their length changes, so they glide with the slider; everything else is redrawn still.
    function bars(host, n, cls) {
      if (host.children.length !== n) host.innerHTML = Array.from({ length: n }, () => `<div class="${cls}"><span></span><div><i></i></div><b class="num"></b></div>`).join('');
      return Array.from(host.children);
    }
    let lastCause = '', x = null;
    function decide() {
      x = Object.assign({}, base, R);
      x.thr_now = (x.thr_base || 20) * x.thr_ratio;
      x.peers_ratio = x.cell_thr_ratio;
      if (miss) x.applied_ambr_mbps = null;
      const r = M.decide(x);
      const ce = $('#cause');
      ce.textContent = r.cause;
      if (r.cause !== lastCause && lastCause && !reduced) { ce.classList.remove('flip'); void ce.offsetWidth; ce.classList.add('flip'); }
      lastCause = r.cause;
      const a = $('#auth');
      a.textContent = r.authority;
      a.className = 'tag ' + (/لحاله/.test(r.authority) ? 'auto' : /مدير|مراجعة/.test(r.authority) ? 'ask' : '');
      $('#action').textContent = r.action;
      $('#truth').textContent = truth ? 'السبب الحقيقي المزروع في هذي الحالة: ' + truth : 'قراءات معدّلة يدوياً.';
      const top = Math.max(...r.probabilities.map((p) => p.p));
      $('#mini-c').textContent = r.cause; $('#mini-p').textContent = confPct(r.confidence); $('#mini-a').textContent = r.authority; $('#mini-a').className = a.className;
      bars($('#bars'), r.probabilities.length, 'mv-bar').forEach((el, k) => {
        const p = r.probabilities[k];
        el.classList.toggle('top', p.p === top);
        el.children[0].textContent = p.cause;
        el.querySelector('i').style.transform = `scaleX(${p.p.toFixed(4)})`;
        el.children[2].textContent = confPct(p.p);
      });
      why(); accumulate(); tree();
      return r;
    }
    function why() {
      const e = M.explain(x);
      const row = (el, it) => {
        el.children[0].innerHTML = `${esc(arText(it.text))}<small class="src-tag">${esc(it.sourceName)}</small>`;
        el.querySelector('i').style.transform = `scaleX(${it.share.toFixed(4)})`;
        el.children[2].textContent = share(it.share);
      };
      const sup = e.supports.slice(0, 5), ag = e.against.slice(0, 3);
      bars($('#why-for'), sup.length, 'mv-reason').forEach((el, k) => row(el, sup[k]));
      $('#why-against-wrap').hidden = !ag.length;
      bars($('#why-against'), ag.length, 'mv-reason').forEach((el, k) => row(el, ag[k]));
      const src = e.bySource.filter((s) => s.share >= 0.05).map((s) => `${esc(s.name)} ${share(s.share)}`).join('، ');
      $('#why-src').innerHTML = `<b>أكثر ما اعتمد عليه:</b> ${src}`;
    }
    function accumulate() {
      const rr = M.rounds(x), c = rr.confidence, n = c.length, w = 320, h = 120, pad = 6;
      const X = (i) => (w - pad - (i / (n - 1)) * (w - 2 * pad)).toFixed(1);   // right to left, like the page reads
      const Y = (p) => (h - pad - p * (h - 2 * pad)).toFixed(1);
      const gate = Y(M.tau);
      $('#rounds-svg').innerHTML = `<svg class="mv-line" viewBox="0 0 ${w} ${h}" role="img" aria-label="ثقة النموذج في «${esc(rr.cause)}» بعد كل جولة، من ${ar(1)} إلى ${ar(n)}">
        <line class="axis" x1="${pad}" x2="${w - pad}" y1="${Y(0)}" y2="${Y(0)}"/><line class="axis" x1="${pad}" x2="${w - pad}" y1="${Y(1)}" y2="${Y(1)}"/>
        <line class="gate" x1="${pad}" x2="${w - pad}" y1="${gate}" y2="${gate}"/>
        <polyline points="${c.map((p, i) => X(i) + ',' + Y(p)).join(' ')}"/>
        <circle r="3" cx="${X(n - 1)}" cy="${Y(c[n - 1])}"/></svg>
        <div class="mv-line-labels"><span>جولة ${ar(1)}</span><span class="g">بوابة الثقة ${ar(Math.round(M.tau * 100))}٪</span><span>جولة ${ar(n)}</span></div>`;
      const at = Math.min(ROUND_MARK, n);
      $('#rounds-say').innerHTML = `ثقته في «${esc(rr.cause)}»: بعد أول جولة ${conf(c[0])}. بعد ${ar(at)} جولة ${conf(c[at - 1])}. بعد ${ar(n)} جولة ${conf(c[n - 1])}.<small>كل جولة ${ar(M.card.trees / M.card.rounds)} أشجار، وحدة لكل سبب. القرار مجموعها كلها، مو قاعدة وحدة مكتوبة.</small>`;
    }
    function tree() {
      const t = M.trace(x, round);
      $('#tree-h').textContent = `شجرة من ${ar(M.card.trees)}`;
      $('#t-of').textContent = `جولة ${ar(t.round)} من ${ar(t.of)}`;
      $('#t-prev').disabled = t.round <= 1;
      $('#t-next').disabled = t.round >= t.of;
      $('#tree').innerHTML = t.steps.map((s) => `<li><span class="q">هل ${esc(s.label)} أقل من أو يساوي <b class="num">${num(s.threshold)}</b>؟</span><span class="a ${s.answer === 'ناقصة' ? 'gap' : ''}">${s.answer}<small class="num">${s.value == null ? 'القراءة ما وصلت' : num(s.value)}</small></span></li>`).join('');
      const sign = t.adds >= 0 ? '+' : '−';
      $('#tree-adds').innerHTML = `هذي الشجرة تضيف <b class="num" dir="ltr">${sign}${ar(Math.abs(t.adds), 2)}</b> لدرجة «${esc(t.cause)}»`;
    }
    $('#t-prev').addEventListener('click', () => { if (M && round > 1) { round--; tree(); } });
    $('#t-next').addEventListener('click', () => { if (M && round < M.card.rounds) { round++; tree(); } });

    function load(readings, t, btn) {
      base = Object.assign({}, readings);
      R = {};
      inputs.forEach((i) => (R[i.id] = base[i.id]));
      R.alarm_cell = base.alarm_cell || 0;
      miss = base.applied_ambr_mbps == null;
      if (miss) R.applied_ambr_mbps = base.plan_mbps;
      truth = t;
      round = 1;
      document.querySelectorAll('#presets button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      paint(); decide();
    }
    $('#controls').addEventListener('input', (e) => {
      if (!M) return;
      const id = e.target.id;
      if (id === 'miss') miss = e.target.checked;
      else if (id === 'alarm_cell') R.alarm_cell = e.target.checked ? 1 : 0;
      else R[id] = +e.target.value;
      truth = null;
      document.querySelectorAll('#presets button').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      paint(); decide();
    });

    function table(rows) {
      return `<div class="dt-scroll"><table class="data-table mv-table"><thead><tr><th>الطريقة</th><th class="num">أعطال التُقطت</th><th class="num">إنذار كاذب</th><th class="num">تعويض خاطئ</th></tr></thead><tbody>${rows.map(([n, s]) => `<tr class="${/قبلك/.test(n) ? 'hit' : ''}"><td>${esc(n)}</td><td class="num">${pct(s['أعطال_التُقطت_تلقائياً'])}</td><td class="num">${pct(s['الإنذار_الكاذب'])}</td><td class="num">${pct(s['التعويض_الخاطئ'])}</td></tr>`).join('')}</tbody></table></div>`;
    }
    function causeTable(rows) {
      return `<div class="dt-scroll"><table class="data-table mv-table"><thead><tr><th>السبب</th><th class="num">Precision</th><th class="num">Recall</th><th class="num">عدد الحالات</th></tr></thead><tbody>${rows.map((c) => `<tr><td>${esc(c['السبب'])}</td><td class="num">${pct(c.precision)}</td><td class="num">${pct(c.recall)}</td><td class="num">${ar(c['عدد_الحالات'])}</td></tr>`).join('')}</tbody></table></div>`;
    }

    // On a phone the verdict sits below the sliders: a small bar at the bottom keeps it in sight while you drag.
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => $('#mini').classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top > 0)).observe($('.mv-decision'));
    const fromRoom = sessionStorage.getItem('qablak-model-case');
    sessionStorage.removeItem('qablak-model-case');
    loadModel().then((QM) => {
      M = QM; D = window.QABLAK_MODEL_DATA;
      const K = M.card, sm = D.summary;
      $('#mv-id').textContent = K.id;
      const systems = Object.keys(M.sources).filter((k) => k !== 'ctx').length;
      $('#facts').innerHTML = [
        [ar(K.trees), 'شجرة قرار'],
        [ar(K.features), 'قراءة من الشبكة'],
        [ar(K.classes), 'أسباب يفرّق بينها'],
        [ar(K.trainRows / 1000), 'ألف حالة تدرّب عليها'],
        [ar(K.msPerDecision, decs(K.msPerDecision)), 'ملّي ثانية', 'للقرار الواحد، داخل بيئة المشغّل'],
      ].map(([n, u, sub]) => `<div><b class="num">${n}</b><span class="u">${u}</span>${sub ? `<span class="s">${esc(sub)}</span>` : ''}</div>`).join('');
      const learned = '<span class="tag auto">يتعلّم من البيانات</span>', rule = '<span class="tag rule">قاعدة من المشغّل</span>';
      $('#steps').innerHTML = [
        ['يقرأ', `${ar(K.features)} قراءة من ${ar(systems)} أنظمة.`, learned],
        ['يوزن', `${ar(K.trees)} شجرة تقيّم كل سبب.`, learned],
        ['يحسب', 'نسبة ثقة لكل سبب.', learned],
        ['يتأكد', `ثقته دون ${ar(Math.round(M.tau * 100))}٪؟ يروح لشخص.`, rule],
        ['يتصرف', 'الوكيل، أو مدير الشبكة، أو موظف.', rule],
      ].map(([t, d, g], k) => `<li class="${k < 3 ? 'learned' : 'rule'}">${g}<b><span class="n num">${ar(k + 1)}</span>${t}</b><p>${d}</p></li>`).join('');
      $('#gate').textContent = `أي قرار خلل من المشغّل ثقته أقل من ${ar(Math.round(M.tau * 100))}٪ ما يتنفّذ، ويروح لمراجعة بشرية.`;

      const pres = $('#presets');
      pres.innerHTML = '';
      const add = (label, readings, t, cls) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'mv-chip' + (cls ? ' ' + cls : ''); b.textContent = label; b.addEventListener('click', () => load(readings, t, b)); pres.appendChild(b); return b; };
      const ROOM = 'في غرفة العمليات';
      const room = {
        speed: add('حالة خالد', D.khaled, `خلل ملف الباقة (حالة خالد ${ROOM})`, 'kh'),
        zone: D.room && D.room.zone ? add('حالة المركز المالي', D.room.zone, `ازدحام (حالة المركز المالي ${ROOM})`, 'kh') : null,
        outage: D.room && D.room.outage ? add('حالة النرجس', D.room.outage, `انقطاع (حالة النرجس ${ROOM})`, 'kh') : null,
      };
      const seen = {};
      D.cases.forEach((c) => {
        if (seen[c.truth] || c.readings.applied_ambr_mbps == null) return;
        if (M.decide(c.readings).cause !== c.truth) return;
        seen[c.truth] = 1;
        add(c.truth, c.readings, c.truth);
      });
      const start = fromRoom && room[fromRoom] ? fromRoom : 'speed';
      room[start].click();
      // Arriving from the room: land on the live verdict. After load, or the reload's scroll restoration undoes it.
      if (fromRoom && room[fromRoom]) {
        const land = () => requestAnimationFrame(() => $('#live').scrollIntoView({ block: 'start' }));
        if (document.readyState === 'complete') land(); else window.addEventListener('load', land, { once: true });
      }

      // what it learned from: shares come from the test set's cause counts (same mix as training)
      const mix = sm.perCause.slice().sort((a, b) => b['عدد_الحالات'] - a['عدد_الحالات']).map((c) => `${esc(c['السبب'])} ${share(c['عدد_الحالات'] / sm.test)}`).join('، ');
      $('#train').innerHTML = [
        `${ar(K.trainRows / 1000)} ألف حالة محاكاة بنفس شكل سجلات المشغّل. كل حالة مشترك سرعته نزلت ثلاث نوافذ متتالية.`,
        `توزيع الأسباب: ${mix}.`,
        'فيها عيوب البيانات الحقيقية عن قصد: قراءة ملف باقة ناقصة أو قديمة، عداد باقة متأخر، انقطاع بدون إنذار، وبرج مشغول لكنه سليم.',
      ].map((t) => `<li>${t}</li>`).join('');

      $('#t-test').innerHTML = table(sm.test_rows);
      $('#t-shift').innerHTML = table(sm.shift_rows);
      $('#t-cause').innerHTML = causeTable(sm.perCause);
      $('#limit').innerHTML = `<b>${esc(sm.note)}</b> <span>تدريب على ${ar(sm.train / 1000)} ألف حالة، واختبار على ${ar(sm.test / 1000)} ألف حالة ما شافها النموذج.</span>`;

      const ours = (rows) => (rows.find(([n]) => /قبلك/.test(n)) || [0, {}])[1]['التعويض_الخاطئ'];
      $('#limits').innerHTML = [
        'البيانات محاكاة، والأرقام سقف أعلى. الدقة الحقيقية تنقاس على بيانات المشغّل في مرحلة «القراءة فقط».',
        `على بيانات تختلف عن التدريب، التعويض الخاطئ يرتفع من ${pct(ours(sm.test_rows))} إلى ${pct(ours(sm.shift_rows))}. لذلك يبدأ بنوع إجراء واحد وبسقف تعويض.`,
        'غرفة العمليات عرض مكتوب لثلاث حالات. النموذج يشتغل فعلياً على قراءات كل حالة ويعرض قراره، وهنا تقدر تغيّر القراءات بنفسك.',
        'النقل لمشغّل حقيقي يحتاج إعادة تدريب على بياناته. الخوارزمية والواجهة نفسها.',
      ].map((t) => `<li>${t}</li>`).join('');
    }).catch(() => { $('#presets').innerHTML = '<span class="mv-wait">ما قدر يحمّل النموذج. حدّث الصفحة.</span>'; });
  }

  // ---------------- the war room ----------------
  const FOCUS_LABELS = ['النرجس', 'المركز المالي', 'العليا', 'البطحاء', 'السلي', 'الملقا', 'الروضة', 'الملز', 'الشفا', 'الدرعية', 'النسيم', 'طويق'];
  // ---------------- the base map: Riyadh's real roads ----------------
  // Motorways, main roads and wadis from OpenStreetMap (site/riyadh.js), drawn in the demo's own ink.
  function basemap() {
    const R = window.RIYADH || {};
    const p = (k, c) => (R[k] ? `<path class="${c}" d="${R[k]}"/>` : '');
    return `<g class="base" aria-hidden="true">${p('wadi', 'wadi')}${p('hanifa', 'hanifa')}${p('secondary', 'rd sec')}${p('link', 'rd link')}`
      + `${p('primary', 'rd-case pri')}${p('motor', 'rd-case mot')}${p('primary', 'rd pri')}${p('motor', 'rd mot')}</g>`;
  }
  function mix(a, b, t) {
    t = Math.max(0, Math.min(1, t));
    const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
    return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }
  function cellColor(id, m) {
    const c = S.CELLS[id];
    if (c.fault === 0) return '#f3eee4';
    const sc = S.score(S.throughput(id, m));
    if (sc >= 72) return mix('#aaa294', '#5a5348', S.load(id, m));
    if (sc >= 50) return mix('#d08a5c', '#c4643a', (72 - sc) / 22);
    return mix('#de5444', '#c22e21', (50 - sc) / 50);
  }
  const CASE_ICON = { speed: 'pulse', zone: 'users', outage: 'cut' };

  function warRoom() {
    document.title = 'قبلك | غرفة العمليات';
    document.body.classList.add('room');
    const phoneLink = location.origin + location.pathname + location.search + '#phone';
    app.innerHTML = `<div class="room">
      <header class="formhead">
        ${MARK}
        <div class="who"><b>غرفة عمليات سما للاتصالات</b>مشغّل افتراضي · بيانات محاكاة</div>
        <button class="navlink" id="back">${ic('right')}القصة</button>
        <a class="navlink" href="#how">${ic('table')}كيف يشتغل</a>
        <a class="navlink" href="#model">${ic('chart')}نموذج قبلك</a>
        <div class="grow"></div>
        <div class="watch">
          <span class="chip live"><span class="dot"></span>يراقب ${ar(S.N)} مشترك و${ar(S.CELLS.length)} برج</span>
          <span class="chip" id="ignored"></span>
          <span class="chip" id="phones" hidden></span>
        </div>
        <div class="saved" aria-live="polite"><b class="num" id="saved">٠</b><span>مكالمة شكوى<br>انمنعت اليوم</span></div>
        <div class="time"><div class="t num" id="clock"></div><div class="d">${esc(S.state.day)} · الرياض</div></div>
      </header>
      <div class="main">
        <section class="panel mapp" aria-labelledby="h-map">
          <div class="ph"><h2 id="h-map">الشبكة الحين <span class="mono">${ar(S.CELLS.length)} برج</span></h2><small>كل نقطة برج، ولونها من سرعة المشتركين عليه</small></div>
          <div class="map" id="map"></div>
          <div class="sheet" id="sheet" hidden></div>
        </section>
        <section class="panel" aria-labelledby="h-agent">
          <div class="ph"><h2 id="h-agent">أوامر العمل</h2><small>الوكيل يعبّيها بنفسه</small></div>
          <div class="feed" id="feed" aria-live="polite"></div>
        </section>
        <section class="panel side" aria-labelledby="h-phone">
          <div class="ph"><h2 id="h-phone">نسخة العميل</h2><small>جوال خالد</small></div>
          <div class="device"><div class="screen" id="mock"></div></div>
          <div class="qr"><div class="code" id="qr"></div><p><b>امسح وصِر خالد</b>رسائل الوكيل توصل جوالك مباشرة، وتقدر ترد.</p></div>
        </section>
      </div>
      <footer class="bottom">
        <div class="results" id="kpis"></div>
        <div class="ctl" role="group" aria-label="أزرار المقدّم">
          <button class="key" data-k="1"><kbd>1</kbd>سرعة عميل</button>
          <button class="key" data-k="2"><kbd>2</kbd>مكان دوام</button>
          <button class="key" data-k="3"><kbd>3</kbd>انقطاع حي</button>
          <button class="key" data-k="p" id="pause"></button>
          <button class="key go" data-k="r"><kbd>R</kbd>من جديد</button>
        </div>
      </footer>
    </div>`;
    $('#back').addEventListener('click', () => { location.hash = ''; });

    // Map.
    const s = S.HEX;
    const labels = FOCUS_LABELS.map((n) => { const d = S.DISTRICTS.find((x) => x[0] === n); const p = S.KM(d[1], d[2]); return `<text class="lbl" data-d="${n}" x="${p[0].toFixed(2)}" y="${(p[1] + 0.35).toFixed(2)}" text-anchor="middle">${n}</text>`; }).join('');
    $('#map').innerHTML = `<svg viewBox="-1.5 -1.5 ${S.W + 3} ${S.H + 3}" role="img" aria-label="خريطة تجربة الشبكة في الرياض">
      ${basemap()}
      <g id="hexes">${S.CELLS.map((c) => `<circle class="hex" data-id="${c.id}" cx="${c.x.toFixed(2)}" cy="${c.y.toFixed(2)}" r=".46"/>`).join('')}</g>
      ${labels}
      <g class="me" id="me"><circle class="ring" r=".8"/><circle class="pin" r=".38"/><g class="tagme" transform="translate(1.05,-.55)"><rect width="2.5" height="1.3" rx=".65"/><text x="1.25" y=".93" text-anchor="middle">خالد</text></g></g>
    </svg>
    <div class="legend"><span><i style="background:#827a6e"></i>سليم</span><span><i style="background:#c4643a"></i>ضغط</span><span><i style="background:#c8352a"></i>سيئ</span><span><i style="background:#f3eee4;box-shadow:inset 0 0 0 1.5px #c8352a"></i>متوقف</span></div>
    <a class="osm" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" dir="ltr">© OpenStreetMap</a>`;
    const polys = Array.from(document.querySelectorAll('#hexes .hex'));

    // Phone mock and QR.
    const mock = Phone($('#mock'), { solo: false, onReply: (r) => A.reply(r) });
    if (window.qrcode) {
      const q = window.qrcode(0, 'M'); q.addData(phoneLink); q.make();
      const n = q.getModuleCount(); let d = '';
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + 1} ${r + 1}h1v1h-1z`;
      $('#qr').innerHTML = `<a href="${esc(phoneLink)}" target="_blank" rel="noopener" aria-label="افتح جوال خالد"><svg viewBox="0 0 ${n + 2} ${n + 2}" shape-rendering="crispEdges"><rect width="${n + 2}" height="${n + 2}" fill="#fff"/><path d="${d}" fill="#1f1b16"/></svg></a>`;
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
    const stamped = {};
    const since = {};
    let sheetFor = null;
    function spark() {
      const days = [0.62, 0.6, 0.64, 0.3, 0.28, 0.66, 0.63, 0.98, 1.12, 1.18, 0.34, 0.31, 1.2, 1.25];
      const w = 300, h = 34;
      const pts = days.map((v, i) => `${(i / (days.length - 1) * w).toFixed(1)},${(h - 3 - v / 1.3 * (h - 6)).toFixed(1)}`).join(' ');
      const lim = (h - 3 - 1 / 1.3 * (h - 6)).toFixed(1);
      return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="الزحمة اليومية آخر أسبوعين، تتجاوز الحد أيام الدوام"><line x1="0" x2="${w}" y1="${lim}" y2="${lim}" stroke="#c8352a" stroke-dasharray="3 3" stroke-width="1"/><polyline points="${pts}" fill="none" stroke="#1f1b16" stroke-width="2"/></svg>`;
    }
    function stepHtml(c, st, i) {
      const isNew = i >= (seenSteps[c.id] || 0);
      let extra = '';
      if (st.spark) extra += spark();
      if (st.brief) extra += `<dl class="brief">${st.brief.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
      if (st.table) extra += `<table class="rank"><tr><th>المنطقة</th><th>إنذارات</th><th>مهددين</th><th>ريال/سنة</th></tr>${st.table.map((r, k) => `<tr class="${k === 0 ? 'first' : ''}"><td>${ar(k + 1)}. ${r[0]}</td><td class="num">${ar(r[1])}</td><td class="num">${ar(r[2])}</td><td class="num ${k === 0 ? 'r' : ''}">${ar(r[3])}</td></tr>`).join('')}</table>`;
      if (st.model) extra += `<a class="model-link" href="#model" data-model="${st.model}">شوف كيف قرّر ${ic('left')}</a>`;
      const tag = st.model ? '<span class="tag auto">نموذج قبلك</span>' : st.tag ? `<span class="tag">${st.tag}</span>` : st.auto ? '<span class="tag auto">ينفّذ بنفسه</span>' : st.approval ? '<span class="tag ask">يحتاج موافقة</span>' : '';
      return `<li class="${isNew && !reduced ? 'new' : ''}"><span class="ph-chip ph-${st.phase}">${st.phase}</span><div class="${st.strong ? 'strong' : ''}">${esc(st.text)}${tag}${extra}</div></li>`;
    }
    function renderFeed() {
      const feed = $('#feed');
      if (!A.cases.length) {
        feed.innerHTML = `<div class="empty"><b>كل شي طبيعي</b>الوكيل يقرأ تجربة كل مشترك وكل برج كل دقيقة، ويتجاهل التذبذب العادي. اضغط <kbd>١</kbd> أو <kbd>٢</kbd> أو <kbd>٣</kbd>: كل زر يخرّب شي في الشبكة بس، والوكيل لازم يلقاه بنفسه.</div>`;
        return;
      }
      feed.innerHTML = A.cases.map((c) => {
        const done = c.status === 'done' && !c.flow;
        const cls = done ? 'done' : c.status === 'await' ? 'wait' : 'live';
        const when = clock(c.start) + (c.end != null ? ` ← ${clock(c.end)}` : '');
        const tone = done ? 'done' : c.status === 'await' ? 'wait' : 'live';
        const head = `<header class="ch"><h3><span class="tone ${tone}">${ic(done ? 'check' : c.approval ? 'hand' : CASE_ICON[c.kind] || 'alert')}</span><span>${esc(c.title)}${c.handoff ? `<span class="tag staff">${ic('users')}عند موظف</span>` : ''}${reached[c.id] ? `<span class="reached">${ic('check')}وصلت خالد قبل ما يتصل</span>` : ''}</span><small class="num">${when}</small></h3><div class="where"><span>${esc(c.place)} · <span class="ref">${c.ref}</span></span><button class="data-btn${sheetFor === c.id ? ' on' : ''}" data-data="${c.id}" aria-pressed="${sheetFor === c.id}">${ic('table')}البيانات</button></div>${!done && c.steps[0] ? `<p class="det"><span class="ph-chip ph-${c.steps[0].phase}">${c.steps[0].phase}</span><span>${esc(c.steps[0].text)}</span></p>` : ''}</header>`;
        if (done && !open[c.id]) {
          seenSteps[c.id] = c.steps.length;
          const land = !stamped[c.id] && !reduced ? ' landing' : ''; stamped[c.id] = 1;
          return `<article class="case done${land}" data-open="${c.id}" title="اضغط لعرض الخطوات">${head}<div class="done-line">${esc(c.summary)}</div></article>`;
        }
        let tail = '';
        if (c.approval && !since[c.id]) since[c.id] = Date.now();
        if (c.approval) tail = `<div class="approve"><p><b>يحتاج موافقة ${esc(c.approval.who)}.</b> ${esc(c.approval.why)}</p><div class="row"><button class="btn go-approve" data-approve="${c.id}">${ic('check')}وافق <kbd>A</kbd></button><button class="btn ghost" data-approve="${c.id}" data-later="1">أراجعها بعدين</button><span class="wait-t" data-since="${c.id}"></span></div></div>`;
        if (c.waitingFix) tail = `<div class="approve field-fix"><p>الفريق الميداني يصلّح الكيبل، والوكيل يتابع البلاغ.</p><div class="row"><button class="btn" data-fix="${c.id}">رجعت الخدمة <kbd>F</kbd></button></div></div>`;
        if (c.summary && !c.flow) tail = `<div class="done-line">${esc(c.summary)}</div>`;
        const html = `<article class="case ${cls}" ${done ? `data-open="${c.id}"` : ''}>${head}<ul class="steps">${c.steps.map((st, i) => (i === 0 ? '' : stepHtml(c, st, i))).join('')}</ul>${tail}</article>`;
        seenSteps[c.id] = c.steps.length;
        return html;
      }).join('');
      const live = feed.querySelector('.case.live, .case.wait');
      feed.classList.toggle('has-live', !!live);
      if (live) { const last = live.querySelector('.approve') || live.querySelector('.steps li:last-child'); if (last) last.scrollIntoView({ block: 'end' }); }
    }
    $('#feed').addEventListener('click', (e) => {
      // «شوف كيف قرّر»: #model opens on this case's readings. The router matches the hash exactly, so the case rides in sessionStorage.
      const ml = e.target.closest('[data-model]');
      if (ml) { e.stopPropagation(); sessionStorage.setItem('qablak-model-case', ml.dataset.model); return; }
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
        <a class="navlink" href="#how">كيف يشتغل</a><button class="x" data-close aria-label="سكّر البيانات">${ic('close')}</button></div>
        <div class="sheet-body">${tables.map(dataTable).join('')}</div>`;
      // On a phone the sheet covers the screen; a panel with backdrop-filter would trap a fixed child, so it moves to <body>.
      const host = matchMedia('(max-width: 820px)').matches ? document.body : $('.mapp');
      if (sh.parentNode !== host) host.appendChild(sh);
      sh.hidden = false;
      sh.scrollTop = 0;
      renderFeed();
    }
    $('#sheet').addEventListener('click', (e) => { if (e.target.closest('[data-close]')) toggleSheet(sheetFor); });

    let shownCalls = 0, callAnim = 0;
    function setSaved(v) {
      const el = $('#saved'), box = $('.saved');
      if (v === shownCalls) { el.textContent = ar(v); return; }
      const from = shownCalls; shownCalls = v;
      cancelAnimationFrame(callAnim);
      box.classList.remove('bump'); void box.offsetWidth; if (v > from) box.classList.add('bump');
      if (reduced) { el.textContent = ar(v); return; }
      const t0 = performance.now();
      const f = (t) => { const p = Math.min(1, (t - t0) / 1200), e = 1 - Math.pow(1 - p, 3); el.textContent = ar(Math.round(from + (v - from) * e)); if (p < 1) callAnim = requestAnimationFrame(f); };
      callAnim = requestAnimationFrame(f);
    }
    function renderKpis() {
      const k = A.kpi;
      setSaved(k.calls || 0);
      const avg = k.minutes.length ? Math.round(k.minutes.reduce((a, b) => a + b, 0) / k.minutes.length) : 0;
      if (!k.minutes.length) { $('#kpis').innerHTML = `<span class="lead">النتيجة</span><span class="wait-r">تبان هنا أول ما تنحل أول حالة.</span><span class="note-a">تقديرات بافتراضات معلنة، والشبكة والمشتركين محاكاة.</span>`; return; }
      const parts = [
        [k.calls, 'مكالمة شكوى ما صارت', 1], [k.kept, 'عميل باقي', 0], [k.revenue, 'ريال محمي سنوياً', 0],
        [avg, 'دقيقة من الرصد للحل', 0],
      ].filter((x) => x[0] > 0).map(([v, l, a]) => `<span class="r${a ? ' hot' : ''}"><b class="num">${ar(v)}</b>${l}</span>`).join(' ');
      $('#kpis').innerHTML = `<span class="lead">النتيجة</span> ${parts} `
        + `<span class="note-a">تقديرات بافتراضات معلنة: ${ar(A.CALL_RATE * 100)}٪ من المتأثرين يتصلون عادة، و${ar(A.SAVE_RATE * 100)}٪ من المهددين بالترك يبقون بعد الحل، ومتوسط إيراد المشترك ${ar(S.avgArpu())} ريال شهرياً. الشبكة والمشتركين محاكاة.</span>`;
    }
    function renderControls() {
      document.querySelectorAll('.ctl [data-k]').forEach((b) => {
        const k = b.dataset.k;
        if (k === '1') b.disabled = A.busy.speed;
        if (k === '2') b.disabled = A.busy.zone;
        if (k === '3') b.disabled = A.busy.outage;
        // pressed while another case runs: it waits its turn
        const q = /^[123]$/.test(k) && A.queue.includes(+k);
        b.classList.toggle('queued', q);
        b.title = q ? 'بالدور: يبدأ أول ما تخلص الحالة الحالية' : '';
      });
      $('#pause').innerHTML = S.state.paused ? `${ic('play')}شغّل الوقت` : `${ic('pause')}أوقف الوقت`;
    }
    function act(k) {
      if (k === '1' || k === '2' || k === '3') A.trigger(+k);
      if (k === 'p') { S.state.paused = !S.state.paused; renderControls(); }
      if (k === 'r') { S.reset(); A.reset(); mock.clear(); Object.keys(reached).forEach((x) => delete reached[x]); Object.keys(stamped).forEach((x) => delete stamped[x]); Object.keys(since).forEach((x) => delete since[x]); held.clear(); prevFocus = new Set(); B.send({ type: 'reset' }); if (sheetFor) toggleSheet(sheetFor); }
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
    // When a case closes, its cells don't all snap back at once: they heal one by one, outward from the middle.
    const held = new Map();
    let prevFocus = new Set();
    const toArabic = (t) => String(t).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
    function draw() {
      const m = S.state.minute, now = performance.now();
      const focus = focusCells();
      const freed = [...prevFocus].filter((i) => !focus.has(i) && !held.has(i));
      if (freed.length && !reduced) {
        const cx = freed.reduce((a, i) => a + S.CELLS[i].x, 0) / freed.length, cy = freed.reduce((a, i) => a + S.CELLS[i].y, 0) / freed.length;
        freed.sort((a, b) => Math.hypot(S.CELLS[a].x - cx, S.CELLS[a].y - cy) - Math.hypot(S.CELLS[b].x - cx, S.CELLS[b].y - cy));
        const step = Math.min(170, 2400 / freed.length);
        freed.forEach((i, k) => held.set(i, { fill: polys[i].getAttribute('fill'), down: polys[i].classList.contains('down'), until: now + 300 + k * step }));
      }
      prevFocus = focus;
      polys.forEach((p, i) => {
        const h = held.get(i);
        if (h && now < h.until) { p.setAttribute('fill', h.fill); p.classList.add('focus'); p.classList.toggle('down', h.down); return; }
        if (h) { held.delete(i); p.classList.add('healed'); setTimeout(() => p.classList.remove('healed'), 1100); }
        p.setAttribute('fill', cellColor(i, m)); p.classList.toggle('focus', focus.has(i)); p.classList.toggle('down', S.CELLS[i].fault === 0);
      });
      $('#map').classList.toggle('focusing', focus.size > 0 || held.size > 0);
      document.querySelectorAll('.wait-t').forEach((el) => {
        const t = Math.floor((Date.now() - (since[el.dataset.since] || Date.now())) / 1000);
        el.textContent = `بانتظار موافقتك من ${toArabic(Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'))}`;
      });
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
    // One calm pace for the whole room: a network minute every two seconds, so the clock reads like a clock
    // and the agent's minutes stay realistic. The screen still redraws every 200 ms.
    let sub = 0;
    setInterval(() => {
      if (++sub % 10 === 0) {
        if (!S.state.paused) S.state.minute = (S.state.minute + 1) % 1440;
        A.tick(S.state.minute);
      }
      draw();
    }, 200);
    renderFeed(); renderKpis(); renderControls(); draw();
    // The decision model loads quietly once the room is up; case 1 quotes its verdict when it's there.
    setTimeout(() => loadModel().catch(() => {}), 1500);
    if (sessionStorage.getItem('qablak-arrive')) {
      sessionStorage.removeItem('qablak-arrive');
      $('#map').style.viewTransitionName = 'map';
      setTimeout(() => { $('#map').style.viewTransitionName = ''; }, 1200);
      const q = new URLSearchParams(location.search); q.delete('enter');
      history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + '#room');
    }
  }

  if (location.hash !== '#phone') ambient();
  if (location.hash === '#phone') phoneView();
  else if (location.hash === '#how') howView();
  else if (location.hash === '#model') modelView();
  else if (location.hash === '#vision') visionView();
  else if (location.hash === '#room') warRoom();
  else story();
  window.addEventListener('hashchange', () => location.reload());
})();
