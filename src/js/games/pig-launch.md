# Pig Launch

- **Physics:** `RIG` (top of the file): boxes + circles, SAT contacts with two points, sequential impulses with warm starting, 3 sub-steps a frame. `World.sleep` keeps towers frozen until a pig touches something, so nothing leans before the first shot. World units: 360 wide, ground y = 0, up is negative.
- **Materials:** `MAT` S straw (weak), W sticks, K brick (strong). Damage = impact speed x mass (`sim`'s hit callback), pigs hit 1.7x harder.
- **Pigs:** `a` Pip, `b` Tank (slam), `c` Triplets (split), `d` Rocket (boost), `e` Boom (explode; also goes off 0.9 s after landing).
- **Levels:** `PIGLV`. `p` = pigs in order, `t` = towers `[x, [[span, height, material, wolf (1, 2 = boss)], ...], wolf on the roof?]`.
- **Checking levels:** a bot fired random shots (angle -0.35..0.85 rad, 70-100% pull) 30 times per level: every level was won with 3 stars at least once, and every tower stands for 4 s with `sleep` off. Re-run something like it after changing masses, `G` or a level.
- Progress (stars) in `gregsnap_piglaunch_v1`. Re-skinned copies aim at their own word's picture (`AX.pic`).
