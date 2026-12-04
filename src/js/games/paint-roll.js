  /* ===== Paint Roll: swipe a ball through a maze; it rolls until it hits a wall and paints the floor (inspired by Amaze-style maze painters) ===== */
  function makePaintRoll(sk) {
    const KEY = 'paintroll', DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const THEMES = [['#ff5e9c', '#ffc2d9', '#4b2a6b'], ['#29c7ac', '#b6f2e4', '#1d3557'], ['#ffb703', '#ffe6a3', '#5a2d0c'], ['#7b6cff', '#d6d1ff', '#22184a'], ['#ff7043', '#ffd2c2', '#3e1f14'], ['#3fa7ff', '#c6e6ff', '#0f2942']];
    /* carve a level by rolling the ball for real: every carved cell is rolled over, and the cell a roll stops against is locked as wall,
       so replaying the same rolls always paints everything (the level is always solvable). */
    function gen(lvl) {
      const R = mulberry(lvl * 6151 + 29);
      const W = Math.min(7 + Math.floor(lvl / 3) * 2, 13), H = Math.min(9 + Math.floor(lvl / 3) * 2, 17);
      for (let tries = 0; tries < 80; tries++) {
        const G = Array.from({ length: H }, () => new Array(W).fill(1)), lock = Array.from({ length: H }, () => new Array(W).fill(0));
        const sx = 1 + Math.floor(R() * (W - 2)), sy = 1 + Math.floor(R() * (H - 2)); G[sy][sx] = 0; let x = sx, y = sy, last = -1;
        const steps = 16 + Math.min(lvl * 3, 50);
        for (let s = 0; s < steps * 3 && s < 400; s++) {
          const opts = [0, 1, 2, 3].filter(d => d !== last && d !== (last ^ 1)); const d = opts[Math.floor(R() * opts.length)], [dx, dy] = DIRS[d];
          const L = 2 + Math.floor(R() * Math.max(2, Math.min(W, H) - 3));
          let k = 0, nx = x, ny = y;
          while (k < L) { const tx = nx + dx, ty = ny + dy; if (tx < 1 || ty < 1 || tx > W - 2 || ty > H - 2 || lock[ty][tx]) break; nx = tx; ny = ty; G[ny][nx] = 0; k++; }
          while (true) { const tx = nx + dx, ty = ny + dy; if (tx < 0 || ty < 0 || tx >= W || ty >= H || G[ty][tx]) break; nx = tx; ny = ty; }
          if (nx === x && ny === y) continue;
          const bx = nx + dx, by = ny + dy; if (bx >= 0 && by >= 0 && bx < W && by < H) lock[by][bx] = 1;
          x = nx; y = ny; last = d; if (s >= steps && R() < 0.3) break;
        }
        const floor = G.reduce((a, r) => a + r.filter(v => !v).length, 0);
        if (floor >= Math.min(18 + lvl * 4, W * H * 0.5)) return { W, H, G, sx, sy, th: THEMES[(lvl - 1) % THEMES.length] };
      }
      return gen(lvl + 1000);
    }
    return Object.assign({
      sk, hold: true, fsAspect: 0.66, title: 'Paint Roll', how: 'Swipe to roll the ball. It only stops at a wall, painting the floor as it goes. Paint every tile.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      lvl: QG.load(KEY, 1), L: null, paint: null, bx: 0, by: 0, mv: null, q: [], sw: null, win: 0, sq: 0, sqd: [0, 0], moves: 0, conf: [],
      geom() { if (!this.L) return; const { W, H } = this.L; this.cs = Math.floor(Math.min((this.w - 24) / W, (this.h - 150) / H, 46)); this.gx = Math.round((this.w - this.cs * W) / 2); this.gy = Math.round(96 + (this.h - 150 - this.cs * H) / 2); },
      layout() { this.geom(); },
      load() { this.L = gen(this.lvl); const { W, H, sx, sy } = this.L; this.paint = Array.from({ length: H }, () => new Array(W).fill(0)); this.paint[sy][sx] = 1; this.bx = sx; this.by = sy; this.mv = null; this.q = []; this.win = 0; this.moves = 0; this.conf = []; this.geom(); this.score = this.lvl; },
      reset() { this.load(); this.state = 'ready'; },
      enter() { if (this.state !== 'run') this.reset(); },
      roll(d) {
        if (this.state !== 'run' || this.win) return; if (this.mv) { if (this.q.length < 2) this.q.push(d); return; }
        const { W, H, G } = this.L, [dx, dy] = DIRS[d]; let x = this.bx, y = this.by, n = 0;
        while (true) { const tx = x + dx, ty = y + dy; if (tx < 0 || ty < 0 || tx >= W || ty >= H || G[ty][tx]) break; x = tx; y = ty; n++; }
        if (!n) { this.sq = 0.2; this.sqd = [dx, dy]; sfx(140, 0.05, 0.03, 'sine'); return; }
        this.mv = { fx: this.bx, fy: this.by, tx: x, ty: y, d: [dx, dy], n, t: 0 }; this.moves++; sfx(320, 0.06, 0.03, 'triangle');
      },
      bind(cv) {
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; const p = ptrPos(cv, e); if (QG.hit(this.rb, p)) { this.load(); this.state = 'run'; return; } this.sw = { x: p[0], y: p[1], done: false }; });
        cv.addEventListener('pointermove', e => { const s = this.sw; if (!s || s.done) return; const p = ptrPos(cv, e), dx = p[0] - s.x, dy = p[1] - s.y; if (Math.hypot(dx, dy) > 22) { s.done = true; this.roll(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 1) : (dy > 0 ? 2 : 3)); } });
        const up = () => { this.sw = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      },
      key(e) { if (e.type !== 'keydown') return false; const m = { ArrowRight: 0, KeyD: 0, ArrowLeft: 1, KeyA: 1, ArrowDown: 2, KeyS: 2, ArrowUp: 3, KeyW: 3 }[e.code]; if (e.code === 'KeyR') { this.load(); this.state = 'run'; return true; } if (m == null) { if (e.code === 'Space' || e.code === 'Enter') { this.kick(); return true; } return false; } if (!this.kick()) this.roll(m); return true; },
      tick(dt) {
        this.decay(dt); this.sq = Math.max(0, this.sq - dt); QG.stepParts(this.conf, dt, 500); if (this.state !== 'run') return;
        const M = this.mv;
        if (M) {
          M.t += dt * 22; const k = Math.min(M.n, M.t), cx = M.fx + M.d[0] * Math.floor(k), cy = M.fy + M.d[1] * Math.floor(k);
          for (let i = 0; i <= Math.floor(k); i++) { const px = M.fx + M.d[0] * i, py = M.fy + M.d[1] * i; if (!this.paint[py][px]) { this.paint[py][px] = 1; if (i % 2) sfx(700 + i * 25, 0.015, 0.012, 'sine'); } }
          void cx; void cy;
          if (M.t >= M.n) { this.bx = M.tx; this.by = M.ty; this.mv = null; this.sq = 0.18; this.sqd = M.d; buzz(6);
            const { G } = this.L; let left = 0; G.forEach((r, y) => r.forEach((v, x) => { if (!v && !this.paint[y][x]) left++; }));
            if (!left) { this.win = 0.001; JING('win'); const th = this.L.th; QG.parts(this.conf, this.w / 2, this.h * 0.4, 60, [th[0], th[1], '#fff', '#ffd166'], 600, 1.2); }
            else if (this.q.length) this.roll(this.q.shift()); }
        }
        if (this.win) { this.win += dt; if (this.win > 1.3) { this.lvl++; QG.save(KEY, this.lvl); this.load(); } }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h; if (!this.L) return; const { W, H, G, th } = this.L, cs = this.cs, gx = this.gx, gy = this.gy, F = s => QG.F(s, '"Righteous",sans-serif');
        let painted = 0, total = 0; G.forEach((r, y) => r.forEach((v, x) => { if (!v) { total++; if (this.paint[y][x]) painted++; } }));
        QG.T(c, 'LEVEL ' + this.lvl, w / 2, 32, F(24), th[2]);
        c.fillStyle = 'rgba(0,0,0,.08)'; QG.rr(c, w / 2 - 90, 54, 180, 10, 5); c.fill(); c.fillStyle = th[0]; QG.rr(c, w / 2 - 90, 54, 180 * painted / total, 10, 5); c.fill();
        this.rb = { x: w - 54, y: 14, w: 40, h: 36 }; QG.rr(c, w - 54, 14, 40, 36, 12); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(); c.strokeStyle = th[2]; c.lineWidth = 2.4; c.beginPath(); c.arc(w - 34, 32, 8, -0.4, Math.PI * 1.5); c.stroke(); c.fillStyle = th[2]; c.beginPath(); c.moveTo(w - 34, 19); c.lineTo(w - 28, 24); c.lineTo(w - 35, 28); c.fill();
        c.fillStyle = 'rgba(0,0,0,.12)'; QG.rr(c, gx - 6, gy - 2, cs * W + 12, cs * H + 12, 14); c.fill();
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          const px = gx + x * cs, py = gy + y * cs;
          if (G[y][x]) { c.fillStyle = th[2]; c.fillRect(px - 0.5, py - 0.5, cs + 1, cs + 1); }
          else { c.fillStyle = '#ffffff'; c.fillRect(px, py, cs, cs); if (this.paint[y][x]) { c.fillStyle = th[0]; QG.rr(c, px + 1, py + 1, cs - 2, cs - 2, cs * 0.18); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(px + 3, py + 3, cs - 6, cs * 0.18); } }
        }
        c.strokeStyle = th[2]; c.lineWidth = 3; c.strokeRect(gx - 1.5, gy - 1.5, cs * W + 3, cs * H + 3);
        let bx = this.bx, by = this.by; const M = this.mv; if (M) { const k = Math.min(M.n, M.t); bx = M.fx + M.d[0] * k; by = M.fy + M.d[1] * k; }
        const sq = this.sq / 0.2, d = M ? M.d : this.sqd, sx = 1 + (Math.abs(d[0]) ? -0.25 : 0.25) * sq, sy = 1 + (Math.abs(d[1]) ? -0.25 : 0.25) * sq;
        const X = gx + (bx + 0.5) * cs, Y = gy + (by + 0.5) * cs, r = cs * 0.36;
        if (M) for (let i = 1; i < 4; i++) { c.globalAlpha = 0.18 / i; c.fillStyle = th[0]; c.beginPath(); c.arc(X - M.d[0] * i * cs * 0.3, Y - M.d[1] * i * cs * 0.3, r, 0, TAU); c.fill(); } c.globalAlpha = 1;
        c.save(); c.translate(X, Y); c.scale(sx, sy); const bg = c.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r); bg.addColorStop(0, '#ffffff'); bg.addColorStop(1, th[1]); c.fillStyle = bg; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.strokeStyle = th[0]; c.lineWidth = 2.5; c.stroke(); c.restore();
        QG.drawParts(c, this.conf);
        if (this.win) QG.T(c, 'PAINTED!', w / 2, gy + cs * H / 2, F(42), th[2]);
        QG.T(c, this.moves + ' rolls', w / 2, Math.min(h - 18, gy + cs * H + 30), QG.F(13, '"DM Mono",monospace', 500), 'rgba(0,0,0,.4)');
        drawFloats(c, this);
        if (this.state === 'ready') veil(c, w, h, 'Paint Roll', this.how + ' Level ' + this.lvl + '.');
      }
    }, MIX);
  }
  skin('paintroll', { bg: ['#fff6fb', '#f1e9ff'], pat: 'none', fg: '#4b2a6b', dim: '#8a6aa8', panel: '#ffffff', pfg: '#4b2a6b', line: '#4b2a6b', lw: 0, r: 20, soft: 16, shc: 'rgba(75,42,107,.2)', pal: ['#ff5e9c', '#4b2a6b', '#29c7ac', '#ffb703'], good: '#29c7ac', bad: '#ff5e9c', font: '"Righteous",sans-serif', fw: 400, fs: 1, mono: '"DM Mono",monospace', mw: 500, ms: 0.95, veil: 'rgba(255,246,251,.8)', vfg: '#4b2a6b', slide: '#4b2a6b', sbgc: '#4b2a6b', sfg: '#ffffff', sdim: '#ffc2d9', stag: '#ff5e9c', tsize: 28, tfw: 400, tls: '.01em', frame: '' });
  NEW_SLIDES.push(mk(makePaintRoll(SKINS.paintroll), 'Paint Roll', SKINS.paintroll, 'Swipe and the ball rolls until it hits a wall, painting every tile it passes. Fill the whole maze. Every level is built so it can be solved, and they get bigger as you go.', '#maze #puzzle #satisfying #oddlysatisfying', 18.6e9, 1.5e9, 2.6e9, 'amaze'));

