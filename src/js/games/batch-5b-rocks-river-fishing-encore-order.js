  /* ===== stage 5b: rocks, river hop, fishing, encore, order up ===== */

  function makeRocks(sk) {
    // The game runs in a "virtual" field. On big screens (desktop fullscreen) the camera zooms in so the
    // field stays about phone-sized: ship, rocks and speeds scale up together instead of the ship crawling
    // across an empty monitor. On phones z stays 1, so nothing changes there.
    const REF = 430;
    return Object.assign({
      sk, hold: true, title: 'Space Rocks', how: 'Drag to fly. Your ship auto-fires at the nearest rock. Rocks split when shot.',
      state: 'ready', score: 0, best: 0, lives: 3, dead: 0, shake: 0, flash: 0, floats: [], ship: null, rocks: [], bl: [], tx: 0, ty: 0, cd: 0, inv: 0, wave: 1, t: 0, parts: [], z: 1, vw: 0, vh: 0,
      geo() {
        const z = Math.max(1, Math.min(this.w, this.h) / REF), vw = this.w / z, vh = this.h / z;
        if (this.vw && (Math.abs(vw - this.vw) > 0.5 || Math.abs(vh - this.vh) > 0.5)) {
          const kx = vw / this.vw, ky = vh / this.vh, sc = o => { o.x *= kx; o.y *= ky; };
          if (this.ship) sc(this.ship); this.rocks.forEach(sc); this.bl.forEach(sc); this.parts.forEach(sc); this.floats.forEach(sc); this.tx *= kx; this.ty *= ky;
        }
        this.z = z; this.vw = vw; this.vh = vh;
      },
      layout() { this.geo(); },
      spawn(n) { const W = this.vw, H = this.vh; for (let i = 0; i < n; i++) { const a = rand(0, TAU), d = Math.max(W, H) * 0.6; this.rocks.push(this.rock(W / 2 + Math.cos(a) * d * 0.7, H / 2 + Math.sin(a) * d * 0.7, 34, a + Math.PI + rand(-0.5, 0.5))); } },
      rock(x, y, r, a) { const n = 9, sp = rand(30, 70) * (1 + this.wave * 0.06), vs = []; for (let i = 0; i < n; i++) vs.push(rand(0.75, 1.15)); return { x, y, r, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, rot: rand(0, TAU), vr: rand(-1, 1), vs }; },
      reset() { this.vw = 0; this.geo(); const W = this.vw, H = this.vh; this.ship = { x: W / 2, y: H / 2, a: -Math.PI / 2 }; this.tx = W / 2; this.ty = H / 2; this.rocks = []; this.bl = []; this.parts = []; this.score = 0; this.lives = 3; this.wave = 1; this.cd = 0; this.inv = 1.5; this.floats = []; this.spawn(4); this.state = 'ready'; },
      enter() { this.reset(); },
      bind(cv) { const mv = e => { const p = ptrPos(cv, e); this.tx = p[0] / this.z; this.ty = p[1] / this.z; }; cv.addEventListener('pointerdown', e => { if (this.kick()) return; mv(e); try { cv.setPointerCapture(e.pointerId); } catch (_) {} }); cv.addEventListener('pointermove', mv); },
      key(e) { if (this.state !== 'run') return false; const s = this.ship, st = 40; if (e.type !== 'keydown') return false; if (e.code === 'ArrowLeft') this.tx = s.x - st * 3; else if (e.code === 'ArrowRight') this.tx = s.x + st * 3; else if (e.code === 'ArrowUp') this.ty = s.y - st * 3; else if (e.code === 'ArrowDown') this.ty = s.y + st * 3; else return false; return true; },
      burst(x, y, n, col) { for (let i = 0; i < n; i++) { const a = rand(0, TAU), s = rand(40, 160); this.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.3, 0.7), c: col }); } },
      tick(dt) {
        this.geo(); this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return; this.t += dt; const s = this.ship, w = this.vw, h = this.vh;
        const dx = this.tx - s.x, dy = this.ty - s.y, d = Math.hypot(dx, dy); if (d > 6) { const sp = Math.min(d * 6, 260); s.x += dx / d * sp * dt; s.y += dy / d * sp * dt; }
        s.x = clamp(s.x, 12, w - 12); s.y = clamp(s.y, 12, h - 12); this.inv = Math.max(0, this.inv - dt);
        let near = null, nd = 1e9; this.rocks.forEach(r => { const q = Math.hypot(r.x - s.x, r.y - s.y); if (q < nd) { nd = q; near = r; } });
        if (near) { const ta = Math.atan2(near.y - s.y, near.x - s.x); let da = ta - s.a; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; s.a += da * Math.min(1, dt * 14); } else if (d > 6) s.a = Math.atan2(dy, dx);
        this.cd -= dt; if (this.cd <= 0 && near && nd < 360) { this.cd = 0.28; this.bl.push({ x: s.x + Math.cos(s.a) * 14, y: s.y + Math.sin(s.a) * 14, vx: Math.cos(s.a) * 420, vy: Math.sin(s.a) * 420, life: 1 }); sfx(780, 0.05, 0.035, 'square'); }
        this.bl.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; }); this.bl = this.bl.filter(b => b.life > 0 && b.x > -10 && b.y > -10 && b.x < w + 10 && b.y < h + 10);
        this.rocks.forEach(r => { r.x += r.vx * dt; r.y += r.vy * dt; r.rot += r.vr * dt; if (r.x < -r.r) r.x = w + r.r; if (r.x > w + r.r) r.x = -r.r; if (r.y < -r.r) r.y = h + r.r; if (r.y > h + r.r) r.y = -r.r; });
        this.bl.forEach(b => { this.rocks.forEach(r => { if (!b.dead && !r.dead && Math.hypot(b.x - r.x, b.y - r.y) < r.r) { b.dead = true; r.dead = true; const pts = r.r > 24 ? 20 : r.r > 14 ? 50 : 100; this.score += pts; this.best = Math.max(this.best, this.score); this.floats.push({ t: '+' + pts, x: r.x, y: r.y, age: 0, c: 'good' }); this.burst(r.x, r.y, 10, SK.pal[2]); sfx(160, 0.2, 0.06, 'sawtooth'); if (r.r > 14) { for (let k = 0; k < 2; k++) this.rocks.push(this.rock(r.x, r.y, r.r * 0.55, rand(0, TAU))); } } }); });
        this.bl = this.bl.filter(b => !b.dead); this.rocks = this.rocks.filter(r => !r.dead);
        if (!this.inv) this.rocks.forEach(r => { if (!this.inv && Math.hypot(r.x - s.x, r.y - s.y) < r.r + 6) { this.inv = 1.6; this.burst(s.x, s.y, 18, SK.pal[0]); buzz(40); this.hurt('Hit!', s.x, s.y); } });
        this.parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }); this.parts = this.parts.filter(p => p.life > 0);
        if (!this.rocks.length && this.state === 'run') { this.wave++; this.score += 100; this.floats.push({ t: 'Wave ' + this.wave, x: w / 2, y: h / 2, age: 0, c: 'good' }); this.spawn(3 + this.wave); JING('coin'); }
      },
      draw() {
        this.geo(); const c = this.ctx, W = this.w, sk = SK, s = this.ship, z = this.z, w = this.vw, h = this.vh; drawBg(c, W, this.h);
        c.save(); c.scale(z, z);
        const ns = Math.round(40 * Math.max(1, (w * h) / (REF * 640))); c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < ns; i++) c.fillRect((i * 97) % w, (i * 53 + this.t * 6 * (1 + i % 3)) % h, 1.5, 1.5);
        c.lineWidth = 2.5; c.lineJoin = 'round'; this.rocks.forEach(r => { c.strokeStyle = sk.fg; c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); r.vs.forEach((v, i) => { const a = r.rot + i / r.vs.length * TAU, x = r.x + Math.cos(a) * r.r * v, y = r.y + Math.sin(a) * r.r * v; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); c.fill(); c.stroke(); });
        this.bl.forEach(b => dot(c, b.x, b.y, 3, sk.pal[1], { lw: 0 })); this.parts.forEach(p => { c.globalAlpha = clamp(p.life * 2, 0, 1); dot(c, p.x, p.y, 2.5, p.c, { lw: 0 }); c.globalAlpha = 1; });
        if (this.state !== 'dead' && (this.inv <= 0 || Math.floor(this.inv * 10) % 2)) { c.save(); c.translate(s.x, s.y); c.rotate(s.a); c.fillStyle = sk.pal[0]; c.strokeStyle = sk.fg; c.lineWidth = 2; c.beginPath(); c.moveTo(14, 0); c.lineTo(-10, -9); c.lineTo(-5, 0); c.lineTo(-10, 9); c.closePath(); c.fill(); c.stroke(); c.restore(); }
        drawFloats(c, this); c.restore();
        // HUD in screen space, scaled up a bit less than the world so it stays tidy in the corners
        const u = Math.min(z, 1.8); c.save(); c.scale(u, u); const hw = W / u;
        txt(c, String(this.score), 16, 26, 26, sk.fg, 'left'); txt(c, 'WAVE ' + this.wave, hw - 14, 22, 12, sk.dim, 'right', MONO); for (let i = 0; i < this.lives; i++) { c.fillStyle = sk.pal[0]; c.beginPath(); c.moveTo(hw - 14 - i * 18, 34); c.lineTo(hw - 24 - i * 18, 52); c.lineTo(hw - 4 - i * 18, 52); c.fill(); }
        c.restore();
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  function makeRiver(sk) {
    const COLS = 9;
    return Object.assign({
      sk, hold: true, title: 'Log Hop', how: 'Tap above, below, left or right of the frog to hop. Dodge cars, ride logs.',
      state: 'ready', score: 0, best: 0, lives: 3, dead: 0, shake: 0, flash: 0, floats: [], fr: 0, fc: 4, fx: 0, lanes: [], maxRow: 0, t: 0, ride: null, hopT: 0, goals: 0,
      geom() { this.rows = 11; this.cs = Math.floor(Math.min(this.w / COLS, (this.h - 50) / this.rows)); this.gx = Math.floor((this.w - this.cs * COLS) / 2); this.gy = this.h - this.cs * this.rows - 8; },
      layout() { this.geom(); },
      mkLanes() { const L = []; for (let r = 0; r < 11; r++) { let type = 'safe'; if (r >= 1 && r <= 4) type = 'road'; else if (r >= 6 && r <= 9) type = 'river'; if (r === 0 || r === 5) type = 'safe'; if (r === 10) type = 'goal'; const lane = { r, type, items: [], v: 0 }; if (type === 'road' || type === 'river') { lane.v = (rand(0.9, 1.9) + r * 0.05) * (r % 2 ? 1 : -1) * this.cs * (type === 'road' ? 1.5 : 0.9); const gap = type === 'road' ? rand(3.2, 5.2) : rand(2.8, 4); const len = type === 'road' ? 1 : Math.floor(rand(2, 4)); for (let x = rand(0, 2); x < COLS + 6; x += gap + len) lane.items.push({ x: x * this.cs, len: len * this.cs }); lane.span = (COLS + 8) * this.cs; } L.push(lane); } return L; },
      reset() { this.geom(); this.lanes = this.mkLanes(); this.fr = 0; this.fc = 4; this.fx = this.fc * this.cs + this.cs / 2; this.maxRow = 0; this.score = 0; this.lives = 3; this.ride = null; this.floats = []; this.t = 0; this.goals = 0; this.state = 'ready'; },
      enter() { this.reset(); },
      hop(dr, dc) { if (this.state !== 'run') return; const nr = clamp(this.fr + dr, 0, 10); this.fr = nr; this.fx = clamp(this.fx + dc * this.cs, this.cs / 2, COLS * this.cs - this.cs / 2); sfx([392, 440, 523, 587, 659, 784][nr % 6], 0.25, 0.03, 'sine'); if (nr > this.maxRow) { this.maxRow = nr; this.score += 10; this.best = Math.max(this.best, this.score); } if (nr === 10) { this.goals++; this.score += 50; this.best = Math.max(this.best, this.score); this.floats.push({ t: 'Made it! +50', x: this.w / 2, y: this.gy + 10, age: 0, c: 'good' }); JING('coin'); this.fr = 0; this.fx = (COLS / 2) * this.cs; this.maxRow = 0; this.lanes = this.mkLanes(); this.lanes.forEach(l => { l.v *= 1 + this.goals * 0.15; }); } },
      bind(cv) { cv.addEventListener('pointerdown', e => { if (this.kick()) return; const p = ptrPos(cv, e), fx = this.gx + this.fx, fy = this.gy + (10 - this.fr) * this.cs + this.cs / 2, dx = p[0] - fx, dy = p[1] - fy; if (Math.abs(dx) > Math.abs(dy)) this.hop(0, dx > 0 ? 1 : -1); else this.hop(dy < 0 ? 1 : -1, 0); }); },
      key(e) { if (this.state !== 'run' || e.type !== 'keydown') return false; if (e.code === 'ArrowUp') this.hop(1, 0); else if (e.code === 'ArrowDown') this.hop(-1, 0); else if (e.code === 'ArrowLeft') this.hop(0, -1); else if (e.code === 'ArrowRight') this.hop(0, 1); else return false; return true; },
      die(label) { this.fr = 0; this.fx = (COLS / 2) * this.cs; this.maxRow = 0; buzz(30); sfx(262, 0.5, 0.04, 'sine'); sfx(196, 0.7, 0.03, 'sine'); this.hurt(label, this.gx + this.fx, this.gy + 10 * this.cs); },
      tick(dt) {
        this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return; this.t += dt; const cs = this.cs;
        this.lanes.forEach(l => { l.items.forEach(it => { it.x += l.v * dt; if (l.v > 0 && it.x > l.span - 2 * cs) it.x -= l.span; if (l.v < 0 && it.x < -it.len - 2 * cs) it.x += l.span; }); });
        const ln = this.lanes[this.fr]; if (!ln) return; const fl = this.fx - cs * 0.3, fr_ = this.fx + cs * 0.3;
        if (ln.type === 'road') { if (ln.items.some(it => fr_ > it.x && fl < it.x + it.len)) this.die('Splat'); }
        else if (ln.type === 'river') { const lg = ln.items.find(it => this.fx > it.x && this.fx < it.x + it.len); if (lg) { this.fx += ln.v * dt; if (this.fx < 0 || this.fx > COLS * cs) this.die('Swept away'); } else this.die('Splash'); }
      },
      draw() {
        const c = this.ctx, w = this.w, sk = SK, cs = this.cs; drawBg(c, w, this.h);
        this.lanes.forEach(l => { const Y = this.gy + (10 - l.r) * cs; c.fillStyle = l.type === 'road' ? sk.pal[3] : l.type === 'river' ? sk.pal[2] : l.type === 'goal' ? sk.good : sk.panel; c.fillRect(this.gx, Y, cs * COLS, cs); if (l.type === 'road') { c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < COLS; i++) c.fillRect(this.gx + i * cs + cs * 0.2, Y + cs - 2, cs * 0.6, 2); }
          l.items.forEach(it => { const x = this.gx + it.x; if (x + it.len < this.gx || x > this.gx + cs * COLS) return; c.save(); c.beginPath(); c.rect(this.gx, Y, cs * COLS, cs); c.clip(); if (l.type === 'road') { box(c, x + 2, Y + cs * 0.18, it.len - 4, cs * 0.64, { fill: sk.pal[(l.r + 1) % 3], r: 5, hard: 0, soft: 0, lw: sk.lw ? 2 : 0 }); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(x + (l.v > 0 ? it.len * 0.62 : it.len * 0.12), Y + cs * 0.26, it.len * 0.26, cs * 0.2); } else { box(c, x, Y + cs * 0.16, it.len, cs * 0.68, { fill: sk.pal[1], r: cs * 0.3, hard: 0, soft: 0, lw: sk.lw ? 2 : 0 }); c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 2; for (let k = 1; k < it.len / cs; k++) { c.beginPath(); c.moveTo(x + k * cs, Y + cs * 0.2); c.lineTo(x + k * cs, Y + cs * 0.8); c.stroke(); } } c.restore(); }); });
        if (this.state !== 'dead') { const X = this.gx + this.fx, Y = this.gy + (10 - this.fr) * cs + cs / 2; dot(c, X, Y + 2, cs * 0.34, '#2e8b3a', { lw: sk.lw ? 2 : 0 }); dot(c, X - cs * 0.14, Y - cs * 0.2, cs * 0.12, '#fff', { lw: 0 }); dot(c, X + cs * 0.14, Y - cs * 0.2, cs * 0.12, '#fff', { lw: 0 }); dot(c, X - cs * 0.14, Y - cs * 0.2, cs * 0.05, '#000', { lw: 0 }); dot(c, X + cs * 0.14, Y - cs * 0.2, cs * 0.05, '#000', { lw: 0 }); }
        txt(c, String(this.score), 16, 26, 26, sk.fg, 'left'); txt(c, 'HOME x' + this.goals, w / 2, 22, 12, sk.dim, 'center', MONO); for (let i = 0; i < this.lives; i++) dot(c, w - 18 - i * 20, 26, 7, '#2e8b3a', { lw: 0 });
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  function makeFishing(sk) {
    return Object.assign({
      sk, hold: true, title: 'Fishing', how: 'Drag your hook through the water. Touch fish to catch them. Avoid jellyfish and boots!',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], hx: 0, hy: 0, tx: 0, ty: 0, fish: [], t: 0, left: 45, caught: 0, bub: [],
      geom() { this.wl = 90; },
      layout() { this.geom(); },
      mk(kind) { const dir = Math.random() < 0.5 ? 1 : -1, y = rand(this.wl + 40, this.h - 30), deep = (y - this.wl) / (this.h - this.wl); const f = { kind, x: dir > 0 ? -40 : this.w + 40, y, dir, v: rand(40, 100) * (kind === 'jelly' ? 0.5 : 1), val: kind === 'fish' ? Math.round(10 + deep * 40) : kind === 'jelly' ? -30 : -15, sz: kind === 'fish' ? 10 + deep * 14 : 14, ph: rand(0, TAU), hue: Math.floor(rand(0, 4)) }; return f; },
      reset() { this.geom(); this.hx = this.tx = this.w / 2; this.hy = this.ty = this.wl + 40; this.fish = []; for (let i = 0; i < 7; i++) { const f = this.mk('fish'); f.x = rand(0, this.w); this.fish.push(f); } this.score = 0; this.left = 45; this.t = 0; this.caught = 0; this.floats = []; this.state = 'ready'; },
      enter() { this.reset(); },
      bind(cv) { const mv = e => { const p = ptrPos(cv, e); this.tx = p[0]; this.ty = Math.max(this.wl + 10, p[1] - 30); }; cv.addEventListener('pointerdown', e => { if (this.kick()) return; mv(e); try { cv.setPointerCapture(e.pointerId); } catch (_) {} }); cv.addEventListener('pointermove', mv); },
      key(e) { if (this.state !== 'run' || e.type !== 'keydown') return false; if (e.code === 'ArrowLeft') this.tx -= 50; else if (e.code === 'ArrowRight') this.tx += 50; else if (e.code === 'ArrowUp') this.ty -= 50; else if (e.code === 'ArrowDown') this.ty += 50; else return false; this.tx = clamp(this.tx, 10, this.w - 10); this.ty = clamp(this.ty, this.wl + 10, this.h - 10); return true; },
      tick(dt) {
        this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return; this.t += dt; this.left -= dt; if (this.left <= 0) { this.msg = this.caught + ' fish caught'; this.state = 'dead'; this.dead = 0; JING(this.score > 150 ? 'win' : 'over'); return; }
        this.hx += (this.tx - this.hx) * Math.min(1, dt * 7); this.hy += (this.ty - this.hy) * Math.min(1, dt * 7);
        if (this.fish.length < 10 && Math.random() < dt * 1.6) this.fish.push(this.mk(Math.random() < 0.7 ? 'fish' : Math.random() < 0.6 ? 'jelly' : 'boot'));
        this.fish.forEach(f => { f.x += f.dir * f.v * dt; f.ph += dt * 3; if (f.kind === 'jelly') f.y += Math.sin(f.ph) * 20 * dt; if (f.kind === 'boot') f.y += 8 * dt; if (!f.dead && Math.hypot(f.x - this.hx, f.y - this.hy) < f.sz + 6) { f.dead = true; this.score = Math.max(0, this.score + f.val); this.best = Math.max(this.best, this.score); if (f.kind === 'fish') { this.caught++; sfx(700, 0.1, 0.06, 'triangle'); } else { sfx(140, 0.25, 0.06, 'sawtooth'); this.shake = 0.4; this.flash = 0.25; buzz(30); } this.floats.push({ t: (f.val > 0 ? '+' : '') + f.val, x: f.x, y: f.y, age: 0, c: f.val > 0 ? 'good' : 'bad' }); } });
        this.fish = this.fish.filter(f => !f.dead && f.x > -60 && f.x < this.w + 60 && f.y < this.h + 40);
        if (Math.random() < dt * 4) this.bub.push({ x: rand(0, this.w), y: this.h, v: rand(20, 60) }); this.bub.forEach(b => b.y -= b.v * dt); this.bub = this.bub.filter(b => b.y > this.wl);
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK; drawBg(c, w, h);
        const g = c.createLinearGradient(0, this.wl, 0, h); g.addColorStop(0, sk.pal[2]); g.addColorStop(1, sk.bg[1]); c.fillStyle = g; c.fillRect(0, this.wl, w, h - this.wl);
        c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); for (let x = 0; x <= w; x += 8) { const y = this.wl + Math.sin(x / 18 + this.t * 2) * 3; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
        c.fillStyle = 'rgba(255,255,255,.35)'; this.bub.forEach(b => { c.beginPath(); c.arc(b.x, b.y, 2.5, 0, TAU); c.fill(); });
        this.fish.forEach(f => { c.save(); c.translate(f.x, f.y); c.scale(f.dir, 1);
          if (f.kind === 'fish') { const col = sk.pal[f.hue % 4]; c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, f.sz, f.sz * 0.6, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-f.sz * 0.8, 0); c.lineTo(-f.sz * 1.5, -f.sz * 0.6 + Math.sin(f.ph * 2) * 3); c.lineTo(-f.sz * 1.5, f.sz * 0.6 + Math.sin(f.ph * 2) * 3); c.fill(); dot(c, f.sz * 0.5, -f.sz * 0.12, f.sz * 0.13, '#fff', { lw: 0 }); dot(c, f.sz * 0.54, -f.sz * 0.12, f.sz * 0.06, '#000', { lw: 0 }); }
          else if (f.kind === 'jelly') { c.fillStyle = 'rgba(255,120,200,.85)'; c.beginPath(); c.arc(0, 0, 14, Math.PI, 0); c.fill(); c.strokeStyle = 'rgba(255,120,200,.8)'; c.lineWidth = 2; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 5, 0); c.quadraticCurveTo(i * 5 + Math.sin(f.ph + i) * 5, 10, i * 5, 20); c.stroke(); } }
          else { c.fillStyle = '#6b4a2b'; c.fillRect(-8, -12, 10, 18); c.fillRect(-8, 2, 20, 8); }
          c.restore(); });
        c.strokeStyle = sk.fg; c.lineWidth = 1.5; c.beginPath(); c.moveTo(this.hx, 0); c.lineTo(this.hx, this.hy); c.stroke(); c.lineWidth = 3; c.beginPath(); c.arc(this.hx, this.hy + 4, 6, 0.2, Math.PI + 0.2); c.stroke(); dot(c, this.hx, this.hy - 2, 3, sk.pal[0], { lw: 0 });
        txt(c, String(this.score), 16, 26, 28, sk.fg, 'left'); txt(c, Math.ceil(this.left) + 's', w - 14, 26, 22, this.left < 10 ? sk.bad : sk.fg, 'right', MONO); txt(c, this.caught + ' caught', w / 2, 20, 11, sk.dim, 'center', MONO);
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  function makeEncore(sk) {
    const LANES = 4;
    return Object.assign({
      sk, hold: true, title: 'Encore', how: 'Tap the lane as each note hits the line. Keep your combo alive.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], notes: [], t: 0, combo: 0, maxc: 0, hp: 1, glow: [0, 0, 0, 0], total: 0, hit: 0, bpm: 120, nextBeat: 0, beatN: 0, seed: 0,
      geom() { this.ly = this.h - 80; this.lw = this.w / LANES; this.speed = this.h * 0.8; },
      layout() { this.geom(); },
      reset() { this.geom(); this.notes = []; this.t = 0; this.combo = 0; this.maxc = 0; this.hp = 1; this.score = 0; this.total = 0; this.hit = 0; this.beatN = 0; this.nextBeat = 0.8; this.glow = [0, 0, 0, 0]; this.floats = []; this.state = 'ready'; },
      enter() { this.reset(); },
      press(l) {
        if (this.state !== 'run') return; this.glow[l] = 0.2; let best = null, bd = 1e9; this.notes.forEach(n => { if (n.l === l && !n.done) { const d = Math.abs(n.y - this.ly); if (d < bd) { bd = d; best = n; } } });
        if (!best || bd > 70) { this.combo = 0; this.hp = Math.max(0, this.hp - 0.03); sfx(120, 0.06, 0.04, 'square'); if (this.hp <= 0) this.finish(); return; }
        best.done = true; const q = bd < 18 ? 'PERFECT' : bd < 40 ? 'GOOD' : 'OK', pts = (q === 'PERFECT' ? 100 : q === 'GOOD' ? 60 : 25) * (1 + Math.floor(this.combo / 10) * 0.5); this.combo++; this.maxc = Math.max(this.maxc, this.combo); this.hit++; this.score += Math.round(pts); this.best = Math.max(this.best, this.score); this.hp = Math.min(1, this.hp + 0.015);
        this.floats.push({ t: q, x: l * this.lw + this.lw / 2, y: this.ly - 30, age: 0, c: q === 'OK' ? 'bad' : 'good' }); sfx([392, 494, 587, 698][l] * (q === 'PERFECT' ? 1.5 : 1), 0.12, 0.07, 'triangle');
      },
      bind(cv) { cv.addEventListener('pointerdown', e => { if (this.kick()) return; this.press(clamp(Math.floor(ptrPos(cv, e)[0] / this.lw), 0, LANES - 1)); }); },
      key(e) { if (e.type !== 'keydown') return false; const m = { KeyD: 0, KeyF: 1, KeyJ: 2, KeyK: 3, ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3 }[e.code]; if (m == null) return false; this.press(m); return true; },
      tick(dt) {
        this.decay(dt); this.glow = this.glow.map(g => Math.max(0, g - dt)); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return; this.t += dt;
        const bpm = 110 + Math.min(70, this.t * 1.4), beat = 60 / bpm; if (this.t >= this.nextBeat) { this.nextBeat += beat / 2; this.beatN++; const dens = Math.min(0.75, 0.3 + this.t / 120); const r = ((this.beatN * 2654435761 >>> 0) % 1000) / 1000; if (r < dens) { const l = (this.beatN * 7 + Math.floor(r * 100)) % LANES; this.notes.push({ l, y: -20, done: false }); if (r < dens * 0.18 && this.t > 20) this.notes.push({ l: (l + 2) % LANES, y: -20, done: false }); } }
        const sp = this.speed * (1 + Math.min(0.5, this.t / 150)); this.notes.forEach(n => { n.y += sp * dt; if (!n.done && n.y > this.ly + 70) { n.done = true; n.miss = true; this.combo = 0; this.hp = Math.max(0, this.hp - 0.09); this.total++; this.floats.push({ t: 'MISS', x: n.l * this.lw + this.lw / 2, y: this.ly - 30, age: 0, c: 'bad' }); this.flash = 0.2; if (this.hp <= 0) { this.msg = 'Max combo ' + this.maxc; this.finish(); this.msg = 'Max combo ' + this.maxc; } } else if (n.done && !n.miss && !n.cnt) { n.cnt = 1; this.total++; } });
        this.notes = this.notes.filter(n => n.y < this.h + 40 && !(n.done && !n.miss));
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK; drawBg(c, w, h);
        for (let l = 0; l < LANES; l++) { c.fillStyle = 'rgba(255,255,255,' + (0.04 + this.glow[l] * 0.9) + ')'; c.fillRect(l * this.lw, 0, this.lw, h); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(l * this.lw, 0, 1.5, h); }
        c.fillStyle = sk.fg; c.fillRect(0, this.ly - 2, w, 4); for (let l = 0; l < LANES; l++) { c.strokeStyle = sk.pal[l]; c.lineWidth = 3; c.strokeRect(l * this.lw + 8, this.ly - 16, this.lw - 16, 32); }
        this.notes.forEach(n => { if (n.done && !n.miss) return; const x = n.l * this.lw + 8; c.globalAlpha = n.miss ? 0.3 : 1; box(c, x, n.y - 14, this.lw - 16, 28, { fill: sk.pal[n.l], r: Math.min(sk.r + 4, 12), hard: 0, soft: 0, lw: sk.lw ? 2 : 0 }); c.globalAlpha = 1; });
        txt(c, String(this.score), 16, 26, 28, sk.fg, 'left'); if (this.combo > 2) txt(c, this.combo + ' combo', w / 2, h * 0.3, 24 + Math.min(14, this.combo * 0.2), sk.pal[1], 'center');
        box(c, 16, 44, w - 32, 8, { fill: 'rgba(255,255,255,.15)', r: 4, hard: 0, soft: 0, lw: 0 }); box(c, 16, 44, Math.max(6, (w - 32) * this.hp), 8, { fill: this.hp < 0.3 ? sk.bad : sk.good, r: 4, hard: 0, soft: 0, lw: 0 });
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  function makeOrder(sk) {
    const ING = [['Bun', '#e0a458'], ['Patty', '#7a3b1d'], ['Cheese', '#ffd23f'], ['Lettuce', '#5cb85c'], ['Tomato', '#e63946']];
    return Object.assign({
      sk, hold: true, title: 'Order Up', how: 'Build each order in the right order by tapping ingredients. Tap SERVE to send it out.',
      state: 'ready', score: 0, best: 0, lives: 3, dead: 0, shake: 0, flash: 0, floats: [], cust: [], plate: [], t: 0, spawnT: 1, served: 0,
      geom() { const w = this.w, h = this.h; this.bw = (w - 28) / 5 - 4; this.by = h - 150; this.pl = h - 230; },
      layout() { this.geom(); },
      reset() { this.geom(); this.cust = []; this.plate = []; this.score = 0; this.lives = 3; this.t = 0; this.spawnT = 0.5; this.served = 0; this.floats = []; this.state = 'ready'; },
      enter() { this.reset(); },
      addCust() { const n = Math.min(5, 2 + Math.floor(Math.random() * (1 + this.served / 4))), o = [0]; for (let i = 1; i < n - 1; i++) o.push(1 + Math.floor(Math.random() * 4)); o.push(0); this.cust.push({ order: o, pat: 1, max: Math.max(14, 28 - this.served * 0.5) + n * 2, x: 0 }); },
      tapIng(i) { if (this.state !== 'run') return; if (this.plate.length < 7) this.plate.push(i); sfx(300 + i * 60, 0.04, 0.04, 'triangle'); },
      serve() { if (this.state !== 'run' || !this.plate.length) return; const idx = this.cust.findIndex(c => c.order.length === this.plate.length && c.order.every((v, k) => v === this.plate[k])); if (idx >= 0) { const c = this.cust[idx], pts = Math.round(20 + c.order.length * 10 + c.pat * 30); this.score += pts; this.best = Math.max(this.best, this.score); this.served++; this.floats.push({ t: '+' + pts, x: this.w / 2, y: this.pl - 20, age: 0, c: 'good' }); this.cust.splice(idx, 1); JING('coin'); } else { this.floats.push({ t: 'Wrong order', x: this.w / 2, y: this.pl - 20, age: 0, c: 'bad' }); this.flash = 0.2; this.shake = 0.3; sfx(120, 0.2, 0.05, 'sawtooth'); } this.plate = []; },
      bind(cv) { cv.addEventListener('pointerdown', e => { if (this.kick()) return; const p = ptrPos(cv, e), bi = Math.floor((p[0] - 14) / (this.bw + 4)); if (p[1] > this.by && p[1] < this.by + this.bw + 10 && bi >= 0 && bi < 5) this.tapIng(bi); else if (p[1] >= this.by + this.bw + 14) { if (p[0] > this.w / 2) this.serve(); else this.plate = []; } }); },
      key(e) { if (e.type !== 'keydown') return false; if (e.code >= 'Digit1' && e.code <= 'Digit5') { this.tapIng(+e.code.slice(5) - 1); return true; } if (e.code === 'Enter' || e.code === 'Space') { this.serve(); return true; } if (e.code === 'Backspace') { this.plate = []; return true; } return false; },
      tick(dt) {
        this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return; this.t += dt; this.spawnT -= dt; if (this.spawnT <= 0 && this.cust.length < 3) { this.addCust(); this.spawnT = Math.max(3, 9 - this.served * 0.25); }
        this.cust.forEach(c => { c.pat -= dt / c.max; }); const gone = this.cust.filter(c => c.pat <= 0); if (gone.length) { this.cust = this.cust.filter(c => c.pat > 0); gone.forEach(() => { if (this.state === 'run') this.hurt('Left angry', this.w / 2, 120); }); }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK; drawBg(c, w, h);
        txt(c, String(this.score), 16, 26, 26, sk.fg, 'left'); for (let i = 0; i < this.lives; i++) txt(c, '♥', w - 14 - i * 20, 24, 18, sk.bad, 'right');
        const cw = (w - 28) / 3; for (let i = 0; i < 3; i++) { const c0 = this.cust[i], x = 14 + i * cw; box(c, x + 3, 46, cw - 6, 150, { fill: sk.panel, r: Math.min(sk.r, 10), hard: Math.min(sk.hard, 3), soft: 0, lw: sk.lw }); if (!c0) continue; dot(c, x + cw / 2, 66, 10, sk.pal[i % 4], { lw: 0 }); box(c, x + 10, 82, cw - 20, 6, { fill: 'rgba(0,0,0,.15)', r: 3, hard: 0, soft: 0, lw: 0 }); box(c, x + 10, 82, Math.max(4, (cw - 20) * c0.pat), 6, { fill: c0.pat < 0.35 ? sk.bad : sk.good, r: 3, hard: 0, soft: 0, lw: 0 });
          c0.order.slice().reverse().forEach((v, k) => { box(c, x + 12, 98 + (c0.order.length - 1 - k) * 0 + k * 0, 0, 0, {}); }); const rh = Math.min(15, 92 / c0.order.length); c0.order.slice().reverse().forEach((v, k) => { c.fillStyle = ING[v][1]; c.fillRect(x + 14, 96 + k * rh, cw - 28, rh - 2); }); }
        const px = w / 2; txt(c, 'PLATE', px, this.pl - 4, 11, sk.dim, 'center', MONO); const ph = 18; this.plate.forEach((v, k) => { box(c, px - 44, this.pl + 8 + (this.plate.length - 1 - k) * 0 + (this.plate.length - 1 - k) * 0, 0, 0, {}); }); this.plate.forEach((v, k) => { const y = this.by - 24 - (k + 1) * ph * 0.8; c.fillStyle = ING[v][1]; c.fillRect(px - 46, y, 92, ph - 2); }); c.fillStyle = sk.dim; c.fillRect(px - 60, this.by - 22, 120, 6);
        for (let i = 0; i < 5; i++) { const x = 14 + i * (this.bw + 4); box(c, x, this.by, this.bw, this.bw + 10, { fill: ING[i][1], r: Math.min(sk.r, 10), hard: Math.min(sk.hard, 3), soft: 0, lw: sk.lw }); txt(c, ING[i][0], x + this.bw / 2, this.by + this.bw / 2 + 5, 11, '#ffffff', 'center', MONO); }
        const yy = this.by + this.bw + 18; box(c, 14, yy, (w - 28) / 2 - 4, 40, { fill: sk.panel, r: Math.min(sk.r, 10), hard: Math.min(sk.hard, 3), soft: 0, lw: sk.lw }); txt(c, 'CLEAR', 14 + ((w - 28) / 2 - 4) / 2, yy + 26, 13, sk.pfg, 'center', MONO); box(c, w / 2 + 4, yy, (w - 28) / 2 - 4, 40, { fill: sk.good, r: Math.min(sk.r, 10), hard: Math.min(sk.hard, 3), soft: 0, lw: sk.lw }); txt(c, 'SERVE', w / 2 + 4 + ((w - 28) / 2 - 4) / 2, yy + 26, 13, '#ffffff', 'center', MONO);
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  skin('void', { bg: ['#05050f', '#0b0b24'], pat: 'speck', patc: 'rgba(255,255,255,.08)', fg: '#e8ecff', dim: '#7a82b8', panel: '#15163a', pfg: '#e8ecff', dark: true, line: '#aab4ff', lw: 1.5, r: 3, glow: 6, pal: ['#ff4d6d', '#ffd166', '#7ae582', '#4cc9f0'], good: '#7ae582', bad: '#ff4d6d', font: '"Orbitron","Impact",sans-serif', fw: 700, fs: 0.9, mono: '"Share Tech Mono","Courier New",monospace', mw: 400, ms: 1, dcase: 'upper', veil: 'rgba(5,5,15,.84)', vfg: '#e8ecff', slide: '#05050f', sbgc: '#05050f', sfg: '#e8ecff', sdim: '#8a92c8', stag: '#4cc9f0', tsize: 24, tfw: 700, tls: '.08em', tcase: 'uppercase', frame: 'box-shadow:0 0 0 2px #4cc9f0,0 0 26px rgba(76,201,240,.35)' });
  skin('pond', { bg: ['#9ad65b', '#7cc043'], pat: 'dots', patc: 'rgba(255,255,255,.12)', fg: '#1d3a12', dim: '#4f7a33', panel: '#e9f7c8', pfg: '#1d3a12', line: '#1d3a12', lw: 3, hard: 4, sh: '#1d3a12', r: 14, pal: ['#e8505b', '#f2c14e', '#3b9edb', '#c7b9ff'], good: '#2e8b3a', bad: '#d1344a', font: '"Fredoka","Arial Rounded MT Bold",sans-serif', fw: 700, fs: 1, mono: '"Nunito","Courier New",monospace', mw: 800, ms: 0.9, veil: 'rgba(124,192,67,.85)', vfg: '#1d3a12', slide: '#1d3a12', sbgc: '#1d3a12', sfg: '#eaffd0', sdim: '#a5cf7e', stag: '#f2c14e', tsize: 27, tfw: 700, tls: '0', frame: 'border-radius:22px;box-shadow:0 0 0 3px #1d3a12,6px 6px 0 3px #3f7a22' });
  skin('deep', { bg: ['#9fe2ff', '#1b6ca8'], pat: 'none', patc: 'rgba(255,255,255,.1)', fg: '#ffffff', dim: '#bfe6ff', panel: '#0f4c81', pfg: '#ffffff', dark: true, line: '#ffffff', lw: 0, soft: 8, shc: 'rgba(0,40,90,.4)', r: 14, pal: ['#ff7b54', '#ffd166', '#06d6a0', '#2a6fdb'], good: '#06d6a0', bad: '#ff5e5b', font: '"Baloo 2","Trebuchet MS",sans-serif', fw: 800, fs: 1, mono: '"Nunito","Courier New",monospace', mw: 800, ms: 0.9, veil: 'rgba(15,76,129,.85)', vfg: '#ffffff', slide: '#0f4c81', sbgc: '#0f4c81', sfg: '#ffffff', sdim: '#bfe6ff', stag: '#ffd166', tsize: 27, tfw: 800, tls: '0', frame: 'border-radius:24px;box-shadow:0 12px 30px rgba(0,60,120,.45)' });
  skin('neon', { bg: ['#12001f', '#2a0a47'], pat: 'grid', patc: 'rgba(255,60,200,.12)', fg: '#ffe8ff', dim: '#b06ad0', panel: '#3a0f60', pfg: '#ffe8ff', dark: true, line: '#ff3cc8', lw: 2, r: 8, glow: 10, pal: ['#ff3cc8', '#3cf2ff', '#ffe83c', '#7dff6a'], good: '#7dff6a', bad: '#ff3c5a', font: '"Monoton","Impact",sans-serif', fw: 400, fs: 0.9, mono: '"Space Mono","Courier New",monospace', mw: 700, ms: 0.88, dcase: 'upper', veil: 'rgba(18,0,31,.85)', vfg: '#ffe8ff', slide: '#12001f', sbgc: '#12001f', sfg: '#ffe8ff', sdim: '#c690e6', stag: '#3cf2ff', tsize: 25, tfw: 400, tls: '.05em', tcase: 'uppercase', frame: 'box-shadow:0 0 0 2px #ff3cc8,0 0 28px rgba(255,60,200,.45)' });
  skin('diner', { bg: ['#f6efe0', '#ece1c8'], pat: 'checks', patc: 'rgba(214,40,57,.1)', fg: '#2b2118', dim: '#8d7a62', panel: '#fffaf0', pfg: '#2b2118', line: '#2b2118', lw: 2.5, hard: 3, sh: '#d62839', r: 6, pal: ['#d62839', '#2a9d8f', '#f4a261', '#264653'], good: '#2a9d8f', bad: '#d62839', font: '"Bungee","Impact",sans-serif', fw: 400, fs: 0.82, mono: '"Courier Prime","Courier New",monospace', mw: 700, ms: 0.92, dcase: 'upper', veil: 'rgba(246,239,224,.86)', vfg: '#2b2118', slide: '#d62839', sbgc: '#d62839', sfg: '#fffaf0', sdim: '#ffd3d6', stag: '#ffe8a3', tsize: 24, tfw: 400, tls: '.02em', tcase: 'uppercase', frame: 'border-radius:14px;box-shadow:0 0 0 3px #2b2118,6px 6px 0 3px #d62839' });

  NEW_SLIDES.push(
    mk(makeRocks(SKINS.void), 'Space Rocks', SKINS.void, 'Drag to fly. Your ship fires on its own. Split every rock down to dust.', '#asteroids #space #shooter', 6.2e9, 1.5e9, 410e6, 'rocks'),
    mk(makeRiver(SKINS.pond), 'Log Hop', SKINS.pond, 'Cross the road, hop the river, make it home. The frog is counting on you.', '#frogger #hop #classic', 7.1e9, 1.9e9, 520e6, 'river'),
    mk(makeFishing(SKINS.deep), 'Fishing', SKINS.deep, 'Drag your hook through the deep. Big fish are worth more. Jellyfish are not your friend.', '#fishing #chill #ocean', 3.9e9, 840e6, 190e6, 'fishing'),
    mk(makeEncore(SKINS.neon), 'Encore', SKINS.neon, 'Four lanes, notes falling, tempo rising. Hold your combo.', '#rhythm #music #combo', 9.3e9, 3.1e9, 970e6, 'encore'),
    mk(makeOrder(SKINS.diner), 'Order Up', SKINS.diner, 'Build burgers in the exact order. Customers do not wait forever.', '#cooking #diner #rush', 5.4e9, 1.4e9, 360e6, 'kitchen')
  );

