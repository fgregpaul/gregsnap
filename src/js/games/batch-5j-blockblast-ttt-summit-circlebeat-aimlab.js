  /* ===== stage 5j: block blast, tic tac toe, summit, circle beat, aim lab ===== */

  function makeBlast(sk) {
    const N = 8, SH = [[[0,0]],[[0,0],[1,0]],[[0,0],[0,1]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[2,0],[3,0]],[[0,0],[0,1],[0,2],[0,3]],[[0,0],[1,0],[2,0],[3,0],[4,0]],[[0,0],[0,1],[0,2],[0,3],[0,4]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]],[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]],[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]],[[0,0],[0,1],[1,1]],[[1,0],[0,1],[1,1]],[[0,0],[1,0],[0,1]],[[0,0],[1,0],[1,1]],[[0,0],[0,1],[0,2],[1,2]],[[1,0],[1,1],[1,2],[0,2]],[[0,0],[1,0],[2,0],[2,1]],[[0,0],[1,0],[2,0],[1,1]],[[1,0],[0,1],[1,1],[2,1]],[[0,0],[1,0],[1,1],[2,1]],[[1,0],[2,0],[0,1],[1,1]],[[0,0],[0,1],[0,2],[1,0],[2,0]],[[0,0],[1,1]]];
    const COLS = ['#ff5e5b', '#ffb03b', '#ffe14d', '#3ddc84', '#38b6ff', '#8f6bff', '#ff6bd6'];
    return Object.assign({
      sk, hold: true, title: 'Block Blast', how: 'Drag a block from the tray onto the board. Fill a whole row or column to clear it. Clear lines back to back for a combo. Game over when nothing fits.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      geom() { this.cs = Math.floor(Math.min((this.w - 20) / N, (this.h - 210) / N)); this.gx = Math.floor((this.w - this.cs * N) / 2); this.gy = 52; this.ty = this.gy + this.cs * N + 24; this.th = Math.max(90, this.h - this.ty - 8); },
      layout() { this.geom(); },
      reset() { this.geom(); this.g = []; for (let i = 0; i < N * N; i++) this.g.push(null); this.tray = []; this.fill(); this.drag = null; this.combo = 0; this.score = 0; this.clr = []; this.floats = []; this.state = 'ready'; this.moves = 0; },
      enter() { this.reset(); },
      fits(sh, c, r) { for (const [dx, dy] of sh) { const x = c + dx, y = r + dy; if (x < 0 || y < 0 || x >= N || y >= N || this.g[y * N + x]) return false; } return true; },
      anyFit(sh) { for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (this.fits(sh, c, r)) return true; return false; },
      fill() { const pool = shuf(SH); const out = []; for (let i = 0; i < 3; i++) { let s = pick(SH); if (i === 0) { const ok = pool.find(p => this.anyFit(p)); if (ok) s = ok; } out.push({ sh: s, col: pick(COLS) }); } this.tray = out; },
      dims(sh) { let mx = 0, my = 0; sh.forEach(([x, y]) => { mx = Math.max(mx, x); my = Math.max(my, y); }); return [mx + 1, my + 1]; },
      slotX(i) { return (this.w / 3) * i + this.w / 6; },
      anchor(p, i) { const [dw, dh] = this.dims(this.tray[i == null ? this.drag.i : i].sh); return [p[0] - dw * this.cs / 2, p[1] - dh * this.cs - 46]; },
      cellAt(p, i) { const a = this.anchor(p, i); return [Math.round((a[0] - this.gx) / this.cs), Math.round((a[1] - this.gy) / this.cs)]; },
      place(i, c, r) {
        const t = this.tray[i]; t.sh.forEach(([dx, dy]) => { this.g[(r + dy) * N + c + dx] = t.col; }); this.tray[i] = null; this.moves++;
        let pts = t.sh.length; const rows = [], cols = []; for (let y = 0; y < N; y++) { let f = true; for (let x = 0; x < N; x++) if (!this.g[y * N + x]) f = false; if (f) rows.push(y); } for (let x = 0; x < N; x++) { let f = true; for (let y = 0; y < N; y++) if (!this.g[y * N + x]) f = false; if (f) cols.push(x); }
        const lines = rows.length + cols.length;
        if (lines) { this.combo++; const gain = lines * 10 * lines + (this.combo > 1 ? this.combo * 10 : 0); pts += gain; const cells = new Set(); rows.forEach(y => { for (let x = 0; x < N; x++) cells.add(y * N + x); }); cols.forEach(x => { for (let y = 0; y < N; y++) cells.add(y * N + x); }); cells.forEach(k => { this.clr.push({ k, col: this.g[k], t: 0.35 }); this.g[k] = null; }); this.floats.push({ t: (lines > 1 ? lines + ' lines ' : '') + (this.combo > 1 ? 'combo x' + this.combo + ' ' : '') + '+' + pts, x: this.w / 2, y: this.gy + this.cs * N / 2, age: 0, c: 'good' }); sfx(440 + lines * 110, 0.2, 0.05, 'sine'); if (this.g.every(v => !v)) { pts += 300; this.floats.push({ t: 'Board clear! +300', x: this.w / 2, y: this.gy + 40, age: 0, c: 'good' }); } }
        else { sfx(330, 0.05, 0.03, 'sine'); this.since = (this.since || 0) + 1; if (this.since >= 3) this.combo = 0; }
        if (lines) this.since = 0;
        this.score += pts; this.best = Math.max(this.best, this.score);
        if (this.tray.every(x => !x)) this.fill();
        if (!this.tray.some(x => x && this.anyFit(x.sh))) { this.msg = 'No room left. Score ' + this.score; this.state = 'dead'; this.dead = 0; JING('over'); }
      },
      bind(cv) {
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; this.geom(); const p = ptrPos(cv, e); if (p[1] < this.ty - 10) return; const i = clamp(Math.floor(p[0] / (this.w / 3)), 0, 2); if (!this.tray[i]) return; this.drag = { i, p, id: e.pointerId }; try { cv.setPointerCapture(e.pointerId); } catch (_) {} sfx(520, 0.03, 0.02, 'sine'); });
        cv.addEventListener('pointermove', e => { if (this.drag && this.drag.id === e.pointerId) this.drag.p = ptrPos(cv, e); });
        const up = e => { if (!this.drag || this.drag.id !== e.pointerId) return; const d = this.drag; this.drag = null; if (this.state !== 'run') return; if (!this.tray[d.i]) return; const [c, r] = this.cellAt(d.p, d.i); if (this.tray[d.i] && this.fits(this.tray[d.i].sh, c, r)) this.place(d.i, c, r); };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', e => { if (this.drag && this.drag.id === e.pointerId) this.drag = null; }); },
      key(e) { return false; },
      tick(dt) { this.decay(dt); this.clr.forEach(q => q.t -= dt); this.clr = this.clr.filter(q => q.t > 0); if (this.state === 'dead') this.dead += dt; },
      cell(c, x, y, s, col, a) { c.globalAlpha = a == null ? 1 : a; c.fillStyle = col; c.fillRect(x + 1, y + 1, s - 2, s - 2); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 1, y + 1, s - 2, Math.max(2, s * 0.16)); c.fillRect(x + 1, y + 1, Math.max(2, s * 0.16), s - 2); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(x + 1, y + s - 1 - s * 0.14, s - 2, s * 0.14); c.fillRect(x + s - 1 - s * 0.14, y + 1, s * 0.14, s - 2); c.globalAlpha = 1; },
      draw() {
        const c = this.ctx, w = this.w, sk = SK, cs = this.cs; this.geom(); drawBg(c, w, this.h); const gx = this.gx, gy = this.gy;
        txt(c, String(this.score), w / 2, 36, 28, sk.fg, 'center'); txt(c, 'best ' + this.best, 14, 30, 11, sk.dim, 'left', MONO); if (this.combo > 1) txt(c, 'combo x' + this.combo, w - 14, 30, 11, sk.pal[2], 'right', MONO);
        box(c, gx - 6, gy - 6, cs * N + 12, cs * N + 12, { fill: 'rgba(0,0,0,.28)', r: 10, hard: 0, soft: 0, lw: 0 });
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = this.g[y * N + x]; if (v) this.cell(c, gx + x * cs, gy + y * cs, cs, v); else { c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(gx + x * cs + 1, gy + y * cs + 1, cs - 2, cs - 2); } }
        this.clr.forEach(q => { const x = q.k % N, y = Math.floor(q.k / N), s = cs * (q.t / 0.35); this.cell(c, gx + x * cs + (cs - s) / 2, gy + y * cs + (cs - s) / 2, s, q.col, q.t / 0.35); });
        if (this.drag && this.tray[this.drag.i]) { const t = this.tray[this.drag.i], [cc, rr] = this.cellAt(this.drag.p); if (this.fits(t.sh, cc, rr)) { t.sh.forEach(([dx, dy]) => this.cell(c, gx + (cc + dx) * cs, gy + (rr + dy) * cs, cs, t.col, 0.35)); }
          const a = this.anchor(this.drag.p); t.sh.forEach(([dx, dy]) => this.cell(c, a[0] + dx * cs, a[1] + dy * cs, cs, t.col)); }
        this.tray.forEach((t, i) => { if (!t || (this.drag && this.drag.i === i)) return; const s = Math.min(cs * 0.55, 22), [dw, dh] = this.dims(t.sh), ox = this.slotX(i) - dw * s / 2, oy = this.ty + this.th / 2 - dh * s / 2 - 6; const ok = this.anyFit(t.sh); t.sh.forEach(([dx, dy]) => this.cell(c, ox + dx * s, oy + dy * s, s, t.col, ok ? 1 : 0.3)); });
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  function makeTTT(sk) {
    const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]], LV = ['EASY', 'NORMAL', 'IMPOSSIBLE'];
    const winner = b => { for (const l of LINES) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]]) return [b[l[0]], l]; return b.every(v => v) ? ['draw', null] : null; };
    const mm = (b, me, turn) => { const w = winner(b); if (w) return w[0] === 'draw' ? 0 : w[0] === me ? 10 : -10; let best = turn === me ? -99 : 99; for (let i = 0; i < 9; i++) if (!b[i]) { b[i] = turn; const v = mm(b, me, turn === 'X' ? 'O' : 'X'); b[i] = null; best = turn === me ? Math.max(best, v - 0.1) : Math.min(best, v + 0.1); } return best; };
    return Object.assign({
      sk, hold: true, title: 'Tic Tac Toe', how: 'You are X. Tap a square. Get three in a row before the computer does. Pick EASY, NORMAL or IMPOSSIBLE at the bottom.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], lvl: 1,
      geom() { this.S = Math.floor(Math.min(this.w - 40, this.h - 220, 330)); this.bx = Math.floor((this.w - this.S) / 2); this.by = 96; },
      layout() { this.geom(); },
      reset() { this.geom(); this.wins = 0; this.losses = 0; this.draws = 0; this.first = 'X'; this.newRound(); this.score = 0; this.floats = []; this.state = 'ready'; },
      newRound() { this.b = Array(9).fill(null); this.turn = this.first; this.first = this.first === 'X' ? 'O' : 'X'; this.over = null; this.wait = this.turn === 'O' ? 0.5 : 0; this.anim = {}; },
      enter() { this.reset(); },
      cpu() { const b = this.b, free = []; for (let i = 0; i < 9; i++) if (!b[i]) free.push(i); let mv = pick(free);
        const smart = this.lvl === 2 || (this.lvl === 1 && Math.random() < 0.7); if (smart) { let bv = -99; shuf(free).forEach(i => { b[i] = 'O'; const v = mm(b, 'O', 'X'); b[i] = null; if (v > bv) { bv = v; mv = i; } }); }
        else if (this.lvl === 0) { for (const who of ['O', 'X']) for (const i of free) { b[i] = who; const w = winner(b); b[i] = null; if (w && w[0] === who && Math.random() < 0.5) mv = i; } }
        this.play(mv, 'O'); },
      play(i, who) { this.b[i] = who; this.anim[i] = 0; sfx(who === 'X' ? 520 : 390, 0.08, 0.04, 'sine'); const w = winner(this.b);
        if (w) { this.over = { w: w[0], line: w[1], t: 0 }; if (w[0] === 'X') { this.wins++; const pts = [50, 100, 300][this.lvl]; this.score += pts; this.best = Math.max(this.best, this.score); this.floats.push({ t: 'You win +' + pts, x: this.w / 2, y: this.by + this.S + 30, age: 0, c: 'good' }); JING('win'); } else if (w[0] === 'O') { this.losses++; this.floats.push({ t: 'Computer wins', x: this.w / 2, y: this.by + this.S + 30, age: 0, c: 'bad' }); sfx(200, 0.3, 0.04, 'sine'); } else { this.draws++; this.score += this.lvl === 2 ? 25 : 5; this.best = Math.max(this.best, this.score); this.floats.push({ t: 'Draw', x: this.w / 2, y: this.by + this.S + 30, age: 0, c: 'good' }); } }
        else { this.turn = who === 'X' ? 'O' : 'X'; if (this.turn === 'O') this.wait = 0.45; } },
      lvlRects() { const bw = (this.w - 40) / 3, y = this.h - 58; return LV.map((n, i) => ({ x: 20 + i * bw, y, w: bw - 8, h: 40, i })); },
      bind(cv) { cv.addEventListener('pointerdown', e => { if (this.kick()) return; this.geom(); const p = ptrPos(cv, e);
        for (const r of this.lvlRects()) if (p[0] > r.x && p[0] < r.x + r.w && p[1] > r.y && p[1] < r.y + r.h) { if (this.lvl !== r.i) { this.lvl = r.i; this.wins = this.losses = this.draws = 0; this.first = 'X'; this.newRound(); sfx(600, 0.06, 0.03, 'sine'); } return; }
        if (this.over) { if (this.over.t > 0.5) this.newRound(); return; } if (this.turn !== 'X') return;
        const cx = Math.floor((p[0] - this.bx) / (this.S / 3)), cy = Math.floor((p[1] - this.by) / (this.S / 3)); if (cx < 0 || cy < 0 || cx > 2 || cy > 2) return; const i = cy * 3 + cx; if (!this.b[i]) this.play(i, 'X'); }); },
      key(e) { return false; },
      tick(dt) { this.decay(dt); Object.keys(this.anim).forEach(k => { this.anim[k] = Math.min(1, this.anim[k] + dt * 5); }); if (this.state !== 'run') return; if (this.over) { this.over.t += dt; if (this.over.t > 1.6) this.newRound(); return; } if (this.turn === 'O') { this.wait -= dt; if (this.wait <= 0) this.cpu(); } },
      draw() {
        const c = this.ctx, w = this.w, sk = SK, S = this.S, bx = this.bx, by = this.by, cs = S / 3; this.geom(); drawBg(c, w, this.h);
        txt(c, 'TIC TAC TOE', w / 2, 30, 20, sk.fg, 'center'); txt(c, 'you ' + this.wins + '   draws ' + this.draws + '   cpu ' + this.losses, w / 2, 54, 12, sk.dim, 'center', MONO); txt(c, String(this.score), 14, 80, 18, sk.fg, 'left');
        txt(c, this.over ? 'tap for next round' : this.turn === 'X' ? 'your move' : 'thinking...', w - 14, 80, 11, sk.dim, 'right', MONO);
        c.strokeStyle = sk.line; c.lineWidth = Math.max(3, sk.lw + 2); c.lineCap = 'round'; for (let k = 1; k < 3; k++) { c.beginPath(); c.moveTo(bx + k * cs, by + 8); c.lineTo(bx + k * cs + 2, by + S - 8); c.stroke(); c.beginPath(); c.moveTo(bx + 8, by + k * cs); c.lineTo(bx + S - 8, by + k * cs - 2); c.stroke(); }
        this.b.forEach((v, i) => { if (!v) return; const x = bx + (i % 3) * cs + cs / 2, y = by + Math.floor(i / 3) * cs + cs / 2, r = cs * 0.3, a = this.anim[i] == null ? 1 : this.anim[i]; c.lineWidth = Math.max(5, cs * 0.07);
          if (v === 'X') { c.strokeStyle = sk.pal[0]; const a1 = Math.min(1, a * 2), a2 = Math.max(0, a * 2 - 1); c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x - r + 2 * r * a1, y - r + 2 * r * a1); c.stroke(); if (a2 > 0) { c.beginPath(); c.moveTo(x + r, y - r); c.lineTo(x + r - 2 * r * a2, y - r + 2 * r * a2); c.stroke(); } }
          else { c.strokeStyle = sk.pal[1]; c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * a); c.stroke(); } });
        if (this.over && this.over.line) { const l = this.over.line, P = k => [bx + (k % 3) * cs + cs / 2, by + Math.floor(k / 3) * cs + cs / 2], a = P(l[0]), b2 = P(l[2]), f = Math.min(1, this.over.t * 3); c.strokeStyle = sk.fg; c.lineWidth = 6; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(a[0] + (b2[0] - a[0]) * f, a[1] + (b2[1] - a[1]) * f); c.stroke(); }
        c.lineCap = 'butt';
        this.lvlRects().forEach(r => { const on = r.i === this.lvl; box(c, r.x, r.y, r.w, r.h, { fill: on ? sk.pal[0] : sk.panel, r: sk.r + 2, hard: 0, soft: 0, lw: sk.lw ? 2 : 0, line: sk.line }); txt(c, LV[r.i], r.x + r.w / 2, r.y + 25, 11, on ? onC(sk.pal[0]) : sk.pfg, 'center', MONO); });
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  /* summit v3 physics (Celeste movement) + levels (every level verified beatable with these physics by a search solver) */
// Summit v3 physics: Celeste's movement (Player.cs constants), scaled to this game's tiles.
// Units: tiles, seconds. Rooms are 16x16 tiles. P = tiles per Celeste pixel (jump height kept at ~2.3 tiles so the rooms still fit).
const SUM = (() => {
  const P = 0.65 / 8;
  const C = { RUN: 90 * P, ACC: 1000 * P, RED: 400 * P, AIR: 0.65, GRAV: 900 * P, HALF: 40 * P, MAXF: 160 * P, FASTF: 240 * P, FASTA: 300 * P,
    JV: 105 * P, JHB: 40 * P, VAR: 0.2, WJH: 130 * P, WJF: 0.16, WCHK: 3 * P, WSL: 20 * P, WST: 1.2,
    SJH: 260 * P, HYX: 1.25, HYY: 0.5, SWJV: 160 * P, SWJH: 170 * P, SWVAR: 0.25, SWF: 0.2,
    DSP: 240 * P, DEND: 160 * P, DUP: 0.75, DT: 0.15, DREF: 0.1, SLIDE: 1.2,
    SPR: 185 * P, SPRVAR: 0.15, PW: 0.62, PH: 0.75, COY: 0.1, BUF: 0.1, CORN: 4 * P, CRUMBLE: 0.45, CRBACK: 2.4 };
  const cell = (L, cx, cy) => (cy < 0 || cy > 15 || cx < 0 || cx > 15) ? (cx < 0 || cx > 15 ? '#' : '.') : L[cy][cx];
  const isSolid = (L, s, cx, cy) => { const ch = cell(L, cx, cy); if (ch === '#') return true; if (ch === 'c') { const k = cx + ',' + cy, g = s.crumb[k]; return !(g && g.gone > 0); } return false; };
  const hit = (L, s, x, y) => { const x0 = Math.floor(x + 1e-6), x1 = Math.floor(x + C.PW - 1e-6), y0 = Math.floor(y + 1e-6), y1 = Math.floor(y + C.PH - 1e-6);
    for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) if (isSolid(L, s, cx, cy)) return true; return false; };
  // one-way clouds '=': solid only for a box moving down whose bottom was above the cloud top
  const cloudBelow = (L, x, yOld, yNew) => { const b0 = yOld + C.PH, b1 = yNew + C.PH; if (b1 < b0) return null; const x0 = Math.floor(x + 0.05), x1 = Math.floor(x + C.PW - 0.05); for (let cy = Math.floor(b0 - 1e-6) + (Number.isInteger(b0) ? 0 : 1); cy <= Math.floor(b1); cy++) { if (cy < 0 || cy > 15) continue; for (let cx = x0; cx <= x1; cx++) if (cell(L, cx, cy) === '=' && b0 <= cy + 1e-6) return cy; } return null; };
  const touch = (L, x, y, set) => { const x0 = Math.floor(x - 0.3), x1 = Math.floor(x + C.PW + 0.3), y0 = Math.floor(y - 0.3), y1 = Math.floor(y + C.PH + 0.3), out = []; for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) { if (cy < 0 || cy > 15 || cx < 0 || cx > 15) continue; const ch = L[cy][cx]; if (set.indexOf(ch) >= 0) out.push([cx, cy, ch]); } return out; };
  const ov = (x, y, bx, by, bw, bh) => x < bx + bw && x + C.PW > bx && y < by + bh && y + C.PH > by;
  const init = L => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (L[y][x] === 'P') return { x: x + 0.19, y: y + 0.25, vx: 0, vy: 0, dash: 1, dt: 0, dref: 0, ddx: 0, ddy: 0, coy: 0, buf: 0, var: 0, vjs: 0, auto: false, force: 0, fdir: 0, wst: C.WST, onG: false, wall: 0, dead: false, win: false, used: {}, crumb: {}, face: 1, freeze: 0, flowers: {}, ev: [] }; };
  const spikeKill = (L, s) => { for (const [cx, cy, ch] of touch(L, s.x, s.y, '^v<>')) {
      if (ch === '^' && s.vy >= 0 && ov(s.x, s.y, cx + 0.15, cy + 0.55, 0.7, 0.45)) return true;
      if (ch === 'v' && s.vy <= 0 && ov(s.x, s.y, cx + 0.15, cy, 0.7, 0.45)) return true;
      if (ch === '<' && s.vx >= 0 && ov(s.x, s.y, cx + 0.55, cy + 0.15, 0.45, 0.7)) return true;
      if (ch === '>' && s.vx <= 0 && ov(s.x, s.y, cx, cy + 0.15, 0.45, 0.7)) return true; } return false; };
  const appr = (v, t, a) => v < t ? Math.min(t, v + a) : Math.max(t, v - a);
  const wallAt = (L, s, d, dist) => hit(L, s, s.x + d * (dist || C.WCHK), s.y);
  // jumps (all set Celeste's variable-jump timer: holding jump keeps the launch speed for a moment)
  const jump = (s, dirx) => { s.vy = -C.JV; s.vx += C.JHB * dirx; s.var = C.VAR; s.vjs = s.vy; s.auto = false; s.coy = 0; s.buf = 0; s.ev.push('jump'); };
  const wallJump = (s, d) => { s.vx = C.WJH * d; s.vy = -C.JV; s.var = C.VAR; s.vjs = s.vy; s.auto = false; s.force = C.WJF; s.fdir = d; s.face = d; s.buf = 0; s.ev.push('walljump'); };
  const superJump = (s, hyper) => { s.vx = C.SJH * s.face; s.vy = -C.JV; if (hyper) { s.vx *= C.HYX; s.vy *= C.HYY; } s.var = C.VAR; s.vjs = s.vy; s.auto = false; s.coy = 0; s.buf = 0; s.dt = 0; s.ev.push(hyper ? 'hyper' : 'super'); };
  const superWallJump = (s, d) => { s.vx = C.SWJH * d; s.vy = -C.SWJV; s.var = C.SWVAR; s.vjs = s.vy; s.auto = false; s.force = C.SWF; s.fdir = d; s.face = d; s.buf = 0; s.dt = 0; s.ev.push('bounce'); };
  // inp: {l,r,u,d,j (held), jp (pressed this step), dp (dash pressed this step)}
  const step = (L, s, inp, h, t) => {
    if (s.dead || s.win) return s; s.ev.length = 0;
    for (const k in s.crumb) { const g = s.crumb[k]; if (g.t > 0) { g.t -= h; if (g.t <= 0) { g.gone = C.CRBACK; s.ev.push('crumble'); } } else if (g.gone > 0) { g.gone -= h; if (g.gone <= 0) { const [cx, cy] = k.split(',').map(Number); if (ov(s.x, s.y, cx, cy, 1, 1)) g.gone = 0.2; else delete s.crumb[k]; } } }
    // presses are buffered before anything else, so a tap during the dash freeze (or a dash) is never lost
    if (inp.jp) s.buf = C.BUF; if (inp.dp) s.dbuf = C.BUF;
    if (s.freeze > 0) { s.freeze -= h; return s; }
    let dirx = (inp.r ? 1 : 0) - (inp.l ? 1 : 0); const diry = (inp.d ? 1 : 0) - (inp.u ? 1 : 0);
    if (s.force > 0) { s.force -= h; dirx = s.fdir; }
    if (dirx && s.dt <= 0) s.face = dirx;
    const ground = hit(L, s, s.x, s.y + 0.03) || (s.vy >= 0 && cloudBelow(L, s.x, s.y, s.y + 0.03) !== null);
    if (ground && !s.onG) s.ev.push('land'); s.onG = ground;
    s.wall = !ground ? (wallAt(L, s, 1) ? 1 : wallAt(L, s, -1) ? -1 : 0) : 0;
    if (s.dref > 0) s.dref -= h;
    if (ground) { s.coy = C.COY; s.wst = C.WST; if (s.dref <= 0 && s.dash < 1) { s.dash = 1; s.ev.push('refill'); } } else s.coy -= h;
    // crumble blocks start falling when stood on or grabbed
    for (const [cx, cy] of [[Math.floor(s.x + 0.1), Math.floor(s.y + C.PH + 0.05)], [Math.floor(s.x + C.PW - 0.1), Math.floor(s.y + C.PH + 0.05)], [s.wall ? Math.floor(s.wall > 0 ? s.x + C.PW + 0.1 : s.x - 0.1) : -9, Math.floor(s.y + C.PH / 2)]]) { if (cell(L, cx, cy) === 'c') { const k = cx + ',' + cy; if (!s.crumb[k]) { s.crumb[k] = { t: C.CRUMBLE, gone: 0 }; s.ev.push('shake'); } } }
    s.buf -= h; if (s.dbuf > 0) s.dbuf -= h;
    // start a dash (8 directions, facing if no direction held)
    if (s.dbuf > 0 && s.dash > 0) { let dx = dirx, dy = diry; if (!dx && !dy) dx = s.face; const n = Math.hypot(dx, dy); s.ddx = dx / n; s.ddy = dy / n; if (dx) s.face = dx; s.vx = s.ddx * C.DSP; s.vy = s.ddy * C.DSP; s.dt = C.DT; s.dash = 0; s.dref = C.DREF; s.dbuf = 0; s.freeze = 0.05; s.force = 0; s.var = 0; s.ev.push('dash'); return s; }
    if (s.dt > 0) {
      s.dt -= h;
      // a down-diagonal dash that hits the floor turns into a ground slide (jump out of it = hyper / wavedash)
      if (ground && s.ddx && s.ddy > 0) { s.ddy = 0; s.ddx = Math.sign(s.ddx); s.vy = 0; s.vx *= C.SLIDE; s.duck = true; }
      if (s.buf > 0) {
        if (s.ddy <= 0.01 && s.ddx && s.coy > 0) superJump(s, !!s.duck);
        else if (!s.ddx && s.ddy < 0) { if (wallAt(L, s, 1, C.WCHK * 1.7)) superWallJump(s, -1); else if (wallAt(L, s, -1, C.WCHK * 1.7)) superWallJump(s, 1); }
        else { if (wallAt(L, s, 1)) { wallJump(s, -1); s.dt = 0; } else if (wallAt(L, s, -1)) { wallJump(s, 1); s.dt = 0; } }
      }
      if (s.dt > 0) { s.vx = s.vx || s.ddx * C.DSP; if (!s.duck) s.vy = s.ddy * C.DSP; }
      else if (s.ev.indexOf('jump') < 0 && s.ev.indexOf('super') < 0 && s.ev.indexOf('hyper') < 0 && s.ev.indexOf('bounce') < 0 && s.ev.indexOf('walljump') < 0) {
        // dash ended on its own
        if (s.ddy <= 0) { s.vx = s.ddx * C.DEND * (s.duck ? C.SLIDE : 1); s.vy = s.ddy * C.DEND; } if (s.vy < 0) s.vy *= C.DUP; }
      if (s.dt <= 0) s.duck = false;
    } else {
      // run: fast acceleration, softer in the air; speed above max bleeds off slowly (keeps super/hyper momentum)
      const mult = ground ? 1 : C.AIR, tgt = dirx * C.RUN;
      if (Math.abs(s.vx) > C.RUN && Math.sign(s.vx) === dirx) s.vx = appr(s.vx, tgt, C.RED * mult * h); else s.vx = appr(s.vx, tgt, C.ACC * mult * h);
      // gravity: half gravity at the top of a jump while jump is held; wall slide when holding into a wall; hold down to fall faster
      if (!ground) {
        let mf = C.MAXF;
        if (diry > 0 && !s.wall) mf = C.FASTF;
        else if (s.wall && dirx === s.wall && s.vy >= 0) { mf = C.MAXF + (C.WSL - C.MAXF) * Math.max(0, s.wst / C.WST); s.wst -= h; }
        const gm = (Math.abs(s.vy) < C.HALF && (inp.j || s.auto)) ? 0.5 : 1;
        if (s.vy > mf) s.vy = appr(s.vy, mf, (diry > 0 ? C.FASTA : C.GRAV) * h); else s.vy = appr(s.vy, mf, C.GRAV * gm * h);
      }
      if (s.var > 0) { if (inp.j || s.auto) s.vy = Math.min(s.vy, s.vjs); else s.var = 0; s.var -= h; if (s.var <= 0) s.auto = false; }
      if (s.buf > 0) { if (s.coy > 0) jump(s, dirx); else if (wallAt(L, s, 1)) wallJump(s, -1); else if (wallAt(L, s, -1)) wallJump(s, 1); }
    }
    // move x (dashes slide up/down around corners)
    let nx = s.x + s.vx * h; if (hit(L, s, nx, s.y)) { let fixed = false; if (s.dt > 0 && Math.abs(s.ddy) < 0.01) { for (const o of [-0.12, 0.12, -0.24, 0.24, -C.CORN, C.CORN]) if (!hit(L, s, nx, s.y + o)) { s.y += o; fixed = true; break; } }
      if (!fixed) { const st = Math.sign(s.vx) * 0.01; nx = s.x; let k = 0; while (!hit(L, s, nx + st, s.y) && k++ < 120) nx += st; s.vx = 0; } }
    s.x = nx;
    // move y (rising into a ceiling corner nudges you around it)
    let ny = s.y + s.vy * h; const cl = s.vy > 0 ? cloudBelow(L, s.x, s.y, ny) : null;
    if (cl !== null) { ny = cl - C.PH; s.vy = 0; }
    else if (hit(L, s, s.x, ny)) { let fixed = false; if (s.vy < 0) for (const o of [-0.12, 0.12, -0.24, 0.24, -C.CORN, C.CORN]) if (!hit(L, s, s.x + o, ny)) { s.x += o; fixed = true; break; }
      if (!fixed) { const st = Math.sign(s.vy) * 0.01; ny = s.y; let k = 0; while (!hit(L, s, s.x, ny + st) && k++ < 120) ny += st; if (s.vy < 0) s.var = 0; s.vy = 0; } }
    s.y = ny;
    if (spikeKill(L, s) || s.y > 16.2) { s.dead = true; return s; }
    for (const [cx, cy, ch] of touch(L, s.x, s.y, 'so*fF')) {
      if (ch === 's' && s.vy >= 0 && ov(s.x, s.y, cx, cy + 0.5, 1, 0.5)) { s.vy = -C.SPR; s.var = C.SPRVAR; s.vjs = s.vy; s.auto = true; s.dash = 1; s.dt = 0; s.duck = false; s.coy = 0; s.force = 0; s.ev.push('spring:' + cx + ',' + cy); }
      if (ch === 'o') { const k = cx + ',' + cy; if ((s.used[k] == null || s.used[k] + 2.5 < t) && s.dash < 1 && ov(s.x, s.y, cx - 0.25, cy - 0.25, 1.5, 1.5)) { s.dash = 1; s.used = Object.assign({}, s.used, { [k]: t }); s.ev.push('crystal'); } }
      if (ch === 'f') { const k = cx + ',' + cy; if (!s.flowers[k] && ov(s.x, s.y, cx + 0.2, cy + 0.2, 0.6, 0.6)) { s.flowers = Object.assign({}, s.flowers, { [k]: 1 }); s.ev.push('flower'); } }
      if (ch === 'F' && ov(s.x, s.y, cx, cy, 1, 1)) s.win = true;
    }
    if (s.y + C.PH < 0.2) s.win = true;
    return s;
  };
  return { C, init, step, hit, touch, cell, isSolid };
})();
const SUMMIT_LEVELS = [
 {
  "name": "Trailhead",
  "map": [
   "########....####",
   "#..............#",
   "#.......##.....#",
   "#..............#",
   "#...###........#",
   "#..............#",
   "###............#",
   "#..............#",
   "#...###........#",
   "#.......##.....#",
   "#............f.#",
   "#..........#####",
   "#.......##.....#",
   "#..............#",
   "#P..###........#",
   "################"
  ]
 },
 {
  "name": "First Dash",
  "map": [
   "###########....#",
   "#..............#",
   "#.............f#",
   "#..............#",
   "#..............#",
   "#..........###.#",
   "#..............#",
   "#......###.....#",
   "#..............#",
   "#..###.........#",
   "#>.............#",
   "#>.....###.....#",
   "#>.............#",
   "#.........###..#",
   "#P..^^^^.......#",
   "################"
  ]
 },
 {
  "name": "Chimney",
  "map": [
   "#######..#######",
   "#..............#",
   "#..............#",
   "#.....#..#######",
   "#.....#..#######",
   "#.....#..#######",
   "#.....#..#######",
   "#.....#..#######",
   "#.....#..#######",
   "#.....#..#######",
   "#..f..#..#######",
   "####..#..#######",
   "#.....#..#######",
   "#.....#..#######",
   "#.P......^^^^^^#",
   "################"
  ]
 },
 {
  "name": "Springs",
  "map": [
   "###########...##",
   "#..............#",
   "#..............#",
   "#..............#",
   "#...........####",
   "#f.............#",
   "###............#",
   "#..............#",
   "#.........s....#",
   "#........##....#",
   "#..............#",
   "#...s..........#",
   "#...##.........#",
   "#..............#",
   "#P.^^^^^^^^^^^^#",
   "################"
  ]
 },
 {
  "name": "Crystals",
  "map": [
   "###########....#",
   "#..............#",
   "#..............#",
   "#..........o...#",
   "#.f............#",
   "#..............#",
   "#...........##.#",
   "#.........o....#",
   "#..............#",
   "#......##......#",
   "#...o..........#",
   "#..............#",
   "#P.............#",
   "###............#",
   "#..^^^^^^^^^^^^#",
   "################"
  ]
 },
 {
  "name": "Crumble",
  "map": [
   "#...############",
   "#..............#",
   "#..............#",
   "###............#",
   "#..............#",
   "#...cc.........#",
   "#.......cc.....#",
   "#.............f#",
   "#...........ccc#",
   "#..............#",
   "#..............#",
   "#........ccc...#",
   "#...ccc........#",
   "#..............#",
   "#P.^^^^^^^^^^^^#",
   "################"
  ]
 },
 {
  "name": "Clouds",
  "map": [
   "#####....#######",
   "#..............#",
   "#..............#",
   "#..............#",
   "#...====.......#",
   "#............f.#",
   "#......====.===#",
   "#..............#",
   "#..====........#",
   "#..............#",
   "#......====....#",
   "#..............#",
   "#P.====........#",
   "###............#",
   "#^^^^^^^^^^^^^^#",
   "################"
  ]
 },
 {
  "name": "Low Ceiling",
  "map": [
   "############...#",
   "#.........<....#",
   "#.........<....#",
   "#.........<....#",
   "##########.===.#",
   "#..............#",
   "#..............#",
   "#...############",
   "#.o.vvvvvvvv...#",
   "#............f.#",
   "###########....#",
   "#vvvvvvvvvv....#",
   "#...........===#",
   "#.......o......#",
   "#P..^^^^^^^^...#",
   "################"
  ]
 },
 {
  "name": "Ledge Hop",
  "map": [
   "#..#############",
   "#..............#",
   "#..............#",
   "#...##.........#",
   "#..............#",
   "#......##>....f#",
   "#......##>...###",
   "#......##>.....#",
   "#......##>.....#",
   "#......##>.o...#",
   "#......##>.....#",
   "#P.....##......#",
   "###....##......#",
   "#......##......#",
   "#^^^^^^##^^^^^^#",
   "################"
  ]
 },
 {
  "name": "Chasm",
  "map": [
   "#############..#",
   "#..............#",
   "#..............#",
   "#..............#",
   "#..............#",
   "#.......f....###",
   "#..............#",
   "#..............#",
   "#..........cc..#",
   "#........o.....#",
   "#..............#",
   "#....cc........#",
   "#P.............#",
   "###............#",
   "#..^^^^^^^^^^^^#",
   "################"
  ]
 },
 {
  "name": "Spire",
  "map": [
   "#######..#######",
   "#..............#",
   "#..............#",
   "#..............#",
   "#.....#..#.....#",
   "#.....#..#.....#",
   "#.....#..#..o..#",
   "#.....#..#.....#",
   "#.....#..#...f.#",
   "#.....#..#.###.#",
   "#.....#..#.....#",
   "#......s.......#",
   "#P....####.....#",
   "####...........#",
   "#...^^^^^^^^^^^#",
   "################"
  ]
 },
 {
  "name": "The Summit",
  "map": [
   "################",
   "#.F............#",
   "####...........#",
   "#..............#",
   "#....cc..##....#",
   "#.............f#",
   "#............###",
   "#..............#",
   "#.......o......#",
   "#...cc.........#",
   "#.........===..#",
   "#..............#",
   "#P.............#",
   "##.............#",
   "#.^^^^^^^^^^^^^#",
   "################"
  ]
 }
];

  function makeSummit(sk) {
    const H = 1 / 60, PX = 8, ROOM = 128;
    const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const SKY = [['#1b2a4a', '#3b4f7a'], ['#22305a', '#4a5f92'], ['#2b3368', '#6a6aa6'], ['#3a3570', '#8a74b0'], ['#4a3a78', '#b07fb2'], ['#5a3f7a', '#d08aa8'], ['#6a4680', '#e8a0a0'], ['#7a5288', '#f2b69a'], ['#8a6090', '#f8c99a'], ['#9a70a0', '#fbd9a6'], ['#6f8fd0', '#ffe2b8'], ['#5fa0e0', '#fff0d0']];
    return Object.assign({
      sk, hold: true, title: 'Summit', how: 'Climb each screen and reach the top. Phone: drag the left pad to move and aim, tap JUMP and DASH. PC: WASD or arrows, Space/C to jump, Shift/X to dash. One dash in the air, landing refills it. Jump off walls. Jump during a dash on the ground for a super jump (dash down-diagonal into the floor for an even longer one). Flowers are optional.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], ptr: {}, joy: null,
      geom() { this.T = Math.max(8, Math.floor(Math.min(this.w / 16, (this.h - 150) / 16))); this.mx = Math.floor((this.w - this.T * 16) / 2); this.my = 26; const cy = this.my + this.T * 16 + 10; this.cy = cy; this.ch = this.h - cy; const bs = Math.min(70, this.ch - 16); this.bJ = { x: this.w - bs - 10, y: cy + (this.ch - bs) / 2, w: bs, h: bs }; this.bD = { x: this.w - 2 * bs - 22, y: cy + (this.ch - bs) / 2, w: bs, h: bs }; this.pad = { x: 10, y: cy + 4, w: this.w * 0.46, h: this.ch - 8 }; },
      layout() { this.geom(); },
      reset() { this.geom(); this.lv = 0; this.deaths = 0; this.time = 0; this.score = 0; this.floats = []; this.ptr = {}; this.joy = null; this.got = {}; this.load(); this.state = 'ready'; this.snow = []; for (let i = 0; i < 50; i++) this.snow.push({ x: Math.random() * 128, y: Math.random() * 128, s: rand(0.4, 1.4) }); this.wipe = 0; },
      load() { this.L = SUMMIT_LEVELS[this.lv].map; this.s = SUM.init(this.L); this.acc = 0; this.t = 0; this.jp = false; this.dp = false; this.die = 0; this.parts = []; this.ghosts = []; this.banner = 1.8; this.sq = [1, 1]; const p = this.s; this.scarf = []; for (let i = 0; i < 5; i++) this.scarf.push([p.x * PX + 3, p.y * PX + 2]); this.springT = {}; this.lvFlowers = {}; this.bg = null; },
      enter() { this.reset(); },
      inp() { let l = false, r = false, u = false, d = false; if (this.joy) { const dx = this.joy.x - this.joy.ox, dy = this.joy.y - this.joy.oy; if (Math.hypot(dx, dy) > 12) { const a = Math.atan2(dy, dx), oct = Math.round(a / (Math.PI / 4)); const v = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]][(oct + 8) % 8]; r = v[0] > 0; l = v[0] < 0; d = v[1] > 0; u = v[1] < 0; } }
        const k = this.keys || {}; l = l || k.l; r = r || k.r; u = u || k.u; d = d || k.d; const j = Object.values(this.ptr).indexOf('j') >= 0 || k.j; return { l, r, u, d, j }; },
      hitB(b, p) { return p[0] >= b.x - 6 && p[0] <= b.x + b.w + 6 && p[1] >= b.y - 6 && p[1] <= b.y + b.h + 6; },
      bind(cv) {
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; this.geom(); const p = ptrPos(cv, e); try { cv.setPointerCapture(e.pointerId); } catch (_) {}
          if (this.hitB(this.bJ, p)) { this.ptr[e.pointerId] = 'j'; this.jp = true; return; } if (this.hitB(this.bD, p)) { this.ptr[e.pointerId] = 'd'; this.dp = true; return; }
          if (p[0] < this.w * 0.55) { this.joy = { id: e.pointerId, ox: p[0], oy: p[1], x: p[0], y: p[1] }; this.ptr[e.pointerId] = 'm'; } });
        cv.addEventListener('pointermove', e => { if (this.joy && this.joy.id === e.pointerId) { const p = ptrPos(cv, e); this.joy.x = p[0]; this.joy.y = p[1]; } });
        ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, e => { delete this.ptr[e.pointerId]; if (this.joy && this.joy.id === e.pointerId) this.joy = null; })); },
      key(e) { const d = e.type === 'keydown', m = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', KeyA: 'l', KeyD: 'r', KeyW: 'u', KeyS: 'd', KeyC: 'j', KeyZ: 'j', Space: 'j', KeyJ: 'j', KeyX: 'x', ShiftLeft: 'x', ShiftRight: 'x', KeyK: 'x', KeyL: 'x' }[e.code]; if (!m) return false; this.keys = this.keys || {}; if (this.state !== 'run') { if (d) this.kick(); return true; }
        if (m === 'x') { if (d && !this.keys.x) this.dp = true; this.keys.x = d; return true; } if (m === 'j' && d && !this.keys.j) this.jp = true; this.keys[m] = d; return true; },
      puff(x, y, n, col, sp) { for (let k = 0; k < n; k++) this.parts.push({ x, y, vx: rand(-1, 1) * (sp || 20), vy: rand(-1, 0.2) * (sp || 20), l: rand(0.25, 0.5), c: col || '#e8eef8', s: 1 }); },
      tick(dt) {
        this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return; this.time += dt; this.banner -= dt; this.wipe = Math.max(0, this.wipe - dt * 2.4);
        this.parts.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 30 * dt; q.l -= dt; }); this.parts = this.parts.filter(q => q.l > 0); this.ghosts.forEach(g => g.l -= dt); this.ghosts = this.ghosts.filter(g => g.l > 0);
        this.snow.forEach(f => { f.x += f.s * dt * 8; f.y += f.s * dt * 10; if (f.y > 128) { f.y = 0; f.x = Math.random() * 128; } if (f.x > 128) f.x = 0; });
        this.sq[0] += (1 - this.sq[0]) * Math.min(1, dt * 12); this.sq[1] += (1 - this.sq[1]) * Math.min(1, dt * 12);
        if (this.die > 0) { this.die -= dt; if (this.die <= 0) { this.load(); this.wipe = 1; } return; }
        this.acc += Math.min(dt, 0.05); const s = this.s; let jp = this.jp, dp = this.dp;
        while (this.acc >= H) { this.acc -= H; this.t += H; const i = this.inp(); SUM.step(this.L, s, Object.assign(i, { jp, dp }), H, this.t); jp = false; dp = false; this.jp = false; this.dp = false;
          const fx = s.x * PX + 2.5, fy = s.y * PX + 6;
          s.ev.forEach(ev => { if (ev === 'jump') { this.sq = [0.7, 1.3]; this.puff(fx, fy, 4); sfx(523, 0.05, 0.025, 'sine'); } else if (ev === 'walljump') { this.sq = [0.75, 1.25]; this.puff(fx - s.face * 3, fy - 3, 4); sfx(587, 0.05, 0.025, 'sine'); } else if (ev === 'super' || ev === 'hyper' || ev === 'bounce') { this.sq = [0.7, 1.3]; this.shake = 0.08; this.puff(fx, fy, 7, '#ffd6a0', 26); sfx(659, 0.06, 0.03, 'sine'); setTimeout(() => sfx(880, 0.08, 0.025, 'sine'), 35); } else if (ev === 'land') { this.sq = [1.3, 0.75]; this.puff(fx, fy, 3, null, 14); }
            else if (ev === 'dash') { this.shake = 0.12; sfx(740, 0.08, 0.035, 'sine'); setTimeout(() => sfx(988, 0.06, 0.025, 'sine'), 40); } else if (ev.indexOf('spring') === 0) { this.springT[ev.slice(7)] = 0.3; this.sq = [0.6, 1.4]; sfx(392, 0.15, 0.04, 'sine'); setTimeout(() => sfx(784, 0.15, 0.03, 'sine'), 60); }
            else if (ev === 'crystal') { sfx(1175, 0.15, 0.035, 'sine'); this.puff(fx, fy - 3, 8, '#7fffd4', 30); } else if (ev === 'flower') { sfx(880, 0.1, 0.035, 'sine'); setTimeout(() => sfx(1319, 0.2, 0.03, 'sine'), 90); this.floats.push({ t: '+1 flower', x: this.w / 2, y: this.my + 60, age: 0, c: 'good' }); }
            else if (ev === 'shake') sfx(200, 0.05, 0.02, 'sine'); else if (ev === 'crumble') this.puff(fx, fy + 4, 5, '#a07850', 18); });
          if (s.dt > 0 && Math.floor(this.t * 60) % 2 === 0) this.ghosts.push({ x: s.x, y: s.y, l: 0.18, f: s.face });
          if (s.dead) { this.deaths++; this.die = 0.6; this.shake = 0.3; this.flash = 0.15; sfx(196, 0.25, 0.05, 'sine'); for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; this.parts.push({ x: s.x * PX + 3, y: s.y * PX + 3, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60, l: 0.55, c: k % 2 ? '#ff8a3d' : '#ffffff', s: 2, nog: true }); } break; }
          if (s.win) { Object.keys(s.flowers).forEach(k => { this.got[this.lv + ':' + k] = 1; }); this.lv++; JING('coin'); if (this.lv >= SUMMIT_LEVELS.length) { const fl = Object.keys(this.got).length; this.score = Math.max(100, 6000 - this.deaths * 25 - Math.floor(this.time) * 5 + fl * 200); this.best = Math.max(this.best, this.score); this.msg = 'Summit! ' + this.deaths + ' deaths, ' + fl + ' flowers, ' + Math.floor(this.time) + 's'; this.state = 'dead'; this.dead = 0; JING('win'); return; } this.load(); this.wipe = 1; break; } }
        // scarf follows the head with lag
        const hx = s.x * PX + (s.face > 0 ? 1.5 : 3.5), hy = s.y * PX + 2.5; this.scarf[0] = [hx, hy]; for (let k = 1; k < this.scarf.length; k++) { const a = this.scarf[k - 1], b = this.scarf[k], tx = a[0] - s.face * 1.2, ty = a[1] + 0.6, dx = b[0] - tx, dy = b[1] - ty, d = Math.hypot(dx, dy), mx = 1.6; b[0] += (tx - b[0]) * 0.5; b[1] += (ty - b[1]) * 0.5; if (d > mx * 2) { b[0] = tx + dx / d * mx; b[1] = ty + dy / d * mx; } }
        Object.keys(this.springT).forEach(k => { this.springT[k] -= dt; if (this.springT[k] <= 0) delete this.springT[k]; });
      },
      tiles(c) { const L = this.L, s = this.s;
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const ch = L[y][x], px = x * 8, py = y * 8;
          if (ch === '#') { const up = y > 0 && L[y - 1][x] === '#', lf = x > 0 && L[y][x - 1] === '#', rt = x < 15 && L[y][x + 1] === '#', dn = y < 15 && L[y + 1][x] === '#'; c.fillStyle = '#2a2440'; c.fillRect(px, py, 8, 8); c.fillStyle = '#3b3358'; c.fillRect(px + 1, py + 1, 6, 6);
            for (let k = 0; k < 3; k++) { const hx = Math.floor(hash(x * 3 + k, y) * 6) + 1, hy = Math.floor(hash(x, y * 3 + k) * 6) + 1; c.fillStyle = k ? '#463d68' : '#221d36'; c.fillRect(px + hx, py + hy, 1, 1); }
            if (!up) { c.fillStyle = '#f4f7ff'; c.fillRect(px, py, 8, 2); c.fillStyle = '#c9d6ee'; c.fillRect(px, py + 2, 8, 1); if (hash(x, y) > 0.5) c.fillRect(px + 2, py + 3, 2, 1); }
            if (!lf) { c.fillStyle = '#1b1730'; c.fillRect(px, py + (up ? 0 : 2), 1, 8 - (up ? 0 : 2)); } if (!rt) { c.fillStyle = '#1b1730'; c.fillRect(px + 7, py + (up ? 0 : 2), 1, 8 - (up ? 0 : 2)); } if (!dn) { c.fillStyle = '#1b1730'; c.fillRect(px, py + 7, 8, 1); } }
          else if ('^v<>'.indexOf(ch) >= 0) { c.fillStyle = '#e8ecf6'; const sh = c => c; for (let k = 0; k < 2; k++) { if (ch === '^') { c.beginPath(); c.moveTo(px + k * 4, py + 8); c.lineTo(px + k * 4 + 2, py + 3); c.lineTo(px + k * 4 + 4, py + 8); c.fill(); } else if (ch === 'v') { c.beginPath(); c.moveTo(px + k * 4, py); c.lineTo(px + k * 4 + 2, py + 5); c.lineTo(px + k * 4 + 4, py); c.fill(); } else if (ch === '<') { c.beginPath(); c.moveTo(px + 8, py + k * 4); c.lineTo(px + 3, py + k * 4 + 2); c.lineTo(px + 8, py + k * 4 + 4); c.fill(); } else { c.beginPath(); c.moveTo(px, py + k * 4); c.lineTo(px + 5, py + k * 4 + 2); c.lineTo(px, py + k * 4 + 4); c.fill(); } } }
          else if (ch === 's') { const k = x + ',' + y, pr = this.springT[k] ? 1 : 0; c.fillStyle = '#5a5470'; c.fillRect(px + 1, py + 6, 6, 2); c.fillStyle = '#ffd23f'; if (pr) { c.fillRect(px + 2, py + 2, 1, 4); c.fillRect(px + 5, py + 2, 1, 4); c.fillRect(px, py + 1, 8, 2); } else { c.fillRect(px + 2, py + 5, 4, 1); c.fillRect(px, py + 4, 8, 2); } }
          else if (ch === 'o') { const k = x + ',' + y, used = s.used[k] != null && s.used[k] + 2.5 > this.t, b = Math.round(Math.sin(this.t * 3 + x) * 1); if (used) { c.strokeStyle = 'rgba(127,255,212,.45)'; c.lineWidth = 1; c.beginPath(); c.moveTo(px + 4, py + 1 + b); c.lineTo(px + 7, py + 4 + b); c.lineTo(px + 4, py + 7 + b); c.lineTo(px + 1, py + 4 + b); c.closePath(); c.stroke(); } else { c.fillStyle = '#3fe0a0'; c.beginPath(); c.moveTo(px + 4, py + 1 + b); c.lineTo(px + 7, py + 4 + b); c.lineTo(px + 4, py + 7 + b); c.lineTo(px + 1, py + 4 + b); c.fill(); c.fillStyle = '#c8ffe8'; c.fillRect(px + 3, py + 3 + b, 1, 2); } }
          else if (ch === 'c') { const g = s.crumb[x + ',' + y]; if (g && g.gone > 0) { c.fillStyle = 'rgba(160,120,80,.25)'; c.fillRect(px + 1, py + 1, 6, 1); c.fillRect(px + 1, py + 6, 6, 1); continue; } const jx = g && g.t > 0 ? Math.round(rand(-1, 1)) : 0; c.fillStyle = '#7a5838'; c.fillRect(px + jx, py, 8, 8); c.fillStyle = '#a07850'; c.fillRect(px + jx + 1, py + 1, 6, 2); c.fillStyle = '#4e3622'; c.fillRect(px + jx + 3, py + 3, 1, 3); c.fillRect(px + jx + 4, py + 5, 2, 1); }
          else if (ch === '=') { c.fillStyle = '#ffffff'; c.fillRect(px, py + 1, 8, 2); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(px + 1, py, 6, 1); c.fillRect(px + 1, py + 3, 6, 1); }
          else if (ch === 'f') { if (this.got[this.lv + ':' + x + ',' + y] || s.flowers[x + ',' + y]) continue; const b = Math.round(Math.sin(this.t * 2.5) * 1); c.fillStyle = '#3fa060'; c.fillRect(px + 4, py + 4 + b, 1, 4); c.fillStyle = '#ff7fb6'; c.fillRect(px + 2, py + 2 + b, 5, 3); c.fillRect(px + 3, py + 1 + b, 3, 5); c.fillStyle = '#ffe14d'; c.fillRect(px + 4, py + 3 + b, 1, 1); }
          else if (ch === 'F') { c.fillStyle = '#d8d8e8'; c.fillRect(px + 1, py - 4, 1, 12); const wv = Math.round(Math.sin(this.t * 6)); c.fillStyle = '#ff5e7e'; c.fillRect(px + 2, py - 4, 5, 2); c.fillRect(px + 2, py - 2 + wv * 0, 4 + wv, 2); } } },
      drawBg(c) { const k = SKY[Math.min(this.lv, SKY.length - 1)], g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, k[0]); g.addColorStop(1, k[1]); c.fillStyle = g; c.fillRect(0, 0, 128, 128);
        c.fillStyle = 'rgba(255,255,255,.08)'; c.beginPath(); c.moveTo(0, 128); for (let x = 0; x <= 128; x += 8) c.lineTo(x, 84 + Math.sin(x * 0.07 + this.lv) * 12 + hash(x, this.lv) * 8); c.lineTo(128, 128); c.fill(); c.fillStyle = 'rgba(0,0,0,.12)'; c.beginPath(); c.moveTo(0, 128); for (let x = 0; x <= 128; x += 6) c.lineTo(x, 100 + Math.sin(x * 0.11 + this.lv * 2) * 9); c.lineTo(128, 128); c.fill();
        c.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 3; i++) { const cx = ((i * 50 + this.t * 3 * (i + 1)) % 170) - 20, cy = 18 + i * 14; c.fillRect(cx, cy, 22, 3); c.fillRect(cx + 4, cy - 2, 12, 2); } },
      player(c) { const s = this.s, x = s.x * PX, y = s.y * PX, col = s.dash ? '#ff8a3d' : '#59c7ff';
        this.ghosts.forEach(g => { c.globalAlpha = g.l / 0.18 * 0.5; c.fillStyle = '#59c7ff'; c.fillRect(g.x * PX, g.y * PX + 1, 5, 5); c.globalAlpha = 1; });
        c.strokeStyle = col; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(this.scarf[0][0], this.scarf[0][1] + 2); this.scarf.forEach(p => c.lineTo(p[0], p[1] + 2)); c.stroke(); c.lineCap = 'butt';
        const w = 5 * this.sq[0], h = 6 * this.sq[1], bx = x + 2.5 - w / 2, by = y + 6 - h; c.fillStyle = '#2f3a68'; c.fillRect(bx, by + h * 0.5, w, h * 0.5); c.fillStyle = col; c.fillRect(bx, by + h * 0.38, w, h * 0.16); c.fillStyle = '#f2d2b0'; c.fillRect(bx + 0.5, by + h * 0.1, w - 1, h * 0.3); c.fillStyle = '#e8ecf6'; c.fillRect(bx - 0.3, by - 0.5, w + 0.6, h * 0.2); c.fillStyle = '#1a1a26'; c.fillRect(bx + (s.face > 0 ? w - 2 : 1), by + h * 0.2, 1, 1); },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK, T = this.T, mx = this.mx, my = this.my; this.geom(); drawBg(c, w, h);
        if (!this.cv2) { this.cv2 = document.createElement('canvas'); this.cv2.width = ROOM; this.cv2.height = ROOM; }
        const o = this.cv2.getContext('2d'); o.imageSmoothingEnabled = false; this.drawBg(o); o.fillStyle = 'rgba(255,255,255,.6)'; this.snow.forEach(f => o.fillRect(Math.floor(f.x), Math.floor(f.y), 1, 1));
        this.tiles(o); if (this.die <= 0) this.player(o);
        this.parts.forEach(q => { o.globalAlpha = clamp(q.l * 3, 0, 1); o.fillStyle = q.c; o.fillRect(Math.floor(q.x), Math.floor(q.y), q.s || 1, q.s || 1); o.globalAlpha = 1; });
        if (this.wipe > 0) { o.fillStyle = '#0d0b18'; const r = (1 - this.wipe) * 100; o.beginPath(); o.rect(0, 0, 128, 128); const px = this.s.x * PX + 3, py = this.s.y * PX + 3; o.arc(px, py, Math.max(0.1, r), 0, TAU, true); o.fill('evenodd'); }
        const sh = this.shake > 0 ? [rand(-1, 1) * this.shake * 10, rand(-1, 1) * this.shake * 10] : [0, 0];
        c.imageSmoothingEnabled = false; c.drawImage(this.cv2, mx + sh[0], my + sh[1], T * 16, T * 16); c.imageSmoothingEnabled = true;
        const lvn = Math.min(this.lv, SUMMIT_LEVELS.length - 1), fl = Object.keys(this.got).length + Object.keys(this.s.flowers).length;
        txt(c, ((lvn + 1) * 100) + ' M', 12, 16, 12, sk.fg, 'left', MONO); txt(c, 'deaths ' + this.deaths + '  flowers ' + fl + '  ' + Math.floor(this.time) + 's', w - 12, 16, 11, sk.fg, 'right', MONO);
        if (this.banner > 0 && this.state === 'run') { c.globalAlpha = clamp(this.banner, 0, 1); box(c, mx + T * 2, my + T * 6.5, T * 12, T * 3, { fill: 'rgba(13,11,24,.75)', r: 4, hard: 0, soft: 0, lw: 0 }); txt(c, ((lvn + 1) * 100) + ' M', mx + T * 8, my + T * 7.8, 18, '#ffffff', 'center'); txt(c, SUMMIT_LEVELS[lvn].name, mx + T * 8, my + T * 8.9, 11, '#c8c8e8', 'center', MONO); c.globalAlpha = 1; }
        const pd = this.pad; box(c, pd.x, pd.y, pd.w, pd.h, { fill: 'rgba(255,255,255,.07)', r: 16, hard: 0, soft: 0, lw: 0 }); txt(c, 'drag to move / aim', pd.x + pd.w / 2, pd.y + pd.h / 2 + 4, 10, sk.dim, 'center', MONO);
        if (this.joy) { c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 3; c.beginPath(); c.arc(this.joy.ox, this.joy.oy, 34, 0, TAU); c.stroke(); const dx = this.joy.x - this.joy.ox, dy = this.joy.y - this.joy.oy, d = Math.hypot(dx, dy), k = Math.min(1, 34 / (d || 1)); dot(c, this.joy.ox + dx * k, this.joy.oy + dy * k, 14, 'rgba(255,255,255,.55)', { lw: 0 }); }
        const held = k => Object.values(this.ptr).indexOf(k) >= 0, s = this.s; [[this.bD, 'DASH', 'd', s.dash ? '#ff8a3d' : '#59c7ff'], [this.bJ, 'JUMP', 'j', sk.pal[2]]].forEach(([b, n, k, col]) => { box(c, b.x, b.y, b.w, b.h, { fill: held(k) ? col : 'rgba(255,255,255,.14)', r: b.w / 2, hard: 0, soft: 0, lw: 2, line: col }); txt(c, n, b.x + b.w / 2, b.y + b.h / 2 + 4, 12, '#ffffff', 'center', MONO); });
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  function makeCircleBeat(sk) {
    const BPM = 128, BEAT = 60 / BPM, LEN = 62, AR = 0.95, W300 = 0.07, W100 = 0.13, W50 = 0.19;
    return Object.assign({
      sk, hold: true, title: 'Circle Beat', how: 'Tap each circle when the shrinking ring touches its edge, in number order. On PC, hover the circle and press Z, X or C (or click). Keep your health bar up until the song ends.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      layout() {},
      gen() { const notes = [], r = this.R(), pad = r + 10, X0 = pad, X1 = this.w - pad, Y0 = 70 + r, Y1 = this.h - pad - 10; let x = this.w / 2, y = (Y0 + Y1) / 2, a = rand(0, TAU), t = 2.2, n = 0, combo = 1, col = 0;
        while (t < LEN - 2) { const d = clamp((t - 2) / (LEN - 4), 0, 1); const r2 = Math.random(); let step;
          if (d > 0.35 && r2 < 0.12 + d * 0.15) { // short stream
            for (let k = 0; k < 4 && t < LEN - 2; k++) { a += rand(-0.5, 0.5); x = clamp(x + Math.cos(a) * r * 0.9, X0, X1); y = clamp(y + Math.sin(a) * r * 0.9, Y0, Y1); notes.push({ t, x, y, n: combo++, col }); t += BEAT / 2; } t += BEAT / 2; }
          else { step = r2 < 0.25 + d * 0.3 ? BEAT / 2 : BEAT; const dist = step < BEAT ? rand(r * 1.6, r * 2.6) : rand(r * 2.2, r * 4.2); a += rand(-1.6, 1.6); let nx = x + Math.cos(a) * dist, ny = y + Math.sin(a) * dist; if (nx < X0 || nx > X1) { a = Math.PI - a; nx = x + Math.cos(a) * dist; } if (ny < Y0 || ny > Y1) { a = -a; ny = y + Math.sin(a) * dist; } x = clamp(nx, X0, X1); y = clamp(ny, Y0, Y1); notes.push({ t, x, y, n: combo++, col }); t += step; }
          if (combo > 6 + Math.floor(Math.random() * 4)) { combo = 1; col = (col + 1) % 4; t += BEAT; }
          if (Math.random() < 0.08) t += BEAT; }
        return notes; },
      R() { return Math.round(Math.min(this.w, this.h) * 0.095 + 8); },
      reset() { this.notes = []; this.t = -1; this.hp = 1; this.combo = 0; this.maxc = 0; this.cnt = { 300: 0, 100: 0, 50: 0, 0: 0 }; this.score = 0; this.fx = []; this.floats = []; this.state = 'ready'; this.bt = 0; this.nb = 0; },
      enter() { this.reset(); },
      start() { this.notes = this.gen(); this.t = 0; this.nb = 0; },
      acc() { const n = this.cnt[300] + this.cnt[100] + this.cnt[50] + this.cnt[0]; return n ? (300 * this.cnt[300] + 100 * this.cnt[100] + 50 * this.cnt[50]) / (300 * n) : 1; },
      judge(nt, v) { nt.done = true; this.cnt[v]++; if (v) { this.combo++; this.maxc = Math.max(this.maxc, this.combo); this.score += Math.round(v * (1 + this.combo / 25)); this.hp = Math.min(1, this.hp + (v === 300 ? 0.05 : v === 100 ? 0.02 : -0.01)); sfx(v === 300 ? 784 : 659, 0.07, 0.04, 'sine'); } else { if (this.combo > 8) sfx(180, 0.2, 0.04, 'sine'); this.combo = 0; this.hp -= 0.11; } this.fx.push({ x: nt.x, y: nt.y, v, t: 0, col: nt.col }); this.best = Math.max(this.best, this.score); },
      click(p) { if (this.state !== 'run') return; const R = this.R(); const nt = this.notes.find(n => !n.done); if (!nt) return; if (Math.hypot(p[0] - nt.x, p[1] - nt.y) > R * 1.15) return; const d = this.t - nt.t; if (d < -W50) { nt.shake = 0.25; return; } const ad = Math.abs(d); this.judge(nt, ad <= W300 ? 300 : ad <= W100 ? 100 : 50); },
      bind(cv) { cv.style.cursor = 'crosshair'; cv.addEventListener('pointermove', e => { this.cur = ptrPos(cv, e); }); cv.addEventListener('pointerdown', e => { const p = ptrPos(cv, e); this.cur = p; if (this.kick()) { if (this.state === 'run' && !this.notes.length) this.start(); return; } this.click(p); }); },
      key(e) { if (['KeyZ', 'KeyX', 'KeyC'].indexOf(e.code) < 0) return false; if (e.type === 'keydown' && !e.repeat) { if (this.state !== 'run') { this.kick(); if (this.state === 'run' && !this.notes.length) this.start(); } else if (this.cur) this.click(this.cur); } return true; },
      tick(dt) {
        this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return; if (!this.notes.length) this.start(); this.t += dt;
        while (this.nb * BEAT <= this.t && this.nb * BEAT < LEN) { if (this.nb >= 4) sfx(this.nb % 4 === 0 ? 70 : 90, 0.12, this.nb % 4 === 0 ? 0.07 : 0.04, 'sine'); this.nb++; }
        this.notes.forEach(n => { if (!n.done && this.t - n.t > W50) this.judge(n, 0); if (n.shake) n.shake = Math.max(0, n.shake - dt); });
        this.fx.forEach(f => f.t += dt); this.fx = this.fx.filter(f => f.t < 0.6);
        if (this.t > 2) this.hp -= dt * 0.012 * (1 + this.t / LEN);
        const a = this.acc(), rank = a === 1 && !this.cnt[0] ? 'SS' : a > 0.93 && !this.cnt[0] ? 'S' : a > 0.9 ? 'A' : a > 0.8 ? 'B' : a > 0.7 ? 'C' : 'D';
        if (this.hp <= 0) { this.hp = 0; this.msg = 'Failed at ' + Math.floor(this.t) + 's. ' + (a * 100).toFixed(1) + '%'; this.state = 'dead'; this.dead = 0; JING('over'); }
        else if (this.t > LEN) { this.score += 0; this.msg = 'Rank ' + rank + '   ' + (a * 100).toFixed(2) + '%   max combo ' + this.maxc; this.state = 'dead'; this.dead = 0; JING('win'); }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK, R = this.R(); drawBg(c, w, h);
        const cols = [sk.pal[0], sk.pal[1], sk.pal[2], sk.pal[3]];
        box(c, 14, 12, w - 28, 8, { fill: 'rgba(255,255,255,.15)', r: 4, hard: 0, soft: 0, lw: 0 }); box(c, 14, 12, Math.max(4, (w - 28) * this.hp), 8, { fill: this.hp > 0.3 ? sk.good : sk.bad, r: 4, hard: 0, soft: 0, lw: 0 });
        txt(c, String(this.score).padStart(7, '0'), w - 14, 44, 20, sk.fg, 'right', MONO); txt(c, (this.acc() * 100).toFixed(2) + '%', w - 14, 60, 11, sk.dim, 'right', MONO); if (this.combo) txt(c, this.combo + 'x', 14, h - 14, 26, sk.fg, 'left');
        if (this.t >= 0 && this.t < LEN) { c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(30, 44); c.arc(30, 44, 12, -Math.PI / 2, -Math.PI / 2 + TAU * (this.t / LEN)); c.fill(); }
        const vis = this.notes.filter(n => !n.done && n.t - this.t < AR && n.t - this.t > -W50).reverse();
        vis.forEach(n => { const dt = n.t - this.t, fade = clamp((AR - dt) / 0.25, 0, 1), sx = n.shake ? Math.sin(n.shake * 60) * 5 : 0, col = cols[n.col];
          c.globalAlpha = fade; c.fillStyle = col; c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.beginPath(); c.arc(n.x + sx, n.y, R, 0, TAU); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.arc(n.x + sx, n.y, R * 0.72, 0, TAU); c.fill();
          txt(c, String(n.n), n.x + sx, n.y + R * 0.28, Math.round(R * 0.8), '#ffffff', 'center');
          const ar = R * (1 + 2.4 * Math.max(0, dt) / AR); c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(n.x, n.y, ar, 0, TAU); c.stroke(); c.globalAlpha = 1; });
        this.fx.forEach(f => { const k = f.t / 0.6; c.globalAlpha = 1 - k; if (f.v) { c.strokeStyle = cols[f.col]; c.lineWidth = 3; c.beginPath(); c.arc(f.x, f.y, R * (1 + k * 0.5), 0, TAU); c.stroke(); } txt(c, f.v ? String(f.v) : 'x', f.x, f.y - R - 6 - k * 14, 16, f.v === 300 ? '#7dd3fc' : f.v === 100 ? '#86efac' : f.v === 50 ? '#fde68a' : '#f87171', 'center'); c.globalAlpha = 1; });
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  function makeAim(sk) {
    const MODES = [{ n: 'GRIDSHOT', d: 'Three targets on the wall. Clear them fast.' }, { n: 'MICROFLICK', d: 'One small target anywhere. Flick to it.' }, { n: 'TRACKING', d: 'Keep your crosshair on the moving orb.' }], DUR = 30;
    const RX = 11, RY0 = -3, RY1 = 5, RZ0 = -11, RZ1 = 13;
    return Object.assign({
      sk, hold: true, title: 'Aim Lab', how: 'A 3D aim trainer. PC: click to lock the mouse, move to aim, click to shoot, Esc to unlock. Phone: drag to aim, tap or press FIRE to shoot.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      layout() {},
      reset() { this.sub = 'menu'; this.mode = 0; this.tg = []; this.hits = 0; this.miss = 0; this.rts = []; this.t = 0; this.cd = 0; this.fx = []; this.score = 0; this.floats = []; this.state = 'ready'; this.bests = this.bests || [0, 0, 0]; this.yaw = 0; this.pitch = 0; this.drag = null; this.on = 0; this.recoil = 0; },
      enter() { this.reset(); },
      // camera
      cam(p) { const dx = p[0], dy = p[1] - 1.6, dz = p[2], cy = Math.cos(-this.yaw), sy = Math.sin(-this.yaw); const x1 = dx * cy + dz * sy, z1 = -dx * sy + dz * cy; const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch); const y2 = dy * cp - z1 * sp, z2 = dy * sp + z1 * cp; return [x1, y2, z2]; },
      F() { return (this.h / 2) / Math.tan(36 * Math.PI / 180); },
      proj(q) { const f = this.F(); return [this.w / 2 + f * q[0] / q[2], this.h / 2 - f * q[1] / q[2]]; },
      seg(c, a, b) { let A = this.cam(a), B = this.cam(b); const N = 0.15; if (A[2] < N && B[2] < N) return; if (A[2] < N) { const t = (N - A[2]) / (B[2] - A[2]); A = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, N]; } if (B[2] < N) { const t = (N - B[2]) / (A[2] - B[2]); B = [B[0] + (A[0] - B[0]) * t, B[1] + (A[1] - B[1]) * t, N]; } const p = this.proj(A), q = this.proj(B); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); },
      dir() { const cp = Math.cos(this.pitch); return [Math.sin(this.yaw) * cp, Math.sin(this.pitch), Math.cos(this.yaw) * cp]; },
      rayHit(t) { const d = this.dir(), o = [0, 1.6, 0], v = [t.x - o[0], t.y - o[1], t.z - o[2]], k = v[0] * d[0] + v[1] * d[1] + v[2] * d[2]; if (k < 0) return false; const px = v[0] - d[0] * k, py = v[1] - d[1] * k, pz = v[2] - d[2] * k; return Math.hypot(px, py, pz) <= t.r * 1.04; },
      spawn() { if (this.mode === 0) { const taken = this.tg.map(t => t.cell), free = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(k => taken.indexOf(k) < 0), k = pick(free); this.tg.push({ cell: k, x: ((k % 3) - 1) * 1.7, y: 1.6 + (1 - Math.floor(k / 3)) * 1.5, z: 10, r: 0.5, born: this.t }); }
        else if (this.mode === 1) { const a = rand(-0.85, 0.85), e = rand(-0.25, 0.42), d = 10; this.tg.push({ x: Math.sin(a) * Math.cos(e) * d, y: 1.6 + Math.sin(e) * d, z: Math.cos(a) * Math.cos(e) * d, r: 0.3, born: this.t }); }
        else { this.tg.push({ x: 0, y: 2.2, z: 10, r: 0.55, born: this.t, ph: rand(0, 6), vx: 0 }); } },
      begin(m) { this.mode = m; this.sub = 'count'; this.cd = 3; this.tg = []; this.hits = 0; this.miss = 0; this.rts = []; this.t = 0; this.score = 0; this.on = 0; this.yaw = 0; this.pitch = 0; },
      fire() { if (this.sub !== 'play' || this.mode === 2) return; this.recoil = 0.08; const i = this.tg.findIndex(t => this.rayHit(t));
        if (i >= 0) { const t = this.tg[i]; this.tg.splice(i, 1); this.hits++; const rt = this.t - t.born; this.rts.push(rt); this.score += Math.round(100 + Math.max(0, 1 - rt) * 150); this.fx.push({ p: [t.x, t.y, t.z], r: t.r, t: 0 }); sfx(900 + rand(-60, 60), 0.05, 0.035, 'sine'); this.spawn(); }
        else { this.miss++; this.score = Math.max(0, this.score - 40); sfx(220, 0.04, 0.025, 'sine'); } },
      look(dx, dy, k) { this.yaw = clamp(this.yaw + dx * k, -1.35, 1.35); this.pitch = clamp(this.pitch - dy * k, -0.7, 0.8); },
      fireBtn() { return { x: this.w - 86, y: this.h - 96, r: 36 }; },
      bind(cv) { this.cv = cv;
        document.addEventListener('mousemove', e => { if (document.pointerLockElement === cv) this.look(e.movementX, e.movementY, 0.0024); });
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; const p = ptrPos(cv, e);
          if (this.sub === 'menu') { MODES.forEach((m, i) => { const y = 120 + i * 100; if (p[1] > y && p[1] < y + 88 && p[0] > 20 && p[0] < this.w - 20) { this.begin(i); sfx(600, 0.08, 0.03, 'sine'); if (e.pointerType === 'mouse' && cv.requestPointerLock) { try { cv.requestPointerLock(); } catch (_) {} } } }); return; }
          if (this.sub === 'res') { if (this.t > 0.8) this.sub = 'menu'; return; }
          if (document.pointerLockElement === cv) { this.fire(); return; }
          if (e.pointerType === 'mouse' && this.sub === 'play' && cv.requestPointerLock) { try { cv.requestPointerLock(); } catch (_) {} }
          const fb = this.fireBtn(); if (e.pointerType !== 'mouse' && Math.hypot(p[0] - fb.x, p[1] - fb.y) < fb.r + 10) { this.fire(); return; }
          this.drag = { id: e.pointerId, x: p[0], y: p[1], sx: p[0], sy: p[1], t: performance.now() }; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
        cv.addEventListener('pointermove', e => { if (!this.drag || this.drag.id !== e.pointerId) return; const p = ptrPos(cv, e); this.look(p[0] - this.drag.x, p[1] - this.drag.y, 0.0055); this.drag.x = p[0]; this.drag.y = p[1]; });
        const up = e => { if (!this.drag || this.drag.id !== e.pointerId) return; const d = this.drag; this.drag = null; if (Math.hypot(d.x - d.sx, d.y - d.sy) < 8 && performance.now() - d.t < 260) this.fire(); };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', e => { if (this.drag && this.drag.id === e.pointerId) this.drag = null; }); },
      key(e) { return false; },
      tick(dt) { this.decay(dt); this.recoil = Math.max(0, this.recoil - dt); this.fx.forEach(f => f.t += dt); this.fx = this.fx.filter(f => f.t < 0.35); if (this.state !== 'run') return;
        if (this.sub === 'count') { this.cd -= dt; if (this.cd <= 0) { this.sub = 'play'; this.t = 0; const n = this.mode === 0 ? 3 : 1; for (let i = 0; i < n; i++) this.spawn(); } return; }
        this.t += dt;
        if (this.sub === 'play' && this.mode === 2 && this.tg[0]) { const o = this.tg[0]; o.ph += dt; o.x = Math.sin(o.ph * 0.9) * 4.2 + Math.sin(o.ph * 2.3) * 1.2; o.y = 2.2 + Math.sin(o.ph * 1.3) * 1.3; if (this.rayHit(o)) { this.on += dt; this.score = Math.round(this.on * 100); o.lit = true; if (Math.random() < dt * 8) sfx(1200, 0.02, 0.012, 'sine'); } else o.lit = false; }
        if (this.sub === 'play' && this.t >= DUR) { this.sub = 'res'; this.t = 0; this.tg = []; if (document.pointerLockElement === this.cv) { try { document.exitPointerLock(); } catch (_) {} } const acc = this.mode === 2 ? this.on / DUR : this.hits / Math.max(1, this.hits + this.miss); this.final = this.mode === 2 ? Math.round(this.on * 100) : Math.round(this.score * (0.5 + acc / 2)); this.bests[this.mode] = Math.max(this.bests[this.mode], this.final); this.best = Math.max(this.best, this.final); this.score = this.final; JING('win'); } },
      scene(c) { const w = this.w, h = this.h; c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip();
        const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0d2a33'); g.addColorStop(1, '#06161b'); c.fillStyle = g; c.fillRect(-GM.ox, -GM.oy, GM.W, GM.H);
        c.strokeStyle = 'rgba(47,211,255,.14)'; c.lineWidth = 1; c.beginPath();
        for (let x = -RX; x <= RX; x += 2) { this.seg(c, [x, RY0 + 3, RZ0], [x, RY0 + 3, RZ1]); this.seg(c, [x, RY1, RZ0], [x, RY1, RZ1]); this.seg(c, [x, RY0 + 3, RZ1], [x, RY1, RZ1]); }
        for (let z = RZ0; z <= RZ1; z += 2) { this.seg(c, [-RX, 0, z], [RX, 0, z]); this.seg(c, [-RX, RY1, z], [RX, RY1, z]); this.seg(c, [-RX, 0, z], [-RX, RY1, z]); this.seg(c, [RX, 0, z], [RX, RY1, z]); }
        for (let y = 0; y <= RY1; y += 1) { this.seg(c, [-RX, y, RZ1], [RX, y, RZ1]); this.seg(c, [-RX, y, RZ0], [-RX, y, RZ1]); this.seg(c, [RX, y, RZ0], [RX, y, RZ1]); }
        c.stroke();
        const list = this.tg.map(t => ({ t, q: this.cam([t.x, t.y, t.z]) })).filter(o => o.q[2] > 0.3).sort((a, b) => b.q[2] - a.q[2]);
        list.forEach(({ t, q }) => { const p = this.proj(q), r = this.F() * t.r / q[2]; c.fillStyle = 'rgba(0,0,0,.25)'; const fl = this.cam([t.x, 0.01, t.z]); if (fl[2] > 0.3) { const fp = this.proj(fl); c.beginPath(); c.ellipse(fp[0], fp[1], r, r * 0.25, 0, 0, TAU); c.fill(); }
          const gr = c.createRadialGradient(p[0] - r * 0.35, p[1] - r * 0.4, r * 0.08, p[0], p[1], r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.3, t.lit ? '#7CFFB2' : '#2fd3ff'); gr.addColorStop(1, t.lit ? '#1f8a55' : '#075a78'); c.fillStyle = gr; c.beginPath(); c.arc(p[0], p[1], r, 0, TAU); c.fill(); });
        this.fx.forEach(f => { const q = this.cam(f.p); if (q[2] < 0.3) return; const p = this.proj(q), r = this.F() * f.r / q[2], k = f.t / 0.35; c.globalAlpha = 1 - k; c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.arc(p[0], p[1], r * (1 + k * 1.2), 0, TAU); c.stroke(); c.globalAlpha = 1; });
        // off-screen indicator for flicks
        if (this.mode === 1 && list.length === 0 && this.tg[0]) { const q = this.cam([this.tg[0].x, this.tg[0].y, this.tg[0].z]), a = Math.atan2(-q[1], q[0]); c.fillStyle = 'rgba(47,211,255,.7)'; c.beginPath(); const cx = w / 2 + Math.cos(a) * Math.min(w, h) * 0.38, cy = h / 2 + Math.sin(a) * Math.min(w, h) * 0.38; c.arc(cx, cy, 6, 0, TAU); c.fill(); }
        const cx = w / 2, cy = h / 2 - this.recoil * 40; c.strokeStyle = '#7CFFB2'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx - 11, cy); c.lineTo(cx - 4, cy); c.moveTo(cx + 4, cy); c.lineTo(cx + 11, cy); c.moveTo(cx, cy - 11); c.lineTo(cx, cy - 4); c.moveTo(cx, cy + 4); c.lineTo(cx, cy + 11); c.stroke(); dot(c, cx, cy, 1.5, '#7CFFB2', { lw: 0 });
        c.restore(); },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK; drawBg(c, w, h);
        if (this.sub === 'menu') { this.scene(c); c.fillStyle = 'rgba(6,22,27,.78)'; c.fillRect(-GM.ox, -GM.oy, GM.W, GM.H); txt(c, 'AIM LAB', w / 2, 44, 26, sk.fg, 'center'); txt(c, 'choose a drill', w / 2, 66, 11, sk.dim, 'center', MONO);
          MODES.forEach((m, i) => { const y = 120 + i * 100; box(c, 20, y, w - 40, 88, { fill: sk.panel, r: sk.r + 4, hard: 0, soft: 0, lw: 2, line: sk.pal[0] }); txt(c, m.n, 38, y + 34, 20, sk.pfg, 'left'); txt(c, m.d, 38, y + 56, 11, sk.dim, 'left', MONO); txt(c, 'best ' + this.bests[i], 38, y + 74, 11, sk.pal[0], 'left', MONO); }); }
        else if (this.sub === 'count') { this.scene(c); txt(c, MODES[this.mode].n, w / 2, h / 2 - 60, 16, sk.dim, 'center', MONO); txt(c, String(Math.ceil(this.cd)), w / 2, h / 2 - 14, 54, sk.fg, 'center'); }
        else if (this.sub === 'play') { this.scene(c); txt(c, String(this.score), 16, 34, 24, sk.fg, 'left'); txt(c, Math.ceil(DUR - this.t) + 's', w - 16, 34, 20, sk.fg, 'right', MONO);
          const acc = this.mode === 2 ? this.on / Math.max(0.01, this.t) : this.hits / Math.max(1, this.hits + this.miss); txt(c, (this.mode === 2 ? 'on target ' : 'hits ' + this.hits + '   acc ') + Math.round(acc * 100) + '%', w / 2, 56, 11, sk.dim, 'center', MONO);
          if (matchMedia('(pointer:coarse)').matches && this.mode !== 2) { const fb = this.fireBtn(); dot(c, fb.x, fb.y, fb.r, 'rgba(47,211,255,.25)', { lw: 2 }); txt(c, 'FIRE', fb.x, fb.y + 4, 12, '#ffffff', 'center', MONO); }
          if (this.cv && document.pointerLockElement !== this.cv && matchMedia('(pointer:fine)').matches) txt(c, 'click to lock the mouse', w / 2, h - 18, 11, sk.dim, 'center', MONO); }
        else if (this.sub === 'res') { this.scene(c); c.fillStyle = 'rgba(6,22,27,.85)'; c.fillRect(-GM.ox, -GM.oy, GM.W, GM.H); const acc = this.mode === 2 ? this.on / DUR : this.hits / Math.max(1, this.hits + this.miss), avg = this.rts.length ? this.rts.reduce((a, b) => a + b, 0) / this.rts.length : 0; txt(c, MODES[this.mode].n + ' RESULTS', w / 2, 100, 16, sk.dim, 'center', MONO); txt(c, String(this.final), w / 2, 160, 48, sk.fg, 'center');
          const rows = this.mode === 2 ? [['time on target', this.on.toFixed(1) + 's'], ['accuracy', Math.round(acc * 100) + '%'], ['best', this.bests[2]]] : [['hits', this.hits], ['misses', this.miss], ['accuracy', Math.round(acc * 100) + '%'], ['avg time to hit', Math.round(avg * 1000) + ' ms'], ['best', this.bests[this.mode]]];
          rows.forEach(([k, v], i) => { txt(c, k, w / 2 - 10, 210 + i * 28, 13, sk.dim, 'right', MONO); txt(c, String(v), w / 2 + 10, 210 + i * 28, 13, sk.fg, 'left', MONO); }); txt(c, 'tap to choose another drill', w / 2, 210 + rows.length * 28 + 24, 11, sk.dim, 'center', MONO); }
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  skin('jewel', { bg: ['#1d2b6b', '#2a1d5e'], pat: 'grid', patc: 'rgba(255,255,255,.04)', fg: '#ffffff', dim: '#b8c0ff', panel: '#33408a', pfg: '#ffffff', dark: true, line: '#8fa0ff', lw: 0, r: 10, pal: ['#ff5e5b', '#38b6ff', '#ffe14d', '#3ddc84'], good: '#3ddc84', bad: '#ff5e5b', font: '"Lilita One","Arial Black",sans-serif', fw: 400, fs: 1.05, mono: '"Nunito",system-ui,sans-serif', mw: 800, ms: 0.92, veil: 'rgba(29,43,107,.86)', vfg: '#ffffff', slide: '#2a1d5e', sbgc: '#2a1d5e', sfg: '#ffffff', sdim: '#c3c8ff', stag: '#ffe14d', tsize: 28, tfw: 400, tls: '.01em', frame: '' });
  skin('graph', { bg: ['#f7f5ee', '#efece2'], pat: 'grid', patc: 'rgba(70,110,200,.13)', fg: '#1f2a44', dim: '#6a738a', panel: '#ffffff', pfg: '#1f2a44', line: '#1f2a44', lw: 2, r: 6, pal: ['#e0412f', '#2f6fe0', '#2a9d5c', '#1f2a44'], good: '#2a9d5c', bad: '#e0412f', font: '"Kalam","Comic Sans MS",cursive', fw: 700, fs: 1.15, mono: '"Kalam","Comic Sans MS",cursive', mw: 700, ms: 1.05, veil: 'rgba(247,245,238,.88)', vfg: '#1f2a44', slide: '#efece2', sbgc: '#efece2', sfg: '#1f2a44', sdim: '#5d667c', stag: '#e0412f', tsize: 30, tfw: 700, tls: '0', frame: '' });
  skin('peak', { bg: ['#2b2350', '#5b3b6e'], pat: 'none', fg: '#fff3f8', dim: '#d8b8d8', panel: '#3c2f63', pfg: '#fff3f8', dark: true, line: '#b98fd6', lw: 0, r: 4, pal: ['#ff6b8b', '#ffb347', '#7fe7ff', '#a6f0c6'], good: '#a6f0c6', bad: '#ff6b8b', font: '"Silkscreen","Courier New",monospace', fw: 700, fs: 0.95, mono: '"Silkscreen","Courier New",monospace', mw: 400, ms: 0.85, veil: 'rgba(43,35,80,.86)', vfg: '#fff3f8', slide: '#5b3b6e', sbgc: '#5b3b6e', sfg: '#fff3f8', sdim: '#e3c6e3', stag: '#ffb347', tsize: 24, tfw: 700, tls: '.02em', frame: '' });
  skin('beatpink', { bg: ['#14101c', '#1d1428'], pat: 'none', fg: '#ffffff', dim: '#b9a8d6', panel: '#2a1f3d', pfg: '#ffffff', dark: true, line: '#ff66aa', lw: 0, r: 12, pal: ['#ff66aa', '#66ccff', '#ffcc66', '#99ee88'], good: '#99ee88', bad: '#ff5566', font: '"Exo 2","Arial",sans-serif', fw: 800, fs: 1, mono: '"Exo 2","Arial",sans-serif', mw: 600, ms: 0.9, veil: 'rgba(20,16,28,.86)', vfg: '#ffffff', slide: '#1d1428', sbgc: '#1d1428', sfg: '#ffffff', sdim: '#c8b8e2', stag: '#ff66aa', tsize: 27, tfw: 800, tls: '0', frame: '' });
  skin('range', { bg: ['#0b1b22', '#0f2730'], pat: 'none', fg: '#e6fbff', dim: '#7fb3c2', panel: '#13323d', pfg: '#e6fbff', dark: true, line: '#2fd3ff', lw: 0, r: 10, pal: ['#2fd3ff', '#0a6c8c', '#7CFFB2', '#ffcc33'], good: '#7CFFB2', bad: '#ff5c5c', font: '"Rajdhani","Arial",sans-serif', fw: 700, fs: 1.1, mono: '"Rajdhani","Arial",sans-serif', mw: 600, ms: 1.05, veil: 'rgba(11,27,34,.86)', vfg: '#e6fbff', slide: '#0f2730', sbgc: '#0f2730', sfg: '#e6fbff', sdim: '#9cc9d6', stag: '#2fd3ff', tsize: 28, tfw: 700, tls: '.02em', frame: '' });

  NEW_SLIDES.push(
    mk(makeBlast(SKINS.jewel), 'Block Blast', SKINS.jewel, 'Drag blocks onto the board. Fill rows and columns to blast them. Chain clears for combos.', '#blockpuzzle #combo #satisfying', 18.4e9, 4.1e9, 3.3e9, 'blast'),
    mk(makeTTT(SKINS.graph), 'Tic Tac Toe', SKINS.graph, 'You are X. Easy, normal, or impossible. Impossible is actually impossible.', '#tictactoe #classic #brain', 4.2e9, 1.3e9, 380e6, 'ttt'),
    mk(makeSummit(SKINS.peak), 'Summit', SKINS.peak, 'Twelve screens up a mountain. Jump, wall jump and dash past spikes, springs, crumbling ledges and clouds. Find the hidden flowers.', '#platformer #precision #climb', 7.7e9, 2.6e9, 1.2e9, 'summit'),
    mk(makeCircleBeat(SKINS.beatpink), 'Circle Beat', SKINS.beatpink, 'Tap the circles on the beat. One minute song, ranks from D to SS.', '#rhythm #circles #aim', 10.9e9, 3.9e9, 1.6e9, 'circles'),
    mk(makeAim(SKINS.range), 'Aim Lab', SKINS.range, 'A 3D aim trainer. Gridshot, Microflick and Tracking drills, 30 seconds each.', '#aimtrainer #fps #reaction', 6.3e9, 1.7e9, 900e6, 'aim')
  );

