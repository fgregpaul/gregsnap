  /* --- Type Rush --- */
  const TWORDS = 'cat dog sun map key red big hot ice fox box fun zip jam pen cup bag net hat log web fix run top win leaf lamp mint rock sand star tree wind fish moon road snow ship gold wave bird rain frog dust fire lime milk jump quiz spin glow pixel cloud storm river tiger honey lemon sugar candy happy zebra smile phone video music crate viral clout score level galaxy orbit pickle signal rocket planet banana puzzle jungle winter'.split(' ');
  function makeTypeRush(sk) {
    const KB = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
    return Object.assign({
      sk, hold: true, title: 'Type Rush', how: 'Type the falling words before they hit the bottom.',
      state: 'ready', score: 0, best: 0, lives: 5, dead: 0, shake: 0, flash: 0, floats: [], words: [], lock: null, spT: 0, t: 0, keys: [], combo: 0, kp: null, line: 0, bursts: [],
      geom() {
        const w = this.w, h = this.h; const kh = Math.min(44, (h * 0.2) / 3), kw = Math.min(32, (w - 28) / 10 - 3), gap = 5; this.keys = []; const top = h - (kh + gap) * 3 - 8;
        KB.forEach((row, ri) => { const tot = row.length * (kw + gap) - gap; let x = (w - tot) / 2; row.split('').forEach(k => { this.keys.push({ k, x, y: top + ri * (kh + gap), w: kw, h: kh }); x += kw + gap; }); });
        this.kbTop = top; this.line = top - 14;
      },
      layout() { this.geom(); },
      reset() { this.geom(); this.words = []; this.lock = null; this.spT = 0.5; this.t = 0; this.lives = 5; this.score = 0; this.combo = 0; this.floats = []; this.bursts = []; this.state = 'ready'; },
      enter() { this.reset(); },
      press(ch) {
        if (this.state !== 'run') return; ch = ch.toLowerCase(); this.kp = { k: ch.toUpperCase(), t: 0.1 };
        if (!this.lock) { let best = null; this.words.forEach(wd => { if (wd.s[0] === ch && (!best || wd.y > best.y)) best = wd; }); if (best) { this.lock = best; best.n = 1; sfx(420, 0.03, 0.03); } else { this.combo = 0; sfx(150, 0.05, 0.03, 'square'); } }
        else { const wd = this.lock; if (wd.s[wd.n] === ch) { wd.n++; sfx(420 + wd.n * 30, 0.03, 0.03); } else { this.combo = 0; sfx(150, 0.05, 0.03, 'square'); this.shake = 0.15; } }
        if (this.lock && this.lock.n >= this.lock.s.length) {
          const wd = this.lock; this.words.splice(this.words.indexOf(wd), 1); this.lock = null; this.combo++; const pts = wd.s.length * 10 + Math.min(this.combo, 10) * 2; this.score += pts; this.best = Math.max(this.best, this.score);
          this.bursts.push({ x: wd.x, y: wd.y, t: 0, w: wd.s }); this.floats.push({ t: '+' + pts, x: wd.x, y: wd.y, age: 0, c: 'good' }); sfx(700, 0.1, 0.05); buzz(8);
        }
      },
      key(e) { if (this.state !== 'run' || e.type !== 'keydown') return false; if (/^[a-zA-Z]$/.test(e.key)) { this.press(e.key); return true; } return false; },
      bind(cv) { cv.addEventListener('pointerdown', e => { if (this.kick()) return; const p = ptrPos(cv, e); for (const k of this.keys) if (p[0] >= k.x && p[0] <= k.x + k.w && p[1] >= k.y && p[1] <= k.y + k.h) { this.press(k.k); return; } }); },
      tick(dt) {
        this.decay(dt); if (this.kp) { this.kp.t -= dt; if (this.kp.t <= 0) this.kp = null; } this.bursts.forEach(b => b.t += dt); this.bursts = this.bursts.filter(b => b.t < 0.35);
        if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        this.t += dt; this.spT -= dt; if (this.spT <= 0) { this.spT = Math.max(0.9, 2.3 - this.t * 0.02); const len = this.t < 15 ? 5 : 8; const cand = TWORDS.filter(s => s.length <= len && !this.words.some(o => o.s[0] === s[0])); if (cand.length) { const s = pick(cand), tw = s.length * 11 + 16; this.words.push({ s, n: 0, x: rand(tw / 2 + 4, this.w - tw / 2 - 4), y: -10, sp: rand(24, 34) + this.t * 0.55 }); } }
        for (let i = this.words.length - 1; i >= 0; i--) { const wd = this.words[i]; wd.y += wd.sp * dt; if (wd.y > this.line) { this.words.splice(i, 1); if (this.lock === wd) this.lock = null; this.lives--; this.combo = 0; this.flash = 0.35; this.shake = 0.4; sfx(150, 0.25, 0.06, 'sawtooth'); buzz(40); if (this.lives <= 0) { this.finish(); return; } } }
      },
      draw() {
        const c = this.ctx, w = this.w, sk = SK;
        drawBg(c, w, this.h);
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 4, 0);
        c.strokeStyle = sk.bad; c.lineWidth = 2; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(0, this.line); c.lineTo(w, this.line); c.stroke(); c.setLineDash([]);
        this.words.forEach(wd => {
          const tw = wd.s.length * 11 + 16, locked = this.lock === wd; box(c, wd.x - tw / 2, wd.y - 15, tw, 30, { fill: locked ? sk.pal[0] : sk.panel, r: Math.min(sk.r, 10), hard: Math.min(sk.hard, 3), soft: 0, lw: sk.lw });
          const done = wd.s.slice(0, wd.n), rest = wd.s.slice(wd.n); c.font = (SK.mw) + ' 17px ' + SK.mono; const dw = c.measureText(done).width, rw = c.measureText(rest).width, x0 = wd.x - (dw + rw) / 2;
          txt(c, done, x0, wd.y + 1, 17, locked ? onC(sk.pal[0]) : sk.good, 'left', MONO); txt(c, rest, x0 + dw, wd.y + 1, 17, locked ? onC(sk.pal[0]) : sk.pfg, 'left', MONO);
        });
        this.bursts.forEach(b => { c.globalAlpha = 1 - b.t / 0.35; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; dot(c, b.x + Math.cos(a) * (10 + b.t * 120), b.y + Math.sin(a) * (10 + b.t * 120), 3, sk.pal[i % 4], { lw: 0 }); } c.globalAlpha = 1; });
        c.restore();
        txt(c, 'SCORE ' + this.score, 14, 24, 14, sk.fg, 'left', MONO); txt(c, 'COMBO ' + this.combo, 14, 44, 11, sk.dim, 'left', MONO); for (let i = 0; i < 5; i++) dot(c, w - 14 - i * 16, 24, 5, i < this.lives ? sk.bad : sk.dim, { lw: 0 });
        this.keys.forEach(k => { const press = this.kp && this.kp.k === k.k, nxt = this.lock && this.lock.s[this.lock.n] === k.k.toLowerCase(); box(c, k.x, k.y + (press ? 2 : 0), k.w, k.h, { fill: nxt ? sk.pal[0] : sk.panel, r: Math.min(sk.r, 8), hard: press ? 0 : Math.min(sk.hard, 2), soft: 0, lw: sk.lw ? Math.max(1, sk.lw * 0.6) : 0 }); txt(c, k.k, k.x + k.w / 2, k.y + k.h / 2 + (press ? 2 : 0), 16, nxt ? onC(sk.pal[0]) : sk.pfg, 'center'); });
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

