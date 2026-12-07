// Qablak demo server. Zero dependencies: run with `node server/server.js` (Node 18+).
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');

// Load .env before anything reads process.env.
(function loadEnv() {
  const file = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !line.trim().startsWith('#') && process.env[m[1]] === undefined) {
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  }
})();

const store = require('./store');
const ejar = require('./services/ejar');
const operator = require('./services/operator');
const radar = require('./services/radar');
const agent = require('./agent');
const { LANDLORD_TIMEOUT_MS } = require('./agent/tools');
const { SCENARIOS } = require('./data/seed');

const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8' };

// The address phones should open. QABLAK_PUBLIC_URL wins (for a tunnel); otherwise the laptop's Wi-Fi address.
function lanUrl() {
  if (process.env.QABLAK_PUBLIC_URL) return process.env.QABLAK_PUBLIC_URL.replace(/\/$/, '');
  const candidates = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list || []) {
      if (a.family === 'IPv4' && !a.internal) candidates.push(a.address);
    }
  }
  const privateFirst = candidates.sort((a, b) => score(b) - score(a));
  return privateFirst.length ? `http://${privateFirst[0]}:${PORT}` : null;
  function score(ip) {
    if (ip.startsWith('192.168.')) return 3;
    if (ip.startsWith('172.20.10.')) return 3; // iPhone hotspot
    if (ip.startsWith('10.')) return 2;
    if (/^172\.(1[6-9]|2\d|3[01])\./.test(ip)) return 1;
    return 0;
  }
}

function send(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 1e6) req.destroy();
    });
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (err) {
        reject(new Error('Invalid JSON'));
      }
    });
  });
}

// What the browser may see. Conversation history for the API stays server-side.
function publicCase(c) {
  if (!c) return null;
  const { history, ...rest } = c;
  const lease = ejar.getLease(c.leaseId);
  return { ...rest, moveIn: lease ? lease.start : null, portReleaseMs: portReleaseMs(c) };
}

function portReleaseMs(c) {
  return c.portReleasedAt ? new Date(c.portReleasedAt) - new Date(c.createdAt) : null;
}

// A short row for lists (operator console, tenant app looking for the newest case).
function caseSummary(c) {
  const s = store.getState();
  const unit = s.units.find((u) => u.id === c.unitId);
  const current = c.steps.find((st) => st.status === 'active' || st.status === 'blocked') || c.steps.find((st) => st.status === 'pending');
  return {
    id: c.id,
    unitId: c.unitId,
    unitLabel: unit ? unit.label : null,
    building: s.building.name,
    tenantName: c.tenantName,
    status: c.status,
    createdAt: c.createdAt,
    landlordApproval: c.landlordApproval,
    technician: c.technician,
    stepsDone: c.steps.filter((st) => st.status === 'done' || st.status === 'skipped').length,
    stepsTotal: c.steps.length,
    currentStep: current ? { key: current.key, label: current.label, status: current.status } : null,
    portReleaseMs: portReleaseMs(c),
  };
}

function approvalRow(c) {
  const s = store.getState();
  const unit = s.units.find((u) => u.id === c.unitId);
  const lease = ejar.getLease(c.leaseId);
  return {
    caseId: c.id,
    status: c.landlordApproval,
    building: s.building.name,
    unitLabel: unit ? unit.label : null,
    tenantName: c.tenantName,
    leaseId: c.leaseId,
    moveIn: lease ? lease.start : null,
    requestedAt: c.approvalRequestedAt,
    decidedAt: c.approvalDecidedAt,
  };
}

function publicState() {
  const s = store.getState();
  return {
    lang: store.getLang(),
    epoch: s.epoch,
    today: s.today,
    defaultMoveIn: s.defaultMoveIn,
    selectedUnit: s.selectedUnit,
    building: s.building,
    units: s.units,
    ports: s.ports,
    accounts: Object.fromEntries(Object.values(s.accounts).map((a) => [a.id, { id: a.id, unitId: a.unitId, status: a.status, holder: a.holder, balanceSAR: a.balanceSAR }])),
    leases: s.leases,
    notifications: s.notifications,
    caseCount: Object.keys(s.cases).length,
    pendingApprovals: Object.values(s.cases).filter((c) => c.landlordApproval === 'pending').length,
  };
}

