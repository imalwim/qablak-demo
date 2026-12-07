# Chat

The tenant's conversation with the Qablak agent: bubbles, the typing dots, suggested questions and the composer.

Provide, inside a `.screen.tn`: `.chat` (a `.day` label, then `.msg.agent` or `.msg.tenant` rows; an agent row starts with the 28px agent face and wraps its text in `.bub` with a `<time>`; add `cont` to an agent row that follows another so its face hides), `.typing` while the agent works, `.chips` with three or four buttons phrased as the tenant would ask, and `.composer` (a 44px pill input and the blue send button, mirrored in RTL).

Agent bubbles are `paper`, the tenant's own are `night` with white text, on `chat-ground`. A reply written by Claude adds `ai` to its row: a thin ring of `light` inside the bubble and a small "✦ Claude" before the time, so a judge can tell the model from the script. While Claude writes, the row streams in with a light caret (`.streaming`) and the dots turn light with "thinking" (`.typing.ai`). An agent message that offers the home plan carries a `.bub-card` button: `night`, a light Wi-Fi icon, "Open your home plan". The agent speaks Saudi Arabic in the first person, calls the tenant by first name and gives one fact per message. A message the tenant just sent shows at once at reduced opacity until the agent's copy arrives.
