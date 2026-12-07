---
version: 1
slug: "site-app-js"
primary_target: "site/app.js"
related_targets: ["site/style.css","site/index.html"]
---

# Surface: Qablak v6 stage demo (site/)

Scope: the whole v6 site served from `site/`: story opening (`/`), operator war room (`#room`), Khaled's real phone (`#phone`). Mode: Persuade (stage demo on a projector, presenter-driven; judges must repeat the idea after the first screen). The old fiber demo at `/fiber/` is out of scope and untouched.

Audience and job: Telethon 2026 judges, 6–10 m from a projector in a lit hall. The presenter walks four story beats, then runs cases 1/2/3 from the keyboard. Proof: the agent finds the problem on its own from network data and the customer gets the message before complaining. All data simulated; operator «سما للاتصالات» is fictional. Engine files (sim.js, agent.js, bus.js, api/) keep working unchanged.

Facts allowed on screen (verified by research, keep attributions): Ericsson ConsumerLab 2013, network performance is the prime driver of loyalty; 3GPP NWDAF (TS 23.288) analytics; CST user-rights rule that a fault is repaired from when the operator discovers it or the user reports it, whichever is earlier, with an SMS carrying ticket, ETA and compensation. No call-cost figure. TARP "1 in 26" only with "رقم متداول" attribution, or not at all.

## Direction contract

THESIS: The surface is a lock screen at stage scale: the product's proof is a notification that arrives before the customer notices the problem. Refuses the dark NOC dashboard of equal panels and KPI tiles.

OWN-WORLD: Ground is a real photo of a Riyadh road at night (sodium amber, shop magenta, deep blue-black sky) used as wallpaper, dimmed. Thin Alexandria clock numerals at lock-screen scale. Every surface is notification material: pale frosted cards (backdrop blur over the wallpaper, white ~80%), 26px radius, ink text, app-icon squircle for the operator, grouped stacks. States: amber = the agent acting before anyone asked, red = the problem, green = resolved, ink = needs a person. Page dots and the bottom "swipe up" pill are the navigation.

STORY: A judge sees Khaled's silent bad morning, sees the operator already holds the data, watches the notification arrive first, then sees the agent work three real cases in the war room and the phone wake with each message.

FIRST VIEWPORT: Full-bleed wallpaper. Top center: date line and a giant thin clock (about 22vh). Under it a single stack of oversized notifications, 760px wide, carrying the beat's content; the headline of the beat sits as the stack's lead line in 52px weight 700 white over the photo. Bottom center: page dots (4) and the unlock pill «افتح غرفة العمليات» as the primary action; arrow keys step beats.

FORM: Lock-screen notification world, position 1 on my ordered list (IMPECCABLE'S PICK, chosen by the user over the roll). seed:88f4ccc0b76f983f. Signature interaction: Khaled's phone in the war room sleeps dark; when the agent messages him the screen wakes (brightness and clock fade up) and the notification drops in with a spring, timed with an amber "قبل ما يتصل" mark on the case. Motion grammar: lock-screen physics, drops and wakes, exponential ease-out, reduced-motion respected.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance


## Addition: #how and the room data sheet
- #how stays in the same world. The architecture is grouped notification stacks plus the ink agent card with an amber ring; it is not a box-and-icon diagram. Tabbed sample tables follow.
- Data truth: samples.js builds every value from sim.js at the case's start minute. The tower, baseline and loads match the agent feed. Profile names and alarm codes are illustrative.
- Proof device: the row the agent relied on gets a red wash, and a «لقى» line states the finding under each table.
- Legal line: per-customer use only to fix that customer's service, and cross-customer patterns aggregated with no identity, in line with PDPL. The CST early-repair rule is attributed.
