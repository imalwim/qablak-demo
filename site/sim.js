// قبلك v6: a synthetic mobile network over Riyadh. Everything here is simulated for the demo:
// ~200 cells laid out as hexagons over real district positions, 50,000 subscribers with a home cell,
// a work cell for workers, and a value tier. Load follows the time of day; scenarios inject faults.
(function () {
  'use strict';

  // District centres (lon, lat) and their character. Positions are approximate.
  const DISTRICTS = [
    ['النرجس', 46.665, 24.865, 'res'], ['الياسمين', 46.640, 24.830, 'res'], ['الملقا', 46.605, 24.810, 'res'],
    ['حطين', 46.600, 24.770, 'res'], ['الصحافة', 46.640, 24.800, 'mix'], ['الربيع', 46.665, 24.790, 'res'],
    ['المركز المالي', 46.640, 24.763, 'biz'], ['الغدير', 46.665, 24.772, 'mix'], ['النخيل', 46.625, 24.740, 'res'],
    ['العليا', 46.680, 24.705, 'biz'], ['الورود', 46.680, 24.730, 'mix'], ['السليمانية', 46.705, 24.712, 'biz'],
    ['الملز', 46.735, 24.665, 'mix'], ['الروضة', 46.770, 24.730, 'res'], ['قرطبة', 46.750, 24.800, 'res'],
    ['اليرموك', 46.800, 24.810, 'res'], ['الحمراء', 46.775, 24.770, 'res'], ['المونسية', 46.790, 24.845, 'res'],
    ['النسيم', 46.820, 24.730, 'res'], ['النظيم', 46.855, 24.760, 'res'], ['السلي', 46.830, 24.655, 'mix'],
    ['البطحاء', 46.715, 24.630, 'biz'], ['العزيزية', 46.760, 24.585, 'res'], ['الشفا', 46.710, 24.565, 'res'],
    ['الدار البيضاء', 46.800, 24.560, 'res'], ['العريجاء', 46.620, 24.620, 'res'], ['طويق', 46.565, 24.600, 'res'],
    ['الدرعية', 46.570, 24.740, 'mix'], ['السويدي', 46.660, 24.600, 'res'], ['المروة', 46.690, 24.680, 'mix'],
  ];
  const KM = (lon, lat) => [(lon - 46.53) * 101.2, (24.90 - lat) * 111];
  const W = 36.5, H = 39.5;

  // Seeded random so every run (and every screen) builds the same city.
  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

  function buildCells() {
    const centres = DISTRICTS.map(([n, lon, lat, kind]) => ({ n, kind, p: KM(lon, lat) }));
    let best = null;
    for (let s = 0.95; s <= 1.6; s += 0.01) {
      const cells = [];
      const w = Math.sqrt(3) * s, h = 1.5 * s;
      for (let r = 0; r * h < H + s; r++) {
        for (let q = 0; q * w < W + w; q++) {
          const x = q * w + (r % 2 ? w / 2 : 0), y = r * h;
          let d = 1e9, near = null;
          for (const c of centres) { const dd = Math.hypot(c.p[0] - x, c.p[1] - y); if (dd < d) { d = dd; near = c; } }
          if (d < 3.6) cells.push({ x, y, district: near.n, kind: near.kind, dist: d });
        }
      }
      if (cells.length >= 196 && cells.length <= 214) { best = { s, cells }; break; }
      if (!best || Math.abs(cells.length - 205) < Math.abs(best.cells.length - 205)) best = { s, cells };
    }
    const R = rng(7);
    best.cells.forEach((c, i) => {
      c.id = i;
      c.code = 'RYD-' + String(100 + i);
      c.base = Math.round(70 + R() * 45);          // Mbps when quiet
      c.cap = 0;                                    // set after subscribers are placed
      c.fault = 1;                                  // 1 = healthy, 0 = down, between = degraded
      c.boost = 1;                                  // capacity multiplier after an approved fix
      c.demand = 1;                                 // scenario multiplier on daytime demand
      c.noise = 0;
    });
    return { size: best.s, cells: best.cells };
  }

  const { size: HEX, cells: CELLS } = buildCells();
  const byDistrict = {};
  CELLS.forEach((c) => (byDistrict[c.district] = byDistrict[c.district] || []).push(c.id));

  // Subscribers.
  const N = 50000;
  const home = new Int16Array(N), work = new Int16Array(N), tier = new Uint8Array(N);
  const ARPU = [95, 165, 320];                       // SAR / month by tier (assumption, shown in the UI)
  const resCells = CELLS.filter((c) => c.kind !== 'biz').map((c) => c.id);
  const bizCells = CELLS.filter((c) => c.kind === 'biz').map((c) => c.id);
  const mixCells = CELLS.filter((c) => c.kind === 'mix').map((c) => c.id);
  (function place() {
    const R = rng(42);
    for (let i = 0; i < N; i++) {
      home[i] = resCells[Math.floor(R() * resCells.length)];
      const worker = R() < 0.62;
      if (!worker) work[i] = -1;
      else work[i] = R() < 0.72 ? bizCells[Math.floor(R() * bizCells.length)] : mixCells[Math.floor(R() * mixCells.length)];
      const t = R();
      tier[i] = t < 0.5 ? 0 : t < 0.88 ? 1 : 2;
    }
  })();

  // Khaled: subscriber 0 lives in النرجس and works in the financial centre.
  const KHALED = 0;
  home[KHALED] = byDistrict['النرجس'][2];
  work[KHALED] = byDistrict['المركز المالي'][1];
  tier[KHALED] = 1;

  const homeAll = new Float32Array(CELLS.length), homeWorkers = new Float32Array(CELLS.length), workAll = new Float32Array(CELLS.length);
  for (let i = 0; i < N; i++) { homeAll[home[i]]++; if (work[i] >= 0) { homeWorkers[home[i]]++; workAll[work[i]]++; } }

  // Time of day helpers (minutes since midnight).
  const atWork = (m) => (m < 7 * 60 + 30 || m > 17 * 60) ? 0 : m < 8 * 60 + 30 ? (m - 450) / 60 : m < 16 * 60 ? 1 : (1020 - m) / 60;
  const activity = (m) => {
    const h = m / 60;
    if (h < 6) return 0.22; if (h < 8) return 0.45; if (h < 12) return 0.68; if (h < 16) return 0.72;
    if (h < 19) return 0.85; if (h < 23) return 1.0; return 0.5;
  };
  const present = (c, m) => homeAll[c] - homeWorkers[c] * atWork(m) + workAll[c] * atWork(m) * CELLS[c].demand;

  // Capacity: each cell is sized for its own busiest normal hour, with some headroom.
  (function size() {
    const R = rng(99);
    CELLS.forEach((c) => {
      let peak = 0;
      for (let m = 0; m < 1440; m += 30) peak = Math.max(peak, present(c.id, m) * activity(m));
      c.cap = Math.max(40, peak * (1.25 + R() * 0.35));
    });
  })();

  const state = {
    minute: 7 * 60 + 50, day: 'الاثنين', speed: 1, paused: false,
    khaledProfile: 1,                               // 1 = right QoS profile, <1 = stuck on an old capped profile
  };

  function load(c, m) { const cell = CELLS[c]; return (present(c, m) * activity(m)) / (cell.cap * cell.boost); }
  function throughput(c, m) {
    const cell = CELLS[c];
    if (cell.fault === 0) return 0;
    const L = load(c, m);
    let f = L < 0.6 ? 1 : L < 1 ? 1 - (L - 0.6) * 0.9 : Math.max(0.05, 0.64 - (L - 1) * 1.1);
    f *= cell.fault * (1 - cell.noise);
    return Math.max(0, cell.base * f);
  }
  // Experience score 0..100 from throughput (what a user feels when browsing and streaming).
  const score = (mbps) => Math.max(0, Math.min(100, Math.round(mbps <= 0 ? 0 : 100 * (1 - Math.exp(-mbps / 22)))));
  function servingCell(i, m) { return work[i] >= 0 && atWork(m) > 0.5 ? work[i] : home[i]; }
  function subThroughput(i, m) {
    const t = throughput(servingCell(i, m), m);
    return i === KHALED ? Math.min(t, state.khaledProfile < 1 ? 6 + Math.random() * 1.5 : t) : t;
  }

  function cellsIn(district) { return (byDistrict[district] || []).slice(); }
  function neighbours(c, k) {
    const a = CELLS[c];
    return CELLS.map((b) => ({ id: b.id, d: Math.hypot(a.x - b.x, a.y - b.y) })).sort((p, q) => p.d - q.d).slice(1, k + 1).map((o) => o.id);
  }
  function subsAt(cellIds, m) { let s = 0; cellIds.forEach((c) => (s += present(c, m))); return Math.round(s); }
  function workersIn(cellIds) { let s = 0; cellIds.forEach((c) => (s += workAll[c])); return Math.round(s); }
  function residentsIn(cellIds) { let s = 0; cellIds.forEach((c) => (s += homeAll[c])); return Math.round(s); }
  const avgArpu = () => Math.round(ARPU[0] * 0.5 + ARPU[1] * 0.38 + ARPU[2] * 0.12);

  function reset() {
    CELLS.forEach((c) => { c.fault = 1; c.boost = 1; c.demand = 1; c.noise = 0; });
    state.minute = 7 * 60 + 50; state.khaledProfile = 1; state.paused = false;
  }

  window.SIM = {
    DISTRICTS, CELLS, HEX, W, H, N, KHALED, ARPU, home, work, tier, state, byDistrict,
    load, throughput, score, subThroughput, servingCell, present, atWork, activity,
    cellsIn, neighbours, subsAt, workersIn, residentsIn, avgArpu, reset, KM,
  };
})();
