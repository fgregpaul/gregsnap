  /* ---------- game 8: Greg Dash (one-tap runner) ---------- */
  const dash = {
    state: 'ready', y: 0, vy: 0, obs: [], speed: 260, dist: 0, best: 0, t: 0, shake: 0, dead: 0, runT: 0, offs: 0,
    geom() { this.groundY = this.h - 90; this.px = 64; },
    layout() { this.geom(); },
    reset() { this.geom(); this.state = 'ready'; this.y = 0; this.vy = 0; this.obs = []; this.speed = 260; this.dist = 0; this.t = 0; this.offs = 0; },
    enter() { this.reset(); },
    tap() {
      if (this.state === 'ready') { this.state = 'run'; this.vy = 680; return; }
      if (this.state === 'dead') { if (this.dead > 0.6) { this.reset(); this.state = 'run'; } return; }
      if (this.y <= 0.5) this.vy = 680;
    },
    spawnObs() {
      const kind = pick(['tag', 'bag', 'sign']);
      const d = kind === 'tag' ? { w: 36, h: 28 } : kind === 'bag' ? { w: 38, h: 46 } : { w: 36, h: 60 };
      this.obs.push({ kind, x: this.w + 30, w: d.w, h: d.h, gap: this.speed * 0.85 + rand(40, 170) });
    },
    tick(dt) {
      this.shake = Math.max(0, this.shake - dt * 3);
      if (this.state === 'dead') { this.dead += dt; return; }
      if (this.state !== 'run') return;
      this.t += dt; this.runT += dt * 14;
      this.speed = Math.min(560, 260 + this.t * 9);
      this.offs += this.speed * dt; this.dist += this.speed * dt / 30;
      this.vy -= 1900 * dt; this.y += this.vy * dt;
      if (this.y <= 0) { this.y = 0; this.vy = 0; }
      this.obs.forEach(o => o.x -= this.speed * dt);
      this.obs = this.obs.filter(o => o.x + o.w > -20);
      const last = this.obs[this.obs.length - 1];
      if (!last || (this.w + 30) - (last.x + last.w) >= last.gap) this.spawnObs();
      for (const o of this.obs) {
        if (this.px + 10 > o.x + 3 && this.px - 10 < o.x + o.w - 3 && this.y < o.h - 4) {
          this.state = 'dead'; this.dead = 0; this.shake = 0.8; this.best = Math.max(this.best, Math.floor(this.dist)); break;
        }
      }
    },
  };


