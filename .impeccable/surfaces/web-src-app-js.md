---
version: 1
slug: "web-src-app-js"
primary_target: "web/src/app.js"
related_targets: ["web/src/style.css"]
---

# Surface: Qablak demo site (landing + journey stations)

Scope: the whole single-page site in web/src (built to site/index.html). Landing (#home) is Persuade; the five stations (Ejar, tenant, landlord, operator, radar) and #setup are Operate.
Audience: hackathon judges watching a 3-minute demo; cold first-time visitors. Job: grasp "fiber follows the lease" in seconds, then walk the journey without getting lost.
Constraints: Arabic RTL first, English available; engine/sync logic untouched; real photographs only (Wikimedia Commons, credited); all data fictional and labelled.

## Direction contract
THESIS: The site is a metro line. Every page is a numbered station on one green line (1 Ejar, 2 tenant, 3 landlord, 4 operator, 5 radar); the visitor always sees "you are here" and the next station. Refuses the category default: a dark SaaS hero with glowing cards and a hub of app tiles.
OWN-WORLD: Wayfinding signage. Matte white sign panels and pale concrete ground (#EEF0EC), sign black (#16181A) bands carrying white type, one thick line green (#00843D) as the only accent, station roundels with numerals, red (#C8102E) only for a stopped state. Heavy Kufi display (Noto Kufi Arabic) like station names, Noto Sans Arabic for text. Flat panels, 4px corners, no glow, no gradients, no shadows beyond a sign's soft offset.
STORY: The visitor reads the problem (a port held by the previous tenant, up to 30 days), believes the mechanism (like electricity and water, the lease moves the fiber; the rule is code), and boards at station 1, then follows the line to the radar.
FIRST VIEWPORT: Full-bleed real photo of a Riyadh residential building. On it, a white sign panel at the reading start (right): the Kufi headline «إنترنتك يوصل البيت قبلك.», one sentence, the green primary action «ابدأ الرحلة: المحطة 1». Across the bottom of the viewport, a black signage band carrying the line with five clickable station roundels.
FORM: grounded candidate 4 of 7 (Riyadh metro wayfinding), seed:4f284c6a26e7483b. Raises: one-bit desktop (unmistakable state set: done, you-are-here, next, stopped), oscilloscope (one strict grid; the line runs the same track on every page), ikebana (one focal element per screen), drawcord cape (one primary action per station), busytown (everything labelled in place, no separate legend), pulp rack (fixed headline stack per station: number+name, sentence, consequence).
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
