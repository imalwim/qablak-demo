<p align="center">
  <img src="docs/screens/01-story.jpg" alt="Qablak: the story page over a live map of Riyadh" width="100%">
</p>

<h1 align="center">قبلك · Qablak</h1>

<p align="center"><b>We know about the problem before you do.</b><br>
An AI agent for telecom operators that finds a customer's problem, fixes it, and tells them <i>before they call</i>.</p>

<p align="center">
  <a href="https://qablak-demo.vercel.app"><b>Live demo</b></a> ·
  <a href="https://qablak-demo.vercel.app/qablak-60s.mp4">60-second film</a> ·
  <a href="https://qablak-demo.vercel.app/#room">War room</a> ·
  <a href="https://qablak-demo.vercel.app/#model">The model</a> ·
  <a href="https://qablak-demo.vercel.app/#vision">Vision 2030</a>
</p>

<p align="center">
  <img alt="Telethon 2026" src="https://img.shields.io/badge/Telethon_2026-Track_2_·_Challenge_2.1-1f1b16?style=flat-square">
  <img alt="Live" src="https://img.shields.io/badge/demo-live-ffb23f?style=flat-square">
  <img alt="Model" src="https://img.shields.io/badge/model-98.8%25_cause_accuracy_(simulated)-955600?style=flat-square">
  <img alt="Stack" src="https://img.shields.io/badge/site-static,_no_build-554e44?style=flat-square">
</p>

<div dir="rtl" align="right">

**«نعرف بالمشكلة قبلك».** قبلك سوفتوير لشركات الاتصالات يتركّب داخل أنظمتها. يقرأ بيانات الشبكة اللي عند المشغّل أصلاً، ويلقى مشكلة العميل، ويحلها، ويعوّضه، ويرسل له رسالة **قبل ما يتصل**. أفضل مكالمة دعم هي اللي ما احتاجها العميل.

</div>

---

## The problem

Most customers never complain. When their service gets worse they put up with it quietly, then leave when the contract ends. Yet the operator already holds the data that shows the problem: session records, tower counters, plan profiles and alarms. Nobody joins it up per customer and acts on it.

- Network performance is the first driver of loyalty to an operator (Ericsson ConsumerLab, 2013).
- An agent-handled contact costs about **$13.50**, against **$1.84** for self-service (Gartner).
- Saudi Arabia finished the coverage stage: **71%** home fibre against a 48% target, and **1st of 159** on the ITU ICT Development Index 2026. The next question is the experience of each customer on that network.

## What Qablak does

One loop, for every subscriber and every tower, every minute:

```mermaid
flowchart LR
  subgraph OP["Operator data (already there)"]
    X[xDR sessions] --- P[PM tower counters] --- C[CRM · PCRF plan profile] --- O[OSS alarms] --- N[NWDAF analytics]
  end
  OP --> D1[Detect<br/>experience drops below<br/>its own normal]
  D1 --> D2[Diagnose<br/>Qablak model names the cause<br/>and everyone else affected]
  D2 --> D3[Decide<br/>action + risk + authority]
  D3 -->|low risk, reversible| A[Act on its own<br/>fix · compensate · message]
  D3 -->|touches the network| M[Ask a manager]
  M --> A
  A --> V[Verify<br/>experience is back]
```

| Does it alone | Needs a manager's approval |
|---|---|
| Low-risk actions that can be undone (re-applying a plan profile) | Any change to the network itself |
| Compensation under 10 GB | Larger compensation |
| Telling customers about a confirmed issue | Anything that touches customers who weren't affected |

The customer's data is used only to fix that customer's service. Patterns across customers are aggregated at tower level and anonymous, and the whole system runs inside the operator's environment.

## The demo

| | |
|:--:|:--:|
| <img src="docs/screens/02-war-room-agent.jpg" alt="War room: the agent works case 1"> | <img src="docs/screens/03-war-room-done.jpg" alt="War room: case closed, Khaled's phone shows the message"> |
| **War room, `/#room`.** Press `1` and the agent finds the fault on its own: detect, diagnose, decide, with the model's confidence. | **Case closed.** 174 subscribers fixed and compensated, 35 complaint calls that never happened, and Khaled's phone already has the message. |

<table>
<tr>
<td width="32%" align="center"><img src="docs/screens/04-khaled-phone.jpg" alt="Khaled's phone receives the message"></td>
<td>

**Khaled's phone, `/#phone`.** Scan the QR code in the war room with any phone and you become Khaled: the agent's messages arrive live on a real lock screen, and you can reply «شكراً», «المشكلة باقية» (the agent re-checks against his usual speed) or «أبي أكلم موظف» (it hands over to staff with the full context).

| Screen | What it shows |
|---|---|
| `/` Story | Khaled's morning on a live map of Riyadh, in five scroll steps |
| `/#room` War room | 211 towers, the agent's work orders, Khaled's phone, results |
| `/#how` How it works | The system diagram and the raw data the agent read |
| `/#model` Qablak model | Move any reading and watch the decision change, with its explanation |
| `/#vision` Vision 2030 | How Qablak lines up with Vision 2030 and CST's own measures |
| `/#phone` Khaled's phone | Any phone, live |

</td>
</tr>
</table>

### Three cases

