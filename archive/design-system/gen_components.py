"""Write every component's README.md and preview.html, plus the icon and logo SVGs, under project/."""
import os

ROOT = '/home/claude/qablak-ds/project'
QR = open('/home/claude/qablak-ds/qr.svg').read()

P = {  # the demo's own icon paths (web/src/app.js), 24px grid, 1.9 stroke, round caps
    'laptop': ('<rect x="4" y="5" width="16" height="11" rx="1.6"/><path d="M2 19h20"/>', False),
    'phone': ('<rect x="7" y="2.5" width="10" height="19" rx="2.6"/><path d="M11 18.5h2"/>', False),
    'bolt': ('<path d="M13 2 4 14h6.5L9 22l9-12h-6.5z"/>', True),
    'drop': ('<path d="M12 2.5s7 7.4 7 12.6a7 7 0 0 1-14 0C5 9.9 12 2.5 12 2.5z"/>', True),
    'fiber': ('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3" fill="currentColor"/>', False),
    'check': ('<path d="M5 12.5l4.5 4.5L19 7.5"/>', False),
    'refresh': ('<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v5h-5"/>', False),
    'grid': ('<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>', False),
    'shield': ('<path d="M12 3l7.5 3v5.6c0 4.8-3.2 8-7.5 9.4-4.3-1.4-7.5-4.6-7.5-9.4V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>', False),
    'door': ('<path d="M6 21V4h12v17"/><path d="M3 21h18"/><circle cx="14.5" cy="12.5" r="1" fill="currentColor"/>', False),
    'port': ('<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/><path d="M12 2.5v2M12 19.5v2"/>', False),
    'radar': ('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12l6-6"/>', False),
    'list': ('<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/>', False),
    'send': ('<path d="M3 11.5 20.5 4 13 21l-2.2-7.3z"/>', True),
    'msg': ('<path d="M4 5h16v11H9l-5 4z"/>', False),
    'house': ('<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M9.5 20v-6h5v6"/>', False),
}


def icon(name):
    d, fill = P[name]
    return f'<svg viewBox="0 0 24 24" fill="{"currentColor" if fill else "none"}" stroke="{"none" if fill else "currentColor"}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{d}</svg>'


def logo(dark):
    return f'<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="10" fill="{"#14202E" if dark else "#F3C32B"}"/><circle cx="20" cy="20" r="10.5" fill="#fff" stroke="{"#F3C32B" if dark else "#14202E"}" stroke-width="3.2"/><circle cx="20" cy="20" r="3.8" fill="#EE7C1A"/></svg>'


FACE = '<svg class="face" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="14" fill="#F3C32B"/><circle cx="14" cy="14" r="7.5" fill="#fff" stroke="#14202E" stroke-width="2.4"/><circle cx="14" cy="14" r="2.8" fill="#EE7C1A"/></svg>'
SBAR = '<div class="sbar"><span class="clk">09:41</span><span class="island"></span><span class="icons"><svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor"/><rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor"/><rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor"/><rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor"/></svg><svg viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3" fill="none" stroke="currentColor"/><rect x="2.5" y="2.5" width="15" height="7" rx="1.5" fill="currentColor"/><rect x="23.5" y="4" width="2" height="4" rx="1" fill="currentColor"/></svg></span></div>'


def doc(group, height, body, width=None, title='preview'):
    w = f' width={width}' if width else ''
    return f'''<!-- @dsCard group="{group}" height={height}{w} -->
<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>{title}</title></head>
<body>
{body.strip()}
</body>
</html>
'''


C = {}

C['Button'] = ('Actions', 150, 760, f'''
<div class="ds-pad ds-col">
  <div class="ds-row">
    <button class="btn ink">Open</button>
    <button class="btn blue">{icon('shield')}Approve with Nafath</button>
    <button class="btn green">{icon('check')}Approve</button>
    <button class="btn ghost">Decline</button>
  </div>
  <div class="ds-row">
    <button class="btn line sm">{icon('refresh')}Start over</button>
    <button class="btn blue busy">Document lease</button>
    <button class="btn blue" disabled>Approve with Nafath</button>
  </div>
</div>''', '''# Button

The one control for every action, in five fills that each mean something: ink, blue, green, ghost and line.

- **ink** (`ink`, white text): the main action on yellow and light launch surfaces, such as a hub station's "Open".
- **blue** (`blue`, white text): the step that commits on Ejar: "Document lease", "Approve with Nafath".
- **green** (`green`, white text): a decision that frees or approves: the landlord's "Approve", "Release 39 ports", "Simulate: technician finishes the install".
- **ghost** (`paper` with a `line` border): the quiet alternative beside a primary, such as "Decline".
- **line** (transparent, border in `currentColor`): tools in bars and headers; it takes the bar's text colour (ink on yellow).
- **sm**: 36px tall, for headers. Everything else is 44px (`control-h`), the touch target.
- **busy**: keeps the button's size and swaps the label for a spinner while the agent works. **disabled**: a precondition is missing (consent unticked), never to hide an action.

Provide: `<button class="btn ink|blue|green|ghost|line [sm] [busy]">`, an optional 18px icon from the Icons group before the label, and a label that starts with a verb, in sentence case. Keep the same verb through the flow: "Approve" leads to the toast "Approved. The agent carries on".

Don't put two filled buttons side by side unless one is green and the other ghost (approve or decline). White on `green` is 3.6:1, under the 4.5:1 floor for 15px text: see the Accessibility notes in the README.
''')

