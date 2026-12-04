# Notes for `cat-chute.js`

Longer notes moved out of CLAUDE.md. Read these before changing this file; keep them current.

## Cat Chute

Drop the Cat (slide colour-matched cat blocks out through chutes, against the clock). Levels are generated backwards (`gen(lvl)`, seeded by level): each cat is slid *in* through its chute, so reversing the order always solves it, and since sliding is reversible a level can never get stuck. Level saved in `gregsnap_catchute_v1`
