# Notes for `light-trails.js`

Longer notes moved out of CLAUDE.md. Read these before changing this file; keep them current.

## Light Trails

light-cycle arcade games (4 neon bikes; swipe for a direction, or tap the left/right half to turn). Grid steps at 15+ cells/s, faster each round. Bots score each move by flood-fill space (heads of other bikes count as blocked) + a little aggression toward where you're heading. Crashed trails fade and free their cells. Points = bikes that crashed before you (+2 for winning); 3 lives, lost when you don't win a round. Best in `gregsnap_lighttrails_v1`