C['LanguageSwitch'] = ('Actions', 120, 520, '''
<div class="ds-row" style="gap:0">
  <div class="ds-pad" style="background:var(--yellow);color:var(--ink);--seg-on:var(--yellow);flex:1">
    <div class="seg" role="group" aria-label="Language"><button class="on" aria-pressed="true"><span>عربي</span></button><button aria-pressed="false"><span>EN</span></button></div>
  </div>
  <div class="ds-pad" style="background:var(--ink);color:#fff;--seg-on:var(--ink);flex:1">
    <div class="seg" role="group" aria-label="Language" style="border-width:1px;border-color:rgba(255,255,255,.35)"><button><span>ع</span></button><button class="on"><span>EN</span></button></div>
  </div>
</div>''', '''# LanguageSwitch

A two-way segmented switch between Arabic and English that switches every screen of the demo at once.

Use it once per screen, in the header. It inherits the header's text colour for its border and the selected fill, so set `--seg-on` to the header's ground to keep the selected label readable: `--seg-on: var(--yellow)` on the hub, `var(--ink)` in the tenant app, `var(--slate)` in the landlord app.

Provide: `<div class="seg" role="group" aria-label="Language">` with two `<button>`s, each label wrapped in a `<span>`, `class="on"` and `aria-pressed="true"` on the current one. Labels are "عربي" and "EN" on wide screens and "ع" and "EN" in phone headers. Arabic comes first.
''')

C['Field'] = ('Forms', 250, 760, '''
<div class="ds-pad" style="background:var(--paper)">
  <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px">
    <label class="field"><span>Unit</span><select><option>Flat 6, Al Narjis Building 14</option></select></label>
    <label class="field"><span>Tenant name</span><input type="text" value="Khalid"></label>
    <label class="field"><span>Lease start (move-in day)</span><input type="date" value="2026-12-03"></label>
    <div class="field"><span>Landlord</span><span class="ro">Abu Fahad</span></div>
  </div>
</div>''', '''# Field

A labelled input, select or read-only value, the building block of the Ejar lease form.

Provide: `<label class="field"><span>Label</span><input|select></label>`; for a value the person cannot change, `<div class="field"><span>Label</span><span class="ro">value</span></div>` (dashed border on `#F6F7F5`). Inputs are 46px tall with 16px text so phones don't zoom; focus turns the border `blue` with a `blue-soft` halo.

Labels are short nouns in sentence case ("Tenant name"), and a hint goes in brackets only when it names the real-world moment ("Lease start (move-in day)"). Lay fields out two per row on laptops and one per row under 600px.
''')

C['Checkbox'] = ('Forms', 90, 620, '''
<div class="ds-pad" style="background:#FFFCEF">
  <label class="check"><input type="checkbox" checked><span>I agree to share my unit, lease status and dates with my internet provider. Not the rent.</span></label>
</div>''', '''# Checkbox

A consent line: one checkbox and the sentence it agrees to, used before Nafath.

Provide: `<label class="check"><input type="checkbox"><span>…</span></label>`. The box is 20px and takes `blue` when ticked. Write consent as what is shared and what is not, in one sentence ("…lease status and dates… Not the rent."). The action it unlocks stays disabled until it is ticked.
''')

C['Pill'] = ('Status', 136, 760, '''
<div class="ds-pad ds-col" style="background:var(--paper)">
  <div class="ds-row"><span class="pill">Processing</span><span class="pill scheduled">Visit booked</span><span class="pill online">Internet live</span><span class="pill pending">Waiting for the landlord</span><span class="pill needs_review">With a person</span><span class="pill declined">Landlord declined</span></div>
  <div class="ds-row"><span class="sim">simulated</span><span class="tag-new">New</span></div>
</div>''', '''# Pill

A short status label whose colour follows the fiber code: blue in progress, green done, yellow waiting, orange needs a person.

- default (`blue` on `blue-soft`): processing.
- `scheduled`, `online`, `approved`, `auto_approved`, `done` (`green-ink` on `green-soft`): it worked.
- `pending` (`caution-ink` on `yellow-soft`): waiting on someone.
- `needs_review`, `declined`, `blocked` (`orange-ink` on `orange-soft`): a person takes over.

Provide: `<span class="pill [state]">` with two to four words. The class names match the case and approval states in the data, so render the state as the class. Related tags: `.sim` marks every simulated third-party screen ("simulated", "محاكاة"), and `.tag-new` marks the one new service on the Ejar list. Never colour a pill for decoration.
''')

C['Toast'] = ('Feedback', 140, 620, '''
<div class="ds-pad ds-col" style="align-items:center">
  <div class="toast ok"><i></i><span>Approved. The agent carries on</span></div>
  <div class="toast"><i></i><span>The demo is back at the start</span></div>
</div>''', '''# Toast

A one-line confirmation of what the person just did, shown for about three seconds at the bottom centre.

Provide: a `.toasts` container fixed at the bottom of the page (the demo adds it on first use) and `<div class="toast [ok]"><i></i><span>…</span></div>`. `ok` turns the dot green for a decision that went through. Say what happened in the past tense, then what follows: "Approved. The agent carries on". Errors go in the screen where they happened, not in a toast.
''')

C['Card'] = ('Layout', 170, 620, '''
<div class="ds-pad">
  <section class="card">
    <div class="card-h"><h2>Services linked to this lease</h2><span class="pill scheduled">Visit booked</span></div>
    <p style="color:var(--body)">Electricity and water move to the tenant with the lease. Home fiber now does too.</p>
  </section>
</div>''', '''# Card

A white panel with an optional header row, the default container on light screens.

Provide: `<section class="card">`, optionally `<div class="card-h"><h2|h3>Title</h2> [a pill or small button]</div>`, then content. Cards are `paper` with a `line` border, `r-lg` corners and 22px padding (`space-22`), and no shadow. Stack them 14 to 20px apart. Don't nest a card in a card: inside one, group with a tinted cell (`#F6F8FA`, `r-sm`) instead.
''')

