  /* ---------- Slots ---------- */
  function makeSlots(sk) {
    const SYM = ['cherry', 'lemon', 'plum', 'bell', 'bar', 'gem', 'seven'], WT = [30, 26, 22, 16, 10, 6, 4], PAY = [12, 17, 23, 44, 90, 175, 450], LINES = [[1, 1, 1], [0, 0, 0], [2, 2, 2], [0, 1, 2], [2, 1, 0]];
    const roll = () => { let t = Math.random() * WT.reduce((a, b) => a + b, 0); for (let i = 0; i < WT.length; i++) { t -= WT[i]; if (t < 0) return i; } return 0; };
    const drawSym = (c, s, x, y, r) => { c.save(); c.translate(x, y);
      if (s === 0) { c.strokeStyle = '#3a8a3a'; c.lineWidth = r * 0.12; c.beginPath(); c.moveTo(-r * 0.3, 0); c.quadraticCurveTo(0, -r * 0.9, r * 0.25, -r * 0.7); c.moveTo(r * 0.3, 0); c.quadraticCurveTo(r * 0.2, -r * 0.5, r * 0.25, -r * 0.7); c.stroke(); dot(c, -r * 0.32, r * 0.2, r * 0.32, '#e02a3a', { lw: 1 }); dot(c, r * 0.32, r * 0.24, r * 0.32, '#e02a3a', { lw: 1 }); }
      else if (s === 1) { c.fillStyle = '#ffe14d'; c.strokeStyle = '#8a7a10'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, r * 0.62, r * 0.45, 0.3, 0, TAU); c.fill(); c.stroke(); }
      else if (s === 2) { dot(c, 0, r * 0.05, r * 0.5, '#7a3fb8', { lw: 1.5 }); c.fillStyle = '#3a8a3a'; c.fillRect(-2, -r * 0.62, 4, r * 0.2); }
      else if (s === 3) { c.fillStyle = '#ffc02e'; c.strokeStyle = '#8a5a10'; c.lineWidth = 2; c.beginPath(); c.moveTo(-r * 0.5, r * 0.4); c.quadraticCurveTo(-r * 0.45, -r * 0.6, 0, -r * 0.6); c.quadraticCurveTo(r * 0.45, -r * 0.6, r * 0.5, r * 0.4); c.closePath(); c.fill(); c.stroke(); dot(c, 0, r * 0.5, r * 0.12, '#8a5a10', { lw: 0 }); }
      else if (s === 4) { c.fillStyle = '#16161d'; c.fillRect(-r * 0.6, -r * 0.28, r * 1.2, r * 0.56); c.fillStyle = '#fff'; c.font = '900 ' + Math.round(r * 0.42) + 'px sans-serif'; c.textAlign = 'center'; c.fillText('BAR', 0, r * 0.15); }
      else if (s === 5) { c.fillStyle = '#38b6ff'; c.strokeStyle = '#0a5a8a'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -r * 0.6); c.lineTo(r * 0.55, -r * 0.1); c.lineTo(0, r * 0.6); c.lineTo(-r * 0.55, -r * 0.1); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(-r * 0.15, -r * 0.35, r * 0.12, r * 0.3); }
      else { c.fillStyle = '#e02a3a'; c.strokeStyle = '#ffd23f'; c.lineWidth = 3; c.font = '900 ' + Math.round(r * 1.25) + 'px Georgia,serif'; c.textAlign = 'center'; c.strokeText('7', 0, r * 0.45); c.fillText('7', 0, r * 0.45); }
      c.restore(); };
    return Object.assign({
      sk, hold: true, title: 'Slots', how: 'Pick a bet per line and SPIN. Five lines pay: three in a row across or diagonally. Two cherries from the left pay 2.5x. Three sevens pay 450x.',
      state: 'ready', score: 1000, best: 1000, dead: 0, shake: 0, flash: 0, floats: [], chips: 1000,
      geom() { const w = this.w, h = this.h; this.rw = Math.min(96, (w - 40) / 3); this.rh = Math.min(this.rw, (h - 260) / 3); this.rx = (w - this.rw * 3) / 2; this.ry = 84; this.betB = brow(8, h - 92, w - 16, 38, 4, 6); this.spinB = brow(8, h - 46, w - 16, 40, 2, 8); },
      layout() { this.geom(); },
      reset() { this.geom(); this.grid = [[roll(), roll(), roll()], [roll(), roll(), roll()], [roll(), roll(), roll()]]; this.lb = 5; this.phase = 'idle'; this.off = [0, 0, 0]; this.stopAt = [0, 0, 0]; this.win = null; this.auto = false; this.score = this.chips; this.floats = []; this.state = 'ready'; this.t = 0; },
      enter() { this.reset(); },
      spin() { if (this.phase !== 'idle') return; const cost = this.lb * 5; if (this.chips < cost) { this.auto = false; if (this.chips < 5) this.loan(); return; } this.chips -= cost; this.score = this.chips; this.next = [0, 1, 2].map(() => [roll(), roll(), roll()]); this.phase = 'spin'; this.st = 0; this.win = null; sfx(400, 0.08, 0.03, 'sine'); },
      settle() { this.grid = this.next; const g = this.grid; let won = 0; const wl = []; LINES.forEach((L, li) => { const a = g[0][L[0]], b = g[1][L[1]], cc = g[2][L[2]]; if (a === b && b === cc) { won += this.lb * PAY[a]; wl.push(li); } else if (a === 0 && b === 0) { won += Math.floor(this.lb * 2.5); wl.push(li); } });
        this.chips += won; this.score = this.chips; this.best = Math.max(this.best, this.chips); this.win = { won, wl, t: 0 }; this.phase = 'idle'; if (won >= this.lb * 30) { JING('win'); this.flash = 0.3; } else if (won) JING('coin'); if (won) this.floats.push({ t: '+' + won, x: this.w / 2, y: this.ry + this.rh * 1.5, age: 0, c: 'good' }); if (this.auto) this.autoT = 0.6; },
      bind(cv) { cv.addEventListener('pointerdown', e => { if (this.kick()) return; this.geom(); const p = ptrPos(cv, e); const vals = [1, 5, 10, 25]; for (let i = 0; i < 4; i++) if (inB(this.betB[i], p) && this.phase === 'idle') { this.lb = vals[i]; sfx(700, 0.03, 0.02, 'sine'); return; }
        if (inB(this.spinB[0], p)) { this.auto = !this.auto; if (this.auto && this.phase === 'idle') this.spin(); return; } if (inB(this.spinB[1], p) || (p[1] > this.ry && p[1] < this.ry + this.rh * 3)) this.spin(); }); },
      key(e) { if (e.type === 'keydown' && e.code === 'Space' && this.state === 'run') { this.spin(); return true; } return false; },
      tick(dt) { this.decay(dt); this.t += dt; if (this.state !== 'run') return; if (this.win) this.win.t += dt; if (this.phase === 'spin') { this.st += dt; for (let r = 0; r < 3; r++) if (this.st < 0.7 + r * 0.35) this.off[r] = (this.off[r] + dt * 18) % 1; else if (this.off[r] !== -1) { this.off[r] = -1; this.grid[r] = this.next[r]; sfx(260 + r * 60, 0.06, 0.03, 'sine'); } if (this.st >= 0.7 + 2 * 0.35 + 0.05) { this.off = [0, 0, 0]; this.settle(); } }
        else if (this.auto && this.autoT != null) { this.autoT -= dt; if (this.autoT <= 0) { this.autoT = null; this.spin(); } } },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK, rw = this.rw, rh = this.rh, rx = this.rx, ry = this.ry; this.geom(); drawBg(c, w, h);
        txt(c, 'LUCKY GREG', w / 2, 34, 24, sk.pal[1], 'center'); txt(c, this.chips + ' ' + (this.casino ? 'galaxies' : 'chips') + '   bet ' + this.lb * 5 + ' (5 lines x ' + this.lb + ')', w / 2, 56, 11, sk.fg, 'center', MONO);
        box(c, rx - 10, ry - 10, rw * 3 + 20, rh * 3 + 20, { fill: '#2a1740', r: 14, hard: 0, soft: 0, lw: 3, line: sk.pal[1] });
        for (let r = 0; r < 3; r++) { c.save(); c.beginPath(); c.rect(rx + r * rw + 2, ry, rw - 4, rh * 3); c.clip(); c.fillStyle = '#fffaf0'; c.fillRect(rx + r * rw + 2, ry, rw - 4, rh * 3);
          const spinning = this.phase === 'spin' && this.off[r] !== -1; if (spinning) { const o = this.off[r] * rh; for (let k = -1; k < 4; k++) drawSym(c, (k + Math.floor(this.t * 18) + r * 3) % 7, rx + r * rw + rw / 2, ry + k * rh + o + rh / 2, rh * 0.36); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(rx + r * rw, ry, rw, rh * 3); }
          else for (let k = 0; k < 3; k++) drawSym(c, this.grid[r][k], rx + r * rw + rw / 2, ry + k * rh + rh / 2, rh * 0.36);
          c.restore(); }
        if (this.win && this.win.won && this.phase === 'idle') { const pulse = 0.5 + 0.5 * Math.sin(this.win.t * 10); c.strokeStyle = 'rgba(255,210,63,' + (0.5 + pulse * 0.5) + ')'; c.lineWidth = 4; this.win.wl.forEach(li => { const L = LINES[li]; c.beginPath(); L.forEach((k, r) => { const x = rx + r * rw + rw / 2, y = ry + k * rh + rh / 2; r ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); }); }
        const py = ry + rh * 3 + 24; txt(c, 'PAYS PER LINE BET', w / 2, py, 9, sk.dim, 'center', MONO); for (let i = 0; i < 7; i++) { const x = 18 + (w - 36) * (i + 0.5) / 7; drawSym(c, i, x, py + 18, 9); txt(c, PAY[i] + 'x', x, py + 40, 9, sk.fg, 'center', MONO); }
        [1, 5, 10, 25].forEach((v, i) => cbtn(c, this.betB[i], v + '/line', this.lb === v, sk, this.phase !== 'idle')); cbtn(c, this.spinB[0], this.auto ? 'AUTO: ON' : 'AUTO: OFF', this.auto, sk); cbtn(c, this.spinB[1], this.chips < 5 ? (this.casino ? 'GET GALAXIES' : 'BORROW 500') : 'SPIN', true, sk, this.phase !== 'idle');
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, chipMix, MIX);
  }

