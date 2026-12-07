// Qablak v6 (proactive agent demo): a tiny message bus between the war-room screen and the phones.
// The war room pushes notifications; phones pull them and push replies. Kept in Upstash Redis for a day.
// Without Redis env vars, GET says kv:false and screens fall back to BroadcastChannel (same browser only).
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const DAY = 86400;

async function redis(cmd) {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (!r.ok || (j && j.error)) throw new Error((j && j.error) || `redis ${r.status}`);
  return j.result;
}
function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch (e) { return {}; }
}
const room = (r) => 'pulse:' + String(r || 'demo').replace(/[^a-z0-9-]/gi, '').slice(0, 24);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') return res.status(200).json({ ok: true, kv: !!(URL_ && TOKEN), ai: !!process.env.ANTHROPIC_API_KEY });
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (!URL_ || !TOKEN) return res.status(503).json({ error: 'Redis is not connected' });
  const b = readBody(req);
  const k = room(b.room);
  try {
    if (b.op === 'push') {
      const msg = b.msg && typeof b.msg === 'object' ? b.msg : null;
      if (!msg) return res.status(400).json({ error: 'msg' });
      const json = JSON.stringify(msg);
      if (json.length > 20000) return res.status(413).json({ error: 'too large' });
      const seq = await redis(['INCR', k + ':seq']);
      await redis(['RPUSH', k, JSON.stringify({ seq, msg })]);
      await redis(['LTRIM', k, '-300', '-1']);
      await redis(['EXPIRE', k, String(DAY)]);
      await redis(['EXPIRE', k + ':seq', String(DAY)]);
      return res.json({ seq });
    }
    if (b.op === 'pull') {
      const since = Number(b.since) || 0;
      const rows = (await redis(['LRANGE', k, '-80', '-1'])) || [];
      const out = [];
      for (const row of rows) { try { const o = JSON.parse(row); if (o.seq > since) out.push(o); } catch (e) {} }
      const top = Number(await redis(['GET', k + ':seq'])) || 0;
      return res.json({ msgs: out, top });
    }
    return res.status(400).json({ error: 'op' });
  } catch (e) {
    return res.status(502).json({ error: String(e.message || e).slice(0, 200) });
  }
};
