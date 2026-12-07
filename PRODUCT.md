# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Hackathon judges (Telethon 2026, Track 2: Facilitating Customer Service, Challenge 2.1)** watching a ~5-minute live demo on a big screen, some scanning a QR code to become Khalid on their own phones. Many come from customer service, not network engineering. They meet the product cold and must grasp it in seconds.
- **The people the product serves, as portrayed in the demo:** Khalid, a mobile subscriber in Riyadh whose service quietly got worse; the operator's network manager who approves bigger actions; the operator's care and operations teams.
- **First-time visitors** opening qablak-demo.vercel.app with no presenter: they must understand what Qablak is and where to go next without help.

## Product Purpose
Most customers never complain: they put up with worse service quietly and leave when the contract ends. The operator already has the data to see the problem first. Qablak is an AI agent for telecom operators that reads that data (session records, tower counters, the subscriber's plan profile, network alarms, aggregated 5G analytics), finds a customer's degraded experience against their own normal and their neighbours', finds the cause and everyone else affected, fixes it within clear limits, compensates the customer, messages them before they call, and checks the experience came back.

Three cases in the demo: a plan-profile fault after renewal (Khalid plus 173 others, fixed in 7 minutes, 5 GB each), weak network at the office in the Financial District (needs a manager's approval to add capacity), and a fibre cut in Al-Narjis (one ticket, outage message with cause and time, 1 GB on restore).

Success: a judge can repeat the idea in one sentence after the first screen ("they fixed it and told him before he called"), and a visitor can walk story → war room → how it works without getting lost.

## Positioning
The best customer service is the call that never has to happen. Vendors already detect and fix inside the network; Qablak closes the loop with the customer: it compensates the person who was affected, tells them, and confirms their problem is gone. It runs on data the operator already has and inside the operator's environment.

Limits are part of the product: low-risk actions that can be undone and compensation under 10 GB run on their own; any change to the network, larger compensation, or anything touching unaffected customers waits for a manager.

## Operating Context
- Live stage demo: laptop on a projector (story, then war room) plus phones that scan a QR code and receive Khalid's messages live through `api/pulse.js`. Venue Wi-Fi may block device-to-device traffic, so Khalid's phone inside the war room is the fallback.
- Arabic (Saudi) first, RTL.
- The network (211 towers on real Riyadh neighbourhoods), 50,000 subscribers, the events and the operator ("Sama Telecom") are simulated. The agent's logic is real. Customer messages come from Claude when `ANTHROPIC_API_KEY` is set, otherwise from templates.

## Capabilities and Constraints
- Static site in `site/` (`index.html`, `style.css`, `sim.js`, `samples.js`, `agent.js`, `app.js`, `bus.js`, `riyadh.js`), deployed on Vercel with `api/pulse.js` and `api/ai.js`.
- Views: story (`/`), war room (`/#room`), how it works (`/#how`), Khalid's phone (`/#phone`).
- Presenter keys: `1` `2` `3` break something in the network, `a` approve, `f` cable repaired, `d` data, Space pause, `r` reset. The keys only break the network; the agent finds the problem on its own.
- The results strip (calls avoided, customers kept, SAR protected, minutes to fix) is an estimate with stated assumptions: 20% of affected customers would call, 50% of at-risk customers stay after the fix.
- The old fibre-activation demo stays at `/fiber/`; its source is in `archive/web`.

## Brand Commitments
- Name: قبلك / Qablak. Tagline: «نعرف بالمشكلة قبلك».
- Look: see `DESIGN.md` (Riyadh on paper: a street map on warm beige, towers as ink dots, one amber signal for the agent acting).
- No real operator logos (stc, Mobily, Zain). The operator in the demo is fictional.

## Evidence on Hand
- Up to 99.6% of churners never filed a network complaint (Hong Kong operator with Lynx Analytics; vendor-partnered, date unconfirmed).
- Saudi CST user-rights regulation: repair starts when the provider discovers the fault or is told of it, whichever is first; an SMS with ticket number, expected repair time and settlement; no charges during outages.
- Zain KSA's commercial chief (July 2026): the aim is to avoid customer care altogether by predicting faults before customers call.
- Competitor research with sources: `reports/` and `research_notes/`.
- All people, subscribers, towers and numbers in the demo are fictional. No real partnerships, pilots or testimonials exist; do not invent any.

## Product Principles
1. The customer is the hero, not the network: start from Khalid's phone; network detail lives behind "how it works".
2. One loop, closed: detect, diagnose, decide, act, verify. If the customer says the problem persists, the agent checks again or hands over to a person with the full case.
3. A person decides the big things: the limits are visible, not hidden.
4. Privacy by default: a customer's data is used only to fix that customer's service; patterns across customers are aggregated and anonymous; messages are service notices, not marketing.
5. Honest numbers: estimates are labelled as estimates, with their assumptions on screen.
6. The stage cannot fail: every live step has an on-screen fallback.
