# AgentLog

Every tool call the AI agent made, with its input and output, so a judge can see the policy at work.

Provide: `<details class="card log">` with a `<summary>` (title and count) and an `<ol>` of `<li class="tool|note|escalation">`, each a `<b>` (the tool name with "()", or the entry type) and a `<pre>` (LTR, 11px, `in:` and `out:` lines of JSON). Notes and escalations print their name in `red-ink`. It is closed by default; once opened it stays open as entries arrive.
