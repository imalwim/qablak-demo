# ServiceRow

A service that moves with the lease (electricity, water, and now home fiber), with its state and, for fiber, the request box.

Provide: `<ul class="svc-list">` of `<li class="svc [done] [fiber] [ready]">`, each with `.svc-ic` (a 46px tile holding the service icon), `.svc-t` (name and one line) and `.svc-state`. `done` tints the tile `green-soft` and the state `green-ink`. The fiber row carries `.tag-new` and a `light` tile once the lease exists, then one of two boxes spanning the text column: `.fiber-box` (what happens, the consent checkbox, "Approve with Nafath") or, once sent, `.handoff` (a QR code to continue on the phone, the case number and its status pill, and a link to open the tenant app).

Before the lease is documented every row says "Available once documented". Fiber is the only row with a box: the others already work this way.
