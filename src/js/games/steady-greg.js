  /* ---------- game 1: Steady Greg (buzz wire) ---------- */
  const wire = {
    level: 1, zaps: 0, wins: 0, state: 'idle', pts: [], ring: null, off: null, t0: 0, elapsed: 0,
    shake: 0, flash: 0, msg: '', msgT: 0, pid: null, wait: 0, start: null, end: null,
    tol() { return Math.max(7.5, 14 - (this.level - 1) * 0.9); },
    build() {
      const w = this.w, h = this.h, pad = 84, cx = w / 2;
      const A = Math.min(w * 0.36, 38 + this.level * 12);
      const f1 = 0.016 + this.level * 0.0014, f2 = f1 * 2.3, p1 = rand(0, TAU), p2 = rand(0, TAU);
      const sm = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
      this.pts = [];
      for (let y = h - pad; y >= pad; y -= 3) {
        const t = (h - pad - y) / (h - 2 * pad);
        const env = sm(t / 0.1) * sm((1 - t) / 0.1);
        this.pts.push({ x: cx + A * env * (0.65 * Math.sin(y * f1 + p1) + 0.35 * Math.sin(y * f2 + p2)), y });
      }
      this.start = this.pts[0]; this.end = this.pts[this.pts.length - 1];
    },
    layout() { this.build(); this.state = 'idle'; this.ring = null; },
    reset() { this.build(); this.state = 'idle'; this.ring = null; },
    enter() { this.state = 'idle'; this.ring = null; this.pid = null; },
    raw(e) { const r = this.canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; },
    near(p) { let m = 1e9; for (const q of this.pts) { const d = Math.hypot(p.x - q.x, p.y - q.y); if (d < m) m = d; } return m; },
    say(m) { this.msg = m; this.msgT = m ? 2.2 : 0; },
    down(e) {
      if (this.state === 'won' || this.state === 'zapped' || !this.start) return;
      const p = this.raw(e);
      if (Math.hypot(p.x - this.start.x, p.y - this.start.y) < 72) {
        this.off = { x: this.start.x - p.x, y: this.start.y - p.y };
        this.state = 'holding'; this.ring = { x: this.start.x, y: this.start.y };
        this.t0 = performance.now(); this.pid = e.pointerId;
        try { this.canvas.setPointerCapture(e.pointerId); } catch (_) {}
        this.say('');
      } else this.say('Hold START to begin.');
    },
    move(e) {
      if (this.state !== 'holding' || e.pointerId !== this.pid) return;
      const p = this.raw(e);
      this.ring = { x: p.x + this.off.x, y: p.y + this.off.y };
      if (this.near(this.ring) > this.tol()) { this.zap(); return; }
      if (Math.hypot(this.ring.x - this.end.x, this.ring.y - this.end.y) < 24) this.win();
    },
    up(e) {
      if (this.state === 'holding' && e.pointerId === this.pid) {
        this.state = 'idle'; this.ring = null; this.say('Let go too early. Back to START.');
      }
    },
    zap() {
      this.state = 'zapped'; this.zaps++; this.shake = 1; this.flash = 1; this.wait = 1;
      this.say(pick(['BZZT.', 'Greg felt that.', 'Valuation down $2B.', 'The wire won.', 'Intern, you are up.']));
      try { this.canvas.releasePointerCapture(this.pid); } catch (_) {}
    },
    win() {
      this.state = 'won'; this.wins++; this.wait = 1.6;
      this.elapsed = (performance.now() - this.t0) / 1000;
      this.say('Cleared in ' + this.elapsed.toFixed(1) + 's. Wire gets harder.');
    },
    tick(dt) {
      if (this.state === 'holding') this.elapsed = (performance.now() - this.t0) / 1000;
      this.shake = Math.max(0, this.shake - dt * 3);
      this.flash = Math.max(0, this.flash - dt * 2.2);
      this.msgT = Math.max(0, this.msgT - dt);
      if (this.wait > 0) {
        this.wait -= dt;
        if (this.wait <= 0) {
          if (this.state === 'won') { this.level++; this.build(); }
          this.state = 'idle'; this.ring = null;
        }
      }
    },
  };

