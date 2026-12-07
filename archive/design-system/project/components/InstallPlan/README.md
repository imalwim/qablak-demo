# InstallPlan

The technician's copy of the home plan, in the operator console's case detail once the tenant sends it.

Provide: `<div class="card iplan">` with a header (Wi-Fi icon, "Install plan", a green "Approved by the tenant" pill), the plan as an image (`.iplan-img`, drawn once per sent plan, compact: no cable, smaller labels), and `.iplan-dl`: router room, cable, expected coverage, mesh point when there is one, and the plan speed when the household was given. The agent logs the hand-off as `share_install_plan()`.
