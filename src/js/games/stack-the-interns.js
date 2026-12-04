  /* ---------- game 6: Stack the Interns ---------- */
  const stack = {
    state: 'ready', blocks: [], cur: null, dir: 1, speed: 0, score: 0, best: 0, cuts: [], perfect: 0, shake: 0, dead: 0, cam: 0, BH: 26,
    geom() { this.baseW = Math.min(this.w * 0.55, 190); this.baseY = this.h - 30; },
    layout() { this.geom(); },
    reset() {
      this.geom(); this.state = 'ready'; this.score = 0; this.perfect = 0; this.cuts = []; this.cam = 0;
      this.blocks = [{ x: (this.w - this.baseW) / 2, w: this.baseW }]; this.spawnCur();
    },
    spawnCur() {
      const top = this.blocks[this.blocks.length - 1];
      this.cur = { x: -top.w * 0.4, w: top.w }; this.dir = 1; this.speed = Math.min(520, 190 + this.score * 9);
    },
    enter() { this.reset(); },
    worldY(i) { return this.baseY - (i + 1) * this.BH; },
    tap() {
      if (this.state === 'ready') { this.state = 'run'; return; }
      if (this.state === 'dead') { if (this.dead > 0.6) { this.reset(); this.state = 'run'; } return; }
      const top = this.blocks[this.blocks.length - 1], idx = this.blocks.length;
      const l = Math.max(this.cur.x, top.x), r = Math.min(this.cur.x + this.cur.w, top.x + top.w), ov = r - l;
      if (ov <= 0) {
        this.cuts.push({ x: this.cur.x, w: this.cur.w, y: this.worldY(idx), vy: 0, idx });
        this.state = 'dead'; this.dead = 0; this.shake = 0.6; this.best = Math.max(this.best, this.score); return;
      }
      let nx = l, nw = ov;
      if (Math.abs(this.cur.x - top.x) < 4) {
        nx = top.x; nw = top.w; this.perfect++;
        if (this.perfect >= 2) { const g = Math.min(8, this.baseW - nw); nw += g; nx -= g / 2; }
      } else {
        this.perfect = 0;
        const cutX = this.cur.x < top.x ? this.cur.x : r;
        this.cuts.push({ x: cutX, w: this.cur.w - ov, y: this.worldY(idx), vy: 0, idx });
      }
      this.blocks.push({ x: nx, w: nw }); this.score++; this.spawnCur();
    },
    tick(dt) {
      this.shake = Math.max(0, this.shake - dt * 3);
      if (this.state === 'dead') this.dead += dt;
      if (this.state === 'run') {
        this.cur.x += this.dir * this.speed * dt;
        if (this.cur.x + this.cur.w > this.w + this.cur.w * 0.4 - 0) { this.cur.x = this.w + this.cur.w * 0.4 - this.cur.w; this.dir = -1; }
        if (this.cur.x < -this.cur.w * 0.4) { this.cur.x = -this.cur.w * 0.4; this.dir = 1; }
      }
      this.cuts.forEach(k => { k.vy += 1400 * dt; k.y += k.vy * dt; });
      this.cuts = this.cuts.filter(k => k.y < this.baseY + 400);
      const target = Math.max(0, (this.blocks.length + 1) * this.BH - this.h * 0.5);
      this.cam += (target - this.cam) * Math.min(1, dt * 6);
    },
  };

