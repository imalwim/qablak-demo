# Qablak | قبلك

**Home fiber, ready the day you move in.** Telethon 2026, Track 2: Facilitating Customer Service (Challenge 2.1).

When a tenant moves into a new apartment in Saudi Arabia, they can wait up to a month for home fiber, because the building's fiber port is still tied to the previous tenant's account, often over unpaid bills. Two fiber technicians and an operator's customer service line confirmed this to us. Qablak links fiber activation to the Ejar lease, the same way electricity and water meters already move to the tenant: it checks that the new lease is active and the old one has ended, releases the port within a day, and keeps the debt with the person who owes it.

![Qablak demo, Arabic](docs/screenshot-ar.png)

## What the demo shows

Three panels, one story:

1. **Ejar (simulated):** Khalid documents his lease and taps "Get my home internet ready", then approves with Nafath (simulated).
2. **Khalid's phone:** a chat with the Qablak agent, in Saudi Arabic or English.
3. **Behind the scenes:** the request tracker, the building's fiber panel (the held port turns green when it's released), the message sent to the previous tenant, and the AI agent's log of every tool call.

Switch between Arabic and English at any time with the toggle at the top; the whole demo, chat included, re-renders in the other language.

### Scenarios

| Scenario | What happens |
| --- | --- |
| Flat 6: port held by an old account | The agent confirms the old lease ended, releases the port, notifies the previous tenant (their debt stays with them), gets the landlord's approval and books the technician. |
| Flat 2: port already free | The agent reserves the free port and books the technician. |
| Flat 3: someone else's lease is still active | The agent refuses to release the port and hands the case to a person. This shows the safeguard against false claims. |

## Quick start

You need Node.js 18 or newer. There are no packages to install.

```bash
cp .env.example .env     # optional: defaults work without it
npm start                # or: node server/server.js
```

Open http://localhost:3000.

## Two modes

- **Demo mode** (default): a scripted agent runs the tools in a fixed, safe order. It works offline, so the stage demo can't fail on a bad connection.
- **Live mode**: Claude decides which tools to call, through the Anthropic Messages API with tool use. Set `QABLAK_MODE=live` and `ANTHROPIC_API_KEY` in `.env`. If a live call fails, the server switches to demo mode for that case and records why in the agent log.

## How it works

```
public/                 Browser app (vanilla JS, no build step)
  index.html            Layout: Ejar panel, phone, behind the scenes
  css/styles.css        Visual identity (fiber colour code, single-mode yellow)
  js/app.js             UI logic, polling, Nafath (simulated)
  js/i18n.js            Arabic and English strings
server/
  server.js             HTTP server, JSON API, static files (Node built-ins only)
  store.js              In-memory state, cases, steps, messages, log
  data/seed.js          One fictional building: 8 flats, ports, accounts, leases, technician slots
  services/ejar.js      Stand-in for Ejar: sign lease, get lease, unit lease history
  services/operator.js  Stand-in for the operator: ports, release, notifications, scheduling
  agent/tools.js        The agent's tools; the release policy is enforced here, in code
  agent/demo.js         Demo mode: scripted agent and chat replies
  agent/live.js         Live mode: Claude via the Messages API with tool use
  agent/index.js        Chooses the mode, falls back to demo if live fails
docs/demo-script.md     The two-minute stage script
```

### The rule, and where it lives

A port is released only when the requesting lease is active for that exact unit and no other lease on the unit is active. This check runs inside `release_port` in `server/agent/tools.js`, so neither the scripted agent nor Claude can release a port the policy doesn't allow. The previous tenant's balance is never moved: the account is closed with the debt retained.

### Privacy

Qablak shares only what the decision needs: the unit, the lease status and the dates. Never the rent. The new tenant never sees the previous tenant's name, phone number or balance.

### API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | /api/config | Mode, model, scenarios |
| GET | /api/state | Building, ports, leases, notifications |
| POST | /api/reset | Reset the demo |
| POST | /api/leases | Document a lease (Ejar, simulated) |
| POST | /api/cases | Open a fiber request for a lease and start the agent |
| GET | /api/cases/:id | Case with steps, messages and the agent log |
| POST | /api/cases/:id/messages | Tenant message to the agent |
| POST | /api/cases/:id/lang | Change the reply language |
| POST | /api/cases/:id/complete-install | Simulate the technician finishing the install |

### What is simulated

Ejar, Nafath, the operator's systems and the landlord's approval are all stand-ins with fictional data. No real person, account or lease is used. In production, Qablak would connect to Ejar through an official integration and to the operator through its port-inventory and scheduling APIs.

## Push to GitHub

```bash
git init
git add .
git commit -m "Qablak demo for Telethon 2026"
git branch -M main
git remote add origin https://github.com/<your-account>/qablak-demo.git
git push -u origin main
```

---

## بالعربي

**قبلك: إنترنتك يوصل البيت قبلك.**

لما تنتقل لشقة جديدة، ممكن تنتظر لين شهر بدون إنترنت لأن منفذ الألياف مربوط بحساب الساكن السابق، وغالبًا بسبب فواتير ما سددها. قبلك يربط تفعيل الألياف بعقد إيجار، مثل ما تنتقل عدادات الكهرباء والموية للمستأجر: يتأكد إن عقدك ساري وعقد اللي قبلك منتهي، ويحرر المنفذ خلال يوم، والدين يبقى على صاحبه.

### التشغيل

تحتاج Node.js نسخة 18 أو أحدث، وما فيه أي حزم تحتاج تثبيتها.

```bash
npm start
```

بعدها افتح http://localhost:3000.

- **وضع العرض** (الافتراضي): الوكيل يمشي على خطوات محددة، ويشتغل بدون إنترنت، فالعرض قدام اللجنة ما يخرب.
- **الوضع المباشر**: Claude يقرر بنفسه وش الأدوات اللي يستخدمها. حط `QABLAK_MODE=live` و`ANTHROPIC_API_KEY` في ملف `.env`.

سيناريو العرض خطوة بخطوة موجود في `docs/demo-script.md`.
