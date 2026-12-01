// Qablak demo server. Zero dependencies: run with `node server/server.js` (Node 18+).
const fs = require('fs');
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
const agent = require('./agent');
const { SCENARIOS } = require('./data/seed');

const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json' };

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

// What the browser may see. Previous tenants stay masked; conversation history for the API stays server-side.
function publicCase(c) {
  if (!c) return null;
  const { history, ...rest } = c;
  return rest;
}

function publicState() {
  const s = store.getState();
  return {
    today: s.today,
    defaultMoveIn: s.defaultMoveIn,
    building: s.building,
    units: s.units,
    ports: s.ports,
    accounts: Object.fromEntries(Object.values(s.accounts).map((a) => [a.id, { id: a.id, unitId: a.unitId, status: a.status, holder: a.holder, balanceSAR: a.balanceSAR }])),
    leases: s.leases,
    notifications: s.notifications,
  };
}

async function api(req, res, url) {
  const parts = url.pathname.split('/').filter(Boolean); // ['api', ...]
  const method = req.method;

  if (method === 'GET' && parts[1] === 'config') {
    return send(res, 200, { mode: agent.mode(), model: agent.mode() === 'live' ? agent.model : null, scenarios: SCENARIOS });
  }
  if (method === 'GET' && parts[1] === 'state') return send(res, 200, publicState());
  if (method === 'POST' && parts[1] === 'reset') {
    store.reset();
    return send(res, 200, publicState());
  }

  // Ejar (simulated): document a lease.
  if (method === 'POST' && parts[1] === 'leases') {
    const body = await readBody(req);
    if (!body.unitId || !body.tenantName) return send(res, 400, { error: 'unitId and tenantName are required' });
    const lease = ejar.signLease({ unitId: body.unitId, tenantName: String(body.tenantName).slice(0, 40), moveIn: body.moveIn });
    return send(res, 201, lease);
  }

  // Qablak: open a fiber request for a lease (after Nafath consent in the UI).
  if (method === 'POST' && parts[1] === 'cases' && parts.length === 2) {
    const body = await readBody(req);
    const lease = ejar.getLease(body.leaseId);
    if (!lease) return send(res, 404, { error: 'lease not found' });
    const c = store.createCase({ leaseId: lease.id, unitId: lease.unitId, tenantName: lease.tenant.en, lang: body.lang === 'en' ? 'en' : 'ar' });
    agent.startCase(c.id);
    return send(res, 201, publicCase(c));
  }

  if (parts[1] === 'cases' && parts[2]) {
    const c = store.getCase(parts[2]);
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

    if (method === 'POST' && parts[3] === 'lang') {
      const body = await readBody(req);
      if (body.lang === 'ar' || body.lang === 'en') c.lang = body.lang;
      return send(res, 200, publicCase(c));
    }

    // Simulates the technician finishing the installation on visit day.
    if (method === 'POST' && parts[3] === 'complete-install') {
      if (!c.technician) return send(res, 409, { error: 'no technician visit booked' });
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

  return send(res, 404, { error: 'not found' });
}

function serveStatic(req, res, url) {
  let filePath = path.join(PUBLIC_DIR, decodeURIComponent(url.pathname));
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end();
  }
  if (url.pathname === '/' || !path.extname(filePath)) filePath = path.join(PUBLIC_DIR, 'index.html');
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'content-type': 'text/plain' });
      return res.end('Not found');
    }
    res.writeHead(200, { 'content-type': TYPES[path.extname(filePath)] || 'application/octet-stream' });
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
  console.log(`Qablak demo running on http://localhost:${PORT}  (mode: ${agent.mode()}${agent.mode() === 'live' ? `, model: ${agent.model}` : ''})`);
});
