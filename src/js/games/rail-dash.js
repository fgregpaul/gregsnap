  /* ===== Rail Dash: 3-track endless runner through a snowy train yard (inspired by subway runner games).
     Drawn like Moto Seasons' winter: a software pixel buffer (helpers copied from makeMoto), but in 3D: every ground row is
     projected like Mode 7, trains/barriers are rasterised quads, scenery is scaled pixel sprites, fog is dithered. ===== */
  function makeRailDash(sk) {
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

    /* ---------- sprites: rasterised from primitives, upscaled 4x with scale2x for clean rotation ---------- */
    const s2x = (d, w, h) => { const o = new Uint32Array(w * h * 4), W2 = w * 2; const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : d[y * w + x];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const P0 = d[y * w + x], A = at(x, y - 1), Bb = at(x + 1, y), C = at(x - 1, y), D = at(x, y + 1); let e0 = P0, e1 = P0, e2 = P0, e3 = P0;
        if (C === A && C !== D && A !== Bb) e0 = A; if (A === Bb && A !== C && Bb !== D) e1 = Bb; if (D === C && D !== Bb && C !== A) e2 = C; if (Bb === D && Bb !== A && D !== C) e3 = D;
        o[2 * y * W2 + 2 * x] = e0; o[2 * y * W2 + 2 * x + 1] = e1; o[(2 * y + 1) * W2 + 2 * x] = e2; o[(2 * y + 1) * W2 + 2 * x + 1] = e3; } return o; };
    const mkSpr = (w, h, ox, oy, fn, outline) => { const d = new Uint32Array(w * h);
      const put = (x, y, c) => { x = Math.floor(x) + ox; y = Math.floor(y) + oy; if (x >= 0 && y >= 0 && x < w && y < h) d[y * w + x] = c; };
      const line = (x0, y0, x1, y1, c, th) => { th = th || 1; const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2) + 1; for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; for (let a = 0; a < th; a++) for (let b = 0; b < th; b++) put(x + a - (th - 1) / 2, y + b - (th - 1) / 2, c); } };
      const rect = (x, y, rw, rh, c) => { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) put(x + i, y + j, c); };
      const disc = (cx, cy, r, c) => { for (let y = Math.floor(cy - r - 1); y <= cy + r; y++) for (let x = Math.floor(cx - r - 1); x <= cx + r; x++) if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r) put(x, y, c); };
      fn({ put, line, rect, disc });
      if (outline) { const o = d.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (d[y * w + x]) continue; if ((x > 0 && d[y * w + x - 1]) || (x < w - 1 && d[y * w + x + 1]) || (y > 0 && d[(y - 1) * w + x]) || (y < h - 1 && d[(y + 1) * w + x])) o[y * w + x] = outline; } d.set(o); }
      return { w, h, ox, oy, d, hd: s2x(s2x(d, w, h), w * 2, h * 2) };
    };
    const blit = (sp, x, y, flip) => { x = Math.round(x) - sp.ox; y = Math.round(y) - sp.oy; for (let j = 0; j < sp.h; j++) { const yy = y + j; if (yy < 0 || yy >= LH) continue; for (let i = 0; i < sp.w; i++) { const xx = x + i; if (xx < 0 || xx >= LW) continue; const c = sp.d[j * sp.w + (flip ? sp.w - 1 - i : i)]; if (c) B32[yy * LW + xx] = c; } } };
    const blitR = (sp, x, y, a) => { const ca = Math.cos(a), sa = Math.sin(a), hd = sp.hd, W4 = sp.w * 4, H4 = sp.h * 4;
      const R = Math.ceil(Math.hypot(Math.max(sp.ox, sp.w - sp.ox), Math.max(sp.oy, sp.h - sp.oy))) + 1, cx = Math.floor(x), cy = Math.floor(y);
      for (let j = -R; j <= R; j++) { const yy = cy + j; if (yy < 0 || yy >= LH) continue; const dy = yy + 0.5 - y;
        for (let i = -R; i <= R; i++) { const xx = cx + i; if (xx < 0 || xx >= LW) continue; const dx = xx + 0.5 - x;
          const u = (dx * ca + dy * sa + sp.ox) * 4, v = (-dx * sa + dy * ca + sp.oy) * 4; if (u < 0 || v < 0 || u >= W4 || v >= H4) continue; const c = hd[(v | 0) * W4 + (u | 0)]; if (c) B32[yy * LW + xx] = c; } } };
    const KEY = 'raildash', ZP = 3.2, TH = 1.7, RAMP = 3.2, ZMAX = 72;
    let PSZ = 2, GX = 0, GY = 0, GW = 0, GH = 0;
    /* ---------- winter palette (Moto Seasons' winter, at dusk) ---------- */
    const W = {
      sky: ['#14244a', '#2d4a78', '#5675b4', '#b5cdef'], fog: HX('#b5cdef'), far: HX('#7088bc'), farHi: HX('#e8f0ff'), farSh: HX('#5a70a6'), mid: HX('#2e4b6e'), midHi: HX('#5a7aa0'), near: HX('#1c3150'),
      snow: [HX('#ffffff'), HX('#eef5ff'), HX('#d6e6fa'), HX('#bcd5f2')], snowSh: HX('#9fb6dc'), bal: [HX('#6f84a8'), HX('#5d7298'), HX('#8a9cc0')], slp: HX('#3a2a24'), slpS: HX('#5a4436'), rail: HX('#d4d9e2'), railD: HX('#8b92a3'),
      gold: HX('#ffd23f'), goldD: HX('#c98f12'), goldH: HX('#fff3a0'), out: HX('#1a1222'), white: HX('#ffffff'), ink: HX('#1a1222'), ui: HX('#9ad8ff'), red: HX('#e8312f'), win: HX('#ffd98a'), winD: HX('#c98a3a'), glass: HX('#1d2d4a'), glassH: HX('#7fd3ff'), lamp: HX('#fff3a0')
    };
    const TRAINS = [['#e8312f', '#a51d2a', '#ff7464'], ['#2f7bff', '#1f4fb8', '#7fb2ff'], ['#3ddc84', '#1f9a5a', '#9af0c0'], ['#ffd23f', '#c99a12', '#fff09a'], ['#9b5de5', '#6a35b0', '#c9a4f5']].map(a => a.map(HX));
    /* ---------- sprites ---------- */
    const C = { hair: HX('#5a3424'), hat: HX('#e8312f'), hatH: HX('#ff7464'), hatD: HX('#a51d2a'), pom: HX('#ffffff'), jak: HX('#ff7a2a'), jakH: HX('#ffb070'), jakD: HX('#c4501a'), bag: HX('#2f7bff'), bagH: HX('#7fb2ff'), bagD: HX('#1f4fb8'),
      jean: HX('#27304a'), jeanH: HX('#3d4a6e'), shoe: HX('#f6f4ef'), sole: HX('#8b92a3'), mit: HX('#3ddc84'), mitD: HX('#1f9a5a'), scarf: HX('#ffd23f'), scarfD: HX('#d9a404'), skin: HX('#f2c49a') };
    const LEGS = [[[-4, -1], [5, -7]], [[-3, -3], [3, -3]], [[-5, -7], [4, -1]], [[-3, -3], [3, -3]]];
    const runner = (f, air) => mkSpr(32, 52, 16, 50, ({ line, rect, disc, put }) => {
      const L = air ? [[-5, -8], [5, -9]] : LEGS[f], sw = air ? 0 : [1, 0, -1, 0][f];
      [[-3, 0], [3, 1]].forEach(([hx, k]) => { const ft = L[k]; line(hx, -17, hx + (ft[0] - hx) * 0.5, -9 + (ft[1] + 1) * 0.4, C.jean, 4); line(hx + (ft[0] - hx) * 0.5, -9 + (ft[1] + 1) * 0.4, ft[0], ft[1] - 2, C.jean, 4); line(hx - 1, -16, hx - 1, -10, C.jeanH, 1); rect(ft[0] - 3, ft[1] - 3, 6, 3, C.shoe); rect(ft[0] - 3, ft[1], 6, 1, C.sole); });
      rect(-9, -34, 18, 18, C.jak); rect(-9, -34, 2, 18, C.jakH); rect(7, -34, 2, 18, C.jakD); for (let y = -30; y < -16; y += 4) line(-9, y, 8, y, C.jakD, 1);
      rect(-8, -18, 16, 2, C.jakD);
      const ay = air ? -10 : 0; line(-9, -32, -12 + sw * 3, -22 + ay - sw * 2, C.jak, 4); line(9, -32, 12 - sw * 3, -22 + ay + sw * 2, C.jak, 4);
      disc(-12 + sw * 3, -20 + ay - sw * 2, 2.4, C.mit); disc(12 - sw * 3, -20 + ay + sw * 2, 2.4, C.mit);
      rect(-6, -31, 12, 13, C.bag); rect(-6, -31, 12, 4, C.bagD); rect(-5, -27, 1, 8, C.bagH); rect(-2, -24, 4, 3, C.bagD); put(0, -23, C.scarf);
      rect(-7, -36, 14, 3, C.scarf); rect(-7, -34, 14, 1, C.scarfD); const tw = [0, 1, 2, 1][f]; rect(4 + tw, -34, 3, 7 + tw, C.scarf); rect(5 + tw, -27 + tw, 2, 1, C.scarfD);
      disc(0, -42, 6.2, C.hair); rect(-5, -41, 10, 4, C.hair); put(-6, -39, C.skin); put(6, -39, C.skin);
      disc(0, -45, 6.2, C.hat); rect(-6, -44, 13, 3, C.pom); rect(-6, -42, 13, 1, C.sole); line(-3, -50, 2, -50, C.hatH, 1); rect(-1, -47, 2, 3, C.hatD); disc(0, -51.5, 2.6, C.pom);
    }, W.out);
    const RUN = [0, 1, 2, 3].map(f => runner(f, false)), JUMP = runner(0, true);
    const BALL = mkSpr(30, 30, 15, 15, ({ disc, rect, line }) => { disc(0, 0, 12, C.jak); disc(-3, -3, 5, C.jakH); rect(-6, -2, 12, 9, C.bag); rect(-6, -2, 12, 3, C.bagD); disc(7, -7, 4.5, C.hat); disc(9, -10, 2, C.pom); line(-10, 4, -4, 10, C.jean, 3); }, W.out);
    const GUARD = mkSpr(34, 60, 17, 58, ({ rect, disc, line, put }) => {
      line(-4, -22, -5, -2, HX('#1b2238'), 5); line(4, -22, 5, -2, HX('#1b2238'), 5); rect(-8, -3, 6, 3, HX('#111')); rect(3, -3, 6, 3, HX('#111'));
      rect(-11, -44, 22, 24, HX('#26314f')); rect(-11, -44, 3, 24, HX('#3a4870')); rect(-1, -44, 2, 24, HX('#1b2238')); rect(-11, -24, 22, 3, HX('#5a3424'));
      line(-11, -42, -15, -28, HX('#26314f'), 5); line(11, -42, 16, -30, HX('#26314f'), 5); disc(16, -29, 2.6, C.skin); rect(15, -33, 6, 3, HX('#4b4d5c')); put(21, -32, W.lamp);
      disc(0, -50, 7, C.skin); rect(-7, -52, 14, 6, HX('#3a2a24')); rect(-9, -58, 18, 6, HX('#1b2238')); rect(-10, -53, 20, 2, HX('#111')); rect(-2, -57, 4, 3, W.gold);
    }, W.out);
    const DOG = mkSpr(34, 22, 17, 20, ({ rect, disc, line, put }) => {
      rect(-12, -14, 22, 9, HX('#8b92a3')); rect(-12, -9, 22, 4, HX('#e8edf5')); disc(-12, -14, 5.5, HX('#8b92a3')); rect(-16, -21, 3, 6, HX('#6a707a')); rect(-10, -21, 3, 6, HX('#6a707a')); disc(-12, -12, 2.5, HX('#e8edf5')); put(-14, -15, W.ink); put(-10, -15, W.ink);
      line(-9, -5, -9, 0, HX('#6a707a'), 2); line(-4, -5, -4, 0, HX('#6a707a'), 2); line(4, -5, 4, 0, HX('#6a707a'), 2); line(8, -5, 8, 0, HX('#6a707a'), 2); disc(12, -17, 3.5, HX('#e8edf5')); rect(10, -15, 3, 3, HX('#8b92a3')); rect(-17, -10, 3, 2, HX('#e8312f'));
    }, W.out);
    const PINE = [0, 1].map(v => mkSpr(30, 50, 15, 49, ({ rect, line, put }) => {
      rect(-2, -6, 4, 6, HX('#3a2a24')); rect(-2, -6, 1, 6, HX('#5a4436'));
      const g = v ? HX('#1f5a4a') : HX('#24644f'), gD = v ? HX('#164236') : HX('#1a4a3a');
      for (let i = 0; i < 6; i++) { const y = -6 - i * 7, hw = 13 - i * 2; for (let r = 0; r < 8; r++) { const w0 = Math.round(hw * (r + 1) / 8); rect(-w0, y - 8 + r, w0 * 2, 1, r > 5 ? gD : g); } line(-hw + 2, y - 2, -1, y - 7, HX('#f2f8ff'), 1); rect(-hw, y, 3, 1, HX('#f2f8ff')); rect(hw - 3, y, 3, 1, HX('#e6f2ff')); put(2, y - 5, HX('#f2f8ff')); }
      rect(-1, -48, 2, 4, HX('#f2f8ff'));
    }, W.out));
    const LAMP = mkSpr(12, 44, 6, 43, ({ rect }) => { rect(-1, -38, 3, 38, HX('#2c3a58')); rect(-3, -2, 7, 2, HX('#2c3a58')); rect(-4, -42, 9, 3, HX('#2c3a58')); rect(-3, -39, 7, 4, W.lamp); rect(-4, -43, 9, 1, HX('#f2f8ff')); }, W.out);
    const SNOWMAN = mkSpr(24, 36, 12, 35, ({ disc, rect, line, put }) => {
      disc(0, -8, 8, HX('#f6f9ff')); disc(-2, -10, 4, HX('#ffffff')); disc(0, -20, 6, HX('#f6f9ff')); disc(0, -29, 4.5, HX('#f6f9ff'));
      rect(-5, -34, 10, 2, W.ink); rect(-3, -38, 6, 4, W.ink); rect(-3, -35, 6, 1, W.red); rect(-6, -25, 12, 2, W.red); rect(3, -25, 2, 6, W.red);
      put(-2, -30, W.ink); put(2, -30, W.ink); rect(0, -29, 4, 1, HX('#ff8a3d')); put(0, -21, W.ink); put(0, -18, W.ink); line(-6, -21, -11, -26, HX('#5a3424'), 1); line(6, -21, 11, -26, HX('#5a3424'), 1);
    }, W.out);
    const SIGN = mkSpr(40, 28, 20, 27, ({ rect }) => {
      rect(-15, -12, 3, 12, HX('#5a3a22')); rect(12, -12, 3, 12, HX('#5a3a22')); rect(-18, -24, 36, 13, HX('#8c5a3b')); rect(-18, -24, 36, 1, HX('#a97a52')); rect(-18, -12, 36, 1, HX('#5c3825')); rect(-19, -26, 38, 2, HX('#ffffff'));
    }, W.out);
    { const s = 'GREG JCT', x0 = SIGN.ox - Math.floor((s.length * 4 - 1) / 2), y0 = SIGN.oy - 21; for (let i = 0; i < s.length; i++) { const g = FONT[s[i]]; if (!g) continue; for (let r = 0; r < 5; r++) for (let b = 0; b < 3; b++) if (g[r] & (4 >> b)) SIGN.d[(y0 + r) * SIGN.w + x0 + i * 4 + b] = HX('#fff3d6'); } }
    const CABIN = mkSpr(48, 40, 24, 39, ({ rect, line, put }) => {
      rect(-18, -18, 36, 18, HX('#7a4a2a')); for (let y = -16; y < 0; y += 3) rect(-18, y, 36, 1, HX('#5c3825')); rect(-5, -12, 10, 12, HX('#4a2c1e')); rect(-15, -14, 8, 7, W.win); rect(7, -14, 8, 7, W.win); rect(-11, -14, 1, 7, HX('#5c3825')); rect(11, -14, 1, 7, HX('#5c3825'));
      for (let r = 0; r < 14; r++) { const hw = 22 - Math.round(r * 1.55); rect(-hw, -19 - r, hw * 2, 1, r < 3 ? HX('#f2f8ff') : r < 5 ? HX('#d6e6fa') : HX('#ffffff')); }
      rect(9, -36, 5, 10, HX('#6a707a')); rect(8, -37, 7, 2, HX('#ffffff')); put(2, -5, W.gold);
    }, W.out);
    const MAG = mkSpr(18, 18, 9, 9, ({ rect }) => { rect(-7, -7, 4, 12, W.red); rect(3, -7, 4, 12, W.red); rect(-7, 1, 14, 4, W.red); rect(-7, -7, 4, 3, HX('#d4d9e2')); rect(3, -7, 4, 3, HX('#d4d9e2')); rect(-6, 2, 12, 1, HX('#ff7464')); }, W.out);
    const BOOT = mkSpr(18, 18, 9, 9, ({ rect }) => { rect(-5, -7, 6, 10, HX('#3ddc84')); rect(-5, 1, 12, 4, HX('#3ddc84')); rect(-5, 4, 12, 2, HX('#ffffff')); rect(-4, -6, 1, 8, HX('#9af0c0')); rect(1, -7, 3, 2, HX('#ffd23f')); rect(4, -4, 3, 2, HX('#ffd23f')); }, W.out);
    /* ---------- rasteriser ---------- */
    const poly = (P, c) => {
      let y0 = 1e9, y1 = -1e9; for (const p of P) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
      const ya = Math.max(0, Math.ceil(y0 - 0.5)), yb = Math.min(LH - 1, Math.floor(y1 - 0.5)), n = P.length;
      for (let y = ya; y <= yb; y++) { const yy = y + 0.5; let xa = 1e9, xb = -1e9;
        for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) { const x = a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]); if (x < xa) xa = x; if (x > xb) xb = x; } }
        if (xb < xa) continue; const s = Math.max(0, Math.round(xa)), e = Math.min(LW, Math.round(xb)); if (e > s) B32.fill(c, y * LW + s, y * LW + e); }
    };
    /* nearest-neighbour scaled sprite, feet at (x, y); fog blends toward the horizon colour */
    const blitS = (sp, x, y, s, fog, flip) => {
      const dw = Math.max(1, Math.round(sp.w * s)), dh = Math.max(1, Math.round(sp.h * s)), x0 = Math.round(x - sp.ox * s), y0 = Math.round(y - sp.oy * s);
      for (let j = 0; j < dh; j++) { const yy = y0 + j; if (yy < 0 || yy >= LH) continue; const sy = Math.min(sp.h - 1, (j / s) | 0);
        for (let i = 0; i < dw; i++) { const xx = x0 + i; if (xx < 0 || xx >= LW) continue; let sx = Math.min(sp.w - 1, (i / s) | 0); if (flip) sx = sp.w - 1 - sx; let c = sp.d[sy * sp.w + sx]; if (!c) continue; if (fog > 0) c = BL(c, W.fog, fog); B32[yy * LW + xx] = c; } }
    };
    const fogAt = z => clamp((z - 22) / (ZMAX - 22), 0, 0.92);
    const fogC = (c, z) => { const f = fogAt(z); return f > 0 ? BL(c, W.fog, f) : c; };
    const SCEN = [PINE[0], PINE[1], PINE[0], LAMP, SNOWMAN, SIGN, CABIN, PINE[1]], SCH = [4.2, 3.6, 4.8, 2.7, 1.3, 1.25, 3.1, 3.2];
    let skyCache = null, skyKey = '';
    return Object.assign({
      sk, hold: true, noVeil: true, fsAspect: 0.62, title: 'Rail Dash', how: 'Swipe left and right to change track, up to jump, down to roll. Run on top of the trains. Don\'t get caught.',
      state: 'ready', score: 0, best: QG.load(KEY, 0), dead: 0, shake: 0, flash: 0, floats: [],
      D: 0, sp: 10, lane: 0, px: 0, py: 0, vy: 0, roll: 0, gnd: 0, obj: [], nextRow: 0, coins: 0, mag: 0, boots: 0, stumble: 0, guard: 0, camx: 0, t: 0, run: 0, busy: [-1e9, -1e9, -1e9], crash: 0, sw: null, flakes: [], kick: [], spk: [], pf: [],
      geom() { const dp = Math.min(window.devicePixelRatio || 1, 2), st = dp >= 2 ? 0.5 : 1; PSZ = Math.max(2, Math.round(Math.min(this.w || 300, (this.h || 500) * 0.6) / 170 / st) * st); GX = (this.ox || 0) / PSZ; GY = (this.oy || 0) / PSZ; GW = (this.w || 300) / PSZ; GH = (this.h || 500) / PSZ;
        this.cx = GX + GW / 2; this.hy = GY + GH * 0.31; this.F = 0.92 * GW * ZP / 3.3; this.CH = (GY + GH * 0.8 - this.hy) * ZP / this.F; },
      layout() { this.geom(); },
      reset() {
        this.geom(); this.D = 0; this.sp = 10; this.lane = 0; this.px = 0; this.py = 0; this.vy = 0; this.roll = 0; this.gnd = 0; this.obj = []; this.nextRow = 14; this.coins = 0; this.mag = 0; this.boots = 0;
        this.stumble = 0; this.guard = 0; this.camx = 0; this.t = 0; this.score = 0; this.busy = [-1e9, -1e9, -1e9]; this.crash = 0; this.floats = []; this.kick = []; this.spk = []; this.pf = []; this.state = 'ready';
        while (this.nextRow < this.D + 120) this.spawn();
      },
      enter() { if (this.state !== 'run') this.reset(); },
      spawn() {
        const z = this.nextRow, lv = Math.min(1, this.D / 2500);
        const lanes = shuf([-1, 0, 1]), r = Math.random();
        const trainsAt = L => this.obj.some(o => o.k === 'train' && o.l === L && z < o.d + o.len + 2 && z > o.d - RAMP - 6);
        const trainCount = [-1, 0, 1].filter(trainsAt).length;
        if (r < 0.34 + lv * 0.12 && trainCount < 2) {
          const near = this.obj.some(o => o.k === 'train' && Math.abs(o.d - z) < 15);
          const L = near ? null : lanes.find(l => !trainsAt(l) && z > this.busy[l + 1]); if (L != null) {
            const len = 8 + Math.floor(Math.random() * 3) * 5, ramp = Math.random() < 0.45, ci = Math.floor(Math.random() * TRAINS.length);
            this.obj.push({ k: 'train', l: L, d: z + (ramp ? RAMP : 0), len, ramp, c: ci });
            if (Math.random() < 0.7) for (let i = 0; i < Math.min(8, len); i++) this.obj.push({ k: 'coin', l: L, d: z + (ramp ? RAMP : 0) + 1 + i * 1.1, y: TH + 0.55 });
            this.busy[L + 1] = z + len + 6;
            this.nextRow = z + 7 + Math.random() * 4; return;
          }
        }
        if (r < 0.72) {
          const n = Math.random() < 0.35 + lv * 0.3 ? 2 : 1;
          for (let i = 0; i < n; i++) {
            const L = lanes[i]; if (trainsAt(L)) continue;
            const kind = Math.random() < 0.55 ? 'low' : 'high'; this.obj.push({ k: kind, l: L, d: z });
            if (kind === 'low' && Math.random() < 0.6) for (let j = -2; j <= 2; j++) this.obj.push({ k: 'coin', l: L, d: z + j * 0.9, y: 0.6 + 1.5 * (1 - (j * j) / 5) });
          }
          const free = lanes.slice(n).find(l => !trainsAt(l)); if (free != null && Math.random() < 0.5) for (let j = 0; j < 6; j++) this.obj.push({ k: 'coin', l: free, d: z + 2 + j * 1.1, y: 0.5 });
        } else if (r < 0.93) {
          const L = lanes[0]; if (!trainsAt(L)) for (let j = 0; j < 8; j++) this.obj.push({ k: 'coin', l: L, d: z + j * 1.1, y: 0.5 });
        } else {
          const L = lanes[0]; if (!trainsAt(L)) this.obj.push({ k: Math.random() < 0.5 ? 'mag' : 'boots', l: L, d: z, y: 0.7 });
        }
        this.nextRow = z + Math.max(6, 11 - lv * 4) + Math.random() * 4;
      },
      groundAt(L, D) {
        let g = 0; for (const o of this.obj) { if (o.k !== 'train' || o.l !== L) continue; if (D >= o.d && D <= o.d + o.len) g = Math.max(g, TH); else if (o.ramp && D >= o.d - RAMP && D < o.d) g = Math.max(g, TH * (D - (o.d - RAMP)) / RAMP); }
        return g;
      },
      wallAt(L, D) { for (const o of this.obj) if (o.k === 'train' && o.l === L && D >= o.d - 0.15 && D <= o.d + o.len) return true; return false; },
      act(a) {
        if (this.state !== 'run' || this.crash) return;
        if (a === 'l' || a === 'r') {
          const nl = clamp(this.lane + (a === 'l' ? -1 : 1), -1, 1); if (nl === this.lane) { this.bump(); return; }
          const g = this.groundAt(nl, this.D); if (g > this.py + 0.35) { this.bump(); return; }
          this.lane = nl; sfx(700, 0.03, 0.03, 'triangle');
        } else if (a === 'u') { if (this.py <= this.gnd + 0.05) { this.vy = this.boots ? 15.5 : 11.2; this.roll = 0; sfx(500, 0.06, 0.04, 'sine'); } }
        else if (a === 'd') { if (this.py > this.gnd + 0.05) this.vy = -22; this.roll = 0.7; sfx(240, 0.06, 0.04, 'triangle'); }
      },
      bump() { this.shake = 0.5; sfx(150, 0.1, 0.05, 'square'); buzz(30); if (this.stumble > 0) this.caught('THE GUARD GOT YOU'); else { this.stumble = 6; this.guard = 0; } },
      caught(m) { if (this.crash) return; this.crash = 0.9; this.msg = m; this.flash = 0.5; this.shake = 1; sfx(110, 0.4, 0.08, 'sawtooth'); buzz(80); },
      start() { this.reset(); this.state = 'run'; try { JING('start'); } catch (_) {} },
      bind(cv) {
        cv.addEventListener('pointerdown', e => {
          if (this.state === 'ready') { this.start(); return; }
          if (this.state === 'dead') { if (this.dead > 0.7) this.start(); return; }
          const p = ptrPos(cv, e); this.sw = { x: p[0], y: p[1], done: false };
        });
        cv.addEventListener('pointermove', e => {
          const s = this.sw; if (!s || s.done) return; const p = ptrPos(cv, e), dx = p[0] - s.x, dy = p[1] - s.y;
          if (Math.hypot(dx, dy) > 26) { s.done = true; this.act(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'l' : 'r') : (dy < 0 ? 'u' : 'd')); }
        });
        const up = () => { this.sw = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      },
      key(e) {
        if (e.type !== 'keydown') return false; const m = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', Space: 'u', ArrowDown: 'd', KeyS: 'd', Enter: 'go' }[e.code];
        if (!m) return false; if (this.state === 'ready') this.start(); else if (this.state === 'dead') { if (this.dead > 0.7) this.start(); } else if (m !== 'go') this.act(m); return true;
      },
      tick(dt) {
        this.decay(dt); this.t += dt;
        for (const q of this.spk) q.t += dt; this.spk = this.spk.filter(q => q.t < 0.5);
        for (const q of this.pf) q.t += dt; this.pf = this.pf.filter(q => q.t < 1.2);
        for (const q of this.kick) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 60 * dt; } this.kick = this.kick.filter(q => q.t < 0.45);
        if (this.state === 'dead') { this.dead += dt; return; }
        if (this.state !== 'run') { this.run += dt * 6; this.D += dt * 4; return; }
        if (this.crash) { this.crash -= dt; this.guard = Math.min(1, this.guard + dt * 2); if (this.crash <= 0) { this.crash = 0; this.score = Math.floor(this.score); this.best = Math.max(this.best, this.score); QG.save(KEY, this.best); this.state = 'dead'; this.dead = 0; try { JING('over'); } catch (_) {} } return; }
        dt = Math.min(dt, 0.04);
        this.sp = Math.min(24, 10 + this.D / 180); const pD = this.D; this.D += this.sp * dt; this.run += dt * this.sp * 1.1;
        this.px += (this.lane - this.px) * Math.min(1, dt * 14); this.camx += (this.px * 0.55 - this.camx) * Math.min(1, dt * 6);
        const pl = Math.round(this.px);
        for (const o of this.obj) {
          if (o.l !== pl) continue;
          if (o.k === 'train') { if (pD < o.d && this.D >= o.d - 0.1 && this.py < TH - 0.2 && !o.ramp) this.caught('RAN INTO A TRAIN'); }
          else if ((o.k === 'low' || o.k === 'high') && !o.hit && pD < o.d && this.D >= o.d) {
            const yRel = this.py - this.groundAt(o.l, o.d);
            if (o.k === 'low' && yRel < 0.85) { o.hit = 1; this.caught('TRIPPED OVER A BARRIER'); }
            if (o.k === 'high' && !(this.roll > 0 && yRel < 0.6)) { o.hit = 1; this.caught('SMACKED THE BAR'); }
          }
        }
        if (this.crash) return;
        const prevG = this.gnd; this.gnd = Math.max(this.groundAt(pl, this.D), this.groundAt(this.lane, this.D) * (Math.abs(this.px - this.lane) < 0.5 ? 1 : 0));
        if (this.gnd > this.py + 0.4 && this.wallAt(pl, this.D)) { this.caught('RAN INTO A TRAIN'); return; }
        this.vy -= (this.vy > 0 ? 30 : 38) * dt; this.py += this.vy * dt;
        if (this.py <= this.gnd) { if (this.vy < -6) { sfx(180, 0.04, 0.03, 'triangle'); this.puff(8); } this.py = this.gnd; this.vy = 0; } else if (this.gnd > prevG && this.py < this.gnd + 0.05) this.py = this.gnd;
        if (this.py <= this.gnd + 0.02 && Math.random() < dt * 14) this.puff(1);
        if (this.roll > 0) this.roll -= dt;
        if (this.stumble > 0) { this.stumble -= dt; this.guard = Math.min(1, this.guard + dt * 3); } else this.guard = Math.max(0, this.guard - dt * 0.8);
        if (this.mag > 0) this.mag -= dt; if (this.boots > 0) this.boots -= dt;
        for (const o of this.obj) {
          if (o.got) continue;
          if (o.k === 'coin') {
            const dz = o.d - this.D;
            if (this.mag > 0 && dz < 9 && dz > -0.5) { o.d -= Math.min(dz + 0.3, this.sp * dt * 1.4); o.l += (this.px - o.l) * Math.min(1, dt * 8); o.y += (this.py + 0.6 - o.y) * Math.min(1, dt * 8); }
            if (Math.abs(o.d - this.D) < 0.6 && Math.abs(o.l - this.px) < 0.55 && Math.abs(o.y - (this.py + 0.6)) < 1.1) { o.got = 1; this.coins++; sfx(1300 + (this.coins % 5) * 80, 0.04, 0.025, 'sine'); const q = this.P(o.l, o.y, ZP + 0.3); this.spk.push({ x: q[0], y: q[1], t: 0 }); }
          } else if ((o.k === 'mag' || o.k === 'boots') && Math.abs(o.d - this.D) < 0.6 && Math.abs(o.l - this.px) < 0.55 && this.py < o.y + 1.2) {
            o.got = 1; this[o.k] = 10; sfx(880, 0.15, 0.05, 'sine'); sfx(1320, 0.15, 0.04, 'sine'); this.pf.push({ s: o.k === 'mag' ? 'MAGNET!' : 'SUPER JUMP!', t: 0 });
          }
        }
        this.obj = this.obj.filter(o => !o.got && (o.k === 'train' ? o.d + o.len : o.d) > this.D - ZP + 0.6);
        while (this.nextRow < this.D + 120) this.spawn();
        this.score = Math.floor(this.D * 0.8) + this.coins * 5;
      },
      puff(n) { const q = this.P(this.px, this.gnd, ZP); for (let i = 0; i < n; i++) this.kick.push({ x: q[0] + rand(-6, 6), y: q[1] - 1, vx: rand(-14, 14), vy: rand(-26, -8), t: 0 }); },
      P(x, y, z) { z = Math.max(0.25, z); return [this.cx + (x - this.camx) * this.F / z, this.hy + (this.CH - y) * this.F / z]; },
      /* ---------- drawing (all into the low-res buffer) ---------- */
      sky(t) {
        const key = LW + 'x' + LH + ':' + Math.round(this.hy);
        if (skyKey !== key) {
          skyKey = key; const hy = Math.round(this.hy), SW = LW * 2; skyCache = { hy, rows: new Uint32Array(SW * (hy + 1)), SW };
          const R = skyCache.rows, st = W.sky.map(HX);
          for (let y = 0; y <= hy; y++) { const u = y / Math.max(1, hy) * (st.length - 1), i = Math.min(st.length - 2, Math.floor(u)), f = u - i;
            for (let x = 0; x < SW; x++) R[y * SW + x] = f > BAY[(y & 3) * 4 + (x & 3)] ? st[i + 1] : st[i]; }
          for (let i = 0; i < 70; i++) { const x = hs(i, 7) % SW, y = hs(i, 9) % Math.max(1, Math.floor(hy * 0.55)); R[y * SW + x] = (i % 5) ? HX('#cfe0ff') : HX('#ffffff'); }
          const ridge = (base, amp, fr, seed, col, hi, sh) => { for (let x = 0; x < SW; x++) { const u = x / SW * TAU; let hgt = 0; for (let k = 1; k <= 3; k++) hgt += Math.sin(u * fr * k + (hs(seed, k) % 100)) / k; hgt = base + amp * (0.6 + 0.4 * hgt) + ((hs(x >> 1, seed) & 3) - 1.5) * 0.4;
            for (let y = Math.max(0, Math.floor(hy - hgt)); y <= hy; y++) { const d = y - (hy - hgt); R[y * SW + x] = hi != null && d < Math.max(2, hgt * 0.22) ? hi : (sh != null && ((x + y) % 7 === 0 || (Math.sin(u * fr * 3 + seed) > 0.4 && (x + y) & 1)) ? sh : col); } } };
          /* jagged far mountains: overlapping peaks, snow caps, a lit side and a shaded side */
          const PK = []; for (let i = 0; i < 9; i++) PK.push({ x: (hs(i, 41) % SW), h: hy * (0.35 + (hs(i, 43) % 100) / 100 * 0.4), s: 0.7 + (hs(i, 47) % 100) / 100 * 0.6 });
          for (let x = 0; x < SW; x++) { let best = 0, bp = null, bdx = 0; for (const q of PK) { let dx = x - q.x; if (dx > SW / 2) dx -= SW; if (dx < -SW / 2) dx += SW; const hh = q.h - Math.abs(dx) * q.s; if (hh > best) { best = hh; bp = q; bdx = dx; } } if (!bp) continue;
            const top = Math.floor(hy - best), cap = hy - bp.h * 0.62 + ((hs(x, 5) % 3)) + Math.abs(bdx) * 0.15;
            for (let y = Math.max(0, top); y <= hy; y++) R[y * SW + x] = y < cap ? (bdx < 0 ? W.farHi : HX('#c4d4f2')) : (bdx < 0 ? W.far : W.farSh); }
          ridge(hy * 0.12, hy * 0.08, 5, 23, W.mid, null, W.midHi);
          for (let x = 0; x < SW; x += 3) { const ph = hs(x, 31) % 9; if (ph > 5) continue; const th = 5 + (hs(x, 37) % 7); for (let r = 0; r < th; r++) { const hw = Math.floor((r / th) * 2.5); for (let k = -hw; k <= hw; k++) { const xx = (x + k + SW) % SW, yy = hy - th + r; if (yy >= 0) R[yy * SW + xx] = r === 0 ? HX('#cfe0ff') : W.near; } } }
        }
        const S = skyCache, off = Math.floor(((this.camx * 6) % S.SW + S.SW) % S.SW) + Math.floor(S.SW / 4);
        for (let y = 0; y <= S.hy && y < LH; y++) for (let x = 0; x < LW; x++) B32[y * LW + x] = S.rows[y * S.SW + ((x + off) % S.SW)];
        /* aurora, like Moto's winter night */
        const hy = S.hy; for (let x = 0; x < LW; x++) { const u = x + off * 0.5, yc = GY + (hy - GY) * 0.08 + Math.sin(u * 0.045 + t * 0.6) * 5 + Math.sin(u * 0.014 - t * 0.25) * 8; for (let d = 0; d < 16; d++) { const y = Math.floor(yc + d); if (y < 0 || y >= GY + (hy - GY) * 0.45) continue; const dens = (1 - d / 16) * (0.45 + 0.4 * Math.sin(u * 0.08 + t)); if (dens > BAY[(y & 3) * 4 + (x & 3)]) B32[y * LW + x] = d < 3 ? HX('#b8ffe0') : d < 8 ? HX('#4fe0a0') : HX('#2a9a8a'); } }
        /* moon */
        const mx = Math.floor(GX + GW * 0.76 - this.camx * 3), my = Math.floor(GY + (hy - GY) * 0.42); for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) { const d = i * i + j * j; if (d <= 49) PX(mx + i, my + j, d > 36 ? HX('#cfe0ff') : (i - 2) * (i - 2) + (j + 1) * (j + 1) < 6 ? HX('#dde8ff') : HX('#f2f6ff')); }
      },
      ground() {
        const hy = this.hy, F = this.F, CHF = this.CH * F, D = this.D, cx = this.cx, camx = this.camx, sn = W.snow, bal = W.bal;
        for (let y = Math.max(0, Math.floor(hy) + 1); y < LH; y++) {
          const z = CHF / (y + 0.5 - hy); const row = y * LW;
          if (z > ZMAX) { for (let x = 0; x < LW; x++) B32[row + x] = (x + y) & 1 ? W.fog : sn[2]; continue; }
          const za = D - ZP + z, fz = fogAt(z), zf = za - Math.floor(za), sleeper = zf < 0.26, k = z / F, rw = Math.max(0.035, 0.55 * k), zi = Math.floor(za * 5);
          for (let x = 0; x < LW; x++) {
            const X = camx + (x + 0.5 - cx) * k; let c;
            const L = Math.round(X), dl = X - L;
            if (L >= -1 && L <= 1 && Math.abs(dl) < 0.5) {
              const ad = Math.abs(dl);
              if (Math.abs(ad - 0.3) < rw) c = dl * (ad - 0.3) > 0 ? W.railD : W.rail;
              else if (sleeper && ad < 0.44) c = zf < 0.05 ? W.slpS : W.slp;
              else { const h = hs(Math.floor(X * 9), zi); c = (h & 7) < 3 ? sn[3] : bal[h % 3]; }
            } else {
              const h = hs(Math.floor(X * 6), Math.floor(za * 6)); c = (h & 31) === 0 ? sn[0] : (h & 7) < 2 ? sn[2] : sn[1];
              const ax = Math.abs(X); if (ax > 1.5 && ax < 1.62) c = sn[3]; else if (ax >= 1.62 && ax < 1.75) c = W.snowSh;
            }
            if (fz > 0 && fz > BAY[(y & 3) * 4 + (x & 3)]) c = W.fog;
            B32[row + x] = c;
          }
        }
      },
      boxQ(x0, x1, y0, y1, z0, z1, cf, ct, cs, z) {
        z0 = Math.max(0.3, z0); if (z1 <= z0) return null; const P = (x, y, zz) => this.P(x, y, zz), cam = this.camx, f = fogAt(z);
        const fg = c => f > 0 ? BL(c, W.fog, f) : c;
        if (x0 > cam) poly([P(x0, y0, z0), P(x0, y1, z0), P(x0, y1, z1), P(x0, y0, z1)], fg(cs));
        if (x1 < cam) poly([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], fg(cs));
        if (y1 < this.CH) poly([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], fg(ct));
        poly([P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0)], fg(cf)); return fg;
      },
      train(o, z) {
        const Tc = TRAINS[o.c], x0 = o.l - 0.46, x1 = o.l + 0.46, z1 = z + o.len, f = fogAt(z), fg = c => f > 0 ? BL(c, W.fog, f) : c, P = (x, y, zz) => this.P(x, y, Math.max(0.3, zz));
        poly([P(x0 - 0.05, 0, z), P(x1 + 0.05, 0, z), P(x1 + 0.05, 0, z1), P(x0 - 0.05, 0, z1)], fg(W.snowSh));
        if (o.ramp) { const r0 = z - RAMP; if (z > 0.35) { poly([P(x0, 0, r0), P(x1, 0, r0), P(x1, TH, z), P(x0, TH, z)], fg(HX('#8c5a3b'))); for (let k = 1; k < 7; k++) { const t = k / 7, zz = r0 + (z - r0) * t; if (zz < 0.35) continue; const a = P(x0, TH * t, zz), b = P(x1, TH * t, zz + 0.12); poly([a, [b[0], a[1]], b, [a[0], b[1]]], fg(k % 2 ? HX('#f2f8ff') : HX('#5c3825'))); } } }
        this.boxQ(x0, x1, 0, TH, z, z1, Tc[0], W.snow[1], Tc[1], z);
        if (TH < this.CH) { const zs = Math.max(0.3, z); poly([P(x0, TH, zs), P(x0 + 0.07, TH, zs), P(x0 + 0.07, TH, z1), P(x0, TH, z1)], fg(Tc[0])); poly([P(x1 - 0.07, TH, zs), P(x1, TH, zs), P(x1, TH, z1), P(x1 - 0.07, TH, z1)], fg(Tc[0])); }
        /* snow on the roof: lighter front lip, car joints, roof vents */
        if (TH < this.CH) { for (let k = 0; k <= o.len; k += 5) { const zz = z + k; if (zz < 0.35 || zz > ZMAX) continue; poly([P(x0, TH, zz), P(x1, TH, zz), P(x1, TH, zz + 0.3), P(x0, TH, zz + 0.3)], fg(W.snow[3])); if (k + 2.5 < o.len) { const u = zz + 2.2; poly([P(o.l - 0.18, TH, u), P(o.l + 0.18, TH, u), P(o.l + 0.18, TH + 0.16, u), P(o.l - 0.18, TH + 0.16, u)], fg(HX('#8b92a3'))); poly([P(o.l - 0.18, TH + 0.16, u), P(o.l + 0.18, TH + 0.16, u), P(o.l + 0.18, TH + 0.16, u + 0.5), P(o.l - 0.18, TH + 0.16, u + 0.5)], fg(W.snow[0])); } } }
        /* windows on the visible side */
        const sx = x0 > this.camx ? x0 : x1 < this.camx ? x1 : null;
        if (sx != null) { for (let wz = z + 0.7; wz < z1 - 1.2; wz += 2.4) { if (wz < 0.35 || wz > ZMAX) continue; poly([P(sx, 0.85, wz), P(sx, 1.4, wz), P(sx, 1.4, wz + 1.3), P(sx, 0.85, wz + 1.3)], fg(W.win)); poly([P(sx, 1.28, wz), P(sx, 1.4, wz), P(sx, 1.4, wz + 1.3), P(sx, 1.28, wz + 1.3)], fg(W.winD)); }
          poly([P(sx, 0.5, z), P(sx, 0.6, z), P(sx, 0.6, z1), P(sx, 0.5, z1)], fg(Tc[2])); }
        if (z > 0.35) {
          const q = (xa, xb, ya, yb, c) => poly([P(xa, ya, z), P(xb, ya, z), P(xb, yb, z), P(xa, yb, z)], fg(c));
          q(x0 + 0.1, x1 - 0.1, 0.95, 1.5, W.glass); q(x0 + 0.1, x0 + 0.3, 1.3, 1.5, W.glassH); q(x0, x1, 0.55, 0.65, Tc[2]); q(x0, x1, 1.62, TH, W.snow[0]);
          q(x0 + 0.08, x0 + 0.24, 0.25, 0.4, W.lamp); q(x1 - 0.24, x1 - 0.08, 0.25, 0.4, W.lamp); q(o.l - 0.1, o.l + 0.1, 0.05, 0.3, Tc[1]);
        }
      },
      barrier(o, z) {
        const g = this.groundAt(o.l, o.d), x0 = o.l - 0.45, x1 = o.l + 0.45, f = fogAt(z), fg = c => f > 0 ? BL(c, W.fog, f) : c, P = (x, y) => this.P(x, y, z), q = (xa, xb, ya, yb, c) => poly([P(xa, ya), P(xb, ya), P(xb, yb), P(xa, yb)], fg(c));
        if (z < 0.35) return;
        if (o.k === 'low') { q(x0 + 0.06, x0 + 0.13, g, g + 0.5, HX('#4b4d5c')); q(x1 - 0.13, x1 - 0.06, g, g + 0.5, HX('#4b4d5c')); for (let i = 0; i < 6; i++) q(x0 + i * 0.15, x0 + (i + 1) * 0.15, g + 0.45, g + 0.78, i % 2 ? W.white : W.red); q(x0 - 0.02, x1 + 0.02, g + 0.78, g + 0.86, W.snow[0]); }
        else { q(x0, x0 + 0.08, g, g + 1.75, HX('#4b4d5c')); q(x1 - 0.08, x1, g, g + 1.75, HX('#4b4d5c')); for (let i = 0; i < 6; i++) q(x0 + i * 0.15, x0 + (i + 1) * 0.15, g + 1.05, g + 1.45, i % 2 ? HX('#1a1222') : W.gold); q(x0 - 0.03, x1 + 0.03, g + 1.45, g + 1.55, W.snow[0]); q(x0 + 0.3, x1 - 0.3, g + 1.7, g + 1.85, W.lamp); }
      },
      coin(o, z) {
        if (z < 0.4) return; const q = this.P(o.l, o.y, z), r = Math.max(1, 0.2 * this.F / z), sxk = Math.max(0.12, Math.abs(Math.cos(this.t * 5 + o.d))), f = fogAt(z), fg = c => f > 0 ? BL(c, W.fog, f) : c;
        const cx = Math.round(q[0]), cy = Math.round(q[1]), R = Math.round(r), rx = r * sxk, o1 = fg(W.goldD), m = fg(W.gold), h = fg(W.goldH);
        for (let j = -R; j <= R; j++) { const hw = rx * Math.sqrt(Math.max(0, 1 - (j * j) / (r * r))); const a = Math.round(cx - hw), b = Math.round(cx + hw); for (let x = a; x <= b; x++) PX(x, cy + j, (x === a || x === b || Math.abs(j) === R) ? o1 : (x - cx < -rx * 0.3 && j < 0) ? h : m); }
      },
      draw() {
        const c = this.ctx; this.geom(); if (!this.W || !this.H) return; ensureBuf(this.W, this.H, PSZ); this.geom();
        const t = this.t, D = this.D, Z = d => d - D + ZP;
        let shx = 0, shy = 0; if (this.shake > 0) { shx = Math.round(rand(-1, 1) * this.shake * 3); shy = Math.round(rand(-1, 1) * this.shake * 2); }
        const cx0 = this.cx, hy0 = this.hy; this.cx += shx; this.hy += shy;
        this.sky(t); this.ground();
        /* everything with depth, back to front: scenery (computed from the distance, nothing stored), trains, barriers, coins */
        const L = [];
        const k0 = Math.floor((D - ZP) / 2.6), k1 = Math.floor((D - ZP + ZMAX) / 2.6);
        for (let k = k0; k <= k1; k++) for (const side of [-1, 1]) { const h = hs(k, side + 5); if ((h & 7) > 4) continue; const ty = (h >>> 4) % SCEN.length, zz = Z(k * 2.6 + ((h >>> 8) & 7) * 0.2); if (zz < 0.5 || zz > ZMAX) continue; const X = side * (2.1 + ((h >>> 12) % 100) / 100 * 2.6 + (ty === 6 ? 1.6 : 0)); L.push({ z: zz, f: () => { const q = this.P(X, 0, zz), s = SCH[ty] * this.F / zz / SCEN[ty].h, sp = SCEN[ty]; if (ty === 3) { const g = this.P(X, 2.55, zz), r = Math.max(2, 0.5 * this.F / zz); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j < r * r && BAY[((g[1] + j) & 3) * 4 + ((g[0] + i) & 3)] < 0.35 * (1 - (i * i + j * j) / (r * r))) PX(g[0] + i, g[1] + j, W.lamp); } blitS(sp, q[0], q[1], s, fogAt(zz), side > 0 && ty !== 5); } }); }
        for (const o of this.obj) { const z = Z(o.d); if (z > ZMAX + 2 || (o.k !== 'train' && z < 0.3)) continue; if (o.k === 'train') L.push({ z: z + (z < ZP ? o.len : 0), f: () => this.train(o, z) }); else if (o.k === 'low' || o.k === 'high') L.push({ z, f: () => this.barrier(o, z) }); else if (o.k === 'coin') L.push({ z, f: () => this.coin(o, z) }); else L.push({ z, f: () => { if (z < 0.4) return; const q = this.P(o.l, o.y, z), s = 0.55 * this.F / z / 18, b = Math.sin(t * 4) * 2; blitS(o.k === 'mag' ? MAG : BOOT, q[0], q[1] + b + 9 * s, s, fogAt(z)); } }); }
        L.sort((a, b) => b.z - a.z);
        let drawnP = false;
        const player = () => {
          const sh = this.P(this.px, this.gnd, ZP), pp = this.P(this.px, this.py, ZP), sc = Math.max(1, Math.round(1.1 * this.F / ZP / 44));
          const air = this.py > this.gnd + 0.05, sr = Math.round(10 * sc * (1 - Math.min(0.5, (this.py - this.gnd) * 0.2)));
          for (let j = -2; j <= 2; j++) for (let i = -sr; i <= sr; i++) if (i * i / (sr * sr) + j * j / 6 < 1 && ((i + j) & 1)) PX(Math.round(sh[0]) + i, Math.round(sh[1]) + j, W.snowSh);
          if (this.roll > 0 && !this.crash) { const g = BALL; blitR(g, pp[0], pp[1] - 13 * sc, this.run * 1.6); }
          else { const fr = air ? JUMP : RUN[Math.floor(this.run * 0.9) % 4]; blitS(fr, pp[0], pp[1] + 2, sc, 0); }
          for (const q of this.kick) PX(Math.round(q.x), Math.round(q.y), q.t < 0.2 ? W.white : W.snow[2]);
        };
        for (const it of L) { if (!drawnP && it.z < ZP) { player(); drawnP = true; } it.f(); }
        if (!drawnP) player();
        /* the guard and his dog, closing in after a stumble */
        if (this.guard > 0.02 && this.state !== 'ready') { const gz = ZP - 0.5 - (1 - this.guard) * 1.6, gq = this.P(this.px + 0.4, 0, Math.max(0.7, gz)), s = Math.max(1, Math.round(1.6 * this.F / Math.max(0.7, gz) / 60)), b = Math.abs(Math.sin(this.run)) * 2; blitS(GUARD, gq[0] + 6, gq[1] + 18 - b, s, 0); blitS(DOG, gq[0] - 26 * s, gq[1] + 20 - b, s, 0); }
        /* snowfall: flakes drift down and stream outward from the vanishing point with the speed */
        if (!this.flakes.length) for (let i = 0; i < 90; i++) this.flakes.push({ x: Math.random(), y: Math.random(), par: 0.4 + Math.random() * 0.8, ph: Math.random() * TAU });
        const now = performance.now(), fdt = Math.min(0.05, (now - (this._lt || now)) / 1000); this._lt = now; const spd = this.state === 'run' && !this.crash ? this.sp : 3;
        for (const f of this.flakes) { const X = f.x * LW, Y = f.y * LH, vx = (X - this.cx) / LW * spd * 0.05 * f.par + Math.sin(t + f.ph) * 0.01, vy = 0.06 * f.par + (Y - this.hy) / LH * spd * 0.03 * f.par;
          f.x += vx * fdt; f.y += vy * fdt; if (f.y > 1 || f.x < 0 || f.x > 1) { f.x = Math.random(); f.y = Math.random() * 0.3; } const xx = Math.round(f.x * LW), yy = Math.round(f.y * LH); PX(xx, yy, W.white); if (f.par > 1) { PX(xx + 1, yy, W.white); PX(xx, yy + 1, W.snow[1]); } }
        for (const q of this.spk) { const r = Math.round(2 + q.t * 10), cc = q.t < 0.25 ? W.goldH : W.gold; PX(q.x, q.y - r, cc); PX(q.x, q.y + r, cc); PX(q.x - r, q.y, cc); PX(q.x + r, q.y, cc); }
        this.cx = cx0; this.hy = hy0;
        this.hud(t);
        if (this.flash > 0) DIM(0, 0, LW, LH, 1 + this.flash * 0.6);
        lx.putImageData(img, 0, 0); c.save(); c.imageSmoothingEnabled = false; c.drawImage(lc, -this.ox, -this.oy, LW * PSZ, LH * PSZ); c.restore();
      },
      win(x, y, w, h) { BOX(x, y, w, h, HX('#16243f'), HX('#cfe0ff'), HX('#2d4a78')); RF(x + 2, y + h - 2, w - 4, 1, HX('#0c1828')); },
      hud(t) {
        const x0 = Math.floor(GX), y0 = Math.floor(GY), gw = Math.floor(GW), gh = Math.floor(GH), cxm = x0 + Math.floor(gw / 2);
        if (this.state === 'run') {
          this.win(x0 + 4, y0 + 4, 40, 13); for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= 10) PX(x0 + 11 + i, y0 + 10 + j, i * i + j * j > 6 ? W.goldD : i < 0 && j < 0 ? W.goldH : W.gold); PT(this.coins, x0 + 17, y0 + 8, 1, W.white);
          PT(String(Math.floor(this.score)).padStart(6, '0'), x0 + gw - 6, y0 + 5, 2, W.white, W.ink, 'r'); PT('BEST ' + this.best, x0 + gw - 6, y0 + 18, 1, W.ui, W.ink, 'r');
          let iy = y0 + 22; const bar = (lbl, v, col) => { PT(lbl, x0 + 5, iy, 1, col, W.ink); RF(x0 + 5, iy + 7, 30, 2, HX('#16243f')); RF(x0 + 5, iy + 7, Math.round(30 * v / 10), 2, col); iy += 12; };
          if (this.mag > 0) bar('MAGNET', this.mag, HX('#ff7464')); if (this.boots > 0) bar('SUPER JUMP', this.boots, HX('#3ddc84'));
          for (const q of this.pf) { const y = y0 + gh * 0.36 - q.t * 10; if (q.t < 1 || ((t * 10) | 0) % 2) PT(q.s, cxm, y, 2, W.goldH, W.ink, 'c'); }
          if (this.stumble > 0 && ((t * 6) | 0) % 2) PT('WATCH OUT!', cxm, y0 + gh * 0.24, 1, HX('#ff7464'), W.ink, 'c');
        } else if (this.state === 'ready') {
          DIM(0, 0, LW, LH, 0.72); const bw = Math.min(gw - 12, 150), bx = cxm - Math.floor(bw / 2), by = y0 + Math.floor(gh * 0.2);
          PT('RAIL DASH', cxm, by, 3, W.white, W.ink, 'c'); PT('THE WINTER LINE', cxm, by + 20, 1, W.ui, W.ink, 'c');
          this.win(bx, by + 34, bw, 58); const lines = ['SWIPE < > TO SWITCH TRACK', 'SWIPE UP TO JUMP', 'SWIPE DOWN TO ROLL', 'RUN ON TOP OF THE TRAINS']; lines.forEach((s, i) => PT(s, cxm, by + 41 + i * 12, 1, i === 3 ? W.goldH : W.white, null, 'c'));
          if (((t * 2.5) | 0) % 2) PT('TAP TO RUN', cxm, by + 102, 2, W.goldH, W.ink, 'c'); if (this.best) PT('BEST ' + this.best, cxm, by + 120, 1, W.ui, W.ink, 'c');
        } else if (this.state === 'dead') {
          DIM(0, 0, LW, LH, 0.6); const bw = Math.min(gw - 12, 150), bx = cxm - Math.floor(bw / 2), by = y0 + Math.floor(gh * 0.24);
          this.win(bx, by, bw, 78); PT('CAUGHT!', cxm, by + 7, 2, HX('#ff7464'), W.ink, 'c'); PT(this.msg || '', cxm, by + 22, 1, W.ui, null, 'c');
          PT('SCORE', bx + 10, by + 36, 1, W.white); PT(Math.floor(this.score), bx + bw - 10, by + 36, 1, W.white, null, 'r');
          PT('COINS', bx + 10, by + 48, 1, W.white); PT(this.coins, bx + bw - 10, by + 48, 1, W.gold, null, 'r');
          PT('BEST', bx + 10, by + 60, 1, W.white); PT(this.best, bx + bw - 10, by + 60, 1, this.score >= this.best && this.score > 0 ? W.goldH : W.white, null, 'r');
          if (this.dead > 0.7 && ((t * 2.5) | 0) % 2) PT('TAP TO RUN AGAIN', cxm, by + 88, 1, W.goldH, W.ink, 'c');
        }
      }
    }, MIX);
  }
  skin('raildash', { bg: ['#2d4a78', '#b5cdef'], pat: 'none', fg: '#ffffff', dim: '#cfe0ff', panel: '#16243f', pfg: '#ffffff', dark: true, line: '#cfe0ff', lw: 0, r: 0, pal: ['#ff7a2a', '#2f7bff', '#ffd23f', '#3ddc84'], good: '#ffe14d', bad: '#ff7464', font: '"Press Start 2P","Courier New",monospace', fw: 400, fs: 0.6, mono: '"Press Start 2P","Courier New",monospace', mw: 400, ms: 0.5, veil: 'rgba(22,36,63,.6)', vfg: '#ffffff', slide: '#16243f', sbgc: '#16243f', sfg: '#ffffff', sdim: '#9ad8ff', stag: '#ffd23f', tsize: 22, tfw: 400, tls: '0', frame: '' });
  NEW_SLIDES.push(mk(makeRailDash(SKINS.raildash), 'Rail Dash', SKINS.raildash, 'Run the snowy train yard under the northern lights. Swipe between three tracks, jump the barriers, roll under the bars and climb the ramps to run on top of the trains. Bump into anything and the yard guard and his husky get closer.', '#endlessrunner #pixelart #winter #trains', 26.8e9, 4.1e9, 3.7e9, 'rails'));

