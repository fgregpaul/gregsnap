  /* ===== Swish: flick basketballs into a hoop ===== */
  function makeHoops(sk) {
    const KEY = 'swish';
    return Object.assign({
      sk, hold: true, title: 'Swish', how: 'Flick the ball up at the hoop. Clean swish = 2 points. 3 misses and you\'re done.', fsAspect: 0.62,
      state: 'ready', score: 0, best: QG.load(KEY, 0), dead: 0, shake: 0, flash: 0, floats: [],
      lives: 3, ball: null, drag: null, hx: 0, hy: 0, t: 0, streak: 0, net: 0, conf: [],
      geom() { this.s = Math.min(this.w, this.h * 0.62) / 330; this.hy = this.h * 0.3; this.rw = 38 * this.s; this.br = 25 * this.s; this.by0 = this.h * 0.83; },
      layout() { this.geom(); if (!this.ball || !this.ball.fly) this.rest(); },
      rest() { this.ball = { x: this.w / 2 + (this.score >= 3 ? rand(-0.25, 0.25) * this.w : 0), y: this.by0, vx: 0, vy: 0, fly: false, up: false, rim: false, done: false, spin: 0, a: 0 }; },
      reset() { this.geom(); this.score = 0; this.lives = 3; this.streak = 0; this.floats = []; this.conf = []; this.t = 0; this.hx = this.w / 2; this.rest(); this.state = 'ready'; },
      enter() { if (this.state !== 'run') this.reset(); },
      bind(cv) {
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; if (this.state !== 'run' || this.ball.fly) return; const p = ptrPos(cv, e); this.drag = [{ x: p[0], y: p[1], t: performance.now() }]; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
        cv.addEventListener('pointermove', e => { if (!this.drag) return; const p = ptrPos(cv, e); this.drag.push({ x: p[0], y: p[1], t: performance.now() }); if (this.drag.length > 12) this.drag.shift(); });
        ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, e => {
          if (!this.drag) return; const p = ptrPos(cv, e), now = performance.now(); this.drag.push({ x: p[0], y: p[1], t: now });
          const a = this.drag.find(q => now - q.t < 140) || this.drag[0], dt = Math.max(16, now - a.t) / 1000; this.drag = null;
          const vx = (p[0] - a.x) / dt, vy = (p[1] - a.y) / dt; if (vy > -250) return; this.shoot(vx, vy);
        }));
      },
      shoot(vx, vy) {
        const h = this.h; let k = 0.62, sp = Math.hypot(vx, vy) * k; const mx = 2.25 * h, mn = 1.2 * h; const f = clamp(sp, mn, mx) / sp; vx *= k * f; vy *= k * f;
        Object.assign(this.ball, { vx: vx * 0.75, vy, fly: true, spin: vx * 0.01 }); sfx(240, 0.06, 0.05, 'triangle');
      },
      key(e) { if (e.type !== 'keydown') return false; if (e.code === 'Space' || e.code === 'ArrowUp') { if (!this.kick() && !this.ball.fly) this.shoot((this.hx - this.ball.x) * 1.4, -1.74 * this.h); return true; } return false; },
      tick(dt) {
        this.decay(dt); QG.stepParts(this.conf, dt, 500); this.net = Math.max(0, this.net - dt * 2.5);
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') return;
        this.t += dt; const lv = Math.max(0, this.score - 6); this.hx = this.w / 2 + (lv ? Math.sin(this.t * (0.6 + Math.min(lv, 30) * 0.03)) * Math.min(this.w * 0.3, lv * 8 * this.s) : 0);
        const b = this.ball; if (!b.fly) return;
        const g = 2.4 * this.h, n = 4;
        for (let i = 0; i < n; i++) {
          const st = dt / n, py = b.y; b.vy += g * st; b.x += b.vx * st; b.y += b.vy * st; b.a += b.spin * st;
          if (b.y < this.hy - this.br) b.up = true;
          const cr = this.br * 0.78;
          [-1, 1].forEach(sd => { const rx = this.hx + sd * this.rw, dx = b.x - rx, dy = b.y - this.hy, d = Math.hypot(dx, dy); if (b.up && d < cr && d > 0) { const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 1.6 * vn * nx; b.vy -= 1.6 * vn * ny; b.rim = true; sfx(180, 0.05, 0.05, 'square'); } b.x = rx + nx * cr; b.y = this.hy + ny * cr; } });
          if (b.up && !b.done && py < this.hy && b.y >= this.hy && Math.abs(b.x - this.hx) < this.rw - cr * 0.2 && b.vy > 0) {
            b.done = true; this.streak++; const fire = this.streak >= 3, pts = (b.rim ? 1 : 2) * (fire ? 2 : 1); this.score += pts; this.net = 1; buzz(15);
            this.floats.push({ t: (b.rim ? '+' : 'SWISH +') + pts + (fire ? ' 🔥' : ''), x: this.hx, y: this.hy - 50, age: 0, c: 'good' }); sfx(b.rim ? 520 : 780, 0.12, 0.05, 'sine'); QG.parts(this.conf, this.hx, this.hy + 20, 14, ['#ff8a1f', '#ffffff', '#ffd43b'], 300);
          }
        }
        if (b.y > this.h + 80 || b.x < -100 || b.x > this.w + 100) { if (!b.done) { this.streak = 0; this.lives--; this.flash = 0.3; sfx(130, 0.25, 0.05, 'sawtooth'); this.floats.push({ t: 'MISS', x: this.w / 2, y: this.h * 0.6, age: 0, c: 'bad' }); if (this.lives <= 0) { QG.over(this, KEY); this.msg = 'Brick.'; return; } } this.rest(); }
      },
      drawBall(c, b) {
        const k = clamp(0.62 + 0.38 * (b.y - this.hy) / (this.by0 - this.hy), 0.55, 1.05), r = this.br * k;
        c.save(); c.translate(b.x, b.y); c.rotate(b.a);
        if (this.streak >= 3) { c.fillStyle = 'rgba(255,120,30,.35)'; c.beginPath(); c.arc(0, 0, r * 1.5, 0, TAU); c.fill(); }
        const g = c.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r); g.addColorStop(0, '#ffa64d'); g.addColorStop(1, '#d9590f'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
        c.strokeStyle = '#3a1a08'; c.lineWidth = Math.max(1.2, r * 0.07); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.moveTo(-r, 0); c.lineTo(r, 0); c.moveTo(0, -r); c.lineTo(0, r); c.stroke();
        c.beginPath(); c.arc(-r * 1.25, 0, r * 0.85, -0.85, 0.85); c.stroke(); c.beginPath(); c.arc(r * 1.25, 0, r * 0.85, Math.PI - 0.85, Math.PI + 0.85); c.stroke();
        c.restore();
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, s = this.s, hx = this.hx, hy = this.hy, rw = this.rw, b = this.ball;
        c.fillStyle = '#c7874a'; c.fillRect(-this.ox, h * 0.62, this.W, h); c.strokeStyle = 'rgba(90,40,10,.25)'; c.lineWidth = 1; for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(w / 2 + (i - 7) * 30 * s, h * 0.62); c.lineTo(w / 2 + (i - 7) * 90 * s, h + 50); c.stroke(); }
        c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.beginPath(); c.ellipse(w / 2, h * 0.9, w * 0.42, h * 0.12, 0, Math.PI, TAU); c.stroke();
        const bw = 150 * s, bh = 100 * s; c.fillStyle = 'rgba(255,255,255,.88)'; QG.rr(c, hx - bw / 2, hy - bh * 0.78, bw, bh, 6); c.fill(); c.strokeStyle = '#1b2a4a'; c.lineWidth = 4 * s; c.stroke(); c.strokeStyle = '#e8432f'; c.lineWidth = 3 * s; c.strokeRect(hx - 30 * s, hy - 42 * s, 60 * s, 40 * s);
        c.fillStyle = '#6b7380'; c.fillRect(hx - 4 * s, hy + bh * 0.22, 8 * s, h);
        c.strokeStyle = '#e8432f'; c.lineWidth = 4 * s; c.beginPath(); c.ellipse(hx, hy, rw, rw * 0.22, 0, Math.PI, TAU); c.stroke();
        const behind = b.up && b.vy > 0 && b.y > hy - this.br;
        if (behind) this.drawBall(c, b);
        const nw = this.net; c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 1.5;
        for (let i = 0; i <= 6; i++) { const t = i / 6, x0 = hx - rw + t * 2 * rw, x1 = hx - rw * 0.6 + t * 1.2 * rw + Math.sin(i + nw * 10) * nw * 4; c.beginPath(); c.moveTo(x0, hy); c.lineTo(x1, hy + 48 * s + nw * 10 * s); c.stroke(); }
        for (let j = 1; j <= 3; j++) { const t = j / 3, ww = rw * (1 - 0.4 * t), y = hy + t * (48 * s + nw * 10 * s); c.beginPath(); c.moveTo(hx - ww, y); c.lineTo(hx + ww, y); c.stroke(); }
        c.strokeStyle = '#ff5a3c'; c.lineWidth = 4.5 * s; c.beginPath(); c.ellipse(hx, hy, rw, rw * 0.22, 0, 0, Math.PI); c.stroke();
        if (!behind) this.drawBall(c, b);
        QG.drawParts(c, this.conf); drawFloats(c, this);
        QG.T(c, String(this.score), 18, 34, QG.F(36, '"Anton","Oswald",sans-serif'), '#1b2a4a', 'left');
        if (this.streak >= 3) QG.T(c, 'ON FIRE x2', 18, 66, QG.F(13, '"Oswald",sans-serif', 600), '#e8432f', 'left');
        for (let i = 0; i < 3; i++) { c.fillStyle = i < this.lives ? '#e8662a' : 'rgba(27,42,74,.2)'; c.beginPath(); c.arc(w - 20 - i * 22, 30, 8, 0, TAU); c.fill(); }
        txt(c, 'BEST ' + this.best, w - 12, 54, 11, '#1b2a4a', 'right', MONO);
        if (this.state === 'run' && !b.fly && this.score === 0 && this.lives === 3) QG.T(c, 'flick up ↑', w / 2, this.by0 - 60 * s, QG.F(15, '"Oswald",sans-serif', 500), 'rgba(27,42,74,.6)');
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }
  skin('swish', { bg: ['#e9eef7', '#cfd9ea'], pat: 'none', fg: '#1b2a4a', dim: '#55658a', panel: '#ffffff', pfg: '#1b2a4a', line: '#1b2a4a', lw: 0, r: 8, soft: 14, shc: 'rgba(27,42,74,.25)', pal: ['#e8662a', '#1b2a4a', '#ffd43b', '#e8432f'], good: '#1f9d55', bad: '#e8432f', font: '"Anton","Oswald",sans-serif', fw: 400, fs: 1.05, mono: '"Oswald",sans-serif', mw: 500, ms: 1, tcase: 'uppercase', veil: 'rgba(233,238,247,.75)', vfg: '#1b2a4a', slide: '#cfd9ea', sbgc: '#cfd9ea', sfg: '#1b2a4a', sdim: '#55658a', stag: '#e8662a', tsize: 30, tfw: 400, tls: '.03em', frame: '' });
  NEW_SLIDES.push(mk(makeHoops(SKINS.swish), 'Swish', SKINS.swish, 'Flick a basketball at the hoop. Nothing but net is worth double, three in a row puts you on fire, and after a few buckets the hoop starts moving.', '#basketball #flick #sports', 16.3e9, 2.2e9, 2.5e9, 'hoops'));

