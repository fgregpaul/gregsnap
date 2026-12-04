  /* ===== Stick It: throw knives into a spinning log (inspired by knife-throwing mobile games) ===== */
  function makeKnife(sk) {
    const KEY = 'stickit';
    function knife(c, x, y, ang, L, ghost) {
      c.save(); c.translate(x, y); c.rotate(ang + Math.PI / 2); if (ghost) c.globalAlpha = ghost;
      const bw = L * 0.13;
      c.fillStyle = '#e9eef3'; c.beginPath(); c.moveTo(0, -L / 2); c.quadraticCurveTo(bw * 1.2, -L * 0.25, bw, L * 0.06); c.lineTo(-bw, L * 0.06); c.lineTo(-bw, -L * 0.3); c.closePath(); c.fill();
      c.fillStyle = '#b9c4cf'; c.beginPath(); c.moveTo(0, -L / 2); c.lineTo(-bw, -L * 0.3); c.lineTo(-bw, L * 0.06); c.lineTo(-bw * 0.2, L * 0.06); c.closePath(); c.fill();
      c.fillStyle = '#3b3f46'; c.fillRect(-bw * 1.6, L * 0.06, bw * 3.2, L * 0.06);
      c.fillStyle = '#7a4424'; QG.rr(c, -bw * 0.9, L * 0.12, bw * 1.8, L * 0.38, bw * 0.6); c.fill();
      c.fillStyle = '#d9b46a'; c.beginPath(); c.arc(0, L * 0.22, bw * 0.28, 0, TAU); c.arc(0, L * 0.38, bw * 0.28, 0, TAU); c.fill();
      c.restore();
    }
    return Object.assign({
      sk, title: 'Stick It', how: 'Tap to throw. Hit another knife and you\'re out. Apples are bonus points.', fsAspect: 0.62,
      state: 'ready', score: 0, best: QG.load(KEY, 0), dead: 0, shake: 0, flash: 0, floats: [],
      lvl: 1, rot: 0, t: 0, stuck: [], apples: [], left: 0, fly: null, bounce: null, chips: [], brk: null, kickT: 0,
      geom() { this.cx = this.w / 2; this.cy = this.h * 0.37; this.R = Math.min(this.w * 0.26, this.h * 0.15); this.ky = this.h * 0.86; this.kl = Math.min(70, this.h * 0.11); },
      layout() { this.geom(); },
      reset() { this.geom(); this.score = 0; this.lvl = 1; this.floats = []; this.chips = []; this.newLog(); this.state = 'ready'; },
      enter() { if (this.state !== 'run') this.reset(); },
      newLog() {
        const L = this.lvl, boss = L % 5 === 0;
        this.boss = boss; this.left = boss ? 10 : Math.min(5 + Math.floor(L / 2), 10); this.total = this.left;
        this.stuck = []; this.apples = []; this.fly = null; this.bounce = null; this.brk = null; this.t = 0; this.rot = rand(0, TAU);
        const pre = boss ? 3 : Math.min(Math.floor((L - 1) / 1.5), 4);
        for (let k = 0; k < 40 && this.stuck.length < pre; k++) { const a = rand(0, TAU); if (this.stuck.every(s => Math.abs(QG.ad(s, a)) > 0.55)) this.stuck.push(a); }
        for (let k = 0; k < 20 && this.apples.length < (Math.random() < 0.75 ? 1 : 0) + (boss ? 1 : 0); k++) { const a = rand(0, TAU); if (this.stuck.every(s => Math.abs(QG.ad(s, a)) > 0.45) && this.apples.every(s => Math.abs(QG.ad(s, a)) > 0.6)) this.apples.push(a); }
        this.pat = boss ? 3 : (L - 1) % 4;
      },
      speed() {
        const t = this.t, m = 1 + Math.min(this.lvl, 25) * 0.035;
        if (this.pat === 0) return 1.9 * m;
        if (this.pat === 1) return (2.1 + 1.7 * Math.sin(t * 1.4)) * m;
        if (this.pat === 2) return 3 * Math.sin(t * 1.05) * m;
        return (3.3 * Math.sin(t * 0.85) + 1.2 * Math.sin(t * 3.2)) * m;
      },
      throwK() { if (this.state !== 'run' || this.fly || this.bounce || this.brk || this.left <= 0) return; this.fly = { y: this.ky }; this.left--; sfx(900, 0.03, 0.03, 'triangle'); },
      bind(cv) { cv.addEventListener('pointerdown', () => { if (this.kick()) return; this.throwK(); }); },
      key(e) { if (e.type !== 'keydown') return false; if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'Enter') { if (!this.kick()) this.throwK(); return true; } return false; },
      tick(dt) {
        this.decay(dt); QG.stepParts(this.chips, dt);
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') { this.t += dt * 0.5; this.rot += 1.2 * dt; return; }
        this.t += dt; this.kickT = Math.max(0, this.kickT - dt);
        if (!this.brk) this.rot += this.speed() * dt;
        if (this.fly) {
          this.fly.y -= 2700 * dt;
          if (this.fly.y - this.kl / 2 <= this.cy + this.R) {
            const rel = QG.nrm(Math.PI / 2 - this.rot);
            if (this.stuck.some(s => Math.abs(QG.ad(s, rel)) < 0.19)) {
              this.bounce = { x: this.cx, y: this.cy + this.R + this.kl / 2, vx: rand(-260, 260), vy: 520, a: -Math.PI / 2, va: rand(10, 16), t: 0 };
              this.fly = null; this.shake = 0.8; this.flash = 0.4; sfx(1500, 0.06, 0.06, 'square'); sfx(220, 0.2, 0.05, 'sawtooth'); buzz(60);
            } else {
              this.stuck.push(rel); this.fly = null; this.score++; this.kickT = 0.1; sfx(140, 0.06, 0.08, 'triangle'); buzz(10);
              QG.parts(this.chips, this.cx, this.cy + this.R, 7, ['#c98a4b', '#8a5528', '#e2b27a'], 260);
              const ai = this.apples.findIndex(a => Math.abs(QG.ad(a, rel)) < 0.27);
              if (ai >= 0) { this.apples.splice(ai, 1); this.score += 2; this.floats.push({ t: '+2', x: this.cx, y: this.cy + this.R + 30, age: 0, c: 'good' }); QG.parts(this.chips, this.cx, this.cy + this.R + 8, 14, ['#ff4d4d', '#ffd6d6', '#ffffff'], 340); sfx(660, 0.08, 0.05, 'sine'); }
              if (this.left === 0) {
                this.brk = { t: 0, rot: this.rot, k: this.stuck.slice() }; this.score += this.boss ? 5 : 1; sfx(110, 0.3, 0.08, 'sawtooth'); this.shake = 0.5;
                this.floats.push({ t: this.boss ? 'BOSS DOWN +5' : 'CLEAR +1', x: this.cx, y: this.cy, age: 0, c: 'good' });
                QG.parts(this.chips, this.cx, this.cy, 30, ['#c98a4b', '#8a5528', '#e2b27a', '#5a3418'], 520, 1);
              }
            }
          }
        }
        if (this.bounce) { const b = this.bounce; b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 1700 * dt; b.a += b.va * dt; if (b.t > 0.85) { this.bounce = null; QG.over(this, KEY); this.msg = 'Clank!'; } }
        if (this.brk) { this.brk.t += dt; if (this.brk.t > 1.1) { this.lvl++; this.newLog(); JING('win'); } }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, cx = this.cx, R = this.R, sh = this.shake;
        const bg = c.createRadialGradient(cx, this.cy, R * 0.5, cx, this.cy, Math.max(w, h)); bg.addColorStop(0, 'rgba(255,190,110,.18)'); bg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = bg; c.fillRect(0, 0, w, h);
        c.save(); if (sh > 0) c.translate(rand(-1, 1) * sh * 8, rand(-1, 1) * sh * 8);
        QG.T(c, String(this.score), w / 2, 40, QG.F(42, '"Luckiest Guy","Lilita One",sans-serif'), '#fff4e0');
        const stg = this.boss ? 'BOSS LOG' : 'STAGE ' + this.lvl; QG.T(c, stg, w / 2, 76, QG.F(13, '"Oswald",sans-serif', 600), this.boss ? '#ff7a5c' : '#e8c79a');
        for (let i = 0; i < 5; i++) { const n = (this.lvl - 1) % 5, x = w / 2 + (i - 2) * 16; c.fillStyle = i < n ? '#ffcf6a' : i === n ? (i === 4 ? '#ff7a5c' : '#fff4e0') : 'rgba(255,255,255,.18)'; c.beginPath(); c.arc(x, 94, i === 4 ? 5 : 4, 0, TAU); c.fill(); }
        const cy = this.cy - this.kickT * 60;
        if (this.brk) {
          const t = this.brk.t;
          for (let i = 0; i < 4; i++) { const a = this.brk.rot + i * TAU / 4 + 0.4, d = t * 260, fy = t * t * 900; c.save(); c.translate(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.6 + fy); c.rotate(a + t * 4); c.globalAlpha = Math.max(0, 1 - t); c.fillStyle = '#b07038'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, 0, TAU / 4); c.closePath(); c.fill(); c.restore(); }
          this.brk.k.forEach((s, i) => { const a = s + this.brk.rot, d = R + t * 300; knife(c, cx + Math.cos(a) * d, cy + Math.sin(a) * d + t * t * 700, a + Math.PI + t * (i % 2 ? 6 : -6), this.kl, Math.max(0, 1 - t)); });
        } else {
          this.stuck.forEach(s => { const a = s + this.rot, d = R + this.kl * 0.5 - this.kl * 0.2; knife(c, cx + Math.cos(a) * d, cy + Math.sin(a) * d, a + Math.PI, this.kl); });
          c.save(); c.translate(cx, cy); c.rotate(this.rot);
          c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(4, 8, R + 3, 0, TAU); c.fill();
          c.fillStyle = this.boss ? '#3c3f45' : '#5a3418'; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill();
          const g = c.createRadialGradient(-R * 0.2, -R * 0.2, R * 0.1, 0, 0, R * 0.92); g.addColorStop(0, '#e6b27a'); g.addColorStop(1, '#a8682f'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R * 0.9, 0, TAU); c.fill();
          c.strokeStyle = 'rgba(110,60,25,.55)'; c.lineWidth = 2; for (let r = R * 0.18; r < R * 0.86; r += R * 0.16) { c.beginPath(); c.arc(R * 0.03, 0, r, 0, TAU); c.stroke(); }
          c.strokeStyle = 'rgba(80,40,15,.6)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(R * 0.15, 0); c.lineTo(R * 0.75, R * 0.12); c.moveTo(-R * 0.2, -R * 0.1); c.lineTo(-R * 0.6, -R * 0.45); c.stroke();
          if (this.boss) { c.strokeStyle = '#9aa1ab'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, R - 3, 0, TAU); c.stroke(); c.fillStyle = '#c9cfd6'; for (let i = 0; i < 8; i++) { const a = i * TAU / 8; c.beginPath(); c.arc(Math.cos(a) * (R - 3), Math.sin(a) * (R - 3), 3, 0, TAU); c.fill(); } }
          this.apples.forEach(a => { const x = Math.cos(a) * (R + 9), y = Math.sin(a) * (R + 9); c.fillStyle = '#e8302f'; c.beginPath(); c.arc(x, y, 11, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.arc(x - 4, y - 4, 3.5, 0, TAU); c.fill(); c.fillStyle = '#3b8f2e'; c.beginPath(); c.ellipse(x + Math.cos(a) * 10, y + Math.sin(a) * 10, 6, 3, a, 0, TAU); c.fill(); });
          c.restore();
        }
        if (this.fly) knife(c, cx, this.fly.y, -Math.PI / 2, this.kl);
        else if (!this.bounce && !this.brk && this.left > 0 && this.state !== 'dead') knife(c, cx, this.ky, -Math.PI / 2, this.kl);
        if (this.bounce) knife(c, this.bounce.x, this.bounce.y, this.bounce.a, this.kl);
        for (let i = 0; i < this.total; i++) { const y = h - 18 - i * 20, used = i >= this.left + (this.fly ? 0 : 0); c.save(); c.translate(22, y); c.rotate(-Math.PI / 4); c.globalAlpha = used ? 0.22 : 1; c.fillStyle = '#fff4e0'; c.fillRect(-2, -9, 4, 11); c.fillStyle = '#c47a45'; c.fillRect(-2.5, 2, 5, 7); c.restore(); }
        QG.drawParts(c, this.chips); drawFloats(c, this); c.restore();
        txt(c, 'BEST ' + this.best, w - 12, h - 16, 11, 'rgba(255,244,224,.6)', 'right', MONO);
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }
  skin('stickit', { bg: ['#3a2a4a', '#1c1426'], pat: 'speck', patc: 'rgba(255,220,180,.05)', fg: '#fff4e0', dim: '#c9a98a', panel: '#2a1e36', pfg: '#fff4e0', dark: true, line: '#ffcf6a', lw: 0, r: 16, pal: ['#ff7a5c', '#ffcf6a', '#7fd1b9', '#c47a45'], good: '#9be36b', bad: '#ff5a4a', font: '"Luckiest Guy","Lilita One",sans-serif', fw: 400, fs: 1, mono: '"Oswald",sans-serif', mw: 500, ms: 1, veil: 'rgba(28,20,38,.72)', vfg: '#fff4e0', slide: '#1c1426', sbgc: '#1c1426', sfg: '#fff4e0', sdim: '#c9a98a', stag: '#ffcf6a', tsize: 30, tfw: 400, tls: '.02em', frame: '' });
  NEW_SLIDES.push(mk(makeKnife(SKINS.stickit), 'Stick It', SKINS.stickit, 'Throw knives into a spinning log. Every stage the log spins weirder, and every fifth one is a boss log with iron bands. Hit a knife and it\'s over.', '#knifethrow #onetap #satisfying', 17.4e9, 3.2e9, 2.9e9, 'knife'));

