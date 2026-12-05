---
name: Qablak
description: Fiber follows the lease. A wayfinding sign system where every page is a station on one green line.
colors:
  ground: "#EEF0EC"
  sign: "#FFFFFF"
  ink: "#16181A"
  ink-2: "#33373B"
  muted: "#5B6065"
  rule: "#D4D7D1"
  rule-2: "#E6E8E3"
  field-stroke: "#B9BDB7"
  line: "#00843D"
  line-ink: "#00692F"
  line-soft: "#E2F0E6"
  stop: "#C8102E"
  stop-soft: "#FBE8EB"
  band: "#16181A"
  on-band: "#FFFFFF"
  on-band-2: "#C9CCCF"
typography:
  display:
    fontFamily: "'Noto Kufi Arabic', 'Noto Sans Arabic', system-ui, sans-serif"
    fontSize: "clamp(38px, 4.9vw, 70px)"
    fontWeight: 800
    lineHeight: 1.3
    letterSpacing: "0"
  headline:
    fontFamily: "'Noto Kufi Arabic', 'Noto Sans Arabic', system-ui, sans-serif"
    fontSize: "clamp(28px, 3.2vw, 44px)"
    fontWeight: 800
    lineHeight: 1.4
  title:
    fontFamily: "'Noto Kufi Arabic', 'Noto Sans Arabic', system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 800
    lineHeight: 1.5
  body:
    fontFamily: "'Noto Sans Arabic', 'Noto Sans', system-ui, -apple-system, 'Segoe UI', Tahoma, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.75
  label:
    fontFamily: "'Noto Sans Arabic', 'Noto Sans', system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.5
  numeral:
    fontFamily: "'Noto Sans', 'Noto Sans Arabic', system-ui, sans-serif"
    fontSize: "38px"
    fontWeight: 700
    lineHeight: 1
    fontFeature: "tnum"
rounded:
  sm: "4px"
  lg: "8px"
  pill: "999px"
  roundel: "50%"
spacing:
  gutter: "max(4vw, 18px)"
  section: "clamp(64px, 9vw, 120px)"
  wrap: "1240px"
  wide: "1440px"
  xs: "6px"
  sm: "12px"
  md: "18px"
  lg: "22px"
components:
  button-go:
    backgroundColor: "{colors.line}"
    textColor: "{colors.sign}"
    rounded: "{rounded.sm}"
    padding: "0 20px"
    height: "46px"
  button-go-hover:
    backgroundColor: "{colors.line-ink}"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sign}"
    rounded: "{rounded.sm}"
    padding: "0 20px"
    height: "46px"
  button-quiet:
    backgroundColor: "{colors.sign}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 20px"
    height: "46px"
  button-quiet-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sign}"
  button-lg:
    padding: "0 26px"
    height: "56px"
  field:
    backgroundColor: "{colors.sign}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "48px"
  card:
    backgroundColor: "{colors.sign}"
    rounded: "{rounded.lg}"
    padding: "22px"
  sign-panel:
    backgroundColor: "{colors.sign}"
    rounded: "{rounded.sm}"
    padding: "clamp(26px, 3vw, 42px)"
  band:
    backgroundColor: "{colors.band}"
    textColor: "{colors.on-band}"
    height: "68px"
  pill:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "2px 10px"
  pill-ok:
    backgroundColor: "{colors.line-soft}"
    textColor: "{colors.line-ink}"
  pill-stop:
    backgroundColor: "{colors.stop-soft}"
    textColor: "{colors.stop}"
  roundel:
    backgroundColor: "{colors.sign}"
    textColor: "{colors.ink}"
    rounded: "{rounded.roundel}"
    size: "30px"
  roundel-here:
    size: "38px"
  toast:
    backgroundColor: "{colors.band}"
    textColor: "{colors.on-band}"
    rounded: "{rounded.sm}"
    padding: "12px 16px"
---

# Design System: Qablak

## Overview

**Creative North Star: "The Green Line"**

Qablak is built as metro wayfinding. The whole product is one line with five numbered stations (Ejar, tenant, landlord, operator, radar), and every surface answers the same two questions a station sign answers: where am I, and where does the line go next. The visual material is signage: matte white sign panels standing on pale concrete, sign-black bands carrying white type, and one thick green track that is the only accent. Red appears only when the line is stopped.

The system is flat and literal. Depth comes from the panel sitting on the ground, not from glow or gradient. State is carried by a small, unmistakable vocabulary on the station roundel (done, you are here, waiting, stopped), and the same roundel and track recur at every scale: the header line, the hero band, the vertical route on the landing page, the operator's step tracker, the building port panel, and the tenant's progress strand. Arabic RTL is the reading order; the track draws from the reading start.

Real photographs (credited) carry the place; signs sit on top of them. Heavy Kufi display gives headings the weight of station names; Noto Sans Arabic carries everything that is read.

