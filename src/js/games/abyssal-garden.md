# Notes for `abyssal-garden.js`

Longer notes moved out of CLAUDE.md. Read these before changing this file; keep them current.

## Abyssal Garden

**The world is Noniv's** (github.com/Noniv/abyssal-garden, MIT); in Dec 2026 the owner asked for it to be better, so it is now a remix. Keep the credit line in the menu, the licence at the top of the page and `abyssal/LICENSE`.

- **Source:** `abyssal/src/*.js` + `abyssal/template.html`, readable, joined by `node abyssal/build.js` into `abyssal.html` (no npm). CI checks it isn't stale. `game.js` is all ours; the others are Noniv's with our additions (grep `GregSnap`).
- **The game (`game.js`):** `BLOOMS` (in `quality.js`: x, z, colour, name) are seven sleeping flowers beside Noniv's scripted camera path. Swimming within 7.5 m wakes one (`wakeUp`): it opens and lights its area (`wk[i]` 0..1 goes to the shaders as `g.wk`, used by `glow()`). All seven bring in the star whale (`wk[7]`). 108 orbs follow the path and give a small push, stone rings (`LIFE.gates`) a big one. An arrow points to the nearest sleeping bloom. Progress: localStorage `abyssalGame`.
- **What we added to the world:** columns, plinths, crystals, stone rings (mesh ids 26-30, materials 6 and 7 in `W_SOLID`), blooms, jellyfish, orbs, whale (`W_LIFE`), coloured fish schools, a warm diver's light, deeper blue water. The whale circles at radius 24, y -9: wider hits the cliffs.
- **Volume:** the frame has its own AudioContext, so `level()` in `audio.js` multiplies the menu's Volume slider (`abyssalVol`, default 50) by GregSnap's own slider and mute (`parent.__gsVol`), 10 times a second. At the defaults the ambience sits around -41 dB RMS, a bit under GregSnap's game sounds (about -35); it used to be 17 dB louder and ignored the slider.
- **Phones:** Safari hides `deviceMemory`, so every iPhone used to land on plain Low. `POSH` (quality.js) = Low's small world plus anti-aliasing, soft shadows, finer light and a higher starting resolution; the dynamic resolution still drops it if a phone can't keep up. Tall screens get a wider lens (`TANH` in `resize()`), or you look down a tube.
- **NaN care:** with 4x MSAA, varyings are sampled slightly outside thin triangles, so clamp before `pow()` / `1 - v` (one NaN spreads through bloom).
- **The post (`makeAbyss`)** frames the page in an iframe (`.abyss`) that exists only while the post is current and the tab is visible (checked every 300 ms). `hold` + `quiet` (it has its own sound). Posted by @noniv.
- **Testing:** Chromium with `--enable-unsafe-webgpu --use-webgpu-adapter=swiftshader --enable-features=Vulkan --ignore-gpu-blocklist` renders it in software (~90 s to load, ~20 s a frame), so stop `requestAnimationFrame` after load and step by hand through `abyssal.html?debug` -> `window.__ab`. Canvas screenshots come out black there: render into your own texture and copy it back.
