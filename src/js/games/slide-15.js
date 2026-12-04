  /* ===== Slide 15: the classic sliding tile puzzle ===== */
  function makeFifteen(sk) {
    const KEY = 'slide15', N = 4;
    return Object.assign({
      sk, title: 'Slide 15', how: 'Tap a tile next to the gap (or in its row or column) to slide. Put 1 to 15 back in order.', fsAspect: 0.7,
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      b: [], moves: 0, t: 0, going: false, won: 0, bestT: QG.load(KEY, 0), anim: {}, btn: null,
      geom() { this.cs = Math.floor(Math.min((this.w - 36) / N, (this.h - 240) / N)); this.bx = (this.w - this.cs * N) / 2; this.by = 130 + Math.max(0, (this.h - 250 - this.cs * N) / 2); this.btn = { x: this.w / 2 - 60, y: this.by + this.cs * N + 26, w: 120, h: 40 }; },
      layout() { this.geom(); },
      reset() {
        this.b = [...Array(N * N).keys()].map(i => (i + 1) % (N * N)); let e = N * N - 1, last = -1;
        for (let k = 0; k < 260; k++) { const ex = e % N, ey = (e / N) | 0, opts = []; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const X = ex + dx, Y = ey + dy; if (X >= 0 && Y >= 0 && X < N && Y < N && Y * N + X !== last) opts.push(Y * N + X); }); const j = pick(opts); this.b[e] = this.b[j]; this.b[j] = 0; last = e; e = j; }
        if (this.b.every((v, i) => v === (i + 1) % (N * N))) return this.reset();
        this.moves = 0; this.t = 0; this.going = false; this.won = 0; this.anim = {}; this.geom(); if (this.state !== 'run') this.state = 'ready';
      },
      enter() { if (!this.b.length) this.reset(); },
      slideFrom(i) {
        const e = this.b.indexOf(0), ex = e % N, ey = (e / N) | 0, x = i % N, y = (i / N) | 0; if (i === e || (x !== ex && y !== ey)) return false;
        const dx = Math.sign(ex - x), dy = Math.sign(ey - y); let cur = e;
        while (cur !== i) { const nx = cur - dx - dy * N; this.b[cur] = this.b[nx]; this.anim[this.b[cur]] = { fx: -dx, fy: -dy, t: 0 }; this.b[nx] = 0; cur = nx; }
        this.moves++; this.going = true; sfx(260 + Math.random() * 40, 0.04, 0.05, 'triangle');
        if (this.b.every((v, k) => v === (k + 1) % (N * N))) { this.won = 0.01; this.going = false; this.score = Math.max(1, 999 - Math.round(this.t)); const tt = Math.round(this.t * 10) / 10; if (!this.bestT || tt < this.bestT) { this.bestT = tt; QG.save(KEY, tt); } JING('win'); }
        return true;
      },
      tap(p) {
        if (this.won) { if (this.won > 0.6) { this.reset(); this.state = 'run'; } return; }
        if (QG.hit(this.btn, p)) { this.reset(); this.state = 'run'; return; }
        const x = Math.floor((p[0] - this.bx) / this.cs), y = Math.floor((p[1] - this.by) / this.cs); if (x < 0 || y < 0 || x >= N || y >= N) return; this.slideFrom(y * N + x);
      },
      bind(cv) { cv.addEventListener('pointerdown', e => { if (this.kick()) return; this.tap(ptrPos(cv, e)); }); },
      key(e) { if (e.type !== 'keydown' || this.state !== 'run' || this.won) return false; const m = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.code]; if (!m) return false; const z = this.b.indexOf(0), x = z % N + m[0], y = ((z / N) | 0) + m[1]; if (x >= 0 && y >= 0 && x < N && y < N) this.slideFrom(y * N + x); return true; },
      tick(dt) { this.decay(dt); if (this.going && this.state === 'run') this.t += dt; if (this.won) this.won += dt; for (const k in this.anim) { this.anim[k].t += dt * 9; if (this.anim[k].t >= 1) delete this.anim[k]; } },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, cs = this.cs, bx = this.bx, by = this.by;
        QG.T(c, 'SLIDE 15', w / 2, 40, QG.F(28, '"Bungee",sans-serif'), '#3b2414');
        const tt = this.t.toFixed(1); QG.T(c, tt + 's  ·  ' + this.moves + ' moves', w / 2, 76, QG.F(14, '"Space Mono",monospace', 700), '#7a4e2c');
        QG.T(c, 'best ' + (this.bestT ? this.bestT + 's' : '-'), w / 2, 98, QG.F(11, '"Space Mono",monospace'), '#a3764f');
        QG.rr(c, bx - 12, by - 12, cs * N + 24, cs * N + 24, 16); c.fillStyle = '#5a3620'; c.fill(); QG.rr(c, bx - 6, by - 6, cs * N + 12, cs * N + 12, 10); c.fillStyle = '#3b2414'; c.fill();
        this.b.forEach((v, i) => {
          if (!v) return; const a = this.anim[v], e = a ? 1 - Math.pow(1 - a.t, 3) : 1, x = bx + (i % N) * cs + (a ? a.fx * cs * (1 - e) : 0), y = by + ((i / N) | 0) * cs + (a ? a.fy * cs * (1 - e) : 0);
          const ok = v === i + 1, g = c.createLinearGradient(x, y, x, y + cs); g.addColorStop(0, ok ? '#ffd9a0' : '#f2c08a'); g.addColorStop(1, ok ? '#f0b866' : '#d99a5a');
          QG.rr(c, x + 3, y + 5, cs - 6, cs - 6, 10); c.fillStyle = 'rgba(0,0,0,.35)'; c.fill();
          QG.rr(c, x + 3, y + 3, cs - 6, cs - 6, 10); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.5; c.stroke();
          c.strokeStyle = 'rgba(120,70,30,.18)'; c.lineWidth = 1; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(x + 8, y + k * cs / 4); c.quadraticCurveTo(x + cs / 2, y + k * cs / 4 + 4, x + cs - 8, y + k * cs / 4); c.stroke(); }
          QG.T(c, String(v), x + cs / 2, y + cs / 2 + 2, QG.F(cs * 0.42, '"Bungee",sans-serif'), ok ? '#7a3a10' : '#3b2414');
        });
        QG.btn(c, this.btn, 'Shuffle', { fill: '#3b2414', fg: '#ffe2b8', font: QG.F(13, '"Bungee",sans-serif'), r: 20 });
        if (this.won) { c.fillStyle = 'rgba(59,36,20,.8)'; c.fillRect(0, h * 0.4, w, 110); QG.T(c, 'Solved in ' + this.t.toFixed(1) + 's', w / 2, h * 0.4 + 44, QG.F(24, '"Bungee",sans-serif'), '#ffe2b8'); QG.T(c, this.moves + ' moves  ·  tap to shuffle again', w / 2, h * 0.4 + 80, QG.F(12, '"Space Mono",monospace'), '#f2c08a'); }
        endVeil(this);
      }
    }, MIX);
  }
  skin('slide15', { bg: ['#f6e3c6', '#e8c9a0'], pat: 'none', fg: '#3b2414', dim: '#7a4e2c', panel: '#fff3e0', pfg: '#3b2414', line: '#3b2414', lw: 2, hard: 4, sh: '#3b2414', r: 10, pal: ['#d99a5a', '#3b2414', '#7a3a10', '#f2c08a'], good: '#4a7a2c', bad: '#b33a2a', font: '"Bungee",sans-serif', fw: 400, fs: 0.9, mono: '"Space Mono",monospace', mw: 400, ms: 0.95, veil: 'rgba(246,227,198,.7)', vfg: '#3b2414', slide: '#e8c9a0', sbgc: '#e8c9a0', sfg: '#3b2414', sdim: '#7a4e2c', stag: '#b33a2a', tsize: 24, tfw: 400, tls: '.02em', frame: '' });
  NEW_SLIDES.push(mk(makeFifteen(SKINS.slide15), 'Slide 15', SKINS.slide15, 'The wooden sliding puzzle from your grandma\'s drawer. Fifteen tiles, one gap. Get them back in order and beat your best time.', '#slidingpuzzle #classic #brainteaser', 8.4e9, 1.6e9, 0.9e9, 'fifteen'));

