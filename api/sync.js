// Used only by the old fiber demo (site/fiber/). v6 syncs its screens through api/pulse.js.
// Qablak on Vercel: the shared state between screens, kept in Upstash Redis (Vercel Marketplace, free tier).
// One browser is the host: it runs the engine and writes the state; every other screen polls it and sends
// its actions as intents. Without Redis env vars, GET says kv:false and every screen runs on its own.
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const K = { host: 'qablak:host', state: 'qablak:state', ver: 'qablak:ver', intents: 'qablak:intents', peers: 'qablak:peers' };
const DAY = '86400';

async function call(path, body) {
  const r = await fetch(URL_ + path, { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json();
  if (!r.ok || (j && j.error)) throw new Error((j && j.error) || `redis ${r.status}`);
  return j;
}
const redis = async (cmd) => (await call('', cmd)).result;
const multi = async (cmds) => (await call('/multi-exec', cmds)).map((x) => x.result);
const clip = (v, n) => String(v == null ? '' : v).slice(0, n);

function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch (e) { return {}; }
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') return res.status(200).json({ ok: true, kv: !!(URL_ && TOKEN), ai: !!process.env.ANTHROPIC_API_KEY });
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (!URL_ || !TOKEN) return res.status(503).json({ error: 'Redis is not connected' });
  const b = readBody(req);
  try {
    switch (b.op) {
      case 'acquire': {
        const cid = clip(b.cid, 40);
        if (!cid) return res.status(400).json({ error: 'cid' });
        if ((await redis(['SET', K.host, cid, 'NX', 'PX', '7000'])) === 'OK') return res.json({ acquired: true });
        if ((await redis(['GET', K.host])) === cid) { await redis(['PEXPIRE', K.host, '7000']); return res.json({ acquired: true }); }
        return res.json({ acquired: false });
      }
      case 'write': {
        if (typeof b.json !== 'string' || b.json.length > 900000) return res.status(413).json({ error: 'state too large' });
        const [, ver] = await multi([['SET', K.state, b.json, 'EX', DAY], ['INCR', K.ver], ['EXPIRE', K.ver, DAY]]);
        return res.json({ ver });
      }
      case 'state': {
        const ver = Number(await redis(['GET', K.ver])) || 0;
        if (!ver) return res.json({ ver: 0, empty: true });
        if (ver === Number(b.since)) return res.json({ ver });
        return res.json({ ver, json: await redis(['GET', K.state]) });
      }
      case 'send': {
        const s = JSON.stringify(b.intent || null);
        if (!b.intent || s.length > 200000) return res.status(413).json({ error: 'intent' });
        await multi([['RPUSH', K.intents, s], ['LTRIM', K.intents, '-200', '-1'], ['EXPIRE', K.intents, DAY]]);
        return res.json({ ok: true });
      }
      case 'take': {
        const [list] = await multi([['LRANGE', K.intents, '0', '-1'], ['DEL', K.intents]]);
        const intents = (list || []).map((s) => { try { return JSON.parse(s); } catch (e) { return null; } }).filter(Boolean);
        return res.json({ intents });
      }
      case 'hello': {
        const cid = clip(b.cid, 40);
        const now = Date.now();
        const [, all] = await multi([['HSET', K.peers, cid, JSON.stringify({ app: clip(b.app, 20), at: now })], ['HGETALL', K.peers], ['EXPIRE', K.peers, DAY]]);
        const peers = [];
        const stale = [];
        for (let i = 0; i + 1 < (all || []).length; i += 2) {
          let v = null;
          try { v = JSON.parse(all[i + 1]); } catch (e) { v = null; }
          if (v && now - v.at < 8000) peers.push({ cid: all[i], app: v.app });
          else stale.push(all[i]);
        }
        if (stale.length) redis(['HDEL', K.peers, ...stale]).catch(() => {});
        return res.json({ peers });
      }
      case 'bye': {
        await redis(['HDEL', K.peers, clip(b.cid, 40)]);
        return res.json({ ok: true });
      }
      default:
        return res.status(400).json({ error: 'op' });
    }
  } catch (e) {
    return res.status(502).json({ error: String(e.message || e).slice(0, 200) });
  }
};
