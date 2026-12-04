  /* ===== Cliffhangers: co-op island climbing (inspired by co-op climbing games like PEAK; original art, names and island).
     Lost scouts climb a mysterious island from the beach to the volcano summit and light a flare for rescue. Side view.
     Stamina (green) drains while you climb and refills on solid ground; hunger, injury, cold and poison eat into the top
     of the bar (PEAK-style). Biomes: The Shore, The Tangle, then Frostback (snow, wind, ice) OR Sunscar Mesa (heat, cactus,
     scorpions) depending on the day, then The Kiln (geysers, rising lava). Campfires between biomes are checkpoints.
     World: 30 x 700 cell grid from a seed using only integer hashing + arithmetic (identical on every phone). Terrain art:
     grid outlines traced per 16-row band, corners rounded (Chaikin with an absolute cut, band seams fixed) and jittered,
     drawn as Path2D every frame (no big cached canvases). Online co-op via GregNet (mpKind 'cliff', up to 4 scouts): every
     phone moves its own scout and sends it 15x a second; the host relays everyone and arbitrates pickups / suitcases. ===== */
  function makeCliff(sk) {
    const KEY = 'cliffhangers', MW = 30, MH = 700, BR = 16, SUM = 672;
    const SV = Object.assign({ best: 0, wins: 0, hi: 0, rnd: 0 }, QG.load(KEY, null) || {});
    const save = () => QG.save(KEY, SV);
    const FT = '"Titan One","Luckiest Guy","Fredoka",sans-serif', FU = '"Fredoka","Nunito",system-ui,sans-serif';
    const F = (s, f, wt) => (wt || 700) + ' ' + Math.max(7, Math.round(s)) + 'px ' + (f || FU);
    /* ---------- deterministic noise (integer hashing + arithmetic only) ---------- */
    const hsh = (a, b, s) => { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(s | 0, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1103515245); h ^= h >>> 16; h = Math.imul(h, 2246822519 | 0); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
    const vn = (x, s) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hsh(i, 7, s) * (1 - u) + hsh(i + 1, 7, s) * u; };
    const lerp = (a, b, t) => a + (b - a) * t;
    const hex = s => { const n = parseInt(s.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
    const mixc = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + [0, 1, 2].map(i => Math.round(lerp(A[i], B[i], clamp(t, 0, 1))).toString(16).padStart(2, '0')).join(''); };
    const rgba = (h, a) => { const A = hex(h); return 'rgba(' + A[0] + ',' + A[1] + ',' + A[2] + ',' + a + ')'; };
    /* ---------- biomes ---------- */
    const BIO = {
      shore: { n: 'THE SHORE', rock: '#8c7d6c', rock2: '#5e5246', lit: '#f3d9ae', cap: '#86c95a', cap2: '#5a9e3a', under: '#3a3029', tex: 'rgba(255,240,215,.13)', tint: '#ffd9a0' },
      tangle: { n: 'THE TANGLE', rock: '#56614b', rock2: '#353d2e', lit: '#c9e3a0', cap: '#4fa83a', cap2: '#2f7a26', under: '#232a1f', tex: 'rgba(210,255,190,.10)', tint: '#a8ffb0' },
      frost: { n: 'FROSTBACK', rock: '#6d7c91', rock2: '#46526a', lit: '#e6f2ff', cap: '#f6faff', cap2: '#cfe0f5', under: '#2c3446', tex: 'rgba(230,245,255,.16)', tint: '#cfe6ff' },
      mesa: { n: 'SUNSCAR MESA', rock: '#c26a3e', rock2: '#8a4126', lit: '#ffd39a', cap: '#e8b878', cap2: '#c48a50', under: '#5a2a18', tex: 'rgba(255,220,180,.16)', tint: '#ffc890' },
      sand: { n: 'THE SHORE', rock: '#e2c48a', rock2: '#c9a86e', lit: '#fff0c8', cap: '#f8ead0', cap2: '#ead2a0', under: '#a8885a', tex: 'rgba(255,255,255,.2)', tint: '#ffe0a0' },
      kiln: { n: 'THE KILN', rock: '#3a3236', rock2: '#1f1a1d', lit: '#ff9a62', cap: '#56484a', cap2: '#3a2e30', under: '#120e10', tex: 'rgba(255,140,80,.12)', tint: '#ff8a5a' },
    };
    const CAMPS = [140, 310, 490];
    /* ---------- items ---------- */
    const ITEM = {
      mix: { n: 'TRAIL MIX', c: '#c98a3a', d: 'Less hungry.' }, band: { n: 'BANDAGE', c: '#f4efe6', d: 'Heals injuries.' },
      heat: { n: 'HEAT PACK', c: '#ff7a3a', d: 'Warms you up.' }, anti: { n: 'ANTIDOTE', c: '#8a5ad8', d: 'Cures poison.' },
      drink: { n: 'ENERGY DRINK', c: '#3ad0ff', d: 'Bonus stamina.' }, piton: { n: 'PITON', c: '#b8c2cc', d: 'Hammer into a wall while climbing: a rest hold.' },
      rope: { n: 'ROPE', c: '#d8b070', d: 'Drop it from a ledge edge.' },
      b0: { n: 'RED BERRY', c: '#e2364a' }, b1: { n: 'BLUE BERRY', c: '#3a6ee8' }, b2: { n: 'GOLD BERRY', c: '#f2c230' }, b3: { n: 'PLUM BERRY', c: '#9a3ad0' },
    };
    const BERRYFX = { feed: 'FILLING', poison: 'POISON', energy: 'ZINGY', warm: 'WARMING' };
    const LOOT = [['mix', 22], ['band', 16], ['drink', 14], ['piton', 18], ['rope', 12], ['heat', 10], ['anti', 8]];
    const JACK = [['#e8573b', '#b23a24', '#ffd25a'], ['#3b8de8', '#2463b0', '#ff8a5a'], ['#f2b632', '#c4861a', '#5ab8ff'], ['#53b86a', '#33884a', '#ff6aa8']];
    /* ---------- world ---------- */
    let WD = null;
    function gen(seed, day) {
      const R = mulberry(seed | 0), mid = (day & 1) ? 'mesa' : 'frost';
      const g = new Uint8Array(MW * MH);
      const ri = a => MH - 1 - a;
      const setA = (x, a, v) => { if (x >= 0 && x < MW && a >= 0 && a < MH) g[ri(a) * MW + x] = v; };
      const getA = (x, a) => (x < 0 || x >= MW || a < 0) ? 0 : a >= MH ? 0 : g[ri(a) * MW + x];
      const bioA = a => a >= 490 ? 'kiln' : a >= 310 ? mid : a >= 140 ? 'tangle' : 'shore';
      const BASE = { shore: 10, tangle: 11, frost: 12, mesa: 10, kiln: 11 };
      const T = new Int16Array(MH), RR = new Int16Array(MH), STEP = new Uint8Array(MH);
      /* the face is a staircase: ledges are steps where the face recedes (you mantle straight onto them),
         and it creeps back out through 1-2 cell lips, so there are never wide roofs over the climb */
      let t = 9, since = 0, nextL = 6, run = 0, cool = 0;
      for (let a = 0; a < MH; a++) {
        const b = bioA(a);
        let tgt = BASE[b] + (vn(a / 30, seed + 11) - 0.5) * 6;
        if (CAMPS.some(c => c > a && c - a < 26)) tgt = 16;
        if (a > 628) tgt = 9;
        if (a >= 4 && a < SUM) {
          if (CAMPS.includes(a)) { const d = Math.max(6, t - 6); t = Math.max(5, t - d); since = 0; STEP[a] = d; run = 0; cool = 2; }
          else if (since >= nextL && a < SUM - 3) {
            const big = R() < (b === 'mesa' ? 0.35 : 0.18), d = big ? 4 + (R() * 3 | 0) : 2 + (R() * 2.2 | 0);
            if (t - d >= 6) { t -= d; STEP[a] = d; since = 0; nextL = (b === 'mesa' ? 6 : 5) + (R() * 4 | 0); run = 0; cool = 1; }
            else { since = nextL - 2; }
          } else {
            const pO = t < tgt ? 0.48 : 0.12;
            if (run < 2 && cool <= 0 && t < 16 && R() < pO) { t++; run++; if (run >= 2 || R() < 0.45) { cool = 2; run = 0; } }
            else { run = 0; cool--; }
            since++;
          }
        }
        if (a > 630) RR[a] = Math.round(Math.min(1, (a - 630) / 42) * 4.4);
        T[a] = clamp(t, 5, 17);
      }
      for (let a = 0; a < SUM; a++) for (let x = MW - T[a]; x < MW - RR[a]; x++) setA(x, a, 1);
      for (let a = 0; a < 3; a++) for (let x = 0; x < MW; x++) setA(x, a, 1);
      const faceAt = a => MW - T[clamp(a, 0, MH - 1)];
      const ledges = [];
      /* buttress pillars standing on the wide steps */
      for (let a = 8; a < 640; a++) {
        if (STEP[a] < 4 || CAMPS.includes(a) || R() > 0.55) continue;
        const x0 = faceAt(a - 1), wdt = R() < 0.5 ? 1 : 2, len = 3 + (R() * 7 | 0);
        if (faceAt(a) - (x0 + wdt) < 2) continue;
        let L = 0; while (L < len && faceAt(a + L) - (x0 + wdt) >= 2 && faceAt(a + L + 1) - (x0 + wdt) >= 2) L++;
        if (L < 3) continue;
        for (let q = 0; q < L; q++) for (let x = x0; x < x0 + wdt; x++) setA(x, a + q, 1);
        ledges.push({ x0, x1: x0 + wdt, a: a + L, top: 1 });
      }
      /* little caves cut into the face */
      for (let q = 20; q < 630; q += 16 + (R() * 14 | 0)) { const f = faceAt(q); if (getA(f, q - 1) && getA(f + 1, q - 1) && getA(f + 2, q + 2) && getA(f, q + 2) && T[q + 1] <= T[q]) { for (let x = f; x < f + 2; x++) { setA(x, q, 0); setA(x, q + 1, 0); } } }
      /* camps: a wide shelf with room above */
      const camps = CAMPS.map((ca, i) => {
        const x0 = Math.max(2, faceAt(ca - 1)), face = faceAt(ca);
        for (let k = 0; k < 6; k++) for (let x = x0; x < MW; x++) if (x < faceAt(ca + k)) setA(x, ca + k, 0);
        return { id: 'f' + i, x: x0 + (face - x0) * 0.45, y: MH - ca, a: ca, lit: false, bio: bioA(ca + 2), x0, x1: face };
      });
      /* summit flat top */
      const st = SUM - 1; let sx0 = MW, sx1 = 0; for (let x = 0; x < MW; x++) if (getA(x, st)) { sx0 = Math.min(sx0, x); sx1 = Math.max(sx1, x + 1); }
      const flare = { x: (sx0 + sx1) / 2, y: MH - SUM, lit: false };
      /* ice on frostback faces */
      if (mid === 'frost') for (let q = 310; q < 490; q++) { if (vn(q / 9, seed + 41) > 0.52) { const f = faceAt(q); if (getA(f, q)) setA(f, q, 2); if (getA(f + 1, q) && R() < 0.5) setA(f + 1, q, 2); } }
      const solid = (x, aa) => getA(x, aa) > 0;
      /* seal air pockets that the open sky can't reach */
      { const seen = new Uint8Array(MW * MH), st = []; for (let x = 0; x < MW; x++) { st.push(x); seen[x] = 1; } for (let y = 0; y < MH; y++) { const k = y * MW; if (!g[k] && !seen[k]) { seen[k] = 1; st.push(k); } }
        while (st.length) { const k = st.pop(), x = k % MW, y = (k / MW) | 0; const nb = [x > 0 ? k - 1 : -1, x < MW - 1 ? k + 1 : -1, y > 0 ? k - MW : -1, y < MH - 1 ? k + MW : -1]; for (const n of nb) if (n >= 0 && !seen[n] && !g[n]) { seen[n] = 1; st.push(n); } }
        for (let k = 0; k < MW * MH; k++) if (!g[k] && !seen[k]) g[k] = 1; }
      /* tidy: no lone floating cells, no pinholes */
      for (let q = 3; q < MH - 1; q++) for (let x = 0; x < MW; x++) { const n = (solid(x - 1, q) ? 1 : 0) + (solid(x + 1, q) ? 1 : 0) + (solid(x, q - 1) ? 1 : 0) + (solid(x, q + 1) ? 1 : 0); if (solid(x, q) && n === 0) setA(x, q, 0); else if (!solid(x, q) && n === 4 && x > 0 && x < MW - 1) setA(x, q, 1); }
      /* a rest spot at least every 9 rows (a full stamina bar climbs ~12): cut a small alcove into the face */
      for (let it = 0; it < 120; it++) {
        let last = 3, fix = 0;
        for (let q = 4; q < SUM - 1; q++) {
          let st = false; const xm = Math.min(MW, MW - T[q] + 3); for (let x = 0; x < xm && !st; x++) if (!solid(x, q) && !solid(x, q + 1) && solid(x, q - 1)) st = true;
          if (!st) continue;
          if (q - last > 9) {
            for (let m = last + 6; m > last + 2 && !fix; m--) { const x = MW - T[m]; if (solid(x, m - 1) && solid(x, m) && solid(x, m + 1) && !solid(x - 1, m) && !solid(x - 1, m + 1) && x < MW - 2) { setA(x, m, 0); setA(x, m + 1, 0); if (R() < 0.5 && solid(x + 1, m - 1)) { setA(x + 1, m, 0); setA(x + 1, m + 1, 0); } fix = 1; } }
            if (!fix) { const m = last + 5, x = MW - T[m]; for (let k = -1; k < 2; k++) setA(x + k, m - 1, 1); setA(x - 1, m, 0); setA(x - 1, m + 1, 0); fix = 1; }
            break;
          }
          last = q;
        }
        if (!fix) break;
      }
      /* fill air a scout can't fit into: keep only cells of 2-tall spaces reachable from the open sky */
      { const air = k => k >= 0 && k < MW * MH && !g[k];
        const fit = k => air(k) && air(k - MW) && k - MW >= 0;
        const seen = new Uint8Array(MW * MH), keep = new Uint8Array(MW * MH), st = [];
        for (let x = 0; x < MW; x++) { const k = MW + x; if (fit(k)) { seen[k] = 1; st.push(k); } }
        while (st.length) { const k = st.pop(), x = k % MW; keep[k] = 1; keep[k - MW] = 1; for (const n of [x > 0 ? k - 1 : -1, x < MW - 1 ? k + 1 : -1, k - MW, k + MW]) if (n >= MW && n < MW * MH && !seen[n] && fit(n)) { seen[n] = 1; st.push(n); } }
        for (let k = MW; k < MW * MH; k++) if (!g[k] && !keep[k]) g[k] = 1; }
      /* standing surfaces */
      const surf = [];
      for (let q = 3; q < MH - 2; q++) {
        let run = -1;
        for (let x = 0; x <= MW; x++) {
          const ok = x < MW && !solid(x, q) && !solid(x, q + 1) && solid(x, q - 1);
          if (ok && run < 0) run = x; if (!ok && run >= 0) { surf.push({ x0: run, x1: x, a: q, b: bioA(q) }); run = -1; }
        }
      }
      const nearCamp = s => CAMPS.some(c => Math.abs(c - s.a) < 3) || s.a < 5 || s.a > SUM - 2;
      const deco = [], haz = [], cases = [], bushes = [], crit = [], vines = [], falls = [], geys = [];
      let id = 0;
      for (const s of surf) {
        const L = s.x1 - s.x0, y = MH - s.a, b = s.b;
        for (let x = s.x0; x < s.x1; x++) {
          const r = R();
          if (b === 'shore') { if (r < 0.5) deco.push({ k: 'tuft', x: x + R(), y, s: 0.7 + R() * 0.5 }); else if (r < 0.58) deco.push({ k: 'shell', x: x + R(), y }); }
          else if (b === 'tangle') { if (r < 0.55) deco.push({ k: 'fern', x: x + R(), y, s: 0.7 + R() * 0.6 }); else if (r < 0.66) deco.push({ k: 'shroom', x: x + R(), y, s: 0.6 + R() * 0.4 }); else if (r < 0.74) deco.push({ k: 'flower', x: x + R(), y, c: ['#ff5f8a', '#ffd23f', '#ffffff'][R() * 3 | 0] }); }
          else if (b === 'frost') { if (r < 0.28) deco.push({ k: 'drift', x: x + R(), y, s: 0.6 + R() * 0.6 }); }
          else if (b === 'mesa') { if (r < 0.3) deco.push({ k: 'dry', x: x + R(), y, s: 0.6 + R() * 0.5 }); else if (r < 0.38) deco.push({ k: 'pebble', x: x + R(), y }); }
          else { if (r < 0.22) deco.push({ k: 'vent', x: x + R(), y, s: 0.6 + R() * 0.5 }); else if (r < 0.3) deco.push({ k: 'pebble', x: x + R(), y, dark: 1 }); }
        }
        if (nearCamp(s)) continue;
        const cx = s.x0 + L * (0.25 + R() * 0.5);
        if (L >= 3 && b === 'shore' && R() < 0.35) deco.push({ k: 'palm', x: cx, y, s: 0.9 + R() * 0.4, f: R() < 0.5 ? -1 : 1 });
        if (L >= 3 && b === 'tangle' && R() < 0.3) deco.push({ k: 'tree', x: cx, y, s: 0.9 + R() * 0.5 });
        if (L >= 3 && b === 'frost' && R() < 0.45) deco.push({ k: 'pine', x: cx, y, s: 0.8 + R() * 0.6 });
        if (L >= 4 && b === 'mesa' && R() < 0.25) deco.push({ k: 'hoodoo', x: cx, y, s: 0.8 + R() * 0.4 });
        const hx = s.x0 + 0.5 + R() * (L - 1);
        if (L >= 3 && b === 'tangle' && R() < 0.16) haz.push({ k: 'thorn', x: hx, y, w: 1.1 });
        if (L >= 2 && b === 'shore' && s.a > 6 && R() < 0.14) haz.push({ k: 'urchin', x: hx, y, w: 0.5 });
        if (L >= 2 && b === 'mesa' && R() < 0.24) haz.push({ k: 'cactus', x: hx, y, w: 0.5, s: 0.8 + R() * 0.5 });
        if (L >= 3 && b === 'kiln' && R() < 0.22) geys.push({ id: id++, x: hx, y, ph: R() * 6 });
        if (L >= 5 && (b === 'shore' || b === 'mesa') && R() < 0.45) crit.push({ k: b === 'shore' ? 'crab' : 'scorp', x0: s.x0 + 0.4, x1: s.x1 - 0.4, y, ph: R() * 2, sp: 0.8 + R() * 0.6 });
      }
      /* suitcases + berry bushes on roomy surfaces, spread through each biome */
      const room = surf.filter(s => s.x1 - s.x0 >= 3 && !nearCamp(s));
      [[6, 136], [144, 306], [314, 486], [494, 660]].forEach(([lo, hi], bi) => {
        const pool = room.filter(s => s.a >= lo && s.a < hi);
        for (let k = 0; k < 5 && pool.length; k++) { const band = pool.filter(s => s.a >= lo + (hi - lo) * k / 5 && s.a < lo + (hi - lo) * (k + 1) / 5); const s = (band.length ? band : pool)[R() * (band.length || pool.length) | 0]; cases.push({ id: 's' + cases.length, x: s.x0 + 0.5 + R() * (s.x1 - s.x0 - 1), y: MH - s.a, open: false, t: 0, bi }); }
        const nb = [2, 6, 2, 1][bi];
        for (let k = 0; k < nb && pool.length; k++) { const s = pool[R() * pool.length | 0]; bushes.push({ id: 'b' + bushes.length, x: s.x0 + 0.5 + R() * (s.x1 - s.x0 - 1), y: MH - s.a, c: R() * 4 | 0, left: 2 }); }
      });
      /* vines (tangle), icicles (frost) under overhangs; waterfalls in the tangle */
      for (let q = 140; q < 490; q++) {
        for (let x = 1; x < MW - 1; x++) {
          if (!(solid(x, q) && !solid(x, q - 1) && !solid(x, q - 2))) continue;
          const b = bioA(q);
          if (b === 'tangle' && R() < 0.12) { let L = 0; while (L < 9 && !solid(x, q - 1 - L)) L++; if (L >= 3) vines.push({ x: x + 0.5, y0: MH - q, y1: MH - q + Math.min(L - 0.5, 4 + R() * 5), ph: R() * 6 }); }
          if (b === 'frost' && R() < 0.3) deco.push({ k: 'icicle', x: x + 0.5, y: MH - q, s: 0.4 + R() * 0.6 });
        }
      }
      for (let k = 0; k < 3; k++) { const q = 170 + k * 45 + (R() * 20 | 0), f = faceAt(q); let L = 0; while (L < 30 && !solid(f - 1, q - L)) L++; falls.push({ x: f, y0: MH - q - 1, y1: MH - q + L, w: 0.9 }); }
      /* berry effects are shuffled per island */
      const fx = shufR(['feed', 'poison', 'energy', 'warm'], R);
      const spawnX = Math.max(5, faceAt(4) - 6);
      return { spawnX, seed, day, mid, g, T, camps, flare, deco, haz, cases, bushes, crit, vines, falls, geys, ledges, surf, fx, bands: new Map(), sx0, sx1 };
    }
    function shufR(a, R) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
    const bioOf = a => a >= 490 ? 'kiln' : a >= 310 ? (WD ? WD.mid : 'frost') : a >= 140 ? 'tangle' : 'shore';
    const cellAt = (cx, cy) => { if (cy < 0) return 0; if (cy >= MH) return 1; if (cx < 0 || cx >= MW) return 9; return WD.g[cy * MW + cx]; };
    const solidC = (cx, cy) => cellAt(cx, cy) > 0;
    const climbC = (cx, cy) => { const v = cellAt(cx, cy); return v > 0 && v !== 9; };
    /* ---------- terrain mesh: one band of rows -> smoothed outline paths ---------- */
    function rowCol(y) {
      const a = MH - y; if (a <= 3) return a === 3 ? '#e8cc92' : '#d9b97c'; let b = bioOf(a), t = 0, b2 = b;
      for (const c of CAMPS) { const d = a - c; if (d > -5 && d < 5) { b = bioOf(c - 1); b2 = bioOf(c + 1); t = (d + 5) / 10; } }
      const A = BIO[b], B = BIO[b2], base = mixc(A.rock, B.rock, t);
      if ((b === 'mesa' || b2 === 'mesa') && WD) { const k = hsh(y, 3, WD.seed); return mixc(base, k < 0.33 ? '#e08a52' : k < 0.66 ? '#a9502d' : '#d4a070', 0.55 * (b === 'mesa' ? 1 - t : t)); }
      return base;
    }
    function band(bi) {
      if (WD.bands.has(bi)) return WD.bands.get(bi);
      const r0 = bi * BR, r1 = Math.min(MH, r0 + BR), g = WD.g;
      const S = (x, y) => x >= 0 && x < MW && y >= 0 && y < MH && g[y * MW + x] > 0;
      const E = [];
      for (let y = r0; y < r1; y++) for (let x = 0; x < MW; x++) {
        if (!S(x, y)) continue;
        const up = y === r0 ? (S(x, y - 1) ? 2 : 1) : (S(x, y - 1) ? 0 : 1), dn = y === r1 - 1 ? (S(x, y + 1) ? 2 : 1) : (S(x, y + 1) ? 0 : 1);
        const lf = x === 0 ? 2 : (S(x - 1, y) ? 0 : 1), rt = x === MW - 1 ? 2 : (S(x + 1, y) ? 0 : 1);
        if (up) E.push([x, y, x + 1, y, up === 2]);
        if (rt) E.push([x + 1, y, x + 1, y + 1, rt === 2]);
        if (dn) E.push([x + 1, y + 1, x, y + 1, dn === 2]);
        if (lf) E.push([x, y + 1, x, y, lf === 2]);
      }
      const key = (x, y) => x * 4096 + y, out = new Map();
      E.forEach((e, i) => { const k = key(e[0], e[1]); if (!out.has(k)) out.set(k, []); out.get(k).push(i); });
      const used = new Uint8Array(E.length), loops = [];
      for (let i = 0; i < E.length; i++) {
        if (used[i]) continue;
        const pts = [], seam = []; let j = i;
        while (j >= 0 && !used[j]) {
          used[j] = 1; const e = E[j]; pts.push([e[0], e[1]]); seam.push(e[4]);
          const cand = out.get(key(e[2], e[3])) || []; let nx = -1;
          if (cand.length === 1) nx = cand[0];
          else { const dx = e[2] - e[0], dy = e[3] - e[1]; let best = -9; for (const c of cand) { if (used[c]) continue; const f = E[c], ex = f[2] - f[0], ey = f[3] - f[1], cr = dx * ey - dy * ex; const sc = cr > 0 ? 2 : cr === 0 ? 1 : 0; if (sc > best) { best = sc; nx = c; } } }
          j = nx;
        }
        /* merge collinear runs */
        const P = [], Q = [];
        for (let k = 0; k < pts.length; k++) {
          const a0 = pts[(k - 1 + pts.length) % pts.length], b0 = pts[k], c0 = pts[(k + 1) % pts.length];
          const col = (b0[0] - a0[0]) * (c0[1] - b0[1]) - (b0[1] - a0[1]) * (c0[0] - b0[0]) === 0 && seam[(k - 1 + pts.length) % pts.length] === seam[k];
          if (!col) { P.push(b0.slice()); Q.push(seam[k]); }
        }
        if (P.length < 3) continue;
        loops.push(smooth(P, Q));
      }
      for (const L of loops) for (const q of L.p) { if (q[1] === r0) q[1] -= 0.06; else if (q[1] === r1) q[1] += 0.06; if (q[0] === MW) q[0] += 0.06; else if (q[0] === 0) q[0] -= 0.06; }
      const fill = new Path2D(), top = {}, lit = new Path2D(), dark = new Path2D(), under = new Path2D(), edge = new Path2D();
      for (const L of loops) {
        const n = L.p.length; fill.moveTo(L.p[0][0], L.p[0][1]); for (let k = 1; k < n; k++) fill.lineTo(L.p[k][0], L.p[k][1]); fill.closePath();
        for (let k = 0; k < n; k++) {
          if (L.s[k]) continue; const A = L.p[k], B = L.p[(k + 1) % n], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l;
          edge.moveTo(A[0], A[1]); edge.lineTo(B[0], B[1]);
          let P2;
          if (ny < -0.55) { const yy = (A[1] + B[1]) / 2, bb = yy > MH - 3.5 ? 'sand' : bioOf(MH - yy + 0.5); P2 = top[bb] || (top[bb] = new Path2D()); }
          else if (ny > 0.55) P2 = under; else if (nx < 0) P2 = lit; else P2 = dark;
          P2.moveTo(A[0], A[1]); P2.lineTo(B[0], B[1]);
        }
      }
      /* rock texture: strata strokes and cracks inside solid cells */
      const tex = new Path2D(), glow = new Path2D(), sd = WD.seed;
      for (let y = r0; y < r1; y++) for (let x = 0; x < MW; x++) {
        if (!S(x, y)) continue; const r = hsh(x, y, sd + 5), b = bioOf(MH - y);
        if (b === 'mesa') { if (r < 0.7) { const yy = y + 0.3 + hsh(x, y, sd + 6) * 0.4; tex.moveTo(x, yy); tex.lineTo(x + 1, yy + (hsh(x + 1, y, sd + 6) - 0.5) * 0.2); } }
        else if (b === 'kiln') {
          if (r < 0.3) { let x0 = x + hsh(x, y, sd + 7), y0 = y + hsh(x, y, sd + 8), an = hsh(x, y, sd + 11) * TAU; const P = r < 0.018 ? glow : tex; P.moveTo(x0, y0); for (let k = 0; k < 3; k++) { an += (hsh(x + k, y, sd + 12) - 0.5) * 1.6; x0 += Math.cos(an) * 0.3; y0 += Math.sin(an) * 0.3; P.lineTo(x0, y0); } }
          else if (r < 0.36) { const x0 = x + hsh(x, y, sd + 9), y0 = y + hsh(x, y, sd + 10); tex.moveTo(x0, y0); tex.lineTo(x0 + 0.06, y0 + 0.06); }
        }
        else if (r < 0.32) { const x0 = x + hsh(x, y, sd + 7) * 0.6, y0 = y + hsh(x, y, sd + 8); tex.moveTo(x0, y0); tex.lineTo(x0 + 0.35 + r, y0 + (r - 0.16) * 0.8); }
        else if (r < 0.4) { const x0 = x + hsh(x, y, sd + 9), y0 = y + hsh(x, y, sd + 10); tex.moveTo(x0, y0); tex.lineTo(x0 + 0.08, y0 + 0.08); }
      }
      const ice = []; for (let y = r0; y < r1; y++) for (let x = 0; x < MW; x++) if (g[y * MW + x] === 2) { if (x === 0 || g[y * MW + x - 1] === 0) ice.push([x, y]); }
      const B0 = { fill, top, lit, dark, under, edge, tex, glow, ice, r0, r1 };
      WD.bands.set(bi, B0); return B0;
    }
    function smooth(P, Q) {
      let p = P, s = Q;
      const cuts = [0.36, 0.13];
      for (const cut of cuts) {
        const n = p.length, np = [], ns = [];
        const fixed = k => s[(k - 1 + n) % n] || s[k];
        for (let k = 0; k < n; k++) {
          const A = p[k], B = p[(k + 1) % n], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, c = Math.min(cut, l / 2.2) / l;
          const q0 = fixed(k) ? A : [A[0] + dx * c, A[1] + dy * c], q1 = fixed((k + 1) % n) ? B : [B[0] - dx * c, B[1] - dy * c];
          np.push(q0); ns.push(s[k]); np.push(q1); ns.push(false);
        }
        const fp = [], fs = [];
        for (let k = 0; k < np.length; k++) { const A = np[k], B = fp[fp.length - 1]; if (B && Math.abs(A[0] - B[0]) < 1e-6 && Math.abs(A[1] - B[1]) < 1e-6) { fs[fs.length - 1] = fs[fs.length - 1] || ns[k]; continue; } fp.push(A); fs.push(ns[k]); }
        if (fp.length > 2 && Math.abs(fp[0][0] - fp[fp.length - 1][0]) < 1e-6 && Math.abs(fp[0][1] - fp[fp.length - 1][1]) < 1e-6) { fs[fs.length - 2] = fs[fs.length - 2] || fs[fs.length - 1]; fp.pop(); fs.pop(); }
        p = fp; s = fs;
      }
      /* subdivide + jitter non-seam edges for a natural rock line */
      const n = p.length, op = [], os = [], sd = WD.seed;
      const fixedPt = k => s[(k - 1 + n) % n] || s[k];
      for (let k = 0; k < n; k++) {
        const A = p[k], B = p[(k + 1) % n];
        const jit = (X, Y, fx) => { if (fx) return [X, Y]; const j = (hsh(Math.round(X * 6), Math.round(Y * 6), sd + 99) - 0.5) * 0.17, j2 = (hsh(Math.round(X * 6), Math.round(Y * 6), sd + 98) - 0.5) * 0.17; return [X + j, Y + j2]; };
        op.push(jit(A[0], A[1], fixedPt(k))); os.push(s[k]);
        if (s[k]) continue;
        const l = Math.hypot(B[0] - A[0], B[1] - A[1]), m = Math.floor(l / 0.42);
        for (let q = 1; q < m; q++) { const t = q / m; op.push(jit(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, false)); os.push(false); }
      }
      return { p: op, s: os };
    }
    /* ---------- run state ---------- */
    let G = { scr: 'title', t: 0, clock: 0, tod: 6.5, keys: new Set(), kb: false, ptr: new Map(), stick: null, btn: {}, toast: null, banner: null, parts: [], fxp: [], camX: 15, camY: MH - 8, s: 22, shake: 0, mb: [], lc: null, lcx: null, deaths: 0, used: 0, res: null };
    let me = null, net = null, scouts = [], items = [], ropes = [], pitons = [], idc = 0, rescue = -1, known = {};
    const isHost = () => !net || net.host;
    function newScout(pid, name, ci) {
      return { pid, name, ci, x: (WD ? WD.spawnX : 6) + ci * 0.9, y: MH - 3, vx: 0, vy: 0, st: 'g', side: 1, face: 1, sta: 1, xs: 0, af: [0, 0, 0, 0], pp: 0, iv: 0, rest: 0, exh: false, gcd: 0, push: 0, fallTop: MH - 3, anim: 0, inv: ['mix', 'piton', null], dead: 0, mant: null, camp: -1, lava: null, warm: 0, roast: {}, rope: null, tx: null, ty: null, lastS: 0, cheer: 0 };
    }
    function begin(data, myId) {
      freeBmps(); WD = gen(data.seed, data.day); G.skyDirty = true;
      scouts = data.list.map(([pid, nm, ci]) => newScout(pid, nm, ci));
      me = scouts.find(s => s.pid === myId) || scouts[0];
      items = []; ropes = []; pitons = []; idc = 0; rescue = -1; known = {};
      G.scr = 'play'; G.clock = 0; G.tod = 6.4; G.deaths = 0; G.used = 0; G.res = null; G.banner = { s: BIO.shore.n, sub: 'Climb to the top. Light the flare.', t: 4 }; G.bioSeen = 'shore';
      G.camX = me.x; G.camY = me.y - 4; G.parts = []; G.fxp = []; G.stick = null; G.ptr.clear();
      try { JING('start'); } catch (_) {}
    }
    function soloStart() { const day = dayNo(); begin({ seed: SV.rnd ? (Math.random() * 1e9) | 0 : day * 7919 + 13, day: SV.rnd ? (Math.random() * 2) | 0 : day, list: [['me', 'YOU', 0]] }, 'me'); net = null; }
    function dayNo() { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); }
    function stop() { if (window.__mpGame === self) window.__mpGame = null; net = null; G.scr = 'title'; WD = null; freeBmps(); scouts = []; me = null; }
    /* events: solo applies at once, clients go through the host, the host checks and relays */
    function emit(ev) {
      if (!net) { applyEv(ev, true); return; }
      if (net.host) hostEv(ev, 'h'); else NET.send({ k: 'e', n: net.n, e: ev });
    }
    function hostEv(ev, from) {
      if (!ev || typeof ev !== 'object') return;
      ev.by = from;
      if (ev.t === 'take') { const it = items.find(q => q.id === ev.id); if (!it || it.gone) return; }
      if (ev.t === 'bush') { const b = WD.bushes.find(q => q.id === ev.id); if (!b || b.left <= 0) return; }
      if (ev.t === 'open') { const c = WD.cases.find(q => q.id === ev.id); if (!c || c.open) return; }
      if (ev.t === 'flare' && rescue >= 0) return;
      applyEv(ev, true); NET.bcast({ k: 'E', n: net.n, e: ev });
    }
    function applyEv(ev, ok) {
      const mine = !net || ev.by === me.pid || (!net.host && ev.by == null);
      const who = scouts.find(s => s.pid === ev.by) || me;
      if (ev.t === 'open') { const c = WD.cases.find(q => q.id === ev.id); if (!c || c.open) return; c.open = true; c.t = 0; const R = mulberry((WD.seed ^ (hsh(c.id.length, +c.id.slice(1), 3) * 1e9)) | 0), n = 2 + (R() < 0.3 ? 1 : 0); for (let k = 0; k < n; k++) items.push({ id: c.id + 'i' + k, k: rollLoot(R, c.bi), x: c.x, y: c.y - 0.6, vx: (k - (n - 1) / 2) * 2.2, vy: -6, t: 0 }); sfx(520, 0.08, 0.05, 'triangle'); sfx(780, 0.1, 0.04, 'triangle'); burst(c.x, c.y - 0.5, '#ffe9a0', 10); }
      else if (ev.t === 'take') { const it = items.find(q => q.id === ev.id); if (!it || it.gone) return; it.gone = true; if (ev.by === me.pid || !net) { G.pend = 0; const sl = me.inv.indexOf(null); if (sl >= 0) { me.inv[sl] = it.k; toast('+ ' + nameOf(it.k)); sfx(880, 0.06, 0.04, 'sine'); } else emit({ t: 'drop', id: it.id + 'd', k: it.k, x: me.x, y: me.y - 0.5 }); } }
      else if (ev.t === 'drop') { if (!ITEM[ev.k] || items.some(q => q.id === ev.id)) return; items.push({ id: String(ev.id).slice(0, 40), k: ev.k, x: clamp(+ev.x || 0, 0, MW), y: clamp(+ev.y || 0, 0, MH), vx: 0, vy: -3, t: 0 }); }
      else if (ev.t === 'bush') { const b = WD.bushes.find(q => q.id === ev.id); if (!b || b.left <= 0) return; b.left--; if (ev.by === me.pid || !net) { const sl = me.inv.indexOf(null); if (sl >= 0) { me.inv[sl] = 'b' + b.c; toast('+ ' + nameOf('b' + b.c)); sfx(700, 0.06, 0.04, 'sine'); } } }
      else if (ev.t === 'fire') { const f = WD.camps.find(q => q.id === ev.id); if (!f || f.lit) return; f.lit = true; burst(f.x, f.y - 0.4, '#ffb347', 18); sfx(220, 0.3, 0.06, 'sawtooth'); if (who === me || !net) { banner('CAMP LIT', 'Rest by the fire. It is a checkpoint now.'); } else toast(who.name + ' lit a campfire'); scouts.forEach(s => { if (s.dead && net) respawn(s); }); }
      else if (ev.t === 'rope') { if (!ropes.some(r => r.id === ev.id)) ropes.push({ id: ev.id, x: +ev.x, y0: +ev.y0, y1: +ev.y1, dir: ev.dir | 0, t: 0 }); }
      else if (ev.t === 'piton') { if (!pitons.some(r => r.id === ev.id)) pitons.push({ id: ev.id, x: +ev.x, y: +ev.y, s: ev.s | 0 }); }
      else if (ev.t === 'pull') { if (ev.to === me.pid && !me.dead && (me.st === 'c' || me.st === 'u' || me.st === 'a' || me.st === 'r')) { me.st = 'm'; me.mant = { x0: me.x, y0: me.y, x1: +ev.x, y1: +ev.y, t: 0, d: 0.45 }; me.vx = me.vy = 0; toast((who ? who.name : 'A friend') + ' pulled you up!'); sfx(660, 0.1, 0.05, 'triangle'); } }
      else if (ev.t === 'flare') { if (rescue >= 0) return; WD.flare.lit = true; rescue = net ? 40 : 9; burst(WD.flare.x, WD.flare.y - 1, '#ff4040', 30); sfx(180, 0.6, 0.07, 'sawtooth'); banner('FLARE LIT!', net ? 'Rescue in 40 seconds. Everyone to the summit!' : 'Rescue is on the way...'); }
      else if (ev.t === 'cheer') { if (who) who.cheer = 1.6; }
    }
    function rollLoot(R, bi) { const tbl = LOOT.map(([k, w]) => [k, k === 'heat' ? (bi === 2 ? w * 2.4 : w * 0.6) : k === 'anti' ? (bi === 2 || bi === 0 ? w * 1.6 : w) : w]); let r = R() * tbl.reduce((a, e) => a + e[1], 0); for (const e of tbl) { r -= e[1]; if (r <= 0) return e[0]; } return 'mix'; }
    const nameOf = k => { const I = ITEM[k]; if (!I) return '?'; if (k[0] === 'b') { const f = WD.fx[+k[1]]; return I.n + (known[k] ? ' (' + BERRYFX[f] + ')' : ' ?'); } return I.n; };
    const toast = s => { G.toast = { s, t: 2.4 }; };
    const banner = (s, sub) => { G.banner = { s, sub, t: 3.6 }; };
    function burst(x, y, col, n) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 1 + Math.random() * 4; G.fxp.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, t: 0, life: 0.5 + Math.random() * 0.6, c: col, s: 0.08 + Math.random() * 0.1 }); } }
    /* ---------- scout physics ---------- */
    const HW = 0.31, PH = 1.42, GRAV = 34, JV = 12.4, SPD = 5.4, CS = 3.1;
    const maxSta = p => Math.max(0, 1 - p.af[0] - p.af[1] - p.af[2] - p.af[3]);
    function moveX(p, dx) {
      const steps = Math.ceil(Math.abs(dx) / 0.3) || 1, st = dx / steps; let hit = 0;
      for (let i = 0; i < steps; i++) {
        const nx = p.x + st, r0 = Math.floor(p.y - PH + 0.02), r1 = Math.floor(p.y - 0.02);
        const col = st > 0 ? Math.floor(nx + HW) : Math.floor(nx - HW); let blk = false;
        for (let r = r0; r <= r1; r++) if (solidC(col, r)) { blk = true; break; }
        if (blk) { p.x = st > 0 ? col - HW - 1e-4 : col + 1 + HW + 1e-4; hit = st > 0 ? 1 : -1; break; }
        p.x = nx;
      }
      return hit;
    }
    function moveY(p, dy) {
      const steps = Math.ceil(Math.abs(dy) / 0.3) || 1, st = dy / steps; let hit = 0;
      for (let i = 0; i < steps; i++) {
        const ny = p.y + st, c0 = Math.floor(p.x - HW + 0.02), c1 = Math.floor(p.x + HW - 0.02);
        const row = st > 0 ? Math.floor(ny) : Math.floor(ny - PH); let blk = false;
        for (let c = c0; c <= c1; c++) if (solidC(c, row)) { blk = true; break; }
        if (blk) { p.y = st > 0 ? row - 1e-4 : row + 1 + PH + 1e-4; hit = st > 0 ? 1 : -1; break; }
        p.y = ny;
      }
      return hit;
    }
    const touchSide = (p, s) => { const col = s > 0 ? Math.floor(p.x + HW + 0.07) : Math.floor(p.x - HW - 0.07); for (let r = Math.floor(p.y - PH + 0.1); r <= Math.floor(p.y - 0.1); r++) if (climbC(col, r)) return true; return false; };
    const touchUp = p => { const r = Math.floor(p.y - PH - 0.07); for (let c = Math.floor(p.x - HW + 0.02); c <= Math.floor(p.x + HW - 0.02); c++) if (climbC(c, r)) return true; return false; };
    const ground = p => { const r = Math.floor(p.y + 0.05); for (let c = Math.floor(p.x - HW + 0.02); c <= Math.floor(p.x + HW - 0.02); c++) if (solidC(c, r)) return cellAt(c, r); return 0; };
    const free = (x, y) => { for (let r = Math.floor(y - PH + 0.02); r <= Math.floor(y - 0.02); r++) for (let c = Math.floor(x - HW + 0.02); c <= Math.floor(x + HW - 0.02); c++) if (solidC(c, r)) return false; return true; };
    function hurt(p, kind, amt, kx) {
      if (p.iv > 0 || p.dead) return;
      if (kind === 'poison') p.pp += amt; else p.af[1] += amt;
      p.iv = 0.9; if (kx != null) { p.st = 'a'; p.vx = kx * 5; p.vy = -6; p.gcd = 0.3; p.fallTop = p.y; }
      if (p === me) { G.shake = 0.35; G.hurt = 0.5; buzz(30); sfx(kind === 'poison' ? 300 : 160, 0.14, 0.06, 'square'); }
    }
    function die(p, why) {
      if (p.dead) return; p.dead = 1; p.st = 'k'; p.why = why;
      if (p === me) { G.deaths++; G.shake = 0.6; p.deadT = 0; sfx(110, 0.5, 0.07, 'sawtooth'); try { JING('over'); } catch (_) {} }
    }
    function respawn(p) {
      const f = WD.camps.filter(c => c.lit).sort((a, b) => b.a - a.a)[0];
      p.dead = 0; p.st = 'g'; p.vx = p.vy = 0; p.af = [Math.min(0.2, p.af[0]), 0.1, 0, 0]; p.pp = 0; p.sta = maxSta(p); p.xs = 0; p.exh = false; p.lava = null; p.mant = null;
      if (f) { p.x = f.x + (p.ci - 1.5) * 0.8; p.y = f.y - 0.001; } else { p.x = WD.spawnX + p.ci * 0.9; p.y = MH - 3; }
      p.fallTop = p.y; p.iv = 1.5;
      if (p === me) { G.camY = p.y - 4; banner('BACK ON YOUR FEET', f ? 'Woke up by the campfire.' : 'Woke up on the beach.'); }
    }
    function stepScout(p, dt, I) {
      if (p.dead) return;
      p.iv = Math.max(0, p.iv - dt); p.gcd = Math.max(0, p.gcd - dt); p.warm = Math.max(0, p.warm - dt); p.cheer = Math.max(0, p.cheer - dt);
      const alt = MH - p.y, bio = bioOf(alt), night = nightF();
      /* afflictions */
      let hm = 1; if (bio === 'mesa' && night < 0.5) hm = 1.9; if (bio === 'kiln') hm = 1.4;
      p.af[0] = Math.min(1, p.af[0] + dt / 900 * hm);
      const nearFire = WD.camps.find(c => c.lit && Math.abs(c.x - p.x) < 4 && Math.abs(c.y - p.y) < 2.5);
      let cold = 0;
      if (bio === 'frost') cold = night > 0.5 ? 0.005 : 0.0022; else if (bio !== 'kiln') cold = night * 0.0016;
      if (bio === 'kiln') cold = -0.012;
      if (p.warm > 0 && cold > 0) cold = 0;
      if (nearFire) { cold = -0.07; p.af[1] = Math.max(0, p.af[1] - dt * 0.012); }
      p.af[2] = clamp(p.af[2] + cold * dt, 0, 1);
      if (p.pp > 0) { const m = Math.min(p.pp, dt * 0.07); p.pp -= m; p.af[3] += m; } else p.af[3] = Math.max(0, p.af[3] - dt * 0.0028);
      const mx = maxSta(p);
      if (mx <= 0.001) { die(p, bio === 'frost' && p.af[2] > 0.3 ? 'FROZE' : p.af[3] > 0.3 ? 'POISONED' : p.af[1] > 0.4 ? 'INJURED' : 'STARVED'); return; }
      if (p.xs > 0) p.xs = Math.max(0, p.xs - dt * 0.02);
      const drain = v => { if (p.xs > 0) { p.xs = Math.max(0, p.xs - v); return; } p.sta -= v; };
      /* wind on frostback */
      const wind = bio === 'frost' ? windAt() : 0;
      const ix = I.x, iy = I.y, mag = Math.min(1, Math.hypot(ix, iy));
      if (p.st === 'm') {
        const M = p.mant; M.t += dt; const k = Math.min(1, M.t / M.d), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        p.x = lerp(M.x0, M.x1, Math.min(1, e * 1.6)); p.y = lerp(M.y0, M.y1, e);
        if (k >= 1) { p.st = 'g'; p.mant = null; p.vy = 0; p.fallTop = p.y; }
        p.anim += dt * 6; return;
      }
      if (p.st === 'g') {
        const gc = ground(p), ice = gc === 2;
        p.vx += (ix * SPD - p.vx) * Math.min(1, dt * (ice ? 2.2 : 14)); p.vx += wind * 3 * dt;
        p.rest += dt; if (p.rest > 0.35) p.sta = Math.min(mx, p.sta + dt * 0.46);
        const hx = moveX(p, p.vx * dt);
        if (hx) {
          /* step up one cell */
          if (ix * hx > 0.2 && free(p.x + hx * 0.12, Math.floor(p.y) - 0.001) && solidC(Math.floor(p.x + hx * (HW + 0.1)), Math.floor(p.y - 0.5)) && !solidC(Math.floor(p.x + hx * (HW + 0.1)), Math.floor(p.y - 1.5))) { p.y = Math.floor(p.y) - 0.001; moveX(p, hx * 0.15); }
          else if (ix * hx > 0.3) { p.push += dt; if ((p.push > 0.16 || iy < -0.4) && p.sta > 0.04 && !p.exh) startClimb(p, hx); }
        } else p.push = 0;
        if (iy < -0.55 && !p.exh && p.sta > 0.04) { if (touchSide(p, p.face)) startClimb(p, p.face); else if (touchSide(p, -p.face)) startClimb(p, -p.face); else ropeGrab(p); }
        if (I.jump) { p.vy = -JV; p.st = 'a'; drain(0.035); p.rest = 0; p.fallTop = p.y; sfx(420, 0.05, 0.03, 'triangle'); }
        else if (!ground(p)) { p.st = 'a'; p.fallTop = p.y; p.vy = 0; }
        if (Math.abs(ix) > 0.15) p.face = ix > 0 ? 1 : -1;
        p.anim += Math.abs(p.vx) * dt * 2.2;
      } else if (p.st === 'a') {
        p.vx += (ix * SPD - p.vx) * Math.min(1, dt * 4.5); p.vx += wind * 9 * dt;
        p.vy = Math.min(26, p.vy + GRAV * dt); p.rest = 0;
        const hx = moveX(p, p.vx * dt), hy = moveY(p, p.vy * dt);
        if (p.y < p.fallTop) p.fallTop = p.y;
        if (hy > 0) {
          const drop = p.y - p.fallTop; p.vy = 0; p.st = 'g';
          if (drop > 4.6) { const dmg = (drop - 4.6) * 0.042; if (dmg > 0.01) { p.af[1] += dmg; if (p === me) { G.shake = Math.min(0.8, 0.2 + dmg); buzz(40); sfx(140, 0.18, 0.07, 'square'); toast(drop > 12 ? 'OOF. That really hurt.' : 'Ouch.'); } } }
          else if (p === me && drop > 1.5) sfx(200, 0.04, 0.03, 'triangle');
          dust(p.x, p.y, Math.min(8, drop | 0) + 2);
        } else if (hy < 0) p.vy = Math.max(0, p.vy);
        if (Math.abs(ix) > 0.15) p.face = ix > 0 ? 1 : -1;
        if (p.gcd <= 0 && !p.exh && p.sta > 0.02 && p.vy > -14) {
          const want = s => touchSide(p, s) && (ix * s > 0.2 || iy < -0.45 || (hx === s && Math.abs(ix) > 0.1));
          if (p.vy < 17) { if (want(1)) startClimb(p, 1); else if (want(-1)) startClimb(p, -1); else if (touchUp(p) && iy < -0.5) { p.st = 'u'; p.vy = 0; } }
          if (p.st === 'a' && iy < -0.3) ropeGrab(p);
        }
      } else if (p.st === 'c') {
        const s = p.side, gc = sideCell(p, s), ice = gc === 2;
        if (ix * s < -0.6 && Math.abs(iy) < 0.6) { p.st = 'a'; p.vx = -s * 3.2; p.vy = -1; p.gcd = 0.3; p.fallTop = p.y; return; }
        let vx = ix * CS * 0.55, vy = iy * CS;
        if ((p.ovh || 0) > 0 && vx * s > 0) vx = 0;
        if (ice) vy += 0.9;
        const hold = pitons.find(q => Math.abs(q.x - (p.x + s * HW)) < 0.7 && Math.abs(q.y - (p.y - PH * 0.75)) < 0.8);
        if (hold && mag < 0.15) { p.sta = Math.min(mx, p.sta + dt * 0.22); vy = 0; }
        else { let dr = 0.05 + 0.135 * mag; if (ice) dr *= 1.7; if (wind) dr *= 1 + Math.abs(wind) * 0.6; if (p.af[2] > 0.25) dr *= 1.2; drain(dr * dt); }
        moveX(p, vx * dt); const hy = moveY(p, vy * dt);
        if (hy > 0) { p.st = 'g'; p.fallTop = p.y; return; }
        if (iy < -0.2 && touchSide(p, s) && tryMantle(p, s)) return;
        const ceil = touchUp(p);
        if (ceil && iy < -0.2) { moveX(p, -s * CS * 0.95 * dt); drain(0.1 * dt); p.ovh = 0.2; } /* under a lip: shuffle outward around it */
        p.ovh = Math.max(0, (p.ovh || 0) - dt);
        if (!touchSide(p, s)) {
          if (iy < -0.2 && tryMantle(p, s)) return;
          if (!(ceil || p.ovh > 0)) {
            const ox = p.x; moveX(p, s * 0.45);
            if (!touchSide(p, s)) { p.x = ox; if (iy < -0.2 && tryMantle(p, s)) return; if (touchUp(p)) p.st = 'u'; else { p.st = 'a'; p.vy = 0; p.fallTop = p.y; } return; }
          }
        } else if (iy < -0.2) tryMantle(p, s);
        if (I.jump) { lunge(p, ix, iy); return; }
        if (p.sta <= 0) { p.st = 'a'; p.exh = true; p.vy = 0; p.fallTop = p.y; if (p === me) { toast('OUT OF STAMINA'); sfx(240, 0.2, 0.05, 'sawtooth'); } return; }
        p.anim += mag * dt * 5; p.face = s;
      } else if (p.st === 'u') {
        drain((0.17 + 0.1 * Math.abs(ix)) * dt);
        moveX(p, ix * CS * 0.75 * dt); p.vy = 0;
        if (Math.abs(ix) > 0.15) p.face = ix > 0 ? 1 : -1;
        if (!touchUp(p)) { if (touchSide(p, p.face)) startClimb(p, p.face); else { p.st = 'a'; p.fallTop = p.y; } return; }
        if (touchSide(p, 1) && ix > 0.3 && iy < 0.3) { startClimb(p, 1); return; }
        if (touchSide(p, -1) && ix < -0.3 && iy < 0.3) { startClimb(p, -1); return; }
        if (iy > 0.55 || I.jump) { p.st = 'a'; p.gcd = 0.3; p.fallTop = p.y; return; }
        if (p.sta <= 0) { p.st = 'a'; p.exh = true; p.fallTop = p.y; return; }
        p.anim += Math.abs(ix) * dt * 5;
      } else if (p.st === 'r') {
        const R = p.rope; if (!R) { p.st = 'a'; return; }
        p.x += (R.x - p.x) * Math.min(1, dt * 12);
        const vy = iy * 3.4; drain((0.018 + 0.04 * Math.abs(iy)) * dt);
        if (Math.abs(iy) < 0.1) p.sta = Math.min(mx, p.sta + dt * 0.05);
        const hy = moveY(p, vy * dt);
        if (hy > 0) { p.st = 'g'; p.rope = null; p.fallTop = p.y; return; }
        if (p.y - PH < R.y0 + 0.1 && iy < -0.2) {
          if (R.dir) { const tx = R.x + R.dir * 0.7; if (free(tx, R.y0 - 0.001)) { p.st = 'm'; p.mant = { x0: p.x, y0: p.y, x1: tx, y1: R.y0 - 0.001, t: 0, d: 0.3 }; p.rope = null; return; } }
          p.y = R.y0 + PH + 0.1;
        }
        if (p.y > R.y1 + 0.4) { p.st = 'a'; p.rope = null; p.fallTop = p.y; return; }
        if (Math.abs(ix) > 0.7 || I.jump) { p.st = 'a'; p.rope = null; p.vx = ix * 5; p.vy = I.jump ? -8 : 0; p.gcd = 0.25; p.fallTop = p.y; return; }
        if (p.sta <= 0) { p.st = 'a'; p.exh = true; p.rope = null; p.fallTop = p.y; return; }
        p.anim += Math.abs(iy) * dt * 5;
      }
      if (p.exh && p.sta > Math.min(0.3, mx * 0.5)) p.exh = false;
      if (p.sta < 0) p.sta = 0; if (p.sta > mx) p.sta = mx;
      /* hazards */
      const near = (x, y, w) => Math.abs(x - p.x) < w + HW && p.y > y - 0.7 && p.y - PH < y + 0.05;
      for (const h of WD.haz) { if (Math.abs(h.y - p.y) > 3) continue; if (near(h.x, h.y, h.w * 0.5)) { if (h.k === 'urchin') hurt(p, 'poison', 0.16, p.x < h.x ? -1 : 1); else hurt(p, 'inj', h.k === 'thorn' ? 0.07 : 0.06, p.x < h.x ? -1 : 1); } }
      for (const c of WD.crit) { if (Math.abs(c.y - p.y) > 2) continue; const cx = critX(c); if (Math.abs(cx - p.x) < 0.6 && p.y > c.y - 0.6 && p.y - PH < c.y) hurt(p, c.k === 'scorp' ? 'poison' : 'inj', c.k === 'scorp' ? 0.2 : 0.05, p.x < cx ? -1 : 1); }
      for (const g of WD.geys) { if (Math.abs(g.y - p.y) > 8) continue; if (geyOn(g) && Math.abs(g.x - p.x) < 0.75 && p.y <= g.y + 0.05 && p.y > g.y - 7) { p.st = 'a'; p.vy = Math.min(p.vy, -19); p.fallTop = p.y - 2; p.gcd = 0.4; if (p.iv <= 0) { p.af[1] += 0.02; p.iv = 0.6; if (p === me) { sfx(330, 0.3, 0.04, 'sawtooth'); G.shake = 0.2; } } } }
      if (p.lava != null) { if (p.y - 0.3 > p.lava) die(p, 'LAVA'); }
      if (p.y > MH + 2) die(p, 'FELL');
    }
    const sideCell = (p, s) => { const col = s > 0 ? Math.floor(p.x + HW + 0.07) : Math.floor(p.x - HW - 0.07); return cellAt(col, Math.floor(p.y - PH * 0.6)); };
    function startClimb(p, s) { p.st = 'c'; p.side = s; p.vx = 0; p.vy = 0; p.push = 0; p.face = s; p.rest = 0; }
    function ropeGrab(p) {
      const all = ropes.concat(WD.vines);
      for (const R of all) if (Math.abs(R.x - p.x) < 0.55 && p.y - PH * 0.5 > R.y0 && p.y - PH * 0.8 < R.y1) { p.st = 'r'; p.rope = R; p.vx = 0; p.vy = 0; return true; }
      return false;
    }
    function tryMantle(p, s) {
      const col = s > 0 ? Math.floor(p.x + HW + 0.07) : Math.floor(p.x - HW - 0.07);
      let r = Math.floor(p.y - 0.15); if (!solidC(col, r)) return false;
      while (solidC(col, r - 1) && r > Math.floor(p.y - PH - 1)) r--;
      const top = r; if (top < p.y - PH * 0.62) return false;
      const tx = s > 0 ? col + HW + 0.08 : col + 1 - HW - 0.08;
      if (!free(tx, top - 0.001)) return false;
      p.st = 'm'; p.mant = { x0: p.x, y0: p.y, x1: tx, y1: top - 0.001, t: 0, d: 0.32 }; p.sta -= 0.02;
      if (p === me) sfx(500, 0.05, 0.03, 'triangle');
      return true;
    }
    function lunge(p, ix, iy) {
      const cost = 0.16; if (p.sta + p.xs < 0.05) return;
      if (p.xs > 0) p.xs = Math.max(0, p.xs - cost); else p.sta -= cost;
      const s = p.side;
      if (ix * s < -0.3) { p.vx = -s * 7.2; p.vy = -9; }
      else { let dx = ix, dy = Math.min(iy, -0.35); const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; p.vx = dx * 4.5; p.vy = dy * 11.5; }
      p.st = 'a'; p.gcd = 0.14; p.fallTop = p.y; p.rest = 0;
      if (p === me) sfx(380, 0.08, 0.04, 'triangle');
    }
    const critX = c => { const L = c.x1 - c.x0, u = (G.clock * c.sp / Math.max(0.5, L) + c.ph) % 2; return c.x0 + L * (u < 1 ? u : 2 - u); };
    const critF = c => ((G.clock * c.sp / Math.max(0.5, c.x1 - c.x0) + c.ph) % 2) < 1 ? 1 : -1;
    const geyOn = g => ((G.clock + g.ph) % 6) > 4.5;
    const geyWarn = g => { const u = (G.clock + g.ph) % 6; return u > 3.3 && u <= 4.5; };
    function windAt() { const P = 10, u = G.clock % P, k = Math.floor(G.clock / P), dir = hsh(k, 1, WD.seed) > 0.5 ? 1 : -1; if (u < 6.5) return 0; if (u < 7.2) return dir * (u - 6.5) / 0.7; if (u < 9.3) return dir; return dir * (10 - u) / 0.7; }
    const windWarn = () => { const u = G.clock % 10; return u > 5 && u < 6.5; };
    function nightF() { const t = G.tod; if (t >= 7 && t <= 18.2) return 0; if (t > 18.2 && t < 20.2) return (t - 18.2) / 2; if (t >= 20.2 || t < 4.6) return 1; return 1 - (t - 4.6) / 2.4; }
    function dust(x, y, n) { for (let i = 0; i < n; i++) G.fxp.push({ x: x + (Math.random() - 0.5) * 0.6, y: y - 0.05, vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 1.6, t: 0, life: 0.4 + Math.random() * 0.4, c: 'rgba(230,220,200,.7)', s: 0.1 + Math.random() * 0.1, g: 2 }); }
    /* ---------- using things ---------- */
    function useTarget() {
      const p = me; if (!p || p.dead) return null;
      if (net) for (const o of scouts) if (o !== p && !o.dead && p.st === 'g' && (o.st === 'c' || o.st === 'u' || o.st === 'r' || o.st === 'a') && Math.abs(o.x - p.x) < 2.4 && o.y > p.y + 0.2 && o.y < p.y + 3.6) return { k: 'pull', o, l: 'PULL UP' };
      const F0 = WD.flare; if (!F0.lit && Math.abs(F0.x - p.x) < 2 && Math.abs(F0.y - p.y) < 2) return { k: 'flare', l: 'LIGHT FLARE' };
      for (const f of WD.camps) if (Math.abs(f.x - p.x) < 2.2 && Math.abs(f.y - p.y) < 1.6) { if (!f.lit) return { k: 'fire', f, l: 'LIGHT FIRE' }; if (!p.roast[f.id]) return { k: 'roast', f, l: 'ROAST' }; }
      for (const c of WD.cases) if (!c.open && Math.abs(c.x - p.x) < 1.3 && Math.abs(c.y - p.y) < 1.3) return { k: 'open', c, l: 'OPEN' };
      for (const b of WD.bushes) if (b.left > 0 && Math.abs(b.x - p.x) < 1.3 && Math.abs(b.y - p.y) < 1.3) return { k: 'bush', b, l: 'PICK' };
      return null;
    }
    function doUse() {
      const u = useTarget(); if (!u) return;
      if (u.k === 'pull') emit({ t: 'pull', to: u.o.pid, x: me.x - me.face * 0.1, y: me.y });
      else if (u.k === 'flare') emit({ t: 'flare' });
      else if (u.k === 'fire') emit({ t: 'fire', id: u.f.id });
      else if (u.k === 'roast') { me.roast[u.f.id] = 1; me.af[0] = Math.max(0, me.af[0] - 0.4); me.af[2] = 0; toast('Toasty marshmallow. Mmm.'); sfx(600, 0.12, 0.04, 'sine'); burst(u.f.x, u.f.y - 1, '#fff2c8', 8); }
      else if (u.k === 'open') emit({ t: 'open', id: u.c.id });
      else if (u.k === 'bush') { if (me.inv.indexOf(null) < 0) { toast('POCKETS FULL'); return; } emit({ t: 'bush', id: u.b.id }); }
    }
    function useItem(i) {
      const p = me, k = p && p.inv[i]; if (!k || p.dead) return;
      let ok = true;
      if (k === 'mix') { p.af[0] = Math.max(0, p.af[0] - 0.28); toast('Crunchy. Less hungry.'); }
      else if (k === 'band') { p.af[1] = Math.max(0, p.af[1] - 0.32); toast('Patched up.'); }
      else if (k === 'heat') { p.af[2] = Math.max(0, p.af[2] - 0.4); p.warm = 40; toast('Warm and toasty.'); }
      else if (k === 'anti') { p.af[3] = 0; p.pp = 0; toast('Poison cured.'); }
      else if (k === 'drink') { p.sta = maxSta(p); p.xs = 0.5; toast('ZOOM. Bonus stamina!'); }
      else if (k === 'piton') {
        if (p.st !== 'c') { toast('Climb a wall first, then use it'); ok = false; }
        else emit({ t: 'piton', id: p.pid + '-' + (++idc) + '-' + ((Math.random() * 1e4) | 0), x: Math.round((p.x + p.side * HW) * 100) / 100, y: Math.round((p.y - PH * 0.75) * 100) / 100, s: p.side });
      } else if (k === 'rope') {
        let dir = 0, ex = 0;
        if (p.st === 'g') for (const d of [p.face, -p.face]) { const ax = d > 0 ? Math.floor(p.x) + 1 : Math.floor(p.x); if (!solidC(d > 0 ? ax : ax - 1, Math.floor(p.y + 0.05)) && solidC(d > 0 ? ax - 1 : ax, Math.floor(p.y + 0.05)) && Math.abs(ax - p.x) < 1.4) { dir = -d; ex = ax; break; } }
        if (!dir) { toast('Stand at a ledge edge to drop a rope'); ok = false; }
        else { let L = 0; const col = dir < 0 ? ex : ex - 1; while (L < 15 && !solidC(col, Math.floor(p.y) + L + 1)) L++; emit({ t: 'rope', id: p.pid + '-' + (++idc) + '-' + ((Math.random() * 1e4) | 0), x: ex + (dir < 0 ? 0.32 : -0.32), y0: p.y, y1: p.y + L + 0.6, dir }); toast('Rope down!'); }
      } else if (k[0] === 'b') {
        const f = WD.fx[+k[1]]; known[k] = 1;
        if (f === 'feed') { p.af[0] = Math.max(0, p.af[0] - 0.2); toast('Tasty! (filling)'); }
        else if (f === 'poison') { p.pp += 0.28; toast('Ugh... that one was poison.'); }
        else if (f === 'energy') { p.sta = maxSta(p); p.xs = 0.3; toast('Zingy! Bonus stamina.'); }
        else { p.af[2] = Math.max(0, p.af[2] - 0.3); p.af[0] = Math.max(0, p.af[0] - 0.06); p.warm = 20; toast('Spicy-warm!'); }
      }
      if (ok) { p.inv[i] = null; G.used++; sfx(720, 0.06, 0.04, 'sine'); }
    }
    /* ---------- input ---------- */
    function readInput() {
      let x = 0, y = 0; const K = G.keys;
      if (K.has('ArrowLeft') || K.has('KeyA')) x -= 1; if (K.has('ArrowRight') || K.has('KeyD')) x += 1;
      if (K.has('ArrowUp') || K.has('KeyW')) y -= 1; if (K.has('ArrowDown') || K.has('KeyS')) y += 1;
      if (G.stick) { const s = G.stick, R = G.stickR; let dx = (s.x - s.x0) / R, dy = (s.y - s.y0) / R; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } if (l < 0.18) { dx = 0; dy = 0; } x = dx; y = dy; }
      const jump = !!G.jumpQ; G.jumpQ = false;
      return { x, y, jump };
    }
    function lay() {
      const w = self.w, h = self.h;
      G.s = clamp(Math.min(w / 14.2, h / 21), 16, 64);
      const R = clamp(Math.min(w, h) * 0.11, 34, 60); G.stickR = R;
      G.btn.jump = { x: w - R * 1.15, y: h - 42 - R * 0.95, r: R * 0.95 };
      G.btn.use = { x: w - R * 2.8, y: h - 42 - R * 0.5, r: R * 0.68 };
      const sz = clamp(w * 0.11, 34, 52); G.slots = [0, 1, 2].map(i => ({ x: w - 10 - (3 - i) * (sz + 6) + 6, y: 46, w: sz, h: sz }));
      G.menuB = { x: 10, y: 8, w: 30, h: 30 };
    }
    function pDown(e) {
      const [x, y] = ptrPos(G.cvs, e); G.kb = false;
      if (G.scr !== 'play') { tapMenu(x, y); return; }
      if (G.res) { tapMenu(x, y); return; }
      if (me && me.dead) { if (!net) { respawn(me); } return; }
      const B = G.btn, hit = (b, r) => Math.hypot(x - b.x, y - b.y) < b.r * (r || 1.15);
      if (QG.hit(G.menuB, [x, y])) { G.quit = (G.quit || 0) > 0 ? (net ? (leaveMp(), 0) : (stop(), 0)) : 2.5; return; }
      for (let i = 0; i < 3; i++) if (QG.hit(G.slots[i], [x, y])) { useItem(i); return; }
      if (hit(B.jump)) { G.jumpQ = true; G.ptr.set(e.pointerId, 'jump'); return; }
      if (hit(B.use)) { doUse(); G.ptr.set(e.pointerId, 'use'); return; }
      if (x < self.w * 0.62 && !G.stick) { G.stick = { id: e.pointerId, x0: x, y0: y, x, y }; G.ptr.set(e.pointerId, 'stick'); }
    }
    function pMove(e) { if (!G.stick || e.pointerId !== G.stick.id) return; const [x, y] = ptrPos(G.cvs, e); const s = G.stick; s.x = x; s.y = y; const R = G.stickR * 1.25, dx = x - s.x0, dy = y - s.y0, l = Math.hypot(dx, dy); if (l > R) { s.x0 = x - dx / l * R; s.y0 = y - dy / l * R; } }
    function pUp(e) { if (G.stick && e.pointerId === G.stick.id) G.stick = null; G.ptr.delete(e.pointerId); }
    function tapMenu(x, y) {
      for (const b of G.mb) if (QG.hit(b, [x, y])) { menuDo(b.k); return; }
    }
    function menuDo(k) {
      sfx(660, 0.06, 0.04, 'triangle');
      if (k === 'solo') soloStart();
      else if (k === 'friends') { try { LOBBY.open(self); } catch (e) { console.error(e); } }
      else if (k === 'isl') { SV.rnd = SV.rnd ? 0 : 1; save(); }
      else if (k === 'again') { if (net) { if (net.host) self.mpRematch(); } else soloStart(); }
      else if (k === 'menu') { if (net) leaveMp(); else stop(); }
      else if (k === 'lobby') self.mpToLobby();
    }
    function leaveMp() { try { if (net && net.host) NET.toLobby(); else NET.leave(); } catch (_) {} stop(); }
    /* ---------- main tick ---------- */
    function tick(dt) {
      G.t += dt; if (G.toast) { G.toast.t -= dt; if (G.toast.t <= 0) G.toast = null; } if (G.banner) { G.banner.t -= dt; if (G.banner.t <= 0) G.banner = null; }
      G.shake = Math.max(0, G.shake - dt * 2); G.hurt = Math.max(0, (G.hurt || 0) - dt * 2); if (G.quit > 0) G.quit -= dt;
      if (G.scr !== 'play' || !WD) return;
      dt = Math.min(dt, 0.04);
      G.clock += dt; G.tod = (6.4 + G.clock / 50) % 24; /* 50 s per game hour: 20 min per day */
      const I = readInput();
      if (G.res) { I.x = I.y = 0; I.jump = false; }
      const sub = 2; for (let k = 0; k < sub; k++) { stepScout(me, dt / sub, k === 0 ? I : { x: I.x, y: I.y, jump: false }); }
      for (const p of scouts) if (p !== me) follow(p, dt);
      /* camps / flare / lava for my scout */
      if (!me.dead) {
        const a = MH - me.y, b = bioOf(a);
        if (b !== G.bioSeen && a > 2) { G.bioSeen = b; const B = BIO[b]; banner(B.n, b === 'frost' ? 'Freezing. Wind gusts. Keep warm.' : b === 'mesa' ? 'Hot sun makes you hungry. Mind the cactus.' : b === 'kiln' ? 'The lava is rising. Climb!' : b === 'tangle' ? 'Vines are easy to climb. Thorns are not.' : ''); }
        if (a > 492 && me.lava == null && b === 'kiln') me.lava = MH - 482 + 0.5;
        if (me.lava != null) me.lava = Math.max(MH - 655, me.lava - dt * (0.36 + Math.min(0.16, G.clock / 6000)));
        if (G.pend > 0) G.pend -= dt;
        for (const it of items) { if (it.gone || it.req > 0 || G.pend > 0) continue; if (Math.abs(it.x - me.x) < 0.7 && it.y > me.y - PH - 0.3 && it.y < me.y + 0.5 && me.inv.indexOf(null) >= 0) { it.req = 1; G.pend = 0.8; emit({ t: 'take', id: it.id }); } }
        G.alt = Math.max(G.alt || 0, a);
      }
      for (const it of items) { if (it.req > 0) it.req -= dt; if (it.gone) continue; it.t += dt; if (it.vy != null) { it.vy += GRAV * dt; it.x += it.vx * dt; if (solidC(Math.floor(it.x), Math.floor(it.y - 0.2))) { it.x -= it.vx * dt; it.vx = -it.vx * 0.4; } it.y += it.vy * dt; if (solidC(Math.floor(it.x), Math.floor(it.y))) { it.y = Math.floor(it.y) - 0.001; it.vy = null; } } }
      items = items.filter(it => !it.gone || it.t < 0);
      for (const c of WD.cases) if (c.open) c.t += dt;
      for (const r of ropes) r.t += dt;
      if (me.dead && net) { me.deadT = (me.deadT || 0) + dt; if (me.deadT > 30 || scouts.every(s => s.dead)) { me.deadT = 0; respawn(me); } }
      if (rescue >= 0 && !G.res) { rescue -= dt; if (rescue <= 0) finishRun(); }
      /* camera */
      const tgt = me.dead ? (scouts.find(s => s !== me && !s.dead) || me) : me;
      const vw = self.w / G.s, vh = self.h / G.s;
      let tx = tgt.x + vw * 0.14; if (vw >= MW + 4) tx = MW / 2; else tx = clamp(tx, vw / 2 - 2, MW - vw / 2 + 2);
      const look = me.st === 'c' || me.st === 'r' ? -1.6 : 0;
      const ty = Math.min(tgt.y - PH * 0.5 - vh * 0.06 + look, MH - vh / 2 + 0.5);
      G.camX += (tx - G.camX) * Math.min(1, dt * 5); G.camY += (ty - G.camY) * Math.min(1, dt * 5);
      /* fx */
      for (const f of G.fxp) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += (f.g != null ? f.g : 6) * dt; }
      G.fxp = G.fxp.filter(f => f.t < f.life);
      stepWeather(dt, vw, vh);
      netTick(dt);
      self.score = Math.round((G.alt || 0) * 2.5);
    }
    function finishRun() {
      const atTop = p => !p.dead && MH - p.y > SUM - 9;
      const made = scouts.map(p => ({ name: p.name, ci: p.ci, ok: atTop(p), me: p === me }));
      const ok = atTop(me);
      G.res = { ok, made, time: G.clock, deaths: G.deaths, t: 0 };
      if (ok) { SV.wins++; if (!SV.best || G.clock < SV.best) SV.best = G.clock; try { JING('win'); } catch (_) {} } else { try { JING('over'); } catch (_) {} }
      SV.hi = Math.max(SV.hi || 0, Math.round((G.alt || 0) * 2.5)); save();
    }
    /* ---------- weather particles (world space around the camera) ---------- */
    function stepWeather(dt, vw, vh) {
      const b = bioOf(MH - G.camY), P = G.parts, want = b === 'frost' ? 70 : b === 'kiln' ? 45 : b === 'tangle' ? 26 : 22;
      const wind = b === 'frost' ? windAt() : 0;
      while (P.length < want) P.push(spawnP(b, vw, vh, true));
      for (let i = P.length - 1; i >= 0; i--) {
        const q = P[i]; q.t += dt;
        if (q.k === 'snow') { q.x += (Math.sin(q.t * 1.3 + q.s * 9) * 0.5 + wind * 9) * dt; q.y += (1.4 + q.s * 1.5) * dt; }
        else if (q.k === 'leaf') { q.x += Math.sin(q.t * 1.7 + q.s * 7) * 1.1 * dt; q.y += 0.9 * dt; q.r += dt * 2; }
        else if (q.k === 'ash') { q.x += Math.sin(q.t + q.s * 5) * 0.4 * dt; q.y += 0.5 * dt; }
        else if (q.k === 'ember') { q.x += Math.sin(q.t * 3 + q.s * 5) * 0.6 * dt; q.y -= (1.2 + q.s) * dt; }
        else { q.x += Math.sin(q.t * 0.7 + q.s * 9) * 0.25 * dt; q.y += Math.cos(q.t * 0.6 + q.s * 5) * 0.2 * dt; }
        if (q.x < G.camX - vw / 2 - 2 || q.x > G.camX + vw / 2 + 2 || q.y < G.camY - vh / 2 - 2 || q.y > G.camY + vh / 2 + 2 || q.k !== spawnK(b, q.s)) P[i] = spawnP(b, vw, vh, false, q);
      }
      if (P.length > want) P.length = want;
    }
    const spawnK = (b, s) => b === 'frost' ? 'snow' : b === 'kiln' ? (s < 0.35 ? 'ember' : 'ash') : b === 'tangle' ? (s < 0.4 ? 'leaf' : 'mote') : 'mote';
    function spawnP(b, vw, vh, any, old) {
      const s = Math.random(), k = spawnK(b, s), q = old || {};
      q.k = k; q.s = s; q.t = Math.random() * 10; q.r = Math.random() * 6;
      q.x = G.camX + (Math.random() - 0.5) * (vw + 3);
      if (any) q.y = G.camY + (Math.random() - 0.5) * (vh + 3);
      else q.y = k === 'ember' ? G.camY + vh / 2 + 1 : k === 'mote' ? G.camY + (Math.random() - 0.5) * vh : G.camY - vh / 2 - 1;
      return q;
    }
    /* ---------- online ---------- */
    const pk = p => [Math.round(p.x * 100) / 100, Math.round(p.y * 100) / 100, Math.round(p.vx * 10) / 10, Math.round(p.vy * 10) / 10, 'gacurmk'.indexOf(p.st), p.side, p.face, Math.round(p.sta * 100) / 100, Math.round((p.af[0] + p.af[1] + p.af[2] + p.af[3]) * 100) / 100, p.dead ? 1 : 0, Math.round(p.anim * 10) / 10, p.cheer > 0 ? 1 : 0];
    function unpk(p, s) {
      if (!Array.isArray(s) || s.length < 12) return; const ok = v => typeof v === 'number' && isFinite(v);
      if (!ok(s[0]) || !ok(s[1])) return;
      if (p.tx == null) { p.x = s[0]; p.y = s[1]; }
      p.tx = clamp(s[0], -2, MW + 2); p.ty = clamp(s[1], -5, MH + 5); p.vx = ok(s[2]) ? s[2] : 0; p.vy = ok(s[3]) ? s[3] : 0;
      p.st = 'gacurmk'[s[4] | 0] || 'g'; p.side = s[5] > 0 ? 1 : -1; p.face = s[6] > 0 ? 1 : -1; p.sta = +s[7] || 0; p.afs = +s[8] || 0; p.dead = s[9] ? 1 : 0; p.anim = +s[10] || 0; if (s[11]) p.cheer = 0.3; p.lastS = G.t;
    }
    function follow(p, dt) {
      if (p.tx == null) return;
      p.tx += p.vx * dt * 0.5; p.ty += p.vy * dt * 0.5;
      const dx = p.tx - p.x, dy = p.ty - p.y;
      if (dx * dx + dy * dy > 64) { p.x = p.tx; p.y = p.ty; } else { const f = Math.min(1, dt * 14); p.x += dx * f; p.y += dy * f; }
    }
    function netTick(dt) {
      if (!net) return; net.sendT -= dt; if (net.sendT > 0) return; net.sendT = 1 / 15;
      if (net.host) NET.bcast({ k: 'S', n: net.n, P: scouts.filter(p => p === me || G.t - p.lastS < 4).map(p => [p.pid].concat(pk(p))) }, true);
      else NET.send({ k: 'p', n: net.n, s: pk(me) }, true);
    }
    /* ---------- drawing helpers ---------- */
    const W2S = (x, y) => [(x - G.camX) * G.s + self.w / 2, (y - G.camY) * G.s + self.h / 2];
    function skyCols() {
      const t = G.tod, K = [[0, '#070b24', '#141a44'], [4.4, '#0a1030', '#1c2350'], [5.6, '#3a3f86', '#f39a72'], [6.6, '#5a86d8', '#ffd0a0'], [8.5, '#3f86e0', '#bfe3ff'], [13, '#2f7be0', '#cdeaff'], [16.8, '#4e7ad0', '#ffe0a8'], [18.4, '#3a3f8a', '#ff8a62'], [19.6, '#1a1c50', '#7a4a8a'], [20.8, '#0a1030', '#1c2350'], [24, '#070b24', '#141a44']];
      let i = 0; while (i < K.length - 2 && K[i + 1][0] <= t) i++;
      const a = K[i], b = K[i + 1], k = (t - a[0]) / (b[0] - a[0]);
      let top = mixc(a[1], b[1], k), bot = mixc(a[2], b[2], k);
      const alt = MH - G.camY, bio = bioOf(alt), nf = nightF();
      top = mixc(top, '#0e2a78', clamp(alt / 900, 0, 0.45) * (1 - nf));
      if (bio === 'kiln') { bot = mixc(bot, '#c0502a', 0.45); top = mixc(top, '#3a1a20', 0.35); }
      if (bio === 'frost') bot = mixc(bot, '#dfe9f7', 0.25 * (1 - nf));
      if (bio === 'mesa') bot = mixc(bot, '#ffc27a', 0.3 * (1 - nf));
      return [top, bot];
    }
    function drawSky(c0) {
      const FW0 = self.W, FH0 = self.H;
      if (!G.sky || G.sky.width !== FW0 || G.sky.height !== FH0) { G.sky = document.createElement('canvas'); G.sky.width = FW0; G.sky.height = FH0; G.skyx = G.sky.getContext('2d'); G.skyF = 0; }
      if ((G.skyF++ & 3) === 0 || G.skyDirty) { G.skyDirty = false; const c = G.skyx; c.setTransform(1, 0, 0, 1, self.ox, self.oy); paintSky(c); }
      c0.drawImage(G.sky, -self.ox, -self.oy, FW0, FH0);
    }
    function paintSky(c) {
      const w = self.w, h = self.h, X = -self.ox, Y = -self.oy, FW = self.W, FH = self.H;
      const [top, bot] = skyCols(), nf = nightF(), alt = MH - G.camY;
      const g = c.createLinearGradient(0, Y, 0, Y + FH); g.addColorStop(0, top); g.addColorStop(0.62, bot); g.addColorStop(1, bot);
      c.fillStyle = g; c.fillRect(X, Y, FW, FH);
      /* stars */
      if (nf > 0.05) { c.fillStyle = '#ffffff'; for (let i = 0; i < 70; i++) { const sx = X + hsh(i, 1, 5) * FW, sy = Y + hsh(i, 2, 5) * FH * 0.6, tw = 0.5 + 0.5 * Math.sin(G.t * 2 + i); c.globalAlpha = nf * (0.3 + 0.6 * tw) * hsh(i, 3, 5); c.fillRect(sx, sy, 1.6, 1.6); } c.globalAlpha = 1; }
      /* sun + moon */
      const arc = (t0, len, R, col, glow) => { const k = (G.tod - t0 + 24) % 24 / len; if (k < 0 || k > 1) return; const sx = X + FW * (0.08 + 0.84 * k), sy = Y + FH * (0.62 - 0.5 * Math.sin(Math.PI * k)); const gr = c.createRadialGradient(sx, sy, R * 0.4, sx, sy, R * 5); gr.addColorStop(0, rgba(glow, 0.55)); gr.addColorStop(1, rgba(glow, 0)); c.fillStyle = gr; c.fillRect(sx - R * 5, sy - R * 5, R * 10, R * 10); c.fillStyle = col; c.beginPath(); c.arc(sx, sy, R, 0, TAU); c.fill(); };
      arc(5.4, 14, Math.min(w, h) * 0.05, '#fff6d8', '#ffd890');
      arc(19.2, 10.4, Math.min(w, h) * 0.035, '#eef2ff', '#a8b8ff');
      /* horizon, ocean, distant islands, cloud sea */
      const hy = Y + FH * 0.6, am = alt * 2.5;
      const sea = c.createLinearGradient(0, hy, 0, Y + FH); sea.addColorStop(0, mixc(bot, '#2a6aa8', 0.55)); sea.addColorStop(1, mixc(top, '#0a2a50', 0.5));
      c.fillStyle = sea; c.fillRect(X, hy, FW, Y + FH - hy);
      c.globalAlpha = 0.35; c.fillStyle = mixc(bot, '#ffffff', 0.5); for (let i = 0; i < 14; i++) { const yy = hy + 3 + i * i * 1.6, ww = FW * (0.1 + hsh(i, 9, 2) * 0.25), xx = X + ((hsh(i, 8, 2) * FW + G.t * (3 + i)) % (FW + ww)) - ww; c.fillRect(xx, yy, ww, 1); } c.globalAlpha = 1;
      const range = (seed, amp, base, fac, col, step) => {
        const by = hy - base + am * fac; if (by - amp > Y + FH) return;
        c.fillStyle = col; c.beginPath(); c.moveTo(X, Y + FH);
        for (let x = 0; x <= FW + step; x += step) { const u = (x + G.camX * G.s * fac * 0.3) / FW; const yy = by - amp * (0.5 + 0.28 * Math.sin(u * 7.1 + seed) + 0.16 * Math.sin(u * 17.3 + seed * 2) + 0.06 * Math.sin(u * 41 + seed * 3)); c.lineTo(X + x, yy); }
        c.lineTo(X + FW, Y + FH); c.closePath(); c.fill();
      };
      const haze = mixc(bot, top, 0.15);
      range(1.3, FH * 0.08, FH * 0.03, 0.02, mixc(haze, '#6a7aa0', 0.25), 12);
      range(4.1, FH * 0.11, FH * 0.0, 0.06, mixc(haze, '#3a5a6a', 0.45), 10);
      range(2.2, FH * 0.1, -FH * 0.04, 0.12, mixc(haze, '#24483e', 0.6), 9);
      /* cloud bank: above you low down, under you up high */
      const cy = hy + (alt - 330) * 0.9;
      if (cy > Y - FH * 0.2 && cy < Y + FH * 1.3) {
        const cc = mixc(bot, '#ffffff', 0.6 - nf * 0.4);
        const above = alt >= 330, n0 = above ? 26 : 14;
        c.fillStyle = rgba(cc, above ? 0.92 : 0.75);
        for (let i = 0; i < n0; i++) { const r = FW * (0.05 + hsh(i, 4, 7) * (above ? 0.08 : 0.05)), xx = X + ((hsh(i, 5, 7) * (FW + 2 * r) + G.t * 4 + G.camX * G.s * 0.15) % (FW + 2 * r)) - r, yy = cy + (hsh(i, 6, 7) - 0.5) * FH * (above ? 0.04 : 0.12); c.beginPath(); c.arc(xx, yy, r, 0, TAU); if (!above) c.arc(xx + r * 0.9, yy + r * 0.2, r * 0.7, 0, TAU); c.fill(); }
        if (above) { const cg = c.createLinearGradient(0, cy, 0, Y + FH); cg.addColorStop(0, rgba(cc, 0.95)); cg.addColorStop(1, rgba(mixc(cc, top, 0.3), 1)); c.fillStyle = cg; c.fillRect(X, cy, FW, Math.max(0, Y + FH - cy)); }
      }
    }
    /* terrain bands are painted once into bitmaps (max 4 alive) and blitted; only the kiln glow is drawn live */
    const BMP = new Map();
    function freeBmps() { BMP.forEach(o => { o.cv.width = 1; o.cv.height = 1; }); BMP.clear(); }
    function bandBmp(bi, nfq) {
      const s = G.s, d = self.d || 1, key = (s * d).toFixed(2) + '|' + nfq, o = BMP.get(bi);
      if (o && o.key === key) { o.used = G.t; return o; }
      const B = band(bi), PX = s * d, W0 = Math.ceil((MW + 1) * PX), H0 = Math.ceil((B.r1 - B.r0 + 2) * PX);
      let cv = o && o.cv; if (!cv) { if (BMP.size >= 4) { let old = null; BMP.forEach((v, k) => { if (!old || v.used < old[1].used) old = [k, v]; }); old[1].cv.width = 1; old[1].cv.height = 1; BMP.delete(old[0]); } cv = document.createElement('canvas'); }
      cv.width = W0; cv.height = H0; const c = cv.getContext('2d');
      c.setTransform(PX, 0, 0, PX, 0.5 * PX, -(B.r0 - 1) * PX);
      paintBand(c, B, nfq / 4);
      const n = { cv, key, used: G.t, r0: B.r0, r1: B.r1 }; BMP.set(bi, n); return n;
    }
    function paintBand(c, B, nf) {
      const sunk = 1 - nf * 0.75;
      c.save(); c.clip(B.fill);
      for (let y = B.r0; y < B.r1; y++) { c.fillStyle = rowCol(y); c.fillRect(-1, y - (y === B.r0 ? 0.12 : 0.01), MW + 2, 1.02 + (y === B.r0 || y === B.r1 - 1 ? 0.11 : 0)); }
      const dg = c.createLinearGradient(MW - 16, 0, MW, 0); dg.addColorStop(0, 'rgba(0,0,0,0)'); dg.addColorStop(1, 'rgba(0,0,0,.32)'); c.fillStyle = dg; c.fillRect(MW - 16, B.r0 - 0.12, 16.2, B.r1 - B.r0 + 0.24);
      c.strokeStyle = BIO[bioOf(MH - B.r0 - 8)].tex; c.lineWidth = 0.07; c.lineCap = 'round'; c.stroke(B.tex);
      for (const [ix, iy] of B.ice) { const ig = c.createLinearGradient(ix - 0.1, 0, ix + 1.7, 0); ig.addColorStop(0, 'rgba(215,240,255,.7)'); ig.addColorStop(0.3, 'rgba(170,215,245,.3)'); ig.addColorStop(1, 'rgba(170,215,245,0)'); c.fillStyle = ig; c.fillRect(ix - 0.2, iy - 0.05, 1.9, 1.1); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(ix + 0.15, iy + 0.15); c.lineTo(ix + 0.4, iy + 0.75); c.stroke(); }
      c.lineJoin = 'round';
      c.strokeStyle = 'rgba(10,6,4,.28)'; c.lineWidth = 1.5; c.stroke(B.edge);
      c.strokeStyle = 'rgba(10,6,4,.25)'; c.lineWidth = 0.55; c.stroke(B.edge);
      c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 0.9; c.stroke(B.under);
      const bb = BIO[bioOf(MH - B.r0 - 8)];
      c.globalAlpha = 0.55 * sunk; c.strokeStyle = bb.lit; c.lineWidth = 0.32; c.stroke(B.lit); c.globalAlpha = 1;
      for (const k in B.top) { const T = BIO[k]; c.strokeStyle = T.cap2; c.lineWidth = 0.78; c.stroke(B.top[k]); c.strokeStyle = T.cap; c.lineWidth = 0.42; c.stroke(B.top[k]); }
      c.strokeStyle = '#3a1810'; c.lineWidth = 0.12; c.stroke(B.glow);
      c.restore();
      c.lineJoin = 'round'; c.lineCap = 'round';
      c.strokeStyle = 'rgba(20,12,8,.55)'; c.lineWidth = 0.07; c.stroke(B.edge);
      for (const k in B.top) { const T = BIO[k]; if (k === 'frost') { c.strokeStyle = '#f8fbff'; c.lineWidth = 0.2; c.save(); c.translate(0, -0.07); c.stroke(B.top[k]); c.restore(); } else if (k === 'shore' || k === 'tangle' || k === 'sand') { c.strokeStyle = T.cap; c.lineWidth = 0.12; c.save(); c.translate(0, -0.04); c.stroke(B.top[k]); c.restore(); } }
    }
    function terrainPass(c, vy0, vy1) {
      const b0 = Math.max(0, Math.floor(vy0 / BR)), b1 = Math.min(Math.ceil(MH / BR) - 1, Math.floor(vy1 / BR));
      const nfq = Math.round(nightF() * 4);
      for (let bi = b0; bi <= b1; bi++) { const B = band(bi); for (let y = B.r0; y < B.r1; y++) if (WD.g[y * MW + MW - 1]) { c.fillStyle = rowCol(y); c.fillRect(MW - 0.02, y - 0.02, 30, 1.04); c.fillStyle = 'rgba(0,0,0,.32)'; c.fillRect(MW - 0.02, y - 0.02, 30, 1.04); } }
      for (let bi = b0; bi <= b1; bi++) { const o = bandBmp(bi, nfq); c.drawImage(o.cv, -0.5, o.r0 - 1, o.cv.width / (G.s * (self.d || 1)), o.cv.height / (G.s * (self.d || 1))); }
      for (let bi = b0; bi <= b1; bi++) {
        const B = band(bi); if (bioOf(MH - B.r0 - 8) !== 'kiln' && bioOf(MH - B.r1 + 2) !== 'kiln') continue;
        c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,110,40,' + (0.55 + 0.25 * Math.sin(G.t * 2)) + ')'; c.lineWidth = 0.07; c.stroke(B.glow); c.strokeStyle = 'rgba(255,80,20,.18)'; c.lineWidth = 0.3; c.stroke(B.glow); c.restore();
      }
    }
    /* beach + wreck at the very bottom */
    function drawBeach(c) {
      const y = MH - 3;
      const sg = c.createLinearGradient(0, y, 0, y + 3); sg.addColorStop(0, '#e8cc92'); sg.addColorStop(1, '#d9b97c');
      c.fillStyle = sg; c.fillRect(-40, y, 40, 4); const X0 = WD.spawnX - 4;
      c.fillStyle = 'rgba(80,150,200,.55)'; c.beginPath(); c.moveTo(-40, y + 0.2); for (let x = -40; x <= X0; x += 0.5) c.lineTo(x, y + 0.15 + Math.sin(x * 1.3 + G.t * 1.6) * 0.08); c.lineTo(X0 + Math.sin(G.t * 0.8) * 0.6, y + 0.4); c.lineTo(X0 + Math.sin(G.t * 0.8) * 0.6, y + 3); c.lineTo(-40, y + 3); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 0.08; c.beginPath(); c.moveTo(-40, y + 0.18); for (let x = -40; x <= X0 + Math.sin(G.t * 0.8) * 0.6; x += 0.5) c.lineTo(x, y + 0.15 + Math.sin(x * 1.3 + G.t * 1.6) * 0.08); c.stroke();
      /* wrecked boat */
      c.save(); c.translate(X0 + 1.2, y + 0.15); c.rotate(-0.12);
      c.fillStyle = '#7a4a2a'; c.beginPath(); c.moveTo(-2.4, -0.9); c.lineTo(2.2, -1.1); c.quadraticCurveTo(2.0, 0.1, 0.6, 0.2); c.lineTo(-1.6, 0.2); c.quadraticCurveTo(-2.2, -0.2, -2.4, -0.9); c.fill();
      c.fillStyle = '#e8e0cc'; c.fillRect(-2.2, -1.0, 4.3, 0.18); c.fillStyle = '#c0392b'; c.fillRect(-2.0, -0.62, 3.8, 0.12);
      c.strokeStyle = '#4a2c18'; c.lineWidth = 0.1; c.beginPath(); c.moveTo(-0.3, -1); c.lineTo(-0.1, -3.4); c.stroke();
      c.fillStyle = 'rgba(240,235,220,.9)'; c.beginPath(); c.moveTo(-0.1, -3.3); c.quadraticCurveTo(1.1, -2.6, 0.9, -1.3); c.lineTo(-0.15, -1.3); c.fill();
      c.restore();
      /* a hand-painted sign */
      const sx = WD.spawnX + 3.6; c.fillStyle = '#6a4424'; c.fillRect(sx - 0.06, y - 1.5, 0.12, 1.5); c.fillStyle = '#c89a5a'; QG.rr(c, sx - 0.8, y - 1.75, 1.6, 0.6, 0.1); c.fill();
      wtext(c, 'UP ↑', sx, y - 1.45, 0.32, '#4a2c18');
      for (let i = 0; i < 4; i++) { const px = WD.spawnX - 1.5 + i * 1.7; c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(px, y + 0.3 + (i % 2) * 0.5, 0.12, 0.05, 0.3, 0, TAU); c.fill(); }
    }
    function drawDeco(c, d) {
      const t = G.t;
      if (d.k === 'tuft' || d.k === 'fern' || d.k === 'dry') {
        const col = d.k === 'tuft' ? '#6ab84a' : d.k === 'fern' ? '#3e9a34' : '#c8a060', s = d.s, n = d.k === 'fern' ? 5 : 4;
        c.strokeStyle = col; c.lineWidth = d.k === 'fern' ? 0.09 : 0.06; c.lineCap = 'round'; c.beginPath();
        for (let i = 0; i < n; i++) { const a = -0.9 + i * 1.8 / (n - 1), sw = Math.sin(t * 1.5 + d.x * 3) * 0.05; c.moveTo(d.x, d.y); c.quadraticCurveTo(d.x + a * 0.15 * s, d.y - 0.3 * s, d.x + (a * 0.32 + sw) * s, d.y - (0.42 - Math.abs(a) * 0.1) * s * (d.k === 'fern' ? 1.4 : 1)); }
        c.stroke();
      } else if (d.k === 'shell') { c.fillStyle = '#f8e6d8'; c.beginPath(); c.arc(d.x, d.y - 0.04, 0.09, Math.PI, 0); c.fill(); }
      else if (d.k === 'flower') { c.strokeStyle = '#3e8a34'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(d.x, d.y - 0.35); c.stroke(); c.fillStyle = d.c; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; c.beginPath(); c.arc(d.x + Math.cos(a) * 0.07, d.y - 0.38 + Math.sin(a) * 0.07, 0.055, 0, TAU); c.fill(); } c.fillStyle = '#ffe36b'; c.beginPath(); c.arc(d.x, d.y - 0.38, 0.04, 0, TAU); c.fill(); }
      else if (d.k === 'shroom') { const s = d.s; c.fillStyle = '#efe6d0'; c.fillRect(d.x - 0.04 * s, d.y - 0.25 * s, 0.08 * s, 0.25 * s); const glow = nightF(); c.fillStyle = glow > 0.3 ? '#7affd8' : '#e86a4a'; c.beginPath(); c.ellipse(d.x, d.y - 0.25 * s, 0.17 * s, 0.11 * s, 0, Math.PI, 0); c.fill(); }
      else if (d.k === 'drift') { c.fillStyle = '#f6faff'; c.beginPath(); c.ellipse(d.x, d.y, 0.35 * d.s, 0.14 * d.s, 0, Math.PI, 0); c.fill(); }
      else if (d.k === 'pebble') { c.fillStyle = d.dark ? '#2a2224' : '#a8826a'; c.beginPath(); c.ellipse(d.x, d.y - 0.05, 0.13, 0.08, 0, 0, TAU); c.fill(); }
      else if (d.k === 'vent') { c.fillStyle = '#2a2224'; c.beginPath(); c.ellipse(d.x, d.y - 0.04, 0.2 * d.s, 0.09 * d.s, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,120,40,' + (0.5 + 0.3 * Math.sin(t * 3 + d.x * 5)) + ')'; c.beginPath(); c.ellipse(d.x, d.y - 0.05, 0.1 * d.s, 0.04 * d.s, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(200,190,190,.18)'; const u = (t * 0.6 + d.x) % 1; c.beginPath(); c.arc(d.x + Math.sin(u * 6) * 0.1, d.y - 0.2 - u * 1.2, 0.12 + u * 0.25, 0, TAU); c.fill(); }
      else if (d.k === 'icicle') { c.fillStyle = 'rgba(210,240,255,.9)'; c.beginPath(); c.moveTo(d.x - 0.09, d.y); c.lineTo(d.x + 0.09, d.y); c.lineTo(d.x, d.y + 0.55 * d.s); c.fill(); }
      else if (d.k === 'palm') {
        const s = d.s, sw = Math.sin(t * 0.9 + d.x) * 0.05, f = d.f;
        c.strokeStyle = '#8a6440'; c.lineWidth = 0.16 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(d.x, d.y); c.quadraticCurveTo(d.x + f * 0.5 * s, d.y - 1.4 * s, d.x + f * 0.35 * s + sw, d.y - 2.6 * s); c.stroke();
        const tx = d.x + f * 0.35 * s + sw, ty = d.y - 2.6 * s;
        c.fillStyle = '#3f9a3a';
        for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.55 + Math.sin(t * 1.2 + i) * 0.04; c.save(); c.translate(tx, ty); c.rotate(a + Math.PI / 2); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(0.5 * s, -0.3 * s, 1.2 * s, 0.25 * s); c.quadraticCurveTo(0.5 * s, 0.05 * s, 0, 0); c.fill(); c.restore(); }
        c.fillStyle = '#6a4a2a'; c.beginPath(); c.arc(tx - 0.1, ty + 0.1, 0.1 * s, 0, TAU); c.arc(tx + 0.12, ty + 0.12, 0.1 * s, 0, TAU); c.fill();
      } else if (d.k === 'tree') {
        const s = d.s; c.fillStyle = '#5a4030'; c.fillRect(d.x - 0.1 * s, d.y - 1.6 * s, 0.2 * s, 1.6 * s);
        const cols = ['#2f7a2a', '#3e9234', '#58ad44'];
        cols.forEach((cl, i) => { c.fillStyle = cl; c.beginPath(); c.arc(d.x - 0.35 * s + i * 0.12, d.y - 1.7 * s - i * 0.2 * s, (0.75 - i * 0.12) * s, 0, TAU); c.arc(d.x + 0.4 * s - i * 0.1, d.y - 1.85 * s - i * 0.18 * s, (0.65 - i * 0.1) * s, 0, TAU); c.fill(); });
      } else if (d.k === 'pine') {
        const s = d.s; c.fillStyle = '#4a3a2a'; c.fillRect(d.x - 0.07 * s, d.y - 0.5 * s, 0.14 * s, 0.5 * s);
        for (let i = 0; i < 3; i++) { const yy = d.y - 0.35 * s - i * 0.55 * s, ww = (0.75 - i * 0.18) * s; c.fillStyle = '#2a5a4a'; c.beginPath(); c.moveTo(d.x - ww, yy); c.lineTo(d.x + ww, yy); c.lineTo(d.x, yy - 0.9 * s); c.fill(); c.fillStyle = '#f2f8ff'; c.beginPath(); c.moveTo(d.x - ww * 0.55, yy - 0.42 * s); c.lineTo(d.x + ww * 0.4, yy - 0.5 * s); c.lineTo(d.x, yy - 0.9 * s); c.fill(); }
      } else if (d.k === 'hoodoo') {
        const s = d.s; c.fillStyle = '#b55a32'; c.beginPath(); c.moveTo(d.x - 0.35 * s, d.y); c.lineTo(d.x - 0.18 * s, d.y - 1.6 * s); c.lineTo(d.x + 0.18 * s, d.y - 1.6 * s); c.lineTo(d.x + 0.35 * s, d.y); c.fill();
        c.fillStyle = '#e0a070'; c.fillRect(d.x - 0.3 * s, d.y - 0.6 * s, 0.6 * s, 0.12 * s); c.fillStyle = '#6a3a24'; c.beginPath(); c.ellipse(d.x, d.y - 1.65 * s, 0.4 * s, 0.16 * s, 0, 0, TAU); c.fill();
      }
    }
    function drawHaz(c, h) {
      if (h.k === 'thorn') { c.strokeStyle = '#5a3a2a'; c.lineWidth = 0.07; c.beginPath(); for (let i = 0; i < 7; i++) { const a = -Math.PI + i / 6 * Math.PI, r = 0.55; c.moveTo(h.x, h.y); c.quadraticCurveTo(h.x + Math.cos(a) * r * 0.4, h.y - 0.5, h.x + Math.cos(a) * r, h.y + Math.sin(a) * r * 0.9); } c.stroke(); c.fillStyle = '#d04a5a'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(h.x + (hsh(i, h.x * 10 | 0, 3) - 0.5) * 0.9, h.y - 0.15 - hsh(i, 2, h.x * 10 | 0) * 0.45, 0.05, 0, TAU); c.fill(); } }
      else if (h.k === 'urchin') { c.strokeStyle = '#3a1a4a'; c.lineWidth = 0.04; c.beginPath(); for (let i = 0; i < 12; i++) { const a = Math.PI + i / 11 * Math.PI; c.moveTo(h.x, h.y - 0.12); c.lineTo(h.x + Math.cos(a) * 0.32, h.y - 0.12 + Math.sin(a) * 0.32); } c.stroke(); c.fillStyle = '#6a2a8a'; c.beginPath(); c.arc(h.x, h.y - 0.1, 0.15, 0, TAU); c.fill(); }
      else if (h.k === 'cactus') { const s = h.s; c.fillStyle = '#4a8a3a'; QG.rr(c, h.x - 0.12 * s, h.y - 1.1 * s, 0.24 * s, 1.1 * s, 0.12 * s); c.fill(); QG.rr(c, h.x - 0.4 * s, h.y - 0.8 * s, 0.14 * s, 0.4 * s, 0.07 * s); c.fill(); QG.rr(c, h.x - 0.4 * s, h.y - 0.52 * s, 0.3 * s, 0.12 * s, 0.06 * s); c.fill(); QG.rr(c, h.x + 0.27 * s, h.y - 0.95 * s, 0.13 * s, 0.4 * s, 0.07 * s); c.fill(); QG.rr(c, h.x + 0.1 * s, h.y - 0.64 * s, 0.3 * s, 0.12 * s, 0.06 * s); c.fill(); c.fillStyle = '#ff7aa8'; c.beginPath(); c.arc(h.x, h.y - 1.12 * s, 0.07 * s, 0, TAU); c.fill(); }
    }
    function drawCrit(c, k) {
      const x = critX(k), y = k.y, f = critF(k), t = G.t * 10;
      c.save(); c.translate(x, y); c.scale(f, 1);
      if (k.k === 'crab') { c.strokeStyle = '#a8301e'; c.lineWidth = 0.05; c.beginPath(); for (let i = 0; i < 3; i++) { const o = Math.sin(t + i) * 0.04; c.moveTo(-0.1 - i * 0.05, -0.12); c.lineTo(-0.28 - i * 0.04, o); c.moveTo(0.1 + i * 0.05, -0.12); c.lineTo(0.28 + i * 0.04, -o); } c.stroke(); c.fillStyle = '#e04a2a'; c.beginPath(); c.ellipse(0, -0.17, 0.25, 0.13, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(0.32, -0.3, 0.08, 0, TAU); c.arc(-0.32, -0.3, 0.08, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.fillRect(0.05, -0.36, 0.05, 0.08); c.fillRect(-0.1, -0.36, 0.05, 0.08); }
      else { c.fillStyle = '#2a1a14'; c.beginPath(); c.ellipse(0, -0.12, 0.22, 0.09, 0, 0, TAU); c.fill(); c.strokeStyle = '#2a1a14'; c.lineWidth = 0.06; c.beginPath(); c.moveTo(-0.2, -0.12); c.quadraticCurveTo(-0.45, -0.5, -0.1, -0.5 + Math.sin(t * 0.4) * 0.03); c.stroke(); c.fillStyle = '#e0a020'; c.beginPath(); c.arc(-0.1, -0.5, 0.05, 0, TAU); c.fill(); c.beginPath(); for (let i = 0; i < 3; i++) { const o = Math.sin(t + i) * 0.03; c.moveTo(-0.05 + i * 0.07, -0.08); c.lineTo(-0.08 + i * 0.1, o); } c.stroke(); c.lineWidth = 0.05; c.beginPath(); c.moveTo(0.2, -0.12); c.lineTo(0.34, -0.2); c.lineTo(0.38, -0.12); c.stroke(); }
      c.restore();
    }
    function drawItem(c, k, x, y, s) {
      const I = ITEM[k]; s = s || 1;
      c.save(); c.translate(x, y); c.scale(s, s);
      if (k[0] === 'b') { c.fillStyle = I.c; c.beginPath(); c.arc(-0.08, 0, 0.13, 0, TAU); c.arc(0.1, 0.03, 0.12, 0, TAU); c.arc(0.01, -0.12, 0.12, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(-0.12, -0.04, 0.04, 0, TAU); c.fill(); c.strokeStyle = '#3a7a2a'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(0.01, -0.22); c.lineTo(0.08, -0.34); c.stroke(); }
      else if (k === 'mix') { c.fillStyle = '#d8c8a8'; QG.rr(c, -0.2, -0.26, 0.4, 0.46, 0.06); c.fill(); c.fillStyle = '#c98a3a'; c.fillRect(-0.2, -0.12, 0.4, 0.16); c.fillStyle = '#6a3a1a'; c.beginPath(); c.arc(-0.07, -0.04, 0.04, 0, TAU); c.arc(0.07, -0.05, 0.035, 0, TAU); c.fill(); }
      else if (k === 'band') { c.fillStyle = '#f4efe6'; QG.rr(c, -0.26, -0.11, 0.52, 0.22, 0.1); c.fill(); c.fillStyle = '#e0c8a8'; c.fillRect(-0.08, -0.11, 0.16, 0.22); c.fillStyle = '#e04a4a'; c.fillRect(-0.02, -0.07, 0.04, 0.14); c.fillRect(-0.07, -0.02, 0.14, 0.04); }
      else if (k === 'heat') { c.fillStyle = '#ff7a3a'; QG.rr(c, -0.2, -0.24, 0.4, 0.44, 0.07); c.fill(); c.strokeStyle = '#fff2c8'; c.lineWidth = 0.04; c.beginPath(); for (let i = -1; i <= 1; i++) { c.moveTo(i * 0.09, 0.08); c.quadraticCurveTo(i * 0.09 + 0.05, -0.02, i * 0.09, -0.12); } c.stroke(); }
      else if (k === 'anti') { c.fillStyle = '#e8e0f8'; QG.rr(c, -0.12, -0.32, 0.24, 0.12, 0.03); c.fill(); c.fillStyle = '#8a5ad8'; QG.rr(c, -0.15, -0.22, 0.3, 0.44, 0.08); c.fill(); c.fillStyle = '#fff'; c.fillRect(-0.03, -0.08, 0.06, 0.18); c.fillRect(-0.09, -0.02, 0.18, 0.06); }
      else if (k === 'drink') { c.fillStyle = '#3ad0ff'; QG.rr(c, -0.14, -0.3, 0.28, 0.56, 0.07); c.fill(); c.fillStyle = '#d0d8e0'; c.fillRect(-0.12, -0.32, 0.24, 0.05); c.fillStyle = '#ffe14a'; c.beginPath(); c.moveTo(0.04, -0.18); c.lineTo(-0.06, 0.02); c.lineTo(0.01, 0.02); c.lineTo(-0.04, 0.17); c.lineTo(0.07, -0.04); c.lineTo(0, -0.04); c.fill(); }
      else if (k === 'piton') { c.strokeStyle = '#b8c2cc'; c.lineWidth = 0.07; c.beginPath(); c.moveTo(-0.25, 0.18); c.lineTo(0.15, -0.12); c.stroke(); c.beginPath(); c.arc(0.2, -0.15, 0.1, 0, TAU); c.stroke(); }
      else if (k === 'rope') { c.strokeStyle = '#d8b070'; c.lineWidth = 0.07; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, 0, 0.24 - i * 0.06, 0.16 - i * 0.04, 0.2, 0, TAU); c.stroke(); } }
      c.restore();
    }
    /* the scout: chunky little hiker drawn from round-capped limbs */
    function drawScout(c, p, alpha) {
      const J = JACK[p.ci % 4], st = p.st, a = p.anim, f = p.face;
      c.save(); c.translate(p.x, p.y); c.globalAlpha = alpha == null ? 1 : alpha;
      const limb = (pts, col, wd) => { c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(20,14,10,.85)'; c.lineWidth = wd + 0.07; c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.stroke(); c.strokeStyle = col; c.lineWidth = wd; c.stroke(); };
      if (st === 'k') { c.rotate(-Math.PI / 2 * f); c.translate(-0.7 * f, 0.55); c.globalAlpha *= 0.85; }
      c.scale(f, 1);
      const pants = '#3a4560', skin = '#f2c29b', boot = '#4a3424';
      let hip = [0, -0.6], neck = [0.02, -1.08], lf, rf, la, ra, lean = 0;
      if (st === 'g' || st === 'm' || st === 'k') {
        const sw = Math.sin(a * 2.2) * 0.32 * (st === 'g' ? 1 : 0), bob = Math.abs(Math.cos(a * 2.2)) * 0.03;
        hip = [0, -0.6 + bob]; neck = [0.04, -1.07 + bob];
        lf = [hip[0] + Math.sin(sw) * 0.3, -0.33, hip[0] + Math.sin(sw) * 0.5, 0]; rf = [hip[0] - Math.sin(sw) * 0.3, -0.33, hip[0] - Math.sin(sw) * 0.5, 0];
        la = [neck[0] - 0.02 - sw * 0.4, -0.78, neck[0] - sw * 0.55, -0.55]; ra = [neck[0] + sw * 0.4, -0.78, neck[0] + sw * 0.55 + 0.05, -0.55];
        if (st === 'm') { la = [0.2, -1.3, 0.38, -1.45]; ra = [0.25, -1.2, 0.42, -1.3]; lean = 0.25; }
        if (p.cheer > 0) { la = [-0.1, -1.35, -0.12, -1.6]; ra = [0.2, -1.35, 0.25, -1.62]; }
      } else if (st === 'a') {
        const up = p.vy < 0; lf = [0.12, -0.36, -0.05, up ? -0.12 : -0.04]; rf = [-0.1, -0.32, -0.25, up ? -0.18 : -0.02];
        la = [-0.18, -1.2, -0.3, -1.42]; ra = [0.25, -1.2, 0.38, -1.4];
      } else if (st === 'c') {
        const k1 = Math.sin(a * 2), k2 = Math.sin(a * 2 + Math.PI);
        hip = [0.06, -0.62]; neck = [0.16, -1.08]; lean = 0.06;
        la = [0.3, -1.25 + k1 * 0.1, 0.34, -1.45 + k1 * 0.16]; ra = [0.32, -1.08 + k2 * 0.1, 0.36, -1.22 + k2 * 0.16];
        lf = [0.26, -0.42 + k2 * 0.07, 0.32, -0.12 + k2 * 0.12]; rf = [0.24, -0.36 + k1 * 0.07, 0.3, -0.02 + k1 * 0.1];
      } else if (st === 'u') {
        la = [0.05, -1.35, 0.16, -1.44]; ra = [-0.08, -1.35, -0.18, -1.44]; lf = [0.1, -0.33, 0.12, -0.02]; rf = [-0.08, -0.33, -0.1, 0];
      } else if (st === 'r') {
        const k1 = Math.sin(a * 2);
        la = [-0.05, -1.25, 0.0, -1.44 + k1 * 0.1]; ra = [0.05, -1.2, 0.0, -1.32 - k1 * 0.1]; lf = [0.1, -0.33, 0.04, -0.03]; rf = [-0.06, -0.3, -0.02, 0];
      }
      /* backpack */
      c.save(); c.translate(neck[0], 0); c.rotate(lean);
      c.fillStyle = '#7a5a3a'; QG.rr(c, -0.42, -1.08, 0.3, 0.52, 0.09); c.fill(); c.strokeStyle = 'rgba(20,14,10,.85)'; c.lineWidth = 0.05; c.stroke();
      c.fillStyle = '#d8b070'; c.beginPath(); c.ellipse(-0.27, -1.1, 0.17, 0.08, 0, 0, TAU); c.fill(); c.stroke();
      c.restore();
      limb([hip[0], hip[1], rf[0], rf[1], rf[2], rf[3]], pants, 0.17); limb([rf[2], rf[3], rf[2] + 0.07, rf[3]], boot, 0.15);
      limb([neck[0], neck[1] + 0.12, ra[0], ra[1], ra[2], ra[3]], J[1], 0.13);
      /* torso */
      c.save(); c.translate(hip[0], hip[1]); c.rotate(lean);
      c.fillStyle = J[0]; QG.rr(c, -0.2, -0.52, 0.4, 0.56, 0.13); c.fill(); c.strokeStyle = 'rgba(20,14,10,.85)'; c.lineWidth = 0.06; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-0.02, -0.48, 0.04, 0.46);
      c.fillStyle = J[2]; QG.rr(c, -0.17, -0.56, 0.36, 0.11, 0.05); c.fill();
      const sw = Math.sin(G.t * 6 + p.ci) * 0.05; c.beginPath(); c.moveTo(-0.15, -0.5); c.quadraticCurveTo(-0.38, -0.44 + sw, -0.48, -0.32 + sw); c.lineTo(-0.36, -0.3 + sw); c.quadraticCurveTo(-0.28, -0.4, -0.12, -0.44); c.fill();
      c.restore();
      limb([hip[0], hip[1], lf[0], lf[1], lf[2], lf[3]], pants, 0.17); limb([lf[2], lf[3], lf[2] + 0.07, lf[3]], boot, 0.15);
      /* head */
      const hx = neck[0] + lean * 0.6, hy = neck[1] - 0.17;
      c.fillStyle = skin; c.strokeStyle = 'rgba(20,14,10,.85)'; c.lineWidth = 0.06; c.beginPath(); c.arc(hx, hy, 0.21, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#2a1a14'; if (st === 'k') { c.fillRect(hx + 0.05, hy - 0.02, 0.08, 0.025); } else { c.beginPath(); c.arc(hx + 0.1, hy - 0.01, 0.028, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(240,120,110,.5)'; c.beginPath(); c.arc(hx + 0.06, hy + 0.08, 0.04, 0, TAU); c.fill();
      c.fillStyle = J[1]; c.beginPath(); c.arc(hx, hy - 0.02, 0.22, Math.PI * 1.02, Math.PI * 1.98); c.lineTo(hx + 0.22, hy - 0.02); c.fill(); c.stroke();
      c.fillStyle = J[2]; c.fillRect(hx - 0.22, hy - 0.06, 0.44, 0.07); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(hx - 0.06, hy - 0.27, 0.07, 0, TAU); c.fill(); c.stroke();
      limb([neck[0], neck[1] + 0.12, la[0], la[1], la[2], la[3]], J[0], 0.13);
      c.fillStyle = skin; c.beginPath(); c.arc(la[2], la[3], 0.07, 0, TAU); c.fill();
      c.restore();
    }
    /* ---------- world draw ---------- */
    function drawWorld(c) {
      const s = G.s, w = self.w, h = self.h, vw = w / s, vh = h / s;
      let shx = 0, shy = 0; if (G.shake > 0) { shx = (Math.random() - 0.5) * G.shake * 0.4; shy = (Math.random() - 0.5) * G.shake * 0.4; }
      const cx = G.camX + shx, cy = G.camY + shy, vy0 = cy - vh / 2 - 2, vy1 = cy + vh / 2 + 2, vx0 = cx - vw / 2 - 2, vx1 = cx + vw / 2 + 2;
      c.save(); c.translate(w / 2, h / 2); c.scale(s, s); c.translate(-cx, -cy);
      const inV = (x, y, m) => y > vy0 - (m || 0) && y < vy1 + (m || 0) && x > vx0 - 2 && x < vx1 + 2;
      /* waterfalls behind the rock edge */
      for (const f of WD.falls) { if (f.y1 < vy0 || f.y0 > vy1) continue; const g = c.createLinearGradient(f.x - 1, 0, f.x, 0); g.addColorStop(0, 'rgba(160,220,255,.15)'); g.addColorStop(1, 'rgba(220,245,255,.75)'); c.fillStyle = g; c.fillRect(f.x - f.w, f.y0, f.w + 0.1, f.y1 - f.y0); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 0.05; for (let i = 0; i < 4; i++) { const u = (G.t * 3 + i * 0.25) % 1; c.beginPath(); c.moveTo(f.x - f.w * (0.2 + i * 0.2), f.y0 + u * (f.y1 - f.y0)); c.lineTo(f.x - f.w * (0.2 + i * 0.2), f.y0 + u * (f.y1 - f.y0) + 1.2); c.stroke(); } c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(f.x - f.w / 2, f.y1, 0.9, 0.25, 0, 0, TAU); c.fill(); }
      terrainPass(c, vy0, vy1);
      if (vy1 > MH - 6) drawBeach(c);
      /* decor (before entities) */
      for (const d of WD.deco) if (inV(d.x, d.y, 3)) drawDeco(c, d);
      for (const hz of WD.haz) if (inV(hz.x, hz.y, 2)) drawHaz(c, hz);
      /* vines + ropes */
      for (const v of WD.vines) { if (v.y1 < vy0 || v.y0 > vy1) continue; c.strokeStyle = '#3a7a2a'; c.lineWidth = 0.09; c.beginPath(); c.moveTo(v.x, v.y0); const sw = Math.sin(G.t * 1.1 + v.ph) * 0.12; c.quadraticCurveTo(v.x + sw, (v.y0 + v.y1) / 2, v.x + sw * 0.6, v.y1); c.stroke(); c.fillStyle = '#4fa83a'; for (let y = v.y0 + 0.4; y < v.y1; y += 0.55) { const k = (y - v.y0) / (v.y1 - v.y0), xx = v.x + sw * k * 1.2; c.beginPath(); c.ellipse(xx + 0.12, y, 0.13, 0.06, 0.6, 0, TAU); c.ellipse(xx - 0.12, y + 0.25, 0.13, 0.06, -0.6, 0, TAU); c.fill(); } }
      for (const r of ropes) { if (r.y1 < vy0 || r.y0 > vy1) continue; const L = Math.min(1, r.t * 2), yb = r.y0 + (r.y1 - r.y0) * L; c.strokeStyle = '#8a6a3a'; c.lineWidth = 0.12; c.beginPath(); c.moveTo(r.x, r.y0); c.lineTo(r.x + Math.sin(G.t * 1.4) * 0.05, yb); c.stroke(); c.strokeStyle = '#e0c080'; c.lineWidth = 0.05; c.setLineDash([0.12, 0.12]); c.stroke(); c.setLineDash([]); c.fillStyle = '#b8c2cc'; c.fillRect(r.x - 0.12 + r.dir * 0.2, r.y0 - 0.1, 0.24, 0.12); }
      for (const q of WD.camps) if (inV(q.x, q.y, 3)) drawCamp(c, q);
      if (inV(WD.flare.x, WD.flare.y, 4)) drawFlare(c);
      for (const q of WD.cases) if (inV(q.x, q.y, 2)) drawCase(c, q);
      for (const b of WD.bushes) if (inV(b.x, b.y, 2)) drawBush(c, b);
      for (const k of WD.crit) if (inV(k.x0, k.y, 2)) drawCrit(c, k);
      for (const g of WD.geys) if (inV(g.x, g.y, 8)) drawGeyser(c, g);
      for (const q of pitons) if (inV(q.x, q.y, 1)) { c.strokeStyle = '#d0d8e0'; c.lineWidth = 0.08; c.beginPath(); c.moveTo(q.x - q.s * 0.05, q.y); c.lineTo(q.x - q.s * 0.35, q.y - 0.05); c.stroke(); c.beginPath(); c.arc(q.x - q.s * 0.38, q.y + 0.05, 0.09, 0, TAU); c.stroke(); }
      for (const it of items) if (!it.gone && inV(it.x, it.y, 1)) { const bob = it.vy == null ? Math.sin(G.t * 3 + it.x) * 0.06 : 0; c.fillStyle = 'rgba(255,240,180,.25)'; c.beginPath(); c.arc(it.x, it.y - 0.32 + bob, 0.36, 0, TAU); c.fill(); drawItem(c, it.k, it.x, it.y - 0.32 + bob, 1.05); }
      /* scouts */
      for (const p of scouts) if (p !== me && inV(p.x, p.y, 2)) { drawScout(c, p, p.dead ? 0.35 : 1); nameTag(c, p); }
      if (!me.dead || !net) drawScout(c, me, me.iv > 0 && Math.floor(G.t * 14) % 2 ? 0.55 : 1); else drawScout(c, me, 0.35);
      /* fx particles */
      for (const f of G.fxp) { c.globalAlpha = Math.max(0, 1 - f.t / f.life); c.fillStyle = f.c; c.beginPath(); c.arc(f.x, f.y, f.s, 0, TAU); c.fill(); } c.globalAlpha = 1;
      /* lava */
      if (me.lava != null && me.lava < vy1 + 2) drawLava(c, me.lava, vx0, vx1, vy1);
      /* weather */
      for (const q of G.parts) {
        if (q.k === 'snow') { c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(q.x, q.y, 0.04 + q.s * 0.05, 0, TAU); c.fill(); }
        else if (q.k === 'leaf') { c.save(); c.translate(q.x, q.y); c.rotate(q.r); c.fillStyle = q.s < 0.2 ? '#e8a030' : '#5aaa3a'; c.beginPath(); c.ellipse(0, 0, 0.12, 0.05, 0, 0, TAU); c.fill(); c.restore(); }
        else if (q.k === 'ash') { c.fillStyle = 'rgba(90,80,80,.6)'; c.fillRect(q.x, q.y, 0.06, 0.06); }
        else if (q.k === 'ember') { c.fillStyle = 'rgba(255,' + (120 + (q.s * 100 | 0)) + ',40,.9)'; c.beginPath(); c.arc(q.x, q.y, 0.04, 0, TAU); c.fill(); }
        else { const nf = nightF(); c.fillStyle = nf > 0.4 && bioOf(MH - q.y) !== 'frost' ? 'rgba(200,255,120,' + (0.5 + 0.5 * Math.sin(q.t * 3)) + ')' : 'rgba(255,255,240,.4)'; c.beginPath(); c.arc(q.x, q.y, 0.035, 0, TAU); c.fill(); }
      }
      if (bioOf(MH - cy) === 'frost') { const wv = windAt(); if (wv) { c.strokeStyle = 'rgba(255,255,255,' + (0.35 * Math.abs(wv)) + ')'; c.lineWidth = 0.04; for (let i = 0; i < 18; i++) { const yy = vy0 + hsh(i, 3, 3) * (vy1 - vy0), xx = vx0 + ((hsh(i, 4, 3) * (vx1 - vx0) + G.t * 30 * Math.sign(wv)) % (vx1 - vx0) + (vx1 - vx0)) % (vx1 - vx0); c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx - Math.sign(wv) * 1.6, yy); c.stroke(); } } }
      c.restore();
    }
    function wtext(c, str, x, y, sz, col, bg) {
      const s = G.s; c.save(); c.scale(1 / s, 1 / s); c.font = F(sz * s); c.textAlign = 'center'; c.textBaseline = 'middle';
      if (bg) { const tw0 = c.measureText(str).width + sz * s * 0.8; QG.rr(c, x * s - tw0 / 2, y * s - sz * s * 0.7, tw0, sz * s * 1.4, sz * s * 0.7); c.fillStyle = bg; c.fill(); }
      c.fillStyle = col; c.fillText(str, x * s, y * s); c.restore();
    }
    function nameTag(c, p) { wtext(c, p.name, p.x, p.y - 2.1, 0.36, JACK[p.ci % 4][2], 'rgba(0,0,0,.45)'); }
    function drawCamp(c, q) {
      const x = q.x, y = q.y, t = G.t;
      c.fillStyle = '#6a6a72'; for (let i = 0; i < 7; i++) { const a = Math.PI + i / 6 * Math.PI; c.beginPath(); c.ellipse(x + Math.cos(a) * 0.5, y - 0.05 + Math.sin(a) * 0.08, 0.14, 0.09, 0, 0, TAU); c.fill(); }
      c.strokeStyle = '#5a3a24'; c.lineWidth = 0.13; c.beginPath(); c.moveTo(x - 0.4, y - 0.05); c.lineTo(x + 0.35, y - 0.3); c.moveTo(x + 0.4, y - 0.05); c.lineTo(x - 0.35, y - 0.3); c.stroke();
      if (q.lit) { for (let i = 0; i < 3; i++) { const fl = 0.8 + 0.2 * Math.sin(t * 9 + i * 2), hgt = (0.9 - i * 0.22) * fl; c.fillStyle = ['#ff5a1a', '#ffa020', '#ffe070'][i]; c.beginPath(); c.moveTo(x - 0.32 + i * 0.1, y - 0.15); c.quadraticCurveTo(x - 0.3 + i * 0.1, y - 0.15 - hgt * 0.6, x + Math.sin(t * 7 + i) * 0.08, y - 0.15 - hgt); c.quadraticCurveTo(x + 0.3 - i * 0.1, y - 0.15 - hgt * 0.6, x + 0.32 - i * 0.1, y - 0.15); c.fill(); } }
      else wtext(c, 'campfire', x, y - 1.0 + Math.sin(t * 2) * 0.05, 0.34, 'rgba(255,255,255,.85)');
      /* a tent */
      const tx = q.x0 + 1.4; c.fillStyle = ['#e8573b', '#3b8de8', '#f2b632'][+q.id.slice(1) % 3]; c.beginPath(); c.moveTo(tx - 1, y); c.lineTo(tx, y - 1.3); c.lineTo(tx + 1, y); c.fill(); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.moveTo(tx - 0.25, y); c.lineTo(tx, y - 0.9); c.lineTo(tx + 0.25, y); c.fill();
    }
    function drawFlare(c) {
      const F0 = WD.flare, x = F0.x, y = F0.y, t = G.t;
      c.fillStyle = '#4a3a36'; c.fillRect(x - 0.5, y - 0.4, 1, 0.4); c.fillStyle = '#6a5a56'; c.fillRect(x - 0.6, y - 0.5, 1.2, 0.12);
      c.fillStyle = '#c03030'; QG.rr(c, x - 0.09, y - 1.1, 0.18, 0.62, 0.05); c.fill();
      if (F0.lit) { c.globalCompositeOperation = 'lighter'; const r = 0.6 + Math.sin(t * 20) * 0.1; const g = c.createRadialGradient(x, y - 1.15, 0, x, y - 1.15, 3); g.addColorStop(0, 'rgba(255,90,70,.9)'); g.addColorStop(1, 'rgba(255,40,30,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y - 1.15, 3, 0, TAU); c.fill(); c.fillStyle = '#fff0e0'; c.beginPath(); c.arc(x, y - 1.15, r * 0.3, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over'; for (let i = 0; i < 10; i++) { const u = (t * 0.25 + i / 10) % 1; c.fillStyle = 'rgba(230,90,90,' + (0.45 * (1 - u)) + ')'; c.beginPath(); c.arc(x + Math.sin(u * 5 + i) * u * 1.5, y - 1.3 - u * 9, 0.3 + u * 1.4, 0, TAU); c.fill(); } }
      else wtext(c, 'rescue flare', x, y - 1.5 + Math.sin(t * 2) * 0.06, 0.36, 'rgba(255,255,255,.9)');
    }
    function drawCase(c, q) {
      const x = q.x, y = q.y, cols = ['#2a6ab0', '#b0402a', '#3a8a5a', '#a0702a'][hsh(+q.id.slice(1), 1, 2) * 4 | 0];
      c.save(); c.translate(x, y);
      if (q.open) { c.fillStyle = '#3a2a24'; QG.rr(c, -0.42, -0.4, 0.84, 0.4, 0.06); c.fill(); c.save(); c.translate(-0.42, -0.4); c.rotate(-1.9); c.fillStyle = cols; QG.rr(c, 0, -0.08, 0.84, 0.16, 0.05); c.fill(); c.restore(); }
      else { const wob = Math.sin(G.t * 2 + x) * 0.01; c.rotate(wob); c.fillStyle = cols; QG.rr(c, -0.42, -0.55, 0.84, 0.55, 0.08); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 0.04; c.stroke(); c.fillStyle = '#e8c860'; c.fillRect(-0.06, -0.38, 0.12, 0.08); c.strokeStyle = '#3a2a24'; c.lineWidth = 0.06; c.beginPath(); c.moveTo(-0.14, -0.55); c.quadraticCurveTo(0, -0.75, 0.14, -0.55); c.stroke(); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-0.36, -0.5, 0.72, 0.06); c.fillStyle = '#f2e6c8'; c.beginPath(); c.arc(0.22, -0.2, 0.08, 0, TAU); c.fill(); }
      c.restore();
    }
    function drawBush(c, b) {
      c.fillStyle = '#2f6e2a'; c.beginPath(); c.arc(b.x - 0.25, b.y - 0.3, 0.32, 0, TAU); c.arc(b.x + 0.22, b.y - 0.32, 0.3, 0, TAU); c.arc(b.x, b.y - 0.5, 0.33, 0, TAU); c.fill();
      c.fillStyle = '#3e8a34'; c.beginPath(); c.arc(b.x - 0.1, b.y - 0.55, 0.18, 0, TAU); c.fill();
      for (let i = 0; i < b.left * 3; i++) { c.fillStyle = ITEM['b' + b.c].c; c.beginPath(); c.arc(b.x + (hsh(i, 1, b.id.length) - 0.5) * 0.7, b.y - 0.25 - hsh(i, 2, +b.id.slice(1)) * 0.45, 0.07, 0, TAU); c.fill(); }
    }
    function drawGeyser(c, g) {
      const on = geyOn(g), warn = geyWarn(g), x = g.x, y = g.y;
      c.fillStyle = '#2a2224'; c.beginPath(); c.ellipse(x, y - 0.06, 0.45, 0.14, 0, 0, TAU); c.fill(); c.fillStyle = on || warn ? '#ff8a3a' : '#8a3a2a'; c.beginPath(); c.ellipse(x, y - 0.08, 0.25, 0.07, 0, 0, TAU); c.fill();
      if (warn) { for (let i = 0; i < 3; i++) { const u = (G.t * 2 + i / 3) % 1; c.fillStyle = 'rgba(255,255,255,' + (0.5 * (1 - u)) + ')'; c.beginPath(); c.arc(x + (i - 1) * 0.15, y - 0.2 - u * 0.5, 0.06 + u * 0.08, 0, TAU); c.fill(); } }
      if (on) { const k = ((G.clock + g.ph) % 6 - 4.5) / 1.5, H = 7 * Math.min(1, k * 4); const gr = c.createLinearGradient(0, y, 0, y - H); gr.addColorStop(0, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.beginPath(); c.moveTo(x - 0.3, y); c.quadraticCurveTo(x - 0.5, y - H * 0.5, x - 0.9, y - H); c.lineTo(x + 0.9, y - H); c.quadraticCurveTo(x + 0.5, y - H * 0.5, x + 0.3, y); c.fill(); }
    }
    function drawLava(c, ly, x0, x1, vy1) {
      const t = G.t;
      const g = c.createLinearGradient(0, ly - 2, 0, ly + 3); g.addColorStop(0, 'rgba(255,120,40,0)'); g.addColorStop(0.4, 'rgba(255,120,40,.35)'); g.addColorStop(1, 'rgba(255,80,20,.5)'); c.fillStyle = g; c.fillRect(x0, ly - 2, x1 - x0, 5);
      c.fillStyle = '#e8481a'; c.beginPath(); c.moveTo(x0, vy1 + 2); for (let x = x0; x <= x1; x += 0.4) c.lineTo(x, ly + Math.sin(x * 1.7 + t * 2) * 0.12 + Math.sin(x * 0.6 - t) * 0.1); c.lineTo(x1, vy1 + 2); c.fill();
      c.fillStyle = '#ffb030'; c.beginPath(); for (let x = x0; x <= x1; x += 0.4) c.lineTo(x, ly + 0.15 + Math.sin(x * 1.7 + t * 2) * 0.12 + Math.sin(x * 0.6 - t) * 0.1); for (let x = x1; x >= x0; x -= 0.4) c.lineTo(x, ly + 0.45 + Math.sin(x * 1.3 + t * 1.4) * 0.12); c.fill();
      c.fillStyle = '#ffe080'; for (let i = 0; i < 8; i++) { const xx = x0 + hsh(i, 5, 1) * (x1 - x0), u = (t * 0.7 + hsh(i, 6, 1)) % 1; c.globalAlpha = 1 - u; c.beginPath(); c.arc(xx, ly + 0.2 - u * 0.6, 0.08 + u * 0.1, 0, TAU); c.fill(); } c.globalAlpha = 1;
    }
    /* night: darkness with holes for lanterns, fires, lava; in screen space at half resolution */
    function drawLight(c) {
      const nf = nightF(), alt = MH - G.camY, kiln = bioOf(alt) === 'kiln';
      const dark = nf * 0.72; if (dark < 0.02) return;
      const FW = self.W, FH = self.H, q = 0.34, LW = Math.max(1, Math.round(FW * q)), LH = Math.max(1, Math.round(FH * q));
      if (!G.lc || G.lc.width !== LW || G.lc.height !== LH) { G.lc = document.createElement('canvas'); G.lc.width = LW; G.lc.height = LH; G.lcx = G.lc.getContext('2d'); }
      const x = G.lcx; if ((G.lcF = (G.lcF || 0) + 1) & 1) { c.drawImage(G.lc, -self.ox, -self.oy, FW, FH); return glowPass(c, nf); }
      x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, LW, LH);
      x.fillStyle = kiln ? 'rgba(30,8,12,' + dark * 0.8 + ')' : 'rgba(6,10,32,' + dark + ')'; x.fillRect(0, 0, LW, LH);
      x.globalCompositeOperation = 'destination-out';
      const hole = (wx, wy, r, a) => { const [sx, sy] = W2S(wx, wy); const X0 = (sx + self.ox) * q, Y0 = (sy + self.oy) * q, R0 = r * G.s * q; const g = x.createRadialGradient(X0, Y0, R0 * 0.15, X0, Y0, R0); g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(X0 - R0, Y0 - R0, R0 * 2, R0 * 2); };
      for (const p of scouts) if (!p.dead) hole(p.x + p.face * 0.2, p.y - 1.1, 5.2, 0.95);
      for (const f of WD.camps) if (f.lit) hole(f.x, f.y - 0.5, 8 + Math.sin(G.t * 9) * 0.25, 1);
      if (WD.flare.lit) hole(WD.flare.x, WD.flare.y - 1, 10, 1);
      if (me.lava != null) { const [, sy] = W2S(0, me.lava); const Y0 = (sy + self.oy) * q; const g = x.createLinearGradient(0, Y0 - 5 * G.s * q, 0, Y0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); x.fillStyle = g; x.fillRect(0, Y0 - 5 * G.s * q, LW, LH); }
      for (const g0 of WD.geys) if (geyOn(g0)) hole(g0.x, g0.y - 2, 3, 0.6);
      for (const d of WD.deco) if (d.k === 'shroom' && Math.abs(d.y - G.camY) < 16) hole(d.x, d.y - 0.3, 1.4, 0.5);
      c.drawImage(G.lc, -self.ox, -self.oy, FW, FH);
      glowPass(c, nf);
    }
    function glowPass(c, nf) {
      c.save(); c.globalCompositeOperation = 'lighter';
      for (const f of WD.camps) if (f.lit && Math.abs(f.y - G.camY) < 20) { const [sx, sy] = W2S(f.x, f.y - 0.4), R0 = 4 * G.s; const g = c.createRadialGradient(sx, sy, 0, sx, sy, R0); g.addColorStop(0, 'rgba(255,140,50,' + 0.35 * nf + ')'); g.addColorStop(1, 'rgba(255,140,50,0)'); c.fillStyle = g; c.fillRect(sx - R0, sy - R0, R0 * 2, R0 * 2); }
      c.restore();
    }
    /* ---------- HUD ---------- */
    function drawHUD(c) {
      const w = self.w, h = self.h, p = me, alt = Math.max(0, (MH - p.y)) * 2.5, bio = bioOf(MH - p.y);
      /* altitude */
      c.save();
      c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 6;
      QG.T(c, Math.round(alt).toLocaleString() + ' m', 50, 24, F(22, FT, 400), '#ffffff', 'left');
      QG.T(c, BIO[bio].n, 51, 44, F(11), 'rgba(255,255,255,.85)', 'left');
      c.restore();
      /* menu button */
      const mb = G.menuB; QG.rr(c, mb.x, mb.y, mb.w, mb.h, 9); c.fillStyle = G.quit > 0 ? 'rgba(220,60,60,.85)' : 'rgba(0,0,0,.32)'; c.fill(); c.fillStyle = '#fff'; if (G.quit > 0) QG.T(c, '✕', mb.x + mb.w / 2, mb.y + mb.h / 2 + 1, F(15), '#fff'); else for (let i = 0; i < 3; i++) c.fillRect(mb.x + 8, mb.y + 9 + i * 5.5, 14, 2.4);
      if (G.quit > 0) QG.T(c, net ? 'tap again to leave' : 'tap again to quit', mb.x, mb.y + mb.h + 12, F(10), '#fff', 'left');
      /* progress rail along the left */
      const ry0 = 70, ry1 = h - 110; if (ry1 - ry0 > 80) {
        c.fillStyle = 'rgba(0,0,0,.25)'; QG.rr(c, 14, ry0, 6, ry1 - ry0, 3); c.fill();
        const yOf = a => ry1 - (ry1 - ry0) * a / SUM;
        [140, 310, 490].forEach((ca, i) => { const lit = WD.camps[i].lit; c.fillStyle = lit ? '#ffa030' : 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(17, yOf(ca), 3.4, 0, TAU); c.fill(); });
        c.fillStyle = WD.flare.lit ? '#ff4040' : '#fff'; c.beginPath(); c.moveTo(17, yOf(SUM) - 6); c.lineTo(22, yOf(SUM) + 1); c.lineTo(12, yOf(SUM) + 1); c.fill();
        for (const o of scouts) { const yy = yOf(clamp(MH - o.y, 0, SUM)); c.fillStyle = JACK[o.ci % 4][0]; c.strokeStyle = '#fff'; c.lineWidth = o === me ? 2 : 1; c.beginPath(); c.arc(17, yy, o === me ? 5 : 4, 0, TAU); c.fill(); c.stroke(); }
      }
      /* clock */
      const hh = Math.floor(G.tod), mm = Math.floor((G.tod - hh) * 60 / 10) * 10, nf = nightF();
      const ck = (hh % 12 || 12) + ':' + String(mm).padStart(2, '0') + (hh < 12 ? ' am' : ' pm');
      c.fillStyle = nf > 0.5 ? '#c8d4ff' : '#ffd860'; c.beginPath(); c.arc(w - 16, 22, 7, 0, TAU); c.fill(); if (nf > 0.5) { c.fillStyle = 'rgba(30,40,90,1)'; c.beginPath(); c.arc(w - 13, 19.5, 6, 0, TAU); c.fill(); }
      c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 5; QG.T(c, ck, w - 28, 23, F(13), '#fff', 'right'); c.restore();
      /* inventory */
      G.slots.forEach((b, i) => {
        QG.rr(c, b.x, b.y, b.w, b.h, 10); c.fillStyle = 'rgba(20,24,40,.42)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.5; c.stroke();
        const k = p.inv[i]; if (k) { c.save(); c.translate(b.x + b.w / 2, b.y + b.h / 2 + 2); drawItem(c, k, 0, 0, b.w * 0.95); c.restore(); }
        if (G.kb) QG.T(c, String(i + 1), b.x + 6, b.y + 9, F(9), 'rgba(255,255,255,.7)', 'left');
      });
      /* stamina bar */
      const bw = Math.min(w - 40, 340), bx = (w - bw) / 2, by = h - 34, bh = 15;
      const mx = maxSta(p), af = p.af;
      QG.rr(c, bx - 3, by - 3, bw + 6, bh + 6, 10); c.fillStyle = 'rgba(15,18,30,.55)'; c.fill();
      c.save(); QG.rr(c, bx, by, bw, bh, 7); c.clip();
      c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(bx, by, bw, bh);
      const sg = c.createLinearGradient(0, by, 0, by + bh); const low = p.sta < 0.25 && Math.floor(G.t * 6) % 2; sg.addColorStop(0, low ? '#ff9a7a' : '#9df07a'); sg.addColorStop(1, low ? '#e0503a' : '#3cb04a');
      c.fillStyle = sg; c.fillRect(bx, by, bw * Math.max(0, p.sta), bh);
      if (p.xs > 0) { c.fillStyle = '#ffe14a'; c.fillRect(bx + bw * p.sta, by, bw * p.xs, bh); }
      const AFC = ['#e8a33a', '#e04848', '#7ac8ff', '#a05ae0']; let ax = bx + bw;
      for (let i = 3; i >= 0; i--) { const L = bw * af[i]; if (L <= 0) continue; ax -= L; c.fillStyle = AFC[i]; c.fillRect(ax, by, L, bh); c.fillStyle = 'rgba(0,0,0,.18)'; for (let k = 0; k < L; k += 6) c.fillRect(ax + k, by, 2, bh); }
      if (p.pp > 0) { c.fillStyle = 'rgba(160,90,224,.45)'; c.fillRect(ax - bw * p.pp, by, bw * p.pp, bh); }
      c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(bx, by, bw, 3);
      c.restore();
      const icons = [['HUNGRY', 0], ['HURT', 1], ['COLD', 2], ['POISON', 3]].filter(([, i]) => af[i] > 0.04);
      let ix0 = bx; icons.forEach(([n, i]) => { QG.T(c, n, ix0, by - 9, F(9), AFC[i], 'left'); ix0 += c.measureText(n).width + 8; });
      if (bio === 'frost' && windWarn()) QG.T(c, 'WIND INCOMING', bx + bw, by - 9, F(9), '#e6f2ff', 'right');
      /* touch controls */
      if (!G.kb) {
        const B = G.btn, u = useTarget();
        const jl = p.st === 'c' || p.st === 'u' ? 'LUNGE' : 'JUMP';
        c.globalAlpha = 0.9; c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.arc(B.jump.x, B.jump.y, B.jump.r, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; c.stroke();
        QG.T(c, jl, B.jump.x, B.jump.y + 1, F(B.jump.r * 0.32), '#fff');
        c.fillStyle = u ? 'rgba(255,214,90,.85)' : 'rgba(255,255,255,.12)'; c.beginPath(); c.arc(B.use.x, B.use.y, B.use.r, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.stroke();
        QG.T(c, u ? u.l : 'USE', B.use.x, B.use.y + 1, F(B.use.r * (u && u.l.length > 6 ? 0.27 : 0.34)), u ? '#3a2a10' : 'rgba(255,255,255,.6)');
        c.globalAlpha = 1;
        if (G.stick) { const s = G.stick; c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.arc(s.x0, s.y0, G.stickR, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; c.stroke(); let dx = s.x - s.x0, dy = s.y - s.y0; const l = Math.hypot(dx, dy); if (l > G.stickR) { dx *= G.stickR / l; dy *= G.stickR / l; } c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(s.x0 + dx, s.y0 + dy, G.stickR * 0.42, 0, TAU); c.fill(); }
        else if (G.clock < 12) { c.globalAlpha = 0.6 * (1 - G.clock / 12); c.strokeStyle = '#fff'; c.lineWidth = 2; c.setLineDash([5, 5]); c.beginPath(); c.arc(w * 0.22, h - G.stickR * 1.6, G.stickR, 0, TAU); c.stroke(); c.setLineDash([]); QG.T(c, 'drag to move & climb', w * 0.22, h - G.stickR * 1.6, F(11), '#fff'); c.globalAlpha = 1; }
      } else {
        const u = useTarget(); if (u) { const [sx, sy] = W2S(p.x, p.y - PH - 0.6); const s0 = 'E  ' + u.l; c.font = F(12); const tw0 = c.measureText(s0).width + 16; QG.rr(c, sx - tw0 / 2, sy - 12, tw0, 22, 11); c.fillStyle = 'rgba(255,214,90,.92)'; c.fill(); QG.T(c, s0, sx, sy, F(12), '#3a2a10'); }
      }
      /* banner + toast */
      if (G.banner) { const B0 = G.banner, a = Math.min(1, B0.t, (3.6 - B0.t) * 3); c.globalAlpha = Math.max(0, a); c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 10; QG.T(c, B0.s, w / 2, h * 0.24, F(Math.min(34, w / 11), FT, 400), '#fff8e8'); if (B0.sub) QG.T(c, B0.sub, w / 2, h * 0.24 + 30, F(13), 'rgba(255,255,255,.9)'); c.restore(); c.globalAlpha = 1; }
      if (G.toast) { c.globalAlpha = Math.min(1, G.toast.t * 2); c.font = F(13); const tw0 = c.measureText(G.toast.s).width + 22; QG.rr(c, (w - tw0) / 2, h * 0.34, tw0, 28, 14); c.fillStyle = 'rgba(15,18,30,.7)'; c.fill(); QG.T(c, G.toast.s, w / 2, h * 0.34 + 14, F(13), '#fff'); c.globalAlpha = 1; }
      if (rescue >= 0 && !G.res) { QG.T(c, 'RESCUE IN ' + Math.ceil(rescue), w / 2, 80, F(18, FT, 400), '#ff7060'); }
      if (G.hurt > 0) { c.fillStyle = 'rgba(220,40,40,' + G.hurt * 0.35 + ')'; c.fillRect(-self.ox, -self.oy, self.W, self.H); }
      if (p.dead) {
        c.fillStyle = 'rgba(10,8,20,.55)'; c.fillRect(-self.ox, -self.oy, self.W, self.H);
        QG.T(c, 'YOU PASSED OUT', w / 2, h * 0.42, F(Math.min(34, w / 10), FT, 400), '#fff');
        QG.T(c, { LAVA: 'The lava got you.', FELL: 'That was a long way down.', FROZE: 'Too cold to go on.', POISONED: 'The poison was too much.', INJURED: 'Too banged up to climb.', STARVED: 'Too hungry to climb.' }[p.why] || '', w / 2, h * 0.42 + 32, F(14), 'rgba(255,255,255,.85)');
        QG.T(c, net ? 'Waking up in ' + Math.max(0, Math.ceil(30 - (p.deadT || 0))) + 's, or when a friend lights a campfire.' : 'Tap to wake up at the last campfire.', w / 2, h * 0.42 + 58, F(12), 'rgba(255,255,255,.7)');
      }
      if (G.res) drawResult(c);
    }
    function pill(c, b, label, main) {
      c.save(); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 10; c.shadowOffsetY = 3;
      QG.rr(c, b.x, b.y, b.w, b.h, b.h / 2); c.fillStyle = main ? '#ffd65a' : 'rgba(255,255,255,.92)'; c.fill(); c.restore();
      c.strokeStyle = main ? '#8a5a10' : 'rgba(30,40,70,.35)'; c.lineWidth = 2; QG.rr(c, b.x, b.y, b.w, b.h, b.h / 2); c.stroke();
      QG.T(c, label, b.x + b.w / 2, b.y + b.h / 2 + 1, F(Math.min(17, b.h * 0.38), FT, 400), main ? '#4a2c08' : '#24304a');
    }
    function drawResult(c) {
      const w = self.w, h = self.h, R0 = G.res; R0.t += 1 / 60;
      c.fillStyle = 'rgba(10,14,30,' + Math.min(0.62, R0.t) + ')'; c.fillRect(-self.ox, -self.oy, self.W, self.H);
      if (R0.ok) drawHeli(c, w / 2, h * 0.2 + Math.sin(G.t * 2) * 4, Math.min(w, h) / 260);
      QG.T(c, R0.ok ? 'RESCUED!' : 'LEFT BEHIND', w / 2, h * 0.38, F(Math.min(44, w / 8), FT, 400), R0.ok ? '#ffe06a' : '#ff8a7a');
      const mm = Math.floor(R0.time / 60), ss = Math.floor(R0.time % 60);
      QG.T(c, 'Time ' + mm + ':' + String(ss).padStart(2, '0') + '   ·   Passed out ' + R0.deaths + 'x', w / 2, h * 0.38 + 36, F(14), '#fff');
      if (SV.best && R0.ok) QG.T(c, 'Best ' + Math.floor(SV.best / 60) + ':' + String(Math.floor(SV.best % 60)).padStart(2, '0'), w / 2, h * 0.38 + 58, F(12), 'rgba(255,255,255,.75)');
      if (R0.made.length > 1) R0.made.forEach((m, i) => QG.T(c, (m.ok ? '✓ ' : '✗ ') + m.name, w / 2, h * 0.5 + 18 + i * 20, F(13), m.ok ? '#9df07a' : '#ff9a8a'));
      G.mb = [];
      const bw = Math.min(260, w - 60), bx = (w - bw) / 2, y0 = h * 0.72;
      if (!net || net.host) { const a = { x: bx, y: y0, w: bw, h: 48, k: 'again' }, b = { x: bx, y: y0 + 60, w: bw, h: 44, k: net ? 'lobby' : 'menu' }; pill(c, a, net ? 'NEW ISLAND' : 'CLIMB AGAIN', true); pill(c, b, net ? 'BACK TO LOBBY' : 'MENU'); G.mb.push(a, b); }
      else { QG.T(c, 'waiting for the host...', w / 2, y0 + 20, F(13), 'rgba(255,255,255,.8)'); const b = { x: bx, y: y0 + 50, w: bw, h: 44, k: 'menu' }; pill(c, b, 'LEAVE'); G.mb.push(b); }
    }
    function drawHeli(c, x, y, s) {
      c.save(); c.translate(x, y); c.scale(s, s);
      c.fillStyle = '#e84a3a'; QG.rr(c, -38, -16, 60, 30, 15); c.fill(); c.fillRect(14, -6, 52, 9); c.fillStyle = '#f6efe0'; c.fillRect(60, -16, 6, 20);
      c.fillStyle = '#a8e0ff'; QG.rr(c, -34, -12, 22, 16, 7); c.fill(); c.fillStyle = '#3a3a48'; c.fillRect(-26, 16, 40, 3); c.fillRect(-20, 12, 3, 6); c.fillRect(6, 12, 3, 6); c.fillRect(-10, -22, 4, 7);
      c.strokeStyle = '#3a3a48'; c.lineWidth = 3; c.beginPath(); const r = Math.cos(G.t * 40) * 60; c.moveTo(-8 - r, -23); c.lineTo(-8 + r, -23); c.stroke();
      c.fillStyle = '#fff'; c.font = '700 9px ' + FU; c.textAlign = 'center'; c.fillText('RESCUE', -4, 5);
      c.restore();
    }
    /* ---------- title screen ---------- */
    function drawTitle(c) {
      const w = self.w, h = self.h, X = -self.ox, Y = -self.oy, FW = self.W, FH = self.H, t = G.t;
      const hy = h * 0.6;
      const g = c.createLinearGradient(0, Y, 0, hy); g.addColorStop(0, '#232a66'); g.addColorStop(0.38, '#5d4f9e'); g.addColorStop(0.72, '#ee8a7c'); g.addColorStop(1, '#ffc890');
      c.fillStyle = g; c.fillRect(X, Y, FW, hy - Y + 1);
      c.fillStyle = '#ffffff'; for (let i = 0; i < 40; i++) { c.globalAlpha = 0.5 * hsh(i, 3, 9) * (1 - hsh(i, 2, 9)); c.fillRect(X + hsh(i, 1, 9) * FW, Y + hsh(i, 2, 9) * (hy - Y) * 0.45, 1.5, 1.5); } c.globalAlpha = 1;
      const sx = w * 0.28, sy = hy - h * 0.035, R = Math.min(w, h) * 0.085;
      const sg = c.createRadialGradient(sx, sy, R * 0.5, sx, sy, R * 6); sg.addColorStop(0, 'rgba(255,226,160,.75)'); sg.addColorStop(0.4, 'rgba(255,170,120,.25)'); sg.addColorStop(1, 'rgba(255,170,120,0)'); c.fillStyle = sg; c.fillRect(X, Y, FW, hy - Y);
      c.save(); c.globalAlpha = 0.07; c.fillStyle = '#fff6d8'; for (let i = 0; i < 12; i++) { const a0 = -Math.PI + i / 12 * Math.PI + t * 0.02, a1 = a0 + 0.07; c.beginPath(); c.moveTo(sx, sy); c.arc(sx, sy, FH, a0, a1); c.fill(); } c.restore();
      c.fillStyle = '#fff3d6'; c.beginPath(); c.arc(sx, sy, R, 0, TAU); c.fill();
      for (let i = 0; i < 7; i++) { const cy = Y + (hy - Y) * (0.18 + i * 0.1), ww = FW * (0.25 + hsh(i, 4, 4) * 0.3), ox = ((t * (4 + i * 1.5) + hsh(i, 5, 4) * FW) % (FW + ww)) - ww * 0.5; c.fillStyle = 'rgba(255,' + (200 + i * 6) + ',' + (190 + i * 6) + ',' + (0.18 + i * 0.05) + ')'; QG.rr(c, X + ox - ww / 2, cy, ww, 5 + i, 5); c.fill(); }
      /* far islands */
      c.fillStyle = 'rgba(160,110,150,.7)'; c.beginPath(); c.moveTo(X, hy); c.quadraticCurveTo(X + FW * 0.08, hy - h * 0.06, X + FW * 0.2, hy - h * 0.02); c.quadraticCurveTo(X + FW * 0.26, hy - h * 0.035, X + FW * 0.32, hy); c.fill();
      c.beginPath(); c.moveTo(X + FW * 0.82, hy); c.quadraticCurveTo(X + FW * 0.9, hy - h * 0.05, X + FW, hy - h * 0.03); c.lineTo(X + FW, hy); c.fill();
      /* the island */
      const px = w * 0.6, top = hy - h * 0.44, bl = w * 0.04, br = w * 1.12;
      const ridge = u => { const k = 1 - u; return top + (hy - top) * (1 - Math.pow(k, 1.9)) + Math.sin(u * 37) * h * 0.004 * u; };
      const left = [], right = [];
      for (let i = 0; i <= 40; i++) { const u = i / 40; left.push([px - (px - bl) * u, ridge(u) + Math.sin(u * 23 + 1) * h * 0.006 * u]); right.push([px + (br - px) * u, ridge(u) * 0.98 + hy * 0.02 + Math.sin(u * 19) * h * 0.007 * u]); }
      c.fillStyle = '#3e3160'; c.beginPath(); c.moveTo(px, top); right.forEach(q => c.lineTo(q[0], q[1])); c.lineTo(br, hy + 2); c.lineTo(bl, hy + 2); left.slice().reverse().forEach(q => c.lineTo(q[0], q[1])); c.fill();
      const lg = c.createLinearGradient(bl, top, px, hy); lg.addColorStop(0, '#f0a08a'); lg.addColorStop(0.5, '#b0607a'); lg.addColorStop(1, '#6a3e6e');
      c.fillStyle = lg; c.beginPath(); c.moveTo(px, top); left.forEach(q => c.lineTo(q[0], q[1])); c.lineTo(bl, hy + 2); c.lineTo(px - w * 0.04, hy + 2);
      for (let i = 40; i >= 0; i--) { const u = i / 40; c.lineTo(px - w * 0.04 * u + Math.sin(u * 14) * w * 0.012 * u, top + (hy - top) * u); } c.fill();
      c.strokeStyle = 'rgba(40,20,50,.35)'; c.lineWidth = 1.5; for (let k = 0; k < 5; k++) { c.beginPath(); const x0 = px - w * (0.04 + k * 0.07), y0 = top + h * (0.06 + k * 0.05); c.moveTo(x0, y0); c.quadraticCurveTo(x0 - w * 0.03, y0 + h * 0.08, x0 - w * (0.02 + k * 0.01), hy - h * 0.06); c.stroke(); }
      c.fillStyle = '#fbf3ff'; c.beginPath(); c.moveTo(px, top); for (let i = 0; i <= 8; i++) { const u = i / 8; c.lineTo(px - w * 0.11 * u, top + h * (0.07 + (i % 2) * 0.025) * Math.min(1, u * 2)); } for (let i = 8; i >= 0; i--) { const u = i / 8; c.lineTo(px + w * 0.12 * u, top + h * (0.065 + (i % 2) * 0.02) * Math.min(1, u * 2)); } c.fill();
      c.fillStyle = 'rgba(160,150,200,.6)'; c.beginPath(); c.moveTo(px, top); for (let i = 0; i <= 8; i++) { const u = i / 8; c.lineTo(px + w * 0.12 * u, top + h * (0.065 + (i % 2) * 0.02) * Math.min(1, u * 2)); } c.lineTo(px + w * 0.02, top + h * 0.04); c.fill();
      for (let i = 0; i < 9; i++) { const u = (t * 0.06 + i / 9) % 1; c.fillStyle = 'rgba(250,215,225,' + (0.55 * (1 - u)) + ')'; c.beginPath(); c.arc(px + Math.sin(u * 3 + i) * w * 0.03 + u * w * 0.12, top - u * h * 0.16, w * (0.018 + u * 0.05), 0, TAU); c.fill(); }
      /* jungle skirt */
      c.fillStyle = '#2c4a46'; c.beginPath(); c.moveTo(bl - 10, hy + 2); for (let i = 0; i <= 30; i++) { const u = i / 30, x = bl - 10 + (br - bl + 20) * u; c.lineTo(x, hy - h * (0.05 + 0.025 * Math.sin(u * 40) + 0.02 * Math.sin(u * 13))); } c.lineTo(br + 10, hy + 2); c.fill();
      c.fillStyle = '#21393a'; for (let i = 0; i < 6; i++) { const x0 = bl + (br - bl) * (0.1 + i * 0.15), y0 = hy - h * 0.06, s = h * 0.035; c.fillRect(x0 - 1, y0 - s * 1.6, 2, s * 1.6); for (let k = 0; k < 5; k++) { const a0 = -Math.PI / 2 + (k - 2) * 0.6; c.beginPath(); c.ellipse(x0 + Math.cos(a0) * s * 0.55, y0 - s * 1.6 + Math.sin(a0) * s * 0.3 + s * 0.2, s * 0.6, s * 0.12, a0, 0, TAU); c.fill(); } }
      /* sea + glitter */
      const sea = c.createLinearGradient(0, hy, 0, Y + FH); sea.addColorStop(0, '#f2a088'); sea.addColorStop(0.3, '#8a6a9a'); sea.addColorStop(1, '#2e3f78'); c.fillStyle = sea; c.fillRect(X, hy, FW, Y + FH - hy);
      for (let i = 0; i < 16; i++) { const yy = hy + 3 + i * i * 1.3, ww = (24 + i * 7) * (0.7 + 0.3 * Math.sin(t * 2 + i)); c.fillStyle = 'rgba(255,236,200,' + (0.6 - i * 0.03) + ')'; c.fillRect(sx - ww / 2 + Math.sin(t * 1.3 + i * 2) * 5, yy, ww, 1.6); }
      c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1; for (let i = 0; i < 10; i++) { const yy = hy + 10 + i * i * 2.4, xx = X + ((hsh(i, 7, 4) * FW + t * 10) % FW); c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + 20 + i * 3, yy); c.stroke(); }
      /* beach */
      const by = h * 0.86;
      c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(X, by - 8 + Math.sin(t * 1.5) * 2); c.quadraticCurveTo(X + FW * 0.5, by - h * 0.05 + Math.sin(t * 1.5) * 2, X + FW, by - 4 + Math.sin(t * 1.5) * 2); c.lineTo(X + FW, by + 10); c.lineTo(X, by + 10); c.fill();
      const bg2 = c.createLinearGradient(0, by - h * 0.05, 0, Y + FH); bg2.addColorStop(0, '#f6dca4'); bg2.addColorStop(1, '#d8b47a');
      c.fillStyle = bg2; c.beginPath(); c.moveTo(X, by); c.quadraticCurveTo(X + FW * 0.5, by - h * 0.045, X + FW, by + 4); c.lineTo(X + FW, Y + FH); c.lineTo(X, Y + FH); c.fill();
      const sc = Math.min(w, h) / 13, fx0 = w * 0.62, fy0 = by - h * 0.012;
      const fg = c.createRadialGradient(fx0, fy0 - sc * 0.4, 0, fx0, fy0 - sc * 0.4, sc * 3); fg.addColorStop(0, 'rgba(255,170,80,.55)'); fg.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = fg; c.fillRect(fx0 - sc * 3, fy0 - sc * 3.4, sc * 6, sc * 6);
      c.save(); c.translate(fx0, fy0); c.scale(sc, sc); drawCamp(c, { x: 0, y: 0, lit: true, id: 'f0', x0: -99 }); c.restore();
      c.save(); c.translate(w * 0.62, fy0); c.scale(sc, sc);
      [[-2.6, 0, 1, 0], [-1.5, 1, 1, t * 3], [1.4, 2, -1, 0], [2.5, 3, -1, 0]].forEach(([x, ci, f, an]) => drawScout(c, { x, y: Math.abs(x) > 2 ? 0.05 : 0.02, ci, st: 'g', anim: an, face: f, cheer: ci === 3 ? 1 : 0 }));
      c.restore();
      /* title */
      const ts = Math.min(w / 7.2, 60), ty = h * 0.1;
      c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '400 ' + ts + 'px ' + FT; c.lineJoin = 'round';
      c.fillStyle = 'rgba(30,16,50,.35)'; c.fillText('CLIFF', w / 2 + 3, ty + 5); c.fillText('HANGERS', w / 2 + 3, ty + ts * 0.95 + 5);
      c.strokeStyle = '#2a1a3a'; c.lineWidth = ts * 0.15; c.strokeText('CLIFF', w / 2, ty); c.strokeText('HANGERS', w / 2, ty + ts * 0.95);
      const tg = c.createLinearGradient(0, ty - ts / 2, 0, ty + ts * 1.45); tg.addColorStop(0, '#fff8dc'); tg.addColorStop(0.55, '#ffd27a'); tg.addColorStop(1, '#ff9a4a'); c.fillStyle = tg;
      c.fillText('CLIFF', w / 2, ty); c.fillText('HANGERS', w / 2, ty + ts * 0.95);
      c.restore();
      c.save(); c.shadowColor = 'rgba(30,16,50,.6)'; c.shadowBlur = 6; QG.T(c, 'climb the island · light the flare · get rescued', w / 2, ty + ts * 1.62, F(Math.min(14, w / 27)), '#fff'); c.restore();
      const day = dayNo(), mid = (day & 1) ? 'SUNSCAR MESA' : 'FROSTBACK';
      G.mb = [];
      const top0 = ty + ts * 1.95, bot0 = by - sc * 1.9, k = clamp((bot0 - top0) / 190, 0.62, 1);
      const bw = Math.min(270, w - 50), bx = (w - bw) / 2, y0 = Math.max(top0 + 6, Math.min(h * 0.5, bot0 - 180 * k));
      const A = { x: bx, y: y0, w: bw, h: 50 * k, k: 'solo' }, B = { x: bx, y: y0 + 60 * k, w: bw, h: 48 * k, k: 'friends' };
      pill(c, A, 'CLIMB SOLO', true); pill(c, B, 'CLIMB WITH FRIENDS'); G.mb.push(A, B);
      const il = { x: w / 2 - 115, y: y0 + 120 * k, w: 230, h: 26, k: 'isl' };
      QG.rr(c, il.x, il.y, il.w, il.h, 13); c.fillStyle = 'rgba(30,24,60,.5)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 1; c.stroke();
      QG.T(c, SV.rnd ? 'ISLAND: RANDOM EVERY CLIMB' : "ISLAND: TODAY'S · " + mid, il.x + il.w / 2, il.y + 14, F(10.5), '#fff'); G.mb.push(il);
      const bs = SV.best ? 'best ' + Math.floor(SV.best / 60) + ':' + String(Math.floor(SV.best % 60)).padStart(2, '0') + '  ·  ' + SV.wins + ' rescue' + (SV.wins === 1 ? '' : 's') : SV.hi ? 'highest climb ' + SV.hi + ' m' : 'shore · tangle · ' + mid.toLowerCase() + ' · kiln';
      c.save(); c.shadowColor = 'rgba(30,16,50,.6)'; c.shadowBlur = 5; QG.T(c, bs, w / 2, il.y + 26 + 14 * k, F(11.5), '#fff'); c.restore();
      QG.T(c, 'A GREG PAUL PRODUCTION', w / 2, h - 10, F(9), 'rgba(90,60,30,.6)');
    }
    /* ---------- the game object ---------- */
    const self = Object.assign({
      sk, hold: true, noVeil: true, title: 'Cliffhangers', how: 'Climb the island, mind your stamina, light the flare at the summit.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      mp: true, mpKind: 'cliff', mpMin: 2, mpSub: 'co-op, up to 4 scouts', mpNote: 'Everyone climbs the same island together. Pull friends up ledges, share the campfires, and get to the flare.',
      layout() { lay(); }, reset() {}, enter() { lay(); },
      bind(cv) {
        G.cvs = cv; cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture && cv.setPointerCapture(e.pointerId); } catch (_) {} pDown(e); });
        cv.addEventListener('pointermove', pMove); cv.addEventListener('pointerup', pUp); cv.addEventListener('pointercancel', pUp); cv.addEventListener('contextmenu', e => e.preventDefault());
      },
      key(e) {
        const dn = e.type === 'keydown', code = e.code;
        if (G.scr !== 'play' || G.res) { if (!dn) return false; if (code === 'Enter' || code === 'Space') { const b = G.mb[0]; if (b) menuDo(b.k); return true; } return false; }
        if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) { if (dn) G.keys.add(code); else G.keys.delete(code); G.kb = true; return true; }
        if (!dn) return ['Space', 'KeyE', 'Digit1', 'Digit2', 'Digit3'].includes(code);
        G.kb = true;
        if (me && me.dead) { if (!net) respawn(me); return true; }
        if (code === 'Space') { if (!e.repeat) G.jumpQ = true; return true; }
        if (code === 'KeyE') { if (!e.repeat) doUse(); return true; }
        if (code === 'Digit1' || code === 'Digit2' || code === 'Digit3') { useItem(+code.slice(5) - 1); return true; }
        if (code === 'KeyC') { emit({ t: 'cheer' }); me.cheer = 1.6; return true; }
        return false;
      },
      tick(dt) { tick(dt); },
      draw() {
        const c = this.ctx; lay();
        if (G.scr !== 'play' || !WD) { drawTitle(c); return; }
        drawSky(c); drawWorld(c); drawLight(c);
        { const alt = MH - G.camY, fog = Math.max(0, 1 - Math.abs(alt - 330) / 16) * 0.5; if (fog > 0.01) { c.fillStyle = 'rgba(240,244,250,' + fog * (1 - nightF() * 0.6) + ')'; c.fillRect(-this.ox, -this.oy, this.W, this.H); } }
        drawHUD(c);
      },
      mpHostStart(players) {
        const n = ((net && net.n) || 0) + 1, list = players.slice(0, 4).map((p, i) => [p.id, (String(p.name || 'SCOUT').toUpperCase().replace(/[^A-Z0-9 ]/g, '').trim().slice(0, 10)) || 'SCOUT', i]);
        const day = dayNo(), data = { n, seed: (Math.random() * 1e9) | 0, day: (Math.random() * 2) | 0, list };
        if (n === 1 && !SV.rnd) { data.seed = day * 7919 + 13; data.day = day; }
        begin(data, 'h'); net = { host: true, n, sendT: 0 }; window.__mpGame = self; return data;
      },
      mpClientStart(data, id) { if (!data || !Array.isArray(data.list)) return; begin(data, id); net = { host: false, n: data.n, sendT: 0 }; window.__mpGame = self; },
      mpRematch() { if (net && net.host && NET.s) { const d = this.mpHostStart(NET.s.players); if (d) NET.start(d); } },
      mpToLobby() { if (net && net.host && NET.s) { try { NET.toLobby(); } catch (_) {} } stop(); LOBBY.open(this); },
      mpMsg(from, d) {
        if (!net || !d || typeof d !== 'object' || d.n !== net.n || !WD) return;
        if (net.host) {
          if (d.k === 'p') { const p = scouts.find(q => q.pid === from); if (p && p !== me) unpk(p, d.s); }
          else if (d.k === 'e' && d.e && typeof d.e === 'object') hostEv(Object.assign({}, d.e), from);
          return;
        }
        if (d.k === 'S' && Array.isArray(d.P)) { for (const e of d.P) { const p = scouts.find(q => q.pid === e[0]); if (p && p !== me) unpk(p, e.slice(1)); } }
        else if (d.k === 'E' && d.e) applyEv(d.e, true);
      },
      mpLeft(id) { const p = scouts.find(q => q.pid === id); if (p) { scouts = scouts.filter(q => q !== p); toast(p.name + ' left'); } },
      mpLobby() { stop(); },
      mpEnd(reason) { stop(); if (reason) toast(String(reason).slice(0, 40)); },
      _dbg: { G, get WD() { return WD; }, get me() { return me; }, get scouts() { return scouts; }, get items() { return items; }, get net() { return net; }, emit, gen, band, soloStart, startSeed(seed, day) { begin({ seed, day, list: [['me', 'YOU', 0]] }, 'me'); net = null; }, respawn, useItem, doUse, useTarget, finishRun, stepScout, set rescue(v) { rescue = v; }, get rescue() { return rescue; } },
    }, MIX);
    { let sl = null; Object.defineProperty(self, '_sleep', { configurable: true, get() { return () => { if (G.lc) { G.lc.width = 1; G.lc.height = 1; G.lc = null; G.lcx = null; } if (G.sky) { G.sky.width = 1; G.sky.height = 1; G.sky = null; } freeBmps(); if (sl) sl(); }; }, set(f) { sl = f; } }); }
    return self;
  }
  skin('cliffhangers', { bg: ['#3a4f9a', '#ffd0a0'], pat: 'none', patc: 'rgba(0,0,0,0)', fg: '#ffffff', dim: '#ffe6c8', panel: '#fff6e0', pfg: '#2a1a3a', line: '#2a1a3a', lw: 0, r: 14, pal: ['#ffd65a', '#e8573b', '#3b8de8', '#53b86a'], good: '#9df07a', bad: '#ff6a5a', font: '"Titan One","Luckiest Guy",sans-serif', fw: 400, fs: 1, mono: '"Fredoka","Nunito",sans-serif', mw: 700, ms: 1, veil: 'rgba(42,26,58,.7)', vfg: '#ffffff', slide: '#2a2a4a', sbgc: '#2a2a4a', sfg: '#ffffff', sdim: '#ffe6c8', stag: '#ffd65a', tsize: 28, tfw: 400, tls: '0', frame: '' });
  NEW_SLIDES.push(mk(makeCliff(SKINS.cliffhangers), 'Cliffhangers', SKINS.cliffhangers, 'Shipwrecked scouts, one strange island and a long way up. Climb cliffs on a stamina bar, eat whatever berries you find, warm up at campfires and light the flare at the summit. Solo or co-op with friends.', '#climbing #coop #adventure #multiplayer', 23.8e9, 6.1e9, 4.4e9, 'cliff'));
