  /* ===== Greg World: Moto Seasons-style pixel platformer with an overworld map (4 seasons, 16 courses, 4 forts with bosses) ===== */
  function makeGregWorld(sk) {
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

    const OUT = HX('#1a1222');
    const C_ = { red: HX('#e8312f'), redH: HX('#ff7464'), redD: HX('#a51d2a'), wht: HX('#f6f4ef'), sil: HX('#d4d9e2'), silD: HX('#8b92a3'), eng: HX('#4b4d5c'), engH: HX('#787b8e'), blk: HX('#25212c'), seat: HX('#2b2733'), seatH: HX('#4a4456'),
      jer: HX('#2f7bff'), jerH: HX('#7fb2ff'), jerD: HX('#1f4fb8'), pant: HX('#27304a'), pantH: HX('#3d4a6e'), boot: HX('#1f1d26'), helm: HX('#fbfbfb'), helmS: HX('#ff3b3b'), visor: HX('#1d2d4a'), visH: HX('#7fd3ff'), glove: HX('#1c1a22'), skin: HX('#f2c49a'), yel: HX('#ffd23f') };
    const BIKE = mkSpr(40, 22, 20, 17, ({ put, line, rect }) => {
      line(-10, 0, -2, -3, C_.eng, 2); line(-9, -1, -3, -3, C_.engH, 1);
      line(-2, -3, -11, -8, C_.silD, 1); rect(-17, -10, 7, 2, C_.sil); rect(-17, -10, 1, 2, C_.blk); rect(-15, -10, 4, 1, C_.wht);
      rect(-5, -6, 7, 5, C_.eng); rect(-4, -5, 5, 1, C_.engH); rect(-4, -3, 5, 1, C_.engH); rect(-1, -2, 2, 1, C_.blk);
      line(-3, -6, -11, -10, C_.blk, 1);
      rect(-12, -12, 10, 2, C_.seat); rect(-11, -12, 8, 1, C_.seatH);
      line(-19, -13, -11, -10, C_.red, 2); put(-19, -14, C_.red); line(-18, -14, -12, -12, C_.redH, 1);
      rect(-10, -10, 6, 3, C_.wht); put(-8, -9, C_.blk); put(-7, -9, C_.blk);
      rect(-2, -13, 7, 4, C_.red); rect(-1, -13, 5, 1, C_.redH); rect(-2, -11, 7, 1, C_.wht); rect(1, -9, 4, 4, C_.redD); rect(2, -9, 2, 3, C_.red);
      line(4, -10, 0, -4, C_.blk, 1);
      line(10, 0, 6, -12, C_.sil, 2); line(10, 0, 8, -5, C_.silD, 2);
      line(4, -15, 8, -14, C_.blk, 1); put(3, -15, C_.blk);
      line(7, -8, 15, -7, C_.red, 2); line(8, -9, 14, -8, C_.redH, 1);
      rect(6, -12, 3, 3, C_.wht); put(7, -11, C_.yel);
    }, OUT);
    // rider: origin is the seat particle. poses: 0 neutral, 1 lean back, 2 lean forward, 3 crash
    const POSES = [
      { hip: [-1, 0], knee: [4, 2], foot: [2, 7], sh: [2, -6], head: [3.5, -9.5], elb: [5, -4], hand: [8, -3] },
      { hip: [-3, 0], knee: [3, 2], foot: [2, 7], sh: [-1, -6], head: [-0.5, -9.8], elb: [3, -5], hand: [8, -3] },
      { hip: [0, -1], knee: [5, 1], foot: [2, 7], sh: [5, -5], head: [7, -7.5], elb: [6, -2], hand: [8, -3] },
      { hip: [0, 0], knee: [4, 4], foot: [6, 7], sh: [-1, -6], head: [-2, -9.5], elb: [-5, -6], hand: [-7, -9] }
    ];
    const RIDER = POSES.map(P => mkSpr(26, 26, 12, 14, ({ put, line, disc }) => {
      line(P.knee[0], P.knee[1], P.foot[0], P.foot[1], C_.pant, 2); line(P.hip[0], P.hip[1], P.knee[0], P.knee[1], C_.pant, 2); line(P.hip[0], P.hip[1] - 1, P.knee[0], P.knee[1] - 1, C_.pantH, 1);
      line(P.foot[0] - 1, P.foot[1], P.foot[0] + 1, P.foot[1], C_.boot, 2);
      line(P.hip[0], P.hip[1], P.sh[0], P.sh[1], C_.jer, 3); line(P.hip[0] + 1, P.hip[1] - 1, P.sh[0] + 1, P.sh[1], C_.jerD, 1); line(P.hip[0] - 1, P.hip[1] - 1, P.sh[0] - 0.5, P.sh[1], C_.jerH, 1);
      line(P.sh[0], P.sh[1], P.elb[0], P.elb[1], C_.jer, 2); line(P.elb[0], P.elb[1], P.hand[0], P.hand[1], C_.jerD, 1); put(P.hand[0], P.hand[1], C_.glove);
      disc(P.head[0], P.head[1], 2.9, C_.helm); line(P.head[0] - 2.4, P.head[1] - 1, P.head[0] + 1.5, P.head[1] - 2.6, C_.helmS, 1);
      put(P.head[0] + 1, P.head[1], C_.visor); put(P.head[0] + 2, P.head[1], C_.visor); put(P.head[0] + 2, P.head[1] - 1, C_.visH); put(P.head[0] + 2, P.head[1] + 1, C_.visor);
      line(P.head[0] + 1.5, P.head[1] + 1.8, P.head[0] + 3.4, P.head[1] + 1.4, C_.helmS, 1);
    }, OUT));
    const BARREL = mkSpr(12, 14, 6, 13, ({ rect, put }) => {
      rect(-4, -11, 8, 11, C_.red); rect(-3, -11, 2, 11, C_.redH); rect(2, -11, 2, 11, C_.redD);
      rect(-4, -9, 8, 1, C_.redD); rect(-4, -3, 8, 1, C_.redD); rect(-4, -8, 8, 4, C_.yel); rect(-1, -7, 2, 2, C_.blk); put(-3, -8, HX('#fff3a0'));
      rect(-3, -12, 6, 1, C_.silD);
    }, OUT);
    const STAR = [[2, 0], [1, 1], [2, 1], [3, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [1, 3], [2, 3], [3, 3], [1, 4], [3, 4]];
    const drawStarK = (x, y, k, c, o) => { x = Math.floor(x); y = Math.floor(y); if (o != null) STAR.forEach(([a, b]) => RF(x + a * k - 1, y + b * k - 1, k + 2, k + 2, o)); STAR.forEach(([a, b]) => RF(x + a * k, y + b * k, k, k, c)); };
    const drawStar = (x, y, c, o) => { x = Math.floor(x); y = Math.floor(y); if (o != null) STAR.forEach(([a, b]) => { PX(x + a - 1, y + b, o); PX(x + a + 1, y + b, o); PX(x + a, y + b - 1, o); PX(x + a, y + b + 1, o); }); STAR.forEach(([a, b]) => PX(x + a, y + b, c)); };
    const drawLock = (x, y, c) => { RF(x + 1, y, 3, 1, c); RF(x, y + 1, 1, 2, c); RF(x + 4, y + 1, 1, 2, c); RF(x, y + 3, 5, 3, c); };

    /* ---------- the four seasons ---------- */
    const SEAS = {
      spring: { name: 'SPRING', sky: ['#5fb8ff', '#9ad8ff', '#d9f6ff'], sun: '#fff3a8', cloud: '#ffffff', cloudSh: '#cfe9ff', far: '#86b6dc', farHi: '#a7cfee', mid: '#62bb57', midHi: '#88d870', near: '#3b8a45',
        grass: ['#b9f27e', '#6ed24f', '#4cab3c'], dirt: ['#8c5a3b', '#76492f', '#5c3825'], speck: '#a97a52', speck2: '#4e2f20', plat: 'wood', tree: 'blossom', fx: 'petal', ui: '#ff8fc8', tab: '#6ed24f' },
      summer: { name: 'SUMMER', sky: ['#2a7bff', '#69b4ff', '#ffe4a6'], sun: '#fff0a0', cloud: '#ffffff', cloudSh: '#ffe0c0', far: '#d48a5c', farHi: '#eca674', mid: '#e8b866', midHi: '#f6d08c', near: '#c48744',
        grass: ['#fff6c2', '#f3d282', '#e2b762'], dirt: ['#daa45c', '#c68c4a', '#a9733b'], speck: '#eab976', speck2: '#9a6634', plat: 'stone', tree: 'cactus', fx: 'heat', ui: '#ffd23f', tab: '#ffb13d', strata: true },
      fall: { name: 'FALL', sky: ['#3d2c74', '#a1528a', '#ffa45c'], sun: '#ffcf70', cloud: '#ffb47a', cloudSh: '#c46a7a', far: '#6f4a86', farHi: '#8e639e', mid: '#a84e2e', midHi: '#cf6b38', near: '#55242e',
        grass: ['#f0c64e', '#cf9a2c', '#9c7020'], dirt: ['#6e4128', '#593320', '#45271a'], speck: '#8a5634', speck2: '#331c12', plat: 'wood', tree: 'autumn', fx: 'leaf', ui: '#ff8a3d', tab: '#ff7a2a' },
      winter: { name: 'WINTER', sky: ['#22386e', '#5675b4', '#b5cdef'], sun: '#f2f6ff', cloud: '#e8f0ff', cloudSh: '#a9bde0', far: '#7088bc', farHi: '#ffffff', mid: '#2e4b6e', midHi: '#5a7aa0', near: '#1c3150',
        grass: ['#ffffff', '#e6f2ff', '#bcd5f2'], dirt: ['#566a8e', '#46587c', '#374767'], speck: '#7a8fb5', speck2: '#2c3a58', plat: 'ice', tree: 'pine', fx: 'snow', ui: '#9ad8ff', tab: '#8fd0ff', stars: true }
    };
    const NIGHT = {
      spring: { sky: ['#101a40', '#2c3f7a', '#6b7fc0'], far: '#34467e', farHi: '#4a5c96', mid: '#2a5a4a', midHi: '#3d7a5e', near: '#15302a', sun: '#f6f1d0', cloud: '#5a6aa0', cloudSh: '#3a4a80', stars: true, moon: true },
      summer: { sky: ['#1e1446', '#7a3a78', '#ff8a5a'], far: '#5a2f52', farHi: '#7a4466', mid: '#a85a4a', midHi: '#c8745a', near: '#4a2234', sun: '#ffd27a', cloud: '#ff9a7a', cloudSh: '#a8506a', stars: true },
      fall: { sky: ['#0c0c24', '#26204a', '#523a6a'], far: '#2e2648', farHi: '#3e335c', mid: '#4a2a2a', midHi: '#643a30', near: '#1c1018', sun: '#ffe9b0', cloud: '#3a3456', cloudSh: '#2a2440', stars: true, moon: true },
      winter: { sky: ['#060b20', '#14244a', '#2d4a78'], far: '#24345e', farHi: '#cfe0ff', mid: '#16283e', midHi: '#2c4460', near: '#0c1828', sun: '#eef4ff', cloud: '#2a3a5e', cloudSh: '#1c2846', stars: true, moon: true, aurora: true }
    };
    const palCache = {};
    const pal = (id, night) => { const key = id + (night ? 'n' : ''); if (palCache[key]) return palCache[key]; const s = Object.assign({}, SEAS[id], night ? NIGHT[id] : {}); const P = { id, name: s.name, raw: s };
      ['sun', 'cloud', 'cloudSh', 'far', 'farHi', 'mid', 'midHi', 'near', 'speck', 'speck2', 'ui', 'tab'].forEach(k => P[k] = HX(s[k])); P.grass = s.grass.map(HX); P.dirt = s.dirt.map(HX);
      P.sky = s.sky; P.stars = !!s.stars; P.moon = !!s.moon; P.aurora = !!s.aurora; P.night = !!night; P.tree = s.tree; P.fx = s.fx; P.plat = s.plat; P.strata = !!s.strata;
      if (night) { P.grass = id === 'winter' ? ['#e4ecff', '#b9c9ef', '#8ea4d6'].map(HX) : P.grass.map(c => DK(c, 0.62)); P.dirt = P.dirt.map(c => DK(c, 0.6)); P.speck = DK(P.speck, 0.6); P.speck2 = DK(P.speck2, 0.6); }
      P.skyRows = null; P.trees = mkTrees(s.tree, night); palCache[key] = P; return P; };
    function mkTrees(kind, night) { const f = night ? 0.55 : 1, T = [];
      const c = h => DK(HX(h), f);
      if (kind === 'blossom') for (let v = 0; v < 3; v++) T.push(mkSpr(13, 15, 6, 14, ({ rect, disc, put }) => { rect(-1, -6, 2, 6, c('#7a4a32')); put(1, -4, c('#5a3424')); const cc = [c('#ffb3d9'), c('#ff8fc8'), c('#ffd1e8')][v]; disc(0, -9, 4.6 + v * 0.4, cc); disc(-2, -10, 2.2, c('#ffd8ec')); put(2, -8, c('#e86aa8')); put(-3, -7, c('#e86aa8')); put(1, -12, c('#ffffff')); }));
      if (kind === 'cactus') { T.push(mkSpr(11, 16, 5, 15, ({ rect, put }) => { rect(-1, -13, 3, 13, c('#3f9a4a')); rect(0, -13, 1, 13, c('#66c46a')); rect(-4, -9, 2, 4, c('#3f9a4a')); rect(-3, -6, 2, 1, c('#3f9a4a')); rect(3, -11, 2, 5, c('#3f9a4a')); rect(2, -7, 2, 1, c('#3f9a4a')); put(0, -14, c('#ff6b9a')); })); T.push(mkSpr(13, 14, 6, 13, ({ rect, line }) => { line(0, 0, 1, -10, c('#8a6a3a'), 2); rect(-5, -12, 11, 2, c('#3faa5a')); line(1, -11, -5, -8, c('#3faa5a'), 1); line(1, -11, 6, -8, c('#3faa5a'), 1); rect(-1, -10, 2, 2, c('#7a4a2a')); })); }
      if (kind === 'autumn') for (let v = 0; v < 3; v++) T.push(mkSpr(13, 15, 6, 14, ({ rect, disc, put }) => { rect(-1, -6, 2, 6, c('#4a2c1e')); const cc = [c('#ff7a2a'), c('#e8432e'), c('#ffc23a')][v]; disc(0, -9, 4.6 + v * 0.3, cc); disc(-1.5, -10.5, 2.2, DK(cc, 1.25)); put(2, -7, DK(cc, 0.7)); put(-3, -8, DK(cc, 0.7)); }));
      if (kind === 'pine') for (let v = 0; v < 2; v++) T.push(mkSpr(13, 18, 6, 17, ({ rect, line }) => { rect(-1, -3, 2, 3, c('#3a2a24')); for (let i = 0; i < 4; i++) { const y = -3 - i * 3, hw = 5 - i; rect(-hw, y - 2, hw * 2 + 1, 2, c(v ? '#1f5a4a' : '#24644f')); line(-hw, y - 2, hw, y - 2, c('#f2f8ff'), 1); } rect(0, -16, 1, 2, c('#f2f8ff')); }));
      return T; }
    function initWeather() { M.wx = []; const fx = M.P ? M.P.fx : 'none', n = fx === 'snow' ? 70 : fx === 'heat' ? 18 : fx === 'none' ? 0 : 34; for (let i = 0; i < n; i++) M.wx.push({ x: Math.random() * 400, y: Math.random() * 500, par: 0.5 + Math.random() * 0.6, ph: Math.random() * TAU, k: Math.floor(Math.random() * 3) }); M.wcx = null; }
    const LEAF = ['#ff7a2a', '#e8432e', '#ffc23a'].map(HX), PETAL = ['#ffb3d9', '#ff8fc8', '#ffffff'].map(HX);
    function drawWeather(P, dt, CX, CY, t) { if (!M.wx.length) return; if (M.wcx == null) { M.wcx = CX; M.wcy = CY; } const ddx = CX - M.wcx, ddy = CY - M.wcy; M.wcx = CX; M.wcy = CY; const fx = P.fx, Wd = LW + 20, Hd = LH + 20;
      for (const f of M.wx) { f.x -= ddx * f.par; f.y -= ddy * f.par; f.ph += dt * 2;
        if (fx === 'snow') { f.x += (-8 + Math.sin(f.ph) * 6) * dt * f.par; f.y += 18 * f.par * dt; } else if (fx === 'heat') { f.x -= 70 * dt * f.par; f.y += Math.sin(f.ph * 2) * 4 * dt; } else { f.x += (-18 + Math.sin(f.ph) * 10) * dt; f.y += (12 + Math.cos(f.ph * 1.3) * 6) * dt; }
        f.x = ((f.x % Wd) + Wd) % Wd; f.y = ((f.y % Hd) + Hd) % Hd; const X = Math.floor(f.x) - 10, Y = Math.floor(f.y) - 10;
        if (fx === 'snow') { const c = P.night ? HX('#cfe0ff') : HX('#ffffff'); PX(X, Y, c); if (f.par > 0.85) { PX(X + 1, Y, c); PX(X, Y + 1, c); PX(X + 1, Y + 1, c); } }
        else if (fx === 'heat') { const c = HX(P.night ? '#a8785a' : '#fff0c0'); PX(X, Y, c); PX(X + 1, Y, c); }
        else { const c = fx === 'leaf' ? LEAF[f.k] : PETAL[f.k], c2 = P.night ? DK(c, 0.6) : c; if (Math.sin(f.ph * 1.7) > 0) { PX(X, Y, c2); PX(X + 1, Y, c2); } else { PX(X, Y, c2); PX(X, Y + 1, c2); } } } }

    /* ---------- scenery ---------- */
    const CLOUDS = []; { const r = mulberry(11); for (let i = 0; i < 7; i++) { const w = 26 + Math.floor(r() * 24), h = 11 + Math.floor(r() * 5), m = new Uint8Array(w * h), bl = []; for (let k = 0; k < 4; k++) bl.push([w * (0.18 + 0.64 * r()), h * (0.5 + 0.2 * r()), h * (0.32 + 0.22 * r())]); bl.push([w * 0.5, h * 0.62, h * 0.4]);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (y > h * 0.86) continue; let ins = false; for (const b of bl) if ((x + 0.5 - b[0]) ** 2 / 1.7 + (y + 0.5 - b[1]) ** 2 < b[2] * b[2]) { ins = true; break; } if (ins) m[y * w + x] = y > h * 0.64 ? 2 : 1; } CLOUDS.push({ w, h, m, x: r() * 520, y: r() }); } }
    const STARS = []; { const r = mulberry(5); for (let i = 0; i < 80; i++) STARS.push([r(), r() * 0.6, r()]); }
    const tri = x => { const f = x - Math.floor(x); return 1 - 2 * Math.abs(f - 0.5); };
    const farH = (P, u) => P.id === 'summer' ? (() => { const cw = 96, ci = Math.floor(u / cw), lo = u - ci * cw, hh = hs(ci, 13); if (hh % 3 === 0) return 12 + 3 * Math.sin(u * 0.05); const H = 26 + (hh >> 4) % 22, a0 = 8 + (hh >> 9) % 14, a1 = cw - 6 - (hh >> 12) % 14, k = Math.max(0, Math.min(1, Math.min(lo - a0, a1 - lo) / 4)); return 12 + (H - 12) * k - ((lo - a0 > 4 && a1 - lo > 4 && (hs(u >> 1, 3) % 9 === 0)) ? 1 : 0); })() : 18 + 22 * tri(u / 96) + 11 * tri(u / 41 + 0.3) + 4 * tri(u / 15 + 0.6);
    const midH = (P, u) => P.id === 'summer' ? 12 + 8 * Math.sin(u * 0.016) + 5 * Math.sin(u * 0.041 + 0.7) : 14 + 8 * Math.sin(u * 0.019) + 5 * Math.sin(u * 0.047 + 0.7);
    const nearH = (P, u) => { let h = 7 + 5 * Math.sin(u * 0.023 + 2); if (P.id === 'summer') return h + 4 * Math.sin(u * 0.05); const pine = P.id === 'winter', cw = pine ? 9 : 15, c = Math.floor(u / cw), lo = u - c * cw, hh = hs(c, 9);
      if (hh % 4 !== 0) h += pine ? (cw / 2 - Math.abs(lo - cw / 2 + 0.5)) * (2 + (hh % 3) * 0.5) : Math.sqrt(Math.max(0, (cw / 2) ** 2 - (lo - cw / 2 + 0.5) ** 2)) * 1.4 + 3 + (hh % 5); return h; };
    let CXs = 0, CYs = 0, GX = 0, GY = 0, GW = 0, GH = 0;
    function drawSky(P) { if (!P.skyRows || P.skyRows.length !== LH) { const N = 18, lv = []; for (let i = 0; i <= N; i++) { const t = i / N; lv.push(t < 0.55 ? MX(P.sky[0], P.sky[1], t / 0.55) : MX(P.sky[1], P.sky[2], (t - 0.55) / 0.45)); } P.skyLv = lv; P.skyRows = []; for (let y = 0; y < LH; y++) { const f = y / Math.max(1, LH - 1) * N, b = Math.min(N - 1, Math.floor(f)); P.skyRows.push([b, f - b]); } }
      const lv = P.skyLv; for (let y = 0; y < LH; y++) { const r = P.skyRows[y], c0 = lv[r[0]], c1 = lv[r[0] + 1], fr = r[1], row = y * LW, by = (y & 3) * 4; for (let x = 0; x < LW; x++) B32[row + x] = fr > BAY[by + (x & 3)] ? c1 : c0; } }
    function drawBackdrop(P, CX, CY, t) {
      drawSky(P);
      if (P.stars) { for (let i = 0; i < STARS.length; i++) { const s = STARS[i], x = Math.floor(((s[0] * LW * 1.5 - CX * 0.02) % LW + LW) % LW), y = Math.floor(s[1] * LH); if ((hs(i, Math.floor(t * 2 + s[2] * 9)) & 7) === 0) continue; const c = s[2] > 0.8 ? HX('#ffffff') : HX('#b8c8ff'); PX(x, y, c); if (s[2] > 0.93) { PX(x + 1, y, DK(c, 0.6)); PX(x - 1, y, DK(c, 0.6)); PX(x, y + 1, DK(c, 0.6)); PX(x, y - 1, DK(c, 0.6)); } } }
      if (P.aurora) { for (let x = 0; x < LW; x++) { const u = x + CX * 0.03, yc = LH * 0.16 + Math.sin(u * 0.045 + t * 0.6) * 7 + Math.sin(u * 0.014 - t * 0.25) * 11; for (let d = 0; d < 18; d++) { const y = Math.floor(yc + d); if (y < 0 || y >= LH) continue; const dens = (1 - d / 18) * (0.55 + 0.45 * Math.sin(u * 0.08 + t)); if (dens > BAY[(y & 3) * 4 + (x & 3)]) B32[y * LW + x] = d < 3 ? HX('#b8ffe0') : d < 9 ? HX('#4fe0a0') : HX('#2a9a8a'); } } }
      { const sx = Math.round(LW * 0.74), sy = Math.round(GY + Math.max(16, GH * 0.13)), R = P.id === 'summer' && !P.night ? 11 : P.moon ? 7 : 9;
        for (let y = -R - 5; y <= R + 5; y++) for (let x = -R - 5; x <= R + 5; x++) { const X = sx + x, Y = sy + y; if (X < 0 || Y < 0 || X >= LW || Y >= LH) continue; const d = Math.hypot(x + 0.5, y + 0.5), o = Y * LW + X;
          if (d <= R) { let c = P.sun; if (P.moon && ((Math.hypot(x + 2.5, y + 1.5) < 2.2) || (Math.hypot(x - 2, y - 3) < 1.6) || (Math.hypot(x - 3, y + 2) < 1.2))) c = DK(c, 0.86); if (!P.moon && d > R - 1.2) c = DK(c, 0.96); B32[o] = c; }
          else if (d <= R + 4 && (d - R) / 4 < BAY[((Y & 3) * 4) + (X & 3)] * 0.9 && ((X + Y) & 1) === 0) B32[o] = BL(B32[o], P.sun, 0.45); } }
      for (const cl of CLOUDS) { const span = LW + 140, X = Math.floor((((cl.x - CX * 0.05 - t * 3) % span) + span) % span) - 70, Y = Math.floor(GY + 4 + cl.y * GH * 0.3); for (let y = 0; y < cl.h; y++) { const yy = Y + y; if (yy < 0 || yy >= LH) continue; for (let x = 0; x < cl.w; x++) { const m = cl.m[y * cl.w + x], xx = X + x; if (!m || xx < 0 || xx >= LW) continue; B32[yy * LW + xx] = m === 1 ? P.cloud : P.cloudSh; } } }
      const A = GY + GH * 0.56, Y0 = -CY, bf = Math.round(A - 2 + (Y0 - A) * 0.08), bm = Math.round(A + 14 + (Y0 - A) * 0.2), bn = Math.round(A + 26 + (Y0 - A) * 0.38);
      const layer = (base, par, hf, col, hi, caps) => { const off = Math.floor(CX * par); for (let x = 0; x < LW; x++) { const u = x + off, h = hf(P, u), top = Math.round(base - h); if (top >= LH) continue; let y = Math.max(0, top); const capD = caps && h > 30 ? (h - 30) * 0.55 : 0;
          for (; y < LH; y++) { const d = y - top; let c = d === 0 ? hi : col; if (capD && d < capD + 1) { if (d < capD - 1 || BAY[(y & 3) * 4 + (x & 3)] < 0.5) c = d === 0 ? HX('#ffffff') : HX(P.night ? '#a8b8e0' : '#eaf2ff'); } B32[y * LW + x] = c; } } };
      layer(bf, 0.12, farH, P.far, P.farHi, P.id === 'winter');
      layer(bm, 0.3, midH, P.mid, P.midHi, false);
      { const off = Math.floor(CX * 0.3), c0 = Math.floor(off / 22) - 1, c1 = Math.floor((off + LW) / 22) + 1; for (let c = c0; c <= c1; c++) { const hh = hs(c, 31); if (hh % 3 === 0) continue; const tu = c * 22 + (hh >> 3) % 14; blit(P.trees[hh % P.trees.length], tu - off, bm - midH(P, tu) + 2); } }
      layer(bn, 0.52, nearH, P.near, DK(P.near, 1.3), false);
    }
    const ICE0 = HX('#ffffff'), ICE1 = HX('#c4f0ff'), ICE2 = HX('#8fd6f4'), ICE3 = HX('#6ab8e0');
    const FLOW = ['#ff4d6d', '#ffe14d', '#ffffff', '#c38bff'].map(HX);
    function colG(sx, wx, topY, P, ice, edge) { const ty = Math.round(topY) - CYs; if (ty >= LH) return; const G = P.grass, Dd = P.dirt, hc = hs(wx, 77), gd = 3 + (hc & 1);
      if (ty - 1 >= 0 && !ice) { const id = P.id; if (id === 'spring' && hc % 7 === 0) { const fc = FLOW[(hc >> 4) & 3]; PX(sx, ty - 1, (hc >> 7) & 1 ? G[2] : fc); if ((hc >> 7) & 1) PX(sx, ty - 2, fc); } else if (id === 'spring' && hc % 5 === 1) PX(sx, ty - 1, G[1]);
        else if (id === 'fall' && hc % 4 === 0) PX(sx, ty - 1, P.night ? DK(LEAF[(hc >> 5) % 3], 0.6) : LEAF[(hc >> 5) % 3]); else if (id === 'fall' && hc % 6 === 1) PX(sx, ty - 1, G[1]);
        else if (id === 'summer' && hc % 17 === 0) PX(sx, ty - 1, P.speck2); else if (id === 'winter' && hc % 11 === 0) PX(sx, ty - 1, G[1]); }
      for (let sy = Math.max(0, ty); sy < LH; sy++) { const d = sy - ty, wy = sy + CYs; let c;
        if (ice && d < 5) c = d === 0 ? ICE0 : (hs(wx, wy) % 13) === 0 ? ICE0 : d < 2 ? ICE1 : d < 4 ? ICE2 : ICE3;
        else if (d < 1) c = G[0]; else if (d < 3) c = G[1]; else if (d < gd) c = G[2];
        else { let band; const bb = BAY[(wy & 3) * 4 + (wx & 3)]; if (d < 14) band = 0; else if (d < 18) band = bb < (d - 14) / 4 ? 1 : 0; else if (d < 40) band = 1; else if (d < 45) band = bb < (d - 40) / 5 ? 2 : 1; else band = 2;
          if (P.strata) { const sb = ((wy + (hs(wx >> 4, 3) & 3)) >> 3) & 3; if (sb === 2 && band < 2) band++; }
          c = Dd[band]; const h = hs(wx >> 1, wy >> 1); if ((h & 31) === 0) c = P.speck; else if ((h & 63) === 7) c = P.speck2; }
        if (edge) c = DK(c, 0.75); B32[sy * LW + sx] = c; } }
    const PLC = {}; const platCols = P => { const k = P.id + (P.night ? 'n' : ''); if (PLC[k]) return PLC[k]; const f = P.night ? 0.62 : 1, m = a => a.map(h => DK(HX(h), f));
      return PLC[k] = { wood: m(['#d8a066', '#a46e40', '#6e4528', '#5a3820', '#ecc890', '#8a5a34']), stone: m(['#f6cc8e', '#e0a868', '#b07840', '#93602f', '#fff0c0', '#c89050']), ice: m(['#ffffff', '#c4f0ff', '#9fdcf6', '#6ab8e0', '#e8fbff', '#86c8ea']) }; };
    function colP(sx, wx, topY, th, P, crumb, jit, edge) { const ty = Math.round(topY) - CYs, C = platCols(P)[P.plat]; for (let d = 0; d < th; d++) { const sy = ty + d; if (sy < 0 || sy >= LH) continue; let c;
        if (P.plat === 'wood') { c = d === 0 ? C[0] : d === th - 1 ? C[3] : ((wx + 3) % 14 === 0) ? C[2] : (d === 2 && ((wx + 1) % 14 === 0 || (wx + 5) % 14 === 0)) ? C[4] : (hs(wx >> 2, d) % 9 === 0 ? C[5] : C[1]); }
        else if (P.plat === 'stone') { const half = Math.floor(th / 2); c = d === 0 ? C[0] : d === th - 1 ? C[3] : d === half ? C[2] : ((wx + (d < half ? 0 : 6)) % 12 === 0) ? C[2] : (hs(wx, d) % 11 === 0 ? C[5] : C[1]); }
        else { c = d === 0 ? C[0] : d === th - 1 ? C[3] : (hs(wx, d) % 15 === 0) ? C[4] : (d < th / 2 ? C[1] : C[2]); }
        if (crumb && (hs(wx + jit * 7, d) % 6 === 0)) c = DK(c, 0.55); if (edge) c = DK(c, 0.7); B32[sy * LW + sx] = c; }
      if (P.plat === 'ice') { const h = hs(wx, 5); if (h % 4 === 0) { const n = 1 + (h >> 3) % 4; for (let k = 0; k < n; k++) PX(sx, ty + th + k, k === n - 1 ? C[4] : C[1]); } } }
    function drawLoop(lp, P) { const R0 = lp.R, R1 = lp.R + 5, cx = lp.cx - CXs, cy = lp.cy - CYs, f = P.night ? 0.65 : 1, hi = DK(HX('#eef0f6'), f), m1 = DK(HX('#b4bacb'), f), m2 = DK(HX('#ff5a4e'), f), dk = DK(HX('#4a4f66'), f);
      for (let y = Math.floor(cy - R1 - 1); y <= cy + R1 + 1; y++) { if (y < 0 || y >= LH) continue; for (let x = Math.floor(cx - R1 - 1); x <= cx + R1 + 1; x++) { if (x < 0 || x >= LW) continue; const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy); if (d < R0 || d >= R1) continue; let c;
          if (d < R0 + 1) c = hi; else if (d >= R1 - 1) c = dk; else { const a = Math.atan2(dy, dx), seg = Math.floor((a + Math.PI) / (TAU / 24)); c = seg & 1 ? m1 : m2; } B32[y * LW + x] = c; } } }
    function drawSaw(cx, cy, r, rot, night) { const R = Math.ceil(r) + 2, f = night ? 0.7 : 1, cE = DK(HX('#f2f5fa'), f), cL = DK(HX('#cfd4de'), f), cD = DK(HX('#959cae'), f), cR = DK(HX('#4a4f60'), f), cH = DK(HX('#2a2a34'), f);
      for (let y = -R; y <= R; y++) { const Y = Math.floor(cy) + y; if (Y < 0 || Y >= LH) continue; for (let x = -R; x <= R; x++) { const X = Math.floor(cx) + x; if (X < 0 || X >= LW) continue; const dx = X + 0.5 - cx, dy = Y + 0.5 - cy, d = Math.hypot(dx, dy); if (d > r + 1) continue;
          const a = Math.atan2(dy, dx) + rot, fr = ((a * 10 / TAU) % 1 + 1) % 1, edge = r - 2.2 + 2.6 * fr; if (d > edge) continue; let c;
          if (d > edge - 1) c = cE; else if (d < 1.6) c = cH; else if (d < r * 0.38) c = cD; else if (d < r * 0.38 + 1) c = cR; else c = (dx + dy) < 0 ? cL : cD; B32[Y * LW + X] = c; } } }
    function drawWheel(x, y, rot, night) { const f = night ? 0.75 : 1, tA = DK(HX('#1e1b24'), 1), tB = DK(HX('#4a4656'), f), rim = DK(HX('#d0d5df'), f), rimD = DK(HX('#8b92a3'), f), sp = DK(HX('#a4aaba'), f), hub = DK(HX('#5a5f70'), f);
      for (let j = -6; j <= 6; j++) { const Y = Math.floor(y) + j; if (Y < 0 || Y >= LH) continue; for (let i = -6; i <= 6; i++) { const X = Math.floor(x) + i; if (X < 0 || X >= LW) continue; const dx = X + 0.5 - x, dy = Y + 0.5 - y, d = Math.hypot(dx, dy); if (d > 5.3) continue; let c = 0;
          const a = Math.atan2(dy, dx) - rot; if (d > 3.9) c = (d > 4.55 && (Math.floor(((a % TAU) + TAU) % TAU / (TAU / 14)) & 1)) ? tB : tA; else if (d > 2.9) c = d > 3.45 ? rimD : rim; else if (d < 1.2) c = hub; else if (Math.abs(Math.sin(a * 2.5)) < 0.3) c = sp; if (c) B32[Y * LW + X] = c; } } }
    function drawFlag(x, y, on, t, night) { const pole = HX(night ? '#9aa0b0' : '#e8ecf4'), fc = on ? HX('#3ddc84') : HX('#ff4d4d'), fd = on ? HX('#1f9a58') : HX('#b02a35'); RF(x, y - 20, 1, 20, pole); RF(x - 1, y - 1, 3, 1, HX('#4a4f66')); PX(x, y - 21, HX('#ffd23f'));
      for (let i = 0; i < 8; i++) { const off = Math.round(Math.sin(t * 6 + i * 0.7) * 1); for (let j = 0; j < 5; j++) PX(x + 1 + i, y - 20 + j + off, j === 4 || i === 7 ? fd : fc); } }
    function drawFinish(f, t, night) { const x = f.x - CXs, y = Math.round(f.y) - CYs, post = HX(night ? '#8a90a2' : '#d8dce6'), pd = HX('#4a4f66');
      RF(x - 20, y - 36, 2, 36, post); RF(x + 20, y - 36, 2, 36, post); RF(x - 20, y - 36, 1, 36, pd);
      for (let i = 0; i < 42; i++) for (let j = 0; j < 8; j++) { const sag = Math.round(Math.sin((i / 41) * Math.PI) * 2); PX(x - 20 + i, y - 40 + j + sag, (((i >> 1) + (j >> 1)) & 1) ? HX('#1a1a22') : HX('#ffffff')); }
      PT('FINISH', x + 1, y - 51, 1, HX('#ffe14d'), HX('#1a1222'), 'c');
      for (let i = -20; i < 22; i++) for (let j = 0; j < 2; j++) PX(x + i, y + j, (((i >> 1) + j) & 1) ? HX('#1a1a22') : HX('#ffffff')); }
    function drawStart(c0, night) { const x = c0.x - 6 - CXs, y = Math.round(c0.y) - CYs; if (x < -40 || x > LW + 40) return; const post = HX(night ? '#8a90a2' : '#d8dce6'), g1 = HX(night ? '#1f7a48' : '#2fbf71'), g2 = HX('#ffffff');
      RF(x - 16, y - 32, 2, 32, post); RF(x + 16, y - 32, 2, 32, post); for (let i = 0; i < 34; i++) for (let j = 0; j < 7; j++) PX(x - 16 + i, y - 36 + j, j === 0 || j === 6 ? HX('#1a1222') : (((i >> 1) + (j >> 1)) & 1) ? g1 : g2); PT('START', x + 1, y - 46, 1, HX('#7dffa0'), HX('#1a1222'), 'c'); }
    function drawSign(d, night) { const x = d.x - CXs, y = Math.round(d.y) - CYs, pole = HX('#6e4528'); RF(x, y - 12, 1, 12, pole); BOX(x - 5, y - 20, 11, 9, HX(night ? '#b89a2a' : '#ffd23f'), HX('#1a1222')); const ac = HX('#1a1222'); if (d.k === 1) { RF(x - 3, y - 16, 5, 1, ac); PX(x + 1, y - 17, ac); PX(x + 1, y - 15, ac); PX(x + 2, y - 16, ac); } else { RF(x, y - 18, 1, 3, ac); PX(x, y - 14, ac); } }

    /* ---------- Greg World: hero, enemies, items (same rasteriser + outline as the bike and rider) ---------- */
    const TS = 12, RH = 16, LVH = TS * RH;
    const JB = [C_.jer, C_.jerH, C_.jerD], JR = [HX('#e8312f'), HX('#ff8a7a'), HX('#a51d2a')];
    const HAIR = HX('#6e4528'), HAIRH = HX('#8a5a34'), EYE = HX('#1a1222');
    const HP = {
      stand: { hip: [0, -8], k1: [1, -4], f1: [1.5, 0], k2: [-1, -4], f2: [-1.5, 0], sh: [0.5, -14], hd: [1, -17.6], e1: [2, -11], h1: [2.5, -8.5], e2: [-1, -11], h2: [-1.5, -8.5] },
      w1: { hip: [0, -8], k1: [2.5, -4], f1: [4, 0], k2: [-1.5, -4], f2: [-3.5, 0], sh: [1, -14], hd: [1.6, -17.4], e1: [-0.5, -11], h1: [-2, -9], e2: [2.5, -11], h2: [4, -9.5] },
      w2: { hip: [0, -8.6], k1: [1.5, -4.4], f1: [0.5, -0.6], k2: [0, -4], f2: [-1, 0], sh: [1, -14.6], hd: [1.6, -18], e1: [1.5, -11.5], h1: [2, -9], e2: [0, -11.5], h2: [0.5, -9] },
      w3: { hip: [0, -8], k1: [-1.5, -4], f1: [-3.5, 0], k2: [2.5, -4], f2: [4, 0], sh: [1, -14], hd: [1.6, -17.4], e1: [2.5, -11], h1: [4, -9.5], e2: [-0.5, -11], h2: [-2, -9] },
      jump: { hip: [0, -9], k1: [3, -8], f1: [3, -4], k2: [-1, -5], f2: [-3, -2], sh: [0.5, -15], hd: [1.6, -18.6], e1: [3, -17], h1: [3.5, -20], e2: [-2, -12.5], h2: [-4, -11] },
      fall: { hip: [0, -8.5], k1: [2.5, -5], f1: [3, -1], k2: [-2, -5], f2: [-2.5, -1], sh: [0.5, -14.5], hd: [1.6, -18], e1: [3.5, -14], h1: [5.5, -15], e2: [-2.5, -14], h2: [-4.5, -15] },
      skid: { hip: [-1, -8], k1: [2, -4], f1: [4, 0], k2: [-1, -4], f2: [0, 0], sh: [-2.5, -13.5], hd: [-2.5, -17], e1: [0, -12], h1: [2, -11], e2: [-4, -11.5], h2: [-5, -9.5] },
      duck: { hip: [0, -5], k1: [3, -4], f1: [2, 0], k2: [-1, -3], f2: [-2, 0], sh: [1.5, -10], hd: [2.5, -13], e1: [3, -8], h1: [4, -6], e2: [0, -7], h2: [1, -5.5] },
      dead: { hip: [0, -8], k1: [2.5, -4], f1: [3, 0], k2: [-2.5, -4], f2: [-3, 0], sh: [0, -14], hd: [0, -17.6], e1: [3.5, -16], h1: [4, -19.5], e2: [-3.5, -16], h2: [-4, -19.5] }
    };
    const HERO = [{}, {}, {}];
    const heroSpr = (st, pz) => HERO[st][pz] || (HERO[st][pz] = mkSpr(22, 26, 11, 24, ({ put, line, disc }) => {
      const P = HP[pz], J = st === 2 ? JR : JB, pD = DK(C_.pant, 0.75), front = pz !== 'dead';
      line(P.hip[0], P.hip[1], P.k2[0], P.k2[1], pD, 2); line(P.k2[0], P.k2[1], P.f2[0], P.f2[1], pD, 2); line(P.f2[0] - 0.5, P.f2[1], P.f2[0] + 1.5, P.f2[1], C_.boot, 2);
      line(P.sh[0], P.sh[1], P.e2[0], P.e2[1], J[2], 2); line(P.e2[0], P.e2[1], P.h2[0], P.h2[1], J[2], 1); put(P.h2[0], P.h2[1], C_.glove);
      line(P.hip[0], P.hip[1], P.sh[0], P.sh[1], J[0], 3); line(P.hip[0] + 1, P.hip[1] - 1, P.sh[0] + 1, P.sh[1], J[2], 1); line(P.hip[0] - 1, P.hip[1] - 1, P.sh[0] - 0.5, P.sh[1], J[1], 1);
      put(P.hip[0], P.hip[1] - 2, C_.wht); put(P.hip[0] + 1, P.hip[1] - 2, C_.wht);
      line(P.hip[0], P.hip[1], P.k1[0], P.k1[1], C_.pant, 2); line(P.k1[0], P.k1[1], P.f1[0], P.f1[1], C_.pant, 2); line(P.hip[0], P.hip[1] - 1, P.k1[0], P.k1[1] - 1, C_.pantH, 1); line(P.f1[0] - 0.5, P.f1[1], P.f1[0] + 1.5, P.f1[1], C_.boot, 2);
      const hx = P.hd[0], hy = P.hd[1];
      if (st > 0) { disc(hx, hy, 3.2, C_.helm); line(hx - 2.6, hy - 1, hx + 1.5, hy - 2.8, C_.helmS, 1);
        if (front) { put(hx + 1, hy, C_.visor); put(hx + 2, hy, C_.visor); put(hx + 2, hy - 1, C_.visH); put(hx + 2, hy + 1, C_.visor); line(hx + 1.5, hy + 1.8, hx + 3.4, hy + 1.4, C_.helmS, 1); }
        else { put(hx - 1, hy, C_.visor); put(hx, hy, C_.visor); put(hx + 1, hy, C_.visor); put(hx, hy - 1, C_.visH); } }
      else { disc(hx, hy, 2.9, C_.skin); for (let y = -4; y <= 3; y++) for (let x = -4; x <= 4; x++) { const X = hx + x, Y = hy + y; if ((x + 0.5) ** 2 + (y + 0.5) ** 2 > 3.1 * 3.1) continue; if (y < -1 || (front && x < -1 && y < 2)) put(X, Y, y < -2 ? HAIRH : HAIR); }
        if (front) { put(hx + 1.5, hy - 0.5, EYE); put(hx + 2, hy + 1.5, DK(C_.skin, 0.8)); } else { put(hx - 1, hy - 0.5, EYE); put(hx + 1, hy - 0.5, EYE); } }
      line(P.sh[0], P.sh[1], P.e1[0], P.e1[1], J[0], 2); line(P.e1[0], P.e1[1], P.h1[0], P.h1[1], J[1], 1); put(P.h1[0], P.h1[1], C_.glove);
    }, OUT));

    /* enemies: one look per season so every world feels different */
    const ESP = {}, esp = (k, fn, w, h, ox, oy) => ESP[k] || (ESP[k] = mkSpr(w || 18, h || 14, ox == null ? 9 : ox, oy == null ? 13 : oy, fn, OUT));
    const dome = (put, cx, cy, r, c, cut) => { for (let y = Math.floor(cy - r - 1); y <= cy + r; y++) for (let x = Math.floor(cx - r - 1); x <= cx + r; x++) { if (cut != null && y > cut) continue; if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r) put(x, y, c); } };
    const walkerSpr = (sea, f) => esp('w' + sea + f, ({ put, rect, line, disc }) => {
      const lg = HX('#1c1a22');
      if (sea === 'spring') { const R = HX('#e8312f'), Rh = HX('#ff7464'), Rd = HX('#a51d2a');
        [-4, 0, 4].forEach((x, i) => { put(x + ((i + f) & 1 ? 1 : 0), 0, lg); put(x + ((i + f) & 1 ? 1 : 0), -1, lg); });
        dome(put, 0, -2, 6, R, -2); dome(put, -1, -4, 3, Rh, -4); rect(-6, -2, 12, 1, Rd); line(0, -8, 0, -2, lg, 1);
        disc(-3, -4.5, 1.1, lg); disc(3, -5.5, 1.1, lg); disc(2.5, -3, 0.9, lg); disc(5, -3.5, 2.8, HX('#25212c')); put(6, -4, C_.wht); put(7, -4, C_.wht); put(7, -3, lg); line(5, -6, 7, -9, lg, 1); }
      else if (sea === 'summer') { const O = HX('#ff8a3d'), Oh = HX('#ffb070'), Od = HX('#c4582a');
        for (let i = 0; i < 3; i++) { const lx = -5 + i * 2; put(lx - (f ? 1 : 0), -1, Od); put(lx - 1, 0, Od); put(lx + 6 + (f ? 1 : 0), -1, Od); put(lx + 7, 0, Od); }
        dome(put, 0, -3, 5.5, O, -1); rect(-5, -2, 11, 1, Od); dome(put, -1, -5, 2.5, Oh, -5);
        line(-2, -7, -2, -10, Od, 1); line(2, -7, 2, -10, Od, 1); put(-2, -11, C_.wht); put(2, -11, C_.wht); put(-2, -10, lg); put(2, -10, lg);
        const cy = f ? -8 : -6; rect(-9, cy, 3, 3, O); put(-9, cy - 1, O); put(-7, cy - 1, O); rect(7, cy, 3, 3, O); put(7, cy - 1, O); put(9, cy - 1, O); line(-6, -3, -7, cy + 2, Od, 1); line(6, -3, 7, cy + 2, Od, 1); }
      else if (sea === 'fall') { const B = HX('#c07a3e'), Bh = HX('#e0a060'), Bd = HX('#8a5028'), Cp = HX('#6e4528'), Ch = HX('#8a5a34');
        put(-3 + (f ? 1 : 0), 0, lg); put(-2 + (f ? 1 : 0), 0, lg); put(2 - (f ? 1 : 0), 0, lg); put(3 - (f ? 1 : 0), 0, lg);
        for (let y = -8; y <= -1; y++) for (let x = -5; x <= 5; x++) { const e = (x + 0.5) ** 2 / 25 + (y + 4.5) ** 2 / (y > -4.5 ? 14 : 30); if (e <= 1) put(x, y, x < -2 ? Bh : x > 2 ? Bd : B); }
        dome(put, 0, -7, 6, Cp, -7); rect(-6, -8, 13, 2, Cp); for (let x = -5; x <= 5; x += 2) put(x, -9, Ch); put(0, -13, Cp); put(1, -14, Cp);
        put(-2, -5, C_.wht); put(-1, -5, lg); put(2, -5, C_.wht); put(3, -5, lg); line(-1, -3, 1, -3, Bd, 1); }
      else { const S = HX('#ffffff'), Sd = HX('#bcd5f2'), Sc = HX('#e8312f'), Cd = HX('#a51d2a');
        put(-3, 0, lg); put(-2 + (f ? -1 : 0), 0, lg); put(2, 0, lg); put(3 + (f ? 1 : 0), 0, lg);
        disc(0, -6, 5.5, S); for (let y = -11; y <= 0; y++) for (let x = -6; x <= 6; x++) if ((x + 0.5) ** 2 + (y + 6.5) ** 2 <= 30 && (x + y > 1)) put(x, y, Sd);
        put(-2, -8, lg); put(2, -8, lg); put(3, -6, HX('#ff8a2a')); put(4, -6, HX('#ff8a2a')); rect(-5, -3, 11, 2, Sc); rect(-3 - (f ? 1 : 0), -2, 2, 3, Cd); }
    });
    const SHC = { spring: '#ff8fc8', summer: '#ffd23f', fall: '#e8432e', winter: '#7fd3ff' };
    const shellSpr = (sea, f) => esp('sh' + sea + f, ({ put, disc, line }) => { const c = HX(SHC[sea]), cd = DK(c, 0.7), ch = DK(c, 1.25); disc(0, -5, 5.2, c); disc(-1.5, -6.5, 2, ch);
      const a0 = f * 1.6; for (let k = 0; k < 14; k++) { const a = a0 + k * 0.55, r = 0.5 + k * 0.3; put(Math.cos(a) * r, -5 + Math.sin(a) * r, cd); } line(-5, -1, 5, -1, cd, 1); }, 14, 12, 7, 11);
    const snailSpr = (sea, f) => esp('sn' + sea + f, ({ put, disc, line, rect }) => { const b = HX('#f2e2a0'), bd = HX('#c8b070'), c = HX(SHC[sea]), cd = DK(c, 0.7), ch = DK(c, 1.25);
      rect(-6, -2, 13, 2, b); rect(-6, -1, 13, 1, bd); put(7, -2, b); line(5, -2, 7, -6, b, 1); line(7, -6, 8, -9 + f, b, 1); line(5, -5, 5, -8 - f, b, 1); put(8, -10 + f, EYE); put(5, -9 - f, EYE);
      disc(-1, -6, 5, c); disc(-2.5, -7.5, 1.8, ch); for (let k = 0; k < 12; k++) { const a = k * 0.6, r = 0.5 + k * 0.3; put(-1 + Math.cos(a) * r, -6 + Math.sin(a) * r, cd); } }, 20, 14, 10, 13);
    const FROG = { spring: '#5ad06a', summer: '#3fbfb0', fall: '#9aa63a', winter: '#9ad8ff' };
    const hopSpr = (sea, f) => esp('hp' + sea + f, ({ put, disc, rect, line }) => { const c = HX(FROG[sea]), cd = DK(c, 0.7), ch = DK(c, 1.25), bel = HX('#fff3c8');
      if (!f) { disc(0, -3.5, 4.5, c); rect(-5, -1, 11, 1, cd); disc(1, -2.5, 2.5, bel); disc(-2.5, -7, 2, c); disc(2.5, -7, 2, c); put(-2, -7.5, C_.wht); put(3, -7.5, C_.wht); put(-2, -7, EYE); put(3, -7, EYE); line(-5, 0, -2, 0, cd, 1); line(2, 0, 5, 0, cd, 1); }
      else { disc(0, -6, 4, c); disc(1, -5.5, 2, bel); disc(-2, -9.5, 1.8, c); disc(2, -9.5, 1.8, c); put(-2, -10, EYE); put(2, -10, EYE); line(-2, -2, -4, 0, cd, 1); line(2, -2, 4, 0, cd, 1); line(-3, -5, -6, -7, c, 1); line(3, -5, 6, -7, c, 1); } }, 16, 14, 8, 13);
    const BIRDC = { spring: '#ffd23f', summer: '#ff6b9a', fall: '#8a5a34', winter: '#e8f2ff' };
    const birdSpr = (sea, f) => esp('bd' + sea + f, ({ put, disc, line, rect }) => { const c = HX(BIRDC[sea]), cd = DK(c, 0.72);
      disc(0, -4, 3.6, c); disc(3, -6, 2.2, c); put(4, -6.5, EYE); put(6, -6, HX('#ff8a2a')); put(6, -5, HX('#ff8a2a')); rect(-5, -4, 2, 1, cd);
      if (f) { line(-1, -6, -4, -11, cd, 2); } else { line(-1, -3, -4, 0, cd, 2); } }, 16, 14, 8, 11);
    const spikySpr = f => esp('sp' + f, ({ put, disc, line }) => { const b = HX('#8a5a34'), sp = HX('#d4d9e2'), spd = HX('#8b92a3'), fc = HX('#f2c49a');
      put(-3 + f, 0, EYE); put(3 - f, 0, EYE); dome(put, 0, -2, 5.5, b, -1);
      for (let k = 0; k < 6; k++) { const a = Math.PI + 0.25 + k * 0.53, x0 = Math.cos(a) * 4, y0 = -2 + Math.sin(a) * 4; line(x0, y0, Math.cos(a) * 8, -2 + Math.sin(a) * 8, k & 1 ? spd : sp, 1); }
      disc(5, -2.5, 2.2, fc); put(6, -3, EYE); put(7.5, -2, EYE); }, 20, 14, 10, 13);
    const HELM = mkSpr(12, 10, 6, 9, ({ put, rect, line }) => { dome(put, 0, -3, 4.6, C_.helm, -1); line(-4, -4, 2, -7, C_.helmS, 1); rect(1, -4, 3, 2, C_.visor); put(3, -4, C_.visH); rect(-4, -1, 9, 1, C_.helmS); }, OUT);
    const PEP = mkSpr(10, 12, 5, 11, ({ put, line }) => { line(-2, -7, 1, -1, HX('#e8312f'), 3); line(-2.5, -7, 0, -2, HX('#ff8a7a'), 1); put(2, 0, HX('#a51d2a')); line(-2, -8, -1, -10, HX('#2fbf71'), 2); put(0, -10, HX('#7dffa0')); }, OUT);
    const HOUSE = mkSpr(20, 18, 10, 17, ({ rect, put, line }) => { rect(-8, -9, 16, 9, HX('#f6f4ef')); rect(-8, -2, 16, 2, HX('#d4d9e2')); for (let i = 0; i < 6; i++) line(-9 + i, -9 - i, 8 - i, -9 - i, i & 1 ? HX('#a51d2a') : HX('#e8312f'), 1); rect(-5, -6, 8, 6, HX('#4b4d5c')); for (let y = -6; y < 0; y += 2) rect(-5, y, 8, 1, HX('#787b8e')); rect(5, -7, 2, 3, HX('#7fd3ff')); }, OUT);
    const FORT = [0, 1].map(done => mkSpr(20, 26, 10, 25, ({ rect, put, line }) => { const s = HX('#b4bacb'), sd = HX('#787b8e'), sh = HX('#e4e8f0');
      rect(-8, -14, 16, 14, s); rect(-8, -14, 2, 14, sh); rect(6, -14, 2, 14, sd); for (let x = -8; x < 8; x += 4) rect(x, -16, 2, 2, s); rect(-3, -6, 6, 6, HX('#25212c')); put(-2, -7, HX('#25212c')); put(1, -7, HX('#25212c')); put(-1, -8, HX('#25212c')); put(0, -8, HX('#25212c'));
      for (let y = -12; y < 0; y += 4) for (let x = -7; x < 7; x += 5) put(x + ((y / 4) & 1) * 2, y, sd);
      line(0, -16, 0, -23, HX('#4b4d5c'), 1); const fc = done ? HX('#2fbf71') : HX('#ff4d4d'); rect(1, -23, 5, 3, fc); }, OUT));

    /* ---------- level builder: a little course language (x in tiles, heights in tiles above the current ground) ---------- */
    // tiles: 0 air, 1 ground, 2 semisolid ledge, 3 brick, 4 coin block, 5 power block, 6 bike block, 7 used, 8 TNT, 9 crumble, 10 spikes, 11 spring, 12 ice block, 13 stone, 14 coin
    const SOLID = new Uint8Array(16); [1, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13].forEach(i => SOLID[i] = 1);
    const CH = { '#': 1, '=': 2, B: 3, '?': 4, H: 5, K: 6, u: 7, T: 8, '%': 9, S: 10, J: 11, I: 12, X: 13, o: 14, P: 5 };
    function buildLevel(def) {
      const WM = 700, T = new Uint8Array(WM * RH), E = [], DEC = []; let x = 0, cur = 3; const fort = !!def.fort, GT = fort ? 13 : 1;
      const set = (c, r, v) => { if (c >= 0 && c < WM && r >= 0 && r < RH) T[r * WM + c] = v; };
      const col = (c, h) => { for (let r = 0; r < RH; r++) if (T[r * WM + c] === GT) T[r * WM + c] = 0; for (let r = RH - h; r < RH; r++) set(c, r, GT); };
      let arena = null, gate = null;
      let lastG = 0; const PLACE = { pil: 1, blk: 1, vcol: 1, coin: 1, arc: 1, plat: 1, crum: 1, spk: 1, jmp: 1, e: 1, mov: 1, saw: 1, star: 1, cp: 1, sign: 1 };
      const P = op => { let [k, a, b, c, d, e, f] = op; const R = kk => RH - (cur + (kk || 0)); if (PLACE[k] && a > 0 && lastG) a -= lastG; if (k === 'g') lastG = a; else if (!PLACE[k]) lastG = 0;
        if (k === 'g') { for (let i = 0; i < a; i++) col(x + i, b); x += a; cur = b; }
        else if (k === 'gap') x += a;
        else if (k === 'up') { for (let s = 0; s < a; s++) P(['g', b, cur + 1]); lastG = 0; }
        else if (k === 'dn') { for (let s = 0; s < a; s++) P(['g', b, cur - 1]); lastG = 0; }
        else if (k === 'pil') { for (let i = 0; i < b; i++) for (let r = RH - c; r < RH; r++) set(x + a + i, r, GT); }
        else if (k === 'blk') { for (let i = 0; i < c.length; i++) if (c[i] !== ' ') set(x + a + i, R(b), CH[c[i]]); }
        else if (k === 'vcol') { for (let i = 0; i < c.length; i++) if (c[i] !== ' ') set(x + a, R(b) - i, CH[c[i]]); }
        else if (k === 'coin') { for (let i = 0; i < c; i++) set(x + a + i, R(b), 14); }
        else if (k === 'arc') { for (let i = 0; i < c; i++) set(x + a + i, R(b + Math.round(2.4 * Math.sin(Math.PI * (i + 0.5) / c))), 14); }
        else if (k === 'plat') { for (let i = 0; i < c; i++) set(x + a + i, R(b), 2); }
        else if (k === 'crum') { for (let i = 0; i < c; i++) set(x + a + i, R(b), 9); }
        else if (k === 'spk') { for (let i = 0; i < b; i++) set(x + a + i, R(1), 10); }
        else if (k === 'jmp') set(x + a, R(1), 11);
        else if (k === 'e') E.push({ t: b, tx: x + a, by: R(c) * TS, ...(d || {}) });
        else if (k === 'mov') E.push({ t: 'mov', tx: x + a, by: R(b) * TS, w: c, ax: d, rng: e, spd: f || 1 });
        else if (k === 'saw') E.push({ t: 'saw', tx: x + a, by: R(b) * TS, ax: c, rng: d, spd: e || 1.6, ph: f || 0 });
        else if (k === 'star') E.push({ t: 'star', tx: x + a, by: R(b) * TS });
        else if (k === 'cp') E.push({ t: 'cp', tx: x + a, by: R(0) * TS });
        else if (k === 'sign') DEC.push({ t: 'sign', tx: x + a, by: R(0) * TS, k: b || 0 });
        else if (k === 'fin') { gate = { tx: x + 3, by: R(0) * TS }; P(['g', 18, cur]); lastG = 0; }
        else if (k === 'boss') { const ax = x; P(['g', 26, cur]); P(['plat', -20, 4, 3]); P(['plat', -9, 4, 3]); arena = { x0: ax, x1: ax + 26, by: R(0) * TS, kind: def.season }; E.push({ t: 'boss', tx: ax + 20, by: R(0) * TS }); P(['g', 1, cur]); for (let r = 0; r < RH - cur; r++) set(ax + 26, r, 13); lastG = 0; }
      };
      def.parts.forEach(P);
      const W = x, TT = new Uint8Array(W * RH); for (let r = 0; r < RH; r++) for (let c = 0; c < W; c++) TT[r * W + c] = T[r * WM + c];
      if (fort) for (let c = 0; c < W; c++) { TT[c] = 13; TT[W + c] = 13; }
      const L = { def, W, T: TT, E, DEC, gate, arena, fort, bump: new Float32Array(W * RH), cr: new Float32Array(W * RH) };
      // ground depth, so dirt bands follow the surface like the bike tracks
      L.dep = new Uint8Array(W * RH); for (let c = 0; c < W; c++) for (let r = 0; r < RH; r++) { const i = r * W + c; if (TT[i] === GT) L.dep[i] = r > 0 && TT[i - W] === GT ? Math.min(255, L.dep[i - W] + 1) : 0; }
      // scenery: trees + bushes on open ground (seeded per level, so they never move)
      const rnd = mulberry(def.id.length * 977 + def.id.charCodeAt(0) * 31 + def.id.charCodeAt(def.id.length - 1));
      if (!fort) for (let c = 1; c < W - 1; c++) { let r = 0; while (r < RH && TT[r * W + c] !== 1) r++; if (r >= RH || r < 3) continue; if (TT[(r - 1) * W + c] || TT[(r - 2) * W + c] || TT[(r - 1) * W + c + 1] || TT[(r - 1) * W + c - 1]) continue; if (gate && Math.abs(c - gate.tx - 2) < 5) continue; const v = rnd(); if (v < 0.11) DEC.push({ t: 'tree', tx: c, by: r * TS, v: Math.floor(rnd() * 3), dx: Math.floor(rnd() * 8) }); }
      if (fort) for (let c = 6; c < W; c += 9) DEC.push({ t: 'torch', tx: c, by: 5 * TS });
      return L;
    }

    /* ---------- the sixteen courses (3 + a fort per season) ---------- */
    const LEVELS = [
      { id: 'sp1', season: 'spring', name: 'Blossom Hills', parts: [
        ['g', 16, 3], ['sign', 4, 1], ['blk', 9, 4, '?'], ['e', 13, 'e'],
        ['g', 18, 3], ['blk', -17, 4, 'B?BHB'], ['blk', -15, 8, '?'], ['e', -6, 'e'], ['e', -3, 'e'],
        ['up', 2, 4], ['coin', -3, 1, 3], ['gap', 3], ['g', 12, 5], ['e', -5, 'e'], ['star', -3, 5],
        ['dn', 2, 3], ['g', 10, 3], ['plat', -8, 3, 5], ['coin', -8, 4, 5], ['blk', -7, 7, '??'],
        ['gap', 3], ['g', 14, 3], ['cp', 3], ['e', -5, 's'], ['e', -2, 'e'],
        ['g', 14, 3], ['pil', -12, 2, 5], ['pil', -7, 2, 7], ['coin', -7, 5, 2], ['e', -3, 'e'],
        ['gap', 3], ['g', 3, 4], ['star', -2, 6], ['gap', 3], ['g', 12, 3], ['e', -6, 'h'], ['blk', -10, 4, 'B??B'],
        ['up', 4, 2], ['g', 3, 7], ['arc', -1, 2, 5], ['gap', 4], ['g', 4, 6], ['dn', 3, 2],
        ['g', 10, 3], ['e', -6, 'e'], ['e', -4, 'e'], ['blk', -9, 4, 'BBB'], ['star', -8, 8],
        ['fin']] },
      { id: 'sp2', season: 'spring', name: 'Petal Plateau', parts: [
        ['g', 14, 3], ['blk', 7, 4, 'H'], ['e', 12, 's'],
        ['g', 10, 3], ['plat', -8, 3, 4], ['plat', -4, 6, 4], ['coin', -4, 7, 4], ['e', -2, 'e'],
        ['gap', 2], ['g', 8, 4], ['jmp', -3], ['coin', -3, 6, 1], ['coin', -3, 8, 1], ['star', -3, 10],
        ['g', 12, 4], ['e', -8, 's'], ['e', -4, 'e'], ['blk', -10, 4, 'B?B?B'],
        ['gap', 3], ['g', 6, 5], ['gap', 3], ['g', 10, 4], ['e', -5, 'h'], ['cp', -8],
        ['g', 16, 4], ['pil', -14, 3, 6], ['plat', -10, 5, 3], ['plat', -6, 8, 3], ['coin', -6, 9, 3], ['e', -3, 's'], ['e', -1, 'e'],
        ['gap', 4], ['g', 3, 5], ['gap', 3], ['g', 3, 6], ['star', -2, 6], ['gap', 3], ['g', 10, 4], ['e', -4, 'h'],
        ['g', 14, 4], ['blk', -12, 4, '?B?'], ['e', -8, 's'], ['e', -6, 's'], ['jmp', -2], ['star', -2, 11], ['coin', -2, 9, 1],
        ['dn', 1, 3], ['g', 10, 3], ['e', -5, 'e'], ['fin']] },
      { id: 'sp3', season: 'spring', night: true, name: 'Moonlit Meadow', parts: [
        ['g', 12, 3], ['blk', 6, 4, 'K'], ['e', 11, 'e'],
        ['g', 22, 3], ['e', -18, 'e'], ['e', -15, 'e'], ['e', -12, 'e'], ['e', -8, 's'], ['e', -4, 'e'], ['coin', -16, 1, 10],
        ['gap', 4], ['g', 16, 3], ['e', -12, 'b', 4], ['e', -6, 'b', 5], ['blk', -9, 4, 'B?B'], ['star', -8, 8],
        ['gap', 3], ['mov', 0, 3, 3, 'x', 3, 1], ['gap', 9], ['g', 10, 3], ['cp', 3], ['e', -3, 'e'],
        ['g', 6, 4], ['g', 6, 5], ['e', -2, 'b', 4], ['gap', 2], ['mov', 0, 0, 3, 'y', 3, 1.2], ['gap', 4], ['g', 10, 6], ['e', -5, 'h'], ['star', -3, 6],
        ['dn', 3, 3], ['g', 8, 3], ['blk', -7, 4, 'H'], ['e', -3, 'b', 3],
        ['gap', 3], ['mov', 0, 2, 3, 'x', 4, 0.9], ['gap', 10], ['g', 3, 3], ['star', -2, 7], ['gap', 3],
        ['g', 14, 3], ['e', -10, 'e'], ['e', -8, 's'], ['e', -5, 'b', 4], ['blk', -9, 4, 'BBBBB'], ['coin', -9, 5, 5], ['fin']] },
      { id: 'sp4', season: 'spring', fort: true, name: 'Thorn Fort', parts: [
        ['g', 12, 3], ['blk', 7, 4, 'H'],
        ['g', 10, 3], ['spk', -5, 2], ['blk', -7, 5, 'XXXXX'],
        ['gap', 3], ['g', 4, 3], ['gap', 3], ['g', 10, 3], ['e', -4, 'k'],
        ['g', 14, 3], ['saw', -9, 3, 'y', 2, 1.4], ['saw', -4, 4, 'y', 2, 1.4, 1.5], ['coin', -9, 6, 6],
        ['gap', 2], ['crum', 0, 0, 4], ['gap', 4], ['crum', 0, 0, 4], ['gap', 4], ['g', 10, 3], ['cp', 2], ['e', -2, 'e'],
        ['g', 8, 3], ['spk', -7, 6], ['plat', -7, 3, 6], ['e', -4, 'e', 3], ['star', -4, 7],
        ['g', 10, 3], ['saw', -5, 1, 'x', 4, 1.1], ['blk', -9, 4, '?'],
        ['gap', 3], ['mov', 0, 0, 3, 'x', 3, 1], ['gap', 9], ['g', 3, 3], ['star', -2, 5], ['gap', 3],
        ['g', 6, 3], ['spk', -5, 4], ['blk', -6, 4, 'XX  XX'], ['blk', -4, 8, 'o'], ['star', -4, 9],
        ['g', 6, 3], ['boss'], ['fin']] },

      { id: 'su1', season: 'summer', name: 'Dune Dash', parts: [
        ['g', 14, 3], ['blk', 7, 4, '?H?'], ['e', 12, 'e'],
        ['g', 6, 4], ['g', 8, 5], ['e', -3, 'e'], ['gap', 4], ['g', 10, 4], ['e', -6, 'e'], ['e', -3, 'k'],
        ['g', 12, 4], ['blk', -11, 1, 'BBB'], ['blk', -11, 2, 'BBB'], ['coin', -11, 3, 3], ['blk', -6, 1, 'T'], ['blk', -5, 1, 'B B'], ['blk', -5, 2, 'BBB'], ['blk', -5, 3, 'BBB'], ['star', -4, 1],
        ['gap', 4], ['g', 3, 4], ['gap', 4], ['g', 12, 4], ['cp', 3], ['e', -4, 's'], ['e', -2, 'e'],
        ['up', 3, 3], ['g', 6, 7], ['e', -3, 'k'], ['gap', 5], ['g', 4, 7], ['arc', -9, 2, 5], ['star', -6, 6], ['dn', 3, 3],
        ['g', 12, 4], ['blk', -10, 4, 'B?B'], ['blk', -9, 8, 'H'], ['e', -6, 'h'], ['e', -3, 'h'],
        ['gap', 3], ['g', 14, 4], ['blk', -12, 1, 'T'], ['e', -9, 'k'], ['e', -6, 'k'], ['e', -3, 'e'], ['jmp', -1], ['star', -1, 11], ['coin', -1, 8, 1],
        ['g', 6, 4], ['fin']] },
      { id: 'su2', season: 'summer', name: 'Mesa Hop', parts: [
        ['g', 10, 3], ['blk', 5, 4, 'H'],
        ['gap', 3], ['g', 4, 5], ['gap', 3], ['g', 4, 7], ['e', -2, 'k'], ['gap', 3], ['g', 4, 5], ['gap', 3], ['g', 8, 3], ['e', -4, 'h'], ['star', -16, 10],
        ['g', 10, 3], ['jmp', -6], ['plat', -9, 8, 3], ['plat', -3, 8, 3], ['coin', -3, 9, 3], ['e', -2, 'b', 6],
        ['gap', 4], ['g', 6, 6], ['e', -3, 'h'], ['gap', 4], ['g', 6, 4], ['cp', 2],
        ['g', 14, 4], ['pil', -12, 2, 8], ['pil', -6, 2, 10], ['e', -9, 'k'], ['e', -3, 'k'], ['blk', -9, 4, '?'], ['coin', -6, 7, 2], ['star', -6, 9],
        ['gap', 3], ['mov', 0, 3, 3, 'y', 3, 1], ['gap', 5], ['g', 6, 7], ['e', -3, 'h'], ['gap', 3], ['mov', 0, 0, 3, 'x', 3, 1.1], ['gap', 9], ['g', 4, 5],
        ['g', 10, 4], ['e', -7, 'b', 4], ['e', -3, 'b', 6], ['blk', -9, 4, 'B?B'], ['star', -8, 8], ['jmp', -2],
        ['gap', 4], ['g', 10, 3], ['e', -5, 'k'], ['fin']] },
      { id: 'su3', season: 'summer', night: true, name: 'Canyon Blaze', parts: [
        ['g', 12, 3], ['blk', 6, 4, 'K'],
        ['g', 18, 3], ['e', -15, 'e'], ['e', -12, 'k'], ['e', -9, 'e'], ['e', -6, 'k'], ['e', -3, 'e'], ['coin', -14, 1, 10],
        ['g', 10, 3], ['saw', -6, 2, 'y', 2, 1.6], ['saw', -3, 2, 'y', 2, 1.6, 1.6], ['blk', -9, 4, 'H'],
        ['gap', 3], ['g', 3, 4], ['gap', 4], ['g', 3, 5], ['gap', 4], ['g', 10, 3], ['cp', 3], ['star', -14, 9],
        ['g', 12, 3], ['blk', -9, 1, 'T'], ['blk', -8, 1, 'BB B'], ['blk', -8, 2, 'BBBB'], ['blk', -8, 3, 'BBBB'], ['star', -6, 1], ['saw', -3, 4, 'x', 2, 1.4],
        ['gap', 3], ['mov', 0, 1, 3, 'y', 3, 1], ['gap', 5], ['mov', 0, 3, 3, 'y', 3, 1, 1.5], ['gap', 5], ['g', 10, 4], ['e', -5, 'b', 4], ['e', -3, 'h'],
        ['g', 12, 4], ['saw', -9, 2, 'x', 3, 1.3], ['plat', -10, 5, 6], ['coin', -10, 6, 6], ['star', -5, 9], ['e', -2, 'k'],
        ['gap', 5], ['g', 12, 3], ['e', -8, 'e'], ['e', -5, 'k'], ['fin']] },
      { id: 'su4', season: 'summer', fort: true, name: 'Sunscorch Fort', parts: [
        ['g', 10, 3], ['blk', 5, 4, 'H'],
        ['g', 12, 3], ['saw', -9, 1, 'x', 3, 1.2], ['saw', -3, 4, 'y', 2, 1.5], ['e', -6, 'k'],
        ['gap', 3], ['crum', 0, 1, 3], ['gap', 3], ['crum', 0, 2, 3], ['gap', 3], ['crum', 0, 1, 3], ['gap', 3], ['g', 10, 3], ['cp', 3], ['star', -14, 6],
        ['g', 10, 3], ['spk', -8, 5], ['plat', -8, 3, 5], ['saw', -6, 6, 'x', 2, 1.4], ['e', -4, 'e', 3],
        ['g', 8, 3], ['blk', -6, 4, '?B?'], ['e', -2, 'k'],
        ['gap', 3], ['mov', 0, 1, 3, 'y', 3, 1.2], ['gap', 5], ['mov', 0, 2, 3, 'x', 3, 1.2], ['gap', 9], ['g', 6, 3], ['star', -3, 5],
        ['g', 8, 3], ['spk', -7, 2], ['spk', -3, 2], ['blk', -8, 5, 'XXXXXXXX'], ['coin', -8, 6, 8], ['star', -1, 8], ['saw', -5, 2, 'x', 2, 1.6],
        ['g', 4, 3], ['boss'], ['fin']] },

      { id: 'fa1', season: 'fall', name: 'Leaf Lane', parts: [
        ['g', 14, 3], ['blk', 7, 4, '?H?'], ['e', 12, 'e'],
        ['g', 6, 3], ['gap', 2], ['crum', 0, 1, 3], ['gap', 5], ['crum', 0, 1, 3], ['gap', 5], ['g', 10, 3], ['e', -5, 'e'], ['e', -3, 'b', 4],
        ['g', 12, 3], ['plat', -10, 3, 4], ['plat', -5, 6, 4], ['crum', -1, 9, 3], ['star', 0, 11], ['e', -7, 's'],
        ['gap', 3], ['g', 10, 4], ['cp', 2], ['e', -4, 'e'], ['e', -2, 'e'],
        ['g', 12, 4], ['blk', -10, 4, 'BB?BB'], ['blk', -8, 8, 'o'], ['e', -6, 'b', 6], ['e', -3, 's'],
        ['gap', 3], ['crum', 0, 0, 2], ['gap', 3], ['crum', 0, 1, 2], ['gap', 3], ['crum', 0, 2, 2], ['star', 0, 6], ['gap', 3], ['g', 10, 4], ['e', -5, 'h'],
        ['up', 3, 2], ['g', 6, 7], ['e', -3, 'e'], ['gap', 4], ['g', 4, 7], ['dn', 4, 2],
        ['g', 12, 3], ['e', -8, 'b', 4], ['e', -5, 'b', 6], ['blk', -10, 4, '?'], ['jmp', -2], ['star', -2, 11],
        ['fin']] },
      { id: 'fa2', season: 'fall', name: 'Hollow Woods', parts: [
        ['g', 12, 3], ['blk', 6, 4, 'H'], ['e', 10, 's'],
        ['g', 14, 3], ['pil', -2, 2, 6], ['e', -10, 's'], ['e', -7, 'k'], ['e', -4, 's'], ['blk', -12, 4, 'B?B'],
        ['g', 12, 3], ['blk', -10, 1, 'T'], ['vcol', -9, 1, 'BBBB'], ['vcol', -8, 1, 'BBBB'], ['blk', -7, 4, 'BBBB'], ['vcol', -4, 1, 'BBB'], ['star', -6, 1], ['coin', -7, 2, 3], ['e', -2, 'k'],
        ['gap', 3], ['g', 10, 4], ['cp', 2], ['e', -5, 's'], ['e', -3, 's'],
        ['g', 10, 4], ['plat', -9, 3, 3], ['plat', -5, 6, 3], ['plat', -1, 9, 3], ['star', 0, 11], ['e', -7, 'k'],
        ['gap', 3], ['g', 14, 3], ['e', -11, 'k'], ['e', -9, 'k'], ['e', -6, 's'], ['blk', -13, 4, 'P'], ['blk', -12, 4, '?B?B'],
        ['gap', 4], ['g', 4, 4], ['gap', 4], ['g', 12, 3], ['e', -8, 'b', 5], ['e', -5, 'b', 3], ['blk', -10, 1, 'T'], ['vcol', -9, 1, 'BBBBB'], ['star', -6, 6],
        ['g', 10, 3], ['e', -6, 's'], ['e', -3, 'k'], ['fin']] },
      { id: 'fa3', season: 'fall', night: true, name: 'Harvest Moon', parts: [
        ['g', 12, 3], ['blk', 6, 4, 'K'],
        ['gap', 3], ['mov', 0, 2, 3, 'x', 3, 1], ['gap', 9], ['g', 6, 3], ['e', -3, 'e'],
        ['gap', 3], ['mov', 0, 0, 3, 'y', 4, 1], ['gap', 4], ['g', 10, 6], ['e', -6, 'h'], ['e', -3, 'e'], ['star', -18, 8],
        ['g', 10, 6], ['saw', -6, 2, 'x', 3, 1.4], ['blk', -9, 4, 'H'],
        ['dn', 3, 2], ['gap', 3], ['g', 10, 3], ['cp', 2], ['e', -4, 'b', 4],
        ['gap', 3], ['mov', 0, 3, 3, 'x', 4, 0.8], ['gap', 10], ['mov', 0, 1, 3, 'y', 3, 1.2], ['gap', 4], ['g', 4, 4], ['star', -2, 6],
        ['g', 12, 4], ['crum', -10, 4, 6], ['coin', -10, 5, 6], ['e', -6, 's'], ['saw', -3, 2, 'y', 2, 1.4],
        ['gap', 3], ['mov', 0, 0, 3, 'x', 3, 1.2], ['gap', 9], ['mov', 0, 3, 3, 'y', 3, 1, 1], ['star', 1, 9], ['gap', 5],
        ['g', 14, 3], ['e', -10, 'e'], ['e', -7, 's'], ['e', -4, 'b', 4], ['fin']] },
      { id: 'fa4', season: 'fall', fort: true, name: 'Ember Keep', parts: [
        ['g', 10, 3], ['blk', 5, 4, 'H'],
        ['g', 10, 3], ['saw', -7, 3, 'y', 2, 1.6], ['saw', -3, 3, 'y', 2, 1.6, 1.6],
        ['gap', 2], ['crum', 0, 1, 2], ['gap', 2], ['crum', 0, 2, 2], ['gap', 2], ['crum', 0, 3, 2], ['gap', 2], ['crum', 0, 2, 2], ['gap', 2], ['g', 10, 3], ['cp', 3], ['star', -11, 8],
        ['g', 12, 3], ['spk', -11, 10], ['mov', -11, 2, 3, 'x', 3, 1.1], ['saw', -5, 6, 'x', 2, 1.5],
        ['g', 6, 3], ['e', -3, 'k'], ['blk', -5, 4, '?'],
        ['gap', 2], ['mov', 0, 0, 3, 'y', 4, 1.2], ['gap', 4], ['g', 4, 7], ['star', -2, 5], ['gap', 2], ['mov', 0, -4, 3, 'y', 4, 1.2, 1.5], ['gap', 5],
        ['g', 8, 3], ['saw', -6, 1, 'x', 3, 1.6], ['e', -2, 'e'],
        ['g', 8, 3], ['spk', -8, 8], ['blk', -8, 4, 'XXXXXXXX'], ['blk', -4, 7, 'o'], ['star', -4, 8],
        ['g', 4, 3], ['boss'], ['fin']] },

      { id: 'wi1', season: 'winter', name: 'Frost Trail', parts: [
        ['g', 14, 3], ['blk', 7, 4, '?H?'], ['e', 12, 'e'],
        ['g', 12, 3], ['blk', -10, 1, 'IIIIII'], ['e', -4, 'e'], ['e', -2, 's'],
        ['gap', 3], ['g', 10, 4], ['plat', -8, 3, 5], ['coin', -8, 4, 5], ['e', -5, 'e', 3], ['star', -6, 7],
        ['gap', 3], ['g', 3, 4], ['gap', 3], ['g', 12, 4], ['cp', 2], ['e', -5, 'h'], ['e', -3, 'e'],
        ['g', 12, 4], ['blk', -11, 1, 'IIIIIIIIII'], ['e', -7, 's'], ['e', -4, 'e', 1], ['blk', -9, 5, 'B?B'],
        ['up', 3, 2], ['g', 6, 7], ['e', -3, 'b', 3], ['gap', 3], ['plat', 0, 0, 3], ['gap', 4], ['g', 4, 7], ['star', -6, 4], ['dn', 3, 2],
        ['g', 14, 4], ['e', -10, 'e'], ['e', -7, 'e'], ['e', -4, 'k'], ['blk', -12, 4, 'BB?'], ['jmp', -1], ['star', -1, 11],
        ['fin']] },
      { id: 'wi2', season: 'winter', name: 'Glacier Gap', parts: [
        ['g', 10, 3], ['blk', 5, 4, 'H'],
        ['gap', 4], ['g', 4, 3], ['gap', 5], ['g', 4, 4], ['e', -2, 'b', 3], ['gap', 5], ['g', 8, 3], ['e', -4, 'e'], ['star', -12, 5],
        ['gap', 3], ['mov', 0, 2, 3, 'x', 4, 1], ['gap', 10], ['g', 10, 3], ['cp', 2], ['e', -4, 's'],
        ['g', 6, 3], ['blk', -6, 1, 'IIIIII'], ['gap', 6], ['g', 6, 3], ['e', -3, 'b', 4], ['e', -9, 'b', 6], ['star', -9, 3],
        ['up', 2, 2], ['g', 4, 5], ['gap', 3], ['plat', 0, 2, 3], ['gap', 3], ['plat', 0, 4, 3], ['gap', 3], ['plat', 0, 6, 3], ['star', 1, 9], ['gap', 3], ['g', 8, 6], ['e', -4, 'h'],
        ['dn', 3, 2], ['gap', 3], ['mov', 0, 0, 3, 'y', 3, 1.2], ['gap', 4], ['g', 10, 3], ['e', -6, 'k'], ['e', -3, 'e'],
        ['g', 10, 3], ['e', -7, 'b', 4], ['blk', -9, 4, '?B?'], ['fin']] },
      { id: 'wi3', season: 'winter', night: true, name: 'Aurora Run', parts: [
        ['g', 12, 3], ['blk', 6, 4, 'K'],
        ['g', 18, 3], ['blk', -16, 1, 'IIIIIIIIIIII'], ['e', -14, 'e'], ['e', -11, 'k'], ['e', -8, 'e'], ['e', -5, 's'], ['e', -2, 'k'], ['coin', -16, 2, 12],
        ['gap', 5], ['g', 10, 3], ['saw', -6, 3, 'x', 3, 1.5], ['blk', -9, 4, 'H'], ['star', -9, 8],
        ['gap', 3], ['mov', 0, 2, 3, 'y', 4, 1.2], ['gap', 5], ['g', 4, 6], ['gap', 3], ['crum', 0, 0, 3], ['gap', 3], ['g', 10, 4], ['cp', 2], ['e', -4, 'b', 4],
        ['g', 12, 4], ['blk', -10, 1, 'T'], ['vcol', -9, 1, 'BBBB'], ['vcol', -8, 1, 'BBBB'], ['blk', -7, 4, 'BBBB'], ['vcol', -4, 1, 'BBB'], ['star', -6, 1], ['coin', -7, 5, 4], ['saw', -1, 2, 'y', 2, 1.6],
        ['gap', 3], ['mov', 0, 1, 3, 'x', 3, 1.3], ['gap', 9], ['mov', 0, 3, 3, 'y', 3, 1.2], ['gap', 5], ['g', 10, 4], ['e', -6, 'h'], ['e', -3, 'k'],
        ['g', 12, 4], ['plat', -10, 4, 3], ['plat', -5, 7, 3], ['star', -4, 10], ['e', -7, 'b', 6], ['saw', -2, 2, 'x', 2, 1.5],
        ['gap', 5], ['g', 12, 3], ['e', -8, 'e'], ['e', -5, 's'], ['fin']] },
      { id: 'wi4', season: 'winter', night: true, fort: true, name: 'Frostbite Peak', parts: [
        ['g', 10, 3], ['blk', 5, 4, 'H'],
        ['g', 12, 3], ['blk', -11, 1, 'IIIIIIIIIII'], ['saw', -8, 2, 'x', 3, 1.4], ['saw', -3, 4, 'y', 2, 1.6],
        ['gap', 3], ['crum', 0, 1, 2], ['gap', 3], ['crum', 0, 2, 2], ['gap', 3], ['mov', 0, 1, 3, 'x', 3, 1.2], ['gap', 9], ['g', 8, 3], ['cp', 2], ['star', -14, 7],
        ['g', 12, 3], ['spk', -11, 10], ['plat', -11, 3, 3], ['plat', -6, 5, 3], ['plat', -2, 3, 2], ['saw', -7, 7, 'x', 2, 1.6], ['e', -5, 'k', 5],
        ['g', 8, 3], ['blk', -6, 4, '?H?'], ['e', -2, 'e'],
        ['gap', 2], ['mov', 0, 0, 3, 'y', 4, 1.3], ['gap', 4], ['mov', 0, 4, 3, 'x', 3, 1.3], ['gap', 8], ['g', 4, 6], ['star', -2, 4],
        ['dn', 3, 1], ['g', 6, 3], ['spk', -6, 2], ['saw', -3, 1, 'x', 2, 1.8],
        ['g', 8, 3], ['spk', -8, 8], ['crum', -8, 4, 8], ['blk', -4, 7, 'o'], ['star', -4, 8],
        ['g', 4, 3], ['boss'], ['fin']] }
    ];
    const SEASON_ORDER = ['spring', 'summer', 'fall', 'winter'];
    const BOSSNAME = { spring: 'QUEEN DOTBUG', summer: 'KING SANDCRAB', fall: 'BARON NUTLING', winter: 'GENERAL FLURRY' };

    /* ---------- save ---------- */
    const SAVE_K = 'gregsnap_gregworld_v1';
    let SAVE = { clr: {}, stars: {}, st: 1, ni: 0, coins: 0, end: 0 };
    try { const s = JSON.parse(localStorage.getItem(SAVE_K) || 'null'); if (s && s.clr && s.stars) SAVE = Object.assign(SAVE, s); } catch (_) {}
    const save = () => { try { localStorage.setItem(SAVE_K, JSON.stringify(SAVE)); } catch (_) {} };
    const starsOf = id => SAVE.stars[id] || [0, 0, 0];
    const totalStars = () => { let n = 0; LEVELS.forEach(l => starsOf(l.id).forEach(v => n += v ? 1 : 0)); return n; };

    const M = { mode: 'title', t: 0, keys: {}, ptrs: {}, touch: false, toasts: [], parts: [], wx: [], P: null, L: null, li: 0, H: null, ents: [], cam: { x: 0, y: 0 }, cpTx: -1, got: [0, 0, 0], coins: 0,
      clear: null, paused: false, introT: 0, shake: 0, acc: 0, prev: {}, holdT: 0, arenaOn: false, bossDown: false, boss: null, map: { ni: 0, x: 0, y: 0, walk: null, rev: null, face: 1, dist: 0, cx: null, cy: null }, endT: 0, deaths: 0 };
    const toast = (t, c, k, life) => { M.toasts.push({ t, c: c || HX('#ffffff'), k: k || 1, age: 0, life: life || 1.3 }); if (M.toasts.length > 3) M.toasts.shift(); };
    const burst = (x, y, n, cols, sp, life, s) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (0.3 + Math.random()) * (sp || 60); M.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (sp || 60) * 0.4, l: (life || 0.6) * (0.6 + Math.random() * 0.6), ml: life || 0.6, c: cols[i % cols.length], s: s || 1, g: 380 }); } };

    /* ---------- tiles ---------- */
    let L = null;
    const tAt = (c, r) => (c < 0 || c >= L.W) ? 13 : (r < 0 || r >= RH) ? 0 : L.T[r * L.W + c];
    const setT = (c, r, v) => { if (c >= 0 && c < L.W && r >= 0 && r < RH) L.T[r * L.W + c] = v; };
    const solidT = (c, r) => SOLID[tAt(c, r)] === 1;
    function moveBody(b, dt) {
      b.hx = 0; b.hc = -1; b.hr = -1; b.head = null; b.gt = 0; b.gcol = -1;
      b.x += b.vx * dt;
      const r0 = Math.floor(b.y / TS), r1 = Math.floor((b.y + b.h - 0.01) / TS);
      if (b.vx > 0) { const c = Math.floor((b.x + b.w) / TS); for (let r = r0; r <= r1; r++) if (solidT(c, r)) { b.x = c * TS - b.w; b.hx = 1; b.hc = c; b.hr = r; break; } }
      else if (b.vx < 0) { const c = Math.floor(b.x / TS); for (let r = r0; r <= r1; r++) if (solidT(c, r)) { b.x = (c + 1) * TS; b.hx = -1; b.hc = c; b.hr = r; break; } }
      const prevB = b.y + b.h; b.y += b.vy * dt; const wasG = b.onG; b.onG = false;
      const c0 = Math.floor((b.x + 0.01) / TS), c1 = Math.floor((b.x + b.w - 0.01) / TS), cm = Math.floor((b.x + b.w / 2) / TS);
      const order = cm === c0 ? [c0, c1] : [cm, c0, c1];
      if (b.vy >= 0) { const r = Math.floor((b.y + b.h) / TS); for (const c of order) { if (c < c0 || c > c1) continue; const t = tAt(c, r); if (SOLID[t] || (t === 2 && prevB <= r * TS + 0.5 + (wasG ? 3 : 0))) { b.y = r * TS - b.h; b.vy = 0; b.onG = true; b.gt = t; b.gcol = c; break; } } }
      else { const r = Math.floor(b.y / TS); for (const c of order) { if (c < c0 || c > c1) continue; if (solidT(c, r)) { b.y = (r + 1) * TS; b.vy = 0; b.head = [c, r]; break; } } }
    }
    const ovl = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

    /* ---------- level start / respawn ---------- */
    function mkEnt(d) { const x = d.tx * TS, by = d.by, t = d.t;
      if (t === 'e') return { t, x: x + 0, y: by - 11, w: 12, h: 11, vx: -22, vy: 0, dir: -1 };
      if (t === 's') return { t, x: x - 1, y: by - 12, w: 14, h: 12, vx: -18, vy: 0, dir: -1 };
      if (t === 'h') return { t, x, y: by - 10, w: 12, h: 10, vx: 0, vy: 0, dir: -1, jt: 0.8 + Math.random() };
      if (t === 'b') return { t, x, y: by - 10, w: 12, h: 9, vx: -30, vy: 0, dir: -1, y0: by - 10, ph: Math.random() * 6 };
      if (t === 'k') return { t, x: x - 2, y: by - 11, w: 14, h: 11, vx: -20, vy: 0, dir: -1 };
      if (t === 'mov') return { t, x, y: by, w: d.w * TS, h: 6, x0: x, y0: by, ax: d.ax, rng: d.rng * TS, spd: d.spd, ph: 0, dx: 0, dy: 0 };
      if (t === 'saw') return { t, cx: x + 6, cy: by + 6, x0: x + 6, y0: by + 6, ax: d.ax, rng: d.rng * TS, spd: d.spd, ph: d.ph || 0, r: 8 };
      if (t === 'star') return { t, x, y: by, w: 12, h: 12, idx: 0 };
      if (t === 'cp') return { t, x: x + 5, y: by - 20, w: 4, h: 20, tx: d.tx, hit: M.cpTx === d.tx };
      if (t === 'boss') return { t, x: x, y: by - 22, w: 26, h: 22, vx: -34, vy: 0, dir: -1, hp: 3, inv: 0, jt: 2.2, th: 2.6, sum: 3, kind: L.arena.kind };
      return null; }
    function startLevel(li, keepCp) {
      M.li = li; const def = LEVELS[li]; L = M.L = buildLevel(def); M.P = pal(def.season, !!def.night); M.mode = 'level'; M.paused = false; M.clear = null; M.parts = []; M.toasts = []; M.arenaOn = false; M.bossDown = false; M.boss = null; M.acc = 0;
      if (!keepCp) { M.cpTx = -1; M.got = [0, 0, 0]; M.coins = 0; M.introT = 0; M.deaths = 0; } else M.introT = 2.3;
      M.ents = []; let si = 0; L.E.forEach(d => { const e = mkEnt(d); if (!e) return; if (e.t === 'star') e.idx = si++; if (e.t === 'boss') M.boss = e; M.ents.push(e); });
      const sx = M.cpTx >= 0 ? M.cpTx * TS + 6 : 2 * TS; let r = 0; const c = Math.floor(sx / TS); while (r < RH && solidT(c, r)) r++; while (r < RH && !solidT(c, r)) r++;
      M.H = { x: sx - 4, y: r * TS - 18, w: 8, h: 18, vx: 0, vy: 0, onG: true, face: 1, st: keepCp ? Math.max(1, SAVE.st) : Math.max(SAVE.st, 0), inv: 0, bike: false, dead: 0, coy: 0, jb: 0, dist: 0, skid: 0, ride: null, ice: 0, pose: 'stand', jumpHeld: false };
      if (keepCp && M.H.st < 1) M.H.st = 1;
      M.cam.x = M.H.x - (GX + GW * 0.4); M.cam.y = 0; M.camInit = true; M.camTy = null; initWeather(); M.prev = {}; M.holdT = 0; M.keys = {};
    }
    function respawn() { const got = M.got.slice(), coins = M.coins, deaths = M.deaths; startLevel(M.li, true); M.got = got; M.coins = coins; M.deaths = deaths; M.ents.forEach(e => { if (e.t === 'star' && M.got[e.idx]) e.taken = 1; }); }

    /* ---------- hero ---------- */
    const U = 3.75 * 0.85, FPS = 60; // one SMW speed unit (1/16 px/frame) in our px/s; 0.85 keeps jump heights matching the courses
    const WALK = 24 * U, RUN = 40 * U, SPRINT = 48 * U, BIKEV = 54 * U, ACC = 1.5 * U * FPS, REL = 1 * U * FPS, SKID = 3 * U * FPS, G_HOLD = 3 * U * FPS, G_FALL = 6 * U * FPS, VFALL = 64 * U, PFULL = 0.93;
    const JUMPT = [80, 82, 85, 87, 90, 92, 95, 97]; // jump speed by run-speed bracket: faster = higher
    function hurt(src) { const H = M.H; if (H.inv > 0 || H.dead || M.clear) return;
      if (H.bike) { H.bike = false; H.h = 18; H.y += 4; H.inv = 1.4; M.ents.push({ t: 'bikeoff', x: H.x, y: H.y + 6, w: 16, h: 12, vx: -H.face * 120, vy: -200 }); sfx(200, 0.15, 0.06, 'sawtooth'); toast('BIKE LOST', HX('#ff6b6b')); return; }
      if (H.st > 0) { H.st--; H.inv = 1.5; sfx(260, 0.12, 0.06, 'square'); setTimeout(() => sfx(170, 0.18, 0.06, 'square'), 90); try { navigator.vibrate && navigator.vibrate(40); } catch (_) {} return; }
      die(); }
    function die() { const H = M.H; if (H.dead) return; H.dead = 0.001; H.vy = -320; H.vx = 0; H.bike = false; M.deaths++; SAVE.st = 1; sfx(330, 0.12, 0.06, 'square'); setTimeout(() => sfx(220, 0.14, 0.06, 'square'), 120); setTimeout(() => sfx(150, 0.3, 0.06, 'square'), 260); try { navigator.vibrate && navigator.vibrate(80); } catch (_) {} }
    function getCoin(n) { M.coins += n || 1; SAVE.coins = (SAVE.coins || 0) + (n || 1); sfx(1318, 0.05, 0.035, 'square'); setTimeout(() => sfx(1760, 0.08, 0.035, 'square'), 50); }
    function powerUp(kind) { const H = M.H; if (kind === 'helm') { if (H.st < 1) H.st = 1; toast('HELMET ON', HX('#ffffff')); } else if (kind === 'pep') { H.st = 2; toast('SPARK PEPPER', HX('#ff8a7a')); }
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => sfx(f, 0.07, 0.045, 'square'), i * 55)); burst(H.x + 4, H.y + 8, 10, [HX('#ffe14d'), HX('#ffffff')], 60, 0.5); }
    function breakBrick(c, r) { setT(c, r, 0); const x = c * TS + 6, y = r * TS + 6, C = platCols(M.P)[M.P.plat]; for (let i = 0; i < 4; i++) M.parts.push({ x: x + (i & 1 ? 3 : -3), y: y + (i & 2 ? 3 : -3), vx: (i & 1 ? 1 : -1) * 60, vy: -200 + (i & 2 ? 60 : 0), l: 1, ml: 1, c: C[1], s: 3, g: 700 }); sfx(120, 0.1, 0.06, 'square'); bumpKill(c, r); }
    function bumpKill(c, r) { for (const e of M.ents) if (isFoe(e) && !e.dead && e.x < (c + 1) * TS && e.x + e.w > c * TS && Math.abs(e.y + e.h - r * TS) < 4) kill(e, 'flip'); }
    function hitBlock(c, r, by) { const t = tAt(c, r), i = r * L.W + c;
      if (t === 4 || t === 5 || t === 6) { setT(c, r, 7); L.bump[i] = 0.18; const x = c * TS, y = r * TS;
        if (t === 4) { getCoin(); M.parts.push({ coin: 1, x: x + 6, y: y - 4, vx: 0, vy: -220, l: 0.45, ml: 0.45, g: 900 }); }
        else if (t === 5) { const kind = M.H.st >= 1 ? 'pep' : 'helm'; M.ents.push({ t: kind, x: x + 1, y, w: 10, h: 10, vx: 0, vy: 0, rise: 12, dir: 1 }); sfx(400, 0.12, 0.05, 'triangle'); }
        else { M.ents.push({ t: 'bike', x: x - 2, y, w: 16, h: 14, vx: 0, vy: 0, rise: 14 }); sfx(300, 0.15, 0.05, 'triangle'); }
        bumpKill(c, r); return; }
      if (t === 3) { if (by === 'shell' || by === 'boom' || (M.H.st >= 1 || M.H.bike)) breakBrick(c, r); else { L.bump[i] = 0.18; sfx(150, 0.05, 0.05, 'square'); bumpKill(c, r); } return; }
      if (t === 8) { lightTnt(c, r); return; }
      if (SOLID[t]) sfx(110, 0.04, 0.04, 'square'); }
    const fuses = [];
    function lightTnt(c, r) { if (fuses.some(f => f.c === c && f.r === r)) return; fuses.push({ c, r, t: 0.45 }); sfx(600, 0.05, 0.04, 'square'); }
    function explode(c, r) { setT(c, r, 0); const X = c * TS + 6, Y = r * TS + 6; M.shake = 0.7; sfx(80, 0.4, 0.09, 'sawtooth'); sfx(55, 0.5, 0.08, 'square');
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const cc = c + i, rr = r + j, t = tAt(cc, rr); if (Math.hypot(i * TS, j * TS) > 30) continue; if (t === 3 || t === 9 || t === 7) { if (t === 3) breakBrick(cc, rr); else setT(cc, rr, 0); } else if (t === 8) lightTnt(cc, rr); }
      for (const e of M.ents) if (isFoe(e) && !e.dead && Math.hypot(e.x + e.w / 2 - X, e.y + e.h / 2 - Y) < 34) kill(e, 'flip');
      const H = M.H; if (!H.dead && Math.hypot(H.x + 4 - X, H.y + 9 - Y) < 34) { H.vy = Math.min(H.vy, -300); H.onG = false; H.ride = null; }
      M.fb = M.fb || []; M.fb.push({ x: X, y: Y, t: 0, T: 0.5, R: 18 }); burst(X, Y, 18, [HX('#fff3a0'), HX('#ffb03a'), HX('#e8432e'), HX('#5a5058')], 120, 0.7, 2); }

    const isFoe = e => e.t === 'e' || e.t === 's' || e.t === 'h' || e.t === 'b' || e.t === 'k' || e.t === 'shell';
    function kill(e, how) { if (e.dead) return;
      if (how === 'stomp' && e.t === 's') { e.t = 'shell'; e.y += 2; e.h = 10; e.w = 12; e.x += 1; e.vx = 0; e.kt = 0.25; return; }
      if (how === 'stomp' && e.t === 'shell') { e.vx = 0; e.kt = 0.25; return; }
      if (how === 'stomp' && e.t === 'e') { e.dead = 'sq'; e.dt = 0.45; return; }
      e.dead = 'flip'; e.vy = -200; e.vx = (Math.random() - 0.5) * 60; e.dt = 2; burst(e.x + e.w / 2, e.y + 4, 4, [HX('#ffffff')], 40, 0.3); }
    function stomp(e) { const H = M.H; kill(e, 'stomp'); H.vy = -(M.prev.j ? 88 : 80) * U; H.onG = false; H.ride = null; M.combo = (M.combo || 0) + 1; sfx(200 + M.combo * 80, 0.08, 0.06, 'square'); burst(e.x + e.w / 2, e.y, 5, [HX('#ffffff'), HX('#ffe14d')], 50, 0.3); if (M.combo >= 3) getCoin(); }

    function readInput(dt) { const T = Object.values(M.ptrs), k = M.keys;
      const I = { l: !!(k.l || T.indexOf('l') >= 0), r: !!(k.r || T.indexOf('r') >= 0), j: !!(k.j || T.indexOf('a') >= 0), b: !!(k.b || T.indexOf('b') >= 0), d: !!k.d };
      I.jp = I.j && !M.prev.j; I.bp = I.b && !M.prev.b; M.prev = I;
      if ((I.l || I.r) && !(I.l && I.r)) M.holdT += dt; else M.holdT = 0;
      I.run = I.b || (M.touch && M.holdT > 0.9); return I; }

    function heroStep(dt, I) { const H = M.H;
      if (H.dead) { H.dead += dt; H.vy += 900 * dt; H.y += H.vy * dt; if (H.dead > 2) respawn(); return; }
      if (M.clear) { I = { l: false, r: M.clear.t > 0.3, j: false, b: false, run: false }; }
      if (H.ride) { const p = H.ride; H.x += p.dx; H.y = p.y - H.h; }
      // Super Mario World's documented movement (speeds in 1/16 px per frame at 60 fps), scaled to our 12px tiles
      const dir = (I.r ? 1 : 0) - (I.l ? 1 : 0), ice = H.onG && H.ice, aMul = ice ? 0.25 : 1, rMul = ice ? 0.12 : 1; H.skid = 0;
      if (H.onG) { if (I.run && dir && dir * H.vx >= RUN - 1 && !H.bike) H.pm = Math.min(PFULL, (H.pm || 0) + dt); else if (!(I.run && dir)) H.pm = Math.max(0, (H.pm || 0) - dt * 2); }
      const max = H.bike ? BIKEV : (I.run && H.pm >= PFULL) ? SPRINT : I.run ? RUN : WALK, sp = Math.abs(H.vx);
      if (dir) { H.face = dir;
        if (H.vx * dir < 0) { H.vx += dir * (H.onG ? SKID * aMul : ACC) * dt; if (H.onG && sp > 30) { H.skid = 1; H.face = dir; if (Math.random() < dt * 30) burst(H.x + 4 - dir * 4, H.y + H.h - 1, 1, [HX('#ffffff'), HX('#d4d9e2')], 20, 0.3); } }
        else if (sp < max) H.vx = Math.min(max, sp + ACC * aMul * dt) * dir;
        else if (H.onG) H.vx = Math.max(max, sp - REL * rMul * dt) * dir; }
      else if (H.onG) { const dec = REL * rMul * dt; H.vx = sp <= dec ? 0 : H.vx - Math.sign(H.vx) * dec; }
      if (I.jp) H.jb = 0.1; else H.jb -= dt; H.coy = H.onG ? 0.07 : H.coy - dt;
      if (H.jb > 0 && H.coy > 0) { const b = Math.min(7, Math.floor(Math.abs(H.vx) / U / 8)); H.vy = -JUMPT[b] * U * (H.bike ? 1.08 : 1); H.onG = false; H.coy = 0; H.jb = 0; H.ride = null; sfx(H.bike ? 330 : 520, 0.07, 0.045, 'square'); setTimeout(() => sfx(H.bike ? 440 : 700, 0.06, 0.035, 'square'), 40); }
      H.vy += (H.vy < 0 && I.j ? G_HOLD : G_FALL) * dt; if (H.vy > VFALL) H.vy = VFALL;
      if (H.onG && sp >= SPRINT - 1 && Math.random() < dt * 12) burst(H.x + 4 - H.face * 5, H.y + H.h - 1, 1, [HX('#ffffff')], 15, 0.25);
      if (I.bp && H.st === 2 && !H.bike && M.ents.filter(e => e.t === 'spark').length < 2) { M.ents.push({ t: 'spark', x: H.x + (H.face > 0 ? H.w : -6), y: H.y + 6, w: 6, h: 6, vx: H.face * 190, vy: 80, life: 2 }); sfx(880, 0.05, 0.04, 'square'); }
      const prevB = H.y + H.h, wasRide = H.ride; moveBody(H, dt);
      if (H.hx && tAt(H.hc, H.hr) === 8) lightTnt(H.hc, H.hr);
      if (H.head) hitBlock(H.head[0], H.head[1], 'head');
      // moving platforms
      H.ride = null; if (!H.onG && H.vy >= 0) for (const p of M.ents) { if (p.t !== 'mov') continue; if (H.x + H.w > p.x + 1 && H.x < p.x + p.w - 1 && prevB <= p.y + 2 + Math.max(0, p.dy) + (wasRide === p ? 4 : 0) && H.y + H.h >= p.y - (wasRide === p ? 4 : 0)) { H.y = p.y - H.h; H.vy = 0; H.onG = true; H.ride = p; H.gt = 2; break; } }
      if (H.onG) { M.combo = 0; H.ice = H.gt === 12 || (H.gt === 2 && M.P.id === 'winter' && !H.ride) ? 1 : 0;
        if (H.gt === 11) { H.vy = I.j ? -400 : -330; H.onG = false; L.bump[Math.floor((H.y + H.h + 1) / TS) * L.W + H.gcol] = -0.2; sfx(300, 0.1, 0.06, 'triangle'); setTimeout(() => sfx(600, 0.12, 0.05, 'triangle'), 60); }
        else if (H.gt === 9) { const i = Math.floor((H.y + H.h + 1) / TS) * L.W + H.gcol; if (!L.cr[i]) L.cr[i] = 0.001; }
        else if (H.gt === 8) lightTnt(H.gcol, Math.floor((H.y + H.h + 1) / TS)); }
      if (Math.abs(H.vx) > 1 && H.onG) H.dist += Math.abs(H.vx) * dt; if (H.inv > 0) H.inv -= dt;
      // tiles you overlap: coins + spikes
      const c0 = Math.floor(H.x / TS), c1 = Math.floor((H.x + H.w) / TS), r0 = Math.floor(H.y / TS), r1 = Math.floor((H.y + H.h) / TS);
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) { const t = tAt(c, r); if (t === 14) { setT(c, r, 0); getCoin(); burst(c * TS + 6, r * TS + 6, 4, [HX('#fff3a0'), HX('#ffe14d')], 30, 0.25); }
        else if (t === 10 && H.y + H.h > r * TS + 6 && H.x + H.w > c * TS + 1 && H.x < c * TS + 11) hurt(); }
      if (H.y > LVH + 30) die();
      H.pose = !H.onG ? (H.vy < 0 ? 'jump' : 'fall') : H.skid ? 'skid' : Math.abs(H.vx) > 6 ? ['w1', 'w2', 'w3', 'w2'][Math.floor(H.dist / 7) % 4] : (I.d ? 'duck' : 'stand');
    }

    /* ---------- everything else that moves ---------- */
    function entStep(dt) { const H = M.H, cx0 = M.cam.x - 40, cx1 = M.cam.x + LW + 60;
      for (const e of M.ents) {
        if (e.t === 'mov') { e.ph += dt * e.spd; const k = (1 - Math.cos(e.ph)) / 2, nx = e.ax === 'x' ? e.x0 + e.rng * k : e.x0, ny = e.ax === 'y' ? e.y0 - e.rng * k : e.y0; e.dx = nx - e.x; e.dy = ny - e.y; e.x = nx; e.y = ny; continue; }
        if (e.t === 'saw') { e.ph += dt * e.spd; const k = Math.sin(e.ph); if (e.ax === 'x') e.cx = e.x0 + e.rng * k; else e.cy = e.y0 - e.rng * (1 + k) / 2; if (!H.dead && Math.hypot(H.x + 4 - e.cx, H.y + 9 - e.cy) < e.r + 4) hurt(); continue; }
        if (e.t === 'star') { if (!e.taken && !M.got[e.idx] && ovl(H, e)) { e.taken = 1; M.got[e.idx] = 1; const n = M.got.reduce((a, b) => a + b, 0); toast('STAR ' + n + '/3', HX('#ffe14d'), 2); [784, 988, 1175, 1568].forEach((f, i) => setTimeout(() => sfx(f, 0.08, 0.05, 'triangle'), i * 60)); burst(e.x + 6, e.y + 6, 14, [HX('#ffe14d'), HX('#ffffff')], 80, 0.6); } continue; }
        if (e.t === 'cp') { if (!e.hit && H.x + 4 > e.x) { e.hit = 1; M.cpTx = e.tx; toast('CHECKPOINT', HX('#7dffa0')); sfx(660, 0.08, 0.05, 'triangle'); setTimeout(() => sfx(990, 0.12, 0.05, 'triangle'), 80); if (H.st < 1) { H.st = 1; } } continue; }
        if (e.gone) continue;
        if (e.x < cx0 - 200 || e.x > cx1 + 40) { if (!e.awake) continue; if (e.t === 'spark' || e.t === 'rock' || e.t === 'snow') e.gone = 1; continue; }
        e.awake = 1;
        if (e.dead) { e.dt -= dt; if (e.dead === 'flip') { e.vy += 700 * dt; e.x += e.vx * dt; e.y += e.vy * dt; } if (e.dt <= 0) e.gone = 1; continue; }
        if (e.t === 'helm' || e.t === 'pep' || e.t === 'bike') { if (e.rise > 0) { const d = Math.min(e.rise, 30 * dt); e.y -= d; e.rise -= d; if (e.rise <= 0 && e.t === 'helm') e.vx = 32; }
          else { e.vy = Math.min(300, e.vy + 900 * dt); moveBody(e, dt); if (e.hx) e.vx = -e.vx; }
          if (e.rise <= 0 && ovl(H, e) && !H.dead) { e.gone = 1; if (e.t === 'bike') { if (!H.bike) { H.bike = true; H.h = 22; H.y -= 4; } toast('BIKE!', HX('#ffe14d'), 2); [392, 523, 659, 784].forEach((f, i) => setTimeout(() => sfx(f, 0.08, 0.05, 'square'), i * 50)); } else powerUp(e.t); }
          if (e.y > LVH + 40) e.gone = 1; continue; }
        if (e.t === 'bikeoff') { e.vy += 700 * dt; e.x += e.vx * dt; e.y += e.vy * dt; if (e.y > LVH + 60) e.gone = 1; continue; }
        if (e.t === 'spark') { e.life -= dt; e.vy += 900 * dt; moveBody(e, dt); if (e.onG) e.vy = -170; if (e.hx) { if (tAt(e.hc, e.hr) === 8) lightTnt(e.hc, e.hr); e.gone = 1; burst(e.x + 3, e.y + 3, 4, [HX('#ffb03a')], 40, 0.25); } if (e.life <= 0 || e.y > LVH + 20) e.gone = 1;
          for (const f of M.ents) if (!e.gone && isFoe(f) && !f.dead && f.awake && ovl(e, f)) { kill(f, 'flip'); e.gone = 1; sfx(300, 0.05, 0.05, 'square'); }
          if (!e.gone && M.boss && !M.boss.dead && M.boss.inv <= 0 && ovl(e, M.boss)) { e.gone = 1; bossHit(0.25); } continue; }
        if (e.t === 'rock' || e.t === 'snow') { if (e.t === 'rock') { e.vy += 520 * dt; e.x += e.vx * dt; e.y += e.vy * dt; if (solidT(Math.floor((e.x + 4) / TS), Math.floor((e.y + 8) / TS)) && e.vy > 0) { e.gone = 1; burst(e.x + 4, e.y + 6, 5, [HX('#8a5a34'), HX('#c07a3e')], 50, 0.35); } }
          else { e.vy = Math.min(300, e.vy + 900 * dt); moveBody(e, dt); if (e.hx) { e.gone = 1; burst(e.x + 4, e.y + 4, 8, [HX('#ffffff'), HX('#bcd5f2')], 60, 0.4); } e.rot = (e.rot || 0) + e.vx * dt * 0.3; }
          if (!H.dead && ovl(H, e)) { if (H.bike && e.t === 'snow') { e.gone = 1; } else hurt(); } if (e.y > LVH + 30) e.gone = 1; continue; }
        if (e.t === 'boss') { bossStep(e, dt); continue; }
        // enemies
        if (e.kt > 0) e.kt -= dt;
        if (e.t === 'b') { e.ph += dt * 3; e.x += e.vx * dt; e.y = e.y0 + Math.sin(e.ph) * 10; }
        else if (e.t === 'h') { e.vy = Math.min(330, e.vy + 900 * dt); const wasG = e.onG; moveBody(e, dt); if (e.onG) { e.vx = 0; if (!wasG) e.jt = 0.9 + Math.random() * 0.7; e.jt -= dt; e.dir = H.x < e.x ? -1 : 1; if (e.jt <= 0) { e.vy = -260; e.vx = e.dir * 55; e.onG = false; } } else if (e.hx) e.vx = -e.vx * 0.5; }
        else { e.vy = Math.min(330, e.vy + 900 * dt); moveBody(e, dt);
          if (e.t === 'shell') { if (e.hx) { e.vx = -e.vx; const t = tAt(e.hc, e.hr); if (t >= 3 && t <= 8) hitBlock(e.hc, e.hr, 'shell'); sfx(140, 0.04, 0.04, 'square'); }
            if (e.vx) for (const f of M.ents) if (f !== e && isFoe(f) && !f.dead && f.awake && ovl(e, f)) { kill(f, 'flip'); sfx(400, 0.06, 0.05, 'square'); M.combo = (M.combo || 0) + 1; }
            if (e.vx && M.boss && !M.boss.dead && M.boss.inv <= 0 && ovl(e, M.boss)) { bossHit(1); e.vx = -e.vx; } }
          else { if (e.hx) e.vx = -e.vx;
            if (e.t === 's' && e.onG) { const fc = Math.floor((e.vx > 0 ? e.x + e.w + 1 : e.x - 1) / TS), fr = Math.floor((e.y + e.h + 2) / TS); if (!solidT(fc, fr) && tAt(fc, fr) !== 2) e.vx = -e.vx; } }
          if (e.vx) e.dir = e.vx > 0 ? 1 : -1; }
        if (e.y > LVH + 40) { e.gone = 1; continue; }
        // touching the hero
        if (H.dead || !ovl(H, e)) continue;
        const fromTop = H.vy > 0 && H.y + H.h - H.vy * dt <= e.y + 6;
        if (e.t === 'shell' && !e.vx) { if (e.kt > 0) continue; e.vx = (H.x + 4 < e.x + e.w / 2 ? 1 : -1) * 190; e.kt = 0.25; sfx(500, 0.05, 0.05, 'square'); if (fromTop) { H.vy = -200; } continue; }
        if (e.t === 'shell' && e.kt > 0) continue;
        if (H.bike && e.t !== 'k') { kill(e, 'flip'); sfx(260, 0.06, 0.06, 'square'); continue; }
        if (fromTop && e.t !== 'k') stomp(e);
        else if (fromTop && H.bike) stomp(e);
        else hurt(); }
      M.ents = M.ents.filter(e => !e.gone);
      // crumbling ledges + fuses
      for (let i = 0; i < L.cr.length; i++) { const v = L.cr[i]; if (!v) continue; if (v > 0) { L.cr[i] += dt; if (v > 0.45 && L.T[i] === 9) { L.T[i] = 0; L.cr[i] = -5; const c = i % L.W, r = Math.floor(i / L.W); M.parts.push({ x: c * TS + 6, y: r * TS + 3, vx: 0, vy: 0, l: 1.2, ml: 1.2, c: platCols(M.P)[M.P.plat][1], s: 5, g: 500, blk: 1 }); sfx(130, 0.08, 0.04, 'square'); } }
        else { L.cr[i] += dt; if (L.cr[i] >= 0) { const c = i % L.W, r = Math.floor(i / L.W); const hb = { x: c * TS, y: r * TS, w: TS, h: TS }; if (ovl(hb, H)) L.cr[i] = -0.5; else { L.T[i] = 9; L.cr[i] = 0; } } } }
      for (let i = fuses.length - 1; i >= 0; i--) { fuses[i].t -= dt; if (fuses[i].t <= 0) { const f = fuses.splice(i, 1)[0]; if (tAt(f.c, f.r) === 8) explode(f.c, f.r); } }
      for (let i = 0; i < L.bump.length; i++) if (L.bump[i]) { L.bump[i] += L.bump[i] > 0 ? -dt : dt; if (Math.abs(L.bump[i]) < dt) L.bump[i] = 0; }
    }

    /* ---------- the season bosses ---------- */
    function bossHit(dmg) { const b = M.boss; b.hp -= dmg; b.inv = dmg >= 1 ? 1 : 0.3; M.shake = 0.5; sfx(150, 0.15, 0.08, 'square'); setTimeout(() => sfx(110, 0.2, 0.07, 'square'), 80);
      if (b.hp <= 0.01) { b.dead = 'flip'; b.dt = 3; b.vy = -260; b.vx = 0; M.bossDown = true; toast(BOSSNAME[b.kind] + ' DOWN!', HX('#ffe14d'), 2, 2.4); JING('win');
        const a = L.arena; for (let r = 0; r < RH; r++) if (tAt(a.x1, r) === 13 && r >= 2 && r * TS < a.by) { setT(a.x1, r, 0); burst(a.x1 * TS + 6, r * TS + 6, 4, [HX('#b4bacb'), HX('#787b8e')], 70, 0.6, 2); }
        burst(b.x + 13, b.y + 10, 30, [HX('#ffe14d'), HX('#ffffff'), HX('#ff8a2a')], 140, 1, 2); } }
    function bossStep(b, dt) { const H = M.H; if (!M.arenaOn) return;
      if (b.dead) { b.vy += 600 * dt; b.y += b.vy * dt; return; }
      if (b.inv > 0) b.inv -= dt; const ang = 3 - b.hp, spd = 34 + ang * 16;
      b.vy = Math.min(380, b.vy + 900 * dt); const wasG = b.onG; moveBody(b, dt);
      if (b.onG) { if (!wasG && b.air > 0.3) { M.shake = 0.5; sfx(70, 0.2, 0.08, 'square'); burst(b.x + 13, b.y + b.h, 10, [HX('#d4d9e2'), HX('#8b92a3')], 70, 0.4); if (b.kind === 'fall' && H.onG && Math.abs(H.x - b.x) < 120) { H.vy = -150; H.onG = false; } } b.air = 0; b.vx = b.dir * spd; if (b.hx) { b.dir = -b.dir; b.vx = b.dir * spd; } }
      else { b.air = (b.air || 0) + dt; if (b.hx) b.vx = -b.vx; }
      b.jt -= dt; if (b.jt <= 0 && b.onG) { b.jt = (b.kind === 'fall' ? 1.5 : 2.6) - ang * 0.3; b.dir = H.x < b.x ? -1 : 1; b.vy = b.kind === 'fall' ? -360 : -320; b.vx = b.dir * (60 + ang * 20); b.onG = false; }
      b.th -= dt; if (b.th <= 0) { b.th = 2.8 - ang * 0.4; const mx = b.x + 13, my = b.y + 4, dx = H.x - mx;
        if (b.kind === 'summer') { const T = 1.0; M.ents.push({ t: 'rock', x: mx - 4, y: my, w: 8, h: 8, vx: dx / T, vy: -260, awake: 1 }); sfx(200, 0.08, 0.05, 'square'); }
        else if (b.kind === 'fall') { for (let k = -1; k <= 1; k++) M.ents.push({ t: 'rock', x: mx - 4, y: my, w: 8, h: 8, vx: dx / 1.1 + k * 50, vy: -280, awake: 1, nut: 1 }); sfx(240, 0.08, 0.05, 'square'); }
        else if (b.kind === 'winter') { M.ents.push({ t: 'snow', x: mx - 5, y: b.y + b.h - 10, w: 10, h: 10, vx: (dx < 0 ? -1 : 1) * (90 + ang * 20), vy: 0, awake: 1 }); sfx(180, 0.1, 0.05, 'triangle'); }
        else { if (M.ents.filter(e => e.t === 'e' && !e.dead).length < 2) { M.ents.push({ t: 'e', x: mx - 6, y: b.y + b.h - 11, w: 12, h: 11, vx: (dx < 0 ? -1 : 1) * 30, vy: -150, dir: -1, awake: 1 }); sfx(350, 0.08, 0.05, 'square'); } } }
      if (H.dead || !ovl(H, b)) return;
      const fromTop = H.vy > 0 && H.y + H.h - H.vy * dt <= b.y + 8;
      if (fromTop && b.inv <= 0) { bossHit(1); H.vy = -96 * U; H.onG = false; }
      else if (fromTop) { H.vy = -260; }
      else if (b.inv <= 0.6) hurt(); }

    /* ---------- one fixed step of the level ---------- */
    function levelStep(dt) { const H = M.H; const I = readInput(dt);
      entStep(dt); heroStep(dt, I);
      // boss arena
      const a = L.arena; if (a && !M.arenaOn && !H.dead && H.x > (a.x0 + 3) * TS) { M.arenaOn = true; for (let r = 2; r * TS < a.by; r++) setT(a.x0, r, 13); toast(BOSSNAME[a.kind], HX('#ff6b6b'), 2, 2); sfx(110, 0.3, 0.07, 'sawtooth'); }
      // goal gate
      const g = L.gate; if (g && !M.clear && !H.dead) { const gx = g.tx * TS, ty = tapeY(g);
        if (!g.broke && H.x + H.w > gx + 2 && H.x < gx + 42 && H.y < ty + 3 && H.y + H.h > ty) { g.broke = 1; const frac = clamp((g.by - 8 - ty) / 92, 0, 1), n = 1 + Math.round(frac * 9); g.bonus = n; for (let i = 0; i < n; i++) setTimeout(() => getCoin(), i * 70); burst(gx + 21, ty, 16, [HX('#ffe14d'), HX('#ffffff'), HX('#1a1a22')], 90, 0.7); toast('+' + n + ' COINS', HX('#ffe14d'), 1); }
        if (H.x + 4 > gx + 21) finishLevel(); }
      if (M.clear) M.clear.t += dt;
      // camera
      // camera, the SMW way: a dead zone the hero walks around in, and the view only rises when you land higher up
      const hx = H.x + 4, zl = GX + GW * 0.36, zr = GX + GW * 0.5; let cx = M.cam.x;
      if (M.camInit) cx = hx - (GX + GW * 0.4); else if (!H.dead) { if (hx - cx < zl) cx = hx - zl; else if (hx - cx > zr) cx = hx - zr; }
      let lo = 0, hi = L.W * TS - LW; if (M.arenaOn && !M.bossDown) { const ax0 = a.x0 * TS, ax1 = (a.x1 + 1) * TS; if (ax1 - ax0 <= GW) lo = hi = (ax0 + ax1) / 2 - GX - GW / 2; else { lo = ax0 - GX; hi = ax1 - GX - GW; } }
      const want = clamp(cx, lo, Math.max(lo, hi)); M.cam.x = M.camInit || !M.arenaOn ? want : M.cam.x + clamp(want - M.cam.x, -220 * dt, 220 * dt);
      const R = btnRects(), padB = R.touch ? R.bs + 10 : 6, cyMax = LVH + padB - (GY + GH), sy = H.y - M.cam.y;
      if (M.camInit || M.camTy == null) M.camTy = Math.min(cyMax, H.y - GY - 50);
      else if (!H.dead && (H.onG || sy < GY + 14 || sy + H.h > GY + GH - padB)) M.camTy = Math.min(cyMax, H.y - GY - 50);
      if (M.camInit) M.cam.y = M.camTy; M.cam.y += (M.camTy - M.cam.y) * Math.min(1, dt * 3); M.cam.y = Math.min(M.cam.y, cyMax); M.camInit = false;
    }
    const tapeY = g => { const top = g.by - 100, bot = g.by - 8; return Math.round(top + (bot - top) * (0.5 + 0.5 * Math.sin(M.t * 2.1))); };
    function finishLevel() { const lv = LEVELS[M.li]; M.clear = { t: 0, first: !SAVE.clr[lv.id] }; SAVE.clr[lv.id] = 1; const s = starsOf(lv.id).slice(); M.got.forEach((v, i) => { if (v) s[i] = 1; }); SAVE.stars[lv.id] = s; SAVE.st = Math.max(1, M.H.st); SAVE.ni = M.li + 1; if (M.li === LEVELS.length - 1 && !SAVE.end) M.clear.ending = 1; save(); JING('win'); M.clear.newOpen = M.clear.first && M.li < LEVELS.length - 1; }
    function play(dt) { if (M.paused) return; M.t += dt; M.introT += dt; if (M.shake > 0) M.shake = Math.max(0, M.shake - dt * 2);
      M.acc += Math.min(dt, 0.05); const S = 1 / 120; let n = 0; while (M.acc >= S && n < 8) { levelStep(S); M.acc -= S; n++; }
      for (const p of M.parts) { p.l -= dt; p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; } M.parts = M.parts.filter(p => p.l > 0);
      M.toasts.forEach(t => t.age += dt); M.toasts = M.toasts.filter(t => t.age < t.life);
      if (M.fb) { M.fb.forEach(f => f.t += dt); M.fb = M.fb.filter(f => f.t < f.T); } }

    /* ---------- drawing: tiles ---------- */
    const INK = HX('#1a1222');
    const blitX = (sp, x, y, fx, fy, s) => { s = s || 1; x = Math.round(x); y = Math.round(y);
      for (let j = 0; j < sp.h; j++) for (let i = 0; i < sp.w; i++) { const c = sp.d[j * sp.w + i]; if (!c) continue; const u = fx ? sp.ox - i : i - sp.ox, v = fy ? sp.oy - j : j - sp.oy; if (s === 1) PX(x + u, y + v, c); else RF(x + u * s, y + v * s, s, s, c); } };
    const blitSq = (sp, x, y, fx) => { x = Math.round(x); y = Math.round(y); for (let j = 0; j < sp.h; j++) for (let i = 0; i < sp.w; i++) { const c = sp.d[j * sp.w + i]; if (!c) continue; const u = fx ? sp.ox - i : i - sp.ox, v = j - sp.oy; PX(x + Math.round(u * 1.25), y + Math.floor(v * 0.45), c); } };
    const FST = {}; const fortCols = P => { const k = P.id + (P.night ? 'n' : ''); if (FST[k]) return FST[k]; const base = { spring: ['#b8c4ae', '#8c9a84', '#647060', '#3e463c', '#6aa05a'], summer: ['#f6d09a', '#d8a066', '#a8743c', '#6a4422', '#ffe8b8'], fall: ['#d88a66', '#b0603e', '#7c3c2a', '#4a2018', '#f0b080'], winter: ['#d8e6fa', '#a4b8dc', '#7286b0', '#3a4a6e', '#ffffff'] }[P.id]; return FST[k] = base.map(h => DK(HX(h), P.night ? 0.72 : 1)); };
    function gpx(P, wx, wy, d) { const G = P.grass, Dd = P.dirt, gd = 3 + (hs(wx, 77) & 1);
      if (d < 1) return G[0]; if (d < 3) return G[1]; if (d < gd) return G[2];
      let band; const bb = BAY[(wy & 3) * 4 + (wx & 3)]; if (d < 14) band = 0; else if (d < 18) band = bb < (d - 14) / 4 ? 1 : 0; else if (d < 40) band = 1; else if (d < 45) band = bb < (d - 40) / 5 ? 2 : 1; else band = 2;
      if (P.strata) { const sb = ((wy + (hs(wx >> 4, 3) & 3)) >> 3) & 3; if (sb === 2 && band < 2) band++; }
      let c = Dd[band]; const h = hs(wx >> 1, wy >> 1); if ((h & 31) === 0) c = P.speck; else if ((h & 63) === 7) c = P.speck2; return c; }
    function groundTile(sx, sy, c, r, dep, P, top, lE, rE) { const wx0 = c * TS, wy0 = r * TS;
      for (let py = 0; py < TS; py++) { const Y = sy + py; if (Y < 0 || Y >= LH) continue; const d = dep * TS + py, row = Y * LW;
        for (let px = 0; px < TS; px++) { const X = sx + px; if (X < 0 || X >= LW) continue; const wx = wx0 + px; let col = gpx(P, wx, wy0 + py, d);
          if ((lE && px < 2 && (d > 2 || px < 1)) || (rE && px > TS - 3 && (d > 2 || px > TS - 2))) col = DK(col, 0.75); B32[row + X] = col; } }
      if (top) for (let px = 0; px < TS; px++) { const X = sx + px, wx = wx0 + px, hc = hs(wx, 77), G = P.grass, id = P.id, ty = sy;
        if (id === 'spring' && hc % 7 === 0) { const fc = FLOW[(hc >> 4) & 3]; PX(X, ty - 1, (hc >> 7) & 1 ? G[2] : fc); if ((hc >> 7) & 1) PX(X, ty - 2, fc); } else if (id === 'spring' && hc % 5 === 1) PX(X, ty - 1, G[1]);
        else if (id === 'fall' && hc % 4 === 0) PX(X, ty - 1, P.night ? DK(LEAF[(hc >> 5) % 3], 0.6) : LEAF[(hc >> 5) % 3]); else if (id === 'fall' && hc % 6 === 1) PX(X, ty - 1, G[1]);
        else if (id === 'summer' && hc % 17 === 0) PX(X, ty - 1, P.speck2); else if (id === 'winter' && hc % 11 === 0) PX(X, ty - 1, G[1]); } }
    function stoneTile(sx, sy, c, r, P) { const C = fortCols(P), wx0 = c * TS, wy0 = r * TS, moss = P.id === 'spring';
      for (let py = 0; py < TS; py++) { const Y = sy + py; if (Y < 0 || Y >= LH) continue; const yy = wy0 + py, row = Math.floor(yy / 6), off = (row & 1) * 6;
        for (let px = 0; px < TS; px++) { const X = sx + px; if (X < 0 || X >= LW) continue; const xx = wx0 + px; let col;
          if (yy % 6 === 5 || (xx + off) % 12 === 11) col = C[3]; else if (yy % 6 === 0) col = C[0]; else { const h = hs(xx, yy); col = h % 13 === 0 ? C[2] : (moss && h % 29 === 1) ? C[4] : C[1]; }
          B32[Y * LW + X] = col; } } }
    function brickTile(sx, sy, P) { const C = platCols(P)[P.plat]; for (let py = 0; py < TS; py++) for (let px = 0; px < TS; px++) { let c;
      if (py === 0) c = C[4]; else if (py === 11 || py === 5 || px === 11 || (py < 5 && px === 5) || (py > 5 && px === 0)) c = C[3]; else c = (hs(px + sx * 3, py) % 9 === 0) ? C[5] : (py === 1 || py === 6) ? C[0] : C[1]; PX(sx + px, sy + py, c); } }
    function qTile(sx, sy, kind, t) { if (kind === 7) { BOX(sx, sy, 12, 12, HX('#a46e40'), INK, HX('#c88a50')); RF(sx + 1, sy + 10, 10, 1, HX('#6e4528')); [[2, 2], [9, 2], [2, 9], [9, 9]].forEach(([a, b]) => PX(sx + a, sy + b, HX('#5a3820'))); return; }
      const g = (Math.floor(t * 3) % 4 === 0) ? HX('#ffe15a') : HX('#ffd23f'); BOX(sx, sy, 12, 12, g, INK, HX('#fff3a0')); RF(sx + 1, sy + 10, 10, 1, HX('#d89a1a')); RF(sx + 10, sy + 2, 1, 8, HX('#d89a1a'));
      if (kind === 6) { drawWheel(sx + 3.5, sy + 7, 0, false); drawWheel(sx + 8.5, sy + 7, 0, false); RF(sx + 3, sy + 3, 6, 2, HX('#e8312f')); } else drawStar(sx + 4, sy + 3, kind === 5 ? HX('#e8312f') : HX('#a5641a')); }
    function tntTile(sx, sy, lit, t) { const fl = lit && (Math.floor(t * 16) & 1); RF(sx, sy, 12, 12, INK); RF(sx + 1, sy + 1, 10, 10, fl ? HX('#ffffff') : HX('#c8302a')); RF(sx + 1, sy + 1, 10, 1, fl ? HX('#ffffff') : HX('#e8584a')); RF(sx + 1, sy + 4, 10, 4, fl ? HX('#fff3a0') : HX('#ffe14d')); PX(sx + 3, sy + 5, INK); PX(sx + 4, sy + 6, INK); PX(sx + 5, sy + 5, INK); PX(sx + 7, sy + 5, INK); PX(sx + 7, sy + 6, INK); PX(sx + 8, sy + 5, INK); RF(sx + 1, sy + 9, 10, 2, HX('#8a1a18')); }
    function iceTile(sx, sy) { BOX(sx, sy, 12, 12, ICE1, HX('#4a7aa8'), ICE0); RF(sx + 1, sy + 7, 10, 4, ICE2); PX(sx + 3, sy + 3, ICE0); PX(sx + 4, sy + 4, ICE0); PX(sx + 8, sy + 2, ICE0); }
    function spikeTile(sx, sy, night) { const sc = HX(night ? '#a0a6b6' : '#e6eaf2'), sd = HX(night ? '#555a6a' : '#8b92a3'); for (let k = 0; k < 2; k++) for (let i = 0; i < 6; i++) { const h = Math.round(6 - Math.abs(i - 2.5) * 2); for (let j = 0; j < h; j++) PX(sx + k * 6 + i, sy + 11 - j, i < 3 ? sc : sd); } }
    function springTile(sx, sy, sq) { const h = sq ? 3 : 6, y = sy + 12; RF(sx, y - 1, 12, 1, HX('#5a2a2a')); for (let k = 0; k < h; k++) { PX(sx + 2 + ((k & 1) ? 0 : 7), y - 2 - k, HX('#cfd4de')); for (let i = 3; i < 9; i++) if (((i + k) & 3) === 0) PX(sx + i, y - 2 - k, HX('#8b92a3')); } RF(sx, y - 3 - h, 12, 2, HX('#e8312f')); RF(sx, y - 4 - h, 12, 1, INK); for (let i = 1; i < 12; i += 4) PX(sx + i, y - 3 - h, HX('#ffffff')); }
    function coinTile(sx, sy, t, ph) { const f = Math.floor(t * 8 + ph) % 4, w = [5, 3, 1, 3][f], x = sx + 6 - Math.ceil(w / 2); RF(x - 1, sy + 2, w + 2, 9, INK); RF(x, sy + 3, w, 7, HX('#ffd23f')); if (w > 1) RF(x, sy + 3, 1, 7, HX('#fff3a0')); if (w > 2) RF(x + w - 1, sy + 4, 1, 5, HX('#d89a1a')); }
    function plankRow(sx, wx, wy, th, P, crumb, jit) { for (let i = 0; i < TS; i++) colP(sx + i + (jit || 0), wx + i, wy, th, P, crumb, jit || 0, false); }

    function drawTiles(P, t) { const CX = CXs, CY = CYs, c0 = Math.max(0, Math.floor(CX / TS)), c1 = Math.min(L.W - 1, Math.floor((CX + LW) / TS)), r0 = Math.max(0, Math.floor(CY / TS)), r1 = Math.floor((CY + LH) / TS), GT = L.fort ? 13 : 1;
      const rA = L.fort ? Math.floor(CY / TS) : r0; for (let r = rA; r <= r1; r++) for (let c = c0; c <= c1; c++) { if (r < 0) { stoneTile(c * TS - CX, r * TS - CY, c, r, P); continue; } const rr = Math.min(r, RH - 1), i = rr * L.W + c; let tt = L.T[i]; if (r >= RH && tt !== GT) continue; if (!tt) continue;
        const sx = c * TS - CX, sy = r * TS - CY + (r < RH && L.bump[i] > 0 ? -Math.round(Math.sin(L.bump[i] / 0.18 * Math.PI) * 4) : 0);
        if (tt === 1) { const dep = r >= RH ? L.dep[i] + (r - RH + 1) : L.dep[i], lE = tAt(c - 1, rr) !== 1 && c > 0, rE = tAt(c + 1, rr) !== 1 && c < L.W - 1; groundTile(sx, sy, c, r, dep, P, r < RH && dep === 0, lE, rE); }
        else if (tt === 13) stoneTile(sx, sy, c, r, P);
        else if (tt === 2) plankRow(sx, c * TS, r * TS, 6, P, false, 0);
        else if (tt === 9) { const cr = L.cr[i], jit = cr > 0 ? (Math.floor(t * 40) & 1 ? 1 : -1) : 0; plankRow(sx, c * TS, r * TS, 8, P, true, jit); }
        else if (tt === 3) brickTile(sx, sy, P);
        else if (tt >= 4 && tt <= 7) qTile(sx, sy, tt === 4 ? 4 : tt, t);
        else if (tt === 8) tntTile(sx, sy, fuses.some(f => f.c === c && f.r === rr), t);
        else if (tt === 10) spikeTile(sx, sy, P.night);
        else if (tt === 11) springTile(sx, sy, L.bump[i] < 0);
        else if (tt === 12) iceTile(sx, sy);
        else if (tt === 14) coinTile(sx, sy, t, (c + r) & 3); } }

    /* ---------- backdrops ---------- */
    function drawFortBack(P, t) { const C = fortCols(P), b0 = DK(C[2], 0.42), b1 = DK(C[2], 0.32), b2 = DK(C[3], 0.5), ox = Math.floor(CXs * 0.5), oy = Math.floor(CYs * 0.5);
      for (let y = 0; y < LH; y++) { const v = y + oy, row = y * LW, m = ((v % 10) + 10) % 10 === 0, br = Math.floor(v / 10) & 1; for (let x = 0; x < LW; x++) { const u = x + ox; let c = m || ((((u + br * 10) % 20) + 20) % 20 === 0) ? b2 : (hs(u >> 1, v >> 1) % 17 === 0 ? b1 : b0); B32[row + x] = c; } }
      for (let wxi = Math.floor((CXs * 0.5) / 120) - 1; wxi <= Math.floor((CXs * 0.5 + LW) / 120) + 1; wxi++) { const X = wxi * 120 + 50 - ox, Y = Math.round(LVH * 0.3 - oy * 0); const sky = MX(P.sky[0], P.sky[1], 0.5); RF(X - 1, Y - 1, 14, 22, b2); RF(X, Y, 12, 20, sky); RF(X + 5, Y, 2, 20, b2); RF(X, Y + 9, 12, 2, b2); if (P.stars) { PX(X + 2, Y + 3, HX('#ffffff')); PX(X + 9, Y + 14, HX('#ffffff')); } } }
    function drawLava(t) { const top = LVH - 10 - CYs; const c0 = Math.max(0, Math.floor(CXs / TS)), c1 = Math.min(L.W - 1, Math.floor((CXs + LW) / TS));
      for (let c = c0; c <= c1; c++) { if (tAt(c, RH - 1) !== 0) continue; for (let px = 0; px < TS; px++) { const X = c * TS + px - CXs; if (X < 0 || X >= LW) continue; const wv = Math.round(Math.sin((c * TS + px) * 0.25 + t * 3) * 1.5);
        for (let Y = Math.max(0, top + wv); Y < LH; Y++) { const d = Y - top - wv; let col = d < 1 ? HX('#fff3a0') : d < 3 ? HX('#ffb03a') : (BAY[(Y & 3) * 4 + (X & 3)] < 0.3 + 0.2 * Math.sin(t * 2 + X * 0.1)) ? HX('#e8432e') : HX('#ff6a2a'); B32[Y * LW + X] = col; } } } }
    function drawDecor(P, t) { for (const d of L.DEC) { const x = d.tx * TS - CXs, y = d.by - CYs; if (x < -20 || x > LW + 20) continue;
      if (d.t === 'tree') blit(P.trees[d.v % P.trees.length], x + 6 + (d.dx - 4) * 0.5, y + 1); else if (d.t === 'sign') drawSign({ x: d.tx * TS + 6, y: d.by, k: d.k }, P.night);
      else if (d.t === 'torch') { RF(x + 4, y, 4, 2, HX('#4b4d5c')); RF(x + 5, y - 3, 2, 4, HX('#6e4528')); const f = Math.floor(t * 10 + d.tx) & 1; RF(x + 4, y - 7 - f, 4, 4, HX('#ff8a2a')); RF(x + 5, y - 9 - f, 2, 4, HX('#ffe14d')); PX(x + 5 + f, y - 10 - f, HX('#ffffff'));
        for (let j = -12; j <= 12; j++) for (let i = -12; i <= 12; i++) { const dd = Math.hypot(i, j); if (dd < 7 || dd > 12) continue; if (((i + j) & 1) === 0 && BAY[((j & 3) * 4) + (i & 3)] > dd / 14) { const X = x + 6 + i, Y = y - 6 + j; if (X >= 0 && Y >= 0 && X < LW && Y < LH) B32[Y * LW + X] = BL(B32[Y * LW + X], HX('#ff8a2a'), 0.25); } } } } }

    /* ---------- drawing: things ---------- */
    function drawGate(g, t, night) { const x = g.tx * TS - CXs, y = g.by - CYs, post = HX(night ? '#8a90a2' : '#d8dce6'), pd = HX('#4a4f66');
      RF(x, y - 104, 3, 104, post); RF(x + 40, y - 104, 3, 104, post); RF(x, y - 104, 1, 104, pd); RF(x + 40, y - 104, 1, 104, pd); RF(x - 1, y - 106, 5, 3, HX('#ffd23f')); RF(x + 39, y - 106, 5, 3, HX('#ffd23f'));
      for (let i = 0; i < 44; i++) for (let j = 0; j < 7; j++) PX(x - 1 + i, y - 114 + j, (((i >> 1) + (j >> 1)) & 1) ? HX('#1a1a22') : HX('#ffffff')); PT('FINISH', x + 21, y - 123, 1, HX('#ffe14d'), INK, 'c');
      if (!g.broke) { const ty = tapeY(g) - CYs; RF(x + 3, ty - 1, 37, 5, INK); for (let i = 0; i < 37; i++) RF(x + 3 + i, ty, 1, 3, ((i >> 2) & 1) ? HX('#ffe14d') : HX('#ff8a2a')); } }
    function drawEnt(e, P, t) { const sea = P.id, x = e.x - CXs, y = e.y - CYs, f = Math.floor(t * 6) & 1;
      if (e.t === 'mov') { for (let i = 0; i < e.w; i++) colP(Math.round(x) + i, Math.round(e.x) + i, Math.round(e.y), 6, P, false, 0, i < 1 || i > e.w - 2); RF(Math.round(x) + 2, Math.round(y) + 2, 1, 1, INK); RF(Math.round(x) + e.w - 3, Math.round(y) + 2, 1, 1, INK); return; }
      if (e.t === 'saw') { const c = HX(P.night ? '#3a3a48' : '#5a5f70'); if (e.ax === 'x') LINE(e.x0 - e.rng - CXs, e.y0 - CYs, e.x0 + e.rng - CXs, e.y0 - CYs, c); else RF(e.x0 - CXs, e.y0 - e.rng - CYs, 1, e.rng, c); drawSaw(e.cx - CXs, e.cy - CYs, e.r, -t * 14, P.night); return; }
      if (e.t === 'star') { if (e.taken) return; const b = Math.round(Math.sin(t * 3 + e.idx) * 1.5), had = starsOf(LEVELS[M.li].id)[e.idx]; drawStarK(x + 1, y + 1 + b, 2, had ? HX('#c8b8ff') : HX('#ffe14d'), INK); if (!had && (Math.floor(t * 3 + e.idx) % 3 === 0)) PX(x + 3, y + 3 + b, HX('#ffffff')); return; }
      if (e.t === 'cp') { drawFlag(Math.round(x), Math.round(e.y + e.h - CYs), e.hit, t, P.night); return; }
      if (e.t === 'helm') { blit(HELM, x + 5, y + 10); return; } if (e.t === 'pep') { blit(PEP, x + 5, y + 10 + Math.round(Math.sin(t * 5))); return; }
      if (e.t === 'bike' || e.t === 'bikeoff') { const cx = x + 8, by = y + e.h; drawWheel(cx - 10, by - 5, 0, P.night); drawWheel(cx + 10, by - 5, 0, P.night); blit(BIKE, cx, by - 5, e.t === 'bikeoff' && e.vx < 0); return; }
      if (e.t === 'spark') { const c1 = HX('#ffe14d'), c2 = HX('#ff8a2a'); RF(x + 1, y + 1, 4, 4, f ? c1 : c2); PX(x, y + 2 + f, c2); PX(x + 5, y + 3 - f, c2); PX(x + 2, y + 1, HX('#ffffff')); return; }
      if (e.t === 'rock') { const c = e.nut ? HX('#c07a3e') : HX('#8a5a34'); RF(x, y + 1, 8, 6, INK); RF(x + 1, y, 6, 8, INK); RF(x + 1, y + 1, 6, 6, c); RF(x + 2, y + 2, 2, 2, DK(c, 1.3)); if (e.nut) RF(x + 1, y, 6, 2, HX('#6e4528')); return; }
      if (e.t === 'snow') { for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const d = Math.hypot(i + 0.5, j + 0.5); if (d > 5.5) continue; PX(x + 5 + i, y + 5 + j, d > 4.6 ? INK : (i + j > 2 ? HX('#bcd5f2') : HX('#ffffff'))); } return; }
      if (e.t === 'boss') { if (e.inv > 0 && (Math.floor(t * 20) & 1) && !e.dead) return; const sp = walkerSpr(e.kind, f), cx = x + 13, by = y + e.h; blitX(sp, cx, by, e.dir < 0, !!e.dead, 2);
        if (!e.dead) { const cy = by - 34; RF(cx - 6, cy + 2, 13, 4, INK); RF(cx - 5, cy + 3, 11, 2, HX('#ffd23f')); [-5, 0, 5].forEach(k => { RF(cx + k - 1, cy - 2, 3, 4, INK); RF(cx + k, cy - 1, 1, 3, HX('#ffd23f')); }); PX(cx, cy + 3, HX('#e8312f')); } return; }
      const dx = Math.round(x + e.w / 2), by = Math.round(y + e.h), fl = (e.dir || -1) < 0, flip = e.dead === 'flip';
      let sp = null; if (e.t === 'e') sp = walkerSpr(sea, f); else if (e.t === 's') sp = snailSpr(sea, f); else if (e.t === 'shell') sp = shellSpr(sea, e.vx ? Math.floor(t * 14) % 4 & 1 : 0); else if (e.t === 'h') sp = hopSpr(sea, e.onG ? 0 : 1); else if (e.t === 'b') sp = birdSpr(sea, Math.floor(t * 8) & 1); else if (e.t === 'k') sp = spikySpr(f);
      if (!sp) return; if (e.dead === 'sq') { blitSq(sp, dx, by, fl); return; } if (flip) { blitX(sp, dx, by - e.h, fl, true); return; } blit(sp, dx, by, fl); }
    function drawHero(t) { const H = M.H; if (H.inv > 0 && !H.dead && (Math.floor(t * 20) & 1)) return; const cx = Math.round(H.x + 4 - CXs), by = Math.round(H.y + H.h - CYs);
      if (H.bike) { const fl = H.face < 0, sp = (Math.abs(H.vx) > 4) ? -t * 30 * Math.sign(H.vx) : 0; drawWheel(cx - 10, by - 5, sp, M.P.night); drawWheel(cx + 10, by - 5, sp, M.P.night); blit(BIKE, cx, by - 5, fl); blit(RIDER[H.onG ? 0 : 1], cx + (fl ? 2 : -2), by - 16, fl); return; }
      blit(heroSpr(H.st, H.dead ? 'dead' : H.pose), cx, by - 1, H.face < 0); }
    function drawLevel(P, t, dt) {
      if (L.fort) drawFortBack(P, t); else { const A = GY + GH * 0.56, gsy = (LVH - 36) - CYs, bnT = gsy - 2, Y0 = A + (bnT - A - 26) / 0.38; drawBackdrop(P, CXs, -Y0, t); }
      drawDecor(P, t);
      for (const e of M.ents) if (e.t === 'saw' && e.cx > CXs - 20 && e.cx < CXs + LW + 20) drawEnt(e, P, t);
      drawTiles(P, t); if (L.fort) drawLava(t);
      if (L.gate) drawGate(L.gate, t, P.night);
      for (const e of M.ents) { if (e.t === 'saw') continue; const ex = e.x != null ? e.x : e.cx; if (ex < CXs - 40 || ex > CXs + LW + 40) continue; drawEnt(e, P, t); }
      drawHero(t);
      for (const pp of M.parts) { const X = Math.floor(pp.x - CXs), Y = Math.floor(pp.y - CYs); if (pp.coin) { coinTile(X - 6, Y - 6, t * 3, 0); continue; } if (pp.blk) { const k = pp.l / pp.ml; plankRow(X - 6, Math.floor(pp.x) - 6, Math.floor(pp.y), 8, P, true, 0); if (k < 0.3) DIM(X - 6, Y, 12, 8, 0.6); continue; } if (pp.s > 1) RF(X, Y, pp.s, pp.s, pp.c); else PX(X, Y, pp.c); }
      for (const f of (M.fb || [])) { const k = f.t / f.T, r = f.R * (0.35 + Math.sqrt(k) * 0.8); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j) + (hs(i + 40, j + 40 + Math.floor(f.t * 20)) % 5) - 2; if (d > r) continue; const q = d / r; if (k > 0.45 && ((i + j) & 1)) continue; PX(f.x - CXs + i, f.y - CYs + j, k < 0.12 ? HX('#ffffff') : q < 0.35 - k * 0.3 ? HX('#fff3a0') : q < 0.65 - k * 0.3 ? HX('#ffb03a') : k > 0.55 ? HX('#5a5058') : HX('#e8432e')); } }
      if (!L.fort) drawWeather(P, dt, CXs, CYs, t); }

    /* ---------- UI (all in the pixel buffer, like Moto Seasons) ---------- */
    const UI = { wht: HX('#ffffff'), ink: HX('#1a1222'), dim: HX('#b8b0c8'), gold: HX('#ffe14d'), grn: HX('#7dffa0'), red: HX('#ff6b6b'), panel: HX('#2a2140'), panelH: HX('#3d3260'), btn: HX('#3a2f5c'), mute: HX('#8a80a8'), slot: HX('#4a4060') };
    const arrow = (cx, cy, dir, c) => { for (let i = 0; i < 4; i++) RF(cx + dir * i, cy - (3 - i), 1, (3 - i) * 2 + 1, c); RF(dir > 0 ? cx - 4 : cx + 1, cy - 1, 4, 3, c); };
    function btnRects() { const touch = M.touch || (typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches); const bs = Math.max(22, Math.min(30, Math.floor(GW * 0.16))), y = Math.floor(GY + GH - bs - 6);
      return { touch, bs, l: [Math.floor(GX + 6), y], r: [Math.floor(GX + 6 + bs + 6), y], b: [Math.floor(GX + GW - 2 * bs - 12), y], a: [Math.floor(GX + GW - bs - 6), y - 8], pause: [Math.floor(GX + GW - 17), Math.floor(GY + 5)] }; }
    function drawButtons() { const R = btnRects(); if (!R.touch) return; const T = Object.values(M.ptrs), bs = R.bs, H = M.H;
      [['l', 0], ['r', 1], ['b', 2], ['a', 3]].forEach(([k, i]) => { const [x, y] = R[k], on = T.indexOf(k) >= 0; DV(x, y, bs, bs, on ? UI.wht : UI.ink, 0); BOX(x + 2, y + 2, bs - 4, bs - 4, on ? UI.gold : (i < 2 ? HX('#3d5aa8') : i === 2 ? HX('#a83a3a') : HX('#2f9a58')), UI.ink, on ? HX('#fff6b0') : UI.wht);
        const cx = Math.floor(x + bs / 2), cy = Math.floor(y + bs / 2), ic = on ? UI.ink : UI.wht; if (i === 0) arrow(cx, cy, -1, ic); else if (i === 1) arrow(cx, cy, 1, ic); else PT(i === 2 ? (H && H.st === 2 && !H.bike ? 'FIRE' : 'RUN') : 'JUMP', cx, cy - 2, 1, ic, null, 'c'); }); }
    const coinIcon = (x, y) => { RF(x, y, 5, 7, UI.ink); RF(x + 1, y + 1, 3, 5, HX('#ffd23f')); PX(x + 1, y + 1, HX('#fff3a0')); };
    function drawHUD(t) { const lv = LEVELS[M.li], P = M.P, x0 = Math.floor(GX + 6), y0 = Math.floor(GY + 6);
      coinIcon(x0, y0); PT('X' + M.coins, x0 + 8, y0 + 1, 1, UI.wht, UI.ink);
      for (let i = 0; i < 3; i++) drawStar(x0 + 34 + i * 8, y0 + 1, M.got[i] ? UI.gold : starsOf(lv.id)[i] ? HX('#c8b8ff') : UI.slot, UI.ink);
      PT(P.name + ' ' + (lv.fort ? 'FORT' : (M.li % 4 + 1)) + '  ' + lv.name, x0, y0 + 11, 1, UI.dim, UI.ink);
      const R = btnRects(); BOX(R.pause[0], R.pause[1], 12, 12, UI.btn, UI.ink, UI.panelH); RF(R.pause[0] + 4, R.pause[1] + 3, 1, 6, UI.wht); RF(R.pause[0] + 7, R.pause[1] + 3, 1, 6, UI.wht);
      if (M.arenaOn && !M.bossDown && M.boss) { const b = M.boss, cx = Math.floor(GX + GW / 2), y = y0 + 22; PT(BOSSNAME[b.kind], cx, y, 1, UI.red, UI.ink, 'c'); for (let i = 0; i < 3; i++) { const v = clamp(b.hp - i, 0, 1), hx = cx - 13 + i * 10; RF(hx - 1, y + 8, 8, 7, UI.ink); RF(hx, y + 9, 6, 5, UI.slot); if (v > 0) RF(hx, y + 9, Math.round(6 * v), 5, UI.red); } }
      M.toasts.forEach((ts, i) => { const k = ts.k, y = Math.floor(GY + GH * 0.27) + i * (k * 5 + 6), fade = ts.age > ts.life * 0.75; if (fade && (Math.floor(ts.age * 30) & 1)) return; PT(ts.t, GX + GW / 2, y - Math.min(6, ts.age * 10), k, ts.c, UI.ink, 'c'); });
      if (M.introT < 2.2 && !M.clear) { const a = M.introT, y = Math.floor(GY + GH * 0.36); if (a < 2 || (Math.floor(a * 20) & 1)) { DV(GX, y - 6, GW, 30, UI.ink, 0); PT(P.name + ' - ' + (lv.fort ? 'FORT' : 'COURSE ' + (M.li % 4 + 1)), GX + GW / 2, y, 1, P.ui, UI.ink, 'c'); PT(lv.name, GX + GW / 2, y + 9, 2, UI.wht, UI.ink, 'c'); } }
      if (M.li === 0 && M.introT > 2.2 && M.introT < 9 && !R.touch && !M.clear) PT('ARROWS MOVE   Z JUMP   X RUN', GX + GW / 2, Math.floor(GY + GH - 12), 1, (Math.floor(t * 2) & 1) ? UI.wht : UI.dim, UI.ink, 'c');
      drawButtons(); }
    const panelBtns = [];
    function uiButton(id, x, y, w, h, label, col) { x = Math.floor(x); y = Math.floor(y); BOX(x, y, w, h, col || UI.btn, UI.ink, DK(col || UI.btn, 1.4)); PT(label, x + w / 2, y + Math.floor(h / 2) - 2, 1, UI.wht, null, 'c'); panelBtns.push({ id, x, y, w, h }); }
    function drawClear(t) { const c = M.clear, lv = LEVELS[M.li]; if (c.t < 1.4) return; const tt = c.t - 1.4, pw = Math.min(GW - 16, 140), ph = 104, px = Math.floor(GX + (GW - pw) / 2), py = Math.floor(GY + Math.max(24, (GH - ph) / 2 - 16));
      DV(0, 0, LW, LH, UI.ink, 0); BOX(px, py, pw, ph, UI.panel, UI.ink, UI.panelH); RF(px + 1, py + 1, pw - 2, 13, M.P.ui); PT(lv.fort ? 'FORT CLEARED!' : 'COURSE CLEAR!', px + pw / 2, py + 5, 1, UI.ink, null, 'c');
      for (let i = 0; i < 3; i++) { const show = tt > 0.2 + i * 0.2, on = show && M.got[i], had = starsOf(lv.id)[i]; drawStarK(px + pw / 2 - 22 + i * 16, py + 20, 2, on ? UI.gold : had ? HX('#c8b8ff') : UI.slot, UI.ink); if (on && !c['s' + i]) { c['s' + i] = 1; sfx(880 + i * 220, 0.1, 0.05, 'triangle'); } }
      PT(lv.name, px + pw / 2, py + 37, 1, UI.wht, null, 'c'); coinIcon(px + pw / 2 - 26, py + 48); PT('X' + M.coins, px + pw / 2 - 18, py + 49, 1, UI.wht); PT('FALLS ' + M.deaths, px + pw / 2 + 4, py + 49, 1, UI.dim);
      PT(c.newOpen ? 'A NEW PATH OPENS!' : 'TOTAL STARS ' + totalStars() + '/48', px + pw / 2, py + 62, 1, c.newOpen ? UI.gold : HX('#8a80a8'), null, 'c');
      panelBtns.length = 0; const bw = Math.floor((pw - 12) / 2); uiButton('replay', px + 4, py + ph - 22, bw, 17, 'REPLAY'); uiButton('map', px + 8 + bw, py + ph - 22, bw, 17, 'MAP', HX('#2f9a58')); }
    function drawPause() { const pw = Math.min(GW - 16, 124), ph = 86, px = Math.floor(GX + (GW - pw) / 2), py = Math.floor(GY + (GH - ph) / 2 - 10); DV(0, 0, LW, LH, UI.ink, 0); BOX(px, py, pw, ph, UI.panel, UI.ink, UI.panelH); PT('PAUSED', px + pw / 2, py + 7, 2, UI.wht, UI.ink, 'c'); panelBtns.length = 0;
      uiButton('resume', px + 10, py + 24, pw - 20, 16, 'RESUME', HX('#2f9a58')); uiButton('retry', px + 10, py + 44, pw - 20, 16, 'RESTART COURSE'); uiButton('map', px + 10, py + 64, pw - 20, 16, 'BACK TO MAP'); }

    /* ---------- the overworld: one island, four seasons, a path between every course ---------- */
    const MW = 400, MH = 400, MCX = 200, MCY = 205;
    const NODES = [
      { x: 70, y: 282, t: 'home' },
      { x: 102, y: 312, L: 0 }, { x: 122, y: 262, L: 1 }, { x: 160, y: 300, L: 2 }, { x: 176, y: 240, L: 3, via: [[160, 262]] },
      { x: 238, y: 248, L: 4, via: [[204, 240]] }, { x: 256, y: 308, L: 5 }, { x: 302, y: 288, L: 6 }, { x: 322, y: 238, L: 7 },
      { x: 312, y: 172, L: 8, via: [[322, 205]] }, { x: 266, y: 150, L: 9 }, { x: 306, y: 112, L: 10 }, { x: 258, y: 82, L: 11 },
      { x: 172, y: 106, L: 12, via: [[214, 80], [196, 104]] }, { x: 134, y: 154, L: 13 }, { x: 86, y: 132, L: 14 }, { x: 112, y: 74, L: 15 }
    ];
    NODES.forEach((n, i) => { if (n.L != null) { n.lv = LEVELS[n.L]; n.fort = !!n.lv.fort; } });
    const EDGES = []; for (let i = 0; i < NODES.length - 1; i++) { const a = NODES[i], b = NODES[i + 1], pts = [[a.x, a.y], ...(b.via || []), [b.x, b.y]], cum = [0]; for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1])); EDGES.push({ pts, cum, len: cum[cum.length - 1] }); }
    const edgeAt = (E, s) => { s = clamp(s, 0, E.len); let k = 1; while (k < E.cum.length - 1 && E.cum[k] < s) k++; const a = E.pts[k - 1], b = E.pts[k], u = (s - E.cum[k - 1]) / Math.max(1e-6, E.cum[k] - E.cum[k - 1]); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };
    const cleared = i => i === 0 || !!SAVE.clr[NODES[i].lv.id];
    const open = i => i === 0 || cleared(i - 1);
    const regionOf = (x, y) => (x < MCX + 5 * Math.sin(y * 0.05)) ? (y > MCY + 5 * Math.sin(x * 0.045) ? 'spring' : 'winter') : (y > MCY + 5 * Math.sin(x * 0.045) ? 'summer' : 'fall');
    let MB = null, MK = null;
    const distSeg = (px, py, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy; let u = l2 ? ((px - a[0]) * dx + (py - a[1]) * dy) / l2 : 0; u = clamp(u, 0, 1); return Math.hypot(px - a[0] - dx * u, py - a[1] - dy * u); };
    const nearPath = (x, y, r) => { for (const n of NODES) if (Math.hypot(x - n.x, y - n.y) < r + 6) return true; for (const E of EDGES) for (let k = 1; k < E.pts.length; k++) if (distSeg(x, y, E.pts[k - 1], E.pts[k]) < r) return true; return false; };
    function buildMap() { MB = new Uint32Array(MW * MH); MK = new Uint8Array(MW * MH); const P = { spring: pal('spring'), summer: pal('summer'), fall: pal('fall'), winter: pal('winter') };
      const deep = [HX('#1f4fb8'), HX('#2a62cc')], shal = [HX('#3d8ae8'), HX('#5aa4f2')], sand = [HX('#f6dc9a'), HX('#ecc880')], riv = [HX('#4a9af0'), HX('#6ab4ff')];
      for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const dx = x - MCX, dy = y - MCY, a = Math.atan2(dy, dx), d = Math.hypot(dx, dy), R = 170 + 10 * Math.sin(3 * a + 0.5) + 7 * Math.sin(5 * a + 2) + 4 * Math.sin(9 * a + 1) + 3 * Math.sin(17 * a), o = y * MW + x, dth = BAY[(y & 3) * 4 + (x & 3)];
        if (d > R + 12) { MK[o] = 0; MB[o] = deep[hs(x >> 3, y >> 2) % 5 === 0 ? 1 : 0]; continue; }
        if (d > R) { MK[o] = 1; MB[o] = (d - R) / 12 > dth ? deep[0] : shal[(hs(x >> 2, y >> 1) & 7) === 0 ? 1 : 0]; continue; }
        if (d > R - 6) { MK[o] = 2; MB[o] = sand[(hs(x, y) & 7) === 0 ? 1 : 0]; continue; }
        const rv = Math.abs(x - (MCX + 5 * Math.sin(y * 0.05))), rh = Math.abs(y - (MCY + 5 * Math.sin(x * 0.045))), lake = Math.hypot(x - MCX, y - MCY);
        if (rv < 4 || rh < 4 || lake < 18) { MK[o] = 4; MB[o] = riv[(hs(x >> 1, y) & 15) === 0 ? 1 : 0]; continue; }
        if (rv < 5.5 || rh < 5.5 || lake < 20) { MK[o] = 2; MB[o] = sand[0]; continue; }
        const s = P[regionOf(x, y)], h = hs(x >> 1, y >> 1); MK[o] = 3; let c = s.grass[1]; if (h % 7 === 0) c = s.grass[0]; else if (h % 11 === 1) c = s.grass[2]; if (s.id === 'summer' && ((y + Math.round(4 * Math.sin(x * 0.12))) % 9 === 0)) c = s.grass[2]; MB[o] = c; }
      // scenery: mountains in winter, mesas in summer, trees everywhere, sorted by depth
      const rnd = mulberry(424242), deco = [];
      for (let i = 0; i < 900; i++) { const x = 20 + rnd() * 360, y = 20 + rnd() * 360, o = Math.floor(y) * MW + Math.floor(x); if (MK[o] !== 3) continue; const reg = regionOf(x, y); if (nearPath(x, y, reg === 'winter' && i % 3 === 0 ? 20 : 11)) continue; const t = reg === 'winter' && i % 3 === 0 ? 'mtn' : reg === 'summer' && i % 5 === 0 ? 'mesa' : 'tree'; if (t === 'tree' && rnd() < (reg === 'fall' ? 0.15 : reg === 'summer' ? 0.6 : 0.35)) continue; deco.push({ x: Math.floor(x), y: Math.floor(y), t, reg, v: Math.floor(rnd() * 3), h: 14 + Math.floor(rnd() * 14) }); }
      deco.sort((a, b) => a.y - b.y);
      const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < MW && y < MH) MB[y * MW + x] = c; };
      for (const d of deco) {
        if (d.t === 'tree') { const sp = P[d.reg].trees[d.v % P[d.reg].trees.length]; for (let j = 0; j < sp.h; j++) for (let i = 0; i < sp.w; i++) { const c = sp.d[j * sp.w + i]; if (c) put(d.x - sp.ox + i, d.y - sp.oy + j, c); } }
        else if (d.t === 'mtn') { const h = d.h, rk = HX('#7a8bb0'), rkD = HX('#56658c'), sn = HX('#ffffff'), snD = HX('#cfdcf2'); for (let j = 0; j <= h; j++) { const hw = Math.round(j * 0.85); for (let i = -hw; i <= hw; i++) { const yy = d.y - h + j; let c = i < 0 ? rk : rkD; if (j < h * 0.42 + (hs(d.x + i, 3) % 3)) c = i < 0 ? sn : snD; if (i === -hw || i === hw || j === h) c = INK; put(d.x + i, yy, c); } } }
        else if (d.t === 'mesa') { const w = 9 + d.v * 3, h = 7 + d.v * 2, c1 = HX('#e0a060'), c2 = HX('#c48744'), c3 = HX('#a46a34'); for (let j = 0; j <= h; j++) for (let i = -w; i <= w; i++) { const yy = d.y - h + j; let c = j < 2 ? c1 : ((j >> 1) & 1) ? c2 : c3; if (i < -w + 2) c = c1; if (j === 0 || j === h || i === -w || i === w) c = INK; put(d.x + i, yy, c); } } }
    }
    function mapStep(dt) { const m = M.map; if (m.rev) { m.rev.t += dt; if (m.rev.t > 1.4) m.rev = null; }
      if (m.walk) { const w = m.walk; w.s += dt * 90; const seg = w.segs[0], E = EDGES[seg.e], s = seg.fwd ? w.s : E.len - w.s, p = edgeAt(E, s); const ox = m.x; m.x = p[0]; m.y = p[1]; if (Math.abs(m.x - ox) > 0.05) m.face = m.x > ox ? 1 : -1; m.dist += dt * 90;
        if (w.s >= E.len) { m.ni = seg.fwd ? seg.e + 1 : seg.e; w.segs.shift(); w.s = 0; if (!w.segs.length) { m.walk = null; const n = NODES[m.ni]; m.x = n.x; m.y = n.y; SAVE.ni = m.ni; save(); sfx(660, 0.05, 0.04, 'square'); } } }
      else { const n = NODES[m.ni]; m.x = n.x; m.y = n.y; } }
    function walkTo(j) { const m = M.map; if (m.walk || m.rev) return; j = clamp(j, 0, NODES.length - 1); if (j === m.ni) return; if (!open(j)) { sfx(150, 0.1, 0.05, 'square'); return; }
      const segs = []; if (j > m.ni) for (let e = m.ni; e < j; e++) segs.push({ e, fwd: true }); else for (let e = m.ni - 1; e >= j; e--) segs.push({ e, fwd: false }); m.walk = { segs, s: 0 }; sfx(520, 0.04, 0.03, 'square'); }
    function mapDir(dx, dy) { const m = M.map; if (m.walk) return; let best = -1, bs = 0.3; [m.ni - 1, m.ni + 1].forEach(j => { if (j < 0 || j >= NODES.length || !open(j)) return; const E = j > m.ni ? EDGES[m.ni] : EDGES[j], p = j > m.ni ? edgeAt(E, 14) : edgeAt(E, E.len - 14), vx = p[0] - m.x, vy = p[1] - m.y, l = Math.hypot(vx, vy) || 1, s = (vx * dx + vy * dy) / l; if (s > bs) { bs = s; best = j; } }); if (best >= 0) walkTo(best); }
    function enterNode() { const m = M.map; if (m.walk || m.rev) return false; const n = NODES[m.ni]; if (n.L == null) { sfx(150, 0.08, 0.04, 'square'); return false; } [392, 523, 784].forEach((f, i) => setTimeout(() => sfx(f, 0.06, 0.04, 'square'), i * 50)); startLevel(n.L); return true; }
    function toMap(fromClear) { M.mode = 'map'; M.paused = false; M.keys = {}; M.ptrs = {}; const m = M.map; m.walk = null; m.ni = SAVE.ni = clamp(SAVE.ni, 0, NODES.length - 1);
      if (fromClear && M.clear) { const li = M.li, ni = NODES.findIndex(n => n.L === li); m.ni = ni; if (M.clear.newOpen) { m.rev = { e: ni, t: 0 }; } SAVE.ni = ni; save(); if (M.clear.ending) { SAVE.end = 1; save(); M.mode = 'end'; M.endT = 0; } }
      const n = NODES[m.ni]; m.x = n.x; m.y = n.y; m.cx = null; M.clear = null; M.P = pal(regionOf(n.x, n.y)); }

    function drawMap(t, dt, dim) { if (!MB) buildMap(); const m = M.map;
      const tx = m.x - (GX + GW / 2), ty = m.y - (GY + GH * 0.45); let cx = LW >= MW ? (MW - LW) / 2 : clamp(tx, 0, MW - LW), cy = clamp(ty, -GY, Math.max(-GY, MH - GY - GH + 46));
      if (m.cx == null) { m.cx = cx; m.cy = cy; } m.cx += (cx - m.cx) * Math.min(1, dt * 6); m.cy += (cy - m.cy) * Math.min(1, dt * 6); const CX = Math.round(m.cx), CY = Math.round(m.cy), fr = Math.floor(t * 3);
      const deepA = HX('#1f4fb8'), deepB = HX('#2a62cc'), foam = HX('#ffffff'), wl = HX('#9ad0ff');
      for (let y = 0; y < LH; y++) { const wy = y + CY, row = y * LW; for (let x = 0; x < LW; x++) { const wx = x + CX; let c, k;
          if (wx < 0 || wy < 0 || wx >= MW || wy >= MH) { k = 0; c = hs(wx >> 3, wy >> 2) % 5 === 0 ? deepB : deepA; } else { const o = wy * MW + wx; k = MK[o]; c = MB[o]; }
          if (k === 0 || k === 1 || k === 4) { const h = hs((wx + fr * (k === 4 ? 1 : 0)) >> 2, wy); if (((h + fr * 7) & 127) === 0) c = k === 1 ? foam : wl; }
          B32[row + x] = c; } }
      // paths: dotted, revealed course by course
      const P0 = HX('#f6e2b0'), P1 = HX('#6e4528'), PL = HX('#a46e40');
      EDGES.forEach((E, i) => { let frac = 0; if (cleared(i)) frac = 1; if (m.rev && m.rev.e === i) frac = clamp(m.rev.t / 1.2, 0, 1); if (!frac) return; for (let s = 4; s < E.len * frac - 2; s += 5) { const p = edgeAt(E, s), X = Math.round(p[0]) - CX, Y = Math.round(p[1]) - CY; const wx = Math.round(p[0]), wy = Math.round(p[1]), k = (wx >= 0 && wy >= 0 && wx < MW && wy < MH) ? MK[wy * MW + wx] : 0;
          if (k === 4 || k === 1 || k === 0) { RF(X - 3, Y - 2, 7, 5, P1); RF(X - 2, Y - 1, 5, 3, PL); PX(X, Y - 1, P1); } else { RF(X - 1, Y - 1, 3, 3, P1); PX(X, Y, P0); PX(X - 1, Y - 1 + 0, P1); } }
        if (m.rev && m.rev.e === i && frac < 1) { const p = edgeAt(E, E.len * frac); RF(Math.round(p[0]) - CX - 1, Math.round(p[1]) - CY - 1, 3, 3, HX('#ffe14d')); } });
      // nodes
      NODES.forEach((n, i) => { const X = n.x - CX, Y = n.y - CY; if (X < -20 || Y < -30 || X > LW + 20 || Y > LH + 20) return; const vis = open(i) || (m.rev && m.rev.e === i - 1 && m.rev.t > 1.15); if (!vis && i > 0) return;
        if (n.t === 'home') { blit(HOUSE, X, Y + 3); return; }
        if (n.fort) { blit(FORT[cleared(i) ? 1 : 0], X, Y + 4); }
        else { const done = cleared(i), c = done ? HX('#e8312f') : ((Math.floor(t * 3) & 1) ? HX('#ffe14d') : HX('#ffd23f')), ch = done ? HX('#ff7464') : HX('#fff3a0'); for (let j = -5; j <= 5; j++) for (let k = -5; k <= 5; k++) { const d = Math.hypot(k + 0.5, j + 0.5); if (d > 5.2) continue; PX(X + k, Y + j, d > 4.2 ? INK : (j < -1 && k < 1) ? ch : c); } }
        const st = starsOf(n.lv.id); if (cleared(i) || st.some(v => v)) for (let s = 0; s < 3; s++) { RF(X - 5 + s * 4, Y + 7, 3, 3, INK); PX(X - 4 + s * 4, Y + 8, st[s] ? HX('#ffe14d') : UI.slot); } });
      // the hero
      { const X = Math.round(m.x) - CX, Y = Math.round(m.y) - CY, pz = m.walk ? ['w1', 'w2', 'w3', 'w2'][Math.floor(m.dist / 6) % 4] : (Math.floor(t * 1.5) % 4 === 0 ? 'w2' : 'stand'); DIM(X - 5, Y, 11, 3, 0.6); blit(heroSpr(Math.max(1, SAVE.st), pz), X, Y + 1, m.face < 0); }
      if (dim) return;
      // top: title + stars
      PT('GREG WORLD', GX + 6, GY + 6, 1, UI.wht, UI.ink); drawStar(GX + GW - 40, GY + 5, UI.gold, UI.ink); PT(totalStars() + '/48', GX + GW - 33, GY + 6, 1, UI.wht, UI.ink);
      // bottom panel: where you are
      const n = NODES[m.ni], ph = 36, pw = Math.floor(GW - 10), px = Math.floor(GX + 5), py = Math.floor(GY + GH - ph - 5); panelBtns.length = 0;
      BOX(px, py, pw, ph, UI.panel, UI.ink, UI.panelH);
      if (m.walk) { PT('...', px + pw / 2, py + 15, 1, UI.dim, null, 'c'); }
      else if (n.t === 'home') { PT("GREG'S GARAGE", px + 8, py + 7, 1, UI.gold); PT(SAVE.clr[LEVELS[0].id] ? 'HOME SWEET HOME' : 'WALK TO A YELLOW DOT', px + 8, py + 17, 1, UI.dim); PT('COINS ' + (SAVE.coins || 0), px + 8, py + 26, 1, UI.mute); }
      else { const lv = n.lv, Pp = pal(lv.season), st = starsOf(lv.id); BOX(px + 4, py + 4, 28, 28, Pp.tab, UI.ink, DK(Pp.tab, 1.25)); if (lv.fort) { blit(FORT[cleared(m.ni) ? 1 : 0], px + 18, py + 30); } else PT(String(n.L % 4 + 1), px + 18, py + 11, 3, UI.ink, null, 'c');
        PT(Pp.name + (lv.fort ? ' FORT' : ' - ' + (n.L % 4 + 1)) + (lv.night ? '  NIGHT' : ''), px + 37, py + 6, 1, Pp.ui); PT(lv.name, px + 37, py + 15, 1, UI.wht); for (let s = 0; s < 3; s++) drawStar(px + 37 + s * 8, py + 25, st[s] ? UI.gold : UI.slot, UI.ink);
        const bw = 38; uiButton('play', px + pw - bw - 4, py + 9, bw, 18, cleared(m.ni) ? 'REPLAY' : 'PLAY', HX('#2f9a58')); }
      const hy = py - 9; if (!m.walk && hy > GY + 20) PT(btnRects().touch ? 'TAP A DOT TO WALK THERE' : 'ARROWS WALK   ENTER PLAYS', GX + GW / 2, hy, 1, (Math.floor(t * 2) & 1) ? UI.wht : UI.dim, UI.ink, 'c');
      m.CX = CX; m.CY = CY; }
    function drawTitle(t, dt) { drawMap(t, dt, true); DV(0, 0, LW, LH, UI.ink, 0);
      const k = GH > 230 ? 5 : 4, ty = Math.floor(GY + GH * 0.16), cx = Math.floor(GX + GW / 2);
      { const s = 'GREG', w0 = tw(s, k), x = cx - Math.floor(w0 / 2); for (const [dx, dy] of OUTL) for (let i = 0; i < 4; i++) glyph(FONT[s[i]], x + i * 4 * k + dx * 2, ty + dy * 2, k, UI.ink); for (let i = 0; i < 4; i++) glyph(FONT[s[i]], x + i * 4 * k, ty + 2, k, HX('#1f4fb8'));
        for (let i = 0; i < 4; i++) { const g = FONT[s[i]]; for (let r = 0; r < 5; r++) for (let b = 0; b < 3; b++) if (g[r] & (4 >> b)) RF(x + i * 4 * k + b * k, ty + r * k, k, k, r < 2 ? HX('#9ad8ff') : r < 4 ? HX('#2f7bff') : HX('#1f4fb8')); } }
      const cols = ['#ff8fc8', '#ffd23f', '#ff8a3d', '#9ad8ff']; let wx = cx - Math.floor(tw('WORLD', 2) / 2); 'WORLD'.split('').forEach((ch, i) => { PT(ch, wx, ty + 5 * k + 6 + (Math.floor(t * 4 + i) % 5 === 0 ? -1 : 0), 2, HX(cols[i % 4]), UI.ink); wx += 8; });
      { const bx = cx, by = ty + 5 * k + 46, pz = ['w1', 'w2', 'w3', 'w2'][Math.floor(t * 8) % 4]; blit(heroSpr(1, pz), bx - 22, by); blit(walkerSpr(SEASON_ORDER[Math.floor(t / 3) % 4], Math.floor(t * 6) & 1), bx + 18, by, true); }
      PT('4 SEASONS  16 COURSES  48 STARS', cx, ty + 5 * k + 54, 1, UI.dim, UI.ink, 'c');
      panelBtns.length = 0; const bw = 84; uiButton('start', cx - bw / 2, ty + 5 * k + 66, bw, 20, totalStars() || SAVE.clr[LEVELS[0].id] ? 'CONTINUE' : 'START', HX('#2f9a58'));
      PT(btnRects().touch ? 'TAP START' : 'PRESS ENTER', cx, ty + 5 * k + 92, 1, (Math.floor(t * 2) & 1) ? UI.wht : UI.dim, UI.ink, 'c'); }
    function drawEnd(t, dt) { drawMap(t, dt, true); DV(0, 0, LW, LH, UI.ink, 0); const cx = Math.floor(GX + GW / 2), y = Math.floor(GY + GH * 0.22);
      PT('THE SEASONS', cx, y, 2, UI.gold, UI.ink, 'c'); PT('ARE SAFE!', cx, y + 14, 2, UI.gold, UI.ink, 'c');
      SEASON_ORDER.forEach((s, i) => blit(walkerSpr(s, Math.floor(t * 6 + i) & 1), cx - 30 + i * 20, y + 44, i & 1));
      blit(heroSpr(2, ['w1', 'w2', 'w3', 'w2'][Math.floor(t * 8) % 4]), cx, y + 70); PT('STARS ' + totalStars() + '/48', cx, y + 80, 1, UI.wht, UI.ink, 'c'); PT(totalStars() >= 48 ? 'EVERY STAR. LEGEND.' : 'FIND THE REST OF THE STARS', cx, y + 90, 1, UI.dim, UI.ink, 'c');
      panelBtns.length = 0; uiButton('tomap', cx - 40, y + 104, 80, 18, 'BACK TO MAP', HX('#2f9a58')); }

    M.map.ni = clamp(SAVE.ni || 0, 0, NODES.length - 1); { const n = NODES[M.map.ni]; M.map.x = n.x; M.map.y = n.y; }
    let PSZ = 2;
    return Object.assign({
      sk, hold: true, noVeil: true, title: 'Greg World', how: 'Run and jump across a whole island: 4 seasons, 16 courses, 4 forts and a boss in every one.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      geom() { const dp = Math.min(window.devicePixelRatio || 1, 2), st = dp >= 2 ? 0.5 : 1; PSZ = Math.max(2, Math.round(Math.min(this.w || 300, (this.h || 500) * 0.6) / 205 / st) * st); GX = (this.ox || 0) / PSZ; GY = (this.oy || 0) / PSZ; GW = (this.w || 300) / PSZ; GH = (this.h || 500) / PSZ; },
      layout() { this.geom(); },
      reset() { this.geom(); },
      enter() { this.geom(); },
      ui(id) {
        if (id === 'start') { toMap(false); sfx(660, 0.06, 0.04, 'square'); setTimeout(() => sfx(990, 0.08, 0.04, 'square'), 60); return; }
        if (id === 'play') { enterNode(); return; }
        if (id === 'resume') { M.paused = false; return; }
        if (id === 'retry' || id === 'replay') { startLevel(M.li); return; }
        if (id === 'map') { const c = M.clear; if (!c) { SAVE.st = Math.max(1, M.H ? M.H.st : 1); save(); } toMap(!!c); return; }
        if (id === 'tomap') { M.mode = 'map'; return; }
      },
      bind(cv) { this.cv = cv; cv.addEventListener('contextmenu', e => e.preventDefault());
        const low = e => { const p = ptrPos(cv, e); return [(p[0] + this.ox) / PSZ, (p[1] + this.oy) / PSZ]; };
        const inR = (q, x, y, w, h) => q[0] >= x && q[1] >= y && q[0] < x + w && q[1] < y + h;
        const which = q => { const R = btnRects(); if (!R.touch) return null; for (const k of ['l', 'r', 'b', 'a']) { const [x, y] = R[k]; if (inR(q, x - 3, y - 3, R.bs + 6, R.bs + 6)) return k; }
          if (q[1] > GY + GH * 0.45) { const fx = (q[0] - GX) / GW; return fx < 0.22 ? 'l' : fx < 0.44 ? 'r' : fx < 0.7 ? 'b' : 'a'; } return null; };
        cv.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') M.touch = true; this.geom(); const q = low(e); try { cv.setPointerCapture(e.pointerId); } catch (_) {}
          if (M.mode === 'title' || M.mode === 'end' || M.paused || (M.mode === 'level' && M.clear)) { if (M.clear && M.clear.t < 1.9) return; for (const b of panelBtns) if (inR(q, b.x, b.y, b.w, b.h)) { this.ui(b.id); return; } return; }
          if (M.mode === 'map') { for (const b of panelBtns) if (inR(q, b.x, b.y, b.w, b.h)) { this.ui(b.id); return; } const m = M.map, wx = q[0] + (m.CX || 0), wy = q[1] + (m.CY || 0); let best = -1, bd = 14; NODES.forEach((n, i) => { const d = Math.hypot(n.x - wx, n.y - wy); if (d < bd) { bd = d; best = i; } }); if (best >= 0) { if (best === m.ni && !m.walk) enterNode(); else walkTo(best); } return; }
          const R = btnRects(); if (inR(q, R.pause[0] - 5, R.pause[1] - 5, 22, 22)) { M.paused = true; M.ptrs = {}; return; }
          const k = which(q); if (k) M.ptrs[e.pointerId] = k; });
        cv.addEventListener('pointermove', e => { if (!(e.pointerId in M.ptrs)) return; const k = which(low(e)); if (k) M.ptrs[e.pointerId] = k; });
        ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => cv.addEventListener(t, e => { delete M.ptrs[e.pointerId]; }));
        this.__m = M; this.__levels = LEVELS; this.__start = i => startLevel(i); this.__nodes = NODES; this.__save = () => SAVE; this.__build = buildLevel; this.__btns = panelBtns; this.__psz = () => PSZ;
      },
      key(e) { const d = e.type === 'keydown', c = e.code, map = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'j', KeyW: 'j', Space: 'j', KeyZ: 'j', KeyK: 'j', KeyX: 'b', ShiftLeft: 'b', ShiftRight: 'b', KeyJ: 'b', ArrowDown: 'd', KeyS: 'd' };
        if (M.mode === 'title' || M.mode === 'end') { if (d && !e.repeat && (c === 'Enter' || c === 'Space' || c === 'KeyZ')) { this.ui(M.mode === 'title' ? 'start' : 'tomap'); } return !!map[c] || c === 'Enter'; }
        if (M.mode === 'map') { if (!d) return !!map[c] || c === 'Enter'; if (e.repeat) return true;
          if (c === 'ArrowLeft' || c === 'KeyA') mapDir(-1, 0); else if (c === 'ArrowRight' || c === 'KeyD') mapDir(1, 0); else if (c === 'ArrowUp' || c === 'KeyW') mapDir(0, -1); else if (c === 'ArrowDown' || c === 'KeyS') mapDir(0, 1);
          else if (c === 'Enter' || c === 'Space' || c === 'KeyZ') enterNode(); else return false; return true; }
        if (M.clear) { if (d && !e.repeat && M.clear.t > 1.9) { if (c === 'Enter' || c === 'Space' || c === 'KeyZ') this.ui('map'); else if (c === 'KeyR') this.ui('replay'); } return !!map[c] || c === 'Enter'; }
        if (M.paused) { if (d && (c === 'KeyP' || c === 'Enter' || c === 'Escape')) M.paused = false; else if (d && c === 'KeyR') this.ui('retry'); else if (d && c === 'KeyM') this.ui('map'); return !!map[c] || c === 'KeyP' || c === 'Enter'; }
        if (map[c]) { M.keys[map[c]] = d; return true; }
        if (d && (c === 'KeyP' || c === 'Escape' || c === 'Enter')) { M.paused = true; M.keys = {}; return true; }
        if (d && c === 'KeyR' && !e.repeat) { this.ui('retry'); return true; }
        return false; },
      tick(dt) { this.decay(dt); if (M.mode === 'level') { play(dt); this.state = 'run'; } else { M.t += dt; if (M.mode === 'map') mapStep(dt); this.state = 'ready'; } this.score = totalStars(); },
      draw() { const c = this.ctx; this.geom(); if (!this.W || !this.H) return; ensureBuf(this.W, this.H, PSZ); const now = performance.now(), dt = Math.min(0.05, (now - (this._lt || now)) / 1000); this._lt = now;
        if (M.mode === 'title') drawTitle(M.t, dt);
        else if (M.mode === 'map') drawMap(M.t, dt);
        else if (M.mode === 'end') { M.endT += dt; drawEnd(M.t, dt); }
        else { const sh = M.shake > 0 ? [Math.round((Math.random() - 0.5) * 5 * M.shake), Math.round((Math.random() - 0.5) * 5 * M.shake)] : [0, 0]; CXs = Math.round(M.cam.x) + sh[0]; CYs = Math.round(M.cam.y) + sh[1]; drawLevel(M.P, M.t, M.paused ? 0 : dt); drawHUD(M.t); if (M.clear) drawClear(M.t); else if (M.paused) drawPause(); }
        lx.putImageData(img, 0, 0); c.save(); c.imageSmoothingEnabled = false; c.drawImage(lc, -this.ox, -this.oy, LW * PSZ, LH * PSZ); c.restore(); }
    }, MIX);
  }
  skin('gworld', { bg: ['#5fb8ff', '#2a2140'], pat: 'none', fg: '#ffffff', dim: '#e8f2ff', panel: '#2a2140', pfg: '#ffffff', dark: true, line: '#1a1222', lw: 0, r: 0, pal: ['#2f7bff', '#ffd23f', '#e8312f', '#3ddc84'], good: '#ffe14d', bad: '#ff6b6b', font: '"Press Start 2P","Courier New",monospace', fw: 400, fs: 0.6, mono: '"Press Start 2P","Courier New",monospace', mw: 400, ms: 0.5, veil: 'rgba(26,18,34,.6)', vfg: '#ffffff', slide: '#1f4fb8', sbgc: '#1f4fb8', sfg: '#ffffff', sdim: '#dce8ff', stag: '#ffe14d', tsize: 17, tfw: 400, tls: '.02em', frame: '' });
  NEW_SLIDES.push(mk(makeGregWorld(SKINS.gworld), 'Greg World', SKINS.gworld, 'A whole island to run across. 16 courses through spring, summer, fall and winter, a fort and a boss at the end of every season, 48 hidden stars. Same pixel world as Moto Seasons.', '#platformer #pixelart #overworld', 21.7e9, 6.4e9, 4.2e9, 'gworld'));

