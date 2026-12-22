  /* --- dungeon adventure: Dungeon Greg --- */
  function makeQuest(sk) {
    const COLS = 9;
    return Object.assign({
      sk, hold: true, title: 'Dungeon Greg', how: 'Drag left to move. Tap right to swing the sword.',
      state: 'ready', score: 0, best: 0, lives: 5, dead: 0, shake: 0, flash: 0, floats: [], map: null, rc: 1, rr: 2, px: 0, py: 0, fx: 0, fy: -1, att: 0, cd: 0, inv: 0, key: false, gems: 0, stick: null, keys: {}, tapAtk: 0, kr: null, t: 0, hp0: 5,
      geom() { this.ts = Math.max(8, Math.floor(Math.min(this.w / COLS, this.h / 11))); this.rows = Math.max(11, Math.floor(this.h / this.ts)); this.ox2 = Math.floor((this.w - COLS * this.ts) / 2); this.oy2 = Math.floor((this.h - this.rows * this.ts) / 2); },
      layout() {
        if (!this.map) { this.geom(); return; }
        /* resized mid-run (e.g. fullscreen): keep the rooms' row count, rescale everything to the new tile size */
        const R = this.rows, ts0 = this.ts; this.ts = Math.max(8, Math.floor(Math.min(this.w / COLS, this.h / R)));
        this.ox2 = Math.floor((this.w - COLS * this.ts) / 2); this.oy2 = Math.floor((this.h - R * this.ts) / 2);
        const k = this.ts / ts0; if (k === 1 || !isFinite(k)) return;
        const sc = o => { if (o) { o.x *= k; o.y *= k; } };
        this.px *= k; this.py *= k;
        this.map.forEach(row => row.forEach(rm => { rm.en.forEach(e => { sc(e); e.kx *= k; e.ky *= k; }); sc(rm.item); if (rm.drops) rm.drops.forEach(sc); }));
      },
      room() { return this.map[this.rr][this.rc]; },
      mkRoom(c, r) {
        const R = this.rows, mid = Math.floor(R / 2), t = []; for (let y = 0; y < R; y++) { t.push([]); for (let x = 0; x < COLS; x++) t[y].push(x === 0 || y === 0 || x === COLS - 1 || y === R - 1 ? 1 : 0); }
        const doors = { n: r > 0, s: r < 2, w: c > 0, e: c < 2 };
        if (doors.n) t[0][4] = 0; if (doors.s) t[R - 1][4] = 0; if (doors.w) t[mid][0] = 0; if (doors.e) t[mid][COLS - 1] = 0;
        if (c === 1 && r === 1) t[0][4] = 4;
        const boss = c === 1 && r === 0, start = c === 1 && r === 2;
        let n = boss ? 0 : 3 + Math.floor(rand(0, 4)); if (!boss) for (let i = 0; i < n; i++) { const x = Math.floor(rand(2, COLS - 2)), y = Math.floor(rand(2, R - 2)); if (Math.abs(x - 4) > 1 && Math.abs(y - mid) > 1 && t[y][x] === 0) t[y][x] = 2; }
        for (let i = 0; i < 3; i++) { const x = Math.floor(rand(1, COLS - 1)), y = Math.floor(rand(1, R - 1)); if (t[y][x] === 0 && Math.abs(x - 4) > 0 && Math.abs(y - mid) > 0 && !boss) t[y][x] = 3; }
        const en = [], cnt = boss ? 0 : start ? 1 : 2 + Math.floor(rand(0, 3));
        const ts = this.ts;
        for (let i = 0; i < cnt; i++) {
          let x, y, tries = 0; do { x = Math.floor(rand(2, COLS - 2)); y = Math.floor(rand(2, R - 2)); tries++; } while ((t[y][x] !== 0 || (Math.abs(x - 4) < 2 && y > R - 4)) && tries < 40);
          const kind = pick(['slime', 'slime', 'bat', 'knight']);
          en.push({ k: kind, x: (x + 0.5) * ts, y: (y + 0.5) * ts, hp: kind === 'knight' ? 2 : 1, vx: 0, vy: 0, tt: rand(0, 1), st: 0, kb: 0, kx: 0, ky: 0, ph: rand(0, 6) });
        }
        if (boss) en.push({ k: 'boss', x: COLS * ts / 2, y: 4 * ts, hp: 10, vx: 0, vy: 0, tt: 1, st: 0, kb: 0, kx: 0, ky: 0, ph: 0, tel: 0, dash: 0, dx: 0, dy: 0 });
        return { c, r, t, doors, en, visited: false, cleared: cnt === 0 && !boss, item: null, boss, keyRoom: false };
      },
      reset() {
        this.geom(); this.map = []; for (let r = 0; r < 3; r++) { this.map.push([]); for (let c = 0; c < 3; c++) this.map[r].push(this.mkRoom(c, r)); }
        const cand = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (!(c === 1 && r === 2) && !(c === 1 && r === 0)) cand.push(this.map[r][c]);
        const kr = pick(cand); kr.keyRoom = true; kr.cleared = false; if (!kr.en.length) kr.en.push({ k: 'slime', x: COLS * this.ts / 2, y: 4 * this.ts, hp: 1, vx: 0, vy: 0, tt: 1, st: 0, kb: 0, kx: 0, ky: 0, ph: 0 });
        this.rc = 1; this.rr = 2; this.px = COLS * this.ts / 2; this.py = (this.rows - 2.5) * this.ts; this.fx = 0; this.fy = -1; this.att = 0; this.cd = 0; this.inv = 0; this.key = false; this.gems = 0; this.lives = 5; this.score = 0;
        this.floats = []; this.stick = null; this.keys = {}; this.t = 0; this.room().visited = true; this.state = 'ready';
      },
      enter() { this.reset(); },
      attack() { if (this.cd > 0 || this.state !== 'run') return; this.att = 0.22; this.cd = 0.34; sfx(300, 0.08, 0.05, 'square'); },
      key(e) {
        const m = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' }[e.code];
        if (e.code === 'Space') { if (this.kick()) return true; this.attack(); return true; }
        if (!m || this.state !== 'run') return false; this.keys[m] = e.type === 'keydown'; return true;
      },
      bind(cv) {
        const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
        cv.addEventListener('pointerdown', e => {
          if (this.kick()) return; const p = pos(e); try { cv.setPointerCapture(e.pointerId); } catch (_) {}
          if (p[0] < this.w * 0.5 && !this.stick) this.stick = { id: e.pointerId, ox: p[0], oy: p[1], x: 0, y: 0, px: p[0], py: p[1] }; else this.attack();
        });
        cv.addEventListener('pointermove', e => {
          if (!this.stick || this.stick.id !== e.pointerId) return; const p = pos(e); let dx = p[0] - this.stick.ox, dy = p[1] - this.stick.oy; const L = Math.hypot(dx, dy), M = 44;
          if (L > M) { dx *= M / L; dy *= M / L; } this.stick.x = dx / M; this.stick.y = dy / M; this.stick.px = this.stick.ox + dx; this.stick.py = this.stick.oy + dy;
        });
        const up = e => { if (this.stick && this.stick.id === e.pointerId) this.stick = null; };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
        window.addEventListener('keyup', e => { const m = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' }[e.code]; if (m) this.keys[m] = false; });
      },
      solid(x, y, r, flying) {
        const ts = this.ts, rm = this.room();
        const chk = (px, py) => { const tx = Math.floor(px / ts), ty = Math.floor(py / ts); if (tx < 0 || ty < 0 || tx >= COLS || ty >= this.rows) return !flying ? false : true; const v = rm.t[ty][tx]; return flying ? v === 1 || v === 4 : v !== 0; };
        return chk(x - r, y - r) || chk(x + r, y - r) || chk(x - r, y + r) || chk(x + r, y + r);
      },
      hurtMe(fromX, fromY) {
        if (this.inv > 0) return; this.lives--; this.inv = 1.1; this.flash = 0.4; this.shake = 0.5; sfx(150, 0.25, 0.07, 'sawtooth'); buzz(40);
        const dx = this.px - fromX, dy = this.py - fromY, L = Math.hypot(dx, dy) || 1; this.kbx = dx / L * 260; this.kby = dy / L * 260; this.kbt = 0.18;
        this.floats.push({ t: '-1', x: this.w / 2, y: this.h * 0.35, age: 0, c: 'bad' });
        if (this.lives <= 0) { this.msg = 'Knocked out.'; this.finish(); }
      },
      goRoom(dc, dr) {
        const nc = this.rc + dc, nr = this.rr + dr; if (nc < 0 || nr < 0 || nc > 2 || nr > 2) return;
        this.rc = nc; this.rr = nr; const rm = this.room(), ts = this.ts, mid = Math.floor(this.rows / 2); rm.visited = true;
        if (dc === 1) { this.px = 1.2 * ts; this.py = (mid + 0.5) * ts; } if (dc === -1) { this.px = (COLS - 1.2) * ts; this.py = (mid + 0.5) * ts; }
        if (dr === -1) { this.px = 4.5 * ts; this.py = (this.rows - 1.3) * ts; } if (dr === 1) { this.px = 4.5 * ts; this.py = 1.3 * ts; }
        this.inv = Math.max(this.inv, 0.5); sfx(260, 0.1, 0.04);
      },
      tick(dt) {
        this.decay(dt);
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') return;
        this.t += dt; this.att = Math.max(0, this.att - dt); this.cd = Math.max(0, this.cd - dt); this.inv = Math.max(0, this.inv - dt);
        const ts = this.ts, rm = this.room(); let sx = 0, sy = 0;
        if (this.stick) { sx = this.stick.x; sy = this.stick.y; } const K = this.keys; if (K.l) sx = -1; if (K.r) sx = 1; if (K.u) sy = -1; if (K.d) sy = 1;
        const L = Math.hypot(sx, sy); if (L > 1) { sx /= L; sy /= L; }
        if (L > 0.2) { this.fx = sx; this.fy = sy; const fl = Math.hypot(this.fx, this.fy) || 1; this.fx /= fl; this.fy /= fl; }
        const sp = ts * 3.4; let vx = sx * sp, vy = sy * sp; if (this.kbt > 0) { this.kbt -= dt; vx = this.kbx; vy = this.kby; }
        const r = ts * 0.3;
        if (!this.solid(this.px + vx * dt, this.py, r, false)) this.px += vx * dt; if (!this.solid(this.px, this.py + vy * dt, r, false)) this.py += vy * dt;
        // locked door
        if (rm.t[0][4] === 4 && this.key && Math.hypot(this.px - 4.5 * ts, this.py - 0.5 * ts) < ts * 1.2) { rm.t[0][4] = 0; this.key = false; sfx(500, 0.15, 0.06); sfx(750, 0.2, 0.05); this.floats.push({ t: 'UNLOCKED', x: this.w / 2, y: this.h * 0.4, age: 0, c: 'good' }); }
        // exits
        if (this.px < 0) this.goRoom(-1, 0); else if (this.px > COLS * ts) this.goRoom(1, 0); else if (this.py < 0) this.goRoom(0, -1); else if (this.py > this.rows * ts) this.goRoom(0, 1);
        // sword
        if (this.att > 0.1) {
          const hx = this.px + this.fx * ts * 0.9, hy = this.py + this.fy * ts * 0.9;
          rm.en.forEach(e => { if (e.hit === this.cd) return; const er = e.k === 'boss' ? ts * 0.8 : ts * 0.38; if (Math.hypot(e.x - hx, e.y - hy) < er + ts * 0.5) { e.hp--; e.hit = this.cd; e.kb = 0.18; const dx = e.x - this.px, dy = e.y - this.py, Ld = Math.hypot(dx, dy) || 1; e.kx = dx / Ld * (e.k === 'boss' ? 60 : 260); e.ky = dy / Ld * (e.k === 'boss' ? 60 : 260); sfx(220, 0.1, 0.06, 'square'); this.flash = 0; } });
          const tx = Math.floor(hx / ts), ty = Math.floor(hy / ts);
          if (ty >= 0 && ty < this.rows && tx >= 0 && tx < COLS && rm.t[ty][tx] === 3) { rm.t[ty][tx] = 0; sfx(180, 0.1, 0.05, 'triangle'); const q = Math.random(); if (q < 0.4) rm.drops = (rm.drops || []).concat([{ x: (tx + 0.5) * ts, y: (ty + 0.5) * ts, k: 'gem' }]); else if (q < 0.55) rm.drops = (rm.drops || []).concat([{ x: (tx + 0.5) * ts, y: (ty + 0.5) * ts, k: 'heart' }]); }
        }
        // enemies
        for (let i = rm.en.length - 1; i >= 0; i--) {
          const e = rm.en[i];
          if (e.hp <= 0) { rm.en.splice(i, 1); this.score += e.k === 'boss' ? 100 : 5; sfx(400, 0.12, 0.06); if (Math.random() < 0.3 && e.k !== 'boss') rm.drops = (rm.drops || []).concat([{ x: e.x, y: e.y, k: Math.random() < 0.5 ? 'gem' : 'heart' }]);
            if (e.k === 'boss') { this.score += this.gems * 5; this.msg = 'Dungeon cleared!'; this.best = Math.max(this.best, this.score); this.state = 'dead'; this.dead = 0; sfx(660, 0.4, 0.07); return; }
            continue; }
          const pr = ts * 0.35; let ex = 0, ey = 0; const dxp = this.px - e.x, dyp = this.py - e.y, dp = Math.hypot(dxp, dyp) || 1;
          if (e.kb > 0) { e.kb -= dt; ex = e.kx; ey = e.ky; }
          else if (e.k === 'slime') { e.tt -= dt; if (e.tt <= 0) { e.tt = rand(0.5, 1.1); e.st = 0.3; const a = Math.random() < 0.5 ? Math.atan2(dyp, dxp) : rand(0, TAU); e.vx = Math.cos(a) * ts * 3; e.vy = Math.sin(a) * ts * 3; } if (e.st > 0) { e.st -= dt; ex = e.vx; ey = e.vy; } }
          else if (e.k === 'bat') { e.ph += dt * 5; const a = Math.atan2(dyp, dxp) + Math.sin(e.ph) * 1.2; ex = Math.cos(a) * ts * 2.2; ey = Math.sin(a) * ts * 2.2; }
          else if (e.k === 'knight') { ex = dxp / dp * ts * 1.3; ey = dyp / dp * ts * 1.3; }
          else if (e.k === 'boss') {
            if (e.dash > 0) { e.dash -= dt; ex = e.dx * ts * 5.2; ey = e.dy * ts * 5.2; } else if (e.tel > 0) { e.tel -= dt; if (e.tel <= 0) { e.dash = 0.6; e.dx = dxp / dp; e.dy = dyp / dp; } } else { ex = dxp / dp * ts * 1.1; ey = dyp / dp * ts * 1.1; e.tt -= dt; if (e.tt <= 0) { e.tt = rand(2, 3.2); e.tel = 0.6; } }
          }
          const fl = e.k === 'bat', er = e.k === 'boss' ? ts * 0.75 : pr;
          if (!this.solid(e.x + ex * dt, e.y, er, fl)) e.x += ex * dt; if (!this.solid(e.x, e.y + ey * dt, er, fl)) e.y += ey * dt;
          if (dp < er + ts * 0.28) this.hurtMe(e.x, e.y);
          if (this.state === 'dead') return;
        }
        if (!rm.cleared && !rm.en.length) { rm.cleared = true; if (rm.keyRoom) { rm.item = { x: COLS * ts / 2, y: this.rows * ts / 2, k: 'key' }; sfx(700, 0.2, 0.06); this.floats.push({ t: 'A KEY APPEARED', x: this.w / 2, y: this.h * 0.4, age: 0, c: 'good' }); } }
        // pickups
        const pick1 = it => { if (Math.hypot(it.x - this.px, it.y - this.py) < ts * 0.6) { if (it.k === 'gem') { this.gems++; this.score += 10; sfx(800, 0.06, 0.05); } else if (it.k === 'heart') { this.lives = Math.min(5, this.lives + 1); sfx(600, 0.12, 0.05); } else if (it.k === 'key') { this.key = true; this.floats.push({ t: 'GOT THE KEY', x: this.w / 2, y: this.h * 0.4, age: 0, c: 'good' }); sfx(900, 0.2, 0.06); } return true; } return false; };
        if (rm.drops) rm.drops = rm.drops.filter(d => !pick1(d)); if (rm.item && pick1(rm.item)) rm.item = null;
        this.best = Math.max(this.best, this.score);
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK, ts = this.ts, rm = this.room(), ox = this.ox2, oy = this.oy2;
        drawBg(c, w, h);
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 5, rand(-1, 1) * this.shake * 5); c.translate(ox, oy);
        for (let y = 0; y < this.rows; y++) for (let x = 0; x < COLS; x++) {
          const v = rm.t[y][x], X = x * ts, Y = y * ts;
          if (v === 1) { c.fillStyle = sk.pal[3]; c.fillRect(X, Y, ts, ts); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(X, Y + ts * 0.7, ts, ts * 0.3); c.strokeStyle = sk.line; c.globalAlpha = 0.5; c.lineWidth = 1; c.strokeRect(X + 0.5, Y + 0.5, ts - 1, ts - 1); c.globalAlpha = 1; }
          else { c.fillStyle = (x + y) % 2 ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.08)'; c.fillRect(X, Y, ts, ts);
            if (v === 2) { dot(c, X + ts / 2, Y + ts / 2, ts * 0.42, sk.dim, { lw: sk.lw ? 1.5 : 0 }); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(X + ts * 0.3, Y + ts * 0.3, ts * 0.18, ts * 0.12); }
            else if (v === 3) { box(c, X + ts * 0.2, Y + ts * 0.25, ts * 0.6, ts * 0.6, { fill: sk.pal[2], r: 6, hard: 0, soft: 0, lw: sk.lw ? 1.5 : 0 }); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(X + ts * 0.3, Y + ts * 0.32, ts * 0.4, ts * 0.08); }
            else if (v === 4) { box(c, X + 2, Y + 2, ts - 4, ts - 4, { fill: sk.pal[2], r: 4, hard: 0, soft: 0 }); dot(c, X + ts / 2, Y + ts * 0.42, ts * 0.13, sk.fg, { lw: 0 }); c.fillStyle = sk.fg; c.fillRect(X + ts * 0.46, Y + ts * 0.5, ts * 0.08, ts * 0.22); } }
        }
        const drawDrop = it => { if (it.k === 'gem') { c.fillStyle = sk.pal[1]; c.beginPath(); c.moveTo(it.x, it.y - 9); c.lineTo(it.x + 7, it.y); c.lineTo(it.x, it.y + 9); c.lineTo(it.x - 7, it.y); c.closePath(); c.fill(); } else if (it.k === 'heart') { dot(c, it.x - 4, it.y - 2, 5, sk.bad, { lw: 0 }); dot(c, it.x + 4, it.y - 2, 5, sk.bad, { lw: 0 }); c.fillStyle = sk.bad; c.beginPath(); c.moveTo(it.x - 9, it.y); c.lineTo(it.x + 9, it.y); c.lineTo(it.x, it.y + 10); c.fill(); } else { dot(c, it.x, it.y - 4, 7, sk.pal[2], { lw: sk.lw ? 1.5 : 0 }); c.fillStyle = sk.pal[2]; c.fillRect(it.x - 2, it.y, 4, 14); c.fillRect(it.x, it.y + 8, 7, 3); } };
        (rm.drops || []).forEach(drawDrop); if (rm.item) drawDrop(rm.item);
        rm.en.forEach(e => {
          const flash = e.kb > 0 && Math.floor(this.t * 30) % 2;
          if (e.k === 'slime') { const b = 1 + Math.sin(this.t * 8 + e.tt * 5) * 0.06; c.fillStyle = flash ? '#fff' : sk.pal[1]; c.beginPath(); c.ellipse(e.x, e.y + 3, ts * 0.38 * b, ts * 0.3 / b, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.fillRect(e.x - 7, e.y - 3, 5, 6); c.fillRect(e.x + 3, e.y - 3, 5, 6); c.fillStyle = '#111'; c.fillRect(e.x - 5, e.y - 1, 2, 3); c.fillRect(e.x + 5, e.y - 1, 2, 3); }
          else if (e.k === 'bat') { const fl = Math.sin(this.t * 24) * 7; c.fillStyle = flash ? '#fff' : sk.pal[3]; c.beginPath(); c.moveTo(e.x, e.y); c.lineTo(e.x - ts * 0.45, e.y - fl); c.lineTo(e.x - ts * 0.2, e.y + 6); c.closePath(); c.fill(); c.beginPath(); c.moveTo(e.x, e.y); c.lineTo(e.x + ts * 0.45, e.y - fl); c.lineTo(e.x + ts * 0.2, e.y + 6); c.closePath(); c.fill(); dot(c, e.x, e.y, ts * 0.18, flash ? '#fff' : sk.pal[0], { lw: 0 }); c.fillStyle = '#fff'; c.fillRect(e.x - 4, e.y - 3, 3, 3); c.fillRect(e.x + 1, e.y - 3, 3, 3); }
          else if (e.k === 'knight') { box(c, e.x - ts * 0.3, e.y - ts * 0.34, ts * 0.6, ts * 0.68, { fill: flash ? '#fff' : sk.pal[0], r: 5, hard: 0, soft: 0, lw: sk.lw ? 1.5 : 0 }); c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(e.x - ts * 0.2, e.y - ts * 0.18, ts * 0.4, ts * 0.1); }
          else if (e.k === 'boss') { const tel = e.tel > 0 && Math.floor(this.t * 20) % 2; const S = ts * 1.5; box(c, e.x - S / 2, e.y - S / 2, S, S, { fill: flash || tel ? '#ffffff' : sk.bad, r: Math.min(sk.r, 14), hard: 0, soft: 0, lw: sk.lw ? 2 : 0 }); c.fillStyle = '#fff'; c.fillRect(e.x - S * 0.28, e.y - S * 0.15, S * 0.18, S * 0.22); c.fillRect(e.x + S * 0.1, e.y - S * 0.15, S * 0.18, S * 0.22); c.fillStyle = '#111'; c.fillRect(e.x - S * 0.22, e.y - S * 0.08, S * 0.08, S * 0.12); c.fillRect(e.x + S * 0.16, e.y - S * 0.08, S * 0.08, S * 0.12); c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(e.x - S * 0.3, e.y + S * 0.2, S * 0.6, S * 0.08);
            c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(e.x - S / 2, e.y - S / 2 - 12, S, 6); c.fillStyle = sk.pal[2]; c.fillRect(e.x - S / 2, e.y - S / 2 - 12, S * e.hp / 10, 6); }
        });
        // player
        if (!(this.inv > 0 && Math.floor(this.t * 20) % 2)) {
          const px = this.px, py = this.py, bob = this.stick || this.keys.l || this.keys.r || this.keys.u || this.keys.d ? Math.sin(this.t * 14) * 2 : 0;
          c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(px, py + ts * 0.3, ts * 0.28, ts * 0.12, 0, 0, TAU); c.fill();
          box(c, px - ts * 0.24, py - ts * 0.18 + bob, ts * 0.48, ts * 0.5, { fill: sk.pal[0], r: 6, hard: 0, soft: 0, lw: sk.lw ? 1.5 : 0 });
          dot(c, px, py - ts * 0.3 + bob, ts * 0.22, '#f2c9a0', { lw: sk.lw ? 1.5 : 0 }); c.fillStyle = sk.pal[0]; c.beginPath(); c.arc(px, py - ts * 0.34 + bob, ts * 0.26, Math.PI, 0); c.fill();
          c.fillStyle = '#111'; c.fillRect(px + this.fx * 4 - 5, py - ts * 0.3 + bob, 3, 4); c.fillRect(px + this.fx * 4 + 3, py - ts * 0.3 + bob, 3, 4);
          if (this.att > 0) { const a = Math.atan2(this.fy, this.fx), sw = (1 - this.att / 0.22) * 2 - 1; c.save(); c.translate(px, py); c.rotate(a + sw * 0.9); c.strokeStyle = sk.fg; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(ts * 0.2, 0); c.lineTo(ts * 0.95, 0); c.stroke(); c.strokeStyle = sk.pal[2]; c.lineWidth = 3; c.beginPath(); c.moveTo(ts * 0.2, 0); c.lineTo(ts * 0.3, 0); c.stroke(); c.restore(); }
        }
        c.restore();
        drawFloats(c, this);
        // hud
        for (let i = 0; i < 5; i++) { const x = w - 18 - i * 20, y = 24; dot(c, x - 3, y - 2, 5, i < this.lives ? sk.bad : sk.dim, { lw: 0 }); dot(c, x + 3, y - 2, 5, i < this.lives ? sk.bad : sk.dim, { lw: 0 }); c.fillStyle = i < this.lives ? sk.bad : sk.dim; c.beginPath(); c.moveTo(x - 8, y); c.lineTo(x + 8, y); c.lineTo(x, y + 9); c.fill(); }
        txt(c, 'GEMS ' + this.gems + (this.key ? '  KEY' : ''), w - 14, 46, 11, sk.fg, 'right', MONO);
        for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) { const m = this.map[r][q], x = 14 + q * 13, y = 14 + r * 13; c.globalAlpha = m.visited ? 0.9 : 0.25; c.fillStyle = q === 1 && r === 0 ? sk.bad : sk.fg; c.fillRect(x, y, 10, 10); c.globalAlpha = 1; if (q === this.rc && r === this.rr) { c.strokeStyle = sk.pal[0]; c.lineWidth = 2; c.strokeRect(x - 2, y - 2, 14, 14); } }
        if (this.stick) { c.globalAlpha = 0.35; c.fillStyle = sk.fg; c.beginPath(); c.arc(this.stick.ox, this.stick.oy, 44, 0, TAU); c.fill(); c.globalAlpha = 0.75; c.beginPath(); c.arc(this.stick.px, this.stick.py, 18, 0, TAU); c.fill(); c.globalAlpha = 1; }
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  /* --- new skins for this batch --- */
  skin('parchment', {
    bg: ['#e9d7a8', '#d9c18a'], pat: 'speck', patc: 'rgba(90,60,20,.14)', fg: '#2f2112', dim: '#7a6238', panel: '#f7ecc9', pfg: '#2f2112',
    line: '#2f2112', lw: 2, hard: 3, sh: 'rgba(47,33,18,.45)', r: 3, pal: ['#2e7d4f', '#c2412d', '#d9a21b', '#5a4a3a'], good: '#2e7d4f', bad: '#c2412d',
    font: '"Cinzel","Times New Roman",serif', fw: 700, fs: 0.9, mono: '"Courier Prime","Courier New",monospace', mw: 700, ms: 0.95,
    veil: 'rgba(233,215,168,.82)', vfg: '#2f2112',
    slide: '#5a3d1e', sbgc: '#5a3d1e', sfg: '#fbefd0', sdim: '#e6d4a6', stag: '#ffcf5a', tsize: 24, tfw: 700, tls: '.02em',
    frame: 'border-radius:6px;box-shadow:0 0 0 3px #5a3d1e,0 12px 22px rgba(40,25,5,.5)'
  });
  skin('midnight', {
    bg: ['#0b1030', '#1a1f4d'], pat: 'speck', patc: 'rgba(255,255,255,.35)', fg: '#eaf0ff', dim: '#8e9bd6', panel: '#1d2354', pfg: '#eaf0ff', dark: true,
    line: '#8fa6ff', lw: 1.5, glow: 8, r: 14, pal: ['#6df0ff', '#ff6ad5', '#ffd86b', '#9d7bff'], good: '#6df0ff', bad: '#ff6a8a',
    font: '"Orbitron","Arial",sans-serif', fw: 800, fs: 0.82, mono: '"Space Grotesk",system-ui,sans-serif', mw: 500, ms: 1,
    veil: 'rgba(11,16,48,.8)', vfg: '#eaf0ff',
    slide: '#0b1030', sbgc: '#0b1030', sfg: '#eaf0ff', sdim: '#aab6ee', stag: '#6df0ff', tsize: 22, tfw: 800, tls: '.04em',
    frame: 'box-shadow:0 0 0 2px #313a8a,0 0 28px rgba(109,240,255,.25)'
  });
  skin('sunset', {
    bg: ['#ff8a5c', '#ffd27a'], pat: 'rays', patc: 'rgba(255,255,255,.16)', fg: '#4a1d3d', dim: '#8c4a5e', panel: '#fff4e6', pfg: '#4a1d3d',
    line: '#4a1d3d', lw: 2.5, hard: 4, sh: '#4a1d3d', r: 20, pal: ['#e8445a', '#2a9d8f', '#6a4c93', '#f4a261'], good: '#2a9d8f', bad: '#e8445a',
    font: '"Shrikhand","Georgia",serif', fw: 400, fs: 0.92, mono: '"Figtree","Nunito",sans-serif', mw: 600, ms: 1,
    veil: 'rgba(255,138,92,.8)', vfg: '#4a1d3d',
    slide: '#4a1d3d', sbgc: '#4a1d3d', sfg: '#fff1de', sdim: '#f3cdb2', stag: '#ffd27a', tsize: 25, tfw: 400, tls: '0',
    frame: 'border-radius:26px;box-shadow:0 12px 26px rgba(74,29,61,.4)'
  });
  skin('mint', {
    bg: ['#d9f7e8', '#bdeed5'], pat: 'dots', patc: 'rgba(0,120,80,.12)', fg: '#0f3d2e', dim: '#3f7a62', panel: '#ffffff', pfg: '#0f3d2e',
    line: '#0f3d2e', lw: 0, soft: 18, shc: 'rgba(15,61,46,.22)', r: 22, pal: ['#12b886', '#f783ac', '#4dabf7', '#ffa94d'], good: '#12b886', bad: '#fa5252',
    font: '"Nunito","Arial",sans-serif', fw: 800, fs: 1, mono: '"Nunito",system-ui,sans-serif', mw: 700, ms: 0.95,
    veil: 'rgba(217,247,232,.78)', vfg: '#0f3d2e',
    slide: '#12b886', sbgc: '#12b886', sfg: '#062a1f', sdim: '#0d4a37', stag: '#ffffff', tsize: 22, tfw: 800, tls: '-.01em',
    frame: 'border-radius:34px;box-shadow:0 14px 30px rgba(15,61,46,.3)'
  });
  skin('crayon', {
    bg: ['#fff7d6', '#ffeaa0'], pat: 'ruled', patc: 'rgba(80,120,255,.2)', fg: '#2b2b2b', dim: '#7a7a7a', panel: '#ffffff', pfg: '#2b2b2b', sketch: true,
    line: '#2b2b2b', lw: 3, hard: 3, sh: 'rgba(0,0,0,.25)', r: 8, pal: ['#ff5d5d', '#4d96ff', '#3ccf7b', '#ffb020'], good: '#3ccf7b', bad: '#ff5d5d',
    font: '"Caveat","Comic Sans MS",cursive', fw: 700, fs: 1.25, mono: '"Caveat","Comic Sans MS",cursive', mw: 700, ms: 1.1,
    veil: 'rgba(255,247,214,.82)', vfg: '#2b2b2b',
    slide: '#4d96ff', sbgc: '#4d96ff', sfg: '#ffffff', sdim: '#e0edff', stag: '#fff27a', tsize: 30, tfw: 700, tls: '0',
    frame: 'border-radius:12px;box-shadow:0 0 0 3px #2b2b2b,5px 5px 0 3px #2b2b2b'
  });

  NEW_SLIDES.push(
    mk(makeQuest(SKINS.parchment), 'Dungeon Greg', SKINS.parchment, 'Find the key, unlock the door, beat the boss. Swing your sword at everything that moves.', '#adventure #dungeon #rpg', 8.8e9, 3.1e9, 1.4e9, 'quest'),
    mk(makeWorm(SKINS.midnight), 'Glow Worm', SKINS.midnight, 'Steer your worm. Eat the glowing dots. Make other worms crash into you.', '#io #worm #multiplayer', 12.3e9, 4.2e9, 1.9e9, 'worm'),
    mk(makeBlobs(SKINS.mint), 'Blob Party', SKINS.mint, 'Eighteen jelly blobs in party hats, two and a half minutes, one cactus problem. Eat, split, grow. Biggest blob at the end wins.', '#io #blobs #eatorbeeaten', 9.9e9, 3.6e9, 1.1e9, 'blobs'),
    mk(makeHole(SKINS.sunset, ['SOFA', 'FRIDGE', 'VAN', 'BIN', 'SHED', 'BENCH']), 'Hole Hunter', SKINS.sunset, 'Drag the hole around town. Swallow things smaller than you. Get huge in 75 seconds. Inspired by Donut County.', '#hole #satisfying #minigames', 10.6e9, 3.9e9, 1.6e9, 'hole')
  );

