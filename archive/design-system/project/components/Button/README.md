# Button

The one control for every action, in six fills that each mean something: light, ink, blue, green, ghost and line.

- **light** (`light`, `night` text 10.4:1): the main action on night surfaces and the one Qablak action on a screen: the hero's "Start on Ejar", a station's "Open", the plan's "Find the best spot". `lg` makes it 54px for the hero.
- **ink** (`night`, white text): a firm second action on light surfaces, such as "Send to the technician".
- **blue** (`blue`, white text): the step that commits on Ejar: "Document lease", "Approve with Nafath".
- **green** (`green-ink`, white text 5.3:1): a decision that frees or approves: the landlord's "Approve", "Release 39 ports", "Simulate: technician finishes the install".
- **ghost** (`paper` with a `line` border): the quiet alternative beside a primary, such as "Decline".
- **line** (transparent, border in `currentColor`): tools in bars and headers; it takes the bar's text colour (gypsum on night).
- **sm**: 36px tall, for headers. Everything else is 44px (`control-h`), the touch target.
- **busy**: keeps the button's size and swaps the label for a spinner while the agent works. **disabled**: a precondition is missing (consent unticked), never to hide an action.

Provide: `<button class="btn light|ink|blue|green|ghost|line [sm|lg] [busy]">`, an optional 18px icon from the Icons group before the label, and a label that starts with a verb, in sentence case. Keep the same verb through the flow: "Approve" leads to the toast "Approved. The agent carries on".

Don't put two filled buttons side by side unless they are light and ink (plan, then send) or green and ghost (approve or decline). Hovering a light button adds a soft ring of light.
