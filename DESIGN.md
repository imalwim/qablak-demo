---
name: Qablak (قبلك)
description: Riyadh on paper. A street map of the real city on a warm beige ground, towers as ink dots, and one warm amber signal that is the agent acting before anyone asked.
colors:
  paper: "#f3eee4"
  paper-2: "#efe9dd"
  surface: "#fbf8f2"
  surface-2: "#f6f1e8"
  surface-3: "#e9e2d4"
  line: "rgba(60, 46, 26, .11)"
  line-2: "rgba(60, 46, 26, .2)"
  text: "#1f1b16"
  text-2: "#554e44"
  text-3: "#6f685d"
  amber: "#ffb23f"
  amber-hover: "#ffc266"
  amber-text: "#955600"
  amber-line: "#e8961c"
  amber-headline: "#b86a00"
  amber-ink: "#1d1404"
  amber-wash: "rgba(255, 178, 63, .2)"
  red: "#c8352a"
  red-wash: "rgba(200, 53, 42, .1)"
  pressure: "#c4643a"
  tower: "#8f877a"
  tower-light: "#aaa294"
  tower-heavy: "#5a5348"
  road-motorway: "#fffdf8"
  road-casing: "#cdbd9f"
  road-primary: "#fbf7ef"
  road-minor: "#ddd3c2"
  wadi: "#cdd6c6"
  wadi-hanifa: "#bccbb5"
  phone-ground: "#0c0d0f"
  phone-ink: "#f2f2f0"
  phone-ink-2: "#a9aaa6"
  bezel: "#050506"
  notification: "rgba(242, 242, 240, .94)"
  notification-ink: "#111111"
typography:
  display:
    fontFamily: "Alexandria, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "clamp(2.8rem, 4.6vw, 5rem)"
    fontWeight: 700
    lineHeight: 1.3
  headline:
    fontFamily: "Alexandria, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "clamp(1.9rem, 2.7vw, 2.9rem)"
    fontWeight: 700
    lineHeight: 1.35
  numeral:
    fontFamily: "Alexandria, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "clamp(4.5rem, 7vw, 7rem)"
    fontWeight: 700
    lineHeight: 1
    fontFeature: "tnum"
  readout:
    fontFamily: "Alexandria, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "1.9rem"
    fontWeight: 300
    lineHeight: 1.1
    fontFeature: "tnum"
  title:
    fontFamily: "Alexandria, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "1.02rem"
    fontWeight: 600
    lineHeight: 1.4
  body:
    fontFamily: "Alexandria, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "1.1rem"
    fontWeight: 400
    lineHeight: 1.85
  body-dense:
    fontFamily: "Alexandria, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "0.92rem"
    fontWeight: 400
    lineHeight: 1.7
  label:
    fontFamily: "Alexandria, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "0.82rem"
    fontWeight: 500
    lineHeight: 1.5
  code:
    fontFamily: "'DM Mono', ui-monospace, 'Cascadia Mono', monospace"
    fontSize: "0.82rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  chip: "6px"
  sm: "8px"
  control: "10px"
  md: "12px"
  lg: "16px"
  device: "2.4rem"
  pill: "999px"
spacing:
  header: "4.4rem"
  gutter: "1.6rem"
  card-y: "1rem"
  card-x: "1.1rem"
  stack: "0.8rem"
  beat: "1.2rem"
  story-inline: "3.2rem"
components:
  button-primary:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.amber-ink}"
    rounded: "{rounded.md}"
    padding: "0 1.3rem"
    height: "3rem"
  button-primary-hover:
    backgroundColor: "{colors.amber-hover}"
    textColor: "{colors.amber-ink}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: "0 1.3rem"
    height: "3rem"
  button-ghost-hover:
    backgroundColor: "{colors.surface-2}"
  button-decide:
    backgroundColor: "{colors.text}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    padding: "0 1rem"
    height: "2.5rem"
  key:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.control}"
    padding: "0 .9rem"
    height: "2.6rem"
  key-go:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.amber-ink}"
    rounded: "{rounded.control}"
  tag-auto:
    backgroundColor: "{colors.amber-wash}"
    textColor: "{colors.amber-text}"
    rounded: "{rounded.chip}"
    padding: ".05rem .5rem"
  tag-ask:
    backgroundColor: "{colors.red-wash}"
    textColor: "{colors.red}"
    rounded: "{rounded.chip}"
    padding: ".05rem .5rem"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.lg}"
    padding: "1rem 1.1rem"
  notification:
    backgroundColor: "{colors.notification}"
    textColor: "{colors.notification-ink}"
    rounded: "1.3em"
    padding: ".85em .95em .9em"
