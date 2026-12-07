# Tracker

Every step the agent takes on a request, in order, each with its state and one line of what happened.

Provide: `<ol class="steps">` of `<li class="step pending|active|done|blocked|skipped">`, each with `.step-ic` (its number, a check when done, "!" when blocked, "–" when skipped), `.step-t` (the step name and `.step-s` state word) and, once something happened, `.step-d`. The eight steps are fixed: lease verified, port checked, previous lease confirmed ended, port released, previous tenant notified, landlord approves building access, technician booked, internet live.

The spine turns `green` under done steps; the active step's ring pulses `light-2`; a blocked step is `red`. Step icons are rounded squares. Details state the fact and its consequence in one line, with amounts and ids exact ("The SAR 438 balance stays with its owner").
