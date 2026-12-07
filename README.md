# Qablak | قبلك

**We know about the problem before you do.** Telethon 2026, Track 2: Facilitating Customer Service (Challenge 2.1).

Most customers never complain. When their service gets worse they put up with it quietly, then leave when the contract ends. The operator usually has the data to see the problem first. Qablak is an AI agent for telecom operators that reads that data, finds a customer's problem, fixes it within clear limits, compensates them, and messages them **before they call**.

**Live demo:** https://qablak-demo.vercel.app

> **Team:** read [QABLAK-TEAM-README.md](QABLAK-TEAM-README.md) first (Arabic). It has everything: the idea, the demo, competitors, Saudi regulation, what we decided, judge Q&A and the pitch order.

## How it works

The agent reads data the operator already has, every minute, for every subscriber and tower:

| Source | What it is | How often |
|---|---|---|
| xDR | Data session records per subscriber | Real time |
| PM counters | Tower performance counters | Every 15 min |
| CRM · PCRF | Subscriber profile and plan settings | On every change |
| OSS alarms | Network alarms | Real time |
| NWDAF | 5G network analytics, aggregated and anonymous | Daily |

Then it runs one loop:

1. **Detect:** a customer's experience drops below their own normal and their neighbours'.
2. **Diagnose:** it links the sources, finds the cause, and finds everyone else affected.
3. **Decide:** it picks an action and weighs its risk.
4. **Act:** it fixes, compensates and tells the customer what happened.
5. **Verify:** it checks the customer's experience is back to normal.

### Limits on what it does alone

| Does it alone | Needs a manager's approval |
|---|---|
| Low-risk actions that can be undone (re-applying a plan profile) | Any change to the network itself |
| Compensation under 10 GB | Larger compensation |
| Telling customers about a confirmed issue | Anything that touches customers who weren't affected |

The customer's data is used only to fix that customer's service. Patterns across customers are aggregated and anonymous.

## The demo

| Screen | Device | What it shows |
|---|---|---|
| `/` Story | Laptop or big screen | Khalid's lock screen: he didn't complain, the operator had the data, the message reached him first, then the three cases |
| `/#room` War room | Laptop | Map of 211 Riyadh towers, the agent's steps, Khalid's phone, results strip, controls and a QR code for phones |
| `/#how` How it works | Laptop | The system diagram and samples of the data the agent read |
| `/#model` Model accuracy | Laptop or phone | Change a subscriber's readings and see the trained decision model's cause, confidence and action live in the browser, with its accuracy tables (simulated data, an upper bound) |
| `/#phone` Khalid's phone | Any phone | Scan the war-room QR: the agent's messages arrive live and you can reply |

### Three cases

1. **A customer's speed collapses.** After a plan renewal, Khalid's speed drops from 72 to 7 Mbps because his quality profile didn't update. The agent finds 173 others with the same fault, fixes it in 7 minutes, adds 5 GB each, and messages them. Nobody calls.
2. **Weak network at work.** Office-hours congestion in the Financial District for two weeks. The agent counts the customers at risk of leaving and asks a network manager to approve extra capacity, then tells affected customers.
3. **Neighbourhood outage.** A fibre cut in Al-Narjis. The agent opens one ticket instead of three alarms, tells affected customers the cause and expected return, then confirms when service is back and adds 1 GB.

### Controls (war room)

| Key | Action |
|---|---|
| `1` `2` `3` | Break something in the network. The agent has to find it on its own |
| `a` | Manager approves extra capacity (case 2) |
| `f` | Field team repairs the cable (case 3) |
| `d` | Show the data the agent read for the current case |
| Space | Pause time |
| `r` | Reset everything, phones included |

### What is simulated

- **Simulated:** the network (211 towers on real Riyadh neighbourhoods), 50,000 subscribers, the events, and the operator ("Sama Telecom" is fictional).
- **Real:** the agent's logic. It ignores normal fluctuation, detects from readings, diagnoses, and decides by risk rules.
- **Results strip:** estimates with stated assumptions (20% of affected customers would call; 50% of at-risk customers stay after the fix).
- **Customer messages:** written by Claude when `ANTHROPIC_API_KEY` is set on Vercel, otherwise from templates.

## Code

```
site/index.html   page
site/style.css    styles
site/sim.js       network simulation
site/samples.js   data samples
site/agent.js     the agent: three cases, limits, compensation, messages, results
site/model.js     the decision model, exported from scikit-learn (loaded only on #model and in the room)
site/predict.js   QModel.decide(readings) in the browser · site/model-data.js accuracy summary and test cases
model/            generator, training and evaluation code for the decision model (python3 model/serve.py)
site/app.js       screens: story, war room, how it works, phone
site/bus.js       messages between the war room and phones
site/riyadh.js    Riyadh street map
api/pulse.js      Vercel: message box between devices in Upstash Redis
api/ai.js         Vercel: Claude via the Anthropic API
archive/          earlier versions: v2 server and pages, old design system and brand
DESIGN.md         the v6 look
PRODUCT.md        who it's for, what it does, product principles
docs/demo-v6.md   how to run the demo on stage (Arabic)
```

Edit in `site/` and push to `main`; Vercel deploys automatically, with no build step. Environment variables are listed in [`.env.example`](.env.example); the site runs without them, but then messages use templates and phones sync only between tabs of the same browser.

## Research

- [Competitor analysis](reports/منافسو%20قبلك%20الوكيل%20الاستباقي.md) (Arabic), with notes in [`research_notes/`](research_notes/).

## Earlier idea

Before v6, Qablak linked home-fibre activation to the Ejar lease. That demo and its docs were removed; they are in the git history before this version.

---

## بالعربي

**«نعرف بالمشكلة قبلك».** وكيل ذكي لشركات الاتصالات يقرأ بيانات الشبكة اللي عند المشغّل أصلاً، ويلقى مشكلة العميل، ويحلها، ويعوّضه، ويرسل له رسالة قبل ما يتصل.

- **الموقع:** https://qablak-demo.vercel.app
- **للفريق:** كل التفاصيل في [QABLAK-TEAM-README.md](QABLAK-TEAM-README.md).
- **الفكرة القديمة (الألياف وإيجار):** انشالت، وموجودة في سجل git.
