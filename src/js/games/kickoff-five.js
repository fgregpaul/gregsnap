  /* ----- Kickoff Five: 5-a-side indoor soccer vs the computer (walls bounce, goals are gaps). You control the blue player
     nearest the ball; PASS to the teammate you point at, hold SHOOT for power (or slide-tackle without the ball). ----- */
  function makeSoccer(sk) {
    const KEY = 'kickofffive', PW = 200, PH = 320, GW = 60, PR = 5, F = (s, w) => QG.F(s, '"Press Start 2P",monospace', w || 400);
    const HOME = [[100, 300], [60, 250], [140, 250], [70, 190], [130, 190]], sv = QG.load(KEY, { w: 0, d: 0, l: 0 });
    return Object.assign({
      sk, hold: true, title: 'Kickoff Five', how: 'Drag to run. PASS to the player you point at, hold SHOOT and let go to blast it. No ball? SHOOT slides in for a tackle.', fsAspect: 0.62,
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      P: [], ball: null, ctl: null, sc: [0, 0], clock: 180, pause: 0, charge: 0, charging: false, keys: new Set(), mv: null, rec: sv, msgT: 0, msgS: '', kickTeam: 0,
      S() { return Math.min(this.w / (PW + 30), (this.h - 150) / (PH + 36), 2.2); },
      toS(x, y) { const s = this.S(), top = 54, bot = 96, av = this.h - top - bot; if ((PH + 36) * s <= av) return [this.w / 2 + (x - PW / 2) * s, top + av / 2 + (y - PH / 2) * s]; const half = av / 2 / s, cy = clamp(this.cy, half - 18, PH + 18 - half); return [this.w / 2 + (x - PW / 2) * s, top + av / 2 + (y - cy) * s]; },
      reset() { this.P = []; for (let t = 0; t < 2; t++) for (let i = 0; i < 5; i++) { const [hx, hy] = HOME[i]; this.P.push({ t, i, hx: t ? PW - hx : hx, hy: t ? PH - hy : hy, x: 0, y: 0, vx: 0, vy: 0, face: t ? Math.PI / 2 : -Math.PI / 2, cd: 0, slide: 0, stun: 0, anim: 0 }); } this.sc = [0, 0]; this.clock = 180; this.kickoff(0); this.state = 'ready'; },
      kickoff(team) { this.kickTeam = team; for (const p of this.P) { p.x = p.hx; p.y = p.t === 0 ? Math.max(p.hy, PH / 2 + 12) : Math.min(p.hy, PH / 2 - 12); p.vx = p.vy = 0; p.slide = p.stun = 0; } this.ball = { x: PW / 2, y: PH / 2, vx: 0, vy: 0, z: 0, vz: 0, own: null, last: null }; const k = this.P.find(p => p.t === team && p.i === 3); k.x = PW / 2 - 6; k.y = PH / 2 + (team ? -8 : 8); this.ball.own = k; this.pause = 1.2; this.cy = PH / 2; },
      enter() { if (this.state !== 'run') this.reset(); },
      goalY(t) { return t === 0 ? 0 : PH; },
      boot(p, dx, dy, sp, lift) { const b = this.ball, L = Math.hypot(dx, dy) || 1; b.own = null; b.vx = dx / L * sp; b.vy = dy / L * sp; b.vz = lift || 0; b.last = p; p.cd = 0.35; sfx(sp > 200 ? 160 : 260, 0.05, 0.04, 'square'); },
      pass(p, ax, ay) { let best = null, bs = -1e9; for (const q of this.P) { if (q.t !== p.t || q === p || q.i === 0) continue; const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy); if (d < 18 || d > 170) continue; const al = (dx * ax + dy * ay) / d, opp = this.P.filter(o => o.t !== p.t && this.segD(p.x, p.y, q.x, q.y, o.x, o.y) < 9).length, s = al * 2 - d / 120 - opp * 1.5 + (p.t === 0 ? -dy : dy) / 200; if (s > bs) { bs = s; best = q; } } if (!best) { this.boot(p, ax, ay, 150); return; } const lx = best.x + best.vx * 0.3, ly = best.y + best.vy * 0.3; this.boot(p, lx - p.x, ly - p.y, clamp(Math.hypot(lx - p.x, ly - p.y) * 1.3 + 60, 110, 230)); },
      segD(x0, y0, x1, y1, px, py) { const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, t = clamp(((px - x0) * dx + (py - y0) * dy) / L2, 0, 1); return Math.hypot(x0 + dx * t - px, y0 + dy * t - py); },
      shoot(p, pw, aimX) { const gy = this.goalY(p.t === 0 ? 0 : 1), gx = PW / 2 + clamp(aimX, -1, 1) * (GW / 2 - 6) + (Math.random() - 0.5) * (1 - pw) * 26; this.boot(p, gx - p.x, gy - p.y, 170 + pw * 170, 30 + pw * 70); },
      bind(cv) {
        const pos = e => ptrPos(cv, e);
        cv.addEventListener('pointerdown', e => { if (this.kick2()) return; if (this.state !== 'run') return; const p = pos(e), B = this.btns(); if (Math.hypot(p[0] - B.s.x, p[1] - B.s.y) < B.s.r * 1.25) { this.charging = true; this.charge = 0; this.sid = e.pointerId; return; } if (Math.hypot(p[0] - B.p.x, p[1] - B.p.y) < B.p.r * 1.25) { this.doPass(); return; } if (!this.mv) this.mv = { id: e.pointerId, cx: p[0], cy: p[1], x: p[0], y: p[1] }; });
        cv.addEventListener('pointermove', e => { if (this.mv && this.mv.id === e.pointerId) { const p = pos(e); this.mv.x = p[0]; this.mv.y = p[1]; } });
        const up = e => { if (this.mv && this.mv.id === e.pointerId) this.mv = null; if (this.charging && e.pointerId === this.sid) { this.charging = false; this.doShoot(); } }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      },
      kick2() { return MIX.kick.call(this); },
      key(e) { const dn = e.type === 'keydown'; if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) { if (dn) this.keys.add(e.code); else this.keys.delete(e.code); return true; }
        if (e.code === 'Space' || e.code === 'KeyX') { if (dn) { if (this.kick2()) return true; if (!this.charging) { this.charging = true; this.charge = 0; } } else if (this.charging) { this.charging = false; this.doShoot(); } return true; } if (e.code === 'KeyZ' || e.code === 'KeyE') { if (dn) this.doPass(); return true; } return false; },
      inp() { let ix = 0, iy = 0; const K = this.keys; if (K.has('KeyA') || K.has('ArrowLeft')) ix--; if (K.has('KeyD') || K.has('ArrowRight')) ix++; if (K.has('KeyW') || K.has('ArrowUp')) iy--; if (K.has('KeyS') || K.has('ArrowDown')) iy++; if (this.mv) { const dx = this.mv.x - this.mv.cx, dy = this.mv.y - this.mv.cy, L = Math.hypot(dx, dy); if (L > 4) { ix = dx / Math.max(L, 36); iy = dy / Math.max(L, 36); } } return [ix, iy]; },
      doPass() { const c = this.ctl; if (!c || this.pause > 0) return; if (this.ball.own === c) { const [ix, iy] = this.inp(), L = Math.hypot(ix, iy); this.pass(c, L > 0.2 ? ix / L : Math.cos(c.face), L > 0.2 ? iy / L : Math.sin(c.face)); } else this.switchCtl(true); },
      doShoot() { const c = this.ctl; if (!c || this.pause > 0) return; const pw = Math.min(1, this.charge); if (this.ball.own === c) { const [ix] = this.inp(); this.shoot(c, pw, ix); } else if (!c.slide) { c.slide = 0.45; c.vx = Math.cos(c.face) * 150; c.vy = Math.sin(c.face) * 150; sfx(200, 0.08, 0.03, 'sawtooth'); } this.charge = 0; },
      switchCtl(force) { const b = this.ball; if (b.own && b.own.t === 0) { this.ctl = b.own; return; } const cand = this.P.filter(p => p.t === 0 && p.i !== 0).sort((a, c) => Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(c.x - b.x, c.y - b.y)); if (force) { const i = cand.indexOf(this.ctl); this.ctl = cand[i === 0 ? 1 : 0]; } else if (!this.ctl || this.ctl.i === 0 || Math.hypot(this.ctl.x - b.x, this.ctl.y - b.y) > Math.hypot(cand[0].x - b.x, cand[0].y - b.y) + 18) this.ctl = cand[0]; },
      ai(p, dt) {
        const b = this.ball, mine = b.own && b.own.t === p.t, att = p.t === 0 ? -1 : 1; let tx, ty, sp = 72;
        if (p.i === 0) { const gy = p.t === 0 ? PH - 8 : 8; tx = clamp(b.x, PW / 2 - GW / 2 + 4, PW / 2 + GW / 2 - 4); ty = gy; const toward = (p.t === 0 ? b.vy > 40 : b.vy < -40), d = Math.hypot(b.x - p.x, b.y - p.y); if (toward && d < 110) { const tt = Math.abs((gy - b.y) / (b.vy || 1)); tx = clamp(b.x + b.vx * tt, PW / 2 - GW / 2, PW / 2 + GW / 2); sp = 150; } if (b.own === p) { p.hold = (p.hold || 0) + dt; if (p.hold > 0.8) { p.hold = 0; this.pass(p, 0, att); } return [0, 0]; } }
        else if (b.own === p) {
          const gy = this.goalY(p.t === 0 ? 0 : 1), dg = Math.hypot(PW / 2 - p.x, gy - p.y), press = this.P.some(o => o.t !== p.t && Math.hypot(o.x - p.x, o.y - p.y) < 16);
          if (dg < 95 && Math.random() < dt * 3) { this.shoot(p, 0.55 + Math.random() * 0.4, (Math.random() - 0.5) * 1.6); return [0, 0]; }
          if (press && Math.random() < dt * 2.5) { this.pass(p, (Math.random() - 0.5) * 0.6, att); return [0, 0]; }
          tx = p.x + (PW / 2 - p.x) * 0.3 + Math.sin(this.clock + p.i) * 20; ty = p.y + att * 40; sp = 64;
        } else if (!mine && this.P.filter(q => q.t === p.t && q.i !== 0).sort((a, c) => Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(c.x - b.x, c.y - b.y)).slice(0, 2).includes(p)) { tx = b.x + b.vx * 0.2; ty = b.y + b.vy * 0.2; sp = 78; if (b.own && Math.hypot(b.own.x - p.x, b.own.y - p.y) < 14 && !p.slide && Math.random() < dt * 1.2) { p.slide = 0.4; const a = Math.atan2(b.y - p.y, b.x - p.x); p.vx = Math.cos(a) * 150; p.vy = Math.sin(a) * 150; return [0, 0]; } }
        else { const shift = (b.y - PH / 2) * 0.6 + (mine ? att * 40 : -att * 10); tx = p.hx + (b.x - PW / 2) * 0.35; ty = clamp(p.hy + shift, 20, PH - 20); sp = 60; }
        const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy); return d > 3 ? [dx / d * Math.min(1, d / 10) * sp / 80, dy / d * Math.min(1, d / 10) * sp / 80] : [0, 0];
      },
      tick(dt) {
        this.decay(dt); dt = Math.min(dt, 0.04); this.msgT -= dt;
        if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        if (this.charging) this.charge = Math.min(1, this.charge + dt * 1.4);
        if (this.pause > 0) { this.pause -= dt; if (this.pause <= 0 && this.goalT) { this.goalT = 0; this.kickoff(this.kickTeam); this.pause = 0.8; } this.cy += (this.ball.y - this.cy) * Math.min(1, dt * 3); return; }
        this.clock -= dt; if (this.clock <= 0) { this.clock = 0; this.endMatch(); return; }
        this.switchCtl(false); const b = this.ball;
        for (const p of this.P) {
          p.cd -= dt; p.stun = Math.max(0, p.stun - dt);
          let ix = 0, iy = 0; if (p.slide > 0) { p.slide -= dt; p.vx *= Math.pow(0.1, dt); p.vy *= Math.pow(0.1, dt); }
          else if (p.stun <= 0) { if (p === this.ctl) { [ix, iy] = this.inp(); if (!ix && !iy && !this.charging && this.ball.own !== p) { [ix, iy] = this.ai(p, dt); ix *= 0.7; iy *= 0.7; } } else [ix, iy] = this.ai(p, dt); const L = Math.hypot(ix, iy); if (L > 1) { ix /= L; iy /= L; } const mx = (p === this.ctl ? 82 : 76) * (b.own === p ? 0.88 : 1); p.vx += (ix * mx - p.vx) * Math.min(1, dt * 8); p.vy += (iy * mx - p.vy) * Math.min(1, dt * 8); if (L > 0.15) { p.face = Math.atan2(iy, ix); p.anim += dt * 12; } }
          else { p.vx *= 0.9; p.vy *= 0.9; }
          p.x = clamp(p.x + p.vx * dt, PR, PW - PR); p.y = clamp(p.y + p.vy * dt, PR - (Math.abs(p.x - PW / 2) < GW / 2 ? 6 : 0), PH - PR + (Math.abs(p.x - PW / 2) < GW / 2 ? 6 : 0));
        }
        for (let i = 0; i < this.P.length; i++) for (let j = i + 1; j < this.P.length; j++) { const a = this.P[i], c = this.P[j], dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy); if (d < PR * 2 && d > 0) { const o = (PR * 2 - d) / 2; a.x -= dx / d * o; a.y -= dy / d * o; c.x += dx / d * o; c.y += dy / d * o; } }
        if (b.own) { const o = b.own; b.x = o.x + Math.cos(o.face) * 6; b.y = o.y + Math.sin(o.face) * 6; b.vx = o.vx; b.vy = o.vy; b.z = 0;
          for (const q of this.P) { if (q.t === o.t) continue; const d = Math.hypot(q.x - b.x, q.y - b.y); if (d < 7 && (q.slide > 0 || Math.random() < dt * (q === this.ctl ? 2.2 : 1.6))) { b.own = null; b.vx = q.vx * 0.8 + (Math.random() - 0.5) * 60; b.vy = q.vy * 0.8 + (Math.random() - 0.5) * 60; q.cd = 0.15; o.stun = q.slide > 0 ? 0.6 : 0.2; o.cd = 0.4; sfx(220, 0.05, 0.03, 'square'); break; } } }
        else {
          b.vz -= 400 * dt; b.z += b.vz * dt; if (b.z < 0) { b.z = 0; b.vz = Math.abs(b.vz) > 40 ? -b.vz * 0.45 : 0; } const fr = b.z > 0 ? 0.6 : 1.4; b.vx *= Math.pow(0.5, dt * fr); b.vy *= Math.pow(0.5, dt * fr); b.x += b.vx * dt; b.y += b.vy * dt;
          const inMouth = Math.abs(b.x - PW / 2) < GW / 2 - 2;
          if (b.y < 0 && inMouth && b.z < 14) { this.goal(0); return; } if (b.y > PH && inMouth && b.z < 14) { this.goal(1); return; }
          if (b.x < 2) { b.x = 2; b.vx = Math.abs(b.vx) * 0.7; } if (b.x > PW - 2) { b.x = PW - 2; b.vx = -Math.abs(b.vx) * 0.7; } if (b.y < 2 && !inMouth) { b.y = 2; b.vy = Math.abs(b.vy) * 0.7; } if (b.y > PH - 2 && !inMouth) { b.y = PH - 2; b.vy = -Math.abs(b.vy) * 0.7; } if (b.y < -8 || b.y > PH + 8) { b.y = clamp(b.y, 2, PH - 2); b.vy = -b.vy * 0.5; }
          if (b.z < 8) for (const p of this.P) { if (p.cd > 0) continue; const d = Math.hypot(p.x - b.x, p.y - b.y), sp = Math.hypot(b.vx, b.vy); if (d < (p.i === 0 ? 11 : 7)) { const save = p.i === 0 && sp > 120; if (sp < 170 || p.i === 0 && (Math.random() < 0.75 || !save)) { b.own = p; b.last = p; p.hold = 0; if (save) { this.msgS = 'SAVE!'; this.msgT = 1; sfx(700, 0.08, 0.04, 'square'); } break; } else { b.vx = -b.vx * 0.4 + (Math.random() - 0.5) * 40; b.vy = -b.vy * 0.4; p.cd = 0.3; } } }
        }
        this.cy += (b.y - this.cy) * Math.min(1, dt * 3);
      },
      goal(team) { this.sc[team]++; this.msgS = team === 0 ? 'GOAL!' : 'THEY SCORE'; this.msgT = 2; this.pause = 2; this.goalT = 1; this.kickTeam = 1 - team; this.shake = 0.4; if (team === 0) { JING('win'); buzz(40); } else sfx(150, 0.4, 0.05, 'sawtooth'); this.score = this.sc[0]; },
      endMatch() { const [a, b] = this.sc; if (a > b) this.rec.w++; else if (a === b) this.rec.d++; else this.rec.l++; QG.save(KEY, this.rec); this.state = 'dead'; this.dead = 0; this.msg = a > b ? 'You win ' + a + '-' + b + '!' : a === b ? 'Draw ' + a + '-' + b + '.' : 'You lose ' + a + '-' + b + '.'; this.best = this.rec.w; JING(a > b ? 'win' : 'over'); },
      btns() { return { s: { x: this.w - 48, y: this.h - 60, r: 30 }, p: { x: this.w - 108, y: this.h - 34, r: 23 } }; },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, s = this.S(), [x0, y0] = this.toS(0, 0), [x1, y1] = this.toS(PW, PH);
        c.fillStyle = '#2a6a2a'; c.fillRect(-this.ox, -this.oy, this.W, this.H);
        for (let k = 0; k < 16; k++) { c.fillStyle = k % 2 ? '#3a8a3a' : '#348034'; c.fillRect(x0 - 14 * s, y0 + k * (PH / 16) * s, (PW + 28) * s, (PH / 16) * s + 1); }
        c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = Math.max(1.5, s); c.strokeRect(x0, y0, x1 - x0, y1 - y0); const [mx, my] = this.toS(PW / 2, PH / 2); c.beginPath(); c.moveTo(x0, my); c.lineTo(x1, my); c.stroke(); c.beginPath(); c.arc(mx, my, 30 * s, 0, TAU); c.stroke();
        for (const t of [0, 1]) { const gy = t ? PH : 0, [ax, ay] = this.toS(PW / 2 - 45, gy), bw = 90 * s, bh = 40 * s * (t ? -1 : 1); c.strokeRect(ax, ay, bw, bh); c.beginPath(); const [px2, py2] = this.toS(PW / 2, t ? PH - 28 : 28); c.arc(px2, py2, 1.5 * s, 0, TAU); c.fillStyle = '#fff'; c.fill();
          const [gx, gy2] = this.toS(PW / 2 - GW / 2, gy); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(gx, t ? gy2 : gy2 - 10 * s, GW * s, 10 * s); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1; for (let k = 0; k <= GW; k += 6) { c.beginPath(); c.moveTo(gx + k * s, t ? gy2 : gy2 - 10 * s); c.lineTo(gx + k * s, t ? gy2 + 10 * s : gy2); c.stroke(); } c.fillStyle = '#ffffff'; c.fillRect(gx - 2, t ? gy2 : gy2 - 10 * s, 3, 10 * s); c.fillRect(gx + GW * s - 1, t ? gy2 : gy2 - 10 * s, 3, 10 * s); c.lineWidth = Math.max(1.5, s); c.strokeStyle = 'rgba(255,255,255,.85)'; }
        c.fillStyle = '#c8c0b0'; c.fillRect(x0 - 16 * s, y0 - 16 * s, 6 * s, (PH + 32) * s); c.fillRect(x1 + 10 * s, y0 - 16 * s, 6 * s, (PH + 32) * s);
        const b = this.ball;
        for (const p of this.P.slice().sort((a, q) => a.y - q.y)) { const [x, y] = this.toS(p.x, p.y), r = PR * s * 1.45; c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x + 2, y + 3, r, r * 0.6, 0, 0, TAU); c.fill();
          if (p === this.ctl) { c.strokeStyle = '#ffd23f'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y + 2, r * 1.6, r, 0, 0, TAU); c.stroke(); }
          const step = Math.sin(p.anim) * 2; c.fillStyle = '#1a1a1a'; c.fillRect(x - r * 0.6 + Math.cos(p.face + 1.57) * 0, y + r * 0.4 + step, r * 0.4, r * 0.6); c.fillRect(x + r * 0.2, y + r * 0.4 - step, r * 0.4, r * 0.6);
          c.fillStyle = p.i === 0 ? (p.t ? '#ffd23f' : '#5ae06a') : p.t ? '#e83a3a' : '#2a6ae8'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = '#f0c8a0'; c.beginPath(); c.arc(x + Math.cos(p.face) * r * 0.25, y - r * 0.45 + Math.sin(p.face) * r * 0.15, r * 0.48, 0, TAU); c.fill(); c.fillStyle = p.t ? '#3a1a0a' : '#1a1a2a'; c.beginPath(); c.arc(x + Math.cos(p.face) * r * 0.15, y - r * 0.6, r * 0.42, Math.PI, 0); c.fill();
          if (s > 1.3) QG.T(c, String(p.i + 1), x, y + r * 0.3, F(Math.max(6, r * 0.7)), '#ffffff'); if (p.stun > 0 || p.slide > 0) { c.fillStyle = '#ffffff'; c.fillRect(x - 1, y - r * 2, 2, 2); } }
        { const [x, y] = this.toS(b.x, b.y), r = 2.4 * s; c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x + 1, y + 2, r, r * 0.6, 0, 0, TAU); c.fill(); const by = y - b.z * s * 0.5; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, by, r * (1 + b.z / 60), 0, TAU); c.fill(); c.fillStyle = '#1a1a1a'; c.fillRect(x - 1, by - 1, 2, 2); }
        const [ax] = [w / 2]; c.fillStyle = 'rgba(0,0,0,.6)'; QG.rr(c, w / 2 - 92, 8, 184, 30, 6); c.fill(); QG.T(c, 'YOU ' + this.sc[0] + '-' + this.sc[1] + ' CPU', ax, 18, F(10), '#ffffff'); const mm = Math.floor(this.clock / 60), ss = Math.floor(this.clock % 60); QG.T(c, mm + ':' + String(ss).padStart(2, '0'), ax, 31, F(8), this.clock < 20 ? '#ff6a6a' : '#ffd23f');
        if (this.msgT > 0) QG.T(c, this.msgS, w / 2, h * 0.36, F(this.msgS.length > 6 ? 18 : 26), this.msgS === 'GOAL!' ? '#ffd23f' : '#ffffff');
        const B = this.btns(); c.globalAlpha = 0.85; c.fillStyle = '#e83a3a'; c.beginPath(); c.arc(B.s.x, B.s.y, B.s.r, 0, TAU); c.fill(); if (this.charging) { c.strokeStyle = '#ffd23f'; c.lineWidth = 5; c.beginPath(); c.arc(B.s.x, B.s.y, B.s.r + 4, -Math.PI / 2, -Math.PI / 2 + TAU * this.charge); c.stroke(); } c.fillStyle = '#2a6ae8'; c.beginPath(); c.arc(B.p.x, B.p.y, B.p.r, 0, TAU); c.fill(); c.globalAlpha = 1;
        const hasB = this.ball.own && this.ball.own === this.ctl; QG.T(c, hasB ? 'SHOOT' : 'SLIDE', B.s.x, B.s.y, F(8), '#fff'); QG.T(c, hasB ? 'PASS' : 'SWAP', B.p.x, B.p.y, F(7), '#fff');
        if (this.mv) { c.globalAlpha = 0.35; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(this.mv.cx, this.mv.cy, 36, 0, TAU); c.stroke(); c.globalAlpha = 1; }
        QG.veil1(this, 'Record ' + this.rec.w + 'W ' + this.rec.d + 'D ' + this.rec.l + 'L');
      }
    }, MIX);
  }
  skin('kickofffive', { bg: ['#3a8a3a', '#2a6a2a'], pat: 'none', patc: 'rgba(0,0,0,0)', fg: '#ffffff', dim: '#d0f0d0', panel: '#1a1a1a', pfg: '#ffffff', dark: true, line: '#ffffff', lw: 2, r: 4, pal: ['#2a6ae8', '#e83a3a', '#ffd23f', '#ffffff'], good: '#ffd23f', bad: '#e83a3a', font: '"Press Start 2P",monospace', fw: 400, fs: 0.6, mono: '"Press Start 2P",monospace', mw: 400, ms: 0.6, veil: 'rgba(20,50,20,.78)', vfg: '#ffffff', slide: '#2a6a2a', sbgc: '#2a6a2a', sfg: '#ffffff', sdim: '#d0f0d0', stag: '#ffd23f', tsize: 20, tfw: 400, tls: '0', frame: '' });
  NEW_SLIDES.push(mk(makeSoccer(SKINS.kickofffive), 'Kickoff Five', SKINS.kickofffive, 'Retro 5-a-side indoor footy from straight overhead. Pass, dribble, slide in, and blast it into the top corner before the clock runs out.', '#football #soccer #retro', 17.8e9, 3.4e9, 2.9e9, 'futsal'));

