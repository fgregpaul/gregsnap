  /* ---------- game 3: Raise Round (timing) ---------- */
  const ROUNDS = ['Pre-seed', 'Seed', 'Series A', 'Series B', 'Series C', 'Series D', 'Series E', 'Series Greg', 'Series Greg II', 'IPO', 'Hyper IPO', 'Buys Mars', 'Buys the economy'];
  const UNITS = [[1e21, 'sextillion'], [1e18, 'quintillion'], [1e15, 'quadrillion'], [1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand']];
  const money = v => { for (const [u, n] of UNITS) if (v >= u) { const x = v / u; return ['$' + x.toFixed(x >= 100 ? 0 : 1), n]; } return ['$' + Math.round(v), 'dollars']; };
  const GOOD = ['Investors are thrilled.', 'Nobody read the deck.', 'Term sheet signed.', 'Valuation is a feeling.', 'Greg rings a bell.'];
  const BAD = ['Down round. Say "pivot".', 'Investors want to "circle back".', 'Greg was asked to step down. He declined.', 'The deck had a typo.'];
  const raise = {
    val: 250000, lvl: 0, streak: 0, m: 0.1, dir: 1, speed: 0.85, zc: 0.6, zw: 0.3, hist: [], floaters: [], flash: 0, flashGood: true, msg: '', msgT: 0,
    reset() { this.val = 250000; this.lvl = 0; this.streak = 0; this.m = 0.1; this.dir = 1; this.speed = 0.85; this.zw = 0.3; this.zc = rand(0.25, 0.75); this.hist = []; { let v = Math.log10(this.val) - 1.1; for (let i = 0; i < 16; i++) { this.hist.push(v); v += rand(-0.08, 0.17); } this.hist.push(Math.log10(this.val)); } this.floaters = []; this.flash = 0; this.msg = 'Tap when the needle is in the green.'; this.msgT = 99; },
    say(m) { this.msg = m; this.msgT = 2.4; },
    pop(t, good) { this.floaters.push({ t, good, age: 0 }); },
    tap() {
      const hit = Math.abs(this.m - this.zc) <= this.zw / 2 + 0.012;
      if (hit) {
        this.streak++;
        const mult = +(1.8 + Math.min(this.streak, 12) * 0.45).toFixed(1);
        this.val *= mult; this.lvl++;
        this.zw = Math.max(0.08, this.zw * 0.9); this.speed = Math.min(2.4, this.speed * 1.07);
        this.pop('x' + mult, true); this.say(pick(GOOD)); this.flashGood = true;
      } else {
        this.streak = 0; this.val = Math.max(1e5, this.val * 0.4); this.lvl = Math.max(0, this.lvl - 1);
        this.zw = Math.min(0.3, this.zw * 1.2);
        this.pop('DOWN ROUND', false); this.say(pick(BAD)); this.flashGood = false;
      }
      this.flash = 0.5;
      this.hist.push(Math.log10(this.val)); if (this.hist.length > 24) this.hist.shift();
      this.zc = rand(this.zw / 2 + 0.03, 1 - this.zw / 2 - 0.03);
    },
    tick(dt) {
      this.m += this.dir * this.speed * dt;
      if (this.m > 1) { this.m = 1; this.dir = -1; } else if (this.m < 0) { this.m = 0; this.dir = 1; }
      this.flash = Math.max(0, this.flash - dt * 2);
      this.msgT = Math.max(0, this.msgT - dt);
      this.floaters.forEach(f => f.age += dt);
      this.floaters = this.floaters.filter(f => f.age < 1.1);
    },
  };

