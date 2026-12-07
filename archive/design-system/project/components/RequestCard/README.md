# RequestCard

What a landlord sees when a tenant's fiber needs the telecom room: one card, one tap to approve.

Provide: `<article class="req">` with `.req-top` (a `light` fiber tile, the title, the time it arrived), one sentence that names the flat and the tenant without assuming gender ("New lease in Flat 6 for Khalid."), a `<dl>` of the lease number, the move-in day and who asked ("Qablak, for the tenant"), and `.req-act`: a 52px green "Approve" taking two thirds and a ghost "Decline". While the answer is on its way the approve button shows busy and both are disabled.

New requests also drop a banner at the top of the app (`.ll-banner`, a `night` band with a lit square) and buzz the phone once. Answered requests move to the "Earlier" list as a row with a pill.
