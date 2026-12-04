  /* ===== stage 4d: turret line, road rush, type rush, pairs ===== */

  /* --- Turret Line (tower defense) --- */
  function makeTDOld(sk) {
    const PATH = [[0.1, -0.02], [0.1, 0.2], [0.86, 0.2], [0.86, 0.42], [0.14, 0.42], [0.14, 0.64], [0.86, 0.64], [0.86, 0.86], [0.5, 0.86], [0.5, 1.02]];
    const PADS = []; [0.31, 0.53, 0.75].forEach(y => [0.3, 0.5, 0.7].forEach(x => PADS.push([x, y])));
    return Object.assign({
      sk, hold: true, title: 'Turret Line', how: 'Tap a spot to build a turret. Tap a turret to upgrade it.',
      state: 'ready', score: 0, best: 0, lives: 10, dead: 0, shake: 0, flash: 0, floats: [], pts: [], segL: [], total: 0, pads: [], en: [], bl: [], coins: 100, wave: 0, toSpawn: 0, spT: 0, brk: 2, sel: -1, t: 0, kills: 0,
      geom() {
        const w = this.w, h = this.h; this.top = 54; this.fh = h - 70; this.pts = PATH.map(p => [p[0] * w, this.top + p[1] * this.fh]); this.segL = []; this.total = 0;
        for (let i = 1; i < this.pts.length; i++) { const d = Math.hypot(this.pts[i][0] - this.pts[i - 1][0], this.pts[i][1] - this.pts[i - 1][1]); this.segL.push(d); this.total += d; }
        const old = this.pads; this.pads = PADS.map((p, i) => ({ x: p[0] * w, y: this.top + p[1] * this.fh, lv: old[i] ? old[i].lv : 0, cd: 0, ang: -1.57 }));
      },
      layout() { this.geom(); },
      at(d) { let i = 0; while (i < this.segL.length - 1 && d > this.segL[i]) { d -= this.segL[i]; i++; } const a = this.pts[i], b = this.pts[i + 1], k = clamp(d / this.segL[i], 0, 1); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; },
      reset() { this.pads = []; this.geom(); this.pads.forEach(p => p.lv = 0); this.en = []; this.bl = []; this.coins = 100; this.wave = 0; this.toSpawn = 0; this.brk = 2.5; this.lives = 10; this.score = 0; this.sel = -1; this.t = 0; this.kills = 0; this.floats = []; this.state = 'ready'; },
      enter() { this.reset(); },
      cost(p) { return p.lv === 0 ? 40 : p.lv === 1 ? 70 : p.lv === 2 ? 120 : 0; },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          if (this.kick()) return; const q = ptrPos(cv, e); let hit = -1; this.pads.forEach((p, i) => { if (Math.hypot(p.x - q[0], p.y - q[1]) < 30) hit = i; }); if (hit < 0) { this.sel = -1; return; }
          const p = this.pads[hit]; this.sel = hit; const c = this.cost(p); if (p.lv >= 3) { this.floats.push({ t: 'MAX', x: p.x, y: p.y - 24, age: 0, c: 'good' }); return; }
          if (this.coins >= c) { this.coins -= c; p.lv++; sfx(520 + p.lv * 80, 0.1, 0.05); buzz(10); } else { this.floats.push({ t: 'need ' + c, x: p.x, y: p.y - 24, age: 0, c: 'bad' }); sfx(150, 0.08, 0.04, 'square'); }
        });
      },
      stat(p) { return { range: 70 + p.lv * 22, dmg: [0, 1, 1.9, 3.2][p.lv], rate: [0, 0.7, 0.5, 0.36][p.lv] }; },
      tick(dt) {
        this.decay(dt); if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        this.t += dt;
        if (this.toSpawn > 0) { this.spT -= dt; if (this.spT <= 0) { this.spT = Math.max(0.35, 0.85 - this.wave * 0.03); this.toSpawn--; const r = Math.random(), k = this.wave > 2 && r < 0.2 ? 'tank' : this.wave > 1 && r < 0.5 ? 'fast' : 'norm'; const hp = (k === 'tank' ? 5 : k === 'fast' ? 1.5 : 2.5) * (1 + this.wave * 0.28); this.en.push({ d: 0, hp, mhp: hp, k, sp: (k === 'fast' ? 85 : k === 'tank' ? 36 : 52) * (this.w / 340), slow: 0 }); } }
        else if (!this.en.length) { this.brk -= dt; if (this.brk <= 0) { this.wave++; this.toSpawn = 5 + this.wave * 2; this.spT = 0; this.brk = 3; this.floats.push({ t: 'WAVE ' + this.wave, x: this.w / 2, y: this.h * 0.45, age: 0, c: 'good' }); this.coins += 25; sfx(440, 0.15, 0.05); } }
        for (let i = this.en.length - 1; i >= 0; i--) { const e = this.en[i]; e.d += e.sp * dt; if (e.d >= this.total) { this.en.splice(i, 1); this.lives--; this.flash = 0.35; this.shake = 0.4; sfx(150, 0.25, 0.06, 'sawtooth'); buzz(40); if (this.lives <= 0) { this.finish(); return; } } }
        this.pads.forEach(p => {
          if (p.lv <= 0) return; p.cd -= dt; const st = this.stat(p); let tg = null, bd = -1;
          this.en.forEach(e => { const q = this.at(e.d), d = Math.hypot(q[0] - p.x, q[1] - p.y); if (d < st.range && e.d > bd) { bd = e.d; tg = e; } });
          if (tg) { const q = this.at(tg.d); p.ang = Math.atan2(q[1] - p.y, q[0] - p.x); if (p.cd <= 0) { p.cd = st.rate; this.bl.push({ x: p.x, y: p.y, t: tg, dmg: st.dmg }); if (Math.random() < 0.4) sfx(700, 0.02, 0.012, 'square'); } }
        });
        for (let i = this.bl.length - 1; i >= 0; i--) {
          const b = this.bl[i]; if (b.t.hp <= 0 || this.en.indexOf(b.t) < 0) { this.bl.splice(i, 1); continue; } const q = this.at(b.t.d), dx = q[0] - b.x, dy = q[1] - b.y, d = Math.hypot(dx, dy), s = 420 * dt;
          if (d <= s + 4) { b.t.hp -= b.dmg; this.bl.splice(i, 1); if (b.t.hp <= 0) { const k = this.en.indexOf(b.t); if (k >= 0) this.en.splice(k, 1); this.coins += 7 + this.wave; this.kills++; this.score = this.kills * 10 + this.wave * 50; this.best = Math.max(this.best, this.score); this.floats.push({ t: '+' + (7 + this.wave), x: q[0], y: q[1] - 10, age: 0, c: 'good' }); sfx(300, 0.05, 0.04); } } else { b.x += dx / d * s; b.y += dy / d * s; }
        }
      },
      draw() {
        const c = this.ctx, w = this.w, sk = SK;
        drawBg(c, w, this.h);
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 4, rand(-1, 1) * this.shake * 4);
        c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath(); this.pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.strokeStyle = sk.line; c.lineWidth = 34 + (sk.lw ? sk.lw * 2 : 0); c.stroke(); c.strokeStyle = sk.panel; c.lineWidth = 30; c.stroke();
        c.setLineDash([2, 12]); c.strokeStyle = sk.dim; c.lineWidth = 2; c.stroke(); c.setLineDash([]);
        const base = this.pts[this.pts.length - 2]; box(c, base[0] - 22, base[1] + 6, 44, 28, { fill: sk.good, r: Math.min(sk.r, 8), hard: 0, soft: 0, lw: sk.lw ? Math.min(2, sk.lw) : 0 }); txt(c, 'BASE', base[0], base[1] + 20, 11, onC(sk.good), 'center', MONO);
        this.pads.forEach((p, i) => {
          if (this.sel === i) { c.beginPath(); c.arc(p.x, p.y, this.stat(p.lv ? p : { lv: 1 }).range, 0, TAU); c.fillStyle = 'rgba(255,255,255,.14)'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = sk.fg; c.globalAlpha = 0.5; c.stroke(); c.globalAlpha = 1; }
          dot(c, p.x, p.y, 22, p.lv ? sk.pal[2] : sk.panel, { lw: sk.lw ? Math.max(1.5, sk.lw * 0.7) : 0 });
          if (p.lv) { c.save(); c.translate(p.x, p.y); c.rotate(p.ang); c.fillStyle = sk.pal[0]; c.fillRect(2, -4 - p.lv, 22 + p.lv * 3, 8 + p.lv * 2); c.restore(); dot(c, p.x, p.y, 11, sk.pal[1], { lw: sk.lw ? 1.5 : 0 }); for (let k = 0; k < p.lv; k++) dot(c, p.x - 8 + k * 8, p.y + 15, 2.6, sk.fg, { lw: 0 }); }
          else { txt(c, '+', p.x, p.y, 22, sk.dim, 'center'); }
        });
        this.en.forEach(e => { const q = this.at(e.d), r = e.k === 'tank' ? 13 : e.k === 'fast' ? 8 : 10; dot(c, q[0], q[1], r, e.k === 'tank' ? sk.pal[3] : e.k === 'fast' ? sk.pal[1] : sk.bad, { lw: sk.lw ? 1.5 : 0 }); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(q[0] - 12, q[1] - r - 7, 24, 4); c.fillStyle = sk.good; c.fillRect(q[0] - 12, q[1] - r - 7, 24 * clamp(e.hp / e.mhp, 0, 1), 4); });
        this.bl.forEach(b => dot(c, b.x, b.y, 3.5, sk.fg, { lw: 0 }));
        c.restore();
        txt(c, 'COINS ' + this.coins, 14, 22, 14, sk.fg, 'left', MONO); txt(c, 'WAVE ' + this.wave, w / 2, 22, 14, sk.fg, 'center', MONO);
        for (let i = 0; i < 10; i++) dot(c, w - 10 - i * 11, 22, 4, i < this.lives ? sk.good : sk.dim, { lw: 0 });
        if (this.state === 'run' && !this.en.length && this.toSpawn <= 0) txt(c, 'next wave in ' + Math.ceil(Math.max(0, this.brk)), w / 2, 42, 11, sk.dim, 'center', MONO);
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

