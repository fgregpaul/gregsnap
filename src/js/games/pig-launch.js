  /* --- slingshot: Launch Round --- */
  function makeSling(sk, label) {
    const G = 700, K = 7, MAXP = 110;
    return Object.assign({
      sk, hold: true, title: 'Slingshot', how: 'Pull back and let go.',
      state: 'ready', score: 0, best: 0, lives: 5, dead: 0, shake: 0, flash: 0, floats: [], ball: null, aim: null, tg: null, tt: 0,
      geom() { this.zs = Math.max(1, this.h / 620); this.vw = this.w / this.zs; this.vh = this.h / this.zs; this.ax = this.vw / 2; this.ay = this.vh - 100; }, /* zoom in on tall screens (fullscreen) so the pig stays reachable */
      layout() { this.geom(); },
      newTarget() {
        const r = Math.max(15, 28 - this.score * 0.8), amp = Math.min(70, this.score * 9), sp = Math.min(this.vw / 2, 230), lo = Math.max(r + 18, this.vw / 2 - sp + r + 18) + amp, hi = Math.min(this.vw - r - 18, this.vw / 2 + sp - r - 18) - amp; /* keep it in slingshot range on wide screens */
        this.tg = { r, amp, base: lo < hi ? rand(lo, hi) : this.vw / 2, y: rand(110, this.vh * 0.42), ph: rand(0, 6.28), x: 0 };
        this.tg.x = this.tg.base;
      },
      reset() { this.geom(); this.score = 0; this.lives = 5; this.ball = null; this.aim = null; this.floats = []; this.newTarget(); this.state = 'ready'; },
      enter() { this.reset(); },
      pull(e) {
        const r = this.canvas.getBoundingClientRect();
        const z = this.zs || 1; let dx = this.ax - (e.clientX - r.left) / z, dy = (e.clientY - r.top) / z - this.ay; if (dy < 0) dy = 0;
        const L = Math.hypot(dx, dy) || 1, m = Math.min(L, MAXP) / L; this.aim = { dx: dx * m, dy: dy * m };
      },
      bind(cv) {
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; if (this.ball) return; this.pull(e); try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
        cv.addEventListener('pointermove', e => { if (this.aim) this.pull(e); });
        const up = () => {
          const a = this.aim; this.aim = null;
          if (a && a.dy > 14 && this.state === 'run' && !this.ball) { this.ball = { x: this.ax, y: this.ay, vx: a.dx * K, vy: -a.dy * K, t: 0 }; sfx(240, 0.18, 0.05, 'sawtooth'); }
        };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { this.aim = null; });
      },
      tick(dt) {
        this.decay(dt); this.tt += dt;
        const g = this.tg; g.x = clamp(g.base + Math.sin(this.tt * 1.3 + g.ph) * g.amp, g.r + 10, this.vw - g.r - 10);
        if (this.state === 'dead') { this.dead += dt; return; }
        const b = this.ball; if (this.state !== 'run' || !b) return;
        b.t += dt; b.vy += G * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x < 8) { b.x = 8; b.vx = Math.abs(b.vx) * 0.8; } if (b.x > this.vw - 8) { b.x = this.vw - 8; b.vx = -Math.abs(b.vx) * 0.8; }
        if (Math.hypot(b.x - g.x, b.y - g.y) < g.r + 8) {
          this.score++; this.floats.push({ t: '+1', x: g.x, y: g.y - 20, age: 0, c: 'good' }); sfx(700, 0.12, 0.06); sfx(990, 0.2, 0.05); this.ball = null; this.newTarget(); return;
        }
        if (b.y > this.vh + 30 || b.t > 6) { this.ball = null; this.hurt('MISS', clamp(b.x, 40, this.vw - 40), this.vh - 70); sfx(150, 0.2, 0.05, 'sawtooth'); }
      },
      draw() {
        const c = this.ctx, w = this.vw, h = this.vh, sk = SK, g = this.tg, ax = this.ax, ay = this.ay;
        drawBg(c, w, h);
        c.save(); c.scale(this.zs || 1, this.zs || 1); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 6, rand(-1, 1) * this.shake * 6);
        c.fillStyle = sk.dim; c.globalAlpha = 0.5; c.fillRect(0, ay + 52, w + 60, h - ay - 52 + 150); c.globalAlpha = 1;
        [[sk.pal[0], 1], [sk.fg, 0.62], [sk.pal[0], 0.28]].forEach(([col, k]) => dot(c, g.x, g.y, g.r * k, col, { lw: k === 1 ? undefined : 0 }));
        txt(c, label || 'PIG', g.x, g.y, Math.max(8, g.r * 0.5), onC(sk.pal[0]), 'center', MONO);
        const a = this.aim, bx = a ? ax - a.dx : ax, by = a ? ay + a.dy : ay;
        if (a) {
          let x = ax, y = ay, vx = a.dx * K, vy = -a.dy * K;
          for (let i = 0; i < 20; i++) { vy += G * 0.05; x += vx * 0.05; y += vy * 0.05; c.globalAlpha = 1 - i / 20; dot(c, x, y, 2.6, sk.fg, { lw: 0 }); }
          c.globalAlpha = 1;
        }
        c.strokeStyle = sk.fg; c.lineWidth = 3; c.lineCap = 'round';
        if (!this.ball) { c.beginPath(); c.moveTo(ax - 26, ay + 8); c.lineTo(bx, by); c.lineTo(ax + 26, ay + 8); c.stroke(); }
        box(c, ax - 32, ay + 2, 12, 44, { fill: sk.pal[1], r: Math.min(sk.r, 4), hard: 0, soft: 0 }); box(c, ax + 20, ay + 2, 12, 44, { fill: sk.pal[1], r: Math.min(sk.r, 4), hard: 0, soft: 0 });
        dot(c, this.ball ? this.ball.x : bx, this.ball ? this.ball.y : by, 11, sk.pal[2]);
        drawFloats(c, this);
        c.restore();
        hud(c, this, 'SCORE', this.lives, 5);
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

