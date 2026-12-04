  /* ===== Lantern Out: tap a lantern to flip it and its neighbours; get them all dark ===== */
  function makeLights(sk) {
    const KEY = 'lanterns';
    return Object.assign({
      sk, title: 'Lantern Out', how: 'Tapping a lantern flips it and the four around it. Put every lantern out.', fsAspect: 0.7,
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      lvl: QG.load(KEY, 1), n: 4, g: [], moves: 0, par: 0, won: 0, t: 0, glow: [], btn: null, fire: [],
      geom() { const n = this.n; this.cs = Math.floor(Math.min((this.w - 30) / n, (this.h - 230) / n)); this.bx = (this.w - this.cs * n) / 2; this.by = 120 + Math.max(0, (this.h - 230 - this.cs * n) / 2); this.btn = { x: this.w / 2 - 60, y: this.h - 62, w: 120, h: 40 }; },
      layout() { this.geom(); },
      reset() {
        const L = this.lvl; this.n = L <= 3 ? 4 : 5; const n = this.n; this.g = new Array(n * n).fill(0); this.moves = 0; this.won = 0; this.fire = [];
        const k = Math.min(2 + L, n * n - 6), set = shuf([...Array(n * n).keys()]).slice(0, k); set.forEach(i => this.flip(i, true)); this.par = k; if (this.g.every(v => !v)) this.flip(0, true);
        this.glow = this.g.map(v => v); this.geom(); if (this.state !== 'run') this.state = 'ready';
      },
      enter() { if (!this.g.length) this.reset(); },
      flip(i, quiet) { const n = this.n, x = i % n, y = (i / n) | 0; [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < n && Y < n) this.g[Y * n + X] ^= 1; }); },
      tap(p) {
        if (this.won) { if (this.won > 0.6) { this.lvl++; QG.save(KEY, this.lvl); this.reset(); this.state = 'run'; } return; }
        if (QG.hit(this.btn, p)) { const lv = this.lvl; this.reset(); this.state = 'run'; return; }
        const x = Math.floor((p[0] - this.bx) / this.cs), y = Math.floor((p[1] - this.by) / this.cs); if (x < 0 || y < 0 || x >= this.n || y >= this.n) return;
        this.flip(y * this.n + x); this.moves++; sfx(this.g[y * this.n + x] ? 640 : 380, 0.05, 0.035, 'sine');
        if (this.g.every(v => !v)) { this.won = 0.01; this.score = this.lvl; JING('win'); for (let i = 0; i < 40; i++) this.fire.push({ x: rand(0, this.w), y: this.h + rand(0, 100), vy: -rand(60, 140), t: 0, life: rand(2, 4), r: rand(1.5, 3) }); }
      },
      bind(cv) { cv.addEventListener('pointerdown', e => { if (this.kick()) return; this.tap(ptrPos(cv, e)); }); },
      tick(dt) { this.decay(dt); this.t += dt; if (this.won) this.won += dt; this.glow = this.glow.map((v, i) => v + (this.g[i] - v) * Math.min(1, dt * 10)); this.fire.forEach(f => { f.t += dt; f.y += f.vy * dt; f.x += Math.sin(f.t * 3 + f.r) * 10 * dt; }); this.fire = this.fire.filter(f => f.t < f.life); },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, n = this.n, cs = this.cs;
        c.fillStyle = '#f6e7c8'; c.beginPath(); c.arc(w - 26, 24, 13, 0, TAU); c.fill(); c.fillStyle = '#1a1838'; c.beginPath(); c.arc(w - 20, 20, 11, 0, TAU); c.fill();
        c.strokeStyle = '#3a2a1e'; c.lineWidth = 2; for (let y = 0; y < n; y++) { c.beginPath(); c.moveTo(0, this.by + y * cs + 6); c.quadraticCurveTo(w / 2, this.by + y * cs + 22, w, this.by + y * cs + 6); c.stroke(); }
        for (let i = 0; i < n * n; i++) {
          const x = this.bx + (i % n) * cs + cs / 2, y = this.by + ((i / n) | 0) * cs + cs / 2 + 4, gv = this.glow[i] || 0, r = cs * 0.32, sw = Math.sin(this.t * 1.5 + i) * 0.04;
          c.save(); c.translate(x, y - r * 1.1); c.rotate(sw); c.translate(0, r * 1.1);
          if (gv > 0.05) { const gr = c.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 2.4); gr.addColorStop(0, 'rgba(255,170,70,' + 0.5 * gv + ')'); gr.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = gr; c.fillRect(-r * 2.5, -r * 2.5, r * 5, r * 5); }
          c.strokeStyle = '#3a2a1e'; c.beginPath(); c.moveTo(0, -r * 1.25); c.lineTo(0, -cs * 0.55); c.stroke();
          c.fillStyle = '#2b1d14'; c.fillRect(-r * 0.45, -r * 1.22, r * 0.9, r * 0.22); c.fillRect(-r * 0.45, r * 1.0, r * 0.9, r * 0.22);
          const lit = gv, col = 'rgb(' + Math.round(70 + 185 * lit) + ',' + Math.round(62 + 60 * lit) + ',' + Math.round(88 - 40 * lit) + ')';
          c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, r, r * 1.08, 0, 0, TAU); c.fill();
          c.strokeStyle = 'rgba(0,0,0,' + (0.25 + 0.1 * (1 - lit)) + ')'; c.lineWidth = 1.2; for (let k = -2; k <= 2; k++) { c.beginPath(); c.ellipse(0, 0, r * Math.abs(k) / 2.5 + 0.01, r * 1.08, 0, 0, TAU); c.stroke(); }
          if (lit > 0.3) { c.fillStyle = 'rgba(255,240,190,' + 0.6 * lit + ')'; c.beginPath(); c.ellipse(-r * 0.25, -r * 0.2, r * 0.25, r * 0.5, 0, 0, TAU); c.fill(); }
          c.fillStyle = '#ffd36b'; c.globalAlpha = 0.9; c.fillRect(-1, r * 1.2, 2, r * 0.4); c.globalAlpha = 1;
          c.restore();
        }
        this.fire.forEach(f => { c.globalAlpha = Math.max(0, Math.sin(f.t / f.life * Math.PI)); c.fillStyle = '#d6ff7a'; c.beginPath(); c.arc(f.x, f.y, f.r, 0, TAU); c.fill(); }); c.globalAlpha = 1;
        QG.T(c, 'NIGHT ' + this.lvl, w / 2, 36, QG.F(24, '"Cinzel",serif', 700), '#f6e7c8');
        const lit = this.g.reduce((a, b) => a + b, 0); QG.T(c, lit + ' still lit  ·  ' + this.moves + ' taps  ·  par ' + this.par, w / 2, 66, QG.F(12, '"DM Mono",monospace'), 'rgba(246,231,200,.7)');
        QG.btn(c, this.btn, 'Relight', { fill: 'rgba(246,231,200,.12)', fg: '#f6e7c8', font: QG.F(13, '"Cinzel",serif', 700), r: 20, line: 'rgba(246,231,200,.4)', lw: 1 });
        if (this.won) { c.fillStyle = 'rgba(10,10,30,.6)'; c.fillRect(0, h * 0.38, w, 120); QG.T(c, 'All dark.', w / 2, h * 0.38 + 46, QG.F(34, '"Cinzel",serif', 700), '#f6e7c8'); QG.T(c, (this.moves <= this.par ? '★★★' : this.moves <= this.par * 1.6 ? '★★☆' : '★☆☆') + '   tap for the next night', w / 2, h * 0.38 + 86, QG.F(13, '"DM Mono",monospace'), '#ffd36b'); }
        endVeil(this);
      }
    }, MIX);
  }
  skin('lanterns', { bg: ['#1a1838', '#2e2246'], pat: 'speck', patc: 'rgba(255,240,200,.18)', fg: '#f6e7c8', dim: '#b9a98a', panel: '#221d3d', pfg: '#f6e7c8', dark: true, line: '#ffd36b', lw: 0, r: 6, pal: ['#ff8a3d', '#ffd36b', '#7a5cff', '#3a2a1e'], good: '#ffd36b', bad: '#ff6b5b', font: '"Cinzel",serif', fw: 700, fs: 0.95, mono: '"DM Mono",monospace', mw: 500, ms: 0.95, veil: 'rgba(16,14,36,.75)', vfg: '#f6e7c8', slide: '#1a1838', sbgc: '#1a1838', sfg: '#f6e7c8', sdim: '#b9a98a', stag: '#ffd36b', tsize: 24, tfw: 700, tls: '.04em', frame: '' });
  NEW_SLIDES.push(mk(makeLights(SKINS.lights || SKINS.lanterns), 'Lantern Out', SKINS.lanterns, 'A string of paper lanterns over the night market. Tap one and it flips with its neighbours. Get every lantern dark before the fireflies come out.', '#puzzle #lightsout #cozy', 9.7e9, 1.3e9, 1.1e9, 'lights'));

