import re
s = open('gen_components.py', encoding='utf-8').read()
missing = []
def rep(old, new, all_=False):
    global s
    if old not in s:
        missing.append(old[:70]); return
    s = s.replace(old, new) if all_ else s.replace(old, new, 1)

# icons
rep("""    'house': ('<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M9.5 20v-6h5v6"/>', False),
}""", """    'house': ('<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M9.5 20v-6h5v6"/>', False),
    'spark': ('<path d="M12 2.5l2 5.6 5.5 1.9-5.5 1.9-2 5.6-2-5.6L4.5 10l5.5-1.9z"/><path d="M19 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>', True),
    'wifi': ('<path d="M2.5 9.2a14 14 0 0 1 19 0"/><path d="M5.6 12.6a9.4 9.4 0 0 1 12.8 0"/><path d="M8.8 16a4.8 4.8 0 0 1 6.4 0"/><circle cx="12" cy="19.3" r="1.3" fill="currentColor" stroke="none"/>', False),
    'plan': ('<rect x="3" y="3" width="18" height="18" rx="2.2"/><path d="M3 12.5h7.5V21M10.5 12.5V3M14.5 3v6.5H21M14.5 14H21"/>', False),
    'upload': ('<path d="M12 15.5V4"/><path d="M7.5 8.5 12 4l4.5 4.5"/><path d="M4 15.5V20h16v-4.5"/>', False),
    'close': ('<path d="M6 6l12 12M18 6 6 18"/>', False),
    'chev': ('<path d="M9.5 6l6 6-6 6"/>', False),
}""")
# marks
rep("""def logo(dark):
    return f'<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="10" fill="{"#14202E" if dark else "#F3C32B"}"/><circle cx="20" cy="20" r="10.5" fill="#fff" stroke="{"#F3C32B" if dark else "#14202E"}" stroke-width="3.2"/><circle cx="20" cy="20" r="3.8" fill="#EE7C1A"/></svg>'


FACE = '<svg class="face" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="14" fill="#F3C32B"/><circle cx="14" cy="14" r="7.5" fill="#fff" stroke="#14202E" stroke-width="2.4"/><circle cx="14" cy="14" r="2.8" fill="#EE7C1A"/></svg>'""",
"""BA = ['#...#', '#...#', '#####', '.....', '..*..']
WORD = ['....#......', '....#......', '###.#...#.#', '#...#......', '#...#.#.###', '#...#.#.#.#', '###########', '...........', '......*....']


def mark(variant='night', cls='mark'):
    pal = {'night': ('#101C3D', '#F3F5F8', '#FFC233'), 'light': ('#FFC233', '#101C3D', '#FFFFFF')}[variant]
    cell = 40 / 9; ox = (40 - 5 * cell) / 2; oy = ox - cell * 0.2; gp = cell * 0.16; sz = cell - gp; rr = cell * 0.24
    tiles = ''.join(f'<rect x="{ox + c * cell + gp / 2:.2f}" y="{oy + r * cell + gp / 2:.2f}" width="{sz:.2f}" height="{sz:.2f}" rx="{rr:.2f}" fill="{pal[2] if ch == "*" else pal[1]}"/>' for r, row in enumerate(BA) for c, ch in enumerate(row) if ch != '.')
    return f'<svg class="{cls}" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="9.6" fill="{pal[0]}"/>{tiles}</svg>'


def wordmark(ink='#101C3D', light='#FFC233', bg=None, cell=40, gap=6, pad=0):
    W = 11 * cell + 2 * pad; H = 9 * cell + 2 * pad; sz = cell - gap
    o = [f'<svg viewBox="0 0 {W} {H}" width="{W}" height="{H}">']
    if bg: o.append(f'<rect width="{W}" height="{H}" rx="{cell * 1.4}" fill="{bg}"/>')
    o.append(f'<defs><radialGradient id="g"><stop offset="0" stop-color="{light}" stop-opacity=".55"/><stop offset="1" stop-color="{light}" stop-opacity="0"/></radialGradient></defs>')
    for r, row in enumerate(WORD):
        for c, ch in enumerate(row):
            if ch == '.': continue
            x = pad + c * cell + gap / 2; y = pad + r * cell + gap / 2
            if ch == '*': o.append(f'<circle cx="{x + sz / 2}" cy="{y + sz / 2}" r="{cell * 1.5}" fill="url(#g)"/>')
            o.append(f'<rect x="{x}" y="{y}" width="{sz}" height="{sz}" rx="{cell * 0.2:.1f}" fill="{light if ch == "*" else ink}"/>')
    o.append('</svg>')
    return ''.join(o)


def logo(dark):
    return mark('light' if dark else 'night')


FACE = mark('night', 'face')""")