async function api(req, res, url) {
  const parts = url.pathname.split('/').filter(Boolean); // ['api', ...]
  const method = req.method;

  if (method === 'GET' && parts[1] === 'config') {
    return send(res, 200, {
      mode: agent.mode(),
      model: agent.mode() === 'live' ? agent.model : null,
      scenarios: SCENARIOS,
      lanUrl: lanUrl(),
      landlordTimeoutMs: LANDLORD_TIMEOUT_MS,
    });
  }
  if (method === 'GET' && parts[1] === 'state') return send(res, 200, publicState());
  if (method === 'POST' && parts[1] === 'reset') {
    const body = await readBody(req);
    const unitId = SCENARIOS.some((sc) => sc.unitId === body.unitId) ? body.unitId : undefined;
    store.reset(unitId);
    return send(res, 200, publicState());
  }
  // One language for every screen: switching on any device switches all of them.
  if (method === 'POST' && parts[1] === 'lang') {
    const body = await readBody(req);
    return send(res, 200, { lang: store.setLang(body.lang) });
  }

  // Ejar (simulated): document a lease.
  if (method === 'POST' && parts[1] === 'leases') {
    const body = await readBody(req);
    if (!body.unitId || !body.tenantName) return send(res, 400, { error: 'unitId and tenantName are required' });
    const lease = ejar.signLease({ unitId: body.unitId, tenantName: String(body.tenantName).slice(0, 40), moveIn: body.moveIn });
    return send(res, 201, lease);
  }

  // Qablak: open a fiber request for a lease (after Nafath consent on the Ejar screen).
  if (parts[1] === 'cases' && parts.length === 2) {
    if (method === 'GET') return send(res, 200, { cases: store.listCases().map(caseSummary) });
    if (method === 'POST') {
      const body = await readBody(req);
      const lease = ejar.getLease(body.leaseId);
      if (!lease) return send(res, 404, { error: 'lease not found' });
      const existing = store.listCases().find((c) => c.leaseId === lease.id);
      if (existing) return send(res, 200, publicCase(existing));
      const c = store.createCase({ leaseId: lease.id, unitId: lease.unitId, tenantName: lease.tenant.en, lang: store.getLang() });
      agent.startCase(c.id);
      return send(res, 201, publicCase(c));
    }
  }

  if (parts[1] === 'cases' && parts[2]) {
    const c = parts[2] === 'latest' ? store.listCases()[0] : store.getCase(parts[2]);
    if (!c) return send(res, 404, { error: 'case not found' });

    if (method === 'GET' && parts.length === 3) return send(res, 200, publicCase(c));

    if (method === 'POST' && parts[3] === 'messages') {
      const body = await readBody(req);
      const text = String(body.text || '').trim().slice(0, 500);
      if (!text) return send(res, 400, { error: 'text is required' });
      if (body.lang === 'ar' || body.lang === 'en') c.lang = body.lang;
      store.addMessage(c.id, 'tenant', text);
      await agent.chat(c.id, text);
      return send(res, 200, publicCase(c));
    }

    // Simulates the technician finishing the installation on visit day.
    if (method === 'POST' && parts[3] === 'complete-install') {
      if (!c.technician) return send(res, 409, { error: 'no technician visit booked' });
      if (c.status === 'online') return send(res, 200, publicCase(c));
      const unit = store.getState().units.find((u) => u.id === c.unitId);
      const result = operator.activateService({ portId: unit.portId, tenantName: c.tenantName });
      c.newAccountId = result.accountId;
      c.status = 'online';
      store.setStep(c.id, 'online', 'done', { ar: `حساب جديد ${result.accountId} على المنفذ ${unit.portId}`, en: `New account ${result.accountId} on port ${unit.portId}` });
      store.addLog(c.id, { type: 'tool', tool: 'activate_service', input: { port_id: unit.portId }, output: result });
      store.addMessage(c.id, 'agent', { ar: `الإنترنت شغال عندك يا ${c.tenantName}. مبروك البيت الجديد!`, en: `Your internet is live, ${c.tenantName}. Enjoy the new home!` });
      return send(res, 200, publicCase(c));
    }
  }

  // Landlord app: building-access requests and one-tap decisions.
  if (parts[1] === 'approvals') {
    if (method === 'GET' && parts.length === 2) {
      const rows = store.listCases().filter((c) => c.landlordApproval !== 'not_requested').map(approvalRow);
      return send(res, 200, {
        landlord: store.getState().building.landlord,
        building: store.getState().building.name,
        pending: rows.filter((r) => r.status === 'pending'),
        history: rows.filter((r) => r.status !== 'pending'),
      });
    }
    if (method === 'POST' && parts[2]) {
      const c = store.getCase(parts[2]);
      if (!c) return send(res, 404, { error: 'case not found' });
      if (c.landlordApproval !== 'pending') return send(res, 409, { error: 'no pending request', status: c.landlordApproval });
      const body = await readBody(req);
      if (body.decision !== 'approve' && body.decision !== 'decline') return send(res, 400, { error: 'decision must be approve or decline' });
      c.landlordApproval = body.decision === 'approve' ? 'approved' : 'declined';
      c.approvalDecidedAt = new Date().toISOString();
      return send(res, 200, approvalRow(c));
    }
  }

  // Operator console: ghost-port radar across the portfolio.
  if (parts[1] === 'portfolio') {
    if (method === 'GET' && parts.length === 2) return send(res, 200, radar.view());
    if (method === 'POST' && parts[2] === 'scan') return send(res, 200, radar.scan());
    if (method === 'POST' && parts[2] === 'release') {
      const body = await readBody(req);
      const result = radar.release(Array.isArray(body.ids) ? body.ids : null);
      return send(res, 200, { ...result, lastScan: store.getState().portfolio.lastScan });
    }
  }

  return send(res, 404, { error: 'not found' });
}

// "/" is the hub, "/ejar" serves ejar.html, and so on.
function serveStatic(req, res, url) {
  let rel = decodeURIComponent(url.pathname);
  if (rel === '/' || rel === '') rel = '/index.html';
  else if (!path.extname(rel)) rel = `${rel.replace(/\/$/, '')}.html`;
  const filePath = path.join(PUBLIC_DIR, rel);
  if (!filePath.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403);
    return res.end();
  }
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(302, { location: '/' });
      return res.end();
    }
    res.writeHead(200, { 'content-type': TYPES[path.extname(filePath)] || 'application/octet-stream', 'cache-control': 'no-cache' });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  try {
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    return serveStatic(req, res, url);
  } catch (err) {
    return send(res, 500, { error: err.message });
  }
});

server.listen(PORT, () => {
  const lan = lanUrl();
  console.log(`Qablak demo running (mode: ${agent.mode()}${agent.mode() === 'live' ? `, model: ${agent.model}` : ''})`);
  console.log(`  This laptop:  http://localhost:${PORT}`);
  if (lan) console.log(`  Phones:       ${lan}   (same Wi-Fi as this laptop)`);
});
