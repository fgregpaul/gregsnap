  /* ===== Storm Isle: top-down battle royale (inspired by Fortnite) with online lobbies =====
     30 players (you + friends + bots) drop from the Sky Barge onto a generated island with 9 named
     towns. Loot chests, build walls, outrun the storm. Phones: move stick + a fixed aim circle + buttons. Desktop: WASD + mouse.
     Multiplayer: the host simulates everything (bots, storm, loot, damage); the island is generated from a
     shared seed with deterministic maths only (no Math.pow/hypot/sin in anything that decides layout) so
     every phone builds the same map. Clients move themselves and send actions; the host sends snapshots. */
  function makeRoyale(sk) {
    let G = null;
    let R = Math.random;
    const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const TAU = Math.PI * 2;
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
    const rand = (a, b) => a + R() * (b - a), randi = (a, b) => Math.floor(a + R() * (b - a + 1)), pick = a => a[Math.floor(R() * a.length)];
    const dist = (a, b, c, d) => { const x = c - a, y = d - b; return Math.sqrt(x * x + y * y); };
    const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
    const wpick = o => { let s = 0; for (const k in o) s += o[k]; let r = R() * s; for (const k in o) { r -= o[k]; if (r <= 0) return k; } return Object.keys(o)[0]; };
    const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
    const circ = (x, cx, cy, r) => { x.beginPath(); x.arc(cx, cy, Math.max(0, r), 0, TAU); x.fill(); };
    const rr = (x, a, b, w, h, r) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
    const poly = (x, p) => { x.beginPath(); x.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) x.lineTo(p[i][0], p[i][1]); x.closePath(); };
    const shade = (hex, a) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; if (a < 0) { r *= 1 + a; g *= 1 + a; b *= 1 + a; } else { r += (255 - r) * a; g += (255 - g) * a; b += (255 - b) * a; } return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')'; };
    const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; };
    const fmtT = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

    /* ---------- config ---------- */
    const MAP = 7200, S = 0.25, TW = Math.round(MAP * S), GRD = 100, NPLAY = 50, REV_T = 4.5;
    const MODEN = ['', 'SOLO', 'DUOS', 'TRIOS', 'SQUADS'];
    const GUNS = {
      pistol: { name: 'Pistol', dmg: 23, rate: 4.5, mag: 16, spread: .05, speed: 1600, range: 950, ammo: 'light', reload: 1.3, want: 300, kick: 2, len: 15 },
      smg: { name: 'SMG', dmg: 15, rate: 11, mag: 30, spread: .12, speed: 1600, range: 800, ammo: 'light', reload: 2, want: 220, kick: 1.5, len: 21 },
      ar: { name: 'Assault Rifle', dmg: 30, rate: 5.5, mag: 30, spread: .045, speed: 2000, range: 1300, ammo: 'med', reload: 2.2, want: 380, kick: 3, len: 29 },
      shotgun: { name: 'Pump Shotgun', dmg: 10, pellets: 8, rate: 1.1, mag: 5, spread: .3, speed: 1500, range: 480, ammo: 'shell', reload: 3.4, want: 110, kick: 7, len: 27 },
      sniper: { name: 'Bolt Sniper', dmg: 110, rate: .75, mag: 1, spread: .004, speed: 3400, range: 2400, ammo: 'heavy', reload: 2.3, want: 650, kick: 10, len: 48 },
      rocket: { name: 'Rocket Launcher', dmg: 92, rate: .8, mag: 1, spread: .02, speed: 950, range: 1500, ammo: 'rocket', reload: 3, want: 520, kick: 9, len: 44, splash: 165 },
    };
    GUNS.pistol.len = 20; GUNS.smg.len = 26; GUNS.ar.len = 38; GUNS.shotgun.len = 36;
    const GTYPES = ['pistol', 'smg', 'ar', 'shotgun', 'sniper', 'rocket'], HTYPES = ['bandage', 'medkit', 'mini', 'big'];
    const RAR = { names: ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'], col: ['#c3c7cf', '#62d84e', '#3fa6ff', '#b86bff', '#ffb22e'], mult: [1, 1.07, 1.15, 1.24, 1.35] };
    const HEALS = {
      bandage: { name: 'Bandages', time: 2.4, hp: 15, cap: 75, stack: 15, rar: 0, give: 5 },
      medkit: { name: 'Med Kit', time: 6, hp: 100, cap: 100, stack: 3, rar: 1, give: 1 },
      mini: { name: 'Mini Shield', time: 1.6, sh: 25, cap: 50, stack: 6, rar: 1, give: 3 },
      big: { name: 'Shield Potion', time: 4, sh: 50, cap: 100, stack: 3, rar: 2, give: 1 },
    };
    const AMMO_COL = { light: '#e9dfa8', med: '#f0a854', shell: '#e65a5a', heavy: '#7ad0ff', rocket: '#ff8a3d' }, AMMO_NAME = { light: 'Light Ammo', med: 'Medium Ammo', shell: 'Shells', heavy: 'Heavy Ammo', rocket: 'Rockets' }, AMMO_GIVE = { light: 30, med: 30, shell: 8, heavy: 6, rocket: 3 };
    const MATS = ['wood', 'stone', 'metal'], MAT_HP = { wood: 150, stone: 280, metal: 420 }, MAT_COL = { wood: '#c98e4f', stone: '#a3a8b0', metal: '#7f8da0' }, MAT_BT = { wood: 1.2, stone: 2, metal: 2.8 };
    const PHASES = [{ wait: 75, shrink: 55, r: 2150, dmg: 1 }, { wait: 50, shrink: 38, r: 1250, dmg: 2 }, { wait: 38, shrink: 30, r: 700, dmg: 4 }, { wait: 30, shrink: 24, r: 340, dmg: 6 }, { wait: 22, shrink: 20, r: 130, dmg: 8 }, { wait: 14, shrink: 20, r: 0, dmg: 12 }];
    const NAMES = { grass: ['Maple Heights', 'Crooked Creek', 'Sunny Meadows', 'Hollow Grove', 'Cobble Commons', 'Fernwood Farms', 'Rustbolt Yard', 'Saltwind Harbor', 'Willow Bend', 'Honeycomb Hill', 'Pickle Point', 'Tumble Town', 'Brambleby', 'Kettle Corners', 'Puddle Park', 'Lucky Lanes'], snow: ['Frostfall Lodge', 'Glacier Gulch', 'Pinepeak Village', 'Snowcap Station', 'Icicle Inn', 'Mitten Mill'], desert: ['Dune Outpost', 'Cactus Canyon', 'Mirage Motel', 'Sunscorch Flats', 'Rattlesnake Ridge', 'Tumbleweed Tracks'] };
    const THEMES = {
      grass: { floors: ['#b98a5a', '#a8784c', '#c4a276', '#9c8a76'], wall: '#7b4f33', mat: 'wood', hp: 260, roofs: ['#c9483b', '#3b6fc9', '#4d9e5a', '#d9883a', '#8a55c9', '#c94d86'], plaza: '#cfc5b0', planks: true },
      snow: { floors: ['#8a6a4a', '#9b7b58'], wall: '#5e4130', mat: 'wood', hp: 260, roofs: ['#eef3f8', '#d7e4f0', '#7aa7d6', '#b04a4a'], plaza: '#cdd6df', planks: true },
      desert: { floors: ['#e0b98a', '#d6a878', '#e8c9a0'], wall: '#c48a52', mat: 'stone', hp: 340, roofs: ['#c7814a', '#e3a65f', '#b86b3d'], plaza: '#e2c99a' },
      city: { floors: ['#9aa3ad', '#8b95a1', '#b0b7bf'], wall: '#56606e', mat: 'metal', hp: 420, roofs: ['#2f3640', '#3a4250', '#283040'], neon: ['#00f0ff', '#ff3df2', '#b6ff3d', '#ffd23d'], plaza: '#b9bec6' },
    };
    const BOTN = ['CrispyNoodle', 'TurboGoose', 'SirLagsALot', 'PixelPanda', 'NoScopeNana', 'BushCamper', 'WaffleWizard', 'DizzyLlama', 'ToastyTaco', 'CaptainCrunchy', 'SneakyBeans', 'LootGoblin', 'PotatoAim', 'ZoomyZebra', 'MangoMayhem', 'RubberDuckGG', 'WallSpammer', 'SilentSocks', 'JellyJumper', 'ChonkyCat', 'GigaGoblin', 'SaltyPretzel', 'BananaBandit', 'FrostyFries', 'NachoAverage', 'SweatyPalms', 'CosmicCarrot', 'DuckDuckBoom', 'BoxedUpBob', 'LowGroundLarry', 'MossyMarmot', 'QuietQuokka', 'BigSnackEnergy', 'NotABot42', 'Kevin', 'SpicyPickle', 'TacoTuesday', 'OopsAllHeadshots', 'GrandmaGamer', 'WiFiWarrior', 'CouchCommander', 'DoritoDust', 'xXSlayerXx', 'PeanutButterPro', 'LagSwitchLarry', 'MegaMuffin', 'Sk8rBoi', 'NightOwlNico', 'FluffyRampage', 'TiltedTurtle', 'SnackPack', 'ElbowMacaroni', 'HonkHonk', 'ShrimpScampi', 'PebbleThrower', 'CrunchWrap', 'Moonwalker', 'BeanBagBoss'];
    const BOTC = ['#ff6b6b', '#4ecdc4', '#a06cd5', '#5aa9e6', '#f78c6b', '#90be6d', '#f15bb5', '#00bbf9', '#fee440', '#9b5de5', '#06d6a0', '#ef476f', '#ff9f1c', '#2ec4b6', '#e76f51', '#8ecae6', '#c77dff', '#80ed99', '#ffafcc', '#72efdd'];
    const HUMC = ['#ffcf33', '#4ecdc4', '#ff6b6b', '#a06cd5', '#5aa9e6', '#90be6d', '#f15bb5', '#ff9f1c'];
    /* 12 unit vectors as literals so every device samples the same points */
    const RING = [[1, 0], [.866025, .5], [.5, .866025], [0, 1], [-.5, .866025], [-.866025, .5], [-1, 0], [-.866025, -.5], [-.5, -.866025], [0, -1], [.5, -.866025], [.866025, -.5]];

    /* ---------- noise (integer hashing only, deterministic everywhere) ---------- */
    let NS = 1;
    const hash2 = (x, y) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + NS) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h = h ^ (h >>> 16); return (h >>> 0) / 4294967296; };
    const vnoise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y); let xf = x - xi, yf = y - yi; xf = xf * xf * (3 - 2 * xf); yf = yf * yf * (3 - 2 * yf); const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1); return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf; };
    const fbm = (x, y, o = 4) => { let t = 0, a = .5, f = 1, n = 0; for (let i = 0; i < o; i++) { t += a * vnoise(x * f + i * 17.3, y * f - i * 9.1); n += a; a *= .5; f *= 2.03; } return t / n; };
    let LAKES = [];
    const baseH = (x, y) => { const nx = x / MAP - .5, ny = y / MAP - .5, d = Math.sqrt(nx * nx + ny * ny) * 2, d2 = d * d; return 1.05 - d2 * (.62 + .38 * d) * 1.25 - Math.max(0, d - .9) * 3 + (fbm(x / 1300, y / 1300) - .5) * 1.15 + (vnoise(x / 240 + 31.7, y / 240 + 17.3) - .5) * .1; };
    const biomeAt = (x, y) => { const n = (vnoise(x / 600 + 11, y / 600 + 3) - .5) * 600; if (y < MAP * .3 + n) return 'snow'; if (x > MAP * .6 + n && y > MAP * .58 - n) return 'desert'; return 'grass'; };
    const lakeQ = (x, y) => { for (const L of LAKES) { const dd = dist(x, y, L.x, L.y); if (dd < L.r * 1.7) { const q = dd / (L.r * (.8 + .45 * vnoise(x / 220 + L.s, y / 220))); if (q < 1.13) return q; } } return 9; };
    const classify = (x, y) => { const h = baseH(x, y); if (h < .06) return h < -.05 ? 0 : 1; if (h < .115) return 2; const q = lakeQ(x, y); if (q < 1) return q < .72 ? 0 : 1; if (q < 1.13) return 2; const b = biomeAt(x, y); return b === 'snow' ? 5 : b === 'desert' ? 6 : 3; };

    /* ---------- spatial grid ---------- */
    const GC = 200, GN = Math.ceil(MAP / GC); let grid = [], qstamp = 0; const QB = [], VQ = [];
    const gridInit = () => { grid = []; for (let i = 0; i < GN * GN; i++) grid.push([]); };
    const cellR = o => [clamp(o.bb[0] / GC | 0, 0, GN - 1), clamp(o.bb[1] / GC | 0, 0, GN - 1), clamp(o.bb[2] / GC | 0, 0, GN - 1), clamp(o.bb[3] / GC | 0, 0, GN - 1)];
    const gridAdd = o => { const [a, c, b, d] = cellR(o); for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) grid[j * GN + i].push(o); };
    const gridRemove = o => { const [a, c, b, d] = cellR(o); for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const L = grid[j * GN + i], k = L.indexOf(o); if (k >= 0) L.splice(k, 1); } };
    const query = (x0, y0, x1, y1, out) => { qstamp++; out.length = 0; const a = clamp(x0 / GC | 0, 0, GN - 1), b = clamp(x1 / GC | 0, 0, GN - 1), c = clamp(y0 / GC | 0, 0, GN - 1), d = clamp(y1 / GC | 0, 0, GN - 1); for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const L = grid[j * GN + i]; for (let k = 0; k < L.length; k++) { const o = L[k]; if (o.dead || o.qs === qstamp) continue; o.qs = qstamp; out.push(o); } } return out; };

    /* ---------- sprites (cosmetic, made once) ---------- */
    const SPR = {}; let noisePat = null, sprOK = false;
    function makeSprites() {
      if (sprOK) return; sprOK = true;
      const rnd = (a, b) => a + Math.random() * (b - a);
      const tree = (c1, c2, c3) => { const s = 56, P = 2, sz = s * 2 + 20; const c = mkc(sz * P, sz * P), x = c.getContext('2d'); x.scale(P, P); x.translate(sz / 2, sz / 2); const bl = [[0, 0, s * .62]]; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + rnd(-.3, .3); bl.push([Math.cos(a) * s * .42, Math.sin(a) * s * .42, s * rnd(.42, .56)]); }
        x.fillStyle = c1; for (const b of bl) circ(x, b[0], b[1], b[2]); x.fillStyle = c2; for (const b of bl) circ(x, b[0] - 3, b[1] - 4, b[2] * .86); x.fillStyle = c3; for (const b of bl) if (b[0] + b[1] < 10) circ(x, b[0] - 7, b[1] - 9, b[2] * .5); x.fillStyle = 'rgba(255,255,255,.13)'; for (const b of bl) if (b[0] + b[1] < -10) circ(x, b[0] - 10, b[1] - 12, b[2] * .25); c.s = s; return c; };
      SPR.tree = [tree('#2e6e2f', '#3f8f3a', '#5cb04f'), tree('#2b6a3a', '#3a8a4c', '#58ad62'), tree('#4a6e24', '#5f8f2f', '#86b84a'), tree('#2e6e2f', '#43963f', '#6cc25a'), tree('#8a4a1f', '#c2702a', '#eca341')];
      const pine = snow => { const s = 50, P = 2, sz = s * 2 + 20; const c = mkc(sz * P, sz * P), x = c.getContext('2d'); x.scale(P, P); x.translate(sz / 2, sz / 2); const cols = ['#1d5236', '#276b44', '#348655', '#46a066']; [1, .76, .52, .28].forEach((L, li) => { x.fillStyle = cols[li]; x.beginPath(); const n = 9; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU + li * .35, r = (i % 2 ? .62 : 1) * s * L; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); if (snow) { x.fillStyle = 'rgba(255,255,255,.88)'; for (let i = 0; i < n; i++) { const a = i / n * TAU + li * .35; circ(x, Math.cos(a) * s * L * .8, Math.sin(a) * s * L * .8, s * L * .13); } } }); x.fillStyle = '#5a3a22'; circ(x, 0, 0, 4); c.s = s; return c; };
      SPR.pine = [pine(false)]; SPR.pineSnow = [pine(true)];
      { const s = 30, P = 2, sz = s * 2 + 44; const c = mkc(sz * P, sz * P), x = c.getContext('2d'); x.scale(P, P); x.translate(sz / 2, sz / 2); x.fillStyle = '#3f7a32'; x.fillRect(-30, -6, 60, 12); circ(x, -30, 0, 10); circ(x, 30, 0, 10); circ(x, 0, 0, 21); x.fillStyle = '#5ea544'; circ(x, -2, -2, 17); circ(x, -31, -1, 7.5); circ(x, 29, -1, 7.5); x.strokeStyle = '#3f7a32'; x.lineWidth = 1.5; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; x.beginPath(); x.moveTo(Math.cos(a) * 4, Math.sin(a) * 4); x.lineTo(Math.cos(a) * 16, Math.sin(a) * 16); x.stroke(); } x.fillStyle = '#ff6fa8'; circ(x, -2, -2, 4.5); x.fillStyle = '#ffd6e7'; circ(x, -3, -3, 1.6); c.s = s; SPR.cactus = [c]; }
      const rock = (c1, c2, c3) => { const s = 40, P = 2, sz = s * 2 + 16; const c = mkc(sz * P, sz * P), x = c.getContext('2d'); x.scale(P, P); x.translate(sz / 2, sz / 2); const pts = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = s * rnd(.8, 1); pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
        x.fillStyle = c1; poly(x, pts); x.fill(); x.fillStyle = c2; poly(x, pts.map(p => [p[0] * .82 - 4, p[1] * .82 - 5])); x.fill(); x.fillStyle = c3; poly(x, pts.map(p => [p[0] * .42 - 10, p[1] * .42 - 12])); x.fill(); x.strokeStyle = 'rgba(0,0,0,.22)'; x.lineWidth = 2; x.beginPath(); x.moveTo(-6, -2); x.lineTo(8, 6); x.lineTo(16, 3); x.stroke(); c.s = s; return c; };
      SPR.rock = [rock('#6f757d', '#8d939b', '#b4bac1'), rock('#676c73', '#868b92', '#a9aeb5')]; SPR.rockD = [rock('#9a6440', '#c08a5a', '#dcae7e'), rock('#8f5a38', '#b57d50', '#d6a374')];
      { const s = 22, P = 2, sz = s * 2 + 12; const c = mkc(sz * P, sz * P), x = c.getContext('2d'); x.scale(P, P); x.translate(sz / 2, sz / 2); x.fillStyle = '#363f4b'; rr(x, -s, -s, 2 * s, 2 * s, 4); x.fill(); x.fillStyle = '#71808f'; rr(x, -s + 3, -s + 3, 2 * s - 6, 2 * s - 6, 3); x.fill(); x.strokeStyle = '#4a5563'; x.lineWidth = 3; x.beginPath(); x.moveTo(-s + 5, -s + 5); x.lineTo(s - 5, s - 5); x.moveTo(s - 5, -s + 5); x.lineTo(-s + 5, s - 5); x.stroke(); x.fillStyle = '#9eabb8'; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) circ(x, a * (s - 6), b * (s - 6), 2); c.s = s; SPR.crate = [c]; }
      const bush = (c1, c2, dots) => { const s = 36, P = 2, sz = s * 2 + 16; const c = mkc(sz * P, sz * P), x = c.getContext('2d'); x.scale(P, P); x.translate(sz / 2, sz / 2); const bl = [[0, 0, s * .55]]; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + rnd(-.2, .2); bl.push([Math.cos(a) * s * .45, Math.sin(a) * s * .45, s * .47]); } x.fillStyle = c1; bl.forEach(b => circ(x, b[0], b[1], b[2])); x.fillStyle = c2; bl.forEach(b => circ(x, b[0] - 3, b[1] - 3, b[2] * .68)); if (dots) { x.fillStyle = dots; for (let i = 0; i < 7; i++) circ(x, rnd(-s * .6, s * .6), rnd(-s * .6, s * .6), 2.6); } c.s = s; return c; };
      SPR.bush = [bush('#2f7d3a', '#47a14f', '#e8455a'), bush('#2f7d3a', '#4fae55', '#ffe066'), bush('#2a7034', '#3f9a48', null)]; SPR.bushSnow = [bush('#3d6f55', '#dde9f0', null)]; SPR.bushD = [bush('#7a7a3a', '#a0a050', null)];
      const c = mkc(256, 256), x = c.getContext('2d'); for (let i = 0; i < 2400; i++) { x.fillStyle = Math.random() < .55 ? 'rgba(0,0,0,.09)' : 'rgba(255,255,255,.07)'; x.save(); x.translate(Math.random() * 256, Math.random() * 256); x.rotate(rnd(-.5, .5)); x.fillRect(0, 0, 1.3, rnd(3, 7)); x.restore(); }
      SPR.noise = c;
    }

    /* ---------- world ---------- */
    let TT = null, terrainCv = null, miniCv = null, POIS = [], buildings = [], walls = [], props = [], bushes = [], chests = [], items = [], ROADS = [], wallMap = new Map(), clouds = [], IID = 0, WID = 0, PID = 0, worldSeed = 0, worldSum = 0;
    const terr = (x, y) => { const px = clamp((x * S) | 0, 0, TW - 1), py = clamp((y * S) | 0, 0, TW - 1); return TT[py * TW + px]; };
    const bldAt = (x, y, m = 0) => { for (const b of buildings) if (x > b.x - m && x < b.x + b.w + m && y > b.y - m && y < b.y + b.h + m) return b; return null; };
    const rectCircle = (x, y, w, h, cx, cy, r) => { const qx = clamp(cx, x, x + w), qy = clamp(cy, y, y + h); return (qx - cx) * (qx - cx) + (qy - cy) * (qy - cy) < r * r; };
    function addWall(x, y, w, h, o) { const wl = { isWall: true, id: o.id || ++WID, x, y, w, h, mat: o.mat, col: o.col || MAT_COL[o.mat], hp: o.hp, max: o.max || o.hp, built: !!o.built, prog: o.built ? (o.prog || 0) : 1, key: o.key || null, bb: [x, y, x + w, y + h] }; if (o.id && o.id > WID) WID = o.id; walls.push(wl); gridAdd(wl); WBYID.set(wl.id, wl); return wl; }
    function addProp(o) { o.isProp = true; o.id = ++PID; o.wob = 0; o.rot = o.rot != null ? o.rot : rand(0, TAU); o.bb = [o.x - o.size, o.y - o.size, o.x + o.size, o.y + o.size]; props.push(o); gridAdd(o); PBYID.set(o.id, o); return o; }
    const WBYID = new Map(), PBYID = new Map(), IBYID = new Map();
    const propNear = (x, y, d) => { query(x - d - 60, y - d - 60, x + d + 60, y + d + 60, QB); for (const o of QB) if (o.isProp && dist(x, y, o.x, o.y) < d + o.r) return true; return false; };
    const plazaNear = (x, y, m) => { for (const p of POIS) if (dist(x, y, p.x, p.y) < 140 + m) return true; return false; };
    const unitRand = () => { const dx = R() * 2 - 1, dy = R() * 2 - 1, l = Math.sqrt(dx * dx + dy * dy) || 1; return [dx / l, dy / l]; };

    function genWorld(seed) {
      makeSprites();
      worldSeed = seed >>> 0; R = mulberry(worldSeed); NS = (worldSeed * 2654435761) | 0;
      POIS = []; buildings = []; walls = []; props = []; bushes = []; chests = []; items = []; LAKES = []; ROADS = []; wallMap = new Map(); WBYID.clear(); PBYID.clear(); IBYID.clear(); IID = 0; WID = 0; PID = 0; gridInit();
      let tries = 0;
      while (LAKES.length < 3 && tries++ < 1200) { const x = rand(1400, MAP - 1400), y = rand(1400, MAP - 1400); if (baseH(x, y) > .42 && LAKES.every(l => dist(l.x, l.y, x, y) > 1900)) LAKES.push({ x, y, r: rand(260, 380), s: rand(0, 99) }); }
      const used = new Set(); tries = 0;
      while (POIS.length < 14 && tries++ < 9000) {
        const x = rand(500, MAP - 500), y = rand(500, MAP - 500);
        if (POIS.some(p => dist(p.x, p.y, x, y) < 1000)) continue;
        let ok = classify(x, y) >= 3;
        for (let k = 0; k < 12 && ok; k++) for (const rr2 of [220, 430]) if (classify(x + RING[k][0] * rr2, y + RING[k][1] * rr2) < 3) { ok = false; break; }
        if (!ok) continue;
        const bio = biomeAt(x, y); let pool = NAMES[bio].filter(n => !used.has(n)); if (!pool.length) pool = NAMES.grass.filter(n => !used.has(n)); if (!pool.length) continue;
        const name = pick(pool); used.add(name); POIS.push({ x, y, name, bio, r: 380, city: false });
      }
      let cb = null, cd = 1e9; for (const p of POIS) { const d = dist(p.x, p.y, MAP / 2, MAP / 2); if (p.bio === 'grass' && d < cd) { cd = d; cb = p; } }
      if (cb) { cb.city = true; cb.name = 'Neon Market'; cb.r = 450; }
      /* roads: quadratic curves between neighbouring towns, rasterised by hand (no canvas AA) */
      const ek = new Set();
      POIS.forEach((p, i) => {
        const o = POIS.map((q, j) => ({ j, d: dist(p.x, p.y, q.x, q.y) })).filter(e => e.j !== i).sort((a, b) => a.d - b.d || a.j - b.j).slice(0, 2);
        for (const e of o) { if (e.d > 2900) continue; const k = Math.min(i, e.j) + '-' + Math.max(i, e.j); if (ek.has(k)) continue; ek.add(k); const q = POIS[e.j]; const nx = -(q.y - p.y) / e.d, ny = (q.x - p.x) / e.d, off = rand(-260, 260), cx = (p.x + q.x) / 2 + nx * off, cy = (p.y + q.y) / 2 + ny * off; const pts = []; for (let s = 0; s <= 28; s++) { const t = s / 28, u = 1 - t; pts.push([u * u * p.x + 2 * u * t * cx + t * t * q.x, u * u * p.y + 2 * u * t * cy + t * t * q.y]); } ROADS.push(pts); }
      });
      const road = new Uint8Array(TW * TW), RW = 36;
      for (const r of ROADS) for (let i = 1; i < r.length; i++) {
        const [ax, ay] = r[i - 1], [bx, by] = r[i], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
        const x0 = clamp(Math.floor((Math.min(ax, bx) - RW) * S), 0, TW - 1), x1 = clamp(Math.ceil((Math.max(ax, bx) + RW) * S), 0, TW - 1), y0 = clamp(Math.floor((Math.min(ay, by) - RW) * S), 0, TW - 1), y1 = clamp(Math.ceil((Math.max(ay, by) + RW) * S), 0, TW - 1);
        for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) { const wx = (px + .5) / S, wy = (py + .5) / S; const t = clamp(((wx - ax) * dx + (wy - ay) * dy) / L2, 0, 1), ex = ax + dx * t - wx, ey = ay + dy * t - wy; if (ex * ex + ey * ey < RW * RW) road[py * TW + px] = 1; }
      }
      TT = new Uint8Array(TW * TW); const HH = new Float32Array(TW * TW);
      for (let py = 0; py < TW; py++) { const y = (py + .5) / S; for (let px = 0; px < TW; px++) { const x = (px + .5) / S, i = py * TW + px; const h = baseH(x, y); let t = -1, dep = 0;
        if (h < .06) { t = h < -.05 ? 0 : 1; dep = .06 - h; } else if (h < .115) t = 2; else { const q = lakeQ(x, y); if (q < 1) { t = q < .72 ? 0 : 1; dep = (1 - q) * .35; } else if (q < 1.13) t = 2; else { const b = biomeAt(x, y); t = b === 'snow' ? 5 : b === 'desert' ? 6 : 3; } }
        if (road[i]) t = 7;
        TT[i] = t; HH[i] = t <= 1 ? -dep : h; } }
      terrainCv = mkc(TW, TW); const tc = terrainCv.getContext('2d'); const img = tc.createImageData(TW, TW), D = img.data;
      for (let py = 0; py < TW; py++) { const y = (py + .5) / S; for (let px = 0; px < TW; px++) { const x = (px + .5) / S, i = py * TW + px, t = TT[i]; let r, g, b; const n = hash2(px, py + 999) * 12 - 6;
        if (t <= 1) { const dep = -HH[i]; const k = Math.pow(clamp(dep / .2, 0, 1), .6); r = lerp(118, 20, k); g = lerp(222, 86, k); b = lerp(232, 160, k); if (dep < .007) { r = 205; g = 242; b = 246; } const w = (vnoise(x / 120, y / 40) - .5) * 14; r += w * .4; g += w; b += w; }
        else if (t === 2) { const pt = vnoise(x / 90, y / 90) * 12; r = 232 + pt; g = 214 + pt; b = 158 + pt * .6; }
        else if (t === 7) { r = 88; g = 92; b = 100; }
        else { const f = clamp((fbm(x / 700 + 90, y / 700 + 40, 2) - .42) * 4, 0, 1), pt = vnoise(x / 170, y / 170) * 18 - 9;
          if (t === 3) { r = lerp(112, 58, f) + pt; g = lerp(194, 138, f) + pt; b = lerp(84, 58, f) + pt * .5; }
          else if (t === 5) { r = 226 + pt * .6; g = 235 + pt * .6; b = 246 + pt * .3; }
          else { const du = Math.sin(x * .025 + vnoise(x / 400, y / 400) * 9) * 7; r = 230 + du + pt * .5; g = 190 + du + pt * .5; b = 122 + du * .6; }
          if (px > 0 && py > 0) { const j = i - TW - 1; if (TT[j] >= 2) { const L = clamp((HH[i] - HH[j]) * 90, -.16, .16); r *= 1 + L; g *= 1 + L; b *= 1 + L; } } }
        D[i * 4] = clamp(r + n, 0, 255); D[i * 4 + 1] = clamp(g + n, 0, 255); D[i * 4 + 2] = clamp(b + n, 0, 255); D[i * 4 + 3] = 255; } }
      tc.putImageData(img, 0, 0);
      tc.setTransform(S, 0, 0, S, 0, 0); tc.lineCap = 'round'; tc.lineJoin = 'round';
      const sR = (w, c, dash) => { tc.strokeStyle = c; tc.lineWidth = w; tc.setLineDash(dash || []); for (const r of ROADS) { tc.beginPath(); r.forEach((p, i) => i ? tc.lineTo(p[0], p[1]) : tc.moveTo(p[0], p[1])); tc.stroke(); } };
      sR(82, 'rgba(0,0,0,.22)'); sR(70, '#5b5f67'); sR(58, '#666a73'); sR(5, '#f3d35a', [34, 30]); tc.setLineDash([]);
      for (let i = 0; i < 12000; i++) { const x = rand(0, MAP), y = rand(0, MAP), t = terr(x, y), c = pick(['#fff6a8', '#ffffff', '#ff9ec7', '#c8a2ff', '#ffd27a']), q = R(), r = rand(3, 5); if (t === 3) { tc.fillStyle = c; circ(tc, x, y, r); } else if (t === 6 && q < .4) { tc.fillStyle = 'rgba(120,80,40,.35)'; circ(tc, x, y, r + 2); } else if (t === 2 && q < .2) { tc.fillStyle = '#f3e2c0'; circ(tc, x, y, 3); } }
      for (const p of POIS) genPOI(p, tc);
      tries = 0; let placed = 0;
      while (tries++ < 22000 && placed < 1400) {
        const x = rand(80, MAP - 80), y = rand(80, MAP - 80), q1 = R(), q2 = R(), q3 = R(), sz0 = rand(42, 60), rot = rand(0, TAU), t = terr(x, y);
        if (t !== 3 && t !== 5 && t !== 6) continue;
        const f = fbm(x / 700 + 90, y / 700 + 40, 2); let pr = t === 6 ? .06 : (f > .5 ? .85 : .12); if (POIS.some(p => dist(x, y, p.x, p.y) < p.r + 60)) pr *= .25; if (q1 > pr) continue;
        if (bldAt(x, y, 45) || plazaNear(x, y, 40)) continue;
        const type = t === 6 ? 'cactus' : t === 5 ? 'pine' : (q2 < .15 ? 'pine' : 'tree'), sz = type === 'cactus' ? 30 : sz0;
        if (propNear(x, y, sz * .9)) continue;
        const spr = type === 'cactus' ? SPR.cactus[0] : type === 'pine' ? (t === 5 ? SPR.pineSnow[0] : SPR.pine[0]) : (q3 < .06 ? SPR.tree[4] : SPR.tree[Math.floor(q3 * 4) % 4]);
        addProp({ type, x, y, r: type === 'cactus' ? 17 : sz * .34, size: sz, hp: type === 'cactus' ? 120 : 200, max: type === 'cactus' ? 120 : 200, spr, rot }); placed++;
      }
      tries = 0; placed = 0;
      while (tries++ < 3000 && placed < 300) { const x = rand(80, MAP - 80), y = rand(80, MAP - 80), sz = rand(24, 46), v = R(), rot = rand(0, TAU), t = terr(x, y); if (t !== 3 && t !== 5 && t !== 6 && t !== 2) continue; if (bldAt(x, y, 50) || plazaNear(x, y, 50)) continue; if (propNear(x, y, sz + 10)) continue;
        const L = t === 6 ? SPR.rockD : SPR.rock; addProp({ type: 'rock', x, y, r: sz * .85, size: sz, hp: 300, max: 300, spr: L[Math.floor(v * L.length) % L.length], rot }); placed++; }
      for (const p of POIS) { let k = 0; for (let a = 0; a < 30 && k < 5; a++) { const [ux, uy] = unitRand(), r = rand(160, p.r + 140), rot = rand(-.3, .3), x = p.x + ux * r, y = p.y + uy * r; if (terr(x, y) < 2 || bldAt(x, y, 40) || plazaNear(x, y, 30) || propNear(x, y, 40)) continue; addProp({ type: 'crate', x, y, r: 21, size: 22, hp: 150, max: 150, spr: SPR.crate[0], rot }); k++; } }
      tries = 0;
      while (tries++ < 6000 && bushes.length < 520) { const x = rand(80, MAP - 80), y = rand(80, MAP - 80), r = rand(30, 38), q = R(), rot = rand(0, TAU), v = R(), t = terr(x, y); if (t !== 3 && t !== 5 && t !== 6) continue; if (t === 6 && q < .7) continue; if (bldAt(x, y, 30) || plazaNear(x, y, 20)) continue; if (bushes.some(b => dist(b.x, b.y, x, y) < b.r + r)) continue;
        const L = t === 5 ? SPR.bushSnow : t === 6 ? SPR.bushD : SPR.bush; bushes.push({ x, y, r, rot, spr: L[Math.floor(v * L.length) % L.length] }); }
      for (let i = 0, c = 0; i < 800 && c < 34; i++) { const x = rand(300, MAP - 300), y = rand(300, MAP - 300); if (terr(x, y) < 3 || terr(x, y) === 7 || bldAt(x, y, 40) || propNear(x, y, 30)) continue; chests.push({ x, y, open: false, bld: null }); c++; }
      for (let i = 0, c = 0; i < 1200 && c < 80; i++) { const x = rand(300, MAP - 300), y = rand(300, MAP - 300); if (terr(x, y) < 2 || bldAt(x, y, 30) || propNear(x, y, 25)) continue; spawnLoot(x, y, null); c++; }
      miniCv = mkc(420, 420); const m = miniCv.getContext('2d'); m.drawImage(terrainCv, 0, 0, 420, 420); const k = 420 / MAP;
      for (const b of buildings) { m.fillStyle = b.roof; m.fillRect(b.x * k, b.y * k, Math.max(2, b.w * k), Math.max(2, b.h * k)); }
      clouds = []; for (let i = 0; i < 14; i++) clouds.push({ x: rand(0, MAP), y: rand(0, MAP), r: rand(350, 650), vx: rand(14, 26), vy: rand(4, 10) });
      worldSum = (walls.length * 7 + props.length * 13 + items.length * 17 + chests.length * 19 + POIS.length * 23) + walls.reduce((a, w) => (a + w.x * 3 + w.y) | 0, 0) + props.reduce((a, p) => (a + Math.round(p.x) + Math.round(p.y) * 3) | 0, 0);
      R = Math.random;
    }
    function genPOI(p, tc) {
      const th = THEMES[p.city ? 'city' : p.bio];
      tc.fillStyle = 'rgba(0,0,0,.16)'; circ(tc, p.x + 4, p.y + 6, 134); tc.fillStyle = th.plaza; circ(tc, p.x, p.y, 128);
      tc.strokeStyle = 'rgba(0,0,0,.09)'; tc.lineWidth = 3; for (let r = 30; r < 128; r += 24) { tc.beginPath(); tc.arc(p.x, p.y, r, 0, TAU); tc.stroke(); }
      for (let a = 0; a < 16; a++) { tc.beginPath(); tc.moveTo(p.x + Math.cos(a / 16 * TAU) * 44, p.y + Math.sin(a / 16 * TAU) * 44); tc.lineTo(p.x + Math.cos(a / 16 * TAU) * 126, p.y + Math.sin(a / 16 * TAU) * 126); tc.stroke(); }
      tc.fillStyle = '#8f98a3'; circ(tc, p.x, p.y, 42); tc.fillStyle = '#5fcbe6'; circ(tc, p.x, p.y, 33); tc.fillStyle = 'rgba(255,255,255,.45)'; circ(tc, p.x - 9, p.y - 9, 9); tc.fillStyle = '#a9b1bb'; circ(tc, p.x, p.y, 9);
      if (p.city) { tc.strokeStyle = '#ff3df2'; tc.lineWidth = 4; tc.beginPath(); tc.arc(p.x, p.y, 122, 0, TAU); tc.stroke(); }
      addProp({ type: 'fountain', x: p.x, y: p.y, r: 42, size: 42, hp: 1e9, max: 1e9, spr: null, rot: 0 });
      p.blds = []; const n = p.city ? randi(7, 9) : randi(5, 7); let t = 0;
      while (p.blds.length < n && t++ < 500) {
        const w = Math.round((p.city ? rand(260, 400) : rand(170, 290)) / 10) * 10, h = Math.round((p.city ? rand(240, 380) : rand(160, 260)) / 10) * 10;
        const [ux, uy] = unitRand(), rr2 = rand(190, p.r + 40); const x = Math.round((p.x + ux * rr2 - w / 2) / 10) * 10, y = Math.round((p.y + uy * rr2 - h / 2) / 10) * 10;
        if (buildings.some(b => x < b.x + b.w + 70 && x + w + 70 > b.x && y < b.y + b.h + 70 && y + h + 70 > b.y)) continue;
        if (rectCircle(x - 30, y - 30, w + 60, h + 60, p.x, p.y, 135)) continue;
        let ok = true; for (const [qx, qy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h], [x + w / 2, y + h / 2], [x + w / 2, y], [x, y + h / 2], [x + w, y + h / 2], [x + w / 2, y + h]]) if (terr(qx, qy) < 3) ok = false;
        if (!ok) continue; p.blds.push(makeBuilding(x, y, w, h, th, tc, p));
      }
    }
    function makeBuilding(x, y, w, h, th, tc, p) {
      const T = 14, DW = 64; const b = { x, y, w, h, roof: pick(th.roofs), neon: th.neon ? pick(th.neon) : null, alpha: 1, doors: [], poi: p };
      tc.fillStyle = 'rgba(0,0,0,.25)'; tc.fillRect(x + 7, y + 9, w, h);
      tc.fillStyle = pick(th.floors); tc.fillRect(x, y, w, h);
      tc.strokeStyle = 'rgba(0,0,0,.13)'; tc.lineWidth = 2; tc.beginPath(); for (let i = x + 32; i < x + w; i += 32) { tc.moveTo(i, y); tc.lineTo(i, y + h); } if (!th.planks) for (let j = y + 32; j < y + h; j += 32) { tc.moveTo(x, j); tc.lineTo(x + w, j); } tc.stroke();
      tc.fillStyle = pick(['#c0392b', '#2e86c1', '#8e44ad', '#d68910', '#1e8449', '#b03a6e']); tc.globalAlpha = .5; rr(tc, x + w * .3, y + h * .3, w * .4, h * .4, 12); tc.fill(); tc.globalAlpha = 1;
      const ds = new Set([pick(['t', 'b', 'l', 'r'])]); const q = R(), s2 = pick(['t', 'b', 'l', 'r']); if (q < .75) ds.add(s2);
      const wo = { mat: th.mat, col: th.wall, hp: th.hp };
      const hs = (yy, side, ny) => { const d = Math.round(rand(x + 40, x + w - 40 - DW)); if (ds.has(side)) { addWall(x, yy, d - x, T, wo); addWall(d + DW, yy, x + w - d - DW, T, wo); b.doors.push({ x: d + DW / 2, y: yy + T / 2, nx: 0, ny }); tc.fillStyle = 'rgba(120,60,40,.55)'; tc.fillRect(d + 6, ny < 0 ? yy - 26 : yy + T + 4, DW - 12, 22); } else addWall(x, yy, w, T, wo); };
      const vs = (xx, side, nx) => { const y0 = y + T, y1 = y + h - T, d = Math.round(rand(y0 + 30, y1 - 30 - DW)); if (ds.has(side)) { addWall(xx, y0, T, d - y0, wo); addWall(xx, d + DW, T, y1 - d - DW, wo); b.doors.push({ x: xx + T / 2, y: d + DW / 2, nx, ny: 0 }); tc.fillStyle = 'rgba(120,60,40,.55)'; tc.fillRect(nx < 0 ? xx - 26 : xx + T + 4, d + 6, 22, DW - 12); } else addWall(xx, y0, T, y1 - y0, wo); };
      hs(y, 't', -1); hs(y + h - T, 'b', 1); vs(x, 'l', -1); vs(x + w - T, 'r', 1);
      let iw = null;
      if (w >= 300 || h >= 300) { if (w >= h) { const xx = x + Math.round(w / 20) * 10, y0 = y + T, y1 = y + h - T, d = Math.round((y0 + y1) / 2 - DW / 2); addWall(xx, y0, T, d - y0, wo); addWall(xx, d + DW, T, y1 - d - DW, wo); iw = { v: true, c: xx }; } else { const yy = y + Math.round(h / 20) * 10, x0 = x + T, x1 = x + w - T, d = Math.round((x0 + x1) / 2 - DW / 2); addWall(x0, yy, d - x0, T, wo); addWall(d + DW, yy, x1 - d - DW, T, wo); iw = { v: false, c: yy }; } }
      const spot = () => { for (let k = 0; k < 20; k++) { const cx = rand(x + 45, x + w - 45), cy = rand(y + 45, y + h - 45); if (iw && Math.abs((iw.v ? cx : cy) - iw.c) < 45) continue; return [cx, cy]; } return [x + w * .25, y + h * .5]; };
      const nC = p.city ? 2 : 1; for (let i = 0; i < nC; i++) { const [cx, cy] = spot(); chests.push({ x: cx, y: cy, open: false, bld: b }); }
      const nL = randi(1, 2); for (let i = 0; i < nL; i++) { const [cx, cy] = spot(); spawnLoot(cx, cy, b); }
      buildings.push(b); return b;
    }

    /* ---------- loot ---------- */
    const randomGun = boost => { const type = wpick(boost ? { ar: 30, smg: 22, shotgun: 22, pistol: 14, sniper: 9, rocket: 4 } : { ar: 30, smg: 22, shotgun: 22, pistol: 18, sniper: 8, rocket: 1.5 }); let rarity = +wpick(boost ? { 0: 10, 1: 32, 2: 32, 3: 19, 4: 7 } : { 0: 42, 1: 30, 2: 18, 3: 8, 4: 2 }); if (type === 'rocket') rarity = Math.max(3, rarity); return { kind: 'gun', type, rarity, mag: GUNS[type].mag }; };
    const randomHeal = () => { const type = wpick({ bandage: 30, medkit: 14, mini: 36, big: 20 }); return { kind: 'heal', type, count: HEALS[type].give }; };
    const ammoFor = at => ({ kind: 'ammo', atype: at, count: AMMO_GIVE[at] });
    const strip = it => { const o = {}; for (const k of ['kind', 'type', 'rarity', 'mag', 'count', 'atype', 'mat']) if (it[k] != null) o[k] = it[k]; return o; };
    function spawnItem(x, y, o, bld, vx = 0, vy = 0, id) {
      const it = Object.assign(strip(o), { id: id || ++IID, x, y, vx, vy, age: 1, bld: bld || null, dead: false });
      if (id && id > IID) IID = id;
      items.push(it); IBYID.set(it.id, it);
      if (MP.role === 'host' && MP.live) MP.ev({ k: 'i+', id: it.id, x: Math.round(x), y: Math.round(y), vx: Math.round(vx), vy: Math.round(vy), o: strip(it), b: bld ? buildings.indexOf(bld) : -1 });
      return it;
    }
    function removeItem(it) { if (!it || it.dead) return; it.dead = true; IBYID.delete(it.id); if (MP.role === 'host' && MP.live) MP.ev({ k: 'i-', id: it.id }); }
    const spawnLoot = (x, y, bld) => { const r = R(); if (r < .55) { const g = randomGun(false); spawnItem(x, y, g, bld); spawnItem(x + rand(-22, 22), y + rand(14, 24), ammoFor(GUNS[g.type].ammo), bld); } else if (r < .85) spawnItem(x, y, randomHeal(), bld); else spawnItem(x, y, ammoFor(pick(['light', 'med', 'shell', 'heavy', 'light', 'med', 'shell', 'heavy', 'rocket'])), bld); };
    const pop = (x, y, o, bld) => { const a = rand(0, TAU), s = rand(120, 220); const it = spawnItem(x, y, o, bld, Math.cos(a) * s, Math.sin(a) * s); it.age = 0; return it; };
    const itemName = it => { if (it.kind === 'gun') return RAR.names[it.rarity] + ' ' + GUNS[it.type].name; if (it.kind === 'heal') return HEALS[it.type].name + (it.count > 1 ? ' ×' + it.count : ''); if (it.kind === 'ammo') return AMMO_NAME[it.atype] + ' ×' + it.count; if (it.kind === 'mats') return it.mat[0].toUpperCase() + it.mat.slice(1) + ' ×' + it.count; return ''; };
    const itemCol = it => { if (it.kind === 'gun') return RAR.col[it.rarity]; if (it.kind === 'heal') return RAR.col[HEALS[it.type].rar]; return '#e6e6e6'; };
    function giveItem(e, it) {
      if (it.kind === 'ammo') { e.ammo[it.atype] = Math.min(999, e.ammo[it.atype] + it.count); return true; }
      if (it.kind === 'mats') { e.mats[it.mat] = Math.min(999, e.mats[it.mat] + it.count); return true; }
      if (it.kind === 'heal') { for (let i = 0; i < 5; i++) { const s = e.inv[i]; if (s && s.kind === 'heal' && s.type === it.type) { const room = HEALS[it.type].stack - s.count; if (room > 0) { const m = Math.min(room, it.count); s.count += m; it.count -= m; if (it.count <= 0) return true; } } } }
      for (let i = 0; i < 5; i++) if (!e.inv[i]) { e.inv[i] = strip(it); return true; }
      return false;
    }
    function openChest(c, e) {
      if (c.open) return; c.open = true; sx('chest', c.x, c.y); burst(c.x, c.y, 26, '#ffd84a', 260, .8, 4); ring(c.x, c.y, '#ffe27a');
      if (MP.role === 'client') return;
      if (MP.role === 'host' && MP.live) MP.ev({ k: 'c', i: chests.indexOf(c) });
      const g = randomGun(true); pop(c.x, c.y, g, c.bld); pop(c.x, c.y, ammoFor(GUNS[g.type].ammo), c.bld); if (Math.random() < .65) pop(c.x, c.y, randomHeal(), c.bld); pop(c.x, c.y, { kind: 'mats', mat: pick(MATS), count: 30 }, c.bld);
    }
    function dropSlot(e, i) { const it = e.inv[i]; if (!it) return; e.inv[i] = null; if (MP.role === 'client') { MP.send({ k: 'd', o: it, x: Math.round(e.x), y: Math.round(e.y) }); return; } const o = pop(e.x, e.y, it, bldAt(e.x, e.y)); o.noAuto = e === player; }

    /* ---------- entities ---------- */
    let ents = [], ENT = new Map(), player = null, bullets = [], parts = [], nums = [], feed = [], toasts = [], bus = null, storm = null, time = 0, matchT = 0, buildMode = false, ghost = null, shake = 0, showMap = false, banner = null, bigMsg = null, spectate = null, overT = -1, hitm = 0, hurt = 0, endInfo = null, sfxN = 0, lastPOI = null, MODE = 1, outTeams = new Set(), myDeath = null, statsDone = false;
    const cam = { x: MAP / 2, y: MAP / 2, zoom: .3 };
    const keys = {}, mouse = { x: 0, y: 0, down: false, rdown: false, on: false };
    const makeEnt = (id, name, color, isBot, team) => ({ id, name, color, dark: shade(color, -.35), isBot, remote: false, team: team | 0, down: false, revP: 0, revBy: null, reviving: null, downBy: null, downW: '', follow: null, fdel: 0, offX: 0, offY: 0, x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, ta: 0, r: 16, hp: 100, sh: 0, ang: 0, alive: true, state: 'bus', z: 1, inv: [null, null, null, null, null], sel: 0, ammo: { light: 0, med: 0, shell: 0, heavy: 0, rocket: 0 }, mats: { wood: 0, stone: 0, metal: 0 }, kills: 0, cool: 0, reload: 0, reloadMax: 1, using: null, swing: 0, hitT: 0, lastHitBy: null, lastHitT: -99, flash: 0, matSel: 0, buildCD: 0, inBush: false, disp: null,
      think: Math.random() * .3, target: null, canSee: false, goal: null, nav: null, strafe: 1, strafeT: 0, stuckT: .5, sx: 0, sy: 0, detour: 0, ddx: 0, ddy: 0, seenT: 0, react: .45 + Math.random() * .4, skill: .07 + Math.random() * .1, sight: 650 + Math.random() * 150, dropT: 0, dropX: 0, dropY: 0, pickT: 0, lsx: 0, lsy: 0, lst: -99, ignore: new Set() });
    const curItem = e => e.sel > 0 ? e.inv[e.sel - 1] : null;
    /* teams */
    const isMate = (a, b) => !!(a && b && a !== b && a.team === b.team);
    const standing = t => ents.some(o => o.team === t && o.alive && !o.down);
    const mates = e => ents.filter(o => o !== e && o.team === e.team);
    const standingMate = e => { let best = null, bd = 1e9; for (const o of ents) if (isMate(e, o) && o.alive && !o.down) { const d = dist(e.x, e.y, o.x, o.y); if (d < bd) { bd = d; best = o; } } return best; };
    const downedMateNear = (e, r) => { let best = null, bd = r; for (const o of ents) if (isMate(e, o) && o.alive && o.down) { const d = dist(e.x, e.y, o.x, o.y); if (d < bd) { bd = d; best = o; } } return best; };
    const teamsLeft = () => { const s = new Set(); for (const o of ents) if (o.alive) s.add(o.team); return s; };
    const curGun = e => { const it = curItem(e); return it && it.kind === 'gun' ? it : null; };
    /* what an entity is holding, also for players whose inventory lives on another phone */
    const held = e => { if (e.disp == null) return curItem(e); const c = e.disp; if (c >= 10 && c < 40) return { kind: 'gun', type: GTYPES[Math.floor((c - 10) / 5)], rarity: (c - 10) % 5 }; if (c >= 40) return { kind: 'heal', type: HTYPES[c - 40] }; return null; };
    const heldCode = e => { const it = curItem(e); if (!it) return 0; if (it.kind === 'gun') return 10 + GTYPES.indexOf(it.type) * 5 + it.rarity; if (it.kind === 'heal') return 40 + HTYPES.indexOf(it.type); return 0; };
    function selectSlot(e, i) { if (e.sel === i || e.down) return; e.sel = i; e.reload = 0; e.using = null; e.cool = Math.max(e.cool, .18); }
    function startReload(e) { const it = curGun(e); if (!it || e.reload > 0 || e.down) return; const g = GUNS[it.type]; if (it.mag >= g.mag) return; if (e.ammo[g.ammo] <= 0) { if (e === player) toast('No ' + AMMO_NAME[g.ammo] + '!', '#ff8a8a'); return; } e.reload = e.reloadMax = g.reload * (1 - .06 * it.rarity); e.using = null; if (e === player) sx('reload'); }
    function finishReload(e) { const it = curGun(e); if (!it) return; const g = GUNS[it.type], take = Math.min(g.mag - it.mag, e.ammo[g.ammo]); it.mag += take; e.ammo[g.ammo] -= take; }
    function startUse(e, slot) { const it = e.inv[slot]; if (!it || it.kind !== 'heal' || e.using || e.down) return; const h = HEALS[it.type]; if (h.hp && e.hp >= h.cap) { if (e === player) toast(e.hp >= 100 ? 'Health is full' : 'Can\'t heal above ' + h.cap + ' with this', '#ffd27a'); return; } if (h.sh && e.sh >= h.cap) { if (e === player) toast(e.sh >= 100 ? 'Shield is full' : 'Mini shields only go to 50', '#ffd27a'); return; } e.using = { slot, t: 0, dur: h.time }; e.reload = 0; }
    function finishUse(e) { const u = e.using; e.using = null; const it = e.inv[u.slot]; if (!it || it.kind !== 'heal') return; const h = HEALS[it.type]; if (h.hp) e.hp = Math.min(h.cap, e.hp + h.hp); if (h.sh) e.sh = Math.min(h.cap, e.sh + h.sh); it.count--; if (it.count <= 0) e.inv[u.slot] = null; sx(h.sh ? 'shield' : 'heal', e.x, e.y); burst(e.x, e.y, 14, h.sh ? '#5cc8ff' : '#7dff8a', 120, .6, 3); if (e === player && MP.role === 'client') { MP.send({ k: 'h', hp: e.hp, sh: e.sh }); MP.healT = time; } }
    function useAction(e) { if (e.down) return; if (e.sel === 0) swing(e); else { const it = curItem(e); if (!it) return; if (it.kind === 'gun') fire(e); else if (it.kind === 'heal' && !e.using) startUse(e, e.sel - 1); } }
    function drop(e) { if (e.state !== 'bus') return; e.state = 'glide'; e.z = 1; e.x = bus.x; e.y = bus.y; e.tx = e.x; e.ty = e.y; const l = dist(bus.x0, bus.y0, bus.x1, bus.y1); e.vx = (bus.x1 - bus.x0) / l * 120; e.vy = (bus.y1 - bus.y0) / l * 120; if (e === player) { sx('jump'); buildMode = false; } }
    function move(e, mx, my, dt) {
      let sp = e.state === 'glide' ? 310 : 225;
      if (e.state === 'ground') { const t = terr(e.x, e.y); if (t === 0) sp *= .5; else if (t === 1) sp *= .72; if (e.using) sp *= .45; if (e.down) sp *= .36; else if (e.reviving) sp *= .3; if (e === player && mouse.rdown) sp *= .7; }
      const k = Math.min(1, dt * (e.state === 'glide' ? 3 : 14)); e.vx += (mx * sp - e.vx) * k; e.vy += (my * sp - e.vy) * k;
      e.x += e.vx * dt; e.y += e.vy * dt;
      if (e.state === 'ground') { query(e.x - 70, e.y - 70, e.x + 70, e.y + 70, QB); for (let it = 0; it < 2; it++) for (const o of QB) { if (o.isWall) collideRect(e, o); else if (o.isProp) collideCircle(e, o); } }
      e.x = clamp(e.x, 30, MAP - 30); e.y = clamp(e.y, 30, MAP - 30);
    }
    function collideRect(e, w) { const cx = clamp(e.x, w.x, w.x + w.w), cy = clamp(e.y, w.y, w.y + w.h), dx = e.x - cx, dy = e.y - cy, d2 = dx * dx + dy * dy; if (d2 >= e.r * e.r) return; if (d2 > 1e-6) { const d = Math.sqrt(d2); e.x += dx / d * (e.r - d); e.y += dy / d * (e.r - d); } else { const l = e.x - w.x, r = w.x + w.w - e.x, t = e.y - w.y, b = w.y + w.h - e.y, m = Math.min(l, r, t, b); if (m === l) e.x = w.x - e.r; else if (m === r) e.x = w.x + w.w + e.r; else if (m === t) e.y = w.y - e.r; else e.y = w.y + w.h + e.r; } }
    function collideCircle(e, o) { const dx = e.x - o.x, dy = e.y - o.y, d = Math.sqrt(dx * dx + dy * dy), m = e.r + o.r; if (d < m && d > 1e-4) { e.x = o.x + dx / d * m; e.y = o.y + dy / d * m; } }
    function segRect(x0, y0, x1, y1, r) { let t0 = 0, t1 = 1; const dx = x1 - x0, dy = y1 - y0;
      if (Math.abs(dx) < 1e-9) { if (x0 < r.x || x0 > r.x + r.w) return -1; } else { let a = (r.x - x0) / dx, b = (r.x + r.w - x0) / dx; if (a > b) { const t = a; a = b; b = t; } t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) return -1; }
      if (Math.abs(dy) < 1e-9) { if (y0 < r.y || y0 > r.y + r.h) return -1; } else { let a = (r.y - y0) / dy, b = (r.y + r.h - y0) / dy; if (a > b) { const t = a; a = b; b = t; } t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) return -1; }
      return t0; }
    function segCircle(x0, y0, x1, y1, cx, cy, r) { const dx = x1 - x0, dy = y1 - y0, fx = x0 - cx, fy = y0 - cy, a = dx * dx + dy * dy, b = 2 * (fx * dx + fy * dy), c = fx * fx + fy * fy - r * r; if (c < 0) return 0; if (a < 1e-9) return -1; let disc = b * b - 4 * a * c; if (disc < 0) return -1; disc = Math.sqrt(disc); const t = (-b - disc) / (2 * a); return t >= 0 && t <= 1 ? t : -1; }
    function los(x0, y0, x1, y1) { query(Math.min(x0, x1) - 10, Math.min(y0, y1) - 10, Math.max(x0, x1) + 10, Math.max(y0, y1) + 10, QB); for (const o of QB) { if (o.isWall) { if (segRect(x0, y0, x1, y1, o) >= 0) return false; } else if (o.isProp) { if (segCircle(x0, y0, x1, y1, o.x, o.y, o.r * .9) >= 0) return false; } } return true; }
    function shoot(e, type, rarity, angs, x, y, cosmetic) {
      const g = GUNS[type];
      for (const a of angs) bullets.push({ x, y, vx: Math.cos(a) * g.speed, vy: Math.sin(a) * g.speed, dmg: g.dmg * RAR.mult[rarity] * (e.isBot ? .72 : 1), owner: e, d: 0, range: g.range, fall: (g.pellets || 1) > 1, wname: RAR.names[rarity] + ' ' + g.name, col: type === 'sniper' ? '#bff0ff' : type === 'rocket' ? '#ffb070' : '#fff2a8', cos: !!cosmetic, rocket: type === 'rocket' });
      e.flash = .06;
      sx(type, e.x, e.y);
      if (MP.role === 'host' && MP.live && !cosmetic) MP.shots.push([e.id, Math.round(x), Math.round(y), GTYPES.indexOf(type), ...angs.map(a => Math.round(a * 1000))]);
    }
    function fire(e) {
      const s = curGun(e); if (!s || e.down) return; const g = GUNS[s.type];
      if (e.cool > 0 || e.reload > 0) return;
      if (s.mag <= 0) { if (e.ammo[g.ammo] > 0) startReload(e); else if (e === player) toast('Out of ammo!', '#ff8a8a'); e.cool = .3; return; }
      e.using = null; s.mag--; e.cool = 1 / g.rate + (e.isBot ? .02 + Math.random() * .16 : 0);
      const moving = Math.hypot(e.vx, e.vy) > 60; let sp = g.spread * (moving ? 1.4 : 1); if (e === player && (mouse.rdown || touchAds())) sp *= .5;
      const mx = e.x + Math.cos(e.ang) * 30, my = e.y + Math.sin(e.ang) * 30, n = g.pellets || 1;
      let base = e.ang; if (e.isBot) base += (Math.random() * 2 - 1) * e.skill * (n > 1 ? .5 : 1);
      const angs = []; for (let i = 0; i < n; i++) angs.push(base + (n > 1 ? (Math.random() * 2 - 1) * sp : (Math.random() + Math.random() - 1) * sp));
      const client = MP.role === 'client' && e === player;
      shoot(e, s.type, s.rarity, angs, mx, my, client);
      if (client) MP.send({ k: 'f', x: Math.round(mx), y: Math.round(my), t: GTYPES.indexOf(s.type), r: s.rarity, a: angs.map(a => Math.round(a * 1000)) });
      if (e === player) shake = Math.max(shake, g.kick);
      if (s.mag === 0 && e.ammo[g.ammo] > 0) startReload(e);
    }
    function swing(e) {
      if (e.cool > 0 || e.down) return; e.cool = .42; e.swing = 1; e.using = null;
      if (MP.role === 'client' && e === player) { MP.send({ k: 'w', a: Math.round(e.ang * 1000) }); sx('whoosh', e.x, e.y); return; }
      swingHit(e);
    }
    function swingHit(e) {
      const hx = e.x + Math.cos(e.ang) * 36, hy = e.y + Math.sin(e.ang) * 36;
      for (const o of ents) if (o !== e && !isMate(e, o) && o.alive && o.state === 'ground' && dist(hx, hy, o.x, o.y) < o.r + 20) { damage(o, 20, e, 'Pickaxe'); sx('pick', hx, hy); return; }
      query(hx - 50, hy - 50, hx + 50, hy + 50, QB); let best = null, bd = 1e9;
      for (const o of QB) { let d; if (o.isWall) { const qx = clamp(hx, o.x, o.x + o.w), qy = clamp(hy, o.y, o.y + o.h); d = dist(hx, hy, qx, qy); if (d < 24 && d < bd) { bd = d; best = o; } } else if (o.isProp && o.type !== 'fountain') { d = dist(hx, hy, o.x, o.y) - o.r; if (d < 22 && d < bd) { bd = d; best = o; } } }
      sx(best ? 'pick' : 'whoosh', hx, hy);
      if (!best) return;
      let m, amt, nx = hx, ny = hy;
      if (best.isWall) { m = best.mat; amt = best.built ? 3 : 5; damageWall(best, best.built ? 60 : 45, hx, hy); }
      else { m = best.type === 'rock' ? 'stone' : best.type === 'crate' ? 'metal' : 'wood'; amt = best.type === 'cactus' ? 5 : 6 + Math.floor(Math.random() * 4); nx = best.x; ny = best.y - best.size * .6; damageProp(best, 55, hx, hy); }
      e.mats[m] = Math.min(999, e.mats[m] + amt);
      if (e === player) nums.push({ x: nx, y: ny, v: '+' + amt, col: MAT_COL[m], life: .9, vx: rand(-20, 20), vy: -70, icon: m });
      else if (e.remote) MP.to(e.id, { k: 'm', m, n: amt, x: Math.round(nx), y: Math.round(ny) });
    }
    function damage(e, d, src, wname, stormHit) {
      if (!e.alive) return; if (isMate(e, src)) return; d = Math.round(d); let shd = 0, hd = 0;
      if (!stormHit && e.sh > 0) { shd = Math.min(e.sh, d); e.sh -= shd; d -= shd; }
      if (d > 0) { hd = d; e.hp -= d; }
      e.hitT = 2; if (e === player) hurt = Math.max(hurt, .5);
      if (src && src !== e) { e.lastHitBy = src; e.lastHitT = time; }
      if (src === player) { hitm = .18; if (shd) nums.push({ x: e.x + rand(-10, 10), y: e.y - 20, v: shd, col: '#6fd0ff', life: .9, vx: rand(-30, 30), vy: -80 }); if (hd) nums.push({ x: e.x + rand(-10, 10), y: e.y - 26, v: hd, col: e.down ? '#ff8a8a' : '#ffffff', life: .9, vx: rand(-30, 30), vy: -90 }); sx(shd ? 'shieldhit' : 'hit'); }
      else if (src && src.remote) MP.to(src.id, { k: 'n', x: Math.round(e.x), y: Math.round(e.y), s: shd, h: hd });
      if (e.remote) MP.to(e.id, { k: 'o', h: Math.round(e.hp), s: Math.round(e.sh) });
      if (!stormHit) burst(e.x, e.y, 6, shd ? '#6fd0ff' : '#ffe08a', 140, .35, 3);
      if (e.isBot && !e.down && src && src !== e && e.buildCD <= 0 && Math.random() < .3) { const mi = MATS.findIndex(m => e.mats[m] >= 10); if (mi >= 0) { e.matSel = mi; placeWall(e, wallSpot(e, Math.atan2(src.y - e.y, src.x - e.x))); e.buildCD = 1.5; } }
      if (e.hp <= 0) { if (!e.down && MODE > 1 && standingMate(e)) knock(e, src, wname); else kill(e, src, wname); }
    }
    /* team modes: at 0 HP you're knocked (crawl, bleed out) until a teammate revives you, or your whole team is down */
    function knock(e, src, wname) {
      e.down = true; e.hp = 100; e.sh = 0; e.using = null; e.reload = 0; e.reviving = null; e.revP = 0; e.downBy = src && src !== e ? src : null; e.downW = wname || ''; e.sel = 0;
      burst(e.x, e.y, 18, '#ff6b6b', 200, .6, 4);
      const f = { k: src && src !== e ? src.name : e.name, v: e.name, w: wname || '', t: 6, me: src === player || e === player || isMate(player, e), kn: true };
      feed.unshift(f); if (feed.length > 6) feed.pop();
      if (MP.role === 'host' && MP.live) MP.ev({ k: 'f', a: f.k, v: f.v, w: f.w, ki: src ? src.id : '', vi: e.id, kn: 1 });
      if (src === player) { bigMsg = { t: 2, s: 'KNOCKED ' + e.name.toUpperCase(), c: '#ffb36b' }; sx('elim'); }
      else if (src && src.remote && src !== e) MP.to(src.id, { k: 'e', v: e.name, kn: 1 });
      if (e === player) { buildMode = false; bigMsg = { t: 3, s: 'YOU\'RE KNOCKED! CRAWL TO A TEAMMATE', c: '#ff8a8a' }; sx('knock'); }
      else if (isMate(player, e)) { toast(e.name + ' is down! Go revive them', '#ff8a8a'); sx('knock'); }
    }
    function revive(t, by) {
      t.down = false; t.hp = 30; t.sh = 0; t.revP = 0; t.lastHitBy = null; if (by) by.reviving = null;
      burst(t.x, t.y, 22, '#7dff8a', 180, .7, 4); ring(t.x, t.y, '#7dff8a');
      if (t === player) { bigMsg = { t: 2, s: 'REVIVED!', c: '#7dff8a' }; sx('revive'); } else if (by === player || isMate(player, t)) { toast(t.name + ' is back up!', '#7dff8a'); sx('revive'); }
      if (t.remote) MP.to(t.id, { k: 'o', h: 30, s: 0 });
    }
    function kill(e, src, wname, quiet) {
      if (!e.alive) return;
      e.alive = false; e.down = false; e.hp = 0; e.using = null; e.reviving = null; e.revP = 0; burst(e.x, e.y, 30, e.color, 260, .9, 5); ring(e.x, e.y, '#ffffff');
      const b = bldAt(e.x, e.y);
      for (let i = 0; i < 5; i++) if (e.inv[i]) pop(e.x, e.y, e.inv[i], b);
      for (const a in e.ammo) if (e.ammo[a] > 0) pop(e.x, e.y, { kind: 'ammo', atype: a, count: e.ammo[a] }, b);
      for (const m of MATS) if (e.mats[m] > 0) pop(e.x, e.y, { kind: 'mats', mat: m, count: Math.min(e.mats[m], 120) }, b);
      e.inv = [null, null, null, null, null];
      if (src && src !== e && !isMate(src, e)) src.kills++;
      const f = { k: src && src !== e ? src.name : (wname === 'Storm' ? 'The Storm' : e.name), v: e.name, w: wname || '', t: 6, me: src === player || e === player || isMate(player, e) };
      feed.unshift(f); if (feed.length > 6) feed.pop();
      if (MP.role === 'host' && MP.live) MP.ev({ k: 'f', a: f.k, v: f.v, w: f.w, ki: src ? src.id : '', vi: e.id });
      if (src === player && e !== player) { bigMsg = { t: 2, s: 'ELIMINATED ' + e.name.toUpperCase(), c: '#ffdd55' }; sx('elim'); }
      else if (src && src.remote && src !== e) MP.to(src.id, { k: 'e', v: e.name });
      if (e === player) { myDeath = { by: src && src !== e ? src.name : null, w: wname, t: matchT }; sx('dead'); const m = standingMate(e); spectate = m || (src && src !== e && src.alive ? src : null); if (m) bigMsg = { t: 3, s: 'YOU\'RE OUT — SPECTATING ' + m.name.toUpperCase(), c: '#fff' }; }
      else if (e.remote) MP.to(e.id, { k: 'x', by: src && src !== e ? src.name : '', w: wname || '', kid: src ? src.id : '' });
      if (spectate === e) spectate = standingMate(e) || (src && src.alive ? src : null);
      if (!quiet) teamCheck(e.team, src, wname);
    }
    /* a team is out once nobody on it is standing: downed teammates are eliminated too, then check for a winner */
    function teamCheck(t, src, wname) {
      if (standing(t) || outTeams.has(t)) return;
      outTeams.add(t);
      for (const o of ents) if (o.team === t && o.alive) kill(o, o.downBy || src, o.downW || wname, true);
      const left = teamsLeft(), place = left.size + 1;
      for (const o of ents) if (o.team === t) { if (o === player) teamLost(place); else if (o.remote) MP.to(o.id, { k: 'tx', p: place }); }
      if (left.size === 1) teamWon([...left][0]);
    }
    function teamLost(place) { if (endInfo) return; const d = myDeath || {}; endInfo = { win: false, place, by: d.by || null, w: d.w, t: d.t != null ? d.t : matchT }; overT = 1.6; saveStats(false); }
    function teamWon(t) {
      const mem = ents.filter(o => o.team === t), w = mem.find(o => o.alive) || mem[0];
      for (const o of mem) { if (o === player) { if (!endInfo) { endInfo = { win: true, place: 1, t: matchT }; overT = 1.4; sx('win'); saveStats(true); } } else if (o.remote) MP.to(o.id, { k: 'v' }); }
      if (MP.role === 'host' && MP.live) MP.ev({ k: 'end', n: w ? (mem.length > 1 ? w.name + '\'s team' : w.name) : '?', id: w ? w.id : '', t });
    }
    function damageWall(w, d, x, y) { w.hp -= d; burst(x, y, 5, w.col, 150, .4, 3); if (MP.role === 'host') MP.dirtyW.add(w); if (w.hp <= 0) destroyWall(w); }
    function destroyWall(w) { if (w.dead) return; w.dead = true; gridRemove(w); const i = walls.indexOf(w); if (i >= 0) walls.splice(i, 1); WBYID.delete(w.id); if (w.key) wallMap.delete(w.key); for (let i = 0; i < 14; i++) parts.push({ x: rand(w.x, w.x + w.w), y: rand(w.y, w.y + w.h), vx: rand(-120, 120), vy: rand(-120, 120), life: rand(.4, .8), max: .8, col: w.col, size: rand(3, 7) }); sx('break', w.x, w.y); }
    function damageProp(p, d, x, y) { if (p.type === 'fountain') { burst(x, y, 4, '#9be7ff', 120, .3, 3); return; } p.hp -= d; p.wob = 1; burst(x, y, 5, p.type === 'rock' ? '#aab0b8' : p.type === 'crate' ? '#9eabb8' : '#7a5230', 150, .45, 3); if (MP.role === 'host') MP.dirtyP.add(p); if (p.hp <= 0) destroyProp(p); }
    function destroyProp(p) { if (p.dead) return; p.dead = true; gridRemove(p); const i = props.indexOf(p); if (i >= 0) props.splice(i, 1); PBYID.delete(p.id); burst(p.x, p.y, 24, p.type === 'rock' ? '#9aa0a8' : p.type === 'crate' ? '#7f8da0' : '#4ea64a', 220, .8, 6); sx('break', p.x, p.y); }
    function wallSpot(e, ang) { const c = Math.cos(ang), s = Math.sin(ang);
      if (Math.abs(c) >= Math.abs(s)) { const gx = c > 0 ? Math.ceil((e.x + 18) / GRD) * GRD : Math.floor((e.x - 18) / GRD) * GRD, gy = Math.floor(e.y / GRD) * GRD; return { k: 'v' + gx + ',' + gy, x: gx - 7, y: gy, w: 14, h: GRD }; }
      const gy = s > 0 ? Math.ceil((e.y + 18) / GRD) * GRD : Math.floor((e.y - 18) / GRD) * GRD, gx = Math.floor(e.x / GRD) * GRD; return { k: 'h' + gx + ',' + gy, x: gx, y: gy - 7, w: GRD, h: 14 }; }
    function buildWall(sp, mat) { if (wallMap.has(sp.k)) return null; const w = addWall(sp.x, sp.y, sp.w, sp.h, { mat, hp: MAT_HP[mat] * .25, max: MAT_HP[mat], built: true, key: sp.k }); wallMap.set(sp.k, w); sx('build', sp.x, sp.y); if (MP.role === 'host' && MP.live) MP.ev({ k: 'w+', id: w.id, x: w.x, y: w.y, w: w.w, h: w.h, m: mat, key: sp.k }); return w; }
    function placeWall(e, sp, force) {
      if ((!force && e.buildCD > 0) || e.down) return false; const mat = MATS[e.matSel];
      if (e.mats[mat] < 10) { if (e === player && e.buildCD <= 0) { toast('Need 10 ' + mat + ' — farm with your pickaxe!', '#ffb27a'); e.buildCD = .5; } return false; }
      if (wallMap.has(sp.k)) return false;
      if (MP.role === 'client' && e === player) { if (MP.pendW.has(sp.k)) return false; MP.pendW.add(sp.k); setTimeout(() => MP.pendW.delete(sp.k), 1500); e.mats[mat] -= 10; e.buildCD = .11; MP.send({ k: 'b', s: sp, m: mat }); sx('build', sp.x, sp.y); return true; }
      e.mats[mat] -= 10; buildWall(sp, mat); e.buildCD = .11; return true;
    }
    function boxUp(e) { if (e.state !== 'ground' || e.down) return; const gx = Math.floor(e.x / GRD) * GRD, gy = Math.floor(e.y / GRD) * GRD;
      const sp = [{ k: 'v' + gx + ',' + gy, x: gx - 7, y: gy, w: 14, h: GRD }, { k: 'v' + (gx + GRD) + ',' + gy, x: gx + GRD - 7, y: gy, w: 14, h: GRD }, { k: 'h' + gx + ',' + gy, x: gx, y: gy - 7, w: GRD, h: 14 }, { k: 'h' + gx + ',' + (gy + GRD), x: gx, y: gy + GRD - 7, w: GRD, h: 14 }];
      for (const s of sp) placeWall(e, s, true); e.buildCD = .2; }
    const nearChest = (e, r) => { let bc = null, bd = r; for (const c of chests) { if (c.open) continue; const d = dist(e.x, e.y, c.x, c.y); if (d < bd) { bd = d; bc = c; } } return bc; };
    const nearItem = (e, r) => { let bi = null, bd = r; for (const it of items) { if (it.dead) continue; const d = dist(e.x, e.y, it.x, it.y); if (d < bd) { bd = d; bi = it; } } return bi; };
    function interact(e) {
      if (e.down) return;
      if (MODE > 1) { const dm = downedMateNear(e, 80); if (dm) { if (e.reviving === dm) return; e.reviving = dm; e.using = null; e.reload = 0; if (MP.role === 'client') MP.send({ k: 'rv', id: dm.id }); sx('click'); return; } }
      const bc = nearChest(e, 72);
      if (bc) { if (MP.role === 'client') { if (!bc.req) { bc.req = 1; setTimeout(() => bc.req = 0, 1500); MP.send({ k: 'c', i: chests.indexOf(bc) }); } } else openChest(bc, e); return; }
      const bi = nearItem(e, 64); if (!bi) return;
      if (MP.role === 'client') { const free = e.inv.some(s => !s) || bi.kind === 'ammo' || bi.kind === 'mats'; if (!free && e.sel === 0) { toast('Select a slot (2–6) to swap', '#ffd27a'); return; } MP.pick(bi, free ? -1 : e.sel - 1); return; }
      const nm = itemName(bi);
      if (giveItem(e, bi)) { removeItem(bi); sx('pickup'); toast('+ ' + nm, itemCol(bi)); return; }
      if (e.sel === 0) { toast('Select a slot (2–6) to swap', '#ffd27a'); return; }
      dropSlot(e, e.sel - 1); e.inv[e.sel - 1] = strip(bi); removeItem(bi); e.reload = 0; sx('pickup'); toast('Swapped for ' + itemName(bi), itemCol(bi));
    }

    /* ---------- bots ---------- */
    function bestGun(b, d) { let bi = -1, bs = -1; for (let i = 0; i < 5; i++) { const it = b.inv[i]; if (!it || it.kind !== 'gun') continue; const g = GUNS[it.type]; if (it.mag <= 0 && b.ammo[g.ammo] <= 0) continue; let s; switch (it.type) { case 'shotgun': s = d < 230 ? 100 : 8; break; case 'smg': s = d < 420 ? 80 : 25; break; case 'ar': s = d < 950 ? 70 : 50; break; case 'sniper': s = d > 480 ? 95 : 6; break; case 'rocket': s = d > 260 && d < 1100 ? 88 : 2; break; default: s = 40; } s += it.rarity * 8; if (s > bs) { bs = s; bi = i; } } return bi; }
    function worstGun(b) { let wi = -1, wr = 9; for (let i = 0; i < 5; i++) { const it = b.inv[i]; if (it && it.kind === 'gun' && it.rarity < wr) { wr = it.rarity; wi = i; } } return wi; }
    function wantItem(b, it) { if (b.ignore.has(it)) return false; if (it.kind === 'ammo' || it.kind === 'mats') return true; const free = b.inv.some(s => !s);
      if (it.kind === 'heal') return free || b.inv.some(s => s && s.kind === 'heal' && s.type === it.type && s.count < HEALS[s.type].stack);
      if (it.kind === 'gun') { const guns = b.inv.filter(s => s && s.kind === 'gun'); if (free && guns.length < 3) return true; const w = worstGun(b); return w >= 0 && b.inv[w].rarity < it.rarity; } return false; }
    function healSlot(b) { let best = -1; for (let i = 0; i < 5; i++) { const it = b.inv[i]; if (!it || it.kind !== 'heal') continue; const h = HEALS[it.type]; if (h.sh && b.sh < h.cap - 10 && b.hp >= 50) return i; if (h.hp && b.hp < h.cap - 10) best = i; } return best; }
    function navAim(b, gx, gy, gb) { const cur = bldAt(b.x, b.y); if (cur && cur !== gb) return doorRoute(b, cur, 'exit', gx, gy); if (gb && cur !== gb) return doorRoute(b, gb, 'enter', b.x, b.y); b.nav = null; return { x: gx, y: gy }; }
    function doorRoute(b, B, mode, rx, ry) { if (!B.doors.length) return { x: rx, y: ry };
      if (!b.nav || b.nav.B !== B || b.nav.mode !== mode) { let best = null, bd = 1e9; for (const d of B.doors) { const q = dist(rx, ry, d.x, d.y); if (q < bd) { bd = q; best = d; } } b.nav = { B, mode, door: best, stage: 0 }; }
      const d = b.nav.door, inP = { x: d.x - d.nx * 42, y: d.y - d.ny * 42 }, outP = { x: d.x + d.nx * 46, y: d.y + d.ny * 46 }, first = mode === 'exit' ? inP : outP, second = mode === 'exit' ? outP : inP;
      if (b.nav.stage === 0) { if (dist(b.x, b.y, first.x, first.y) < 24) b.nav.stage = 1; else return first; } return second; }
    /* who a bot sticks with: the team's human if there is one, else the first standing bot on the team */
    function leaderOf(b) { let L = null; for (const o of ents) { if (o.team !== b.team || !o.alive || o.down || o.state !== 'ground') continue; if (!o.isBot) return o; if (!L) L = o; } return L; }
    function botThink(b) {
      b.think = .18 + Math.random() * .12;
      let best = null, bd = b.sight;
      for (const o of ents) { if (o === b || !o.alive || o.state !== 'ground' || o.team === b.team) continue; const d = dist(b.x, b.y, o.x, o.y) + (o.down ? 220 : 0); if (d >= bd) continue; if (d > 170 && o.inBush) continue; if (!los(b.x, b.y, o.x, o.y)) continue; best = o; bd = d; }
      if (best) { if (best !== b.target) b.seenT = 0; b.target = best; b.canSee = true; b.lsx = best.x; b.lsy = best.y; b.lst = time; }
      else if (b.target && b.target.alive && time - b.lst < 2.5) b.canSee = false;
      else if (b.lastHitBy && b.lastHitBy.alive && time - b.lastHitT < 1.5) { b.target = b.lastHitBy; b.canSee = false; b.lsx = b.target.x; b.lsy = b.target.y; b.lst = time; }
      else { b.target = null; if (MODE > 1) for (const m of ents) { if (!isMate(b, m) || !m.alive || dist(b.x, b.y, m.x, m.y) > 800) continue; const a = m.lastHitBy; if (a && a.alive && a.team !== b.team && time - m.lastHitT < 2.5) { b.target = a; b.canSee = false; b.lsx = a.x; b.lsy = a.y; b.lst = time; break; } } }
      if (b.target && bestGun(b, bd) < 0 && (dist(b.x, b.y, b.target.x, b.target.y) > 110 || b.lastHitBy !== b.target || time - b.lastHitT > 2)) b.target = null;
      const outNext = dist(b.x, b.y, storm.tx, storm.ty) > storm.tr * .9, outCur = dist(b.x, b.y, storm.x, storm.y) > storm.r - 80;
      if (outCur || (outNext && (storm.stage === 'shrink' || storm.timer < 25))) {
        if (!b.goal || b.goal.type !== 'storm' || dist(b.goal.x, b.goal.y, storm.tx, storm.ty) > storm.tr + 5) { const a = Math.random() * TAU, r = Math.random() * storm.tr * .55; b.goal = { type: 'storm', x: storm.tx + Math.cos(a) * r, y: storm.ty + Math.sin(a) * r, bld: null, t: time }; b.nav = null; }
        if (outCur && b.target && !b.canSee) b.target = null; return; }
      if (b.goal && b.goal.type === 'storm') b.goal = null;
      if (b.target) return;
      if (MODE > 1) {
        const dm = downedMateNear(b, 1100); if (dm) { b.goal = { type: 'revive', ref: dm, x: dm.x, y: dm.y, bld: bldAt(dm.x, dm.y), t: time }; b.nav = null; return; }
        if (b.goal && (b.goal.type === 'revive' || b.goal.type === 'follow')) b.goal = null;
        const L = leaderOf(b); if (L && L !== b) { const ld = dist(b.x, b.y, L.x, L.y); if (ld > 560) { b.goal = { type: 'follow', x: L.x + b.offX, y: L.y + b.offY, bld: bldAt(L.x, L.y), t: time }; b.nav = null; return; } b.lead = L; } else b.lead = null;
      }
      if (b.goal && b.goal.type === 'loot') { const r = b.goal.ref; if (r.dead || r.open) b.goal = null; else if (time - b.goal.t > 12) { b.ignore.add(r); b.goal = null; } else return; }
      let gb = null, gs = 1e9; const hasG = b.inv.some(i => i && i.kind === 'gun');
      const LD = MODE > 1 && b.lead ? b.lead : null;
      for (const c of chests) { if (c.open || b.ignore.has(c)) continue; const d = dist(b.x, b.y, c.x, c.y); if (d > 950 || (LD && dist(LD.x, LD.y, c.x, c.y) > 650)) continue; const s = d - 180; if (s < gs) { gs = s; gb = c; } }
      for (const it of items) { if (it.dead) continue; const d = dist(b.x, b.y, it.x, it.y); if (d > 700 || (LD && dist(LD.x, LD.y, it.x, it.y) > 650) || !wantItem(b, it)) continue; const s = d - (it.kind === 'gun' && !hasG ? 500 : 0); if (s < gs) { gs = s; gb = it; } }
      if (gb) { b.goal = { type: 'loot', ref: gb, x: gb.x, y: gb.y, bld: gb.bld || null, t: time }; b.nav = null; return; }
      if (LD) { if (dist(b.x, b.y, LD.x, LD.y) > 200) { b.goal = { type: 'follow', x: LD.x + b.offX, y: LD.y + b.offY, bld: bldAt(LD.x, LD.y), t: time }; b.nav = null; } else b.goal = null; return; }
      if (!b.goal || (b.goal.type === 'wander' && (dist(b.x, b.y, b.goal.x, b.goal.y) < 50 || time - b.goal.t > 15))) { b.goal = null; for (let k = 0; k < 14; k++) { const a = Math.random() * TAU, r = 200 + Math.random() * 700, x = b.x + Math.cos(a) * r, y = b.y + Math.sin(a) * r; if (x < 100 || y < 100 || x > MAP - 100 || y > MAP - 100 || terr(x, y) < 2) continue; if (dist(x, y, storm.tx, storm.ty) > storm.tr * .85 && storm.tr > 50) continue; b.goal = { type: 'wander', x, y, bld: null, t: time }; b.nav = null; break; } }
    }
    function botLoot(b) {
      for (const c of chests) if (!c.open && Math.abs(c.x - b.x) < 55 && Math.abs(c.y - b.y) < 55 && dist(b.x, b.y, c.x, c.y) < 55) openChest(c, b);
      for (const it of items) { if (it.dead || it.age < .4 || Math.abs(it.x - b.x) > 42 || Math.abs(it.y - b.y) > 42 || !wantItem(b, it)) continue;
        if (giveItem(b, it)) removeItem(it); else if (it.kind === 'gun') { const wi = worstGun(b); if (wi >= 0 && b.inv[wi].rarity < it.rarity) { dropSlot(b, wi); b.inv[wi] = strip(it); removeItem(it); } } }
    }
    function botUpdate(b, dt) {
      if (b.state === 'bus') { if (b.follow && b.follow.state !== 'bus') { b.fdel -= dt; if (b.fdel <= 0) drop(b); } else if (bus.t >= b.dropT) drop(b); return; }
      if (b.state === 'glide') { if (b.follow && b.follow.alive && b.follow.state !== 'bus') { b.dropX = clamp(b.follow.x + b.offX, 60, MAP - 60); b.dropY = clamp(b.follow.y + b.offY, 60, MAP - 60); } const dx = b.dropX - b.x, dy = b.dropY - b.y, l = Math.hypot(dx, dy); move(b, l > 30 ? dx / l : 0, l > 30 ? dy / l : 0, dt); if (Math.hypot(b.vx, b.vy) > 20) b.ang = Math.atan2(b.vy, b.vx); return; }
      if (b.down) { const m = standingMate(b); let mx = 0, my = 0; if (m) { const dx = m.x - b.x, dy = m.y - b.y, d = Math.hypot(dx, dy); if (d > 45) { mx = dx / d; my = dy / d; b.ang = Math.atan2(dy, dx); } } move(b, mx, my, dt); return; }
      b.think -= dt; if (b.think <= 0) botThink(b);
      if (b.reviving) { if (b.target && b.canSee) b.reviving = null; else { b.ang = Math.atan2(b.reviving.y - b.y, b.reviving.x - b.x); move(b, 0, 0, dt); return; } }
      if (b.goal && b.goal.type === 'revive') { const t = b.goal.ref; if (!t.alive || !t.down) b.goal = null; else { b.goal.x = t.x; b.goal.y = t.y; if (dist(b.x, b.y, t.x, t.y) < 55 && !b.target) { b.reviving = t; b.using = null; b.goal = null; return; } } }
      b.pickT -= dt; if (b.pickT <= 0) { b.pickT = .25; botLoot(b); }
      let mx = 0, my = 0; const T = b.target;
      if (T && T.alive && T.state === 'ground') {
        if (b.canSee) b.seenT += dt; else b.seenT = 0;
        const tx = b.canSee ? T.x : b.lsx, ty = b.canSee ? T.y : b.lsy, dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy) || 1;
        const gi = bestGun(b, d);
        if (gi >= 0) {
          if (b.sel !== gi + 1) selectSlot(b, gi + 1);
          const it = b.inv[gi], g = GUNS[it.type], lead = d / g.speed, aimA = Math.atan2(T.y + T.vy * lead - b.y, T.x + T.vx * lead - b.x);
          b.ang += angDiff(b.ang, b.canSee ? aimA : Math.atan2(dy, dx)) * Math.min(1, dt * 9);
          if (b.canSee) { const rad = clamp((d - g.want) / 160, -1, 1); b.strafeT -= dt; if (b.strafeT <= 0) { b.strafe = -b.strafe; b.strafeT = .5 + Math.random(); } mx = dx / d * rad - dy / d * b.strafe * .85; my = dy / d * rad + dx / d * b.strafe * .85;
            if (b.seenT > b.react && Math.abs(angDiff(b.ang, aimA)) < .2 && d < g.range * .92) { if (it.mag <= 0) startReload(b); else if (b.reload <= 0) fire(b); } }
          else { mx = dx / d; my = dy / d; }
        } else { if (b.canSee && d < 110) { selectSlot(b, 0); b.ang = Math.atan2(dy, dx); mx = dx / d; my = dy / d; if (d < 52) swing(b); } else b.target = null; }
      } else {
        b.target = null; b.seenT = 0;
        if (b.goal) { const w = navAim(b, b.goal.x, b.goal.y, b.goal.bld), dx = w.x - b.x, dy = w.y - b.y, d = Math.hypot(dx, dy); if (b.goal.type === 'follow' && d < 40) b.goal = null; else if (d > 8) { mx = dx / d; my = dy / d; b.ang += angDiff(b.ang, Math.atan2(dy, dx)) * Math.min(1, dt * 6); } }
        if (!b.using && time - b.lastHitT > 2.5) { const hi = healSlot(b); if (hi >= 0) { selectSlot(b, hi + 1); startUse(b, hi); } }
        const cg = curGun(b); if (cg && !b.using && cg.mag < GUNS[cg.type].mag * .6 && b.reload <= 0) startReload(b);
        if (!b.using && !cg) { const gi = bestGun(b, 400); if (gi >= 0) selectSlot(b, gi + 1); }
      }
      b.stuckT -= dt; if (b.stuckT <= 0) { const mv = dist(b.x, b.y, b.sx, b.sy); if ((mx || my) && mv < 14 && !b.using) { b.detour = .4 + Math.random() * .4; const a = Math.atan2(my, mx) + (Math.random() < .5 ? 1.7 : -1.7); b.ddx = Math.cos(a); b.ddy = Math.sin(a); b.nav = null; } b.sx = b.x; b.sy = b.y; b.stuckT = .5; }
      if (b.detour > 0) { b.detour -= dt; mx = b.ddx; my = b.ddy; }
      const l = Math.hypot(mx, my); if (l > 1) { mx /= l; my /= l; }
      move(b, mx, my, dt);
    }

    /* ---------- match ---------- */
    function nextPhase() { const s = storm; s.phase++; if (s.phase >= PHASES.length) { s.stage = 'done'; return; } const P = PHASES[s.phase]; let tx = s.x, ty = s.y;
      for (let k = 0; k < 40; k++) { const a = Math.random() * TAU; if (s.phase === 0) { const r = Math.random() * 1400; tx = MAP / 2 + Math.cos(a) * r; ty = MAP / 2 + Math.sin(a) * r; } else { const r = Math.random() * Math.max(0, s.r - P.r) * .9; tx = s.x + Math.cos(a) * r; ty = s.y + Math.sin(a) * r; } if (terr(tx, ty) >= 2) break; }
      s.tx = tx; s.ty = ty; s.tr = P.r; s.stage = 'wait'; s.timer = P.wait; s.dmg = P.dmg; }
    function makeBus(a, off) {
      const dx = Math.cos(a), dy = Math.sin(a), cx = MAP / 2 - dy * off, cy = MAP / 2 + dx * off;
      const HL = MAP * .64; const b = { canJump: false, x0: cx - dx * HL, y0: cy - dy * HL, x1: cx + dx * HL, y1: cy + dy * HL, t: 0, dur: 32, x: 0, y: 0, ang: a, active: true, tA: 1, tB: 0 };
      b.x = b.x0; b.y = b.y0;
      for (let i = 0; i <= 300; i++) { const t = i / 300; if (terr(lerp(b.x0, b.x1, t), lerp(b.y0, b.y1, t)) >= 2) { b.tA = Math.min(b.tA, t); b.tB = Math.max(b.tB, t); } }
      b.tA = Math.max(0, b.tA - .03); if (b.tB < b.tA) { b.tA = .3; b.tB = .7; }
      return b;
    }
    function resetMatchState() { ents = []; ENT = new Map(); bullets = []; parts = []; nums = []; feed = []; toasts = []; time = 0; matchT = 0; buildMode = false; spectate = null; overT = -1; showMap = false; endInfo = null; banner = null; bigMsg = null; lastPOI = null; hurt = 0; ghost = null; TS.l = null; TS.r = null; outTeams = new Set(); myDeath = null; statsDone = false; }
    function addEnt(e) { ents.push(e); ENT.set(e.id, e); return e; }
    /* list = [[id, name, color, isBot, team], ...]; mode = team size (1 solo, 2 duos, 3 trios, 4 squads) */
    function setupMatch(busA, busOff, list, myId, mode) {
      resetMatchState(); MODE = clamp(mode | 0, 1, 4);
      bus = makeBus(busA, busOff);
      list.forEach((r, k) => { const [id, name, color, isBot] = r, team = r[4] != null ? r[4] : Math.floor(k / MODE); const e = addEnt(makeEnt(id, name, color, !!isBot, team)); if (MP.role === 'host' && id !== myId && !isBot) e.remote = true; });
      player = ENT.get(myId);
      const dx = Math.cos(busA), dy = Math.sin(busA), L = Math.hypot(bus.x1 - bus.x0, bus.y1 - bus.y0);
      if (MP.role !== 'client') { const TM = new Map(); for (const e of ents) { if (!TM.has(e.team)) TM.set(e.team, []); TM.get(e.team).push(e); }
        for (const mem of TM.values()) { const hum = mem.find(m => !m.isBot); let tx = MAP / 2, ty = MAP / 2;
          for (let k = 0; k < 30; k++) { if (Math.random() < .6 && POIS.length) { const p = POIS[Math.floor(Math.random() * POIS.length)], an = Math.random() * TAU, r = Math.random() * p.r; tx = p.x + Math.cos(an) * r; ty = p.y + Math.sin(an) * r; } else { tx = 700 + Math.random() * (MAP - 1400); ty = 700 + Math.random() * (MAP - 1400); } if (terr(tx, ty) >= 2) break; }
          const t0 = clamp(((tx - bus.x0) * dx + (ty - bus.y0) * dy) / L - Math.random() * .05, bus.tA, bus.tB);
          mem.forEach((b, j) => { const a = Math.random() * TAU, r = mem.length > 1 ? 50 + Math.random() * 90 : 0; b.offX = Math.cos(a) * r; b.offY = Math.sin(a) * r; if (!b.isBot) return; b.dropX = tx + b.offX; b.dropY = ty + b.offY; if (hum) { b.follow = hum; b.dropT = bus.tB; b.fdel = .25 + Math.random() * .7; } else b.dropT = clamp(t0 + j * .006, bus.tA, bus.tB); }); } }
      storm = { x: MAP / 2, y: MAP / 2, r: MAP * .76, ox: 0, oy: 0, or: 0, tx: MAP / 2, ty: MAP / 2, tr: MAP * .76, phase: -1, stage: 'wait', timer: 0, dmg: 1, tick: 1 };
      if (MP.role !== 'client') nextPhase();
      cam.x = bus.x; cam.y = bus.y; cam.zoom = viewZoom() * .42;
    }
    /* everyone gets team = floor(index / team size), so humans (listed first) end up together */
    function fillList(list, mode) { const names = [...BOTN].sort(() => Math.random() - .5); for (let i = 0; list.length < NPLAY; i++) list.push(['b' + i, names[i % names.length], BOTC[i % BOTC.length], 1]); list.forEach((r, k) => { r[4] = Math.floor(k / mode); }); return list; }
    function soloList(mode) { return fillList([['me', 'You', '#ffcf33', 0]], mode); }
    function startSolo() {
      MP.role = 'solo'; MP.live = false; G.state = 'loading'; G.loadMsg = 'Building the island…';
      setTimeout(() => { genWorld((Math.random() * 4294967296) >>> 0); setupMatch(Math.random() * TAU, (Math.random() * 2 - 1) * 900, soloList(G.mode), 'me', G.mode); G.state = 'run'; }, 40);
    }
    const focusEnt = () => { if (player && player.alive) return player; if (spectate && spectate.alive) return spectate; const m = player && standingMate(player) || (player && ents.find(o => isMate(player, o) && o.alive)); if (m) { spectate = m; return m; } const a = ents.filter(e => e.alive); spectate = a.length ? a.sort((p, q) => q.kills - p.kills)[0] : null; return spectate || player; };
    function updStorm(dt) {
      const s = storm;
      if (MP.role === 'client') { if (s.stage === 'shrink' && s._prev === 'wait') { bigMsg = { t: 3, s: 'THE STORM IS CLOSING IN!', c: '#d8a6ff' }; sx('storm'); } s._prev = s.stage; if (s.stage === 'wait' || s.stage === 'shrink') s.timer -= dt; return; }
      if (s.stage !== 'done') { s.timer -= dt; if (s.stage === 'wait') { if (s.timer <= 0) { s.stage = 'shrink'; s.timer = PHASES[s.phase].shrink; s.ox = s.x; s.oy = s.y; s.or = s.r; bigMsg = { t: 3, s: 'THE STORM IS CLOSING IN!', c: '#d8a6ff' }; sx('storm'); } }
        else { const P = PHASES[s.phase], k = 1 - Math.max(0, s.timer) / P.shrink; s.x = lerp(s.ox, s.tx, k); s.y = lerp(s.oy, s.ty, k); s.r = lerp(s.or, s.tr, k); if (s.timer <= 0) nextPhase(); } }
      s.tick -= dt; if (s.tick <= 0) { s.tick = 1; for (const e of ents) if (e.alive && e.state === 'ground' && dist(e.x, e.y, s.x, s.y) > s.r) damage(e, s.dmg, null, 'Storm', true); }
    }
    const statsKey = 'gregsnap_royale_v1';
    const loadStats = () => { try { return JSON.parse(localStorage.getItem(statsKey)) || { wins: 0, games: 0, kills: 0 }; } catch (_) { return { wins: 0, games: 0, kills: 0 }; } };
    let STATS = loadStats();
    function saveStats(win) { if (statsDone) return; statsDone = true; STATS.games++; if (win) STATS.wins++; STATS.kills += player ? player.kills : 0; try { localStorage.setItem(statsKey, JSON.stringify(STATS)); } catch (_) {} }
    function updBullets(dt) {
      for (let i = bullets.length - 1; i >= 0; i--) { const b = bullets[i], nx = b.x + b.vx * dt, ny = b.y + b.vy * dt; let tmin = 2, hit = null;
        query(Math.min(b.x, nx) - 50, Math.min(b.y, ny) - 50, Math.max(b.x, nx) + 50, Math.max(b.y, ny) + 50, QB);
        for (const o of QB) { let t; if (o.isWall) t = segRect(b.x, b.y, nx, ny, o); else if (o.isProp) t = segCircle(b.x, b.y, nx, ny, o.x, o.y, o.r); else continue; if (t >= 0 && t < tmin) { tmin = t; hit = o; } }
        for (const e of ents) { if (!e.alive || e === b.owner || e.state !== 'ground' || (b.owner && e.team === b.owner.team) || Math.abs(e.x - nx) > 220 || Math.abs(e.y - ny) > 220) continue; const t = segCircle(b.x, b.y, nx, ny, e.x, e.y, e.r + 2); if (t >= 0 && t < tmin) { tmin = t; hit = e; } }
        if (hit) { const hx = lerp(b.x, nx, tmin), hy = lerp(b.y, ny, tmin);
          if (b.rocket) { explode(hx, hy, b); bullets.splice(i, 1); continue; }
          if (b.cos || MP.role === 'client') burst(hx, hy, 4, hit.isWall ? hit.col : hit.isProp ? '#b9a27a' : '#ffe08a', 120, .3, 3);
          else { let d = b.dmg; if (b.fall) d *= 1 - .55 * clamp(b.d / b.range, 0, 1); if (hit.isWall) damageWall(hit, d, hx, hy); else if (hit.isProp) damageProp(hit, d, hx, hy); else damage(hit, d, b.owner, b.wname); }
          bullets.splice(i, 1); continue; }
        b.d += Math.hypot(nx - b.x, ny - b.y); b.x = nx; b.y = ny;
        if (b.rocket && Math.random() < .7) parts.push({ x: b.x - b.vx * .02, y: b.y - b.vy * .02, vx: rand(-20, 20), vy: rand(-20, 20), life: .5, max: .5, col: 'rgba(200,200,200,.55)', size: rand(6, 10) });
        if (b.d > b.range) { if (b.rocket) explode(b.x, b.y, b); bullets.splice(i, 1); } }
    }
    /* rocket splash: hurts enemies (and yourself a bit, never teammates) and smashes walls and props */
    function explode(x, y, b) {
      burst(x, y, 34, '#ffb04a', 340, .7, 7); burst(x, y, 16, '#5a5a5a', 200, 1, 9); ring(x, y, '#ffd27a'); parts.push({ x, y, r: 20, ring: true, life: .35, max: .35, col: '#fff2c0' });
      sx('boom', x, y); if (player && dist(player.x, player.y, x, y) < 700) shake = Math.max(shake, 12 * (1 - dist(player.x, player.y, x, y) / 700));
      if (b.cos || MP.role === 'client') return;
      const R0 = GUNS.rocket.splash, o = b.owner;
      for (const e of ents) { if (!e.alive || e.state !== 'ground') continue; const d = dist(x, y, e.x, e.y); if (d > R0 + e.r) continue; if (e !== o && o && e.team === o.team) continue; if (!los(x, y, e.x, e.y) && d > 40) continue; let dm = b.dmg * (1 - .6 * clamp(d / R0, 0, 1)); if (e === o) dm *= .5; damage(e, dm, o, b.wname); }
      query(x - R0, y - R0, x + R0, y + R0, QB); for (const q of QB.slice()) { if (q.dead) continue; if (q.isWall) { const qx = clamp(x, q.x, q.x + q.w), qy = clamp(y, q.y, q.y + q.h), d = dist(x, y, qx, qy); if (d < R0) damageWall(q, b.dmg * 2.4 * (1 - .5 * d / R0), qx, qy); } else if (q.isProp) { const d = dist(x, y, q.x, q.y) - q.r; if (d < R0) damageProp(q, b.dmg * 1.6, q.x, q.y); } }
    }
    const burst = (x, y, n, col, sp = 160, life = .5, size = 3) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = (.3 + Math.random() * .7) * sp; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: (.5 + Math.random() * .5) * life, max: life, col, size: (.6 + Math.random() * .6) * size }); } if (parts.length > 700) parts.splice(0, parts.length - 700); };
    const ring = (x, y, col) => parts.push({ x, y, r: 6, ring: true, life: .45, max: .45, col });
    const toast = (s, c = '#fff') => { if (toasts.length && toasts[toasts.length - 1].s === s) { toasts[toasts.length - 1].t = 1.8; return; } toasts.push({ s, c, t: 1.8 }); if (toasts.length > 3) toasts.shift(); };

    /* ---------- sound (shares GregSnap's audio context and mute button) ---------- */
    let NB = null;
    const GSFX = { pistol: [1800, .12, .45], smg: [2300, .08, .3], ar: [1400, .14, .45], shotgun: [650, .32, .8], sniper: [480, .55, .9], rocket: [380, .5, .7] };
    function sx(k, x, y) {
      try {
        if (!soundOn || !ac || ac.state !== 'running' || sfxN > 10) return;
        let v = 1; if (x != null) { const d = dist(x, y, cam.x, cam.y); v = 1 - d / 1500; if (v <= 0) return; v *= v; }
        sfxN++; const t = ac.currentTime, out = ac.destination;
        if (!NB) { const len = ac.sampleRate * .6 | 0; NB = ac.createBuffer(1, len, ac.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; }
        const noise = (freq, dur, vol, type = 'lowpass') => { const s = ac.createBufferSource(); s.buffer = NB; const f = ac.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq * 2, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, freq * .3), t + dur); const g = ac.createGain(); g.gain.setValueAtTime(vol * .3, t); g.gain.exponentialRampToValueAtTime(.0005, t + dur); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur + .02); };
        const tone = (t0, f0, f1, dur, vol, type = 'sine') => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur); const g = ac.createGain(); g.gain.setValueAtTime(vol * .3, t0); g.gain.exponentialRampToValueAtTime(.0005, t0 + dur); o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + dur + .02); };
        if (GSFX[k]) { const [f, d, vol] = GSFX[k]; noise(f, d, vol * v); tone(t, 170, 40, .11, .35 * v * vol); return; }
        switch (k) {
          case 'hit': tone(t, 1300, 1100, .05, .18, 'square'); break; case 'shieldhit': tone(t, 1800, 1500, .05, .15, 'triangle'); break;
          case 'pick': noise(500, .09, .5 * v); tone(t, 220, 90, .08, .3 * v, 'triangle'); break; case 'whoosh': noise(900, .12, .15 * v, 'bandpass'); break;
          case 'build': tone(t, 420, 600, .06, .25 * v, 'triangle'); noise(1200, .05, .2 * v); break; case 'break': noise(400, .25, .45 * v); tone(t, 140, 50, .2, .3 * v); break;
          case 'chest': [660, 880, 1100, 1320].forEach((f, i) => tone(t + i * .06, f, f, .18, .2 * v, 'triangle')); break;
          case 'pickup': tone(t, 900, 1400, .07, .18); break; case 'reload': tone(t, 300, 200, .05, .2, 'square'); tone(t + .12, 400, 500, .05, .18, 'square'); break;
          case 'heal': tone(t, 500, 900, .25, .2); break; case 'shield': tone(t, 700, 1400, .25, .2, 'triangle'); break;
          case 'elim': tone(t, 520, 520, .12, .25, 'triangle'); tone(t + .1, 780, 780, .2, .25, 'triangle'); break;
          case 'storm': tone(t, 180, 90, 1.2, .18, 'sawtooth'); break; case 'jump': noise(700, .5, .25, 'bandpass'); break; case 'land': noise(300, .15, .35); break;
          case 'dead': tone(t, 400, 120, .6, .3, 'sawtooth'); break; case 'win': [523, 659, 784, 1046].forEach((f, i) => tone(t + i * .12, f, f, .35, .25, 'triangle')); break;
          case 'click': tone(t, 700, 900, .04, .15, 'square'); break;
          case 'boom': noise(260, .9, 1.1 * v); tone(t, 110, 30, .7, .55 * v); break; case 'knock': tone(t, 300, 140, .4, .28, 'square'); break; case 'revive': [440, 660, 880].forEach((f, i) => tone(t + i * .08, f, f, .2, .22, 'triangle')); break;
        }
      } catch (_) {}
    }

    /* ---------- multiplayer glue (host simulates, clients predict themselves) ---------- */
    const MP = { role: 'solo', live: false, shots: [], evq: [], dirtyW: new Set(), dirtyP: new Set(), pendW: new Set(), pendPick: new Map(), ready: new Set(), snapT: 0, inT: 0, lastSnap: 0, syncT: 0, q: [], worldOK: false, healT: -9, me: 'me', note: '', players: [],
      ev(e) { this.evq.push(e); },
      to(id, d) { if (this.role === 'host') NET.to(id, d); },
      send(d, fast) { if (this.role === 'client') NET.send(d, fast); },
      pick(it, sw) { if (this.pendPick.has(it.id)) return; this.pendPick.set(it.id, time); this.send({ k: 'p', id: it.id, sw }); },
      reset() { this.live = false; this.shots = []; this.evq = []; this.dirtyW.clear(); this.dirtyP.clear(); this.pendW.clear(); this.pendPick.clear(); this.ready = new Set(); this.q = []; this.worldOK = false; this.healT = -9; },
    };
    const sCode = s => s === 'bus' ? 0 : s === 'glide' ? 1 : 2;
    const eFlags = o => (o.alive ? 1 : 0) | (o.state === 'bus' ? 2 : o.state === 'glide' ? 4 : 0) | (o.inBush ? 8 : 0) | (o.flash > 0 ? 16 : 0) | (o.swing > .5 ? 32 : 0) | (o.using ? 64 : 0) | (o.reload > 0 ? 128 : 0) | (o.down ? 256 : 0);
    function hostFlush(dt) {
      if (!MP.live || !NET.s) return;
      const w = [], p = [];
      MP.dirtyW.forEach(o => w.push([o.id, Math.round(o.hp)])); MP.dirtyP.forEach(o => p.push([o.id, Math.round(o.hp)])); MP.dirtyW.clear(); MP.dirtyP.clear();
      if (MP.evq.length || w.length || p.length) { NET.bcast({ k: 'E', l: MP.evq, w, p }); MP.evq = []; }
      MP.snapT += dt;
      if (MP.snapT >= 1 / 15) { MP.snapT = 0; const s = storm, e = [];
        for (const o of ents) e.push([o.id, Math.round(o.x), Math.round(o.y), Math.round(o.ang * 100), Math.max(0, Math.round(o.hp)), Math.round(o.sh), eFlags(o), o.remote ? (o.disp || 0) : heldCode(o), Math.round(o.z * 100), Math.round(o.vx), Math.round(o.vy), o.kills, Math.round(o.revP * 100)]);
        NET.bcast({ k: 'S', T: Math.round(matchT * 100) / 100, b: Math.round(bus.t * 1e4) / 1e4, st: [Math.round(s.x), Math.round(s.y), Math.round(s.r), Math.round(s.tx), Math.round(s.ty), Math.round(s.tr), s.stage === 'wait' ? 0 : s.stage === 'shrink' ? 1 : 2, Math.round(s.timer * 10) / 10, s.phase], e, sh: MP.shots.splice(0) }, true); }
    }
    function hostMsg(from, d) {
      const pz = ENT.get(from);
      if (d.k === 'r') { MP.ready.add(from); if (d.s !== worldSum) { MP.to(from, { k: 'warn' }); toast((pz ? pz.name : 'A player') + '\'s island didn\'t match (old app version?)', '#ff8a8a'); } return; }
      if (!pz || !MP.live) return;
      if (d.k === 'i') { if (!pz.alive) return; pz.tx = d.x; pz.ty = d.y; pz.ta = d.a / 1000; pz.vx = d.vx; pz.vy = d.vy; pz.z = d.z / 100; pz.disp = d.w; pz.snapT = time; pz.using = d.u ? (pz.using || { slot: 0, t: 0, dur: 2 }) : null;
        const ns = d.s === 0 ? 'bus' : d.s === 1 ? 'glide' : 'ground'; if (pz.state === 'bus' && ns !== 'bus') { pz.state = ns; pz.x = d.x; pz.y = d.y; } else if (pz.state !== 'bus') pz.state = ns; return; }
      if (!pz.alive) { if (d.k === 's') spill(pz, d); return; }
      if (d.k === 'rv') { const t = ENT.get(d.id); pz.reviving = t && isMate(pz, t) && t.alive && t.down && !pz.down && dist(pz.x, pz.y, t.x, t.y) < 130 ? t : null; return; }
      if (pz.down && d.k !== 'd') return;
      if (d.k === 'f') { const t = GTYPES[d.t]; if (!t || !Array.isArray(d.a)) return; pz.ang = d.a[0] / 1000; shoot(pz, t, clamp(d.r | 0, 0, 4), d.a.slice(0, 9).map(a => a / 1000), d.x, d.y, false); }
      else if (d.k === 'w') { pz.ang = d.a / 1000; pz.swing = 1; swingHit(pz); }
      else if (d.k === 'c') { const c = chests[d.i]; if (c && !c.open && dist(pz.x, pz.y, c.x, c.y) < 160) openChest(c, pz); }
      else if (d.k === 'p') { const it = IBYID.get(d.id); if (it && !it.dead && dist(pz.x, pz.y, it.x, it.y) < 160) { removeItem(it); MP.to(from, { k: 'g', it: strip(it), sw: d.sw, id: d.id }); } else MP.to(from, { k: 'gn', id: d.id }); }
      else if (d.k === 'd') { if (d.o && d.o.kind) { const it = pop(pz.x, pz.y, d.o, bldAt(pz.x, pz.y)); it.na = from; if (MP.evq.length) MP.evq[MP.evq.length - 1].na = from; } }
      else if (d.k === 'b') { const s = d.s; if (s && typeof s.k === 'string' && MATS.includes(d.m) && dist(pz.x, pz.y, s.x, s.y) < 260) buildWall({ k: s.k, x: +s.x, y: +s.y, w: clamp(+s.w, 1, GRD), h: clamp(+s.h, 1, GRD) }, d.m); }
      else if (d.k === 'h') { pz.hp = clamp(+d.hp || 0, 1, 100); pz.sh = clamp(+d.sh || 0, 0, 100); }
    }
    function spill(pz, d) { const b = bldAt(pz.x, pz.y); (d.inv || []).slice(0, 5).forEach(o => { if (o && o.kind) pop(pz.x, pz.y, o, b); }); for (const a in (d.am || {})) if (AMMO_NAME[a] && d.am[a] > 0) pop(pz.x, pz.y, { kind: 'ammo', atype: a, count: Math.min(999, d.am[a] | 0) }, b); for (const m of MATS) if (d.mt && d.mt[m] > 0) pop(pz.x, pz.y, { kind: 'mats', mat: m, count: Math.min(120, d.mt[m] | 0) }, b); }
    function clientMsg(d) {
      if (!MP.worldOK) { MP.q.push(d); return; }
      if (d.k === 'go') { MP.live = true; G.state = 'run'; return; }
      if (d.k === 'S') { applySnap(d); return; }
      if (d.k === 'E') {
        for (const v of d.l || []) {
          if (v.k === 'i+') { if (!IBYID.has(v.id)) { const it = spawnItem(v.x, v.y, v.o, v.b >= 0 ? buildings[v.b] : null, v.vx, v.vy, v.id); if (v.vx || v.vy) it.age = 0; if (v.na === MP.me) it.noAuto = true; } }
          else if (v.k === 'i-') { const it = IBYID.get(v.id); if (it) { it.dead = true; IBYID.delete(v.id); } }
          else if (v.k === 'c') { const c = chests[v.i]; if (c) openChest(c, null); }
          else if (v.k === 'w+') { if (!WBYID.has(v.id)) { const w = addWall(v.x, v.y, v.w, v.h, { id: v.id, mat: v.m, hp: MAT_HP[v.m] * .25, max: MAT_HP[v.m], built: true, key: v.key }); wallMap.set(v.key, w); MP.pendW.delete(v.key); sx('build', v.x, v.y); } }
          else if (v.k === 'f') { const ve = ENT.get(v.vi), ke = ENT.get(v.ki); feed.unshift({ k: v.a, v: v.v, w: v.w, t: 6, me: v.ki === MP.me || v.vi === MP.me || isMate(player, ve), kn: !!v.kn }); if (feed.length > 6) feed.pop();
            if (ve && ve !== player && ve.alive) { if (v.kn) { ve.down = true; if (isMate(player, ve)) { toast(ve.name + ' is down! Go revive them', '#ff8a8a'); sx('knock'); } } else { ve.alive = false; ve.down = false; burst(ve.x, ve.y, 30, ve.color, 260, .9, 5); ring(ve.x, ve.y, '#fff'); } } }
          else if (v.k === 'end') { if (!player || v.t !== player.team) bigMsg = { t: 4, s: v.n.toUpperCase() + ' WINS!', c: '#ffdd55' }; }
        }
        for (const [id, hp] of d.w || []) { const w = WBYID.get(id); if (!w) continue; if (hp < w.hp) burst(clamp(player.x, w.x, w.x + w.w), clamp(player.y, w.y, w.y + w.h), 3, w.col, 100, .3, 3); w.hp = hp; if (hp <= 0) destroyWall(w); }
        for (const [id, hp] of d.p || []) { const p = PBYID.get(id); if (!p) continue; p.hp = hp; p.wob = 1; if (hp <= 0) destroyProp(p); }
        return;
      }
      if (d.k === 'g') { MP.pendPick.delete(d.id); const it = d.it; if (!it || !player.alive) return; if (d.sw >= 0 && player.inv[d.sw] && !(it.kind === 'ammo' || it.kind === 'mats')) { dropSlot(player, d.sw); player.inv[d.sw] = strip(it); player.reload = 0; toast('Swapped for ' + itemName(it), itemCol(it)); sx('pickup'); return; } const nm = itemName(it); if (giveItem(player, it)) { toast('+ ' + nm, itemCol(it)); sx('pickup'); } else MP.send({ k: 'd', o: it, x: Math.round(player.x), y: Math.round(player.y) }); return; }
      if (d.k === 'gn') { MP.pendPick.delete(d.id); return; }
      if (d.k === 'm') { player.mats[d.m] = Math.min(999, (player.mats[d.m] || 0) + d.n); nums.push({ x: d.x, y: d.y, v: '+' + d.n, col: MAT_COL[d.m], life: .9, vx: rand(-20, 20), vy: -70, icon: d.m }); sx('pick'); return; }
      if (d.k === 'n') { hitm = .18; if (d.s) nums.push({ x: d.x + rand(-10, 10), y: d.y - 20, v: d.s, col: '#6fd0ff', life: .9, vx: rand(-30, 30), vy: -80 }); if (d.h) nums.push({ x: d.x + rand(-10, 10), y: d.y - 26, v: d.h, col: '#ffffff', life: .9, vx: rand(-30, 30), vy: -90 }); sx(d.s ? 'shieldhit' : 'hit'); return; }
      if (d.k === 'o') { if (time - MP.healT > .6) { if (d.h < player.hp) hurt = Math.max(hurt, .5); player.hp = d.h; player.sh = d.s; } return; }
      if (d.k === 'e') { if (d.kn) { bigMsg = { t: 2, s: 'KNOCKED ' + String(d.v).toUpperCase(), c: '#ffb36b' }; sx('elim'); return; } bigMsg = { t: 2, s: 'ELIMINATED ' + String(d.v).toUpperCase(), c: '#ffdd55' }; sx('elim'); player.kills++; return; }
      if (d.k === 'x') { if (!player.alive) return; player.alive = false; player.down = false; player.hp = 0; player.reviving = null; burst(player.x, player.y, 30, player.color, 260, .9, 5); MP.send({ k: 's', inv: player.inv.filter(Boolean), am: player.ammo, mt: player.mats }); player.inv = [null, null, null, null, null]; myDeath = { by: d.by || null, w: d.w, t: matchT }; const m = standingMate(player); spectate = m || ENT.get(d.kid) || null; if (m) bigMsg = { t: 3, s: 'YOU\'RE OUT — SPECTATING ' + m.name.toUpperCase(), c: '#fff' }; if (d.p) teamLost(d.p); sx('dead'); return; }
      if (d.k === 'tx') { teamLost(d.p); return; }
      if (d.k === 'v') { if (!endInfo) { endInfo = { win: true, place: 1, t: matchT }; overT = 1.4; sx('win'); saveStats(true); } return; }
      if (d.k === 'warn') { toast('Your island doesn\'t match the host\'s. Refresh the page.', '#ff8a8a'); return; }
    }
    function applySnap(m) {
      MP.lastSnap = time; matchT = m.T;
      if (bus && Math.abs(bus.t - m.b) > .02) bus.t = m.b;
      const s = storm, a = m.st; s.x = a[0]; s.y = a[1]; s.r = a[2]; s.tx = a[3]; s.ty = a[4]; s.tr = a[5]; s.stage = a[6] === 0 ? 'wait' : a[6] === 1 ? 'shrink' : 'done'; s.timer = a[7]; s.phase = a[8]; if (s.phase >= 0 && PHASES[s.phase]) s.dmg = PHASES[s.phase].dmg;
      for (const r of m.e) {
        const e = ENT.get(r[0]); if (!e) continue; const f = r[6];
        if (e === player) { e.kills = r[11]; const dn = !!(f & 256) && e.alive; if (dn && !e.down) { e.down = true; e.using = null; e.reload = 0; e.reviving = null; buildMode = false; bigMsg = { t: 3, s: 'YOU\'RE KNOCKED! CRAWL TO A TEAMMATE', c: '#ff8a8a' }; sx('knock'); } else if (!dn && e.down && e.alive) { e.down = false; bigMsg = { t: 2, s: 'REVIVED!', c: '#7dff8a' }; sx('revive'); } e.down = dn; e.revP = (r[12] || 0) / 100; if (time - MP.healT > .6) { e.hp = Math.max(e.alive ? 1 : 0, r[4]); e.sh = r[5]; } continue; }
        const alive = !!(f & 1); if (e.alive && !alive) { burst(e.x, e.y, 30, e.color, 260, .9, 5); ring(e.x, e.y, '#fff'); }
        const wasDown = e.down; e.down = !!(f & 256) && alive; e.revP = (r[12] || 0) / 100; if (wasDown && !e.down && alive && isMate(player, e)) { toast(e.name + ' is back up!', '#7dff8a'); burst(e.x, e.y, 22, '#7dff8a', 180, .7, 4); }
        e.alive = alive; e.hp = r[4]; e.sh = r[5]; e.state = f & 2 ? 'bus' : f & 4 ? 'glide' : 'ground'; e.inBush = !!(f & 8); if (f & 16) e.flash = .06; if ((f & 32) && e.swing <= 0) e.swing = 1; e.using = f & 64 ? (e.using || { slot: 0, t: 0, dur: 2 }) : null; e.reload = f & 128 ? 1 : 0;
        e.disp = r[7]; e.z = r[8] / 100; e.vx = r[9]; e.vy = r[10]; e.kills = r[11]; e.ta = r[3] / 100;
        if (!e.snapT || Math.abs(e.x - r[1]) + Math.abs(e.y - r[2]) > 400) { e.x = r[1]; e.y = r[2]; e.ang = e.ta; }
        e.tx = r[1]; e.ty = r[2]; e.snapT = time; if (e.hp < 100 || e.sh > 0) e.hitT = Math.max(e.hitT, e.hp < 100 ? .5 : 0);
      }
      for (const q of m.sh || []) { if (q[0] === MP.me) continue; const o = ENT.get(q[0]), t = GTYPES[q[3]]; if (!o || !t) continue; shoot(o, t, 0, q.slice(4).map(v => v / 1000), q[1], q[2], true); }
    }
    function smoothRemote(e, dt) { const lag = Math.min(.12, time - (e.snapT || time)), k = Math.min(1, dt * 12); e.x += (e.tx + e.vx * lag - e.x) * k; e.y += (e.ty + e.vy * lag - e.y) * k; e.ang += angDiff(e.ang, e.ta) * k; e.swing = Math.max(0, e.swing - dt * 3); e.flash -= dt; e.hitT -= dt; if (e.using) e.using.t = (e.using.t + dt) % e.using.dur; }

    /* ---------- update ---------- */
    let wantJump = false;
    function playerControl(dt) {
      const p = player; if (!p || !p.alive) return;
      let mx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), my = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
      if (TS.l) { const v = stickVec(TS.l); mx = v[0]; my = v[1]; }
      const l = Math.hypot(mx, my); if (l > 1) { mx /= l; my /= l; }
      if (p.state === 'bus') { if ((keys.Space || wantJump) && bus.canJump) drop(p); wantJump = false; return; }
      wantJump = false;
      if (p.down) { if (l > .2) p.ang += angDiff(p.ang, Math.atan2(my, mx)) * Math.min(1, dt * 8); move(p, mx, my, dt); ghost = null; buildMode = false; return; }
      if (p.reviving && (!p.reviving.alive || !p.reviving.down || dist(p.x, p.y, p.reviving.x, p.reviving.y) > 95)) p.reviving = null;
      let act = false;
      if (TS.r) { const v = stickVec(TS.r), m = Math.hypot(v[0], v[1]); if (m > .15) { let a = Math.atan2(v[1], v[0]); const as = assist(p, a); p.ang = as; act = m > .55; } }
      else if (mouse.on && !showMap) { const wx = cam.x + (mouse.x - W / 2) / cam.zoom, wy = cam.y + (mouse.y - H / 2) / cam.zoom; p.ang = Math.atan2(wy - p.y, wx - p.x); act = mouse.down; }
      else if (l > .2 && p.state !== 'ground') p.ang = Math.atan2(my, mx);
      else if (l > .2 && !TS.r) p.ang += angDiff(p.ang, Math.atan2(my, mx)) * Math.min(1, dt * 10);
      move(p, mx, my, dt);
      if (p.state !== 'ground') { ghost = null; return; }
      if (act && p.reviving && !showMap) { p.reviving = null; if (MP.role === 'client') MP.send({ k: 'rv', id: '' }); }
      if (buildMode) { ghost = wallSpot(p, p.ang); if (act && !showMap) placeWall(p, ghost); } else { ghost = null; if (act && !showMap) useAction(p); }
      for (const it of items) { if (it.dead || it.noAuto || it.age < .5 || Math.abs(it.x - p.x) > 36 || Math.abs(it.y - p.y) > 36) continue;
        if (MP.role === 'client') { const can = it.kind === 'ammo' || it.kind === 'mats' || p.inv.some(s => !s) || (it.kind === 'heal' && p.inv.some(s => s && s.kind === 'heal' && s.type === it.type && s.count < HEALS[s.type].stack)); if (can) MP.pick(it, -1); continue; }
        const nm = itemName(it); if (giveItem(p, it)) { removeItem(it); sx('pickup'); toast('+ ' + nm, itemCol(it)); } }
      let cp = null; for (const q of POIS) if (dist(p.x, p.y, q.x, q.y) < q.r + 60) { cp = q; break; }
      if (cp && cp !== lastPOI) banner = { t: 3, s: cp.name }; lastPOI = cp;
    }
    /* touch aim assist: snap to the nearest visible enemy within ~14° of the stick */
    function assist(p, a) { let best = a, bd = .25; for (const o of ents) { if (o === p || isMate(p, o) || !o.alive || o.state !== 'ground' || (o.inBush && dist(p.x, p.y, o.x, o.y) > 170)) continue; const d = dist(p.x, p.y, o.x, o.y); if (d > 650) continue; const oa = Math.atan2(o.y - p.y, o.x - p.x), df = Math.abs(angDiff(a, oa)); if (df < bd && los(p.x, p.y, o.x, o.y)) { bd = df; best = oa; } } return best; }
    function update(dt) {
      time += dt; sfxN = 0;
      for (const c of clouds) { c.x += c.vx * dt; c.y += c.vy * dt; if (c.x > MAP + c.r) c.x = -c.r; if (c.y > MAP + c.r) c.y = -c.r; }
      if (G.state === 'sync' && MP.role === 'host') { MP.syncT += dt; const need = NET.s ? NET.s.players.map(p => p.id) : []; if (need.every(id => MP.ready.has(id)) || MP.syncT > 20) { for (const id of need) if (!MP.ready.has(id)) { const e = ENT.get(id); if (e) { e.alive = false; e.state = 'ground'; } } MP.live = true; G.state = 'run'; NET.bcast({ k: 'go' }); } return; }
      if (G.state !== 'run' && G.state !== 'dead') return;
      const client = MP.role === 'client';
      matchT += dt;
      if (bus.active) { bus.t += dt / bus.dur; bus.x = lerp(bus.x0, bus.x1, bus.t); bus.y = lerp(bus.y0, bus.y1, bus.t); bus.canJump = bus.t >= bus.tA && bus.t <= bus.tB; if (bus.t > bus.tB) { for (const e of ents) if (e.state === 'bus' && (!client || e === player) && !e.remote) drop(e); } if (bus.t >= 1.15) { if (!client) for (const e of ents) if (e.state === 'bus') drop(e); bus.active = false; } }
      for (const e of ents) { if (!e.alive || e.state !== 'ground') { e.inBush = false; continue; } if (client && e !== player) continue; e.inBush = false; for (const b of bushes) if (Math.abs(b.x - e.x) < b.r && Math.abs(b.y - e.y) < b.r && dist(b.x, b.y, e.x, e.y) < b.r - 4) { e.inBush = true; break; } }
      playerControl(dt);
      for (const e of ents) {
        if (!e.alive) continue;
        if ((client && e !== player) || e.remote) { smoothRemote(e, dt); if (e.state === 'bus') { e.x = bus.x; e.y = bus.y; } continue; }
        e.cool = Math.max(0, e.cool - dt); e.swing = Math.max(0, e.swing - dt * 3); e.hitT -= dt; e.flash -= dt; e.buildCD -= dt;
        if (e.reload > 0) { e.reload -= dt; if (e.reload <= 0) { e.reload = 0; finishReload(e); } }
        if (e.using) { e.using.t += dt; if (e.using.t >= e.using.dur) finishUse(e); }
        if (e.state === 'bus') { e.x = bus.x; e.y = bus.y; }
        else if (e.state === 'glide') { e.z -= dt / 4.5; if (e.z <= 0) { e.z = 0; e.state = 'ground'; burst(e.x, e.y, 14, 'rgba(255,255,255,.8)', 140, .5, 5); if (e === player) sx('land'); } }
        if (e.isBot && !client) botUpdate(e, dt);
      }
      if (!client && MODE > 1) {
        for (const e of ents) e.revBy = null;
        for (const e of ents) { const t = e.reviving; if (!t) continue; if (!e.alive || e.down || e.state !== 'ground' || !t.alive || !t.down || dist(e.x, e.y, t.x, t.y) > 95) { e.reviving = null; continue; } if (t.revBy) continue; t.revBy = e; t.revP += dt / REV_T; if (t.revP >= 1) revive(t, e); }
        for (const e of ents) if (e.alive && e.down && !e.revBy) { e.revP = Math.max(0, e.revP - dt * .4); e.hp -= 3 * dt; if (e.remote && ((time * 2) | 0) !== (((time - dt) * 2) | 0)) MP.to(e.id, { k: 'o', h: Math.round(e.hp), s: 0 }); if (e.hp <= 0) kill(e, e.downBy, e.downW || 'Bled out'); }
      }
      updBullets(dt);
      for (const w of walls) if (w.built && w.prog < 1) { const bt = MAT_BT[w.mat]; w.prog = Math.min(1, w.prog + dt / bt); if (!client) w.hp = Math.min(w.max, w.hp + w.max * .75 * dt / bt); }
      let anyDead = false; for (const it of items) { if (it.dead) { anyDead = true; continue; } it.age += dt; if (it.vx || it.vy) { it.x += it.vx * dt; it.y += it.vy * dt; const f = Math.pow(.01, dt); it.vx *= f; it.vy *= f; if (Math.abs(it.vx) < 2 && Math.abs(it.vy) < 2) it.vx = it.vy = 0; } }
      if (anyDead) items = items.filter(i => !i.dead);
      updStorm(dt);
      for (const p of props) if (p.wob > 0) p.wob = Math.max(0, p.wob - dt * 3);
      for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.life -= dt; if (q.life <= 0) { parts.splice(i, 1); continue; } if (q.ring) { q.r += dt * 260; continue; } q.x += q.vx * dt; q.y += q.vy * dt; const f = Math.pow(.05, dt); q.vx *= f; q.vy *= f; }
      for (let i = nums.length - 1; i >= 0; i--) { const n = nums[i]; n.life -= dt; n.x += n.vx * dt; n.y += n.vy * dt; n.vy *= Math.pow(.1, dt); if (n.life <= 0) nums.splice(i, 1); }
      for (const f of feed) f.t -= dt; for (let i = toasts.length - 1; i >= 0; i--) { toasts[i].t -= dt; if (toasts[i].t <= 0) toasts.splice(i, 1); }
      if (banner) { banner.t -= dt; if (banner.t <= 0) banner = null; } if (bigMsg) { bigMsg.t -= dt; if (bigMsg.t <= 0) bigMsg = null; }
      hitm = Math.max(0, hitm - dt); hurt = Math.max(0, hurt - dt);
      if (overT > 0) { overT -= dt; if (overT <= 0) { G.state = 'dead'; G.dead = 0; } }
      if (MP.role === 'host') hostFlush(dt);
      if (client && MP.live) {
        MP.inT += dt; if (MP.inT >= 1 / 20 && player) { MP.inT = 0; const p = player; if (p.alive) MP.send({ k: 'i', x: Math.round(p.x), y: Math.round(p.y), vx: Math.round(p.vx), vy: Math.round(p.vy), a: Math.round(p.ang * 1000), s: sCode(p.state), z: Math.round(p.z * 100), w: heldCode(p), u: p.using ? 1 : 0 }, true); }
        MP.pendPick.forEach((t, id) => { if (time - t > 2.5) MP.pendPick.delete(id); });
      }
      const f = focusEnt(); let tz = viewZoom();
      if (f.state === 'bus') tz *= .42; else if (f.state === 'glide') tz *= lerp(1, .5, f.z);
      const g = curGun(player), sn = f === player && player.alive && (mouse.rdown || touchAds()) && g && g.type === 'sniper'; if (sn) tz *= .6;
      cam.zoom = lerp(cam.zoom, tz, Math.min(1, dt * 3));
      let tx = f.x, ty = f.y; if (f === player && f.state === 'ground' && !showMap && mouse.on && !TS.r) { const la = sn ? .45 : .17; tx += (mouse.x - W / 2) / cam.zoom * la; ty += (mouse.y - H / 2) / cam.zoom * la; }
      else if (f === player && TS.r && f.state === 'ground') { const la = sn ? 420 : 90; tx += Math.cos(f.ang) * la; ty += Math.sin(f.ang) * la; }
      cam.x = lerp(cam.x, tx, Math.min(1, dt * 8)); cam.y = lerp(cam.y, ty, Math.min(1, dt * 8));
      shake *= Math.pow(.002, dt);
    }

    /* ---------- touch controls ---------- */
    const TS = { l: null, r: null };
    const isTouch = () => G && G.touchMode;
    const touchAds = () => !!(TS.r && TS.r.ads);
    const stickR = () => 46 * U();
    /* fixed aim stick: a little circle in the bottom-right you drag inside (it never moves to where your finger lands) */
    function aimGeom() { const u = U(), R0 = stickR(), r = 27 * u, hb = hotbarGeom(); return { x: W - r * 2 - 12 - 16 * u - R0, y: hb.y - 34 * u - R0, R0 }; }
    function stickVec(s) { const R0 = stickR(), dx = s.x - s.ox, dy = s.y - s.oy, d = Math.hypot(dx, dy); if (d < 4) return [0, 0]; const m = Math.min(1, d / R0); return [dx / d * m, dy / d * m]; }
    let W = 0, H = 0, ctx = null;
    const U = () => clamp(Math.min(W, H) / 720, .62, 1.15);
    const viewZoom = () => Math.max(Math.max(W, H) / (isTouch() ? 1100 : 1450), Math.min(W, H) / 720);

    /* ---------- render ---------- */
    let BTN = [];
    const FL = '"Luckiest Guy","Bungee","Arial Black",sans-serif', FR = '"Rubik","Nunito",system-ui,sans-serif';
    function tx(s, x, y, size, col, align = 'center', L = false, w = 800) { ctx.font = L ? size + 'px ' + FL : w + ' ' + size + 'px ' + FR; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(2.5, size / 5); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y); }
    const w2s = (x, y) => [(x - cam.x) * cam.zoom + W / 2, (y - cam.y) * cam.zoom + H / 2];
    function button(id, x, y, w, h, label, o = {}) {
      BTN.push({ id, x, y, w, h, fn: o.fn });
      const r = Math.min(h / 2, o.r != null ? o.r : 12 * U());
      ctx.save();
      if (o.round) { ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, w / 2, 0, TAU); } else rr(ctx, x, y, w, h, r);
      if (o.ghost) { ctx.fillStyle = o.on ? 'rgba(127,216,255,.38)' : 'rgba(10,15,35,.5)'; ctx.fill(); ctx.strokeStyle = o.glow ? '#ffd84a' : o.on ? '#7fd8ff' : 'rgba(255,255,255,.35)'; ctx.lineWidth = o.glow ? 3 : 2; ctx.stroke(); }
      else { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, o.alt ? '#e2ecff' : '#fff27a'); g.addColorStop(1, o.alt ? '#a5bcff' : '#ffc21f'); ctx.fillStyle = o.alt ? '#5a6fc0' : '#c7781a'; if (o.round) { ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2 + 4, w / 2, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, w / 2, 0, TAU); } else { rr(ctx, x, y + 4, w, h, r); ctx.fill(); rr(ctx, x, y, w, h, r); } ctx.fillStyle = g; ctx.fill(); }
      ctx.restore();
      if (o.icon) o.icon(x + w / 2, y + h / 2); else if (label) { const fs = o.fs || Math.min(h * .48, 26 * U()); ctx.font = (o.ghost ? '800 ' + fs + 'px ' + FR : fs + 'px ' + FL); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = o.ghost ? '#fff' : o.alt ? '#1d2a66' : '#2a1050'; ctx.fillText(label, x + w / 2, y + h / 2 + (o.ghost ? 0 : 2)); }
    }
    function drawWorld() {
      ctx.fillStyle = '#14569f'; ctx.fillRect(0, 0, W, H);
      if (!terrainCv || !player) return;
      const z = cam.zoom, sxs = shake > .3 ? (Math.random() * 2 - 1) * shake : 0, sys = shake > .3 ? (Math.random() * 2 - 1) * shake : 0;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
      ctx.translate(W / 2 - cam.x * z + sxs, H / 2 - cam.y * z + sys); ctx.scale(z, z);
      const vx0 = cam.x - W / 2 / z, vy0 = cam.y - H / 2 / z, vx1 = cam.x + W / 2 / z, vy1 = cam.y + H / 2 / z;
      const ax0 = Math.max(0, vx0), ay0 = Math.max(0, vy0), ax1 = Math.min(MAP, vx1), ay1 = Math.min(MAP, vy1);
      if (ax1 > ax0 && ay1 > ay0) { ctx.imageSmoothingEnabled = true; ctx.drawImage(terrainCv, ax0 * S, ay0 * S, (ax1 - ax0) * S, (ay1 - ay0) * S, ax0, ay0, ax1 - ax0, ay1 - ay0); }
      if (z > .4) { if (!noisePat) noisePat = ctx.createPattern(SPR.noise, 'repeat'); ctx.globalAlpha = .7; ctx.fillStyle = noisePat; ctx.fillRect(vx0, vy0, vx1 - vx0, vy1 - vy0); ctx.globalAlpha = 1; }
      const inV = (x, y, m) => x > vx0 - m && x < vx1 + m && y > vy0 - m && y < vy1 + m;
      query(vx0 - 120, vy0 - 120, vx1 + 120, vy1 + 120, VQ); const vis = VQ.slice();
      const vprops = vis.filter(o => o.isProp), vwalls = vis.filter(o => o.isWall);
      for (const c of chests) if (inV(c.x, c.y, 40)) drawChest(c);
      for (const it of items) if (!it.dead && inV(it.x, it.y, 30)) drawItem(it);
      ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); for (const p of vprops) { if (p.type === 'fountain') continue; const r = p.type === 'tree' || p.type === 'pine' ? p.size * .95 : p.size * .85; ctx.moveTo(p.x + 12 + r, p.y + 14); ctx.ellipse(p.x + 12, p.y + 14, r, r * .85, 0, 0, TAU); } ctx.fill();
      for (const p of vprops) if (p.type === 'rock' || p.type === 'crate' || p.type === 'cactus') drawProp(p, 1);
      for (const e of ents) if (e.alive && e.state === 'ground' && inV(e.x, e.y, 60)) drawEnt(e);
      for (const w of vwalls) drawWall(w);
      const f = focusEnt(), pb = f ? bldAt(f.x, f.y) : null;
      for (const b of buildings) { const ta = b === pb ? 0 : 1; b.alpha = lerp(b.alpha, ta, .15); if (inV(b.x + b.w / 2, b.y + b.h / 2, Math.max(b.w, b.h))) drawRoof(b); }
      for (const p of vprops) if (p.type === 'tree' || p.type === 'pine') { const a = f && f.state === 'ground' && dist(f.x, f.y, p.x, p.y) < p.size * .85 ? .45 : 1; drawProp(p, a); }
      for (const b of bushes) if (inV(b.x, b.y, 50)) { const a = f && f.state === 'ground' && dist(f.x, f.y, b.x, b.y) < b.r + 10 ? .55 : 1; ctx.globalAlpha = a; const w = b.spr.width / 2 * b.r / b.spr.s; ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot); ctx.drawImage(b.spr, -w / 2, -w / 2, w, w); ctx.restore(); ctx.globalAlpha = 1; }
      ctx.lineCap = 'round'; for (const b of bullets) { if (b.rocket) { const a = Math.atan2(b.vy, b.vx); ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(a); ctx.fillStyle = 'rgba(255,170,60,.8)'; ctx.beginPath(); ctx.moveTo(-10, -4); ctx.lineTo(-24 - Math.random() * 10, 0); ctx.lineTo(-10, 4); ctx.fill(); ctx.fillStyle = '#5d6f37'; rr(ctx, -12, -4, 20, 8, 3); ctx.fill(); ctx.fillStyle = '#ff6a3d'; ctx.beginPath(); ctx.arc(8, 0, 4, -Math.PI / 2, Math.PI / 2); ctx.fill(); ctx.restore(); continue; } const len = b.col === '#bff0ff' ? .05 : .025, tx0 = b.x - b.vx * len, ty0 = b.y - b.vy * len; const g = ctx.createLinearGradient(tx0, ty0, b.x, b.y); g.addColorStop(0, 'rgba(255,240,180,0)'); g.addColorStop(1, b.col); ctx.strokeStyle = g; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tx0, ty0); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      for (const q of parts) { if (!inV(q.x, q.y, 80)) continue; ctx.globalAlpha = clamp(q.life / q.max, 0, 1); if (q.ring) { ctx.strokeStyle = q.col; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, TAU); ctx.stroke(); } else { ctx.fillStyle = q.col; ctx.fillRect(q.x - q.size / 2, q.y - q.size / 2, q.size, q.size); } } ctx.globalAlpha = 1;
      if (ghost && buildMode && player.alive) { const ok = !wallMap.has(ghost.k) && player.mats[MATS[player.matSel]] >= 10; ctx.fillStyle = ok ? 'rgba(90,200,255,.35)' : 'rgba(255,80,80,.3)'; ctx.strokeStyle = ok ? '#7fd8ff' : '#ff6b6b'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]); ctx.fillRect(ghost.x, ghost.y, ghost.w, ghost.h); ctx.strokeRect(ghost.x, ghost.y, ghost.w, ghost.h); ctx.setLineDash([]);
        ctx.strokeStyle = 'rgba(127,216,255,.18)'; ctx.lineWidth = 1.5; const gx = Math.floor(player.x / GRD) * GRD, gy = Math.floor(player.y / GRD) * GRD; ctx.beginPath(); for (let i = -2; i <= 3; i++) { ctx.moveTo(gx + i * GRD, gy - 2 * GRD); ctx.lineTo(gx + i * GRD, gy + 3 * GRD); ctx.moveTo(gx - 2 * GRD, gy + i * GRD); ctx.lineTo(gx + 3 * GRD, gy + i * GRD); } ctx.stroke(); }
      for (const e of ents) if (e.alive && e.state === 'glide' && inV(e.x, e.y, 150)) drawEnt(e);
      if (bus && bus.active) drawBus();
      if (storm) { ctx.beginPath(); ctx.rect(vx0 - 20, vy0 - 20, vx1 - vx0 + 40, vy1 - vy0 + 40); ctx.arc(storm.x, storm.y, Math.max(1, storm.r), 0, TAU, true); ctx.fillStyle = 'rgba(118,48,214,.36)'; ctx.fill();
        ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(200,150,255,.12)'; ctx.lineWidth = 18; const off = (time * 60) % 120; ctx.beginPath(); for (let x = Math.floor(vx0 / 120) * 120 - 600; x < vx1 + 600; x += 120) { ctx.moveTo(x + off, vy0 - 20); ctx.lineTo(x + off - 500, vy1 + 20); } ctx.stroke(); ctx.restore();
        ctx.strokeStyle = 'rgba(205,150,255,.95)'; ctx.lineWidth = Math.max(4, 6 / z); ctx.beginPath(); ctx.arc(storm.x, storm.y, Math.max(1, storm.r), 0, TAU); ctx.stroke();
        if (storm.stage !== 'done') { ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = Math.max(2, 3 / z); ctx.setLineDash([24, 18]); ctx.beginPath(); ctx.arc(storm.tx, storm.ty, Math.max(1, storm.tr), 0, TAU); ctx.stroke(); ctx.setLineDash([]); } }
      for (const c of clouds) { if (!inV(c.x, c.y, c.r)) continue; const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r); g.addColorStop(0, 'rgba(10,20,50,.13)'); g.addColorStop(1, 'rgba(10,20,50,0)'); ctx.fillStyle = g; ctx.fillRect(c.x - c.r, c.y - c.r, c.r * 2, c.r * 2); }
      ctx.restore();
    }
    function drawChest(c) { const pul = c.open ? 0 : .5 + .5 * Math.sin(time * 4 + c.x); ctx.save(); ctx.translate(c.x, c.y);
      if (!c.open) { const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 46); g.addColorStop(0, 'rgba(255,215,80,' + (.45 + .25 * pul) + ')'); g.addColorStop(1, 'rgba(255,215,80,0)'); ctx.fillStyle = g; ctx.fillRect(-46, -46, 92, 92); }
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(-17, -9, 38, 26);
      ctx.fillStyle = c.open ? '#6b4a2a' : '#8a5a2b'; rr(ctx, -19, -13, 38, 26, 4); ctx.fill();
      ctx.fillStyle = c.open ? '#3a2814' : '#e0a92e'; rr(ctx, -19, -13, 38, 11, 4); ctx.fill();
      ctx.fillStyle = c.open ? '#5a4630' : '#ffd84a'; ctx.fillRect(-19, -3, 38, 3); ctx.fillRect(-4, -6, 8, 9);
      ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 1.5; rr(ctx, -19, -13, 38, 26, 4); ctx.stroke();
      if (!c.open && Math.random() < .04) parts.push({ x: c.x + (Math.random() * 36 - 18), y: c.y + (Math.random() * 24 - 14), vx: 0, vy: -30, life: .6, max: .6, col: '#fff6c0', size: 3 });
      ctx.restore(); }
    function drawItemIcon(c, it, s) {
      if (it.kind === 'gun') { const L = GUNS[it.type].len; gunShape(c, it.type, it.rarity, s * clamp(40 / L, .86, 1.32)); }
      else if (it.kind === 'heal') { const t = it.type; if (t === 'bandage') { c.fillStyle = '#f4efe6'; rr(c, -11 * s, -6 * s, 22 * s, 12 * s, 4 * s); c.fill(); c.fillStyle = '#d9c8ac'; c.fillRect(-3 * s, -6 * s, 6 * s, 12 * s); } else if (t === 'medkit') { c.fillStyle = '#fff'; rr(c, -12 * s, -9 * s, 24 * s, 18 * s, 3 * s); c.fill(); c.fillStyle = '#e43d3d'; c.fillRect(-2.5 * s, -6 * s, 5 * s, 12 * s); c.fillRect(-6 * s, -2.5 * s, 12 * s, 5 * s); } else { const big = t === 'big', r = (big ? 9 : 6.5) * s; c.fillStyle = '#d8f0ff'; c.fillRect(-2.5 * s, -r - 6 * s, 5 * s, 7 * s); c.fillStyle = big ? '#3a7bff' : '#5cc8ff'; circ(c, 0, 0, r); c.fillStyle = 'rgba(255,255,255,.65)'; circ(c, -r * .35, -r * .35, r * .3); } }
      else if (it.kind === 'ammo') { c.fillStyle = '#3a3f48'; rr(c, -10 * s, -6 * s, 20 * s, 12 * s, 2 * s); c.fill(); c.fillStyle = AMMO_COL[it.atype]; for (let i = -1; i <= 1; i++) { rr(c, i * 6 * s - 2 * s, -9 * s, 4 * s, 10 * s, 2 * s); c.fill(); } }
      else if (it.kind === 'mats') { const m = it.mat; c.fillStyle = MAT_COL[m]; if (m === 'wood') { rr(c, -11 * s, -7 * s, 22 * s, 14 * s, 2 * s); c.fill(); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 1.5 * s; c.beginPath(); c.moveTo(-11 * s, -2 * s); c.lineTo(11 * s, -2 * s); c.moveTo(-11 * s, 3 * s); c.lineTo(11 * s, 3 * s); c.stroke(); } else if (m === 'stone') { c.fillRect(-11 * s, -7 * s, 10 * s, 6 * s); c.fillRect(1 * s, -7 * s, 10 * s, 6 * s); c.fillRect(-6 * s, 1 * s, 12 * s, 6 * s); } else { rr(c, -11 * s, -8 * s, 22 * s, 16 * s, 3 * s); c.fill(); c.fillStyle = '#dfe6ee'; for (const [a, b] of [[-7, -4], [7, -4], [-7, 4], [7, 4]]) circ(c, a * s, b * s, 1.6 * s); } }
      else if (it.kind === 'pick') { c.save(); c.rotate(-.7); c.fillStyle = '#7a4b2a'; c.fillRect(-2 * s, -14 * s, 4 * s, 28 * s); c.fillStyle = '#c9ced6'; c.beginPath(); c.moveTo(-14 * s, -12 * s); c.quadraticCurveTo(0, -20 * s, 14 * s, -12 * s); c.lineTo(0, -14 * s); c.closePath(); c.fill(); c.restore(); }
    }
    /* each gun has its own silhouette and colours so they read apart at a glance (AR: long, black + tan, curved mag, scope;
       SMG: short boxy steel-blue body, straight stick mag, wire stock). Drawn along +x, centred, at scale s. */
    const GRIPS = { pistol: [[-6.5, 6]], smg: [[-7, 7], [1, 9]], ar: [[-8, 7], [9, 2.5]], shotgun: [[-10, 2], [8.5, 3]], sniper: [[-10.5, 7], [3, 1.5]], rocket: [[-1.5, 9.5], [7.5, 9]] };
    function gunShape(c, type, rar, s) {
      const rc = RAR.col[rar], P = pts => { c.beginPath(); c.moveTo(pts[0][0] * s, pts[0][1] * s); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0] * s, pts[i][1] * s); c.closePath(); c.fill(); }, B = (x, y, w, h, col, r) => { c.fillStyle = col; if (r) { rr(c, x * s, y * s, w * s, h * s, r * s); c.fill(); } else c.fillRect(x * s, y * s, w * s, h * s); };
      c.save(); c.lineJoin = 'round';
      if (type === 'pistol') {
        c.fillStyle = '#24262c'; P([[-7, 1], [-2, 1], [-4, 9], [-9.5, 9]]);
        B(-10, -4.5, 19, 5.5, '#3a3d45', 1.2); B(-10, -4.5, 19, 1.6, '#55595f'); B(8, -3.5, 2.5, 3, '#15171b'); B(-6, -3.6, 9, 1.8, rc);
        c.strokeStyle = '#24262c'; c.lineWidth = 1.3 * s; c.beginPath(); c.arc(0, 2.6 * s, 2.4 * s, 0, Math.PI); c.stroke();
      } else if (type === 'smg') {
        c.strokeStyle = '#2a2f37'; c.lineWidth = 1.6 * s; c.strokeRect(-15 * s, -2.5 * s, 7 * s, 4.5 * s);
        B(-9, -4.5, 16, 8.5, '#6f8296', 1.5); B(-9, -4.5, 16, 2, '#93a6ba'); B(7, -2.2, 8.5, 4.4, '#20242a', 1.5); B(13.5, -2.7, 2.5, 5.4, '#15181c');
        c.fillStyle = '#20242a'; P([[-1, 3.5], [3, 3.5], [3, 15], [-1, 15]]); B(-1, 12.5, 4, 2.5, rc);
        c.fillStyle = '#2a2f37'; P([[-8.5, 3.5], [-4.5, 3.5], [-5.5, 9.5], [-9.5, 9.5]]);
        B(-6, -6.5, 10, 2, '#2a2f37'); B(-6, -1.2, 9, 2.4, rc);
      } else if (type === 'ar') {
        c.fillStyle = '#b8945e'; P([[-19, -3], [-11, -4], [-11, 4], [-19, 5.5]]); B(-19, -3.2, 1.6, 8.8, '#8b6b43');
        B(-11, -4, 15, 8, '#1d2024', 1); B(4, -3.4, 10, 6.8, '#b8945e', 1.5); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .9 * s; c.beginPath(); for (const q of [6.5, 9, 11.5]) { c.moveTo(q * s, -3 * s); c.lineTo(q * s, 3 * s); } c.stroke();
        B(14, -1.4, 6, 2.8, '#1d2024'); B(17.5, -3.6, 1.6, 2.4, '#1d2024');
        B(-8, -8.5, 10, 4.5, '#14161a', 1.5); c.fillStyle = '#5fd0ff'; c.beginPath(); c.arc(2 * s, -6.25 * s, 1.5 * s, 0, TAU); c.fill();
        c.fillStyle = '#26292e'; P([[-2.5, 4], [2.5, 4], [5.5, 12.5], [1, 13.5]]);
        c.fillStyle = '#8b6b43'; P([[-9, 4], [-5.5, 4], [-6.5, 9.5], [-10, 9.5]]);
        B(-10, -1.2, 12, 2.4, rc);
      } else if (type === 'shotgun') {
        c.fillStyle = '#7a4b2a'; P([[-18, -3], [-8, -3.5], [-8, 3.5], [-18, 5]]); B(-18, -3, 1.8, 8, '#4f2f18');
        B(-8, -3.6, 10, 7.2, '#2a2c31', 1); B(2, -2.6, 16, 2.6, '#3a3d44'); B(2, .4, 13, 2.4, '#26282d'); B(5, -.4, 7.5, 4.6, '#9a6236', 1.5);
        c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .8 * s; c.beginPath(); for (const q of [7, 9, 11]) { c.moveTo(q * s, 0); c.lineTo(q * s, 4 * s); } c.stroke();
        B(-7, -1, 8, 2, rc);
      } else if (type === 'sniper') {
        c.fillStyle = '#3d4a35'; P([[-24, -3], [-14, -4], [-14, 4], [-24, 6]]); B(-24, -3, 1.8, 9, '#2a3324');
        B(-14, -3.6, 15, 7.2, '#2b3127', 1); B(1, -1.5, 23, 3, '#1b1e1a'); B(21, -2.4, 3, 4.8, '#14161a');
        B(-12, -9.5, 16, 5, '#121417', 2); B(-13.5, -10.3, 2.5, 6.6, '#121417'); B(3.5, -10.3, 2.5, 6.6, '#121417'); c.fillStyle = '#7ad0ff'; c.fillRect(5 * s, -8.6 * s, 1.2 * s, 3.2 * s);
        B(-3, 3.5, 2.2, 4, '#1b1e1a'); c.fillStyle = '#2a3324'; P([[-12, 4], [-8, 4], [-9, 9], [-13, 9]]); B(-12, -1.2, 12, 2.4, rc);
      } else if (type === 'rocket') {
        B(-22, -6, 44, 12, '#5d6f37', 6); B(-22, -6, 44, 3, '#7c9049', 2); B(-23, -6.5, 4, 13, '#2a2d2a', 1.5); B(18, -6.8, 4.5, 13.6, '#2a2d2a', 1.5);
        c.fillStyle = '#ff6a3d'; c.beginPath(); c.arc(22.5 * s, 0, 4 * s, -Math.PI / 2, Math.PI / 2); c.fill();
        B(-5, -11, 9, 5, '#2a2d2a', 1); B(-3, 6, 4, 6, '#2a2d2a'); B(6, 6, 3.5, 5, '#2a2d2a'); B(-14, -1.5, 22, 3, rc);
      }
      c.restore();
    }
    function drawItem(it) { const bob = Math.sin(time * 3 + it.x * .1) * 2, col = itemCol(it); ctx.save(); ctx.translate(it.x, it.y + bob);
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 26); g.addColorStop(0, hexA(col, .55)); g.addColorStop(1, hexA(col, 0)); ctx.fillStyle = g; ctx.fillRect(-26, -26, 52, 52);
      if (it.kind === 'gun') { ctx.fillStyle = hexA(col, .85); ctx.fillRect(-2, -30, 4, 24); }
      ctx.rotate(it.kind === 'gun' ? -.35 : 0); drawItemIcon(ctx, it, 1); ctx.restore(); }
    function drawProp(p, a) { const sp = p.spr; if (!sp) return; ctx.globalAlpha = a; const k = p.size / sp.s * (1 + Math.sin(p.wob * 22) * p.wob * .07), w = sp.width / 2 * k, h = sp.height / 2 * k; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.drawImage(sp, -w / 2, -h / 2, w, h); ctx.restore(); ctx.globalAlpha = 1;
      if (p.hp < p.max && p.type !== 'fountain' && p.wob > 0) { ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(p.x - 20, p.y - p.size - 8, 40, 5); ctx.fillStyle = '#8fe36b'; ctx.fillRect(p.x - 20, p.y - p.size - 8, 40 * Math.max(0, p.hp) / p.max, 5); } }
    function drawWall(w) { ctx.globalAlpha = w.built ? .45 + .55 * w.prog : 1; ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(w.x + 3, w.y + 5, w.w, w.h); ctx.fillStyle = w.col; ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.fillStyle = 'rgba(255,255,255,.2)'; if (w.w > w.h) ctx.fillRect(w.x, w.y, w.w, 3); else ctx.fillRect(w.x, w.y, 3, w.h);
      if (w.built) { ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 1.5; ctx.beginPath(); const st = w.mat === 'wood' ? 20 : 25; if (w.mat !== 'metal') { if (w.w > w.h) for (let i = st; i < w.w; i += st) { ctx.moveTo(w.x + i, w.y); ctx.lineTo(w.x + i, w.y + w.h); } else for (let i = st; i < w.h; i += st) { ctx.moveTo(w.x, w.y + i); ctx.lineTo(w.x + w.w, w.y + i); } } ctx.stroke(); if (w.mat === 'metal') { ctx.fillStyle = '#d6dde6'; if (w.w > w.h) for (let i = 12; i < w.w; i += 25) circ(ctx, w.x + i, w.y + w.h / 2, 1.8); else for (let i = 12; i < w.h; i += 25) circ(ctx, w.x + w.w / 2, w.y + i, 1.8); }
        if (w.prog < 1) { ctx.strokeStyle = '#7fd8ff'; ctx.lineWidth = 2; ctx.strokeRect(w.x, w.y, w.w, w.h); } }
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1.2; ctx.strokeRect(w.x, w.y, w.w, w.h);
      if (w.hp < w.max * .55) { ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); const cx = w.x + w.w / 2, cy = w.y + w.h / 2; ctx.moveTo(cx - 6, cy - 4); ctx.lineTo(cx, cy + 2); ctx.lineTo(cx + 7, cy - 3); ctx.stroke(); }
      if (w.built && w.hp < w.max && player && dist(player.x, player.y, w.x + w.w / 2, w.y + w.h / 2) < 220) { ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(w.x + w.w / 2 - 18, w.y + w.h / 2 - 3, 36, 6); ctx.fillStyle = '#7fd8ff'; ctx.fillRect(w.x + w.w / 2 - 18, w.y + w.h / 2 - 3, 36 * Math.max(0, w.hp) / w.max, 6); }
      ctx.globalAlpha = 1; }
    function drawRoof(b) { if (b.alpha < .02) return; ctx.globalAlpha = b.alpha; const x = b.x - 6, y = b.y - 6, w = b.w + 12, h = b.h + 12;
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x + 16, y + 18, w, h); ctx.fillStyle = b.roof; ctx.fillRect(x, y, w, h);
      const hw = Math.min(w, h) / 2; ctx.fillStyle = 'rgba(255,255,255,.14)';
      if (w >= h) { poly(ctx, [[x, y], [x + w, y], [x + w - hw, y + hw], [x + hw, y + hw]]); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,.16)'; poly(ctx, [[x, y + h], [x + w, y + h], [x + w - hw, y + hw], [x + hw, y + hw]]); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,.07)'; poly(ctx, [[x + w, y], [x + w, y + h], [x + w - hw, y + hw]]); ctx.fill(); }
      else { poly(ctx, [[x, y], [x, y + h], [x + hw, y + h - hw], [x + hw, y + hw]]); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,.16)'; poly(ctx, [[x + w, y], [x + w, y + h], [x + hw, y + h - hw], [x + hw, y + hw]]); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,.07)'; poly(ctx, [[x, y + h], [x + w, y + h], [x + hw, y + h - hw]]); ctx.fill(); }
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,.08)'; ctx.lineWidth = 2; ctx.beginPath(); if (w >= h) for (let j = y + 12; j < y + h; j += 12) { ctx.moveTo(x, j); ctx.lineTo(x + w, j); } else for (let i = x + 12; i < x + w; i += 12) { ctx.moveTo(i, y); ctx.lineTo(i, y + h); } ctx.stroke(); ctx.restore();
      ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.lineWidth = 2; ctx.beginPath(); if (w >= h) { ctx.moveTo(x + hw, y + hw); ctx.lineTo(x + w - hw, y + hw); ctx.moveTo(x, y); ctx.lineTo(x + hw, y + hw); ctx.lineTo(x, y + h); ctx.moveTo(x + w, y); ctx.lineTo(x + w - hw, y + hw); ctx.lineTo(x + w, y + h); } else { ctx.moveTo(x + hw, y + hw); ctx.lineTo(x + hw, y + h - hw); ctx.moveTo(x, y); ctx.lineTo(x + hw, y + hw); ctx.lineTo(x + w, y); ctx.moveTo(x, y + h); ctx.lineTo(x + hw, y + h - hw); ctx.lineTo(x + w, y + h); } ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h);
      if (b.neon) { ctx.shadowColor = b.neon; ctx.shadowBlur = 16; ctx.strokeStyle = b.neon; ctx.lineWidth = 4; ctx.strokeRect(x + 6, y + 6, w - 12, h - 12); ctx.shadowBlur = 0; }
      ctx.fillStyle = b.neon ? '#5b6573' : '#6b4a3a'; ctx.fillRect(x + w * .72, y + h * .22, 18, 18); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x + w * .72 + 4, y + h * .22 + 4, 10, 10);
      ctx.globalAlpha = 1; }
    function drawEnt(e) {
      const pl = e === player, mt = MODE > 1 && isMate(player, e); let a = 1; if (!pl && !mt && e.inBush && !(player && player.alive && dist(player.x, player.y, e.x, e.y) < 130)) a = .22;
      if (e.down && e.state === 'ground') { drawDown(e, pl, mt); return; }
      if (mt && e.state === 'ground') { ctx.strokeStyle = hexA(e.color, .85); ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(e.x, e.y + 4, 25, 20, 0, 0, TAU); ctx.stroke(); }
      if (e.state === 'glide') { ctx.save(); ctx.globalAlpha = .25; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(e.x + e.z * 70, e.y + e.z * 80, 22, 16, 0, 0, TAU); ctx.fill(); ctx.restore(); }
      ctx.save(); ctx.globalAlpha = a; ctx.translate(e.x, e.y);
      const sc = e.state === 'glide' ? 1 + e.z * .8 : 1; ctx.scale(sc, sc);
      if (e.state === 'ground') { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(4, 7, 18, 14, 0, 0, TAU); ctx.fill(); }
      if (e.state === 'glide') { const hd = Math.atan2(e.vy, e.vx); ctx.save(); ctx.rotate(hd); ctx.fillStyle = e.dark; poly(ctx, [[34, 0], [-14, -42], [-6, 0], [-14, 42]]); ctx.fill(); ctx.fillStyle = e.color; poly(ctx, [[30, 0], [-10, -36], [-4, 0], [-10, 36]]); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.55)'; poly(ctx, [[22, 0], [-2, -22], [0, 0], [-2, 22]]); ctx.fill(); ctx.restore(); }
      ctx.rotate(e.ang);
      const it = held(e), skin = '#f2c9a0';
      const hand = (x, y) => { ctx.fillStyle = skin; circ(ctx, x, y, 4.6); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, 4.6, 0, TAU); ctx.stroke(); };
      if (e.state === 'ground') {
        if (it && it.kind === 'gun') { const K = it.type === 'pistol' || it.type === 'smg' ? 1.3 : 1.12, L = GUNS[it.type].len * K, k = e.flash > 0 ? -3 : 0, rk = it.type === 'rocket', cx = 6 + L / 2 + k, cy = rk ? 1 : 5; ctx.save(); ctx.translate(cx, cy); gunShape(ctx, it.type, it.rarity, K); ctx.restore();
          for (const [gx, gy] of GRIPS[it.type]) hand(cx + gx * K, cy + gy * K);
          if (e.flash > 0) { ctx.fillStyle = rk ? '#ffb070' : '#fff3a0'; ctx.beginPath(); const mx = 7 + L + k; ctx.moveTo(mx, 6); ctx.lineTo(mx + 16, 1); ctx.lineTo(mx + 10, 6); ctx.lineTo(mx + 16, 11); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,220,120,.5)'; circ(ctx, mx + 5, 6, 8); } }
        else if (it && it.kind === 'heal') { ctx.save(); ctx.translate(20, 7); drawItemIcon(ctx, it, .6); ctx.restore(); hand(14, 10); }
        else { const sw = e.swing > 0 ? Math.sin(e.swing * Math.PI) * 1.7 - .5 : -.5; ctx.save(); ctx.translate(6, 9); ctx.rotate(-sw); ctx.fillStyle = '#7a4b2a'; ctx.fillRect(0, -2, 30, 4); ctx.fillStyle = '#c9ced6'; ctx.beginPath(); ctx.moveTo(26, -13); ctx.quadraticCurveTo(38, 0, 26, 13); ctx.lineTo(31, 0); ctx.closePath(); ctx.fill(); hand(10, 0); ctx.restore(); }
      }
      ctx.fillStyle = e.dark; rr(ctx, -21, -10, 11, 20, 4); ctx.fill();
      ctx.fillStyle = e.dark; circ(ctx, 0, 0, 17); ctx.fillStyle = e.color; circ(ctx, -1, -1, 15); ctx.fillStyle = 'rgba(255,255,255,.28)'; circ(ctx, -5, -5, 6);
      ctx.fillStyle = '#1e2230'; rr(ctx, 5, -8, 7, 16, 3); ctx.fill(); ctx.fillStyle = 'rgba(130,225,255,.85)'; ctx.fillRect(7, -6, 2.5, 5);
      if (pl) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, 18, 0, TAU); ctx.stroke(); }
      ctx.restore();
      if (mt && a > .1) { ctx.font = '800 13px ' + FR; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.65)'; const nm = '◆ ' + e.name; ctx.strokeText(nm, e.x, e.y - 48); ctx.fillStyle = e.color; ctx.fillText(nm, e.x, e.y - 48); }
      else if (!e.isBot && !pl && a > .5) { ctx.font = '800 13px ' + FR; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.strokeText(e.name, e.x, e.y - 46); ctx.fillStyle = e.color; ctx.fillText(e.name, e.x, e.y - 46); }
      if (e.using) { const h = held(e), k = e.using.t / e.using.dur; ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(e.x, e.y, 26, 0, TAU); ctx.stroke(); ctx.strokeStyle = h && h.kind === 'heal' && HEALS[h.type].sh ? '#5cc8ff' : '#7dff8a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(e.x, e.y, 26, -Math.PI / 2, -Math.PI / 2 + k * TAU); ctx.stroke(); }
      if (!pl && (e.hitT > 0 || mt) && e.state === 'ground' && a > .1) { ctx.globalAlpha = mt ? 1 : clamp(e.hitT, 0, 1); const bw = 40; ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(e.x - bw / 2 - 1, e.y - 38, bw + 2, 10); ctx.fillStyle = '#4fb3ff'; ctx.fillRect(e.x - bw / 2, e.y - 37, bw * e.sh / 100, 3.5); ctx.fillStyle = '#6be36b'; ctx.fillRect(e.x - bw / 2, e.y - 33, bw * Math.max(0, e.hp) / 100, 4); ctx.globalAlpha = 1; }
    }
    function drawDown(e, pl, mt) {
      const pul = .5 + .5 * Math.sin(time * 6);
      ctx.save(); ctx.translate(e.x, e.y);
      ctx.fillStyle = 'rgba(255,60,60,' + (.12 + .12 * pul) + ')'; circ(ctx, 0, 0, 34);
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(3, 6, 20, 12, 0, 0, TAU); ctx.fill();
      ctx.rotate(e.ang); ctx.scale(1, .78); ctx.fillStyle = e.dark; circ(ctx, 0, 0, 16); ctx.fillStyle = shade(e.color, -.15); circ(ctx, -1, -1, 14); ctx.fillStyle = '#1e2230'; rr(ctx, 5, -7, 6, 14, 3); ctx.fill();
      ctx.fillStyle = '#f2c9a0'; circ(ctx, 14, -12, 4.4); circ(ctx, 14, 12, 4.4);
      ctx.restore();
      if (e.revP > 0) { ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(e.x, e.y, 30, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#7dff8a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(e.x, e.y, 30, -Math.PI / 2, -Math.PI / 2 + e.revP * TAU); ctx.stroke(); }
      ctx.font = '900 12px ' + FR; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.7)';
      const lab = (mt ? '✚ ' + e.name + ' — ' : '') + (e.revP > 0 ? 'REVIVING' : 'DOWN'); ctx.strokeText(lab, e.x, e.y - 40); ctx.fillStyle = mt || pl ? '#ff9a9a' : '#ffd0d0'; ctx.fillText(lab, e.x, e.y - 40);
      const bw = 40; ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(e.x - bw / 2 - 1, e.y - 31, bw + 2, 7); ctx.fillStyle = '#ff5a5a'; ctx.fillRect(e.x - bw / 2, e.y - 30, bw * clamp(e.hp, 0, 100) / 100, 5);
    }
    function drawBus() { const a = bus.ang; ctx.save(); ctx.translate(bus.x + 130, bus.y + 160); ctx.rotate(a); ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.beginPath(); ctx.ellipse(0, 0, 165, 62, 0, 0, TAU); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(bus.x, bus.y); ctx.rotate(a);
      ctx.fillStyle = '#ffcf33'; poly(ctx, [[-130, 0], [-200, -60], [-175, 0], [-200, 60]]); ctx.fill(); poly(ctx, [[-140, -6], [-190, -6], [-190, 6], [-140, 6]]); ctx.fill();
      const g = ctx.createLinearGradient(0, -64, 0, 64); g.addColorStop(0, '#d7a6ff'); g.addColorStop(.5, '#7b3fe4'); g.addColorStop(1, '#3a178a'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 170, 64, 0, 0, TAU); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 170, 64, 0, 0, TAU); ctx.clip(); ctx.fillStyle = 'rgba(255,207,51,.8)'; for (let i = -150; i < 170; i += 64) ctx.fillRect(i, -70, 16, 140); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.ellipse(-20, -28, 120, 16, 0, 0, TAU); ctx.fill(); ctx.restore();
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, 170, 64, 0, 0, TAU); ctx.stroke();
      for (const sy of [-70, 70]) { ctx.fillStyle = '#2b2f3a'; ctx.fillRect(-20, sy - 6, 30, 12); ctx.save(); ctx.translate(-24, sy); ctx.rotate(time * 30); ctx.fillStyle = 'rgba(220,230,255,.7)'; ctx.fillRect(-2, -22, 4, 44); ctx.restore(); }
      ctx.font = '22px ' + FL; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText('SKY BARGE', 10, 4);
      ctx.restore(); }

    /* ---------- HUD ---------- */
    function hud() {
      const p = player, f = focusEnt(), u = U(), T = isTouch();
      if (cam.zoom < .75 * viewZoom()) { const a = clamp((.75 * viewZoom() - cam.zoom) / (.2 * viewZoom()), 0, 1); ctx.globalAlpha = a; for (const q of POIS) { const [sx0, sy0] = w2s(q.x, q.y); tx(q.name.toUpperCase(), sx0, sy0 - 30, 16 * u, q.city ? '#ff9cf5' : '#fff', 'center', true); } ctx.globalAlpha = 1; }
      for (const n of nums) { const [sx0, sy0] = w2s(n.x, n.y); ctx.globalAlpha = clamp(n.life * 2, 0, 1); tx(String(n.v), sx0, sy0, (n.icon ? 16 : 20) * u, n.col, 'center', true); } ctx.globalAlpha = 1;
      if (p.alive && p.state === 'ground') {
        for (const it of items) { if (it.dead) continue; const d = dist(p.x, p.y, it.x, it.y); if (d > 150) continue; const [sx0, sy0] = w2s(it.x, it.y); ctx.globalAlpha = clamp((150 - d) / 60, 0, 1); tx(itemName(it), sx0, sy0 - 26 * cam.zoom - 10, 12 * u, itemCol(it)); } ctx.globalAlpha = 1;
        const bc = nearChest(p, 72), dm = MODE > 1 && !p.down ? downedMateNear(p, 80) : null; let pr = null;
        if (p.reviving && p.reviving.down) { const [sx0, sy0] = w2s(p.reviving.x, p.reviving.y); pr = ['Reviving ' + p.reviving.name + '… ' + Math.round(p.reviving.revP * 100) + '%', sx0, sy0 - 62, '#7dff8a']; }
        else if (dm) { const [sx0, sy0] = w2s(dm.x, dm.y); pr = [(T ? 'USE: ' : '[E] ') + 'Revive ' + dm.name, sx0, sy0 - 62, '#7dff8a']; }
        else if (p.down) pr = null;
        else if (bc) { const [sx0, sy0] = w2s(bc.x, bc.y); pr = [(T ? 'USE: ' : '[E] ') + 'Open Chest', sx0, sy0 - 40, '#ffd84a']; }
        else { const bi = nearItem(p, 64); if (bi && (bi.noAuto || (bi.kind === 'gun' || bi.kind === 'heal') && !p.inv.some(s => !s))) { const [sx0, sy0] = w2s(bi.x, bi.y); pr = [(T ? 'USE: ' : '[E] ') + (p.inv.some(s => !s) ? 'Pick up ' : 'Swap for ') + itemName(bi), sx0, sy0 - 46, itemCol(bi)]; } }
        if (pr) { ctx.font = '800 ' + (14 * u) + 'px ' + FR; const tw = ctx.measureText(pr[0]).width + 22; ctx.fillStyle = 'rgba(15,18,35,.75)'; rr(ctx, pr[1] - tw / 2, pr[2] - 14 * u, tw, 28 * u, 8); ctx.fill(); ctx.strokeStyle = pr[3]; ctx.lineWidth = 1.5; ctx.stroke(); tx(pr[0], pr[1], pr[2], 14 * u, '#fff'); }
      }
      if (f && f.alive && f.state === 'ground' && dist(f.x, f.y, storm.x, storm.y) > storm.r) { const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .25, W / 2, H / 2, Math.max(W, H) * .7); g.addColorStop(0, 'rgba(120,40,200,0)'); g.addColorStop(1, 'rgba(120,40,200,.6)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
      if (hurt > 0) { const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.max(W, H) * .7); g.addColorStop(0, 'rgba(255,0,0,0)'); g.addColorStop(1, 'rgba(255,30,30,' + hurt * .6 + ')'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
      drawMinimap();
      if (p.alive) { drawBars(); drawHotbar(); drawMats(); }
      drawTeam(); drawFeed();
      if (banner) { const a = clamp(Math.min(banner.t, 3 - banner.t) * 2, 0, 1); ctx.globalAlpha = a; tx('— ' + banner.s.toUpperCase() + ' —', W / 2, H * .22, Math.min(40 * u, W / 14), '#fff', 'center', true); ctx.globalAlpha = 1; }
      if (bigMsg) { ctx.globalAlpha = clamp(bigMsg.t * 1.5, 0, 1); tx(bigMsg.s, W / 2, H * .3, Math.min(30 * u, W / 18), bigMsg.c, 'center', true); ctx.globalAlpha = 1; }
      const hb = hotbarGeom();
      toasts.forEach((t, i) => { ctx.globalAlpha = clamp(t.t * 2, 0, 1); tx(t.s, W / 2, hb.y - 60 * u - (toasts.length - 1 - i) * 22 * u, 14 * u, t.c); }); ctx.globalAlpha = 1;
      if (p.alive && p.state === 'bus') {
        if (!bus.canJump) tx('Sky Barge approaching the island…', W / 2, H * .7, 22 * u, '#fff', 'center', true);
        else { const bw = Math.min(W * .7, 300 * u), bh = 58 * u; button('jump', W / 2 - bw / 2, H * .7 - bh / 2, bw, bh, T ? 'TAP TO JUMP' : 'JUMP (SPACE)', { fn: () => { wantJump = true; } }); }
        tx(T ? 'Tap the minimap to plan your drop' : 'M — open the map to plan your drop', W / 2, H * .7 + 50 * u, 13 * u, '#fff');
      }
      if (p.alive && p.down) tx(standingMate(p) ? 'You\'re down — crawl to ' + standingMate(p).name + ' so they can revive you' : 'You\'re down', W / 2, hb.y - 40 * u, 14 * u, '#ff9a9a', 'center', false, 800);
      if (p.alive && p.state === 'glide') tx(T ? 'GLIDING — steer with the left stick' : 'GLIDING — steer with WASD', W / 2, H * .75, 16 * u, '#fff', 'center', true);
      if (p.alive && p.state === 'ground' && matchT < 70 && !buildMode && p.inv.every(s => !s)) tx('Find a gun! Chests glow gold' + (T ? ' — tap USE' : ' — press E'), W / 2, hb.y - 40 * u, 13 * u, '#ffe27a');
      if (buildMode && p.alive) { const m = MATS[p.matSel]; tx('BUILD · ' + m.toUpperCase() + ' (' + p.mats[m] + ')' + (T ? '' : '  ·  [T] material  ·  [B] box up  ·  [Q] exit'), W / 2, hb.y - 40 * u, 13 * u, '#7fd8ff'); }
      if (p.alive && T) drawTouch();
      if (!p.alive && G.state === 'run') { tx('SPECTATING ' + (isMate(p, f) ? 'TEAMMATE ' : '') + (f && f !== p ? f.name.toUpperCase() : ''), W / 2, 50 * u, 22 * u, '#fff', 'center', true); if (!endInfo && !G.spec && MP.role !== 'host') { const bw = 130 * u, bh = 36 * u; button('leave', W / 2 - bw / 2, 72 * u, bw, bh, MP.role === 'solo' ? 'PLAY AGAIN' : 'LEAVE', { fs: 16 * u, alt: true, fn: () => endButton() }); } }
      if (G.spec && !p.alive) { const bw = 150 * u, bh = 40 * u; button('again2', W / 2 - bw / 2, 72 * u, bw, bh, MP.role === 'solo' ? 'PLAY AGAIN' : 'LOBBY', { fs: 18 * u, fn: () => endButton() }); }
      drawCrosshair();
      if (showMap) drawFullMap();
    }
    const compact = () => isTouch() || W < 700;
    function minimapGeom() { const u = U(), T = compact(), s = Math.round(T ? Math.min(130 * u + 20, W * .36) : Math.min(210 * u, W * .22)); return { s, x: W - s - 12, y: 12 }; }
    function drawMinimap() { const { s, x, y } = minimapGeom(), k = s / MAP, u = U();
      BTN.push({ id: 'map', x, y, w: s, h: s, fn: () => { showMap = !showMap; } });
      ctx.save(); rr(ctx, x - 4, y - 4, s + 8, s + 8, 12); ctx.fillStyle = 'rgba(10,15,35,.65)'; ctx.fill(); rr(ctx, x, y, s, s, 9); ctx.clip(); ctx.drawImage(miniCv, x, y, s, s);
      ctx.beginPath(); ctx.rect(x, y, s, s); ctx.arc(x + storm.x * k, y + storm.y * k, Math.max(.5, storm.r * k), 0, TAU, true); ctx.fillStyle = 'rgba(120,50,210,.45)'; ctx.fill();
      if (storm.stage !== 'done') { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.3; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.arc(x + storm.tx * k, y + storm.ty * k, Math.max(.5, storm.tr * k), 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
      if (bus.active) { ctx.strokeStyle = 'rgba(255,221,85,.8)'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(x + bus.x0 * k, y + bus.y0 * k); ctx.lineTo(x + bus.x1 * k, y + bus.y1 * k); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#b98aff'; circ(ctx, x + bus.x * k, y + bus.y * k, 4); }
      for (const e of ents) if (e !== player && e.alive && e.state !== 'bus' && (MODE > 1 ? isMate(player, e) : !e.isBot)) { ctx.fillStyle = e.down ? '#ff5a5a' : e.color; ctx.strokeStyle = MODE > 1 ? '#fff' : '#000'; ctx.lineWidth = MODE > 1 ? 1.5 : 1; ctx.beginPath(); ctx.arc(x + e.x * k, y + e.y * k, MODE > 1 ? 4 : 3.5, 0, TAU); ctx.fill(); ctx.stroke(); }
      const f = focusEnt(); if (f) { ctx.save(); ctx.translate(x + f.x * k, y + f.y * k); ctx.rotate(f.ang); ctx.fillStyle = f === player ? '#ffdd55' : '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; poly(ctx, [[7, 0], [-5, -5], [-2, 0], [-5, 5]]); ctx.fill(); ctx.stroke(); ctx.restore(); }
      ctx.restore();
      const alive = ents.filter(e => e.alive).length;
      ctx.fillStyle = 'rgba(10,15,35,.65)'; rr(ctx, x - 4, y + s + 8, s + 8, 44 * u, 10); ctx.fill();
      tx('👤 ' + alive + (MODE > 1 ? ' · ' + teamsLeft().size + 'T' : ''), x + 6, y + s + 8 + 12 * u, 13 * u, '#fff', 'left'); tx('☠ ' + (player ? player.kills : 0), x + s * .68, y + s + 8 + 12 * u, 13 * u, '#ff9a9a', 'left');
      const st = storm.stage === 'wait' ? 'Storm in ' + fmtT(storm.timer) : storm.stage === 'shrink' ? 'Storm closing ' + fmtT(storm.timer) : 'Final storm';
      tx(st, x + 6, y + s + 8 + 31 * u, 11 * u, storm.stage === 'shrink' ? '#d9a6ff' : '#fff', 'left', false, 700);
    }
    function teamPanelH() { return MODE > 1 && player ? mates(player).length * 22 * U() + 8 : 0; }
    /* teammates list: name, shield/health, DOWN / OUT */
    function drawTeam() { if (MODE < 2 || !player) return; const L = mates(player); if (!L.length) return; const u = U(), T = compact(), rh = 22 * u, w = T ? Math.min(150 * u, W * .38) + 44 * u : Math.min(260 * u, W * .26) + 44 * u;
      let y = T ? 70 * u : H - 66 * u - 14 - L.length * rh; const x = 8;
      ctx.fillStyle = 'rgba(10,15,35,.55)'; rr(ctx, x, y - 4, w, L.length * rh + 6, 10); ctx.fill();
      for (const m of L) { const cy = y + rh / 2; ctx.fillStyle = m.alive ? m.color : '#666'; circ(ctx, x + 12 * u, cy, 5.5 * u);
        ctx.globalAlpha = m.alive ? 1 : .5; ctx.font = '800 ' + (11 * u) + 'px ' + FR; const nm = m.name.length > 13 ? m.name.slice(0, 12) + '…' : m.name; tx(nm, x + 22 * u, cy, 11 * u, '#fff', 'left', false, 800);
        const bx = x + w * .52, bw = w * .44;
        if (!m.alive) tx('OUT', bx + bw / 2, cy, 11 * u, '#aaa', 'center', false, 800);
        else if (m.down) { ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(bx, cy - 4 * u, bw, 8 * u); ctx.fillStyle = '#ff5a5a'; ctx.fillRect(bx, cy - 4 * u, bw * clamp(m.hp, 0, 100) / 100, 8 * u); if (m.revP > 0) { ctx.fillStyle = '#7dff8a'; ctx.fillRect(bx, cy + 4 * u, bw * m.revP, 2.5 * u); } tx(m.revP > 0 ? 'REVIVING' : 'DOWN', bx + bw / 2, cy, 9 * u, '#fff', 'center', false, 900); }
        else { ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(bx, cy - 6 * u, bw, 4 * u); ctx.fillRect(bx, cy, bw, 6 * u); ctx.fillStyle = '#4fb3ff'; ctx.fillRect(bx, cy - 6 * u, bw * clamp(m.sh, 0, 100) / 100, 4 * u); ctx.fillStyle = '#6be36b'; ctx.fillRect(bx, cy, bw * clamp(m.hp, 0, 100) / 100, 6 * u); }
        ctx.globalAlpha = 1; y += rh; } }
    function drawFeed() { const u = U(), T = compact(); let y = T ? 76 * u + teamPanelH() : 22 * u; const max = T ? 3 : 6; let n = 0; for (const f of feed) { if (f.t <= 0 || n >= max) continue; n++; ctx.globalAlpha = clamp(f.t, 0, 1); const s = f.w === 'Left' ? f.v + ' left the match' : f.kn ? (f.k === f.v ? f.v + ' got knocked by the storm' : f.k + ' knocked ' + f.v) : f.w === 'Bled out' && f.k === f.v ? f.v + ' bled out' : f.k === f.v ? f.v + ' was lost to the storm' : f.k + '  ✖  ' + f.v; const fs = 12 * u; ctx.font = '700 ' + fs + 'px ' + FR; const tw = ctx.measureText(s).width + 16; ctx.fillStyle = f.me ? 'rgba(120,70,10,.7)' : 'rgba(10,15,35,.6)'; rr(ctx, 12, y - 10 * u, tw, 20 * u, 6); ctx.fill(); tx(s, 20, y, fs, f.kn ? (f.me ? '#ffb36b' : '#ffd6b0') : f.me ? '#ffdd55' : '#fff', 'left', false, 700); if (!T && f.w && f.w !== 'Storm' && f.w !== 'Left') tx(f.w, 20 + tw, y, 10 * u, 'rgba(255,255,255,.6)', 'left', false, 600); y += 24 * u; } ctx.globalAlpha = 1; }
    function drawBars() { const p = player, u = U(), T = compact(), bw = T ? Math.min(150 * u, W * .38) : Math.min(260 * u, W * .26), x = 14, y = T ? 14 : H - 66 * u;
      ctx.fillStyle = 'rgba(10,15,35,.6)'; rr(ctx, x - 6, y - 8, bw + 48 * u, 56 * u, 12); ctx.fill();
      const bx = x + 32 * u;
      ctx.fillStyle = 'rgba(255,255,255,.12)'; rr(ctx, bx, y, bw, 12 * u, 5); ctx.fill(); if (p.sh > 0) { const g = ctx.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, '#2f8cff'); g.addColorStop(1, '#6fd6ff'); ctx.fillStyle = g; rr(ctx, bx, y, bw * p.sh / 100, 12 * u, 5); ctx.fill(); }
      ctx.fillStyle = 'rgba(255,255,255,.12)'; rr(ctx, bx, y + 18 * u, bw, 18 * u, 6); ctx.fill(); { const g = ctx.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, p.down ? '#c62828' : '#3fbf3f'); g.addColorStop(1, p.down ? '#ff6b6b' : '#8ef06a'); ctx.fillStyle = g; rr(ctx, bx, y + 18 * u, bw * Math.max(0, p.hp) / 100, 18 * u, 6); ctx.fill(); }
      tx(String(Math.ceil(p.sh)), x + 13 * u, y + 6 * u, 12 * u, '#7fd0ff'); tx(String(Math.max(0, Math.ceil(p.hp))), x + 13 * u, y + 27 * u, 15 * u, p.down ? '#ff8a8a' : '#9cf27c'); if (p.down) tx('DOWN', bx + bw / 2, y + 27 * u, 11 * u, '#fff', 'center', false, 900);
      if (!T) { tx('SHIELD', bx + 6, y + 6 * u, 9 * u, 'rgba(255,255,255,.85)', 'left', false, 800); tx('HEALTH', bx + 6, y + 27 * u, 10 * u, 'rgba(255,255,255,.9)', 'left', false, 800); } }
    function hotbarGeom() { const T = compact(), n = 6, gap = T ? 5 : 8, sz = Math.floor(Math.min(T ? 52 : 62, (W - (T ? 24 : 420)) / 6.6, (W - 40) / 7)), tw = n * sz + (n - 1) * gap; return { sz, gap, x0: (W - tw) / 2, y: H - sz - (T ? 12 : 22), n }; }
    function drawHotbar() { const p = player, u = U(), { sz, gap, x0, y: y0, n } = hotbarGeom();
      for (let i = 0; i < n; i++) { const x = x0 + i * (sz + gap), sel = p.sel === i && !buildMode, y = y0 - (sel ? 6 : 0), it = i === 0 ? { kind: 'pick' } : p.inv[i - 1];
        BTN.push({ id: 'slot' + i, x, y, w: sz, h: sz, fn: () => { if (p.sel === i && isTouch() && it && it.kind === 'heal') startUse(p, i - 1); selectSlot(p, i); buildMode = false; sx('click'); } });
        const rc = it && it.kind !== 'pick' ? itemCol(it) : null; rr(ctx, x, y, sz, sz, 10); const g = ctx.createLinearGradient(0, y, 0, y + sz); g.addColorStop(0, 'rgba(20,25,45,.72)'); g.addColorStop(1, rc ? hexA(rc, .8) : 'rgba(20,25,45,.72)'); ctx.fillStyle = g; ctx.fill();
        ctx.lineWidth = sel ? 3 : 1.5; ctx.strokeStyle = sel ? '#fff' : 'rgba(255,255,255,.22)'; ctx.stroke();
        if (it) { ctx.save(); ctx.translate(x + sz / 2, y + sz / 2 - 3); drawItemIcon(ctx, it, sz / 58); ctx.restore(); if (it.kind === 'gun') tx(String(it.mag), x + sz - 5, y + sz - 9, 11 * u, '#fff', 'right'); if (it.kind === 'heal') tx('×' + it.count, x + sz - 5, y + sz - 9, 11 * u, '#fff', 'right'); }
        if (!isTouch()) tx(String(i + 1), x + 8, y + 9, 10 * u, 'rgba(255,255,255,.75)', 'left');
        if (p.using && p.using.slot === i - 1) { ctx.fillStyle = 'rgba(125,255,138,.45)'; ctx.fillRect(x + 3, y + sz - 6, (sz - 6) * p.using.t / p.using.dur, 4); } }
      const it = curItem(p); if (it && !buildMode) { let s = itemName(it); if (it.kind === 'gun') s += '   ' + it.mag + ' / ' + p.ammo[GUNS[it.type].ammo]; tx(s, W / 2, y0 - 18 * u, 13 * u, itemCol(it)); }
      else if (p.sel === 0 && !buildMode) tx('Pickaxe — hit trees, rocks & crates for materials', W / 2, y0 - 18 * u, 12 * u, 'rgba(255,255,255,.8)'); }
    function drawMats() { const p = player, u = U(), T = compact();
      if (T) { const { s, x, y } = minimapGeom(), yy = y + s + 8 + 50 * u, bw = (s + 8) / 3; MATS.forEach((m, i) => { const bx = x - 4 + i * bw; BTN.push({ id: 'mat' + i, x: bx, y: yy, w: bw - 3, h: 26 * u, fn: () => { p.matSel = i; sx('click'); } }); ctx.fillStyle = buildMode && p.matSel === i ? 'rgba(127,216,255,.35)' : 'rgba(10,15,35,.6)'; rr(ctx, bx, yy, bw - 3, 26 * u, 7); ctx.fill(); ctx.save(); ctx.translate(bx + 11 * u, yy + 13 * u); drawItemIcon(ctx, { kind: 'mats', mat: m }, .55 * u); ctx.restore(); tx(String(p.mats[m]), bx + bw - 7, yy + 13 * u, 11 * u, '#fff', 'right'); }); return; }
      const x = W - 92 * u, y = H - 122 * u; ctx.fillStyle = 'rgba(10,15,35,.6)'; rr(ctx, x - 8, y - 8, 86 * u, 112 * u, 12); ctx.fill();
      MATS.forEach((m, i) => { const yy = y + i * 34 * u; BTN.push({ id: 'mat' + i, x: x - 4, y: yy, w: 78 * u, h: 30 * u, fn: () => { p.matSel = i; } }); if (buildMode && p.matSel === i) { ctx.strokeStyle = '#7fd8ff'; ctx.lineWidth = 2; rr(ctx, x - 3, yy - 1, 76 * u, 30 * u, 8); ctx.stroke(); } ctx.save(); ctx.translate(x + 15 * u, yy + 14 * u); drawItemIcon(ctx, { kind: 'mats', mat: m }, .85 * u); ctx.restore(); tx(String(p.mats[m]), x + 66 * u, yy + 14 * u, 15 * u, '#fff', 'right'); });
      let yy = y - 20 * u; for (const a of ['rocket', 'heavy', 'shell', 'med', 'light']) { if (p.ammo[a] > 0) { tx(AMMO_NAME[a].replace(' Ammo', '') + ' ' + p.ammo[a], W - 12, yy, 11 * u, AMMO_COL[a], 'right', false, 700); yy -= 17 * u; } } }
    function drawTouch() {
      const p = player, u = U(), hb = hotbarGeom(), r = 27 * u, x = W - r * 2 - 12, near = p.state === 'ground' && (nearChest(p, 72) || nearItem(p, 64) || (MODE > 1 && downedMateNear(p, 80)));
      if (p.state === 'ground' && !p.down) {
        const by = hb.y - 18 * u - r * 2 - 22 * u;
        button('use', x, by, r * 2, r * 2, 'USE', { round: true, ghost: true, glow: !!near, fs: 13 * u, fn: () => interact(p) });
        button('reload', x, by - r * 2 - 12 * u, r * 2, r * 2, '↻', { round: true, ghost: true, fs: 22 * u, fn: () => startReload(p) });
        button('build', x, by - (r * 2 + 12 * u) * 2, r * 2, r * 2, buildMode ? 'EXIT' : 'BUILD', { round: true, ghost: true, on: buildMode, fs: 11 * u, fn: () => { buildMode = !buildMode; if (buildMode) { p.reload = 0; p.using = null; } } });
        if (buildMode) { button('box', x - r * 2 - 10 * u, by - (r * 2 + 12 * u) * 3, r * 2, r * 2, 'BOX', { round: true, ghost: true, fs: 12 * u, fn: () => boxUp(p) }); button('matc', x - r * 2 - 10 * u, by - (r * 2 + 12 * u) * 2, r * 2, r * 2, '', { round: true, ghost: true, fn: () => { p.matSel = (p.matSel + 1) % 3; }, icon: (cx, cy) => { ctx.save(); ctx.translate(cx, cy); drawItemIcon(ctx, { kind: 'mats', mat: MATS[p.matSel] }, 1.1 * u); ctx.restore(); } }); }
      }
      if (p.state === 'ground' && !p.down) { const ag = aimGeom(), R0 = ag.R0, s = TS.r, v = s ? stickVec(s) : [0, 0], fire = Math.hypot(v[0], v[1]) > .55;
        ctx.fillStyle = s ? 'rgba(255,255,255,.16)' : 'rgba(10,15,35,.32)'; ctx.strokeStyle = buildMode ? 'rgba(127,216,255,.75)' : 'rgba(255,255,255,.55)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(ag.x, ag.y, R0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.setLineDash([4, 5]); ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ag.x, ag.y, R0 * .55, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = fire ? 'rgba(255,90,90,.8)' : 'rgba(255,255,255,.65)'; circ(ctx, ag.x + v[0] * R0, ag.y + v[1] * R0, R0 * .4);
        if (!s) { ctx.strokeStyle = 'rgba(20,25,45,.7)'; ctx.lineWidth = 2; const cx = ag.x, cy = ag.y, k = R0 * .18; ctx.beginPath(); ctx.arc(cx, cy, k, 0, TAU); ctx.moveTo(cx - k * 1.7, cy); ctx.lineTo(cx + k * 1.7, cy); ctx.moveTo(cx, cy - k * 1.7); ctx.lineTo(cx, cy + k * 1.7); ctx.stroke(); } }
      for (const s of [TS.l]) { if (!s) continue; const R0 = stickR(); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(s.ox, s.oy, R0, 0, TAU); ctx.fill(); ctx.stroke(); const v = stickVec(s); ctx.fillStyle = s === TS.r ? (Math.hypot(v[0], v[1]) > .55 ? 'rgba(255,90,90,.75)' : 'rgba(255,255,255,.6)') : 'rgba(255,255,255,.6)'; circ(ctx, s.ox + v[0] * R0, s.oy + v[1] * R0, R0 * .42); }
      if (!TS.l && !TS.r && !buildMode && p.state === 'ground' && matchT < 50) { ctx.globalAlpha = .7; tx('drag left side to move', W * .25, H * .62, 12 * u, '#fff'); tx('drag the aim circle ↘', W * .72, H * .62 - 16 * u, 12 * u, '#fff'); tx('push to the edge to shoot', W * .72, H * .62, 12 * u, '#fff'); ctx.globalAlpha = 1; }
    }
    function drawCrosshair() { const p = player; if (!p.alive || p.state !== 'ground' || showMap || isTouch() || !mouse.on) return; const x = mouse.x, y = mouse.y;
      if (buildMode) { ctx.strokeStyle = '#7fd8ff'; ctx.lineWidth = 2; ctx.strokeRect(x - 8, y - 8, 16, 16); ctx.fillStyle = '#7fd8ff'; circ(ctx, x, y, 2); return; }
      const g = curGun(p); let gap = 6; if (g) { const moving = Math.hypot(p.vx, p.vy) > 60; gap = 6 + GUNS[g.type].spread * (moving ? 1.4 : 1) * (mouse.rdown ? .5 : 1) * 260 + (p.cool > 0 ? 3 : 0); }
      ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 4; const L = 8; const dr = () => { ctx.beginPath(); ctx.moveTo(x - gap - L, y); ctx.lineTo(x - gap, y); ctx.moveTo(x + gap, y); ctx.lineTo(x + gap + L, y); ctx.moveTo(x, y - gap - L); ctx.lineTo(x, y - gap); ctx.moveTo(x, y + gap); ctx.lineTo(x, y + gap + L); ctx.stroke(); }; dr(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; dr(); ctx.fillStyle = '#fff'; circ(ctx, x, y, 1.6);
      if (p.reload > 0) { const k = 1 - p.reload / p.reloadMax; ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 22, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#ffdd55'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 22, -Math.PI / 2, -Math.PI / 2 + k * TAU); ctx.stroke(); tx('RELOADING', x, y + 36, 11, '#ffdd55'); }
      if (hitm > 0) { ctx.strokeStyle = 'rgba(255,80,80,' + hitm / .18 + ')'; ctx.lineWidth = 3; ctx.beginPath(); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ctx.moveTo(x + a * 7, y + b * 7); ctx.lineTo(x + a * 14, y + b * 14); } ctx.stroke(); } }
    function drawFullMap() { const s = Math.min(W, H) * .9, x = (W - s) / 2, y = (H - s) / 2, k = s / MAP, u = U(); ctx.fillStyle = 'rgba(5,8,20,.78)'; ctx.fillRect(0, 0, W, H);
      BTN.push({ id: 'mapclose', x: 0, y: 0, w: W, h: H, fn: () => { showMap = false; } });
      ctx.save(); rr(ctx, x, y, s, s, 14); ctx.clip(); ctx.drawImage(miniCv, x, y, s, s);
      ctx.beginPath(); ctx.rect(x, y, s, s); ctx.arc(x + storm.x * k, y + storm.y * k, Math.max(.5, storm.r * k), 0, TAU, true); ctx.fillStyle = 'rgba(120,50,210,.42)'; ctx.fill();
      if (storm.stage !== 'done') { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.arc(x + storm.tx * k, y + storm.ty * k, Math.max(.5, storm.tr * k), 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
      if (bus.active) { ctx.strokeStyle = 'rgba(255,221,85,.9)'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(x + bus.x0 * k, y + bus.y0 * k); ctx.lineTo(x + bus.x1 * k, y + bus.y1 * k); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#b98aff'; circ(ctx, x + bus.x * k, y + bus.y * k, 7); }
      for (const q of POIS) { ctx.fillStyle = q.city ? '#ff3df2' : '#ffdd55'; circ(ctx, x + q.x * k, y + q.y * k, 4); tx(q.name.toUpperCase(), x + q.x * k, y + q.y * k - 14, Math.max(10, s / 50), q.city ? '#ffb8f8' : '#fff', 'center', true); }
      for (const e of ents) if (e !== player && e.alive && e.state !== 'bus' && (MODE > 1 ? isMate(player, e) : !e.isBot)) { ctx.fillStyle = e.down ? '#ff5a5a' : e.color; circ(ctx, x + e.x * k, y + e.y * k, 5); tx(e.name, x + e.x * k, y + e.y * k + 12, 10, e.color); }
      const f = focusEnt(); if (f) { ctx.save(); ctx.translate(x + f.x * k, y + f.y * k); ctx.rotate(f.ang); ctx.fillStyle = '#ffdd55'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2; poly(ctx, [[11, 0], [-8, -8], [-3, 0], [-8, 8]]); ctx.fill(); ctx.stroke(); ctx.restore(); }
      ctx.restore(); ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 2; rr(ctx, x, y, s, s, 14); ctx.stroke(); tx(isTouch() ? 'tap to close' : 'MAP — press M to close', W / 2, Math.max(14, y - 12), 14 * u, '#fff', 'center', true); }

    /* ---------- screens ---------- */
    function bgArt() {
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3b1d8f'); g.addColorStop(1, '#0d2a66'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const cx = W / 2, cy = H * .62, R0 = Math.min(W, H) * .42, t = G.t || 0;
      ctx.save(); ctx.translate(cx, cy);
      ctx.strokeStyle = 'rgba(205,150,255,.18)'; ctx.lineWidth = 14; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(0, 0, R0 * (1.05 + i * .12), t * .3 + i, t * .3 + i + 2.2); ctx.stroke(); }
      ctx.fillStyle = 'rgba(80,190,230,.35)'; ctx.beginPath(); ctx.ellipse(0, 0, R0 * 1.02, R0 * .62, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ecd9a0'; ctx.beginPath(); ctx.ellipse(0, 0, R0 * .9, R0 * .52, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#5fae4a'; ctx.beginPath(); ctx.ellipse(0, -4, R0 * .82, R0 * .46, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#e9f0f7'; ctx.beginPath(); ctx.ellipse(-R0 * .25, -R0 * .26, R0 * .42, R0 * .16, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#e6c27e'; ctx.beginPath(); ctx.ellipse(R0 * .42, R0 * .2, R0 * .3, R0 * .17, .3, 0, TAU); ctx.fill();
      const bs = [[-.42, .05, '#c9483b'], [-.3, .12, '#3b6fc9'], [.05, -.05, '#2f3640'], [.15, .02, '#2f3640'], [.48, .18, '#c7814a'], [-.2, -.22, '#eef3f8']];
      for (const [bx, by, c] of bs) { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(bx * R0 + 3, by * R0 + 3, R0 * .09, R0 * .07); ctx.fillStyle = c; ctx.fillRect(bx * R0, by * R0, R0 * .09, R0 * .07); }
      ctx.fillStyle = '#3f8f3a'; for (let i = 0; i < 26; i++) { const a = i * 2.39996, rr2 = R0 * .62 * Math.sqrt((i + .5) / 26); circ(ctx, Math.cos(a) * rr2 * 1.2, Math.sin(a) * rr2 * .6, R0 * .035); }
      ctx.restore();
      const bx = (t * 40) % (W + 300) - 150, by = H * .44; ctx.save(); ctx.translate(bx, by); ctx.scale(.35 * U(), .35 * U()); const gg = ctx.createLinearGradient(0, -64, 0, 64); gg.addColorStop(0, '#d7a6ff'); gg.addColorStop(1, '#3a178a'); ctx.fillStyle = gg; ctx.beginPath(); ctx.ellipse(0, 0, 170, 64, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffcf33'; poly(ctx, [[-130, 0], [-200, -60], [-175, 0], [-200, 60]]); ctx.fill(); ctx.restore();
    }
    function drawTitle() {
      bgArt(); const u = U(), T = isTouch(), cx = W / 2;
      const ts = Math.min(W / 5.2, 84 * u);
      ctx.save(); ctx.font = ts + 'px ' + FL; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const [s, y] of [['STORM', H * .14], ['ISLE', H * .14 + ts * .92]]) { ctx.fillStyle = '#6a2bd0'; ctx.fillText(s, cx, y + 6); const g = ctx.createLinearGradient(0, y - ts / 2, 0, y + ts / 2); g.addColorStop(0, '#fff7a8'); g.addColorStop(.55, '#ffc12e'); g.addColorStop(1, '#ff7a1a'); ctx.fillStyle = g; ctx.fillText(s, cx, y); }
      ctx.restore();
      tx(NPLAY + ' players drop in. ' + (G.mode > 1 ? 'One team walks out.' : 'One walks out.'), cx, H * .14 + ts * 1.62, 14 * u, '#fff', 'center', false, 700);
      const bw = Math.min(W * .78, 300 * u), bh = 54 * u, by = H * .5;
      /* team size picker: applies to solo (bot teammates) and to lobbies you host (friends are put on your team) */
      { const mh = 34 * u, my = by - mh - 18 * u, gap = 6 * u, mw = (bw - gap * 3) / 4;
        tx('MODE', cx, my - 13 * u, 11 * u, 'rgba(255,255,255,.75)', 'center', false, 800);
        for (let m = 1; m <= 4; m++) { const mx = cx - bw / 2 + (m - 1) * (mw + gap), on = G.mode === m;
          button('mode' + m, mx, my, mw, mh, MODEN[m], { ghost: !on, alt: on, fs: Math.min(14 * u, mw / 5.2), r: 10 * u, fn: () => { G.mode = m; try { localStorage.setItem('gregsnap_royale_mode', String(m)); } catch (_) {} sx('click'); } }); } }
      button('solo', cx - bw / 2, by, bw, bh, 'PLAY SOLO', { fn: () => startSolo() });
      const inL = NET.s && NET.s.kind === G.mpKind;
      button('mp', cx - bw / 2, by + bh + 16 * u, bw, bh, inL ? 'LOBBY ' + NET.s.code + ' (' + NET.s.players.length + ')' : 'PLAY WITH FRIENDS', { alt: true, fs: Math.min(22 * u, bw / 11), fn: () => LOBBY.open(G) });
      const st = STATS.games ? 'Wins ' + STATS.wins + '  ·  Matches ' + STATS.games + '  ·  Eliminations ' + STATS.kills : 'Loot chests, build walls, outrun the storm';
      tx(st, cx, by + bh * 2 + 44 * u, 12 * u, 'rgba(255,255,255,.85)', 'center', false, 700);
      const hint = T ? ['Left thumb: move  ·  Aim circle: aim, push to the edge to shoot', 'USE opens chests & revives  ·  BUILD places walls'] : ['WASD move  ·  mouse aim & shoot  ·  E open chests / revive', 'Q build  ·  T material  ·  B box up  ·  M map  ·  R reload'];
      hint.forEach((h, i) => tx(h, cx, H - 44 * u + i * 18 * u, 11 * u, 'rgba(255,255,255,.75)', 'center', false, 600));
      if (G.note) tx(G.note, cx, by + bh * 2 + 66 * u, 12 * u, '#ff9aa8', 'center', false, 700);
    }
    function drawLoading() {
      if (player && terrainCv && G.state === 'sync') drawWorld(); else bgArt();
      ctx.fillStyle = 'rgba(8,8,30,.55)'; ctx.fillRect(0, 0, W, H); const u = U();
      let msg = G.loadMsg || 'Building the island…';
      if (G.state === 'sync') { if (MP.role === 'host') { const n = NET.s ? NET.s.players.length : 1; msg = 'Waiting for players… ' + Math.min(n, MP.ready.size) + '/' + n; } else msg = 'Waiting for everyone to load…'; }
      tx(msg, W / 2, H / 2, 24 * u, '#fff', 'center', true);
      ctx.strokeStyle = '#ffd23a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(W / 2, H / 2 + 44 * u, 14 * u, G.t * 5, G.t * 5 + 4); ctx.stroke();
    }
    function endButton() {
      G.spec = false;
      if (MP.role === 'solo' || !NET.s) { MP.role = 'solo'; startSolo(); return; }
      if (MP.role === 'host') { MP.live = false; NET.toLobby(); G.state = 'ready'; LOBBY.open(G); return; }
      G.state = 'ready'; LOBBY.open(G);
    }
    function drawOver() {
      const e = endInfo, u = U(); if (!e) return;
      ctx.fillStyle = 'rgba(10,6,30,.6)'; ctx.fillRect(0, 0, W, H);
      const pw = Math.min(W - 24, 420 * u), ph = Math.min(H - 24, 330 * u), px = (W - pw) / 2, py = (H - ph) / 2;
      const g = ctx.createLinearGradient(px, py, px + pw, py + ph); g.addColorStop(0, 'rgba(52,26,110,.95)'); g.addColorStop(1, 'rgba(18,44,100,.95)'); ctx.fillStyle = g; rr(ctx, px, py, pw, ph, 20); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 2; ctx.stroke();
      const title = e.win ? (MODE > 1 ? '#1 VICTORY ROYALE' : '#1 LAST ONE STANDING') : MODE === 4 ? 'SQUAD WIPED' : MODE > 1 ? 'TEAM WIPED' : 'ELIMINATED', fs = Math.min(36 * u, pw / (title.length * .55));
      tx(title, W / 2, py + 44 * u, fs, e.win ? '#ffc12e' : '#fff', 'center', true);
      const nT = new Set(ents.map(o => o.team)).size;
      const sub = e.win ? (MODE > 1 ? 'Your team outlasted ' + (nT - 1) + ' other teams.' : 'You outlasted ' + (ents.length - 1) + ' others.') : e.by ? 'Taken out by ' + e.by + (e.w && e.w !== 'Storm' ? ' (' + e.w + ')' : '') : e.w === 'Storm' ? 'The storm got you.' : 'Eliminated.';
      tx(sub, W / 2, py + 82 * u, 13 * u, 'rgba(255,255,255,.9)', 'center', false, 700);
      const boxes = [[MODE > 1 ? 'TEAM PLACE' : 'PLACE', '#' + e.place], [MODE > 1 ? 'TEAM ELIMS' : 'ELIMS', String(MODE > 1 ? ents.filter(o => o.team === player.team).reduce((a, o) => a + o.kills, 0) : player.kills)], ['SURVIVED', fmtT(e.t)]], bw = (pw - 40) / 3;
      boxes.forEach(([l, v], i) => { const bx = px + 14 + i * (bw + 6), by = py + 106 * u; ctx.fillStyle = 'rgba(255,255,255,.1)'; rr(ctx, bx, by, bw, 64 * u, 12); ctx.fill(); tx(l, bx + bw / 2, by + 16 * u, 10 * u, 'rgba(255,255,255,.7)', 'center', false, 700); tx(v, bx + bw / 2, by + 42 * u, 24 * u, '#fff', 'center', false, 900); });
      const host = MP.role === 'host', cl = MP.role === 'client' && NET.s, lab = MP.role === 'solo' || !NET.s ? 'PLAY AGAIN' : host ? 'BACK TO LOBBY' : 'LOBBY';
      const b1w = e.win || ents.filter(o => o.alive).length < 2 ? pw - 40 : (pw - 52) * .58, bh = 50 * u, by = py + ph - bh - 22 * u;
      button('again', px + 20, by, b1w, bh, lab, { fs: Math.min(22 * u, b1w / 8), fn: () => endButton() });
      if (b1w < pw - 40) button('spec', px + 32 + b1w, by, pw - 52 - b1w, bh, 'SPECTATE', { alt: true, fs: Math.min(18 * u, (pw - 52 - b1w) / 6.5), fn: () => { G.spec = true; } });
      if (host && ents.some(o => o.alive && o.remote)) tx('Going back to the lobby ends the match for everyone', W / 2, by - 14 * u, 10 * u, 'rgba(255,255,255,.6)', 'center', false, 600);
      if (cl) tx('The host starts the next match', W / 2, by - 14 * u, 10 * u, 'rgba(255,255,255,.6)', 'center', false, 600);
    }
    function scrollToMe() { try { const i = games.indexOf(G), f = document.getElementById('feed'); if (i >= 0 && f && Math.abs(f.scrollTop - i * f.clientHeight) > 4) f.scrollTo({ top: i * f.clientHeight }); } catch (_) {} }

    /* ---------- the GregSnap game object ---------- */
    G = Object.assign({
      sk, hold: true, noVeil: true, title: 'Storm Isle', how: 'Drop in with your team, loot chests, build walls and be the last team standing.',
      mp: true, mpKind: 'royale', mpSub: 'up to 8 friends · ' + NPLAY + ' on the island',
      mode: (() => { try { const m = +localStorage.getItem('gregsnap_royale_mode'); return m >= 1 && m <= 4 ? m : 2; } catch (_) { return 2; } })(),
      get mpNote() { return 'Mode: ' + MODEN[this.mode] + (this.mode > 1 ? ' — friends go on the same team in the order they join (teams of ' + this.mode + '). Bot teams fill the rest of the island.' : ' — everyone for themselves (pick Duos or Squads on the title screen to team up).') + ' Change the mode on the title screen.'; },
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], t: 0, touchMode: matchMedia('(pointer: coarse)').matches, spec: false, note: '', loadMsg: '',
      layout() {}, reset() { if (this.state !== 'run' && this.state !== 'sync' && this.state !== 'loading') this.state = this.state === 'dead' ? 'dead' : 'ready'; },
      enter() { for (const k in keys) keys[k] = false; mouse.down = mouse.rdown = false; TS.l = TS.r = null; },
      bind(cv) {
        this.cv = cv;
        const pos = ev => { const r = cv.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; };
        cv.addEventListener('pointerdown', ev => {
          const p = pos(ev), touch = ev.pointerType !== 'mouse'; this.touchMode = touch;
          if (!touch) { mouse.on = true; mouse.x = p.x; mouse.y = p.y; }
          for (let i = BTN.length - 1; i >= 0; i--) { const b = BTN[i]; if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h && b.fn) { b.fn(); ev.preventDefault(); return; } }
          if (this.state !== 'run' && this.state !== 'dead') return;
          if (!player || !player.alive) return;
          if (touch) {
            if (player.state === 'bus') { wantJump = true; return; }
            let side = p.x < W * .45 ? 'l' : 'r'; const ag = aimGeom();
            if (player.state === 'ground' && Math.hypot(p.x - ag.x, p.y - ag.y) < ag.R0 * 1.7) side = 'r'; else if (side === 'r') return;
            if (TS[side]) return;
            TS[side] = side === 'r' ? { id: ev.pointerId, ox: ag.x, oy: ag.y, x: p.x, y: p.y, ads: false } : { id: ev.pointerId, ox: p.x, oy: p.y, x: p.x, y: p.y, ads: false };
            try { cv.setPointerCapture(ev.pointerId); } catch (_) {}
          } else { if (ev.button === 0) mouse.down = true; if (ev.button === 2) mouse.rdown = true; }
        });
        cv.addEventListener('pointermove', ev => {
          const p = pos(ev);
          if (ev.pointerType === 'mouse') { mouse.x = p.x; mouse.y = p.y; mouse.on = true; this.touchMode = false; return; }
          for (const k of ['l', 'r']) { const s = TS[k]; if (!s || s.id !== ev.pointerId) continue; s.x = p.x; s.y = p.y; const R0 = stickR() * 1.4, dx = s.x - s.ox, dy = s.y - s.oy, d = Math.hypot(dx, dy); if (d > R0 && k === 'l') { s.ox += dx / d * (d - R0); s.oy += dy / d * (d - R0); } if (k === 'r') { const g = player && curGun(player); s.ads = !!(g && g.type === 'sniper'); } }
        });
        const up = ev => { for (const k of ['l', 'r']) if (TS[k] && TS[k].id === ev.pointerId) TS[k] = null; if (ev.pointerType === 'mouse') { if (ev.button === 0 || ev.type !== 'pointerup') mouse.down = false; if (ev.button === 2 || ev.type !== 'pointerup') mouse.rdown = false; } };
        ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, up));
        addEventListener('pointerup', ev => { if (ev.pointerType === 'mouse') { if (ev.button === 0) mouse.down = false; if (ev.button === 2) mouse.rdown = false; } });
        cv.addEventListener('contextmenu', e => e.preventDefault());
        cv.addEventListener('wheel', e => { if (this.state !== 'run' || !player || !player.alive || player.state !== 'ground') return; e.preventDefault(); e.stopPropagation(); const d = Math.sign(e.deltaY); if (!d) return; if (buildMode) player.matSel = (player.matSel + d + 3) % 3; else selectSlot(player, (player.sel + d + 6) % 6); }, { passive: false });
        addEventListener('blur', () => { for (const k in keys) keys[k] = false; mouse.down = mouse.rdown = false; TS.l = TS.r = null; });
      },
      key(e) {
        const down = e.type === 'keydown', c = e.code;
        if (LOBBY.isOpen()) return false;
        if (this.state === 'ready') { if (down && (c === 'Enter' || c === 'Space')) { startSolo(); return true; } return false; }
        if (this.state === 'dead' && !this.spec) { if (down && (c === 'Enter' || c === 'Space')) { endButton(); return true; } if (c === 'KeyM') return false; }
        if (this.state !== 'run' && this.state !== 'dead') return c === 'Space';
        if (c === 'Escape') { showMap = false; buildMode = false; return false; }
        this.touchMode = false;
        if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].indexOf(c) >= 0) { keys[c] = down; return true; }
        if (!down) return /^(Digit[1-6]|Key[QTREBM]|Enter)$/.test(c);
        if (c === 'KeyM') { showMap = !showMap; return true; }
        if (c === 'Enter' && player && !player.alive) { endButton(); return true; }
        if (!player || !player.alive || e.repeat) return /^(Digit[1-6]|Key[QTREB])$/.test(c);
        if (/^Digit[1-6]$/.test(c)) { selectSlot(player, +c.slice(5) - 1); buildMode = false; return true; }
        if (c === 'KeyQ' && player.state === 'ground') { buildMode = !buildMode; if (buildMode) { player.reload = 0; player.using = null; } return true; }
        if (c === 'KeyT') { player.matSel = (player.matSel + 1) % 3; toast('Building with ' + MATS[player.matSel].toUpperCase(), MAT_COL[MATS[player.matSel]]); return true; }
        if (c === 'KeyR') { startReload(player); return true; }
        if (c === 'KeyE' && player.state === 'ground') { interact(player); return true; }
        if (c === 'KeyB' && player.state === 'ground') { boxUp(player); return true; }
        return false;
      },
      tick(dt) { this.t += dt; if (this.state === 'run' || this.state === 'dead' || this.state === 'sync') update(dt); },
      draw() {
        ctx = this.ctx; W = this.w; H = this.h; BTN = [];
        const hide = this.state === 'run' && mouse.on && !this.touchMode && player && player.alive && player.state === 'ground' && !showMap;
        if (this.cv && this._cur !== hide) { this._cur = hide; this.cv.style.cursor = hide ? 'none' : ''; }
        if (this.state === 'ready') { drawTitle(); return; }
        if (this.state === 'loading' || this.state === 'sync') { drawLoading(); return; }
        drawWorld(); if (player) hud();
        if (this.state === 'dead' && !this.spec) drawOver();
      },
      /* multiplayer hooks (see GregNet) */
      mpHostStart(players) {
        MP.reset(); MP.role = 'host'; MP.me = 'h'; window.__mpGame = G;
        const seed = (Math.random() * 4294967296) >>> 0, a = Math.random() * TAU, off = (Math.random() * 2 - 1) * 900, mode = G.mode;
        const list = []; players.forEach((p, i) => list.push([p.id, p.name, HUMC[i % HUMC.length], 0])); fillList(list, mode);
        G.state = 'loading'; G.loadMsg = 'Building the island…'; G.spec = false; G.note = ''; scrollToMe();
        setTimeout(() => { genWorld(seed); setupMatch(a, off, list, 'h', mode); MP.worldOK = true; MP.syncT = 0; MP.ready = new Set(['h']); G.state = 'sync'; }, 40);
        return { seed, a, off, list, mode };
      },
      mpClientStart(data, me) {
        MP.reset(); MP.role = 'client'; MP.me = me; window.__mpGame = G;
        G.state = 'loading'; G.loadMsg = 'Building the island…'; G.spec = false; G.note = ''; scrollToMe();
        setTimeout(() => { genWorld(data.seed); setupMatch(data.a, data.off, data.list, me, data.mode || 1); MP.worldOK = true; G.state = 'sync'; MP.send({ k: 'r', s: worldSum }); const q = MP.q; MP.q = []; q.forEach(clientMsg); }, 40);
      },
      mpMsg(from, d) { if (!d || typeof d !== 'object') return; if (MP.role === 'host') hostMsg(from, d); else if (MP.role === 'client') clientMsg(d); },
      mpLeft(id) { if (MP.role !== 'host') return; MP.ready.delete(id); const e = ENT.get(id); if (e && e.alive && MP.live) kill(e, null, 'Left'); else if (e && G.state === 'sync') { e.alive = false; e.state = 'ground'; } },
      mpLobby() { MP.live = false; G.state = 'ready'; G.spec = false; },
      mpEnd(reason) { const was = MP.role !== 'solo'; MP.reset(); MP.role = 'solo'; window.__mpGame = null; if (was && G.state !== 'ready') G.state = 'ready'; G.note = reason || ''; },
      mpPlayers(p) { MP.players = p; },
      /* test hook */
      _dbg: { get player() { return player; }, get ents() { return ents; }, get items() { return items; }, get chests() { return chests; }, get walls() { return walls; }, get props() { return props; }, get MP() { return MP; }, get worldSum() { return worldSum; }, get bus() { return bus; }, get storm() { return storm; }, get POIS() { return POIS; }, TS, keys, mouse, startSolo, openLobby: () => LOBBY.open(G), endButton: () => endButton(), NET, ENT: () => ENT, drop, interact, boxUp, giveItem, openChest, nearChest },
    }, MIX);
    return G;
  }
  skin('royale', {
    bg: ['#4b2bb3', '#1b1450'], pat: 'none', fg: '#ffffff', dim: '#d9ccff', panel: '#1b1450', pfg: '#ffffff', dark: true,
    line: '#1b1450', lw: 0, r: 14, pal: ['#ffc12e', '#7b3fe4', '#3fa6ff', '#62d84e'], good: '#62d84e', bad: '#ff4f6d',
    font: '"Luckiest Guy","Bungee","Arial Black",sans-serif', fw: 400, fs: 1, mono: '"Rubik","Nunito",sans-serif', mw: 700, ms: 0.9,
    tsize: 30, tfw: 400, tls: '.03em', tcase: 'uppercase'
  });
  NEW_SLIDES.push(mk(makeRoyale(SKINS.royale), 'Storm Isle', SKINS.royale, 'Drop from the Sky Barge onto a brand-new (and way bigger) island every match: 14 towns, glowing chests, 6 guns including a rocket launcher, wall building and a shrinking storm. 50 players in Solo, Duos, Trios or Squads: get knocked, get revived. Bots play in teams too, or tap Play with friends and your friends land on your team.', '#battleroyale #squads #building #multiplayer #withfriends', 21.7e9, 6.4e9, 3.9e9, 'royale'));

