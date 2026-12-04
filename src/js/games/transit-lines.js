  /* ===== Transit Lines: draw subway lines for a growing city (inspired by minimalist metro-planning games; original map and look) ===== */
  function makeMetro(sk) {
    const KEY = 'transitlines', LC = ['#e8483a', '#f2b632', '#2f7fd6', '#3aa65a', '#8a4ad6', '#f07fb0', '#3ac8c8'], WEEK = 48, CAP = 6, OVER = 40;
    const F = (s, wt) => QG.F(s, '"Figtree","Helvetica Neue",Arial,sans-serif', wt || 800);
    const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
    const riverY = x => Math.sin(x * 0.33 + 0.6) * 1.4 + Math.sin(x * 0.11) * 1.1 + 0.4;
    function shape(c, k, x, y, r, fill, line, lw) {
      c.beginPath();
      if (k === 0) c.arc(x, y, r, 0, TAU);
      else if (k === 1) { c.moveTo(x, y - r * 1.15); c.lineTo(x + r * 1.1, y + r * 0.8); c.lineTo(x - r * 1.1, y + r * 0.8); c.closePath(); }
      else if (k === 2) c.rect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8);
      else if (k === 3) { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.55 : r * 1.2; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); }
      else if (k === 4) { c.moveTo(x, y - r * 1.2); c.lineTo(x + r * 1.05, y); c.lineTo(x, y + r * 1.2); c.lineTo(x - r * 1.05, y); c.closePath(); }
      else { const a = r * 0.38, b = r * 1.05; c.moveTo(x - a, y - b); c.lineTo(x + a, y - b); c.lineTo(x + a, y - a); c.lineTo(x + b, y - a); c.lineTo(x + b, y + a); c.lineTo(x + a, y + a); c.lineTo(x + a, y + b); c.lineTo(x - a, y + b); c.lineTo(x - a, y + a); c.lineTo(x - b, y + a); c.lineTo(x - b, y - a); c.lineTo(x - a, y - a); c.closePath(); }
      if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = lw || 2; c.stroke(); }
    }
    return Object.assign({
      sk, hold: true, title: 'Transit Lines', how: 'Drag from station to station to draw a line. Passengers ride to any station of their shape. Don\'t let a station overflow. Tap a line\'s colour dot twice to remove it.', fsAspect: 0.9,
      state: 'ready', score: 0, best: QG.load(KEY, 0), dead: 0, shake: 0, flash: 0, floats: [],
      st: [], lines: [], trains: [], t: 0, week: 0, nLines: 3, spare: 0, tunnels: 3, cap: CAP, spT: 0, drag: null, routes: null, dirty: true, offer: null, cam: { x: 0, y: 0, s: 40 }, bd: { x: 3.4, y: 5.2 }, arm: -1, warn: 0, lost: -1,
      layout() { this.fitCam(true); },
      reset() {
        this.score = 0; this.t = 0; this.week = 0; this.nLines = 3; this.spare = 3; this.tunnels = 3; this.cap = CAP; this.lines = []; this.trains = []; this.st = []; this.floats = []; this.offer = null; this.drag = null; this.arm = -1; this.lost = -1; this.lostS = null;
        this.bd = { x: 3.2, y: 4.8 }; this.spT = 9; this.dirty = true;
        const R = Math.random() * TAU; [0, 1, 2].forEach(k => { for (let tr = 0; tr < 50; tr++) { const a = R + k * TAU / 3 + rand(-0.4, 0.4), d = rand(1.6, 2.6), x = Math.cos(a) * d * 1.1, y = Math.sin(a) * d * 1.5; if (this.okSpot(x, y)) { this.addSt(x, y, k); break; } } });
        this.fitCam(true);
      },
      enter() { if (this.state !== 'run') { this.reset(); this.state = 'ready'; } },
      okSpot(x, y) { if (Math.abs(y - riverY(x)) < 0.8) return false; return this.st.every(s => Math.hypot(s.x - x, s.y - y) > 1.5); },
      addSt(x, y, k) { this.st.push({ id: this.st.length, x, y, k, pax: [], paxT: rand(2, 6), over: 0, born: this.t }); this.dirty = true; },
      newStation() {
        const have = this.st.map(s => s.k), rare = this.st.length > 6 && Math.random() < 0.14;
        let k; if (rare) { const r = [3, 4, 5].filter(q => have.filter(h => h === q).length < 2); k = r.length ? pick(r) : 0; } else { const r = Math.random(); k = r < 0.55 ? 0 : r < 0.8 ? 1 : 2; }
        for (let tr = 0; tr < 80; tr++) { const x = rand(-this.bd.x, this.bd.x), y = rand(-this.bd.y, this.bd.y); if (this.okSpot(x, y)) { this.addSt(x, y, k); this.bd.x = Math.min(14, this.bd.x + 0.16); this.bd.y = Math.min(20, this.bd.y + 0.24); return; } }
        this.bd.x += 0.3; this.bd.y += 0.45;
      },
      fitCam(snap) {
        const pad = 1.2, top = 54, bot = 78, W = this.w, H = this.h - top - bot;
        let x0 = -this.bd.x, x1 = this.bd.x, y0 = -this.bd.y, y1 = this.bd.y; for (const s of this.st) { x0 = Math.min(x0, s.x); x1 = Math.max(x1, s.x); y0 = Math.min(y0, s.y); y1 = Math.max(y1, s.y); }
        const s = Math.min(W / (x1 - x0 + pad * 2), H / (y1 - y0 + pad * 2)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
        if (snap || !this.cam.s) this.cam = { x: cx, y: cy, s }; else { const k = 0.04; this.cam.x += (cx - this.cam.x) * k; this.cam.y += (cy - this.cam.y) * k; this.cam.s += (s - this.cam.s) * k; }
        this.cam.ox = W / 2; this.cam.oy = top + H / 2;
      },
      w2s(x, y) { const C = this.cam; return [C.ox + (x - C.x) * C.s, C.oy + (y - C.y) * C.s]; },
      s2w(px, py) { const C = this.cam; return [(px - C.ox) / C.s + C.x, (py - C.oy) / C.s + C.y]; },
      segPts(a, b) {
        const dx = b.x - a.x, dy = b.y - a.y, m = Math.min(Math.abs(dx), Math.abs(dy));
        const mid = Math.abs(dx) > Math.abs(dy) ? [a.x + Math.sign(dx) * (Math.abs(dx) - m), a.y] : [a.x, a.y + Math.sign(dy) * (Math.abs(dy) - m)];
        const pts = [[a.x, a.y], mid, [b.x, b.y]], L = Math.hypot(mid[0] - a.x, mid[1] - a.y) + Math.hypot(b.x - mid[0], b.y - mid[1]);
        return { pts, len: Math.max(0.01, L), l1: Math.hypot(mid[0] - a.x, mid[1] - a.y) };
      },
      geo(L) { L.segs = []; for (let i = 0; i + 1 < L.s.length; i++) L.segs.push(this.segPts(this.st[L.s[i]], this.st[L.s[i + 1]])); },
      ptOn(seg, f) { const d = f * seg.len, p = seg.pts; if (d <= seg.l1) { const t = seg.l1 ? d / seg.l1 : 0; return [p[0][0] + (p[1][0] - p[0][0]) * t, p[0][1] + (p[1][1] - p[0][1]) * t, Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0])]; } const l2 = seg.len - seg.l1, t = l2 ? (d - seg.l1) / l2 : 1; return [p[1][0] + (p[2][0] - p[1][0]) * t, p[1][1] + (p[2][1] - p[1][1]) * t, Math.atan2(p[2][1] - p[1][1], p[2][0] - p[1][0])]; },
      crosses(a, b) { const A = this.st[a], B = this.st[b]; return Math.sign(A.y - riverY(A.x)) !== Math.sign(B.y - riverY(B.x)); },
      routesNow() {
        if (!this.dirty && this.routes) return this.routes;
        const N = this.st.length, adj = Array.from({ length: N }, () => []);
        for (const L of this.lines) for (let i = 0; i + 1 < L.s.length; i++) { adj[L.s[i]].push(L.s[i + 1]); adj[L.s[i + 1]].push(L.s[i]); }
        const R = {};
        for (let k = 0; k < 6; k++) {
          const d = new Int16Array(N).fill(9999), q = []; this.st.forEach(s => { if (s.k === k) { d[s.id] = 0; q.push(s.id); } });
          for (let i = 0; i < q.length; i++) for (const j of adj[q[i]]) if (d[j] > d[q[i]] + 1) { d[j] = d[q[i]] + 1; q.push(j); }
          const best = {}; for (const L of this.lines) { let m = 9999; for (const s of L.s) m = Math.min(m, d[s]); best[L.id] = m; }
          R[k] = { d, best };
        }
        this.routes = R; this.dirty = false; return R;
      },
      mkLine(a, b) {
        const used = new Set(this.lines.map(L => L.ci)); let ci = -1; for (let i = 0; i < this.nLines; i++) if (!used.has(i)) { ci = i; break; } if (ci < 0) return null;
        const L = { id: Math.random(), ci, c: LC[ci], s: [a, b], tun: this.crosses(a, b) ? 1 : 0 }; this.geo(L); this.lines.push(L); this.dirty = true;
        if (this.spare > 0) { this.spare--; this.trains.push({ L, from: 0, to: 1, f: 0, dir: 1, pax: [], wait: 0.4, cap: this.cap }); }
        sfx(520, 0.08, 0.05, 'sine'); setTimeout(() => sfx(780, 0.1, 0.05, 'sine'), 70); return L;
      },
      delLine(L) {
        for (const tr of this.trains) if (tr.L === L) { const s = this.st[L.s[Math.min(tr.to, L.s.length - 1)]]; s.pax.push(...tr.pax); this.spare++; }
        this.trains = this.trains.filter(tr => tr.L !== L); this.tunnels += L.tun; this.lines = this.lines.filter(q => q !== L); this.dirty = true; sfx(300, 0.12, 0.05, 'sine');
      },
      extend(L, end, id) {
        const near = end ? L.s[L.s.length - 1] : L.s[0];
        if (L.s.includes(id)) return false;
        const cr = this.crosses(near, id); if (cr) { if (this.tunnels <= 0) { this.warn = 1; sfx(180, 0.1, 0.05, 'square'); return false; } this.tunnels--; L.tun++; }
        if (end) L.s.push(id); else { L.s.unshift(id); for (const tr of this.trains) if (tr.L === L) { tr.from++; tr.to++; } }
        this.geo(L); this.dirty = true; sfx(620 + L.s.length * 30, 0.06, 0.04, 'sine'); return true;
      },
      shrink(L, end) {
        if (L.s.length <= 2) { this.delLine(L); return; }
        const a = end ? L.s[L.s.length - 1] : L.s[0], b = end ? L.s[L.s.length - 2] : L.s[1];
        if (this.crosses(a, b)) { this.tunnels++; L.tun--; }
        if (end) L.s.pop(); else { L.s.shift(); for (const tr of this.trains) if (tr.L === L) { tr.from--; tr.to--; } }
        const n = L.s.length;
        for (const tr of this.trains) if (tr.L === L) { if (tr.from < 0 || tr.to < 0 || tr.from >= n || tr.to >= n) { const k = end ? n - 1 : 0; tr.from = tr.to = k; tr.f = 1; tr.dir = end ? -1 : 1; } }
        this.geo(L); this.dirty = true;
      },
      stationAt(wx, wy, r) { let best = null, bd = r; for (const s of this.st) { const d = Math.hypot(s.x - wx, s.y - wy); if (d < bd) { bd = d; best = s; } } return best; },
      handles() {
        const out = [];
        for (const L of this.lines) for (const end of [0, 1]) {
          const a = this.st[end ? L.s[L.s.length - 1] : L.s[0]], seg = end ? L.segs[L.segs.length - 1] : L.segs[0]; if (!seg) continue;
          const P0 = seg.pts, ap = end ? P0[2] : P0[0], p = (Math.abs(P0[1][0] - ap[0]) + Math.abs(P0[1][1] - ap[1]) > 1e-6) ? P0[1] : (end ? P0[0] : P0[2]), dx = a.x - p[0], dy = a.y - p[1], l = Math.hypot(dx, dy) || 1;
          out.push({ L, end, x: a.x + dx / l * 0.7, y: a.y + dy / l * 0.7, nx: dx / l, ny: dy / l, ax: a.x, ay: a.y });
        }
        return out;
      },
      chips() { const n = 7, gap = Math.min(44, (this.w - 140) / n), x0 = Math.max(this.w / 2 - (n - 1) * gap / 2, 124 + gap / 2), y = this.h - 38; return LC.map((c, i) => ({ i, x: x0 + i * gap, y, r: 14 })); },
      bind(cv) {
        const pos = e => ptrPos(cv, e);
        cv.addEventListener('pointerdown', e => {
          if (this.kick()) return; if (this.state !== 'run') return;
          const p = pos(e);
          if (this.offer) { this.offer.opts.forEach((o, i) => { if (QG.hit(o.box, p)) this.take(o); }); return; }
          for (const ch of this.chips()) if (Math.hypot(p[0] - ch.x, p[1] - ch.y) < ch.r + 8) { const L = this.lines.find(q => q.ci === ch.i); if (L) { if (this.arm === ch.i) { this.delLine(L); this.arm = -1; } else { this.arm = ch.i; this.armT = 2.5; } } return; }
          const [wx, wy] = this.s2w(p[0], p[1]), hr = Math.max(0.45, 22 / this.cam.s);
          let h = null, hd = hr; for (const q of this.handles()) { const d = Math.hypot(q.x - wx, q.y - wy); if (d < hd) { hd = d; h = q; } }
          const s = this.stationAt(wx, wy, Math.max(0.55, 26 / this.cam.s));
          if (h && (!s || hd < Math.hypot(s.x - wx, s.y - wy))) { this.drag = { id: e.pointerId, L: h.L, end: h.end, x: wx, y: wy }; return; }
          if (s) {
            if (this.lines.length < this.nLines) this.drag = { id: e.pointerId, L: null, a: s.id, x: wx, y: wy };
            else { const L = this.lines.find(q => q.s[0] === s.id || q.s[q.s.length - 1] === s.id); if (L) this.drag = { id: e.pointerId, L, end: L.s[L.s.length - 1] === s.id ? 1 : 0, x: wx, y: wy }; else { this.warn = 1; sfx(180, 0.1, 0.05, 'square'); } }
          }
        });
        cv.addEventListener('pointermove', e => {
          const D = this.drag; if (!D || D.id !== e.pointerId) return; const p = pos(e), [wx, wy] = this.s2w(p[0], p[1]); D.x = wx; D.y = wy;
          const s = this.stationAt(wx, wy, Math.max(0.42, 20 / this.cam.s)); if (!s) return;
          if (!D.L) { if (s.id !== D.a) { if (this.crosses(D.a, s.id) && this.tunnels <= 0) { this.warn = 1; return; } const cr = this.crosses(D.a, s.id); if (cr) this.tunnels--; const L = this.mkLine(D.a, s.id); if (L) { D.L = L; D.end = 1; } else if (cr) this.tunnels++; } return; }
          const L = D.L; if (!this.lines.includes(L)) { this.drag = null; return; }
          const endId = D.end ? L.s[L.s.length - 1] : L.s[0], prevId = D.end ? L.s[L.s.length - 2] : L.s[1];
          if (s.id === endId) return;
          if (s.id === prevId) { this.shrink(L, D.end); if (!this.lines.includes(L)) this.drag = null; return; }
          this.extend(L, D.end, s.id);
        });
        const up = e => { if (this.drag && this.drag.id === e.pointerId) this.drag = null; };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      },
      key(e) { if (e.type === 'keydown' && (e.code === 'Space' || e.code === 'Enter')) { this.kick(); return true; } if (e.type === 'keydown' && this.offer && (e.code === 'Digit1' || e.code === 'Digit2')) { this.take(this.offer.opts[e.code === 'Digit1' ? 0 : 1]); return true; } return false; },
      take(o) {
        if (o.k === 'line') this.nLines = Math.min(7, this.nLines + 1);
        else if (o.k === 'train') { const L = this.lines.find(q => !this.trains.some(t => t.L === q)) || this.lines.slice().sort((a, b) => this.load(b) - this.load(a))[0]; if (L) this.trains.push({ L, from: L.s.length - 1, to: L.s.length - 1, f: 1, dir: -1, pax: [], wait: 0.3, cap: this.cap }); else this.spare++; }
        else if (o.k === 'car') { this.cap += 2; for (const t of this.trains) t.cap = this.cap; }
        else this.tunnels += 2;
        this.offer = null; sfx(880, 0.1, 0.05, 'sine'); JING('coin', this);
      },
      load(L) { let n = 0; for (const s of L.s) n += this.st[s].pax.length; return n; },
      stop(tr) {
        const L = tr.L, S = this.st[L.s[tr.to]], R = this.routesNow(); let moved = 0;
        tr.pax = tr.pax.filter(k => {
          if (k === S.k) { this.score++; moved++; S.flash = 0.4; return false; }
          const r = R[k]; if (r && r.d[S.id] < 9999 && r.d[S.id] === r.best[L.id] && r.d[S.id] > 0 && S.pax.length < 14) { S.pax.push(k); moved++; return false; }
          return true;
        });
        const keep = [];
        for (const k of S.pax) { const r = R[k]; if (tr.pax.length < tr.cap && r && r.best[L.id] < r.d[S.id]) { tr.pax.push(k); moved++; } else keep.push(k); }
        S.pax = keep; tr.wait = 0.25 + moved * 0.11;
        if (moved) sfx(990, 0.03, 0.02, 'sine');
      },
      tick(dt) {
        this.decay(dt); dt = Math.min(dt, 0.05); this.warn = Math.max(0, this.warn - dt * 2);
        if (this.armT > 0) { this.armT -= dt; if (this.armT <= 0) this.arm = -1; }
        this.fitCam(false);
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run' || this.offer) return;
        if (this.lost >= 0) { this.lost += dt; if (this.lost > 1.6) { this.best = Math.max(this.best, this.score); QG.over(this, KEY); this.msg = 'Station overflowed.'; } return; }
        this.t += dt;
        if (Math.floor(this.t / WEEK) > this.week) {
          this.week = Math.floor(this.t / WEEK); const pool = []; if (this.nLines < 7) pool.push({ k: 'line', n: 'New line', d: 'one more colour to draw' }); pool.push({ k: 'train', n: 'New train', d: 'goes on your busiest line' }, { k: 'car', n: 'Bigger cars', d: '+2 seats on every train' }, { k: 'tun', n: '2 tunnels', d: 'to cross the river' });
          const o = shuf(pool).slice(0, 2), bw = Math.min(150, this.w * 0.4); o.forEach((q, i) => { q.box = { x: this.w / 2 + (i ? 8 : -8 - bw), y: this.h * 0.42, w: bw, h: 120 }; }); this.offer = { opts: o }; JING('win', this); return;
        }
        this.spT -= dt; if (this.spT <= 0) { this.newStation(); this.spT = rand(8, 13) * Math.max(0.55, 1 - this.t / 900); }
        const shapes = [...new Set(this.st.map(s => s.k))];
        for (const s of this.st) {
          s.flash = Math.max(0, (s.flash || 0) - dt);
          s.paxT -= dt; if (s.paxT <= 0) { s.paxT = rand(5, 10) * Math.max(0.4, 1 - this.t / 700); const opts = shapes.filter(k => k !== s.k); if (opts.length) s.pax.push(Math.random() < 0.6 ? pick(opts.filter(k => k < 3).length ? opts.filter(k => k < 3) : opts) : pick(opts)); }
          if (s.pax.length > CAP) { s.over += dt; if (s.over >= OVER) { this.lost = 0; this.lostS = s; sfx(120, 0.8, 0.08, 'sawtooth'); return; } } else s.over = Math.max(0, s.over - dt * 0.6);
        }
        for (const tr of this.trains) {
          const L = tr.L; if (!L.segs || !L.segs.length) continue;
          if (tr.wait > 0) { tr.wait -= dt; continue; }
          if (tr.from === tr.to) { if (tr.f >= 1) { this.stop(tr); tr.f = 0; let nx = tr.to + tr.dir; if (nx < 0 || nx >= L.s.length) { tr.dir = -tr.dir; nx = tr.to + tr.dir; } tr.to = clamp(nx, 0, L.s.length - 1); } continue; }
          const seg = L.segs[Math.min(tr.from, tr.to)]; if (!seg) { tr.from = tr.to = clamp(tr.to, 0, L.s.length - 1); tr.f = 1; continue; }
          const v = 2.1 * (0.45 + 0.55 * Math.min(1, Math.min(tr.f, 1 - tr.f) * seg.len * 2.2 + 0.1));
          tr.f += v * dt / seg.len;
          if (tr.f >= 1) { tr.f = 0; tr.from = tr.to; this.stop(tr); let nx = tr.to + tr.dir; if (nx < 0 || nx >= L.s.length) { tr.dir = -tr.dir; nx = tr.to + tr.dir; } if (nx < 0 || nx >= L.s.length) nx = tr.to; tr.to = nx; }
        }
        if (this.score > this.best) this.best = this.score;
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, S = this.cam.s;
        c.fillStyle = '#f3eee3'; c.fillRect(-this.ox, -this.oy, this.W, this.H);
        const [x0w] = this.s2w(-this.ox, 0), [x1w] = this.s2w(this.W, 0);
        c.strokeStyle = '#bcdcf0'; c.lineWidth = 1.1 * S; c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath();
        for (let x = x0w - 1; x <= x1w + 1; x += 0.25) { const p = this.w2s(x, riverY(x)); if (x === x0w - 1) c.moveTo(p[0], p[1]); else c.lineTo(p[0], p[1]); } c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = Math.max(1, 0.06 * S); c.stroke();
        const lw = Math.max(4, 0.2 * S);
        for (const L of this.lines) {
          c.strokeStyle = L.c; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
          L.segs.forEach((sg, i) => { sg.pts.forEach((p, j) => { const q = this.w2s(p[0], p[1]); if (!i && !j) c.moveTo(q[0], q[1]); else c.lineTo(q[0], q[1]); }); }); c.stroke();
          if (this.arm === L.ci) { c.globalAlpha = 0.5 + 0.5 * Math.sin(Date.now() / 90); c.strokeStyle = '#fff'; c.lineWidth = lw * 0.4; c.stroke(); c.globalAlpha = 1; }
        }
        for (const H of this.handles()) { const a = this.w2s(H.ax, H.ay), b = this.w2s(H.x, H.y); c.strokeStyle = H.L.c; c.lineWidth = lw; c.lineCap = 'butt'; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.beginPath(); c.moveTo(b[0] - H.ny * lw * 1.3, b[1] + H.nx * lw * 1.3); c.lineTo(b[0] + H.ny * lw * 1.3, b[1] - H.nx * lw * 1.3); c.stroke(); }
        const D = this.drag; if (D) { const from = D.L ? this.st[D.end ? D.L.s[D.L.s.length - 1] : D.L.s[0]] : this.st[D.a]; const a = this.w2s(from.x, from.y), b = this.w2s(D.x, D.y); c.strokeStyle = D.L ? D.L.c : LC[[0, 1, 2, 3, 4, 5, 6].find(i => !this.lines.some(L => L.ci === i))] || '#888'; c.globalAlpha = 0.6; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.globalAlpha = 1; }
        for (const tr of this.trains) {
          const L = tr.L; if (!L.segs.length) continue; let p;
          if (tr.from === tr.to) { const s = this.st[L.s[clamp(tr.to, 0, L.s.length - 1)]]; const sg = L.segs[Math.min(tr.to, L.segs.length - 1)]; p = [s.x, s.y, sg ? Math.atan2(sg.pts[1][1] - sg.pts[0][1], sg.pts[1][0] - sg.pts[0][0]) : 0]; }
          else { const lo = Math.min(tr.from, tr.to), sg = L.segs[lo]; if (!sg) continue; p = this.ptOn(sg, tr.from < tr.to ? tr.f : 1 - tr.f); }
          const q = this.w2s(p[0], p[1]), tl = Math.max(16, 0.62 * S), th = Math.max(9, 0.34 * S);
          c.save(); c.translate(q[0], q[1]); c.rotate(p[2]); c.fillStyle = L.c; QG.rr(c, -tl / 2, -th / 2, tl, th, th * 0.25); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; c.stroke();
          const ps = th * 0.18; tr.pax.forEach((k, i) => { const col = i % 4, row = (i / 4) | 0; shape(c, k, -tl / 2 + ps * 1.4 + col * ps * 2.4, -th / 2 + ps * 1.4 + row * ps * 2.4, ps * 0.85, '#fff'); });
          c.restore();
        }
        const sr = Math.max(8, 0.3 * S);
        for (const s of this.st) {
          const [x, y] = this.w2s(s.x, s.y);
          if (s.over > 0) { c.fillStyle = 'rgba(80,80,80,.18)'; c.beginPath(); c.arc(x, y, sr * 2.4, 0, TAU); c.fill(); c.strokeStyle = s.over > OVER * 0.6 ? '#e8483a' : '#777'; c.lineWidth = sr * 0.35; c.beginPath(); c.arc(x, y, sr * 2.1, -Math.PI / 2, -Math.PI / 2 + TAU * s.over / OVER); c.stroke(); }
          const pop = Math.max(0, 1 - (this.t - s.born) * 2.5), sc = 1 + pop * 0.6;
          if (this.lostS === s && this.lost >= 0) { c.fillStyle = 'rgba(232,72,58,' + (0.3 + 0.3 * Math.sin(this.lost * 12)) + ')'; c.beginPath(); c.arc(x, y, sr * 3.4, 0, TAU); c.fill(); }
          shape(c, s.k, x, y, sr * sc, s.flash > 0 ? '#ffe14a' : '#fff', '#222', Math.max(2, sr * 0.32));
          const ps = Math.max(3, sr * 0.36); s.pax.forEach((k, i) => { const col = i % 6, row = (i / 6) | 0; shape(c, k, x + sr * 1.5 + col * ps * 2.3, y - sr * 0.6 + row * ps * 2.4, ps, '#222'); });
        }
        QG.T(c, String(this.score), w - 16, 24, F(24), '#222', 'right'); QG.T(c, 'passengers', w - 16, 44, F(10, 600), '#777', 'right');
        const day = Math.floor((this.t % WEEK) / (WEEK / 7)), wf = (this.t % WEEK) / WEEK;
        c.strokeStyle = '#222'; c.lineWidth = 3; c.beginPath(); c.arc(30, 30, 14, 0, TAU); c.stroke(); c.strokeStyle = '#e8483a'; c.beginPath(); c.moveTo(30, 30); c.lineTo(30 + Math.sin(wf * TAU) * 10, 30 - Math.cos(wf * TAU) * 10); c.stroke();
        QG.T(c, DAYS[day], 52, 24, F(13), '#222', 'left'); QG.T(c, 'week ' + (this.week + 1), 52, 40, F(10, 600), '#777', 'left');
        for (const ch of this.chips()) {
          const L = this.lines.find(q => q.ci === ch.i), have = ch.i < this.nLines;
          if (!have) { c.fillStyle = 'rgba(0,0,0,.08)'; c.beginPath(); c.arc(ch.x, ch.y, ch.r * 0.45, 0, TAU); c.fill(); continue; }
          c.beginPath(); c.arc(ch.x, ch.y, ch.r, 0, TAU); if (L) { c.fillStyle = LC[ch.i]; c.fill(); } else { c.strokeStyle = LC[ch.i]; c.lineWidth = 3; c.stroke(); }
          if (this.arm === ch.i && L) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(ch.x - 5, ch.y - 5); c.lineTo(ch.x + 5, ch.y + 5); c.moveTo(ch.x + 5, ch.y - 5); c.lineTo(ch.x - 5, ch.y + 5); c.stroke(); }
        }
        const by = h - 38; QG.T(c, '🚇 ' + this.spare, 14, by - 9, F(12), '#222', 'left'); c.globalAlpha = this.warn > 0 ? 0.4 + 0.6 * Math.sin(Date.now() / 50) : 1; QG.T(c, '⛓ ' + this.tunnels + ' tunnels', 14, by + 10, F(11, 700), this.warn > 0 ? '#e8483a' : '#222', 'left'); c.globalAlpha = 1;
        if (this.state === 'run' && this.t < 8 && !this.lines.length) QG.T(c, 'drag from one station to another', w / 2, h - 74, F(12, 700), '#888');
        if (this.arm >= 0) QG.T(c, 'tap again to remove the line', w / 2, h - 66, F(11, 700), '#e8483a');
        if (this.offer) {
          c.fillStyle = 'rgba(243,238,227,.86)'; c.fillRect(-this.ox, -this.oy, this.W, this.H);
          QG.T(c, 'WEEK ' + (this.week + 1), w / 2, h * 0.42 - 54, F(24), '#222'); QG.T(c, 'pick an upgrade', w / 2, h * 0.42 - 28, F(12, 600), '#777');
          for (const o of this.offer.opts) { const b = o.box; c.fillStyle = '#fff'; QG.rr(c, b.x, b.y, b.w, b.h, 12); c.fill(); c.strokeStyle = '#222'; c.lineWidth = 2.5; c.stroke(); QG.T(c, { line: '➕', train: '🚇', car: '🚃', tun: '⛓' }[o.k], b.x + b.w / 2, b.y + 34, F(26), '#222'); QG.T(c, o.n, b.x + b.w / 2, b.y + 70, F(14), '#222'); QG.T(c, o.d, b.x + b.w / 2, b.y + 94, F(9.5, 600), '#777'); }
        }
        drawFloats(c, this); endVeil(this);
      }
    }, MIX);
  }
  skin('transitlines', { bg: ['#f3eee3', '#ece5d6'], pat: 'none', patc: 'rgba(0,0,0,0)', fg: '#222222', dim: '#777777', panel: '#ffffff', pfg: '#222', line: '#222', lw: 2.5, r: 10, pal: ['#e8483a', '#f2b632', '#2f7fd6', '#3aa65a'], good: '#3aa65a', bad: '#e8483a', font: '"Figtree","Helvetica Neue",Arial,sans-serif', fw: 800, fs: 1, mono: '"Figtree","Helvetica Neue",Arial,sans-serif', mw: 600, ms: 1, veil: 'rgba(243,238,227,.86)', vfg: '#222', slide: '#f3eee3', sbgc: '#f3eee3', sfg: '#222', sdim: '#777', stag: '#2f7fd6', tsize: 26, tfw: 800, tls: '-.01em', frame: '' });
  NEW_SLIDES.push(mk(makeMetro(SKINS.transitlines), 'Transit Lines', SKINS.transitlines, 'Design the subway for a city that won\'t stop growing. Drag lines between stations, cross the river with tunnels, pick an upgrade every week, and keep the platforms from overflowing.', '#strategy #subway #chill', 9.8e9, 1.6e9, 1.4e9, 'metro'));
