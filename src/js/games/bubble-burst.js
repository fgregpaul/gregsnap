  /* ===== Bubble Burst: aim and pop groups of three (inspired by bubble-shooter games) ===== */
  function makeBubble(sk) {
    const KEY = 'bubbleburst', COLS = 9, CL = ['#ff4f79', '#ffb238', '#4ad66d', '#3fa9f5', '#a66cff', '#2ee6d6'];
    return Object.assign({
      sk, hold: true, title: 'Bubble Burst', how: 'Drag to aim, let go to shoot. Match 3 or more of a colour to pop them. Tap the shooter to swap bubbles.', fsAspect: 0.66,
      state: 'ready', score: 0, best: QG.load(KEY, 0), dead: 0, shake: 0, flash: 0, floats: [],
      G: [], par: 0, shot: null, cur: 0, nxt: 0, aim: null, miss: 0, drops: [], pops: [], nc: 4, round: 0,
      geom() { this.D = Math.min((this.w - 12) / (COLS + 0.5), 40); this.ox = (this.w - this.D * (COLS + 0.5)) / 2; this.top = 60; this.RH = this.D * 0.866; this.sx = this.w / 2; this.sy = this.h - 60; this.dl = this.sy - this.D * 1.6; },
      layout() { this.geom(); },
      wid(r) { return (r + this.par) % 2 ? COLS - 1 : COLS; },
      xy(r, c) { return [this.ox + c * this.D + this.D / 2 + ((r + this.par) % 2 ? this.D / 2 : 0), this.top + r * this.RH + this.D / 2]; },
      nb(r, c) { const o = (r + this.par) % 2, L = [[r, c - 1], [r, c + 1]]; if (o) L.push([r - 1, c], [r - 1, c + 1], [r + 1, c], [r + 1, c + 1]); else L.push([r - 1, c - 1], [r - 1, c], [r + 1, c - 1], [r + 1, c]); return L.filter(([a, b]) => a >= 0 && b >= 0 && b < this.wid(a)); },
      get(r, c) { return this.G[r] ? this.G[r][c] : -1; },
      fillRows(n) { this.G = []; for (let r = 0; r < n; r++) this.G.push([...Array(COLS)].map((_, c) => c < this.wid(r) ? (Math.random() * this.nc) | 0 : -1)); },
      reset() { this.geom(); this.score = 0; this.floats = []; this.par = 0; this.nc = 4; this.round = 0; this.fillRows(6); this.miss = 0; this.shot = null; this.drops = []; this.pops = []; this.cur = this.pickCol(); this.nxt = this.pickCol(); this.state = 'ready'; },
      enter() { if (this.state !== 'run') this.reset(); },
      pickCol() { const s = new Set(); this.G.forEach(r => r.forEach(v => { if (v >= 0) s.add(v); })); const a = [...s]; return a.length ? pick(a) : (Math.random() * this.nc) | 0; },
      addRow() { this.par ^= 1; this.G.unshift([...Array(COLS)].map((_, c) => c < this.wid(0) ? (Math.random() * this.nc) | 0 : -1)); this.shake = 0.3; sfx(120, 0.15, 0.05, 'triangle'); },
      fire() { if (!this.aim || this.shot || this.state !== 'run') return; const a = this.aim; const sp = 1300; this.shot = { x: this.sx, y: this.sy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, c: this.cur }; this.cur = this.nxt; this.nxt = this.pickCol(); sfx(500, 0.04, 0.03, 'triangle'); },
      setAim(p) { let a = Math.atan2(p[1] - this.sy, p[0] - this.sx); if (a > 0) a = p[0] < this.sx ? -Math.PI + 0.12 : -0.12; this.aim = clamp(a, -Math.PI + 0.12, -0.12); },
      bind(cv) {
        cv.addEventListener('pointerdown', e => { if (this.kick()) return; const p = ptrPos(cv, e); if (Math.hypot(p[0] - this.sx, p[1] - this.sy) < this.D * 0.9) { const t = this.cur; this.cur = this.nxt; this.nxt = t; this.aim = null; sfx(700, 0.03, 0.03); return; } this.setAim(p); this.aiming = true; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
        cv.addEventListener('pointermove', e => { if (this.aiming) this.setAim(ptrPos(cv, e)); else if (e.pointerType === 'mouse' && this.state === 'run') this.setAim(ptrPos(cv, e)); });
        ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, e => { if (!this.aiming) return; this.aiming = false; if (t === 'pointerup') this.fire(); if (e.pointerType !== 'mouse') this.aim = null; }));
      },
      key(e) { if (e.type !== 'keydown') return false; if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { this.aim = clamp((this.aim || -Math.PI / 2) + (e.code === 'ArrowLeft' ? -0.06 : 0.06), -Math.PI + 0.12, -0.12); return true; } if (e.code === 'Space' || e.code === 'ArrowUp') { if (!this.kick()) { if (!this.aim) this.aim = -Math.PI / 2; this.fire(); } return true; } return false; },
      snap(x, y) {
        let best = null, bd = 1e9; const r0 = Math.max(0, Math.round((y - this.top - this.D / 2) / this.RH));
        for (let r = Math.max(0, r0 - 1); r <= r0 + 1; r++) for (let c = 0; c < this.wid(r); c++) { if (this.get(r, c) >= 0) continue; if (r > 0 && !this.nb(r, c).some(([a, b]) => this.get(a, b) >= 0)) continue; const [cx, cy] = this.xy(r, c), d = Math.hypot(cx - x, cy - y); if (d < bd) { bd = d; best = [r, c]; } }
        return best;
      },
      place(r, c, col) {
        while (this.G.length <= r) this.G.push([...Array(COLS)].map(() => -1)); this.G[r][c] = col;
        const grp = [[r, c]], seen = new Set([r + ',' + c]); for (let i = 0; i < grp.length; i++) this.nb(...grp[i]).forEach(([a, b]) => { const k = a + ',' + b; if (!seen.has(k) && this.get(a, b) === col) { seen.add(k); grp.push([a, b]); } });
        if (grp.length >= 3) {
          grp.forEach(([a, b]) => { const [x, y] = this.xy(a, b); QG.parts(this.pops, x, y, 5, [CL[col], '#ffffff'], 260, 0.5); this.G[a][b] = -1; }); this.score += grp.length * 10; sfx(600 + grp.length * 30, 0.08, 0.05, 'sine');
          const conn = new Set(), q = []; (this.G[0] || []).forEach((v, cc) => { if (v >= 0) { conn.add('0,' + cc); q.push([0, cc]); } }); for (let i = 0; i < q.length; i++) this.nb(...q[i]).forEach(([a, b]) => { const k = a + ',' + b; if (!conn.has(k) && this.get(a, b) >= 0) { conn.add(k); q.push([a, b]); } });
          let nd = 0; this.G.forEach((row, a) => row.forEach((v, b) => { if (v >= 0 && !conn.has(a + ',' + b)) { const [x, y] = this.xy(a, b); this.drops.push({ x, y, vx: rand(-60, 60), vy: rand(-120, 0), c: v, t: 0 }); row[b] = -1; nd++; } }));
          if (nd) { this.score += nd * 20; this.floats.push({ t: '+' + nd * 20, x: this.w / 2, y: this.h * 0.45, age: 0, c: 'good' }); }
          if (grp.length + nd >= 6) buzz(20);
        } else { this.miss++; sfx(260, 0.04, 0.04, 'triangle'); if (this.miss >= 6) { this.miss = 0; this.addRow(); } }
        while (this.G.length && this.G[this.G.length - 1].every(v => v < 0)) this.G.pop();
        if (!this.G.length) { this.score += 500; this.round++; this.nc = Math.min(6, 4 + Math.floor(this.round / 1)); this.floats.push({ t: 'CLEARED +500', x: this.w / 2, y: this.h * 0.4, age: 0, c: 'good' }); JING('win'); this.par = 0; this.fillRows(6 + Math.min(this.round, 4)); this.miss = 0; }
        if (!this.G.length || true) { const s = new Set(); this.G.forEach(r2 => r2.forEach(v => { if (v >= 0) s.add(v); })); if (s.size && !s.has(this.cur)) this.cur = this.pickCol(); if (s.size && !s.has(this.nxt)) this.nxt = this.pickCol(); }
        for (let a = 0; a < this.G.length; a++) if (this.G[a].some(v => v >= 0) && this.xy(a, 0)[1] + this.D / 2 > this.dl) { this.flash = 0.4; this.shake = 0.6; QG.over(this, KEY); this.msg = 'Bubbles hit the line.'; return; }
      },
      tick(dt) {
        this.decay(dt); QG.stepParts(this.pops, dt, 300); this.drops.forEach(d => { d.t += dt; d.vy += 1400 * dt; d.x += d.vx * dt; d.y += d.vy * dt; }); this.drops = this.drops.filter(d => d.y < this.h + 40);
        if (this.state === 'dead') { this.dead += dt; return; }
        const s = this.shot; if (!s) return; const n = 6, L = this.ox + this.D / 2, R = this.ox + this.D * (COLS + 0.5) - this.D / 2;
        for (let i = 0; i < n; i++) {
          s.x += s.vx * dt / n; s.y += s.vy * dt / n; if (s.x < L) { s.x = L; s.vx = Math.abs(s.vx); sfx(800, 0.02, 0.02); } if (s.x > R) { s.x = R; s.vx = -Math.abs(s.vx); sfx(800, 0.02, 0.02); }
          let hit = s.y <= this.top + this.D / 2; if (!hit) for (let r = 0; r < this.G.length && !hit; r++) for (let c = 0; c < this.wid(r); c++) { if (this.G[r][c] < 0) continue; const [x, y] = this.xy(r, c); if (Math.hypot(x - s.x, y - s.y) < this.D * 0.82) { hit = true; break; } }
          if (hit) { const cell = this.snap(s.x, s.y); this.shot = null; if (cell) this.place(cell[0], cell[1], s.c); return; }
        }
      },
      ball(c, x, y, r, col) { const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, col); g.addColorStop(1, col); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1.2; c.stroke(); },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, D = this.D, r = D * 0.47;
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 5, rand(-1, 1) * this.shake * 5);
        c.fillStyle = 'rgba(255,255,255,.12)'; QG.rr(c, this.ox - 4, this.top - 6, D * (COLS + 0.5) + 8, this.dl - this.top + 10, 14); c.fill();
        c.strokeStyle = 'rgba(255,90,120,.6)'; c.setLineDash([6, 6]); c.lineWidth = 2; c.beginPath(); c.moveTo(this.ox, this.dl); c.lineTo(this.ox + D * (COLS + 0.5), this.dl); c.stroke(); c.setLineDash([]);
        this.G.forEach((row, a) => row.forEach((v, b) => { if (v < 0) return; const [x, y] = this.xy(a, b); this.ball(c, x, y, r, CL[v]); }));
        this.drops.forEach(d => { c.globalAlpha = Math.max(0, 1 - d.t); this.ball(c, d.x, d.y, r, CL[d.c]); }); c.globalAlpha = 1;
        if (this.aim != null && !this.shot && this.state === 'run') { let x = this.sx, y = this.sy, vx = Math.cos(this.aim), vy = Math.sin(this.aim); const L = this.ox + D / 2, R = this.ox + D * (COLS + 0.5) - D / 2; c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 46; i++) { x += vx * 12; y += vy * 12; if (x < L) { x = 2 * L - x; vx = -vx; } if (x > R) { x = 2 * R - x; vx = -vx; } if (y < this.top) break; if (i % 2) { c.beginPath(); c.arc(x, y, 2.4, 0, TAU); c.fill(); } } }
        if (this.shot) this.ball(c, this.shot.x, this.shot.y, r, CL[this.shot.c]);
        c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.arc(this.sx, this.sy, D * 0.75, 0, TAU); c.fill();
        if (!this.shot) this.ball(c, this.sx, this.sy, r, CL[this.cur]);
        this.ball(c, this.sx + D * 1.6, this.sy + 10, r * 0.65, CL[this.nxt]); QG.T(c, 'next', this.sx + D * 1.6, this.sy + 34, QG.F(10, '"Rubik",sans-serif', 600), 'rgba(255,255,255,.7)');
        for (let i = 0; i < 6; i++) { c.fillStyle = i < 6 - this.miss ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.2)'; c.beginPath(); c.arc(this.sx - D * 1.6 - 18 + (i % 3) * 12, this.sy + (i < 3 ? -4 : 8), 4, 0, TAU); c.fill(); }
        QG.drawParts(c, this.pops); drawFloats(c, this); c.restore();
        QG.T(c, String(this.score), 16, 30, QG.F(26, '"Rubik",sans-serif', 800), '#ffffff', 'left'); txt(c, 'BEST ' + this.best, w - 14, 30, 11, 'rgba(255,255,255,.7)', 'right', MONO);
        flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }
  skin('bubbles', { bg: ['#5b4bd6', '#2b2a7a'], pat: 'dots', patc: 'rgba(255,255,255,.05)', fg: '#ffffff', dim: '#cfc8ff', panel: '#3a2fa8', pfg: '#ffffff', dark: true, line: '#ffffff', lw: 0, r: 24, pal: ['#ff4f79', '#ffb238', '#4ad66d', '#3fa9f5'], good: '#4ad66d', bad: '#ff4f79', font: '"Rubik",sans-serif', fw: 800, fs: 1, mono: '"Rubik",sans-serif', mw: 500, ms: 0.95, veil: 'rgba(43,42,122,.72)', vfg: '#ffffff', slide: '#2b2a7a', sbgc: '#2b2a7a', sfg: '#ffffff', sdim: '#cfc8ff', stag: '#ffb238', tsize: 28, tfw: 800, tls: '-.01em', frame: '' });
  NEW_SLIDES.push(mk(makeBubble(SKINS.bubbles), 'Bubble Burst', SKINS.bubbles, 'Aim, bank it off the wall, pop three or more. Knock out the bubbles holding the rest up and they all fall for bonus points. Miss too much and the ceiling drops.', '#bubbleshooter #puzzle #classic', 15.1e9, 2.3e9, 2.1e9, 'bubble'));

