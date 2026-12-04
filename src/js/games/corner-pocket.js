  /* ===== Batch 2 (Nov 2026): Corner Pocket (8-ball), Bead Reef (chain shooter), Mole Mortar (artillery), Snail Siege (lane defense) ===== */

  /* ----- Corner Pocket: 8-ball pool in an art-deco pool hall. Vs computer (3 levels) or online 1v1 (turnMP).
     Physics run in fixed 1/240 s steps with only + - * / and sqrt, so both phones get the same result from the same shot.
     A shot is { x, y (cue ball, only used with ball in hand), vx, vy }. ----- */
  /* turnMP games whose moves animate: finish the last move instantly before a new one is checked */
  function ffMP(g) { const o = g.mpMsg; g.mpMsg = function (from, d) { if (d && d.t === 'mv' && this.moving && this.runToEnd) this.runToEnd(); return o.call(this, from, d); }; return g; }
  function makePool(sk) {
    const KEY = 'cornerpocket', R = 0.031, PR = 0.067, PRS = 0.057, FR = 0.62, DT = 1 / 240, VMAX = 4.6;
    const POCK = [[-0.006, -0.006, PR], [1.006, -0.006, PR], [-0.03, 1, PRS], [1.03, 1, PRS], [-0.006, 2.006, PR], [1.006, 2.006, PR]];
    const COL = ['#f8f4ea', '#f5c518', '#1f5fd1', '#d8342b', '#6c3fb5', '#f07b1d', '#1f8a4c', '#8a2430', '#111111', '#f5c518', '#1f5fd1', '#d8342b', '#6c3fb5', '#f07b1d', '#1f8a4c', '#8a2430'];
    const grp = id => id >= 1 && id <= 7 ? 0 : id >= 9 ? 1 : -1; // 0 solids, 1 stripes
    const GN = ['solids', 'stripes'], LV = ['EASY', 'NORMAL', 'HARD'];
    const sv = QG.load(KEY, { wins: 0, lvl: 1 });
    const DF = s => QG.F(s, 'Limelight,"Playfair Display",serif', 400), UI = (s, wt) => QG.F(s, 'Figtree,sans-serif', wt || 700);
    function drawBall(c, x, y, r, id, a) {
      c.save(); if (a != null) c.globalAlpha = a;
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(x + r * 0.18, y + r * 0.25, r, 0, TAU); c.fill();
      c.fillStyle = id >= 9 ? '#f8f4ea' : COL[id]; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      if (id >= 9) { c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.fillStyle = COL[id]; c.fillRect(x - r, y - r * 0.55, r * 2, r * 1.1); c.restore(); }
      if (id > 0) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r * 0.46, 0, TAU); c.fill(); QG.T(c, String(id), x, y + r * 0.04, UI(r * 0.62, 800), '#111'); }
      const g = c.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.05, x, y, r * 1.05); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(0.25, 'rgba(255,255,255,.1)'); g.addColorStop(1, 'rgba(0,0,0,.35)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore();
    }
    return ffMP(Object.assign({
      sk, hold: true, title: 'Corner Pocket', how: 'Drag on the table to aim, then pull the power bar and let go. Sink your group (solids or stripes), then the 8.', fsAspect: 0.62,
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      B: [], turn: 0, groups: [-1, -1], inHand: false, moving: false, aim: -Math.PI / 2, pow: 0, drag: null, acc: 0, settle: 0, shot: null, wait: 0, over: false, note: '', noteT: 0,
      wins: sv.wins | 0, lvl: sv.lvl >= 0 && sv.lvl <= 2 ? sv.lvl | 0 : 1,
      geom() {
        const w = this.w, h = this.h, top = 88, bot = 70, rail = 12;
        this.S = Math.max(60, Math.min((w - 24 - rail * 2) / 1, (h - top - bot - rail * 2) / 2)); this.rail = Math.max(10, this.S * 0.06);
        this.tx = Math.round((w - this.S) / 2); this.ty = Math.round(top + this.rail + Math.max(0, (h - top - bot - this.rail * 2 - this.S * 2) / 2));
        const bw = Math.min(this.S + this.rail * 2, w - 30); this.pb = { x: w / 2 - bw / 2, y: this.ty + this.S * 2 + this.rail + 22, w: bw, h: 36 };
      },
      layout() { this.geom(); },
      toS(x, y) { return [this.tx + x * this.S, this.ty + y * this.S]; },
      toW(p) { return [(p[0] - this.tx) / this.S, (p[1] - this.ty) / this.S]; },
      rack(order) {
        const B = []; B.push({ id: 0, x: 0.5, y: 1.5, vx: 0, vy: 0, on: true });
        const ids = order || shuf([1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15]); let k = 0; const sp = R * 2.02;
        for (let row = 0; row < 5; row++) for (let j = 0; j <= row; j++) {
          let id; if (row === 2 && j === 1) id = 8; else id = ids[k++];
          B.push({ id, x: 0.5 + (j - row / 2) * sp, y: 0.56 - row * sp * 0.866, vx: 0, vy: 0, on: true });
        }
        this.B = B;
      },
      reset() { this.geom(); this.rack(null); this.turn = 0; this.groups = [-1, -1]; this.inHand = true; this.moving = false; this.pow = 0; this.drag = null; this.shot = null; this.wait = 0; this.over = false; this.aim = -Math.PI / 2; this.note = ''; this.breakShot = true; this.state = 'ready'; },
      enter() { if (this.net) return; if (this.state !== 'run') this.reset(); },
      saveS() { QG.save(KEY, { wins: this.wins, lvl: this.lvl }); },
      mySide() { return this.net ? this.net.side : 0; },
      who(s) { const N = this.net; return !N ? (s === 0 ? 'You' : 'Computer') : N.side === s ? 'You' : String(N.names[s] || '?').slice(0, 10); },
      cue() { return this.B[0]; },
      say(s) { this.note = s; this.noteT = 2.2; },
      left(g) { return this.B.filter(b => b.on && grp(b.id) === g).length; },
      free(x, y, skip) { if (x < R || x > 1 - R || y < R || y > 2 - R) return false; return this.B.every(b => b === skip || !b.on || (b.x - x) * (b.x - x) + (b.y - y) * (b.y - y) > 4.4 * R * R); },
      /* ---------- deterministic physics ---------- */
      step() {
        const B = this.B; let any = false;
        for (const b of B) {
          if (!b.on) continue; const sp2 = b.vx * b.vx + b.vy * b.vy; if (sp2 === 0) continue;
          const sp = Math.sqrt(sp2), ns = sp - FR * DT;
          if (ns <= 0.003) { b.vx = 0; b.vy = 0; continue; }
          b.vx *= ns / sp; b.vy *= ns / sp; b.x += b.vx * DT; b.y += b.vy * DT; any = true;
          for (const P of POCK) { const dx = b.x - P[0], dy = b.y - P[1]; if (dx * dx + dy * dy < P[2] * P[2]) { b.on = false; b.vx = 0; b.vy = 0; this.shot.pots.push(b.id); break; } }
          if (!b.on) continue;
          const near = POCK.some(P => { const dx = b.x - P[0], dy = b.y - P[1]; return dx * dx + dy * dy < (P[2] + R * 1.3) * (P[2] + R * 1.3); });
          if (!near) {
            if (b.x < R) { b.x = R; b.vx = -b.vx * 0.78; this.shot.rail = 1; } else if (b.x > 1 - R) { b.x = 1 - R; b.vx = -b.vx * 0.78; this.shot.rail = 1; }
            if (b.y < R) { b.y = R; b.vy = -b.vy * 0.78; this.shot.rail = 1; } else if (b.y > 2 - R) { b.y = 2 - R; b.vy = -b.vy * 0.78; this.shot.rail = 1; }
          }
        }
        for (let i = 0; i < B.length; i++) { const a = B[i]; if (!a.on) continue; for (let j = i + 1; j < B.length; j++) {
          const b = B[j]; if (!b.on) continue; const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy; if (d2 >= 4 * R * R || d2 === 0) continue;
          const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, ov = 2 * R - d; a.x -= nx * ov / 2; a.y -= ny * ov / 2; b.x += nx * ov / 2; b.y += ny * ov / 2;
          const rv = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (rv <= 0) continue; const k = rv * 0.96;
          a.vx -= k * nx; a.vy -= k * ny; b.vx += k * nx; b.vy += k * ny; any = true;
          if (this.shot.first == null) { if (a.id === 0) this.shot.first = b.id; else if (b.id === 0) this.shot.first = a.id; }
          this.shot.clk = Math.max(this.shot.clk || 0, rv);
        } }
        return any;
      },
      shoot(m, side) {
        if (this.over || this.moving || side !== this.turn || !m) return false;
        let vx = +m.vx, vy = +m.vy; if (!isFinite(vx) || !isFinite(vy)) return false; const sp = Math.sqrt(vx * vx + vy * vy); if (sp < 0.05) return false; if (sp > VMAX) { vx *= VMAX / sp; vy *= VMAX / sp; }
        const q = this.cue();
        if (this.inHand) { const x = +m.x, y = +m.y; if (isFinite(x) && isFinite(y) && this.free(x, y, q)) { q.x = x; q.y = y; } else if (!this.free(q.x, q.y, q)) return false; }
        q.on = true; q.vx = vx; q.vy = vy; this.inHand = false; this.moving = true; this.settle = 0; this.acc = 0;
        this.shot = { side, pots: [], first: null, rail: 0, clk: 0, cleared: this.groups[side] >= 0 && this.left(this.groups[side]) === 0, brk: this.breakShot };
        this.breakShot = false; sfx(180 + sp * 60, 0.05, 0.06, 'triangle'); buzz(12); return true;
      },
      runToEnd() { let n = 0; while (this.moving && n++ < 240 * 40) { if (!this.step()) { this.moving = false; this.resolve(); } } },
      resolve() {
        const S = this.shot, me = S.side, op = 1 - me, pots = S.pots.filter(i => i !== 0), scratch = S.pots.includes(0), q = this.cue();
        let foul = scratch || S.first == null, why = scratch ? 'Scratch' : S.first == null ? 'No ball hit' : '';
        const g = this.groups[me];
        if (!foul && S.first === 8 && !S.cleared) { foul = true; why = 'Hit the 8 first'; }
        if (!foul && g >= 0 && !S.cleared && grp(S.first) !== g) { foul = true; why = 'Wrong ball first'; }
        if (!foul && !pots.length && !S.rail) { foul = true; why = 'No rail after contact'; }
        if (pots.includes(8)) { const win = S.cleared && !scratch; this.endGame(win ? me : op, win ? 'Sank the 8' : scratch ? 'Scratched on the 8' : 'Sank the 8 too early'); return; }
        if (g < 0 && !foul && pots.length && !S.brk) { const ng = grp(pots[0]); this.groups[me] = ng; this.groups[op] = 1 - ng; this.say(this.who(me) + (me === this.mySide() ? ' are ' : ' is ') + GN[ng]); }
        if (scratch) { q.on = true; q.x = 0.5; q.y = 1.5; q.vx = 0; q.vy = 0; if (!this.free(q.x, q.y, q)) { for (let k = 1; k < 40; k++) { q.y = 1.5 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * R * 2.2; if (this.free(q.x, q.y, q)) break; } } }
        const g2 = this.groups[me], keep = !foul && pots.some(id => g2 < 0 ? id !== 8 : grp(id) === g2);
        if (foul) { this.turn = op; this.inHand = true; this.say('Foul: ' + why + '. ' + (op === this.mySide() ? 'Ball in hand.' : this.who(op) + ' has ball in hand.')); this.flash = 0.25; }
        else if (!keep) this.turn = op;
        if (!this.net && this.turn === 1 && !this.over) this.wait = 0.9;
      },
      endGame(side, why) {
        this.over = true; this.moving = false;
        if (this.net) { this.mpOver(side, why); return; }
        this.state = 'dead'; this.dead = 0;
        if (side === 0) { this.wins++; this.msg = 'You win!'; JING('win'); } else { this.msg = 'Computer wins.'; JING('over'); }
        this.why = ''; this.endWhy = why; this.score = this.wins; this.saveS();
      },
      /* ---------- computer ---------- */
      clear(x0, y0, x1, y1, skip) { const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1e-9; for (const b of this.B) { if (!b.on || skip.includes(b)) continue; const t = Math.max(0, Math.min(1, ((b.x - x0) * dx + (b.y - y0) * dy) / L2)), ex = x0 + dx * t - b.x, ey = y0 + dy * t - b.y; if (ex * ex + ey * ey < 4 * R * R * 1.02) return false; } return true; },
      plan(cx, cy) {
        const q = this.cue(), g = this.groups[1], cleared = g >= 0 && this.left(g) === 0;
        const tg = this.B.filter(b => b.on && b.id !== 0 && (cleared ? b.id === 8 : g < 0 ? b.id !== 8 : grp(b.id) === g));
        let best = null;
        for (const t of tg) for (const P of POCK) {
          let px = P[0], py = P[1]; px = Math.max(R, Math.min(1 - R, px)); py = Math.max(R, Math.min(2 - R, py));
          const ux = px - t.x, uy = py - t.y, d2 = Math.sqrt(ux * ux + uy * uy); if (d2 < 1e-6) continue; const nx = ux / d2, ny = uy / d2;
          const gx = t.x - nx * 2 * R, gy = t.y - ny * 2 * R, ax = gx - cx, ay = gy - cy, d1 = Math.sqrt(ax * ax + ay * ay); if (d1 < 1e-6) continue;
          const cut = (ax * nx + ay * ny) / d1; if (cut < 0.3) continue;
          if (!this.clear(cx, cy, gx, gy, [q, t]) || !this.clear(t.x, t.y, px, py, [q, t])) continue;
          const sc = cut * 2.2 - d1 * 0.35 - d2 * 0.45;
          if (!best || sc > best.sc) { const vt = Math.sqrt(2 * FR * d2) * 1.45 + 0.25, vh = vt / cut, v0 = Math.min(VMAX, Math.sqrt(vh * vh + 2 * FR * d1) + 0.1); best = { sc, vx: ax / d1 * v0, vy: ay / d1 * v0 }; }
        }
        return best;
      },
      ai() {
        const q = this.cue(); let x = q.x, y = q.y, p = null;
        if (this.inHand) { let bs = null; for (let k = 0; k < 40; k++) { const tx = R + Math.random() * (1 - 2 * R), ty = R + Math.random() * (2 - 2 * R); if (!this.free(tx, ty, q)) continue; const pl = this.plan(tx, ty); if (pl && (!bs || pl.sc > bs.sc)) { bs = pl; x = tx; y = ty; } } p = bs; if (!p) { x = q.x; y = q.y; } }
        if (!p) p = this.plan(x, y);
        if (this.breakShot) p = { vx: (0.5 - x) * 0.4 + rand(-0.06, 0.06), vy: -VMAX * 0.95 };
        if (!p) { const g = this.groups[1]; const tg = this.B.filter(b => b.on && b.id && (g < 0 ? b.id !== 8 : grp(b.id) === g || (this.left(g) === 0 && b.id === 8))); const t = tg.sort((a, b) => ((a.x - x) ** 2 + (a.y - y) ** 2) - ((b.x - x) ** 2 + (b.y - y) ** 2))[0]; if (!t) return; const dx = t.x - x, dy = t.y - y, d = Math.sqrt(dx * dx + dy * dy) || 1; p = { vx: dx / d * 2.4, vy: dy / d * 2.4 }; }
        const noise = [0.05, 0.016, 0.005][this.lvl], a = Math.atan2(p.vy, p.vx) + rand(-noise, noise), v = Math.sqrt(p.vx * p.vx + p.vy * p.vy) * (1 + rand(-noise, noise));
        this.aim = a; this.shoot({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v }, 1);
      },
      /* ---------- input ---------- */
      canAct() { const N = this.net; return this.state === 'run' && !this.over && !this.moving && !this.wait && this.turn === this.mySide() && (!N || N.side >= 0); },
      fire() {
        if (!this.canAct() || this.pow < 0.04) { this.pow = 0; return; }
        const v = VMAX * this.pow * this.pow * 0.85 + VMAX * this.pow * 0.15, q = this.cue(), m = { x: q.x, y: q.y, vx: Math.cos(this.aim) * v, vy: Math.sin(this.aim) * v };
        this.pow = 0; if (this.net) this.mpLocal(m); else this.shoot(m, 0);
      },
      pill(k) { const pw = Math.min(88, (this.w - 50) / 3); return { x: this.w / 2 - pw * 1.5 + k * pw + 3, y: 76, w: pw - 6, h: 32 }; },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          const p = ptrPos(cv, e);
          if (!this.net && (this.state === 'ready' || this.state === 'dead')) for (let k = 0; k < 3; k++) if (QG.hit(this.pill(k), p)) { this.lvl = k; this.saveS(); sfx(520, 0.03, 0.03, 'sine'); return; }
          if (this.mpTap(cv, e)) return; if (!this.canAct()) return;
          const pb = this.pb, q = this.cue(), [wx, wy] = this.toW(p);
          if (p[1] >= pb.y - 14) { this.drag = { k: 'pow', x0: p[0] }; this.pow = 0; return; }
          if (this.inHand && (wx - q.x) * (wx - q.x) + (wy - q.y) * (wy - q.y) < (R * 3.2) * (R * 3.2)) { this.drag = { k: 'cue' }; return; }
          this.drag = { k: 'aim' }; this.aimAt(wx, wy);
        });
        cv.addEventListener('pointermove', e => {
          const d = this.drag; if (!d) return; const p = ptrPos(cv, e), [wx, wy] = this.toW(p), q = this.cue();
          if (d.k === 'pow') this.pow = clamp((p[0] - this.pb.x - 10) / (this.pb.w - 20), 0, 1);
          else if (d.k === 'cue') { const x = clamp(wx, R, 1 - R), y = clamp(wy, R, 2 - R); if (this.free(x, y, q)) { q.x = x; q.y = y; } }
          else this.aimAt(wx, wy);
        });
        const up = () => { const d = this.drag; this.drag = null; if (d && d.k === 'pow') this.fire(); };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { this.drag = null; this.pow = 0; });
      },
      aimAt(wx, wy) { const q = this.cue(), dx = wx - q.x, dy = wy - q.y; if (dx * dx + dy * dy > R * R * 0.5) this.aim = Math.atan2(dy, dx); },
      key(e) {
        if (!this.canAct()) return false;
        if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { if (e.type === 'keydown') this.aim += (e.code === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 0.002 : 0.012); return true; }
        if (e.code === 'Space') { if (e.type === 'keydown') { if (!this.drag) this.drag = { k: 'key' }; this.pow = Math.min(1, this.pow + 0.04); } else if (e.type === 'keyup') { this.drag = null; this.fire(); } return true; }
        return false;
      },
      tick(dt) {
        this.decay(dt); this.noteT = Math.max(0, this.noteT - dt);
        if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        if (this.moving) { this.acc += Math.min(dt, 0.05); let n = 0; while (this.acc >= DT && n++ < 40) { this.acc -= DT; const clk = this.shot.clk; if (!this.step()) { this.moving = false; this.resolve(); break; } if (this.shot.clk > clk + 0.3) { sfx(900, 0.02, Math.min(0.06, this.shot.clk * 0.012), 'sine'); this.shot.clk = 0; } } }
        if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) { this.wait = 0; if (!this.net && this.turn === 1 && !this.over) this.ai(); } }
      },
      mpSetup() { return { o: shuf([1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15]) }; },
      mpInit(data) { this.rack(data.x && data.x.o); },
      mpTurnSide() { return this.turn; },
      mpDo(m, side) { if (this.moving) this.runToEnd(); return this.shoot(m, side); },
      /* ---------- drawing ---------- */
      guide(c) {
        const q = this.cue(), dx = Math.cos(this.aim), dy = Math.sin(this.aim); let tmin = 4, hit = null;
        for (const b of this.B) { if (!b.on || b === q) continue; const fx = b.x - q.x, fy = b.y - q.y, t = fx * dx + fy * dy; if (t <= 0) continue; const e2 = fx * fx + fy * fy - t * t, r2 = 4 * R * R; if (e2 > r2) continue; const tt = t - Math.sqrt(r2 - e2); if (tt < tmin) { tmin = tt; hit = b; } }
        const wx = dx > 0 ? (1 - R - q.x) / dx : dx < 0 ? (R - q.x) / dx : 9, wy = dy > 0 ? (2 - R - q.y) / dy : dy < 0 ? (R - q.y) / dy : 9; if (!hit) tmin = Math.min(wx, wy);
        const gx = q.x + dx * tmin, gy = q.y + dy * tmin, [sx, sy] = this.toS(q.x, q.y), [ex, ey] = this.toS(gx, gy), r = R * this.S;
        c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.stroke(); c.setLineDash([]);
        c.strokeStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(ex, ey, r, 0, TAU); c.stroke();
        if (hit) { const nx = hit.x - gx, ny = hit.y - gy, d = Math.sqrt(nx * nx + ny * ny) || 1, [hx, hy] = this.toS(hit.x, hit.y), L = this.S * 0.28; c.strokeStyle = 'rgba(255,230,160,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + nx / d * L, hy + ny / d * L); c.stroke();
          const g = this.groups[this.turn], bad = hit.id === 8 ? !(g >= 0 && this.left(g) === 0) : g >= 0 && grp(hit.id) !== g; if (bad) { c.strokeStyle = '#ff5a4a'; c.lineWidth = 2; c.beginPath(); c.moveTo(ex - r, ey - r); c.lineTo(ex + r, ey + r); c.moveTo(ex + r, ey - r); c.lineTo(ex - r, ey + r); c.stroke(); } }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, S = this.S, tx = this.tx, ty = this.ty, rl = this.rail, N = this.net, me = this.mySide(), r = R * S;
        // art-deco wall
        c.save(); c.globalAlpha = 0.09; c.strokeStyle = '#e8c77a'; c.lineWidth = 1.5; for (let x = -this.ox; x < w + 40; x += 34) { c.beginPath(); c.moveTo(x, -this.oy); c.lineTo(x + 17, 30); c.lineTo(x + 34, -this.oy); c.stroke(); c.beginPath(); c.moveTo(x + 17, 30); c.lineTo(x + 17, h + 200); c.stroke(); } c.restore();
        // lamp glow
        let g = c.createRadialGradient(w / 2, ty + S, S * 0.2, w / 2, ty + S, S * 1.6); g.addColorStop(0, 'rgba(255,220,150,.16)'); g.addColorStop(1, 'rgba(255,220,150,0)'); c.fillStyle = g; c.fillRect(-this.ox, -this.oy, this.W, this.H);
        QG.T(c, 'CORNER POCKET', w / 2, 34, DF(24), '#e8c77a');
        if (N || this.state === 'run') [0, 1].forEach(s => {
          const x = w / 2 + (s ? 1 : -1) * Math.min(80, w * 0.22), y = 70, act = this.state === 'run' && !this.over && this.turn === s, gs = this.groups[s];
          QG.rr(c, x - 70, y - 18, 140, 36, 18); c.fillStyle = act ? 'rgba(232,199,122,.95)' : 'rgba(232,199,122,.18)'; c.fill();
          QG.T(c, this.who(s), x, y - 6, UI(12), act ? '#1a1410' : '#e8c77a');
          if (gs < 0) QG.T(c, 'open table', x, y + 8, UI(9, 500), act ? 'rgba(26,20,16,.7)' : 'rgba(232,199,122,.6)');
          else { const ids = this.B.filter(b => grp(b.id) === gs).map(b => b.id); ids.forEach((id, k) => { const on = this.B.find(b => b.id === id).on; drawBall(c, x - 48 + k * 16, y + 9, 5.5, id, on ? 1 : 0.18); }); }
        });
        // table
        c.fillStyle = 'rgba(0,0,0,.45)'; QG.rr(c, tx - rl + 6, ty - rl + 10, S + rl * 2, S * 2 + rl * 2, rl); c.fill();
        g = c.createLinearGradient(tx - rl, 0, tx + S + rl, 0); g.addColorStop(0, '#4a2412'); g.addColorStop(0.5, '#7a3e1f'); g.addColorStop(1, '#4a2412'); c.fillStyle = g; QG.rr(c, tx - rl, ty - rl, S + rl * 2, S * 2 + rl * 2, rl); c.fill();
        c.fillStyle = '#e8c77a'; [[0.25, 0], [0.5, 0], [0.75, 0], [0.25, 2], [0.5, 2], [0.75, 2]].forEach(([x, y]) => { c.beginPath(); c.arc(tx + x * S, y ? ty + S * 2 + rl / 2 : ty - rl / 2, 2.2, 0, TAU); c.fill(); });
        [0.25, 0.5, 0.75, 1.25, 1.5, 1.75].forEach(y => { c.beginPath(); c.arc(tx - rl / 2, ty + y * S, 2.2, 0, TAU); c.fill(); c.beginPath(); c.arc(tx + S + rl / 2, ty + y * S, 2.2, 0, TAU); c.fill(); });
        g = c.createRadialGradient(tx + S / 2, ty + S, S * 0.1, tx + S / 2, ty + S, S * 1.3); g.addColorStop(0, '#1f6fae'); g.addColorStop(1, '#0f3f6b'); c.fillStyle = g; c.fillRect(tx, ty, S, S * 2);
        c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1; c.beginPath(); c.moveTo(tx, ty + S * 1.5); c.lineTo(tx + S, ty + S * 1.5); c.stroke(); c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.arc(tx + S / 2, ty + S * 0.56, 2, 0, TAU); c.fill();
        POCK.forEach(P => { const [x, y] = this.toS(P[0], P[1]); c.fillStyle = '#c9a24e'; c.beginPath(); c.arc(x, y, P[2] * S + 3, 0, TAU); c.fill(); c.fillStyle = '#0a0806'; c.beginPath(); c.arc(x, y, P[2] * S, 0, TAU); c.fill(); });
        // balls
        for (const b of this.B) if (b.on) { const [x, y] = this.toS(b.x, b.y); drawBall(c, x, y, r, b.id); }
        const act = this.canAct(), q = this.cue();
        if (act && q.on) {
          this.guide(c);
          const [cx, cy] = this.toS(q.x, q.y), dx = Math.cos(this.aim), dy = Math.sin(this.aim), back = r * 1.6 + this.pow * S * 0.22, L = S * 0.9;
          c.lineCap = 'round'; c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = r * 0.75; c.beginPath(); c.moveTo(cx - dx * back + 4, cy - dy * back + 6); c.lineTo(cx - dx * (back + L) + 4, cy - dy * (back + L) + 6); c.stroke();
          c.strokeStyle = '#e9d3a3'; c.lineWidth = r * 0.6; c.beginPath(); c.moveTo(cx - dx * back, cy - dy * back); c.lineTo(cx - dx * (back + L * 0.7), cy - dy * (back + L * 0.7)); c.stroke();
          c.strokeStyle = '#2a1408'; c.lineWidth = r * 0.75; c.beginPath(); c.moveTo(cx - dx * (back + L * 0.7), cy - dy * (back + L * 0.7)); c.lineTo(cx - dx * (back + L), cy - dy * (back + L)); c.stroke();
          c.strokeStyle = '#7ec8ff'; c.lineWidth = r * 0.6; c.beginPath(); c.moveTo(cx - dx * back, cy - dy * back); c.lineTo(cx - dx * (back + 3), cy - dy * (back + 3)); c.stroke(); c.lineCap = 'butt';
          if (this.inHand) { c.strokeStyle = 'rgba(232,199,122,.9)'; c.lineWidth = 2; c.setLineDash([4, 4]); c.beginPath(); c.arc(cx, cy, r * 2.2, 0, TAU); c.stroke(); c.setLineDash([]); QG.T(c, 'drag to move', cx, cy + r * 3.6, UI(10, 600), '#e8c77a'); }
        }
        // power bar
        const pb = this.pb; QG.rr(c, pb.x, pb.y, pb.w, pb.h, 18); c.fillStyle = 'rgba(0,0,0,.4)'; c.fill(); c.strokeStyle = 'rgba(232,199,122,.6)'; c.lineWidth = 1.5; c.stroke();
        if (this.pow > 0) { g = c.createLinearGradient(pb.x, 0, pb.x + pb.w, 0); g.addColorStop(0, '#7ad17a'); g.addColorStop(0.6, '#f5c518'); g.addColorStop(1, '#e0412f'); c.fillStyle = g; QG.rr(c, pb.x + 4, pb.y + 4, (pb.w - 8) * this.pow, pb.h - 8, 14); c.fill(); }
        QG.T(c, act ? (this.pow > 0 ? 'let go to shoot' : 'POWER: drag here →') : this.moving ? '' : this.state === 'run' && !this.over ? (N ? this.turnName() : 'Computer is lining up...') : '', pb.x + pb.w / 2, pb.y + pb.h / 2 + 1, UI(12), '#f4ead0');
        if (this.noteT > 0 && this.note) { c.globalAlpha = Math.min(1, this.noteT * 2); c.font = UI(13); const nw = Math.min(w - 20, c.measureText(this.note).width + 28); QG.rr(c, w / 2 - nw / 2, ty + S - 18, nw, 36, 10); c.fillStyle = 'rgba(10,8,6,.85)'; c.fill(); QG.T(c, this.note, w / 2, ty + S, UI(13), '#f4ead0'); c.globalAlpha = 1; }
        flashFx(c, this);
        if (N) this.mpVeil(); else QG.veil1(this, (this.endWhy ? this.endWhy + '. ' : '') + 'Wins vs the computer: ' + this.wins); this.drawFbtn(c);
        if (!N && (this.state === 'ready' || this.state === 'dead')) for (let k = 0; k < 3; k++) { const b = this.pill(k), on = this.lvl === k; QG.btn(c, b, LV[k], { fill: on ? '#e8c77a' : 'rgba(232,199,122,.2)', fg: on ? '#1a1410' : '#e8c77a', font: UI(13), r: 16 }); }
      }
    }, MIX, turnMP('pool', 'Corner Pocket')));
  }
  skin('cornerpocket', { bg: ['#2a1d16', '#120c09'], pat: 'none', patc: 'rgba(0,0,0,0)', fg: '#f4ead0', dim: '#b89a66', panel: '#e8c77a', pfg: '#1a1410', dark: true, line: '#e8c77a', lw: 0, r: 18, pal: ['#1f6fae', '#e8c77a', '#7a3e1f', '#f4ead0'], good: '#7ad17a', bad: '#ff5a4a', font: 'Limelight,"Playfair Display",serif', fw: 400, fs: 1, mono: 'Figtree,sans-serif', mw: 600, ms: 1, veil: 'rgba(18,12,9,.75)', vfg: '#f4ead0', slide: '#120c09', sbgc: '#120c09', sfg: '#f4ead0', sdim: '#b89a66', stag: '#e8c77a', tsize: 30, tfw: 400, tls: '.02em', frame: '' });
  NEW_SLIDES.push(mk(makePool(SKINS.cornerpocket), 'Corner Pocket', SKINS.cornerpocket, '8-ball in a smoky art-deco pool hall. Break, call your group, clear it and sink the 8. Three computer levels, or send a friend a lobby code.', '#8ball #pool #billiards #2player', 18.3e9, 4.4e9, 3.1e9, 'pool'));

