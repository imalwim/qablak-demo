// Build video/src/data/map.json from the site's own simulation and OSM roads, so the video draws the same city.
//   node tools/video-data.cjs
const fs = require('fs'), path = require('path');
global.window = {};
const root = path.join(__dirname, '..');
eval(fs.readFileSync(path.join(root, 'site/riyadh.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'site/sim.js'), 'utf8'));
const S = window.SIM, R = window.RIYADH;
// Same per-tower nudge as site/app.js.
S.CELLS.forEach((c) => { const h = (k) => { let n = Math.imul(c.id + 1, 2654435761) ^ k; n ^= n >>> 15; return ((Math.imul(n, 2246822519) >>> 0) / 4294967296) - 0.5; }; c.x += h(17) * 0.95; c.y += h(91) * 0.95; });
const T0 = 8 * 60 + 2;
const kc = S.servingCell(S.KHALED, T0);
// 173 other subscribers with the same fault: seeded picks across the city, each a small dot near its home tower.
let s = 1234567; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const peers = [];
for (let k = 0; k < 173; k++) {
  const i = 1 + Math.floor(rnd() * (S.N - 1)), c = S.CELLS[S.home[i]];
  const a = rnd() * Math.PI * 2, r = 0.25 + rnd() * 0.55;
  peers.push([+(c.x + Math.cos(a) * r).toFixed(2), +(c.y + Math.sin(a) * r).toFixed(2)]);
}
const out = {
  W: S.W, H: S.H,
  roads: { wadi: R.wadi, hanifa: R.hanifa, secondary: R.secondary, link: R.link, primary: R.primary, motor: R.motor },
  cells: S.CELLS.map((c) => [+c.x.toFixed(2), +c.y.toFixed(2), +Math.min(1.2, S.load(c.id, T0)).toFixed(2)]),
  khaled: kc,
  labels: ['النرجس', 'المركز المالي', 'العليا', 'الملقا', 'الروضة', 'البطحاء', 'السلي', 'الدرعية'].map((n) => { const d = S.DISTRICTS.find((x) => x[0] === n); const p = S.KM(d[1], d[2]); return [n, +p[0].toFixed(2), +p[1].toFixed(2)]; }),
  peers,
};
const dest = path.join(root, 'video/src/data/map.json');
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, JSON.stringify(out));
console.log('cells', out.cells.length, 'khaled', kc, out.cells[kc], 'bytes', fs.statSync(dest).size);
