# Notes for `mole-mortar.js`

Longer notes moved out of CLAUDE.md. Read these before changing this file; keep them current.

## Mole Mortar

worm-artillery games: 3 moles in red or blue helmets per side on a destructible island (heightmap `HT`, 2-unit columns; craters carve each column down to the blast circle). Bazooka (wind, explodes on contact) or grenade (bounces off the slope normal, 3 s fuse). Knockback, fall damage, drowning, 30 s turns, 110-unit walk budget. Wind per turn from `windOf(turnNo)` (seeded). Computer EASY / NORMAL / HARD simulates every angle/power for both weapons against the current terrain and picks the shot landing nearest an enemy (penalising self/team splash), plus noise. **Online 1v1** via `turnMP('mortar')`: the island and wind come from the host's seed, the world sim is fixed 1/120 s with only + - * / and sqrt, and a turn is `{u, x, k:'fire'|'pass', vx, vy, wp}`; the timer runs out into a `pass`. `ffMP()` like Corner Pocket. Checked in sync over 8 online turns. Phones: ◀ ▶ walk buttons, weapon button, drag from anywhere to aim (power = drag length), let go to fire
