  /* --- breakout: Bounce Rate --- */
  function makeBreak(sk, goods, bads) {
    const COLS = 7, ROWS = 5, R = 7;
    return Object.assign({
      sk, hold: true, title: 'Brick Breaker', how: 'Drag to move. Break everything.',
      state: 'ready', score: 0, best: 0, lives: 3, lvl: 0, dead: 0, shake: 0, flash: 0, floats: [], bricks: [], px: 0, bx: 0, by: 0, vx: 0, vy: 0, stuck: true, stuckT: 0, down: false,
      geom() { this.pw = Math.max(64, this.w * 0.22); this.py = this.h - 46; this.bm = 12; this.bw = (this.w - 2 * this.bm) / COLS; this.bh = 20; this.bt = 66; },
      layout() { this.geom(); this.px = clamp(this.px || this.w / 2, this.pw / 2, this.w - this.pw / 2); },
      build() {
        this.bricks = [];
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
          const hp = ((r + c * 2) % 7 === 3 || (r === 0 && this.lvl > 0)) ? 2 : 1;
          this.bricks.push({ r, c, hp, hit: 0, label: hp > 1 ? pick(bads) : '' });
        }
      },
      serve() { this.stuck = true; this.stuckT = 0.7; this.vx = 0; this.vy = 0; this.bx = this.px; this.by = this.py - 12; },
      reset() { this.geom(); this.px = this.w / 2; this.score = 0; this.lives = 3; this.lvl = 0; this.floats = []; this.build(); this.serve(); this.state = 'ready'; },
      enter() { this.reset(); },
      move(x) { this.px = clamp(x, this.pw / 2, this.w - this.pw / 2); },
      swipe(d) { if (!this.kick()) this.move(this.px + d * this.w * 0.12); },
      launch() { const sp = 300 + this.lvl * 35; const a = -Math.PI / 2 + rand(-0.35, 0.35); this.vx = Math.cos(a) * sp; this.vy = Math.sin(a) * sp; this.stuck = false; },
      tap() { if (this.kick()) return; if (this.stuck) this.launch(); },
      bind(cv) {
        const at = e => this.move(e.clientX - cv.getBoundingClientRect().left);
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; this.down = true; at(e); if (this.stuck) this.launch(); });
        cv.addEventListener('pointermove', e => { if (this.down || e.pointerType === 'mouse') at(e); });
        ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { this.down = false; }));
      },
      collide() {
        if (this.bx < R) { this.bx = R; this.vx = Math.abs(this.vx); sfx(300, 0.04, 0.03); }
        if (this.bx > this.w - R) { this.bx = this.w - R; this.vx = -Math.abs(this.vx); sfx(300, 0.04, 0.03); }
        if (this.by < R + 34) { this.by = R + 34; this.vy = Math.abs(this.vy); sfx(300, 0.04, 0.03); }
        if (this.vy > 0 && this.by + R >= this.py && this.by + R <= this.py + 18 && Math.abs(this.bx - this.px) <= this.pw / 2 + R) {
          const t = clamp((this.bx - this.px) / (this.pw / 2), -1, 1), sp = Math.hypot(this.vx, this.vy), a = -Math.PI / 2 + t * 1.05;
          this.vx = Math.cos(a) * sp; this.vy = Math.sin(a) * sp; this.by = this.py - R; sfx(380, 0.05, 0.05);
        }
        for (const b of this.bricks) {
          if (b.hp <= 0) continue;
          const x = this.bm + b.c * this.bw, y = this.bt + b.r * (this.bh + 4), bw = this.bw - 3;
          if (this.bx + R > x && this.bx - R < x + bw && this.by + R > y && this.by - R < y + this.bh) {
            const ox = Math.min(this.bx + R - x, x + bw - (this.bx - R)), oy = Math.min(this.by + R - y, y + this.bh - (this.by - R));
            if (ox < oy) this.vx = -this.vx; else this.vy = -this.vy;
            b.hp--; b.hit = 0.14;
            if (b.hp <= 0) { this.score++; this.floats.push({ t: '+1', x: x + bw / 2, y, age: 0, c: 'good' }); sfx(420 + b.r * 70, 0.07, 0.05, 'square'); } else sfx(240, 0.05, 0.05, 'square');
            break;
          }
        }
        if (this.bricks.every(b => b.hp <= 0)) { this.lvl++; this.build(); this.serve(); this.floats.push({ t: 'LEVEL ' + (this.lvl + 1), x: this.w / 2, y: this.h * 0.5, age: 0, c: 'good' }); sfx(784, 0.3, 0.06); return; }
        if (this.by > this.h + 10) {
          this.lives--; this.flash = 0.45; this.shake = 0.7; sfx(150, 0.25, 0.06, 'sawtooth'); buzz(40);
          if (this.lives <= 0) this.finish(); else this.serve();
        }
      },
      tick(dt) {
        this.decay(dt); this.bricks.forEach(b => { b.hit = Math.max(0, b.hit - dt); });
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') { this.bx = this.px; this.by = this.py - 12; return; }
        if (this.stuck) { this.bx = this.px; this.by = this.py - 12; this.stuckT -= dt; if (this.stuckT <= 0) this.launch(); return; }
        for (let s = 0; s < 3; s++) { this.bx += this.vx * dt / 3; this.by += this.vy * dt / 3; this.collide(); if (this.state !== 'run' || this.stuck) break; }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK;
        drawBg(c, w, h);
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 6, rand(-1, 1) * this.shake * 6);
        this.bricks.forEach(b => {
          if (b.hp <= 0) return;
          const x = this.bm + b.c * this.bw, y = this.bt + b.r * (this.bh + 4), fill = b.hp > 1 ? sk.bad : sk.pal[b.r % 4];
          box(c, x, y, this.bw - 3, this.bh, { fill, r: Math.min(sk.r, 6), hard: Math.min(sk.hard, 3), soft: 0 });
          if (b.hit > 0) { c.globalAlpha = b.hit * 4; c.fillStyle = '#ffffff'; c.fillRect(x, y, this.bw - 3, this.bh); c.globalAlpha = 1; }
          if (b.hp > 1) txt(c, b.label, x + (this.bw - 3) / 2, y + this.bh / 2, b.label.length > 3 ? 8 : 10, onC(fill), 'center', MONO);
        });
        box(c, this.px - this.pw / 2, this.py, this.pw, 14, { fill: sk.pal[2], r: Math.min(sk.r, 8), hard: Math.min(sk.hard, 3), soft: 0 });
        dot(c, this.bx, this.by, R, sk.fg, { lw: 0 });
        drawFloats(c, this);
        c.restore();
        hud(c, this, 'SCORE', this.lives, 3); txt(c, 'LEVEL ' + (this.lvl + 1), w / 2, 24, 11, sk.dim, 'center', MONO);
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

