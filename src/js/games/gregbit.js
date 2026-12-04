  /* ---------- game 2: Gregbit (orbit lanes) ---------- */
  const orbit = {
    state: 'ready', t: 0, score: 0, best: 0, th: 0, lane: 0, rr: 0, obs: [], spawn: 0, shake: 0, flash: 0, dead: 0, trail: [],
    geom() { this.cx = this.w / 2; this.cy = this.h / 2; this.rI = Math.min(this.w * 0.2, this.h * 0.17); this.rO = Math.min(this.w * 0.38, this.h * 0.31); this.bgc = { x: this.cx + (this.ox || 0), y: this.cy + (this.oy || 0), R: this.rO * 1.0 }; },
    layout() { this.geom(); },
    reset() { this.geom(); this.state = 'ready'; this.t = 0; this.score = 0; this.th = -Math.PI / 2; this.lane = 0; this.rr = 0; this.obs = []; this.spawn = 0.4; this.trail = []; },
    enter() { this.reset(); },
    omega() { return Math.min(3.6, 2.1 + this.t * 0.05); },
    tap() {
      if (this.state === 'ready') this.state = 'run';
      else if (this.state === 'run') this.lane ^= 1;
      else if (this.state === 'dead' && this.dead > 0.5) { this.reset(); this.state = 'run'; }
    },
    addObs() {
      const a = this.th + rand(1.9, 2.6), lane = Math.random() < 0.5 ? 0 : 1, len = rand(0.35, 0.6);
      for (const o of this.obs) if (o.lane !== lane && Math.abs(o.a - a) < (o.len + len) / 2 + 0.9) return;
      this.obs.push({ a, lane, len });
    },
    die() { this.state = 'dead'; this.dead = 0; this.shake = 1; this.flash = 1; this.best = Math.max(this.best, this.score); },
    tick(dt) {
      this.shake = Math.max(0, this.shake - dt * 3);
      this.flash = Math.max(0, this.flash - dt * 2.5);
      if (this.state === 'dead') { this.dead += dt; return; }
      if (this.state !== 'run') { this.th += 0.8 * dt; return; }
      this.t += dt;
      const om = this.omega();
      this.th += om * dt;
      this.rr += (this.lane - this.rr) * Math.min(1, dt * 13);
      this.spawn -= dt;
      if (this.spawn <= 0) { this.spawn = rand(0.5, 0.9) * 2.1 / om; this.addObs(); }
      const r = this.rI + (this.rO - this.rI) * this.rr;
      this.trail.push({ th: this.th, r }); if (this.trail.length > 16) this.trail.shift();
      for (let i = this.obs.length - 1; i >= 0; i--) {
        const o = this.obs[i];
        if (o.a + o.len / 2 < this.th - 0.35) { this.obs.splice(i, 1); this.score++; continue; }
        const lr = o.lane ? this.rO : this.rI;
        if (Math.abs(r - lr) < 16 && Math.abs(this.th - o.a) < o.len / 2 + 12 / r) { this.die(); break; }
      }
    },
  };