C['Station'] = ('Hub', 440, 1240, f'''
<div class="hub" style="min-height:0">
  <section class="route" style="padding:30px 64px 26px">
    <div class="cable" aria-hidden="true"><span class="pulse"></span></div>
    <ol class="stations">
      <li class="station on"><span class="plug" aria-hidden="true"><i></i></span><div class="st-card"><div class="st-meta"><span class="dev">{icon('laptop')}On the laptop</span><span class="st-live">Open now</span></div><h2>Ejar portal</h2><p>The tenant documents the lease, and internet comes with it as a service.</p><div class="st-act"><a class="btn ink st-go" href="#">Open</a></div></div></li>
      <li class="station on"><span class="plug" aria-hidden="true"><i></i></span><div class="st-card"><div class="st-meta"><span class="dev">{icon('phone')}On a phone</span><span class="st-live">Open now</span></div><h2>Tenant app</h2><p>Follows the request live and chats with the AI agent.</p><div class="st-act"><div class="qr">{QR}</div><div class="qr-side"><span>Scan with the phone camera</span><a class="st-go" href="#">or open it here</a></div></div></div></li>
      <li class="station"><span class="plug" aria-hidden="true"><i></i></span><div class="st-card"><div class="st-meta"><span class="dev">{icon('phone')}On a phone</span><span class="st-live">Not open</span></div><h2>Landlord app</h2><p>Approves the technician’s visit with one tap.</p><div class="st-act"><div class="qr">{QR}</div><div class="qr-side"><span>Scan with the phone camera</span><a class="st-go" href="#">or open it here</a></div></div></div></li>
      <li class="station"><span class="plug" aria-hidden="true"><i></i></span><div class="st-card"><div class="st-meta"><span class="dev">{icon('laptop')}On the laptop</span><span class="st-live">Not open</span></div><h2>Operator console</h2><p>Requests, and the ghost-port radar across every building.</p><div class="st-act"><a class="btn ink st-go" href="#">Open</a></div></div></li>
    </ol>
  </section>
</div>''', '''# Station

One app on the hub's route: a connector disc on the ink cable and a card that says where the app runs, whether it is open now, and how to open it.

Provide: inside `.hub` > `.route` (with one `.cable` holding a `.pulse`), an `<ol class="stations">` of four `<li class="station [on]">`, in the order the request travels: Ejar portal, Tenant app, Landlord app, Operator console. Each holds `<span class="plug"><i></i></span>` and a `.st-card` with `.st-meta` (device icon and label, `.st-live` status), an `h2` app name, one line on who uses it, and `.st-act`: an ink "Open" button for laptop apps, or a 118px QR code with "or open it here" for phone apps.

Add `on` while that app is open on any device: the plug's core turns `green` with a halo and the status reads "Open now". Only the cable's light pulse moves on this screen. Under 700px the route turns vertical, the QR codes hide and the whole card becomes the link.
''')

C['LiveStrip'] = ('Hub', 160, 960, '''
<div style="background:var(--yellow);padding:20px 24px">
  <section class="hub-live" style="width:auto;margin:0;max-width:none">
    <div class="hl-id"><span class="num ltr">QB-1042</span><span>Khalid, Flat 6</span></div>
    <div class="hl-now"><b>Waiting for the landlord’s OK</b><span class="hl-dots"><i class="done"></i><i class="done"></i><i class="done"></i><i class="done"></i><i class="done"></i><i class="active"></i><i></i><i></i></span></div>
    <div class="hl-time"><span>Time to release the port</span><b>4.8 sec</b></div>
  </section>
</div>''', '''# LiveStrip

The request in flight, on the hub: its number, where it is now in plain words, eight step bars, and how fast the port was released.

Provide: `<section class="hub-live">` with `.hl-id` (case number in `num`, tenant and flat), `.hl-now` (the tenant-facing headline in bold, then `.hl-dots` with one `<i>` per tracker step carrying its state: `done`, `skipped`, `active`, `blocked`), and `.hl-time` (label and value). With no request yet, show `<p class="hl-empty">` with one line: "The first request shows up here the moment it’s made on Ejar."

It sits on the yellow field in `ink` with `yellow` for the case number; the active bar breathes in `yellow`, a blocked one turns `orange`.
''')

C['PhoneFrame'] = ('Phone', 720, 600, f'''
<div class="stagebox" style="min-height:0;padding:24px">
  <div class="device" style="height:640px;min-height:0">
    <div class="screen tn">{SBAR}
      <header class="tn-head"><span class="logo">{logo(False)}</span><span class="who"><b>Qablak</b><span>online</span></span><div class="seg" role="group" aria-label="Language"><button><span>ع</span></button><button class="on"><span>EN</span></button></div><a class="icon-btn" href="#" aria-label="Demo hub">{icon('grid')}</a></header>
      <section class="tn-wait"><div class="wait-mark"><span></span></div><h2>No request yet</h2><p>Document your lease on Ejar and ask for internet with it. Your request shows up here on its own.</p></section>
    </div>
  </div>
</div>''', '''# PhoneFrame

The device a phone app sits in when it is opened on a laptop; on a real phone the frame disappears and the app fills the screen.

Provide: `<div class="stagebox">` > `<div class="device">` > `<div class="screen [tn|ll]">`, starting with the status bar `.sbar` (clock, camera island, signal and battery), then the app. The frame is 390px wide (`phone-width`) in `device` with `radius-device` corners, the screen inset 11px at 44px corners, and it casts `shadow-device`. Under 560px the frame, status bar and backdrop are removed so the app owns the screen.

Show the app's empty state, never a blank screen: the tenant app waits with the breathing connector and "No request yet".
''')

