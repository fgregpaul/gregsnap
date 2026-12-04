  /* ===== Seed Pits: a mancala sowing game, vs the computer or a friend (turnMP) ===== */
  function makeMancala(sk) {
    const KEY = 'seedpits', SC = ['#f4d35e', '#ee964b', '#f95738', '#8ecae6', '#90be6d', '#e9edc9', '#cdb4db'];
    const store = s => s ? 13 : 6, mine = (i, s) => s ? i >= 7 && i <= 12 : i >= 0 && i <= 5;
    function sow(b0, pit, side) {
      const b = b0.slice(), path = []; let n = b[pit]; b[pit] = 0; let i = pit;
      while (n > 0) { i = (i + 1) % 14; if (i === store(1 - side)) continue; b[i]++; n--; path.push(i); }
      let extra = i === store(side), cap = null;
      if (!extra && mine(i, side) && b[i] === 1 && b[12 - i] > 0) { cap = [i, 12 - i]; b[store(side)] += b[12 - i] + 1; b[i] = 0; b[12 - i] = 0; }
      let done = false; const a = b.slice(0, 6).reduce((x, y) => x + y, 0), c = b.slice(7, 13).reduce((x, y) => x + y, 0);
      if (!a || !c) { for (let k = 0; k < 6; k++) { b[6] += b[k]; b[k] = 0; b[13] += b[k + 7]; b[k + 7] = 0; } done = true; }
      return { b, path, extra: extra && !done, cap, done };
    }
    function mm(b, side, d, al, be) {
      const moves = []; for (let k = 0; k < 6; k++) { const p = side ? 7 + k : k; if (b[p]) moves.push(p); }
      if (!d || !moves.length) return [b[13] - b[6], -1];
      let best = side ? -1e9 : 1e9, bm = moves[0];
      for (const p of moves) { const r = sow(b, p, side); const v = r.done ? [(r.b[13] - r.b[6]) * 10, -1] : mm(r.b, r.extra ? side : 1 - side, d - 1, al, be); if (side ? v[0] > best : v[0] < best) { best = v[0]; bm = p; } if (side) al = Math.max(al, best); else be = Math.min(be, best); if (al >= be) break; }
      return [best, bm];
    }
    return Object.assign({
      sk, title: 'Seed Pits', how: 'Tap one of your pits to sow its seeds counter-clockwise. Land in your store to go again. Most seeds wins.', fsAspect: 0.66,
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      b: [], db: [], turn: 0, anim: null, wait: 0, over: false, wins: QG.load(KEY, 0), hl: -1,
      geom() { const w = this.w, h = this.h; this.ph = Math.floor(Math.min((h - 300) / 6, (w - 80) / 3.2, 74)); this.pw = this.ph; this.cxL = w / 2 - this.pw * 0.7; this.cxR = w / 2 + this.pw * 0.7; this.top = 150 + Math.max(0, (h - 330 - this.ph * 6) / 2); },
      layout() { this.geom(); },
      reset() { this.geom(); this.b = [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0]; this.db = this.b.slice(); this.turn = 0; this.anim = null; this.wait = 0; this.over = false; this.hl = -1; this.state = 'ready'; },
      enter() { if (this.net) return; if (this.state !== 'run') this.reset(); },
      view() { return this.net && this.net.side === 1 ? 1 : 0; },
      pos(i) { const j = this.view() ? (i + 7) % 14 : i, ph = this.ph, t = this.top; if (j <= 5) return { x: this.cxR, y: t + (5 - j) * ph + ph / 2, r: ph * 0.42 }; if (j === 6) return { x: this.w / 2, y: t - ph * 0.62, r: ph * 0.5, st: 1 }; if (j <= 12) return { x: this.cxL, y: t + (j - 7) * ph + ph / 2, r: ph * 0.42 }; return { x: this.w / 2, y: t + 6 * ph + ph * 0.62, r: ph * 0.5, st: 1 }; },
      play(p, side) {
        if (this.over || side !== this.turn || !mine(p, side) || !this.b[p]) return false;
        const r = sow(this.b, p, side); this.anim = { from: p, path: r.path, k: 0, t: 0, fin: r.b.slice(), cap: r.cap }; this.db = this.b.slice(); this.db[p] = 0; this.b = r.b; sfx(300, 0.04, 0.04, 'triangle');
        if (r.done) { this.over = true; } else if (!r.extra) this.turn = 1 - side; else this.floats.push({ t: 'again!', x: this.w / 2, y: this.pos(store(side)).y, age: 0, c: 'good' });
        return true;
      },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          if (this.mpTap(cv, e)) return; if (this.state !== 'run') return; const p = ptrPos(cv, e), side = this.net ? this.net.side : 0; if (side < 0) return;
          for (let k = 0; k < 6; k++) { const i = side ? 7 + k : k, q = this.pos(i); if (Math.hypot(p[0] - q.x, p[1] - q.y) < q.r * 1.15) { if (this.net) this.mpLocal({ p: i }); else if (this.turn === 0 && !this.anim && !this.wait) this.play(i, 0); return; } }
        });
      },
      endSolo() { const a = this.b[6], c = this.b[13]; this.state = 'dead'; this.dead = 0; if (a > c) { this.wins++; QG.save(KEY, this.wins); this.msg = 'You win ' + a + '-' + c + '!'; JING('win'); } else { this.msg = (a === c ? 'Tie ' : 'Computer wins ') + a + '-' + c + '.'; JING('over'); } this.score = this.wins; },
      tick(dt) {
        this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        const A = this.anim;
        if (A) { A.t += dt; while (A.t > 0.12 && A.k < A.path.length) { A.t -= 0.12; this.db[A.path[A.k]]++; this.hl = A.path[A.k]; A.k++; sfx(500 + (A.k % 6) * 40, 0.025, 0.03, 'sine'); } if (A.k >= A.path.length && A.t > 0.2) { if (A.cap) { sfx(200, 0.15, 0.06, 'square'); this.shake = 0.3; } this.db = A.fin; this.anim = null; this.hl = -1; if (this.over) this.wait = 0.6; else if (!this.net && this.turn === 1) this.wait = 0.35; } return; }
        if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) { this.wait = 0; if (this.over) { if (this.net) { const a = this.b[6], c = this.b[13]; this.mpOver(a === c ? -1 : a > c ? 0 : 1, a === c ? 'Tie ' + a + '-' + c + '.' : ''); } else this.endSolo(); } else if (!this.net && this.turn === 1) { const r = mm(this.b, 1, 7, -1e9, 1e9); this.play(r[1] >= 0 ? r[1] : this.b.findIndex((v, i) => i >= 7 && i <= 12 && v), 1); } } }
      },
      mpTurnSide() { return this.turn; },
      mpDo(m, side) { return !!m && this.play(m.p | 0, side); },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, N = this.net, v = this.view(), F = s => QG.F(s, '"Cinzel",serif', 700);
        const nm = s => !N ? (s === 0 ? 'You' : 'Computer') : N.side === s ? 'You' : String(N.names[s] || '?').slice(0, 10);
        const t = this.top, ph = this.ph; QG.rr(c, w / 2 - ph * 1.45, t - ph * 1.3, ph * 2.9, ph * 8.6, ph * 0.9); const g = c.createLinearGradient(w / 2 - ph * 1.4, 0, w / 2 + ph * 1.4, 0); g.addColorStop(0, '#8a4b24'); g.addColorStop(0.5, '#b86b38'); g.addColorStop(1, '#7a3f1c'); c.fillStyle = g; c.fill();
        c.strokeStyle = 'rgba(60,25,8,.35)'; c.lineWidth = 2; for (let k = 0; k < 9; k++) { c.beginPath(); c.moveTo(w / 2 - ph * 1.3 + k * ph * 0.33, t - ph * 1.1); c.bezierCurveTo(w / 2 - ph * 1.1 + k * ph * 0.31, t + ph * 2, w / 2 - ph * 1.4 + k * ph * 0.36, t + ph * 5, w / 2 - ph * 1.25 + k * ph * 0.32, t + ph * 7.1); c.stroke(); }
        for (let i = 0; i < 14; i++) {
          const q = this.pos(i), n = this.db[i] || 0, my = N ? mine(i, N.side) : mine(i, 0), act = this.state === 'run' && !this.anim && my && this.turn === (N ? N.side : 0) && n && !(i === 6 || i === 13);
          c.fillStyle = 'rgba(40,15,4,.55)'; c.beginPath(); if (q.st) c.ellipse(q.x, q.y, ph * 1.0, q.r, 0, 0, TAU); else c.arc(q.x, q.y, q.r, 0, TAU); c.fill();
          if (act) { c.strokeStyle = '#ffe9a8'; c.lineWidth = 2.5; c.stroke(); }
          if (i === this.hl) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); }
          const R = mulberry(i * 131 + 7); for (let k = 0; k < n; k++) { const rr = q.st ? 0.9 : 0.62, a = R() * TAU, d = Math.sqrt(R()) * q.r * rr * 0.75, sx = q.x + Math.cos(a) * d * (q.st ? 1.8 : 1), sy = q.y + Math.sin(a) * d; c.fillStyle = SC[k % SC.length]; c.beginPath(); c.ellipse(sx, sy, ph * 0.09, ph * 0.07, a, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(sx - ph * 0.03, sy - ph * 0.025, ph * 0.025, 0, TAU); c.fill(); }
          const lx = q.st ? q.x + ph * 1.35 : q.x + (q.x > w / 2 ? 1 : -1) * ph * 0.95; QG.T(c, String(n), lx, q.y, F(q.st ? 22 : 15), '#3b1d0c');
        }
        const sMe = N && N.side >= 0 ? N.side : 0;
        QG.T(c, nm(1 - sMe) + ' · ' + this.b[store(1 - sMe)], w / 2, 28, F(18), this.turn === 1 - sMe && !this.over ? '#7a3f1c' : 'rgba(59,29,12,.55)');
        QG.T(c, nm(sMe) + ' · ' + this.b[store(sMe)], w / 2, h - 22, F(18), this.turn === sMe && !this.over ? '#7a3f1c' : 'rgba(59,29,12,.55)');
        if (this.state === 'run' && !this.over) QG.T(c, N ? this.turnName() : this.turn === 0 ? 'your move (right side)' : 'thinking...', w / 2, 54, QG.F(13, '"DM Mono",monospace'), '#7a3f1c');
        drawFloats(c, this);
        if (N) this.mpVeil(); else QG.veil1(this, 'Wins vs the computer: ' + this.wins); this.drawFbtn(c);
      }
    }, MIX, turnMP('mancala', 'Seed Pits'));
  }
  skin('seedpits', { bg: ['#f3e3c3', '#e2c999'], pat: 'speck', patc: 'rgba(122,63,28,.12)', fg: '#3b1d0c', dim: '#7a3f1c', panel: '#fff4dc', pfg: '#3b1d0c', line: '#7a3f1c', lw: 2, r: 18, soft: 12, shc: 'rgba(80,40,10,.25)', pal: ['#b86b38', '#7a3f1c', '#f4d35e', '#90be6d'], good: '#5a8f3a', bad: '#c0392b', font: '"Cinzel",serif', fw: 700, fs: 0.95, mono: '"DM Mono",monospace', mw: 500, ms: 0.95, veil: 'rgba(243,227,195,.75)', vfg: '#3b1d0c', slide: '#e2c999', sbgc: '#e2c999', sfg: '#3b1d0c', sdim: '#7a3f1c', stag: '#b86b38', tsize: 24, tfw: 700, tls: '.03em', frame: '' });
  NEW_SLIDES.push(mk(makeMancala(SKINS.seedpits), 'Seed Pits', SKINS.seedpits, 'One of the oldest board games there is. Scoop a pit, sow the seeds one by one, land in your store to go again, steal across the board. Play the computer or a friend.', '#mancala #boardgame #2player', 9.6e9, 1.7e9, 1.2e9, 'mancala'));

