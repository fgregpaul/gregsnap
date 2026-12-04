  /* ===== Galaxy Hunt 64 v2: open hub, sky islands, and walk-around planets. Own software renderer, no libraries. ===== */
  function makeGalaxy64(sk) {
    const V = {
      a: (p, q) => [p[0] + q[0], p[1] + q[1], p[2] + q[2]], s: (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], m: (p, k) => [p[0] * k, p[1] * k, p[2] * k],
      d: (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], x: (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]],
      l: p => Math.hypot(p[0], p[1], p[2]), n: p => { const l = Math.hypot(p[0], p[1], p[2]) || 1; return [p[0] / l, p[1] / l, p[2] / l]; },
      lerp: (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]
    };
    const rot = (v, k, ang) => { const c = Math.cos(ang), s = Math.sin(ang), d = V.d(k, v), cr = V.x(k, v); return [v[0] * c + cr[0] * s + k[0] * d * (1 - c), v[1] * c + cr[1] * s + k[1] * d * (1 - c), v[2] * c + cr[2] * s + k[2] * d * (1 - c)]; };
    const perp = u => V.n(Math.abs(u[1]) < 0.9 ? V.x(u, [0, 1, 0]) : V.x(u, [1, 0, 0]));
    const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const LGT = V.n([0.45, 0.85, 0.35]);
    const GRAV = 34, J1 = 12.8, J2 = 15.4, J3 = 19.2, RUN = 8.2, PR = 0.4, PH = 1.6, HP = 3;

    /* ---- face builders (local or world space). face = { v:[pts], n, col, emit?, alpha?, flat? } ---- */
    const boxF = (out, cx, cy, cz, w, h, d, col, top) => { const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2, z0 = cz - d / 2, z1 = cz + d / 2;
      out.push({ v: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], n: [0, 1, 0], col: top || col }, { v: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], n: [0, 0, 1], col }, { v: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], n: [0, 0, -1], col },
        { v: [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], n: [1, 0, 0], col }, { v: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], n: [-1, 0, 0], col }, { v: [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], n: [0, -1, 0], col }); };
    const sphF = (out, cx, cy, cz, r, seg, ring, col, emit, col2) => { const pt = (i, j) => { const la = Math.PI * i / ring - Math.PI / 2, lo = TAU * j / seg; return [Math.cos(la) * Math.cos(lo), Math.sin(la), Math.cos(la) * Math.sin(lo)]; };
      for (let i = 0; i < ring; i++) for (let j = 0; j < seg; j++) { const a = pt(i, j), b = pt(i, j + 1), c2 = pt(i + 1, j + 1), d = pt(i + 1, j), m = V.n([(a[0] + b[0] + c2[0] + d[0]) / 4, (a[1] + b[1] + c2[1] + d[1]) / 4, (a[2] + b[2] + c2[2] + d[2]) / 4]);
        out.push({ v: [a, b, c2, d].map(p => [cx + p[0] * r, cy + p[1] * r, cz + p[2] * r]), n: m, col: col2 && (i + j) % 2 ? col2 : col, emit }); } };
    const cylF = (out, x, y, z, r, h, seg, top1, top2, side, taper) => { const tp = taper == null ? 0.78 : taper; for (let i = 0; i < seg; i++) { const a0 = TAU * i / seg, a1 = TAU * (i + 1) / seg, am = (a0 + a1) / 2;
      out.push({ v: [[x, y, z], [x + Math.cos(a0) * r, y, z + Math.sin(a0) * r], [x + Math.cos(a1) * r, y, z + Math.sin(a1) * r]], n: [0, 1, 0], col: i % 2 ? top1 : top2 });
      out.push({ v: [[x + Math.cos(a0) * r, y, z + Math.sin(a0) * r], [x + Math.cos(a1) * r, y, z + Math.sin(a1) * r], [x + Math.cos(a1) * r * tp, y - h, z + Math.sin(a1) * r * tp], [x + Math.cos(a0) * r * tp, y - h, z + Math.sin(a0) * r * tp]], n: V.n([Math.cos(am), (1 - tp) * r / h, Math.sin(am)]), col: side }); } };
    const coneF = (out, x, y, z, r, h, seg, col) => { for (let i = 0; i < seg; i++) { const a0 = TAU * i / seg, a1 = TAU * (i + 1) / seg, am = (a0 + a1) / 2; out.push({ v: [[x + Math.cos(a0) * r, y, z + Math.sin(a0) * r], [x + Math.cos(a1) * r, y, z + Math.sin(a1) * r], [x, y + h, z]], n: V.n([Math.cos(am) * h, r, Math.sin(am) * h]), col: i % 2 ? col : mixc(col, [0, 0, 0], 0.12) }); } };
    const ringF = (out, cy, R, col, n) => { for (let i = 0; i < n; i++) { const a = TAU * i / n; boxF(out, Math.cos(a) * R, cy + Math.sin(a) * R, 0, 0.42, 0.42, 0.42, col); } const disc = []; for (let i = 0; i < 16; i++) { const a = TAU * i / 16; disc.push([Math.cos(a) * R * 0.88, cy + Math.sin(a) * R * 0.88, 0]); } out.push({ v: disc, n: [0, 0, 1], col: mixc(col, [255, 255, 255], 0.5), alpha: 0.35, flat: true, emit: true }); out.forEach(f => { if (!f.alpha) f.emit = true; }); };
    // transform local faces (x right, y up, z forward) to world with basis
    const xform = (faces, o, R) => faces.map(f => ({ v: f.v.map(p => [o[0] + R.x[0] * p[0] + R.y[0] * p[1] + R.z[0] * p[2], o[1] + R.x[1] * p[0] + R.y[1] * p[1] + R.z[1] * p[2], o[2] + R.x[2] * p[0] + R.y[2] * p[1] + R.z[2] * p[2]]), n: [R.x[0] * f.n[0] + R.y[0] * f.n[1] + R.z[0] * f.n[2], R.x[1] * f.n[0] + R.y[1] * f.n[1] + R.z[1] * f.n[2], R.x[2] * f.n[0] + R.y[2] * f.n[1] + R.z[2] * f.n[2]], col: f.col, emit: f.emit, alpha: f.alpha, flat: f.flat }));
    const basis = (up, fw) => { const y = V.n(up); let z = V.s(fw, V.m(y, V.d(fw, y))); if (V.l(z) < 1e-3) z = perp(y); z = V.n(z); return { x: V.n(V.x(y, z)), y, z }; };

    /* ---- worlds ---- */
    const WORLDS = {};
    const C = n => hex(n);
    // PLAZA (flat hub)
    (() => {
      const W = { id: 'plaza', name: 'Plaza', kind: 'flat', sky: 'day', boxes: [], cyls: [], stat: [], gal: [], coins: [], red: [], foes: [], portals: [], stars: [], ground: { x0: -35, x1: 35, z0: -35, z1: 35, y: 0 }, spawn: [0, 0, 16], spawnF: [0, 0, -1] };
      const gf = []; for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { const x0 = -35 + i * 10, z0 = -35 + j * 10; gf.push({ v: [[x0, 0, z0], [x0 + 10, 0, z0], [x0 + 10, 0, z0 + 10], [x0, 0, z0 + 10]], n: [0, 1, 0], col: (i + j) % 2 ? C('#7fd65a') : C('#72c851') }); }
      [[-35, -35, 70, 0], [-35, 35, 70, 0], [-35, -35, 0, 70], [35, -35, 0, 70]].forEach(([x, z, dx, dz]) => { const n = dx ? [0, 0, z < 0 ? -1 : 1] : [x < 0 ? -1 : 1, 0, 0]; gf.push({ v: [[x, 0, z], [x + dx, 0, z + dz], [x + dx, -3, z + dz], [x, -3, z]], n, col: C('#8a5a33') }); });
      W.stat.push({ faces: gf, ground: true });
      const B = (x0, x1, y0, y1, z0, z1, col, top) => { const b = { x0, x1, y0, y1, z0, z1 }; W.boxes.push(b); const f = []; boxF(f, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, C(col), top ? C(top) : null); W.stat.push({ faces: f, box: b }); return b; };
      // the tower
      B(-5, 5, 0, 6, -25, -15, '#d9c7a3', '#e9dcc0'); B(-3.5, 3.5, 6, 11, -23.5, -16.5, '#cdb894', '#e3d3b3'); B(-2, 2, 11, 15, -22, -18, '#c0a984', '#ffd36b');
      B(-9, -6, 0, 2, -14.5, -11.5, '#b0a080', '#d8c9a8'); B(-10, -7, 0, 4, -19, -16, '#b0a080', '#d8c9a8'); B(3.75, 4.95, 6, 9, -16.2, -15.2, '#b0a080', '#d8c9a8'); B(2.2, 3.4, 11, 13, -17.8, -16.6, '#b0a080', '#d8c9a8');
      W.gal.push({ p: [0, 16.6, -20] });
      // wall kick chimney
      B(19, 20, 0, 12, 6, 14, '#9aa7c7', '#c4cde3'); B(23, 24, 0, 12, 6, 14, '#9aa7c7', '#c4cde3');
      W.gal.push({ p: [21.5, 13.4, 10] });
      // hill steps
      B(-25, -19, 0, 2, 12, 18, '#8bc56a', '#a6dc7f'); B(-28.5, -23.5, 0, 4, 4, 9, '#86bd65', '#a6dc7f'); B(-22, -18, 5, 6, -2, 2, '#c58a5a', '#e4ad7c'); B(-14.5, -11.5, 7, 8, -5.5, -2.5, '#c58a5a', '#e4ad7c');
      W.gal.push({ p: [-13, 9.6, -4] });
      W.gal.push({ p: [0, 1.6, 6], hidden: true, red: true });
      // trees
      [[12, 12], [-6, 8], [28, -25], [-28, -28], [8, 26], [25, 26], [-26, 26], [30, 4]].forEach(([x, z]) => { const f = []; cylF(f, x, 2.6, z, 0.45, 2.6, 6, C('#7a4a2a'), C('#7a4a2a'), C('#6b3f22'), 1); coneF(f, x, 2.2, z, 2, 4.2, 8, C('#2f9e5a')); W.stat.push({ faces: f, c: [x, 3, z], r: 2 }); W.cyls.push({ x, z, r: 0.45, top: 2.6, h: 2.6, tree: true }); });
      // coins
      for (let i = 0; i < 6; i++) { const a = TAU * i / 6; W.coins.push({ p: [12 + Math.cos(a) * 2.6, 0.8, 12 + Math.sin(a) * 2.6] }); }
      for (let i = 0; i < 5; i++) W.coins.push({ p: [0, 0.8, 11 - i * 2] });
      [[-22, 2.8, 15], [-26, 4.8, 6.5], [-20, 6.8, 0], [-3, 6.8, -16], [3, 11.8, -17], [21.5, 0.8, 7], [21.5, 0.8, 13]].forEach(p => W.coins.push({ p }));
      [[30, 0.8, 0], [-30, 0.8, -10], [0, 0.8, 30], [4, 6.8, -24], [-26, 4.8, 8.5], [21.5, 0.8, 10], [-20, 6.8, 1.5], [28, 0.8, 28]].forEach(p => W.red.push({ p }));
      W.foes.push({ c: [6, 0, 0], r: 4, a: 0, sp: 0.9 }, { c: [-15, 0, -15], r: 3, a: 2, sp: 1.1 }, { c: [20, 0, -15], r: 3, a: 4, sp: 1.0 }, { c: [-4, 0, 24], r: 3.5, a: 1, sp: 0.8 });
      W.portals.push({ p: [14, 0, -6], f: [0, 0, 1], to: 'sky', label: 'Sky Islands', col: C('#6fd0ff') }, { p: [-12, 0, 22], f: [0, 0, -1], to: 'planets', label: 'Planetoids', col: C('#c79bff') });
      WORLDS.plaza = W;
    })();
    // SKY ISLANDS (flat, no ground)
    (() => {
      const W = { id: 'sky', name: 'Sky Islands', kind: 'flat', sky: 'day', boxes: [], cyls: [], stat: [], gal: [], coins: [], red: [], foes: [], portals: [], stars: [], ground: null, spawn: [0, 0, 2], spawnF: [0, 0, -1] };
      const rnd = mulberry(64), PLs = [];
      const add = (x, y, z, r, a, b, s) => { const f = []; cylF(f, x, y, z, r, 2.0, 16, a, b, s); W.stat.push({ faces: f, c: [x, y - 1, z], r }); W.cyls.push({ x, z, r, top: y, h: 2 }); PLs.push({ x, y, z, r }); };
      add(0, 0, 0, 6, C('#79d957'), C('#6cc84c'), C('#8a5a33'));
      let th = 0, px = 0, pz = 0, py = 0, pr = 6; const dys = [0.9, 0.9, 0.5, 1.2, -0.5, 0.9, 0.9, 0.4, 1.1, 0.9, -0.4, 0.9, 1.0, 0.8, 0.9];
      for (let i = 1; i <= 15; i++) { const r = i === 15 ? 4.4 : 2.3 + rnd() * 0.9, gap = 2.0 + rnd() * 0.9; th += 0.5 + rnd() * 0.3; const dist = pr + r + gap; px += -Math.sin(th) * dist; pz += -Math.cos(th) * dist; py += dys[i - 1]; pr = r; const g = i % 3;
        add(px, py, pz, r, [C('#79d957'), C('#ffd86b'), C('#7fd6ff')][g], [C('#6cc84c'), C('#f4c24c'), C('#6cc6f0')][g], [C('#8a5a33'), C('#a8682f'), C('#5a6fa8')][g]); }
      for (let i = 0; i < 22; i++) { const a = rnd() * TAU, d = 45 + rnd() * 60, r = 4 + rnd() * 8, f = [], x = Math.cos(a) * d + PLs[8].x * 0.3, y = -6 - rnd() * 18, z = Math.sin(a) * d + PLs[8].z * 0.3; cylF(f, x, y, z, r, 3 + rnd() * 6, 10, C('#a9e48a'), C('#9ad87c'), C('#8a8fb8')); W.stat.push({ faces: f, c: [x, y, z], r }); }
      [4, 8, 12, 15].forEach(i => W.gal.push({ p: [PLs[i].x, PLs[i].y + 1.7, PLs[i].z] }));
      [1, 2, 3, 6, 7, 10, 11, 13, 14].forEach(i => W.coins.push({ p: [PLs[i].x, PLs[i].y + 0.8, PLs[i].z] }));
      [5, 9, 13].forEach(i => W.foes.push({ c: [PLs[i].x, PLs[i].y, PLs[i].z], r: Math.min(PLs[i].r * 0.6, 1.9), a: rand(0, 6), sp: 1.4 }));
      W.portals.push({ p: [3.2, 0, 3.2], f: V.n([-1, 0, -1]), to: 'plaza', label: 'Plaza', col: C('#ffd36b') });
      W.spawnF = V.n([PLs[1].x, 0, PLs[1].z]); W.spawn = V.m(W.spawnF, -2); W.portals[0].p = V.a(V.m(W.spawnF, -2), V.m(V.n(V.x(W.spawnF, [0, 1, 0])), 3)); W.portals[0].f = V.m(W.spawnF, -1).map((v, k) => k === 1 ? 0 : v);
      W.PLs = PLs; WORLDS.sky = W;
    })();
    // PLANETOIDS (spherical gravity)
    (() => {
      const W = { id: 'planets', name: 'Planetoids', kind: 'planet', sky: 'space', planets: [], stat: [], gal: [], coins: [], red: [], foes: [], portals: [], stars: [], deco: [] };
      const P = (c, R, a, b, name) => { const f = []; sphF(f, c[0], c[1], c[2], R, Math.round(10 + R * 1.2), Math.round(7 + R * 0.7), C(a), false, C(b)); const pl = { c, R, name, faces: f }; W.planets.push(pl); W.stat.push({ faces: f, planet: pl, c, r: R }); return pl; };
      const A = P([0, 0, 0], 7, '#7fd65a', '#6fc24e', 'A'), B = P([0, 0, -17], 6, '#f2d27a', '#e6c264', 'B'), Cc = P([16, 6, -24], 5, '#ff8a5c', '#f07a4c', 'C'), D = P([10, 20, -6], 8, '#9fd8ff', '#8cc8f2', 'D');
      const on = (pl, dir, h) => V.a(pl.c, V.m(V.n(dir), pl.R + h));
      W.spawn = on(A, [0, 1, 0], 0.05); W.spawnF = [0, 0, -1];
      W.gal.push({ p: on(A, [0, -1, 0], 1.3) }, { p: on(B, [0, 0, -1], 5.3) }, { p: on(Cc, [1, 0.1, -0.4], 1.3) }, { p: on(D, [-1, 0.6, 0.2], 1.3) });
      for (let i = 0; i < 10; i++) { const a = TAU * i / 10; W.coins.push({ p: on(A, [Math.cos(a), 0, Math.sin(a)], 0.8) }); }
      for (let i = 0; i < 8; i++) { const a = TAU * i / 8; W.coins.push({ p: on(D, [Math.cos(a), Math.sin(a), 0.25], 0.8) }); }
      for (let i = 0; i < 5; i++) W.coins.push({ p: on(B, [Math.sin(i * 0.5 - 1), 0.6, Math.cos(i * 0.5 - 1) * -1], 0.8) });
      // trees on planets
      const tree = (pl, dir, col, h) => { const u = V.n(dir), R = basis(u, perp(u)), f = []; coneF(f, 0, 0.6, 0, 1.1, h, 7, C(col)); cylF(f, 0, 0.7, 0, 0.25, 0.8, 5, C('#7a4a2a'), C('#7a4a2a'), C('#6b3f22'), 1); const wf = xform(f, on(pl, u, 0), R); W.stat.push({ faces: wf, c: on(pl, u, 1.5), r: 1.2, on: pl }); };
      tree(A, [0.6, 0.8, 0.2], '#2f9e5a', 2.6); tree(A, [-0.7, 0.5, 0.4], '#2f9e5a', 2.2); tree(A, [0.2, -0.5, 0.9], '#2f9e5a', 2.4); tree(B, [0.8, 0.4, -0.2], '#5aa04a', 2); tree(B, [-0.6, -0.6, -0.3], '#5aa04a', 1.8);
      tree(D, [0.5, 0.8, 0.3], '#e8f6ff', 3); tree(D, [-0.3, -0.7, 0.6], '#e8f6ff', 2.6); tree(D, [0.9, -0.2, -0.4], '#e8f6ff', 2.8); tree(Cc, [0.2, 0.9, 0.3], '#6b2f1f', 1.6);
      // launch stars
      const LS = (from, to) => { const dir = V.n(V.s(to.c, from.c)); W.stars.push({ pl: from, p: on(from, dir, 0.1), u: dir, to }); };
      LS(B, Cc); LS(Cc, D); LS(D, A);
      W.foes.push({ pl: A, axis: [1, 0, 0], start: [0, 0, 1], a: 0, sp: 0.35 }, { pl: Cc, axis: [0, 1, 0], start: [1, 0, 0], a: 1, sp: 0.5 }, { pl: D, axis: V.n([0, 0.3, 1]), start: [1, 0, 0], a: 2, sp: 0.3 }, { pl: B, axis: [0, 1, 0], start: [0, 0, -1], a: 3, sp: 0.4 });
      W.portals.push({ p: on(A, [0.55, 0.55, 0.62], 0), up: V.n([0.55, 0.55, 0.62]), f: [0, 0, 1], to: 'plaza', label: 'Plaza', col: C('#ffd36b'), pl: A });
      WORLDS.planets = W;
    })();
    let GID = 0; Object.values(WORLDS).forEach(W => W.gal.forEach(g => { g.id = GID++; }));
    const NGAL = GID;
    const STARS = []; { const r = mulberry(7); for (let i = 0; i < 140; i++) STARS.push([r(), r(), r() * 1.5 + 0.3]); }

    return Object.assign({
      sk, hold: true, title: 'Galaxy Hunt 64', how: 'Left side: drag to move. Right side: drag to turn the camera. A jumps: jump again as you land for a double, then triple jump. Z+A running is a long jump, Z+A standing is a backflip, Z in the air is a ground pound. Jump into a wall, then jump again to wall kick. PC: WASD, Space, Shift, Q/E to turn.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], ptr: {}, keys: {},
      layout() { this.geomUI(); },
      geomUI() { this.bA = { x: this.w - 52, y: this.h - 62, r: 34 }; this.bZ = { x: this.w - 128, y: this.h - 38, r: 25 }; },
      reset() { this.geomUI(); Object.values(WORLDS).forEach(W => W.gal.forEach(g => { if (g.red) g.hidden = true; })); this.got = new Set(); this.coins = 0; this.hp = HP; this.score = 0; this.floats = []; this.ptr = {}; this.keys = {}; this.stick = null; this.camd = null; this.coinsTaken = {}; this.redTaken = {}; this.t3 = 0; this.warpT = 0; this.load('plaza'); this.state = 'ready'; },
      enter() { this.reset(); },
      load(id, at) { const W = WORLDS[id]; this.WD = W; this.p = (at || W.spawn).slice(); this.v = [0, 0, 0]; this.u = [0, 1, 0]; if (W.kind === 'planet') this.u = V.n(V.s(this.p, this.nearest(this.p).c)); this.fv = V.n(V.s(W.spawnF, V.m(this.u, V.d(W.spawnF, this.u)))); this.cf = this.fv.slice(); this.cam = null; this.camUp = this.u.slice();
        this.gr = false; this.chain = 0; this.landT = 9; this.jumpBuf = 0; this.gp = 0; this.gpOn = false; this.wallT = 0; this.wallN = null; this.flip = 0; this.flipDir = 1; this.inv = 0; this.launch = null; this.safe = this.p.slice(); this.lj = false; this.squash = 0; this.run = 0; this.zPress = false; this.portalLock = 1.2;
        W.foes.forEach(f => { f.alive = true; f.sq = 0; }); },
      nearest(p) { let best = null, bd = 1e9; this.WD.planets.forEach(pl => { const d = V.l(V.s(p, pl.c)) - pl.R; if (d < bd) { bd = d; best = pl; } }); best.sd = bd; return best; },
      hitBtn(b, p) { return Math.hypot(p[0] - b.x, p[1] - b.y) < b.r + 10; },
      zHeld() { return Object.values(this.ptr).indexOf('z') >= 0 || this.keys.z; },
      bind(cv) {
        cv.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') this.touched = true; if (this.kick()) return; this.geomUI(); const p = ptrPos(cv, e); try { cv.setPointerCapture(e.pointerId); } catch (_) {}
          if (this.hitBtn(this.bA, p)) { this.ptr[e.pointerId] = 'a'; this.jumpBuf = 0.15; return; } if (this.hitBtn(this.bZ, p)) { this.ptr[e.pointerId] = 'z'; this.zPress = true; return; }
          if (p[0] < this.w * 0.5 && !this.stick) { this.stick = { id: e.pointerId, ox: p[0], oy: p[1], x: 0, y: 0, px: p[0], py: p[1] }; this.ptr[e.pointerId] = 's'; }
          else if (!this.camd) { this.camd = { id: e.pointerId, lx: p[0], moved: 0, t: performance.now() }; this.ptr[e.pointerId] = 'c'; } });
        cv.addEventListener('pointermove', e => { const p = ptrPos(cv, e);
          if (this.stick && this.stick.id === e.pointerId) { let dx = p[0] - this.stick.ox, dy = p[1] - this.stick.oy; const L = Math.hypot(dx, dy), M = 46; if (L > M) { dx *= M / L; dy *= M / L; } this.stick.x = dx / M; this.stick.y = -dy / M; this.stick.px = this.stick.ox + dx; this.stick.py = this.stick.oy + dy; }
          else if (this.camd && this.camd.id === e.pointerId) { const dx = p[0] - this.camd.lx; this.camd.moved += Math.abs(dx); this.turn(-dx * 0.008); this.camd.lx = p[0]; } });
        const up = e => { delete this.ptr[e.pointerId]; if (this.stick && this.stick.id === e.pointerId) this.stick = null; else if (this.camd && this.camd.id === e.pointerId) { if (this.camd.moved < 14 && performance.now() - this.camd.t < 300) { this.jumpBuf = 0.15; this.tapJ = true; } this.camd = null; } };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); },
      key(e) { const d = e.type === 'keydown', m = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', KeyQ: 'cl', KeyE: 'cr', ShiftLeft: 'z', ShiftRight: 'z', KeyC: 'z', KeyK: 'z', Space: 'j', KeyJ: 'j' }[e.code]; if (!m) return false;
        if (this.state !== 'run') { if (d) this.kick(); return true; } if (m === 'j') { if (d && !this.keys.j) this.jumpBuf = 0.15; this.keys.j = d; return true; } if (m === 'z' && d && !this.keys.z) this.zPress = true; this.keys[m] = d; return true; },
      turn(a) { this.cf = rot(this.cf, this.u, a); },
      hurt(from) { if (this.inv > 0) return; this.hp--; this.inv = 1.5; this.flash = 0.35; this.shake = 0.4; sfx(150, 0.25, 0.05, 'sine'); const away = V.s(this.p, from), vt = V.s(away, V.m(this.u, V.d(away, this.u))); this.v = V.a(V.m(V.n(vt), 7), V.m(this.u, 7)); this.gr = false; if (this.hp <= 0) { this.coins = Math.max(0, this.coins - 10); this.floats.push({ t: 'Ouch! -10 coins', x: this.w / 2, y: this.h * 0.35, age: 0, c: 'bad' }); this.hp = HP; this.load(this.WD.id); } },
      warp(to) { this.warpT = 0.9; this.warpTo = to; sfx(520, 0.3, 0.05, 'sine'); setTimeout(() => sfx(780, 0.3, 0.05, 'sine'), 120); },
      collectGal(g) { if (this.got.has(g.id)) return; this.got.add(g.id); this.score = this.got.size * 100 + this.coins * 2; this.best = Math.max(this.best, this.score); this.floats.push({ t: 'GALAXY ' + this.got.size + '/' + NGAL, x: this.w / 2, y: this.h * 0.3, age: 0, c: 'good' }); JING('win'); this.hp = HP;
        if (this.got.size >= NGAL) { this.msg = 'Every galaxy found! ' + this.coins + ' coins'; this.state = 'dead'; this.dead = 0; } },
      tick(dt) {
        this.decay(dt); this.t3 += dt; if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') { this.turn(dt * 0.2); this.updCam(dt); return; }
        dt = Math.min(dt, 1 / 30); const W = this.WD;
        if (this.warpT > 0) { const was = this.warpT; this.warpT -= dt; if (was > 0.45 && this.warpT <= 0.45) this.load(this.warpTo); this.updCam(dt); return; }
        this.inv = Math.max(0, this.inv - dt); this.jumpBuf = Math.max(0, this.jumpBuf - dt); this.landT += dt; this.wallT = Math.max(0, this.wallT - dt); this.squash = Math.max(0, this.squash - dt * 4); this.flip = Math.max(0, this.flip - dt); this.portalLock = Math.max(0, this.portalLock - dt);
        W.foes.forEach(f => { f.a += dt * f.sp; if (!f.alive) f.sq = Math.max(0, f.sq - dt * 2); });
        // launch star flight
        if (this.launch) { const L = this.launch; L.t += dt / L.dur; const t = Math.min(1, L.t), it = 1 - t; const b = [0, 1, 2].map(k => it * it * it * L.p0[k] + 3 * it * it * t * L.c0[k] + 3 * it * t * t * L.c1[k] + t * t * t * L.p1[k]); this.p = b; this.u = V.n(V.s(this.p, this.nearest(this.p).c)); this.flip = 0.3; this.flipDir = 1;
          if (t >= 1) { this.launch = null; this.v = V.m(this.u, -2); } this.cf = V.n(V.s(this.cf, V.m(this.u, V.d(this.cf, this.u)))); this.updCam(dt); return; }
        // up vector
        let pl = null; if (W.kind === 'planet') { pl = this.nearest(this.p); this.u = V.n(V.s(this.p, pl.c)); } else this.u = [0, 1, 0];
        const u = this.u; let cf = V.s(this.cf, V.m(u, V.d(this.cf, u))); if (V.l(cf) < 1e-3) cf = perp(u); this.cf = V.n(cf);
        let fv = V.s(this.fv, V.m(u, V.d(this.fv, u))); if (V.l(fv) < 1e-3) fv = this.cf.slice(); this.fv = V.n(fv);
        // input
        let sx = 0, sy = 0; if (this.stick) { sx = this.stick.x; sy = this.stick.y; } const K = this.keys; if (K.f) sy = 1; if (K.b) sy = -1; if (K.l) sx = -1; if (K.r) sx = 1; if (K.cl) this.turn(1.9 * dt); if (K.cr) this.turn(-1.9 * dt);
        const Lm = Math.hypot(sx, sy); if (Lm > 1) { sx /= Lm; sy /= Lm; } if (sy > 0.2 && this.gr) this.turn(-sx * 1.3 * dt);
        const rt = V.n(V.x(this.cf, u)), md = V.a(V.m(this.cf, sy), V.m(rt, sx)), mdl = V.l(md);
        let vu = V.d(this.v, u), vt = V.s(this.v, V.m(u, vu)); const zh = this.zHeld();
        // ground pound
        if (this.zPress && !this.gr && !this.gpOn) { this.gpOn = true; this.gp = 0.22; this.flip = 0.22; this.flipDir = 1; vt = [0, 0, 0]; vu = 0; sfx(300, 0.08, 0.03, 'sine'); }
        this.zPress = false;
        if (this.gpOn) { if (this.gp > 0) { this.gp -= dt; vu = 0; vt = [0, 0, 0]; if (this.gp <= 0) vu = -34; } else vu = Math.min(vu, -34); }
        else {
          const crouchSlow = zh && this.gr ? 0.25 : 1, target = V.m(md, RUN * crouchSlow), acc = (this.gr ? 55 : (this.lj ? 6 : 22)) * dt; let diff = V.s(target, vt); if (!this.gr && mdl < 0.1) diff = [0, 0, 0]; const dl = V.l(diff); if (dl > acc) diff = V.m(diff, acc / dl); vt = V.a(vt, diff);
          const sp = V.l(vt); if (sp > 0.6 && !this.lj && this.flip <= 0) { const nf = V.n(vt); this.fv = V.n(V.a(this.fv, V.m(V.s(nf, this.fv), Math.min(1, dt * 12)))); } if (this.gr) this.run += dt * 12 * Math.min(1, sp / RUN);
          if (this.jumpBuf > 0) {
            if (this.gr) { this.jumpBuf = 0; this.gr = false; this.fullJ = !!this.tapJ; this.tapJ = false;
              if (zh && sp > 4.5) { vt = V.m(this.fv, Math.max(sp, 13.5)); vu = 8.8; this.lj = true; this.chain = 0; sfx(380, 0.12, 0.04, 'sine'); }
              else if (zh) { vu = 17.6; vt = V.m(this.fv, -3.2); this.flip = 0.7; this.flipDir = -1; this.chain = 0; sfx(620, 0.14, 0.04, 'sine'); }
              else if (this.landT < 0.28 && this.chain === 1) { vu = J2; this.chain = 2; sfx(520, 0.1, 0.04, 'sine'); }
              else if (this.landT < 0.28 && this.chain === 2 && sp > 4) { vu = J3; this.chain = 3; this.flip = 0.75; this.flipDir = 1; sfx(700, 0.16, 0.05, 'sine'); }
              else { vu = J1; this.chain = 1; sfx(430, 0.1, 0.035, 'sine'); }
              this.squash = -0.5; }
            else if (this.wallT > 0 && this.wallN) { vu = 14.6; vt = V.a(V.m(this.wallN, 8.6), V.m(vt, 0.15)); this.fv = this.wallN.slice(); this.wallT = 0; this.jumpBuf = 0; this.chain = 0; this.lj = false; sfx(600, 0.1, 0.04, 'sine'); this.floats.push({ t: 'wall kick', x: this.w / 2, y: this.h * 0.45, age: 0, c: 'good' }); }
          }
          vu -= GRAV * dt * (vu > 0 && !(K.j || this.fullJ || Object.values(this.ptr).indexOf('a') >= 0) && this.chain > 0 && !this.lj ? 1.9 : 1);
        }
        vu = Math.max(vu, -40);
        this.v = V.a(vt, V.m(u, vu)); const prev = this.p.slice(), wasG = this.gr, vBefore = vu;
        this.p = V.a(this.p, V.m(this.v, dt)); this.gr = false;
        if (W.kind === 'flat') this.collideFlat(prev); else this.collidePlanet();
        if (this.gr && !wasG) { this.landT = 0; this.lj = false; this.fullJ = false; if (vBefore < -10) this.squash = 0.6; if (this.gpOn) { this.gpOn = false; this.shake = 0.35; sfx(120, 0.18, 0.06, 'sine'); this.pound = 0.15; } if (this.chain === 3) this.chain = 0; }
        if (this.gr && this.landT > 0.28) this.chain = 0;
        if (this.gr && !this.gpOn) { this.safeT = (this.safeT || 0) + dt; if (this.safeT > 0.4) { this.safe = this.p.slice(); this.safeT = 0; } }
        this.pound = Math.max(0, (this.pound || 0) - dt);
        // falling out
        if (W.kind === 'flat' && this.p[1] < -20) { this.p = this.safe.slice(); this.v = [0, 0, 0]; this.inv = 1; this.floats.push({ t: 'whoops', x: this.w / 2, y: this.h * 0.4, age: 0, c: 'bad' }); }
        if (W.kind === 'planet' && this.nearest(this.p).sd > 45) { this.load('planets'); }
        this.interact(dt); this.updCam(dt);
      },
      collideFlat(prev) {
        const W = this.WD, p = this.p; let top = null; const vy = this.v[1];
        if (vy <= 0.01) { const cand = y => { if (prev[1] >= y - 0.35 && p[1] <= y + 0.02 && (top === null || y > top)) top = y; };
          if (W.ground && p[0] > W.ground.x0 && p[0] < W.ground.x1 && p[2] > W.ground.z0 && p[2] < W.ground.z1) cand(0);
          W.boxes.forEach(b => { if (p[0] > b.x0 - 0.15 && p[0] < b.x1 + 0.15 && p[2] > b.z0 - 0.15 && p[2] < b.z1 + 0.15) cand(b.y1); });
          W.cyls.forEach(c => { if (!c.tree && Math.hypot(p[0] - c.x, p[2] - c.z) < c.r + 0.15) cand(c.top); }); }
        if (top !== null) { p[1] = top; this.v[1] = 0; this.gr = true; }
        if (this.v[1] > 0) W.boxes.forEach(b => { if (p[0] > b.x0 && p[0] < b.x1 && p[2] > b.z0 && p[2] < b.z1 && p[1] + PH > b.y0 && prev[1] + PH <= b.y0 + 0.05) { p[1] = b.y0 - PH; this.v[1] = 0; } });
        W.boxes.forEach(b => { if (p[1] >= b.y1 - 0.05 || p[1] + PH <= b.y0) return; const qx = clamp(p[0], b.x0, b.x1), qz = clamp(p[2], b.z0, b.z1); let dx = p[0] - qx, dz = p[2] - qz, d = Math.hypot(dx, dz), nx, nz, pen;
          if (d > 1e-4) { if (d >= PR) return; nx = dx / d; nz = dz / d; pen = PR - d; } else { const o = [[p[0] - b.x0, -1, 0], [b.x1 - p[0], 1, 0], [p[2] - b.z0, 0, -1], [b.z1 - p[2], 0, 1]].sort((a, c) => a[0] - c[0])[0]; nx = o[1]; nz = o[2]; pen = o[0] + PR; }
          p[0] += nx * pen; p[2] += nz * pen; const vn = this.v[0] * nx + this.v[2] * nz; if (vn < 0) { this.v[0] -= vn * nx; this.v[2] -= vn * nz; } if (!this.gr && b.y1 - b.y0 > 2.5) { this.wallN = [nx, 0, nz]; this.wallT = 0.22; } });
        W.cyls.forEach(c => { if (p[1] >= c.top - 0.05 || p[1] + PH <= c.top - c.h) return; const dx = p[0] - c.x, dz = p[2] - c.z, d = Math.hypot(dx, dz); if (d < c.r + PR && d > 1e-4) { const pen = c.r + PR - d; p[0] += dx / d * pen; p[2] += dz / d * pen; } });
      },
      collidePlanet() { const pl = this.nearest(this.p), d = V.l(V.s(this.p, pl.c)); if (d < pl.R) { const u = V.n(V.s(this.p, pl.c)); this.p = V.a(pl.c, V.m(u, pl.R)); const vu = V.d(this.v, u); if (vu < 0) this.v = V.s(this.v, V.m(u, vu)); this.gr = true; this.u = u; } else if (d < pl.R + 0.05 && V.d(this.v, V.n(V.s(this.p, pl.c))) <= 0.01) this.gr = true; },
      foePos(f) { const W = this.WD; if (W.kind === 'planet') { const dir = rot(f.start, f.axis, f.a); return { p: V.a(f.pl.c, V.m(dir, f.pl.R)), u: dir, fw: V.n(V.x(f.axis, dir)) }; } return { p: [f.c[0] + Math.cos(f.a) * f.r, f.c[1], f.c[2] + Math.sin(f.a) * f.r], u: [0, 1, 0], fw: [-Math.sin(f.a), 0, Math.cos(f.a)] }; },
      interact(dt) {
        const W = this.WD, P = this.p, u = this.u, mid = V.a(P, V.m(u, 0.8));
        const near = (q, r) => V.l(V.s(q, mid)) < r;
        W.coins.forEach((c, i) => { const k = W.id + i; if (this.coinsTaken[k]) return; if (near(c.p, 1.1)) { this.coinsTaken[k] = 1; this.coins++; this.score = this.got.size * 100 + this.coins * 2; this.best = Math.max(this.best, this.score); sfx(988, 0.06, 0.03, 'sine'); setTimeout(() => sfx(1319, 0.08, 0.03, 'sine'), 50); } });
        W.red.forEach((c, i) => { const k = W.id + i; if (this.redTaken[k]) return; if (near(c.p, 1.1)) { this.redTaken[k] = 1; const n = Object.keys(this.redTaken).filter(x => x.indexOf(W.id) === 0).length; this.floats.push({ t: 'red coin ' + n + '/' + W.red.length, x: this.w / 2, y: this.h * 0.35, age: 0, c: 'good' }); sfx(660 + n * 60, 0.12, 0.04, 'sine'); if (n >= W.red.length) { W.gal.forEach(g => { if (g.red) g.hidden = false; }); this.floats.push({ t: 'A galaxy appeared!', x: this.w / 2, y: this.h * 0.42, age: 0, c: 'good' }); } } });
        W.gal.forEach(g => { if (g.hidden || this.got.has(g.id)) return; if (near(g.p, 1.4)) this.collectGal(g); });
        W.foes.forEach(f => { if (!f.alive) return; const fp = this.foePos(f), rel = V.s(P, fp.p), up = V.d(rel, fp.u), hz = V.l(V.s(rel, V.m(fp.u, up)));
          if (this.pound > 0 && hz < 2.2 && Math.abs(up) < 1.5) { f.alive = false; f.sq = 1; this.coins += 2; sfx(300, 0.15, 0.05, 'sine'); this.floats.push({ t: 'POUND', x: this.w / 2, y: this.h * 0.4, age: 0, c: 'good' }); return; }
          if (hz < 1.0 && up > -1.2 && up < 1.4) { const vu = V.d(this.v, u); if ((vu < 0 && up > 0.25) || this.gpOn) { f.alive = false; f.sq = 1; this.coins += 1; this.v = V.a(V.s(this.v, V.m(u, vu)), V.m(u, this.gpOn ? 0 : 11)); this.gpOn = false; this.chain = 1; this.landT = 0; sfx(320, 0.15, 0.05, 'sine'); this.floats.push({ t: 'POP', x: this.w / 2, y: this.h * 0.4, age: 0, c: 'good' }); } else this.hurt(fp.p); } });
        if (this.portalLock <= 0) W.portals.forEach(pt => { const pu = pt.up || [0, 1, 0], c = V.a(pt.p, V.m(pu, 1.6)); if (V.l(V.s(c, mid)) < 1.5) this.warp(pt.to); });
        W.stars.forEach(s => { if (V.l(V.s(s.p, P)) < 1.4 && !this.launch) { const to = s.to, land = V.a(to.c, V.m(V.n(V.s(P, to.c)), to.R + 0.05)), u1 = V.n(V.s(land, to.c)); this.launch = { t: 0, dur: 1.5, p0: P.slice(), c0: V.a(P, V.m(s.u, 10)), c1: V.a(land, V.m(u1, 10)), p1: land }; this.gpOn = false; sfx(700, 0.4, 0.05, 'sine'); setTimeout(() => sfx(1050, 0.4, 0.04, 'sine'), 150); } });
      },
      updCam(dt) {
        const W = this.WD, u = this.u; this.camUp = this.camUp ? V.n(V.lerp(this.camUp, u, Math.min(1, dt * 5))) : u.slice();
        const tgt = V.a(this.p, V.m(u, 1.3)); let want = V.a(V.a(tgt, V.m(u, 3.4)), V.m(this.cf, -10.5));
        if (W.kind === 'flat') { let tmin = 1; const d = V.s(want, tgt); W.boxes.forEach(b => { let t0 = 0, t1 = 1; for (let k = 0; k < 3; k++) { const lo = [b.x0, b.y0, b.z0][k] - 0.25, hi = [b.x1, b.y1, b.z1][k] + 0.25; if (Math.abs(d[k]) < 1e-6) { if (tgt[k] < lo || tgt[k] > hi) return; } else { let a = (lo - tgt[k]) / d[k], c = (hi - tgt[k]) / d[k]; if (a > c) { const s = a; a = c; c = s; } t0 = Math.max(t0, a); t1 = Math.min(t1, c); if (t0 > t1) return; } } if (t0 > 0.02 && t0 < tmin) tmin = t0; }); for (let k = 1; k <= 16; k++) { const t = k / 16; if (t >= tmin) break; const q = V.a(tgt, V.m(d, t)); if (W.cyls.some(cy => !cy.tree && Math.hypot(q[0] - cy.x, q[2] - cy.z) < cy.r + 0.4 && q[1] < cy.top + 0.4 && q[1] > cy.top - cy.h - 0.6)) { tmin = Math.max(0.12, t - 1 / 16); break; } } if (tmin < 1) want = V.a(tgt, V.m(d, Math.max(0.12, tmin - 0.05))); }
        const k = this.cam ? 1 - Math.exp(-dt * (this.launch ? 4 : 8)) : 1; this.cam = this.cam ? V.lerp(this.cam, want, k) : want; this.tgt = tgt;
      },
      draw() {
        const c = this.ctx, w = this.w, h = this.h, W = this.WD, oy = GM.oy, FW = GM.W, FH = GM.H; if (!this.cam) this.updCam(0.016);
        if (W.sky === 'space') { const g = c.createLinearGradient(0, -oy, 0, FH - oy); g.addColorStop(0, '#0b0820'); g.addColorStop(1, '#261447'); c.fillStyle = g; c.fillRect(0, -oy, FW, FH); c.fillStyle = '#ffffff'; STARS.forEach(s => { c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(this.t3 * s[2] + s[0] * 9)); c.fillRect(s[0] * FW, -oy + s[1] * FH, s[2], s[2]); }); c.globalAlpha = 1; }
        else { const g = c.createLinearGradient(0, -oy, 0, FH - oy); g.addColorStop(0, '#6fb1ff'); g.addColorStop(0.55, '#d6d9f0'); g.addColorStop(1, '#ffe3c4'); c.fillStyle = g; c.fillRect(0, -oy, FW, FH); c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 6; i++) { const cx = ((i * 137 + this.t3 * (4 + i)) % (FW + 200)) - 100, cy = -oy + 90 + (i * 53) % 160; c.beginPath(); c.ellipse(cx, cy, 52 + i * 6, 16 + i * 2, 0, 0, TAU); c.ellipse(cx + 34, cy + 6, 36, 13, 0, 0, TAU); c.fill(); } }
        c.save(); if (this.shake > 0) c.translate(rand(-1, 1) * this.shake * 6, rand(-1, 1) * this.shake * 6);
        const cam = this.cam, f = V.n(V.s(this.tgt, cam)), upH = W.kind === 'planet' ? this.camUp : [0, 1, 0]; let r = V.x(f, upH); if (V.l(r) < 1e-3) r = perp(f); r = V.n(r); const U = V.x(r, f), F = h * 0.95, cx0 = w / 2, cy0 = h * 0.5;
        const proj = p => { const v = V.s(p, cam), z = V.d(v, f); return [cx0 + V.d(v, r) / z * F, cy0 - V.d(v, U) / z * F, z]; };
        const occluded = q => { if (W.kind !== 'planet') { const d = V.s(q, cam); for (const b of W.boxes) { let t0 = 0, t1 = 0.97, ok = true; for (let k = 0; k < 3 && ok; k++) { const lo = [b.x0, b.y0, b.z0][k], hi = [b.x1, b.y1, b.z1][k]; if (Math.abs(d[k]) < 1e-6) { if (cam[k] < lo || cam[k] > hi) ok = false; } else { let a = (lo - cam[k]) / d[k], e = (hi - cam[k]) / d[k]; if (a > e) { const s = a; a = e; e = s; } t0 = Math.max(t0, a); t1 = Math.min(t1, e); if (t0 > t1) ok = false; } } if (ok) return true; } return false; }
          const d = V.s(q, cam), L = V.l(d), dn = V.m(d, 1 / L); for (const pl of W.planets) { const oc = V.s(cam, pl.c), b = V.d(oc, dn), cc = V.d(oc, oc) - pl.R * pl.R * 0.96, disc = b * b - cc; if (disc > 0) { const t = -b - Math.sqrt(disc); if (t > 0 && t < L - 0.2) return true; } } return false; };
        const items = [];
        const add = (faces, key, pt, box) => items.push({ key, faces, pt, box });
        W.stat.forEach(s => { if (s.ground) { add(s.faces, 1e9); return; } let key; if (s.box) { const b = s.box, q = [clamp(cam[0], b.x0, b.x1), clamp(cam[1], b.y0, b.y1), clamp(cam[2], b.z0, b.z1)]; key = V.l(V.s(q, cam)) + 0.01; if (key > 260) return; add(s.faces, key, null, b); return; } else if (s.planet) key = V.l(V.s(s.c, cam)); else { if (s.on && occluded(s.c)) return; key = V.l(V.s(s.c, cam)) + (s.r || 0) * 0.3; } if (key > 260) return; add(s.faces, key); });
        const dyn = (faces, q, bias) => { if (occluded(q)) return; add(faces, V.l(V.s(q, cam)) + (bias || 0), q); };
        const upAt = q => W.kind === 'planet' ? V.n(V.s(q, this.nearest(q).c)) : [0, 1, 0];
        // coins
        W.coins.forEach((cn, i) => { if (this.coinsTaken[W.id + i]) return; const uq = upAt(cn.p), R = basis(uq, rot(perp(uq), uq, this.t3 * 3)), lf = []; boxF(lf, 0, 0, 0, 0.6, 0.6, 0.14, hex('#ffd23f')); lf.forEach(q => q.emit = true); dyn(xform(lf, cn.p, R), cn.p, -0.2); });
        W.red.forEach((cn, i) => { if (this.redTaken[W.id + i]) return; const R = basis([0, 1, 0], [Math.sin(this.t3 * 3), 0, Math.cos(this.t3 * 3)]), lf = []; boxF(lf, 0, 0, 0, 0.65, 0.65, 0.14, hex('#ff3b3b')); lf.forEach(q => q.emit = true); dyn(xform(lf, cn.p, R), cn.p, -0.2); });
        W.gal.forEach(g => { if (g.hidden || this.got.has(g.id)) return; const uq = upAt(g.p), bob = Math.sin(this.t3 * 2.4 + g.id) * 0.18, q = V.a(g.p, V.m(uq, bob)), lf = []; sphF(lf, 0, 0, 0, 0.55, 8, 5, hex('#9a6bff'), true); const rg = []; boxF(rg, 0, 0, 0, 0.2, 1.35, 0.2, hex('#ffe16b')); rg.forEach(z => z.emit = true); const R = basis(uq, rot(perp(uq), uq, this.t3 * 2)); dyn(xform(lf.concat(rg), q, R), q, -0.4); });
        W.portals.forEach(pt => { const lf = []; ringF(lf, 1.6, 1.35, pt.col, 14); const pu = pt.up || [0, 1, 0], R = basis(pu, pt.f || [0, 0, 1]), q = V.a(pt.p, V.m(pu, 1.6)); dyn(xform(lf, pt.p, R), q, 0); pt.scr = occluded(q) ? null : proj(V.a(pt.p, V.m(pu, 3.4))); });
        W.stars.forEach(s => { const lf = []; for (let i = 0; i < 5; i++) { const a0 = TAU * i / 5 + this.t3 * 2, a1 = a0 + TAU / 10, a2 = a0 + TAU / 5; lf.push({ v: [[0, 0.5, 0], [Math.cos(a0) * 1.1, 0.5, Math.sin(a0) * 1.1], [Math.cos(a1) * 0.45, 0.5, Math.sin(a1) * 0.45]], n: [0, 1, 0], col: hex('#ffd23f'), emit: true, flat: true }, { v: [[0, 0.5, 0], [Math.cos(a1) * 0.45, 0.5, Math.sin(a1) * 0.45], [Math.cos(a2) * 1.1, 0.5, Math.sin(a2) * 1.1]], n: [0, 1, 0], col: hex('#ffb000'), emit: true, flat: true }); } dyn(xform(lf, s.p, basis(s.u, perp(s.u))), s.p, -0.3); });
        W.foes.forEach(fo => { const k = fo.alive ? 1 : fo.sq; if (k <= 0.02) return; const fp = this.foePos(fo), lf = []; sphF(lf, 0, 0.62, 0, 0.62, 8, 5, hex('#d6403a')); boxF(lf, -0.22, 0.85, 0.5, 0.18, 0.26, 0.1, hex('#ffffff')); boxF(lf, 0.22, 0.85, 0.5, 0.18, 0.26, 0.1, hex('#ffffff')); for (let i = 0; i < 5; i++) { const a = TAU * i / 5; boxF(lf, Math.cos(a) * 0.5, 1.15, Math.sin(a) * 0.5, 0.14, 0.3, 0.14, hex('#f2f2f2')); } if (!fo.alive) lf.forEach(q => q.v.forEach(pp => { pp[1] *= 0.3; })); dyn(xform(lf, fp.p, basis(fp.u, fp.fw)), V.a(fp.p, V.m(fp.u, 0.6)), -0.3); });
        // shadow
        { let sp = null, su = this.u; if (W.kind === 'planet') { const pl = this.nearest(this.p); su = V.n(V.s(this.p, pl.c)); sp = V.a(pl.c, V.m(su, pl.R + 0.04)); } else { let top = null; if (W.ground && this.p[0] > W.ground.x0 && this.p[0] < W.ground.x1 && this.p[2] > W.ground.z0 && this.p[2] < W.ground.z1 && this.p[1] >= -0.1) top = 0; W.boxes.forEach(b => { if (this.p[0] > b.x0 && this.p[0] < b.x1 && this.p[2] > b.z0 && this.p[2] < b.z1 && b.y1 <= this.p[1] + 0.1 && (top === null || b.y1 > top)) top = b.y1; }); W.cyls.forEach(cy => { if (!cy.tree && Math.hypot(this.p[0] - cy.x, this.p[2] - cy.z) < cy.r && cy.top <= this.p[1] + 0.1 && (top === null || cy.top > top)) top = cy.top; }); if (top !== null) sp = [this.p[0], top + 0.04, this.p[2]]; }
          if (sp) { const R = basis(su, perp(su)), pts = []; for (let i = 0; i < 10; i++) { const a = TAU * i / 10; pts.push(V.a(sp, V.a(V.m(R.x, Math.cos(a) * 0.55), V.m(R.z, Math.sin(a) * 0.55)))); } add([{ v: pts, n: su, col: [20, 30, 50], alpha: 0.3, flat: true }], V.l(V.s(sp, cam)) - 0.05, V.a(sp, [0, 0.02, 0])); } }
        // player
        if (!(this.inv > 0 && Math.floor(this.t3 * 18) % 2)) { const lf = [], sq = 1 - (this.squash > 0 ? this.squash * 0.25 : 0), hood = hex('#7b4fd6'), skin = hex('#f2c9a0'), dark = hex('#2b2b3a'), swing = Math.sin(this.run) * 0.4 * (this.gr ? 1 : 0);
          [[-0.2, swing], [0.2, -swing]].forEach(l => boxF(lf, l[0], 0.28, l[1], 0.28, 0.56, 0.3, dark)); boxF(lf, 0, 0.95 * sq, 0, 0.86, 0.78, 0.55, hood); boxF(lf, 0, 0.85 * sq, 0.29, 0.5, 0.22, 0.04, hex('#6140b4'));
          [[-0.52, -swing], [0.52, swing]].forEach(l => boxF(lf, l[0], 0.9 * sq, l[1] * 0.5, 0.2, 0.62, 0.22, hood)); sphF(lf, 0, 1.58 * sq, 0, 0.42, 8, 5, skin); sphF(lf, 0, 1.64 * sq, -0.08, 0.5, 8, 5, hood); boxF(lf, -0.15, 1.6 * sq, 0.4, 0.09, 0.14, 0.05, dark); boxF(lf, 0.15, 1.6 * sq, 0.4, 0.09, 0.14, 0.05, dark);
          if (this.flip > 0 || this.lj || this.gpOn) { const ang = this.lj ? -1.2 : this.gpOn && this.gp <= 0 ? 0 : (1 - this.flip / 0.75) * TAU * this.flipDir; const cA = Math.cos(ang), sA = Math.sin(ang); lf.forEach(q => { q.v = q.v.map(pp => { const y = pp[1] - 0.8, z = pp[2]; return [pp[0], 0.8 + y * cA - z * sA, y * sA + z * cA]; }); const ny = q.n[1], nz = q.n[2]; q.n = [q.n[0], ny * cA - nz * sA, ny * sA + nz * cA]; }); }
          add(xform(lf, this.p, basis(this.u, this.fv)), V.l(V.s(V.a(this.p, V.m(this.u, 0.8)), cam)) - 0.5, this.p.slice()); }
        items.forEach(it => { if (!it.box) return; const b = it.box; items.forEach(o => { if (!o.pt || o === it) return; const q = o.pt; if (q[1] >= b.y1 - 0.15 && q[0] > b.x0 - 1 && q[0] < b.x1 + 1 && q[2] > b.z0 - 1 && q[2] < b.z1 + 1 && it.key < o.key + 0.5) it.key = o.key + 0.5; }); });
        items.sort((a, b) => b.key - a.key);
        const fogC = W.sky === 'space' ? [38, 20, 71] : [200, 222, 255];
        for (const it of items) { const list = [];
          for (const fc of it.faces) { let mx = 0, my = 0, mz = 0; const n = fc.v.length; for (let i = 0; i < n; i++) { mx += fc.v[i][0]; my += fc.v[i][1]; mz += fc.v[i][2]; } mx /= n; my /= n; mz /= n; const dx = cam[0] - mx, dy = cam[1] - my, dz = cam[2] - mz; if (!fc.flat && fc.n[0] * dx + fc.n[1] * dy + fc.n[2] * dz <= 0) continue; const z = -(dx * f[0] + dy * f[1] + dz * f[2]); if (z < 0.35) continue; list.push([z, fc]); }
          list.sort((a, b) => b[0] - a[0]);
          for (const [z, fc] of list) { const pts = fc.v.map(proj); if (pts.some(q => q[2] < 0.25)) continue; const lam = fc.emit ? 1 : 0.52 + 0.48 * Math.max(0, fc.n[0] * LGT[0] + fc.n[1] * LGT[1] + fc.n[2] * LGT[2]); let col = [fc.col[0] * lam, fc.col[1] * lam, fc.col[2] * lam]; const fg = clamp((z - 30) / 90, 0, 0.85); if (fg > 0 && !fc.alpha) col = mixc(col, fogC, fg);
            const css = 'rgb(' + Math.round(col[0]) + ',' + Math.round(col[1]) + ',' + Math.round(col[2]) + ')'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); if (fc.alpha) { c.globalAlpha = fc.alpha; c.fillStyle = css; c.fill(); c.globalAlpha = 1; } else { c.fillStyle = css; c.fill(); c.strokeStyle = css; c.lineWidth = 0.8; c.stroke(); } } }
        W.portals.forEach(pt => { if (pt.scr && pt.scr[2] > 0.3 && pt.scr[2] < 40) txt(c, pt.label, pt.scr[0], pt.scr[1], 12, '#ffffff', 'center', MONO); });
        c.restore();
        // HUD
        txt(c, W.name, 14, 20, 12, '#ffffff', 'left', MONO); txt(c, 'GALAXIES ' + this.got.size + '/' + NGAL, 14, 38, 13, '#ffd23f', 'left', MONO); txt(c, 'coins ' + this.coins, 14, 55, 12, '#ffffff', 'left', MONO);
        for (let i = 0; i < HP; i++) dot(c, w - 18 - i * 22, 22, 8, i < this.hp ? '#ff4d6d' : 'rgba(255,255,255,.25)', { lw: 1.5 });
        if (this.stick) { c.globalAlpha = 0.4; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(this.stick.ox, this.stick.oy, 46, 0, TAU); c.fill(); c.globalAlpha = 0.8; c.beginPath(); c.arc(this.stick.px, this.stick.py, 20, 0, TAU); c.fill(); c.globalAlpha = 1; }
        if (matchMedia('(pointer:coarse)').matches || this.touched) { const held = k => Object.values(this.ptr).indexOf(k) >= 0; [[this.bA, 'A', 'a', '#3d7bff'], [this.bZ, 'Z', 'z', '#9aa3b5']].forEach(([b, n, k, col]) => { c.globalAlpha = held(k) ? 0.95 : 0.6; dot(c, b.x, b.y, b.r, col, { lw: 2 }); c.globalAlpha = 1; txt(c, n, b.x, b.y + 6, b.r * 0.7, '#ffffff', 'center'); }); }
        if (this.state === 'run' && this.t3 < 9 && W.id === 'plaza' && this.got.size === 0) txt(c, 'walk into a ring to visit another world', w / 2, h - 110, 11, '#ffffff', 'center', MONO);
        if (this.warpT > 0) { c.fillStyle = '#ffffff'; c.globalAlpha = clamp(1 - Math.abs(this.warpT - 0.45) / 0.45, 0, 1); c.fillRect(-GM.ox, -oy, FW, FH); c.globalAlpha = 1; }
        drawFloats(c, this); flashFx(c, this); endVeil(this);
      }
    }, MIX);
  }