C['Strand'] = ('Tenant app', 190, 430, f'''
<div lang="ar" dir="rtl">
  <section class="tn-home">
    <p class="where">بيتك الجديد <b>شقة 6، عمارة النرجس 14</b></p>
    <h2>ننتظر موافقة المالك</h2>
    <p class="sub">أرسلنا له طلب في إيجار</p>
    <ol class="strand">
      <li class="done"><span class="dot">{icon('check')}</span>العقد</li>
      <li class="done"><span class="dot">{icon('check')}</span>المنفذ</li>
      <li class="active"><span class="dot">{icon('check')}</span>المالك</li>
      <li><span class="dot">{icon('check')}</span>الفني</li>
      <li><span class="dot">{icon('check')}</span>شغال</li>
    </ol>
  </section>
</div>''', '''# Strand

Five milestones on one fiber, from the lease to working internet: the first thing a tenant reads.

Provide: `<section class="tn-home [live]">` with `.where` (home and building), an `h2` headline, a `.sub` line, and `<ol class="strand">` of exactly five `<li>`s: Lease, Port, Landlord, Visit, Live (العقد، المنفذ، المالك، الفني، شغال). Each `<li>` gets `done`, `active`, `blocked` or nothing, and holds `<span class="dot">` with the check icon inside (shown only when done).

The fiber between two milestones lights `yellow` as soon as the later one starts; a done dot is `green` with a white check; the active dot is `ink` ringed in `yellow` and glows; a blocked one is `orange`. When the internet is live, add `live` to the card: it turns `green-soft` and the headline `green-ink`.

Headlines, in order of precedence: live, with a person, visit booked (with the date and window), waiting for the landlord, getting the port ready, request received.
''')

C['Chat'] = ('Tenant app', 540, 430, f'''
<div lang="ar" dir="rtl" class="screen tn" style="height:520px;border-radius:0">
  <div class="chat">
    <span class="day">اليوم</span>
    <div class="msg agent">{FACE}<div class="bub">هلا خالد، وصلني طلبك. أتحقق الحين من عقدك في إيجار وأشيك على منفذ الألياف في شقتك.<time>10:18 م</time></div></div>
    <div class="msg agent cont">{FACE}<div class="bub">منفذك صار جاهز. باقي بس موافقة المالك على دخول الفني لغرفة الاتصالات.<time>10:18 م</time></div></div>
    <div class="msg tenant"><div class="bub">هل علي فواتير الساكن السابق؟<time>10:19 م</time></div></div>
    <div class="typing"><span></span><span></span><span></span></div>
  </div>
  <div class="chips"><button class="chip">وش صار على طلبي؟</button><button class="chip">أبي أغير الموعد</button><button class="chip">أبي أكلم موظف</button></div>
  <form class="composer" onsubmit="return false"><input type="text" placeholder="اكتب رسالتك…" aria-label="اكتب رسالتك"><button type="submit" aria-label="إرسال">{icon('send')}</button></form>
</div>''', '''# Chat

The tenant's conversation with the Qablak agent: bubbles, the typing dots, suggested questions and the composer.

Provide, inside a `.screen.tn`: `.chat` (a `.day` label, then `.msg.agent` or `.msg.tenant` rows; an agent row starts with the 28px agent face and wraps its text in `.bub` with a `<time>`; add `cont` to an agent row that follows another so its face hides), `.typing` while the agent works, `.chips` with three or four buttons phrased as the tenant would ask, and `.composer` (a 44px pill input and the blue send button, mirrored in RTL).

Agent bubbles are `paper`, tenant bubbles `bubble-tenant`, on `chat-ground`. The agent speaks Saudi Arabic in the first person, calls the tenant by first name and gives one fact per message. A message the tenant just sent shows at once at reduced opacity until the agent's copy arrives.
''')

C['Stepper'] = ('Ejar', 100, 760, '''
<div class="ej ds-pad" style="min-height:0">
  <ol class="ej-steps"><li class="done"><span class="n">1</span>Lease details</li><li class="done"><span class="n">2</span>Documented</li><li class="now"><span class="n">3</span>Services</li></ol>
</div>''', '''# Stepper

The three stages of documenting a lease on the simulated Ejar portal, beside the page title.

Provide: `<ol class="ej-steps">` with three `<li>`s, each `<span class="n">N</span>` then the label, and `done` or `now` on each. Done numbers fill `green` and the joining line turns green; the current one is ringed in `slate`. It is a real sequence, so it is the one place numbered markers are used.
''')

C['LeaseDocument'] = ('Ejar', 320, 760, '''
<div class="ej ds-pad" style="min-height:0">
  <section class="lease-doc">
    <header><h2>Unified residential lease</h2><span class="num ltr">L-2026-3102</span></header>
    <dl>
      <div><dt>Landlord</dt><dd>Abu Fahad</dd></div>
      <div><dt>Tenant</dt><dd>Khalid</dd></div>
      <div><dt>Status</dt><dd>Active</dd></div>
      <div><dt>Property</dt><dd>Flat 6, Al Narjis Building 14</dd></div>
      <div><dt>Starts</dt><dd>Thursday 3 December</dd></div>
      <div><dt>Ends</dt><dd>3 December 2027</dd></div>
    </dl>
    <svg class="stamp" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="55" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="60" r="46" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="60" y="58" text-anchor="middle" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="700" font-size="19" fill="currentColor">Documented</text><text x="60" y="80" text-anchor="middle" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="700" font-size="14" fill="currentColor">2026-12-01</text></svg>
  </section>
</div>''', '''# LeaseDocument

The documented lease as a document: a `slate` header with the lease number, the six facts, and a green "Documented" stamp.

Provide: `<section class="lease-doc">` with `<header><h2>Unified residential lease</h2><span class="num ltr">lease number</span></header>`, a `<dl>` of six `<div><dt><dd></div>` cells (landlord, tenant, status, property, starts, ends), then the stamp SVG (`.stamp`, two rings, the word and today's date). The stamp lands once with a short scale-in; the list keeps 150px clear at its end so the stamp never covers text.

Show only what the decision needs: never the rent. Dates read as words ("Thursday 3 December"); the lease number stays LTR in `num`.
''')

