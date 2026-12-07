---
name: Qablak (قبلك)
description: A lock screen at stage scale. The wallpaper is the network the agent watches (Riyadh's tower grid, faint over a glowing night), every surface is notification material over it, and amber marks the agent acting before anyone asked.
colors:
  night: "#0b0d14"
  ink: "#15161b"
  ink-2: "#3c3f49"
  ink-3: "#5d616c"
  frost: "rgba(252, 252, 253, .86)"
  frost-strong: "rgba(255, 255, 255, .95)"
  frost-dark: "rgba(20, 22, 30, .58)"
  line: "rgba(21, 22, 27, .1)"
  on-wall: "#ffffff"
  on-wall-2: "rgba(255, 255, 255, .78)"
  amber: "#ffb23f"
  amber-deep: "#9a5a00"
  amber-wash: "#fff1d9"
  red: "#e0352b"
  red-wash: "#fde6e3"
  green: "#1f9d5c"
  green-wash: "#dcf4e6"
typography:
  clock:
    fontFamily: "Alexandria, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "min(16vh, 11rem)"
    fontWeight: 300
    lineHeight: 1
    letterSpacing: "-0.02em"
  display:
    fontFamily: "Alexandria, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "2.6rem"
    fontWeight: 700
    lineHeight: 1.35
  headline:
    fontFamily: "Alexandria, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "1.2rem"
    fontWeight: 700
    lineHeight: 1.35
  title:
    fontFamily: "Alexandria, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "1.05rem"
    fontWeight: 700
    lineHeight: 1.35
  body:
    fontFamily: "Alexandria, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "1.02rem"
    fontWeight: 400
    lineHeight: 1.65
  step:
    fontFamily: "Alexandria, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: ".95rem"
    fontWeight: 400
    lineHeight: 1.7
  section:
    fontFamily: "Alexandria, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "1.6rem"
    fontWeight: 700
  lede:
    fontFamily: "Alexandria, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "1.35rem"
    fontWeight: 400
  table:
    fontFamily: "Alexandria, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: ".98rem"
    fontWeight: 400
  table-head:
    fontFamily: "Alexandria, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: ".88rem"
    fontWeight: 600
  label:
    fontFamily: "Alexandria, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: ".82rem"
    fontWeight: 700
    lineHeight: 1.4
  ref:
    fontFamily: "'DM Mono', ui-monospace, monospace"
    fontSize: ".74rem"
    fontWeight: 400
  code:
    fontFamily: "'DM Mono', ui-monospace, monospace"
    fontSize: ".88rem"
    fontWeight: 400
rounded:
  pill: "999px"
  note: "1.6rem"
  case: "1.15rem"
  inset: ".8rem"
  app-icon: ".78rem"
  app-icon-sm: ".62rem"
  device: "2.5rem"
  device-screen: "2.05rem"
spacing:
  hair: ".35rem"
  tight: ".6rem"
  gap: ".9rem"
  pad: "1.2rem"
components:
  note:
    backgroundColor: "{colors.frost}"
    textColor: "{colors.ink}"
    rounded: "{rounded.note}"
    padding: ".95rem 1.1rem 1.05rem"
  app-icon-operator:
    backgroundColor: "{colors.night}"
    textColor: "{colors.amber}"
    rounded: "{rounded.app-icon}"
    size: "2.6rem"
  app-icon-agent:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.ink}"
    rounded: "{rounded.app-icon}"
    size: "2.6rem"
  panel:
    backgroundColor: "{colors.frost}"
    textColor: "{colors.ink}"
    rounded: "{rounded.note}"
  panel-phone:
    backgroundColor: "{colors.frost-dark}"
    textColor: "{colors.on-wall}"
    rounded: "{rounded.note}"
  case:
    backgroundColor: "{colors.frost-strong}"
    textColor: "{colors.ink}"
    rounded: "{rounded.case}"
    padding: ".85rem .95rem .7rem"
  case-done:
    backgroundColor: "rgba(255, 255, 255, .78)"
    textColor: "{colors.ink}"
    rounded: "{rounded.case}"
  ph-chip-detect:
    backgroundColor: "{colors.red-wash}"
    textColor: "{colors.red}"
    rounded: "{rounded.pill}"
    typography: "{typography.label}"
  ph-chip-decide:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
    typography: "{typography.label}"
  ph-chip-execute:
    backgroundColor: "{colors.amber-wash}"
    textColor: "{colors.amber-deep}"
    rounded: "{rounded.pill}"
    typography: "{typography.label}"
  ph-chip-verify:
    backgroundColor: "{colors.green-wash}"
    textColor: "{colors.green}"
    rounded: "{rounded.pill}"
    typography: "{typography.label}"
  ph-chip-analyze:
    backgroundColor: "rgba(21, 22, 27, .07)"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.pill}"
    typography: "{typography.label}"
  reached-mark:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: ".25rem .75rem"
  approve:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
    rounded: ".95rem"
    padding: ".8rem .9rem"
  btn:
    backgroundColor: "#ffffff"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "2.5rem"
    padding: "0 1.1rem"
  btn-hover:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.ink}"
  pill:
    backgroundColor: "{colors.frost-dark}"
    textColor: "{colors.on-wall}"
    rounded: "{rounded.pill}"
    height: "3.1rem"
    padding: "0 1.5rem"
  pill-go:
    backgroundColor: "#ffffff"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "3.1rem"
  pill-go-hover:
    backgroundColor: "{colors.amber}"
  done-line:
    backgroundColor: "{colors.green-wash}"
    textColor: "#12603a"
    rounded: "{rounded.inset}"
    padding: ".6rem .8rem"
  device:
    backgroundColor: "#050608"
    rounded: "{rounded.device}"
    padding: ".5rem"
  agent-card:
    backgroundColor: "rgba(11, 13, 20, .82)"
    textColor: "{colors.on-wall}"
    rounded: "{rounded.note}"
    padding: "1rem 1.1rem 1.1rem"
  gate-auto:
    backgroundColor: "{colors.frost}"
    textColor: "{colors.ink}"
    rounded: "1.2rem"
    padding: ".85rem 1rem .9rem"
  gate-ask:
    backgroundColor: "rgba(21, 22, 27, .88)"
    textColor: "#ffffff"
    rounded: "1.2rem"
    padding: ".85rem 1rem .9rem"
  how-law:
    backgroundColor: "{colors.frost-dark}"
    textColor: "{colors.on-wall}"
    rounded: "1rem"
    padding: ".7rem 1.2rem"
  tab:
    backgroundColor: "rgba(21, 22, 27, .06)"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.pill}"
    height: "2.4rem"
    padding: "0 .95rem"
  tab-selected:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
  data-table:
    backgroundColor: "rgba(255, 255, 255, .72)"
    textColor: "{colors.ink}"
    typography: "{typography.table}"
    rounded: ".9rem"
  data-table-code:
    textColor: "{colors.ink-2}"
    typography: "{typography.code}"
  data-row-hit:
    backgroundColor: "{colors.red-wash}"
    textColor: "{colors.ink}"
  data-row-hit-code:
    backgroundColor: "{colors.red-wash}"
    textColor: "{colors.red}"
  sheet:
    backgroundColor: "#fafafc"
    textColor: "{colors.ink}"
    rounded: "{rounded.note}"
  data-btn:
    backgroundColor: "rgba(21, 22, 27, .07)"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.pill}"
    height: "1.9rem"
    padding: "0 .75rem"
  data-btn-on:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
