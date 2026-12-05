# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Hackathon judges (Telethon 2026, Track 2, Challenge 2.1)** watching a ~3-minute live demo on a big screen, with phones held up by the team. They meet the product cold and must grasp the idea in seconds.
- **The people the product serves, as portrayed in the demo:** a tenant moving into a new flat in Saudi Arabia (Khalid, flat 6), the landlord who must let the technician into the telecom room, and the fiber operator's staff.
- **First-time visitors** opening qablak-demo.vercel.app with no presenter: they must understand what Qablak is and where to go next without help.

## Product Purpose
When a tenant moves into a new flat, home fiber can take up to a month because the building's fiber port is still tied to the previous tenant's account, often over unpaid bills. Qablak links fiber activation to the Ejar lease, the way electricity and water already transfer with the lease: it confirms the new lease is active and the old one ended, releases the port within a day, gets the landlord's one-tap approval for the technician, and keeps the old debt with the person who owes it. For operators, a ghost-port radar finds every port held by an account whose lease has ended (39 of 486 ports across 36 fictional Riyadh buildings) and releases them in one action.
Success: a judge can repeat the idea in one sentence after the first screen, and a visitor can walk the whole journey (Ejar → tenant → landlord → operator → radar) without getting lost.

## Positioning
Fiber follows the lease, like electricity and water already do. The release rule is enforced in code, not in an AI prompt: a port is released only when the requesting lease is active for that exact unit and no other lease on the unit is active.

## Operating Context
- Live stage demo: laptop on a projector plus phones (tenant app, landlord app) synced across devices; venue Wi-Fi may block device-to-device traffic, so every step needs an on-screen fallback.
- Arabic (Saudi) first, English available; RTL.
- Ejar, Nafath, the operator's systems and the portfolio are simulated with fictional data.

## Capabilities and Constraints
- Single-page app built from `web/src` (engine, sync, i18n, planner, app) into `site/index.html` (Vercel) and `web/dist/qablak.html` (Claude artifact). Engine and cross-device sync logic must keep working.
- Views: Ejar portal (laptop), tenant app (phone), landlord app (phone), operator console + ghost-port radar (laptop), all-in-one stage view.
- Three scenarios: flat 6 (port held by an old account), flat 2 (free port), flat 3 (another lease active → refuse and hand to a person).
- Tenant chat with Claude (falls back to a scripted agent), home Wi-Fi planner, speed advice. These exist but are secondary to the core story.
- Plan price default SAR 287.50/month with VAT (editable).
- Open: the radar's displayed ghost count and the stage script must agree (screen showed 38 while the script says 39).

## Brand Commitments
- Name: قبلك / Qablak. Tagline: «إنترنتك يوصل البيت قبلك».
- The user chose a **fully new identity** (2026-12-05): the previous square-Kufic logo, navy/fiber-yellow palette and dark card look are not binding.
- Real photographs, not drawn illustrations (user requirement).

## Evidence on Hand
- Problem confirmed by two fiber technicians and an operator's customer service line (per the team).
- All people, leases, accounts, buildings and numbers in the demo are fictional; never present them as real data.
- No real testimonials, operator partnerships or pilots exist; do not invent any.

## Product Principles
1. Story before system: explain the problem and the idea before any device, QR code or setting.
2. One request, one clear path: the visitor always knows which step they are on and what comes next.
3. The rule lives in code: never imply the AI decides who gets a port.
4. Privacy by default: share only unit, lease status and dates; never rent, names or balances of the previous tenant.
5. The stage cannot fail: every live step has an offline fallback.