C['ServiceRow'] = ('Ejar', 490, 760, f'''
<div class="ej ds-pad" style="min-height:0">
  <section class="card">
    <div class="card-h"><h2>Services linked to this lease</h2></div>
    <ul class="svc-list">
      <li class="svc done"><span class="svc-ic">{icon('bolt')}</span><span class="svc-t"><strong>Electricity</strong><span>Linked to the lease today</span></span><span class="svc-state">Meter moved to your name</span></li>
      <li class="svc fiber ready"><span class="svc-ic">{icon('fiber')}</span><span class="svc-t"><strong>Home internet (fiber)<span class="tag-new">New</span></strong><span>through Qablak</span></span><span class="svc-state"></span>
        <div class="fiber-box">
          <p>We check the fiber port in your flat, ask the landlord, and book the technician for move-in day.</p>
          <label class="check"><input type="checkbox" checked><span>I agree to share my unit, lease status and dates with my internet provider. Not the rent.</span></label>
          <button class="btn blue">{icon('shield')}Approve with Nafath</button>
        </div>
      </li>
    </ul>
  </section>
</div>''', '''# ServiceRow

A service that moves with the lease (electricity, water, and now home fiber), with its state and, for fiber, the request box.

Provide: `<ul class="svc-list">` of `<li class="svc [done] [fiber] [ready]">`, each with `.svc-ic` (a 46px tile holding the service icon), `.svc-t` (name and one line) and `.svc-state`. `done` tints the tile `green-soft` and the state `green-ink`. The fiber row carries `.tag-new` and a `yellow` tile once the lease exists, then one of two boxes spanning the text column: `.fiber-box` (what happens, the consent checkbox, "Approve with Nafath") or, once sent, `.handoff` (a QR code to continue on the phone, the case number and its status pill, and a link to open the tenant app).

Before the lease is documented every row says "Available once documented". Fiber is the only row with a box: the others already work this way.
''')

C['NafathPrompt'] = ('Ejar', 440, 480, '''
<div class="ds-pad" style="background:rgba(15,25,35,.55);display:grid;place-items:center">
  <div class="modal-box" role="dialog" aria-label="Confirm with Nafath">
    <h3>Confirm with Nafath <span class="sim">simulated</span></h3>
    <p class="muted">Open the Nafath app and choose the number shown here</p>
    <div class="nf-num">47</div>
    <p style="font-size:14px">On your phone: choose the number</p>
    <div class="nf-opts"><button>82</button><button>47</button><button>15</button></div>
    <button class="btn ghost">Cancel</button>
  </div>
</div>''', '''# NafathPrompt

A simulated Nafath number match: the screen shows a number and the person picks the same one from three.

Provide: `.modal` (the dimmed overlay) > `.modal-box` with a title carrying `.sim`, one line of instruction, `.nf-num` (the number in `nafath-number`, `green-ink`), the instruction for the phone, `.nf-opts` with three 68px round buttons in random order, and a ghost "Cancel". A wrong pick shakes and outlines that button in `orange`; the right one closes the prompt and sends the request. Escape closes it.

It is labelled simulated and borrows nothing of the real service's look.
''')

C['RequestCard'] = ('Landlord', 430, 430, f'''
<div class="screen ll" style="height:auto;border-radius:0;padding:16px">
  <article class="req">
    <div class="req-top"><span class="req-ic">{icon('fiber')}</span><div><h3>Fiber internet installation</h3><time>10:18 pm</time></div></div>
    <p>New lease in Flat 6 for Khalid. The technician needs to enter the telecom room to install fiber.</p>
    <dl><div><dt>Lease</dt><dd class="ltr num">L-2026-3102</dd></div><div><dt>Move-in</dt><dd>Thursday 3 December</dd></div><div class="wide"><dt>Requested by</dt><dd>Qablak, for the tenant</dd></div></dl>
    <div class="req-act"><button class="btn green">{icon('check')}Approve</button><button class="btn ghost">Decline</button></div>
  </article>
</div>''', '''# RequestCard

What a landlord sees when a tenant's fiber needs the telecom room: one card, one tap to approve.

Provide: `<article class="req">` with `.req-top` (a `yellow` fiber tile, the title, the time it arrived), one sentence that names the flat and the tenant without assuming gender ("New lease in Flat 6 for Khalid."), a `<dl>` of the lease number, the move-in day and who asked ("Qablak, for the tenant"), and `.req-act`: a 52px green "Approve" taking two thirds and a ghost "Decline". While the answer is on its way the approve button shows busy and both are disabled.

New requests also drop a banner at the top of the app (`.ll-banner`, `shadow-float`) and buzz the phone once. Answered requests move to the "Earlier" list as a row with a pill.
''')

C['Facade'] = ('Landlord', 210, 430, '''
<div class="screen ll" style="height:auto;border-radius:0">
  <section class="ll-hero">
    <div><h1>Hello, Abu Fahad</h1><p>Al Narjis Building 14, 8 flats</p></div>
    <svg class="facade" viewBox="0 0 126 196" aria-hidden="true"><rect x="8" y="18" width="110" height="178" rx="6" fill="#36606E"/><rect x="8" y="18" width="110" height="10" rx="5" fill="#2B4E5A"/><rect x="0" y="190" width="126" height="6" rx="2" fill="#1C3640"/>
      <rect class="win" x="22" y="34" width="34" height="22" rx="3"/><rect class="win" x="70" y="34" width="34" height="22" rx="3"/>
      <rect class="win lit" x="22" y="70" width="34" height="22" rx="3"/><rect class="win" x="70" y="70" width="34" height="22" rx="3"/>
      <rect class="win" x="22" y="106" width="34" height="22" rx="3"/><rect class="win" x="70" y="106" width="34" height="22" rx="3"/>
      <rect class="win" x="22" y="142" width="34" height="22" rx="3"/><rect class="win" x="70" y="142" width="34" height="22" rx="3"/>
      <rect class="ring on" x="22" y="70" width="34" height="22" rx="3" style="transform-origin:39px 81px"/>
      <rect x="52" y="168" width="22" height="24" rx="2" fill="#1C3640"/></svg>
  </section>
</div>''', '''# Facade

The landlord's building as a drawing, with the window of the flat that is asking for internet lit up.

Provide: inside `.ll-hero` (the `slate` band), a greeting `h1`, the building and its number of flats, and the facade SVG: a `facade` body, two windows per floor (`.win`, `window-dark`), the requesting flat's window with `lit` (`yellow`) and a `.ring.on` over it that ripples outwards. Flat 1 is bottom right; floors count up. With no request, no window is lit and nothing moves.
''')

