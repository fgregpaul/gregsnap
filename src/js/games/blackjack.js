  /* ---------- Blackjack ---------- */
  function makeBlackjack(sk) {
    const val = cards => { let t = 0, a = 0; cards.forEach(cd => { if (cd.r === 14) { a++; t += 11; } else t += Math.min(10, cd.r); }); while (t > 21 && a) { t -= 10; a--; } return { t, soft: a > 0 }; };
    return Object.assign({
      sk, hold: true, title: 'Blackjack', how: 'Pick a bet and tap DEAL. Get closer to 21 than the dealer without going over. Blackjack pays 3 to 2. Dealer stands on all 17s.',
      state: 'ready', score: 1000, best: 1000, dead: 0, shake: 0, flash: 0, floats: [], chips: 1000,
      geom() { const w = this.w, h = this.h; this.cw = Math.min(58, Math.floor(w / 6.2)); this.ch = Math.round(this.cw * 1.42); this.chipB = brow(10, h - 100, w - 20, 40, 4, 6); this.actB = brow(10, h - 50, w - 20, 42, 4, 6); },
      layout() { this.geom(); },
      reset() { this.geom(); this.shoe = newDeck(6); this.phase = 'bet'; this.bet = 50; this.hands = []; this.dealer = []; this.cur = 0; this.res = ''; this.score = this.chips; this.floats = []; this.state = 'ready'; this.wait = 0; },
      enter() { if (this.chips == null) this.chips = 1000; this.reset(); },
      card() { if (this.shoe.length < 60) { this.shoe = newDeck(6); this.floats.push({ t: 'new shoe', x: this.w / 2, y: 90, age: 0, c: 'good' }); } return this.shoe.pop(); },
      deal() { if (this.chips < this.bet) { if (this.chips < 10) this.loan(); return; } this.chips -= this.bet; this.score = this.chips; this.hands = [{ c: [this.card(), this.card()], bet: this.bet, done: false }]; this.dealer = [this.card(), this.card()]; this.cur = 0; this.phase = 'play'; this.res = ''; sfx(500, 0.05, 0.03, 'sine');
        const pv = val(this.hands[0].c).t, dv = val(this.dealer).t; if (pv === 21 || dv === 21) this.finish2(); },
      hand() { return this.hands[this.cur]; },
      hit() { const H = this.hand(); H.c.push(this.card()); sfx(560, 0.04, 0.02, 'sine'); if (val(H.c).t >= 21) this.next(); },
      stand() { this.next(); },
      dbl() { const H = this.hand(); if (H.c.length !== 2 || this.chips < H.bet) return; this.chips -= H.bet; H.bet *= 2; H.c.push(this.card()); H.dbl = true; this.next(); },
      split() { const H = this.hand(); if (H.c.length !== 2 || Math.min(10, H.c[0].r === 14 ? 11 : H.c[0].r) !== Math.min(10, H.c[1].r === 14 ? 11 : H.c[1].r) || this.chips < H.bet || this.hands.length > 3) return; this.chips -= H.bet; const B = { c: [H.c.pop(), this.card()], bet: H.bet }; H.c.push(this.card()); this.hands.splice(this.cur + 1, 0, B); sfx(620, 0.05, 0.03, 'sine'); },
      next() { this.hands[this.cur].done = true; if (this.cur < this.hands.length - 1) { this.cur++; return; } if (this.hands.every(H => val(H.c).t > 21)) { this.finish2(); return; } this.phase = 'dealer'; this.wait = 0.5; },
      finish2() { this.phase = 'done'; const dv = val(this.dealer).t, dbj = dv === 21 && this.dealer.length === 2; let net = 0, lines = [];
        this.hands.forEach(H => { const pv = val(H.c).t, pbj = pv === 21 && H.c.length === 2 && this.hands.length === 1; let win = 0;
          if (pv > 21) win = 0; else if (pbj && !dbj) win = H.bet * 2.5; else if (dbj && !pbj) win = 0; else if (pbj && dbj) win = H.bet; else if (dv > 21 || pv > dv) win = H.bet * 2; else if (pv === dv) win = H.bet; else win = 0;
          this.chips += win; net += win - H.bet; lines.push(pv > 21 ? 'bust' : pbj && !dbj ? 'blackjack!' : win > H.bet ? 'win' : win === H.bet ? 'push' : 'lose'); });
        this.res = lines.join(' / ') + (net ? (net > 0 ? '  +' : '  ') + net : ''); this.score = this.chips; this.best = Math.max(this.best, this.chips); if (net > 0) JING('coin'); else if (net < 0) sfx(200, 0.2, 0.03, 'sine'); },
      bind(cv) { cv.addEventListener('pointerdown', e => { if (this.kick()) return; this.geom(); const p = ptrPos(cv, e);
        if (this.phase === 'bet' || this.phase === 'done') { const vals = [10, 50, 100, 500]; this.chipB.forEach((b, i) => { if (inB(b, p)) { this.bet = vals[i]; sfx(700, 0.03, 0.02, 'sine'); if (this.phase === 'done') this.phase = 'bet'; } }); if ((p[1] >= this.actB[0].y && p[1] <= this.actB[0].y + this.actB[0].h) || (this.phase === 'done' && p[1] < this.h - 110)) { if (this.chips < 10) this.loan(); else this.deal(); } return; }
        if (this.phase !== 'play') return; const a = this.actB; if (inB(a[0], p)) this.hit(); else if (inB(a[1], p)) this.stand(); else if (inB(a[2], p)) this.dbl(); else if (inB(a[3], p)) this.split(); }); },
      key(e) { if (e.type !== 'keydown' || this.state !== 'run') return false; const k = e.code; if (this.phase === 'play') { if (k === 'KeyH') this.hit(); else if (k === 'KeyS') this.stand(); else if (k === 'KeyD') this.dbl(); else if (k === 'KeyP') this.split(); else return false; return true; } if (k === 'Space' || k === 'Enter') { this.deal(); return true; } return false; },
      tick(dt) { this.decay(dt); if (this.state !== 'run') return; if (this.phase === 'dealer') { this.wait -= dt; if (this.wait <= 0) { if (val(this.dealer).t < 17) { this.dealer.push(this.card()); sfx(540, 0.04, 0.02, 'sine'); this.wait = 0.55; } else this.finish2(); } } },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK, cw = this.cw, ch = this.ch; this.geom(); drawBg(c, w, h);
        txt(c, 'BLACKJACK', w / 2, 26, 18, sk.fg, 'center'); txt(c, 'BLACKJACK PAYS 3 TO 2  ·  DEALER STANDS ON 17', w / 2, 44, 9, sk.dim, 'center', MONO); txt(c, this.chips + ' ' + (this.casino ? 'galaxies' : 'chips'), 12, 66, 15, sk.pal[1], 'left', MONO); if (this.phase !== 'play') txt(c, 'bet ' + this.bet, w - 12, 66, 13, sk.fg, 'right', MONO);
        const showHole = this.phase === 'dealer' || this.phase === 'done', dy = 84;
        this.dealer.forEach((cd, i) => drawCardX(c, w / 2 - (this.dealer.length * cw * 0.62) / 2 + i * cw * 0.62, dy, cw, ch, cd, i === 0 || showHole, sk.pal[3]));
        if (this.dealer.length) txt(c, 'Dealer ' + (showHole ? val(this.dealer).t : '?'), w / 2, dy + ch + 18, 12, sk.fg, 'center', MONO);
        const py = dy + ch + 44, n = this.hands.length, hw = (w - 20) / Math.max(1, n);
        this.hands.forEach((H, hi) => { const cxh = 10 + hw * hi + hw / 2, step = Math.min(cw * 0.55, (hw - cw - 6) / Math.max(1, H.c.length - 1)); H.c.forEach((cd, i) => drawCardX(c, cxh - (cw + step * (H.c.length - 1)) / 2 + i * step, py + i * 6, cw, ch, cd, true, null, this.phase === 'play' && hi === this.cur && n > 1)); const v = val(H.c); txt(c, (v.soft && v.t < 21 ? 'soft ' : '') + v.t + '  bet ' + H.bet, cxh, py + ch + 22 + H.c.length * 6, 11, sk.fg, 'center', MONO); });
        if (this.res) txt(c, this.res, w / 2, h - 118, 15, sk.pal[1], 'center');
        if (this.phase === 'play') { const H = this.hand(), canD = H.c.length === 2 && this.chips >= H.bet, cv = x => x.r === 14 ? 11 : Math.min(10, x.r), canS = H.c.length === 2 && cv(H.c[0]) === cv(H.c[1]) && this.chips >= H.bet && this.hands.length < 4; cbtn(c, this.actB[0], 'HIT', true, sk); cbtn(c, this.actB[1], 'STAND', false, sk); cbtn(c, this.actB[2], 'DOUBLE', false, sk, !canD); cbtn(c, this.actB[3], 'SPLIT', false, sk, !canS); }
        else if (this.phase !== 'dealer') { [10, 50, 100, 500].forEach((v, i) => cbtn(c, this.chipB[i], String(v), this.bet === v, sk, this.chips < v && this.chips >= 10)); const broke = this.chips < 10; cbtn(c, { x: this.actB[0].x, y: this.actB[0].y, w: this.actB[3].x + this.actB[3].w - this.actB[0].x, h: this.actB[0].h }, broke ? (this.casino ? 'GET GALAXIES IN THE CRATE' : 'BORROW 500 FROM GREG') : this.phase === 'done' ? 'DEAL AGAIN' : 'DEAL', true, sk); }
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, chipMix, MIX);
  }

