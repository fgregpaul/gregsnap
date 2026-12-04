  /* ===== City Shield: tap to burst meteors before they hit the town (inspired by 80s missile-defense arcade games; original look) ===== */
  function makeShield(sk) {
    const KEY = 'cityshield';
    const F = (s, wt) => QG.F(s, '"Monoton","Audiowide","Arial Black",sans-serif', wt || 400), M = (s, wt) => QG.F(s, '"Share Tech Mono","DM Mono",monospace', wt || 400);
    const HUE = ['#ff3ab0', '#3af2ff', '#ffe14a', '#9dff3a', '#ff8a3d'];
    return Object.assign({
      sk, title: 'City Shield', how: 'Meteors are falling on Neon Bay. Tap the sky to launch a burst. Bursts chain into each other. Save the towns.', fsAspect: 1.1,
      state: 'ready', score: 0, best: QG.load(KEY, 0), dead: 0, shake: 0, flash: 0, floats: [],
      wave: 1, cities: [], bases: [], mets: [], shots: [], blasts: [], ufos: [], left: 0, spawnT: 0, tally: null, next: 10000, stars: null, t: 0, sparks: [],
      layout() {
        const w = this.w, h = this.h; this.gy = h - 54;
        this.bx = [w * 0.07, w * 0.5, w * 0.93];
        this.cx = [0.2, 0.29, 0.38, 0.62, 0.71, 0.8].map(f => f * w);
        if (!this.stars || this.stars.w !== w) { const s = []; for (let i = 0; i < 70; i++) s.push([Math.random() * w, Math.random() * this.gy * 0.75, Math.random() * 1.6 + 0.4, Math.random() * 6]); this.stars = s; this.stars.w = w; }
        this.br = Math.max(34, Math.min(56, Math.min(w, h) * 0.075));
      },
      reset() {
        this.score = 0; this.wave = 1; this.next = 10000; this.floats = [];
        this.cities = this.cx.map((x, i) => ({ i, alive: true, seed: i * 7 + 3 }));
        this.bases = this.bx.map((x, i) => ({ i, alive: true, ammo: 10 }));
        this.startWave();
      },
      enter() { if (this.state !== 'run') { this.layout(); this.reset(); this.state = 'ready'; } },
      startWave() {
        this.mets = []; this.shots = []; this.blasts = []; this.ufos = []; this.tally = null;
        this.bases.forEach(b => { b.alive = true; b.ammo = 10; });
        this.left = 8 + this.wave * 3; this.spawnT = 1.2; this.banner = { t: 'WAVE ' + this.wave, life: 1.8 };
        this.mult = Math.min(6, 1 + Math.floor((this.wave - 1) / 2));
      },
      targets() { const t = []; this.cities.forEach((c, i) => { if (c.alive) t.push([this.cx[i], this.gy - 8]); }); this.bases.forEach((b, i) => { if (b.alive) t.push([this.bx[i], this.gy - 14]); }); return t; },
      spawn(x, y, tx, ty, kind) {
        const sp = (this.h * 0.065 + this.wave * this.h * 0.008) * (kind === 'fast' ? 2.1 : 1) * rand(0.85, 1.15);
        const dx = tx - x, dy = ty - y, L = Math.hypot(dx, dy) || 1;
        this.mets.push({ x0: x, y0: y, x, y, vx: dx / L * sp, vy: dy / L * sp, tx, ty, kind, split: kind === 'split' ? rand(this.gy * 0.25, this.gy * 0.55) : -1, c: kind === 'fast' ? '#ffe14a' : kind === 'split' ? '#9dff3a' : '#ff3ab0' });
      },
      spawnOne() {
        const T = this.targets(); if (!T.length) return;
        const r = Math.random(), wv = this.wave;
        if (wv >= 3 && r < 0.08 && !this.ufos.length) { const dir = Math.random() < 0.5 ? 1 : -1; this.ufos.push({ x: dir > 0 ? -30 : this.w + 30, y: rand(this.gy * 0.18, this.gy * 0.4), vx: dir * this.w * 0.12, dropT: 1.2, hp: 1 }); this.left--; return; }
        const kind = wv >= 2 && r < 0.18 + wv * 0.02 ? 'split' : wv >= 4 && r < 0.4 ? 'fast' : 'norm';
        const t = pick(T); this.spawn(rand(0, this.w), -10, t[0] + rand(-10, 10), t[1], kind); this.left--;
      },
      fire(x, y) {
        if (this.state !== 'run' || this.tally) return;
        y = Math.min(y, this.gy - 30);
        let best = -1, bd = 1e9; this.bases.forEach((b, i) => { if (!b.alive || b.ammo <= 0) return; const d = Math.abs(this.bx[i] - x) + (i === 1 ? -40 : 0); if (d < bd) { bd = d; best = i; } });
        if (best < 0) { sfx(140, 0.08, 0.04, 'square'); return; }
        const b = this.bases[best]; b.ammo--; const sx = this.bx[best], sy = this.gy - 26, sp = this.h * (best === 1 ? 1.9 : 1.35);
        const L = Math.hypot(x - sx, y - sy) || 1; this.shots.push({ sx, sy, x: sx, y: sy, tx: x, ty: y, vx: (x - sx) / L * sp, vy: (y - sy) / L * sp });
        sfx(900, 0.08, 0.04, 'square'); setTimeout(() => sfx(600, 0.06, 0.03, 'square'), 40);
      },
      blast(x, y, r, chain) { this.blasts.push({ x, y, t: 0, r: r || this.br, chain: chain || 0 }); sfx(90 + Math.random() * 60, 0.35, 0.06, 'sawtooth'); try { NOISE(0.4, 0.1, 1400, 'lowpass'); } catch (_) {} },
      hitGround(m) {
        let hit = false;
        this.cities.forEach((c, i) => { if (c.alive && Math.abs(this.cx[i] - m.x) < this.w * 0.045) { c.alive = false; hit = true; } });
        this.bases.forEach((b, i) => { if (b.alive && Math.abs(this.bx[i] - m.x) < this.w * 0.05) { b.alive = false; b.ammo = 0; hit = true; } });
        this.blasts.push({ x: m.x, y: this.gy, t: 0, r: this.br * 0.9, ground: true });
        this.shake = Math.min(1.2, this.shake + (hit ? 0.9 : 0.4)); if (hit) { this.flash = 0.35; buzz(60); try { NOISE(0.7, 0.2, 500, 'lowpass'); } catch (_) {} sfx(60, 0.6, 0.09, 'sawtooth'); }
        for (let i = 0; i < 18; i++) { const a = rand(Math.PI, TAU), v = rand(60, 260); this.sparks.push({ x: m.x, y: this.gy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: rand(0.5, 1.1), c: pick(['#ff8a3d', '#ffe14a', '#ff3ab0']) }); }
      },
      bind(cv) { cv.addEventListener('pointerdown', e => { if (this.kick()) return; const p = ptrPos(cv, e); this.fire(p[0], p[1]); }); },
      key(e) { if (e.type === 'keydown' && (e.code === 'Space' || e.code === 'Enter')) { this.kick(); return true; } return false; },
      tick(dt) {
        this.decay(dt); this.t += dt; dt = Math.min(dt, 0.05);
        for (const p of this.sparks) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; } this.sparks = this.sparks.filter(p => p.t < p.life);
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') return;
        if (this.banner) { this.banner.life -= dt; if (this.banner.life <= 0) this.banner = null; }
        if (this.tally) {
          const T = this.tally; T.t += dt;
          while (T.t > 0.09 && T.q.length) { T.t -= 0.09; const it = T.q.shift(); this.score += it.v; T.sum += it.v; sfx(it.k === 'a' ? 1200 : 700, 0.05, 0.04, 'square'); it.done = true; T.shown.push(it); }
          if (!T.q.length && T.t > 1.4) {
            while (this.score >= this.next) { this.next += 10000; const d = this.cities.find(c => !c.alive); if (d) { d.alive = true; this.floats.push({ t: 'BONUS TOWN', x: this.w / 2, y: this.h * 0.4, age: 0, c: 'good' }); } }
            this.best = Math.max(this.best, this.score); QG.save(KEY, this.best);
            this.wave++; this.startWave();
          }
          return;
        }
        if (this.left > 0) { this.spawnT -= dt; if (this.spawnT <= 0) { this.spawnOne(); this.spawnT = Math.max(0.35, 1.6 - this.wave * 0.1) * rand(0.5, 1.4); if (Math.random() < 0.3 && this.left > 0) this.spawnOne(); } }
        for (const u of this.ufos) { u.x += u.vx * dt; u.dropT -= dt; if (u.dropT <= 0 && u.x > 20 && u.x < this.w - 20) { u.dropT = rand(1.2, 2.2); const T = this.targets(); if (T.length) { const t = pick(T); this.spawn(u.x, u.y + 8, t[0], t[1], 'norm'); } } }
        this.ufos = this.ufos.filter(u => u.hp > 0 && u.x > -60 && u.x < this.w + 60);
        for (const s of this.shots) { s.x += s.vx * dt; s.y += s.vy * dt; if ((s.tx - s.x) * s.vx + (s.ty - s.y) * s.vy <= 0) { s.done = true; this.blast(s.tx, s.ty); } }
        this.shots = this.shots.filter(s => !s.done);
        for (const b of this.blasts) b.t += dt;
        const rad = b => { const t = b.t; return b.r * (t < 0.35 ? t / 0.35 : t < 0.75 ? 1 : Math.max(0, 1 - (t - 0.75) / 0.4)); };
        this.blasts = this.blasts.filter(b => b.t < 1.15);
        for (const m of this.mets) {
          m.x += m.vx * dt; m.y += m.vy * dt;
          if (m.split > 0 && m.y > m.split) { m.dead = true; const T = this.targets(); for (let k = 0; k < (this.wave > 5 ? 3 : 2); k++) if (T.length) { const t = pick(T); this.spawn(m.x, m.y, t[0], t[1], 'norm'); const n = this.mets[this.mets.length - 1]; n.x0 = m.x; n.y0 = m.y; } sfx(500, 0.08, 0.03, 'triangle'); continue; }
          for (const b of this.blasts) { if (b.ground) continue; const r = rad(b); if (Math.hypot(m.x - b.x, m.y - b.y) < r + 2) { m.dead = true; m.by = b; break; } }
          if (m.dead) continue;
          if (m.y >= m.ty || m.y >= this.gy) { m.dead = true; m.ground = true; this.hitGround(m); }
        }
        for (const u of this.ufos) for (const b of this.blasts.slice()) { if (u.hp > 0 && !b.ground && Math.hypot(u.x - b.x, u.y - b.y) < rad(b) + 14) { u.hp = 0; this.score += 100 * this.mult; this.floats.push({ t: '+' + 100 * this.mult, x: u.x, y: u.y, age: 0, c: 'good' }); this.blast(u.x, u.y, this.br * 1.2, 1); } }
        const fresh = [];
        for (const m of this.mets) if (m.dead && !m.ground && m.by) { const ch = (m.by.chain || 0) + 1, pts = 25 * this.mult * ch; this.score += pts; this.floats.push({ t: (ch > 1 ? 'x' + ch + ' ' : '') + '+' + pts, x: m.x, y: m.y, age: 0, c: ch > 1 ? 'good' : 'fg' }); fresh.push([m.x, m.y, ch]); }
        this.mets = this.mets.filter(m => !m.dead && !(m.split > 0 && m.y > m.split));
        for (const [x, y, ch] of fresh) this.blast(x, y, this.br * 0.7, ch);
        if (this.cities.every(c => !c.alive)) { this.blasts = []; QG.over(this, KEY); this.msg = 'Neon Bay fell.'; return; }
        if (this.left <= 0 && !this.mets.length && !this.ufos.length && !this.shots.length && !this.blasts.some(b => b.t < 0.9)) {
          const q = []; this.bases.forEach(b => { for (let k = 0; k < b.ammo; k++) q.push({ k: 'a', v: 5 * this.mult }); }); this.cities.forEach(c => { if (c.alive) q.push({ k: 'c', v: 100 * this.mult }); });
          this.tally = { q, t: -0.6, sum: 0, shown: [] }; JING('win', this);
        }
      },
      town(c, x, y, s, seed) {
        const r = mulberry(seed), cols = ['#ff3ab0', '#3af2ff', '#ffe14a', '#b78bff'];
        for (let i = 0; i < 6; i++) { const bw = s * rand(0.18, 0.3) * (0.8 + r() * 0.4), bh = s * (0.35 + r() * 0.75), bx = x - s * 0.55 + i * s * 0.19; c.fillStyle = '#1a0f3a'; c.fillRect(bx, y - bh, bw, bh); c.strokeStyle = cols[(seed + i) % 4]; c.lineWidth = 1.5; c.strokeRect(bx + 0.75, y - bh + 0.75, bw - 1.5, bh - 1.5); c.fillStyle = cols[(seed + i + 1) % 4]; for (let wy = y - bh + 4; wy < y - 4; wy += 6) for (let wx = bx + 3; wx < bx + bw - 3; wx += 5) if (r() < 0.45) c.fillRect(wx, wy, 2, 2); }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, gy = this.gy;
        const sky = c.createLinearGradient(0, -this.oy, 0, gy); sky.addColorStop(0, '#0b0624'); sky.addColorStop(0.6, '#2a0c4e'); sky.addColorStop(1, '#6a1860'); c.fillStyle = sky; c.fillRect(-this.ox, -this.oy, this.W, gy + this.oy);
        for (const s of this.stars) { c.globalAlpha = 0.4 + 0.4 * Math.sin(this.t * 2 + s[3]); c.fillStyle = '#fff'; c.fillRect(s[0], s[1], s[2], s[2]); } c.globalAlpha = 1;
        const sr = Math.min(w, h) * 0.26, sy = gy - sr * 0.15;
        c.save(); c.beginPath(); c.rect(-this.ox, -this.oy, this.W, gy + this.oy); c.clip();
        const sg = c.createLinearGradient(0, sy - sr, 0, sy + sr); sg.addColorStop(0, '#ffe14a'); sg.addColorStop(0.6, '#ff6a3d'); sg.addColorStop(1, '#ff3ab0'); c.fillStyle = sg; c.beginPath(); c.arc(w / 2, sy, sr, 0, TAU); c.fill();
        c.fillStyle = '#2a0c4e'; for (let i = 0; i < 7; i++) { const yy = sy - sr * 0.05 + i * sr * 0.14, hh = 2 + i * 1.6; c.fillRect(w / 2 - sr, yy, sr * 2, hh); }
        c.restore();
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 6, rand(-1, 1) * this.shake * 6);
        const gg = c.createLinearGradient(0, gy, 0, this.H); gg.addColorStop(0, '#2a0c4e'); gg.addColorStop(1, '#0b0624'); c.fillStyle = gg; c.fillRect(-this.ox, gy, this.W, this.H);
        c.strokeStyle = 'rgba(255,58,176,.55)'; c.lineWidth = 1; c.beginPath();
        for (let i = -12; i <= 12; i++) { c.moveTo(w / 2 + i * w * 0.03, gy); c.lineTo(w / 2 + i * w * 0.16, this.H - this.oy); }
        for (let k = 0; k < 6; k++) { const yy = gy + Math.pow(k / 6, 1.8) * (this.H - this.oy - gy) + ((this.t * 12) % 6) * (k / 6); c.moveTo(-this.ox, yy); c.lineTo(this.W, yy); }
        c.stroke();
        c.strokeStyle = '#ff3ab0'; c.lineWidth = 2; c.shadowColor = '#ff3ab0'; c.shadowBlur = 10; c.beginPath(); c.moveTo(-this.ox, gy); c.lineTo(this.W, gy); c.stroke(); c.shadowBlur = 0;
        const cs = Math.min(w * 0.085, 54);
        this.cities.forEach((ci, i) => { const x = this.cx[i]; if (ci.alive) this.town(c, x, gy, cs, ci.seed); else { c.fillStyle = '#3a1a3a'; c.beginPath(); c.moveTo(x - cs * 0.5, gy); for (let k = 0; k <= 6; k++) c.lineTo(x - cs * 0.5 + k * cs / 6, gy - (k % 2 ? 6 : 2)); c.lineTo(x + cs * 0.5, gy); c.fill(); if (Math.sin(this.t * 9 + i) > 0.3) { c.fillStyle = '#ff8a3d'; c.fillRect(x - 3 + i % 3 * 3, gy - 9, 3, 3); } } });
        this.bases.forEach((b, i) => {
          const x = this.bx[i]; c.fillStyle = '#1a0f3a'; c.beginPath(); c.moveTo(x - 22, gy); c.lineTo(x - 12, gy - 22); c.lineTo(x + 12, gy - 22); c.lineTo(x + 22, gy); c.fill();
          c.strokeStyle = b.alive ? '#3af2ff' : '#553366'; c.lineWidth = 2; c.stroke();
          if (b.alive) { c.fillStyle = '#3af2ff'; for (let k = 0; k < b.ammo; k++) { const row = k < 4 ? 0 : k < 7 ? 1 : k < 9 ? 2 : 3, inRow = [0, 4, 7, 9][row], n = [4, 3, 2, 1][row]; c.fillRect(x - n * 3 + (k - inRow) * 6, gy + 10 + row * 7, 3, 5); } }
          else QG.T(c, 'DOWN', x, gy + 18, M(10), '#ff3ab0');
          if (b.alive && b.ammo <= 2) QG.T(c, b.ammo ? 'LOW' : 'OUT', x, gy - 32, M(10), '#ffe14a');
        });
        for (const m of this.mets) {
          const g = c.createLinearGradient(m.x0, m.y0, m.x, m.y); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, m.c);
          c.strokeStyle = g; c.lineWidth = 2; c.beginPath(); c.moveTo(m.x0, m.y0); c.lineTo(m.x, m.y); c.stroke();
          c.fillStyle = '#fff'; c.shadowColor = m.c; c.shadowBlur = 10; c.beginPath(); c.arc(m.x, m.y, m.kind === 'split' ? 3.6 : 2.8, 0, TAU); c.fill(); c.shadowBlur = 0;
        }
        for (const u of this.ufos) { c.fillStyle = '#3af2ff'; c.beginPath(); c.ellipse(u.x, u.y, 18, 6, 0, 0, TAU); c.fill(); c.fillStyle = '#b78bff'; c.beginPath(); c.ellipse(u.x, u.y - 5, 8, 6, 0, Math.PI, TAU); c.fill(); c.fillStyle = Math.sin(this.t * 20) > 0 ? '#ffe14a' : '#ff3ab0'; for (let k = -1; k <= 1; k++) c.fillRect(u.x + k * 9 - 1.5, u.y - 1, 3, 3); }
        for (const s of this.shots) { c.strokeStyle = 'rgba(58,242,255,.7)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(s.sx, s.sy); c.lineTo(s.x, s.y); c.stroke(); c.fillStyle = '#fff'; c.fillRect(s.x - 2, s.y - 2, 4, 4); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(s.tx - 5, s.ty - 5); c.lineTo(s.tx + 5, s.ty + 5); c.moveTo(s.tx + 5, s.ty - 5); c.lineTo(s.tx - 5, s.ty + 5); c.stroke(); }
        for (const b of this.blasts) {
          const t = b.t, r = b.r * (t < 0.35 ? t / 0.35 : t < 0.75 ? 1 : Math.max(0, 1 - (t - 0.75) / 0.4)); if (r <= 0) continue;
          const hue = HUE[Math.floor(this.t * 18 + b.x) % HUE.length];
          c.globalAlpha = 0.85; c.fillStyle = b.ground ? '#ff8a3d' : hue; c.beginPath(); c.arc(b.x, b.y, r, 0, TAU); c.fill();
          c.globalAlpha = 1; c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x, b.y, r * 0.45, 0, TAU); c.fill();
        }
        for (const p of this.sparks) { c.globalAlpha = Math.max(0, 1 - p.t / p.life); c.fillStyle = p.c; c.fillRect(p.x - 1.5, p.y - 1.5, 3, 3); } c.globalAlpha = 1;
        c.restore();
        QG.T(c, String(this.score), w / 2, 28, M(26), '#fff'); QG.T(c, 'WAVE ' + this.wave + '   x' + this.mult, w / 2, 52, M(12), '#ff3ab0');
        QG.T(c, 'HI ' + this.best, w - 12, 20, M(11), 'rgba(255,255,255,.55)', 'right');
        if (this.banner && !this.tally) { c.globalAlpha = Math.min(1, this.banner.life * 2); QG.T(c, this.banner.t, w / 2, h * 0.36, F(Math.min(40, w * 0.09)), '#3af2ff'); c.globalAlpha = 1; }
        if (this.tally) {
          const T = this.tally; c.fillStyle = 'rgba(11,6,36,.7)'; QG.rr(c, w / 2 - 140, h * 0.26, 280, 150, 14); c.fill(); c.strokeStyle = '#ff3ab0'; c.lineWidth = 2; c.stroke();
          QG.T(c, 'WAVE ' + this.wave + ' CLEAR', w / 2, h * 0.26 + 28, M(18), '#ffe14a');
          const na = T.shown.filter(i => i.k === 'a').length, nc = T.shown.filter(i => i.k === 'c').length;
          QG.T(c, 'BURSTS LEFT  ' + na + ' x ' + 5 * this.mult, w / 2, h * 0.26 + 64, M(13), '#3af2ff'); QG.T(c, 'TOWNS SAVED  ' + nc + ' x ' + 100 * this.mult, w / 2, h * 0.26 + 88, M(13), '#3af2ff');
          QG.T(c, 'BONUS ' + T.sum, w / 2, h * 0.26 + 122, M(18), '#fff');
        }
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }
  skin('cityshield', { bg: ['#0b0624', '#2a0c4e'], pat: 'none', patc: 'rgba(0,0,0,0)', fg: '#ffffff', dim: '#c8a8ff', panel: '#0b0624', pfg: '#fff', dark: true, line: '#ff3ab0', lw: 0, glow: 8, r: 6, pal: ['#ff3ab0', '#3af2ff', '#ffe14a', '#9dff3a'], good: '#3af2ff', bad: '#ff3ab0', font: '"Monoton","Audiowide","Arial Black",sans-serif', fw: 400, fs: 0.95, mono: '"Share Tech Mono","DM Mono",monospace', mw: 400, ms: 1, veil: 'rgba(11,6,36,.75)', vfg: '#ffe14a', slide: '#0b0624', sbgc: '#0b0624', sfg: '#fff', sdim: '#c8a8ff', stag: '#ff3ab0', tsize: 26, tfw: 400, tls: '.06em', frame: '' });
  NEW_SLIDES.push(mk(makeShield(SKINS.cityshield), 'City Shield', SKINS.cityshield, 'Meteors are raining on Neon Bay and you have three launch towers. Tap the sky to set off bursts, catch meteors in chain reactions and keep the six little towns alive.', '#arcade #synthwave #retro', 8.6e9, 1.9e9, 1.1e9, 'missile'));
