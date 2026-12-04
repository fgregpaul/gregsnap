  /* ---------- Texas Hold'em vs three bots ---------- */
  const HNAMES = ['High card', 'Pair', 'Two pair', 'Three of a kind', 'Straight', 'Flush', 'Full house', 'Four of a kind', 'Straight flush'];
  const eval5 = cs => { const rs = cs.map(c => c.r).sort((a, b) => b - a), flush = cs.every(c => c.s === cs[0].s), cnt = {}; rs.forEach(r => { cnt[r] = (cnt[r] || 0) + 1; });
    const g = Object.keys(cnt).map(Number).sort((a, b) => cnt[b] - cnt[a] || b - a), uniq = g.length; let sh = 0; if (uniq === 5) { if (rs[0] - rs[4] === 4) sh = rs[0]; else if (rs[0] === 14 && rs[1] === 5) sh = 5; }
    let cat, k; if (sh && flush) { cat = 8; k = [sh]; } else if (cnt[g[0]] === 4) { cat = 7; k = g; } else if (cnt[g[0]] === 3 && cnt[g[1]] === 2) { cat = 6; k = g; } else if (flush) { cat = 5; k = rs; } else if (sh) { cat = 4; k = [sh]; } else if (cnt[g[0]] === 3) { cat = 3; k = g; } else if (cnt[g[0]] === 2 && cnt[g[1]] === 2) { cat = 2; k = g; } else if (cnt[g[0]] === 2) { cat = 1; k = g; } else { cat = 0; k = rs; }
    let v = cat; for (let i = 0; i < 5; i++) v = v * 15 + (k[i] || 0); return v; };
  const best7 = cs => { let b = -1; const n = cs.length; if (n <= 5) return eval5(cs); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const f = []; for (let k = 0; k < n; k++) if (k !== i && k !== j) f.push(cs[k]); const v = eval5(f); if (v > b) b = v; } return b; };
  const catOf = v => Math.floor(v / Math.pow(15, 5));
  const equity = (hole, board, nOpp, iters) => { const used = new Set(hole.concat(board).map(c => c.r * 4 + c.s)), deck = []; for (let s = 0; s < 4; s++) for (let r = 2; r <= 14; r++) if (!used.has(r * 4 + s)) deck.push({ r, s }); let win = 0;
    for (let it = 0; it < iters; it++) { const d = deck.slice(), take = () => d.splice(Math.floor(Math.random() * d.length), 1)[0], B = board.slice(); while (B.length < 5) B.push(take()); const me = best7(hole.concat(B)); let best = 0, tie = 1, lost = false; for (let o = 0; o < nOpp; o++) { const v = best7([take(), take()].concat(B)); if (v > me) { lost = true; break; } if (v === me) tie++; } if (!lost) win += 1 / tie; }
    return win / iters; };
  function makeHoldem(sk) {
    const STY = { tight: { call: 0.06, raise: 0.7, bluff: 0.04 }, loose: { call: -0.07, raise: 0.6, bluff: 0.08 }, bluffer: { call: 0.0, raise: 0.64, bluff: 0.24 } };
    return Object.assign({
      sk, hold: true, title: "Hold'em", how: "No-limit Texas Hold'em against three bots: Vic plays tight, Dee calls everything, Moe bluffs. Blinds go up every 8 hands. Take all their chips.",
      state: 'ready', score: 1000, best: 1000, dead: 0, shake: 0, flash: 0, floats: [],
      geom() { const w = this.w, h = this.h; this.cw = Math.min(46, Math.floor(w / 7.4)); this.ch = Math.round(this.cw * 1.42); this.b1 = brow(8, h - 92, w - 16, 40, 3, 6); this.b2 = brow(8, h - 46, w - 16, 40, 3, 6); },
      layout() { this.geom(); },
      reset() { this.geom(); this.P = [{ name: 'You', chips: 1000 }, { name: 'Vic', chips: 1000, sty: 'tight' }, { name: 'Dee', chips: 1000, sty: 'loose' }, { name: 'Moe', chips: 1000, sty: 'bluffer' }].map(p => Object.assign(p, { hole: [], last: '', bet: 0, total: 0, folded: false, out: false })); this.dealer = 0; this.handNo = 0; this.bb = 20; this.phase = 'idle'; this.board = []; this.log = ''; this.score = 1000; this.floats = []; this.state = 'ready'; this.wait = 0; if (!this.casino) this.newHand(); },
      enter() { this.reset(); },
      alive() { return this.P.filter(p => p.chips > 0 || p.total > 0); },
      nextIdx(i, pred) { for (let k = 1; k <= 4; k++) { const j = (i + k) % 4; if (pred(this.P[j])) return j; } return -1; },
      newHand() { const P = this.P; P.forEach(p => { p.out = p.chips <= 0; p.hole = []; p.bet = 0; p.total = 0; p.folded = p.out; p.allin = false; p.acted = false; p.last = p.out ? 'out' : ''; p.win = false; p.hn = ''; });
        if (P[0].out) { this.msg = 'Busted after ' + this.handNo + ' hands'; this.state = 'dead'; this.dead = 0; JING('over'); return; }
        if (P.slice(1).every(p => p.out)) { this.score = P[0].chips; this.best = Math.max(this.best, this.score); this.msg = 'You took every chip!'; if (this.casino) { const n = P[0].chips; this.chips += n; P[0].chips = 0; this.msg = 'You took the table! +' + n + ' galaxies'; } this.state = 'dead'; this.dead = 0; JING('win'); return; }
        this.handNo++; if (this.handNo > 1 && this.handNo % 8 === 1) { this.bb = Math.round(this.bb * 1.5 / 10) * 10; this.floats.push({ t: 'Blinds up: ' + this.bb / 2 + '/' + this.bb, x: this.w / 2, y: this.h * 0.42, age: 0, c: 'good' }); }
        this.deck = newDeck(); this.board = []; const act = p => !p.out; this.dealer = this.nextIdx(this.dealer, act); const n = P.filter(act).length;
        const sb = n === 2 ? this.dealer : this.nextIdx(this.dealer, act), bbi = this.nextIdx(sb, act); this.put(P[sb], this.bb / 2); P[sb].last = 'SB'; this.put(P[bbi], this.bb); P[bbi].last = 'BB';
        P.forEach(p => { if (!p.out) p.hole = [this.deck.pop(), this.deck.pop()]; }); this.cur = this.nextIdx(bbi, p => !p.out && !p.folded && !p.allin); this.curBet = this.bb; this.minR = this.bb; this.street = 0; this.phase = 'bet'; this.wait = 0.6; this.result = ''; sfx(500, 0.05, 0.03, 'sine'); this.score = P[0].chips; },
      put(p, amt) { amt = Math.min(amt, p.chips); p.chips -= amt; p.bet += amt; p.total += amt; if (p.chips === 0) p.allin = true; return amt; },
      pot() { return this.P.reduce((a, p) => a + p.total, 0); },
      act(i, a, to) { const p = this.P[i]; const toCall = this.curBet - p.bet;
        if (a === 'fold') { p.folded = true; p.last = 'fold'; sfx(220, 0.05, 0.02, 'sine'); }
        else if (a === 'call') { if (toCall <= 0) p.last = 'check'; else { this.put(p, toCall); p.last = p.allin ? 'all in' : 'call ' + this.curBet; } sfx(600, 0.04, 0.02, 'sine'); }
        else { const target = Math.min(to, p.bet + p.chips); const raiseBy = target - this.curBet; this.put(p, target - p.bet); if (raiseBy >= this.minR) this.minR = raiseBy; if (target > this.curBet) { this.curBet = target; this.P.forEach((q, j) => { if (j !== i && !q.folded && !q.allin) q.acted = false; }); } p.last = p.allin ? 'all in ' + p.bet : 'raise ' + p.bet; sfx(760, 0.06, 0.03, 'sine'); }
        p.acted = true; this.after(i); },
      after(i) { const P = this.P, live = P.filter(p => !p.folded);
        if (live.length === 1) { this.award([[this.pot(), live]]); return; }
        const can = live.filter(p => !p.allin); const done = can.every(p => p.acted && p.bet === this.curBet) && live.every(p => p.allin || p.bet === this.curBet);
        if (done || (can.length <= 1 && live.every(p => p.allin || p.bet >= this.curBet))) { this.nextStreet(); return; }
        this.cur = this.nextIdx(i, p => !p.folded && !p.allin); this.wait = 0.6; },
      nextStreet() { const P = this.P; P.forEach(p => { p.bet = 0; p.acted = false; }); this.curBet = 0; this.minR = this.bb; this.street++;
        if (this.street === 1) { this.board.push(this.deck.pop(), this.deck.pop(), this.deck.pop()); } else if (this.street <= 3) this.board.push(this.deck.pop()); else { this.showdown(); return; }
        sfx(480, 0.05, 0.03, 'sine'); const can = P.filter(p => !p.folded && !p.allin);
        if (can.length <= 1) { this.phase = 'runout'; this.wait = 0.9; return; }
        this.cur = this.nextIdx(this.dealer, p => !p.folded && !p.allin); this.wait = 0.5; },
      showdown() { const P = this.P, live = P.filter(p => !p.folded); live.forEach(p => { p.val = best7(p.hole.concat(this.board)); p.hn = HNAMES[catOf(p.val)]; });
        const levels = [...new Set(P.filter(p => p.total > 0 && !p.folded).map(p => p.total))].sort((a, b) => a - b); const pots = []; let prev = 0;
        levels.forEach(L => { let amt = 0; P.forEach(p => { amt += Math.max(0, Math.min(p.total, L) - Math.min(p.total, prev)); }); const elig = live.filter(p => p.total >= L); if (amt > 0) pots.push([amt, elig]); prev = L; });
        // chips folded players put in above the top level go to the last pot
        const extra = this.pot() - pots.reduce((a, q) => a + q[0], 0); if (extra > 0 && pots.length) pots[pots.length - 1][0] += extra;
        this.award(pots, true); },
      award(pots, sd) { const P = this.P, lines = []; pots.forEach(([amt, elig]) => { let bv = -1, ws = []; elig.forEach(p => { const v = sd ? p.val : 1; if (v > bv) { bv = v; ws = [p]; } else if (v === bv) ws.push(p); }); const share = Math.floor(amt / ws.length); ws.forEach((p, k) => { p.chips += share + (k === 0 ? amt - share * ws.length : 0); p.win = true; }); lines.push(ws.map(p => p.name).join(' & ') + ' win' + (ws.length === 1 && ws[0].name !== 'You' ? 's' : '') + ' ' + amt + (sd && ws[0].hn ? ' with ' + ws[0].hn.toLowerCase() : '')); });
        P.forEach(p => { p.total = 0; p.bet = 0; }); this.result = lines.join('  ·  '); this.phase = 'show'; this.sd = !!sd; this.wait = 0; this.showT = 0; this.score = P[0].chips; this.best = Math.max(this.best, this.score);
        if (P[0].win) JING('coin'); },
      botMove(i) { const p = this.P[i], st = STY[p.sty], toCall = this.curBet - p.bet, pot = this.pot(), opp = this.P.filter((q, j) => j !== i && !q.folded).length;
        const eq = equity(p.hole, this.board, opp, this.street === 0 ? 90 : 140), odds = toCall / (pot + toCall || 1), r = Math.random();
        const raiseTo = () => { const size = Math.max(this.minR, Math.round(pot * (0.5 + Math.random() * 0.5) / 10) * 10); return this.curBet + size; };
        if (toCall <= 0) { if (eq > st.raise || r < st.bluff) this.act(i, 'raise', raiseTo()); else this.act(i, 'call'); }
        else { if (eq > st.raise + 0.08 && r < 0.75) this.act(i, 'raise', raiseTo()); else if (eq > odds + st.call || r < st.bluff * 0.5) this.act(i, 'call'); else this.act(i, 'fold'); } },
      bind(cv) { cv.addEventListener('pointerdown', e => { if (this.kick()) return; this.geom(); const p = ptrPos(cv, e);
        if (this.phase === 'show') { if (this.casino && p[1] > this.h - 50 && p[0] > this.w * 0.6) { this.cashOutH(); return; } if ((this.showT || 0) > 0.4) this.newHand(); return; }
        if (this.phase !== 'bet' || this.cur !== 0 || this.wait > 0) return; const me = this.P[0], toCall = this.curBet - me.bet, pot = this.pot();
        if (inB(this.b1[0], p)) this.act(0, 'fold'); else if (inB(this.b1[1], p)) this.act(0, 'call'); else if (inB(this.b1[2], p)) this.act(0, 'raise', me.bet + me.chips);
        else if (inB(this.b2[0], p)) this.act(0, 'raise', this.curBet + this.minR); else if (inB(this.b2[1], p)) this.act(0, 'raise', this.curBet + Math.max(this.minR, Math.round(pot / 2 / 10) * 10)); else if (inB(this.b2[2], p)) this.act(0, 'raise', this.curBet + Math.max(this.minR, pot + toCall)); }); },
      key(e) { return false; },
      tick(dt) { this.decay(dt); if (this.state !== 'run') { if (this.state === 'dead') this.dead += dt; return; } if (this.phase === 'show') { this.showT = (this.showT || 0) + dt; return; } if (this.wait > 0) { this.wait -= dt; return; }
        if (this.phase === 'runout') { if (this.street < 4) { this.nextStreet(); if (this.phase === 'runout') this.wait = 0.9; } return; }
        if (this.phase === 'show') { this.showT = (this.showT || 0) + dt; return; }
        if (this.phase === 'bet' && this.cur > 0) this.botMove(this.cur); },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK, cw = this.cw, ch = this.ch, P = this.P; this.geom(); drawBg(c, w, h);
        c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(w / 2, h * 0.38, w * 0.46, h * 0.24, 0, 0, TAU); c.fill(); c.strokeStyle = sk.pal[3]; c.lineWidth = 3; c.stroke();
        txt(c, "HOLD'EM", 10, 22, 14, sk.fg, 'left'); txt(c, 'blinds ' + this.bb / 2 + '/' + this.bb + '   hand ' + this.handNo, w - 10, 22, 10, sk.dim, 'right', MONO);
        const seat = [null, [w * 0.15, h * 0.22], [w * 0.5, 54], [w * 0.85, h * 0.22]], show = this.phase === 'show' && this.sd;
        for (let i = 1; i < 4; i++) { const p = P[i], [sx, sy] = seat[i], sc = 0.62; const turn = this.phase === 'bet' && this.cur === i;
          box(c, sx - 38, sy - 4, 76, 30, { fill: turn ? sk.pal[0] : p.out ? 'rgba(0,0,0,.3)' : sk.panel, r: 8, hard: 0, soft: 0, lw: 0 }); txt(c, p.name + (this.dealer === i ? ' (D)' : ''), sx, sy + 9, 11, turn ? onC(sk.pal[0]) : sk.pfg, 'center'); txt(c, p.out ? 'out' : String(p.chips), sx, sy + 22, 10, turn ? onC(sk.pal[0]) : sk.pal[1], 'center', MONO);
          if (!p.out && p.hole.length && !p.folded) p.hole.forEach((cd, k) => drawCardX(c, sx - cw * sc - 2 + k * (cw * sc + 4), sy + 30, cw * sc, ch * sc, cd, show, sk.pal[2], p.win && show));
          if (p.last) txt(c, p.last, sx, sy + 34 + ch * sc + 12, 10, p.win ? sk.pal[1] : sk.dim, 'center', MONO); if (show && p.hn && !p.folded) txt(c, p.hn, sx, sy + 34 + ch * sc + 24, 9, sk.fg, 'center', MONO); }
        const by = h * 0.38 - ch / 2; for (let k = 0; k < 5; k++) { const x = w / 2 - (5 * cw + 16) / 2 + k * (cw + 4); if (this.board[k]) drawCardX(c, x, by, cw, ch, this.board[k], true); else { c.strokeStyle = 'rgba(255,255,255,.15)'; c.lineWidth = 1; c.beginPath(); c.roundRect(x, by, cw, ch, 4); c.stroke(); } }
        txt(c, 'pot ' + this.pot(), w / 2, by + ch + 18, 13, sk.pal[1], 'center', MONO);
        const me = P[0], my = h - 98 - ch * 1.15 - 30; me.hole.forEach((cd, k) => drawCardX(c, w / 2 - cw * 1.15 - 3 + k * (cw * 1.15 + 6), my, cw * 1.15, ch * 1.15, cd, true, null, me.win && this.phase === 'show'));
        txt(c, 'You ' + me.chips + (this.dealer === 0 ? '  (D)' : ''), 12, my + 14, 13, sk.fg, 'left', MONO); if (me.last) txt(c, me.last, 12, my + 30, 10, sk.dim, 'left', MONO);
        if (me.hole.length && this.board.length >= 3) txt(c, HNAMES[catOf(best7(me.hole.concat(this.board)))], w - 12, my + 14, 11, sk.pal[1], 'right', MONO);
        if (this.phase === 'show') { txt(c, this.result, w / 2, by - 14, 11, sk.fg, 'center', MONO); if (this.casino) { cbtn(c, { x: 8, y: h - 46, w: w * 0.6 - 14, h: 40 }, 'NEXT HAND', true, sk); cbtn(c, { x: w * 0.6, y: h - 46, w: w * 0.4 - 8, h: 40 }, 'CASH OUT ' + me.chips, false, sk); } else cbtn(c, { x: 8, y: h - 46, w: w - 16, h: 40 }, 'NEXT HAND', true, sk); }
        else { const mine = this.phase === 'bet' && this.cur === 0 && this.wait <= 0, toCall = this.curBet - me.bet, pot = this.pot();
          cbtn(c, this.b1[0], 'FOLD', false, sk, !mine); cbtn(c, this.b1[1], toCall > 0 ? 'CALL ' + Math.min(toCall, me.chips) : 'CHECK', mine, sk, !mine); cbtn(c, this.b1[2], 'ALL IN', false, sk, !mine);
          cbtn(c, this.b2[0], 'RAISE ' + (this.curBet + this.minR), false, sk, !mine); cbtn(c, this.b2[1], '½ POT', false, sk, !mine); cbtn(c, this.b2[2], 'POT', false, sk, !mine);
          if (!mine && this.phase === 'bet') txt(c, P[this.cur].name + ' is thinking...', w / 2, h - 100, 10, sk.dim, 'center', MONO); }
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX, chipMix, {
      kick() { if (this.casino && (this.state === 'ready' || (this.state === 'dead' && this.dead > 0.6))) { if (this.chips < 200) { this.loan(); return true; } this.chips -= 200; this.reset(); this.P.forEach(p => { p.chips = 200; }); this.bb = 10; this.state = 'run'; this.handNo = 0; this.newHand(); return true; } return MIX.kick.call(this); },
      cashOutH() { const n = this.P[0].chips; this.chips += n; this.P[0].chips = 0; this.msg = 'Cashed out ' + n + ' galaxies'; this.state = 'dead'; this.dead = 0; JING('coin'); }
    });
  }

