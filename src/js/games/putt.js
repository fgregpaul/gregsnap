  /* ===== stage 4c: putt, clicker, crush, munch ===== */

  /* --- Putt (mini golf) --- */
  const HOLES = [
    { par: 2, walls: [] },
    { par: 3, walls: [[0.25, 0.46, 0.5, 0.06]] },
    { par: 3, walls: [[0, 0.3, 0.62, 0.05], [0.38, 0.6, 0.62, 0.05]] },
    { par: 3, walls: [[0.2, 0.18, 0.05, 0.22], [0.75, 0.18, 0.05, 0.22], [0.2, 0.18, 0.6, 0.05], [0.1, 0.55, 0.3, 0.05], [0.6, 0.55, 0.3, 0.05]] },
    { par: 4, walls: [[0.3, 0.2, 0.7, 0.05], [0, 0.42, 0.7, 0.05], [0.3, 0.64, 0.7, 0.05]] },
    { par: 3, walls: [[0.42, 0.12, 0.16, 0.34], [0.12, 0.58, 0.28, 0.07], [0.6, 0.58, 0.28, 0.07]] }
  ];
  function makePutt(sk) {
    return Object.assign({
      sk, hold: true, title: 'Putt', how: 'Pull back from the ball and let go. Sink it in as few shots as you can.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], hole: 0, bx: 0, by: 0, vx: 0, vy: 0, strokes: 0, total: 0, aim: null, sunk: 0, nextT: 0, trail: [], ball: null,
      geom() { this.F = { x: 16, y: 74, w: this.w - 32, h: this.h - 170 }; },
      layout() { this.geom(); },
      load(i) {
        this.geom(); const F = this.F; this.hole = i; this.strokes = 0; this.sunk = 0; this.nextT = 0; this.aim = null; this.trail = [];
        this.bx = F.x + F.w * 0.5; this.by = F.y + F.h - 36; this.vx = this.vy = 0; this.hx = F.x + F.w * (i % 2 ? 0.28 : 0.72); this.hy = F.y + 44; if (i === 3) { this.hx = F.x + F.w / 2; this.hy = F.y + F.h * 0.12; } if (i === 5) { this.hx = F.x + F.w * 0.5; this.hy = F.y + 34; }
        this.wl = HOLES[i].walls.map(r => ({ x: F.x + r[0] * F.w, y: F.y + r[1] * F.h, w: r[2] * F.w, h: r[3] * F.h }));
      },
      reset() { this.score = 0; this.total = 0; this.floats = []; this.load(0); this.state = 'ready'; },
      enter() { this.reset(); },
      bind(cv) {
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; if (this.moving() || this.sunk) return; const p = ptrPos(cv, e); this.aim = { x: p[0], y: p[1], ox: p[0], oy: p[1] }; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
        cv.addEventListener('pointermove', e => { if (!this.aim) return; const p = ptrPos(cv, e); this.aim.x = p[0]; this.aim.y = p[1]; });
        const up = () => {
          if (!this.aim) return; const a = this.aim; this.aim = null; if (this.state !== 'run' || this.moving()) return;
          const dx = a.ox - a.x, dy = a.oy - a.y, L = Math.min(150, Math.hypot(dx, dy)); if (L < 14) return;
          const sp = 150 + (L / 150) * 800; this.vx = dx / Math.hypot(dx, dy) * sp; this.vy = dy / Math.hypot(dx, dy) * sp; this.strokes++; sfx(260, 0.1, 0.06, 'triangle'); buzz(12);
        };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { this.aim = null; });
      },
      moving() { return Math.hypot(this.vx, this.vy) > 1; },
      tick(dt) {
        this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        if (this.sunk) { this.sunk += dt; if (this.sunk > 1.1) { if (this.hole >= HOLES.length - 1) { this.msg = 'Course complete!'; this.best = Math.max(this.best, this.score); this.state = 'dead'; this.dead = 0; sfx(700, 0.4, 0.07); } else { this.load(this.hole + 1); this.floats.push({ t: 'HOLE ' + (this.hole + 1), x: this.w / 2, y: this.h * 0.4, age: 0, c: 'good' }); } } return; }
        const F = this.F, R = 7, steps = 4, h = dt / steps;
        for (let s = 0; s < steps; s++) {
          if (!this.moving()) break;
          this.bx += this.vx * h; this.by += this.vy * h;
          if (this.bx < F.x + R) { this.bx = F.x + R; this.vx = Math.abs(this.vx) * 0.85; } if (this.bx > F.x + F.w - R) { this.bx = F.x + F.w - R; this.vx = -Math.abs(this.vx) * 0.85; }
          if (this.by < F.y + R) { this.by = F.y + R; this.vy = Math.abs(this.vy) * 0.85; } if (this.by > F.y + F.h - R) { this.by = F.y + F.h - R; this.vy = -Math.abs(this.vy) * 0.85; }
          this.wl.forEach(w => {
            const cx = clamp(this.bx, w.x, w.x + w.w), cy = clamp(this.by, w.y, w.y + w.h), dx = this.bx - cx, dy = this.by - cy, d = Math.hypot(dx, dy);
            if (d < R) {
              let nx, ny; if (d > 0.001) { nx = dx / d; ny = dy / d; } else { nx = 0; ny = -1; }
              this.bx = cx + nx * R; this.by = cy + ny * R; const dp = this.vx * nx + this.vy * ny; if (dp < 0) { this.vx -= 1.85 * dp * nx; this.vy -= 1.85 * dp * ny; sfx(200, 0.03, 0.04, 'square'); }
            }
          });
        }
        const sp = Math.hypot(this.vx, this.vy); if (sp > 1) { const f = Math.max(0, 1 - (1.25 + 26 / Math.max(sp, 26)) * dt); this.vx *= f; this.vy *= f; if (Math.hypot(this.vx, this.vy) < 14) this.vx = this.vy = 0; }
        const hd = Math.hypot(this.bx - this.hx, this.by - this.hy);
        if (hd < 13 && sp < 420) { this.bx += (this.hx - this.bx) * 0.5; this.by += (this.hy - this.by) * 0.5; this.vx = this.vy = 0; this.sunk = 0.001; const pts = Math.max(1, HOLES[this.hole].par + 3 - this.strokes) * 10; this.score += pts; this.total += this.strokes; this.best = Math.max(this.best, this.score); this.floats.push({ t: (this.strokes === 1 ? 'HOLE IN ONE! ' : '') + '+' + pts, x: this.w / 2, y: this.h * 0.35, age: 0, c: 'good' }); sfx(600, 0.2, 0.06); sfx(850, 0.3, 0.05); buzz(30); }
        else if (!this.moving() && this.strokes >= 9) { this.sunk = 0.001; this.total += 9; this.floats.push({ t: 'Too many strokes', x: this.w / 2, y: this.h * 0.35, age: 0, c: 'bad' }); }
      },
      draw() {
        const c = this.ctx, w = this.w, sk = SK, F = this.F;
        drawBg(c, w, this.h);
        txt(c, 'HOLE ' + (this.hole + 1) + '/' + HOLES.length, 16, 26, 17, sk.fg, 'left'); txt(c, 'PAR ' + HOLES[this.hole].par + '  STROKES ' + this.strokes, w - 14, 26, 12, sk.fg, 'right', MONO); txt(c, 'SCORE ' + this.score, 16, 52, 11, sk.dim, 'left', MONO);
        box(c, F.x - 6, F.y - 6, F.w + 12, F.h + 12, { fill: sk.dim, r: Math.min(sk.r, 12), hard: 0, soft: 0, lw: 0 });
        box(c, F.x, F.y, F.w, F.h, { fill: sk.good, r: Math.min(sk.r, 6), hard: 0, soft: 0, lw: 0 });
        c.save(); c.beginPath(); c.rect(F.x, F.y, F.w, F.h); c.clip(); c.fillStyle = 'rgba(0,0,0,.07)'; for (let y = F.y; y < F.y + F.h; y += 28) if (((y - F.y) / 28) % 2 === 0) c.fillRect(F.x, y, F.w, 14); c.restore();
        this.wl.forEach(wl => { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(wl.x + 3, wl.y + 4, wl.w, wl.h); box(c, wl.x, wl.y, wl.w, wl.h, { fill: sk.pal[2], r: Math.min(sk.r, 4), hard: 0, soft: 0, lw: sk.lw ? Math.min(2, sk.lw) : 0 }); });
        dot(c, this.hx, this.hy, 13, '#0b0b0b', { lw: 0 }); c.fillStyle = sk.fg; c.fillRect(this.hx + 1, this.hy - 36, 2, 36); c.fillStyle = sk.bad; c.beginPath(); c.moveTo(this.hx + 3, this.hy - 36); c.lineTo(this.hx + 21, this.hy - 30); c.lineTo(this.hx + 3, this.hy - 24); c.fill();
        const r = 7 * (this.sunk ? Math.max(0.1, 1 - this.sunk * 1.5) : 1);
        if (!(this.sunk > 0.7)) { c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(this.bx + 2, this.by + 3, r, r * 0.7, 0, 0, TAU); c.fill(); dot(c, this.bx, this.by, r, '#ffffff', { lw: sk.lw ? 1.5 : 0 }); }
        if (this.aim && !this.moving() && !this.sunk) {
          const a = this.aim, dx = a.ox - a.x, dy = a.oy - a.y, L = Math.min(150, Math.hypot(dx, dy)); if (L > 6) {
            const ux = dx / Math.hypot(dx, dy), uy = dy / Math.hypot(dx, dy); c.strokeStyle = L > 100 ? sk.bad : sk.fg; c.lineWidth = 3; c.setLineDash([2, 7]); c.lineCap = 'round'; c.beginPath(); c.moveTo(this.bx, this.by); c.lineTo(this.bx + ux * L * 1.4, this.by + uy * L * 1.4); c.stroke(); c.setLineDash([]);
            c.globalAlpha = 0.5; c.beginPath(); c.moveTo(this.bx, this.by); c.lineTo(this.bx - ux * L * 0.6, this.by - uy * L * 0.6); c.stroke(); c.globalAlpha = 1;
          }
        }
        txt(c, 'Pull back from anywhere, then let go', w / 2, F.y + F.h + 30, 12, sk.dim, 'center', MONO);
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

