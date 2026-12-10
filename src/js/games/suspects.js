  /* ===== Suspects v2: pixel-art social deduction on a spaceship ===== */
  function makeSuspectsPx(sk) {
    /* ---------- colour helpers + software pixel buffer ---------- */
    const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const pk = (r, g, b) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
    const HXC = new Map(); const HX = h => { let v = HXC.get(h); if (v === undefined) { const c = rgb(h); v = pk(c[0], c[1], c[2]); HXC.set(h, v); } return v; };
    const MX = (a, b, t) => { const A = rgb(a), B = rgb(b); return pk(Math.round(A[0] + (B[0] - A[0]) * t), Math.round(A[1] + (B[1] - A[1]) * t), Math.round(A[2] + (B[2] - A[2]) * t)); };
    const DK = (c, f) => pk(Math.min(255, Math.round((c & 255) * f)), Math.min(255, Math.round((c >> 8 & 255) * f)), Math.min(255, Math.round((c >> 16 & 255) * f)));
    const BL = (c, d, t) => pk(Math.round((c & 255) + ((d & 255) - (c & 255)) * t), Math.round((c >> 8 & 255) + ((d >> 8 & 255) - (c >> 8 & 255)) * t), Math.round((c >> 16 & 255) + ((d >> 16 & 255) - (c >> 16 & 255)) * t));
    const hs = (x, y) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul((y | 0) + 0x9e37, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };
    const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
    const wrapA = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
    let LW = 0, LH = 0, lc = null, lx = null, img = null, B32 = null;
    const ensureBuf = (W0, H0, s) => { const nw = Math.max(16, Math.ceil(W0 / s)), nh = Math.max(16, Math.ceil(H0 / s)); if (nw !== LW || nh !== LH || !lc) { LW = nw; LH = nh; lc = document.createElement('canvas'); lc.width = LW; lc.height = LH; lx = lc.getContext('2d'); img = lx.createImageData(LW, LH); B32 = new Uint32Array(img.data.buffer); } };
    const PX = (x, y, c) => { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < LW && y < LH) B32[y * LW + x] = c; };
    const RF = (x, y, w, h, c) => { x = Math.floor(x); y = Math.floor(y); const x1 = Math.min(LW, x + Math.floor(w)), y1 = Math.min(LH, y + Math.floor(h)); x = Math.max(0, x); y = Math.max(0, y); if (x1 <= x) return; for (let j = y; j < y1; j++) B32.fill(c, j * LW + x, j * LW + x1); };
    const DV = (x, y, w, h, c, ph) => { x = Math.floor(x); y = Math.floor(y); const x1 = Math.min(LW, x + w), y1 = Math.min(LH, y + h); for (let j = Math.max(0, y); j < y1; j++) for (let i = Math.max(0, x); i < x1; i++) if (((i + j + (ph || 0)) & 1) === 0) B32[j * LW + i] = c; };
    const DIM = (x, y, w, h, f) => { x = Math.floor(x); y = Math.floor(y); const x1 = Math.min(LW, x + w), y1 = Math.min(LH, y + h); for (let j = Math.max(0, y); j < y1; j++) for (let i = Math.max(0, x); i < x1; i++) { const o = j * LW + i; B32[o] = DK(B32[o], f); } };
    const LINE = (x0, y0, x1, y1, c) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))); for (let i = 0; i <= n; i++) { const t = n ? i / n : 0; PX(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c); } };
    const BOX = (x, y, w, h, fill, edge, hi) => { x = Math.floor(x); y = Math.floor(y); RF(x + 1, y, w - 2, 1, edge); RF(x + 1, y + h - 1, w - 2, 1, edge); RF(x, y + 1, 1, h - 2, edge); RF(x + w - 1, y + 1, 1, h - 2, edge); RF(x + 1, y + 1, w - 2, h - 2, fill); if (hi != null) { RF(x + 2, y + 1, w - 4, 1, hi); } };

    /* ---------- 3x5 bitmap font ---------- */
    const FONT = { '0': [7, 5, 5, 5, 7], '1': [2, 6, 2, 2, 7], '2': [7, 1, 7, 4, 7], '3': [7, 1, 3, 1, 7], '4': [5, 5, 7, 1, 1], '5': [7, 4, 7, 1, 7], '6': [7, 4, 7, 5, 7], '7': [7, 1, 1, 2, 2], '8': [7, 5, 7, 5, 7], '9': [7, 5, 7, 1, 7],
      A: [2, 5, 7, 5, 5], B: [6, 5, 6, 5, 6], C: [3, 4, 4, 4, 3], D: [6, 5, 5, 5, 6], E: [7, 4, 6, 4, 7], F: [7, 4, 6, 4, 4], G: [3, 4, 5, 5, 3], H: [5, 5, 7, 5, 5], I: [7, 2, 2, 2, 7], J: [1, 1, 1, 5, 2], K: [5, 5, 6, 5, 5], L: [4, 4, 4, 4, 7], M: [5, 7, 7, 5, 5], N: [6, 5, 5, 5, 5], O: [2, 5, 5, 5, 2], P: [6, 5, 6, 4, 4], Q: [2, 5, 5, 6, 3], R: [6, 5, 6, 5, 5], S: [3, 4, 2, 1, 6], T: [7, 2, 2, 2, 2], U: [5, 5, 5, 5, 7], V: [5, 5, 5, 5, 2], W: [5, 5, 7, 7, 5], X: [5, 5, 2, 5, 5], Y: [5, 5, 2, 2, 2], Z: [7, 1, 2, 4, 7],
      ' ': [0, 0, 0, 0, 0], '.': [0, 0, 0, 0, 2], ',': [0, 0, 0, 2, 4], ':': [0, 2, 0, 2, 0], '-': [0, 0, 7, 0, 0], '+': [0, 2, 7, 2, 0], '!': [2, 2, 2, 0, 2], '?': [6, 1, 2, 0, 2], '/': [1, 1, 2, 4, 4], "'": [2, 2, 0, 0, 0], '(': [1, 2, 2, 2, 1], ')': [4, 2, 2, 2, 4], '*': [0, 5, 2, 5, 0], '<': [1, 2, 4, 2, 1], '>': [4, 2, 1, 2, 4], '=': [0, 7, 0, 7, 0], '#': [5, 7, 5, 7, 5], '%': [5, 1, 2, 4, 5], '&': [2, 5, 2, 5, 3] };
    const OUTL = [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
    const tw = (s, k) => Math.max(0, String(s).length * 4 - 1) * (k || 1);
    const glyph = (g, x, y, k, c) => { for (let r = 0; r < 5; r++) { const row = g[r]; if (!row) continue; for (let b = 0; b < 3; b++) if (row & (4 >> b)) RF(x + b * k, y + r * k, k, k, c); } };
    const PT = (s, x, y, k, c, o, al) => { s = String(s).toUpperCase(); k = k || 1; const w0 = tw(s, k); x = Math.round(al === 'c' ? x - w0 / 2 : al === 'r' ? x - w0 : x); y = Math.round(y);
      if (o != null) for (const [dx, dy] of OUTL) for (let i = 0; i < s.length; i++) { const g = FONT[s[i]]; if (g) glyph(g, x + i * 4 * k + dx, y + dy, k, o); }
      for (let i = 0; i < s.length; i++) { const g = FONT[s[i]]; if (g) glyph(g, x + i * 4 * k, y, k, c); } return w0; };


    /* ---------- the ship ---------- */
    const T = 8, MW = 98, MH = 60;
    const FLOOR = 1, WALL = 0;
    const M = new Uint8Array(MW * MH), ROOMID = new Int8Array(MW * MH).fill(-1);
    const ROOMS = [
      { n: 'CAFETERIA', s: 'CAFE', r: [42, 2, 60, 16], f: '#4e6488' }, { n: 'WEAPONS', s: 'WEAPONS', r: [70, 3, 80, 12], f: '#6e5a3a' }, { n: 'O2', s: 'O2', r: [63, 17, 70, 23], f: '#3a7a5a' }, { n: 'NAVIGATION', s: 'NAV', r: [87, 22, 96, 32], f: '#3a6a7c' },
      { n: 'SHIELDS', s: 'SHIELDS', r: [70, 40, 80, 50], f: '#4a6e48' }, { n: 'COMMUNICATIONS', s: 'COMMS', r: [56, 49, 64, 56], f: '#5a5a7a' }, { n: 'STORAGE', s: 'STORAGE', r: [41, 38, 54, 54], f: '#6e6248' }, { n: 'ADMIN', s: 'ADMIN', r: [58, 26, 68, 33], f: '#6a4a6e' },
      { n: 'ELECTRICAL', s: 'ELEC', r: [28, 38, 36, 46], f: '#6a6a36' }, { n: 'LOWER ENGINE', s: 'L.ENGINE', r: [6, 42, 17, 52], f: '#7a4a3a' }, { n: 'SECURITY', s: 'SEC', r: [19, 25, 24, 31], f: '#565a6c' }, { n: 'REACTOR', s: 'REACT', r: [1, 22, 8, 34], f: '#3a467a' },
      { n: 'UPPER ENGINE', s: 'U.ENGINE', r: [6, 4, 17, 14], f: '#7a4a3a' }, { n: 'MEDBAY', s: 'MEDBAY', r: [27, 17, 35, 24], f: '#36786a' }
    ];
    // the classic layout: engines and reactor on the left, cafeteria up top, storage at the bottom, navigation on the far right
    const HALLS = [[18, 8, 41, 10], [30, 11, 32, 16], [11, 15, 13, 41], [9, 27, 10, 29], [14, 27, 18, 29], [18, 49, 40, 51], [31, 47, 33, 48], [49, 17, 51, 37], [52, 28, 57, 30],
      [61, 7, 69, 9], [74, 13, 76, 39], [71, 19, 73, 21], [77, 26, 86, 28], [55, 44, 69, 46], [59, 47, 61, 48]];
    (function carve() { M.fill(WALL); const c = (r, id) => { for (let y = r[1]; y <= r[3]; y++) for (let x = r[0]; x <= r[2]; x++) { M[y * MW + x] = FLOOR; if (id >= 0) ROOMID[y * MW + x] = id; } }; ROOMS.forEach((R, i) => c(R.r, i)); HALLS.forEach(h => c(h, -1)); })();
    ROOMS.forEach(R => { R.F = HX(R.f); R.FD = DK(R.F, 0.85); R.cx = (R.r[0] + R.r[2] + 1) / 2 * T; R.cy = (R.r[1] + R.r[3] + 1) / 2 * T; });
    const tile = (x, y) => (x < 0 || y < 0 || x >= MW || y >= MH) ? WALL : M[y * MW + x];
    const walk = (px, py) => tile(Math.floor(px / T), Math.floor(py / T)) === FLOOR;
    const roomAt = (px, py) => { const x = Math.floor(px / T), y = Math.floor(py / T); return (x < 0 || y < 0 || x >= MW || y >= MH) ? -1 : ROOMID[y * MW + x]; };
    const roomName = i => i >= 0 ? ROOMS[i].n : 'HALLWAY';
    // doorway tiles: hallway tiles touching a room
    const DOOR = new Uint8Array(MW * MH); for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { if (M[y * MW + x] !== FLOOR || ROOMID[y * MW + x] >= 0) continue; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < MW && ny < MH && ROOMID[ny * MW + nx] >= 0) DOOR[y * MW + x] = dx ? 1 : 2; } }
    // a spoken place: a room, or the hallway closest to a room
    const placeOf = (px, py) => { const r = roomAt(px, py); if (r >= 0) return ROOMS[r].n; let bi = 0, bd = 1e9; ROOMS.forEach((R, i) => { const d = Math.hypot(R.cx - px, R.cy - py); if (d < bd) { bd = d; bi = i; } }); return 'HALL BY ' + ROOMS[bi].n; };
    const inP = p => (p.startsWith('HALL') ? 'IN THE ' : 'IN ') + p;
    // tasks: [kind, tileX, tileY]
    const TASKS = [['wires', 34, 39], ['wires', 59, 3], ['wires', 60, 27], ['wires', 42, 39], ['wires', 95, 23], ['wires', 23, 26], ['card', 67, 27], ['align', 7, 5], ['align', 7, 43],
      ['download', 43, 3], ['download', 79, 4], ['download', 95, 31], ['download', 63, 50], ['download', 29, 39], ['download', 69, 18], ['fuel', 53, 39], ['fuel', 16, 13], ['fuel', 16, 51],
      ['rocks', 71, 4], ['calib', 79, 41], ['calib', 35, 45], ['scan', 33, 23], ['wires', 64, 22], ['wires', 57, 55]].map(([k, x, y], i) => ({ i, k, x: x * T + 4, y: y * T + 4, room: roomAt(x * T + 4, y * T + 4) }));
    const LIGHTS = { x: 32 * T + 4, y: 39 * T + 4 }, REACT = { x: 2 * T + 4, y: 26 * T + 4 }, BUTTON = { x: 51 * T + 4, y: 9 * T + 4 };
    const VENTS = [[8, 12], [3, 32], [8, 50], [29, 22], [20, 29], [30, 44], [44, 14], [66, 31], [52, 52], [78, 10], [89, 30], [78, 48]].map(([x, y]) => ({ x: x * T + 4, y: y * T + 4 }));
    const VNET = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11]];
    const ventLinks = i => { const n = VNET.find(g => g.indexOf(i) >= 0); return n.filter(j => j !== i); };
    // BFS distance field per target tile, cached
    const FIELDS = new Map();
    function field(tx, ty) { const k = ty * MW + tx; if (FIELDS.has(k)) return FIELDS.get(k); const d = new Int16Array(MW * MH).fill(-1), q = [k]; d[k] = 0; let h = 0; while (h < q.length) { const c = q[h++], x = c % MW, y = (c / MW) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (tile(nx, ny) !== FLOOR) continue; const n = ny * MW + nx; if (d[n] >= 0) continue; d[n] = d[c] + 1; q.push(n); } } if (FIELDS.size > 80) FIELDS.clear(); FIELDS.set(k, d); return d; }
    function stepToward(o, tx, ty, sp, dt) { const F = field(Math.floor(tx / T), Math.floor(ty / T)), cx = Math.floor(o.x / T), cy = Math.floor(o.y / T); const here = F[cy * MW + cx];
      if (here <= 1) { const dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy); if (d < 2) return true; o.vx = dx / d; o.vy = dy / d; o.x += o.vx * Math.min(d, sp * dt); o.y += o.vy * Math.min(d, sp * dt); return false; }
      let best = null, bv = here; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const nx = cx + dx, ny = cy + dy; const v = F[ny * MW + nx]; if (v < 0 || v >= bv) continue; if (dx && dy && (tile(cx + dx, cy) !== FLOOR || tile(cx, cy + dy) !== FLOOR)) continue; bv = v; best = [nx, ny]; }
      if (!best) { o.x = cx * T + 4; o.y = cy * T + 4; return false; } const gx = best[0] * T + 4, gy = best[1] * T + 4, dx = gx - o.x, dy = gy - o.y, d = Math.hypot(dx, dy) || 1; o.vx = dx / d; o.vy = dy / d; o.x += o.vx * Math.min(d, sp * dt); o.y += o.vy * Math.min(d, sp * dt); return false; }
    const los = (ax, ay, bx, by) => { const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 4); for (let i = 1; i < n; i++) { const t = i / n; if (!walk(ax + (bx - ax) * t, ay + (by - ay) * t)) return false; } return true; };

    /* ---------- characters ---------- */
    const COLS = [['RED', '#e8403a'], ['BLUE', '#3a6ae8'], ['GREEN', '#3ab84a'], ['YELLOW', '#f0d03a'], ['PURPLE', '#9a4ad8'], ['ORANGE', '#f0882a'], ['PINK', '#f07ac0'], ['CYAN', '#3ad8d8']];
    const K = HX('#0e0c16');
    const BODY = {}; function charSpr(ci, frame, dead) { const key = ci + '_' + frame + (dead ? 'd' : ''); if (BODY[key]) return BODY[key]; const w = 13, h = 15, d = new Uint32Array(w * h), C = HX(COLS[ci][1]), CD = DK(C, 0.6), CH = BL(C, HX('#ffffff'), 0.45), put = (x, y, c) => { if (x >= 0 && y >= 0 && x < w && y < h) d[y * w + x] = c; };
      if (!dead) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = x - 6, dy = y - 7.5; if ((dx / 4.6) ** 2 + (dy / 5.2) ** 2 <= 1 && y < 12) put(x, y, dy > 2.5 ? CD : (dx < -1.5 && dy < -1) ? CH : C); }
        put(6, 1, CD); put(6, 0, HX('#fff3a0')); for (let y = 4; y <= 7; y++) for (let x = 5; x <= 9; x++) put(x, y, (x === 5 || x === 9 || y === 4 || y === 7) ? HX('#c8d4e8') : HX('#ffffff')); put(8, 5, K); put(8, 6, K);
        const lf = frame === 1 ? [[3, 12], [3, 13], [8, 12]] : frame === 2 ? [[4, 12], [8, 12], [8, 13]] : [[4, 12], [4, 13], [8, 12], [8, 13]]; lf.forEach(([x, y]) => { put(x, y, CD); put(x + 1, y, CD); }); }
      else { for (let y = 7; y < 13; y++) for (let x = 1; x < 12; x++) { const dx = x - 6, dy = y - 10; if ((dx / 5.4) ** 2 + (dy / 3) ** 2 <= 1) put(x, y, dy > 1 ? CD : C); } put(4, 8, K); put(6, 10, K); put(5, 9, K); put(4, 10, K); put(6, 8, K); for (let x = 6; x < 13; x++) put(x, 12 + (x & 1), HX('#c8303a')); }
      const o = d.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (d[y * w + x]) continue; if ((x > 0 && d[y * w + x - 1]) || (x < w - 1 && d[y * w + x + 1]) || (y > 0 && d[(y - 1) * w + x]) || (y < h - 1 && d[(y + 1) * w + x])) o[y * w + x] = K; }
      return (BODY[key] = { w, h, d: o }); }
    const blitC = (sp, x, y, flip, ghost) => { x = Math.round(x) - 6; y = Math.round(y) - 12; for (let j = 0; j < sp.h; j++) { const yy = y + j; if (yy < 0 || yy >= LH) continue; for (let i = 0; i < sp.w; i++) { const xx = x + i; if (xx < 0 || xx >= LW) continue; const c = sp.d[j * sp.w + (flip ? sp.w - 1 - i : i)]; if (!c) continue; if (ghost && ((i + j) & 1)) continue; B32[yy * LW + xx] = c; } } };

    /* ---------- game state ---------- */
    const G = { mode: 'title', t: 0, crew: [], me: 7, sab: -1, bodies: [], tasksDone: 0, tasksTotal: 1, meeting: null, eject: null, end: null, lights: 1, lightsT: 0, reactor: 0, sabCd: 30, keys: {}, joy: null, ptrs: {}, touch: false, task: null, vent: null, fixHold: 0, toasts: [], role: 'crew', killCd: 15, emergUsed: false, seenBody: {}, camx: 0, camy: 0, rounds: 0, games: 0 };
    const SPAWN = ROOMS[0];
    const toast = (t, c) => { G.toasts.push({ t, c: c || HX('#ffffff'), age: 0 }); if (G.toasts.length > 3) G.toasts.shift(); };
    function newGame(role) { G.role = role || (Math.random() < 0.5 ? 'sab' : 'crew'); G.crew = []; const order = [0, 1, 2, 3, 4, 5, 6, 7];
      for (let i = 0; i < 8; i++) G.crew.push({ i, ci: i, name: COLS[i][0], you: i === 7, bot: i !== 7, alive: true, ghost: false, sab: false, x: 0, y: 0, vx: 0, vy: 1, tasks: [], tdone: 0, st: 'idle', st2: Math.random() * 2, seen: [], sawKill: null, sawVent: null, anim: 0, goal: null, emerg: true, memT: Math.random() * 0.4, lastRoom: 0 });
      G.sab = G.role === 'sab' ? 7 : Math.floor(Math.random() * 7); G.crew[G.sab].sab = true; G.me = 7;
      const pool = TASKS.map(t => t.i); G.crew.forEach(c => { c.tasks = shuf(pool.slice()).slice(0, 5).map(i => ({ t: TASKS[i], done: false })); }); G.tasksTotal = G.crew.filter(c => !c.sab).length * 5; G.tasksDone = 0;
      G.bodies = []; G.meeting = null; G.eject = null; G.end = null; G.lights = 1; G.reactor = 0; G.sabCd = 35; G.killCd = 18; G.task = null; G.vent = null; G.fixHold = 0; G.emergUsed = false; G.rounds = 0; G.t = 0; G.toasts = []; G.seenBody = {};
      gather(); G.mode = 'intro'; G.introT = 0; G.games++; }
    function gather() { G.crew.forEach((c, k) => { const a = k / 8 * TAU; c.x = SPAWN.cx + Math.cos(a) * 28; c.y = SPAWN.cy + Math.sin(a) * 22; c.st = 'idle'; c.st2 = 1 + Math.random() * 2; c.goal = null; c.sawKill = null; c.sawVent = null; c.inVent = false; }); G.bodies = []; G.vent = null; G.task = null; G.killCd = 16; G.camInit = true; }
    const alive = () => G.crew.filter(c => c.alive), crewAlive = () => G.crew.filter(c => c.alive && !c.sab);
    const visR = c => c.sab ? 84 : G.lights > 0.5 ? 66 : 28;
    const canSee = (a, b) => { if (b.inVent) return false; const d = Math.hypot(a.x - b.x, a.y - b.y); return d < visR(a) && los(a.x, a.y - 4, b.x, b.y - 4); };
    function remember(dt) { for (const c of G.crew) { if (!c.alive || !c.bot) continue; c.memT -= dt; if (c.memT > 0) continue; c.memT = 0.4; (c.hist = c.hist || []).push({ t: G.t, room: roomAt(c.x, c.y), p: placeOf(c.x, c.y), k: c.st === 'task' && c.goal && c.goal.t && c.goal.t.k && !c.sab ? c.goal.t.k : null }); while (c.hist.length && G.t - c.hist[0].t > 400) c.hist.shift(); for (const o of G.crew) { if (o === c || !o.alive || o.ghost) continue; if (canSee(c, o)) c.seen.push({ w: o.i, room: roomAt(o.x, o.y), p: placeOf(o.x, o.y), x: o.x, y: o.y, t: G.t }); } { let k = 0; while (k < c.seen.length && G.t - c.seen[k].t > 400) k++; if (k) c.seen.splice(0, k); }
        for (const b of G.bodies) { if (b.found || c.sab) continue; if (Math.hypot(c.x - b.x, c.y - b.y) < visR(c) && los(c.x, c.y - 4, b.x, b.y)) { b.seenBy = b.seenBy || c.i; b.seenT = b.seenT || G.t; } } } }
    function doKill(k, v) { v.alive = false; v.inVent = false; const b = { ci: v.ci, i: v.i, x: v.x, y: v.y, t: G.t, room: roomAt(v.x, v.y), killer: k.i }; G.bodies.push(b); sfx(120, 0.25, 0.08, 'sawtooth'); sfx(70, 0.3, 0.06, 'square');
      for (const c of G.crew) if (c.bot && c.alive && !c.sab && c !== v && Math.hypot(c.x - v.x, c.y - v.y) < visR(c) && los(c.x, c.y - 4, v.x, v.y - 4)) { c.sawKill = { k: k.i, v: v.i, p: placeOf(v.x, v.y) }; b.seenBy = c.i; b.seenT = G.t - 0.6; }
      if (v.i === G.me) { toast('YOU WERE KILLED BY ' + k.name, HX('#ff6a6a')); v.ghost = true; G.task = null; } else if (v.bot) v.ghost = true; }
    function ventUse(c, from, to) { const V = VENTS[to]; c.x = V.x; c.y = V.y; for (const o of G.crew) if (o.bot && o.alive && !o.sab && o !== c && (Math.hypot(o.x - VENTS[from].x, o.y - VENTS[from].y) < visR(o) && los(o.x, o.y, VENTS[from].x, VENTS[from].y) || Math.hypot(o.x - V.x, o.y - V.y) < visR(o) && los(o.x, o.y, V.x, V.y))) { o.sawVent = c.i; o.sawVentP = placeOf(VENTS[from].x, VENTS[from].y); } sfx(160, 0.08, 0.04, 'square'); }
    function sabotage(kind) { if (kind === 'lights' && G.lights > 0.5) { G.lights = 0; toast('LIGHTS ARE OUT! FIX THEM IN ELECTRICAL', HX('#ffd23f')); sfx(180, 0.4, 0.03, 'triangle'); }
      else if (kind === 'reactor' && !G.reactor) { G.reactor = 40; toast('REACTOR MELTDOWN! FIX IT IN THE REACTOR', HX('#ff5a5a')); sfx(392, 0.35, 0.03, 'sine'); G.alarmT = 0.5; } G.sabCd = 40; }
    function taskDone(c, tk) { if (tk.done) return; tk.done = true; c.tdone++; if (!c.sab) G.tasksDone++; if (G.tasksDone >= G.tasksTotal) endGame('crew', 'ALL TASKS COMPLETE'); }
    function endGame(winner, why) { if (G.end) return; G.end = { winner, why, t: 0 }; G.mode = 'end'; const won = (winner === 'crew') === (G.role === 'crew'); try { JING(won ? 'win' : 'over'); } catch (_) {} }
    function checkWin() { if (G.end) return; const s = G.crew[G.sab]; if (!s.alive) return endGame('crew', s.i === G.me ? 'YOU WERE EJECTED' : 'THE SABOTEUR WAS EJECTED'); if (crewAlive().length <= 1) endGame('sab', 'THE SABOTEUR OUTNUMBERED THE CREW'); if (G.reactor && G.reactor <= 0.01) endGame('sab', 'THE REACTOR MELTED DOWN'); }

    /* ---------- bots ---------- */
    function botAI(c, dt) { const sp = 44; c.st2 -= dt;
      if (c.ghost) { if (!c.goal || c.st === 'idle') { const t = c.tasks.find(t => !t.done); if (!t) return; c.goal = t; c.st = 'walk'; } if (c.st === 'walk' && stepToward(c, c.goal.t.x, c.goal.t.y + 6, sp, dt)) { c.st = 'task'; c.st2 = 7 + Math.random() * 5; } else if (c.st === 'task' && c.st2 <= 0) { taskDone(c, c.goal); c.goal = null; c.st = 'idle'; } return; }
      if (c.sab) return sabAI(c, dt);
      // emergencies come first
      if (G.reactor && c.fixer) { if (stepToward(c, REACT.x, REACT.y + 6, sp * 1.3, dt)) { c.fixT = (c.fixT || 0) + dt; if (c.fixT > 3) { G.reactor = 0; toast(c.name + ' FIXED THE REACTOR', HX('#7dffa0')); c.fixer = false; c.fixT = 0; } } return; }
      if (G.lights < 0.5 && c.lfixer) { if (stepToward(c, LIGHTS.x, LIGHTS.y + 6, sp, dt)) { c.fixT = (c.fixT || 0) + dt; if (c.fixT > 3.5) { G.lights = 1; toast('LIGHTS FIXED', HX('#7dffa0')); c.lfixer = false; c.fixT = 0; } } return; }
      // report a body we found
      const b = G.bodies.find(b => !b.found && b.seenBy === c.i); if (b && G.t - b.seenT > 1.1) { callMeeting(c, b); return; }
      if (c.st === 'idle' && c.st2 <= 0) { const t = c.tasks.find(t => !t.done); if (t && Math.random() < 0.75) { c.goal = t; c.st = 'walk'; } else { const R = ROOMS[Math.floor(Math.random() * ROOMS.length)]; c.goal = { t: { x: R.cx + (Math.random() - 0.5) * 30, y: R.cy + (Math.random() - 0.5) * 20 }, wander: true }; c.st = 'walk'; } }
      else if (c.st === 'walk') { if (stepToward(c, c.goal.t.x, c.goal.t.y + 6, sp, dt)) { if (c.goal.wander) { c.st = 'idle'; c.st2 = 2 + Math.random() * 4; } else { c.st = 'task'; c.st2 = 8 + Math.random() * 6; } } }
      else if (c.st === 'task') { if (c.st2 <= 0) { taskDone(c, c.goal); c.goal = null; c.st = 'idle'; c.st2 = 1 + Math.random() * 5; } } }
    function sabAI(c, dt) { const sp = 46; c.kcd = (c.kcd == null ? 20 : c.kcd) - dt; G.sabCd -= dt;
      if (G.sabCd <= 0 && Math.random() < 0.004) sabotage(Math.random() < 0.6 ? 'lights' : 'reactor');
      // look for a lonely victim
      if (c.kcd <= 0) { const P = G.crew[G.me], vics = crewAlive().filter(v => !v.inVent); let best = null, bd = 1e9; for (const v of vics) { const d = Math.hypot(v.x - c.x, v.y - c.y); if (d > 180) continue; const wit = alive().filter(o => o !== v && o !== c && !o.ghost && Math.hypot(o.x - v.x, o.y - v.y) < visR(o) + 6 && los(o.x, o.y, v.x, v.y)); if (wit.length) continue; if (d < bd) { bd = d; best = v; } }
        if (best) { c.st = 'hunt'; c.prey = best.i; } }
      if (c.st === 'hunt') { const v = G.crew[c.prey]; if (!v || !v.alive) { c.st = 'idle'; return; } stepToward(c, v.x, v.y, sp * 1.15, dt); if (Math.hypot(v.x - c.x, v.y - c.y) < 11) { const wit = alive().filter(o => o !== v && o !== c && !o.ghost && Math.hypot(o.x - v.x, o.y - v.y) < visR(o) + 4 && los(o.x, o.y, v.x, v.y)); if (!wit.length || Math.random() < 0.02) { doKill(c, v); c.kcd = 26 + Math.random() * 10; c.st = 'escape'; const vi = VENTS.findIndex(V => Math.hypot(V.x - c.x, V.y - c.y) < 60); c.escVent = vi; } else c.st = 'idle'; } if (G.t % 1 < dt && Math.random() < 0.15) c.st = 'idle'; return; }
      if (c.st === 'escape') { if (c.escVent >= 0) { const V = VENTS[c.escVent]; if (stepToward(c, V.x, V.y, sp * 1.2, dt)) { const L = ventLinks(c.escVent); ventUse(c, c.escVent, L[Math.floor(Math.random() * L.length)]); c.st = 'idle'; c.st2 = 2; } } else { c.st = 'idle'; c.st2 = 0; } return; }
      if (c.st === 'idle' && c.st2 <= 0) { const t = c.tasks[Math.floor(Math.random() * c.tasks.length)]; c.goal = t; c.st = 'walk'; }
      else if (c.st === 'walk') { if (stepToward(c, c.goal.t.x, c.goal.t.y + 6, sp, dt)) { c.st = 'task'; c.st2 = 4 + Math.random() * 5; } }
      else if (c.st === 'task' && c.st2 <= 0) { c.st = 'idle'; c.st2 = 1 + Math.random() * 3; } }

    /* ---------- meetings ---------- */
    function callMeeting(by, body) { if (G.meeting || G.end) return; G.bodies.forEach(b => b.found = true); G.task = null; G.vent = null; G.mapOpen = false; const crew = G.crew, live = alive();
      const lines = []; const say = (c, s, a, w) => { lines.push({ c: c.i, s, a: a == null ? -1 : a, w: w || 0 }); }; const sys = s => lines.push({ c: -1, s, a: -1, w: 0 });
      const bt = body ? body.t : G.t, bp = body ? placeOf(body.x, body.y) : null, vn = body ? COLS[body.ci][0] : '', nm = i => crew[i].name;
      const was = (c, t) => { const e = memAt(c, t); return e ? e.p : placeOf(c.x, c.y); };
      // only claim a task if the bot really was doing it then
      const doing = (c, p) => { const e = memAt(c, bt); return e && e.k && e.p === p ? TNAME[e.k] : null; };
      if (body) { sys(vn + ' WAS FOUND DEAD ' + inP(bp) + '. ' + (by.i === G.me ? 'YOU REPORTED IT.' : nm(by.i) + ' REPORTED IT.')); if (by.bot) say(by, pick(['I JUST FOUND ' + vn + ' ' + inP(bp) + '.', 'BODY ' + inP(bp) + '! ITS ' + vn + '.'])); }
      else { sys(by.i === G.me ? 'YOU CALLED AN EMERGENCY MEETING.' : nm(by.i) + ' CALLED AN EMERGENCY MEETING.'); if (by.bot) say(by, 'I PRESSED THE BUTTON. EVERYONE SAY WHERE YOU WERE.'); }
      const said = {};
      for (const c of shuf(live.filter(c => c.bot && !c.sab))) {
        if (c.sawKill) { say(c, 'I SAW ' + nm(c.sawKill.k) + ' KILL ' + nm(c.sawKill.v) + ' ' + inP(c.sawKill.p) + '!', c.sawKill.k, 90); said[c.i] = 1; continue; }
        if (c.sawVent != null) { say(c, 'I SAW ' + nm(c.sawVent) + ' CLIMB INTO A VENT ' + inP(c.sawVentP || 'THE HALLS') + '!', c.sawVent, 80); said[c.i] = 1; continue; }
        if (c === by && body) continue;
        const near = body ? c.seen.filter(s => s.p === bp && Math.abs(s.t - bt) < 14 && crew[s.w].alive && s.w !== c.i) : [];
        if (near.length) { const s = near[near.length - 1], ago = Math.max(2, Math.round(G.t - s.t)); say(c, 'I SAW ' + nm(s.w) + ' ' + inP(bp) + ' ABOUT ' + ago + ' SECONDS AGO.', s.w, 34); continue; }
        const withMe = c.seen.filter(s => Math.abs(s.t - bt) < 4 && crew[s.w].alive && s.w !== c.i);
        // an alibi only counts if they were seen too far from the body to have done it
        const cleared = s => body && s.x != null && Math.hypot(s.x - body.x, s.y - body.y) > 16 + 60 * Math.abs(s.t - bt);
        const wr = was(c, bt), dt2 = doing(c, wr);
        if (withMe.length && Math.random() < 0.6) { const s = withMe[withMe.length - 1]; say(c, 'I WAS WITH ' + nm(s.w) + ' ' + inP(s.p) + '.' + (cleared(s) ? ' ' + nm(s.w) + ' IS SAFE.' : ''), s.w, cleared(s) ? -30 : -10); continue; }
        if (withMe.length) { const s = withMe[withMe.length - 1]; say(c, dt2 ? 'I WAS ' + inP(wr) + ' DOING ' + dt2 + '. ' + nm(s.w) + ' WAS AROUND TOO.' : 'I WAS ' + inP(wr) + '. ' + nm(s.w) + ' WAS AROUND.', s.w, -8); continue; }
        say(c, dt2 && Math.random() < 0.6 ? 'I WAS ' + inP(wr) + ' DOING ' + dt2 + '.' : pick(['I WAS ' + inP(wr) + '. I DIDNT SEE ANYONE.', 'I WAS ' + inP(wr) + ' ALONE. NO INFO.']), -1, 0); }
      // the saboteur bot slots its line in somewhere natural
      const S = crew[G.sab]; if (S.alive && S.bot) { const ins = l => { const lo = body && by.bot ? 2 : 1, k = Math.min(lines.length, lo + Math.floor(Math.random() * Math.max(1, lines.length - lo + 1))); lines.splice(k, 0, l); };
        const accused = lines.filter(l => l.a === S.i && l.w > 50);
        if (accused.length) { const l = accused[0], k = lines.indexOf(l); lines.splice(k + 1, 0, { c: S.i, s: 'NO! ' + nm(l.c) + ' IS LYING. I WAS NOWHERE NEAR THERE.', a: l.c, w: 40 }); }
        else if (body && Math.random() < 0.5) { const tg = pick(live.filter(o => o !== S && o.i !== by.i)); if (tg) ins({ c: S.i, s: 'I SAW ' + nm(tg.i) + ' WALKING AWAY FROM ' + (bp.startsWith('HALL') ? 'THE ' : '') + bp + '.', a: tg.i, w: 26 }); }
        else { const lie = ROOMS[Math.floor(Math.random() * ROOMS.length)].n; ins({ c: S.i, s: 'I WAS IN ' + lie + ' DOING TASKS.', a: -1, w: 0 });
          const catcher = live.find(o => o.bot && !o.sab && o.seen.some(s => s.w === S.i && Math.abs(s.t - bt) < 5 && s.p !== lie)); if (catcher && Math.random() < 0.35) { const s = catcher.seen.filter(s => s.w === S.i && Math.abs(s.t - bt) < 5).pop(); for (let k = lines.length - 1; k >= 0; k--) if (lines[k].c === catcher.i && lines[k].a === S.i && lines[k].w < 0) lines.splice(k, 1); lines.push({ c: catcher.i, s: 'THATS A LIE. I SAW ' + S.name + ' ' + inP(s.p) + ', NOT ' + lie + '.', a: S.i, w: 70 }); } } }
      // innocent bots defend themselves when accused
      const top = {}; lines.forEach(l => { if (l.a >= 0 && l.w > 0) top[l.a] = (top[l.a] || 0) + l.w; });
      Object.keys(top).forEach(k => { const c = crew[k]; if (!c.bot || c.sab || !c.alive || top[k] > 85 || lines.some(l => l.c === c.i && l.w === 0)) return; lines.push({ c: c.i, s: 'IT WASNT ME. I WAS ' + inP(was(c, bt)) + '.', a: -1, w: 0 }); });
      G.meeting = { lines, shown: 1, revT: 0, tEnd: 30, said: 0, skipBias: 0, bt, t: 0, by: by.i, body, votes: null, myVote: null, phase: 'talk', res: null, bp, say: null }; G.mode = 'meeting'; sfx(330, 0.2, 0.06, 'triangle'); setTimeout(() => sfx(330, 0.2, 0.06, 'triangle'), 220); }
    /* ---------- you get to talk too: quick-chat lines, and the bots react to them ---------- */
    const memAt = (c, t) => { let best = null, bd = 1e9; for (const x of (c.hist || [])) { const d = Math.abs(x.t - t); if (d < bd) { bd = d; best = x; } } return best; };
    const wasAt = (c, t) => { const e = memAt(c, t); return e ? e.p : placeOf(c.x, c.y); };
    const samePlace = (a, b) => a === b || (a.startsWith('HALL') && b.startsWith('HALL'));
    function playerSay(kind, arg) { const m = G.meeting, P = G.crew[G.me]; if (!m || m.phase !== 'talk' || !P.alive || m.said >= 3) return; m.said++;
      const crew = G.crew, live = alive(), bt = m.bt, bp = m.bp, out = [], L = (c, s, a, w) => out.push({ c: c.i, s, a: a == null ? -1 : a, w: w || 0 }), bots = shuf(live.filter(c => c.bot));
      if (kind === 'room') { const R = arg; L(P, 'I WAS ' + (R === 'HALLS' ? 'IN THE HALLS' : 'IN ' + R) + '.', -1, 0); let n = 0;
        for (const c of bots) { if (c.sab || n >= 2) continue; const ss = c.seen.filter(s => s.w === G.me && Math.abs(s.t - bt) < 5); if (!ss.length) continue; n++;
          const match = ss.find(s => samePlace(s.p, R === 'HALLS' ? 'HALL' : R)), s = ss.reduce((a, b) => Math.abs(b.t - bt) < Math.abs(a.t - bt) ? b : a);
          if (match) L(c, 'TRUE. I SAW CYAN ' + inP(match.p) + '.', G.me, -25); else L(c, 'THATS A LIE. I SAW CYAN ' + inP(s.p) + '.', G.me, 70); }
        if (bp && R !== 'HALLS' && R === bp) { const c = bots.find(c => !c.sab); if (c) L(c, 'WAIT. THATS WHERE THE BODY WAS.', G.me, 14); }
        const S = crew[G.sab]; if (S.alive && S.bot && S.i !== G.me && Math.random() < 0.35 && !out.some(l => l.w > 50)) L(S, 'I DONT REMEMBER SEEING CYAN THERE.', G.me, 18); }
      else if (kind === 'with') { const X = crew[arg]; L(P, 'I WAS WITH ' + X.name + '.', arg, -12);
        const saw = X.seen.some(s => s.w === G.me && Math.abs(s.t - bt) < 8);
        if (X.sab) { L(X, 'YEAH, CYAN WAS WITH ME.', G.me, -22); }
        else if (saw) L(X, 'YES. CYAN WAS WITH ME. CYAN IS SAFE.', G.me, -35);
        else L(X, 'NO YOU WERENT. I WAS ' + inP(wasAt(X, bt)) + ' AND DIDNT SEE CYAN.', G.me, 45); }
      else if (kind === 'saw') { const X = crew[arg]; L(P, 'I SAW ' + X.name + ' NEAR ' + (bp ? (bp.startsWith('HALL') ? 'THE ' : '') + bp : 'THE BODY') + '.', arg, 32);
        if (X.bot) { if (X.sab) { const lie = ROOMS[Math.floor(Math.random() * ROOMS.length)].n; L(X, 'NO! CYAN IS LYING. I WAS IN ' + lie + '.', G.me, 22); } else L(X, 'NOT ME. I WAS ' + inP(wasAt(X, bt)) + '.', -1, 0); }
        const buddy = bots.find(c => c !== X && !c.sab && c.seen.some(s => s.w === X.i && Math.abs(s.t - bt) < 6 && (!bp || s.p !== bp))); if (buddy) L(buddy, 'I WAS WITH ' + X.name + ' THEN. ' + X.name + ' IS SAFE.', X.i, -30);
        const wit = bots.find(c => c !== X && !c.sab && bp && c.seen.some(s => s.w === X.i && s.p === bp && Math.abs(s.t - bt) < 14)); if (wit && !buddy) L(wit, 'I SAW ' + X.name + ' THERE TOO.', X.i, 30); }
      else if (kind === 'vote') { const X = crew[arg]; L(P, 'VOTE ' + X.name + '. TRUST ME.', arg, 16); if (X.bot) L(X, X.sab ? 'WHAT? CYAN IS THE SUS ONE HERE.' : 'IT WASNT ME!', X.sab ? G.me : -1, X.sab ? 16 : 0); }
      else if (kind === 'skip') { L(P, 'NOT ENOUGH INFO. LETS SKIP.', -1, 0); m.skipBias += 12; const c = bots.find(c => !c.sab); if (c) L(c, pick(['OK, SKIP.', 'FINE BY ME.', 'YEAH LETS SKIP.']), -1, 0); }
      m.lines.splice(m.shown, 0, ...out); m.shown++; m.revT = 0; m.tEnd = Math.min(60, Math.max(m.tEnd, m.t + 6 + out.length * 1.2)); m.say = null; sfx(620, 0.05, 0.04, 'triangle'); }
    function tallyVotes() { const m = G.meeting, crew = G.crew, live = alive(), votes = {}; const ev = {}; m.lines.forEach(l => { if (l.a >= 0) ev[l.a] = (ev[l.a] || 0) + l.w; });
      for (const c of live) { if (!c.bot) continue; let tg = -1; if (c.sab) { let best = -1, bv = 10; for (const k in ev) { if (+k === c.i || !crew[k].alive) continue; if (ev[k] > bv) { bv = ev[k]; best = +k; } } tg = best >= 0 ? best : (m.myVote != null && m.myVote >= 0 && m.myVote !== c.i ? m.myVote : -1); }
        else { let best = -1, bv = 30 + (m.skipBias || 0); for (const o of live) { if (o === c) continue; let s = (ev[o.i] || 0) + (Math.random() - 0.5) * 14; if (c.sawKill && c.sawKill.k === o.i) s += 200; if (c.sawVent === o.i) s += 150; if (m.lines.some(l => l.c === c.i && l.a === o.i && l.w < 0)) s -= 40; if (m.lines.some(l => l.c === o.i && l.a === c.i && l.w > 0) && !(c.sawKill)) s += 12; if (s > bv) { bv = s; best = o.i; } } tg = best; }
        votes[c.i] = tg; }
      if (crew[G.me].alive) votes[G.me] = m.myVote == null ? -1 : m.myVote;
      const cnt = {}; Object.values(votes).forEach(v => cnt[v] = (cnt[v] || 0) + 1); let top = -1, tv = 0, tie = false; for (const k in cnt) { if (cnt[k] > tv) { tv = cnt[k]; top = +k; tie = false; } else if (cnt[k] === tv) tie = true; }
      m.votes = votes; m.cnt = cnt; m.out = tie ? -1 : top; m.tie = tie; m.phase = 'reveal'; m.t = 0;
      const by = {}; for (const v in votes) (by[votes[v]] = by[votes[v]] || []).push(+v === G.me ? 'YOU' : crew[v].name); Object.keys(by).sort((a, b) => by[b].length - by[a].length).forEach(k => m.lines.push({ c: -1, s: (+k < 0 ? 'SKIPPED' : crew[k].name) + ': ' + by[k].length + (by[k].length === 1 ? ' VOTE' : ' VOTES') + ' (' + by[k].join(', ') + ')', a: -1, w: 0, vote: 1 })); m.shown = m.lines.length; }
    function finishMeeting() { const m = G.meeting; G.meeting = null; G.rounds++; if (m.out >= 0) { const c = G.crew[m.out]; c.alive = false; c.ghost = c.bot; G.eject = { i: m.out, t: 0, was: c.sab }; G.mode = 'eject'; } else { G.eject = { i: -1, t: 0 }; G.mode = 'eject'; } G.lights = 1; G.reactor = 0; }

    /* ---------- player + world step ---------- */
    const me = () => G.crew[G.me];
    const PSP = 52;
    function step(dt) { const P = me(); G.t += dt;
      if (G.reactor) { G.reactor -= dt; G.alarmT = (G.alarmT || 0) - dt; if (G.alarmT <= 0) { G.alarmT = G.reactor < 10 ? 0.9 : 1.6; sfx(523, 0.16, 0.018, 'sine'); setTimeout(() => sfx(440, 0.22, 0.016, 'sine'), 170); } if (G.reactor <= 0) { G.reactor = 0.001; checkWin(); return; } }
      if (G.reactor && !G.crew.some(c => c.fixer && c.alive && c.bot)) { const cs = crewAlive().filter(c => c.bot); cs.sort((a, b) => Math.hypot(a.x - REACT.x, a.y - REACT.y) - Math.hypot(b.x - REACT.x, b.y - REACT.y)); if (cs[0]) cs[0].fixer = true; }
      if (G.lights < 0.5 && !G.crew.some(c => c.lfixer && c.alive && c.bot) && Math.random() < 0.01) { const cs = crewAlive().filter(c => c.bot); cs.sort((a, b) => Math.hypot(a.x - LIGHTS.x, a.y - LIGHTS.y) - Math.hypot(b.x - LIGHTS.x, b.y - LIGHTS.y)); if (cs[0]) cs[0].lfixer = true; }
      if (!G.reactor) G.crew.forEach(c => c.fixer = false); if (G.lights > 0.5) G.crew.forEach(c => c.lfixer = false);
      G.killCd = Math.max(0, G.killCd - dt); G.sabCd = Math.max(0, G.sabCd - dt);
      // player
      if (!G.task && !G.vent) { const K = G.keys; let mx = (K.r ? 1 : 0) - (K.l ? 1 : 0), my = (K.d ? 1 : 0) - (K.u ? 1 : 0); if (G.joy) { const dx = G.joy.x - G.joy.ox, dy = G.joy.y - G.joy.oy, d = Math.hypot(dx, dy); if (d > 4) { mx = dx / Math.max(d, 16); my = dy / Math.max(d, 16); } } const l = Math.hypot(mx, my); if (l > 1) { mx /= l; my /= l; }
        if (l > 0.05) { P.vx = mx; P.vy = my; P.anim += dt * 10; const nx = P.x + mx * PSP * dt, ny = P.y + my * PSP * dt, gh = P.ghost; if (gh || (walk(nx - 3, P.y) && walk(nx + 3, P.y) && walk(nx, P.y - 2))) P.x = nx; if (gh || (walk(P.x - 3, ny) && walk(P.x + 3, ny) && walk(P.x, ny - 2))) P.y = ny; P.x = clamp(P.x, 4, MW * T - 4); P.y = clamp(P.y, 4, MH * T - 4); } else P.anim = 0; }
      if (G.task) taskTick(dt);
      remember(dt);
      for (const c of G.crew) if (c.bot && (c.alive || c.ghost)) { c.px = c.x; c.py = c.y; botAI(c, dt); c.anim = Math.hypot(c.x - c.px, c.y - c.py) > 0.01 ? c.anim + dt * 10 : 0; if (G.meeting) return; }
      // player reports what they can see
      for (const b of G.bodies) if (!b.found && !G.seenBody[b.i] && Math.hypot(P.x - b.x, P.y - b.y) < visR(P) && los(P.x, P.y, b.x, b.y)) { G.seenBody[b.i] = 1; if (P.alive) toast('A BODY! TAP REPORT', HX('#ff6a6a')); }
      G.toasts.forEach(x => x.age += dt); G.toasts = G.toasts.filter(x => x.age < 2.8);
      checkWin(); }
    const nearTask = () => { const P = me(); if (P.sab) return null; return P.tasks.find(t => !t.done && Math.hypot(t.t.x - P.x, t.t.y - P.y) < 14); };
    const nearBody = () => { const P = me(); return P.alive ? G.bodies.find(b => !b.found && Math.hypot(b.x - P.x, b.y - P.y) < 20) : null; };
    const nearVent = () => { const P = me(); return VENTS.findIndex(V => Math.hypot(V.x - P.x, V.y - P.y) < 10); };
    const nearVictim = () => { const P = me(); let best = null, bd = 14; for (const c of crewAlive()) { if (c.inVent) continue; const d = Math.hypot(c.x - P.x, c.y - P.y); if (d < bd) { bd = d; best = c; } } return best; };
    function useAct() { const P = me(); if (G.mode !== 'play') return; const b = nearBody(); if (b) { callMeeting(P, b); return; }
      if (P.alive && !G.emergUsed && Math.hypot(P.x - BUTTON.x, P.y - BUTTON.y) < 16) { if (G.reactor || G.lights < 0.5) { toast('CANT CALL A MEETING DURING A SABOTAGE'); return; } G.emergUsed = true; callMeeting(P, null); return; }
      if (G.reactor && Math.hypot(P.x - REACT.x, P.y - REACT.y) < 16 && !P.sab) { openTask('reactor', null); return; } if (G.lights < 0.5 && Math.hypot(P.x - LIGHTS.x, P.y - LIGHTS.y) < 16 && !P.sab) { openTask('lights', null); return; }
      if (P.sab) { if (P.tasks.some(t => Math.hypot(t.t.x - P.x, t.t.y - P.y) < 14)) toast('PRETENDING TO DO A TASK...', HX('#c8b8ff')); return; }
      const t = nearTask(); if (t) openTask(t.t.k, t); }
    function killAct() { const P = me(); if (!P.sab || !P.alive || G.killCd > 0 || G.vent != null) return; const v = nearVictim(); if (!v) return; doKill(P, v); G.killCd = 22; P.x = v.x; P.y = v.y; }
    function ventAct() { const P = me(); if (!P.sab || !P.alive) return; if (G.vent != null) { G.vent = null; P.inVent = false; sfx(160, 0.08, 0.04, 'square'); return; } const v = nearVent(); if (v < 0) return; G.vent = v; P.inVent = true; P.x = VENTS[v].x; P.y = VENTS[v].y; sfx(160, 0.08, 0.04, 'square'); }
    function ventMove(k) { const P = me(); if (G.vent == null) return; const L = ventLinks(G.vent); const to = L[k % L.length]; ventUse(P, G.vent, to); G.vent = to; }

    /* ---------- task minigames ---------- */
    const WIRE = ['#e8403a', '#3a6ae8', '#f0d03a', '#f07ac0'].map(HX);
    function openTask(k, ref) { const st = {}; if (k === 'wires') { st.right = shuf([0, 1, 2, 3]); st.conn = [-1, -1, -1, -1]; } if (k === 'align') { st.tgt = 22 + Math.random() * 56; st.h = Math.random() < 0.5 ? 10 : 90; st.ok = 0; } if (k === 'rocks') { st.r = []; for (let i = 0; i < 6; i++) st.r.push({ x: 20 + Math.random() * 100, y: 20 + Math.random() * 80, vx: (Math.random() - 0.5) * 50, vy: (Math.random() - 0.5) * 50, dead: false }); }
      if (k === 'calib') { st.row = 0; st.ph = 0; } if (k === 'lights') { st.sw = [0, 1, 2, 3, 4].map(() => Math.random() < 0.6 ? 0 : 1); if (st.sw.every(v => v)) st.sw[2] = 0; } st.p = 0; st.card = 0; G.task = { k, ref, st, msg: '', done: 0 }; sfx(500, 0.05, 0.03, 'square'); }
    const TP = () => ({ x: Math.floor(GX + (GW - 140) / 2), y: Math.floor(GY + GH * 0.22), w: 140, h: 120 });
    function taskComplete() { const tk = G.task; tk.done = 0.6; sfx(660, 0.1, 0.05, 'triangle'); setTimeout(() => sfx(990, 0.12, 0.05, 'triangle'), 90);
      if (tk.k === 'reactor') { G.reactor = 0; toast('REACTOR STABILISED', HX('#7dffa0')); } else if (tk.k === 'lights') { G.lights = 1; toast('LIGHTS FIXED', HX('#7dffa0')); } else if (tk.ref) taskDone(me(), tk.ref); }
    function taskTick(dt) { const tk = G.task, st = tk.st; if (tk.done) { tk.done -= dt; if (tk.done <= 0) G.task = null; return; }
      if (tk.k === 'download') { if (st.go) { st.p += dt / 5; if (st.p >= 1) taskComplete(); } }
      else if (tk.k === 'fuel' || tk.k === 'reactor') { if (st.hold) { st.p += dt / 3; if (st.p >= 1) taskComplete(); } else if (tk.k === 'reactor') st.p = Math.max(0, st.p - dt); }
      else if (tk.k === 'scan') { st.p += dt / 6; if (st.p >= 1) taskComplete(); }
      else if (tk.k === 'rocks') { st.r.forEach(r => { r.x += r.vx * dt; r.y += r.vy * dt; if (r.x < 8 || r.x > 132) r.vx = -r.vx; if (r.y < 14 || r.y > 112) r.vy = -r.vy; }); }
      else if (tk.k === 'calib') { st.ph += dt * (1.6 + st.row * 0.6); }
      else if (tk.k === 'align') { if (Math.abs(st.h - st.tgt) < 3 && !st.drag) { st.ok += dt; if (st.ok > 0.5) taskComplete(); } else st.ok = 0; } }
    function taskPtr(type, q) { const tk = G.task; if (!tk || tk.done) return; const st = tk.st, R = TP(), x = q[0] - R.x, y = q[1] - R.y;
      if (type === 'down' && x > R.w - 14 && y < 12) { G.task = null; return; }
      if (tk.k === 'wires') { if (type === 'down') { for (let i = 0; i < 4; i++) if (Math.hypot(x - 12, y - (26 + i * 22)) < 9 && st.conn[i] < 0) { st.drag = i; st.dx = x; st.dy = y; } } else if (type === 'move' && st.drag != null) { st.dx = x; st.dy = y; } else if (type === 'up' && st.drag != null) { for (let j = 0; j < 4; j++) if (Math.hypot(x - 128, y - (26 + j * 22)) < 10 && st.right[j] === st.drag) { st.conn[st.drag] = j; sfx(700, 0.04, 0.04, 'square'); } st.drag = null; if (st.conn.every(v => v >= 0)) taskComplete(); } }
      else if (tk.k === 'card') { if (type === 'down' && x < 40 && y > 50 && y < 80) { st.drag = true; st.t0 = G.t; st.cx = x; } else if (type === 'move' && st.drag) { st.cx = clamp(x, 8, 128); } else if (type === 'up' && st.drag) { st.drag = false; if (st.cx > 118) { const d = G.t - st.t0; if (d < 0.45) tk.msg = 'TOO FAST. TRY AGAIN'; else if (d > 1.5) tk.msg = 'TOO SLOW. TRY AGAIN'; else { tk.msg = 'ACCEPTED'; taskComplete(); } } else tk.msg = 'SWIPE ALL THE WAY'; st.cx = 8; } }
      else if (tk.k === 'align') { if (type === 'down' && Math.abs(x - 70) < 18) st.drag = true; if ((type === 'move' || type === 'down') && st.drag) st.h = clamp(y - 10, 10, 90); if (type === 'up') st.drag = false; }
      else if (tk.k === 'download') { if (type === 'down' && !st.go && y > 70 && y < 90) { st.go = true; } }
      else if (tk.k === 'fuel' || tk.k === 'reactor') { if (type === 'down' && y > 30) st.hold = true; if (type === 'up') st.hold = false; }
      else if (tk.k === 'rocks') { if (type === 'down') { const r = st.r.find(r => !r.dead && Math.hypot(r.x - x, r.y - y) < 9); if (r) { r.dead = true; sfx(200, 0.08, 0.05, 'square'); if (st.r.every(r => r.dead)) taskComplete(); } } }
      else if (tk.k === 'calib') { if (type === 'down' && y > 92) { const m = (Math.sin(st.ph) + 1) / 2; if (m > 0.42 && m < 0.58) { st.row++; sfx(800, 0.05, 0.04, 'square'); if (st.row >= 3) taskComplete(); } else { tk.msg = 'MISSED'; sfx(150, 0.08, 0.04, 'square'); } } }
      else if (tk.k === 'lights') { if (type === 'down') for (let i = 0; i < 5; i++) if (Math.abs(x - (22 + i * 24)) < 9 && y > 40 && y < 90) { st.sw[i] ^= 1; sfx(400, 0.03, 0.03, 'square'); if (st.sw.every(v => v)) taskComplete(); } } }
    const TNAME = { wires: 'FIX WIRING', card: 'SWIPE CARD', align: 'ALIGN ENGINE', download: 'DOWNLOAD DATA', fuel: 'FUEL ENGINES', rocks: 'CLEAR ASTEROIDS', calib: 'CALIBRATE SHIELDS', scan: 'SUBMIT SCAN', reactor: 'STOP THE MELTDOWN', lights: 'FIX THE LIGHTS' };
    function drawTask() { const tk = G.task, st = tk.st, R = TP(), X = R.x, Y = R.y, ink = HX('#0e0c16'); DV(0, 0, LW, LH, ink, 0); BOX(X, Y, R.w, R.h, HX('#2a3040'), ink, HX('#4a5468')); PT(TNAME[tk.k], X + 6, Y + 4, 1, HX('#ffffff')); BOX(X + R.w - 12, Y + 2, 10, 9, HX('#c83a3a'), ink); PT('X', X + R.w - 8, Y + 4, 1, HX('#ffffff'));
      const W = HX('#ffffff'), D = HX('#1a1e28');
      if (tk.k === 'wires') { RF(X + 4, Y + 14, 132, 100, D); for (let i = 0; i < 4; i++) { RF(X + 6, Y + 23 + i * 22, 10, 6, WIRE[i]); RF(X + 124, Y + 23 + i * 22, 10, 6, WIRE[st.right[i]]); if (st.conn[i] >= 0) LINE(X + 16, Y + 26 + i * 22, X + 124, Y + 26 + st.conn[i] * 22, WIRE[i]); } if (st.drag != null) { LINE(X + 16, Y + 26 + st.drag * 22, X + st.dx, Y + st.dy, WIRE[st.drag]); LINE(X + 16, Y + 27 + st.drag * 22, X + st.dx, Y + st.dy + 1, WIRE[st.drag]); } }
      else if (tk.k === 'card') { RF(X + 6, Y + 56, 128, 14, D); RF(X + 6, Y + 62, 128, 2, HX('#000000')); const cx = st.drag ? st.cx : 8; BOX(X + cx - 4, Y + 50, 26, 18, HX('#e8e4d8'), ink); RF(X + cx, Y + 54, 6, 6, HX('#3a8aff')); RF(X + cx + 8, Y + 55, 10, 1, HX('#8a8a9a')); RF(X + cx + 8, Y + 58, 8, 1, HX('#8a8a9a')); PT(tk.msg || 'DRAG THE CARD ACROSS', X + 70, Y + 86, 1, tk.msg === 'ACCEPTED' ? HX('#7dffa0') : HX('#ffd23f'), null, 'c'); }
      else if (tk.k === 'align') { RF(X + 68, Y + 18, 4, 84, D); RF(X + 54, Y + 10 + Math.round(st.tgt), 32, 1, HX('#7dffa0')); BOX(X + 58, Y + 6 + Math.round(st.h), 24, 9, HX('#c8ccd8'), ink); PT('DRAG TO THE LINE', X + 70, Y + 108, 1, HX('#a8b0c0'), null, 'c'); }
      else if (tk.k === 'download' || tk.k === 'scan') { RF(X + 10, Y + 44, 120, 10, D); RF(X + 10, Y + 44, Math.round(120 * st.p), 10, HX('#3ad8d8')); PT(Math.floor(st.p * 100) + '%', X + 70, Y + 30, 1, W, null, 'c'); if (tk.k === 'download' && !st.go) { BOX(X + 40, Y + 72, 60, 16, HX('#2f9a58'), ink); PT('DOWNLOAD', X + 70, Y + 78, 1, W, null, 'c'); } if (tk.k === 'scan') PT('SCANNING... HOLD STILL', X + 70, Y + 80, 1, HX('#7dffa0'), null, 'c'); }
      else if (tk.k === 'fuel' || tk.k === 'reactor') { RF(X + 50, Y + 20, 40, 60, D); RF(X + 50, Y + 20 + Math.round(60 * (1 - st.p)), 40, Math.round(60 * st.p), tk.k === 'fuel' ? HX('#f0c03a') : HX('#3ad8d8')); BOX(X + 40, Y + 88, 60, 20, st.hold ? HX('#ffd23f') : HX('#c83a3a'), ink); PT('HOLD', X + 70, Y + 96, 1, st.hold ? ink : W, null, 'c'); if (tk.k === 'reactor') PT(Math.ceil(G.reactor) + 'S', X + 70, Y + 14, 1, HX('#ff5a5a'), null, 'c'); }
      else if (tk.k === 'rocks') { RF(X + 4, Y + 14, 132, 102, HX('#06080e')); for (let i = 0; i < 20; i++) PX(X + 4 + hs(i, 1) % 132, Y + 14 + hs(i, 2) % 100, HX('#8a8aa0')); st.r.forEach(r => { if (r.dead) return; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) if (i * i + j * j < 25 - (hs(i + 9, j + 9) % 6)) PX(X + r.x + i, Y + r.y + j, (i + j) < 0 ? HX('#a8988a') : HX('#6a5a50')); }); PT('TAP THE ASTEROIDS', X + 70, Y + 108, 1, HX('#a8b0c0'), null, 'c'); }
      else if (tk.k === 'calib') { for (let r = 0; r < 3; r++) { const y = Y + 22 + r * 22; RF(X + 10, y, 120, 8, D); RF(X + 10 + Math.round(120 * 0.42), y, Math.round(120 * 0.16), 8, HX('#2f9a58')); const m = r < st.row ? 0.5 : r === st.row ? (Math.sin(st.ph) + 1) / 2 : 0; if (r <= st.row) RF(X + 10 + Math.round(120 * m) - 1, y - 2, 3, 12, r < st.row ? HX('#7dffa0') : W); } BOX(X + 40, Y + 94, 60, 16, HX('#3a6ae8'), ink); PT('STOP', X + 70, Y + 100, 1, W, null, 'c'); if (tk.msg) PT(tk.msg, X + 70, Y + 86, 1, HX('#ff6a6a'), null, 'c'); }
      else if (tk.k === 'lights') { for (let i = 0; i < 5; i++) { const sx = X + 16 + i * 24; RF(sx, Y + 40, 12, 50, D); BOX(sx, Y + (st.sw[i] ? 42 : 70), 12, 18, st.sw[i] ? HX('#7dffa0') : HX('#c83a3a'), ink); } PT('FLIP EVERY SWITCH UP', X + 70, Y + 100, 1, HX('#a8b0c0'), null, 'c'); }
      if (tk.done) PT('TASK COMPLETE!', X + 70, Y + 58, 2, HX('#7dffa0'), ink, 'c'); }

    /* ---------- drawing the ship ---------- */
    let CX = 0, CY = 0, GX = 0, GY = 0, GW = 0, GH = 0, PSZ = 2;
    const WALLC = HX('#1a1e2a'), WALLF = HX('#3a4256'), WALLT = HX('#5a647c'), HALLF = HX('#4a5064'), HALLD = HX('#40465a'), INK = HX('#0e0c16'), W_ = HX('#ffffff');
    // what you can see: NR rays from your eye, each stopped by the first wall (so nobody shows through walls)
    const NR = 360, RAY = new Float32Array(NR); let EYE = { x: 0, y: 0, r: 0 };
    function castView(P) { const r = visR(P); let ex = P.x, ey = P.y - 3; if (!walk(ex, ey)) ey = P.y; EYE = { x: ex, y: ey, r };
      for (let k = 0; k < NR; k++) { const a = k / NR * TAU - Math.PI, dx = Math.cos(a), dy = Math.sin(a); let d = 0; while (d < r + 12 && walk(ex + dx * d, ey + dy * d)) d += 1; RAY[k] = d; } }
    const rayAt = (dx, dy) => RAY[Math.round((Math.atan2(dy, dx) + Math.PI) / TAU * NR) % NR];
    // a world point is in view if it's inside your vision circle and no wall is in the way
    const inView = (wx, wy) => { const dx = wx - EYE.x, dy = wy - EYE.y, d = Math.hypot(dx, dy); return d < EYE.r && d <= rayAt(dx, dy) + 1; };
    const charSeen = (P, c) => c.inVent ? false : (inView(c.x, c.y - 4) || inView(c.x, c.y - 9) || inView(c.x, c.y));
    function drawShip(t) { const tx0 = Math.floor(CX / T), ty0 = Math.floor(CY / T), tx1 = Math.ceil((CX + LW) / T), ty1 = Math.ceil((CY + LH) / T);
      for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) { const X = tx * T - CX, Y = ty * T - CY, f = tile(tx, ty) === FLOOR, rid = (tx >= 0 && ty >= 0 && tx < MW && ty < MH) ? ROOMID[ty * MW + tx] : -1;
        for (let j = 0; j < T; j++) { const yy = Y + j; if (yy < 0 || yy >= LH) continue; for (let i = 0; i < T; i++) { const xx = X + i; if (xx < 0 || xx >= LW) continue; let c;
            if (f) { if (rid >= 0) { const R = ROOMS[rid]; c = (i === 0 || j === 0) ? R.FD : R.F; if (((tx + ty) & 1) && i > 0 && j > 0) c = BL(R.F, R.FD, 0.4); } else { const dr = DOOR[ty * MW + tx]; if (dr) { c = (((i + j + tx * T + ty * T) >> 1) & 1) ? HX('#d8b038') : HX('#30303a'); } else c = (j === 3 || j === 4) && (i & 1) ? HALLD : HALLF; } }
            else { const below = tile(tx, ty + 1) === FLOOR; c = below ? (j < 2 ? WALLT : j > 5 ? DK(WALLF, 0.7) : WALLF) : WALLC; if (!below && tile(tx, ty - 1) === FLOOR && j === 0) c = WALLT; }
            B32[yy * LW + xx] = c; } } }
      ROOMS.forEach((R, i) => { const X = R.r[0] * T - CX + 3, Y = R.r[1] * T - CY + 3; if (X > -60 && X < LW && Y > -10 && Y < LH) PT(R.n, X, Y, 1, BL(R.F, W_, 0.65), DK(R.F, 0.6)); });
      const P = me();
      VENTS.forEach((V, i) => { const X = V.x - CX, Y = V.y - CY; if (X < -8 || X > LW + 8 || Y < -8 || Y > LH + 8) return; RF(X - 5, Y - 3, 10, 7, HX('#2a2e38')); for (let k = 0; k < 4; k++) RF(X - 4, Y - 2 + k * 2, 8, 1, HX('#6a7080')); });
      TASKS.forEach(tk => { const X = tk.x - CX, Y = tk.y - CY; if (X < -10 || X > LW + 10 || Y < -12 || Y > LH + 10) return; BOX(X - 5, Y - 6, 11, 9, HX('#2a3040'), INK); RF(X - 3, Y - 4, 7, 4, HX('#3ad8d8')); const mine = !P.sab && P.tasks.some(t => t.t === tk && !t.done); if (mine && (Math.floor(t * 3) & 1)) PT('!', X - 1, Y - 14, 1, HX('#ffd23f'), INK); });
      { const X = BUTTON.x - CX, Y = BUTTON.y - CY; for (let j = -7; j <= 7; j++) for (let i = -10; i <= 10; i++) if ((i / 10) ** 2 + (j / 7) ** 2 <= 1) PX(X + i, Y + j, HX('#8a6a4a')); for (let j = -3; j <= 2; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= 9) PX(X + i, Y + j - 1, j < 0 ? HX('#ff6a6a') : HX('#c8303a')); }
      { const X = LIGHTS.x - CX, Y = LIGHTS.y - CY; BOX(X - 5, Y - 8, 11, 11, HX('#4a4a30'), INK); RF(X - 3, Y - 6, 2, 3, HX('#ffd23f')); RF(X + 1, Y - 6, 2, 3, G.lights > 0.5 ? HX('#7dffa0') : HX('#ff3a3a')); }
      { const X = REACT.x - CX, Y = REACT.y - CY; BOX(X - 5, Y - 8, 12, 12, HX('#2a3a5a'), INK); RF(X - 2, Y - 5, 6, 6, G.reactor ? ((Math.floor(t * 6) & 1) ? HX('#ff3a3a') : HX('#ffd23f')) : HX('#3ad8d8')); }
      castView(P);
      G.bodies.forEach(b => { if (b.found) return; if (!P.ghost && !inView(b.x, b.y - 2) && !inView(b.x, b.y - 6)) return; blitC(charSpr(b.ci, 0, true), b.x - CX, b.y - CY, false); });
      const list = G.crew.filter(c => (c.alive && !c.inVent && (P.ghost || c === P || charSeen(P, c))) || (c.ghost && P.ghost && c !== P) || (c === P)).sort((a, b) => a.y - b.y);
      for (const c of list) { if (c.inVent && c !== P) continue; if (c === P && P.inVent) continue; const fr = c.anim > 0 ? 1 + (Math.floor(c.anim) & 1) : 0; blitC(charSpr(c.ci, fr, false), c.x - CX, c.y - CY, c.vx < -0.1, c.ghost); if (c !== P || true) { const nm = c === P ? 'YOU' : c.name; PT(nm, c.x - CX, c.y - CY - 20, 1, c.sab && P.sab && c !== P ? HX('#ff5a5a') : c === P ? HX('#7dfaff') : W_, INK, 'c'); } }
      // darkness outside your vision
      // (walls cast shadows: floor behind a wall stays dark; the wall you're looking at stays lit)
      if (!P.ghost) { const r = visR(P), cx = EYE.x - CX, cy = EYE.y - CY, r2 = r * r, r2b = (r + 10) * (r + 10); for (let y = 0; y < LH; y++) { const dy = y - cy; for (let x = 0; x < LW; x++) { const dx = x - cx, d2 = dx * dx + dy * dy, o = y * LW + x; if (d2 < r2b) { const d = Math.sqrt(d2), rd = rayAt(dx, dy), wx = x + CX, wy = y + CY, lim = walk(wx, wy) ? rd + 1 : rd + T;
              if (d > lim) { B32[o] = DK(B32[o], 0.28); continue; } if (d2 < r2) continue; if (((x + y) & 1) === 0) B32[o] = DK(B32[o], 0.35); } else B32[o] = DK(B32[o], 0.28); } } } }
    function banner(a, b, bg, fg, y) { const w = Math.min(Math.floor(GW - 16), Math.max(tw(a), tw(b)) + 12), x = Math.floor(GX + (GW - w) / 2); y = Math.floor(y); BOX(x, y, w, 18, bg, INK, BL(bg, fg, 0.3)); PT(a, GX + GW / 2, y + 3, 1, fg, null, 'c'); PT(b, GX + GW / 2, y + 10, 1, HX('#e8e4d8'), null, 'c'); }
    function tri(x, y, a, col) { for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const u = i * Math.cos(-a) - j * Math.sin(-a), v = i * Math.sin(-a) + j * Math.cos(-a); if (u > 3.5 || u < -2.5 || Math.abs(v) > (3.5 - u) * 0.75) continue; PX(x + i, y + j, (u > 2.4 || u < -1.6 || Math.abs(v) > (3.5 - u) * 0.75 - 1) ? INK : col); } }
    function edgeArrow(wx, wy, col, t, small) { const P = me(), sx = wx - CX, sy = wy - CY - 4, L = GX + 8, Rr = GX + GW - 8, Tp = GY + 34, Bt = GY + GH - 50;
      if (sx > L && sx < Rr && sy > Tp && sy < Bt) { if (!small) { const b = Math.round(Math.sin(t * 6) * 2); tri(Math.round(sx), Math.round(sy - 14 + b), Math.PI / 2, col); } return; }
      const px = P.x - CX, py = P.y - CY - 4, a = Math.atan2(sy - py, sx - px), dx = Math.cos(a), dy = Math.sin(a); let k = 1e9; if (dx > 0) k = Math.min(k, (Rr - px) / dx); if (dx < 0) k = Math.min(k, (L - px) / dx); if (dy > 0) k = Math.min(k, (Bt - py) / dy); if (dy < 0) k = Math.min(k, (Tp - py) / dy);
      if (small && (Math.floor(t * 2) & 1) && false) return; tri(Math.round(px + dx * k), Math.round(py + dy * k), a, small ? DK(col, 0.85) : col); }
    function drawMap(t) { panel.length = 0; const P = me(); DV(0, 0, LW, LH, INK, 0); DV(0, 0, LW, LH, INK, 1); const s = Math.min((GW - 12) / MW, (GH * 0.62) / MH), w = Math.floor(MW * s), h = Math.floor(MH * s), x0 = Math.floor(GX + (GW - w) / 2), y0 = Math.floor(GY + 40);
      PT('SHIP MAP', GX + GW / 2, y0 - 22, 2, W_, INK, 'c'); BOX(x0 - 3, y0 - 3, w + 6, h + 6, HX('#0c101c'), INK, HX('#2a3450'));
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const tx = Math.floor(x / s), ty = Math.floor(y / s), f = tile(tx, ty) === FLOOR; if (!f) continue; const r = ROOMID[ty * MW + tx]; let c = r >= 0 ? ROOMS[r].F : HX('#5a6070'); if (r >= 0 && G.reactor && ROOMS[r].n === 'REACTOR' && (Math.floor(t * 4) & 1)) c = HX('#c8303a'); if (r >= 0 && G.lights < 0.5 && ROOMS[r].n === 'ELECTRICAL' && (Math.floor(t * 4) & 1)) c = HX('#c8a030'); PX(x0 + x, y0 + y, c); }
      ROOMS.forEach(R => PT(R.s, x0 + R.cx / T * s, y0 + R.cy / T * s - 2, 1, W_, INK, 'c'));
      if (!P.sab) P.tasks.forEach(tk => { if (tk.done) return; const X = Math.round(x0 + tk.t.x / T * s), Y = Math.round(y0 + tk.t.y / T * s); RF(X - 1, Y - 1, 3, 3, (Math.floor(t * 3) & 1) ? HX('#ffd23f') : HX('#8a6a10')); });
      if (P.sab) VENTS.forEach(V => RF(Math.round(x0 + V.x / T * s) - 1, Math.round(y0 + V.y / T * s) - 1, 3, 2, HX('#9aa0b0')));
      { const X = Math.round(x0 + P.x / T * s), Y = Math.round(y0 + P.y / T * s); RF(X - 2, Y - 2, 5, 5, INK); RF(X - 1, Y - 1, 3, 3, (Math.floor(t * 4) & 1) ? HX('#7dfaff') : W_); }
      let ly = y0 + h + 8; [[HX('#7dfaff'), 'YOU'], ...(P.sab ? [[HX('#9aa0b0'), 'VENTS']] : [[HX('#ffd23f'), 'YOUR TASKS']])].forEach(([c, l], k) => { const X = Math.floor(GX + GW / 2 - 50 + k * 54); RF(X, ly, 4, 4, c); PT(l, X + 7, ly, 1, HX('#c8d0e0')); });
      PT('TAP ANYWHERE TO CLOSE', GX + GW / 2, ly + 12, 1, HX('#8a90a8'), null, 'c'); }
    function circ(cx, cy, r, fill, edge) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (d > r + 0.3) continue; PX(cx + x, cy + y, d > r - 1 ? edge : fill); } }
    function btns() { const r = Math.max(12, Math.min(15, Math.floor(GW * 0.085))), bx = GX + GW - r - 6, by = GY + GH - r - 8; return { r, use: [bx, by], kill: [bx - r * 2 - 6, by], vent: [bx, by - r * 2 - 6], sabo: [bx - r * 2 - 6, by - r * 2 - 6], joy: [GX + 30, GY + GH - 30] }; }
    const panel = []; const ubtn = (id, x, y, w, h, label, col, dis) => { BOX(x, y, w, h, dis ? HX('#3a3448') : col, INK, dis ? null : DK(col, 1.35)); PT(label, x + w / 2, y + Math.floor(h / 2) - 2, 1, dis ? HX('#7a7090') : W_, null, 'c'); panel.push({ id, x, y, w, h, dis }); };
    function drawHUD(t) { panel.length = 0; const P = me(), x0 = Math.floor(GX + 4), y0 = Math.floor(GY + 4);
      const bw = Math.floor(GW - 8); RF(x0, y0, bw, 7, INK); RF(x0 + 1, y0 + 1, Math.round((bw - 2) * G.tasksDone / G.tasksTotal), 5, HX('#3ac84a')); PT('TASKS', x0 + 3, y0 + 1, 1, W_);
      PT(P.sab ? 'YOU ARE THE SABOTEUR' : P.ghost ? 'YOU ARE A GHOST. FINISH TASKS' : 'CREWMATE', x0, y0 + 10, 1, P.sab ? HX('#ff5a5a') : P.ghost ? HX('#a8b0c0') : HX('#7dffa0'), INK); PT(roomName(roomAt(P.x, P.y)), GX + GW - 4, y0 + 10, 1, HX('#c8d0e0'), INK, 'r');
      if (!P.sab) { let ly = y0 + 19; P.tasks.forEach(tk => { PT((tk.done ? '* ' : '- ') + TNAME[tk.t.k] + ' IN ' + (tk.t.room >= 0 ? ROOMS[tk.t.room].s : 'HALL'), x0, ly, 1, tk.done ? HX('#5aaa5a') : HX('#e8e0c8'), INK); ly += 7; }); }
      if (G.reactor) { const s = Math.ceil(G.reactor), pu = (Math.sin(t * (G.reactor < 10 ? 9 : 5)) + 1) / 2, e = 2 + Math.round(pu * 3), RC = HX('#e0303a'); DV(0, 0, LW, e, RC, 0); DV(0, LH - e, LW, e, RC, 0); DV(0, 0, e, LH, RC, 0); DV(LW - e, 0, e, LH, RC, 0); banner('REACTOR MELTDOWN IN ' + s + 'S', P.sab ? 'THE CREW HAS TO FIX IT IN TIME' : 'HOLD THE PANEL IN REACTOR', HX('#5a0f18'), HX('#ff8a8a'), GY + 64); if (!P.sab && P.alive) edgeArrow(REACT.x, REACT.y, HX('#ff5a5a'), t); }
      else if (G.lights < 0.5) { banner('LIGHTS ARE OUT', P.sab ? 'THE CREW CANT SEE FAR' : 'FLIP THE SWITCHES IN ELECTRICAL', HX('#3a3410'), HX('#ffd23f'), GY + 64); if (!P.sab && P.alive) edgeArrow(LIGHTS.x, LIGHTS.y, HX('#ffd23f'), t); }
      if (!P.sab && !G.reactor && G.lights > 0.5) P.tasks.forEach(tk => { if (!tk.done) edgeArrow(tk.t.x, tk.t.y, HX('#ffd23f'), t, true); });
      ubtn('map', Math.floor(GX + GW - 30), y0 + 18, 26, 11, 'MAP', HX('#3a4a6a'));
      G.toasts.forEach((ts, i) => { if (ts.age > 2.2 && (Math.floor(ts.age * 30) & 1)) return; wrapT(ts.t, Math.floor((GW - 8) / 4)).forEach((l, k) => PT(l, GX + GW / 2, GY + GH * 0.36 + i * 9 + k * 7, 1, ts.c, INK, 'c')); });
      const B = btns(), r = B.r, nb = nearBody(), nt = nearTask(), emerg = P.alive && !G.emergUsed && Math.hypot(P.x - BUTTON.x, P.y - BUTTON.y) < 16, fix = !P.sab && ((G.reactor && Math.hypot(P.x - REACT.x, P.y - REACT.y) < 16) || (G.lights < 0.5 && Math.hypot(P.x - LIGHTS.x, P.y - LIGHTS.y) < 16));
      const useLab = nb ? 'RPT' : emerg ? 'SOS' : fix ? 'FIX' : 'USE', useOn = !!(nb || emerg || fix || (nt && !P.sab)); circ(Math.floor(B.use[0]), Math.floor(B.use[1]), r, useOn ? (nb ? HX('#c83a3a') : HX('#e8e0c8')) : HX('#2a2e3a'), useOn ? W_ : HX('#5a6070')); PT(useLab, B.use[0] + 1, B.use[1] - 2, 1, useOn ? (nb ? W_ : INK) : HX('#8a90a0'), null, 'c');
      if (P.sab && P.alive) { const kv = nearVictim(), kon = kv && G.killCd <= 0 && G.vent == null; circ(Math.floor(B.kill[0]), Math.floor(B.kill[1]), r, kon ? HX('#c83a3a') : HX('#3a2a30'), kon ? W_ : HX('#6a4a50')); PT(G.killCd > 0 ? String(Math.ceil(G.killCd)) : 'KILL', B.kill[0] + 1, B.kill[1] - 2, 1, kon ? W_ : HX('#a88a90'), null, 'c');
        const von = nearVent() >= 0 || G.vent != null; circ(Math.floor(B.vent[0]), Math.floor(B.vent[1]), r - 2, von ? HX('#4a5a7a') : HX('#2a2e3a'), von ? W_ : HX('#5a6070')); PT('VENT', B.vent[0] + 1, B.vent[1] - 2, 1, von ? W_ : HX('#8a90a0'), null, 'c');
        const son = G.sabCd <= 0 && !G.reactor && G.lights > 0.5; circ(Math.floor(B.sabo[0]), Math.floor(B.sabo[1]), r - 2, son ? HX('#8a3a6a') : HX('#2a2e3a'), son ? W_ : HX('#5a6070')); PT(son ? 'SAB' : String(Math.ceil(G.sabCd) || '-'), B.sabo[0] + 1, B.sabo[1] - 2, 1, son ? W_ : HX('#8a90a0'), null, 'c');
        if (G.saboMenu) { const mx = Math.floor(GX + GW / 2 - 50), my = Math.floor(GY + GH * 0.42); BOX(mx, my, 100, 44, HX('#2a2140'), INK, HX('#3d3260')); PT('SABOTAGE', mx + 50, my + 4, 1, HX('#ff8ac0'), null, 'c'); ubtn('sabL', mx + 6, my + 13, 88, 12, 'CUT THE LIGHTS', HX('#5a4a2a')); ubtn('sabR', mx + 6, my + 28, 88, 12, 'REACTOR MELTDOWN', HX('#8a2a2a')); }
        if (G.vent != null) { const L = ventLinks(G.vent); L.forEach((to, k) => { const V = VENTS[to], a = Math.atan2(V.y - P.y, V.x - P.x), X = Math.floor(P.x - CX + Math.cos(a) * 22), Y = Math.floor(P.y - CY - 4 + Math.sin(a) * 22); circ(X, Y, 6, HX('#4a5a7a'), W_); PT(String(k + 1), X + 1, Y - 2, 1, W_, null, 'c'); panel.push({ id: 'vent' + k, x: X - 8, y: Y - 8, w: 16, h: 16 }); }); PT('IN THE VENT', GX + GW / 2, GY + GH * 0.62, 1, HX('#c8d0e0'), INK, 'c'); } }
      const j = G.joy, [jx, jy] = j ? [j.ox, j.oy] : B.joy; circ(Math.floor(jx), Math.floor(jy), 18, HX('#141a26'), HX('#4a5670')); const kx = j ? clamp(j.x - j.ox, -12, 12) : 0, ky = j ? clamp(j.y - j.oy, -12, 12) : 0; circ(Math.floor(jx + kx), Math.floor(jy + ky), 7, HX('#8a96ac'), HX('#c8d0e0')); }
    const wrapT = (s, n) => { const out = []; let cur = ''; s.split(' ').forEach(w => { if ((cur + ' ' + w).trim().length > n && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }); if (cur) out.push(cur); return out; };
    function drawMeeting(t) { panel.length = 0; const m = G.meeting, X = Math.floor(GX + 3), w = Math.floor(GW - 6); for (let i = 0; i < LW * LH; i++) B32[i] = HX('#1c2236'); let y = Math.floor(GY + 4);
      PT(m.body ? 'DEAD BODY REPORTED' : 'EMERGENCY MEETING', GX + GW / 2, y, 1, m.body ? HX('#ff6a6a') : HX('#ffd23f'), INK, 'c'); y += 9;
      { const s1 = m.body ? COLS[m.body.ci][0] + ' WAS FOUND ' + inP(m.bp) : 'NO BODY. SOMEONE PRESSED THE BUTTON'; PT(s1, GX + GW / 2, y, 1, HX('#e8e4d8'), INK, 'c'); y += 9; }
      const cw = Math.floor((w - 3) / 2); G.crew.forEach((c, k) => { const cx = X + (k % 2) * (cw + 3), cy = y + Math.floor(k / 2) * 17, dead = !c.alive; BOX(cx, cy, cw, 15, dead ? HX('#3a3440') : (m.myVote === c.i ? HX('#ffd23f') : HX('#e8e4d8')), c.i === G.me ? HX('#3ad8d8') : INK); blitC(charSpr(c.ci, 0, dead), cx + 8, cy + 13, false); PT(c.name, cx + 17, cy + 2, 1, dead ? HX('#7a7080') : INK); PT(dead ? 'DEAD' : c.i === G.me ? 'YOU' : c.i === m.by ? 'CALLED IT' : '', cx + 17, cy + 8, 1, dead ? HX('#e0505a') : c.i === G.me ? HX('#1a8a8a') : HX('#8a6a20'));
        if (m.phase === 'reveal') { let n = 0; for (const v in m.votes) if (m.votes[v] === c.i) { const vc = G.crew[v]; RF(cx + cw - 6 - n * 5, cy + 4, 4, 4, HX(COLS[vc.ci][1])); n++; } } else if (m.votedSet && m.votedSet[c.i]) PT('VOTED', cx + cw - 3, cy + 5, 1, HX('#2f9a58'), null, 'r');
        if (!dead && m.phase === 'talk' && me().alive && c.i !== G.me) panel.push({ id: 'vote' + c.i, x: cx, y: cy, w: cw, h: 15 }); });
      y += 4 * 17 + 1; if (m.phase === 'talk') PT(me().alive ? (m.myVote == null ? 'TAP A PLAYER TO VOTE THEM OUT' : m.myVote < 0 ? 'YOU SKIPPED' : 'YOU VOTED ' + G.crew[m.myVote].name) : 'YOU ARE DEAD. YOU CANT VOTE', GX + GW / 2, y, 1, HX('#ffd23f'), INK, 'c'); y += 8; const chatH = Math.floor(GY + GH - 22 - y); BOX(X, y, w, chatH, HX('#e8e4d8'), INK); let ly = y + 3; const maxLines = Math.floor((chatH - 4) / 7); const L = []; const cols = Math.floor((w - 14) / 4); m.lines.slice(0, m.shown).forEach(l => { if (l.c < 0) { wrapT((l.vote ? '' : '* ') + l.s, cols).forEach(s => L.push({ sys: 1, vote: l.vote, s })); return; } const c = G.crew[l.c], pre = c.name + ': '; wrapT(pre + l.s, cols).forEach((s, k) => L.push({ c, s, first: k === 0, pre })); L.push({ gap: 1 }); });
      if (m.say && m.phase === 'talk') { drawSay(m, X, y, w, chatH); } else L.slice(-maxLines).forEach(l => { if (l.gap) { ly += 2; return; } if (l.sys) { PT(l.s, X + (l.vote ? 10 : 4), ly, 1, l.vote ? HX('#3a2a6a') : HX('#6a6478')); ly += 7; return; } if (l.first) { RF(X + 3, ly, 5, 5, HX(COLS[l.c.ci][1])); PT(l.pre.trim(), X + 10, ly, 1, DK(HX(COLS[l.c.ci][1]), 0.5)); PT(l.s.slice(l.pre.length), X + 10 + tw(l.pre), ly, 1, INK); } else PT(l.s, X + 10, ly, 1, INK); ly += 7; });
      const by = Math.floor(GY + GH - 18); if (m.phase === 'talk') { if (me().alive) ubtn('vote-1', X, by, 56, 14, m.myVote === -1 ? 'SKIPPED' : 'SKIP VOTE', HX('#5a6070')); if (me().alive) ubtn('say', X + 60, by, 40, 14, m.said >= 3 ? 'DONE' : m.say ? 'CLOSE' : 'SAY', m.say ? HX('#8a6a2a') : HX('#2f6a9a'), m.said >= 3); PT('ENDS ' + Math.max(0, Math.ceil(m.tEnd - m.t)) + 'S', X + w, by + 5, 1, HX('#c8d0e0'), INK, 'r'); if (!me().alive) PT('GHOSTS CANT VOTE', X, by + 5, 1, HX('#a8b0c0'), INK); }
      else { const out = m.out >= 0 ? G.crew[m.out].name : null; PT(out ? out + ' GOT THE MOST VOTES' : m.tie ? 'TIE VOTE. NO ONE IS EJECTED' : 'MOST SKIPPED. NO ONE IS EJECTED', GX + GW / 2, by + 5, 1, W_, INK, 'c'); } }
    function drawSay(m, X, y, w, h) { BOX(X, y, w, h, HX('#2a2f44'), INK, HX('#3a4060')); const k = m.say.k, iw = w - 8;
      if (!k) { PT('WHAT DO YOU WANT TO SAY?', X + w / 2, y + 4, 1, HX('#ffd23f'), null, 'c'); const opts = [['room', 'I WAS IN ...'], ['with', 'I WAS WITH ...'], ...(m.body ? [['saw', 'I SAW ... NEAR THE BODY']] : []), ['vote', 'VOTE ...'], ['skip', 'LETS SKIP']];
        opts.forEach(([id, lab], i) => ubtn('sayk:' + id, X + 4, y + 13 + i * 15, iw, 13, lab, HX('#3a4a6a'))); PT((3 - m.said) + ' MESSAGES LEFT', X + w / 2, y + 15 + opts.length * 15, 1, HX('#a8b0c0'), null, 'c'); return; }
      if (k === 'room') { PT('WHERE WERE YOU?', X + w / 2, y + 4, 1, HX('#ffd23f'), null, 'c'); const items = ROOMS.map(R => [R.n, R.s]).concat([['HALLS', 'HALLWAY']]), cols = 3, bw = Math.floor((iw - 4) / cols);
        items.forEach(([v, lab], i) => ubtn('sayr:' + v, X + 4 + (i % cols) * (bw + 2), y + 13 + Math.floor(i / cols) * 14, bw, 12, lab, HX('#3a4a6a'))); return; }
      PT(k === 'with' ? 'WHO WERE YOU WITH?' : k === 'saw' ? 'WHO DID YOU SEE?' : 'WHO SHOULD WE VOTE OUT?', X + w / 2, y + 4, 1, HX('#ffd23f'), null, 'c');
      const ppl = G.crew.filter(c => c.alive && c.i !== G.me), bw = Math.floor((iw - 2) / 2); ppl.forEach((c, i) => { const bx = X + 4 + (i % 2) * (bw + 2), byy = y + 13 + Math.floor(i / 2) * 16; ubtn('sayc:' + c.i, bx, byy, bw, 14, c.name, DK(HX(COLS[c.ci][1]), 0.55)); }); }
    function drawEject(t) { const e = G.eject; for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) B32[y * LW + x] = (hs(x + Math.floor(t * 30), y) % 97 === 0) ? HX('#c8d0ff') : HX('#05060c');
      const cy = Math.floor(GY + GH * 0.4); if (e.i >= 0) { const c = G.crew[e.i], x = GX - 20 + (GW + 40) * Math.min(1, e.t / 3); blitC(charSpr(c.ci, Math.floor(e.t * 6) % 3, false), x, cy + Math.sin(e.t * 3) * 4, Math.floor(e.t * 2) & 1); }
      if (e.t > 1) { const txt = e.i < 0 ? 'NO ONE WAS EJECTED.' : (e.i === G.me ? 'YOU WERE' : G.crew[e.i].name + ' WAS') + (e.was ? ' THE SABOTEUR.' : ' NOT THE SABOTEUR.'); wrapT(txt, Math.floor(GW / 8)).forEach((s, k) => PT(s, GX + GW / 2, cy + 24 + k * 14, 2, W_, INK, 'c')); if (e.i >= 0 && !e.was) PT('1 SABOTEUR REMAINS', GX + GW / 2, cy + 56, 1, HX('#a8b0c0'), null, 'c'); } }
    function drawTitle(t) { for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) B32[y * LW + x] = (hs(x, y + Math.floor(t * 10)) % 131 === 0) ? HX('#c8d0ff') : HX('#0a0c18'); panel.length = 0; const cx = GX + GW / 2, ty = Math.floor(GY + GH * 0.12);
      PT('SUSPECTS', cx, ty, 3, HX('#ff5a5a'), INK, 'c'); PT('ONE OF US IS NOT WHAT THEY SEEM', cx, ty + 20, 1, HX('#c8d0e0'), null, 'c');
      for (let i = 0; i < 8; i++) blitC(charSpr(i, Math.floor(t * 4 + i) % 3, false), GX + GW / 2 - 56 + i * 16, ty + 48 + Math.sin(t * 2 + i) * 2, false);
      const bw = 110, bx = Math.floor(cx - bw / 2); ubtn('play', bx, ty + 66, bw, 16, 'PLAY  (RANDOM ROLE)', HX('#2f9a58')); ubtn('crew', bx, ty + 86, bw, 14, 'PLAY AS CREW', HX('#3a5a9a')); ubtn('sab', bx, ty + 104, bw, 14, 'PLAY AS SABOTEUR', HX('#9a2a3a'));
      ['CREW: DO TASKS, REPORT BODIES, VOTE', 'OUT THE SABOTEUR. SABOTEUR: KILL,', 'VENT, SABOTAGE AND LIE YOUR WAY OUT.'].forEach((s, i) => PT(s, cx, ty + 128 + i * 8, 1, HX('#8a90a8'), null, 'c')); }
    function drawIntro(t) { for (let i = 0; i < LW * LH; i++) B32[i] = HX('#05060c'); const P = me(), cx = GX + GW / 2, cy = Math.floor(GY + GH * 0.3); PT(P.sab ? 'SABOTEUR' : 'CREWMATE', cx, cy, 3, P.sab ? HX('#ff3a3a') : HX('#3ad8d8'), INK, 'c'); PT(P.sab ? 'KILL THE CREW WITHOUT GETTING CAUGHT' : 'THERE IS 1 SABOTEUR AMONG YOU', cx, cy + 22, 1, W_, null, 'c'); PT('YOU ARE CYAN', cx, cy + 32, 1, HX('#7dfaff'), null, 'c');
      const show = P.sab ? [P] : G.crew; show.forEach((c, k) => blitC(charSpr(c.ci, 0, false), cx - (show.length - 1) * 8 + k * 16, cy + 56, false)); }
    function drawEnd(t) { for (let i = 0; i < LW * LH; i++) B32[i] = HX('#05060c'); panel.length = 0; const e = G.end, won = (e.winner === 'crew') === (G.role === 'crew'), cx = GX + GW / 2, cy = Math.floor(GY + GH * 0.22);
      PT(won ? 'VICTORY' : 'DEFEAT', cx, cy, 3, won ? HX('#3ad8ff') : HX('#ff3a3a'), INK, 'c'); wrapT(e.why, 36).forEach((s, i) => PT(s, cx, cy + 22 + i * 8, 1, W_, null, 'c')); const S = G.crew[G.sab]; PT('THE SABOTEUR WAS ' + S.name, cx, cy + 44, 1, HX('#ff8a8a'), null, 'c'); blitC(charSpr(S.ci, 0, !S.alive), cx, cy + 70, false);
      const bw = 110, bx = Math.floor(cx - bw / 2); ubtn('play', bx, cy + 86, bw, 16, 'PLAY AGAIN', HX('#2f9a58')); ubtn('crew', bx, cy + 106, bw, 14, 'PLAY AS CREW', HX('#3a5a9a')); ubtn('sab', bx, cy + 124, bw, 14, 'PLAY AS SABOTEUR', HX('#9a2a3a')); }

    return Object.assign({
      sk, hold: true, title: 'Suspects', how: 'Do your tasks and find the saboteur, or be the saboteur.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      geom() { PSZ = Math.max(1.5, Math.min((this.w || 332) / 166, (this.h || 600) / 290)); GX = (this.ox || 0) / PSZ; GY = (this.oy || 0) / PSZ; GW = (this.w || 332) / PSZ; GH = (this.h || 600) / PSZ; },
      layout() { this.geom(); }, reset() { this.geom(); G.mode = 'title'; this.state = 'ready'; }, enter() { this.geom(); },
      act(id) { if (id === 'play' || id === 'crew' || id === 'sab') { newGame(id === 'play' ? null : id); this.state = 'run'; try { JING('start'); } catch (_) {} return; }
        if (id.startsWith('vote')) { const m = G.meeting; if (!m || m.phase !== 'talk') return; m.myVote = +id.slice(4); sfx(500, 0.06, 0.04, 'square'); m.votedSet = m.votedSet || {}; m.votedSet[G.me] = 1; m.say = null; m.t = Math.max(m.t, m.tEnd - 6); return; }
        if (id === 'say') { const m = G.meeting; if (m && m.phase === 'talk') m.say = m.say ? null : { k: null }; return; } if (id === 'sayx') { if (G.meeting) G.meeting.say = null; return; }
        if (id.startsWith('sayk:')) { const m = G.meeting, k = id.slice(5); if (k === 'skip') playerSay('skip'); else m.say = { k }; return; } if (id.startsWith('sayr:')) { playerSay('room', id.slice(5)); return; } if (id.startsWith('sayc:')) { const m = G.meeting; playerSay(m.say.k, +id.slice(5)); return; }
        if (id === 'map') { G.mapOpen = !G.mapOpen; sfx(520, 0.04, 0.03, 'triangle'); return; }
        if (id === 'sabL') { sabotage('lights'); G.saboMenu = false; } else if (id === 'sabR') { sabotage('reactor'); G.saboMenu = false; } else if (id.startsWith('vent')) ventMove(+id.slice(4)); },
      bind(cv) { this.cv = cv; cv.addEventListener('contextmenu', e => e.preventDefault());
        const low = e => { const p = ptrPos(cv, e); return [(p[0] + this.ox) / PSZ, (p[1] + this.oy) / PSZ]; };
        cv.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') G.touch = true; this.geom(); try { cv.setPointerCapture(e.pointerId); } catch (_) {} const q = low(e);
          for (const b of panel) if (!b.dis && q[0] >= b.x && q[1] >= b.y && q[0] < b.x + b.w && q[1] < b.y + b.h) { this.act(b.id); return; }
          if (G.mapOpen) { G.mapOpen = false; return; }
          if (G.mode === 'intro') { G.introT = 9; return; } if (G.mode === 'eject') { if (G.eject.t > 1.5) G.eject.t = 9; return; } if (G.mode !== 'play') return;
          if (G.task) { taskPtr('down', q); G.taskPtr = e.pointerId; return; }
          const B = btns(), hit = k => Math.hypot(q[0] - B[k][0], q[1] - B[k][1]) < B.r + 4; const P = me();
          if (hit('use')) { useAct(); return; } if (P.sab && hit('kill')) { killAct(); return; } if (P.sab && hit('vent')) { ventAct(); return; } if (P.sab && hit('sabo')) { if (G.sabCd <= 0 && !G.reactor && G.lights > 0.5) G.saboMenu = !G.saboMenu; return; }
          if (G.saboMenu) { G.saboMenu = false; } G.joy = { id: e.pointerId, ox: q[0], oy: q[1], x: q[0], y: q[1] }; });
        cv.addEventListener('pointermove', e => { const q = low(e); if (G.task && G.taskPtr === e.pointerId) taskPtr('move', q); else if (G.joy && G.joy.id === e.pointerId) { G.joy.x = q[0]; G.joy.y = q[1]; } });
        ['pointerup', 'pointercancel'].forEach(tp => cv.addEventListener(tp, e => { const q = low(e); if (G.task && G.taskPtr === e.pointerId) { taskPtr('up', q); G.taskPtr = null; } if (G.joy && G.joy.id === e.pointerId) G.joy = null; }));
        this.__g = G; this.__new = r => newGame(r); this.__meet = (b) => callMeeting(G.crew[0], b); this.__tally = () => tallyVotes(); },
      key(e) { const d = e.type === 'keydown', c = e.code, m = { KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd' }[c];
        if (G.mode === 'title' || G.mode === 'end') { if (d && (c === 'Enter' || c === 'Space')) { this.act('play'); return true; } return false; }
        if (G.mode === 'intro') { if (d) G.introT = 9; return true; }
        if (m) { G.keys[m] = d; if (d && G.vent != null && (c === 'ArrowLeft' || c === 'ArrowRight')) ventMove(c === 'ArrowLeft' ? 0 : 1); return true; } if (!d || e.repeat) return false;
        if (G.mode === 'meeting' && /^Digit[0-9]$/.test(c)) { const n = +c.slice(5); this.act('vote' + (n === 0 ? -1 : n - 1)); return true; }
        if (G.mode !== 'play') return false; if (c === 'KeyM' || c === 'Tab') { G.mapOpen = !G.mapOpen; return true; } if (c === 'KeyE' || c === 'Space') { if (G.task) G.task = null; else useAct(); return true; } if (c === 'KeyR') { const b = nearBody(); if (b) callMeeting(me(), b); return true; } if (c === 'KeyQ') { killAct(); return true; } if (c === 'KeyV') { ventAct(); return true; } if (c === 'KeyX') { if (me().sab && G.sabCd <= 0) G.saboMenu = !G.saboMenu; return true; } if (/^Digit[12]$/.test(c) && G.vent != null) { ventMove(+c.slice(5) - 1); return true; } return false; },
      tick(dt) { this.decay(dt); G.t2 = (G.t2 || 0) + dt;
        if (G.mode === 'intro') { G.introT += dt; if (G.introT > 3) G.mode = 'play'; }
        else if (G.mode === 'play') { const n = Math.ceil(dt / (1 / 60)); for (let i = 0; i < n && G.mode === 'play'; i++) step(dt / n); const P = me(), tx = P.x - (GX + GW / 2), ty = P.y - (GY + GH * 0.48); if (G.camInit) { G.camx = tx; G.camy = ty; G.camInit = false; } G.camx += (tx - G.camx) * Math.min(1, dt * 8); G.camy += (ty - G.camy) * Math.min(1, dt * 8); }
        else if (G.mode === 'meeting') { const m = G.meeting; m.t += dt; if (m.phase === 'talk') { m.revT += dt; if (m.revT >= 1.1 && m.shown < m.lines.length) { m.shown++; m.revT = 0; } m.votedSet = m.votedSet || {}; G.crew.forEach(c => { if (c.bot && c.alive && m.t > 6 + (c.i * 1.7) % 10) m.votedSet[c.i] = 1; }); if (m.t > m.tEnd || (!me().alive && m.shown >= m.lines.length && m.t > m.lines.length * 1.1 + 4)) tallyVotes(); } else if (m.phase === 'reveal' && m.t > 3.2) finishMeeting(); }
        else if (G.mode === 'eject') { G.eject.t += dt; if (G.eject.t > 4.6) { checkWin(); if (!G.end) { gather(); G.mode = 'play'; } } }
        else if (G.mode === 'end') G.end.t += dt;
        this.state = G.mode === 'title' ? 'ready' : 'run'; },
      draw() { const c = this.ctx; this.geom(); if (!this.W || !this.H) return; ensureBuf(this.W, this.H, PSZ); const t = G.t2 || 0;
        if (G.mode === 'title') drawTitle(t); else if (G.mode === 'intro') drawIntro(t); else if (G.mode === 'meeting') drawMeeting(t); else if (G.mode === 'eject') drawEject(t); else if (G.mode === 'end') drawEnd(t);
        else { panel.length = 0; CX = Math.round(G.camx); CY = Math.round(G.camy); drawShip(t); drawHUD(t); if (G.task) drawTask(); else if (G.mapOpen) drawMap(t); }
        lx.putImageData(img, 0, 0); c.save(); c.imageSmoothingEnabled = false; c.drawImage(lc, -this.ox, -this.oy, LW * PSZ, LH * PSZ); c.restore(); }
    }, MIX);
  }

