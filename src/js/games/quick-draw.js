  /* ===== Quick Draw: a western reaction-time duel ===== */
  function makeDraw(sk) {
    const KEY = 'quickdraw';
    return Object.assign({
      sk, title: 'Quick Draw', how: 'Wait for DRAW!, then tap as fast as you can. Tap early and you lose. Every outlaw is faster.', fsAspect: 0.7,
      state: 'ready', score: 0, best: QG.load(KEY, 0), bestMs: QG.load(KEY + 'ms', 0), dead: 0, shake: 0, flash: 0, floats: [],
      ph: 'wait', t: 0, wait: 0, ms: 0, foe: 0, res: '', resT: 0, tumble: null, dust: [], names: ['Dusty Pete', 'Two-Bit Sal', 'Mad Jack Rook', 'Lonesome Lou', 'Kid Calico', 'Big Iron Bess', 'Snake-Eye Hank', 'The Undertaker'],
      layout() {},
      reset() { this.score = 0; this.floats = []; this.round(); this.state = 'ready'; },
      enter() { if (this.state !== 'run') this.reset(); },
      round() { this.ph = 'wait'; this.t = 0; this.wait = rand(1.6, 4.6); this.foe = Math.max(210, 560 - this.score * 32 + rand(-30, 30)); this.res = ''; this.resT = 0; this.tumble = Math.random() < 0.5 ? { x: -40, a: 0 } : null; },
      tap() {
        if (this.state !== 'run') return;
        if (this.ph === 'wait') { this.ph = 'early'; this.res = 'TOO SOON'; this.resT = 0; sfx(120, 0.4, 0.07, 'sawtooth'); this.shake = 0.5; buzz(60); return; }
        if (this.ph === 'draw') { this.ms = Math.round((this.t - this.wait) * 1000); const win = this.ms < this.foe; this.ph = win ? 'won' : 'lost'; this.resT = 0; sfx(win ? 1800 : 300, 0.08, 0.08, 'square'); setTimeout(() => sfx(90, 0.25, 0.07, 'sawtooth'), 40); this.flash = win ? 0 : 0.4; this.shake = 0.6; buzz(30);
          if (win) { this.score++; if (!this.bestMs || this.ms < this.bestMs) { this.bestMs = this.ms; QG.save(KEY + 'ms', this.ms); } } return; }
        if ((this.ph === 'won') && this.resT > 0.8) this.round();
      },
      bind(cv) { cv.addEventListener('pointerdown', () => { if (this.kick()) return; this.tap(); }); },
      key(e) { if (e.type !== 'keydown' || e.repeat) return false; if (e.code === 'Space' || e.code === 'Enter') { if (!this.kick()) this.tap(); return true; } return false; },
      tick(dt) {
        this.decay(dt); QG.stepParts(this.dust, dt, -20);
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') return;
        this.t += dt; this.resT += dt;
        if (this.tumble) { this.tumble.x += 70 * dt; this.tumble.a += 3 * dt; if (this.tumble.x > this.w + 40) this.tumble = null; }
        if (Math.random() < dt * 3) this.dust.push({ x: rand(0, this.w), y: this.h * 0.74 + rand(0, 30), vx: rand(20, 60), vy: rand(-10, 0), t: 0, life: 1.5, c: 'rgba(255,220,170,.5)', s: rand(2, 4) });
        if (this.ph === 'wait' && this.t >= this.wait) { this.ph = 'draw'; sfx(1200, 0.12, 0.08, 'square'); buzz(15); }
        if (this.ph === 'draw' && (this.t - this.wait) * 1000 > this.foe) { this.ms = 0; this.ph = 'lost'; this.resT = 0; this.flash = 0.45; this.shake = 0.6; sfx(260, 0.1, 0.08, 'square'); setTimeout(() => sfx(90, 0.25, 0.07, 'sawtooth'), 40); }
        if ((this.ph === 'lost' || this.ph === 'early') && this.resT > 1.3) { QG.over(this, KEY); this.msg = this.ph === 'early' ? 'Jumped the gun.' : 'Too slow, partner.'; }
        if (this.ph === 'won' && this.resT > 1.8) this.round();
      },
      cowboy(c, x, y, s, face, down, hat, col) {
        c.save(); c.translate(x, y); c.scale(face * s, s); if (down) { c.translate(0, 0); c.rotate(-face * Math.min(1, down) * 1.4); }
        c.fillStyle = col; c.fillRect(-9, -40, 7, 40); c.fillRect(2, -40, 7, 40); c.beginPath(); c.moveTo(-14, -42); c.lineTo(14, -42); c.lineTo(11, -82); c.lineTo(-11, -82); c.fill();
        c.fillRect(-4, -92, 8, 12); c.beginPath(); c.arc(0, -96, 9, 0, TAU); c.fill(); c.fillRect(-20, -103, 40, 4); c.fillRect(-10, -116, 20, 14);
        c.fillRect(10, -76, 6, 26); c.restore();
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, gy = h * 0.72;
        const sky = c.createLinearGradient(0, -this.oy, 0, gy); sky.addColorStop(0, '#2d1b3d'); sky.addColorStop(0.5, '#c8553d'); sky.addColorStop(1, '#f2a65a'); c.fillStyle = sky; c.fillRect(-this.ox, -this.oy, this.W, gy + this.oy);
        c.fillStyle = '#ffd27a'; c.beginPath(); c.arc(w / 2, gy - 6, Math.min(w, h) * 0.17, Math.PI, 0); c.fill();
        c.fillStyle = '#5a2a2a'; c.beginPath(); c.moveTo(-10, gy); c.lineTo(w * 0.1, gy - 50); c.lineTo(w * 0.2, gy - 50); c.lineTo(w * 0.26, gy); c.moveTo(w * 0.7, gy); c.lineTo(w * 0.78, gy - 70); c.lineTo(w * 0.92, gy - 72); c.lineTo(w + 10, gy); c.fill();
        c.fillStyle = '#8a4b2e'; c.fillRect(-this.ox, gy, this.W, h - gy + 300); c.fillStyle = '#6e3a22'; for (let i = 0; i < 12; i++) c.fillRect((i * 83) % w, gy + 12 + (i * 29) % 60, 30, 3);
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 6, rand(-1, 1) * this.shake * 3);
        const s = Math.min(1.3, h / 600), lost = this.ph === 'lost' || this.ph === 'early' ? Math.min(1, this.resT * 3) : 0, won = this.ph === 'won' ? Math.min(1, this.resT * 3) : 0;
        this.cowboy(c, w * 0.2, gy + 4, s, 1, lost, 0, '#1a0f14'); this.cowboy(c, w * 0.8, gy + 4, s, -1, won, 0, '#1a0f14');
        if (this.tumble) { c.save(); c.translate(this.tumble.x, gy - 12); c.rotate(this.tumble.a); c.strokeStyle = '#6e4a22'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(0, 0, 12 - i * 2, i, i + 4); c.stroke(); } c.restore(); }
        QG.drawParts(c, this.dust); c.restore();
        const WF = s2 => QG.F(s2, '"Rye","Special Elite","Playfair Display",serif', 700);
        QG.T(c, 'WANTED: ' + this.names[this.score % this.names.length].toUpperCase(), w / 2, 30, QG.F(13, '"Special Elite",monospace'), '#ffe4b8');
        QG.T(c, 'draws in ~' + Math.round(this.foe / 10) * 10 + ' ms', w / 2, 50, QG.F(12, '"Special Elite",monospace'), 'rgba(255,228,184,.7)');
        if (this.state === 'run') {
          if (this.ph === 'wait') QG.T(c, 'steady...', w / 2, h * 0.36, WF(28), 'rgba(255,240,210,.85)');
          if (this.ph === 'draw') { const p = 1 + Math.max(0, 0.15 - (this.t - this.wait)) * 3; QG.T(c, 'DRAW!', w / 2, h * 0.36, WF(64 * p), '#fff3d6'); c.lineWidth = 3; c.strokeStyle = '#3a1410'; c.strokeText('DRAW!', w / 2, h * 0.36); }
          if (this.ph === 'won') { QG.T(c, this.ms + ' ms', w / 2, h * 0.32, WF(48), '#fff3d6'); QG.T(c, 'you got him', w / 2, h * 0.32 + 42, QG.F(15, '"Special Elite",monospace'), '#ffe4b8'); }
          if (this.ph === 'lost') QG.T(c, this.ms ? this.ms + ' ms' : 'BANG', w / 2, h * 0.34, WF(46), '#ffb0a0');
          if (this.ph === 'early') QG.T(c, 'TOO SOON', w / 2, h * 0.34, WF(44), '#ffb0a0');
        }
        QG.T(c, 'BOUNTIES ' + this.score, 14, h - 18, QG.F(12, '"Special Elite",monospace'), '#ffe4b8', 'left');
        QG.T(c, 'FASTEST ' + (this.bestMs ? this.bestMs + ' ms' : '-'), w - 14, h - 18, QG.F(12, '"Special Elite",monospace'), '#ffe4b8', 'right');
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }
  skin('quickdraw', { bg: ['#c8553d', '#8a4b2e'], pat: 'none', fg: '#fff3d6', dim: '#ffe4b8', panel: '#f3e2c0', pfg: '#3a1e12', line: '#3a1e12', lw: 2, hard: 3, sh: '#3a1e12', r: 2, pal: ['#c8553d', '#3a1e12', '#f2a65a', '#6e3a22'], good: '#e9d27a', bad: '#c0392b', font: '"Rye","Special Elite","Playfair Display",serif', fw: 700, fs: 1, mono: '"Special Elite","Courier Prime",monospace', mw: 400, ms: 1, veil: 'rgba(45,27,61,.55)', vfg: '#fff3d6', slide: '#3a1e12', sbgc: '#3a1e12', sfg: '#fff3d6', sdim: '#e7c9a0', stag: '#f2a65a', tsize: 26, tfw: 700, tls: '.02em', frame: '' });
  NEW_SLIDES.push(mk(makeDraw(SKINS.quickdraw), 'Quick Draw', SKINS.quickdraw, 'High noon. Wait for DRAW! and tap before the outlaw does. Twitch early and you lose. Each bounty draws faster than the last.', '#reactiontime #western #reflex', 12.8e9, 2.9e9, 2.4e9, 'react'));

