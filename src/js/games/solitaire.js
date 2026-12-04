  /* ---------- Solitaire (Klondike, draw one) ---------- */
  function makeSolitaire(sk) {
    return Object.assign({
      sk, hold: true, title: 'Solitaire', how: 'Classic Klondike. Tap a card to send it where it fits, or drag it. Tap the deck to draw. Build the four piles from Ace to King.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      geom() { const w = this.w; this.cw = Math.max(30, Math.min(Math.floor((w - 8 - 6 * 4) / 7), Math.floor((this.h - 114) / 3.6 / 1.42))); this.ch = Math.round(this.cw * 1.42); const sx = Math.max(4, Math.floor((w - 7 * (this.cw + 4) + 4) / 2)); this.cx = i => sx + i * (this.cw + 4); this.ty = 46 + this.ch + 12; this.bb = brow(8, this.h - 46, this.w - 16, 38, 3, 8); },
      layout() { this.geom(); },
      reset() { this.geom(); const d = newDeck(); this.tab = []; for (let i = 0; i < 7; i++) { const col = []; for (let k = 0; k <= i; k++) { const cd = d.pop(); cd.up = k === i; col.push(cd); } this.tab.push(col); } this.stock = d.map(cd => Object.assign(cd, { up: false })); this.waste = []; this.found = [[], [], [], []]; this.hist = []; this.moves = 0; this.t = 0; this.drag = null; this.anim = []; this.auto = false; this.score = 0; this.floats = []; this.state = 'ready'; },
      enter() { this.reset(); },
      sr: cd => cd.r === 14 ? 1 : cd.r,
      snap() { this.hist.push(JSON.stringify({ t: this.tab, s: this.stock, w: this.waste, f: this.found })); if (this.hist.length > 60) this.hist.shift(); },
      undo() { const h = this.hist.pop(); if (!h) return; const o = JSON.parse(h); this.tab = o.t; this.stock = o.s; this.waste = o.w; this.found = o.f; sfx(300, 0.05, 0.03, 'sine'); },
      canFound(cd, f) { const top = f[f.length - 1]; return top ? top.s === cd.s && this.sr(cd) === this.sr(top) + 1 : this.sr(cd) === 1; },
      canTab(cd, col) { const top = col[col.length - 1]; return top ? top.up && isRed(top) !== isRed(cd) && this.sr(cd) === this.sr(top) - 1 : this.sr(cd) === 13; },
      colY(col, k) { const avail = this.h - 56 - this.ty - this.ch; let dn = 0, up = 0; col.forEach((cd, i) => { if (i < col.length - 1) { if (cd.up) up++; else dn++; } }); let fu = 18, fd = 7; const need = up * fu + dn * fd; if (need > avail && need > 0) { const s = avail / need; fu *= s; fd *= s; } let y = this.ty; for (let i = 0; i < k; i++) y += col[i].up ? fu : fd; return y; },
      pick(p) { // returns {src, idx, cards}
        const cw = this.cw, ch = this.ch;
        if (p[1] >= 46 && p[1] <= 46 + ch) { if (p[0] >= this.cx(0) && p[0] <= this.cx(0) + cw) return { src: 'stock' }; if (p[0] >= this.cx(1) && p[0] <= this.cx(1) + cw && this.waste.length) return { src: 'w', cards: [this.waste[this.waste.length - 1]] }; for (let f = 0; f < 4; f++) if (p[0] >= this.cx(3 + f) && p[0] <= this.cx(3 + f) + cw && this.found[f].length) return { src: 'f', idx: f, cards: [this.found[f][this.found[f].length - 1]] }; }
        for (let i = 0; i < 7; i++) { if (p[0] < this.cx(i) || p[0] > this.cx(i) + cw) continue; const col = this.tab[i]; for (let k = col.length - 1; k >= 0; k--) { const y = this.colY(col, k); if (p[1] >= y && p[1] <= y + ch && col[k].up) return { src: 't', idx: i, k, cards: col.slice(k) }; } }
        return null; },
      remove(sel) { if (sel.src === 'w') this.waste.pop(); else if (sel.src === 'f') this.found[sel.idx].pop(); else { this.tab[sel.idx].splice(sel.k); const col = this.tab[sel.idx]; if (col.length && !col[col.length - 1].up) { col[col.length - 1].up = true; } } },
      tryMove(sel, dst) { const cd = sel.cards[0];
        if (dst.f != null) { if (sel.cards.length !== 1 || !this.canFound(cd, this.found[dst.f]) || (sel.src === 'f' && sel.idx === dst.f)) return false; this.snap(); this.remove(sel); this.found[dst.f].push(cd); }
        else { if ((sel.src === 't' && sel.idx === dst.t) || !this.canTab(cd, this.tab[dst.t])) return false; this.snap(); this.remove(sel); sel.cards.forEach(x => this.tab[dst.t].push(x)); }
        this.moves++; sfx(440 + Math.random() * 60, 0.04, 0.025, 'sine'); this.check(); return true; },
      autoMove(sel) { if (sel.cards.length === 1) for (let f = 0; f < 4; f++) if (this.tryMove(sel, { f })) return true; const order = [0, 1, 2, 3, 4, 5, 6].sort((a, b) => (this.tab[a].length ? 0 : 1) - (this.tab[b].length ? 0 : 1)); for (const t of order) if (this.tryMove(sel, { t })) return true; this.shake = 0.1; return false; },
      draw1() { this.snap(); if (this.stock.length) { const cd = this.stock.pop(); cd.up = true; this.waste.push(cd); sfx(600, 0.03, 0.02, 'sine'); } else { this.stock = this.waste.reverse().map(cd => Object.assign(cd, { up: false })); this.waste = []; sfx(300, 0.08, 0.03, 'sine'); } this.moves++; },
      check() { if (this.found.every(f => f.length === 13)) { this.score = Math.max(100, 1500 - Math.floor(this.t) * 2 - this.moves * 2); this.best = Math.max(this.best, this.score); this.msg = 'You won in ' + this.moves + ' moves, ' + Math.floor(this.t) + 's'; this.state = 'dead'; this.dead = 0; JING('win'); } },
      canAuto() { return !this.stock.length && !this.waste.length && this.tab.every(c => c.every(cd => cd.up)) && !this.found.every(f => f.length === 13); },
      bind(cv) {
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; this.geom(); const p = ptrPos(cv, e);
          if (inB(this.bb[0], p)) { this.reset(); this.state = 'run'; return; } if (inB(this.bb[1], p)) { this.undo(); return; } if (inB(this.bb[2], p)) { if (this.canAuto()) this.auto = true; return; }
          const sel = this.pick(p); if (!sel) return; if (sel.src === 'stock') { this.draw1(); return; }
          const x0 = sel.src === 'w' ? this.cx(1) : sel.src === 'f' ? this.cx(3 + sel.idx) : this.cx(sel.idx), y0 = sel.src === 't' ? this.colY(this.tab[sel.idx], sel.k) : 46;
          this.drag = { sel, id: e.pointerId, sx: p[0], sy: p[1], ox: p[0] - x0, oy: p[1] - y0, x: p[0], y: p[1], moved: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
        cv.addEventListener('pointermove', e => { if (!this.drag || this.drag.id !== e.pointerId) return; const p = ptrPos(cv, e); this.drag.x = p[0]; this.drag.y = p[1]; this.drag.moved = Math.max(this.drag.moved, Math.hypot(p[0] - this.drag.sx, p[1] - this.drag.sy)); });
        const up = e => { if (!this.drag || this.drag.id !== e.pointerId) return; const d = this.drag; this.drag = null; if (this.state !== 'run') return;
          if (d.moved < 8) { this.autoMove(d.sel); return; }
          const cx = d.x - d.ox + this.cw / 2, cy = d.y - d.oy + this.ch / 2; let done = false;
          if (cy < 46 + this.ch + 6) { for (let f = 0; f < 4 && !done; f++) if (Math.abs(cx - (this.cx(3 + f) + this.cw / 2)) < this.cw) done = this.tryMove(d.sel, { f }); }
          if (!done) { let bi = -1, bd = 1e9; for (let t = 0; t < 7; t++) { const dd = Math.abs(cx - (this.cx(t) + this.cw / 2)); if (dd < bd) { bd = dd; bi = t; } } if (bd < this.cw) done = this.tryMove(d.sel, { t: bi }); } };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { this.drag = null; }); },
      key(e) { return false; },
      tick(dt) { this.decay(dt); if (this.state !== 'run') { if (this.state === 'dead') this.dead += dt; return; } this.t += dt;
        if (this.auto) { this.at = (this.at || 0) - dt; if (this.at <= 0) { this.at = 0.07; let moved = false; for (let i = 0; i < 7 && !moved; i++) { const col = this.tab[i]; if (!col.length) continue; const sel = { src: 't', idx: i, k: col.length - 1, cards: [col[col.length - 1]] }; for (let f = 0; f < 4 && !moved; f++) if (this.canFound(sel.cards[0], this.found[f])) { this.remove(sel); this.found[f].push(sel.cards[0]); moved = true; sfx(500 + this.found[f].length * 30, 0.04, 0.02, 'sine'); } } if (!moved) this.auto = false; this.check(); } } },
      draw() {
        const c = this.ctx, w = this.w, sk = SK, cw = this.cw, ch = this.ch; this.geom(); drawBg(c, w, this.h);
        txt(c, 'SOLITAIRE', 8, 30, 16, sk.fg, 'left'); txt(c, 'moves ' + this.moves + '   ' + Math.floor(this.t) + 's', w - 8, 30, 11, sk.dim, 'right', MONO);
        const slot = (x, y, lbl) => { c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(x, y, cw, ch, 4); c.stroke(); if (lbl) txt(c, lbl, x + cw / 2, y + ch / 2 + 5, 14, 'rgba(255,255,255,.3)', 'center'); };
        const dragSet = this.drag && this.drag.moved >= 8 ? new Set(this.drag.sel.cards) : new Set();
        slot(this.cx(0), 46, this.stock.length ? '' : '↻'); if (this.stock.length) drawCardX(c, this.cx(0), 46, cw, ch, null, false, sk.pal[1]);
        slot(this.cx(1), 46); { const n = this.waste.length; if (n) { const top = this.waste[n - 1]; if (dragSet.has(top) && n > 1) drawCardX(c, this.cx(1), 46, cw, ch, this.waste[n - 2], true); else if (!dragSet.has(top)) drawCardX(c, this.cx(1), 46, cw, ch, top, true); } }
        for (let f = 0; f < 4; f++) { slot(this.cx(3 + f), 46, SUITS[f]); const F = this.found[f], n = F.length; if (n) { const top = F[n - 1]; if (!dragSet.has(top)) drawCardX(c, this.cx(3 + f), 46, cw, ch, top, true); else if (n > 1) drawCardX(c, this.cx(3 + f), 46, cw, ch, F[n - 2], true); } }
        for (let i = 0; i < 7; i++) { const col = this.tab[i]; slot(this.cx(i), this.ty, 'K'); col.forEach((cd, k) => { if (dragSet.has(cd)) return; drawCardX(c, this.cx(i), this.colY(col, k), cw, ch, cd, cd.up, sk.pal[1]); }); }
        if (this.drag && this.drag.moved >= 8) this.drag.sel.cards.forEach((cd, k) => drawCardX(c, this.drag.x - this.drag.ox, this.drag.y - this.drag.oy + k * 18, cw, ch, cd, true, null, k === 0));
        cbtn(c, this.bb[0], 'NEW', false, sk); cbtn(c, this.bb[1], 'UNDO', false, sk, !this.hist.length); cbtn(c, this.bb[2], 'AUTO', this.canAuto(), sk, !this.canAuto());
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

