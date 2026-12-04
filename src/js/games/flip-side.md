# Notes for `flip-side.js`

Longer notes moved out of CLAUDE.md. Read these before changing this file; keep them current.

## Flip Side

Reversi / Othello in a 70s board-game box (sunburst, teal felt, wood rim, flip animation that ripples out from the placed disc). Vs computer EASY / NORMAL / HARD pills (alpha-beta depth 1/3/5 on a corner-weighted table + mobility; easy also plays a random move 40% of the time; saved with wins in `gregsnap_flipside_v1`) or online 1v1 via `turnMP('reversi')`: dark moves first, passes are worked out the same way on both phones inside `play()`
