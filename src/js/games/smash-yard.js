  /* ===== Smash Yard: throw heavy balls at towers of glass, wood, stone and TNT; clear the platform (inspired by physics smashing games) ===== */
  function makeSmashYard(sk) {
    const KEY = 'smashyard', WW = 290, GR = 900;
    const MAT = { glass: { hp: 5, m: 0.6, c: ['rgba(150,220,255,.55)', '#bfefff'], sh: ['#d8f6ff', '#9fdcff', '#ffffff'] }, wood: { hp: 16, m: 1, c: ['#c98a4b', '#e2b27a'], sh: ['#c98a4b', '#8a5528', '#e2b27a'] }, stone: { hp: 45, m: 2.6, c: ['#8d939c', '#b5bbc4'], sh: ['#8d939c', '#6a707a', '#c4c9d0'] }, tnt: { hp: 3, m: 0.8, c: ['#e8463c', '#ff8a7a'], sh: ['#e8463c', '#ffd23f', '#333'] } };
    function build(lvl, WH) {
      const R = mulberry(lvl * 2654435 + 7), ri = (a, b) => a + Math.floor(R() * (b - a + 1)), B = [];
      const pw = Math.min(230, 160 + lvl * 6), px0 = Math.round((WW - pw) / 2 + 22), py = WH * 0.7;
      const add = (x, y, w, h, mat) => B.push({ x, y, hw: w / 2, hh: h / 2, vx: 0, vy: 0, mat, hp: MAT[mat].hp, im: 1 / (MAT[mat].m * w * h / 900) });
      const mats = lvl < 3 ? ['glass', 'wood'] : lvl < 6 ? ['glass', 'wood', 'wood', 'stone'] : ['glass', 'wood', 'stone', 'stone'];
      let x = px0 + 14; const end = px0 + pw - 10;
      while (x < end - 30) {
        const t = ri(0, lvl < 2 ? 1 : 3), m = () => mats[ri(0, mats.length - 1)];
        if (t === 0) { const bw = ri(26, 36), n = ri(3, Math.min(4 + lvl, 9)); let y = py; for (let i = 0; i < n; i++) { const bh = ri(22, 32); add(x + bw / 2, y - bh / 2, bw, bh, m()); y -= bh; } x += bw + ri(6, 14); }
        else if (t === 1) { const bw = 24, n = ri(3, 4); if (x + n * bw > end) { x = end; break; } let y = py; for (let r = 0; r < n; r++) { for (let k = 0; k < n - r; k++) add(x + r * bw / 2 + k * bw + bw / 2, y - 12, bw - 1, 24, m()); y -= 24; } x += n * bw + ri(6, 12); }
        else if (t === 2) { const span = ri(60, 90); if (x + span > end) { x = end; break; } const ph = ri(44, 64), mm = m(); add(x + 7, py - ph / 2, 14, ph, mm); add(x + span - 7, py - ph / 2, 14, ph, mm); add(x + span / 2, py - ph - 7, span + 6, 14, m()); add(x + span / 2, py - 12, 22, 24, 'tnt'); add(x + span / 2, py - ph - 14 - 15, 26, 30, m()); x += span + ri(6, 12); }
        else { const bw = 40; if (x + bw > end) { x = end; break; } let y = py; for (let i = 0; i < ri(2, 4); i++) { add(x + bw / 2, y - 9, bw, 18, 'glass'); add(x + bw / 2, y - 18 - 14, 18, 28, m()); y -= 46; } x += bw + ri(6, 12); }
      }
      if (lvl > 1 && R() < 0.6) { const b = B[ri(0, B.length - 1)]; b.mat = 'tnt'; b.hp = MAT.tnt.hp; }
      return { B, px0, pw, py, balls: Math.max(4, Math.ceil(B.length / 2.6) + 2 - Math.floor(lvl / 5)) };
    }
    return Object.assign({
      sk, hold: true, fsAspect: 0.66, title: 'Smash Yard', how: 'Drag to aim, let go to throw. Smash the blocks or knock them off the platform before you run out of balls. TNT goes boom.',
      state: 'ready', score: 0, best: QG.load(KEY + '_best', 0), dead: 0, shake: 0, flash: 0, floats: [],
      lvl: QG.load(KEY, 1), L: null, B: [], balls: [], left: 0, shards: [], aim: null, settle: 0, end: 0, booms: [], cd: 0, broke: 0,
      geom() { this.sc = this.w / WW; this.WH = this.h / this.sc; },
      layout() { const o = this.WH; this.geom(); if (this.L && Math.abs(o - this.WH) > 1) this.load(); },
      load() { this.geom(); this.L = build(this.lvl, this.WH); this.B = this.L.B; this.balls = []; this.left = this.L.balls; this.shards = []; this.settle = 0; this.end = 0; this.booms = []; this.broke = 0; this.total = this.B.length; this.score = this.lvl; },
      reset() { this.load(); this.state = 'ready'; },
      enter() { if (this.state !== 'run') this.reset(); },
      origin() { return [14, this.WH * 0.56]; },
      vel(T) { const O = this.origin(), d = Math.hypot(T[0] - O[0], T[1] - O[1]), tf = 0.3 + d / 1300; return [(T[0] - O[0]) / tf, (T[1] - O[1]) / tf - 0.5 * GR * tf]; },
      throwAt(T) { if (this.left <= 0 || this.cd > 0 || this.end) return; const O = this.origin(), v = this.vel(T); this.balls.push({ x: O[0], y: O[1], vx: v[0] * 1.0, vy: v[1], r: 13, im: 1 / 10, t: 0 }); this.left--; this.cd = 0.3; this.settle = 0; sfx(240, 0.08, 0.05, 'triangle'); },
      W2(p) { return [p[0] / this.sc, p[1] / this.sc]; },
      bind(cv) {
        cv.addEventListener('pointerdown', e => { if (this.state === 'dead') { if (this.dead > 0.6) { this.load(); this.state = 'run'; } return; } if (this.kick()) return; this.aim = this.W2(ptrPos(cv, e)); });
        cv.addEventListener('pointermove', e => { if (this.aim) this.aim = this.W2(ptrPos(cv, e)); });
        cv.addEventListener('pointerup', e => { if (!this.aim) return; const T = this.W2(ptrPos(cv, e)); this.aim = null; if (this.state === 'run') this.throwAt(T); });
        cv.addEventListener('pointercancel', () => { this.aim = null; });
      },
      key(e) { if (e.type !== 'keydown') return false; if (e.code === 'KeyR' && this.state === 'run') { this.load(); return true; } if (e.code === 'Space' || e.code === 'Enter') { if (this.state === 'dead') { if (this.dead > 0.6) { this.load(); this.state = 'run'; } } else this.kick(); return true; } return false; },
      hurt2(b, dmg) { if (b.dead || dmg <= 0) return; b.hp -= dmg; b.hitT = 0.15; if (b.hp <= 0) this.shatter(b); },
      shatter(b) {
        if (b.dead) return; b.dead = true; this.broke++; const M = MAT[b.mat], n = Math.min(26, 6 + Math.floor(b.hw * b.hh / 40));
        for (let i = 0; i < n; i++) this.shards.push({ x: b.x + rand(-b.hw, b.hw), y: b.y + rand(-b.hh, b.hh), vx: b.vx * 0.5 + rand(-220, 220), vy: b.vy * 0.5 + rand(-320, 60), a: rand(0, TAU), va: rand(-12, 12), s: rand(3, 8), t: 0, life: rand(0.7, 1.4), c: pick(M.sh) });
        if (b.mat === 'glass') { sfx(2400, 0.06, 0.03, 'square'); sfx(1700, 0.1, 0.025, 'triangle'); }
        else if (b.mat === 'wood') { sfx(220, 0.08, 0.06, 'sawtooth'); sfx(140, 0.1, 0.04, 'square'); }
        else if (b.mat === 'stone') { sfx(90, 0.18, 0.07, 'sawtooth'); }
        this.shake = Math.min(1, this.shake + 0.25); buzz(12);
        if (b.mat === 'tnt') this.boom(b.x, b.y);
      },
      boom(x, y) {
        this.booms.push({ x, y, t: 0 }); this.shake = 1; this.flash = 0.25; sfx(60, 0.5, 0.1, 'sawtooth'); sfx(120, 0.3, 0.08, 'square'); buzz(60);
        for (const b of this.B) { if (b.dead) continue; const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy) || 1; if (d < 120) { const k = 1 - d / 120; b.vx += dx / d * 900 * k; b.vy += dy / d * 900 * k - 200 * k; setTimeout(() => this.hurt2(b, 40 * k), 40); } }
        for (let i = 0; i < 30; i++) this.shards.push({ x, y, vx: rand(-500, 500), vy: rand(-600, 200), a: 0, va: rand(-10, 10), s: rand(4, 9), t: 0, life: rand(0.4, 0.9), c: pick(['#ffd23f', '#ff8a3d', '#e8463c', '#555']) });
      },
      step(h) {
        const L = this.L, B = this.B.filter(b => !b.dead), S = { x: L.px0 + L.pw / 2, y: L.py + 40, hw: L.pw / 2, hh: 40, vx: 0, vy: 0, im: 0, st: 1 };
        for (const b of B) { b.vy += GR * h; b.vx *= 0.9995; }
        for (const o of this.balls) o.vy += GR * h;
        const C = [];
        const all = B.concat([S]);
        for (let i = 0; i < B.length; i++) for (let j = i + 1; j < all.length; j++) {
          const a = B[i], b = all[j], dx = b.x - a.x, dy = b.y - a.y, px = a.hw + b.hw - Math.abs(dx), py = a.hh + b.hh - Math.abs(dy);
          if (px <= 0 || py <= 0) continue;
          let nx = 0, ny = 0, pen; if (px < py) { nx = dx < 0 ? -1 : 1; pen = px; } else { ny = dy < 0 ? -1 : 1; pen = py; }
          const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; C.push({ a, b, nx, ny, pen, v0: vn });
        }
        for (const o of this.balls) for (const b of all) {
          const qx = clamp(o.x, b.x - b.hw, b.x + b.hw), qy = clamp(o.y, b.y - b.hh, b.y + b.hh); let dx = o.x - qx, dy = o.y - qy, d = Math.hypot(dx, dy);
          if (d >= o.r) continue; let nx, ny, pen;
          if (d < 1e-6) { const ex = b.hw - Math.abs(o.x - b.x), ey = b.hh - Math.abs(o.y - b.y); if (ex < ey) { nx = o.x < b.x ? -1 : 1; ny = 0; pen = ex + o.r; } else { nx = 0; ny = o.y < b.y ? -1 : 1; pen = ey + o.r; } }
          else { nx = dx / d; ny = dy / d; pen = o.r - d; }
          /* normal from box (a) to ball (b) */
          C.push({ a: b, b: o, nx, ny, pen, v0: (o.vx - b.vx) * nx + (o.vy - b.vy) * ny, ball: 1 });
        }
        for (const k of C) { const sp = -k.v0; if (sp > 120) { const dmg = (sp - 120) * (k.ball ? 0.2 : 0.09); if (!k.a.st && !k.a.dead) this.hurt2(k.a, dmg * (k.a.mat === 'glass' ? 1.6 : 1)); if (!k.b.st && !k.ball && !k.b.dead) this.hurt2(k.b, dmg * (k.b.mat === 'glass' ? 1.6 : 1)); if (k.ball && sp > 300) sfx(160 + Math.random() * 80, 0.04, 0.03, 'square'); } }
        for (let it = 0; it < 6; it++) for (const k of C) {
          const a = k.a, b = k.b; if (a.dead || b.dead) continue; const ia = a.im, ib = b.im, sm = ia + ib; if (!sm) continue;
          const vn = (b.vx - a.vx) * k.nx + (b.vy - a.vy) * k.ny; if (vn >= 0) continue;
          const e = k.ball ? 0.25 : 0.02, j = -(1 + (it ? 0 : e)) * vn / sm;
          a.vx -= j * k.nx * ia; a.vy -= j * k.ny * ia; b.vx += j * k.nx * ib; b.vy += j * k.ny * ib;
          const tx = -k.ny, ty = k.nx, vt = (b.vx - a.vx) * tx + (b.vy - a.vy) * ty; let jt = -vt / sm; const mu = 0.6 * j; jt = clamp(jt, -mu, mu);
          a.vx -= jt * tx * ia; a.vy -= jt * ty * ia; b.vx += jt * tx * ib; b.vy += jt * ty * ib;
        }
        for (const b of B) { if (!b.dead) { b.x += b.vx * h; b.y += b.vy * h; } }
        for (const o of this.balls) { o.x += o.vx * h; o.y += o.vy * h; }
        for (const k of C) { const a = k.a, b = k.b; if (a.dead || b.dead) continue; const sm = a.im + b.im; if (!sm) continue; const corr = Math.max(0, k.pen - 0.4) * 0.5 / sm; a.x -= k.nx * corr * a.im; a.y -= k.ny * corr * a.im; b.x += k.nx * corr * b.im; b.y += k.ny * corr * b.im; }
      },
      tick(dt) {
        this.decay(dt); this.cd = Math.max(0, this.cd - dt); for (const q of this.booms) q.t += dt; this.booms = this.booms.filter(q => q.t < 0.5);
        for (const s of this.shards) { s.t += dt; s.vy += GR * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.a += s.va * dt; const L = this.L; if (L && s.y > L.py && s.y < L.py + 10 && s.x > L.px0 && s.x < L.px0 + L.pw && s.vy > 0) { s.vy *= -0.3; s.vx *= 0.7; s.y = L.py; } }
        this.shards = this.shards.filter(s => s.t < s.life);
        if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run' || !this.L) return;
        dt = Math.min(dt, 0.04); const n = 5; for (let i = 0; i < n; i++) this.step(dt / n);
        for (const b of this.B) if (!b.dead && b.y > this.WH + 80) { b.dead = true; b.fell = true; this.broke++; }
        for (const o of this.balls) o.t += dt; this.balls = this.balls.filter(o => o.t < 5 && o.y < this.WH + 60 && o.x < WW + 80 && o.x > -80);
        this.B = this.B.filter(b => !b.dead);
        const L = this.L, onPlat = this.B.filter(b => b.y < L.py + 4 && b.x > L.px0 - b.hw && b.x < L.px0 + L.pw + b.hw);
        const moving = this.B.some(b => Math.hypot(b.vx, b.vy) > 25) || this.balls.some(o => o.x < WW && o.y < this.WH);
        if (!this.end) {
          if (!onPlat.length && !this.balls.length) { this.end = 1; this.won = true; const bonus = this.left; this.floats.push({ t: 'CLEARED! +' + bonus, x: this.w / 2, y: this.h * 0.3, age: 0, c: 'good' }); JING('win'); }
          else if (this.left <= 0 && !moving) { this.settle += dt; if (this.settle > 1.2) { this.end = 1; this.won = false; } } else this.settle = 0;
        } else {
          this.end += dt;
          if (this.end > 1.4) { if (this.won) { this.lvl++; QG.save(KEY, this.lvl); this.best = Math.max(this.best, this.lvl); QG.save(KEY + '_best', this.best); this.load(); } else { this.state = 'dead'; this.dead = 0; this.msg = 'Out of balls.'; JING('over'); } }
        }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h; if (!this.L) return; const L = this.L, s = this.sc, F = z => QG.F(z, '"Anton","Oswald",sans-serif');
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 9, rand(-1, 1) * this.shake * 6);
        /* backdrop: warehouse yard */
        c.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 7; i++) c.fillRect(i * w / 6 - 10, 0, 6, h);
        c.fillStyle = '#2a2f3a'; c.fillRect(-this.ox, L.py * s + 80 * s, this.W, h);
        c.save(); c.scale(s, s);
        /* platform */
        const g = c.createLinearGradient(0, L.py, 0, L.py + 80); g.addColorStop(0, '#ffd23f'); g.addColorStop(0.08, '#3b4250'); g.addColorStop(1, '#262b35'); c.fillStyle = g; c.fillRect(L.px0, L.py, L.pw, 80);
        c.fillStyle = '#1b1f27'; for (let x = L.px0; x < L.px0 + L.pw; x += 20) { c.beginPath(); c.moveTo(x, L.py + 4); c.lineTo(x + 10, L.py + 4); c.lineTo(x + 4, L.py + 12); c.lineTo(x - 6, L.py + 12); c.fill(); }
        /* blocks */
        for (const b of this.B) {
          const M = MAT[b.mat], x = b.x - b.hw, y = b.y - b.hh, bw = b.hw * 2, bh = b.hh * 2, dmg = 1 - Math.max(0, b.hp) / M.hp;
          c.fillStyle = M.c[0]; c.fillRect(x, y, bw, bh);
          if (b.mat === 'glass') { c.strokeStyle = '#e6fbff'; c.lineWidth = 1.5; c.strokeRect(x + 0.75, y + 0.75, bw - 1.5, bh - 1.5); c.strokeStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.moveTo(x + bw * 0.2, y + bh * 0.8); c.lineTo(x + bw * 0.5, y + bh * 0.2); c.stroke(); }
          else if (b.mat === 'wood') { c.fillStyle = M.c[1]; c.fillRect(x + 2, y + 2, bw - 4, bh - 4); c.strokeStyle = 'rgba(120,70,30,.55)'; c.lineWidth = 1; for (let k = 1; k < 3; k++) { c.beginPath(); c.moveTo(x + 3, y + bh * k / 3); c.lineTo(x + bw - 3, y + bh * k / 3 + 1); c.stroke(); } c.strokeStyle = '#7a4424'; c.lineWidth = 2; c.strokeRect(x + 1, y + 1, bw - 2, bh - 2); }
          else if (b.mat === 'stone') { c.fillStyle = M.c[1]; c.fillRect(x + 2, y + 2, bw - 4, bh * 0.35); c.strokeStyle = '#5c626b'; c.lineWidth = 2; c.strokeRect(x + 1, y + 1, bw - 2, bh - 2); }
          else { c.fillStyle = '#b8282b'; c.fillRect(x, y + bh * 0.25, bw, 3); c.fillRect(x, y + bh * 0.7, bw, 3); QG.T(c, 'TNT', b.x, b.y, F(Math.min(bw * 0.4, 13)), '#fff'); }
          if (dmg > 0.25) { c.strokeStyle = b.mat === 'glass' ? '#ffffff' : 'rgba(40,20,10,.7)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(b.x - bw * 0.3, y + 2); c.lineTo(b.x, b.y); c.lineTo(b.x + bw * 0.25, y + bh - 2); if (dmg > 0.6) { c.moveTo(x + 2, b.y + 3); c.lineTo(b.x, b.y); c.lineTo(x + bw - 2, b.y - bh * 0.3); } c.stroke(); }
          if (b.hitT > 0) { b.hitT -= 1 / 60; c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x, y, bw, bh); }
        }
        for (const o of this.balls) { const gg = c.createRadialGradient(o.x - 4, o.y - 4, 2, o.x, o.y, o.r); gg.addColorStop(0, '#9aa3ad'); gg.addColorStop(1, '#2b3038'); c.fillStyle = gg; c.beginPath(); c.arc(o.x, o.y, o.r, 0, TAU); c.fill(); }
        for (const q of this.shards) { c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.globalAlpha = Math.max(0, 1 - q.t / q.life); c.fillStyle = q.c; c.beginPath(); c.moveTo(-q.s / 2, -q.s / 3); c.lineTo(q.s / 2, 0); c.lineTo(-q.s / 4, q.s / 2); c.closePath(); c.fill(); c.restore(); } c.globalAlpha = 1;
        for (const q of this.booms) { const r = 20 + q.t * 260; c.globalAlpha = Math.max(0, 1 - q.t / 0.5); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(q.x, q.y, r * 0.6, 0, TAU); c.fill(); c.strokeStyle = '#ff8a3d'; c.lineWidth = 6; c.beginPath(); c.arc(q.x, q.y, r, 0, TAU); c.stroke(); c.globalAlpha = 1; }
        /* aim */
        const O = this.origin();
        if (this.aim && this.state === 'run' && this.left > 0) { const v = this.vel(this.aim); c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 1; i < 26; i++) { const t = i * 0.03, x = O[0] + v[0] * t, y = O[1] + v[1] * t + 0.5 * GR * t * t; c.beginPath(); c.arc(x, y, Math.max(1, 3.2 - i * 0.08), 0, TAU); c.fill(); } c.strokeStyle = 'rgba(255,210,63,.9)'; c.lineWidth = 2; c.beginPath(); c.arc(this.aim[0], this.aim[1], 10, 0, TAU); c.stroke(); }
        if (this.left > 0) { c.fillStyle = '#4a515c'; c.beginPath(); c.arc(O[0], O[1], 13, 0, TAU); c.fill(); }
        c.restore();
        c.restore();
        QG.T(c, 'LEVEL ' + this.lvl, 16, 28, F(24), '#ffd23f', 'left');
        for (let i = 0; i < this.left; i++) { const x = w - 22 - i * 22, y = 28; c.fillStyle = '#5b6370'; c.beginPath(); c.arc(x, y, 8, 0, TAU); c.fill(); c.fillStyle = '#9aa3ad'; c.beginPath(); c.arc(x - 2, y - 2, 3, 0, TAU); c.fill(); }
        QG.T(c, 'BALLS', w - 14, 50, QG.F(11, '"DM Mono",monospace', 500), 'rgba(255,255,255,.55)', 'right');
        drawFloats(c, this); flashFx(c, this);
        if (this.state === 'ready') veil(c, w, h, 'Smash Yard', this.how + ' Level ' + this.lvl + '.');
        if (this.state === 'dead') veil(c, w, h, this.msg || 'Out of balls.', 'Level ' + this.lvl + '. Tap to try again.');
      }
    }, MIX);
  }
  skin('smashyard', { bg: ['#4a5262', '#1f232c'], pat: 'grid', patc: 'rgba(255,255,255,.035)', fg: '#ffffff', dim: '#aab2bf', panel: '#2a2f3a', pfg: '#ffffff', dark: true, line: '#ffd23f', lw: 0, r: 4, pal: ['#ffd23f', '#e8463c', '#9fdcff', '#c98a4b'], good: '#ffd23f', bad: '#e8463c', font: '"Anton","Oswald",sans-serif', fw: 400, fs: 1.05, mono: '"DM Mono",monospace', mw: 500, ms: 0.95, veil: 'rgba(31,35,44,.7)', vfg: '#ffffff', slide: '#1f232c', sbgc: '#1f232c', sfg: '#ffffff', sdim: '#aab2bf', stag: '#ffd23f', tsize: 30, tfw: 400, tls: '.03em', frame: '' });
  NEW_SLIDES.push(mk(makeSmashYard(SKINS.smashyard), 'Smash Yard', SKINS.smashyard, 'Towers of glass, wood and stone, and a pile of heavy balls. Aim, throw, and watch it all come down. Glass shatters, stone takes a beating, TNT takes out everything around it. Clear the platform to move on.', '#physics #destruction #satisfying #smash', 22.9e9, 3.3e9, 3.9e9, 'smash'));

