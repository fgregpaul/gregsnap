  /* ----- Deep Dig: a cave-diver roguelite. Every level is 4x4 rooms stitched with a guaranteed way down; whip snakes, bomb
     through dirt, throw ropes up cliffs, grab gold, find the door. Falls hurt, spikes hurt more. ----- */
  function makeDig(sk) {
    const KEY = 'deepdig', MW = 40, MH = 32, F = s => QG.F(s, '"Courier New",monospace', 900);
    const ZONES = [{ n: 'MINES', d: '#7a5233', d2: '#5e3d24', sp: '#9a6b44', bg: '#1e130c', bg2: '#2a1b11', br: '#3b3b44' }, { n: 'JUNGLE', d: '#3f6a2c', d2: '#2c4d1e', sp: '#6a9a3a', bg: '#0e1a0c', bg2: '#16261a', br: '#3a3a30' }, { n: 'ICE CAVES', d: '#7aa8c8', d2: '#5a88a8', sp: '#c8e8ff', bg: '#0c1622', bg2: '#132236', br: '#3a4458' }, { n: 'MAGMA', d: '#6a2e24', d2: '#4a1e18', sp: '#e8603a', bg: '#1a0806', bg2: '#2a0e0a', br: '#2a2228' }];
    const SOLID = t => t === 1 || t === 2 || t === 4 || t === 7, CLIMB = t => t === 3 || t === 8;
    const sv = QG.load(KEY, { best: 0, deep: 0 });
    return Object.assign({
      sk, hold: true, title: 'Deep Dig', how: 'Drag left side to move/climb. JUMP, WHIP, BOMB, ROPE. Stomp or whip critters, find the door. Long falls hurt!', fsAspect: 0.62,
      state: 'ready', score: 0, best: sv.best, dead: 0, shake: 0, flash: 0, floats: [], rec: sv,
      map: null, dirm: null, lvl: 1, P: null, en: [], items: [], bombs: [], arrows: [], fx: [], cam: [0, 0], keys: new Set(), mv: null, held: {}, clearT: 0, banner: 0, rng: Math.random,
      zone() { return ZONES[Math.min(3, Math.floor((this.lvl - 1) / 3))]; },
      T(x, y) { return x < 0 || y < 0 || x >= MW || y >= MH ? 2 : this.map[y * MW + x]; },
      S(x, y, v) { if (x > 0 && y > 0 && x < MW - 1 && y < MH - 1) this.map[y * MW + x] = v; },
      layout() { this.ts = Math.max(18, Math.floor(Math.min(this.w / 10.5, this.h / 12))); },
      reset() { this.lvl = 1; this.score = 0; this.P = { x: 0, y: 0, vx: 0, vy: 0, w: 0.6, h: 0.85, dir: 1, hp: 4, bombs: 4, ropes: 4, ground: false, climb: false, fallY: 0, inv: 0, whip: 0, anim: 0, coyote: 0 }; this.gen(); this.state = 'ready'; },
      enter() { if (this.state !== 'run') this.reset(); },
      gen() {
        const R = this.rng = mulberry((Math.random() * 1e9) | 0), m = this.map = new Uint8Array(MW * MH).fill(1); this.dirm = new Int8Array(MW * MH); this.en = []; this.items = []; this.bombs = []; this.arrows = []; this.fx = [];
        for (let x = 0; x < MW; x++) { m[x] = 2; m[(MH - 1) * MW + x] = 2; } for (let y = 0; y < MH; y++) { m[y * MW] = 2; m[y * MW + MW - 1] = 2; }
        const carve = (x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.S(x, y, v == null ? 0 : v); };
        // guaranteed path: wander sideways in a row, then drop to the next row
        const path = [], onP = {}; let rx = Math.floor(R() * 4); const start = rx;
        for (let ry = 0; ry < 4; ry++) { path.push([rx, ry]); onP[rx + ',' + ry] = 1; let dir = R() < 0.5 ? -1 : 1, steps = Math.floor(R() * 3); while (steps-- > 0) { if (rx + dir < 0 || rx + dir > 3) dir = -dir; rx += dir; path.push([rx, ry]); onP[rx + ',' + ry] = 1; } }
        // rooms: path rooms open caverns, side rooms are rubbly pockets
        for (let ry = 0; ry < 4; ry++) for (let rx2 = 0; rx2 < 4; rx2++) { const x0 = rx2 * 10, y0 = ry * 8; if (onP[rx2 + ',' + ry]) { carve(x0 + 1, y0 + 1, x0 + 8, y0 + 6); for (let k = 0; k < 2 + Math.floor(R() * 2); k++) { const len = 2 + Math.floor(R() * 3), px = x0 + 1 + Math.floor(R() * (9 - len)), py = y0 + 3 + Math.floor(R() * 3); carve(px, py, px + len - 1, py, 1); } }
          else if (R() < 0.75) { for (let y = y0 + 1; y <= y0 + 6; y++) for (let x = x0 + 1; x <= x0 + 8; x++) if (R() < 0.62) this.S(x, y, 0); } }
        // connectors
        for (let i = 1; i < path.length; i++) { const [ax, ay] = path[i - 1], [bx, by] = path[i];
          if (ay === by) { const x = Math.max(ax, bx) * 10; carve(x - 2, ay * 8 + 4, x + 1, ay * 8 + 6); }
          else { const cx = ax * 10 + 2 + Math.floor(R() * 6), y0 = ay * 8; carve(cx, y0 + 4, cx, by * 8 + 6); for (let y = y0 + 4; y <= by * 8 + 6; y++) this.S(cx, y, 3); carve(cx - 1, y0 + 6, cx + 1, y0 + 6); this.S(cx, y0 + 4, 3); } }
        // start + exit
        let sx = start * 10 + 4; for (const o of [0, 1, -1, 2, -2, 3]) if (SOLID(this.T(start * 10 + 4 + o, 7))) { sx = start * 10 + 4 + o; break; } const sy = 6; carve(sx - 1, 4, sx + 1, 6); if (!SOLID(this.T(sx, 7))) this.S(sx, 7, 1); this.P.x = sx + 0.2; this.P.y = sy + 0.15; this.P.vx = this.P.vy = 0; this.P.fallY = this.P.y; this.P.climb = false;
        const [ex, ey] = path[path.length - 1]; let dx = ex * 10 + 2 + Math.floor(R() * 6); if (ex === start && ey === 0) dx = sx + 3; const dy = ey * 8 + 6; carve(dx - 1, dy - 1, dx + 1, dy); this.S(dx, dy + 1, 1); this.S(dx, dy, 6); this.exit = [dx, dy];
        // decorate: gold veins, spikes, arrow traps, loose treasure
        const nearStart = (x, y) => Math.abs(x - sx) < 4 && y < 9;
        for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) { const t = this.T(x, y);
          if (t === 1 && (this.T(x, y - 1) === 0 || this.T(x - 1, y) === 0 || this.T(x + 1, y) === 0) && R() < 0.07) this.S(x, y, 4);
          if (t === 0 && this.T(x, y + 1) === 1 && this.T(x, y - 1) === 0 && !nearStart(x, y) && R() < 0.035 + this.lvl * 0.004 && !(x === this.exit[0] && Math.abs(y - this.exit[1]) < 2)) this.S(x, y, 5);
          if (t === 1 && !nearStart(x, y) && R() < 0.012 + this.lvl * 0.002) { const d = this.T(x + 1, y) === 0 && this.T(x + 2, y) === 0 ? 1 : this.T(x - 1, y) === 0 && this.T(x - 2, y) === 0 ? -1 : 0; if (d) { this.S(x, y, 7); this.dirm[y * MW + x] = d; } }
          if (t === 0 && SOLID(this.T(x, y + 1)) && R() < 0.03) this.items.push({ x: x + 0.3, y: y + 0.55, vy: 0, v: R() < 0.2 ? 25 : 10, gem: R() < 0.2 ? Math.floor(R() * 3) : -1 }); }
        // critters
        const nE = 5 + this.lvl * 2;
        for (let k = 0, tries = 0; k < nE && tries < 400; tries++) { const x = 1 + Math.floor(R() * (MW - 2)), y = 1 + Math.floor(R() * (MH - 2)); if (this.T(x, y) !== 0 || nearStart(x, y) || Math.abs(x - sx) + Math.abs(y - sy) < 8) continue; const r = R(), deep = this.lvl;
          if (SOLID(this.T(x, y + 1)) && r < 0.5) { this.en.push({ k: 'snake', x: x + 0.15, y: y + 0.45, w: 0.7, h: 0.55, vx: 0, vy: 0, dir: R() < 0.5 ? -1 : 1, hp: 1, t: 0 }); k++; }
          else if (SOLID(this.T(x, y - 1)) && r < (deep > 1 ? 0.8 : 1)) { this.en.push({ k: 'bat', x: x + 0.2, y: y + 0.02, w: 0.6, h: 0.5, vx: 0, vy: 0, dir: 1, hp: 1, t: R() * 6, on: false }); k++; }
          else if (SOLID(this.T(x, y - 1)) && deep > 1) { this.en.push({ k: 'spider', x: x + 0.2, y: y + 0.02, w: 0.6, h: 0.5, vx: 0, vy: 0, dir: 1, hp: 1, t: 0, on: false, hop: 1 }); k++; } }
        this.banner = 2.2; this.clearT = 0; this.cam = [this.P.x, this.P.y];
      },
      boxHit(o) { const x0 = Math.floor(o.x), x1 = Math.floor(o.x + o.w - 1e-3), y0 = Math.floor(o.y), y1 = Math.floor(o.y + o.h - 1e-3); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (SOLID(this.T(x, y))) return true; return false; },
      moveBody(o, dt) { // axis-separated tile collision; returns true if it hit something sideways
        let side = false; o.x += o.vx * dt; if (this.boxHit(o)) { if (o.vx > 0) o.x = Math.floor(o.x + o.w) - o.w - 1e-3; else o.x = Math.floor(o.x) + 1 + 1e-3; o.vx = 0; side = true; }
        o.ground = false; o.y += o.vy * dt; if (this.boxHit(o)) { if (o.vy > 0) { o.y = Math.floor(o.y + o.h) - o.h - 1e-3; o.ground = true; } else o.y = Math.floor(o.y) + 1 + 1e-3; o.vy = 0; }
        return side;
      },
      hurt2(n, why, kx) { const P = this.P; if (P.inv > 0 || this.state !== 'run') return; P.hp -= n; P.inv = 1.2; this.flash = 0.5; this.shake = 0.6; P.vy = -6; P.vx = (kx || -P.dir) * 4; buzz(40); sfx(110, 0.2, 0.05, 'sawtooth'); this.floats.push({ t: '-' + n + ' ' + why, x: this.w / 2, y: this.h * 0.4, age: 0, c: 'bad' }); if (P.hp <= 0) { P.hp = 0; this.rec.deep = Math.max(this.rec.deep, this.lvl); QG.over(this, KEY); this.rec.best = this.best; QG.save(KEY, this.rec); this.msg = 'Buried in the ' + this.zone().n + ' ' + this.lvlName(); } },
      lvlName() { return (Math.floor((this.lvl - 1) / 3) + 1) + '-' + ((this.lvl - 1) % 3 + 1); },
      boom(bx, by) { const r = 1.9; for (let y = Math.floor(by - r); y <= Math.ceil(by + r); y++) for (let x = Math.floor(bx - r); x <= Math.ceil(bx + r); x++) { if (Math.hypot(x + 0.5 - bx, y + 0.5 - by) > r) continue; const t = this.T(x, y); if (t === 4) this.items.push({ x: x + 0.3, y: y + 0.3, vy: -3, v: 15, gem: -1 }); if (t === 1 || t === 4 || t === 5 || t === 7 || t === 3 || t === 8) this.S(x, y, 0); }
        for (const e of this.en) if (Math.hypot(e.x + e.w / 2 - bx, e.y + e.h / 2 - by) < r + 0.4) e.hp = 0;
        const P = this.P; if (Math.hypot(P.x + P.w / 2 - bx, P.y + P.h / 2 - by) < r + 0.3) { P.inv = 0; this.hurt2(2, 'BOOM', Math.sign(P.x - bx) || 1); }
        for (let i = 0; i < 26; i++) { const a = rand(0, TAU), v = rand(2, 9); this.fx.push({ x: bx, y: by, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: rand(0.3, 0.8), c: pick(['#ffd23f', '#ff8a2a', '#ff4a2a', '#ffffff', this.zone().d]) }); }
        this.shake = 1; sfx(60, 0.4, 0.07, 'sawtooth'); sfx(90, 0.25, 0.05, 'square'); buzz(60); },
      act(k) { if (this.state !== 'run' || this.clearT > 0) return; const P = this.P;
        if (k === 'jump') { if (P.ground || P.climb || P.coyote > 0) { P.vy = -11.2; P.climb = false; P.ground = false; P.coyote = 0; P.fallY = P.y; sfx(420, 0.06, 0.03, 'square'); } }
        else if (k === 'whip') { if (P.whip <= 0) { P.whip = 0.3; sfx(1400, 0.05, 0.03, 'sawtooth'); const hx0 = P.dir > 0 ? P.x + P.w * 0.5 : P.x - 1.25, hx1 = hx0 + 1.3 + P.w * 0.5, hy0 = P.y - 0.1, hy1 = P.y + P.h;
          for (const e of this.en) if (e.hp > 0 && e.x < hx1 && e.x + e.w > hx0 && e.y < hy1 && e.y + e.h > hy0) { e.hp = 0; this.score += 5; this.floats.push({ t: 'WHAP', x: this.w / 2, y: this.h * 0.42, age: 0, c: 'good' }); }
          const tx = Math.floor(P.x + P.w / 2 + P.dir * 0.9), ty = Math.floor(P.y + P.h * 0.5); if (this.T(tx, ty) === 4) { this.S(tx, ty, 1); this.items.push({ x: tx + 0.3 - P.dir * 0.6, y: ty + 0.2, vy: -4, v: 15, gem: -1 }); sfx(900, 0.08, 0.04, 'triangle'); } } }
        else if (k === 'bomb') { if (P.bombs > 0) { P.bombs--; const down = this.iy > 0.5; this.bombs.push({ x: P.x + P.w / 2 - 0.2, y: P.y + 0.2, w: 0.4, h: 0.4, vx: down ? 0 : P.dir * 7 + P.vx * 0.4, vy: down ? 0 : -5.5, t: 0 }); sfx(300, 0.05, 0.03, 'triangle'); } }
        else if (k === 'rope') { if (P.ropes > 0) { P.ropes--; const cx = Math.floor(P.x + P.w / 2); let y = Math.floor(P.y + P.h - 0.05), n = 0; while (n < 8 && !SOLID(this.T(cx, y)) && y > 0) { const t = this.T(cx, y); if (t === 0 || t === 5) this.S(cx, y, 8); y--; n++; } sfx(600, 0.12, 0.03, 'sine'); } }
      },
      btns() { const w = this.w, h = this.h; return { jump: { x: w - 52, y: h - 58, r: 32, c: '#ffd23f', t: 'JUMP' }, whip: { x: w - 124, y: h - 34, r: 25, c: '#e86a3a', t: 'WHIP' }, bomb: { x: w - 120, y: h - 104, r: 22, c: '#3a3a44', t: 'BOMB' }, rope: { x: w - 52, y: h - 140, r: 22, c: '#c89a5a', t: 'ROPE' } }; },
      bind(cv) {
        const pos = e => ptrPos(cv, e);
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; if (this.state !== 'run') return; const p = pos(e), B = this.btns(); for (const k in B) if (Math.hypot(p[0] - B[k].x, p[1] - B[k].y) < B[k].r * 1.3) { this.held[e.pointerId] = k; this.act(k); return; } if (!this.mv) this.mv = { id: e.pointerId, cx: p[0], cy: p[1], x: p[0], y: p[1] }; });
        cv.addEventListener('pointermove', e => { if (this.mv && this.mv.id === e.pointerId) { const p = pos(e); this.mv.x = p[0]; this.mv.y = p[1]; const dx = p[0] - this.mv.cx, dy = p[1] - this.mv.cy, L = Math.hypot(dx, dy); if (L > 60) { this.mv.cx = p[0] - dx / L * 60; this.mv.cy = p[1] - dy / L * 60; } } });
        const up = e => { if (this.mv && this.mv.id === e.pointerId) this.mv = null; delete this.held[e.pointerId]; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      },
      key(e) { const dn = e.type === 'keydown', C = e.code; if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyD', 'KeyW', 'KeyS'].includes(C)) { if (dn) this.keys.add(C); else this.keys.delete(C); return true; }
        const map = { Space: 'jump', KeyZ: 'jump', KeyX: 'whip', KeyJ: 'whip', KeyC: 'bomb', KeyK: 'bomb', KeyV: 'rope', KeyL: 'rope' }; if (map[C]) { if (dn && !e.repeat) { if (!this.kick()) this.act(map[C]); } if (C === 'Space' || C === 'KeyZ') this.jumpHeld = dn; return true; } return false; },
      tick(dt) {
        this.decay(dt); dt = Math.min(dt, 0.04);
        for (const p of this.fx) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 20 * dt; } this.fx = this.fx.filter(p => p.t < p.life);
        if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        this.banner = Math.max(0, this.banner - dt);
        const P = this.P, K = this.keys; let ix = 0, iy = 0; if (K.has('ArrowLeft') || K.has('KeyA')) ix--; if (K.has('ArrowRight') || K.has('KeyD')) ix++; if (K.has('ArrowUp') || K.has('KeyW')) iy--; if (K.has('ArrowDown') || K.has('KeyS')) iy++;
        if (this.mv) { const dx = this.mv.x - this.mv.cx, dy = this.mv.y - this.mv.cy; if (Math.abs(dx) > 10) ix = clamp(dx / 34, -1, 1); if (Math.abs(dy) > 16 && Math.abs(dy) > Math.abs(dx) * 0.7) iy = clamp(dy / 34, -1, 1); }
        this.iy = iy;
        if (this.clearT > 0) { this.clearT -= dt; if (this.clearT <= 0) { this.lvl++; this.score += 50; P.hp = Math.min(4, P.hp + 1); P.bombs = Math.max(P.bombs, 2); P.ropes = Math.max(P.ropes, 2); if (this.lvl % 3 === 1) { P.bombs += 2; P.ropes += 2; } this.rec.deep = Math.max(this.rec.deep, this.lvl); QG.save(KEY, Object.assign(this.rec, { best: Math.max(this.rec.best, this.score) })); this.gen(); } return; }
        P.inv = Math.max(0, P.inv - dt); P.whip = Math.max(0, P.whip - dt); P.coyote = Math.max(0, P.coyote - dt);
        const cx = Math.floor(P.x + P.w / 2), cyM = Math.floor(P.y + P.h * 0.5), onLad = CLIMB(this.T(cx, cyM)) || CLIMB(this.T(cx, Math.floor(P.y + P.h - 0.05)));
        if (!P.climb && onLad && Math.abs(iy) > 0.5 && (iy < 0 || !P.ground || CLIMB(this.T(cx, Math.floor(P.y + P.h + 0.1))))) { P.climb = true; P.x = cx + 0.5 - P.w / 2; P.vx = 0; }
        if (P.climb) { if (!onLad) P.climb = false; else { P.vy = iy * 4.5; P.vx = ix * 2; P.fallY = P.y; } }
        if (!P.climb) { const tgt = ix * 6.2; P.vx += (tgt - P.vx) * Math.min(1, dt * (P.ground ? 14 : 6)); P.vy = Math.min(18, P.vy + 32 * dt); if (!this.jumpHeld && !this.held_jump() && P.vy < -4) P.vy += 30 * dt; }
        if (Math.abs(ix) > 0.2) P.dir = Math.sign(ix);
        const wasG = P.ground; this.moveBody(P, dt); if (P.climb && P.ground && iy > 0) P.climb = false;
        if (wasG && !P.ground && !P.climb) { P.coyote = 0.1; P.fallY = P.y; } if (!P.ground && !P.climb && P.vy < 0) P.fallY = Math.min(P.fallY, P.y);
        if (P.ground && !wasG) { const fell = P.y - P.fallY; if (fell > 8.5) this.hurt2(2, 'SPLAT', -P.dir); else if (fell > 5.5) this.hurt2(1, 'OUCH', -P.dir); else sfx(140, 0.04, 0.03, 'triangle'); P.fallY = P.y; }
        if (P.ground) P.fallY = P.y;
        if (Math.abs(P.vx) > 0.5 && P.ground) P.anim += dt * 12;
        // spikes: landing on them is nasty
        { const sx0 = Math.floor(P.x + 0.1), sx1 = Math.floor(P.x + P.w - 0.1), sy = Math.floor(P.y + P.h - 0.1); for (let x = sx0; x <= sx1; x++) if (this.T(x, sy) === 5 && P.vy >= 0 && !P.climb) { P.inv = 0; this.hurt2(2, 'SPIKES', -P.dir); break; } }
        // door
        if (Math.floor(P.x + P.w / 2) === this.exit[0] && Math.floor(P.y + P.h * 0.6) === this.exit[1] && this.state === 'run') { this.clearT = 0.9; JING('win'); this.floats.push({ t: 'LEVEL CLEAR +50', x: this.w / 2, y: this.h * 0.35, age: 0, c: 'good' }); }
        // items
        for (const it of this.items) { if (it.got) continue; it.vy = Math.min(14, it.vy + 30 * dt); const o = { x: it.x, y: it.y, w: 0.4, h: 0.35, vx: 0, vy: it.vy }; this.moveBody(o, dt); it.y = o.y; it.vy = o.vy;
          if (it.x < P.x + P.w && it.x + 0.4 > P.x && it.y < P.y + P.h && it.y + 0.35 > P.y) { it.got = true; const v = it.gem >= 0 ? 60 : it.v; this.score += v; sfx(it.gem >= 0 ? 1800 : 1300, 0.06, 0.035, 'triangle'); this.floats.push({ t: '+$' + v, x: this.w / 2 + 30, y: this.h * 0.45, age: 0, c: 'good' }); } }
        this.items = this.items.filter(i => !i.got);
        // bombs
        for (const b of this.bombs) { b.t += dt; b.vy = Math.min(16, b.vy + 26 * dt); const vx0 = b.vx, vy0 = b.vy; const side = this.moveBody(b, dt); if (side) b.vx = -vx0 * 0.4; if (b.ground) { b.vx *= Math.pow(0.02, dt); if (vy0 > 4) b.vy = -vy0 * 0.3; } if (b.t > 2.2) { b.done = true; this.boom(b.x + 0.2, b.y + 0.2); } }
        this.bombs = this.bombs.filter(b => !b.done);
        // arrow traps
        for (let y = 1; y < MH - 1; y++) { const ry = Math.floor(P.y + P.h * 0.5); if (y !== ry) continue; for (let x = 1; x < MW - 1; x++) { if (this.T(x, y) !== 7) continue; const d = this.dirm[y * MW + x]; if (!d) continue; const px = Math.floor(P.x + P.w / 2); if (Math.sign(px - x) !== d || Math.abs(px - x) > 7) continue; let clear = true; for (let q = x + d; q !== px; q += d) if (SOLID(this.T(q, y))) { clear = false; break; } if (!clear) continue; this.dirm[y * MW + x] = 0; this.arrows.push({ x: x + 0.5 + d * 0.6, y: y + 0.45, vx: d * 13 }); sfx(800, 0.05, 0.04, 'square'); } }
        for (const a of this.arrows) { a.x += a.vx * dt; if (SOLID(this.T(Math.floor(a.x), Math.floor(a.y)))) a.done = true; if (a.x > P.x && a.x < P.x + P.w && a.y > P.y && a.y < P.y + P.h) { a.done = true; this.hurt2(1, 'ARROW', Math.sign(a.vx)); } for (const e of this.en) if (e.hp > 0 && a.x > e.x && a.x < e.x + e.w && a.y > e.y && a.y < e.y + e.h) { e.hp = 0; a.done = true; } }
        this.arrows = this.arrows.filter(a => !a.done);
        // critters
        const pcx = P.x + P.w / 2, pcy = P.y + P.h / 2;
        for (const e of this.en) { if (e.hp <= 0) continue; e.t += dt; const ecx = e.x + e.w / 2, ecy = e.y + e.h / 2, dx = pcx - ecx, dy = pcy - ecy;
          if (e.k === 'snake') { e.vx = e.dir * 1.5; e.vy = Math.min(14, e.vy + 30 * dt); const side = this.moveBody(e, dt); const ahead = Math.floor(e.x + (e.dir > 0 ? e.w + 0.1 : -0.1)), below = Math.floor(e.y + e.h + 0.2); if (side || (e.ground && !SOLID(this.T(ahead, below)))) e.dir = -e.dir; }
          else if (e.k === 'bat') { if (!e.on && Math.abs(dx) < 4.5 && dy > -1 && dy < 6) e.on = true; if (e.on) { const L = Math.hypot(dx, dy) || 1; e.vx = dx / L * 3.4; e.vy = dy / L * 3.4 + Math.sin(e.t * 9) * 2; this.moveBody(e, dt); e.dir = Math.sign(dx) || 1; } }
          else if (e.k === 'spider') { if (!e.on && Math.abs(dx) < 1.3 && dy > 0 && dy < 7) e.on = true; if (e.on) { e.vy = Math.min(14, e.vy + 30 * dt); if (e.ground) { e.vx *= Math.pow(0.001, dt); e.hop -= dt; if (e.hop <= 0) { e.hop = rand(0.6, 1.2); e.vy = -8; e.vx = Math.sign(dx) * 3.2; } } this.moveBody(e, dt); } }
          if (P.inv <= 0 || P.vy > 0) { if (e.x < P.x + P.w && e.x + e.w > P.x && e.y < P.y + P.h && e.y + e.h > P.y) { if (P.vy > 1.5 && P.y + P.h - e.y < 0.45 && !P.climb) { e.hp = 0; P.vy = -8; this.score += 5; sfx(240, 0.08, 0.04, 'square'); this.floats.push({ t: 'STOMP', x: this.w / 2, y: this.h * 0.42, age: 0, c: 'good' }); } else if (P.inv <= 0) this.hurt2(1, e.k.toUpperCase(), Math.sign(P.x - e.x) || 1); } }
          if (e.hp <= 0) for (let i = 0; i < 8; i++) this.fx.push({ x: ecx, y: ecy, vx: rand(-4, 4), vy: rand(-6, -1), t: 0, life: 0.5, c: e.k === 'snake' ? '#5ac84a' : e.k === 'bat' ? '#8a5ac8' : '#c8c8d0' }); }
        this.en = this.en.filter(e => e.hp > 0);
        this.best = Math.max(this.best, this.score);
        const ts = this.ts, vw = this.w / ts, vh = this.h / ts, tx = clamp(P.x + P.w / 2, vw / 2, MW - vw / 2), ty = clamp(P.y + P.h / 2 - 0.5, vh / 2 - 1.2, MH - vh / 2 + 2.6); this.cam[0] += (tx - this.cam[0]) * Math.min(1, dt * 8); this.cam[1] += (ty - this.cam[1]) * Math.min(1, dt * 6);
      },
      held_jump() { for (const k in this.held) if (this.held[k] === 'jump') return true; return false; },
      hash(x, y, k) { let h = (x * 374761393 + y * 668265263 + k * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, ts = this.ts, Z = this.zone(), P = this.P, px = Math.max(2, Math.round(ts / 8));
        c.fillStyle = Z.bg; c.fillRect(-this.ox, -this.oy, this.W, this.H);
        let ox = Math.round(w / 2 - this.cam[0] * ts), oy = Math.round(h / 2 - this.cam[1] * ts); if (this.shake > 0) { ox += Math.round(rand(-4, 4) * this.shake); oy += Math.round(rand(-4, 4) * this.shake); }
        const X0 = Math.max(0, Math.floor(-ox / ts)), X1 = Math.min(MW - 1, Math.ceil((w - ox) / ts)), Y0 = Math.max(0, Math.floor(-oy / ts) - 1), Y1 = Math.min(MH - 1, Math.ceil((h - oy) / ts));
        c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip();
        // back wall bricks
        c.fillStyle = Z.bg2; for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) if (this.hash(x, y, 1) < 0.5) c.fillRect(ox + x * ts + px, oy + y * ts + px, ts - px * 2, ts / 2 - px);
        for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { const t = this.T(x, y), X = ox + x * ts, Y = oy + y * ts; if (!t) continue;
          if (t === 1 || t === 4 || t === 7) { c.fillStyle = Z.d; c.fillRect(X, Y, ts, ts); c.fillStyle = Z.d2; for (let k = 0; k < 4; k++) c.fillRect(X + Math.floor(this.hash(x, y, k) * 7) * px, Y + Math.floor(this.hash(x, y, k + 9) * 7) * px, px, px); if (!SOLID(this.T(x, y - 1))) { c.fillStyle = Z.sp; c.fillRect(X, Y, ts, px); if (this.lvl > 3 && this.lvl < 7) { c.fillStyle = '#5ac84a'; c.fillRect(X + px, Y - px, px, px); c.fillRect(X + 5 * px, Y - px, px, px); } }
            if (!SOLID(this.T(x, y + 1))) { c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(X, Y + ts - px, ts, px); }
            if (t === 4) { c.fillStyle = '#ffd23f'; for (let k = 0; k < 3; k++) c.fillRect(X + (1 + Math.floor(this.hash(x, y, k + 3) * 5)) * px, Y + (1 + Math.floor(this.hash(x, y, k + 6) * 5)) * px, px * 2, px * 2); c.fillStyle = '#fff4a0'; c.fillRect(X + 3 * px, Y + 3 * px, px, px); }
            if (t === 7) { c.fillStyle = '#8a8a94'; c.fillRect(X + px, Y + px, ts - 2 * px, ts - 2 * px); c.fillStyle = '#5a5a64'; c.fillRect(X + 2 * px, Y + 2 * px, ts - 4 * px, ts - 4 * px); const d = this.dirm[y * MW + x]; c.fillStyle = '#1a1a1a'; c.fillRect(X + (d >= 0 ? ts - 3 * px : px), Y + 3 * px, 2 * px, 2 * px); c.fillStyle = '#c8c8d0'; c.fillRect(X + 3 * px, Y + 3 * px, 2 * px, 2 * px); } }
          else if (t === 2) { c.fillStyle = Z.br; c.fillRect(X, Y, ts, ts); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(X, Y + ts / 2 - px / 2, ts, px); c.fillRect(X + ((y % 2) ? ts / 2 : 0), Y, px, ts); }
          else if (t === 3 || t === 8) { c.fillStyle = t === 3 ? '#a87a4a' : '#d8b878'; if (t === 3) { c.fillRect(X + 2 * px, Y, px, ts); c.fillRect(X + ts - 3 * px, Y, px, ts); c.fillRect(X + 2 * px, Y + 2 * px, ts - 4 * px, px); c.fillRect(X + 2 * px, Y + 6 * px, ts - 4 * px, px); } else { c.fillRect(X + ts / 2 - px / 2, Y, px, ts); c.fillRect(X + ts / 2 - px * 1.5, Y + 3 * px, px * 3, px); } }
          else if (t === 5) { c.fillStyle = '#d8d8e0'; for (let k = 0; k < 3; k++) { const sx = X + k * (ts / 3); c.beginPath(); c.moveTo(sx + px * 0.3, Y + ts); c.lineTo(sx + ts / 6, Y + ts * 0.35); c.lineTo(sx + ts / 3 - px * 0.3, Y + ts); c.fill(); } c.fillStyle = '#a02a2a'; c.fillRect(X + ts / 6 - px / 2, Y + ts * 0.4, px, px); }
          else if (t === 6) { c.fillStyle = '#3a2416'; c.fillRect(X + px, Y - ts * 0.4, ts - 2 * px, ts * 1.4); c.fillStyle = '#000'; c.fillRect(X + 2 * px, Y - ts * 0.4 + 2 * px, ts - 4 * px, ts * 1.4 - 2 * px); c.fillStyle = '#ffd23f'; c.fillRect(X + px, Y - ts * 0.4 - px, ts - 2 * px, px); QG.T(c, 'EXIT', X + ts / 2, Y - ts * 0.4 - px * 4, F(Math.max(9, ts * 0.32)), '#ffd23f'); }
        }
        // items
        for (const it of this.items) { const X = ox + it.x * ts, Y = oy + it.y * ts; if (it.gem >= 0) { c.fillStyle = ['#ff3a6a', '#3ad0ff', '#5aff7a'][it.gem]; c.beginPath(); c.moveTo(X + 0.2 * ts, Y); c.lineTo(X + 0.4 * ts, Y + 0.17 * ts); c.lineTo(X + 0.2 * ts, Y + 0.35 * ts); c.lineTo(X, Y + 0.17 * ts); c.fill(); c.fillStyle = '#fff'; c.fillRect(X + 0.15 * ts, Y + 0.08 * ts, px, px); } else { c.fillStyle = '#e8a820'; c.fillRect(X, Y + 0.12 * ts, 0.4 * ts, 0.23 * ts); c.fillStyle = '#ffd23f'; c.fillRect(X + px, Y + 0.12 * ts, 0.4 * ts - 2 * px, px * 2); } }
        // bombs
        for (const b of this.bombs) { const X = ox + (b.x + 0.2) * ts, Y = oy + (b.y + 0.2) * ts, bl = b.t > 1.6 && Math.floor(b.t * 12) % 2; c.fillStyle = bl ? '#ff4a2a' : '#22222a'; c.beginPath(); c.arc(X, Y, ts * 0.22, 0, TAU); c.fill(); c.fillStyle = '#8a8a94'; c.fillRect(X - px / 2, Y - ts * 0.3, px, px * 2); c.fillStyle = '#ffd23f'; c.fillRect(X - px / 2, Y - ts * 0.3 - px, px, px); }
        // arrows
        c.fillStyle = '#e8e0c8'; for (const a of this.arrows) { const X = ox + a.x * ts, Y = oy + a.y * ts; c.fillRect(X - ts * 0.35, Y - px / 2, ts * 0.7, px); c.fillRect(X + Math.sign(a.vx) * ts * 0.35 - px, Y - px, px * 2, px * 2); }
        // critters
        for (const e of this.en) { const X = ox + e.x * ts, Y = oy + e.y * ts, W = e.w * ts, H = e.h * ts;
          if (e.k === 'snake') { c.fillStyle = '#3aa83a'; const wig = Math.sin(e.t * 10) * px; c.fillRect(X, Y + H * 0.5 + wig, W * 0.6, H * 0.4); c.fillRect(X + W * 0.3, Y + H * 0.5 - wig, W * 0.5, H * 0.4); c.fillStyle = '#5ac84a'; const hx = e.dir > 0 ? X + W * 0.6 : X; c.fillRect(hx, Y, W * 0.4, H * 0.6); c.fillStyle = '#fff'; c.fillRect(hx + (e.dir > 0 ? W * 0.22 : W * 0.06), Y + px, px, px); c.fillStyle = '#ff3a3a'; if (Math.floor(e.t * 3) % 2) c.fillRect(e.dir > 0 ? hx + W * 0.4 : hx - px * 2, Y + H * 0.35, px * 2, px / 2 + 1); }
          else if (e.k === 'bat') { const flap = e.on ? Math.sin(e.t * 22) : 0; c.fillStyle = '#5a3a8a'; c.fillRect(X + W * 0.3, Y + H * 0.15, W * 0.4, H * 0.55); c.fillStyle = '#7a5aaa'; if (e.on) { c.fillRect(X - W * 0.1, Y + H * (0.25 + flap * 0.2), W * 0.4, H * 0.25); c.fillRect(X + W * 0.7, Y + H * (0.25 + flap * 0.2), W * 0.4, H * 0.25); } else { c.fillRect(X + W * 0.2, Y + H * 0.1, W * 0.6, H * 0.7); } c.fillStyle = '#ffd23f'; c.fillRect(X + W * 0.36, Y + H * 0.35, px, px); c.fillRect(X + W * 0.56, Y + H * 0.35, px, px); }
          else { if (!e.on) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(X + W / 2, Y - 2); c.lineTo(X + W / 2, Y + H * 0.2); c.stroke(); } c.fillStyle = '#2a2a32'; c.beginPath(); c.arc(X + W / 2, Y + H * 0.55, W * 0.32, 0, TAU); c.fill(); c.fillStyle = '#2a2a32'; for (let k = 0; k < 3; k++) { c.fillRect(X - W * 0.05, Y + H * (0.35 + k * 0.2), W * 0.3, px); c.fillRect(X + W * 0.75, Y + H * (0.35 + k * 0.2), W * 0.3, px); } c.fillStyle = '#ff3a3a'; c.fillRect(X + W * 0.38, Y + H * 0.48, px, px); c.fillRect(X + W * 0.56, Y + H * 0.48, px, px); } }
        // the diver
        if (!(P.inv > 0 && Math.floor(P.inv * 14) % 2) || this.state !== 'run') { const X = Math.round(ox + P.x * ts), Y = Math.round(oy + P.y * ts), W = P.w * ts, H = P.h * ts, d = P.dir, step = P.ground ? Math.floor(P.anim) % 2 : 0;
          c.fillStyle = '#3a5ac8'; c.fillRect(X + W * 0.15, Y + H * 0.72, W * 0.28, H * 0.28 - (step ? px : 0)); c.fillRect(X + W * 0.57, Y + H * 0.72, W * 0.28, H * 0.28 - (step ? 0 : px));
          c.fillStyle = '#c86a3a'; c.fillRect(X + W * 0.08, Y + H * 0.38, W * 0.84, H * 0.38); c.fillStyle = '#7a4a2a'; c.fillRect(X + (d > 0 ? 0 : W * 0.7), Y + H * 0.4, W * 0.3, H * 0.3);
          c.fillStyle = '#f0c8a0'; c.fillRect(X + W * 0.15, Y + H * 0.08, W * 0.7, H * 0.32); c.fillStyle = '#1a1a1a'; c.fillRect(X + W * (d > 0 ? 0.6 : 0.25), Y + H * 0.2, px, px);
          c.fillStyle = '#e8c040'; c.fillRect(X + W * 0.05, Y, W * 0.9, H * 0.14); c.fillRect(X + W * 0.2, Y - H * 0.08, W * 0.6, H * 0.1); c.fillStyle = '#fff8c0'; c.fillRect(X + W * (d > 0 ? 0.7 : 0.15), Y + px * 0.5, px * 1.5, px);
          if (P.whip > 0) { const k = 1 - P.whip / 0.3, ang = d > 0 ? -1.6 + k * 2.2 : Math.PI + 1.6 - k * 2.2, hx = X + W / 2, hy = Y + H * 0.45; c.strokeStyle = '#8a5a2a'; c.lineWidth = px; c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo(hx + Math.cos(ang) * ts * 0.8, hy + Math.sin(ang) * ts * 0.8 - ts * 0.2, hx + Math.cos(ang) * ts * 1.4, hy + Math.sin(ang) * ts * 1.4); c.stroke(); } }
        for (const p of this.fx) { c.fillStyle = p.c; c.globalAlpha = 1 - p.t / p.life; c.fillRect(ox + p.x * ts - px, oy + p.y * ts - px, px * 2, px * 2); } c.globalAlpha = 1;
        // lamp light
        { const lx = ox + (P.x + P.w / 2) * ts, ly = oy + (P.y + P.h / 2) * ts, g = c.createRadialGradient(lx, ly, ts * 2.5, lx, ly, ts * (this.lvl > 6 ? 6.5 : 8.5)); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.72)'); c.fillStyle = g; c.fillRect(-this.ox, -this.oy, this.W, this.H); }
        c.restore();
        // HUD
        c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, 0, w, 40);
        for (let i = 0; i < 4; i++) { const hx = 12 + i * 22, on = i < P.hp; c.fillStyle = on ? '#ff3a5a' : '#4a2a32'; c.fillRect(hx, 14, 6, 6); c.fillRect(hx + 8, 14, 6, 6); c.fillRect(hx - 2, 16, 18, 6); c.fillRect(hx, 22, 14, 4); c.fillRect(hx + 3, 26, 8, 3); }
        QG.T(c, 'B' + P.bombs + ' R' + P.ropes, 108, 21, F(14), '#e8e0c8', 'left');
        QG.T(c, '$' + this.score, w - 10, 21, F(16), '#ffd23f', 'right');
        if (this.banner > 0 && this.state === 'run') { c.globalAlpha = Math.min(1, this.banner); QG.T(c, Z.n + ' ' + this.lvlName(), w / 2, h * 0.24, F(24), '#ffffff'); c.globalAlpha = 1; }
        else QG.T(c, Z.n + ' ' + this.lvlName(), w / 2, 54, F(11), 'rgba(255,255,255,.6)');
        if (this.state === 'run') { const B = this.btns(); for (const k in B) { const b = B[k]; c.globalAlpha = 0.72; c.fillStyle = b.c; c.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2); c.globalAlpha = 1; c.strokeStyle = '#000'; c.lineWidth = 3; c.strokeRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2); QG.T(c, b.t, b.x, b.y, F(b.r > 28 ? 14 : 11), k === 'jump' ? '#1a1a1a' : '#ffffff'); }
          if (this.mv) { c.globalAlpha = 0.35; c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(this.mv.cx - 30, this.mv.cy - 30, 60, 60); c.fillStyle = '#fff'; c.fillRect(this.mv.x - 10, this.mv.y - 10, 20, 20); c.globalAlpha = 1; } }
        if (this.state === 'ready') { this.how = 'Drag the left side to run and climb. JUMP, WHIP critters, BOMB through dirt, ROPE up cliffs. Long falls hurt. Deepest: ' + (this.rec.deep ? 'level ' + this.rec.deep : 'none yet') + '.'; }
        flashFx(c, this); drawFloats(c, this); endVeil(this);
      }
    }, MIX);
  }
  skin('deepdig', { bg: ['#2a1b11', '#1e130c'], pat: 'none', patc: 'rgba(0,0,0,0)', fg: '#ffd23f', dim: '#c8b088', panel: '#2a1b11', pfg: '#ffd23f', dark: true, line: '#ffd23f', lw: 3, r: 0, pal: ['#ffd23f', '#c86a3a', '#5ac84a', '#3ad0ff'], good: '#ffd23f', bad: '#ff3a5a', font: '"Courier New",monospace', fw: 900, fs: 1, mono: '"Courier New",monospace', mw: 700, ms: 1, veil: 'rgba(14,8,4,.82)', vfg: '#ffd23f', slide: '#1e130c', sbgc: '#1e130c', sfg: '#ffd23f', sdim: '#c8b088', stag: '#c86a3a', tsize: 30, tfw: 900, tls: '1px', frame: '' });
  NEW_SLIDES.push(mk(makeDig(SKINS.deepdig), 'Deep Dig', SKINS.deepdig, 'Every cave is different every time. Whip the snakes, bomb through walls, rope up the cliffs, grab the gold and find the exit before the critters find you.', '#roguelite #platformer #caves', 21.6e9, 4.4e9, 3.1e9, 'dig'));

