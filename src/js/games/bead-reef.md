# Notes for `bead-reef.js`

Longer notes moved out of CLAUDE.md. Read these before changing this file; keep them current.

## Bead Reef

marble chain shooters (a clam in the middle of an underwater spiral shoots beads at a chain rolling toward a whirlpool). Path is built in `layout()` (elliptical spiral resampled every 2px); bead positions `s` are in bead diameters along it, so resizes are safe. Only the back bead moves; the push loop shoves everything touching it. Gaps whose two end beads match pull the front part back (magnet, `mag` carries the combo). Insert ahead/behind by the side the shot hit. Reefs get longer, faster and gain colours (4, then 5 from reef 3, 6 from reef 6). Best in `gregsnap_beadreef_v1`
