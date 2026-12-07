# FiberPanel

A building's fiber distribution box: one ring per flat, coloured by the fiber code, with its legend.

Provide: `<div class="panel">` (on `night`, four per row) of `<div class="port active|free|held|reserved [focus]">`, each `<span class="ring"><span class="core"></span></span>` and the flat's label, followed by `<ul class="legend">` with all four states. `focus` underlines the flat the request is about. In use is a `blue-night` core, held a `ghost-night` ring and core that flicker, free a dashed empty core, reserved `light` with `glow`.

The held-to-reserved change is the demo's key moment: the violet ghost (`ghost-night`, flickering) becomes a port glowing `light`, over 0.4s, and nothing else on the panel moves. In-use cores are `blue-night`.
