---
version: 2
slug: "site-app-js"
primary_target: "site/app.js"
related_targets: ["site/style.css","site/index.html"]
---

# Surface: Qablak v6 stage demo (site/)

Scope: the whole v6 site served from `site/`: the story (`/`), the operator war room (`#room`), how it works (`#how`), and Khaled's real phone (`#phone`). Visual system: DESIGN.md ("Network Night").
- Modes:
  - Story (`/`): Persuade / Experience. A scroll-driven narrative on a projector, driven by the presenter; the judges must be able to repeat the idea after the first screen.
  - War room (`#room`): Operate. A live operations floor the presenter drives with keys (1 to 3 break something, A approve, F field fix, D data, P pause, R reset); the agent must visibly find each fault on its own.
  - How it works (`#how`): reference for a curious judge; architecture plus the raw records the agent reads.
  - Phone (`#phone`): the customer's real device, reached by QR from the room.
- The engine files stay unchanged: sim.js, agent.js, bus.js, samples.js, api/.

Audience and job: Telethon 2026 judges in a lit hall, plus anyone opening the link on a phone afterwards. Proof: the agent finds the problem on its own from network data the operator already has, and the customer gets the message before he complains. All data is simulated. The operator «سما للاتصالات» is fictional.

Facts allowed on screen:
- Ericsson ConsumerLab 2013
- 3GPP NWDAF (TS 23.288)
- The CST early-repair rule, with attribution
- No call-cost figure

## Direction contract

THESIS: The operator's network at night is the stage. One live map of Riyadh stays in view while the story scrolls past it, and the agent is the only warm light on it: amber travels from the data to the customer before he calls. It refuses the neon NOC dashboard (glow, equal KPI tiles) and replaces the earlier frosted lock screen and paper work order.

OWN-WORLD:
- Ground: graphite (#0c0d0f) with three surface steps (#16181c, #1d2025, #252930) and 8% / 15% white hairlines. No shadows except on phones and the map tooltip.
- Signal: amber #ffb23f is the agent only (and the logo dot). Red #ff5545 is a fault or the approval gate. Pressure #c4643a and cells #23272e live on the map only. No green.
- Type: Alexandria (700 statements, 600 titles, 300 time); DM Mono for machine identifiers only.
- Logo: the word «قبلك» at 800 with the amber dot, unchanged.

STORY: Scroll is the story. The stage (`.stage`, sticky, `data-s`) changes state as each step enters.
1. الشكوى: 8:02, Khaled's speed meter falls 72 → 7; his pin and ring turn red and ping.
2. البيانات: four mono source nodes (xDR, PM, CRM · PCRF, NWDAF) wire to him in amber; the PCRF row is the hit; 173 other subscribers light red.
3. الحل: the agent fixes it; the dots and his pin turn amber and the count rises; timeline 8:02 → 8:09, zero complaint calls; the auto tag and its authority limit.
4. الرسالة: the map dims and a handset rises into the stage with the operator's notification.
5. الحالات: the three cases (speed / zone / outage) with their authority tags, the zone and outage cells coloured on the map, and the way into the room.

FIRST VIEWPORT: Header with the logo, the fictional operator line, numbered step progress and an amber «غرفة العمليات». Text side: «نعرف بالمشكلة قبلك» with «قبلك» in amber, one sentence, the amber primary «افتح غرفة العمليات» and a ghost «شوف كيف», then three facts (towers, subscribers read per minute, cases). Stage side: the live hex map of Riyadh with Khaled's pin, a live caption and the legend.

FORM:
- The room: three panels joined by hairline gaps (map, agent work orders, Khaled's phone with QR), a bottom bar of results and presenter keys; a case's data opens as a sheet over the map.
- #how: architecture columns (operator data → the agent's loop → authority limits → actions) and tabbed data tables where the deciding row is washed amber.
- #phone: the lock screen with light notifications from the agent and quick replies.
- Motion: one ease (cubic-bezier(.23,1,.32,1)); steps rise 14px; map cells cross-fade with stagger; wires draw with scroll; counters tick with scroll. Reduced motion shows final states.

FINISH: Unreviewed and undocumented is unfinished. This build ends with the finish review, the verdict, and DESIGN.md.
