# Qablak | قبلك

Qablak links home-fiber activation to the Ejar lease. When a lease is documented, the agent checks the flat's fiber port, releases it if an account whose lease has ended still holds it (its bills stay with its owner), asks the landlord for building access, books the technician, and plans where the router should go so Wi-Fi reaches every room. The internet is ready before the tenant moves in: the name means "before you".

This system is drawn from the competition demo (Telethon 2026, Track 2): a hub, the simulated Ejar portal, the tenant app, the landlord app, the operator console with the ghost-port radar, and a stage view with everything on one screen. Version 2 is the square-Kufic identity.

## Content fundamentals

- **Arabic first, Saudi and warm.** The agent speaks in the first person in Saudi dialect ("أبشر، تمام، الحين"), calls the tenant by first name, and gives one fact per message. English is a full second language, never a fallback.
- **Say what happened, then what follows.** "Port P6 released and reserved for you. The SAR 438 balance stays with its owner." Amounts, ids and dates are exact.
- **Honest numbers.** Speeds are illustrative and the copy says so; operators set prices, so no screen quotes one. The speed advice says when 1 Gbps would not make a difference. The home plan says it is approximate until the tenant uploads the real plan, because Ejar's unified lease records the unit type, floor, room types with counts and AC units, but no floor plan and no area.
- **Plain verbs, sentence case, Latin digits** in both languages. A button keeps its verb through the flow: "Send to the technician" leads to "Sent to the technician".

## Visual foundations

### Logo

«قبلك» in square Kufic on an 11 by 9 grid, every cell a fiber port; the dot of the ب is the one port that is lit. Square Kufic comes from the tile work of Islamic architecture, and the grid is the same picture as the radar's wall of ports and the building's fiber panel, so the logo and the product share one image. The compact mark is the ب alone with its dot. See Logos for the files and rules.

### Colour

Night and light: fiber carries light, and the brand is the moment a window lights up at night.

- `night` #101C3D is the ground of the hub, the stage, app headers, the hero KPI, the fiber panel and the radar wall. `ink` is the same hue for text on light grounds.
- `light` #FFC233 is the one accent: the lit port, the line of light, the primary button on night, the router, active milestones, the recommended speed. Text on it is always `night`.
- `bg` (gypsum) #F3F5F8 and `paper` carry the working screens: the console, the plan sheet, cards.
- State colours, each with an indicator tone and an `-ink` tone for text and white-on-fill: `blue` in use, `green` live and done, `ghost` violet for a port held by an account whose lease has ended (the radar's ghosts), `red` blocked or weak.
- Simulated third parties keep their own neutral palette (`slate`, `ejar-*`) and always carry a "simulated" tag, so nothing passes as the real Ejar.

### Type

Two families, both drawing Arabic and Latin, so the faces do not switch with the language:

- **Reem Kufi** (display): a geometric Fatimid Kufi that rhymes with the square-Kufic mark. Titles, app names, the hero, the wordmark set in type.
- **Readex Pro** (text and figures): a screen-first sans with matched Arabic and Latin, used for everything people read and every number.

The scale runs from the 78px hero to 11.5px micro labels; 13px is the smallest size for anything a person must read. See the type groups for each style's use.

### Layout

The hub is one night page: the hero scene, the title beside its lead, the live strip, then the four stations on a cable. Apps own their screens. On a laptop a phone app sits in a 390px device frame; on a real phone the frame disappears and the app fills the screen. Content tops out at 1200px with gutters of max(4vw, 16px). Right to left by default; every component mirrors.

### Shape

Squares rounded to about a fifth of their size, like ports: logo tiles, station plugs, step icons, milestone dots, legend swatches, radar dots. Circles are kept for things that are round in life: the router, the mesh point, avatars of people. Cards are 18px, station cards and the live strip 26px, buttons and inputs 12px, pills fully round.

### Motion

One orchestrated moment: on the hub, the wordmark lights up tile by tile in reading order, the ب's dot ignites, and a line of light runs to the requesting flat's window (about four seconds, once). Everything else moves only in answer to a person: the plan's search shows its candidate spots and glides the router to the winner, the coverage figure counts up, a sheet slides in, a stamp lands. Ghost ports flicker gently; that is the only ambient motion besides the cable pulse. Reduced motion shows every end state at once.

### States

Every screen has a filled empty state: the tenant app waits with the mark and "No request yet"; the hub's live strip says the first request will show up there. Busy buttons keep their size and show a spinner. While Claude writes, its reply streams in with a light caret.

### Imagery

No photos. The only illustration is the hero scene: the wordmark, a street, a fiber cabinet and a four-storey building whose windows follow each flat's port. The home plan is drawn, not pictured: white rooms, the heatmap, night walls.

## Iconography

A 24px stroke set at 1.9 with round caps, inline with `currentColor`. `spark` marks the model's work (Claude's replies, "Find the best spot") and nothing else; `wifi` marks the home plan. See Icons.

## The agent and Claude

The tenant chat answers with Claude when the viewer allows it, with tools over the case (the home plan, speed advice, free visit windows, moving the visit, a hand-off to a person), and falls back to the scripted agent otherwise, so the demo never stalls. Claude's replies carry a thin light ring and "✦ Claude", so the model's words are always labelled. The plan photo upload is read by Claude into rooms.

## Accessibility

All text pairs meet 4.5:1, and every meaningful mark 3:1. The three pairs flagged in version 1 are gone: the ghost tile is white on `ghost-ink` (6.9:1), green buttons are white on `green-ink` (5.3:1), and the in-use port is `blue-night` on night (6.2:1).

| Pair | Ratio |
| --- | --- |
| `on-night` on `night` | 15.3:1 |
| `light` on `night`, `night` on `light` | 10.4:1 |
| `on-night-2` on `night` | 9.4:1 |
| `on-night-3` on `night` | 6.9:1 |
| `muted` on `paper` / `bg` | 5.4:1 / 5.0:1 |
| `light-ink` on `paper` | 6.5:1 |
| white on `green-ink` | 5.3:1 |
| white on `ghost-ink` | 6.9:1 |
| white on `red-ink` | 6.6:1 |
| white on `blue` | 6.2:1 |

`ghost`, `green` and `red` are indicator tones: never set text in them on light grounds. Focus is a 3px `blue` ring. Controls are at least 44px tall. Heatmap colours always come with numbers and words (coverage, the weakest room), never colour alone.
