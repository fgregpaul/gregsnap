  /* ===== Pawn Party: the classic race-home dice board game (inspired by Ludo King). Vs 3 computers, or 1v1 with a friend (turnMP) ===== */
  function makeLudo(sk) {
    const KEY = 'pawnparty', NAMES = ['Red', 'Green', 'Yellow', 'Blue'];
    const COL = [['#ef3b3b', '#b81f1f', '#ffd9d6'], ['#25b05a', '#16803e', '#d3f5df'], ['#f7c21b', '#c79300', '#fff1c2'], ['#2d7cf0', '#1a56b3', '#d6e6ff']];
    const RC = []; /* main track: 52 cells as [x, y] */
    { const seg = (a, b, fix, isRow) => { const st = a < b ? 1 : -1; for (let i = a; i !== b + st; i += st) RC.push(isRow ? [i, fix] : [fix, i]); };
      seg(1, 5, 6, true); seg(5, 0, 6, false); RC.push([7, 0], [8, 0]); seg(1, 5, 8, false); seg(9, 14, 6, true); RC.push([14, 7], [14, 8]); seg(13, 9, 8, true); seg(9, 14, 8, false); RC.push([7, 14], [6, 14]); seg(13, 9, 6, false); seg(5, 0, 8, true); RC.push([0, 7], [0, 6]); }
    const HOME = [0, 1, 2, 3].map(c => [1, 2, 3, 4, 5].map(k => c === 0 ? [k, 7] : c === 1 ? [7, k] : c === 2 ? [14 - k, 7] : [7, 14 - k]));
    const BASE = [[3, 3], [12, 3], [12, 12], [3, 12]];
    const SAFE = new Set([0, 8, 13, 21, 26, 34, 39, 47]);
    const absOf = (c, p) => (p + 13 * c) % 52;
    return Object.assign({
      sk, title: 'Pawn Party', how: 'Roll a 6 to bring a pawn out. Race all four pawns around the board and home. Land on someone to send them back to base.', fsAspect: 0.66, noVeil: true,
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      P: [], cols: [0, 1, 2, 3], cur: 0, dv: 0, roll: 0, phase: 'roll', sixes: 0, anim: null, wait: 0, over: false, wins: QG.load(KEY, 0), face: 1, legal: [], fin: [],
      geom() { const w = this.w, h = this.h; this.cs = Math.floor(Math.min((w - 16) / 15, (h - 190) / 15)); this.bx = Math.round((w - this.cs * 15) / 2); this.by = Math.round(70 + Math.max(0, (h - 190 - this.cs * 15) / 2)); const ds = Math.min(70, this.cs * 2.6); this.die = { x: w / 2 - ds / 2, y: this.by + this.cs * 15 + 18, w: ds, h: ds }; },
      layout() { this.geom(); },
      reset() { this.geom(); this.cols = this.net ? [0, 2] : [0, 1, 2, 3]; this.P = [0, 1, 2, 3].map(() => [-1, -1, -1, -1]); this.cur = 0; this.dv = 0; this.roll = 0; this.phase = 'roll'; this.sixes = 0; this.anim = null; this.wait = 0.4; this.over = false; this.legal = []; this.fin = []; this.state = 'ready'; },
      enter() { if (this.net) return; if (this.state !== 'run') this.reset(); },
      myCol() { return this.net ? (this.net.side === 1 ? 2 : 0) : 0; },
      isHuman(c) { return this.net ? true : c === 0; },
      cell(c, p, k) { if (p < 0) { const b = BASE[c], o = [[-1, -1], [1, -1], [-1, 1], [1, 1]][k]; return [b[0] + o[0] * 1.15 - 0.5 + 0.5, b[1] + o[1] * 1.15 - 0.5 + 0.5]; } if (p <= 50) { const r = RC[absOf(c, p)]; return [r[0] + 0.5, r[1] + 0.5]; } if (p <= 55) { const r = HOME[c][p - 51]; return [r[0] + 0.5, r[1] + 0.5]; } const o = [[-0.9, 0], [0, -0.9], [0.9, 0], [0, 0.9]][c]; return [7.5 + o[0] + (k - 1.5) * 0.18 * (c % 2), 7.5 + o[1] + (k - 1.5) * 0.18 * (1 - c % 2)]; },
      legalMoves(c, d) { const out = []; this.P[c].forEach((p, k) => { if (p < 0) { if (d === 6) out.push(k); } else if (p < 56 && p + d <= 56) out.push(k); }); return out; },
      apply(c, d, k) {
        /* returns true if the same player goes again */
        let extra = d === 6;
        if (k < 0) { if (d === 6) { this.sixes++; if (this.sixes >= 3) extra = false; } return extra && this.sixes < 3; }
        const from = this.P[c][k], to = from < 0 ? 0 : from + d, path = [];
        if (from < 0) path.push(0); else for (let s = from + 1; s <= to; s++) path.push(s);
        this.P[c][k] = to; let cap = 0;
        const capd = []; if (to <= 50) { const a = absOf(c, to); if (!SAFE.has(a)) this.cols.forEach(o => { if (o === c) return; this.P[o].forEach((q, j) => { if (q >= 0 && q <= 50 && absOf(o, q) === a) { capd.push({ o, j, q }); this.P[o][j] = -1; cap++; } }); }); }
        if (to === 56) extra = true; if (cap) extra = true;
        this.anim = { c, k, from, path, i: 0, t: 0, cap, capd, home: to === 56 };
        if (d === 6) this.sixes++; if (this.sixes >= 3) extra = false;
        return extra;
      },
      doTurn(c, d, k) {
        const again = this.apply(c, d, k); this.dv = d; this.face = d;
        if (this.P[c].every(p => p === 56)) { this.over = true; this.winner = c; }
        if (!again) { this.sixes = 0; const i = this.cols.indexOf(c); this.cur = this.cols[(i + 1) % this.cols.length]; } else if (d !== 6) this.sixes = 0;
        this.phase = 'roll'; this.legal = []; this.wait = this.anim ? 0 : 0.6;
        return true;
      },
      startRoll() { if (this.phase !== 'roll' || this.anim || this.wait > 0 || this.over || this.state !== 'run') return; this.phase = 'rolling'; this.roll = 0.55; sfx(300, 0.05, 0.04, 'square'); },
      finishRoll() {
        const c = this.cur, d = 1 + Math.floor(Math.random() * 6); this.dv = d; this.face = d; sfx(520, 0.05, 0.05, 'triangle');
        const L = this.legalMoves(c, d);
        if (!this.isHuman(c) || L.length <= 1 || L.every(k => this.P[c][k] === this.P[c][L[0]])) { this.phase = 'pick'; this.legal = L; this.autoT = this.isHuman(c) ? (L.length ? 0.35 : 0.9) : 0.5; this.autoK = L.length ? (this.isHuman(c) ? L[0] : this.ai(c, d, L)) : -1; }
        else { this.phase = 'pick'; this.legal = L; this.autoT = 0; }
      },
      commit(k) { const c = this.cur, d = this.dv; if (this.net) this.mpLocal({ d, k }); else this.doTurn(c, d, k); },
      ai(c, d, L) {
        let best = L[0], bs = -1e9;
        for (const k of L) {
          const p = this.P[c][k], to = p < 0 ? 0 : p + d; let s = Math.random() * 4;
          if (p < 0) s += 30; if (to === 56) s += 45; if (to > 50 && p <= 50) s += 25;
          if (to <= 50) { const a = absOf(c, to); if (SAFE.has(a)) s += 12; else this.cols.forEach(o => { if (o === c) return; this.P[o].forEach(q => { if (q >= 0 && q <= 50) { const qa = absOf(o, q); if (qa === a) s += 55; const behind = (a - qa + 52) % 52; if (behind >= 1 && behind <= 6) s -= 14; } }); }); }
          if (p >= 0 && p <= 50) { const a = absOf(c, p); this.cols.forEach(o => { if (o === c) return; this.P[o].forEach(q => { if (q >= 0 && q <= 50) { const behind = (a - absOf(o, q) + 52) % 52; if (behind >= 1 && behind <= 6 && !SAFE.has(a)) s += 16; } }); }); s += p * 0.15; }
          if (s > bs) { bs = s; best = k; }
        }
        return best;
      },
      pawnAt(p) {
        const c = this.cur; let best = -1, bd = 1e9;
        for (const k of this.legal) { const q = this.cell(c, this.P[c][k], k), x = this.bx + q[0] * this.cs, y = this.by + q[1] * this.cs, d = Math.hypot(p[0] - x, p[1] - y); if (d < bd && d < this.cs * 1.1) { bd = d; best = k; } }
        return best;
      },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          if (this.mpTap(cv, e)) return; if (this.state !== 'run') return; const p = ptrPos(cv, e), c = this.cur;
          if (!this.isHuman(c) || (this.net && c !== this.myCol())) return;
          if (this.phase === 'roll') { if (QG.hit(this.die, p) || (p[1] > this.by + this.cs * 15)) this.startRoll(); else { const k = this.pawnAt(p); if (k < 0 && QG.hit({ x: this.bx, y: this.by, w: this.cs * 15, h: this.cs * 15 }, p)) this.startRoll(); } return; }
          if (this.phase === 'pick' && !this.autoT) { const k = this.pawnAt(p); if (k >= 0) { this.commit(k); } }
        });
      },
      key(e) { if (e.type !== 'keydown') return false; if (e.code === 'Space' || e.code === 'Enter') { if (this.state === 'run' && this.isHuman(this.cur) && (!this.net || this.cur === this.myCol())) { if (this.phase === 'roll') this.startRoll(); else if (this.phase === 'pick' && !this.autoT && this.legal.length) this.commit(this.legal[0]); } return true; } const n = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3 }[e.code]; if (n != null && this.phase === 'pick' && this.legal.includes(n) && this.isHuman(this.cur)) { this.commit(n); return true; } return false; },
      tick(dt) {
        this.decay(dt); this.tt = (this.tt || 0) + dt; if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        const A = this.anim;
        if (A) { A.t += dt; while (A.t > 0.13 && A.i < A.path.length) { A.t -= 0.13; A.i++; sfx(600 + A.i * 30, 0.025, 0.03, 'sine'); } if (A.i >= A.path.length && A.t > 0.15) { if (A.cap) { this.shake = 0.5; sfx(180, 0.2, 0.06, 'sawtooth'); buzz(30); this.floats.push({ t: 'GOT ONE!', x: this.w / 2, y: this.by + this.cs * 7.5, age: 0, c: 'good' }); } if (A.home) { sfx(880, 0.15, 0.05, 'sine'); this.floats.push({ t: 'HOME!', x: this.w / 2, y: this.by + this.cs * 7.5, age: 0, c: 'good' }); } this.anim = null; this.wait = 0.35; } return; }
        if (this.over) { this.wait -= dt; if (this.wait <= 0) this.end(); return; }
        if (this.wait > 0) { this.wait -= dt; return; }
        if (this.phase === 'rolling') { this.roll -= dt; this.face = 1 + Math.floor((this.tt * 18) % 6); if (this.roll <= 0) this.finishRoll(); return; }
        if (this.phase === 'pick' && this.autoT) { this.autoT -= dt; if (this.autoT <= 0) { this.autoT = 0; if (!this.net || this.cur === this.myCol()) this.commit(this.autoK); } return; }
        if (this.phase === 'roll' && !this.isHuman(this.cur)) this.startRoll();
      },
      end() {
        if (this.state !== 'run') return; const wc = this.winner;
        if (this.net) { this.mpOver(wc === 0 ? 0 : 1, ''); return; }
        this.state = 'dead'; this.dead = 0; if (wc === 0) { this.wins++; QG.save(KEY, this.wins); this.msg = 'You win!'; JING('win'); } else { this.msg = NAMES[wc] + ' wins.'; JING('over'); } this.score = this.wins;
      },
      mpTurnSide() { return this.cur === 0 ? 0 : 1; },
      mpDo(m, side) {
        if (!m || this.over || this.anim) return false; const c = side === 0 ? 0 : 2; if (c !== this.cur) return false;
        const d = m.d | 0, k = m.k | 0; if (d < 1 || d > 6) return false; const L = this.legalMoves(c, d); if (k >= 0 ? !L.includes(k) : L.length) return false;
        return this.doTurn(c, d, k);
      },
      pawn(c, x, y, s, hi) {
        const C = COL[c], g = this.ctx;
        g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x, y + s * 0.38, s * 0.32, s * 0.12, 0, 0, TAU); g.fill();
        if (hi) { g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, s * (0.55 + 0.06 * Math.sin(this.tt * 8)), 0, TAU); g.stroke(); }
        g.fillStyle = C[1]; g.beginPath(); g.moveTo(x - s * 0.32, y + s * 0.36); g.quadraticCurveTo(x, y - s * 0.2, x + s * 0.32, y + s * 0.36); g.closePath(); g.fill();
        g.fillStyle = C[0]; g.beginPath(); g.arc(x, y - s * 0.12, s * 0.28, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = Math.max(1.5, s * 0.07); g.stroke();
        g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(x - s * 0.09, y - s * 0.22, s * 0.08, 0, TAU); g.fill();
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, cs = this.cs, bx = this.bx, by = this.by, N = this.net, F = s => QG.F(s, '"Baloo 2","Fredoka",sans-serif', 800);
        const X = x => bx + x * cs, Y = y => by + y * cs;
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 5, 0);
        QG.rr(c, bx - 8, by - 8, cs * 15 + 16, cs * 15 + 16, 14); c.fillStyle = '#5b3a8c'; c.fill();
        c.fillStyle = '#ffffff'; c.fillRect(bx, by, cs * 15, cs * 15);
        BASE.forEach((b, i) => { const x0 = i === 1 || i === 2 ? 9 : 0, y0 = i >= 2 ? 9 : 0; c.fillStyle = COL[i][0]; c.fillRect(X(x0), Y(y0), cs * 6, cs * 6); QG.rr(c, X(x0 + 0.9), Y(y0 + 0.9), cs * 4.2, cs * 4.2, cs * 0.6); c.fillStyle = '#fff'; c.fill(); for (let k = 0; k < 4; k++) { const q = this.cell(i, -1, k); c.fillStyle = COL[i][2]; c.beginPath(); c.arc(X(q[0]), Y(q[1]), cs * 0.62, 0, TAU); c.fill(); c.strokeStyle = COL[i][0]; c.lineWidth = 2; c.stroke(); } });
        c.strokeStyle = 'rgba(60,40,90,.35)'; c.lineWidth = 1;
        RC.forEach(([x, y], i) => { let f = '#fff'; [0, 13, 26, 39].forEach((s, ci) => { if (i === s) f = COL[ci][0]; }); c.fillStyle = f; c.fillRect(X(x), Y(y), cs, cs); c.strokeRect(X(x) + 0.5, Y(y) + 0.5, cs - 1, cs - 1); if (SAFE.has(i) && f === '#fff') { c.fillStyle = '#c7b8e0'; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? cs * 0.17 : cs * 0.38; c.lineTo(X(x + 0.5) + Math.cos(a) * r, Y(y + 0.5) + Math.sin(a) * r); } c.fill(); } });
        HOME.forEach((L, ci) => L.forEach(([x, y]) => { c.fillStyle = COL[ci][0]; c.fillRect(X(x), Y(y), cs, cs); c.strokeRect(X(x) + 0.5, Y(y) + 0.5, cs - 1, cs - 1); }));
        [[0, [6, 6], [6, 9]], [1, [6, 6], [9, 6]], [2, [9, 6], [9, 9]], [3, [6, 9], [9, 9]]].forEach(([ci, a, b]) => { c.fillStyle = COL[ci][0]; c.beginPath(); c.moveTo(X(a[0]), Y(a[1])); c.lineTo(X(b[0]), Y(b[1])); c.lineTo(X(7.5), Y(7.5)); c.closePath(); c.fill(); });
        /* pawns (sort so lower ones draw on top) */
        const items = [];
        this.cols.forEach(ci => this.P[ci].forEach((p, k) => {
          let q; const A = this.anim;
          if (A && A.c === ci && A.k === k) { q = this.cell(ci, A.i === 0 ? A.from : A.path[A.i - 1], k); if (A.i > 0 && A.i <= A.path.length) { const hop = Math.sin(Math.min(1, A.t / 0.13) * Math.PI) * 0.4 * (A.i < A.path.length || A.t < 0.13 ? 1 : 0); q = [q[0], q[1] - hop]; } }
          else { const cp = A && A.capd.find(z => z.o === ci && z.j === k); q = cp ? this.cell(ci, cp.q, k) : this.cell(ci, p, k); }
          items.push({ ci, k, q, hi: this.phase === 'pick' && !this.autoT && ci === this.cur && this.legal.includes(k) && this.isHuman(ci) && (!N || ci === this.myCol()) });
        }));
        const cnt = {}; items.forEach(it => { const key = Math.round(it.q[0] * 2) + ',' + Math.round(it.q[1] * 2); it.n = cnt[key] = (cnt[key] || 0) + 1; });
        items.sort((a, b) => a.q[1] - b.q[1]).forEach(it => { const off = (it.n - 1) * cs * 0.16; this.pawn(it.ci, X(it.q[0]) + off, Y(it.q[1]) - off, cs * 1.1, it.hi); });
        /* dice + turn */
        const d = this.die, cc = COL[this.cur], mine = this.isHuman(this.cur) && (!N || this.cur === this.myCol());
        QG.rr(c, d.x - 6, d.y - 6, d.w + 12, d.h + 12, 18); c.fillStyle = cc[0]; c.fill();
        c.save(); c.translate(d.x + d.w / 2, d.y + d.h / 2); if (this.phase === 'rolling') c.rotate(Math.sin(this.tt * 30) * 0.3);
        QG.rr(c, -d.w / 2, -d.h / 2, d.w, d.h, 12); c.fillStyle = '#fff'; c.fill();
        const pip = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]][this.face || 1];
        c.fillStyle = '#2b2140'; pip.forEach(([px, py]) => { c.beginPath(); c.arc(px * d.w * 0.26, py * d.w * 0.26, d.w * 0.085, 0, TAU); c.fill(); });
        c.restore();
        const nm = ci => !N ? (ci === 0 ? 'You' : NAMES[ci]) : ci === this.myCol() ? 'You' : String(N.names[ci === 0 ? 0 : 1] || NAMES[ci]).slice(0, 10);
        if (this.state === 'run') QG.T(c, this.over ? '' : nm(this.cur) + (this.cur === this.myCol() || (!N && this.cur === 0) ? (this.phase === 'roll' ? ' - tap to roll' : this.phase === 'pick' && !this.autoT ? ' - pick a pawn' : '') : (this.phase === 'rolling' ? ' rolling...' : '\'s turn')), w / 2, d.y + d.h + 24, F(17), '#3b2a5c');
        QG.T(c, 'PAWN PARTY', w / 2, 32, F(26), '#5b3a8c');
        let hx = 12; this.cols.forEach(ci => { const home = this.P[ci].filter(p => p === 56).length; c.fillStyle = COL[ci][0]; c.beginPath(); c.arc(hx + 8, 56, 7, 0, TAU); c.fill(); QG.T(c, home + '/4', hx + 20, 57, F(13), '#3b2a5c', 'left'); hx += 58; });
        void mine; drawFloats(c, this); c.restore();
        if (N) this.mpVeil(); else if (this.state === 'ready') veil(c, w, h, 'Pawn Party', this.how); else if (this.state === 'dead') veil(c, w, h, this.msg || 'Game over.', 'Wins vs the computers: ' + this.wins);
        this.drawFbtn(c);
      }
    }, MIX, turnMP('ludo', 'Pawn Party'));
  }
  skin('pawnparty', { bg: ['#ffe7f3', '#e8dcff'], pat: 'dots', patc: 'rgba(91,58,140,.07)', fg: '#3b2a5c', dim: '#7a68a0', panel: '#ffffff', pfg: '#3b2a5c', line: '#5b3a8c', lw: 0, r: 16, soft: 14, shc: 'rgba(59,42,92,.25)', pal: ['#5b3a8c', '#ffffff', '#ef3b3b', '#f7c21b'], good: '#25b05a', bad: '#ef3b3b', font: '"Baloo 2","Fredoka",sans-serif', fw: 800, fs: 1, mono: '"Fredoka",sans-serif', mw: 600, ms: 1, veil: 'rgba(255,231,243,.8)', vfg: '#3b2a5c', slide: '#e8dcff', sbgc: '#e8dcff', sfg: '#3b2a5c', sdim: '#7a68a0', stag: '#5b3a8c', tsize: 28, tfw: 800, tls: '0', frame: '' });
  NEW_SLIDES.push(mk(makeLudo(SKINS.pawnparty), 'Pawn Party', SKINS.pawnparty, 'The dice board game everyone plays with their family. Roll a 6 to get out, race your four pawns around the board and send everyone else back to base. Play three computers, or a friend 1v1 online.', '#boardgame #dice #familygame #1v1', 24.1e9, 6.2e9, 4.4e9, 'ludo'));

