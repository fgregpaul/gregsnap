  /* ===== Pop Defense: pixel-art balloon tower defense ===== */
  function makeTD(sk) {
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


    /* ---------- maps ---------- */
    const MW = 160, MH = 200;
    const MAPS = [
      { name: 'MEADOW', diff: 'EASY', grass: ['#5fbf4a', '#4fa83e', '#76d45a'], path: ['#d8b07a', '#b8905a', '#f0cc96'], deco: 'tree', pts: [[-12, 30], [130, 30], [130, 82], [30, 82], [30, 132], [130, 132], [130, 176], [78, 176], [78, 212]] },
      { name: 'CANYON', diff: 'MEDIUM', grass: ['#e0b46a', '#cc9c54', '#f0c880'], path: ['#9a6a3e', '#7a5030', '#b8844e'], deco: 'cactus', pts: [[-12, 100], [36, 100], [36, 22], [84, 22], [84, 170], [126, 170], [126, 62], [172, 62]] },
      { name: 'FROST RING', diff: 'HARD', grass: ['#e8f2ff', '#cfe0f4', '#ffffff'], path: ['#7aa8d8', '#5a88b8', '#9ac8f0'], deco: 'pine', pts: [[80, -12], [80, 36], [138, 36], [138, 164], [22, 164], [22, 60], [58, 60], [58, 128], [104, 128], [104, 90], [80, 90]] }
    ];
    MAPS.forEach(m => { const P = m.pts, seg = []; let L = 0; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push([L, l]); L += l; } m.seg = seg; m.len = L; });
    const posAt = (m, d) => { const P = m.pts; d = clamp(d, 0, m.len); for (let i = 0; i < m.seg.length; i++) { const [s, l] = m.seg[i]; if (d <= s + l || i === m.seg.length - 1) { const t = (d - s) / l; return [P[i][0] + (P[i + 1][0] - P[i][0]) * t, P[i][1] + (P[i + 1][1] - P[i][1]) * t, Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0])]; } } return [P[0][0], P[0][1], 0]; };
    const distToPath = (m, x, y) => { let best = 1e9; const P = m.pts; for (let i = 1; i < P.length; i++) { const ax = P[i - 1][0], ay = P[i - 1][1], dx = P[i][0] - ax, dy = P[i][1] - ay, l2 = dx * dx + dy * dy; let t = ((x - ax) * dx + (y - ay) * dy) / l2; t = clamp(t, 0, 1); best = Math.min(best, Math.hypot(ax + dx * t - x, ay + dy * t - y)); } return best; };
    const MAPBUF = {};
    function mapBuf(mi) { if (MAPBUF[mi]) return MAPBUF[mi]; const m = MAPS[mi], b = new Uint32Array(MW * MH), g = m.grass.map(HX), p = m.path.map(HX), dk = DK(g[1], 0.75);
      for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const h = hs(x >> 1, y >> 1), d = distToPath(m, x + 0.5, y + 0.5); let c = (h & 7) === 0 ? g[2] : (h & 7) === 1 ? g[1] : g[0];
        if (m.deco !== 'pine' && (hs(x, y) % 41) === 0) c = g[1]; if (d < 7.5) c = d < 6 ? ((hs(x, y) & 15) === 0 ? p[2] : (hs(x >> 1, y) & 7) === 0 ? p[1] : p[0]) : p[1]; else if (d < 9) c = dk; b[y * MW + x] = c; }
      const R = mulberry(mi * 77 + 3), put = (x, y, c) => { if (x >= 0 && y >= 0 && x < MW && y < MH) b[y * MW + x] = c; };
      for (let k = 0; k < 26; k++) { const x = Math.floor(R() * MW), y = Math.floor(R() * MH); if (distToPath(m, x, y) < 16) continue; if (m.deco === 'tree') { for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (i * i + j * j <= 16) put(x + i, y + j, j < -1 && i < 0 ? HX('#5fc05a') : HX('#2f8a3a')); put(x + 2, y + 5, HX('#6a4428')); }
        else if (m.deco === 'cactus') { for (let j = -6; j <= 0; j++) { put(x, y + j, HX('#3f9a4a')); put(x + 1, y + j, HX('#5fba5a')); } put(x - 2, y - 3, HX('#3f9a4a')); put(x - 2, y - 4, HX('#3f9a4a')); put(x - 1, y - 2, HX('#3f9a4a')); put(x + 3, y - 4, HX('#3f9a4a')); put(x + 2, y - 3, HX('#3f9a4a')); }
        else { for (let j = 0; j < 9; j++) { const w = Math.floor(j / 2); for (let i = -w; i <= w; i++) put(x + i, y - 9 + j, j < 2 ? HX('#ffffff') : HX('#2f6a5a')); } put(x, y, HX('#5a3a2a')); } }
      for (let k = 0; k < 10; k++) { const x = Math.floor(R() * MW), y = Math.floor(R() * MH); if (distToPath(m, x, y) < 12) continue; put(x, y, HX('#9aa0a8')); put(x + 1, y, HX('#c8ccd4')); put(x, y + 1, HX('#6a7078')); put(x + 1, y + 1, HX('#9aa0a8')); }
      return (MAPBUF[mi] = b); }

    /* ---------- balloons ---------- */
    const BT = {
      red: { c: '#e83a3a', s: 1.0, r: 4, kids: [], rbe: 1 }, blue: { c: '#3a8aff', s: 1.4, r: 4, kids: ['red'], rbe: 2 }, green: { c: '#3ac84a', s: 1.8, r: 4, kids: ['blue'], rbe: 3 },
      yellow: { c: '#ffd23a', s: 3.2, r: 4, kids: ['green'], rbe: 4 }, pink: { c: '#ff7ac8', s: 3.5, r: 4, kids: ['yellow'], rbe: 5 },
      black: { c: '#2a2a32', s: 1.8, r: 3, kids: ['pink', 'pink'], imm: { exp: 1 }, rbe: 11 }, white: { c: '#f4f4f8', s: 2.0, r: 3, kids: ['pink', 'pink'], imm: { cold: 1 }, rbe: 11 },
      lead: { c: '#7a8090', s: 1.0, r: 4, kids: ['black', 'black'], imm: { sharp: 1 }, rbe: 23 }, zebra: { c: '#f4f4f8', c2: '#2a2a32', s: 1.8, r: 4, kids: ['black', 'white'], imm: { exp: 1, cold: 1 }, rbe: 23 },
      rainbow: { c: '#ff5a5a', s: 2.2, r: 5, kids: ['zebra', 'zebra'], rbe: 47, rain: 1 }, ceramic: { c: '#b8703a', c2: '#7a4420', s: 2.5, r: 5, hp: 10, kids: ['rainbow', 'rainbow'], rbe: 104 },
      blimp: { c: '#4a7ad8', s: 1.0, r: 11, hp: 160, kids: ['ceramic', 'ceramic', 'ceramic', 'ceramic'], rbe: 576, big: 1 }, titan: { c: '#c83a4a', s: 0.45, r: 15, hp: 700, kids: ['blimp', 'blimp'], rbe: 1852, big: 2 }
    };
    Object.values(BT).forEach(b => { b.C = HX(b.c); b.CD = DK(b.C, 0.62); b.CH = BL(b.C, HX('#ffffff'), 0.55); if (b.c2) b.C2 = HX(b.c2); });
    const ROUNDS = (() => { const R = []; for (let r = 1; r <= 40; r++) { const g = []; const add = (t, n, sp, at) => g.push({ t, n, sp, at: at || 0 });
        if (r <= 2) add('red', 14 + r * 6, 0.85);
        else if (r <= 5) { add('red', 15 + r * 2, 0.55); add('blue', r * 4 - 6, 0.7, 4); }
        else if (r <= 9) { add('blue', 10 + r * 2, 0.45); add('green', r * 2 - 6, 0.6, 3); if (r >= 8) add('red', 30, 0.18, 8); }
        else if (r <= 14) { add('green', 14 + r, 0.4); add('yellow', r - 6, 0.7, 4); if (r >= 12) add('black', r - 9, 0.9, 7); if (r >= 13) add('blue', 40, 0.12, 2); }
        else if (r <= 19) { add('yellow', 10 + r, 0.4); add('pink', r - 10, 0.5, 3); add('white', Math.floor((r - 12) / 2), 1, 6); add('black', r - 12, 0.7, 9); if (r >= 17) add('lead', r - 15, 1.4, 5); if (r === 19) add('zebra', 4, 1, 10); }
        else if (r === 20) { add('pink', 40, 0.25); add('black', 12, 0.5, 4); add('white', 8, 0.6, 8); }
        else if (r <= 29) { add('pink', 20 + r, 0.25); add('zebra', r - 17, 0.6, 3); add('lead', Math.floor(r / 4), 1.1, 6); if (r >= 22) add('rainbow', r - 19, 0.8, 8); if (r >= 25) add('ceramic', r - 23, 1, 12); if (r === 28) add('blimp', 1, 1, 16); }
        else if (r === 30) { add('ceramic', 12, 0.6); add('blimp', 1, 3, 9); }
        else if (r < 40) { add('rainbow', 10 + r - 30, 0.45); add('ceramic', (r - 28) * 2, 0.5, 4); add('lead', 10, 0.4, 2); if (r >= 34) add('blimp', Math.floor((r - 32) / 2), 3, 10); }
        else { add('ceramic', 20, 0.3); add('blimp', 3, 2.5, 4); add('titan', 1, 1, 14); }
        R.push(g); } return R; })();
    const freeplay = r => { const g = [], k = r - 40; g.push({ t: 'ceramic', n: 20 + k * 4, sp: 0.25, at: 0 }); g.push({ t: 'blimp', n: 2 + k, sp: 1.6, at: 4 }); if (k % 3 === 2) g.push({ t: 'titan', n: 1 + Math.floor(k / 6), sp: 4, at: 10 }); return g; };

    /* ---------- towers ---------- */
    const TW = {
      dart: { name: 'DART THROWER', cost: 200, col: '#c8783a', range: 36, rate: 0.75, pierce: 2, dmg: 1, spd: 170, type: 'sharp', count: 1, spread: 0.2, life: 0.5,
        A: [['SHARP SHOTS', 140, s => s.pierce += 2], ['RAZOR DARTS', 260, s => s.pierce += 4], ['TRIPLE SHOT', 420, s => s.count = 3]], B: [['QUICK SHOTS', 100, s => s.rate *= 0.8], ['LONG RANGE', 120, s => s.range += 12], ['CROSSBOW', 600, s => { s.dmg += 2; s.pierce += 2; s.spd += 80; s.type = 'normal'; }]] },
      tack: { name: 'TACK SHOOTER', cost: 280, col: '#d8486a', range: 23, rate: 1.05, pierce: 1, dmg: 1, spd: 120, type: 'sharp', count: 8, life: 0.2, radial: 1,
        A: [['MORE TACKS', 150, s => s.count = 12], ['BLADE SHOOTER', 480, s => { s.pierce += 3; s.dmg += 1; }], ['RING OF FIRE', 1800, s => { s.ring = 1; s.type = 'fire'; s.dmg = 2; }]], B: [['FASTER', 180, s => s.rate *= 0.75], ['EVEN FASTER', 280, s => s.rate *= 0.75], ['OVERDRIVE', 1000, s => s.rate *= 0.5]] },
      bomb: { name: 'BOMB CANNON', cost: 520, col: '#3a3a48', range: 36, rate: 1.5, pierce: 1, dmg: 1, spd: 130, type: 'exp', count: 1, life: 0.6, blast: 12, hits: 14,
        A: [['BIGGER BOMBS', 320, s => { s.blast = 17; s.hits = 26; }], ['HEAVY BOMBS', 650, s => s.dmg = 2], ['BLIMP BUSTER', 2000, s => s.bigx = 8]], B: [['LONG RANGE', 200, s => s.range += 14], ['FAST RELOAD', 380, s => s.rate *= 0.7], ['CLUSTER BOMBS', 950, s => s.cluster = 6]] },
      ice: { name: 'ICE TOWER', cost: 380, col: '#7ad0ff', range: 22, rate: 2.2, type: 'cold', freeze: 1.2, pulse: 1,
        A: [['LONGER FREEZE', 120, s => s.freeze = 1.8], ['PERMAFROST', 320, s => s.perma = 1], ['SNAP FREEZE', 1300, s => { s.snap = 1; }]], B: [['WIDER FREEZE', 160, s => s.range += 9], ['QUICK FREEZE', 320, s => s.rate *= 0.6], ['ARCTIC WIND', 1100, s => s.aura = 1]] },
      sniper: { name: 'SNIPER', cost: 350, col: '#5a7a3a', range: 999, rate: 1.6, dmg: 2, type: 'sharp', hitscan: 1,
        A: [['FULL METAL', 320, s => { s.type = 'normal'; s.dmg = 4; }], ['LARGE CALIBRE', 750, s => s.dmg = 7], ['BLIMP CRIPPLER', 2600, s => { s.dmg = 30; }]], B: [['FAST FIRING', 420, s => s.rate *= 0.7], ['SEMI-AUTO', 1300, s => s.rate *= 0.4], ['FULL AUTO', 3200, s => s.rate *= 0.35]] },
      super: { name: 'SUPER TOWER', cost: 2500, col: '#3a5ad8', range: 44, rate: 0.07, pierce: 1, dmg: 1, spd: 230, type: 'sharp', count: 1, spread: 0.08, life: 0.4,
        A: [['LASER BLASTS', 2300, s => { s.type = 'energy'; s.pierce = 2; }], ['PLASMA', 4200, s => { s.pierce = 4; s.dmg = 2; }], ['SUN AVATAR', 18000, s => { s.count = 3; s.dmg = 3; s.sun = 1; }]], B: [['SUPER RANGE', 1200, s => s.range += 14], ['ULTRA VISION', 2000, s => { s.range += 10; s.rate *= 0.8; }], ['DARK BLADES', 6000, s => { s.dmg += 3; s.pierce += 2; }]] }
    };
    const TKEYS = ['dart', 'tack', 'bomb', 'ice', 'sniper', 'super'];
    const statsOf = tw => { const D = TW[tw.k], s = Object.assign({}, D); delete s.A; delete s.B; for (let i = 0; i < tw.a; i++) D.A[i][2](s); for (let i = 0; i < tw.b; i++) D.B[i][2](s); return s; };

    /* ---------- state ---------- */
    const SAVE_K = 'gregsnap_pop_v1'; let BEST = {}; try { BEST = JSON.parse(localStorage.getItem(SAVE_K) || '{}') || {}; } catch (_) {}
    const G = { mode: 'menu', t: 0, mi: 0, round: 0, lives: 100, cash: 650, bl: [], tw: [], pr: [], fx: [], spawn: [], active: false, speed: 1, auto: false, sel: null, place: null, ghost: null, pops: 0, toasts: [], over: false, won: false, idc: 1, hover: null };
    const toast = (t, c) => { G.toasts.push({ t, c: c || HX('#ffffff'), age: 0 }); if (G.toasts.length > 3) G.toasts.shift(); };
    function newGame(mi) { G.mi = mi; G.round = 0; G.lives = 150; G.cash = 650; G.bl = []; G.tw = []; G.pr = []; G.fx = []; G.spawn = []; G.active = false; G.sel = null; G.place = null; G.pops = 0; G.over = false; G.won = false; G.mode = 'play'; G.toasts = []; toast('PLACE TOWERS, THEN PRESS GO', HX('#ffe14d')); }
    function startRound() { if (G.active || G.over) return; G.round++; const waves = G.round <= 40 ? ROUNDS[G.round - 1] : freeplay(G.round); G.spawn = []; waves.forEach(w => { for (let i = 0; i < w.n; i++) G.spawn.push({ t: w.t, at: w.at + i * w.sp }); }); G.spawn.sort((a, b) => a.at - b.at); G.rt = 0; G.active = true; try { JING('start'); } catch (_) {} if (waves.some(w => w.t === 'blimp' || w.t === 'titan')) toast(waves.some(w => w.t === 'titan') ? 'A TITAN IS COMING!' : 'BLIMP INCOMING!', HX('#ff7a5a')); }
    const mkB = (t, d) => ({ t, d, hp: BT[t].hp || 1, id: G.idc++, frz: 0, slow: 0, slowT: 0, glow: 0 });
    function popB(b, dmg, type, tw, bigx) { const T = BT[b.t]; if (b.dead) return 0;
      if (T.imm && T.imm[type] && !(type === 'cold' && tw && tw.snapWhite)) { if (type === 'sharp' && Math.random() < 0.3) G.fx.push({ k: 'ting', x: b.x, y: b.y, t: 0 }); return -1; }
      if (b.frz > 0 && type === 'sharp' && !T.big && Math.random() < 0) return -1;
      if (T.big && bigx) dmg *= bigx; b.hp -= dmg; b.glow = 0.08; if (b.hp > 0) return 1;
      b.dead = true; let over = -b.hp; G.cash += 1; G.pops++; if (tw) tw.pops++; sfx(T.big ? 90 : 620 + Math.random() * 300, T.big ? 0.4 : 0.03, T.big ? 0.09 : 0.03, T.big ? 'sawtooth' : 'square');
      G.fx.push({ k: T.big ? 'boom' : 'pop', x: b.x, y: b.y, c: T.C, t: 0, r: T.r });
      T.kids.forEach((k, i) => { const c = mkB(k, b.d - i * 3); c.frz = 0; c.slow = b.slow; c.slowT = b.slowT; c.x = b.x; c.y = b.y; G.bl.push(c); if (over > 0 && i === 0) { const o = over; over = 0; popB(c, o, type, tw, 0); } });
      return 1; }
    function shoot(tw, s, tg) { const tx = tw.x, ty = tw.y; tw.fire = 0.12;
      if (s.hitscan) { tw.ang = Math.atan2(tg.y - ty, tg.x - tx); G.fx.push({ k: 'shot', x: tx, y: ty, x2: tg.x, y2: tg.y, t: 0 }); popB(tg, s.dmg, s.type, tw, s.dmg >= 30 ? 2 : 0); sfx(180, 0.06, 0.04, 'square'); return; }
      if (s.pulse) { let n = 0; for (const b of G.bl) { if (b.dead || BT[b.t].big && !s.aura) continue; if (Math.hypot(b.x - tx, b.y - ty) > s.range + BT[b.t].r) continue; const T = BT[b.t]; if (T.imm && T.imm.cold && !s.snap) continue; if (!T.big && !(b.frz > 0) && !(b.thaw > 0)) { b.frz = s.freeze; if (s.perma) { b.slow = 0.5; b.slowT = 3; } } if (s.snap) popB(b, 1, 'cold', Object.assign(tw, { snapWhite: 1 }), 0); n++; } if (n) { G.fx.push({ k: 'ring', x: tx, y: ty, r: s.range, t: 0, c: HX('#bfe8ff') }); sfx(900, 0.12, 0.03, 'sine'); } return; }
      if (s.ring) { G.fx.push({ k: 'ring', x: tx, y: ty, r: s.range, t: 0, c: HX('#ff8a2a') }); for (const b of G.bl) if (!b.dead && Math.hypot(b.x - tx, b.y - ty) < s.range + BT[b.t].r) popB(b, s.dmg, 'fire', tw, 0); sfx(160, 0.15, 0.05, 'sawtooth'); return; }
      let ax = tg.x, ay = tg.y; if (!s.radial && tg.frz <= 0) { const T = BT[tg.t], v = 40 * T.s * (tg.slowT > 0 ? tg.slow : 1) * (tg.aura ? 0.4 : 1); let tt = Math.hypot(ax - tx, ay - ty) / s.spd; for (let k = 0; k < 2; k++) { const p = posAt(MAPS[G.mi], tg.d + v * tt); ax = p[0]; ay = p[1]; tt = Math.hypot(ax - tx, ay - ty) / s.spd; } }
      const base = Math.atan2(ay - ty, ax - tx); tw.ang = base;
      for (let i = 0; i < s.count; i++) { const a = s.radial ? i / s.count * TAU : base + (i - (s.count - 1) / 2) * (s.spread || 0); G.pr.push({ x: tx, y: ty, vx: Math.cos(a) * s.spd, vy: Math.sin(a) * s.spd, l: s.life, p: s.pierce, dmg: s.dmg, type: s.type, tw, hit: new Set(), blast: s.blast, hits: s.hits, bigx: s.bigx, cluster: s.cluster, kind: tw.k, sun: s.sun }); }
      sfx(tw.k === 'bomb' ? 120 : tw.k === 'super' ? 1200 : 420, 0.04, 0.025, 'square'); }
    function explode(p, x, y, r) { G.fx.push({ k: 'boom', x, y, t: 0, r: r * 0.8 }); let n = 0; for (const b of G.bl) { if (b.dead) continue; if (Math.hypot(b.x - x, b.y - y) < r + BT[b.t].r) { popB(b, p.dmg, 'exp', p.tw, p.bigx); if (++n >= p.hits) break; } } sfx(80, 0.18, 0.06, 'square'); }
    function target(tw, s) { let best = null, bv = -1e9; const mode = tw.tm || 0; for (const b of G.bl) { if (b.dead) continue; const d = Math.hypot(b.x - tw.x, b.y - tw.y); if (d > s.range + BT[b.t].r) continue; const v = mode === 0 ? b.d : mode === 1 ? -b.d : mode === 2 ? BT[b.t].rbe * 1000 + b.d : -d; if (v > bv) { bv = v; best = b; } } return best; }
    function step(dt) { const m = MAPS[G.mi];
      if (G.active) { G.rt += dt; while (G.spawn.length && G.spawn[0].at <= G.rt) { const s = G.spawn.shift(); const b = mkB(s.t, 0); G.bl.push(b); } }
      for (const b of G.bl) { if (b.dead) continue; const T = BT[b.t]; b.glow = Math.max(0, b.glow - dt); if (b.frz > 0) { b.frz -= dt; if (b.frz <= 0) b.thaw = 0.8; } else { b.thaw = Math.max(0, (b.thaw || 0) - dt); b.slowT = Math.max(0, b.slowT - dt); let sp = 40 * T.s * (b.slowT > 0 ? b.slow : 1); if (b.aura) sp *= 0.4; b.d += sp * dt; } b.aura = 0; const p = posAt(m, b.d); b.x = p[0]; b.y = p[1]; b.a = p[2];
        if (b.d >= m.len) { b.dead = true; b.leak = true; G.lives -= T.rbe; sfx(110, 0.2, 0.06, 'sawtooth'); G.fx.push({ k: 'leak', t: 0 }); } }
      for (const tw of G.tw) { const s = statsOf(tw); tw.cd -= dt; tw.fire = Math.max(0, (tw.fire || 0) - dt); if (s.aura) for (const b of G.bl) if (!b.dead && Math.hypot(b.x - tw.x, b.y - tw.y) < s.range + 4) b.aura = 1;
        if (tw.cd <= 0) { if (s.pulse || s.ring) { if (G.bl.some(b => !b.dead && Math.hypot(b.x - tw.x, b.y - tw.y) < s.range + BT[b.t].r)) { shoot(tw, s, null); tw.cd = s.rate; } } else { const tg = target(tw, s); if (tg) { shoot(tw, s, tg); tw.cd = s.rate; } } } }
      for (const p of G.pr) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.l <= 0 || p.x < -10 || p.y < -10 || p.x > MW + 10 || p.y > MH + 10) { if (p.blast && p.l <= 0) explode(p, p.x, p.y, p.blast); p.dead = true; continue; }
        for (const b of G.bl) { if (b.dead || p.hit.has(b.id)) continue; const r = BT[b.t].r + (p.blast ? 2 : 1.5); if (Math.abs(b.x - p.x) > r || Math.abs(b.y - p.y) > r) continue; if (Math.hypot(b.x - p.x, b.y - p.y) > r) continue;
          p.hit.add(b.id); if (p.blast) { explode(p, p.x, p.y, p.blast); if (p.cluster) for (let k = 0; k < p.cluster; k++) { const a = k / p.cluster * TAU; explode(p, p.x + Math.cos(a) * 12, p.y + Math.sin(a) * 12, p.blast * 0.6); } p.dead = true; break; }
          const res = popB(b, p.dmg, p.type, p.tw, 0); if (res === -1) { p.dead = true; break; } if (--p.p <= 0) { p.dead = true; break; } } }
      G.pr = G.pr.filter(p => !p.dead); G.bl = G.bl.filter(b => !b.dead);
      for (const f of G.fx) f.t += dt; G.fx = G.fx.filter(f => f.t < (f.k === 'boom' ? 0.35 : f.k === 'ring' ? 0.3 : f.k === 'leak' ? 0.4 : 0.25));
      if (G.lives <= 0 && !G.over) { G.lives = 0; G.over = true; G.active = false; G.spawn = []; try { JING('over'); } catch (_) {} saveBest(); }
      if (G.active && !G.spawn.length && !G.bl.length) { G.active = false; const bonus = 110 + G.round * 9; G.cash += bonus; toast('ROUND ' + G.round + ' CLEAR  +$' + bonus, HX('#7dffa0')); saveBest(); if (G.round === 40 && !G.won) { G.won = true; toast('VICTORY! FREEPLAY UNLOCKED', HX('#ffe14d')); try { JING('win'); } catch (_) {} } else if (G.auto) setTimeout(() => { if (G.mode === 'play' && !G.active && !G.over) startRound(); }, 700); } }
    function saveBest() { const k = MAPS[G.mi].name, r = G.over ? G.round - 1 : G.round; if (!BEST[k] || r > BEST[k]) { BEST[k] = r; try { localStorage.setItem(SAVE_K, JSON.stringify(BEST)); } catch (_) {} } }
    const canPlace = (k, x, y) => { if (x < 6 || y < 6 || x > MW - 6 || y > MH - 6) return false; if (distToPath(MAPS[G.mi], x, y) < 12) return false; return !G.tw.some(t => Math.hypot(t.x - x, t.y - y) < 12); };
    const upCost = (tw, path) => { const D = TW[tw.k], lv = path === 'A' ? tw.a : tw.b, other = path === 'A' ? tw.b : tw.a; if (lv >= 3) return null; if (lv >= 2 && other >= 3) return null; if (lv >= 2 && other > 2) return null; if (other === 3 && lv >= 2) return null; if (lv === 2 && other === 3) return null; if (lv >= 2 && other >= 3) return null; if (lv === 2 && other >= 3) return null; return D[path][lv]; };
    const pathLock = (tw, path) => { const lv = path === 'A' ? tw.a : tw.b, other = path === 'A' ? tw.b : tw.a; return lv >= 3 || (lv >= 2 && other >= 3); };

    /* ---------- drawing ---------- */
    let CX = 0, CY = 0, GX = 0, GY = 0, GW = 0, GH = 0, PSZ = 2, MX0 = 0, MY0 = 0;
    const W_ = HX('#ffffff'), INK = HX('#14101e'), DIMC = HX('#a8a0c0'), GOLD = HX('#ffd23f'), PANEL = HX('#2a2140'), PANH = HX('#3d3260'), GRN = HX('#2f9a58'), RED = HX('#c83a3a');
    function drawMap() { const b = mapBuf(G.mi); for (let y = 0; y < MH; y++) { const Y = MY0 + y; if (Y < 0 || Y >= LH) continue; const row = Y * LW; for (let x = 0; x < MW; x++) { const X = MX0 + x; if (X < 0 || X >= LW) continue; B32[row + X] = b[y * MW + x]; } }
      const m = MAPS[G.mi], e = m.pts[m.pts.length - 1], s = m.pts[0]; }
    function drawBalloon(b) { const T = BT[b.t], X = MX0 + b.x, Y = MY0 + b.y;
      if (T.big) { const L = T.r * 2.1, H = T.r * 0.95, ca = Math.cos(b.a), sa = Math.sin(b.a), R = Math.ceil(L) + 2; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const lx = i * ca + j * sa, ly = -i * sa + j * ca, px = Math.floor(X + i), py = Math.floor(Y + j); let inside = (lx / L) ** 2 + (ly / H) ** 2 <= 1, fin = lx < -L * 0.75 && lx > -L * 1.05 && Math.abs(ly) < H * 1.15; if (!inside && !fin) continue; let c = fin && !inside ? T.CD : ly < -H * 0.35 ? T.CH : ly > H * 0.45 ? T.CD : T.C; if (inside && (lx / L) ** 2 + (ly / H) ** 2 > 0.82) c = INK; if (inside && Math.abs(lx - L * 0.1) < 0.6) c = T.CD; if (b.glow > 0) c = W_; PX(px, py, c); }
        const w = Math.round(T.r * 2), hp = b.hp / T.hp; RF(X - w / 2, Y - T.r - 4, w, 2, INK); RF(X - w / 2, Y - T.r - 4, Math.max(1, Math.round(w * hp)), 2, hp > 0.5 ? HX('#7dffa0') : hp > 0.25 ? GOLD : HX('#ff5a5a')); return; }
      const r = T.r, cx = Math.floor(X), cy = Math.floor(Y); PX(cx, cy + r + 1, HX('#e8e0d0')); PX(cx, cy + r + 2, HX('#c8c0b0'));
      for (let j = -r - 1; j <= r + 1; j++) for (let i = -r; i <= r; i++) { const e = (i / (r - 0.2)) ** 2 + (j / (r + 0.6)) ** 2; if (e > 1) continue; let c = T.C;
        if (T.rain) c = HX(['#ff5a5a', '#ffb03a', '#ffe14d', '#5ad85a', '#3a8aff', '#b05aff'][Math.floor((j + r + 1) / 2) % 6]); if (T.c2 && b.t === 'zebra' && ((i + j + 20) % 3 === 0)) c = T.C2; if (b.t === 'ceramic' && (hs(i + 5, j + 5) % 5 === 0)) c = T.C2; if (b.t === 'ceramic' && b.hp < 5 && (hs(i + 9, j) % 4 === 0)) c = INK;
        if (e > 0.72) c = b.t === 'white' || b.t === 'zebra' ? HX('#9a9aa8') : T.CD; if (i === -Math.ceil(r / 2) && j === -Math.ceil(r / 2)) c = W_; if (b.glow > 0) c = W_; PX(cx + i, cy + j, c); }
      if (b.frz > 0) for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) if (((i + j) & 1) === 0 && (i * i + j * j) <= (r + 1) * (r + 1) && (i * i + j * j) > (r - 1) * (r - 1)) PX(cx + i, cy + j, HX('#bff0ff')); }
    function drawTower(tw, ghost) { const D = TW[tw.k], X = Math.floor(MX0 + tw.x), Y = Math.floor(MY0 + tw.y), col = HX(D.col), cd = DK(col, 0.6), ch = BL(col, W_, 0.4), a = tw.ang || -Math.PI / 2;
      for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const d = Math.hypot(i, j); if (d > 6) continue; PX(X + i, Y + j + 1, d > 5 ? INK : HX('#8a8270')); }
      if (tw.k === 'tack') { for (let k = 0; k < 8; k++) { const aa = k / 8 * TAU + (tw.fire > 0 ? 0.2 : 0); for (let r = 3; r < 7; r++) PX(X + Math.cos(aa) * r, Y + Math.sin(aa) * r, r > 5 ? ch : cd); } }
      for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const d = Math.hypot(i, j); if (d > 4) continue; PX(X + i, Y + j, d > 3.2 ? cd : (i + j < -2 ? ch : col)); }
      const bl = tw.k === 'sniper' ? 9 : tw.k === 'bomb' ? 6 : tw.k === 'super' ? 7 : tw.k === 'dart' ? 6 : 0, rec = tw.fire > 0 ? 1.5 : 0; for (let r = 2; r < bl; r++) { const w = tw.k === 'bomb' ? 2 : tw.k === 'super' ? 1 : 0; for (let q = -w; q <= w; q++) PX(X + Math.cos(a) * (r - rec) - Math.sin(a) * q * 0.7, Y + Math.sin(a) * (r - rec) + Math.cos(a) * q * 0.7, r === bl - 1 ? INK : (tw.k === 'super' ? HX('#c8d8ff') : HX('#4a4a58'))); }
      if (tw.k === 'ice') { PX(X, Y - 2, W_); PX(X - 2, Y, W_); PX(X + 2, Y, W_); PX(X, Y + 2, W_); PX(X, Y, HX('#e8fbff')); }
      if (tw.k === 'dart') { PX(X - 1, Y - 1, HX('#f2c49a')); PX(X + 1, Y - 1, HX('#f2c49a')); PX(X, Y - 2, HX('#6a3a1e')); }
      for (let i = 0; i < tw.a; i++) PX(X - 5 + i * 2, Y + 7, HX('#ffd23f')); for (let i = 0; i < tw.b; i++) PX(X + 1 + i * 2, Y + 7, HX('#7ad0ff'));
      if (ghost) { const ok = ghost.ok; for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) if (((i + j) & 1) && Math.hypot(i, j) < 6) PX(X + i, Y + j, ok ? HX('#ffffff') : HX('#ff3a3a')); } }
    function rangeRing(x, y, r, ok) { const X = MX0 + x, Y = MY0 + y, n = Math.ceil(r * 5); for (let k = 0; k < n; k++) { const a = k / n * TAU; if (k & 1) PX(X + Math.cos(a) * r, Y + Math.sin(a) * r, ok ? W_ : HX('#ff5a5a')); }
      for (let j = -r; j <= r; j += 1) for (let i = -r; i <= r; i += 1) if (((i + j + 1000) % 4 === 0) && (j % 2 === 0) && i * i + j * j < r * r) { const px = Math.floor(X + i), py = Math.floor(Y + j); if (px >= MX0 && px < MX0 + MW && py >= MY0 && py < MY0 + MH) PX(px, py, ok ? HX('#d8e8ff') : HX('#ff8a8a')); } }
    function drawFX() { for (const p of G.pr) { const X = MX0 + p.x, Y = MY0 + p.y; if (p.blast) { RF(X - 1, Y - 1, 3, 3, INK); PX(X, Y - 2, HX('#ff8a2a')); } else if (p.type === 'energy' || p.sun) { RF(X - 1, Y - 1, 3, 3, p.sun ? GOLD : HX('#ff5af0')); PX(X, Y, W_); } else { PX(X, Y, p.kind === 'tack' ? HX('#c8ccd8') : INK); PX(X - p.vx / Math.hypot(p.vx, p.vy), Y - p.vy / Math.hypot(p.vx, p.vy), p.kind === 'super' ? HX('#8ab0ff') : HX('#8a6a4a')); } }
      for (const f of G.fx) { const X = MX0 + f.x, Y = MY0 + f.y, k = f.t;
        if (f.k === 'pop') { const r = f.r + k * 30; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.3; PX(X + Math.cos(a) * r, Y + Math.sin(a) * r, i & 1 ? f.c : W_); } if (k < 0.08) { PX(X, Y, W_); PX(X + 1, Y, W_); } }
        else if (f.k === 'boom') { const r = f.r * (0.4 + k * 2.4); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j); if (d > r) continue; if (((i + j) & 1) && k > 0.15) continue; PX(X + i, Y + j, d < r * 0.4 ? HX('#fff3a0') : d < r * 0.75 ? HX('#ffb03a') : HX('#e8432e')); } }
        else if (f.k === 'ring') { const r = f.r * Math.min(1, k * 5), n = Math.ceil(r * 6); for (let i = 0; i < n; i++) { const a = i / n * TAU; PX(X + Math.cos(a) * r, Y + Math.sin(a) * r, f.c); } }
        else if (f.k === 'shot') { const n = Math.ceil(Math.hypot(f.x2 - f.x, f.y2 - f.y)); for (let i = 0; i < n; i += 2) PX(X + (f.x2 - f.x) * i / n, Y + (f.y2 - f.y) * i / n, HX('#fff3a0')); }
        else if (f.k === 'ting') { PX(X - 2, Y - 3, W_); PX(X + 2, Y - 4, W_); } } }
    const panel = []; const btn = (id, x, y, w, h, label, col, dis) => { BOX(x, y, w, h, dis ? HX('#3a3448') : col, INK, dis ? null : DK(col, 1.35)); if (label) PT(label, x + w / 2, y + Math.floor(h / 2) - 2, 1, dis ? HX('#7a7090') : W_, null, 'c'); panel.push({ id, x, y, w, h, dis }); };
    function towerIcon(k, x, y) { drawTower({ k, x: x - MX0, y: y - MY0, a: 0, b: 0, ang: -Math.PI / 4 }); }
    function drawUI(t) { panel.length = 0; const top = Math.floor(GY + 2);
      // status row
      RF(GX, top - 2, GW, 11, DK(INK, 1)); const hx = Math.floor(GX + 4); for (const [a, b] of [[1, 0], [2, 0], [4, 0], [5, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [2, 3], [3, 3], [4, 3], [3, 4]]) PX(hx + a, top + 1 + b, HX('#ff4d6d')); PT(String(Math.max(0, G.lives)), hx + 9, top + 1, 1, W_);
      PT('$' + G.cash, hx + 30, top + 1, 1, GOLD); PT('ROUND ' + Math.max(1, G.round) + (G.round <= 40 ? '/40' : ''), GX + GW - 54, top + 1, 1, W_, null, 'r');
      const bxs = Math.floor(GX + GW - 50); if (!G.active && !G.over) btn('go', bxs, top - 2, 24, 10, 'GO', GRN); else btn('spd', bxs, top - 2, 24, 10, G.speed + 'X', G.speed > 1 ? HX('#c87a2a') : PANH); btn('auto', bxs + 26, top - 2, 22, 10, G.auto ? 'AUTO' : 'MAN', G.auto ? HX('#2f6a9a') : PANH);
      // bottom panel
      const py = MY0 + MH + 3, ph = Math.floor(GY + GH - py - 2), px = Math.floor(GX + 2), pw = Math.floor(GW - 4); BOX(px, py, pw, ph, PANEL, INK, PANH);
      if (G.sel) { const tw = G.sel, D = TW[tw.k], s = statsOf(tw); PT(D.name, px + 4, py + 4, 1, W_); PT('POPS ' + tw.pops, px + pw - 4, py + 4, 1, DIMC, null, 'r');
        const bw = Math.floor((pw - 12) / 2); [['A', tw.a, HX('#8a6a1a')], ['B', tw.b, HX('#2a6a8a')]].forEach(([path, lv, col], k) => { const bx = px + 4 + k * (bw + 4), by = py + 12, lock = pathLock(tw, path), up = lock ? null : D[path][lv];
            BOX(bx, by, bw, 30, PANH, INK); for (let i = 0; i < 3; i++) RF(bx + 3 + i * 5, by + 3, 4, 2, i < lv ? (path === 'A' ? GOLD : HX('#7ad0ff')) : HX('#4a4060'));
            if (up) { const ok = G.cash >= up[1]; PT(up[0], bx + bw / 2, by + 9, 1, ok ? W_ : HX('#8a80a8'), null, 'c'); btn('up' + path, bx + 3, by + 17, bw - 6, 10, '$' + up[1], ok ? col : HX('#4a3a5a'), !ok); }
            else PT(lock ? (lv >= 3 ? 'MAXED' : 'PATH CLOSED') : '', bx + bw / 2, by + 14, 1, HX('#8a80a8'), null, 'c'); });
        const sv = Math.floor(tw.spent * 0.7); btn('sell', px + 4, py + 46, 46, 11, 'SELL $' + sv, RED); btn('tm', px + 54, py + 46, 54, 11, ['FIRST', 'LAST', 'STRONG', 'CLOSE'][tw.tm || 0], PANH); btn('desel', px + pw - 28, py + 46, 24, 11, 'OK', GRN); }
      else { const n = TKEYS.length, cw = Math.floor((pw - 6) / 3), chh = Math.floor(Math.min(28, (ph - 8) / 2)); TKEYS.forEach((k, i) => { const D = TW[k], x = px + 3 + (i % 3) * cw, y = py + 3 + Math.floor(i / 3) * (chh + 2), on = G.place === k, ok = G.cash >= D.cost;
          BOX(x, y, cw - 2, chh, on ? HX('#5a4a8a') : PANH, on ? GOLD : INK); towerIcon(k, x + 9, y + chh / 2); PT(D.name.split(' ')[0], x + 18, y + chh / 2 - 6, 1, W_); PT('$' + D.cost, x + 18, y + chh / 2 + 1, 1, ok ? GOLD : HX('#c85a5a')); panel.push({ id: 'buy' + k, x, y, w: cw - 2, h: chh }); }); }
      G.toasts.forEach((ts, i) => { if (ts.age > 2 && (Math.floor(ts.age * 30) & 1)) return; PT(ts.t, MX0 + MW / 2, MY0 + 14 + i * 9, 1, ts.c, INK, 'c'); });
      if (G.fx.some(f => f.k === 'leak')) { for (let x = 0; x < MW; x += 2) { PX(MX0 + x, MY0, HX('#ff3a3a')); PX(MX0 + x, MY0 + MH - 1, HX('#ff3a3a')); } }
      if (G.over) { DV(MX0, MY0, MW, MH, INK, 0); PT('GAME OVER', MX0 + MW / 2, MY0 + 70, 2, HX('#ff5a5a'), INK, 'c'); PT('YOU REACHED ROUND ' + G.round, MX0 + MW / 2, MY0 + 88, 1, W_, INK, 'c'); btn('restart', MX0 + MW / 2 - 40, MY0 + 102, 80, 14, 'TRY AGAIN', GRN); btn('menu', MX0 + MW / 2 - 40, MY0 + 120, 80, 14, 'MAPS', PANH); } }
    function drawMenu(t) { for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) B32[y * LW + x] = ((x >> 3) + (y >> 3)) & 1 ? HX('#5fbf4a') : HX('#56b043'); panel.length = 0;
      const cx = GX + GW / 2, ty = Math.floor(GY + 10); PT('POP', cx, ty, 5, HX('#ff4d6d'), INK, 'c'); PT('DEFENSE', cx, ty + 30, 2, W_, INK, 'c');
      for (let i = 0; i < 6; i++) { const bx = cx - 50 + i * 20, by = ty + 52 + Math.sin(t * 2 + i) * 3, T = BT[['red', 'blue', 'green', 'yellow', 'pink', 'rainbow'][i]]; drawBalloon({ t: ['red', 'blue', 'green', 'yellow', 'pink', 'rainbow'][i], x: bx - MX0, y: by - MY0, hp: 1, frz: 0, glow: 0 }); }
      MAPS.forEach((m, i) => { const y = Math.floor(ty + 70 + i * 40), x = Math.floor(GX + 8), w = Math.floor(GW - 16); BOX(x, y, w, 34, PANEL, INK, PANH); const b = mapBuf(i); for (let j = 0; j < 28; j++) for (let k = 0; k < 24; k++) PX(x + 3 + k, y + 3 + j, b[Math.floor(j * MH / 28) * MW + Math.floor(k * MW / 24)]);
        PT(m.name, x + 32, y + 6, 1, W_); PT(m.diff, x + 32, y + 15, 1, [HX('#7dffa0'), GOLD, HX('#ff6a6a')][i]); PT('BEST ROUND ' + (BEST[m.name] || 0), x + 32, y + 24, 1, DIMC); panel.push({ id: 'map' + i, x, y, w, h: 34 }); });
      PT('POP EVERY BALLOON BEFORE IT ESCAPES', cx, ty + 196, 1, W_, INK, 'c'); }

    return Object.assign({
      sk, hold: true, title: 'Pop Defense', how: 'Place towers beside the path and pop every balloon before it escapes. Upgrade towers down two paths.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      geom() { const dp = Math.min(window.devicePixelRatio || 1, 2), st = dp >= 2 ? 0.5 : 1; PSZ = Math.max(1.25, Math.min((this.w || 332) / 166, (this.h || 600) / 272)); GX = (this.ox || 0) / PSZ; GY = (this.oy || 0) / PSZ; GW = (this.w || 332) / PSZ; GH = (this.h || 600) / PSZ; MX0 = Math.floor(GX + (GW - MW) / 2); MY0 = Math.floor(GY + 12); },
      layout() { this.geom(); }, reset() { this.geom(); G.mode = 'menu'; this.state = 'ready'; }, enter() { this.geom(); },
      act(id) { const tw = G.sel;
        if (id.startsWith('map')) { newGame(+id.slice(3)); this.state = 'run'; return; }
        if (id === 'go') startRound(); else if (id === 'spd') G.speed = G.speed >= 3 ? 1 : G.speed + 1; else if (id === 'auto') { G.auto = !G.auto; if (G.auto && !G.active) startRound(); }
        else if (id.startsWith('buy')) { const k = id.slice(3); G.place = G.place === k ? null : k; G.sel = null; if (G.place && G.cash < TW[k].cost) { toast('NOT ENOUGH CASH', HX('#ff6a6a')); G.place = null; } }
        else if ((id === 'upA' || id === 'upB') && tw) { const p = id[2], lv = p === 'A' ? tw.a : tw.b; if (pathLock(tw, p)) return; const up = TW[tw.k][p][lv]; if (G.cash < up[1]) return; G.cash -= up[1]; tw.spent += up[1]; if (p === 'A') tw.a++; else tw.b++; sfx(660, 0.08, 0.05, 'triangle'); sfx(990, 0.1, 0.04, 'triangle'); G.fx.push({ k: 'ring', x: tw.x, y: tw.y, r: 10, t: 0, c: HX('#ffe14d') }); }
        else if (id === 'sell' && tw) { G.cash += Math.floor(tw.spent * 0.7); G.tw = G.tw.filter(o => o !== tw); G.sel = null; sfx(300, 0.08, 0.04, 'square'); }
        else if (id === 'tm' && tw) tw.tm = ((tw.tm || 0) + 1) % 4; else if (id === 'desel') G.sel = null;
        else if (id === 'restart') newGame(G.mi); else if (id === 'menu') { G.mode = 'menu'; this.state = 'ready'; } },
      press(q) { for (const b of panel) if (!b.dis && q[0] >= b.x && q[1] >= b.y && q[0] < b.x + b.w && q[1] < b.y + b.h) { this.act(b.id); return true; } return false; },
      tryPlace(mx, my) { const k = G.place; if (!k) return; const D = TW[k]; if (!canPlace(k, mx, my)) { toast("CAN'T PLACE THERE", HX('#ff6a6a')); return; } if (G.cash < D.cost) { toast('NOT ENOUGH CASH', HX('#ff6a6a')); return; } G.cash -= D.cost; const tw = { k, x: mx, y: my, a: 0, b: 0, cd: 0, pops: 0, spent: D.cost, tm: 0, ang: -Math.PI / 2 }; G.tw.push(tw); G.place = null; G.sel = tw; sfx(220, 0.08, 0.05, 'square'); G.fx.push({ k: 'ring', x: mx, y: my, r: 8, t: 0, c: W_ }); },
      bind(cv) { this.cv = cv; cv.addEventListener('contextmenu', e => e.preventDefault());
        const low = e => { const p = ptrPos(cv, e); return [(p[0] + this.ox) / PSZ, (p[1] + this.oy) / PSZ]; };
        const inMap = q => q[0] >= MX0 && q[1] >= MY0 && q[0] < MX0 + MW && q[1] < MY0 + MH;
        cv.addEventListener('pointerdown', e => { this.geom(); try { cv.setPointerCapture(e.pointerId); } catch (_) {} const q = low(e); if (this.press(q)) return; if (G.mode !== 'play' || G.over) return;
          if (inMap(q)) { const mx = q[0] - MX0, my = q[1] - MY0; if (G.place) { G.drag = { id: e.pointerId }; G.hover = [mx, my]; return; } const hit = G.tw.find(t => Math.hypot(t.x - mx, t.y - my) < 7); G.sel = hit || null; } });
        cv.addEventListener('pointermove', e => { const q = low(e); if (inMap(q)) G.hover = [q[0] - MX0, q[1] - MY0]; else if (!G.drag) G.hover = null; });
        cv.addEventListener('pointerup', e => { if (G.drag && G.drag.id === e.pointerId) { G.drag = null; const q = low(e); if (inMap(q)) this.tryPlace(q[0] - MX0, q[1] - MY0); if (e.pointerType !== 'mouse') G.hover = null; } });
        cv.addEventListener('pointercancel', () => { G.drag = null; });
        this.__g = G; this.__start = mi => newGame(mi); this.__round = () => startRound(); this.__act = id => this.act(id); this.__place = (k, x, y) => { G.place = k; this.tryPlace(x, y); }; this.__TW = TW; this.__maps = MAPS; },
      key(e) { const d = e.type === 'keydown', c = e.code; if (!d) return false; if (G.mode === 'menu') { if (/^Digit[1-3]$/.test(c)) { this.act('map' + (+c.slice(5) - 1)); return true; } return false; }
        if (c === 'Space') { if (G.over) this.act('restart'); else if (!G.active) startRound(); else this.act('spd'); return true; }
        if (/^Digit[1-6]$/.test(c)) { this.act('buy' + TKEYS[+c.slice(5) - 1]); return true; }
        if (G.sel && c === 'KeyQ') { this.act('upA'); return true; } if (G.sel && c === 'KeyE') { this.act('upB'); return true; } if (G.sel && (c === 'Backspace' || c === 'Delete')) { this.act('sell'); return true; } if (c === 'KeyX') { G.place = null; G.sel = null; return true; } if (c === 'KeyT' && G.sel) { this.act('tm'); return true; }
        return false; },
      tick(dt) { this.decay(dt); G.t += dt; if (G.mode !== 'play') return; G.toasts.forEach(x => x.age += dt); G.toasts = G.toasts.filter(x => x.age < 2.6); if (G.over) return; const tot = dt * G.speed, n = Math.ceil(tot / (1 / 60)); for (let i = 0; i < n; i++) step(tot / n); this.score = Math.max(0, G.round); this.best = Math.max(this.best, this.score); },
      draw() { const c = this.ctx; this.geom(); if (!this.W || !this.H) return; ensureBuf(this.W, this.H, PSZ); const t = G.t;
        if (G.mode === 'menu') drawMenu(t);
        else { for (let i = 0; i < LW * LH; i++) B32[i] = HX('#1a1428'); drawMap(); if (G.sel) rangeRing(G.sel.x, G.sel.y, Math.min(140, statsOf(G.sel).range), true);
          for (const tw of G.tw) drawTower(tw, null); const sorted = G.bl.slice().sort((a, b) => (BT[a.t].big ? 1 : 0) - (BT[b.t].big ? 1 : 0)); for (const b of sorted) drawBalloon(b); drawFX();
          if (G.place && G.hover) { const [x, y] = G.hover, ok = canPlace(G.place, x, y) && G.cash >= TW[G.place].cost; rangeRing(x, y, Math.min(140, TW[G.place].range), ok); drawTower({ k: G.place, x, y, a: 0, b: 0 }, { ok }); }
          drawUI(t); }
        lx.putImageData(img, 0, 0); c.save(); c.imageSmoothingEnabled = false; c.drawImage(lc, -this.ox, -this.oy, LW * PSZ, LH * PSZ); c.restore(); }
    }, MIX);
  }

