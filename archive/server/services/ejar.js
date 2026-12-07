// A stand-in for Ejar, the national lease platform.
// In production this would be an official integration that shares only what the decision needs:
// the unit, the lease status and the dates. Never the rent amount or the tenant's other details.
const store = require('../store');

function signLease({ unitId, tenantName, moveIn }) {
  const s = store.getState();
  const unit = s.units.find((u) => u.id === unitId);
  if (!unit) throw new Error(`Unknown unit ${unitId}`);
  s.counters.lease += 1;
  const id = `L-2026-${s.counters.lease}`;
  const start = moveIn || s.defaultMoveIn;
  const endDate = new Date(start);
  endDate.setFullYear(endDate.getFullYear() + 1);
  const lease = {
    id,
    unitId,
    tenant: { ar: tenantName, en: tenantName },
    accountId: null,
    start,
    end: endDate.toISOString().slice(0, 10),
    status: 'active',
    isNew: true,
  };
  s.leases[id] = lease;
  return lease;
}

function getLease(leaseId) {
  const s = store.getState();
  return s.leases[leaseId] || null;
}

// Leases documented for a unit, newest first. Tenant names come back masked except for the requester's own lease.
function getUnitLeaseHistory(unitId) {
  const s = store.getState();
  return Object.values(s.leases)
    .filter((l) => l.unitId === unitId)
    .sort((a, b) => (a.start < b.start ? 1 : -1))
    .map((l) => ({ id: l.id, unitId: l.unitId, start: l.start, end: l.end, status: l.status, accountId: l.accountId, isNew: !!l.isNew }));
}

module.exports = { signLease, getLease, getUnitLeaseHistory };
