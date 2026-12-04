  /* ===== Chop Chop: chop the tree, dodge the branches (inspired by tree-chopping reflex games) ===== */
  function makeChop(sk) {
    const KEY = 'chopchop';
    return Object.assign({
      sk, title: 'Chop Chop', how: 'Tap left or right to chop from that side. Don\'t get bonked by a branch. Chop fast, the clock runs down.', fsAspect: 0.62,
      state: 'ready', score: 0, best: QG.load(KEY, 0), dead: 0, shake: 0, flash: 0, floats: [],
      segs: [], side: -1, time: 1, swing: 0, logs: [], leaves: [], squish: 0, birds: [],
      geom() { this.S = Math.min(64, this.h * 0.095); this.tw = Math.min(this.w * 0.24, 86); this.gy = this.h - 46; this.cx = this.w / 2; },
      layout() { this.geom(); },
      gen() { const last = this.segs[this.segs.length - 1] || 0, prev = this.segs.length > 1 ? this.segs[this.segs.length - 2] : 0; let b = 0; if (last === 0 && Math.random() < 0.62) b = Math.random() < 0.5 ? -1 : 1; else if (last !== 0 && Math.random() < 0.3) b = last; this.segs.push(b); },
      reset() { this.geom(); this.score = 0; this.floats = []; this.segs = [0, 0]; while (this.segs.length < 14) this.gen(); this.side = -1; this.time = 1; this.logs = []; this.leaves = []; this.squish = 0; this.state = 'ready'; if (!this.birds.length) for (let i = 0; i < 3; i++) this.birds.push({ x: rand(0, this.w), y: rand(40, this.h * 0.35), v: rand(20, 40) }); },
      enter() { if (this.state !== 'run') this.reset(); },
      chop(s) {
        if (this.state !== 'run') return;
        this.side = s; this.swing = 1;
        if (this.segs[0] === s) { this.die(); return; }
        const b = this.segs.shift(); this.gen(); this.score++;
        this.logs.push({ x: this.cx, y: this.gy - this.S / 2, vx: -s * rand(500, 700), vy: -rand(150, 300), a: 0, va: -s * rand(8, 14), b, t: 0 });
        if (Math.random() < 0.6) QG.parts(this.leaves, this.cx, this.gy - this.S * 3, 3, ['#4f9a3a', '#7cc14b', '#2f6b28'], 200, 1.2);
        sfx(160 + (this.score % 4) * 20, 0.05, 0.07, 'square'); buzz(6);
        this.time = Math.min(1, this.time + 0.06 + Math.max(0, 0.06 - this.score * 0.0008));
        if (this.segs[0] === s) this.die();
        if (this.score % 50 === 0) { this.floats.push({ t: this.score + '!', x: this.cx, y: this.gy - this.S * 4, age: 0, c: 'good' }); }
      },
      die() { this.squish = 1; this.shake = 0.8; this.flash = 0.35; sfx(90, 0.35, 0.09, 'sawtooth'); buzz(80); QG.over(this, KEY); this.msg = 'Bonk!'; },
      bind(cv) { cv.addEventListener('pointerdown', e => { if (this.kick()) return; this.chop(ptrPos(cv, e)[0] < this.w / 2 ? -1 : 1); }); },
      key(e) { if (e.type !== 'keydown') return false; if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { if (!this.kick()) this.chop(e.code === 'ArrowLeft' ? -1 : 1); return true; } if (e.code === 'Space') { this.kick(); return true; } return false; },
      tick(dt) {
        this.decay(dt); this.swing = Math.max(0, this.swing - dt * 9);
        this.logs.forEach(l => { l.t += dt; l.x += l.vx * dt; l.y += l.vy * dt; l.vy += 1400 * dt; l.a += l.va * dt; }); this.logs = this.logs.filter(l => l.t < 1.2);
        QG.stepParts(this.leaves, dt, 120); this.birds.forEach(b => { b.x += b.v * dt; if (b.x > this.w + 20) b.x = -20; });
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') return;
        this.time -= dt * (0.17 + Math.min(this.score, 300) * 0.0011);
        if (this.time <= 0) { this.time = 0; this.die(); this.msg = 'Out of time.'; }
      },
      seg(c, x, y, b, a) {
        const S = this.S, tw = this.tw;
        c.save(); c.translate(x, y); if (a) c.rotate(a);
        c.fillStyle = '#7a4a26'; c.fillRect(-tw / 2, -S / 2, tw, S);
        c.fillStyle = '#5e3719'; for (let i = 0; i < 3; i++) c.fillRect(-tw / 2 + 8 + i * tw / 3, -S / 2 + ((i * 17) % 20), 5, S * 0.55);
        c.fillStyle = '#9a6234'; c.fillRect(-tw / 2, -S / 2, 6, S); c.fillStyle = '#4e2c13'; c.fillRect(tw / 2 - 6, -S / 2, 6, S);
        if (b) { const d = b, bx = d * (tw / 2), L = tw * 1.15; c.fillStyle = '#6b3f1f'; c.beginPath(); c.moveTo(bx, -S * 0.2); c.lineTo(bx + d * L, -S * 0.32); c.lineTo(bx + d * L, -S * 0.1); c.lineTo(bx, S * 0.15); c.fill();
          c.fillStyle = '#3f8a34'; [[0.65, -0.42, 0.34], [0.95, -0.32, 0.3], [0.8, -0.05, 0.26]].forEach(([u, v, r]) => { c.beginPath(); c.arc(bx + d * L * u, S * v, S * r, 0, TAU); c.fill(); }); c.fillStyle = '#5fb24a'; c.beginPath(); c.arc(bx + d * L * 0.75, -S * 0.45, S * 0.16, 0, TAU); c.fill(); }
        c.restore();
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, S = this.S, cx = this.cx, gy = this.gy;
        c.fillStyle = '#ffe3a8'; c.beginPath(); c.arc(w * 0.78, h * 0.18, 34, 0, TAU); c.fill();
        [['#9cc59a', 0.62, 0.9], ['#7fae7c', 0.72, 1.2]].forEach(([col, yy, sz]) => { c.fillStyle = col; for (let i = -1; i < 8; i++) { const x = i * w / 6 + (yy * 50); c.beginPath(); c.moveTo(x - 50 * sz, h * yy + 90); c.lineTo(x, h * yy - 70 * sz); c.lineTo(x + 50 * sz, h * yy + 90); c.fill(); } });
        this.birds.forEach(b => { c.strokeStyle = '#4a5a48'; c.lineWidth = 2; c.beginPath(); c.moveTo(b.x - 7, b.y); c.quadraticCurveTo(b.x - 3, b.y - 5, b.x, b.y); c.quadraticCurveTo(b.x + 3, b.y - 5, b.x + 7, b.y); c.stroke(); });
        c.fillStyle = '#5e8f3a'; c.fillRect(-20, gy, w + 40, h - gy + 200); c.fillStyle = '#76a948'; c.fillRect(-20, gy, w + 40, 8);
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 6, rand(-1, 1) * this.shake * 4);
        c.fillStyle = '#6b4020'; c.beginPath(); c.ellipse(cx, gy + 4, this.tw * 0.8, 9, 0, 0, TAU); c.fill();
        for (let i = 0; i < this.segs.length; i++) { const y = gy - S / 2 - i * S - (i === 0 ? 0 : 0); if (y < -S) break; this.seg(c, cx, y, this.segs[i]); }
        this.logs.forEach(l => { c.globalAlpha = Math.max(0, 1 - l.t / 1.2); this.seg(c, l.x, l.y, l.b, l.a); c.globalAlpha = 1; });
        const px = cx + this.side * (this.tw / 2 + 34), py = gy, sq = this.squish, sw = this.swing;
        c.save(); c.translate(px, py); c.scale(-this.side, 1); if (sq) c.scale(1 + sq * 0.5, Math.max(0.3, 1 - sq * 0.7));
        c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, 0, 20, 5, 0, 0, TAU); c.fill();
        c.fillStyle = '#2f3e66'; c.fillRect(-12, -26, 9, 26); c.fillRect(3, -26, 9, 26);
        c.fillStyle = '#d63a2f'; QG.rr(c, -15, -58, 30, 34, 6); c.fill(); c.fillStyle = '#8f1f18'; c.fillRect(-15, -48, 30, 3); c.fillRect(-15, -38, 30, 3); c.fillRect(-6, -58, 3, 34); c.fillRect(5, -58, 3, 34);
        c.fillStyle = '#f2c49b'; c.beginPath(); c.arc(0, -70, 12, 0, TAU); c.fill(); c.fillStyle = '#7a3e1d'; c.beginPath(); c.arc(0, -64, 11, 0.1, Math.PI - 0.1); c.fill();
        c.fillStyle = '#2b2b2b'; c.beginPath(); c.arc(-4, -72, 1.8, 0, TAU); c.fill(); c.fillStyle = '#d6a340'; QG.rr(c, -13, -86, 26, 8, 3); c.fill(); c.fillRect(-8, -92, 16, 8);
        c.save(); c.translate(12, -50); c.rotate(-1.1 + (1 - sw) * 0.2 + sw * 1.9 - 0.4); c.fillStyle = '#8a5a2b'; c.fillRect(-2, -34, 5, 40); c.fillStyle = '#c9d1d9'; c.beginPath(); c.moveTo(3, -34); c.lineTo(18, -30); c.lineTo(16, -18); c.lineTo(3, -22); c.fill(); c.restore();
        c.restore();
        QG.drawParts(c, this.leaves); drawFloats(c, this); c.restore();
        const bw = Math.min(200, w - 100); QG.rr(c, w / 2 - bw / 2 - 3, 18, bw + 6, 18, 9); c.fillStyle = '#3d2a14'; c.fill(); QG.rr(c, w / 2 - bw / 2, 21, bw * this.time, 12, 6); c.fillStyle = this.time < 0.25 ? '#ff5a3c' : '#ffcf3a'; c.fill();
        QG.T(c, String(this.score), w / 2, 76, QG.F(46, '"Titan One","Lilita One",sans-serif'), '#ffffff'); c.lineWidth = 3; c.strokeStyle = '#3d2a14'; c.strokeText(String(this.score), w / 2, 76); c.fillText(String(this.score), w / 2, 76);
        if (this.state === 'run' && this.score < 3) { QG.T(c, '◀ TAP', 40, h * 0.55, QG.F(14, '"Titan One",sans-serif'), 'rgba(61,42,20,.6)'); QG.T(c, 'TAP ▶', w - 40, h * 0.55, QG.F(14, '"Titan One",sans-serif'), 'rgba(61,42,20,.6)'); }
        txt(c, 'BEST ' + this.best, w - 10, h - 14, 11, '#e8f5d0', 'right', MONO);
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }
  skin('chop', { bg: ['#bfe3f2', '#f3ead0'], pat: 'none', fg: '#3d2a14', dim: '#6b5434', panel: '#fff8e6', pfg: '#3d2a14', line: '#3d2a14', lw: 3, hard: 4, sh: '#3d2a14', r: 10, pal: ['#d63a2f', '#5fb24a', '#ffcf3a', '#7a4a26'], good: '#3f8a34', bad: '#d63a2f', font: '"Titan One","Lilita One",sans-serif', fw: 400, fs: 1, mono: '"Nunito",sans-serif', mw: 800, ms: 0.95, veil: 'rgba(191,227,242,.6)', vfg: '#3d2a14', slide: '#cfe6d9', sbgc: '#cfe6d9', sfg: '#3d2a14', sdim: '#5e4a2c', stag: '#d63a2f', tsize: 28, tfw: 400, tls: '0', frame: '' });
  NEW_SLIDES.push(mk(makeChop(SKINS.chop), 'Chop Chop', SKINS.chop, 'Chop the tree from the left or the right. Branches are coming down at you, so switch sides in time. The clock only refills while you chop.', '#lumberjack #reflex #onetap', 14.1e9, 2.1e9, 1.9e9, 'chop'));

