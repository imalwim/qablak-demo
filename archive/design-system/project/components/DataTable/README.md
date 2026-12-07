# DataTable

A dense table of records with tabs above it and the bulk action beside them, as in the radar's findings and the console's request list.

Provide: optionally `.fnd-h` (`.tabs` of round tab buttons with a count in `.n`, and the bulk action), then a `.scroll` wrapper and `<table class="tbl">`. Headers are 13px `muted`; numbers and money align right (`.r`) and never wrap (`.nowrap`); ids are LTR in `num`; a cell's second line goes in `.sub`. Verdicts use `.vd` with the finding's state: `eligible` (`ghost-ink`), `living` (`blue`), `review` (`light-ink`), `released` (`green-ink`). Request rows are clickable; the selected one takes `light-soft`, and progress shows as a 70px `green` bar with "7/8".

Under 600px the account column hides (`hide-sm`) and cells tighten to 13px.
