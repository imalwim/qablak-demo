# HomePlan

The tenant's flat as a plan with live Wi-Fi coverage, where the router should go, and the numbers that prove it.

Ejar's unified lease records the unit type, floor, room types with counts and AC units, but no floor plan and no area. So the plan is approximate, matched to those rooms (and says so in `.pl-src`), until the tenant uploads a photo of the real plan, which Claude reads into rooms.

Provide, inside the tenant app's `.sheet`: `.sheet-h` (light Wi-Fi tile, title, flat), `.sheet-body` with `.pl-src`, `.pl-stage` (the canvas and a `.pl-hint` status strip under it), `.pl-legend`, `.pl-stats` (three tiles: coverage, cable from the fiber point, walls to the farthest room), `.pl-why` (one or two sentences), `.pl-act` (light "Find the best spot", ink "Send to the technician"), then SpeedAdvice and the upload section.

The canvas draws white rooms, the heatmap clipped to them and softened (`green` strong, `heat-good`, `heat-fair`, `red` weak, at 60% opacity), `night` walls (exterior thicker, doors as gaps, the front door with its swing), short room labels with a white halo, a dashed `light-ink` cable from the fiber point (the compact mark in miniature) to the router (`light` disc, `night` ring, Wi-Fi arcs) and, for large flats, a white mesh point. The router drags with a finger; coverage recomputes on every move.

The coverage tile turns `green-soft` at 90% or more, `light-soft` from 70%, `red-soft` below. "Find the best spot" shows the search: candidate spots appear as dots coloured by their score with "Trying 246 spots…", the router glides to the winner, the figure counts up, and a mesh point follows when one router is not enough.

Coverage is the share of the home with full-speed 5 GHz signal (at least -67 dBm), from distance and wall losses (8 dB a wall, 11 dB next to wet rooms). It is a model for the demo, and the copy never claims more.
