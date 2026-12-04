# Notes for `jade-pairs.js`

Longer notes moved out of CLAUDE.md. Read these before changing this file; keep them current.

## Jade Pairs

mahjong solitaire (Vita Mahjong): big easy-to-read tiles, 26 drawn faces, blocked tiles shaded. Layouts in half-tile units (`shape(lvl)`), `deal()` assigns faces by removing random free pairs so every deal is solvable; Shuffle re-deals the remaining tiles and lays them out flat if they can't be dealt where they are. Hint / Shuffle / Restart. Level in `gregsnap_jadepairs_v1`
