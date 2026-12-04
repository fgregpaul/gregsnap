  /* ----- Bead Reef: a clam shoots beads into a chain rolling down a spiral toward a whirlpool (inspired by marble chain shooters).
     The path is in screen px, but bead positions s are in bead diameters along it, so a resize just rebuilds the path. ----- */
  function makeBeads(sk) {
    const KEY = 'beadreef', PAL = ['#ff5d73', '#2fd3c2', '#ffd23f', '#9b6bff', '#7ddf64', '#ff9f43'];
    const FN = s => QG.F(s, '"Titan One","Lilita One",sans-serif', 400);
    return Object.assign({
      sk, title: 'Bead Reef', how: 'Tap to shoot a bead at the chain. Match 3 or more of a colour to pop them. Tap the clam to swap beads. Don\'t let the chain reach the whirlpool.', fsAspect: 0.66,
      state: 'ready', score: 0, best: QG.load(KEY, 0), dead: 0, shake: 0, flash: 0, floats: [],
      P: [], L: 1, D: 24, C: [], shots: [], lvl: 1, spawned: 0, N: 50, cur: 0, nxt: 1, aim: -Math.PI / 2, t: 0, intro: 0, lose: false, clearT: 0, fx: [], bub: [],
      layout() {
        const w = this.w, h = this.h, cx = w / 2, cy = 70 + (h - 70) / 2, ax = w / 2 - 24, ay = (h - 70) / 2 - 22, T = 2.15, r0 = 1.0, r1 = 0.3;
        const raw = []; for (let i = 0; i <= 2400; i++) { const k = i / 2400, th = Math.PI + k * T * TAU, r = r0 + (r1 - r0) * k; raw.push([cx + Math.cos(th) * r * ax, cy + Math.sin(th) * r * ay]); }
        const P = [raw[0]]; let acc = 0; for (let i = 1; i < raw.length; i++) { const a = raw[i - 1], b = raw[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); acc += d; while (acc >= 2) { acc -= 2; const k = 1 - acc / d; P.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); } }
        this.P = P; const spacing = (r0 - r1) / T * Math.min(ax, ay); this.D = clamp(spacing * 0.62, 16, 30); this.L = (P.length - 1) * 2 / this.D;
        this.cx = cx; this.cy = cy; this.shR = clamp(r1 * Math.min(ax, ay) * 0.62, 18, 34); this.end = P[P.length - 1];
      },
      pos(s) { const P = this.P, f = s * this.D / 2, i = Math.max(0, Math.min(P.length - 2, Math.floor(f))), k = Math.max(0, Math.min(1, f - i)); return [P[i][0] + (P[i + 1][0] - P[i][0]) * k, P[i][1] + (P[i + 1][1] - P[i][1]) * k]; },
      reset() { this.layout(); this.score = 0; this.lvl = 1; this.newLevel(); this.state = 'ready'; },
      newLevel() { const L = this.lvl; this.C = []; this.shots = []; this.spawned = 0; this.N = 44 + L * 12; this.K = L < 3 ? 4 : L < 6 ? 5 : 6; this.v = 0.55 + Math.min(L, 12) * 0.05; this.intro = 1; this.lose = false; this.clearT = 0; this.cur = (Math.random() * this.K) | 0; this.nxt = (Math.random() * this.K) | 0; },
      enter() { if (this.state !== 'run') this.reset(); },
      present() { const s = new Set(this.C.map(b => b.c)); return s.size ? [...s] : [...Array(this.K).keys()]; },
      fixColours() { const p = this.present(); if (!p.includes(this.cur)) this.cur = pick(p); if (!p.includes(this.nxt)) this.nxt = pick(p); },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          if (this.kick()) return; if (this.state !== 'run') return; const p = ptrPos(cv, e);
          if (Math.hypot(p[0] - this.cx, p[1] - this.cy) < this.shR * 1.15) { this.swap(); return; }
          this.aim = Math.atan2(p[1] - this.cy, p[0] - this.cx); this.fire();
        });
        cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || this.state !== 'run') return; const p = ptrPos(cv, e); this.aim = Math.atan2(p[1] - this.cy, p[0] - this.cx); });
        cv.addEventListener('contextmenu', e => { e.preventDefault(); this.swap(); });
      },
      key(e) { if (e.type !== 'keydown') return false; if (e.code === 'Space') { if (!this.kick()) this.swap(); return true; } if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { this.aim += e.code === 'ArrowLeft' ? -0.08 : 0.08; return true; } if (e.code === 'ArrowUp' || e.code === 'Enter') { if (!this.kick()) this.fire(); return true; } return false; },
      swap() { if (this.state !== 'run') return; const t = this.cur; this.cur = this.nxt; this.nxt = t; sfx(600, 0.04, 0.03, 'sine'); },
      fire() {
        if (this.lose || this.clearT || this.shots.length > 1) return; const sp = 1000, a = this.aim;
        this.shots.push({ x: this.cx + Math.cos(a) * this.shR * 0.6, y: this.cy + Math.sin(a) * this.shR * 0.6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, c: this.cur });
        this.cur = this.nxt; this.nxt = pick(this.present()); sfx(420, 0.05, 0.04, 'triangle');
      },
      run(i) { const C = this.C, c = C[i].c; let a = i, b = i; while (a > 0 && C[a - 1].c === c && C[a - 1].s - C[a].s <= 1.05 && !C[a - 1].ins) a--; while (b < C.length - 1 && C[b + 1].c === c && C[b].s - C[b + 1].s <= 1.05 && !C[b + 1].ins) b++; return [a, b]; },
      matchAt(i, combo) {
        if (i < 0 || i >= this.C.length) return false; const [a, b] = this.run(i), n = b - a + 1; if (n < 3) return false;
        const pts = 10 * n * combo + (n > 3 ? (n - 3) * 20 : 0); this.score += pts;
        for (let k = a; k <= b; k++) { const [x, y] = this.pos(this.C[k].s); QG.parts(this.fx, x, y, 6, [PAL[this.C[k].c], '#ffffff'], 220, 0.5); }
        const [mx, my] = this.pos(this.C[Math.floor((a + b) / 2)].s); this.floats.push({ t: (combo > 1 ? 'COMBO x' + combo + ' ' : '') + '+' + pts, x: mx, y: my - 10, age: 0, c: 'good' });
        this.C.splice(a, n); sfx(520 + combo * 140, 0.09, 0.05, 'sine'); setTimeout(() => sfx(780 + combo * 140, 0.08, 0.04, 'sine'), 60); buzz(12 + combo * 6);
        if (a > 0 && a < this.C.length) this.C[a - 1].mag = combo + 1;
        this.fixColours(); return true;
      },
      insert(sh, i) {
        const C = this.C, b = C[i], [bx, by] = this.pos(b.s), [tx, ty] = this.pos(b.s + 0.1), dx = tx - bx, dy = ty - by, ahead = (sh.x - bx) * dx + (sh.y - by) * dy > 0;
        const nb = { c: sh.c, s: ahead ? b.s + 1 : b.s, ins: 0.12, fx: sh.x, fy: sh.y };
        if (ahead) C.splice(i, 0, nb); else C.splice(i + 1, 0, nb);
        for (let k = C.length - 2; k >= 0; k--) if (C[k].s < C[k + 1].s + 1 && C[k].s > C[k + 1].s - 0.5) C[k].s = C[k + 1].s + 1;
        sfx(300, 0.04, 0.04, 'square');
      },
      tick(dt) {
        this.decay(dt); this.t += dt; dt = Math.min(dt, 0.04); QG.stepParts(this.fx, dt, 300);
        if (Math.random() < dt * 3) this.bub.push({ x: rand(0, this.w), y: this.h + 10, r: rand(1.5, 4), v: rand(25, 60) }); this.bub.forEach(b => { b.y -= b.v * dt; b.x += Math.sin(this.t * 2 + b.r * 9) * 0.3; }); this.bub = this.bub.filter(b => b.y > -10);
        if (this.state === 'dead') { this.dead += dt; return; } if (this.state !== 'run') return;
        const C = this.C;
        if (this.clearT) { this.clearT += dt; if (this.clearT > 1.8) { this.lvl++; this.newLevel(); JING('start'); } return; }
        // spawn at the start
        while (this.spawned < this.N && !this.lose && (!C.length || C[C.length - 1].s >= 0)) { const back = C[C.length - 1], prev = back ? back.c : -1, c = prev >= 0 && Math.random() < 0.38 ? prev : (Math.random() * this.K) | 0; C.push({ c, s: back ? back.s - 1 : -1 }); this.spawned++; }
        // move: the back bead pushes everything touching it
        if (C.length) {
          let v = this.v; if (this.lose) v = 26; else if (this.intro) { v = 11; if (C[0].s > this.L * 0.28) this.intro = 0; }
          else { const lead = C[0].s / this.L; if (lead > 0.85) v *= 0.75; }
          C[C.length - 1].s += v * dt;
          // magnets: a gap whose two ends match pulls the front part back
          for (let i = 0; i < C.length - 1; i++) {
            if (C[i].s - C[i + 1].s > 1.02 && C[i].c === C[i + 1].c && !this.lose) {
              let h = i; while (h > 0 && C[h - 1].s - C[h].s <= 1.02) h--;
              const pull = Math.min(9 * dt, C[i].s - C[i + 1].s - 1); for (let k = h; k <= i; k++) C[k].s -= pull;
              if (C[i].s - C[i + 1].s <= 1.001) { const combo = C[i].mag || 1; C[i].mag = 0; sfx(260, 0.05, 0.04, 'triangle'); if (this.matchAt(i, Math.max(2, combo))) break; }
            }
          }
          for (let k = C.length - 2; k >= 0; k--) if (C[k].s < C[k + 1].s + 1) C[k].s = C[k + 1].s + 1;
          for (const b of C) if (b.ins) { b.ins -= dt; if (b.ins <= 0) { b.ins = 0; const i = C.indexOf(b); if (!this.matchAt(i, 1) && i > 0) C[i - 1].mag = 0; } }
          if (!this.lose && C[0].s >= this.L) { this.lose = true; this.flash = 0.5; this.shake = 0.6; sfx(140, 0.6, 0.08, 'sawtooth'); }
          if (this.lose) { while (C.length && C[0].s >= this.L) C.shift(); if (!C.length) { QG.over(this, KEY); this.msg = 'Swallowed by the whirlpool.'; } }
          if (!this.lose && C.length && this.L - C[0].s < 8 && Math.floor(this.t * 2) !== Math.floor((this.t - dt) * 2)) sfx(180, 0.08, 0.03, 'square');
        }
        // shots
        for (const sh of this.shots) {
          sh.x += sh.vx * dt; sh.y += sh.vy * dt; if (sh.done) continue;
          for (let i = 0; i < C.length; i++) { const b = C[i]; if (b.s < 0 || b.ins) continue; const [x, y] = this.pos(b.s); if ((x - sh.x) ** 2 + (y - sh.y) ** 2 < (this.D * 0.86) ** 2) { this.insert(sh, i); sh.done = true; break; } }
        }
        this.shots = this.shots.filter(s => !s.done && s.x > -40 && s.x < this.w + 40 && s.y > -this.oy - 40 && s.y < this.h + 40);
        if (!this.lose && this.spawned >= this.N && !C.length && !this.shots.length) { this.clearT = 0.001; const bonus = 200 * this.lvl; this.score += bonus; this.floats.push({ t: 'REEF CLEAR +' + bonus, x: this.cx, y: this.cy - 60, age: 0, c: 'good' }); JING('win'); }
      },
      bead(c, x, y, r, col) {
        c.fillStyle = 'rgba(0,20,30,.35)'; c.beginPath(); c.arc(x + r * 0.12, y + r * 0.2, r, 0, TAU); c.fill();
        const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.28, PAL[col]); g.addColorStop(1, 'rgba(0,0,0,.55)');
        c.fillStyle = PAL[col]; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = g; c.globalAlpha = 0.85; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.globalAlpha = 1;
        c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = Math.max(1, r * 0.12); c.beginPath(); c.arc(x, y, r * 0.55, Math.PI * 0.15, Math.PI * 0.85); c.stroke();
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, P = this.P, D = this.D, r = D / 2;
        let g = c.createLinearGradient(0, -this.oy, 0, h); g.addColorStop(0, '#0d6e8a'); g.addColorStop(0.55, '#06405a'); g.addColorStop(1, '#031f2f'); c.fillStyle = g; c.fillRect(-this.ox, -this.oy, this.W, this.H);
        c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 5; k++) { const x = w * (0.1 + k * 0.22) + Math.sin(this.t * 0.3 + k) * 30; c.fillStyle = 'rgba(160,230,255,.05)'; c.beginPath(); c.moveTo(x - 20, -this.oy); c.lineTo(x + 30, -this.oy); c.lineTo(x + 110, h); c.lineTo(x + 20, h); c.closePath(); c.fill(); } c.restore();
        // seaweed + coral at the edges
        for (let k = 0; k < 6; k++) { const x = k < 3 ? 8 + k * 14 : w - 8 - (k - 3) * 14, hh = h * (0.12 + (k % 3) * 0.05); c.strokeStyle = k % 2 ? '#2f9e5b' : '#46b86b'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, h); for (let y = 0; y < hh; y += 8) c.lineTo(x + Math.sin(this.t * 1.5 + y * 0.05 + k) * 6, h - y); c.stroke(); }
        c.fillStyle = '#ff7b8a'; [[w * 0.12, h - 6], [w * 0.88, h - 4]].forEach(([x, y]) => { for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + (k - 2) * 7, y - 10 - (k % 2) * 8, 6, 0, TAU); c.fill(); } });
        c.fillStyle = 'rgba(220,245,255,.35)'; this.bub.forEach(b => { c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fill(); });
        // groove
        c.lineCap = 'round'; c.lineJoin = 'round';
        const stroke = (lw, col) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (let i = 3; i < P.length; i += 3) c.lineTo(P[i][0], P[i][1]); c.lineTo(this.end[0], this.end[1]); c.stroke(); };
        stroke(D * 1.3, 'rgba(0,15,25,.35)'); stroke(D * 1.08, 'rgba(232,214,160,.28)'); stroke(D * 0.12, 'rgba(255,240,200,.18)');
        // whirlpool
        const [ex, ey] = this.end, danger = this.C.length && this.L - this.C[0].s < 10 ? 0.5 + 0.5 * Math.sin(this.t * 10) : 0;
        c.fillStyle = '#010d14'; c.beginPath(); c.arc(ex, ey, r * 1.5, 0, TAU); c.fill();
        c.strokeStyle = danger ? 'rgba(255,90,90,' + (0.4 + danger * 0.5) + ')' : 'rgba(120,220,255,.55)'; c.lineWidth = 2;
        for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(ex, ey, r * (0.6 + k * 0.4), this.t * (3 + k) + k, this.t * (3 + k) + k + Math.PI * 1.2); c.stroke(); }
        // chain
        for (let i = this.C.length - 1; i >= 0; i--) { const b = this.C[i]; if (b.s < -0.5) continue; let [x, y] = this.pos(Math.max(0, b.s)); if (b.ins) { const k = b.ins / 0.12; x = x + (b.fx - x) * k; y = y + (b.fy - y) * k; } this.bead(c, x, y, r * 0.96, b.c); }
        for (const s of this.shots) this.bead(c, s.x, s.y, r * 0.96, s.c);
        // clam shooter
        const cx = this.cx, cy = this.cy, R = this.shR, a = this.aim;
        if (this.state === 'run') { c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2; c.setLineDash([4, 8]); c.beginPath(); c.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); c.lineTo(cx + Math.cos(a) * R * 5, cy + Math.sin(a) * R * 5); c.stroke(); c.setLineDash([]); }
        c.save(); c.translate(cx, cy); c.rotate(a + Math.PI / 2);
        c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(3, 6, R * 1.05, R * 0.95, 0, 0, TAU); c.fill();
        c.fillStyle = '#f3c9a8'; c.beginPath(); c.ellipse(0, R * 0.15, R, R * 0.7, 0, 0, Math.PI); c.fill();
        c.fillStyle = '#ffd9bd'; c.beginPath(); c.moveTo(-R, 0); for (let k = 0; k <= 10; k++) { const t = Math.PI + k / 10 * Math.PI; c.lineTo(Math.cos(t) * R * (k % 2 ? 1 : 0.93), Math.sin(t) * R * 0.95); } c.closePath(); c.fill();
        c.strokeStyle = 'rgba(160,90,60,.45)'; c.lineWidth = 1.5; for (let k = 1; k < 5; k++) { const t = Math.PI + k / 5 * Math.PI; c.beginPath(); c.moveTo(0, R * 0.05); c.lineTo(Math.cos(t) * R * 0.9, Math.sin(t) * R * 0.85); c.stroke(); }
        c.fillStyle = '#c2405e'; c.beginPath(); c.ellipse(0, R * 0.12, R * 0.72, R * 0.28, 0, 0, TAU); c.fill();
        c.restore();
        const px = cx + Math.cos(a) * R * 0.05, py = cy + Math.sin(a) * R * 0.05; this.bead(c, px, py, r * 0.92, this.cur);
        const nx = cx - Math.cos(a) * R * 0.75, ny = cy - Math.sin(a) * R * 0.75; c.fillStyle = PAL[this.nxt]; c.beginPath(); c.arc(nx, ny, r * 0.42, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke();
        QG.drawParts(c, this.fx);
        // HUD
        QG.T(c, String(this.score), 16, 26, FN(26), '#fff8e6', 'left'); QG.T(c, 'BEST ' + this.best, 16, 50, FN(11), 'rgba(255,248,230,.6)', 'left');
        QG.T(c, 'REEF ' + this.lvl, w - 16, 26, FN(18), '#ffd23f', 'right');
        const bw = Math.min(110, w * 0.3), prog = this.N ? this.spawned / this.N : 0; QG.rr(c, w - 16 - bw, 42, bw, 8, 4); c.fillStyle = 'rgba(255,255,255,.2)'; c.fill(); QG.rr(c, w - 16 - bw, 42, bw * prog, 8, 4); c.fillStyle = '#2fd3c2'; c.fill();
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }
  skin('beadreef', { bg: ['#0d6e8a', '#031f2f'], pat: 'none', patc: 'rgba(0,0,0,0)', fg: '#fff8e6', dim: '#9fd6e6', panel: '#06405a', pfg: '#fff8e6', dark: true, line: '#2fd3c2', lw: 0, r: 20, pal: ['#2fd3c2', '#ff5d73', '#ffd23f', '#9b6bff'], good: '#ffd23f', bad: '#ff5d73', font: '"Titan One","Lilita One",sans-serif', fw: 400, fs: 1, mono: 'Nunito,sans-serif', mw: 700, ms: 1, veil: 'rgba(3,31,47,.72)', vfg: '#fff8e6', slide: '#031f2f', sbgc: '#031f2f', sfg: '#fff8e6', sdim: '#9fd6e6', stag: '#2fd3c2', tsize: 30, tfw: 400, tls: '.01em', frame: '' });
  NEW_SLIDES.push(mk(makeBeads(SKINS.beadreef), 'Bead Reef', SKINS.beadreef, 'A chain of beads rolls down a spiral toward the whirlpool. Shoot from the clam, match three, and set up gap combos when the chain pulls itself back together.', '#matchthree #marbles #puzzle', 14.1e9, 2.9e9, 2.2e9, 'beads'));

