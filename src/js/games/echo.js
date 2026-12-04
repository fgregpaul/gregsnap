  /* --- simon: Memory Leak --- */
  function makeSimon(sk, names) {
    const NAMES = names || ['SUN', 'MOON', 'STAR', 'CLOUD'], FREQ = [330, 392, 494, 659];
    return Object.assign({
      sk, title: 'Echo', how: 'Watch the pattern. Repeat it.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], seq: [], phase: 'idle', t: 0, si: 0, inIdx: 0, lit: -1, litT: 0, showT: 0,
      geom() {
        this.gap = 12; this.top = 66; const bot = this.h - 54, mw = 14;
        this.pw = (this.w - mw * 2 - this.gap) / 2; this.ph = (bot - this.top - this.gap) / 2; this.mw = mw;
      },
      layout() { this.geom(); },
      rect(i) { return { x: this.mw + (i % 2) * (this.pw + this.gap), y: this.top + Math.floor(i / 2) * (this.ph + this.gap), w: this.pw, h: this.ph }; },
      reset() { this.geom(); this.seq = []; this.score = 0; this.phase = 'idle'; this.lit = -1; this.floats = []; this.state = 'ready'; },
      enter() { this.reset(); },
      next() { this.seq.push(Math.floor(rand(0, 4))); this.phase = 'gap'; this.t = 0.8; this.si = 0; this.inIdx = 0; },
      light(i, d) { this.lit = i; this.litT = d; sfx(FREQ[i], 0.28, 0.07, 'sine'); },
      press(i) {
        if (this.state === 'ready') { this.state = 'run'; this.next(); return; }
        if (this.state === 'dead') { if (this.dead > 0.6) { this.reset(); this.state = 'run'; this.next(); } return; }
        if (this.phase !== 'input') return;
        this.light(i, 0.25);
        if (i !== this.seq[this.inIdx]) { this.shake = 0.8; this.flash = 0.5; sfx(130, 0.4, 0.07, 'sawtooth'); buzz(80); this.finish(); return; }
        this.inIdx++;
        if (this.inIdx >= this.seq.length) { this.score = this.seq.length; this.floats.push({ t: '+1', x: this.w / 2, y: this.top - 14, age: 0, c: 'good' }); this.next(); }
      },
      tap() { if (this.state !== 'run') this.press(0); },
      key(e) { const m = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3 }[e.code]; if (m == null) return false; this.press(m); return true; },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
          if (this.state !== 'run') { this.press(0); return; }
          for (let i = 0; i < 4; i++) { const p = this.rect(i); if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) { this.press(i); return; } }
        });
      },
      tick(dt) {
        this.decay(dt);
        if (this.litT > 0) { this.litT -= dt; if (this.litT <= 0) this.lit = -1; }
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') return;
        const sp = Math.max(0.3, 0.62 - this.seq.length * 0.02);
        if (this.phase === 'gap') { this.t -= dt; if (this.t <= 0) { this.phase = 'show'; this.si = 0; this.showT = 0; } }
        else if (this.phase === 'show') {
          this.showT -= dt;
          if (this.showT <= 0) {
            if (this.si < this.seq.length) { this.light(this.seq[this.si], sp * 0.7); this.si++; this.showT = sp; }
            else this.phase = 'input';
          }
        }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK;
        drawBg(c, w, h);
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 7, rand(-1, 1) * this.shake * 7);
        txt(c, String(this.score), w / 2, 34, 40, sk.fg, 'center');
        for (let i = 0; i < 4; i++) {
          const p = this.rect(i), on = this.lit === i, fill = sk.pal[i];
          box(c, p.x, p.y, p.w, p.h, { fill, r: Math.min(sk.r, 22), soft: on ? 0 : sk.soft });
          if (!on) { c.globalAlpha = 0.28; c.fillStyle = sk.dark ? '#000' : '#fff'; rr(c, p.x, p.y, p.w, p.h, Math.min(sk.r, 22)); c.fill(); c.globalAlpha = 1; }
          else { c.globalAlpha = 0.45; c.fillStyle = '#ffffff'; rr(c, p.x, p.y, p.w, p.h, Math.min(sk.r, 22)); c.fill(); c.globalAlpha = 1; }
          txt(c, NAMES[i], p.x + p.w / 2, p.y + p.h / 2, 17, onC(fill), 'center');
        }
        c.restore();
        const msg = this.state !== 'run' ? '' : this.phase === 'input' ? 'Your turn.' : this.phase === 'show' ? 'Watch.' : '';
        if (msg) txt(c, msg, w / 2, h - 28, 13, sk.fg, 'center', MONO);
        txt(c, 'BEST ' + this.best, w - 14, 18, 11, sk.dim, 'right', MONO);
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

