  /* ===== Cat Chute: slide cat blocks out through the matching chute (inspired by Drop the Cat) =====
     Levels are made backwards: cats are slid IN through their chute one at a time, so playing the
     insert order in reverse always works. Sliding is reversible and removing a cat only frees space,
     so a level can never get stuck; the only way to lose is the clock. */
  function makeChute(sk) {
    const CC = [
      { b: '#ff9a62', d: '#d9673a', l: '#ffd2b5', n: 'ginger' },
      { b: '#7cc6ff', d: '#4a92d1', l: '#cde9ff', n: 'blue' },
      { b: '#ffd23f', d: '#cf9f12', l: '#fff1b0', n: 'yellow' },
      { b: '#88d68d', d: '#4fa35a', l: '#d2f2d4', n: 'green' },
      { b: '#c39bff', d: '#8d63d6', l: '#e8daff', n: 'purple' },
      { b: '#ff8fc5', d: '#d65d99', l: '#ffd6ea', n: 'pink' },
    ];
    const SHAPES = [[1, 1], [2, 1], [1, 2], [2, 2], [3, 1], [1, 3], [2, 1], [1, 2], [2, 2]];
    const FONT = '"Fredoka","Baloo 2",system-ui,sans-serif';
    const SAVE = 'gregsnap_catchute_v1';
    let save = { lvl: 1, best: 0 };
    try { const s = JSON.parse(localStorage.getItem(SAVE)); if (s && s.lvl > 0) save = s; } catch (_) {}
    const store = () => { try { localStorage.setItem(SAVE, JSON.stringify(save)); } catch (_) {} };
    const T = (c, s, x, y, sz, col, al, wt) => { c.font = (wt || 600) + ' ' + Math.round(sz) + 'px ' + FONT; c.fillStyle = col; c.textAlign = al || 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
    const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, Math.max(0, w), Math.max(0, h), Math.max(0, Math.min(r, w / 2, h / 2))); };
    const isH = s => s === 't' || s === 'b';

    function gen(lvl) {
      const rng = mulberry(lvl * 7919 + 1301);
      const W = Math.min(7, 4 + Math.floor(lvl / 4)), H = Math.min(9, 5 + Math.floor(lvl / 3));
      const nCol = Math.min(6, 2 + Math.floor(lvl / 3));
      const fillT = Math.min(0.68, 0.3 + lvl * 0.022);
      for (let tries = 0; tries < 80; tries++) {
        const occ = new Int16Array(W * H).fill(-1), rocks = [], pieces = [], chutes = [];
        const nRock = lvl < 4 ? 0 : Math.min(4, Math.floor(rng() * (lvl / 4 + 1.5)));
        for (let i = 0; i < nRock; i++) { const x = 1 + Math.floor(rng() * (W - 2)), y = 1 + Math.floor(rng() * (H - 2)); if (occ[y * W + x] === -1) { occ[y * W + x] = -2; rocks.push([x, y]); } }
        const used = { t: Array(W).fill(0), b: Array(W).fill(0), l: Array(H).fill(0), r: Array(H).fill(0) };
        const order = [0, 1, 2, 3, 4, 5].sort(() => rng() - 0.5).slice(0, nCol);
        order.forEach(k => {
          for (let a = 0; a < 30; a++) {
            const s = 'bblrt'[Math.floor(rng() * 5)], n = isH(s) ? W : H;
            const L = Math.min(n - 1, rng() < 0.25 ? 1 : rng() < 0.65 ? 2 : 3), p = Math.floor(rng() * (n - L + 1));
            let ok = true; for (let i = Math.max(0, p - 1); i < Math.min(n, p + L + 1); i++) if (used[s][i]) ok = false;
            if (!ok) continue;
            for (let i = p; i < p + L; i++) used[s][i] = 1;
            chutes.push({ s, p, L, c: k }); break;
          }
        });
        if (chutes.length < Math.min(2, nCol)) continue;
        const fits = (x, y, w, h) => { if (x < 0 || y < 0 || x + w > W || y + h > H) return false; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (occ[j * W + i] !== -1) return false; return true; };
        let area = 0, fails = 0; const free = W * H - rocks.length;
        while (area < fillT * free && fails < 120) {
          const ch = chutes[Math.floor(rng() * chutes.length)];
          const opts = SHAPES.filter(([w, h]) => (isH(ch.s) ? w : h) <= ch.L && w <= W && h <= H);
          const [w, h] = opts[Math.floor(rng() * opts.length)];
          const span = isH(ch.s) ? w : h, off = ch.p + Math.floor(rng() * (ch.L - span + 1));
          const sx = ch.s === 'r' ? W - w : isH(ch.s) ? off : 0, sy = ch.s === 'b' ? H - h : isH(ch.s) ? 0 : off;
          if (!fits(sx, sy, w, h)) { fails++; continue; }
          const dist = new Map(), q = [[sx, sy]]; dist.set(sy * 32 + sx, 0);
          while (q.length) { const [x, y] = q.shift(), d = dist.get(y * 32 + x); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = x + dx, ny = y + dy, key = ny * 32 + nx; if (!dist.has(key) && fits(nx, ny, w, h)) { dist.set(key, d + 1); q.push([nx, ny]); } }); }
          const all = [...dist.entries()].sort((a, b) => b[1] - a[1]), top = all.slice(0, Math.max(1, Math.ceil(all.length * 0.45)));
          const key = top[Math.floor(rng() * top.length)][0], x = key % 32, y = Math.floor(key / 32);
          const id = pieces.length; pieces.push({ x, y, w, h, c: ch.c, id });
          for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) occ[j * W + i] = id;
          area += w * h;
        }
        if (pieces.length < Math.min(3 + Math.floor(lvl / 2), 6)) continue;
        const live = chutes.filter(ch => pieces.some(p => p.c === ch.c)); if (live.length < Math.min(2, nCol)) continue;
        return { W, H, rocks, chutes: live, pieces, area };
      }
      return null;
    }

    function cat(c, x, y, w, h, C, t, id, happy, look) {
      const pad = Math.max(2, Math.min(w, h) * 0.05), X = x + pad, Y = y + pad, Wd = w - pad * 2, Hd = h - pad * 2;
      const u = Math.min(Wd, Hd, 120), r = Math.min(Wd, Hd) * 0.3;
      c.fillStyle = 'rgba(110,60,20,.18)'; rr(c, X + 1, Y + u * 0.06, Wd, Hd, r); c.fill();
      const fx = X + Wd / 2, fy = Y + Math.min(Hd * 0.5, u * 0.55);
      [-1, 1].forEach(sd => { const ex = fx + sd * u * 0.3; c.fillStyle = C.d; c.beginPath(); c.moveTo(ex - u * 0.15, Y + u * 0.12); c.lineTo(ex + sd * u * 0.03, Y - u * 0.13); c.lineTo(ex + u * 0.15, Y + u * 0.12); c.closePath(); c.fill();
        c.fillStyle = '#ffb3c4'; c.beginPath(); c.moveTo(ex - u * 0.07, Y + u * 0.08); c.lineTo(ex + sd * u * 0.02, Y - u * 0.05); c.lineTo(ex + u * 0.07, Y + u * 0.08); c.closePath(); c.fill(); });
      const tw = Math.sin(t * 2.2 + id) * 0.25;
      c.strokeStyle = C.d; c.lineWidth = u * 0.11; c.lineCap = 'round'; c.beginPath(); c.moveTo(X + Wd - u * 0.08, Y + Hd - u * 0.18); c.quadraticCurveTo(X + Wd + u * 0.2, Y + Hd - u * (0.3 + tw), X + Wd + u * 0.06, Y + Hd - u * (0.55 + tw)); c.stroke();
      const g = c.createLinearGradient(0, Y, 0, Y + Hd); g.addColorStop(0, C.b); g.addColorStop(1, C.d);
      c.fillStyle = g; rr(c, X, Y, Wd, Hd, r); c.fill();
      c.fillStyle = 'rgba(255,255,255,.25)'; rr(c, X + Wd * 0.08, Y + Hd * 0.06, Wd * 0.5, Math.min(Hd * 0.18, u * 0.14), u * 0.07); c.fill();
      if (id % 3 === 0) { c.strokeStyle = C.d; c.lineWidth = u * 0.05; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(fx + i * u * 0.12, Y + u * 0.03); c.lineTo(fx + i * u * 0.1, Y + u * 0.15); c.stroke(); } }
      c.fillStyle = C.l; c.beginPath(); c.ellipse(fx, Math.min(Y + Hd - u * 0.2, fy + u * 0.3), Math.min(Wd * 0.32, u * 0.34), u * 0.17, 0, 0, TAU); c.fill();
      const blink = ((t * 0.7 + id * 0.37) % 4) < 0.12, lx = (look || 0) * u * 0.03;
      c.strokeStyle = '#3b2a22'; c.fillStyle = '#3b2a22'; c.lineWidth = u * 0.045;
      [-1, 1].forEach(sd => { const ex = fx + sd * u * 0.17 + lx, ey = fy - u * 0.04;
        if (happy) { c.beginPath(); c.moveTo(ex - u * 0.06, ey + u * 0.02); c.lineTo(ex, ey - u * 0.05); c.lineTo(ex + u * 0.06, ey + u * 0.02); c.stroke(); }
        else if (blink) { c.beginPath(); c.moveTo(ex - u * 0.055, ey); c.lineTo(ex + u * 0.055, ey); c.stroke(); }
        else { c.beginPath(); c.ellipse(ex, ey, u * 0.055, u * 0.07, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + u * 0.02, ey - u * 0.025, u * 0.02, 0, TAU); c.fill(); c.fillStyle = '#3b2a22'; } });
      c.fillStyle = 'rgba(255,120,150,.35)'; [-1, 1].forEach(sd => { c.beginPath(); c.ellipse(fx + sd * u * 0.28, fy + u * 0.07, u * 0.07, u * 0.04, 0, 0, TAU); c.fill(); });
      c.fillStyle = '#ff7f9a'; c.beginPath(); c.moveTo(fx - u * 0.04, fy + u * 0.03); c.lineTo(fx + u * 0.04, fy + u * 0.03); c.lineTo(fx, fy + u * 0.075); c.closePath(); c.fill();
      c.strokeStyle = '#3b2a22'; c.lineWidth = u * 0.03; c.beginPath(); c.moveTo(fx - u * 0.08, fy + u * 0.1); c.quadraticCurveTo(fx - u * 0.04, fy + u * 0.14, fx, fy + u * 0.085); c.quadraticCurveTo(fx + u * 0.04, fy + u * 0.14, fx + u * 0.08, fy + u * 0.1); c.stroke();
      c.strokeStyle = 'rgba(59,42,34,.55)'; c.lineWidth = u * 0.018; [-1, 1].forEach(sd => { for (let i = -1; i <= 1; i += 2) { c.beginPath(); c.moveTo(fx + sd * u * 0.14, fy + u * 0.06 + i * u * 0.015); c.lineTo(fx + sd * u * 0.36, fy + u * 0.04 + i * u * 0.05); c.stroke(); } });
      c.fillStyle = C.l; [-1, 1].forEach(sd => { c.beginPath(); c.ellipse(fx + sd * u * 0.18, Y + Hd - u * 0.05, u * 0.1, u * 0.06, 0, 0, TAU); c.fill(); });
      c.lineCap = 'butt';
    }

    function pot(c, x, y, s, t) {
      c.fillStyle = 'rgba(110,60,20,.18)'; c.beginPath(); c.ellipse(x + s / 2, y + s * 0.9, s * 0.34, s * 0.08, 0, 0, TAU); c.fill();
      c.fillStyle = '#4fa35a'; for (let i = -1; i <= 1; i++) { c.save(); c.translate(x + s / 2 + i * s * 0.12, y + s * 0.5); c.rotate(i * 0.5 + Math.sin(t * 1.5 + i) * 0.05); c.beginPath(); c.ellipse(0, -s * 0.18, s * 0.09, s * 0.22, 0, 0, TAU); c.fill(); c.restore(); }
      c.fillStyle = '#ff7f9a'; c.beginPath(); c.arc(x + s / 2, y + s * 0.18, s * 0.08, 0, TAU); c.fill();
      c.fillStyle = '#d0703f'; c.beginPath(); c.moveTo(x + s * 0.24, y + s * 0.52); c.lineTo(x + s * 0.76, y + s * 0.52); c.lineTo(x + s * 0.68, y + s * 0.9); c.lineTo(x + s * 0.32, y + s * 0.9); c.closePath(); c.fill();
      c.fillStyle = '#e38a55'; rr(c, x + s * 0.2, y + s * 0.47, s * 0.6, s * 0.12, s * 0.03); c.fill();
    }

    return Object.assign({
      sk, hold: true, noVeil: true, fsAspect: 0.7, title: 'Cat Chute', how: 'Drag the cats around the room. Slide each cat out through the chute of its own colour before the timer runs out.',
      state: 'ready', score: 0, best: save.best || 0, dead: 0, shake: 0, flash: 0, floats: [], t: 0,
      geom() {
        const L = this.L; if (!L) return;
        const top = 74, bot = 30, aw = this.w - 24, ah = this.h - top - bot;
        this.cs = Math.max(16, Math.floor(Math.min(aw / (L.W + 1.3), ah / (L.H + 1.3), 78)));
        this.bx = Math.round((this.w - L.W * this.cs) / 2); this.by = Math.round(top + (ah - L.H * this.cs) / 2);
      },
      layout() { this.geom(); },
      load(lv) {
        this.lvl = lv; this.L = gen(lv) || gen(lv + 1000);
        this.P = this.L.pieces.map(p => Object.assign({}, p, { vx: p.x, vy: p.y, gone: false, out: null }));
        this.time = this.tmax = Math.round(18 + this.L.area * 1.7 + this.P.length * 3);
        this.drag = null; this.moves = 0; this.fx = []; this.won = 0; this.geom(); this.rebuild();
      },
      rebuild() { const L = this.L; this.occ = new Int16Array(L.W * L.H).fill(-1); L.rocks.forEach(([x, y]) => { this.occ[y * L.W + x] = -2; }); this.P.forEach((p, i) => { if (p.gone) return; for (let j = p.y; j < p.y + p.h; j++) for (let k = p.x; k < p.x + p.w; k++) this.occ[j * L.W + k] = i; }); },
      reset() { this.load(save.lvl); this.score = 0; this.state = 'ready'; this.floats = []; },
      enter() { if (this.state !== 'run') { this.load(save.lvl); this.state = 'ready'; } },
      fitsP(i, x, y) { const L = this.L, p = this.P[i]; if (x < 0 || y < 0 || x + p.w > L.W || y + p.h > L.H) return false; for (let j = y; j < y + p.h; j++) for (let k = x; k < x + p.w; k++) { const v = this.occ[j * L.W + k]; if (v !== -1 && v !== i) return false; } return true; },
      step(i, dx, dy) {
        const L = this.L, p = this.P[i], nx = p.x + dx, ny = p.y + dy;
        if (nx < 0 || ny < 0 || nx + p.w > L.W || ny + p.h > L.H) {
          const s = dy > 0 ? 'b' : dy < 0 ? 't' : dx < 0 ? 'l' : 'r', a = isH(s) ? p.x : p.y, span = isH(s) ? p.w : p.h;
          const ch = L.chutes.find(q => q.s === s && a >= q.p && a + span <= q.p + q.L);
          if (ch && ch.c === p.c) { this.exit(i, dx, dy, ch); return 2; }
          if (ch && !this.nope) { this.nope = 0.35; p.wig = 0.4; sfx(180, 0.08, 0.03, 'square'); this.floats.push({ t: 'wrong colour', x: this.bx + (p.x + p.w / 2) * this.cs, y: this.by + p.y * this.cs, age: 0, c: '#e0523f' }); }
          return 0;
        }
        if (!this.fitsP(i, nx, ny)) return 0;
        for (let j = p.y; j < p.y + p.h; j++) for (let k = p.x; k < p.x + p.w; k++) this.occ[j * L.W + k] = -1;
        p.x = nx; p.y = ny;
        for (let j = p.y; j < p.y + p.h; j++) for (let k = p.x; k < p.x + p.w; k++) this.occ[j * L.W + k] = i;
        return 1;
      },
      follow(tx, ty) {
        const d = this.drag; if (!d) return; const i = d.i, p = this.P[i]; let moved = false;
        for (let n = 0; n < 30; n++) {
          const ddx = tx - p.x, ddy = ty - p.y, ax = Math.abs(ddx), ay = Math.abs(ddy);
          if (ax < 0.45 && ay < 0.45) break;
          const tryX = () => ax >= 0.45 ? this.step(i, Math.sign(ddx), 0) : 0, tryY = () => ay >= 0.45 ? this.step(i, 0, Math.sign(ddy)) : 0;
          let r = ax >= ay ? tryX() : tryY(); if (r === 0) r = ax >= ay ? tryY() : tryX();
          if (r === 2) { this.drag = null; return; }
          if (r === 0) break; moved = true;
        }
        if (moved) { this.moves++; if (this.t - (this.lastTick || 0) > 0.05) { this.lastTick = this.t; sfx(620 + Math.random() * 80, 0.025, 0.012, 'sine'); } }
      },
      exit(i, dx, dy, ch) {
        const p = this.P[i]; p.gone = true; p.out = { t: 0, dx, dy, ch }; this.rebuild();
        const cx = this.bx + (p.x + p.w / 2 + dx * p.w * 0.6) * this.cs, cy = this.by + (p.y + p.h / 2 + dy * p.h * 0.6) * this.cs;
        for (let k = 0; k < 9; k++) this.fx.push({ x: cx, y: cy, vx: rand(-90, 90), vy: rand(-140, -30), t: 0, c: CC[p.c].b });
        sfx(520, 0.07, 0.05, 'sine'); setTimeout(() => sfx(780, 0.12, 0.05, 'sine'), 70);
        this.score += 10 * p.w * p.h; this.best = Math.max(this.best, this.score);
        if (this.P.every(q => q.gone)) {
          const bonus = 50 + this.lvl * 20 + Math.ceil(this.time) * 3; this.score += bonus; this.best = Math.max(this.best, this.score);
          this.state = 'won'; this.won = 0; this.bonus = bonus; save.lvl = this.lvl + 1; save.best = Math.max(save.best || 0, this.best); store();
          setTimeout(() => { try { JING('win'); } catch (_) {} }, 250);
        }
      },
      btns() { return { restart: { x: this.w - 50, y: 18, w: 38, h: 38 }, play: { x: this.w / 2 - 90, y: this.h * 0.7, w: 180, h: 56 } }; },
      inR(p, r) { return p[0] >= r.x && p[0] <= r.x + r.w && p[1] >= r.y && p[1] <= r.y + r.h; },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          this.geom(); const p = ptrPos(cv, e), B = this.btns();
          if (this.state === 'ready') { this.state = 'run'; this.load(save.lvl); try { JING('start'); } catch (_) {} return; }
          if (this.state === 'won') { if (this.won > 0.7) { this.load(this.lvl + 1); this.state = 'run'; sfx(660, 0.06, 0.04, 'sine'); } return; }
          if (this.state === 'dead') { if (this.dead > 0.7) { this.load(this.lvl); this.score = 0; this.state = 'run'; } return; }
          if (this.inR(p, B.restart)) { this.load(this.lvl); sfx(400, 0.06, 0.04, 'sine'); return; }
          const fx = (p[0] - this.bx) / this.cs, fy = (p[1] - this.by) / this.cs, cx = Math.floor(fx), cy = Math.floor(fy), L = this.L;
          let i = cx >= 0 && cy >= 0 && cx < L.W && cy < L.H ? this.occ[cy * L.W + cx] : -1;
          if (i < 0) { let bd = 0.7; this.P.forEach((q, k) => { if (q.gone) return; const dx = Math.max(q.x - fx, 0, fx - (q.x + q.w)), dy = Math.max(q.y - fy, 0, fy - (q.y + q.h)), dd = Math.hypot(dx, dy); if (dd < bd) { bd = dd; i = k; } }); }
          if (i < 0) return;
          const q = this.P[i]; this.drag = { i, ox: fx - q.x, oy: fy - q.y, id: e.pointerId }; q.lift = 0;
          try { cv.setPointerCapture(e.pointerId); } catch (_) {} sfx(700, 0.03, 0.02, 'sine');
        });
        cv.addEventListener('pointermove', e => { if (!this.drag || this.drag.id !== e.pointerId || this.state !== 'run') return; const p = ptrPos(cv, e); this.follow((p[0] - this.bx) / this.cs - this.drag.ox, (p[1] - this.by) / this.cs - this.drag.oy); });
        const up = e => { if (this.drag && this.drag.id === e.pointerId) this.drag = null; };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      },
      key(e) { if (e.type === 'keydown' && (e.key === 'r' || e.key === 'R') && this.state === 'run') { this.load(this.lvl); return true; } return false; },
      tick(dt) {
        this.t += dt; this.decay(dt); if (this.nope) this.nope = Math.max(0, this.nope - dt);
        if (this.state === 'run') { this.time -= dt; if (this.time <= 0) { this.time = 0; this.state = 'dead'; this.dead = 0; this.drag = null; try { JING('over'); } catch (_) {} } }
        if (this.state === 'dead') this.dead += dt; if (this.state === 'won') this.won += dt;
        const k = Math.min(1, dt * 22);
        this.P.forEach(p => { p.vx += (p.x - p.vx) * k; p.vy += (p.y - p.vy) * k; if (p.out) p.out.t += dt; if (p.wig) p.wig = Math.max(0, p.wig - dt); });
        this.fx.forEach(f => { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 260 * dt; }); this.fx = this.fx.filter(f => f.t < 0.9);
      },
      chuteRect(ch) {
        const L = this.L, cs = this.cs, bx = this.bx, by = this.by, d = cs * 0.55;
        if (ch.s === 'b') return [bx + ch.p * cs, by + L.H * cs, ch.L * cs, d];
        if (ch.s === 't') return [bx + ch.p * cs, by - d, ch.L * cs, d];
        if (ch.s === 'l') return [bx - d, by + ch.p * cs, d, ch.L * cs];
        return [bx + L.W * cs, by + ch.p * cs, d, ch.L * cs];
      },
      drawBoard(c) {
        const L = this.L, cs = this.cs, bx = this.bx, by = this.by, BW = L.W * cs, BH = L.H * cs, wl = Math.max(6, cs * 0.26);
        c.fillStyle = 'rgba(120,70,30,.16)'; rr(c, bx - wl + 3, by - wl + 6, BW + wl * 2, BH + wl * 2, cs * 0.35); c.fill();
        c.fillStyle = '#b97b52'; rr(c, bx - wl, by - wl, BW + wl * 2, BH + wl * 2, cs * 0.35); c.fill();
        c.fillStyle = '#f2d3a8'; c.fillRect(bx, by, BW, BH);
        for (let j = 0; j < L.H; j++) for (let i = 0; i < L.W; i++) if ((i + j) % 2) { c.fillStyle = '#ebc796'; c.fillRect(bx + i * cs, by + j * cs, cs, cs); }
        c.strokeStyle = 'rgba(150,95,55,.18)'; c.lineWidth = 1; for (let j = 1; j < L.H; j++) { c.beginPath(); c.moveTo(bx, by + j * cs + 0.5); c.lineTo(bx + BW, by + j * cs + 0.5); c.stroke(); }
        L.chutes.forEach(ch => {
          const C = CC[ch.c], [x, y, w, h] = this.chuteRect(ch), hz = isH(ch.s);
          const gx = hz ? x : (ch.s === 'l' ? bx - wl : bx + BW), gy = hz ? (ch.s === 't' ? by - wl : by + BH) : y, gw = hz ? w : wl, gh = hz ? wl : h;
          c.fillStyle = '#f2d3a8'; c.fillRect(gx, gy, gw, gh);
          const g = hz ? c.createLinearGradient(0, ch.s === 'b' ? by + BH : by, 0, ch.s === 'b' ? by + BH + h : by - h) : c.createLinearGradient(ch.s === 'r' ? bx + BW : bx, 0, ch.s === 'r' ? bx + BW + w : bx - w, 0);
          g.addColorStop(0, C.b); g.addColorStop(1, C.d);
          c.fillStyle = g; rr(c, x + (hz ? 2 : 0), y + (hz ? 0 : 2), w - (hz ? 4 : 0), h - (hz ? 0 : 4), cs * 0.16); c.fill();
          c.fillStyle = 'rgba(40,20,10,.35)'; const ins = cs * 0.12; rr(c, x + ins, y + ins, w - ins * 2, h - ins * 2, cs * 0.1); c.fill();
          const ax = x + w / 2, ay = y + h / 2, a = cs * 0.13, pulse = 1 + Math.sin(this.t * 4) * 0.08;
          c.save(); c.translate(ax, ay); c.rotate({ b: 0, t: Math.PI, l: Math.PI / 2, r: -Math.PI / 2 }[ch.s]); c.scale(pulse, pulse);
          c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-a, -a * 0.5); c.lineTo(a, -a * 0.5); c.lineTo(0, a * 0.7); c.closePath(); c.fill(); c.restore();
          c.fillStyle = C.b; c.fillRect(gx + (hz ? 0 : (ch.s === 'l' ? 0 : wl - 3)), gy + (hz ? (ch.s === 't' ? 0 : wl - 3) : 0), hz ? gw : 3, hz ? 3 : gh);
        });
        L.rocks.forEach(([x, y]) => pot(c, bx + x * cs, by + y * cs, cs, this.t));
      },
      drawCats(c) {
        const cs = this.cs, bx = this.bx, by = this.by, L = this.L, d = this.drag;
        this.P.forEach((p, i) => {
          if (p.gone && !p.out) return; if (p.out && p.out.t > 0.5) return;
          let x = bx + p.vx * cs, y = by + p.vy * cs; const lifted = d && d.i === i;
          if (p.wig) x += Math.sin(p.wig * 60) * cs * 0.06 * p.wig / 0.4;
          if (p.out) {
            const o = p.out, k = o.t / 0.5; x += o.dx * k * k * cs * (p.w + 0.6); y += o.dy * k * k * cs * (p.h + 0.6);
            const [cx, cy, cw, ch] = this.chuteRect(o.ch); c.save(); c.beginPath(); c.rect(bx, by, L.W * cs, L.H * cs); c.rect(cx, cy, cw, ch); c.clip();
            cat(c, x, y, p.w * cs, p.h * cs, CC[p.c], this.t, i, true, 0); c.restore(); return;
          }
          if (lifted) { c.save(); c.translate(x + p.w * cs / 2, y + p.h * cs / 2); c.scale(1.05, 1.05); c.translate(-(x + p.w * cs / 2), -(y + p.h * cs / 2)); }
          cat(c, x, y, p.w * cs, p.h * cs, CC[p.c], this.t, i, lifted, Math.sin(this.t * 0.5 + i));
          if (lifted) c.restore();
        });
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h; this.geom(); if (!this.L) return;
        const ink = '#5a3a2a';
        if (this.state === 'ready') return this.drawTitle(c);
        T(c, 'Level ' + this.lvl, 16, 26, 20, ink, 'left', 600);
        T(c, this.P.filter(p => !p.gone).length + ' cats left', 16, 50, 13, '#a07a62', 'left', 500);
        const tw = Math.min(150, w - 190), tx = w / 2 - tw / 2 + 10, f = clamp(this.time / this.tmax, 0, 1), low = this.time < 10;
        c.fillStyle = 'rgba(160,110,80,.18)'; rr(c, tx, 18, tw, 18, 9); c.fill();
        c.fillStyle = low ? (Math.sin(this.t * 10) > 0 ? '#e0523f' : '#ff8a6a') : '#88d68d'; rr(c, tx, 18, tw * f, 18, 9); c.fill();
        T(c, Math.ceil(this.time) + 's', tx + tw / 2, 28, 12, ink, 'center', 600);
        T(c, String(this.score), tx + tw / 2, 52, 13, '#a07a62', 'center', 600);
        const B = this.btns().restart; c.fillStyle = '#fff'; rr(c, B.x, B.y, B.w, B.h, 12); c.fill(); c.strokeStyle = ink; c.lineWidth = 2.5; c.beginPath(); c.arc(B.x + B.w / 2, B.y + B.h / 2, 9, -0.4, Math.PI * 1.55); c.stroke();
        c.fillStyle = ink; c.beginPath(); const ex = B.x + B.w / 2 + 9 * Math.cos(-0.4), ey = B.y + B.h / 2 + 9 * Math.sin(-0.4); c.moveTo(ex + 5, ey - 2); c.lineTo(ex - 3, ey - 5); c.lineTo(ex - 1, ey + 4); c.closePath(); c.fill();
        this.drawBoard(c); this.drawCats(c);
        this.fx.forEach(q => { c.globalAlpha = 1 - q.t / 0.9; c.fillStyle = q.c; const s = 6; c.beginPath(); c.moveTo(q.x, q.y + s * 0.4); c.bezierCurveTo(q.x - s, q.y - s * 0.4, q.x - s * 0.5, q.y - s, q.x, q.y - s * 0.45); c.bezierCurveTo(q.x + s * 0.5, q.y - s, q.x + s, q.y - s * 0.4, q.x, q.y + s * 0.4); c.fill(); c.globalAlpha = 1; });
        this.floats.forEach(q => { c.globalAlpha = Math.max(0, 1 - q.age / 0.8); T(c, q.t, q.x, q.y - q.age * 30, 14, q.c, 'center', 600); c.globalAlpha = 1; });
        if (this.state === 'won' || this.state === 'dead') {
          const won = this.state === 'won', k = Math.min(1, (won ? this.won : this.dead) * 4);
          c.fillStyle = 'rgba(255,244,230,' + (0.75 * k) + ')'; c.fillRect(-this.ox, -this.oy, this.W, this.H);
          const bw = Math.min(w - 40, 290), bh = 190, x0 = (w - bw) / 2, y0 = h / 2 - bh / 2 + (1 - k) * 30;
          c.globalAlpha = k; c.fillStyle = 'rgba(120,70,30,.18)'; rr(c, x0 + 3, y0 + 6, bw, bh, 22); c.fill(); c.fillStyle = '#fff'; rr(c, x0, y0, bw, bh, 22); c.fill();
          cat(c, w / 2 - 34, y0 - 34, 68, 56, CC[won ? 0 : 1], this.t, 3, won, 0);
          T(c, won ? 'Level ' + this.lvl + ' clear!' : 'Time’s up!', w / 2, y0 + 52, 26, ink, 'center', 600);
          T(c, won ? '+' + this.bonus + ' bonus · ' + this.score + ' pts' : 'The cats are still in the room.', w / 2, y0 + 86, 14, '#a07a62', 'center', 500);
          if ((won ? this.won : this.dead) > 0.7) { c.fillStyle = won ? '#88d68d' : '#ff9a62'; rr(c, w / 2 - 80, y0 + 116, 160, 50, 25); c.fill(); T(c, won ? 'Next level' : 'Try again', w / 2, y0 + 142, 18, '#fff', 'center', 600); }
          c.globalAlpha = 1;
        }
      },
      drawTitle(c) {
        const w = this.w, h = this.h, ink = '#5a3a2a', s = Math.min(w, h) / 360;
        const k = [[-1.2, 0, 0], [0, -0.25, 1], [1.2, 0, 2], [-0.6, 0.9, 4], [0.6, 0.9, 5]];
        k.forEach(([dx, dy, ci], i) => { const z = 74 * s, bob = Math.sin(this.t * 2 + i) * 4 * s; cat(c, w / 2 + dx * z - z / 2, h * 0.3 + dy * z + bob, z, z * 0.82, CC[ci], this.t, i * 3, i === 1, Math.sin(this.t + i)); });
        T(c, 'Cat Chute', w / 2, h * 0.58, 46 * Math.min(1, s * 1.1), ink, 'center', 600);
        T(c, 'Slide every cat out of its own chute', w / 2, h * 0.58 + 36, 14, '#a07a62', 'center', 500);
        const B = this.btns().play, p = 1 + Math.sin(this.t * 3) * 0.03; c.save(); c.translate(w / 2, B.y + B.h / 2); c.scale(p, p);
        c.fillStyle = '#d9673a'; rr(c, -B.w / 2, -B.h / 2 + 5, B.w, B.h, 28); c.fill(); c.fillStyle = '#ff9a62'; rr(c, -B.w / 2, -B.h / 2, B.w, B.h, 28); c.fill();
        T(c, save.lvl > 1 ? 'Play · Lv ' + save.lvl : 'Play', 0, 1, 22, '#fff', 'center', 600); c.restore();
        if (save.best) T(c, 'best ' + save.best, w / 2, B.y + B.h + 28, 13, '#a07a62', 'center', 500);
      },
    }, MIX);
  }
  skin('chute', { bg: ['#fff4e6', '#ffe1c7'], pat: 'dots', patc: 'rgba(214,120,70,.09)', fg: '#5a3a2a', dim: '#a07a62', panel: '#ffffff', pfg: '#5a3a2a', line: '#5a3a2a', lw: 0, r: 14, pal: ['#ff9a62', '#7cc6ff', '#ffd23f', '#88d68d'], good: '#4fa35a', bad: '#e0523f', font: '"Fredoka","Baloo 2",sans-serif', fw: 600, fs: 1.05, mono: '"Fredoka",system-ui,sans-serif', mw: 600, ms: 0.95, veil: 'rgba(255,244,230,.88)', vfg: '#5a3a2a', slide: '#ffe1c7', sbgc: '#ffe1c7', sfg: '#5a3a2a', sdim: '#8a6a55', stag: '#ff9a62', tsize: 30, tfw: 600, tls: '0', frame: '' });
  NEW_SLIDES.push(mk(makeChute(SKINS.chute), 'Cat Chute', SKINS.chute, 'A room full of chonky cats. Slide each one out through the chute that matches its colour before the clock runs out. Levels get bigger and twistier.', '#puzzle #cats #satisfying', 21.6e9, 3.9e9, 4.4e9, 'chute'));

