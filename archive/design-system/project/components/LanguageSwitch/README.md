# LanguageSwitch

A two-way segmented switch between Arabic and English that switches every screen of the demo at once.

Use it once per screen, in the header. It inherits the header's text colour for its border and the selected fill, so set `--seg-on` to the header's ground to keep the selected label readable: `--seg-on: var(--night)` on the hub and in the tenant app, `var(--slate)` in the landlord app.

Provide: `<div class="seg" role="group" aria-label="Language">` with two `<button>`s, each label wrapped in a `<span>`, `class="on"` and `aria-pressed="true"` on the current one. Labels are "عربي" and "EN" on wide screens and "ع" and "EN" in phone headers. Arabic comes first.
