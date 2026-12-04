# Notes for `blast-grid.js`

Longer notes moved out of CLAUDE.md. Read these before changing this file; keep them current.

## Blast Grid

bomb-maze party games (13x11 maze, you vs 3 bots RUBY/MOSS/SKY: little round critters with leaf sprouts). Tile-stepped movement, 2.4 s fuses, chain reactions, crates hide +BOMB / +FIRE / +SPEED. Bots: danger map from every bomb's blast (chains included), BFS to safety, only bomb when an escape exists. After 75 s blocks drop in a spiral. Win a round = +1, die = lose 1 of 3 hearts. Touch: floating stick + BOMB button. Best in `gregsnap_blastgrid_v1`
