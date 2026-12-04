  /* ===== Pour Decisions: sort the coloured drinks so each glass holds one colour ===== */
  function makePour(sk) {
    const KEY = 'pour', CAP = 4;
    const COLS = ['#ff5a5f', '#3fa7ff', '#ffd23f', '#3ccf7a', '#b06bff', '#ff9a3c', '#ff7ac6', '#2ee6d6', '#8a5a3a', '#cfd8e3', '#1f3c88', '#a3e635'];
    const canPour = (T, a, b) => { const A = T[a], B = T[b]; if (a === b || !A.length || B.length >= CAP) return false; return !B.length || B[B.length - 1] === A[A.length - 1]; };
    const doPour = (T, a, b) => { const A = T[a], B = T[b], col = A[A.length - 1]; let n = 0; while (A.length && A[A.length - 1] === col && B.length < CAP) { B.push(A.pop()); n++; } return n; };
    const solved = T => T.every(t => !t.length || (t.length === CAP && t.every(x => x === t[0])));
    function solvable(T0) {
      const seen = new Set(); let nodes = 0;
      const key = T => T.map(t => t.join(',')).sort().join('|');
      const dfs = T => {
        if (solved(T)) return true; if (++nodes > 60000) return false; const k = key(T); if (seen.has(k)) return false; seen.add(k);
        for (let a = 0; a < T.length; a++) for (let b = 0; b < T.length; b++) {
          if (!canPour(T, a, b)) continue; const A = T[a]; if (!T[b].length && A.every(x => x === A[0])) continue;
          const C = T.map(t => t.slice()); doPour(C, a, b); if (dfs(C)) return true;
        }
        return false;
      };
      return dfs(T0.map(t => t.slice()));
    }
    function gen(lvl) {
      const n = Math.min(3 + Math.floor((lvl - 1) / 2), 11);
      for (let tries = 0; tries < 60; tries++) {
        const all = []; for (let i = 0; i < n; i++) for (let k = 0; k < CAP; k++) all.push(i); const bag = shuf(all);
        const T = []; for (let i = 0; i < n; i++) T.push(bag.slice(i * CAP, i * CAP + CAP)); T.push([], []);
        if (T.some(t => t.length === CAP && t.every(x => x === t[0]))) continue;
        if (solvable(T)) return T;
      }
      const T = []; for (let i = 0; i < n; i++) T.push([i, i, i, i]); T.push([], []); for (let i = 0; i < n * 3; i++) { const a = (Math.random() * n) | 0, b = n + (i % 2); if (T[b].length < CAP) T[b].push(T[a].pop()); } return T;
    }
    return Object.assign({
      sk, title: 'Pour Decisions', how: 'Tap a glass, then tap another to pour. Pour only onto the same colour or into an empty glass. One colour per glass to win.', fsAspect: 0.7,
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      lvl: QG.load(KEY, 1), T: [], sel: -1, hist: [], anim: null, won: 0, conf: [], btns: {},
      layout() { this.geom(); },
      geom() {
        const n = this.T.length || 5, w = this.w, h = this.h, rows = n > 7 ? 2 : 1, per = Math.ceil(n / rows);
        this.tw = Math.min(46, (w - 24) / per - 12); this.th = Math.min(this.tw * 3.7, (h - 220) / rows - 30); this.seg = (this.th - this.tw * 0.35) / CAP;
        this.pos = []; for (let i = 0; i < n; i++) { const r = Math.floor(i / per), k = i - r * per, cnt = Math.min(per, n - r * per), gap = (w - cnt * this.tw) / (cnt + 1); this.pos.push({ x: gap + k * (this.tw + gap), y: 130 + r * (this.th + 50) + (rows === 1 ? (h - 260 - this.th) / 2 : 0) }); }
        const bw = 92; this.btns = { undo: { x: w / 2 - bw - 8, y: h - 60, w: bw, h: 40 }, redo: { x: w / 2 + 8, y: h - 60, w: bw, h: 40 } };
      },
      reset() { this.T = gen(this.lvl); this.sel = -1; this.hist = []; this.anim = null; this.won = 0; this.conf = []; this.geom(); if (this.state !== 'run') this.state = 'ready'; },
      enter() { if (!this.T.length) this.reset(); },
      tubeAt(p) { for (let i = 0; i < this.T.length; i++) { const q = this.pos[i]; if (p[0] > q.x - 8 && p[0] < q.x + this.tw + 8 && p[1] > q.y - 30 && p[1] < q.y + this.th + 10) return i; } return -1; },
      tap(p) {
        if (this.won) { if (this.won > 0.6) { this.lvl++; QG.save(KEY, this.lvl); this.reset(); this.state = 'run'; } return; }
        if (QG.hit(this.btns.undo, p)) { if (this.hist.length) { this.T = this.hist.pop(); this.sel = -1; sfx(300, 0.04, 0.03); } return; }
        if (QG.hit(this.btns.redo, p)) { this.reset(); this.state = 'run'; return; }
        if (this.anim) return;
        const i = this.tubeAt(p); if (i < 0) { this.sel = -1; return; }
        if (this.sel < 0) { if (this.T[i].length) { this.sel = i; sfx(500, 0.03, 0.03, 'sine'); } return; }
        if (i === this.sel) { this.sel = -1; return; }
        if (!canPour(this.T, this.sel, i)) { this.sel = this.T[i].length ? i : -1; this.shake = 0.25; sfx(150, 0.06, 0.03, 'square'); return; }
        this.hist.push(this.T.map(t => t.slice())); if (this.hist.length > 60) this.hist.shift();
        const a = this.sel, col = this.T[a][this.T[a].length - 1]; const before = this.T[i].length; const n = doPour(this.T, a, i);
        this.anim = { a, b: i, col, n, before, t: 0 }; this.sel = -1;
      },
      bind(cv) { cv.addEventListener('pointerdown', e => { if (this.kick()) return; this.tap(ptrPos(cv, e)); }); },
      tick(dt) {
        this.decay(dt); QG.stepParts(this.conf, dt, 500);
        if (this.won) this.won += dt;
        if (this.anim) { this.anim.t += dt; if (this.anim.t > 0.55) { const b = this.anim.b; this.anim = null; sfx(420 + this.T[b].length * 60, 0.08, 0.04, 'sine'); if (solved(this.T)) { this.won = 0.01; this.score = this.lvl; JING('win'); const p = this.pos[b]; for (let i = 0; i < 4; i++) QG.parts(this.conf, rand(0, this.w), -10, 12, COLS, 300, 1.6); } } }
      },
      glass(c, x, y, items, extra) {
        const tw = this.tw, th = this.th, sg = this.seg, r = tw / 2;
        c.save(); QG.rr(c, x, y, tw, th, [4, 4, r, r]); c.clip();
        items.forEach((col, k) => { const yy = y + th - (k + 1) * sg - tw * 0.05; const g = c.createLinearGradient(x, 0, x + tw, 0); g.addColorStop(0, COLS[col]); g.addColorStop(0.7, COLS[col]); g.addColorStop(1, 'rgba(0,0,0,.15)'); c.fillStyle = COLS[col]; c.fillRect(x, yy, tw, sg + (k === 0 ? sg : 0.5)); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x + tw * 0.75, yy, tw * 0.25, sg + 0.5); });
        if (extra) { c.fillStyle = COLS[extra.col]; c.fillRect(x, y + th - extra.lvl * sg - tw * 0.05, tw, extra.lvl * sg); }
        c.restore();
        QG.rr(c, x, y, tw, th, [4, 4, r, r]); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2.5; c.stroke();
        c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + tw * 0.18, y + 8, tw * 0.12, th - tw * 0.6);
        c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(x - 4, y - 3, tw + 8, 5);
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h;
        QG.T(c, 'LEVEL ' + this.lvl, w / 2, 40, QG.F(26, '"Shrikhand","Lilita One",serif'), '#fff1e0');
        QG.T(c, this.T.length - 2 + ' colours', w / 2, 72, QG.F(13, 'Figtree,sans-serif', 600), 'rgba(255,241,224,.65)');
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 6, 0);
        const A = this.anim;
        this.T.forEach((t, i) => {
          const q = this.pos[i]; if (A && A.a === i) return;
          let items = t, extra = null;
          if (A && A.b === i) { const f = clamp((A.t - 0.15) / 0.35, 0, 1); items = t.slice(0, A.before); extra = { col: A.col, lvl: 0 }; const add = A.n * f; extra.lvl = add; c.save(); this.glass(c, q.x, q.y, items, null); c.restore(); const sg = this.seg, tw = this.tw; c.save(); QG.rr(c, q.x, q.y, tw, this.th, [4, 4, tw / 2, tw / 2]); c.clip(); c.fillStyle = COLS[A.col]; c.fillRect(q.x, q.y + this.th - (A.before + add) * sg - tw * 0.05, tw, add * sg + 1); c.restore(); return; }
          this.glass(c, q.x, q.y - (this.sel === i ? 18 : 0), items, null);
        });
        if (A) {
          const q = this.pos[A.a], d = this.pos[A.b], f = Math.min(1, A.t / 0.15), back = clamp((A.t - 0.45) / 0.1, 0, 1), m = f * (1 - back);
          const side = d.x > q.x ? -1 : 1, tx = d.x + this.tw / 2 + side * this.tw * 0.9, ty = d.y - this.th * 0.55;
          const x = q.x + (tx - this.tw / 2 - q.x) * m, y = q.y + (ty - q.y) * m;
          c.save(); c.translate(x + this.tw / 2, y + 6); c.rotate(-side * 1.25 * m); this.glass(c, -this.tw / 2, -6, this.T[A.a].concat(m > 0.95 && A.t < 0.45 ? [] : new Array(Math.round(A.n * (1 - clamp((A.t - 0.15) / 0.35, 0, 1)))).fill(A.col)), null); c.restore();
          if (A.t > 0.15 && A.t < 0.5) { c.strokeStyle = COLS[A.col]; c.lineWidth = 5; c.beginPath(); c.moveTo(d.x + this.tw / 2, ty + 10); c.lineTo(d.x + this.tw / 2, d.y + this.th - (A.before) * this.seg); c.stroke(); }
        }
        c.restore();
        QG.btn(c, this.btns.undo, '↶ Undo', { fill: 'rgba(255,255,255,.14)', fg: '#fff1e0', font: QG.F(14, 'Figtree,sans-serif', 700), r: 20 });
        QG.btn(c, this.btns.redo, '⟳ Restart', { fill: 'rgba(255,255,255,.14)', fg: '#fff1e0', font: QG.F(14, 'Figtree,sans-serif', 700), r: 20 });
        QG.drawParts(c, this.conf);
        if (this.won) { c.fillStyle = 'rgba(30,16,46,.55)'; c.fillRect(0, h * 0.38, w, 120); QG.T(c, 'Sorted!', w / 2, h * 0.38 + 46, QG.F(40, '"Shrikhand",serif'), '#fff1e0'); QG.T(c, 'tap for level ' + (this.lvl + 1), w / 2, h * 0.38 + 88, QG.F(14, 'Figtree,sans-serif', 600), '#ffd9b8'); }
        endVeil(this);
      }
    }, MIX);
  }
  skin('pour', { bg: ['#4a2a5e', '#1e102e'], pat: 'none', fg: '#fff1e0', dim: '#d7b9ff', panel: '#2a1840', pfg: '#fff1e0', dark: true, line: '#ff9ac6', lw: 0, r: 18, pal: ['#ff5a5f', '#3fa7ff', '#ffd23f', '#3ccf7a'], good: '#3ccf7a', bad: '#ff5a5f', font: '"Shrikhand","Lilita One",serif', fw: 400, fs: 0.95, mono: 'Figtree,sans-serif', mw: 600, ms: 1, veil: 'rgba(30,16,46,.72)', vfg: '#fff1e0', slide: '#1e102e', sbgc: '#1e102e', sfg: '#fff1e0', sdim: '#d7b9ff', stag: '#ff9ac6', tsize: 26, tfw: 400, tls: '0', frame: '' });
  NEW_SLIDES.push(mk(makePour(SKINS.pour), 'Pour Decisions', SKINS.pour, 'A bar full of mixed-up drinks. Pour from glass to glass until every glass is one colour. Every level adds a colour. Undo is free.', '#sorting #puzzle #satisfying', 20.7e9, 3.0e9, 3.9e9, 'pour'));

