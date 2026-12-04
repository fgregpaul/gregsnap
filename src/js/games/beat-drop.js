  /* --- rhythm: Beat Drop --- */
  function makeBeat(sk) {
    const L = 4, KEYS = ['D', 'F', 'J', 'K'], NT = [262, 330, 392, 523];
    return Object.assign({
      sk, hold: true, title: 'Beat Drop', how: 'Tap the lane as the block lands.',
      state: 'ready', score: 0, best: 0, lives: 4, combo: 0, dead: 0, shake: 0, flash: 0, floats: [], notes: [], lane: [0, 0, 0, 0], t: 0, spawn: 0,
      geom() { this.hy = this.h - 88; this.lw = this.w / L; },
      layout() { this.geom(); },
      reset() { this.geom(); this.notes = []; this.score = 0; this.lives = 4; this.combo = 0; this.t = 0; this.spawn = 0.6; this.floats = []; this.lane = [0, 0, 0, 0]; this.state = 'ready'; },
      enter() { this.reset(); },
      press(l) {
        if (this.kick()) return;
        this.lane[l] = 0.2;
        let best = null; this.notes.forEach(n => { if (n.l === l && (!best || n.y > best.y)) best = n; });
        if (best && Math.abs(best.y - this.hy) < 54) {
          const perf = Math.abs(best.y - this.hy) < 16; this.notes.splice(this.notes.indexOf(best), 1);
          this.combo++; this.score += perf ? 2 : 1;
          this.floats.push({ t: perf ? 'PERFECT' : 'GOOD', x: (l + 0.5) * this.lw, y: this.hy - 34, age: 0, c: 'good' });
          sfx(NT[l] * (this.combo >= 10 ? 2 : 1), 0.12, 0.07, 'triangle');
        } else { this.combo = 0; sfx(110, 0.08, 0.04, 'square'); }
      },
      key(e) { const i = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'].indexOf(e.code); if (i < 0) return false; this.press(i); return true; },
      bind(cv) { cv.addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(); this.press(clamp(Math.floor((e.clientX - r.left) / this.lw), 0, L - 1)); }); },
      tick(dt) {
        this.decay(dt); for (let i = 0; i < L; i++) this.lane[i] = Math.max(0, this.lane[i] - dt);
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') return;
        this.t += dt; this.spawn -= dt; const v = 250 + Math.min(this.t, 90) * 3.2;
        if (this.spawn <= 0) {
          this.spawn = Math.max(0.27, 0.5 - this.t * 0.003); const l = Math.floor(rand(0, L)); this.notes.push({ l, y: -20 });
          if (this.t > 12 && Math.random() < 0.18) this.notes.push({ l: (l + 2) % L, y: -20 });
        }
        for (let i = this.notes.length - 1; i >= 0; i--) {
          const n = this.notes[i]; n.y += v * dt;
          if (n.y > this.hy + 58) { this.notes.splice(i, 1); this.combo = 0; this.hurt('MISS', (n.l + 0.5) * this.lw, this.hy - 34); if (this.state === 'dead') break; }
        }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK, lw = this.lw;
        drawBg(c, w, h);
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 5, 0);
        for (let i = 0; i < L; i++) {
          c.globalAlpha = 0.1 + this.lane[i] * 1.4; c.fillStyle = sk.pal[i]; c.fillRect(i * lw, 0, lw, h); c.globalAlpha = 1;
          if (i) { c.globalAlpha = 0.35; c.fillStyle = sk.dim; c.fillRect(i * lw - 0.5, 0, 1, h); c.globalAlpha = 1; }
        }
        c.fillStyle = sk.fg; c.globalAlpha = 0.8; c.fillRect(0, this.hy - 1.5, w, 3); c.globalAlpha = 1;
        this.notes.forEach(n => box(c, n.l * lw + 8, n.y - 15, lw - 16, 30, { fill: sk.pal[n.l], r: Math.min(sk.r, 10), hard: Math.min(sk.hard, 3), soft: 0 }));
        for (let i = 0; i < L; i++) { box(c, i * lw + 8, this.hy + 18, lw - 16, 40, { fill: sk.panel, r: Math.min(sk.r, 10), hard: 0, soft: 0 }); txt(c, KEYS[i], i * lw + lw / 2, this.hy + 38, 16, sk.pfg, 'center', MONO); }
        drawFloats(c, this);
        c.restore();
        hud(c, this, 'SCORE', this.lives, 4);
        if (this.combo >= 3) txt(c, this.combo + ' COMBO', w / 2, 60, 22, sk.fg, 'center');
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

