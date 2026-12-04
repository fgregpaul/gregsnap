  /* ===== stage 5a: checkers, fleet, pinball, darts, bowling ===== */

  /* --- Checkers --- */
  function makeCheckers(sk, opt) {
    const inb = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
    const start = () => { const b = []; for (let r = 0; r < 8; r++) { b.push([]); for (let c = 0; c < 8; c++) b[r].push(r < 3 && (r + c) % 2 ? 'b' : r > 4 && (r + c) % 2 ? 'r' : null); } return b; };
    const side = p => p && p.toLowerCase();
    const dirsOf = p => p === 'R' || p === 'B' ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : p === 'r' ? [[-1, -1], [-1, 1]] : [[1, -1], [1, 1]];
    const kingRow = s => s === 'r' ? 0 : 7;
    const seqs = (b, r, c, p, path, caps, out) => {
      let any = false;
      for (const d of dirsOf(p)) {
        const mr = r + d[0], mc = c + d[1], lr = r + 2 * d[0], lc = c + 2 * d[1];
        if (!inb(lr, lc) || !b[mr][mc] || side(b[mr][mc]) === side(p) || b[lr][lc] || caps.some(q => q[0] === mr && q[1] === mc)) continue;
        any = true; const np = path.concat([[lr, lc]]), nc = caps.concat([[mr, mc]]);
        if (lr === kingRow(side(p)) && p === side(p)) out.push({ path: np, caps: nc }); else seqs(b, lr, lc, p, np, nc, out);
      }
      if (!any && caps.length) out.push({ path, caps });
    };
    const gen = (b, s) => {
      const jumps = [], steps = [];
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const p = b[r][c]; if (!p || side(p) !== s) continue;
        b[r][c] = null; seqs(b, r, c, p, [[r, c]], [], jumps); b[r][c] = p;
        for (const d of dirsOf(p)) { const nr = r + d[0], nc = c + d[1]; if (inb(nr, nc) && !b[nr][nc]) steps.push({ path: [[r, c], [nr, nc]], caps: [] }); }
      }
      return jumps.length ? jumps : steps;
    };
    const apply = (b, m) => { const f = m.path[0], t = m.path[m.path.length - 1]; let p = b[f[0]][f[1]]; b[f[0]][f[1]] = null; m.caps.forEach(q => { b[q[0]][q[1]] = null; }); if (t[0] === kingRow(side(p))) p = p.toUpperCase(); b[t[0]][t[1]] = p; };
    const copy = b => b.map(r => r.slice());
    const evalB = b => { let s = 0; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const p = b[r][c]; if (!p) continue; const k = p === 'B' || p === 'R', v = k ? 170 : 100 + (p === 'b' ? r : 7 - r) * 4 + (c > 1 && c < 6 ? 3 : 0); s += side(p) === 'b' ? v : -v; } return s; };
    const search = (b, d, al, be, s, ply) => {
      const ms = gen(b, s); if (!ms.length) return s === 'b' ? -10000 + ply : 10000 - ply; if (d === 0) return evalB(b);
      let best = s === 'b' ? -1e9 : 1e9;
      for (const m of ms) { const nb = copy(b); apply(nb, m); const v = search(nb, d - 1, al, be, s === 'b' ? 'r' : 'b', ply + 1); if (s === 'b') { best = Math.max(best, v); al = Math.max(al, v); } else { best = Math.min(best, v); be = Math.min(be, v); } if (al >= be) break; }
      return best;
    };
    return Object.assign({
      sk, hold: true, title: 'Checkers', how: 'You are the red pieces. Tap a piece, then tap where it should jump or move.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], b: null, turn: 'r', sel: null, opts: [], last: null, think: 0, over: false, ply: 0, status: '', keep: false,
      geom() { this.cs = Math.floor(Math.min((this.w - 14) / 8, (this.h - 170) / 8)); this.gx = Math.floor((this.w - this.cs * 8) / 2); this.gy = 80; },
      layout() { this.geom(); },
      reset() { this.geom(); this.flip = false; this.b = start(); this.turn = 'r'; this.sel = null; this.opts = []; this.last = null; this.think = 0; this.over = false; this.ply = 0; this.status = 'Your move'; this.floats = []; if (!this.keep) this.score = 0; this.keep = false; this.state = 'ready'; },
      enter() { if (this.net) return; this.reset(); },
      flip: false, vr(r) { return this.flip ? 7 - r : r; },
      myCol() { return this.net ? (this.net.side === 1 ? 'b' : 'r') : 'r'; },
      mpInit() { this.flip = this.net.side === 1; this.status = this.turnName(); },
      mpTurnSide() { return this.turn === 'r' ? 0 : 1; },
      mpDo(m, side) {
        const col = side ? 'b' : 'r'; if (this.over || this.turn !== col || !m || !m.path) return false;
        const key = JSON.stringify(m.path), mv = gen(this.b, col).find(x => JSON.stringify(x.path) === key); if (!mv) return false;
        this.play(mv, col); return true;
      },
      endCheck() {
        this.ply++; const ms = gen(this.b, this.turn);
        if (this.net) {
          if (!ms.length) { this.mpOver(this.turn === 'r' ? 1 : 0, ''); return; }
          if (this.ply > 140) { this.mpOver(-1, 'Draw.'); return; }
          this.status = this.turnName() + (this.mpTurnSide() === this.net.side && ms[0].caps.length ? ' (must jump)' : ''); return;
        }
        if (!ms.length) { this.over = true; if (this.turn === 'b') { this.score += 100; this.best = Math.max(this.best, this.score); this.keep = true; this.msg = 'You win!'; this.state = 'dead'; this.dead = 0; JING('win'); } else { this.msg = 'The computer wins.'; this.finish(); this.msg = 'The computer wins.'; } return; }
        if (this.ply > 140) { this.over = true; this.keep = true; this.msg = 'Draw.'; this.state = 'dead'; this.dead = 0; return; }
        this.status = this.turn === 'r' ? 'Your move' + (ms[0].caps.length ? ' (you must jump)' : '') : 'Computer is thinking...'; if (this.turn === 'b') this.think = 0.45;
      },
      play(m, who) {
        apply(this.b, m); this.last = [m.path[0], m.path[m.path.length - 1]]; this.sel = null; this.opts = []; sfx(m.caps.length ? 230 : 340, 0.07, 0.06, m.caps.length ? 'square' : 'triangle'); if (m.caps.length) buzz(10);
        if (who === this.myCol() && m.caps.length) { const pts = m.caps.length * 10; this.score += pts; this.best = Math.max(this.best, this.score); const t = m.path[m.path.length - 1]; this.floats.push({ t: '+' + pts, x: this.gx + (this.flip ? 7 - t[1] : t[1]) * this.cs + this.cs / 2, y: this.gy + this.vr(t[0]) * this.cs, age: 0, c: 'good' }); }
        this.turn = who === 'r' ? 'b' : 'r'; this.endCheck();
      },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          if (this.mp && this.mpTap(cv, e)) return; if (!this.net && this.kick()) return;
          const me = this.myCol(); if (this.state !== 'run' || this.over || this.turn !== me || (this.net && this.net.side < 0)) return;
          const p = ptrPos(cv, e), sc = Math.floor((p[0] - this.gx) / this.cs), sr = Math.floor((p[1] - this.gy) / this.cs); if (!inb(sr, sc)) { this.sel = null; this.opts = []; return; }
          const r = this.vr(sr), c = this.flip ? 7 - sc : sc;
          const mv = this.opts.find(m => { const t = m.path[m.path.length - 1]; return t[0] === r && t[1] === c; }); if (mv) { if (this.net) this.mpLocal({ path: mv.path }); else this.play(mv, 'r'); return; }
          const pc = this.b[r][c]; if (pc && side(pc) === me) { this.sel = [r, c]; this.opts = gen(this.b, me).filter(m => m.path[0][0] === r && m.path[0][1] === c); sfx(420, 0.03, 0.03); if (!this.opts.length) this.floats.push({ t: gen(this.b, me)[0] && gen(this.b, me)[0].caps.length ? 'must jump' : 'blocked', x: this.gx + sc * this.cs + this.cs / 2, y: this.gy + sr * this.cs, age: 0, c: 'bad' }); } else { this.sel = null; this.opts = []; }
        });
      },
      tick(dt) {
        this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        if (this.think > 0 && !this.net) { this.think -= dt; if (this.think <= 0 && !this.over) { const ms = gen(this.b, 'b'); let best = null, bs = -1e9; ms.forEach(m => { const nb = copy(this.b); apply(nb, m); const v = search(nb, 5, -1e9, 1e9, 'r', 1) + rand(0, 6); if (v > bs) { bs = v; best = m; } }); if (best) this.play(best, 'b'); } }
      },
      draw() {
        const c = this.ctx, w = this.w, sk = SK, cs = this.cs, gx = this.gx, gy = this.gy;
        drawBg(c, w, this.h);
        const V = r => this.flip ? 7 - r : r;
        txt(c, 'CHECKERS', w / 2, 30, 24, sk.fg, 'center'); txt(c, this.net ? 'vs ' + String(this.oppName()).slice(0, 12) : 'SCORE ' + this.score, 16, 58, 11, sk.dim, 'left', MONO); txt(c, this.status, w - 14, 58, 11, sk.fg, 'right', MONO);
        box(c, gx - 6, gy - 6, cs * 8 + 12, cs * 8 + 12, { fill: sk.dim, r: Math.min(sk.r, 6), hard: Math.min(sk.hard, 3), soft: 0, lw: sk.lw });
        for (let r = 0; r < 8; r++) for (let q = 0; q < 8; q++) {
          const X = gx + V(q) * cs, Y = gy + V(r) * cs, dark = (r + q) % 2; c.fillStyle = dark ? sk.pal[2] : sk.panel; c.fillRect(X, Y, cs, cs);
          if (this.last && ((this.last[0][0] === r && this.last[0][1] === q) || (this.last[1][0] === r && this.last[1][1] === q))) { c.fillStyle = 'rgba(255,230,90,.4)'; c.fillRect(X, Y, cs, cs); }
          if (this.sel && this.sel[0] === r && this.sel[1] === q) { c.fillStyle = 'rgba(120,255,160,.5)'; c.fillRect(X, Y, cs, cs); }
        }
        for (let r = 0; r < 8; r++) for (let q = 0; q < 8; q++) {
          const p = this.b[r][q]; if (!p) continue; const X = gx + V(q) * cs + cs / 2, Y = gy + V(r) * cs + cs / 2, red = side(p) === 'r', f = red ? sk.pal[0] : sk.fg === '#ffffff' ? '#333333' : '#242424', king = p === 'R' || p === 'B';
          c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.arc(X + 1.5, Y + 3, cs * 0.38, 0, TAU); c.fill(); dot(c, X, Y, cs * 0.38, f, { lw: sk.lw ? Math.min(2, sk.lw) : 0 });
          c.beginPath(); c.arc(X, Y, cs * 0.26, 0, TAU); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.35)'; c.stroke();
          if (king) { c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(X - cs * 0.16, Y + cs * 0.08); c.lineTo(X - cs * 0.18, Y - cs * 0.1); c.lineTo(X - cs * 0.07, Y - 0.02 * cs); c.lineTo(X, Y - cs * 0.14); c.lineTo(X + cs * 0.07, Y - 0.02 * cs); c.lineTo(X + cs * 0.18, Y - cs * 0.1); c.lineTo(X + cs * 0.16, Y + cs * 0.08); c.closePath(); c.fill(); }
        }
        this.opts.forEach(m => { const t = m.path[m.path.length - 1]; dot(c, gx + V(t[1]) * cs + cs / 2, gy + V(t[0]) * cs + cs / 2, cs * 0.14, m.caps.length ? 'rgba(220,50,50,.85)' : 'rgba(40,200,110,.8)', { lw: 0 }); });
        txt(c, this.net ? (this.net.side < 0 ? 'Watching ' + this.net.names[0] + ' (red) vs ' + this.net.names[1] + ' (black)' : 'You are ' + (this.myCol() === 'r' ? 'red' : 'black') + '. Captures are forced.') : 'You are red. Captures are forced.', w / 2, gy + cs * 8 + 28, 11, sk.dim, 'center', MONO);
        drawFloats(c, this); flashFx(c, this); if (this.net) this.mpVeil(); else endVeil(this); if (this.mp) this.drawFbtn(c);
      }
    }, MIX, opt && opt.mp ? turnMP('checkers', 'Checkers') : {});
  }

