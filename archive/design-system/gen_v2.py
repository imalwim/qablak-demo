"""Design system v2: the square-Kufic identity. Rewrites tokens, patches the component docs, adds the new components."""
import json, re, os, subprocess
ROOT = '/home/claude/qablak-ds'
CAP = f'{ROOT}/captured'

# ---------------- tokens ----------------
C = lambda name, value, usage: {"name": name, "value": value, "usage": usage}
colors = [
 C("night", "#101c3d", "The brand's ground: the hub and stage, app headers, the tenant's own bubbles, the hero KPI, the radar wall, the fiber panel, toasts. Text on it is `on-night` (15.3:1) or `light` (10.4:1)."),
 C("night-2", "#1a2858", "Raised surfaces on night: hub station cards, the live strip, radar buildings."),
 C("night-3", "#2a3b6e", "Lines and idle marks on night: the hub cable, unlit plugs, idle step bars."),
 C("on-night", "#f3f5f8", "Text and the wordmark's tiles on `night`."),
 C("on-night-2", "#b8c2da", "Secondary text on `night` (9.4:1): leads, sub-lines, tier breakdown."),
 C("on-night-3", "#9aa6c2", "Tertiary text on `night` (6.9:1): captions, footnotes."),
 C("light", "#ffc233", "Fiber light, the one accent: the lit port in the logo, the line of light, primary buttons on night, the router, active milestones, the plan tier figure, case numbers on dark. Text on it is `night` (10.4:1)."),
 C("light-2", "#f2ae0b", "Hover and pressed for `light` surfaces; the active tracker ring."),
 C("light-soft", "#fff4d6", "Pale light ground: the selected table row, the pending pill. Text on it is `light-ink` (5.9:1) or `ink`."),
 C("light-ink", "#7a5900", "Light-family text on `paper` and `light-soft` (6.5:1 on paper): pending states, the plan button's sub-line, Claude's mark."),
 C("ink", "#101c3d", "Primary text on light grounds (16.7:1 on paper); the same hue as `night`."),
 C("ink-2", "#1a2858", "Hover for ink buttons."),
 C("body", "#3b4660", "Running text on `paper` and `bg` (9.4:1 on paper)."),
 C("muted", "#5e6a82", "Secondary text: labels, timestamps, captions (5.4:1 on paper, 5.0:1 on bg)."),
 C("line", "#dce2eb", "Card borders and table rules. A decorative edge, never the only mark of a control."),
 C("line-2", "#e9edf3", "Hairline between table rows."),
 C("paper", "#ffffff", "Cards, inputs, tables, phone screens, the plan's rooms."),
 C("panel", "#e8ecf2", "The phone-app backdrop on laptops."),
 C("bg", "#f3f5f8", "Gypsum: the page ground of the console, the stage view and the home plan sheet."),
 C("blue", "#2457d6", "Fiber in use: an in-use port, Ejar's commit buttons (white text 6.2:1), links and the keyboard focus ring."),
 C("blue-soft", "#e7eefc", "Ground of the processing pill; text on it is `blue`."),
 C("blue-night", "#6e9bff", "An in-use port on night surfaces (6.2:1 on night)."),
 C("green", "#16b26e", "Live and strong: done step bars, the sync dot, strong Wi-Fi in the heatmap. An indicator colour; for text or white-on-fill use `green-ink`."),
 C("green-ink", "#0f7b52", "Done and approved: done milestones and steps, green buttons (white text 5.3:1), success text on `green-soft` (4.8:1)."),
 C("green-soft", "#e3f6ec", "Ground of success pills, the 'internet live' card, the coverage tile when coverage is 90% or more."),
 C("ghost", "#8b6cf6", "A ghost port, held by an account whose lease has ended: the held window in the hero, the held legend swatch. An indicator only (3.8:1 on paper)."),
 C("ghost-ink", "#5b3fd0", "Ghost text and fills with white text: the radar's ghost tile (white 6.9:1), release verdicts."),
 C("ghost-soft", "#efeafe", "Pale ghost ground."),
 C("ghost-night", "#a48bff", "A ghost port on night surfaces: radar dots (6.2:1 on night), held ports on the fiber panel."),
 C("red", "#e5484d", "Blocked or weak: blocked step bars, weak Wi-Fi in the heatmap, the strike through the old 30 days. An indicator only."),
 C("red-ink", "#b42318", "Blocked text and fills: 'with a person' pills, blocked steps, the landlord's request count (white 6.6:1)."),
 C("red-soft", "#fdecea", "Ground of attention pills and low-coverage tiles."),
 C("slate", "#24424c", "The simulated Ejar surfaces: Ejar's mark tile, the lease document header, the landlord app header. White text 10.7:1."),
 C("slate-2", "#2f5562", "Raised slate areas."),
 C("ejar-ground", "#f2f4f6", "Page ground of the simulated Ejar portal and the landlord app."),
 C("ejar-ink", "#1b2a33", "Text on Ejar surfaces."),
 C("ejar-line", "#e0e5e9", "Card borders on Ejar surfaces."),
 C("ejar-divider", "#edf0f2", "Row dividers inside Ejar cards."),
 C("device", "#0b1430", "The phone frame and its camera island on a laptop."),
 C("chat-ground", "#eef1f6", "Tenant chat background."),
 C("note-ground", "#fffbee", "The SMS notice and the fiber service box."),
 C("note-line", "#f3db9b", "Border of the SMS notice, the install plan and light-family cards."),
 C("success-line", "#bfe2ca", "Border of green-soft surfaces."),
 C("facade", "#36606e", "The landlord app's building drawing."),
 C("window-dark", "#3d6573", "Unlit windows on the landlord's facade."),
 C("on-slate-muted", "#cfe0e6", "Secondary text on `slate` (7.9:1)."),
 C("building", "#22336a", "The hero building and the street cabinet."),
 C("window-lit", "#f7d78a", "A lived-in flat's window in the hero: warm light, quieter than `light`."),
 C("heat-fair", "#ffb020", "Fair Wi-Fi in the heatmap (between -71 and -64 dBm)."),
 C("heat-good", "#b7d84b", "Good Wi-Fi in the heatmap (between -64 and -56 dBm)."),
]
rkufi = '"Reem Kufi", "Readex Pro", system-ui, Tahoma, sans-serif'
readex = '"Readex Pro", system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif'
tokens = {
 "name": "Qablak", "version": 2,
 "meta": {"source": "github", "repo": "imalwim/qablak-dem", "ref": "main@5bbaf56", "package": "web",
          "paths": {"tokens": ["web/src/style.css"], "components": ["web/src/style.css", "web/src/app.js", "web/src/planner.js"], "assets": ["web/src/app.js", "brand/kufic.py", "brand/mark.py"], "docs": ["README.md"]},
          "synced": "2026-12-01"},
 "color": {"themes": [{"id": "light", "name": "Light"}], "tokens": colors},
 "type": {
  "fonts": [],
  "families": {"display": rkufi, "sans": readex, "num": readex},
  "groups": [
   {"name": "Display", "family": "display", "styles": [
     {"name": "hero", "fontSize": "78px", "lineHeight": 1.15, "fontWeight": 700, "sample": "الإنترنت يوصل قبلك.", "usage": "The one big title of the hub (40px on phones). Reem Kufi carries Arabic and Latin, so one style serves both languages."},
     {"name": "page-title", "fontSize": "40px", "lineHeight": 1.2, "fontWeight": 700, "sample": "رادار المنافذ الأشباح", "usage": "Page titles in the console (30 to 40px)."},
     {"name": "section-title", "fontSize": "26px", "lineHeight": 1.2, "fontWeight": 700, "sample": "أربع شاشات، طلب واحد", "usage": "Section headings on the hub; the live strip headline at 21px."},
     {"name": "card-title", "fontSize": "24px", "lineHeight": 1.2, "fontWeight": 700, "sample": "تطبيق المستأجر", "usage": "App names on hub stations; 20px on phones."},
     {"name": "phone-headline", "fontSize": "20px", "lineHeight": 1.25, "fontWeight": 700, "sample": "الفني بيجيك الخميس، 3 ديسمبر", "usage": "The status line a tenant reads first, and sheet titles."}
   ]},
   {"name": "Figures", "family": "num", "styles": [
     {"name": "kpi-hero", "fontSize": "50px", "lineHeight": 1, "fontWeight": 600, "sample": "4.8 ثانية", "usage": "The figure the pitch rests on: time to release the port, in `light` on `night`."},
     {"name": "tier", "fontSize": "46px", "lineHeight": 1, "fontWeight": 600, "sample": "300", "usage": "The recommended speed in the speed advice card."},
     {"name": "kpi", "fontSize": "40px", "lineHeight": 1, "fontWeight": 600, "sample": "10,925", "usage": "KPI and radar tile values."},
     {"name": "coverage", "fontSize": "26px", "lineHeight": 1.2, "fontWeight": 600, "sample": "95٪", "usage": "The coverage figure on the home plan; other plan stats at 22px."},
     {"name": "case-id", "fontSize": "16px", "lineHeight": 1.3, "fontWeight": 600, "sample": "QB-1042", "usage": "Case, lease and account numbers; always LTR."}
   ]},
   {"name": "Text", "family": "sans", "styles": [
     {"name": "lead", "fontSize": "18px", "lineHeight": 1.75, "fontWeight": 400, "sample": "نربط تفعيل الألياف بعقد إيجار.", "usage": "The intro under a hero title."},
     {"name": "body", "fontSize": "16px", "lineHeight": 1.6, "fontWeight": 400, "sample": "نتأكد من منفذ الألياف في شقتك ونحجز الفني على يوم الاستلام.", "usage": "Running text and inputs (16px keeps phones from zooming)."},
     {"name": "bubble", "fontSize": "15px", "lineHeight": 1.6, "fontWeight": 400, "sample": "منفذك صار جاهز.", "usage": "Chat bubbles and card copy."},
     {"name": "button", "fontSize": "15px", "lineHeight": 1.2, "fontWeight": 600, "sample": "وين أفضل مكان؟", "usage": "Buttons and tabs; 17px on large buttons."},
     {"name": "label", "fontSize": "14px", "lineHeight": 1.4, "fontWeight": 500, "sample": "وقت تحرير المنفذ", "usage": "KPI labels, table cells, chips."},
     {"name": "caption", "fontSize": "13px", "lineHeight": 1.45, "fontWeight": 500, "sample": "على الجوال", "usage": "Meta lines, field labels, pills, legends. The smallest size for anything people must read."},
     {"name": "micro", "fontSize": "11.5px", "lineHeight": 1.35, "fontWeight": 500, "sample": "تغطية بالسرعة الكاملة", "usage": "Strand milestone names and plan stat labels only."}
   ]}
  ]
 },
 "spacing": {"tokens": [
  {"name": "space-4", "value": "4px", "usage": "Radar dot gaps; tight icon gaps."},
  {"name": "space-6", "value": "6px", "usage": "Chips, pills, bubbles, legend items."},
  {"name": "space-8", "value": "8px", "usage": "Icon-to-label in buttons; plan stat tiles."},
  {"name": "space-10", "value": "10px", "usage": "Header tools and action rows."},
  {"name": "space-12", "value": "12px", "usage": "Form fields; the plan sheet's stack."},
  {"name": "space-14", "value": "14px", "usage": "KPI grid; detail stacks; sheet padding."},
  {"name": "space-16", "value": "16px", "usage": "Minimum side gutter on phones."},
  {"name": "space-18", "value": "18px", "usage": "Hub stations; KPI tile padding."},
  {"name": "space-22", "value": "22px", "usage": "Card padding."},
  {"name": "space-28", "value": "28px", "usage": "Console and portal top padding."},
  {"name": "content-max", "value": "1200px", "usage": "Widest content box on the hub; side gutters max(4vw, 16px)."},
  {"name": "phone-width", "value": "390px", "usage": "A phone app's frame on a laptop."}
 ]},
 "radius": {"tokens": [
  {"name": "r-sm", "value": "8px", "usage": "Inner tiles and small marks."},
  {"name": "r", "value": "12px", "usage": "Buttons, inputs, segmented switches, plan stat tiles."},
  {"name": "r-lg", "value": "18px", "usage": "Cards, KPI tiles, the plan stage."},
  {"name": "r-xl", "value": "26px", "usage": "Hub station cards and the live strip."},
  {"name": "radius-tile", "value": "20%", "usage": "Every square mark echoes a fiber port: logo tiles, plugs, step icons, milestone dots and legend swatches use squares rounded to about a fifth of their size, not circles."},
  {"name": "radius-pill", "value": "999px", "usage": "Pills, chips, the composer, the sync chip."},
  {"name": "radius-device", "value": "54px", "usage": "The phone frame; its screen is 44px."}
 ]},
 "shadow": {"tokens": [
  {"name": "shadow-1", "value": "0 1px 2px rgba(16, 28, 61, 0.06), 0 10px 26px -14px rgba(16, 28, 61, 0.22)", "usage": "The plan stage and lifted cards."},
  {"name": "shadow-2", "value": "0 28px 60px -30px rgba(16, 28, 61, 0.55)", "usage": "The phone frame on a laptop."},
  {"name": "glow", "value": "0 0 18px 4px rgba(255, 194, 51, 0.55)", "usage": "Light that is on: an open station's plug, the lit port, the reserved port. Only on `night`."}
 ]},
 "size": {"tokens": [
  {"name": "control-h", "value": "44px", "usage": "Minimum height of every control: the touch target."},
  {"name": "control-h-sm", "value": "36px", "usage": "Small buttons in bars."},
  {"name": "control-h-lg", "value": "54px", "usage": "The hero's buttons."},
  {"name": "plug", "value": "58px", "usage": "A hub station's connector tile (52px on phones)."},
  {"name": "router", "value": "26px", "usage": "The router on the home plan; the mesh point is 22px."}
 ]}
}
os.makedirs(f'{ROOT}/project', exist_ok=True)
json.dump(tokens, open(f'{ROOT}/project/tokens.json', 'w'), ensure_ascii=False, indent=1)
print(len(colors), 'colours')

# ---------------- bundle.css ----------------
b = open(f'{ROOT}/gen_bundle.py').read()
b = b.replace("@import url('https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700&family=Barlow+Condensed:wght@600;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Noto+Kufi+Arabic:wght@600;700&display=swap');",
              "@import url('https://fonts.googleapis.com/css2?family=Readex+Pro:wght@300..700&family=Reem+Kufi:wght@400..700&display=swap');")
b = b.replace("/* Text and heading faces switch with the language; both come from the font tokens. */\n:root { --q-text: var(--font-sans); --q-head: var(--font-display); color-scheme: light; }\n:lang(ar) { --q-text: var(--font-arabic); --q-head: var(--font-arabic-display); }",
              "/* Reem Kufi and Readex Pro carry Arabic and Latin, so the faces don't switch with the language. */\n:root { --q-text: var(--font-sans); --q-head: var(--font-display); color-scheme: light; }")
open(f'{ROOT}/gen_bundle_v2.py', 'w').write(b)
print(subprocess.run(['python3', f'{ROOT}/gen_bundle_v2.py'], capture_output=True, text=True, cwd=ROOT).stdout.strip())