# Button
rep("""    <button class="btn ink">Open</button>
    <button class="btn blue">""", """    <button class="btn light">Find the best spot</button>
    <button class="btn ink">Send to the technician</button>
    <button class="btn blue">""")
rep("""The one control for every action, in five fills that each mean something: ink, blue, green, ghost and line.

- **ink** (`ink`, white text): the main action on yellow and light launch surfaces, such as a hub station's "Open".""",
"""The one control for every action, in six fills that each mean something: light, ink, blue, green, ghost and line.

- **light** (`light`, `night` text 10.4:1): the main action on night surfaces and the one Qablak action on a screen: the hero's "Start on Ejar", a station's "Open", the plan's "Find the best spot". `lg` makes it 54px for the hero.
- **ink** (`night`, white text): a firm second action on light surfaces, such as "Send to the technician".""")
rep("""- **green** (`green`, white text):""", """- **green** (`green-ink`, white text 5.3:1):""")
rep("""tools in bars and headers; it takes the bar's text colour (ink on yellow).""", """tools in bars and headers; it takes the bar's text colour (gypsum on night).""")
rep("""Provide: `<button class="btn ink|blue|green|ghost|line [sm] [busy]">`""", """Provide: `<button class="btn light|ink|blue|green|ghost|line [sm|lg] [busy]">`""")
rep("""Don't put two filled buttons side by side unless one is green and the other ghost (approve or decline). White on `green` is 3.6:1, under the 4.5:1 floor for 15px text: see the Accessibility notes in the README.""",
"""Don't put two filled buttons side by side unless they are light and ink (plan, then send) or green and ghost (approve or decline). Hovering a light button adds a soft ring of light.""")
# LanguageSwitch
rep("""style="background:var(--yellow);color:var(--ink);--seg-on:var(--yellow);flex:1\"""", """style="background:var(--night);color:var(--on-night);--seg-on:var(--night);flex:1\"""")
rep("""`--seg-on: var(--yellow)` on the hub, `var(--ink)` in the tenant app""", """`--seg-on: var(--night)` on the hub and in the tenant app""")
# Pill
rep("""A short status label whose colour follows the fiber code: blue in progress, green done, yellow waiting, orange needs a person.""", """A short status label: blue in progress, green done, light waiting, red needs a person.""")
rep("""- `pending` (`caution-ink` on `yellow-soft`): waiting on someone.
- `needs_review`, `declined`, `blocked` (`orange-ink` on `orange-soft`): a person takes over.""", """- `pending` (`light-ink` on `light-soft`): waiting on someone.
- `needs_review`, `declined`, `blocked` (`red-ink` on `red-soft`): a person takes over.""")
# Station
s = s.replace("</span></div><h2>Ejar portal</h2>", "</span></div><h3>Ejar portal</h3>").replace("</span></div><h2>Tenant app</h2>", "</span></div><h3>Tenant app</h3>").replace("</span></div><h2>Landlord app</h2>", "</span></div><h3>Landlord app</h3>").replace("</span></div><h2>Operator console</h2>", "</span></div><h3>Operator console</h3>")
rep("""<a class="btn ink st-go" href="#">Open</a>""", """<a class="btn light st-go" href="#">Open</a>""", True)
rep("""One app on the hub's route: a connector disc on the ink cable""", """One app on the hub's route: a connector tile on the cable""")
rep("""an `h2` app name""", """an `h3` app name in Reem Kufi""")
rep("""an ink "Open" button for laptop apps, or a 118px QR code""", """a light "Open" button for laptop apps, or a 112px QR code""")
rep("""the plug's core turns `green` with a halo and the status reads "Open now".""", """the plug's core lights `light` with `glow`, its border turns light and the status reads "Open now".""")
# LiveStrip
rep("""<div style="background:var(--yellow);padding:20px 24px">""", """<div style="background:var(--night);padding:20px 24px">""")
rep("""It sits on the yellow field in `ink` with `yellow` for the case number; the active bar breathes in `yellow`, a blocked one turns `orange`.""",
    """It sits on the night field as a translucent `night-2` band, with `light` for the case number; done bars are `green`, the active bar breathes in `light`, a blocked one turns `red`.""")
