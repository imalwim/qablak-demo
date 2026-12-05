---
name: Qablak
description: Fiber follows the lease. A white sheet, ink, and one biro blue; the building drawn as a precise cross-section is the stage.
colors:
  sheet-white: "#ffffff"
  gypsum-surface: "#f4f4f4"
  ink: "#111111"
  biro-blue: "#1a4be0"
  biro-blue-deep: "#1438b0"
  biro-blue-wash: "#e8eefc"
  stop-red: "#d02b20"
  stop-red-wash: "#fcebea"
  graphite: "#444444"
  pencil-grey: "#6b6b6b"
  hairline: "#e4e4e4"
  hairline-soft: "#ededed"
  code-black: "#0f0f0f"
typography:
  display:
    fontFamily: "Alexandria, 'Funnel Display', system-ui, sans-serif"
    fontSize: "clamp(130px, 22vw, 330px)"
    fontWeight: 800
    lineHeight: 1.3
    letterSpacing: "0"
  headline:
    fontFamily: "'Funnel Display', Alexandria, system-ui, sans-serif"
    fontSize: "clamp(34px, 3.4vw, 52px)"
    fontWeight: 600
    lineHeight: 1.28
  title:
    fontFamily: "'Funnel Display', Alexandria, system-ui, sans-serif"
    fontSize: "clamp(28px, 2.9vw, 44px)"
    fontWeight: 500
    lineHeight: 1.3
  numeral:
    fontFamily: "'Funnel Display', Alexandria, system-ui, sans-serif"
    fontSize: "40px"
    fontWeight: 500
    lineHeight: 1
    fontFeature: "tnum"
  body:
    fontFamily: "'Funnel Sans', Alexandria, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.7
  lead:
    fontFamily: "'Funnel Sans', Alexandria, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: 1.7
  label:
    fontFamily: "'Funnel Sans', Alexandria, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.4
  code:
    fontFamily: "'DM Mono', ui-monospace, Menlo, monospace"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.75
rounded:
  sm: "10px"
  md: "12px"
  piece: "16px"
  lg: "18px"
  xl: "26px"
  pill: "999px"
spacing:
  xs: "6px"
  sm: "12px"
  md: "18px"
  lg: "24px"
  xl: "32px"
  section: "96px"
  nav: "64px"
  wrap: "1280px"
  gutter: "max(4vw, 20px)"
components:
  button-solid:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sheet-white}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "50px"
  button-solid-hover:
    backgroundColor: "{colors.biro-blue}"
    textColor: "{colors.sheet-white}"
  button-light:
    backgroundColor: "{colors.sheet-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "50px"
  button-light-hover:
    backgroundColor: "{colors.biro-blue}"
    textColor: "{colors.sheet-white}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "50px"
  button-small:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sheet-white}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "38px"
  pill-status:
    backgroundColor: "{colors.gypsum-surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "3px 10px"
  pill-status-ok:
    backgroundColor: "{colors.biro-blue-wash}"
    textColor: "{colors.biro-blue-deep}"
  pill-status-stop:
    backgroundColor: "{colors.stop-red-wash}"
    textColor: "{colors.stop-red}"
  field-input:
    backgroundColor: "{colors.sheet-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "46px"
  product-piece:
    backgroundColor: "{colors.sheet-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.piece}"
    padding: "16px 18px"
  mega-tile:
    backgroundColor: "{colors.gypsum-surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "18px"
  mega-tile-active:
    backgroundColor: "{colors.biro-blue-wash}"
  nav-bar:
    backgroundColor: "{colors.sheet-white}"
    textColor: "{colors.ink}"
    height: "{spacing.nav}"
  chapter-marker-now:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sheet-white}"
    rounded: "{rounded.pill}"
    size: "30px"
  chapter-marker-done:
    backgroundColor: "{colors.biro-blue}"
    textColor: "{colors.sheet-white}"
    rounded: "{rounded.pill}"
    size: "30px"
  code-block:
    backgroundColor: "{colors.code-black}"
    textColor: "#e8e8e8"
    typography: "{typography.code}"
    rounded: "{rounded.xl}"
    padding: "28px 30px"
---

# Design System: Qablak

## Overview

**Creative North Star: "The Cross-Section on a White Sheet"**

Qablak is drawn, not decorated. The page is a white sheet; ink does the talking; one biro blue marks the only thing that moves through the system, the fiber line from the telecom room to the flat. The product's own centrepiece is a building drawn as a precise architectural cross-section (floors, riser, telecom room, ports), and the request plays out on it step by step until it zooms out to a city grid of thirty-six buildings. Everything else on the page is quiet enough to let that drawing carry the story.

