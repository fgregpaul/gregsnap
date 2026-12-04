  /* ===== stage 5d: belt works, high card, beat dash ===== */

  function makeFactory(sk) {
    const COLS = 6, ROWS = 9, DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0]], ARW = ['>', 'v', '<', '^'];
    const ORE = [[0, 0], [1, 0], [3, 0], [5, 0], [6, 0], [8, 0], [0, 1], [4, 1], [8, 1]];
    return Object.assign({
      sk, hold: true, title: 'Belt Works', how: 'Drills mine ore on the brown tiles. Drag belts to carry it to the factory on the right. Spend plates on more drills.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], grid: null, money: 0, left: 90, tool: 0, drills: 0, deliv: 0, last: null, down: false, tcool: 0,
      geom() { this.cs = Math.floor(Math.min((this.w - 16) / COLS, (this.h - 160) / ROWS)); this.gx = Math.floor((this.w - this.cs * COLS) / 2); this.gy = 56; this.by = this.gy + this.cs * ROWS + 14; },
      layout() { this.geom(); },
      reset() { this.geom(); this.grid = []; for (let r = 0; r < ROWS; r++) { this.grid.push([]); for (let c = 0; c < COLS; c++) this.grid[r].push({ t: null, d: 0, ore: false, item: false, p: 0, cd: 0 }); } ORE.forEach(o => { this.grid[o[0]][o[1]].ore = true; }); this.grid[4][COLS - 1].t = 'fac'; this.money = 22; this.left = 90; this.tool = 0; this.drills = 0; this.deliv = 0; this.score = 0; this.last = null; this.floats = []; this.state = 'ready'; },
      enter() { this.reset(); },
      dcost() { return 10 + this.drills * 6; },
      at(r, c) { return r >= 0 && c >= 0 && r < ROWS && c < COLS ? this.grid[r][c] : null; },
      cellAt(p) { const c = Math.floor((p[0] - this.gx) / this.cs), r = Math.floor((p[1] - this.gy) / this.cs); return c >= 0 && r >= 0 && c < COLS && r < ROWS ? [r, c] : null; },
      tapCell(rc, dir) {
        const t = this.grid[rc[0]][rc[1]];
        if (this.tool === 0) { if (t.t === 'belt') { if (dir == null) t.d = (t.d + 1) % 4; else t.d = dir; sfx(380, 0.03, 0.03); } else if (!t.t && this.money >= 1) { t.t = 'belt'; t.d = dir == null ? 0 : dir; this.money -= 1; sfx(300, 0.03, 0.03); } }
        else if (this.tool === 1) { if (!t.t && t.ore) { const k = this.dcost(); if (this.money >= k) { this.money -= k; t.t = 'drill'; this.drills++; sfx(220, 0.12, 0.06, 'square'); } else this.floats.push({ t: 'need $' + k, x: this.gx + rc[1] * this.cs + this.cs / 2, y: this.gy + rc[0] * this.cs, age: 0, c: 'bad' }); } }
        else if (t.t === 'belt' || t.t === 'drill') { if (t.t === 'drill') this.drills--; t.t = null; t.item = false; sfx(150, 0.05, 0.04); }
      },
      bind(cv) {
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; if (this.state !== 'run') return; const p = ptrPos(cv, e); if (p[1] > this.by) { const k = Math.floor((p[0] - 10) / ((this.w - 20) / 3)); if (k >= 0 && k < 3) { this.tool = k; sfx(500, 0.03, 0.03); } return; } const rc = this.cellAt(p); if (!rc) return; this.down = true; this.last = rc; this.tapCell(rc, null); try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
        cv.addEventListener('pointermove', e => { if (!this.down || this.tool !== 0) return; const rc = this.cellAt(ptrPos(cv, e)); if (!rc || (rc[0] === this.last[0] && rc[1] === this.last[1])) return; const dr = rc[0] - this.last[0], dc = rc[1] - this.last[1]; if (Math.abs(dr) + Math.abs(dc) !== 1) { this.last = rc; return; } const dir = DIRS.findIndex(d => d[0] === dr && d[1] === dc), lt = this.grid[this.last[0]][this.last[1]]; if (lt.t === 'belt') lt.d = dir; this.tapCell(rc, dir); this.last = rc; });
        ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { this.down = false; }));
      },
      tick(dt) {
        this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return; this.left -= dt; if (this.left <= 0) { this.msg = this.deliv + ' plates made'; this.state = 'dead'; this.dead = 0; JING(this.score > 300 ? 'win' : 'over'); return; }
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
          const t = this.grid[r][c];
          if (t.t === 'drill') { t.cd -= dt; if (t.cd <= 0) { for (let k = 0; k < 4; k++) { const d = DIRS[k], n = this.at(r + d[0], c + d[1]); if (n && n.t === 'belt' && !n.item) { const nd = DIRS[n.d]; if (r + d[0] + nd[0] === r && c + d[1] + nd[1] === c) continue; n.item = true; n.p = 0.2; t.cd = 1.1; break; } } if (t.cd <= 0) t.cd = 0.2; } }
          else if (t.t === 'belt' && t.item) { t.p += dt * 2.4; if (t.p >= 1) { const d = DIRS[t.d], n = this.at(r + d[0], c + d[1]); if (n && n.t === 'fac') { t.item = false; this.deliv++; this.money += 4; this.score += 10; this.best = Math.max(this.best, this.score); sfx(640 + Math.random() * 80, 0.05, 0.04, 'triangle'); if (this.deliv % 10 === 0) this.floats.push({ t: this.deliv + ' plates', x: this.gx + (COLS - 1) * this.cs, y: this.gy + 4 * this.cs, age: 0, c: 'good' }); } else if (n && n.t === 'belt' && !n.item) { const nd = DIRS[n.d]; if (!(nd[0] === -d[0] && nd[1] === -d[1])) { n.item = true; n.p = t.p - 1; t.item = false; } else t.p = 1; } else t.p = 1; } }
        }
      },
      draw() {
        const c = this.ctx, w = this.w, sk = SK, cs = this.cs, gx = this.gx, gy = this.gy; drawBg(c, w, this.h);
        txt(c, '$' + this.money, 14, 28, 24, sk.fg, 'left'); txt(c, String(this.score), w / 2, 26, 18, sk.dim, 'center', MONO); txt(c, Math.ceil(this.left) + 's', w - 14, 28, 20, this.left < 10 ? sk.bad : sk.fg, 'right', MONO);
        c.fillStyle = sk.panel; c.fillRect(gx, gy, cs * COLS, cs * ROWS);
        for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) {
          const t = this.grid[r][q], X = gx + q * cs, Y = gy + r * cs; c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = 1; c.strokeRect(X, Y, cs, cs);
          if (t.ore) { c.fillStyle = sk.pal[2]; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(X + cs * (0.25 + (i * 0.37) % 0.55), Y + cs * (0.28 + (i * 0.23) % 0.5), cs * 0.09, 0, TAU); c.fill(); } }
          if (t.t === 'belt') { const cx = X + cs / 2, cy = Y + cs / 2, a = t.d * Math.PI / 2; c.save(); c.translate(cx, cy); c.rotate(a); c.fillStyle = sk.pal[3]; c.fillRect(-cs / 2 + 3, -cs * 0.28, cs - 6, cs * 0.56); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(cs * 0.18, 0); c.lineTo(-cs * 0.06, -cs * 0.17); c.lineTo(-cs * 0.06, cs * 0.17); c.fill(); if (t.item) { dot(c, (t.p - 0.5) * cs * 0.9, 0, cs * 0.14, sk.pal[1], { lw: 0 }); } c.restore(); }
          else if (t.t === 'drill') { box(c, X + 5, Y + 5, cs - 10, cs - 10, { fill: sk.pal[0], r: 6, hard: 0, soft: 0, lw: sk.lw ? 2 : 0 }); dot(c, X + cs / 2, Y + cs / 2, cs * 0.14, sk.fg, { lw: 0 }); }
          else if (t.t === 'fac') { box(c, X + 2, Y + 2, cs - 4, cs - 4, { fill: sk.pal[1], r: 6, hard: Math.min(sk.hard, 3), soft: 0, lw: sk.lw }); txt(c, 'FAC', X + cs / 2, Y + cs / 2 + 5, 12, '#000000', 'center', MONO); }
        }
        const bw = (w - 20) / 3, labs = ['BELT $1', 'DRILL $' + this.dcost(), 'ERASE']; for (let k = 0; k < 3; k++) { box(c, 10 + k * bw + 3, this.by, bw - 6, 40, { fill: this.tool === k ? sk.pal[1] : sk.panel, r: Math.min(sk.r, 10), hard: Math.min(sk.hard, 2), soft: 0, lw: sk.lw ? 2 : 0 }); txt(c, labs[k], 10 + k * bw + bw / 2, this.by + 26, 12, this.tool === k ? '#000000' : sk.fg, 'center', MONO); }
        txt(c, 'drag belts from drills to FAC', w / 2, this.by + 60, 11, sk.dim, 'center', MONO);
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  function makeHighCard(sk) {
    const SUITS = ['♠', '♥', '♣', '♦'], RANKS = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }, rk = r => RANKS[r] || String(r);
    const BASE = { 'High Card': [5, 1], 'Pair': [10, 2], 'Two Pair': [20, 2], 'Three of a Kind': [30, 3], 'Straight': [30, 4], 'Flush': [35, 4], 'Full House': [40, 4], 'Four of a Kind': [60, 7], 'Straight Flush': [100, 8] };
    const TARGET = [250, 400, 600, 850, 1200, 1700, 2400, 3300, 4600];
    const cv_ = r => r === 14 ? 11 : r > 10 ? 10 : r;
    const JOK = [
      { n: 'Plain Joker', d: '+4 mult', f: x => { x.m += 4; } },
      { n: 'Pair Pal', d: '+8 mult on a pair+', f: x => { if (x.name !== 'High Card') x.m += 8; } },
      { n: 'Flush Fan', d: '+40 chips on flush', f: x => { if (x.name.indexOf('Flush') >= 0) x.c += 40; } },
      { n: 'Red Rule', d: '+3 mult per red card', f: x => { x.m += 3 * x.cards.filter(k => k.s === 1 || k.s === 3).length; } },
      { n: 'Ace Eater', d: '+25 chips per ace', f: x => { x.c += 25 * x.cards.filter(k => k.r === 14).length; } },
      { n: 'Big Spender', d: 'x1.5 mult', f: x => { x.m *= 1.5; } },
      { n: 'Straight Edge', d: '+30 chips, +3 mult on straight', f: x => { if (x.name.indexOf('Straight') >= 0) { x.c += 30; x.m += 3; } } },
      { n: 'Face Value', d: '+15 chips per face card', f: x => { x.c += 15 * x.cards.filter(k => k.r >= 11 && k.r <= 13).length; } },
      { n: 'Lone Wolf', d: '+20 mult if 1 card played', f: x => { if (x.n === 1) x.m += 20; } }
    ];
    const evalH = cards => {
      const n = cards.length; if (!n) return null; const cnt = {}; cards.forEach(k => { cnt[k.r] = (cnt[k.r] || 0) + 1; }); const g = Object.keys(cnt).map(Number).sort((a, b) => cnt[b] - cnt[a] || b - a), top = cnt[g[0]], sec = g[1] ? cnt[g[1]] : 0;
      const flush = n === 5 && cards.every(k => k.s === cards[0].s), rs = cards.map(k => k.r).sort((a, b) => a - b), uniq = new Set(rs).size === 5, str = n === 5 && uniq && (rs[4] - rs[0] === 4 || (rs.join() === '2,3,4,5,14'));
      let name, sc = cards;
      if (str && flush) name = 'Straight Flush'; else if (top === 4) { name = 'Four of a Kind'; sc = cards.filter(k => cnt[k.r] === 4); } else if (top === 3 && sec === 2) name = 'Full House'; else if (flush) name = 'Flush'; else if (str) name = 'Straight'; else if (top === 3) { name = 'Three of a Kind'; sc = cards.filter(k => cnt[k.r] === 3); } else if (top === 2 && sec === 2) { name = 'Two Pair'; sc = cards.filter(k => cnt[k.r] === 2); } else if (top === 2) { name = 'Pair'; sc = cards.filter(k => cnt[k.r] === 2); } else { name = 'High Card'; sc = [cards.slice().sort((a, b) => b.r - a.r)[0]]; }
      return { name, scoring: sc, cards, n };
    };
    return Object.assign({
      sk, hold: true, title: 'High Card', how: 'Select up to 5 cards and play a poker hand. Chips x mult beats the target. Pick jokers between rounds.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], deck: [], hand: [], sel: [], jok: [], round: 0, pts: 0, hands: 4, disc: 3, mode: 'play', offer: [], total: 0, info: '', anim: 0, over: false,
      layout() {},
      newDeck() { const d = []; for (let s = 0; s < 4; s++) for (let r = 2; r <= 14; r++) d.push({ r, s }); this.deck = shuf(d); },
      draw_() { while (this.hand.length < 8 && this.deck.length) this.hand.push(this.deck.pop()); this.hand.sort((a, b) => b.r - a.r || a.s - b.s); },
      startRound() { this.newDeck(); this.hand = []; this.sel = []; this.pts = 0; this.hands = 4; this.disc = 3; this.mode = 'play'; this.draw_(); this.info = ''; },
      reset() { this.round = 0; this.total = 0; this.jok = []; this.score = 0; this.floats = []; this.startRound(); this.state = 'ready'; },
      enter() { this.reset(); },
      target() { return TARGET[Math.min(this.round, TARGET.length - 1)] * (this.round >= TARGET.length ? 1 + (this.round - TARGET.length + 1) * 0.5 : 1); },
      preview() { const cs = this.sel.map(i => this.hand[i]); const h = evalH(cs); if (!h) return null; const b = BASE[h.name], x = { name: h.name, c: b[0] + h.scoring.reduce((s, k) => s + cv_(k.r), 0), m: b[1], cards: h.scoring, n: h.n }; this.jok.forEach(j => j.f(x)); return { name: h.name, c: x.c, m: x.m, total: Math.round(x.c * x.m) }; },
      play() { const p = this.preview(); if (!p || this.hands <= 0) return; this.hands--; this.pts += p.total; this.total += p.total; this.score = this.round * 100 + this.total; this.best = Math.max(this.best, this.score); this.floats.push({ t: p.name + ' ' + p.c + ' x ' + (Math.round(p.m * 10) / 10) + ' = ' + p.total, x: this.w / 2, y: 200, age: 0, c: 'good' }); sfx(400 + Math.min(500, p.total / 2), 0.2, 0.07, 'triangle'); buzz(12);
        this.sel.sort((a, b) => b - a).forEach(i => this.hand.splice(i, 1)); this.sel = []; this.draw_();
        if (this.pts >= this.target()) { this.round++; this.score = this.round * 100 + this.total; this.best = Math.max(this.best, this.score); JING('win'); if (this.jok.length < 4) { this.offer = shuf(JOK.filter(j => !this.jok.includes(j))).slice(0, 3); this.mode = 'shop'; } else this.startRound(); }
        else if (this.hands <= 0 || !this.hand.length) { this.msg = 'Cleared ' + this.round + ' round' + (this.round === 1 ? '' : 's'); this.finish(); this.msg = 'Cleared ' + this.round + ' round' + (this.round === 1 ? '' : 's'); } },
      discard() { if (this.disc <= 0 || !this.sel.length) return; this.disc--; this.sel.sort((a, b) => b - a).forEach(i => this.hand.splice(i, 1)); this.sel = []; this.draw_(); sfx(250, 0.08, 0.05, 'square'); },
      geom() { const w = this.w; this.cw = Math.max(40, Math.min(Math.floor((w - 20) / 4) - 6, Math.floor((this.h - 340) / 2 / 1.28))); this.ch = Math.floor(this.cw * 1.28); this.hx = Math.max(10, Math.floor((w - 4 * (this.cw + 6)) / 2)); this.cy0 = 250; this.byy = this.cy0 + this.ch * 2 + 22; },
      bind(cv) { cv.addEventListener('pointerdown', e => { if (this.kick()) return; if (this.state !== 'run') return; this.geom(); const p = ptrPos(cv, e), w = this.w;
        if (this.mode === 'shop') { this.offer.forEach((j, i) => { const x = 14 + i * ((w - 28) / 3), bw = (w - 28) / 3 - 6; if (p[0] > x && p[0] < x + bw && p[1] > 150 && p[1] < 340) { this.jok.push(j); this.startRound(); sfx(700, 0.15, 0.06, 'triangle'); } }); if (p[1] > 360 && p[1] < 410) this.startRound(); return; }
        if (p[1] > this.byy && p[1] < this.byy + 44) { if (p[0] < w / 2) this.play(); else this.discard(); return; }
        for (let i = 0; i < this.hand.length; i++) { const col = i % 4, row = Math.floor(i / 4), x = this.hx + col * (this.cw + 6) + 3, y = this.cy0 + row * (this.ch + 6) - (this.sel.includes(i) ? 12 : 0); if (p[0] > x && p[0] < x + this.cw && p[1] > y && p[1] < y + this.ch) { const k = this.sel.indexOf(i); if (k >= 0) this.sel.splice(k, 1); else if (this.sel.length < 5) this.sel.push(i); sfx(420, 0.03, 0.03); return; } } }); },
      tick(dt) { this.decay(dt); if (this.state === 'dead') this.dead += dt; },
      draw() {
        const c = this.ctx, w = this.w, sk = SK; this.geom(); drawBg(c, w, this.h);
        txt(c, 'ROUND ' + (this.round + 1), 14, 26, 14, sk.fg, 'left', MONO); txt(c, 'TARGET ' + Math.round(this.target()), w - 14, 26, 14, sk.fg, 'right', MONO);
        box(c, 14, 36, w - 28, 14, { fill: 'rgba(0,0,0,.3)', r: 7, hard: 0, soft: 0, lw: 0 }); box(c, 14, 36, Math.max(8, (w - 28) * Math.min(1, this.pts / this.target())), 14, { fill: sk.pal[1], r: 7, hard: 0, soft: 0, lw: 0 }); txt(c, this.pts + ' pts', w / 2, 47, 10, '#000000', 'center', MONO);
        txt(c, 'HANDS ' + this.hands + '   DISCARDS ' + this.disc, w / 2, 70, 11, sk.dim, 'center', MONO);
        for (let i = 0; i < 4; i++) { const x = 14 + i * ((w - 28) / 4), bw = (w - 28) / 4 - 5, j = this.jok[i]; box(c, x, 82, bw, 64, { fill: j ? sk.panel : 'rgba(0,0,0,.2)', r: 6, hard: j ? Math.min(sk.hard, 2) : 0, soft: 0, lw: j ? sk.lw : 0 }); if (j) { txt(c, j.n, x + bw / 2, 100, 10, sk.pfg, 'center'); const ws = j.d.split(' '); let l1 = '', l2 = ''; ws.forEach(q => { if ((l1 + ' ' + q).length < 11 && !l2) l1 += (l1 ? ' ' : '') + q; else l2 += (l2 ? ' ' : '') + q; }); txt(c, l1, x + bw / 2, 118, 9, sk.dim, 'center', MONO); txt(c, l2, x + bw / 2, 130, 9, sk.dim, 'center', MONO); } else txt(c, 'joker', x + bw / 2, 118, 10, sk.dim, 'center', MONO); }
        if (this.mode === 'shop') {
          txt(c, 'Round cleared! Pick a joker', w / 2, 140, 18, sk.fg, 'center'); this.offer.forEach((j, i) => { const x = 14 + i * ((w - 28) / 3), bw = (w - 28) / 3 - 6; box(c, x, 160, bw, 180, { fill: sk.panel, r: Math.min(sk.r + 4, 14), hard: Math.min(sk.hard, 3), soft: 0, lw: sk.lw }); txt(c, '★', x + bw / 2, 210, 36, sk.pal[1], 'center'); txt(c, j.n, x + bw / 2, 240, 12, sk.pfg, 'center'); const ws = j.d.split(' '); let ls = ['']; ws.forEach(q => { if ((ls[ls.length - 1] + ' ' + q).length > 11) ls.push(q); else ls[ls.length - 1] += (ls[ls.length - 1] ? ' ' : '') + q; }); ls.forEach((s, k) => txt(c, s, x + bw / 2, 262 + k * 14, 10, sk.dim, 'center', MONO)); });
          box(c, w / 2 - 50, 362, 100, 40, { fill: sk.panel, r: 10, hard: 0, soft: 0, lw: sk.lw ? 2 : 0 }); txt(c, 'SKIP', w / 2, 388, 13, sk.pfg, 'center', MONO);
        } else {
          const p = this.preview(); if (p) { txt(c, p.name, w / 2, 180, 20, sk.fg, 'center'); txt(c, p.c + ' x ' + (Math.round(p.m * 10) / 10), w / 2, 204, 15, sk.pal[1], 'center', MONO); txt(c, '= ' + p.total, w / 2, 226, 16, sk.fg, 'center', MONO); } else txt(c, 'select up to 5 cards', w / 2, 200, 13, sk.dim, 'center', MONO);
          this.hand.forEach((k, i) => { const col = i % 4, row = Math.floor(i / 4), x = this.hx + col * (this.cw + 6) + 3, y = this.cy0 + row * (this.ch + 6) - (this.sel.includes(i) ? 12 : 0), red = k.s === 1 || k.s === 3; box(c, x, y, this.cw, this.ch, { fill: '#fdfaf0', r: 8, hard: this.sel.includes(i) ? 3 : 0, soft: 0, lw: 2, line: this.sel.includes(i) ? sk.pal[1] : '#555' }); txt(c, rk(k.r), x + 8, y + 24, 22, red ? '#d62839' : '#1a1a1a', 'left'); txt(c, SUITS[k.s], x + this.cw / 2, y + this.ch * 0.72, this.cw * 0.5, red ? '#d62839' : '#1a1a1a', 'center'); });
          const by = this.byy; box(c, 14, by, w / 2 - 20, 44, { fill: this.sel.length ? sk.good : sk.panel, r: 10, hard: Math.min(sk.hard, 2), soft: 0, lw: sk.lw ? 2 : 0 }); txt(c, 'PLAY', 14 + (w / 2 - 20) / 2, by + 28, 14, this.sel.length ? '#000000' : sk.dim, 'center', MONO); box(c, w / 2 + 6, by, w / 2 - 20, 44, { fill: this.sel.length && this.disc ? sk.bad : sk.panel, r: 10, hard: Math.min(sk.hard, 2), soft: 0, lw: sk.lw ? 2 : 0 }); txt(c, 'DISCARD', w / 2 + 6 + (w / 2 - 20) / 2, by + 28, 14, this.sel.length && this.disc ? '#ffffff' : sk.dim, 'center', MONO);
        }
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  function makeDash(sk) {
    const LEN = 6200, P = 30;
    return Object.assign({
      sk, hold: true, title: 'Beat Dash', how: 'Tap or hold to jump (holding keeps jumping every time you land). Spikes and walls end the run. Reach 100%.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], lv: null, px: 0, py: 0, vy: 0, rot: 0, air: false, jump: false, attempt: 1, pct: 0, parts: [], t: 0, win: false,
      geom() { this.gy = Math.floor(this.h * 0.74); this.sx = this.w * 0.24; this.sp = 300; },
      layout() { this.geom(); },
      build() { const L = []; let x = 700; while (x < LEN) { const k = Math.floor(rand(0, 8)), g = rand(170, 270); if (k <= 2) { L.push({ t: 's', x, w: P, h: P }); x += P; } else if (k === 3) { L.push({ t: 's', x, w: P, h: P }, { t: 's', x: x + P, w: P, h: P }); x += P * 2; } else if (k === 4) { const bh = Math.random() < 0.5 ? 30 : 60, bw = Math.floor(rand(2, 4)) * 30; L.push({ t: 'b', x, w: bw, h: bh }); x += bw; if (Math.random() < 0.5) { L.push({ t: 's', x: x + 10, w: P, h: P }); x += 40; } } else if (k === 5) { const gw = Math.floor(rand(3, 5)) * 30; L.push({ t: 'g', x, w: gw }); x += gw; } else if (k === 6) { L.push({ t: 'b', x, w: 60, h: 30 }, { t: 's', x: x + 60, w: P, h: P }, { t: 'b', x: x + 90, w: 60, h: 60 }); x += 150; } else if (k === 7 && x > 2500) { L.push({ t: 's', x, w: P, h: P }, { t: 's', x: x + P, w: P, h: P }, { t: 's', x: x + 2 * P, w: P, h: P }); x += P * 3; } else { L.push({ t: 's', x, w: P, h: P }, { t: 's', x: x + 100, w: P, h: P }); x += 130; } x += g; } this.lv = L; },
      reset() { this.geom(); if (!this.lv) this.build(); this.px = 0; this.py = this.gy - P; this.vy = 0; this.rot = 0; this.air = false; this.jump = false; this.pct = 0; this.parts = []; this.win = false; this.t = 0; this.floats = []; this.state = 'ready'; },
      enter() { this.lv = null; this.attempt = 1; this.score = 0; this.reset(); },
      bind(cv) { cv.addEventListener('pointerdown', () => { if (this.kick()) return; this.jump = true; this.jb = 0.1; }); ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { this.jump = false; })); },
      key(e) { if (e.code !== 'Space' && e.code !== 'ArrowUp') return false; if (e.type === 'keydown') { if (this.state === 'run') { if (!this.jump) this.jb = 0.1; this.jump = true; } else if (!e.repeat) this.kick(); } else this.jump = false; return true; },
      die() { this.pct = Math.min(99, Math.floor(this.px / LEN * 100)); this.score = Math.max(this.score, this.pct); this.best = Math.max(this.best, this.score); for (let i = 0; i < 16; i++) { const a = rand(0, TAU), s = rand(60, 260); this.parts.push({ x: this.px, y: this.py + P / 2, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: rand(0.3, 0.7) }); } this.shake = 0.6; this.flash = 0.3; buzz(50); sfx(120, 0.3, 0.07, 'sawtooth'); this.attempt++; const sc = this.score; this.msg = this.pct + '% - attempt ' + (this.attempt - 1); this.finish(); this.msg = this.pct + '% - attempt ' + (this.attempt - 1); this.score = sc; },
      tick(dt) {
        this.decay(dt); this.parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 600 * dt; p.l -= dt; }); this.parts = this.parts.filter(p => p.l > 0); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return; this.t += dt;
        const prevB = this.py + P; this.jb = Math.max(0, (this.jb || 0) - dt); this.px += this.sp * dt; this.vy = Math.min(this.vy + 2900 * dt, 900); this.py += this.vy * dt; let ground = null;
        if (this.px > LEN) { this.score = 100; this.best = 100; this.msg = 'LEVEL COMPLETE'; this.state = 'dead'; this.dead = 0; JING('win'); return; }
        const inGap = this.lv.some(o => o.t === 'g' && this.px + P * 0.5 > o.x && this.px + P * 0.5 < o.x + o.w);
        if (!inGap && this.py + P >= this.gy) ground = this.gy;
        for (const o of this.lv) { if (o.x > this.px + 120 || o.x + o.w < this.px - 10) continue;
          if (o.t === 's') { if (this.px + P - 7 > o.x + 6 && this.px + 7 < o.x + o.w - 6 && this.py + P - 4 > this.gy - o.h + 8) { this.die(); return; } }
          else if (o.t === 'b') { const top = this.gy - o.h; if (this.px + P > o.x + 2 && this.px < o.x + o.w - 2 && this.py + P > top) { if (prevB <= top + 12 && this.vy >= 0) ground = ground == null ? top : Math.min(ground, top); else { this.die(); return; } } } }
        if (ground != null && this.vy >= 0 && this.py + P >= ground) { this.py = ground - P; this.vy = 0; if (this.air) { this.air = false; this.rot = Math.round(this.rot / (Math.PI / 2)) * (Math.PI / 2); } if (this.jump || this.jb > 0) { this.jb = 0; this.vy = -610; this.air = true; this.r0 = this.rot; sfx(520, 0.05, 0.03, 'sine'); } } else if (ground == null) { this.air = true; }
        if (this.air) this.rot += dt * 7.48; else if (this.state === 'run' && Math.random() < 0.5) this.parts.push({ x: this.px, y: this.py + P - 2, vx: -rand(40, 120), vy: -rand(0, 60), l: rand(0.15, 0.3), dust: true });
        if (this.py > this.gy + 220) { this.die(); return; }
        this.pct = Math.floor(this.px / LEN * 100); this.score = Math.max(this.score, this.pct); this.best = Math.max(this.best, this.score);
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK, cam = this.px - this.sx, gy = this.gy; drawBg(c, w, h);
        c.fillStyle = 'rgba(255,255,255,' + (0.05 + 0.04 * Math.sin(this.t * 6)) + ')'; c.fillRect(-GM.ox, -GM.oy, GM.W, GM.H);
        c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1; for (let x = -((cam * 0.5) % 60); x < w; x += 60) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, gy); c.stroke(); }
        c.fillStyle = sk.panel; this.lv.forEach(o => { if (o.t !== 'g') return; }); 
        c.fillStyle = sk.panel; c.fillRect(0, gy, w, h - gy); c.fillStyle = sk.line; c.fillRect(0, gy - 3, w, 3); this.lv.forEach(o => { if (o.t === 'g' && o.x + o.w > cam && o.x < cam + w) { c.fillStyle = sk.bg[1]; c.fillRect(o.x - cam, gy - 3, o.w, h - gy + 3); } });
        this.lv.forEach(o => { const X = o.x - cam; if (X > w + 40 || X + o.w < -40) return; if (o.t === 's') { c.fillStyle = sk.pal[0]; c.strokeStyle = sk.fg; c.lineWidth = 2; c.beginPath(); c.moveTo(X, gy - 3); c.lineTo(X + o.w / 2, gy - o.h); c.lineTo(X + o.w, gy - 3); c.closePath(); c.fill(); c.stroke(); } else if (o.t === 'b') { c.fillStyle = sk.pal[2]; c.strokeStyle = sk.fg; c.lineWidth = 2; c.fillRect(X, gy - o.h - 3, o.w, o.h); c.strokeRect(X, gy - o.h - 3, o.w, o.h); } });
        c.fillStyle = sk.pal[1]; c.fillRect((LEN - cam), 0, 10, gy);
        this.parts.forEach(p => { c.fillStyle = sk.pal[1]; if (p.dust) { c.globalAlpha = clamp(p.l * 3, 0, 0.6); c.fillRect(p.x - cam, p.y, 3, 3); c.globalAlpha = 1; } else c.fillRect(p.x - cam, p.y, 6, 6); });
        if (this.state !== 'dead' || this.win) { c.save(); c.translate(this.sx + P / 2, this.py + P / 2); c.rotate(this.rot); c.fillStyle = sk.pal[1]; c.strokeStyle = sk.fg; c.lineWidth = 3; c.fillRect(-P / 2, -P / 2, P, P); c.strokeRect(-P / 2, -P / 2, P, P); c.fillStyle = sk.fg; c.fillRect(-P / 2 + 6, -P / 2 + 7, 6, 6); c.fillRect(P / 2 - 12, -P / 2 + 7, 6, 6); c.restore(); }
        box(c, 20, 26, w - 40, 8, { fill: 'rgba(0,0,0,.35)', r: 4, hard: 0, soft: 0, lw: 0 }); box(c, 20, 26, Math.max(6, (w - 40) * this.px / LEN), 8, { fill: sk.pal[1], r: 4, hard: 0, soft: 0, lw: 0 }); txt(c, this.pct + '%', w / 2, 56, 18, sk.fg, 'center'); txt(c, 'attempt ' + this.attempt, 16, 56, 11, sk.dim, 'left', MONO);
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  skin('rustbelt', { bg: ['#3b2f2a', '#2a211d'], pat: 'diamonds', patc: 'rgba(255,160,60,.07)', fg: '#f2e4d0', dim: '#a89580', panel: '#4a3a32', pfg: '#f2e4d0', dark: true, line: '#d98a2b', lw: 2, hard: 2, sh: '#000000', r: 4, pal: ['#e07a1f', '#ffd447', '#a0713f', '#5a5a64'], good: '#9bd16b', bad: '#e0533a', font: '"Rubik Mono One","Impact",sans-serif', fw: 400, fs: 0.78, mono: '"Roboto Mono","Courier New",monospace', mw: 700, ms: 0.9, dcase: 'upper', veil: 'rgba(42,33,29,.86)', vfg: '#f2e4d0', slide: '#2a211d', sbgc: '#2a211d', sfg: '#f2e4d0', sdim: '#b8a48e', stag: '#ffd447', tsize: 22, tfw: 400, tls: '.02em', tcase: 'uppercase', frame: 'box-shadow:0 0 0 3px #d98a2b,0 0 0 6px #2a211d' });
  skin('foundry', { bg: ['#0a0e11', '#0a0e11'], pat: 'none', fg: '#e8eef8', dim: '#a8b2c2', panel: '#121820', pfg: '#e8eef8', dark: true, line: '#ffb020', lw: 0, r: 10, pal: ['#ffb020', '#3ad6ff', '#62ff96', '#ff6a3d'], good: '#62ff96', bad: '#ff5a5a', font: '"Space Grotesk",system-ui,sans-serif', fw: 700, fs: 1, mono: '"Space Grotesk",system-ui,sans-serif', mw: 600, ms: 0.9, veil: 'rgba(6,9,14,.7)', vfg: '#ffffff', slide: '#0a0e11', sbgc: '#0a0e11', sfg: '#ffb020', sdim: '#a8b2c2', stag: '#ffb020', tsize: 22, tfw: 700, tls: '.02em', frame: '' });
  skin('casino', { bg: ['#3a0a1a', '#5a1226'], pat: 'diamonds', patc: 'rgba(255,215,100,.08)', fg: '#fff0c8', dim: '#d6a8a0', panel: '#7a1c34', pfg: '#fff0c8', dark: true, line: '#f2c14e', lw: 2, hard: 2, sh: '#1a0008', r: 10, pal: ['#e63946', '#f2c14e', '#3ac0a0', '#4a7bd6'], good: '#3ac0a0', bad: '#ff5a5a', font: '"Abril Fatface","Georgia",serif', fw: 400, fs: 1, mono: '"Courier Prime","Courier New",monospace', mw: 700, ms: 0.92, veil: 'rgba(58,10,26,.88)', vfg: '#fff0c8', slide: '#3a0a1a', sbgc: '#3a0a1a', sfg: '#fff0c8', sdim: '#e0b8b0', stag: '#f2c14e', tsize: 28, tfw: 400, tls: '0', frame: 'border-radius:20px;box-shadow:0 0 0 3px #f2c14e,0 10px 28px rgba(0,0,0,.5)' });
  skin('geometric', { bg: ['#1a6bff', '#0b2f8a'], pat: 'grid', patc: 'rgba(255,255,255,.1)', fg: '#ffffff', dim: '#bcd4ff', panel: '#0a1f5c', pfg: '#ffffff', dark: true, line: '#ffffff', lw: 2, r: 2, pal: ['#ff3b5c', '#ffe24a', '#3bd9a0', '#7a4dff'], good: '#3bd9a0', bad: '#ff3b5c', font: '"Pusab","Fredoka One","Impact",sans-serif', fw: 400, fs: 1, mono: '"Fredoka","Courier New",monospace', mw: 700, ms: 0.95, veil: 'rgba(11,47,138,.85)', vfg: '#ffffff', slide: '#0b2f8a', sbgc: '#0b2f8a', sfg: '#ffffff', sdim: '#c6dbff', stag: '#ffe24a', tsize: 28, tfw: 400, tls: '.01em', frame: 'box-shadow:0 0 0 3px #fff,0 0 30px rgba(120,160,255,.6)' });

  NEW_SLIDES.push(
    mk(makeFactory2(SKINS.foundry), 'Belt Works', SKINS.foundry, 'Mine ore, belt it to furnaces, assemble gears and circuits, research upgrades, keep the power on and launch a rocket. Pan and zoom a whole factory.', '#automation #factory #builder', 5.2e9, 1.2e9, 300e6, 'factory'),
    mk(makeHighCard(SKINS.casino), 'High Card', SKINS.casino, 'Play poker hands for chips x mult. Beat each round target and collect jokers that break the math.', '#cards #roguelike #poker', 9.9e9, 3.3e9, 1.1e9, 'cards'),
    mk(makeDash(SKINS.geometric), 'Beat Dash', SKINS.geometric, 'Tap to jump over spikes and walls. One mistake and you restart. Reach 100%.', '#rhythm #dash #impossible', 12.4e9, 4.6e9, 1.9e9, 'dash')
  );

