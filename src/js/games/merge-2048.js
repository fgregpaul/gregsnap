  /* --- 2048: Merge --- */
  function makeMerge(sk) {
    return Object.assign({
      sk, hold: true, title: 'Merge', how: 'Swipe to merge the tiles.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], grid: [], pop: {}, sx: 0, sy: 0, down: false,
      geom() { const S = Math.min(this.w - 28, this.h - 130); this.S = S; this.gx = (this.w - S) / 2; this.gy = Math.max(76, (this.h - S) / 2 + 12); this.gap = 10; this.cs = (S - 5 * 10) / 4; },
      layout() { this.geom(); },
      reset() { this.geom(); this.grid = [0, 1, 2, 3].map(() => [0, 0, 0, 0]); this.score = 0; this.pop = {}; this.floats = []; this.spawn(); this.spawn(); this.state = 'ready'; },
      enter() { this.reset(); },
      spawn() {
        const e = []; this.grid.forEach((r, y) => r.forEach((v, x) => { if (!v) e.push([x, y]); }));
        if (!e.length) return; const p = pick(e); this.grid[p[1]][p[0]] = Math.random() < 0.9 ? 2 : 4; this.pop[p[0] + ',' + p[1]] = 0.22;
      },
      slide(dx, dy) {
        const g = this.grid, N = 4; let moved = false;
        for (let i = 0; i < N; i++) {
          const line = []; for (let j = 0; j < N; j++) line.push([dx === 0 ? i : (dx > 0 ? N - 1 - j : j), dy === 0 ? i : (dy > 0 ? N - 1 - j : j)]);
          const vals = line.map(p => g[p[1]][p[0]]).filter(v => v), out = [], mg = [];
          for (let k = 0; k < vals.length; k++) { if (vals[k] === vals[k + 1]) { out.push(vals[k] * 2); mg.push(out.length - 1); this.score += vals[k] * 2; k++; } else out.push(vals[k]); }
          while (out.length < N) out.push(0);
          line.forEach((p, j) => { if (g[p[1]][p[0]] !== out[j]) moved = true; g[p[1]][p[0]] = out[j]; if (mg.indexOf(j) >= 0) this.pop[p[0] + ',' + p[1]] = 0.25; });
        }
        return moved;
      },
      canMove() {
        const g = this.grid;
        for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { if (!g[y][x]) return true; if (x < 3 && g[y][x] === g[y][x + 1]) return true; if (y < 3 && g[y][x] === g[y + 1][x]) return true; }
        return false;
      },
      go(dx, dy) {
        if (this.state === 'ready' || this.state === 'dead') { this.kick(); return; }
        if (this.slide(dx, dy)) {
          this.spawn(); sfx(300 + Math.min(this.score, 400) * 0.6, 0.07, 0.05); this.best = Math.max(this.best, this.score);
          if (!this.canMove()) { this.shake = 0.6; this.flash = 0.4; buzz(60); this.finish(); }
        }
      },
      key(e) {
        const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] }[e.code];
        if (!m || this.state !== 'run') return false;
        this.go(m[0], m[1]); return true;
      },
      swipe() { this.kick(); },
      bind(cv) {
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; this.down = true; this.sx = e.clientX; this.sy = e.clientY; });
        const end = e => {
          if (!this.down) return; this.down = false;
          const dx = e.clientX - this.sx, dy = e.clientY - this.sy;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
          if (Math.abs(dx) > Math.abs(dy)) this.go(Math.sign(dx), 0); else this.go(0, Math.sign(dy));
        };
        cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', () => { this.down = false; });
      },
      tick(dt) {
        this.decay(dt); for (const k in this.pop) { this.pop[k] -= dt; if (this.pop[k] <= 0) delete this.pop[k]; }
        if (this.state === 'dead') this.dead += dt;
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK, cs = this.cs, gap = this.gap;
        drawBg(c, w, h);
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 5, 0);
        txt(c, String(this.score), w / 2, 38, 40, sk.fg, 'center'); txt(c, 'BEST ' + this.best, w - 14, 18, 11, sk.dim, 'right', MONO);
        box(c, this.gx, this.gy, this.S, this.S, { fill: sk.panel });
        for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
          const px = this.gx + gap + x * (cs + gap), py = this.gy + gap + y * (cs + gap), v = this.grid[y][x];
          if (!v) { c.globalAlpha = 0.18; c.fillStyle = sk.pfg; rr(c, px, py, cs, cs, Math.min(sk.r, 10)); c.fill(); c.globalAlpha = 1; continue; }
          const idx = Math.round(Math.log2(v)) - 1, fill = sk.pal[idx % 4], k = this.pop[x + ',' + y] ? 1 + this.pop[x + ',' + y] * 0.7 : 1;
          c.save(); c.translate(px + cs / 2, py + cs / 2); c.scale(k, k);
          box(c, -cs / 2, -cs / 2, cs, cs, { fill, r: Math.min(sk.r, 10), hard: Math.min(sk.hard, 3), soft: 0 });
          if (idx >= 4) { c.globalAlpha = 0.28; c.fillStyle = '#ffffff'; rr(c, -cs / 2, -cs / 2, cs, cs * 0.4, Math.min(sk.r, 10)); c.fill(); c.globalAlpha = 1; }
          txt(c, String(v), 0, 0, v >= 1000 ? 22 : v >= 100 ? 28 : 34, onC(fill), 'center');
          c.restore();
        }
        c.restore();
        txt(c, 'Swipe any direction', w / 2, this.gy + this.S + 26, 12, sk.dim, 'center', MONO);
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

