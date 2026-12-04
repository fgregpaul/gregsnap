  /* ---------- game 5: Server Fire ---------- */
  const servers = {
    state: 'ready', t: 0, score: 0, best: 0, lives: 3, racks: [], spawn: 0, shake: 0, flash: 0, dead: 0, cols: 3, rows: 5,
    geom() {
      const m = 14, top = 54, gap = 8;
      this.m = m; this.top = top; this.gap = gap;
      this.cw = (this.w - 2 * m - gap * (this.cols - 1)) / this.cols;
      this.ch = (this.h - top - m - gap * (this.rows - 1)) / this.rows;
    },
    layout() { this.geom(); },
    reset() {
      this.geom(); this.racks = [];
      for (let i = 0; i < this.cols * this.rows; i++) this.racks.push({ heat: 0, rate: 0, crash: 0 });
      this.state = 'ready'; this.t = 0; this.score = 0; this.lives = 3; this.spawn = 0.6; this.flash = 0; this.shake = 0;
    },
    enter() { this.reset(); },
    rect(i) { return { x: this.m + (i % this.cols) * (this.cw + this.gap), y: this.top + Math.floor(i / this.cols) * (this.ch + this.gap) }; },
    hit(x, y) {
      if (this.state === 'ready') { this.state = 'run'; return; }
      if (this.state === 'dead') { if (this.dead > 0.6) { this.reset(); this.state = 'run'; } return; }
      for (let i = 0; i < this.racks.length; i++) {
        const r = this.rect(i);
        if (x >= r.x && x <= r.x + this.cw && y >= r.y && y <= r.y + this.ch) {
          const k = this.racks[i];
          if (k.crash <= 0 && k.rate > 0) { k.heat = 0; k.rate = 0; this.score++; }
          return;
        }
      }
    },
    tick(dt) {
      this.shake = Math.max(0, this.shake - dt * 3); this.flash = Math.max(0, this.flash - dt * 2.5);
      if (this.state === 'dead') { this.dead += dt; return; }
      if (this.state !== 'run') return;
      this.t += dt; this.spawn -= dt;
      if (this.spawn <= 0) {
        this.spawn = Math.max(0.45, 1.2 - this.t * 0.016);
        const cool = this.racks.filter(k => k.rate === 0 && k.crash <= 0);
        if (cool.length) pick(cool).rate = rand(0.26, 0.38) * (1 + Math.min(0.8, this.t * 0.01));
      }
      this.racks.forEach(k => {
        if (k.crash > 0) { k.crash -= dt; if (k.crash <= 0) { k.heat = 0; k.rate = 0; } }
        else if (k.rate > 0) {
          k.heat += k.rate * dt;
          if (k.heat >= 1) {
            k.heat = 1; k.rate = 0; k.crash = 3; this.lives--; this.shake = 1; this.flash = 1;
            if (this.lives <= 0) { this.state = 'dead'; this.dead = 0; this.best = Math.max(this.best, this.score); }
          }
        }
      });
    },
  };

