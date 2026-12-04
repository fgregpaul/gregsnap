  /* --- hole.io: Hole --- */
  function makeHole(sk, goods) {
    const HALF = 700, TIME = 75;
    const KINDS = [['person', 5, 9, 90], ['crate', 11, 17, 40], ['car', 14, 20, 26], ['tree', 16, 26, 28], ['house', 28, 40, 20], ['block', 46, 66, 11], ['tower', 82, 108, 4]];
    return Object.assign({
      sk, hold: true, title: 'Hole', how: 'Steer the hole. Swallow everything smaller than it.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], hx: 0, hy: 0, R: 26, objs: [], ptr: null, down: false, time: TIME, eaten: 0,
      layout() { },
      reset() {
        this.hx = 0; this.hy = 0; this.R = 26; this.time = TIME; this.score = 0; this.eaten = 0; this.floats = []; this.objs = [];
        KINDS.forEach((k, ki) => { for (let i = 0; i < k[3]; i++) {
          let x, y, tries = 0; do { x = rand(-HALF + 40, HALF - 40); y = rand(-HALF + 40, HALF - 40); tries++; } while (Math.hypot(x, y) < 70 && tries < 20);
          this.objs.push({ k: k[0], r: rand(k[1], k[2]), x, y, f: 0, col: Math.floor(rand(0, 4)), rot: rand(0, 3), label: k[0] === 'person' ? '' : pick(goods) });
        } });
        this.state = 'ready';
      },
      enter() { this.reset(); },
      bind(cv) { pointerAim(this, cv); },
      tick(dt) {
        this.decay(dt);
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') return;
        this.time -= dt; if (this.time <= 0) { this.msg = 'Time!'; this.best = Math.max(this.best, this.score); this.state = 'dead'; this.dead = 0; return; }
        if (this.ptr) { const dx = this.ptr.x - this.w / 2, dy = this.ptr.y - this.h / 2, d = Math.hypot(dx, dy); if (d > 6) { const s = (200 + this.R * 0.9) * Math.min(1, d / 50); this.hx = clamp(this.hx + dx / d * s * dt, -HALF, HALF); this.hy = clamp(this.hy + dy / d * s * dt, -HALF, HALF); } }
        for (let i = this.objs.length - 1; i >= 0; i--) {
          const o = this.objs[i];
          if (o.f > 0) { o.f += dt / 0.4; o.x += (this.hx - o.x) * Math.min(1, dt * 8); o.y += (this.hy - o.y) * Math.min(1, dt * 8);
            if (o.f >= 1) { this.objs.splice(i, 1); this.R = Math.sqrt(this.R * this.R + o.r * o.r * 0.17); const pts = Math.max(1, Math.round(o.r / 4)); this.score += pts; this.eaten++; if (pts > 3) this.floats.push({ t: '+' + pts, x: this.w / 2, y: this.h * 0.38, age: 0, c: 'good' }); sfx(300 + Math.min(500, o.r * 6), 0.07, 0.05, 'triangle'); }
            continue; }
          if (o.r <= this.R * 0.92 && Math.hypot(o.x - this.hx, o.y - this.hy) < this.R - o.r * 0.25) o.f = 0.001;
        }
        this.best = Math.max(this.best, this.score);
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK, R = this.R, z = clamp(1.5 - R / 115, 0.32, 1.3);
        drawBg(c, w, h);
        worldFrame(c, this, this.hx, this.hy, z, () => {
          c.fillStyle = sk.dark ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.08)'; c.fillRect(-HALF, -HALF, HALF * 2, HALF * 2);
          c.fillStyle = sk.dark ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.12)'; for (let x = -HALF; x < HALF; x += 260) c.fillRect(x - 18, -HALF, 36, HALF * 2); for (let y = -HALF; y < HALF; y += 260) c.fillRect(-HALF, y - 18, HALF * 2, 36);
          c.strokeStyle = sk.bad; c.lineWidth = 6; c.strokeRect(-HALF, -HALF, HALF * 2, HALF * 2);
          // hole under objects
          const grd = c.createRadialGradient(this.hx, this.hy, R * 0.2, this.hx, this.hy, R); grd.addColorStop(0, '#000000'); grd.addColorStop(1, '#161616');
          c.beginPath(); c.arc(this.hx, this.hy, R, 0, TAU); c.fillStyle = grd; c.fill(); c.lineWidth = 3 / z * 1.4; c.strokeStyle = sk.fg; c.stroke();
          const vis = this.objs.filter(o => Math.abs(o.x - this.hx) < this.W / z / 2 + o.r && Math.abs(o.y - this.hy) < this.H / z / 2 + o.r).sort((a, b) => a.r - b.r);
          vis.forEach(o => {
            const k = o.f > 0 ? 1 - o.f : 1, r = o.r * Math.max(0.05, k), big = o.r > R * 0.92, fill = sk.pal[o.col % 4];
            c.globalAlpha = big ? 1 : 0.97;
            c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(o.x + r * 0.2, o.y + r * 0.35, r * 1.02, r * 0.8, 0, 0, TAU); c.fill();
            if (o.k === 'person') dot(c, o.x, o.y, r, sk.fg, { lw: 0 });
            else if (o.k === 'tree') { dot(c, o.x, o.y, r, sk.good, { lw: sk.lw ? 1.5 : 0 }); dot(c, o.x - r * 0.2, o.y - r * 0.2, r * 0.4, 'rgba(255,255,255,.25)', { lw: 0 }); }
            else if (o.k === 'car') { box(c, o.x - r, o.y - r * 0.6, r * 2, r * 1.2, { fill, r: Math.min(sk.r, 5), hard: 0, soft: 0, lw: sk.lw ? 1.5 : 0 }); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(o.x - r * 0.35, o.y - r * 0.45, r * 0.8, r * 0.9); }
            else { box(c, o.x - r, o.y - r, r * 2, r * 2, { fill, r: Math.min(sk.r, o.r > 40 ? 8 : 5), hard: 0, soft: 0, lw: sk.lw ? Math.min(2, sk.lw) : 0 }); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(o.x - r * 0.6, o.y - r * 0.6, r * 1.2, r * 1.2); if (r > 24 && o.label) txt(c, o.label, o.x, o.y, Math.min(14, r * 0.4) / 1, onC(fill), 'center', MONO); }
            c.globalAlpha = 1;
          });
          c.beginPath(); c.arc(this.hx, this.hy, R, 0, TAU); c.lineWidth = 3 / z * 1.4; c.strokeStyle = sk.fg; c.globalAlpha = 0.9; c.stroke(); c.globalAlpha = 1;
        });
        drawFloats(c, this);
        hud(c, this, 'SCORE', 0, 0); const tl = Math.max(0, Math.ceil(this.time)); txt(c, tl + 's', w - 14, 26, 26, tl <= 10 ? sk.bad : sk.fg, 'right');
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

