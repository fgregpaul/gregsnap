  /* ---------- Mines ---------- */
  function makeMines(sk) {
    const N = 25, mult = (m, k) => { let x = 0.97; for (let i = 0; i < k; i++) x *= (N - i) / (N - m - i); return x; };
    return Object.assign({
      sk, hold: true, title: 'Mines', how: 'Pick how many mines and your bet, then START. Every gem you flip raises the multiplier. CASH OUT any time. Hit a mine and you lose the bet.',
      state: 'ready', score: 1000, best: 1000, dead: 0, shake: 0, flash: 0, floats: [], chips: 1000,
      geom() { const w = this.w, h = this.h; this.S = Math.floor(Math.min(w - 24, h - 250) / 5); this.gx = (w - this.S * 5) / 2; this.gy = 70; this.mB = brow(8, h - 138, w - 16, 36, 4, 6); this.bB = brow(8, h - 96, w - 16, 34, 4, 6); this.goB = { x: 8, y: h - 54, w: w - 16, h: 46 }; },
      layout() { this.geom(); },
      reset() { this.geom(); this.mines = 3; this.bet = 50; this.phase = 'idle'; this.cells = Array(N).fill(0).map(() => ({ mine: false, open: false })); this.k = 0; this.score = this.chips; this.floats = []; this.state = 'ready'; this.fx = []; },
      enter() { this.reset(); },
      start() { if (this.chips < this.bet) { if (this.chips < 10) this.loan(); return; } this.chips -= this.bet; this.score = this.chips; this.cells = Array(N).fill(0).map(() => ({ mine: false, open: false })); shuf([...Array(N).keys()]).slice(0, this.mines).forEach(i => { this.cells[i].mine = true; }); this.k = 0; this.phase = 'play'; sfx(440, 0.08, 0.03, 'sine'); },
      cash() { if (this.phase !== 'play' || !this.k) return; const win = Math.floor(this.bet * mult(this.mines, this.k)); this.chips += win; this.score = this.chips; this.best = Math.max(this.best, this.chips); this.phase = 'done'; this.cells.forEach(c2 => { c2.show = true; }); this.floats.push({ t: 'cashed out +' + win, x: this.w / 2, y: this.gy + this.S * 2.5, age: 0, c: 'good' }); JING('coin'); },
      flip(i) { const cl = this.cells[i]; if (cl.open || this.phase !== 'play') return; cl.open = true; if (cl.mine) { this.phase = 'done'; this.cells.forEach(c2 => { c2.show = true; }); this.shake = 0.5; this.flash = 0.3; sfx(110, 0.5, 0.06, 'sine'); this.floats.push({ t: 'BOOM  -' + this.bet, x: this.w / 2, y: this.gy + this.S * 2.5, age: 0, c: 'bad' }); return; } this.k++; sfx(600 + this.k * 40, 0.08, 0.03, 'sine'); this.fx.push({ i, t: 0 }); if (this.k === N - this.mines) this.cash(); },
      bind(cv) { cv.addEventListener('pointerdown', e => { if (this.kick()) return; this.geom(); const p = ptrPos(cv, e);
        if (this.phase !== 'play') { const mv = [1, 3, 5, 10]; for (let i = 0; i < 4; i++) if (inB(this.mB[i], p)) { this.mines = mv[i]; sfx(700, 0.03, 0.02, 'sine'); return; } const bv = [10, 50, 100, 250]; for (let i = 0; i < 4; i++) if (inB(this.bB[i], p)) { this.bet = bv[i]; sfx(700, 0.03, 0.02, 'sine'); return; } }
        if (inB(this.goB, p)) { if (this.phase === 'play') this.cash(); else this.start(); return; }
        const cx = Math.floor((p[0] - this.gx) / this.S), cy = Math.floor((p[1] - this.gy) / this.S); if (cx >= 0 && cx < 5 && cy >= 0 && cy < 5) { if (this.phase !== 'play') this.start(); else this.flip(cy * 5 + cx); } }); },
      key(e) { return false; },
      tick(dt) { this.decay(dt); this.fx.forEach(f => f.t += dt); this.fx = this.fx.filter(f => f.t < 0.4); },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK, S = this.S; this.geom(); drawBg(c, w, h);
        txt(c, 'MINES', 12, 26, 20, sk.fg, 'left'); txt(c, this.chips + ' ' + (this.casino ? 'galaxies' : 'chips'), w - 12, 26, 13, sk.pal[1], 'right', MONO);
        const nx = this.phase === 'play' ? mult(this.mines, this.k + 1) : mult(this.mines, 1); txt(c, this.phase === 'play' ? 'now ' + mult(this.mines, this.k).toFixed(2) + 'x   next gem ' + nx.toFixed(2) + 'x' : this.mines + ' mines   first gem pays ' + nx.toFixed(2) + 'x', w / 2, 52, 11, sk.dim, 'center', MONO);
        for (let i = 0; i < N; i++) { const cl = this.cells[i], x = this.gx + (i % 5) * S + 3, y = this.gy + Math.floor(i / 5) * S + 3, s = S - 6, shown = cl.open || cl.show; const f = this.fx.find(q => q.i === i), pop = f ? 1 + Math.sin(f.t / 0.4 * Math.PI) * 0.12 : 1;
          c.save(); c.translate(x + s / 2, y + s / 2); c.scale(pop, pop); box(c, -s / 2, -s / 2, s, s, { fill: shown ? (cl.mine ? (cl.open ? '#5a1620' : '#2a1a20') : (cl.open ? '#1b4a3a' : '#16302a')) : sk.panel, r: 8, hard: 0, soft: 0, lw: 0 });
          if (shown) { c.globalAlpha = cl.open ? 1 : 0.45; if (cl.mine) { dot(c, 0, 0, s * 0.26, '#16161d', { lw: 2 }); c.strokeStyle = '#16161d'; c.lineWidth = 3; for (let a = 0; a < 4; a++) { c.beginPath(); c.moveTo(Math.cos(a * Math.PI / 4) * s * 0.36, Math.sin(a * Math.PI / 4) * s * 0.36); c.lineTo(-Math.cos(a * Math.PI / 4) * s * 0.36, -Math.sin(a * Math.PI / 4) * s * 0.36); c.stroke(); } dot(c, -s * 0.08, -s * 0.08, s * 0.06, '#ff5a5a', { lw: 0 }); } else { c.fillStyle = '#3ddc84'; c.beginPath(); c.moveTo(0, -s * 0.3); c.lineTo(s * 0.28, -s * 0.05); c.lineTo(0, s * 0.3); c.lineTo(-s * 0.28, -s * 0.05); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-s * 0.06, -s * 0.18, s * 0.06, s * 0.14); } c.globalAlpha = 1; }
          c.restore(); }
        const busy = this.phase === 'play'; [1, 3, 5, 10].forEach((v, i) => cbtn(c, this.mB[i], v + (v === 1 ? ' mine' : ' mines'), this.mines === v, sk, busy)); [10, 50, 100, 250].forEach((v, i) => cbtn(c, this.bB[i], 'bet ' + v, this.bet === v, sk, busy));
        cbtn(c, this.goB, busy ? (this.k ? 'CASH OUT ' + Math.floor(this.bet * mult(this.mines, this.k)) : 'PICK A TILE') : this.chips < 10 ? (this.casino ? 'GET GALAXIES' : 'BORROW 500') : 'START  (bet ' + this.bet + ')', true, sk, busy && !this.k);
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, chipMix, MIX);
  }