# PhoneFrame
rep("""<header class="tn-head"><span class="logo">{logo(False)}</span><span class="who"><b>Qablak</b><span>online</span></span>""", """<header class="tn-head"><span class="logo">{mark('light')}</span><span class="who"><b>Qablak</b><span class="t-ai on">replies with Claude</span></span>""")
rep("""<section class="tn-wait"><div class="wait-mark"><span></span></div>""", """<section class="tn-wait"><div class="wait-mark">{mark('night')}</div>""")
rep("""it casts `shadow-device`""", """it casts `shadow-2`""")
rep("""the tenant app waits with the breathing connector and "No request yet".""", """the tenant app waits with the mark, its lit dot breathing, and "No request yet". The header says "replies with Claude" with a lit square when Claude answers the chat, and "online" when the scripted agent does.""")
# Strand
rep("""The fiber between two milestones lights `yellow` as soon as the later one starts; a done dot is `green` with a white check; the active dot is `ink` ringed in `yellow` and glows; a blocked one is `orange`.""",
    """The fiber between two milestones lights `light` as soon as the later one starts; a done dot is a `green-ink` tile with a white check; the active dot is `night` ringed in `light` and glows; a blocked one is `red`. Dots are rounded squares, like ports.""")
# Chat: replace preview body with the captured chat
chat = open('captured/chat.html', encoding='utf-8').read()
s = re.sub(r"(C\['Chat'\] = \('Tenant app', )540(, 430, f''')\n<div lang=\"ar\" dir=\"rtl\" class=\"screen tn\" style=\"height:520px;border-radius:0\">\n  <div class=\"chat\">.*?</div>\n  <div class=\"chips\">",
           lambda m: m.group(1) + '600' + m.group(2) + '\n<div lang="ar" dir="rtl" class="screen tn" style="height:580px;border-radius:0">\n  ' + chat.replace('{', '{{').replace('}', '}}') + '\n  <div class="chips">', s, count=1, flags=re.S)
rep("""<div class="chips"><button class="chip">وش صار على طلبي؟</button><button class="chip">أبي أغير الموعد</button><button class="chip">أبي أكلم موظف</button></div>""",
    """<div class="chips"><button class="chip">وش صار على طلبي؟</button><button class="chip">وين أركب الراوتر؟</button><button class="chip">وش الباقة المناسبة لنا؟</button></div>""")
rep("""Agent bubbles are `paper`, tenant bubbles `bubble-tenant`, on `chat-ground`.""",
    """Agent bubbles are `paper`, the tenant's own are `night` with white text, on `chat-ground`. A reply written by Claude adds `ai` to its row: a thin ring of `light` inside the bubble and a small "✦ Claude" before the time, so a judge can tell the model from the script. While Claude writes, the row streams in with a light caret (`.streaming`) and the dots turn light with "thinking" (`.typing.ai`). An agent message that offers the home plan carries a `.bub-card` button: `night`, a light Wi-Fi icon, "Open your home plan".""")
