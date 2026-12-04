  /* --- Greg Clicker --- */
  function makeClicker(sk) {
    const UP = [['Intern', 15, 0.5], ['Group chat', 100, 3], ['Server rack', 600, 14], ['Merch factory', 3500, 60], ['Satellite', 20000, 280], ['Galaxy mine', 120000, 1300]];
    return Object.assign({
      sk, hold: true, title: 'Greg Clicker', how: 'Tap Greg to earn galaxies. Spend them on upgrades.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], gal: 0, total: 0, pc: 1, ps: 0, own: [], pop: 0, tapUp: 0, rows: [],
      geom() { this.gr = Math.min(this.w * 0.26, this.h * 0.14); this.gcx = this.w / 2; this.gcy = 96 + this.gr; const top = this.gcy + this.gr + 40, n = UP.length + 1, hh = Math.min(54, (this.h - top - 6) / n); this.rows = []; for (let i = 0; i < n; i++) this.rows.push({ x: 12, y: top + i * (hh + 4), w: this.w - 24, h: hh }); },
      layout() { this.geom(); },
      reset() { this.geom(); this.gal = 0; this.total = 0; this.pc = 1; this.ps = 0; this.own = UP.map(() => 0); this.tapUp = 0; this.score = 0; this.floats = []; this.state = 'ready'; },
      enter() { this.reset(); },
      cost(i) { return i === UP.length ? Math.floor(40 * Math.pow(2.4, this.tapUp)) : Math.floor(UP[i][1] * Math.pow(1.15, this.own[i])); },
      buy(i) {
        const c = this.cost(i); if (this.gal < c) { sfx(150, 0.08, 0.04, 'square'); return; } this.gal -= c;
        if (i === UP.length) { this.tapUp++; this.pc = 1 + this.tapUp * 2 + Math.floor(this.tapUp * this.tapUp * 0.5); } else { this.own[i]++; this.ps = UP.reduce((a, u, k) => a + u[2] * this.own[k], 0); }
        sfx(620, 0.1, 0.05); buzz(10);
      },
      f1(n) { return n < 10 && n % 1 ? n.toFixed(1) : fmt(n); },
      tap(x, y) { this.gal += this.pc; this.total += this.pc; this.pop = 0.16; this.floats.push({ t: '+' + fmt(this.pc), x: x != null ? x : this.gcx + rand(-30, 30), y: y != null ? y : this.gcy - this.gr, age: 0, c: 'good' }); sfx(380 + Math.random() * 120, 0.04, 0.03); buzz(6); },
      key(e) { if (this.state === 'run' && e.type === 'keydown' && e.code === 'Space') { this.tap(); return true; } return false; },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          if (this.kick()) return; const p = ptrPos(cv, e);
          if (Math.hypot(p[0] - this.gcx, p[1] - this.gcy) < this.gr * 1.15) { this.tap(p[0], p[1] - 10); return; }
          this.rows.forEach((r, i) => { if (p[0] >= r.x && p[0] <= r.x + r.w && p[1] >= r.y && p[1] <= r.y + r.h) this.buy(i); });
        });
      },
      tick(dt) { this.decay(dt); this.pop = Math.max(0, this.pop - dt); if (this.state !== 'run') return; this.gal += this.ps * dt; this.total += this.ps * dt; this.score = Math.floor(this.total); this.best = Math.max(this.best, this.score); },
      draw() {
        const c = this.ctx, w = this.w, sk = SK, gr = this.gr, k = 1 + this.pop * 1.8;
        drawBg(c, w, this.h);
        txt(c, fmt(this.gal), w / 2, 34, 36, sk.fg, 'center'); txt(c, 'galaxies  |  ' + this.f1(Math.round(this.ps * 10) / 10) + '/sec', w / 2, 62, 12, sk.dim, 'center', MONO);
        c.save(); c.translate(this.gcx, this.gcy); c.scale(k, k);
        c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(4, gr * 0.98, gr * 0.9, gr * 0.16, 0, 0, TAU); c.fill();
        dot(c, 0, 0, gr, sk.pal[0], { lw: sk.lw ? sk.lw : 0 }); dot(c, 0, gr * 0.06, gr * 0.7, '#f2c9a0', { lw: sk.lw ? sk.lw * 0.8 : 0 });
        c.fillStyle = '#1c1c1c'; c.beginPath(); c.ellipse(-gr * 0.26, -gr * 0.02, gr * 0.07, gr * 0.1, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(gr * 0.26, -gr * 0.02, gr * 0.07, gr * 0.1, 0, 0, TAU); c.fill();
        c.strokeStyle = '#1c1c1c'; c.lineWidth = gr * 0.045; c.lineCap = 'round'; c.beginPath(); c.arc(0, gr * 0.12, gr * 0.28, 0.25, Math.PI - 0.25); c.stroke();
        c.fillStyle = sk.pal[0]; c.beginPath(); c.arc(0, -gr * 0.22, gr * 0.74, Math.PI * 1.1, Math.PI * 1.9); c.lineTo(gr * 0.5, -gr * 0.2); c.closePath(); c.fill();
        c.restore();
        this.rows.forEach((r, i) => {
          const cost = this.cost(i), ok = this.gal >= cost, tapRow = i === UP.length, nm = tapRow ? 'Better thumbs (+' + fmt((tapRow ? 1 + (this.tapUp + 1) * 2 + Math.floor((this.tapUp + 1) * (this.tapUp + 1) * 0.5) : 0) - this.pc) + '/tap)' : UP[i][0] + ' (+' + this.f1(UP[i][2]) + '/s)';
          box(c, r.x, r.y, r.w, r.h, { fill: ok ? sk.panel : sk.panel, r: Math.min(sk.r, 12), hard: ok ? Math.min(sk.hard, 3) : 0, soft: ok ? Math.min(sk.soft, 8) : 0, lw: ok ? sk.lw : Math.max(0, sk.lw * 0.5), line: ok ? sk.line : sk.dim });
          c.globalAlpha = ok ? 1 : 0.5; txt(c, nm, r.x + 14, r.y + r.h * 0.38, 14, sk.pfg, 'left'); txt(c, tapRow ? 'level ' + this.tapUp : 'owned ' + this.own[i], r.x + 14, r.y + r.h * 0.72, 11, sk.dim, 'left', MONO);
          box(c, r.x + r.w - 96, r.y + 8, 86, r.h - 16, { fill: ok ? sk.good : sk.dim, r: Math.min(sk.r, 10), hard: 0, soft: 0, lw: 0 }); txt(c, fmt(cost), r.x + r.w - 53, r.y + r.h / 2, 14, onC(ok ? sk.good : sk.dim), 'center'); c.globalAlpha = 1;
        });
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

