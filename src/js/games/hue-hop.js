  /* ===== Hue Hop: tap to hop through obstacles of your own colour (inspired by colour-switch games) ===== */
  function makeHue(sk) {
    const KEY = 'huehop', C = ['#ff2e88', '#2ee6ff', '#ffe02e', '#9b5cff'];
    return Object.assign({
      sk, title: 'Hue Hop', how: 'Tap to hop. Only pass through your own colour. Orbs change your colour.', fsAspect: 0.6,
      state: 'ready', score: 0, best: QG.load(KEY, 0), dead: 0, shake: 0, flash: 0, floats: [],
      y: 0, vy: 0, cam: 0, ob: [], bc: 0, t: 0, pops: [], nextY: 0, trail: [],
      geom() { this.cx = this.w / 2; this.u = Math.min(1.15, Math.min(this.w, this.h * 0.6) / 330); },
      layout() { this.geom(); },
      reset() { this.geom(); this.score = 0; this.floats = []; this.y = 0; this.vy = 0; this.cam = -this.h * 0.7; this.ob = []; this.pops = []; this.trail = []; this.t = 0; this.bc = 0; this.nextY = -260; while (this.nextY > -1600) this.spawn(); this.state = 'ready'; },
      enter() { if (this.state !== 'run') this.reset(); },
      spawn() {
        const u = this.u, n = this.ob.filter(o => o.k !== 'orb' && o.k !== 'star').length, y = this.nextY, k = n < 2 ? 'ring' : pick(['ring', 'ring', 'double', 'bar', 'cross']);
        const sp = (1.3 + Math.min(n, 30) * 0.035) * (Math.random() < 0.5 ? 1 : -1);
        if (k === 'ring') { this.ob.push({ k, y, r: 92 * u, th: 15 * u, a: rand(0, TAU), sp }); this.nextY -= 330 * u; }
        else if (k === 'double') { this.ob.push({ k: 'ring', y, r: 108 * u, th: 14 * u, a: rand(0, TAU), sp }); this.ob.push({ k: 'ring', y, r: 78 * u, th: 14 * u, a: rand(0, TAU), sp: -sp * 1.2 }); this.nextY -= 360 * u; }
        else if (k === 'bar') { this.ob.push({ k, y, th: 16 * u, off: rand(0, 1), sp: sp * 70 * u }); this.nextY -= 260 * u; }
        else { this.ob.push({ k, y, L: 78 * u, th: 15 * u, a: rand(0, TAU), sp: sp * 1.1, ox: this.cx + 56 * u * (Math.random() < 0.5 ? -1 : 1) }); this.nextY -= 320 * u; }
        this.ob.push({ k: 'star', y: y, got: false });
        this.ob.push({ k: 'orb', y: this.nextY + 150 * u, got: false });
      },
      hop() { if (this.state !== 'run') return; this.vy = -560 * this.u; sfx(520 + Math.random() * 60, 0.04, 0.03, 'triangle'); },
      bind(cv) { cv.addEventListener('pointerdown', () => { if (this.kick()) { this.hop(); return; } this.hop(); }); },
      key(e) { if (e.type !== 'keydown') return false; if (e.code === 'Space' || e.code === 'ArrowUp') { if (!this.kick()) this.hop(); else this.hop(); return true; } return false; },
      die() { this.shake = 0.9; this.flash = 0.4; sfx(120, 0.4, 0.08, 'sawtooth'); buzz(80); for (let i = 0; i < 26; i++) this.pops.push({ x: this.cx, y: this.y, vx: rand(-400, 400), vy: rand(-500, 200), t: 0, life: 1.2, c: pick(C), s: rand(4, 9) }); QG.over(this, KEY); this.msg = 'Wrong colour.'; },
      ringHit(o, by, br) {
        const d = Math.abs(by - o.y); if (d > o.r + o.th / 2 + br || d < o.r - o.th / 2 - br) return false;
        const ang = QG.nrm((by < o.y ? -Math.PI / 2 : Math.PI / 2) - o.a); return Math.floor(ang / (TAU / 4)) % 4 !== this.bc;
      },
      tick(dt) {
        this.decay(dt); QG.stepParts(this.pops, dt, 700);
        if (this.state === 'dead') { this.dead += dt; return; }
        this.t += dt; this.ob.forEach(o => { if (o.a != null) o.a += o.sp * dt; if (o.off != null) o.off += o.sp * dt / this.w; });
        if (this.state !== 'run') return;
        const u = this.u, br = 11 * u; this.vy += 1500 * u * dt; this.y += this.vy * dt;
        this.trail.push(this.y); if (this.trail.length > 8) this.trail.shift();
        const tg = this.y - this.h * 0.55; if (tg < this.cam) this.cam = tg;
        if (this.y - this.cam > this.h + 30) { this.die(); return; }
        for (const o of this.ob) {
          if (o.k === 'ring' && this.ringHit(o, this.y, br)) { this.die(); return; }
          if (o.k === 'bar' && Math.abs(this.y - o.y) < o.th / 2 + br) { const seg = this.w / 4, x = QG.nrm((this.cx / this.w - o.off) * TAU) / TAU * this.w; if (Math.floor(x / seg) % 4 !== this.bc) { this.die(); return; } }
          if (o.k === 'cross') { for (let i = 0; i < 4; i++) { const a = o.a + i * Math.PI / 2, ex = o.ox + Math.cos(a) * o.L, ey = o.y + Math.sin(a) * o.L, t = clamp(((this.cx - o.ox) * (ex - o.ox) + (this.y - o.y) * (ey - o.y)) / (o.L * o.L), 0, 1), px = o.ox + (ex - o.ox) * t, py = o.y + (ey - o.y) * t; if (Math.hypot(this.cx - px, this.y - py) < o.th / 2 + br && i !== this.bc) { this.die(); return; } } }
          if (o.k === 'star' && !o.got && Math.abs(this.y - o.y) < 20 * u) { o.got = true; this.score++; sfx(880, 0.06, 0.04, 'sine'); this.floats.push({ t: '+1', x: this.cx + 26, y: o.y - this.cam, age: 0, c: '#ffffff' }); }
          if (o.k === 'orb' && !o.got && Math.abs(this.y - o.y) < 18 * u) { o.got = true; let n; do n = (Math.random() * 4) | 0; while (n === this.bc); this.bc = n; sfx(660, 0.08, 0.04, 'square'); for (let i = 0; i < 10; i++) this.pops.push({ x: this.cx, y: o.y, vx: rand(-200, 200), vy: rand(-200, 200), t: 0, life: 0.5, c: pick(C), s: 4 }); }
        }
        this.ob = this.ob.filter(o => o.y - this.cam < this.h + 260);
        while (this.nextY > this.cam - 900) this.spawn();
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, cam = this.cam, u = this.u;
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 7, rand(-1, 1) * this.shake * 7);
        c.lineCap = 'butt';
        for (const o of this.ob) {
          const y = o.y - cam; if (y < -200 || y > h + 200) continue;
          if (o.k === 'ring') { for (let i = 0; i < 4; i++) { c.strokeStyle = C[i]; c.lineWidth = o.th; c.shadowColor = C[i]; c.shadowBlur = 10; c.beginPath(); c.arc(this.cx, y, o.r, o.a + i * Math.PI / 2 + 0.02, o.a + (i + 1) * Math.PI / 2 - 0.02); c.stroke(); } c.shadowBlur = 0; }
          else if (o.k === 'bar') { const seg = w / 4; for (let k = -4; k < 8; k++) { const x0 = (((o.off % 1) + 1) % 1) * w + k * seg; if (x0 > w || x0 + seg < 0) continue; c.fillStyle = C[((k % 4) + 4) % 4]; c.fillRect(x0 + 1, y - o.th / 2, seg - 2, o.th); } }
          else if (o.k === 'cross') { c.lineWidth = o.th; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const a = o.a + i * Math.PI / 2; c.strokeStyle = C[i]; c.beginPath(); c.moveTo(o.ox, y); c.lineTo(o.ox + Math.cos(a) * o.L, y + Math.sin(a) * o.L); c.stroke(); } c.lineCap = 'butt'; c.fillStyle = '#fff'; c.beginPath(); c.arc(o.ox, y, o.th * 0.5, 0, TAU); c.fill(); }
          else if (o.k === 'star' && !o.got) { c.fillStyle = '#ffffff'; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 5 * u : 12 * u, a = -Math.PI / 2 + i * Math.PI / 5 + this.t; c.lineTo(this.cx + Math.cos(a) * r, y + Math.sin(a) * r); } c.fill(); }
          else if (o.k === 'orb' && !o.got) { for (let i = 0; i < 4; i++) { c.fillStyle = C[i]; c.beginPath(); c.moveTo(this.cx, y); c.arc(this.cx, y, 12 * u, i * Math.PI / 2 + this.t * 2, (i + 1) * Math.PI / 2 + this.t * 2); c.fill(); } }
        }
        if (this.state !== 'dead') { const br = 11 * u; this.trail.forEach((ty, i) => { c.globalAlpha = i / this.trail.length * 0.25; c.fillStyle = C[this.bc]; c.beginPath(); c.arc(this.cx, ty - cam, br * (0.5 + i / 16), 0, TAU); c.fill(); }); c.globalAlpha = 1; c.fillStyle = C[this.bc]; c.shadowColor = C[this.bc]; c.shadowBlur = 16; c.beginPath(); c.arc(this.cx, this.y - cam, br, 0, TAU); c.fill(); c.shadowBlur = 0; }
        this.pops.forEach(p => { c.globalAlpha = Math.max(0, 1 - p.t / p.life); c.fillStyle = p.c; c.beginPath(); c.arc(p.x, p.y - cam, p.s, 0, TAU); c.fill(); }); c.globalAlpha = 1;
        drawFloats(c, this); c.restore();
        QG.T(c, String(this.score), 22, 34, QG.F(34, '"Orbitron",sans-serif', 700), '#ffffff', 'left');
        txt(c, 'BEST ' + this.best, w - 12, 30, 11, 'rgba(255,255,255,.55)', 'right', MONO);
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }
  skin('huehop', { bg: ['#16121f', '#0b0910'], pat: 'none', fg: '#ffffff', dim: '#9b93ad', panel: '#1f1a2b', pfg: '#ffffff', dark: true, line: '#2ee6ff', lw: 0, r: 30, glow: 8, pal: ['#ff2e88', '#2ee6ff', '#ffe02e', '#9b5cff'], good: '#2ee6ff', bad: '#ff2e88', font: '"Orbitron",sans-serif', fw: 700, fs: 0.92, mono: '"Space Grotesk",sans-serif', mw: 500, ms: 1, veil: 'rgba(11,9,16,.7)', vfg: '#ffffff', slide: '#0b0910', sbgc: '#0b0910', sfg: '#ffffff', sdim: '#9b93ad', stag: '#2ee6ff', tsize: 24, tfw: 700, tls: '.04em', frame: '' });
  NEW_SLIDES.push(mk(makeHue(SKINS.huehop), 'Hue Hop', SKINS.huehop, 'One tap, four colours. Hop your ball through spinning rings, sliding bars and windmills, but only through the part that matches you. Grab the orb to switch colour.', '#onetap #neon #reflex', 15.9e9, 2.4e9, 2.2e9, 'hue'));

