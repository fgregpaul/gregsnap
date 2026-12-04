# Notes for `dune-strike.js`

Longer notes moved out of CLAUDE.md. Read these before changing this file; keep them current.

## Dune Strike (code notes)

First-person 5v5 shooter (see the game list). Flow-field bots, WebGL box world, own HUD; `Float64Array` for the Dijkstra fields (float32 rounding made `d > F[k]` skip nodes).

## Dune Strike

classic 5v5 bomb-defusal shooters (first-person, raw WebGL box world + CS-1.6-style amber HUD). Map *Dunes* is a 48x48 cell grid in `GR` (walls, low walls, crates with heights; A and B sites, mid, long, catwalk, tunnels). Founders attack and plant, Suits defend; first to 6 rounds, sides swap after 5. Buy menu (B / BUY in spawn) with original guns (P9, Tac-45, Hand Cannon, Buzz SMG, Viper, Lark, Kestrel AR, Falcon, Longshot), armour, kit, HE/flash/smoke. Recoil punch + spread, headshots, armour soak, money like the classics, dropped guns, bomb plant/defuse. Bots: Dijkstra flow fields (`field()`/`steer()`), T routes in `ROUTES`, CT holds in `HOLDS`, 3 difficulties. Phones: move stick left, drag right to aim, FIRE/JUMP/DUCK/R/swap buttons, light aim assist while firing. **Online** via GregNet (`mpKind: 'strike'`, up to 8 humans split across teams, bots fill to 5v5): host runs everything; clients move themselves, hit-test locally and send `hit`, host applies damage and sends 15 Hz `S` snapshots + reliable `E` event batches. `_dbg` test hook. The lobby opens on `click` (not pointerdown) so the rest of a phone tap can't land on Create
