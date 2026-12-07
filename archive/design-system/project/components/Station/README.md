# Station

One app on the hub's route: a connector tile on the cable and a card that says where the app runs, whether it is open now, and how to open it.

Provide: inside `.hub` > `.route` (with one `.cable` holding a `.pulse`), an `<ol class="stations">` of four `<li class="station [on]">`, in the order the request travels: Ejar portal, Tenant app, Landlord app, Operator console. Each holds `<span class="plug"><i></i></span>` and a `.st-card` with `.st-meta` (device icon and label, `.st-live` status), an `h3` app name in Reem Kufi, one line on who uses it, and `.st-act`: a light "Open" button for laptop apps, or a 112px QR code with "or open it here" for phone apps.

Add `on` while that app is open on any device: the plug's core lights `light` with `glow`, its border turns light and the status reads "Open now". Only the cable's light pulse moves on this screen. Under 700px the route turns vertical, the QR codes hide and the whole card becomes the link.
