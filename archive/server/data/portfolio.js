// A synthetic portfolio for the ghost-port radar: Riyadh buildings with their fiber panels, as an
// operator's inventory would list them. Fictional, but generated from a fixed seed, so every run and
// every reset shows the same numbers. Building 14 (the live demo building) is read from the live state.

const DISTRICTS = [
  { ar: 'الملقا', en: 'Al Malqa' }, { ar: 'الياسمين', en: 'Al Yasmin' }, { ar: 'حطين', en: 'Hittin' },
  { ar: 'العارض', en: 'Al Arid' }, { ar: 'القيروان', en: 'Al Qirawan' }, { ar: 'الصحافة', en: 'Al Sahafa' },
  { ar: 'الربيع', en: 'Al Rabi' }, { ar: 'النخيل', en: 'Al Nakheel' }, { ar: 'الورود', en: 'Al Wurud' },
  { ar: 'السليمانية', en: 'As Sulimaniyah' }, { ar: 'المروج', en: 'Al Muruj' }, { ar: 'الندى', en: 'An Nada' },
  { ar: 'الغدير', en: 'Al Ghadir' }, { ar: 'قرطبة', en: 'Qurtubah' }, { ar: 'اليرموك', en: 'Al Yarmuk' },
  { ar: 'الرمال', en: 'Ar Rimal' }, { ar: 'المونسية', en: 'Al Munsiyah' }, { ar: 'ظهرة لبن', en: 'Dhahrat Laban' },
  { ar: 'عرقة', en: 'Irqah' }, { ar: 'طويق', en: 'Tuwaiq' }, { ar: 'الحزم', en: 'Al Hazm' },
  { ar: 'الشفا', en: 'Ash Shifa' }, { ar: 'العزيزية', en: 'Al Aziziyah' }, { ar: 'النسيم', en: 'An Nasim' },
  { ar: 'الروضة', en: 'Ar Rawdah' }, { ar: 'الفلاح', en: 'Al Falah' }, { ar: 'الواحة', en: 'Al Wahah' },
  { ar: 'المصيف', en: 'Al Masif' }, { ar: 'التعاون', en: 'At Taawun' }, { ar: 'الازدهار', en: 'Al Izdihar' },
  { ar: 'النرجس', en: 'Al Narjis' }, { ar: 'الملز', en: 'Al Malaz' }, { ar: 'السويدي', en: 'As Suwaidi' },
  { ar: 'لبن', en: 'Laban' }, { ar: 'بدر', en: 'Badr' },
];

// mulberry32: a tiny deterministic random generator.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const between = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));

function createPortfolio(seed) {
  const r = rng(20261204); // Telethon 2026 opening day
  const buildings = [];
  let accountNo = 30100;

  DISTRICTS.forEach((district, i) => {
    const number = between(r, 3, 58);
    const flats = [6, 8, 8, 10, 12, 12, 16, 18, 24][between(r, 0, 8)];
    const ports = [];
    for (let n = 1; n <= flats; n++) {
      const roll = r();
      const port = { id: `P${n}`, unit: n, status: 'active' };
      if (roll > 0.8 && roll <= 0.885) {
        port.status = 'free';
      } else if (roll > 0.885) {
        // A suspended account still holds the port. What Ejar says about its holder decides the verdict.
        accountNo += between(r, 3, 40);
        port.status = 'held';
        port.accountId = `ACC-${accountNo}`;
        port.balanceSAR = between(r, 9, 95) * 10;
        const why = r();
        if (why < 0.58) port.holderLease = { status: 'ended', endedDaysAgo: between(r, 4, 74) };
        else if (why < 0.86) port.holderLease = { status: 'active', overdueDays: between(r, 31, 120) };
        else port.holderLease = null; // no documented lease: owner-occupied or never on Ejar
      }
      ports.push(port);
    }
    buildings.push({
      id: `B${101 + i}`,
      name: { ar: `عمارة ${district.ar} ${number}`, en: `${district.en} Building ${number}` },
      district,
      panelId: `FDB-${101 + i}`,
      ports,
    });
  });

  return {
    live: seed.building.id, // B14 is read from the live state, not stored here
    buildings,
    lastScan: null,
    releasedTotal: 0,
  };
}

module.exports = { createPortfolio };
