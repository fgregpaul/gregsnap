  /* ===== Galaxy Hunt 64: a tiny 3D platformer with its own software renderer (no libraries) ===== */
  function makeGreg64(sk) {
    const GRAV = 34, JUMP = 12.8, JUMP2 = 10.8, RUN = 7.6, NORB = 8, TIME = 110;
    const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const LGT = (() => { const l = [0.45, 0.85, 0.35], m = Math.hypot(l[0], l[1], l[2]); return [l[0] / m, l[1] / m, l[2] / m]; })();
    const SKY0 = hex('#6fb1ff'), SKY1 = hex('#ffe3c4'), FOG = [200, 222, 255];
    const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

    /* geometry builders: a face is { v:[points], n:normal, col:[r,g,b], emit?, alpha? } */
    const boxF = (out, cx, cy, cz, w, h, d, col, yaw) => {
      const s = Math.sin(yaw || 0), c = Math.cos(yaw || 0), hw = w / 2, hh = h / 2, hd = d / 2;
      const P = (x, y, z) => [cx + x * c + z * s, cy + y, cz - x * s + z * c], N = (x, y, z) => [x * c + z * s, y, -x * s + z * c];
      out.push(
        { v: [P(-hw, hh, -hd), P(hw, hh, -hd), P(hw, hh, hd), P(-hw, hh, hd)], n: N(0, 1, 0), col },
        { v: [P(-hw, -hh, hd), P(hw, -hh, hd), P(hw, hh, hd), P(-hw, hh, hd)], n: N(0, 0, 1), col },
        { v: [P(-hw, -hh, -hd), P(hw, -hh, -hd), P(hw, hh, -hd), P(-hw, hh, -hd)], n: N(0, 0, -1), col },
        { v: [P(hw, -hh, -hd), P(hw, -hh, hd), P(hw, hh, hd), P(hw, hh, -hd)], n: N(1, 0, 0), col },
        { v: [P(-hw, -hh, -hd), P(-hw, -hh, hd), P(-hw, hh, hd), P(-hw, hh, -hd)], n: N(-1, 0, 0), col },
        { v: [P(-hw, -hh, -hd), P(hw, -hh, -hd), P(hw, -hh, hd), P(-hw, -hh, hd)], n: N(0, -1, 0), col });
    };
    const sphF = (out, cx, cy, cz, r, seg, ring, col, emit) => {
      const pt = (i, j) => { const la = Math.PI * i / ring - Math.PI / 2, lo = TAU * j / seg; return [Math.cos(la) * Math.cos(lo), Math.sin(la), Math.cos(la) * Math.sin(lo)]; };
      for (let i = 0; i < ring; i++) for (let j = 0; j < seg; j++) {
        const a = pt(i, j), b = pt(i, j + 1), c2 = pt(i + 1, j + 1), d = pt(i + 1, j), m = [(a[0] + b[0] + c2[0] + d[0]) / 4, (a[1] + b[1] + c2[1] + d[1]) / 4, (a[2] + b[2] + c2[2] + d[2]) / 4], ml = Math.hypot(m[0], m[1], m[2]) || 1;
        out.push({ v: [a, b, c2, d].map(p => [cx + p[0] * r, cy + p[1] * r, cz + p[2] * r]), n: [m[0] / ml, m[1] / ml, m[2] / ml], col, emit });
      }
    };
    const cylF = (x, y, z, r, h, seg, top1, top2, side) => {
      const out = [];
      for (let i = 0; i < seg; i++) {
        const a0 = TAU * i / seg, a1 = TAU * (i + 1) / seg, am = (a0 + a1) / 2;
        out.push({ v: [[x, y, z], [x + Math.cos(a0) * r, y, z + Math.sin(a0) * r], [x + Math.cos(a1) * r, y, z + Math.sin(a1) * r]], n: [0, 1, 0], col: i % 2 ? top1 : top2 });
        out.push({ v: [[x + Math.cos(a0) * r, y, z + Math.sin(a0) * r], [x + Math.cos(a1) * r, y, z + Math.sin(a1) * r], [x + Math.cos(a1) * r * 0.78, y - h, z + Math.sin(a1) * r * 0.78], [x + Math.cos(a0) * r * 0.78, y - h, z + Math.sin(a0) * r * 0.78]], n: [Math.cos(am) * 0.93, 0.36, Math.sin(am) * 0.93], col: side });
      }
      return out;
    };

    /* the level: a spiral of floating islands */
    const PL = [], DEC = [];
    const rnd = mulberry(64);
    (() => {
      PL.push({ x: 0, y: 0, z: 0, r: 6, cp: true, faces: cylF(0, 0, 0, 6, 2.2, 20, hex('#79d957'), hex('#6cc84c'), hex('#8a5a33')) });
      let th = 0, px = 0, pz = 0, py = 0, pr = 6;
      const dys = [0.9, 0.9, 0.5, 1.2, -0.5, 0.9, 0.9, 0.4, 1.1, 0.9, -0.4, 0.9, 1.0, 0.8, 0.9];
      for (let i = 1; i <= 15; i++) {
        const r = i === 15 ? 4.4 : 2.3 + rnd() * 0.9, gap = 2.0 + rnd() * 0.9;
        th += 0.5 + rnd() * 0.3; const dist = pr + r + gap, dx = -Math.sin(th), dz = -Math.cos(th);
        px += dx * dist; pz += dz * dist; py += dys[i - 1]; pr = r;
        const g = i % 3, topA = [hex('#79d957'), hex('#ffd86b'), hex('#7fd6ff')][g], topB = [hex('#6cc84c'), hex('#f4c24c'), hex('#6cc6f0')][g], side = [hex('#8a5a33'), hex('#a8682f'), hex('#5a6fa8')][g];
        PL.push({ x: px, y: py, z: pz, r, cp: true, faces: cylF(px, py, pz, r, 2.0, 16, topA, topB, side) });
      }
      for (let i = 0; i < 22; i++) {
        const a = rnd() * TAU, d = 45 + rnd() * 60, r = 4 + rnd() * 8;
        DEC.push({ x: Math.cos(a) * d + PL[8].x * 0.3, y: -6 - rnd() * 18, z: Math.sin(a) * d + PL[8].z * 0.3, r, faces: cylF(0, 0, 0, r, 3 + rnd() * 6, 10, hex('#a9e48a'), hex('#9ad87c'), hex('#8a8fb8')), ox: 0 });
      }
      DEC.forEach(d => { const dx = d.x, dy = d.y, dz = d.z; d.faces.forEach(f => { f.v = f.v.map(p => [p[0] + dx, p[1] + dy, p[2] + dz]); }); });
    })();
    const ORBIDX = [2, 4, 6, 8, 10, 12, 14, 15], ENEMIES = [5, 9, 13];

    return Object.assign({
      sk, hold: true, title: 'Galaxy Hunt 64', how: 'Drag left side to move. Tap right side to jump.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, grounded: true, coyote: 0, jumps: 0, face: 0, yaw: 0, time: TIME, orbs: [], got: 0, foes: [], cp: 0, invuln: 0, run: 0, squash: 0, t3: 0, win: false,
      stick: null, camp: null, keys: {}, jumpBuf: 0, landed: 0,
      layout() { },
      __plat(i) { return PL[i]; },
      reset() {
        this.cp = 0; this.x = 0; this.y = 0; this.z = 0; this.vx = this.vy = this.vz = 0; this.grounded = true; this.jumps = 0; this.face = 0; this.yaw = 0;
        this.time = TIME; this.got = 0; this.score = 0; this.win = false; this.invuln = 0; this.floats = []; this.stick = null; this.camp = null; this.keys = {};
        this.orbs = ORBIDX.map(i => ({ i, x: PL[i].x, y: PL[i].y + 1.7, z: PL[i].z, got: false, ph: rand(0, 6) }));
        this.foes = ENEMIES.map(i => ({ i, a: rand(0, 6), x: 0, y: 0, z: 0, alive: true, sq: 0 }));
        this.state = 'ready';
      },
      enter() { this.reset(); },
      key(e) {
        const m = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', KeyQ: 'cl', KeyE: 'cr' }[e.code];
        if (e.code === 'Space') { if (this.kick()) return true; this.jumpBuf = 0.15; return true; }
        if (!m || this.state !== 'run') return false;
        this.keys[m] = e.type === 'keydown'; return true;
      },
      bind(cv) {
        const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
        cv.addEventListener('pointerdown', e => {
          if (this.kick()) return; const p = pos(e);
          try { cv.setPointerCapture(e.pointerId); } catch (_) {}
          if (p[0] < this.w * 0.5 && !this.stick) this.stick = { id: e.pointerId, ox: p[0], oy: p[1], x: 0, y: 0, px: p[0], py: p[1] };
          else if (!this.camp) this.camp = { id: e.pointerId, lx: p[0], moved: 0, t: performance.now() };
        });
        cv.addEventListener('pointermove', e => {
          const p = pos(e);
          if (this.stick && this.stick.id === e.pointerId) {
            let dx = p[0] - this.stick.ox, dy = p[1] - this.stick.oy; const L = Math.hypot(dx, dy), M = 46;
            if (L > M) { dx *= M / L; dy *= M / L; } this.stick.x = dx / M; this.stick.y = -dy / M; this.stick.px = this.stick.ox + dx; this.stick.py = this.stick.oy + dy;
          } else if (this.camp && this.camp.id === e.pointerId) {
            const dx = p[0] - this.camp.lx; this.camp.moved += Math.abs(dx); this.yaw -= dx * 0.008; this.camp.lx = p[0];
          }
        });
        const up = e => {
          if (this.stick && this.stick.id === e.pointerId) this.stick = null;
          else if (this.camp && this.camp.id === e.pointerId) { if (this.camp.moved < 14 && performance.now() - this.camp.t < 380) this.jumpBuf = 0.15; this.camp = null; }
        };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
        window.addEventListener('keyup', e => {
          const m = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', KeyQ: 'cl', KeyE: 'cr' }[e.code]; if (m) this.keys[m] = false;
        });
      },
      plat(x, z) { let best = null; for (let i = 0; i < PL.length; i++) { const p = PL[i]; if (Math.hypot(x - p.x, z - p.z) < p.r + 0.1) { if (!best || p.y > best.y) best = p; } } return best; },
      respawn(msg) {
        const p = PL[this.cp]; this.x = p.x; this.z = p.z; this.y = p.y + 0.2; this.vx = this.vy = this.vz = 0; this.invuln = 1.2;
        this.time -= 4; this.floats.push({ t: '-4s', x: this.w / 2, y: this.h * 0.4, age: 0, c: 'bad' }); sfx(160, 0.3, 0.06, 'sawtooth'); buzz(40);
      },
      tick(dt) {
        this.decay(dt); this.t3 += dt;
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') { this.yaw += dt * 0.18; return; }
        this.time -= dt; if (this.time <= 0) { this.msg = 'Time!'; this.score = this.got * 10; this.best = Math.max(this.best, this.score); this.state = 'dead'; this.dead = 0; return; }
        this.invuln = Math.max(0, this.invuln - dt); this.jumpBuf = Math.max(0, this.jumpBuf - dt); this.squash = Math.max(0, this.squash - dt * 4);
        let sx = 0, sy = 0; if (this.stick) { sx = this.stick.x; sy = this.stick.y; }
        const K = this.keys; if (K.f) sy = 1; if (K.b) sy = -1; if (K.l) sx = -1; if (K.r) sx = 1; if (K.cl) this.yaw += 1.8 * dt; if (K.cr) this.yaw -= 1.8 * dt;
        const L = Math.hypot(sx, sy); if (L > 1) { sx /= L; sy /= L; }
        if (sy > 0.2) this.yaw -= sx * 1.5 * dt;
        const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw), rx = Math.cos(this.yaw), rz = -Math.sin(this.yaw);
        const wx = fx * sy + rx * sx * 0.6, wz = fz * sy + rz * sx * 0.6, mag = Math.hypot(wx, wz);
        const ac = (this.grounded ? 46 : 22) * dt;
        this.vx += clamp(wx * RUN - this.vx, -ac, ac); this.vz += clamp(wz * RUN - this.vz, -ac, ac);
        if (mag > 0.15) { const ta = Math.atan2(this.vx, this.vz); let d = ta - this.face; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; this.face += d * Math.min(1, dt * 12); this.run += dt * 12 * Math.min(1, Math.hypot(this.vx, this.vz) / RUN); }
        this.coyote = this.grounded ? 0.1 : Math.max(0, this.coyote - dt);
        if (this.jumpBuf > 0) {
          if (this.grounded || this.coyote > 0) { this.vy = JUMP; this.grounded = false; this.coyote = 0; this.jumps = 1; this.jumpBuf = 0; this.squash = -0.5; sfx(420, 0.12, 0.05, 'square'); }
          else if (this.jumps < 2) { this.vy = JUMP2; this.jumps = 2; this.jumpBuf = 0; sfx(560, 0.12, 0.05, 'square'); }
        }
        const py = this.y; this.vy -= GRAV * dt; this.x += this.vx * dt; this.z += this.vz * dt; this.y += this.vy * dt; this.grounded = false;
        if (this.vy <= 0) for (let i = 0; i < PL.length; i++) {
          const p = PL[i];
          if (Math.hypot(this.x - p.x, this.z - p.z) < p.r + 0.15 && py >= p.y - 0.25 && this.y <= p.y + 0.02) {
            if (this.vy < -6) { this.squash = 0.6; sfx(200, 0.06, 0.04, 'triangle'); }
            this.y = p.y; this.vy = 0; this.grounded = true; this.jumps = 0; this.cp = i; break;
          }
        }
        if (this.y < -16) this.respawn();
        // orbs
        this.orbs.forEach(o => {
          if (o.got) return; if (Math.hypot(this.x - o.x, this.z - o.z) < 1.2 && Math.abs(this.y + 0.9 - o.y) < 1.5) {
            o.got = true; this.got++; this.score = this.got * 10; this.floats.push({ t: this.got + '/' + NORB, x: this.w / 2, y: this.h * 0.32, age: 0, c: 'good' });
            sfx(660, 0.12, 0.06); setTimeout(() => sfx(880, 0.18, 0.06), 90); this.time += 4;
            if (this.got >= NORB) { this.win = true; this.score = this.got * 10 + Math.ceil(this.time); this.msg = 'All galaxies!'; this.best = Math.max(this.best, this.score); this.state = 'dead'; this.dead = 0; }
          }
        });
        // foes
        this.foes.forEach(f => {
          const p = PL[f.i]; if (f.alive) { f.a += dt * 1.4; f.x = p.x + Math.cos(f.a) * Math.min(p.r * 0.6, 1.9); f.z = p.z + Math.sin(f.a) * Math.min(p.r * 0.6, 1.9); f.y = p.y + 0.6; } else f.sq = Math.max(0, f.sq - dt * 2);
          if (!f.alive || this.invuln > 0) return;
          const d = Math.hypot(this.x - f.x, this.z - f.z), dy = this.y - (f.y + 0.4);
          if (d < 1.05 && dy > -1.2 && dy < 1.3) {
            if (this.vy < 0 && dy > 0.1) { f.alive = false; f.sq = 1; this.vy = JUMP * 0.8; this.jumps = 1; this.score += 5; this.floats.push({ t: 'POP +5', x: this.w / 2, y: this.h * 0.4, age: 0, c: 'good' }); sfx(300, 0.15, 0.06, 'square'); }
            else { this.vx = (this.x - f.x) * 9; this.vz = (this.z - f.z) * 9; this.vy = 7; this.grounded = false; this.invuln = 1.4; this.time -= 3; this.flash = 0.4; this.shake = 0.5; this.floats.push({ t: '-3s', x: this.w / 2, y: this.h * 0.4, age: 0, c: 'bad' }); sfx(140, 0.25, 0.07, 'sawtooth'); buzz(40); }
          }
        });
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK;
        /* sky, full bleed */
        const oy = GM.oy, FW = GM.W, FH = GM.H;
        const sg = c.createLinearGradient(0, -oy, 0, FH - oy); sg.addColorStop(0, 'rgb(' + SKY0.map(Math.round) + ')'); sg.addColorStop(0.55, 'rgb(' + mixc(SKY0, SKY1, 0.8).map(Math.round) + ')'); sg.addColorStop(1, 'rgb(' + SKY1.map(Math.round) + ')');
        c.fillStyle = sg; c.fillRect(0, -oy, FW, FH);
        c.fillStyle = 'rgba(255,255,255,.75)';
        for (let i = 0; i < 6; i++) { const cx = ((i * 137 + this.t3 * (4 + i)) % (FW + 200)) - 100, cy = -oy + 90 + (i * 53) % 160; c.beginPath(); c.ellipse(cx, cy, 52 + i * 6, 16 + i * 2, 0, 0, TAU); c.ellipse(cx + 34, cy + 6, 36, 13, 0, 0, TAU); c.ellipse(cx - 30, cy + 7, 32, 12, 0, 0, TAU); c.fill(); }
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 5, rand(-1, 1) * this.shake * 5);
        /* camera */
        const dist = 12.5, pitch = 0.46, tx = this.x, ty = this.y + 1.3, tz = this.z;
        const cxp = tx + Math.sin(this.yaw) * Math.cos(pitch) * dist, cyp = ty + Math.sin(pitch) * dist, czp = tz + Math.cos(this.yaw) * Math.cos(pitch) * dist;
        let fx = tx - cxp, fy = ty - cyp, fz = tz - czp; const fl = Math.hypot(fx, fy, fz); fx /= fl; fy /= fl; fz /= fl;
        let rx = -fz, rz = fx; const rl = Math.hypot(rx, rz); rx /= rl; rz /= rl;
        const U = [-rz * fy, rz * fx - rx * fz, rx * fy];
        const F = h * 0.95, cx0 = w / 2, cy0 = h * 0.5;
        const proj = p => { const vx = p[0] - cxp, vy = p[1] - cyp, vz = p[2] - czp; const z = vx * fx + vy * fy + vz * fz; return [cx0 + (vx * rx + vz * rz) / z * F, cy0 - (vx * U[0] + vy * U[1] + vz * U[2]) / z * F, z]; };
        const items = [];
        const addObj = (faces, x, y, z, r, bias) => { const d = Math.hypot(x - cxp, y - cyp, z - czp); if (d > 220) return; items.push({ key: d + r + (bias || 0), faces }); };
        DEC.forEach(d => addObj(d.faces, d.x, d.y, d.z, d.r));
        PL.forEach(p => addObj(p.faces, p.x, p.y, p.z, p.r));
        /* shadow */
        const sup = this.plat(this.x, this.z);
        if (sup && sup.y <= this.y + 0.3) { const sh = []; for (let i = 0; i < 10; i++) { const a = TAU * i / 10; sh.push([this.x + Math.cos(a) * 0.55, sup.y + 0.04, this.z + Math.sin(a) * 0.55]); } items.push({ key: Math.hypot(sup.x - cxp, sup.y - cyp, sup.z - czp) + sup.r - 0.01, faces: [{ v: sh, n: [0, 1, 0], col: [20, 30, 50], alpha: 0.3, flat: true }] }); }
        /* orbs */
        this.orbs.forEach(o => {
          if (o.got) return; const bob = Math.sin(this.t3 * 2.4 + o.ph) * 0.18, f = []; sphF(f, o.x, o.y + bob, o.z, 0.55, 8, 5, hex('#9a6bff'), true);
          { const q = []; boxF(q, o.x, o.y + bob, o.z, 0.2, 1.3, 0.2, hex('#ffe16b'), this.t3 * 2); q.forEach(z => { z.emit = true; f.push(z); }); }
          addObj(f, o.x, o.y, o.z, 0.2, -0.5);
        });
        /* foes */
        this.foes.forEach(e => {
          const f = []; const k = e.alive ? 1 : e.sq; if (k <= 0.02) return;
          sphF(f, e.x, e.y + (e.alive ? 0 : -0.3), e.z, 0.65 * (e.alive ? 1 : 1), 8, 5, hex('#d6403a'));
          const ea = e.a + Math.PI / 2; boxF(f, e.x + Math.cos(ea) * 0.5, e.y + 0.2, e.z + Math.sin(ea) * 0.5, 0.25, 0.3, 0.2, hex('#ffffff'), 0);
          if (!e.alive) f.forEach(q => q.v.forEach(p => { p[1] = e.y - 0.3 + (p[1] - (e.y - 0.3)) * 0.3; }));
          addObj(f, e.x, e.y, e.z, 0.2, -0.5);
        });
        /* player */
        {
          const f = [], bl = this.invuln > 0 && Math.floor(this.t3 * 18) % 2 ? 1 : 0; if (!bl) {
            const sq = 1 - this.squash * 0.25 * (this.squash > 0 ? 1 : 0), hood = hex('#7b4fd6'), skin = hex('#f2c9a0'), dark = hex('#2b2b3a');
            const fy2 = this.face, s = Math.sin(fy2), cc = Math.cos(fy2), lx = (px, pz) => [this.x + px * cc + pz * s, this.z - px * s + pz * cc];
            const swing = Math.sin(this.run) * 0.4 * (this.grounded ? 1 : 0);
            [[-0.2, swing], [0.2, -swing]].forEach(l => { const q = lx(l[0], l[1]); boxF(f, q[0], this.y + 0.28, q[1], 0.28, 0.56, 0.3, dark, fy2); });
            const tq = lx(0, 0); boxF(f, tq[0], this.y + 0.95 * sq, tq[1], 0.86, 0.78, 0.55, hood, fy2);
            const pk = lx(0, 0.31); boxF(f, pk[0], this.y + 0.85 * sq, pk[1], 0.5, 0.22, 0.04, hex('#6140b4'), fy2);
            [[-0.52, -swing], [0.52, swing]].forEach(l => { const q = lx(l[0], l[1] * 0.5); boxF(f, q[0], this.y + 0.9 * sq, q[1], 0.2, 0.62, 0.22, hood, fy2); });
            const hq = lx(0, 0); sphF(f, hq[0], this.y + 1.58 * sq, hq[1], 0.42, 8, 5, skin);
            const hb = lx(0, -0.08); sphF(f, hb[0], this.y + 1.64 * sq, hb[1], 0.5, 8, 5, hood);
            const e1 = lx(-0.15, 0.4), e2 = lx(0.15, 0.4); boxF(f, e1[0], this.y + 1.6 * sq, e1[1], 0.09, 0.14, 0.05, dark, fy2); boxF(f, e2[0], this.y + 1.6 * sq, e2[1], 0.09, 0.14, 0.05, dark, fy2);
          }
          if (f.length) addObj(f, this.x, this.y + 0.8, this.z, 0.1, -0.5);
        }
        items.sort((a, b) => b.key - a.key);
        for (const it of items) {
          const list = [];
          for (const f of it.faces) {
            let mx = 0, my = 0, mz = 0; const n = f.v.length; for (let i = 0; i < n; i++) { mx += f.v[i][0]; my += f.v[i][1]; mz += f.v[i][2]; } mx /= n; my /= n; mz /= n;
            const dx = cxp - mx, dy = cyp - my, dz = czp - mz;
            if (!f.flat && f.n[0] * dx + f.n[1] * dy + f.n[2] * dz <= 0) continue;
            const z = -(dx * fx + dy * fy + dz * fz); if (z < 0.4) continue;
            list.push([z, f]);
          }
          list.sort((a, b) => b[0] - a[0]);
          for (const [z, f] of list) {
            const pts = f.v.map(proj); if (pts.some(p => p[2] < 0.3)) continue;
            let lam = f.emit ? 1 : 0.52 + 0.48 * Math.max(0, f.n[0] * LGT[0] + f.n[1] * LGT[1] + f.n[2] * LGT[2]);
            let col = [f.col[0] * lam, f.col[1] * lam, f.col[2] * lam];
            const fg = clamp((z - 26) / 70, 0, 0.9); if (fg > 0 && !f.alpha) col = mixc(col, FOG, fg);
            const css = 'rgb(' + Math.round(col[0]) + ',' + Math.round(col[1]) + ',' + Math.round(col[2]) + ')';
            c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath();
            if (f.alpha) { c.globalAlpha = f.alpha; c.fillStyle = css; c.fill(); c.globalAlpha = 1; } else { c.fillStyle = css; c.fill(); c.strokeStyle = css; c.lineWidth = 0.8; c.stroke(); }
          }
        }
        c.restore();
        /* HUD + stick */
        txt(c, 'GALAXIES ' + this.got + '/' + NORB, 14, 22, 13, '#ffffff', 'left', MONO);
        const tl = Math.max(0, Math.ceil(this.time)); txt(c, tl + 's', w - 14, 24, 24, tl <= 10 ? '#ff5a5a' : '#ffffff', 'right');
        if (this.stick) { c.globalAlpha = 0.4; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(this.stick.ox, this.stick.oy, 46, 0, TAU); c.fill(); c.globalAlpha = 0.8; c.beginPath(); c.arc(this.stick.px, this.stick.py, 20, 0, TAU); c.fill(); c.globalAlpha = 1; }
        drawFloats(c, this);
        if (this.state === 'run' && this.t3 < 99999 && !this.stick && this.got === 0 && this.time > TIME - 6) txt(c, 'drag left to move · tap right to jump', w / 2, h - 24, 12, '#ffffff', 'center', MONO);
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

