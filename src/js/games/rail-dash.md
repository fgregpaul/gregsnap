# Notes for `rail-dash.js`

Longer notes moved out of CLAUDE.md. Read these before changing this file; keep them current.

## Rail Dash

Subway Surfers, drawn like Moto Seasons' winter but in 3D: a software pixel buffer (Moto's helpers + 3x5 font copied in), sky/mountains/aurora cached per size, ground projected row by row like Mode 7 (rails, sleepers, ballast, snow, dithered fog), trains/barriers rasterised as quads (`poly`, snowy roofs, lit windows, headlights), scenery placed by hashing the distance (pines, lamps, snowmen, cabins, GREG JCT sign; nothing stored) and drawn as scaled pixel sprites (`blitS`), pixel runner in a beanie and puffer (4 run frames, jump, roll via `blitR`), guard + husky, snowfall streaming with speed. Pixel title / game-over windows (`noVeil`). Swipe to switch/jump/roll, ramps onto train roofs, coins, magnet and super jump; a side bump brings the guard, a second gets you caught. Never more than 2 tracks blocked by trains at once. Best in `gregsnap_raildash_v1`
