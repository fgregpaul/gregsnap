  /* ===== Plumb Line: rotate pipes to get the water from the tank to the drain ===== */
  function makePipes(sk) {
    const KEY = 'plumbline', rot = m => ((m << 1) | (m >> 3)) & 15, DIR = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];
    return Object.assign({
      sk, title: 'Plumb Line', how: 'Tap a pipe to turn it. Connect the tank on the left to the drain on the right.', fsAspect: 0.75,
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      lvl: QG.load(KEY, 1), n: 4, m: [], ang: [], wet: new Set(), rs: 0, rd: 0, won: 0, moves: 0, flow: 0, btn: null,
      geom() { const n = this.n; this.cs = Math.floor(Math.min((this.w - 70) / n, (this.h - 220) / n)); this.bx = (this.w - this.cs * n) / 2; this.by = 110 + Math.max(0, (this.h - 230 - this.cs * n) / 2); this.btn = { x: this.w / 2 - 60, y: this.by + this.cs * n + 22, w: 120, h: 38 }; },
      layout() { this.geom(); },
      reset() {
        const n = this.n = Math.min(4 + Math.floor((this.lvl - 1) / 2), 8); this.rs = (Math.random() * n) | 0; this.rd = (Math.random() * n) | 0;
        let path = null; for (let t = 0; t < 400 && !path; t++) { const seen = new Set(), p = []; const walk = (x, y) => { p.push([x, y]); seen.add(x + ',' + y); if (x === n - 1 && y === this.rd) return true; for (const [dx, dy] of shuf([[1, 0], [0, 1], [0, -1], [-1, 0], [1, 0]])) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= n || Y >= n || seen.has(X + ',' + Y)) continue; if (walk(X, Y)) return true; } p.pop(); return false; }; if (walk(0, this.rs) && p.length >= n + Math.min(this.lvl, n * 2)) path = p; }
        if (!path) { path = []; for (let x = 0; x < n; x++) path.push([x, this.rs]); this.rd = this.rs; }
        this.m = new Array(n * n).fill(0); const bit = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1]; return dx === 1 ? 2 : dx === -1 ? 8 : dy === 1 ? 4 : 1; };
        path.forEach((p, i) => { let mm = 0; mm |= i === 0 ? 8 : bit(p, path[i - 1]); mm |= i === path.length - 1 ? 2 : bit(p, path[i + 1]); this.m[p[1] * n + p[0]] = mm; });
        for (let i = 0; i < n * n; i++) if (!this.m[i]) this.m[i] = pick([5, 10, 3, 6, 12, 9, 7, 14, 3, 6]);
        this.ang = new Array(n * n).fill(0); for (let i = 0; i < n * n; i++) { const k = (Math.random() * 4) | 0; for (let j = 0; j < k; j++) this.m[i] = rot(this.m[i]); }
        this.moves = 0; this.won = 0; this.flow = 0; this.calc(); if (this.wetDrain()) return this.reset(); this.geom(); if (this.state !== 'run') this.state = 'ready';
      },
      enter() { if (!this.m.length) this.reset(); },
      calc() { const n = this.n, s = this.rs * n, w = new Set(); if (this.m[s] & 8) { const q = [s]; w.add(s); for (let i = 0; i < q.length; i++) { const k = q[i], x = k % n, y = (k / n) | 0; DIR.forEach(([dx, dy, b, ob]) => { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= n || Y >= n) return; const j = Y * n + X; if ((this.m[k] & b) && (this.m[j] & ob) && !w.has(j)) { w.add(j); q.push(j); } }); } } this.wet = w; },
      wetDrain() { const k = this.rd * this.n + this.n - 1; return this.wet.has(k) && (this.m[k] & 2); },
      tap(p) {
        if (this.won) { if (this.won > 0.8) { this.lvl++; QG.save(KEY, this.lvl); this.reset(); this.state = 'run'; } return; }
        if (QG.hit(this.btn, p)) { this.reset(); this.state = 'run'; return; }
        const x = Math.floor((p[0] - this.bx) / this.cs), y = Math.floor((p[1] - this.by) / this.cs); if (x < 0 || y < 0 || x >= this.n || y >= this.n) return; const i = y * this.n + x;
        this.m[i] = rot(this.m[i]); this.ang[i] = -Math.PI / 2; this.moves++; sfx(330, 0.03, 0.04, 'square'); const before = this.wet.size; this.calc(); if (this.wet.size > before) sfx(520, 0.06, 0.03, 'sine');
        if (this.wetDrain()) { this.won = 0.01; this.score = this.lvl; setTimeout(() => JING('win'), 300); }
      },
      bind(cv) { cv.addEventListener('pointerdown', e => { if (this.kick()) return; this.tap(ptrPos(cv, e)); }); },
      tick(dt) { this.decay(dt); this.flow += dt; if (this.won) this.won += dt; for (let i = 0; i < this.ang.length; i++) if (this.ang[i]) { this.ang[i] = Math.min(0, this.ang[i] + dt * 14); } },
      pipe(c, x, y, cs, m, wet, a) {
        c.save(); c.translate(x + cs / 2, y + cs / 2); c.rotate(a); const t = cs * 0.26, L = cs / 2;
        const seg = (col, wd) => { c.strokeStyle = col; c.lineWidth = wd; c.lineCap = 'butt'; c.beginPath(); DIR.forEach(([dx, dy, b]) => { if (m & b) { c.moveTo(0, 0); c.lineTo(dx * L, dy * L); } }); c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(0, 0, wd / 2, 0, TAU); c.fill(); };
        seg('#2f3a40', t + 6); seg('#9aa7ad', t); if (wet) { seg('#29a8ff', t * 0.55); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.setLineDash([4, 8]); c.lineDashOffset = -this.flow * 30; c.beginPath(); DIR.forEach(([dx, dy, b]) => { if (m & b) { c.moveTo(0, 0); c.lineTo(dx * L, dy * L); } }); c.stroke(); c.setLineDash([]); }
        DIR.forEach(([dx, dy, b]) => { if (m & b) { c.fillStyle = '#c47a3a'; c.save(); c.translate(dx * L * 0.9, dy * L * 0.9); c.rotate(dx ? Math.PI / 2 : 0); c.fillRect(-t / 2 - 3, -3, t + 6, 6); c.restore(); } });
        c.restore();
      },
      draw() {
        const c = this.ctx, w = this.w, n = this.n, cs = this.cs, bx = this.bx, by = this.by;
        QG.T(c, 'JOB #' + this.lvl, w / 2, 38, QG.F(24, '"Bungee",sans-serif'), '#f2e8cf');
        QG.T(c, n + '×' + n + ' basement  ·  ' + this.moves + ' turns', w / 2, 68, QG.F(12, '"IBM Plex Mono",monospace'), 'rgba(242,232,207,.7)');
        QG.rr(c, bx - 8, by - 8, cs * n + 16, cs * n + 16, 10); c.fillStyle = '#1c2428'; c.fill();
        for (let i = 0; i < n * n; i++) { const x = bx + (i % n) * cs, y = by + ((i / n) | 0) * cs; c.fillStyle = ((i % n) + ((i / n) | 0)) % 2 ? '#26343a' : '#2a3a41'; c.fillRect(x, y, cs, cs); }
        for (let i = 0; i < n * n; i++) { const x = bx + (i % n) * cs, y = by + ((i / n) | 0) * cs; this.pipe(c, x, y, cs, this.m[i], this.wet.has(i), this.ang[i] || 0); }
        const ty = by + this.rs * cs + cs / 2, dy = by + this.rd * cs + cs / 2;
        c.fillStyle = '#c47a3a'; c.fillRect(4, ty - cs * 0.13, bx - 4, cs * 0.26); c.fillStyle = '#29a8ff'; c.fillRect(4, ty - cs * 0.07, bx - 4, cs * 0.14);
        QG.rr(c, -4, ty - 30, 22, 60, 6); c.fillStyle = '#5c6b73'; c.fill(); c.fillStyle = '#29a8ff'; c.fillRect(-2, ty - 10, 18, 38);
        c.fillStyle = '#c47a3a'; c.fillRect(bx + cs * n, dy - cs * 0.13, w - bx - cs * n, cs * 0.26); if (this.won) { c.fillStyle = '#29a8ff'; c.fillRect(bx + cs * n, dy - cs * 0.07, w - bx - cs * n, cs * 0.14); }
        c.fillStyle = '#1c2428'; c.beginPath(); c.arc(w - 10, dy, 14, 0, TAU); c.fill(); c.strokeStyle = '#9aa7ad'; c.lineWidth = 2; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(w - 18, dy + k * 5); c.lineTo(w - 2, dy + k * 5); c.stroke(); }
        QG.btn(c, this.btn, 'New layout', { fill: '#3b4a51', fg: '#f2e8cf', font: QG.F(12, '"Bungee",sans-serif'), r: 8 });
        if (this.won) { c.fillStyle = 'rgba(20,28,32,.8)'; c.fillRect(0, this.h * 0.4, w, 110); QG.T(c, 'Flowing!', w / 2, this.h * 0.4 + 44, QG.F(30, '"Bungee",sans-serif'), '#29a8ff'); QG.T(c, this.moves + ' turns  ·  tap for the next job', w / 2, this.h * 0.4 + 80, QG.F(12, '"IBM Plex Mono",monospace'), '#f2e8cf'); }
        endVeil(this);
      }
    }, MIX);
  }
  skin('plumb', { bg: ['#34454d', '#1c2428'], pat: 'none', fg: '#f2e8cf', dim: '#9aa7ad', panel: '#26343a', pfg: '#f2e8cf', dark: true, line: '#c47a3a', lw: 2, r: 6, pal: ['#29a8ff', '#c47a3a', '#9aa7ad', '#f2e8cf'], good: '#29a8ff', bad: '#e5533d', font: '"Bungee",sans-serif', fw: 400, fs: 0.9, mono: '"IBM Plex Mono",monospace', mw: 500, ms: 0.95, veil: 'rgba(28,36,40,.78)', vfg: '#f2e8cf', slide: '#1c2428', sbgc: '#1c2428', sfg: '#f2e8cf', sdim: '#9aa7ad', stag: '#29a8ff', tsize: 22, tfw: 400, tls: '.02em', frame: '' });
  NEW_SLIDES.push(mk(makePipes(SKINS.plumb), 'Plumb Line', SKINS.plumb, 'You\'re the plumber now. Turn the pipes until water runs from the tank to the drain. The water shows you how far you\'ve got. Basements get bigger.', '#pipes #puzzle #plumbing', 9.1e9, 1.1e9, 1.0e9, 'pipes'));