Density is calm and confident: one idea per full-height section, generous gutters, a 12-column hero triptych (headline, product collage, single action). Sections alternate the white sheet and the pale gypsum surface, and one ink band frames the stage; the footer closes in ink. Surfaces are soft-cornered, flat at rest, and lift only where a product piece is pictured floating on its ground. The page ends on one word, the brand name set enormous in Alexandria with a blue full stop.

The system is Arabic first and right-to-left. Funnel Display and Funnel Sans set Latin; Alexandria carries every Arabic glyph through the fallback stack, so both scripts share one geometric, slightly warm voice.

**Key Characteristics:**
- White sheet, ink, one blue accent; red only for a held port or a refusal.
- The building cross-section and the city grid are the imagery; real product UI pieces float beside them.
- Solid pill buttons in ink that turn blue on hover.
- One dark band per page (the stage) plus a dark footer; everything else alternates white and gypsum.
- Ink hairlines close text columns; grey hairlines divide chrome.
- Motion is short, eased out (`cubic-bezier(.16, 1, .3, 1)`), and off under reduced motion.

## Colors

A monochrome sheet with one biro blue doing all the signalling, and one red held in reserve.

### Primary
- **Biro Blue** (biro-blue): the fiber line itself. The live fiber path in the scene, the reserved and released port, the lit chapter steps, the done ticks, the "ours" bar in the timeline, the city's own building outline, the focus ring, text selection, the motion hairline, the full stop after the close word. On buttons it appears only as the hover state.
- **Biro Blue Deep** (biro-blue-deep): text on the blue wash (status pills, the current chapter's actor chip).
- **Biro Blue Wash** (biro-blue-wash): quiet confirmation grounds: approved/online pills, the active mega-menu tile, the live floor fill in the scene.

### Secondary
- **Stop Red** (stop-red): a port held by an ended lease, a refusal, a blocked step, the old-debt figure, ghost-port counts on the city grid. Never decorative.
- **Stop Red Wash** (stop-red-wash): warning panels and declined/needs-review pills.

### Neutral
- **Sheet White** (sheet-white): the page, cards, rail, nav (at 94% with blur).
- **Gypsum Surface** (gypsum-surface): alternating section ground, the stage behind the scene, tiles, inset rows, disabled buttons.
- **Ink** (ink): headings, body ink, solid buttons, the dark band, the footer, the "now" chapter marker, column-closing hairlines.
- **Graphite** (graphite): secondary text, leads, field labels.
- **Pencil Grey** (pencil-grey): tertiary text, timestamps, inactive chapter titles (5.3:1 on white, the floor for readable grey).
- **Hairline** (hairline) and **Hairline Soft** (hairline-soft): nav border, rail divider, card strokes, city-block outlines.
- **Code Black** (code-black): the code block, a shade under ink so it reads as a separate object inside a gypsum section.

The scene's drawing greys (strokes and fills between `#b5b5b5` and `#fafafa`) are illustration values local to the cross-section and city grid, not UI colors.

### Named Rules
**The Ink-Then-Blue Rule.** Actions rest in ink and turn blue only on hover or focus. Blue at rest means "the line is live here", never "click me".

**The Red Means Held Rule.** Stop red marks exactly one thing: something blocked by an old account or a refused request. If it is not held, refused, or owed, it is not red.

**The One Biro Rule.** There is one accent hue. No second brand color, no gradients between colors; the only gradient is the hero's faint blue-white wash (`#eef2ff` fading to white) behind the triptych.

## Typography

**Display Font:** Alexandria (the close word and the wordmark)
**Headline Font:** Funnel Display (with Alexandria for Arabic, then system-ui)
**Body Font:** Funnel Sans (with Alexandria for Arabic, then system-ui)
**Mono Font:** DM Mono (code only)

**Character:** A geometric display face with soft terminals over a clean humanist sans; Alexandria matches both in Arabic, so a bilingual line never changes temperature. Weights stay in the middle (400 to 600); only the close word and the wordmark reach 700 to 800.

### Hierarchy
- **Display** (800, clamp(130px, 22vw, 330px), 1.3): the close word only, followed by a blue dot.
- **Headline** (600, clamp(34px, 3.4vw, 52px), 1.28 in Arabic, 1.04 in English): the hero h1.
- **Title** (500, clamp(28px, 2.9vw, 44px), 1.3; English h1/h2 tracked -0.03em at 1.08): section headings, balanced wrap.
- **Numeral** (500, 40 to 72px, line-height 1, tabular): day counts, port counts, the won-days figure. Funnel Display with `font-variant-numeric: tabular-nums`.
- **Body** (400, 16px, 1.7 Arabic / 1.55 English): running text; section copy at 17px.
- **Lead** (400, 19px, graphite, max 60ch): the sentence under a section heading.
- **Label** (600, 12.5 to 14px): pills, field labels, chapter actor chips, nav links (500, 14.5px). Never uppercase, never tracked out.
- **Code** (400, 14px/1.75 DM Mono, LTR): the release rule as real code.

### Named Rules
**The Alexandria Carries Arabic Rule.** Funnel has no Arabic. Every family stack lists Alexandria second so Arabic falls through to it; the wordmark, flow-diagram labels and close word name Alexandria first.

**The Plain Label Rule.** Labels are sentence-case 600 weight at small sizes. No uppercase tracking, no kicker line above headings.

## Layout

A centred wrap of 1280px with a fluid gutter of max(4vw, 20px). Home sections are each at least one viewport tall minus the 64px sticky nav, vertically centred, with 96px block padding: one idea per screen.

The hero is a 12-column triptych at 24px gap: headline column (4), product collage (5), action column (3, end-aligned). At 1100px it becomes 5 + 7 with the action row below; under 720px everything stacks, the collage becomes a static column of product pieces, and the button goes full width at 56px tall. Two-column sections split 7:5, 5:7 or 4:8 with clamp(28px, 5vw, 80px) gaps and collapse to one column at 900px.

Section rhythm: white hero, white problem, gypsum how, ink band (the stage), white ports, gypsum rule, white close, ink footer. The stage view itself is a fixed-height split: a 360 to 430px white rail of chapters against a gypsum stage that holds the scene, with a presenter-tools drawer sliding over the stage edge.

Spacing steps observed in reuse: 6, 12, 18, 24, 32px inside components; 96px between section edges; 10px gaps in grids of small blocks (city, lanes, mega tiles at 12px).

## Elevation & Depth

Flat by default, with tonal layering doing most of the work: white on gypsum, gypsum on white, white on ink. Shadows exist only where an object is pictured floating above its ground, and they are long, soft and negative-spread so they read as distance, not as a border.

### Shadow Vocabulary
- **Piece float** (`box-shadow: 0 24px 40px -28px rgba(0, 0, 0, .35)`): product pieces in the hero collage. Removed when the same piece sits inside the rail.
- **Tag float** (`box-shadow: 0 12px 24px -16px rgba(0, 0, 0, .3)`): annotation tags on the scene.
- **Drawer** (`box-shadow: 0 40px 80px -30px rgba(0, 0, 0, .45), 0 0 0 1px #e4e4e4`): presenter-tools drawer.
- **Mega drop** (`box-shadow: 0 30px 50px -30px rgba(0, 0, 0, .3)`): the mega menu panel.
- **Blue lift** (`box-shadow: 0 10px 22px -12px rgba(26, 75, 224, .7)`): a solid button's hover, paired with the blue fill.
- **Toast** (`box-shadow: 0 16px 30px -14px rgba(0, 0, 0, .45)`).

### Named Rules
**The Float-Means-Product Rule.** Only pictured product objects (pieces, tags, devices, drawers) cast shadows. Sections, tiles and inset rows never do; they separate by tone.

## Shapes

Soft and consistent. Interactive controls are full pills (999px): buttons, status pills, segmented toggles, chips, the tools button, toasts. Containers step up with size: 10px for inset rows, 12px for fields, warnings and small tiles, 16px for product pieces, 18px for tiles, tags and list cards, 26px for the big framed objects (hero collage, flow diagram, code block, app frame, tools drawer). Markers are circles: chapter numbers, port dots, sub-step ticks, icon buttons.

Borders are 1px hairlines for chrome and 1.5px strokes for interactive outlines (ghost buttons, fields, chips, tags). A 1px ink rule closes a text column (under the hero headline, above the close line, above each lane).

The brand mark is a 40px rounded square (10px corners) holding three stacked strands: two in the ground's inverse, the last one short and blue, ending in a blue dot at the flat. It inverts to white on ink.

## Components

### Buttons
Solid, quiet, and the same everywhere.
- **Shape:** full pill (999px), 50px tall, 20px inline padding; 600 weight at 15px; icon 18px trailing with a 10px gap.
- **Solid:** ink fill, white text. **Hover:** fills biro blue with the blue lift shadow and rises 1px; the trailing arrow nudges 3px forward. **Active:** sinks 1px and scales to .98.
- **Light (on dark):** white fill, ink text; hover fills blue with white text.
- **Ghost:** transparent with a 1.5px `#cfcfcf` outline; hover darkens the outline to ink. The second action only.
- **Sizes:** small 38px / 14px inline; xl 28px inline; wide is full width. **Disabled:** gypsum fill, `#9b9b9b` text, no motion. **Busy:** label hidden, white spinner.
- **Focus:** 2.5px biro blue outline at 3px offset (white on the dark band).

### Status pills
- **Style:** pill, 12.5px 600, gypsum ground and ink text by default.
- **State:** online/approved/scheduled take the blue wash with deep-blue text; declined/needs-review take the red wash; pending is solid ink.

### Segmented toggle
A pill track with a 1.5px `#d4d4d4` outline and 2px inner padding; the selected segment fills ink with white text. Used for language and view switching.

### Cards / Containers
- **Product piece:** white, 1px hairline, 16px corners, 16 to 18px padding, piece-float shadow in the collage; flat and gypsum when inside the rail.
- **Tiles and list cards:** gypsum (on white) or white (on gypsum), 18px corners, no border, no shadow.
- **Big frames:** 26px corners for the collage (gypsum with a 22px dot grid), the flow diagram, the code block, and the dark app frame on the band.

### Inputs / Fields
- **Style:** white, 1.5px `#d4d4d4` stroke, 12px corners, 46px tall, 15px text; label above in 13px 600 graphite.
- **Focus:** the shared 2.5px blue outline; caret and native controls in biro blue.

### Navigation
- **Style:** sticky 64px bar, white at 94% with a saturate-and-blur backdrop and a hairline bottom border. Mark and Alexandria wordmark at the start, links in the middle, actions at the end.
- **Links:** 14.5px 500 in `#333`, 40px pill hit area; hover and open states fill gypsum.
- **Mega menu:** a full-width white panel dropping 6px into place, four gypsum tiles per row (each a 40px white icon square, a 16px 600 title, a 14px graphite line); the current view's tile takes the blue wash. Two columns at 900px, one compact row-tile column at 560px, where the nav's button also hides.

### Chapter rail (signature)
The stage's story, one chapter open at a time. Each chapter is a 30px circular marker joined to the next by a 2px rail that turns blue once the chapter is done. Markers: hairline ring (upcoming), solid blue with a tick (done), solid ink with a white gap ring (now), solid red (stopped). The open chapter's title grows to 21px Funnel Display 600; closed ones sit at 15px Funnel Sans in pencil grey.

### Building cross-section (signature)
The scene: a 720:600 drawing of a building with floors, slabs, a riser, the telecom room and its ports. Floors are near-white with grey strokes; the target floor takes a 2.2px ink stroke and, when live, the blue wash with a blue stroke. Ports are circles: grey (active), ring (free), red (held), blue ring then solid blue (reserved, live). The fiber path animates as a moving blue dash and settles into a solid 5px blue line. Annotation tags are white with a 1.5px ink, red or blue outline and 12px corners; the live tag becomes a solid blue pill.

### City grid (signature)
Thirty-six buildings in a six-column grid, each a white 12px-corner block with a hairline inset ring and a seven-column field of port dots: grey, ring (free), red (ghost, eligible), blue (released or ours), ink (needs review). The user's building carries a 2px blue inset ring; ghost buildings a red one with a red count badge. The stage zooms out from the scene to this grid (scale .42 out, 1.12 in, .7 to .9s).

### The line carries colour (motion moment)
Once per page, on the dark band: a stage inset by one even gutter with 18px corners is covered by the previous section's ground, and a 1px biro-blue hairline wipes it away from the foot to the top, revealing the band. It is created by script only; with no script, on a phone, or under reduced motion it does not exist and nothing is hidden.

## Do's and Don'ts

### Do:
- **Do** keep actions in ink at rest and let biro blue (`#1a4be0`) arrive on hover, focus, and on whatever the fiber line has reached.
- **Do** separate sections and surfaces by tone (white `#ffffff`, gypsum `#f4f4f4`, ink `#111111`) and keep one ink band per page plus the ink footer.
- **Do** use pill corners for every control and step container corners up with size (12, 16, 18, 26px).
- **Do** set numbers in Funnel Display with tabular figures, weight 500.
- **Do** list Alexandria second in every family stack so Arabic always has a face.
- **Do** close a text column with a 1px ink rule rather than a box.
- **Do** ease motion with `cubic-bezier(.16, 1, .3, 1)` and remove the moment and the hero entrance under reduced motion.

### Don't:
- **Don't** use stop red (`#d02b20`) for anything that is not held, refused, blocked or owed.
- **Don't** add a second accent hue or a color-to-color gradient.
- **Don't** put shadows on sections, tiles or inset rows; shadows belong to pictured product objects.
- **Don't** set labels in uppercase with wide tracking or put a kicker above a heading.
- **Don't** use weights above 700 in Funnel; it ships 400 to 700 only.
- **Don't** treat the landlord app's teal header as a house color; it imitates a third-party look.
