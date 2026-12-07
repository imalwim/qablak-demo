// Ghost-port radar: compares the operator's port inventory with Ejar's lease records and finds fiber
// ports still held by an account whose holder's lease has ended. Same rule as a single request:
//   holder's lease ended            -> can be released now (debt stays on the holder's account)
//   holder's lease still active     -> not a ghost: they still live there, so it's a billing matter
//   no lease on record for the flat -> a person reviews it
const store = require('../store');

const DAY = 24 * 60 * 60 * 1000;

function daysBetween(fromIso, toIso) {
  return Math.round((new Date(`${toIso}T12:00:00`) - new Date(`${fromIso}T12:00:00`)) / DAY);
}

// Building 14 in the same shape as the synthetic buildings, read from the live state.
function liveBuilding() {
  const s = store.getState();
  const ports = s.units.map((u) => {
    const p = s.ports[u.portId];
    const port = { id: p.id, unit: u.number, status: p.status };
    if (p.status === 'held') {
      const account = s.accounts[p.accountId];
      const lease = Object.values(s.leases).find((l) => l.accountId === p.accountId);
      port.accountId = p.accountId;
      port.balanceSAR = account ? account.balanceSAR : 0;
      if (!lease) port.holderLease = null;
      else if (lease.status === 'ended') port.holderLease = { status: 'ended', endedDaysAgo: daysBetween(lease.end, s.today) };
      else port.holderLease = { status: 'active', overdueDays: 45 };
    }
    if (p.releasedByRadar) port.released = true;
    return port;
  });
  return { id: s.building.id, name: s.building.name, district: { ar: 'النرجس', en: 'Al Narjis' }, panelId: s.building.panelId, ports, live: true };
}

function allBuildings() {
  const s = store.getState();
  return [liveBuilding(), ...s.portfolio.buildings];
}

function verdictFor(port) {
  if (!port.holderLease) return 'review';
  return port.holderLease.status === 'ended' ? 'eligible' : 'living';
}

function view() {
  const s = store.getState();
  return {
    buildings: allBuildings().map((b) => ({
      id: b.id,
      name: b.name,
      district: b.district,
      panelId: b.panelId,
      live: !!b.live,
      ports: b.ports.map((p) => ({ id: p.id, unit: p.unit, status: p.status, released: !!p.released })),
    })),
    lastScan: s.portfolio.lastScan,
    releasedTotal: s.portfolio.releasedTotal,
  };
}

function scan() {
  const s = store.getState();
  const findings = [];
  let portsScanned = 0;
  for (const b of allBuildings()) {
    for (const p of b.ports) {
      portsScanned += 1;
      if (p.status !== 'held') continue;
      const verdict = verdictFor(p);
      findings.push({
        id: `${b.id}:${p.id}`,
        buildingId: b.id,
        building: b.name,
        district: b.district,
        portId: p.id,
        unit: p.unit,
        accountId: p.accountId,
        balanceSAR: p.balanceSAR,
        verdict,
        leaseEndedDaysAgo: verdict === 'eligible' ? p.holderLease.endedDaysAgo : null,
        overdueDays: verdict === 'living' ? p.holderLease.overdueDays : null,
        idleDays: verdict === 'eligible' ? p.holderLease.endedDaysAgo : 0,
        released: false,
        live: !!b.live,
      });
    }
  }
  const order = { eligible: 0, review: 1, living: 2 };
  findings.sort((a, b) => order[a.verdict] - order[b.verdict] || (b.idleDays || 0) - (a.idleDays || 0));
  s.portfolio.lastScan = { at: new Date().toISOString(), buildingsScanned: allBuildings().length, portsScanned, findings };
  return s.portfolio.lastScan;
}

// Releases every eligible port from the last scan (or the ids given). Debt stays on the old account.
function release(ids) {
  const s = store.getState();
  const scanResult = s.portfolio.lastScan;
  if (!scanResult) return { released: 0, notices: 0, debtRetainedSAR: 0 };
  const wanted = ids && ids.length ? new Set(ids) : null;
  let released = 0;
  let debt = 0;
  for (const f of scanResult.findings) {
    if (f.verdict !== 'eligible' || f.released || (wanted && !wanted.has(f.id))) continue;
    if (f.live) {
      const port = s.ports[f.portId];
      if (port.status !== 'held' || port.accountId !== f.accountId) continue; // already handled by a request
      const account = s.accounts[f.accountId];
      if (account) account.status = 'closed_debt_retained';
      port.status = 'free';
      port.accountId = null;
      port.releasedByRadar = true;
      const unit = s.units.find((u) => u.portId === f.portId);
      s.notifications.push({
        to: account && account.phoneMasked ? account.phoneMasked : f.accountId,
        accountId: f.accountId,
        text: {
          ar: `عميلنا العزيز: انتهى عقد إيجارك في ${s.building.name.ar}، ${unit.label.ar} حسب منصة إيجار، فتم تحرير منفذ الألياف. المبلغ المستحق (${f.balanceSAR} ريال) باقٍ على حسابك. انتقلت لبيت جديد؟ نقدر ننقل اشتراكك له.`,
          en: `Your Ejar lease for ${unit.label.en}, ${s.building.name.en} has ended, so the fiber port has been released. Your outstanding balance of SAR ${f.balanceSAR} stays on your account. Moved somewhere new? We can move your subscription there.`,
        },
        at: new Date().toISOString(),
      });
    } else {
      const b = s.portfolio.buildings.find((x) => x.id === f.buildingId);
      const port = b && b.ports.find((p) => p.id === f.portId);
      if (!port || port.status !== 'held') continue;
      port.status = 'free';
      port.released = true;
    }
    f.released = true;
    released += 1;
    debt += f.balanceSAR;
  }
  s.portfolio.releasedTotal += released;
  return { released, notices: released, debtRetainedSAR: debt };
}

module.exports = { view, scan, release };
