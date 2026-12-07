// Qablak on Vercel: Claude through the Anthropic API.
// v6 (site/agent.js) uses it to write the customer messages; the old fiber demo (site/fiber/) uses it for the
// tenant chat and the plan-photo reader. Set ANTHROPIC_API_KEY in Vercel; ANTHROPIC_MODEL is optional.
// Without a key, v6 sends its template messages and the fiber chat uses its scripted agent.
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';

function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch (e) { return {}; }
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const key = process.env.ANTHROPIC_API_KEY;
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (!key) return res.status(503).json({ error: 'ANTHROPIC_API_KEY is not set' });
  const b = readBody(req);
  const prompt = String(b.prompt || '').slice(0, 20000);
  if (!prompt) return res.status(400).json({ error: 'prompt' });
  let content = prompt;
  if (b.image) {
    const data = String(b.image);
    if (data.length > 4000000) return res.status(413).json({ error: 'image too large' });
    const media = /^image\/(jpeg|png|webp|gif)$/.test(b.mediaType) ? b.mediaType : 'image/jpeg';
    content = [{ type: 'image', source: { type: 'base64', media_type: media, data } }, { type: 'text', text: prompt }];
  }
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: MODEL, max_tokens: b.image ? 1800 : 700, messages: [{ role: 'user', content }] }),
    });
    const j = await r.json();
    if (!r.ok) return res.status(502).json({ error: (j && j.error && j.error.message) || `upstream ${r.status}` });
    const text = (j.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('').trim();
    return res.json({ text });
  } catch (e) {
    return res.status(502).json({ error: String(e.message || e).slice(0, 200) });
  }
};
