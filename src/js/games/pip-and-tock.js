  /* ===== Pip & Tock: Rift in Time: a 3D action platformer in the style of the big console mascot shooters (all original: a red panda mechanic,
     a clock robot, our own guns, planet, enemies and boss). Raw WebGL, flat-shaded meshes built in code, no libraries. ===== */
  function makeRift(sk) {
    const TA = Math.PI * 2, PI = Math.PI, SVK = 'gregsnap_riftintime_v1';
    const cl = (v, a, b) => v < a ? a : v > b ? b : v, lp = (a, b, t) => a + (b - a) * t;
    const HX = (s, e) => { s = s.replace('#', ''); return [parseInt(s.slice(0, 2), 16) / 255, parseInt(s.slice(2, 4), 16) / 255, parseInt(s.slice(4, 6), 16) / 255, e || 0]; };
    const mixC = (a, b, t) => [lp(a[0], b[0], t), lp(a[1], b[1], t), lp(a[2], b[2], t), lp(a[3] || 0, b[3] || 0, t)];
    const shade = (c, k) => [c[0] * k, c[1] * k, c[2] * k, c[3] || 0];
    let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const rr = (a, b) => a + rnd() * (b - a);
    const wrapA = a => { while (a > PI) a -= TA; while (a < -PI) a += TA; return a; };
    const TFONT = '"Luckiest Guy","Titan One",Impact,sans-serif', HFONT = '"Chakra Petch","Arial Black",sans-serif';

    /* ---------- 4x4 matrices (column-major) ---------- */
    const m4 = () => { const m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; };
    const ID = m4();
    const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o[i * 4 + j] = a[j] * b[i * 4] + a[4 + j] * b[i * 4 + 1] + a[8 + j] * b[i * 4 + 2] + a[12 + j] * b[i * 4 + 3]; return o; };
    const CH = (...ms) => { let o = ms[0]; for (let i = 1; i < ms.length; i++) o = mul(o, ms[i]); return o; };
    const T3 = (x, y, z) => { const m = m4(); m[12] = x; m[13] = y; m[14] = z; return m; };
    const RY = a => { const m = m4(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; };
    const RX = a => { const m = m4(), c = Math.cos(a), s = Math.sin(a); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; };
    const RZ = a => { const m = m4(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[1] = s; m[4] = -s; m[5] = c; return m; };
    const SC = (x, y, z) => { const m = m4(); m[0] = x; m[5] = y == null ? x : y; m[10] = z == null ? x : z; return m; };
    const persp = (fy, as, n, f) => { const m = new Float32Array(16), t = 1 / Math.tan(fy / 2); m[0] = t / as; m[5] = t; m[10] = (f + n) / (n - f); m[11] = -1; m[14] = 2 * f * n / (n - f); return m; };
    const look = (e, t) => { let fx = t[0] - e[0], fy = t[1] - e[1], fz = t[2] - e[2]; const fl = Math.hypot(fx, fy, fz) || 1; fx /= fl; fy /= fl; fz /= fl;
      let sx = -fz, sz = fx; const sl = Math.hypot(sx, sz) || 1; sx /= sl; sz /= sl; const sy = 0;
      const ux = sy * fz - sz * fy, uy = sz * fx - sx * fz, uz = sx * fy - sy * fx, m = m4();
      m[0] = sx; m[4] = sy; m[8] = sz; m[1] = ux; m[5] = uy; m[9] = uz; m[2] = -fx; m[6] = -fy; m[10] = -fz;
      m[12] = -(sx * e[0] + sy * e[1] + sz * e[2]); m[13] = -(ux * e[0] + uy * e[1] + uz * e[2]); m[14] = fx * e[0] + fy * e[1] + fz * e[2]; return m; };
    const xfp = (M, x, y, z) => [M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14]];
    /* unit cube (-.5..+.5) stretched into a beam from A to B */
    const beamM = (A, B, w, w2) => { const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], L = Math.hypot(dx, dy, dz) || 1e-4, zx = dx / L, zy = dy / L, zz = dz / L;
      let xx = zz, xy = 0, xz = -zx; let xl = Math.hypot(xx, xy, xz); if (xl < 1e-4) { xx = 1; xy = 0; xz = 0; xl = 1; } xx /= xl; xy /= xl; xz /= xl;
      const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx, m = m4(), wb = w2 == null ? w : w2;
      m[0] = xx * w; m[1] = xy * w; m[2] = xz * w; m[4] = yx * wb; m[5] = yy * wb; m[6] = yz * wb; m[8] = zx * L; m[9] = zy * L; m[10] = zz * L; m[12] = (A[0] + B[0]) / 2; m[13] = (A[1] + B[1]) / 2; m[14] = (A[2] + B[2]) / 2; return m; };

    /* ---------- mesh builder: flat-shaded triangles, 10 floats per vertex (position, normal, rgb, glow) ---------- */
    const MB = () => {
      const a = []; let M = null;
      const tf = p => !M ? p : [M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12], M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13], M[2] * p[0] + M[6] * p[1] + M[10] * p[2] + M[14]];
      const o = {
        a, set(m) { M = m || null; return o; },
        tri(p, q, r, c, h) { p = tf(p); q = tf(q); r = tf(r); if (h) h = tf(h);
          const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = r[0] - p[0], vy = r[1] - p[1], vz = r[2] - p[2];
          let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz); if (l < 1e-12) return; nx /= l; ny /= l; nz /= l;
          if (h) { const mx = (p[0] + q[0] + r[0]) / 3 - h[0], my = (p[1] + q[1] + r[1]) / 3 - h[1], mz = (p[2] + q[2] + r[2]) / 3 - h[2]; if (mx * nx + my * ny + mz * nz < 0) { nx = -nx; ny = -ny; nz = -nz; } }
          const e = c[3] || 0; a.push(p[0], p[1], p[2], nx, ny, nz, c[0], c[1], c[2], e, q[0], q[1], q[2], nx, ny, nz, c[0], c[1], c[2], e, r[0], r[1], r[2], nx, ny, nz, c[0], c[1], c[2], e); },
        quad(p, q, r, s, c, h) { o.tri(p, q, r, c, h); o.tri(p, r, s, c, h); },
        box(x0, y0, z0, x1, y1, z1, c, ct) { const h = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], P = (i, j, k) => [i ? x1 : x0, j ? y1 : y0, k ? z1 : z0], sd = shade(c, 0.9);
          o.quad(P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1), ct || c, h); o.quad(P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1), shade(c, 0.72), h);
          o.quad(P(0, 0, 0), P(0, 1, 0), P(0, 1, 1), P(0, 0, 1), sd, h); o.quad(P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), P(1, 0, 1), sd, h);
          o.quad(P(0, 0, 0), P(1, 0, 0), P(1, 1, 0), P(0, 1, 0), c, h); o.quad(P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1), c, h); },
        cyl(x, y0, z, r0, r1, y1, n, c, cap, rot, ct) { rot = rot || 0; const h = [x, (y0 + y1) / 2, z], P = (i, r, y) => { const t = rot + i / n * TA; return [x + Math.cos(t) * r, y, z + Math.sin(t) * r]; };
          for (let i = 0; i < n; i++) { const A = P(i, r0, y0), B = P(i + 1, r0, y0), C = P(i + 1, r1, y1), D = P(i, r1, y1);
            if (r1 <= 0) o.tri(A, B, [x, y1, z], c, h); else if (r0 <= 0) o.tri(D, C, [x, y0, z], c, h); else o.quad(A, B, C, D, c, h);
            if ((cap & 1) && r1 > 0) o.tri([x, y1, z], D, C, ct || c, [x, y1 - 1, z]); if ((cap & 2) && r0 > 0) o.tri([x, y0, z], A, B, shade(c, 0.7), [x, y0 + 1, z]); } },
        sph(x, y, z, rx, ry, rz, c, nu, nv, cb) { nu = nu || 10; nv = nv || 7; const h = [x, y, z], P = (i, j) => { const la = -PI / 2 + j / nv * PI, lo = i / nu * TA; return [x + Math.cos(la) * Math.cos(lo) * rx, y + Math.sin(la) * ry, z + Math.cos(la) * Math.sin(lo) * rz]; };
          for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const col = cb && j < nv / 2 ? cb : c; if (j === 0) o.tri(P(i, 0), P(i, 1), P(i + 1, 1), col, h); else if (j === nv - 1) o.tri(P(i, j), P(i + 1, j), P(i, j + 1), col, h); else o.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), col, h); } },
        gear(x, y, z, R, ri, n, t, c, cs) { const pts = []; for (let k = 0; k < n; k++) { const a0 = k / n * TA, s = TA / n; pts.push([ri, a0], [R, a0 + s * 0.18], [R, a0 + s * 0.5], [ri, a0 + s * 0.68]); }
          const h = [x, y, z], V = (p, zz) => [x + Math.cos(p[1]) * p[0], y + Math.sin(p[1]) * p[0], z + zz];
          for (let i = 0; i < pts.length; i++) { const A = pts[i], B = pts[(i + 1) % pts.length]; o.tri([x, y, z + t / 2], V(A, t / 2), V(B, t / 2), c, h); o.tri([x, y, z - t / 2], V(A, -t / 2), V(B, -t / 2), c, h); o.quad(V(A, -t / 2), V(B, -t / 2), V(B, t / 2), V(A, t / 2), cs || shade(c, 0.8), h); } },
        beam(A, B, w, c) { const Mb = beamM(A, B, w), keep = M; M = keep ? mul(keep, Mb) : Mb; o.box(-0.5, -0.5, -0.5, 0.5, 0.5, 0.5, c); M = keep; },
        octa(x, y, z, rx, ry, c, rot) { const pts = [0, 1, 2, 3].map(i => [x + Math.cos((rot || 0) + i * PI / 2) * rx, y, z + Math.sin((rot || 0) + i * PI / 2) * rx]), h = [x, y, z];
          for (let i = 0; i < 4; i++) { const A = pts[i], B = pts[(i + 1) % 4]; o.tri(A, B, [x, y + ry, z], c, h); o.tri(A, B, [x, y - ry, z], shade(c, 0.8), h); } }
      };
      return o;
    };

    /* ---------- the level: floating isles of the Mirelight Rings ---------- */
    const ISL = [
      { id: 'A', x: 0, z: 0, r: 15, y: 0, g: '#5fbf78', g2: '#7fd38a', rk: '#8a6a93', av: [0], tr: 8, keep: [[-7, -6, 4], [7, -3, 2.5], [0, -3, 2.5], [-9.5, -9, 2.6]] },
      { id: 'B', x: 0, z: 42, r: 12, y: 0, g: '#62c48a', g2: '#86d89a', rk: '#7d6aa0', av: [0, PI], tr: 6, keep: [[0, 51.5, 3], [0, 36, 2.5]] },
      { id: 'C', x: 0, z: 90, r: 14, y: 0, g: '#78c46c', g2: '#97d27d', rk: '#9a6a7a', av: [0, PI], tr: 5, keep: [[8, 96, 2.5], [0, 79, 2.5]], arena: true },
      { id: 'G1', x: -6.5, z: 116, r: 2.4, y: 4.5, g: '#6fd0a0', g2: '#8fe0b0', rk: '#7d6aa0', av: [], tr: 0, keep: [] },
      { id: 'D', x: 40, z: 186, r: 13, y: 0, g: '#5ab894', g2: '#7fcfa8', rk: '#6d6aa3', av: [0, PI, 2.6], tr: 6, keep: [[47, 184, 2.5], [40, 180, 2.5]] },
      { id: 'E', x: 40, z: 245, r: 15, y: 0, g: '#9cba6a', g2: '#b6c97f', rk: '#8a6a6a', av: [0, PI], tr: 0, keep: [] },
      { id: 'F', x: 40, z: 303, r: 19, y: 0, g: '#6a7186', g2: '#7d849a', rk: '#5a4f75', av: [PI], tr: 0, keep: [], metal: true }
    ];
    const CPS = [[0, 0, -3, 0], [0, 0, 36, 0], [0, 0, 79, 0], [17.5, 4.4, 124, 0], [40, 0, 180, 0], [40, 0, 251, 0]];
    const VENDORS = [[7, 0, -3], [8, 0, 96], [47, 0, 184]];
    const RIFT_NODE = [0, 0, 51.5];
    const RCP = [[17.5, 5.4, 126.6], [18, 6.6, 136], [22, 7.6, 146], [30, 6.2, 154], [38, 4.6, 158.5], [44, 3.4, 164], [44.5, 2.4, 170.5], [42, 1.5, 176.5]];
    const LASERS = [{ x: 40, z: 206, a: 0, sp: 1.9 }, { x: 40, z: 214, a: 1.3, sp: -2.3 }, { x: 40, z: 222, a: 2.5, sp: 2.7 }];
    const PAD = { x: 40, y: 0, z: 256.5, tx: 40, tz: 289 };
    const GGEARS = [[-6.5, 5.6, 116], [-9.5, 4.4, -9], [30.5, 6.8, 253]];
    const BOSSC = [40, 0, 304];
    const HINTS = [
      [0, -3, 7, 'Smash crates with the GEAR HAMMER for cogs. Spend cogs on guns at a VENDOR.'],
      [0, 47, 6, 'This bridge got cracked out of time. Stand on the glowing node and use TIME.'],
      [4.5, 113, 4, 'Double jump, then HOLD jump: Tock spins up and you glide.'],
      [17.5, 124, 4, 'Jump onto the rail to grind it. Jump over the sparks!'],
      [40, 197, 5, 'Spinning lasers. Jump them, or use TIME to freeze them.'],
      [40, 254, 4, 'Jump pad. Something big is waiting on the other side...']
    ];

    const RAIL = (() => { const S = [], n = RCP.length; for (let i = 0; i < n - 1; i++) { const p0 = RCP[Math.max(0, i - 1)], p1 = RCP[i], p2 = RCP[i + 1], p3 = RCP[Math.min(n - 1, i + 2)];
        for (let k = 0; k < 16; k++) { const t = k / 16, t2 = t * t, t3 = t2 * t; S.push([0, 1, 2].map(j => 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); } }
      S.push(RCP[n - 1].slice()); const L = [0]; for (let i = 1; i < S.length; i++) L.push(L[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1], S[i][2] - S[i - 1][2]));
      return { S, L, len: L[L.length - 1] }; })();
    const railAt = s => { const { S, L } = RAIL; s = cl(s, 0, RAIL.len); let i = 1; while (i < L.length - 1 && L[i] < s) i++; const k = (s - L[i - 1]) / ((L[i] - L[i - 1]) || 1), A = S[i - 1], B = S[i];
      const tx = B[0] - A[0], ty = B[1] - A[1], tz = B[2] - A[2], tl = Math.hypot(tx, ty, tz) || 1; return { p: [lp(A[0], B[0], k), lp(A[1], B[1], k), lp(A[2], B[2], k)], t: [tx / tl, ty / tl, tz / tl] }; };
    const ZAPS = [RAIL.len * 0.4, RAIL.len * 0.7];

    /* colliders: cylinders {c:1,x,z,r,top,bot} and boxes {x0,x1,z0,z1,top,bot} */
    const SOL = [];
    const addBox = (x0, x1, z0, z1, top, bot, extra) => { const s = Object.assign({ x0, x1, z0, z1, top, bot }, extra); SOL.push(s); return s; };
    const addCyl = (x, z, r, top, bot, extra) => { const s = Object.assign({ c: 1, x, z, r, top, bot }, extra); SOL.push(s); return s; };
    const HOME = {};

    let WORLD = null, FAR = null, SKY = null, CRACK = null, CLOUD = null;
    const buildWorld = () => {
      const m = MB(), f = MB(), s = MB(), cr = MB(), cd = MB(); seed = 4242;
      const metal = HX('#c4ccd8'), metalD = HX('#7d8796'), hazard = HX('#ffc23d'), dark = HX('#2c3040'), teal = HX('#3ee6d2', 0.9), warm = HX('#ffd38a', 1);
      const tree = (x, y, z, sc, k) => { const bark = HX(k ? '#6b4a8a' : '#7a4f6a'), cols = [HX('#ff7fb0'), HX('#5fd6c4'), HX('#ffd166'), HX('#b58bff')], c1 = cols[k % 4], c2 = shade(c1, 0.85);
        let px = x, pz = z, py = y; const lean = rr(0, TA); for (let i = 0; i < 3; i++) { const nx = px + Math.sin(lean) * 0.25 * sc, nz = pz + Math.cos(lean) * 0.25 * sc, ny = py + 1.1 * sc; m.beam([px, py, pz], [nx, ny, nz], 0.32 * sc * (1 - i * 0.2), bark); px = nx; pz = nz; py = ny; }
        m.sph(px, py + 0.7 * sc, pz, 1.25 * sc, 0.9 * sc, 1.25 * sc, c1, 9, 6, c2); m.sph(px + 0.6 * sc, py + 0.2 * sc, pz - 0.3 * sc, 0.75 * sc, 0.55 * sc, 0.75 * sc, c2, 8, 5);
        if (k % 2) m.sph(px - 0.4 * sc, py + 1.4 * sc, pz + 0.2 * sc, 0.6 * sc, 0.5 * sc, 0.6 * sc, c1, 8, 5);
        for (let i = 0; i < 3; i++) m.sph(px + rr(-0.9, 0.9) * sc, py + rr(0, 1) * sc, pz + rr(-0.9, 0.9) * sc, 0.12, 0.12, 0.12, HX('#fff3b0', 0.8), 5, 4);
        addCyl(x, z, 0.45 * sc, y + 3.6 * sc, y - 0.5); };
      const rock = (x, y, z, sc) => { const c = HX(['#9a8aa8', '#8a7a9a', '#a898b0'][Math.floor(rnd() * 3)]); m.sph(x, y + 0.3 * sc, z, 0.9 * sc, 0.6 * sc, 0.8 * sc, c, 6, 4, shade(c, 0.8)); };
      const crystal = (x, y, z, sc) => { const c = HX(rnd() < 0.5 ? '#ff6ad5' : '#6ae8ff', 0.75); for (let i = 0; i < 3; i++) m.octa(x + rr(-0.3, 0.3), y + 0.6 * sc, z + rr(-0.3, 0.3), 0.22 * sc, (0.6 + rnd() * 0.6) * sc, c, rnd() * 3); };
      const tuft = (x, y, z, g) => { for (let i = 0; i < 3; i++) m.cyl(x + rr(-0.2, 0.2), y, z + rr(-0.2, 0.2), 0.08, 0, y + rr(0.25, 0.5), 4, g, 0, rnd()); };
      const flower = (x, y, z) => { m.cyl(x, y, z, 0.03, 0.03, y + 0.35, 4, HX('#3f8a4a'), 0); m.sph(x, y + 0.4, z, 0.1, 0.07, 0.1, HX(['#ffe066', '#ff8fc8', '#9ff0ff'][Math.floor(rnd() * 3)], 0.35), 6, 4); };
      const lamp = (x, y, z, hgt) => { m.cyl(x, y, z, 0.09, 0.07, y + hgt, 6, dark, 1); m.box(x - 0.2, y + hgt, z - 0.2, x + 0.2, y + hgt + 0.08, z + 0.2, dark); m.sph(x, y + hgt + 0.25, z, 0.17, 0.2, 0.17, warm, 7, 5); };
      ISL.forEach(I => { seed = 100 + I.x * 7 + I.z * 3 | 0; const n = I.r > 6 ? 24 : 12, rad = []; for (let i = 0; i < n; i++) rad.push(I.r * (1.02 + rnd() * 0.05));
        const top = I.y, gA = HX(I.g), gB = HX(I.g2), rk1 = HX(I.rk), rk2 = shade(rk1, 0.82), dirt = HX(I.metal ? '#4a4f60' : '#7a5a52');
        const P = (i, fr, y, j) => { const a = i / n * TA, rd = rad[i % n] * fr * (j ? 1 + Math.sin(i * 2.7 + j * 1.3) * 0.08 : 1); return [I.x + Math.sin(a) * rd, y, I.z + Math.cos(a) * rd]; };
        const FR = [0, 0.4, 0.75, 1], below = [I.x, top - 1, I.z];
        for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) { let col = (i + k) % 2 ? gA : gB; if (I.metal) col = (i + k) % 2 ? gA : gB; col = mixC(col, shade(col, 0.92), rnd() * 0.6);
          if (k === 0) m.tri([I.x, top, I.z], P(i, FR[1], top), P(i + 1, FR[1], top), col, below); else m.quad(P(i, FR[k], top), P(i + 1, FR[k], top), P(i + 1, FR[k + 1], top), P(i, FR[k + 1], top), col, below); }
        const rings = [[1, top], [1.0, top - 0.35], [0.97, top - 1.2], [0.86, top - Math.max(2.2, I.r * 0.3)], [0.6, top - I.r * 0.62], [0.28, top - I.r * 0.92]], tip = [I.x + rr(-1, 1), top - I.r * 1.25, I.z + rr(-1, 1)];
        for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < n; i++) { const [f0, y0] = rings[j], [f1, y1] = rings[j + 1], hint = [I.x, (y0 + y1) / 2, I.z];
          const col = j === 0 ? shade(gA, 0.8) : j === 1 ? dirt : (i % 2 ? rk1 : rk2); m.quad(P(i, f0, y0, j), P(i + 1, f0, y0, j), P(i + 1, f1, y1, j + 1), P(i, f1, y1, j + 1), col, hint); }
        for (let i = 0; i < n; i++) { const [f0, y0] = rings[rings.length - 1]; m.tri(P(i, f0, y0, rings.length - 1), P(i + 1, f0, y0, rings.length - 1), tip, i % 2 ? rk1 : rk2, [I.x, y0 - 1, I.z]); }
        for (let k = 0; k < Math.round(I.r / 4); k++) { const a = rr(0, TA), d = I.r * rr(0.3, 0.7), x = I.x + Math.sin(a) * d, z = I.z + Math.cos(a) * d; m.cyl(x, top - I.r * 0.5, z, 1.2, 0, top - I.r * 0.5 - rr(2, 5), 5, rk2, 0, rnd()); }
        HOME[I.id] = addCyl(I.x, I.z, I.r, top, top - 4, { isl: I.id });
        const bad = (x, z) => { const a = Math.atan2(x - I.x, z - I.z); if (I.av.some(v => Math.abs(wrapA(a - v)) < 0.55)) return true; return I.keep.some(k => Math.hypot(x - k[0], z - k[1]) < k[2] + 1.2); };
        let placed = 0; for (let t = 0; t < 200 && placed < I.tr; t++) { const a = rr(0, TA), d = I.r * rr(0.6, 0.86), x = I.x + Math.sin(a) * d, z = I.z + Math.cos(a) * d; if (bad(x, z)) continue; placed++; tree(x, top, z, rr(0.85, 1.25), placed + I.r | 0); }
        if (!I.metal) for (let t = 0; t < I.r * 5; t++) { const a = rr(0, TA), d = I.r * Math.sqrt(rnd()) * 0.95, x = I.x + Math.sin(a) * d, z = I.z + Math.cos(a) * d; if (bad(x, z) && d > I.r * 0.6) continue; const q = rnd(); if (q < 0.55) tuft(x, top, z, shade(gA, 0.8)); else if (q < 0.8) flower(x, top, z); else if (q < 0.9 && d > I.r * 0.55) rock(x, top, z, rr(0.6, 1.2)); else if (d > I.r * 0.6) crystal(x, top, z, rr(0.7, 1.2)); }
      });
      /* bridge A-B and the deck pieces */
      const deck = (x0, x1, z0, z1, y) => { m.box(x0, y - 0.6, z0, x1, y, z1, metal, HX('#d6dde6')); for (let z = z0; z < z1 - 0.01; z += 1) { const c = Math.round(z) % 2 ? hazard : dark; m.box(x0 - 0.05, y - 0.15, z, x0 + 0.25, y + 0.03, Math.min(z1, z + 1), c); m.box(x1 - 0.25, y - 0.15, z, x1 + 0.05, y + 0.03, Math.min(z1, z + 1), c); }
        for (let z = z0 + 1; z < z1; z += 3) m.beam([x0 + 0.3, y - 0.6, z], [x1 - 0.3, y - 1.6, z + 1.5], 0.2, metalD); };
      deck(-2, 2, 13.5, 31, 0); addBox(-2, 2, 13.5, 31, 0, -0.7);
      for (let z = 15; z < 31; z += 5) { lamp(-2.3, -0.4, z, 1.9); lamp(2.3, -0.4, z + 2.5, 1.9); }
      /* broken bridge B-C: posts at both ends (the pieces themselves are drawn live) */
      [[-2.6, 53.5], [2.6, 53.5], [-2.6, 76.5], [2.6, 76.5]].forEach(([x, z]) => { m.cyl(x, -1, z, 0.3, 0.25, 1.6, 8, metalD, 1); m.sph(x, 1.75, z, 0.22, 0.22, 0.22, HX('#c48bff', 1), 6, 4); });
      /* rift node on B */
      m.cyl(RIFT_NODE[0], -0.2, RIFT_NODE[2], 1.6, 1.5, 0.12, 8, dark, 1, 0.2, HX('#3a2a5c')); m.cyl(RIFT_NODE[0], 0.12, RIFT_NODE[2], 1.2, 1.2, 0.16, 8, HX('#b48cff', 0.9), 1, 0.2);
      /* platforms after the arena */
      const plat = (cx, cy, cz, hw) => { m.box(cx - hw, cy - 0.6, cz - hw, cx + hw, cy, cz + hw, metal, HX('#dfe5ee')); m.box(cx - hw - 0.05, cy - 0.12, cz - hw - 0.05, cx + hw + 0.05, cy + 0.02, cz - hw + 0.25, hazard); m.cyl(cx, cy - 0.6, cz, hw * 0.6, 0, cy - 1.8, 6, metalD, 0); m.sph(cx, cy - 1.9, cz, 0.25, 0.25, 0.25, teal, 6, 4); return addBox(cx - hw, cx + hw, cz - hw, cz + hw, cy, cy - 0.7); };
      plat(4.5, 2.6, 113, 1.6); plat(17.5, 4.4, 124, 1.9);
      /* grind rail */
      const RS = RAIL.S; for (let i = 1; i < RS.length; i++) { m.beam(RS[i - 1], RS[i], 0.16, HX('#e8edf5')); m.beam([RS[i - 1][0], RS[i - 1][1] - 0.14, RS[i - 1][2]], [RS[i][0], RS[i][1] - 0.14, RS[i][2]], 0.1, HX('#ff9a2e', 0.3)); }
      for (let i = 4; i < RS.length - 2; i += 10) { const p = RS[i]; m.beam([p[0], p[1] - 0.1, p[2]], [p[0], p[1] - 1.3, p[2]], 0.12, metalD); m.sph(p[0], p[1] - 1.4, p[2], 0.16, 0.16, 0.16, teal, 6, 4); }
      m.cyl(RCP[0][0], 4.4, RCP[0][2], 0.25, 0.2, RCP[0][1], 6, metalD, 1);
      ZAPS.forEach(z => { const q = railAt(z), nx = -q.t[2], nz = q.t[0]; [-1, 1].forEach(sg => { const b = [q.p[0] + nx * 0.9 * sg, q.p[1] - 0.5, q.p[2] + nz * 0.9 * sg]; m.cyl(b[0], b[1], b[2], 0.12, 0.1, q.p[1] + 1.3, 6, dark, 1); m.sph(b[0], q.p[1] + 1.4, b[2], 0.14, 0.14, 0.14, HX('#ffe14a', 1), 6, 4); }); });
      /* walkway D-E with laser pillars */
      deck(38, 42, 198, 231, 0); addBox(38, 42, 198, 231, 0, -0.7);
      LASERS.forEach(L => { m.cyl(L.x, 0, L.z, 0.55, 0.45, 1.05, 8, dark, 1, 0, HX('#ff4a4a', 0.8)); addCyl(L.x, L.z, 0.5, 1.1, -0.5); });
      for (let z = 200; z < 231; z += 6) { lamp(37.7, -0.4, z, 1.9); lamp(42.3, -0.4, z + 3, 1.9); }
      /* ship on A (Pip's little rocket) */
      { const S = mul(T3(-7, 0, -6), RY(0.9)); m.set(S); const tl = HX('#3cc6c0'), cr = HX('#fff0d6'), or = HX('#ff8a2e'), gl = HX('#8ff6ff', 0.6);
        m.sph(0, 1.7, 0, 1.25, 1.15, 2.7, tl, 12, 8, shade(tl, 0.85)); m.sph(0, 1.95, 1.9, 0.75, 0.65, 1.0, cr, 10, 6); m.sph(0, 2.45, 0.5, 0.7, 0.55, 1.0, gl, 10, 6);
        m.box(-2.4, 1.3, -1.6, 2.4, 1.55, -0.4, or); m.box(-0.12, 2.5, -2.4, 0.12, 3.6, -1.2, or); m.cyl(0, 1.7, -2.7, 0.7, 0.55, 1.7, 10, dark); m.set(mul(S, RX(PI / 2))); m.cyl(0, -3.2, -1.7, 0.55, 0.75, -2.6, 10, dark, 3); m.cyl(0, -3.3, -1.7, 0.45, 0.45, -3.2, 10, HX('#7ff6ff', 1), 2);
        m.set(S); [[-1, -1.2], [1, -1.2], [0, 1.8]].forEach(([x, z]) => m.beam([x * 0.9, 1.2, z], [x * 1.4, 0, z * 1.2], 0.18, metalD)); m.set(null); addCyl(-7, -6, 2.0, 3.2, -0.5); }
      /* gold gear pillar on A, stepping stones and tower pillar on E */
      m.cyl(-9.5, 0, -9, 1.2, 1.0, 3.4, 8, HX('#9a8aa8'), 1, 0, HX('#b4a6c0')); addCyl(-9.5, -9, 1.05, 3.4, -0.5);
      [[36, 1.8, 253, 1.1], [33, 3.6, 255, 1.1]].forEach(([x, y, z, r]) => { m.cyl(x, y - 0.5, z, r, r * 0.9, y, 8, metal, 1, 0, HX('#dfe5ee')); m.cyl(x, y - 0.5, z, r * 0.6, 0, y - 1.5, 6, metalD); addCyl(x, z, r, y, y - 0.6); });
      m.cyl(30.5, 0, 253, 1.4, 1.2, 5.6, 10, HX('#8a7a7a'), 1, 0, HX('#b9a5a5')); addCyl(30.5, 253, 1.25, 5.6, -0.5);
      /* fortress on E: towers + energy pylons */
      [[31, 248], [49, 248]].forEach(([x, z]) => { m.cyl(x, 0, z, 2.2, 2.0, 5, 12, HX('#a08a7a'), 1, 0, HX('#c4b09a')); for (let i = 0; i < 8; i++) { const a = i / 8 * TA; m.box(x + Math.cos(a) * 1.8 - 0.3, 5, z + Math.sin(a) * 1.8 - 0.3, x + Math.cos(a) * 1.8 + 0.3, 5.6, z + Math.sin(a) * 1.8 + 0.3, HX('#a08a7a')); }
        m.box(x - 0.5, 1.2, z - 2.25, x + 0.5, 3.2, z - 2.05, HX('#ff8a2e', 0.4)); HOME['T' + x] = addCyl(x, z, 2.1, 5, -0.5); });
      for (let i = 0; i < 18; i++) { const a = i / 18 * TA; if (Math.abs(wrapA(a - PI)) < 0.35 || Math.abs(wrapA(a)) < 0.35) continue; const x = 40 + Math.sin(a) * 14.2, z = 245 + Math.cos(a) * 14.2; m.cyl(x, 0, z, 0.35, 0.3, 2.4, 6, dark, 1); m.sph(x, 2.55, z, 0.2, 0.2, 0.2, HX('#ff8a2e', 1), 6, 4); addCyl(x, z, 0.38, 2.6, -0.5);
        const b = (i + 1) / 18 * TA; if (Math.abs(wrapA(b - PI)) < 0.35 || Math.abs(wrapA(b)) < 0.35) continue; const x2 = 40 + Math.sin(b) * 14.2, z2 = 245 + Math.cos(b) * 14.2; m.beam([x, 1.8, z], [x2, 1.8, z2], 0.06, HX('#ffb46a', 0.9)); m.beam([x, 1.0, z], [x2, 1.0, z2], 0.06, HX('#ffb46a', 0.9)); }
      /* jump pad base */
      m.cyl(PAD.x, 0, PAD.z, 1.6, 1.4, 0.3, 12, dark, 1, 0, HX('#3a3f52'));
      /* boss arena dressing */
      for (let i = 0; i < 12; i++) { const a = i / 12 * TA; if (Math.abs(wrapA(a - PI)) < 0.3) continue; const x = BOSSC[0] + Math.sin(a) * 18.4, z = BOSSC[2] + Math.cos(a) * 18.4; m.box(x - 0.6, 0, z - 0.6, x + 0.6, 3.5, z + 0.6, HX('#4a4f62')); m.box(x - 0.7, 3.5, z - 0.7, x + 0.7, 3.8, z + 0.7, HX('#ff5a2a', 0.8)); addBox(x - 0.6, x + 0.6, z - 0.6, z + 0.6, 3.5, -0.5); }
      for (let r = 4; r < 18; r += 4.5) m.cyl(BOSSC[0], 0.01, BOSSC[2], r, r, 0.03, 32, HX('#ffb43d', 0.35), 0);
      /* vendor kiosks and checkpoint posts */
      VENDORS.forEach(([x, y, z]) => { m.box(x - 0.8, y, z - 0.8, x + 0.8, y + 1.2, z + 0.8, HX('#3a3f52')); m.box(x - 0.7, y + 1.2, z - 0.7, x + 0.7, y + 2.2, z + 0.7, HX('#ffb43d')); m.box(x - 0.6, y + 1.35, z - 0.72, x + 0.6, y + 2.05, z + 0.72, HX('#7ff6ff', 0.9)); m.box(x - 0.72, y + 1.35, z - 0.6, x + 0.72, y + 2.05, z + 0.6, HX('#7ff6ff', 0.9)); m.box(x - 0.85, y + 2.2, z - 0.85, x + 0.85, y + 2.4, z + 0.85, HX('#3a3f52')); m.cyl(x, y + 2.4, z, 0.08, 0.08, y + 3.2, 6, dark); m.set(T3(x, y + 3.5, z)); m.gear(0, 0, 0, 0.45, 0.32, 8, 0.12, HX('#ffc83d', 0.5)); m.set(null); addBox(x - 0.8, x + 0.8, z - 0.8, z + 0.8, y + 2.4, y - 0.5); });
      CPS.forEach(([x, y, z], i) => { if (i === 0) return; m.cyl(x + 1.8, y, z, 0.18, 0.14, y + 1.6, 6, dark, 1); });
      WORLD = m.a;
      /* far isles */
      seed = 777; for (let i = 0; i < 16; i++) { const a = i / 16 * TA + rr(-0.15, 0.15), d = rr(240, 380), x = 20 + Math.sin(a) * d, z = 150 + Math.cos(a) * d, y = rr(-30, 40), r = rr(14, 40), n = 10;
        const gc = HX(['#5fbf78', '#7fd38a', '#9ac46c', '#5ab894'][i % 4]), rc = HX(['#8a6a93', '#7d6aa0', '#6d6aa3'][i % 3]);
        for (let k = 0; k < n; k++) { const a0 = k / n * TA, a1 = (k + 1) / n * TA, P = (aa, rd, yy) => [x + Math.sin(aa) * rd, yy, z + Math.cos(aa) * rd];
          f.tri([x, y, z], P(a0, r, y), P(a1, r, y), k % 2 ? gc : shade(gc, 0.9), [x, y - 1, z]); f.quad(P(a0, r, y), P(a1, r, y), P(a1, r * 0.6, y - r * 0.5), P(a0, r * 0.6, y - r * 0.5), k % 2 ? rc : shade(rc, 0.85), [x, y - r * 0.25, z]); f.tri(P(a0, r * 0.6, y - r * 0.5), P(a1, r * 0.6, y - r * 0.5), [x, y - r * 1.2, z], shade(rc, 0.75), [x, y - r * 0.6, z]); }
        for (let k = 0; k < 4; k++) { const aa = rr(0, TA), dd = r * rr(0.2, 0.7), tx = x + Math.sin(aa) * dd, tz = z + Math.cos(aa) * dd, ts = r * 0.12; f.cyl(tx, y, tz, ts * 0.25, ts * 0.2, y + ts * 2.5, 5, HX('#6b4a8a')); f.sph(tx, y + ts * 3, tz, ts, ts * 0.8, ts, HX(['#ff7fb0', '#5fd6c4', '#ffd166'][k % 3]), 7, 5); } }
      FAR = f.a;
      /* sky dome, sun, ringed planet, stars and the Rift itself */
      const R = 480, N = 30, el = [-1.2, -0.3, -0.05, 0, 0.06, 0.15, 0.28, 0.45, 0.7, 1.0, 1.3, 1.5708], col = e => { const st = [[-1.2, '#130f2e'], [-0.05, '#3a2a62'], [0, '#ffb47a'], [0.08, '#ff8fa0'], [0.25, '#b06ab8'], [0.5, '#4a3f9a'], [1.0, '#1c2466'], [1.58, '#0f1642']];
        for (let i = 1; i < st.length; i++) if (e <= st[i][0]) return mixC(HX(st[i - 1][1], 1), HX(st[i][1], 1), (e - st[i - 1][0]) / (st[i][0] - st[i - 1][0])); return HX('#0f1642', 1); };
      for (let r = 0; r < el.length - 1; r++) for (let i = 0; i < N; i++) { const a0 = i / N * TA, a1 = (i + 1) / N * TA, e0 = el[r], e1 = el[r + 1], P = (a, e) => [Math.cos(a) * Math.cos(e) * R, Math.sin(e) * R, Math.sin(a) * Math.cos(e) * R];
        s.tri(P(a0, e0), P(a1, e0), P(a1, e1), mixC(col(e0), col(e1), 0.33)); s.tri(P(a0, e0), P(a1, e1), P(a0, e1), mixC(col(e0), col(e1), 0.66)); }
      seed = 99; for (let i = 0; i < 160; i++) { const a = rr(0, TA), e = rr(0.45, 1.5), p = [Math.cos(a) * Math.cos(e) * 470, Math.sin(e) * 470, Math.sin(a) * Math.cos(e) * 470], sz = rr(0.6, 1.6); s.box(p[0] - sz, p[1] - sz, p[2] - sz, p[0] + sz, p[1] + sz, p[2] + sz, HX('#fff6e0', 1)); }
      const sun = SUN.map(v => v * 460); s.sph(sun[0], sun[1], sun[2], 26, 26, 26, HX('#fff2c4', 1), 12, 8); s.sph(sun[0] * 1.01, sun[1] * 1.01, sun[2] * 1.01, 44, 44, 44, HX('#ffc79a', 1), 12, 8);
      { const c = [-300, 170, 260], pc = HX('#e08a5f', 0.25); for (let b = 0; b < 6; b++) { const la0 = -PI / 2 + b / 6 * PI, la1 = -PI / 2 + (b + 1) / 6 * PI, cc = b % 2 ? pc : HX('#f2b27a', 0.25);
          for (let i = 0; i < 16; i++) { const lo0 = i / 16 * TA, lo1 = (i + 1) / 16 * TA, P = (la, lo) => [c[0] + Math.cos(la) * Math.cos(lo) * 70, c[1] + Math.sin(la) * 70, c[2] + Math.cos(la) * Math.sin(lo) * 70]; s.quad(P(la0, lo0), P(la0, lo1), P(la1, lo1), P(la1, lo0), cc, c); } }
        s.set(CH(T3(c[0], c[1], c[2]), RX(0.35), RZ(0.25))); for (let i = 0; i < 40; i++) { const a0 = i / 40 * TA, a1 = (i + 1) / 40 * TA, P = (a, r) => [Math.cos(a) * r, 0, Math.sin(a) * r]; s.quad(P(a0, 95), P(a1, 95), P(a1, 135), P(a0, 135), HX(i % 2 ? '#f2c9a0' : '#e0b088', 0.6)); } s.set(null);
        s.sph(150, 210, -330, 18, 18, 18, HX('#b8c8ff', 0.4), 10, 6); s.sph(-120, 120, -380, 9, 9, 9, HX('#ffd0e8', 0.4), 8, 5); }
      SKY = s.a;
      /* the Rift: a jagged glowing crack across the sky */
      seed = 31; let a = -0.5, e = 0.3; const pts = []; for (let i = 0; i < 26; i++) { pts.push([a, e, 1.6 + rnd() * 4]); a += 0.09 + rnd() * 0.05; e += rr(-0.07, 0.07); e = cl(e, 0.14, 0.62); }
      const PP = (aa, ee, d) => [Math.sin(aa) * Math.cos(ee) * 440, Math.sin(ee) * 440 + d, Math.cos(aa) * Math.cos(ee) * 440];
      for (let i = 0; i < pts.length - 1; i++) { const [a0, e0, w0] = pts[i], [a1, e1, w1] = pts[i + 1]; cr.quad(PP(a0, e0, -w0), PP(a1, e1, -w1), PP(a1, e1, w1), PP(a0, e0, w0), HX('#c98bff', 1)); cr.quad(PP(a0, e0, -w0 * 0.35), PP(a1, e1, -w1 * 0.35), PP(a1, e1, w1 * 0.35), PP(a0, e0, w0 * 0.25), HX('#f4e8ff', 1));
        if (i % 4 === 2) { const bx = rr(-0.1, 0.1); cr.tri(PP(a0, e0, 0), PP(a0 + bx, e0 + rr(0.08, 0.16), 0), PP(a0 + 0.02, e0, 2), HX('#e7c4ff', 1)); } }
      CRACK = cr.a;
      seed = 55; for (let i = 0; i < 26; i++) { const x = rr(-150, 200), z = rr(-120, 420), y = rr(-48, -32), r = rr(14, 34); cd.cyl(x, y, z, r, r * 0.7, y + rr(2, 5), 9, HX('#f6d6ea', 0.55), 1, rnd()); }
      CLOUD = cd.a;
    };
    const SUN = (() => { const v = [0.55, 0.32, 0.77], l = Math.hypot(...v); return v.map(q => q / l); })();

    /* ---------- live meshes (characters, enemies, props) ---------- */
    const buildMeshes = () => {
      const M = {}, mk = fn => { const m = MB(); fn(m); return m.a; };
      const fur = HX('#d4612e'), furD = HX('#7a3318'), wht = HX('#f6efe2'), suit = HX('#3f5f95'), suit2 = HX('#2c4370'), org = HX('#ff9a2e'), boot = HX('#2b2f3a'), eye = HX('#1a1420'), gog = HX('#4fe0ff', 0.85), glove = HX('#3a3f4c');
      M.head = mk(m => { m.sph(0, 0.26, 0, 0.31, 0.27, 0.28, fur, 12, 8); m.sph(0.13, 0.22, 0.19, 0.11, 0.09, 0.08, wht, 8, 5); m.sph(-0.13, 0.22, 0.19, 0.11, 0.09, 0.08, wht, 8, 5); m.sph(0, 0.15, 0.22, 0.12, 0.08, 0.1, wht, 8, 5);
        m.sph(0, 0.2, 0.32, 0.045, 0.035, 0.035, eye, 6, 4); [-1, 1].forEach(s => { m.sph(s * 0.1, 0.29, 0.245, 0.05, 0.065, 0.04, eye, 6, 5); m.sph(s * 0.085, 0.315, 0.28, 0.016, 0.018, 0.01, HX('#ffffff', 1), 4, 3);
          m.sph(s * 0.12, 0.16, 0.215, 0.03, 0.06, 0.02, furD, 5, 4); m.sph(s * 0.24, 0.5, -0.02, 0.11, 0.12, 0.05, fur, 8, 5); m.sph(s * 0.24, 0.49, 0.02, 0.065, 0.075, 0.03, wht, 6, 4); m.sph(s * 0.25, 0.25, 0.08, 0.07, 0.06, 0.06, wht, 6, 4); });
        m.cyl(0, 0.36, 0, 0.318, 0.312, 0.43, 14, HX('#3a2f2a')); [-1, 1].forEach(s => { m.set(CH(T3(s * 0.11, 0.42, 0.26), RX(PI / 2 - 0.25))); m.cyl(0, -0.04, 0, 0.085, 0.085, 0.04, 10, HX('#c9a060'), 1, 0, gog); m.set(null); }); });
      M.torso = mk(m => { m.sph(0, 0.24, 0, 0.25, 0.26, 0.2, suit, 10, 7); m.box(-0.12, 0.25, 0.13, 0.12, 0.4, 0.2, suit2); m.cyl(0, 0.1, 0, 0.255, 0.255, 0.16, 12, org); m.cyl(0, 0.0, 0, 0.235, 0.24, 0.07, 12, boot); m.box(-0.05, 0.0, 0.2, 0.05, 0.08, 0.25, HX('#ffc83d', 0.4));
        m.box(-0.15, 0.13, -0.32, 0.15, 0.43, -0.15, HX('#6b7380')); m.box(-0.07, 0.3, -0.33, 0.07, 0.38, -0.31, HX('#3ee6d2', 1)); m.cyl(0, 0.42, 0, 0.15, 0.13, 0.5, 10, suit2); });
      M.arm = mk(m => { m.sph(0, 0, 0, 0.1, 0.1, 0.1, org, 8, 5); m.cyl(0, -0.3, 0, 0.07, 0.085, 0, 8, suit); m.cyl(0, -0.33, 0, 0.085, 0.085, -0.27, 8, org); m.sph(0, -0.38, 0, 0.085, 0.085, 0.085, glove, 8, 5); });
      M.leg = mk(m => { m.cyl(0, -0.32, 0, 0.075, 0.09, 0, 8, suit); m.box(-0.09, -0.46, -0.1, 0.09, -0.3, 0.15, boot); m.box(-0.095, -0.5, -0.11, 0.095, -0.46, 0.16, org); });
      M.tailA = mk(m => m.sph(0, 0, 0, 0.13, 0.13, 0.15, fur, 8, 5)); M.tailB = mk(m => m.sph(0, 0, 0, 0.13, 0.13, 0.15, furD, 8, 5));
      M.hammer = mk(m => { m.cyl(0, -0.62, 0, 0.035, 0.035, 0.06, 6, HX('#5a4030')); m.box(-0.22, -0.85, -0.12, 0.22, -0.62, 0.12, HX('#c4ccd8')); m.set(CH(T3(0.23, -0.735, 0), RY(PI / 2))); m.gear(0, 0, 0, 0.13, 0.09, 8, 0.04, org); m.set(CH(T3(-0.23, -0.735, 0), RY(PI / 2))); m.gear(0, 0, 0, 0.13, 0.09, 8, 0.04, org); m.set(null); });
      M.hammerG = mk(m => { m.cyl(0, -0.62, 0, 0.035, 0.035, 0.06, 6, HX('#8a6a20')); m.box(-0.22, -0.85, -0.12, 0.22, -0.62, 0.12, HX('#ffd24a', 0.35)); m.set(CH(T3(0.23, -0.735, 0), RY(PI / 2))); m.gear(0, 0, 0, 0.13, 0.09, 8, 0.04, HX('#fff1a0', 0.6)); m.set(CH(T3(-0.23, -0.735, 0), RY(PI / 2))); m.gear(0, 0, 0, 0.13, 0.09, 8, 0.04, HX('#fff1a0', 0.6)); m.set(null); });
      M.gun = [
        mk(m => { m.box(-0.07, -0.34, -0.08, 0.07, 0.02, 0.1, HX('#ffb43d')); m.box(-0.05, -0.1, -0.14, 0.05, 0.0, -0.06, boot); m.cyl(0, -0.48, 0.01, 0.045, 0.055, -0.3, 8, HX('#3a3f4c')); m.sph(0, -0.5, 0.01, 0.05, 0.03, 0.05, HX('#3ee6d2', 1), 6, 4); m.box(-0.08, -0.25, 0.1, 0.08, -0.12, 0.16, HX('#3ee6d2', 0.5)); }),
        mk(m => { m.cyl(0, -0.55, 0.05, 0.11, 0.12, 0.05, 10, HX('#58c84a')); m.cyl(0, -0.62, 0.05, 0.13, 0.13, -0.55, 10, boot); m.box(-0.13, -0.2, -0.08, 0.13, -0.05, 0.12, HX('#2c4a2a')); m.sph(0.1, -0.3, 0.13, 0.05, 0.05, 0.05, HX('#b6ff9a', 0.9), 6, 4); m.sph(-0.08, -0.42, 0.14, 0.04, 0.04, 0.04, HX('#b6ff9a', 0.9), 6, 4); }),
        mk(m => { m.sph(0, -0.2, 0.02, 0.15, 0.15, 0.15, HX('#e8f4ff'), 10, 6); m.cyl(0, -0.42, 0.02, 0.07, 0.1, -0.3, 8, HX('#4a6aa8')); m.sph(0, -0.2, 0.17, 0.08, 0.08, 0.03, HX('#7ae8ff', 1), 8, 4); m.box(-0.16, -0.25, -0.03, 0.16, -0.17, 0.06, HX('#4a6aa8')); }),
        mk(m => { m.cyl(0, -0.4, 0.03, 0.12, 0.14, -0.05, 10, HX('#d6e0f0')); m.cyl(0, -0.05, 0.03, 0.1, 0.1, 0.03, 10, boot); m.sph(0, -0.24, 0.03, 0.09, 0.12, 0.09, HX('#c48bff', 1), 8, 5); m.cyl(0, -0.5, 0.03, 0.06, 0.13, -0.4, 10, boot); })
      ];
      M.tock = mk(m => { const sv = HX('#cfd6e0'), sd = HX('#8f98a8'); m.sph(0, 0, 0, 0.17, 0.19, 0.15, sv, 10, 7, sd); m.set(RX(PI / 2)); m.cyl(0, 0.12, 0, 0.12, 0.12, 0.165, 14, HX('#ffcf6a'), 1, 0, HX('#fff4d6', 0.35)); m.set(null);
        [-1, 1].forEach(s => { m.sph(s * 0.05, 0.075, 0.155, 0.022, 0.026, 0.01, HX('#3ee6d2', 1), 5, 3); m.sph(s * 0.19, -0.04, 0, 0.05, 0.05, 0.05, sd, 6, 4); }); m.cyl(0, 0.17, 0, 0.015, 0.015, 0.32, 5, sd); m.sph(0, 0.34, 0, 0.04, 0.04, 0.04, HX('#3ee6d2', 1), 6, 4); m.cyl(0, -0.22, 0, 0, 0.06, -0.16, 6, HX('#7ff6ff', 1)); });
      M.hand = mk(m => m.box(-0.008, 0, -0.004, 0.008, 1, 0.004, HX('#2a2030')));
      M.prop = mk(m => { m.cyl(0, 0, 0, 0.03, 0.03, 0.06, 6, HX('#8f98a8')); m.box(-0.32, 0.04, -0.035, 0.32, 0.06, 0.035, HX('#ffb43d')); });
      /* enemies */
      M.scrBody = mk(m => { const o = HX('#e8692c'), d = HX('#3a3d48'); m.box(-0.45, 0.55, -0.35, 0.45, 1.3, 0.38, o, HX('#f08a4a')); m.box(-0.5, 0.5, -0.4, 0.5, 0.62, 0.43, d); m.box(-0.3, 1.3, -0.25, 0.3, 1.42, 0.25, d); m.sph(0, 1.0, 0.38, 0.14, 0.14, 0.07, HX('#ff3030', 1), 8, 5); m.box(-0.35, 0.72, 0.38, 0.35, 0.8, 0.41, d); m.cyl(0.25, 1.42, 0, 0.02, 0.02, 1.75, 4, d); m.sph(0.25, 1.78, 0, 0.05, 0.05, 0.05, HX('#ffd03a', 1), 5, 3); });
      M.scrLeg = mk(m => { m.box(-0.08, -0.45, -0.08, 0.08, 0, 0.08, HX('#3a3d48')); m.box(-0.14, -0.55, -0.12, 0.14, -0.45, 0.2, HX('#2a2c34')); });
      M.saw = mk(m => { m.gear(0, 0, 0, 0.32, 0.22, 10, 0.05, HX('#c4ccd8'), HX('#8a93a2')); m.cyl(0, -0.03, 0, 0.06, 0.06, 0.03, 6, HX('#3a3d48')); });
      M.buzBody = mk(m => { const g = HX('#8696a8'); m.sph(0, 0, 0, 0.5, 0.42, 0.5, g, 10, 7, shade(g, 0.8)); m.cyl(0, -0.06, 0, 0.51, 0.51, 0.08, 14, HX('#ffc23d')); m.sph(0, 0, 0.45, 0.15, 0.15, 0.08, HX('#ff3030', 1), 8, 5); m.box(-0.1, -0.5, 0.0, 0.1, -0.3, 0.45, HX('#3a3d48')); [-1, 1].forEach(s => m.beam([s * 0.3, 0.2, 0], [s * 0.6, 0.38, 0], 0.08, HX('#3a3d48'))); });
      M.rotor = mk(m => { m.cyl(0, 0, 0, 0.06, 0.06, 0.05, 6, HX('#3a3d48')); m.box(-0.35, 0.03, -0.04, 0.35, 0.05, 0.04, HX('#dfe5ee')); m.box(-0.04, 0.03, -0.35, 0.04, 0.05, 0.35, HX('#dfe5ee')); });
      M.bruBody = mk(m => { const p = HX('#6b46b0'), d = HX('#3a2c5c'); m.box(-0.75, 1.1, -0.55, 0.75, 2.3, 0.55, p, HX('#8a62d0')); m.box(-1.05, 1.95, -0.5, -0.65, 2.45, 0.5, d); m.box(0.65, 1.95, -0.5, 1.05, 2.45, 0.5, d); m.sph(0, 1.65, 0.56, 0.24, 0.24, 0.1, HX('#ffb020', 1), 8, 5);
        m.box(-0.3, 2.3, -0.3, 0.3, 2.7, 0.3, d); m.box(-0.22, 2.42, 0.29, 0.22, 2.55, 0.32, HX('#ff3030', 1)); [-1, 1].forEach(s => { m.box(s * 0.85 - 0.18, 1.2, -0.2, s * 0.85 + 0.18, 1.9, 0.3, d); m.cyl(s * 0.85, 1.35, 0.3, 0.12, 0.12, 1.65, 8, HX('#2a2c34')); m.set(CH(T3(s * 0.85, 1.5, 0.3), RX(PI / 2))); m.cyl(0, 0, 0, 0.13, 0.13, 0.55, 8, HX('#2a2c34'), 1, 0, HX('#ff8a2e', 1)); m.set(null); }); });
      M.bruLeg = mk(m => { m.box(-0.2, -1.0, -0.2, 0.2, 0, 0.2, HX('#3a2c5c')); m.box(-0.3, -1.1, -0.3, 0.3, -0.95, 0.4, HX('#2a2034')); });
      M.turBase = mk(m => { m.cyl(0, 0, 0, 0.9, 0.7, 0.9, 10, HX('#59606e'), 1); });
      M.turHead = mk(m => { m.box(-0.55, 0, -0.55, 0.55, 0.7, 0.55, HX('#d9a23a'), HX('#e8b850')); m.box(-0.12, 0.22, 0.5, 0.12, 0.45, 1.4, HX('#2a2c34')); m.sph(0, 0.45, 0.56, 0.13, 0.13, 0.05, HX('#ff3030', 1), 6, 4); });
      /* boss: Baron Grimgear's crab walker */
      M.bossBody = mk(m => { const s = HX('#5b6070'), o = HX('#ff8a2e'); m.sph(0, 3.2, 0, 3.2, 2.0, 3.0, s, 14, 9, shade(s, 0.75)); m.box(-2.2, 4.4, -1.6, 2.2, 5.1, 1.2, o, HX('#ffa24a')); m.cyl(0, 2.6, 0, 3.0, 3.05, 3.0, 16, HX('#3a3d48'));
        m.set(RX(PI / 2)); m.cyl(0, 2.5, -3.0, 1.1, 1.1, 2.95, 14, HX('#2a2c34'), 1, 0, HX('#ff5a2a', 1)); m.cyl(0, 2.95, -3.0, 0.55, 0.55, 3.05, 12, HX('#fff1c0', 1), 1); m.set(null);
        [-1, 1].forEach(sg => { m.box(sg * 1.6 - 0.6, 5.0, -1.2, sg * 1.6 + 0.6, 5.9, 0.4, HX('#3a3d48')); for (let i = 0; i < 3; i++) m.cyl(sg * 1.6 - 0.35 + i * 0.35, 5.9, -0.4, 0.12, 0.0, 6.4, 6, HX('#ff3030', 0.6)); m.cyl(sg * 1.2, 3.0, -2.6, 0.35, 0.3, 6.0, 8, HX('#3a3d48'), 1, 0, HX('#ffb43d', 0.8)); }); });
      M.bossLeg = mk(m => { const s = HX('#4a4f5e'); m.beam([0, 0, 0], [2.6, 1.4, 0], 0.55, s); m.beam([2.6, 1.4, 0], [3.6, -2.6, 0], 0.45, HX('#3a3d48')); m.sph(2.6, 1.4, 0, 0.45, 0.45, 0.45, HX('#ff8a2e'), 8, 5); });
      M.claw = mk(m => { const s = HX('#5b6070'); m.beam([0, 0, 0], [0, 0, 2.6], 0.8, s); m.sph(0, 0, 2.6, 0.6, 0.6, 0.6, HX('#ff8a2e'), 8, 5); m.box(-0.9, -0.45, 2.6, 0.9, 0.45, 4.3, s, HX('#6d7284')); m.box(-0.9, -0.3, 4.3, -0.2, 0.3, 5.3, HX('#c4ccd8')); m.box(0.2, -0.3, 4.3, 0.9, 0.3, 5.3, HX('#c4ccd8')); });
      M.missile = mk(m => { m.cyl(0, -0.6, 0, 0.18, 0.18, 0.6, 8, HX('#dfe5ee'), 1); m.cyl(0, 0.6, 0, 0.18, 0, 1.0, 8, HX('#ff3030')); m.cyl(0, -0.9, 0, 0.12, 0.18, -0.6, 8, HX('#ffb43d', 1)); });
      /* pickups, crates, fx */
      M.cog = mk(m => { m.gear(0, 0, 0, 0.22, 0.15, 8, 0.08, HX('#ffc83d', 0.35), HX('#d99a20', 0.2)); m.cyl(0, -0.045, 0, 0.06, 0.06, 0.045, 6, HX('#8a5a10')); });
      M.goldGear = mk(m => { m.gear(0, 0, 0, 0.6, 0.45, 12, 0.18, HX('#ffd700', 0.6), HX('#e0a800', 0.4)); m.set(RX(PI / 2)); m.cyl(0, -0.1, 0, 0.18, 0.18, 0.1, 8, HX('#ff4ad0', 1), 3); m.set(null); });
      const crate = (body, trim, emb) => mk(m => { m.box(-0.5, 0, -0.5, 0.5, 1, 0.5, body); const t = 0.09; [[-0.5, -0.5], [0.5 - t, -0.5], [-0.5, 0.5 - t], [0.5 - t, 0.5 - t]].forEach(([x, z]) => m.box(x - 0.01, -0.01, z - 0.01, x + t + 0.01, 1.01, z + t + 0.01, trim));
        [0, 1 - t].forEach(y => { m.box(-0.51, y - 0.01, -0.51, 0.51, y + t + 0.01, -0.5 + t, trim); m.box(-0.51, y - 0.01, 0.5 - t, 0.51, y + t + 0.01, 0.51, trim); m.box(-0.51, y - 0.01, -0.51, -0.5 + t, y + t + 0.01, 0.51, trim); m.box(0.5 - t, y - 0.01, -0.51, 0.51, y + t + 0.01, 0.51, trim); }); emb(m); });
      M.crate = {
        cog: crate(HX('#d9902f'), HX('#6b3d14'), m => { [0, 1, 2, 3].forEach(i => { m.set(CH(T3(0, 0.5, 0), RY(i * PI / 2), T3(0, 0, 0.51))); m.gear(0, 0, 0, 0.24, 0.17, 8, 0.03, HX('#ffe08a', 0.2)); }); m.set(null); }),
        ammo: crate(HX('#3d7fd9'), HX('#1c3a6e'), m => { [0, 1, 2, 3].forEach(i => { m.set(CH(T3(0, 0.5, 0), RY(i * PI / 2), T3(0, 0, 0.5))); m.box(-0.28, -0.08, 0, 0.28, 0.08, 0.03, HX('#ffffff', 0.3)); m.box(-0.08, -0.28, 0, 0.08, 0.28, 0.02, HX('#bfe0ff', 0.2)); }); m.set(null); }),
        hp: crate(HX('#3fbf5a'), HX('#1c5a2a'), m => { [0, 1, 2, 3].forEach(i => { m.set(CH(T3(0, 0.5, 0), RY(i * PI / 2), T3(0, 0, 0.5))); m.box(-0.25, -0.08, 0, 0.25, 0.08, 0.03, HX('#ffffff', 0.5)); m.box(-0.08, -0.25, 0, 0.08, 0.25, 0.03, HX('#ffffff', 0.5)); }); m.set(null); }),
        boom: crate(HX('#d93d3d'), HX('#2a1a1a'), m => { m.box(-0.52, 0.38, -0.52, 0.52, 0.62, 0.52, HX('#ffd23a', 0.3)); [0, 1, 2, 3].forEach(i => { m.set(CH(T3(0, 0.5, 0), RY(i * PI / 2), T3(0, 0, 0.53))); m.box(-0.06, -0.06, 0, 0.06, 0.06, 0.01, HX('#2a1a1a')); m.box(-0.2, -0.04, 0, 0.2, 0.04, 0.01, HX('#2a1a1a')); }); m.set(null); })
      };
      M.orbHP = mk(m => { m.sph(0, 0, 0, 0.22, 0.22, 0.22, HX('#6aff8a', 1), 8, 5); m.box(-0.12, -0.035, -0.23, 0.12, 0.035, 0.23, HX('#ffffff', 1)); m.box(-0.035, -0.12, -0.23, 0.035, 0.12, 0.23, HX('#ffffff', 1)); });
      M.orbAmmo = mk(m => { m.box(-0.18, -0.13, -0.13, 0.18, 0.13, 0.13, HX('#4a9aff', 0.6)); m.box(-0.19, 0.02, -0.14, 0.19, 0.06, 0.14, HX('#ffffff', 0.6)); });
      M.cube = mk(m => m.box(-0.5, -0.5, -0.5, 0.5, 0.5, 0.5, HX('#ffffff')));
      M.glow = mk(m => m.box(-0.5, -0.5, -0.5, 0.5, 0.5, 0.5, HX('#ffffff', 1)));
      M.ball = mk(m => m.sph(0, 0, 0, 1, 1, 1, HX('#ffffff', 1), 12, 8));
      M.ballL = mk(m => m.sph(0, 0, 0, 1, 1, 1, HX('#ffffff'), 12, 8));
      M.ring = mk(m => { for (let i = 0; i < 32; i++) { const a0 = i / 32 * TA, a1 = (i + 1) / 32 * TA, P = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r]; m.quad(P(a0, 0.86, 0), P(a1, 0.86, 0), P(a1, 1, 0), P(a0, 1, 0), HX('#ffffff', 1)); m.quad(P(a0, 1, 0), P(a1, 1, 0), P(a1, 1, 0.6), P(a0, 1, 0.6), HX('#ffffff', 1)); } });
      M.disc = mk(m => { for (let i = 0; i < 14; i++) { const a0 = i / 14 * TA, a1 = (i + 1) / 14 * TA; m.tri([0, 0, 0], [Math.cos(a0), 0, Math.sin(a0)], [Math.cos(a1), 0, Math.sin(a1)], HX('#000000', 1)); } });
      M.seg = mk(m => { m.box(-2.2, -0.6, -2.3, 2.2, 0, 2.3, HX('#c4ccd8'), HX('#d6dde6')); for (let z = -2.3; z < 2.29; z += 1.15) { const c = Math.round(z * 2) % 2 ? HX('#ffc23d') : HX('#2c3040'); m.box(-2.25, -0.15, z, -1.95, 0.03, z + 1.15, c); m.box(1.95, -0.15, z, 2.25, 0.03, z + 1.15, c); } m.box(-2.21, -0.55, -0.05, 2.21, -0.05, 0.05, HX('#b48cff', 0.7)); });
      M.plat = mk(m => { m.box(-1.7, -0.6, -1.7, 1.7, 0, 1.7, HX('#c4ccd8'), HX('#dfe5ee')); m.box(-1.75, -0.12, -1.75, 1.75, 0.02, -1.45, HX('#ffc23d')); m.box(-1.75, -0.12, 1.45, 1.75, 0.02, 1.75, HX('#ffc23d')); m.cyl(0, -1.0, 0, 0.9, 1.1, -0.6, 8, HX('#3a3f52')); m.cyl(0, -1.25, 0, 0.6, 0.85, -1.0, 8, HX('#7ff6ff', 1)); });
      M.crystal = mk(m => { m.octa(0, 0, 0, 0.35, 0.8, HX('#c48bff', 1), 0); m.octa(0.35, -0.3, 0.1, 0.15, 0.35, HX('#e7c4ff', 1), 0.5); m.octa(-0.3, -0.25, -0.15, 0.12, 0.3, HX('#e7c4ff', 1), 1); });
      M.beacon = mk(m => { m.sph(0, 0, 0, 0.22, 0.22, 0.22, HX('#ffffff', 1), 8, 5); m.cyl(0, -0.12, 0, 0.26, 0.26, -0.06, 8, HX('#3a3d48')); });
      M.shield = M.ball;
      return M;
    };

    /* ---------- WebGL ---------- */
    let gl = null, glc = null, glFail = false, prog = null, LC = null, MS = null, VP = null, CAMP = [0, 0, 0];
    const VS = 'attribute vec3 p;attribute vec3 n;attribute vec4 c;uniform mat4 mvp;uniform mat4 mdl;uniform vec3 cam;uniform vec3 ld;uniform vec4 tint;uniform vec2 fogR;uniform float fogOn;varying vec3 vc;varying float vf;' +
      'void main(){vec4 wp=mdl*vec4(p,1.);gl_Position=mvp*vec4(p,1.);vec3 nn=normalize((mdl*vec4(n,0.)).xyz);vec3 vd=normalize(cam-wp.xyz);float lam=.4+.6*max(dot(nn,ld),0.)+.14*nn.y;float e=clamp(c.a+tint.a,0.,1.);' +
      'float rim=pow(1.-max(dot(nn,vd),0.),3.)*.42*(1.-e);vc=c.rgb*tint.rgb*mix(lam,1.25,e)+rim*vec3(1.,.7,.55);vf=fogOn*clamp((length(wp.xyz-cam)-fogR.x)/(fogR.y-fogR.x),0.,1.);}';
    const FS = 'precision mediump float;uniform vec3 fog;uniform float al;varying vec3 vc;varying float vf;void main(){gl_FragColor=vec4(mix(vc,fog,vf*vf*(3.-2.*vf)),al);}';
    const FOG = HX('#d98aa0');
    const initGL = () => { if (gl || glFail) return !!gl;
      try { glc = document.createElement('canvas'); gl = glc.getContext('webgl', { antialias: true, alpha: false, preserveDrawingBuffer: false }); } catch (_) { gl = null; }
      if (!gl) { glFail = true; return false; }
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }; prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { glFail = true; gl = null; return false; } gl.useProgram(prog);
      LC = {}; ['p', 'n', 'c'].forEach(k => { LC[k] = gl.getAttribLocation(prog, k); gl.enableVertexAttribArray(LC[k]); }); ['mvp', 'mdl', 'cam', 'ld', 'tint', 'fogR', 'fogOn', 'fog', 'al'].forEach(k => LC[k] = gl.getUniformLocation(prog, k));
      gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      const up = arr => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW); return { b, n: arr.length / 10 }; };
      if (!WORLD) { SOL.length = 0; buildWorld(); }
      const raw = buildMeshes(); MS = {}; for (const k in raw) { const v = raw[k]; if (Array.isArray(v) && typeof v[0] === 'number') MS[k] = up(v); else if (Array.isArray(v)) MS[k] = v.map(up); else { MS[k] = {}; for (const j in v) MS[k][j] = up(v[j]); } }
      MS.world = up(WORLD); MS.far = up(FAR); MS.sky = up(SKY); MS.crack = up(CRACK); MS.cloud = up(CLOUD); return true; };
    const ONE = [1, 1, 1, 0];
    const D3 = (ms, M, tint, al, fogOn) => { if (!ms) return; gl.bindBuffer(gl.ARRAY_BUFFER, ms.b); gl.vertexAttribPointer(LC.p, 3, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(LC.n, 3, gl.FLOAT, false, 40, 12); gl.vertexAttribPointer(LC.c, 4, gl.FLOAT, false, 40, 24);
      gl.uniformMatrix4fv(LC.mvp, false, mul(VP, M)); gl.uniformMatrix4fv(LC.mdl, false, M); const t = tint || ONE; gl.uniform4f(LC.tint, t[0], t[1], t[2], t[3] || 0); gl.uniform1f(LC.al, al == null ? 1 : al); gl.uniform1f(LC.fogOn, fogOn === false ? 0 : 1);
      gl.drawArrays(gl.TRIANGLES, 0, ms.n); };

    /* ---------- weapons ---------- */
    const WPN = [
      { id: 'rivet', name: 'Rivet Blaster', cost: 0, ammo: 160, rate: 7, dmg: [9, 12, 15, 20, 26], spd: 58, col: '#ffd24a', price: 1, desc: 'Fast rivets. Holds the trigger like a champ.' },
      { id: 'fizz', name: 'Fizz Launcher', cost: 900, ammo: 30, rate: 1.4, dmg: [40, 55, 70, 95, 125], spd: 22, col: '#8aff6a', price: 10, splash: [3.2, 3.6, 4, 4.6, 5.2], desc: 'Lobs soda bombs that burst in a big green splash.' },
      { id: 'pause', name: 'Pause Bomb', cost: 1700, ammo: 12, rate: 1.1, dmg: [14, 18, 22, 28, 36], spd: 24, col: '#7ae8ff', price: 18, rad: [4.5, 5, 5.5, 6.5, 7.5], dur: [3, 3.5, 4, 5, 6], desc: 'Freezes time in a bubble. Frozen bots take 50% more damage.' },
      { id: 'storm', name: 'Pocket Storm', cost: 2500, ammo: 10, rate: 0.8, dmg: [8, 10, 13, 17, 22], spd: 20, col: '#c48bff', price: 25, life: [4, 4.5, 5, 6, 7], desc: 'A little thundercloud that hunts bots and zaps them.' }
    ];
    const XPL = [0, 140, 420, 1000, 2200];
    const lvlOf = (wi) => { const x = G.xp[wi] || 0; let l = 0; while (l < XPL.length - 1 && x >= XPL[l + 1] && (l + 1 < 4 || G.ng > 0)) l++; return l; };
    const maxAmmo = wi => Math.round(WPN[wi].ammo * (1 + 0.25 * lvlOf(wi)));

    /* ---------- state ---------- */
    let G = null, SV = null;
    const loadSV = () => { try { const s = JSON.parse(localStorage.getItem(SVK) || 'null'); if (s && s.v === 1) return s; } catch (_) {} return null; };
    const save = () => { if (!G) return; SV = { v: 1, cp: G.cp, cogs: G.cogs, own: G.own.slice(), ammo: G.ammo.slice(), xp: G.xp.slice(), gg: G.gg.slice(), rift: G.rift.done ? 1 : 0, arena: G.arena.done ? 1 : 0, ng: G.ng, beat: G.beat, tm: G.tm, bestT: G.bestT || 0, wi: G.wi };
      try { localStorage.setItem(SVK, JSON.stringify(SV)); } catch (_) {} };
    SV = loadSV();

    const newGame = (s, ng) => {
      G = { mode: 'play', t: 0, tm: 0, cp: 0, cogs: 0, own: [1, 0, 0, 0], ammo: [WPN[0].ammo, 0, 0, 0], xp: [0, 0, 0, 0], gg: [0, 0, 0], ng: ng || 0, beat: 0, wi: 0, bestT: 0,
        P: null, cam: { yaw: 0, pitch: 0.34, dist: 6.6, tx: 0, ty: 1.3, tz: 0, idle: 0 }, E: [], shots: [], eshots: [], cogsL: [], pick: [], parts: [], fx: [], crates: [], hint: null, hintT: 0, seen: {},
        rift: { done: false, t: -1 }, arena: { done: false, wave: -1, t: 0, on: false }, lift: { y: -40 }, lasers: LASERS.map(l => Object.assign({}, l)), laserFrz: 0, pulse: 0, pulseFx: -1,
        boss: null, riftS: [], platS: [{ x0: 0, x1: 0, z0: 0, z1: 0, top: -40, bot: -41, dx: 0, dy: 0, dz: 0 }, { x0: 0, x1: 0, z0: 0, z1: 0, top: -40, bot: -41, dx: 0, dy: 0, dz: 0 }], toasts: [], banner: null, shake: 0, hurtT: 0, cogTick: 0, lockT: null, slow: 1, qs: false, shop: -1, shopSel: 0, win: null, combo: 0, comboT: 0, lastCog: 0, vendorNear: -1, gotCogs: 0 };
      if (s) { Object.assign(G, { cp: s.cp || 0, cogs: s.cogs || 0, own: s.own || G.own, ammo: s.ammo || G.ammo, xp: s.xp || G.xp, gg: s.gg || G.gg, ng: s.ng || 0, beat: s.beat || 0, tm: s.tm || 0, bestT: s.bestT || 0, wi: s.wi || 0 });
        if (s.rift) G.rift.done = true; if (s.arena) { G.arena.done = true; G.lift.y = 1.2; } }
      if (ng) { G.cp = 0; G.rift.done = false; G.arena.done = false; G.lift.y = -40; G.tm = 0; }
      if (!G.own[G.wi]) G.wi = 0;
      G.P = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, ground: true, plat: null, jumps: 0, coyote: 0, glide: false, hp: 8, max: 8, inv: 0, dead: 0, ham: 0, hamN: 0, hamCD: 0, slam: false, fireCD: 0, aimT: 0, grind: null, grindCD: 0, pad: false, run: 0, land: 0, muzzle: 0, airT: 0 };
      spawnAll(); respawn(true);
    };

    const ENEMY = {
      scr: { hp: 32, r: 0.7, h: 1.5, sp: 4.6, cogs: 40 },
      buz: { hp: 24, r: 0.65, h: 0.9, sp: 4, cogs: 50 },
      bru: { hp: 150, r: 1.15, h: 2.7, sp: 2.6, cogs: 220 },
      tur: { hp: 70, r: 1.0, h: 1.4, sp: 0, cogs: 120 }
    };
    const mkE = (k, x, z, home, extra) => { const D = ENEMY[k], hm = G.ng ? 1.6 : 1; const e = Object.assign({ k, x, z, y: home.top, vx: 0, vz: 0, yaw: rr(0, TA), hp: D.hp * hm, max: D.hp * hm, r: D.r, h: D.h, home, t: rr(0, 3), cd: rr(1, 2.5), frz: 0, hitT: 0, alive: true, atk: 0, spawnT: 0.6 }, extra); G.E.push(e); return e; };
    const spawnAll = () => { G.E = []; G.crates = []; G.cogsL = []; G.pick = []; seed = 2024;
      const H = HOME; mkE('scr', 5, 8, H.A); mkE('scr', -5, 9, H.A);
      mkE('scr', -4, 44, H.B); mkE('scr', 4, 46, H.B); mkE('scr', 0, 39, H.B); mkE('buz', 3, 48, H.B);
      mkE('buz', 36, 190, H.D); mkE('buz', 45, 191, H.D);
      mkE('scr', 35, 241, H.E); mkE('scr', 45, 241, H.E); mkE('buz', 40, 248, H.E); mkE('buz', 34, 236, H.E); mkE('bru', 40, 243, H.E);
      mkE('tur', 31, 248, H.T31); mkE('tur', 49, 248, H.T49);
      const C = (k, x, z, y) => { G.crates.push({ k, x, z, y: y || 0, alive: true }); };
      [[3, 3], [4.2, 3], [3.6, 3, 1], [-4, 2], [-3, 5.5], [9, 6], [10, 5], [-11, 2], [-11, 3.2], [2, 11], [-2, 11.5], [6, -8], [-7.6, -10.2], [-7.6, -10.2, 1]].forEach(c => C('cog', c[0], c[1], c[2]));
      C('ammo', 9, -6); C('hp', -12, -3);
      [[-6, 40], [-7, 41.2], [6, 38], [7, 39], [6.5, 38.4, 1], [-3, 49], [3, 49], [0, 33]].forEach(c => C('cog', c[0], c[1], c[2])); C('boom', -5, 46); C('ammo', 8, 44);
      [[-10, 88], [-10, 89.2], [-10, 88.6, 1], [10, 84], [11, 85], [-6, 100], [6, 101], [0, 80]].forEach(c => C('cog', c[0], c[1], c[2])); C('ammo', -9, 95); C('hp', 9, 92); C('boom', 4, 86); C('boom', -4, 92);
      C('cog', 17, 124.5, 4.4); C('ammo', 4.5, 113.5, 2.6);
      [[34, 182], [35, 183], [46, 190], [44, 179], [36, 193], [38, 178]].forEach(c => C('cog', c[0], c[1], c[2])); C('ammo', 35, 179); C('hp', 46, 179);
      [[33, 240], [33, 241.2], [47, 240], [47, 241.2], [47, 240.6, 1], [36, 236], [44, 236], [38, 252], [42, 252]].forEach(c => C('cog', c[0], c[1], c[2])); C('boom', 40, 238); C('ammo', 31, 244); C('hp', 49, 244); C('ammo', 36, 300); C('ammo', 44, 300); C('hp', 26, 304); C('hp', 54, 304);
      for (let s = 4; s < RAIL.len - 3; s += 2.4) { if (ZAPS.some(z => Math.abs(z - s) < 2.4)) continue; const q = railAt(s); G.cogsL.push({ x: q.p[0], y: q.p[1] + 1.0, z: q.p[2], vx: 0, vy: 0, vz: 0, v: 5, t: 9, fixed: true, spin: s }); }
      G.boss = null;
    };

    /* ---------- colliders this frame ---------- */
    let DYN = [];
    const solids = () => {
      DYN = [];
      G.crates.forEach(c => { if (c.alive) { c.s = c.s || { x0: 0, x1: 0, z0: 0, z1: 0, top: 0, bot: 0, crate: c }; const s = c.s; s.x0 = c.x - 0.5; s.x1 = c.x + 0.5; s.z0 = c.z - 0.5; s.z1 = c.z + 0.5; s.bot = c.y + 0; s.top = c.y + 1; DYN.push(s); } });
      if (G.rift.done || G.rift.t >= 1) for (let i = 0; i < 5; i++) { const z0 = 53.5 + i * 4.6; DYN.push(G.riftS[i] || (G.riftS[i] = { x0: -2.2, x1: 2.2, z0, z1: z0 + 4.6, top: 0, bot: -0.7 })); }
      DYN.push(G.platS[0]); DYN.push(G.platS[1]);
      if (G.boss && G.boss.alive) DYN.push(G.boss.s);
      return DYN;
    };
    const ALLS = () => SOL.concat(DYN);
    const inFoot = (s, x, z, m) => s.c ? Math.hypot(x - s.x, z - s.z) < s.r + m : x > s.x0 - m && x < s.x1 + m && z > s.z0 - m && z < s.z1 + m;
    const groundAt = (x, z, yMax, list) => { let best = -1e9, bs = null; for (const s of list || ALLS()) { if (s.top > yMax + 0.05) continue; if (s.top > best && inFoot(s, x, z, 0)) { best = s.top; bs = s; } } return bs ? best : null; };
    const pointSolid = (x, y, z, list) => { for (const s of list) if (y < s.top && y > s.bot && inFoot(s, x, z, 0)) return s; return null; };

    /* move a cylinder body (feet at y) through the world */
    const collide = (e, rad, hgt, dt, list) => {
      e.x += e.vx * dt; e.z += e.vz * dt;
      for (const s of list) { if (s.top <= e.y + 0.45 || s.bot >= e.y + hgt) continue;
        if (s.c) { const dx = e.x - s.x, dz = e.z - s.z, d = Math.hypot(dx, dz), R = s.r + rad; if (d < R) { if (s.isl) continue; const k = d > 1e-4 ? (R - d) / d : 0; if (k) { e.x += dx * k; e.z += dz * k; } else e.x += R; } }
        else { const px = cl(e.x, s.x0, s.x1), pz = cl(e.z, s.z0, s.z1), dx = e.x - px, dz = e.z - pz, d = Math.hypot(dx, dz);
          if (d < rad) { if (d > 1e-4) { e.x += dx / d * (rad - d); e.z += dz / d * (rad - d); } else { const l = e.x - s.x0, r = s.x1 - e.x, b = e.z - s.z0, f = s.z1 - e.z, mn = Math.min(l, r, b, f); if (mn === l) e.x = s.x0 - rad; else if (mn === r) e.x = s.x1 + rad; else if (mn === b) e.z = s.z0 - rad; else e.z = s.z1 + rad; } } } }
      const ny = e.y + e.vy * dt, snap = e.ground ? 0.5 : 0; let best = -1e9, bs = null;
      if (e.vy <= 0.01) for (const s of list) { if (s.top > e.y + 0.46 || s.top < Math.min(ny, e.y - snap) - 0.001) continue; if (s.top > best && inFoot(s, e.x, e.z, rad * 0.45)) { best = s.top; bs = s; } }
      if (bs) { e.y = best; e.vy = 0; e.ground = true; e.plat = bs; }
      else { if (e.vy > 0) for (const s of list) { if (s.bot >= e.y + hgt - 0.01 && s.bot < ny + hgt && inFoot(s, e.x, e.z, 0)) { e.vy = 0; break; } } e.y = e.y + e.vy * dt; e.ground = false; e.plat = null; }
    };

    /* ---------- fx helpers ---------- */
    const part = (x, y, z, n, col, sp, life, sz, o) => { o = o || {}; for (let i = 0; i < n; i++) { if (G.parts.length > 420) G.parts.shift(); const a = rnd() * TA, b = rr(-0.3, 1), s = rr(0.3, 1) * sp;
      G.parts.push({ x, y, z, vx: Math.cos(a) * s * Math.cos(b), vy: Math.sin(b) * s + (o.up || 0), vz: Math.sin(a) * s * Math.cos(b), life: rr(0.5, 1) * life, max: life, s: rr(0.6, 1.1) * sz, col: HX(col), g: o.g == null ? 14 : o.g, glow: o.glow !== false, spin: rr(0, 6) }); } };
    const boomFx = (x, y, z, r, col) => { part(x, y, z, 26, col || '#ffb43d', r * 5, 0.7, 0.32, { up: 3 }); part(x, y, z, 12, '#ffffff', r * 3, 0.4, 0.22, { up: 2 }); part(x, y, z, 10, '#4a4048', r * 2.5, 1.1, 0.4, { glow: false, g: -2, up: 1 }); G.fx.push({ k: 'ball', x, y, z, r, t: 0, max: 0.35, col: HX(col || '#ffb43d') }); G.shake = Math.max(G.shake, 0.4); };
    const toast = (s, col) => { G.toasts.push({ s, col: col || '#ffffff', t: 0 }); if (G.toasts.length > 4) G.toasts.shift(); };
    const banner = (s, sub, col) => { G.banner = { s, sub, col: col || '#ffd24a', t: 0 }; };

    /* ---------- sound: every effect is made here so the game has its own voice ---------- */
    let NB = null, sN = 0, sT = 0;
    const snd = (k, v) => { try { if (!soundOn || !ac || ac.state !== 'running') return; const now = ac.currentTime; if (now - sT > 0.05) { sT = now; sN = 0; } if (sN > 6) return; sN++;
      v = v == null ? 1 : v; const t = now, out = ac.destination;
      if (!NB) { const len = ac.sampleRate * 0.8 | 0; NB = ac.createBuffer(1, len, ac.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; }
      const nz = (f0, f1, dur, vol, type, q) => { const s = ac.createBufferSource(); s.buffer = NB; const fl = ac.createBiquadFilter(); fl.type = type || 'lowpass'; fl.Q.value = q || 1; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); const g = ac.createGain(); g.gain.setValueAtTime(vol * 0.3 * v, t); g.gain.exponentialRampToValueAtTime(0.0005, t + dur); s.connect(fl); fl.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.02); };
      const tn = (t0, f0, f1, dur, vol, type) => { const o = ac.createOscillator(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur); const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vol * 0.3 * v, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.0005, t0 + dur); o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + dur + 0.02); };
      switch (k) {
        case 'rivet': tn(t, 1500, 380, 0.07, 0.35, 'square'); nz(4000, 900, 0.05, 0.4, 'highpass'); break;
        case 'fizz': tn(t, 220, 90, 0.18, 0.5, 'triangle'); nz(1800, 400, 0.22, 0.5, 'bandpass', 3); break;
        case 'pause': tn(t, 900, 1800, 0.15, 0.3, 'sine'); tn(t + 0.05, 1350, 2700, 0.15, 0.2, 'sine'); break;
        case 'storm': nz(600, 200, 0.4, 0.5); tn(t, 120, 60, 0.4, 0.4, 'sawtooth'); break;
        case 'zap': nz(5000, 2000, 0.12, 0.45, 'highpass'); tn(t, 2400, 600, 0.1, 0.18, 'square'); break;
        case 'boom': nz(900, 60, 0.7, 1.2); tn(t, 120, 35, 0.6, 0.6, 'sine'); break;
        case 'freeze': tn(t, 2200, 700, 0.5, 0.25, 'triangle'); nz(6000, 3000, 0.35, 0.25, 'highpass'); break;
        case 'swing': nz(500, 2400, 0.12, 0.35, 'bandpass', 2); break;
        case 'clank': tn(t, 900, 840, 0.12, 0.35, 'triangle'); tn(t, 1430, 1300, 0.09, 0.2, 'square'); nz(3000, 1000, 0.06, 0.3); break;
        case 'crate': nz(1400, 200, 0.25, 0.8); tn(t, 260, 120, 0.12, 0.35, 'square'); break;
        case 'cog': { const f = 1500 + Math.min(1200, G.combo * 25); tn(t, f, f * 1.02, 0.07, 0.13, 'square'); tn(t + 0.03, f * 1.5, f * 1.5, 0.06, 0.08, 'triangle'); break; }
        case 'jump': tn(t, 300, 620, 0.12, 0.25, 'triangle'); break;
        case 'djump': tn(t, 500, 1000, 0.12, 0.22, 'triangle'); nz(2000, 4000, 0.1, 0.15, 'bandpass'); break;
        case 'land': nz(400, 80, 0.1, 0.4); break;
        case 'hurt': tn(t, 500, 160, 0.25, 0.45, 'sawtooth'); nz(1500, 300, 0.2, 0.4); break;
        case 'edie': nz(2500, 100, 0.45, 0.8); tn(t, 600, 60, 0.35, 0.35, 'square'); tn(t + 0.05, 900, 90, 0.25, 0.2, 'square'); break;
        case 'pulse': tn(t, 1800, 120, 0.7, 0.35, 'sine'); tn(t, 900, 60, 0.7, 0.25, 'triangle'); tn(t + 0.12, 2200, 300, 0.5, 0.15, 'sine'); break;
        case 'rewind': for (let i = 0; i < 10; i++) tn(t + i * 0.12, 1600 - i * 100, 1300 - i * 100, 0.1, 0.16, 'triangle'); break;
        case 'grind': nz(3000, 2400, 0.12, 0.12, 'bandpass', 6); break;
        case 'level': [523, 659, 784, 1046, 1318].forEach((f, i) => tn(t + i * 0.07, f, f, 0.18, 0.25, 'square')); break;
        case 'buy': [784, 1046, 1568].forEach((f, i) => tn(t + i * 0.06, f, f, 0.12, 0.25, 'triangle')); break;
        case 'nope': tn(t, 220, 180, 0.18, 0.3, 'square'); break;
        case 'cp': [660, 990, 1320].forEach((f, i) => tn(t + i * 0.08, f, f, 0.2, 0.2, 'sine')); break;
        case 'gold': [784, 988, 1175, 1568, 1976].forEach((f, i) => tn(t + i * 0.09, f, f * 1.01, 0.3, 0.25, 'triangle')); break;
        case 'roar': tn(t, 110, 55, 1.2, 0.6, 'sawtooth'); nz(400, 80, 1.2, 0.8); break;
        case 'laser': tn(t, 200, 2000, 0.5, 0.2, 'sawtooth'); break;
        case 'pad': tn(t, 200, 1400, 0.4, 0.35, 'triangle'); nz(800, 4000, 0.35, 0.3, 'bandpass'); break;
        case 'heal': tn(t, 600, 1200, 0.2, 0.25, 'sine'); break;
        case 'click': tn(t, 800, 1000, 0.04, 0.2, 'square'); break;
        case 'eshot': tn(t, 700, 300, 0.15, 0.2, 'square'); break;
        case 'win': [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tn(t + i * 0.13, f, f, 0.3, 0.3, 'square')); break;
        case 'down': tn(t, 600, 80, 1.0, 0.4, 'triangle'); break;
      } } catch (_) {} };

    /* ---------- respawn / checkpoints ---------- */
    const respawn = (first) => { const P = G.P, c = CPS[G.cp]; Object.assign(P, { x: c[0], y: c[1] + 0.05, z: c[2], vx: 0, vy: 0, vz: 0, yaw: c[3], hp: P.max, inv: 1.5, dead: 0, grind: null, pad: false, slam: false, glide: false, jumps: 0, ground: false });
      G.cam.yaw = c[3]; G.cam.tx = P.x; G.cam.ty = P.y + 1.3; G.cam.tz = P.z; G.eshots = []; G.shots = [];
      if (!G.arena.done) { G.E = G.E.filter(e => !e.wave); G.arena.wave = -1; G.arena.on = false; }
      if (G.boss && G.boss.alive) { G.boss = null; G.E = G.E.filter(e => !e.bossAdd); }
      if (!first) toast('Back at the checkpoint', '#9fe8ff'); };

    const hurtP = (n, sx, sz, kb) => { const P = G.P; if (P.inv > 0 || P.dead > 0 || G.mode !== 'play') return; n = n * (G.ng ? 1.5 : 1); P.hp -= n; P.inv = 1.1; G.hurtT = 0.5; G.shake = Math.max(G.shake, 0.5); snd('hurt');
      if (sx != null && !P.grind) { const dx = P.x - sx, dz = P.z - sz, d = Math.hypot(dx, dz) || 1; P.vx = dx / d * (kb || 7); P.vz = dz / d * (kb || 7); P.vy = 6; P.ground = false; }
      if (P.hp <= 0) { P.hp = 0; P.dead = 2.2; P.grind = null; snd('down'); banner('PIP IS DOWN', 'Tock is rewinding you to the checkpoint...', '#ff7a5a'); } };

    /* ---------- enemies ---------- */
    const dropCogs = (x, y, z, total) => { total = Math.round(total * (G.ng ? 2 : 1)); let n = Math.min(14, Math.max(2, Math.round(total / 8))); const each = Math.max(1, Math.floor(total / n)); let left = total;
      for (let i = 0; i < n; i++) { const v = i === n - 1 ? left : each; left -= v; const a = rnd() * TA, s = rr(2, 5); G.cogsL.push({ x, y: y + 0.6, z, vx: Math.cos(a) * s, vy: rr(5, 9), vz: Math.sin(a) * s, v, t: 0, spin: rnd() * 6 }); } };
    const killE = (e) => { e.alive = false; snd('edie'); boomFx(e.x, e.y + e.h * 0.5, e.z, e.k === 'bru' ? 1.4 : 0.9, '#ffb43d'); part(e.x, e.y + e.h * 0.5, e.z, 10, '#5a5f6e', 7, 1.2, 0.25, { glow: false, g: 20 });
      dropCogs(e.x, e.y + e.h * 0.4, e.z, ENEMY[e.k].cogs); if (rnd() < 0.22) G.pick.push({ k: rnd() < 0.5 ? 'hp' : 'ammo', x: e.x, y: e.y + 0.6, z: e.z, vy: 6, t: 0 }); };
    const dmgE = (e, n, wi, kx, kz) => { if (!e.alive || e.spawnT > 0) return; if (e.frz > 0) n *= 1.5; e.hp -= n; e.hitT = 0.12; if (wi >= 0) addXP(wi, n);
      if (e.k !== 'tur' && kx != null) { e.vx += kx * (e.k === 'bru' ? 0.3 : 1); e.vz += kz * (e.k === 'bru' ? 0.3 : 1); }
      if (e.hp <= 0) killE(e); };
    const addXP = (wi, n) => { const before = lvlOf(wi); G.xp[wi] = (G.xp[wi] || 0) + n; const after = lvlOf(wi); if (after > before) { snd('level'); banner(WPN[wi].name.toUpperCase() + ' V' + (after + 1), 'More damage and more ammo!', WPN[wi].col); G.ammo[wi] = maxAmmo(wi); } };
    const clampHome = (e) => { const h = e.home; if (h.c) { const dx = e.x - h.x, dz = e.z - h.z, d = Math.hypot(dx, dz), R = Math.max(0.5, h.r - e.r - 0.4); if (d > R) { e.x = h.x + dx / d * R; e.z = h.z + dz / d * R; } } else { e.x = cl(e.x, h.x0 + e.r, h.x1 - e.r); e.z = cl(e.z, h.z0 + e.r, h.z1 - e.r); } };
    const stepE = (e, dt) => {
      const P = G.P; e.t += dt; e.hitT = Math.max(0, e.hitT - dt); if (e.spawnT > 0) { e.spawnT -= dt; return; }
      if (e.frz > 0) { e.frz -= dt; e.vx *= 0.8; e.vz *= 0.8; return; }
      const dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz), dy = P.y - e.home.top, alert = d < (e.wave || e.bossAdd ? 60 : 19) && Math.abs(dy) < 6 && P.dead <= 0;
      const face = (a, k) => { e.yaw += wrapA(a - e.yaw) * Math.min(1, dt * k); };
      const ta = Math.atan2(dx, dz); let mx = 0, mz = 0;
      if (e.k === 'scr') { if (alert) { face(ta, 8); if (e.atk > 0) { e.atk -= dt; if (e.atk <= 0) { if (d < 2.1 && Math.abs(P.y - e.y) < 1.4) hurtP(1, e.x, e.z, 8); snd('swing', 0.6); e.cd = 1.1; } } else if (d < 1.7 && e.cd <= 0) { e.atk = 0.45; } else if (d > 1.3) { mx = dx / d; mz = dz / d; } }
        else { if (Math.sin(e.t * 0.7) > 0.3) { mx = Math.sin(e.yaw); mz = Math.cos(e.yaw); } face(e.yaw + Math.sin(e.t * 0.5) * 0.5, 1); } }
      else if (e.k === 'bru') { if (alert) { face(ta, 3); if (d > 3) { mx = dx / d; mz = dz / d; }
          if (e.cd <= 0) { e.cd = 2.6; const mzx = e.x + Math.sin(e.yaw) * 0.9, mzz = e.z + Math.cos(e.yaw) * 0.9; for (let k = -1; k <= 1; k++) { const a = ta + k * 0.28, sp = 13; G.eshots.push({ x: mzx, y: e.y + 1.5, z: mzz, vx: Math.sin(a) * sp, vy: (P.y + 0.9 - e.y - 1.5) / (d / sp + 0.01), vz: Math.cos(a) * sp, life: 4, r: 0.32, dmg: 1, col: '#ff8a2e' }); } snd('eshot'); }
          if (d < 2.6 && e.cd < 1.6 && e.cd > 1.5) { G.fx.push({ k: 'wave', x: e.x, z: e.z, y: e.y, r: 0, t: 0, max: 0.6, col: HX('#c48bff') }); if (P.ground && d < 3.4) hurtP(1, e.x, e.z, 10); } } }
      else if (e.k === 'buz') { const want = 9; e.yaw = ta; if (alert) { if (d > want + 2) { mx = dx / d; mz = dz / d; } else if (d < want - 2) { mx = -dx / d; mz = -dz / d; } mx += Math.cos(ta) * Math.sin(e.t * 0.9) * 0.6; mz -= Math.sin(ta) * Math.sin(e.t * 0.9) * 0.6;
          if (e.cd <= 0) { e.cd = rr(1.7, 2.5); const by = e.y + 3.2, sp = 14, tdy = P.y + 0.9 - by, tl = Math.hypot(dx, tdy, dz) || 1; G.eshots.push({ x: e.x, y: by - 0.3, z: e.z, vx: dx / tl * sp, vy: tdy / tl * sp, vz: dz / tl * sp, life: 4, r: 0.28, dmg: 1, col: '#ff4a4a' }); snd('eshot'); } } }
      else if (e.k === 'tur') { if (d < 32 && P.dead <= 0) { face(ta, 4); if (e.cd <= 0) { e.cd = 1.35; const by = e.y + 1.35, sp = 16, tdy = P.y + 0.9 - by, tl = Math.hypot(dx, tdy, dz) || 1; G.eshots.push({ x: e.x + Math.sin(e.yaw) * 1.4, y: by, z: e.z + Math.cos(e.yaw) * 1.4, vx: dx / tl * sp, vy: tdy / tl * sp, vz: dz / tl * sp, life: 4, r: 0.28, dmg: 1, col: '#ffb43d' }); snd('eshot', 0.7); } } }
      e.cd -= dt;
      const sp = ENEMY[e.k].sp; e.vx += (mx * sp - e.vx) * Math.min(1, dt * 6); e.vz += (mz * sp - e.vz) * Math.min(1, dt * 6);
      for (const o of G.E) { if (o === e || !o.alive) continue; const ox = e.x - o.x, oz = e.z - o.z, od = Math.hypot(ox, oz), R = e.r + o.r; if (od < R && od > 1e-3) { e.x += ox / od * (R - od) * 0.5; e.z += oz / od * (R - od) * 0.5; } }
      if (e.k !== 'tur') { e.x += e.vx * dt; e.z += e.vz * dt; clampHome(e); }
      e.y = e.home.top;
    };

    /* ---------- player shooting ---------- */
    const targets = () => { const L = []; G.E.forEach(e => { if (e.alive && e.spawnT <= 0) L.push({ x: e.x, y: e.y + (e.k === 'buz' ? 3.2 : e.h * 0.55), z: e.z, e }); }); const B = G.boss; if (B && B.alive && B.on) L.push({ x: B.x + Math.sin(B.yaw) * 2.4, y: 3.0, z: B.z + Math.cos(B.yaw) * 2.4, boss: true }); return L; };
    const pickTarget = () => { const P = G.P, cy = G.cam.yaw; let best = null, bs = 1e9; for (const T of targets()) { const dx = T.x - P.x, dz = T.z - P.z, dy = T.y - P.y, d = Math.hypot(dx, dz); if (d > 30 || Math.abs(dy) > 12) continue;
      const da = Math.abs(wrapA(Math.atan2(dx, dz) - cy)); if (da > 0.85 && d > 4) continue; const sc = d * (1 + da * 1.5); if (sc < bs) { bs = sc; best = T; } } return best; };
    const muzzle = () => { const P = G.P, s = Math.sin(P.yaw), c = Math.cos(P.yaw); return [P.x + s * 0.6 - c * 0.32, P.y + 1.0, P.z + c * 0.6 + s * 0.32]; };
    const fire = () => { const P = G.P; if (!WPN[G.wi] || !G.own[G.wi]) G.wi = 0; const wi = G.wi, W = WPN[wi]; if (P.fireCD > 0 || P.dead > 0) return; if (G.ammo[wi] <= 0) { P.fireCD = 0.3; snd('nope'); toast('Out of ammo! Smash blue crates or visit a vendor', '#ff9a8a'); if (wi !== 0 && G.ammo[0] > 0) G.wi = 0; return; }
      G.ammo[wi]--; P.fireCD = 1 / W.rate; P.aimT = 0.6; P.muzzle = 0.06; const T = G.lockT, m = muzzle(), lv = lvlOf(wi);
      let dir; if (T) { dir = [T.x - m[0], T.y - m[1], T.z - m[2]]; } else { dir = [Math.sin(G.cam.yaw), -Math.sin(G.cam.pitch - 0.34) * 0.5, Math.cos(G.cam.yaw)]; }
      const dl = Math.hypot(...dir) || 1; dir = dir.map(v => v / dl); P.yaw = Math.atan2(dir[0], dir[2]);
      if (W.id === 'rivet') { const j = 0.02; G.shots.push({ k: 'b', x: m[0], y: m[1], z: m[2], vx: (dir[0] + rr(-j, j)) * W.spd, vy: (dir[1] + rr(-j, j)) * W.spd, vz: (dir[2] + rr(-j, j)) * W.spd, life: 0.9, dmg: W.dmg[lv], wi }); snd('rivet', 0.8); }
      else if (W.id === 'fizz' || W.id === 'pause') { let hd = 14; if (T) hd = Math.hypot(T.x - m[0], T.z - m[2]); const tt = cl(hd / W.spd, 0.25, 1.2), gg = 20, hx = dir[0], hz = dir[2], hl = Math.hypot(hx, hz) || 1, tY = T ? T.y : m[1] - 1;
        G.shots.push({ k: W.id === 'fizz' ? 'l' : 'f', x: m[0], y: m[1], z: m[2], vx: hx / hl * hd / tt, vy: (tY - m[1]) / tt + 0.5 * gg * tt, vz: hz / hl * hd / tt, life: 3, dmg: W.dmg[lv], wi, g: gg, lv }); snd(W.id); }
      else if (W.id === 'storm') { const tx = T ? T.x : m[0] + dir[0] * 12, tz = T ? T.z : m[2] + dir[2] * 12; G.shots.push({ k: 's', x: m[0], y: m[1], z: m[2], tx, tz, ty: (T ? T.y : P.y) + 2.2, life: W.life[lv] + 1, dmg: W.dmg[lv], wi, zap: 0.3, cloud: false, lv }); snd('storm'); }
    };
    const segSph = (ax, ay, az, bx, by, bz, cx, cy, cz, r) => { const vx = bx - ax, vy = by - ay, vz = bz - az, l2 = vx * vx + vy * vy + vz * vz || 1e-6; const t = cl(((cx - ax) * vx + (cy - ay) * vy + (cz - az) * vz) / l2, 0, 1); const px = ax + vx * t - cx, py = ay + vy * t - cy, pz = az + vz * t - cz; return px * px + py * py + pz * pz < r * r; };
    const hitBoss = (n, wi) => { const B = G.boss; if (!B || !B.alive || !B.on) return; if (B.shield) { B.shT = 0.15; snd('clank', 0.5); return; } if (B.frz > 0) n *= 1.5; B.hp -= n; B.hitT = 0.1; if (wi >= 0) addXP(wi, n * 0.5); if (B.hp <= 0) bossDie(); };
    const splash = (x, y, z, r, dmg, wi) => { G.E.forEach(e => { if (!e.alive) return; const ey = e.y + (e.k === 'buz' ? 3.2 : e.h * 0.5), d = Math.hypot(e.x - x, ey - y, e.z - z); if (d < r + e.r) { const k = 1 - d / (r + e.r) * 0.5, dx = e.x - x, dz = e.z - z, dl = Math.hypot(dx, dz) || 1; dmgE(e, dmg * k, wi, dx / dl * 6, dz / dl * 6); } });
      G.crates.forEach(c => { if (c.alive && Math.hypot(c.x - x, c.y + 0.5 - y, c.z - z) < r + 0.5) breakCrate(c); }); const B = G.boss; if (B && B.alive && B.on && Math.hypot(B.x - x, B.z - z) < r + 3.5) hitBoss(dmg, wi); };
    const freezeAt = (x, y, z, r, dur, dmg, wi) => { G.E.forEach(e => { if (e.alive && Math.hypot(e.x - x, e.y + 0.6 - y, e.z - z) < r + e.r + (e.k === 'buz' ? 2.4 : 0)) { e.frz = Math.max(e.frz, dur); dmgE(e, dmg, wi); } }); G.fx.push({ k: 'bubble', x, y, z, r, t: 0, max: 0.6 + dur * 0.25, col: HX('#7ae8ff') }); snd('freeze');
      const B = G.boss; if (B && B.alive && B.on && !B.shield && Math.hypot(B.x - x, B.z - z) < r + 3) { B.frz = Math.max(B.frz, dur * 0.4); hitBoss(dmg, wi); } };
    const stepShots = (dt, list) => {
      for (const s of G.shots) { s.life -= dt; const ox = s.x, oy = s.y, oz = s.z;
        if (s.k === 's') { if (!s.cloud) { const dx = s.tx - s.x, dz = s.tz - s.z, dy = s.ty - s.y, d = Math.hypot(dx, dy, dz); if (d < 0.6) s.cloud = true; else { const v = Math.min(d, WPN[3].spd * dt); s.x += dx / d * v; s.y += dy / d * v; s.z += dz / d * v; } continue; }
          let nb = null, nd = 7; G.E.forEach(e => { if (!e.alive || e.spawnT > 0) return; const ey = e.y + (e.k === 'buz' ? 3.2 : e.h * 0.5), d = Math.hypot(e.x - s.x, ey - s.y, e.z - s.z); if (d < nd) { nd = d; nb = e; } });
          const B = G.boss; let bossT = B && B.alive && B.on && Math.hypot(B.x - s.x, B.z - s.z) < 8;
          if (nb) { const dx = nb.x - s.x, dz = nb.z - s.z, dl = Math.hypot(dx, dz); if (dl > 1.5) { s.x += dx / dl * 3 * dt; s.z += dz / dl * 3 * dt; } }
          s.zap -= dt; if (s.zap <= 0 && (nb || bossT)) { s.zap = 0.32; if (nb) { const ey = nb.y + (nb.k === 'buz' ? 3.2 : nb.h * 0.5); G.fx.push({ k: 'bolt', a: [s.x, s.y - 0.3, s.z], b: [nb.x, ey, nb.z], t: 0, max: 0.14, seed: rnd() * 1000 }); dmgE(nb, s.dmg, s.wi); } else { G.fx.push({ k: 'bolt', a: [s.x, s.y - 0.3, s.z], b: [B.x, 3, B.z], t: 0, max: 0.14, seed: rnd() * 1000 }); hitBoss(s.dmg, s.wi); } snd('zap', 0.6); }
          continue; }
        if (s.g) s.vy -= s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
        let hit = false;
        for (const e of G.E) { if (!e.alive || e.spawnT > 0) continue; const ey = e.y + (e.k === 'buz' ? 3.2 : e.h * 0.5); if (segSph(ox, oy, oz, s.x, s.y, s.z, e.x, ey, e.z, e.r + (e.k === 'bru' ? 0.6 : 0.25))) { hit = true; if (s.k === 'b') { dmgE(e, s.dmg, s.wi, s.vx * 0.04, s.vz * 0.04); part(s.x, s.y, s.z, 4, '#ffe08a', 4, 0.25, 0.1); snd('clank', 0.35); } break; } }
        const B = G.boss; if (!hit && B && B.alive && B.on && segSph(ox, oy, oz, s.x, s.y, s.z, B.x, 3, B.z, 3.4)) { hit = true; if (s.k === 'b') { hitBoss(s.dmg, s.wi); part(s.x, s.y, s.z, 4, B.shield ? '#7ae8ff' : '#ffe08a', 4, 0.25, 0.1); } }
        if (!hit) for (const c of G.crates) { if (c.alive && segSph(ox, oy, oz, s.x, s.y, s.z, c.x, c.y + 0.5, c.z, 0.7)) { hit = true; if (s.k === 'b') breakCrate(c); break; } }
        if (!hit && (pointSolid(s.x, s.y, s.z, list) || s.y < -40)) { hit = true; if (s.k === 'b') part(s.x, s.y, s.z, 3, '#ffe08a', 3, 0.2, 0.1); }
        if (hit || s.life <= 0) { s.life = -1; if (s.k === 'l') { const r = WPN[1].splash[s.lv]; boomFx(s.x, s.y, s.z, r * 0.5, '#8aff6a'); part(s.x, s.y, s.z, 14, '#d6ffb0', 8, 0.6, 0.2, { up: 4 }); splash(s.x, s.y, s.z, r, s.dmg, s.wi); snd('boom', 0.8); }
          else if (s.k === 'f') { const W = WPN[2]; freezeAt(s.x, s.y, s.z, W.rad[s.lv], W.dur[s.lv], s.dmg, s.wi); } } }
      G.shots = G.shots.filter(s => s.life > 0);
      const P = G.P; for (const s of G.eshots) { s.life -= dt; const ox = s.x, oy = s.y, oz = s.z; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
        if (P.dead <= 0 && segSph(ox, oy, oz, s.x, s.y, s.z, P.x, P.y + 0.8, P.z, 0.7 + s.r)) { s.life = -1; hurtP(s.dmg, ox, oz, 6); part(s.x, s.y, s.z, 8, s.col, 4, 0.3, 0.15); continue; }
        if (pointSolid(s.x, s.y, s.z, list)) { s.life = -1; part(s.x, s.y, s.z, 5, s.col, 3, 0.3, 0.12); } }
      G.eshots = G.eshots.filter(s => s.life > 0);
    };

    /* ---------- crates & pickups ---------- */
    const breakCrate = (c) => { if (!c.alive) return; c.alive = false; const col = { cog: '#d9902f', ammo: '#3d7fd9', hp: '#3fbf5a', boom: '#d93d3d' }[c.k]; part(c.x, c.y + 0.5, c.z, 14, col, 6, 0.9, 0.22, { glow: false, g: 22, up: 3 }); snd('crate');
      if (c.k === 'cog') dropCogs(c.x, c.y + 0.5, c.z, Math.round(rr(14, 24)));
      else if (c.k === 'ammo') { G.own.forEach((o, i) => { if (o) G.ammo[i] = Math.min(maxAmmo(i), G.ammo[i] + Math.ceil(maxAmmo(i) * 0.3)); }); toast('+ AMMO', '#7ab8ff'); snd('heal'); }
      else if (c.k === 'hp') { for (let i = 0; i < 2; i++) G.pick.push({ k: 'hp', x: c.x, y: c.y + 0.6, z: c.z, vy: 6, t: 0, vx: rr(-2, 2), vz: rr(-2, 2) }); }
      else if (c.k === 'boom') { setTimeout(() => { if (!G) return; boomFx(c.x, c.y + 0.5, c.z, 1.6, '#ff6a2a'); snd('boom'); G.E.forEach(e => { if (e.alive && Math.hypot(e.x - c.x, e.z - c.z) < 3.6) dmgE(e, 60, -1); }); const P = G.P; if (Math.hypot(P.x - c.x, P.y - c.y, P.z - c.z) < 2.6) hurtP(1, c.x, c.z, 9); G.crates.forEach(o => { if (o.alive && Math.hypot(o.x - c.x, o.z - c.z) < 3) breakCrate(o); }); }, 120); } };
    const stepCogs = (dt, list) => { const P = G.P, px = P.x, py = P.y + 0.9, pz = P.z;
      for (const g of G.cogsL) { g.t += dt; g.spin += dt * 5; const dx = px - g.x, dy = py - g.y, dz = pz - g.z, d = Math.hypot(dx, dy, dz);
        if (P.dead <= 0 && (g.t > 0.35 || g.fixed) && d < (g.fixed ? 2.2 : 7.5)) { const sp = 22 + (7.5 - d) * 4; g.vx = dx / d * sp; g.vy = dy / d * sp; g.vz = dz / d * sp; g.x += g.vx * dt; g.y += g.vy * dt; g.z += g.vz * dt; g.fixed = false; g.mag = true;
          if (d < 0.8) { g.got = true; G.cogs += g.v; G.gotCogs += g.v; G.combo++; G.comboT = 0.6; G.lastCog = 0.4; if (G.cogTick <= 0) { snd('cog'); G.cogTick = 0.045; } } continue; }
        if (g.fixed) continue; g.vy -= 26 * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.z += g.vz * dt; const gy = groundAt(g.x, g.z, g.y + 0.5 - g.vy * dt, list); if (gy != null && g.y < gy + 0.25) { g.y = gy + 0.25; g.vy = Math.abs(g.vy) > 3 ? -g.vy * 0.35 : 0; g.vx *= 0.6; g.vz *= 0.6; } if (g.y < -60) g.got = true; }
      G.cogsL = G.cogsL.filter(g => !g.got);
      for (const k of G.pick) { k.t += dt; if (!k.rest) { k.vy -= 20 * dt; k.y += k.vy * dt; if (k.vx) { k.x += k.vx * dt; k.z += k.vz * dt; } const gy = groundAt(k.x, k.z, k.y + 0.5, list); if (gy != null && k.y < gy + 0.4) { k.y = gy + 0.4; k.rest = true; } if (k.y < -60) k.got = true; }
        if (P.dead <= 0 && Math.hypot(px - k.x, py - k.y, pz - k.z) < 1.3 && k.t > 0.3) { if (k.k === 'hp') { if (P.hp >= P.max) continue; P.hp = Math.min(P.max, P.hp + 1); snd('heal'); } else { const wi = G.wi; G.ammo[wi] = Math.min(maxAmmo(wi), G.ammo[wi] + Math.ceil(maxAmmo(wi) * 0.2)); snd('heal'); toast('+ AMMO', '#7ab8ff'); } k.got = true; } }
      G.pick = G.pick.filter(k => !k.got);
    };

    /* ---------- hammer ---------- */
    const hammer = () => { const P = G.P; if (P.hamCD > 0 || P.dead > 0 || P.grind) return; if (!P.ground && !P.slam && P.y > -5) { P.slam = true; P.vy = -24; P.vx *= 0.3; P.vz *= 0.3; snd('swing'); return; }
      P.hamN = P.ham > 0 ? (P.hamN + 1) % 3 : 0; P.ham = 0.32; P.hamCD = 0.2; snd('swing'); const dm = (P.hamN === 2 ? 34 : 22) * (G.golden ? 2 : 1), s = Math.sin(P.yaw), c = Math.cos(P.yaw);
      if (G.lockT && Math.hypot(G.lockT.x - P.x, G.lockT.z - P.z) < 3.2) P.yaw = Math.atan2(G.lockT.x - P.x, G.lockT.z - P.z);
      let hit = false; G.E.forEach(e => { if (!e.alive) return; const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz), ey = e.y + (e.k === 'buz' ? 3.2 : 0); if (d < 2.3 + e.r && (dx * s + dz * c) / (d || 1) > -0.1 && ey - P.y < 2.2 && ey + e.h - P.y > -0.5) { dmgE(e, dm, -1, dx / (d || 1) * 7, dz / (d || 1) * 7); hit = true; } });
      G.crates.forEach(cr => { if (!cr.alive) return; const dx = cr.x - P.x, dz = cr.z - P.z, d = Math.hypot(dx, dz); if (d < 2.0 && (dx * s + dz * c) / (d || 1) > -0.2 && Math.abs(cr.y + 0.5 - (P.y + 0.8)) < 1.4) { breakCrate(cr); hit = true; } });
      const B = G.boss; if (B && B.alive && B.on && Math.hypot(B.x - P.x, B.z - P.z) < 5.6) { hitBoss(dm, -1); hit = true; }
      if (hit) { snd('clank'); G.shake = Math.max(G.shake, 0.18); const m = [P.x + s * 1.2, P.y + 0.9, P.z + c * 1.2]; part(m[0], m[1], m[2], 6, '#fff1c0', 5, 0.25, 0.12); } };
    const slamLand = () => { const P = G.P; P.slam = false; G.fx.push({ k: 'wave', x: P.x, z: P.z, y: P.y, r: 0, t: 0, max: 0.4, col: HX('#ffd24a') }); boomFx(P.x, P.y + 0.2, P.z, 0.7, '#ffd24a'); snd('boom', 0.6); const dm = 30 * (G.golden ? 2 : 1);
      G.E.forEach(e => { if (!e.alive) return; const d = Math.hypot(e.x - P.x, e.z - P.z); if (d < 3.8 + e.r && Math.abs(e.y - P.y) < 1.5) dmgE(e, dm, -1, (e.x - P.x) / (d || 1) * 9, (e.z - P.z) / (d || 1) * 9); });
      G.crates.forEach(cr => { if (cr.alive && Math.hypot(cr.x - P.x, cr.z - P.z) < 3.2 && Math.abs(cr.y - P.y) < 1.2) breakCrate(cr); }); const B = G.boss; if (B && B.alive && B.on && Math.hypot(B.x - P.x, B.z - P.z) < 6.5) hitBoss(dm, -1); };

    /* ---------- Tock's time pulse ---------- */
    const pulse = () => { const P = G.P; if (P.dead > 0) return; if (G.pulse > 0) { snd('nope'); toast('Tock is still winding up...', '#9fe8ff'); return; } G.pulse = 7; G.pulseFx = 0; snd('pulse');
      if (!G.rift.done && G.rift.t < 0 && Math.hypot(P.x - RIFT_NODE[0], P.z - RIFT_NODE[2]) < 4.2) { G.rift.t = 0; snd('rewind'); banner('TIME REWIND', 'Tock is putting the bridge back together', '#c48bff'); return; }
      let any = false; G.lasers.forEach(L => { if (Math.hypot(P.x - L.x, P.z - L.z) < 18) any = true; }); if (any) { G.laserFrz = 6; toast('Lasers frozen!', '#9fe8ff'); }
      G.E.forEach(e => { if (e.alive && Math.hypot(e.x - P.x, e.z - P.z) < 11) e.frz = Math.max(e.frz, 2.5); });
      const B = G.boss; if (B && B.alive && B.on && Math.hypot(B.x - P.x, B.z - P.z) < 26) { if (B.shield) { B.shield = false; toast('Shield down! Hit him now!', '#ffd24a'); } B.frz = Math.max(B.frz, 3.5); } };

    /* ---------- boss: Baron Grimgear ---------- */
    const startBoss = () => { const hp = 2100 * (G.ng ? 1.6 : 1); G.boss = { x: BOSSC[0], z: BOSSC[2] + 2, yaw: PI, hp, max: hp, alive: true, on: true, ph: 0, st: 'intro', t: 0, step: 0, shield: false, shT: 0, frz: 0, hitT: 0, walk: 0, marks: [], waves: [], beam: null, claw: 0, dieT: 0, s: { c: 1, x: BOSSC[0], z: BOSSC[2], r: 3.4, top: 6.5, bot: -0.5 } };
      snd('roar'); banner('BARON GRIMGEAR', 'and his walking scrap fortress', '#ff7a5a'); G.shake = 0.8; };
    const PAT = [['slam', 'missile', 'slam', 'missile'], ['slam', 'sweep', 'summon', 'missile', 'shield'], ['sweep', 'missile', 'shield', 'slam', 'sweep', 'summon', 'shield']];
    const stepBoss = (dt) => { const B = G.boss, P = G.P; if (!B) return; B.hitT = Math.max(0, B.hitT - dt); B.shT = Math.max(0, B.shT - dt);
      if (!B.alive) { B.dieT += dt; if (rnd() < dt * 8) boomFx(B.x + rr(-3, 3), rr(1, 5), B.z + rr(-3, 3), rr(0.8, 1.6), rnd() < 0.5 ? '#ff6a2a' : '#ffd24a'); if (B.dieT > 3.2 && !G.win) winGame(); return; }
      B.s.x = B.x; B.s.z = B.z; const dx = P.x - B.x, dz = P.z - B.z, d = Math.hypot(dx, dz), ta = Math.atan2(dx, dz);
      B.ph = B.hp > B.max * 0.66 ? 0 : B.hp > B.max * 0.33 ? 1 : 2;
      B.marks.forEach(m => { m.t += dt; if (m.t >= m.at && !m.done) { m.done = true; boomFx(m.x, 0.5, m.z, 1.2, '#ff6a2a'); snd('boom', 0.7); if (Math.hypot(P.x - m.x, P.z - m.z) < 2.4 && P.y < 2) hurtP(1, m.x, m.z, 9); } }); B.marks = B.marks.filter(m => m.t < m.at + 0.3);
      B.waves.forEach(w => { w.r += 10 * dt; const pd = Math.hypot(P.x - w.x, P.z - w.z); if (!w.hit && Math.abs(pd - w.r) < 0.7 && P.y < 0.7 && P.ground) { w.hit = true; hurtP(1, w.x, w.z, 8); } }); B.waves = B.waves.filter(w => w.r < 20);
      if (B.frz > 0) { B.frz -= dt; return; }
      B.yaw += wrapA(ta - B.yaw) * Math.min(1, dt * (B.st === 'sweep' ? 0 : 1.6));
      const want = d > 9 ? 1 : d < 6 ? -1 : 0; if (B.st !== 'sweep' && B.st !== 'intro') { B.x += Math.sin(B.yaw) * want * 1.6 * dt; B.z += Math.cos(B.yaw) * want * 1.6 * dt; B.walk += Math.abs(want) * dt * 3; const ox = B.x - BOSSC[0], oz = B.z - BOSSC[2], od = Math.hypot(ox, oz); if (od > 10) { B.x = BOSSC[0] + ox / od * 10; B.z = BOSSC[2] + oz / od * 10; } }
      B.t += dt;
      const next = () => { const L = PAT[B.ph]; B.step = (B.step + 1) % L.length; B.st = L[B.step]; B.t = 0; B.aim = null; };
      if (B.st === 'intro') { if (B.t > 2.2) { B.st = 'slam'; B.t = 0; B.step = 0; } }
      else if (B.st === 'shield') { if (B.t < 0.05) { B.shield = true; toast('SHIELD UP! Use Tock\'s TIME pulse to break it', '#7ae8ff'); } if (!B.shield) next(); else if (B.t > 9) { B.shield = false; next(); } }
      else if (B.st === 'slam') { if (!B.aim) B.aim = { x: P.x, z: P.z }; B.claw = Math.min(1, B.t / 0.9); if (B.t > 1.05 && !B.slammed) { B.slammed = true; const ix = B.aim.x, iz = B.aim.z; boomFx(ix, 0.4, iz, 1.1, '#ffd24a'); snd('boom'); B.waves.push({ x: ix, z: iz, r: 0.5 }); if (B.ph > 0) B.waves.push({ x: ix, z: iz, r: -3 }); if (Math.hypot(P.x - ix, P.z - iz) < 2.2 && P.y < 1.5) hurtP(2, ix, iz, 12); G.shake = 0.7; }
        if (B.t > 1.2) B.claw = Math.max(0, 1 - (B.t - 1.2) * 3); if (B.t > 2.1) { B.slammed = false; B.claw = 0; next(); } }
      else if (B.st === 'missile') { if (B.t < 0.05 && !B.fired) { B.fired = true; snd('laser'); const n = 5 + B.ph * 2; for (let i = 0; i < n; i++) { const a = rnd() * TA, rd = i === 0 ? 0 : rr(1.5, 6); B.marks.push({ x: P.x + Math.cos(a) * rd, z: P.z + Math.sin(a) * rd, t: 0, at: 1.2 + i * 0.14 }); } } if (B.t > 2.6) { B.fired = false; next(); } }
      else if (B.st === 'sweep') { if (!B.beam) B.beam = { a: B.yaw - 0.4, dir: rnd() < 0.5 ? 1 : -1 }; const bm = B.beam, live = B.t > 0.9; if (live) bm.a += bm.dir * (1.5 + B.ph * 0.25) * dt;
        if (live) { const ex = Math.sin(bm.a), ez = Math.cos(bm.a), px = P.x - B.x, pz = P.z - B.z, along = px * ex + pz * ez, perp = Math.abs(px * ez - pz * ex); if (along > 0 && along < 21 && perp < 0.55 && P.y < 0.85) hurtP(1, B.x, B.z, 7); if (rnd() < dt * 6) snd('zap', 0.3); }
        if (B.t > 0.9 + TA / (1.5 + B.ph * 0.25) * 0.9) { B.beam = null; next(); } }
      else if (B.st === 'summon') { if (B.t < 0.05 && !B.fired) { B.fired = true; snd('roar', 0.6); for (let i = 0; i < 2 + B.ph; i++) { const a = rnd() * TA, x = BOSSC[0] + Math.sin(a) * 14, z = BOSSC[2] + Math.cos(a) * 14; const e = mkE('scr', x, z, HOME.F, { bossAdd: true, spawnT: 0.8 }); part(x, 1, z, 16, '#c48bff', 5, 0.8, 0.2, { up: 3 }); } } if (B.t > 1.5) { B.fired = false; next(); } }
    };
    const bossDie = () => { const B = G.boss; B.alive = false; B.dieT = 0; B.shield = false; B.marks = []; B.waves = []; B.beam = null; snd('roar'); G.E.forEach(e => { if (e.bossAdd && e.alive) killE(e); }); banner('GRIMGEAR IS SCRAP!', 'The Rift is closing...', '#ffd24a'); };
    const winGame = () => { G.win = { t: 0, time: G.tm, cogs: G.gotCogs }; G.mode = 'win'; G.beat = 1; if (!G.bestT || G.tm < G.bestT) G.bestT = G.tm; G.cogs += 2000 * (G.ng ? 2 : 1); snd('win'); G.cp = 5; save(); };

    /* ---------- the main step ---------- */
    const IN = { mx: 0, mz: 0, jump: false, jumpE: false, fire: false, hamE: false, timeE: false, useE: false, lx: 0, ly: 0 };
    const keys = {};
    const stepPlayer = (dt, list) => {
      const P = G.P, cam = G.cam; P.inv = Math.max(0, P.inv - dt); P.fireCD -= dt; P.ham = Math.max(0, P.ham - dt); P.hamCD -= dt; P.aimT -= dt; P.muzzle -= dt; P.grindCD -= dt; P.land = Math.max(0, P.land - dt);
      if (P.dead > 0) { P.dead -= dt; P.vy -= 20 * dt; if (P.dead <= 0) respawn(); return; }
      const cyw = cam.yaw, fx = Math.sin(cyw), fz = Math.cos(cyw), rx = -fz, rz = fx; let wx = fx * IN.mz + rx * IN.mx, wz = fz * IN.mz + rz * IN.mx; const wm = Math.min(1, Math.hypot(wx, wz)); if (wm > 1e-3) { const l = Math.hypot(wx, wz); wx = wx / l * wm; wz = wz / l * wm; }
      /* grinding */
      if (P.grind) { const g = P.grind, prevS = g.s; const q0 = railAt(g.s); g.sp = cl(g.sp - q0.t[1] * 12 * dt, 13, 22); g.s += g.sp * dt; const q = railAt(g.s); P.x = q.p[0]; P.y = q.p[1] + 0.08; P.z = q.p[2]; P.yaw = Math.atan2(q.t[0], q.t[2]); g.tk -= dt; if (g.tk <= 0) { g.tk = 0.09; snd('grind'); part(P.x, P.y, P.z, 2, '#ffd24a', 3, 0.3, 0.07, { up: 1 }); }
        ZAPS.forEach(z => { if (prevS < z && g.s >= z) { hurtP(1, null, null); part(P.x, P.y + 0.8, P.z, 14, '#ffe14a', 6, 0.4, 0.12); snd('zap'); } });
        if (IN.jumpE) { P.grind = null; P.vx = q.t[0] * g.sp * 0.95; P.vz = q.t[2] * g.sp * 0.95; P.vy = 10.5; P.jumps = 1; P.grindCD = 0.25; P.railAir = true; snd('jump'); }
        else if (g.s >= RAIL.len - 0.01) { P.grind = null; P.vx = q.t[0] * g.sp; P.vz = q.t[2] * g.sp; P.vy = 2; P.grindCD = 0.5; P.railAir = false; P.jumps = 1; }
        IN.jumpE = false; return; }
      /* horizontal */
      const run = 8.6, acc = P.ground ? 70 : (P.railAir ? 6 : 26); if (!P.pad) { let tvx = wx * run, tvz = wz * run; if (P.slam) { tvx = 0; tvz = 0; } const ddx = tvx - P.vx, ddz = tvz - P.vz, dl = Math.hypot(ddx, ddz), mxd = acc * dt; if (dl > mxd) { P.vx += ddx / dl * mxd; P.vz += ddz / dl * mxd; } else { P.vx = tvx; P.vz = tvz; } }
      if (wm > 0.15 && !P.pad) { const want = Math.atan2(wx, wz); if (!(P.aimT > 0 && G.lockT)) P.yaw += wrapA(want - P.yaw) * Math.min(1, dt * 14); }
      if (P.aimT > 0 && G.lockT) P.yaw += wrapA(Math.atan2(G.lockT.x - P.x, G.lockT.z - P.z) - P.yaw) * Math.min(1, dt * 18);
      P.run = P.ground ? Math.hypot(P.vx, P.vz) / run : 0;
      /* jump / glide */
      if (P.ground) { P.coyote = 0.12; P.jumps = 0; P.glide = false; P.railAir = false; P.airT = 0; } else { P.coyote -= dt; P.airT += dt; }
      if (IN.jumpE && !P.pad) { if (P.coyote > 0 && P.jumps === 0) { P.vy = 11.2; P.jumps = 1; P.coyote = 0; P.ground = false; snd('jump'); } else if (P.jumps < 2) { P.vy = 10.2; P.jumps = 2; snd('djump'); part(P.x, P.y, P.z, 6, '#ffffff', 3, 0.3, 0.12, { g: 0 }); } }
      IN.jumpE = false;
      P.glide = !P.ground && !P.pad && !P.slam && P.jumps >= 2 && IN.jump && P.vy < 0;
      P.vy -= (P.glide ? 10 : P.slam ? 50 : 30) * dt; if (P.glide) { P.vy = Math.max(P.vy, -2.4); } P.vy = Math.max(P.vy, -42);
      /* moving platform carry */
      if (P.plat && P.plat.dx != null) { P.x += P.plat.dx; P.y += P.plat.dy; P.z += P.plat.dz; }
      const wasG = P.ground, vyB = P.vy; collide(P, 0.42, 1.6, dt, list);
      if (P.ground && !wasG) { P.land = 0.15; if (vyB < -14) snd('land'); P.pad = false; if (P.slam) slamLand(); }
      /* rail attach */
      if (!P.ground && P.grindCD <= 0 && P.vy <= 3) { const S = RAIL.S; let bi = -1, bd = 1e9; for (let i = 0; i < S.length; i++) { const d = Math.hypot(P.x - S[i][0], P.z - S[i][2]); if (d < bd) { bd = d; bi = i; } }
        if (bi >= 0 && bd < 1.1) { const ry = S[bi][1]; if (P.y > ry - 0.7 && P.y < ry + 1.1) { P.grind = { s: Math.min(RAIL.len - 0.5, RAIL.L[bi]), sp: Math.max(14, Math.hypot(P.vx, P.vz)), tk: 0 }; P.slam = false; P.glide = false; P.vy = 0; snd('clank', 0.5); part(P.x, P.y, P.z, 8, '#ffd24a', 4, 0.3, 0.1); } } }
      /* jump pad */
      if (P.ground && Math.hypot(P.x - PAD.x, P.z - PAD.z) < 1.45) { const T = 1.75, g = 30; P.vy = 0.5 * g * T; P.vx = (PAD.tx - P.x) / T; P.vz = (PAD.tz - P.z) / T; P.ground = false; P.pad = true; P.jumps = 2; P.yaw = 0; snd('pad'); part(P.x, P.y + 0.3, P.z, 20, '#7ff6ff', 6, 0.6, 0.15, { up: 6 }); }
      /* void */
      if (P.y < -28) { P.hp -= 1; snd('hurt'); if (P.hp <= 0) { P.hp = 0; P.dead = 0.01; } else respawn(); return; }
      if (P.y < -6 && !P.fallMsg) { P.fallMsg = true; } if (P.ground) P.fallMsg = false;
      /* checkpoints */
      CPS.forEach((c, i) => { if (i > G.cp && Math.hypot(P.x - c[0], P.z - c[2]) < 3.2 && Math.abs(P.y - c[1]) < 2) { G.cp = i; snd('cp'); toast('CHECKPOINT', '#7ff6ff'); save(); } });
      /* gold gears */
      GGEARS.forEach((q, i) => { if (!G.gg[i] && Math.hypot(P.x - q[0], P.y + 0.8 - q[1], P.z - q[2]) < 1.3) { G.gg[i] = 1; snd('gold'); G.cogs += 1000; banner('GOLD GEAR ' + G.gg.filter(Boolean).length + '/3', G.gg.every(Boolean) ? 'All three! Your hammer is now GOLDEN (double damage)' : '+1000 cogs', '#ffd700'); part(q[0], q[1], q[2], 30, '#ffd700', 7, 0.9, 0.18, { up: 3 }); save(); } });
      G.golden = G.gg.every(Boolean);
      /* lasers */
      if (G.laserFrz <= 0) G.lasers.forEach(L => { const dx = P.x - L.x, dz = P.z - L.z; if (Math.abs(dx) > 4.5 || Math.abs(dz) > 4.5) return; const ex = Math.sin(L.a), ez = Math.cos(L.a), along = dx * ex + dz * ez, perp = dx * ez - dz * ex; if (Math.abs(along) < 3.7 && Math.abs(perp) < 0.4 && P.y < 0.95 && P.y + 1.6 > 0.6) { hurtP(1, P.x - ez * Math.sign(perp || 1), P.z + ex * Math.sign(perp || 1), 7); } });
      /* hints */
      HINTS.forEach((hh, i) => { if (!G.seen[i] && Math.hypot(P.x - hh[0], P.z - hh[1]) < hh[2]) { G.seen[i] = 1; G.hint = hh[3]; G.hintT = 7; } });
      /* vendor nearby */
      G.vendorNear = -1; VENDORS.forEach((v, i) => { if (Math.hypot(P.x - v[0], P.z - v[2]) < 2.6 && Math.abs(P.y - v[1]) < 1.5) G.vendorNear = i; });
      if (IN.fire) fire();
      if (IN.hamE) hammer(); IN.hamE = false;
      if (IN.useE) { if (G.vendorNear >= 0) openShop(); IN.useE = false; }
      if (IN.timeE) { pulse(); IN.timeE = false; }
    };
    const stepWorld = (dt) => {
      G.t += dt; G.tm += dt; G.pulse = Math.max(0, G.pulse - dt); if (G.pulseFx >= 0) { G.pulseFx += dt; if (G.pulseFx > 0.7) G.pulseFx = -1; }
      G.laserFrz = Math.max(0, G.laserFrz - dt); if (G.laserFrz <= 0) G.lasers.forEach(L => { L.a += L.sp * dt; });
      if (G.rift.t >= 0 && G.rift.t < 1) { G.rift.t = Math.min(1, G.rift.t + dt / 2.2); if (G.rift.t >= 1) { G.rift.done = true; toast('Bridge restored!', '#c48bff'); save(); } }
      /* moving platforms */
            const setP = (s, cx, cy, cz, hw) => { const ox = s.x0 + hw, oy = s.top, oz = s.z0 + hw; s.dx = s.init ? cx - ox : 0; s.dy = s.init ? cy - oy : 0; s.dz = s.init ? cz - oz : 0; s.init = true; s.x0 = cx - hw; s.x1 = cx + hw; s.z0 = cz - hw; s.z1 = cz + hw; s.top = cy; s.bot = cy - 0.7; s.cx = cx; s.cy = cy; s.cz = cz; };
      if (G.arena.done) G.lift.y = Math.min(1.2, G.lift.y + dt * 12); setP(G.platS[0], 0, G.lift.y, 108, 1.7);
      setP(G.platS[1], 10 + 5 * Math.sin(G.t * TA / 5.5), 3.2, 118.5, 1.7);
      /* arena waves */
      const A = G.arena, P = G.P; if (!A.done) { const inC = Math.hypot(P.x, P.z - 90) < 9.5 && P.y > -1; if (!A.on && inC && P.dead <= 0) { A.on = true; A.wave = 0; A.t = 1.2; banner('ARENA', 'Clear 3 waves of scrap bots!', '#ff9a2e'); snd('roar', 0.4); }
        if (A.on) { const alive = G.E.some(e => e.wave && e.alive); if (!alive) { A.t -= dt; if (A.t <= 0) { if (A.wave >= 3) { A.done = true; A.on = false; banner('ARENA CLEAR!', 'The lift is rising', '#7fff9a'); dropCogs(0, 1, 90, 500); snd('level'); save(); }
          else { const W = [['scr', 'scr', 'scr', 'scr'], ['buz', 'buz', 'scr', 'scr', 'scr'], ['bru', 'buz', 'buz', 'scr']][A.wave]; W.forEach((k, i) => { const a = i / W.length * TA + A.wave, x = Math.sin(a) * 8.5, z = 90 + Math.cos(a) * 8.5; mkE(k, x, z, HOME.C, { wave: A.wave + 1, spawnT: 0.9 }); part(x, 1, z, 14, '#ff9a2e', 5, 0.8, 0.2, { up: 3 }); }); A.wave++; A.t = 1.6; if (A.wave > 1) toast('WAVE ' + A.wave + ' / 3', '#ff9a2e'); } } } } }
      /* boss trigger */
      if (!G.boss && !G.beat_now && Math.hypot(P.x - BOSSC[0], P.z - BOSSC[2]) < 17 && P.y > -1 && P.ground && P.dead <= 0) startBoss();
      if (G.boss) stepBoss(dt);
      G.E.forEach(e => { if (e.alive) stepE(e, dt); }); G.E = G.E.filter(e => e.alive);
      G.fx.forEach(f => f.t += dt); G.fx = G.fx.filter(f => f.t < f.max);
      G.parts.forEach(p => { p.life -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.spin += dt * 6; }); G.parts = G.parts.filter(p => p.life > 0);
      G.toasts.forEach(t => t.t += dt); G.toasts = G.toasts.filter(t => t.t < 2.4); if (G.banner) { G.banner.t += dt; if (G.banner.t > 3.2) G.banner = null; }
      G.hintT -= dt; G.hurtT = Math.max(0, G.hurtT - dt); G.shake = Math.max(0, G.shake - dt * 2.2); G.cogTick -= dt; G.comboT -= dt; if (G.comboT <= 0) G.combo = 0; G.lastCog -= dt;
    };
    const stepCam = (dt) => { const P = G.P, C = G.cam; C.yaw += IN.lx; C.pitch = cl(C.pitch + IN.ly, -0.2, 1.15); const looked = Math.abs(IN.lx) + Math.abs(IN.ly) > 1e-4; IN.lx = 0; IN.ly = 0; C.idle = looked ? 0 : C.idle + dt;
      if (P.grind || P.pad) C.yaw += wrapA(P.yaw - C.yaw) * Math.min(1, dt * 2.6);
      else if (C.idle > 0.9 && P.run > 0.3 && !(P.aimT > 0)) { const side = Math.sin(wrapA(P.yaw - C.yaw)); C.yaw += side * dt * 0.9 * P.run; }
      C.tx += (P.x - C.tx) * Math.min(1, dt * 12); C.tz += (P.z - C.tz) * Math.min(1, dt * 12); const ty = P.y + 1.3; C.ty += (ty - C.ty) * Math.min(1, dt * (P.ground || P.grind || P.pad ? 9 : 4)); if (Math.abs(ty - C.ty) > 2) C.ty = ty + Math.sign(C.ty - ty) * 2; };

    /* ---------- shop ---------- */
    const openShop = () => { G.mode = 'shop'; G.shopSel = 0; snd('click'); try { if (document.pointerLockElement) document.exitPointerLock(); } catch (_) {} };
    const shopBuy = (i) => { const W = WPN[i]; if (!G.own[i]) { if (G.cogs < W.cost) { snd('nope'); toast('Not enough cogs', '#ff9a8a'); return; } G.cogs -= W.cost; G.own[i] = 1; G.ammo[i] = maxAmmo(i); G.wi = i; snd('buy'); toast(W.name + ' bought!', W.col); save(); return; }
      const need = maxAmmo(i) - G.ammo[i]; if (need <= 0) { snd('nope'); toast('Already full', '#ffffff'); return; } const cost = need * W.price, can = Math.min(need, Math.floor(G.cogs / W.price)); if (can <= 0) { snd('nope'); toast('Not enough cogs', '#ff9a8a'); return; } G.cogs -= can * W.price; G.ammo[i] += can; snd('buy'); save(); };

    /* ---------- input ---------- */
    const TS = { stick: null, look: null, fire: null, jump: null }; let touchMode = false, BTN = [];
    const btnAt = (p) => { for (const b of BTN) { if (b.r ? Math.hypot(p[0] - b.x, p[1] - b.y) < b.r * 1.15 : (p[0] > b.x && p[0] < b.x + b.w && p[1] > b.y && p[1] < b.y + b.h)) return b; } return null; };
    const layoutBtns = () => { const w = self.w, h = self.h, u = cl(Math.min(w, h) / 420, 0.95, 1.35); BTN = [];
      if (G && G.mode === 'play' && touchMode) {
        const bx = w - 66 * u, by = h - 78 * u; BTN.push({ id: 'fire', x: bx, y: by, r: 38 * u, lab: 'FIRE' }); BTN.push({ id: 'jump', x: bx - 92 * u, y: by + 22 * u, r: 31 * u, lab: 'JUMP' }); BTN.push({ id: 'ham', x: bx - 78 * u, y: by - 72 * u, r: 27 * u, lab: 'HAMMER' });
        BTN.push({ id: 'time', x: bx + 4 * u, y: by - 98 * u, r: 25 * u, lab: 'TIME' }); BTN.push({ id: 'wpn', x: bx - 150 * u, y: by - 40 * u, r: 23 * u, lab: 'GUNS' });
        if (G.vendorNear >= 0) BTN.push({ id: 'use', x: w / 2 - 70 * u, y: h * 0.52, w: 140 * u, h: 44 * u, lab: 'OPEN VENDOR' });
      }
      if (G && G.mode === 'play') BTN.push({ id: 'menu', x: w - 44 * u, y: 8, w: 36 * u, h: 30 * u, lab: '||' }); };
    const startPlay = (cont) => { const s = cont ? loadSV() : null; newGame(s, 0); G.mode = 'play'; snd('cp'); self.state = 'run'; };
    const bindIt = (cv) => {
      self.cv = cv; cv.addEventListener('contextmenu', e => e.preventDefault());
      document.addEventListener('mousemove', e => { if (document.pointerLockElement === cv && G && G.mode === 'play') { IN.lx -= e.movementX * 0.0026; IN.ly += e.movementY * 0.0022; } });
      cv.addEventListener('pointerdown', ev => { const p = ptrPos(cv, ev), touch = ev.pointerType !== 'mouse'; touchMode = touch; try { unlockAudio(); } catch (_) {}
        if (!G || G.mode === 'title') { const b = btnAt(p); if (b && b.fn) { b.fn(); ev.preventDefault(); } return; }
        if (G.mode !== 'play' || G.qs) { const b = btnAt(p); if (b && b.fn) { b.fn(); ev.preventDefault(); } else if (G.qs) { G.qs = false; } return; }
        layoutBtns(); const b = btnAt(p);
        if (b && b.id === 'menu') { G.mode = 'pause'; try { if (document.pointerLockElement) document.exitPointerLock(); } catch (_) {} return; }
        if (touch) { try { cv.setPointerCapture(ev.pointerId); } catch (_) {}
          if (b) { if (b.id === 'fire') { TS.fire = { id: ev.pointerId, lx: p[0], ly: p[1] }; IN.fire = true; } else if (b.id === 'jump') { TS.jump = ev.pointerId; IN.jump = true; IN.jumpE = true; } else if (b.id === 'ham') IN.hamE = true; else if (b.id === 'time') IN.timeE = true; else if (b.id === 'wpn') { G.qs = true; } else if (b.id === 'use') IN.useE = true; return; }
          if (p[0] < self.w * 0.45 && !TS.stick) { TS.stick = { id: ev.pointerId, ox: p[0], oy: p[1], x: p[0], y: p[1] }; return; }
          if (!TS.look) TS.look = { id: ev.pointerId, lx: p[0], ly: p[1] }; return; }
        if (document.pointerLockElement !== cv) { try { cv.requestPointerLock(); } catch (_) {} }
        if (ev.button === 0) IN.fire = true; if (ev.button === 2) IN.hamE = true; });
      cv.addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse') { if (document.pointerLockElement !== cv && G && G.mode === 'play' && (ev.buttons & 4)) { IN.lx -= ev.movementX * 0.005; } return; } const p = ptrPos(cv, ev);
        if (TS.stick && TS.stick.id === ev.pointerId) { TS.stick.x = p[0]; TS.stick.y = p[1]; const R = 52, dx = p[0] - TS.stick.ox, dy = p[1] - TS.stick.oy, d = Math.hypot(dx, dy); if (d > R * 1.3) { TS.stick.ox += dx / d * (d - R * 1.3); TS.stick.oy += dy / d * (d - R * 1.3); } }
        const L = TS.look && TS.look.id === ev.pointerId ? TS.look : TS.fire && TS.fire.id === ev.pointerId ? TS.fire : null; if (L) { IN.lx -= (p[0] - L.lx) * 0.0065; IN.ly += (p[1] - L.ly) * 0.005; L.lx = p[0]; L.ly = p[1]; } });
      const up = ev => { if (TS.stick && TS.stick.id === ev.pointerId) TS.stick = null; if (TS.look && TS.look.id === ev.pointerId) TS.look = null; if (TS.fire && TS.fire.id === ev.pointerId) { TS.fire = null; IN.fire = false; } if (TS.jump === ev.pointerId) { TS.jump = null; IN.jump = false; } if (ev.pointerType === 'mouse' && ev.button === 0) IN.fire = false; };
      ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, up));
      addEventListener('pointerup', ev => { if (ev.pointerType === 'mouse' && ev.button === 0) IN.fire = false; });
      cv.addEventListener('wheel', e => { if (!G || G.mode !== 'play') return; e.preventDefault(); e.stopPropagation(); cycleW(Math.sign(e.deltaY)); }, { passive: false });
      addEventListener('blur', () => { for (const k in keys) keys[k] = false; IN.fire = false; IN.jump = false; TS.stick = TS.look = TS.fire = null; });
    };
    const cycleW = d => { if (!d) return; for (let k = 1; k <= 4; k++) { const i = (G.wi + d * k + 8) % 4; if (G.own[i]) { G.wi = i; snd('click'); return; } } };
    const keyIt = (e) => {
      const down = e.type === 'keydown', c = e.code; touchMode = false;
      if (!G || G.mode === 'title') { if (down && (c === 'Enter' || c === 'Space')) { startPlay(!!SV); return true; } return false; }
      if (G.mode === 'win') { if (down && c === 'Enter') { G.mode = 'title'; self.state = 'ready'; } return c === 'Enter'; }
      if (G.mode === 'shop') { if (!down) return true; if (c === 'Escape' || c === 'KeyE') { G.mode = 'play'; return true; } if (c === 'ArrowUp' || c === 'KeyW') G.shopSel = (G.shopSel + 3) % 4; if (c === 'ArrowDown' || c === 'KeyS') G.shopSel = (G.shopSel + 1) % 4; if (c === 'Enter' || c === 'Space') shopBuy(G.shopSel); if (/^Digit[1-4]$/.test(c)) shopBuy(+c[5] - 1); return true; }
      if (G.mode === 'pause') { if (down && (c === 'Escape' || c === 'KeyP' || c === 'Enter')) G.mode = 'play'; return true; }
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(c) >= 0) { keys[c] = down; return true; }
      if (c === 'Space') { if (down && !keys.Space) IN.jumpE = true; keys.Space = down; IN.jump = down; return true; }
      if (c === 'KeyF') { if (down && !keys.KeyF) IN.hamE = true; keys.KeyF = down; return true; }
      if (c === 'KeyJ' || c === 'Enter') { IN.fire = down; return true; }
      if (!down) return /^(Digit[1-4]|Key[EQRP]|Escape|Tab)$/.test(c);
      if (c === 'KeyE') { if (G.vendorNear >= 0) IN.useE = true; else IN.timeE = true; return true; }
      if (c === 'KeyR') { IN.timeE = true; return true; }
      if (c === 'KeyQ' || c === 'Tab') { G.qs = !G.qs; return true; }
      if (/^Digit[1-4]$/.test(c)) { const i = +c[5] - 1; if (G.own[i]) { G.wi = i; snd('click'); G.qs = false; } return true; }
      if (c === 'KeyP' || c === 'Escape') { G.mode = 'pause'; return true; }
      return false;
    };
    const readKeys = () => { let mx = 0, mz = 0; if (keys.KeyW || keys.ArrowUp) mz += 1; if (keys.KeyS || keys.ArrowDown) mz -= 1; if (keys.KeyD) mx += 1; if (keys.KeyA) mx -= 1;
      if (document.pointerLockElement !== self.cv) { if (keys.ArrowLeft) IN.lx += 0.035; if (keys.ArrowRight) IN.lx -= 0.035; } else { if (keys.ArrowLeft) mx -= 1; if (keys.ArrowRight) mx += 1; }
      if (TS.stick) { const dx = TS.stick.x - TS.stick.ox, dy = TS.stick.y - TS.stick.oy, d = Math.hypot(dx, dy), R = 52; if (d > 6) { const k = Math.min(1, d / R); mx += dx / d * k; mz -= dy / d * k; } }
      IN.mx = cl(mx, -1, 1); IN.mz = cl(mz, -1, 1); };

    /* ---------- drawing: 3D ---------- */
    const render = (camE, camT, title) => {
      const w = self.w, h = self.h; let sc = Math.min(window.devicePixelRatio || 1, 1.5); if (w * h * sc * sc > 1.7e6) sc = Math.sqrt(1.7e6 / (w * h)); const GW = Math.max(2, Math.round(w * sc)), GH = Math.max(2, Math.round(h * sc));
      if (glc.width !== GW || glc.height !== GH) { glc.width = GW; glc.height = GH; }
      gl.viewport(0, 0, GW, GH); gl.clearColor(FOG[0], FOG[1], FOG[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(prog);
      const asp = GW / GH, fy = Math.min(1.7, Math.max(1.0, 2 * Math.atan(Math.tan(0.66) / asp))); VP = mul(persp(fy, asp, 0.15, 1200), look(camE, camT)); CAMP = camE;
      gl.uniform3f(LC.ld, SUN[0], SUN[1], SUN[2]); gl.uniform3f(LC.cam, CAMP[0], CAMP[1], CAMP[2]); gl.uniform3f(LC.fog, FOG[0], FOG[1], FOG[2]);
      gl.disable(gl.BLEND); gl.depthMask(false); gl.disable(gl.DEPTH_TEST); const SKM = T3(CAMP[0], CAMP[1], CAMP[2]); D3(MS.sky, SKM, null, 1, false);
      const pz = 0.75 + 0.25 * Math.sin((G ? G.t : performance.now() / 1000) * 2.1); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); D3(MS.crack, SKM, [pz * 0.9, pz * 0.75, pz, 0], 0.7, false); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
      gl.uniform2f(LC.fogR, 180, 640); D3(MS.far, ID);
      gl.uniform2f(LC.fogR, 70, 320); D3(MS.world, ID);
      if (!G) return;
      const t = G.t, shadows = [];
      /* bridge pieces (time rift) */
      for (let i = 0; i < 5; i++) { const z = 53.5 + i * 4.6 + 2.3; let k = G.rift.done ? 1 : G.rift.t >= 0 ? cl((G.rift.t * 1.4 - i * 0.08), 0, 1) : 0; k = k * k * (3 - 2 * k); const bx = Math.sin(i * 2.3) * 4, by = -3 - i % 2 * 2.5 + Math.sin(t * 0.8 + i) * 0.5, bz = Math.cos(i * 1.7) * 2;
        const M = CH(T3(lp(bx, 0, k), lp(by, 0, k), lp(z + bz, z, k)), RY(lp(i * 0.9 + t * 0.15, 0, k)), RX(lp(0.5 * Math.sin(i * 3.1 + t * 0.3), 0, k)), RZ(lp(0.4 * Math.cos(i * 2), 0, k)));
        D3(MS.seg, M, k < 1 ? [0.8 + 0.2 * k, 0.7 + 0.3 * k, 1, 0.25 * (1 - k)] : null); }
      /* rift node crystal */
      if (!G.rift.done) { const gl2 = 0.7 + 0.3 * Math.sin(t * 4); D3(MS.crystal, CH(T3(RIFT_NODE[0], 1.4 + Math.sin(t * 2) * 0.2, RIFT_NODE[2]), RY(t * 1.2)), [gl2, gl2, gl2, 0]); }
      /* platforms */
      G.platS.forEach(s => { if (s.top > -30) D3(MS.plat, T3(s.cx, s.cy, s.cz)); });
      /* lasers */
      G.lasers.forEach(L => { const ex = Math.sin(L.a), ez = Math.cos(L.a), frz = G.laserFrz > 0, A = [L.x - ex * 3.7, 0.72, L.z - ez * 3.7], B = [L.x + ex * 3.7, 0.72, L.z + ez * 3.7], col = frz ? [0.5, 0.95, 1, 0] : [1, 0.25, 0.2, 0];
        D3(MS.glow, beamM(A, B, 0.12), col); D3(MS.glow, beamM(A, B, 0.05), [1, 1, 1, 0]); });
      /* jump pad ring + vendor holo + beacons */
      { const k = (t * 1.3) % 1; D3(MS.ring, CH(T3(PAD.x, 0.32 + k * 1.6, PAD.z), SC(1.3 - k * 0.3, 0.4, 1.3 - k * 0.3)), [0.5, 1, 1, 0], 1); D3(MS.ring, CH(T3(PAD.x, 0.31, PAD.z), SC(1.35, 0.15, 1.35)), [1, 0.9, 0.4, 0]); }
      VENDORS.forEach(v => D3(MS.ring, CH(T3(v[0], v[1] + 2.6 + Math.sin(t * 2) * 0.15, v[2]), SC(1.1, 0.3, 1.1), RY(t)), [1, 0.85, 0.35, 0]));
      CPS.forEach((c, i) => { if (i === 0) return; const on = G.cp >= i; D3(MS.beacon, T3(c[0] + 1.8, c[1] + 1.75, c[2]), on ? [0.45, 1, 0.95, 0] : [0.5, 0.5, 0.55, -0.6]); });
      /* gold gears */
      GGEARS.forEach((q, i) => { if (!G.gg[i]) D3(MS.goldGear, CH(T3(q[0], q[1] + Math.sin(t * 2 + i) * 0.15, q[2]), RY(t * 1.8))); });
      /* crates */
      G.crates.forEach(c => { if (!c.alive) return; if (Math.abs(c.x - CAMP[0]) > 90 || Math.abs(c.z - CAMP[2]) > 90) return; D3(MS.crate[c.k], T3(c.x, c.y, c.z), c.k === 'boom' ? [1, 1, 1, Math.max(0, Math.sin(t * 6)) * 0.25] : null); });
      /* cogs and pickups */
      G.cogsL.forEach(g => { if (Math.abs(g.x - CAMP[0]) > 70 || Math.abs(g.z - CAMP[2]) > 70) return; D3(MS.cog, CH(T3(g.x, g.y, g.z), RY(g.spin), RX(g.mag ? g.spin : 0))); });
      G.pick.forEach(k => D3(k.k === 'hp' ? MS.orbHP : MS.orbAmmo, CH(T3(k.x, k.y + Math.sin(t * 3 + k.x) * 0.1, k.z), RY(t * 2))));
      /* enemies */
      G.E.forEach(e => drawE(e, t, shadows));
      if (G.boss) drawBoss(G.boss, t, shadows);
      /* player + Tock */
      drawPip(G.P, t, shadows);
      /* shots */
      G.shots.forEach(s => { if (s.k === 'b') D3(MS.glow, beamM([s.x, s.y, s.z], [s.x - s.vx * 0.012, s.y - s.vy * 0.012, s.z - s.vz * 0.012], 0.09), [1, 0.85, 0.3, 0]);
        else if (s.k === 'l') D3(MS.ball, CH(T3(s.x, s.y, s.z), SC(0.22)), [0.55, 1, 0.4, 0]); else if (s.k === 'f') D3(MS.ball, CH(T3(s.x, s.y, s.z), SC(0.22)), [0.5, 0.92, 1, 0]);
        else if (s.k === 's') { const sc2 = s.cloud ? 1 : 0.5; for (let i = 0; i < 4; i++) D3(MS.ballL, CH(T3(s.x + Math.cos(i * 1.7 + t) * 0.45 * sc2, s.y + Math.sin(i * 2.3) * 0.15, s.z + Math.sin(i * 1.7 + t) * 0.45 * sc2), SC(0.42 * sc2 + i * 0.05)), [0.55, 0.48, 0.75, 0.15]); } });
      G.eshots.forEach(s => D3(MS.ball, CH(T3(s.x, s.y, s.z), SC(s.r)), HX(s.col)));
      /* boss missiles falling */
      if (G.boss) G.boss.marks.forEach(m => { const left = m.at - m.t; if (left < 0.5 && left > 0) D3(MS.missile, CH(T3(m.x, left * 30, m.z), RX(PI))); });
      /* particles */
      G.parts.forEach(p => { const k = p.life / p.max, s = p.s * (0.4 + 0.6 * k); D3(p.glow ? MS.glow : MS.cube, CH(T3(p.x, p.y, p.z), RY(p.spin), RX(p.spin * 0.7), SC(s)), p.col); });
      /* lightning */
      G.fx.forEach(f => { if (f.k !== 'bolt') return; let sd = f.seed; const r2 = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280 - 0.5; }; let A = f.a; for (let i = 1; i <= 5; i++) { const k = i / 5, B = i === 5 ? f.b : [lp(f.a[0], f.b[0], k) + r2() * 0.8, lp(f.a[1], f.b[1], k) + r2() * 0.8, lp(f.a[2], f.b[2], k) + r2() * 0.8]; D3(MS.glow, beamM(A, B, 0.07), [0.85, 0.7, 1, 0]); A = B; } });
      /* transparent pass */
      gl.enable(gl.BLEND); gl.depthMask(false);
      shadows.forEach(s => { const gy = groundAt(s[0], s[2], s[1] + 0.3); if (gy == null) return; const lift = s[1] - gy; if (lift > 14) return; D3(MS.disc, CH(T3(s[0], gy + 0.03, s[2]), SC(s[3] * (1 - lift / 30))), null, 0.32 * (1 - lift / 14)); });
      if (G.boss && G.boss.alive) { const B = G.boss; B.marks.forEach(m => { const k = cl(m.t / m.at, 0, 1); D3(MS.ring, CH(T3(m.x, 0.05, m.z), SC(2.3, 0.05, 2.3)), [1, 0.2, 0.15, 0], 0.8); D3(MS.disc, CH(T3(m.x, 0.04, m.z), SC(2.3 * k)), [1, 0.3, 0.2, 1], 0.35); });
        B.waves.forEach(wv => { if (wv.r > 0) D3(MS.ring, CH(T3(wv.x, 0.02, wv.z), SC(wv.r, 1.1, wv.r)), [1, 0.75, 0.3, 0], 0.85); });
        if (B.st === 'slam' && B.aim && !B.slammed) D3(MS.ring, CH(T3(B.aim.x, 0.05, B.aim.z), SC(2.2, 0.1, 2.2)), [1, 0.3, 0.2, 0], 0.7);
        if (B.beam) { const a = B.beam.a, live = B.t > 0.9, A = [B.x + Math.sin(a) * 2.5, 0.75, B.z + Math.cos(a) * 2.5], E = [B.x + Math.sin(a) * 21, 0.75, B.z + Math.cos(a) * 21]; D3(MS.glow, beamM(A, E, live ? 0.4 : 0.08), [1, 0.2, 0.25, 0], live ? 0.9 : 0.5); if (live) D3(MS.glow, beamM(A, E, 0.15), [1, 1, 1, 0], 1); }
        if (B.shield) D3(MS.ball, CH(T3(B.x, 3.2, B.z), SC(4.8)), [0.4, 0.9, 1, 0], 0.22 + 0.1 * Math.sin(t * 6) + (B.shT > 0 ? 0.25 : 0)); }
      G.fx.forEach(f => { const k = f.t / f.max; if (f.k === 'ball') D3(MS.ball, CH(T3(f.x, f.y, f.z), SC(f.r * (0.5 + k * 1.6))), f.col, (1 - k) * 0.8);
        else if (f.k === 'wave') D3(MS.ring, CH(T3(f.x, f.y + 0.05, f.z), SC(0.5 + k * 4, 0.6, 0.5 + k * 4)), f.col, 1 - k);
        else if (f.k === 'bubble') { const gr = Math.min(1, f.t / 0.2); D3(MS.ball, CH(T3(f.x, f.y, f.z), SC(f.r * gr)), f.col, 0.28 * (1 - Math.max(0, (f.t - f.max + 0.4) / 0.4))); } });
      G.E.forEach(e => { if (e.frz > 0) D3(MS.ball, CH(T3(e.x, e.y + (e.k === 'buz' ? 3.2 : e.h * 0.5), e.z), SC(e.r + 0.5 + (e.k === 'bru' ? 0.8 : 0))), [0.5, 0.9, 1, 0], 0.3); if (e.spawnT > 0) D3(MS.ball, CH(T3(e.x, e.y + 1, e.z), SC(1.6 * (1 - e.spawnT / 0.9) + 0.2, 2, 1.6 * (1 - e.spawnT / 0.9) + 0.2)), [0.8, 0.5, 1, 0], 0.5); });
      if (G.pulseFx >= 0) { const k = G.pulseFx / 0.7; D3(MS.ball, CH(T3(G.P.x, G.P.y + 1, G.P.z), SC(0.5 + k * 11)), [0.5, 0.95, 1, 0], 0.35 * (1 - k)); }
      if (G.laserFrz > 0) G.lasers.forEach(L => D3(MS.ball, CH(T3(L.x, 0.75, L.z), SC(3.9, 0.6, 3.9)), [0.5, 0.95, 1, 0], 0.12));
      gl.uniform2f(LC.fogR, 200, 700); D3(MS.cloud, T3(0, Math.sin(t * 0.1) * 1.5, 0), null, 0.55);
      gl.depthMask(true); gl.disable(gl.BLEND);
    };
    const flashT = (e, base) => e.hitT > 0 ? [2.2, 2.2, 2.2, 0.6] : e.frz > 0 ? [0.6, 0.9, 1.3, 0.15] : base || null;
    const drawE = (e, t, shadows) => { if (Math.abs(e.x - CAMP[0]) > 110 || Math.abs(e.z - CAMP[2]) > 110) return; const tn = flashT(e), frz = e.frz > 0, tt = frz ? 0 : t, sp = Math.hypot(e.vx, e.vz), ph = e.t * 9;
      if (e.k === 'scr') { const R = CH(T3(e.x, e.y + (frz ? 0 : Math.abs(Math.sin(ph)) * 0.06 * Math.min(1, sp)), e.z), RY(e.yaw), RX(e.atk > 0 ? -0.25 : sp * 0.03)); D3(MS.scrBody, R, tn);
        [-1, 1].forEach(s => { D3(MS.scrLeg, CH(R, T3(s * 0.25, 0.55, 0), RX(frz ? 0 : Math.sin(ph + (s > 0 ? PI : 0)) * 0.6 * Math.min(1, sp / 2))), tn); D3(MS.saw, CH(R, T3(s * 0.62, 0.95, 0.25 + (e.atk > 0 ? 0.35 : 0)), RY(PI / 2), RZ(tt * 14 * s)), tn); }); shadows.push([e.x, e.y, e.z, 0.8]); }
      else if (e.k === 'buz') { const y = e.y + 3.2 + Math.sin(e.t * 2) * 0.25, R = CH(T3(e.x, y, e.z), RY(e.yaw), RX(e.vx * 0.02)); D3(MS.buzBody, R, tn); [-1, 1].forEach(s => D3(MS.rotor, CH(R, T3(s * 0.62, 0.42, 0), RY(tt * 30 * s)), tn)); shadows.push([e.x, y, e.z, 0.7]); }
      else if (e.k === 'bru') { const R = CH(T3(e.x, e.y, e.z), RY(e.yaw)); D3(MS.bruBody, CH(R, T3(0, Math.abs(Math.sin(ph * 0.6)) * 0.08 * Math.min(1, sp), 0)), tn); [-1, 1].forEach(s => D3(MS.bruLeg, CH(R, T3(s * 0.4, 1.1, 0), RX(frz ? 0 : Math.sin(ph * 0.6 + (s > 0 ? PI : 0)) * 0.45 * Math.min(1, sp))), tn)); shadows.push([e.x, e.y, e.z, 1.4]); }
      else if (e.k === 'tur') { D3(MS.turBase, T3(e.x, e.y, e.z), tn); D3(MS.turHead, CH(T3(e.x, e.y + 0.9, e.z), RY(e.yaw)), tn); } };
    const drawBoss = (B, t, shadows) => { const tn = B.hitT > 0 ? [1.8, 1.8, 1.8, 0.4] : B.frz > 0 ? [0.6, 0.9, 1.3, 0.15] : !B.alive ? [0.5, 0.45, 0.45, 0] : null, sink = B.alive ? 0 : Math.min(2.5, B.dieT * 0.8);
      const R = CH(T3(B.x, -sink + Math.sin(B.walk * 2) * 0.12, B.z), RY(B.yaw), RZ(B.alive ? 0 : Math.min(0.3, B.dieT * 0.1))); D3(MS.bossBody, R, tn);
      for (let i = 0; i < 6; i++) { const side = i < 3 ? 1 : -1, k = i % 3, a = (k - 1) * 0.7, ph = B.walk * 2 + i * 1.3; D3(MS.bossLeg, CH(R, T3(side * 2.2 * Math.cos(a) * 0.9, 2.8, Math.sin(a) * 2.2), RY(side > 0 ? -a : PI + a), RZ(Math.sin(ph) * 0.12)), tn); }
      [-1, 1].forEach(s => { const lift = s > 0 ? B.claw : B.claw * 0.3; D3(MS.claw, CH(R, T3(s * 2.4, 2.8, 1.6), RY(s * 0.25), RX(-lift * 1.1 + Math.sin(t * 1.5 + s) * 0.05)), tn); }); shadows.push([B.x, 0, B.z, 4.6]); };
    const drawPip = (P, t, shadows) => {
      const blink = P.inv > 0 && P.dead <= 0 && Math.floor(t * 14) % 2 === 0; const dead = P.dead > 0;
      const run = P.run, ph = t * 13, air = !P.ground && !P.grind, grind = !!P.grind;
      let lean = 0, bob = 0, legA = 0, armA = 0; if (run > 0.05) { legA = Math.sin(ph) * 0.9 * run; armA = -legA * 0.8; bob = Math.abs(Math.cos(ph)) * 0.06 * run; lean = 0.12 * run; }
      const root = CH(T3(P.x, P.y + (dead ? -0.3 : 0), P.z), RY(P.yaw + (grind ? 0.6 : 0)), RX(dead ? -1.3 : 0), SC(1.05));
      const hips = CH(root, T3(0, 0.55 + bob - (P.land > 0 ? 0.08 : 0) - (grind ? 0.12 : 0), 0)), torso = CH(hips, RX(lean + (air ? -0.05 : 0)));
      if (!blink) { D3(MS.torso, torso); D3(MS.head, CH(torso, T3(0, 0.5, 0.02), RX(-lean * 0.5)));
        [-1, 1].forEach(s => { let a = air ? (P.vy > 0 ? -0.6 : 0.3) * (s > 0 ? 1 : 0.6) : legA * s; if (grind) a = s * 0.25; D3(MS.leg, CH(hips, T3(s * 0.14, 0, 0), RX(a), RZ(grind ? s * 0.2 : 0))); });
        const aiming = P.aimT > 0, swing = P.ham > 0, sk = 1 - P.ham / 0.32;
        const armL = CH(torso, T3(0.3, 0.4, 0), RX(P.glide ? -2.9 : grind ? -0.3 : air ? -0.9 : -armA), RZ(P.glide ? -0.3 : grind ? 0.9 : 0.15)); D3(MS.arm, armL);
        let armR; if (swing) armR = CH(torso, T3(-0.3, 0.4, 0), RY(lp(1.2, -1.4, sk) * (P.hamN === 1 ? -1 : 1)), RX(-1.6 + Math.sin(sk * PI) * 0.4)); else if (aiming) armR = CH(torso, T3(-0.3, 0.4, 0), RX(-PI / 2 + 0.05 - (P.muzzle > 0 ? 0.15 : 0)));
        else armR = CH(torso, T3(-0.3, 0.4, 0), RX(P.glide ? -2.9 : grind ? -0.3 : air ? -0.9 : armA), RZ(P.glide ? 0.3 : grind ? -0.9 : -0.15));
        D3(MS.arm, armR); const hand = CH(armR, T3(0, -0.38, 0)); if (swing) D3(G.golden ? MS.hammerG : MS.hammer, hand); else D3(MS.gun[G.wi], hand);
        if (P.muzzle > 0) { const mp = xfp(hand, 0, -0.55, 0); D3(MS.glow, CH(T3(mp[0], mp[1], mp[2]), SC(0.22)), HX(WPN[G.wi].col)); }
        let tm = CH(hips, T3(0, 0.05, -0.2)); for (let i = 0; i < 6; i++) { const sw = Math.sin(t * 3 - i * 0.6) * 0.18 + (run > 0.1 ? Math.sin(ph * 0.5 - i * 0.5) * 0.2 : 0); tm = CH(tm, RX(i === 0 ? 0.9 : -0.16 + (air ? -0.1 : 0)), RY(sw), T3(0, 0, -0.14)); const s = 1 - i * 0.04; D3(i % 2 ? MS.tailB : MS.tailA, CH(tm, SC(s))); } }
      /* Tock */
      const s = Math.sin(P.yaw), c = Math.cos(P.yaw); let tx, ty, tz; if (P.glide) { tx = P.x; ty = P.y + 2.35; tz = P.z; } else { tx = P.x + c * 0.55 - s * 0.35; ty = P.y + 1.55 + Math.sin(t * 2.5) * 0.08; tz = P.z - s * 0.55 - c * 0.35; }
      if (!G.tock) G.tock = { x: tx, y: ty, z: tz }; const TK = G.tock, kk = Math.min(1, (P.glide || P.grind || P.pad ? 30 : 9) / 60 * 4); TK.x += (tx - TK.x) * kk; TK.y += (ty - TK.y) * kk; TK.z += (tz - TK.z) * kk; if (Math.hypot(TK.x - tx, TK.z - tz) > 4) { TK.x = tx; TK.y = ty; TK.z = tz; }
      const glow = G.pulse <= 0 ? [1, 1, 1, 0.05 + 0.05 * Math.sin(t * 5)] : G.pulseFx >= 0 ? [1.2, 1.5, 1.6, 0.5] : null, TM = CH(T3(TK.x, TK.y, TK.z), RY(P.yaw), RZ(Math.sin(t * 1.7) * 0.1)); D3(MS.tock, TM, glow);
      const hr = (t * 0.2) % TA, mn = (t * 2.4) % TA; D3(MS.hand, CH(TM, T3(0, 0, 0.17), RZ(-hr), SC(1, 0.06, 1))); D3(MS.hand, CH(TM, T3(0, 0, 0.172), RZ(-mn), SC(1, 0.095, 1)));
      if (P.glide || P.pad) D3(MS.prop, CH(TM, T3(0, 0.36, 0), RY(t * 40)));
      shadows.push([P.x, P.y, P.z, 0.55]); };

    /* ---------- drawing: HUD & menus (2D) ---------- */
    const T = (c, s, x, y, sz, col, al, font, stroke, sw) => { c.font = (font === 'T' ? '' : '700 ') + Math.round(sz) + 'px ' + (font === 'T' ? TFONT : HFONT); c.textAlign = al || 'left'; c.textBaseline = 'middle'; if (stroke) { c.lineJoin = 'round'; c.lineWidth = sw || Math.max(3, sz * 0.18); c.strokeStyle = stroke; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); };
    const RR = (c, x, y, w, h, r, fill, stroke, lw) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); else c.rect(x, y, w, h); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2; c.stroke(); } };
    const panel = (c, x, y, w, h, u) => { RR(c, x + 3 * u, y + 4 * u, w, h, 14 * u, 'rgba(10,8,30,.45)'); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#4a5070'); g.addColorStop(1, '#262a40'); RR(c, x, y, w, h, 14 * u, g, '#ffb43d', 2.5 * u); RR(c, x + 5 * u, y + 5 * u, w - 10 * u, h - 10 * u, 10 * u, null, 'rgba(255,255,255,.14)', 1.2 * u);
      [[x + 10 * u, y + 10 * u], [x + w - 10 * u, y + 10 * u], [x + 10 * u, y + h - 10 * u], [x + w - 10 * u, y + h - 10 * u]].forEach(([bx, by]) => { c.fillStyle = '#c4ccd8'; c.beginPath(); c.arc(bx, by, 3 * u, 0, TA); c.fill(); c.fillStyle = '#7d8796'; c.fillRect(bx - 2 * u, by - 0.5 * u, 4 * u, 1 * u); }); };
    const btn = (c, id, x, y, w, h, lab, u, o) => { o = o || {}; BTN.push({ id, x, y, w, h, fn: o.fn }); const hot = o.hot; RR(c, x + 2 * u, y + 4 * u, w, h, 12 * u, 'rgba(0,0,0,.35)'); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, o.dis ? '#6a6f80' : hot ? '#ffd24a' : '#ff9a2e'); g.addColorStop(1, o.dis ? '#4a4f60' : hot ? '#ff9a2e' : '#e0601a'); RR(c, x, y, w, h, 12 * u, g, '#2a1a10', 2.5 * u);
      RR(c, x + 4 * u, y + 3 * u, w - 8 * u, h * 0.35, 8 * u, 'rgba(255,255,255,.25)'); T(c, lab, x + w / 2, y + h / 2 + 1, o.sz || Math.min(22 * u, h * 0.46), '#fff', 'center', 'T', '#5a2a10', 4 * u); };
    const gearIcon = (c, x, y, r, col) => { c.fillStyle = col || '#ffc83d'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TA, rr2 = i % 2 ? r : r * 0.74; c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } c.closePath(); c.fill(); c.fillStyle = 'rgba(80,40,0,.55)'; c.beginPath(); c.arc(x, y, r * 0.3, 0, TA); c.fill(); };
    const gunIcon = (c, i, x, y, s) => { const W = WPN[i]; c.save(); c.translate(x, y); c.scale(s / 40, s / 40); c.lineJoin = 'round';
      if (i === 0) { c.fillStyle = '#ffb43d'; c.fillRect(-16, -8, 22, 12); c.fillStyle = '#3a3f4c'; c.fillRect(6, -6, 14, 7); c.fillRect(-12, 4, 8, 12); c.fillStyle = '#3ee6d2'; c.fillRect(18, -7, 4, 9); }
      else if (i === 1) { c.fillStyle = '#58c84a'; c.fillRect(-18, -9, 30, 16); c.fillStyle = '#2b2f3a'; c.fillRect(12, -11, 8, 20); c.fillRect(-10, 6, 8, 10); c.fillStyle = '#b6ff9a'; c.beginPath(); c.arc(-6, -1, 3, 0, TA); c.arc(4, -3, 2, 0, TA); c.fill(); }
      else if (i === 2) { c.fillStyle = '#e8f4ff'; c.beginPath(); c.arc(-2, 0, 13, 0, TA); c.fill(); c.fillStyle = '#7ae8ff'; c.beginPath(); c.arc(-2, 0, 7, 0, TA); c.fill(); c.fillStyle = '#4a6aa8'; c.fillRect(10, -4, 10, 8); c.fillStyle = '#fff'; c.fillRect(-3, -5, 2, 6); c.fillRect(-3, -1, 5, 2); }
      else { c.fillStyle = '#d6e0f0'; c.fillRect(-12, -10, 22, 20); c.fillStyle = '#c48bff'; c.beginPath(); c.arc(-1, 0, 8, 0, TA); c.fill(); c.strokeStyle = '#ffe14a'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -6); c.lineTo(-4, 1); c.lineTo(2, 1); c.lineTo(-2, 8); c.stroke(); c.fillStyle = '#2b2f3a'; c.fillRect(10, -6, 8, 12); }
      c.restore(); };
    const proj = (x, y, z) => { if (!VP) return null; const cx = VP[0] * x + VP[4] * y + VP[8] * z + VP[12], cy = VP[1] * x + VP[5] * y + VP[9] * z + VP[13], cw = VP[3] * x + VP[7] * y + VP[11] * z + VP[15]; if (cw < 0.2) return null; return [(cx / cw * 0.5 + 0.5) * self.w, (1 - (cy / cw * 0.5 + 0.5)) * self.h]; };
    const fmt = n => Math.floor(n).toLocaleString('en-US');
    const fmtT = s => { s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    const drawHUD = (c) => { const w = self.w, h = self.h, u = cl(Math.min(w, h) / 420, 0.75, 1.35), P = G.P;
      /* lock-on bracket + enemy bars */
      if (G.lockT && P.dead <= 0) { const q = proj(G.lockT.x, G.lockT.y, G.lockT.z); if (q) { const r = 18 * u, k = 4 * u; c.strokeStyle = '#ffd24a'; c.lineWidth = 2.5 * u; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => { c.beginPath(); c.moveTo(q[0] + sx * r, q[1] + sy * (r - k * 2)); c.lineTo(q[0] + sx * r, q[1] + sy * r); c.lineTo(q[0] + sx * (r - k * 2), q[1] + sy * r); c.stroke(); }); } }
      G.E.forEach(e => { if (e.hp >= e.max || !e.alive) return; const q = proj(e.x, e.y + (e.k === 'buz' ? 4 : e.h + 0.5), e.z); if (!q) return; const bw = 36 * u; RR(c, q[0] - bw / 2, q[1], bw, 5 * u, 2, 'rgba(0,0,0,.6)'); RR(c, q[0] - bw / 2, q[1], bw * Math.max(0, e.hp / e.max), 5 * u, 2, '#ff6a4a'); });
      /* health cells */
      const hx = 12 * u, hy = 12 * u; for (let i = 0; i < P.max; i++) { const x = hx + i * 21 * u, full = i < P.hp, half = !full && i < P.hp + 0.75 && P.hp % 1 > 0; c.save(); c.translate(x + 9 * u, hy + 10 * u); c.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TA + PI / 6; c.lineTo(Math.cos(a) * 9.5 * u, Math.sin(a) * 9.5 * u); } c.closePath(); c.fillStyle = 'rgba(20,16,40,.7)'; c.fill(); c.lineWidth = 2 * u; c.strokeStyle = '#1a1020'; c.stroke();
        if (full || half) { c.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TA + PI / 6; c.lineTo(Math.cos(a) * 7 * u, Math.sin(a) * 7 * u); } c.closePath(); const g = c.createLinearGradient(0, -7 * u, 0, 7 * u); g.addColorStop(0, half ? '#ffd0a0' : '#7fffd0'); g.addColorStop(1, half ? '#ff8a2e' : '#1ab89a'); c.fillStyle = g; c.fill(); } c.restore(); }
      /* Tock pulse meter */
      { const x = hx + 10 * u, y = hy + 42 * u, r = 11 * u, k = 1 - G.pulse / 7; c.fillStyle = 'rgba(20,16,40,.7)'; c.beginPath(); c.arc(x, y, r + 3 * u, 0, TA); c.fill(); c.strokeStyle = k >= 1 ? '#7ff6ff' : '#4a6a80'; c.lineWidth = 3.5 * u; c.beginPath(); c.arc(x, y, r, -PI / 2, -PI / 2 + TA * k); c.stroke();
        c.strokeStyle = '#fff'; c.lineWidth = 1.6 * u; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(G.t * 2) * r * 0.7, y - Math.cos(G.t * 2) * r * 0.7); c.stroke(); T(c, k >= 1 ? 'TIME READY' : 'TOCK', x + r + 8 * u, y, 11 * u, k >= 1 ? '#7ff6ff' : '#9aa6c0', 'left', 'H', 'rgba(0,0,0,.6)', 3 * u); }
      /* weapon panel */
      { const x = hx, y = hy + 62 * u, wi = G.wi, W = WPN[wi], lv = lvlOf(wi), nx = XPL[lv + 1]; RR(c, x, y, 150 * u, 44 * u, 10 * u, 'rgba(20,16,40,.66)', W.col, 1.6 * u); gunIcon(c, wi, x + 22 * u, y + 22 * u, 30 * u);
        T(c, W.name.toUpperCase() + ' V' + (lv + 1), x + 42 * u, y + 13 * u, 10.5 * u, W.col, 'left', 'H'); T(c, G.ammo[wi] + ' / ' + maxAmmo(wi), x + 42 * u, y + 28 * u, 13 * u, G.ammo[wi] <= maxAmmo(wi) * 0.15 ? '#ff8a6a' : '#ffffff', 'left', 'H');
        if (nx != null) { const k = cl(((G.xp[wi] || 0) - XPL[lv]) / (nx - XPL[lv]), 0, 1); RR(c, x + 42 * u, y + 37 * u, 98 * u, 3 * u, 2, 'rgba(255,255,255,.15)'); RR(c, x + 42 * u, y + 37 * u, 98 * u * k, 3 * u, 2, W.col); } }
      /* cogs */
      { const x = w - 58 * u, y = 24 * u, bump = G.lastCog > 0 ? 1 + G.lastCog * 0.3 : 1; gearIcon(c, x - 6 * u, y, 11 * u * bump); T(c, fmt(G.cogs), x - 22 * u, y + 1, 19 * u * bump, '#ffe08a', 'right', 'T', '#4a2a00', 4 * u); if (G.combo > 3 && G.comboT > 0) T(c, 'x' + G.combo, x - 22 * u, y + 20 * u, 11 * u, '#fff1c0', 'right', 'H', 'rgba(0,0,0,.6)', 3 * u);
        const gn = G.gg.filter(Boolean).length; if (gn) { gearIcon(c, x - 6 * u, y + 38 * u, 7 * u, '#ffd700'); T(c, gn + '/3', x - 18 * u, y + 38 * u, 11 * u, '#ffd700', 'right', 'H', 'rgba(0,0,0,.6)', 3 * u); } }
      /* boss bar */
      const B = G.boss; if (B && B.on && (B.alive || B.dieT < 1)) { const bw = Math.min(w - 60 * u, 420 * u), x = (w - bw) / 2, y = 64 * u + (w < 520 ? 76 * u : 0); T(c, 'BARON GRIMGEAR', w / 2, y - 10 * u, 15 * u, '#ff9a6a', 'center', 'T', '#2a0a0a', 4 * u); RR(c, x, y, bw, 12 * u, 6 * u, 'rgba(10,0,10,.7)', '#ffb43d', 1.5 * u); RR(c, x + 2 * u, y + 2 * u, (bw - 4 * u) * Math.max(0, B.hp / B.max), 8 * u, 4 * u, B.shield ? '#7ae8ff' : '#ff5a2a'); [0.33, 0.66].forEach(k => { c.fillStyle = '#ffb43d'; c.fillRect(x + bw * k, y, 1.5 * u, 12 * u); }); }
      /* toasts, banners, hints */
      G.toasts.forEach((t2, i) => { const a = t2.t < 0.2 ? t2.t / 0.2 : t2.t > 2 ? (2.4 - t2.t) / 0.4 : 1; c.globalAlpha = a; T(c, t2.s, w / 2, Math.max(h * 0.27, 172 * u) + i * 24 * u, 15 * u, t2.col, 'center', 'H', 'rgba(0,0,0,.7)', 4 * u); c.globalAlpha = 1; });
      if (G.banner) { const b = G.banner, a = b.t < 0.25 ? b.t / 0.25 : b.t > 2.7 ? (3.2 - b.t) / 0.5 : 1, s = 1 + (1 - Math.min(1, b.t / 0.25)) * 0.4; c.globalAlpha = a; c.save(); c.translate(w / 2, h * 0.4); c.scale(s, s); let bf = 40 * u; c.font = Math.round(bf) + 'px ' + TFONT; const bmw = c.measureText(b.s).width; if (bmw > w - 40) bf *= (w - 40) / bmw; T(c, b.s, 0, 0, bf, b.col, 'center', 'T', '#1a0a20', 6 * u); if (b.sub) T(c, b.sub, 0, 30 * u, 13 * u, '#ffffff', 'center', 'H', 'rgba(0,0,0,.7)', 4 * u); c.restore(); c.globalAlpha = 1; }
      if (G.hintT > 0 && G.hint) { c.globalAlpha = Math.min(1, G.hintT); c.font = '600 ' + Math.round(13 * u) + 'px ' + HFONT; const lines = wrapTxt(c, G.hint, Math.min(w - 40, 420 * u)); const bh = lines.length * 18 * u + 16 * u, by = touchMode ? h * 0.6 : h - bh - 30 * u, bw = Math.min(w - 30, 440 * u); RR(c, (w - bw) / 2, by, bw, bh, 10 * u, 'rgba(20,16,40,.78)', '#7ff6ff', 1.5 * u);
        gearIcon(c, (w - bw) / 2 + 14 * u, by + 14 * u, 6 * u, '#7ff6ff'); lines.forEach((l, i) => T(c, l, w / 2, by + 16 * u + i * 18 * u, 13 * u, '#e8f8ff', 'center', 'H')); c.globalAlpha = 1; }
      if (G.vendorNear >= 0 && !touchMode) T(c, 'Press E to open the VENDOR', w / 2, h * 0.58, 16 * u, '#ffd24a', 'center', 'H', 'rgba(0,0,0,.7)', 4 * u);
      /* hurt vignette */
      if (G.hurtT > 0 || P.hp <= 2) { const a = Math.max(G.hurtT, P.hp <= 2 ? 0.25 + 0.12 * Math.sin(G.t * 6) : 0); const g = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75); g.addColorStop(0, 'rgba(255,40,40,0)'); g.addColorStop(1, 'rgba(255,40,40,' + (a * 0.6).toFixed(3) + ')'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
      /* touch controls */
      layoutBtns(); if (touchMode) { BTN.forEach(b => { if (b.id === 'menu' || b.id === 'use') return; const held = (b.id === 'fire' && IN.fire) || (b.id === 'jump' && IN.jump); c.globalAlpha = held ? 0.85 : 0.6; c.fillStyle = b.id === 'fire' ? 'rgba(255,140,40,.55)' : b.id === 'time' ? (G.pulse <= 0 ? 'rgba(80,230,255,.55)' : 'rgba(60,80,110,.5)') : 'rgba(20,16,40,.55)'; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TA); c.fill(); c.lineWidth = 2.5 * u; c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke(); c.globalAlpha = 1;
          if (b.id === 'wpn') gunIcon(c, G.wi, b.x, b.y - 3 * u, b.r * 1.1); else if (b.id === 'ham') { c.save(); c.translate(b.x, b.y - 3 * u); c.rotate(-0.6); c.fillStyle = '#c9a070'; c.fillRect(-2 * u, -2 * u, 4 * u, 16 * u); c.fillStyle = G.golden ? '#ffd24a' : '#c4ccd8'; c.fillRect(-9 * u, -10 * u, 18 * u, 9 * u); c.restore(); }
          T(c, b.lab, b.x, b.y + (b.id === 'wpn' || b.id === 'ham' ? b.r * 0.55 : 0), (b.id === 'fire' ? 14 : 10) * u, '#fff', 'center', 'H', 'rgba(0,0,0,.6)', 3 * u); });
        const ub = BTN.find(b => b.id === 'use'); if (ub) btn(c, 'use', ub.x, ub.y, ub.w, ub.h, 'OPEN VENDOR', u, { hot: true, sz: 15 * u });
        if (TS.stick) { c.globalAlpha = 0.35; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(TS.stick.ox, TS.stick.oy, 52, 0, TA); c.fill(); c.globalAlpha = 0.8; c.beginPath(); const dx = TS.stick.x - TS.stick.ox, dy = TS.stick.y - TS.stick.oy, d = Math.hypot(dx, dy), k = d > 52 ? 52 / d : 1; c.arc(TS.stick.ox + dx * k, TS.stick.oy + dy * k, 22, 0, TA); c.fill(); c.globalAlpha = 1; }
        else if (G.t < 25) { c.globalAlpha = 0.25; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(80 * u, h - 90 * u, 46, 0, TA); c.stroke(); c.globalAlpha = 0.6; T(c, 'MOVE', 80 * u, h - 90 * u, 11 * u, '#fff', 'center', 'H'); T(c, 'drag right side to look', w * 0.62, h - 18 * u, 10 * u, 'rgba(255,255,255,.7)', 'center', 'H'); c.globalAlpha = 1; } }
      const mb = BTN.find(b => b.id === 'menu'); if (mb) { RR(c, mb.x, mb.y, mb.w, mb.h, 8 * u, 'rgba(20,16,40,.6)', 'rgba(255,255,255,.4)', 1.5); c.fillStyle = '#fff'; c.fillRect(mb.x + mb.w * 0.36, mb.y + mb.h * 0.28, mb.w * 0.09, mb.h * 0.44); c.fillRect(mb.x + mb.w * 0.55, mb.y + mb.h * 0.28, mb.w * 0.09, mb.h * 0.44); }
      if (!touchMode && G.t < 14) T(c, 'Click to aim with the mouse · P = pause + controls', w / 2, h - 12 * u, 11 * u, 'rgba(255,255,255,.8)', 'center', 'H', 'rgba(0,0,0,.6)', 3 * u);
      if (G.qs) drawQS(c, u);
    };
    const wrapTxt = (c, s, mw) => { const out = []; let line = ''; s.split(' ').forEach(wd => { const t2 = line ? line + ' ' + wd : wd; if (c.measureText(t2).width > mw && line) { out.push(line); line = wd; } else line = t2; }); if (line) out.push(line); return out; };
    const drawQS = (c, u) => { const w = self.w, h = self.h, cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.26; c.fillStyle = 'rgba(10,8,30,.55)'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,180,60,.6)'; c.lineWidth = 3 * u; c.beginPath(); c.arc(cx, cy, R, 0, TA); c.stroke(); T(c, 'QUICK SELECT', cx, cy, 16 * u, '#ffd24a', 'center', 'T', '#2a1a10', 4 * u);
      WPN.forEach((W, i) => { const a = -PI / 2 + i * PI / 2, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R, own = G.own[i], r = 40 * u; BTN.push({ id: 'qs' + i, x, y, r, fn: () => { if (own) { G.wi = i; snd('click'); G.qs = false; } else { snd('nope'); toast('Buy it at a VENDOR', '#ff9a8a'); } } });
        c.fillStyle = i === G.wi ? 'rgba(255,180,60,.9)' : own ? 'rgba(40,44,70,.95)' : 'rgba(30,30,40,.8)'; c.beginPath(); c.arc(x, y, r, 0, TA); c.fill(); c.strokeStyle = own ? W.col : '#555'; c.lineWidth = 3 * u; c.stroke(); c.globalAlpha = own ? 1 : 0.35; gunIcon(c, i, x, y - 6 * u, 40 * u); c.globalAlpha = 1;
        T(c, own ? W.name : '???', x, y + 18 * u, 10 * u, '#fff', 'center', 'H', 'rgba(0,0,0,.7)', 3 * u); if (own) T(c, G.ammo[i] + '', x, y + 30 * u, 9 * u, '#ffe08a', 'center', 'H'); T(c, '' + (i + 1), x - r * 0.7, y - r * 0.7, 11 * u, '#ffd24a', 'center', 'H', 'rgba(0,0,0,.7)', 3 * u); }); };
    const drawShop = (c) => { const w = self.w, h = self.h, u = cl(Math.min(w, h) / 420, 0.75, 1.3); c.fillStyle = 'rgba(10,8,30,.55)'; c.fillRect(0, 0, w, h); const pw = Math.min(w - 20, 460 * u), ph = Math.min(h - 20, 470 * u), x = (w - pw) / 2, y = (h - ph) / 2; panel(c, x, y, pw, ph, u);
      T(c, 'COGWORKS VENDOR', w / 2, y + 30 * u, 24 * u, '#ffd24a', 'center', 'T', '#2a1a10', 5 * u); gearIcon(c, x + pw - 90 * u, y + 58 * u, 9 * u); T(c, fmt(G.cogs), x + pw - 102 * u, y + 59 * u, 15 * u, '#ffe08a', 'right', 'H'); T(c, 'cogs', x + pw - 76 * u, y + 59 * u, 11 * u, '#c9cfe0', 'left', 'H');
      const rh = (ph - 140 * u) / 4; WPN.forEach((W, i) => { const ry = y + 76 * u + i * rh, own = G.own[i], sel = G.shopSel === i, lv = lvlOf(i); RR(c, x + 14 * u, ry, pw - 28 * u, rh - 8 * u, 10 * u, sel ? 'rgba(255,180,60,.22)' : 'rgba(0,0,0,.25)', sel ? '#ffd24a' : 'rgba(255,255,255,.12)', 1.5 * u);
        BTN.push({ id: 'row' + i, x: x + 14 * u, y: ry, w: pw - 150 * u, h: rh - 8 * u, fn: () => { G.shopSel = i; } }); gunIcon(c, i, x + 44 * u, ry + (rh - 8 * u) / 2, 44 * u);
        T(c, W.name + (own ? '  V' + (lv + 1) : ''), x + 76 * u, ry + 16 * u, 15 * u, W.col, 'left', 'H'); c.font = '600 ' + Math.round(10.5 * u) + 'px ' + HFONT; wrapTxt(c, W.desc, pw - 230 * u).slice(0, 2).forEach((l, k) => T(c, l, x + 76 * u, ry + 33 * u + k * 13 * u, 10.5 * u, '#c9cfe0', 'left'));
        const bw = 104 * u, bx = x + pw - 22 * u - bw, by = ry + (rh - 8 * u) / 2 - 18 * u; if (!own) btn(c, 'buy' + i, bx, by, bw, 36 * u, fmt(W.cost), u, { fn: () => shopBuy(i), dis: G.cogs < W.cost, sz: 15 * u });
        else { const need = maxAmmo(i) - G.ammo[i]; if (need > 0) btn(c, 'buy' + i, bx, by, bw, 36 * u, 'AMMO ' + fmt(need * W.price), u, { fn: () => shopBuy(i), dis: G.cogs < W.price, sz: 12 * u }); else T(c, 'FULL', bx + bw / 2, by + 18 * u, 14 * u, '#7fff9a', 'center', 'H'); } });
      btn(c, 'close', w / 2 - 80 * u, y + ph - 56 * u, 160 * u, 42 * u, 'DONE', u, { fn: () => { G.mode = 'play'; snd('click'); }, hot: true }); };
    const drawPause = (c) => { const w = self.w, h = self.h, u = cl(Math.min(w, h) / 420, 0.75, 1.3); c.fillStyle = 'rgba(10,8,30,.6)'; c.fillRect(0, 0, w, h); const pw = Math.min(w - 30, 330 * u), ph = (touchMode ? 300 : 410) * u, x = (w - pw) / 2, y = (h - ph) / 2; panel(c, x, y, pw, ph, u);
      if (!touchMode) ['WASD move · mouse look · click FIRE', 'Space JUMP, hold after a double jump to GLIDE', 'F / right-click HAMMER (in the air: slam)', 'E TIME pulse / open vendor · Q quick select · 1-4'].forEach((l, i) => T(c, l, w / 2, y + 276 * u + i * 26 * u, 11.5 * u, '#e8f8ff', 'center', 'H'));
      T(c, 'PAUSED', w / 2, y + 34 * u, 28 * u, '#ffd24a', 'center', 'T', '#2a1a10', 5 * u); T(c, 'Gold gears ' + G.gg.filter(Boolean).length + '/3 · time ' + fmtT(G.tm), w / 2, y + 66 * u, 12 * u, '#c9cfe0', 'center', 'H');
      btn(c, 'resume', x + 30 * u, y + 90 * u, pw - 60 * u, 46 * u, 'RESUME', u, { fn: () => { G.mode = 'play'; }, hot: true });
      btn(c, 'cpb', x + 30 * u, y + 148 * u, pw - 60 * u, 46 * u, 'LAST CHECKPOINT', u, { fn: () => { G.mode = 'play'; respawn(); }, sz: 16 * u });
      btn(c, 'quit', x + 30 * u, y + 206 * u, pw - 60 * u, 46 * u, 'SAVE & QUIT', u, { fn: () => { save(); G.mode = 'title'; self.state = 'ready'; SV = loadSV(); }, sz: 16 * u }); };
    const drawTitle = (c) => { const w = self.w, h = self.h, u = cl(Math.min(w, h) / 420, 0.75, 1.5), tt = performance.now() / 1000;
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(20,10,50,.55)'); g.addColorStop(0.45, 'rgba(20,10,50,0)'); g.addColorStop(1, 'rgba(20,10,50,.75)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      const ty = h * 0.2, big = Math.min(64 * u, w / 7.2); c.save(); c.translate(w / 2, ty); c.rotate(-0.04); T(c, 'PIP & TOCK', 0, Math.sin(tt * 1.5) * 3, big, '#ff9a2e', 'center', 'T', '#2a0f05', big * 0.2); c.restore();
      c.save(); c.translate(w / 2, ty + big * 0.95); c.rotate(-0.04); const sb = big * 0.62; c.shadowColor = '#c48bff'; c.shadowBlur = 18 * u; T(c, 'RIFT IN TIME', 0, 0, sb, '#e8d0ff', 'center', 'T', '#3a1060', sb * 0.2); c.shadowBlur = 0; c.restore();
      c.strokeStyle = 'rgba(230,200,255,.85)'; c.lineWidth = 2.5 * u; c.beginPath(); let x = w / 2 - sb * 3, y = ty + big * 0.95 + sb * 0.6; c.moveTo(x, y); for (let i = 0; i < 9; i++) { x += sb * 0.7; y += (i % 2 ? -1 : 1) * 5 * u; c.lineTo(x, y); } c.stroke();
      c.font = '700 ' + Math.round(12 * u) + 'px ' + HFONT; wrapTxt(c, 'Baron Grimgear is cracking time across the Mirelight Isles. Grab your hammer.', w - 40).forEach((l, i) => T(c, l, w / 2, ty + big * 1.95 + i * 16 * u, 12 * u, '#ffffff', 'center', 'H', 'rgba(0,0,0,.6)', 3 * u));
      const bw = Math.min(w - 60, 260 * u), bx = (w - bw) / 2; let by = h * 0.62; BTN = [];
      if (SV) { btn(c, 'cont', bx, by, bw, 54 * u, SV.beat ? 'CONTINUE (BEATEN)' : 'CONTINUE', u, { fn: () => startPlay(true), hot: true }); by += 66 * u; btn(c, 'new', bx, by, bw, 48 * u, 'NEW GAME', u, { fn: () => startPlay(false), sz: 18 * u }); by += 60 * u;
        if (SV.beat) { btn(c, 'ng', bx, by, bw, 44 * u, 'CHALLENGE MODE', u, { fn: () => { newGame(loadSV(), 1); G.mode = 'play'; self.state = 'run'; banner('CHALLENGE MODE', 'Tougher bots, double cogs, V5 guns', '#ff7a5a'); }, sz: 16 * u }); by += 56 * u; }
        T(c, fmt(SV.cogs) + ' cogs · gold gears ' + (SV.gg || []).filter(Boolean).length + '/3' + (SV.bestT ? ' · best ' + fmtT(SV.bestT) : ''), w / 2, by + 6 * u, 11 * u, '#ffe08a', 'center', 'H', 'rgba(0,0,0,.6)', 3 * u); }
      else btn(c, 'play', bx, by, bw, 58 * u, 'PLAY', u, { fn: () => startPlay(false), hot: true, sz: 26 * u });
      T(c, 'A GREGSNAP ORIGINAL', w / 2, h - 18 * u, 10 * u, 'rgba(255,255,255,.6)', 'center', 'H'); };
    const drawWin = (c) => { const w = self.w, h = self.h, u = cl(Math.min(w, h) / 420, 0.75, 1.3), W = G.win; c.fillStyle = 'rgba(10,8,30,' + Math.min(0.65, W.t * 0.5).toFixed(2) + ')'; c.fillRect(0, 0, w, h); if (W.t < 0.6) return;
      const pw = Math.min(w - 30, 360 * u), ph = 330 * u, x = (w - pw) / 2, y = (h - ph) / 2; panel(c, x, y, pw, ph, u); T(c, 'PLANET SAVED!', w / 2, y + 38 * u, 30 * u, '#ffd24a', 'center', 'T', '#2a1a10', 6 * u); T(c, 'The Rift is sealed. Tock says: tick tock, nice job.', w / 2, y + 70 * u, 11.5 * u, '#e8f8ff', 'center', 'H');
      [['TIME', fmtT(W.time)], ['COGS COLLECTED', fmt(W.cogs)], ['GOLD GEARS', G.gg.filter(Boolean).length + ' / 3'], ['BEST TIME', fmtT(G.bestT)]].forEach(([a, b], i) => { T(c, a, x + 30 * u, y + 106 * u + i * 28 * u, 13 * u, '#c9cfe0', 'left', 'H'); T(c, b, x + pw - 30 * u, y + 106 * u + i * 28 * u, 16 * u, '#ffffff', 'right', 'H'); });
      BTN = []; btn(c, 'ng', x + 24 * u, y + ph - 108 * u, pw - 48 * u, 44 * u, 'CHALLENGE MODE', u, { fn: () => { newGame(loadSV(), 1); G.mode = 'play'; self.state = 'run'; banner('CHALLENGE MODE', 'Tougher bots, double cogs, V5 guns', '#ff7a5a'); }, hot: true, sz: 17 * u });
      btn(c, 'ttl', x + 24 * u, y + ph - 56 * u, pw - 48 * u, 40 * u, 'TITLE SCREEN', u, { fn: () => { G.mode = 'title'; self.state = 'ready'; SV = loadSV(); }, sz: 15 * u }); };

    /* ---------- the game object ---------- */
    const self = Object.assign({
      sk, title: 'Pip & Tock: Rift in Time', hold: true, noVeil: true,
      how: 'Phones: left side moves, right side looks, FIRE / JUMP / HAMMER / TIME buttons, GUNS opens quick select. PC: WASD, mouse, click to fire, Space jump (hold after a double jump to glide), F or right-click hammer, E time pulse / vendor, Q quick select, 1-4 guns.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      layout() {}, reset() {},
      enter() { for (const k in keys) keys[k] = false; IN.fire = false; IN.jump = false; TS.stick = TS.look = TS.fire = TS.jump = null; SV = loadSV(); },
      bind(cv) { bindIt(cv); },
      key(e) { const down = e.type === 'keydown'; return keyIt(e, down); },
      tick(dt) { if (!G || G.mode === 'title' || G.mode === 'pause' || G.mode === 'shop') { if (G && G.mode === 'shop') { G.t += dt; } return; }
        if (G.mode === 'win') { G.win.t += dt; stepWorld(dt * 0.5); stepCam(dt); return; }
        try { this.step(dt); } catch (err) { if (!this._tErr) { this._tErr = 1; console.error(err); } } },
      step(dt) { readKeys(); let d = dt * (G.qs ? 0.15 : 1); const list = (solids(), ALLS()); const n = d > 0.034 ? 2 : 1; for (let i = 0; i < n; i++) { const s = d / n; stepWorld(s); G.lockT = pickTarget(); stepPlayer(s, list); stepShots(s, list); stepCogs(s, list); } stepCam(d);
        if (G.combo === 0) G.combo = 0; },
      draw() { const c = this.ctx, w = this.w, h = this.h; BTN = [];
        c.fillStyle = '#1a1040'; c.fillRect(0, 0, w, h);
        if (!initGL()) { T(c, 'This device cannot run WebGL, which Pip & Tock needs.', w / 2, h / 2, 13, '#ffffff', 'center', 'H'); return; }
        if (!G || G.mode === 'title') { if (!G) { newGame(null, 0); G.mode = 'title'; } const tt = performance.now() / 1000, a = tt * 0.08, e = [Math.sin(a) * 20, 7 + Math.sin(tt * 0.3) * 1.5, Math.cos(a) * 20 + 8];
          G.t = tt; const P = G.P; P.x = 0; P.y = 0; P.z = 3; P.yaw = Math.atan2(e[0] - P.x, e[2] - P.z); P.run = 0; P.ground = true; P.grind = null; P.dead = 0; P.inv = 0; render(e, [0, 1.6, 4], true); c.drawImage(glc, 0, 0, w, h); drawTitle(c); return; }
        const C = G.cam, cp = Math.cos(C.pitch), fwd = [Math.sin(C.yaw) * cp, -Math.sin(C.pitch), Math.cos(C.yaw) * cp], tgt = [C.tx, C.ty, C.tz], sh = G.shake * 0.25;
        let dist = C.dist; const eye = [tgt[0] - fwd[0] * dist + rr(-sh, sh), Math.max(tgt[1] - fwd[1] * dist, -6) + rr(-sh, sh), tgt[2] - fwd[2] * dist];
        render(eye, [tgt[0] + fwd[0] * 4, tgt[1] + fwd[1] * 4 + 0.2, tgt[2] + fwd[2] * 4]); c.drawImage(glc, 0, 0, w, h);
        if (G.mode === 'win') { drawWin(c); return; }
        drawHUD(c); if (G.mode === 'shop') drawShop(c); else if (G.mode === 'pause') drawPause(c); }
    }, MIX);
    { let sl = null; Object.defineProperty(self, '_sleep', { configurable: true, get() { return () => { if (glc) { glc.width = 1; glc.height = 1; } if (G && G.mode === 'play') { G.mode = 'pause'; } if (sl) sl(); }; }, set(f) { sl = f; } }); }
    self._dbg = { get G() { return G; }, newGame, respawn, CPS, RAIL, railAt, SOL, startPlay, pulse, fire, hammer, IN, keys, WPN, lvlOf, openShop, shopBuy, get BTN() { return BTN; }, setTouch(v) { touchMode = v; } };
    return self;
  }
  skin('rift', { bg: ['#2a1f5c', '#120d2e'], pat: 'none', fg: '#ffffff', dim: '#c9b8ff', panel: '#262a40', pfg: '#ffffff', dark: true, line: '#ffb43d', lw: 0, r: 14, pal: ['#ff9a2e', '#7ff6ff', '#c48bff', '#ffd24a'], good: '#7fff9a', bad: '#ff5a5a',
    font: '"Luckiest Guy","Titan One",Impact,sans-serif', fw: 400, fs: 1.05, mono: '"Chakra Petch","Courier New",monospace', mw: 600, ms: 0.9, veil: 'rgba(20,10,50,.6)', vfg: '#ffffff',
    slide: 'linear-gradient(180deg,#2a1f5c,#5a2a6a)', sbgc: '#2a1f5c', sfg: '#ffffff', sdim: '#e0c8ff', stag: '#ffb43d', tsize: 26, tfw: 400, tls: '.03em', frame: '' });
  NEW_SLIDES.push(mk(makeRift(SKINS.rift), 'Pip & Tock: Rift in Time', SKINS.rift, '3D action platformer. A red panda mechanic and his clock robot vs Baron Grimgear: blast bots for cogs, buy and level up 4 wild guns, grind rails, glide, rewind broken bridges with time pulses, and take down a giant crab walker.', '#3d #platformer #shooter #action', 21.4e9, 6.8e9, 4.1e9, 'rift'));

