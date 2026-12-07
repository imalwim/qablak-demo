---
name: Qablak (قبلك)
description: Network night. The operator's Riyadh network on a graphite ground, quiet grey towers, and one warm amber signal that is the agent acting before anyone asked.
colors:
  graphite: "#0c0d0f"
  graphite-2: "#101114"
  surface: "#16181c"
  surface-2: "#1d2025"
  surface-3: "#252930"
  line: "rgba(242, 242, 240, .08)"
  line-2: "rgba(242, 242, 240, .15)"
  text: "#f2f2f0"
  text-2: "#a9aaa6"
  text-3: "#80817d"
  amber: "#ffb23f"
  amber-hover: "#ffc266"
  amber-ink: "#1d1404"
  amber-wash: "rgba(255, 178, 63, .12)"
  red: "#ff5545"
  red-wash: "rgba(255, 85, 69, .13)"
  pressure: "#c4643a"
  cell: "#23272e"
  cell-lit: "#3a404a"
  void: "#050506"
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
    textColor: "{colors.graphite}"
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
    textColor: "{colors.amber}"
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

**Creative North Star: "Network Night"**

The operator's network at night, seen from inside the operations floor. The ground is graphite, the towers of Riyadh are quiet grey hexagons, and exactly one warm signal moves through it: amber, the agent, the same amber as the dot in the logo. Red appears only where something broke. Nothing else carries colour, so when amber travels across the map (a wire drawing from a data source, a pin turning from red to amber, 173 dots switching over) the eye follows it without being told.

The live hex map of Riyadh is the one bright thing on every screen. On the story (`/`) it is a sticky stage the narrative scrolls past; in the war room (`#room`) it is the leading panel; on `#how` its grammar returns as ruled ledgers and tables. Every surface that carries information is a flat graphite card separated by hairlines rather than shadows. Type is one Arabic family, Alexandria, with weight doing the work: 700 for statements, 600 for titles, 300 for time. DM Mono is reserved for what machines name (system names, refs, cell ids). Arabic RTL throughout.

The world refuses the neon NOC dashboard: there is no glow, no gradient-filled tile, no row of equal KPI boxes. It also replaces both earlier worlds (the frosted lock screen and the paper work order); neither paper texture nor frosted glass belongs here.

**Key Characteristics:**
- Graphite ground with three tonal surface steps; depth is tone and hairline, not shadow.
- One signal hue (amber) bound to the agent; red bound to faults and the approval gate.
- A live SVG hex map of Riyadh as the centre of every screen.
- Alexandria at three working weights (700 / 600 / 300); DM Mono only for codes.
- One ease curve, short entrances, and state carried by colour change on the map.

## Colors

A near-monochrome graphite system with one warm signal and one alarm.

