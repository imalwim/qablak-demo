# NafathPrompt

A simulated Nafath number match: the screen shows a number and the person picks the same one from three.

Provide: `.modal` (the dimmed overlay) > `.modal-box` with a title carrying `.sim`, one line of instruction, `.nf-num` (the number in `nafath-number`, `green-ink`), the instruction for the phone, `.nf-opts` with three 68px round buttons in random order, and a ghost "Cancel". A wrong pick shakes and outlines that button in `red`; the right one closes the prompt and sends the request. Escape closes it.

It is labelled simulated and borrows nothing of the real service's look.
