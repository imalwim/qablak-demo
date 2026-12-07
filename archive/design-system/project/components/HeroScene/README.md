# HeroScene

The hub's opening: the wordmark lights up tile by tile in reading order, its ب's dot ignites, and a line of light runs down to the street, through the building's fiber cabinet and up the riser to one flat's window.

Provide: `.hub` > `.hero` with `.hero-art` holding the scene SVG (viewBox 1200 by 480: wordmark tiles as `.tl` with `--i` set to their reading order, `.kdot` and `.kglow` for the lit port, `.fiber` with `.fib-base`, `.fib` (pathLength 1) and `.fib-pulse`, the building's `.win` groups, `.riser`, `.cab`), then `.hero-copy` with the title and the side text and two large buttons.

The scene is live in the demo: windows take the state of each flat's port (`on` warm, `off` dark, `ghost` flickering violet, `res` blue), and the target flat (the request in flight, or the chosen scenario) is outlined in `light` until the internet is live, when it fills with light. A new request redraws the line to its flat. This is the page's one orchestrated motion, about four seconds, and it plays once; with reduced motion the end state shows at once.
