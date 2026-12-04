# Notes for `batch-5j-blockblast-ttt-summit-circlebeat-aimlab.js`

Longer notes moved out of CLAUDE.md. Read these before changing this file; keep them current.

## Summit

Celeste. Movement (`SUM`) copies Celeste's Player.cs numbers (run/accel, variable-height jump, half gravity at the apex, coyote time, jump + dash buffering, wall jump/slide, 8-way dash with freeze, super jump, hyper/wavedash, wallbounce, corner correction), scaled by `P` so the jump stays ~2.3 tiles and the 12 rooms still fit; all 12 levels re-checked beatable with a search solver after the change. Jump/dash taps are kept until a physics step uses them (they used to be dropped on frames with no step, e.g. on 120 Hz phones)
