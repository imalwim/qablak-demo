# LeaseDocument

The documented lease as a document: a `slate` header with the lease number, nine facts, and a green "Documented" stamp.

Provide: `<section class="lease-doc">` with `<header><h2>Unified residential lease</h2><span class="num ltr">lease number</span></header>`, a `<dl>` of `<div><dt><dd></div>` cells (landlord, tenant, status, property, starts, ends, then the unit type and floor, the rooms on the lease in a `wide` cell, and the AC units: the fields of Ejar's unified lease that Qablak's home plan reads), then the stamp SVG (`.stamp`, two rings, the word and today's date). The stamp lands once with a short scale-in; the list keeps 150px clear at its end so the stamp never covers text.

Show only what the decision needs: never the rent. Dates read as words ("Thursday 3 December"); the lease number stays LTR in `num`.
