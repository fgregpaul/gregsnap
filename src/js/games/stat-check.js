  /* --- higher or lower: Stat Check --- */
  const HL = [
    ['Spoons in a shared kitchen', 7], ['Grains of rice in a big bowl', 3200], ['Cats on the internet', 6.5e9], ['Unread emails on a busy phone', 1840], ['Steps a golden retriever walks in a day', 21000],
    ['Pigeons in a mid-size city', 2.1e5], ['Stairs in the Eiffel Tower', 1665], ['Songs on a lazy playlist', 380], ['Sneezes before lunch', 4], ['Bubbles in a bubble bath', 56000],
    ['Chairs in a big school', 900], ['Pencils lost each year', 3.4e6], ['Floors in a tall skyscraper', 108], ['Selfies taken every minute', 2.4e5], ['Jellybeans in a huge jar', 1500],
    ['Seconds in a day', 86400], ['Cups of tea poured daily in the UK', 1.6e8], ['Raindrops in a light shower', 2.7e9], ['Pages in a long novel', 940], ['Dogs at the park on a Saturday', 63]
  ];
  function makeHL(sk) {
    const draw1 = ex => { let it; do { it = pick(HL); } while (ex && (it === ex || it[1] === ex[1])); return it; };
    const eo = p => 1 - Math.pow(1 - Math.min(1, p), 3);
    return Object.assign({
      sk, title: 'Stat Check', how: 'Higher or lower? Tap to start.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], phase: 'ask', rev: 0, ok: false, a: HL[0], b: HL[1],
      geom() { this.top = 48; this.gap = 16; this.ph = (this.h - this.top - this.gap - 14) / 2; },
      layout() { this.geom(); },
      btn(i) { const bw = (this.w - 14 * 3) / 2; return { x: 14 + i * (bw + 14), y: this.top + this.ph + this.gap + this.ph - 60, w: bw, h: 46 }; },
      reset() { this.geom(); this.score = 0; this.a = draw1(); this.b = draw1(this.a); this.phase = 'ask'; this.rev = 0; this.floats = []; this.state = 'ready'; },
      enter() { this.reset(); },
      guess(up) {
        if (this.state !== 'run' || this.phase !== 'ask') return;
        this.phase = 'rev'; this.rev = 0; this.ok = (this.b[1] > this.a[1]) === up;
        sfx(this.ok ? 660 : 150, this.ok ? 0.15 : 0.3, 0.06, this.ok ? 'triangle' : 'sawtooth');
      },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          if (this.kick()) return;
          const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
          for (let i = 0; i < 2; i++) { const b = this.btn(i); if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) this.guess(i === 0); }
        });
      },
      key(e) {
        if (this.state !== 'run') return false;
        if (e.code === 'ArrowUp') { this.guess(true); return true; }
        if (e.code === 'ArrowDown') { this.guess(false); return true; }
        return false;
      },
      tick(dt) {
        this.decay(dt);
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run' || this.phase !== 'rev') return;
        this.rev += dt;
        if (this.rev > 1.35) {
          if (this.ok) { this.score++; this.a = this.b; this.b = draw1(this.a); this.phase = 'ask'; this.rev = 0; }
          else { this.shake = 0.8; this.flash = 0.5; buzz(60); this.finish(); }
        }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK, ph = this.ph, y2 = this.top + ph + this.gap, v = x => x >= 1000 ? fmt(x) : String(Math.round(x));
        drawBg(c, w, h);
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 6, 0);
        txt(c, 'STREAK ' + this.score, 14, 24, 12, sk.fg, 'left', MONO); txt(c, 'BEST ' + this.best, w - 14, 24, 11, sk.dim, 'right', MONO);
        const card = (it, y, val, tint) => {
          box(c, 14, y, w - 28, ph, { fill: tint || sk.panel });
          const lines = wrap(c, it[0], w - 64, 18);
          lines.forEach((l, i) => txt(c, l, w / 2, y + 30 + i * 22, 18, sk.pfg, 'center'));
          txt(c, val, w / 2, y + ph * 0.58, 44, sk.pfg, 'center');
        };
        card(this.a, this.top, v(this.a[1]));
        const rv = this.phase === 'rev' || this.state === 'dead';
        const shown = rv ? v(this.b[1] * eo(this.state === 'dead' ? 1 : this.rev / 0.7)) : '?';
        card(this.b, y2, shown, rv && this.phase === 'rev' ? (this.ok ? sk.good : sk.bad) : null);
        dot(c, w / 2, this.top + ph + this.gap / 2, 17, sk.pal[0]); txt(c, 'VS', w / 2, this.top + ph + this.gap / 2, 11, onC(sk.pal[0]), 'center');
        if (this.phase === 'ask' && this.state !== 'dead') {
          [0, 1].forEach(i => {
            const b = this.btn(i), f = sk.pal[i === 0 ? 1 : 0];
            box(c, b.x, b.y, b.w, b.h, { fill: f, r: Math.min(sk.r, 14) });
            c.fillStyle = onC(f); c.beginPath(); const cx = b.x + 24, cy = b.y + b.h / 2, d = i === 0 ? -1 : 1;
            c.moveTo(cx - 8, cy - d * 5); c.lineTo(cx + 8, cy - d * 5); c.lineTo(cx, cy + d * 6); c.closePath(); c.fill();
            txt(c, i === 0 ? 'HIGHER' : 'LOWER', b.x + b.w / 2 + 10, b.y + b.h / 2, 15, onC(f), 'center');
          });
        }
        c.restore();
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