### Primary
- **Signal Amber** (amber): the agent. Its actions, its finding (the highlighted ledger row, the evidence table row), its wires and dots on the map, the "auto" tag, completed counts, the logo dot, the primary action that takes you into the room, the focus ring and text selection. Hover lifts to **Amber Hover**; text on amber is always **Amber Ink**, never white.
- **Amber Wash** (amber-wash): the tinted ground under amber text (tags, the hit row, the agent's action icons).

### Secondary
- **Fault Red** (red): a fault, a degraded customer, a cell that is down, and the human gate ("يحتاج موافقة"). **Red Wash** sits under red text and inside the approval box.
- **Pressure** (pressure): the in-between state on the map only: cells under load before they fail. The room ramps it from a darker brown (#9a5a37) toward this value; it never appears on chrome.

### Neutral
- **Graphite** (graphite) and **Graphite 2** (graphite-2): page ground, and the lighter centre of the stage's radial falloff.
- **Surface / Surface 2 / Surface 3**: card, hover and pressed-or-selected steps. Surface 3 is also the neutral chip ground.
- **Hairline / Hairline Strong** (line, line-2): every divider and card border; strong for ghost buttons, keys and table heads.
- **Ink / Ink 2 / Ink 3** (text, text-2, text-3): headings and values; body; labels and meta.
- **Cell** and **Cell Lit**: a healthy tower, and a hovered or home tower.
- **Void** (void): a tower that is down (filled void, red stroke) and the bezel of every phone.
- **Notification** and **Notification Ink**: the customer's lock-screen notification only. It is the single light surface in the world, because it is what the customer's phone actually shows.

### Named Rules
**The One Signal Rule.** Amber means the agent. If the element is not the agent, its work, or the one way into the room, it is not amber.

**The Fault Only Rule.** Red marks a fault or a decision a human must approve. It never decorates, and there is no green: a resolved case reads as amber check on Surface 3, not a third hue.

**The Lit Map Rule.** The map is the brightest object on screen. Panels, headers and cards stay graphite so cell colour changes read as news.

## Typography

**Display Font:** Alexandria (with system-ui, -apple-system, Segoe UI), self-hosted variable 300 to 800, Arabic and Latin subsets.
**Body Font:** Alexandria.
**Label/Mono Font:** DM Mono 400 (with ui-monospace, Cascadia Mono), isolated left-to-right.

**Character:** One geometric Arabic family carries everything; the voice changes by weight, not by face. Mono appears only where a machine would name the thing.

The root size scales with the viewport (`clamp(13px, 1.06vw, 22px)`, fixed at 15px under 820px) so the same rem layout fills a projector and a laptop.

### Hierarchy
- **Display** (700, clamp 2.8 to 5rem, 1.3): the story's opening statement only, balanced wrap, with the brand word in amber.
- **Headline** (700, clamp 1.9 to 2.9rem, 1.35): one per story step. The key phrase is set in amber when it is the agent, red when it is the fault.
- **Numeral** (700, clamp 4.5 to 7rem, 1, tabular): the live speed meter; the step 3 count uses the same weight at clamp 3.4 to 5rem in amber.
- **Readout** (300, 1.9rem, tabular): clock time in the room header; the phone clocks use the same 300 weight at 3.2rem and 4em.
- **Title** (600, 1 to 1.12rem, 1.4): panel heads, case titles, sheet heads, list item names.
- **Body** (400, 1.1rem, 1.85, max 34rem): story paragraphs in Ink 2, emphasis lifts to Ink at 600.
- **Body Dense** (400, .88 to .95rem, 1.6 to 1.75): room steps, approval text, how-it-works rows.
- **Label** (500, .8 to .86rem): field labels, meta lines, legends, table heads, in Ink 3.
- **Code** (DM Mono 400, .74 to .9rem): xDR, PCRF, NWDAF, RYD-181, AMBR-8M, incident refs, cell counts.

### Named Rules
**The Weight Split Rule.** Statements are 700, titles 600, time 300. A fourth weight is not needed.

**The Machine Names Rule.** DM Mono only for identifiers a system would print, always `direction: ltr` and bidi-isolated. Never for Arabic prose, never as decoration.

## Layout

The story is a two-column grid, 40fr text and 60fr stage (RTL, so text sits on the reading-start side). The stage is sticky under a 4.4rem header and fills the remaining viewport height; each step is at least one viewport tall and vertically centred, so one beat owns the screen at a time. Step content stacks with a 1.2rem gap; text column padding is 3.2rem on the outer edge, 1.6rem toward the stage.

The war room is a fixed-height grid (header, main, bottom bar). Main is three panels (map flexible, agent feed 30rem, phone 19rem) separated by 1px gaps that show the hairline colour, so panels touch without borders. The phone column drops below 1180px; below 820px everything stacks, the stage becomes a 44vh sticky strip above the text, and the room scrolls.

The how-it-works page is a centred column up to 82rem: an architecture row of four columns joined by narrow link columns (2.4rem), then a tabbed board of data samples.

Rhythm: cards pad about 1rem by 1.1rem; stacks gap .8rem; table rows .55 to .85rem vertical. Headers pad 1.6rem inline.

## Elevation & Depth

Flat by default. Depth comes from three tonal steps (graphite, surface, surface 2/3) and hairline borders at 8% and 15% white. The stage and map add a soft radial falloff from Graphite 2 at centre to Graphite at the edge, which reads as the lit area of a screen rather than a glow. The sticky header uses 90% graphite with a 12px backdrop blur.

### Shadow Vocabulary
- **Device** (`box-shadow: 0 0 0 1px line-2, 0 24px 60px rgba(0,0,0,.55)`; the story handset uses `0 30px 80px rgba(0,0,0,.6)`): phones only, because they are physical objects in the scene.
- **Tooltip** (`box-shadow: 0 8px 24px rgba(0,0,0,.4)`): the map hover tip, which floats over the cells.

### Named Rules
**The Objects Only Rule.** Shadows belong to things that physically sit above the network (a phone, a hover tip). Cards, panels and buttons are flat.

## Shapes

Softly rounded rectangles on a fixed scale: 6px for tags, stamps and phase chips; 8px for small controls and tips; 10px for keys, small buttons, icon tiles and sheet controls; 12px for primary buttons and the approval box; 16px for every card, ledger, table frame and panel group. Phones use 2.2 to 2.4rem outer and 1.8 to 2rem screen radii, and the notification's actions are full pills. Icons are inline SVG line icons at 1em, 1.7 stroke, round caps.

On the map, the shape language is the hexagon: flat-shaded cells separated by a hairline of graphite, a ring and pin for the subscriber, a rounded name tag, and rounded data-source nodes in mono.

## Components

### Buttons
Confident and quiet: solid amber for the one forward action, outlined for the rest.
- **Shape:** gently rounded (12px), 3rem tall; small 2.5rem at 10px; large 3.6rem.
- **Primary:** amber ground, amber-ink text, weight 600; hover lifts to Amber Hover; press scales to .97.
- **Ghost:** transparent with a strong hairline; hover fills Surface 2.
- **Decide:** inside an approval box the buttons invert to Ink on Graphite (hover to white), because the decision is the human's, not the agent's.
- **Focus:** a 2px amber outline at 3px offset everywhere.

### Presenter Keys
- **Style:** surface ground, strong hairline, 10px, with a key cap (`kbd`) showing the shortcut.
- **States:** hover lifts to Surface 2; disabled at 35% opacity; the "go" key is amber.

### Chips and Tags
- **Tag:** 6px, weight 600, .8rem. Auto is amber on amber wash, ask is red on red wash, neutral is Ink 2 on Surface 3.
- **Phase chip:** fixed-width chip that leads each agent step: رصد red wash, قرار inverted ink, تنفيذ amber wash, تحقق solid amber, العميل Surface 3 with an inset hairline.
- **Live chip:** an amber dot that fades between 100% and 30% opacity, used only while the network is being watched live.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** Surface on Graphite; completed cases recede to Graphite 2.
- **Shadow Strategy:** none (see Elevation).
- **Border:** hairline; a live case takes an amber border at 55%, a waiting case a red border at 60%, the agent card an amber border at 45%.
- **Internal Padding:** about 1rem by 1.1rem.
- **Ledger / Cases list:** rows inside one card divided by hairlines; the row the agent relied on gets an amber wash and amber value.

### Data Tables
- **Style:** framed at 12px on Graphite 2, sticky Surface head in Label type, hairline rows, tabular numerals, codes in mono LTR.
- **Proof row:** the one row a decision rests on is washed amber with amber text; a "لقى" line under the table states the finding.

### Navigation
- **Header:** sticky, 4.4rem, translucent graphite with blur, brand at the start. Nav links are Ink 2 at 500, hover to Ink.
- **Story progress:** numbered step buttons (number in mono); the current step sits on Surface 2 with an amber number; a 2px amber bar at the header's bottom edge tracks scroll.
- **Tabs:** 10px, transparent; hover Surface 2; selected Surface 3 with Ink.

### The Network Map (signature)
An SVG hex grid of Riyadh's towers with district labels. Cells fill Cell when healthy, Pressure under load, Red when degraded, Void with a red stroke when down; fills cross-fade over .6 to .9s with a per-cell stagger. The subscriber is a ring and pin with a name tag: red with a ping when he is hurting, amber once the agent has him. In step 2 four mono data-source nodes wire to him in amber, the deciding source outlined amber. The handset slides into the stage at the message step.

### The Customer's Phone
A black-bezelled device on a dark lock-screen gradient (#1a1d22 to #0b0c0e) with a 300-weight clock. The agent's message arrives as a light notification card (1.3em radius) whose app tile is a graphite square with the amber dot or signal icon. Notifications drop in from above; quick replies are pills that invert to black on hover.

### Motion
One ease, `cubic-bezier(.23, 1, .32, 1)`. Story steps rise 14px and fade over .6s, support items staggered by 70 to 190ms. Agent steps rise 6px over .45s. The stage transforms over 1.1s. Controls respond in .1 to .15s. Reduced motion removes every animation and transition and shows final states.

## Do's and Don'ts

### Do:
- **Do** reserve Signal Amber for the agent, its evidence and its result, plus the single primary action, focus and selection (The One Signal Rule).
- **Do** set text on amber in Amber Ink (#1d1404).
- **Do** carry state on the map through cell fill (Cell, Pressure, Red, Void) and let panels stay graphite (The Lit Map Rule).
- **Do** separate surfaces with hairlines (8% / 15% white) and tonal steps instead of shadows.
- **Do** set statements at 700 and time readouts at 300 in Alexandria, with tabular numerals for every changing number.
- **Do** put machine identifiers in DM Mono, LTR and isolated, and nothing else.
- **Do** keep 16px corners on cards and 12px on primary buttons.
- **Do** honour reduced motion by showing the final state.

### Don't:
- **Don't** add a third hue (no green for resolved, no blue); resolved is an amber check on Surface 3.
- **Don't** use red for anything that is not a fault or the approval gate.
- **Don't** glow: no coloured box-shadows, no neon strokes, no gradient-filled tiles.
- **Don't** put shadows on cards, panels or buttons; only phones and the map tooltip lift.
- **Don't** set Arabic prose or labels in DM Mono.
- **Don't** bring back paper, frosted glass or a photo wallpaper; this world replaced them.
- **Don't** use white text on amber.