# LeaseDocument
rep("""      <div><dt>Ends</dt><dd>3 December 2027</dd></div>
    </dl>""", """      <div><dt>Ends</dt><dd>3 December 2027</dd></div>
      <div><dt>Unit type</dt><dd>Flat, floor 3</dd></div>
      <div class="wide"><dt>Rooms on the lease</dt><dd>3 bedrooms, majlis, living room, kitchen, 2 bathrooms</dd></div>
      <div><dt>AC units</dt><dd>6 split units</dd></div>
    </dl>""")
s = s.replace("C['LeaseDocument'] = ('Ejar', 320, 760,", "C['LeaseDocument'] = ('Ejar', 400, 760,")
rep("""a `slate` header with the lease number, the six facts, and a green "Documented" stamp.""", """a `slate` header with the lease number, nine facts, and a green "Documented" stamp.""")
rep("""a `<dl>` of six `<div><dt><dd></div>` cells (landlord, tenant, status, property, starts, ends)""", """a `<dl>` of `<div><dt><dd></div>` cells (landlord, tenant, status, property, starts, ends, then the unit type and floor, the rooms on the lease in a `wide` cell, and the AC units: the fields of Ejar's unified lease that Qablak's home plan reads)""")
s = s.replace('font-family="Barlow Condensed"', 'font-family="Reem Kufi, Readex Pro, sans-serif"').replace("font-family='Barlow Condensed'", "font-family='Reem Kufi'")
# Facade, Tracker, FiberPanel, KpiTile, RadarWall, AgentLog
rep("""the requesting flat's window with `lit` (`yellow`)""", """the requesting flat's window with `lit` (`light`)""")
rep("""The spine turns `green` under done steps; the active step's ring pulses `orange`.""", """The spine turns `green` under done steps; the active step's ring pulses `light-2`; a blocked step is `red`. Step icons are rounded squares.""")
rep("""(on `panel`, four per row)""", """(on `night`, four per row)""")
rep("""The held-to-reserved change is the demo's key moment: it animates over 0.4s and nothing else on the panel moves. The in-use ring's `port-idle` grey is 2.5:1 on white: see Accessibility.""",
    """The held-to-reserved change is the demo's key moment: the violet ghost (`ghost-night`, flickering) becomes a port glowing `light`, over 0.4s, and nothing else on the panel moves. In-use cores are `blue-night`.""")
rep("""The ghost tile's white text on `orange` is 2.8:1 in the code (`ink` on orange gives 5.9:1): see Accessibility.""", """The hero tile is `light` figures on `night`; the ghost tile is white on `ghost-ink` (6.9:1).""")
rep("""Dot states: none (`wall-active`, in use), `free`, `held` (`wall-suspended`, before the scan judges it), `eligible` (a ghost: `orange`, pulsing), `living` (an orange ring: held, but the resident still lives there), `review` (`yellow`), `released` (a `green` ring).""",
    """The wall sits on `night`; dots are rounded squares. Dot states: none (`blue-night`, in use), `free` (dashed), `held` (slate, before the scan judges it), `eligible` (a ghost: `ghost-night`, pulsing), `living` (a ghost ring: held, but the resident still lives there), `review` (`light`), `released` (a `green` ring).""")
rep("""the one being read gets a `blue` outline (`sweep`).""", """the one being read gets a `blue-night` outline (`sweep`).""")
rep("""Notes and escalations print their name in `orange-ink`""", """Notes and escalations print their name in `red-ink`""")
open('gen_components_v2.py', 'w', encoding='utf-8').write(s)
print('missing:', missing)
left = re.findall(r"`(yellow|orange|yellow-soft|orange-ink|orange-soft|caution-ink|port-idle|wall-active|wall-suspended|bubble-tenant|shadow-float|shadow-device)`", s)
print('old tokens left:', left)
