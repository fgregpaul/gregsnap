  /* ===== stage 5f: boost ball (car soccer), hot time (time-stop shooter) ===== */

  function makeBoostBall(sk) {
    const GOALH = 118, GAP = 46, BR = 17;
    const mkCar = (x, face, ai) => ({ x, y: 0, vx: 0, vy: 0, a: face > 0 ? 0 : Math.PI, face, on: true, boost: 60, jumps: 2, ai, cool: 0, flip: 0, inp: { l: false, r: false, j: false, b: false }, jp: false });
    return Object.assign({
      sk, hold: true, title: 'Boost Ball', how: 'Drive, jump and boost to knock the ball into the right goal. Jump again in the air to flip. In the air, left/right tilt the car.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], me: null, op: null, ball: null, pads: [], mg: 0, og: 0, left: 90, ptr: {}, cel: 0, parts: [], keep: false, t: 0, demo: false,
      geom() { this.fy = Math.floor(this.h * 0.8); this.top = 66; const bs = 54, by = this.h - 66; this.btn = { l: { x: 8, y: by, w: bs, h: bs }, r: { x: 8 + bs + 6, y: by, w: bs, h: bs }, j: { x: this.w - 2 * bs - 14, y: by, w: bs, h: bs }, b: { x: this.w - bs - 8, y: by, w: bs, h: bs } }; },
      layout() { this.geom(); },
      kickoff() { const w = this.w; this.me = mkCar(w * 0.22, 1, false); this.op = mkCar(w * 0.78, -1, true); this.me.y = this.op.y = this.fy - 12; this.ball = { x: w / 2, y: this.fy - 150, vx: 0, vy: 0 }; this.pads = [[w * 0.14], [w * 0.5], [w * 0.86], [w * 0.32], [w * 0.68]].map((p, i) => ({ x: p[0], big: i < 3, t: 0 })); this.cel = 0; },
      reset() { this.geom(); this.mg = 0; this.og = 0; this.left = 90; this.score = 0; this.ptr = {}; this.parts = []; this.floats = []; this.kickoff(); this.state = 'ready'; },
      enter() { this.reset(); },
      hitBtn(p) { for (const k in this.btn) { const b = this.btn[k]; if (p[0] >= b.x - 6 && p[0] <= b.x + b.w + 6 && p[1] >= b.y - 6 && p[1] <= b.y + b.h + 6) return k; } return null; },
      held(k) { return Object.values(this.ptr).indexOf(k) >= 0; },
      bind(cv) { const set = e => { this.ptr[e.pointerId] = this.hitBtn(ptrPos(cv, e)); }; cv.addEventListener('pointerdown', e => { if (this.kick()) return; set(e); try { cv.setPointerCapture(e.pointerId); } catch (_) {} }); cv.addEventListener('pointermove', e => { if (this.ptr[e.pointerId] !== undefined) set(e); }); ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, e => { delete this.ptr[e.pointerId]; })); },
      key(e) { const d = e.type === 'keydown', m = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'j', Space: 'j', ShiftLeft: 'b', KeyX: 'b' }[e.code]; if (!m) return false; if (d) this.ptr['k' + m] = m; else delete this.ptr['k' + m]; return true; },
      ai(c, ball, foe, dir) { // dir: +1 means attacks right goal
        const i = c.inp; i.l = i.r = i.j = i.b = false; const behind = dir > 0 ? ball.x - 34 : ball.x + 34, dx = ball.x - c.x, ownGoalX = dir > 0 ? 0 : this.w;
        let tx = behind; if ((dir > 0 && c.x > ball.x - 6) || (dir < 0 && c.x < ball.x + 6)) { tx = dir > 0 ? ball.x - 70 : ball.x + 70; if (Math.abs(ball.x - ownGoalX) < this.w * 0.3) tx = ownGoalX + (dir > 0 ? 50 : -50) + (ball.x - ownGoalX) * 0.3; }
        if (c.x < tx - 8) i.r = true; else if (c.x > tx + 8) i.l = true;
        if (c.on) { if (Math.abs(dx) < 90 && ball.y < c.y - 30 && ball.vy > -50) i.j = true; if (Math.abs(dx) < 120 && Math.abs(ball.y - c.y) < 40 && Math.random() < 0.02) i.j = true; } else { if (c.jumps > 0 && Math.abs(dx) < 70 && ball.y < c.y + 10) i.j = true; const want = Math.atan2(ball.y - c.y, ball.x - c.x); let da = want - c.a; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; if (da > 0.15) i.r = true; else if (da < -0.15) i.l = true; if (Math.abs(da) < 0.6 && c.boost > 20 && Math.hypot(dx, ball.y - c.y) > 60) i.b = true; }
        if (c.on && Math.abs(dx) > 160 && c.boost > 30 && ((dir > 0 && i.r) || (dir < 0 && i.l))) i.b = true;
      },
      stepCar(c, dt) {
        const i = c.inp, fy = this.fy; c.cool = Math.max(0, c.cool - dt); c.flip = Math.max(0, c.flip - dt);
        if (c.on) { c.vx += ((i.r ? 1 : 0) - (i.l ? 1 : 0)) * 900 * dt; if (i.r) c.face = 1; if (i.l) c.face = -1; c.vx *= 1 - Math.min(1, 2.2 * dt); c.a = c.face > 0 ? 0 : Math.PI; c.jumps = 2; }
        else { const rot = ((i.r ? 1 : 0) - (i.l ? 1 : 0)) * 6.5 * dt; c.a += rot * (c.face || 1); c.vx *= 1 - 0.15 * dt; }
        if (i.j && !c.jp) { if (c.on) { c.vy = -420; c.on = false; c.jumps = 1; sfx(420, 0.08, 0.03, 'sine'); } else if (c.jumps > 0 && c.cool <= 0) { c.jumps = 0; c.flip = 0.3; const dx = (i.r ? 1 : 0) - (i.l ? 1 : 0); if (dx) { c.vx += dx * 380; c.vy = Math.min(c.vy, -80); } else c.vy = -380; sfx(560, 0.1, 0.03, 'sine'); } } c.jp = i.j;
        if (i.b && c.boost > 0) { c.boost = Math.max(0, c.boost - 33 * dt); const ax = Math.cos(c.a), ay = Math.sin(c.a); c.vx += ax * 1100 * dt; c.vy += ay * 1100 * dt; if (c.on) c.vy -= 0; if (Math.random() < 0.5) this.parts.push({ x: c.x - ax * 22, y: c.y - ay * 22, vx: -ax * 90 + rand(-30, 30), vy: -ay * 90 + rand(-30, 30), l: 0.3 }); } else if (!i.b) c.boost = Math.min(100, c.boost + 0);
        if (!c.on) c.vy += 760 * dt; const sp = Math.hypot(c.vx, c.vy); if (sp > 620) { c.vx *= 620 / sp; c.vy *= 620 / sp; }
        c.x += c.vx * dt; c.y += c.vy * dt; if (c.x < 22) { c.x = 22; c.vx = 0; } if (c.x > this.w - 22) { c.x = this.w - 22; c.vx = 0; } if (c.y < this.top + 12) { c.y = this.top + 12; c.vy = Math.abs(c.vy) * 0.2; }
        if (c.y >= fy - 12) { c.y = fy - 12; if (!c.on) { c.on = true; c.vy = 0; } } else if (c.on && c.y < fy - 13) c.on = false;
        this.pads.forEach(p => { p.t = Math.max(0, p.t - dt); if (!p.t && Math.abs(c.x - p.x) < 24 && c.y > fy - 40 && c.boost < 100) { c.boost = Math.min(100, c.boost + (p.big ? 100 : 25)); p.t = p.big ? 6 : 3; if (c === this.me) sfx(700, 0.08, 0.03, 'sine'); } });
      },
      carCircles(c) { const ax = Math.cos(c.a), ay = Math.sin(c.a); return [[c.x + ax * 16, c.y + ay * 16], [c.x, c.y], [c.x - ax * 16, c.y - ay * 16]]; },
      tick(dt) {
        this.decay(dt); this.parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt; }); this.parts = this.parts.filter(p => p.l > 0); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return; this.t += dt;
        if (this.cel > 0) { this.cel -= dt; if (this.cel <= 0) { if (this.mg >= 5 || this.og >= 5 || this.left <= 0) this.endMatch(); else this.kickoff(); } return; }
        this.left -= dt; const me = this.me, op = this.op, B = this.ball, w = this.w, fy = this.fy;
        if (this.demo) this.ai(me, B, op, 1); else { me.inp.l = this.held('l'); me.inp.r = this.held('r'); me.inp.j = this.held('j'); me.inp.b = this.held('b'); } this.ai(op, B, me, -1);
        const steps = 3, h2 = dt / steps; for (let s = 0; s < steps; s++) { this.stepCar(me, h2); this.stepCar(op, h2);
          const hb = h2 * 0.74; B.vy += 520 * hb; B.x += B.vx * hb; B.y += B.vy * hb; B.vx *= 1 - 0.22 * h2; if (B.y > fy - BR) { B.y = fy - BR; B.vy = -Math.abs(B.vy) * 0.72; B.vx *= 0.985; if (Math.abs(B.vy) < 30) B.vy = 0; } if (B.y < this.top + BR) { B.y = this.top + BR; B.vy = Math.abs(B.vy) * 0.8; }
          const mt = fy - GAP - GOALH, mb = fy - GAP, inGoalY = B.y > mt + 10 && B.y < mb - 6; if (!inGoalY) { if (B.x < BR) { B.x = BR; B.vx = Math.abs(B.vx) * 0.8; } if (B.x > w - BR) { B.x = w - BR; B.vx = -Math.abs(B.vx) * 0.8; } } else { if (B.x < -4) { this.goal(false); return; } if (B.x > w + 4) { this.goal(true); return; } }
          [me, op].forEach(c => { this.carCircles(c).forEach(q => { const dx = B.x - q[0], dy = B.y - q[1], d = Math.hypot(dx, dy), R = BR + 11; if (d < R && d > 0.01) { const nx = dx / d, ny = dy / d; B.x = q[0] + nx * R; B.y = q[1] + ny * R; const rv = (B.vx - c.vx) * nx + (B.vy - c.vy) * ny; if (rv < 0) { const e = 0.85; B.vx -= (1 + e) * rv * nx; B.vy -= (1 + e) * rv * ny; B.vx += c.vx * 0.25; B.vy += c.vy * 0.25 - 20; if (c.flip > 0) { B.vx += nx * 120; B.vy += ny * 120; } sfx(160 + Math.min(300, -rv), 0.08, 0.05, 'sine'); this.shake = Math.max(this.shake, Math.min(0.3, -rv / 900)); } } }); });
          const sp = Math.hypot(B.vx, B.vy); if (sp > 720) { B.vx *= 720 / sp; B.vy *= 720 / sp; } }
        if (this.left <= 0 && this.cel <= 0) { this.cel = 0.8; this.floats.push({ t: 'Time!', x: w / 2, y: this.h * 0.4, age: 0, c: 'good' }); }
      },
      goal(mine) { if (mine) { this.mg++; this.score += 100; this.best = Math.max(this.best, this.score); JING('win'); } else { this.og++; sfx(180, 0.5, 0.04, 'sine'); } this.floats.push({ t: mine ? 'GOAL!' : 'They scored', x: this.w / 2, y: this.h * 0.4, age: 0, c: mine ? 'good' : 'bad' }); this.flash = 0.3; this.cel = 1.4; buzz(40); },
      endMatch() { const win = this.mg > this.og; if (win) { this.score += 150; this.best = Math.max(this.best, this.score); } this.msg = (win ? 'You win ' : this.mg === this.og ? 'Draw ' : 'You lose ') + this.mg + '-' + this.og; this.state = 'dead'; this.dead = 0; JING(win ? 'win' : 'over'); },
      drawCar(c, col) { const ctx = this.ctx, sk = SK; ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.a); if (c.face < 0 && c.on) { ctx.rotate(0); } ctx.scale(1, c.face > 0 || !c.on && Math.cos(c.a) >= 0 ? 1 : -1); ctx.fillStyle = col; ctx.strokeStyle = sk.fg; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(-22, -10, 44, 16, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.roundRect(-2, -16, 18, 8, 3); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(-13, 6, 6, 0, TAU); ctx.arc(13, 6, 6, 0, TAU); ctx.fill(); ctx.restore(); },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK, fy = this.fy; drawBg(c, w, h);
        c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(0, this.top, w, fy - this.top); c.fillStyle = sk.panel; c.fillRect(0, fy, w, h - fy); c.fillStyle = sk.line; c.fillRect(0, fy, w, 3);
        c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(w / 2 - 1, this.top, 2, fy - this.top); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 2; c.beginPath(); c.arc(w / 2, fy, 50, Math.PI, 0); c.stroke();
        [[0, sk.pal[3]], [w - 16, sk.pal[0]]].forEach(g => { const gx = g[0], mt = fy - GAP - GOALH; c.fillStyle = g[1]; c.globalAlpha = 0.3; c.fillRect(gx, mt, 16, GOALH); c.globalAlpha = 0.5; c.strokeStyle = g[1]; c.lineWidth = 1; for (let k = 0; k <= GOALH; k += 10) { c.beginPath(); c.moveTo(gx, mt + k); c.lineTo(gx + 16, mt + k); c.stroke(); } for (let k = 0; k <= 16; k += 8) { c.beginPath(); c.moveTo(gx + k, mt); c.lineTo(gx + k, mt + GOALH); c.stroke(); } c.globalAlpha = 1; c.fillStyle = g[1]; c.fillRect(gx, mt - 4, 20, 5); c.fillRect(gx, mt + GOALH - 1, 20, 5); });
        this.pads.forEach(p => { c.fillStyle = p.t > 0 ? 'rgba(255,255,255,.15)' : sk.pal[1]; c.fillRect(p.x - (p.big ? 18 : 10), fy - 3, p.big ? 36 : 20, 5); });
        this.parts.forEach(p => { c.globalAlpha = clamp(p.l * 3, 0, 1); dot(c, p.x, p.y, 3, sk.pal[1], { lw: 0 }); c.globalAlpha = 1; });
        this.drawCar(this.op, sk.pal[0]); this.drawCar(this.me, sk.pal[3]); const B = this.ball; c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(B.x, fy, BR * 0.9, 4, 0, 0, TAU); c.fill(); dot(c, B.x, B.y, BR, '#f5f5f5', { lw: 2 }); c.strokeStyle = '#555'; c.lineWidth = 1.5; c.beginPath(); c.arc(B.x, B.y, BR * 0.5, 0, TAU); c.stroke();
        txt(c, this.mg + ' - ' + this.og, w / 2, 32, 28, sk.fg, 'center'); txt(c, Math.ceil(Math.max(0, this.left)) + 's', w / 2, 52, 11, sk.dim, 'center', MONO); box(c, 14, 40, 70, 8, { fill: 'rgba(255,255,255,.15)', r: 4, hard: 0, soft: 0, lw: 0 }); box(c, 14, 40, Math.max(3, 70 * this.me.boost / 100), 8, { fill: sk.pal[1], r: 4, hard: 0, soft: 0, lw: 0 }); txt(c, 'BOOST', 14, 36, 9, sk.dim, 'left', MONO);
        const lab = { l: '<', r: '>', j: 'JUMP', b: 'BOOST' }; for (const k in this.btn) { const b = this.btn[k], on = this.held(k); box(c, b.x, b.y, b.w, b.h, { fill: on ? sk.pal[1] : 'rgba(255,255,255,.14)', r: 14, hard: 0, soft: 0, lw: 2, line: sk.fg }); txt(c, lab[k], b.x + b.w / 2, b.y + b.h / 2 + 5, lab[k].length > 1 ? 11 : 20, on ? '#000000' : sk.fg, 'center', MONO); }
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  function makeHotTime(sk) {
    const rects = (w, h) => { const out = [], n = 3 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) { const rw = rand(40, 80), rh = rand(30, 70); out.push({ x: rand(30, w - 30 - rw), y: rand(120, h - 140 - rh), w: rw, h: rh }); } return out; };
    // weapons: cd = seconds between shots, sp = bullet speed, n = pellets, spr = spread (radians), life = bullet range in seconds, pierce = goes through enemies
    const WP = {
      pistol:  { name: 'PISTOL',  cd: 0.45, sp: 520, n: 1, spr: 0,    life: 9,    ammo: Infinity, col: '#111' },
      shotgun: { name: 'SHOTGUN', cd: 0.95, sp: 470, n: 6, spr: 0.42, life: 0.42, ammo: 6,  col: '#7a4a1e' },
      uzi:     { name: 'UZI',     cd: 0.13, sp: 560, n: 1, spr: 0.14, life: 9,    ammo: 24, col: '#3b5bdb' },
      rifle:   { name: 'RIFLE',   cd: 0.7,  sp: 820, n: 1, spr: 0,    life: 9,    ammo: 8,  col: '#2b8a3e', pierce: true }
    };
    const ER = 13; // enemy radius
    return Object.assign({
      sk, hold: true, title: 'Hot Time', how: 'Time only moves when you move. Phone: drag to move, tap to shoot. PC: WASD to move, click to shoot where the mouse is. Grab the guns enemies drop: shotgun, uzi, rifle.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], p: null, en: [], pb: [], eb: [], obs: [], picks: [], tx: 0, ty: 0, down: null, stage: 0, ts: 0.05, gt: 0, shootCd: 0, kills: 0, msgT: 0, banner: '', parts: [], keep: false, wp: 'pistol', ammo: Infinity,
      layout() {},
      free(x, y, r) { const w = this.w, h = this.h; return x > r && x < w - r && y > 70 + r && y < h - r && !this.hitObs(x, y, r); },
      spot(r, y0, y1, away) { const w = this.w; let x, y, tries = 0; do { x = rand(30, w - 30); y = rand(y0, y1); tries++; } while (tries < 60 && (!this.free(x, y, r + 3) || (away && Math.hypot(x - away.x, y - away.y) < 140))); return [x, y]; },
      setup() { const w = this.w, h = this.h; this.stage++; this.obs = rects(w, h); this.p = { x: w / 2, y: h - 90, vx: 0, vy: 0 }; this.tx = this.p.x; this.ty = this.p.y; this.pb = []; this.eb = []; this.en = []; this.picks = [];
        const n = 1 + Math.min(6, this.stage), s = this.stage;
        for (let i = 0; i < n; i++) { const q = this.spot(ER, 80, h * 0.5, this.p); const r = Math.random(); const wp = s < 2 ? 'pistol' : r < 0.22 ? 'shotgun' : r < 0.36 && s >= 3 ? 'uzi' : r < 0.48 && s >= 4 ? 'rifle' : 'pistol'; this.en.push({ x: q[0], y: q[1], cd: rand(1.2, 3), mv: rand(0, TAU), hp: 1, wp, burst: 0 }); }
        if (s >= 2 && Math.random() < 0.5) { const q = this.spot(10, h * 0.55, h - 60); this.picks.push({ x: q[0], y: q[1], wp: pick(['shotgun', 'uzi', 'rifle']), t: 0 }); }
        this.banner = s > 1 ? 'STAGE ' + s : ''; this.msgT = 1.2; },
      reset() { this.keys = {}; this.kmove = false; this.stage = 0; this.score = 0; this.kills = 0; this.parts = []; this.floats = []; this.ts = 0.05; this.shootCd = 0; this.wp = 'pistol'; this.ammo = Infinity; this.setup(); this.state = 'ready'; },
      enter() { this.reset(); },
      hitObs(x, y, r) { return this.obs.some(o => x > o.x - r && x < o.x + o.w + r && y > o.y - r && y < o.y + o.h + r); },
      // move an enemy by (mx, my), one axis at a time, never into a wall or off the floor
      moveEn(e, mx, my) { const w = this.w, h = this.h; const nx = clamp(e.x + mx, 20, w - 20); if (!this.hitObs(nx, e.y, ER)) e.x = nx; const ny = clamp(e.y + my, 80, h - 100); if (!this.hitObs(e.x, ny, ER)) e.y = ny; },
      fire(list, x, y, ax, ay, W, spMul) { const base = Math.atan2(ay - y, ax - x); for (let i = 0; i < W.n; i++) { const a = base + (W.n > 1 ? (i / (W.n - 1) - 0.5) * W.spr : (Math.random() - 0.5) * W.spr), sp = W.sp * (spMul || 1) * (W.n > 1 ? rand(0.9, 1.08) : 1); list.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: W.life, pierce: !!W.pierce, hit: [], c: W.col }); } },
      shoot(tx, ty) { if (this.shootCd > 0 || this.state !== 'run') return; const P = this.p, W = WP[this.wp]; this.fire(this.pb, P.x, P.y, tx, ty, W); this.shootCd = W.cd; this.boost = this.wp === 'uzi' ? 0.12 : 0.25; this.shake = Math.max(this.shake, this.wp === 'shotgun' ? 0.18 : 0);
        sfx(this.wp === 'shotgun' ? 120 : this.wp === 'rifle' ? 820 : this.wp === 'uzi' ? 640 : 500, this.wp === 'shotgun' ? 0.14 : 0.07, 0.045, this.wp === 'shotgun' ? 'sawtooth' : 'sine');
        if (this.ammo !== Infinity && --this.ammo <= 0) { this.floats.push({ t: 'OUT OF AMMO', x: P.x, y: P.y - 24, age: 0, c: 'bad' }); this.wp = 'pistol'; this.ammo = Infinity; } },
      bind(cv) { const mv = e => { const p = ptrPos(cv, e); this.tx = p[0]; this.ty = p[1] - 40; }; cv.addEventListener('pointerdown', e => { if (this.kick()) return; if (e.pointerType === 'mouse') { const q = ptrPos(cv, e); this.shoot(q[0], q[1]); return; } if (this.down) { const q = ptrPos(cv, e); this.shoot(q[0], q[1]); return; } this.down = { t: performance.now(), x: ptrPos(cv, e)[0], y: ptrPos(cv, e)[1] }; mv(e); try { cv.setPointerCapture(e.pointerId); } catch (_) {} }); cv.addEventListener('pointermove', e => { if (this.down) mv(e); });
        const up = e => { if (!this.down) return; const p = ptrPos(cv, e), d = this.down; this.down = null; if (performance.now() - d.t < 230 && Math.hypot(p[0] - d.x, p[1] - d.y) < 14) this.shoot(p[0], p[1]); this.tx = this.p.x; this.ty = this.p.y; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { this.down = null; }); },
      key(e) { const m = { KeyW: 'u', KeyA: 'l', KeyS: 'd', KeyD: 'r', ArrowUp: 'u', ArrowLeft: 'l', ArrowDown: 'd', ArrowRight: 'r' }[e.code]; if (!m) return false; if (this.state !== 'run') { if (e.type === 'keydown') this.kick(); return true; } this.keys = this.keys || {}; this.keys[m] = e.type === 'keydown'; return true; },
      die() { this.msg = 'YOU ARE DEAD - stage ' + this.stage; for (let i = 0; i < 14; i++) this.parts.push({ x: this.p.x, y: this.p.y, vx: rand(-100, 100), vy: rand(-100, 100), l: 1, c: '#222' }); this.shake = 0.5; buzz(60); this.finish(); this.msg = 'YOU ARE DEAD - stage ' + this.stage; },
      kill(e) { e.dead = true; this.kills++; this.score += 10; this.best = Math.max(this.best, this.score); for (let i = 0; i < 12; i++) this.parts.push({ x: e.x, y: e.y, vx: rand(-160, 160), vy: rand(-160, 160), l: 1, c: '#e63232' }); sfx(150, 0.15, 0.05, 'sawtooth'); if (e.wp !== 'pistol') this.picks.push({ x: e.x, y: e.y, wp: e.wp, t: 0 }); },
      tick(dt) {
        this.decay(dt); this.parts.forEach(q => { q.x += q.vx * dt * 0.4; q.y += q.vy * dt * 0.4; q.l -= dt; }); this.parts = this.parts.filter(q => q.l > 0); this.msgT = Math.max(0, this.msgT - dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        const P = this.p, w = this.w, h = this.h; this.shootCd = Math.max(0, this.shootCd - dt);
        const K = this.keys || {}, kx = (K.r ? 1 : 0) - (K.l ? 1 : 0), ky = (K.d ? 1 : 0) - (K.u ? 1 : 0); if (kx || ky) { this.tx = P.x + kx * 60; this.ty = P.y + ky * 60; } else if (this.kmove) { this.tx = P.x; this.ty = P.y; } this.kmove = !!(kx || ky);
        const dx = this.tx - P.x, dy = this.ty - P.y, d = Math.hypot(dx, dy), v = d > 6 ? Math.min(d * 5, 190) : 0, inten = v / 190; this.boost = Math.max(0, (this.boost || 0) - dt);
        const ts = Math.max(0.04, Math.min(1, 0.04 + 1.1 * Math.pow(inten, 0.8) + (this.boost > 0 ? 0.6 : 0))); this.ts += (ts - this.ts) * Math.min(1, dt * 14); const g = dt * this.ts; this.gt += g;
        if (v) { const nx = P.x + dx / d * v * dt, ny = P.y + dy / d * v * dt; if (!this.hitObs(nx, P.y, 8)) P.x = clamp(nx, 10, w - 10); if (!this.hitObs(P.x, ny, 8)) P.y = clamp(ny, 70, h - 10); }
        // pick up dropped guns
        this.picks.forEach(k => { k.t += g; if (!k.dead && Math.hypot(k.x - P.x, k.y - P.y) < 18) { k.dead = true; this.wp = k.wp; this.ammo = WP[k.wp].ammo; this.shootCd = Math.min(this.shootCd, 0.15); this.floats.push({ t: WP[k.wp].name, x: P.x, y: P.y - 24, age: 0, c: 'good' }); sfx(880, 0.08, 0.04, 'square'); } }); this.picks = this.picks.filter(k => !k.dead);
        this.pb.forEach(b => { b.x += b.vx * g; b.y += b.vy * g; b.life -= g; this.en.forEach(e => { if (!e.dead && b.hit.indexOf(e) < 0 && Math.hypot(e.x - b.x, e.y - b.y) < 14) { b.hit.push(e); this.kill(e); if (!b.pierce) b.dead = true; } }); if (b.life <= 0 || this.hitObs(b.x, b.y, 2) || b.x < 0 || b.x > w || b.y < 60 || b.y > h) b.dead = true; });
        this.eb.forEach(b => { b.x += b.vx * g; b.y += b.vy * g; b.life -= g; if (Math.hypot(b.x - P.x, b.y - P.y) < 10) { this.die(); return; } if (b.life <= 0 || this.hitObs(b.x, b.y, 2) || b.x < -10 || b.x > w + 10 || b.y < 50 || b.y > h + 10) b.dead = true; });
        if (this.state !== 'run') return;
        this.en.forEach(e => { if (e.dead) return; e.mv += g * 0.6; this.moveEn(e, Math.cos(e.mv) * 30 * g, Math.sin(e.mv * 1.3) * 22 * g);
          const dd = Math.hypot(P.x - e.x, P.y - e.y) || 1, want = e.wp === 'shotgun' ? 150 : 260, near = e.wp === 'shotgun' ? 70 : 120;
          if (dd > want) this.moveEn(e, (P.x - e.x) / dd * 26 * g, (P.y - e.y) / dd * 26 * g); else if (dd < near) this.moveEn(e, -(P.x - e.x) / dd * 26 * g, -(P.y - e.y) / dd * 26 * g);
          e.cd -= g; if (e.cd <= 0) { const W = WP[e.wp], sp = (120 + this.stage * 6) / 520;
            if (e.wp === 'uzi') { if (!e.burst) e.burst = 3; this.fire(this.eb, e.x, e.y, P.x, P.y, { n: 1, sp: 520, spr: 0.12, life: 9, col: W.col }, sp); e.burst--; e.cd = e.burst ? 0.16 : rand(2.2, 3.4) - Math.min(0.9, this.stage * 0.1); }
            else { this.fire(this.eb, e.x, e.y, P.x, P.y, e.wp === 'shotgun' ? { n: 3, sp: 520, spr: 0.34, life: 1.6, col: W.col } : { n: 1, sp: 520, spr: 0, life: 9, col: W.col }, e.wp === 'rifle' ? sp * 1.55 : sp); e.cd = (e.wp === 'rifle' ? rand(2.6, 3.8) : rand(1.8, 3.2)) - Math.min(0.9, this.stage * 0.1); }
            sfx(e.wp === 'shotgun' ? 160 : 260, 0.08, 0.03, 'triangle'); } });
        this.pb = this.pb.filter(b => !b.dead); this.eb = this.eb.filter(b => !b.dead); this.en = this.en.filter(e => !e.dead);
        if (!this.en.length && this.state === 'run') { this.score += 100; this.best = Math.max(this.best, this.score); this.floats.push({ t: 'ROOM CLEAR', x: w / 2, y: h * 0.4, age: 0, c: 'bad' }); JING('win'); const keepWp = this.wp, keepAm = this.ammo; this.setup(); this.wp = keepWp; this.ammo = keepAm; }
      },
      gun(c, x, y, a, wp, len) { // little gun silhouettes so you can tell weapons apart
        c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = '#111'; c.lineCap = 'round';
        if (wp === 'shotgun') { c.lineWidth = 3; c.beginPath(); c.moveTo(4, -2.5); c.lineTo(len, -2.5); c.moveTo(4, 2.5); c.lineTo(len, 2.5); c.stroke(); c.fillStyle = WP.shotgun.col; c.fillRect(2, -4, 8, 8); }
        else if (wp === 'uzi') { c.lineWidth = 4; c.beginPath(); c.moveTo(4, 0); c.lineTo(len * 0.75, 0); c.stroke(); c.fillStyle = WP.uzi.col; c.fillRect(6, 1, 4, 7); }
        else if (wp === 'rifle') { c.lineWidth = 3; c.beginPath(); c.moveTo(2, 0); c.lineTo(len * 1.35, 0); c.stroke(); c.fillStyle = WP.rifle.col; c.fillRect(len * 0.45, -3.5, 6, 3); }
        else { c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(len, 0); c.stroke(); }
        c.restore(); },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK, P = this.p; drawBg(c, w, h); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, 60, w, h);
        this.obs.forEach(o => { c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(o.x + 5, o.y + 7, o.w, o.h); c.fillStyle = '#fafafa'; c.fillRect(o.x, o.y, o.w, o.h); c.strokeStyle = '#bdbdbd'; c.lineWidth = 2; c.strokeRect(o.x, o.y, o.w, o.h); });
        this.picks.forEach(k => { const bob = Math.sin(k.t * 6 + k.x) * 2; c.fillStyle = 'rgba(0,0,0,.12)'; c.beginPath(); c.ellipse(k.x, k.y + 8, 12, 4, 0, 0, TAU); c.fill(); c.strokeStyle = WP[k.wp].col; c.lineWidth = 2; c.setLineDash([3, 3]); c.beginPath(); c.arc(k.x, k.y + bob, 15, 0, TAU); c.stroke(); c.setLineDash([]); this.gun(c, k.x - 8, k.y + bob, -0.35, k.wp, 16); txt(c, WP[k.wp].name, k.x, k.y + bob - 20, 9, WP[k.wp].col, 'center', MONO); });
        this.en.forEach(e => { c.fillStyle = 'rgba(0,0,0,.14)'; c.beginPath(); c.arc(e.x + 3, e.y + 5, 12, 0, TAU); c.fill(); c.fillStyle = '#e63232'; c.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU - Math.PI / 2; c.lineTo(e.x + Math.cos(a) * ER, e.y + Math.sin(a) * ER); } c.closePath(); c.fill(); c.strokeStyle = '#8a1414'; c.lineWidth = 2; c.stroke(); this.gun(c, e.x, e.y, Math.atan2(P.y - e.y, P.x - e.x), e.wp, 20); });
        this.pb.forEach(b => { c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x - b.vx * 0.03, b.y - b.vy * 0.03); c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.arc(b.x, b.y, b.pierce ? 3 : 4, 0, TAU); c.fill(); });
        this.eb.forEach(b => { c.fillStyle = '#e63232'; c.beginPath(); c.arc(b.x, b.y, 6, 0, TAU); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 2; c.stroke(); });
        this.parts.forEach(q => { c.globalAlpha = clamp(q.l, 0, 1); c.fillStyle = q.c; c.fillRect(q.x, q.y, 5, 5); c.globalAlpha = 1; });
        if (this.state !== 'dead') { c.fillStyle = 'rgba(0,0,0,.14)'; c.beginPath(); c.arc(P.x + 3, P.y + 5, 10, 0, TAU); c.fill(); if (this.wp !== 'pistol') this.gun(c, P.x, P.y, Math.atan2(this.ty + 40 - P.y, this.tx - P.x) || -Math.PI / 2, this.wp, 16); c.fillStyle = '#2b2b2b'; c.beginPath(); c.arc(P.x, P.y, 10, 0, TAU); c.fill(); c.strokeStyle = '#000'; c.lineWidth = 2; c.stroke(); }
        const t = this.ts; txt(c, 'HOT', w / 2 - 42, 36, 26, '#111', 'center'); txt(c, 'TIME', w / 2 + 38, 36, 26, '#e63232', 'center'); box(c, 16, 46, w - 32, 6, { fill: 'rgba(0,0,0,.12)', r: 3, hard: 0, soft: 0, lw: 0 }); box(c, 16, 46, Math.max(4, (w - 32) * t), 6, { fill: '#e63232', r: 3, hard: 0, soft: 0, lw: 0 }); txt(c, 'stage ' + this.stage + '  score ' + this.score, w / 2, 66, 11, '#555', 'center', MONO);
        const W = WP[this.wp]; box(c, 12, h - 34, 118, 24, { fill: 'rgba(255,255,255,.85)', r: 3, hard: 0, soft: 0, lw: 2, line: '#111' }); txt(c, W.name + '  ' + (this.ammo === Infinity ? '∞' : this.ammo), 71, h - 17, 11, this.wp === 'pistol' ? '#111' : W.col, 'center', MONO);
        if (this.msgT > 0 && this.banner) txt(c, this.banner, w / 2, h * 0.5, 34, '#e63232', 'center');
        if (this.state === 'run' && this.ts < 0.2) { c.fillStyle = 'rgba(0,0,0,.04)'; c.fillRect(0, 60, w, h); }
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

  skin('arenax', { bg: ['#1b2a4a', '#243b6b'], pat: 'grid', patc: 'rgba(120,180,255,.1)', fg: '#ffffff', dim: '#9fb6e0', panel: '#2d4a7c', pfg: '#ffffff', dark: true, line: '#ffffff', lw: 2, r: 8, pal: ['#ff7a1a', '#ffe14d', '#44d9a6', '#2f8bff'], good: '#44d9a6', bad: '#ff7a1a', font: '"Russo One","Impact",sans-serif', fw: 400, fs: 0.95, mono: '"Share Tech Mono","Courier New",monospace', mw: 400, ms: 1, dcase: 'upper', veil: 'rgba(27,42,74,.86)', vfg: '#ffffff', slide: '#1b2a4a', sbgc: '#1b2a4a', sfg: '#ffffff', sdim: '#a9bfe6', stag: '#ffe14d', tsize: 25, tfw: 400, tls: '.04em', tcase: 'uppercase', frame: 'box-shadow:0 0 0 3px #2f8bff,0 0 0 6px #ff7a1a' });
  skin('hot', { bg: ['#e9e9e9', '#d9d9d9'], pat: 'none', patc: 'rgba(0,0,0,.05)', fg: '#111111', dim: '#666666', panel: '#ffffff', pfg: '#111111', line: '#111111', lw: 2, r: 2, pal: ['#e63232', '#111111', '#888888', '#bbbbbb'], good: '#111111', bad: '#e63232', font: '"Archivo Black","Impact",sans-serif', fw: 400, fs: 0.95, mono: '"Space Mono","Courier New",monospace', mw: 700, ms: 0.9, dcase: 'upper', veil: 'rgba(233,233,233,.9)', vfg: '#e63232', slide: '#111111', sbgc: '#111111', sfg: '#f5f5f5', sdim: '#bbbbbb', stag: '#e63232', tsize: 26, tfw: 400, tls: '.03em', tcase: 'uppercase', frame: 'box-shadow:0 0 0 2px #111,6px 6px 0 2px #e63232' });

  NEW_SLIDES.push(
    mk(makeBoostBall(SKINS.arenax), 'Boost Ball', SKINS.arenax, 'Rocket cars, one ball, two goals. Boost, flip and score on the computer in 90 seconds.', '#carsoccer #boost #sports', 11.2e9, 3.8e9, 1.3e9, 'cars'),
    mk(makeHotTime(SKINS.hot), 'Hot Time', SKINS.hot, 'Time only moves when you move. Dodge slow bullets, line up shots, clear every room.', '#timestop #shooter #stylish', 9.6e9, 3.0e9, 980e6, 'hot')
  );

