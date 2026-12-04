  /* ===== Trending mobile batch (Nov 2026): Arrow Out, Rail Dash, Pawn Party, Jade Pairs, Slice Shop, Paint Roll, Smash Yard ===== */
  /* ===== Arrow Out: tap bent arrows to slide them off the board (inspired by the arrow-escape puzzle games) ===== */
  function makeArrowOut(sk) {
    const KEY = 'arrowout', DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    const INK = ['#1f2a44', '#2b3a63', '#24345a'], POP = ['#ff6b4a', '#2bb3a3', '#f2b134', '#7a5cff', '#e2487a', '#3d8bfd'];
    /* a level: pieces are snakes of cells; the head points along its last step. A piece can leave when the ray ahead of its head is clear.
       Pieces are placed one by one so each new one can leave past the ones already there, so removing them in reverse always works. */
    function gen(lvl) {
      const R = mulberry(lvl * 7919 + 13), ri = n => Math.floor(R() * n);
      const n = Math.min(4 + Math.ceil(lvl / 2), 11), m = Math.min(n + 1 + (lvl > 6 ? 1 : 0), 13);
      for (let tries = 0; tries < 30; tries++) {
        const occ = Array.from({ length: m }, () => new Array(n).fill(-1)), P = [];
        const clear = (x, y, d) => { x += DIRS[d][0]; y += DIRS[d][1]; while (x >= 0 && y >= 0 && x < n && y < m) { if (occ[y][x] >= 0) return false; x += DIRS[d][0]; y += DIRS[d][1]; } return true; };
        let fails = 0;
        while (fails < 400) {
          const L = 2 + ri(Math.min(2 + Math.floor(lvl / 3), 6));
          let x = ri(n), y = ri(m); if (occ[y][x] >= 0) { fails++; continue; }
          const cells = [[x, y]], used = new Set([x + ',' + y]); let d = ri(4), ok = true;
          for (let k = 1; k < L; k++) {
            const opts = [d, d, d, (d + 1) % 4, (d + 3) % 4].filter(q => { const nx = x + DIRS[q][0], ny = y + DIRS[q][1]; return nx >= 0 && ny >= 0 && nx < n && ny < m && occ[ny][nx] < 0 && !used.has(nx + ',' + ny); });
            if (!opts.length) { ok = false; break; }
            d = opts[ri(opts.length)]; x += DIRS[d][0]; y += DIRS[d][1]; cells.push([x, y]); used.add(x + ',' + y);
          }
          if (!ok || cells.length < 2) { fails++; continue; }
          /* the ray ahead must not cross its own body either */
          let sx = x + DIRS[d][0], sy = y + DIRS[d][1], self = false; while (sx >= 0 && sy >= 0 && sx < n && sy < m) { if (used.has(sx + ',' + sy)) self = true; sx += DIRS[d][0]; sy += DIRS[d][1]; }
          if (self || !clear(x, y, d)) { fails++; continue; }
          const id = P.length; cells.forEach(([cx, cy]) => occ[cy][cx] = id); P.push({ cells, d, out: 0, gone: false, bump: 0, c: POP[ri(POP.length)] });
          fails = 0;
          if (P.length > n * m) break;
        }
        const filled = P.reduce((a, p) => a + p.cells.length, 0);
        if (filled >= n * m * 0.72 || tries === 29) return { n, m, P };
      }
    }
    return Object.assign({
      sk, title: 'Arrow Out', how: 'Tap an arrow to slide it out the way it points. If something is in the way you lose a heart. Clear the board.', fsAspect: 0.66, noVeil: false,
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      lvl: QG.load(KEY, 1), L: null, hearts: 3, cs: 30, bx: 0, by: 0, win: 0, moves: 0, ring: [],
      geom() { if (!this.L) return; const { n, m } = this.L; this.cs = Math.floor(Math.min((this.w - 36) / n, (this.h - 190) / m, 54)); this.bx = Math.round((this.w - this.cs * n) / 2); this.by = Math.round(110 + (this.h - 190 - this.cs * m) / 2); },
      layout() { this.geom(); },
      load() { this.L = gen(this.lvl); this.hearts = 3; this.win = 0; this.moves = 0; this.ring = []; this.geom(); this.score = this.lvl; this.best = this.lvl; },
      reset() { this.load(); this.state = 'ready'; },
      enter() { if (this.state !== 'run') this.reset(); },
      cellAt(p) { const x = Math.floor((p[0] - this.bx) / this.cs), y = Math.floor((p[1] - this.by) / this.cs); return [x, y]; },
      pieceAt(p) {
        const [x, y] = this.cellAt(p); let best = -1, bd = 1e9;
        this.L.P.forEach((q, i) => { if (q.gone || q.out) return; q.cells.forEach(([cx, cy]) => { const d = Math.hypot(cx + 0.5 - (p[0] - this.bx) / this.cs, cy + 0.5 - (p[1] - this.by) / this.cs); if (d < bd && d < 0.85) { bd = d; best = i; } }); });
        return best;
      },
      blockDist(q) {
        const { n, m, P } = this.L, h = q.cells[q.cells.length - 1], D = DIRS[q.d]; let x = h[0] + D[0], y = h[1] + D[1], k = 0;
        while (x >= 0 && y >= 0 && x < n && y < m) { for (const o of P) if (o !== q && !o.gone && o.out < 0.01 && o.cells.some(c => c[0] === x && c[1] === y)) return k; x += D[0]; y += D[1]; k++; }
        return -1;
      },
      tapPiece(i) {
        const q = this.L.P[i]; if (!q || q.gone || q.out || q.bump) return;
        this.moves++; const b = this.blockDist(q);
        if (b < 0) { q.out = 0.001; q.v = 0; sfx(520 + rand(0, 200), 0.05, 0.04, 'triangle'); buzz(8); }
        else { q.bump = 0.001; q.bd = b + 0.32; this.hearts--; this.shake = 0.5; this.flash = 0.3; sfx(160, 0.15, 0.06, 'square'); buzz(40); if (this.hearts <= 0) { this.lose = 0.7; } }
      },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          if (this.state === 'dead') { if (this.dead > 0.6) { this.load(); this.state = 'run'; } return; }
          if (this.kick()) return; if (this.win || this.lose) return;
          const p = ptrPos(cv, e);
          if (QG.hit(this.rb, p)) { this.load(); this.state = 'run'; sfx(300, 0.05, 0.04); return; }
          const i = this.pieceAt(p); if (i >= 0) this.tapPiece(i);
        });
      },
      key(e) { if (e.type !== 'keydown') return false; if (e.code === 'KeyR' && this.state === 'run') { this.load(); this.state = 'run'; return true; } if (e.code === 'Space' || e.code === 'Enter') { if (this.state === 'dead') { if (this.dead > 0.6) { this.load(); this.state = 'run'; } } else this.kick(); return true; } return false; },
      tick(dt) {
        this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (!this.L) return;
        for (const q of this.L.P) {
          if (q.out && !q.gone) { q.v = Math.min(40, (q.v || 0) + dt * 90); q.out += q.v * dt; if (q.out > q.cells.length + Math.max(this.L.n, this.L.m) + 2) q.gone = true; }
          if (q.bump) { q.bump += dt * 4.2; if (q.bump >= 2) q.bump = 0; }
        }
        for (const r of this.ring) r.t += dt; this.ring = this.ring.filter(r => r.t < 0.6);
        if (this.state !== 'run') return;
        if (this.lose) { this.lose -= dt; if (this.lose <= 0) { this.lose = 0; this.state = 'dead'; this.dead = 0; this.msg = 'Out of hearts.'; JING('over'); } return; }
        if (!this.win && this.L.P.every(q => q.gone)) { this.win = 0.001; JING('win'); this.floats.push({ t: 'CLEAR!', x: this.w / 2, y: this.h / 2, age: 0, c: 'good' }); }
        if (this.win) { this.win += dt; if (this.win > 1.1) { this.lvl++; QG.save(KEY, this.lvl); this.load(); } }
      },
      /* the polyline of a piece shifted forward by s cells along its path (then straight out past the head) */
      path(q, s) {
        const C = q.cells.map(c => [c[0] + 0.5, c[1] + 0.5]), h = C[C.length - 1], D = DIRS[q.d], far = 40;
        const pts = C.concat([[h[0] + D[0] * far, h[1] + D[1] * far]]), seg = [];
        const at = t => { let i = Math.floor(t), f = t - i; if (i >= C.length - 1) { const e = t - (C.length - 1); return [h[0] + D[0] * e, h[1] + D[1] * e]; } return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; };
        const a = s, b = s + C.length - 1; seg.push(at(a)); for (let k = Math.ceil(a + 1e-6); k < b; k++) seg.push(at(k)); seg.push(at(b));
        return seg;
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h; if (!this.L) return; const { n, m, P } = this.L, cs = this.cs, bx = this.bx, by = this.by;
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 6, 0);
        QG.T(c, 'LEVEL ' + this.lvl, w / 2, 34, QG.F(22, '"Space Grotesk",sans-serif', 700), '#1f2a44');
        for (let i = 0; i < 3; i++) { const x = w / 2 + (i - 1) * 24, y = 66; c.fillStyle = i < this.hearts ? '#ff5a5f' : 'rgba(31,42,68,.15)'; c.beginPath(); c.moveTo(x, y + 6); c.bezierCurveTo(x - 11, y - 2, x - 6, y - 11, x, y - 4); c.bezierCurveTo(x + 6, y - 11, x + 11, y - 2, x, y + 6); c.fill(); }
        this.rb = { x: w - 54, y: 18, w: 40, h: 34 }; QG.rr(c, this.rb.x, this.rb.y, 40, 34, 10); c.fillStyle = 'rgba(31,42,68,.08)'; c.fill();
        c.strokeStyle = '#1f2a44'; c.lineWidth = 2.4; c.beginPath(); c.arc(w - 34, 35, 8, -0.4, Math.PI * 1.5); c.stroke(); c.fillStyle = '#1f2a44'; c.beginPath(); c.moveTo(w - 34, 22); c.lineTo(w - 28, 27); c.lineTo(w - 35, 31); c.fill();
        QG.rr(c, bx - 10, by - 10, cs * n + 20, cs * m + 20, 16); c.fillStyle = '#fffaf0'; c.fill(); c.strokeStyle = 'rgba(31,42,68,.08)'; c.lineWidth = 1; c.stroke();
        c.fillStyle = 'rgba(31,42,68,.14)'; for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) { c.beginPath(); c.arc(bx + (x + 0.5) * cs, by + (y + 0.5) * cs, Math.max(1.2, cs * 0.045), 0, TAU); c.fill(); }
        c.save(); c.beginPath(); c.rect(-this.ox, -this.oy, this.W, this.H); c.clip();
        P.forEach(q => {
          if (q.gone) return;
          let s = q.out || 0; if (q.bump) s = q.bump < 1 ? q.bd * Math.sin(q.bump * Math.PI / 2) : q.bd * Math.cos((q.bump - 1) * Math.PI / 2);
          const seg = this.path(q, s).map(p => [bx + p[0] * cs, by + p[1] * cs]), col = q.bump ? '#ff5a5f' : q.out ? q.c : '#1f2a44', lw = Math.max(3, cs * 0.17);
          c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round';
          c.beginPath(); seg.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
          const hd = seg[seg.length - 1], D = DIRS[q.d], ah = cs * 0.34;
          c.fillStyle = col; c.beginPath(); c.moveTo(hd[0] + D[0] * ah * 0.9, hd[1] + D[1] * ah * 0.9); c.lineTo(hd[0] - D[0] * ah * 0.35 - D[1] * ah * 0.75, hd[1] - D[1] * ah * 0.35 + D[0] * ah * 0.75); c.lineTo(hd[0] - D[0] * ah * 0.35 + D[1] * ah * 0.75, hd[1] - D[1] * ah * 0.35 - D[0] * ah * 0.75); c.closePath(); c.fill();
          const tl = seg[0]; c.beginPath(); c.arc(tl[0], tl[1], lw * 0.62, 0, TAU); c.fill();
        });
        c.restore();
        const left = P.filter(q => !q.gone && !q.out).length;
        QG.T(c, left + ' left', w / 2, by + cs * m + 34, QG.F(14, '"DM Mono",monospace', 500), 'rgba(31,42,68,.55)');
        drawFloats(c, this); c.restore(); flashFx(c, this);
        if (this.state === 'ready') veil(c, w, h, 'Arrow Out', this.how + ' Level ' + this.lvl + '.');
        if (this.state === 'dead') veil(c, w, h, this.msg, 'Level ' + this.lvl + '. Tap to try it again.');
      }
    }, MIX);
  }
  skin('arrowout', { bg: ['#f4efe4', '#ebe3d2'], pat: 'none', fg: '#1f2a44', dim: '#6b7286', panel: '#fffaf0', pfg: '#1f2a44', line: '#1f2a44', lw: 0, r: 18, soft: 14, shc: 'rgba(31,42,68,.18)', pal: ['#ff6b4a', '#1f2a44', '#2bb3a3', '#f2b134'], good: '#2bb3a3', bad: '#ff5a5f', font: '"Space Grotesk",sans-serif', fw: 700, fs: 1, mono: '"DM Mono",monospace', mw: 500, ms: 0.95, veil: 'rgba(244,239,228,.82)', vfg: '#1f2a44', slide: '#ebe3d2', sbgc: '#ebe3d2', sfg: '#1f2a44', sdim: '#6b7286', stag: '#ff6b4a', tsize: 26, tfw: 700, tls: '-.02em', frame: '' });
  NEW_SLIDES.push(mk(makeArrowOut(SKINS.arrowout), 'Arrow Out', SKINS.arrowout, 'The board is jammed with bent arrows. Tap one and it slides out the way it points, if nothing is in the way. Pick the wrong one and you lose a heart. Endless levels, each one more tangled.', '#arrowpuzzle #brainteaser #satisfying', 21.3e9, 2.4e9, 3.1e9, 'arrows'));

