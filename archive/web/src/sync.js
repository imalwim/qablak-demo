/* ===== Sync: one demo, many screens =====
   One screen runs the engine (the host) and writes the state; every other screen follows it and sends
   its actions as intents. Shared mode uses the artifact's db (a lease picks the host, a document holds the
   state, a collection carries intents) and room (who has which app open). Without them, the same protocol
   runs between tabs of one browser, or inside one tab. */
const Sync = (() => {
  const rid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  const cid = rid();
  const safe = (fn, fallback) => { try { return fn(); } catch (e) { return fallback; } };
  const store = {
    get: (k) => safe(() => localStorage.getItem(k), null),
    set: (k, v) => safe(() => { localStorage.setItem(k, v); return true; }, false),
  };

  let S = null;
  let isHost = false;
  let mode = 'starting'; // starting | local | shared
  let transport = null;
  let role = 'hub';
  let writing = false;
  let dirty = false;
  const handled = new Set();
  const listeners = [];
  const statusListeners = [];
  let peers = []; // [{app, me}]

  const emit = () => listeners.forEach((fn) => fn(S));
  const emitStatus = () => statusListeners.forEach((fn) => fn(status()));
  const status = () => ({ mode, isHost, peers });

  function adopt(json) {
    let next;
    try { next = JSON.parse(json); } catch (e) { return; }
    if (!next || next.v !== Engine.VERSION) return;
    if (S && !isHost && next.epoch === S.epoch && next.rev < S.rev) return;
    if (S && isHost && next.epoch === S.epoch && next.rev <= S.rev) return;
    S = next;
    emit();
  }

  // ---------- Host side ----------
  function commit() {
    S.rev += 1;
    emit();
    flush();
  }
  async function flush() {
    if (!transport) return;
    if (writing) { dirty = true; return; }
    writing = true;
    try {
      do {
        dirty = false;
        await transport.write(JSON.stringify(S), S.rev);
      } while (dirty);
      transport.ack(S.applied.slice());
    } catch (e) {
      if (mode === 'shared') fallBackToLocal();
    } finally {
      writing = false;
    }
  }
  function applyIntent(it) {
    if (!S || S.applied.includes(it.id)) return;
    Engine.apply(S, it, Date.now());
    S.applied.push(it.id);
    if (S.applied.length > 80) S.applied.splice(0, S.applied.length - 80);
    commit();
  }
  function onIntents(list) {
    if (!isHost) return;
    for (const { id, intent } of list) {
      if (handled.has(id)) continue;
      handled.add(id);
      if (Date.now() - (intent.at || 0) > 120000) continue; // stale
      applyIntent(intent);
    }
  }
  setInterval(() => {
    if (isHost && S && Engine.tick(S, Date.now())) commit();
  }, 200);

  // A demo left from an earlier day starts fresh, so dates and visit windows are always from today.
  function freshIfStale() {
    const today = new Date().toISOString().slice(0, 10);
    if (S && S.today !== today) {
      const next = Engine.fresh({ unitId: S.selectedUnit, lang: S.lang, caseCounter: S.counters.case });
      next.rev = S.rev;
      S = next;
    }
  }
  function becomeHost(yes) {
    if (yes === isHost) return;
    isHost = yes;
    if (isHost) {
      if (!S) S = Engine.fresh({ lang: store.get('qablak.lang') || 'ar' });
      freshIfStale();
      transport.subscribeIntents(onIntents);
      commit();
    } else {
      transport.unsubscribeIntents();
    }
    emitStatus();
  }

  async function elect() {
    if (!transport) return;
    let got = false;
    try { got = await transport.acquire(); } catch (e) { got = false; }
    becomeHost(got);
    const phone = role === 'tenant' || role === 'landlord';
    clearTimeout(elect.timer);
    elect.timer = setTimeout(elect, isHost ? 2000 : phone ? 3500 : 2500);
  }

  // ---------- Transports ----------
  function localTransport() {
    let bc = null;
    try { bc = new BroadcastChannel('qablak-demo'); } catch (e) { bc = null; }
    const canShare = !!bc && store.set('qablak.probe', '1');
    let intentCb = null;
    let stateCb = null;
    if (bc) {
      bc.onmessage = (e) => {
        const m = e.data || {};
        if (m.t === 'state' && stateCb) stateCb(m.json);
        if (m.t === 'intent' && intentCb) intentCb([{ id: m.intent.id, intent: m.intent }]);
        if (m.t === 'presence') { localPeers.set(m.cid, { app: m.app, at: Date.now() }); localPeersChanged(); }
        if (m.t === 'bye') { localPeers.delete(m.cid); localPeersChanged(); }
      };
      localBc = bc;
    }
    return {
      kind: 'local',
      async acquire() {
        if (!canShare) return true;
        const now = Date.now();
        let cur = null;
        try { cur = JSON.parse(store.get('qablak.host') || 'null'); } catch (e) { cur = null; }
        if (cur && cur.cid !== cid && cur.until > now) return false;
        store.set('qablak.host', JSON.stringify({ cid, until: now + 4500 }));
        try { cur = JSON.parse(store.get('qablak.host') || 'null'); } catch (e) { cur = null; }
        return !!cur && cur.cid === cid;
      },
      async write(json) {
        store.set('qablak.state', json);
        if (bc) bc.postMessage({ t: 'state', json });
      },
      onState(cb) { stateCb = cb; },
      async send(intent) {
        if (bc) bc.postMessage({ t: 'intent', intent });
      },
      subscribeIntents(cb) { intentCb = cb; },
      unsubscribeIntents() { intentCb = null; },
      ack() {},
      initial: store.get('qablak.state'),
    };
  }

  function sharedTransport(db) {
    const stateRef = db.doc('qablak/state');
    const hostRef = db.doc('qablak/host');
    const intents = db.collection('qablak-intents');
    let unsubIntents = null;
    let stateCb = null;
    const deleting = new Set();
    stateRef.onSnapshot((snap) => {
      if (snap.exists && stateCb) stateCb(snap.data().json);
      if (!snap.exists && stateCb) stateCb(null);
    }, () => fallBackToLocal());
    return {
      kind: 'shared',
      async acquire() {
        const r = await hostRef.acquire({ holder: cid, ttlMs: 7000 });
        return !!r.acquired;
      },
      async write(json, rev) {
        await stateRef.set({ json, rev, at: Date.now() });
      },
      onState(cb) { stateCb = cb; },
      async send(intent) {
        await intents.doc(intent.id).set({ json: JSON.stringify(intent), at: intent.at });
      },
      subscribeIntents(cb) {
        if (unsubIntents) return;
        unsubIntents = intents.orderBy('at').limit(100).onSnapshot((snap) => {
          const list = [];
          for (const d of snap.docs) {
            try { list.push({ id: d.id, intent: JSON.parse(d.data().json) }); } catch (e) { /* skip */ }
          }
          cb(list);
        }, () => {});
      },
      unsubscribeIntents() { if (unsubIntents) { unsubIntents(); unsubIntents = null; } },
      ack(appliedIds) {
        for (const id of appliedIds) {
          if (!handled.has(id) || deleting.has(id)) continue;
          deleting.add(id);
          intents.doc(id).delete().catch(() => {});
        }
      },
    };
  }

  // On a normal website (Vercel): the same protocol over /api/sync, by polling
  let httpPeers = false;
  function httpTransport() {
    const api = (body) => fetch('/api/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
    let stateCb = null;
    let intentCb = null;
    let ver = -1;
    let fails = 0;
    let closed = false;
    const failed = () => { fails += 1; if (fails >= 6 && !closed) { closed = true; httpPeers = false; fallBackToLocal(); } };
    async function poll() {
      if (closed) return;
      try {
        const r = await api({ op: 'state', since: ver });
        fails = 0;
        if (r.empty) { if (ver === -1 && stateCb) stateCb(null); ver = 0; }
        else if (typeof r.json === 'string') { ver = r.ver; if (stateCb) stateCb(r.json); }
      } catch (e) { failed(); }
      setTimeout(poll, isHost ? 3000 : document.hidden ? 4000 : 900);
    }
    async function take() {
      if (closed) return;
      if (intentCb) {
        try {
          const r = await api({ op: 'take' });
          fails = 0;
          if (r.intents && r.intents.length && intentCb) intentCb(r.intents.map((it) => ({ id: it.id, intent: it })));
        } catch (e) { failed(); }
      }
      setTimeout(take, intentCb ? 700 : 1500);
    }
    async function hello() {
      if (closed) return;
      try {
        const r = await api({ op: 'hello', cid, app: role });
        httpPeers = true;
        peers = (r.peers || []).map((p) => ({ app: p.app || null, me: p.cid === cid }));
        if (!peers.some((p) => p.me)) peers.push({ app: role, me: true });
        emitStatus();
      } catch (e) { /* presence is a nicety */ }
      setTimeout(hello, 3000);
    }
    window.addEventListener('pagehide', () => { try { navigator.sendBeacon('/api/sync', new Blob([JSON.stringify({ op: 'bye', cid })], { type: 'application/json' })); } catch (e) { /* ignore */ } });
    setTimeout(poll, 0);
    setTimeout(take, 700);
    setTimeout(hello, 200);
    return {
      kind: 'http',
      async acquire() { const r = await api({ op: 'acquire', cid }); return !!r.acquired; },
      async write(json) { const r = await api({ op: 'write', json }); ver = r.ver; },
      onState(cb) { stateCb = cb; },
      async send(intent) { await api({ op: 'send', intent }); },
      subscribeIntents(cb) { intentCb = cb; },
      unsubscribeIntents() { intentCb = null; },
      ack() {},
      close() { closed = true; httpPeers = false; },
    };
  }

  function useTransport(t) {
    transport = t;
    t.onState((json) => {
      if (json == null) return;
      adopt(json);
    });
  }

  function fallBackToLocal() {
    if (mode === 'local') return;
    if (transport && transport.close) transport.close();
    mode = 'local';
    isHost = false;
    useTransport(localTransport());
    elect();
    emitStatus();
  }

  // ---------- Who has which app open: room when shared, otherwise other tabs of this browser ----------
  let room = null;
  let localBc = null;
  const localPeers = new Map();
  function localPeersChanged() {
    if (room || httpPeers) return;
    const now = Date.now();
    for (const [k, v] of localPeers) if (now - v.at > 5000) localPeers.delete(k);
    peers = [{ app: role, me: true }, ...[...localPeers.values()].map((v) => ({ app: v.app, me: false }))];
    emitStatus();
  }
  setInterval(() => {
    if (localBc) safe(() => localBc.postMessage({ t: 'presence', cid, app: role }));
    localPeersChanged();
  }, 2000);
  window.addEventListener('pagehide', () => { if (localBc) safe(() => localBc.postMessage({ t: 'bye', cid })); });
  function publishPresence() {
    if (room) room.presence({ app: role }).catch(() => {});
    if (localBc) safe(() => localBc.postMessage({ t: 'presence', cid, app: role }));
    localPeersChanged();
  }
  function watchRoom(r) {
    room = r;
    publishPresence();
    r.onPeers((change) => {
      peers = change.peers.filter((p) => p.kind === 'viewer').map((p) => ({ app: p.presence && typeof p.presence.app === 'string' ? p.presence.app : null, me: p.sameTab }));
      emitStatus();
    }, () => { room = null; peers = []; emitStatus(); });
  }

  // ---------- Start ----------
  async function start() {
    // Render at once from this browser's last state, then upgrade to shared when the platform answers.
    const local = localTransport();
    mode = 'local';
    useTransport(local);
    if (local.initial) adopt(local.initial);
    if (!S) S = Engine.fresh({ lang: store.get('qablak.lang') || 'ar' });
    emit();
    elect();
    emitStatus();

    const claude = window.claude;
    if (!claude || typeof claude.use !== 'function') { startHttp(); return; }
    let db = null;
    let user = null;
    try {
      [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    } catch (e) { db = null; }
    claude.use('room').then((r) => { if (r) watchRoom(r); }).catch(() => {});
    if (!db) return;
    let canWrite = null;
    try { canWrite = user && user.can ? await user.can('data.write') : null; } catch (e) { canWrite = null; }
    if (canWrite === false) return;
    try {
      const probe = db.doc(`qablak/probe-${cid}`);
      await probe.set({ at: Date.now() });
      probe.delete().catch(() => {});
    } catch (e) { return; }

    // Switch: stop being the local host, follow the shared state, then elect a shared host.
    clearTimeout(elect.timer);
    if (isHost) transport.unsubscribeIntents();
    isHost = false;
    const localState = S;
    const shared = sharedTransport(db);
    mode = 'shared';
    let first = true;
    transport = shared;
    shared.onState((json) => {
      if (json == null) {
        if (first) { first = false; S = localState; emit(); elect(); }
        return;
      }
      adopt(json);
      if (first) { first = false; elect(); }
    });
    setTimeout(() => { if (first) { first = false; elect(); } }, 6000);
    emitStatus();
  }

  // A website with /api/sync and Redis behind it shares the demo between devices
  async function startHttp() {
    if (!/^https?:$/.test(location.protocol)) return;
    let info = null;
    try { const r = await fetch('/api/sync', { cache: 'no-store' }); if (r.ok) info = await r.json(); } catch (e) { info = null; }
    if (!info || !info.kv) return;
    clearTimeout(elect.timer);
    if (isHost) transport.unsubscribeIntents();
    isHost = false;
    const localState = S;
    const t = httpTransport();
    mode = 'shared';
    let first = true;
    transport = t;
    t.onState((json) => {
      if (json == null) {
        if (first) { first = false; S = localState; emit(); elect(); }
        return;
      }
      adopt(json);
      if (first) { first = false; elect(); }
    });
    setTimeout(() => { if (first) { first = false; elect(); } }, 6000);
    emitStatus();
  }

  return {
    start,
    get state() { return S; },
    on(fn) { listeners.push(fn); },
    onStatus(fn) { statusListeners.push(fn); },
    status,
    setRole(r) { role = r; publishPresence(); },
    dispatch(intent) {
      const it = { ...intent, id: intent.id || rid(), at: Date.now(), cid };
      if (it.type === 'lang') store.set('qablak.lang', it.lang);
      if (isHost) applyIntent(it);
      else if (transport) transport.send(it).catch(() => fallBackToLocal());
      return it.id;
    },
    rid,
  };
})();
