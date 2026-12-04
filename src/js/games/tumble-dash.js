  /* ----- Tumble Dash: 20 wobblers, 3 rounds (Sweeper Run race -> Tile Drop survival -> Crown Run final), top-down with jumping.
     World is 300 units wide, courses run up (negative y). Bots steer along lanes, time their jumps over sweepers and wait for platforms. ----- */
  function makeTumble(sk) {
    const KEY = 'tumbledash', CW = 300, R = 7, F = (s, w) => QG.F(s, 'Fredoka,"Baloo 2",sans-serif', w || 700);
    const COLS = ['#ff6fae', '#ffd23f', '#5fd0ff', '#7ae06a', '#b48aff', '#ff9a4a', '#4af0c8', '#ff5a5a', '#9ab0ff', '#f0f0f0'];
    const HATS = ['none', 'bow', 'cap', 'leaf', 'none', 'band'];
    const sv = QG.load(KEY, { crowns: 0 });
    return Object.assign({
      sk, hold: true, noVeil: true, title: 'Tumble Dash', how: 'Drag to run, JUMP over the sweepers, DIVE to lunge. Qualify through 3 rounds and grab the crown.', fsAspect: 0.6,
      state: 'ready', score: 0, best: sv.crowns | 0, dead: 0, shake: 0, flash: 0, floats: [],
      round: 0, wb: [], ob: null, camY: 0, t: 0, cd: 0, phase: 'title', res: null, crowns: sv.crowns | 0, inp: { x: 0, y: 0 }, mv: null, keys: new Set(), jumpQ: false, diveQ: false, qual: 0,
      sc() { return Math.min(this.w / CW, 1.8); },
      toS(x, y) { const s = this.sc(); return [this.w / 2 + (x - CW / 2) * s, this.h * 0.62 + (y - this.camY) * s]; },
      mkW(i, bot) { return { i, bot, x: 30 + (i % 10) * 24, y: 30 + Math.floor(i / 10) * 22, vx: 0, vy: 0, z: 0, vz: 0, face: -Math.PI / 2, col: COLS[i % COLS.length], hat: HATS[i % HATS.length], elim: false, fin: false, stun: 0, fall: 0, cp: 30, lane: 40 + Math.random() * 220, skill: 0.55 + Math.random() * 0.4, think: 0, tx: 0, ty: 0, anim: Math.random() * 3 }; },
      reset() { this.round = 0; this.wb = []; for (let i = 0; i < 20; i++) this.wb.push(this.mkW(i, i !== 0)); this.phase = 'title'; this.state = 'ready'; },
      enter() { if (this.state !== 'run') this.reset(); },
      me() { return this.wb[0]; },
      startRound(r) {
        this.round = r; this.t = 0; this.cd = 3; this.phase = 'count'; this.qual = 0; const alive = this.wb.filter(w => !w.elim); alive.forEach((w, k) => { Object.assign(w, { L: 0, fin: false, vx: 0, vy: 0, z: 0, vz: 0, stun: 0, fall: 0, face: -Math.PI / 2, lane: 40 + Math.random() * 220 }); w.x = 30 + (k % 10) * 24; w.y = 30 + Math.floor(k / 10) * 22; w.cp = 30; });
        this.need = r === 1 ? 12 : r === 2 ? Math.min(6, alive.length - 1) : 1;
        const ob = { sw: [], pu: [], bu: [], pits: [], pl: [], cps: [0], len: 0, tiles: null };
        if (r === 1 || r === 3) {
          let y = -160; const L = r === 1 ? 2200 : 1000;
          const sweep = (n) => { for (let k = 0; k < n; k++) { ob.sw.push({ x: CW / 2, y, L: 128, a: Math.random() * TAU, w: (k % 2 ? -1 : 1) * (1.2 + r * 0.25 + Math.random() * 0.3) }); y -= 150; } ob.cps.push(y + 60); };
          const push = (n) => { for (let k = 0; k < n; k++) { ob.pu.push({ y, side: k % 2, ph: Math.random() * TAU, sp: 1.6 + Math.random() }); y -= 90; } ob.cps.push(y + 40); };
          const pit = () => { const y0 = y, rows = 3; ob.pits.push({ y0: y0 - rows * 60 - 10, y1: y0 }); for (let k = 0; k < rows; k++) for (let j = 0; j < 2; j++) ob.pl.push({ y: y0 - 35 - k * 60, w: 66, h: 70, ph: Math.random() * TAU + j * Math.PI, sp: 0.7 + Math.random() * 0.5, x: 0 }); ob.cps.push(y0 + 25); y = y0 - rows * 60 - 40; ob.cps.push(y + 20); };
          const bump = () => { for (let k = 0; k < 9; k++) ob.bu.push({ x: 30 + Math.random() * 240, y: y - Math.random() * 220, r: 13 }); y -= 260; ob.cps.push(y + 20); };
          if (r === 1) { sweep(3); push(4); pit(); bump(); sweep(2); push(3); } else { sweep(2); pit(); sweep(2); }
          ob.len = y - 80; ob.fin = ob.len;
        } else {
          ob.tiles = []; const s = 13; for (let L = 0; L < 3; L++) for (let q = -12; q <= 12; q++) for (let rr = -12; rr <= 12; rr++) { const x = CW / 2 + s * 1.5 * q, y = -200 + s * Math.sqrt(3) * (rr + q / 2); if (Math.hypot(x - CW / 2, y + 200) < 150) ob.tiles.push({ x, y, L, t: -1, gone: false, ring: Math.round(Math.hypot(x - CW / 2, y + 200) / 40) }); }
          alive.forEach((w, k) => { const a = k / alive.length * TAU; w.x = CW / 2 + Math.cos(a) * 90; w.y = -200 + Math.sin(a) * 90; });
        }
        this.ob = ob; this.camY = this.me().y; sfx(440, 0.1, 0.04, 'square');
      },
      bind(cv) {
        const pos = e => ptrPos(cv, e);
        cv.addEventListener('pointerdown', e => {
          const p = pos(e);
          if (this.phase === 'title') { this.state = 'run'; this.reset(); this.state = 'run'; this.startRound(1); JING('start'); return; }
          if (this.phase === 'result') { if (this.res.go === 'next') this.startRound(this.round + 1); else { this.reset(); this.state = 'run'; this.startRound(1); } return; }
          const B = this.btns(); if (Math.hypot(p[0] - B.j.x, p[1] - B.j.y) < B.j.r * 1.2) { this.jumpQ = true; return; } if (Math.hypot(p[0] - B.d.x, p[1] - B.d.y) < B.d.r * 1.2) { this.diveQ = true; return; }
          if (!this.mv) this.mv = { id: e.pointerId, cx: p[0], cy: p[1], x: p[0], y: p[1] };
        });
        cv.addEventListener('pointermove', e => { if (this.mv && this.mv.id === e.pointerId) { const p = pos(e); this.mv.x = p[0]; this.mv.y = p[1]; } });
        const up = e => { if (this.mv && this.mv.id === e.pointerId) this.mv = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      },
      key(e) {
        const dn = e.type === 'keydown'; if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) { if (dn) this.keys.add(e.code); else this.keys.delete(e.code); return true; }
        if (e.code === 'Space') { if (dn) { if (this.phase === 'title' || this.phase === 'result') this.bindTap(); else this.jumpQ = true; } return true; } if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyE') { if (dn) this.diveQ = true; return true; } return false;
      },
      bindTap() { if (this.phase === 'title') { this.reset(); this.state = 'run'; this.startRound(1); } else if (this.phase === 'result') { if (this.res.go === 'next') this.startRound(this.round + 1); else { this.reset(); this.state = 'run'; this.startRound(1); } } },
      btns() { return { j: { x: this.w - 46, y: this.h - 60, r: 30 }, d: { x: this.w - 104, y: this.h - 34, r: 22 } }; },
      platAt(w) { for (const p of this.ob.pl) if (Math.abs(w.x - p.x) < p.w / 2 && Math.abs(w.y - p.y) < p.h / 2) return p; return null; },
      inPit(w) { return this.ob.pits.some(p => w.y > p.y0 && w.y < p.y1); },
      control(w, ix, iy, jump, dive, dt) {
        if (w.stun > 0) { w.stun -= dt; ix = iy = 0; jump = dive = false; }
        const L = Math.hypot(ix, iy); if (L > 1) { ix /= L; iy /= L; } const air = w.z > 0, acc = air ? 380 : 900, mx = 92;
        if (L > 0.1) { w.vx += ix * acc * dt; w.vy += iy * acc * dt; w.face = Math.atan2(iy, ix); w.anim += dt * 10; } else if (!air) { w.vx *= Math.pow(0.0015, dt); w.vy *= Math.pow(0.0015, dt); }
        const sp = Math.hypot(w.vx, w.vy); if (sp > mx && !w.dive) { w.vx *= mx / sp; w.vy *= mx / sp; }
        if (jump && !air) { w.vz = 150; sfx(600, 0.05, 0.025, 'sine'); }
        if (dive && !w.dive) { w.dive = 0.45; w.vx = Math.cos(w.face) * 170; w.vy = Math.sin(w.face) * 170; if (!air) w.vz = 60; }
      },
      phys(w, dt) {
        if (w.dive) { w.dive -= dt; if (w.dive <= 0) { w.dive = 0; w.stun = 0.25; } }
        w.vz -= 430 * dt; w.z = Math.max(0, w.z + w.vz * dt); if (w.z === 0) w.vz = Math.max(0, w.vz);
        const p = this.ob.pl.length && w.z === 0 ? this.platAt(w) : null; if (p) w.x += p.dx || 0;
        w.x += w.vx * dt; w.y += w.vy * dt; w.x = clamp(w.x, R, CW - R); if (this.ob.tiles) { const d = Math.hypot(w.x - CW / 2, w.y + 200); if (d > 165) { w.x = CW / 2 + (w.x - CW / 2) / d * 165; w.y = -200 + (w.y + 200) / d * 165; } } else w.y = Math.min(w.y, 60);
        for (const s of this.ob.sw) { const dx = w.x - s.x, dy = w.y - s.y, ca = Math.cos(s.a), sa = Math.sin(s.a), f = clamp(dx * ca + dy * sa, -s.L, s.L), ex = dx - ca * f, ey = dy - sa * f, d = Math.hypot(ex, ey); if (d < R + 4 && w.z < 9) { const nx = ex / (d || 1), ny = ey / (d || 1), push = 120 + Math.abs(s.w * f) * 1.1; w.vx = nx * push + -sa * s.w * f * 0.6; w.vy = ny * push + ca * s.w * f * 0.6; w.stun = 0.5; w.x = s.x + ca * f + nx * (R + 5); w.y = s.y + sa * f + ny * (R + 5); if (w === this.me()) { this.shake = 0.3; sfx(200, 0.1, 0.04, 'square'); buzz(25); } } }
        for (const u of this.ob.pu) { const bx = u.side ? CW - u.ext : 0, bw = u.ext; if (w.x + R > bx && w.x - R < bx + bw && Math.abs(w.y - u.y) < 11 + R) { if (Math.abs(w.y - u.y) < 11) { w.x = u.side ? bx - R : bx + bw + R; w.vx = (u.side ? -1 : 1) * 160; w.stun = 0.3; } else { w.y = u.y + Math.sign(w.y - u.y) * (11 + R); w.vy = 0; } } }
        for (const b of this.ob.bu) { const dx = w.x - b.x, dy = w.y - b.y, d = Math.hypot(dx, dy); if (d < b.r + R && w.z < 8) { const nx = dx / (d || 1), ny = dy / (d || 1); w.x = b.x + nx * (b.r + R); w.y = b.y + ny * (b.r + R); w.vx = nx * 170; w.vy = ny * 170; w.stun = 0.25; if (w === this.me()) sfx(500, 0.06, 0.03, 'sine'); } }
      },
      bot(w, dt) {
        const ob = this.ob; let ix = 0, iy = 0, jump = false;
        if (ob.tiles) { const L = w.L || 0; if (!w.tg || w.tg.gone || w.tg.L !== L || w.tg.t >= 0.8) { let best = null, bs = 1e9; for (const t of ob.tiles) { if (t.L !== L || t.gone || t.t >= 0) continue; const d = Math.hypot(t.x - w.x, t.y - w.y), sc = d + Math.hypot(t.x - CW / 2, t.y + 200) * 0.2 + Math.random() * (14 - w.skill * 10); if (sc < bs) { bs = sc; best = t; } } w.tg = best; w.jt = 0; }
          if (w.tg) { const dx = w.tg.x - w.x, dy = w.tg.y - w.y, d = Math.hypot(dx, dy); if (d > 2) { const k = Math.min(1, d / 18); ix = dx / d * k; iy = dy / d * k; } if (d > 27 && w.z === 0) { const mid = this.tileAt({ x: w.x + dx / d * 16, y: w.y + dy / d * 16, L }); if ((!mid || mid.gone || mid.t > 0.7) && Math.random() < 0.3 + w.skill * 0.5) jump = true; } } }
        else {
          const ahead = w.y - 70, pit = ob.pits.find(p => ahead < p.y1 && w.y > p.y0 - 10);
          let tx = w.lane, ty = w.y - 80;
          if (pit) { const pl = this.platAt(w); if (w.y > pit.y1 - 2) { const first = ob.pl.filter(p => Math.abs(p.y - (pit.y1 - 35)) < 5).find(p => Math.abs(p.x - w.x) < p.w / 2 - 6); if (first) { tx = first.x; ty = first.y; } else { tx = w.x; ty = pit.y1 + 8; const q = ob.pl.filter(p => Math.abs(p.y - (pit.y1 - 35)) < 5)[0]; if (q) tx = q.x; } }
            else if (pl) { const nxt = ob.pl.filter(p => Math.abs(p.y - (pl.y - 60)) < 5).find(p => Math.abs(p.x - w.x) < p.w / 2 - 8); if (nxt || pl.y - 60 < pit.y0) { tx = w.x; ty = w.y - 70; } else { tx = pl.x; ty = pl.y; } } }
          const dx = tx - w.x, dy = ty - w.y, d = Math.hypot(dx, dy); if (d > 3) { ix = dx / d; iy = dy / d; }
          for (const s of ob.sw) { const dx2 = w.x - s.x, dy2 = w.y - s.y, dd = Math.hypot(dx2, dy2); if (dd > s.L + 12) continue; const da = QG.ad(Math.atan2(dy2, dx2), s.a), db = QG.ad(Math.atan2(dy2, dx2), s.a + Math.PI), near = Math.min(Math.abs(da), Math.abs(db)); if (near < 0.32 && w.z === 0 && Math.random() < w.skill) jump = true; }
        }
        this.control(w, ix, iy, jump, false, dt);
      },
      tileAt(w) { let best = null, bd = 13.5; for (const t of this.ob.tiles) { if (t.L !== (w.L || 0)) continue; const d = Math.hypot(t.x - w.x, t.y - w.y); if (d < bd) { bd = d; best = t; } } return best; },
      tick(dt) {
        this.decay(dt); dt = Math.min(dt, 0.04); this.t += dt; if (this.phase === 'title' || this.state !== 'run') return;
        if (this.phase === 'result') return;
        const ob = this.ob, me = this.me();
        for (const s of ob.sw) s.a += s.w * dt;
        for (const u of ob.pu) { u.ph += u.sp * dt; u.ext = 20 + (Math.sin(u.ph) * 0.5 + 0.5) * 120; }
        for (const p of ob.pl) { const nx = CW / 2 + Math.sin(this.t * p.sp + p.ph) * 100; p.dx = p.x ? nx - p.x : 0; p.x = nx; }
        if (this.phase === 'count') { this.cd -= dt; if (Math.floor(this.cd + dt) !== Math.floor(this.cd) && this.cd > 0) sfx(500, 0.08, 0.04, 'square'); if (this.cd <= 0) { this.phase = 'go'; sfx(900, 0.2, 0.05, 'square'); } this.camY += (me.y - this.camY) * Math.min(1, dt * 4); return; }
        let ix = 0, iy = 0; const K = this.keys; if (K.has('KeyA') || K.has('ArrowLeft')) ix--; if (K.has('KeyD') || K.has('ArrowRight')) ix++; if (K.has('KeyW') || K.has('ArrowUp')) iy--; if (K.has('KeyS') || K.has('ArrowDown')) iy++;
        if (this.mv) { const dx = this.mv.x - this.mv.cx, dy = this.mv.y - this.mv.cy, L = Math.hypot(dx, dy); if (L > 4) { ix = dx / Math.max(L, 40); iy = dy / Math.max(L, 40); } }
        const act = this.wb.filter(w => !w.elim && !w.fin);
        for (const w of act) { if (w.fall > 0) { w.fall -= dt; if (w.fall <= 0) { if (ob.tiles) { if ((w.L || 0) < 2) { w.L = (w.L || 0) + 1; w.z = 0; w.vz = 0; w.tg = null; w.think = 0; if (w === me) { this.flash = 0.3; this.floats.push({ t: 'FLOOR ' + (w.L + 1) + ' OF 3', x: this.w / 2, y: this.h * 0.3, age: 0, c: 'bad' }); } } else { w.elim = true; if (w === me) this.endRound(false); } } else { w.y = w.cp; w.x = clamp(w.x, 40, 260); w.vx = w.vy = 0; w.z = 0; } } continue; }
          if (w === me) this.control(w, ix, iy, this.jumpQ, this.diveQ, dt); else this.bot(w, dt); this.phys(w, dt);
          if (!ob.tiles) { for (const c of ob.cps) if (w.y < c && c < w.cp) w.cp = c; if (w.z === 0 && this.inPit(w) && !this.platAt(w)) { w.fall = 0.8; if (w === me) { sfx(180, 0.3, 0.05, 'sawtooth'); } } if (w.y < ob.fin) { w.fin = true; this.qual++; if (w === me) { sfx(1200, 0.2, 0.05, 'square'); this.myPlace = this.qual; } if (this.round === 3) { this.endRound(w === me); return; } if (this.qual >= this.need) { this.endRound(me.fin); return; } } }
          else { const t = this.tileAt(w); if (w.z === 0) { if (!t || t.gone) w.fall = 0.6; else if (t.t < 0) t.t = 0; } } }
        this.jumpQ = false; this.diveQ = false;
        for (let i = 0; i < act.length; i++) for (let j = i + 1; j < act.length; j++) { const a = act[i], b = act[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d < R * 2 && d > 0 && Math.abs(a.z - b.z) < 8 && (a.L || 0) === (b.L || 0)) { const nx = dx / d, ny = dy / d, o = (R * 2 - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; if (a.dive) { b.vx += nx * 120; b.vy += ny * 120; b.stun = 0.4; } if (b.dive) { a.vx -= nx * 120; a.vy -= ny * 120; a.stun = 0.4; } } }
        if (ob.tiles) { for (const t of ob.tiles) if (t.t >= 0 && !t.gone) { t.t += dt; if (t.t > 1.4) t.gone = true; } const left = this.wb.filter(w => !w.elim).length; if (left <= this.need || this.t > 75) { this.wb.filter(w => !w.elim && w.fall > 0).forEach(w => w.elim = true); this.endRound(!me.elim); return; } }
        this.camY += (me.y - 40 - this.camY) * Math.min(1, dt * 5);
      },
      endRound(ok) {
        if (this.phase === 'result') return; const r = this.round;
        if (!this.ob.tiles) this.wb.forEach(w => { if (!w.elim && !w.fin) w.elim = true; });
        if (r === 3) { if (ok) { this.crowns++; QG.save(KEY, { crowns: this.crowns }); this.score = this.crowns; this.best = this.crowns; JING('win'); this.res = { t: 'YOU GOT THE CROWN!', s: 'Crowns won: ' + this.crowns, go: 'again', ok: true }; } else { JING('over'); this.res = { t: 'SO CLOSE!', s: 'Someone else grabbed the crown.', go: 'again' }; } }
        else if (ok) { JING('win'); this.res = { t: 'QUALIFIED!', s: (r === 1 ? 'Next: TILE DROP' : 'Next: the CROWN RUN final'), go: 'next', ok: true }; }
        else { JING('over'); const left = this.wb.filter(w => !w.elim).length; this.res = { t: 'ELIMINATED', s: 'Out in round ' + r + '. ' + left + ' wobblers still going.', go: 'again' }; }
        this.phase = 'result'; this.state = 'run';
      },
      drawW(c, w) {
        if (this.phase !== 'title' && this.ob && this.ob.tiles && (w.L || 0) !== (this.me().L || 0)) return;
        const s = this.sc(), [x, y] = this.toS(w.x, w.y); if (y < -40 || y > this.h + 40) return; const zz = w.z * s, sc2 = s * (1 + w.z / 120), r = R * sc2, me = w === this.me();
        c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x, y + R * s * 0.6, R * s, R * s * 0.45, 0, 0, TAU); c.fill(); if (w.fall > 0) { c.globalAlpha = Math.max(0, w.fall); }
        const by = y - zz, step = Math.sin(w.anim) * 2 * s; c.fillStyle = shadeC(w.col); c.beginPath(); c.arc(x - 3 * s, by + r * 0.8 + step, 2.2 * s, 0, TAU); c.arc(x + 3 * s, by + r * 0.8 - step, 2.2 * s, 0, TAU); c.fill();
        c.fillStyle = w.col; c.beginPath(); c.arc(x, by, r, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(x - r * 0.35, by - r * 0.35, r * 0.35, 0, TAU); c.fill();
        const ex = Math.cos(w.face) * r * 0.35, ey = Math.sin(w.face) * r * 0.25; c.fillStyle = '#fff'; c.beginPath(); c.arc(x + ex - r * 0.3, by + ey - r * 0.15, r * 0.28, 0, TAU); c.arc(x + ex + r * 0.3, by + ey - r * 0.15, r * 0.28, 0, TAU); c.fill(); c.fillStyle = '#1a1a2a'; c.beginPath(); c.arc(x + ex * 1.5 - r * 0.3, by + ey * 1.5 - r * 0.15, r * 0.13, 0, TAU); c.arc(x + ex * 1.5 + r * 0.3, by + ey * 1.5 - r * 0.15, r * 0.13, 0, TAU); c.fill();
        if (w.hat === 'bow') { c.fillStyle = '#ff3a7a'; c.beginPath(); c.moveTo(x, by - r); c.lineTo(x - r * 0.5, by - r * 1.3); c.lineTo(x - r * 0.5, by - r * 0.7); c.closePath(); c.moveTo(x, by - r); c.lineTo(x + r * 0.5, by - r * 1.3); c.lineTo(x + r * 0.5, by - r * 0.7); c.closePath(); c.fill(); }
        else if (w.hat === 'cap') { c.fillStyle = '#2a4aa8'; c.beginPath(); c.arc(x, by - r * 0.4, r * 0.75, Math.PI, 0); c.fill(); } else if (w.hat === 'leaf') { c.fillStyle = '#3aa83a'; c.beginPath(); c.ellipse(x + 2 * s, by - r * 1.15, r * 0.25, r * 0.5, 0.5, 0, TAU); c.fill(); } else if (w.hat === 'band') { c.fillStyle = '#ffffff'; c.fillRect(x - r, by - r * 0.55, r * 2, r * 0.25); }
        c.globalAlpha = 1; if (w.stun > 0) { c.fillStyle = '#ffd23f'; for (let k = 0; k < 3; k++) { const a = this.t * 6 + k * 2.1; c.fillRect(x + Math.cos(a) * r - 1, by - r * 1.3 + Math.sin(a) * 3 - 1, 3, 3); } }
        if (me) { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(x - 5, by - r - 14); c.lineTo(x + 5, by - r - 14); c.lineTo(x, by - r - 7); c.closePath(); c.fill(); }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, s = this.sc(), ob = this.ob;
        let g = c.createLinearGradient(0, -this.oy, 0, h); g.addColorStop(0, '#9ad8ff'); g.addColorStop(1, '#c8b8ff'); c.fillStyle = g; c.fillRect(-this.ox, -this.oy, this.W, this.H);
        if (this.phase === 'title' || !ob) { for (let k = 0; k < 12; k++) this.drawW(c, Object.assign({}, this.wb[k] || this.mkW(k), { x: 40 + (k % 6) * 44, y: this.camY + 40 + Math.floor(k / 6) * 40 + Math.sin(this.t * 3 + k) * 4, z: Math.max(0, Math.sin(this.t * 4 + k) * 10), face: Math.PI / 2, fall: 0, stun: 0 })); QG.T(c, 'TUMBLE DASH', w / 2 + 3, h * 0.24 + 3, F(40), '#5a2a8a'); QG.T(c, 'TUMBLE DASH', w / 2, h * 0.24, F(40), '#ffd23f'); QG.T(c, '20 WOBBLERS. 3 ROUNDS. 1 CROWN.', w / 2, h * 0.24 + 36, F(14), '#5a2a8a'); if (Math.floor(this.t * 2) % 2) QG.T(c, 'TAP TO PLAY', w / 2, h * 0.83, F(20), '#ffffff'); QG.T(c, 'CROWNS WON: ' + this.crowns, w / 2, h * 0.9, F(13), '#5a2a8a'); return; }
        const [lx] = this.toS(0, 0), [rx] = this.toS(CW, 0);
        if (ob.tiles) { c.fillStyle = '#7a5ac8'; c.fillRect(-this.ox, -this.oy, this.W, this.H); for (let k = 0; k < 14; k++) { const bx = (k * 73) % w, by = (k * 151 + this.t * 20) % h; c.fillStyle = 'rgba(255,255,255,.15)'; c.beginPath(); c.arc(bx, h - by, 4 + k % 4, 0, TAU); c.fill(); }
          const myL = this.me().L || 0; for (const t of ob.tiles) { if (t.gone || t.L !== myL) continue; const [x, y] = this.toS(t.x, t.y), sh = t.t >= 0 ? Math.sin(t.t * 60) * 1.5 : 0, r = 12.4 * s; c.fillStyle = 'rgba(0,0,0,.25)'; this.hex(c, x, y + 4 * s, r); c.fillStyle = t.t >= 0 ? '#ff8a8a' : ['#ffd23f', '#ff9ec8', '#8fe3c8', '#9ad0ff'][t.ring % 4]; this.hex(c, x + sh, y, r); c.fillStyle = 'rgba(255,255,255,.3)'; this.hex(c, x + sh, y - r * 0.15, r * 0.6); } }
        else {
          c.fillStyle = '#ffe8f4'; c.fillRect(lx, -this.oy, rx - lx, this.H); for (let y0 = Math.floor((this.camY - h) / 40) * 40; y0 < this.camY + h; y0 += 40) { const [, y] = this.toS(0, y0); c.fillStyle = (y0 / 40) % 2 ? '#ffd8ec' : '#fff0f8'; c.fillRect(lx, y, rx - lx, 40 * s); }
          c.fillStyle = '#ff6fae'; c.fillRect(lx - 8, -this.oy, 8, this.H); c.fillRect(rx, -this.oy, 8, this.H);
          for (const p of ob.pits) { const [, y0] = this.toS(0, p.y0), [, y1] = this.toS(0, p.y1); c.fillStyle = '#8a3ac8'; c.fillRect(lx, y0, rx - lx, y1 - y0); c.fillStyle = 'rgba(255,255,255,.18)'; for (let k = 0; k < 8; k++) { const bx = lx + ((k * 47 + this.t * 15) % (rx - lx)), by = y0 + ((k * 31) % Math.max(1, y1 - y0)); c.beginPath(); c.arc(bx, by, 3 + (k % 3), 0, TAU); c.fill(); } }
          for (const p of ob.pl) { const [x, y] = this.toS(p.x, p.y); c.fillStyle = 'rgba(0,0,0,.25)'; QG.rr(c, x - p.w / 2 * s + 3, y - p.h / 2 * s + 5, p.w * s, p.h * s, 8); c.fill(); c.fillStyle = '#ffd23f'; QG.rr(c, x - p.w / 2 * s, y - p.h / 2 * s, p.w * s, p.h * s, 8); c.fill(); c.fillStyle = '#ffb020'; for (let k = 0; k < 4; k++) c.fillRect(x - p.w / 2 * s + 6 + k * p.w * s / 4, y - p.h / 2 * s + 4, 6, p.h * s - 8); }
          for (const c2 of ob.cps.slice(1)) { const [, y] = this.toS(0, c2); c.fillStyle = 'rgba(122,224,106,.35)'; c.fillRect(lx, y - 2, rx - lx, 4); }
          { const [, y] = this.toS(0, ob.fin); for (let k = 0; k < 12; k++) for (let j = 0; j < 2; j++) { c.fillStyle = (k + j) % 2 ? '#1a1a2a' : '#ffffff'; c.fillRect(lx + k * (rx - lx) / 12, y - 6 + j * 6, (rx - lx) / 12, 6); } if (this.round === 3) { const [cx, cy] = this.toS(CW / 2, ob.fin - 30); c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(cx - 18, cy + 8); c.lineTo(cx - 18, cy - 8); c.lineTo(cx - 9, cy); c.lineTo(cx, cy - 14); c.lineTo(cx + 9, cy); c.lineTo(cx + 18, cy - 8); c.lineTo(cx + 18, cy + 8); c.closePath(); c.fill(); c.fillStyle = '#ff3a7a'; c.beginPath(); c.arc(cx, cy + 1, 3, 0, TAU); c.fill(); } }
          for (const b of ob.bu) { const [x, y] = this.toS(b.x, b.y); c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.arc(x + 2, y + 4, b.r * s, 0, TAU); c.fill(); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(x, y, b.r * s, 0, TAU); c.fill(); c.fillStyle = '#ff9a20'; c.beginPath(); c.arc(x, y, b.r * s * 0.55, 0, TAU); c.fill(); }
          for (const u of ob.pu) { const [, y] = this.toS(0, u.y), bx = u.side ? rx - u.ext * s : lx, bw = u.ext * s; c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(bx + 3, y - 11 * s + 5, bw, 22 * s); c.fillStyle = '#5a8aff'; c.fillRect(bx, y - 11 * s, bw, 22 * s); c.fillStyle = '#ffffff'; const ax = u.side ? bx + 8 : bx + bw - 8; c.beginPath(); c.moveTo(ax + (u.side ? -6 : 6), y); c.lineTo(ax, y - 6); c.lineTo(ax, y + 6); c.fill(); }
        }
        const list = this.wb.filter(q => !q.elim).sort((a, b) => a.y - b.y); list.forEach(q => this.drawW(c, q));
        for (const sw of ob.sw) { const [x, y] = this.toS(sw.x, sw.y), L = sw.L * s, ca = Math.cos(sw.a), sa = Math.sin(sw.a); c.lineCap = 'round'; c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 10 * s; c.beginPath(); c.moveTo(x - ca * L + 3, y - sa * L + 6); c.lineTo(x + ca * L + 3, y + sa * L + 6); c.stroke(); c.strokeStyle = '#ff4a5a'; c.lineWidth = 9 * s; c.beginPath(); c.moveTo(x - ca * L, y - sa * L); c.lineTo(x + ca * L, y + sa * L); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 9 * s; c.setLineDash([8 * s, 10 * s]); c.beginPath(); c.moveTo(x - ca * L, y - sa * L); c.lineTo(x + ca * L, y + sa * L); c.stroke(); c.setLineDash([]); c.lineCap = 'butt'; c.fillStyle = '#5a2a8a'; c.beginPath(); c.arc(x, y, 9 * s, 0, TAU); c.fill(); }
        const RN = ['', 'ROUND 1: SWEEPER RUN', 'ROUND 2: TILE DROP', 'FINAL: CROWN RUN'], left = this.wb.filter(q => !q.elim).length;
        c.fillStyle = 'rgba(40,20,70,.6)'; QG.rr(c, 10, 8, w - 20, 44, 12); c.fill(); QG.T(c, RN[this.round], w / 2, 22, F(14), '#ffd23f');
        QG.T(c, ob.tiles ? 'FLOOR ' + ((this.me().L || 0) + 1) + '/3  ·  ' + left + ' LEFT  ·  TOP ' + this.need + '  ·  ' + Math.max(0, Math.ceil(75 - this.t)) + 's' : this.round === 3 ? 'FIRST TO THE CROWN WINS' : 'QUALIFIED ' + this.qual + '/' + this.need, w / 2, 40, F(12), '#ffffff');
        if (this.phase === 'count') QG.T(c, String(Math.ceil(this.cd)), w / 2, h * 0.4, F(64), '#ffffff');
        if (this.me().fin && this.phase === 'go') QG.T(c, 'QUALIFIED! WAITING...', w / 2, h * 0.35, F(20), '#7ae06a');
        const B = this.btns(); c.globalAlpha = 0.85; c.fillStyle = '#ff6fae'; c.beginPath(); c.arc(B.j.x, B.j.y, B.j.r, 0, TAU); c.fill(); c.fillStyle = '#5fd0ff'; c.beginPath(); c.arc(B.d.x, B.d.y, B.d.r, 0, TAU); c.fill(); c.globalAlpha = 1; QG.T(c, 'JUMP', B.j.x, B.j.y, F(14), '#ffffff'); QG.T(c, 'DIVE', B.d.x, B.d.y, F(11), '#ffffff');
        if (this.mv) { c.globalAlpha = 0.4; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(this.mv.cx, this.mv.cy, 40, 0, TAU); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); const dx = this.mv.x - this.mv.cx, dy = this.mv.y - this.mv.cy, L = Math.hypot(dx, dy), k = Math.min(1, 40 / Math.max(1, L)); c.arc(this.mv.cx + dx * k, this.mv.cy + dy * k, 14, 0, TAU); c.fill(); c.globalAlpha = 1; }
        if (this.phase === 'result') { const R0 = this.res; c.fillStyle = 'rgba(40,20,70,.8)'; c.fillRect(-this.ox, -this.oy, this.W, this.H); QG.T(c, R0.t, w / 2, h * 0.38, F(R0.t.length > 12 ? 26 : 34), R0.ok ? '#ffd23f' : '#ff6f8a'); QG.T(c, R0.s, w / 2, h * 0.38 + 36, F(14, 600), '#ffffff'); QG.T(c, R0.go === 'next' ? 'TAP FOR THE NEXT ROUND' : 'TAP TO PLAY AGAIN', w / 2, h * 0.6, F(16), '#9ad8ff'); }
      },
      hex(c, x, y, r) { c.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.86); } c.closePath(); c.fill(); }
    }, MIX);
  }
  function shadeC(hex) { const n = parseInt(hex.slice(1), 16); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v * 0.7).toString(16).padStart(2, '0')).join(''); }
  skin('tumbledash', { bg: ['#9ad8ff', '#c8b8ff'], pat: 'none', patc: 'rgba(0,0,0,0)', fg: '#5a2a8a', dim: '#7a5aa8', panel: '#ffffff', pfg: '#5a2a8a', line: '#ff6fae', lw: 0, r: 18, pal: ['#ff6fae', '#ffd23f', '#5fd0ff', '#7ae06a'], good: '#7ae06a', bad: '#ff5a5a', font: 'Fredoka,"Baloo 2",sans-serif', fw: 700, fs: 1, mono: 'Nunito,sans-serif', mw: 700, ms: 1, veil: 'rgba(200,184,255,.8)', vfg: '#5a2a8a', slide: '#c8b8ff', sbgc: '#c8b8ff', sfg: '#5a2a8a', sdim: '#7a5aa8', stag: '#ff6fae', tsize: 30, tfw: 700, tls: '0', frame: '' });
  NEW_SLIDES.push(mk(makeTumble(SKINS.tumbledash), 'Tumble Dash', SKINS.tumbledash, 'Twenty round little wobblers, three silly rounds. Jump the sweepers, ride the platforms over the goo, survive the falling tiles, and grab the crown.', '#partygame #obstaclecourse #royale', 19.4e9, 4.6e9, 3.6e9, 'tumble'));

