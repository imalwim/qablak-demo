// Record the war room for the video: case 1 end to end, then case 2 up to the manager's approval.
// Writes JPEG frames + timing/rect metadata.   node tools/record-room.mjs <url> <outdir>
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const [url, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const port = 9400 + Math.floor(Math.random() * 400);
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'rr-'))}`, '--no-first-run', '--hide-scrollbars', '--window-size=1920,1080', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, id = 0; const pend = new Map();
const send = (m, p = {}) => new Promise((res) => { const i = ++id; pend.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
try {
  let t; for (let k = 0; k < 50 && !t; k++) { await sleep(200); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch {} }
  ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result); pend.delete(m.id); } });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url }); await sleep(3000);
  const key = async (k) => { for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key: k, text: type === 'keyDown' ? k : undefined }); };
  const ev = async (x) => (await send('Runtime.evaluate', { expression: x, returnByValue: true })).result.value;
  await key('r'); await sleep(800);
  const meta = []; const t0 = Date.now(); let n = 0; let phase = 'case1'; let pressedAt = null; let approvalSince = null;
  await key('1');
  while (true) {
    const el = Date.now() - t0;
    const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
    n++; writeFileSync(join(out, `f${String(n).padStart(4, '0')}.jpg`), Buffer.from(shot.data, 'base64'));
    const info = await ev(`(()=>{const r=(s)=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height].map(Math.round)};return {ap:r('.approve'),btn:r('.go-approve'),cases:AGENT.cases.map(c=>c.status)}})()`);
    meta.push({ n, t: el, phase, ...info });
    if (phase === 'case1' && info.cases[0] === 'done' && el > 3000) { phase = 'gap'; var gapAt = el; }
    if (phase === 'gap' && el - gapAt > 2500) { phase = 'case2'; await key('2'); }
    if (phase === 'case2' && info.ap && !approvalSince) approvalSince = el;
    if (approvalSince && !pressedAt && el - approvalSince > 3500) { pressedAt = el; meta[meta.length - 1].press = true; await key('a'); phase = 'after'; }
    if (pressedAt && el - pressedAt > 6000) break;
    if (el > 90000) break;
  }
  writeFileSync(join(out, 'meta.json'), JSON.stringify(meta));
  console.log('frames', n, 'secs', (Date.now() - t0) / 1000, 'press at', pressedAt);
} finally { try { ws.close(); } catch {} chrome.kill(); }
