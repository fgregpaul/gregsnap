  /* ----- Kitchen Panic: top-down chaos-cooking. Grab, chop, cook, plate, serve before tickets run out; patties burn if you forget them.
     Grid kitchen; you interact with the tile you face. ----- */
  function makeKitchen(sk) {
    const KEY = 'kitchenpanic', F = (s, w) => QG.F(s, '"Baloo 2",Fredoka,sans-serif', w || 800);
    const LAY = ['CCCWWCCCC', 'A.......K', 'B..CCC..K', 'L.......S', 'T..CCC..S', 'H.......C', 'C.......C', 'CCPPCDCCC'];
    const CRATE = { A: 'bun', B: 'patty', L: 'lettuce', T: 'tomato', H: 'cheese' };
    const REC = [{ n: 'BURGER', it: ['bun', 'patty'] }, { n: 'CHEESEBURGER', it: ['bun', 'patty', 'cheese'] }, { n: 'DELUXE', it: ['bun', 'patty', 'lettuce', 'tomato'] }, { n: 'SALAD', it: ['lettuce', 'tomato'] }];
    const ready = it => (it.k === 'bun' || it.k === 'cheese') ? it.st === 'raw' : it.k === 'patty' ? it.st === 'cooked' : it.st === 'chop';
    return Object.assign({
      sk, hold: true, title: 'Kitchen Panic', how: 'Drag to move. GRAB picks up and puts down (on counters, plates, boards, stoves, the window). Hold CHOP at a board. Serve the tickets before they run out!', fsAspect: 0.7,
      state: 'ready', score: 0, best: QG.load(KEY, 0), dead: 0, shake: 0, flash: 0, floats: [],
      cell: [], ch: null, orders: [], ot: 0, clock: 150, served: 0, keys: new Set(), mv: null, chopping: false, chopId: null, steam: [],
      geom() { const w = this.w, h = this.h, top = 110, bot = 100; this.ts = Math.floor(Math.min((w - 12) / 9, (h - top - bot) / 8)); this.gx = Math.round((w - this.ts * 9) / 2); this.gy = Math.round(top + Math.max(0, (h - top - bot - this.ts * 8) / 2)); },
      layout() { this.geom(); },
      reset() { this.geom(); this.cell = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 9; c++) { const k = LAY[r][c]; this.cell.push({ k, it: null, t: 0, prog: 0 }); } this.ch = { x: 4.5, y: 5.5, fx: 0, fy: -1, hold: null, anim: 0 }; this.orders = []; this.ot = 2; this.clock = 150; this.score = 0; this.served = 0; this.state = 'ready'; },
      enter() { if (this.state !== 'run') this.reset(); },
      C(c, r) { return c < 0 || r < 0 || c > 8 || r > 7 ? null : this.cell[r * 9 + c]; },
      walk(x, y) { const c = this.C(Math.floor(x), Math.floor(y)); return c && c.k === '.'; },
      facing() { const ch = this.ch; return [Math.floor(ch.x) + ch.fx, Math.floor(ch.y) + ch.fy]; },
      grab() {
        if (this.state !== 'run') return; const ch = this.ch, [fc, fr] = this.facing(), t = this.C(fc, fr); if (!t || t.k === '.') return; const H = ch.hold;
        const done = (s, f) => { sfx(f || 520, 0.05, 0.035, 'triangle'); if (s) this.floats.push({ t: s, x: this.gx + (fc + 0.5) * this.ts, y: this.gy + fr * this.ts, age: 0, c: 'good' }); };
        if (!H) {
          if (CRATE[t.k]) { ch.hold = { k: CRATE[t.k], st: 'raw' }; return done(); }
          if (t.k === 'P') { ch.hold = { k: 'plate', items: [] }; return done(); }
          if (t.it && (t.k === 'C' || t.k === 'K' || t.k === 'S')) { ch.hold = t.it; t.it = null; t.t = 0; t.prog = 0; return done(); }
          return;
        }
        if (t.k === 'D') { if (H.k === 'plate') H.items = []; else ch.hold = null; return done('', 200); }
        if (t.k === 'W') { if (H.k !== 'plate' || !H.items.length) return; const names = H.items.map(i => i.k).sort().join(','); const oi = this.orders.findIndex(o => o.r.it.slice().sort().join(',') === names); if (oi < 0) { this.floats.push({ t: 'NOBODY ORDERED THAT', x: this.w / 2, y: this.gy - 6, age: 0, c: 'bad' }); sfx(160, 0.1, 0.04, 'square'); return; } const o = this.orders.splice(oi, 1)[0], tip = 20 + H.items.length * 8 + Math.round(o.t / o.max * 20); this.score += tip; this.served++; ch.hold = null; this.floats.push({ t: '+' + tip, x: this.w / 2, y: this.gy - 10, age: 0, c: 'good' }); JING('win'); return; }
        if (H.k === 'plate') {
          if (t.it && t.it.k !== 'plate' && (t.k === 'C' || t.k === 'K' || t.k === 'S')) { if (!ready(t.it)) { this.floats.push({ t: t.it.st === 'burnt' ? 'BURNT!' : 'NOT READY', x: this.gx + (fc + 0.5) * this.ts, y: this.gy + fr * this.ts, age: 0, c: 'bad' }); return; } if (H.items.some(i => i.k === t.it.k)) return; H.items.push(t.it); t.it = null; t.t = 0; t.prog = 0; return done(); }
          if (t.k === 'C' && !t.it) { t.it = H; ch.hold = null; return done(); }
          if (t.k === 'C' && t.it && t.it.k === 'plate') return; return;
        }
        if (t.k === 'C') { if (!t.it) { t.it = H; ch.hold = null; return done(); } if (t.it.k === 'plate' && ready(H) && !t.it.items.some(i => i.k === H.k)) { t.it.items.push(H); ch.hold = null; return done(); } return; }
        if (t.k === 'K' && !t.it && (H.k === 'lettuce' || H.k === 'tomato') && H.st === 'raw') { t.it = H; t.prog = 0; ch.hold = null; return done(); }
        if (t.k === 'S' && !t.it && H.k === 'patty' && H.st !== 'burnt') { t.it = H; t.t = H.st === 'cooked' ? 5 : 0; ch.hold = null; return done('', 300); }
      },
      bind(cv) {
        const pos = e => ptrPos(cv, e);
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; if (this.state !== 'run') return; const p = pos(e), B = this.btns(); if (Math.hypot(p[0] - B.g.x, p[1] - B.g.y) < B.g.r * 1.25) { this.grab(); return; } if (Math.hypot(p[0] - B.c.x, p[1] - B.c.y) < B.c.r * 1.25) { this.chopping = true; this.chopId = e.pointerId; return; } if (!this.mv) this.mv = { id: e.pointerId, cx: p[0], cy: p[1], x: p[0], y: p[1] }; });
        cv.addEventListener('pointermove', e => { if (this.mv && this.mv.id === e.pointerId) { const p = pos(e); this.mv.x = p[0]; this.mv.y = p[1]; } });
        const up = e => { if (this.mv && this.mv.id === e.pointerId) this.mv = null; if (e.pointerId === this.chopId) this.chopping = false; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      },
      key(e) { const dn = e.type === 'keydown'; if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) { if (dn) this.keys.add(e.code); else this.keys.delete(e.code); return true; } if (e.code === 'KeyE' || e.code === 'Enter') { if (dn && !this.kick()) this.grab(); return true; } if (e.code === 'Space') { if (dn && this.kick()) return true; this.chopping = dn; return true; } return false; },
      btns() { return { g: { x: this.w - 50, y: this.h - 56, r: 30 }, c: { x: this.w - 112, y: this.h - 32, r: 24 } }; },
      tick(dt) {
        this.decay(dt); dt = Math.min(dt, 0.05); QG.stepParts(this.steam, dt, -30);
        if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        this.clock -= dt; if (this.clock <= 0) { this.clock = 0; QG.over(this, KEY); const st = this.score >= 320 ? 3 : this.score >= 200 ? 2 : this.score >= 100 ? 1 : 0; this.msg = ['No stars. The critics are writing...', 'One star. Decent shift!', 'Two stars! Smooth service.', 'THREE STARS! Head chef!'][st]; return; }
        const ch = this.ch, K = this.keys; let ix = 0, iy = 0; if (K.has('KeyA') || K.has('ArrowLeft')) ix--; if (K.has('KeyD') || K.has('ArrowRight')) ix++; if (K.has('KeyW') || K.has('ArrowUp')) iy--; if (K.has('KeyS') || K.has('ArrowDown')) iy++;
        if (this.mv) { const dx = this.mv.x - this.mv.cx, dy = this.mv.y - this.mv.cy, L = Math.hypot(dx, dy); if (L > 5) { ix = dx / Math.max(L, 34); iy = dy / Math.max(L, 34); } }
        const L = Math.hypot(ix, iy); if (L > 0.15) { const sp = 4.2 * Math.min(1, L) * dt, nx = ch.x + ix / Math.max(1, L) * sp, ny = ch.y + iy / Math.max(1, L) * sp, r = 0.32; if (this.walk(nx + Math.sign(ix) * r, ch.y - r * 0.8) && this.walk(nx + Math.sign(ix) * r, ch.y + r * 0.8)) ch.x = nx; if (this.walk(ch.x - r * 0.8, ny + Math.sign(iy) * r) && this.walk(ch.x + r * 0.8, ny + Math.sign(iy) * r)) ch.y = ny; if (Math.abs(ix) > Math.abs(iy)) { ch.fx = Math.sign(ix); ch.fy = 0; } else { ch.fx = 0; ch.fy = Math.sign(iy); } ch.anim += dt * 10; }
        if (this.chopping) { const [fc, fr] = this.facing(), t = this.C(fc, fr); if (t && t.k === 'K' && t.it && t.it.st === 'raw') { t.prog += dt / 1.5; if (Math.floor(t.prog * 8) !== Math.floor((t.prog - dt / 1.5) * 8)) sfx(900, 0.02, 0.03, 'square'); if (t.prog >= 1) { t.it.st = 'chop'; t.prog = 0; sfx(1200, 0.06, 0.03, 'square'); } } }
        for (let i = 0; i < this.cell.length; i++) { const t = this.cell[i]; if (t.k !== 'S' || !t.it) continue; t.t += dt; const was = t.it.st; if (t.t > 5 && t.t < 13) t.it.st = 'cooked'; if (t.t >= 13) t.it.st = 'burnt'; if (was !== t.it.st) sfx(t.it.st === 'burnt' ? 120 : 700, 0.15, 0.04, t.it.st === 'burnt' ? 'sawtooth' : 'sine'); if (Math.random() < dt * (t.it.st === 'burnt' ? 10 : 4)) { const c = i % 9, r = Math.floor(i / 9); this.steam.push({ x: this.gx + (c + 0.5) * this.ts + rand(-4, 4), y: this.gy + (r + 0.4) * this.ts, vx: rand(-6, 6), vy: -20, t: 0, life: 0.9, c: t.it.st === 'burnt' ? 'rgba(40,40,40,.7)' : 'rgba(255,255,255,.6)', s: 4 }); } }
        this.ot -= dt; const prog = (150 - this.clock) / 150; if (this.ot <= 0 && this.orders.length < 4) { const pool = prog < 0.2 ? [0, 0, 3] : [0, 1, 2, 3, 1, 2]; const r = REC[pick(pool)], max = 70 - prog * 22; this.orders.push({ r, t: max, max }); this.ot = 13 - prog * 5; sfx(1500, 0.05, 0.03, 'sine'); }
        for (const o of this.orders) o.t -= dt; const lost = this.orders.filter(o => o.t <= 0); if (lost.length) { this.score = Math.max(0, this.score - 10 * lost.length); this.flash = 0.3; this.floats.push({ t: '-10 ORDER LOST', x: this.w / 2, y: this.gy - 8, age: 0, c: 'bad' }); sfx(150, 0.2, 0.04, 'square'); } this.orders = this.orders.filter(o => o.t > 0);
      },
      icon(c, it, x, y, s) {
        const k = it.k, st = it.st, p = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(x + a * s, y + b * s, w * s, h * s); };
        if (k === 'plate') { c.fillStyle = '#f4f4f4'; c.beginPath(); c.arc(x, y, 9 * s, 0, TAU); c.fill(); c.strokeStyle = '#c8c8d0'; c.lineWidth = s; c.stroke(); it.items.forEach((q, i) => this.icon(c, q, x + (i - (it.items.length - 1) / 2) * 4 * s, y - i * 1.5 * s, s * 0.62)); return; }
        if (k === 'bun') { c.fillStyle = '#e8a050'; c.beginPath(); c.ellipse(x, y, 7 * s, 5 * s, 0, 0, TAU); c.fill(); p(-3, -2, 1, 1, '#fff4d0'); p(1, -3, 1, 1, '#fff4d0'); p(2, 0, 1, 1, '#fff4d0'); }
        else if (k === 'patty') { c.fillStyle = st === 'raw' ? '#e88a8a' : st === 'cooked' ? '#7a4a2a' : '#1a1a1a'; c.beginPath(); c.ellipse(x, y, 7 * s, 5 * s, 0, 0, TAU); c.fill(); if (st === 'cooked') { p(-4, -1, 8, 1, '#5a3418'); } }
        else if (k === 'lettuce') { c.fillStyle = '#5ac84a'; if (st === 'chop') { for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(x + (i % 2 ? 3 : -3) * s, y + (i < 2 ? -2 : 2) * s, 3 * s, 0, TAU); c.fill(); } } else { c.beginPath(); c.arc(x, y, 7 * s, 0, TAU); c.fill(); c.fillStyle = '#8ae07a'; c.beginPath(); c.arc(x - 2 * s, y - 2 * s, 3 * s, 0, TAU); c.fill(); } }
        else if (k === 'tomato') { c.fillStyle = '#e8403a'; if (st === 'chop') { for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x + (i - 1) * 4 * s, y, 3 * s, 0, TAU); c.fill(); c.fillStyle = '#ffb0a0'; c.fillRect(x + (i - 1) * 4 * s - s, y - s, 2 * s, 2 * s); c.fillStyle = '#e8403a'; } } else { c.beginPath(); c.arc(x, y, 6 * s, 0, TAU); c.fill(); p(-1, -7, 2, 2, '#3a8a2a'); } }
        else if (k === 'cheese') { p(-6, -4, 12, 8, '#ffd23f'); p(-3, -2, 2, 2, '#e8b020'); p(2, 1, 2, 2, '#e8b020'); }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, ts = this.ts, gx = this.gx, gy = this.gy, ch = this.ch;
        c.fillStyle = '#3a2a3a'; c.fillRect(-this.ox, -this.oy, this.W, this.H);
        for (let r = 0; r < 8; r++) for (let k = 0; k < 9; k++) { const t = this.cell[r * 9 + k], x = gx + k * ts, y = gy + r * ts;
          if (t.k === '.') { c.fillStyle = (r + k) % 2 ? '#f0e6d8' : '#e0d2c0'; c.fillRect(x, y, ts, ts); continue; }
          c.fillStyle = '#8a6a4a'; c.fillRect(x, y, ts, ts); c.fillStyle = '#a8845a'; c.fillRect(x + 2, y + 2, ts - 4, ts - 6); c.fillStyle = '#6a4a30'; c.fillRect(x, y + ts - 4, ts, 4);
          if (CRATE[t.k]) { c.fillStyle = '#c89858'; c.fillRect(x + 4, y + 4, ts - 8, ts - 10); c.strokeStyle = '#8a6030'; c.lineWidth = 2; c.strokeRect(x + 4, y + 4, ts - 8, ts - 10); this.icon(c, { k: CRATE[t.k], st: 'raw' }, x + ts / 2, y + ts / 2 - 2, ts / 30); }
          else if (t.k === 'K') { c.fillStyle = '#e8d8b0'; QG.rr(c, x + 4, y + 5, ts - 8, ts - 12, 4); c.fill(); c.fillStyle = '#b8b8c0'; c.fillRect(x + ts - 12, y + 8, 4, ts * 0.45); }
          else if (t.k === 'S') { c.fillStyle = '#4a4a52'; c.fillRect(x + 3, y + 3, ts - 6, ts - 8); c.fillStyle = t.it ? '#ff6a2a' : '#2a2a30'; c.beginPath(); c.arc(x + ts / 2, y + ts / 2 - 1, ts * 0.32, 0, TAU); c.fill(); c.fillStyle = '#2a2a2a'; c.beginPath(); c.arc(x + ts / 2, y + ts / 2 - 1, ts * 0.26, 0, TAU); c.fill(); }
          else if (t.k === 'W') { c.fillStyle = '#ffd23f'; c.fillRect(x + 2, y + 2, ts - 4, ts - 6); c.fillStyle = '#e8a020'; for (let q = 0; q < 3; q++) c.fillRect(x + 4 + q * (ts / 3), y + 4, ts / 6, ts - 10); }
          else if (t.k === 'P') { for (let q = 0; q < 3; q++) { c.fillStyle = '#f4f4f4'; c.beginPath(); c.ellipse(x + ts / 2, y + ts / 2 + 2 - q * 3, ts * 0.32, ts * 0.22, 0, 0, TAU); c.fill(); c.strokeStyle = '#c8c8d0'; c.lineWidth = 1; c.stroke(); } }
          else if (t.k === 'D') { c.fillStyle = '#3a3a42'; c.beginPath(); c.arc(x + ts / 2, y + ts / 2, ts * 0.32, 0, TAU); c.fill(); c.fillStyle = '#1a1a1e'; c.beginPath(); c.arc(x + ts / 2, y + ts / 2, ts * 0.22, 0, TAU); c.fill(); }
          if (t.it) this.icon(c, t.it, x + ts / 2, y + ts / 2 - 2, ts / 26);
          if (t.k === 'K' && t.it && t.prog > 0) { c.fillStyle = '#1a1a1a'; c.fillRect(x + 4, y - 6, ts - 8, 5); c.fillStyle = '#5ae06a'; c.fillRect(x + 5, y - 5, (ts - 10) * t.prog, 3); }
          if (t.k === 'S' && t.it) { const pr = Math.min(1, t.t / 5), burn = t.t > 9; c.fillStyle = '#1a1a1a'; c.fillRect(x + 4, y - 6, ts - 8, 5); c.fillStyle = t.t >= 13 ? '#3a3a3a' : burn ? (Math.floor(t.t * 6) % 2 ? '#ff3a3a' : '#ffd23f') : pr >= 1 ? '#5ae06a' : '#ffa03a'; c.fillRect(x + 5, y - 5, (ts - 10) * (pr < 1 ? pr : Math.min(1, (t.t - 5) / 8)), 3); if (burn && t.t < 13) QG.T(c, '!', x + ts / 2, y - 14, F(16), '#ff3a3a'); }
        }
        { c.fillStyle = 'rgba(90,42,16,.85)'; QG.rr(c, gx + 3.3 * ts, gy + ts * 0.3, ts * 1.4, ts * 0.4, 4); c.fill(); QG.T(c, 'SERVE', gx + 4 * ts, gy + ts / 2, F(Math.max(10, ts * 0.3)), '#ffd23f'); }
        const [fc, fr] = this.facing(), ft = this.C(fc, fr); if (ft && ft.k !== '.' && this.state === 'run') { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.strokeRect(gx + fc * ts + 1, gy + fr * ts + 1, ts - 2, ts - 2); }
        { const x = gx + ch.x * ts, y = gy + ch.y * ts, r = ts * 0.34, step = Math.sin(ch.anim) * 2; c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(x, y + r * 0.7, r, r * 0.45, 0, 0, TAU); c.fill();
          c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = '#d0d0d8'; c.lineWidth = 1.5; c.stroke(); c.fillStyle = '#e85a5a'; c.fillRect(x - r * 0.7, y - r * 0.15, r * 1.4, r * 0.3);
          c.fillStyle = '#f0c8a0'; const hx = x + ch.fx * r * 0.2, hy = y - r * 0.55 + ch.fy * r * 0.15; c.beginPath(); c.arc(hx, hy, r * 0.55, 0, TAU); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(hx, hy - r * 0.55, r * 0.5, 0, TAU); c.arc(hx - r * 0.3, hy - r * 0.45, r * 0.35, 0, TAU); c.arc(hx + r * 0.3, hy - r * 0.45, r * 0.35, 0, TAU); c.fill(); c.fillStyle = '#2a1a1a'; if (ch.fy >= 0) { c.fillRect(hx - r * 0.25 + ch.fx * r * 0.2, hy, 2, 2); c.fillRect(hx + r * 0.15 + ch.fx * r * 0.2, hy, 2, 2); c.fillRect(hx - r * 0.2, hy + r * 0.25, r * 0.4, 1.5); }
          c.fillStyle = '#f0c8a0'; c.beginPath(); c.arc(x - r * 0.9, y + step * 0.3, r * 0.22, 0, TAU); c.arc(x + r * 0.9, y - step * 0.3, r * 0.22, 0, TAU); c.fill();
          if (ch.hold) this.icon(c, ch.hold, x + ch.fx * r * 0.9, y + ch.fy * r * 0.6 + (ch.fy < 0 ? -r * 0.4 : r * 0.3), ts / 28);
          if (this.chopping && ft && ft.k === 'K' && ft.it) { c.save(); c.translate(x + ch.fx * r, y + ch.fy * r); c.rotate(Math.sin(performance.now() / 50) * 0.6); c.fillStyle = '#c8c8d0'; c.fillRect(0, -2, r, 4); c.restore(); } }
        QG.drawParts(c, this.steam);
        const ow = Math.min(84, (w - 20) / 4 - 4); this.orders.forEach((o, i) => { const x = 10 + i * (ow + 5), y = 46; c.fillStyle = '#fffaf0'; QG.rr(c, x, y, ow, 52, 6); c.fill(); QG.T(c, o.r.n, x + ow / 2, y + 9, F(Math.min(11, ow / 9)), '#3a2a3a'); o.r.it.forEach((k, j) => this.icon(c, { k, st: k === 'patty' ? 'cooked' : k === 'lettuce' || k === 'tomato' ? 'chop' : 'raw' }, x + ow / 2 + (j - (o.r.it.length - 1) / 2) * Math.min(18, ow / 4.5), y + 28, Math.min(0.85, ow / 90))); const k2 = o.t / o.max; c.fillStyle = k2 < 0.25 ? '#ff3a3a' : k2 < 0.5 ? '#ffb020' : '#5ae06a'; c.fillRect(x + 4, y + 44, (ow - 8) * k2, 4); });
        QG.T(c, Math.floor(this.clock / 60) + ':' + String(Math.floor(this.clock % 60)).padStart(2, '0'), 14, 24, F(20), this.clock < 20 ? '#ff6a6a' : '#ffffff', 'left'); QG.T(c, '$' + this.score, w - 14, 24, F(20), '#ffd23f', 'right');
        const B = this.btns(); c.globalAlpha = 0.88; c.fillStyle = '#e85a5a'; c.beginPath(); c.arc(B.g.x, B.g.y, B.g.r, 0, TAU); c.fill(); c.fillStyle = '#5a8ae8'; c.beginPath(); c.arc(B.c.x, B.c.y, B.c.r, 0, TAU); c.fill(); c.globalAlpha = 1; QG.T(c, 'GRAB', B.g.x, B.g.y, F(14), '#fff'); QG.T(c, 'CHOP', B.c.x, B.c.y, F(12), '#fff');
        if (this.mv) { c.globalAlpha = 0.35; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(this.mv.cx, this.mv.cy, 34, 0, TAU); c.stroke(); c.globalAlpha = 1; }
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }
  skin('kitchenpanic', { bg: ['#4a3a4a', '#3a2a3a'], pat: 'none', patc: 'rgba(0,0,0,0)', fg: '#ffffff', dim: '#e8d8e8', panel: '#fffaf0', pfg: '#3a2a3a', dark: true, line: '#ffd23f', lw: 0, r: 14, pal: ['#e85a5a', '#ffd23f', '#5ae06a', '#5a8ae8'], good: '#5ae06a', bad: '#ff5a5a', font: '"Baloo 2",Fredoka,sans-serif', fw: 800, fs: 1, mono: 'Nunito,sans-serif', mw: 700, ms: 1, veil: 'rgba(58,42,58,.78)', vfg: '#ffffff', slide: '#3a2a3a', sbgc: '#3a2a3a', sfg: '#ffffff', sdim: '#e8d8e8', stag: '#ffd23f', tsize: 30, tfw: 800, tls: '0', frame: '' });
  NEW_SLIDES.push(mk(makeKitchen(SKINS.kitchenpanic), 'Kitchen Panic', SKINS.kitchenpanic, 'One chef, four tickets, two stoves and zero chill. Chop the veg, flip the patties before they burn, build the plates and ring them out before the timer hits zero.', '#cooking #chaos #timemanagement', 15.1e9, 3.3e9, 2.4e9, 'chefrush'));

