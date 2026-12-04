  /* ===== Five Dice: roll five dice, fill the score sheet (inspired by classic dice-poker games), vs the computer or a friend (turnMP) ===== */
  function makeDice(sk) {
    const KEY = 'fivedice', CAT = ['Ones', 'Twos', 'Threes', 'Fours', 'Fives', 'Sixes', '3 of a kind', '4 of a kind', 'Full house', 'Sm. straight', 'Lg. straight', 'FIVER', 'Chance'];
    const cnt = d => { const c = [0, 0, 0, 0, 0, 0, 0]; d.forEach(v => c[v]++); return c; }, sum = d => d.reduce((a, b) => a + b, 0);
    const run = d => { const s = new Set(d); let best = 0, k = 0; for (let v = 1; v <= 6; v++) { if (s.has(v)) { k++; best = Math.max(best, k); } else k = 0; } return best; };
    const val = (d, k) => { const c = cnt(d); if (k < 6) return c[k + 1] * (k + 1); if (k === 6) return c.some(x => x >= 3) ? sum(d) : 0; if (k === 7) return c.some(x => x >= 4) ? sum(d) : 0; if (k === 8) return c.includes(3) && c.includes(2) ? 25 : 0; if (k === 9) return run(d) >= 4 ? 30 : 0; if (k === 10) return run(d) >= 5 ? 40 : 0; if (k === 11) return c.includes(5) ? 50 : 0; return sum(d); };
    const upper = s => s.slice(0, 6).reduce((a, b) => a + (b || 0), 0), total = s => s.reduce((a, b) => a + (b || 0), 0) + (upper(s) >= 63 ? 35 : 0);
    return Object.assign({
      sk, title: 'Five Dice', how: 'Roll up to 3 times a turn, tap dice to hold them, then tap a row to score. Fill all 13 rows. Highest total wins.', fsAspect: 0.66,
      state: 'ready', score: 0, best: QG.load(KEY, 0), dead: 0, shake: 0, flash: 0, floats: [],
      S: [], turn: 0, dice: [1, 2, 3, 4, 5], held: [0, 0, 0, 0, 0], rolls: 3, roll: 0, wait: 0, over: false, rb: null,
      geom() { const w = this.w, h = this.h; this.rh = Math.floor(Math.min(25, (h - 214) / 16)); this.sx = Math.max(8, w / 2 - 160); this.sw = Math.min(320, w - 16); this.ds = Math.floor(Math.min(54, (this.sw - 40) / 5)); this.dy = 12 + this.rh * 16 + 14; this.rb = { x: w / 2 - 80, y: this.dy + this.ds + 14, w: 160, h: 42 }; },
      layout() { this.geom(); },
      reset() { this.geom(); this.S = [new Array(13).fill(null), new Array(13).fill(null)]; this.turn = 0; this.newTurn(); this.over = false; this.wait = 0; this.state = 'ready'; },
      newTurn() { this.held = [0, 0, 0, 0, 0]; this.rolls = 3; this.dice = [1, 2, 3, 4, 5].map(() => 1 + ((Math.random() * 6) | 0)); this.roll = 0; this.fresh = true; },
      enter() { if (this.net) return; if (this.state !== 'run') this.reset(); },
      doRoll(d, side) {
        if (this.over || side !== this.turn || this.rolls <= 0 || !Array.isArray(d.v) || d.v.length !== 5 || !Array.isArray(d.h) || d.h.length !== 5) return false;
        if (this.fresh && d.h.some(x => x)) return false; for (let i = 0; i < 5; i++) { const v = d.v[i] | 0; if (v < 1 || v > 6) return false; if (d.h[i] && v !== this.dice[i]) return false; }
        this.dice = d.v.map(x => x | 0); this.held = d.h.map(x => x ? 1 : 0); this.rolls--; this.roll = 0.5; this.fresh = false; sfx(180, 0.06, 0.05, 'square'); setTimeout(() => sfx(240, 0.05, 0.04, 'square'), 70); return true;
      },
      doScore(k, side) {
        if (this.over || side !== this.turn || this.fresh || k < 0 || k > 12 || this.S[side][k] != null) return false;
        const v = val(this.dice, k); this.S[side][k] = v; sfx(v ? 660 : 200, 0.08, 0.04, v ? 'sine' : 'triangle'); if (k === 11 && v) { this.floats.push({ t: 'FIVER!', x: this.w / 2, y: this.dy, age: 0, c: 'good' }); JING('win'); }
        this.turn = 1 - this.turn; this.newTurn(); if (this.S.every(s => s.every(x => x != null))) { this.over = true; this.wait = 0.9; } else if (!this.net && this.turn === 1) this.wait = 0.7; return true;
      },
      act(m) { if (this.net) return this.mpLocal(m); return m.a === 'r' ? this.doRoll(m, 0) : this.doScore(m.k, 0); },
      myRoll() { return { a: 'r', v: this.dice.map((v, i) => this.held[i] && !this.fresh ? v : 1 + ((Math.random() * 6) | 0)), h: this.fresh ? [0, 0, 0, 0, 0] : this.held.slice() }; },
      cpuStep() {
        if (this.fresh) { this.doRoll(this.myRoll(), 1); return; }
        const S = this.S[1], c = cnt(this.dice), open = k => S[k] == null, d = this.dice;
        const ready = [11, 10, 8, 9].find(k => open(k) && val(d, k) > 0);
        if (this.rolls > 0 && ready == null) {
          let h = [0, 0, 0, 0, 0]; const r = run(d);
          if (r >= 3 && (open(9) || open(10))) { const seen = new Set(); let st = 1; for (let v = 1; v <= 4; v++) { let ok = 0; for (let k = v; k < v + 4; k++) if (d.includes(k)) ok++; if (ok >= 3) { st = v; break; } } d.forEach((v, i) => { if (v >= st && v < st + 4 && !seen.has(v)) { h[i] = 1; seen.add(v); } }); }
          else { let bv = 0, bn = 0; for (let v = 6; v >= 1; v--) if (c[v] > bn || (c[v] === bn && open(v - 1) && !open(bv - 1))) { bn = c[v]; bv = v; } if (bn >= 2 || open(bv - 1)) d.forEach((v, i) => { if (v === bv) h[i] = 1; }); }
          this.held = h; this.doRoll(this.myRoll(), 1); return;
        }
        let best = -1, bs = -1e9; for (let k = 0; k < 13; k++) { if (!open(k)) continue; let v = val(d, k); if (k < 6) v += (c[k + 1] >= 3 ? 10 : c[k + 1] * 2 - 5); if (k === 12) v -= 18; if (k === 6 || k === 7) v -= 6; if (val(d, k) === 0) v = -[3, 1, 0, 0, 0, 0, 0, 6, 2, 1, 4, 5, 8][k] - (k < 6 ? (k + 1) * 3 : 10); if (v > bs) { bs = v; best = k; } }
        this.doScore(best, 1);
      },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          if (this.mpTap(cv, e)) return; if (this.state !== 'run' || this.over) return; const p = ptrPos(cv, e), me = this.net ? this.net.side : 0; if (me < 0 || this.turn !== me || this.wait) return;
          if (QG.hit(this.rb, p)) { if (this.rolls > 0) this.act(this.myRoll()); return; }
          const ds = this.ds, x0 = this.w / 2 - (ds * 5 + 32) / 2; for (let i = 0; i < 5; i++) { if (QG.hit({ x: x0 + i * (ds + 8), y: this.dy, w: ds, h: ds }, p)) { if (!this.fresh && this.rolls > 0) { this.held[i] ^= 1; sfx(520, 0.03, 0.03); } return; } }
          const k = Math.floor((p[1] - 12 - this.rh) / this.rh); if (k >= 0 && k < 13 && p[0] > this.sx && p[0] < this.sx + this.sw) { const r = k < 6 ? k : k - 6 + 6; this.act({ a: 's', k: r }); }
        });
      },
      key(e) { if (e.type !== 'keydown') return false; const d = /^Digit([1-5])$/.exec(e.code); if (d && !this.fresh && this.rolls > 0) { this.held[+d[1] - 1] ^= 1; return true; } if (e.code === 'Space' || e.code === 'KeyR') { if (this.state === 'run' && this.rolls > 0 && this.turn === (this.net ? this.net.side : 0)) this.act(this.myRoll()); return true; } return false; },
      tick(dt) {
        this.decay(dt); this.roll = Math.max(0, this.roll - dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) { this.wait = 0; if (this.over) { const a = total(this.S[0]), b = total(this.S[1]); if (this.net) this.mpOver(a === b ? -1 : a > b ? 0 : 1, a + ' to ' + b); else { this.state = 'dead'; this.dead = 0; this.score = a; if (a > this.best) { this.best = a; QG.save(KEY, a); } this.msg = a > b ? 'You win ' + a + '-' + b + '!' : a === b ? 'Tie at ' + a + '.' : 'Computer wins ' + b + '-' + a + '.'; JING(a > b ? 'win' : 'over'); } } else if (!this.net && this.turn === 1) { this.cpuStep(); if (this.turn === 1 && !this.over) this.wait = 0.75; } } }
      },
      mpTurnSide() { return this.turn; },
      mpDo(m, side) { if (!m) return false; return m.a === 'r' ? this.doRoll(m, side) : m.a === 's' ? this.doScore(m.k | 0, side) : false; },
      die(c, x, y, s, v, held, a) {
        c.save(); c.translate(x + s / 2, y + s / 2); c.rotate(a || 0); QG.rr(c, -s / 2 + 2, -s / 2 + 4, s, s, s * 0.2); c.fillStyle = 'rgba(0,0,0,.25)'; c.fill();
        QG.rr(c, -s / 2, -s / 2, s, s, s * 0.2); c.fillStyle = held ? '#ffe28a' : '#fffdf6'; c.fill(); c.strokeStyle = held ? '#c0392b' : '#d8cfc0'; c.lineWidth = held ? 3 : 1.5; c.stroke();
        const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[v];
        c.fillStyle = v === 1 ? '#c0392b' : '#2b2118'; P.forEach(([px, py]) => { c.beginPath(); c.arc(px * s * 0.26, py * s * 0.26, s * 0.085, 0, TAU); c.fill(); }); c.restore();
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, N = this.net, me = N && N.side >= 0 ? N.side : 0, op = 1 - me, rh = this.rh, sx = this.sx, sw = this.sw, F = (s, wt) => QG.F(s, '"Rubik",sans-serif', wt || 600);
        const nm = s => !N ? (s === 0 ? 'You' : 'CPU') : N.side === s ? 'You' : String(N.names[s] || '?').slice(0, 7);
        QG.rr(c, sx, 10, sw, rh * 16 + 4, 10); c.fillStyle = '#fffdf6'; c.fill();
        const c1 = sx + sw - 110, c2 = sx + sw - 50, y0 = 12;
        QG.T(c, 'FIVE DICE', sx + 10, y0 + rh / 2, QG.F(Math.min(16, rh * 0.75), '"Shrikhand",serif'), '#c0392b', 'left'); QG.T(c, nm(me), c1, y0 + rh / 2, F(12, 700), this.turn === me ? '#c0392b' : '#8a7b66'); QG.T(c, nm(op), c2, y0 + rh / 2, F(12, 700), this.turn === op ? '#c0392b' : '#8a7b66');
        const myTurn = this.state === 'run' && this.turn === me && !this.fresh && !this.over;
        for (let k = 0; k < 13; k++) {
          const y = y0 + rh * (k + 1); if (k % 2 === 0) { c.fillStyle = 'rgba(192,57,43,.05)'; c.fillRect(sx, y, sw, rh); }
          if (k === 6) { c.fillStyle = '#e8dcc6'; c.fillRect(sx + 6, y, sw - 12, 1); }
          QG.T(c, CAT[k], sx + 10, y + rh / 2, F(Math.min(13, rh * 0.55), k === 11 ? 800 : 500), '#2b2118', 'left');
          [[me, c1], [op, c2]].forEach(([s, x]) => { const v = this.S[s] && this.S[s][k]; if (v != null) QG.T(c, String(v), x, y + rh / 2, F(Math.min(14, rh * 0.6), 700), '#2b2118'); else if (s === this.turn && !this.fresh && this.state === 'run' && (s === me || !N)) { const pv = val(this.dice, k); QG.T(c, String(pv), x, y + rh / 2, F(Math.min(13, rh * 0.55), 500), s === me && myTurn ? (pv ? '#2f9e44' : '#b8ab96') : 'rgba(138,123,102,.5)'); } });
        }
        const yb = y0 + rh * 14, yt = y0 + rh * 15; c.fillStyle = '#2b2118'; c.fillRect(sx + 6, yb, sw - 12, 1.5);
        QG.T(c, 'Bonus (63+ up top)', sx + 10, yb + rh / 2, F(Math.min(12, rh * 0.5), 500), '#8a7b66', 'left'); QG.T(c, 'TOTAL', sx + 10, yt + rh / 2, F(Math.min(14, rh * 0.6), 800), '#2b2118', 'left');
        [[me, c1], [op, c2]].forEach(([s, x]) => { if (!this.S[s]) return; const u = upper(this.S[s]); QG.T(c, u >= 63 ? '35' : u + '/63', x, yb + rh / 2, F(Math.min(11, rh * 0.5), 500), '#8a7b66'); QG.T(c, String(total(this.S[s])), x, yt + rh / 2, F(Math.min(15, rh * 0.62), 800), '#c0392b'); });
        const ds = this.ds, x0 = w / 2 - (ds * 5 + 32) / 2; this.dice.forEach((v, i) => { const shk = this.roll > 0 && !this.held[i] ? this.roll : 0; this.die(c, x0 + i * (ds + 8) + rand(-1, 1) * shk * 8, this.dy + rand(-1, 1) * shk * 8 - (this.held[i] && !this.fresh ? 4 : 0), ds, this.roll > 0.2 && !this.held[i] ? 1 + ((Math.random() * 6) | 0) : v, this.held[i] && !this.fresh, shk * rand(-1, 1)); });
        if (this.state === 'run') { const mine = this.turn === me && (N ? N.side >= 0 : true) && !this.over; QG.btn(c, this.rb, mine ? (this.rolls > 0 ? (this.fresh ? 'ROLL' : 'ROLL AGAIN (' + this.rolls + ')') : 'pick a row ↑') : (N ? this.turnName() : 'CPU is rolling...'), { fill: mine && this.rolls > 0 ? '#c0392b' : '#e8dcc6', fg: mine && this.rolls > 0 ? '#fff' : '#6b5d48', font: F(15, 700), r: 21 }); }
        drawFloats(c, this);
        if (N) this.mpVeil(); else QG.veil1(this, 'Your best total: ' + this.best); this.drawFbtn(c);
      }
    }, MIX, turnMP('dice', 'Five Dice'));
  }
  skin('fivedice', { bg: ['#1f6f50', '#145039'], pat: 'speck', patc: 'rgba(255,255,255,.05)', fg: '#fffdf6', dim: '#cde8da', panel: '#fffdf6', pfg: '#2b2118', dark: true, line: '#2b2118', lw: 0, r: 14, soft: 12, shc: 'rgba(0,0,0,.35)', pal: ['#c0392b', '#e8dcc6', '#ffe28a', '#2f9e44'], good: '#2f9e44', bad: '#c0392b', font: '"Shrikhand","Lilita One",serif', fw: 400, fs: 0.95, mono: '"Rubik",sans-serif', mw: 500, ms: 0.95, veil: 'rgba(20,80,57,.7)', vfg: '#fffdf6', slide: '#145039', sbgc: '#145039', sfg: '#fffdf6', sdim: '#cde8da', stag: '#ffe28a', tsize: 26, tfw: 400, tls: '0', frame: '' });
  NEW_SLIDES.push(mk(makeDice(SKINS.fivedice), 'Five Dice', SKINS.fivedice, 'Five dice, three rolls, thirteen boxes to fill. Go for the full house, the straights and the FIVER. Play the computer or a friend, same sheet, highest total wins.', '#dice #boardgame #2player', 10.8e9, 2.0e9, 1.6e9, 'dice'));

