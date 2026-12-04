  /* ===== Box Claim: dots and boxes, vs the computer or a friend (turnMP) ===== */
  function makeDots(sk) {
    const KEY = 'boxclaim', B = 5, NH = (B + 1) * B, NE = NH * 2, PC = ['#ff6b5b', '#2bb5a8'];
    const boxEdges = (x, y) => [y * B + x, (y + 1) * B + x, NH + y * (B + 1) + x, NH + y * (B + 1) + x + 1];
    const edgeBoxes = e => { if (e < NH) { const y = Math.floor(e / B), x = e % B, r = []; if (y > 0) r.push([x, y - 1]); if (y < B) r.push([x, y]); return r; } const k = e - NH, y = Math.floor(k / (B + 1)), x = k % (B + 1), r = []; if (x > 0) r.push([x - 1, y]); if (x < B) r.push([x, y]); return r; };
    const sides = (E, x, y) => boxEdges(x, y).reduce((a, e) => a + (E[e] ? 1 : 0), 0);
    return Object.assign({
      sk, hold: true, title: 'Box Claim', how: 'Take turns drawing a line between two dots. Close a box to claim it and go again. Most boxes wins.', fsAspect: 0.72,
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      E: [], O: [], turn: 0, last: -1, wait: 0, wins: QG.load(KEY, 0), over: false, pop: [],
      geom() { this.cs = Math.floor(Math.min((this.w - 40) / B, (this.h - 260) / B)); this.bx = (this.w - this.cs * B) / 2; this.by = 120 + Math.max(0, (this.h - 300 - this.cs * B) / 2); },
      layout() { this.geom(); },
      reset() { this.geom(); this.E = new Array(NE).fill(0); this.O = new Array(B * B).fill(-1); this.turn = 0; this.last = -1; this.wait = 0; this.over = false; this.pop = []; this.state = 'ready'; },
      enter() { if (this.net) return; if (this.state !== 'run') this.reset(); },
      cnt(s) { return this.O.filter(v => v === s).length; },
      play(e, side) {
        if (this.over || e < 0 || e >= NE || this.E[e] || side !== this.turn) return false;
        this.E[e] = side + 1; this.last = e; let got = 0;
        edgeBoxes(e).forEach(([x, y]) => { if (sides(this.E, x, y) === 4 && this.O[y * B + x] < 0) { this.O[y * B + x] = side; got++; this.pop.push({ x, y, t: 0 }); } });
        if (got) { sfx(520 + got * 120, 0.08, 0.05, 'sine'); buzz(10); } else { this.turn = 1 - this.turn; sfx(300, 0.03, 0.03, 'triangle'); }
        if (this.E.every(v => v)) { this.over = true; this.wait = 0.8; }
        else if (!this.net && this.turn === 1) this.wait = 0.45;
        return true;
      },
      ai() {
        const E = this.E, free = []; for (let e = 0; e < NE; e++) if (!E[e]) free.push(e);
        const take = free.filter(e => edgeBoxes(e).some(([x, y]) => sides(E, x, y) === 3)); if (take.length) return pick(take);
        const safe = free.filter(e => edgeBoxes(e).every(([x, y]) => sides(E, x, y) < 2)); if (safe.length) return pick(safe);
        let best = null, bv = 1e9;
        for (const e of shuf(free)) { const C = E.slice(); C[e] = 1; let gave = 0, go = true; while (go) { go = false; for (let f = 0; f < NE; f++) if (!C[f] && edgeBoxes(f).some(([x, y]) => sides(C, x, y) === 3)) { C[f] = 1; gave += edgeBoxes(f).filter(([x, y]) => sides(C, x, y) === 4).length; go = true; } } if (gave < bv) { bv = gave; best = e; } }
        return best;
      },
      edgeAt(p) {
        const cs = this.cs, gx = (p[0] - this.bx) / cs, gy = (p[1] - this.by) / cs; let best = -1, bd = 0.42;
        for (let e = 0; e < NE; e++) { let mx, my; if (e < NH) { mx = e % B + 0.5; my = Math.floor(e / B); } else { const k = e - NH; mx = k % (B + 1); my = Math.floor(k / (B + 1)) + 0.5; } const d = Math.hypot(gx - mx, gy - my); if (d < bd && !this.E[e]) { bd = d; best = e; } }
        return best;
      },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          if (this.mpTap(cv, e)) return; if (this.state !== 'run') return;
          const k = this.edgeAt(ptrPos(cv, e)); if (k < 0) return;
          if (this.net) { this.mpLocal({ e: k }); return; }
          if (this.turn === 0 && !this.wait) this.play(k, 0);
        });
      },
      endSolo() { const a = this.cnt(0), b = this.cnt(1); this.state = 'dead'; this.dead = 0; if (a > b) { this.wins++; QG.save(KEY, this.wins); this.score = this.wins; this.msg = 'You win ' + a + '-' + b + '!'; JING('win'); } else { this.msg = (a === b ? 'Tie ' : 'Computer wins ') + a + '-' + b + '.'; this.score = this.wins; JING('over'); } },
      tick(dt) {
        this.decay(dt); this.pop.forEach(p => p.t += dt); this.pop = this.pop.filter(p => p.t < 0.6);
        if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) { this.wait = 0; if (this.over) { if (this.net) { const a = this.cnt(0), b = this.cnt(1); this.mpOver(a === b ? -1 : a > b ? 0 : 1, a === b ? 'Tie ' + a + '-' + b + '.' : ''); } else this.endSolo(); } else if (!this.net && this.turn === 1) { const e = this.ai(); if (e != null) this.play(e, 1); } } }
      },
      mpTurnSide() { return this.turn; },
      mpDo(m, side) { return !!m && this.play(m.e | 0, side); },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, cs = this.cs, bx = this.bx, by = this.by, N = this.net, me = N && N.side >= 0 ? N.side : 0;
        const nm = s => !N ? (s === 0 ? 'You' : 'Computer') : N.side === s ? 'You' : String(N.names[s] || '?').slice(0, 10), F = s => QG.F(s, '"Caveat",cursive', 700);
        c.strokeStyle = 'rgba(226,54,43,.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(28, -this.oy); c.lineTo(28, h + 200); c.stroke();
        QG.T(c, 'Box Claim', w / 2, 34, F(34), '#2a3b5c');
        [0, 1].forEach(s => { const x = w / 2 + (s ? 70 : -70), act = this.turn === s && !this.over && this.state === 'run'; QG.T(c, nm(s), x, 72, F(20), act ? PC[s] : 'rgba(42,59,92,.5)'); QG.T(c, String(this.cnt(s)), x, 98, F(26), PC[s]); if (act) { c.strokeStyle = PC[s]; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 26, 84); c.quadraticCurveTo(x, 88, x + 26, 83); c.stroke(); } });
        for (let i = 0; i < B * B; i++) { const s = this.O[i]; if (s < 0) continue; const x = bx + (i % B) * cs, y = by + Math.floor(i / B) * cs, pp = this.pop.find(p => p.x === i % B && p.y === Math.floor(i / B)), k = pp ? 0.6 + pp.t / 1.5 : 1; c.fillStyle = PC[s]; c.globalAlpha = 0.28; c.fillRect(x + cs * (1 - k) / 2 + 4, y + cs * (1 - k) / 2 + 4, cs * k - 8, cs * k - 8); c.globalAlpha = 1; QG.T(c, s === me ? (N ? 'me' : 'me') : (N ? 'them' : 'cpu'), x + cs / 2, y + cs / 2, F(cs * 0.32), PC[s]); }
        for (let e = 0; e < NE; e++) { if (!this.E[e]) continue; let x0, y0, x1, y1; if (e < NH) { x0 = bx + (e % B) * cs; y0 = by + Math.floor(e / B) * cs; x1 = x0 + cs; y1 = y0; } else { const k = e - NH; x0 = bx + (k % (B + 1)) * cs; y0 = by + Math.floor(k / (B + 1)) * cs; x1 = x0; y1 = y0 + cs; } c.strokeStyle = PC[this.E[e] - 1]; c.lineWidth = e === this.last ? 5 : 3.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0 + 3, y0 + 1); c.quadraticCurveTo((x0 + x1) / 2 + (e % 3 - 1), (y0 + y1) / 2 + (e % 2 ? 1.5 : -1.5), x1 - 2, y1 - 1); c.stroke(); }
        c.fillStyle = '#2a3b5c'; for (let y = 0; y <= B; y++) for (let x = 0; x <= B; x++) { c.beginPath(); c.arc(bx + x * cs, by + y * cs, 4.5, 0, TAU); c.fill(); }
        if (this.state === 'run' && !this.over) QG.T(c, N ? this.turnName() : this.turn === 0 ? 'your move' : 'thinking...', w / 2, by + cs * B + 36, F(20), 'rgba(42,59,92,.65)');
        else if (!N) QG.T(c, 'wins vs computer: ' + this.wins, w / 2, by + cs * B + 36, F(18), 'rgba(42,59,92,.5)');
        if (N) this.mpVeil(); else QG.veil1(this, 'Wins vs the computer: ' + this.wins); this.drawFbtn(c);
      }
    }, MIX, turnMP('dots', 'Box Claim'));
  }
  skin('boxclaim', { bg: ['#fbfaf4', '#f1efe4'], pat: 'grid', patc: 'rgba(60,110,200,.12)', fg: '#2a3b5c', dim: '#6b7a99', panel: '#ffffff', pfg: '#2a3b5c', line: '#2a3b5c', lw: 2, r: 4, sketch: true, pal: ['#ff6b5b', '#2bb5a8', '#2a3b5c', '#ffd166'], good: '#2bb5a8', bad: '#ff6b5b', font: '"Caveat",cursive', fw: 700, fs: 1.35, mono: '"Caveat",cursive', mw: 700, ms: 1.35, veil: 'rgba(251,250,244,.8)', vfg: '#2a3b5c', slide: '#f1efe4', sbgc: '#f1efe4', sfg: '#2a3b5c', sdim: '#6b7a99', stag: '#ff6b5b', tsize: 34, tfw: 700, tls: '0', frame: '' });
  NEW_SLIDES.push(mk(makeDots(SKINS.boxclaim), 'Box Claim', SKINS.boxclaim, 'The back-of-the-notebook game. Draw lines between dots, close a box to claim it and go again. Play the computer or send a friend a lobby code.', '#dotsandboxes #2player #notebook', 8.8e9, 2.2e9, 1.4e9, 'dots'));

