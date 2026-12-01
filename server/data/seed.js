// Mock data for the Qablak demo.
// Everything here is fictional: one building in Al Narjis (Riyadh) with an 8-port fiber panel,
// the leases Ejar would hold for its flats, and the operator accounts that hold each port.

function isoDate(base, days) {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function createSeed(now = new Date()) {
  const today = isoDate(now, 0);

  const building = {
    id: 'B14',
    name: { ar: 'عمارة النرجس 14', en: 'Al Narjis Building 14' },
    district: { ar: 'حي النرجس، الرياض', en: 'Al Narjis, Riyadh' },
    nationalAddress: 'RNAA 4521',
    panelId: 'FDB-14',
    landlord: { name: { ar: 'أبو فهد (المالك)', en: 'Abu Fahad (landlord)' } },
    // The building's telecom room is locked: the landlord must approve each installation visit.
    landlordApprovalRequired: true,
  };

  const units = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({
    id: `U${n}`,
    number: n,
    floor: Math.ceil(n / 2),
    portId: `P${n}`,
    label: { ar: `شقة ${n}`, en: `Flat ${n}` },
  }));

  // Operator accounts. ACC-7781 is the "ghost" account: its holder left flat 6 with unpaid bills.
  const accounts = {
    'ACC-1104': { id: 'ACC-1104', unitId: 'U1', holder: { ar: 'م*** ا***', en: 'M*** A***' }, status: 'active', balanceSAR: 0 },
    'ACC-5520': { id: 'ACC-5520', unitId: 'U3', holder: { ar: 'م*** ا***', en: 'M*** S***' }, status: 'active', balanceSAR: 0 },
    'ACC-3317': { id: 'ACC-3317', unitId: 'U4', holder: { ar: 'ن*** ا***', en: 'N*** Q***' }, status: 'active', balanceSAR: 0 },
    'ACC-2290': { id: 'ACC-2290', unitId: 'U5', holder: { ar: 'ع*** ا***', en: 'A*** H***' }, status: 'active', balanceSAR: 0 },
    'ACC-7781': { id: 'ACC-7781', unitId: 'U6', holder: { ar: 'س*** ا***', en: 'S*** D***' }, status: 'suspended_unpaid', balanceSAR: 438, phoneMasked: '+966 55 *** **19' },
    'ACC-6603': { id: 'ACC-6603', unitId: 'U7', holder: { ar: 'ف*** ا***', en: 'F*** R***' }, status: 'active', balanceSAR: 0 },
    'ACC-4418': { id: 'ACC-4418', unitId: 'U8', holder: { ar: 'ر*** ا***', en: 'R*** M***' }, status: 'active', balanceSAR: 0 },
  };

  // Port states: active (current resident), held (old account, blocks the flat), free, reserved (for a new tenant).
  const ports = {
    P1: { id: 'P1', unitId: 'U1', status: 'active', accountId: 'ACC-1104' },
    P2: { id: 'P2', unitId: 'U2', status: 'free', accountId: null },
    P3: { id: 'P3', unitId: 'U3', status: 'active', accountId: 'ACC-5520' },
    P4: { id: 'P4', unitId: 'U4', status: 'active', accountId: 'ACC-3317' },
    P5: { id: 'P5', unitId: 'U5', status: 'active', accountId: 'ACC-2290' },
    P6: { id: 'P6', unitId: 'U6', status: 'held', accountId: 'ACC-7781' },
    P7: { id: 'P7', unitId: 'U7', status: 'active', accountId: 'ACC-6603' },
    P8: { id: 'P8', unitId: 'U8', status: 'active', accountId: 'ACC-4418' },
  };

  // Ejar's view: documented leases per unit. accountId links a lease's tenant to an operator account
  // (in reality this is matched through the tenant's national ID with consent; here it is pre-linked).
  const leases = {
    'L-2023-0611': { id: 'L-2023-0611', unitId: 'U6', tenant: { ar: 'س*** ا***', en: 'S*** D***' }, accountId: 'ACC-7781', start: isoDate(now, -1100), end: isoDate(now, -30), status: 'ended' },
    'L-2024-0920': { id: 'L-2024-0920', unitId: 'U2', tenant: { ar: 'ه*** ا***', en: 'H*** T***' }, accountId: null, start: isoDate(now, -800), end: isoDate(now, -60), status: 'ended' },
    'L-2025-0304': { id: 'L-2025-0304', unitId: 'U3', tenant: { ar: 'م*** ا***', en: 'M*** S***' }, accountId: 'ACC-5520', start: isoDate(now, -270), end: isoDate(now, 95), status: 'active' },
  };

  // Technician visit windows for the next 10 days; a few are already taken.
  const windows = ['09:00-12:00', '13:00-16:00', '17:00-20:00'];
  const slots = [];
  for (let d = 0; d <= 10; d++) {
    for (const w of windows) {
      slots.push({ date: isoDate(now, d), window: w, taken: (d + w.length) % 4 === 0 });
    }
  }

  return {
    today,
    defaultMoveIn: isoDate(now, 2),
    building,
    units,
    accounts,
    ports,
    leases,
    slots,
    cases: {},
    notifications: [], // SMS-style messages the operator sent (e.g. to the previous tenant)
    counters: { lease: 3101, caseNo: 1041, account: 9000 },
  };
}

// The three stage scenarios.
const SCENARIOS = [
  { id: 'held', unitId: 'U6', title: { ar: 'شقة 6: المنفذ محجوز لساكن قديم', en: 'Flat 6: port held by an old account' } },
  { id: 'free', unitId: 'U2', title: { ar: 'شقة 2: المنفذ فاضي', en: 'Flat 2: port already free' } },
  { id: 'conflict', unitId: 'U3', title: { ar: 'شقة 3: عقد ساري لشخص ثاني', en: 'Flat 3: someone else’s lease is still active' } },
];

module.exports = { createSeed, SCENARIOS, isoDate };
