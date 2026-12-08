// Drive the site in headless Chrome over raw CDP (no deps). A script is a list of steps:
//   node tools/drive.mjs <script.json>
// script: { w, h, mobile?, tabs: [{ name, url }], steps: [ {tab, eval?, key?, wait?, shot?} ] }
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const sc = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const port = 9300 + Math.floor(Math.random() * 500);
const prof = mkdtempSync(join(tmpdir(), 'qb-chrome-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--no-first-run', '--hide-scrollbars',
  `--window-size=${sc.w},${sc.h}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function connect(wsUrl, name, logs) {
  const ws = new WebSocket(wsUrl); let id = 0; const pending = new Map();
  await new Promise((r) => ws.addEventListener('open', r));
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result || m.error); pending.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') logs.push(`[${name}] EXC ` + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
    if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'warning')) logs.push(`[${name}] ${m.params.type} ` + m.params.args.map((a) => a.value || a.description).join(' '));
    if (m.method === 'Network.requestWillBeSent') (sc.net ||= []).push(`[${name}] ${m.params.request.url.split('/').pop()}`);
  });
  const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
  return { ws, send };
}
const logs = []; const tabs = {};
try {
  let ok = false;
  for (let k = 0; k < 50 && !ok; k++) { await sleep(200); try { await fetch(`http://127.0.0.1:${port}/json/version`); ok = true; } catch {} }
  for (const t of sc.tabs) {
    const nt = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
    const c = await connect(nt.webSocketDebuggerUrl, t.name, logs);
    await c.send('Runtime.enable'); await c.send('Page.enable'); await c.send('Network.enable');
    await c.send('Emulation.setDeviceMetricsOverride', { width: t.w || sc.w, height: t.h || sc.h, deviceScaleFactor: t.dpr || 1, mobile: !!t.mobile });
    if (t.reduce) await c.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await c.send('Page.navigate', { url: t.url });
    tabs[t.name] = c;
    await sleep(1200);
  }
  await sleep(800);
  for (const s of sc.steps) {
    const c = tabs[s.tab];
    // Background tabs get throttled timers (1 Hz): keep the tab under test in front.
    if (s.tab !== globalThis.__front) { await c.send('Page.bringToFront'); globalThis.__front = s.tab; }
    if (s.wait) await sleep(s.wait);
    if (s.key) {
      await c.send('Page.bringToFront');
      const VK = { ArrowDown: [40, 'ArrowDown'], ArrowUp: [38, 'ArrowUp'], ArrowLeft: [37, 'ArrowLeft'], ArrowRight: [39, 'ArrowRight'], Escape: [27, 'Escape'], Enter: [13, 'Enter'], ' ': [32, 'Space'], PageDown: [34, 'PageDown'], PageUp: [33, 'PageUp'], Tab: [9, 'Tab'] };
      const v = VK[s.key];
      const printable = s.key.length === 1;
      for (const type of ['keyDown', 'keyUp']) await c.send('Input.dispatchKeyEvent', { type: type === 'keyDown' && !printable ? 'rawKeyDown' : type, key: s.key, code: v ? v[1] : undefined, windowsVirtualKeyCode: v ? v[0] : (printable ? s.key.toUpperCase().charCodeAt(0) : undefined), text: type === 'keyDown' && printable ? s.key : undefined });
    }
    if (s.eval) {
      const r = await c.send('Runtime.evaluate', { expression: s.eval, awaitPromise: true, returnByValue: true });
      console.log(`[${s.tab}] ${s.label || s.eval.slice(0, 50)} =>`, JSON.stringify(r.result ? r.result.value : r).slice(0, s.max || 1500));
    }
    if (s.shot) {
      if (s.full) { const m = await c.send('Page.getLayoutMetrics'); await c.send('Emulation.setDeviceMetricsOverride', { width: sc.w, height: Math.ceil(m.cssContentSize.height), deviceScaleFactor: 1, mobile: false }); await sleep(400); }
      const shot = await c.send('Page.captureScreenshot', { format: 'png' });
      writeFileSync(s.shot, Buffer.from(shot.data, 'base64'));
      console.log('shot', s.shot);
    }
  }
  if (sc.showNet) console.log((sc.net || []).join('\n'));
  if (logs.length) console.log(logs.join('\n')); else console.log('no console errors');
} finally { Object.values(tabs).forEach((t) => { try { t.ws.close(); } catch {} }); chrome.kill(); }
