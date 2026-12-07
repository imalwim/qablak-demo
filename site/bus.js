// قبلك v6: messages between the war room and phones. BroadcastChannel always (same browser),
// plus /api/pulse on Vercel when Redis is connected (any device). Each message carries an id so
// a screen that hears it twice (both channels) handles it once.
(function () {
  'use strict';
  const ROOM = (new URLSearchParams(location.search).get('room') || 'demo').replace(/[^a-z0-9-]/gi, '').slice(0, 24) || 'demo';
  const me = Math.random().toString(36).slice(2, 10);
  const seen = new Set();
  const handlers = [];
  let bc = null;
  try { bc = new BroadcastChannel('qablak6-' + ROOM); } catch (e) {}
  let http = false, ai = false, since = 0, polling = false;
  const ready = fetch('/api/pulse', { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : {}))
    .then((j) => { http = !!j.kv; ai = !!j.ai; return { http, ai }; })
    .catch(() => ({ http: false, ai: false }));

  function deliver(msg) {
    if (!msg || !msg.id || seen.has(msg.id)) return;
    seen.add(msg.id);
    if (msg.from === me) return;
    handlers.forEach((h) => { try { h(msg); } catch (e) { console.error(e); } });
  }
  if (bc) bc.onmessage = (e) => deliver(e.data);

  async function pull() {
    if (polling) return;
    polling = true;
    try {
      const r = await fetch('/api/pulse', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op: 'pull', room: ROOM, since }) });
      if (r.ok) {
        const j = await r.json();
        (j.msgs || []).forEach((o) => { since = Math.max(since, o.seq); deliver(o.msg); });
        if (j.top < since) since = 0; // the room was reset
      }
    } catch (e) {}
    polling = false;
  }

  window.BUS = {
    room: ROOM, me, ready,
    get http() { return http; }, get ai() { return ai; },
    on(fn) { handlers.push(fn); },
    send(msg) {
      const m = Object.assign({ id: me + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), from: me, at: Date.now() }, msg);
      seen.add(m.id);
      if (bc) try { bc.postMessage(m); } catch (e) {}
      if (http) fetch('/api/pulse', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op: 'push', room: ROOM, msg: m }) }).catch(() => {});
      return m;
    },
    // Phones start from "now": skip anything already in the room when they open.
    async start({ fromNow } = {}) {
      await ready;
      if (!http) return;
      if (fromNow) {
        try {
          const r = await fetch('/api/pulse', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op: 'pull', room: ROOM, since: 0 }) });
          const j = await r.json();
          (j.msgs || []).forEach((o) => seen.add(o.msg.id));
          since = j.top || 0;
        } catch (e) {}
      }
      setInterval(pull, 1200);
    },
  };
})();
