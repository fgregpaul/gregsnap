  /* ===== stage 5c: wobble, grand prix, sudoku, word search, greg inc, boss rush ===== */

  function makeWobble(sk) {
    return Object.assign({
      sk, hold: true, title: 'Tower Wobble', how: 'Tap to drop the sliding block. Anything that overhangs gets cut off.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], stack: [], cur: null, t: 0, cam: 0, bh: 26, perfect: 0, chips: [],
      layout() {},
      reset() { const bw = this.w * 0.5; this.stack = [{ x: this.w / 2 - bw / 2, w: bw, hue: 0 }]; this.cur = null; this.cam = 0; this.score = 0; this.perfect = 0; this.chips = []; this.floats = []; this.next(); this.state = 'ready'; },
      enter() { this.reset(); },
      next() { const top = this.stack[this.stack.length - 1], n = this.stack.length; this.cur = { w: top.w, x: 0, dir: n % 2 ? 1 : -1, sp: Math.min(420, 150 + n * 9), hue: n }; this.cur.x = this.cur.dir > 0 ? -top.w : this.w; },
      drop() {
        if (this.state !== 'run' || !this.cur) return; const top = this.stack[this.stack.length - 1], c = this.cur, l = Math.max(c.x, top.x), r = Math.min(c.x + c.w, top.x + top.w), ov = r - l;
        if (ov <= 2) { this.chips.push({ x: c.x, y: this.stack.length, w: c.w, vy: 0, hue: c.hue }); this.cur = null; this.msg = 'Tower height ' + (this.stack.length - 1); this.finish(); this.msg = 'Tower height ' + (this.stack.length - 1); return; }
        let nx = l, nw = ov, label = '+1';
        if (Math.abs(c.x - top.x) < 5) { nx = top.x; nw = top.w; this.perfect++; this.score += 3; label = 'PERFECT +3'; sfx(520 + this.perfect * 60, 0.15, 0.07, 'triangle'); if (this.perfect >= 3) nw = Math.min(this.w * 0.6, nw + 10), nx -= 5; }
        else { this.perfect = 0; this.score += 1; sfx(260, 0.08, 0.06, 'square'); if (c.x < top.x) this.chips.push({ x: c.x, y: this.stack.length, w: top.x - c.x, vy: 0, hue: c.hue }); else this.chips.push({ x: top.x + top.w, y: this.stack.length, w: c.x + c.w - (top.x + top.w), vy: 0, hue: c.hue }); }
        this.best = Math.max(this.best, this.score); this.floats.push({ t: label, x: this.w / 2, y: this.h * 0.55, age: 0, c: 'good' }); this.stack.push({ x: nx, w: nw, hue: c.hue }); this.next(); buzz(8);
      },
      bind(cv) { cv.addEventListener('pointerdown', () => { if (this.kick()) return; this.drop(); }); },
      key(e) { if (e.type === 'keydown' && e.code === 'Space') { this.drop(); return true; } return false; },
      tick(dt) {
        this.decay(dt); if (this.state === 'dead') { this.dead += dt; } if (this.state === 'ready') return;
        this.chips.forEach(c => { c.vy += 900 * dt; c.fy = (c.fy || 0) + c.vy * dt; }); this.chips = this.chips.filter(c => c.fy < 600);
        if (this.state !== 'run' || !this.cur) return; const c = this.cur; c.x += c.dir * c.sp * dt; if (c.x + c.w > this.w + 40) { c.dir = -1; } if (c.x < -40) { c.dir = 1; }
        const want = Math.max(0, (this.stack.length - 8) * this.bh); this.cam += (want - this.cam) * Math.min(1, dt * 4);
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK, bh = this.bh, base = h - 40; drawBg(c, w, h);
        const Y = i => base - (i + 1) * bh + this.cam, col = hue => 'hsl(' + ((hue * 14 + 200) % 360) + ',70%,' + (sk.dark ? '62%' : '55%') + ')';
        c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(0, base, w, 40);
        const sway = Math.sin(this.score * 0.4 + performance.now() / 900) * Math.min(6, this.stack.length * 0.25);
        this.stack.forEach((b, i) => { const y = Y(i); if (y > h || y < -bh) return; const dx = sway * (i / Math.max(1, this.stack.length)); box(c, b.x + dx, y, b.w, bh - 2, { fill: col(b.hue), r: Math.min(sk.r, 6), hard: 0, soft: 0, lw: sk.lw ? 2 : 0 }); });
        this.chips.forEach(ch => box(c, ch.x, Y(ch.y - 1) + (ch.fy || 0), ch.w, bh - 2, { fill: col(ch.hue), r: 4, hard: 0, soft: 0, lw: 0 }));
        if (this.cur) box(c, this.cur.x, Y(this.stack.length) - 24, this.cur.w, bh - 2, { fill: col(this.cur.hue), r: Math.min(sk.r, 6), hard: 0, soft: 0, lw: sk.lw ? 2 : 0 });
        txt(c, String(this.score), w / 2, 40, 36, sk.fg, 'center'); if (this.perfect > 1) txt(c, 'perfect x' + this.perfect, w / 2, 64, 11, sk.pal[1], 'center', MONO);
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  function makeGP(sk) {
    const LAPS = 3, NC = 4;
    return Object.assign({
      sk, hold: true, title: 'Grand Prix', how: 'Hold left or right to steer between lanes. Dodge oil and traffic. 3 laps, beat the field.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], cars: [], oil: [], t: 0, steer: 0, fin: false, place: 0,
      geom() { this.cx = this.w / 2; this.cy = this.h / 2 + 6; this.tw = Math.min(this.w * 0.12, 40); this.rx = this.w / 2 - this.tw - 14; this.ry = this.h / 2 - this.tw - 40; },
      layout() { this.geom(); },
      reset() { this.geom(); this.cars = []; for (let i = 0; i < NC; i++) this.cars.push({ me: i === 0, p: -i * 0.012, lat: (i % 3 - 1) * 0.55, sp: i === 0 ? 0 : 0.0 + 0.105 + i * 0.004, v: 0, lap: 0, hue: i, slow: 0, t: 0 }); this.oil = []; for (let i = 0; i < 9; i++) this.oil.push({ p: rand(0.05, 0.98) * 1, lat: rand(-0.7, 0.7) }); this.t = 0; this.steer = 0; this.fin = false; this.score = 0; this.place = 4; this.floats = []; this.state = 'ready'; },
      enter() { this.reset(); },
      pos(p, lat) { const a = p * TAU - Math.PI / 2; const nx = Math.cos(a), ny = Math.sin(a), k = this.tw * lat; return { x: this.cx + (this.rx + k * 0.5 * 1) * nx + 0, y: this.cy + (this.ry + k * 0.5) * ny, a: a + Math.PI / 2 }; },
      bind(cv) { const upd = e => { this.steer = ptrPos(cv, e)[0] < this.w / 2 ? -1 : 1; }; cv.addEventListener('pointerdown', e => { if (this.kick()) return; upd(e); try { cv.setPointerCapture(e.pointerId); } catch (_) {} }); cv.addEventListener('pointermove', e => { if (this.steer) upd(e); }); ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { this.steer = 0; })); },
      key(e) { const d = e.type === 'keydown'; if (e.code === 'ArrowLeft') { this.steer = d ? -1 : 0; return true; } if (e.code === 'ArrowRight') { this.steer = d ? 1 : 0; return true; } return false; },
      tick(dt) {
        this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return; this.t += dt; const me = this.cars[0];
        me.lat = clamp(me.lat + this.steer * dt * 2.2, -1, 1); me.slow = Math.max(0, me.slow - dt); me.v += ((0.14 - me.slow * 0.09) - me.v) * Math.min(1, dt * 2); me.p += me.v * dt * 0.5;
        this.cars.forEach((c, i) => { if (i === 0) return; c.t += dt; const tgt = c.sp * (this.t < 2 ? this.t / 2 : 1) * (1 + Math.sin(c.t * 0.7 + i) * 0.03); c.slow = Math.max(0, c.slow - dt); c.p += (tgt * (1 - c.slow * 0.5)) * dt * 0.5 * 1.35; c.lat = clamp(c.lat + Math.sin(c.t * 0.9 + i * 2) * dt * 0.5, -0.9, 0.9); });
        this.cars.forEach(c => { while (c.p >= 1) { c.p -= 1; c.lap++; if (c.me) { sfx(660, 0.1, 0.06, 'triangle'); this.floats.push({ t: c.lap < LAPS ? 'Lap ' + (c.lap + 1) : 'Finish!', x: this.cx, y: this.cy, age: 0, c: 'good' }); } } if (c.p < 0 && c.lap > 0) { /* ignore */ } });
        this.cars.forEach((c, i) => { this.oil.forEach(o => { const dp = Math.abs(((c.p - o.p + 1.5) % 1) - 0.5); if (dp < 0.012 && Math.abs(c.lat - o.lat) < 0.28 && c.slow <= 0.05) { c.slow = 1.2; if (c.me) { this.shake = 0.3; this.flash = 0.15; sfx(130, 0.3, 0.05, 'sawtooth'); buzz(20); } } }); });
        this.cars.forEach((a, i) => { for (let j = i + 1; j < NC; j++) { const b = this.cars[j]; const dp = ((a.p + a.lap) - (b.p + b.lap)); if (Math.abs(dp) < 0.014 && Math.abs(a.lat - b.lat) < 0.3) { const x = dp > 0 ? b : a; x.slow = Math.max(x.slow, 0.5); if (x.me) { this.shake = 0.2; buzz(15); } } } });
        const order = this.cars.slice().sort((a, b) => (b.lap + b.p) - (a.lap + a.p)); this.place = order.indexOf(me) + 1;
        if (me.lap >= LAPS) { const pts = [0, 300, 180, 100, 40][this.place]; this.score = pts + Math.max(0, Math.round(120 - this.t)); this.best = Math.max(this.best, this.score); this.msg = 'Finished ' + ['', '1st', '2nd', '3rd', '4th'][this.place]; this.state = 'dead'; this.dead = 0; JING(this.place <= 2 ? 'win' : 'over'); }
        else this.score = Math.round((me.lap + me.p) * 50);
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK; drawBg(c, w, h);
        c.lineWidth = this.tw * 2 + 6; c.strokeStyle = sk.line; c.beginPath(); c.ellipse(this.cx, this.cy, this.rx, this.ry, 0, 0, TAU); c.stroke();
        c.lineWidth = this.tw * 2; c.strokeStyle = sk.pal[3]; c.beginPath(); c.ellipse(this.cx, this.cy, this.rx, this.ry, 0, 0, TAU); c.stroke();
        c.lineWidth = 2; c.setLineDash([10, 14]); c.strokeStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(this.cx, this.cy, this.rx, this.ry, 0, 0, TAU); c.stroke(); c.setLineDash([]);
        const sl = this.pos(0, 0); c.fillStyle = '#fff'; for (let k = -4; k < 4; k++) { c.fillStyle = (k & 1) ? '#111' : '#fff'; c.fillRect(sl.x - this.tw + (k + 4) * this.tw / 4, sl.y - 3, this.tw / 4, 6); }
        this.oil.forEach(o => { const q = this.pos(o.p, o.lat); c.fillStyle = 'rgba(20,10,30,.8)'; c.beginPath(); c.ellipse(q.x, q.y, 11, 7, q.a, 0, TAU); c.fill(); });
        this.cars.slice().sort((a, b) => a.p - b.p).forEach(cr => { const q = this.pos(cr.p, cr.lat); c.save(); c.translate(q.x, q.y); c.rotate(q.a + Math.PI / 2 - Math.PI / 2); c.fillStyle = cr.me ? sk.pal[0] : [sk.pal[1], sk.pal[2], '#8a5cf6', '#eee'][cr.hue % 4]; c.strokeStyle = sk.fg; c.lineWidth = cr.me ? 2.5 : 1.5; c.beginPath(); c.roundRect(-6, -11, 12, 22, 4); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(-4, -5, 8, 5); c.restore(); if (cr.slow > 0.05) txt(c, '~', q.x, q.y - 14, 14, sk.dim, 'center'); });
        const me = this.cars[0]; txt(c, 'LAP ' + Math.min(LAPS, me.lap + 1) + '/' + LAPS, 16, 26, 14, sk.fg, 'left', MONO); txt(c, ['', '1st', '2nd', '3rd', '4th'][this.place || 4], w - 14, 30, 28, sk.fg, 'right'); txt(c, this.t.toFixed(1) + 's', w / 2, this.cy, 22, sk.fg, 'center', MONO); txt(c, 'hold left / right', w / 2, h - 18, 11, sk.dim, 'center', MONO);
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  function makeSudoku(sk) {
    const solve = (g, cnt, lim) => { let i = g.indexOf(0); if (i < 0) return cnt + 1; const r = Math.floor(i / 9), c = i % 9, used = new Set(); for (let k = 0; k < 9; k++) { used.add(g[r * 9 + k]); used.add(g[k * 9 + c]); } const br = r - r % 3, bc = c - c % 3; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) used.add(g[(br + a) * 9 + bc + b]); for (const v of shuf([1, 2, 3, 4, 5, 6, 7, 8, 9])) { if (used.has(v)) continue; g[i] = v; cnt = solve(g, cnt, lim); if (cnt >= lim) { g[i] = 0; return cnt; } } g[i] = 0; return cnt; };
    const full = () => { const g = new Array(81).fill(0); const fill = () => { const i = g.indexOf(0); if (i < 0) return true; const r = Math.floor(i / 9), c = i % 9; for (const v of shuf([1, 2, 3, 4, 5, 6, 7, 8, 9])) { let ok = true; for (let k = 0; k < 9 && ok; k++) if (g[r * 9 + k] === v || g[k * 9 + c] === v) ok = false; const br = r - r % 3, bc = c - c % 3; for (let a = 0; a < 3 && ok; a++) for (let b = 0; b < 3; b++) if (g[(br + a) * 9 + bc + b] === v) ok = false; if (!ok) continue; g[i] = v; if (fill()) return true; g[i] = 0; } return false; }; fill(); return g; };
    return Object.assign({
      sk, hold: true, title: 'Sudoku', how: 'Tap a cell, then tap a number. 3 mistakes and you are out.',
      state: 'ready', score: 0, best: 0, lives: 3, dead: 0, shake: 0, flash: 0, floats: [], sol: null, g: null, given: null, sel: -1, t: 0, notes: false,
      geom() { this.cs = Math.floor(Math.min((this.w - 20) / 9, (this.h - 250) / 9)); this.gx = Math.floor((this.w - this.cs * 9) / 2); this.gy = 66; this.py = this.gy + this.cs * 9 + 24; this.pw = (this.w - 28) / 9; },
      layout() { this.geom(); },
      gen() { const s = full(), g = s.slice(), order = shuf([...Array(81).keys()]); let removed = 0; for (const i of order) { if (removed >= 44) break; const v = g[i]; g[i] = 0; const t = g.slice(); if (solve(t, 0, 2) !== 1) g[i] = v; else removed++; } this.sol = s; this.g = g; this.given = g.map(v => v > 0); },
      reset() { this.geom(); this.gen(); this.sel = -1; this.lives = 3; this.score = 0; this.t = 0; this.floats = []; this.state = 'ready'; },
      enter() { this.reset(); },
      put(v) {
        if (this.state !== 'run' || this.sel < 0 || this.given[this.sel] || this.g[this.sel] === this.sol[this.sel]) return;
        const cx = this.gx + (this.sel % 9) * this.cs + this.cs / 2, cy = this.gy + Math.floor(this.sel / 9) * this.cs;
        if (v === this.sol[this.sel]) { this.g[this.sel] = v; this.score += 10; this.best = Math.max(this.best, this.score); sfx(600, 0.08, 0.06, 'triangle'); if (this.g.every((q, i) => q === this.sol[i])) { this.score += Math.max(0, 300 - Math.round(this.t)); this.best = Math.max(this.best, this.score); this.msg = 'Solved in ' + Math.round(this.t) + 's'; this.state = 'dead'; this.dead = 0; JING('win'); } }
        else { sfx(130, 0.2, 0.06, 'sawtooth'); this.lives--; this.flash = 0.3; this.shake = 0.4; this.floats.push({ t: 'Nope', x: cx, y: cy, age: 0, c: 'bad' }); if (this.lives <= 0) { this.finish(); } }
      },
      bind(cv) { cv.addEventListener('pointerdown', e => { if (this.kick()) return; const p = ptrPos(cv, e), c = Math.floor((p[0] - this.gx) / this.cs), r = Math.floor((p[1] - this.gy) / this.cs); if (c >= 0 && c < 9 && r >= 0 && r < 9) { this.sel = r * 9 + c; sfx(420, 0.03, 0.03); return; } const k = Math.floor((p[0] - 14) / this.pw); if (p[1] > this.py && p[1] < this.py + 44 && k >= 0 && k < 9) this.put(k + 1); }); },
      key(e) { if (e.type !== 'keydown') return false; if (e.code >= 'Digit1' && e.code <= 'Digit9') { this.put(+e.code.slice(5)); return true; } if (this.sel >= 0) { const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -9, ArrowDown: 9 }[e.code]; if (d) { this.sel = clamp(this.sel + d, 0, 80); return true; } } return false; },
      tick(dt) { this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state === 'run') this.t += dt; },
      draw() {
        const c = this.ctx, w = this.w, sk = SK, cs = this.cs, gx = this.gx, gy = this.gy; drawBg(c, w, this.h);
        txt(c, String(this.score), 16, 28, 26, sk.fg, 'left'); txt(c, Math.floor(this.t / 60) + ':' + String(Math.floor(this.t % 60)).padStart(2, '0'), w / 2, 26, 14, sk.dim, 'center', MONO); for (let i = 0; i < 3; i++) txt(c, '✕', w - 14 - i * 18, 28, 16, i < this.lives ? sk.dim : sk.bad, 'right', MONO);
        c.fillStyle = sk.panel; c.fillRect(gx, gy, cs * 9, cs * 9); const sv = this.sel >= 0 ? this.g[this.sel] : 0;
        for (let i = 0; i < 81; i++) { const r = Math.floor(i / 9), q = i % 9, X = gx + q * cs, Y = gy + r * cs; if (this.sel >= 0) { const sr = Math.floor(this.sel / 9), sc = this.sel % 9; if (i === this.sel) { c.fillStyle = sk.pal[1]; c.globalAlpha = 0.55; c.fillRect(X, Y, cs, cs); c.globalAlpha = 1; } else if (sv && this.g[i] === sv) { c.fillStyle = sk.pal[2]; c.globalAlpha = 0.3; c.fillRect(X, Y, cs, cs); c.globalAlpha = 1; } else if (sr === r || sc === q || (Math.floor(sr / 3) === Math.floor(r / 3) && Math.floor(sc / 3) === Math.floor(q / 3))) { c.fillStyle = sk.dim; c.globalAlpha = 0.18; c.fillRect(X, Y, cs, cs); c.globalAlpha = 1; } } if (this.g[i]) txt(c, String(this.g[i]), X + cs / 2, Y + cs * 0.72, cs * 0.6, this.given[i] ? sk.pfg : sk.pal[0], 'center', this.given[i] ? undefined : MONO); }
        c.strokeStyle = sk.line; for (let i = 0; i <= 9; i++) { c.lineWidth = i % 3 ? 1 : 3; c.beginPath(); c.moveTo(gx + i * cs, gy); c.lineTo(gx + i * cs, gy + 9 * cs); c.moveTo(gx, gy + i * cs); c.lineTo(gx + 9 * cs, gy + i * cs); c.stroke(); }
        for (let k = 0; k < 9; k++) { const left = this.g.filter(v => v === k + 1).length; box(c, 14 + k * this.pw + 2, this.py, this.pw - 4, 44, { fill: left >= 9 ? sk.dim : sk.panel, r: Math.min(sk.r, 8), hard: Math.min(sk.hard, 2), soft: 0, lw: sk.lw ? 2 : 0 }); txt(c, String(k + 1), 14 + k * this.pw + this.pw / 2, this.py + 30, 20, sk.pfg, 'center'); }
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  const WS_WORDS = ['GREG', 'SNAP', 'PIXEL', 'JUMP', 'COIN', 'LEVEL', 'BOSS', 'QUEST', 'SCORE', 'CRATE', 'MARIO'.replace('MARIO', 'ROBOT'), 'GALAXY', 'ARCADE', 'COMBO', 'SPAWN', 'LOOT', 'ZONE', 'HERO', 'MAGIC', 'TOWER', 'FLIP', 'RACE', 'SHOOT', 'PUZZLE'];
  function makeWordSearch(sk) {
    const N = 8, DIRS = [[0, 1], [1, 0], [1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1], [-1, 1]];
    return Object.assign({
      sk, hold: true, title: 'Word Search', how: 'Drag across letters in a straight line to circle a word. Find all 6.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], grid: null, words: [], found: [], a: null, b: null, t: 0, left: 90, rounds: 0, keep: false,
      geom() { this.cs = Math.floor(Math.min((this.w - 20) / N, (this.h - 270) / N)); this.gx = Math.floor((this.w - this.cs * N) / 2); this.gy = 76; },
      layout() { this.geom(); },
      gen() { for (let tries = 0; tries < 50; tries++) { const g = []; for (let i = 0; i < N * N; i++) g.push(''); const ws = shuf(WS_WORDS.filter(x => x.length <= N)).slice(0, 6), placed = []; ws.forEach(wd => { for (let t = 0; t < 80; t++) { const d = pick(DIRS), r = Math.floor(rand(0, N)), c = Math.floor(rand(0, N)), er = r + d[0] * (wd.length - 1), ec = c + d[1] * (wd.length - 1); if (er < 0 || ec < 0 || er >= N || ec >= N) continue; let ok = true; for (let k = 0; k < wd.length; k++) { const ch = g[(r + d[0] * k) * N + c + d[1] * k]; if (ch && ch !== wd[k]) ok = false; } if (!ok) continue; for (let k = 0; k < wd.length; k++) g[(r + d[0] * k) * N + c + d[1] * k] = wd[k]; placed.push({ w: wd, r, c, d }); return; } }); if (placed.length === 6) { for (let i = 0; i < g.length; i++) if (!g[i]) g[i] = String.fromCharCode(65 + Math.floor(rand(0, 26))); this.grid = g; this.words = placed; return; } } },
      reset() { this.geom(); this.gen(); this.found = []; this.a = this.b = null; this.floats = []; this.left = 90; if (!this.keep) { this.score = 0; this.rounds = 0; } this.keep = false; this.state = 'ready'; },
      enter() { this.reset(); },
      cell(p) { const c = Math.floor((p[0] - this.gx) / this.cs), r = Math.floor((p[1] - this.gy) / this.cs); return c >= 0 && r >= 0 && c < N && r < N ? [r, c] : null; },
      snap(a, b) { let dr = b[0] - a[0], dc = b[1] - a[1]; if (!dr && !dc) return [a]; const n = Math.max(Math.abs(dr), Math.abs(dc)); let sr = Math.sign(dr), sc = Math.sign(dc); if (Math.abs(dr) !== Math.abs(dc) && dr && dc) { if (Math.abs(dr) > Math.abs(dc)) sc = 0; else sr = 0; } const m = sr && sc ? Math.min(Math.abs(dr), Math.abs(dc)) : n; const out = []; for (let k = 0; k <= m; k++) out.push([a[0] + sr * k, a[1] + sc * k]); return out; },
      bind(cv) {
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; if (this.state !== 'run') return; const c = this.cell(ptrPos(cv, e)); if (c) { this.a = c; this.b = c; try { cv.setPointerCapture(e.pointerId); } catch (_) {} } });
        cv.addEventListener('pointermove', e => { if (!this.a) return; const c = this.cell(ptrPos(cv, e)); if (c) this.b = c; });
        const up = () => { if (!this.a) return; const cells = this.snap(this.a, this.b), s = cells.map(q => this.grid[q[0] * N + q[1]]).join(''), rs = s.split('').reverse().join(''); const hit = this.words.find(w => !this.found.includes(w.w) && (w.w === s || w.w === rs)); this.a = this.b = null; if (hit) { this.found.push(hit.w); const pts = hit.w.length * 10; this.score += pts; this.best = Math.max(this.best, this.score); this.floats.push({ t: hit.w + ' +' + pts, x: this.w / 2, y: this.gy + this.cs * N + 30, age: 0, c: 'good' }); sfx(700, 0.12, 0.07, 'triangle'); if (this.found.length >= 6) { this.score += Math.round(this.left); this.best = Math.max(this.best, this.score); this.keep = true; this.msg = 'All found!'; this.state = 'dead'; this.dead = 0; JING('win'); } } else if (cells.length > 1) sfx(160, 0.06, 0.04, 'square'); };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { this.a = this.b = null; });
      },
      tick(dt) { this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return; this.left -= dt; if (this.left <= 0) { this.msg = this.found.length + ' of 6 found'; this.state = 'dead'; this.dead = 0; JING('over'); } },
      draw() {
        const c = this.ctx, w = this.w, sk = SK, cs = this.cs, gx = this.gx, gy = this.gy; drawBg(c, w, this.h);
        txt(c, String(this.score), 16, 28, 26, sk.fg, 'left'); txt(c, Math.ceil(this.left) + 's', w - 14, 28, 22, this.left < 15 ? sk.bad : sk.fg, 'right', MONO);
        box(c, gx - 4, gy - 4, cs * N + 8, cs * N + 8, { fill: sk.panel, r: Math.min(sk.r, 10), hard: Math.min(sk.hard, 3), soft: 0, lw: sk.lw });
        this.words.forEach(wd => { if (!this.found.includes(wd.w)) return; const x0 = gx + wd.c * cs + cs / 2, y0 = gy + wd.r * cs + cs / 2, x1 = x0 + wd.d[1] * (wd.w.length - 1) * cs, y1 = y0 + wd.d[0] * (wd.w.length - 1) * cs; c.lineCap = 'round'; c.lineWidth = cs * 0.7; c.strokeStyle = sk.pal[1]; c.globalAlpha = 0.6; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.globalAlpha = 1; });
        if (this.a) { const cells = this.snap(this.a, this.b), f = cells[0], l = cells[cells.length - 1]; c.lineCap = 'round'; c.lineWidth = cs * 0.7; c.strokeStyle = sk.pal[2]; c.globalAlpha = 0.55; c.beginPath(); c.moveTo(gx + f[1] * cs + cs / 2, gy + f[0] * cs + cs / 2); c.lineTo(gx + l[1] * cs + cs / 2, gy + l[0] * cs + cs / 2); c.stroke(); c.globalAlpha = 1; }
        for (let i = 0; i < N * N; i++) txt(c, this.grid[i], gx + (i % N) * cs + cs / 2, gy + Math.floor(i / N) * cs + cs * 0.68, cs * 0.55, sk.pfg, 'center', MONO);
        const wy = gy + cs * N + 56, cw = (w - 28) / 3; this.words.forEach((wd, i) => { const x = 14 + (i % 3) * cw + cw / 2, y = wy + Math.floor(i / 3) * 26, f = this.found.includes(wd.w); txt(c, wd.w, x, y, 14, f ? sk.dim : sk.fg, 'center', MONO); if (f) { c.fillStyle = sk.dim; c.fillRect(x - wd.w.length * 4.2, y - 5, wd.w.length * 8.4, 2); } });
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  function makeInc(sk) {
    const UP = [['Lemonade stand', 15, 1], ['Game studio', 100, 6], ['Greg factory', 600, 30], ['Greg bank', 3000, 140], ['Greg moon base', 15000, 700]];
    return Object.assign({
      sk, hold: true, title: 'Greg Inc.', how: 'Tap to earn. Buy businesses that earn for you. 60 seconds, biggest bank wins.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], money: 0, own: [0, 0, 0, 0, 0], left: 60, per: 1, total: 0, pulse: 0,
      geom() { this.ty = 70; this.th = Math.max(110, this.h * 0.26); this.uy = this.ty + this.th + 50; this.uh = Math.min(48, (this.h - this.uy - 8) / 5); },
      layout() { this.geom(); },
      cost(i) { return Math.ceil(UP[i][1] * Math.pow(1.17, this.own[i])); },
      rate() { return this.own.reduce((s, n, i) => s + n * UP[i][2], 0); },
      reset() { this.geom(); this.money = 0; this.own = [0, 0, 0, 0, 0]; this.left = 60; this.total = 0; this.score = 0; this.floats = []; this.state = 'ready'; },
      enter() { this.reset(); },
      fmt(n) { return n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? (n / 1e3).toFixed(1) + 'K' : String(Math.floor(n)); },
      bind(cv) { cv.addEventListener('pointerdown', e => { if (this.kick()) return; if (this.state !== 'run') return; const p = ptrPos(cv, e); if (p[1] >= this.ty && p[1] < this.ty + this.th) { const g = this.per + Math.floor(this.rate() * 0.05); this.money += g; this.total += g; this.score = Math.floor(this.total); this.best = Math.max(this.best, this.score); this.pulse = 0.12; this.floats.push({ t: '+' + g, x: p[0], y: p[1] - 10, age: 0, c: 'good' }); sfx(500 + Math.random() * 100, 0.04, 0.04, 'square'); return; } const i = Math.floor((p[1] - this.uy) / this.uh); if (i >= 0 && i < 5 && p[1] < this.uy + this.uh * 5) { const k = this.cost(i); if (this.money >= k) { this.money -= k; this.own[i]++; sfx(300 + i * 100, 0.1, 0.06, 'triangle'); } else sfx(130, 0.06, 0.04, 'square'); } }); },
      tick(dt) { this.decay(dt); this.pulse = Math.max(0, this.pulse - dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return; this.left -= dt; const g = this.rate() * dt; this.money += g; this.total += g; this.score = Math.floor(this.total); this.best = Math.max(this.best, this.score); if (this.left <= 0) { this.msg = 'Empire worth $' + this.fmt(this.score); this.state = 'dead'; this.dead = 0; JING(this.score > 4000 ? 'win' : 'over'); } },
      draw() {
        const c = this.ctx, w = this.w, sk = SK; drawBg(c, w, this.h);
        txt(c, '$' + this.fmt(this.money), 16, 38, 30, sk.fg, 'left'); txt(c, '$' + this.fmt(this.rate()) + '/s', 16, 56, 11, sk.dim, 'left', MONO); txt(c, Math.ceil(this.left) + 's', w - 14, 34, 22, this.left < 10 ? sk.bad : sk.fg, 'right', MONO);
        const pl = this.pulse * 40; box(c, 14 - pl / 4, this.ty - pl / 4, w - 28 - 58 + pl / 2, this.th + pl / 2, { fill: sk.pal[0], r: Math.min(sk.r + 6, 20), hard: Math.min(sk.hard, 4), soft: 0, lw: sk.lw }); txt(c, 'TAP TO EARN', 14 + (w - 28 - 58) / 2, this.ty + this.th / 2 + 8, 22, '#ffffff', 'center'); txt(c, '+$' + (this.per + Math.floor(this.rate() * 0.05)) + ' per tap', 14 + (w - 28 - 58) / 2, this.ty + this.th / 2 + 28, 11, 'rgba(255,255,255,.8)', 'center', MONO);
        for (let i = 0; i < 5; i++) { const y = this.uy + i * this.uh, k = this.cost(i), ok = this.money >= k, ww = w - 28 - 58; box(c, 14, y + 2, ww, this.uh - 4, { fill: ok ? sk.panel : sk.bg[1], r: Math.min(sk.r, 10), hard: ok ? Math.min(sk.hard, 2) : 0, soft: 0, lw: sk.lw ? 2 : 0 }); c.globalAlpha = ok ? 1 : 0.5; txt(c, UP[i][0], 24, y + this.uh / 2 - 1, 13, sk.pfg, 'left'); txt(c, 'owned ' + this.own[i] + '  +$' + UP[i][2] + '/s', 24, y + this.uh / 2 + 13, 10, sk.dim, 'left', MONO); txt(c, '$' + this.fmt(k), 14 + ww - 10, y + this.uh / 2 + 5, 14, ok ? sk.good : sk.pfg, 'right', MONO); c.globalAlpha = 1; }
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  function makeBoss(sk) {
    return Object.assign({
      sk, hold: true, title: 'Boss Rush', how: 'Drag to dodge. You shoot automatically. Bring the boss down through 3 phases.',
      state: 'ready', score: 0, best: 0, lives: 3, dead: 0, shake: 0, flash: 0, floats: [], px: 0, py: 0, tx: 0, ty: 0, bx: 0, by: 0, hp: 1, bl: [], eb: [], t: 0, cd: 0, ac: 0, inv: 0, phase: 1, boss: 1, parts: [],
      layout() {},
      reset() { this.px = this.tx = this.w / 2; this.py = this.ty = this.h * 0.82; this.bx = this.w / 2; this.by = this.h * 0.2; this.hp = 1; this.bl = []; this.eb = []; this.t = 0; this.cd = 0; this.ac = 1.5; this.inv = 1; this.phase = 1; this.boss = 1; this.score = 0; this.lives = 3; this.parts = []; this.floats = []; this.state = 'ready'; },
      enter() { this.reset(); },
      bind(cv) { const mv = e => { const p = ptrPos(cv, e); this.tx = p[0]; this.ty = p[1] - 50; }; cv.addEventListener('pointerdown', e => { if (this.kick()) return; mv(e); try { cv.setPointerCapture(e.pointerId); } catch (_) {} }); cv.addEventListener('pointermove', mv); },
      key(e) { if (this.state !== 'run' || e.type !== 'keydown') return false; const d = { ArrowLeft: [-60, 0], ArrowRight: [60, 0], ArrowUp: [0, -60], ArrowDown: [0, 60] }[e.code]; if (!d) return false; this.tx = clamp(this.px + d[0], 10, this.w - 10); this.ty = clamp(this.py + d[1], 10, this.h - 10); return true; },
      fire() { const ph = this.phase, n = this.boss, sp = 130 + n * 12 + ph * 15; this.ac = Math.max(0.7, 1.7 - ph * 0.25 - n * 0.05); const k = Math.floor(this.t * 10) % 3;
        if (ph === 1) { const a0 = Math.atan2(this.py - this.by, this.px - this.bx); for (let i = -2; i <= 2; i++) this.eb.push({ x: this.bx, y: this.by, vx: Math.cos(a0 + i * 0.22) * sp, vy: Math.sin(a0 + i * 0.22) * sp }); }
        else if (ph === 2) { const n2 = 14, off = rand(0, TAU); for (let i = 0; i < n2; i++) { const a = off + i / n2 * TAU; this.eb.push({ x: this.bx, y: this.by, vx: Math.cos(a) * sp * 0.8, vy: Math.sin(a) * sp * 0.8 }); } }
        else { const a0 = Math.atan2(this.py - this.by, this.px - this.bx); for (let i = 0; i < 3; i++) this.eb.push({ x: this.bx, y: this.by, vx: Math.cos(a0 + (i - 1) * 0.3) * sp * 1.2, vy: Math.sin(a0 + (i - 1) * 0.3) * sp * 1.2 }); const off = this.t; for (let i = 0; i < 8; i++) { const a = off + i / 8 * TAU; this.eb.push({ x: this.bx, y: this.by, vx: Math.cos(a) * sp * 0.7, vy: Math.sin(a) * sp * 0.7 }); } }
        sfx(220, 0.08, 0.04, 'sawtooth'); },
      tick(dt) {
        this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return; this.t += dt; const w = this.w, h = this.h;
        this.px += (this.tx - this.px) * Math.min(1, dt * 12); this.py += (this.ty - this.py) * Math.min(1, dt * 12); this.px = clamp(this.px, 10, w - 10); this.py = clamp(this.py, 70, h - 10); this.inv = Math.max(0, this.inv - dt);
        this.bx = w / 2 + Math.sin(this.t * (0.6 + this.phase * 0.2)) * w * 0.32; this.by = h * 0.18 + Math.sin(this.t * 0.9) * 14;
        this.ac -= dt; if (this.ac <= 0) this.fire();
        this.cd -= dt; if (this.cd <= 0) { this.cd = 0.14; this.bl.push({ x: this.px - 5, y: this.py - 10, vy: -520 }, { x: this.px + 5, y: this.py - 10, vy: -520 }); }
        this.bl.forEach(b => { b.y += b.vy * dt; if (Math.abs(b.x - this.bx) < 34 && Math.abs(b.y - this.by) < 26) { b.dead = true; this.hp -= 0.0065 / (1 + this.boss * 0.25); this.score += 2; this.best = Math.max(this.best, this.score); } }); this.bl = this.bl.filter(b => !b.dead && b.y > -10);
        this.eb.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; if (!this.inv && Math.hypot(b.x - this.px, b.y - this.py) < 9) { b.dead = true; this.inv = 1.5; buzz(40); this.eb = this.eb.filter(q => Math.hypot(q.x - this.px, q.y - this.py) > 50); this.hurt('Hit!', this.px, this.py); } }); this.eb = this.eb.filter(b => !b.dead && b.x > -20 && b.x < w + 20 && b.y > -20 && b.y < h + 20);
        const np = this.hp > 0.66 ? 1 : this.hp > 0.33 ? 2 : 3; if (np !== this.phase) { this.phase = np; this.eb = []; this.floats.push({ t: 'Phase ' + np, x: w / 2, y: h * 0.4, age: 0, c: 'bad' }); this.flash = 0.2; sfx(90, 0.4, 0.07, 'sawtooth'); }
        if (this.hp <= 0) { this.score += 200 * this.boss; this.best = Math.max(this.best, this.score); this.floats.push({ t: 'BOSS DOWN +' + 200 * this.boss, x: w / 2, y: h * 0.4, age: 0, c: 'good' }); JING('win'); this.boss++; this.hp = 1; this.phase = 1; this.eb = []; this.ac = 2; this.inv = 2; }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK; drawBg(c, w, h);
        this.eb.forEach(b => { dot(c, b.x, b.y, 5, sk.pal[0], { lw: 0 }); dot(c, b.x, b.y, 2, '#fff', { lw: 0 }); }); c.fillStyle = sk.pal[3]; this.bl.forEach(b => c.fillRect(b.x - 1.5, b.y - 7, 3, 12));
        const bx = this.bx, by = this.by; c.fillStyle = sk.pal[0]; c.strokeStyle = sk.fg; c.lineWidth = 3; c.beginPath(); c.moveTo(bx - 34, by - 12); c.lineTo(bx, by + 28); c.lineTo(bx + 34, by - 12); c.lineTo(bx + 18, by - 26); c.lineTo(bx - 18, by - 26); c.closePath(); c.fill(); c.stroke(); dot(c, bx, by - 4, 8 + this.phase * 2, sk.pal[1], { lw: 0 }); dot(c, bx, by - 4, 4, '#000', { lw: 0 });
        if (this.state !== 'dead' && (this.inv <= 0 || Math.floor(this.inv * 10) % 2)) { c.fillStyle = sk.pal[2]; c.strokeStyle = sk.fg; c.lineWidth = 2; c.beginPath(); c.moveTo(this.px, this.py - 12); c.lineTo(this.px + 10, this.py + 9); c.lineTo(this.px, this.py + 4); c.lineTo(this.px - 10, this.py + 9); c.closePath(); c.fill(); c.stroke(); dot(c, this.px, this.py, 3, '#fff', { lw: 0 }); }
        box(c, 16, 28, w - 32, 10, { fill: 'rgba(255,255,255,.15)', r: 5, hard: 0, soft: 0, lw: 0 }); box(c, 16, 28, Math.max(6, (w - 32) * Math.max(0, this.hp)), 10, { fill: sk.pal[0], r: 5, hard: 0, soft: 0, lw: 0 });
        txt(c, 'BOSS ' + this.boss, 16, 56, 12, sk.dim, 'left', MONO); txt(c, String(this.score), w - 14, 58, 18, sk.fg, 'right'); for (let i = 0; i < this.lives; i++) txt(c, '♥', 16 + i * 18, h - 14, 16, sk.pal[0], 'left');
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  skin('dusk', { bg: ['#ffb199', '#6a4c93'], pat: 'none', patc: 'rgba(255,255,255,.1)', fg: '#ffffff', dim: '#ffe3d6', panel: '#fff1e8', pfg: '#3b2a5a', dark: true, line: '#3b2a5a', lw: 0, soft: 10, shc: 'rgba(40,10,70,.35)', r: 8, pal: ['#ff6b6b', '#ffd166', '#06d6a0', '#118ab2'], good: '#06d6a0', bad: '#ff6b6b', font: '"DM Serif Display","Georgia",serif', fw: 400, fs: 1, mono: '"DM Mono","Courier New",monospace', mw: 500, ms: 0.9, veil: 'rgba(60,30,100,.8)', vfg: '#ffffff', slide: '#3b2a5a', sbgc: '#3b2a5a', sfg: '#ffffff', sdim: '#ffd9c7', stag: '#ffd166', tsize: 28, tfw: 400, tls: '0', frame: 'border-radius:22px;box-shadow:0 14px 32px rgba(60,20,100,.45)' });
  skin('track', { bg: ['#3a7d44', '#2f6b39'], pat: 'stripes', patc: 'rgba(255,255,255,.05)', fg: '#ffffff', dim: '#cde8d2', panel: '#2a2a2e', pfg: '#ffffff', dark: true, line: '#e63946', lw: 0, r: 4, pal: ['#e63946', '#ffd60a', '#4cc9f0', '#44444c'], good: '#4cc9f0', bad: '#e63946', font: '"Racing Sans One","Impact",sans-serif', fw: 400, fs: 1, mono: '"Share Tech Mono","Courier New",monospace', mw: 400, ms: 1, dcase: 'upper', veil: 'rgba(30,60,35,.84)', vfg: '#ffffff', slide: '#1e4a26', sbgc: '#1e4a26', sfg: '#ffffff', sdim: '#b8dcc0', stag: '#ffd60a', tsize: 27, tfw: 400, tls: '.04em', tcase: 'uppercase', frame: 'box-shadow:0 0 0 3px #e63946,0 0 0 6px #fff' });
  skin('newsprint', { bg: ['#ece8dc', '#e3ddcc'], pat: 'dots', patc: 'rgba(0,0,0,.05)', fg: '#1a1a1a', dim: '#6d6a60', panel: '#f9f6ec', pfg: '#1a1a1a', line: '#1a1a1a', lw: 1.5, r: 2, pal: ['#1d4ed8', '#fde047', '#86efac', '#e5e0cf'], good: '#16a34a', bad: '#b91c1c', font: '"Old Standard TT","Times New Roman",serif', fw: 700, fs: 1, mono: '"Special Elite","Courier New",monospace', mw: 400, ms: 0.95, veil: 'rgba(236,232,220,.88)', vfg: '#1a1a1a', slide: '#1a1a1a', sbgc: '#1a1a1a', sfg: '#f5f1e4', sdim: '#b9b4a4', stag: '#fde047', tsize: 26, tfw: 700, tls: '0', frame: 'box-shadow:0 0 0 2px #1a1a1a,4px 4px 0 2px #1a1a1a' });
  skin('highlighter', { bg: ['#fffbe0', '#fff6c2'], pat: 'lines', patc: 'rgba(60,120,220,.12)', fg: '#23303f', dim: '#7a8794', panel: '#ffffff', pfg: '#23303f', line: '#23303f', lw: 2, r: 12, pal: ['#ff5d8f', '#ffe14d', '#5eead4', '#a78bfa'], good: '#10b981', bad: '#ef4444', font: '"Caveat","Comic Sans MS",cursive', fw: 700, fs: 1.15, mono: '"Patrick Hand","Courier New",monospace', mw: 400, ms: 1.1, veil: 'rgba(255,251,224,.88)', vfg: '#23303f', slide: '#fff6c2', sbgc: '#fff6c2', sfg: '#23303f', sdim: '#7a8794', stag: '#ff5d8f', tsize: 30, tfw: 700, tls: '0', frame: 'border-radius:16px;box-shadow:0 0 0 2px #23303f' });
  skin('bank', { bg: ['#0e3b2e', '#0a2b22'], pat: 'diamonds', patc: 'rgba(212,175,55,.08)', fg: '#f5e6a8', dim: '#9fb8a8', panel: '#145240', pfg: '#f5e6a8', dark: true, line: '#d4af37', lw: 2, r: 6, pal: ['#d4af37', '#2dd4bf', '#f472b6', '#818cf8'], good: '#2dd4bf', bad: '#f87171', font: '"Cinzel","Times New Roman",serif', fw: 700, fs: 0.92, mono: '"IBM Plex Mono","Courier New",monospace', mw: 500, ms: 0.9, veil: 'rgba(10,43,34,.86)', vfg: '#f5e6a8', slide: '#0a2b22', sbgc: '#0a2b22', sfg: '#f5e6a8', sdim: '#9fb8a8', stag: '#d4af37', tsize: 25, tfw: 700, tls: '.05em', tcase: 'uppercase', frame: 'box-shadow:0 0 0 2px #d4af37,0 0 0 5px #0a2b22,0 0 0 6px #d4af37' });
  skin('crimson', { bg: ['#1a0508', '#33080f'], pat: 'speck', patc: 'rgba(255,80,80,.1)', fg: '#ffe8e8', dim: '#b07078', panel: '#4a0d18', pfg: '#ffe8e8', dark: true, line: '#ff3b3b', lw: 1.5, r: 4, glow: 6, pal: ['#ff3b3b', '#ffb400', '#5cf2c0', '#7cc4ff'], good: '#5cf2c0', bad: '#ff3b3b', font: '"Metal Mania","Impact",sans-serif', fw: 400, fs: 1, mono: '"VT323","Courier New",monospace', mw: 400, ms: 1.15, dcase: 'upper', veil: 'rgba(26,5,8,.86)', vfg: '#ffe8e8', slide: '#1a0508', sbgc: '#1a0508', sfg: '#ffe8e8', sdim: '#c08a90', stag: '#ffb400', tsize: 26, tfw: 400, tls: '.06em', tcase: 'uppercase', frame: 'box-shadow:0 0 0 2px #ff3b3b,0 0 28px rgba(255,59,59,.45)' });

  NEW_SLIDES.push(
    mk(makeWobble(SKINS.dusk), 'Tower Wobble', SKINS.dusk, 'Stack the blocks as high as you can. Miss the edge and the overhang falls off.', '#stacker #tower #satisfying', 7.8e9, 2.2e9, 640e6, 'wobble'),
    mk(makeGP(SKINS.track), 'Grand Prix', SKINS.track, 'Three laps against three rivals. Dodge the oil and find your lane.', '#racing #grandprix #laps', 6.6e9, 1.7e9, 480e6, 'race'),
    mk(makeSudoku(SKINS.newsprint), 'Sudoku', SKINS.newsprint, 'A fresh puzzle every time, with exactly one solution. Three mistakes allowed.', '#sudoku #brain #puzzle', 2.9e9, 610e6, 120e6, 'sudoku'),
    mk(makeWordSearch(SKINS.highlighter), 'Word Search', SKINS.highlighter, 'Six hidden words, ninety seconds. Drag across the letters to circle them.', '#wordsearch #words #chill', 3.2e9, 720e6, 140e6, 'wordsearch'),
    mk(makeInc(SKINS.bank), 'Greg Inc.', SKINS.bank, 'Tap, invest, expand. Turn a lemonade stand into a moon base in 60 seconds.', '#tycoon #idle #money', 5.7e9, 1.3e9, 330e6, 'tycoon'),
    mk(makeBoss(SKINS.crimson), 'Boss Rush', SKINS.crimson, 'One boss, three phases, endless bullets. Drag to dodge, the ship does the shooting.', '#boss #bullethell #hard', 8.1e9, 2.4e9, 700e6, 'boss')
  );

