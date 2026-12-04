  /* ===== Sled Line: draw the hill, then let the sledder ride it (inspired by line-drawing sled toys; original levels and art) ===== */
  function makeSled(sk) {
    const KEY = 'sledline', WW = 100, WH = 150, RR = 2.2, GRAV = 95;
    /* levels in a 100 x 150 world: s = start, f = flag, st = stars, rock = solid segments, spk = spike segments, ink = how much line you can draw */
    const LV = [
      { n: 'First Run', s: [10, 17], f: [86, 120], st: [[36, 46], [56, 78], [72, 104]], rock: [[2, 20, 22, 26], [70, 124, 99, 124]], spk: [], ink: 260 },
      { n: 'Mind the Gap', s: [10, 27], f: [86, 140], st: [[40, 50], [52, 67], [91, 104]], rock: [[2, 24, 24, 33], [42, 72, 62, 72], [74, 144, 99, 144]], spk: [], ink: 240 },
      { n: 'Over the Wall', s: [10, 12], f: [70, 140], st: [[34, 27], [52, 50], [80, 88]], rock: [[2, 9, 22, 17], [50, 62, 50, 150], [58, 144, 84, 144]], spk: [], ink: 240 },
      { n: 'Spike Pit', s: [8, 17], f: [90, 95], st: [[37, 48], [50, 74], [70, 86]], rock: [[0, 14, 18, 22], [80, 99, 99, 99]], spk: [[16, 132, 84, 132]], ink: 230 },
      { n: 'Switchback', s: [48, 9], f: [12, 140], st: [[76, 38], [62, 86], [28, 118]], rock: [[40, 12, 60, 18], [0, 144, 26, 144]], spk: [[40, 148, 100, 148]], ink: 300 },
      { n: 'Under the Thorns', s: [7, 10], f: [90, 140], st: [[28, 92], [46, 108], [62, 115]], rock: [[0, 6, 16, 14], [80, 144, 99, 144]], spk: [[44, 24, 44, 102]], ink: 300 },
      { n: 'Ski Jump', s: [8, 38], f: [90, 80], st: [[40, 66], [60, 60], [76, 58]], rock: [[0, 36, 18, 44], [80, 84, 99, 84], [80, 84, 80, 150]], spk: [[0, 148, 80, 148]], ink: 160 },
      { n: 'Zig Zag', s: [8, 30], f: [50, 140], st: [[84, 64], [14, 98], [64, 122]], rock: [[0, 40, 64, 54], [100, 72, 36, 86], [0, 104, 64, 116], [30, 144, 70, 144]], spk: [[72, 141, 100, 141]], ink: 200 },
      { n: 'Needle', s: [8, 10], f: [90, 140], st: [[50, 70], [50, 90], [50, 110]], rock: [[0, 6, 18, 14], [80, 144, 99, 144]], spk: [[40, 40, 40, 128], [60, 40, 60, 128]], ink: 280 },
      { n: 'Long Way Down', s: [90, 6], f: [90, 142], st: [[12, 40], [84, 81], [14, 122]], rock: [[82, 10, 99, 4], [80, 146, 99, 146]], spk: [[30, 60, 70, 60], [30, 100, 70, 100]], ink: 500 },
      { n: 'Little Hops', s: [8, 10], f: [92, 136], st: [[37, 38], [55, 70], [78, 96]], rock: [[0, 6, 18, 14], [86, 140, 99, 140]], spk: [[18, 70, 40, 70], [42, 100, 64, 100], [64, 128, 86, 128]], ink: 230 },
      { n: 'The Summit', s: [50, 6], f: [50, 144], st: [[86, 46], [14, 92], [30, 120]], rock: [[44, 8, 58, 12], [40, 148, 60, 148]], spk: [[30, 30, 70, 30], [0, 140, 36, 140], [64, 140, 100, 140], [40, 75, 60, 75]], ink: 400 },
    ];
    for (const L of LV) for (const r of L.rock) { const x0 = Math.min(r[0], r[2]), x1 = Math.max(r[0], r[2]); if (L.s[0] >= x0 && L.s[0] <= x1 && x1 > x0) { const y = r[1] + (r[3] - r[1]) * (L.s[0] - r[0]) / (r[2] - r[0]); if (y > L.s[1] - 6 && y < L.s[1] + 8) { L.s[1] = y - RR - 0.6; break; } } } /* sit the sledder on its start ledge */
    const F = (s, wt) => QG.F(s, '"Fredoka","Lilita One",sans-serif', wt || 700);
    const sv = QG.load(KEY, { lvl: 0, stars: [] });
    const segD = (px, py, s) => { const dx = s[2] - s[0], dy = s[3] - s[1], L2 = dx * dx + dy * dy; let t = L2 ? ((px - s[0]) * dx + (py - s[1]) * dy) / L2 : 0; t = clamp(t, 0, 1); const cx = s[0] + dx * t, cy = s[1] + dy * t; return [Math.hypot(px - cx, py - cy), cx, cy]; };
    return Object.assign({
      sk, hold: true, title: 'Sled Line', how: 'Draw a line with your finger, then tap GO. The sledder rides whatever you drew. Grab the stars, reach the flag, avoid the red spikes.', fsAspect: 0.72,
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], rec: sv,
      lvl: 0, mode: 'edit', strokes: [], cur: null, R: null, got: [], msgT: 0, note: '', snow: [], t: 0, won: false,
      totalStars() { return this.rec.stars.reduce((a, b) => a + (b || 0), 0); },
      layout() {
        const top = 64, bot = 76; this.sc = Math.min(this.w / WW, (this.h - top - bot) / WH); this.wx = (this.w - WW * this.sc) / 2; this.wy = top + (this.h - top - bot - WH * this.sc) / 2;
        const by = this.h - 44, bw = Math.min(96, (this.w - 40) / 3); this.B = { undo: { x: this.w / 2 - bw * 1.5 - 8, y: by - 22, w: bw, h: 44 }, clear: { x: this.w / 2 - bw / 2, y: by - 22, w: bw, h: 44 }, go: { x: this.w / 2 + bw / 2 + 8, y: by - 22, w: bw, h: 44 }, prev: { x: 6, y: 14, w: 36, h: 36 }, next: { x: this.w - 42, y: 14, w: 36, h: 36 } };
        if (!this.snow.length) for (let i = 0; i < 40; i++) this.snow.push([Math.random(), Math.random(), rand(1, 2.6), rand(0.02, 0.06)]);
      },
      reset() { this.lvl = Math.min(this.rec.lvl, LV.length - 1); this.load(); this.score = this.totalStars(); this.best = this.score; },
      enter() { if (this.state !== 'run') { this.reset(); this.state = 'ready'; } },
      load() { this.strokes = []; this.cur = null; this.mode = 'edit'; this.R = null; this.got = []; this.won = false; this.note = ''; },
      L() { return LV[this.lvl]; },
      inkUsed() { let n = 0; for (const s of this.strokes) for (let i = 1; i < s.length; i++) n += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); if (this.cur) for (let i = 1; i < this.cur.length; i++) n += Math.hypot(this.cur[i][0] - this.cur[i - 1][0], this.cur[i][1] - this.cur[i - 1][1]); return n; },
      segs() { const out = this.L().rock.slice(); for (const s of this.strokes) for (let i = 1; i < s.length; i++) out.push([s[i - 1][0], s[i - 1][1], s[i][0], s[i][1]]); return out; },
      go() { const S = this.L().s; this.mode = 'ride'; this.R = { x: S[0], y: S[1], vx: 0, vy: 0, a: 0, ground: 0, still: 0, t: 0, crash: 0 }; this.got = []; this.segC = this.segs(); sfx(520, 0.08, 0.05, 'triangle'); },
      stop(note) { this.mode = 'edit'; this.R = null; this.got = []; if (note) { this.note = note; this.msgT = 1.8; } },
      win() {
        this.won = true; this.mode = 'won'; const n = this.got.length, L = this.lvl;
        this.rec.stars[L] = Math.max(this.rec.stars[L] || 0, n); this.rec.lvl = Math.max(this.rec.lvl, Math.min(LV.length - 1, L + 1)); QG.save(KEY, this.rec);
        this.score = this.totalStars(); this.best = this.score; JING('win', this); this.wonT = 0;
      },
      w2s(x, y) { return [this.wx + x * this.sc, this.wy + y * this.sc]; },
      s2w(p) { return [(p[0] - this.wx) / this.sc, (p[1] - this.wy) / this.sc]; },
      sim(dt) {
        const R = this.R, L = this.L(), segs = this.segC, n = 10, h = dt / n;
        for (let k = 0; k < n; k++) {
          R.vy += GRAV * h; R.x += R.vx * h; R.y += R.vy * h; R.ground = Math.max(0, R.ground - h);
          for (const s of segs) {
            const [d, cx, cy] = segD(R.x, R.y, s); if (d >= RR || d < 1e-6) continue;
            const nx = (R.x - cx) / d, ny = (R.y - cy) / d; R.x = cx + nx * RR; R.y = cy + ny * RR;
            const vn = R.vx * nx + R.vy * ny; if (vn < 0) { R.vx -= nx * vn * 1.05; R.vy -= ny * vn * 1.05; if (vn < -70) { R.crash++; } }
            R.ground = 0.08; R.nx = nx; R.ny = ny;
          }
          for (const s of L.spk) if (segD(R.x, R.y, s)[0] < RR + 0.6) return 'spike';
          const sp = Math.hypot(R.vx, R.vy); if (sp > 160) { R.vx *= 160 / sp; R.vy *= 160 / sp; }
          if (R.ground > 0) { R.vx *= 1 - 0.06 * h; R.vy *= 1 - 0.06 * h; }
        }
        R.t += dt;
        L.st.forEach((s, i) => { if (!this.got.includes(i) && Math.hypot(R.x - s[0], R.y - s[1]) < 5) { this.got.push(i); sfx(1200 + i * 200, 0.12, 0.05, 'sine'); this.floats.push({ t: '★', x: this.w2s(s[0], s[1])[0], y: this.w2s(s[0], s[1])[1], age: 0, c: '#ffd23f' }); } });
        if (Math.abs(R.x - L.f[0]) < 4.5 && R.y > L.f[1] - 20 && R.y < L.f[1] + 3) return 'flag';
        if (R.y > WH + 30 || R.x < -30 || R.x > WW + 30) return 'out';
        const sp = Math.hypot(R.vx, R.vy); if (sp < 2 && R.ground > 0) { R.still += dt; if (R.still > 1.6) return 'stuck'; } else R.still = 0;
        if (R.t > 40) return 'stuck';
        if (R.ground > 0) { const ta = Math.atan2(R.nx, -R.ny); R.a += QG.ad(ta, R.a) * Math.min(1, dt * 12); }
        return null;
      },
      bind(cv) {
        const pos = e => ptrPos(cv, e);
        cv.addEventListener('pointerdown', e => {
          if (this.kick()) return; if (this.state !== 'run') return;
          const p = pos(e), B = this.B;
          if (this.mode === 'won') { if (QG.hit(this.nb, p)) { if (this.lvl < LV.length - 1) this.lvl++; this.load(); } else if (QG.hit(this.rb, p)) { this.load(); } return; }
          if (QG.hit(B.prev, p)) { if (this.lvl > 0) { this.lvl--; this.load(); sfx(400, 0.04, 0.03); } return; }
          if (QG.hit(B.next, p)) { if (this.lvl < this.rec.lvl && this.lvl < LV.length - 1) { this.lvl++; this.load(); sfx(500, 0.04, 0.03); } return; }
          if (QG.hit(B.go, p)) { if (this.mode === 'ride') this.stop(); else this.go(); return; }
          if (this.mode === 'ride') return;
          if (QG.hit(B.undo, p)) { this.strokes.pop(); sfx(300, 0.04, 0.03); return; }
          if (QG.hit(B.clear, p)) { this.strokes = []; sfx(250, 0.06, 0.03); return; }
          const w = this.s2w(p); if (this.inkUsed() >= this.L().ink) { this.note = 'out of ink'; this.msgT = 1.2; return; }
          this.cur = [w]; this.curId = e.pointerId;
        });
        cv.addEventListener('pointermove', e => {
          if (!this.cur || e.pointerId !== this.curId) return; const w = this.s2w(pos(e)), last = this.cur[this.cur.length - 1], d = Math.hypot(w[0] - last[0], w[1] - last[1]);
          if (d < 1.6) return; const left = this.L().ink - this.inkUsed(); if (left <= 0) return;
          if (d > left) { const k = left / d; w[0] = last[0] + (w[0] - last[0]) * k; w[1] = last[1] + (w[1] - last[1]) * k; }
          this.cur.push(w);
        });
        const up = e => { if (this.cur && e.pointerId === this.curId) { if (this.cur.length > 1) { this.strokes.push(this.cur); sfx(700, 0.03, 0.02, 'sine'); } this.cur = null; } };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      },
      key(e) {
        if (e.type !== 'keydown') return false;
        if (e.code === 'Space' || e.code === 'Enter') { if (!this.kick()) { if (this.mode === 'won') { if (this.lvl < LV.length - 1) this.lvl++; this.load(); } else if (this.mode === 'ride') this.stop(); else this.go(); } return true; }
        if (e.code === 'KeyZ' || e.code === 'Backspace') { if (this.mode === 'edit') this.strokes.pop(); return true; }
        return false;
      },
      tick(dt) {
        this.decay(dt); this.t += dt; this.msgT = Math.max(0, this.msgT - dt);
        for (const s of this.snow) { s[1] += s[3] * dt; s[0] += Math.sin(this.t + s[2] * 3) * 0.004 * dt; if (s[1] > 1) { s[1] = 0; s[0] = Math.random(); } }
        if (this.state !== 'run') return;
        if (this.mode === 'won') { this.wonT += dt; return; }
        if (this.mode !== 'ride') return;
        this.acc = Math.min(0.1, (this.acc || 0) + dt); let r = null;
        while (this.acc >= 1 / 60 && !r && this.mode === 'ride') { this.acc -= 1 / 60; r = this.sim(1 / 60); }
        if (r === 'flag') this.win();
        else if (r) { this.shake = 0.5; sfx(r === 'spike' ? 160 : 220, 0.25, 0.05, 'sawtooth'); this.stop(r === 'spike' ? 'ouch, spikes!' : r === 'stuck' ? 'stuck! draw a steeper line' : 'wiped out'); }
      },
      drawSled(c, x, y, a, s) {
        c.save(); c.translate(x, y); c.rotate(a);
        c.strokeStyle = '#5a3418'; c.lineWidth = s * 0.18; c.lineCap = 'round'; c.beginPath(); c.moveTo(-s * 1.3, s * 0.8); c.lineTo(s * 1.1, s * 0.8); c.quadraticCurveTo(s * 1.6, s * 0.8, s * 1.5, s * 0.2); c.stroke();
        c.fillStyle = '#c0392b'; QG.rr(c, -s * 1.2, s * 0.15, s * 2.3, s * 0.45, s * 0.12); c.fill();
        c.fillStyle = '#2f6fd6'; QG.rr(c, -s * 0.55, -s * 1.1, s * 1.0, s * 1.3, s * 0.35); c.fill();
        c.fillStyle = '#f2c9a0'; c.beginPath(); c.arc(s * 0.0, -s * 1.45, s * 0.45, 0, TAU); c.fill();
        c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(0, -s * 1.62, s * 0.46, Math.PI, TAU); c.fill(); c.beginPath(); c.arc(-s * 0.1, -s * 2.15, s * 0.16, 0, TAU); c.fill();
        c.strokeStyle = '#e8483a'; c.lineWidth = s * 0.22; c.beginPath(); c.moveTo(-s * 0.4, -s * 1.0); c.lineTo(s * 0.35, -s * 1.0); c.lineTo(-s * 0.9 + Math.sin(this.t * 14) * s * 0.15, -s * 0.85); c.stroke();
        c.fillStyle = '#222'; c.beginPath(); c.arc(s * 0.2, -s * 1.45, s * 0.07, 0, TAU); c.fill();
        c.restore();
      },
      btn(c, b, label, on) { c.fillStyle = on ? '#2f6fd6' : '#ffffff'; QG.rr(c, b.x, b.y, b.w, b.h, 14); c.fill(); c.strokeStyle = '#1d2a4a'; c.lineWidth = 2.5; c.stroke(); QG.T(c, label, b.x + b.w / 2, b.y + b.h / 2 + 1, F(15), on ? '#fff' : '#1d2a4a'); },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, L = this.L(), sc = this.sc;
        const sky = c.createLinearGradient(0, -this.oy, 0, this.H); sky.addColorStop(0, '#bfe3ff'); sky.addColorStop(1, '#f2f8ff'); c.fillStyle = sky; c.fillRect(-this.ox, -this.oy, this.W, this.H);
        c.fillStyle = '#dcecf8'; c.beginPath(); c.moveTo(-this.ox, h); for (let x = -this.ox; x <= this.W; x += 20) c.lineTo(x, h * 0.62 + Math.sin(x * 0.012) * 30 + Math.sin(x * 0.031) * 14); c.lineTo(this.W, this.H); c.lineTo(-this.ox, this.H); c.fill();
        c.fillStyle = 'rgba(255,255,255,.9)'; for (const s of this.snow) c.fillRect(-this.ox + s[0] * this.W, -this.oy + s[1] * this.H, s[2], s[2]);
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 5, rand(-1, 1) * this.shake * 5);
        c.strokeStyle = 'rgba(29,42,74,.12)'; c.lineWidth = 1; c.setLineDash([3, 5]); c.strokeRect(this.wx, this.wy, WW * sc, WH * sc); c.setLineDash([]);
        c.lineCap = 'round';
        for (const s of L.rock) { const a = this.w2s(s[0], s[1]), b = this.w2s(s[2], s[3]); c.strokeStyle = '#6a7486'; c.lineWidth = Math.max(5, sc * 2.4); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = Math.max(2, sc * 0.9); c.beginPath(); c.moveTo(a[0], a[1] - sc * 0.7); c.lineTo(b[0], b[1] - sc * 0.7); c.stroke(); }
        for (const s of L.spk) { const a = this.w2s(s[0], s[1]), b = this.w2s(s[2], s[3]), len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.floor(len / (sc * 3))), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len; c.fillStyle = '#e8483a'; for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, mx = a[0] + (b[0] - a[0]) * (t0 + t1) / 2, my = a[1] + (b[1] - a[1]) * (t0 + t1) / 2; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0); c.lineTo(mx - uy * sd * sc * 2.4, my + ux * sd * sc * 2.4); c.lineTo(a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1); c.fill(); } } c.strokeStyle = '#9a2a22'; c.lineWidth = 2; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
        const drawStroke = s => { c.beginPath(); s.forEach((p, i) => { const q = this.w2s(p[0], p[1]); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.stroke(); };
        c.strokeStyle = '#1d2a4a'; c.lineWidth = Math.max(2.5, sc * 0.9); c.lineJoin = 'round'; for (const s of this.strokes) drawStroke(s); if (this.cur) { c.strokeStyle = '#2f6fd6'; drawStroke(this.cur); }
        L.st.forEach((s, i) => { if (this.got.includes(i)) return; const [x, y] = this.w2s(s[0], s[1]), r = Math.max(7, sc * 3) * (1 + Math.sin(this.t * 4 + i) * 0.08); c.fillStyle = '#ffd23f'; c.strokeStyle = '#b8860b'; c.lineWidth = 2; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); c.stroke(); });
        { const [x, y] = this.w2s(L.f[0], L.f[1]), ph = Math.max(28, sc * 14); c.strokeStyle = '#5a3418'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - ph); c.stroke(); const fw = ph * 0.6, fh = ph * 0.38, wv = Math.sin(this.t * 5) * 2; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#1d2a4a' : '#fff'; c.fillRect(x + i * fw / 4, y - ph + j * fh / 2 + wv * i / 4, fw / 4 + 0.5, fh / 2 + 0.5); } }
        const S = this.R ? [this.R.x, this.R.y] : L.s, ang = this.R ? this.R.a : 0.3, sp = this.w2s(S[0], S[1]); this.drawSled(c, sp[0], sp[1] + sc * 0.4, ang, Math.max(5, sc * 1.8));
        c.restore();
        QG.T(c, (this.lvl + 1) + '. ' + L.n, w / 2, 24, F(16), '#1d2a4a');
        const have = this.rec.stars[this.lvl] || 0; QG.T(c, '★'.repeat(have) + '☆'.repeat(3 - have) + '   total ★ ' + this.totalStars(), w / 2, 46, F(11, 600), '#b8860b');
        const B = this.B; c.globalAlpha = this.lvl > 0 ? 1 : 0.25; QG.T(c, '◀', B.prev.x + 18, B.prev.y + 18, F(20), '#1d2a4a'); c.globalAlpha = this.lvl < this.rec.lvl && this.lvl < LV.length - 1 ? 1 : 0.25; QG.T(c, '▶', B.next.x + 18, B.next.y + 18, F(20), '#1d2a4a'); c.globalAlpha = 1;
        const ink = 1 - this.inkUsed() / L.ink, ix = w / 2 - 80, iy = h - 82; c.fillStyle = 'rgba(29,42,74,.15)'; QG.rr(c, ix, iy, 160, 7, 4); c.fill(); c.fillStyle = ink > 0.15 ? '#2f6fd6' : '#e8483a'; QG.rr(c, ix, iy, 160 * Math.max(0, ink), 7, 4); c.fill(); QG.T(c, 'ink', ix - 8, iy + 4, F(10, 600), '#1d2a4a', 'right');
        if (this.state === 'run' && this.mode !== 'won') { this.btn(c, B.undo, 'UNDO', false); this.btn(c, B.clear, 'CLEAR', false); this.btn(c, B.go, this.mode === 'ride' ? 'STOP' : 'GO ▶', true); }
        if (this.msgT > 0 && this.note) { c.globalAlpha = Math.min(1, this.msgT * 2); QG.T(c, this.note, w / 2, h * 0.5, F(18), '#e8483a'); c.globalAlpha = 1; }
        if (this.mode === 'won') {
          const n = this.got.length, cx = w / 2, cy = h * 0.42; c.fillStyle = 'rgba(255,255,255,.92)'; QG.rr(c, cx - 140, cy - 80, 280, 190, 20); c.fill(); c.strokeStyle = '#1d2a4a'; c.lineWidth = 3; c.stroke();
          QG.T(c, 'Nice run!', cx, cy - 50, F(24), '#1d2a4a');
          for (let i = 0; i < 3; i++) { const on = i < n && this.wonT > 0.3 + i * 0.25; QG.T(c, on ? '★' : '☆', cx + (i - 1) * 46, cy, F(40), on ? '#ffd23f' : '#c8d0dc'); }
          this.nb = { x: cx + 6, y: cy + 40, w: 120, h: 44 }; this.rb = { x: cx - 126, y: cy + 40, w: 120, h: 44 };
          this.btn(c, this.rb, 'RETRY', false); this.btn(c, this.nb, this.lvl < LV.length - 1 ? 'NEXT ▶' : 'AGAIN', true);
        }
        drawFloats(c, this); endVeil(this);
      }
    }, MIX);
  }
  skin('sledline', { bg: ['#bfe3ff', '#f2f8ff'], pat: 'none', patc: 'rgba(0,0,0,0)', fg: '#1d2a4a', dim: '#5a6a8a', panel: '#ffffff', pfg: '#1d2a4a', line: '#1d2a4a', lw: 3, hard: 4, sh: '#1d2a4a', r: 18, pal: ['#2f6fd6', '#e8483a', '#ffd23f', '#3aa65a'], good: '#2f6fd6', bad: '#e8483a', font: '"Fredoka","Lilita One",sans-serif', fw: 700, fs: 1, mono: '"Fredoka","Nunito",sans-serif', mw: 600, ms: 1, veil: 'rgba(191,227,255,.7)', vfg: '#1d2a4a', slide: '#bfe3ff', sbgc: '#bfe3ff', sfg: '#1d2a4a', sdim: '#5a6a8a', stag: '#2f6fd6', tsize: 28, tfw: 700, tls: '0', frame: '' });
  NEW_SLIDES.push(mk(makeSled(SKINS.sledline), 'Sled Line', SKINS.sledline, 'Draw the hill with your finger, hit GO, and watch the little sledder ride it. Twelve snowy levels with stars to grab, gaps to jump and spikes to dodge. Limited ink.', '#drawing #physics #puzzle', 10.4e9, 2.1e9, 1.9e9, 'sled'));
