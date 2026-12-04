  /* ===== Skeet Shot: tap the clay discs out of the sky (inspired by clay-shooting games; original look) ===== */
  function makeSkeet(sk) {
    const KEY = 'skeetshot';
    const F = (s, wt) => QG.F(s, '"Alfa Slab One","Rockwell","Georgia",serif', wt || 400), M = (s, wt) => QG.F(s, '"Oswald","Arial Narrow",sans-serif', wt || 600);
    return Object.assign({
      sk, title: 'Skeet Shot', how: 'Clays fly out of the two houses. Tap them to shoot. 2 shells per throw. Hit enough clays each round to keep going.', fsAspect: 1.2,
      state: 'ready', score: 0, best: QG.load(KEY, 0), dead: 0, shake: 0, flash: 0, floats: [],
      rnd: 1, throws: [], ti: 0, clays: [], shards: [], shells: 2, hits: 0, need: 6, wait: 0, shots: [], t: 0, streak: 0, banner: null, end: null, birds: [],
      layout() { this.gy = this.h * 0.8; this.hl = { x: this.w * 0.06, y: this.gy - Math.min(130, this.h * 0.24) }; this.hr = { x: this.w * 0.94, y: this.gy - 26 }; },
      reset() { this.score = 0; this.rnd = 1; this.streak = 0; this.floats = []; this.startRound(); },
      enter() { if (this.state !== 'run') { this.layout(); this.reset(); this.state = 'ready'; } },
      startRound() {
        const r = this.rnd, T = [];
        for (let i = 0; i < 12; i++) { const dbl = i >= 6 && (i % 2 === 0 || r > 2 && Math.random() < 0.5); T.push(dbl ? ['L', 'R'] : [Math.random() < 0.5 ? 'L' : 'R']); }
        if (r >= 3) T[Math.floor(rand(2, 11))] = ['G'];
        if (r >= 2) T[Math.floor(rand(1, 11))] = ['B'];
        this.throws = T; this.ti = 0; this.hits = 0; this.need = Math.min(14, 6 + r); this.wait = 1.8; this.clays = []; this.end = null;
        this.total = T.reduce((a, b) => a + b.length, 0); this.banner = { t: 'ROUND ' + r, s: 'hit ' + this.need + ' of ' + this.total, life: 1.8 };
      },
      launch() {
        const kinds = this.throws[this.ti++], sp = 1 + (this.rnd - 1) * 0.07; this.shells = 2;
        for (const k of kinds) {
          if (k === 'B') { const dir = Math.random() < 0.5 ? 1 : -1; this.clays.push({ k, x: dir > 0 ? -20 : this.w + 20, y: this.gy - 6, vx: dir * this.w * 0.42 * sp, vy: -120, r: 11, rot: 0, life: 0, bounce: 1 }); continue; }
          const L = k === 'L' || (k === 'G' && Math.random() < 0.5), H = L ? this.hl : this.hr, dir = L ? 1 : -1;
          const vx = dir * this.w * rand(0.42, 0.62) * sp, vy = -this.h * rand(0.42, 0.62) * (L ? 0.75 : 1.05) * Math.sqrt(sp);
          this.clays.push({ k, x: H.x, y: H.y, vx, vy, r: k === 'G' ? 10 : Math.max(9, 13 - this.rnd * 0.4), rot: 0, life: 0 });
        }
        sfx(180, 0.12, 0.05, 'square'); try { NOISE(0.12, 0.08, 1200, 'bandpass'); } catch (_) {}
      },
      shoot(x, y) {
        if (this.state !== 'run' || this.end) return;
        if (this.shells <= 0 || !this.clays.some(c => !c.dead)) { sfx(900, 0.02, 0.02, 'square'); return; }
        this.shells--; this.shots.push({ x, y, t: 0 }); this.shake = 0.35; try { NOISE(0.25, 0.22, 2400, 'lowpass'); } catch (_) {} sfx(90, 0.12, 0.07, 'sawtooth'); buzz(12);
        const R = Math.max(28, Math.min(this.w, this.h) * 0.065); let n = 0;
        for (const c of this.clays) { if (c.dead) continue; if (Math.hypot(c.x - x, c.y - y) < R + c.r) { c.dead = true; n++; this.breakClay(c); } }
        if (n) {
          this.hits += n; this.streak += n; const mult = Math.min(4, 1 + Math.floor(this.streak / 5)), pts = n * (100 * mult) + (n > 1 ? 200 : 0);
          let bonus = 0; for (const c of this.clays) if (c.dead && c.k === 'G' && !c.scored) { c.scored = 1; bonus += 500; }
          this.score += pts + bonus; this.floats.push({ t: (n > 1 ? 'DOUBLE! ' : '') + '+' + (pts + bonus), x, y: y - 10, age: 0, c: n > 1 || bonus ? 'good' : 'fg' });
          setTimeout(() => sfx(1400, 0.04, 0.04, 'triangle'), 30);
        }
      },
      breakClay(c) { for (let i = 0; i < 9; i++) { const a = rand(0, TAU), v = rand(60, 220); this.shards.push({ x: c.x, y: c.y, vx: c.vx * 0.3 + Math.cos(a) * v, vy: c.vy * 0.3 + Math.sin(a) * v, rot: rand(0, TAU), vr: rand(-12, 12), t: 0, s: rand(3, 7), c: c.k === 'G' ? '#ffd23f' : pick(['#ff7a2a', '#e85a1a', '#2a2a2a']) }); } },
      bind(cv) { cv.addEventListener('pointerdown', e => { if (this.kick()) return; const p = ptrPos(cv, e); this.shoot(p[0], p[1]); }); },
      key(e) { if (e.type === 'keydown' && (e.code === 'Space' || e.code === 'Enter')) { this.kick(); return true; } return false; },
      tick(dt) {
        this.decay(dt); this.t += dt; dt = Math.min(dt, 0.04);
        for (const s of this.shards) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 500 * dt; s.rot += s.vr * dt; } this.shards = this.shards.filter(s => s.t < 1.4 && s.y < this.h + 20);
        for (const s of this.shots) s.t += dt; this.shots = this.shots.filter(s => s.t < 0.25);
        if (this.banner) { this.banner.life -= dt; if (this.banner.life <= 0) this.banner = null; }
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') return;
        if (this.end) { this.end.t += dt; if (this.end.t > 2.2) { if (this.end.pass) { this.rnd++; this.startRound(); } else { this.best = Math.max(this.best, this.score); QG.over(this, KEY); this.msg = 'Out of the running.'; } } return; }
        const g = this.h * 0.55;
        for (const c of this.clays) {
          if (c.dead) continue; c.life += dt; c.x += c.vx * dt; c.y += c.vy * dt; c.vy += (c.k === 'B' ? g * 1.6 : g) * dt; c.vx *= 1 - 0.12 * dt; c.rot += dt * 14;
          if (c.k === 'B' && c.y > this.gy - 6) { c.y = this.gy - 6; c.vy = -Math.abs(c.vy) * 0.62 - rand(60, 160); }
          if (c.y > this.gy + 10 || c.x < -40 || c.x > this.w + 40 || c.life > 6) { c.dead = true; c.miss = true; this.streak = 0; }
        }
        if (!this.clays.some(c => !c.dead)) {
          this.clays = []; this.wait -= dt;
          if (this.wait <= 0) {
            if (this.ti < this.throws.length) { this.launch(); this.wait = rand(0.9, 1.4) - Math.min(0.4, this.rnd * 0.04); }
            else { const pass = this.hits >= this.need; this.end = { t: 0, pass }; if (pass) JING('win', this); else sfx(200, 0.5, 0.06, 'sawtooth'); }
          }
        }
      },
      house(c, x, y, wd, ht, flip) { c.fillStyle = '#e8dcc4'; c.fillRect(x - wd / 2, y, wd, this.gy - y); c.fillStyle = '#8a3a2a'; c.beginPath(); c.moveTo(x - wd / 2 - 6, y); c.lineTo(x, y - ht * 0.35); c.lineTo(x + wd / 2 + 6, y); c.fill(); c.fillStyle = '#2a2a2a'; c.fillRect(x + (flip ? -wd / 2 : wd / 2 - 10), y + 6, 10, 12); c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = 1; for (let yy = y + 8; yy < this.gy; yy += 8) { c.beginPath(); c.moveTo(x - wd / 2, yy); c.lineTo(x + wd / 2, yy); c.stroke(); } },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, gy = this.gy;
        const sky = c.createLinearGradient(0, -this.oy, 0, gy); sky.addColorStop(0, '#4a90c8'); sky.addColorStop(0.7, '#a8d0e8'); sky.addColorStop(1, '#f4e2b8'); c.fillStyle = sky; c.fillRect(-this.ox, -this.oy, this.W, gy + this.oy);
        c.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 4; i++) { const x = ((i * 0.31 + this.t * 0.006) % 1.2 - 0.1) * w, y = 60 + i * 34; c.beginPath(); c.ellipse(x, y, 46, 12, 0, 0, TAU); c.ellipse(x + 30, y - 6, 30, 12, 0, 0, TAU); c.fill(); }
        c.fillStyle = '#5a7a4a'; c.beginPath(); c.moveTo(-this.ox, gy); for (let x = -this.ox; x <= this.W; x += 14) c.lineTo(x, gy - 30 - Math.abs(Math.sin(x * 0.05)) * 18 - Math.sin(x * 0.013) * 10); c.lineTo(this.W, gy); c.fill();
        c.fillStyle = '#4a6a3a'; for (let x = -this.ox + 8; x < this.W; x += 26) { const hh = 26 + ((x * 7) % 13); c.beginPath(); c.moveTo(x, gy - 14); c.lineTo(x + 9, gy - 14 - hh); c.lineTo(x + 18, gy - 14); c.fill(); }
        c.fillStyle = '#8ab85a'; c.fillRect(-this.ox, gy, this.W, this.H - gy); c.fillStyle = '#7aa84a'; for (let y = gy + 8; y < this.H; y += 16) c.fillRect(-this.ox, y, this.W, 6);
        c.fillStyle = '#c8a878'; c.beginPath(); c.moveTo(w * 0.42, this.H); c.lineTo(w * 0.47, gy + 4); c.lineTo(w * 0.53, gy + 4); c.lineTo(w * 0.58, this.H); c.fill();
        this.house(c, this.hl.x + 8, this.hl.y, 46, 40, false); this.house(c, this.hr.x - 8, this.hr.y, 40, 26, true);
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 6, rand(-1, 1) * this.shake * 6);
        for (const cl of this.clays) { if (cl.dead) continue; c.save(); c.translate(cl.x, cl.y); c.scale(1, 0.45 + 0.25 * Math.abs(Math.sin(cl.rot * 0.3))); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(2, 3, cl.r, 0, TAU); c.fill(); c.fillStyle = cl.k === 'G' ? '#ffd23f' : cl.k === 'B' ? '#e85a1a' : '#ff7a2a'; c.beginPath(); c.arc(0, 0, cl.r, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, cl.r * 0.6, 0, TAU); c.stroke(); c.restore(); if (cl.k === 'G') { c.globalAlpha = 0.4 + 0.4 * Math.sin(this.t * 12); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(cl.x, cl.y, cl.r + 6, 0, TAU); c.stroke(); c.globalAlpha = 1; } }
        for (const s of this.shards) { c.save(); c.translate(s.x, s.y); c.rotate(s.rot); c.globalAlpha = Math.max(0, 1 - s.t / 1.4); c.fillStyle = s.c; c.beginPath(); c.moveTo(-s.s, 0); c.lineTo(0, -s.s * 0.6); c.lineTo(s.s, s.s * 0.3); c.fill(); c.restore(); } c.globalAlpha = 1;
        const R = Math.max(28, Math.min(w, h) * 0.065);
        for (const s of this.shots) { const a = 1 - s.t / 0.25; c.globalAlpha = a; c.fillStyle = 'rgba(255,240,200,.35)'; c.beginPath(); c.arc(s.x, s.y, R, 0, TAU); c.fill(); c.fillStyle = '#2a2a2a'; const rr = mulberry(Math.floor(s.x * 13 + s.y)); for (let i = 0; i < 16; i++) { const a2 = rr() * TAU, d = Math.sqrt(rr()) * R; c.fillRect(s.x + Math.cos(a2) * d - 1, s.y + Math.sin(a2) * d - 1, 2, 2); } c.globalAlpha = 1; }
        c.restore();
        QG.T(c, String(this.score), w / 2, 30, F(28), '#fff'); QG.T(c, 'ROUND ' + this.rnd + '  ·  BEST ' + this.best, w / 2, 54, M(11), 'rgba(255,255,255,.85)');
        for (let i = 0; i < 2; i++) { const x = w - 26 - i * 20, y = h - 32, on = i < this.shells; c.fillStyle = on ? '#c0392b' : 'rgba(0,0,0,.2)'; QG.rr(c, x - 6, y - 14, 12, 22, 3); c.fill(); c.fillStyle = on ? '#d4a030' : 'rgba(0,0,0,.15)'; c.fillRect(x - 6, y + 4, 12, 7); }
        if (this.throws.length) { const tot = this.total; let k = 0; const x0 = 14, y = h - 22; this.throws.forEach((t, i) => t.forEach(() => { const x = x0 + k * 13; c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 4.5, 0, TAU); c.stroke(); k++; })); c.fillStyle = '#ff7a2a'; for (let i = 0; i < this.hits && i < tot; i++) { c.beginPath(); c.arc(x0 + i * 13, y, 4.5, 0, TAU); c.fill(); } const qx = x0 + (this.need - 1) * 13 + 7; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(qx, y - 10); c.lineTo(qx, y + 10); c.stroke(); QG.T(c, 'NEED ' + this.need, x0, y - 18, M(10), '#fff', 'left'); }
        if (this.streak >= 5 && this.state === 'run') QG.T(c, 'STREAK x' + Math.min(4, 1 + Math.floor(this.streak / 5)), w / 2, 76, M(12), '#ffd23f');
        if (this.banner && this.state === 'run') { const b = this.banner; c.globalAlpha = Math.min(1, b.life * 2); QG.T(c, b.t, w / 2, h * 0.38, F(34), '#fff'); QG.T(c, b.s, w / 2, h * 0.38 + 32, M(14), '#fff'); c.globalAlpha = 1; }
        if (this.end) { c.fillStyle = 'rgba(30,40,20,.6)'; QG.rr(c, w / 2 - 130, h * 0.32, 260, 100, 16); c.fill(); QG.T(c, this.end.pass ? 'ROUND CLEAR' : 'NOT ENOUGH', w / 2, h * 0.32 + 36, F(24), this.end.pass ? '#ffd23f' : '#ff8a7a'); QG.T(c, this.hits + ' / ' + this.total + ' clays', w / 2, h * 0.32 + 70, M(15), '#fff'); }
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }
  skin('skeetshot', { bg: ['#4a90c8', '#3a5a2a'], pat: 'none', patc: 'rgba(0,0,0,0)', fg: '#ffffff', dim: '#e8f0f8', panel: '#3a4a2a', pfg: '#fff', dark: true, line: '#ffd23f', lw: 0, r: 12, pal: ['#ff7a2a', '#ffd23f', '#8ab85a', '#c0392b'], good: '#ffd23f', bad: '#c0392b', font: '"Alfa Slab One","Rockwell","Georgia",serif', fw: 400, fs: 1, mono: '"Oswald","Arial Narrow",sans-serif', mw: 600, ms: 1, veil: 'rgba(40,60,30,.6)', vfg: '#ffffff', slide: '#4a90c8', sbgc: '#3a5a2a', sfg: '#fff', sdim: '#e8f0f8', stag: '#ffd23f', tsize: 28, tfw: 400, tls: '.02em', frame: '' });
  NEW_SLIDES.push(mk(makeSkeet(SKINS.skeetshot), 'Skeet Shot', SKINS.skeetshot, 'Pull! Orange clays fly out of the high house and the low house. Tap to fire, two shells per throw. Doubles, golden clays and bouncing rabbit clays later on. Hit the quota to make the next round.', '#shooting #reflex #outdoors', 7.4e9, 1.2e9, 820e6, 'skeet'));
