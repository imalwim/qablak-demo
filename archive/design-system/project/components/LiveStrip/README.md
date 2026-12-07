# LiveStrip

The request in flight, on the hub: its number, where it is now in plain words, eight step bars, and how fast the port was released.

Provide: `<section class="hub-live">` with `.hl-id` (case number in `num`, tenant and flat), `.hl-now` (the tenant-facing headline in bold, then `.hl-dots` with one `<i>` per tracker step carrying its state: `done`, `skipped`, `active`, `blocked`), and `.hl-time` (label and value). With no request yet, show `<p class="hl-empty">` with one line: "The first request shows up here the moment it’s made on Ejar."

It sits on the night field as a translucent `night-2` band, with `light` for the case number; done bars are `green`, the active bar breathes in `light`, a blocked one turns `red`.