**Key Characteristics:**
- One accent, the line green, used for the track, the primary action, and "done"
- Sign black bands hold navigation and the highest-emphasis data (the services board, the hero KPI, the radar wall)
- Station roundels with numerals are the system's signature mark and its state indicator
- Flat panels with 4px corners; 8px for containers; no gradients, no glow
- Heavy Kufi headings, calm sans body at 1.75 line height, tabular Latin numerals

## Colors

A concrete-and-signage palette: two neutrals for ground and panel, a sign black, one transit green, and one stop red held in reserve.

### Primary
- **Line Green** (line): the track itself, the primary action fill, the "done" roundel, the focus outline, selection highlight, caret and accent-color on controls.
- **Deep Line Green** (line-ink): hover for the primary action and green text on light grounds (status text, success lines, "live" labels), where the brighter green would fall short on contrast.
- **Platform Tint** (line-soft): quiet success backgrounds (approved pills, sent states, the selected table row, the fiber offer box) and the field focus halo.

### Secondary
- **Stop Red** (stop): the stopped state only. A blocked step, a held port, the ghost-port count, a declined or needs-review pill, the strike-through on the old 30-day wait.
- **Stop Tint** (stop-soft): background for stop pills and low-coverage readouts.

### Neutral
- **Concrete Ground** (ground): the page floor behind every panel; also inset definition-list cells and read-only fields.
- **Sign White** (sign): every panel, card, sign and field surface.
- **Sign Black** (ink / band): headings and body ink, and the band surface for navigation, the hero line, the services board, the hero KPI, the port panel, the radar wall, toasts.
- **Graphite** (ink-2): body copy and secondary headings on light ground.
- **Slate** (muted): captions, field labels in tables, timestamps, inactive station names.
- **Band Silver** (on-band-2): secondary text on the black band.
- **Rule Grey** (rule) and **Hairline** (rule-2): card borders and in-list dividers respectively.
- **Field Stroke** (field-stroke): the 1.5px stroke of inputs and unreached roundels.

### Named Rules
**The One Line Rule.** Green is the line and only the line: the track, the primary action, completion. Never use it for decoration, illustration fills, or a second brand colour.

**The Stop Means Stop Rule.** Red marks a stopped or blocked state and nothing else. It is never a highlight, never a call to action, never decorative.

## Typography

**Display Font:** Noto Kufi Arabic (with Noto Sans Arabic, system-ui)
**Body Font:** Noto Sans Arabic (with Noto Sans, system-ui)
**Numeral Font:** Noto Sans, tabular figures

**Character:** Heavy Kufi headings read like station names on a platform sign; the body sans stays quiet and generous so long Arabic lines breathe. Numbers are always Latin Noto Sans with tabular figures so counts, case IDs and station numbers align.

### Hierarchy
- **Display** (800, clamp(38px, 4.9vw, 70px), 1.3): the landing hero headline on its sign panel only.
- **Headline** (800, clamp(28px, 3.2vw, 44px), 1.4): landing section headings; station page titles use a smaller clamp (28 to 38px).
- **Title** (800 for h2 / 700 for h3, 17 to 22px, ~1.5): card headers, the station sign heading, route and list items.
- **Body** (400, 16px, 1.75): running text; lead paragraphs step to 17 to 20px. Measure held at 52 to 80ch.
- **Label** (600 to 700, 13 to 14px): field labels, pills, station names on the band, table headers. No uppercase, no letter-spacing.
- **Numeral** (700 to 800, Noto Sans tabular): KPI values (36 to 48px), roundel numbers, case IDs, the Nafath code (72px).

### Named Rules
**The Station Name Rule.** Kufi is for headings and the brand word only (weights 700 to 900). Body, labels and controls stay in Noto Sans Arabic; simulated third-party screens (Ejar, landlord app) set their headings in the body sans to read as someone else's interface.

**The Tabular Numeral Rule.** Every number that is counted, compared or read as an ID is set in Noto Sans with tabular figures.

## Layout

A single strict grid that the line runs through. Content sits in a 1240px wrap (1440px for the band, station sign and operator console) with a fluid gutter of max(4vw, 18px). Landing sections share one rhythm: clamp(64px, 9vw, 120px) above each, heading as the sign, lead paragraph, then one focal element (the photo, the services board, the vertical route, the yes/no pair).

The header band is a three-column grid (brand, line, tools) at 68px; the line fills the middle with stations distributed evenly. Below it, every station page carries the station sign: roundel number, what to do here, and the one action onward.

Responsive: at 1180px the band keeps only the "you are here" station's name; at 820px the band collapses to brand plus a menu button and the line turns vertical inside the drawer; at 760px the hero sign drops below the photo full-width and the hero line runs vertical; phone apps fill the whole screen below 560px. Gaps step 6 / 12 / 18 / 22px.

## Elevation & Depth

Flat by default. Panels separate from the concrete ground by colour and a 1px rule, not by shadow. The only shadows are soft, downward offsets that make something read as a physical sign or a transient layer: the sign panel standing on a photograph, a toast, a landlord banner, and the device frame on desktop. No glows, no coloured shadows, no gradients.

