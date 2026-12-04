  /* ===== Classics batch (Nov 2026): Color Clash, Peg Quest, Tumble Dash, Kickoff Five, Kitchen Panic, Deep Dig ===== */

  /* ----- Color Clash: shedding card game (match colour or number; skip / reverse / draw two / wild / wild draw four).
     Solo: you + 3 computers. Online: 1v1 through turnMP; the host deals from a shuffled order + seed so both phones agree. ----- */
  function makeClash(sk) {
    const KEY = 'colorclash', CC = ['#ff5a5f', '#ffc93c', '#3ddc84', '#3fa7ff'], CN = ['RED', 'YELLOW', 'GREEN', 'BLUE'];
    const DECK = []; for (let c = 0; c < 4; c++) { DECK.push({ c, v: 0 }); for (let r = 0; r < 2; r++) for (let v = 1; v <= 12; v++) DECK.push({ c, v }); } for (let k = 0; k < 4; k++) DECK.push({ c: 4, v: 13 }, { c: 4, v: 14 });
    const BN = ['YOU', 'MILO', 'RITA', 'JAX'], sv = QG.load(KEY, { wins: 0 });
    const F = (s, w) => QG.F(s, 'Fredoka,"Baloo 2",sans-serif', w || 700);
    function cardArt(c, x, y, w, h, id, up, dim) {
      c.save(); c.translate(x, y); if (dim) c.globalAlpha = 0.55;
      c.fillStyle = 'rgba(0,0,0,.25)'; QG.rr(c, 2, 3, w, h, w * 0.14); c.fill();
      c.fillStyle = '#fffaf0'; QG.rr(c, 0, 0, w, h, w * 0.14); c.fill();
      if (!up) { c.fillStyle = '#3a2a6a'; QG.rr(c, 3, 3, w - 6, h - 6, w * 0.11); c.fill(); c.save(); QG.rr(c, 3, 3, w - 6, h - 6, w * 0.11); c.clip(); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 2; for (let k = 0; k < w + h; k += 8) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k - h, h); c.stroke(); } c.restore(); if (w > 34) QG.T(c, 'CC', w / 2, h / 2 + 1, F(w * 0.32), '#ffc93c'); c.restore(); return; }
      const d = DECK[id], col = d.c < 4 ? CC[d.c] : '#26232e'; c.fillStyle = col; QG.rr(c, 3, 3, w - 6, h - 6, w * 0.11); c.fill();
      c.save(); c.beginPath(); QG.rr(c, 3, 3, w - 6, h - 6, w * 0.11); c.clip(); c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.moveTo(0, h * 0.62); c.lineTo(w, h * 0.32); c.lineTo(w, h * 0.5); c.lineTo(0, h * 0.8); c.fill(); c.restore();
      if (d.c === 4) { const r = w * 0.27; [0, 1, 2, 3].forEach(q => { c.fillStyle = CC[q]; c.beginPath(); c.moveTo(w / 2, h / 2); c.arc(w / 2, h / 2, r, q * Math.PI / 2 - Math.PI / 2, (q + 1) * Math.PI / 2 - Math.PI / 2); c.fill(); }); c.strokeStyle = '#fffaf0'; c.lineWidth = 2; c.beginPath(); c.arc(w / 2, h / 2, r, 0, TAU); c.stroke(); if (d.v === 14) QG.T(c, '+4', w / 2, h / 2 + 1, F(w * 0.28), '#fffaf0'); }
      else { c.fillStyle = '#fffaf0'; c.beginPath(); c.ellipse(w / 2, h / 2, w * 0.3, h * 0.24, -0.35, 0, TAU); c.fill(); const s = d.v <= 9 ? String(d.v) : d.v === 12 ? '+2' : '';
        if (s) QG.T(c, s, w / 2, h / 2 + 1, F(w * (s.length > 1 ? 0.3 : 0.38)), col);
        else if (d.v === 10) { c.strokeStyle = col; c.lineWidth = w * 0.06; c.beginPath(); c.arc(w / 2, h / 2, w * 0.14, 0, TAU); c.moveTo(w / 2 - w * 0.1, h / 2 + w * 0.1); c.lineTo(w / 2 + w * 0.1, h / 2 - w * 0.1); c.stroke(); }
        else { c.fillStyle = col; const a = w * 0.12; c.beginPath(); c.moveTo(w / 2 - a, h / 2 - a * 0.4); c.lineTo(w / 2 + a * 0.5, h / 2 - a * 0.4); c.lineTo(w / 2 + a * 0.5, h / 2 - a); c.lineTo(w / 2 + a * 1.3, h / 2 - a * 0.1); c.lineTo(w / 2 + a * 0.5, h / 2 + a * 0.8); c.lineTo(w / 2 + a * 0.5, h / 2 + a * 0.2); c.lineTo(w / 2 - a, h / 2 + a * 0.2); c.closePath(); c.fill(); c.save(); c.translate(w, h); c.rotate(Math.PI); c.globalAlpha = 0.55; c.beginPath(); c.moveTo(w / 2 - a, h / 2 - a * 0.4); c.lineTo(w / 2 + a * 0.5, h / 2 - a * 0.4); c.lineTo(w / 2 + a * 0.5, h / 2 - a); c.lineTo(w / 2 + a * 1.3, h / 2 - a * 0.1); c.lineTo(w / 2 + a * 0.5, h / 2 + a * 0.8); c.lineTo(w / 2 + a * 0.5, h / 2 + a * 0.2); c.lineTo(w / 2 - a, h / 2 + a * 0.2); c.closePath(); c.fill(); c.restore(); }
        const cs = d.v <= 9 ? String(d.v) : d.v === 10 ? 'S' : d.v === 11 ? 'R' : '+2'; QG.T(c, cs, w * 0.17, h * 0.12, F(w * 0.16), '#fffaf0'); }
      c.restore();
    }
    return Object.assign({
      sk, hold: true, title: 'Color Clash', how: 'Match the colour or the number. Skip, reverse and draw-two cards mess with the next player. First to empty their hand wins.', fsAspect: 0.66,
      state: 'ready', score: sv.wins | 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      hands: [], pile: [], disc: [], cur: 0, turn: 0, dir: 1, n: 4, wait: 0, pickId: -1, over: false, R: null, rs: 0, wins: sv.wins | 0, shout: null, anim: null,
      setup(order, seed, n) {
        this.n = n; this.R = mulberry(seed | 0); this.rs = seed | 0; this.pile = order.slice(); this.hands = []; for (let i = 0; i < n; i++) this.hands.push(this.pile.splice(0, 7));
        let k = 0; while (DECK[this.pile[k]].v > 9) k++; this.disc = [this.pile.splice(k, 1)[0]]; this.cur = DECK[this.disc[0]].c; this.turn = 0; this.dir = 1; this.over = false; this.pickId = -1; this.wait = 0; this.shout = null;
      },
      reset() { const o = shuf(DECK.map((_, i) => i)); this.setup(o, (Math.random() * 1e9) | 0, 4); this.state = 'ready'; },
      enter() { if (this.net) return; if (this.state !== 'run') this.reset(); },
      me() { return this.net ? this.net.side : 0; },
      who(s) { const N = this.net; return !N ? BN[s] : N.side === s ? 'YOU' : String(N.names[s] || '?').toUpperCase().slice(0, 8); },
      top() { return DECK[this.disc[this.disc.length - 1]]; },
      ok(id) { const d = DECK[id], t = this.top(); return d.c === 4 || d.c === this.cur || (d.v === t.v && t.c < 4); },
      nxt(k) { return ((this.turn + this.dir * (k || 1)) % this.n + this.n * 4) % this.n; },
      drawN(s, n) { for (let i = 0; i < n; i++) { if (!this.pile.length) { const top = this.disc.pop(); const r = this.disc; for (let j = r.length - 1; j > 0; j--) { const q = Math.floor(this.R() * (j + 1)); const t = r[j]; r[j] = r[q]; r[q] = t; } this.pile = r; this.disc = [top]; } if (!this.pile.length) return; this.hands[s].push(this.pile.shift()); } },
      play(s, id, col) {
        if (this.over || s !== this.turn) return false; const h = this.hands[s], i = h.indexOf(id); if (i < 0 || !this.ok(id)) return false; const d = DECK[id]; if (d.c === 4 && !(col >= 0 && col <= 3)) return false;
        h.splice(i, 1); this.disc.push(id); this.cur = d.c === 4 ? col : d.c; this.anim = { id, s, t: 0 }; sfx(520 + d.v * 20, 0.05, 0.04, 'triangle');
        if (h.length === 1) { this.shout = { s, t: 1.6 }; sfx(880, 0.12, 0.04, 'square'); }
        if (!h.length) { this.over = true; this.wait = 0.9; this.winner = s; return true; }
        let adv = 1; if (d.v === 10) adv = 2; else if (d.v === 11) { if (this.n === 2) adv = 2; else this.dir *= -1; } else if (d.v === 12) { this.drawN(this.nxt(), 2); adv = 2; } else if (d.v === 14) { this.drawN(this.nxt(), 4); adv = 2; }
        if (adv === 2 && d.v !== 11) { this.floats.push({ t: d.v === 10 ? 'SKIP!' : d.v === 12 ? '+2' : '+4', x: this.w / 2, y: this.h * 0.42, age: 0, c: 'bad' }); }
        this.turn = this.nxt(adv); this.botWait(); return true;
      },
      draw1(s) { if (this.over || s !== this.turn) return false; this.drawN(s, 1); sfx(300, 0.04, 0.03, 'triangle'); this.turn = this.nxt(1); this.botWait(); return true; },
      botWait() { if (!this.net && this.turn !== 0 && !this.over) this.wait = 0.75 + Math.random() * 0.4; },
      bot(s) {
        const h = this.hands[s], ok = h.filter(id => this.ok(id)); if (!ok.length) { this.draw1(s); return; }
        const nextN = this.hands[this.nxt()].length, sc = id => { const d = DECK[id]; let v = d.c === 4 ? -5 : d.c === this.cur ? 4 : 2; if (d.v >= 10 && d.v <= 12) v += nextN <= 2 ? 6 : 1; if (d.v === 14) v += nextN <= 2 ? 8 : -3; return v + Math.random(); };
        const id = ok.sort((a, b) => sc(b) - sc(a))[0], cnt = [0, 0, 0, 0]; h.forEach(q => { if (DECK[q].c < 4) cnt[DECK[q].c]++; }); this.play(s, id, cnt.indexOf(Math.max(...cnt)));
      },
      end() {
        const s = this.winner; if (this.net) { this.mpOver(s, s === this.me() ? 'You emptied your hand.' : this.who(s) + ' emptied their hand.'); return; }
        this.state = 'dead'; this.dead = 0; if (s === 0) { this.wins++; this.msg = 'You win!'; JING('win'); } else { this.msg = BN[s] + ' wins.'; JING('over'); } this.score = this.wins; QG.save(KEY, { wins: this.wins });
      },
      geo() { const w = this.w, h = this.h, cw = Math.min(70, w / 5.4), ch = cw * 1.45; return { cw, ch, hy: h - ch - 28, cx: w / 2, cy: h * 0.42 }; },
      handPos(i, n) { const g = this.geo(), sp = n > 1 ? Math.min(g.cw + 6, (this.w - 24 - g.cw) / (n - 1)) : 0, tot = sp * (n - 1) + g.cw; return this.w / 2 - tot / 2 + i * sp; },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          if (this.mpTap(cv, e)) return; if (this.state !== 'run' || this.over) return; const p = ptrPos(cv, e), g = this.geo(), me = this.me();
          if (this.pickId >= 0) { for (let k = 0; k < 4; k++) { const bx = g.cx - 92 + k * 46, by = g.cy + g.ch * 0.75; if (Math.hypot(p[0] - bx - 20, p[1] - by - 20) < 24) { const id = this.pickId; this.pickId = -1; if (this.net) this.mpLocal({ k: 'p', id, c: k }); else this.play(me, id, k); return; } } this.pickId = -1; return; }
          if (this.turn !== me || (this.net && this.net.side < 0)) return;
          if (Math.abs(p[0] - (g.cx - g.cw - 10)) < g.cw * 0.7 && Math.abs(p[1] - g.cy) < g.ch * 0.6) { if (this.net) this.mpLocal({ k: 'd' }); else this.draw1(me); return; }
          const h = this.hands[me]; for (let i = h.length - 1; i >= 0; i--) { const x = this.handPos(i, h.length), y = g.hy - (this.ok(h[i]) ? 10 : 0); if (p[0] >= x && p[0] <= x + g.cw && p[1] >= y && p[1] <= y + g.ch) { if (!this.ok(h[i])) { sfx(150, 0.05, 0.03, 'square'); return; } if (DECK[h[i]].c === 4) { this.pickId = h[i]; return; } if (this.net) this.mpLocal({ k: 'p', id: h[i], c: -1 }); else this.play(me, h[i], -1); return; } }
        });
      },
      tick(dt) {
        this.decay(dt); if (this.shout) { this.shout.t -= dt; if (this.shout.t <= 0) this.shout = null; } if (this.anim) { this.anim.t += dt * 4; if (this.anim.t >= 1) this.anim = null; }
        if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) { this.wait = 0; if (this.over) this.end(); else if (!this.net && this.turn !== 0) this.bot(this.turn); } }
      },
      mpSetup() { return { o: shuf(DECK.map((_, i) => i)), s: (Math.random() * 1e9) | 0 }; },
      mpInit(data) { this.setup(data.x.o, data.x.s, 2); },
      mpTurnSide() { return this.turn; },
      mpDo(m, side) { if (!m) return false; const ok = m.k === 'd' ? this.draw1(side) : this.play(side, m.id | 0, m.c | 0); if (ok && this.over) this.wait = 0.9; return ok; },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, g = this.geo(), me = this.me(), N = this.net;
        let gr = c.createRadialGradient(w / 2, h * 0.45, 20, w / 2, h * 0.45, Math.max(w, h) * 0.8); gr.addColorStop(0, '#3a8a5a'); gr.addColorStop(1, '#1a4a32'); c.fillStyle = gr; c.fillRect(-this.ox, -this.oy, this.W, this.H);
        c.globalAlpha = 0.07; c.strokeStyle = '#fff'; c.lineWidth = 1; for (let k = -h; k < w + h; k += 14) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + h * 0.6, h); c.stroke(); } c.globalAlpha = 1;
        QG.T(c, 'COLOR CLASH', w / 2, 34, F(26), '#ffc93c');
        const opp = []; for (let s = 0; s < this.n; s++) if (s !== me) opp.push(s);
        opp.forEach((s, k) => { const x = w * (k + 1) / (opp.length + 1), y = 78, act = this.turn === s && this.state === 'run' && !this.over; c.fillStyle = act ? '#ffc93c' : 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(x, y, 17, 0, TAU); c.fill(); QG.T(c, this.who(s).slice(0, 1), x, y + 1, F(16), act ? '#26232e' : '#fffaf0'); QG.T(c, this.who(s), x, y + 26, F(11, 600), '#fffaf0');
          const n = this.hands[s] ? this.hands[s].length : 0, cw = 16, sp = Math.min(6, 60 / Math.max(1, n)); for (let i = 0; i < Math.min(n, 14); i++) cardArt(c, x - (Math.min(n, 14) * sp) / 2 + i * sp - cw / 2 + 4, y + 36, cw, cw * 1.45, 0, false); QG.T(c, n + (n === 1 ? ' CARD' : ' CARDS'), x, y + 72, F(11), n === 1 ? '#ff6a5a' : '#ffc93c');
          if (this.shout && this.shout.s === s) QG.T(c, 'LAST CARD!', x, y - 26, F(13), '#ff5a5f'); });
        cardArt(c, g.cx - g.cw * 1.5 - 10, g.cy - g.ch / 2, g.cw, g.ch, 0, false); if (this.turn === me && this.state === 'run' && !this.over) QG.T(c, 'DRAW', g.cx - g.cw - 10, g.cy + g.ch / 2 + 12, F(11), '#fffaf0');
        c.strokeStyle = CC[this.cur]; c.lineWidth = 5; c.beginPath(); c.arc(g.cx + g.cw * 0.5 + 10, g.cy, g.ch * 0.72, 0, TAU); c.stroke();
        const ang = (this.dir > 0 ? 1 : -1) * G0t(); c.save(); c.translate(g.cx + g.cw * 0.5 + 10, g.cy); c.rotate(ang); c.fillStyle = CC[this.cur]; c.beginPath(); c.moveTo(g.ch * 0.72, -7); c.lineTo(g.ch * 0.72 + 8 * this.dir, 0); c.lineTo(g.ch * 0.72, 7); c.fill(); c.restore();
        const n0 = this.disc.length; for (let k = Math.max(0, n0 - 3); k < n0; k++) { const id = this.disc[k]; let x = g.cx + 10, y = g.cy - g.ch / 2, r = ((id * 37) % 13 - 6) * 0.02; if (k === n0 - 1 && this.anim) { const t = this.anim.t, sx = this.anim.s === me ? w / 2 : w / 2, sy = this.anim.s === me ? g.hy : 100; x = sx + (x - sx) * t; y = sy + (y - sy) * t; } c.save(); c.translate(x + g.cw / 2, y + g.ch / 2); c.rotate(r); cardArt(c, -g.cw / 2, -g.ch / 2, g.cw, g.ch, id, true); c.restore(); }
        QG.T(c, CN[this.cur], g.cx + g.cw * 0.5 + 10, g.cy + g.ch * 0.72 + 14, F(11), CC[this.cur]);
        const hand = this.hands[me] || [], myTurn = this.turn === me && this.state === 'run' && !this.over;
        hand.forEach((id, i) => { const ok = myTurn && this.ok(id); cardArt(c, this.handPos(i, hand.length), g.hy - (ok ? 10 : 0), g.cw, g.ch, id, true, myTurn && !ok); });
        if (this.state === 'run' && !this.over) QG.T(c, myTurn ? 'YOUR TURN' : (this.who(this.turn) + (N ? "'S TURN" : ' is thinking...')), w / 2, g.hy - 24, F(14), myTurn ? '#ffc93c' : '#d8f0e0');
        if (this.shout && this.shout.s === me) QG.T(c, 'LAST CARD!', w / 2, g.hy - 44, F(18), '#ff5a5f');
        if (this.pickId >= 0) { c.fillStyle = 'rgba(0,0,0,.55)'; QG.rr(c, g.cx - 104, g.cy + g.ch * 0.75 - 26, 208, 78, 14); c.fill(); QG.T(c, 'PICK A COLOUR', g.cx, g.cy + g.ch * 0.75 - 12, F(12), '#fffaf0'); for (let k = 0; k < 4; k++) { c.fillStyle = CC[k]; c.beginPath(); c.arc(g.cx - 92 + k * 46 + 20, g.cy + g.ch * 0.75 + 20, 18, 0, TAU); c.fill(); } }
        drawFloats(c, this);
        if (N) this.mpVeil(); else QG.veil1(this, 'Wins: ' + this.wins); this.drawFbtn(c);
      }
    }, MIX, turnMP('clash', 'Color Clash'));
  }
  const G0t = () => performance.now() / 1000;
  skin('colorclash', { bg: ['#3a8a5a', '#1a4a32'], pat: 'none', patc: 'rgba(0,0,0,0)', fg: '#fffaf0', dim: '#bfe8cc', panel: '#fffaf0', pfg: '#26232e', dark: true, line: '#ffc93c', lw: 0, r: 16, pal: ['#ff5a5f', '#ffc93c', '#3ddc84', '#3fa7ff'], good: '#ffc93c', bad: '#ff5a5f', font: 'Fredoka,"Baloo 2",sans-serif', fw: 700, fs: 1, mono: 'Nunito,sans-serif', mw: 700, ms: 1, veil: 'rgba(20,50,34,.75)', vfg: '#fffaf0', slide: '#1a4a32', sbgc: '#1a4a32', sfg: '#fffaf0', sdim: '#bfe8cc', stag: '#ffc93c', tsize: 30, tfw: 700, tls: '0', frame: '' });
  NEW_SLIDES.push(mk(makeClash(SKINS.colorclash), 'Color Clash', SKINS.colorclash, 'The family card-table classic: match the colour or the number, slap down skips, reverses and draw-fours, and be first to empty your hand. Three computer rivals, or a friend online.', '#cardgame #familygame #2player', 16.2e9, 3.9e9, 2.7e9, 'clash'));

