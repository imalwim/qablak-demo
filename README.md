# Qablak | قبلك

**Home fiber, ready the day you move in.** Telethon 2026, Track 2: Facilitating Customer Service (Challenge 2.1).

When a tenant moves into a new apartment in Saudi Arabia, they can wait up to a month for home fiber, because the building's fiber port is still tied to the previous tenant's account, often over unpaid bills. Two fiber technicians and an operator's customer service line confirmed this to us. Qablak links fiber activation to the Ejar lease, the same way electricity and water meters already move to the tenant: it checks that the new lease is active and the old one has ended, releases the port within a day, and keeps the debt with the person who owes it.

![The demo hub](docs/screenshot-hub.png)

## Open it with no setup

The whole demo also runs as **one page with no server**: [`web/dist/qablak.html`](web/dist/qablak.html), published as a Claude artifact. Open its link on the laptop and on the phones (each signed in to Claude with access to it) and the screens sync live: one screen runs the agent and the others follow, and if that screen closes another takes over. Opened as a plain file, or without sync, the page still runs the whole demo on its own.

The source is in `web/src` (engine, sync, views, styles, text). Rebuild with `python3 web/build.py <artifact-link>`.

## Four apps, one request

The demo is four connected apps that share one server. Open each on its own device and follow a single request from Ejar to the tenant's front door.

| App | Device | Who uses it | What it shows |
| --- | --- | --- | --- |
| **Ejar portal** (simulated) `/ejar` | Laptop | The tenant | Documents the lease. Fiber appears next to electricity and water as a service linked to the lease. Consent, then Nafath (simulated), then a QR code to continue on the phone. |
| **Tenant app** `/tenant` | Phone | The tenant | A fiber strand that lights up through five milestones (lease, port, landlord, visit, live) above a chat with the Qablak agent, in Saudi Arabic or English. |
| **Landlord app** (simulated Ejar landlord view) `/landlord` | Phone | The landlord | The technician's access request arrives as a notification. One tap approves or declines, and the agent continues the moment the landlord answers. |
| **Operator console** `/ops` | Laptop | The fiber operator | Live requests with time to release the port, the tracker, the building's fiber panel and the agent's log. Plus the **ghost-port radar**. |

The **hub** at `/` shows all four with QR codes for the phones, a scenario picker, the language switch and reset. `/stage` keeps everything on one screen for when there's no second device.

![Tenant and landlord apps](docs/screenshot-phones.png)

### The ghost-port radar

One request fixes one flat. The radar fixes the whole portfolio. It compares every held fiber port with Ejar's lease records and sorts them:

- **Holder's lease ended:** a ghost port. Nobody uses it and nobody can subscribe on it. It can be released now, and the debt stays on the holder's account.
- **Holder's lease still active:** not a ghost. They still live there and are behind on bills, so it's a normal billing matter. Not released.
- **No lease on record:** a person reviews it.

Across a sample of 36 fictional Riyadh buildings (486 ports), the scan finds 39 ghost ports. The console shows the revenue lost while they sat idle and the revenue that comes back each month once they're released. These figures use an editable plan price, set by default to SAR 287.50 per month, an entry fiber plan price with VAT. One button releases every eligible port and notifies the account holders.

![Ghost-port radar](docs/screenshot-radar.png)

### Scenarios

| Scenario | What happens |
| --- | --- |
| Flat 6: port held by an old account | The agent confirms the old lease ended, releases the port, notifies the previous tenant (their debt stays with them), waits for the landlord's tap and books the technician. |
| Flat 2: port already free | The agent reserves the free port, gets the landlord's approval and books the technician. |
| Flat 3: someone else's lease is still active | The agent refuses to release the port and hands the case to a person. This shows the safeguard against false claims. |

If the landlord declines, the port stays reserved for the tenant and a person arranges a time with the landlord.

## Quick start

You need Node.js 18 or newer. There are no packages to install.

```bash
cp .env.example .env     # optional: defaults work without it
npm start                # or: node server/server.js
```

The server prints two addresses:

```
This laptop:  http://localhost:3000
Phones:       http://192.168.1.23:3000   (same Wi-Fi as this laptop)
```

Open the first on the laptop. Scan the hub's QR codes with the phones.

**Phones must be on the same Wi-Fi as the laptop.** Venue Wi-Fi at events often blocks devices from reaching each other. If the phones can't open the page, turn on a hotspot on one phone, connect the laptop and the other phone to it, and restart the server so it picks up the new address. If you use a tunnel instead, set `QABLAK_PUBLIC_URL` and the QR codes will point there.

Switching language on any screen switches every screen.

## Two modes

- **Demo mode** (default): a scripted agent runs the tools in a fixed, safe order. It works offline, so the stage demo can't fail on a bad connection.
- **Live mode**: Claude decides which tools to call, through the Anthropic Messages API with tool use. Set `QABLAK_MODE=live` and `ANTHROPIC_API_KEY` in `.env`. If a live call fails, the server switches to demo mode for that case and records why in the agent log.

If nobody answers in the landlord app within `QABLAK_LANDLORD_TIMEOUT_MS` (30 seconds by default), the demo approves on its own and says so in the agent log, so a stage demo never stalls.

## How it works