C['Tracker'] = ('Operator', 430, 560, f'''
<div class="ds-pad" style="background:var(--paper)">
  <ol class="steps">
    <li class="step done"><span class="step-ic">{icon('check')}</span><div><div class="step-t"><span>Lease verified on Ejar</span><span class="step-s">Done</span></div><div class="step-d">Lease L-2026-3102 is active from Thursday 3 December</div></div></li>
    <li class="step done"><span class="step-ic">{icon('check')}</span><div><div class="step-t"><span>Port released</span><span class="step-s">Done</span></div><div class="step-d">Port P6 released and reserved for you. The SAR 438 balance stays with its owner</div></div></li>
    <li class="step skipped"><span class="step-ic">–</span><div><div class="step-t"><span>Previous tenant notified</span><span class="step-s">Not needed</span></div><div class="step-d">No previous account on the port</div></div></li>
    <li class="step active"><span class="step-ic">6</span><div><div class="step-t"><span>Landlord approves building access</span><span class="step-s">In progress</span></div><div class="step-d">Request sent to the landlord through Ejar, waiting</div></div></li>
    <li class="step blocked"><span class="step-ic">!</span><div><div class="step-t"><span>Port released</span><span class="step-s">Stopped</span></div><div class="step-d">Not released: another active lease exists</div></div></li>
    <li class="step pending"><span class="step-ic">8</span><div><div class="step-t"><span>Internet live</span><span class="step-s">Waiting</span></div></div></li>
  </ol>
</div>''', '''# Tracker

Every step the agent takes on a request, in order, each with its state and one line of what happened.

Provide: `<ol class="steps">` of `<li class="step pending|active|done|blocked|skipped">`, each with `.step-ic` (its number, a check when done, "!" when blocked, "–" when skipped), `.step-t` (the step name and `.step-s` state word) and, once something happened, `.step-d`. The eight steps are fixed: lease verified, port checked, previous lease confirmed ended, port released, previous tenant notified, landlord approves building access, technician booked, internet live.

The spine turns `green` under done steps; the active step's ring pulses `orange`. Details state the fact and its consequence in one line, with amounts and ids exact ("The SAR 438 balance stays with its owner").
''')

C['FiberPanel'] = ('Operator', 270, 560, '''
<div class="ds-pad" style="background:var(--paper)">
  <div class="panel">
    <div class="port active"><span class="ring"><span class="core"></span></span><span>Flat 1</span></div>
    <div class="port free"><span class="ring"><span class="core"></span></span><span>Flat 2</span></div>
    <div class="port active"><span class="ring"><span class="core"></span></span><span>Flat 3</span></div>
    <div class="port active"><span class="ring"><span class="core"></span></span><span>Flat 4</span></div>
    <div class="port active"><span class="ring"><span class="core"></span></span><span>Flat 5</span></div>
    <div class="port held focus"><span class="ring"><span class="core"></span></span><span>Flat 6</span></div>
    <div class="port reserved"><span class="ring"><span class="core"></span></span><span>Flat 7</span></div>
    <div class="port active"><span class="ring"><span class="core"></span></span><span>Flat 8</span></div>
  </div>
  <ul class="legend"><li><span class="sw active"></span>In use</li><li><span class="sw held"></span>Held by an old account</li><li><span class="sw free"></span>Free</li><li><span class="sw reserved"></span>Reserved for the new tenant</li></ul>
</div>''', '''# FiberPanel

A building's fiber distribution box: one ring per flat, coloured by the fiber code, with its legend.

Provide: `<div class="panel">` (on `panel`, four per row) of `<div class="port active|free|held|reserved [focus]">`, each `<span class="ring"><span class="core"></span></span>` and the flat's label, followed by `<ul class="legend">` with all four states. `focus` underlines the flat the request is about. In use is a `blue` core, held an `orange` ring and core, free a dashed empty core, reserved `green` with a halo.

The held-to-reserved change is the demo's key moment: it animates over 0.4s and nothing else on the panel moves. The in-use ring's `port-idle` grey is 2.5:1 on white: see Accessibility.
''')

C['KpiTile'] = ('Operator', 300, 960, '''
<div class="ds-pad ds-col">
  <div class="kpis">
    <div class="kpi hero"><span class="l">Time to release the port</span><span class="v">4.8 sec</span><span class="was">Today: up to 30 days</span></div>
    <div class="kpi"><span class="v">1</span><span class="l">Open requests</span></div>
    <div class="kpi"><span class="v">0</span><span class="l">With a person</span></div>
    <div class="kpi"><span class="v">2</span><span class="l">Internet live</span></div>
  </div>
  <div class="rk-row" style="grid-template-columns:repeat(4,minmax(0,1fr))">
    <div class="rk"><span class="v">36</span><span class="l">buildings, 486 ports</span></div>
    <div class="rk ghost"><span class="v">39</span><span class="l">ghost ports to release now</span></div>
    <div class="rk"><span class="v">14,509 <small>SAR</small></span><span class="l">revenue lost so far</span></div>
    <div class="rk back"><span class="v">11,213 <small>SAR</small></span><span class="l">revenue back every month</span></div>
  </div>
</div>''', '''# KpiTile

A figure and its label, in the console; the hero tile carries the one number the pitch rests on.

Provide: a `.kpis` row (hero tile first, then three) or a `.rk-row` for the radar. Each tile is `<div class="kpi|rk">` with `.v` (the value in `kpi`, units in a `<small>`) and `.l` (a short lower-case label after the value; before it on the hero). `kpi hero` sits on the `yellow` field at `kpi-hero` size with the old figure struck through in `orange` (`.was`, "Today: up to 30 days"). On the radar, `ghost` is the `orange` tile for ports to release and `back` the `green-soft` tile for revenue that returns.

Put the label in plain words and the money in SAR with Western digits. The ghost tile's white text on `orange` is 2.8:1 in the code (`ink` on orange gives 5.9:1): see Accessibility.
''')

