  /* --- Crush (match 3) --- */
  function makeCrush(sk) {
    const N = 7, TY = 5;
    return Object.assign({
      sk, hold: true, title: 'Crush', how: 'Swap neighbors to line up 3 or more. You have 20 moves.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], g: [], phase: 'idle', pt: 0, sel: null, moves: 20, combo: 0, sw: null, down: null,
      geom() { this.cs = Math.floor(Math.min((this.w - 20) / N, (this.h - 150) / N)); this.gx = Math.floor((this.w - this.cs * N) / 2); this.gy = 92; },
      layout() { this.geom(); },
      gem() { return { t: Math.floor(rand(0, TY)), oy: 0, vy: 0, sc: 1, ox: 0 }; },
      reset() {
        this.geom(); this.g = []; for (let y = 0; y < N; y++) { this.g.push([]); for (let x = 0; x < N; x++) { let gm; do { gm = this.gem(); } while ((x >= 2 && this.g[y][x - 1].t === gm.t && this.g[y][x - 2].t === gm.t) || (y >= 2 && this.g[y - 1][x].t === gm.t && this.g[y - 2][x].t === gm.t)); this.g[y].push(gm); } }
        this.phase = 'idle'; this.sel = null; this.moves = 20; this.score = 0; this.combo = 0; this.floats = []; this.state = 'ready';
      },
      enter() { this.reset(); },
      matches() {
        const m = []; const mark = (x, y) => { m.push([x, y]); };
        for (let y = 0; y < N; y++) { let run = 1; for (let x = 1; x <= N; x++) { if (x < N && this.g[y][x] && this.g[y][x - 1] && this.g[y][x].t === this.g[y][x - 1].t) run++; else { if (run >= 3) for (let k = 1; k <= run; k++) mark(x - k, y); run = 1; } } }
        for (let x = 0; x < N; x++) { let run = 1; for (let y = 1; y <= N; y++) { if (y < N && this.g[y][x] && this.g[y - 1][x] && this.g[y][x].t === this.g[y - 1][x].t) run++; else { if (run >= 3) for (let k = 1; k <= run; k++) mark(x, y - k); run = 1; } } }
        return m;
      },
      anyMove() {
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (const d of [[1, 0], [0, 1]]) { const nx = x + d[0], ny = y + d[1]; if (nx >= N || ny >= N) continue; const a = this.g[y][x], b = this.g[ny][nx]; this.g[y][x] = b; this.g[ny][nx] = a; const ok = this.matches().length > 0; this.g[y][x] = a; this.g[ny][nx] = b; if (ok) return true; }
        return false;
      },
      trySwap(a, b) {
        if (this.phase !== 'idle' || this.state !== 'run') return; const ga = this.g[a[1]][a[0]], gb = this.g[b[1]][b[0]]; this.g[a[1]][a[0]] = gb; this.g[b[1]][b[0]] = ga;
        this.sw = { ga, gb, a, b, back: false }; ga.ox = a[0] - b[0]; ga.oy = a[1] - b[1]; gb.ox = b[0] - a[0]; gb.oy = b[1] - a[1]; this.phase = 'swap'; this.pt = 0; this.combo = 0; sfx(340, 0.05, 0.04);
      },
      clearStep() {
        const m = this.matches(); if (!m.length) { this.phase = 'idle'; this.combo = 0; if (this.moves <= 0) { this.msg = 'Out of moves!'; this.state = 'dead'; this.dead = 0; this.best = Math.max(this.best, this.score); sfx(200, 0.3, 0.06); } else if (!this.anyMove()) { this.reset2(); } return; }
        this.combo++; const seen = {}; let n = 0; m.forEach(p => { const k = p[0] + ',' + p[1]; if (!seen[k]) { seen[k] = 1; n++; this.g[p[1]][p[0]].dying = true; } });
        const pts = n * 10 * this.combo; this.score += pts; this.best = Math.max(this.best, this.score); this.floats.push({ t: (this.combo > 1 ? 'COMBO x' + this.combo + ' ' : '') + '+' + pts, x: this.w / 2, y: this.h * 0.3, age: 0, c: 'good' }); sfx(520 + this.combo * 90, 0.15, 0.06); buzz(12); this.phase = 'clear'; this.pt = 0;
      },
      reset2() { const keep = this.score, mv = this.moves; this.reset(); this.score = keep; this.moves = mv; this.state = 'run'; this.floats.push({ t: 'SHUFFLED', x: this.w / 2, y: this.h * 0.4, age: 0, c: 'good' }); },
      fall() {
        for (let x = 0; x < N; x++) {
          const surv = []; for (let y = N - 1; y >= 0; y--) { const gm = this.g[y][x]; if (gm && !gm.dying) surv.push({ gm, y }); }
          const nw = new Array(N); surv.forEach((it, i) => { const ny = N - 1 - i; it.gm.oy = it.y - ny; it.gm.vy = 0; nw[ny] = it.gm; });
          const k = N - surv.length; for (let r = 0; r < k; r++) { const g = this.gem(); g.oy = -(k + 1); nw[r] = g; }
          for (let y = 0; y < N; y++) this.g[y][x] = nw[y];
        }
        this.phase = 'fall'; this.pt = 0;
      },
      cellAt(p) { const x = Math.floor((p[0] - this.gx) / this.cs), y = Math.floor((p[1] - this.gy) / this.cs); return x >= 0 && y >= 0 && x < N && y < N ? [x, y] : null; },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          if (this.kick()) return; if (this.phase !== 'idle') return; const p = ptrPos(cv, e), c = this.cellAt(p); if (!c) return;
          if (this.sel && Math.abs(this.sel[0] - c[0]) + Math.abs(this.sel[1] - c[1]) === 1) { const s = this.sel; this.sel = null; this.moves--; this.trySwap(s, c); this.down = null; return; }
          this.sel = c; this.down = { x: p[0], y: p[1], c };
        });
        cv.addEventListener('pointermove', e => {
          if (!this.down || this.phase !== 'idle') return; const p = ptrPos(cv, e), dx = p[0] - this.down.x, dy = p[1] - this.down.y; if (Math.hypot(dx, dy) < this.cs * 0.45) return;
          const c = this.down.c, d = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)], n = [c[0] + d[0], c[1] + d[1]]; this.down = null; this.sel = null;
          if (n[0] >= 0 && n[1] >= 0 && n[0] < N && n[1] < N) { this.moves--; this.trySwap(c, n); }
        });
        const up = () => { this.down = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      },
      tick(dt) {
        this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        this.pt += dt;
        if (this.phase === 'swap') {
          const k = Math.max(0, 1 - this.pt / 0.14), q = this.sw, A = q.ga, B = q.gb, ca = q.back ? q.a : q.b, cb = q.back ? q.b : q.a, sa = q.back ? q.b : q.a, sb = q.back ? q.a : q.b;
          A.ox = (sa[0] - ca[0]) * k; A.oy = (sa[1] - ca[1]) * k; B.ox = (sb[0] - cb[0]) * k; B.oy = (sb[1] - cb[1]) * k;
          if (this.pt >= 0.14) {
            A.ox = A.oy = B.ox = B.oy = 0;
            if (!q.back && !this.matches().length) { this.g[q.a[1]][q.a[0]] = A; this.g[q.b[1]][q.b[0]] = B; q.back = true; this.pt = 0; this.moves++; sfx(180, 0.1, 0.04, 'square'); }
            else if (q.back) this.phase = 'idle'; else this.clearStep();
          }
        } else if (this.phase === 'clear') {
          this.g.forEach(r => r.forEach(gm => { if (gm && gm.dying) gm.sc = Math.max(0, 1 - this.pt / 0.2); }));
          if (this.pt >= 0.2) this.fall();
        } else if (this.phase === 'fall') {
          let moving = false;
          this.g.forEach(r => r.forEach(gm => { if (gm && gm.oy < 0) { gm.vy += 38 * dt; gm.oy = Math.min(0, gm.oy + gm.vy * dt); moving = true; } }));
          if (!moving) this.clearStep();
        }
      },
      draw() {
        const c = this.ctx, w = this.w, sk = SK, cs = this.cs, gx = this.gx, gy = this.gy;
        drawBg(c, w, this.h);
        txt(c, String(this.score), w / 2, 36, 36, sk.fg, 'center'); txt(c, 'MOVES ' + this.moves, 16, 70, 14, sk.fg, 'left', MONO); txt(c, 'BEST ' + this.best, w - 14, 70, 12, sk.dim, 'right', MONO);
        box(c, gx - 5, gy - 5, cs * N + 10, cs * N + 10, { fill: sk.panel, r: Math.min(sk.r, 14) });
        c.save(); c.beginPath(); c.rect(gx, gy, cs * N, cs * N); c.clip();
        const COL = [sk.pal[0], sk.pal[1], sk.pal[2], sk.pal[3], sk.bad === sk.pal[0] ? sk.good : sk.bad];
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
          const gm = this.g[y][x]; if (!gm) continue; const X = gx + (x + (gm.ox || 0)) * cs + cs / 2, Y = gy + (y + (gm.oy || 0)) * cs + cs / 2, r = cs * 0.38 * (gm.sc == null ? 1 : gm.sc), f = COL[gm.t];
          if (this.sel && this.sel[0] === x && this.sel[1] === y) { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(gx + x * cs, gy + y * cs, cs, cs); }
          c.fillStyle = f; c.strokeStyle = sk.line; c.lineWidth = sk.lw ? Math.min(2.5, sk.lw) : 0; c.beginPath();
          if (gm.t === 0) c.arc(X, Y, r, 0, TAU); else if (gm.t === 1) { c.roundRect ? c.roundRect(X - r, Y - r, r * 2, r * 2, r * 0.3) : c.rect(X - r, Y - r, r * 2, r * 2); } else if (gm.t === 2) { c.moveTo(X, Y - r * 1.1); c.lineTo(X + r * 1.05, Y + r * 0.8); c.lineTo(X - r * 1.05, Y + r * 0.8); c.closePath(); } else if (gm.t === 3) { c.moveTo(X, Y - r * 1.15); c.lineTo(X + r * 1.05, Y); c.lineTo(X, Y + r * 1.15); c.lineTo(X - r * 1.05, Y); c.closePath(); } else { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.5; c.lineTo(X + Math.cos(a) * r * 1.1, Y + Math.sin(a) * r * 1.1); } c.closePath(); }
          c.fill(); if (sk.lw) c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(X - r * 0.35, Y - r * 0.35, r * 0.22, 0, TAU); c.fill();
        }
        c.restore();
        txt(c, 'Tap two neighbors or swipe a gem', w / 2, gy + cs * N + 28, 12, sk.dim, 'center', MONO);
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