---

# Design System: Qablak (قبلك)

## Overview

**Creative North Star: "The Lock Screen at Stage Scale"**

The whole demo is a phone lock screen blown up for a projector hall. The ground is the network the agent watches, drawn in code: a vertical night gradient (#131a2c to #0b0d14 at 55% to #07080c) lit by one amber glow high on the right and one blue glow low on the left, and over it the same Riyadh tower hex grid as the war-room map in faint white lines, with the cells of النرجس and المركز المالي (Khaled's home and work) traced in amber. It needs no image and no attribution. Everything that carries information is notification material laid over that wall: pale frosted cards with a heavy backdrop blur, generous 1.6rem corners, ink text, an app-icon squircle at the leading edge. The clock is thin Alexandria at lock-screen size. Navigation is the lock screen's own: page dots and a bottom pill. The proof the product makes (a message reaches the customer before he complains) is staged as a notification dropping in.

The war room (`#room`) keeps the same world rather than switching to a dashboard: the network wall stays sharp and only drops to 80% behind three frosted panels (hex map, agent feed, Khaled's phone), so the map panel reads as a lit close-up of the grid behind it, and the results line sits directly on the wall in white. Arabic RTL throughout; Latin appears only in incident refs, machine identifiers in data tables, system names, times inside the phone's status bar, and key caps.

The how-it-works page (`#how`) is the same wall with the architecture laid out as four notification columns (operator data, the agent, authority limits, actions) joined by thin connectors, then a tabbed sample of the records the agent reads. The data the agent read is also one key away in the war room, as an opaque sheet over the map. In both places a table proves a decision the same way: the one row it rests on is washed red and a «لقى» line under the table says what was found.

Colour is semantic and sparse. Amber means the agent acted before anyone asked; red is the problem; green is resolved; ink is a decision or a person. Everything else is frost, ink greys, or the network wall.

**Key Characteristics:**
- The network as wallpaper: a quiet hex grid of Riyadh's towers over a glowing night gradient, the only background; never a flat dark fill or a stock image behind content.
- One material: frosted notification glass (light on the story and the feed, dark for chrome on the wall).
- Thin 300-weight clock numerals against 700-weight Alexandria statements.
- Four-state semantic colour: amber / red / green / ink.
- Lock-screen physics: drops, wakes and settles on one exponential ease-out.
- Evidence as records: real-shaped data tables where the deciding row is washed red and named underneath.

## Colors

A blue-black night (with one amber and one blue glow in the ground) under pale frost, and one warm signal colour; red and green appear only as states.

### Primary
- **Sodium Amber** (amber): the agent acting on its own. The beat headline's emphasised word, the operator icon glyph, the "reached Khaled before he called" mark, the results lead, primary hover state, focus ring, text selection. It is a signal, not decoration.
- **Burnt Amber** (amber-deep) on **Amber Wash** (amber-wash): the readable text pairing for amber on light surfaces (execute phase chip, "acts by itself" tag).

### Secondary
- **Fault Red** (red) on **Red Wash** (red-wash): the detected problem. Detect phase chip, the case's first-finding strip, the hot map label, Khaled's pin ring when his service is slow, the spark-line limit, and the deciding row of a data table (row washed, identifiers in red).
- **Resolved Green** (green) on **Green Wash** (green-wash): resolved. Verify chip, done-case icon, sent confirmation, the healthy pin ring. The done-line text uses a deeper green (#12603a) for contrast on the wash.

### Neutral
- **Riyadh Night** (night): the middle stop of the wall's night gradient, operator app-icon fill, theme colour; at 82% it is the agent card on `#how`.
- **Ink** (ink): all text on frost, the decision chip and approval block, the ring on an open case, the down-tower hex fill; at 88% the "needs approval" authority card; the selected tab and the active data button.
- **Ink 2 / Ink 3** (ink-2, ink-3): secondary text and meta lines on frost.
- **Frost** (frost), **Frost Strong** (frost-strong): notification and panel glass; case cards.
- **Dark Frost** (frost-dark): chrome sitting directly on the wallpaper (pills, timeline chips, source captions, the phone panel).
- **On Wall** (on-wall, on-wall-2): white and 78% white text set directly on the network wall.
- **Hairline** (line): row dividers inside cards and tables.

### Named Rules
**The Four Meanings Rule.** Amber = acted before asked, red = the problem, green = resolved, ink = needs a person or a decision. A new state maps onto one of these; no fifth hue.

**The Wash Pairing Rule.** State colours on light glass always appear as deep text on their own wash (red on red-wash, amber-deep on amber-wash, green on green-wash). Raw amber is a fill, never a text colour on frost.

**The Deciding Row Rule.** In a data table, red marks only the row (or rows) the agent's decision rests on: the row takes the red wash at 600 weight, its identifiers turn red, and a «لقى» line under the table (analyze chip plus a 600-weight sentence) says what that row means. No other row, column or cell is coloured. The wash and the line are the proof device; one without the other is not used.

## Typography

**Display Font:** Alexandria (variable 300–800, self-hosted, Arabic and Latin subsets; fallback system-ui, Segoe UI)
**Body Font:** Alexandria
**Label/Mono Font:** DM Mono 400, for machine identifiers only (incident refs like INC-48217, cell codes, QoS profiles, system names)

**Character:** One geometric Arabic family carries everything, swinging from hairline-thin clock numerals to heavy statements; the mono is a small evidence stamp.

The root size scales with the stage: `html { font-size: clamp(13px, 1.06vw, 22px) }`, dropping to a fixed 15px below 820px. All sizes are rem so the whole composition scales as one piece on any projector.

### Hierarchy
- **Clock** (300, min(16vh, 11rem), lh 1, -0.02em): the lock-screen time; compacts to min(11vh, 6.4rem) once beats carry more content. War-room time 2.6rem 300; phone clock 4.2em 300.
- **Display** (700, 2.6rem, lh 1.35, balanced): the beat statement in white on the wall, with a soft text shadow; the key word in amber. 1.7rem on mobile.
- **Display, page variant** (700, 2.4rem, lh 1.4, balanced): the `#how` statement on the wall, same treatment as the beat statement; 1.6rem on mobile.
- **Section** (700, 1.6rem): a section heading set on the wall (the samples heading), with a soft text shadow.
- **Lede** (400, 1.35rem): the 78% white line under a page statement.
- **Headline** (700, 1.2rem): panel titles; the data sheet title.
- **Title** (700, 1.05rem, lh 1.35): case titles; bold first line of a notification.
- **Body** (400, 1.02rem, lh 1.65): notification text (1.22rem in the hero note). Agent steps at .95rem lh 1.7.
- **Label** (600–700, .78–.9rem): meta lines, phase chips, tags, buttons.
- **Table** (400, .98rem; .92rem inside the sheet, .86rem under 820px): data table cells; headers 600 .88rem in ink-2 on a pale grey sticky band.
- **Ref** (DM Mono 400, .74rem; .76rem in the sheet head): incident references.
- **Code** (DM Mono 400, .88rem; .82rem in the sheet): identifier columns in data tables and system names in the source list, left-to-right inside the RTL table.
- **Numerals**: tabular figures (`.num`) for every clock and result; Arabic-Indic digits in copy.

### Named Rules
**The Thin Clock Rule.** Time is always 300 weight at lock-screen scale; statements are always 700. The contrast between them is the world's typographic signature.

**The Mono Is Evidence Rule.** DM Mono appears only on machine identifiers (incident refs, cell codes, QoS profiles, system names). Never for headings, labels or numbers; measured values stay in Alexandria with tabular figures.

## Layout

- **Story (`/`):** a centred lock-screen column: status bar, clock block, the beat stack (max 52rem), home area with nav pills, page dots and key hint. Rows `auto auto 1fr auto` over 100dvh.
- **War room (`#room`):** a full-viewport grid, `top / main / bottom`, padding .9rem 1.2rem, gap .9rem. Main is three columns `minmax(0,1fr) 30rem 20rem`: map, agent feed, phone. Bottom pairs the results line with presenter controls.
- **How it works (`#how`):** a scrolling page on the wallpaper, padding .9rem 1.2rem 2.4rem, sections 1.6rem apart: room-style top bar, centred statement and lede, the architecture row, the privacy strip (max 60rem), and the samples panel (max 76rem). The architecture is four columns `1.05fr / 1fr / .95fr / 1fr` with 2rem connector tracks between; each column is a small on-wall heading over its card.
- **Data sheet:** fills the map panel (`position: absolute; inset: 0`) with a sticky head; the table area scrolls inside it.
- **Phone (`#phone`):** fixed full-screen phone lock screen for a judge's device, larger base size (17px).
- **Breakpoints:** at 1180px the phone column drops (`1fr 26rem`) and the architecture wraps to two columns with one connector. At 820px everything stacks into one column, the room scrolls, the map gets 60vh, the root fixes at 15px, clock and display shrink; the architecture stacks with connectors turned to point down, and the data sheet moves to `<body>` as a full-screen sheet (a panel with backdrop-filter would trap a fixed child).
- **Rhythm:** stack gaps of .6–.9rem; card padding around .9–1.1rem; rows divided by hairlines, not gaps.

## Elevation & Depth

Depth comes from glass over the network wall: backdrop blur plus saturation lifts every surface off the wall, with soft ambient shadows underneath. No hard or offset shadows anywhere.

### Shadow Vocabulary
- **Notification** (`0 .5rem 1.6rem rgba(0,0,0,.22)`): story notes.
- **Panel** (`0 .6rem 2rem rgba(0,0,0,.25)`): war-room panels.
- **Case rest** (`0 .2rem .8rem rgba(0,0,0,.06)`): closed cases in the feed.
- **Open case ring** (`0 0 0 2px var(--ink), 0 .4rem 1.2rem rgba(0,0,0,.12)`): the case currently being worked or awaiting approval.
- **Device** (`0 0 0 1.5px rgba(255,255,255,.16), 0 1.2rem 2.4rem rgba(0,0,0,.45)`): the phone body.
- **Agent card** (`0 .5rem 1.6rem rgba(0,0,0,.3), inset 0 0 0 1.5px rgba(255,178,63,.55)`): the dark agent card on `#how`; the amber inset ring marks the agent itself.
- **Table well** (`inset 0 0 0 1px` hairline): the scroll container around a data table.
- **Text on wall** (`0 2px 18px rgba(0,0,0,.45)` on display; `0 1px 8–10px rgba(0,0,0,.4–.5)` on chips and results).

### Named Rules
**The Glass Over Network Rule.** Surfaces get depth from `backdrop-filter: blur(16–28px) saturate(1.5–1.6)` over the network wall; the glass softens the grid and glows behind it, the wall itself is never blurred. If a surface does not sit on the wall, it does not need glass.

**The Opaque Evidence Rule.** The data sheet is opaque near-white (#fafafc), not glass: records must read cleanly, and it sits inside a panel rather than on the wall. Tables elsewhere sit in a 72% white well inside glass.

**The Stacked Notification Rule.** A resolved case collapses into a grouped stack: two fading cards peek out underneath (55% then 32% white), exactly as iOS groups notifications.

## Shapes

Round, soft, phone-native. Big containers at 1.6rem (notes, panels), cases at 1.15rem, inset strips at .8rem, app-icon squircles at .78rem (.62rem small), every interactive control and chip a full pill (999px). Authority cards on `#how` are 1.2rem, the privacy strip 1rem, and the table well .9rem. The device frame is 2.5rem with a 2.05rem screen. Connector nodes and the sheet's close button are full circles. Hex map cells are the only angular geometry, and they live inside a rounded panel.

## Components

### Notification card
Frosted glass, 1.6rem radius, app-icon squircle spanning two rows at the leading edge, meta line (app name, time), bold title plus body. Optional action pills (ink on hover) and a green "sent" line. Variants: **slot** (a dashed, translucent dark placeholder for a message that never arrived), **group** (stacked rows with hairlines), **hero** (larger text, drops in).

### App-icon squircle
2.6rem (2.1rem in rows and cases) rounded square with a stroked SVG glyph. Operator: night fill, amber glyph. Agent / acting case: amber fill, ink glyph. Awaiting approval: ink fill, amber glyph. Done: green fill, white check. Messages app green, calendar white with red glyph.

### Case card (agent feed)
Strong frost, 1.15rem radius, sticky header with icon, title, time range, place and DM Mono ref, then a red-wash first-finding strip.
- **live / wait:** 2px ink ring plus lift; header stays pinned while steps scroll. The icon colour separates them (amber = acting, ink = waiting on a person).
- **done:** lighter frost, collapsed to the green done-line, grouped-stack tails underneath, click to reopen.
- New steps rise in (.5s).

### Phase chips
Fixed-width pill in a 3.6rem column beside each step: detect (red on red-wash), analyze (ink-2 on 7% ink), decide (white on ink), execute (amber-deep on amber-wash), customer (white with 1.5px ink inset ring), verify (green on green-wash). Tags inside step text use the same pairing: auto (amber), ask (ink).

### Reached mark
Amber pill with a check, "reached Khaled before he called", appended to the case title the moment the phone receives the message. The single loudest amber on the room.

### Approval block
Ink block, .95rem radius, white text with the approver in amber; buttons are white pills turning amber on hover, plus a ghost pill (1.5px currentColor inset). Field variant: 7% ink fill, ink buttons.

### Results line
Sits on the wall in white with a soft text shadow: figures in 1.7rem 600 tabular, the leading figures in amber, a small 78% white assumptions note below.

### Pills and presenter controls
Dark-frost pills (3.1rem, 2.7rem in the room); the primary is white and turns amber on hover; press scales to .97. Room controls carry key caps. **Presenter keys:** story: Left / Enter / Space / PageDown next, Right / PageUp back, Up unlocks into the room. Room: 1/2/3 (also ١/٢/٣) trigger cases, Space pauses time, R resets (and closes the data sheet), A approves, F marks service restored, D (also ي) toggles the data sheet for the open case, Esc closes it.

### Device (phone)
Near-black body, 2.5rem radius, 9:19.2 aspect, inner screen showing the same network wallpaper (the hex-grid SVG as a `--wp` data URL, scaled 150% and set low, over an amber glow and the night gradient, under a .45 / .1 / .45 scrim), status bar, thin clock and a notification list. It sleeps under a 62% black veil; on a message it wakes (veil fades in .35s) and the notification drops in. Falls back asleep after 16s (30s on the real phone).

### Hex map
Legend swatches (.8rem, .2rem radius) use the ramp anchors: cool grey, amber, red, ink. Hex cells coloured by subscriber experience on a cool grey ramp (healthy), an amber ramp (stress), a red ramp (bad), solid ink (down), separated by white strokes; focused cells take an ink stroke. District labels in 700 ink with a white halo; the affected district turns red. **Khaled pin:** ink dot in a green ring with an ink name tag; when his service degrades, ring and tag turn red.

### Architecture (how-it-works page)
Four columns joined left to right by `.link` connectors: a 1.5px 35% white line with a night-filled circular node carrying a chevron.
- **Source list** and **action list:** grouped notification cards (`.note.group`), one row per system: a 2.1rem squircle (pale grey for data, amber for actions), a 600 name over a small ink-3 description, and in the source list the system name in DM Mono. Source rows are buttons that open the matching sample tab (5% ink on hover).
- **Agent card:** night at 82% with 24px blur, 1.6rem radius, amber 1.5px inset ring; the brand mark at 800 weight, a short 78% white description, then the loop: the five phase chips in a 3.6rem column beside each phase line. On the dark card the analyze chip becomes 14% white and decide becomes white with ink text; detect, execute and verify keep their washes.
- **Authority cards:** two stacked cards, 1.2rem radius. Auto is frost with the amber-wash "acts by itself" tag; ask is ink at 88% with a white "needs approval" tag. Each lists the limits and ends with a small example line at 75% opacity.
- **Privacy strip:** dark-frost bar under the row, amber shield icon, white prose at .92rem lh 1.75, max 60rem.

### Tabs
Pills 2.4rem high, 6% ink at rest, 11% on hover, solid ink with white text when selected; each carries its source icon. Used for the sample switcher on `#how`.

### Data table
One record set per block: a source line (2.3rem pale squircle, 700 title, "source: system · frequency", and a neutral "aggregated, no identity" tag when the data is anonymised), the table in a 72% white well with a hairline inset and .9rem radius (scrolls horizontally on small screens), then the «لقى» finding line: the analyze phase chip with a 600 sentence.
- **Cells:** hairline row dividers, sticky header band (#f4f5f8). Numeric columns use tabular figures; identifier columns are DM Mono, ink-2, set left-to-right. Prose columns wrap from an 8rem minimum.
- **Deciding row:** red wash across the row, 600 weight, identifiers in red. See The Deciding Row Rule.

### Data sheet (war room)
Opens over the map panel from a case: near-white opaque sheet at the panel's 1.6rem radius, sliding in .45s from 1.2rem on the single curve. Sticky head: 1.2rem title, the case title and DM Mono ref in ink-3, a "how it works" link and a circular close button (7% ink, ink on hover). Body stacks the case's tables 1.6rem apart, at .92rem. Under 820px it becomes a full-screen, square-cornered sheet on `<body>`.
- **Data button:** small pill (1.9rem, 7% ink, .82rem 600, table icon) at the end of a case's place line; solid ink with white text (`aria-pressed`) while that case's sheet is open.

### Motion
One curve: `cubic-bezier(.16, 1, .3, 1)`.
- **Hero drop** (signature): .9s, from -2.4rem, scale .96, blur 6px to rest, after a 650ms pause.
- **Phone wake** (signature): sleep veil 1.1s down, .35s on wake; notification drops in .8s.
- **Sheet:** the data sheet slides in .45s from translateX(-1.2rem).
- **Settle:** beat children .6s from .8rem, staggered 60ms. Steps rise .5s. Unlock lifts the lock screen away (.52s ease-in).
- **Live dot:** 1.8s opacity pulse.
- **Reduced motion:** every animation and transition is removed; the hero note appears without its drop.

## Do's and Don'ts

### Do:
- **Do** put every new surface on the wallpaper as frosted notification glass (frost with 24–28px blur, 1.6rem radius) or dark frost for chrome.
- **Do** map every state onto amber / red / green / ink, with state text on its own wash.
- **Do** keep the clock 300 weight and statements 700 Alexandria; DM Mono only for refs.
- **Do** size in rem off the clamped root so the stage scales as one piece.
- **Do** animate arrivals as drops or wakes on the single ease-out curve, and remove them under reduced motion.
- **Do** keep the network ground quiet: hex lines at about 11% white, only Khaled's cells traced in amber, glows soft enough that glass and white text carry the contrast.
- **Do** show evidence as a real-shaped record table with the deciding row washed red and a «لقى» line beneath it.

### Don't:
- **Don't** build equal dark panels with KPI tiles; the war room is glass over the network wall.
- **Don't** add photographs, stock imagery or anything that needs attribution to the ground, and don't flatten it to a plain fill; the wall is the network, generated in code.
- **Don't** use hard or offset shadows; depth is blur and soft ambient shadow.
- **Don't** use amber as text on light glass; use amber-deep on amber-wash.
- **Don't** introduce a fifth state hue or a second display family.
- **Don't** colour table rows, columns or values for emphasis; red belongs only to the row the decision rests on.
