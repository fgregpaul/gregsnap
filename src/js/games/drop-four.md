# Notes for `drop-four.js`

Longer notes moved out of CLAUDE.md. Read these before changing this file; keep them current.

## Drop Four

Connect Four. The hand-made one (`makeFour(SKINS.park, { mp: true, park: true })`) is set in an autumn park (`parkArt`: cached park background with a stone chess table, oak board drawn over the discs with see-through holes, falling leaves, pigeons, green park sign) and has its own title card with two boxes, Play Computer / Play A Friend (online 1v1 via `turnMP`). Generated ones keep the old look but also have online 1v1 (`makeFour(sk, { mp: true })`, same `four` lobby kind). Computer difficulty EASY / NORMAL / HARD pills on the start and game-over screens (`diffBox`/`diffTap`, saved in `gregsnap_four_v1`, default NORMAL): hard = the old 5-ply search, normal = 1-2 ply with noise, easy = 1 ply + a random column a third of the time
