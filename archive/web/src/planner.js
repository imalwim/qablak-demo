/* ===== Planner: the home network plan, computed from the flat's rooms =====
   Ejar's unified lease records the unit type, floor, room types with counts and AC units, but no floor plan
   and no area. So the demo keeps one approximate plan per layout, matched to those room counts, and the
   tenant can replace it with a photo of the real plan (read by Claude when the viewer allows it).
   Wi-Fi model (5 GHz, illustrative): RSSI = P0 - 10·n·log10(d) - wall losses. Walls come from the room map,
   so a handmade plan and an uploaded one are treated the same way. */
const Planner = (() => {
  const G = 0.5;          // room map grid (m)
  const CELL = 0.25;      // heatmap grid (m)
  const P0 = -31;         // dBm at 1 m
  const N = 2.2;          // path-loss exponent before walls
  const DB = { wall: 8, wet: 11, ext: 16 };
  const FULL = -67;       // enough for full speed on most plans
  const GOOD = -60;
  const WEAK = -74;
  const TIERS = [100, 300, 500, 1000];

  const NAMES = {
    majlis: ['مجلس', 'Majlis', 'المجلس', 'the majlis'],
    living: ['صالة', 'Living', 'الصالة', 'the living room'],
    kitchen: ['مطبخ', 'Kitchen', 'المطبخ', 'the kitchen'],
    master: ['النوم الرئيسية', 'Main bed', 'غرفة النوم الرئيسية', 'the main bedroom'],
    bed: ['نوم', 'Bed', 'غرفة النوم', 'bedroom'],
    bath: ['حمام', 'Bath', 'دورة المياه', 'the bathroom'],
    wc: ['حمام', 'WC', 'دورة مياه الضيوف', 'the guest WC'],
    entry: ['مدخل', 'Entry', 'المدخل', 'the entrance'],
    corridor: ['ممر', 'Hall', 'الممر', 'the hallway'],
    maid: ['غرفة خادمة', 'Maid', 'غرفة الخادمة', 'the maid’s room'],
    room: ['غرفة', 'Room', 'الغرفة', 'the room'],
  };
  const WET = new Set(['bath', 'wc', 'kitchen']);
  const WEIGHT = { bath: 0.3, wc: 0.3, kitchen: 0.6, entry: 0.5, corridor: 0.5 };
  const NO_ROUTER = new Set(['bath', 'wc', 'kitchen']);
  const AR_DIGITS = (n) => String(n); // the demo writes Latin digits in Arabic, like the rest of the app

  // ---------- Layouts (metres, origin top-left; the front door is on the bottom edge) ----------
  const R = (k, x, y, w, h, n) => ({ k, x, y, w, h, ...(n ? { n } : {}) });
  const LAYOUTS = {
    A: {
      W: 16, H: 11,
      rooms: [R('master', 0, 0, 6, 6), R('majlis', 0, 6, 6, 5), R('bath', 6, 0, 4.5, 2.5), R('living', 6, 2.5, 4.5, 5.5), R('entry', 6, 8, 2.5, 3),
        R('wc', 8.5, 8, 2, 3), R('bed', 10.5, 0, 5.5, 3.5, 3), R('bed', 10.5, 3.5, 5.5, 3.5, 2), R('kitchen', 10.5, 7, 5.5, 4)],
      doors: [[4, 3], [4, 1], [3, 0], [3, 2], [3, 6], [3, 7], [3, 5], [3, 8, 'open']],
      front: [6.5, 11, 7.5, 11],
      outlet: { x: 8.1, y: 10.6 },
    },
    B: {
      W: 12, H: 9,
      rooms: [R('master', 0, 0, 4.5, 4.5), R('bed', 0, 4.5, 4.5, 4.5, 2), R('living', 4.5, 0, 4.5, 6), R('bath', 9, 0, 3, 3), R('kitchen', 9, 3, 3, 3),
        R('majlis', 7, 6, 5, 3), R('entry', 4.5, 6, 2.5, 3)],
      doors: [[2, 0], [2, 1], [2, 3], [2, 4], [6, 2], [6, 5]],
      front: [5, 9, 6, 9],
      outlet: { x: 6.6, y: 8.6 },
    },
    C: {
      W: 17, H: 13,
      rooms: [R('bed', 0, 0, 4.5, 4.5, 2), R('bed', 4.5, 0, 4.5, 4.5, 3), R('bath', 9, 0, 3, 4.5), R('master', 12, 0, 5, 6), R('corridor', 0, 4.5, 12, 2),
        R('bed', 0, 6.5, 4.5, 4, 4), R('living', 4.5, 6.5, 7.5, 4), R('majlis', 12, 6, 5, 7), R('maid', 0, 10.5, 4.5, 2.5), R('entry', 4.5, 10.5, 3, 2.5), R('kitchen', 7.5, 10.5, 4.5, 2.5)],
      doors: [[4, 0], [4, 1], [4, 2], [4, 3], [4, 6, 'open'], [4, 5], [6, 7], [9, 6], [6, 10, 'open'], [9, 8]],
      front: [5.5, 13, 6.5, 13],
      outlet: { x: 7.1, y: 12.6 },
    },
  };
  // What Ejar's lease says about each layout (room types and counts, AC units)
  const EJAR = {
    A: { rooms: [['bedroom', 3], ['majlis', 1], ['living', 1], ['kitchen', 1], ['bath', 2]], acs: 6 },
    B: { rooms: [['bedroom', 2], ['majlis', 1], ['living', 1], ['kitchen', 1], ['bath', 1]], acs: 4 },
    C: { rooms: [['bedroom', 4], ['majlis', 1], ['living', 1], ['kitchen', 1], ['bath', 1], ['maid', 1]], acs: 8 },
  };
  // [singular, plural (3-10), dual] in Arabic; [singular, plural] in English
  const EJAR_NAMES = { bedroom: [['غرفة نوم', 'غرف نوم', 'غرفتين نوم'], ['bedroom', 'bedrooms']], majlis: [['مجلس'], ['majlis']], living: [['صالة'], ['living room']], kitchen: [['مطبخ'], ['kitchen']], bath: [['دورة مياه', 'دورات مياه', 'دورتين مياه'], ['bathroom', 'bathrooms']], maid: [['غرفة خادمة'], ['maid’s room']] };
  function ejarRooms(layoutId, lang) {
    const e = EJAR[layoutId] || EJAR.A;
    return e.rooms.map(([k, n]) => {
      const [ar, en] = EJAR_NAMES[k];
      if (lang === 'ar') return n === 1 ? ar[0] : n === 2 ? ar[2] || ar[0] : `${n} ${ar[1] || ar[0]}`;
      return n === 1 ? en[0] : `${n} ${en[1] || en[0]}`;
    });
  }

  function roomName(r, lang, long) {
    if (r.name) return r.name;
    const nm = NAMES[r.k] || NAMES.room;
    if (r.k === 'bed') {
      if (lang === 'ar') return long ? `غرفة النوم ${AR_DIGITS(r.n || '')}`.trim() : `نوم ${AR_DIGITS(r.n || '')}`.trim();
      return long ? `bedroom ${r.n || ''}`.trim() : `Bed ${r.n || ''}`.trim();
    }
    return lang === 'ar' ? nm[long ? 2 : 0] : nm[long ? 3 : 1];
  }

  // ---------- Model: room map, walls, doors ----------
  const cache = new Map();
  function model(spec) {
    const key = spec.key || null;
    if (key && cache.has(key)) return cache.get(key);
    const W = spec.W;
    const H = spec.H;
    const cols = Math.round(W / G);
    const rows = Math.round(H / G);
    const occ = new Int16Array(cols * rows).fill(-1);
    spec.rooms.forEach((r, idx) => {
      for (let j = Math.round(r.y / G); j < Math.round((r.y + r.h) / G); j++) {
        for (let i = Math.round(r.x / G); i < Math.round((r.x + r.w) / G); i++) {
          if (i >= 0 && j >= 0 && i < cols && j < rows) occ[j * cols + i] = idx;
        }
      }
    });
    const at = (i, j) => (i < 0 || j < 0 || i >= cols || j >= rows ? -1 : occ[j * cols + i]);
    // Wall pieces between cells of different rooms
    const pieces = []; // {o:'h'|'v', i, j, a, b}
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i < cols; i++) {
        const a = at(i, j - 1); const b = at(i, j);
        if (a !== b) pieces.push({ o: 'h', i, j, a, b });
      }
    }
    for (let i = 0; i <= cols; i++) {
      for (let j = 0; j < rows; j++) {
        const a = at(i - 1, j); const b = at(i, j);
        if (a !== b) pieces.push({ o: 'v', i, j, a, b });
      }
    }
    // Doors: one metre (two pieces) in the middle of the longest shared run; 'open' removes the whole run
    const pairKey = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
    const runs = {};
    for (const p of pieces) {
      if (p.a < 0 || p.b < 0) continue;
      (runs[pairKey(p.a, p.b)] = runs[pairKey(p.a, p.b)] || []).push(p);
    }
    let doors = spec.doors;
    if (!doors) doors = autoDoors(spec.rooms, runs, pairKey);
    const removed = new Set();
    const doorSegs = [];
    for (const [a, b, kind] of doors) {
      const list = runs[pairKey(a, b)];
      if (!list || !list.length) continue;
      // contiguous runs on one line
      list.sort((p, q) => (p.o < q.o ? -1 : p.o > q.o ? 1 : p.o === 'h' ? (p.j - q.j || p.i - q.i) : (p.i - q.i || p.j - q.j)));
      const groups = [];
      for (const p of list) {
        const g = groups[groups.length - 1];
        const last = g && g[g.length - 1];
        if (last && last.o === p.o && ((p.o === 'h' && last.j === p.j && last.i + 1 === p.i) || (p.o === 'v' && last.i === p.i && last.j + 1 === p.j))) g.push(p);
        else groups.push([p]);
      }
      groups.sort((x, y) => y.length - x.length);
      const g = groups[0];
      let chosen = g;
      if (kind !== 'open') {
        const mid = Math.floor((g.length - 2) / 2);
        chosen = g.length <= 2 ? g : g.slice(Math.max(0, mid), Math.max(0, mid) + 2);
      }
      chosen.forEach((p) => removed.add(p));
      const f = chosen[0]; const l = chosen[chosen.length - 1];
      doorSegs.push(f.o === 'h' ? [f.i * G, f.j * G, (l.i + 1) * G, f.j * G] : [f.i * G, f.j * G, f.i * G, (l.j + 1) * G]);
    }
    // Merge pieces into wall segments
    const wetOf = (p) => (p.a >= 0 && WET.has(spec.rooms[p.a].k)) || (p.b >= 0 && WET.has(spec.rooms[p.b].k));
    const walls = [];
    const kept = pieces.filter((p) => !removed.has(p)).map((p) => ({ ...p, ext: p.a < 0 || p.b < 0, wet: wetOf(p) }));
    const hs = kept.filter((p) => p.o === 'h').sort((p, q) => p.j - q.j || p.i - q.i);
    const vs = kept.filter((p) => p.o === 'v').sort((p, q) => p.i - q.i || p.j - q.j);
    let cur = null;
    for (const p of hs) {
      const db = p.ext ? DB.ext : p.wet ? DB.wet : DB.wall;
      if (cur && cur.o === 'h' && cur.j === p.j && cur.i2 === p.i && cur.db === db && cur.ext === p.ext) { cur.i2 = p.i + 1; continue; }
      if (cur) walls.push(cur);
      cur = { o: 'h', j: p.j, i1: p.i, i2: p.i + 1, db, ext: p.ext };
    }
    if (cur) walls.push(cur);
    cur = null;
    for (const p of vs) {
      const db = p.ext ? DB.ext : p.wet ? DB.wet : DB.wall;
      if (cur && cur.o === 'v' && cur.i === p.i && cur.j2 === p.j && cur.db === db && cur.ext === p.ext) { cur.j2 = p.j + 1; continue; }
      if (cur) walls.push(cur);
      cur = { o: 'v', i: p.i, j1: p.j, j2: p.j + 1, db, ext: p.ext };
    }
    if (cur) walls.push(cur);
    const segs = walls.map((w) => (w.o === 'h'
      ? { h: true, c: w.j * G, a: w.i1 * G, b: w.i2 * G, db: w.db, ext: w.ext }
      : { h: false, c: w.i * G, a: w.j1 * G, b: w.j2 * G, db: w.db, ext: w.ext }));
    // Heatmap cells inside the flat
    const hc = Math.round(W / CELL);
    const hr = Math.round(H / CELL);
    const inside = new Int16Array(hc * hr);
    let area = 0;
    for (let j = 0; j < hr; j++) {
      for (let i = 0; i < hc; i++) {
        const r = at(Math.floor((i * CELL) / G), Math.floor((j * CELL) / G));
        inside[j * hc + i] = r;
        if (r >= 0) area += CELL * CELL;
      }
    }
    const m = { key, W, H, cols, rows, occ, rooms: spec.rooms, segs, doors: doorSegs, front: spec.front || null, outlet: spec.outlet, hc, hr, inside, area, custom: !!spec.custom };
    if (key) cache.set(key, m);
    return m;
  }
  function autoDoors(rooms, runs, pairKey) {
    // Connect every room to the hub rooms it touches, and to its widest neighbour if it touches no hub
    const hub = new Set(['living', 'corridor', 'entry']);
    const out = [];
    const seen = new Set();
    rooms.forEach((r, a) => {
      const neigh = [];
      rooms.forEach((s, b) => {
        if (a === b) return;
        const run = runs[pairKey(a, b)];
        if (run && run.length >= 2) neigh.push({ b, len: run.length, hub: hub.has(s.k) });
      });
      const hubs = neigh.filter((n) => n.hub);
      const pick = hubs.length ? hubs : neigh.sort((x, y) => y.len - x.len).slice(0, 1);
      for (const n of pick) {
        const k = pairKey(a, n.b);
        if (seen.has(k)) continue;
        seen.add(k);
        out.push([a, n.b, hub.has(r.k) && n.hub && n.len >= 4 ? 'open' : undefined]);
      }
    });
    return out;
  }

  // ---------- Signal ----------
  function loss(m, ax, ay, px, py) {
    let db = 0;
    for (const s of m.segs) {
      if (s.h) {
        const c = s.c;
        if ((ay - c) * (py - c) >= 0) continue;
        const x = ax + ((c - ay) / (py - ay)) * (px - ax);
        if (x >= s.a && x <= s.b) db += s.db;
      } else {
        const c = s.c;
        if ((ax - c) * (px - c) >= 0) continue;
        const y = ay + ((c - ax) / (px - ax)) * (py - ay);
        if (y >= s.a && y <= s.b) db += s.db;
      }
    }
    return db;
  }
  function rssiAt(m, ap, px, py) {
    const d = Math.max(0.6, Math.hypot(px - ap.x, py - ap.y));
    return P0 - 10 * N * Math.log10(d) - loss(m, ap.x, ap.y, px, py);
  }
  // Best signal per heatmap cell (step 1 = every cell, 2 = every other cell for the search)
  function field(m, aps, step = 1) {
    const out = new Float32Array(m.hc * m.hr).fill(-120);
    for (let j = 0; j < m.hr; j += step) {
      for (let i = 0; i < m.hc; i += step) {
        const k = j * m.hc + i;
        if (m.inside[k] < 0) continue;
        const px = (i + 0.5) * CELL;
        const py = (j + 0.5) * CELL;
        let best = -120;
        for (const ap of aps) { const v = rssiAt(m, ap, px, py); if (v > best) best = v; }
        out[k] = best;
      }
    }
    return out;
  }
  function score(m, f, step = 1) {
    let tot = 0; let ok = 0; let wTot = 0; let wOk = 0;
    const per = m.rooms.map(() => ({ n: 0, ok: 0, min: 0 }));
    for (let j = 0; j < m.hr; j += step) {
      for (let i = 0; i < m.hc; i += step) {
        const k = j * m.hc + i;
        const r = m.inside[k];
        if (r < 0) continue;
        const v = f[k];
        const w = WEIGHT[m.rooms[r].k] ?? 1;
        tot += 1; wTot += w;
        const good = v >= FULL;
        if (good) { ok += 1; wOk += w; }
        const p = per[r];
        p.n += 1; if (good) p.ok += 1;
        p.min = p.n === 1 ? v : Math.min(p.min, v);
      }
    }
    return { pct: tot ? ok / tot : 0, weighted: wTot ? wOk / wTot : 0, rooms: per.map((p, idx) => ({ idx, pct: p.n ? p.ok / p.n : 0, min: p.min })) };
  }
  function candidates(m) {
    const out = [];
    m.rooms.forEach((r, idx) => {
      if (NO_ROUTER.has(r.k)) return;
      for (let y = r.y + 0.5; y <= r.y + r.h - 0.5 + 1e-6; y += 0.5) {
        for (let x = r.x + 0.5; x <= r.x + r.w - 0.5 + 1e-6; x += 0.5) out.push({ x, y, room: idx });
      }
    });
    return out;
  }
  const cable = (m, p) => Math.round(Math.abs(p.x - m.outlet.x) + Math.abs(p.y - m.outlet.y));
  function roomAt(m, x, y) {
    const i = Math.floor(x / G); const j = Math.floor(y / G);
    if (i < 0 || j < 0 || i >= m.cols || j >= m.rows) return -1;
    return m.occ[j * m.cols + i];
  }
  function clampInside(m, x, y) {
    let cx = Math.min(m.W - 0.3, Math.max(0.3, x));
    let cy = Math.min(m.H - 0.3, Math.max(0.3, y));
    if (roomAt(m, cx, cy) >= 0) return { x: cx, y: cy };
    // nearest inside cell centre
    let best = null; let bd = Infinity;
    for (let j = 0; j < m.rows; j++) for (let i = 0; i < m.cols; i++) {
      if (m.occ[j * m.cols + i] < 0) continue;
      const px = (i + 0.5) * G; const py = (j + 0.5) * G;
      const d = (px - cx) ** 2 + (py - cy) ** 2;
      if (d < bd) { bd = d; best = { x: px, y: py }; }
    }
    return best || { x: cx, y: cy };
  }

  // The search: every candidate spot, scored on weighted full-speed coverage, minus a little for a longer cable
  function search(m, fixed = [], needBackhaul = false) {
    const cands = candidates(m);
    const evaluated = [];
    let best = null;
    for (const c of cands) {
      if (needBackhaul && fixed.length && rssiAt(m, fixed[0], c.x, c.y) < -66) continue;
      const f = field(m, [...fixed, c], 2);
      const s = score(m, f, 2);
      const val = s.weighted - (fixed.length ? 0 : cable(m, c) * 0.0018);
      evaluated.push({ x: c.x, y: c.y, v: s.weighted });
      if (!best || val > best.val) best = { x: c.x, y: c.y, room: c.room, val };
    }
    return { best, evaluated };
  }

  const memo = new Map();
  // The full plan for a model: router at the outlet, the best spot, and a mesh point when one router is not enough
  function plan(m) {
    if (m.key && memo.has(m.key)) return memo.get(m.key);
    const at = { x: m.outlet.x, y: m.outlet.y };
    const sAt = score(m, field(m, [at]));
    const { best, evaluated } = search(m);
    const router = { x: best.x, y: best.y };
    const sBest = score(m, field(m, [router]));
    let mesh = null; let sMesh = null; let meshEval = [];
    if (sBest.pct < 0.93) {
      const r2 = search(m, [router], true);
      if (r2.best) {
        mesh = { x: r2.best.x, y: r2.best.y };
        sMesh = score(m, field(m, [router, mesh]));
        meshEval = r2.evaluated;
        if (sMesh.pct - sBest.pct < 0.03) { mesh = null; sMesh = null; }
      }
    }
    const out = { at, sAt, router, sBest, mesh, sMesh, evaluated, meshEval, cable: cable(m, router), room: roomAt(m, router.x, router.y), meshRoom: mesh ? roomAt(m, mesh.x, mesh.y) : -1 };
    if (m.key) memo.set(m.key, out);
    return out;
  }
  // Worst room for a set of access points: the one with the lowest share of full-speed signal
  function worstRoom(m, s) {
    const list = s.rooms.filter((r) => !WET.has(m.rooms[r.idx].k)).sort((a, b) => a.pct - b.pct || a.min - b.min);
    return list[0] || null;
  }
  function wallsBetween(m, a, b) {
    let n = 0;
    for (const s of m.segs) {
      if (s.h) { const c = s.c; if ((a.y - c) * (b.y - c) >= 0) continue; const x = a.x + ((c - a.y) / (b.y - a.y)) * (b.x - a.x); if (x >= s.a && x <= s.b) n += 1; }
      else { const c = s.c; if ((a.x - c) * (b.x - c) >= 0) continue; const y = a.y + ((c - a.x) / (b.x - a.x)) * (b.y - a.y); if (y >= s.a && y <= s.b) n += 1; }
    }
    return n;
  }
  function maxWalls(m, ap) {
    let worst = 0; let room = -1;
    m.rooms.forEach((r, idx) => {
      if (WET.has(r.k)) return;
      const n = wallsBetween(m, ap, { x: r.x + r.w / 2 + 0.01, y: r.y + r.h / 2 + 0.01 });
      if (n > worst) { worst = n; room = idx; }
    });
    return { n: worst, room };
  }

  // ---------- Package advice: speed from the people and how they use it; coverage is the plan's job ----------
  const PEOPLE = [2, 4, 6, 8];
  const USES = ['work', 'stream', 'gaming', 'smart'];
  function advise(h) {
    const people = Math.max(1, Math.min(10, Number(h && h.people) || 4));
    const uses = new Set((h && h.uses) || []);
    const items = [];
    const add = (k, mbps, n) => items.push({ k, mbps, n });
    add('browse', 4 * people, people);
    if (uses.has('work')) add('work', 5 * Math.min(people, 3), Math.min(people, 3));
    if (uses.has('stream')) add('stream', 25 * Math.ceil(people / 2), Math.ceil(people / 2));
    if (uses.has('gaming')) add('gaming', 25, 1);
    if (uses.has('smart')) add('smart', 10, 3);
    const peak = items.reduce((s, i) => s + i.mbps, 0);
    const need = peak * 2;
    let tier = TIERS.find((t) => t >= need) || TIERS[TIERS.length - 1];
    if (uses.has('gaming') && tier < 300) tier = 300;
    const gameMin = (mbps) => Math.round((100 * 8000) / (mbps * 0.9) / 60);
    return { people, uses: [...uses], items, peak, need: Math.round(need), tier, gameAt: { tier: gameMin(tier), t100: gameMin(100), t1000: gameMin(1000) } };
  }

  // ---------- Uploaded plan (from Claude's reading of a photo) ----------
  const KINDS = new Set(['majlis', 'living', 'kitchen', 'master', 'bed', 'bath', 'wc', 'entry', 'corridor', 'maid', 'room']);
  function fromUpload(raw) {
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.rooms)) return null;
    const snap = (v) => Math.round(Number(v) / G) * G;
    const rooms = [];
    for (const r of raw.rooms.slice(0, 24)) {
      const x = snap(r.x); const y = snap(r.y); const w = snap(r.w); const h = snap(r.h);
      if (![x, y, w, h].every(Number.isFinite) || x < 0 || y < 0 || w < 1 || h < 1 || x + w > 40 || y + h > 40) continue;
      const k = KINDS.has(r.kind) ? r.kind : 'room';
      const name = String(r.name || '').replace(/[<>&"'`]/g, '').trim().slice(0, 18);
      rooms.push({ k, x, y, w, h, ...(name ? { name } : {}) });
    }
    if (rooms.length < 2) return null;
    const W = Math.max(...rooms.map((r) => r.x + r.w));
    const H = Math.max(...rooms.map((r) => r.y + r.h));
    if (W > 40 || H > 40 || W < 4 || H < 4) return null;
    let ox = Number(raw.entrance && raw.entrance.x); let oy = Number(raw.entrance && raw.entrance.y);
    if (!Number.isFinite(ox) || !Number.isFinite(oy)) {
      const e = rooms.find((r) => r.k === 'entry') || rooms[0];
      ox = e.x + e.w / 2; oy = e.y + e.h - 0.4;
    }
    const spec = { W, H, rooms, outlet: { x: Math.min(W - 0.3, Math.max(0.3, ox)), y: Math.min(H - 0.3, Math.max(0.3, oy)) }, custom: true };
    return spec;
  }

  function forLayout(id) {
    const L = LAYOUTS[id] || LAYOUTS.A;
    return model({ ...L, key: `L-${id in LAYOUTS ? id : 'A'}` });
  }
  function forSpec(spec, key) {
    return model({ ...spec, key });
  }

  return {
    LAYOUTS, EJAR, CELL, FULL, GOOD, WEAK, TIERS, PEOPLE, USES,
    forLayout, forSpec, fromUpload, field, score, plan, search, rssiAt, roomName, roomAt, clampInside, cable, worstRoom, maxWalls, advise, ejarRooms, AR_DIGITS,
  };
})();
if (typeof module !== 'undefined') module.exports = Planner;
