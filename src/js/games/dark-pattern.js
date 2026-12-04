  /* ---------- game 7: Dark Pattern (find the real X) ---------- */
  const ADS = [['GREG GOLD', 'only $49 / month'], ['YOU WON!', '(a subscription)'], ['Greg is lonely', 'upgrade him'], ['FREE iPhone*', '*is a rumor'], ['Greg Premium+', 'now with Greg'], ['Ads are loading', 'your ads']];
  const popup = {
    state: 'ready', pops: [], time: 20, score: 0, best: 0, shake: 0, flash: 0, flashGood: true, dead: 0, msg: '', msgT: 0,
    mk() {
      const pw = this.w * 0.78, ph = Math.min(230, this.h * 0.4);
      const x = rand(8, this.w - pw - 8), y = rand(56, this.h - ph - 40), ad = pick(ADS), q = 16;
      const corners = [[x + q, y + q + 14], [x + pw - q, y + q + 14], [x + q, y + ph - q], [x + pw - q, y + ph - q]].sort(() => Math.random() - 0.5);
      return {
        x, y, w: pw, h: ph, a: ad[0], b: ad[1], real: { x: corners[0][0], y: corners[0][1] },
        decoys: [corners[1], corners[2]].map(d => ({ x: d[0], y: d[1] })),
        cta: { x: x + pw * 0.15, y: y + ph * 0.56, w: pw * 0.7, h: 34 }, col: pick(['#000080', '#800000', '#006060', '#6a006a'])
      };
    },
    reset() { this.pops = [this.mk(), this.mk(), this.mk()]; this.state = 'ready'; this.time = 20; this.score = 0; this.flash = 0; this.msg = ''; this.msgT = 0; },
    enter() { this.reset(); },
    say(m) { this.msg = m; this.msgT = 1.4; },
    punish(t, m) {
      this.pops.push(this.mk()); if (this.pops.length > 8) this.pops.shift();
      this.time -= t; this.shake = 0.5; this.flash = 0.4; this.flashGood = false; this.say(m);
    },
    hit(x, y) {
      if (this.state === 'ready') { this.state = 'run'; return; }
      if (this.state === 'dead') { if (this.dead > 0.6) { this.reset(); this.state = 'run'; } return; }
      const p = this.pops[this.pops.length - 1]; if (!p) return;
      if (Math.hypot(x - p.real.x, y - p.real.y) < 18) {
        this.pops.pop(); this.score++; this.time = Math.min(25, this.time + 0.9); this.flash = 0.3; this.flashGood = true; this.say('Closed.');
        if (this.pops.length < 2) this.pops.push(this.mk());
      } else if (p.decoys.some(d => Math.hypot(x - d.x, y - d.y) < 18)) this.punish(1.2, pick(['You clicked an ad.', 'Another one!', 'Greg thanks you.']));
      else if (x >= p.cta.x && x <= p.cta.x + p.cta.w && y >= p.cta.y && y <= p.cta.y + p.cta.h) this.punish(1.8, 'Subscribed.');
    },
    tick(dt) {
      this.shake = Math.max(0, this.shake - dt * 3); this.flash = Math.max(0, this.flash - dt * 2.5); this.msgT = Math.max(0, this.msgT - dt);
      if (this.state === 'dead') this.dead += dt;
      if (this.state === 'run') {
        this.time -= dt;
        if (this.time <= 0) { this.time = 0; this.state = 'dead'; this.dead = 0; this.best = Math.max(this.best, this.score); }
      }
    },
  };

