  /* ===== Spiral Drop: bounce a ball down a spinning tower (inspired by helix-tower games) ===== */
  function makeHelix(sk) {
    const KEY = 'spiraldrop', NS = 12, SEG = TAU / NS, GAP = 120;
    const PAL = [['#ff6fa3', '#ffd166'], ['#5ec8ff', '#b28dff'], ['#7be495', '#ffe066'], ['#ff9f5a', '#ff5f7e'], ['#9b8cff', '#5ef0d6']];
    return Object.assign({
      sk, hold: true, title: 'Spiral Drop', how: 'Drag left and right to spin the tower. Fall through the gaps, avoid the red. Fall 3 floors in a row to smash through.', fsAspect: 0.6,
      state: 'ready', score: 0, best: QG.load(KEY, 0), dead: 0, shake: 0, flash: 0, floats: [],
      lvl: 1, rot: 0, plats: [], by: 0, vy: 0, cam: 0, combo: 0, splats: [], bits: [], px: null, squash: 0, done: false,
      geom() { this.cx = this.w / 2; this.Rx = Math.min(this.w * 0.4, 170); this.Ry = this.Rx * 0.32; this.ri = this.Rx * 0.26; this.th = 16; this.br = Math.min(14, this.Rx * 0.09); },
      layout() { this.geom(); },
      reset() { this.geom(); this.score = 0; this.lvl = 1; this.floats = []; this.build(); this.state = 'ready'; },
      enter() { if (this.state !== 'run') this.reset(); },
      build() {
        const L = this.lvl, n = 14 + L * 2; this.plats = []; this.rot = 0; this.combo = 0; this.splats = []; this.bits = []; this.done = false;
        this.col = PAL[(L - 1) % PAL.length];
        for (let i = 0; i < n; i++) {
          const segs = new Array(NS).fill(1), g0 = (Math.random() * NS) | 0, gl = i === 0 ? 2 : 1 + ((Math.random() * (L > 3 ? 2 : 3)) | 0);
          for (let k = 0; k < gl; k++) segs[(g0 + k) % NS] = 0;
          if (i > 0) { const nr = Math.min(1 + Math.floor(L / 2) + (Math.random() < 0.4 ? 1 : 0), 6); for (let k = 0; k < nr; k++) { const s = (Math.random() * NS) | 0; if (segs[s] === 1) segs[s] = 2; } }
          if (i === 0) { for (let k = 0; k < NS; k++) if (segs[k] === 2) segs[k] = 1; this.rot = Math.PI / 2 - (g0 + NS / 2) * SEG; }
          this.plats.push({ y: 300 + i * GAP, segs, gone: false, fade: 0 });
        }
        this.plats.push({ y: 300 + n * GAP, segs: new Array(NS).fill(3), gone: false, fade: 0, fin: true });
        this.by = 200; this.vy = 0; this.cam = 200 - this.h * 0.34;
      },
      segAt(p) { return Math.floor(QG.nrm(Math.PI / 2 - this.rot) / SEG) % NS; },
      bind(cv) {
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; this.px = ptrPos(cv, e)[0]; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
        cv.addEventListener('pointermove', e => { if (this.px == null) return; const x = ptrPos(cv, e)[0]; this.rot += (x - this.px) * 0.013; this.px = x; });
        ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { this.px = null; }));
      },
      key(e) { if (e.type !== 'keydown') return false; if (e.code === 'Space') { this.kick(); return true; } if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { this.kh = e.code === 'ArrowLeft' ? -1 : 1; this.khT = 0.12; return true; } return false; },
      tick(dt) {
        this.decay(dt); QG.stepParts(this.bits, dt, 1200);
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') { this.rot += dt * 0.6; return; }
        if (this.khT > 0) { this.khT -= dt; this.rot += this.kh * 4.5 * dt; }
        this.squash = Math.max(0, this.squash - dt * 5);
        const prev = this.by; this.vy = Math.min(this.vy + 1900 * dt, 1200); this.by += this.vy * dt;
        for (const p of this.plats) {
          if (p.gone || !(prev + this.br <= p.y && this.by + this.br >= p.y)) continue;
          const s = p.segs[this.segAt()];
          if (p.fin) { this.by = p.y - this.br; this.vy = -500; if (!this.done) { this.done = true; this.score += 10; this.floats.push({ t: 'LEVEL ' + this.lvl + ' CLEAR', x: this.cx, y: this.by - this.cam - 40, age: 0, c: 'good' }); JING('win'); setTimeout(() => { if (this.state === 'run') { this.lvl++; this.build(); } }, 900); } break; }
          if (s === 0) { p.gone = true; p.fade = 1; this.combo++; this.score += Math.min(this.combo, 4); if (this.combo > 1) this.floats.push({ t: '+' + this.combo, x: this.cx + 40, y: p.y - this.cam, age: 0, c: 'good' }); sfx(300 + this.combo * 60, 0.05, 0.03, 'sine'); continue; }
          if (this.combo >= 3) { p.gone = true; p.fade = 1; this.score += 5; this.shake = 0.5; this.floats.push({ t: 'SMASH', x: this.cx, y: p.y - this.cam - 20, age: 0, c: 'good' }); for (let k = 0; k < 30; k++) QG.parts(this.bits, this.cx + rand(-this.Rx, this.Rx), p.y - this.cam, 1, this.col, 500, 0.9); sfx(120, 0.2, 0.08, 'sawtooth'); buzz(30); this.combo = 0; this.vy = -380; break; }
          if (s === 2) { this.by = p.y - this.br; this.shake = 0.8; this.flash = 0.4; sfx(90, 0.4, 0.08, 'sawtooth'); buzz(80); QG.over(this, KEY); this.msg = 'Splat.'; return; }
          this.by = p.y - this.br; this.vy = -640; this.combo = 0; this.squash = 1; sfx(220, 0.05, 0.05, 'triangle');
          this.splats.push({ p, a: QG.nrm(Math.PI / 2 - this.rot) + rand(-0.08, 0.08), s: rand(0.7, 1.1) }); if (this.splats.length > 30) this.splats.shift();
          break;
        }
        this.plats.forEach(p => { if (p.gone && p.fade > 0) p.fade = Math.max(0, p.fade - dt * 2.5); });
        const target = this.by - this.h * 0.34; if (target > this.cam) this.cam += (target - this.cam) * Math.min(1, dt * 10);
      },
      ring(c, p, y, front, fade) {
        const cx = this.cx, Rx = this.Rx, Ry = this.Ry, ri = this.ri, th = this.th, ry = ri * Ry / Rx;
        for (let i = 0; i < NS; i++) {
          const s = p.segs[i]; if (!s) continue;
          const a0 = i * SEG + this.rot, a1 = a0 + SEG, mid = QG.nrm((a0 + a1) / 2), isF = Math.sin(mid) > 0;
          if (isF !== front) continue;
          const col = s === 2 ? '#ff3b3b' : s === 3 ? '#ffffff' : this.col[i % 2 ? 1 : 0], dk = s === 2 ? '#a51d1d' : s === 3 ? '#c9c9d6' : 'rgba(0,0,0,.28)';
          const yy = y + (fade != null ? (1 - fade) * 140 : 0);
          c.globalAlpha = fade != null ? fade : 1;
          if (isF) { c.fillStyle = s === 1 ? this.col[i % 2 ? 1 : 0] : col; c.beginPath(); for (let k = 0; k <= 6; k++) { const a = a0 + (a1 - a0) * k / 6; c.lineTo(cx + Math.cos(a) * Rx, yy + Math.sin(a) * Ry); } for (let k = 6; k >= 0; k--) { const a = a0 + (a1 - a0) * k / 6; c.lineTo(cx + Math.cos(a) * Rx, yy + th + Math.sin(a) * Ry); } c.fill(); c.fillStyle = dk; c.fill(); }
          c.fillStyle = col; c.beginPath();
          for (let k = 0; k <= 6; k++) { const a = a0 + (a1 - a0) * k / 6; c.lineTo(cx + Math.cos(a) * Rx, yy + Math.sin(a) * Ry); }
          for (let k = 6; k >= 0; k--) { const a = a0 + (a1 - a0) * k / 6; c.lineTo(cx + Math.cos(a) * ri, yy + Math.sin(a) * ry); }
          c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.stroke();
          if (s === 3) { c.fillStyle = '#222'; for (let k = 0; k < 3; k++) { const a = a0 + (a1 - a0) * (k + 0.5) / 3; if ((i + k) % 2) { c.beginPath(); c.arc(cx + Math.cos(a) * (Rx + ri) / 2, yy + Math.sin(a) * (Ry + ry) / 2, 3, 0, TAU); c.fill(); } } }
          c.globalAlpha = 1;
        }
        this.splats.forEach(sp => { if (sp.p !== p) return; const a = sp.a + this.rot; if ((Math.sin(QG.nrm(a)) > 0) !== front) return; const r = (Rx + ri) / 2 * 1.02; c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(cx + Math.cos(a) * r, y + Math.sin(a) * (Ry + ry) / 2, 9 * sp.s, 4 * sp.s, 0, 0, TAU); c.fill(); });
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, cx = this.cx, cam = this.cam;
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 6, rand(-1, 1) * this.shake * 6);
        const vis = this.plats.filter(p => p.y - cam > -60 && p.y - cam < h + 60 && (!p.gone || p.fade > 0));
        vis.forEach(p => this.ring(c, p, p.y - cam, false, p.gone ? p.fade : null));
        const pg = c.createLinearGradient(cx - this.ri, 0, cx + this.ri, 0); pg.addColorStop(0, '#d9d2ff'); pg.addColorStop(0.45, '#ffffff'); pg.addColorStop(1, '#a99fe0');
        c.fillStyle = pg; c.fillRect(cx - this.ri * 0.92, 0, this.ri * 1.84, h);
        vis.forEach(p => this.ring(c, p, p.y - cam, true, p.gone ? p.fade : null));
        const bx = cx, byy = this.by - cam, sq = this.squash;
        c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(bx, byy + this.br, this.br, this.br * 0.3, 0, 0, TAU); c.fill();
        if (this.combo >= 3) { c.fillStyle = 'rgba(255,120,60,.4)'; c.beginPath(); c.ellipse(bx, byy - this.br * 1.4, this.br * 0.9, this.br * 2, 0, 0, TAU); c.fill(); }
        c.fillStyle = this.combo >= 3 ? '#ff7a3c' : '#ff3d7f'; c.beginPath(); c.ellipse(bx, byy + sq * 3, this.br * (1 + sq * 0.25), this.br * (1 - sq * 0.25), 0, 0, TAU); c.fill();
        c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(bx - this.br * 0.35, byy - this.br * 0.35, this.br * 0.3, 0, TAU); c.fill();
        QG.drawParts(c, this.bits); drawFloats(c, this); c.restore();
        const tot = this.plats.length - 1, passed = this.plats.filter(p => p.gone || p.y < this.by).length, bw = Math.min(220, w - 120);
        QG.rr(c, w / 2 - bw / 2, 20, bw, 10, 5); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(); QG.rr(c, w / 2 - bw / 2, 20, bw * Math.min(1, passed / tot), 10, 5); c.fillStyle = this.col[0]; c.fill();
        QG.T(c, String(this.lvl), w / 2 - bw / 2 - 16, 25, QG.F(14, '"Baloo 2",sans-serif', 800), '#3d2f6b'); QG.T(c, String(this.lvl + 1), w / 2 + bw / 2 + 16, 25, QG.F(14, '"Baloo 2",sans-serif', 800), '#3d2f6b');
        QG.T(c, String(this.score), w / 2, 62, QG.F(40, '"Baloo 2",sans-serif', 800), '#3d2f6b');
        txt(c, 'BEST ' + this.best, w - 12, h - 14, 11, '#6b5fa8', 'right', MONO);
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }
  skin('spiral', { bg: ['#fde2ff', '#c7d8ff'], pat: 'none', fg: '#3d2f6b', dim: '#6b5fa8', panel: '#ffffff', pfg: '#3d2f6b', line: '#3d2f6b', lw: 0, r: 22, soft: 18, shc: 'rgba(90,60,160,.25)', pal: ['#ff3d7f', '#5ec8ff', '#ffd166', '#7be495'], good: '#2fb36b', bad: '#ff3b3b', font: '"Baloo 2","Fredoka",sans-serif', fw: 800, fs: 1, mono: '"Baloo 2",sans-serif', mw: 600, ms: 1, veil: 'rgba(253,226,255,.7)', vfg: '#3d2f6b', slide: 'linear-gradient(180deg,#fde2ff,#c7d8ff)', sbgc: '#e3dcff', sfg: '#3d2f6b', sdim: '#6b5fa8', stag: '#ff3d7f', tsize: 30, tfw: 800, tls: '0', frame: '' });
  NEW_SLIDES.push(mk(makeHelix(SKINS.spiral), 'Spiral Drop', SKINS.spiral, 'A bouncy ball, a spinning candy tower. Twist it so the ball drops through the gaps. Don\'t land on red. Fall three floors in a row and you smash straight through the next one.', '#helix #satisfying #hypercasual', 19.8e9, 2.7e9, 3.6e9, 'helix'));

