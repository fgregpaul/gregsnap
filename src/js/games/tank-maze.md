# Notes for `tank-maze.js`

Longer notes moved out of CLAUDE.md. Read these before changing this file; keep them current.

## Tank Maze

toy-tank party minigames (14x20 wooden table, maps are 180° symmetric, made from the mission number so they're the same every time; walls, cork blocks mines can break, holes). Shells bounce (1, or 0 for rockets, 2 for snipers), shells collide, max 5 of yours. Enemy types in `TYPES` (Rookie, Patrol, Rocket, Sapper mine layer, Burst, Sniper, Ace) by mission (`PLAN`, then random mixes). Bot aim tries ~50 angles through `sim()` (real bounce maths) and leads you; movers path with BFS, avoid mines and dodge shells. Touch: left half = stick, tap right half = aim + fire, MINE button. 3 lives, +1 every 5 missions. Save `gregsnap_tankmaze_v1`
