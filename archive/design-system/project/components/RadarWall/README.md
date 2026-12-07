# RadarWall

Every building in the portfolio as a small fiber panel, every port a dot: the ghost-port radar's picture.

Provide: `.wall-card` > `.wall` (auto-fill columns of at least 150px) of `<div class="bld [live] [ghosty]">`, each a `<b>` name and `.dots` (eight per row) of `<span class="wd [state]">`, then the legend. The wall sits on `night`; dots are rounded squares. Dot states: none (`blue-night`, in use), `free` (dashed), `held` (slate, before the scan judges it), `eligible` (a ghost: `ghost-night`, pulsing), `living` (a ghost ring: held, but the resident still lives there), `review` (`light`), `released` (a `green` ring). `live` marks the demo building with a `light` border; `ghosty` outlines a building with a ghost in `ghost-night`.

During a scan, buildings are revealed one by one over about 2.4 seconds: unrevealed ones fade (`.wall.scanning .bld.wait`), and the one being read gets a `blue-night` outline (`sweep`). That sweep is the console's one motion.
