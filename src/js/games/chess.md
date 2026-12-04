# Notes for `chess.js`

Longer notes moved out of CLAUDE.md. Read these before changing this file; keep them current.

## Chess

chess vs Stockfish 11 with a chess.com-style bot Elo slider (250 to MAX, saved in localStorage). This Stockfish build has no UCI_Elo, so `eloPlan()` sets search depth + MultiPV by Elo and `choose()` picks among Stockfish's candidate moves (softmax by score, plus occasional slips at low Elo); MAX = plain best move. Hints are full-strength Stockfish; eval bar. **Online 1v1** via GregNet (`vs friend` button; `mpKind: 'chess'`): host + first joiner play, colours random then swapped each rematch, extra players watch. Black sees the board turned around (`flip`, `vr()/vq()` map logical squares to screen squares). Moves are `{t:'mv', n: ply, fr,fc,tr,tc,p}`; the host checks them and relays. Resign / rematch (host) / lobby buttons replace hint/undo online. One game with 6 switchable arenas in `ARENAS` (arrows up top, saved in localStorage, defaults by season): Walnut Club (flat classic), Doodle (the old Doodle Chess notebook), Pixel Dungeon, Haunted Hollow, Frostbite Village (Christmas pixel art), Neon Grid. Pixel arenas draw the board at 1/3 res and pixelate the piece silhouettes
