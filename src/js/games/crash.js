  /* ---------- Crash ---------- */
  function makeCrash(sk) {
    const HANDLES = ['jayden_r', 'xx_kayla', 'mike.trades', 'sol_bro', 'nina.k', 'dwayne44', 'lilmoney', 'emma49', 'big_steve', 'cryptokev', 'tia.m', 'gregfan22'];
    const crashPt = () => { const u = Math.random(); return Math.min(1000, Math.max(1, Math.floor(0.97 / (1 - u) * 100) / 100)); };
    return Object.assign({
      sk, hold: true, title: 'Crash', how: 'Bet, then watch the multiplier climb. Tap CASH OUT before it crashes. Wait too long and you lose the bet. Set auto cash out if your hands shake.',
      state: 'ready', score: 1000, best: 1000, dead: 0, shake: 0, flash: 0, floats: [], chips: 1000,
      geom() { const w = this.w, h = this.h; this.gx = 40; this.gy = 70; this.gw = w - 56; this.gh = Math.max(150, h - 300); this.betB = brow(8, h - 138, w - 16, 36, 4, 6); this.autoB = brow(8, h - 96, w - 16, 34, 5, 4); this.goB = { x: 8, y: h - 54, w: w - 16, h: 46 }; },
      layout() { this.geom(); },
      reset() { this.geom(); this.bet = 50; this.autoX = 0; this.phase = 'idle'; this.m = 1; this.t = 0; this.cp = 2; this.cashed = 0; this.hist = []; this.score = this.chips; this.floats = []; this.state = 'ready'; this.others = []; },
      enter() { this.reset(); },
      go() { if (this.phase === 'fly') { this.cashOut(); return; } if (this.chips < this.bet) { if (this.chips < 10) this.loan(); return; } this.chips -= this.bet; this.score = this.chips; this.phase = 'count'; this.cd = 1.2; this.cashed = 0; this.cp = crashPt(); this.m = 1; this.t = 0; this.others = shuf(HANDLES).slice(0, 6).map(n => ({ n, at: crashPt() * rand(0.9, 1.3), out: 0, bet: [10, 25, 50, 100, 250][Math.floor(rand(0, 5))] })); sfx(440, 0.1, 0.03, 'sine'); },
      cashOut() { if (this.phase !== 'fly' || this.cashed) return; this.cashed = this.m; const win = Math.floor(this.bet * this.m); this.chips += win; this.score = this.chips; this.best = Math.max(this.best, this.chips); this.floats.push({ t: 'cashed out ' + this.m.toFixed(2) + 'x  +' + win, x: this.w / 2, y: this.gy + 40, age: 0, c: 'good' }); JING('coin'); },
      bind(cv) { cv.addEventListener('pointerdown', e => { if (this.kick()) return; this.geom(); const p = ptrPos(cv, e);
        if (this.phase !== 'fly' && this.phase !== 'count') { const bv = [10, 50, 100, 250]; for (let i = 0; i < 4; i++) if (inB(this.betB[i], p)) { this.bet = bv[i]; sfx(700, 0.03, 0.02, 'sine'); return; } const av = [0, 1.5, 2, 3, 10]; for (let i = 0; i < 5; i++) if (inB(this.autoB[i], p)) { this.autoX = av[i]; sfx(700, 0.03, 0.02, 'sine'); return; } }
        if (inB(this.goB, p) || (this.phase === 'fly' && p[1] < this.goB.y)) this.go(); }); },
      key(e) { if (e.type === 'keydown' && e.code === 'Space' && this.state === 'run') { this.go(); return true; } return false; },
      tick(dt) { this.decay(dt); if (this.state !== 'run') return;
        if (this.phase === 'count') { this.cd -= dt; if (this.cd <= 0) { this.phase = 'fly'; this.t = 0; } return; }
        if (this.phase === 'fly') { this.t += dt; this.m = Math.exp(0.12 * this.t); if (Math.random() < dt * 3) sfx(300 + this.m * 40, 0.03, 0.01, 'sine'); this.others.forEach(o => { if (!o.out && this.m >= o.at && o.at < this.cp) o.out = o.at; }); if (this.autoX && !this.cashed && this.m >= this.autoX) { this.m = this.autoX; this.cashOut(); }
          if (this.m >= this.cp) { this.m = this.cp; this.phase = 'crashed'; this.hist.unshift(this.cp); if (this.hist.length > 8) this.hist.pop(); this.shake = 0.4; this.flash = 0.2; sfx(110, 0.5, 0.06, 'sine'); if (!this.cashed) this.floats.push({ t: 'lost ' + this.bet, x: this.w / 2, y: this.gy + 40, age: 0, c: 'bad' }); } } },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK, gx = this.gx, gy = this.gy, gw = this.gw, gh = this.gh; this.geom(); drawBg(c, w, h);
        txt(c, 'CRASH', 12, 26, 20, sk.fg, 'left'); txt(c, this.chips + ' ' + (this.casino ? 'galaxies' : 'chips'), w - 12, 26, 13, sk.pal[1], 'right', MONO);
        this.hist.forEach((v, i) => { const x = 12 + i * 44; box(c, x, 38, 40, 18, { fill: v >= 2 ? 'rgba(60,220,140,.25)' : 'rgba(255,80,80,.25)', r: 6, hard: 0, soft: 0, lw: 0 }); txt(c, v.toFixed(2) + 'x', x + 20, 51, 9, v >= 2 ? sk.good : sk.bad, 'center', MONO); });
        box(c, gx - 30, gy, gw + 38, gh, { fill: 'rgba(0,0,0,.25)', r: 10, hard: 0, soft: 0, lw: 0 });
        const maxT = Math.max(8, this.t * 1.15), maxM = Math.max(2, this.m * 1.2), X = t => gx + t / maxT * gw, Y = m => gy + gh - 12 - (m - 1) / (maxM - 1) * (gh - 30);
        c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 1; for (let k = 1; k <= 4; k++) { const m = 1 + (maxM - 1) * k / 4; c.beginPath(); c.moveTo(gx, Y(m)); c.lineTo(gx + gw, Y(m)); c.stroke(); txt(c, m.toFixed(1) + 'x', gx - 4, Y(m) + 3, 8, sk.dim, 'right', MONO); }
        if (this.phase === 'fly' || this.phase === 'crashed') { const crashed = this.phase === 'crashed'; c.strokeStyle = crashed ? sk.bad : sk.good; c.lineWidth = 3; c.beginPath(); for (let k = 0; k <= 40; k++) { const t = this.t * k / 40, m = Math.min(this.m, Math.exp(0.12 * t)); k ? c.lineTo(X(t), Y(m)) : c.moveTo(X(t), Y(m)); } c.stroke(); dot(c, X(this.t), Y(this.m), 6, crashed ? sk.bad : '#ffffff', { lw: 0 });
          this.others.forEach((o, i) => { if (o.out) { txt(c, o.n + ' ' + o.out.toFixed(2) + 'x', X(Math.log(o.out) / 0.12), Y(o.out) - 8 - (i % 2) * 10, 8, 'rgba(255,255,255,.55)', 'center', MONO); } }); }
        const big = this.phase === 'count' ? 'starting...' : this.phase === 'crashed' ? 'CRASHED @ ' + this.cp.toFixed(2) + 'x' : this.m.toFixed(2) + 'x'; txt(c, big, gx + gw / 2 - 10, gy + gh / 2, this.phase === 'crashed' ? 22 : 40, this.phase === 'crashed' ? sk.bad : sk.fg, 'center');
        if (this.cashed) txt(c, 'you cashed out at ' + this.cashed.toFixed(2) + 'x', gx + gw / 2 - 10, gy + gh / 2 + 24, 11, sk.good, 'center', MONO);
        const busy = this.phase === 'fly' || this.phase === 'count'; [10, 50, 100, 250].forEach((v, i) => cbtn(c, this.betB[i], 'bet ' + v, this.bet === v, sk, busy)); [0, 1.5, 2, 3, 10].forEach((v, i) => cbtn(c, this.autoB[i], v ? 'auto ' + v + 'x' : 'auto off', this.autoX === v, sk, busy));
        cbtn(c, this.goB, this.phase === 'fly' ? (this.cashed ? 'CASHED' : 'CASH OUT ' + Math.floor(this.bet * this.m)) : this.phase === 'count' ? '...' : this.chips < 10 ? (this.casino ? 'GET GALAXIES' : 'BORROW 500') : 'BET ' + this.bet, true, sk, this.phase === 'count' || (this.phase === 'fly' && this.cashed));
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, chipMix, MIX);
  }