C['RadarWall'] = ('Operator', 320, 960, '''
<div class="ds-pad">
  <div class="wall-card">
    <div class="wall">
      <div class="bld live"><b>Al Narjis Building 14 (demo)</b><div class="dots"><span class="wd"></span><span class="wd free"></span><span class="wd"></span><span class="wd"></span><span class="wd"></span><span class="wd released"></span><span class="wd"></span><span class="wd"></span></div></div>
      <div class="bld ghosty"><b>Al Qirawan Building 40</b><div class="dots"><span class="wd living"></span><span class="wd eligible"></span><span class="wd free"></span><span class="wd"></span><span class="wd"></span><span class="wd"></span><span class="wd"></span><span class="wd"></span><span class="wd"></span><span class="wd"></span><span class="wd review"></span><span class="wd"></span><span class="wd"></span><span class="wd eligible"></span><span class="wd"></span><span class="wd"></span></div></div>
      <div class="bld"><b>Hittin Building 45</b><div class="dots"><span class="wd"></span><span class="wd"></span><span class="wd free"></span><span class="wd"></span><span class="wd"></span><span class="wd"></span><span class="wd"></span><span class="wd"></span><span class="wd"></span><span class="wd"></span></div></div>
      <div class="bld ghosty"><b>Al Malqa Building 30</b><div class="dots"><span class="wd"></span><span class="wd"></span><span class="wd"></span><span class="wd eligible"></span><span class="wd"></span><span class="wd"></span><span class="wd"></span><span class="wd"></span><span class="wd"></span><span class="wd"></span><span class="wd"></span><span class="wd free"></span></div></div>
      <div class="bld"><b>An Nada Building 40</b><div class="dots"><span class="wd held"></span><span class="wd"></span><span class="wd"></span><span class="wd"></span><span class="wd"></span><span class="wd free"></span></div></div>
    </div>
    <ul class="legend"><li><span class="wd"></span>In use</li><li><span class="wd free"></span>Free</li><li><span class="wd held"></span>Suspended account</li><li><span class="wd eligible"></span>Ghost</li><li><span class="wd living"></span>Held, resident still there</li><li><span class="wd review"></span>Needs review</li><li><span class="wd released"></span>Released</li></ul>
  </div>
</div>''', '''# RadarWall

Every building in the portfolio as a small fiber panel, every port a dot: the ghost-port radar's picture.

Provide: `.wall-card` > `.wall` (auto-fill columns of at least 150px) of `<div class="bld [live] [ghosty]">`, each a `<b>` name and `.dots` (eight per row) of `<span class="wd [state]">`, then the legend. Dot states: none (`wall-active`, in use), `free`, `held` (`wall-suspended`, before the scan judges it), `eligible` (a ghost: `orange`, pulsing), `living` (an orange ring: held, but the resident still lives there), `review` (`yellow`), `released` (a `green` ring). `live` marks the demo building with an `ink` border and `yellow` halo; `ghosty` outlines a building with a ghost in `orange`.

During a scan, buildings are revealed one by one over about 2.4 seconds: unrevealed ones fade (`.wall.scanning .bld.wait`), and the one being read gets a `blue` outline (`sweep`). That sweep is the console's one motion.
''')

C['DataTable'] = ('Operator', 280, 960, f'''
<div class="ds-pad">
  <div class="card fnd">
    <div class="fnd-h"><div class="tabs" role="tablist"><button class="on" role="tab" aria-selected="true">Release now<span class="n">39</span></button><button role="tab">Resident still there<span class="n">10</span></button><button role="tab">Needs review<span class="n">6</span></button></div><button class="btn green">{icon('check')}Release 39 ports</button></div>
    <div class="scroll"><table class="tbl"><thead><tr><th>Building</th><th>Flat</th><th>Account</th><th class="r">Owed</th><th>What Ejar says</th><th class="r">Port idle</th><th>Decision</th></tr></thead><tbody>
      <tr><td>Al Qirawan Building 40<span class="sub">Al Qirawan</span></td><td>Flat 21<span class="sub">P21</span></td><td class="ltr num">ACC-30225</td><td class="r nowrap">SAR 770</td><td>Lease ended 74 days ago</td><td class="r nowrap">74 days</td><td><span class="vd eligible">Release</span></td></tr>
      <tr><td>Al Aziziyah Building 30<span class="sub">Al Aziziyah</span></td><td>Flat 6<span class="sub">P6</span></td><td class="ltr num">ACC-30918</td><td class="r nowrap">SAR 930</td><td>Lease ended 72 days ago</td><td class="r nowrap">72 days</td><td><span class="vd released">Released</span></td></tr>
    </tbody></table></div>
  </div>
</div>''', '''# DataTable

A dense table of records with tabs above it and the bulk action beside them, as in the radar's findings and the console's request list.

Provide: optionally `.fnd-h` (`.tabs` of round tab buttons with a count in `.n`, and the bulk action), then a `.scroll` wrapper and `<table class="tbl">`. Headers are 13px `muted`; numbers and money align right (`.r`) and never wrap (`.nowrap`); ids are LTR in `num`; a cell's second line goes in `.sub`. Verdicts use `.vd` with the finding's state: `eligible` (`orange-ink`), `living` (`blue`), `review` (`caution-ink`), `released` (`green-ink`). Request rows are clickable; the selected one takes `yellow-soft`, and progress shows as a 70px `green` bar with "7/8".

Under 600px the account column hides (`hide-sm`) and cells tighten to 13px.
''')

