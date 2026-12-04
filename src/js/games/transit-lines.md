# Notes for `transit-lines.js`

Longer notes moved out of CLAUDE.md. Read these before changing this file; keep them current.

## Transit Lines

minimalist metro-planning games (cream map, a river, stations as shapes). Drag from a station or a line's end handle to draw/extend; drag back over the last station to shorten; tap a colour dot twice to remove a line. Crossing the river uses a tunnel. Routing: BFS hop distance to each shape (`routesNow`); a passenger boards a line that has a station closer to their shape and gets off at the line's closest station (or delivers). Station overflow (>6 waiting) fills a 40 s ring = game over. Every 48 s pick 1 of 2 upgrades (line / train / bigger cars / tunnels). Best in `gregsnap_transitlines_v1`
