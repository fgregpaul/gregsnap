  /* ===== Jade Pairs: mahjong solitaire with big, easy-to-read tiles (inspired by the relaxing mahjong apps) ===== */
  function makeJadePairs(sk) {
    const KEY = 'jadepairs';
    const DOTC = ['#c8323a', '#2a7a4b', '#2a5aa8'];
    /* 26 faces: dots 1-9, sticks 1-9, 8 emblems */
    function face(x, f, tw, th) {
      const cx = tw / 2, cy = th / 2;
      if (f < 9) { const n = f + 1, L = { 1: [[0, 0]], 2: [[0, -1], [0, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]], 7: [[-1, -1.2], [0, -0.8], [1, -0.4], [-1, 0.5], [1, 0.5], [-1, 1.2], [1, 1.2]], 8: [[-1, -1.2], [1, -1.2], [-1, -0.4], [1, -0.4], [-1, 0.4], [1, 0.4], [-1, 1.2], [1, 1.2]], 9: [[-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1]] }[n];
        const r = n === 1 ? tw * 0.3 : n <= 4 ? tw * 0.15 : tw * 0.115, sx = tw * 0.27, sy = th * 0.27;
        L.forEach(([a, b], i) => { const px = cx + a * sx, py = cy + b * sy; x.fillStyle = DOTC[(i + n) % 3]; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); x.fillStyle = '#fbf6e9'; x.beginPath(); x.arc(px, py, r * 0.52, 0, TAU); x.fill(); x.fillStyle = DOTC[(i + n) % 3]; x.beginPath(); x.arc(px, py, r * 0.25, 0, TAU); x.fill(); });
        return; }
      if (f < 18) { const n = f - 8, cols = n <= 3 ? n : n <= 6 ? 3 : 3, rows = Math.ceil(n / 3), bw = tw * 0.13, bh = Math.min(th * 0.24, th * 0.7 / rows);
        for (let i = 0; i < n; i++) { const r = Math.floor(i / 3), k = i % 3, inRow = Math.min(3, n - r * 3), px = cx + (k - (inRow - 1) / 2) * tw * 0.24, py = cy + (r - (rows - 1) / 2) * (bh + th * 0.05);
          x.fillStyle = i === 0 && n === 1 ? '#c8323a' : '#2a7a4b'; QG.rr(x, px - bw / 2, py - bh / 2, bw, bh, bw * 0.4); x.fill(); x.fillStyle = '#9fd4a8'; x.fillRect(px - bw * 0.12, py - bh / 2 + 2, bw * 0.24, bh - 4); x.fillStyle = '#1d5a37'; x.fillRect(px - bw / 2, py - 1, bw, 2); }
        void cols; return; }
      const e = f - 18, s = tw * 0.3; x.save(); x.translate(cx, cy);
      if (e === 0) { x.fillStyle = '#e8902a'; for (let i = 0; i < 12; i++) { x.save(); x.rotate(i * TAU / 12); x.fillRect(-1.5, -s * 1.15, 3, s * 0.4); x.restore(); } x.fillStyle = '#c8323a'; x.beginPath(); x.arc(0, 0, s * 0.6, 0, TAU); x.fill(); }
      else if (e === 1) { x.fillStyle = '#2a5aa8'; x.beginPath(); x.arc(0, 0, s, 0, TAU); x.fill(); x.fillStyle = '#fbf6e9'; x.beginPath(); x.arc(s * 0.4, -s * 0.25, s * 0.85, 0, TAU); x.fill(); }
      else if (e === 2) { for (let i = 0; i < 5; i++) { x.save(); x.rotate(i * TAU / 5); x.fillStyle = '#d94f7a'; x.beginPath(); x.ellipse(0, -s * 0.55, s * 0.35, s * 0.55, 0, 0, TAU); x.fill(); x.restore(); } x.fillStyle = '#f2c230'; x.beginPath(); x.arc(0, 0, s * 0.28, 0, TAU); x.fill(); }
      else if (e === 3) { x.fillStyle = '#2a7a4b'; x.beginPath(); x.moveTo(0, -s * 1.1); x.quadraticCurveTo(s * 1.0, -s * 0.2, 0, s * 1.0); x.quadraticCurveTo(-s * 1.0, -s * 0.2, 0, -s * 1.1); x.fill(); x.strokeStyle = '#9fd4a8'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -s * 0.9); x.lineTo(0, s * 1.1); x.stroke(); }
      else if (e === 4) { x.fillStyle = '#e8b22a'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * 0.45 : s * 1.05; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); }
      else if (e === 5) { x.fillStyle = '#c8323a'; x.beginPath(); x.moveTo(0, s * 0.95); x.bezierCurveTo(-s * 1.3, 0, -s * 0.6, -s * 1.0, 0, -s * 0.35); x.bezierCurveTo(s * 0.6, -s * 1.0, s * 1.3, 0, 0, s * 0.95); x.fill(); }
      else if (e === 6) { x.strokeStyle = '#2a5aa8'; x.lineWidth = s * 0.22; x.lineCap = 'round'; for (let k = -1; k <= 1; k++) { x.beginPath(); for (let i = 0; i <= 12; i++) { const px = -s + i * s / 6, py = k * s * 0.6 + Math.sin(i * 0.9) * s * 0.18; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); } }
      else { x.fillStyle = '#7a3fb0'; x.beginPath(); x.moveTo(0, -s * 1.1); x.lineTo(s * 0.8, 0); x.lineTo(0, s * 1.1); x.lineTo(-s * 0.8, 0); x.closePath(); x.fill(); x.fillStyle = '#d7b8f5'; x.beginPath(); x.moveTo(0, -s * 0.6); x.lineTo(s * 0.4, 0); x.lineTo(0, s * 0.6); x.lineTo(-s * 0.4, 0); x.fill(); }
      x.restore();
    }
    /* positions in half-tile units: {x, y, z}; a tile covers x..x+2, y..y+2 */
    function shape(lvl) {
      const R = mulberry(lvl * 104729 + 3), T = [];
      const W = Math.min(4 + Math.floor((lvl + 1) / 2), 7), H = Math.min(5 + Math.floor(lvl / 2), 8), layers = Math.min(2 + Math.floor(lvl / 2), 4);
      const holes = new Set(); if (lvl > 1) for (let i = 0; i < Math.floor(R() * 3); i++) { const hx = Math.floor(R() * Math.ceil(W / 2)), hy = Math.floor(R() * H); holes.add(hx + ',' + hy); holes.add((W - 1 - hx) + ',' + hy); }
      for (let z = 0; z < layers; z++) { const w = W - z * 2, hh = H - z * 2; if (w < 1 || hh < 1) break; const half = z % 2 && R() < 0.5 && w > 1 ? 1 : 0; for (let y = 0; y < hh; y++) for (let x = 0; x < w - half; x++) { if (z === 0 && holes.has(x + ',' + y)) continue; T.push({ x: (x + z) * 2 + half, y: (y + z) * 2, z }); } }
      if (T.length % 2) T.splice(T.findIndex(t => t.z === Math.max(...T.map(q => q.z))), 1);
      return T;
    }
    const isFree = (t, S) => { let up = false, l = false, r = false; for (const o of S) { if (o === t) continue; if (o.z === t.z + 1 && Math.abs(o.x - t.x) < 2 && Math.abs(o.y - t.y) < 2) up = true; if (o.z === t.z && Math.abs(o.y - t.y) < 2) { if (o.x === t.x - 2) l = true; if (o.x === t.x + 2) r = true; } } return !up && (!l || !r); };
    function deal(S) {
      for (let tries = 0; tries < 60; tries++) {
        const rest = S.slice(), pairs = []; let ok = true;
        while (rest.length) { const fr = rest.filter(t => isFree(t, rest)); if (fr.length < 2) { ok = false; break; } const a = fr.splice(Math.floor(Math.random() * fr.length), 1)[0], b = fr[Math.floor(Math.random() * fr.length)]; pairs.push([a, b]); rest.splice(rest.indexOf(a), 1); rest.splice(rest.indexOf(b), 1); }
        if (!ok) continue;
        const faces = shuf(Array.from({ length: 26 }, (_, i) => i)); pairs.forEach((p, i) => { const f = faces[Math.floor(i / 2) % 26]; p[0].f = f; p[1].f = f; });
        return true;
      }
      return false;
    }
    return Object.assign({
      sk, title: 'Jade Pairs', how: 'Tap two matching tiles to clear them. A tile is free when nothing is on top of it and its left or right side is open.', fsAspect: 0.7,
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      lvl: QG.load(KEY, 1), T: [], sel: null, fly: [], hint: null, tm: 0, shufs: 0, cache: null, bump: 0, done: 0, btns: {},
      geom() {
        if (!this.T.length) return; const mx = Math.max(...this.T.map(t => t.x)) + 2, my = Math.max(...this.T.map(t => t.y)) + 2;
        const tw = Math.floor(Math.min((this.w - 24) / (mx / 2 + 0.3), (this.h - 200) / (my / 2 * 1.28 + 0.3), 74)); this.tw = tw; this.th = Math.round(tw * 1.28); this.dz = Math.max(3, tw * 0.09);
        this.ox0 = Math.round((this.w - tw * mx / 2) / 2 + this.dz); this.oy0 = Math.round(84 + (this.h - 200 - this.th * my / 2) / 2 + this.dz); this.cache = null;
        const bw = Math.min(110, (this.w - 50) / 3); ['hint', 'shuffle', 'restart'].forEach((k, i) => { this.btns[k] = { x: this.w / 2 + (i - 1) * (bw + 10) - bw / 2, y: this.h - 58, w: bw, h: 42 }; });
      },
      layout() { this.geom(); },
      load() { this.T = shape(this.lvl); deal(this.T); this.sel = null; this.fly = []; this.hint = null; this.tm = 0; this.shufs = 0; this.done = 0; this.geom(); this.score = this.lvl; },
      reset() { this.load(); this.state = 'ready'; },
      enter() { if (this.state !== 'run') this.reset(); },
      faceImg(f) {
        if (!this.cache) this.cache = {}; if (this.cache[f]) return this.cache[f];
        const d = Math.min(2, window.devicePixelRatio || 1), o = document.createElement('canvas'); o.width = this.tw * d; o.height = this.th * d; const x = o.getContext('2d'); x.scale(d, d);
        face(x, f, this.tw, this.th); return (this.cache[f] = o);
      },
      pos(t) { return [this.ox0 + t.x / 2 * this.tw - t.z * this.dz, this.oy0 + t.y / 2 * this.th - t.z * this.dz]; },
      order() { return this.T.slice().sort((a, b) => a.z - b.z || a.y - b.y || b.x - a.x); },
      tileAt(p) { const O = this.order(); for (let i = O.length - 1; i >= 0; i--) { const t = O[i], [x, y] = this.pos(t); if (p[0] >= x && p[0] <= x + this.tw && p[1] >= y && p[1] <= y + this.th) return t; } return null; },
      pairs() { const fr = this.T.filter(t => isFree(t, this.T)), out = []; for (let i = 0; i < fr.length; i++) for (let j = i + 1; j < fr.length; j++) if (fr[i].f === fr[j].f) out.push([fr[i], fr[j]]); return out; },
      flatten() {
        /* the remaining tiles can't be dealt into a solvable order where they are, so lay them out flat in a neat block */
        const n = this.T.length, cols = Math.min(n, Math.max(2, Math.ceil(Math.sqrt(n * 1.3)))); this.T.forEach((t, k) => { t.x = (k % cols) * 2; t.y = Math.floor(k / cols) * 2; t.z = 0; }); this.geom();
      },
      reshuffle() { const S = this.T; if (!deal(S)) { this.flatten(); deal(S); } { this.shufs++; this.sel = null; this.hint = null; this.cache = this.cache; sfx(400, 0.12, 0.04, 'triangle'); this.floats.push({ t: 'SHUFFLED', x: this.w / 2, y: this.h * 0.45, age: 0, c: 'good' }); } },
      tap(t) {
        if (!isFree(t, this.T)) { this.bump = 0.25; this.bt = t; sfx(160, 0.08, 0.04, 'square'); return; }
        if (!this.sel) { this.sel = t; sfx(700, 0.03, 0.03, 'sine'); return; }
        if (this.sel === t) { this.sel = null; return; }
        if (this.sel.f === t.f) {
          const a = this.sel; this.T = this.T.filter(q => q !== a && q !== t); this.sel = null; this.hint = null;
          [a, t].forEach((q, i) => { const [x, y] = this.pos(q); this.fly.push({ f: q.f, x, y, t: 0, dir: i ? 1 : -1 }); });
          sfx(900, 0.06, 0.04, 'sine'); sfx(1350, 0.08, 0.03, 'sine'); buzz(10);
          if (!this.T.length) { this.done = 0.001; JING('win'); }
          else if (!this.pairs().length) setTimeout(() => { if (this.T.length && !this.pairs().length) this.reshuffle(); }, 500);
        } else { this.sel = t; sfx(500, 0.03, 0.03, 'sine'); }
      },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          if (this.kick()) return; if (this.state !== 'run' || this.done) return; const p = ptrPos(cv, e);
          if (QG.hit(this.btns.hint, p)) { const P = this.pairs(); if (P.length) { this.hint = P[Math.floor(Math.random() * P.length)]; this.ht = 1.6; sfx(600, 0.05, 0.03); } else this.reshuffle(); return; }
          if (QG.hit(this.btns.shuffle, p)) { this.reshuffle(); return; }
          if (QG.hit(this.btns.restart, p)) { this.load(); this.state = 'run'; return; }
          const t = this.tileAt(p); if (t) this.tap(t);
        });
      },
      key(e) { if (e.type !== 'keydown') return false; if (e.code === 'KeyH') { const P = this.pairs(); if (P.length) { this.hint = P[0]; this.ht = 1.6; } return true; } if (e.code === 'KeyS') { this.reshuffle(); return true; } if (e.code === 'Space' || e.code === 'Enter') { this.kick(); return true; } return false; },
      tick(dt) {
        this.decay(dt); this.bump = Math.max(0, this.bump - dt); for (const f of this.fly) f.t += dt; this.fly = this.fly.filter(f => f.t < 0.6);
        if (this.ht > 0) { this.ht -= dt; if (this.ht <= 0) this.hint = null; }
        if (this.state !== 'run') return; if (!this.done) this.tm += dt;
        if (this.done) { this.done += dt; if (this.done > 1.6) { this.lvl++; QG.save(KEY, this.lvl); this.load(); } }
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, tw = this.tw, th = this.th, dz = this.dz, F = s => QG.F(s, '"Playfair Display",Georgia,serif', 700);
        QG.T(c, 'Jade Pairs', w / 2, 28, F(24), '#f6edd4'); const mm = Math.floor(this.tm / 60), ss = Math.floor(this.tm % 60);
        QG.T(c, 'Level ' + this.lvl + '   ·   ' + this.T.length + ' tiles   ·   ' + mm + ':' + String(ss).padStart(2, '0'), w / 2, 56, QG.F(13, 'Figtree,sans-serif', 600), 'rgba(246,237,212,.75)');
        if (tw) {
          const O = this.order(), hs = this.hint ? this.hint : [];
          for (const t of O) {
            let [x, y] = this.pos(t); if (this.bump && this.bt === t) x += Math.sin(this.bump * 60) * 3;
            const free = isFree(t, this.T), sel = this.sel === t, hi = hs.includes(t);
            c.fillStyle = '#0e3b2c'; QG.rr(c, x + 1, y + 2, tw + dz * 0.6, th + dz * 0.6, tw * 0.14); c.fill();
            c.fillStyle = '#1f7a57'; QG.rr(c, x + dz * 0.15, y + dz * 0.25, tw + dz * 0.45, th + dz * 0.45, tw * 0.14); c.fill();
            c.fillStyle = '#d9cfb3'; QG.rr(c, x + dz * 0.1, y + dz * 0.1, tw, th, tw * 0.13); c.fill();
            c.fillStyle = sel ? '#fff3b0' : '#fbf6e9'; QG.rr(c, x, y, tw, th, tw * 0.13); c.fill();
            c.drawImage(this.faceImg(t.f), x, y, tw, th);
            if (!free) { c.fillStyle = 'rgba(30,50,40,.28)'; QG.rr(c, x, y, tw, th, tw * 0.13); c.fill(); }
            if (sel || hi) { c.strokeStyle = sel ? '#e8902a' : '#3fd28a'; c.lineWidth = 3; QG.rr(c, x + 1.5, y + 1.5, tw - 3, th - 3, tw * 0.12); c.stroke(); }
          }
          for (const f of this.fly) { const k = f.t / 0.6; c.globalAlpha = 1 - k; const x = f.x + f.dir * k * 40, y = f.y - k * 80; c.fillStyle = '#fff3b0'; QG.rr(c, x, y, tw, th, tw * 0.13); c.fill(); c.drawImage(this.faceImg(f.f), x, y, tw, th); c.globalAlpha = 1; }
        }
        [['hint', 'Hint'], ['shuffle', 'Shuffle'], ['restart', 'Restart']].forEach(([k, l]) => { const b = this.btns[k]; if (b) QG.btn(c, b, l, { fill: 'rgba(246,237,212,.14)', fg: '#f6edd4', line: 'rgba(246,237,212,.35)', font: QG.F(15, 'Figtree,sans-serif', 600), r: 21 }); });
        if (this.done) QG.T(c, 'Beautiful.', w / 2, h / 2, F(40), '#fff3b0');
        drawFloats(c, this);
        if (this.state === 'ready') veil(c, w, h, 'Jade Pairs', this.how + ' Level ' + this.lvl + '.');
      }
    }, MIX);
  }
  skin('jadepairs', { bg: ['#1d5a45', '#0f3a2c'], pat: 'speck', patc: 'rgba(255,255,255,.035)', fg: '#f6edd4', dim: '#b8d3c3', panel: '#fbf6e9', pfg: '#0f3a2c', dark: true, line: '#e8b22a', lw: 0, r: 16, soft: 16, shc: 'rgba(0,0,0,.4)', pal: ['#e8b22a', '#c8323a', '#1f7a57', '#fbf6e9'], good: '#3fd28a', bad: '#c8323a', font: '"Playfair Display",Georgia,serif', fw: 700, fs: 1, mono: 'Figtree,sans-serif', mw: 600, ms: 1, veil: 'rgba(15,58,44,.7)', vfg: '#f6edd4', slide: '#0f3a2c', sbgc: '#0f3a2c', sfg: '#f6edd4', sdim: '#b8d3c3', stag: '#e8b22a', tsize: 26, tfw: 700, tls: '0', frame: '' });
  NEW_SLIDES.push(mk(makeJadePairs(SKINS.jadepairs), 'Jade Pairs', SKINS.jadepairs, 'Calm tile matching with big tiles you can actually read. Find two matching free tiles and tap them to clear the pair. Every level is dealt so it can be solved, and there is a hint button if you get stuck.', '#mahjong #relaxing #tilematch', 15.2e9, 1.9e9, 2.2e9, 'mahjong'));

