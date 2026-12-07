# SpeedAdvice

The speed that suits the household, with its reasons: people and usage decide speed, while floor area decides coverage, which is the plan's job.

Provide, in a `.pl-sec`: the title, `.pl-note` with that one rule, `.pl-q` "How many people live there?" (`.pills` of four ranges), `.pl-q` "What do you use most?" (`.pills.wrap` of four toggles with `aria-pressed`), then `.tier`: a `night` card with the figure in `light` (`tier` style) and its unit, the reason ("At peak you use about 124 Mbps; we double it for headroom"), `.tier-bars` (one light bar per use, its Mbps at the end), `.tier-game` (a 100 GB game download on this plan and on 100 Mbps) and `.tier-foot` ("Illustrative speeds; prices depend on the operator").

The advice is honest on purpose: most families land on 300 Mbps, and the card says when 1 Gbps would not make a difference. Never quote a price.