---

# Design System: Qablak (قبلك)

## Overview

**Creative North Star: "Riyadh on Paper"**

A street map of the real city laid on warm paper. The ground is beige, the text is warm ink, Riyadh's motorways, main roads and wadis (from OpenStreetMap) are drawn in the paper's own tints, and the operator's towers sit on top as small ink dots whose shade comes from their real load. Exactly one warm signal moves through it: amber, the agent, the same amber as the dot in the logo. Red appears only where something broke. Nothing else carries colour, so when amber travels across the map (the logo's dot flying onto the city, a wire drawing from a data source, 173 dots switching over, the agent hopping from tower to tower) the eye follows it without being told.

The map is the centre of every screen. On the story (`/`) it is a sticky stage the narrative scrolls past, and it opens the story itself: on a fresh visit the city lights up outward from Khaled, his tower turns red, and the dot leaves the logo and lands on the map as the agent, which then patrols the idle city. In the war room (`#room`) the same map is the leading panel. On `#how` its grammar returns as ruled ledgers and tables. Behind every page a faint canvas draws fibre routes with packets of traffic moving along them; once every few seconds one packet runs amber. Information surfaces are flat paper cards separated by warm hairlines. Type is one Arabic family, Alexandria, with weight doing the work. Arabic RTL throughout.

Phones are the exception: they are dark physical objects lying in a light room and carry their own local palette (graphite screen, light ink, a light notification card), so the customer's device reads as a real phone rather than another panel.

The world refuses the neon NOC dashboard: no glow, no gradient-filled tiles, no row of equal KPI boxes, no dark control-room chrome.

**Key Characteristics:**
- Warm beige paper with three lighter card steps; depth is tone and hairline, not shadow.
- One signal hue (amber) bound to the agent; red bound to faults and the approval gate.
- Riyadh's real street map (OpenStreetMap, credited on every map) with towers as load-shaded dots.
- The agent is a body on the map: the logo's dot, flown in on first load, patrolling when idle.
- Dark phones with a local palette inside an otherwise light world.
- Alexandria at three working weights (700 / 600 / 300); DM Mono only for codes.
- One ease curve, short entrances, and state carried by colour change on the map.

## Colors

Warm paper and ink with one warm signal and one alarm; amber splits into tints by job so it stays legible on a light ground.

