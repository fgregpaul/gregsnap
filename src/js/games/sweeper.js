  /* --- Sweeper (minesweeper) --- */
  function makeSweeper(sk) {
    const N = 9, M = 10;
    return Object.assign({
      sk, hold: true, title: 'Sweeper', how: 'Tap to dig. Hold or use FLAG to mark mines.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], g: [], placed: false, flag: false, t: 0, press: null, longT: 0, long: false, boom: null, open: 0,
      geom() { this.c = Math.floor(Math.min((this.w - 22) / N, (this.h - 170) / N)); this.gx = Math.floor((this.w - this.c * N) / 2); this.gy = 76; this.btn = { x: this.w / 2 - 80, y: this.gy + this.c * N + 24, w: 160, h: 42 }; },
      layout() { this.geom(); },
      reset() { this.geom(); this.g = []; for (let y = 0; y < N; y++) { this.g.push([]); for (let x = 0; x < N; x++) this.g[y].push({ m: false, a: 0, o: false, f: false }); } this.placed = false; this.flag = false; this.t = 0; this.score = 0; this.open = 0; this.boom = null; this.press = null; this.floats = []; this.state = 'ready'; },
      enter() { this.reset(); },
      nb(x, y, fn) { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < N && ny < N) fn(nx, ny); } },
      place(sx, sy) {
        let n = 0; while (n < M) { const x = Math.floor(rand(0, N)), y = Math.floor(rand(0, N)); if (this.g[y][x].m || (Math.abs(x - sx) <= 1 && Math.abs(y - sy) <= 1)) continue; this.g[y][x].m = true; n++; }
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let a = 0; this.nb(x, y, (nx, ny) => { if (this.g[ny][nx].m) a++; }); this.g[y][x].a = a; }
        this.placed = true;
      },
      dig(x, y) {
        const cl = this.g[y][x]; if (cl.o || cl.f) return; if (!this.placed) this.place(x, y);
        if (cl.m) { cl.o = true; this.boom = [x, y]; this.shake = 0.9; this.flash = 0.5; sfx(110, 0.5, 0.08, 'sawtooth'); buzz(120); this.msg = 'Boom.'; this.score = this.open; this.finish(); this.msg = 'Boom.'; return; }
        const st = [[x, y]]; let n = 0;
        while (st.length) { const p = st.pop(), q = this.g[p[1]][p[0]]; if (q.o || q.f) continue; q.o = true; n++; if (q.a === 0) this.nb(p[0], p[1], (nx, ny) => { if (!this.g[ny][nx].o) st.push([nx, ny]); }); }
        this.open += n; this.score = this.open; sfx(300 + Math.min(n, 12) * 30, 0.06, 0.04);
        if (this.open >= N * N - M) { this.score += 100 + Math.max(0, 200 - Math.floor(this.t)); this.msg = 'Cleared!'; this.best = Math.max(this.best, this.score); this.state = 'dead'; this.dead = 0; sfx(720, 0.4, 0.07); buzz(40); }
        this.best = Math.max(this.best, this.score);
      },
      flg(x, y) { const cl = this.g[y][x]; if (cl.o) return; cl.f = !cl.f; sfx(cl.f ? 520 : 400, 0.05, 0.04); buzz(15); },
      cellAt(p) { const x = Math.floor((p[0] - this.gx) / this.c), y = Math.floor((p[1] - this.gy) / this.c); return x >= 0 && y >= 0 && x < N && y < N ? [x, y] : null; },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          if (this.kick()) return; const p = ptrPos(cv, e), b = this.btn;
          if (p[0] >= b.x && p[0] <= b.x + b.w && p[1] >= b.y && p[1] <= b.y + b.h) { this.flag = !this.flag; sfx(480, 0.05, 0.04); return; }
          const c = this.cellAt(p); if (!c) return; this.press = c; this.long = false; this.longT = 0.38;
        });
        const up = () => { if (!this.press) return; const c = this.press; this.press = null; if (this.long || this.state !== 'run') return; if (this.flag) this.flg(c[0], c[1]); else this.dig(c[0], c[1]); };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { this.press = null; });
      },
      tick(dt) {
        this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        if (this.placed) this.t += dt;
        if (this.press && !this.long) { this.longT -= dt; if (this.longT <= 0) { this.long = true; this.flg(this.press[0], this.press[1]); } }
      },
      draw() {
        const c = this.ctx, w = this.w, sk = SK, cs = this.c, gx = this.gx, gy = this.gy;
        drawBg(c, w, this.h);
        let fl = 0; this.g.forEach(r => r.forEach(q => { if (q.f) fl++; }));
        txt(c, 'MINES ' + (M - fl), 16, 30, 20, sk.fg, 'left'); txt(c, String(Math.floor(this.t)) + 's', w - 16, 30, 20, sk.fg, 'right'); txt(c, 'SCORE ' + this.score, w / 2, 56, 11, sk.dim, 'center', MONO);
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 5, rand(-1, 1) * this.shake * 5);
        box(c, gx - 5, gy - 5, cs * N + 10, cs * N + 10, { fill: sk.panel, r: Math.min(sk.r, 10) });
        const NC = [sk.pal[1], sk.good, sk.bad, sk.pal[3], sk.pal[0], sk.pal[2], sk.fg, sk.dim];
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
          const q = this.g[y][x], X = gx + x * cs, Y = gy + y * cs, show = q.o || (this.state === 'dead' && q.m && this.msg === 'Boom.');
          if (!show) {
            const pr = this.press && this.press[0] === x && this.press[1] === y; box(c, X + 1.5, Y + 1.5, cs - 3, cs - 3, { fill: pr ? sk.dim : sk.pal[(x + y) % 2 ? 3 : 1], r: Math.min(sk.r, 6), hard: 0, soft: 0, lw: sk.lw ? Math.min(2, sk.lw) : 0 });
            if (q.f) { c.fillStyle = sk.bad; c.beginPath(); c.moveTo(X + cs * 0.38, Y + cs * 0.2); c.lineTo(X + cs * 0.74, Y + cs * 0.36); c.lineTo(X + cs * 0.38, Y + cs * 0.52); c.fill(); c.fillStyle = sk.fg; c.fillRect(X + cs * 0.35, Y + cs * 0.2, 2.2, cs * 0.6); }
          } else {
            const hitM = this.boom && this.boom[0] === x && this.boom[1] === y;
            box(c, X + 1.5, Y + 1.5, cs - 3, cs - 3, { fill: hitM ? sk.bad : sk.bg[1], r: Math.min(sk.r, 6), hard: 0, soft: 0, lw: 0 });
            if (q.m) { dot(c, X + cs / 2, Y + cs / 2, cs * 0.24, sk.fg, { lw: 0 }); c.fillStyle = sk.fg; c.fillRect(X + cs / 2 - 1, Y + cs * 0.15, 2, cs * 0.7); c.fillRect(X + cs * 0.15, Y + cs / 2 - 1, cs * 0.7, 2); }
            else if (q.a) txt(c, String(q.a), X + cs / 2, Y + cs / 2 + 1, cs * 0.6, NC[q.a - 1], 'center');
          }
        }
        c.restore();
        const b = this.btn; box(c, b.x, b.y, b.w, b.h, { fill: this.flag ? sk.bad : sk.panel, r: Math.min(sk.r, 12), hard: Math.min(sk.hard, 3) });
        txt(c, this.flag ? 'FLAG MODE' : 'DIG MODE', b.x + b.w / 2, b.y + b.h / 2, 15, this.flag ? onC(sk.bad) : sk.pfg, 'center');
        txt(c, 'tap button to switch', w / 2, b.y + b.h + 16, 11, sk.dim, 'center', MONO);
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

