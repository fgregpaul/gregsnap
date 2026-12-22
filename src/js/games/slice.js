  /* ===== Slice: fruit slicing. CLASSIC = 3 lives, don't drop fruit, don't touch bombs. RUSH = 60 seconds, bombs cost points,
     special fruit (freeze / frenzy / double) and a giant melon at the end that you hit as many times as you can.
     You pick a mode by slicing its melon, like the rest of the game. Re-skinned copies cut their own things (AX.PIC). ===== */
  function makeSlice(sk, goods, bads) {
    const real = !goods || goods.some(g => ['KIWI', 'PLUM', 'LIME'].includes(g)), KEYS = Object.keys(AX.FRUIT), F = (s, w) => (w || 900) + ' ' + Math.round(s) + 'px ' + (real ? '"Titan One","Lilita One","Arial Black",sans-serif' : sk.font);
    const wood = AX.solid(sk.bg[0], '#8a5a34');
    let bg = null, stain = null, sx = null;
    return Object.assign({
      sk, hold: true, noVeil: true, title: 'Slice', how: 'Slice a mode to start.', state: 'ready', score: 0, best: 0, bestR: 0, lives: 3, dead: 0, shake: 0, flash: 0, floats: [],
      items: [], halves: [], drops: [], trail: [], menu: [], mode: 0, t: 0, spawn: 0, down: false, lx: 0, ly: 0,
      layout() {
        bg = stain = null; this.U = clamp(Math.min(this.w, this.h * 0.7) / 332, 0.8, 1.7); this.G = this.h * 1.75;
        const r = 46 * this.U, y = this.h * 0.62; this.menu = [{ m: 0, k: 'melon', x: this.w * 0.27, y, r, n: 'CLASSIC' }, { m: 1, k: 'orange', x: this.w * 0.73, y, r, n: 'RUSH 60' }];
      },
      reset() {
        this.items = []; this.halves = []; this.drops = []; this.trail = []; this.floats = []; this.score = 0; this.lives = 3; this.t = 0; this.spawn = 0.5; this.combo = 0; this.comboT = 0; this.freeze = this.frenzy = this.dbl = 0; this.left = 60; this.mega = null; this.cuts = 0; this.bigCombo = 0; this.bomb = 0; this.state = 'ready';
        this.best = QG.load('slice_c' + (real ? '' : sk.name), 0); this.bestR = QG.load('slice_r' + (real ? '' : sk.name), 0);
      },
      enter() { this.reset(); },
      begin(m) { this.reset(); this.mode = m; this.state = 'run'; try { JING('start', this); } catch (_) {} },
      art() { return real ? { k: pick(KEYS) } : { p: pick(goods) }; },
      toss(o) {
        const U = this.U, side = this.frenzy > 0 && Math.random() < 0.7, x = side ? (Math.random() < 0.5 ? -30 : this.w + 30) : rand(this.w * 0.12, this.w * 0.88), y = side ? this.h * rand(0.35, 0.65) : this.h + 40, H = this.h * rand(0.5, 0.86);
        const it = Object.assign({ x, y, vx: side ? (x < 0 ? 1 : -1) * this.w * rand(0.65, 1) : (this.w / 2 - x) * rand(0.1, 0.62) + rand(-24, 24), vy: side ? -this.G * rand(0.16, 0.3) : -Math.sqrt(2 * this.G * H), a: rand(0, TAU), sp: rand(-3.2, 3.2), r: 30 * U }, o || this.art());
        if (it.k) it.r *= AX.FRUIT[it.k].s; if (it.bomb) it.r = 25 * U; this.items.push(it);
      },
      splat(x, y, col, n) {
        for (let i = 0; i < n; i++) { const a = rand(0, TAU), v = rand(60, 420) * this.U; this.drops.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, r: rand(1.5, 5) * this.U, c: col, t: 0 }); }
        if (this.drops.length > 260) this.drops.splice(0, this.drops.length - 260);
        if (sx) { sx.globalAlpha = 0.55; sx.fillStyle = col; const R = rand(16, 30) * this.U; sx.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, q = R * rand(0.6, 1.25); sx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } sx.fill(); for (let i = 0; i < 9; i++) { const a = rand(0, TAU), q = R * rand(1.2, 2.3); sx.beginPath(); sx.arc(x + Math.cos(a) * q, y + Math.sin(a) * q, rand(1, 5) * this.U, 0, TAU); sx.fill(); } sx.globalAlpha = 1; }
      },
      halve(it, ang) {
        const n = [-Math.sin(ang), Math.cos(ang)]; for (const s of [1, -1]) this.halves.push({ it, s, x: it.x + n[0] * s * 5, y: it.y + n[1] * s * 5, vx: it.vx * 0.5 + n[0] * s * 130 * this.U, vy: Math.min(it.vy, 0) * 0.35 + n[1] * s * 130 * this.U - 60, a: ang, rot: it.a - ang, sp: s * rand(1, 3.4), t: 0 });
        if (this.halves.length > 40) this.halves.splice(0, 2);
      },
      cut(x0, y0, x1, y1) {
        const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy; if (L2 < 9) return; const ang = Math.atan2(dy, dx);
        const hits = o => { const t = clamp(((o.x - x0) * dx + (o.y - y0) * dy) / L2, 0, 1); return Math.hypot(o.x - x0 - dx * t, o.y - y0 - dy * t) < o.r; };
        if (this.state === 'ready' || (this.state === 'dead' && this.dead > 0.7)) { const m = this.menu.find(hits); if (m) { this.begin(m.m); const it = { k: m.k, x: m.x, y: m.y, vx: 0, vy: -120, a: 0, r: m.r }; this.halve(it, ang); this.splat(m.x, m.y, AX.FRUIT[m.k].juice, 26); this.snd(1); } return; }
        if (this.state !== 'run') return;
        if (this.mega) { const M = this.mega; if (hits(M) && this.now - M.hit > 0.045) { M.hit = this.now; M.n++; this.score += 1; this.shake = 0.35; M.sq = 1; this.splat(clamp(x1, M.x - M.r, M.x + M.r), clamp(y1, M.y - M.r, M.y + M.r), '#ff4d5e', 7); M.cuts.push([rand(0, TAU), rand(-0.5, 0.5)]); if (M.cuts.length > 14) M.cuts.shift(); sfx(260 + M.n * 14, 0.07, 0.07, 'square'); buzz(8); } return; }
        for (let i = this.items.length - 1; i >= 0; i--) {
          const it = this.items[i]; if (!hits(it)) continue; this.items.splice(i, 1);
          if (it.bomb) { this.boom(it); if (this.state !== 'run') return; continue; }
          const col = it.k ? AX.FRUIT[it.k].juice : pick(sk.pal); this.halve(it, ang); this.splat(it.x, it.y, col, 14); this.cuts++;
          let pts = it.big ? 10 : 1; if (this.dbl > 0) pts *= 2; this.score += pts; this.combo++; this.comboT = 0.24; this.cx = it.x; this.cy = it.y; this.snd(this.combo); buzz(6);
          if (it.pw) { if (it.pw === 'ice') { this.freeze = 5; this.say('FREEZE!', '#aee9ff'); } else if (it.pw === 'fire') { this.frenzy = 4.5; this.say('FRENZY!', '#ff9a3d'); } else { this.dbl = 7; this.say('DOUBLE POINTS!', '#ffe14d'); } try { JING('coin', this); } catch (_) {} }
        }
      },
      snd(n) { sfx(520 + Math.min(n, 9) * 70, 0.06, 0.07, 'triangle'); sfx(1500, 0.04, 0.03, 'sawtooth'); },
      say(t, c) { this.big = { t, c, a: 0 }; },
      boom(it) {
        this.shake = 1.4; this.bomb = 1; this.bx = it.x; this.by = it.y; sfx(60, 0.7, 0.14, 'sawtooth'); sfx(120, 0.4, 0.1, 'square'); buzz(90); this.combo = 0;
        if (this.mode === 1) { this.score = Math.max(0, this.score - 10); this.floats.push({ t: '-10', x: it.x, y: it.y, age: 0, c: '#ff5a4e' }); this.items = this.items.filter(q => q.bomb); }
        else { this.lives--; this.items = []; if (this.lives <= 0) this.over(); }
      },
      over() { const k = this.mode ? 'bestR' : 'best', nb = this.score > this[k]; this.rec = nb && this.score > 0; const b = this.best; this.finish(); this.best = b; if (nb) this[k] = this.score; QG.save((this.mode ? 'slice_r' : 'slice_c') + (real ? '' : sk.name), this[k]); this.dead = 0; },
      bind(cv) {
        cv.addEventListener('pointerdown', e => { const p = ptrPos(cv, e); this.down = true; this.lx = p[0]; this.ly = p[1]; this.trail = [{ x: p[0], y: p[1], t: 0 }];
          if (this.state === 'ready' || (this.state === 'dead' && this.dead > 0.7)) { const m = this.menu.find(o => Math.hypot(o.x - p[0], o.y - p[1]) < o.r * 1.1); this.tapM = m || null; } });
        cv.addEventListener('pointermove', e => { if (!this.down) return; const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : []; for (const q of ev.length ? ev : [e]) { const p = ptrPos(cv, q); this.cut(this.lx, this.ly, p[0], p[1]); this.trail.push({ x: p[0], y: p[1], t: 0 }); this.lx = p[0]; this.ly = p[1]; } });
        ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { if (t === 'pointerup' && this.tapM && this.state !== 'run') this.begin(this.tapM.m); this.tapM = null; this.down = false; }));
      },
      now: 0,
      tick(dt) {
        this.now += dt; this.decay(dt); this.bomb = Math.max(0, this.bomb - dt * 1.6); if (this.big) { this.big.a += dt; if (this.big.a > 1.1) this.big = null; }
        this.trail.forEach(p => p.t += dt); while (this.trail.length && this.trail[0].t > 0.16) this.trail.shift();
        const run = this.state === 'run'; let k = dt * (this.freeze > 0 && run ? 0.42 : 1);
        for (const d of this.drops) { d.t += dt; d.vy += 900 * dt; d.x += d.vx * dt; d.y += d.vy * dt; } this.drops = this.drops.filter(d => d.t < 0.9);
        for (const q of this.halves) { q.t += k; q.vy += this.G * k; q.x += q.vx * k; q.y += q.vy * k; q.a += q.sp * k; } this.halves = this.halves.filter(q => q.y < this.h + 90 * this.U);
        if (sx && (this.fade = (this.fade || 0) + dt) > 0.25) { this.fade = 0; sx.globalCompositeOperation = 'destination-out'; sx.fillStyle = 'rgba(0,0,0,.07)'; sx.fillRect(0, 0, this.w + 200, this.h + 200); sx.globalCompositeOperation = 'source-over'; }
        if (this.state === 'dead') { this.dead += dt; return; } if (!run) return;
        if (this.comboT > 0) { this.comboT -= dt; if (this.comboT <= 0) { if (this.combo >= 3) { const b = this.combo * (this.dbl > 0 ? 2 : 1); this.score += b; this.bigCombo = Math.max(this.bigCombo, this.combo); this.floats.push({ t: this.combo + ' COMBO  +' + b, x: clamp(this.cx, 80, this.w - 80), y: this.cy - 20, age: -0.35, c: '#ffe14d', s: 1.3 }); [0, 90, 180].forEach((d, i) => setTimeout(() => sfx(660 + i * 220, 0.1, 0.07, 'square'), d)); if (this.combo >= 6 && this.mode === 0 && this.lives < 3) { this.lives++; this.say('EXTRA LIFE!', '#8dffb0'); } } this.combo = 0; } }
        this.freeze = Math.max(0, this.freeze - dt); this.frenzy = Math.max(0, this.frenzy - dt); this.dbl = Math.max(0, this.dbl - dt);
        if (this.mega) { const M = this.mega; M.t += dt; M.sq = Math.max(0, M.sq - dt * 7); M.x += (this.w / 2 - M.x) * dt * 3; M.y += (this.h * 0.46 - M.y) * dt * 4; if (M.t > 3.6) { this.splat(M.x, M.y, '#ff4d5e', 90); for (let i = 0; i < 6; i++) this.halve({ k: 'melon', x: M.x + rand(-50, 50), y: M.y + rand(-50, 50), vx: rand(-200, 200), vy: -300, a: 0, r: 34 * this.U }, rand(0, TAU)); this.floats.push({ t: M.n + ' HITS!', x: this.w / 2, y: this.h * 0.4, age: -0.6, c: '#ffe14d', s: 1.8 }); this.shake = 1.2; sfx(80, 0.5, 0.12, 'sawtooth'); this.mega = null; this.end = 1.1; } return; }
        if (this.end > 0) { this.end -= dt; if (this.end <= 0) this.over(); return; }
        this.t += dt; if (this.mode === 1 && this.freeze <= 0) { const b = Math.ceil(this.left); this.left -= dt; if (this.left < 5 && Math.ceil(this.left) !== b) sfx(880, 0.08, 0.06, 'square'); if (this.left <= 0) { this.left = 0; this.items = []; this.say('MEGA MELON!', '#ff8fa0'); this.mega = { x: this.w / 2, y: -90, r: 92 * this.U, n: 0, t: 0, hit: 0, sq: 0, cuts: [] }; return; } }
        this.spawn -= k; if (this.spawn <= 0) {
          const lv = this.mode ? 0.6 : Math.min(1, this.t / 75), n = this.frenzy > 0 ? 1 : 1 + Math.floor(Math.random() * (1.6 + lv * 3.6)); this.spawn = this.frenzy > 0 ? 0.13 : 1.75 - lv * 0.7 + n * 0.1;
          for (let i = 0; i < n; i++) this.later(i * (Math.random() < 0.4 ? 0.13 : 0.02), () => { const r = Math.random(); if (this.frenzy <= 0 && r < 0.09 + lv * 0.13) { this.toss({ bomb: 1 }); return; } if (r > (this.mode ? 0.93 : 0.985) && !this.items.some(q => q.pw)) { this.toss(Object.assign(this.art(), { pw: this.mode ? pick(['ice', 'fire', 'dbl']) : 'ice' })); return; } this.toss(r > 0.985 - 0.02 ? Object.assign(this.art(), { big: 1 }) : null); });
        }
        if (this.q) { for (const j of this.q) j.t -= k; const go = this.q.filter(j => j.t <= 0); this.q = this.q.filter(j => j.t > 0); go.forEach(j => j.f()); }
        for (let i = this.items.length - 1; i >= 0; i--) { const it = this.items[i]; it.vy += this.G * k; it.x += it.vx * k; it.y += it.vy * k; it.a += it.sp * k;
          if (it.y > this.h + 60 * this.U && it.vy > 0) { this.items.splice(i, 1); if (!it.bomb && !it.pw && this.mode === 0) { this.lives--; this.floats.push({ t: '✕', x: clamp(it.x, 20, this.w - 20), y: this.h - 24, age: 0, c: '#ff5a4e', s: 1.7 }); sfx(180, 0.2, 0.07, 'sawtooth'); this.shake = 0.4; if (this.lives <= 0) { this.over(); return; } } } }
      },
      later(t, f) { (this.q || (this.q = [])).push({ t, f }); },
      paint(it, c, R) {
        if (it.bomb) {
          const o = AX.spr('bomb', 80, 92, x => { x.translate(40, 52); const g = x.createRadialGradient(-10, -12, 3, 0, 0, 34); g.addColorStop(0, '#6a6f7d'); g.addColorStop(0.4, '#2b2d36'); g.addColorStop(1, '#0c0d12'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 32, 0, TAU); x.fill(); x.fillStyle = '#3a3d48'; x.fillRect(-8, -40, 16, 12); x.strokeStyle = '#c9a46a'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, -40); x.quadraticCurveTo(4, -50, 14, -48); x.stroke(); x.strokeStyle = '#ff3b3b'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(-10, -10); x.lineTo(10, 10); x.moveTo(10, -10); x.lineTo(-10, 10); x.stroke(); });
          AX.put(c, o, 0, 0, R / 32); const s = R / 32; for (let i = 0; i < 5; i++) { c.fillStyle = pick(['#fff', '#ffe14d', '#ff8a2b']); c.beginPath(); c.arc((14 + rand(-6, 6)) * s, (-54 + rand(-7, 5)) * s, rand(1, 3.4) * s, 0, TAU); c.fill(); }
        } else if (it.k) AX.put(c, AX.fruit(it.k), 0, 0, R / 40); else { const o = AX.pic(it.p, 96); if (o) AX.put(c, o, 0, 0, R / 40); else { dot(c, 0, 0, R, sk.pal[1]); } }
        if (it.pw) { c.save(); c.globalAlpha = 0.55 + 0.25 * Math.sin(this.now * 9); c.lineWidth = 4; c.strokeStyle = it.pw === 'ice' ? '#7fe0ff' : it.pw === 'fire' ? '#ff7a1f' : '#ffe14d'; c.beginPath(); c.arc(0, 0, R * 1.22, 0, TAU); c.stroke(); c.globalAlpha *= 0.35; c.fillStyle = c.strokeStyle; c.fill(); c.restore(); }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, U = this.U, ox = this.ox, oy = this.oy, W = this.W, H = this.H;
        if (!bg || bg.gw !== W || bg.gh !== H) {
          bg = document.createElement('canvas'); bg.width = W; bg.height = H; bg.gw = W; bg.gh = H; const x = bg.getContext('2d'), base = real ? '#9a6238' : wood, r = mulberry(11), pw = Math.max(58, W / 6);
          for (let i = 0; i * pw < W; i++) { x.fillStyle = AX.mix(base, r() < 0.5 ? '#000000' : '#ffffff', r() * 0.1); x.fillRect(i * pw, 0, pw, H); x.strokeStyle = AX.dk(base, 0.18); x.lineWidth = 1; for (let k = 0; k < 9; k++) { const X = i * pw + r() * pw, a = r() * 9; x.globalAlpha = 0.35; x.beginPath(); for (let y = 0; y <= H; y += 24) x.lineTo(X + Math.sin(y * 0.012 + a) * 5, y); x.stroke(); } x.globalAlpha = 1; x.fillStyle = AX.dk(base, 0.5); x.fillRect(i * pw, 0, 2.5, H); x.fillStyle = AX.lt(base, 0.16); x.fillRect(i * pw + 2.5, 0, 1.2, H); }
          const g = x.createRadialGradient(W / 2, H * 0.42, H * 0.1, W / 2, H * 0.45, H * 0.75); g.addColorStop(0, 'rgba(255,230,180,.22)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
          stain = document.createElement('canvas'); stain.width = W; stain.height = H; sx = stain.getContext('2d'); sx.translate(ox, oy);
        }
        c.drawImage(bg, -ox, -oy, W, H); c.drawImage(stain, -ox, -oy, W, H);
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 8, rand(-1, 1) * this.shake * 8);
        const sh = (x, y, r) => { c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(x + 8 * U, y + 16 * U, r, r * 0.92, 0, 0, TAU); c.fill(); };
        const M = this.mega; if (M) { sh(M.x, M.y, M.r); c.save(); c.translate(M.x, M.y); c.rotate(Math.sin(this.now * 3) * 0.15); c.scale(1 + M.sq * 0.09, 1 - M.sq * 0.09); AX.put(c, AX.fruit('melon'), 0, 0, M.r / 40); c.lineCap = 'round'; for (const q of M.cuts) { c.save(); c.rotate(q[0]); c.strokeStyle = '#ffd9dd'; c.lineWidth = 7; c.beginPath(); c.moveTo(-M.r * 0.6, q[1] * M.r); c.quadraticCurveTo(0, q[1] * M.r + 8, M.r * 0.6, q[1] * M.r); c.stroke(); c.strokeStyle = '#ff4d5e'; c.lineWidth = 4; c.stroke(); c.restore(); } c.restore(); QG.T(c, 'SLICE IT!  ' + M.n, w / 2, h * 0.16, F(26 * U), '#fff'); }
        if (this.state !== 'run') for (const m of this.menu) { sh(m.x, m.y, m.r); c.save(); c.translate(m.x, m.y); c.strokeStyle = m.m ? '#ffb13d' : '#8de36a'; c.lineWidth = 6 * U; c.setLineDash([16 * U, 9 * U]); c.lineDashOffset = -this.now * 26; c.beginPath(); c.arc(0, 0, m.r * 1.3, 0, TAU); c.stroke(); c.setLineDash([]); c.rotate(this.now * (m.m ? -0.7 : 0.7)); AX.put(c, AX.fruit(m.k), 0, 0, m.r / 42); c.restore(); this.out(c, m.n, m.x, m.y + m.r * 1.3 + 22 * U, 17 * U, '#fff'); QG.T(c, 'best ' + (m.m ? this.bestR : this.best), m.x, m.y + m.r * 1.3 + 41 * U, F(11 * U, 700), 'rgba(255,255,255,.75)'); }
        for (const it of this.items) sh(it.x, it.y, it.r); for (const it of this.items) { c.save(); c.translate(it.x, it.y); c.rotate(it.a); this.paint(it, c, it.r); c.restore(); }
        for (const q of this.halves) { c.save(); c.translate(q.x, q.y); c.rotate(q.a); if (q.it.k) AX.put(c, AX.half(q.it.k, q.s, q.rot), 0, 0, q.it.r / 40); else { c.beginPath(); c.rect(-99, q.s > 0 ? 0 : -99, 198, 99); c.clip(); c.rotate(q.rot); this.paint({ p: q.it.p }, c, q.it.r); } c.restore(); }
        for (const d of this.drops) { c.globalAlpha = 1 - d.t / 0.9; c.fillStyle = d.c; c.beginPath(); c.arc(d.x, d.y, d.r, 0, TAU); c.fill(); } c.globalAlpha = 1;
        const T = this.trail; if (T.length > 1) for (const [wd, col] of [[11, this.dbl > 0 ? 'rgba(255,214,60,.5)' : 'rgba(120,220,255,.42)'], [5.5, '#ffffff']]) { c.fillStyle = col; c.beginPath(); const L = [], R = []; for (let i = 0; i < T.length; i++) { const a = T[Math.max(0, i - 1)], b = T[Math.min(T.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, q = wd * U * (i / (T.length - 1)) * (1 - T[i].t / 0.17), nx = -(b.y - a.y) / l * q, ny = (b.x - a.x) / l * q; L.push([T[i].x + nx, T[i].y + ny]); R.push([T[i].x - nx, T[i].y - ny]); } L.concat(R.reverse()).forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill(); }
        for (const f of this.floats) { c.globalAlpha = clamp(1 - f.age / 0.8, 0, 1); this.out(c, f.t, f.x, f.y - Math.max(0, f.age) * 40, 19 * U * (f.s || 1), f.c === 'good' ? '#8dffb0' : f.c === 'bad' ? '#ff5a4e' : f.c); } c.globalAlpha = 1;
        c.restore();
        if (this.freeze > 0) { c.fillStyle = 'rgba(120,210,255,' + Math.min(0.2, this.freeze * 0.1) + ')'; c.fillRect(-ox, -oy, W, H); }
        if (this.bomb > 0) { c.fillStyle = 'rgba(255,255,255,' + this.bomb * 0.9 + ')'; c.fillRect(-ox, -oy, W, H); }
        if (this.big) { const a = this.big.a, s = a < 0.15 ? 0.5 + a * 4 : 1.1; c.globalAlpha = clamp((1.1 - a) * 3, 0, 1); this.out(c, this.big.t, w / 2, h * 0.3, 30 * U * s * Math.min(1, 11 / this.big.t.length + 0.2), this.big.c); c.globalAlpha = 1; }
        if (this.state === 'run') {
          this.out(c, String(this.score), 14 * U, 28 * U, 32 * U, '#ffd54a', 'left'); QG.T(c, 'BEST ' + (this.mode ? this.bestR : this.best), 15 * U, 53 * U, F(11 * U, 700), 'rgba(255,255,255,.8)', 'left');
          if (this.mode === 1) { this.out(c, String(Math.ceil(this.left)), w - 16 * U, 28 * U, 32 * U, this.freeze > 0 ? '#aee9ff' : this.left < 10 ? '#ff6b5a' : '#fff', 'right'); }
          else for (let i = 0; i < 3; i++) this.out(c, '✕', w - (74 - i * 25) * U, 26 * U, 25 * U, i < 3 - this.lives ? '#ff3b3b' : 'rgba(255,255,255,.35)');
        } else if (this.state === 'ready') {
          c.save(); c.translate(w / 2, h * 0.24); c.rotate(-0.06); this.out(c, (this.title || 'Slice').toUpperCase(), 0, 0, Math.min(74 * U, w * 1.45 / (this.title || 'Slice').length), '#ffd54a'); c.restore(); this.out(c, 'slice one to start', w / 2, h * 0.38 + Math.sin(this.now * 3) * 3, 15 * U, '#fff');
        } else { this.out(c, this.mode ? "TIME!" : 'GAME OVER', w / 2, h * 0.12, 32 * U, '#fff'); this.out(c, String(this.score), w / 2, h * 0.25, 68 * U, '#ffd54a'); this.out(c, this.rec ? 'NEW BEST!' : 'best ' + (this.mode ? this.bestR : this.best), w / 2, h * 0.355, 16 * U, this.rec ? '#8dffb0' : '#fff'); QG.T(c, this.cuts + ' sliced   ·   biggest combo ' + this.bigCombo, w / 2, h * 0.4, F(12 * U, 700), 'rgba(255,255,255,.85)'); }
      },
      out(c, s, x, y, sz, col, al) { c.font = F(sz); c.textAlign = al || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = Math.max(3, sz * 0.2); c.strokeStyle = 'rgba(45,20,5,.85)'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }
    }, MIX);
  }