```
public/
  index.html  hub.js        Hub: the four apps, QR codes, scenario, language, reset
  ejar.html   ejar.js       Ejar portal (simulated)
  tenant.html tenant.js     Tenant app (phone)
  landlord.html landlord.js Landlord app (phone, simulated Ejar landlord view)
  ops.html    ops.js        Operator console: requests and the ghost-port radar
  stage.html  stage.js      Everything on one screen
  js/lib.js                 Shared: API, shared language, polling, formatting, QR codes
  js/render.js              Shared: tracker, fiber panel, agent log
  js/i18n.js                Arabic and English text for every screen
  css/base.css              Shared identity (fiber colour code, single-mode yellow)
  vendor/qrcode.js          QR code generator by Kazuhiko Arase (MIT, see qrcode.LICENSE)
server/
  server.js                 HTTP server, JSON API, static files (Node built-ins only)
  store.js                  In-memory state, cases, steps, messages, log, shared language
  data/seed.js              The demo building: 8 flats, ports, accounts, leases, technician slots
  data/portfolio.js         36 fictional Riyadh buildings for the radar (fixed seed, same numbers every run)
  services/ejar.js          Stand-in for Ejar: sign lease, get lease, unit lease history
  services/operator.js      Stand-in for the operator: ports, release, notifications, scheduling
  services/radar.js         Ghost-port radar: scan the portfolio, release eligible ports
  agent/tools.js            The agent's tools; the release policy is enforced here, in code
  agent/demo.js             Demo mode: scripted agent and chat replies
  agent/live.js             Live mode: Claude via the Messages API with tool use
  agent/index.js            Chooses the mode, falls back to demo if live fails
docs/demo-script.md         The stage script, in Arabic and English
```

### The rule, and where it lives

A port is released only when the requesting lease is active for that exact unit and no other lease on the unit is active. This check runs inside `release_port` in `server/agent/tools.js`, so neither the scripted agent nor Claude can release a port the policy doesn't allow. The radar applies the same rule to the whole portfolio. The previous tenant's balance is never moved: the account is closed with the debt retained.

### Privacy

Qablak shares only what the decision needs: the unit, the lease status and the dates. Never the rent. The new tenant never sees the previous tenant's name, phone number or balance, and the landlord sees only the tenant's first name, the flat and the move-in date.

### API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | /api/config | Mode, model, scenarios, the address for phones, landlord timeout |
| GET | /api/state | Building, ports, leases, notifications, shared language |
| POST | /api/reset | Reset the demo (optionally `{ unitId }` to pick the scenario) |
| POST | /api/lang | Set the language for every screen |
| POST | /api/leases | Document a lease (Ejar, simulated) |
| GET | /api/cases | All requests, newest first |
| POST | /api/cases | Open a fiber request for a lease and start the agent |
| GET | /api/cases/:id | One request with steps, messages and the agent log (`latest` works as an id) |
| POST | /api/cases/:id/messages | Tenant message to the agent |
| POST | /api/cases/:id/complete-install | Simulate the technician finishing the install |
| GET | /api/approvals | The landlord's pending and past access requests |
| POST | /api/approvals/:caseId | The landlord's answer: `{ "decision": "approve" }` or `"decline"` |
| GET | /api/portfolio | Every building and port, for the radar wall |
| POST | /api/portfolio/scan | Run the ghost-port scan |
| POST | /api/portfolio/release | Release the eligible ports from the last scan |

### What is simulated

Ejar, the Ejar landlord view, Nafath, the operator's systems and the portfolio are all stand-ins with fictional data. No real person, account or lease is used. In production, Qablak would connect to Ejar through an official integration and to the operator through its port-inventory and scheduling APIs.

---

## بالعربي

**قبلك: إنترنتك يوصل البيت قبلك.**

لما تنتقل لشقة جديدة، ممكن تنتظر لين شهر بدون إنترنت لأن منفذ الألياف مربوط بحساب الساكن السابق، وغالبًا بسبب فواتير ما سددها. قبلك يربط تفعيل الألياف بعقد إيجار، مثل ما تنتقل عدادات الكهرباء والموية للمستأجر: يتأكد إن عقدك ساري وعقد اللي قبلك منتهي، ويحرر المنفذ خلال يوم، والدين يبقى على صاحبه.

### أربع تطبيقات، طلب واحد

- **بوابة إيجار** (محاكاة، على اللابتوب): المستأجر يوثّق عقده، والإنترنت يطلع كخدمة مرتبطة بالعقد جنب الكهرباء والموية.
- **تطبيق المستأجر** (على الجوال): يتابع طلبه على خط ألياف ينور مرحلة مرحلة، ويكلم الوكيل الذكي.
- **تطبيق المالك** (محاكاة لواجهة المؤجر في إيجار، على الجوال): يوصله طلب دخول الفني ويوافق بضغطة.
- **لوحة المشغّل** (على اللابتوب): الطلبات، ورادار المنافذ الأشباح اللي يلقى كل منفذ محجوز لحساب صاحبه انتهى عقده في كل العماير.

الصفحة الرئيسية `/` فيها كل التطبيقات مع رموز QR للجوالات، و`/stage` يعرض كل شي في شاشة وحدة.

### التشغيل

تحتاج Node.js نسخة 18 أو أحدث، وما فيه أي حزم تحتاج تثبيتها.

```bash
npm start
```

افتح http://localhost:3000 على اللابتوب، وامسح رموز QR بالجوالات.

**الجوالات لازم تكون على نفس شبكة الواي فاي حقت اللابتوب.** إذا شبكة المكان تمنع الأجهزة توصل لبعض، شغّل نقطة اتصال من جوالك ووصّل عليها اللابتوب والجوال الثاني، وأعد تشغيل السيرفر.

- **وضع العرض** (الافتراضي): الوكيل يمشي على خطوات محددة، ويشتغل بدون إنترنت، فالعرض قدام اللجنة ما يخرب.
- **الوضع المباشر**: Claude يقرر بنفسه وش الأدوات اللي يستخدمها. حط `QABLAK_MODE=live` و`ANTHROPIC_API_KEY` في ملف `.env`.

سيناريو العرض خطوة بخطوة موجود في `docs/demo-script.md`.
