# Notes for `greg-kart.js`

Longer notes moved out of CLAUDE.md. Read these before changing this file; keep them current.

## Greg Kart

16-bit kart racers (Mode 7 style faux 3D: floor texture projected per scanline into a low-res buffer, billboard sprites). 4 seasonal tracks in `TRACKS` (Greg Circuit / Sunny Bay / Maple Hollow / Frost Peak with ice), defaults to the real season. **Online races** via GregNet (`mpKind: 'kart'`, VS FRIENDS on the title screen, up to 6 racers, bots fill the grid, extra players watch): every phone drives its own kart and sends it at 20 Hz (`{k:'p'}`); the host drives the bots and sends all karts back (`{k:'S'}`); remote karts are marked `rem` and smoothed by `follow()`. Paper balls / oil slicks go through `addHaz()` (host numbers them, `hz`/`rm`; a client that gets hit sends `hh`). Trees are placed with a seeded RNG so every phone has the same ones. Host: REMATCH, or LOBBY to go back (and change track). **Menus are SNES-style pixel art** drawn into a low-res canvas (`drawMenu` → `menuTitle` / `menuResults`, hit boxes in `this.mb`, keyboard via `menuKey`): title has a track picker window and two buttons, VS BOTS and VS FRIENDS; nothing else starts a race. On phones the menu is shifted left of the like/comment rail (`railW()`)
