  /* ===== Facet Rush: low-poly 3D time-trial racer with a track builder (inspired by browser track-builder racers; original tracks, car and art) ===== */
  function makeFacet(sk) {
    const T = 24, RW = 15, HL = 5, TOP = 0.4, H = 1 / 120, GRAV = 34, TAUF = Math.PI * 2;
    const DIRS = [[0, 1], [-1, 0], [0, -1], [1, 0]]; /* d+1 = a right turn on screen */
    const yawOf = d => -d * Math.PI / 2;
    const K = (x, z) => (x + 512) * 1024 + (z + 512);
    const FONT = (s, w) => (w || 700) + ' ' + Math.max(6, Math.round(s)) + 'px "Chakra Petch","Arial Black",sans-serif';
    const hex = s => [parseInt(s.slice(1, 3), 16) / 255, parseInt(s.slice(3, 5), 16) / 255, parseInt(s.slice(5, 7), 16) / 255];
    const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const hsh = (a, b) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const THEMES = {
      meadow: { sky: ['#a8d8ff', '#3f86e8'], fog: '#bfe0fb', ground: ['#7cc35b', '#70b951', '#86cc63', '#76bf58'], road: '#4b505d', road2: '#555a68', side: '#363a44', curb: ['#ffffff', '#e8423f'], pillar: '#cfc8bb', mtn: ['#7895ad', '#6a879f'], cap: '#ffffff', props: 'tree', fogR: [110, 620], sun: [0.45, 0.82, 0.35] },
      snow: { sky: ['#dce9f6', '#6f93c9'], fog: '#dbe6f2', ground: ['#f2f6fb', '#e8eef6', '#fbfdff', '#e0e8f2'], road: '#3e4757', road2: '#475163', side: '#2b3240', curb: ['#ffffff', '#24a36a'], pillar: '#9fadbf', mtn: ['#8a9ab0', '#7a8aa2'], cap: '#ffffff', props: 'pine', fogR: [90, 520], sun: [0.3, 0.75, 0.55] },
      desert: { sky: ['#ffd9a0', '#5f8fe0'], fog: '#f7d8ac', ground: ['#e6bb7c', '#dcae6c', '#edc68d', '#dfb373'], road: '#5b4b45', road2: '#655550', side: '#3f342f', curb: ['#fff4dc', '#2f7fd6'], pillar: '#b9845b', mtn: ['#c47c50', '#b26c45'], cap: '#e8a66f', props: 'cactus', fogR: [120, 640], sun: [0.6, 0.7, 0.2] },
      dusk: { sky: ['#ff9a7a', '#2b1d55'], fog: '#c66a7c', ground: ['#4b3f6b', '#433762', '#544675', '#3f345c'], road: '#262435', road2: '#2e2b40', side: '#191724', curb: ['#ffd166', '#ff4fa3'], pillar: '#6e5b94', mtn: ['#3b2c58', '#33264c'], cap: '#ff9e7a', props: 'crystal', fogR: [90, 560], sun: [-0.5, 0.5, 0.6] },
      isle: { sky: ['#b8f0ff', '#2a9be0'], fog: '#c4eefc', ground: ['#9ad86a', '#8fd05e', '#a6df76', '#94d464'], road: '#4f5560', road2: '#5a606c', side: '#3a3f48', curb: ['#ffffff', '#ff9a1f'], pillar: '#e9dcc0', mtn: ['#5ea38a', '#4f937a'], cap: '#e7f7e0', props: 'palm', fogR: [120, 660], sun: [0.35, 0.85, -0.3] }
    };
    const TRACKS = [
      { id: 'run', name: 'Meadow Run', th: 'meadow', diff: 'sweepers', code: 'SSSSSSSCSSSpSSSSSBSSSSpSSSCSSSrSSSSlSSSSpSSSSSSSCSSSF' },
      { id: 'pass', name: 'Hairpin Pass', th: 'snow', diff: 'hairpins', code: 'SSSSSrSSSSLSSCSSRSSSSSlSSSSSRSSRSSCSSSSlSSSSLSSBSSSSF' },
      { id: 'leap', name: 'Canyon Leap', th: 'desert', diff: 'big jumps', code: 'SSSSSSSUJSSSSSSSrSSSSCSSSlSSSBSUUJJSSSSSSSSpSSSSCSSSSUJSSSSSF' },
      { id: 'fly', name: 'Island Flyover', th: 'isle', diff: 'bridges', code: 'SSSBSSSSSSSrSSSUUSSrSSCSSSrSSSSSSSSSSSDDSSlSSSSSlSSCSSSSSSSlSSBSSSF' },
      { id: 'night', name: 'Night Circuit', th: 'dusk', diff: 'sky high', code: 'SSSUUSSSlSSSCSSSRSSSRSSBSUJSSSSSSSpSSSSUSSSSlSSCSSDDSSSSLSSSBSSSSSF' }
    ];
    const COLORS = ['#ff4d4d', '#ffb13d', '#3dd6ff', '#7cff6b', '#c86bff', '#f4f4f4'];
    const MED = [['AUTHOR', '#3ef0c9', 1], ['GOLD', '#ffd23f', 1.07], ['SILVER', '#d5dde8', 1.22], ['BRONZE', '#d38b4f', 1.5]];
    const SKEY = 'gregsnap_facet_v2';
    const load = () => { try { const o = JSON.parse(localStorage.getItem('gregsnap_facet_v1') || 'null'); if (o && !localStorage.getItem(SKEY)) localStorage.setItem(SKEY, JSON.stringify({ b: {}, g: {}, s: {}, custom: o.custom || '', col: o.col || 0 })); } catch (_) {} try { const s = JSON.parse(localStorage.getItem(SKEY) || 'null'); if (s && typeof s === 'object') return Object.assign({ b: {}, g: {}, s: {}, custom: '', col: 0 }, s); } catch (_) {} return { b: {}, g: {}, s: {}, custom: '', col: 0 }; };
    const SAVE = load();
    const save = () => { try { localStorage.setItem(SKEY, JSON.stringify(SAVE)); } catch (_) {} };
    const fmt = t => { if (t == null || !isFinite(t)) return '-:--.---'; const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(3); };

    /* ---------- track: a turtle walks the code string, one grid cell per piece ---------- */
    const TURN = { L: [-1, 1], R: [1, 1], l: [-1, 2], r: [1, 2], q: [-1, 3], p: [1, 3] }; /* sharp 1x1, medium 2x2, wide 3x3 */
    const parse = code => {
      const P = [], occ = new Map(), cells = []; let x = 0, z = 0, l = 0, d = 0, err = -1, fin = false;
      const free = (x, z, lo, hi) => !(occ.get(K(x, z)) || []).some(s => lo <= s[1] && hi >= s[0]);
      const take = (x, z, lo, hi) => { const k = K(x, z); if (!occ.has(k)) occ.set(k, []); occ.get(k).push([lo, hi]); cells.push([x, z]); };
      take(0, 0, 0, 0); P.push({ t: 'start', x: 0, z: 0, l: 0, d: 0, n: 1, cells: [[0, 0]] }); z = 1;
      for (let i = 0; i < code.length; i++) {
        const c = code[i]; let lo = l, hi = l, nd = d, nl = l, nx = null, nz = null, blk = [[x, z]]; const p = { t: c, x, z, l, d, n: 1 };
        if (fin) { err = i; break; }
        if (TURN[c]) { const tn = TURN[c][0], n = TURN[c][1]; p.turn = tn; p.n = n; nd = (d + (tn > 0 ? 1 : 3)) % 4; const f = DIRS[d], sv = DIRS[nd]; blk = [];
          for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) blk.push([x + f[0] * a + sv[0] * b, z + f[1] * a + sv[1] * b]); nx = x + f[0] * (n - 1) + sv[0] * n; nz = z + f[1] * (n - 1) + sv[1] * n; }
        else if (c === 'U') { if (l >= 6) { err = i; break; } hi = l + 1; nl = l + 1; }
        else if (c === 'D' || c === 'J') { if (l < 1) { err = i; break; } lo = l - 1; nl = l - 1; if (c === 'D') p.l = l - 1; }
        else if (!'SBCF'.includes(c)) { err = i; break; }
        if (blk.some(q => !free(q[0], q[1], lo, hi))) { err = i; break; }
        blk.forEach(q => take(q[0], q[1], lo, hi)); p.cells = blk; P.push(p); if (c === 'F') fin = true;
        d = nd; l = nl; if (nx !== null) { x = nx; z = nz; } else { x += DIRS[d][0]; z += DIRS[d][1]; }
      }
      return { P, err, fin, cells, cur: { x, z, l, d } };
    };
    const hAt = (p, v) => p.t === 'U' ? (p.l + v / T) * HL + TOP : p.t === 'D' ? (p.l + 1 - v / T) * HL + TOP : p.l * HL + TOP;
    const loc = (p, px, pz) => { const f = DIRS[p.d], r = DIRS[(p.d + 1) % 4], rx = px - p.x * T, rz = pz - p.z * T; return [rx * r[0] + rz * r[1], rx * f[0] + rz * f[1] + T / 2]; };
    const onRoad = (p, u, v) => { if (p.turn) { const n = p.n || 1, uu = u * p.turn, Rr = (n - 0.5) * T; if (v < 0 || v > n * T || uu < -T / 2 || uu > n * T - T / 2) return false; return Math.abs(Math.hypot(uu - Rr, v) - Rr) <= RW / 2; } if (v < 0 || v > T || u < -T / 2 || u > T / 2) return false; return Math.abs(u) <= RW / 2; };
    const arcPt = (p, t) => { const Rr = ((p.n || 1) - 0.5) * T, a = t * Math.PI / 2; return [p.turn * Rr * (1 - Math.cos(a)), Rr * Math.sin(a), p.turn * Math.sin(a), Math.cos(a)]; };
    const toW = (p, u, v) => { const f = DIRS[p.d], r = DIRS[(p.d + 1) % 4]; return [p.x * T + r[0] * u + f[0] * (v - T / 2), p.z * T + r[1] * u + f[1] * (v - T / 2)]; };

    const buildTrack = (code, th, id, name) => {
      const R = parse(code), P = R.P, CELLS = new Map();
      P.forEach((p, i) => { p.i = i; p.cells.forEach(q => { const k = K(q[0], q[1]); if (!CELLS.has(k)) CELLS.set(k, []); CELLS.get(k).push(p); }); });
      const surf = (px, pz, ymax) => { const list = CELLS.get(K(Math.round(px / T), Math.round(pz / T))); let best = null, bh = -1e9;
        if (list) for (const p of list) { if (p.t === 'J') continue; const q = loc(p, px, pz); if (!onRoad(p, q[0], q[1])) continue; const h = hAt(p, q[1]); if (h <= ymax && h > bh) { bh = h; best = p; } }
        if (best) return { h: bh, p: best }; return ymax >= 0 ? { h: 0, p: null } : null; };
      const WP = [], WPI = [];
      P.forEach(p => { WPI[p.i] = WP.length; const n = p.turn ? 5 * p.n : 3; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; let u = 0, v = t * T; if (p.turn) { const a = arcPt(p, t); u = a[0]; v = a[1]; } const w = toW(p, u, v); w.push(p.turn ? (p.n - 0.5) * T : 1e9); WP.push(w); } });
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; R.cells.forEach(q => { x0 = Math.min(x0, q[0] * T); x1 = Math.max(x1, q[0] * T); z0 = Math.min(z0, q[1] * T); z1 = Math.max(z1, q[1] * T); });
      const TR = { id, name, code, th: THEMES[th] || THEMES.meadow, thName: th, P, CELLS, surf, WP, WPI, fin: R.fin, nCP: P.filter(p => p.t === 'C').length, start: P[0], bounds: [x0 - T / 2, x1 + T / 2, z0 - T / 2, z1 + T / 2], mesh: null };
      TR.ctr = [(x0 + x1) / 2, (z0 + z1) / 2]; TR.rad = Math.max(60, Math.hypot(x1 - x0, z1 - z0) / 2 + T);
      return TR;
    };

    /* ---------- car physics (fixed 120 Hz, the same for the player, the author bot and every phone) ---------- */
    const spawn = (TR, p) => { const v = p.t === 'start' ? T * 0.3 : T / 2, f = DIRS[p.d], w = toW(p, 0, v);
      return { x: w[0], z: w[1], y: hAt(p, v), a: yawOf(p.d), vx: 0, vz: 0, vy: 0, gvy: 0, gr: true, piece: p, st: 0, boost: 0, airT: 0, grassT: 0, fallT: 0, pitch: 0, roll: 0, land: 0, drift: false, sp: 0 }; };
    const step = (TR, c, inp) => {
      const sa = Math.sin(c.a), ca = Math.cos(c.a), fx = sa, fz = ca, rx = -ca, rz = sa;
      let vf = c.vx * fx + c.vz * fz, vl = c.vx * rx + c.vz * rz;
      const sr = Math.abs(inp.st) > Math.abs(c.st) && inp.st * c.st >= 0 ? 3.2 : 6; c.st += clamp(inp.st - c.st, -H * sr, H * sr); /* the wheel turns in slowly, snaps back faster */
      const grass = c.gr && !c.piece, sp = Math.abs(vf);
      if (c.gr) {
        if (c.piece && c.piece.t === 'B') c.boost = 1.2;
        const drift = !!inp.brk && sp > 26 && Math.abs(c.st) > 0.35 && !grass;
        const maxV = grass ? 24 : c.boost > 0 ? 112 : 86;
        if (inp.thr && vf < maxV) { const acc = grass ? 14 : c.boost > 0 ? 60 : 30 * Math.pow(1 - Math.max(0, vf) / maxV, 0.6) + 3; vf = Math.min(maxV, vf + acc * H); }
        if (vf > maxV) vf -= (vf - maxV) * 1.2 * H;
        if (inp.brk) { if (drift) vf -= 14 * H; else if (vf > 0.5) vf = Math.max(0, vf - 48 * H); else vf = Math.max(-18, vf - 22 * H); }
        if (!inp.thr && !inp.brk) vf -= Math.sign(vf) * Math.min(Math.abs(vf), 5 * H);
        vf -= vf * (grass ? 1.1 : 0.02) * H;
        if (c.piece && (c.piece.t === 'U' || c.piece.t === 'D')) { const f = DIRS[c.piece.d], s = (c.piece.t === 'U' ? 1 : -1) * (f[0] * fx + f[1] * fz) * HL / T; vf -= GRAV * s * 0.7 * H; }
        /* steering gets much weaker with speed: brake before corners or slide wide */
        const w = 2.2 / (1 + sp / 50) * Math.min(1, sp / 4) * (vf < 0 ? -1 : 1);
        c.a -= c.st * w * (drift ? 1.35 : 1) * H;
        /* tyres can only fix so much sideways slide per second */
        const aLat = grass ? 14 : drift ? 16 : 60, vl0 = vl, corr = Math.min(Math.abs(vl) * (1 - Math.exp(-12 * H)), aLat * H); vl -= Math.sign(vl) * corr;
        vf = (vf < 0 ? -1 : 1) * Math.sqrt(vf * vf + (vl0 * vl0 - vl * vl) * (drift ? 0.88 : 0.7));
        c.drift = drift; if (c.boost > 0) c.boost -= H;
      } else { c.a -= c.st * 0.25 * H; c.airT += H; c.drift = false; }
      c.vx = fx * vf + rx * vl; c.vz = fz * vf + rz * vl; c.sp = vf;
      const oy = c.y; c.x += c.vx * H; c.z += c.vz * H;
      if (c.gr) { const s = TR.surf(c.x, c.z, oy + 1.3);
        if (s && s.h >= oy - 0.75) { c.y = s.h; c.gvy = (c.y - oy) / H; c.piece = s.p; }
        else { c.gr = false; c.vy = clamp(c.gvy, -40, 11); c.airT = 0; c.piece = null; c.y = oy + c.vy * H; } }
      else { c.vy -= GRAV * H; c.y += c.vy * H; const s = TR.surf(c.x, c.z, oy + 0.2);
        if (s && c.y <= s.h) { c.land = Math.min(1, -c.vy / 22); if (!s.p && c.airT > 0.35) c.fallT = 1; c.y = s.h; c.gr = true; c.vy = 0; c.gvy = 0; c.piece = s.p; } }
      c.grassT = c.gr && !c.piece ? c.grassT + H : 0;
    };
    const visual = (c, dt) => { /* pitch / roll for drawing only */
      let tp = 0; const fx = Math.sin(c.a), fz = Math.cos(c.a);
      if (c.gr && c.piece && (c.piece.t === 'U' || c.piece.t === 'D')) { const f = DIRS[c.piece.d]; tp = Math.atan((c.piece.t === 'U' ? 1 : -1) * (f[0] * fx + f[1] * fz) * HL / T); }
      else if (!c.gr) tp = clamp(Math.atan2(c.vy, Math.max(8, Math.abs(c.sp))) * 0.7, -0.5, 0.4);
      c.pitch += (tp - c.pitch) * Math.min(1, dt * 10); c.roll += (c.st * Math.min(1, Math.abs(c.sp) / 40) * 0.07 * (c.drift ? 2 : 1) - c.roll) * Math.min(1, dt * 8);
    };
    const gateHit = (TR, c) => { const list = TR.CELLS.get(K(Math.round(c.x / T), Math.round(c.z / T))); if (!list) return null; for (const p of list) if ((p.t === 'C' || p.t === 'F') && Math.abs(c.y - hAt(p, T / 2)) < 7.5) return p; return null; };
    const lost = (TR, c) => { const b = TR.bounds; return c.fallT > 0 || c.grassT > 2.5 || c.x < b[0] - 90 || c.x > b[1] + 90 || c.z < b[2] - 90 || c.z > b[3] + 90; };

    /* the author bot: follows the centre line, sets the medal times for every track (custom ones too) */
    const vAllow = (r, m) => (-1 + Math.sqrt(1 + 4 * 2.2 * r * m / 50)) * 25;
    const pilot = (TR, c, AP) => { const W = TR.WP, d2 = q => (q[0] - c.x) ** 2 + (q[1] - c.z) ** 2, dd = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]); let k = AP.k;
      for (let n = 0; n < 8 && k < W.length - 1 && (d2(W[k + 1]) < d2(W[k]) || d2(W[k]) < 36); n++) k++; AP.k = k;
      const sp = Math.abs(c.sp); let j = k, acc = Math.sqrt(d2(W[k])); const LA = 6 + sp * 0.2; while (j < W.length - 1 && acc < LA) { acc += dd(W[j], W[j + 1]); j++; }
      let e = Math.atan2(W[j][0] - c.x, W[j][1] - c.z) - c.a; while (e > Math.PI) e -= TAUF; while (e < -Math.PI) e += TAUF;
      let lim = AP.lim || 999; if (!((AP.n = (AP.n || 0) + 1) % 4)) { lim = 999; let dist = Math.sqrt(d2(W[k])); for (let i = k; i < W.length && dist < 260; i++) { if (i > k) dist += dd(W[i], W[i - 1]); if (W[i][2] < 1e8) { const va = vAllow(W[i][2], AP.m); lim = Math.min(lim, Math.sqrt(va * va + 2 * AP.dec * Math.max(0, dist - 3 - sp * 0.03))); } } AP.lim = lim; }
      const st = clamp(-e * AP.g, -1, 1); return { st, thr: sp < lim - 0.5, brk: sp > lim + 1.5 && Math.abs(c.st) < 0.35 };
    };
    const authorRun = (TR, prm) => { const c0 = spawn(TR, TR.start); let c = c0, last = TR.start, t = 0; const AP = Object.assign({ k: 0 }, prm), got = new Set(), gh = []; let resp = 0;
      for (let s = 0; s < 120 * 160; s++) { const inp = pilot(TR, c, AP); step(TR, c, inp); t += H; if ((s + 1) % 6 === 0) gh.push(+c.x.toFixed(1), +c.y.toFixed(1), +c.z.toFixed(1), +c.a.toFixed(3));
        const g = gateHit(TR, c); if (g) { if (g.t === 'C' && !got.has(g.i)) { got.add(g.i); last = g; } else if (g.t === 'F' && got.size >= TR.nCP) return { t, gh, resp }; }
        if (lost(TR, c)) { resp++; c = spawn(TR, last); AP.k = TR.WPI[last.i]; if (resp > 30) break; } }
      return { t: null, gh, resp }; };
    const ensureAuthor = TR => { if (TR.AT !== undefined) return; if (!TR.fin) { TR.AT = null; return; } const ck = 'p2:' + TR.code, hit = SAVE.at && SAVE.at[ck]; if (hit) { TR.AT = hit.t; TR.authorGhost = hit.gh; TR.authorResp = 0; return; } let r = null; for (const prm of [{ m: 0.9, dec: 36, g: 3 }, { m: 0.8, dec: 34, g: 2.6 }, { m: 0.68, dec: 30, g: 2.6 }, { m: 0.55, dec: 26, g: 2.2 }, { m: 0.4, dec: 22, g: 2 }]) { const q = authorRun(TR, prm); if (q.t != null && (!r || q.resp < r.resp || q.resp === r.resp && q.t < r.t)) r = q; if (r && r.resp === 0) break; } if (!r) r = { t: null, gh: null, resp: 0 }; TR.AT = r.t != null ? Math.ceil(r.t * 100) / 100 : null; TR.authorGhost = r.gh; TR.authorResp = r.resp; if (TR.AT != null) { SAVE.at = SAVE.at || {}; Object.keys(SAVE.at).forEach(k => { if (k.startsWith('p2:') && !TRACKS.some(t => 'p2:' + t.code === k) && k !== ck) delete SAVE.at[k]; }); SAVE.at[ck] = { t: TR.AT, gh: r.gh }; save(); } };
    const medalOf = (TR, t) => { if (t == null || TR.AT == null) return -1; for (let i = 0; i < MED.length; i++) if (t <= TR.AT * MED[i][2] + 1e-9) return i; return -1; };
    const medalT = (TR, i) => TR.AT == null ? null : Math.ceil(TR.AT * MED[i][2] * 100) / 100;

    /* ---------- WebGL ---------- */
    let gl = null, glc = null, glFail = false, prog = null, LC = null;
    const VS = 'attribute vec3 p;attribute vec3 n;attribute vec3 c;uniform mat4 mvp;uniform mat4 mdl;uniform vec3 cam;uniform vec3 ld;uniform vec3 tint;uniform float lit;uniform float fogOn;uniform vec2 fogR;varying vec3 vc;varying float vf;' +
      'void main(){vec4 wp=mdl*vec4(p,1.);gl_Position=mvp*vec4(p,1.);vec3 nn=normalize((mdl*vec4(n,0.)).xyz);float l=lit>.5?.52+.48*max(dot(nn,ld),0.)+.1*nn.y:1.;vc=c*tint*l;vf=fogOn*clamp((length(wp.xyz-cam)-fogR.x)/(fogR.y-fogR.x),0.,1.);}';
    const FS = 'precision mediump float;uniform vec3 fog;uniform float al;varying vec3 vc;varying float vf;void main(){gl_FragColor=vec4(mix(vc,fog,vf*vf*(3.-2.*vf)),al);}';
    const initGL = () => { if (gl || glFail) return !!gl; try { glc = document.createElement('canvas'); gl = glc.getContext('webgl', { antialias: true, alpha: false, preserveDrawingBuffer: false }); } catch (_) { gl = null; } if (!gl) { glFail = true; return false; }
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }; prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { glFail = true; gl = null; return false; } gl.useProgram(prog);
      LC = {}; ['p', 'n', 'c'].forEach(k => LC[k] = gl.getAttribLocation(prog, k)); ['mvp', 'mdl', 'cam', 'ld', 'tint', 'lit', 'fogOn', 'fogR', 'fog', 'al'].forEach(k => LC[k] = gl.getUniformLocation(prog, k));
      gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); return true; };
    const upload = arr => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW); return { b, n: arr.length / 9 }; };
    /* mesh builder: flat-shaded triangles, 9 floats per vertex (pos, normal, colour) */
    const MB = () => { const a = []; const o = { a,
      tri(p, q, r, col, hint) { const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = r[0] - p[0], vy = r[1] - p[1], vz = r[2] - p[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        if (hint && nx * hint[0] + ny * hint[1] + nz * hint[2] < 0) { nx = -nx; ny = -ny; nz = -nz; } a.push(p[0], p[1], p[2], nx, ny, nz, col[0], col[1], col[2], q[0], q[1], q[2], nx, ny, nz, col[0], col[1], col[2], r[0], r[1], r[2], nx, ny, nz, col[0], col[1], col[2]); },
      quad(p, q, r, s, col, hint) { o.tri(p, q, r, col, hint); o.tri(p, r, s, col, hint); },
      box(x0, y0, z0, x1, y1, z1, col, skipBottom) { const P = (i, j, k) => [i ? x1 : x0, j ? y1 : y0, k ? z1 : z0], dk = col.map(v => v * 0.86);
        o.quad(P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1), col, [0, 1, 0]); if (!skipBottom) o.quad(P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1), dk, [0, -1, 0]);
        o.quad(P(0, 0, 0), P(0, 1, 0), P(0, 1, 1), P(0, 0, 1), dk, [-1, 0, 0]); o.quad(P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), P(1, 0, 1), dk, [1, 0, 0]);
        o.quad(P(0, 0, 0), P(1, 0, 0), P(1, 1, 0), P(0, 1, 0), col, [0, 0, -1]); o.quad(P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1), col, [0, 0, 1]); },
      prism(pr, x0, x1, col, capCol) { /* convex profile [[z, y]...] extruded along x */ let cz = 0, cy = 0; pr.forEach(q => { cz += q[0]; cy += q[1]; }); cz /= pr.length; cy /= pr.length;
        for (let i = 1; i < pr.length - 1; i++) { o.tri([x0, pr[0][1], pr[0][0]], [x0, pr[i][1], pr[i][0]], [x0, pr[i + 1][1], pr[i + 1][0]], capCol || col, [-1, 0, 0]); o.tri([x1, pr[0][1], pr[0][0]], [x1, pr[i][1], pr[i][0]], [x1, pr[i + 1][1], pr[i + 1][0]], capCol || col, [1, 0, 0]); }
        for (let i = 0; i < pr.length; i++) { const A = pr[i], B = pr[(i + 1) % pr.length]; o.quad([x0, A[1], A[0]], [x1, A[1], A[0]], [x1, B[1], B[0]], [x0, B[1], B[0]], col, [0, (A[1] + B[1]) / 2 - cy, (A[0] + B[0]) / 2 - cz]); } },
      cone(x, y, z, r, h, n, col, rot, r2, y2) { const ring = []; for (let i = 0; i < n; i++) { const a = rot + i / n * TAUF; ring.push([x + Math.cos(a) * r, y, z + Math.sin(a) * r]); } const ap = [x, y + h, z];
        for (let i = 0; i < n; i++) { const A = ring[i], B = ring[(i + 1) % n]; o.tri(A, B, ap, col, [(A[0] + B[0]) / 2 - x, r * 0.6, (A[2] + B[2]) / 2 - z]); } },
      octa(x, y, z, rx, ry, col, rot) { const pts = [0, 1, 2, 3].map(i => [x + Math.cos(rot + i * Math.PI / 2) * rx, y, z + Math.sin(rot + i * Math.PI / 2) * rx]), top = [x, y + ry, z], bot = [x, y - ry, z];
        for (let i = 0; i < 4; i++) { const A = pts[i], B = pts[(i + 1) % 4], m = [(A[0] + B[0]) / 2 - x, 0, (A[2] + B[2]) / 2 - z]; o.tri(A, B, top, col, [m[0], 0.7, m[2]]); o.tri(A, B, bot, col.map(v => v * 0.8), [m[0], -0.7, m[2]]); } }
    }; return o; };

    /* car mesh: a little wedge racer (forward = +z) */
    const carMesh = col => { const m = MB(), C = hex(col), dk = C.map(v => v * 0.6), gls = hex('#1b2333'), tyre = hex('#22252b'), rim = hex('#bfc6d1');
      m.prism([[-2.15, 0.32], [2.15, 0.32], [2.2, 0.55], [1.1, 0.86], [-1.85, 0.95], [-2.15, 0.82]], -1.02, 1.02, C, C.map(v => v * 0.85));
      m.prism([[0.95, 0.86], [0.15, 1.42], [-1.05, 1.42], [-1.7, 0.94]], -0.78, 0.78, gls);
      m.box(-1.08, 1.12, -2.25, 1.08, 1.22, -1.8, dk); m.box(-0.7, 0.9, -2.05, -0.55, 1.13, -1.95, dk); m.box(0.55, 0.9, -2.05, 0.7, 1.13, -1.95, dk);
      m.box(-0.8, 0.5, 2.16, 0.8, 0.62, 2.24, hex('#fff6c8')); m.box(-0.8, 0.62, -2.2, 0.8, 0.74, -2.15, hex('#ff3b3b'));
      [[-1, 1.38], [1, 1.38], [-1, -1.3], [1, -1.3]].forEach(([sx, wz]) => { const hexa = []; for (let i = 0; i < 6; i++) { const a = i / 6 * TAUF + 0.26; hexa.push([wz + Math.cos(a) * 0.44, 0.44 + Math.sin(a) * 0.44]); } const x0 = sx < 0 ? -1.22 : 0.84, x1 = sx < 0 ? -0.84 : 1.22; m.prism(hexa, x0, x1, tyre, sx < 0 ? tyre : tyre); m.box(sx < 0 ? -1.24 : 1.18, 0.3, wz - 0.14, sx < 0 ? -1.18 : 1.24, 0.58, wz + 0.14, rim); });
      return m.a; };
    const gateMesh = (finish) => { const m = MB(), hw = RW / 2 + 0.75, W = hex('#ffffff'), Dk = hex('#2a2d36');
      m.box(-hw - 0.45, 0, -0.45, -hw + 0.45, 6.3, 0.45, finish ? Dk : W); m.box(hw - 0.45, 0, -0.45, hw + 0.45, 6.3, 0.45, finish ? Dk : W);
      if (finish) { const n = 12; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const x0 = -hw - 0.6 + i * (2 * hw + 1.2) / n; m.box(x0, 5.5 + j * 0.6, -0.5, x0 + (2 * hw + 1.2) / n, 6.1 + j * 0.6, 0.5, (i + j) % 2 ? Dk : W); } }
      else m.box(-hw - 0.6, 5.6, -0.5, hw + 0.6, 6.6, 0.5, W);
      return m.a; };
    const skyMesh = th => { const m = MB(), lo = hex(th.fog), hi = hex(th.sky[1]), mid = hex(th.sky[0]), R = 900, N = 28, rings = [-0.6, -0.02, 0.04, 0.1, 0.17, 0.25, 0.35, 0.47, 0.62, 0.8, 1, 1.25, 1.5707];
      const colAt = e => e <= 0.02 ? lo : e < 0.25 ? mixc(lo, mid, (e - 0.02) / 0.23) : mixc(mid, hi, Math.min(1, (e - 0.25) / 0.9));
      for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < N; i++) { const a0 = i / N * TAUF, a1 = (i + 1) / N * TAUF, e0 = rings[r], e1 = rings[r + 1], P = (a, e) => [Math.cos(a) * Math.cos(e) * R, Math.sin(e) * R, Math.sin(a) * Math.cos(e) * R];
        const c0 = colAt(e0), c1 = colAt(e1); m.tri(P(a0, e0), P(a1, e0), P(a1, e1), mixc(c0, c1, 0.33)); m.tri(P(a0, e0), P(a1, e1), P(a0, e1), mixc(c0, c1, 0.66)); }
      return m.a; };
    const shadowMesh = () => { const m = MB(), k = [0, 0, 0]; m.quad([-1.25, 0, -2.3], [1.25, 0, -2.3], [1.25, 0, 2.3], [-1.25, 0, 2.3], k, [0, 1, 0]); return m.a; };

    /* the whole world for one track: ground, hills, mountains, props and every road piece */
    const worldMesh = TR => { const m = MB(), th = TR.th, b = TR.bounds, UP = [0, 1, 0];
      const road = hex(th.road), road2 = hex(th.road2), side = hex(th.side), curb = th.curb.map(hex), pil = hex(th.pillar), gpal = th.ground.map(hex), mtn = th.mtn.map(hex), cap = hex(th.cap);
      const occ = new Set(); TR.P.forEach(p => p.cells.forEach(q => { for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) occ.add(K(q[0] + dx, q[1] + dz)); }));
      const M = 70, gx0 = b[0] - 300, gx1 = b[1] + 300, gz0 = b[2] - 300, gz1 = b[3] + 300, GS = 26;
      const gh = (x, z) => { const dx = Math.max(b[0] - M - x, x - b[1] - M, 0), dz = Math.max(b[2] - M - z, z - b[3] - M, 0), d = Math.hypot(dx, dz); if (d <= 0) return 0; const n = hsh(Math.round(x / GS) + 99, Math.round(z / GS) - 7); return Math.min(60, d * 0.22 * (0.5 + n)) + (d > 20 ? n * 6 : 0); };
      TR.gh = gh;
      for (let x = gx0; x < gx1; x += GS) for (let z = gz0; z < gz1; z += GS) { const P = (i, j) => [x + i * GS, gh(x + i * GS, z + j * GS), z + j * GS];
        const A = P(0, 0), B = P(1, 0), C = P(1, 1), D = P(0, 1), i = Math.round(x / GS), j = Math.round(z / GS), shade = (q, k) => { const g = gpal[Math.floor(hsh(i * 3 + k, j) * gpal.length)]; return q > 6 ? mixc(g, mtn[k], Math.min(0.7, q / 70)) : g; };
        m.tri(A, B, C, shade((A[1] + B[1] + C[1]) / 3, 0), UP); m.tri(A, C, D, shade((A[1] + C[1] + D[1]) / 3, 1), UP); }
      /* far mountains */
      const R0 = TR.rad + 360; for (let i = 0; i < 30; i++) { const a = i / 30 * TAUF + hsh(i, 3) * 0.2, r = R0 + hsh(i, 5) * 160, x = TR.ctr[0] + Math.cos(a) * r, z = TR.ctr[1] + Math.sin(a) * r, h = 90 + hsh(i, 9) * 150, br = 110 + hsh(i, 11) * 90, rot = hsh(i, 13) * 3;
        const col = mtn[i % 2], k = 0.62; const ring0 = [], ring1 = []; for (let s = 0; s < 6; s++) { const q = rot + s / 6 * TAUF; ring0.push([x + Math.cos(q) * br, -4, z + Math.sin(q) * br]); ring1.push([x + Math.cos(q + 0.2) * br * (1 - k), h * k, z + Math.sin(q + 0.2) * br * (1 - k)]); }
        for (let s = 0; s < 6; s++) { const A = ring0[s], B = ring0[(s + 1) % 6], C = ring1[(s + 1) % 6], D = ring1[s], hint = [(A[0] + B[0]) / 2 - x, 30, (A[2] + B[2]) / 2 - z]; m.quad(A, B, C, D, col, hint); m.tri(D, C, [x, h, z], cap, hint); } }
      /* props */
      let placed = 0; for (let n = 0; n < 1400 && placed < 170; n++) { const x = b[0] - 150 + hsh(n, 21) * (b[1] - b[0] + 300), z = b[2] - 150 + hsh(n, 23) * (b[3] - b[2] + 300); if (occ.has(K(Math.round(x / T), Math.round(z / T)))) continue; const y = gh(x, z); if (y > 25) continue; placed++;
        const s = 0.8 + hsh(n, 25) * 0.7, rot = hsh(n, 27) * 6, kind = th.props, v = hsh(n, 29);
        if (kind === 'tree') { m.box(x - 0.35 * s, y, z - 0.35 * s, x + 0.35 * s, y + 2.2 * s, z + 0.35 * s, hex('#7a5233')); if (v < 0.5) m.octa(x, y + 4 * s, z, 2.6 * s, 2.6 * s, hex(v < 0.25 ? '#3f9b45' : '#57b04a'), rot); else { m.cone(x, y + 1.6 * s, z, 2.4 * s, 5 * s, 6, hex('#3c8f47'), rot); } }
        else if (kind === 'pine') { m.box(x - 0.3 * s, y, z - 0.3 * s, x + 0.3 * s, y + 1.4 * s, z + 0.3 * s, hex('#6b4a32')); for (let k = 0; k < 3; k++) m.cone(x, y + (1.2 + k * 1.7) * s, z, (2.4 - k * 0.6) * s, 2.8 * s, 6, k === 2 ? hex('#f4f8ff') : hex(v < 0.5 ? '#2f6b4f' : '#3a7a58'), rot + k); }
        else if (kind === 'cactus') { if (v < 0.55) { const g = hex('#4f9a4a'); m.box(x - 0.5 * s, y, z - 0.5 * s, x + 0.5 * s, y + 4.4 * s, z + 0.5 * s, g); m.box(x + 0.5 * s, y + 1.8 * s, z - 0.35 * s, x + 1.5 * s, y + 2.5 * s, z + 0.35 * s, g); m.box(x + 1.1 * s, y + 2.5 * s, z - 0.35 * s, x + 1.6 * s, y + 3.6 * s, z + 0.35 * s, g); }
          else m.octa(x, y + 0.6 * s, z, 1.8 * s, 1.4 * s, hex(v < 0.8 ? '#b9875f' : '#a5704c'), rot); }
        else if (kind === 'crystal') { if (v < 0.6) m.octa(x, y + 3 * s, z, 0.9 * s, 3 * s, hex(v < 0.3 ? '#ff5fb0' : '#5fe6ff'), rot); else m.octa(x, y + 0.5 * s, z, 1.6 * s, 1.1 * s, hex('#3a2f55'), rot); }
        else if (kind === 'palm') { const lean = 0.5 + v; let px = x, py = y; for (let k = 0; k < 4; k++) { const nx = px + Math.cos(rot) * 0.4 * lean, ny = py + 1.5 * s; m.box(Math.min(px, nx) - 0.3, py, z - 0.3, Math.max(px, nx) + 0.3, ny, z + 0.3, hex(k % 2 ? '#a07a4f' : '#8c6a43')); px = nx; py = ny; }
          for (let k = 0; k < 5; k++) { const a = rot + k / 5 * TAUF, ex = px + Math.cos(a) * 3.4 * s, ez = z + Math.sin(a) * 3.4 * s, sx = Math.cos(a + 1.57) * 0.9, sz = Math.sin(a + 1.57) * 0.9; m.tri([px, py + 0.3, z], [ex + sx, py - 1.2, ez + sz], [ex - sx, py - 1.2, ez - sz], hex(k % 2 ? '#3fae4f' : '#2f9a45'), [0, 1, 0]); } } }
      /* road pieces */
      const hw = RW / 2, cw = 1.1, TH = 1.3, e = (F, s, y) => [F.x + F.rx * s, F.y + y, F.z + F.rz * s];
      TR.P.forEach(p => { if (p.t === 'J') return; const f = DIRS[p.d], r = DIRS[(p.d + 1) % 4], F = [], n = p.turn ? 8 * p.n : 4;
        for (let i = 0; i <= n; i++) { let u = 0, v = i / n * T, ru = 1, rv = 0; if (p.turn) { const a = arcPt(p, i / n); u = a[0]; v = a[1]; ru = a[3]; rv = -a[2]; } const w = toW(p, u, v); F.push({ x: w[0], z: w[1], y: hAt(p, v), rx: r[0] * ru + f[0] * rv, rz: r[1] * ru + f[1] * rv }); }
        const rc = p.t === 'B' ? mixc(road, hex('#ff7a1a'), 0.18) : (p.x + p.z) & 1 ? road : road2;
        for (let i = 0; i < n; i++) { const A = F[i], B = F[i + 1];
          m.quad(e(A, -hw + cw, 0), e(A, hw - cw, 0), e(B, hw - cw, 0), e(B, -hw + cw, 0), rc, UP);
          const cc = curb[(i + (p.turn ? 0 : p.x + p.z)) & 1]; m.quad(e(A, -hw, 0.02), e(A, -hw + cw, 0.02), e(B, -hw + cw, 0.02), e(B, -hw, 0.02), cc, UP); m.quad(e(A, hw - cw, 0.02), e(A, hw, 0.02), e(B, hw, 0.02), e(B, hw - cw, 0.02), cc, UP);
          m.quad(e(A, -hw, 0.02), e(B, -hw, 0.02), e(B, -hw, -TH), e(A, -hw, -TH), side, [-A.rx, 0, -A.rz]); m.quad(e(A, hw, 0.02), e(B, hw, 0.02), e(B, hw, -TH), e(A, hw, -TH), side, [A.rx, 0, A.rz]);
          if (p.l > 0 || p.t === 'U' || p.t === 'D') m.quad(e(A, -hw, -TH), e(A, hw, -TH), e(B, hw, -TH), e(B, -hw, -TH), side.map(v => v * 0.7), [0, -1, 0]);
          if (!p.turn && p.t !== 'B' && i % 2 === 0) { const lerp = (k) => ({ x: A.x + (B.x - A.x) * k, y: A.y + (B.y - A.y) * k, z: A.z + (B.z - A.z) * k, rx: A.rx, rz: A.rz }), a0 = lerp(0.25), a1 = lerp(0.85); m.quad(e(a0, -0.18, 0.04), e(a0, 0.18, 0.04), e(a1, 0.18, 0.04), e(a1, -0.18, 0.04), hex('#e9e6da'), UP); } }
        [F[0], F[n]].forEach((Q, k) => m.quad(e(Q, -hw, 0.02), e(Q, hw, 0.02), e(Q, hw, -TH), e(Q, -hw, -TH), side, k ? [Q.rz, 0, -Q.rx] : [-Q.rz, 0, Q.rx]));
        const at = (u, v) => { const w = toW(p, u, v); return [w[0], hAt(p, v) + 0.05, w[1]]; };
        if (p.t === 'B') for (let k = 0; k < 3; k++) { const v0 = 4 + k * 6, col = hex(k % 2 ? '#ffd23f' : '#ff8a1f'); m.quad(at(-4.6, v0), at(-3.2, v0), at(0.7, v0 + 3.4), at(-0.7, v0 + 3.4), col, UP); m.quad(at(4.6, v0), at(3.2, v0), at(-0.7, v0 + 3.4), at(0.7, v0 + 3.4), col, UP); }
        if (p.t === 'C') m.quad(at(-hw + cw, T / 2 - 0.6), at(hw - cw, T / 2 - 0.6), at(hw - cw, T / 2 + 0.6), at(-hw + cw, T / 2 + 0.6), hex('#4fe3ff'), UP);
        if (p.t === 'start') m.quad(at(-hw + cw, T * 0.55 - 0.5), at(hw - cw, T * 0.55 - 0.5), at(hw - cw, T * 0.55 + 0.5), at(-hw + cw, T * 0.55 + 0.5), hex('#ffffff'), UP);
        if (p.t === 'F') { const N = 8, sw = (RW - 2 * cw) / N; for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) { const u0 = -hw + cw + i * sw, v0 = T / 2 - sw + j * sw; m.quad(at(u0, v0), at(u0 + sw, v0), at(u0 + sw, v0 + sw), at(u0, v0 + sw), hex('#ffffff'), UP); } }
        const mid = F[Math.floor(n / 2)], bot = Math.min(F[0].y, F[n].y) - TH; if (bot > 0.6) { m.box(mid.x - 1.2, 0, mid.z - 1.2, mid.x + 1.2, bot, mid.z + 1.2, pil, true); if (bot > 6) m.box(mid.x - 1.8, 0, mid.z - 1.8, mid.x + 1.8, 0.8, mid.z + 1.8, pil.map(v => v * 0.85), true); }
      });
      return m.a; };

    /* ---------- matrices (column major) ---------- */
    const persp = (fy, a, n, f) => { const t = 1 / Math.tan(fy / 2), nf = 1 / (n - f); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * nf, -1, 0, 0, 2 * f * n * nf, 0]; };
    const mul = (a, b) => { const o = new Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; };
    const V3x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], V3n = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    const look = (e, f) => { f = V3n(f); const s = V3n(V3x(f, [0, 1, 0])), u = V3x(s, f); return [s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -(s[0] * e[0] + s[1] * e[1] + s[2] * e[2]), -(u[0] * e[0] + u[1] * e[1] + u[2] * e[2]), f[0] * e[0] + f[1] * e[1] + f[2] * e[2], 1]; };
    const IDM = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    const trs = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
    const rY = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; };
    const rX = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; };
    const rZ = a => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; };
    const carM = (x, y, z, a, pitch, roll) => mul(mul(mul(trs(x, y, z), rY(a)), rX(-pitch)), rZ(roll));

    const tracks = TRACKS.map(t => buildTrack(t.code, t.th, t.id, t.name)); TRACKS.forEach((t, i) => Object.assign(tracks[i], { diff: t.diff }));
    let customTR = null; const customTrack = () => { const code = SAVE.custom || ''; if (!customTR || customTR.code !== code) { if (customTR && customTR.mesh && gl) gl.deleteBuffer(customTR.mesh.b); customTR = buildTrack(code, 'meadow', 'c:' + code, 'My Track'); } return customTR; };
    const MESH = { car: {}, gate: null, fin: null, shadow: null, sky: {} };
    const gpuTrack = TR => { if (!TR.mesh) TR.mesh = upload(worldMesh(TR)); if (!MESH.sky[TR.thName]) MESH.sky[TR.thName] = upload(skyMesh(TR.th)); if (!MESH.gate) { MESH.gate = upload(gateMesh(false)); MESH.fin = upload(gateMesh(true)); MESH.shadow = upload(shadowMesh()); } };
    const gpuCar = col => MESH.car[col] || (MESH.car[col] = upload(carMesh(col)));

    let VP = null, CAMP = [0, 0, 0];
    const draw3 = (mesh, M, o) => { o = o || {}; gl.uniformMatrix4fv(LC.mvp, false, new Float32Array(mul(VP, M))); gl.uniformMatrix4fv(LC.mdl, false, new Float32Array(M)); const tn = o.tint || [1, 1, 1]; gl.uniform3f(LC.tint, tn[0], tn[1], tn[2]); gl.uniform1f(LC.lit, o.lit === false ? 0 : 1); gl.uniform1f(LC.fogOn, o.fog === false ? 0 : 1); gl.uniform1f(LC.al, o.al == null ? 1 : o.al);
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.b); gl.enableVertexAttribArray(LC.p); gl.vertexAttribPointer(LC.p, 3, gl.FLOAT, false, 36, 0); gl.enableVertexAttribArray(LC.n); gl.vertexAttribPointer(LC.n, 3, gl.FLOAT, false, 36, 12); gl.enableVertexAttribArray(LC.c); gl.vertexAttribPointer(LC.c, 3, gl.FLOAT, false, 36, 24); gl.drawArrays(gl.TRIANGLES, 0, mesh.n); };

    return Object.assign({
      sk, hold: true, noVeil: true, title: 'Facet Rush', how: 'Low-poly time trials. Hit every checkpoint, then the finish. Build your own tracks too.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], keys: {}, ptrs: {}, btns: [], mode: 'menu', sel: 0, acc: 0, t: 0, msgs: [],
      __tracks: tracks, __pilot: pilot, __parse: parse, __step: step, __spawn: spawn, __author: TR => { ensureAuthor(TR); return TR.AT; }, __save: SAVE, __custom: () => customTrack(),
      layout() {},
      reset() { if (!this.mode) this.mode = 'menu'; },
      enter() { this.keys = {}; this.ptrs = {}; },
      /* ---------- flow ---------- */
      trackOf(i) { return i === 'custom' ? customTrack() : tracks[i]; },
      startRace(i) { const TR = this.trackOf(i); ensureAuthor(TR); this.ri = i; const best = SAVE.b[TR.id]; const gh = SAVE.g[TR.id];
        this.R = { TR, car: spawn(TR, TR.start), steps: 0, started: false, got: new Set(), last: TR.start, splits: [], rec: [], ghost: gh && gh.length ? gh : TR.authorGhost || null, ghostIsAuthor: !(gh && gh.length), best, cam: null, done: null, popT: 0, pop: '', resp: 0, boostFx: 0 };
        this.mode = 'race'; this.state = 'run'; this.flash = 0; this.keys = {}; try { JING('start'); } catch (_) {} },
      respawn() { const R = this.R; if (!R || R.done) return; R.car = spawn(R.TR, R.last); R.resp++; R.cam = null; sfx(330, 0.08, 0.04, 'triangle'); },
      finishRace() { const R = this.R, TR = R.TR, t = R.steps * H; R.done = { t, prev: R.best, pb: R.best == null || t < R.best - 1e-9, medal: medalOf(TR, t), oldMedal: medalOf(TR, R.best) };
        if (R.done.pb) { SAVE.b[TR.id] = t; SAVE.g[TR.id] = R.rec; SAVE.s[TR.id] = R.splits; if (TR.id.startsWith('c:')) Object.keys(SAVE.b).forEach(k => { if (k.startsWith('c:') && k !== TR.id) { delete SAVE.b[k]; delete SAVE.g[k]; delete SAVE.s[k]; } }); save(); }
        this.score = Math.max(0, Math.round(1000 - t * 10)); this.best = Math.max(this.best, this.score); this.mode = 'done'; this.doneT = 0; try { JING(R.done.pb || R.done.medal >= 0 ? 'win' : 'over'); } catch (_) {} },
      act(id) { sfx(520, 0.04, 0.03, 'square');
        if (id.startsWith('trk:')) { const i = +id.slice(4); this.sel = i; this.startRace(i); return; }
        if (id === 'custom') { if (customTrack().fin) { this.startRace('custom'); } else this.openBuild(); return; }
        if (id === 'build') return this.openBuild();
        if (id === 'color') { SAVE.col = (SAVE.col + 1) % COLORS.length; save(); return; }
        if (id === 'menu') { this.mode = 'menu'; this.state = 'ready'; this.R = null; return; }
        if (id === 'retry') return this.startRace(this.ri);
        if (id === 'next') { const n = (this.ri + 1) % tracks.length; this.sel = n; return this.startRace(n); }
        if (id === 'respawn') return this.respawn();
        if (id === 'restart') return this.startRace(this.ri);
        if (id === 'tobuild') return this.openBuild();
        if (id.startsWith('pc:')) { const tok = id.slice(3), code = SAVE.custom || ''; if (tok === '<') SAVE.custom = code.slice(0, -1); else if (tok === 'X') { if (this.clearArm) { SAVE.custom = ''; this.clearArm = 0; } else { this.clearArm = 2; return; } } else { const r = parse(code + tok); if (r.err >= 0) { this.bmsg = { t: 'No room there', a: 1.2 }; sfx(140, 0.12, 0.05, 'sawtooth'); return; } SAVE.custom = code + tok; } save(); return; }
        if (id === 'test') { const TR = customTrack(); if (TR.P.length < 2) { this.bmsg = { t: 'Add some pieces first', a: 1.4 }; return; } this.startRace('custom'); return; }
      },
      openBuild() { this.mode = 'build'; this.state = 'run'; this.R = null; this.clearArm = 0; },
      /* ---------- input ---------- */
      touchUI() { return this.touched || (typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches); },
      ctlGeom() { const w = this.w, h = this.h, s = clamp(Math.min(w, h) * 0.2, 58, 100), m = Math.max(12, s * 0.18);
        this.ctl = { L: { x: m, y: h - m - s, w: s, h: s }, R: { x: m + s + m * 0.8, y: h - m - s, w: s, h: s }, G: { x: w - m - s * 1.15, y: h - m - s * 1.15, w: s * 1.15, h: s * 1.15 }, B: { x: w - m * 1.8 - s * 1.15 - s * 0.85, y: h - m - s * 0.85, w: s * 0.85, h: s * 0.85 } }; },
      ctlAt(p) { if (!this.ctl) this.ctlGeom(); for (const k in this.ctl) { const b = this.ctl[k], pad = 10; if (p[0] >= b.x - pad && p[0] <= b.x + b.w + pad && p[1] >= b.y - pad && p[1] <= b.y + b.h + pad) return k; } return null; },
      inputs() { const K = this.keys, P = Object.values(this.ptrs); let st = 0; if (K.l) st -= 1; if (K.r) st += 1; if (P.includes('L')) st -= 1; if (P.includes('R')) st += 1; return { st: clamp(st, -1, 1), thr: !!(K.u || P.includes('G')), brk: !!(K.d || P.includes('B')) }; },
      bind(cv) { this.cv = cv; cv.addEventListener('contextmenu', e => e.preventDefault());
        cv.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') this.touched = true; const p = ptrPos(cv, e); try { cv.setPointerCapture(e.pointerId); } catch (_) {}
          const hit = this.btns.find(b => p[0] >= b.x && p[0] <= b.x + b.w && p[1] >= b.y && p[1] <= b.y + b.h); if (hit) { this.act(hit.id); return; }
          if (this.mode === 'race' && this.touchUI()) { const k = this.ctlAt(p); if (k) this.ptrs[e.pointerId] = k; } });
        cv.addEventListener('pointermove', e => { if (this.ptrs[e.pointerId] === undefined) return; const k = this.ctlAt(ptrPos(cv, e)); if (k) this.ptrs[e.pointerId] = k; });
        ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => cv.addEventListener(t, e => { delete this.ptrs[e.pointerId]; })); },
      key(e) { const d = e.type === 'keydown', m = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'd' }[e.code];
        if (this.mode === 'race') { if (d && (e.code === 'Enter' || e.code === 'KeyE' || e.code === 'Backspace')) { this.respawn(); return true; } if (d && e.code === 'KeyR') { this.act('restart'); return true; } if (d && e.code === 'Escape') { this.act(this.ri === 'custom' ? 'tobuild' : 'menu'); return true; } if (m) { this.keys[m] = d; return true; } return false; }
        if (this.mode === 'done' && d) { if (e.code === 'Enter' || e.code === 'KeyR' || e.code === 'Space') { this.act('retry'); return true; } if (e.code === 'Escape') { this.act('menu'); return true; } return false; }
        if (this.mode === 'build' && d) { const map = { KeyW: 'S', ArrowUp: 'S', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', KeyZ: 'L', KeyX: 'R', Digit1: 'q', Digit3: 'p', KeyQ: 'U', KeyE: 'D', KeyB: 'B', KeyC: 'C', KeyJ: 'J', KeyF: 'F', Backspace: '<' }; if (map[e.code]) { this.act('pc:' + map[e.code]); return true; } if (e.code === 'Enter') { this.act('test'); return true; } if (e.code === 'Escape') { this.act('menu'); return true; } return false; }
        if (this.mode === 'menu' && d) { if (e.code === 'Enter' || e.code === 'Space') { this.startRace(this.sel); return true; } }
        return false; },
      /* ---------- simulation ---------- */
      tick(dt) { this.decay(dt); this.t += dt; if (this.bmsg) { this.bmsg.a -= dt; if (this.bmsg.a <= 0) this.bmsg = null; } if (this.clearArm) this.clearArm = Math.max(0, this.clearArm - dt);
        if (this.mode === 'done') { this.doneT += dt; return; }
        if (this.mode !== 'race' || !this.R) return; const R = this.R; R.popT = Math.max(0, R.popT - dt);
        this.acc = Math.min(this.acc + dt, 0.1); const inp = this.inputs();
        while (this.acc >= H) { this.acc -= H; const c = R.car;
          if (!R.started) { if (inp.thr || inp.brk) R.started = true; else { c.st += clamp(inp.st - c.st, -H * 7, H * 7); continue; } }
          const wasB = c.boost > 0.9; step(R.TR, c, inp); R.steps++; if (!wasB && c.boost > 1.05) { R.boostFx = 0.6; sfx(700, 0.12, 0.04, 'sawtooth'); }
          if (c.land > 0.4) { sfx(90, 0.08, 0.05 * c.land, 'square'); this.shake = Math.max(this.shake, c.land * 0.5); } c.land = 0;
          if (R.steps % 6 === 0) R.rec.push(+c.x.toFixed(1), +c.y.toFixed(1), +c.z.toFixed(1), +c.a.toFixed(3));
          const g = gateHit(R.TR, c);
          if (g && g.t === 'C' && !R.got.has(g.i)) { R.got.add(g.i); R.last = g; const t = R.steps * H; R.splits.push(t); const bs = SAVE.s[R.TR.id]; const ref = bs && bs[R.splits.length - 1];
            R.pop = ref != null ? (t - ref <= 0 ? '-' : '+') + Math.abs(t - ref).toFixed(3) : fmt(t); R.popGood = ref == null || t <= ref; R.popT = 2; sfx(880, 0.07, 0.05, 'sine'); setTimeout(() => sfx(1320, 0.09, 0.04, 'sine'), 70); }
          if (g && g.t === 'F') { if (R.got.size >= R.TR.nCP) { this.finishRace(); return; } else if (R.popT <= 0) { R.pop = 'Missed a checkpoint'; R.popGood = false; R.popT = 1.6; } }
          if (lost(R.TR, c)) { this.respawn(); }
        }
        visual(R.car, dt); R.boostFx = Math.max(0, R.boostFx - dt); },
      /* ---------- drawing ---------- */
      camFollow(R, dt) { const c = R.car, fx = Math.sin(c.a), fz = Math.cos(c.a), sp = Math.abs(c.sp);
        if (!R.cam) R.cam = { a: c.a, y: c.y + 4.6, d: 9.4 };
        let da = c.a - R.cam.a; while (da > Math.PI) da -= TAUF; while (da < -Math.PI) da += TAUF; R.cam.a += da * Math.min(1, dt * 6); R.cam.y += (c.y + 4.6 - R.cam.y) * Math.min(1, dt * (c.gr ? 8 : 3)); R.cam.d += (9.6 + sp * 0.03 - R.cam.d) * Math.min(1, dt * 3);
        const ca = R.cam.a, e = [c.x - Math.sin(ca) * R.cam.d, Math.max(R.cam.y, c.y + 1.6), c.z - Math.cos(ca) * R.cam.d], tgt = [c.x + fx * 6, c.y + 1.1, c.z + fz * 6];
        return { e, f: [tgt[0] - e[0], tgt[1] - e[1], tgt[2] - e[2]], fov: 1 + Math.min(0.3, sp * 0.004) + (c.boost > 0 ? 0.08 : 0) }; },
      render3(TR, cam, carList) { const w = this.w, h = this.h, sc = Math.min(window.devicePixelRatio || 1, 1.5), GW = Math.max(2, Math.round(w * sc)), GH = Math.max(2, Math.round(h * sc));
        if (glc.width !== GW || glc.height !== GH) { glc.width = GW; glc.height = GH; } gpuTrack(TR);
        gl.viewport(0, 0, GW, GH); const fg = hex(TR.th.fog); gl.clearColor(fg[0], fg[1], fg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(prog);
        const asp = GW / GH, fy = Math.min(1.75, Math.max(cam.fov, 2 * Math.atan(Math.tan(0.68) / asp))); VP = mul(persp(fy, asp, 0.5, 1600), look(cam.e, cam.f)); CAMP = cam.e;
        const sun = V3n(TR.th.sun); gl.uniform3f(LC.ld, sun[0], sun[1], sun[2]); gl.uniform3f(LC.cam, CAMP[0], CAMP[1], CAMP[2]); gl.uniform3f(LC.fog, fg[0], fg[1], fg[2]); gl.uniform2f(LC.fogR, TR.th.fogR[0], TR.th.fogR[1]);
        gl.disable(gl.BLEND); gl.depthMask(false); gl.disable(gl.DEPTH_TEST); draw3(MESH.sky[TR.thName], trs(CAMP[0], CAMP[1] * 0.2, CAMP[2]), { lit: false, fog: false }); gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
        draw3(TR.mesh, IDM);
        TR.P.forEach(p => { if (p.t !== 'C' && p.t !== 'F' && p.t !== 'start') return; const w2 = toW(p, 0, p.t === 'start' ? T * 0.55 : T / 2), M = mul(trs(w2[0], hAt(p, T / 2), w2[1]), rY(yawOf(p.d)));
          const got = this.R && this.R.got.has(p.i), tint = p.t === 'C' ? (got ? [0.45, 1, 0.55] : [0.35, 0.9, 1]) : p.t === 'start' ? [1, 0.85, 0.3] : [1, 1, 1]; draw3(p.t === 'F' ? MESH.fin : MESH.gate, M, { tint }); });
        const solid = carList.filter(k => !k.ghost), ghosts = carList.filter(k => k.ghost);
        solid.forEach(k => draw3(gpuCar(k.col), carM(k.x, k.y, k.z, k.a, k.pitch || 0, k.roll || 0)));
        gl.enable(gl.BLEND); gl.depthMask(false);
        carList.forEach(k => { const s = TR.surf(k.x, k.z, k.y + 0.3); if (!s) return; const lift = k.y - s.h; if (lift > 30) return; draw3(MESH.shadow, mul(trs(k.x, s.h + 0.06, k.z), rY(k.a)), { lit: false, al: (k.ghost ? 0.12 : 0.34) * Math.max(0, 1 - lift / 30), tint: [1, 1, 1] }); });
        ghosts.forEach(k => draw3(gpuCar(k.col), carM(k.x, k.y, k.z, k.a, 0, 0), { al: 0.38, tint: [0.75, 0.85, 1.1] }));
        gl.depthMask(true); gl.disable(gl.BLEND);
        this.ctx.drawImage(glc, 0, 0, w, h); },
      ghostAt(R) { const g = R.ghost; if (!g || !R.started) return null; const n = g.length / 4, f = Math.max(0, R.steps / 6 - 1), i = Math.floor(f); if (i >= n - 1) return null; const k = f - i, A = i * 4, B = A + 4; let da = g[B + 3] - g[A + 3]; while (da > Math.PI) da -= TAUF; while (da < -Math.PI) da += TAUF;
        return { x: g[A] + (g[B] - g[A]) * k, y: g[A + 1] + (g[B + 1] - g[A + 1]) * k, z: g[A + 2] + (g[B + 2] - g[A + 2]) * k, a: g[A + 3] + da * k, ghost: true, col: '#ffffff' }; },
      T2(s, x, y, sz, col, al, wt, shadow) { const c = this.ctx; c.font = FONT(sz, wt); c.textAlign = al || 'left'; c.textBaseline = 'middle'; if (shadow) { c.fillStyle = 'rgba(0,0,0,.45)'; c.fillText(s, x + 1.5, y + 2); } c.fillStyle = col; c.fillText(s, x, y); },
      rr(x, y, w, h, r, fill, stroke, lw) { const c = this.ctx; c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); else c.rect(x, y, w, h); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2; c.stroke(); } },
      btn(id, x, y, w, h, label, o) { o = o || {}; this.btns.push({ id, x, y, w, h }); this.rr(x, y, w, h, o.r == null ? 12 : o.r, o.fill || 'rgba(12,16,28,.72)', o.stroke || 'rgba(255,255,255,.22)', 1.5); if (label) this.T2(label, x + w / 2, y + h / 2 + 1, o.sz || Math.min(16, h * 0.38), o.col || '#ffffff', 'center', o.wt || 700); },
      medalDot(x, y, r, i) { const c = this.ctx; if (i < 0) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, r, 0, TAUF); c.stroke(); return; } c.fillStyle = MED[i][1]; c.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAUF - Math.PI / 2; c[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r * 0.87, y - r * 0.5); c.lineTo(x, y); c.closePath(); c.fill(); },
      icon(kind, x, y, s, col) { const c = this.ctx; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = Math.max(2, s * 0.12); c.lineCap = 'round';
        if (kind === 'respawn' || kind === 'restart') { c.beginPath(); c.arc(x, y, s * 0.32, -Math.PI * 0.2, Math.PI * 1.35); c.stroke(); const a = -Math.PI * 0.2, ex = x + Math.cos(a) * s * 0.32, ey = y + Math.sin(a) * s * 0.32; c.beginPath(); c.moveTo(ex + s * 0.14, ey - s * 0.02); c.lineTo(ex - s * 0.06, ey - s * 0.18); c.lineTo(ex - s * 0.08, ey + s * 0.08); c.closePath(); c.fill(); if (kind === 'respawn') { c.beginPath(); c.arc(x, y, s * 0.08, 0, TAUF); c.fill(); } }
        else if (kind === 'menu') { for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(x - s * 0.25, y + k * s * 0.17); c.lineTo(x + s * 0.25, y + k * s * 0.17); c.stroke(); } } },
      draw() { const c = this.ctx, w = this.w, h = this.h; this.btns = [];
        c.fillStyle = '#0b1020'; c.fillRect(0, 0, w, h);
        if (this.mode === 'build') return this.drawBuild();
        if (!initGL()) { this.T2('This device cannot run WebGL, which Facet Rush needs.', w / 2, h / 2, 13, '#ffffff', 'center', 600); return; }
        if (this.mode === 'menu') return this.drawMenu();
        if (this.mode === 'race' || this.mode === 'done') return this.drawRace();
      },
      drawMenu() { const c = this.ctx, w = this.w, h = this.h, TR = tracks[this.sel] || tracks[0]; let budget = 1; const lazy = TRx => { if (TRx.AT === undefined && budget-- > 0) ensureAuthor(TRx); };
        const a = this.t * 0.12, R0 = TR.rad * 0.95 + 40, e = [TR.ctr[0] + Math.cos(a) * R0, 46 + TR.rad * 0.18, TR.ctr[1] + Math.sin(a) * R0];
        lazy(TR); const g = TR.authorGhost, n = g ? g.length / 4 : 0, f = n ? (this.t * 20) % n : 0, i = Math.floor(f); const cars = [];
        if (n > 1) { const A = i * 4, B = Math.min(n - 1, i + 1) * 4, k = f - i; cars.push({ x: g[A] + (g[B] - g[A]) * k, y: g[A + 1] + (g[B + 1] - g[A + 1]) * k, z: g[A + 2] + (g[B + 2] - g[A + 2]) * k, a: g[A + 3], col: COLORS[SAVE.col] }); }
        this.render3(TR, { e, f: [TR.ctr[0] - e[0], -e[1] * 0.85, TR.ctr[1] - e[2]], fov: 0.9 }, cars);
        const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(8,12,24,.55)'); gr.addColorStop(0.35, 'rgba(8,12,24,.1)'); gr.addColorStop(1, 'rgba(8,12,24,.7)'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
        const cw = Math.min(w - 28, 420), x0 = (w - cw) / 2, top = Math.max(16, h * 0.04);
        const tsz = Math.min(44, cw * 0.12); c.save(); c.translate(w / 2, top + tsz * 0.6); c.transform(1, 0, -0.18, 1, 0, 0); this.T2('FACET RUSH', 0, 0, tsz, '#ffffff', 'center', 700, true); c.restore();
        c.fillStyle = '#3ef0c9'; c.beginPath(); c.moveTo(w / 2 - tsz * 2.6, top + tsz * 1.25); c.lineTo(w / 2 + tsz * 2.6, top + tsz * 1.25); c.lineTo(w / 2 + tsz * 2.5, top + tsz * 1.25 + 4); c.lineTo(w / 2 - tsz * 2.7, top + tsz * 1.25 + 4); c.fill();
        this.T2('low-poly time trials', w / 2, top + tsz * 1.25 + 18, 12, 'rgba(255,255,255,.85)', 'center', 600);
        const rows = tracks.length + 1, botH = 54, avail = h - (top + tsz * 1.25 + 34) - botH - 16, rh = clamp(avail / rows - 6, 34, 58), y0 = top + tsz * 1.25 + 34;
        tracks.forEach((TRk, k) => { lazy(TRk); const y = y0 + k * (rh + 6), best = SAVE.b[TRk.id], md = TRk.AT === undefined ? -1 : medalOf(TRk, best), on = k === this.sel;
          this.btns.push({ id: 'trk:' + k, x: x0, y, w: cw, h: rh }); this.rr(x0, y, cw, rh, 12, on ? 'rgba(20,28,48,.88)' : 'rgba(12,16,28,.72)', on ? '#3ef0c9' : 'rgba(255,255,255,.18)', on ? 2 : 1.2);
          const sw = rh * 0.62, sx = x0 + 10, sy = y + (rh - sw) / 2; const thm = TRk.th; const g2 = c.createLinearGradient(0, sy, 0, sy + sw); g2.addColorStop(0, thm.sky[0]); g2.addColorStop(0.55, thm.sky[1]); g2.addColorStop(0.56, thm.ground[0]); g2.addColorStop(1, thm.ground[1]); this.rr(sx, sy, sw, sw, 7, null); c.fillStyle = g2; c.fill();
          this.T2(TRk.name, sx + sw + 10, y + rh * 0.36, Math.min(16, rh * 0.32), '#ffffff', 'left', 700); this.T2((k + 1) + ' · ' + TRk.diff + (TRk.AT ? ' · author ' + fmt(TRk.AT) : ''), sx + sw + 10, y + rh * 0.7, Math.min(11, rh * 0.22), 'rgba(255,255,255,.62)', 'left', 500);
          this.T2(best != null ? fmt(best) : '--', x0 + cw - 38, y + rh / 2, Math.min(14, rh * 0.28), best != null ? '#ffffff' : 'rgba(255,255,255,.4)', 'right', 600); this.medalDot(x0 + cw - 20, y + rh / 2, Math.min(9, rh * 0.18), md); });
        { const k = tracks.length, y = y0 + k * (rh + 6), CT = customTrack(), has = CT.P.length > 1; lazy(CT); const best = SAVE.b[CT.id];
          this.btns.push({ id: 'custom', x: x0, y, w: cw, h: rh }); this.rr(x0, y, cw, rh, 12, 'rgba(12,16,28,.72)', 'rgba(255,209,102,.6)', 1.2); c.setLineDash([5, 4]); this.rr(x0 + 10, y + rh * 0.19, rh * 0.62, rh * 0.62, 7, null, 'rgba(255,209,102,.8)', 1.5); c.setLineDash([]); this.T2('+', x0 + 10 + rh * 0.31, y + rh / 2 + 1, rh * 0.36, '#ffd166', 'center', 700);
          this.T2('My Track', x0 + 20 + rh * 0.62, y + rh * 0.36, Math.min(16, rh * 0.32), '#ffd166', 'left', 700); this.T2(!has ? 'build your own track' : CT.fin ? CT.P.length + ' pieces' + (CT.AT ? ' · author ' + fmt(CT.AT) : '') : CT.P.length + ' pieces · needs a finish', x0 + 20 + rh * 0.62, y + rh * 0.7, Math.min(11, rh * 0.22), 'rgba(255,255,255,.62)', 'left', 500);
          if (CT.fin) { this.T2(best != null ? fmt(best) : '--', x0 + cw - 38, y + rh / 2, Math.min(14, rh * 0.28), '#ffffff', 'right', 600); this.medalDot(x0 + cw - 20, y + rh / 2, Math.min(9, rh * 0.18), medalOf(CT, best)); } }
        const by = h - botH - 8, bw = (cw - 10) / 2; this.btn('build', x0, by, bw, botH - 8, 'TRACK BUILDER', { fill: 'rgba(255,209,102,.92)', col: '#2a1d00', stroke: 'rgba(0,0,0,0)', sz: 14 });
        this.btn('color', x0 + bw + 10, by, bw, botH - 8, '', { sz: 14 }); this.T2('CAR', x0 + bw + 10 + bw / 2 - 14, by + (botH - 8) / 2 + 1, 14, '#ffffff', 'center', 700); this.rr(x0 + bw + 10 + bw / 2 + 12, by + (botH - 8) / 2 - 9, 28, 18, 6, COLORS[SAVE.col], 'rgba(255,255,255,.7)', 1.5);
        let medals = 0; tracks.forEach(TRk => { if (TRk.AT !== undefined && medalOf(TRk, SAVE.b[TRk.id]) >= 0 && medalOf(TRk, SAVE.b[TRk.id]) <= 1) medals++; }); this.T2('gold or better: ' + medals + '/' + tracks.length, w / 2, h - 6, 10, 'rgba(255,255,255,.55)', 'center', 500);
      },
      drawRace() { const c = this.ctx, w = this.w, h = this.h, R = this.R, TR = R.TR, car = R.car, dt = 1 / 60;
        let cam; if (this.mode === 'done') { const a = car.a + Math.PI * 0.8 + this.doneT * 0.25; cam = { e: [car.x + Math.sin(a) * 11, car.y + 4, car.z + Math.cos(a) * 11], f: [-Math.sin(a) * 11, -3, -Math.cos(a) * 11], fov: 0.95 }; } else cam = this.camFollow(R, dt);
        if (this.shake > 0) { cam.e[1] += (Math.random() - 0.5) * this.shake * 0.6; }
        const list = [{ x: car.x, y: car.y, z: car.z, a: car.a, pitch: car.pitch, roll: car.roll, col: COLORS[SAVE.col] }]; const gc = this.mode === 'race' ? this.ghostAt(R) : null; if (gc) list.push(gc);
        this.render3(TR, cam, list);
        if (R.boostFx > 0 || car.boost > 0) { const k = Math.max(R.boostFx, car.boost > 0 ? 0.35 : 0); const vg = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.7); vg.addColorStop(0, 'rgba(255,140,30,0)'); vg.addColorStop(1, 'rgba(255,140,30,' + (0.35 * k).toFixed(3) + ')'); c.fillStyle = vg; c.fillRect(0, 0, w, h); }
        if (this.mode === 'done') return this.drawDone();
        const t = R.steps * H; this.T2(fmt(t), w / 2, 30, Math.min(30, w * 0.07), '#ffffff', 'center', 700, true);
        if (R.best != null) this.T2('PB ' + fmt(R.best), w / 2, 56, 11, 'rgba(255,255,255,.8)', 'center', 600, true);
        this.T2('CP ' + R.got.size + '/' + TR.nCP, 14, 24, 13, '#ffffff', 'left', 700, true); if (R.ghost) this.T2(R.ghostIsAuthor ? 'ghost: author' : 'ghost: your best', 14, 42, 10, 'rgba(255,255,255,.7)', 'left', 500, true);
        const bs = 40; [['respawn', 'respawn'], ['restart', 'restart'], [this.ri === 'custom' ? 'tobuild' : 'menu', 'menu']].forEach(([id, ic], k) => { const x = w - 10 - bs, y = 10 + k * (bs + 6); this.btn(id, x, y, bs, bs, '', { r: 10 }); this.icon(ic, x + bs / 2, y + bs / 2, bs, '#ffffff'); });
        if (R.popT > 0) { c.globalAlpha = Math.min(1, R.popT * 2); this.rr(w / 2 - 70, h * 0.2 - 18, 140, 36, 10, R.popGood ? 'rgba(30,170,110,.85)' : 'rgba(210,60,60,.85)'); this.T2(R.pop, w / 2, h * 0.2 + 1, 17, '#ffffff', 'center', 700); c.globalAlpha = 1; }
        if (!R.started) { const pulse = 0.6 + 0.4 * Math.sin(this.t * 5); c.globalAlpha = pulse; this.T2(this.touchUI() ? 'hold GAS to start' : 'press ↑ or W to start', w / 2, h * 0.36, 16, '#ffffff', 'center', 700, true); c.globalAlpha = 1;
          if (!this.touchUI()) this.T2('steer ← →   brake/drift ↓ or Space   respawn Enter   restart R', w / 2, h * 0.36 + 24, 11, 'rgba(255,255,255,.85)', 'center', 500, true); }
        if (car.grassT > 0.8) this.T2('off track: ' + (this.touchUI() ? 'tap ↺ to respawn' : 'Enter to respawn'), w / 2, h * 0.3, 13, '#ffd166', 'center', 700, true);
        const kmh = Math.round(Math.abs(car.sp) * 3.6); if (this.touchUI()) this.ctlGeom(); const sy = this.touchUI() ? this.ctl.G.y - 26 : h - 34; this.T2(String(kmh), w / 2, sy - 6, 26, '#ffffff', 'center', 700, true); this.T2('km/h', w / 2, sy + 14, 10, 'rgba(255,255,255,.75)', 'center', 600, true);
        if (car.drift) this.T2('DRIFT', w / 2, sy - 34, 12, '#ffd166', 'center', 700, true);
        if (this.touchUI()) { this.ctlGeom(); const P = Object.values(this.ptrs); const pad = (k, label) => { const b = this.ctl[k], on = P.includes(k); this.rr(b.x, b.y, b.w, b.h, b.w * 0.28, on ? 'rgba(255,255,255,.42)' : 'rgba(10,14,26,.42)', 'rgba(255,255,255,.55)', 2);
            const cx = b.x + b.w / 2, cy = b.y + b.h / 2, s = b.w * 0.2; c.fillStyle = '#ffffff'; c.beginPath();
            if (k === 'L') { c.moveTo(cx - s, cy); c.lineTo(cx + s * 0.7, cy - s); c.lineTo(cx + s * 0.7, cy + s); } else if (k === 'R') { c.moveTo(cx + s, cy); c.lineTo(cx - s * 0.7, cy - s); c.lineTo(cx - s * 0.7, cy + s); }
            c.closePath(); if (k === 'L' || k === 'R') c.fill(); else this.T2(label, cx, cy + 1, b.w * 0.2, '#ffffff', 'center', 700); };
          pad('L'); pad('R'); pad('G', 'GAS'); pad('B', 'BRAKE'); }
        drawFloats(c, this);
      },
      drawDone() { const c = this.ctx, w = this.w, h = this.h, R = this.R, TR = R.TR, D = R.done; c.fillStyle = 'rgba(6,10,20,.45)'; c.fillRect(0, 0, w, h);
        const cw = Math.min(w - 28, 360), x0 = (w - cw) / 2, ch = Math.min(h - 40, 380), y0 = (h - ch) / 2; this.rr(x0, y0, cw, ch, 18, 'rgba(10,14,26,.88)', 'rgba(255,255,255,.18)', 1.5);
        const k = Math.min(1, this.doneT * 3); this.T2(TR.name.toUpperCase(), w / 2, y0 + 26, 12, 'rgba(255,255,255,.65)', 'center', 600);
        this.T2(fmt(D.t), w / 2, y0 + 64, 36 * (0.8 + 0.2 * k), '#ffffff', 'center', 700);
        let line = D.prev == null ? 'first finish!' : D.pb ? 'new best  -' + (D.prev - D.t).toFixed(3) : 'best ' + fmt(D.prev) + '  (+' + (D.t - D.prev).toFixed(3) + ')'; this.T2(line, w / 2, y0 + 96, 13, D.pb ? '#3ef0c9' : 'rgba(255,255,255,.75)', 'center', 700);
        if (R.resp) this.T2(R.resp + (R.resp === 1 ? ' respawn' : ' respawns'), w / 2, y0 + 114, 10, 'rgba(255,255,255,.5)', 'center', 500);
        const my = y0 + 136, best = Math.min(D.t, D.prev == null ? 1e9 : D.prev), have = medalOf(TR, best);
        if (TR.AT != null) MED.forEach((M, i) => { const y = my + i * 26, got = have >= 0 && have <= i; this.medalDot(x0 + 34, y + 10, 8, got ? i : -1); this.T2(M[0], x0 + 52, y + 10, 13, got ? M[1] : 'rgba(255,255,255,.55)', 'left', 700); this.T2(fmt(medalT(TR, i)), x0 + cw - 24, y + 10, 13, got ? '#ffffff' : 'rgba(255,255,255,.55)', 'right', 600); });
        else this.T2('no medal times for this track', w / 2, my + 30, 12, 'rgba(255,255,255,.6)', 'center', 500);
        if (D.medal >= 0 && D.medal < (D.oldMedal < 0 ? 9 : D.oldMedal)) { this.T2(MED[D.medal][0] + ' MEDAL!', w / 2, my + 116, 16, MED[D.medal][1], 'center', 700); }
        const bh = 42, by = y0 + ch - bh - 16, bw = (cw - 40) / (this.ri === 'custom' ? 2 : 3);
        this.btn('retry', x0 + 14, by, bw, bh, 'RETRY', { fill: '#3ef0c9', col: '#04241c', stroke: 'rgba(0,0,0,0)' });
        if (this.ri === 'custom') this.btn('tobuild', x0 + 26 + bw, by, bw, bh, 'BUILDER'); else { this.btn('next', x0 + 20 + bw, by, bw, bh, 'NEXT'); this.btn('menu', x0 + 26 + bw * 2, by, bw, bh, 'MENU'); }
      },
      drawBuild() { const c = this.ctx, w = this.w, h = this.h, code = SAVE.custom || '', R = parse(code), P = R.P;
        const g0 = c.createLinearGradient(0, 0, 0, h); g0.addColorStop(0, '#1d3b2a'); g0.addColorStop(1, '#10261b'); c.fillStyle = g0; c.fillRect(0, 0, w, h);
        this.btn('menu', 10, 10, 64, 34, 'BACK', { sz: 13 }); this.T2('TRACK BUILDER', 86, 20, Math.min(18, w * 0.05), '#ffd166', 'left', 700);
        this.T2(P.length + ' pieces · height ' + R.cur.l + (R.fin ? ' · finished' : ''), 86, 38, 11, 'rgba(255,255,255,.7)', 'left', 500);
        const cols = 4, gap = 6, bw = Math.min(110, (w - 20 - gap * (cols - 1)) / cols), bh = clamp(h * 0.058, 34, 48), rows = 4, padY = 10, py = h - padY - rows * bh - (rows - 1) * gap, px = (w - (bw * cols + gap * (cols - 1))) / 2;
        const mapT = 54, mapB = py - 12, mw = w - 20, mh = mapB - mapT;
        /* map */
        let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; R.cells.concat([[R.cur.x, R.cur.z]]).forEach(q => { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); });
        const nx = x1 - x0 + 3, nz = z1 - z0 + 3, cs = Math.min(46, mw / nx, mh / nz), ox = 10 + (mw - nx * cs) / 2, oz = mapT + (mh - nz * cs) / 2;
        const sx = gx => ox + (x1 + 1 - gx + 0.5) * cs, sy = gz => oz + (z1 + 1 - gz + 0.5) * cs; /* +x is drawn to the left so left turns look left */
        c.strokeStyle = 'rgba(255,255,255,.06)'; c.lineWidth = 1; for (let i = 0; i <= nx; i++) { c.beginPath(); c.moveTo(ox + i * cs, oz); c.lineTo(ox + i * cs, oz + nz * cs); c.stroke(); } for (let j = 0; j <= nz; j++) { c.beginPath(); c.moveTo(ox, oz + j * cs); c.lineTo(ox + nx * cs, oz + j * cs); c.stroke(); }
        const S = cs / T, pt = (p, u, v) => { const q = toW(p, u, v); return [sx(q[0] / T), sy(q[1] / T)]; }, lvlCol = l => ['#5a6170', '#6d7a94', '#8293b8', '#97abd8', '#aec3ee', '#c6d8ff', '#dce8ff'][clamp(l, 0, 6)];
        [...P].sort((a, b) => a.l - b.l).forEach(p => { c.save(); if (p.t === 'J') { const a = pt(p, -RW / 2, 0), b = pt(p, RW / 2, T); c.setLineDash([4, 3]); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.5; c.strokeRect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); c.restore(); return; }
          c.strokeStyle = p.t === 'B' ? '#ff8a1f' : lvlCol(p.l + (p.t === 'U' || p.t === 'D' ? 0.5 : 0) | 0); c.lineWidth = RW * S; c.lineCap = 'butt'; c.beginPath();
          if (p.turn) { for (let i = 0; i <= 8; i++) { const a = arcPt(p, i / 8), q = pt(p, a[0], a[1]); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } } else { const a = pt(p, 0, 0), b = pt(p, 0, T); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); } c.stroke();
          c.lineWidth = Math.max(1, cs * 0.04); c.strokeStyle = 'rgba(0,0,0,.35)'; c.stroke();
          const m = pt(p, p.turn ? arcPt(p, 0.5)[0] : 0, p.turn ? arcPt(p, 0.5)[1] : T / 2), fs = Math.max(8, cs * 0.3);
          if (p.t === 'U' || p.t === 'D') this.T2(p.t === 'U' ? '▲' : '▼', m[0], m[1], fs, '#ffffff', 'center', 700);
          if (p.t === 'C') { const a = pt(p, -RW / 2, T / 2), b = pt(p, RW / 2, T / 2); c.strokeStyle = '#4fe3ff'; c.lineWidth = Math.max(2, cs * 0.12); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
          if (p.t === 'start') { const a = pt(p, -RW / 2, T * 0.55), b = pt(p, RW / 2, T * 0.55); c.strokeStyle = '#ffd166'; c.lineWidth = Math.max(2, cs * 0.12); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
          if (p.t === 'F') { for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const q = pt(p, -RW / 2 + (i + 0.5) * RW / 6, T / 2 + (j - 0.5) * RW / 6); c.fillStyle = (i + j) % 2 ? '#111' : '#fff'; c.fillRect(q[0] - RW / 12 * S, q[1] - RW / 12 * S, RW / 6 * S, RW / 6 * S); } }
          if (p.l > 0 && !p.turn && p.t !== 'U' && p.t !== 'D' && cs > 26) this.T2(String(p.l), m[0], m[1], fs * 0.8, 'rgba(0,0,0,.55)', 'center', 700);
          c.restore(); });
        if (!R.fin) { const cx = sx(R.cur.x), cy = sy(R.cur.z), f = DIRS[R.cur.d], dx = -f[0], dz = -f[1], pulse = 0.5 + 0.5 * Math.sin(this.t * 6); c.globalAlpha = 0.4 + 0.4 * pulse; c.fillStyle = '#ffd166'; c.beginPath(); const s = cs * 0.32; c.moveTo(cx + dx * s, cy + dz * s); c.lineTo(cx - dx * s * 0.6 - dz * s * 0.7, cy - dz * s * 0.6 + dx * s * 0.7); c.lineTo(cx - dx * s * 0.6 + dz * s * 0.7, cy - dz * s * 0.6 - dx * s * 0.7); c.closePath(); c.fill(); c.globalAlpha = 1; }
        if (P.length < 2) this.T2('tap pieces below to lay down road', w / 2, mapT + 18, 12, 'rgba(255,255,255,.7)', 'center', 500);
        /* palette */
        const L = [['S', 'STRAIGHT'], ['B', 'BOOST'], ['C', 'CHECKPOINT'], ['F', 'FINISH'], ['L', 'SHARP L'], ['R', 'SHARP R'], ['l', 'MEDIUM L'], ['r', 'MEDIUM R'], ['q', 'WIDE L'], ['p', 'WIDE R'], ['U', 'UP'], ['D', 'DOWN'], ['J', 'JUMP GAP'], ['<', 'UNDO'], ['X', this.clearArm ? 'SURE?' : 'CLEAR'], ['T', 'TEST ▶']];
        L.forEach(([k, lab], i) => { const x = px + (i % cols) * (bw + gap), y = py + Math.floor(i / cols) * (bh + gap); let ok = true; if ('SLRlrqpBUDJCF'.includes(k)) ok = parse(code + k).err < 0; if (k === '<' || k === 'X') ok = code.length > 0;
          const id = k === 'T' ? 'test' : 'pc:' + k, fill = k === 'T' ? '#3ef0c9' : k === 'B' ? 'rgba(255,138,31,.9)' : k === 'C' ? 'rgba(79,227,255,.85)' : k === 'F' ? '#f4f4f4' : k === 'X' && this.clearArm ? '#e8423f' : 'rgba(10,20,14,.75)', col = k === 'T' || k === 'C' || k === 'F' ? '#0b1a14' : '#ffffff';
          c.globalAlpha = ok ? 1 : 0.35; this.btn(id, x, y, bw, bh, lab, { fill, col, sz: Math.min(13, bw * 0.13), stroke: 'rgba(255,255,255,.2)' }); c.globalAlpha = 1; });
        if (this.bmsg) { c.globalAlpha = Math.min(1, this.bmsg.a * 2); this.rr(w / 2 - 90, py - 50, 180, 32, 10, 'rgba(210,60,60,.9)'); this.T2(this.bmsg.t, w / 2, py - 33, 13, '#fff', 'center', 700); c.globalAlpha = 1; }
      }
    }, MIX);
  }
  skin('facet', { bg: ['#0f1730', '#0b1020'], pat: 'none', fg: '#ffffff', dim: '#b8c4e0', panel: '#141c33', pfg: '#ffffff', dark: true, line: '#3ef0c9', lw: 0, r: 12, pal: ['#3ef0c9', '#ffd166', '#ff4d4d', '#4fe3ff'], good: '#3ef0c9', bad: '#ff5a5a', font: '"Chakra Petch","Arial Black",sans-serif', fw: 700, fs: 1, mono: '"Chakra Petch","Courier New",monospace', mw: 500, ms: 0.9, veil: 'rgba(8,12,24,.6)', vfg: '#ffffff', slide: '#0b1020', sbgc: '#0b1020', sfg: '#ffffff', sdim: '#b8c4e0', stag: '#3ef0c9', tsize: 26, tfw: 700, tls: '.04em', frame: '' });
  NEW_SLIDES.push(mk(makeFacet(SKINS.facet), 'Facet Rush', SKINS.facet, 'Low-poly 3D time trials. Brake before the corners or slide wide. 5 tracks with hairpins, sweeping turns, big jumps and bridges, ghost racing against your best, author/gold/silver/bronze medals, and a track builder to make your own.', '#racing #3d #lowpoly #timetrial', 18.7e9, 5.2e9, 3.3e9, 'facet'));

