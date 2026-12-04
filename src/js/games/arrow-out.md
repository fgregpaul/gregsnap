# Notes for `arrow-out.js`

Longer notes moved out of CLAUDE.md. Read these before changing this file; keep them current.

## Arrow Out

arrow-escape puzzles (Arrows – Puzzle Escape). Bent arrows (`gen(lvl)`, seeded): each piece is a snake of cells and leaves along its head's direction if the ray ahead is clear. Pieces are placed so each new one could leave past the earlier ones, so removing in reverse always works (checked levels 1-40 with a greedy solver). 3 hearts; level saved in `gregsnap_arrowout_v1`