C['SmsNotice'] = ('Operator', 226, 560, f'''
<div class="ds-pad">
  <div class="card sms"><h3>{icon('msg')}Message to the previous tenant</h3><p class="to ltr">+966 55 *** **19</p><p>Your Ejar lease for Flat 6, Al Narjis Building 14 has ended, so the fiber port has been released for the new resident. Your outstanding balance of SAR 438 stays on your account. Moved somewhere new? We can move your subscription there.</p></div>
</div>''', '''# SmsNotice

The text message the previous account holder receives when their port is released: shown to the operator exactly as sent.

Provide: `<div class="card sms">` with an `h3` (message icon and "Message to the previous tenant"), the masked number in `.to` (LTR), and the message. It is `note-ground` with a `note-line` border. The message always says three things: the lease ended according to Ejar, the balance stays on their account (with the amount), and the offer to move the subscription. Never show the new tenant's name.
''')

C['AgentLog'] = ('Operator', 410, 560, '''
<div class="ds-pad">
  <details class="card log" open><summary><span>AI agent log <span class="muted" style="font-family:var(--q-text);font-size:14px">(3)</span></span></summary>
    <ol>
      <li class="tool"><b>get_port_status()</b><pre>in:  {"unit_id":"U6"}
out: {"ok":true,"port_id":"P6","status":"held","account":{"account_id":"ACC-7781","balance_sar":438}}</pre></li>
      <li class="tool"><b>release_port()</b><pre>in:  {"unit_id":"U6","lease_id":"L-2026-3102"}
out: {"ok":true,"status":"reserved","previous_account_id":"ACC-7781","debt_retained_sar":438}</pre></li>
      <li class="note"><b>note</b><pre>No answer from the landlord app within 30s, so the demo approved automatically.</pre></li>
    </ol>
  </details>
</div>''', '''# AgentLog

Every tool call the AI agent made, with its input and output, so a judge can see the policy at work.

Provide: `<details class="card log">` with a `<summary>` (title and count) and an `<ol>` of `<li class="tool|note|escalation">`, each a `<b>` (the tool name with "()", or the entry type) and a `<pre>` (LTR, 11px, `in:` and `out:` lines of JSON). Notes and escalations print their name in `orange-ink`. It is closed by default; once opened it stays open as entries arrive.
''')

# ---------- write ----------
for name, (group, height, width, body, readme) in C.items():
    d = os.path.join(ROOT, 'components', name)
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'preview.html'), 'w').write(doc(group, height, body, width, f'{name}, preview'))
    open(os.path.join(d, 'README.md'), 'w').write(readme.strip() + '\n')

# ---------- assets: icons and logos as files (single ink, explicit colour) ----------
os.makedirs('/home/claude/qablak-ds/assets/Icons', exist_ok=True)
os.makedirs('/home/claude/qablak-ds/assets/Logos', exist_ok=True)
for name, (d, fill) in P.items():
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="{"#14202E" if fill else "none"}" stroke="{"none" if fill else "#14202E"}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">{d.replace("currentColor", "#14202E")}</svg>\n'
    open(f'/home/claude/qablak-ds/assets/Icons/{name}.svg', 'w').write(svg)
open('/home/claude/qablak-ds/assets/Logos/qablak-mark.svg', 'w').write(logo(False).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(' aria-hidden="true"', '') + '\n')
open('/home/claude/qablak-ds/assets/Logos/qablak-mark-on-yellow.svg', 'w').write(logo(True).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(' aria-hidden="true"', '') + '\n')
open('/home/claude/qablak-ds/assets/Logos/agent-face.svg', 'w').write(FACE.replace('<svg class="face" ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(' aria-hidden="true"', '') + '\n')
os.makedirs(os.path.join(ROOT, 'assets/Icons'), exist_ok=True)
os.makedirs(os.path.join(ROOT, 'assets/Logos'), exist_ok=True)
open(os.path.join(ROOT, 'assets/Icons/README.md'), 'w').write('''# Icons

Qablak's own stroke set: 24px grid, 1.9 stroke, round caps and joins, drawn in `ink` here. In the product they are inline SVG with `currentColor`, so they take the text colour of the button or tile they sit in; in an `<img>` they stay `ink`.

- `laptop.svg`, `phone.svg`: which device an app runs on (hub stations).
- `bolt.svg`, `drop.svg`, `fiber.svg`: electricity, water and home fiber on the Ejar services list; `fiber.svg` also marks fiber requests. These three are filled shapes.
- `check.svg`: done, approve, release. `refresh.svg`: start over. `grid.svg`: back to the demo hub.
- `shield.svg`: Nafath consent. `door.svg`: building access. `port.svg`: a fiber port.
- `radar.svg`: the ghost-port radar. `list.svg`: the requests list. `send.svg` (filled): send a chat message. `msg.svg`: a text message. `house.svg`: the Ejar portal mark tile.
''')
open(os.path.join(ROOT, 'assets/Logos/README.md'), 'w').write('''# Logos

The Qablak mark is a fiber connector seen end-on: a white ring with an `orange` core on a rounded square.

- `qablak-mark.svg`: the default, a `yellow` square with an `ink` ring. Use it on white, grey and `ink` grounds (app headers, the console sidebar, the tenant app).
- `qablak-mark-on-yellow.svg`: an `ink` square with a `yellow` ring, for the yellow field (the hub, the stage view), where the yellow square would disappear.
- `agent-face.svg`: the agent's 28px avatar beside its chat bubbles: a round `yellow` mark. Never use it as the logo.

The wordmark is set in type, not drawn: "Qablak" in Barlow Condensed 700 at 26px beside "قبلك" in Noto Kufi Arabic 700 at 19px, 10px after the mark.
''')
print(len(C), 'components written')
