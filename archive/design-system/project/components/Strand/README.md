# Strand

Five milestones on one fiber, from the lease to working internet: the first thing a tenant reads.

Provide: `<section class="tn-home [live]">` with `.where` (home and building), an `h2` headline, a `.sub` line, and `<ol class="strand">` of exactly five `<li>`s: Lease, Port, Landlord, Visit, Live (العقد، المنفذ، المالك، الفني، شغال). Each `<li>` gets `done`, `active`, `blocked` or nothing, and holds `<span class="dot">` with the check icon inside (shown only when done).

The fiber between two milestones lights `light` as soon as the later one starts; a done dot is a `green-ink` tile with a white check; the active dot is `night` ringed in `light` and glows; a blocked one is `red`. Dots are rounded squares, like ports. When the internet is live, add `live` to the card: it turns `green-soft` and the headline `green-ink`.

Headlines, in order of precedence: live, with a person, visit booked (with the date and window), waiting for the landlord, getting the port ready, request received.
