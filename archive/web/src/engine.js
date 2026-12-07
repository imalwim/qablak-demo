/* ===== Engine: the whole demo backend, running in the browser =====
   One building with live cases (Ejar, operator, scripted agent) and a synthetic portfolio for the radar.
   The agent is a step machine stored in the state, so whichever device runs it can stop and another
   can carry on from the saved state. Everything here is fictional data. */
const Engine = (() => {
  const STEP_MS = 1100;
  const LANDLORD_TIMEOUT_MS = 30000;
  const MAX_CASES = 5;
  const MAX_LOG = 40;
  const DAY = 86400000;
  const VERSION = 3;
  const AI_TIMEOUT_MS = 35000;

  const iso = (base, days) => {
    const d = new Date(base);
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  };
  const both = (fn) => ({ ar: fn('ar'), en: fn('en') });
  const nowIso = (now) => new Date(now).toISOString();

  const WINDOWS = {
    '09:00-12:00': { ar: 'من 9 الصبح إلى 12 الظهر', en: '9am to 12pm' },
    '13:00-16:00': { ar: 'من 1 الظهر إلى 4 العصر', en: '1pm to 4pm' },
    '17:00-20:00': { ar: 'من 5 العصر إلى 8 الليل', en: '5pm to 8pm' },
  };
  const fmtDate = (d, lang) => new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(`${d}T12:00:00`));
  const slotText = (date, win, lang) => `${fmtDate(date, lang)}${lang === 'ar' ? '، ' : ', '}${WINDOWS[win][lang]}`;

  const STEP_DEFS = [
    ['lease_verified', 'التحقق من العقد في إيجار', 'Lease verified on Ejar'],
    ['port_checked', 'فحص منفذ الألياف', 'Fiber port checked'],
    ['previous_lease_checked', 'التأكد من انتهاء عقد الساكن السابق', 'Previous lease confirmed ended'],
    ['port_released', 'تحرير المنفذ', 'Port released'],
    ['previous_tenant_notified', 'إشعار الساكن السابق', 'Previous tenant notified'],
    ['landlord_approval', 'موافقة المالك على دخول غرفة الاتصالات', 'Landlord approves building access'],
    ['technician_booked', 'حجز موعد الفني', 'Technician booked'],
    ['online', 'الإنترنت يشتغل', 'Internet live'],
  ];

  const SCENARIOS = [
    { unitId: 'U6', title: { ar: 'شقة 6: المنفذ محجوز لساكن قديم', en: 'Flat 6: port held by an old account' } },
    { unitId: 'U2', title: { ar: 'شقة 2: المنفذ فاضي', en: 'Flat 2: port already free' } },
    { unitId: 'U3', title: { ar: 'شقة 3: عقد ساري لشخص ثاني', en: 'Flat 3: someone else’s lease is still active' } },
  ];

  // ---------- Seed ----------
  function fresh({ unitId = 'U6', lang = 'ar', caseCounter = 1041, now = Date.now() } = {}) {
    const LAYOUT_OF = { 1: 'B', 2: 'C', 3: 'B', 4: 'A', 5: 'B', 6: 'A', 7: 'C', 8: 'A' };
    const units = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ id: `U${n}`, number: n, floor: Math.ceil(n / 2), portId: `P${n}`, label: { ar: `شقة ${n}`, en: `Flat ${n}` }, layout: LAYOUT_OF[n] }));
    const acc = (id, unitId, holder, status, balanceSAR, phoneMasked) => ({ id, unitId, holder, status, balanceSAR, ...(phoneMasked ? { phoneMasked } : {}) });
    const accounts = {
      'ACC-1104': acc('ACC-1104', 'U1', { ar: 'م*** ا***', en: 'M*** A***' }, 'active', 0),
      'ACC-5520': acc('ACC-5520', 'U3', { ar: 'م*** ا***', en: 'M*** S***' }, 'active', 0),
      'ACC-3317': acc('ACC-3317', 'U4', { ar: 'ن*** ا***', en: 'N*** Q***' }, 'active', 0),
      'ACC-2290': acc('ACC-2290', 'U5', { ar: 'ع*** ا***', en: 'A*** H***' }, 'active', 0),
      'ACC-7781': acc('ACC-7781', 'U6', { ar: 'س*** ا***', en: 'S*** D***' }, 'suspended_unpaid', 438, '+966 55 *** **19'),
      'ACC-6603': acc('ACC-6603', 'U7', { ar: 'ف*** ا***', en: 'F*** R***' }, 'active', 0),
      'ACC-4418': acc('ACC-4418', 'U8', { ar: 'ر*** ا***', en: 'R*** M***' }, 'active', 0),
    };
    const port = (n, status, accountId) => ({ id: `P${n}`, unitId: `U${n}`, status, accountId });
    const ports = {
      P1: port(1, 'active', 'ACC-1104'), P2: port(2, 'free', null), P3: port(3, 'active', 'ACC-5520'), P4: port(4, 'active', 'ACC-3317'),
      P5: port(5, 'active', 'ACC-2290'), P6: port(6, 'held', 'ACC-7781'), P7: port(7, 'active', 'ACC-6603'), P8: port(8, 'active', 'ACC-4418'),
    };
    const leases = {
      'L-2023-0611': { id: 'L-2023-0611', unitId: 'U6', tenant: { ar: 'س*** ا***', en: 'S*** D***' }, accountId: 'ACC-7781', start: iso(now, -1100), end: iso(now, -30), status: 'ended' },
      'L-2024-0920': { id: 'L-2024-0920', unitId: 'U2', tenant: { ar: 'ه*** ا***', en: 'H*** T***' }, accountId: null, start: iso(now, -800), end: iso(now, -60), status: 'ended' },
      'L-2025-0304': { id: 'L-2025-0304', unitId: 'U3', tenant: { ar: 'م*** ا***', en: 'M*** S***' }, accountId: 'ACC-5520', start: iso(now, -270), end: iso(now, 95), status: 'active' },
    };
    const slots = [];
    for (let d = 0; d <= 10; d++) {
      for (const w of Object.keys(WINDOWS)) slots.push({ date: iso(now, d), window: w, taken: (d + w.length) % 4 === 0 });
    }
    return {
      v: VERSION,
      rev: 0,
      epoch: `${now.toString(36)}${Math.random().toString(36).slice(2, 6)}`,
      lang,
      selectedUnit: unitId,
      today: iso(now, 0),
      defaultMoveIn: iso(now, 2),
      building: {
        id: 'B14',
        name: { ar: 'عمارة النرجس 14', en: 'Al Narjis Building 14' },
        district: { ar: 'حي النرجس، الرياض', en: 'Al Narjis, Riyadh' },
        panelId: 'FDB-14',
        landlord: { ar: 'أبو فهد', en: 'Abu Fahad' },
        floors: 4,
        elevators: 1,
      },
      units,
      accounts,
      ports,
      leases,
      slots,
      cases: [],
      notifications: [],
      counters: { lease: 3101, account: 9000, case: caseCounter },
      radar: { scanAt: null, scanSeq: 0, released: {}, summary: null },
      applied: [],
    };
  }

  // ---------- Synthetic portfolio (fixed seed: same numbers on every device and every run) ----------
  const DISTRICTS = [
    ['الملقا', 'Al Malqa'], ['الياسمين', 'Al Yasmin'], ['حطين', 'Hittin'], ['العارض', 'Al Arid'], ['القيروان', 'Al Qirawan'], ['الصحافة', 'Al Sahafa'],
    ['الربيع', 'Al Rabi'], ['النخيل', 'Al Nakheel'], ['الورود', 'Al Wurud'], ['السليمانية', 'As Sulimaniyah'], ['المروج', 'Al Muruj'], ['الندى', 'An Nada'],
    ['الغدير', 'Al Ghadir'], ['قرطبة', 'Qurtubah'], ['اليرموك', 'Al Yarmuk'], ['الرمال', 'Ar Rimal'], ['المونسية', 'Al Munsiyah'], ['ظهرة لبن', 'Dhahrat Laban'],
    ['عرقة', 'Irqah'], ['طويق', 'Tuwaiq'], ['الحزم', 'Al Hazm'], ['الشفا', 'Ash Shifa'], ['العزيزية', 'Al Aziziyah'], ['النسيم', 'An Nasim'],
    ['الروضة', 'Ar Rawdah'], ['الفلاح', 'Al Falah'], ['الواحة', 'Al Wahah'], ['المصيف', 'Al Masif'], ['التعاون', 'At Taawun'], ['الازدهار', 'Al Izdihar'],
    ['النرجس', 'Al Narjis'], ['الملز', 'Al Malaz'], ['السويدي', 'As Suwaidi'], ['لبن', 'Laban'], ['بدر', 'Badr'],
  ];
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
  const PORTFOLIO = (() => {
    const r = rng(20261204);
    const between = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    let accountNo = 30100;
    return DISTRICTS.map(([ar, en], i) => {
      const number = between(3, 58);
      const flats = [6, 8, 8, 10, 12, 12, 16, 18, 24][between(0, 8)];
      const ports = [];
      for (let n = 1; n <= flats; n++) {
        const roll = r();
        const p = { id: `P${n}`, unit: n, status: 'active' };
        if (roll > 0.8 && roll <= 0.885) p.status = 'free';
        else if (roll > 0.885) {
          accountNo += between(3, 40);
          p.status = 'held';
          p.accountId = `ACC-${accountNo}`;
          p.balanceSAR = between(9, 95) * 10;
          const why = r();
          if (why < 0.58) p.holderLease = { status: 'ended', endedDaysAgo: between(4, 74) };
          else if (why < 0.86) p.holderLease = { status: 'active', overdueDays: between(31, 120) };
          else p.holderLease = null;
        }
        ports.push(p);
      }
      return { id: `B${101 + i}`, name: { ar: `عمارة ${ar} ${number}`, en: `${en} Building ${number}` }, district: { ar, en }, ports };
    });
  })();

  // ---------- Helpers on the state ----------
  const caseById = (S, id) => S.cases.find((c) => c.id === id) || null;
  const unitOf = (S, id) => S.units.find((u) => u.id === id);

  function setStep(c, key, status, detail, now) {
    const st = c.steps.find((s) => s.key === key);
    if (!st) return;
    st.status = status;
    if (detail !== undefined) st.detail = detail;
    st.at = nowIso(now);
    if (key === 'port_released' && status === 'done' && !c.portReleasedAt) c.portReleasedAt = st.at;
  }
  function say(c, text, now, extra) {
    c.messages.push({ id: `${c.id}-m${c.messages.length + 1}`, from: 'agent', text, at: nowIso(now), ...(extra || {}) });
  }
  function log(c, entry, now) {
    c.log.push({ at: nowIso(now), ...entry });
    if (c.log.length > MAX_LOG) c.log.splice(0, c.log.length - MAX_LOG);
  }

  function leaseHistory(S, unitId) {
    return Object.values(S.leases).filter((l) => l.unitId === unitId).sort((a, b) => (a.start < b.start ? 1 : -1));
  }
  function portInfo(S, unitId) {
    const u = unitOf(S, unitId);
    if (!u) return null;
    const p = S.ports[u.portId];
    const a = p.accountId ? S.accounts[p.accountId] : null;
    return { portId: p.id, status: p.status, account: a ? { id: a.id, status: a.status, balanceSAR: a.balanceSAR } : null };
  }

  // ---------- Tools (same rules as the server: the release policy lives here, in code) ----------
  const TOOLS = {
    verify_lease(S, c, { lease_id }, now) {
      const lease = S.leases[lease_id];
      if (!lease || lease.status !== 'active') {
        setStep(c, 'lease_verified', 'blocked', both((l) => (l === 'ar' ? 'العقد غير موجود أو غير ساري' : 'Lease not found or not active')), now);
        return { ok: false, error: 'lease_not_active' };
      }
      setStep(c, 'lease_verified', 'done', both((l) => (l === 'ar' ? `عقد ${lease.id} ساري، يبدأ ${fmtDate(lease.start, 'ar')}` : `Lease ${lease.id} is active from ${fmtDate(lease.start, 'en')}`)), now);
      return { ok: true, lease_id: lease.id, unit_id: lease.unitId, move_in: lease.start, status: lease.status };
    },
    get_port_status(S, c, { unit_id }, now) {
      const p = portInfo(S, unit_id);
      if (!p) return { ok: false, error: 'unknown_unit' };
      const bal = p.account ? p.account.balanceSAR : 0;
      const D = {
        free: () => both((l) => (l === 'ar' ? `المنفذ ${p.portId} فاضي` : `Port ${p.portId} is free`)),
        active: () => both((l) => (l === 'ar' ? `المنفذ ${p.portId} مستخدم من حساب ساري` : `Port ${p.portId} is in use by an active account`)),
        held: () => both((l) => (l === 'ar' ? `المنفذ ${p.portId} محجوز لحساب قديم موقوف، عليه ${bal} ريال` : `Port ${p.portId} is held by a suspended account owing SAR ${bal}`)),
        reserved: () => both((l) => (l === 'ar' ? `المنفذ ${p.portId} محجوز لك` : `Port ${p.portId} is reserved for you`)),
      };
      setStep(c, 'port_checked', 'done', (D[p.status] || D.active)(), now);
      return { ok: true, port_id: p.portId, status: p.status, account: p.account ? { account_id: p.account.id, status: p.account.status, balance_sar: p.account.balanceSAR } : null };
    },
    get_unit_lease_history(S, c, { unit_id }, now) {
      const history = leaseHistory(S, unit_id);
      const p = portInfo(S, unit_id);
      const holderId = p && p.account ? p.account.id : null;
      const others = history.filter((l) => l.status === 'active' && l.id !== c.leaseId);
      const holderLease = holderId ? history.find((l) => l.accountId === holderId) : null;
      if (others.length) setStep(c, 'previous_lease_checked', 'blocked', both((l) => (l === 'ar' ? 'فيه عقد ساري لشخص ثاني على نفس الشقة' : 'Another active lease exists on this unit')), now);
      else if (holderLease) setStep(c, 'previous_lease_checked', 'done', both((l) => (l === 'ar' ? `عقد الساكن السابق انتهى ${fmtDate(holderLease.end, 'ar')}` : `The previous lease ended on ${fmtDate(holderLease.end, 'en')}`)), now);
      return {
        ok: true,
        leases: history.map((l) => ({ lease_id: l.id, start: l.start, end: l.end, status: l.status, is_requesting_lease: l.id === c.leaseId })),
        port_holder_account: holderId,
        port_holder_lease_ended: holderLease ? holderLease.status === 'ended' : null,
        other_active_leases_on_unit: others.length,
      };
    },
    release_port(S, c, { unit_id, lease_id }, now) {
      const lease = S.leases[lease_id];
      const p = portInfo(S, unit_id);
      if (!lease || lease.status !== 'active' || lease.unitId !== unit_id || lease_id !== c.leaseId) {
        return { ok: false, error: 'policy_refused', reason: 'The lease on this case is not an active lease for this unit.' };
      }
      const raw = S.ports[p.portId];
      if (raw.status === 'reserved' && raw.reservedFor === lease_id) return { ok: true, port_id: p.portId, status: 'reserved', note: 'already reserved for this lease' };
      const others = leaseHistory(S, unit_id).filter((l) => l.status === 'active' && l.id !== lease_id);
      if (others.length) {
        setStep(c, 'port_released', 'blocked', both((l) => (l === 'ar' ? 'ما ينفع التحرير: فيه عقد ساري ثاني' : 'Not released: another active lease exists')), now);
        return { ok: false, error: 'policy_refused', reason: 'Another tenant has an active lease on this unit. A human must review.' };
      }
      if (p.status === 'free') {
        raw.status = 'reserved';
        raw.reservedFor = lease_id;
        setStep(c, 'previous_lease_checked', 'skipped', both((l) => (l === 'ar' ? 'ما يحتاج: المنفذ فاضي' : 'Not needed: the port was free')), now);
        setStep(c, 'port_released', 'done', both((l) => (l === 'ar' ? 'المنفذ كان فاضي، وانحجز لك' : 'The port was free and is now reserved for you')), now);
        setStep(c, 'previous_tenant_notified', 'skipped', both((l) => (l === 'ar' ? 'ما فيه ساكن سابق مرتبط بالمنفذ' : 'No previous account on the port')), now);
        return { ok: true, port_id: p.portId, status: 'reserved', previous_account_id: null };
      }
      const prev = raw.accountId;
      if (prev && S.accounts[prev]) S.accounts[prev].status = 'closed_debt_retained';
      raw.status = 'reserved';
      raw.accountId = null;
      raw.reservedFor = lease_id;
      const debt = prev ? S.accounts[prev].balanceSAR : 0;
      setStep(c, 'port_released', 'done', both((l) => (l === 'ar' ? `تحرر المنفذ ${p.portId} وانحجز لك. المبلغ المستحق (${debt} ريال) باقٍ على صاحبه` : `Port ${p.portId} released and reserved for you. The SAR ${debt} balance stays with its owner`)), now);
      return { ok: true, port_id: p.portId, status: 'reserved', previous_account_id: prev, debt_retained_sar: debt };
    },
    notify_previous_tenant(S, c, { account_id }, now) {
      const a = S.accounts[account_id];
      if (!a) return { ok: false, error: 'unknown_account' };
      const flat = unitOf(S, a.unitId).label;
      const text = both((l) => (l === 'ar'
        ? `عميلنا العزيز: انتهى عقد إيجارك في ${S.building.name.ar}، ${flat.ar} حسب منصة إيجار، وتم تحرير منفذ الألياف للساكن الجديد. المبلغ المستحق (${a.balanceSAR} ريال) باقٍ على حسابك. انتقلت لبيت جديد؟ نقدر ننقل اشتراكك له.`
        : `Your Ejar lease for ${flat.en}, ${S.building.name.en} has ended, so the fiber port has been released for the new resident. Your outstanding balance of SAR ${a.balanceSAR} stays on your account. Moved somewhere new? We can move your subscription there.`));
      S.notifications.push({ to: a.phoneMasked || account_id, accountId: account_id, text, at: nowIso(now) });
      if (S.notifications.length > 10) S.notifications.shift();
      setStep(c, 'previous_tenant_notified', 'done', both((l) => (l === 'ar' ? 'وصلته رسالة إن عقده انتهى والدين باقٍ عليه' : 'Told that the lease ended and the balance stays with them')), now);
      return { ok: true, notified: true };
    },
    get_available_slots(S, c, { from_date, count }) {
      const slots = S.slots.filter((s) => !s.taken && s.date >= from_date).slice(0, count || 3);
      return { ok: true, slots: slots.map((s) => ({ date: s.date, window: s.window })) };
    },
    book_technician(S, c, { date, window }, now) {
      if (c.technician) return { ok: true, date: c.technician.date, window: c.technician.window, note: 'already booked' };
      const slot = S.slots.find((s) => s.date === date && s.window === window && !s.taken);
      if (!slot) return { ok: false, error: 'slot_unavailable' };
      slot.taken = true;
      c.technician = { date, window, technician: { ar: 'م. ناصر', en: 'Eng. Nasser' } };
      c.status = 'scheduled';
      setStep(c, 'technician_booked', 'done', both((l) => slotText(date, window, l)), now);
      return { ok: true, date, window };
    },
    reschedule_technician(S, c, { date, window }, now) {
      const old = c.technician;
      const slot = S.slots.find((s) => s.date === date && s.window === window && !s.taken);
      if (!slot) return { ok: false, error: 'slot_unavailable' };
      slot.taken = true;
      if (old) {
        const o = S.slots.find((s) => s.date === old.date && s.window === old.window);
        if (o) o.taken = false;
      }
      c.technician = { date, window, technician: { ar: 'م. ناصر', en: 'Eng. Nasser' } };
      setStep(c, 'technician_booked', 'done', both((l) => slotText(date, window, l)), now);
      return { ok: true, date, window, previous: old ? { date: old.date, window: old.window } : null };
    },
    escalate_to_human(S, c, { reason }, now) {
      c.status = 'needs_review';
      log(c, { type: 'escalation', reason }, now);
      return { ok: true, status: 'needs_review', eta: '1 working day' };
    },
    get_case_status(S, c) {
      return { ok: true, status: c.status, steps: c.steps.map((s) => ({ step: s.key, status: s.status })), technician: c.technician ? { date: c.technician.date, window: c.technician.window } : null, landlord_approval: c.landlordApproval };
    },
  };

  function tool(S, c, name, input, now) {
    let output;
    try {
      output = TOOLS[name](S, c, input || {}, now);
    } catch (err) {
      output = { ok: false, error: String(err.message || err) };
    }
    log(c, { type: 'tool', tool: name, input: input || {}, output }, now);
    return output;
  }

  // ---------- Home network plan ----------
  function homeModel(S, c) {
    if (c.home && c.home.custom) return Planner.forSpec(c.home.custom, `C-${c.id}-${c.home.customRev}`);
    const u = unitOf(S, c.unitId);
    return Planner.forLayout(u ? u.layout : 'A');
  }
  const pct = (v) => Math.round(v * 100);
  function homeFacts(S, c) {
    const m = homeModel(S, c);
    const pl = Planner.plan(m);
    const worst = Planner.worstRoom(m, pl.sAt);
    const u = unitOf(S, c.unitId);
    return {
      m, pl,
      at: pct(pl.sAt.pct), best: pct(pl.sBest.pct), mesh: pl.mesh ? pct(pl.sMesh.pct) : null,
      room: both((l) => Planner.roomName(m.rooms[pl.room], l, true)),
      meshRoom: pl.mesh ? both((l) => Planner.roomName(m.rooms[pl.meshRoom], l, true)) : null,
      worst: worst ? both((l) => Planner.roomName(m.rooms[worst.idx], l, true)) : null,
      worstPct: worst ? pct(worst.pct) : 100,
      walls: Planner.maxWalls(m, pl.at).n,
      rooms: both((l) => Planner.ejarRooms(u ? u.layout : 'A', l).join(l === 'ar' ? '، ' : ', ')),
      custom: m.custom,
    };
  }
  const USE_WORDS = {
    work: ['عمل', 'دوام', 'دراس', 'زوم', 'اجتماع', 'work', 'zoom', 'remote', 'study', 'meeting'],
    stream: ['بث', 'نتفلكس', 'نتفليكس', 'شاهد', 'يوتيوب', '4k', 'مسلسل', 'افلام', 'أفلام', 'stream', 'netflix', 'youtube', 'tv', 'movies'],
    gaming: ['ألعاب', 'العاب', 'قيم', 'بلايستيشن', 'بلاي', 'اكس بوكس', 'سوني', 'gaming', 'games', 'playstation', 'xbox', 'ps5'],
    smart: ['كاميرا', 'كاميرات', 'ذكي', 'camera', 'smart'],
  };
  const USE_TEXT = { work: ['دوام ودراسة عن بعد', 'remote work and study'], stream: ['بث 4K', '4K streaming'], gaming: ['ألعاب أونلاين', 'online gaming'], smart: ['كاميرات وبيت ذكي', 'cameras and smart home'] };
  function parseHousehold(text) {
    const t = text.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).toLowerCase();
    let people = null;
    const m = t.match(/(\d{1,2})\s*(?:أشخاص|اشخاص|شخص|أنفار|انفار|نفر|أفراد|افراد|people|persons|person|ppl)/);
    if (m) people = Number(m[1]);
    else if (/شخصين|اثنين|ثنين|two of us|couple/.test(t)) people = 2;
    else if (/لحالي|بروحي|alone|just me/.test(t)) people = 1;
    const uses = Object.keys(USE_WORDS).filter((k) => USE_WORDS[k].some((w) => t.includes(w)));
    return { people: people && people > 0 && people <= 20 ? people : null, uses };
  }
  const usesList = (uses, l) => uses.map((u) => USE_TEXT[u][l === 'ar' ? 0 : 1]).join(l === 'ar' ? ' و' : ', ');
  function packageAnswer(h) {
    const a = Planner.advise(h);
    return both((l) => {
      const u = a.uses.length ? usesList(a.uses, l) : (l === 'ar' ? 'تصفح عادي' : 'everyday browsing');
      if (l === 'ar') {
        return `لـ${a.people} أشخاص مع ${u}: وقت الذروة تستهلكون تقريبًا ${a.peak} ميجا، فباقة ${a.tier} ميجا تكفيكم براحة ومعها هامش.${a.tier < 1000 ? ' الـ1 جيجا ما بتفرق معكم إلا في تحميل الألعاب الكبيرة.' : ''}\nوالأهم من السرعة إن الواي فاي يغطي البيت كله، وهذا اللي ضبطناه في خطة بيتك.`;
      }
      return `For ${a.people} people with ${u}: at peak you’ll use about ${a.peak} Mbps, so the ${a.tier} Mbps plan covers you with room to spare.${a.tier < 1000 ? ' 1 Gbps would only make a difference for big game downloads.' : ''}\nMore important than speed is Wi-Fi that reaches every room, and that’s what your home plan takes care of.`;
    });
  }
  function wifiAnswer(S, c) {
    const f = homeFacts(S, c);
    const sent = c.home && c.home.sent;
    return both((l) => {
      const ar = l === 'ar';
      if (sent) {
        const room = Planner.roomName(f.m.rooms[sent.room] || f.m.rooms[f.pl.room], l, true);
        return ar ? `أرسلت للفني إن الراوتر يتركب في ${room}، والتغطية المتوقعة ${sent.pct}٪${sent.mesh ? ' مع نقطة Mesh' : ''}. تبي تغير المكان؟ افتح خطة بيتك واسحبه.` : `I’ve told the technician to install the router in ${room}, with ${sent.pct}% expected coverage${sent.mesh ? ' and a mesh point' : ''}. Want to change it? Open your home plan and drag it.`;
      }
      const worst = f.worst ? f.worst[l] : '';
      const meshLine = f.mesh ? (ar ? ` ونقطة Mesh في ${f.meshRoom.ar} ترفعها إلى ${f.mesh}٪.` : ` A mesh point in ${f.meshRoom.en} takes it to ${f.mesh}%.`) : '';
      return ar
        ? `حسبت التغطية على مخطط شقتك جدار جدار: لو انركب الراوتر عند الباب، تغطي السرعة الكاملة ${f.at}٪ من البيت بس، وأبعد غرفة تمر بـ${f.walls} جدران${worst ? ` (${worst})` : ''}. في ${f.room.ar} تصير ${f.best}٪ بتمديد ${f.pl.cable} م تقريبًا.${meshLine} افتح خطة بيتك وجرب تسحب الراوتر بنفسك.`
        : `I worked out coverage on your flat’s plan, wall by wall: with the router by the door, full speed reaches only ${f.at}% of the home, and the farthest room is ${f.walls} walls away${worst ? ` (${worst})` : ''}. In ${f.room.en} it’s ${f.best}%, with about ${f.pl.cable} m of extra cable.${meshLine} Open your home plan and try dragging the router yourself.`;
    });
  }

  // ---------- Cases ----------
  function createCase(S, lease, now) {
    S.counters.case += 1;
    const c = {
      id: `QB-${S.counters.case}`,
      leaseId: lease.id,
      unitId: lease.unitId,
      tenantName: lease.tenant.en,
      status: 'processing',
      createdAt: nowIso(now),
      portReleasedAt: null,
      steps: STEP_DEFS.map(([key, ar, en]) => ({ key, label: { ar, en }, status: 'pending', detail: null, at: null })),
      messages: [],
      log: [],
      technician: null,
      landlordApproval: 'not_requested',
      approvalRequestedAt: null,
      approvalDecidedAt: null,
      landlordDeadline: null,
      newAccountId: null,
      pendingSlotOptions: null,
      agent: { phase: 'verify', at: now + STEP_MS },
      replies: [],
      memo: {},
      home: { household: null, router: null, mesh: null, sent: null, custom: null, customRev: 0 },
      aiPending: null,
    };
    say(c, both((l) => (l === 'ar'
      ? `هلا ${c.tenantName}، وصلني طلبك. أتحقق الحين من عقدك في إيجار وأشيك على منفذ الألياف في شقتك.`
      : `Hi ${c.tenantName}, I’ve got your request. I’m checking your lease on Ejar and the fiber port in your flat now.`)), now);
    S.cases.push(c);
    if (S.cases.length > MAX_CASES) S.cases.shift();
    return c;
  }

  const go = (c, phase, now, delay = STEP_MS) => { c.agent = { phase, at: now + delay }; };

  // One step of the scripted agent. Returns true when the state changed.
  function advance(S, c, now) {
    const name = c.tenantName;
    const m = c.memo;
    switch (c.agent.phase) {
      case 'verify': {
        const r = tool(S, c, 'verify_lease', { lease_id: c.leaseId }, now);
        if (!r.ok) {
          c.status = 'needs_review';
          say(c, both((l) => (l === 'ar' ? 'ما لقيت عقد ساري بهالرقم. تأكد من توثيق العقد في إيجار وارجع لي.' : 'I couldn’t find an active lease with that number. Please check it’s documented on Ejar.')), now);
          go(c, 'idle', now, 0);
          return true;
        }
        m.moveIn = r.move_in;
        go(c, 'port', now);
        return true;
      }
      case 'port': {
        const r = tool(S, c, 'get_port_status', { unit_id: c.unitId }, now);
        m.portWasFree = r.status === 'free';
        go(c, m.portWasFree ? 'reserve' : 'history', now);
        return true;
      }
      case 'reserve':
        tool(S, c, 'release_port', { unit_id: c.unitId, lease_id: c.leaseId }, now);
        go(c, 'landlord', now);
        return true;
      case 'history': {
        const h = tool(S, c, 'get_unit_lease_history', { unit_id: c.unitId }, now);
        go(c, h.other_active_leases_on_unit > 0 ? 'conflict' : 'release', now);
        return true;
      }
      case 'conflict': {
        const refused = tool(S, c, 'release_port', { unit_id: c.unitId, lease_id: c.leaseId }, now);
        tool(S, c, 'escalate_to_human', { reason: refused.reason || 'Another active lease exists on the unit.' }, now);
        say(c, both((l) => (l === 'ar'
          ? `${name}، لقيت عقد ساري ثاني على نفس الشقة باسم شخص آخر، فما أقدر أحرر المنفذ تلقائيًا حفاظًا على حقه وحقك. حولت طلبك لموظف يراجعه خلال يوم عمل، ورقم طلبك ${c.id}. ما يحتاج تتصل، بيوصلك التحديث هنا.`
          : `${name}, there’s another active lease on this flat in someone else’s name, so I can’t release the port automatically. That protects both of you. I’ve passed your request to a person who will review it within one working day. Your case number is ${c.id}, and updates will come here, no need to call.`)), now);
        go(c, 'idle', now, 0);
        return true;
      }
      case 'release': {
        const rel = tool(S, c, 'release_port', { unit_id: c.unitId, lease_id: c.leaseId }, now);
        m.prevAccount = rel.ok ? rel.previous_account_id : null;
        go(c, m.prevAccount ? 'notify' : 'landlord', now);
        return true;
      }
      case 'notify':
        tool(S, c, 'notify_previous_tenant', { account_id: m.prevAccount }, now);
        go(c, 'landlord', now);
        return true;
      case 'landlord':
        say(c, both((l) => (l === 'ar'
          ? 'منفذك صار جاهز. باقي بس موافقة المالك على دخول الفني لغرفة الاتصالات، وأرسلت له طلب في إيجار.'
          : 'Your port is ready. The only thing left is the landlord’s OK for the technician to enter the telecom room, and I’ve sent the request through Ejar.')), now);
        c.landlordApproval = 'pending';
        c.approvalRequestedAt = nowIso(now);
        c.landlordDeadline = now + LANDLORD_TIMEOUT_MS;
        setStep(c, 'landlord_approval', 'active', both((l) => (l === 'ar' ? 'أرسلنا طلب للمالك في إيجار، ننتظر موافقته' : 'Request sent to the landlord through Ejar, waiting')), now);
        go(c, 'landlord_wait', now, 250);
        return true;
      case 'landlord_wait': {
        if (c.landlordApproval === 'pending' && now < c.landlordDeadline) {
          go(c, 'landlord_wait', now, 250);
          return false;
        }
        const L = S.building.landlord;
        if (c.landlordApproval === 'pending') {
          c.landlordApproval = 'auto_approved';
          c.approvalDecidedAt = nowIso(now);
          log(c, { type: 'note', message: `No answer from the landlord app within ${LANDLORD_TIMEOUT_MS / 1000}s, so the demo approved automatically.` }, now);
          setStep(c, 'landlord_approval', 'done', both((l) => (l === 'ar' ? 'تمت الموافقة (تلقائيًا في وضع العرض)' : 'Approved (automatically, demo fallback)')), now);
        } else if (c.landlordApproval === 'declined') {
          setStep(c, 'landlord_approval', 'blocked', both((l) => (l === 'ar' ? `${L.ar} اعتذر عن الموعد` : `${L.en} declined`)), now);
          log(c, { type: 'tool', tool: 'request_landlord_approval', input: { unit_id: c.unitId }, output: { ok: true, status: 'declined' } }, now);
          tool(S, c, 'escalate_to_human', { reason: 'The landlord declined technician access to the telecom room.' }, now);
          say(c, both((l) => (l === 'ar'
            ? `${name}، المالك ما وافق على دخول الفني هالمرة. منفذك محجوز لك وما راح يروح لأحد، وحولت طلبك ${c.id} لموظف يتفاهم مع المالك على وقت يناسبه. بيوصلك التحديث هنا.`
            : `${name}, the landlord didn’t approve the technician’s visit this time. Your port stays reserved for you, and I’ve passed case ${c.id} to a person who will agree a time with the landlord. Updates will come here.`)), now);
          go(c, 'idle', now, 0);
          return true;
        } else {
          setStep(c, 'landlord_approval', 'done', both((l) => (l === 'ar' ? `${L.ar} وافق بضغطة` : `${L.en} approved with one tap`)), now);
        }
        log(c, { type: 'tool', tool: 'request_landlord_approval', input: { unit_id: c.unitId }, output: { ok: true, status: 'approved' } }, now);
        go(c, 'book', now);
        return true;
      }
      case 'book': {
        const slots = tool(S, c, 'get_available_slots', { from_date: m.moveIn || S.defaultMoveIn, count: 3 }, now);
        const first = slots.slots[0];
        tool(S, c, 'book_technician', { date: first.date, window: first.window }, now);
        go(c, 'summary', now, 600);
        return true;
      }
      case 'summary': {
        const t = c.technician;
        const portLine = m.portWasFree
          ? { ar: 'منفذ شقتك كان فاضي وحجزناه لك', en: 'Your flat’s port was free, and it’s now reserved for you' }
          : { ar: 'منفذ شقتك كان محجوز باسم الساكن السابق، وحررناه لك. فواتيره باقية عليه، مو عليك', en: 'Your flat’s port was held by the previous tenant’s account. We released it, and their bills stay with them, not you' };
        say(c, both((l) => (l === 'ar'
          ? `تم يا ${name}، كل شي جاهز:\n• تأكدنا من عقدك في إيجار\n• ${portLine.ar}\n• المالك وافق على دخول غرفة الاتصالات\n• الفني بيجيك ${slotText(t.date, t.window, 'ar')}\nتبي تغير الموعد أو عندك سؤال؟ أنا هنا.`
          : `All set, ${name}:\n• Your lease is confirmed on Ejar\n• ${portLine.en}\n• The landlord approved access to the telecom room\n• The technician comes ${slotText(t.date, t.window, 'en')}\nWant a different time, or have a question? I’m here.`)), now);
        go(c, 'plan_offer', now, 2400);
        return true;
      }
      case 'plan_offer': {
        const f = homeFacts(S, c);
        const weak = f.worstPct < 30;
        say(c, both((l) => (l === 'ar'
          ? `وشي أخير قبل ما توصل: من بيانات عقدك في إيجار (${f.rooms.ar}) رسمت مخطط تقريبي لشقتك وحسبت تغطية الواي فاي. لو انركب الراوتر عند الباب مثل العادة، السرعة الكاملة تغطي ${f.at}٪ بس${f.worst ? `، و${f.worst.ar} ${weak ? 'شبه بدون إشارة' : 'إشارتها ضعيفة'}` : ''}. في ${f.room.ar} تصير ${f.best}٪. حدد المكان قبل زيارة الفني.`
          : `One more thing before you move in: from your Ejar lease (${f.rooms.en}) I sketched your flat and worked out the Wi-Fi coverage. With the router by the door, as usual, full speed reaches only ${f.at}%${f.worst ? `, and ${f.worst.en} ${weak ? 'gets almost nothing' : 'has a weak signal'}` : ''}. In ${f.room.en} it’s ${f.best}%. Pick the spot before the technician comes.`)), now, { card: 'plan' });
        log(c, { type: 'tool', tool: 'plan_home_network', input: { unit_id: c.unitId, source: f.custom ? 'uploaded_plan' : 'ejar_rooms' }, output: { coverage_at_outlet: f.at, best_coverage: f.best, best_room: f.room.en, cable_m: f.pl.cable, mesh: f.mesh } }, now);
        go(c, 'idle', now, 0);
        return true;
      }
      default:
        return false;
    }
  }

  // ---------- Chat replies (demo agent) ----------
  const has = (text, words) => words.some((w) => text.includes(w));
  function reply(S, c, text, now) {
    const t = text.toLowerCase().trim();
    const digit = ({ '١': '1', '٢': '2', '٣': '3' }[t] || t).match(/^[123]$/);
    if (digit && c.pendingSlotOptions) {
      const opt = c.pendingSlotOptions[Number(digit[0]) - 1];
      c.pendingSlotOptions = null;
      const r = tool(S, c, 'reschedule_technician', { date: opt.date, window: opt.window }, now);
      return r.ok
        ? both((l) => (l === 'ar' ? `تم، غيرت الموعد إلى ${slotText(opt.date, opt.window, 'ar')}. الفني بيتصل عليك قبل ما يوصل بنص ساعة.` : `Done. Your visit is now ${slotText(opt.date, opt.window, 'en')}. The technician will call 30 minutes before arriving.`))
        : both((l) => (l === 'ar' ? 'للأسف هالموعد انحجز قبل شوي. تبي أعرض عليك مواعيد ثانية؟' : 'Sorry, that window was just taken. Shall I show you other times?'));
    }
    if (has(t, ['أغير', 'اغير', 'تغيير', 'غير الموعد', 'موعد ثاني', 'وقت ثاني', 'يناسبني', 'reschedule', 'change', 'another time', 'different time'])) {
      if (!c.technician) return both((l) => (l === 'ar' ? 'ما انحجز موعد للحين، أول ما يجهز المنفذ أحجز لك.' : 'No visit is booked yet. I’ll book one as soon as the port is ready.'));
      const lease = S.leases[c.leaseId];
      const r = tool(S, c, 'get_available_slots', { from_date: lease.start, count: 4 }, now);
      const options = r.slots.filter((s) => !(s.date === c.technician.date && s.window === c.technician.window)).slice(0, 3);
      c.pendingSlotOptions = options;
      return both((l) => {
        const lines = options.map((o, i) => `${i + 1}. ${slotText(o.date, o.window, l)}`).join('\n');
        return l === 'ar' ? `أكيد، هذي أقرب المواعيد المتاحة:\n${lines}\nاكتب رقم الموعد اللي يناسبك.` : `Sure, here are the nearest free windows:\n${lines}\nReply with the number that suits you.`;
      });
    }
    const hh = parseHousehold(text);
    const pkgWord = has(t, ['باقة', 'باقه', 'باقات', 'سرعة', 'سرعه', 'ميجا', 'ميقا', 'جيجا', 'قيقا', 'speed', 'package', 'mbps', 'gbps', 'gig', 'which plan']);
    if (pkgWord || (hh.people && hh.uses.length) || (c.memo.askedHousehold && (hh.people || hh.uses.length))) {
      const prev = c.home.household || {};
      const people = hh.people || prev.people || null;
      const uses = hh.uses.length ? hh.uses : prev.uses || [];
      if (!people && !uses.length) {
        c.memo.askedHousehold = true;
        return both((l) => (l === 'ar' ? 'عشان أعطيك الباقة الصح بدون مبالغة: كم شخص بالبيت، ووش أكثر استخدام عندكم؟ دوام عن بعد، بث، ألعاب، كاميرات؟ اكتب لي مثلًا «4 أشخاص وبث ودوام عن بعد»، أو اختر من خطة بيتك.' : 'To pick the right plan without overselling: how many people live there, and what do you use most? Remote work, streaming, gaming, cameras? Something like “4 people, streaming and remote work” works, or choose in your home plan.'));
      }
      c.memo.askedHousehold = false;
      c.home.household = { people: people || 4, uses };
      return packageAnswer(c.home.household);
    }
    if (has(t, ['واي فاي', 'وايفاي', 'الواي', 'wifi', 'wi-fi', 'تغطية', 'تغطيه', 'راوتر', 'رواتر', 'router', 'coverage', 'mesh', 'مقوي', 'اركب', 'أركب', 'يركب', 'إشارة', 'اشارة', 'signal'])) {
      return wifiAnswer(S, c);
    }
    if (has(t, ['فاتور', 'دين', 'الساكن', 'السابق', 'bill', 'debt', 'previous', 'owe'])) {
      return both((l) => (l === 'ar' ? 'لا تشيل هم، فواتير الساكن السابق باقية على حسابه هو، وما لها أي علاقة فيك ولا في اشتراكك.' : 'Don’t worry: the previous tenant’s bills stay on their own account. They have nothing to do with you or your subscription.'));
    }
    if (has(t, ['كم', 'سعر', 'تكلف', 'رسوم', 'cost', 'price', 'fee', 'pay'])) {
      return both((l) => (l === 'ar' ? 'تحرير المنفذ وزيارة الفني بدون أي رسوم إضافية. تدفع بس باقة الإنترنت اللي تختارها.' : 'Releasing the port and the technician visit cost nothing extra. You only pay for the plan you choose.'));
    }
    if (has(t, ['موظف', 'شخص', 'بشري', 'human', 'person', 'agent', 'staff'])) {
      tool(S, c, 'escalate_to_human', { reason: 'Tenant asked for a person.' }, now);
      return both((l) => (l === 'ar' ? `أبشر، حولتك لموظف ومعه كل تفاصيل طلبك ${c.id}، فما بتحتاج تعيد شي.` : `Of course. I’ve passed you to a person, with everything on case ${c.id}, so you won’t need to repeat anything.`));
    }
    if (has(t, ['وين', 'وش صار', 'حالة', 'متى', 'status', 'where', 'when', 'update'])) {
      const st = tool(S, c, 'get_case_status', {}, now);
      return both((l) => {
        if (c.status === 'needs_review') return l === 'ar' ? `طلبك ${c.id} عند موظف للمراجعة، وبيوصلك التحديث هنا خلال يوم عمل.` : `Case ${c.id} is with a person for review. You’ll get an update here within one working day.`;
        if (c.status === 'online') return l === 'ar' ? 'الإنترنت شغال عندك. مبروك البيت الجديد!' : 'Your internet is live. Enjoy the new home!';
        if (st.technician) return l === 'ar' ? `كل شي ماشي: المنفذ جاهز والفني بيجيك ${slotText(st.technician.date, st.technician.window, 'ar')}.` : `Everything’s on track: the port is ready and the technician comes ${slotText(st.technician.date, st.technician.window, 'en')}.`;
        return l === 'ar' ? 'أشتغل على طلبك الحين، وبتشوف كل خطوة في شاشة التتبع.' : 'I’m working on it now. You can follow each step on the tracker.';
      });
    }
    if (has(t, ['هلا', 'السلام', 'مرحب', 'hi', 'hello', 'hey'])) return both((l) => (l === 'ar' ? `هلا والله ${c.tenantName}! وش أقدر أخدمك فيه؟` : `Hi ${c.tenantName}! How can I help?`));
    if (has(t, ['شكر', 'thank'])) return both((l) => (l === 'ar' ? 'العفو، أي شي تحتاجه أنا هنا.' : 'You’re welcome. I’m here if you need anything.'));
    return both((l) => (l === 'ar' ? 'أقدر أساعدك في حالة طلبك، أو موعد الفني، أو وين يتركب الراوتر عشان الواي فاي يغطي البيت، أو الباقة المناسبة لعائلتك. وش تحتاج؟' : 'I can help with your request status, the technician visit, where the router should go so Wi-Fi covers the whole home, or the right plan for your household. What do you need?'));
  }

  // ---------- Radar ----------
  const daysBetween = (a, b) => Math.round((new Date(`${b}T12:00:00`) - new Date(`${a}T12:00:00`)) / DAY);

  function liveBuilding(S) {
    const ports = S.units.map((u) => {
      const p = S.ports[u.portId];
      const port = { id: p.id, unit: u.number, status: p.status };
      if (p.status === 'held') {
        const a = S.accounts[p.accountId];
        const lease = Object.values(S.leases).find((l) => l.accountId === p.accountId);
        port.accountId = p.accountId;
        port.balanceSAR = a ? a.balanceSAR : 0;
        port.holderLease = !lease ? null : lease.status === 'ended' ? { status: 'ended', endedDaysAgo: daysBetween(lease.end, S.today) } : { status: 'active', overdueDays: 45 };
      }
      return port;
    });
    return { id: S.building.id, name: S.building.name, district: { ar: 'النرجس', en: 'Al Narjis' }, ports, live: true };
  }

  // Every building with port statuses as the operator sees them now (released ghosts show as free).
  function buildings(S) {
    const rel = S.radar.released;
    return [liveBuilding(S), ...PORTFOLIO].map((b) => ({
      ...b,
      ports: b.ports.map((p) => {
        if (!rel[`${b.id}:${p.id}`]) return p;
        return b.live ? { ...p, released: true } : { ...p, status: 'free', released: true };
      }),
    }));
  }

  // The scan's findings: every held port, plus the ones the radar already released.
  function findings(S) {
    const out = [];
    for (const b of buildings(S)) {
      for (const p of b.ports) {
        const id = `${b.id}:${p.id}`;
        const done = S.radar.released[id];
        if (done) {
          out.push({ ...done, released: true });
          continue;
        }
        if (p.status !== 'held') continue;
        const verdict = !p.holderLease ? 'review' : p.holderLease.status === 'ended' ? 'eligible' : 'living';
        out.push({
          id, buildingId: b.id, building: b.name, district: b.district, portId: p.id, unit: p.unit, accountId: p.accountId, balanceSAR: p.balanceSAR, verdict,
          leaseEndedDaysAgo: verdict === 'eligible' ? p.holderLease.endedDaysAgo : null,
          overdueDays: verdict === 'living' ? p.holderLease.overdueDays : null,
          idleDays: verdict === 'eligible' ? p.holderLease.endedDaysAgo : 0,
          live: !!b.live, released: false,
        });
      }
    }
    const order = { eligible: 0, review: 1, living: 2 };
    return out.sort((a, b) => order[a.verdict] - order[b.verdict] || b.idleDays - a.idleDays);
  }

  function releaseEligible(S, now) {
    let n = 0;
    let debt = 0;
    for (const f of findings(S)) {
      if (f.verdict !== 'eligible' || f.released) continue;
      if (f.live) {
        const port = S.ports[f.portId];
        if (port.status !== 'held' || port.accountId !== f.accountId) continue;
        const a = S.accounts[f.accountId];
        if (a) a.status = 'closed_debt_retained';
        port.status = 'free';
        port.accountId = null;
        const flat = S.units.find((u) => u.portId === f.portId).label;
        S.notifications.push({
          to: a && a.phoneMasked ? a.phoneMasked : f.accountId,
          accountId: f.accountId,
          text: both((l) => (l === 'ar'
            ? `عميلنا العزيز: انتهى عقد إيجارك في ${S.building.name.ar}، ${flat.ar} حسب منصة إيجار، فتم تحرير منفذ الألياف. المبلغ المستحق (${f.balanceSAR} ريال) باقٍ على حسابك. انتقلت لبيت جديد؟ نقدر ننقل اشتراكك له.`
            : `Your Ejar lease for ${flat.en}, ${S.building.name.en} has ended, so the fiber port has been released. Your outstanding balance of SAR ${f.balanceSAR} stays on your account. Moved somewhere new? We can move your subscription there.`)),
          at: nowIso(now),
        });
        if (S.notifications.length > 10) S.notifications.shift();
      }
      S.radar.released[f.id] = { ...f, released: true };
      n += 1;
      debt += f.balanceSAR;
    }
    S.radar.summary = { released: n, debt, at: nowIso(now) };
  }

  // ---------- Intents (every action from any screen) ----------
  function apply(S, it, now = Date.now()) {
    switch (it.type) {
      case 'reset': {
        const next = fresh({ unitId: SCENARIOS.some((s) => s.unitId === it.unitId) ? it.unitId : S.selectedUnit, lang: S.lang, caseCounter: S.counters.case, now });
        next.rev = S.rev;
        for (const k of Object.keys(S)) delete S[k];
        Object.assign(S, next);
        return;
      }
      case 'lang':
        if (it.lang === 'ar' || it.lang === 'en') S.lang = it.lang;
        return;
      case 'lease': {
        if (Object.values(S.leases).some((l) => l.reqId === it.reqId)) return;
        const unit = unitOf(S, it.unitId);
        if (!unit) return;
        S.counters.lease += 1;
        const start = /^\d{4}-\d{2}-\d{2}$/.test(it.moveIn || '') ? it.moveIn : S.defaultMoveIn;
        const end = new Date(`${start}T12:00:00`);
        end.setFullYear(end.getFullYear() + 1);
        const name = String(it.tenantName || '').trim().slice(0, 40) || (S.lang === 'ar' ? 'خالد' : 'Khalid');
        const id = `L-2026-${S.counters.lease}`;
        S.leases[id] = { id, unitId: unit.id, tenant: { ar: name, en: name }, accountId: null, start, end: end.toISOString().slice(0, 10), status: 'active', isNew: true, reqId: it.reqId };
        return;
      }
      case 'case': {
        const lease = S.leases[it.leaseId];
        if (!lease || S.cases.some((c) => c.leaseId === lease.id)) return;
        createCase(S, lease, now);
        return;
      }
      case 'chat': {
        const c = caseById(S, it.caseId);
        const text = String(it.text || '').trim().slice(0, 500);
        if (!c || !text) return;
        c.messages.push({ id: `${c.id}-m${c.messages.length + 1}`, from: 'tenant', text, at: nowIso(now), reqId: it.id });
        if (it.ai) c.aiPending = { reqId: it.id, at: now, text };
        else c.replies.push({ at: now + 750, text: reply(S, c, text, now) });
        return;
      }
      case 'say': {
        const c = caseById(S, it.caseId);
        const text = String(it.text || '').trim().slice(0, 1400);
        if (!c || !text || !c.aiPending || c.aiPending.reqId !== it.reqId) return;
        c.aiPending = null;
        say(c, text, now, { ai: true });
        return;
      }
      case 'ai_fail': {
        const c = caseById(S, it.caseId);
        if (!c || !c.aiPending || c.aiPending.reqId !== it.reqId) return;
        const text = c.aiPending.text;
        c.aiPending = null;
        c.replies.push({ at: now + 300, text: reply(S, c, text, now) });
        return;
      }
      case 'reschedule': {
        const c = caseById(S, it.caseId);
        if (!c || !c.technician || c.status === 'online' || !WINDOWS[it.window]) return;
        tool(S, c, 'reschedule_technician', { date: String(it.date || ''), window: it.window }, now);
        return;
      }
      case 'escalate': {
        const c = caseById(S, it.caseId);
        if (!c || c.status === 'online') return;
        tool(S, c, 'escalate_to_human', { reason: String(it.reason || 'Tenant asked for a person.').slice(0, 200) }, now);
        return;
      }
      case 'household': {
        const c = caseById(S, it.caseId);
        if (!c) return;
        const people = Math.max(1, Math.min(10, Number(it.people) || 4));
        const uses = (Array.isArray(it.uses) ? it.uses : []).filter((u) => Planner.USES.includes(u));
        c.home.household = { people, uses };
        return;
      }
      case 'router': {
        const c = caseById(S, it.caseId);
        if (!c) return;
        const m = homeModel(S, c);
        const fix = (p) => (p && Number.isFinite(p.x) && Number.isFinite(p.y) ? (() => { const q = Planner.clampInside(m, p.x, p.y); return { x: Math.round(q.x * 10) / 10, y: Math.round(q.y * 10) / 10 }; })() : null);
        c.home.router = fix(it.router);
        c.home.mesh = fix(it.mesh);
        return;
      }
      case 'plan_send': {
        const c = caseById(S, it.caseId);
        if (!c) return;
        const m = homeModel(S, c);
        const pl = Planner.plan(m);
        const router = c.home.router || pl.router;
        const aps = [router, ...(c.home.mesh ? [c.home.mesh] : [])];
        const sc = Planner.score(m, Planner.field(m, aps));
        const tier = c.home.household ? Planner.advise(c.home.household).tier : null;
        const room = Planner.roomAt(m, router.x, router.y);
        const meshRoom = c.home.mesh ? Planner.roomAt(m, c.home.mesh.x, c.home.mesh.y) : -1;
        c.home.sent = { router, mesh: c.home.mesh, pct: pct(sc.pct), cable: Planner.cable(m, router), room, meshRoom, tier, at: nowIso(now) };
        log(c, { type: 'tool', tool: 'share_install_plan', input: { technician: 'Eng. Nasser', router_m: router, mesh_m: c.home.mesh }, output: { ok: true, coverage: c.home.sent.pct, cable_m: c.home.sent.cable, plan_mbps: tier } }, now);
        const rn = both((l) => Planner.roomName(m.rooms[room] || m.rooms[pl.room], l, true));
        const mn = meshRoom >= 0 ? both((l) => Planner.roomName(m.rooms[meshRoom], l, true)) : null;
        const s = c.home.sent;
        say(c, both((l) => (l === 'ar'
          ? `تمام، أرسلت خطة التركيب للفني م. ناصر: الراوتر في ${rn.ar} (تمديد ${s.cable} م تقريبًا من نقطة الألياف)${mn ? `، ونقطة Mesh في ${mn.ar}` : ''}. التغطية المتوقعة ${s.pct}٪${tier ? `، والباقة اللي تناسبكم ${tier} ميجا` : ''}.`
          : `Done. I’ve sent the install plan to Eng. Nasser: router in ${rn.en} (about ${s.cable} m of cable from the fiber point)${mn ? `, mesh point in ${mn.en}` : ''}. Expected coverage ${s.pct}%${tier ? `, and the plan that suits you is ${tier} Mbps` : ''}.`)), now);
        return;
      }
      case 'plan_upload': {
        const c = caseById(S, it.caseId);
        if (!c) return;
        const spec = Planner.fromUpload(it.spec);
        if (!spec) return;
        c.home.custom = spec;
        c.home.customRev += 1;
        c.home.router = null;
        c.home.mesh = null;
        c.home.sent = null;
        const f = homeFacts(S, c);
        say(c, both((l) => (l === 'ar'
          ? `قرأت مخططك: ${spec.rooms.length} غرف ومساحة تقريبية ${Math.round(f.m.area)} م². على المخطط الحقيقي، أفضل مكان للراوتر ${f.room.ar} بتغطية ${f.best}٪${f.mesh ? `، ومع نقطة Mesh في ${f.meshRoom.ar} تصير ${f.mesh}٪` : ''}.`
          : `I’ve read your plan: ${spec.rooms.length} rooms, about ${Math.round(f.m.area)} m². On the real plan, the best spot for the router is ${f.room.en} with ${f.best}% coverage${f.mesh ? `, or ${f.mesh}% with a mesh point in ${f.meshRoom.en}` : ''}.`)), now, { card: 'plan' });
        return;
      }
      case 'decide': {
        const c = caseById(S, it.caseId);
        if (!c || c.landlordApproval !== 'pending') return;
        c.landlordApproval = it.decision === 'decline' ? 'declined' : 'approved';
        c.approvalDecidedAt = nowIso(now);
        c.agent.at = now;
        return;
      }
      case 'install': {
        const c = caseById(S, it.caseId);
        if (!c || !c.technician || c.status === 'online') return;
        const unit = unitOf(S, c.unitId);
        S.counters.account += 1;
        const accId = `ACC-${S.counters.account}`;
        const port = S.ports[unit.portId];
        S.accounts[accId] = { id: accId, unitId: unit.id, holder: { ar: c.tenantName, en: c.tenantName }, status: 'active', balanceSAR: 0 };
        port.status = 'active';
        port.accountId = accId;
        delete port.reservedFor;
        c.newAccountId = accId;
        c.status = 'online';
        setStep(c, 'online', 'done', { ar: `حساب جديد ${accId} على المنفذ ${unit.portId}`, en: `New account ${accId} on port ${unit.portId}` }, now);
        log(c, { type: 'tool', tool: 'activate_service', input: { port_id: unit.portId }, output: { accountId: accId, portId: unit.portId, status: 'active' } }, now);
        say(c, { ar: `الإنترنت شغال عندك يا ${c.tenantName}. مبروك البيت الجديد!`, en: `Your internet is live, ${c.tenantName}. Enjoy the new home!` }, now);
        return;
      }
      case 'scan':
        S.radar.scanAt = nowIso(now);
        S.radar.scanSeq += 1;
        S.radar.summary = null;
        return;
      case 'release':
        if (S.radar.scanAt) releaseEligible(S, now);
        return;
      default:
    }
  }

  // Timed work: agent steps and queued chat replies. Returns true when the state changed.
  function tick(S, now = Date.now()) {
    let changed = false;
    for (const c of S.cases) {
      if (c.aiPending && now - c.aiPending.at > AI_TIMEOUT_MS) {
        const text = c.aiPending.text;
        c.aiPending = null;
        c.replies.push({ at: now, text: reply(S, c, text, now) });
        changed = true;
      }
      while (c.replies.length && c.replies[0].at <= now) {
        const r = c.replies.shift();
        say(c, r.text, now);
        changed = true;
      }
      let guard = 0;
      while (c.agent && c.agent.phase !== 'idle' && now >= c.agent.at && guard < 4) {
        guard += 1;
        if (advance(S, c, now)) changed = true;
        else break;
      }
    }
    return changed;
  }

  function busy(c) {
    if (!c) return false;
    if ((c.replies && c.replies.length) || c.aiPending) return true;
    return c.agent && c.agent.phase !== 'idle' && c.agent.phase !== 'landlord_wait';
  }

  return { VERSION, fresh, apply, tick, busy, buildings, findings, SCENARIOS, WINDOWS, LANDLORD_TIMEOUT_MS, caseById, slotText, homeModel, homeFacts, parseHousehold };
})();
if (typeof module !== 'undefined') module.exports = Engine;
