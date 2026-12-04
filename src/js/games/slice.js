  /* --- fruit ninja: Slice --- */
  function makeSlice(sk, goods, bads) {
    return Object.assign({
      sk, hold: true, title: 'Slice', how: 'Swipe through the good ones. Avoid the spiky ones.',
      state: 'ready', score: 0, best: 0, lives: 3, dead: 0, shake: 0, flash: 0, floats: [], items: [], halves: [], trail: [], spawn: 0, t: 0, down: false, lx: 0, ly: 0,
      layout() { },
      reset() { this.items = []; this.halves = []; this.trail = []; this.score = 0; this.lives = 3; this.t = 0; this.spawn = 0.6; this.floats = []; this.state = 'ready'; },
      enter() { this.reset(); },
      throwItem() {
        const good = Math.random() < Math.max(0.55, 0.82 - this.t * 0.004), x = rand(this.w * 0.15, this.w * 0.85);
        this.items.push({ x, y: this.h + 30, vx: (this.w / 2 - x) * rand(0.15, 0.5) + rand(-40, 40), vy: -rand(this.h * 0.9, this.h * 1.15), r: good ? rand(20, 26) : 22, good, label: good ? pick(goods) : pick(bads), a: 0, spin: rand(-3, 3) });
      },
      cut(x0, y0, x1, y1) {
        for (let i = this.items.length - 1; i >= 0; i--) {
          const it = this.items[i], dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
          const t = clamp(((it.x - x0) * dx + (it.y - y0) * dy) / L2, 0, 1), d = Math.hypot(it.x - (x0 + dx * t), it.y - (y0 + dy * t));
          if (d < it.r + 3) {
            this.items.splice(i, 1);
            if (it.good) {
              this.score++; this.floats.push({ t: '+1', x: it.x, y: it.y - 24, age: 0, c: 'good' }); sfx(600 + Math.min(this.score, 20) * 18, 0.08, 0.06, 'square');
              this.halves.push({ x: it.x, y: it.y, vx: -90, vy: -60, r: it.r, a: Math.atan2(dy, dx), s: -1, age: 0 }, { x: it.x, y: it.y, vx: 90, vy: -60, r: it.r, a: Math.atan2(dy, dx), s: 1, age: 0 });
            } else { this.hurt('-1', it.x, it.y); sfx(130, 0.3, 0.07, 'sawtooth'); buzz(50); if (this.state === 'dead') return; }
          }
        }
      },
      bind(cv) {
        const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; this.down = true; const p = pos(e); this.lx = p[0]; this.ly = p[1]; this.trail = [{ x: p[0], y: p[1], t: 0 }]; });
        cv.addEventListener('pointermove', e => {
          if (!this.down || this.state !== 'run') return; const p = pos(e);
          this.cut(this.lx, this.ly, p[0], p[1]); this.trail.push({ x: p[0], y: p[1], t: 0 }); this.lx = p[0]; this.ly = p[1];
        });
        ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { this.down = false; }));
      },
      tick(dt) {
        this.decay(dt); this.trail.forEach(p => { p.t += dt; }); this.trail = this.trail.filter(p => p.t < 0.22);
        this.halves.forEach(hh => { hh.age += dt; hh.vy += 900 * dt; hh.x += hh.vx * dt; hh.y += hh.vy * dt; }); this.halves = this.halves.filter(hh => hh.age < 1.1);
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') return;
        this.t += dt; this.spawn -= dt;
        if (this.spawn <= 0) { this.spawn = Math.max(0.55, 1.15 - this.t * 0.01); const n = this.t > 15 && Math.random() < 0.4 ? 3 : Math.random() < 0.4 ? 2 : 1; for (let i = 0; i < n; i++) this.throwItem(); }
        for (let i = this.items.length - 1; i >= 0; i--) {
          const it = this.items[i]; it.vy += 900 * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.a += it.spin * dt;
          if (it.y > this.h + 50 && it.vy > 0) this.items.splice(i, 1);
        }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK;
        drawBg(c, w, h);
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 6, rand(-1, 1) * this.shake * 6);
        this.halves.forEach(hh => {
          c.save(); c.translate(hh.x, hh.y); c.rotate(hh.a + hh.s * hh.age * 3); c.globalAlpha = 1 - hh.age / 1.1;
          c.beginPath(); c.arc(0, 0, hh.r, hh.s > 0 ? 0 : Math.PI, hh.s > 0 ? Math.PI : TAU); c.closePath(); c.fillStyle = sk.pal[1]; c.fill(); if (sk.lw) { c.lineWidth = sk.lw * 0.7; c.strokeStyle = sk.line; c.stroke(); }
          c.restore(); c.globalAlpha = 1;
        });
        this.items.forEach(it => {
          c.save(); c.translate(it.x, it.y); c.rotate(it.a);
          if (it.good) { dot(c, 0, 0, it.r, sk.pal[1]); }
          else {
            c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, rad = i % 2 ? it.r * 0.78 : it.r * 1.12; c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); } c.closePath();
            c.fillStyle = sk.bad; c.fill(); if (sk.lw) { c.lineWidth = Math.min(sk.lw, 2.5); c.strokeStyle = sk.line; c.stroke(); }
          }
          c.rotate(-it.a); txt(c, it.label, 0, 0, it.label.length > 4 ? 9 : 12, onC(it.good ? sk.pal[1] : sk.bad), 'center', MONO);
          c.restore();
        });
        if (this.trail.length > 1) {
          c.lineCap = 'round'; c.lineJoin = 'round';
          for (let i = 1; i < this.trail.length; i++) {
            const a = this.trail[i - 1], b = this.trail[i], k = 1 - b.t / 0.22;
            c.globalAlpha = Math.max(0, k); c.strokeStyle = sk.fg; c.lineWidth = 2 + k * 7; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
          }
          c.globalAlpha = 1;
        }
        drawFloats(c, this);
        c.restore();
        hud(c, this, 'SCORE', this.lives, 3);
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