1. **A customer's speed collapses.** After a plan renewal, Khaled's speed drops from 72 to 7 Mbps because his quality profile never updated. The agent finds 173 others with the same fault, fixes them in 7 minutes, adds 5 GB each and messages them. Nobody calls.
2. **Weak network at work.** Office-hours congestion in the Financial District. The agent counts the customers at risk of leaving and asks the network manager to approve extra capacity.
3. **Neighbourhood outage.** A fibre cut in Al-Narjis. One ticket instead of three alarms, a message with the cause and the expected return time, then a confirmation and 1 GB when service is back.

| Key | Action |
|---|---|
| `1` `2` `3` | Break something in the network. The agent has to find it on its own |
| `a` | Manager approves extra capacity (case 2) |
| `f` | Field team repairs the cable (case 3) |
| `d` | Show the data the agent read |
| Space · `r` | Pause time · reset everything, phones included |

## The Qablak model

<p align="center"><img src="docs/screens/06-model.jpg" alt="The Qablak model page" width="100%"></p>

A gradient-boosted decision model (scikit-learn `HistGradientBoostingClassifier`) reads **22 readings** from four operator systems and answers one question: *why did this subscriber's experience drop?* It chooses one of six causes, and fixed rules written by the operator decide the action and who may take it.

| | |
|---|---|
| Size | 630 trees (105 rounds × 6 causes), 740 KB |
| Training | 200,000 cases, about 20 seconds on a laptop CPU, no GPU |
| Speed | about 0.04 ms per decision, in the browser or inside the operator |
| Cause accuracy | **98.8%** on the test set, **98.1%** on a harder robustness set |
| Against hand-written rules | rules caught 60% of faults with 6.4% false alarms; the model caught 99.6% with 0.03% |
| Safety | a confidence gate sends any operator-fault decision under 90% to a person |

Every decision comes with its explanation computed from the model itself: each reading's contribution, how the confidence builds round by round, and the actual questions one tree asked.

> **Honest limits.** All numbers are on simulated data and are an upper bound; real accuracy is measured in a read-only phase with the operator. Wrong compensation rises about 20× when data drifts from training, which is why rollout starts with one action type and a compensation cap. Full details in the [model card](model/MODEL-CARD.md).

## Vision 2030 and the regulator

<p align="center"><img src="docs/screens/07-vision-2030.jpg" alt="Qablak and Vision 2030" width="100%"></p>

1. **The measure CST uses.** CST's Customer Experience Index (published for the first time in 2026) ranks operators on CSAT, NPS, CES and complaints escalated to CST per 100k subscriptions, which range from **2 to 231** between providers. The Customer Experience Award uses the same criteria. Qablak resolves the problem before it becomes a complaint.
2. **The rule.** CST's user-rights regulations require a fault to be fixed as soon as the provider discovers it or the user reports it, whichever comes first. Qablak makes sure discovery comes first.
3. **The national frame.** Vision goal 3.3.2, *growing the digital economy*, in an ICT market of SAR 199 bn (2025), and the National Strategy for Data & AI's push for real adoption, under the Personal Data Protection Law.

We state the limits too: there is no Vision KPI for telecom customer satisfaction, so the CX Index is the closest official measure. Sources and the numbers we chose *not* to cite are in [`docs/research/vision-2030.md`](docs/research/vision-2030.md).

## What is real and what is simulated

- **Real:** the agent's logic (it ignores normal fluctuation, detects from readings, diagnoses, decides by risk), the trained model running in your browser, the live phone link, and the street map of Riyadh (© OpenStreetMap).
- **Simulated:** the network (211 towers on real Riyadh neighbourhoods), 50,000 subscribers, the events, and the operator. *Sama Telecom* is fictional.
- **Results strip:** estimates with stated assumptions (20% of affected customers would call; 50% of at-risk customers stay after the fix).
- **Customer messages:** written by Claude when `ANTHROPIC_API_KEY` is set, otherwise from templates.

## Run it

```bash
# the site: static, no build step
cd site && python3 -m http.server 8080        # open http://localhost:8080

# the model: train, evaluate and serve the standalone demo
pip install scikit-learn pandas joblib
cd model && python3 train_eval.py && python3 serve.py   # http://localhost:8000

# the 60-second film (Remotion)
cd video && npm install && npm run dev
```

On Vercel the site deploys from `main` with no build. Optional environment variables are in [`.env.example`](.env.example): without them, messages use templates and phones sync between tabs of one browser.

## Repository

```
site/        the demo: story, war room, how it works, model, Vision 2030, phone
  agent.js     the agent: three cases, authority limits, compensation, messages, results
  sim.js       network simulation (211 towers, 50,000 subscribers)
  model.js     the trained model exported to plain JS · predict.js runs it · model-data.js its metrics
  app.js       the screens · bus.js war room ↔ phones · riyadh.js street map
api/         Vercel functions: pulse.js (device sync via Upstash Redis), ai.js (Claude for messages)
model/       data generator, training, evaluation, model card, standalone demo
video/       the 60-second film, made in Remotion
tools/       headless-Chrome test driver and the scripts that feed the film
docs/        how to run the demo on stage, research, screenshots
```

## Research

- [Vision 2030 alignment](docs/research/vision-2030.md): goals, regulator measures, what to cite and what not to (Arabic)
- [Competitors: proactive care agents](docs/research/competitors.md) with [notes](docs/research/competitors-notes/) (Arabic)
- [Running the demo on stage](docs/run-the-demo.md) (Arabic)

---

<p align="center">Built for <b>Telethon 2026</b> · Track 2: Facilitating Customer Service · Challenge 2.1</p>
