# Field

A labelled input, select or read-only value, the building block of the Ejar lease form.

Provide: `<label class="field"><span>Label</span><input|select></label>`; for a value the person cannot change, `<div class="field"><span>Label</span><span class="ro">value</span></div>` (dashed border on `#F6F7F5`). Inputs are 46px tall with 16px text so phones don't zoom; focus turns the border `blue` with a `blue-soft` halo.

Labels are short nouns in sentence case ("Tenant name"), and a hint goes in brackets only when it names the real-world moment ("Lease start (move-in day)"). Lay fields out two per row on laptops and one per row under 600px.
