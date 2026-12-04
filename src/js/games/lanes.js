  /* --- crossy road: Lanes --- */
  function makeCross(sk) {
    const COLS = 7, RH = 46;
    return Object.assign({
      sk, hold: true, title: 'Lanes', how: 'Tap to hop forward. Swipe to dodge.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], rows: [], pr: 0, pc: 3, hx: 0, hy: 0, hop: 0, fx: 0, fy: 0, cam: 0, sweep: -4, down: false, sx: 0, sy: 0, t: 0, face: 0,
      geom() { this.cw = this.w / COLS; this.base = this.h * 0.7; },
      layout() { this.geom(); },
      mkRow(r) {
        if (r <= 1) return { r, kind: 'grass', trees: [] };
        const prev = this.rows[this.rows.length - 1], road = Math.random() < (prev && prev.kind === 'road' ? 0.55 : 0.72);
        if (!road) { const trees = []; for (let c = 0; c < COLS; c++) if (Math.random() < 0.22 && c !== 3) trees.push(c); return { r, kind: 'grass', trees }; }
        const dir = Math.random() < 0.5 ? 1 : -1, speed = rand(1.2, 3.2) + Math.min(1.5, r * 0.02), cars = [], n = Math.floor(rand(1, 3.4)), len = pick([1.2, 1.2, 2]);
        for (let i = 0; i < n; i++) cars.push({ x: (i / n) * (COLS + 3) + rand(0, 1.2) - 1.5, len, col: Math.floor(rand(0, 4)) });
        return { r, kind: 'road', dir, speed, cars };
      },
      reset() {
        this.geom(); this.rows = []; for (let r = 0; r < 16; r++) this.rows.push(this.mkRow(r));
        this.pr = 0; this.pc = 3; this.hop = 0; this.cam = 0; this.sweep = -4; this.score = 0; this.floats = []; this.t = 0; this.face = 0; this.fx = this.pc; this.fy = 0; this.state = 'ready';
      },
      enter() { this.reset(); },
      rowAt(r) { return this.rows[r]; },
      move(dc, dr) {
        if (this.state === 'ready' || this.state === 'dead') { this.kick(); return; }
        if (this.hop > 0.04) return;
        const nr = this.pr + dr, nc = this.pc + dc;
        if (nc < 0 || nc >= COLS || nr < 0) return;
        const row = this.rowAt(nr); if (row && row.kind === 'grass' && row.trees.indexOf(nc) >= 0) return;
        this.fr = this.pr; this.fc = this.pc; this.pr = nr; this.pc = nc; this.hop = 0.13; this.face = dc;
        sfx(440 + Math.min(nr, 40) * 8, 0.05, 0.04, 'square');
        if (nr > this.score) { this.score = nr; }
        while (this.rows.length < this.pr + 16) this.rows.push(this.mkRow(this.rows.length));
      },
      tap() { this.move(0, 1); },
      swipe(d) { this.move(d, 0); },
      key(e) {
        const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, 1] }[e.code];
        if (!m || this.state !== 'run') return false; this.move(m[0], m[1]); return true;
      },
      bind(cv) {
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; this.down = true; this.sx = e.clientX; this.sy = e.clientY; });
        const end = e => {
          if (!this.down) return; this.down = false;
          const dx = e.clientX - this.sx, dy = e.clientY - this.sy;
          if (Math.abs(dx) > 26 && Math.abs(dx) > Math.abs(dy)) this.move(Math.sign(dx), 0);
          else if (dy > 26 && Math.abs(dy) > Math.abs(dx)) this.move(0, -1);
          else this.move(0, 1);
        };
        cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', () => { this.down = false; });
      },
      die() { this.shake = 0.8; this.flash = 0.5; sfx(140, 0.35, 0.07, 'sawtooth'); buzz(70); this.finish(); },
      tick(dt) {
        this.decay(dt);
        if (this.state === 'dead') { this.dead += dt; return; }
        this.rows.forEach(rw => { if (rw.kind === 'road') rw.cars.forEach(cr => { cr.x += rw.dir * rw.speed * dt; if (cr.x > COLS + 1.5) cr.x = -2.5 - cr.len; if (cr.x < -2.5 - cr.len) cr.x = COLS + 1.5; }); });
        if (this.state !== 'run') return;
        this.t += dt; this.hop = Math.max(0, this.hop - dt);
        const k = this.hop > 0 ? 1 - this.hop / 0.13 : 1; this.fx = (this.hop > 0 ? this.fc + (this.pc - this.fc) * k : this.pc); this.fy = (this.hop > 0 ? this.fr + (this.pr - this.fr) * k : this.pr);
        this.cam += (this.pr - this.cam) * Math.min(1, dt * 5);
        this.sweep += dt * (0.22 + Math.min(0.6, this.t * 0.006)); if (this.sweep < this.pr - 5) this.sweep = this.pr - 5;
        if (this.sweep >= this.fy + 0.2) { this.die(); return; }
        const row = this.rowAt(Math.round(this.fy));
        if (row && row.kind === 'road') for (const cr of row.cars) { if (this.fx + 0.2 < cr.x + cr.len && this.fx + 0.8 > cr.x) { this.die(); return; } }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK, cw = this.cw;
        drawBg(c, w, h);
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 6, rand(-1, 1) * this.shake * 6);
        const yOf = r => this.base - (r - this.cam) * RH;
        for (let r = Math.max(0, Math.floor(this.cam - 4)); r < this.cam + 16; r++) {
          const rw = this.rows[r]; if (!rw) continue; const y = yOf(r);
          if (y < -RH || y > h + RH) continue;
          if (rw.kind === 'grass') {
            c.fillStyle = r % 2 ? sk.pal[2] : sk.pal[3]; c.globalAlpha = 0.5; c.fillRect(0, y - RH / 2, w, RH); c.globalAlpha = 1;
            rw.trees.forEach(tc => { dot(c, (tc + 0.5) * cw, y, cw * 0.36, sk.good); dot(c, (tc + 0.5) * cw, y, cw * 0.18, sk.dark ? '#000' : '#ffffff', { lw: 0 }); });
          } else {
            c.fillStyle = sk.dim; c.globalAlpha = 0.45; c.fillRect(0, y - RH / 2, w, RH); c.globalAlpha = 1;
            c.fillStyle = sk.fg; c.globalAlpha = 0.5; for (let x = 6; x < w; x += 36) c.fillRect(x, y - 1.5, 18, 3); c.globalAlpha = 1;
            rw.cars.forEach(cr => { box(c, cr.x * cw, y - RH * 0.36, cr.len * cw, RH * 0.72, { fill: sk.pal[cr.col], r: Math.min(sk.r, 8), hard: Math.min(sk.hard, 3), soft: 0 }); c.fillStyle = sk.dark ? '#000' : '#ffffff'; c.globalAlpha = 0.6; const wx = rw.dir > 0 ? (cr.x + cr.len) * cw - 12 : cr.x * cw + 4; c.fillRect(wx, y - RH * 0.24, 8, RH * 0.48); c.globalAlpha = 1; });
          }
        }
        const px = (this.fx + 0.5) * cw, py = yOf(this.fy) - (this.hop > 0 ? Math.sin((1 - this.hop / 0.13) * Math.PI) * 14 : 0);
        box(c, px - 14, py - 17, 28, 30, { fill: sk.pal[0], r: Math.min(sk.r, 9), hard: Math.min(sk.hard, 3), soft: 0 });
        c.fillStyle = sk.dark ? '#000' : '#fff'; c.fillRect(px - 8 + this.face * 2, py - 10, 5, 6); c.fillRect(px + 3 + this.face * 2, py - 10, 5, 6);
        c.fillStyle = sk.fg; c.fillRect(px - 6 + this.face * 2, py - 8, 2, 3); c.fillRect(px + 5 + this.face * 2, py - 8, 2, 3);
        c.fillStyle = sk.pal[2]; c.fillRect(px - 4, py - 22, 8, 6);
        const sy = yOf(this.sweep); if (sy < h + 60) { c.fillStyle = sk.bad; c.globalAlpha = 0.5; c.fillRect(0, sy, w, h - sy + 200); c.globalAlpha = 1; }
        drawFloats(c, this);
        c.restore();
        txt(c, String(this.score), w / 2, 36, 38, sk.fg, 'center'); txt(c, 'BEST ' + this.best, w - 14, 18, 11, sk.dim, 'right', MONO);
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

