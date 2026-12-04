# Notes for `abyssal-garden.js`

Longer notes moved out of CLAUDE.md. Read these before changing this file; keep them current.

## Abyssal Garden

**not ours**: Noniv's WebGPU underwater world (github.com/Noniv/abyssal-garden, MIT). Pure swim, no goal. The scene is `abyssal.html` (MIT license at its top; our only changes: no landscape rotation/fullscreen on phones, author's GitHub/Ko-fi buttons swapped for a small credit line, friendlier no-WebGPU message). `makeAbyss` just frames it in an iframe (`.abyss`) that exists only while the post is current and the tab is visible (checked every 300 ms), so it never runs or holds GPU memory off-screen. `hold` + `quiet` (it has its own sound). Posted by @noniv. Keep the credit and license if you touch it
