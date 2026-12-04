  /* ===== Easy batch (Nov 2026): Flip Side (Reversi, turnMP), Four Ways (word groups), Jet Lab (jetpack runner) ===== */

  /* ----- Flip Side: reversi in a 70s board-game box. Vs the computer (3 levels) or a friend online (turnMP) ----- */
  function makeReversi(sk) {
    const KEY = 'flipside', D8 = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
    const W8 = [100, -20, 10, 5, 5, 10, -20, 100, -20, -50, -2, -2, -2, -2, -50, -20, 10, -2, 1, 1, 1, 1, -2, 10, 5, -2, 1, 0, 0, 1, -2, 5, 5, -2, 1, 0, 0, 1, -2, 5, 10, -2, 1, 1, 1, 1, -2, 10, -20, -50, -2, -2, -2, -2, -50, -20, 100, -20, 10, 5, 5, 10, -20, 100];
    const PC = [['#4a3326', '#2b1d16', '#120a06'], ['#fffaf0', '#f3e4c6', '#b9a27a']];
    const flips = (b, i, s) => {
      if (b[i] >= 0) return []; const out = [], x0 = i % 8, y0 = i >> 3;
      for (const [dx, dy] of D8) {
        const run = []; let x = x0 + dx, y = y0 + dy;
        while (x >= 0 && x < 8 && y >= 0 && y < 8 && b[y * 8 + x] === 1 - s) { run.push(y * 8 + x); x += dx; y += dy; }
        if (run.length && x >= 0 && x < 8 && y >= 0 && y < 8 && b[y * 8 + x] === s) out.push(...run);
      }
      return out;
    };
    const moves = (b, s) => { const m = []; for (let i = 0; i < 64; i++) if (b[i] < 0 && flips(b, i, s).length) m.push(i); return m; };
    const apply = (b, i, s) => { const c = b.slice(); flips(b, i, s).forEach(k => c[k] = s); c[i] = s; return c; };
    const count = (b, s) => { let n = 0; for (let i = 0; i < 64; i++) if (b[i] === s) n++; return n; };
    /* score from the computer's (side 1) point of view */
    const evalB = b => { let s = 0; for (let i = 0; i < 64; i++) if (b[i] === 1) s += W8[i]; else if (b[i] === 0) s -= W8[i]; return s + (moves(b, 1).length - moves(b, 0).length) * 6; };
    const search = (b, s, d, al, be) => {
      const ms = moves(b, s);
      if (!ms.length) { if (!moves(b, 1 - s).length) return [(count(b, 1) - count(b, 0)) * 1000, -1]; return d ? [search(b, 1 - s, d - 1, al, be)[0], -1] : [evalB(b), -1]; }
      if (!d) return [evalB(b), -1];
      ms.sort((p, q) => W8[q] - W8[p]);
      let best = s ? -1e9 : 1e9, bm = ms[0];
      for (const m of ms) { const v = search(apply(b, m, s), 1 - s, d - 1, al, be)[0]; if (s ? v > best : v < best) { best = v; bm = m; } if (s) al = Math.max(al, v); else be = Math.min(be, v); if (al >= be) break; }
      return [best, bm];
    };
    const LV = ['EASY', 'NORMAL', 'HARD'], sv = QG.load(KEY, { wins: 0, lvl: 1 });
    function disc(c, x, y, r, s, sx) {
      const C = PC[s]; c.save(); c.translate(x, y); c.scale(Math.max(0.06, sx), 1);
      c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.arc(r * 0.08, r * 0.14, r, 0, TAU); c.fill();
      const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r); g.addColorStop(0, C[0]); g.addColorStop(0.7, C[1]); g.addColorStop(1, C[2]);
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
      c.strokeStyle = s ? 'rgba(120,90,50,.35)' : 'rgba(255,255,255,.08)'; c.lineWidth = r * 0.09; c.beginPath(); c.arc(0, 0, r * 0.68, 0, TAU); c.stroke();
      c.restore();
    }
    return Object.assign({
      sk, hold: true, title: 'Flip Side', how: 'Place a disc so a line of the other colour is trapped between two of yours. They all flip. Most discs at the end wins.', fsAspect: 0.72,
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      b: [], turn: 0, wait: 0, over: false, last: -1, ft: null, wins: sv.wins | 0, lvl: sv.lvl >= 0 && sv.lvl <= 2 ? sv.lvl | 0 : 1,
      geom() { const top = 132, foot = 120; this.cs = Math.floor(Math.min((this.w - 36) / 8, (this.h - top - foot) / 8, 66)); this.bx = Math.round((this.w - this.cs * 8) / 2); this.by = Math.round(top + Math.max(0, (this.h - top - foot - this.cs * 8) * 0.35)); },
      layout() { this.geom(); },
      reset() { this.geom(); const b = new Array(64).fill(-1); b[27] = 1; b[36] = 1; b[28] = 0; b[35] = 0; this.b = b; this.turn = 0; this.wait = 0; this.over = false; this.last = -1; this.ft = new Float32Array(64).fill(9); this.state = 'ready'; },
      enter() { if (this.net) return; if (this.state !== 'run') this.reset(); },
      saveS() { QG.save(KEY, { wins: this.wins, lvl: this.lvl }); },
      mySide() { return this.net ? this.net.side : 0; },
      who(s) { const N = this.net; return !N ? (s === 0 ? 'You' : 'Computer') : N.side === s ? 'You' : String(N.names[s] || '?').slice(0, 10); },
      cnt(s) { return count(this.b, s); },
      play(i, side) {
        if (this.over || side !== this.turn || i < 0 || i > 63 || (i | 0) !== i) return false;
        const f = flips(this.b, i, side); if (!f.length) return false;
        this.b[i] = side; this.ft[i] = 9; f.forEach(k => { this.b[k] = side; const dx = (k % 8) - (i % 8), dy = (k >> 3) - (i >> 3); this.ft[k] = -Math.max(Math.abs(dx), Math.abs(dy)) * 0.06; });
        this.last = i; sfx(side ? 430 : 330, 0.05, 0.05, 'triangle'); buzz(8);
        if (f.length >= 5) { this.shake = 0.25; sfx(680, 0.09, 0.04, 'sine'); this.floats.push({ t: '+' + f.length, x: this.bx + (i % 8 + 0.5) * this.cs, y: this.by + ((i >> 3) + 0.2) * this.cs, age: 0, c: 'good' }); }
        const o = 1 - side;
        if (moves(this.b, o).length) this.turn = o;
        else if (moves(this.b, side).length) { this.turn = side; this.floats.push({ t: (o === this.mySide() ? 'No moves, you pass' : this.who(o) + ' passes'), x: this.w / 2, y: this.by + this.cs * 4, age: 0, c: 'bad' }); }
        else { this.over = true; this.wait = 1.0; }
        if (!this.over && !this.net && this.turn === 1) this.wait = 0.55;
        return true;
      },
      ai() { const ms = moves(this.b, 1); if (!ms.length) return -1; if (this.lvl === 0 && Math.random() < 0.4) return pick(ms); const r = search(this.b, 1, [1, 3, 5][this.lvl], -1e9, 1e9); return r[1] >= 0 ? r[1] : pick(ms); },
      end() {
        const a = this.cnt(0), c = this.cnt(1);
        if (this.net) { this.mpOver(a === c ? -1 : a > c ? 0 : 1, a === c ? 'Tie ' + a + '-' + c + '.' : Math.max(a, c) + '-' + Math.min(a, c)); return; }
        this.state = 'dead'; this.dead = 0;
        if (a > c) { this.wins++; this.msg = 'You win ' + a + '-' + c + '!'; JING('win'); } else { this.msg = a === c ? 'Tie ' + a + '-' + c + '.' : 'Computer wins ' + c + '-' + a + '.'; JING('over'); }
        this.score = this.wins; this.saveS();
      },
      pill(k) { const pw = Math.min(88, (this.w - 50) / 3); return { x: this.w / 2 - pw * 1.5 + k * pw + 3, y: 76, w: pw - 6, h: 32 }; },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          const p = ptrPos(cv, e);
          if (!this.net && (this.state === 'ready' || this.state === 'dead')) for (let k = 0; k < 3; k++) if (QG.hit(this.pill(k), p)) { this.lvl = k; this.saveS(); sfx(520, 0.03, 0.03, 'sine'); return; }
          if (this.mpTap(cv, e)) return; if (this.state !== 'run') return;
          const x = Math.floor((p[0] - this.bx) / this.cs), y = Math.floor((p[1] - this.by) / this.cs); if (x < 0 || x > 7 || y < 0 || y > 7) return;
          const i = y * 8 + x;
          if (this.net) { if (!this.mpLocal({ i })) sfx(160, 0.04, 0.03, 'square'); return; }
          if (this.turn === 0 && !this.wait && !this.over) { if (!this.play(i, 0)) sfx(160, 0.04, 0.03, 'square'); }
        });
      },
      tick(dt) {
        this.decay(dt); if (this.ft) for (let i = 0; i < 64; i++) if (this.ft[i] < 9) this.ft[i] += dt;
        if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) { this.wait = 0; if (this.over) this.end(); else if (!this.net && this.turn === 1) { const m = this.ai(); if (m >= 0) this.play(m, 1); } } }
      },
      mpTurnSide() { return this.turn; },
      mpDo(m, side) { return !!m && this.play(m.i | 0, side); },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, cs = this.cs, bx = this.bx, by = this.by, N = this.net, me = this.mySide();
        const SH = s => QG.F(s, 'Shrikhand,serif'), RG = s => QG.F(s, 'Righteous,sans-serif');
        // sunburst rays behind everything
        c.save(); c.globalAlpha = 0.12; c.fillStyle = '#fff1c9'; const ox = w / 2, oy = by + cs * 4;
        for (let k = 0; k < 18; k++) { const a = k * TAU / 18 + this.dead * 0; c.beginPath(); c.moveTo(ox, oy); c.arc(ox, oy, Math.max(w, h) * 1.2, a, a + TAU / 36); c.closePath(); c.fill(); } c.restore();
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 6, rand(-1, 1) * this.shake * 6);
        QG.T(c, 'Flip Side', w / 2 + 2, 42, SH(36), 'rgba(58,29,14,.35)'); QG.T(c, 'Flip Side', w / 2, 40, SH(36), '#fff4e0');
        if (N || this.state === 'run') [0, 1].forEach(s => {
          const x = w / 2 + (s ? 74 : -74), y = 92, act = this.state === 'run' && !this.over && this.turn === s;
          QG.rr(c, x - 62, y - 22, 124, 44, 22); c.fillStyle = act ? '#fff4e0' : 'rgba(255,244,224,.35)'; c.fill();
          if (act) { c.strokeStyle = '#3a1d0e'; c.lineWidth = 2.5; c.stroke(); }
          disc(c, x - 40, y, 12, s, 1);
          QG.T(c, String(this.b.length ? this.cnt(s) : 2), x - 12, y + 1, RG(22), '#3a1d0e', 'left');
          QG.T(c, this.who(s), x + 34, y + 1, RG(11), 'rgba(58,29,14,.75)', 'center');
        });
        // wood rim + felt
        const p = Math.max(8, cs * 0.22);
        c.fillStyle = 'rgba(58,29,14,.35)'; QG.rr(c, bx - p + 4, by - p + 7, cs * 8 + p * 2, cs * 8 + p * 2, 16); c.fill();
        let g = c.createLinearGradient(bx, by - p, bx + cs * 8, by + cs * 8 + p); g.addColorStop(0, '#a5622f'); g.addColorStop(0.5, '#7b4220'); g.addColorStop(1, '#5e3015'); c.fillStyle = g; QG.rr(c, bx - p, by - p, cs * 8 + p * 2, cs * 8 + p * 2, 16); c.fill();
        c.strokeStyle = 'rgba(255,220,170,.25)'; c.lineWidth = 1.5; QG.rr(c, bx - p + 2, by - p + 2, cs * 8 + p * 2 - 4, cs * 8 + p * 2 - 4, 14); c.stroke();
        g = c.createRadialGradient(bx + cs * 3, by + cs * 3, cs, bx + cs * 4, by + cs * 4, cs * 7); g.addColorStop(0, '#2c8a83'); g.addColorStop(1, '#1b5f5a'); c.fillStyle = g; c.fillRect(bx, by, cs * 8, cs * 8);
        c.strokeStyle = 'rgba(8,40,38,.6)'; c.lineWidth = 1.5; c.beginPath(); for (let k = 0; k <= 8; k++) { c.moveTo(bx + k * cs, by); c.lineTo(bx + k * cs, by + cs * 8); c.moveTo(bx, by + k * cs); c.lineTo(bx + cs * 8, by + k * cs); } c.stroke();
        c.fillStyle = 'rgba(8,40,38,.8)'; [[2, 2], [6, 2], [2, 6], [6, 6]].forEach(([x, y]) => { c.beginPath(); c.arc(bx + x * cs, by + y * cs, Math.max(2.5, cs * 0.06), 0, TAU); c.fill(); });
        // legal-move hints for whoever is moving here
        const myTurn = this.state === 'run' && !this.over && !this.wait && this.turn === me && (!N || N.side >= 0);
        if (myTurn) { c.fillStyle = 'rgba(255,244,224,.28)'; moves(this.b, me).forEach(i => { c.beginPath(); c.arc(bx + (i % 8 + 0.5) * cs, by + ((i >> 3) + 0.5) * cs, cs * 0.14, 0, TAU); c.fill(); }); }
        for (let i = 0; i < 64; i++) {
          const s = this.b[i]; if (s < 0) continue; const t = this.ft[i], x = bx + (i % 8 + 0.5) * cs, y = by + ((i >> 3) + 0.5) * cs, r = cs * 0.4;
          if (t >= 0.32) disc(c, x, y, r, s, 1); else if (t < 0) disc(c, x, y, r, 1 - s, 1);
          else { const k = t / 0.32; disc(c, x, y - Math.sin(k * Math.PI) * cs * 0.18, r, k < 0.5 ? 1 - s : s, Math.abs(Math.cos(k * Math.PI))); }
        }
        if (this.last >= 0) { c.fillStyle = '#ff8a3d'; c.beginPath(); c.arc(bx + (this.last % 8 + 0.5) * cs, by + ((this.last >> 3) + 0.5) * cs, cs * 0.08, 0, TAU); c.fill(); }
        const sy = by + cs * 8 + p + 28;
        if (this.state === 'run' && !this.over) QG.T(c, N ? this.turnName() : this.turn === 0 ? 'your move' : 'thinking...', w / 2, sy, RG(17), '#fff4e0');
        drawFloats(c, this); c.restore();
        if (N) this.mpVeil(); else QG.veil1(this, 'Wins vs the computer: ' + this.wins); this.drawFbtn(c);
        if (!N && (this.state === 'ready' || this.state === 'dead')) for (let k = 0; k < 3; k++) { const b = this.pill(k), on = this.lvl === k; QG.btn(c, b, LV[k], { fill: on ? '#3a1d0e' : 'rgba(255,244,224,.55)', fg: on ? '#fff4e0' : '#3a1d0e', font: RG(13), r: 16 }); }
      }
    }, MIX, turnMP('reversi', 'Flip Side'));
  }
  skin('flipside', { bg: ['#f2a03d', '#d9572b'], pat: 'speck', patc: 'rgba(90,40,10,.07)', fg: '#3a1d0e', dim: '#7a4424', panel: '#fff4e0', pfg: '#3a1d0e', line: '#3a1d0e', lw: 0, r: 18, pal: ['#1f6f6b', '#f6ead2', '#3a1d0e', '#ffd166'], good: '#fff4e0', bad: '#3a1d0e', font: 'Shrikhand,serif', fw: 400, fs: 1, mono: 'Righteous,sans-serif', mw: 400, ms: 1, veil: 'rgba(226,120,52,.78)', vfg: '#fff4e0', slide: '#d9572b', sbgc: '#d9572b', sfg: '#fff4e0', sdim: '#ffe0b8', stag: '#fff4e0', tsize: 32, tfw: 400, tls: '0', frame: '' });
  NEW_SLIDES.push(mk(makeReversi(SKINS.flipside), 'Flip Side', SKINS.flipside, 'The classic flipping-disc board game in a groovy 70s box. Trap a line and watch it flip. Easy, normal or hard computer, or send a friend a lobby code.', '#reversi #boardgame #2player', 11.2e9, 2.6e9, 1.7e9, 'reversi'));

