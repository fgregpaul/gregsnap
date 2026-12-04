  /* ===== Spot Kick: penalty shootout against a keeper ===== */
  function makePens(sk) {
    const KEY = 'spotkick';
    return Object.assign({
      sk, hold: true, title: 'Spot Kick', how: 'Swipe from the ball toward the goal. Longer swipe = higher shot. The keeper learns. 3 misses and it\'s over.', fsAspect: 0.62,
      state: 'ready', score: 0, best: QG.load(KEY, 0), dead: 0, shake: 0, flash: 0, floats: [],
      lives: 3, shot: null, drag: null, kp: null, res: '', resT: 0, conf: [], hist: [],
      geom() { this.s = Math.min(this.w, this.h * 0.62) / 330; this.gw = Math.min(this.w * 0.86, 300 * this.s * 1.1); this.gh = this.gw * 0.38; this.gx = (this.w - this.gw) / 2; this.gb = this.h * 0.36; this.bx = this.w / 2; this.by = this.h * 0.8; this.br = 20 * this.s; },
      layout() { this.geom(); this.keeper(); },
      keeper() { this.kp = { x: this.w / 2, tx: this.w / 2, dive: 0, dir: 0, h: 0, delay: 0, wob: 0 }; },
      reset() { this.geom(); this.score = 0; this.lives = 3; this.floats = []; this.conf = []; this.shot = null; this.res = ''; this.hist = []; this.keeper(); this.state = 'ready'; },
      enter() { if (this.state !== 'run') this.reset(); },
      bind(cv) {
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; if (this.state !== 'run' || this.shot) return; const p = ptrPos(cv, e); this.drag = { x: p[0], y: p[1], ex: p[0], ey: p[1], t: performance.now() }; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
        cv.addEventListener('pointermove', e => { if (!this.drag) return; const p = ptrPos(cv, e); this.drag.ex = p[0]; this.drag.ey = p[1]; });
        ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { const d = this.drag; this.drag = null; if (!d) return; const dx = d.ex - d.x, dy = d.ey - d.y; if (dy > -30) return; this.kickBall(dx, dy); }));
      },
      kickBall(dx, dy) {
        const len = Math.hypot(dx, dy), s = this.s, tx = this.bx + dx / -dy * (this.by - this.gb) * 0.9, hf = clamp((len - 50 * s) / (230 * s), 0, 1.3), ty = this.gb - hf * this.gh;
        this.shot = { x0: this.bx, y0: this.by, tx, ty, t: 0, T: 0.55 }; sfx(140, 0.08, 0.08, 'triangle'); buzz(10);
        const skill = Math.min(0.85, 0.3 + this.score * 0.04), lean = this.hist.length >= 3 ? this.hist.slice(-4).reduce((a, b) => a + b, 0) / Math.min(4, this.hist.length) : 0;
        const guess = Math.random() < skill ? tx + rand(-0.25, 0.25) * this.gw * (1 - skill) : this.w / 2 + (Math.random() < 0.5 ? -1 : 1) * rand(0.1, 0.4) * this.gw + lean * this.gw * 0.15;
        Object.assign(this.kp, { tx: clamp(guess, this.gx + 10, this.gx + this.gw - 10), delay: rand(0.08, 0.2), h: ty < this.gb - this.gh * 0.55 ? 1 : 0 });
        this.hist.push(Math.sign(tx - this.w / 2));
      },
      key(e) { if (e.type !== 'keydown') return false; const m = { ArrowLeft: -1, ArrowUp: 0, ArrowRight: 1 }; if (e.code in m || e.code === 'Space') { if (!this.kick() && !this.shot && this.state === 'run') this.kickBall((m[e.code] || 0) * 90 * this.s + rand(-20, 20), -180 * this.s); return true; } return false; },
      tick(dt) {
        this.decay(dt); QG.stepParts(this.conf, dt, 400);
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') return;
        const k = this.kp; k.wob += dt;
        if (this.shot) {
          const S = this.shot; S.t += dt;
          if (k.delay > 0) k.delay -= dt; else { const d = k.tx - k.x; k.x += clamp(d, -620 * this.s * dt, 620 * this.s * dt); k.dive = Math.min(1, Math.abs(k.tx - this.w / 2) / (this.gw * 0.3)); k.dir = Math.sign(d) || k.dir; }
          if (S.t >= S.T && !S.done) {
            S.done = true; const inGoal = S.tx > this.gx + 6 && S.tx < this.gx + this.gw - 6 && S.ty > this.gb - this.gh + 4;
            const reach = 34 * this.s + this.br * 0.5 + (k.h ? 10 * this.s : 0), ky = this.gb - (k.h ? this.gh * 0.7 : this.gh * 0.3), saved = inGoal && Math.abs(S.tx - k.x) < reach && Math.abs(S.ty - ky) < this.gh * 0.55;
            if (saved) { this.res = 'SAVED'; this.lives--; sfx(200, 0.2, 0.06, 'sawtooth'); this.shake = 0.4; S.bounce = { vx: rand(-200, 200), vy: 300 }; }
            else if (inGoal) { this.res = 'GOAL!'; this.score++; sfx(660, 0.2, 0.06, 'sine'); setTimeout(() => sfx(880, 0.25, 0.05, 'sine'), 120); QG.parts(this.conf, S.tx, S.ty, 30, ['#ffffff', '#ffd43b', '#2bb673', '#ff4d6d'], 380, 1.1); buzz(20); }
            else { this.res = S.ty <= this.gb - this.gh + 4 ? 'OVER THE BAR' : 'WIDE'; this.lives--; sfx(160, 0.25, 0.05, 'triangle'); }
            this.resT = 0;
          }
          if (S.done) { this.resT += dt; if (S.bounce) { S.tx += S.bounce.vx * dt; S.ty += S.bounce.vy * dt; S.bounce.vy += 900 * dt; } if (this.resT > 1.2) { this.shot = null; this.res = ''; this.keeper(); if (this.lives <= 0) { QG.over(this, KEY); this.msg = 'Shootout over.'; } } }
        }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, s = this.s, gx = this.gx, gw = this.gw, gh = this.gh, gb = this.gb;
        c.fillStyle = '#1b3a5c'; c.fillRect(-this.ox, -this.oy, this.W, gb - gh * 0.4 + this.oy);
        for (let i = 0; i < 40; i++) { c.fillStyle = ['#e4e9f2', '#c9405a', '#f2c94c', '#6fa8dc'][i % 4]; c.globalAlpha = 0.5; c.beginPath(); c.arc((i * 37) % w, gb - gh - 30 - (i * 13) % 50, 4, 0, TAU); c.fill(); } c.globalAlpha = 1;
        c.fillStyle = '#2c3e66'; c.fillRect(-this.ox, gb - gh - 12, this.W, 14);
        for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#3fa34d' : '#4fb35d'; const y0 = gb + Math.pow(i / 12, 1.6) * (h - gb), y1 = gb + Math.pow((i + 1) / 12, 1.6) * (h - gb); c.fillRect(-this.ox, y0, this.W, y1 - y0 + 1); }
        c.fillStyle = '#3fa34d'; c.fillRect(-this.ox, gb - gh * 0.4, this.W, gh * 0.4);
        c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2; c.beginPath(); c.moveTo(gx - 40 * s, gb); c.lineTo(gx + gw + 40 * s, gb); c.moveTo(gx - 40 * s, gb); c.lineTo(gx - 90 * s, h * 0.62); c.lineTo(gx + gw + 90 * s, h * 0.62); c.lineTo(gx + gw + 40 * s, gb); c.stroke();
        c.fillStyle = '#fff'; c.beginPath(); c.ellipse(this.bx, this.by + this.br * 0.6, 4 * s, 2 * s, 0, 0, TAU); c.fill();
        c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(gx, gb - gh, gw, gh); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1; for (let x = gx; x <= gx + gw; x += 12 * s) { c.beginPath(); c.moveTo(x, gb - gh); c.lineTo(x + 6 * s, gb); c.stroke(); } for (let y = gb - gh; y <= gb; y += 12 * s) { c.beginPath(); c.moveTo(gx, y); c.lineTo(gx + gw, y); c.stroke(); }
        const k = this.kp, kx = k.x, kh = 70 * s, lean = k.dir * k.dive * (k.h ? 0.9 : 1.2);
        c.save(); c.translate(kx, gb); c.rotate(lean * 0.9); const ky = k.h ? -kh * 0.25 : 0;
        c.fillStyle = '#222'; c.fillRect(-10 * s, ky - 22 * s, 8 * s, 22 * s); c.fillRect(2 * s, ky - 22 * s, 8 * s, 22 * s);
        c.fillStyle = '#ffd43b'; QG.rr(c, -15 * s, ky - 52 * s, 30 * s, 32 * s, 6 * s); c.fill(); c.fillStyle = '#111'; QG.T(c, '1', 0, ky - 36 * s, QG.F(14 * s, '"Anton",sans-serif'), '#111');
        c.fillStyle = '#e9b48a'; c.beginPath(); c.arc(0, ky - 62 * s, 10 * s, 0, TAU); c.fill(); c.fillStyle = '#2b1a10'; c.beginPath(); c.arc(0, ky - 65 * s, 10 * s, Math.PI, TAU); c.fill();
        const ar = k.h ? -1 : 0; c.strokeStyle = '#ffd43b'; c.lineWidth = 7 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(-13 * s, ky - 48 * s); c.lineTo(-30 * s, ky - (48 + 20 * (1 + ar)) * s); c.moveTo(13 * s, ky - 48 * s); c.lineTo(30 * s, ky - (48 + 20 * (1 + ar)) * s); c.stroke(); c.lineCap = 'butt';
        c.fillStyle = '#ff6a3d'; [[-30, 48 + 20 * (1 + ar)], [30, 48 + 20 * (1 + ar)]].forEach(([x, y]) => { c.beginPath(); c.arc(x * s, ky - y * s, 6 * s, 0, TAU); c.fill(); });
        c.restore();
        c.fillStyle = '#f4f4f4'; c.fillRect(gx - 6 * s, gb - gh - 6 * s, 6 * s, gh + 6 * s); c.fillRect(gx + gw, gb - gh - 6 * s, 6 * s, gh + 6 * s); c.fillRect(gx - 6 * s, gb - gh - 6 * s, gw + 12 * s, 6 * s);
        let bx = this.bx, by = this.by, sc = 1; const S = this.shot;
        if (S) { const t = Math.min(1, S.t / S.T), e = 1 - Math.pow(1 - t, 1.6); bx = S.x0 + (S.tx - S.x0) * e; by = S.y0 + (S.ty - S.y0) * e - Math.sin(t * Math.PI) * 30 * s; sc = 1 - 0.55 * e; if (S.done) { bx = S.tx; by = S.ty; sc = 0.45; } }
        const r = this.br * sc; c.fillStyle = 'rgba(0,0,0,.2)'; if (!S) { c.beginPath(); c.ellipse(bx + 3, by + r * 0.9, r, r * 0.3, 0, 0, TAU); c.fill(); }
        c.fillStyle = '#fff'; c.beginPath(); c.arc(bx, by, r, 0, TAU); c.fill(); c.strokeStyle = '#222'; c.lineWidth = Math.max(1, r * 0.08); c.stroke();
        c.fillStyle = '#222'; c.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; c.lineTo(bx + Math.cos(a) * r * 0.35, by + Math.sin(a) * r * 0.35); } c.fill();
        for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5 + Math.PI / 5; c.beginPath(); c.arc(bx + Math.cos(a) * r * 0.85, by + Math.sin(a) * r * 0.85, r * 0.2, 0, TAU); c.fill(); }
        if (this.drag) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 4; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(this.drag.x, this.drag.y); c.lineTo(this.drag.ex, this.drag.ey); c.stroke(); c.setLineDash([]); }
        QG.drawParts(c, this.conf); drawFloats(c, this);
        if (this.res) { const good = this.res === 'GOAL!'; QG.T(c, this.res, w / 2, h * 0.55, QG.F(good ? 48 : 34, '"Anton",sans-serif'), good ? '#ffffff' : '#ffd0d0'); }
        QG.rr(c, 10, 10, 120, 30, 6); c.fillStyle = 'rgba(10,20,40,.75)'; c.fill(); QG.T(c, 'GOALS ' + this.score, 20, 26, QG.F(14, '"Anton",sans-serif'), '#ffffff', 'left');
        for (let i = 0; i < 3; i++) { c.fillStyle = i < this.lives ? '#ffffff' : 'rgba(255,255,255,.2)'; c.beginPath(); c.arc(w - 20 - i * 20, 25, 7, 0, TAU); c.fill(); }
        txt(c, 'BEST ' + this.best, w - 12, 48, 11, '#ffffff', 'right', MONO);
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }
  skin('spotkick', { bg: ['#1b3a5c', '#3fa34d'], pat: 'none', fg: '#ffffff', dim: '#cfe3ff', panel: '#0f2238', pfg: '#ffffff', dark: true, line: '#ffffff', lw: 0, r: 4, pal: ['#ffd43b', '#2bb673', '#ff4d6d', '#6fa8dc'], good: '#ffd43b', bad: '#ff4d6d', font: '"Anton","Oswald",sans-serif', fw: 400, fs: 1.05, mono: '"Oswald",sans-serif', mw: 500, ms: 1, veil: 'rgba(15,34,56,.72)', vfg: '#ffffff', slide: '#0f2238', sbgc: '#0f2238', sfg: '#ffffff', sdim: '#cfe3ff', stag: '#ffd43b', tsize: 30, tfw: 400, tls: '.03em', tcase: 'uppercase', frame: '' });
  NEW_SLIDES.push(mk(makePens(SKINS.spotkick), 'Spot Kick', SKINS.spotkick, 'Penalty shootout. Swipe to aim, swipe longer to go top corner. The keeper studies where you like to shoot, so mix it up.', '#football #penalties #swipe', 18.9e9, 4.1e9, 3.3e9, 'pens'));

