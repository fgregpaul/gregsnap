  /* --- Blockfall --- */
  function makeBlocks(sk) {
    const COLS = 10, ROWS = 20;
    const SH = [
      [[-1, 0], [0, 0], [1, 0], [2, 0]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[-1, 0], [0, 0], [1, 0], [0, -1]],
      [[-1, 0], [0, 0], [0, -1], [1, -1]], [[-1, -1], [0, -1], [0, 0], [1, 0]], [[-1, -1], [-1, 0], [0, 0], [1, 0]], [[1, -1], [-1, 0], [0, 0], [1, 0]]
    ];
    const rot = (cells, ti) => ti === 1 ? cells : cells.map(p => [-p[1], p[0]]);
    return Object.assign({
      sk, hold: true, title: 'Blockfall', how: 'Drag to move. Tap to turn. Flick down to drop.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], grid: [], cur: null, nxt: 0, acc: 0, lines: 0, level: 0, down: false, lx: 0, ly: 0, sx: 0, sy: 0, st: 0, xa: 0, ya: 0, moved: false, clearT: 0, clearRows: [],
      geom() { this.cs = Math.max(14, Math.min(Math.floor((this.w - 84) / COLS), Math.floor((this.h - 60) / ROWS))); this.bx = 10; this.by = Math.floor((this.h - this.cs * ROWS) / 2) + 6; },
      layout() { this.geom(); },
      reset() { this.geom(); this.grid = []; for (let y = 0; y < ROWS; y++) this.grid.push(new Array(COLS).fill(0)); this.score = 0; this.lines = 0; this.level = 0; this.acc = 0; this.floats = []; this.clearT = 0; this.clearRows = []; this.nxt = Math.floor(rand(0, 7)); this.spawn(); this.state = 'ready'; },
      enter() { this.reset(); },
      spawn() {
        const ti = this.nxt; this.nxt = Math.floor(rand(0, 7)); this.cur = { ti, cells: SH[ti].map(p => p.slice()), x: 4, y: 1 };
        if (this.hit(this.cur.cells, this.cur.x, this.cur.y)) { if (this.state === 'run') { this.shake = 0.8; this.flash = 0.4; sfx(140, 0.4, 0.07, 'sawtooth'); buzz(80); this.finish(); } }
      },
      hit(cells, x, y) { for (const p of cells) { const cx = x + p[0], cy = y + p[1]; if (cx < 0 || cx >= COLS || cy >= ROWS) return true; if (cy >= 0 && this.grid[cy][cx]) return true; } return false; },
      move(dx) { if (this.state !== 'run' || this.clearT > 0) return false; if (!this.hit(this.cur.cells, this.cur.x + dx, this.cur.y)) { this.cur.x += dx; return true; } return false; },
      turn() {
        if (this.state !== 'run' || this.clearT > 0) return; const n = rot(this.cur.cells, this.cur.ti);
        for (const k of [0, -1, 1, -2, 2]) if (!this.hit(n, this.cur.x + k, this.cur.y)) { this.cur.cells = n; this.cur.x += k; sfx(380, 0.04, 0.03); return; }
      },
      step() { if (!this.hit(this.cur.cells, this.cur.x, this.cur.y + 1)) { this.cur.y++; return true; } this.lock(); return false; },
      drop() { if (this.state !== 'run' || this.clearT > 0) return; let n = 0; while (!this.hit(this.cur.cells, this.cur.x, this.cur.y + 1)) { this.cur.y++; n++; } this.score += n * 2; this.lock(); },
      lock() {
        this.cur.cells.forEach(p => { const x = this.cur.x + p[0], y = this.cur.y + p[1]; if (y >= 0) this.grid[y][x] = this.cur.ti + 1; });
        sfx(200, 0.06, 0.05, 'square');
        const full = []; for (let y = 0; y < ROWS; y++) if (this.grid[y].every(v => v)) full.push(y);
        if (full.length) {
          this.clearRows = full; this.clearT = 0.28; this.cur = null; const pts = [0, 100, 300, 500, 800][full.length] * (this.level + 1); this.score += pts;
          this.floats.push({ t: ['', 'SINGLE', 'DOUBLE', 'TRIPLE', 'QUAD!'][full.length] + ' +' + pts, x: this.w / 2, y: this.h * 0.35, age: 0, c: 'good' }); this.shake = full.length > 2 ? 0.5 : 0.2; sfx(600 + full.length * 100, 0.2, 0.06); buzz(25);
        } else this.spawn();
        this.best = Math.max(this.best, this.score);
      },
      key(e) {
        if (this.state !== 'run' || e.type !== 'keydown') return false;
        const k = e.code; if (k === 'ArrowLeft' || k === 'KeyA') this.move(-1); else if (k === 'ArrowRight' || k === 'KeyD') this.move(1); else if (k === 'ArrowUp' || k === 'KeyW') this.turn(); else if (k === 'ArrowDown' || k === 'KeyS') { if (this.cur && this.clearT <= 0) { this.step(); this.score++; } } else if (k === 'Space') this.drop(); else return false;
        return true;
      },
      bind(cv) {
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; this.down = true; const p = ptrPos(cv, e); this.lx = this.sx = p[0]; this.ly = this.sy = p[1]; this.st = performance.now(); this.xa = 0; this.ya = 0; this.moved = false; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
        cv.addEventListener('pointermove', e => {
          if (!this.down) return; const p = ptrPos(cv, e); this.xa += p[0] - this.lx; if (p[1] > this.ly) this.ya += p[1] - this.ly; this.lx = p[0]; this.ly = p[1];
          const cs = this.cs; while (this.xa > cs * 0.9) { this.xa -= cs * 0.9; this.move(1); this.moved = true; } while (this.xa < -cs * 0.9) { this.xa += cs * 0.9; this.move(-1); this.moved = true; }
          while (this.ya > cs * 1.1 && this.cur && this.clearT <= 0) { this.ya -= cs * 1.1; this.step(); this.score++; this.moved = true; }
        });
        const up = e => {
          if (!this.down) return; this.down = false; const p = ptrPos(cv, e), dx = p[0] - this.sx, dy = p[1] - this.sy, dt = performance.now() - this.st;
          if (Math.abs(dx) < 12 && Math.abs(dy) < 12 && dt < 350) this.turn(); else if (dy > this.cs * 3.5 && dt < 280 && Math.abs(dx) < dy * 0.6) this.drop();
        };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { this.down = false; });
      },
      tick(dt) {
        this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        if (this.clearT > 0) {
          this.clearT -= dt;
          if (this.clearT <= 0) { this.clearRows.sort((a, b) => a - b).forEach(y => { this.grid.splice(y, 1); this.grid.unshift(new Array(COLS).fill(0)); }); this.lines += this.clearRows.length; this.level = Math.floor(this.lines / 8); this.clearRows = []; this.spawn(); }
          return;
        }
        this.acc += dt; const iv = Math.max(0.08, 0.75 - this.level * 0.07);
        if (this.acc >= iv) { this.acc = 0; this.step(); }
      },
      draw() {
        const c = this.ctx, w = this.w, sk = SK, cs = this.cs, bx = this.bx, by = this.by;
        drawBg(c, w, this.h);
        const cell = (x, y, ti, a) => { const f = sk.pal[ti % 4]; c.globalAlpha = a == null ? 1 : a; box(c, x + 1, y + 1, cs - 2, cs - 2, { fill: f, r: Math.min(sk.r, 5), hard: 0, soft: 0, lw: sk.lw ? Math.min(2, sk.lw) : 0 }); if (!sk.bevel) { c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x + 3, y + 3, cs - 6, 3); } c.globalAlpha = 1; };
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 4, rand(-1, 1) * this.shake * 4);
        box(c, bx - 4, by - 4, cs * COLS + 8, cs * ROWS + 8, { fill: sk.panel, r: Math.min(sk.r, 8) });
        c.globalAlpha = 0.1; c.fillStyle = sk.pfg; for (let x = 1; x < COLS; x++) c.fillRect(bx + x * cs, by, 1, cs * ROWS); for (let y = 1; y < ROWS; y++) c.fillRect(bx, by + y * cs, cs * COLS, 1); c.globalAlpha = 1;
        for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
          const v = this.grid[y][x]; if (!v) continue;
          if (this.clearRows.indexOf(y) >= 0) { c.fillStyle = Math.floor(this.clearT * 24) % 2 ? '#ffffff' : sk.pal[v % 4]; c.fillRect(bx + x * cs + 1, by + y * cs + 1, cs - 2, cs - 2); } else cell(bx + x * cs, by + y * cs, v - 1);
        }
        if (this.cur && this.state !== 'ready') {
          let gy = this.cur.y; while (!this.hit(this.cur.cells, this.cur.x, gy + 1)) gy++;
          this.cur.cells.forEach(p => { const yy = gy + p[1]; if (yy >= 0) { c.globalAlpha = 0.25; c.fillStyle = sk.pal[this.cur.ti % 4]; c.fillRect(bx + (this.cur.x + p[0]) * cs + 2, by + yy * cs + 2, cs - 4, cs - 4); c.globalAlpha = 1; } });
          this.cur.cells.forEach(p => { const yy = this.cur.y + p[1]; if (yy >= 0) cell(bx + (this.cur.x + p[0]) * cs, by + yy * cs, this.cur.ti); });
        }
        c.restore();
        const px = bx + cs * COLS + 18, pw = w - px - 6;
        txt(c, 'NEXT', px, by + 6, 11, sk.dim, 'left', MONO); box(c, px, by + 18, Math.min(pw, 4 * cs + 10), 3 * cs + 10, { fill: sk.panel, r: Math.min(sk.r, 8), hard: 0 });
        SH[this.nxt].forEach(p => { c.globalAlpha = 1; const f = sk.pal[this.nxt % 4], s = cs * 0.7; box(c, px + 5 + (p[0] + 1.2) * s + 6, by + 23 + (p[1] + 1.6) * s + 6, s - 2, s - 2, { fill: f, r: 3, hard: 0, soft: 0, lw: 0 }); });
        txt(c, 'SCORE', px, by + 118, 11, sk.dim, 'left', MONO); txt(c, String(this.score), px, by + 138, 20, sk.fg, 'left');
        txt(c, 'LINES', px, by + 172, 11, sk.dim, 'left', MONO); txt(c, String(this.lines), px, by + 192, 20, sk.fg, 'left');
        txt(c, 'LEVEL', px, by + 226, 11, sk.dim, 'left', MONO); txt(c, String(this.level + 1), px, by + 246, 20, sk.fg, 'left');
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

