# Notes for `corner-pocket.js`

Longer notes moved out of CLAUDE.md. Read these before changing this file; keep them current.

## Corner Pocket

8-ball pool in an art-deco pool hall (blue felt, brass pockets). Drag on the table to aim (ghost ball + object-ball line, red X on an illegal first ball), drag the power bar and let go. Ball in hand after fouls (drag the cue ball). Rules: groups decided by the first legal pot after the break, wrong ball first / no rail / scratch = foul, 8 early or scratch on the 8 = loss. Computer EASY / NORMAL / HARD (ghost-ball shot search over every legal ball and pocket with clear-path checks, speed from the friction formula, angle noise by level; tries 40 spots with ball in hand). **Online 1v1** via `turnMP('pool')`: physics are fixed 1/240 s steps with only + - * / and sqrt, so a shot `{x, y, vx, vy}` plays out identically on both phones; `ffMP()` finishes a still-rolling shot instantly if the next move arrives early. The rack order comes from the host (`mpSetup`). Checked in sync over 8 online shots. Save `gregsnap_cornerpocket_v1`