### Primary
- **Signal Amber** (amber): the agent's body. The agent dot on the map, the logo dot, the flying dot, the primary button and the amber presenter key, the "تحقق" phase chip, the live dot, the scroll bar, focus ring and selection. Text on it is always **Amber Ink**. Hover lifts to **Amber Hover**.
- **Amber Text** (amber-text): amber as small text on paper, where Signal Amber would not read: auto tags, the ledger's hit row, the cause label, counts, the current step number, links in source lines, the resolved check.
- **Amber Line** (amber-line): amber as a thin stroke on the map: the data wires, the deciding source node's outline, a focused tower, the tower the patrolling agent has just looked at, the agent's ping halo, the amber traffic packet.
- **Amber Headline** (amber-headline): the brand word and key phrases in display and headline type, a step darker than Signal Amber so large text holds on beige.
- **Amber Wash** (amber-wash): the tinted ground under Amber Text (tags, the hit row, the agent's action icons).

### Secondary
- **Fault Red** (red): a fault, a degraded customer, a down tower's ring, the slow meter, and the human gate ("يحتاج موافقة"). **Red Wash** sits under red text and inside the approval box.
- **Pressure** (pressure): the in-between state, on the map only: towers under load before they fail. In the room a tower ramps from #d08a5c to Pressure as its score falls from 72 to 50, then from #de5444 to #c22e21 below 50.

### Neutral
- **Paper / Paper 2** (paper, paper-2): page ground, and the lighter centre of the stage's radial falloff; Paper 2 also grounds data tables and completed cases.
- **Surface / Surface 2 / Surface 3**: card, hover and pressed-or-selected steps. Surface 3 is also the neutral chip ground and the scrollbar thumb.
- **Hairline / Hairline Strong** (line, line-2): every divider and card border, a warm brown at 11% and 20%; strong for ghost buttons, keys and table heads.
- **Ink / Ink 2 / Ink 3** (text, text-2, text-3): headings, values and Khaled's pin; body; labels and meta.
- **Tower** (tower, tower-light, tower-heavy): a healthy tower dot, shaded from Tower Light at no load to Tower Heavy at full load, so busy districts read before anything happens.
- **Roads and Wadis** (road-motorway, road-casing, road-primary, road-minor, wadi, wadi-hanifa): the basemap only. Motorways and main roads are near-white lines on a tan casing; minor roads a darker tan; wadis and Wadi Hanifa a desaturated sage. These are geography in the paper's own tints, never a state.
- **Phone palette** (phone-ground, phone-ink, phone-ink-2, bezel): set locally on every handset, device and lock screen. **Notification** and **Notification Ink** are the customer's lock-screen card.

### Named Rules
**The One Signal Rule.** Amber means the agent. If the element is not the agent, its work, its traffic, or the one way into the room, it is not amber.

**The Amber by Job Rule.** Signal Amber fills shapes; Amber Text is for small text, Amber Line for strokes on the map, Amber Headline for large type. Never set Signal Amber as text on paper.

**The Fault Only Rule.** Red marks a fault or a decision a human must approve. It never decorates. No state is ever green: a resolved case reads as an amber check on Surface 3. The sage of the wadis is geography, not a signal.

**The Map Carries State Rule.** State lives in tower dots, Khaled's pin and the agent. Panels, headers and cards stay paper so a dot changing colour reads as news.

## Typography

**Display Font:** Alexandria (with system-ui, -apple-system, Segoe UI), self-hosted variable 300 to 800, Arabic and Latin subsets.
**Body Font:** Alexandria.
**Label/Mono Font:** DM Mono 400 (with ui-monospace, Cascadia Mono), isolated left-to-right.

**Character:** One geometric Arabic family carries everything; the voice changes by weight, not by face. Mono appears only where a machine would name the thing.

The root size scales with the viewport (`clamp(13px, 1.06vw, 22px)`, fixed at 15px under 820px) so the same rem layout fills a projector and a laptop.

### Hierarchy
- **Display** (700, clamp 2.8 to 5rem, 1.3): the story's opening statement only, balanced wrap, with the brand word in Amber Headline.
- **Headline** (700, clamp 1.9 to 2.9rem, 1.35): one per story step. The key phrase is Amber Headline when it is the agent, red when it is the fault.
- **Numeral** (700, clamp 4.5 to 7rem, 1, tabular): the live speed meter; the step 3 count uses the same weight at clamp 3.4 to 5rem in Amber Text.
- **Readout** (300, 1.9rem, tabular): clock time in the room header; the phone clocks use the same 300 weight at 3.2rem and 4em.
- **Title** (600, 1 to 1.12rem, 1.4): panel heads, case titles, sheet heads, list item names.
- **Body** (400, 1.1rem, 1.85, max 34rem): story paragraphs in Ink 2, emphasis lifts to Ink at 600.
- **Body Dense** (400, .88 to .95rem, 1.6 to 1.75): room steps, approval text, how-it-works rows.
- **Label** (500, .8 to .86rem): field labels, meta lines, legends, table heads, in Ink 3.
- **Code** (DM Mono 400, .74 to .9rem): xDR, PCRF, NWDAF, RYD-181, AMBR-8M, incident refs, step numbers.

### Named Rules
**The Weight Split Rule.** Statements are 700, titles 600, time 300. The logo alone is 800.

**The Machine Names Rule.** DM Mono only for identifiers a system would print, always `direction: ltr` and bidi-isolated. Never for Arabic prose, never as decoration.

## Layout

The story is a two-column grid, 40fr text and 60fr stage (RTL, so text sits on the reading-start side). The stage is sticky under a 4.4rem header and fills the remaining viewport height; the map sits inset 1.5rem by 2rem with a caption and legend along the bottom and the OpenStreetMap credit in the top corner. Each step is at least one viewport tall and vertically centred, so one beat owns the screen at a time. Step content stacks with a 1.2rem gap; text column padding is 3.2rem on the outer edge, 1.6rem toward the stage. Step 1 zooms the map 2.2x onto Khaled's tower; every other step shows the whole city.

The war room is a fixed-height grid (header, main, bottom bar). Main is three panels (map flexible, agent feed 30rem, phone 19rem) separated by 1px gaps that show the hairline colour, so panels touch without borders. The phone column drops below 1180px; below 820px everything stacks, the stage becomes a 44vh sticky strip above the text, and the room scrolls.

The how-it-works page is a centred column up to 82rem: an architecture row of four columns joined by narrow link columns (2.4rem), then a tabbed board of data samples.

The ambient route canvas is fixed behind every page at z-index 0 and never takes pointer events; content sits above it.

Rhythm: cards pad about 1rem by 1.1rem; stacks gap .8rem; table rows .55 to .85rem vertical. Headers pad 1.6rem inline.

## Elevation & Depth

Flat by default. Depth comes from tonal steps (paper, then the lighter surfaces) and warm hairlines at 11% and 20%. The stage and room map add a soft radial falloff from Paper 2 at centre to Paper at the edge. The sticky header is 90% paper with a 12px backdrop blur. The faint fibre routes behind the pages (ink at 9% with 16% junction dots, packets at up to 35%) are texture on the ground, not a layer.

### Shadow Vocabulary
- **Device** (`box-shadow: 0 0 0 1px line-2, 0 24px 60px rgba(60, 46, 26, .3)`; the story handset uses `0 30px 80px rgba(60, 46, 26, .35)`): phones only, because they are physical objects in the scene. The shadow is warm brown, never black.
- **Tooltip** (`box-shadow: 0 8px 24px rgba(60, 46, 26, .14)`): the map hover tip, which floats over the city.

### Named Rules
**The Objects Only Rule.** Shadows belong to things that physically sit above the map (a phone, a hover tip). Cards, panels and buttons are flat.

## Shapes

Softly rounded rectangles on a fixed scale: 6px for tags, stamps and phase chips; 8px for small controls and tips; 10px for keys, small buttons, icon tiles and sheet controls; 12px for primary buttons, data-table frames and the approval box; 16px for every card, ledger and panel group. Phones use 2.2 to 2.4rem outer and 1.8 to 2rem screen radii, and the notification's actions are full pills. Icons are inline SVG line icons at 1em, 1.7 stroke, round caps.

On the map the shape language is the dot and the line: round-capped road and wadi strokes, towers as circles (r .42 on the story, .46 in the room) that grow on hover or when in a case, the subscriber as a ring and pin with a rounded name tag, the agent as an amber disc with a thin ink edge, and rounded data-source nodes in mono.

## Components

### Buttons
Confident and quiet: solid amber for the one forward action, outlined for the rest.
- **Shape:** gently rounded (12px), 3rem tall; small 2.5rem at 10px; large 3.6rem.
- **Primary:** Signal Amber ground, Amber Ink text, weight 600; hover lifts to Amber Hover; press scales to .97.
- **Ghost:** transparent with a strong hairline; hover fills Surface 2.
- **Decide:** inside an approval box the buttons invert to Ink with paper text, because the decision is the human's, not the agent's.
- **Focus:** a 2px Signal Amber outline at 3px offset everywhere.

### Presenter Keys
- **Style:** Surface ground, strong hairline, 10px, with a key cap (`kbd`) showing the shortcut.
- **States:** hover lifts to Surface 2; disabled at 35% opacity; the reset key is solid amber.

### Chips and Tags
- **Tag:** 6px, weight 600, .8rem. Auto is Amber Text on Amber Wash, ask is red on Red Wash, neutral is Ink 2 on Surface 3.
- **Phase chip:** fixed-width chip that leads each agent step: رصد red wash, تحليل outlined, قرار inverted ink, تنفيذ amber wash, تحقق solid amber, العميل Surface 3 with an inset hairline.
- **Live chip:** an amber dot that fades between 100% and 30% opacity, used only while the network is being watched live.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** Surface on Paper; completed cases recede to Paper 2.
- **Shadow Strategy:** none (see Elevation).
- **Border:** hairline; a live case takes an amber border at 55%, a waiting case a red border, the agent card an amber border at 45%.
- **Internal Padding:** about 1rem by 1.1rem.
- **Ledger / Cases list:** rows inside one card divided by hairlines; the row the agent relied on gets Amber Wash and Amber Text.

### Data Tables
- **Style:** framed at 12px on Paper 2, sticky Surface head in Label type, hairline rows, tabular numerals, codes in mono LTR.
- **Proof row:** the one row a decision rests on is washed amber with Amber Text at 600.

### Navigation
- **Header:** sticky, 4.4rem, translucent paper with blur, brand at the start. Nav links are Ink 2 at 500, hover to Ink.
- **Story progress:** numbered step buttons (number in mono); the current step sits on Surface 2 with an Amber Text number; a 2px amber bar at the header's bottom edge tracks scroll.
- **Tabs:** 10px, transparent; hover Surface 2; selected Surface 3 with Ink.

### The City Map (signature)
Riyadh's real basemap from OpenStreetMap (`site/riyadh.js`, simplified and projected to the demo grid): wadis and Wadi Hanifa in sage, minor roads in tan, main roads and motorways as near-white lines over a tan casing. Over it, every tower is a dot. On the story each dot's shade is its load at 8:02 (Tower Light to Tower Heavy); in the room a dot runs the Tower ramp when healthy, Pressure when strained, red when degraded, and a paper-filled dot with a red ring when down. Colour changes cross-fade over .6 to .9s with a per-dot stagger. District names are small Ink 3 labels with a paper halo. Khaled is an ink ring and pin with a name tag: red with a ping when he is hurting, amber once the agent has him. In step 2 four mono source nodes wire to him in Amber Line, the deciding node outlined. A "© OpenStreetMap" credit links to the copyright page on every map, as the ODbL requires.

### The Agent (signature)
The logo's amber dot, living on the map as a disc with a thin Amber Ink edge and an Amber Line ping halo. On a fresh visit at the top of the story: the towers fade in outward from Khaled (delay by distance), his tower turns red, then the logo dot flies in a 1s arc onto the map, shrinks into the agent and pings while the logo's own dot fades back. When the story is idle the agent hops to a random tower every 2.6s over 1.4s, and the tower it lands on flashes Amber Line. Through the fix it stays beside Khaled; in the cases step it stands over the case being pointed at. Any return visit, scroll or reduced motion skips straight to the settled state.

### The Ground
A fixed canvas behind every page draws seven or more fibre routes across the viewport in straight and 60-degree segments, ink at 9% with small junction dots. Each route carries one ink packet (a fading 46px streak at 35%); every 4 to 7 seconds one packet runs amber, faster and longer. Under reduced motion it draws a single still frame.

### The Customer's Phone
A dark device (bezel #050506) on a graphite lock-screen gradient (#1a1d22 to #0b0c0e) with a 300-weight clock, carrying the local phone palette. The agent's message arrives as a light notification card (1.3em radius) whose app tile is a graphite square with the amber dot or signal icon. Notifications drop in from above; quick replies are pills that invert to near-black on hover. The story's handset rises into the stage at the message step while the map dims to 45%.

### Motion
One ease, `cubic-bezier(.23, 1, .32, 1)` (the logo dot's flight alone uses `cubic-bezier(.55, 0, .2, 1)` for its arc). Story steps rise 14px and fade over .6s, support items staggered by 70 to 190ms. Agent steps rise 6px over .45s. The map camera transforms over 1.1s; the agent moves over 1.4s. Controls respond in .1 to .15s. Reduced motion removes every animation and transition and shows final states.

## Do's and Don'ts

### Do:
- **Do** reserve amber for the agent, its evidence, its traffic and its result, plus the single primary action, focus and selection (The One Signal Rule).
- **Do** pick the amber by job: Signal Amber for fills, Amber Text (#955600) for small text, Amber Line (#e8961c) for map strokes, Amber Headline (#b86a00) for large type.
- **Do** set text on Signal Amber in Amber Ink (#1d1404).
- **Do** carry state on the map through tower dots, Khaled's pin and the agent, and let panels stay paper (The Map Carries State Rule).
- **Do** separate surfaces with warm hairlines (11% / 20%) and tonal steps instead of shadows.
- **Do** keep phones dark with their local palette, and give them warm brown shadows.
- **Do** credit OpenStreetMap on every map that draws the basemap.
- **Do** set statements at 700 and time readouts at 300 in Alexandria, with tabular numerals for every changing number.
- **Do** put machine identifiers in DM Mono, LTR and isolated, and nothing else.
- **Do** keep 16px corners on cards and 12px on primary buttons.
- **Do** honour reduced motion by showing the final state.

### Don't:
- **Don't** give any state a third hue (no green for resolved, no blue); resolved is an amber check on Surface 3.
- **Don't** use red for anything that is not a fault or the approval gate.
- **Don't** set Signal Amber (#ffb23f) as text on paper; it does not read.
- **Don't** glow: no coloured box-shadows, no neon strokes, no gradient-filled tiles.
- **Don't** put shadows on cards, panels or buttons; only phones and the map tooltip lift, and never with black shadows.
- **Don't** turn panels or chrome dark; only phones are dark objects.
- **Don't** set Arabic prose or labels in DM Mono.
- **Don't** use white text on amber.
