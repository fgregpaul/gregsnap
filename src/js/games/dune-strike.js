  /* ===== Dune Strike: 5v5 bomb-defusal FPS (inspired by classic tactical shooters; original map, teams and guns) =====
     Raw WebGL into an offscreen canvas, CS-style HUD drawn on top. Map "Dunes" is a 48x48 grid of cells with heights
     (walls, low walls, crates). Founders attack and plant the bomb on A or B; Suits defend. First to 6 rounds, sides swap after 5.
     Solo and the host run the same simulation (bots, rounds, money, bomb, damage). Online (GregNet, mpKind 'strike'):
     clients move themselves, do their own hit tests and send hits; the host applies damage and sends 15 Hz snapshots
     ({k:'S'}) plus reliable event batches ({k:'E'}). Test hook: _dbg on the game object. */
  function makeStrike(sk) {
    let G = null;
    const R = Math.random, rnd = (a, b) => a + R() * (b - a), pickR = a => a[Math.floor(R() * a.length)];
    const angD = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
    const UIF = '"Figtree","Segoe UI",system-ui,sans-serif', HUDF = '"Arial Black","Arial Bold",Arial,sans-serif';
    const AMB = a => 'rgba(255,180,40,' + a + ')';
    const fmtT = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    const WIN_AT = 6, HALF_AT = 5, FREEZE = 4, ROUND_T = 115, BUY_T = 20, BOMB_T = 35, PLANT_T = 3.2;
    let SAVE = { diff: 1 }; try { SAVE = Object.assign(SAVE, JSON.parse(localStorage.getItem('gregsnap_strike_v1') || '{}')); } catch (_) {}
    const saveS = () => { try { localStorage.setItem('gregsnap_strike_v1', JSON.stringify(SAVE)); } catch (_) {} };

    /* ---------- the map: Dunes ---------- */
    const MW = 48, MH = 48, GR = [];
    for (let z = 0; z < MH; z++) { GR.push([]); for (let x = 0; x < MW; x++) GR[z].push('#'); }
    const carve = (x0, z0, x1, z1, c) => { for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) GR[z][x] = c; };
    const put = (c, ...xy) => { for (let i = 0; i < xy.length; i += 2) GR[xy[i + 1]][xy[i]] = c; };
    carve(18, 2, 29, 8, 'S'); carve(30, 3, 33, 6, ','); carve(34, 3, 44, 14, 'A');
    carve(31, 10, 33, 25, '.'); carve(26, 23, 30, 25, '.');
    carve(40, 15, 44, 38, '.'); carve(32, 39, 44, 42, '.'); carve(16, 40, 31, 45, 'T');
    carve(22, 9, 25, 39, '.'); carve(20, 10, 27, 14, ','); carve(20, 26, 27, 32, '.');
    carve(11, 30, 19, 32, ','); carve(8, 40, 15, 43, ','); carve(8, 24, 10, 39, ','); carve(5, 17, 12, 23, ','); carve(6, 15, 9, 16, '.');
    carve(3, 3, 14, 14, 'B'); carve(15, 4, 17, 6, ',');
    put('#', 22, 18, 25, 18, 40, 15, 40, 16, 44, 15, 44, 16, 40, 33, 43, 33, 44, 33);
    put('=', 33, 10, 33, 11, 15, 4, 26, 13, 21, 31);
    put('k', 37, 6, 38, 6, 37, 7, 38, 7, 42, 11, 43, 11, 6, 7, 7, 7, 6, 8, 7, 8, 11, 10, 12, 10, 11, 11, 12, 11, 13, 3, 43, 25, 43, 26, 23, 29, 24, 29, 19, 3, 28, 7, 44, 41, 5, 21);
    put('c', 39, 7, 35, 12, 41, 4, 42, 4, 8, 8, 4, 12, 41, 30, 25, 30, 18, 44, 29, 41, 6, 18, 32, 20, 10, 10, 44, 40, 20, 12);
    const hash2 = (x, z) => { let h = Math.imul(x * 374761393 + z * 668265263, 1274126177); h ^= h >>> 13; h = Math.imul(h, 2246822519); h ^= h >>> 16; return (h >>> 0) % 1000 / 1000; };
    const HGT = new Float32Array(MW * MH), KND = new Uint8Array(MW * MH), SITE = new Uint8Array(MW * MH), ZONE = new Uint8Array(MW * MH), WTX = new Uint8Array(MW * MH);
    for (let z = 0; z < MH; z++) for (let x = 0; x < MW; x++) {
      const c = GR[z][x], i = z * MW + x, bd = x === 0 || z === 0 || x === MW - 1 || z === MH - 1;
      if (c === '#') { HGT[i] = bd ? 7.5 : [4, 4.6, 5.4, 6.6][Math.floor(hash2(x >> 2, z >> 2) * 4)]; KND[i] = 1; WTX[i] = [2, 3, 4][Math.floor(hash2((x + 7) >> 2, (z + 3) >> 2) * 3)]; }
      else if (c === '=') { HGT[i] = 1.1; KND[i] = 2; } else if (c === 'c') { HGT[i] = 1.0; KND[i] = 3; } else if (c === 'k') { HGT[i] = 2.0; KND[i] = 4; }
      SITE[i] = c === 'A' ? 1 : c === 'B' ? 2 : 0; ZONE[i] = c === 'T' ? 1 : c === 'S' ? 2 : 0;
    }
    const FLT = c => c === ',' ? 1 : c === 'A' || c === 'B' ? 8 : 0;
    const cellH = (x, z) => (x < 0 || z < 0 || x >= MW || z >= MH) ? 99 : HGT[z * MW + x];
    const siteAt = (x, z) => { const cx = Math.floor(x), cz = Math.floor(z); return cx < 0 || cz < 0 || cx >= MW || cz >= MH ? 0 : SITE[cz * MW + cx]; };
    const zoneAt = (x, z) => { const cx = Math.floor(x), cz = Math.floor(z); return cx < 0 || cz < 0 || cx >= MW || cz >= MH ? 0 : ZONE[cz * MW + cx]; };
    const SITEC = { 1: [39.5, 9.5], 2: [8.5, 10.5] }, SITEN = { 1: 'A', 2: 'B' };
    const SPAWN = { T: [[19.5, 42.5], [22.5, 43.5], [25.5, 42.5], [28.5, 43.5], [23.5, 41.2], [20.5, 44.5], [27.5, 44.5], [30.5, 42.5]], C: [[21.5, 4.5], [24.5, 5.5], [27.5, 4.5], [22.5, 7.2], [26.5, 6.5], [20.5, 6.5], [25.5, 3.2], [28.5, 5.2]] };
    const SIGNS = [[45, 8, 0, 'A'], [2, 8, 1, 'B'], [4, 20, 1, 'B'], [30, 16, 1, 'A'], [39, 22, 1, 'A'], [7, 38, 1, 'B']]; /* cell x, z, face (0 = west face, 1 = east face), letter */

    /* ---------- weapons ---------- */
    const WEP = {
      knife: { n: 'Knife', slot: 3, melee: 1, dmg: 34, rate: 2.4, spd: 1.0, kr: 1500, mdl: 'knife' },
      p9: { n: 'P9', slot: 2, cost: 200, side: 'T', mag: 20, res: 120, dmg: 28, rate: 6.2, ap: .47, rm: .75, sp: .009, mv: .05, air: .2, spr: .004, kU: .012, kS: 0, rt: 2.2, spd: 1, kr: 300, mdl: 'pistol', col: '#2a2a2e', snd: 0 },
      tac45: { n: 'Tac-45', slot: 2, cost: 200, side: 'C', mag: 12, res: 100, dmg: 34, rate: 5.4, ap: .5, rm: .79, sp: .007, mv: .05, air: .2, spr: .005, kU: .014, kS: 0, rt: 2.6, spd: 1, kr: 300, mdl: 'pistol', col: '#3a3d44', snd: 0 },
      cannon: { n: 'Hand Cannon', slot: 2, cost: 700, mag: 7, res: 35, dmg: 54, rate: 2.6, ap: .93, rm: .81, sp: .01, mv: .1, air: .3, spr: .03, kU: .045, kS: 0, rt: 2.2, spd: 1, kr: 300, mdl: 'pistol', col: '#9aa0a8', snd: 2 },
      buzz: { n: 'Buzz SMG', slot: 1, cost: 1500, mag: 30, res: 120, dmg: 26, rate: 12.5, ap: .5, rm: .84, sp: .011, mv: .03, air: .15, spr: .0022, kU: .006, kS: .004, rt: 2.6, spd: .96, kr: 600, mdl: 'smg', col: '#2b2d31', auto: 1, snd: 0 },
      viper: { n: 'Viper', slot: 1, cost: 1800, side: 'T', mag: 35, res: 90, dmg: 30, rate: 11, ap: .775, rm: .98, sp: .008, mv: .11, air: .25, spr: .003, kU: .009, kS: .006, rt: 2.5, spd: .94, kr: 300, mdl: 'rifle', col: '#5a5040', auto: 1, snd: 1 },
      lark: { n: 'Lark', slot: 1, cost: 2050, side: 'C', mag: 25, res: 90, dmg: 30, rate: 11, ap: .7, rm: .96, sp: .007, mv: .1, air: .25, spr: .003, kU: .009, kS: .005, rt: 2.9, spd: .94, kr: 300, mdl: 'bullpup', col: '#3a4048', auto: 1, snd: 1 },
      kestrel: { n: 'Kestrel AR', slot: 1, cost: 2500, side: 'T', mag: 30, res: 90, dmg: 36, rate: 10, ap: .775, rm: .98, sp: .0045, mv: .13, air: .3, spr: .0032, kU: .011, kS: .008, rt: 2.5, spd: .88, kr: 300, mdl: 'rifle', col: '#7a4a24', auto: 1, snd: 1 },
      falcon: { n: 'Falcon', slot: 1, cost: 3100, side: 'C', mag: 30, res: 90, dmg: 33, rate: 11, ap: .7, rm: .97, sp: .0035, mv: .12, air: .3, spr: .0026, kU: .009, kS: .006, rt: 3.0, spd: .92, kr: 300, mdl: 'rifle', col: '#26282c', auto: 1, snd: 1 },
      longshot: { n: 'Longshot', slot: 1, cost: 4750, mag: 10, res: 30, dmg: 115, rate: .68, ap: .97, rm: .99, sp: .0012, unsc: .09, mv: .25, air: .5, spr: 0, kU: .06, kS: 0, rt: 3.2, spd: .84, kr: 100, mdl: 'sniper', col: '#3d4a36', scope: 1, snd: 3 },
    };
    const NADE = { he: { n: 'HE Grenade', cost: 300, max: 1, col: '#4a5a3a' }, fl: { n: 'Flashbang', cost: 200, max: 2, col: '#8a9098' }, sm: { n: 'Smoke', cost: 300, max: 1, col: '#c8ccd0' } };
    const SHOP = [
      ['Pistols', [['p9', 'P9'], ['tac45', 'Tac-45'], ['cannon', 'Hand Cannon']]],
      ['SMG and rifles', [['buzz', 'Buzz SMG'], ['viper', 'Viper'], ['lark', 'Lark'], ['kestrel', 'Kestrel AR'], ['falcon', 'Falcon'], ['longshot', 'Longshot']]],
      ['Gear', [['vest', 'Kevlar Vest'], ['vesth', 'Vest + Helmet'], ['kit', 'Defuse Kit']]],
      ['Grenades', [['he', 'HE Grenade'], ['fl', 'Flashbang'], ['sm', 'Smoke']]],
    ];
    const costOf = k => WEP[k] ? WEP[k].cost : NADE[k] ? NADE[k].cost : { vest: 650, vesth: 1000, kit: 400 }[k];
    const TEAMN = { T: 'FOUNDERS', C: 'SUITS' }, TCOL = { T: '#ffb040', C: '#7fb2ff' };
    const BOTN = ['Marcus', 'Dex', 'Tilly', 'Wren', 'Yuki', 'Omar', 'Rosa', 'Kip', 'Ivo', 'Nadia', 'Brick', 'Lou', 'Sami', 'Pax', 'Juno', 'Hank', 'Cleo', 'Rafa', 'Mo', 'Bea', 'Trent', 'Ana', 'Gus', 'Zed'];
    const SKIN = ['#f1c7a0', '#d9a679', '#b97d52', '#8a5636', '#5e3a24', '#f5d6b8'];
    const HOOD = ['#b8742f', '#8a5a2b', '#6d6b3a', '#a04a2a', '#7a6a52', '#9a8050'];
    const SUIT = ['#1d2a44', '#232a36', '#1a2238', '#2a3346', '#202838'];
    const DIFF = [{ n: 'EASY', react: [.55, .9], turn: 3.2, err: .13, dec: 2.2, hs: .08, comp: .15, see: 45 }, { n: 'NORMAL', react: [.3, .55], turn: 6, err: .075, dec: 3.5, hs: .25, comp: .5, see: 60 }, { n: 'HARD', react: [.16, .3], turn: 10, err: .04, dec: 5.5, hs: .5, comp: .8, see: 70 }];
    let uidN = 1; const mkW = (w, full) => { const W = WEP[w]; return { w, mag: W.mag || 0, res: W.res || 0, u: uidN++ }; };
    const defPistol = side => mkW(side === 'T' ? 'p9' : 'tac45');

    /* ---------- textures: 16 procedural 32px tiles in a 128x128 atlas ---------- */
    const atlas = (() => {
      const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128; const c = cv.getContext('2d'), im = c.createImageData(128, 128), r = mulberry(4242);
      const tile = (t, f) => { const ox = (t % 4) * 32, oy = Math.floor(t / 4) * 32; for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const p = f(x, y, r()); const k = ((oy + y) * 128 + ox + x) * 4; im.data[k] = p[0]; im.data[k + 1] = p[1]; im.data[k + 2] = p[2]; im.data[k + 3] = p[3] == null ? 255 : p[3]; } };
      const nz = (b, a, q) => [clamp(Math.round(b[0] + (q - .5) * a), 0, 255), clamp(Math.round(b[1] + (q - .5) * a), 0, 255), clamp(Math.round(b[2] + (q - .5) * a), 0, 255)];
      const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
      tile(0, (x, y, q) => nz(q > .97 ? [176, 146, 100] : [214, 186, 136], 22, q));
      tile(1, (x, y, q) => { const g = x % 16 === 0 || y % 16 === 0; return nz(g ? [128, 118, 102] : [184, 172, 150], 20, q); });
      tile(2, (x, y, q) => { const row = Math.floor(y / 8), m = y % 8 === 7 || (x + (row % 2) * 8) % 16 === 15; return nz(m ? [158, 126, 88] : mixc([206, 166, 112], [190, 150, 100], hash2(Math.floor((x + (row % 2) * 8) / 16), row)), 20, q); });
      tile(3, (x, y, q) => nz(q > .985 ? [190, 176, 146] : [228, 214, 182], 14, q));
      tile(4, (x, y, q) => nz(q > .985 ? [150, 90, 60] : [200, 126, 86], 16, q));
      tile(5, (x, y, q) => { const fr = x < 3 || x > 28 || y < 3 || y > 28, br = Math.abs(x - y) < 2.2 || Math.abs(x - (31 - y)) < 0; const pl = y % 7 === 0; return nz(fr || br ? [120, 84, 46] : pl ? [140, 100, 58] : [176, 132, 80], 18, q); });
      tile(6, (x, y, q) => nz(x % 8 === 0 ? [120, 86, 50] : [168, 126, 76], 18, q));
      tile(7, (x, y, q) => { const fr = x < 2 || x > 29 || y < 2 || y > 29, rib = x % 6 === 0; return nz(fr ? [52, 66, 46] : rib ? [64, 82, 56] : [82, 104, 72], 14, q); });
      tile(8, (x, y, q) => { const g = (x % 16 === 0) || (y % 16 === 0), d = (x + y) % 32 < 2; return nz(g ? [118, 108, 96] : d ? [160, 146, 128] : [170, 158, 140], 16, q); });
      tile(11, () => [255, 255, 255]);
      tile(12, (x, y, q) => { const d = Math.hypot(x - 15.5, y - 15.5) / 15.5; const a = clamp(1 - d * d, 0, 1); return [222 + q * 20 | 0, 222 + q * 20 | 0, 226 + q * 20 | 0, Math.round(a * 210)]; });
      tile(13, (x, y, q) => nz([150, 136, 116], 26, q));
      tile(14, (x, y, q) => nz([170, 152, 124], 26, q));
      tile(15, (x, y, q) => { const d = Math.hypot(x - 15.5, y - 15.5); return d < 5 ? [24, 20, 18, 255] : d < 8 ? [60, 50, 40, Math.round(200 * (1 - (d - 5) / 3))] : [0, 0, 0, 0]; });
      c.putImageData(im, 0, 0);
      ['A', 'B'].forEach((L, i) => { const ox = (9 + i) % 4 * 32, oy = Math.floor((9 + i) / 4) * 32; c.fillStyle = 'rgba(178,40,24,.92)'; c.font = '900 30px ' + HUDF; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(L, ox + 16, oy + 17); });
      return cv;
    })();
    const TO = t => [(t % 4) * .25, Math.floor(t / 4) * .25];

    /* ---------- GL ---------- */
    let gl = null, glc = null, prog = null, tex = null, loc = null, glFail = false, worldBuf = null, skyBuf = null, dynBuf = null;
    const VS = 'attribute vec3 p;attribute vec2 u;attribute vec2 o;attribute vec3 c;uniform mat4 m;uniform vec3 cam;uniform vec2 fg;varying vec2 vu;varying vec2 vo;varying vec3 vc;varying float vf;void main(){gl_Position=m*vec4(p,1.);vu=u;vo=o;vc=c;vf=clamp((length(p-cam)-fg.x)*fg.y,0.,.8);}';
    const FS = 'precision mediump float;uniform sampler2D tex;uniform vec3 fog;uniform float am;varying vec2 vu;varying vec2 vo;varying vec3 vc;varying float vf;void main(){vec4 x=texture2D(tex,vo+fract(vu)*.242+.004);if(x.a<.06)discard;gl_FragColor=vec4(mix(x.rgb*vc,fog,vf),x.a*am);}';
    const FOG = [.86, .8, .7];
    const initGL = () => {
      if (gl || glFail) return !!gl;
      try {
        glc = document.createElement('canvas'); gl = glc.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: false }); if (!gl) { glFail = true; return false; }
        const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
        prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
        loc = { p: gl.getAttribLocation(prog, 'p'), u: gl.getAttribLocation(prog, 'u'), o: gl.getAttribLocation(prog, 'o'), c: gl.getAttribLocation(prog, 'c'), m: gl.getUniformLocation(prog, 'm'), cam: gl.getUniformLocation(prog, 'cam'), fg: gl.getUniformLocation(prog, 'fg'), fog: gl.getUniformLocation(prog, 'fog'), am: gl.getUniformLocation(prog, 'am') };
        tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
        [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
        gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        worldBuf = upload(buildWorld()); skyBuf = upload(buildSky()); dynBuf = gl.createBuffer();
        return true;
      } catch (e) { console.error(e); glFail = true; gl = null; return false; }
    };
    const upload = arr => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); return { b, n: arr.length / 10 }; };
    const bindB = b => { gl.bindBuffer(gl.ARRAY_BUFFER, b); const S = 40; gl.enableVertexAttribArray(loc.p); gl.vertexAttribPointer(loc.p, 3, gl.FLOAT, false, S, 0); gl.enableVertexAttribArray(loc.u); gl.vertexAttribPointer(loc.u, 2, gl.FLOAT, false, S, 12); gl.enableVertexAttribArray(loc.o); gl.vertexAttribPointer(loc.o, 2, gl.FLOAT, false, S, 20); gl.enableVertexAttribArray(loc.c); gl.vertexAttribPointer(loc.c, 3, gl.FLOAT, false, S, 28); };
    /* vertex writer: pos, world uv, tile offset, rgb */
    const qd = (A, P, U, t, C) => { const o = TO(t); [0, 1, 2, 0, 2, 3].forEach(k => { const c = C[k] != null && C[k].length ? C[k] : C; A.push(P[k][0], P[k][1], P[k][2], U[k][0], U[k][1], o[0], o[1], c[0], c[1], c[2]); }); };
    function buildWorld() {
      const A = [];
      const solidAt = (x, z) => cellH(x, z) > .5 ? 1 : 0;
      for (let z = 0; z < MH; z++) for (let x = 0; x < MW; x++) {
        const i = z * MW + x, h = HGT[i], k = KND[i];
        if (h === 0) {
          const t = FLT(GR[z][x]); const ao = (vx, vz) => { const n = solidAt(vx - 1, vz - 1) + solidAt(vx, vz - 1) + solidAt(vx - 1, vz) + solidAt(vx, vz); const s = 1 - n * .16; return [s, s * .98, s * .95]; };
          qd(A, [[x, 0, z], [x + 1, 0, z], [x + 1, 0, z + 1], [x, 0, z + 1]], [[x, z], [x + 1, z], [x + 1, z + 1], [x, z + 1]], t, [ao(x, z), ao(x + 1, z), ao(x + 1, z + 1), ao(x, z + 1)]);
          continue;
        }
        const top = k === 3 ? 6 : k === 4 ? 7 : 14, side = k === 1 ? WTX[i] : k === 2 ? 14 : k === 3 ? 5 : 7;
        if (h < 50) qd(A, [[x, h, z], [x + 1, h, z], [x + 1, h, z + 1], [x, h, z + 1]], [[x, z], [x + 1, z], [x + 1, z + 1], [x, z + 1]], top, [.95, .93, .88]);
        const sides = [[1, 0, .86, [[x + 1, 0, z + 1], [x + 1, 0, z]]], [-1, 0, .66, [[x, 0, z], [x, 0, z + 1]]], [0, 1, .74, [[x, 0, z + 1], [x + 1, 0, z + 1]]], [0, -1, .95, [[x + 1, 0, z], [x, 0, z]]]];
        for (const [dx, dz, s, E] of sides) {
          const nh = cellH(x + dx, z + dz); if (nh >= h) continue;
          const y0 = nh, y1 = h, ua = dx ? E[0][2] : E[0][0], ub = dx ? E[1][2] : E[1][0];
          const cb = [s * (nh === 0 && k === 1 ? .78 : .9), s * (nh === 0 && k === 1 ? .76 : .9), s * (nh === 0 && k === 1 ? .74 : .9)], ct = [s, s * .98, s * .96];
          const vs = k === 3 || k === 4 ? (y => -y) : (y => -y * 1);
          qd(A, [[E[0][0], y0, E[0][2]], [E[1][0], y0, E[1][2]], [E[1][0], y1, E[1][2]], [E[0][0], y1, E[0][2]]], [[ua, vs(y0)], [ub, vs(y0)], [ub, vs(y1)], [ua, vs(y1)]], side, [cb, cb, ct, ct]);
        }
      }
      for (const [sx, sz, f, L] of SIGNS) { const X = f ? sx + 1.012 : sx - .012, t = L === 'A' ? 9 : 10, z0 = sz + .02, z1 = sz + .98, s = f ? [.92, .9, .88] : [.75, .73, .7];
        qd(A, [[X, .9, z0], [X, .9, z1], [X, 1.9, z1], [X, 1.9, z0]], f ? [[.98, .98], [.02, .98], [.02, .02], [.98, .02]] : [[.02, .98], [.98, .98], [.98, .02], [.02, .02]], t, s); }
      return new Float32Array(A);
    }
    function buildSky() {
      const A = [], S = 60, top = [.36, .58, .86], hor = [.92, .86, .74], lo = [.86, .8, .7];
      const P = (x, y, z) => [x * S, y, z * S], Y0 = -20, Y1 = 4, Y2 = 80;
      const ring = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      for (let i = 0; i < 4; i++) { const a = ring[i], b = ring[(i + 1) % 4];
        qd(A, [P(a[0], Y0, a[1]), P(b[0], Y0, b[1]), P(b[0], Y1, b[1]), P(a[0], Y1, a[1])], [[.5, .5], [.5, .5], [.5, .5], [.5, .5]], 11, [lo, lo, hor, hor]);
        qd(A, [P(a[0], Y1, a[1]), P(b[0], Y1, b[1]), P(b[0], Y2, b[1]), P(a[0], Y2, a[1])], [[.5, .5], [.5, .5], [.5, .5], [.5, .5]], 11, [hor, hor, top, top]); }
      qd(A, ring.map(r => P(r[0], Y2, r[1])), [[.5, .5], [.5, .5], [.5, .5], [.5, .5]], 11, top);
      return new Float32Array(A);
    }
    /* ---------- matrices ---------- */
    const persp = (fy, a, n, f) => { const t = 1 / Math.tan(fy / 2), nf = 1 / (n - f); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * nf, -1, 0, 0, 2 * f * n * nf, 0]; };
    const mul = (a, b) => { const o = new Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; };
    const V3x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], V3n = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    const lookM = (e, f) => { const s = V3n(V3x(f, [0, 1, 0])), u = V3x(s, f); return [s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -(s[0] * e[0] + s[1] * e[1] + s[2] * e[2]), -(u[0] * e[0] + u[1] * e[1] + u[2] * e[2]), f[0] * e[0] + f[1] * e[1] + f[2] * e[2], 1]; };
    const dirOf = (yaw, pitch) => { const cp = Math.cos(pitch); return [Math.sin(yaw) * cp, Math.sin(pitch), -Math.cos(yaw) * cp]; };
    /* 3x4 affine transforms for the box models: [r00 r01 r02 tx r10 r11 r12 ty r20 r21 r22 tz] */
    const MI = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
    const Mt = (x, y, z) => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z];
    const Mry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0]; };
    const Mrx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]; };
    const Ms = k => [k, 0, 0, 0, 0, k, 0, 0, 0, 0, k, 0];
    const Mrz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]; };
    const Mm = (A, B) => { const o = new Array(12); for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) o[r * 4 + c] = A[r * 4] * B[c] + A[r * 4 + 1] * B[4 + c] + A[r * 4 + 2] * B[8 + c]; o[r * 4 + 3] = A[r * 4] * B[3] + A[r * 4 + 1] * B[7] + A[r * 4 + 2] * B[11] + A[r * 4 + 3]; } return o; };
    const Mc = (...ms) => ms.reduce((a, b) => Mm(a, b));
    const SUN = V3n([.45, .85, .3]);
    const hexRGB = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
    const RGBC = {}; const rgbOf = h => RGBC[h] || (RGBC[h] = hexRGB(h));
    let DA = []; /* dynamic vertex list for this frame */
    const CUBE = [[[1, -1, -1], [1, -1, 1], [1, 1, 1], [1, 1, -1], [1, 0, 0]], [[-1, -1, 1], [-1, -1, -1], [-1, 1, -1], [-1, 1, 1], [-1, 0, 0]], [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1], [0, 1, 0]], [[-1, -1, 1], [1, -1, 1], [1, -1, -1], [-1, -1, -1], [0, -1, 0]], [[-1, -1, 1], [-1, 1, 1], [1, 1, 1], [1, -1, 1], [0, 0, 1]], [[1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, -1], [0, 0, -1]]];
    const boxM = (M, sx, sy, sz, col, lit, A) => {
      A = A || DA; const c = typeof col === 'string' ? rgbOf(col) : col, o = TO(11);
      for (const f of CUBE) {
        const n = f[4]; let nx = M[0] * n[0] + M[1] * n[1] + M[2] * n[2], ny = M[4] * n[0] + M[5] * n[1] + M[6] * n[2], nz = M[8] * n[0] + M[9] * n[1] + M[10] * n[2]; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
        const s = lit === false ? 1 : .5 + .5 * Math.max(0, nx * SUN[0] + ny * SUN[1] + nz * SUN[2]) + .06 * ny;
        const P = f.slice(0, 4).map(v => { const x = v[0] * sx / 2, y = v[1] * sy / 2, z = v[2] * sz / 2; return [M[0] * x + M[1] * y + M[2] * z + M[3], M[4] * x + M[5] * y + M[6] * z + M[7], M[8] * x + M[9] * y + M[10] * z + M[11]]; });
        [0, 1, 2, 0, 2, 3].forEach(k => A.push(P[k][0], P[k][1], P[k][2], .5, .5, o[0], o[1], c[0] * s, c[1] * s, c[2] * s));
      }
    };
    /* gun models in gun space (grip at origin, barrel toward -z): [x, y, z, sx, sy, sz, colour] */
    const GUNM = {};
    const gunParts = w => {
      if (GUNM[w]) return GUNM[w]; const W = WEP[w] || {}, m = w === 'knife' || w === 'nade' || w === 'bomb' ? w : W.mdl, C = W.col || '#2a2a2e', D = '#1c1c1f', WD = '#6a4022';
      let p;
      if (m === 'pistol') p = [[0, .05, -.06, .04, .05, .2, C], [0, -.03, 0, .035, .1, .05, D], [0, .055, -.17, .02, .02, .03, D]];
      else if (m === 'smg') p = [[0, .05, -.12, .05, .07, .32, C], [0, -.05, -.06, .035, .14, .05, D], [0, -.02, .02, .035, .08, .04, D], [0, .04, -.33, .02, .02, .1, D], [0, .07, .08, .03, .03, .14, D]];
      else if (m === 'rifle') p = [[0, .05, -.15, .05, .08, .46, C === '#7a4a24' ? D : C], [0, .03, -.32, .055, .06, .2, C], [0, -.06, -.12, .04, .16, .06, D], [0, -.02, .02, .035, .08, .04, D], [0, .04, -.52, .018, .018, .2, D], [0, .03, .17, .045, .1, .2, C], [0, .1, -.12, .02, .02, .14, D]];
      else if (m === 'bullpup') p = [[0, .05, -.1, .06, .1, .5, C], [0, -.04, .04, .04, .14, .07, D], [0, .12, -.15, .03, .04, .22, D], [0, .04, -.42, .018, .018, .16, D]];
      else if (m === 'sniper') p = [[0, .05, -.18, .05, .08, .6, C], [0, .13, -.15, .045, .045, .26, D], [0, -.02, .02, .035, .08, .04, D], [0, .04, -.62, .02, .02, .3, D], [0, .03, .22, .05, .11, .24, C], [0, -.06, -.12, .03, .1, .05, D]];
      else if (m === 'knife') p = [[0, 0, .02, .03, .04, .11, '#2a2420'], [0, .005, -.1, .008, .045, .15, '#d8dce2'], [0, .005, -.035, .05, .012, .02, '#555']];
      else if (m === 'nade') p = [[0, 0, 0, .07, .09, .07, W.col || '#4a5a3a'], [0, .06, 0, .03, .03, .03, '#888']];
      else if (m === 'bomb') p = [[0, 0, 0, .2, .1, .14, '#6a4a2a'], [0, .055, 0, .12, .01, .08, '#1a1a1a'], [.05, .06, .02, .03, .01, .02, '#2f2'], [-.06, .06, -.03, .02, .02, .02, '#e22']];
      else p = [[0, 0, -.1, .05, .06, .3, C]];
      return (GUNM[w] = p);
    };
    const drawGun = (M, w, A, litK) => { for (const q of gunParts(w)) boxM(Mm(M, Mt(q[0], q[1], q[2])), q[3], q[4], q[5], q[6], litK, A); };

    /* ---------- world queries ---------- */
    function rayWorld(o, d, maxT) {
      let tMax = maxT, nrm = null;
      if (d[1] < -1e-6) { const tf = -o[1] / d[1]; if (tf < tMax) { tMax = tf; nrm = [0, 1, 0]; } }
      let x = Math.floor(o[0]), z = Math.floor(o[2]); const sx = d[0] > 0 ? 1 : -1, sz = d[2] > 0 ? 1 : -1;
      const tdx = Math.abs(1 / (d[0] || 1e-9)), tdz = Math.abs(1 / (d[2] || 1e-9));
      let tx = (d[0] > 0 ? x + 1 - o[0] : o[0] - x) * tdx, tz = (d[2] > 0 ? z + 1 - o[2] : o[2] - z) * tdz, t0 = 0, side = -1;
      for (let it = 0; it < 200 && t0 < tMax; it++) {
        const h = cellH(x, z), t1 = Math.min(tx, tz, tMax);
        if (h > 0) { const y0 = o[1] + d[1] * t0, y1 = o[1] + d[1] * t1;
          if (y0 <= h) return { t: t0, n: side < 0 ? [0, 1, 0] : side === 0 ? [-sx, 0, 0] : [0, 0, -sz] };
          if (y1 <= h && d[1] < 0) return { t: (h - o[1]) / d[1], n: [0, 1, 0] }; }
        if (t1 >= tMax) break;
        if (tx < tz) { t0 = tx; tx += tdx; x += sx; side = 0; } else { t0 = tz; tz += tdz; z += sz; side = 1; }
      }
      return { t: tMax, n: nrm };
    }
    const rayBox = (o, d, mn, mx) => { let t0 = 0, t1 = 1e9; for (let k = 0; k < 3; k++) { const inv = 1 / (d[k] || 1e-9); let a = (mn[k] - o[k]) * inv, b = (mx[k] - o[k]) * inv; if (a > b) { const q = a; a = b; b = q; } if (a > t0) t0 = a; if (b < t1) t1 = b; if (t0 > t1) return -1; } return t0; };
    const topOf = e => 1.48 - .45 * (e.cra || 0);
    const eyeH = e => 1.62 - .45 * (e.cra || 0);
    const losClear = (a, b) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]); if (L < 1e-4) return true; const n = [d[0] / L, d[1] / L, d[2] / L]; return rayWorld(a, n, L).t >= L - .05 && !smokeBlocks(a, n, L); };
    function smokeBlocks(o, n, L) { for (const s of smokes) { const r = s.r * Math.min(1, s.age / 1.2) * (s.life < 2 ? s.life / 2 : 1); if (r < .5) continue; const wx = s.x - o[0], wy = s.y - o[1], wz = s.z - o[2], t = clamp(wx * n[0] + wy * n[1] + wz * n[2], 0, L), px = o[0] + n[0] * t - s.x, py = o[1] + n[1] * t - s.y, pz = o[2] + n[2] * t - s.z; if (px * px + py * py * 2 + pz * pz < r * r * .8) return true; } return false; }

    /* ---------- nav: Dijkstra flow fields over walkable cells ---------- */
    const WALK = new Uint8Array(MW * MH), NEARW = new Uint8Array(MW * MH);
    for (let i = 0; i < MW * MH; i++) WALK[i] = HGT[i] === 0 ? 1 : 0;
    for (let z = 0; z < MH; z++) for (let x = 0; x < MW; x++) { let n = 0; for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Z = z + dz; if (X < 0 || Z < 0 || X >= MW || Z >= MH || !WALK[Z * MW + X]) n++; } NEARW[z * MW + x] = n; }
    const walkAt = (x, z) => x >= 0 && z >= 0 && x < MW && z < MH && WALK[z * MW + x] === 1;
    const FIELDS = new Map();
    function field(tx, tz) {
      tx = clamp(Math.floor(tx), 0, MW - 1); tz = clamp(Math.floor(tz), 0, MH - 1);
      if (!walkAt(tx, tz)) { let best = null, bd = 1e9; for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) if (walkAt(tx + dx, tz + dz) && dx * dx + dz * dz < bd) { bd = dx * dx + dz * dz; best = [tx + dx, tz + dz]; } if (best) { tx = best[0]; tz = best[1]; } }
      const key = tz * MW + tx; let F = FIELDS.get(key); if (F) { FIELDS.delete(key); FIELDS.set(key, F); return F; }
      F = new Float64Array(MW * MH).fill(1e9); F[key] = 0; const hp = [[0, key]];
      const pop = () => { const top = hp[0], last = hp.pop(); if (hp.length) { hp[0] = last; let i = 0; for (;;) { const l = i * 2 + 1, r = l + 1; let m = i; if (l < hp.length && hp[l][0] < hp[m][0]) m = l; if (r < hp.length && hp[r][0] < hp[m][0]) m = r; if (m === i) break; const q = hp[i]; hp[i] = hp[m]; hp[m] = q; i = m; } } return top; };
      const push = it => { hp.push(it); let i = hp.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (hp[p][0] <= hp[i][0]) break; const q = hp[i]; hp[i] = hp[p]; hp[p] = q; i = p; } };
      while (hp.length) { const [d, k] = pop(); if (d > F[k]) continue; const x = k % MW, z = (k / MW) | 0;
        for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dz) continue; const X = x + dx, Z = z + dz; if (!walkAt(X, Z)) continue; if (dx && dz && (!walkAt(x + dx, z) || !walkAt(x, z + dz))) continue;
          const nk = Z * MW + X, nd = d + (dx && dz ? 1.414 : 1) + (NEARW[nk] > 0 ? .5 : 0); if (nd < F[nk]) { F[nk] = nd; push([nd, nk]); } } }
      F.tx = tx; F.tz = tz; FIELDS.set(key, F); if (FIELDS.size > 40) FIELDS.delete(FIELDS.keys().next().value); return F;
    }
    const clearLine = (x0, z0, x1, z1) => { const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), n = Math.ceil(L / .3); if (!n) return true; const px = -dz / L * .34, pz = dx / L * .34; for (let i = 1; i <= n; i++) { const t = i / n, x = x0 + dx * t, z = z0 + dz * t; if (!walkAt(Math.floor(x), Math.floor(z)) || !walkAt(Math.floor(x + px), Math.floor(z + pz)) || !walkAt(Math.floor(x - px), Math.floor(z - pz))) return false; } return true; };
    function steer(e, F) {
      let cx = Math.floor(e.x), cz = Math.floor(e.z);
      if (!walkAt(cx, cz) || F[cz * MW + cx] >= 1e9) { let b = null, bd = 1e9; for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const X = cx + dx, Z = cz + dz; if (walkAt(X, Z) && F[Z * MW + X] < bd) { bd = F[Z * MW + X]; b = [X, Z]; } } if (!b) return null; return [b[0] + .5, b[1] + .5]; }
      if (F[cz * MW + cx] === 0) return [F.tx + .5, F.tz + .5];
      const path = []; let x = cx, z = cz;
      for (let s = 0; s < 6; s++) { let bx = x, bz = z, bd = F[z * MW + x]; for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dz) continue; const X = x + dx, Z = z + dz; if (!walkAt(X, Z)) continue; if (dx && dz && (!walkAt(x + dx, z) || !walkAt(x, z + dz))) continue; const v = F[Z * MW + X]; if (v < bd) { bd = v; bx = X; bz = Z; } } if (bx === x && bz === z) break; x = bx; z = bz; path.push([x + .5, z + .5]); if (bd === 0) break; }
      if (!path.length) return [F.tx + .5, F.tz + .5];
      for (let i = path.length - 1; i > 0; i--) if (clearLine(e.x, e.z, path[i][0], path[i][1])) return path[i];
      return path[0];
    }
    const fdist = (F, x, z) => { const cx = Math.floor(x), cz = Math.floor(z); return cx < 0 || cz < 0 || cx >= MW || cz >= MH ? 1e9 : F[cz * MW + cx]; };

    /* ---------- state ---------- */
    const spotT = {}; let ents = [], me = null, nades = [], smokes = [], items = [], fx = [], decals = [], feed = [], chat = [], center = null, intel = { t: -99 };
    let ph = 'freeze', pt = FREEZE, rt = ROUND_T, liveT = 0, round = 0, SC = [0, 0], GSIDE = ['T', 'C'], lossS = [0, 0], bomb = null, matchOver = null, plan = null, simT = 0;
    let diff = SAVE.diff | 0, wantSide = 'T';
    const MP = { role: 'solo', me: 'me', sendT: 0, snapT: 0, ev: [], players: [], reset() { this.role = 'solo'; this.me = 'me'; this.ev = []; this.sendT = 0; this.snapT = 0; } };
    const isAuth = () => MP.role !== 'client';
    const byId = id => ents.find(e => e.id === id);
    const keys = {}, mouse = { down: false, rdown: false, dx: 0, dy: 0 }, TS = { l: null, r: null, fire: null, use: null };
    let buyOpen = false, showScore = false, BTN = [], touchMode = (() => { try { return matchMedia('(pointer: coarse)').matches; } catch (_) { return false; } })();
    let camShake = 0, flashA = 0, hurtA = 0, hurtDir = null, specI = 0, deathT = 0, killer = null, moneyFx = [], hsFx = 0, titleT = 0;

    function mkEnt(id, name, grp, bot, idx) {
      const side = GSIDE[grp];
      return { id, name, grp, side, bot, idx, x: 0, y: 0, z: 0, vx: 0, vz: 0, vy: 0, yaw: 0, pitch: 0, pp: 0, py: 0, hp: 100, ar: 0, helm: false, kit: false, bomb: false, alive: false, money: 800, kills: 0, deaths: 0, hs: 0,
        inv: { 1: null, 2: defPistol(side), 3: { w: 'knife' }, n: { he: 0, fl: 0, sm: 0 } }, cur: 2, prevS: 3, nsel: 'he', fireCD: 0, rl: 0, dep: 0, sf: 0, sfT: 0, cra: 0, crouch: false, walk: false, onG: true, scoped: 0, planting: 0, defusing: 0, useHeld: false, blind: 0, stepT: 0, wph: 0, corpseT: 0,
        skin: SKIN[(idx * 7 + 3) % SKIN.length], hood: HOOD[(idx * 5 + 1) % HOOD.length], suit: SUIT[(idx * 3 + 2) % SUIT.length], tx: 0, ty: 0, tz: 0, ai: bot ? { mode: 'idle', wp: 0, route: null, tgt: null, react: 0, seen: -99, lx: 0, lz: 0, err: [0, 0], burst: 0, pause: 0, stuck: 0, ox: 0, oz: 0, jit: 0, ja: 0, think: 0, nadeT: 3, look: 0, hold: null, heard: null } : null };
    }
    const curW = e => { if (e.cur === 4) return null; if (e.cur === 5) return null; const s = e.inv[e.cur]; return s ? s.w : 'knife'; };
    const curSlot = e => e.inv[e.cur];
    const nadeCount = e => e.inv.n.he + e.inv.n.fl + e.inv.n.sm;
    function selectSlot(e, s) {
      if (s === 4) { if (!nadeCount(e)) return false; if (e.cur === 4) { const order = ['he', 'fl', 'sm'], i = order.indexOf(e.nsel); for (let k = 1; k <= 3; k++) { const n = order[(i + k) % 3]; if (e.inv.n[n] > 0) { e.nsel = n; break; } } } else if (!e.inv.n[e.nsel]) e.nsel = ['he', 'fl', 'sm'].find(n => e.inv.n[n] > 0); }
      else if (s === 5) { if (!e.bomb) return false; }
      else if (!e.inv[s]) return false;
      if (e.cur !== s) { e.prevS = e.cur; e.cur = s; e.dep = .45; e.rl = 0; e.scoped = 0; e.sf = 0; if (e === me) sfx(420, .03, .02, 'square'); }
      return true;
    }
    const bestSlot = e => e.inv[1] ? 1 : e.inv[2] ? 2 : 3;
    const cycleSlot = (e, d) => { const order = [1, 2, 3, 4, 5]; let i = order.indexOf(e.cur); for (let k = 0; k < 5; k++) { i = (i + d + 5) % 5; if (selectSlot(e, order[i])) return; } };

    /* ---------- sound ---------- */
    const lis = () => { const c = camState || {}; return c.e || [24, 1.6, 24]; };
    function snd(kind, x, y, z, local) {
      try {
        if (!soundOn) return; unlockAudio(); if (!ac || !ensureBus()) return;
        const L = lis(), d = x == null ? 0 : Math.hypot(x - L[0], y - L[1], z - L[2]), v = local ? 1 : clamp(1.1 - d / 40, 0, 1); if (v <= .02) return;
        const mf = local ? 1 : clamp(1 - d / 60, .25, 1);
        if (kind === 0) { NOISE(.09, .14 * v, 3600 * mf); SFX(230, .05, .03 * v, 'square'); }
        else if (kind === 1) { NOISE(.15, .22 * v, 2400 * mf); NOISE(.05, .12 * v, 6000 * mf, 'highpass'); SFX(120, .09, .05 * v, 'sawtooth'); }
        else if (kind === 2) { NOISE(.2, .26 * v, 1800 * mf); SFX(90, .14, .07 * v, 'sawtooth'); }
        else if (kind === 3) { NOISE(.45, .32 * v, 1300 * mf); SFX(55, .3, .1 * v, 'sawtooth'); }
        else if (kind === 'knife') NOISE(.07, .06 * v, 5000, 'highpass');
        else if (kind === 'step') NOISE(.035, .035 * v, 700);
        else if (kind === 'hs') { SFX(2600, .05, .045 * v, 'triangle'); NOISE(.03, .05 * v, 7000, 'highpass'); }
        else if (kind === 'hit') NOISE(.04, .06 * v, 1200);
        else if (kind === 'boom') { NOISE(1.1, .55 * v, 380); SFX(48, .7, .18 * v, 'sawtooth'); }
        else if (kind === 'flash') { NOISE(.25, .3 * v, 3000); SFX(1400, .12, .05 * v, 'square'); }
        else if (kind === 'smoke') NOISE(1.4, .12 * v, 900, 'bandpass');
        else if (kind === 'beep') SFX(2150, .07, .05 * v, 'square');
        else if (kind === 'click') SFX(900, .02, .03, 'square');
        else if (kind === 'rl') { SFX(500, .03, .03, 'square'); setTimeout(() => { try { SFX(700, .03, .03, 'square'); } catch (_) {} }, 160); }
        else if (kind === 'bounce') SFX(380 + Math.random() * 80, .04, .03 * v, 'triangle');
        else if (kind === 'plant') { [0, 120, 240].forEach(t => setTimeout(() => { try { SFX(1500, .04, .04, 'square'); } catch (_) {} }, t)); }
        else if (kind === 'buy') SFX(760, .05, .04, 'triangle');
        else if (kind === 'dink') SFX(1900, .05, .05 * v, 'triangle');
      } catch (_) {}
    }

    /* ---------- events (visuals + messages; host relays them to clients) ---------- */
    const emit = ev => { vis(ev); if (MP.role === 'host') MP.ev.push(ev); };
    const sayC = (s, col, t) => { center = { s, col: col || '#fff', t: t || 3 }; };
    const radio = (who, s, side) => { if (side && me && side !== me.side) return; chat.push({ s: (who ? who + ' (RADIO): ' : '') + s, side, t: 7 }); if (chat.length > 5) chat.shift(); };
    function vis(ev) {
      const t = ev.t;
      if (t === 'sh') { const e = byId(ev.id); if (e && e === me && ev.rem) return; const W = WEP[ev.w] || {};
        if (e && e !== me) e.muz = .06; fx.push({ k: 'tr', a: ev.o, b: ev.h, t: .07 });
        if (ev.hw) { fx.push({ k: 'sp', x: ev.h[0], y: ev.h[1], z: ev.h[2], t: .35, n: ev.n }); if (ev.n) addDecal(ev.h, ev.n); }
        snd(ev.w === 'knife' ? 'knife' : W.snd, ev.o[0], ev.o[1], ev.o[2], e === me); }
      else if (t === 'dm') { fx.push({ k: 'bl', x: ev.p[0], y: ev.p[1], z: ev.p[2], t: .4 }); if (ev.hs) snd(ev.helm ? 'dink' : 'hs', ev.p[0], ev.p[1], ev.p[2]); else snd('hit', ev.p[0], ev.p[1], ev.p[2]);
        if (me && ev.v === me.id) { hurtA = Math.min(1, hurtA + .55); const a = byId(ev.a); if (a) hurtDir = Math.atan2(a.x - me.x, -(a.z - me.z)); me.pp += .03; me.py += rnd(-.02, .02); } }
      else if (t === 'k') { feed.push({ k: ev.k, v: ev.v, w: ev.w, hs: ev.hs, t: 6 }); if (feed.length > 5) feed.shift(); const v = byId(ev.v); if (v) { v.alive = false; v.corpseT = 0; v.hp = 0; }
        if (me && ev.v === me.id) { deathT = 0; killer = ev.k; buyOpen = false; specI = 0; } }
      else if (t === 'c') sayC(ev.s, ev.col, ev.d);
      else if (t === 'r') radio(ev.n, ev.s, ev.sd);
      else if (t === 'bx') { fx.push({ k: 'ex', x: ev.p[0], y: ev.p[1], z: ev.p[2], t: .8, big: ev.big }); snd('boom', ev.p[0], ev.p[1], ev.p[2]); if (me) { const d = Math.hypot(me.x - ev.p[0], me.z - ev.p[2]); camShake = Math.max(camShake, clamp(1 - d / (ev.big ? 30 : 16), 0, 1)); } nades = nades.filter(n => n.id !== ev.id); }
      else if (t === 'fl') { snd('flash', ev.p[0], ev.p[1], ev.p[2]); fx.push({ k: 'fl', x: ev.p[0], y: ev.p[1], z: ev.p[2], t: .25 }); nades = nades.filter(n => n.id !== ev.id); if (me && me.alive) { const b = blindAmt(me, ev.p); if (b > 0) me.blind = Math.max(me.blind, b); } }
      else if (t === 'sm') { snd('smoke', ev.p[0], ev.p[1], ev.p[2]); if (!isAuth()) smokes.push(mkSmoke(ev.p)); nades = nades.filter(n => n.id !== ev.id); }
      else if (t === 'nd') { if (!isAuth()) nades.push({ id: ev.id, ty: ev.ty, x: ev.o[0], y: ev.o[1], z: ev.o[2], vx: ev.v[0], vy: ev.v[1], vz: ev.v[2], t: 0, own: ev.own, ghost: true }); }
      else if (t === 'it') { if (!isAuth()) items = ev.l.map(a => ({ id: a[0], w: a[1], x: a[2], y: a[3], z: a[4], r: a[5] })); }
      else if (t === 'pl') { snd('plant', ev.p[0], ev.p[1], ev.p[2]); sayC('Bomb planted at ' + ev.s + '!', '#ff6a4a', 3); }
      else if (t === 'snd') snd(ev.s, ev.p ? ev.p[0] : null, ev.p ? ev.p[1] : 0, ev.p ? ev.p[2] : 0);
      else if (t === 'mny') { if (me && ev.id === me.id) moneyFx.push({ v: ev.v, t: 2 }); }
    }
    const addDecal = (p, n) => { decals.push({ p, n }); if (decals.length > 70) decals.shift(); };
    const blindAmt = (e, p) => { const eye = [e.x, e.y + eyeH(e), e.z], dx = p[0] - eye[0], dy = p[1] - eye[1], dz = p[2] - eye[2], L = Math.hypot(dx, dy, dz); if (L > 28 || !losClear(eye, p)) return 0; const f = dirOf(e.yaw, e.pitch), dt = (f[0] * dx + f[1] * dy + f[2] * dz) / (L || 1); return clamp((dt > .5 ? 3.6 : dt > 0 ? 2.2 : .9) * (1 - L / 32), 0, 3.6); };

    /* ---------- round flow (solo + host) ---------- */
    function buildMatch(list) {
      ents = list.map((a, i) => mkEnt(a[0], a[1], a[2], !!a[3], i));
      SC = [0, 0]; GSIDE = ['T', 'C']; lossS = [0, 0]; round = 0; matchOver = null; feed = []; chat = []; items = []; nades = []; smokes = []; decals = []; fx = [];
      ents.forEach(e => { e.side = GSIDE[e.grp]; e.inv[2] = defPistol(e.side); e.money = 800; });
      me = byId(MP.me);
    }
    function startSolo() {
      MP.reset(); const list = [['me', 'You', wantSide === 'T' ? 0 : 1, 0]], nm = shuf(BOTN.slice());
      let k = 0; for (let g = 0; g < 2; g++) { const have = list.filter(a => a[2] === g).length; for (let i = have; i < 5; i++) list.push(['b' + k, nm[k++], g, 1]); }
      buildMatch(list); G.state = 'run'; newRound(); JING('start');
    }
    function newRound() {
      round++; ph = 'freeze'; pt = FREEZE; rt = ROUND_T; liveT = 0; nades = []; smokes = []; items = []; fx = []; intel = { t: -99 };
      bomb = { st: 'carried', c: null, x: 0, y: 0, z: 0, t: BOMB_T, prog: 0, site: 0, beep: 0 };
      const sp = { T: shuf(SPAWN.T.slice()), C: shuf(SPAWN.C.slice()) };
      const pos = [];
      ents.forEach(e => {
        if (!e.alive) { e.inv = { 1: null, 2: defPistol(e.side), 3: { w: 'knife' }, n: { he: 0, fl: 0, sm: 0 } }; e.ar = 0; e.helm = false; e.kit = false; e.cur = 2; }
        else { if (e.inv[1]) e.cur = 1; else e.cur = 2; }
        e.alive = true; e.hp = 100; e.bomb = false; e.planting = 0; e.defusing = 0; e.blind = 0; e.scoped = 0; e.rl = 0; e.dep = 0; e.sf = 0; e.pp = 0; e.py = 0; e.useHeld = false; e.corpseT = 0;
        const s = sp[e.side].shift() || [24, 24]; e.x = s[0] + rnd(-.2, .2); e.z = s[1] + rnd(-.2, .2); e.y = 0; e.vx = e.vz = e.vy = 0; e.yaw = e.side === 'T' ? Math.atan2(24 - e.x, -(37 - e.z)) : Math.atan2(23.5 - e.x, -(12 - e.z)); e.pitch = 0; e.tx = e.x; e.ty = 0; e.tz = e.z;
        if (e.ai) Object.assign(e.ai, { mode: 'idle', wp: 0, route: null, tgt: null, react: 0, seen: -99, burst: 0, pause: 0, stuck: 0, jit: 0, hold: null, heard: null, nadeT: rnd(4, 9), think: 0 });
        pos.push([e.id, +e.x.toFixed(2), +e.z.toFixed(2), +e.yaw.toFixed(3)]);
      });
      const ts = ents.filter(e => e.side === 'T'), carrier = ts.find(e => e.bot && R() < .65) || pickR(ts); if (carrier) { carrier.bomb = true; bomb.c = carrier.id; }
      plan = planRound();
      ents.forEach(e => { if (e.bot) botBuy(e); });
      if (MP.role === 'host') { MP.ev.push({ t: 'sp', r: round, l: pos }); ents.forEach(e => { if (!e.bot && e.id !== 'h') sendInv(e); }); }
      if (me && me.alive) { buyOpen = false; }
      emit({ t: 'it', l: [] });
      if (round === 1) emit({ t: 'c', s: 'Round 1. ' + (me ? (me.side === 'T' ? 'Plant the bomb on A or B.' : 'Defend sites A and B.') : ''), col: '#fff', d: 3.5 });
    }
    function endRound(win, why) {
      if (ph === 'post' || ph === 'over') return;
      ph = 'post'; pt = 5.5;
      const wg = GSIDE[0] === win ? 0 : 1, lg = 1 - wg; SC[wg]++; lossS[wg] = 0; lossS[lg] = Math.min(4, lossS[lg] + 1);
      const winCash = why === 'bomb' || why === 'defuse' ? 3500 : 3250, lose = 1400 + 500 * (lossS[lg] - 1);
      ents.forEach(e => { const g = e.grp === wg ? winCash : lose + (e.side === 'T' && bomb.st !== 'carried' && bomb.st !== 'dropped' ? 800 : 0); giveCash(e, g); });
      emit({ t: 'c', s: TEAMN[win] + ' WIN', col: TCOL[win], d: 5 });
      emit({ t: 'r', n: '', s: { elim: TEAMN[win === 'T' ? 'C' : 'T'] + ' eliminated.', bomb: 'The bomb went off.', defuse: 'The bomb has been defused.', time: 'Time ran out. Target saved.' }[why] || '', sd: win });
      emit({ t: 'snd', s: me && me.side === win ? 'buy' : 'click' });
      try { if (me) JING(me.side === win ? 'win' : 'over'); } catch (_) {}
      if (SC[0] >= WIN_AT || SC[1] >= WIN_AT) { pt = 6; matchOver = { w: SC[0] >= WIN_AT ? 0 : 1 }; }
    }
    function giveCash(e, v) { const o = e.money; e.money = clamp(e.money + v, 0, 16000); if (e.money !== o) emit({ t: 'mny', id: e.id, v: e.money - o }); }
    function halftime() {
      GSIDE = [GSIDE[1], GSIDE[0]]; lossS = [0, 0];
      ents.forEach(e => { e.side = GSIDE[e.grp]; e.money = 800; e.alive = false; e.ar = 0; e.helm = false; e.kit = false; });
      emit({ t: 'c', s: 'Halftime. Switching sides', col: '#fff', d: 4 }); emit({ t: 'r', n: '', s: 'Teams switched sides.', sd: '' });
    }
    function simRound(dt) {
      if (ph === 'freeze') { pt -= dt; if (pt <= 0) { ph = 'live'; liveT = 0; const tb = ents.filter(e => e.bot && e.side === 'T' && e.alive); emit({ t: 'r', n: tb.length ? pickR(tb).name : '', s: pickR(['Go go go!', 'Let\'s move.', 'Stick together.', 'Rush it!']), sd: 'T' }); } return; }
      if (ph === 'post') { pt -= dt; if (pt <= 0) { if (matchOver) { ph = 'over'; center = null; return; } if (SC[0] + SC[1] === HALF_AT) halftime(); newRound(); } return; }
      if (ph !== 'live') return;
      liveT += dt; if (bomb.st !== 'planted') { rt -= dt; if (rt <= 0) { endRound('C', 'time'); return; } }
      const aT = ents.some(e => e.alive && e.side === 'T'), aC = ents.some(e => e.alive && e.side === 'C');
      if (!aC) { endRound('T', 'elim'); return; }
      if (!aT && bomb.st !== 'planted') { endRound('C', 'elim'); return; }
      /* bomb */
      if (bomb.st === 'planted') {
        bomb.t -= dt; bomb.beep -= dt; if (bomb.beep <= 0) { bomb.beep = clamp(bomb.t / BOMB_T, .08, 1) * 1.1; emit({ t: 'snd', s: 'beep', p: [bomb.x, bomb.y + .2, bomb.z] }); }
        if (bomb.t <= 0) { bomb.st = 'exploded'; emit({ t: 'bx', p: [bomb.x, bomb.y + .5, bomb.z], big: 1 }); ents.forEach(e => { if (!e.alive) return; const d = Math.hypot(e.x - bomb.x, e.z - bomb.z); if (d < 16) hurt(e, null, d < 6 ? 500 : 500 * (1 - (d - 6) / 10) * .45, 'bomb', 'body', null); }); endRound('T', 'bomb'); return; }
      }
      let anyP = 0;
      ents.forEach(e => {
        if (!e.alive) { e.planting = 0; e.defusing = 0; return; }
        const use = e.useHeld;
        if (e.side === 'T' && e.bomb && bomb.st === 'carried' && use && e.onG && siteAt(e.x, e.z)) { e.planting += dt; anyP = e.planting / PLANT_T; if (e.planting >= PLANT_T) plantBomb(e); } else e.planting = 0;
        if (e.side === 'C' && bomb.st === 'planted' && use && Math.hypot(e.x - bomb.x, e.z - bomb.z) < 1.7 && Math.abs(e.y - bomb.y) < 1.3) { const need = e.kit ? 5 : 10; if (!e.defusing) emit({ t: 'r', n: e.name, s: 'Defusing the bomb!', sd: 'C' }); e.defusing += dt; anyP = e.defusing / need; if (e.defusing >= need) { bomb.st = 'defused'; giveCash(e, 300); emit({ t: 'c', s: 'Bomb defused', col: TCOL.C, d: 3 }); endRound('C', 'defuse'); } } else e.defusing = 0;
      });
      bomb.prog = anyP;
      /* dropped bomb pickup */
      if (bomb.st === 'dropped') { const t = ents.find(e => e.alive && e.side === 'T' && Math.hypot(e.x - bomb.x, e.z - bomb.z) < 1.1 && Math.abs(e.y - bomb.y) < 1.5); if (t) { t.bomb = true; bomb.st = 'carried'; bomb.c = t.id; if (t === me) sayC('You picked up the bomb', '#9f9', 2); if (MP.role === 'host' && !t.bot) sendInv(t); } }
    }
    function plantBomb(e) {
      bomb.st = 'planted'; bomb.x = e.x; bomb.y = e.y; bomb.z = e.z; bomb.t = BOMB_T; bomb.site = siteAt(e.x, e.z); bomb.c = null; bomb.beep = 0; e.bomb = false; e.planting = 0; if (e.cur === 5) selectSlot(e, bestSlot(e));
      giveCash(e, 300); emit({ t: 'pl', p: [e.x, e.y, e.z], s: SITEN[bomb.site] }); if (MP.role === 'host' && !e.bot) sendInv(e);
    }
    function dropBomb(e) { if (!e.bomb) return; e.bomb = false; bomb.st = 'dropped'; bomb.c = null; bomb.x = e.x; bomb.y = e.y; bomb.z = e.z; if (e.cur === 5) selectSlot(e, bestSlot(e)); }

    /* damage: armour soaks like the classics (ratio by gun, half the saved damage comes off the armour) */
    function hurt(v, a, dmg, w, zone, p) {
      if (!v.alive || ph === 'over') return;
      if (v.ar > 0 && zone !== 'legs' && (zone !== 'head' || v.helm)) { const W = WEP[w], ratio = W && W.ap != null ? W.ap : .5; let nd = dmg * ratio, arL = (dmg - nd) * .5; if (arL > v.ar) { nd += (arL - v.ar) * 2; arL = v.ar; } v.ar = Math.max(0, v.ar - arL); dmg = nd; }
      v.hp -= dmg;
      if (p) emit({ t: 'dm', v: v.id, a: a ? a.id : '', p, hs: zone === 'head' ? 1 : 0, helm: zone === 'head' && v.helm && v.hp > 0 ? 1 : 0 });
      if (v.ai && a && a.side !== v.side && !v.ai.tgt) { v.ai.heard = { x: a.x, z: a.z, t: simT }; }
      if (v.hp <= 0) { v.hp = 0; killEnt(v, a, w, zone === 'head'); }
    }
    function killEnt(v, a, w, hs) {
      v.alive = false; v.deaths++; v.planting = v.defusing = 0;
      if (v.bomb) dropBomb(v);
      const pw = v.inv[1] || (v.inv[2] && v.inv[2].w !== 'p9' && v.inv[2].w !== 'tac45' ? v.inv[2] : null);
      if (pw) { items.push({ id: uidN++, w: pw.w, x: v.x + rnd(-.3, .3), y: v.y, z: v.z + rnd(-.3, .3), r: R() * TAU, mag: pw.mag, res: pw.res }); syncItems(); }
      if (a && a !== v) { a.kills++; if (hs) a.hs++; const W = WEP[w]; giveCash(a, w === 'he' ? 300 : W ? W.kr : 300); }
      emit({ t: 'k', k: a ? a.name : '', ks: a ? a.side : '', v: v.id, vn: v.name, w, hs: hs ? 1 : 0 });
      const mates = ents.filter(e => e.alive && e.side === v.side && e.bot);
      if (mates.length && R() < .5) { const m = pickR(mates); setTimeout(() => { if (m.alive) emit({ t: 'r', n: m.name, s: pickR(['They got ' + v.name + '.', 'Enemy down there!', 'Watch out, ' + (siteAt(v.x, v.z) ? SITEN[siteAt(v.x, v.z)] : 'mid') + '!']), sd: m.side }); }, 600); }
    }
    const syncItems = () => emit({ t: 'it', l: items.map(i => [i.id, i.w, +i.x.toFixed(2), +i.y.toFixed(2), +i.z.toFixed(2), +i.r.toFixed(2)]) });
    function canBuy(e) { return e && e.alive && (ph === 'freeze' || (ph === 'live' && liveT < BUY_T)) && zoneAt(e.x, e.z) === (e.side === 'T' ? 1 : 2); }
    function doBuy(e, k) {
      if (!canBuy(e)) return 'Not in the buy zone';
      const c = costOf(k); if (c == null) return '';
      const W = WEP[k];
      if (W && W.side && W.side !== e.side) return TEAMN[W.side === 'T' ? 'T' : 'C'] + ' only';
      if (k === 'kit' && e.side !== 'C') return 'Suits only';
      if (k === 'kit' && e.kit) return 'Already have one';
      if (k === 'vest' && e.ar >= 100) return 'Already have armour';
      if (k === 'vesth' && e.ar >= 100 && e.helm) return 'Already have armour';
      if (NADE[k] && e.inv.n[k] >= NADE[k].max) return 'Can\'t carry more';
      if (NADE[k] && nadeCount(e) >= 4) return 'Can\'t carry more';
      let price = c; if (k === 'vesth' && e.ar >= 100) price = 350;
      if (e.money < price) return 'Not enough money';
      e.money -= price;
      if (W) { const old = e.inv[W.slot]; if (old && old.w === k) { e.money += price; return 'Already have it'; } if (old && W.slot === 1) { items.push({ id: uidN++, w: old.w, x: e.x + rnd(-.4, .4), y: e.y, z: e.z + rnd(-.4, .4), r: R() * TAU, mag: old.mag, res: old.res }); syncItems(); } e.inv[W.slot] = mkW(k); if (e.cur !== 4 && e.cur !== 5) { e.cur = W.slot; e.dep = .45; } else e.cur = W.slot; }
      else if (NADE[k]) e.inv.n[k]++;
      else if (k === 'vest') e.ar = 100; else if (k === 'vesth') { e.ar = 100; e.helm = true; } else if (k === 'kit') e.kit = true;
      if (MP.role === 'host' && !e.bot && e !== me) sendInv(e);
      return 'ok';
    }
    function botBuy(e) {
      const m = () => e.money, W = e.side === 'T' ? ['kestrel', 'viper'] : ['falcon', 'lark'];
      if (e.inv[1] && e.ar < 50 && m() >= 1000) doBuy(e, 'vesth');
      if (!e.inv[1]) {
        if (m() >= 6000 && R() < .22) doBuy(e, 'longshot'); else if (m() >= WEP[W[0]].cost + 1000) doBuy(e, W[0]); else if (m() >= WEP[W[1]].cost + 650 && round > 1) doBuy(e, W[1]); else if (m() >= 1500 + 650 && round > 2 && R() < .5) doBuy(e, 'buzz');
      }
      if (e.ar < 50 && m() >= 1000 && e.inv[1]) doBuy(e, 'vesth'); else if (e.ar < 50 && m() >= 650 && (e.inv[1] || round === 1 || R() < .5)) doBuy(e, 'vest');
      if (!e.inv[1] && m() >= 700 && R() < .4 && e.inv[2].w !== 'cannon') doBuy(e, 'cannon');
      if (m() >= 300 && R() < .6) doBuy(e, 'he');
      if (e.side === 'C' && m() >= 400 && R() < .6) doBuy(e, 'kit');
      if (m() >= 200 && R() < .4) doBuy(e, 'fl');
      e.cur = bestSlot(e);
    }

    /* ---------- movement ---------- */
    function collides(x, z, y, r) { for (let cz = Math.floor(z - r); cz <= Math.floor(z + r); cz++) for (let cx = Math.floor(x - r); cx <= Math.floor(x + r); cx++) { const h = cellH(cx, cz); if (h > y + .05) return true; } return false; }
    function groundH(x, z, y, r) { let g = 0; for (let cz = Math.floor(z - r); cz <= Math.floor(z + r); cz++) for (let cx = Math.floor(x - r); cx <= Math.floor(x + r); cx++) { const h = cellH(cx, cz); if (h <= y + .06 && h > g) g = h; } return g; }
    function moveEnt(e, fx, fz, jump, dt) {
      const W = WEP[curW(e)] || { spd: 1 }; let max = 5.2 * (W.spd || 1) * (e.scoped ? .62 : 1);
      if (e.walk) max *= .52; if (e.crouch && e.onG) max *= .36;
      if (e.planting > 0 || e.defusing > 0 || (ph === 'freeze')) { fx = 0; fz = 0; jump = false; }
      const l = Math.hypot(fx, fz); if (l > 1) { fx /= l; fz /= l; }
      const sy = Math.sin(e.yaw), cy = Math.cos(e.yaw), wx = (sy * fz + cy * fx) * max, wz = (-cy * fz + sy * fx) * max;
      const k = e.onG ? Math.min(1, dt * 10) : Math.min(1, dt * 1.2);
      e.vx += (wx - e.vx) * k; e.vz += (wz - e.vz) * k;
      if (jump && e.onG && !e.crouch) { e.vy = 6.4; e.onG = false; }
      e.vy -= 18 * dt; if (e.vy < -30) e.vy = -30;
      const r = .32, nx = e.x + e.vx * dt; if (!collides(nx, e.z, e.y, r)) e.x = nx; else e.vx = 0;
      const nz = e.z + e.vz * dt; if (!collides(e.x, nz, e.y, r)) e.z = nz; else e.vz = 0;
      let ny = e.y + e.vy * dt; const gh = groundH(e.x, e.z, Math.max(e.y, ny), r);
      if (ny <= gh) { ny = gh; if (e.vy < -9 && e === me) snd('step', null, 0, 0, true); e.vy = 0; e.onG = true; } else e.onG = ny - gh < .02;
      e.y = ny;
      e.cra += ((e.crouch ? 1 : 0) - e.cra) * Math.min(1, dt * 12);
      const sp = Math.hypot(e.vx, e.vz); e.wph += sp * dt * 1.6;
      if (e.onG && sp > 3.6 && !e.walk && !e.crouch) { e.stepT -= dt * sp / 5.2; if (e.stepT <= 0) { e.stepT = .38; snd('step', e.x, e.y, e.z, e === me); if (isAuth()) ents.forEach(b => { if (b.ai && b.alive && b.side !== e.side && !b.ai.tgt && Math.hypot(b.x - e.x, b.z - e.z) < 11) b.ai.heard = { x: e.x, z: e.z, t: simT }; }); } }
    }
    function pushApart() { for (let i = 0; i < ents.length; i++) { const a = ents[i]; if (!a.alive) continue; for (let j = i + 1; j < ents.length; j++) { const b = ents[j]; if (!b.alive) continue; const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d < .62 && d > 1e-4 && Math.abs(a.y - b.y) < 1.6) { const p = (.62 - d) / 2, ux = dx / d, uz = dz / d; const mv = (e, s) => { if (MP.role === 'client' && e !== me) return; if (MP.role === 'host' && !e.bot && e !== me) return; const X = e.x + ux * p * s, Z = e.z + uz * p * s; if (!collides(X, Z, e.y, .32)) { e.x = X; e.z = Z; } }; mv(a, -1); mv(b, 1); } } } }

    /* ---------- shooting ---------- */
    function spreadOf(e, W) {
      let s = W.scope && !e.scoped ? W.unsc : W.sp; const sp = Math.hypot(e.vx, e.vz) / 5.2;
      s += (W.mv || 0) * clamp((sp - .4) / .6, 0, 1); if (!e.onG) s += W.air || 0; if (e.crouch && e.onG) s *= .75; s += Math.min(e.sf, 12) * (W.spr || 0);
      return s;
    }
    function hitTest(e, o, d, maxT) {
      const wh = rayWorld(o, d, maxT); let best = null, bt = wh.t;
      for (const v of ents) { if (v === e || !v.alive || v.side === e.side) continue; const vx = v.rx != null ? v.rx : v.x, vy = v.ry != null ? v.ry : v.y, vz = v.rz != null ? v.rz : v.z;
        const top = topOf(v), hc = vy + top + .16;
        let t = rayBox(o, d, [vx - .15, hc - .15, vz - .15], [vx + .15, hc + .15, vz + .15]); if (t >= 0 && t < bt) { bt = t; best = { v, z: 'head' }; }
        t = rayBox(o, d, [vx - .27, vy, vz - .27], [vx + .27, vy + top, vz + .27]); if (t >= 0 && t < bt - .02) { const hy = o[1] + d[1] * t - vy, rel = hy / top; bt = t; best = { v, z: rel > .62 ? 'chest' : rel > .45 ? 'stom' : 'legs' }; } }
      return { t: bt, ent: best, n: best ? null : wh.n };
    }
    const ZM = { head: 4, chest: 1, stom: 1.25, legs: .75 };
    function fire(e) {
      if (e.dep > 0 || e.rl > 0 || e.fireCD > 0 || ph === 'freeze' || ph === 'over') return false;
      if (e.cur === 5) return false;
      if (e.cur === 4) { throwNade(e); return true; }
      const w = curW(e), W = WEP[w], slot = curSlot(e), eye = [e.x, e.y + eyeH(e), e.z];
      if (W.melee) {
        e.fireCD = 1 / W.rate; e.kn = .25; const d = dirOf(e.yaw + e.py, e.pitch + e.pp); const h = hitTest(e, eye, d, 1.8);
        emit({ t: 'sh', id: e.id, w, o: eye, h: eye, hw: 0 });
        if (h.ent) { const v = h.ent.v, back = Math.abs(angD(v.yaw, Math.atan2(v.x - e.x, -(v.z - e.z)))) < .9; dealHit(e, v, w, h.ent.z, h.t, [eye[0] + d[0] * h.t, eye[1] + d[1] * h.t, eye[2] + d[2] * h.t], back ? 3 : 1); }
        return true;
      }
      if (slot.mag <= 0) { if (e === me) snd('click'); e.fireCD = .25; if (slot.res > 0) startReload(e); return false; }
      slot.mag--; e.fireCD = 1 / W.rate; e.sf++; e.sfT = .3; e.muz = .05; e.kick = 1;
      const s = spreadOf(e, W), base = dirOf(e.yaw + e.py, e.pitch + e.pp), rgt = V3n(V3x(base, [0, 1, 0])), up = V3x(rgt, base);
      const a = R() * TAU, rr = s * Math.sqrt(R()); const d = V3n([base[0] + (rgt[0] * Math.cos(a) + up[0] * Math.sin(a)) * rr, base[1] + (rgt[1] * Math.cos(a) + up[1] * Math.sin(a)) * rr, base[2] + (rgt[2] * Math.cos(a) + up[2] * Math.sin(a)) * rr]);
      const h = hitTest(e, eye, d, 120), hp = [eye[0] + d[0] * h.t, eye[1] + d[1] * h.t, eye[2] + d[2] * h.t];
      const mz = [eye[0] + base[0] * .6 + rgt[0] * .18 - up[0] * .15, eye[1] + base[1] * .6 - .15, eye[2] + base[2] * .6 + rgt[2] * .18 - up[2] * .15];
      const ev = { t: 'sh', id: e.id, w, o: mz.map(v => +v.toFixed(2)), h: hp.map(v => +v.toFixed(2)), hw: h.ent ? 0 : 1, n: h.n };
      if (MP.role === 'client' && e === me) { vis(ev); NET.send({ k: 'shot', o: ev.o, h: ev.h, w, hw: ev.hw, n: ev.n }); }
      else emit(ev);
      /* recoil: the view kicks up, then wanders sideways in a long spray */
      const kU = W.kU * (1 + Math.min(e.sf, 8) * .12) * (e.crouch ? .8 : 1); e.pp += kU; if (e.pp > .2) e.pp = .2;
      if (W.kS && e.sf > 3) { if (!e.sdir || R() < .12) e.sdir = R() < .5 ? -1 : 1; e.py += W.kS * e.sdir * (.6 + R() * .6); e.py = clamp(e.py, -.09, .09); }
      if (W.scope) { e.scoped = 0; }
      if (isAuth()) ents.forEach(b => { if (b.ai && b.alive && b.side !== e.side && Math.hypot(b.x - e.x, b.z - e.z) < 32) b.ai.heard = { x: e.x, z: e.z, t: simT }; });
      if (h.ent) dealHit(e, h.ent.v, w, h.ent.z, h.t, hp, 1);
      if (slot.mag === 0 && slot.res > 0 && e.bot) startReload(e);
      return true;
    }
    function dealHit(e, v, w, zone, dist, p, mult) {
      const W = WEP[w]; let dmg = W.dmg * (W.melee ? mult : Math.pow(W.rm || 1, dist / 10)) * (W.melee ? (zone === 'head' ? 1.4 : 1) : ZM[zone]);
      if (MP.role === 'client' && e === me) { NET.send({ k: 'hit', v: v.id, z: zone, d: +dist.toFixed(2), w, p: p.map(x => +x.toFixed(2)), m: mult }); vis({ t: 'dm', v: v.id, a: e.id, p, hs: zone === 'head' ? 1 : 0, helm: zone === 'head' && v.helm ? 1 : 0 }); return; }
      hurt(v, e, dmg, w, zone, p);
    }
    function startReload(e) { const s = curSlot(e); if (!s || !WEP[s.w] || WEP[s.w].melee || e.cur > 3) return; const W = WEP[s.w]; if (s.mag >= W.mag || s.res <= 0 || e.rl > 0) return; e.rl = W.rt; e.scoped = 0; if (e === me) snd('rl'); }
    function tickWeapon(e, dt) {
      e.fireCD = Math.max(0, e.fireCD - dt); e.dep = Math.max(0, e.dep - dt); e.muz = Math.max(0, (e.muz || 0) - dt); e.kn = Math.max(0, (e.kn || 0) - dt); e.kick = Math.max(0, (e.kick || 0) - dt * 9);
      e.sfT -= dt; if (e.sfT <= 0) e.sf = 0;
      const rec = e.sf > 0 ? 2.2 : 7; e.pp *= Math.exp(-dt * rec); e.py *= Math.exp(-dt * rec);
      if (e.rl > 0) { e.rl -= dt; if (e.rl <= 0) { e.rl = 0; const s = curSlot(e); if (s && WEP[s.w]) { const W = WEP[s.w], take = Math.min(W.mag - s.mag, s.res); s.mag += take; s.res -= take; } } }
      e.blind = Math.max(0, e.blind - dt);
    }
    /* grenades */
    let nadeId = 1;
    function throwNade(e) {
      const ty = e.nsel; if (!e.inv.n[ty]) { selectSlot(e, bestSlot(e)); return; }
      e.inv.n[ty]--; e.fireCD = .8; e.kn = .35;
      const d = dirOf(e.yaw, e.pitch + .12), sp = 14, o = [e.x + d[0] * .4, e.y + eyeH(e) - .1, e.z + d[2] * .4], v = [d[0] * sp + e.vx * .5, d[1] * sp + 1.5, d[2] * sp + e.vz * .5];
      if (MP.role === 'client' && e === me) NET.send({ k: 'nade', ty, o, v });
      else spawnNade(e, ty, o, v);
      if (!e.inv.n[ty]) { if (nadeCount(e)) selectSlot(e, 4); else { e.cur = bestSlot(e); e.dep = .4; } }
      if (e.bot || e === me || MP.role === 'host') emit({ t: 'r', n: e.name, s: ty === 'he' ? 'Fire in the hole!' : ty === 'fl' ? 'Flashbang out!' : 'Smoke out!', sd: e.side });
    }
    function spawnNade(e, ty, o, v) { const n = { id: nadeId++, ty, x: o[0], y: o[1], z: o[2], vx: v[0], vy: v[1], vz: v[2], t: 0, own: e.id }; nades.push(n); if (MP.role === 'host') MP.ev.push({ t: 'nd', id: n.id, ty, o: o.map(x => +x.toFixed(2)), v: v.map(x => +x.toFixed(2)), own: e.id }); }
    const mkSmoke = p => { const puffs = []; for (let i = 0; i < 26; i++) { const a = R() * TAU, r = Math.sqrt(R()) * 2.6, y = R() * 2.2; puffs.push([Math.cos(a) * r, y, Math.sin(a) * r, .9 + R() * .6, R() * TAU]); } return { x: p[0], y: p[1] + 1, z: p[2], r: 3.2, age: 0, life: 16, puffs }; };
    function tickNades(dt) {
      for (const n of nades) {
        n.t += dt; const steps = 3;
        for (let s = 0; s < steps; s++) { const h = dt / steps; n.vy -= 16 * h;
          const nx = n.x + n.vx * h; if (cellH(Math.floor(nx), Math.floor(n.z)) > n.y) { n.vx *= -.45; n.vz *= .8; snd('bounce', n.x, n.y, n.z); } else n.x = nx;
          const nz = n.z + n.vz * h; if (cellH(Math.floor(n.x), Math.floor(nz)) > n.y) { n.vz *= -.45; n.vx *= .8; snd('bounce', n.x, n.y, n.z); } else n.z = nz;
          const ny = n.y + n.vy * h, gh = Math.max(0, cellH(Math.floor(n.x), Math.floor(n.z)) > 50 ? 0 : cellH(Math.floor(n.x), Math.floor(n.z)));
          if (ny <= gh + .06) { n.y = gh + .06; if (n.vy < -2) snd('bounce', n.x, n.y, n.z); n.vy = Math.abs(n.vy) > 2 ? -n.vy * .35 : 0; n.vx *= .7; n.vz *= .7; n.rest = (n.rest || 0) + h; } else n.y = ny; }
        if (!isAuth() || n.ghost) continue;
        const go = n.ty === 'sm' ? (n.t > 1.4 && Math.hypot(n.vx, n.vz) < 1.5) || n.t > 3 : n.t > 1.6;
        if (!go) continue; n.done = true; const p = [n.x, n.y, n.z];
        if (n.ty === 'he') { emit({ t: 'bx', id: n.id, p }); const own = byId(n.own); ents.forEach(e => { if (!e.alive) return; const d = Math.hypot(e.x - n.x, e.y + .9 - n.y, e.z - n.z); if (d > 7 || !losClear(p, [e.x, e.y + 1, e.z])) return; if (own && own.side === e.side && own !== e) return; hurt(e, own && own !== e ? own : null, 98 * Math.pow(1 - d / 7, 1.4), 'he', 'chest', [e.x, e.y + 1, e.z]); }); }
        else if (n.ty === 'fl') { emit({ t: 'fl', id: n.id, p }); ents.forEach(e => { if (e.alive && e !== me && (e.bot || MP.role === 'solo')) { const b = blindAmt(e, p); if (b > 0) e.blind = Math.max(e.blind, b); } }); }
        else { smokes.push(mkSmoke(p)); emit({ t: 'sm', id: n.id, p }); }
      }
      nades = nades.filter(n => !n.done && n.t < 6);
      for (const s of smokes) { s.age += dt; s.life -= dt; } smokes = smokes.filter(s => s.life > 0);
    }
    function tryPickup(e, force) {
      if (!e.alive) return;
      let best = null, bd = 1.3; for (const it of items) { const d = Math.hypot(it.x - e.x, it.z - e.z); if (d < bd && Math.abs(it.y - e.y) < 1.4) { bd = d; best = it; } }
      if (!best) return; const W = WEP[best.w]; if (!W) return; const have = e.inv[W.slot];
      if (have && !force) return;
      if (have) items.push({ id: uidN++, w: have.w, x: e.x, y: e.y, z: e.z, r: R() * TAU, mag: have.mag, res: have.res });
      e.inv[W.slot] = { w: best.w, mag: best.mag, res: best.res, u: uidN++ }; items = items.filter(i => i !== best); e.cur = W.slot; e.dep = .5;
      syncItems(); if (MP.role === 'host' && !e.bot && e !== me) sendInv(e); if (e === me) snd('buy');
    }
    function dropCur(e) {
      if (!e.alive) return;
      if (e.cur === 5 && e.bomb) { dropBomb(e); bomb.x += Math.sin(e.yaw) * .9; bomb.z -= Math.cos(e.yaw) * .9; if (collides(bomb.x, bomb.z, 0, .1)) { bomb.x = e.x; bomb.z = e.z; } return; }
      if (e.cur !== 1 && e.cur !== 2) return; const s = e.inv[e.cur]; if (!s) return;
      const X = e.x + Math.sin(e.yaw) * 1.2, Z = e.z - Math.cos(e.yaw) * 1.2, ok = !collides(X, Z, e.y, .1);
      items.push({ id: uidN++, w: s.w, x: ok ? X : e.x, y: e.y, z: ok ? Z : e.z, r: e.yaw, mag: s.mag, res: s.res, nop: e.id, nopT: 1 }); e.inv[e.cur] = null; e.cur = bestSlot(e); e.dep = .4; syncItems();
    }

    /* ---------- bots ---------- */
    const ROUTES = { A_long: [[36, 40], [42, 35], [42, 24], [42, 17], [40, 10]], A_short: [[24, 33], [28, 24], [32, 19], [33, 13], [39, 11]], B_tun: [[12, 41], [9, 34], [9, 25], [8, 19], [7, 15], [9, 10]], B_mid: [[24, 34], [15, 31], [9, 28], [8, 20], [7, 15], [8, 9]] };
    const HOLDS = { A: [[38.5, 9.5, 42, 18], [36.5, 12.5, 32, 21], [42.5, 5.5, 42, 15], [36.5, 4.5, 33, 13]], B: [[9.5, 8.5, 7.5, 16], [12.5, 6.5, 8, 15], [4.5, 9.5, 8, 17], [10.5, 12.5, 7, 17]], M: [[23.5, 11.5, 23.5, 26], [21.5, 13.5, 23.5, 24]] };
    function planRound() {
      const p = pickR(['A_long', 'A_short', 'B_tun', 'B_mid', 'splitA', 'splitB', 'A_long', 'B_tun']);
      const site = p === 'splitA' || p[0] === 'A' ? 1 : 2;
      const Ts = ents.filter(e => e.bot && e.side === 'T'), Cs = ents.filter(e => e.bot && e.side === 'C');
      Ts.forEach((e, i) => { let r = p; if (p === 'splitA') r = i % 2 ? 'A_long' : 'A_short'; else if (p === 'splitB') r = i % 2 ? 'B_tun' : 'B_mid'; e.ai.route = ROUTES[r].map(q => [q[0] + .5 + rnd(-.6, .6), q[1] + .5 + rnd(-.6, .6)]); e.ai.mode = 'route'; e.ai.wp = 0; e.ai.delay = rnd(0, 1.6); });
      const slots = shuf(['A', 'A', 'B', 'B', 'M']); const used = { A: 0, B: 0, M: 0 };
      Cs.forEach((e, i) => { const s = slots[i % 5], H = HOLDS[s][used[s]++ % HOLDS[s].length]; e.ai.hold = { x: H[0], z: H[1], wx: H[2], wz: H[3], site: s }; e.ai.mode = 'hold'; e.ai.delay = rnd(0, .8); });
      return { p, site };
    }
    function botSees(b, v) {
      const D = DIFF[diff], eye = [b.x, b.y + eyeH(b), b.z], dx = v.x - b.x, dz = v.z - b.z, d = Math.hypot(dx, dz);
      if (d > D.see) return false; const f = dirOf(b.yaw, 0), dot = (f[0] * dx + f[2] * dz) / (d || 1);
      if (d > 2.5 && dot < .35) return false;
      const top = topOf(v); return losClear(eye, [v.x, v.y + top + .12, v.z]) || losClear(eye, [v.x, v.y + top * .6, v.z]);
    }
    function aimTo(e, yaw, pitch, dt, rate) { const dy = angD(e.yaw, yaw), dp = pitch - e.pitch, s = rate * dt; e.yaw += clamp(dy * Math.min(1, dt * 9), -s, s); e.pitch += clamp(dp * Math.min(1, dt * 9), -s, s); e.pitch = clamp(e.pitch, -1.4, 1.4); }
    function botThink(e, dt) {
      const A = e.ai, D = DIFF[diff]; let fx = 0, fz = 0, walk = false, wantFire = false, crouch = false; e.useHeld = false;
      if (ph === 'freeze') { moveEnt(e, 0, 0, false, dt); return; }
      if (A.delay > 0) { A.delay -= dt; }
      /* perception */
      A.think -= dt;
      if (A.think <= 0) { A.think = .1 + R() * .06;
        let best = null, bd = 1e9; if (e.blind < .6) for (const v of ents) { if (!v.alive || v.side === e.side) continue; if (!botSees(e, v)) continue; const d = Math.hypot(v.x - e.x, v.z - e.z); if (d < bd) { bd = d; best = v; } }
        if (best) { if (A.tgt !== best) { A.tgt = best; A.react = rnd(D.react[0], D.react[1]) * (A.seen > simT - 1.2 ? .5 : 1); const em = D.err * (bd > 25 ? 1.3 : 1); A.err = [rnd(-em, em), rnd(-em, em) * .6]; A.head = R() < D.hs; if (e.side === 'C') intel = { x: best.x, z: best.z, t: simT }; if (R() < .3 && simT - (spotT[e.side] || -9) > 4) { spotT[e.side] = simT; emit({ t: 'r', n: e.name, s: 'Enemy spotted!', sd: e.side }); } } A.seen = simT; A.lx = best.x; A.lz = best.z; }
        else if (A.tgt && simT - A.seen > .25) A.tgt = null; }
      const T = A.tgt && A.tgt.alive ? A.tgt : null; if (A.tgt && !A.tgt.alive) A.tgt = null;
      const w = curW(e), W = WEP[w] || WEP.knife, s = curSlot(e);
      if (T) {
        A.react -= dt; A.err[0] *= Math.exp(-dt * D.dec); A.err[1] *= Math.exp(-dt * D.dec);
        const top = topOf(T), ty = T.y + (A.head ? top + .16 : top * .7), eye = e.y + eyeH(e), dx = T.x - e.x, dz = T.z - e.z, dd = Math.hypot(dx, dz);
        const yaw = Math.atan2(dx, -dz) + A.err[0], pitch = Math.atan2(ty - eye, dd) + A.err[1] - e.pp * D.comp;
        aimTo(e, yaw, pitch, dt, D.turn * (e.blind > 0 ? .2 : 1));
        if (W.scope && !e.scoped && e.dep <= 0 && e.rl <= 0) e.scoped = 1;
        const off = Math.abs(angD(e.yaw + e.py, Math.atan2(dx, -dz))), tol = Math.atan2(.32, dd) + .02;
        if (A.react <= 0 && off < tol * 1.6 && e.blind < .5) {
          if (A.pause > 0) A.pause -= dt; else { wantFire = true; if (e.sf >= A.burst && A.burst > 0) { A.pause = dd > 18 ? rnd(.25, .5) : rnd(.08, .2); A.burst = 0; } if (A.burst === 0) A.burst = W.scope ? 1 : W.auto ? (dd > 22 ? 1 + Math.floor(R() * 2) : dd > 12 ? 3 + Math.floor(R() * 3) : 8 + Math.floor(R() * 8)) : 1; }
        }
        if (W.auto || W.scope) { if (dd < 6 && diff > 0) { A.ja -= dt; if (A.ja <= 0) { A.ja = rnd(.3, .7); A.jit = R() < .5 ? -1 : 1; } fx = A.jit * .6; } }
        else { A.ja -= dt; if (A.ja <= 0) { A.ja = rnd(.25, .6); A.jit = R() < .5 ? -1 : 1; } fx = A.jit; }
        if (s && s.mag === 0 && s.res === 0 && e.inv[2] && e.cur === 1) selectSlot(e, 2);
        if (A.nadeT > 0) A.nadeT -= dt;
        if (e.inv.n.he > 0 && A.nadeT <= 0 && dd > 8 && dd < 22 && R() < dt * .5) { A.nadeT = 8; const pv = Math.asin(clamp(16 * dd / (14 * 14), 0, 1)) / 2; e.cur = 4; e.nsel = 'he'; e.yaw = Math.atan2(dx, -dz); e.pitch = pv - .12; e.dep = 0; e.fireCD = 0; throwNade(e); }
        if (e.cur === 4 && e.inv.n.he === 0) selectSlot(e, bestSlot(e));
        if (e.crouch !== (dd > 20 && W.auto && diff > 0 && R() < .02 ? !e.crouch : e.crouch)) e.crouch = !e.crouch;
      } else {
        e.crouch = false; if (e.scoped && R() < dt * .5) e.scoped = 0;
        if (s && WEP[s.w] && !WEP[s.w].melee && s.mag < WEP[s.w].mag * .5 && s.res > 0 && e.rl <= 0) startReload(e);
        if (e.cur > 3 || (e.cur === 3 && bestSlot(e) !== 3)) selectSlot(e, bestSlot(e));
        let goal = null, stopAt = .7, face = null;
        const heard = A.heard && simT - A.heard.t < 3.5 ? A.heard : null;
        if (e.side === 'T') {
          if (bomb.st === 'dropped' && ents.filter(o => o.alive && o.side === 'T' && o.bot).sort((a, b) => Math.hypot(a.x - bomb.x, a.z - bomb.z) - Math.hypot(b.x - bomb.x, b.z - bomb.z))[0] === e) { goal = [bomb.x, bomb.z]; stopAt = .1; }
          else if (bomb.st === 'planted') { if (!A.post || A.postFor !== round) { const sc = SITEC[bomb.site], ex = bomb.site === 1 ? [[33, 5], [33, 13], [42, 16]] : [[15, 5], [8, 16]]; let px, pz, k = 0; do { px = bomb.x + rnd(-6, 6); pz = bomb.z + rnd(-6, 6); k++; } while (k < 20 && !walkAt(Math.floor(px), Math.floor(pz))); if (!walkAt(Math.floor(px), Math.floor(pz))) { px = sc[0]; pz = sc[1]; } A.post = { x: px, z: pz, w: pickR(ex) }; A.postFor = round; } goal = [A.post.x, A.post.z]; face = A.post.w; }
          else if (A.route) {
            if (A.delay > 0) goal = null; else {
              const wp = A.route[Math.min(A.wp, A.route.length - 1)]; goal = wp; if (Math.hypot(wp[0] - e.x, wp[1] - e.z) < 1.4 && A.wp < A.route.length - 1) A.wp++;
              const last = A.wp >= A.route.length - 1; if (A.wp > 1 && !last) walk = R() < .0;
              if (e.bomb && siteAt(e.x, e.z) && bomb.st === 'carried') { goal = null; e.useHeld = true; }
              else if (last && !e.bomb && Math.hypot(wp[0] - e.x, wp[1] - e.z) < 2.2) { goal = null; face = pickR([[33, 5], [33, 13], [15, 5], [8, 16]]); }
            }
          }
          if (heard && !e.bomb && bomb.st !== 'planted') { face = [heard.x, heard.z]; }
        } else {
          if (bomb.st === 'planted') {
            const cs = ents.filter(o => o.alive && o.side === 'C' && o.bot).sort((a, b) => Math.hypot(a.x - bomb.x, a.z - bomb.z) - Math.hypot(b.x - bomb.x, b.z - bomb.z));
            if (cs[0] === e || cs.length === 1) { goal = [bomb.x, bomb.z]; stopAt = .5; if (Math.hypot(bomb.x - e.x, bomb.z - e.z) < 1.4) { goal = null; e.useHeld = true; e.crouch = true; } }
            else { goal = [bomb.x + Math.sin(e.idx * 2.1) * 4, bomb.z + Math.cos(e.idx * 2.1) * 4]; if (!walkAt(Math.floor(goal[0]), Math.floor(goal[1]))) goal = [bomb.x, bomb.z]; stopAt = 1.5; face = [bomb.x + (bomb.x - e.x), bomb.z + (bomb.z - e.z)]; }
          } else if (A.hold) {
            if (intel.t > simT - 4 && A.rotFor !== intel.t) { A.rotFor = intel.t; const st = intel.x > 30 ? 'A' : intel.x < 18 ? 'B' : 'M'; if (st !== A.hold.site && st !== 'M' && R() < .45) { const H = pickR(HOLDS[st]); A.hold = { x: H[0] + rnd(-1, 1), z: H[1] + rnd(-1, 1), wx: H[2], wz: H[3], site: st }; if (!walkAt(Math.floor(A.hold.x), Math.floor(A.hold.z))) { A.hold.x = H[0]; A.hold.z = H[1]; } emit({ t: 'r', n: e.name, s: 'Rotating to ' + st + '.', sd: 'C' }); } }
            if (A.delay <= 0) { goal = [A.hold.x, A.hold.z]; face = [A.hold.wx, A.hold.wz]; stopAt = .5; }
          }
          if (heard) face = [heard.x, heard.z];
        }
        if (!T && A.lx && simT - A.seen < 2.5) face = [A.lx, A.lz];
        if (goal) { const d = Math.hypot(goal[0] - e.x, goal[1] - e.z); if (d > stopAt) { const F = field(goal[0], goal[1]), st = d < 1.6 && clearLine(e.x, e.z, goal[0], goal[1]) ? goal : steer(e, F); if (st) { const yaw = Math.atan2(st[0] - e.x, -(st[1] - e.z)); const lookYaw = face && d < 6 ? Math.atan2(face[0] - e.x, -(face[1] - e.z)) : yaw; aimTo(e, lookYaw, 0, dt, 5); const rel = yaw - e.yaw; fz = Math.cos(rel); fx = Math.sin(rel); } } }
        if ((!goal || Math.hypot(goal[0] - e.x, goal[1] - e.z) <= stopAt) && face) { aimTo(e, Math.atan2(face[0] - e.x, -(face[1] - e.z)) + Math.sin(simT * .7 + e.idx) * .25, 0, dt, 3); }
        /* unstick */
        const moved = Math.hypot(e.x - A.ox, e.z - A.oz); A.ox = e.x; A.oz = e.z;
        if ((fx || fz) && moved < dt * .6) { A.stuck += dt; if (A.stuck > .7) { A.stuckA = rnd(-1, 1); A.stuck = -.5; } } else if (A.stuck > 0) A.stuck = Math.max(0, A.stuck - dt);
        if (A.stuck < 0) { fx = A.stuckA; fz = .3; A.stuck = Math.min(0, A.stuck + dt); }
      }
      e.walk = walk; moveEnt(e, fx, fz, false, dt);
      if (wantFire && e.blind < .5) fire(e);
    }

    /* ---------- local player ---------- */
    let lookAcc = [0, 0];
    function controlLocal(dt) {
      const e = me; if (!e || !e.alive) return;
      if (e.blind > 0 && !touchMode) {}
      const sens = (e.scoped ? .35 : 1);
      e.yaw += lookAcc[0] * sens; e.pitch = clamp(e.pitch - lookAcc[1] * sens, -1.45, 1.45); lookAcc = [0, 0];
      let fx = 0, fz = 0; if (keys.KeyW || keys.ArrowUp) fz += 1; if (keys.KeyS || keys.ArrowDown) fz -= 1; if (keys.KeyA || keys.ArrowLeft) fx -= 1; if (keys.KeyD || keys.ArrowRight) fx += 1;
      if (TS.l) { const dx = TS.l.x - TS.l.ox, dy = TS.l.y - TS.l.oy, l = Math.hypot(dx, dy), R0 = stickR(); if (l > 6) { fx = dx / Math.max(l, R0); fz = -dy / Math.max(l, R0); } e.walk = l < R0 * .55 && l > 6; } else e.walk = !!keys.ShiftLeft || !!keys.ShiftRight;
      e.crouch = !!keys.KeyC || !!TS.crouch;
      const fireHeld = (mouse.down && document.pointerLockElement === G.cv) || !!TS.fire;
      e.useHeld = !!keys.KeyE || !!TS.use;
      if (buyOpen && !canBuy(e)) buyOpen = false;
      /* light aim assist on touch while firing */
      if (touchMode && fireHeld) { let bt = null, ba = .07; const eye = [e.x, e.y + eyeH(e), e.z]; for (const v of ents) { if (!v.alive || v.side === e.side) continue; const vx = v.rx != null ? v.rx : v.x, vz = v.rz != null ? v.rz : v.z, vy = (v.ry != null ? v.ry : v.y) + topOf(v) * .8; const yw = Math.atan2(vx - e.x, -(vz - e.z)), pc = Math.atan2(vy - eye[1], Math.hypot(vx - e.x, vz - e.z)), a = Math.hypot(angD(e.yaw, yw), pc - e.pitch); if (a < ba && losClear(eye, [vx, vy, vz])) { ba = a; bt = [yw, pc]; } } if (bt) { e.yaw += angD(e.yaw, bt[0]) * Math.min(1, dt * 4); e.pitch += (bt[1] - e.pitch) * Math.min(1, dt * 3); } }
      const jump = !!keys.Space || !!TS.jumpQ; TS.jumpQ = false;
      moveEnt(e, fx, fz, jump, dt);
      if (fireHeld && !buyOpen) { const W = WEP[curW(e)]; if (W && !W.auto && !W.melee && e.cur <= 2 && !touchMode) { if (!e.semiLock) { if (fire(e)) e.semiLock = true; } } else fire(e); } else e.semiLock = false;
      if (!fireHeld) e.semiLock = false;
      if (e.cur === 2 && curSlot(e) && curSlot(e).mag === 0 && curSlot(e).res > 0 && e.rl <= 0 && e.fireCD <= 0) startReload(e);
      if (curSlot(e) && WEP[curW(e)] && !WEP[curW(e)].melee && curSlot(e).mag === 0 && curSlot(e).res > 0 && e.rl <= 0) startReload(e);
      for (const it of items) { if (it.nop === e.id) { it.nopT -= dt; if (it.nopT <= 0) it.nop = null; } }
      if (isAuth()) { if (!items.some(it => it.nop === e.id && Math.hypot(it.x - e.x, it.z - e.z) < 1.3)) tryPickup(e, false); }
      else if (MP.role === 'client') { const near = items.find(it => Math.hypot(it.x - e.x, it.z - e.z) < 1.1 && WEP[it.w] && !e.inv[WEP[it.w].slot] && it.nop !== e.id); if (near && (!e.pickT || e.pickT < simT)) { e.pickT = simT + .6; NET.send({ k: 'pick', id: near.id, f: 0 }); } }
    }
    const stickR = () => 46 * U();

    /* ---------- multiplayer ---------- */
    const flagsOf = e => (e.alive ? 1 : 0) | (e.crouch ? 2 : 0) | (e.scoped ? 4 : 0) | (e.planting > 0 ? 8 : 0) | (e.defusing > 0 ? 16 : 0) | (e.helm ? 32 : 0) | (e.kit ? 64 : 0) | (e.bomb ? 128 : 0) | (e.blind > .3 ? 256 : 0);
    const invOf = e => ({ 1: e.inv[1] ? [e.inv[1].w, e.inv[1].mag, e.inv[1].res, e.inv[1].u] : null, 2: e.inv[2] ? [e.inv[2].w, e.inv[2].mag, e.inv[2].res, e.inv[2].u] : null, n: e.inv.n, b: e.bomb ? 1 : 0, ar: e.ar, hm: e.helm ? 1 : 0, kit: e.kit ? 1 : 0, cur: e.cur });
    function sendInv(e) { if (MP.role !== 'host' || e.bot || e.id === 'h') return; NET.to(e.id, { k: 'inv', i: invOf(e) }); }
    function hostSend(dt) {
      MP.snapT -= dt;
      if (MP.snapT <= 0) { MP.snapT = 1 / 15;
        NET.bcast({ k: 'S', ph, pt: +pt.toFixed(2), rt: +rt.toFixed(2), lt: +liveT.toFixed(2), r: round, sc: SC, gs: GSIDE, mo: matchOver ? matchOver.w : -1, b: [bomb.st, +bomb.x.toFixed(2), +bomb.y.toFixed(2), +bomb.z.toFixed(2), +bomb.t.toFixed(2), bomb.c, +bomb.prog.toFixed(2), bomb.site],
          e: ents.map(e => [e.id, +e.x.toFixed(2), +e.y.toFixed(2), +e.z.toFixed(2), +e.yaw.toFixed(3), +e.pitch.toFixed(3), flagsOf(e), Math.ceil(e.hp), Math.ceil(e.ar), curW(e) || (e.cur === 4 ? e.nsel : 'bomb'), e.money, e.kills, e.deaths, e.side]) }, true); }
      if (MP.ev.length) { NET.bcast({ k: 'E', e: MP.ev }); MP.ev = []; }
    }
    function hostMsg(from, d) {
      const e = byId(from); if (!e) return;
      if (d.k === 'p') { if (!e.alive) return; e.x = d.x; e.y = d.y; e.z = d.z; e.yaw = d.yw; e.pitch = d.pi; e.crouch = !!d.cr; e.scoped = d.sc ? 1 : 0; e.vx = d.vx || 0; e.vz = d.vz || 0; e.onG = !!d.g; if (d.c && d.c !== e.cur) { if (d.c === 4 && nadeCount(e)) { e.cur = 4; e.nsel = d.ns || e.nsel; } else if (d.c === 5 && e.bomb) e.cur = 5; else if (d.c <= 3 && (d.c === 3 || e.inv[d.c])) e.cur = d.c; } return; }
      if (d.k === 'shot') { if (!e.alive) return; MP.ev.push({ t: 'sh', id: from, w: d.w, o: d.o, h: d.h, hw: d.hw, n: d.n, rem: 1 }); vis({ t: 'sh', id: from, w: d.w, o: d.o, h: d.h, hw: d.hw, n: d.n }); ents.forEach(b => { if (b.ai && b.alive && b.side !== e.side && Math.hypot(b.x - e.x, b.z - e.z) < 32) b.ai.heard = { x: e.x, z: e.z, t: simT }; }); return; }
      if (d.k === 'hit') { const v = byId(d.v), W = WEP[d.w]; if (!e.alive || !v || !v.alive || !W || v.side === e.side) return; const dmg = W.dmg * (W.melee ? clamp(d.m || 1, 1, 3) : Math.pow(W.rm || 1, clamp(d.d, 0, 150) / 10)) * (W.melee ? (d.z === 'head' ? 1.4 : 1) : (ZM[d.z] || 1)); hurt(v, e, dmg, d.w, ZM[d.z] ? d.z : 'chest', d.p); return; }
      if (d.k === 'buy') { const r = doBuy(e, d.it); NET.to(from, { k: 'buyr', r, it: d.it }); sendInv(e); return; }
      if (d.k === 'use') { e.useHeld = !!d.on; return; }
      if (d.k === 'nade') { if (!e.alive || !e.inv.n[d.ty]) return; e.inv.n[d.ty]--; spawnNade(e, d.ty, d.o, d.v); emit({ t: 'r', n: e.name, s: d.ty === 'he' ? 'Fire in the hole!' : d.ty === 'fl' ? 'Flashbang out!' : 'Smoke out!', sd: e.side }); sendInv(e); return; }
      if (d.k === 'drop') { if (d.c === 5) e.cur = 5; else if (d.c === 1 || d.c === 2) e.cur = d.c; dropCur(e); sendInv(e); return; }
      if (d.k === 'pick') { tryPickup(e, !!d.f); return; }
      if (d.k === 'ammo') { const s = e.inv[d.s]; if (s && s.u === d.u) { s.mag = d.m; s.res = d.r; } return; }
    }
    function clientMsg(d) {
      if (d.k === 'S') {
        ph = d.ph; pt = d.pt; rt = d.rt; liveT = d.lt; round = d.r; SC = d.sc; GSIDE = d.gs; matchOver = d.mo >= 0 ? { w: d.mo } : null;
        const b = d.b; bomb = Object.assign(bomb || {}, { st: b[0], x: b[1], y: b[2], z: b[3], t: b[4], c: b[5], prog: b[6], site: b[7] });
        for (const a of d.e) { const e = byId(a[0]); if (!e) continue; const f = a[6];
          const wasAlive = e.alive; e.alive = !!(f & 1); e.hp = a[7]; e.ar = a[8]; e.money = a[10]; e.kills = a[11]; e.deaths = a[12]; e.side = a[13]; e.helm = !!(f & 32); e.kit = !!(f & 64); e.bomb = !!(f & 128); e.planting = f & 8 ? 1 : 0; e.defusing = f & 16 ? 1 : 0;
          if (e === me) { if (!wasAlive && e.alive && !e.spawned) {} continue; }
          e.tx = a[1]; e.ty = a[2]; e.tz = a[3]; e.tyaw = a[4]; e.tpitch = a[5]; e.crouch = !!(f & 2); e.scoped = f & 4 ? 1 : 0; e.wk = a[9];
          if (!wasAlive && e.alive) { e.x = e.tx; e.y = e.ty; e.z = e.tz; e.yaw = e.tyaw; } }
        return;
      }
      if (d.k === 'E') { for (const ev of d.e) clientEv(ev); return; }
      if (d.k === 'inv') { applyInv(d.i); return; }
      if (d.k === 'buyr') { if (d.r !== 'ok') sayC(d.r, '#ff9a8a', 1.6); else { snd('buy'); if (WEP[d.it] && me) me._want = WEP[d.it].slot; } return; }
    }
    function applyInv(i) {
      const e = me; if (!e) return; const keep = s => { if (!s) return null; const old = [e.inv[1], e.inv[2]].find(o => o && o.u === s[3]); return old ? old : { w: s[0], mag: s[1], res: s[2], u: s[3] }; };
      e.inv[1] = keep(i[1]); e.inv[2] = keep(i[2]); e.inv.n = i.n; e.bomb = !!i.b; e.ar = i.ar; e.helm = !!i.hm; e.kit = !!i.kit;
      if (!e.inv[e.cur] && e.cur <= 2) e.cur = bestSlot(e); if (e.cur === 4 && !nadeCount(e)) e.cur = bestSlot(e); if (e.cur === 5 && !e.bomb) e.cur = bestSlot(e);
      if (e._want && e.inv[e._want]) { e.cur = e._want; e.dep = .45; e.rl = 0; } e._want = 0;
    }
    function clientEv(ev) {
      if (ev.t === 'sp') { round = ev.r; nades = []; smokes = []; fx = []; for (const a of ev.l) { const e = byId(a[0]); if (!e) continue; e.alive = true; e.hp = 100; e.corpseT = 0; e.x = e.tx = a[1]; e.z = e.tz = a[2]; e.y = e.ty = 0; e.yaw = e.tyaw = a[3]; e.pitch = 0; if (e === me) { e.vx = e.vz = e.vy = 0; e.pp = e.py = 0; e.rl = 0; e.blind = 0; buyOpen = false; deathT = 0; } } return; }
      if (ev.t === 'k') { const v = byId(ev.v); if (v) { if (v === me) { /* host decides */ } } }
      vis(ev);
    }
    function clientSend(dt) {
      MP.sendT -= dt; if (MP.sendT > 0 || !me) return; MP.sendT = 1 / 20;
      const e = me; NET.send({ k: 'p', x: +e.x.toFixed(3), y: +e.y.toFixed(3), z: +e.z.toFixed(3), yw: +e.yaw.toFixed(3), pi: +e.pitch.toFixed(3), cr: e.crouch ? 1 : 0, sc: e.scoped ? 1 : 0, c: e.cur, ns: e.nsel, vx: +e.vx.toFixed(2), vz: +e.vz.toFixed(2), g: e.onG ? 1 : 0 }, true);
      if (e.useHeld !== e._useSent) { e._useSent = e.useHeld; NET.send({ k: 'use', on: e.useHeld ? 1 : 0 }); }
      const s = e.inv[e.cur]; if (s && s.u && (s.mag !== s._sm || s.res !== s._sr) && (!e._ammoT || e._ammoT < simT)) { s._sm = s.mag; s._sr = s.res; e._ammoT = simT + .5; NET.send({ k: 'ammo', s: e.cur, u: s.u, m: s.mag, r: s.res }); }
    }
    function clientInterp(dt) {
      const k = Math.min(1, dt * 14);
      for (const e of ents) { if (e === me) continue; e.x += (e.tx - e.x) * k; e.y += (e.ty - e.y) * k; e.z += (e.tz - e.z) * k; if (e.tyaw != null) e.yaw += angD(e.yaw, e.tyaw) * k; if (e.tpitch != null) e.pitch += (e.tpitch - e.pitch) * k;
        const sp = Math.hypot(e.tx - e.x, e.tz - e.z) / Math.max(dt, 1e-3); e.vx = (e.tx - e.x) * 4; e.vz = (e.tz - e.z) * 4; e.wph += Math.min(sp, 6) * dt * 1.6; e.cra += ((e.crouch ? 1 : 0) - e.cra) * Math.min(1, dt * 12); }
    }

    /* ---------- tick ---------- */
    function update(dt) {
      dt = Math.min(dt, .05); simT += dt; titleT += dt;
      if (G.state !== 'run') return;
      if (isAuth()) { if (ph !== 'over') simRound(dt); }
      for (const e of ents) { if (e.alive) tickWeapon(e, dt); else e.corpseT += dt; }
      if (me && me.alive && ph !== 'over') controlLocal(dt);
      if (me && !me.alive) { deathT += dt; const al = ents.filter(e => e.alive && e.side === me.side); if (al.length) specI = ((specI % al.length) + al.length) % al.length; }
      if (isAuth()) { for (const e of ents) { if (e.bot && e.alive) botThink(e, dt); else if (e.bot) e.useHeld = false; } }
      else { clientInterp(dt); clientSend(dt); }
      pushApart();
      tickNades(dt);
      if (MP.role === 'host') hostSend(dt);
      fx.forEach(f => f.t -= dt); fx = fx.filter(f => f.t > 0);
      feed.forEach(f => f.t -= dt); feed = feed.filter(f => f.t > 0); chat.forEach(f => f.t -= dt); chat = chat.filter(f => f.t > 0);
      moneyFx.forEach(f => f.t -= dt); moneyFx = moneyFx.filter(f => f.t > 0);
      if (center) { center.t -= dt; if (center.t <= 0) center = null; }
      camShake = Math.max(0, camShake - dt * 1.6); hurtA = Math.max(0, hurtA - dt * 1.4);
      if (me) G.score = me.kills; G.best = Math.max(G.best, G.score);
      if (me && G.cv && document.pointerLockElement === G.cv && (ph === 'over' || buyOpen)) { try { document.exitPointerLock(); } catch (_) {} }
    }

    /* ---------- camera ---------- */
    let camState = null;
    function camera() {
      if (G.state !== 'run' || !me) { const a = titleT * .08; return { e: [24 + Math.sin(a) * 15, 9, 24 + Math.cos(a) * 15], yaw: a + Math.PI, pitch: -.32, fov: 1.15, who: null }; }
      let who = me;
      if (!me.alive) { const al = ents.filter(e => e.alive && e.side === me.side); if (deathT < 2 || !al.length) { const k = byId(killer) || ents.find(e => e.name === killer && e.alive); const e0 = [me.x, me.y + .5 + Math.min(deathT, 1) * 1.2, me.z]; let yaw = me.yaw, pitch = -.2; if (k) { yaw = Math.atan2(k.x - me.x, -(k.z - me.z)); pitch = Math.atan2(k.y + 1.4 - e0[1], Math.hypot(k.x - me.x, k.z - me.z)); } if (!al.length && deathT >= 2) { const a = simT * .2; return { e: [24 + Math.sin(a) * 14, 10, 24 + Math.cos(a) * 14], yaw: a + Math.PI, pitch: -.4, fov: 1.15, who: null }; } return { e: e0, yaw, pitch, fov: 1.15, who: null }; } who = al[specI % al.length]; }
      const W = WEP[curW(who)], zoom = who.scoped && W && W.scope ? (who.scoped === 2 ? .17 : .42) : 1;
      const sh = camShake * .05, e = [who.x + rnd(-sh, sh), who.y + eyeH(who) + rnd(-sh, sh), who.z + rnd(-sh, sh)];
      return { e, yaw: who.yaw + who.py, pitch: who.pitch + who.pp, fov: 1.2 * zoom, who };
    }

    /* ---------- draw ---------- */
    let M = null, VW = 0, VH = 0;
    const proj = (q) => { const x = q[0], y = q[1], z = q[2], X = M[0] * x + M[4] * y + M[8] * z + M[12], Y = M[1] * x + M[5] * y + M[9] * z + M[13], Wc = M[3] * x + M[7] * y + M[11] * z + M[15]; if (Wc <= .05) return null; return [(X / Wc * .5 + .5) * VW, (1 - (Y / Wc * .5 + .5)) * VH, Wc]; };
    const projSeg = (a, b) => { const cw = q => M[3] * q[0] + M[7] * q[1] + M[11] * q[2] + M[15]; let wa = cw(a), wb = cw(b); if (wa <= .05 && wb <= .05) return null; if (wa <= .05) { const t = (.05 - wa) / (wb - wa); a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; } if (wb <= .05) { const t = (.05 - wb) / (wa - wb); b = [b[0] + (a[0] - b[0]) * t, b[1] + (a[1] - b[1]) * t, b[2] + (a[2] - b[2]) * t]; } const A = proj(a), B = proj(b); return A && B ? [A, B] : null; };
    function charModel(e, A) {
      const T = e.side === 'T', dead = !e.alive; if (dead && e.corpseT > 40) return;
      const crouchA = e.cra || 0, legH = .82 - .36 * crouchA, sp = Math.min(1, Math.hypot(e.vx, e.vz) / 5), sw = dead ? 0 : Math.sin(e.wph * 3.2) * .55 * sp;
      let base = Mc(Mt(e.x, e.y, e.z), Mry(-e.yaw));
      if (dead) { const k = Math.min(1, e.corpseT / .35); base = Mc(Mt(e.x, e.y + .12 * k, e.z), Mry(-e.yaw), Mrx(-k * 1.45)); }
      const pants = T ? '#3a4a62' : '#16181e', shoe = T ? '#2a2420' : '#0c0c0e', top = T ? e.hood : e.suit;
      for (const s of [-1, 1]) { const Mh = Mc(base, Mt(s * .11, legH, 0), Mrx(s * sw * (crouchA > .5 ? .2 : 1) + (crouchA > .5 ? -.5 : 0))); boxM(Mm(Mh, Mt(0, -legH / 2, 0)), .17, legH, .2, pants, true, A); boxM(Mm(Mh, Mt(0, -legH + .04, -.04)), .18, .08, .28, shoe, true, A); }
      const lean = crouchA * .25, tb = Mc(base, Mt(0, legH, 0), Mrx(-lean));
      boxM(Mm(tb, Mt(0, .31, 0)), .48, .62, .28, top, true, A);
      if (T) { boxM(Mm(tb, Mt(0, .36, -.145)), .3, .14, .02, '#000000'.replace('000000', '1a1a1a'), true, A); boxM(Mm(tb, Mt(-.25, .45, 0)), .02, .12, .2, '#ff8c1a', true, A); }
      else { boxM(Mm(tb, Mt(0, .44, -.142)), .16, .3, .01, '#e8e8ea', true, A); boxM(Mm(tb, Mt(0, .42, -.148)), .05, .26, .01, '#a01a24', true, A); boxM(Mm(tb, Mt(-.25, .45, 0)), .02, .12, .2, '#4a8cff', true, A); }
      if (e.ar > 0) boxM(Mm(tb, Mt(0, .3, 0)), .5, .4, .3, T ? '#4a4434' : '#2a3040', true, A);
      if (e.bomb && T) boxM(Mm(tb, Mt(0, .34, .19)), .3, .3, .12, '#6a4a2a', true, A);
      const hd = Mc(tb, Mt(0, .7, 0), Mrx(dead ? 0 : e.pitch * .6));
      boxM(Mm(hd, Mt(0, .12, 0)), .25, .25, .25, e.skin, true, A);
      if (T) { boxM(Mm(hd, Mt(0, .17, .03)), .29, .2, .28, e.hood, true, A); boxM(Mm(hd, Mt(0, .06, .13)), .29, .14, .04, e.hood, true, A); }
      else { boxM(Mm(hd, Mt(0, .23, .02)), .27, .06, .27, '#1a1410', true, A); boxM(Mm(hd, Mt(0, .14, -.128)), .22, .05, .02, '#050505', true, A); }
      if (e.helm) boxM(Mm(hd, Mt(0, .25, 0)), .29, .07, .29, T ? '#4a4a3a' : '#2a3448', true, A);
      if (dead) return;
      const arm = Mc(tb, Mt(0, .55, 0), Mrx(e.pitch * .9));
      const wk = MP.role === 'client' && e !== me ? e.wk : (e.cur === 4 ? e.nsel : e.cur === 5 ? 'bomb' : curW(e)), gw = wk === 'bomb' ? 'bomb' : (WEP[wk] || NADE[wk]) ? wk : 'knife';
      boxM(Mm(arm, Mc(Mt(.2, -.06, -.16), Mrx(1.3))), .1, .36, .1, top, true, A); boxM(Mm(arm, Mc(Mt(-.12, -.08, -.26), Mry(-.5), Mrx(1.35))), .1, .36, .1, top, true, A);
      if (NADE[gw]) drawGun(Mm(arm, Mt(.16, -.1, -.38)), 'nade', A); else if (gw === 'bomb') drawGun(Mm(arm, Mt(.06, -.12, -.36)), 'bomb', A); else drawGun(Mm(arm, Mt(.1, -.1, -.3)), gw, A);
      if (e.muz > 0) { const W = WEP[gw]; if (W && !W.melee) { const parts = gunParts(gw), tip = parts.reduce((m, q) => Math.min(m, q[2] - q[5] / 2), 0); boxM(Mm(arm, Mt(.1, -.05, -.3 + tip - .05)), .12, .12, .12, [3, 2.4, 1.2], false, A); } }
    }
    function viewModel(c, who, A) {
      const w = who.cur === 4 ? 'nade' : who.cur === 5 ? 'bomb' : curW(who), W = WEP[w];
      const T = who.side === 'T', sleeve = T ? who.hood : who.suit, sp = Math.min(1, Math.hypot(who.vx, who.vz) / 5), bob = who.onG ? Math.sin(who.wph * 3.2) * .012 * sp : 0, bob2 = who.onG ? Math.abs(Math.cos(who.wph * 3.2)) * .008 * sp : 0;
      const dep = clamp(who.dep / .45, 0, 1), rl = who.rl > 0 && W ? Math.sin(clamp(1 - who.rl / W.rt, 0, 1) * Math.PI) : 0, kick = who.kick || 0, kn = (who.kn || 0) / .25;
      const pistol = W && W.mdl === 'pistol', knife = w === 'knife';
      let gm = Mc(Mt((pistol ? .12 : .14) + bob, (pistol ? -.15 : -.155) - bob2 - dep * .3 - rl * .12, (pistol ? -.42 : -.5) + kick * .04), Mrx(kick * .08 - dep * .8 - rl * .5 + .02), Mry(-.05), Mrz(rl * .35), Ms(W && W.mdl === 'sniper' ? .68 : pistol ? .9 : .8));
      if (knife) gm = Mc(Mt(.15 + bob, -.18 - bob2 - dep * .3, -.4), Mry(.5 - kn * 1.1), Mrx(kn * .6 - dep), Mrz(-.2));
      if (w === 'nade' || w === 'bomb') gm = Mc(Mt(.15 + bob, -.19 - dep * .3 - (who.kn || 0), -.42), Mrx(-dep));
      const W2 = WEP[w] || {}; drawGun(gm, w === 'nade' ? 'nade' : w, A);
      const hand = who.skin, cuff = T ? '#3a3a3a' : '#e8e8ea';
      boxM(Mm(gm, Mc(Mt(.0, -.06, .07), Mrx(.4))), .07, .09, .08, hand, true, A); boxM(Mm(gm, Mc(Mt(.03, -.15, .17), Mrx(.85))), .07, .07, .2, sleeve, true, A); boxM(Mm(gm, Mc(Mt(.015, -.09, .09), Mrx(.85))), .075, .075, .03, cuff, true, A);
      if (!knife && w !== 'nade' && w !== 'bomb') { const fz = pistol ? .02 : -.3; boxM(Mm(gm, Mt(-.02, -.02, fz)), .07, .06, .08, hand, true, A); if (!pistol) boxM(Mm(gm, Mc(Mt(-.07, -.09, fz + .1), Mry(-.6), Mrx(.75))), .07, .07, .2, sleeve, true, A); else boxM(Mm(gm, Mc(Mt(-.05, -.12, fz + .12), Mry(-.5), Mrx(.9))), .06, .06, .14, sleeve, true, A); }
      if (who.muz > 0 && W2 && !W2.melee && W2.mag) { const tip = gunParts(w).reduce((m, q) => Math.min(m, q[2] - q[5] / 2), 0); const f = Mm(gm, Mt(0, .05, tip - .04)); boxM(Mc(f, Mrz(R())), .1, .1, .03, [3, 2.5, 1.2], false, A); boxM(Mc(f, Mrz(R() + .7)), .16, .04, .02, [3, 2.2, .8], false, A); }
    }
    function drawScene(c, w, h) {
      const sc = Math.min(window.devicePixelRatio || 1, 1.5) * (w * h > 900000 ? .8 : 1), GW = Math.max(2, Math.round(w * sc)), GH = Math.max(2, Math.round(h * sc)); if (glc.width !== GW || glc.height !== GH) { glc.width = GW; glc.height = GH; }
      gl.viewport(0, 0, GW, GH); gl.useProgram(prog); gl.bindTexture(gl.TEXTURE_2D, tex);
      const cam = camState = camera(), asp = GW / GH, fovY = clamp(2 * Math.atan(Math.tan(1.32 / 2) / asp), 1.05, 1.75) * (cam.fov / 1.2) * (cam.fov < 1.15 ? 1 : 1);
      const f = dirOf(cam.yaw, cam.pitch); M = mul(persp(cam.fov < 1 ? fovY : fovY, asp, .05, 160), lookM(cam.e, f)); VW = w; VH = h;
      gl.clearColor(FOG[0], FOG[1], FOG[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(loc.m, false, new Float32Array(mul(M, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, cam.e[0], 0, cam.e[2], 1])));
      gl.uniform3f(loc.cam, 0, cam.e[1], 0); gl.uniform2f(loc.fg, 1e5, 0); gl.uniform3f(loc.fog, FOG[0], FOG[1], FOG[2]); gl.uniform1f(loc.am, 1);
      gl.disable(gl.BLEND); gl.depthMask(false); bindB(skyBuf.b); gl.drawArrays(gl.TRIANGLES, 0, skyBuf.n); gl.depthMask(true);
      gl.uniformMatrix4fv(loc.m, false, new Float32Array(M)); gl.uniform3f(loc.cam, cam.e[0], cam.e[1], cam.e[2]); gl.uniform2f(loc.fg, 28, 1 / 90);
      bindB(worldBuf.b); gl.drawArrays(gl.TRIANGLES, 0, worldBuf.n);
      /* dynamic: decals, characters, items, bomb, nades */
      DA = [];
      for (const d of decals) { const p = d.p, n = d.n, s = .06, o = .012; let P; if (n[1]) P = [[p[0] - s, p[1] + o, p[2] - s], [p[0] + s, p[1] + o, p[2] - s], [p[0] + s, p[1] + o, p[2] + s], [p[0] - s, p[1] + o, p[2] + s]]; else if (n[0]) P = [[p[0] + n[0] * o, p[1] - s, p[2] - s], [p[0] + n[0] * o, p[1] - s, p[2] + s], [p[0] + n[0] * o, p[1] + s, p[2] + s], [p[0] + n[0] * o, p[1] + s, p[2] - s]]; else P = [[p[0] - s, p[1] - s, p[2] + n[2] * o], [p[0] + s, p[1] - s, p[2] + n[2] * o], [p[0] + s, p[1] + s, p[2] + n[2] * o], [p[0] - s, p[1] + s, p[2] + n[2] * o]];
        qd(DA, P, [[.01, .01], [.99, .01], [.99, .99], [.01, .99]], 15, [1, 1, 1]); }
      for (const e of ents) { if (e === cam.who) continue; if (e === me && e.alive && G.state === 'run') continue; charModel(e, DA); }
      for (const it of items) drawGun(Mc(Mt(it.x, it.y + .05, it.z), Mry(it.r), Mrz(Math.PI / 2)), it.w, DA);
      if (bomb && (bomb.st === 'planted' || bomb.st === 'dropped' || bomb.st === 'defused')) { drawGun(Mt(bomb.x, bomb.y + .06, bomb.z), 'bomb', DA); if (bomb.st === 'planted' && (simT * (bomb.t < 8 ? 6 : 2)) % 1 < .5) boxM(Mt(bomb.x - .06, bomb.y + .14, bomb.z - .03), .04, .04, .04, [3, .4, .3], false, DA); }
      for (const n of nades) boxM(Mc(Mt(n.x, n.y, n.z), Mry(n.t * 8), Mrx(n.t * 6)), .09, .11, .09, NADE[n.ty].col, true, DA);
      if (DA.length) { gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(DA), gl.DYNAMIC_DRAW); bindB(dynBuf); gl.drawArrays(gl.TRIANGLES, 0, DA.length / 10); }
      /* smoke */
      if (smokes.length) {
        const r = V3n(V3x(f, [0, 1, 0])), u = V3x(r, f), SA = [], list = [];
        for (const s of smokes) { const g = Math.min(1, s.age / 1.2), fade = s.life < 2 ? s.life / 2 : 1; for (const p of s.puffs) { const x = s.x + p[0] * g, y = s.y - 1 + .4 + p[1] * (.5 + g * .5), z = s.z + p[2] * g; list.push([x, y, z, p[3] * (.6 + g * .8), fade, (x - cam.e[0]) ** 2 + (y - cam.e[1]) ** 2 + (z - cam.e[2]) ** 2]); } }
        list.sort((a, b) => b[5] - a[5]);
        for (const p of list) { const s = p[3]; const cc = [.88 * p[4] + (1 - p[4]) * .9, .88, .9]; qd(SA, [[p[0] - r[0] * s - u[0] * s, p[1] - r[1] * s - u[1] * s, p[2] - r[2] * s - u[2] * s], [p[0] + r[0] * s - u[0] * s, p[1] + r[1] * s - u[1] * s, p[2] + r[2] * s - u[2] * s], [p[0] + r[0] * s + u[0] * s, p[1] + r[1] * s + u[1] * s, p[2] + r[2] * s + u[2] * s], [p[0] - r[0] * s + u[0] * s, p[1] - r[1] * s + u[1] * s, p[2] - r[2] * s + u[2] * s]], [[.01, .99], [.99, .99], [.99, .01], [.01, .01]], 12, cc); }
        gl.enable(gl.BLEND); gl.depthMask(false); const fd = list.length ? list[list.length - 1][4] : 1; gl.uniform1f(loc.am, .95); gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(SA), gl.DYNAMIC_DRAW); bindB(dynBuf); gl.drawArrays(gl.TRIANGLES, 0, SA.length / 10); gl.depthMask(true); gl.disable(gl.BLEND); gl.uniform1f(loc.am, 1);
      }
      /* view model */
      const who = cam.who; const scopedNow = who && who.scoped && WEP[curW(who)] && WEP[curW(who)].scope;
      if (who && !scopedNow) { DA = []; viewModel(c, who, DA); gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(loc.m, false, new Float32Array(persp(clamp(2 * Math.atan(Math.tan(1.3 / 2) / asp), .95, 1.95), asp, .01, 10))); gl.uniform3f(loc.cam, 0, 0, 0); gl.uniform2f(loc.fg, 1e5, 0); gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(DA), gl.DYNAMIC_DRAW); bindB(dynBuf); gl.drawArrays(gl.TRIANGLES, 0, DA.length / 10); }
      c.imageSmoothingEnabled = true; c.drawImage(glc, 0, 0, w, h);
      /* 2D effects projected from 3D */
      for (const q of fx) {
        if (q.k === 'tr') { const s = projSeg(q.a, q.b); if (!s) continue; c.strokeStyle = 'rgba(255,230,150,' + (q.t / .07 * .55) + ')'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(s[0][0], s[0][1]); c.lineTo(s[1][0], s[1][1]); c.stroke(); }
        else if (q.k === 'sp' || q.k === 'bl') { const p = proj([q.x, q.y, q.z]); if (!p) continue; const k = q.t / (q.k === 'bl' ? .4 : .35), r = (q.k === 'bl' ? 14 : 8) / Math.max(.6, p[2] * .25) * (1.4 - k * .4); c.fillStyle = q.k === 'bl' ? 'rgba(150,10,10,' + k * .8 + ')' : 'rgba(200,180,140,' + k * .7 + ')'; c.beginPath(); c.arc(p[0], p[1], Math.max(1.5, r), 0, TAU); c.fill(); if (q.k === 'sp' && k > .7) { c.fillStyle = 'rgba(255,240,180,.9)'; c.fillRect(p[0] - 1.5, p[1] - 1.5, 3, 3); } }
        else if (q.k === 'ex') { const p = proj([q.x, q.y, q.z]); if (!p) continue; const k = q.t / .8, r = (q.big ? 900 : 360) / Math.max(1, p[2]) * (1.6 - k); const g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], Math.max(4, r)); g.addColorStop(0, 'rgba(255,240,180,' + k + ')'); g.addColorStop(.4, 'rgba(255,140,40,' + k * .8 + ')'); g.addColorStop(1, 'rgba(80,60,50,0)'); c.fillStyle = g; c.beginPath(); c.arc(p[0], p[1], Math.max(4, r), 0, TAU); c.fill(); }
        else if (q.k === 'fl') { const p = proj([q.x, q.y, q.z]); if (!p) continue; c.fillStyle = 'rgba(255,255,255,' + q.t * 3 + ')'; c.beginPath(); c.arc(p[0], p[1], 300 / Math.max(1, p[2]), 0, TAU); c.fill(); }
      }
    }

    /* ---------- HUD ---------- */
    const U = () => clamp(Math.min(G.w, G.h) / 400, .78, 1.7);
    let ctx = null, W_ = 0, H_ = 0;
    const tx = (s, x, y, sz, col, al, f, wt) => { ctx.font = (wt || 800) + ' ' + Math.round(sz) + 'px ' + (f || UIF); ctx.fillStyle = col; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
    const rr = (x, y, w, h, r) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
    const button = (id, x, y, w, h, label, o) => { o = o || {}; const down = o.on; ctx.fillStyle = o.bg || (down ? 'rgba(255,180,40,.9)' : 'rgba(20,18,14,.62)'); rr(x, y, w, h, o.r != null ? o.r : 10); ctx.fill(); ctx.strokeStyle = o.st || AMB(.7); ctx.lineWidth = o.lw || 1.5; ctx.stroke(); tx(label, x + w / 2, y + h / 2 + 1, o.fs || Math.min(h * .4, w / Math.max(3, label.length * .62)), o.fg || (down ? '#1a1206' : AMB(.95)), 'center', o.f || HUDF, 800); BTN.push({ id, x, y, w, h, fn: o.fn }); };
    const circB = (id, x, y, r, label, o) => { o = o || {}; ctx.fillStyle = o.on ? 'rgba(255,180,40,.55)' : 'rgba(20,18,14,.4)'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.strokeStyle = AMB(.75); ctx.lineWidth = 2; ctx.stroke(); tx(label, x, y + 1, o.fs || r * .42, AMB(.95), 'center', HUDF, 800); BTN.push({ id, x: x - r, y: y - r, w: r * 2, h: r * 2, c: [x, y, r], fn: o.fn, hold: o.hold }); };
    let mini = null;
    const miniMap = () => { if (mini) return mini; const s = 4; mini = document.createElement('canvas'); mini.width = MW * s; mini.height = MH * s; const m = mini.getContext('2d');
      for (let z = 0; z < MH; z++) for (let x = 0; x < MW; x++) { const h = HGT[z * MW + x], st = SITE[z * MW + x]; m.fillStyle = h > 3 ? 'rgba(0,0,0,0)' : h > 0 ? 'rgba(150,130,100,.85)' : st ? 'rgba(210,120,90,.85)' : 'rgba(220,200,160,.8)'; m.fillRect(x * s, z * s, s, s); }
      m.font = '900 22px ' + HUDF; m.fillStyle = 'rgba(160,30,20,.95)'; m.textAlign = 'center'; m.textBaseline = 'middle'; m.fillText('A', SITEC[1][0] * s, SITEC[1][1] * s); m.fillText('B', SITEC[2][0] * s, SITEC[2][1] * s); return mini; };
    function radar(x0, y0, S, who) {
      const sc = S / 34, cx = x0 + S / 2, cy = y0 + S / 2;
      ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, S, S); ctx.fillStyle = 'rgba(10,12,10,.55)'; ctx.fill(); ctx.clip();
      ctx.translate(cx, cy); ctx.rotate(-who.yaw); ctx.translate(-who.x * sc, -who.z * sc); ctx.globalAlpha = .9; ctx.imageSmoothingEnabled = false; ctx.drawImage(miniMap(), 0, 0, MW * sc, MH * sc); ctx.imageSmoothingEnabled = true; ctx.globalAlpha = 1;
      for (const e of ents) { if (!e.alive || e === who) continue; const mate = e.side === who.side; if (!mate) { if (!who.alive) continue; const eye = [who.x, who.y + eyeH(who), who.z]; if (!losClear(eye, [e.x, e.y + 1.2, e.z])) continue; } ctx.fillStyle = mate ? (e.side === 'T' ? '#ffb040' : '#7fb2ff') : '#ff3030'; ctx.beginPath(); ctx.arc(e.x * sc, e.z * sc, 3.2, 0, TAU); ctx.fill(); if (e.bomb && mate) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke(); } }
      if (bomb && who.side === 'T' && (bomb.st === 'dropped' || bomb.st === 'planted') || (bomb && bomb.st === 'planted')) { ctx.fillStyle = (simT * 3) % 1 < .5 ? '#ff4030' : '#ffd040'; ctx.fillRect(bomb.x * sc - 3.5, bomb.z * sc - 3.5, 7, 7); }
      ctx.restore();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(cx, cy - 6); ctx.lineTo(cx + 4.5, cy + 5); ctx.lineTo(cx - 4.5, cy + 5); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = AMB(.5); ctx.lineWidth = 1.5; ctx.strokeRect(x0 + .5, y0 + .5, S - 1, S - 1);
    }
    const icon = {
      cross: (x, y, s, col) => { ctx.fillStyle = col; ctx.fillRect(x - s * .18, y - s * .5, s * .36, s); ctx.fillRect(x - s * .5, y - s * .18, s, s * .36); },
      shield: (x, y, s, col, hm) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y - s * .55); ctx.lineTo(x + s * .45, y - s * .35); ctx.lineTo(x + s * .38, y + s * .2); ctx.lineTo(x, y + s * .55); ctx.lineTo(x - s * .38, y + s * .2); ctx.lineTo(x - s * .45, y - s * .35); ctx.closePath(); ctx.fill(); if (hm) { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.font = '900 ' + Math.round(s * .5) + 'px ' + HUDF; ctx.textAlign = 'center'; ctx.fillText('H', x, y + 1); } },
      clock: (x, y, s, col) => { ctx.strokeStyle = col; ctx.lineWidth = s * .14; ctx.beginPath(); ctx.arc(x, y, s * .42, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - s * .28); ctx.moveTo(x, y); ctx.lineTo(x + s * .2, y); ctx.stroke(); },
      bullet: (x, y, s, col) => { ctx.fillStyle = col; ctx.fillRect(x - s * .14, y - s * .2, s * .28, s * .6); ctx.beginPath(); ctx.moveTo(x - s * .14, y - s * .2); ctx.lineTo(x, y - s * .5); ctx.lineTo(x + s * .14, y - s * .2); ctx.fill(); },
      bomb: (x, y, s, col) => { ctx.fillStyle = col; ctx.fillRect(x - s * .45, y - s * .28, s * .9, s * .56); ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(x - s * .3, y - s * .14, s * .6, s * .2); },
      cart: (x, y, s, col) => { ctx.strokeStyle = col; ctx.lineWidth = s * .12; ctx.beginPath(); ctx.moveTo(x - s * .5, y - s * .35); ctx.lineTo(x - s * .3, y - s * .35); ctx.lineTo(x - s * .15, y + s * .2); ctx.lineTo(x + s * .4, y + s * .2); ctx.lineTo(x + s * .5, y - s * .2); ctx.lineTo(x - s * .25, y - s * .2); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x - s * .1, y + s * .4, s * .09, 0, TAU); ctx.arc(x + s * .32, y + s * .4, s * .09, 0, TAU); ctx.fill(); },
      kit: (x, y, s, col) => { ctx.strokeStyle = col; ctx.lineWidth = s * .14; ctx.beginPath(); ctx.moveTo(x - s * .4, y + s * .4); ctx.lineTo(x + s * .4, y - s * .4); ctx.moveTo(x + s * .1, y - s * .4); ctx.lineTo(x + s * .4, y - s * .1); ctx.stroke(); },
    };
    function hud() {
      const u = U(), w = W_, h = H_, cam = camState, who = cam && cam.who, T = touchMode, CP = T || w < 560, al = AMB(.88), pad = 10 * u;
      if (!me) return;
      /* flash + hurt */
      if (me.alive && me.blind > 0) { ctx.fillStyle = 'rgba(255,255,255,' + clamp(me.blind / 1.4, 0, 1) + ')'; ctx.fillRect(0, 0, w, h); }
      if (hurtA > 0 && me.alive) { const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .3, w / 2, h / 2, Math.max(w, h) * .7); g.addColorStop(0, 'rgba(160,0,0,0)'); g.addColorStop(1, 'rgba(160,0,0,' + hurtA * .5 + ')'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); if (hurtDir != null) { const a = hurtDir - me.yaw, r = Math.min(w, h) * .2; ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(a); ctx.fillStyle = 'rgba(255,40,30,' + hurtA * .8 + ')'; ctx.beginPath(); ctx.moveTo(0, -r - 18 * u); ctx.lineTo(10 * u, -r); ctx.lineTo(-10 * u, -r); ctx.closePath(); ctx.fill(); ctx.restore(); } }
      /* scope or crosshair */
      const W = who ? WEP[curW(who)] : null;
      if (who && who.scoped && W && W.scope) { const R0 = Math.min(w, h) * .46; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.arc(w / 2, h / 2, R0, 0, TAU, true); ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(w / 2 - R0, h / 2); ctx.lineTo(w / 2 + R0, h / 2); ctx.moveTo(w / 2, h / 2 - R0); ctx.lineTo(w / 2, h / 2 + R0); ctx.stroke(); }
      else if (who && who.alive) {
        const sp = W ? spreadOf(who, W) : .01, gap = clamp(3 + sp * 420 * (h / 700), 3, 60) * u * .7, L = 6 * u, cx = w / 2, cy = h / 2; ctx.fillStyle = 'rgba(60,255,60,.9)';
        if (who.cur <= 2) { ctx.fillRect(cx - gap - L, cy - 1, L, 2); ctx.fillRect(cx + gap, cy - 1, L, 2); ctx.fillRect(cx - 1, cy - gap - L, 2, L); ctx.fillRect(cx - 1, cy + gap, 2, L); } else ctx.fillRect(cx - 1.5, cy - 1.5, 3, 3);
      }
      const tgt = who || me;
      /* radar */
      const RS = Math.round(clamp(Math.min(w, h) * .27, 84, 170)); radar(pad, pad, RS, tgt);
      /* score bar: centred on wide screens, to the right of the radar on phones */
      const gT = GSIDE[0] === 'T' ? 0 : 1, scT = SC[gT], scC = SC[1 - gT], aT = ents.filter(e => e.alive && e.side === 'T').length, aC = ents.filter(e => e.alive && e.side === 'C').length;
      const sx = CP ? pad + RS + 8 * u : w / 2 - 110 * u, sw = CP ? w - sx - pad : 220 * u, sy = pad;
      ctx.fillStyle = 'rgba(10,10,10,.5)'; rr(sx, sy, sw, 30 * u, 8); ctx.fill();
      tx('FOUNDERS', sx + 8 * u, sy + 15 * u, 10 * u, TCOL.T, 'left', HUDF); tx(String(scT), sx + sw / 2 - 22 * u, sy + 15 * u, 17 * u, '#fff', 'center', HUDF); tx(':', sx + sw / 2, sy + 14 * u, 15 * u, 'rgba(255,255,255,.6)', 'center', HUDF); tx(String(scC), sx + sw / 2 + 22 * u, sy + 15 * u, 17 * u, '#fff', 'center', HUDF); tx('SUITS', sx + sw - 8 * u, sy + 15 * u, 10 * u, TCOL.C, 'right', HUDF);
      tx(aT + ' alive', sx + 8 * u, sy + 40 * u, 9 * u, 'rgba(255,255,255,.75)', 'left', UIF, 700); tx(aC + ' alive', sx + sw - 8 * u, sy + 40 * u, 9 * u, 'rgba(255,255,255,.75)', 'right', UIF, 700); tx('Round ' + round, sx + sw / 2, sy + 40 * u, 9 * u, 'rgba(255,255,255,.6)', 'center', UIF, 700);
      /* kill feed */
      let fy = CP ? sy + 60 * u : pad + 10 * u; const fxr = w - pad, fmax = CP ? 3 : 5; let shown = 0;
      for (let i = Math.max(0, feed.length - fmax); i < feed.length; i++) { const k = feed[i], vn = byId(k.v), vName = vn ? vn.name : k.vn || '?', wn = (WEP[k.w] && WEP[k.w].n) || (k.w === 'he' ? 'HE' : k.w === 'bomb' ? 'Bomb' : k.w), line = (k.k ? k.k + '  ' : '') + '[' + wn + (k.hs ? ' · HS' : '') + ']  ' + vName;
        ctx.font = '700 ' + Math.round(11 * u) + 'px ' + UIF; const lw = Math.min(ctx.measureText(line).width + 14 * u, w - sx); ctx.fillStyle = me && (k.k === me.name || vn === me) ? 'rgba(130,20,10,.6)' : 'rgba(0,0,0,.45)'; rr(fxr - lw, fy - 9 * u, lw, 18 * u, 4); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'right'; ctx.fillText(line, fxr - 7 * u, fy + 1); fy += 21 * u; shown++; }
      /* status: health, armour, clock, money, ammo */
      const hs = (CP ? 22 : 26) * u, s = curSlot(tgt), WW = WEP[curW(tgt)];
      if (tgt.alive) {
        const hp = Math.ceil(tgt.hp), low = hp <= 25, row = CP ? pad + RS + 22 * u : h - pad - 16 * u, x0 = pad + 6 * u;
        icon.cross(x0 + hs / 2, row, hs * .9, low ? 'rgba(255,40,30,.9)' : al); tx(String(hp), x0 + hs + 6 * u, row + 1, hs, low ? 'rgba(255,40,30,.95)' : al, 'left', HUDF, 900);
        const ax = x0 + hs * 3.6; icon.shield(ax, row, hs * .9, al, tgt.helm); tx(String(Math.ceil(tgt.ar)), ax + hs * .6, row + 1, hs, al, 'left', HUDF, 900);
        const tmx = CP ? x0 + hs * 7.1 : w / 2 - 34 * u;
        if (bomb && bomb.st === 'planted') { if ((simT * 2) % 1 < .6) icon.bomb(tmx, row, hs * 1.1, 'rgba(255,50,30,.95)'); }
        else { const tt = ph === 'freeze' ? pt : rt; icon.clock(tmx, row, hs * .85, al); tx(fmtT(tt), tmx + hs * .7, row + 1, hs, tt < 10 && ph === 'live' ? 'rgba(255,60,40,.95)' : al, 'left', HUDF, 900); }
        if (tgt === me && canBuy(me) && !CP) icon.cart(w / 2 + 70 * u, row, hs * .9, 'rgba(80,255,80,.85)');
        const amx = w - pad - 6 * u, amy = CP ? row + hs * 1.25 : row;
        if (tgt.cur === 4) tx(({ he: 'HE', fl: 'FLASH', sm: 'SMOKE' })[tgt.nsel] + ' ' + tgt.inv.n[tgt.nsel], amx, amy, hs * .8, al, 'right', HUDF, 900);
        else if (tgt.cur === 5) tx('BOMB', amx, amy, hs * .8, al, 'right', HUDF, 900);
        else if (s && WW && !WW.melee) { const str = s.mag + ' | ' + s.res; tx(str, amx, amy, hs, s.mag === 0 ? 'rgba(255,60,40,.95)' : al, 'right', HUDF, 900); ctx.font = '900 ' + Math.round(hs) + 'px ' + HUDF; icon.bullet(amx - ctx.measureText(str).width - 12 * u, amy, hs * .9, al); }
        const wl = WW ? WW.n : tgt.cur === 4 ? NADE[tgt.nsel].n : 'Bomb'; tx(wl, amx, CP ? amy + hs * .85 : row - hs * 1.05, 10 * u, 'rgba(255,255,255,.75)', 'right', UIF, 700);
        if (tgt === me) {
          const my = CP ? row : row - hs * 1.75, mx = CP ? amx : amx; tx('$ ' + me.money, mx, my, hs * .85, CP ? 'rgba(120,255,120,.95)' : AMB(.95), 'right', HUDF, 900);
          if (CP && canBuy(me)) icon.cart(mx - (ctx.measureText('$ ' + me.money).width + 18 * u), my, hs * .8, 'rgba(80,255,80,.85)');
          moneyFx.forEach((m, i) => tx((m.v > 0 ? '+' : '-') + ' $' + Math.abs(m.v), mx, my + (CP ? 1 : -1) * (hs * (CP ? 2.6 : 1) + i * 16 * u), hs * .55, m.v > 0 ? 'rgba(80,255,80,' + Math.min(1, m.t) + ')' : 'rgba(255,80,60,' + Math.min(1, m.t) + ')', 'right', HUDF, 900));
          const iy = CP ? row + hs * 1.3 : row - hs * 1.6;
          if (me.bomb) icon.bomb(x0 + hs / 2, iy, hs, siteAt(me.x, me.z) && (simT * 2) % 1 < .5 ? 'rgba(255,60,40,.95)' : 'rgba(80,255,80,.9)');
          if (me.kit) icon.kit(x0 + hs / 2, iy, hs * .8, 'rgba(80,255,80,.9)');
        }
        if ((tgt.planting > 0 || tgt.defusing > 0) && bomb) { const bw = Math.min(w - 40, 220 * u), bx = w / 2 - bw / 2, byy = h * .62; const p = isAuth() ? (tgt.planting > 0 ? tgt.planting / PLANT_T : tgt.defusing / (tgt.kit ? 5 : 10)) : bomb.prog; ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(bx, byy, bw, 14 * u); ctx.fillStyle = AMB(.9); ctx.fillRect(bx + 2, byy + 2, (bw - 4) * clamp(p, 0, 1), 14 * u - 4); tx(tgt.planting > 0 ? 'PLANTING THE BOMB' : 'DEFUSING', w / 2, byy - 10 * u, 12 * u, '#fff', 'center', HUDF); }
        else if (tgt === me && !T) { const hint = useHint(); if (hint) tx(hint, w / 2, h * .62, 13 * u, 'rgba(255,255,255,.9)', 'center', UIF, 800); }
      }
      /* chat / radio */
      let cyy = CP ? pad + RS + 58 * u : h - 110 * u; const lines = chat.slice(-(CP ? 3 : 5));
      if (CP) lines.forEach(m => { tx(m.s, pad, cyy, 10.5 * u, m.side === 'T' ? 'rgba(255,190,90,.95)' : m.side === 'C' ? 'rgba(150,190,255,.95)' : 'rgba(255,255,255,.9)', 'left', UIF, 700); cyy += 15 * u; });
      else for (let i = lines.length - 1; i >= 0; i--) { const m = lines[i]; tx(m.s, pad, cyy, 11 * u, m.side === 'T' ? 'rgba(255,190,90,.95)' : m.side === 'C' ? 'rgba(150,190,255,.95)' : 'rgba(255,255,255,.9)', 'left', UIF, 700); cyy -= 16 * u; }
      if (!me.alive && ph !== 'over') { const al2 = ents.filter(e => e.alive && e.side === me.side); tx(deathT < 2 || !al2.length || !who ? 'You died' + (killer ? ' · killed by ' + killer : '') : 'Spectating ' + who.name + (T ? '  ·  tap to switch' : '  ·  click to switch'), w / 2, h - 60 * u, 14 * u, '#fff', 'center', UIF, 800); }
      if (center) { const a = clamp(center.t, 0, 1); ctx.globalAlpha = a; const fs = Math.min(22 * u, w / Math.max(8, center.s.length * .7)); ctx.font = '900 ' + Math.round(fs) + 'px ' + HUDF; const tw = ctx.measureText(center.s).width + 30 * u; ctx.fillStyle = 'rgba(0,0,0,.4)'; rr(w / 2 - tw / 2, h * .33 - 20 * u, tw, 40 * u, 8); ctx.fill(); tx(center.s, w / 2, h * .33, fs, center.col, 'center', HUDF, 900); ctx.globalAlpha = 1; }
      if (ph === 'freeze' && round > 0) tx('Buy time · ' + Math.ceil(pt), w / 2, h * .4, 13 * u, 'rgba(255,255,255,.85)', 'center', UIF, 800);
      if (!T && document.pointerLockElement !== G.cv && !buyOpen && ph !== 'over' && me.alive) tx('click to aim', w / 2, h / 2 + 34 * u, 12 * u, 'rgba(255,255,255,.85)', 'center', UIF, 800);
      G._RS = RS;
    }
    function useHint() {
      if (!me || !me.alive) return '';
      if (me.side === 'T' && me.bomb && siteAt(me.x, me.z) && bomb.st === 'carried') return touchMode ? 'Hold PLANT' : 'Hold E to plant the bomb';
      if (me.side === 'C' && bomb && bomb.st === 'planted' && Math.hypot(me.x - bomb.x, me.z - bomb.z) < 1.7) return touchMode ? 'Hold DEFUSE' : 'Hold E to defuse';
      const it = items.find(i => Math.hypot(i.x - me.x, i.z - me.z) < 1.3 && WEP[i.w] && me.inv[WEP[i.w].slot]); if (it) return touchMode ? 'PICK UP ' + WEP[it.w].n : 'Press E to pick up the ' + WEP[it.w].n;
      return '';
    }
    function useKind() { const h = useHint(); if (!h) return ''; return /PLANT|plant/.test(h) ? 'PLANT' : /DEFUSE|defuse/.test(h) ? 'DEFUSE' : 'PICK UP'; }
    function touchUI() {
      const u = U(), w = W_, h = H_; if (!me || !me.alive || ph === 'over') return;
      const fr = 40 * u, fxp = w - 74 * u, fyp = h - 150 * u;
      circB('fire', fxp, fyp, fr, 'FIRE', { on: !!TS.fire, fs: 13 * u });
      circB('jump', w - 46 * u, h - 62 * u, 24 * u, 'JUMP', { fs: 9 * u });
      circB('crouch', w - 108 * u, h - 46 * u, 22 * u, 'DUCK', { on: !!TS.crouch, fs: 9 * u });
      circB('reload', w - 150 * u, fyp - 6 * u, 22 * u, 'R', { fs: 14 * u });
      circB('swap', w - 46 * u, fyp - 74 * u, 24 * u, '⇄', { fs: 18 * u });
      const W = WEP[curW(me)]; if (W && W.scope) circB('scope', w - 116 * u, fyp - 64 * u, 22 * u, me.scoped === 2 ? 'x2' : me.scoped ? 'x1' : 'SCOPE', { fs: 8 * u, on: !!me.scoped });
      if (nadeCount(me) && me.cur !== 4) circB('nade', w - 150 * u, fyp - 56 * u, 20 * u, 'NADE', { fs: 8 * u });
      const k = useKind(); if (k) circB('use', w * .5 + 70 * u, h - 110 * u, 32 * u, k, { on: !!TS.use, fs: 10 * u, hold: true });
      if (canBuy(me)) button('buy', w * .5 - 34 * u, h - 52 * u, 68 * u, 34 * u, 'BUY', { fs: 13 * u, fn: () => { buyOpen = !buyOpen; } });
      if (me.cur === 1 || me.cur === 2 || (me.cur === 5)) { if (!canBuy(me)) button('drop', w * .5 - 30 * u, h - 46 * u, 60 * u, 28 * u, 'DROP', { fs: 10 * u, fn: () => doDrop() }); }
      button('tab', w - 52 * u, 10 * u + (G._RS || 90) + 78 * u, 42 * u, 26 * u, 'TAB', { fs: 10 * u, on: showScore, fn: () => { showScore = !showScore; } });
      if (TS.l) { const R0 = stickR(); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(TS.l.ox, TS.l.oy, R0, 0, TAU); ctx.stroke(); const dx = TS.l.x - TS.l.ox, dy = TS.l.y - TS.l.oy, d = Math.hypot(dx, dy), kk = Math.min(1, R0 / (d || 1)); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.arc(TS.l.ox + dx * kk, TS.l.oy + dy * kk, 18 * u, 0, TAU); ctx.fill(); }
      else { ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(80 * u, h - 110 * u, stickR(), 0, TAU); ctx.stroke(); tx('MOVE', 80 * u, h - 110 * u, 10 * u, 'rgba(255,255,255,.35)', 'center', HUDF); }
    }
    function doDrop() { if (!me || !me.alive) return; if (MP.role === 'client') { NET.send({ k: 'drop', c: me.cur }); if (me.cur === 1 || me.cur === 2) { me.inv[me.cur] = null; me.cur = bestSlot(me); } else if (me.cur === 5) { me.bomb = false; me.cur = bestSlot(me); } } else dropCur(me); }
    function buyMenu() {
      const u = U(), w = W_, h = H_; if (!me) return;
      ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, 0, w, h);
      const pw = Math.min(w - 16, 620 * u), cols = pw > 480 ? 3 : 2, cw = (pw - 16 - (cols - 1) * 8) / cols, chh = 44 * u;
      let rows = 0; SHOP.forEach(([, L]) => { rows += 1 + Math.ceil(L.filter(([k]) => avail(k)).length / cols); });
      const ph2 = Math.min(h - 16, 70 * u + rows * (chh + 6)), px = (w - pw) / 2, py = Math.max(8, (h - ph2) / 2);
      ctx.fillStyle = 'rgba(24,22,18,.94)'; rr(px, py, pw, ph2, 12); ctx.fill(); ctx.strokeStyle = AMB(.6); ctx.lineWidth = 1.5; ctx.stroke();
      tx('BUY', px + 14, py + 22 * u, 18 * u, AMB(.95), 'left', HUDF, 900); tx('$ ' + me.money, px + pw / 2, py + 22 * u, 18 * u, '#9f9', 'center', HUDF, 900);
      button('closebuy', px + pw - 74 * u, py + 8 * u, 64 * u, 28 * u, 'CLOSE', { fs: 11 * u, fn: () => { buyOpen = false; } });
      if (ph === 'live') tx(Math.max(0, Math.ceil(BUY_T - liveT)) + 's left', px + pw - 84 * u, py + 22 * u, 10 * u, 'rgba(255,255,255,.6)', 'right', UIF, 700);
      let y = py + 46 * u;
      for (const [title, L] of SHOP) {
        const list = L.filter(([k]) => avail(k)); if (!list.length) continue;
        tx(title.toUpperCase(), px + 12, y + 8 * u, 10 * u, 'rgba(255,255,255,.55)', 'left', UIF, 800); y += 18 * u;
        list.forEach(([k, n], i) => { const cx = px + 8 + (i % cols) * (cw + 8), cy = y + Math.floor(i / cols) * (chh + 6), c = costOf(k), ok = me.money >= c, own = (WEP[k] && me.inv[WEP[k].slot] && me.inv[WEP[k].slot].w === k) || (k === 'kit' && me.kit) || (k === 'vesth' && me.helm && me.ar >= 100) || (k === 'vest' && me.ar >= 100) || (NADE[k] && me.inv.n[k] >= NADE[k].max);
          ctx.fillStyle = own ? 'rgba(60,90,50,.6)' : ok ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.03)'; rr(cx, cy, cw, chh, 8); ctx.fill(); ctx.strokeStyle = ok ? AMB(.5) : 'rgba(255,255,255,.12)'; ctx.lineWidth = 1; ctx.stroke();
          tx(n, cx + 10, cy + chh * .38, Math.min(13 * u, cw / 10), ok || own ? '#fff' : 'rgba(255,255,255,.4)', 'left', UIF, 800); tx(own ? 'owned' : '$' + c, cx + 10, cy + chh * .72, 10 * u, own ? '#9f9' : ok ? AMB(.95) : 'rgba(255,120,100,.7)', 'left', HUDF, 800);
          BTN.push({ id: 'b_' + k, x: cx, y: cy, w: cw, h: chh, fn: () => buyItem(k) }); });
        y += Math.ceil(list.length / cols) * (chh + 6) + 4;
      }
    }
    const avail = k => { const W = WEP[k]; if (W && W.side && W.side !== me.side) return false; if (k === 'kit' && me.side !== 'C') return false; return true; };
    function buyItem(k) { if (MP.role === 'client') { NET.send({ k: 'buy', it: k }); return; } const r = doBuy(me, k); if (r === 'ok') snd('buy'); else sayC(r, '#ff9a8a', 1.6); }
    function scoreboard() {
      const u = U(), w = W_, h = H_; const pw = Math.min(w - 16, 560 * u), rows = ents.length + 4, rh = 22 * u, ph2 = rows * rh + 30 * u, px = (w - pw) / 2, py = Math.max(8, (h - ph2) / 2);
      ctx.fillStyle = 'rgba(14,14,12,.88)'; rr(px, py, pw, ph2, 10); ctx.fill(); let y = py + 20 * u;
      for (const sd of ['T', 'C']) { const g = GSIDE[0] === sd ? 0 : 1; tx(TEAMN[sd] + '  ' + SC[g], px + 12, y, 13 * u, TCOL[sd], 'left', HUDF, 900); tx('K', px + pw * .62, y, 10 * u, 'rgba(255,255,255,.6)', 'center', UIF, 800); tx('D', px + pw * .72, y, 10 * u, 'rgba(255,255,255,.6)', 'center', UIF, 800); tx('$', px + pw * .86, y, 10 * u, 'rgba(255,255,255,.6)', 'center', UIF, 800); y += rh;
        ents.filter(e => e.side === sd).sort((a, b) => b.kills - a.kills).forEach(e => { if (e === me) { ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(px + 4, y - rh / 2, pw - 8, rh); } tx(e.name + (e.bot ? '  (bot)' : '') + (e.alive ? '' : '  · dead') + (e.bomb && me.side === 'T' ? '  · bomb' : ''), px + 16, y, 11 * u, e.alive ? '#fff' : 'rgba(255,255,255,.4)', 'left', UIF, 700); tx(String(e.kills), px + pw * .62, y, 11 * u, '#fff', 'center', UIF, 700); tx(String(e.deaths), px + pw * .72, y, 11 * u, '#fff', 'center', UIF, 700); tx(e.side === me.side ? '$' + e.money : '', px + pw * .86, y, 11 * u, AMB(.9), 'center', UIF, 700); y += rh; });
        y += 8 * u; }
    }
    function title() {
      const u = U(), w = W_, h = H_; ctx.fillStyle = 'rgba(20,14,6,.42)'; ctx.fillRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,.35)'); g.addColorStop(.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      const cx = w / 2, fs = Math.min(54 * u, w / 7.2); let y = h * .2;
      ctx.save(); ctx.translate(cx, y); ctx.rotate(-.03); tx('DUNE', 0, -fs * .55, fs, '#ffb428', 'center', HUDF, 900); tx('STRIKE', 0, fs * .45, fs * 1.08, '#fff', 'center', HUDF, 900); ctx.restore();
      tx('5 vs 5 · plant or defuse · map: Dunes', cx, y + fs * 1.35, 12 * u, 'rgba(255,255,255,.85)', 'center', UIF, 700);
      const bw = Math.min(w - 40, 340 * u), bh = 50 * u, bx = cx - bw / 2; y = h * .2 + fs * 1.35 + 34 * u;
      const half = (bw - 10) / 2;
      ['T', 'C'].forEach((s, i) => { const on = wantSide === s, x = bx + i * (half + 10); ctx.fillStyle = on ? (s === 'T' ? 'rgba(255,170,60,.92)' : 'rgba(110,160,255,.92)') : 'rgba(20,18,14,.6)'; rr(x, y, half, bh * 1.25, 12); ctx.fill(); ctx.strokeStyle = s === 'T' ? '#ffb040' : '#7fb2ff'; ctx.lineWidth = 2; ctx.stroke(); tx(TEAMN[s], x + half / 2, y + bh * .48, Math.min(17 * u, half / 6), on ? '#140c02' : '#fff', 'center', HUDF, 900); tx(s === 'T' ? 'attack · plant the bomb' : 'defend · stop the plant', x + half / 2, y + bh * .9, Math.min(10 * u, half / 15), on ? 'rgba(20,12,2,.8)' : 'rgba(255,255,255,.7)', 'center', UIF, 700); BTN.push({ id: 'side' + s, x, y, w: half, h: bh * 1.25, fn: () => { wantSide = s; sfx(520, .05, .03, 'triangle'); } }); });
      y += bh * 1.25 + 12 * u;
      button('diff', bx, y, bw, bh * .8, 'BOTS: ' + DIFF[diff].n, { fs: 14 * u, fn: () => { diff = (diff + 1) % 3; SAVE.diff = diff; saveS(); sfx(600, .05, .03, 'triangle'); } }); y += bh * .8 + 10 * u;
      button('play', bx, y, bw, bh, 'PLAY', { bg: 'rgba(255,180,40,.95)', fg: '#1a1206', fs: 20 * u, fn: () => { startSolo(); } }); y += bh + 10 * u;
      const inL = NET.s && NET.s.kind === 'strike';
      button('mp', bx, y, bw, bh * .85, inL ? 'LOBBY ' + NET.s.code + ' (' + NET.s.players.length + ')' : 'PLAY WITH FRIENDS', { fs: 14 * u, fn: () => LOBBY.open(G) }); y += bh * .85 + 14 * u;
      const hint = touchMode ? ['Left thumb: move · drag right side: aim', 'FIRE, JUMP, DUCK, R reload, ⇄ switch gun, BUY in spawn'] : ['WASD move · mouse aim · click shoot · R reload · Space jump · C duck · Shift walk', 'B buy · E plant / defuse / pick up · 1-5 or wheel switch · G drop · Tab scores'];
      hint.forEach((s, i) => tx(s, cx, Math.min(h - 30 * u, y + 6 * u) + i * 17 * u, Math.min(11 * u, w / 46), 'rgba(255,255,255,.75)', 'center', UIF, 600));
      if (G.note) tx(G.note, cx, h * .2 - fs - 10 * u, 12 * u, '#ff9a8a', 'center', UIF, 700);
    }
    function overScreen() {
      const u = U(), w = W_, h = H_; ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, 0, w, h);
      const wg = matchOver ? matchOver.w : 0, myWin = me && me.grp === wg, sideW = GSIDE[wg];
      tx(myWin ? 'VICTORY' : 'DEFEAT', w / 2, h * .26, 40 * u, myWin ? '#ffb428' : '#ff6a5a', 'center', HUDF, 900);
      tx(TEAMN[sideW] + ' win the match ' + Math.max(SC[0], SC[1]) + ' - ' + Math.min(SC[0], SC[1]), w / 2, h * .26 + 40 * u, 13 * u, '#fff', 'center', UIF, 700);
      if (me) { const boxes = [['KILLS', me.kills], ['DEATHS', me.deaths], ['HEADSHOTS', me.hs]], bw = Math.min(110 * u, (w - 40) / 3); boxes.forEach(([l, v], i) => { const x = w / 2 + (i - 1) * (bw + 8) - bw / 2, y = h * .26 + 66 * u; ctx.fillStyle = 'rgba(255,255,255,.1)'; rr(x, y, bw, 60 * u, 10); ctx.fill(); tx(l, x + bw / 2, y + 16 * u, 9 * u, 'rgba(255,255,255,.7)', 'center', UIF, 800); tx(String(v), x + bw / 2, y + 40 * u, 22 * u, '#fff', 'center', HUDF, 900); }); }
      const bw = Math.min(w - 40, 300 * u), y = h * .26 + 146 * u, host = MP.role === 'host', cl = MP.role === 'client';
      button('again', w / 2 - bw / 2, y, bw, 50 * u, MP.role === 'solo' ? 'PLAY AGAIN' : host ? 'BACK TO LOBBY' : 'LOBBY', { bg: 'rgba(255,180,40,.95)', fg: '#1a1206', fs: 18 * u, fn: () => endButton() });
      button('menu', w / 2 - bw / 2, y + 60 * u, bw, 40 * u, 'MENU', { fs: 14 * u, fn: () => { if (MP.role !== 'solo') { try { NET.leave(); } catch (_) {} MP.reset(); window.__mpGame = null; } G.state = 'ready'; } });
      if (cl) tx('The host starts the next match', w / 2, y - 14 * u, 10 * u, 'rgba(255,255,255,.6)', 'center', UIF, 600);
    }
    function endButton() {
      if (MP.role === 'solo' || !NET.s) { MP.reset(); startSolo(); return; }
      if (MP.role === 'host') { NET.toLobby(); G.state = 'ready'; LOBBY.open(G); return; }
      G.state = 'ready'; LOBBY.open(G);
    }

    /* ---------- input ---------- */
    function hitBtn(p) { for (let i = BTN.length - 1; i >= 0; i--) { const b = BTN[i]; if (b.c ? Math.hypot(p[0] - b.c[0], p[1] - b.c[1]) <= b.c[2] * 1.1 : p[0] >= b.x && p[0] <= b.x + b.w && p[1] >= b.y && p[1] <= b.y + b.h) return b; } return null; }
    function touchBtn(b, id) {
      if (!me) return false;
      if (b.id === 'fire') { TS.fire = id; TS.r = { id, lx: null, ly: null, fire: true }; return true; }
      if (b.id === 'use') { TS.use = id; return true; }
      if (b.id === 'jump') { TS.jumpQ = true; return true; }
      if (b.id === 'crouch') { TS.crouch = !TS.crouch; return true; }
      if (b.id === 'reload') { if (MP.role !== 'client' || true) startReload(me); return true; }
      if (b.id === 'swap') { const s = me.cur === 1 ? 2 : me.cur === 2 ? (me.inv[1] ? 1 : 3) : bestSlot(me); if (me.cur === 3 && !me.inv[1]) selectSlot(me, 2); else selectSlot(me, s); return true; }
      if (b.id === 'nade') { selectSlot(me, 4); return true; }
      if (b.id === 'scope') { toggleScope(); return true; }
      return false;
    }
    function toggleScope() { const W = WEP[curW(me)]; if (!me.alive) return; if (W && W.scope) { if (me.rl > 0 || me.dep > 0) return; me.scoped = (me.scoped + 1) % 3; sfx(900, .02, .02, 'square'); } else if (W && W.melee) { if (me.fireCD <= 0 && ph !== 'freeze') { me.fireCD = .9; me.kn = .25; const eye = [me.x, me.y + eyeH(me), me.z], d = dirOf(me.yaw, me.pitch), h = hitTest(me, eye, d, 1.6); emit({ t: 'sh', id: me.id, w: 'knife', o: eye, h: eye, hw: 0 }); if (h.ent) { const v = h.ent.v, back = Math.abs(angD(v.yaw, Math.atan2(v.x - me.x, -(v.z - me.z)))) < .9; dealHit(me, v, 'knife', h.ent.z, h.t, [eye[0] + d[0] * h.t, eye[1] + d[1] * h.t, eye[2] + d[2] * h.t], back ? 5 : 1.9); } } } }
    function pressE() { if (!me || !me.alive) return; const it = items.find(i => Math.hypot(i.x - me.x, i.z - me.z) < 1.3 && WEP[i.w] && me.inv[WEP[i.w].slot]); if (it && !(me.bomb && siteAt(me.x, me.z)) && !(bomb && bomb.st === 'planted' && me.side === 'C' && Math.hypot(me.x - bomb.x, me.z - bomb.z) < 1.7)) { if (MP.role === 'client') NET.send({ k: 'pick', id: it.id, f: 1 }); else tryPickup(me, true); } }

    /* ---------- game object ---------- */
    G = Object.assign({
      sk, hold: true, noVeil: true, title: 'Dune Strike', how: 'Founders plant the bomb, Suits defend. First to 6 rounds.',
      mp: true, mpKind: 'strike', mpMin: 2, mpSub: 'teams of 5, up to 8 friends', mpNote: 'Friends are split across Founders and Suits. Empty spots are filled with bots.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], note: '',
      layout() {}, reset() { if (this.state !== 'run') this.state = 'ready'; },
      enter() { for (const k in keys) keys[k] = false; mouse.down = mouse.rdown = false; TS.l = TS.r = TS.fire = TS.use = null; lookAcc = [0, 0]; },
      bind(cv) {
        this.cv = cv;
        cv.addEventListener('contextmenu', e => e.preventDefault());
        cv.addEventListener('click', () => { if (this._mpT && performance.now() - this._mpT < 1500) { this._mpT = 0; LOBBY.open(G); } });
        document.addEventListener('mousemove', e => { if (document.pointerLockElement === cv && G.state === 'run') { lookAcc[0] += e.movementX * .0022; lookAcc[1] += e.movementY * .0022; } });
        cv.addEventListener('pointerdown', ev => {
          const p = ptrPos(cv, ev), touch = ev.pointerType !== 'mouse'; touchMode = touch;
          const b = hitBtn(p);
          if (b && b.id === 'mp') { this._mpT = performance.now(); return; } /* opened on click, so the rest of the tap can't land on the sheet */
          if (b && b.fn) { b.fn(); ev.preventDefault(); return; }
          if (this.state !== 'run' || !me) return;
          if (ph === 'over') return;
          if (buyOpen) { if (!touch || !b) buyOpen = false; return; }
          if (showScore && touch && !b) { showScore = false; return; }
          if (!me.alive) { specI++; return; }
          if (touch) {
            try { cv.setPointerCapture(ev.pointerId); } catch (_) {}
            if (b && touchBtn(b, ev.pointerId)) { if (b.id === 'fire') { TS.r = { id: ev.pointerId, lx: p[0], ly: p[1], fire: true }; } return; }
            if (p[0] < this.w * .45 && !TS.l) { TS.l = { id: ev.pointerId, ox: p[0], oy: p[1], x: p[0], y: p[1] }; return; }
            if (!TS.r) TS.r = { id: ev.pointerId, lx: p[0], ly: p[1] };
            return;
          }
          if (document.pointerLockElement !== cv) { try { cv.requestPointerLock(); } catch (_) {} return; }
          if (ev.button === 0) mouse.down = true; if (ev.button === 2) { mouse.rdown = true; toggleScope(); }
        });
        cv.addEventListener('pointermove', ev => {
          if (ev.pointerType === 'mouse') return; const p = ptrPos(cv, ev);
          if (TS.l && TS.l.id === ev.pointerId) { TS.l.x = p[0]; TS.l.y = p[1]; const R0 = stickR() * 1.25, dx = TS.l.x - TS.l.ox, dy = TS.l.y - TS.l.oy, d = Math.hypot(dx, dy); if (d > R0) { TS.l.ox += dx / d * (d - R0); TS.l.oy += dy / d * (d - R0); } }
          else if (TS.r && TS.r.id === ev.pointerId) { if (TS.r.lx != null) { const k = .0055; lookAcc[0] += (p[0] - TS.r.lx) * k; lookAcc[1] += (p[1] - TS.r.ly) * k; } TS.r.lx = p[0]; TS.r.ly = p[1]; }
        });
        const up = ev => { if (TS.l && TS.l.id === ev.pointerId) TS.l = null; if (TS.r && TS.r.id === ev.pointerId) TS.r = null; if (TS.fire === ev.pointerId) TS.fire = null; if (TS.use === ev.pointerId) TS.use = null; if (ev.pointerType === 'mouse') { if (ev.button === 0 || ev.type !== 'pointerup') mouse.down = false; if (ev.button === 2) mouse.rdown = false; } };
        ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, up));
        addEventListener('pointerup', ev => { if (ev.pointerType === 'mouse' && ev.button === 0) mouse.down = false; });
        cv.addEventListener('wheel', e => { if (this.state !== 'run' || !me || !me.alive) return; e.preventDefault(); e.stopPropagation(); const d = Math.sign(e.deltaY); if (d) cycleSlot(me, d); }, { passive: false });
        addEventListener('blur', () => { for (const k in keys) keys[k] = false; mouse.down = false; TS.l = TS.r = TS.fire = TS.use = null; });
        document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement !== cv) mouse.down = false; });
      },
      key(e) {
        const down = e.type === 'keydown', c = e.code;
        if (LOBBY.isOpen && LOBBY.isOpen()) return false;
        if (this.state !== 'run') { if (down && (c === 'Enter' || c === 'Space')) { startSolo(); return true; } return false; }
        touchMode = false;
        if (c === 'Tab') { showScore = down; return true; }
        if (ph === 'over') { if (down && c === 'Enter') { endButton(); return true; } return false; }
        if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'ShiftLeft', 'ShiftRight', 'KeyC', 'KeyE'].indexOf(c) >= 0) { if (c === 'KeyE' && down && !keys.KeyE) pressE(); keys[c] = down; return true; }
        if (!down) return /^(Digit[1-5]|Key[RBGQ])$/.test(c);
        if (!me) return false;
        if (c === 'KeyB') { if (canBuy(me)) { buyOpen = !buyOpen; if (!buyOpen && G.cv) { try { G.cv.requestPointerLock(); } catch (_) {} } } else sayC('You can only buy in your spawn at the start of a round', '#ff9a8a', 1.8); return true; }
        if (c === 'Escape') { buyOpen = false; return false; }
        if (!me.alive) return /^(Digit[1-5]|Key[RGQ])$/.test(c);
        if (/^Digit[1-5]$/.test(c)) { selectSlot(me, +c.slice(5)); return true; }
        if (c === 'KeyQ') { selectSlot(me, me.prevS) || selectSlot(me, bestSlot(me)); return true; }
        if (c === 'KeyR') { startReload(me); return true; }
        if (c === 'KeyG') { doDrop(); return true; }
        return false;
      },
      tick(dt) { update(dt); },
      draw() { const c0 = this.ctx; c0.save(); c0.beginPath(); c0.rect(0, 0, this.w, this.h); c0.clip(); try { this.draw2(); } finally { c0.restore(); } },
      draw2() {
        ctx = this.ctx; W_ = this.w; H_ = this.h; BTN = [];
        if (!initGL()) { ctx.fillStyle = '#2a2014'; ctx.fillRect(0, 0, W_, H_); tx('This device cannot run WebGL, which Dune Strike needs.', W_ / 2, H_ / 2, 13, '#fff', 'center'); return; }
        drawScene(ctx, W_, H_);
        if (this.state !== 'run') { title(); return; }
        if (ph === 'over') { overScreen(); return; }
        hud();
        if (touchMode && !buyOpen && !showScore) touchUI();
        else if (!touchMode && canBuy(me) && !buyOpen && ph !== 'over') { tx('Press B to buy', W_ / 2, H_ * .42, 12 * U(), 'rgba(255,255,255,.75)', 'center', UIF, 700); }
        if (buyOpen) buyMenu();
        if (showScore && !buyOpen) scoreboard();
      },
      /* multiplayer hooks (see GregNet) */
      mpHostStart(players) {
        MP.reset(); MP.role = 'host'; MP.me = 'h'; window.__mpGame = G;
        const list = players.map((p, i) => [p.id, p.name || ('Player ' + (i + 1)), i % 2, 0]), nm = shuf(BOTN.slice()); let k = 0;
        for (let g = 0; g < 2; g++) { const have = list.filter(a => a[2] === g).length; for (let i = have; i < 5; i++) list.push(['b' + k, nm[k++], g, 1]); }
        buildMatch(list); G.state = 'run'; newRound(); G.note = ''; scrollToMe();
        return { list };
      },
      mpClientStart(data, meId) {
        MP.reset(); MP.role = 'client'; MP.me = meId; window.__mpGame = G;
        buildMatch(data.list); round = 0; ph = 'freeze'; pt = FREEZE; rt = ROUND_T; bomb = { st: 'carried', c: null, x: 0, y: 0, z: 0, t: BOMB_T, prog: 0, site: 0 };
        ents.forEach(e => { e.alive = true; }); const sp = { T: SPAWN.T.slice(), C: SPAWN.C.slice() }; ents.forEach(e => { const s = sp[e.side].shift() || [24, 24]; e.x = e.tx = s[0]; e.z = e.tz = s[1]; e.yaw = e.side === 'T' ? 0 : Math.PI; });
        G.state = 'run'; G.note = ''; scrollToMe();
      },
      mpMsg(from, d) { if (!d || typeof d !== 'object') return; if (MP.role === 'host') hostMsg(from, d); else if (MP.role === 'client') clientMsg(d); },
      mpLeft(id) { if (MP.role !== 'host') return; const e = byId(id); if (!e) return; if (e.alive) killEnt(e, null, 'knife', false); e.bot = true; e.name += ' (left)'; e.ai = mkEnt('x', '', e.grp, true, e.idx).ai; },
      mpLobby() { G.state = 'ready'; MP.role = 'solo'; },
      mpEnd(reason) { const was = MP.role !== 'solo'; MP.reset(); window.__mpGame = null; if (was) G.state = 'ready'; G.note = reason || ''; },
      mpPlayers(p) { MP.players = p; },
      _dbg: { get ents() { return ents; }, get me() { return me; }, get bomb() { return bomb; }, get ph() { return ph; }, get round() { return round; }, get SC() { return SC; }, get items() { return items; }, get smokes() { return smokes; }, get nades() { return nades; }, get MP() { return MP; }, GR, HGT, keys, mouse, TS, startSolo, newRound, endRound, field, steer, rayWorld, hitTest, fire, doBuy, botThink, setPh: v => { ph = v; }, setPt: v => { pt = v; }, setDiff: v => { diff = v; }, buyOpen: v => { buyOpen = v; }, look: (y, p) => { if (me) { me.yaw = y; me.pitch = p; } }, setSide: s => { wantSide = s; }, BTN: () => BTN, simT: () => simT },
    }, MIX);
    function scrollToMe() { try { const i = games.indexOf(G), f = document.getElementById('feed'); if (i >= 0 && f && Math.abs(f.scrollTop - i * f.clientHeight) > 4) f.scrollTo({ top: i * f.clientHeight }); } catch (_) {} }
    return G;
  }
  skin('strike', { bg: ['#c9a46a', '#7a5a30'], pat: 'none', fg: '#ffffff', dim: '#fff1d8', panel: '#2a2014', pfg: '#ffffff', dark: true, line: '#1a1208', lw: 0, r: 6, pal: ['#ffb428', '#7fb2ff', '#e2563a', '#d8c090'], good: '#9f9', bad: '#ff6b6b', font: '"Arial Black","Arial Bold",Arial,sans-serif', fw: 900, fs: 0.92, mono: '"Figtree",system-ui,sans-serif', mw: 700, ms: 0.85, veil: 'rgba(30,20,8,.55)', vfg: '#ffffff', slide: '#7a5a30', sbgc: '#3a2a14', sfg: '#ffffff', sdim: '#f0dcb8', stag: '#ffb428', tsize: 24, tfw: 900, tls: '.02em', frame: '' });
  NEW_SLIDES.push(mk(makeStrike(SKINS.strike), 'Dune Strike', SKINS.strike, '5v5 on Dunes. Founders plant the bomb on A or B, Suits defend. Buy guns between rounds, spray, flash, smoke, defuse. Bots fill the teams, or bring friends.', '#fps #tactical #5v5 #3d', 31.2e9, 9.4e9, 6.1e9, 'strike'));

