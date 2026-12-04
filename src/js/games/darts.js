  /* --- Darts --- */
  function makeDarts(sk) {
    const ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
    return Object.assign({
      sk, hold: true, title: 'Darts', how: 'Hold to steady your aim, let go to throw. 5 rounds of 3 darts.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], darts: [], round: 1, left: 3, hold: false, steady: 0, t: 0, cx: 0, cy: 0, pause: 0,
      geom() { this.R = Math.min(this.w * 0.4, (this.h - 210) / 2); this.bx = this.w / 2; this.by = 74 + this.R + 20; },
      layout() { this.geom(); },
      reset() { this.geom(); this.darts = []; this.round = 1; this.left = 3; this.holdOn = false; this.steady = 0; this.t = 0; this.score = 0; this.pause = 0; this.floats = []; this.state = 'ready'; },
      enter() { this.reset(); },
      score_(dx, dy) {
        const d = Math.hypot(dx, dy) / this.R; if (d > 1) return [0, 'miss']; if (d < 0.045) return [50, 'BULL']; if (d < 0.1) return [25, '25'];
        let a = Math.atan2(dx, -dy); if (a < 0) a += TAU; const seg = ORDER[Math.floor(((a + Math.PI / 20) % TAU) / (TAU / 20))];
        if (d > 0.93) return [seg * 2, 'D' + seg]; if (d > 0.58 && d < 0.66) return [seg * 3, 'T' + seg]; return [seg, String(seg)];
      },
      bind(cv) {
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; if (this.pause > 0 || this.state !== 'run') return; this.holdOn = true; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
        const up = () => { if (!this.holdOn) return; this.holdOn = false; this.throwDart(); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { this.holdOn = false; });
      },
      key(e) { if (e.code !== 'Space' || this.state !== 'run') return false; if (e.type === 'keydown') { if (this.pause <= 0) this.holdOn = true; } else if (this.holdOn) { this.holdOn = false; this.throwDart(); } return true; },
      sway() { const amp = this.R * (0.55 - this.steady * 0.4), t = this.t; return [Math.sin(t * 1.7) * amp + Math.sin(t * 3.1) * amp * 0.3, Math.cos(t * 1.3) * amp * 0.8 + Math.sin(t * 2.3) * amp * 0.3]; },
      throwDart() {
        if (this.pause > 0 || this.state !== 'run') return; const s = this.sway(), j = this.R * (0.05 + (1 - this.steady) * 0.09), x = s[0] + rand(-j, j), y = s[1] + rand(-j, j) + this.R * 0.04, r = this.score_(x, y);
        this.darts.push({ x, y, label: r[1], pts: r[0], t: 0 }); this.score += r[0]; this.best = Math.max(this.best, this.score); this.floats.push({ t: r[0] ? '+' + r[0] + ' ' + r[1] : 'miss', x: this.bx + x, y: this.by + y - 14, age: 0, c: r[0] ? 'good' : 'bad' }); sfx(r[0] >= 50 ? 900 : 300, 0.08, 0.06, 'square'); buzz(10);
        this.steady = 0; this.left--; if (this.left <= 0) { this.pause = 1.2; } 
      },
      tick(dt) {
        this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return; this.t += dt; this.darts.forEach(d => d.t += dt);
        if (this.holdOn) this.steady = Math.min(1, this.steady + dt * 0.7); else this.steady = Math.max(0, this.steady - dt * 1.5);
        if (this.pause > 0) { this.pause -= dt; if (this.pause <= 0) { this.round++; if (this.round > 5) { this.msg = 'Final score ' + this.score; this.best = Math.max(this.best, this.score); this.state = 'dead'; this.dead = 0; JING(this.score > 150 ? 'win' : 'over'); return; } this.left = 3; this.darts = []; } }
      },
      draw() {
        const c = this.ctx, w = this.w, sk = SK, R = this.R, bx = this.bx, by = this.by;
        drawBg(c, w, this.h);
        c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(bx + 4, by + 6, R + 18, 0, TAU); c.fill(); dot(c, bx, by, R + 16, '#1d1612', { lw: 0 });
        for (let i = 0; i < 20; i++) {
          const a0 = -Math.PI / 2 - Math.PI / 20 + i * TAU / 20, a1 = a0 + TAU / 20, dk = i % 2 === 0, base = dk ? '#141414' : '#f1e6c9', col = dk ? sk.pal[0] : sk.pal[2];
          [[0.93, 1, col], [0.66, 0.93, base], [0.58, 0.66, col], [0.1, 0.58, base]].forEach(rg => { c.beginPath(); c.arc(bx, by, R * rg[1], a0, a1); c.arc(bx, by, R * rg[0], a1, a0, true); c.closePath(); c.fillStyle = rg[2]; c.fill(); });
          const am = (a0 + a1) / 2; txt(c, String(ORDER[i]), bx + Math.cos(am) * (R + 9), by + Math.sin(am) * (R + 9) + 1, 10, '#ffffff', 'center', MONO);
        }
        dot(c, bx, by, R * 0.1, sk.pal[2], { lw: 0 }); dot(c, bx, by, R * 0.045, sk.pal[0], { lw: 0 });
        this.darts.forEach(d => { c.strokeStyle = '#d9d9d9'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(bx + d.x, by + d.y); c.lineTo(bx + d.x + 5, by + d.y - 16); c.stroke(); dot(c, bx + d.x, by + d.y, 3, '#ffffff', { lw: 0 }); c.fillStyle = sk.pal[1]; c.beginPath(); c.moveTo(bx + d.x + 5, by + d.y - 16); c.lineTo(bx + d.x + 11, by + d.y - 24); c.lineTo(bx + d.x + 1, by + d.y - 21); c.fill(); });
        if (this.state === 'run' && this.pause <= 0) { const s = this.sway(), x = bx + s[0], y = by + s[1]; c.strokeStyle = sk.fg; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 12 + (1 - this.steady) * 6, 0, TAU); c.moveTo(x - 20, y); c.lineTo(x + 20, y); c.moveTo(x, y - 20); c.lineTo(x, y + 20); c.stroke(); }
        const my = by + R + 36; txt(c, 'ROUND ' + Math.min(5, this.round) + '/5', 16, my, 13, sk.fg, 'left', MONO); txt(c, 'SCORE ' + this.score, w - 14, my, 13, sk.fg, 'right', MONO);
        box(c, 16, my + 20, w - 32, 12, { fill: sk.panel, r: 6, hard: 0, soft: 0, lw: 0 }); box(c, 16, my + 20, Math.max(8, (w - 32) * this.steady), 12, { fill: sk.good, r: 6, hard: 0, soft: 0, lw: 0 }); txt(c, 'hold to steady, release to throw', w / 2, my + 50, 11, sk.dim, 'center', MONO);
        for (let i = 0; i < 3; i++) { c.fillStyle = i < this.left ? sk.fg : sk.dim; c.globalAlpha = i < this.left ? 1 : 0.35; c.fillRect(16 + i * 12, 62, 6, 16); c.globalAlpha = 1; }
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

