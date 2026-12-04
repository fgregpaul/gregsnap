  /* ----- Jet Lab: hold to fly a jetpack down an endless lab hallway (inspired by jetpack runners) ----- */
  function makeJetLab(sk) {
    const KEY = 'jetlab', sv = QG.load(KEY, { best: 0, coins: 0 });
    const FN = s => QG.F(s, 'Bungee,"Titan One",sans-serif', 400);
    return Object.assign({
      sk, hold: true, title: 'Jet Lab', how: 'Hold to fly up, let go to fall. Dodge the zappers and the missiles, grab the coins.', fsAspect: 0.75,
      state: 'ready', score: 0, best: sv.best | 0, dead: 0, shake: 0, flash: 0, floats: [],
      coins: sv.coins | 0, run: 0, held: false, t: 0, y: 0, vy: 0, spd: 0, dist: 0, gap: 0, zs: [], ms: [], cs: [], fx: [], dying: 0, slide: 0, scroll: 0,
      geom() { const h = this.h; this.top = 70; this.floor = h - Math.max(46, h * 0.08); this.px = Math.max(70, this.w * 0.26); this.pr = clamp(h * 0.024, 11, 17); },
      layout() { this.geom(); },
      reset() { this.geom(); this.y = this.floor - this.pr * 1.4; this.vy = 0; this.spd = 270; this.dist = 0; this.gap = 380; this.zs = []; this.ms = []; this.cs = []; this.fx = []; this.dying = 0; this.slide = 0; this.run = 0; this.score = 0; this.held = false; this.floats = []; this.state = 'ready'; },
      enter() { if (this.state !== 'run') this.reset(); },
      bind(cv) {
        cv.addEventListener('pointerdown', () => { if (this.kick()) { if (this.state === 'run') this.held = true; return; } this.held = true; });
        const up = () => { this.held = false; };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', up);
      },
      key(e) {
        if (e.code !== 'Space' && e.code !== 'ArrowUp' && e.code !== 'KeyW') return false;
        if (e.type === 'keydown') { if (!e.repeat && this.kick()) { if (this.state === 'run') this.held = true; return true; } this.held = true; } else if (e.type === 'keyup') this.held = false;
        return true;
      },
      spawn() {
        const lo = this.top + 30, hi = this.floor - 30, H = hi - lo, x = this.w + 60, d = this.dist, r = Math.random();
        if (r < 0.42 || d < 200) {
          const coinsY = lo + rand(0.1, 0.9) * H, rows = 2 + ((Math.random() * 3) | 0), cols = 5 + ((Math.random() * 6) | 0), wave = Math.random() < 0.4;
          for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const cy = coinsY + (j - rows / 2) * 24 + (wave ? Math.sin(i * 0.7) * 34 : 0); if (cy > lo && cy < hi) this.cs.push({ x: x + i * 26, y: cy }); }
          this.gap = cols * 26 + rand(120, 220);
          if (d > 200 && Math.random() < 0.5) this.zap(x + cols * 13, lo, H);
        } else if (r < 0.82 || d < 500) { this.zap(x, lo, H); this.gap = rand(230, 360) * (300 / this.spd) * 1.15 + 120; }
        else { this.ms.push({ warn: 1.35, y: this.y, x: this.w + 40 }); if (d > 1500 && Math.random() < 0.35) this.ms.push({ warn: 1.8, y: this.y, x: this.w + 40 }); this.gap = rand(180, 300); }
      },
      zap(x, lo, H) {
        const L = rand(0.2, 0.36) * H, kind = pick(['h', 'v', 'v', 'd', 'd', 'spin']), a = kind === 'h' ? 0 : kind === 'v' ? Math.PI / 2 : kind === 'd' ? pick([Math.PI / 4, -Math.PI / 4]) : rand(0, Math.PI);
        const cy = lo + L / 2 * Math.abs(Math.sin(a)) + rand(0, 1) * (H - L * Math.abs(Math.sin(a)));
        this.zs.push({ x, y: cy, L, a, va: kind === 'spin' ? pick([-1, 1]) * rand(1.2, 2.2) : 0 });
      },
      ends(z) { const dx = Math.cos(z.a) * z.L / 2, dy = Math.sin(z.a) * z.L / 2; return [z.x - dx, z.y - dy, z.x + dx, z.y + dy]; },
      die(why) {
        if (this.dying) return; this.dying = 0.001; this.flash = 0.6; this.shake = 1; this.held = false; this.vy = Math.min(this.vy, -200); sfx(120, 0.4, 0.08, 'sawtooth'); sfx(60, 0.5, 0.06, 'square'); buzz(80);
        for (let i = 0; i < 26; i++) { const a = rand(0, TAU), v = rand(80, 360); this.fx.push({ x: this.px, y: this.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: rand(0.3, 0.7), c: pick(['#fff6a8', '#7ff3ff', '#ffffff']), s: rand(2, 5) }); }
        this.msg = why;
      },
      tick(dt) {
        this.decay(dt); this.t += dt; dt = Math.min(dt, 0.04);
        QG.stepParts(this.fx, dt, 600);
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') { this.scroll += 60 * dt; this.y = this.floor - this.pr * 1.4 + Math.sin(this.t * 2) * 3; return; }
        const pr = this.pr;
        if (this.dying) {
          this.dying += dt; this.vy += 1700 * dt; this.y += this.vy * dt; const fy = this.floor - pr;
          if (this.y > fy) { this.y = fy; this.vy = -Math.abs(this.vy) * 0.35; if (Math.abs(this.vy) < 60) this.vy = 0; }
          this.spd = Math.max(0, this.spd - 420 * dt); this.dist += this.spd * dt / 10; this.scroll += this.spd * dt;
          this.zs.forEach(z => { z.x -= this.spd * dt; z.a += z.va * dt; }); this.cs.forEach(o => o.x -= this.spd * dt); this.ms.forEach(m => { if (m.warn <= 0) m.x -= (this.spd + 650) * dt; });
          if (this.spd <= 0 && this.dying > 1) { this.score = Math.floor(this.dist); const m = this.msg; this.finish(); this.msg = m || this.msg; this.best = Math.max(this.best, this.score); QG.save(KEY, { best: this.best, coins: this.coins }); }
          return;
        }
        this.run += dt; this.spd = Math.min(560, 270 + this.run * 6.5);
        // fly
        if (this.held) { this.vy -= 2900 * dt; if (Math.random() < 0.9) this.fx.push({ x: this.px - pr * 0.9, y: this.y + pr * 0.9, vx: rand(-90, -30) - this.spd * 0.3, vy: rand(160, 320), t: 0, life: rand(0.18, 0.32), c: pick(['#ffb347', '#ffd166', '#ff6a3d', '#fff2b0']), s: rand(3, 6) }); }
        this.vy += 1500 * dt; this.vy = clamp(this.vy, -620, 760); this.y += this.vy * dt;
        if (this.y < this.top + pr) { this.y = this.top + pr; this.vy = Math.max(0, this.vy); }
        if (this.y > this.floor - pr) { this.y = this.floor - pr; this.vy = Math.min(0, this.vy); }
        if (this.held && Math.floor(this.t * 14) !== Math.floor((this.t - dt) * 14)) sfx(rand(90, 130), 0.04, 0.015, 'sawtooth');
        // world
        const dx = this.spd * dt; this.dist += dx / 10; this.scroll += dx; this.score = Math.floor(this.dist);
        this.gap -= dx; if (this.gap <= 0) this.spawn();
        for (const z of this.zs) { z.x -= dx; z.a += z.va * dt; const [x0, y0, x1, y1] = this.ends(z), vx = x1 - x0, vy = y1 - y0, L2 = vx * vx + vy * vy, k = clamp(((this.px - x0) * vx + (this.y - y0) * vy) / L2, 0, 1), ex = x0 + vx * k - this.px, ey = y0 + vy * k - this.y; if (ex * ex + ey * ey < (pr * 0.82 + 5) ** 2) this.die('Zapped.'); }
        for (const m of this.ms) {
          if (m.warn > 0) { m.warn -= dt; if (m.warn > 0.45) m.y += (this.y - m.y) * Math.min(1, dt * 5); if (m.warn <= 0) sfx(300, 0.3, 0.04, 'sawtooth'); else if (Math.floor(m.warn * 6) !== Math.floor((m.warn + dt) * 6)) sfx(1200, 0.03, 0.02, 'square'); }
          else { m.x -= (this.spd + 650) * dt; if (Math.random() < 0.8) this.fx.push({ x: m.x + 20, y: m.y + rand(-3, 3), vx: rand(40, 120), vy: rand(-30, 30), t: 0, life: 0.35, c: pick(['#ccc', '#999', '#ffb347']), s: rand(3, 7) }); if (Math.hypot(m.x - this.px, m.y - this.y) < pr + 9) { this.die('Missile.'); this.shake = 1.2; } }
        }
        for (let i = this.cs.length - 1; i >= 0; i--) { const o = this.cs[i]; o.x -= dx; if (Math.abs(o.x - this.px) < pr + 9 && Math.abs(o.y - this.y) < pr + 9) { this.cs.splice(i, 1); this.coins++; sfx(1320 + (this.coins % 4) * 90, 0.04, 0.025, 'square'); } }
        this.zs = this.zs.filter(z => z.x > -z.L); this.ms = this.ms.filter(m => m.x > -60); this.cs = this.cs.filter(o => o.x > -20);
      },
      drawGuy(c, x, y, pr, tilt) {
        c.save(); c.translate(x, y); c.rotate(tilt);
        // jetpack
        c.fillStyle = '#6b7383'; QG.rr(c, -pr * 1.25, -pr * 0.55, pr * 0.62, pr * 1.3, 4); c.fill();
        c.fillStyle = '#c33d2e'; QG.rr(c, -pr * 1.18, -pr * 0.5, pr * 0.22, pr * 1.1, 3); c.fill();
        c.fillStyle = '#3a404c'; c.fillRect(-pr * 1.2, pr * 0.72, pr * 0.5, pr * 0.22);
        // legs
        c.fillStyle = '#28324a'; QG.rr(c, -pr * 0.45, pr * 0.35, pr * 0.32, pr * 0.85, 3); c.fill(); QG.rr(c, pr * 0.02, pr * 0.35, pr * 0.32, pr * 0.85, 3); c.fill();
        c.fillStyle = '#111'; c.fillRect(-pr * 0.5, pr * 1.12, pr * 0.42, pr * 0.16); c.fillRect(-0.02 * pr, pr * 1.12, pr * 0.42, pr * 0.16);
        // lab coat
        c.fillStyle = '#f2f4f7'; QG.rr(c, -pr * 0.62, -pr * 0.55, pr * 1.15, pr * 1.15, 6); c.fill();
        c.fillStyle = '#d7dbe2'; c.fillRect(-pr * 0.05, -pr * 0.5, pr * 0.08, pr * 1.05);
        c.fillStyle = '#4ac0b4'; c.fillRect(pr * 0.12, -pr * 0.25, pr * 0.26, pr * 0.2);
        // arm
        c.fillStyle = '#e8ebf0'; QG.rr(c, -pr * 0.15, -pr * 0.3, pr * 0.3, pr * 0.75, 4); c.fill(); c.fillStyle = '#f0c49a'; c.beginPath(); c.arc(0, pr * 0.5, pr * 0.16, 0, TAU); c.fill();
        // head
        c.fillStyle = '#f0c49a'; c.beginPath(); c.arc(pr * 0.02, -pr * 0.98, pr * 0.5, 0, TAU); c.fill();
        c.fillStyle = '#3b2a1e'; c.beginPath(); c.arc(-pr * 0.05, -pr * 1.12, pr * 0.5, Math.PI * 0.95, Math.PI * 2.05); c.fill();
        c.fillStyle = '#2a2a2a'; c.fillRect(pr * 0.1, -pr * 1.05, pr * 0.36, pr * 0.16); c.fillStyle = '#9fe7ff'; c.fillRect(pr * 0.14, -pr * 1.03, pr * 0.28, pr * 0.1);
        c.restore();
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, top = this.top, fl = this.floor, s = this.scroll, pr = this.pr;
        // back wall
        let g = c.createLinearGradient(0, -this.oy, 0, h); g.addColorStop(0, '#16213a'); g.addColorStop(1, '#2a3a5c'); c.fillStyle = g; c.fillRect(-this.ox, -this.oy, this.W, this.H);
        // far windows: night city
        const ww = 260, o1 = -((s * 0.35) % ww);
        for (let x = o1 - ww; x < w + ww; x += ww) {
          const wy = top + (fl - top) * 0.16, wh = (fl - top) * 0.46;
          c.fillStyle = '#0b1224'; QG.rr(c, x + 30, wy, ww - 60, wh, 8); c.fill();
          const R = mulberry(Math.floor((x - o1) / ww) + Math.floor((s * 0.35) / ww) * 7 + 99);
          for (let b = 0; b < 6; b++) { const bx = x + 34 + b * (ww - 68) / 6, bh = wh * (0.3 + R() * 0.6); c.fillStyle = '#1b2846'; c.fillRect(bx, wy + wh - bh, (ww - 68) / 6 - 3, bh); c.fillStyle = 'rgba(255,214,120,.55)'; for (let q = 0; q < 5; q++) if (R() < 0.5) c.fillRect(bx + 3 + R() * ((ww - 68) / 6 - 10), wy + wh - bh + 5 + R() * (bh - 10), 3, 3); }
          c.strokeStyle = '#4a5c82'; c.lineWidth = 6; QG.rr(c, x + 30, wy, ww - 60, wh, 8); c.stroke(); c.beginPath(); c.moveTo(x + ww / 2, wy); c.lineTo(x + ww / 2, wy + wh); c.stroke();
        }
        // wall panels + pipes + signs (move at full speed)
        const pw = 340, o2 = -(s % pw);
        for (let x = o2 - pw; x < w + pw; x += pw) {
          const id = Math.round((x - o2) / pw) + Math.floor(s / pw);
          c.fillStyle = 'rgba(255,255,255,.04)'; c.fillRect(x, top, 3, fl - top);
          c.fillStyle = '#ffcc33'; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(x + 20 + k * 24, fl - 26); c.lineTo(x + 32 + k * 24, fl - 26); c.lineTo(x + 20 + k * 24, fl - 14); c.lineTo(x + 8 + k * 24, fl - 14); c.closePath(); c.fill(); }
          c.fillStyle = '#1c1c1c'; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(x + 32 + k * 24, fl - 26); c.lineTo(x + 44 + k * 24, fl - 26); c.lineTo(x + 32 + k * 24, fl - 14); c.lineTo(x + 20 + k * 24, fl - 14); c.closePath(); c.fill(); }
          if (id % 3 === 0) { c.fillStyle = '#e8eef8'; QG.rr(c, x + 200, top + (fl - top) * 0.7, 90, 34, 4); c.fill(); QG.T(c, 'LAB ' + (((id * 7) % 40) + 1), x + 245, top + (fl - top) * 0.7 + 18, FN(15), '#c33d2e'); }
          if (id % 4 === 2) { c.fillStyle = '#7ff3ff'; c.globalAlpha = 0.15 + 0.1 * Math.sin(this.t * 3 + id); c.beginPath(); c.arc(x + 260, top + (fl - top) * 0.78, 26, 0, TAU); c.fill(); c.globalAlpha = 1; c.fillStyle = '#3c4c70'; QG.rr(c, x + 238, top + (fl - top) * 0.68, 44, 70, 8); c.fill(); c.fillStyle = 'rgba(127,243,255,.5)'; QG.rr(c, x + 244, top + (fl - top) * 0.7, 32, 50, 6); c.fill(); }
        }
        // ceiling + floor
        c.fillStyle = '#0d1426'; c.fillRect(-this.ox, -this.oy, this.W, top + this.oy);
        c.fillStyle = '#56627d'; c.fillRect(-this.ox, top - 10, this.W, 10); c.fillStyle = '#7d8aa8'; for (let x = -(s % 60); x < w + 60; x += 60) c.fillRect(x, top - 14, 16, 6);
        for (let x = -(s % 180) - 180; x < w + 180; x += 180) { c.fillStyle = 'rgba(255,248,200,.85)'; c.fillRect(x + 50, top, 70, 4); g = c.createLinearGradient(0, top, 0, top + 90); g.addColorStop(0, 'rgba(255,248,200,.12)'); g.addColorStop(1, 'rgba(255,248,200,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x + 50, top); c.lineTo(x + 120, top); c.lineTo(x + 150, top + 90); c.lineTo(x + 20, top + 90); c.closePath(); c.fill(); }
        c.fillStyle = '#3a4560'; c.fillRect(-this.ox, fl, this.W, h - fl + this.oy + 400);
        c.fillStyle = '#4d5a7a'; for (let x = -(s % 80); x < w + 80; x += 80) c.fillRect(x, fl, 40, 6);
        c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-this.ox, fl + 6, this.W, 3);
        // coins
        for (const o of this.cs) { const sq = Math.abs(Math.cos(this.t * 5 + o.x * 0.03)); c.fillStyle = '#b98a12'; c.beginPath(); c.ellipse(o.x, o.y, 8 * Math.max(0.25, sq), 8, 0, 0, TAU); c.fill(); c.fillStyle = '#ffd34d'; c.beginPath(); c.ellipse(o.x, o.y, 6 * Math.max(0.2, sq), 6, 0, 0, TAU); c.fill(); }
        // zappers
        for (const z of this.zs) {
          const [x0, y0, x1, y1] = this.ends(z), n = Math.max(6, Math.floor(z.L / 14)), nx = -(y1 - y0) / z.L, ny = (x1 - x0) / z.L;
          [[16, 'rgba(120,240,255,.12)'], [8, 'rgba(160,250,255,.35)']].forEach(([lw, col]) => { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); });
          c.strokeStyle = '#f4ffff'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x0, y0); for (let i = 1; i < n; i++) { const k = i / n, j = rand(-5, 5); c.lineTo(x0 + (x1 - x0) * k + nx * j, y0 + (y1 - y0) * k + ny * j); } c.lineTo(x1, y1); c.stroke();
          [[x0, y0], [x1, y1]].forEach(([x, y]) => { c.fillStyle = '#2d3445'; c.beginPath(); c.arc(x, y, 11, 0, TAU); c.fill(); c.fillStyle = '#ffcc33'; c.beginPath(); c.arc(x, y, 7.5, 0, TAU); c.fill(); c.fillStyle = '#fff6c2'; c.beginPath(); c.arc(x - 2, y - 2, 2.5, 0, TAU); c.fill(); });
        }
        // missiles
        for (const m of this.ms) {
          if (m.warn > 0) { const blink = Math.floor(m.warn * 8) % 2 === 0, x = w - 26; c.fillStyle = m.warn < 0.45 ? '#ff3b30' : blink ? '#ff9f0a' : 'rgba(255,159,10,.4)'; c.beginPath(); c.moveTo(x, m.y - 14); c.lineTo(x + 13, m.y + 10); c.lineTo(x - 13, m.y + 10); c.closePath(); c.fill(); QG.T(c, '!', x, m.y + 2, FN(14), '#1a1a1a'); }
          else { c.save(); c.translate(m.x, m.y); c.fillStyle = '#d8dde6'; QG.rr(c, -14, -6, 34, 12, 6); c.fill(); c.fillStyle = '#c33d2e'; c.beginPath(); c.moveTo(-14, -6); c.lineTo(-24, 0); c.lineTo(-14, 6); c.closePath(); c.fill(); c.fillStyle = '#8a92a3'; c.beginPath(); c.moveTo(14, -6); c.lineTo(22, -12); c.lineTo(22, 12); c.lineTo(14, 6); c.closePath(); c.fill(); c.restore(); }
        }
        // player
        const sh = this.shake; c.save(); if (sh > 0) c.translate(rand(-1, 1) * sh * 6, rand(-1, 1) * sh * 6);
        QG.drawParts(c, this.fx);
        c.fillStyle = 'rgba(0,0,0,.25)'; const shw = Math.max(4, pr * (1.2 - (fl - this.y) / (fl - top))); c.beginPath(); c.ellipse(this.px, fl + 3, shw, 3, 0, 0, TAU); c.fill();
        const tilt = this.dying ? this.dying * 7 : clamp(this.vy / 2400, -0.25, 0.25);
        if (this.held && !this.dying && this.state === 'run') { const fl2 = pr * (1.1 + Math.random() * 0.6); c.fillStyle = 'rgba(255,170,60,.85)'; c.beginPath(); c.moveTo(this.px - pr * 1.15, this.y + pr * 0.9); c.lineTo(this.px - pr * 0.75, this.y + pr * 0.9); c.lineTo(this.px - pr * 0.95, this.y + pr * 0.9 + fl2); c.closePath(); c.fill(); }
        this.drawGuy(c, this.px, this.y, pr, tilt);
        c.restore();
        // HUD
        QG.T(c, Math.floor(this.dist) + 'm', 16, top + 26, FN(26), '#ffffff', 'left');
        QG.T(c, 'BEST ' + this.best + 'm', 16, top + 52, FN(12), 'rgba(255,255,255,.6)', 'left');
        c.fillStyle = '#ffd34d'; c.beginPath(); c.arc(w - 20, top + 24, 7, 0, TAU); c.fill(); QG.T(c, String(this.coins), w - 34, top + 25, FN(16), '#ffd34d', 'right');
        flashFx(c, this);
        if (this.state === 'ready') veil(c, w, h, this.title, this.how);
        else if (this.state === 'dead') veil(c, w, h, this.msg || 'Ouch.', this.score + 'm. ' + (this.score >= this.best && this.score > 0 ? 'New best! ' : 'Best ' + this.best + 'm. ') + 'Tap to fly again.');
      }
    }, MIX);
  }
  skin('jetlab', { bg: ['#16213a', '#2a3a5c'], pat: 'none', patc: 'rgba(0,0,0,0)', fg: '#ffffff', dim: '#9fb0d0', panel: '#16213a', pfg: '#ffffff', dark: true, line: '#ffcc33', lw: 0, r: 8, pal: ['#ffcc33', '#7ff3ff', '#c33d2e', '#f2f4f7'], good: '#7ff3ff', bad: '#ff3b30', font: 'Bungee,"Titan One",sans-serif', fw: 400, fs: 0.9, mono: '"Chakra Petch",sans-serif', mw: 600, ms: 1, veil: 'rgba(13,20,38,.72)', vfg: '#ffffff', slide: '#16213a', sbgc: '#16213a', sfg: '#ffffff', sdim: '#9fb0d0', stag: '#ffcc33', tsize: 28, tfw: 400, tls: '.02em', frame: '' });
  NEW_SLIDES.push(mk(makeJetLab(SKINS.jetlab), 'Jet Lab', SKINS.jetlab, 'A scientist straps on the prototype jetpack and blasts down an endless lab hallway. Hold to fly, dodge the zappers, watch for the missile warning.', '#jetpack #endlessrunner #onetap', 15.8e9, 3.4e9, 2.8e9, 'jetlab'));