### Shadow Vocabulary
- **Sign on photo** (`box-shadow: 0 18px 40px -22px rgba(0,0,0,.55)`): the white sign panel over the hero and radar photographs; removed on mobile where the sign stacks below the photo.
- **Transient layer** (`box-shadow: 0 10px 24px -8px rgba(0,0,0,.35)`): toasts; the landlord arrival banner uses the close variant `0 12px 24px -10px rgba(0,0,0,.45)`.
- **Focus halo** (`box-shadow: 0 0 0 3px #E2F0E6`): fields on focus, paired with an ink border.

### Named Rules
**The Matte Sign Rule.** A surface earns a shadow only if it physically stands in front of a photograph or floats over the interface for a moment. Cards on the ground stay flat.

## Shapes

Signage geometry: rectangles with barely softened corners (4px) for buttons, signs, pills, tags and fields; 8px for containers (cards, KPIs, the lease document, request cards). Circles are reserved for meaning: station roundels, step and port indicators, avatar and icon discs. Chips and the chat composer are the only full pills. The track is a thick flat bar (6 to 7px) that connects roundels; on vertical layouts it runs as a 4 to 7px rail behind them.

## Components

### Buttons
Square-shouldered sign buttons, bold labels, one primary per station.
- **Shape:** 4px corners, 2px border, 46px tall (56px large, 38px small).
- **Go (primary):** line green fill, white label; hover deepens to line-ink.
- **Ink:** sign black fill, white label; hover to pure black.
- **Quiet:** white fill with a 2px ink border; hover inverts to black fill, white label.
- **Disabled:** hairline grey fill with grey text. **Busy:** label hidden, a spinning ring in its place.
- **Focus:** 3px line-green outline, 3px offset, on every interactive element.

### Chips and Pills
- **Status pill:** 4px corners, 13px bold, 1px border. Neutral on ground; green tint for done/approved/online; red tint for blocked/declined/needs-review; solid black for pending.
- **Choice chip:** full pill, 1.5px ink border, white fill; hover inverts. Segmented choices (`pills`) select to solid ink.

### Cards / Containers
- **Corner Style:** 8px.
- **Background:** sign white on the concrete ground; band black for the highest-emphasis container in a group (hero KPI, port panel, radar wall, tier summary).
- **Shadow Strategy:** none (see Elevation).
- **Border:** 1px rule; 2px ink for items that demand action (an incoming request, the SMS preview).
- **Internal Padding:** 22px for cards, 16 to 18px for KPIs and request cards.

### Inputs / Fields
- **Style:** 48px tall, 1.5px field-stroke border, 4px corners, white fill, label above in 14px semibold graphite.
- **Focus:** border goes to ink with a 3px platform-tint halo.
- **Read-only:** ground fill with a dashed border.

### Navigation
The band: sticky, sign black, 68px. Brand (roundel-on-track mark plus Kufi word at 900) at the reading start, the line in the middle, tools at the end. Station names are 14px semibold band silver; hover underlines in white; the current station goes white and bold. On mobile the band becomes brand plus a bordered menu button showing the current roundel; the line opens vertically below.

### Station Roundel (signature)
A white disc ringed in line green (5px ring at 30px) holding the station numeral. Done: filled green, white numeral. You are here: enlarged (38px, 7px ring). Next: an extra white halo ring outside the band-black gap. Stopped: filled red. Roundels sit on a 6px green track. The same roundel is reused, scaled, for the station sign (52px), the landing route (46px), the operator's step tracker (28px), the tenant strand (23px), and per-flat port rings.

### Station Sign
A white strip under the band on every station: the green roundel number (52px, inset white ring), a Kufi title "Station n · name", one sentence of what to do here, and the onward action at the end.

### Services Board
A black table styled as a departures board: rows for electricity and water, then the new fiber row lit in line green, each ending in a green check disc.

## Do's and Don'ts

### Do:
- **Do** keep exactly one primary (go) action per station and make it line green.
- **Do** show "you are here" and the next station on every page using the roundel states (done, here, next, stopped).
- **Do** reuse the roundel-on-track for any sequence: steps, progress, ports. Never invent a second progress style.
- **Do** put white sign panels over real, credited photographs; keep the panel at the reading start.
- **Do** set numbers in Noto Sans tabular figures, including on Arabic surfaces.
- **Do** use the sign black band for navigation and for the single most important data block on a screen.

### Don't:
- **Don't** use green for anything except the line, the primary action and completion.
- **Don't** use red except for a stopped, blocked or held state.
- **Don't** add gradients, glows, coloured shadows, or shadows on cards resting on the ground.
- **Don't** round sign elements beyond 4px (8px for containers); circles are only for roundels and indicators.
- **Don't** set body text, labels or buttons in Kufi, or use uppercase and letter-spaced labels.
- **Don't** use drawn illustrations where a real photograph of the place belongs.
