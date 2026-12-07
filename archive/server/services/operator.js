// A stand-in for the fiber operator's systems: port inventory, customer accounts, notifications,
// technician scheduling. Qablak calls these through a narrow API; it never touches billing or collection.
const store = require('../store');

function getPort(unitId) {
  const s = store.getState();
  const unit = s.units.find((u) => u.id === unitId);
  if (!unit) return null;
  const port = s.ports[unit.portId];
  const account = port.accountId ? s.accounts[port.accountId] : null;
  return {
    portId: port.id,
    unitId,
    status: port.status,
    account: account
      ? { id: account.id, status: account.status, balanceSAR: account.balanceSAR, holder: account.holder }
      : null,
  };
}

// Frees a held port and reserves it for the new tenant. The old account keeps its balance: debt follows the person.
function releasePort({ portId, newLeaseId }) {
  const s = store.getState();
  const port = s.ports[portId];
  if (!port) throw new Error(`Unknown port ${portId}`);
  const previousAccountId = port.accountId;
  if (previousAccountId && s.accounts[previousAccountId]) {
    s.accounts[previousAccountId].status = 'closed_debt_retained';
  }
  port.status = 'reserved';
  port.accountId = null;
  port.reservedFor = newLeaseId;
  return { portId, status: port.status, previousAccountId, debtRetainedSAR: previousAccountId ? s.accounts[previousAccountId].balanceSAR : 0 };
}

function reservePort({ portId, newLeaseId }) {
  const s = store.getState();
  const port = s.ports[portId];
  port.status = 'reserved';
  port.reservedFor = newLeaseId;
  return { portId, status: port.status };
}

function notifyAccount({ accountId, text }) {
  const s = store.getState();
  const account = s.accounts[accountId];
  const n = { to: account ? account.phoneMasked || accountId : accountId, accountId, text, at: new Date().toISOString() };
  s.notifications.push(n);
  return n;
}

function availableSlots({ fromDate, count = 3 }) {
  const s = store.getState();
  return s.slots.filter((sl) => !sl.taken && sl.date >= fromDate).slice(0, count);
}

function bookSlot({ date, window }) {
  const s = store.getState();
  const slot = s.slots.find((sl) => sl.date === date && sl.window === window && !sl.taken);
  if (!slot) return null;
  slot.taken = true;
  return { date: slot.date, window: slot.window, technician: { ar: 'م. ناصر', en: 'Eng. Nasser' } };
}

function freeSlot({ date, window }) {
  const s = store.getState();
  const slot = s.slots.find((sl) => sl.date === date && sl.window === window);
  if (slot) slot.taken = false;
}

function activateService({ portId, tenantName }) {
  const s = store.getState();
  s.counters.account += 1;
  const id = `ACC-${s.counters.account}`;
  const port = s.ports[portId];
  s.accounts[id] = { id, unitId: port.unitId, holder: { ar: tenantName, en: tenantName }, status: 'active', balanceSAR: 0 };
  port.status = 'active';
  port.accountId = id;
  delete port.reservedFor;
  return { accountId: id, portId, status: 'active' };
}

module.exports = { getPort, releasePort, reservePort, notifyAccount, availableSlots, bookSlot, freeSlot, activateService };
