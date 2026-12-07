import json
C = lambda name, value, usage: {"name": name, "value": value, "usage": usage}
colors = [
 C("yellow", "#f3c32b", "Single-mode jacket yellow, the brand field: the hub and stage backgrounds, the hero KPI tile, the fiber strand between milestones, active-milestone glow, the 'new' tag. Text on it is `ink` (9.9:1)."),
 C("yellow-2", "#e7b416", "Deeper yellow for pressed or hovered yellow surfaces."),
 C("yellow-soft", "#fff5d1", "Pale yellow ground: the selected table row, the pending pill, the fiber service box. Text on it is `ink`, `body` or `caution-ink`."),
 C("ink", "#14202e", "Primary text on `paper`, `bg`, `panel` and `yellow`; the fiber cable, the tenant app header, the ink button, the live strip and toasts (white or `yellow` text on it)."),
 C("ink-2", "#213040", "Hover for `ink` buttons; raised dark surfaces."),
 C("ink-3", "#3a4b5d", "Idle bars on dark surfaces (the live strip's step bars)."),
 C("body", "#3a4653", "Running text on `paper`, `bg` and `note-ground` (9.6:1 on paper)."),
 C("muted", "#5e6975", "Secondary text: labels, timestamps, captions. On `paper` 5.6:1, `bg` 5.1:1, `panel` 4.8:1, `chat-ground` 4.7:1."),
 C("line", "#dce0d9", "Card borders and table rules on `paper`. Decorative edge only (1.3:1), never the only thing that marks a control."),
 C("line-2", "#e8ebe5", "Hairline between table rows."),
 C("paper", "#ffffff", "Cards, inputs, tables, phone screens."),
 C("panel", "#ecefea", "Fiber-box grey: the building panel, the operator sidebar, the phone-app backdrop on laptops."),
 C("bg", "#f4f5f2", "Page ground of the operator console and the stage view."),
 C("blue", "#1f56c3", "Fiber in use: an active port, the in-use legend, primary blue buttons (white text 6.6:1), links on blue-soft, and the keyboard focus ring."),
 C("blue-soft", "#e6edfa", "Ground of the processing pill; text on it is `blue` (5.6:1)."),
 C("orange", "#ee7c1a", "Held by an old account: the held port, a ghost port on the radar, active tracker steps. Text on an orange fill is `ink` (5.9:1). The code's ghost KPI tile puts white on it (2.8:1, fails): see Accessibility."),
 C("orange-ink", "#a4500a", "Orange text on `orange-soft` and `paper` (4.8:1 on orange-soft): blocked steps, 'with a person' pills, release verdicts."),
 C("orange-soft", "#fdeada", "Ground of attention pills and blocked step icons."),
 C("green", "#2c9a50", "Released, done, approved: done steps, the reserved port, released ports, green buttons. The code puts white text on green buttons (3.6:1, below 4.5): see Accessibility."),
 C("green-ink", "#1c7138", "Green text on `green-soft`, `bubble-tenant` and `paper` (5.2:1 on green-soft)."),
 C("green-soft", "#e0f2e5", "Ground of success pills, the 'internet live' home card, the revenue-back tile."),
 C("slate", "#24424c", "The simulated Ejar surfaces: Ejar's mark tile, the lease document header, the landlord app header. White text on it 10.7:1."),
 C("slate-2", "#2f5562", "Second slate for raised slate areas."),
 C("ejar-ground", "#f2f4f6", "Page ground of the simulated Ejar portal."),
 C("ejar-ink", "#1b2a33", "Text on Ejar surfaces (13.4:1 on ejar-ground)."),
 C("ejar-line", "#e0e5e9", "Card borders on Ejar surfaces."),
 C("ejar-divider", "#edf0f2", "Row dividers inside Ejar cards."),
 C("caution-ink", "#7a5a00", "Text on `yellow-soft` (5.9:1): the pending pill, 'needs review' verdicts."),
 C("on-dark-muted", "#b8c3ce", "Secondary text on `ink` (9.2:1): the live strip's sub-lines."),
 C("online-text", "#9ddbaa", "The 'online' line under the tenant app title, on `ink` (10.3:1)."),
 C("device", "#0e1620", "The phone frame and its camera island, shown only when a phone app sits on a laptop."),
 C("chat-ground", "#eeebe5", "Tenant chat background and chips row."),
 C("chat-line", "#e2ded6", "Border under the tenant home card and above the composer."),
 C("bubble-tenant", "#d9f2df", "The tenant's own chat bubbles; text on it is `ink`."),
 C("strand-idle", "#e5e1d8", "Unlit fiber between milestones that have not started."),
 C("strand-dot", "#cfcac0", "Border of a milestone that has not started."),
 C("port-idle", "#9aa5b1", "Ring of an in-use port and the dashed core of a free one. 2.5:1 on paper, under the 3:1 a meaningful mark needs: see Accessibility."),
 C("wall-ground", "#e3e7e1", "Ground behind the radar's wall of building panels."),
 C("wall-active", "#7f9ad2", "An in-use port dot on the radar wall: quieter than `blue` so ghosts stand out."),
 C("wall-suspended", "#b6bdc5", "A held port before the scan has judged it."),
 C("note-ground", "#fffbea", "The SMS notice card ground; text on it is `body` (9.3:1)."),
 C("note-line", "#f0d98e", "Border of the SMS notice and the stage view's landlord card."),
 C("success-line", "#bfe2ca", "Border of green-soft surfaces (hand-off box, revenue tile)."),
 C("facade", "#36606e", "The landlord app's building facade."),
 C("window-dark", "#3d6573", "Unlit windows on the facade; a requesting flat's window is `yellow`."),
 C("on-slate-muted", "#cfe0e6", "Secondary text on `slate` (7.9:1)."),
 C("blue-hover", "#1a4aa9", "Hover for blue buttons."),
 C("green-hover", "#26884a", "Hover for green buttons."),
]
tokens = {
 "name": "Qablak", "version": 1,
 "meta": {"source": "github", "repo": "imalwim/qablak-dem", "ref": "main@b1eb3d0", "package": "web",
          "paths": {"tokens": ["web/src/style.css"], "components": ["web/src/style.css", "web/src/app.js"], "assets": ["web/src/app.js"], "docs": ["README.md", "docs/demo-script.md"]},
          "synced": "2026-12-01"},
 "color": {"themes": [{"id": "light", "name": "Light"}], "tokens": colors},
 "type": {
  "fonts": [],
  "families": {
   "sans": "Barlow, \"IBM Plex Sans Arabic\", system-ui, -apple-system, \"Segoe UI\", sans-serif",
   "display": "\"Barlow Condensed\", \"Noto Kufi Arabic\", \"Arial Narrow\", system-ui, sans-serif",
   "num": "\"Barlow Condensed\", \"Arial Narrow\", system-ui, sans-serif",
   "arabic": "\"IBM Plex Sans Arabic\", Barlow, system-ui, Tahoma, sans-serif",
   "arabic-display": "\"Noto Kufi Arabic\", \"Barlow Condensed\", system-ui, Tahoma, sans-serif"
  },
  "groups": [
   {"name": "Display", "family": "display", "styles": [
     {"name": "hero", "fontSize": "60px", "lineHeight": 1.02, "fontWeight": 700, "letterSpacing": "-0.01em", "sample": "Four screens, one request", "usage": "The one big title of a launch screen (the hub). Scales down to 38px on narrow screens."},
     {"name": "page-title", "fontSize": "36px", "lineHeight": 1.12, "fontWeight": 700, "letterSpacing": "-0.01em", "sample": "New residential lease", "usage": "Page titles in the portal and the console (30 to 40px)."},
     {"name": "card-title", "fontSize": "28px", "lineHeight": 1.12, "fontWeight": 700, "sample": "Tenant app", "usage": "App names on hub stations."},
     {"name": "section-title", "fontSize": "20px", "lineHeight": 1.12, "fontWeight": 700, "sample": "Services linked to this lease", "usage": "Card and section headings."},
     {"name": "phone-headline", "fontSize": "22px", "lineHeight": 1.2, "fontWeight": 700, "sample": "Technician visits Thursday 3 December", "usage": "The status line a tenant reads first on the home card."}
   ]},
   {"name": "Figures", "family": "num", "styles": [
     {"name": "kpi-hero", "fontSize": "52px", "lineHeight": 1, "fontWeight": 700, "sample": "4.8 sec", "usage": "The one figure that carries the pitch: time to release the port."},
     {"name": "kpi", "fontSize": "42px", "lineHeight": 1, "fontWeight": 700, "sample": "11,213", "usage": "KPI and radar tile values."},
     {"name": "case-id", "fontSize": "16px", "lineHeight": 1.3, "fontWeight": 700, "sample": "QB-1042", "usage": "Case numbers, lease numbers and account ids; always LTR."},
     {"name": "nafath-number", "fontSize": "76px", "lineHeight": 1, "fontWeight": 700, "sample": "47", "usage": "The number a tenant matches in the Nafath prompt."}
   ]},
   {"name": "Text", "family": "sans", "styles": [
     {"name": "lead", "fontSize": "18px", "lineHeight": 1.55, "fontWeight": 400, "sample": "Each app on its own device, with one request moving between them live.", "usage": "The intro line under a hero title."},
     {"name": "body", "fontSize": "16px", "lineHeight": 1.55, "fontWeight": 400, "sample": "We check the fiber port in your flat and book the technician for move-in day.", "usage": "Default running text and inputs (16px keeps phones from zooming)."},
     {"name": "bubble", "fontSize": "15px", "lineHeight": 1.55, "fontWeight": 400, "sample": "Your port is ready.", "usage": "Chat bubbles and card copy."},
     {"name": "button", "fontSize": "15px", "lineHeight": 1.2, "fontWeight": 600, "sample": "Document lease", "usage": "Button and tab labels."},
     {"name": "label", "fontSize": "14px", "lineHeight": 1.4, "fontWeight": 600, "sample": "Time to release the port", "usage": "KPI labels, field labels on dark, table cells."},
     {"name": "caption", "fontSize": "13px", "lineHeight": 1.4, "fontWeight": 600, "sample": "On a phone", "usage": "Meta lines, field labels, pills, legend items. The smallest size for anything people must read."},
     {"name": "micro", "fontSize": "12px", "lineHeight": 1.4, "fontWeight": 600, "sample": "Lease", "usage": "Strand milestone names and table sub-lines only."}
   ]},
   {"name": "Arabic", "family": "arabic", "styles": [
     {"name": "hero-ar", "family": "arabic-display", "fontSize": "50px", "lineHeight": 1.3, "fontWeight": 700, "sample": "أربع شاشات، طلب واحد", "usage": "Arabic hero titles: Noto Kufi runs larger per point, so set it about 15% smaller than `hero` with a taller line."},
     {"name": "title-ar", "family": "arabic-display", "fontSize": "23px", "lineHeight": 1.35, "fontWeight": 700, "sample": "تطبيق المستأجر", "usage": "Arabic card and section titles."},
     {"name": "body-ar", "fontSize": "16px", "lineHeight": 1.55, "fontWeight": 400, "sample": "نتأكد من منفذ الألياف في شقتك ونحجز الفني على يوم الاستلام.", "usage": "Arabic running text and chat."},
     {"name": "label-ar", "fontSize": "14px", "lineHeight": 1.5, "fontWeight": 600, "sample": "وقت تحرير المنفذ", "usage": "Arabic labels and buttons."}
   ]}
  ]
 },
 "spacing": {"tokens": [
  {"name": "space-4", "value": "4px", "usage": "Gap between radar wall dots; tight icon-to-text gaps."},
  {"name": "space-6", "value": "6px", "usage": "Gap in chip rows, chat bubbles and legend items."},
  {"name": "space-8", "value": "8px", "usage": "Icon-to-label gap in buttons; small stacks."},
  {"name": "space-10", "value": "10px", "usage": "Control rows (header tools, actions)."},
  {"name": "space-12", "value": "12px", "usage": "Field gaps inside forms; panel port gaps."},
  {"name": "space-14", "value": "14px", "usage": "KPI tile grid gap; detail stacks."},
  {"name": "space-16", "value": "16px", "usage": "Minimum side gutter on phones; form grid gap; card inner rows."},
  {"name": "space-18", "value": "18px", "usage": "Gap between hub station plug and card; KPI tile padding."},
  {"name": "space-20", "value": "20px", "usage": "Gap between hub stations and console columns."},
  {"name": "space-22", "value": "22px", "usage": "Card padding."},
  {"name": "space-24", "value": "24px", "usage": "Gap between page title and content in the portal."},
  {"name": "space-28", "value": "28px", "usage": "Top padding of the console and the portal."},
  {"name": "content-max", "value": "1240px", "usage": "Widest content box; side gutters are max(5vw, 16px)."},
  {"name": "phone-width", "value": "390px", "usage": "Width of a phone app's device frame on a laptop."}
 ]},
 "radius": {"tokens": [
  {"name": "r-sm", "value": "8px", "usage": "Inner tiles: lease meta cells, table chips."},
  {"name": "r", "value": "12px", "usage": "Buttons, segmented switches, inputs (10px), toasts."},
  {"name": "r-lg", "value": "16px", "usage": "Cards, KPI tiles, lease document."},
  {"name": "r-xl", "value": "22px", "usage": "Hub station cards and the live strip."},
  {"name": "radius-pill", "value": "999px", "usage": "Pills, chips, the chat composer, the sync chip."},
  {"name": "radius-device", "value": "54px", "usage": "The phone frame; its screen is 44px."}
 ]},
 "shadow": {"tokens": [
  {"name": "shadow-edge", "value": "0 1px 0 rgba(20, 32, 46, 0.08)", "usage": "Hub station cards and chat bubbles: an edge, not a lift."},
  {"name": "shadow-float", "value": "0 8px 22px rgba(20, 32, 46, 0.25)", "usage": "Toasts and the landlord's new-request banner."},
  {"name": "shadow-request", "value": "0 6px 16px -8px rgba(36, 66, 76, 0.25)", "usage": "The landlord's request card."},
  {"name": "shadow-device", "value": "0 28px 50px -24px rgba(20, 32, 46, 0.55)", "usage": "The phone frame on a laptop."}
 ]},
 "size": {"tokens": [
  {"name": "control-h", "value": "44px", "usage": "Minimum height of every button, input and tab: the touch target."},
  {"name": "control-h-sm", "value": "36px", "usage": "Small buttons in bars and headers."},
  {"name": "plug", "value": "64px", "usage": "The hub station's connector disc (54px on phones)."},
  {"name": "port", "value": "46px", "usage": "A port ring on the building panel."}
 ]}
}
json.dump(tokens, open('project/tokens.json', 'w'), ensure_ascii=False, indent=1)
print(len(colors), 'colours')
