# PlanButton

The way into the home plan from the tenant's home card, with what the plan found in one line.

Provide: `<button class="plan-btn [sent]">` below the strand, with `.pb-ic` (the Wi-Fi icon in `light` on a `night` tile), `.pb-t` (the title "Your home plan" and a sub-line) and `.pb-go` (the chevron, mirrored in Arabic). Show it once the lease is verified. The sub-line compares the router by the door with the best spot ("50% by the door, 95% in the living room"); once the tenant sends the plan, add `sent`: it turns green and reads "Sent to the technician, 95% coverage".
