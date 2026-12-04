  /* --- Void Run (space shooter) --- */
  function makeShooter(sk) {
    return Object.assign({
      sk, hold: true, title: 'Void Run', how: 'Drag to fly. Your ship fires by itself.',
      state: 'ready', score: 0, best: 0, lives: 3, dead: 0, shake: 0, flash: 0, floats: [], sx: 0, sy: 0, tx: 0, ty: 0, bul: [], en: [], eb: [], pw: [], stars: [], t: 0, fire: 0, spawn: 0, gun: 1, inv: 0, mt: 20, down: false, kills: 0,
      layout() { if (!this.stars.length) for (let i = 0; i < 50; i++) this.stars.push({ x: rand(0, 1), y: rand(0, 1), s: rand(20, 90), r: rand(0.6, 1.8) }); },
      reset() {
        this.layout(); this.sx = this.tx = this.w / 2; this.sy = this.ty = this.h - 90; this.bul = []; this.en = []; this.eb = []; this.pw = []; this.t = 0; this.fire = 0; this.spawn = 1; this.gun = 1; this.inv = 1.2; this.lives = 3; this.score = 0; this.mt = 22; this.kills = 0; this.floats = []; this.state = 'ready';
      },
      enter() { this.reset(); },
      key(e) { const m = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }[e.code]; if (!m || this.state !== 'run') return false; if (e.type === 'keydown') this.kx = m; return true; },
      bind(cv) {
        const mv = e => { const p = ptrPos(cv, e); this.tx = clamp(p[0], 20, this.w - 20); this.ty = clamp(p[1] - 56, this.h * 0.35, this.h - 50); };
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; this.down = true; mv(e); try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
        cv.addEventListener('pointermove', e => { if (this.down || e.pointerType === 'mouse') mv(e); });
        ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { this.down = false; }));
        window.addEventListener('keyup', e => { if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].indexOf(e.code) >= 0) this.kx = 0; });
      },
      addEn(k, x) {
        const E = { grunt: { hp: 1, r: 14, vy: 70, pts: 10 }, zig: { hp: 1, r: 13, vy: 80, pts: 15 }, tank: { hp: 4, r: 20, vy: 42, pts: 40 }, mother: { hp: 38, r: 44, vy: 20, pts: 300 } }[k];
        this.en.push({ k, x, y: -40, hp: E.hp, r: E.r, vy: E.vy, pts: E.pts, ph: rand(0, 6), fc: rand(1, 2.5), hit: 0 });
      },
      tick(dt) {
        this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        this.t += dt; this.inv = Math.max(0, this.inv - dt); if (this.kx) this.tx = clamp(this.tx + this.kx * 380 * dt, 20, this.w - 20);
        this.sx += (this.tx - this.sx) * Math.min(1, dt * 14); this.sy += (this.ty - this.sy) * Math.min(1, dt * 14);
        this.fire -= dt; if (this.fire <= 0) {
          this.fire = 0.16; const g = this.gun, sp = [[0], [-0.12, 0.12], [-0.24, 0, 0.24]][Math.min(2, g - 1)]; sp.forEach(a => this.bul.push({ x: this.sx, y: this.sy - 18, vx: Math.sin(a) * 640, vy: -Math.cos(a) * 640 }));
          if (this.kills % 3 === 0) sfx(880, 0.025, 0.015, 'square');
        }
        this.spawn -= dt; if (this.spawn <= 0) {
          const lvl = this.t / 22; this.spawn = Math.max(0.35, 1.1 - lvl * 0.1); const r = Math.random();
          if (r < 0.5) this.addEn('grunt', rand(30, this.w - 30)); else if (r < 0.75) this.addEn('zig', rand(60, this.w - 60)); else if (this.t > 8) this.addEn('tank', rand(40, this.w - 40)); else this.addEn('grunt', rand(30, this.w - 30));
        }
        this.mt -= dt; if (this.mt <= 0) { this.mt = 34; this.addEn('mother', this.w / 2); this.floats.push({ t: 'MOTHERSHIP', x: this.w / 2, y: this.h * 0.3, age: 0, c: 'bad' }); }
        this.bul.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; }); this.bul = this.bul.filter(b => b.y > -20 && b.x > -20 && b.x < this.w + 20);
        this.eb.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; }); this.eb = this.eb.filter(b => b.y < this.h + 20 && b.x > -20 && b.x < this.w + 20);
        for (let i = this.en.length - 1; i >= 0; i--) {
          const e = this.en[i]; e.ph += dt * 3; e.hit = Math.max(0, e.hit - dt);
          if (e.k === 'mother') { if (e.y < 90) e.y += e.vy * 2.5 * dt; e.x = this.w / 2 + Math.sin(e.ph * 0.5) * (this.w / 2 - 70); } else { e.y += e.vy * dt; if (e.k === 'zig') e.x += Math.cos(e.ph * 1.6) * 120 * dt; }
          e.fc -= dt; if (e.fc <= 0 && e.y > 0 && e.y < this.h * 0.6 && (e.k === 'tank' || e.k === 'mother')) {
            e.fc = e.k === 'mother' ? 0.9 : rand(1.5, 2.4);
            if (e.k === 'mother') [-0.5, 0, 0.5].forEach(a => this.eb.push({ x: e.x, y: e.y + 30, vx: Math.sin(a) * 140, vy: Math.cos(a) * 140 })); else { const dx = this.sx - e.x, dy = this.sy - e.y, d = Math.hypot(dx, dy) || 1; this.eb.push({ x: e.x, y: e.y + 16, vx: dx / d * 170, vy: dy / d * 170 }); }
          }
          for (let j = this.bul.length - 1; j >= 0; j--) { const b = this.bul[j]; if (Math.abs(b.x - e.x) < e.r + 3 && Math.abs(b.y - e.y) < e.r + 4) { this.bul.splice(j, 1); e.hp--; e.hit = 0.08; } }
          if (e.hp <= 0) {
            this.en.splice(i, 1); this.score += e.pts; this.kills++; this.best = Math.max(this.best, this.score); sfx(e.k === 'mother' ? 90 : 260, e.k === 'mother' ? 0.4 : 0.1, 0.05, 'sawtooth'); if (e.k === 'mother') { this.shake = 0.6; this.pw.push({ x: e.x, y: e.y, k: 'gun' }, { x: e.x - 30, y: e.y, k: 'life' }); }
            else if (this.kills % 9 === 0) this.pw.push({ x: e.x, y: e.y, k: this.kills % 18 === 0 ? 'life' : 'gun' }); this.floats.push({ t: '+' + e.pts, x: e.x, y: e.y, age: 0, c: 'good' }); continue;
          }
          if (e.y > this.h + 40) { this.en.splice(i, 1); continue; }
          if (this.inv <= 0 && Math.hypot(e.x - this.sx, e.y - this.sy) < e.r + 12) { this.en.splice(i, 1); this.hit(); if (this.state === 'dead') return; }
        }
        for (let i = this.eb.length - 1; i >= 0; i--) { const b = this.eb[i]; if (this.inv <= 0 && Math.hypot(b.x - this.sx, b.y - this.sy) < 13) { this.eb.splice(i, 1); this.hit(); if (this.state === 'dead') return; } }
        for (let i = this.pw.length - 1; i >= 0; i--) { const p = this.pw[i]; p.y += 80 * dt; if (Math.hypot(p.x - this.sx, p.y - this.sy) < 24) { this.pw.splice(i, 1); if (p.k === 'gun') { this.gun = Math.min(3, this.gun + 1); this.floats.push({ t: 'GUN UP', x: this.sx, y: this.sy - 30, age: 0, c: 'good' }); } else { this.lives = Math.min(5, this.lives + 1); this.floats.push({ t: '+1 LIFE', x: this.sx, y: this.sy - 30, age: 0, c: 'good' }); } sfx(900, 0.15, 0.06); } else if (p.y > this.h + 20) this.pw.splice(i, 1); }
      },
      hit() { this.lives--; this.inv = 1.5; this.gun = Math.max(1, this.gun - 1); this.flash = 0.4; this.shake = 0.5; sfx(130, 0.3, 0.07, 'sawtooth'); buzz(50); if (this.lives <= 0) this.finish(); },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, sk = SK;
        drawBg(c, w, h);
        c.fillStyle = sk.fg; this.stars.forEach(s => { const y = ((s.y * h + this.t * s.s) % h); c.globalAlpha = 0.35; c.fillRect(s.x * w, y, s.r, s.r * 1.6); c.globalAlpha = 1; });
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 4, rand(-1, 1) * this.shake * 4);
        this.pw.forEach(p => { dot(c, p.x, p.y, 11, p.k === 'gun' ? sk.pal[3] : sk.bad, { lw: sk.lw ? 1.5 : 0 }); txt(c, p.k === 'gun' ? 'G' : '+', p.x, p.y + 1, 12, onC(p.k === 'gun' ? sk.pal[3] : sk.bad), 'center'); });
        this.en.forEach(e => {
          const f = e.hit > 0 ? '#ffffff' : e.k === 'grunt' ? sk.pal[1] : e.k === 'zig' ? sk.pal[2] : e.k === 'tank' ? sk.pal[3] : sk.bad;
          if (e.k === 'grunt') { c.fillStyle = f; c.beginPath(); c.moveTo(e.x, e.y + e.r); c.lineTo(e.x - e.r, e.y - e.r * 0.7); c.lineTo(e.x + e.r, e.y - e.r * 0.7); c.closePath(); c.fill(); if (sk.lw) { c.lineWidth = Math.min(2, sk.lw); c.strokeStyle = sk.line; c.stroke(); } }
          else if (e.k === 'zig') { dot(c, e.x, e.y, e.r, f); c.fillStyle = sk.bg[0]; c.fillRect(e.x - e.r, e.y - 3, e.r * 2, 5); }
          else { box(c, e.x - e.r, e.y - e.r * 0.8, e.r * 2, e.r * 1.6, { fill: f, r: Math.min(sk.r, 10), hard: 0, soft: 0, lw: sk.lw ? Math.min(2, sk.lw) : 0 }); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(e.x - e.r * 0.5, e.y - 3, e.r, e.r * 0.3); if (e.k === 'mother') { c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(e.x - e.r, e.y - e.r - 12, e.r * 2, 6); c.fillStyle = sk.pal[2]; c.fillRect(e.x - e.r, e.y - e.r - 12, e.r * 2 * e.hp / 38, 6); } }
        });
        this.eb.forEach(b => dot(c, b.x, b.y, 5, sk.bad, { lw: 0 }));
        c.fillStyle = sk.fg; this.bul.forEach(b => { c.fillRect(b.x - 2, b.y - 8, 4, 14); });
        if (!(this.inv > 0 && Math.floor(this.t * 16) % 2)) {
          const x = this.sx, y = this.sy; c.fillStyle = sk.pal[0]; c.beginPath(); c.moveTo(x, y - 22); c.lineTo(x + 18, y + 16); c.lineTo(x, y + 8); c.lineTo(x - 18, y + 16); c.closePath(); c.fill(); if (sk.lw) { c.lineWidth = Math.min(2, sk.lw); c.strokeStyle = sk.line; c.stroke(); }
          dot(c, x, y - 2, 5, sk.bg[0], { lw: 0 }); c.fillStyle = sk.pal[3]; c.beginPath(); c.moveTo(x - 6, y + 12); c.lineTo(x, y + 12 + 8 + Math.random() * 8); c.lineTo(x + 6, y + 12); c.fill();
        }
        c.restore();
        drawFloats(c, this); hud(c, this, 'SCORE', this.lives, 5); txt(c, 'GUN ' + this.gun, w - 14, 46, 11, sk.dim, 'right', MONO);
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

