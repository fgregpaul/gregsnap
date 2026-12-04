# Notes for `storm-isle.js`

Longer notes moved out of CLAUDE.md. Read these before changing this file; keep them current.

## Storm Isle (code notes)

Top-down battle royale (50 players on a 7200-unit island, `NPLAY`; bots fill the rest). **Teams:** `MODE` = team size (Solo/Duos/Trios/Squads, picked on the title screen, saved in `gregsnap_royale_mode`, sent to clients in the start data). Every entry in the player list gets `team = floor(index / MODE)`, humans first, so friends in a lobby share a team. No friendly fire (bullets, pickaxe, rocket splash). In team modes 0 HP = knocked (`down`, crawl, bleed 3 HP/s) until a standing teammate revives (`reviving`, `revP`, 4.5s; clients send `rv`) or the whole team is down (`teamCheck` → `tx` to clients, `v` to the winners). Bots follow their team's human (or first bot), drop with them, revive downed mates and help teammates under fire. Guns are drawn by `gunShape()` (one silhouette per gun, also used in-hand with `GRIPS`); the Rocket Launcher's splash is `explode()`. The island is generated from a seed with deterministic maths only (integer hashing, `Math.sqrt`, hand-rasterised roads; no `Math.pow/hypot/sin` or canvas reads in anything that decides layout) so every phone builds the same map; `worldSum` is compared on join. The host simulates bots, storm, loot and damage; clients move themselves, send actions (`f` fire, `w` swing, `c` chest, `p` pick, `b` build...) and get 15 Hz snapshots plus reliable event batches (`E`). `_dbg` on the game object is a test hook.

## Storm Isle

Fortnite (top-down 2D battle royale: Sky Barge drop, 14 named towns on a big island, chests, 6 guns in 5 rarities incl. a rocket launcher, wall building, shrinking storm, 50 players in Solo/Duos/Trios/Squads with knock + revive and bot teams; phones: floating move stick on the left + a fixed aim circle bottom-right (`aimGeom()`; push past the dashed ring to shoot); online lobbies with friends via GregNet)
