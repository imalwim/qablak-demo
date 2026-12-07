# Pill

A short status label: blue in progress, green done, light waiting, red needs a person.

- default (`blue` on `blue-soft`): processing.
- `scheduled`, `online`, `approved`, `auto_approved`, `done` (`green-ink` on `green-soft`): it worked.
- `pending` (`light-ink` on `light-soft`): waiting on someone.
- `needs_review`, `declined`, `blocked` (`red-ink` on `red-soft`): a person takes over.

Provide: `<span class="pill [state]">` with two to four words. The class names match the case and approval states in the data, so render the state as the class. Related tags: `.sim` marks every simulated third-party screen ("simulated", "محاكاة"), and `.tag-new` marks the one new service on the Ejar list. Never colour a pill for decoration.
