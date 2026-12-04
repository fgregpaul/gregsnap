  /* ===== Gridlock: top-down hero lane brawler (inspired by Deadlock; original city, heroes, items and names) =====
     6v6 on a hand-made 1960s New York map: three lanes (Dockside = industrial docks, Neon Mile = billboards and marquees,
     Parkway = park, college and brownstones), four jungle districts, a sewer-gator mid-boss in the Grand Circle pit.
     Each lane: Sentinel -> Colossus -> Gate, then two Shrines guard the team's Idol. Goon waves ride the ziplines in every 30s (Deadlock's trooper timing), ziplines run
     over every lane, souls buy items at the base or a newsstand. 8 heroes with 3 abilities + an ultimate.
     The map is a 50x90 grid of 100-unit cells built from one hand-drawn quadrant (QUAD), mirrored east-west and north-south,
     so every phone has the same map with no randomness. Multiplayer (GregNet, mpKind 'gridlock'): host simulates
     everything; clients move their own hero, send fire/cast/buy actions and get 12 Hz snapshots + reliable events. */
  function makeGridlock(sk) {
    let G = null;
    const TAU = Math.PI * 2;
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
    const rand = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
    const dist = (a, b, c, d) => { const x = c - a, y = d - b; return Math.sqrt(x * x + y * y); };
    const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
    const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
    const circ = (x, cx, cy, r) => { x.beginPath(); x.arc(cx, cy, Math.max(0, r), 0, TAU); x.fill(); };
    const rr = (x, a, b, w, h, r) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
    const shade = (hex, a) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; if (a < 0) { r *= 1 + a; g *= 1 + a; b *= 1 + a; } else { r += (255 - r) * a; g += (255 - g) * a; b += (255 - b) * a; } return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')'; };
    const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; };
    const hash = (x, y, s = 0) => { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h = h ^ (h >>> 16); return (h >>> 0) / 4294967296; };
    const fmtT = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    const FT = '"Limelight","Playfair Display",Georgia,serif', FU = '"Oswald","Archivo","Arial Narrow",sans-serif', FW = '"Special Elite","Courier Prime",monospace';

    /* ---------- the map: one quadrant (south-west, centre line at the top), mirrored 4 ways ----------
       # building / grove (blocks walking and bullets)   ~ water / railing (blocks walking only)   . street */
    const C = 100, QW = 35, MW = QW * 2, MH = 90, WW = MW * C, WH = MH * C;
    /* the hand-drawn quadrant was 25 cells wide; a new 10-cell strip of city (cells 8-17) now sits between the outer lane and the old jungle,
       so every place designed in the old 25-wide quadrant at x >= 800 moves 1000 units east (QX). Lanes are now 2800 apart instead of 1800. */
    const QX = x => x >= 800 ? x + 1000 : x;
    const QUAD = [
      '#~~~...............................', '#~~~.....####.###..####........~...', '#~~~.....####.###..####..#.....~...', '#~~~.....####......####........~~~~', '#~~~.....####.###..####...#........', '#~~~..........###..####............', '#~~~.....##...###..####..#######...', '#~~~.....##........####..#######...', '#~~~.....................#######...', '#~~~.....###..##...................', '#~~~.....###..##...................', '#~~~.....###.......###...#######...', '#~~~..........####.####..#######...', '#~~~.....##...####....#..#######...', '#~~~.....##...........#..#######...', '#~~~.....................#######...', '#~~~.....####..##.....#..#######...', '#~~~.....####..##..####..#######...', '#~~~.....####......................', '#~~~...............................', '#~~~.....##.####...####..###.###...', '#~~~.....##.####...####..###.###...', '#~~~........####...####..#.....#...', '#~~~.....##........####........#...', '#~~~.....##.###.#..####............', '#~~~........###.#..####..#.....#...', '#~~~.....##.###....####..#######...', '#~~~.......................#####...', '#~~~.......................#####...', '#~~~.......................#####...', '#~~~.......................#####...', '#~~~###################...######...', '#~~~###################.....#......', '#~~~###################............', '#~~~###################............', '#~~~###################............', '#~~~###################............', '#~~~###################............', '#~~~###################.#..........', '#~~~###################............', '#~~~###################............', '#~~~###################......#.....', '#~~~###################............', '#~~~###################............', '###################################',
    ];
    /* buildings you can walk into (quadrant cells): [col, row, w, h, doors]. The outer ring of cells is wall, the inside is floor
       under a roof that fades away when you step in (ROOF holds building index + 1 per cell). Mirrored 4 ways like everything else. */
    const BLD0 = [
      [19, 1, 4, 7, [[19, 4], [22, 3], [21, 7]]],
      [25, 6, 7, 3, [[25, 7], [31, 7], [28, 6]]],
      [25, 11, 7, 7, [[25, 14], [31, 14], [28, 17]]],
      [19, 20, 4, 7, [[19, 23], [22, 21], [20, 26]]],
      [27, 27, 5, 4, [[27, 28], [31, 29]]],
      [16, 31, 7, 6, [[19, 31], [22, 34]]],
    ];
    /* names, roof style [district, variant] and inside look per building, for the 4 quadrants in the order SW, SE, NW, NE */
    const BNAME = [
      ['Fulton Fish Market', 'Carousel Pavilion', 'Customs House', 'Ashford Library'],
      ['Scrap Tunnel', 'Noodle Alley', 'Grand Arcade', 'Stage Door Passage'],
      ['Sal\'s Auto Garage', 'Jade Dragon Teahouse', 'First City Bank', 'The Majestic'],
      ['Longshore Union Hall', 'Elm Park Conservatory', 'The Ice House', 'Observatory'],
      ['Pawn Shop', 'Fireworks Shop', 'Post Office', 'Box Office'],
      ['Boathouse 12', 'Carriage House', 'Harbor Master', 'Faculty Club'],
    ];
    const BSIGN = [['FISH', 'CAROUSEL', 'CUSTOMS', 'LIBRARY'], ['SCRAP', 'NOODLES', 'ARCADE', 'STAGE DOOR'], ['GARAGE', 'TEAHOUSE', 'BANK', 'MAJESTIC'], ['LOCAL 9', 'GARDENS', 'ICE', 'STARS'], ['PAWN', 'FIREWORKS', 'POST', 'TICKETS'], ['BOATS', 'STABLES', 'HARBOR', 'CLUB']];
    const BROOF = [[['dock', .2], ['plaza', .2], ['plaza', .9], ['plaza', .2]], [['lot', .5], ['lantern', .5], ['plaza', .9], ['theater', .3]], [['lot', .5], ['lantern', .5], ['plaza', .2], ['theater', .3]], [['dock', .2], ['plaza', .2], ['dock', .2], ['plaza', .2]], [['lot', .5], ['lantern', .5], ['plaza', .9], ['theater', .3]], [['dock', .2], ['lantern', .5], ['dock', .2], ['plaza', .9]]];
    /* inside: [floor texture, floor colour, wall colour, furniture set] */
    const BTH = [
      [['slab', '#8a9aa0', '#5a4a40', 'fish'], ['plank', '#8a6a44', '#6a5a48', 'carousel'], ['stone', '#a09680', '#6a6254', 'desks'], ['plank', '#6a4a30', '#5a4636', 'books']],
      [['asph', '#4a443c', '#4a4038', 'scrap'], ['brick', '#6a4038', '#5a2a24', 'noodle'], ['stone', '#b0a690', '#7a705e', 'shops'], ['plank', '#4a3430', '#3a2a30', 'racks']],
      [['asph', '#55504a', '#4a423a', 'cars'], ['plank', '#7a3a2c', '#5a2420', 'tea'], ['stone', '#b8ae96', '#7a705e', 'vault'], ['plank', '#5a2630', '#3a2630', 'stage']],
      [['plank', '#7a5c3a', '#5a4a40', 'hall'], ['grass', '#4a6a3c', '#5a6a5a', 'plants'], ['slab', '#9ab0b8', '#4a5a62', 'ice'], ['slab', '#4a4a5c', '#5a5466', 'scope']],
      [['plank', '#6a5238', '#4a423a', 'pawn'], ['brick', '#6a3a30', '#5a2a24', 'rockets'], ['stone', '#a89e88', '#7a705e', 'desks'], ['plank', '#5a2a34', '#3a2630', 'racks']],
      [['plank', '#7a6244', '#5a4a40', 'boats'], ['cobble', '#6a6050', '#5a4a40', 'coach'], ['plank', '#6e5a40', '#4a5a62', 'desks'], ['plank', '#5a3a2a', '#6a6254', 'club']],
    ];
    const SOL = new Uint8Array(MW * MH), ROOF = new Uint8Array(MW * MH), BLDS = [];
    { const Q = QUAD.map(r => r.split(''));
      for (const [c, r, w, h, doors] of BLD0) { for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) Q[y][x] = (x === c || y === r || x === c + w - 1 || y === r + h - 1) ? '#' : '.'; for (const [dc, dr] of doors) Q[dr][dc] = '.'; }
      for (let r = 0; r < 45; r++) for (let c = 0; c < QW; c++) { const ch = Q[r][c], v = ch === '#' ? 1 : ch === '~' ? 2 : 0; for (const row of [45 + r, 44 - r]) for (const col of [c, MW - 1 - c]) SOL[row * MW + col] = v; }
      BLD0.forEach(([c, r, w, h, doors], k) => { for (const mr of [0, 1]) for (const mc of [0, 1]) { const col = mc ? MW - c - w : c, row = mr ? 45 - r - h : 45 + r, q = mr * 2 + mc;
        const B = { i: BLDS.length, k, q, x: col * C, y: row * C, w: w * C, h: h * C, a: 1, name: BNAME[k][q], doors: doors.map(([dc, dr]) => [mc ? MW - 1 - dc : dc, mr ? 44 - dr : 45 + dr]) };
        BLDS.push(B); for (let y = row; y < row + h; y++) for (let x = col; x < col + w; x++) ROOF[y * MW + x] = B.i + 1; } }); }
    const roofAt = (x, y) => { const cx = Math.floor(x / C), cy = Math.floor(y / C); if (cx < 0 || cy < 0 || cx >= MW || cy >= MH) return 0; return ROOF[cy * MW + cx]; };
    const cellAt = (x, y) => { const cx = Math.floor(x / C), cy = Math.floor(y / C); if (cx < 0 || cy < 0 || cx >= MW || cy >= MH) return 1; return SOL[cy * MW + cx]; };
    const walk = (x, y) => cellAt(x, y) === 0;
    const wallAt = (x, y) => cellAt(x, y) === 1;
    const MY = y => WH - y; /* mirror north-south */
    const MX = x => WW - x; /* mirror east-west */

    /* districts, for art and the area banner */
    function zoneAt(x, y) {
      const S = y > WH / 2, W = x < WW / 2;
      if ((S ? y > 7600 : y < 1400) && x > 2300 && x < WW - 2300) return S ? 'baseA' : 'baseB';
      if (x < 2300) return 'dock'; if (x > WW - 2300) return 'park';
      if (x > WW / 2 - 450 && x < WW / 2 + 450) return 'neon';
      return W ? (S ? 'lot' : 'plaza') : (S ? 'lantern' : 'theater');
    }
    function areaName(x, y) {
      const rf = roofAt(x, y); if (rf) return BLDS[rf - 1].name;
      { /* named yards and squares (quadrant cells), in the order SW, SE, NW, NE */ const cx = Math.floor(x / C), cy = Math.floor(y / C), qc = x < WW / 2 ? cx : MW - 1 - cx, qr = y >= WH / 2 ? cy - 45 : 44 - cy, q = (y < WH / 2 ? 2 : 0) + (x >= WW / 2 ? 1 : 0);
        if (qc >= 26 && qc <= 30 && qr >= 22 && qr <= 25) return ['The Junkyard', 'Koi Courtyard', 'Fountain Court', 'Prop Yard'][q];
        if (qc >= 19 && qc <= 21 && qr >= 13 && qr <= 16) return ['Net Loft Yard', 'Rose Garden', 'Coal Yard', 'The Quad'][q];
        if (qc >= 23 && qc <= 30 && qr >= 1 && qr <= 5) return ['Flea Market', 'Night Market', 'Monument Square', 'Stage Square'][q];
        if (qc >= 23 && qc <= 24 && qr >= 6 && qr <= 26) return ['Tin Pan Alley', 'Paper Lantern Alley', 'Bankers Alley', 'Stagehand Alley'][q]; }
      const z = zoneAt(x, y), yy = y > WH / 2 ? y : y, third = yy > 6200 ? 0 : yy > 2800 ? 1 : 2;
      if (z === 'baseA') return 'Lamplighter Yard'; if (z === 'baseB') return 'Night Watch Yard';
      if (z === 'dock') return ['Foundry Works', 'Pier 9', 'Exchange Row'][third];
      if (z === 'park') return ['Brownstone Row', 'Elm Park', 'Ashford College'][third];
      if (z === 'neon') return dist(x, y, WW / 2, 4500) < 650 ? 'The Grand Circle' : ['The Bowery', 'Square of Lights', 'Marquee Heights'][third];
      return { lot: 'Rag & Bone Lot', plaza: 'Fountain Plaza', lantern: 'Lantern Row', theater: 'Playhouse Row' }[z];
    }

    /* buildings: greedy rectangles of solid cells, split into lots (art only) */
    const LOTS = [];
    (() => {
      const seen = new Uint8Array(MW * MH), rects = [];
      for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
        const i = y * MW + x; if (SOL[i] !== 1 || seen[i] || ROOF[i]) continue;
        let w = 1; while (x + w < MW && SOL[i + w] === 1 && !seen[i + w] && !ROOF[i + w]) w++;
        let h = 1; outer: while (y + h < MH) { for (let k = 0; k < w; k++) { const j = (y + h) * MW + x + k; if (SOL[j] !== 1 || seen[j] || ROOF[j]) break outer; } h++; }
        for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) seen[(y + yy) * MW + x + xx] = 1;
        rects.push([x, y, w, h]);
      }
      for (const [x, y, w, h] of rects) {
        const sw = w <= 3 ? [w] : [], sh = h <= 3 ? [h] : [];
        if (!sw.length) { let a = w; let s = 0; while (a > 0) { const t = Math.min(a, 2 + Math.floor(hash(x + s, y, 7) * 2)); sw.push(a - t === 1 ? a : t); a -= sw[sw.length - 1]; s++; } }
        if (!sh.length) { let a = h; let s = 0; while (a > 0) { const t = Math.min(a, 2 + Math.floor(hash(x, y + s, 9) * 2)); sh.push(a - t === 1 ? a : t); a -= sh[sh.length - 1]; s++; } }
        let yy = y; for (const bh of sh) { let xx = x; for (const bw of sw) { const lx = xx * C, ly = yy * C, z = zoneAt(lx + bw * C / 2, ly + bh * C / 2); LOTS.push({ x: lx, y: ly, w: bw * C, h: bh * C, z, s: hash(xx, yy, 3), border: xx === 0 || yy === 0 || xx + bw === MW || yy + bh === MH }); xx += bw; } yy += bh; }
      }
    })();

    /* ---------- lanes (Amber's route, south to north; Cobalt walks it backwards) ---------- */
    const LP_Y = [[QX(2200), 8200], [QX(1450), 7900], [QX(1450), 7400], [700, 7400], [700, 4500]];
    const LP_B = [[WW / 2, 8200], [WW / 2, 5100], [QX(1950), 4900], [QX(1950), 4500]];
    const fullPath = half => { const a = half.map(p => [p[0], p[1]]), b = half.slice(0, -1).reverse().map(p => [p[0], MY(p[1])]); return a.concat(b); };
    const LANES = [
      { key: 'dock', name: 'Dockside', col: '#f2b33d', pts: fullPath(LP_Y) },
      { key: 'neon', name: 'Neon Mile', col: '#5ab4ff', pts: fullPath(LP_B) },
      { key: 'park', name: 'Parkway', col: '#6fd477', pts: fullPath(LP_Y.map(p => [MX(p[0]), p[1]])) },
    ];
    for (const L of LANES) { L.len = [0]; for (let i = 1; i < L.pts.length; i++) L.len.push(L.len[i - 1] + dist(L.pts[i - 1][0], L.pts[i - 1][1], L.pts[i][0], L.pts[i][1])); L.total = L.len[L.len.length - 1]; }
    /* a point on a lane at distance s from Amber's end */
    function laneAt(L, s) { s = clamp(s, 0, L.total); let i = 1; while (i < L.len.length - 1 && L.len[i] < s) i++; const a = L.pts[i - 1], b = L.pts[i], seg = L.len[i] - L.len[i - 1] || 1, t = (s - L.len[i - 1]) / seg; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), Math.atan2(b[1] - a[1], b[0] - a[0])]; }
    /* nearest point on a lane: [s, distance] */
    function laneProj(L, x, y) { let bs = 0, bd = 1e9; for (let i = 1; i < L.pts.length; i++) { const a = L.pts[i - 1], b = L.pts[i], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / l2, 0, 1), px = a[0] + dx * t, py = a[1] + dy * t, d = dist(x, y, px, py); if (d < bd) { bd = d; bs = L.len[i - 1] + t * Math.sqrt(l2); } } return [bs, bd]; }

    /* ---------- fixed places ---------- */
    const SPAWN = [[WW / 2, 8780], [WW / 2, MY(8780)]], IDOL = [[WW / 2, 8520], [WW / 2, MY(8520)]];
    const BASE_IN = (team, x, y) => x > 2300 && x < WW - 2300 && (team === 0 ? y > 7600 : y < 1400);
    /* structures: [kind, lane, x, y] for Amber, mirrored for Cobalt */
    const SDEF = [
      ['sent', 0, 700, 5800], ['colo', 0, 700, 6900], ['gate', 0, QX(1450), 7330],
      ['sent', 1, WW / 2, 5900], ['colo', 1, WW / 2, 6800], ['gate', 1, WW / 2, 7380],
      ['sent', 2, MX(700), 5800], ['colo', 2, MX(700), 6900], ['gate', 2, MX(QX(1450)), 7330],
      ['shrine', -1, QX(1900), 8150], ['shrine', -1, MX(QX(1900)), 8150], ['idol', -1, WW / 2, 8520],
    ];
    const STYPE = {
      sent: { name: 'Sentinel', hp: 2900, r: 58, range: 640, dmg: 80, gdmg: 90, rate: 1.05 },
      colo: { name: 'Colossus', hp: 4400, r: 84, range: 720, dmg: 105, gdmg: 110, rate: 1.15, stomp: true },
      gate: { name: 'Gate', hp: 3600, r: 66, range: 700, dmg: 115, gdmg: 120, rate: 1 },
      shrine: { name: 'Shrine', hp: 3000, r: 70, range: 0 },
      idol: { name: 'Idol', hp: 7500, r: 112, range: 820, dmg: 150, gdmg: 180, rate: .9 },
    };
    /* neutral camps (per quadrant, mirrored): [x, y, tier] */
    const CDEF0 = [[1400, 5500, 2], [1850, 5950, 3], [1000, 5950, 1], [1850, 6850, 2], [1100, 4950, 1]].map(([x, y, t]) => [QX(x), y, t]).concat([[1450, 5950, 2], [1550, 4850, 1]]); /* the last two sit in the new strip */
    const CAMPS = [];
    for (const [x, y, t] of CDEF0) for (const [mx, my] of [[0, 0], [1, 0], [0, 1], [1, 1]]) CAMPS.push({ x: mx ? MX(x) : x, y: my ? MY(y) : y, tier: t, alive: 0, timer: 30 + t * 15 });
    const NTYPE = {
      rat: { name: 'Sewer Rat', hp: 170, r: 16, dmg: 10, rate: .7, range: 70, spd: 230, souls: 45, col: '#7a6a5c' },
      ghoul: { name: 'Ghoul', hp: 520, r: 24, dmg: 26, rate: 1, range: 90, spd: 200, souls: 120, col: '#8fae8a' },
      wraith: { name: 'Wraith', hp: 1300, r: 32, dmg: 42, rate: 1.25, range: 360, spd: 180, souls: 330, col: '#b6a6e8', ranged: true },
      gator: { name: 'Sewer Gator', hp: 9000, r: 105, dmg: 120, rate: 1.7, range: 230, spd: 160, souls: 900, col: '#4f6b3c' },
    };
    /* things you can break (per quadrant, mirrored): payphones and crates drop souls, golden statues give a small permanent buff,
       slot machines only pay out to punches. Fixed order, so the host only sends an index. */
    const BRK0 = [[1150, 6350, 'phone'], [1650, 4560, 'phone'], [2150, 5450, 'phone'], [500, 6250, 'phone'], [1200, 7350, 'phone'],
      [1100, 7000, 'statue'], [800, 7900, 'statue'], [1850, 5250, 'statue'], [1100, 6700, 'slot'],
      [1050, 4750, 'crate'], [1150, 5150, 'crate'], [1650, 5750, 'crate'], [2050, 6150, 'crate'], [1650, 7050, 'crate'], [2050, 6750, 'crate'], [1850, 7350, 'crate'], [2050, 7450, 'crate'], [1100, 7750, 'crate'], [900, 8050, 'crate'], [950, 5800, 'crate'], [1400, 5300, 'crate']];
    const BHP = { phone: 120, crate: 55, statue: 240, slot: 3 }, BRESP = { phone: 75, crate: 60, statue: 150, slot: 150 }, BFIRST = { phone: 0, crate: 0, statue: 75, slot: 120 };
    const PERMN = ['+25 max health', '+2% fire rate', '+3 spirit', '+4% ammo'];
    /* breakables designed at 800-1300 also get copies in the new strip, where the street is open */
    const BRK = BRK0.map(([x, y, ty]) => [QX(x), y, ty]); for (const [x, y, ty] of BRK0) if (x >= 800 && x < 1300 && (ty === 'crate' || ty === 'phone')) for (const ox of [0, 500]) if (cellAt(x + ox, y) === 0 && !roofAt(x + ox, y)) BRK.push([x + ox, y, ty]);
    const PHONES = []; for (const [x, y, ty] of BRK) for (const [mx, my] of [[0, 0], [1, 0], [0, 1], [1, 1]]) PHONES.push({ x: mx ? MX(x) : x, y: my ? MY(y) : y, ty, hp: 0, timer: 5 });
    /* power-ups on the centre line, the soul urn's two ends, the subway entrances [x, y, where it goes] */
    const PUPS = [{ x: QX(1250), y: 4500 }, { x: MX(QX(1250)), y: 4500 }].map(q => Object.assign(q, { on: false, k: 0, t: 150 }));
    const PUN = ['HOT LEAD', 'SEANCE CANDLE', 'TONIC', 'ROLLER SKATES'], PUD = ['+25% fire rate, +15% gun damage', '+25% ability damage, faster cooldowns', 'regenerate, take 15% less damage', '+20% speed, quick stamina'], PUC = ['#ff9a3a', '#b48cff', '#7ddc5a', '#5ad0ff'];
    const URN_AT = [[470, 4500], [MX(470), 4500]];
    const TPS = [[500, 6500, 1], [MX(500), 6500, 0], [500, 2500, 3], [MX(500), 2500, 2]], TP_OPEN = 180;
    const STANDS = [[QX(1650), 6400], [MX(QX(1650)), 6400], [QX(1650), MY(6400)], [MX(QX(1650)), MY(6400)]];
    const PIT = [WW / 2, 4500];

    /* ---------- heroes ---------- */
    /* ability kinds for aiming: dir = skillshot, point = ground target in range, self = no aim */
    const HEROES = [
      { key: 'vinnie', name: 'Vinnie Two-Times', role: 'Brawler', line: 'A torpedo with a drum mag and a short fuse.', col: '#d0503a', coat: '#5e2a22', hat: '#262222', band: '#d0503a', skin: '#e3b58e', hp: 640, spd: 300, look: 'fedora',
        gun: { name: 'Tommy Gun', dmg: 8.5, rate: 11, mag: 50, reload: 2.4, spread: .1, speed: 1750, range: 760, pel: 1, vis: 0 },
        ab: [{ n: 'Molotov', k: 'point', range: 650, cd: 11, t1cd: -3, d: 'Fire pool that burns enemies', u: ['-3s cooldown', '+45% burn damage', 'Burning enemies take +20% damage, pool lasts longer'] }, { n: 'Kneecap', k: 'dir', range: 330, cd: 9, t1r: 1.35, d: 'Lunge; the first enemy hit is slowed', u: ['+35% lunge range', '+45% damage', 'Stuns the enemy you hit for 0.8s'] }, { n: 'Protection Money', k: 'self', cd: 18, t1cd: -4, d: 'Bullet shield + faster shooting', u: ['-4s cooldown', '+60% shield', 'Heals 25% of missing health, lasts 3s longer'] }, { n: 'Chicago Spin', k: 'self', cd: 70, t1cd: -15, d: 'ULT: spray bullets in every direction', u: ['-15s cooldown', '+35% damage', 'No slowdown while spinning, 1s longer'] }] },
      { key: 'dot', name: 'Dot Delacroix', role: 'Support', line: 'Sings at the Blue Room. Her notes cut.', col: '#5ab4ff', coat: '#2a3c78', hat: '#14183a', band: '#9fd6ff', skin: '#c48e6a', hp: 540, spd: 305, look: 'cloche',
        gun: { name: 'Note Pistol', dmg: 21, rate: 3.6, mag: 14, reload: 1.6, spread: .03, speed: 1500, range: 820, pel: 1, pierce: 1, vis: 1 },
        ab: [{ n: 'Siren Song', k: 'dir', range: 520, cd: 10, t1cd: -2.5, d: 'Cone that pulls and slows', u: ['-2.5s cooldown', '+45% damage', 'Also silences for 1.5s'] }, { n: 'Blue Note', k: 'self', cd: 16, t1cd: -4, d: 'Healing aura for you and allies', u: ['-4s cooldown', '+50% healing', 'Allies in the aura shoot 20% faster'] }, { n: 'Encore', k: 'point', range: 600, cd: 12, t1r: 1.3, d: 'Blink to a spot', u: ['+30% blink range', '+45% damage where you leave', 'You get a shield when you blink'] }, { n: 'Showstopper', k: 'point', range: 700, cd: 75, t1cd: -15, d: 'ULT: big blast that stuns', u: ['-15s cooldown', '+45% damage', 'Bigger blast, stuns 0.8s longer'] }] },
      { key: 'hal', name: 'Detective Hal Shaw', role: 'Marksman', line: 'Twenty years on the beat. Never misses twice.', col: '#c9b48a', coat: '#7b6a4c', hat: '#4a3e2c', band: '#2a2018', skin: '#e8c19e', hp: 520, spd: 300, look: 'fedora',
        gun: { name: 'Service Rifle', dmg: 68, rate: 1.1, mag: 6, reload: 2.2, spread: .006, speed: 3000, range: 1350, pel: 1, vis: 2 },
        ab: [{ n: 'Flashbulb', k: 'dir', range: 420, cd: 12, t1cd: -3, d: 'Cone flash that stuns', u: ['-3s cooldown', '+45% damage', 'Flashed enemies take +25% damage for 4s'] }, { n: 'Stakeout', k: 'self', cd: 20, t1cd: -5, d: 'Go invisible and faster', u: ['-5s cooldown', '+60% damage on the first shot', 'Lasts 3s longer and you run faster'] }, { n: 'Tripwire', k: 'point', range: 520, cd: 12, t1cd: -4, d: 'Trap that roots heroes', u: ['-4s cooldown', '+45% damage', 'Roots 1s longer, you can keep 3 traps'] }, { n: 'Case Closed', k: 'dir', range: 2200, cd: 60, t1cd: -15, d: 'ULT: charged shot through everything', u: ['-15s cooldown', '+45% damage', 'Charges twice as fast'] }] },
      { key: 'rosie', name: 'Big Rosie', role: 'Tank', line: 'Runs Pier 9. Unloads freighters by hand.', col: '#e08a3a', coat: '#3d5a6e', hat: '#c74b3a', band: '#f2e0c0', skin: '#e9b08a', hp: 820, spd: 290, look: 'bandana',
        gun: { name: 'Pier Shotgun', dmg: 9, rate: 1.35, mag: 6, reload: 2.6, spread: .26, speed: 1500, range: 470, pel: 8, vis: 3 },
        ab: [{ n: 'Cargo Hook', k: 'dir', range: 760, cd: 13, t1r: 1.25, d: 'Hook an enemy and drag them in', u: ['+25% hook range', '+45% damage', 'Longer stun, the target takes +20% damage'] }, { n: 'Shoulder Charge', k: 'dir', range: 520, cd: 11, t1cd: -3, d: 'Charge through, stunning enemies', u: ['-3s cooldown', '+45% damage', 'Longer stun, a shield for each hero hit'] }, { n: 'Iron Lungs', k: 'self', cd: 22, t1cd: -5, d: 'Resist damage and regenerate', u: ['-5s cooldown', '+60% regeneration', '50% resist, shakes off slows and roots'] }, { n: 'Wrecking Ball', k: 'point', range: 650, cd: 70, t1cd: -15, d: 'ULT: leap and slam, stunning', u: ['-15s cooldown', '+45% damage', 'Bigger slam that leaves a slowing crater'] }] },
      { key: 'ash', name: 'Professor Ash', role: 'Occultist', line: 'Tenured at Ashford. Teaches things best forgotten.', col: '#a77ad8', coat: '#3e3550', hat: '#1e1a26', band: '#a77ad8', skin: '#ecd2b8', hp: 560, spd: 295, look: 'bowler',
        gun: { name: 'Chalk Bolts', dmg: 27, rate: 2.5, mag: 12, reload: 1.8, spread: .03, speed: 1200, range: 860, pel: 1, vis: 4 },
        ab: [{ n: 'Hex Circle', k: 'point', range: 650, cd: 12, t1cd: -3, d: 'Zone that burns and slows', u: ['-3s cooldown', '+45% damage', 'Slows harder and curses: +15% damage taken'] }, { n: 'Grave Hounds', k: 'self', cd: 24, t1cd: -6, d: 'Summon two spirit hounds', u: ['-6s cooldown', 'Hounds are 50% stronger', 'Summons three hounds'] }, { n: 'Chalk Ward', k: 'self', cd: 15, t1cd: -4, d: 'Shield you and nearby allies', u: ['-4s cooldown', '+60% shield', 'Warded allies run 25% faster'] }, { n: 'Seance', k: 'point', range: 620, cd: 80, t1cd: -15, d: 'ULT: pull enemies together and silence', u: ['-15s cooldown', '+45% damage', 'Bigger pull, silences 1.5s longer'] }] },
      { key: 'sparky', name: 'Sparky Malone', role: 'Engineer', line: 'Keeps the IRT running. Mostly.', col: '#f4e04a', coat: '#4a4a3a', hat: '#e8c23a', band: '#3a3a2a', skin: '#d9a07a', hp: 580, spd: 300, look: 'cap',
        gun: { name: 'Arc Rig', dmg: 13, rate: 7, mag: 40, reload: 2, spread: .05, speed: 2400, range: 560, pel: 1, chain: 1, vis: 5 },
        ab: [{ n: 'Third Rail', k: 'dir', range: 720, cd: 12, t1cd: -3, d: 'Live line on the ground', u: ['-3s cooldown', '+45% damage', 'Lasts 3s longer and slows harder'] }, { n: 'Tesla Coil', k: 'point', range: 420, cd: 20, t1cd: -5, d: 'Place a zapping turret', u: ['-5s cooldown', 'Coils are 50% stronger', 'Keep two coils at once'] }, { n: 'Overcharge', k: 'self', cd: 18, t1cd: -4, d: 'Faster shooting and running', u: ['-4s cooldown', '+15% more fire rate', 'Lasts 3s longer'] }, { n: 'Blackout', k: 'point', range: 650, cd: 75, t1cd: -15, d: 'ULT: kill the lights, silence and shock', u: ['-15s cooldown', '+45% damage', 'Bigger and lasts 2s longer'] }] },
      { key: 'neon', name: 'Kid Neon', role: 'Skirmisher', line: 'Skates the Bowery. Tags everything.', col: '#ff5ab4', coat: '#2a8a7a', hat: '#ff5ab4', band: '#fff27a', skin: '#b87a5a', hp: 560, spd: 320, look: 'cap',
        gun: { name: 'Paint Gun', dmg: 10.5, rate: 9, mag: 36, reload: 1.8, spread: .07, speed: 1900, range: 700, pel: 1, vis: 6 },
        ab: [{ n: 'Tag', k: 'dir', range: 780, cd: 9, t1cd: -2.5, d: 'Mark an enemy: they take more damage', u: ['-2.5s cooldown', '+45% damage', 'Mark is stronger (+30%) and lasts 8s'] }, { n: 'Grind', k: 'dir', range: 600, cd: 8, t1r: 1.3, d: 'Skate dash, clears slows', u: ['+30% dash range', 'Hurts enemies you skate through', 'Gives a shield and a burst of speed'] }, { n: 'Smoke Can', k: 'point', range: 560, cd: 16, t1cd: -4, d: 'Smoke that hides allies', u: ['-4s cooldown', '30% bigger cloud', 'Allies in the smoke heal'] }, { n: 'Mural', k: 'self', cd: 65, t1cd: -15, d: 'ULT: paint a zone that buffs allies', u: ['-15s cooldown', 'Allies on it also shoot 20% faster', 'Bigger and lasts 4s longer'] }] },
      { key: 'zora', name: 'Madame Zora', role: 'Mystic', line: 'Coney Island fortunes. All of them bad.', col: '#3ac9a6', coat: '#5a2a4a', hat: '#3ac9a6', band: '#f2c94a', skin: '#c9906e', hp: 540, spd: 300, look: 'turban',
        gun: { name: 'Crystal Shards', dmg: 31, rate: 2, mag: 10, reload: 1.9, spread: .02, speed: 1300, range: 880, pel: 1, home: 1, vis: 7 },
        ab: [{ n: 'Tarot Toss', k: 'dir', range: 820, cd: 7, t1cd: -1.5, d: 'Throw three cards', u: ['-1.5s cooldown', '+45% damage', 'Throws five cards'] }, { n: 'Evil Eye', k: 'point', range: 720, cd: 13, t1cd: -3, d: 'Curse the nearest enemy hero', u: ['-3s cooldown', '+45% burn', 'Also slows and silences'] }, { n: 'Mirror Step', k: 'dir', range: 420, cd: 14, t1r: 1.3, d: 'Blink and vanish', u: ['+30% blink range', 'Stay invisible twice as long', 'Leaves a blast where you were'] }, { n: 'Fate Sealed', k: 'self', cd: 70, t1cd: -15, d: 'ULT: doom every enemy hero nearby', u: ['-15s cooldown', '+45% damage', 'Doomed enemies are slowed and revealed'] }] },
    ];
    const ULT_LVL = 5;
    const LV = [0, 350, 800, 1350, 2000, 2800, 3700, 4750, 5950, 7300, 8800, 10500, 12400, 14500, 16800, 19400, 22300, 25500, 29000, 33000];
    const UPC = [0, 1, 2, 5]; /* ability points for upgrade 1, 2, 3 */

    /* ---------- items: gun / vitality / spirit, 4 tiers. Some are ACTIVE (Z X C V). `from` = built out of a cheaper item you own ---------- */
    const CAT = [{ k: 'gun', name: 'GUN', col: '#f0a13a', bonus: '+2% gun damage' }, { k: 'vit', name: 'VITALITY', col: '#6fd477', bonus: '+2.5% health' }, { k: 'spi', name: 'SPIRIT', col: '#b48cff', bonus: '+3 spirit' }];
    const COST = [800, 1600, 3200, 6400];
    const ITEMS = [
      { id: 'drum', c: 0, t: 0, n: 'Extended Drum', d: '+40% ammo, +6% fire rate', m: { ammo: .4, fr: .06 } },
      { id: 'hollow', c: 0, t: 0, n: 'Hollow Points', d: '+10% gun damage, +15% crit damage', m: { gd: .1, hs: .15 } },
      { id: 'hands', c: 0, t: 0, n: 'Quick Hands', d: '+30% reload speed, +6% fire rate', m: { rl: .3, fr: .06 } },
      { id: 'brass', c: 0, t: 0, n: 'Brass Knuckles', d: '+40% melee damage, +60 health, punches slow', m: { ml: .4, hp: 60, mslow: 1 } },
      { id: 'tune', c: 0, t: 1, n: 'Tune-Up', d: '+18% fire rate, +40 health', m: { fr: .18, hp: 40 } },
      { id: 'blood', c: 0, t: 1, n: 'Bloodhound Rounds', d: '+14% gun lifesteal, +6% damage', m: { ls: .14, gd: .06 } },
      { id: 'scope', c: 0, t: 1, n: 'Long Scope', d: '+25% range, +25% crit damage', m: { rg: .25, hs: .25 } },
      { id: 'adren', c: 0, t: 1, n: 'Adrenaline Shot', d: 'ACTIVE: +30% fire rate and +20% speed for 6s. Passive: +5% gun damage', m: { gd: .05 }, act: { cd: 32 } },
      { id: 'type', c: 0, t: 2, n: 'Typewriter', d: '+30% fire rate, +50% ammo', m: { fr: .3, ammo: .5 }, from: 'tune' },
      { id: 'silver', c: 0, t: 2, n: 'Silver Bullets', d: '+26% gun damage, bullets slow', m: { gd: .26, bslow: 1 }, from: 'hollow' },
      { id: 'cross', c: 0, t: 2, n: 'Crossfire', d: 'Bullets go through one enemy, +14% damage', m: { gd: .14, pierce: 1 } },
      { id: 'kero', c: 0, t: 2, n: 'Kerosene Lamp', d: 'ACTIVE: throw a fire. Burning enemies take +15% damage. Passive: +8% gun damage', m: { gd: .08 }, act: { cd: 30, k: 'point', range: 600 } },
      { id: 'lucky', c: 0, t: 3, n: 'Lucky Seven', d: '+34% gun damage, +60% crit damage', m: { gd: .34, hs: .6 }, from: 'scope' },
      { id: 'rico', c: 0, t: 3, n: 'Ricochet Rounds', d: 'Bullets bounce to a second enemy, +20% fire rate', m: { chain: 1, fr: .2 } },
      { id: 'tonic', c: 1, t: 0, n: 'Vitamin Tonic', d: '+130 health, +2 regen', m: { hp: 130, reg: 2 } },
      { id: 'leather', c: 1, t: 0, n: 'Leather Jacket', d: '+14% bullet resist', m: { br: .14 } },
      { id: 'sneak', c: 1, t: 0, n: 'Sneakers', d: '+8% move speed, +1 stamina', m: { ms: .08, dash: 1 } },
      { id: 'salts', c: 1, t: 0, n: 'Smelling Salts', d: 'ACTIVE: heal 30% of your health over 6s. Passive: +40 health', m: { hp: 40 }, act: { cd: 50 } },
      { id: 'corset', c: 1, t: 1, n: 'Iron Corset', d: '+280 health, +8% bullet resist', m: { hp: 280, br: .08 }, from: 'tonic' },
      { id: 'rosary', c: 1, t: 1, n: 'Rosary', d: '+20% spirit resist, +100 health', m: { sr: .2, hp: 100 } },
      { id: 'elixir', c: 1, t: 1, n: 'Lifeblood Elixir', d: '+7 regen, +20% healing', m: { reg: 7, heal: .2 } },
      { id: 'flask', c: 1, t: 1, n: 'Hip Flask', d: 'ACTIVE: 250 shield for 5s, shakes off slows and roots. Passive: +60 health', m: { hp: 60 }, act: { cd: 40 } },
      { id: 'vest', c: 1, t: 2, n: 'Bulletproof Vest', d: '+32% bullet resist, +200 health', m: { br: .32, hp: 200 }, from: 'leather' },
      { id: 'medal', c: 1, t: 2, n: 'Lucky Medal', d: '+32% spirit resist, +200 health', m: { sr: .32, hp: 200 }, from: 'rosary' },
      { id: 'riot', c: 1, t: 2, n: 'Riot Shield', d: 'ACTIVE: bullets can\'t hurt you for 3.5s. Passive: +120 health', m: { hp: 120 }, act: { cd: 48 } },
      { id: 'jugg', c: 1, t: 3, n: 'Juggernaut', d: '+700 health, +10% bullet and spirit resist', m: { hp: 700, br: .1, sr: .1 }, from: 'corset' },
      { id: 'angel', c: 1, t: 3, n: 'Guardian Angel', d: 'Near death: 3s untouchable (once per 90s). +200 health', m: { hp: 200, angel: 1 } },
      { id: 'charm', c: 2, t: 0, n: 'Mystic Charm', d: '+14 spirit', m: { sp: 14 } },
      { id: 'watch', c: 2, t: 0, n: 'Pocket Watch', d: '-8% cooldowns', m: { cdr: .08 } },
      { id: 'lantern', c: 2, t: 0, n: 'Spirit Lantern', d: 'Abilities heal you for 14% of their damage, +5 spirit', m: { sls: .14, sp: 5 } },
      { id: 'cold', c: 2, t: 0, n: 'Cold Snap', d: 'ACTIVE: icy burst around you, damages and slows 40%. Passive: +4 spirit', m: { sp: 4 }, act: { cd: 26 } },
      { id: 'crystal', c: 2, t: 1, n: 'Crystal Ball', d: '+30 spirit', m: { sp: 30 }, from: 'charm' },
      { id: 'ouija', c: 2, t: 1, n: 'Ouija Board', d: '-16% cooldowns, +8 spirit', m: { cdr: .16, sp: 8 }, from: 'watch' },
      { id: 'mojo', c: 2, t: 1, n: 'Mojo Bag', d: '+20 spirit, +12% spirit resist', m: { sp: 20, sr: .12 } },
      { id: 'trap', c: 2, t: 1, n: 'Trapdoor', d: 'ACTIVE: blink a short way where you aim. Passive: +6 spirit', m: { sp: 6 }, act: { cd: 22, k: 'dir', range: 420 } },
      { id: 'shadows', c: 2, t: 2, n: 'Book of Shadows', d: '+56 spirit', m: { sp: 56 }, from: 'crystal' },
      { id: 'clock', c: 2, t: 2, n: 'Grandfather Clock', d: '-26% cooldowns, +16 spirit', m: { cdr: .26, sp: 16 }, from: 'ouija' },
      { id: 'hexbag', c: 2, t: 2, n: 'Hex Bag', d: 'Abilities curse heroes: +18% damage taken. +24 spirit', m: { sp: 24, hex: 1 } },
      { id: 'black', c: 2, t: 2, n: 'Blackjack', d: 'ACTIVE: knock out the enemy hero you aim at (stun 1.4s after a moment). Passive: +10 spirit', m: { sp: 10 }, act: { cd: 44, k: 'point', range: 700 } },
      { id: 'grim', c: 2, t: 3, n: 'Grimoire', d: '+100 spirit, -10% cooldowns', m: { sp: 100, cdr: .1 }, from: 'shadows' },
      { id: 'curtain', c: 2, t: 3, n: 'Curtain Call', d: 'ACTIVE: all four abilities are ready again. Passive: +30 spirit', m: { sp: 30 }, act: { cd: 140 } },
    ];
    const IBY = {}; ITEMS.forEach((it, i) => { it.i = i; it.cost = COST[it.t]; IBY[it.id] = it; });
    const BASE_SLOTS = 8;
    /* what bots buy, by role */
    const BUILD = {
      Brawler: ['hollow', 'tonic', 'drum', 'tune', 'corset', 'adren', 'silver', 'type', 'vest', 'jugg', 'lucky'],
      Support: ['charm', 'tonic', 'watch', 'salts', 'ouija', 'crystal', 'elixir', 'clock', 'shadows', 'angel', 'grim'],
      Marksman: ['hollow', 'hands', 'sneak', 'scope', 'blood', 'corset', 'silver', 'cross', 'lucky', 'angel'],
      Tank: ['tonic', 'leather', 'brass', 'salts', 'corset', 'rosary', 'flask', 'vest', 'riot', 'jugg', 'medal'],
      Occultist: ['charm', 'watch', 'tonic', 'cold', 'crystal', 'mojo', 'ouija', 'shadows', 'clock', 'hexbag', 'grim'],
      Engineer: ['drum', 'charm', 'tonic', 'tune', 'crystal', 'corset', 'adren', 'type', 'shadows', 'rico'],
      Skirmisher: ['hollow', 'sneak', 'drum', 'tune', 'blood', 'trap', 'silver', 'type', 'cross', 'jugg', 'lucky'],
      Mystic: ['charm', 'lantern', 'watch', 'crystal', 'ouija', 'mojo', 'black', 'shadows', 'hexbag', 'clock', 'curtain'],
    };
    const BOTN = ['Sal', 'Frankie', 'Lou', 'Mickey', 'Rita', 'Gus', 'Tony', 'Bea', 'Moe', 'Vera', 'Eddie', 'Ruthie', 'Benny', 'Ida', 'Nicky', 'Ray', 'Dolores', 'Sonny', 'June', 'Al'];
    const TEAMN = ['Lamplighters', 'Night Watch'], TCOL = ['#f2b33d', '#5ab4ff'], TCOLD = ['#a8701a', '#2a6cb0'];

    /* ---------- match state ---------- */
    let units = [], UBY = new Map(), heroes = [], bullets = [], zones = [], parts = [], nums = [], feed = [], toasts = [], laters = [];
    let player = null, gatorU = null, time = 0, matchT = 0, NID = 100, waveT = 0, waveN = 0, gatorT = 240, gatorBuff = [0, 0], winner = -1, overT = 0, banner = null, bigMsg = null, lastArea = '';
    let shake = 0, hurtFx = 0, hitm = 0, statsDone = false, DIFF = 1, myStats = null, sfxN = 0, shopOpen = false, showMap = false, showBoard = false;
    let orbs = [], OID = 0, rejuv = null, flex = [0, 0], urn = { st: 0, x: 0, y: 0, side: 0, car: 0, t: 210, cool: 0, idle: 0 }, melHold = 0, shopSel = null;
    const PU = (e, k) => e.puT > 0 && e.pu === k;
    const slotsOf = e => BASE_SLOTS + flex[e.team];
    const say = (s, c) => { bigMsg = { t: 3.4, s, c }; ev({ k: 'msg', s, c }); };
    const cam = { x: WW / 2, y: 8200, zoom: .8 };
    const CL = () => MP.role === 'client';
    const enemy = (a, b) => a !== b; /* teams 0, 1, neutrals 2 */
    function addUnit(u) { if (!u.id) u.id = ++NID; u.alive = u.alive !== false; u.vx = u.vx || 0; u.vy = u.vy || 0; u.ang = u.ang || 0; u.stun = 0; u.root = 0; u.sil = 0; u.slowT = 0; u.slowK = 0; u.invisT = 0; u.shV = 0; u.shT = 0; u.hasteT = 0; u.hasteK = 0; u.ampT = 0; u.ampK = 0; u.burnT = 0; u.burnV = 0; u.hexT = 0; u.untargT = 0; u.revealT = 0; u.hitT = 0; u.flash = 0; u.fm = null; u.cool = u.cool || 0; units.push(u); UBY.set(u.id, u); return u; }
    function delUnit(u) { u.alive = false; u.gone = true; UBY.delete(u.id); }

    /* spatial hash, rebuilt every tick */
    const SGC = 250, SGN = 64; let SG = new Map();
    function sgBuild() { SG = new Map(); for (const u of units) { if (!u.alive) continue; const k = Math.floor(u.x / SGC) + Math.floor(u.y / SGC) * SGN; let L = SG.get(k); if (!L) SG.set(k, L = []); L.push(u); } }
    const QO = [];
    function near(x, y, r, out = QO) { out.length = 0; const a = Math.floor((x - r) / SGC), b = Math.floor((x + r) / SGC), c = Math.floor((y - r) / SGC), d = Math.floor((y + r) / SGC); for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const L = SG.get(i + j * SGN); if (L) for (const u of L) if (u.alive && Math.abs(u.x - x) < r + u.r && Math.abs(u.y - y) < r + u.r) out.push(u); } return out; }

    /* ---------- collision with the city grid ---------- */
    function collide(u) {
      const r = u.r, x0 = Math.floor((u.x - r) / C), x1 = Math.floor((u.x + r) / C), y0 = Math.floor((u.y - r) / C), y1 = Math.floor((u.y + r) / C);
      for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) {
        const v = (cx < 0 || cy < 0 || cx >= MW || cy >= MH) ? 1 : SOL[cy * MW + cx]; if (!v) continue;
        const qx = clamp(u.x, cx * C, cx * C + C), qy = clamp(u.y, cy * C, cy * C + C), dx = u.x - qx, dy = u.y - qy, d2 = dx * dx + dy * dy;
        if (d2 < r * r) { if (d2 > 1e-6) { const d = Math.sqrt(d2), p = r - d; u.x += dx / d * p; u.y += dy / d * p; } else { const l = u.x - cx * C, rt = cx * C + C - u.x, t = u.y - cy * C, b = cy * C + C - u.y, m = Math.min(l, rt, t, b); if (m === l) u.x = cx * C - r; else if (m === rt) u.x = cx * C + C + r; else if (m === t) u.y = cy * C - r; else u.y = cy * C + C + r; } }
      }
      for (const s of STRUCTS) { if (!s.alive) continue; const d = dist(u.x, u.y, s.x, s.y), m = s.r * .8 + r; if (d < m && d > 1e-3) { u.x = s.x + (u.x - s.x) / d * m; u.y = s.y + (u.y - s.y) / d * m; } }
    }
    function moveU(u, vx, vy, dt) { const sp = Math.hypot(vx, vy) * dt, n = Math.max(1, Math.ceil(sp / (u.r * .6))); for (let i = 0; i < n; i++) { u.x += vx * dt / n; u.y += vy * dt / n; collide(u); } u.x = clamp(u.x, 20, WW - 20); u.y = clamp(u.y, 20, WH - 20); }
    /* line of sight through the grid (walls only) */
    function los(x0, y0, x1, y1) { const d = dist(x0, y0, x1, y1), n = Math.ceil(d / 45); for (let i = 1; i < n; i++) { const t = i / n; if (wallAt(lerp(x0, x1, t), lerp(y0, y1, t))) return false; } return true; }

    /* ---------- a small BFS path service for bots (grid cells, cached per goal) ---------- */
    const PF = new Map();
    function field(gx, gy) {
      const k = gx + gy * MW; let F = PF.get(k); if (F) { PF.delete(k); PF.set(k, F); return F; }
      F = new Int16Array(MW * MH).fill(-1); const q = new Int32Array(MW * MH); let h = 0, t = 0; F[k] = 0; q[t++] = k;
      while (h < t) { const c = q[h++], cx = c % MW, cy = (c / MW) | 0, v = F[c] + 1; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= MW || ny >= MH) continue; const j = ny * MW + nx; if (F[j] >= 0 || SOL[j]) continue; F[j] = v; q[t++] = j; } }
      PF.set(k, F); if (PF.size > 40) PF.delete(PF.keys().next().value); return F;
    }
    /* direction to walk from (x, y) toward goal (gx, gy) world coords */
    function pathDir(x, y, tx, ty) {
      if (los(x, y, tx, ty) && dist(x, y, tx, ty) < 900) { const d = dist(x, y, tx, ty) || 1; return [(tx - x) / d, (ty - y) / d]; }
      const gx = clamp(Math.floor(tx / C), 0, MW - 1), gy = clamp(Math.floor(ty / C), 0, MH - 1); if (SOL[gy * MW + gx]) { const d = dist(x, y, tx, ty) || 1; return [(tx - x) / d, (ty - y) / d]; }
      const F = field(gx, gy), cx = clamp(Math.floor(x / C), 0, MW - 1), cy = clamp(Math.floor(y / C), 0, MH - 1);
      let best = -1, bv = F[cy * MW + cx] < 0 ? 1e9 : F[cy * MW + cx], bx = cx, by = cy;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= MW || ny >= MH) continue; const v = F[ny * MW + nx]; if (v < 0) continue; if (dx && dy && (SOL[cy * MW + nx] || SOL[ny * MW + cx])) continue; if (v < bv) { bv = v; bx = nx; by = ny; best = 1; } }
      if (best < 0) { const d = dist(x, y, tx, ty) || 1; return [(tx - x) / d, (ty - y) / d]; }
      const px = bx * C + C / 2, py = by * C + C / 2, d = dist(x, y, px, py) || 1; return [(px - x) / d, (py - y) / d];
    }

    /* ---------- structures (fixed ids 1..24 on every phone) ---------- */
    let STRUCTS = [];
    function makeStructs() {
      STRUCTS = []; let id = 1;
      for (let team = 0; team < 2; team++) for (const [k, lane, x, y] of SDEF) { const T = STYPE[k]; STRUCTS.push(addUnit({ id: id++, kind: 'struct', st: k, lane, team, x, y: team ? MY(y) : y, r: T.r, hp: T.hp, mhp: T.hp, inv: false, stompCD: 0 })); }
    }
    function structInv() {
      for (const s of STRUCTS) {
        if (!s.alive) continue; const mine = STRUCTS.filter(o => o.team === s.team), up = k => mine.some(o => o.alive && o.st === k && o.lane === s.lane);
        if (s.st === 'sent') s.inv = false; else if (s.st === 'colo') s.inv = up('sent'); else if (s.st === 'gate') s.inv = up('colo');
        else if (s.st === 'shrine') s.inv = !mine.some(o => o.st === 'gate' && !o.alive); else if (s.st === 'idol') s.inv = matchT < 1080 && mine.some(o => o.st === 'shrine' && o.alive);
      }
      for (let t = 0; t < 2; t++) flex[t] = ['sent', 'colo', 'gate', 'shrine'].filter(k => STRUCTS.some(o => o.team !== t && o.st === k && !o.alive)).length;
    }

    /* ---------- hero stats ---------- */
    function calc(e) {
      const H = e.H, L = e.level, S = { hp: 0, gd: 0, fr: 0, ammo: 0, rl: 0, ls: 0, br: 0, sr: 0, reg: 0, heal: 0, ms: 0, dash: 0, sp: 0, cdr: 0, sls: 0, pierce: 0, bslow: 0, angel: 0, hex: 0, ml: 0, hs: 0, rg: 0, mslow: 0, chain: 0 }, spent = [0, 0, 0], pm = e.perm || [0, 0, 0, 0];
      for (const id of e.items) { const it = IBY[id]; if (!it) continue; spent[it.c] += it.cost; for (const k in it.m) S[k] = (S[k] || 0) + it.m[k]; }
      /* every 800 souls spent in a category: +2% gun damage / +2.5% health / +3 spirit. Golden statues add a little for good. */
      S.inv = spent.map(v => Math.floor(v / 800)); S.gd += S.inv[0] * .02; S.sp += S.inv[2] * 3 + pm[2] * 3; S.fr += pm[1] * .02; S.ammo += pm[3] * .04;
      const old = e.mhp || 0; e.mhp = Math.round(H.hp * (1 + .045 * (L - 1)) * (1 + S.inv[1] * .025) + S.hp + pm[0] * 25); if (old && e.alive) e.hp = Math.min(e.mhp, e.hp + Math.max(0, e.mhp - old));
      S.gunMul = (1 + .03 * (L - 1)) * (1 + S.gd); S.mag = Math.round(H.gun.mag * (1 + S.ammo)); S.reload = H.gun.reload / (1 + S.rl); S.range = H.gun.range * (1 + S.rg);
      S.br = Math.min(.7, S.br); S.sr = Math.min(.7, S.sr); S.reg = 2.5 + S.reg + L * .3; S.spd = H.spd * (1 + S.ms); S.dashes = 2 + S.dash; S.pow = S.sp + 2.5 * (L - 1); S.cdm = Math.max(.45, 1 - S.cdr);
      e.S = S; if (e.ammo == null || e.ammo > S.mag) e.ammo = S.mag;
    }
    const levelOf = earned => { let l = 1; while (l < LV.length && earned >= LV[l]) l++; return l; };
    function give(e, n, why) {
      if (!e || e.kind !== 'hero' || CL()) return; n = Math.round(n); e.souls += n; e.earned += n;
      const L = levelOf(e.earned); if (L > e.level) { for (let l = e.level + 1; l <= L; l++) { e.ap++; if (l <= 3) e.unl++; if (l >= ULT_LVL && !e.ab[3]) e.ab[3] = 1; } e.level = L; calc(e); fxRing(e.x, e.y, '#ffe9a6', 1); ev({ k: 'fx', t: 'lvl', id: e.id }); if (e === player) { bigMsg = { t: 2.2, s: 'LEVEL ' + L + (L === ULT_LVL ? ' · ULTIMATE UNLOCKED' : ' · +1 ABILITY POINT'), c: '#ffe9a6' }; sx('lvl'); } }
      if (why && e === player) nums.push({ x: e.x, y: e.y - 40, v: '+' + n, col: '#9ff0ff', life: 1, vy: -60, small: true });
    }
    /* abilities: locked -> unlocked -> three upgrades (1, 2 and 5 ability points). The ultimate unlocks itself at level 5. */
    function canUp(e, i) { const t = e.ab[i]; if (t === 0) return i < 3 && e.unl > 0; return t < 4 && e.ap >= UPC[t]; }
    function upgrade(e, i) { if (!(i >= 0 && i < 4) || !canUp(e, i)) return false; if (e.ab[i] === 0) e.unl--; else e.ap -= UPC[e.ab[i]]; e.ab[i]++; return true; }
    function botUp(e) { for (let i = 0; i < 3; i++) if (e.ab[i] === 0 && e.unl > 0) upgrade(e, i); for (const t of [1, 2, 3]) for (const i of [3, 0, 1, 2]) if (e.ab[i] === t && canUp(e, i)) { upgrade(e, i); return; } }
    const cdOf = (e, i) => Math.max(1, e.H.ab[i].cd + (e.ab[i] >= 2 && e.H.ab[i].t1cd || 0)) * (e.S.cdm || 1);
    const rngOf = (e, i) => (e.H.ab[i].range || 0) * (e.ab[i] >= 2 && e.H.ab[i].t1r || 1);
    const gatorOn = t => gatorBuff[t] > 0;
    function speedOf(e) {
      let s = e.kind === 'hero' ? e.S.spd : e.spd || 250;
      if (e.slowT > 0) s *= 1 - e.slowK; if (e.hasteT > 0) s *= 1 + e.hasteK; if (e.ultSpin > 0 && !e.spinFree) s *= .7; if (PU(e, 3)) s *= 1.2; if (e.urn) s *= 1.12; if (e.mel && e.mel.heavy) s *= .55;
      if (e.kind === 'hero' && e.reload > 0) s *= .92; return s;
    }

    /* ---------- damage, healing, death ---------- */
    function heal(u, n) { if (!u.alive || CL()) return; const k = u.kind === 'hero' ? 1 + u.S.heal : 1; u.hp = Math.min(u.mhp, u.hp + n * k); }
    function hurt(t, amt, src, type, o) {
      if (!t || !t.alive || CL() || t.untargT > 0 || !(amt > 0)) return 0;
      if (t.ride) for (const u of units) if (u.ride && u.alive && u.wv === t.wv && u.lane === t.lane && u.team === t.team) dropGoon(u);
      if (t.kind === 'struct') {
        if (t.inv) return 0;
        const foes = near(t.x, t.y, 1000, []).some(u => u.kind === 'goon' && !u.ride && u.team !== t.team); if (!foes) amt *= .35;
        if (matchT > 660) amt *= Math.min(4, 1 + (matchT - 660) / 180);
      }
      if (t.kind === 'hero') { if (t.riotT > 0 && type === 'gun' && !(o && o.melee)) return 0; if (PU(t, 2)) amt *= .85; let r = type === 'gun' ? t.S.br : type === 'spi' ? t.S.sr : 0; if (t.resT > 0) r = 1 - (1 - r) * (1 - t.resK); amt *= 1 - Math.min(.8, r); }
      if (t.ampT > 0) amt *= 1 + t.ampK; if (t.hexT > 0) amt *= 1.18; if (t.curseT > 0) amt *= 1.15;
      if (t.shV > 0) { const a = Math.min(t.shV, amt); t.shV -= a; amt -= a; }
      t.hp -= amt; t.hitT = 1.2; t.flash = .08;
      if (src && src.kind === 'hero') {
        src.dmgDone = (src.dmgDone || 0) + amt;
        if (t.kind === 'hero') { t.ast = t.ast || new Map(); t.ast.set(src.id, time); src.aggroT = time; }
        if (type === 'gun' && src.S.ls) heal(src, amt * src.S.ls); if (type === 'spi' && src.S.sls) heal(src, amt * src.S.sls);
        if (type === 'spi' && src.S.hex && t.kind === 'hero') t.hexT = 4;
        showNum(src, t, amt, type, o);
      }
      if (src && src.kind === 'sum' && t.kind === 'hero') { const o2 = UBY.get(src.owner); if (o2) { t.ast = t.ast || new Map(); t.ast.set(o2.id, time); } }
      if (t.kind === 'neut' && src && (src.kind === 'hero' || src.kind === 'sum')) { t.aggro = src.id; t.aggroT = time; }
      if (t.kind === 'hero') { t.lastHurt = time; if (src) t.lastSrc = src.id; if (t === player) { hurtFx = Math.min(1, hurtFx + amt / 120); } else if (t.remote) MP.hurt.add(t.pid); }
      if (t.kind === 'hero' && t.S.angel && t.angelCD <= 0 && t.hp < t.mhp * .18) { t.angelCD = 90; t.untargT = 3; t.hp = Math.max(t.hp, 1); ev({ k: 'fx', t: 'angel', id: t.id }); fxRing(t.x, t.y, '#fff6c8', 1.2); }
      if (t.hp <= 0) die(t, src, o);
      return amt;
    }
    function showNum(src, t, amt, type, o) {
      const crit = !!(o && o.crit), col = crit ? '#ffd23d' : type === 'spi' ? '#d6b8ff' : t.kind === 'hero' ? '#ffffff' : '#ffe3a0';
      if (src === player) { nums.push({ x: t.x + rand(-14, 14), y: t.y - t.r - 10, v: Math.round(amt) + (crit ? '!' : ''), col, life: .8, vy: -70, big: crit }); hitm = .15; if (crit) sx('crit'); }
      else if (src.remote) { const q = MP.dn.get(src.pid) || []; q.push([Math.round(t.x), Math.round(t.y - t.r), Math.round(amt), crit ? 3 : type === 'spi' ? 1 : t.kind === 'hero' ? 2 : 0]); MP.dn.set(src.pid, q); }
    }
    function die(t, src, o) {
      /* the Idol has a second life: it cracks open and has to be finished off */
      if (t.kind === 'struct' && t.st === 'idol' && !t.ph2) { t.ph2 = true; t.mhp = Math.round(STYPE.idol.hp * .55); t.hp = t.mhp; t.untargT = 3; burst(t.x, t.y, 60, TCOL[t.team], 420, 1.2, 7); fxRing(t.x, t.y, '#fff', 2.2); shake = Math.max(shake, 12); aoe(t.x, t.y, 420, t.team, u => { const a = Math.atan2(u.y - t.y, u.x - t.x); force(u, Math.cos(a) * 1100, Math.sin(a) * 1100, .25); hurt(u, 90, t, 'spi'); }); for (const h of heroes) if (h.team !== t.team) give(h, 300); ev({ k: 'ip', id: t.id, m: t.mhp }); say('THE ' + TEAMN[t.team].toUpperCase() + '\' IDOL CRACKS OPEN · FINISH IT', '#ffe08a'); sx('boom', t.x, t.y); return; }
      t.hp = 0; const killer = src ? (src.kind === 'sum' ? UBY.get(src.owner) : src) : null;
      if (t.kind === 'hero') {
        t.alive = false; t.deaths++; t.zip = null; t.fm = null; t.ultSpin = 0; t.chan = null; t.mel = null; t.rsp = clamp(5 + t.level * 1.15 + matchT / 100, 6, 30) * (gatorOn(t.team) ? .6 : 1);
        const asts = []; if (t.ast) t.ast.forEach((tm, id) => { if (time - tm < 9 && (!killer || id !== killer.id)) { const h = UBY.get(id); if (h && h.kind === 'hero' && h.team !== t.team) asts.push(h); } });
        let kh = killer && killer.kind === 'hero' ? killer : null; if (!kh && asts.length) kh = asts.shift();
        if (kh) { kh.kills++; give(kh, 260 + 40 * t.level, 1); }
        for (const a of asts) { a.assists++; give(a, 120 + 15 * t.level, 1); }
        const kn = kh ? kh.name : killer ? (killer.kind === 'struct' ? STYPE[killer.st].name : killer.kind === 'goon' ? 'Goons' : 'Haunts') : 'The city';
        addFeed(kn, t.name, kh ? kh.team : (killer ? killer.team : 2), t.team); ev({ k: 'kf', a: kn, v: t.name, at: kh ? kh.team : (killer ? killer.team : 2), vt: t.team });
        burst(t.x, t.y, 26, t.H.col, 260, .9, 5); ev({ k: 'fx', t: 'die', x: Math.round(t.x), y: Math.round(t.y), c: t.H.col });
        if (t === player) { bigMsg = { t: 3, s: 'YOU WERE TAKEN OUT', c: '#ff8a7a' }; sx('dead'); } else if (kh === player) { bigMsg = { t: 2, s: 'TOOK OUT ' + t.name.toUpperCase(), c: '#ffe08a' }; sx('elim'); }
        if (t.remote) MP.to(t.pid, { k: 'dead', by: kn });
        return;
      }
      delUnit(t);
      if (t.kind === 'goon') {
        /* half the souls go straight to the killer, the other half float up as an orb: allies shoot it to secure, enemies to deny.
           A punch that kills secures everything at once. Goons that die to other goons leave a smaller orb for the nearest enemy hero. */
        const total = (t.gt === 'brute' ? 130 : 85) * (1 + matchT / 1500), mel = !!(o && o.melee);
        const share = (team, but, v) => { for (const h of heroes) if (h.alive && h.team === team && h !== but && dist(h.x, h.y, t.x, t.y) < 950) give(h, v * (t.gt === 'brute' ? 1.5 : 1)); };
        if (killer && killer.kind === 'hero') { give(killer, mel ? total : total * .5, 1); share(killer.team, killer, 20); if (!mel) orb(t.x, t.y, killer.team, total * .5, killer.id); else if (killer === player) nums.push({ x: t.x, y: t.y - 30, v: 'SECURED', col: '#9ff0ff', life: .9, vy: -40, small: true }); }
        else { let best = null, bd = 900; for (const h of heroes) if (h.alive && h.team === 1 - t.team) { const d = dist(h.x, h.y, t.x, t.y); if (d < bd) { bd = d; best = h; } } if (best) { orb(t.x, t.y, best.team, total * .6, best.id); share(best.team, best, 12); } }
        burst(t.x, t.y, 10, t.team ? '#7fb6ff' : '#ffc66a', 160, .5, 3);
        if (t.gt === 'medic') { for (const h of heroes) if (h.alive && h.team === 1 - t.team && dist(h.x, h.y, t.x, t.y) < 650) heal(h, (h.mhp - h.hp) * .1 + 75 + 2 * matchT / 60); fxRing(t.x, t.y, '#8affb0', .9); ev({ k: 'fx', t: 'ring', x: Math.round(t.x), y: Math.round(t.y), c: '#8affb0', s: .9 }); }
      } else if (t.kind === 'neut') {
        const T = NTYPE[t.nt]; if (t.camp >= 0) { const cp = CAMPS[t.camp]; cp.alive--; if (cp.alive <= 0) { cp.alive = 0; cp.timer = 90; } }
        if (killer && killer.kind === 'hero') { give(killer, T.souls, 1); for (const h of heroes) if (h.alive && h !== killer && h.team === killer.team && dist(h.x, h.y, t.x, t.y) < 900) give(h, T.souls * .4); }
        if (t.nt === 'gator') { if (killer && killer.team < 2) for (const h of heroes) if (h.team === killer.team) give(h, 250); rejuv = { x: PIT[0], y: PIT[1], t: 3.5, life: 34 }; ev({ k: 'rj', on: 1 }); say('THE GATOR IS DOWN · PUNCH ITS HEART TO CLAIM THE POWER', '#a6ff8a'); }
        burst(t.x, t.y, 18, T.col, 220, .7, 4);
      } else if (t.kind === 'struct') {
        const tm = 1 - t.team; for (const h of heroes) if (h.team === tm) give(h, t.st === 'shrine' ? 500 : 380);
        burst(t.x, t.y, 50, TCOL[t.team], 380, 1.2, 7); fxRing(t.x, t.y, '#fff', 2); shake = Math.max(shake, 10);
        const nm = (t.lane >= 0 ? LANES[t.lane].name + ' ' : '') + STYPE[t.st].name;
        ev({ k: 'sd', id: t.id }); structMsg(t, nm);
        if (t.st === 'idol') endMatch(1 - t.team);
      } else if (t.kind === 'sum') burst(t.x, t.y, 10, '#c9b6ff', 140, .5, 3);
    }
    function structMsg(t, nm) { const mine = player && t.team === player.team; bigMsg = { t: 3, s: (mine ? 'WE LOST THE ' : 'DESTROYED ENEMY ') + nm.toUpperCase(), c: mine ? '#ff8a7a' : '#ffe08a' }; sx('boom', t.x, t.y); }
    function gatorMsg(tm) { const mine = player && player.team === tm; bigMsg = { t: 3.5, s: mine ? 'GATOR\'S HEART CLAIMED! +20% DAMAGE, FASTER RESPAWNS' : 'THE ' + TEAMN[tm].toUpperCase() + ' CLAIMED THE GATOR\'S HEART', c: mine ? '#a6ff8a' : '#ff8a7a' }; sx('win'); }
    function addFeed(a, v, at, vt) { feed.unshift({ a, v, at, vt, t: 6 }); if (feed.length > 5) feed.pop(); }

    /* ---------- status effects ---------- */
    const stun = (u, t) => { if (u.kind === 'struct' || u.untargT > 0) return; u.stun = Math.max(u.stun, t * (u.nt === 'gator' ? .3 : 1)); u.chan = null; if (u.ultSpin) u.ultSpin = 0; };
    const slow = (u, k, t) => { if (u.kind === 'struct') return; if (k >= u.slowK || u.slowT <= 0) { u.slowK = k; u.slowT = Math.max(t, k >= u.slowK ? t : u.slowT); } };
    const root = (u, t) => { if (u.kind !== 'struct') u.root = Math.max(u.root, t); };
    const silence = (u, t) => { if (u.kind === 'hero') { u.sil = Math.max(u.sil, t); u.chan = null; } };
    function force(u, vx, vy, t) { if (u.kind === 'struct' || u.nt === 'gator') return; u.fm = { vx, vy, t }; if (u.remote) MP.to(u.pid, { k: 'fm', vx: Math.round(vx), vy: Math.round(vy), t: Math.round(t * 1000) / 1000 }); }
    function tele(u, x, y) { u.x = x; u.y = y; collide(u); if (u.remote) MP.to(u.pid, { k: 'tp', x: Math.round(u.x), y: Math.round(u.y) }); }
    const shield = (u, v, t) => { u.shV = Math.max(u.shV, v); u.shT = Math.max(u.shT, t); };
    const later = (t, fn) => laters.push({ t, fn });
    const targetable = (u, team) => u.alive && u.team !== team && u.untargT <= 0;
    function aoe(x, y, r, team, fn, heroOnly) { for (const u of near(x, y, r, [])) { if (!targetable(u, team) || (heroOnly && u.kind !== 'hero')) continue; if (u.kind === 'struct' && !fn.structs) continue; if (dist(x, y, u.x, u.y) < r + u.r * .6) fn(u); } }
    function cone(e, a, range, half, fn) { for (const u of near(e.x, e.y, range, [])) { if (!targetable(u, e.team) || u.kind === 'struct') continue; const d = dist(e.x, e.y, u.x, u.y); if (d > range + u.r) continue; if (Math.abs(angDiff(a, Math.atan2(u.y - e.y, u.x - e.x))) > half && d > u.r + e.r) continue; fn(u); } }

    /* ---------- bullets & projectiles ---------- */
    /* vis: 0-7 hero guns, 8 goon, 9 tower orb, 10 wraith, 11 hook, 12 bottle, 13 card, 14 spray, 15 big shot */
    function bullet(o) { const b = Object.assign({ d: 0, r: 6, pierce: 0, life: 3, hits: null }, o); if (b.pierce) b.hits = new Set(); bullets.push(b); return b; }
    function canBulletHit(b, u) {
      if (!u.alive || u.team === b.team || u.untargT > 0) return false;
      if (b.hits && b.hits.has(u.id)) return false;
      if (u.team === 2 && !b.hero) return false; /* goons and towers ignore neutrals */
      if (u.ride && !b.hero) return false;
      if (b.team === 2 && u.kind !== 'hero' && u.kind !== 'sum') return false;
      if (u.kind === 'struct' && u.inv && !b.cos) return true;
      return true;
    }
    function updBullets(dt) {
      const host = !CL();
      for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i]; b.life -= dt; if (b.life <= 0) { bullets.splice(i, 1); continue; }
        if (b.seek && !b.home && !b.cos) { let bd = 230; for (const u of near(b.x, b.y, 230)) { if (!canBulletHit(b, u) || u.kind === 'struct') continue; const d = dist(b.x, b.y, u.x, u.y); if (d < bd) { bd = d; b.home = u.id; b.turn = 4; } } }
        if (b.home) { const t = UBY.get(b.home); if (t && t.alive) { const a = Math.atan2(t.y - b.y, t.x - b.x), ca = Math.atan2(b.vy, b.vx), na = ca + clamp(angDiff(ca, a), -b.turn * dt, b.turn * dt), sp = Math.hypot(b.vx, b.vy); b.vx = Math.cos(na) * sp; b.vy = Math.sin(na) * sp; } }
        const sp = Math.hypot(b.vx, b.vy) * dt, n = Math.max(1, Math.ceil(sp / 30)); let dead = false;
        for (let s = 0; s < n && !dead; s++) {
          b.x += b.vx * dt / n; b.y += b.vy * dt / n; b.d += sp / n;
          if (!b.noWall && wallAt(b.x, b.y)) { burst(b.x, b.y, 3, '#d8c8a8', 90, .25, 2); if (host && b.onEnd) b.onEnd(b); dead = true; break; }
          if (b.hero && !b.onHit && (phoneHits(b) || orbHits(b))) { dead = true; break; }
          if (!b.ghost) for (const u of near(b.x, b.y, b.r + 40)) {
            if (!canBulletHit(b, u)) continue; if (dist(b.x, b.y, u.x, u.y) > u.r + b.r) continue;
            if (u.kind === 'struct' && !b.hero && b.vis !== 9 && b.vis !== 8) continue;
            if (b.cos) { burst(b.x, b.y, 3, b.col || '#ffe08a', 100, .25, 2); dead = true; break; }
            if (b.onHit) { if (b.onHit(u, b) !== false) { if (b.hits) b.hits.add(u.id); if (!b.pierce--) { dead = true; break; } continue; } else continue; }
            const src = UBY.get(b.own) || null; let d = b.dmg, crit = false; if (b.hero && !b.kind) { const f0 = b.fall ? .15 : .5; d *= 1 - (b.fall ? .5 : .4) * clamp((b.d / b.range - f0) / (1 - f0), 0, 1); if (u.kind !== 'struct') { const sp2 = Math.hypot(b.vx, b.vy) || 1, off = Math.abs((u.x - b.x) * b.vy - (u.y - b.y) * b.vx) / sp2; if (off < u.r * .4) { crit = true; d *= (b.fall ? 1.25 : u.kind === 'hero' ? 1.45 : 1.8) + (b.hs || 0); } } }
            if (b.bonus) { d += b.bonus; b.bonus = 0; }
            hurt(u, d, src, b.kind || 'gun', crit ? { crit: true } : null); burst(b.x, b.y, crit ? 7 : 3, crit ? '#ffd23d' : b.col || '#ffe08a', 110, .25, crit ? 3 : 2);
            if (b.slow) slow(u, .2, 1.2);
            if (b.chain && src) { let best = null, bd = 260; for (const v of near(u.x, u.y, 260, [])) { if (v === u || !targetable(v, b.team) || v.kind === 'struct' || v.team === 2) continue; const dd = dist(u.x, u.y, v.x, v.y); if (dd < bd) { bd = dd; best = v; } } if (best) { hurt(best, d * .55, src, 'gun'); zap(u.x, u.y, best.x, best.y); ev({ k: 'fx', t: 'zap', a: [Math.round(u.x), Math.round(u.y), Math.round(best.x), Math.round(best.y)] }); } }
            if (b.hits) b.hits.add(u.id);
            if (!b.pierce--) { dead = true; break; }
          }
          if (b.d > b.range) { if (host && b.onEnd) b.onEnd(b); dead = true; }
        }
        if (dead) bullets.splice(i, 1);
      }
    }

    /* ---------- zones (fire, hex circle, rails, smoke...) ---------- */
    let ZID = 0;
    function zone(o) { const z = Object.assign({ id: ++ZID, tick: 0, age: 0 }, o); zones.push(z); if (!CL()) ev({ k: 'z', z: { id: z.id, ty: z.ty, x: Math.round(z.x), y: Math.round(z.y), r: z.r, t: z.t, team: z.team, own: z.own, x2: z.x2 != null ? Math.round(z.x2) : undefined, y2: z.y2 != null ? Math.round(z.y2) : undefined, w: z.w } }); return z; }
    const inZone = (z, u) => { if (z.ty === 'rail') { const dx = z.x2 - z.x, dy = z.y2 - z.y, l2 = dx * dx + dy * dy || 1, t = clamp(((u.x - z.x) * dx + (u.y - z.y) * dy) / l2, 0, 1); return dist(u.x, u.y, z.x + dx * t, z.y + dy * t) < z.w / 2 + u.r * .5; } return dist(u.x, u.y, z.x, z.y) < z.r + u.r * .4; };
    function updZones(dt) {
      const host = !CL();
      for (let i = zones.length - 1; i >= 0; i--) {
        const z = zones[i]; z.age += dt; z.t -= dt;
        if (z.follow) { const o = UBY.get(z.follow); if (o && o.alive) { z.x = o.x; z.y = o.y; } }
        if (z.t <= 0) { zones.splice(i, 1); if (host && z.end) z.end(z); continue; }
        if (!host) continue;
        z.tick -= dt; if (z.tick > 0) continue; z.tick = .25;
        const own = UBY.get(z.own) || null;
        for (const u of near(z.x, z.y, (z.r || 0) + (z.ty === 'rail' ? dist(z.x, z.y, z.x2, z.y2) : 0) + 60, [])) {
          if (!u.alive || u.kind === 'struct' || !inZone(z, u)) continue;
          const foe = u.team !== z.team && u.untargT <= 0, ally = u.team === z.team;
          if (z.ty === 'heal' && ally && u.kind === 'hero') { heal(u, z.v * .25); if (z.fr) { u.frT = Math.max(u.frT, .4); u.frK = Math.max(u.frK, .2); } }
          else if (z.ty === 'smoke') { if (ally && u.kind === 'hero') { u.invisT = Math.max(u.invisT, .35); if (z.hl) heal(u, u.mhp * .0075); } else if (foe) slow(u, .2, .4); }
          else if (z.ty === 'mural') { if (ally && u.kind === 'hero') { u.hasteT = Math.max(u.hasteT, .35); u.hasteK = Math.max(u.hasteK, .3); u.muralT = .35; if (z.fr) { u.frT = Math.max(u.frT, .4); u.frK = Math.max(u.frK, .2); } } else if (foe) slow(u, .25, .4); }
          else if (z.ty === 'trap') { if (foe && u.kind === 'hero' && !z.fired) { z.fired = true; z.t = .6; root(u, z.rt || 1.8); hurt(u, z.v, own, 'spi'); ev({ k: 'fx', t: 'trap', x: Math.round(z.x), y: Math.round(z.y) }); fxRing(z.x, z.y, '#ffe9a6', .8); } }
          else if (foe) { if (z.v) hurt(u, z.v * .25, own, 'spi'); if (z.sl) slow(u, z.sl, .45); if (z.sil) silence(u, .4); if (z.amp) { u.ampT = Math.max(u.ampT, .5); u.ampK = Math.max(u.ampK, z.amp); } if (z.curse) u.curseT = Math.max(u.curseT, .5); }
        }
      }
    }

    /* ---------- goons, waves, structures, haunts ---------- */
    const GOON = { rifle: { hp: 230, r: 17, dmg: 15, rate: 1.05, range: 430, spd: 245 }, brute: { hp: 310, r: 23, dmg: 34, rate: .95, range: 80, spd: 235 }, medic: { hp: 270, r: 18, dmg: 8, rate: 1.3, range: 380, spd: 245 } };
    /* waves follow Deadlock's trooper rules: a wave of 4 per lane every 30s (25s after 20:00, 20s after 35:00); 3 rifles + a medic,
       a brute takes one rifle's place from 5:00. The wave rides its team's zipline out (first wave at a third of the speed) and drops
       at the front: its furthest goon or tower, or earlier if enemy goons or towers are ahead. Shooting a riding wave knocks it down. */
    const waveGap = () => matchT < 1200 ? 30 : matchT < 2100 ? 25 : 20;
    function dropGoon(g) { if (!g.ride) return; g.ride = 0; g.tgT = 0; burst(g.x, g.y, 6, '#d8c8a8', 120, .35, 3); }
    function rideGoon(g, dt) {
      const L = LANES[g.lane], dir = g.team ? -1 : 1, stop = zipLimit(g.team, g.lane) - dir * (120 + g.slot * 50);
      let land = dir > 0 ? g.s >= stop : g.s <= stop;
      if (!land) { const p = laneAt(L, g.s + dir * 260); for (const st of STRUCTS) if (st.alive && st.team !== g.team && STYPE[st.st].range && dist(p[0], p[1], st.x, st.y) < STYPE[st.st].range * .85) { land = true; break; } }
      if (!land) for (const u of near(g.x, g.y, 420, [])) if (u.kind === 'goon' && !u.ride && u.team === 1 - g.team) { land = true; break; }
      if (land || g.s <= 0 && dir < 0 || g.s >= L.total && dir > 0) { dropGoon(g); return; }
      g.s = clamp(g.s + dir * g.ride * dt, 0, L.total); const p = laneAt(L, g.s); g.x = p[0]; g.y = p[1]; g.ang = p[2] + (dir < 0 ? Math.PI : 0);
    }
    function spawnWave() {
      waveN++; const k = 1 + matchT / 600 * .6, rs = waveN === 1 ? 330 : 1000;
      for (let team = 0; team < 2; team++) for (let li = 0; li < 3; li++) {
        const L = LANES[li], kinds = matchT < 300 ? ['rifle', 'rifle', 'rifle', 'medic'] : ['brute', 'rifle', 'rifle', 'medic'];
        const sup = STRUCTS.some(s => s.team !== team && s.st === 'gate' && s.lane === li && !s.alive) ? 1.5 : 1;
        kinds.forEach((gt, j) => { const T = GOON[gt], o = 60 + (kinds.length - 1 - j) * 48, s = team ? L.total - o : o, p = laneAt(L, s); addUnit({ kind: 'goon', gt, team, lane: li, s, sup: sup > 1, ride: rs, slot: j, wv: waveN, healT: 2, x: p[0], y: p[1], ang: p[2] + (team ? Math.PI : 0), r: T.r, hp: T.hp * k * sup, mhp: T.hp * k * sup, spd: T.spd, dmg: T.dmg * (1 + matchT / 900 * .5) * sup, range: T.range, rate: T.rate, cool: rand(0, .5), tgT: 0 }); });
      }
    }
    /* like Deadlock's troopers: a wave walks its lane and fights whatever comes into range on the way. It never leaves the lane
       to chase anyone; heroes are only shot when they're in range (one who hits a goon's ally hero is picked first). */
    function goonTarget(g) {
      const R = g.range + 40, L = LANES[g.lane]; let best = null, bd = 1e9, bh = null, bhd = 1e9, bs = null, bsd = 1e9;
      for (const u of near(g.x, g.y, R, [])) {
        if (!targetable(u, g.team) || u.team === 2 || u.ride) continue; const d = dist(g.x, g.y, u.x, u.y) - u.r; if (d > g.range) continue;
        if (u.kind !== 'struct' && laneProj(L, u.x, u.y)[1] > 520) continue;
        if (u.kind === 'goon' || u.kind === 'sum') { if (d < bd) { bd = d; best = u; } }
        else if (u.kind === 'struct') { if (!u.inv && d < bsd) { bsd = d; bs = u; } }
        else if (u.kind === 'hero' && u.invisT <= 0) { const w = d - (time - (u.aggroT || -9) < 2.5 ? 400 : 0); if (w < bhd) { bhd = w; bh = u; } }
      }
      return best || bs || bh;
    }
    /* the next point a goon walks to: a little ahead on its lane, in a 4-wide formation, stepping around towers in the way */
    function goonStep(g, L, dir) {
      const p = laneAt(L, g.s + dir * 140), a = p[2] + Math.PI / 2, off = ((g.slot || 0) - 1.5) * 38; let x = p[0] + Math.cos(a) * off, y = p[1] + Math.sin(a) * off;
      for (const st of STRUCTS) { if (!st.alive) continue; const m = st.r + g.r + 26, d = dist(x, y, st.x, st.y); if (d < m && dist(g.x, g.y, st.x, st.y) < m + 260) { const side = off >= 0 ? 1 : -1, sx2 = Math.cos(a) * side, sy2 = Math.sin(a) * side; x = st.x + sx2 * m; y = st.y + sy2 * m; } }
      return [x, y];
    }
    function updGoon(g, dt) {
      if (g.ride) { rideGoon(g, dt); return; }
      if (g.stun > 0) return; g.cool -= dt; g.tgT -= dt;
      if (g.gt === 'medic') { g.healT -= dt; if (g.healT <= 0) { g.healT = 3; let n = 0; for (const u of near(g.x, g.y, 340, [])) if (u.kind === 'goon' && u.team === g.team && !u.ride && u.hp < u.mhp) { heal(u, u.mhp * .12); n++; } if (n) { fxRing(g.x, g.y, '#8affb0', .45); ev({ k: 'fx', t: 'ring', x: Math.round(g.x), y: Math.round(g.y), c: '#8affb0', s: .45 }); } } }
      if (g.tgT <= 0) { g.tgT = .35; const t = goonTarget(g); g.tg = t ? t.id : 0; }
      const t = g.tg ? UBY.get(g.tg) : null, L = LANES[g.lane], dir = g.team ? -1 : 1;
      let mx = 0, my = 0;
      if (t && t.alive) {
        const d = dist(g.x, g.y, t.x, t.y) - t.r; g.ang = Math.atan2(t.y - g.y, t.x - g.x);
        if (d <= g.range + 6) { if (g.cool <= 0) { g.cool = g.rate; if (g.gt !== 'brute') { const a = g.ang + rand(-.05, .05); bullet({ x: g.x + Math.cos(a) * 20, y: g.y + Math.sin(a) * 20, vx: Math.cos(a) * 1300, vy: Math.sin(a) * 1300, team: g.team, own: g.id, dmg: g.dmg, range: g.range + 80, vis: 8, col: TCOL[g.team] }); MP.shots.push([g.id, Math.round(g.x), Math.round(g.y), Math.round(a * 1000), 8]); } else { hurt(t, g.dmg, g, 'gun'); g.swing = .3; } } }
        else if (g.gt === 'brute' && d < 220 && laneProj(L, t.x, t.y)[1] < 300) { mx = Math.cos(g.ang); my = Math.sin(g.ang); }
        else { const p = goonStep(g, L, dir), dd = dist(g.x, g.y, p[0], p[1]) || 1; mx = (p[0] - g.x) / dd; my = (p[1] - g.y) / dd; }
      } else {
        const p = goonStep(g, L, dir); const d = dist(g.x, g.y, p[0], p[1]) || 1; mx = (p[0] - g.x) / d; my = (p[1] - g.y) / d; g.ang = Math.atan2(my, mx);
      }
      if (g.root > 0) { mx = 0; my = 0; }
      { const pr = laneProj(L, g.x, g.y); if (pr[1] > 200) { const p = laneAt(L, pr[0]), dd = pr[1] || 1; mx = mx * .3 + (p[0] - g.x) / dd; my = my * .3 + (p[1] - g.y) / dd; } }
      if (mx || my) { const sp = speedOf(g); moveU(g, mx * sp, my * sp, dt); const pr = laneProj(L, g.x, g.y); if (pr[1] < 260) g.s = g.team ? Math.min(g.s, pr[0]) : Math.max(g.s, pr[0]); }
      if (g.swing > 0) g.swing -= dt;
    }
    /* light separation so a wave doesn't stack into one dot */
    function separate() { for (const u of units) { if (!u.alive || u.ride || (u.kind !== 'goon' && u.kind !== 'neut' && u.kind !== 'sum')) continue; for (const v of near(u.x, u.y, 50)) { if (v === u || v.kind === 'struct' || v.kind === 'hero' || v.ride) continue; const d = dist(u.x, u.y, v.x, v.y), m = (u.r + v.r) * .8; if (d < m && d > .01) { const p = (m - d) * .25; u.x += (u.x - v.x) / d * p; u.y += (u.y - v.y) / d * p; } } } }

    function updStruct(s, dt) {
      const T = STYPE[s.st]; if (!T.range) return; s.cool -= dt; s.stompCD -= dt;
      if (s.stun > 0) return;
      const sc = 1 + matchT / 900 * .4;
      if (s.st === 'sent' && s.stompCD <= 0) { let any = false; aoe(s.x, s.y, 200, s.team, u => { any = true; }, true); if (any) { s.stompCD = 4.5; aoe(s.x, s.y, 200, s.team, u => { hurt(u, 60 * sc, s, 'spi'); const a = Math.atan2(u.y - s.y, u.x - s.x); force(u, Math.cos(a) * 700, Math.sin(a) * 700, .18); }, true); fxRing(s.x, s.y, TCOL[s.team], .9); ev({ k: 'fx', t: 'ring', x: s.x, y: s.y, c: TCOL[s.team], s: .9 }); } }
      if (s.st === 'colo' || s.st === 'idol') { s.rockCD = (s.rockCD == null ? 4 : s.rockCD) - dt; if (s.rockCD <= 0) { let tg = null; for (const h of heroes) { if (!targetable(h, s.team) || h.invisT > 0) continue; const d = dist(h.x, h.y, s.x, s.y); if (d > 300 && d < T.range + 140) { tg = h; break; } } s.rockCD = tg ? 6.5 : .5; if (tg) zone({ ty: 'rock', x: tg.x + (tg.vx || 0) * .35, y: tg.y + (tg.vy || 0) * .35, r: 150, t: 1, team: s.team, own: s.id, end: z => { aoe(z.x, z.y, 150, s.team, u => { hurt(u, 130 * sc, s, 'spi'); stun(u, .5); }); boomFx(z.x, z.y, 150, TCOL[s.team]); } }); } }
      if (s.cool > 0) return;
      let best = null, pri = -1, bd = 1e9;
      for (const u of near(s.x, s.y, T.range + 40, [])) {
        if (!targetable(u, s.team) || u.team === 2 || u.kind === 'struct' || u.ride) continue; if (u.kind === 'hero' && u.invisT > 0) continue;
        const d = dist(s.x, s.y, u.x, u.y); if (d > T.range + u.r) continue;
        const p = u.kind === 'hero' ? (time - (u.aggroT || -9) < 2 ? 3 : 1) : 2;
        if (p > pri || (p === pri && d < bd)) { pri = p; bd = d; best = u; }
      }
      if (!best) return;
      s.cool = T.rate; s.ang = Math.atan2(best.y - s.y, best.x - s.x);
      const dmg = (best.kind === 'hero' ? T.dmg : T.gdmg) * (1 + matchT / 900 * .4);
      const a = s.ang; bullet({ x: s.x + Math.cos(a) * s.r * .6, y: s.y + Math.sin(a) * s.r * .6 - 20, vx: Math.cos(a) * 1150, vy: Math.sin(a) * 1150, team: s.team, own: s.id, dmg, range: T.range + 300, vis: 9, r: 10, home: best.id, turn: 12, noWall: true, col: TCOL[s.team], life: 1.6 });
      MP.shots.push([s.id, Math.round(s.x), Math.round(s.y), Math.round(a * 1000), 9, best.id]);
      if (T.stomp && s.stompCD <= 0) { let any = false; aoe(s.x, s.y, 270, s.team, u => { if (u.kind === 'hero') any = true; }, true); if (any) { s.stompCD = 7; aoe(s.x, s.y, 270, s.team, u => { hurt(u, 85, s, 'spi'); stun(u, .8); }, true); fxRing(s.x, s.y, TCOL[s.team], 1.4); ev({ k: 'fx', t: 'ring', x: s.x, y: s.y, c: TCOL[s.team], s: 1.4 }); shake = Math.max(shake, player && dist(player.x, player.y, s.x, s.y) < 800 ? 8 : 0); } }
    }

    function spawnCamp(ci) {
      const cp = CAMPS[ci]; cp.alive = 0;
      const list = cp.tier === 1 ? ['rat', 'rat', 'rat'] : cp.tier === 2 ? ['ghoul', 'ghoul'] : ['wraith'];
      list.forEach((nt, j) => { const T = NTYPE[nt], a = j / list.length * TAU, k = 1 + matchT / 600 * .5; addUnit({ kind: 'neut', nt, team: 2, camp: ci, x: cp.x + Math.cos(a) * 50, y: cp.y + Math.sin(a) * 50, hx: cp.x + Math.cos(a) * 50, hy: cp.y + Math.sin(a) * 50, r: T.r, hp: T.hp * k, mhp: T.hp * k, spd: T.spd, cool: 0, aggro: 0 }); cp.alive++; });
    }
    function spawnGator() { const T = NTYPE.gator, k = 1 + matchT / 600 * .4; gatorU = addUnit({ kind: 'neut', nt: 'gator', team: 2, camp: -1, x: PIT[0], y: PIT[1], hx: PIT[0], hy: PIT[1], r: T.r, hp: T.hp * k, mhp: T.hp * k, spd: T.spd, cool: 1, aggro: 0, sweep: 6 }); bigMsg = { t: 3, s: 'THE SEWER GATOR HAS SURFACED IN THE GRAND CIRCLE', c: '#a6ff8a' }; ev({ k: 'msg', s: 'THE SEWER GATOR HAS SURFACED IN THE GRAND CIRCLE', c: '#a6ff8a' }); }
    function updNeut(n, dt) {
      const T = NTYPE[n.nt]; n.cool -= dt; if (n.stun > 0) return;
      let t = n.aggro ? UBY.get(n.aggro) : null; const leash = n.nt === 'gator' ? 380 : 620;
      if (t && (!t.alive || t.untargT > 0 || dist(t.x, t.y, n.hx, n.hy) > leash + 200 || time - n.aggroT > 7)) { n.aggro = 0; t = null; }
      if (!t && n.nt === 'gator') { let bd = 330; for (const h of heroes) { if (!h.alive || h.invisT > 0) continue; const d = dist(h.x, h.y, PIT[0], PIT[1]); if (d < bd) { bd = d; t = h; n.aggro = h.id; n.aggroT = time; } } }
      if (!t) { const d = dist(n.x, n.y, n.hx, n.hy); if (d > 12) { const sp = speedOf(n) * 1.4; moveU(n, (n.hx - n.x) / d * sp, (n.hy - n.y) / d * sp, dt); n.ang = Math.atan2(n.hy - n.y, n.hx - n.x); } else n.hp = Math.min(n.mhp, n.hp + n.mhp * .2 * dt); return; }
      const d = dist(n.x, n.y, t.x, t.y) - t.r; n.ang = Math.atan2(t.y - n.y, t.x - n.x);
      if (n.nt === 'gator') { n.sweep -= dt; if (n.sweep <= 0) { n.sweep = 7; aoe(n.x, n.y, 300, 2, u => { hurt(u, 95 * (1 + matchT / 900 * .4), n, 'spi'); const a = Math.atan2(u.y - n.y, u.x - n.x); force(u, Math.cos(a) * 900, Math.sin(a) * 900, .22); }); fxRing(n.x, n.y, '#9fd17a', 1.5); ev({ k: 'fx', t: 'ring', x: n.x, y: n.y, c: '#9fd17a', s: 1.5 }); } }
      if (d <= T.range) { if (n.cool <= 0) { n.cool = T.rate; const dmg = T.dmg * (1 + matchT / 900 * .4);
          if (T.ranged) { const a = n.ang; bullet({ x: n.x, y: n.y, vx: Math.cos(a) * 900, vy: Math.sin(a) * 900, team: 2, own: n.id, dmg, range: T.range + 100, vis: 10, r: 9, col: '#c9b6ff' }); MP.shots.push([n.id, Math.round(n.x), Math.round(n.y), Math.round(a * 1000), 10]); }
          else if (n.nt === 'gator') { cone(n, n.ang, 260, .7, u => { if (u.team !== 2) hurt(u, dmg, n, 'gun'); }); n.swing = .35; ev({ k: 'fx', t: 'bite', id: n.id }); }
          else { hurt(t, dmg, n, 'gun'); n.swing = .3; } } }
      else if (n.root <= 0) { const sp = speedOf(n), dd = dist(n.x, n.y, t.x, t.y) || 1; let vx = (t.x - n.x) / dd * sp, vy = (t.y - n.y) / dd * sp; if (n.nt === 'gator' && dist(n.x + vx * dt, n.y + vy * dt, PIT[0], PIT[1]) > 240) { vx = 0; vy = 0; } moveU(n, vx, vy, dt); }
      if (n.swing > 0) n.swing -= dt;
    }
    function updPhones(dt) { for (const p of PHONES) { if (p.hp > 0) continue; p.timer -= dt; if (p.timer <= 0) { p.hp = BHP[p.ty]; ev({ k: 'ph', i: PHONES.indexOf(p), h: p.hp }); } } }
    /* bullets hitting a payphone (host); clients just see the coin burst */
    function phoneHits(b) { for (let i = 0; i < PHONES.length; i++) { const p = PHONES[i]; if (p.hp <= 0 || p.ty === 'slot' || Math.abs(b.x - p.x) > 26 || Math.abs(b.y - p.y) > 26) continue; if (b.cos || CL()) return true; const src = UBY.get(b.own); if (!src || src.kind !== 'hero') return true; brkHit(i, b.dmg, src); return true; } return false; }
    function brkHit(i, dmg, src) {
      const p = PHONES[i]; if (p.hp <= 0 || CL()) return; p.hp -= dmg;
      if (p.ty === 'slot' && p.hp > 0) { give(src, 45, 1); coins(p.x, p.y); }
      if (p.hp <= 0) { p.hp = 0; p.timer = BRESP[p.ty];
        if (p.ty === 'phone') { give(src, 85, 1); coins(p.x, p.y); }
        else if (p.ty === 'crate') { const r = Math.random(); if (r < .5) give(src, 30 + matchT / 30, 1); else if (r < .72) { heal(src, src.mhp * .12); fxRing(src.x, src.y, '#8affb0', .5); ev({ k: 'fx', t: 'ring', x: Math.round(src.x), y: Math.round(src.y), c: '#8affb0', s: .5 }); } }
        else if (p.ty === 'statue') { const k = Math.floor(Math.random() * 4); src.perm[k]++; calc(src); give(src, 60, 1); if (src === player) { toast('Golden statue: ' + PERMN[k] + ' for the rest of the match', '#ffd23d'); sx('lvl'); } else if (src.remote) MP.to(src.pid, { k: 'toast', s: 'Golden statue: ' + PERMN[k] + ' for the rest of the match', c: '#ffd23d' }); }
        else if (p.ty === 'slot') { give(src, 260, 1); coins(p.x, p.y); if (src === player) { bigMsg = { t: 2, s: 'JACKPOT!  +260', c: '#ffd23d' }; sx('win'); } else if (src.remote) MP.to(src.pid, { k: 'msg', s: 'JACKPOT!  +260', c: '#ffd23d' }); } }
      ev({ k: 'ph', i, h: Math.max(0, Math.ceil(p.hp)) }); brkFx(p, p.hp <= 0);
    }
    function brkFx(p, broke) { if (p.ty === 'crate') burst(p.x, p.y, broke ? 14 : 3, '#b88a4a', 190, .5, 4); else if (p.ty === 'statue') burst(p.x, p.y, broke ? 22 : 3, '#ffd23d', 220, .7, 4); else if (broke || p.ty === 'slot') coins(p.x, p.y); }
    /* ---------- soul orbs ---------- */
    function orb(x, y, team, v, to) { if (CL()) return; const o = { id: ++OID, x: x + rand(-16, 16), y: y + rand(-16, 16), team, v: Math.round(v), to, t: 2.8, alive: true, r: 18, vx: 0, vy: 0, seen: new Set() }; orbs.push(o); ev({ k: 'ob', o: [o.id, Math.round(o.x), Math.round(o.y), team] }); }
    function orbFx(o, how) { burst(o.x, o.y, 9, how === 1 ? '#9ff0ff' : '#ff8a7a', 160, .45, 3); if (how === 2 && player && dist(player.x, player.y, o.x, o.y) < 1000) { nums.push({ x: o.x, y: o.y - 24, v: 'DENIED', col: o.team === player.team ? '#ff8a7a' : '#ffd23d', life: .9, vy: -45, small: true }); sx('deny', o.x, o.y); } else if (how === 1) sx('orb', o.x, o.y); }
    function orbEnd(o, how, by) { const i = orbs.indexOf(o); if (i >= 0) orbs.splice(i, 1); o.alive = false; if (how === 1) { const h = UBY.get(o.to); if (h) give(h, o.v, 1); } else if (by) give(by, o.v * .35, 1); orbFx(o, how); ev({ k: 'ox', i: o.id, r: how }); }
    function orbHits(b) { for (const o of orbs) { if (Math.abs(b.x - o.x) > 27 || Math.abs(b.y - o.y) > 27) continue; if (b.cos || CL()) return true; const src = UBY.get(b.own); if (!src || src.kind !== 'hero') continue; orbEnd(o, src.team === o.team ? 1 : 2, src); return true; } return false; }
    function updOrbs(dt) { for (let i = orbs.length - 1; i >= 0; i--) { const o = orbs[i]; o.t -= dt; if (o.t > 0) continue; if (CL()) { if (o.t < -1.5) orbs.splice(i, 1); } else orbEnd(o, 1); } }
    /* ---------- power-ups, the soul urn, the gator's heart, the subway ---------- */
    function pupMsg(h, k) { fxRing(h.x, h.y, PUC[k], .9); if (h === player) { bigMsg = { t: 2.6, s: PUN[k] + ' · ' + PUD[k].toUpperCase(), c: PUC[k] }; sx('lvl'); } }
    function updPups(dt) { for (let i = 0; i < PUPS.length; i++) { const q = PUPS[i]; if (!q.on) { q.t -= dt; if (q.t <= 0) { q.on = true; q.k = Math.floor(Math.random() * 4); ev({ k: 'pu', i, on: 1, kk: q.k }); } continue; }
      for (const h of heroes) if (h.alive && dist(h.x, h.y, q.x, q.y) < 64) { q.on = false; q.t = 140; h.pu = q.k; h.puT = 70; ev({ k: 'pu', i, on: 0, kk: q.k, id: h.id }); pupMsg(h, q.k); break; } } }
    const urnGoal = () => URN_AT[1 - urn.side];
    const urnSync = () => ev({ k: 'urn', u: [urn.st, Math.round(urn.x), Math.round(urn.y), urn.side, urn.car] });
    function dropUrn(e) { if (CL() || urn.st !== 2 || urn.car !== e.id) return; urn.st = 1; urn.x = e.x; urn.y = e.y; urn.car = 0; urn.cool = 1.2; urn.idle = 0; e.urn = false; urnSync(); }
    function updUrn(dt) {
      if (urn.st === 0) { urn.t -= dt; if (urn.t <= 0) { urn.st = 1; urn.x = URN_AT[urn.side][0]; urn.y = URN_AT[urn.side][1]; urn.cool = 0; urn.idle = 0; urnSync(); say('THE SOUL URN IS ON ' + (urn.side ? 'THE PARKWAY' : 'DOCKSIDE') + ' · CARRY IT ACROSS TOWN', '#9ff0ff'); sx('horn'); } return; }
      if (urn.st === 1) { urn.cool -= dt; urn.idle += dt; if (urn.cool > 0) return;
        urn.bt = (urn.bt || 0) - dt; if (urn.bt <= 0) { urn.bt = 3; for (let t = 0; t < 2; t++) { if (heroes.some(h => h.team === t && h.bmode === 'urn' && h.alive)) continue; let b = null, bd = 2600; for (const h of heroes) if (h.team === t && h.isBot && h.alive && !h.bmode) { const d = dist(h.x, h.y, urn.x, urn.y); if (d < bd) { bd = d; b = h; } } if (b && Math.random() < .5 + DIFF * .2) b.bmode = 'urn'; } }
        for (const h of heroes) if (h.alive && !h.zip && h.stun <= 0 && dist(h.x, h.y, urn.x, urn.y) < 58) { urn.st = 2; urn.car = h.id; h.urn = true; urnSync(); if (h === player) toast('You have the urn! Carry it to the marker. Shooting drops it.', '#9ff0ff'); else if (h.remote) MP.to(h.pid, { k: 'toast', s: 'You have the urn! Carry it to the marker. Shooting drops it.', c: '#9ff0ff' }); return; }
        if (urn.idle > 50 && dist(urn.x, urn.y, URN_AT[urn.side][0], URN_AT[urn.side][1]) > 20) { urn.x = URN_AT[urn.side][0]; urn.y = URN_AT[urn.side][1]; urn.idle = 0; urnSync(); } return; }
      const c = UBY.get(urn.car); if (!c || !c.alive || c.zip) { if (c) { c.urn = false; urn.x = c.x; urn.y = c.y; } urn.st = 1; urn.car = 0; urn.cool = 1; urn.idle = 0; urnSync(); return; }
      urn.x = c.x; urn.y = c.y; const g = urnGoal();
      if (dist(c.x, c.y, g[0], g[1]) < 120) { const v = Math.round(300 + matchT / 60 * 25); for (const h of heroes) if (h.team === c.team) give(h, v + (h === c ? 200 : 0), 1); c.urn = false; c.ap++; fxRing(c.x, c.y, '#9ff0ff', 1.6); coins(c.x, c.y); urn.st = 0; urn.car = 0; urn.side = 1 - urn.side; urn.t = 160; urnSync(); say('THE ' + TEAMN[c.team].toUpperCase() + ' DELIVERED THE URN · +' + v + ' SOULS EACH', TCOL[c.team]); sx('win'); }
    }
    function claimRejuv(tm) { if (!rejuv || CL()) return; rejuv = null; gatorBuff[tm] = 180; gatorT = 300; for (const h of heroes) if (h.team === tm) { give(h, 450); if (!h.alive) h.rsp = Math.min(h.rsp, .6); } ev({ k: 'gator', tm }); gatorMsg(tm); }
    function updTele(dt) { if (matchT < TP_OPEN) return; for (const h of heroes) { if (!h.alive || h.isBot) continue; let on = -1; for (let i = 0; i < 4; i++) if (dist(h.x, h.y, TPS[i][0], TPS[i][1]) < 64) on = i; if (on < 0 || h.tpCD > 0 || h.urn) { h.tpT = 0; continue; } h.tpT = (h.tpT || 0) + dt; if (h.tpT >= 1.2) { h.tpT = 0; h.tpCD = 12; const d = TPS[TPS[on][2]]; burst(h.x, h.y, 16, '#7dff9a', 200, .5, 4); ev({ k: 'fx', t: 'poof', x: Math.round(h.x), y: Math.round(h.y) }); h.zip = null; h.fm = null; tele(h, d[0] + (d[0] < WW / 2 ? 100 : -100), d[1]); burst(h.x, h.y, 16, '#7dff9a', 200, .5, 4); ev({ k: 'fx', t: 'poof', x: Math.round(h.x), y: Math.round(h.y) }); if (h === player) sx('zip'); } } }

    /* ---------- summons: hounds and tesla coils ---------- */
    function updSum(s, dt) {
      s.life -= dt; if (s.life <= 0) { delUnit(s); burst(s.x, s.y, 8, '#c9b6ff', 120, .4, 3); ev({ k: 'fx', t: 'poof', x: Math.round(s.x), y: Math.round(s.y) }); return; }
      s.cool -= dt; if (s.stun > 0) return; const o = UBY.get(s.owner);
      let best = null, bd = s.su === 'coil' ? 540 : 520;
      for (const u of near(s.x, s.y, bd, [])) { if (!targetable(u, s.team) || u.kind === 'struct' || u.ride || (u.kind === 'hero' && u.invisT > 0)) continue; const d = dist(s.x, s.y, u.x, u.y); if (d < bd && los(s.x, s.y, u.x, u.y)) { bd = d; best = u; } }
      if (s.su === 'coil') { if (best && s.cool <= 0) { s.cool = .5; hurt(best, s.dmg, s, 'spi'); zap(s.x, s.y - 30, best.x, best.y); ev({ k: 'fx', t: 'zap', a: [Math.round(s.x), Math.round(s.y - 30), Math.round(best.x), Math.round(best.y)] }); } return; }
      if (best) { const d = dist(s.x, s.y, best.x, best.y) - best.r; s.ang = Math.atan2(best.y - s.y, best.x - s.x); if (d < 60) { if (s.cool <= 0) { s.cool = .8; hurt(best, s.dmg, s, 'spi'); s.swing = .3; } } else moveU(s, Math.cos(s.ang) * s.spd, Math.sin(s.ang) * s.spd, dt); }
      else if (o && o.alive) { const d = dist(s.x, s.y, o.x, o.y); if (d > 120) { s.ang = Math.atan2(o.y - s.y, o.x - s.x); moveU(s, Math.cos(s.ang) * s.spd, Math.sin(s.ang) * s.spd, dt); } }
      if (s.swing > 0) s.swing -= dt;
    }

    /* ---------- heroes: making, shooting, abilities ---------- */
    function makeHero(hi, team, name, o) {
      const H = HEROES[hi], sp = SPAWN[team];
      const e = addUnit({ id: o.id, kind: 'hero', hi, H, team, name, x: sp[0] + rand(-90, 90), y: sp[1] + rand(-30, 30), r: 22, hp: 1, mhp: 0, level: 1, souls: 0, earned: 0, items: [], kills: 0, deaths: 0, assists: 0, cds: [0, 0, 0, 0], reload: 0, stam: 2, zip: null, rsp: 0, isBot: !!o.bot, pid: o.pid || null, remote: !!o.remote, lane: o.lane != null ? o.lane : 1, angelCD: 0, dmgDone: 0, frT: 0, frK: 0, resT: 0, resK: 0, regT: 0, regV: 0, curseT: 0, fateT: 0, muralT: 0, bt: 0, side: rand(-1, 1), ab: [0, 0, 0, 0], unl: 1, ap: 0, perm: [0, 0, 0, 0], act: {}, melCD: 0, mel: null, parryT: 0, parryCD: 0, tpCD: 0, pu: 0, puT: 0, riotT: 0, bloom: 0, urn: false, lastHurt: -99, ultSpin: 0, chan: null, chanL: 0, leap: null, ang: team ? Math.PI / 2 : -Math.PI / 2 });
      calc(e); e.hp = e.mhp; e.ammo = e.S.mag; e.stam = e.S.dashes; heroes.push(e); return e;
    }
    const gunMul = e => e.S.gunMul * (gatorOn(e.team) ? 1.2 : 1) * (e.muralT > 0 ? 1.3 : 1) * (PU(e, 0) ? 1.15 : 1);
    const frOf = e => 1 + e.S.fr + (e.frT > 0 ? e.frK : 0) + (PU(e, 0) ? .25 : 0);
    const spiMul = e => (gatorOn(e.team) ? 1.2 : 1) * (e.muralT > 0 ? 1.3 : 1) * (PU(e, 1) ? 1.25 : 1);
    const D = (e, T, base, sc) => (base * (T >= 2 ? 1.45 : 1) + e.S.pow * sc) * spiMul(e); /* ability damage: upgrade 2 is always +45% */
    function startReload(e) { if (e.reload > 0 || e.ammo >= e.S.mag) return; e.reload = e.S.reload; if (e === player) sx('reload'); }
    function seekTarget(e, a) { let best = 0, bd = 1e9; for (const u of near(e.x + Math.cos(a) * 300, e.y + Math.sin(a) * 300, 360, [])) { if (!targetable(u, e.team) || u.kind === 'struct') continue; const d = Math.abs(angDiff(a, Math.atan2(u.y - e.y, u.x - e.x))); if (d < .35 && d < bd) { bd = d; best = u.id; } } return best; }
    function spawnShots(e, angs, x, y, cos) {
      const g = e.H.gun, mul = cos ? 1 : gunMul(e);
      angs.forEach((a, i) => { const b = bullet({ x: x + Math.cos(a) * (e.r + 10), y: y + Math.sin(a) * (e.r + 10), vx: Math.cos(a) * g.speed, vy: Math.sin(a) * g.speed, team: e.team, own: e.id, dmg: g.dmg * mul, range: e.S && e.S.range || g.range, vis: g.vis, hero: true, hs: e.S && e.S.hs || 0, pierce: (g.pierce || 0) + (e.S && e.S.pierce || 0), chain: g.chain || (e.S && e.S.chain) || 0, slow: e.S && e.S.bslow, fall: g.pel > 1, cos, col: e.H.col, r: g.pel > 1 ? 5 : 6 });
        if (g.home) { b.home = seekTarget(e, a); b.turn = 3.2; b.seek = 1; }
        if (!cos && i === 0 && e.stakeB) { b.bonus = e.stakeB; e.stakeB = 0; } });
    }
    function tryFire(e, a) {
      if (!e.alive || e.cool > 0 || e.reload > 0 || e.stun > 0 || e.chan || e.chanL > 0 || e.ultSpin > 0 || e.leap || e.mel) return false;
      if (e.urn) { if (CL()) MP.send({ k: 'ud' }); else dropUrn(e); e.cool = .4; return false; }
      if (e.ammo <= 0) { startReload(e); return false; }
      const g = e.H.gun, fr = frOf(e), auto = g.rate >= 6; if (auto) e.bloom = Math.min(.075, (e.bloom || 0) + .008);
      e.cool = 1 / (g.rate * fr); e.ammo--; e.flash = .06;
      const angs = []; for (let i = 0; i < g.pel; i++) angs.push(a + (Math.random() - .5) * 2 * (g.spread * (e.zip ? 1.5 : 1) * (g.pel > 1 ? 1 : 1 + Math.min(1, Math.hypot(e.vx, e.vy) / 300) * .6) + (auto ? e.bloom : 0)));
      if (e.invisT > 0 && !e.smokeIn) e.invisT = 0;
      spawnShots(e, angs, e.x, e.y, CL());
      if (CL()) MP.send({ k: 'f', x: Math.round(e.x), y: Math.round(e.y), a: angs.map(v => Math.round(v * 1000)) }); else MP.shots.push([e.id, Math.round(e.x), Math.round(e.y), angs.map(v => Math.round(v * 1000)), g.vis]);
      if (e.ammo <= 0) startReload(e);
      if (e === player || dist(e.x, e.y, cam.x, cam.y) < 1300) sx('g' + g.vis, e.x, e.y);
      return true;
    }
    /* local movement abilities (run by whoever owns the hero's position) */
    function dashL(e, a, d, sp) { e.zip = null; e.fm = { vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: d / sp }; }
    function blinkPt(x, y, tx, ty) { const d = dist(x, y, tx, ty), n = Math.max(1, Math.ceil(d / 25)); let bx = x, by = y; for (let i = 1; i <= n; i++) { const px = lerp(x, tx, i / n), py = lerp(y, ty, i / n); if (walk(px, py)) { bx = px; by = py; } else if (wallAt(px, py)) break; } return [bx, by]; }
    function blinkL(e, tx, ty) { e.zip = null; const p = blinkPt(e.x, e.y, tx, ty); burst(e.x, e.y, 14, e.H.col, 200, .5, 4); e.x = p[0]; e.y = p[1]; collide(e); burst(e.x, e.y, 14, e.H.col, 200, .5, 4); }
    function wallClip(x, y, a, d) { const n = Math.ceil(d / 30); for (let i = 1; i <= n; i++) { const px = x + Math.cos(a) * i * 30, py = y + Math.sin(a) * i * 30; if (wallAt(px, py)) return (i - 1) * 30; } return d; }
    const dashHits = (e, t, fn) => { e.dashT = t; e.dashHit = fn; e.dashSet = new Set(); };
    const spinK = e => e.ab[3] >= 3 ? 1.35 : 1;
    function abPt(e, i, tx, ty) { const A = e.H.ab[i], d = dist(e.x, e.y, tx, ty), R = rngOf(e, i); if (d > R) { const a = Math.atan2(ty - e.y, tx - e.x); return [e.x + Math.cos(a) * R, e.y + Math.sin(a) * R]; } return [tx, ty]; }

    /* c(e, aim, tx, ty, spirit, T) runs on the host; T = upgrades bought (0-3). l() is the caster's own movement. */
    const AB = {
      vinnie: [
        { c(e, a, tx, ty, P, T) { const d = Math.max(60, dist(e.x, e.y, tx, ty)); bullet({ x: e.x, y: e.y, vx: Math.cos(a) * 950, vy: Math.sin(a) * 950, team: e.team, own: e.id, range: d, vis: 12, ghost: 1, noWall: true, life: 3, onEnd: b => zone({ ty: 'fire', x: b.x, y: b.y, r: 150, t: T >= 3 ? 6 : 4, team: e.team, own: e.id, v: D(e, T, 42, .45), amp: T >= 3 ? .2 : 0 }) }); MP.shots.push([e.id, Math.round(e.x), Math.round(e.y), [Math.round(a * 1000)], 12, Math.round(d)]); } },
        { c(e, a, tx, ty, P, T) { dashHits(e, .36, u => { if (u.kind === 'struct') return; hurt(u, D(e, T, 70, .6), e, 'spi'); slow(u, .4, 2); if (T >= 3) stun(u, .8); e.dashHit = null; }); }, l(e, a) { dashL(e, a, rngOf(e, 1), 1300); } },
        { c(e, a, tx, ty, P, T) { const d = T >= 3 ? 8 : 5; shield(e, (160 + P * 1.2) * (T >= 2 ? 1.6 : 1), d); e.frT = d; e.frK = .25; if (T >= 3) heal(e, (e.mhp - e.hp) * .25); ev({ k: 'fx', t: 'shield', id: e.id }); } },
        { c(e, a, tx, ty, P, T) { e.ultSpin = T >= 3 ? 4 : 3; e.spinA = e.ang; e.spinT = 0; e.spinFree = T >= 3; } },
      ],
      dot: [
        { c(e, a, tx, ty, P, T) { cone(e, a, 520, .62, u => { hurt(u, D(e, T, 60, .6), e, 'spi'); slow(u, .5, 2.5); if (T >= 3) silence(u, 1.5); const b = Math.atan2(e.y - u.y, e.x - u.x); force(u, Math.cos(b) * 650, Math.sin(b) * 650, .2); }); fxCone(e.x, e.y, a, 520, .62, '#9fd6ff'); ev({ k: 'fx', t: 'cone', x: Math.round(e.x), y: Math.round(e.y), a: Math.round(a * 1000), r: 520, h: 620, c: '#9fd6ff' }); } },
        { c(e, a, tx, ty, P, T) { zone({ ty: 'heal', follow: e.id, x: e.x, y: e.y, r: 360, t: 4, team: e.team, own: e.id, v: (32 + P * .35) * (T >= 2 ? 1.5 : 1), fr: T >= 3 }); } },
        { c(e, a, tx, ty, P, T) { aoe(e.x, e.y, 150, e.team, u => hurt(u, D(e, T, 50, .4), e, 'spi')); if (T >= 3) { shield(e, 150 + P, 4); ev({ k: 'fx', t: 'shield', id: e.id }); } fxRing(e.x, e.y, '#9fd6ff', .6); ev({ k: 'fx', t: 'ring', x: Math.round(e.x), y: Math.round(e.y), c: '#9fd6ff', s: .6 }); }, l(e, a, tx, ty) { blinkL(e, tx, ty); } },
        { c(e, a, tx, ty, P, T) { const R = T >= 3 ? 390 : 300; zone({ ty: 'show', x: tx, y: ty, r: R, t: 1, team: e.team, own: e.id, end: z => { aoe(z.x, z.y, R, e.team, u => { hurt(u, D(e, T, 220, 1.5), e, 'spi'); stun(u, T >= 3 ? 2.4 : 1.6); }); boomFx(z.x, z.y, R, '#9fd6ff'); } }); } },
      ],
      hal: [
        { c(e, a, tx, ty, P, T) { cone(e, a, 420, .72, u => { hurt(u, D(e, T, 40, .4), e, 'spi'); stun(u, 1.1); if (T >= 3) { u.ampT = 4; u.ampK = .25; } }); fxCone(e.x, e.y, a, 420, .72, '#fffbe0'); ev({ k: 'fx', t: 'cone', x: Math.round(e.x), y: Math.round(e.y), a: Math.round(a * 1000), r: 420, h: 720, c: '#fffbe0' }); } },
        { c(e, a, tx, ty, P, T) { const d = T >= 3 ? 7 : 4; e.invisT = d; e.hasteT = d; e.hasteK = T >= 3 ? .4 : .25; e.stakeB = (85 + P * .5) * (T >= 2 ? 1.6 : 1); } },
        { c(e, a, tx, ty, P, T) { const mine = zones.filter(z => z.ty === 'trap' && z.own === e.id); if (mine.length >= (T >= 3 ? 3 : 2)) { mine[0].t = 0; } zone({ ty: 'trap', x: tx, y: ty, r: 110, t: 30, team: e.team, own: e.id, v: D(e, T, 80, .6), rt: T >= 3 ? 2.8 : 1.8 }); } },
        { c(e, a, tx, ty, P, T) { e.chan = { t: T >= 3 ? .6 : 1.2, a, fn: () => { const b = bullet({ x: e.x, y: e.y, vx: Math.cos(e.chan.a) * 4200, vy: Math.sin(e.chan.a) * 4200, team: e.team, own: e.id, dmg: D(e, T, 380, 2), range: 2200, vis: 15, r: 14, hero: true, pierce: 99, noWall: true, kind: 'spi' }); MP.shots.push([e.id, Math.round(e.x), Math.round(e.y), [Math.round(e.chan.a * 1000)], 15]); sx('boom', e.x, e.y); return b; } }; }, l(e) { e.chanL = e.ab[3] >= 4 ? .6 : 1.2; } },
      ],
      rosie: [
        { c(e, a, tx, ty, P, T) { bullet({ x: e.x, y: e.y, vx: Math.cos(a) * 1600, vy: Math.sin(a) * 1600, team: e.team, own: e.id, range: rngOf(e, 0), vis: 11, r: 15, hero: true, onHit: u => { if (u.kind === 'struct') return false; hurt(u, D(e, T, 80, .6), e, 'spi'); stun(u, T >= 3 ? 1.25 : .55); if (T >= 3) { u.ampT = 3; u.ampK = .2; } const d = dist(u.x, u.y, e.x, e.y), m = Math.max(0, d - e.r - u.r - 14), b = Math.atan2(e.y - u.y, e.x - u.x); if (u.nt !== 'gator') force(u, Math.cos(b) * 1900, Math.sin(b) * 1900, m / 1900); return true; } }); MP.shots.push([e.id, Math.round(e.x), Math.round(e.y), [Math.round(a * 1000)], 11]); } },
        { c(e, a, tx, ty, P, T) { dashHits(e, .42, u => { if (u.kind === 'struct') return; hurt(u, D(e, T, 90, .7), e, 'spi'); stun(u, T >= 3 ? 1.4 : .8); if (T >= 3 && u.kind === 'hero') shield(e, e.shV + 200, 5); const b = a + (angDiff(a, Math.atan2(u.y - e.y, u.x - e.x)) > 0 ? 1.2 : -1.2); force(u, Math.cos(b) * 700, Math.sin(b) * 700, .18); }); }, l(e, a) { dashL(e, a, 520, 1300); } },
        { c(e, a, tx, ty, P, T) { e.resT = 5; e.resK = T >= 3 ? .5 : .35; e.regT = 5; e.regV = (25 + P * .25) * (T >= 2 ? 1.6 : 1); if (T >= 3) { e.slowT = 0; e.root = 0; } ev({ k: 'fx', t: 'shield', id: e.id }); } },
        { c(e, a, tx, ty, P, T) { const p = blinkPt(e.x, e.y, tx, ty), R = T >= 3 ? 375 : 290; e.untargT = .62; later(.62, () => { aoe(p[0], p[1], R, e.team, u => { hurt(u, D(e, T, 200, 1.4), e, 'spi'); stun(u, 1.4); }); boomFx(p[0], p[1], R, '#e08a3a'); if (T >= 3) zone({ ty: 'hex', x: p[0], y: p[1], r: R * .8, t: 4, team: e.team, own: e.id, v: 0, sl: .4 }); }); }, l(e, a, tx, ty) { const p = blinkPt(e.x, e.y, tx, ty); e.zip = null; e.leap = { x0: e.x, y0: e.y, x1: p[0], y1: p[1], t: 0, d: .6 }; } },
      ],
      ash: [
        { c(e, a, tx, ty, P, T) { zone({ ty: 'hex', x: tx, y: ty, r: 200, t: 4, team: e.team, own: e.id, v: D(e, T, 36, .36), sl: T >= 3 ? .55 : .35, curse: T >= 3 }); } },
        { c(e, a, tx, ty, P, T) { for (const s of units) if (s.alive && s.su === 'hound' && s.owner === e.id) delUnit(s); const n = T >= 3 ? 3 : 2, m = T >= 2 ? 1.5 : 1; for (let i = 0; i < n; i++) { const b = e.ang + (i - (n - 1) / 2) * 1.6 + (n === 2 ? 0 : .01), p = blinkPt(e.x, e.y, e.x + Math.cos(b) * 60, e.y + Math.sin(b) * 60); addUnit({ kind: 'sum', su: 'hound', team: e.team, owner: e.id, x: p[0], y: p[1], r: 18, hp: (300 + P) * m, mhp: (300 + P) * m, spd: 370, dmg: (24 + P * .16) * m * spiMul(e), life: 14, cool: 0 }); } ev({ k: 'fx', t: 'poof', x: Math.round(e.x), y: Math.round(e.y) }); } },
        { c(e, a, tx, ty, P, T) { for (const h of heroes) if (h.alive && h.team === e.team && dist(h.x, h.y, e.x, e.y) < 420) { shield(h, (140 + P) * (T >= 2 ? 1.6 : 1), 4); if (T >= 3) { h.hasteT = Math.max(h.hasteT, 4); h.hasteK = Math.max(h.hasteK, .25); } ev({ k: 'fx', t: 'shield', id: h.id }); } fxRing(e.x, e.y, '#e8e0ff', 1); ev({ k: 'fx', t: 'ring', x: Math.round(e.x), y: Math.round(e.y), c: '#e8e0ff', s: 1 }); } },
        { c(e, a, tx, ty, P, T) { const R = T >= 3 ? 470 : 380; zone({ ty: 'seance', x: tx, y: ty, r: R, t: .5, team: e.team, own: e.id, end: z => { aoe(z.x, z.y, R, e.team, u => { const d = dist(u.x, u.y, z.x, z.y), b = Math.atan2(z.y - u.y, z.x - u.x); force(u, Math.cos(b) * d / .25, Math.sin(b) * d / .25, .25); silence(u, T >= 3 ? 4 : 2.5); hurt(u, D(e, T, 150, 1.2), e, 'spi'); }, true); boomFx(z.x, z.y, R, '#a77ad8'); } }); } },
      ],
      sparky: [
        { c(e, a, tx, ty, P, T) { const L = wallClip(e.x, e.y, a, 720); zone({ ty: 'rail', x: e.x + Math.cos(a) * 30, y: e.y + Math.sin(a) * 30, x2: e.x + Math.cos(a) * L, y2: e.y + Math.sin(a) * L, w: 74, t: T >= 3 ? 8 : 5, team: e.team, own: e.id, v: D(e, T, 46, .4), sl: T >= 3 ? .45 : .25 }); } },
        { c(e, a, tx, ty, P, T) { const mine = units.filter(s => s.alive && s.su === 'coil' && s.owner === e.id); if (mine.length >= (T >= 3 ? 2 : 1)) delUnit(mine[0]); const p = blinkPt(e.x, e.y, tx, ty), m = T >= 2 ? 1.5 : 1; addUnit({ kind: 'sum', su: 'coil', team: e.team, owner: e.id, x: p[0], y: p[1], r: 22, hp: (350 + P) * m, mhp: (350 + P) * m, spd: 0, dmg: (28 + P * .22) * m * spiMul(e), life: 14, cool: .3 }); } },
        { c(e, a, tx, ty, P, T) { const d = T >= 3 ? 8 : 5; e.frT = d; e.frK = T >= 2 ? .55 : .4; e.hasteT = d; e.hasteK = .2; ev({ k: 'fx', t: 'shield', id: e.id }); } },
        { c(e, a, tx, ty, P, T) { zone({ ty: 'black', x: tx, y: ty, r: T >= 3 ? 470 : 360, t: T >= 3 ? 7 : 5, team: e.team, own: e.id, v: D(e, T, 40, .4), sl: .4, sil: 1 }); } },
      ],
      neon: [
        { c(e, a, tx, ty, P, T) { bullet({ x: e.x, y: e.y, vx: Math.cos(a) * 1700, vy: Math.sin(a) * 1700, team: e.team, own: e.id, range: 780, vis: 14, r: 13, hero: true, onHit: u => { if (u.kind === 'struct') return false; hurt(u, D(e, T, 50, .5), e, 'spi'); u.ampT = T >= 3 ? 8 : 5; u.ampK = T >= 3 ? .3 : .2; slow(u, .2, 5); u.revealT = T >= 3 ? 8 : 5; return true; } }); MP.shots.push([e.id, Math.round(e.x), Math.round(e.y), [Math.round(a * 1000)], 14]); } },
        { c(e, a, tx, ty, P, T) { e.slowT = 0; if (T >= 2) dashHits(e, .42, u => { if (u.kind !== 'struct') hurt(u, D(e, 0, 70, .5), e, 'spi'); }); if (T >= 3) { shield(e, 120 + P, 3); e.hasteT = Math.max(e.hasteT, 2.4); e.hasteK = Math.max(e.hasteK, .3); ev({ k: 'fx', t: 'shield', id: e.id }); } }, l(e, a) { e.slowT = 0; dashL(e, a, rngOf(e, 1), 1700); } },
        { c(e, a, tx, ty, P, T) { zone({ ty: 'smoke', x: tx, y: ty, r: T >= 2 ? 300 : 230, t: 5, team: e.team, own: e.id, hl: T >= 3 ? 1 : 0 }); } },
        { c(e, a, tx, ty, P, T) { zone({ ty: 'mural', x: e.x, y: e.y, r: T >= 3 ? 525 : 420, t: T >= 3 ? 11 : 7, team: e.team, own: e.id, fr: T >= 2 }); } },
      ],
      zora: [
        { c(e, a, tx, ty, P, T) { const ag = T >= 3 ? [a - .3, a - .15, a, a + .15, a + .3] : [a - .2, a, a + .2]; for (const b of ag) bullet({ x: e.x, y: e.y, vx: Math.cos(b) * 1500, vy: Math.sin(b) * 1500, team: e.team, own: e.id, dmg: D(e, T, 55, .55), range: 820, vis: 13, r: 10, hero: true, kind: 'spi' }); MP.shots.push([e.id, Math.round(e.x), Math.round(e.y), ag.map(v => Math.round(v * 1000)), 13]); } },
        { c(e, a, tx, ty, P, T) { let best = null, bd = 1e9; for (const h of heroes) { if (!targetable(h, e.team) || h.team === 2 || (h.invisT > 0 && h.revealT <= 0)) continue; const d1 = dist(h.x, h.y, e.x, e.y); if (d1 > 780) continue; const d = dist(h.x, h.y, tx, ty); if (d < bd) { bd = d; best = h; } } if (!best) return false; best.curseT = 5; best.burnT = 5; best.burnV = D(e, T, 30, .3); best.burnBy = e.id; if (T >= 3) { slow(best, .35, 3); silence(best, 1.2); } ev({ k: 'fx', t: 'eye', id: best.id }); hurt(best, 1, e, 'spi'); } },
        { c(e, a, tx, ty, P, T) { e.invisT = Math.max(e.invisT, T >= 2 ? 3 : 1.5); if (T >= 3) { aoe(e.x, e.y, 200, e.team, u => hurt(u, D(e, 0, 90, .6), e, 'spi')); boomFx(e.x, e.y, 200, '#3ac9a6'); } ev({ k: 'fx', t: 'poof', x: Math.round(e.x), y: Math.round(e.y) }); }, l(e, a) { const R = rngOf(e, 2); blinkL(e, e.x + Math.cos(a) * R, e.y + Math.sin(a) * R); } },
        { c(e, a, tx, ty, P, T) { let any = 0; for (const h of heroes) if (targetable(h, e.team) && dist(h.x, h.y, e.x, e.y) < 950) { h.fateT = 2; h.fateBy = e.id; h.fateV = D(e, T, 120, 1); if (T >= 3) { slow(h, .4, 2); h.revealT = Math.max(h.revealT, 4); } any++; ev({ k: 'fx', t: 'fate', id: h.id }); } if (!any) return false; } },
      ],
    };
    /* bot hints per ability: dmg / zone / buff / heal / mob / sum / trap */
    const BOTUSE = { vinnie: ['zone', 'mob', 'buff', 'buff'], dot: ['dmg', 'heal', 'mob', 'zone'], hal: ['dmg', 'buff', 'trap', 'dmg'], rosie: ['dmg', 'mob', 'buff', 'zone'], ash: ['zone', 'sum', 'buff', 'zone'], sparky: ['dmg', 'sum', 'buff', 'zone'], neon: ['dmg', 'mob', 'zone', 'buff'], zora: ['dmg', 'dmg', 'mob', 'buff'] };
    function canCast(e, i) { if (!e.alive || e.stun > 0 || e.sil > 0 || e.chan || e.chanL > 0 || e.leap || e.mel || e.cds[i] > 0 || e.ab[i] < 1) return false; return true; }
    /* host side: run an ability. a = aim angle, (tx, ty) = target point */
    function cast(e, i, a, tx, ty) {
      if (!canCast(e, i)) return false;
      const A = e.H.ab[i], AR = rngOf(e, i) || 300; if (A.k === 'point') [tx, ty] = abPt(e, i, tx, ty); else if (A.k === 'dir') { tx = e.x + Math.cos(a) * AR; ty = e.y + Math.sin(a) * AR; }
      const F = AB[e.H.key][i]; e.ang = a; if (e.urn) dropUrn(e);
      const r = F.c(e, a, tx, ty, e.S.pow, e.ab[i] - 1); if (r === false) return false;
      e.cds[i] = cdOf(e, i); e.zip = null;
      if (F.l && !e.remote) F.l(e, a, tx, ty);
      if (e.invisT > 0 && !(e.H.key === 'hal' && i === 1) && !(e.H.key === 'zora' && i === 2)) e.invisT = 0;
      ev({ k: 'fx', t: 'cast', id: e.id, i });
      if (dist(e.x, e.y, cam.x, cam.y) < 1300) sx('ab' + (i === 3 ? 'u' : ''), e.x, e.y);
      return true;
    }
    /* client side: predict the cast (cooldown + own movement), the host does the rest */
    function castLocal(e, i, a, tx, ty) {
      if (!canCast(e, i)) return false; const A = e.H.ab[i];
      const AR = rngOf(e, i) || 300; if (A.k === 'point') [tx, ty] = abPt(e, i, tx, ty); else if (A.k === 'dir') { tx = e.x + Math.cos(a) * AR; ty = e.y + Math.sin(a) * AR; }
      if (e.H.key === 'zora' && i === 1 && !heroes.some(h => h.team !== e.team && h.alive && dist(h.x, h.y, e.x, e.y) < 780)) { toast('No enemy hero in range', '#ffb0a0'); return false; }
      MP.send({ k: 'c', i, a: Math.round(a * 1000), x: Math.round(tx), y: Math.round(ty), ox: Math.round(e.x), oy: Math.round(e.y) });
      e.cds[i] = cdOf(e, i); e.zip = null; e.ang = a;
      const F = AB[e.H.key][i]; if (F.l) F.l(e, a, tx, ty);
      sx('ab' + (i === 3 ? 'u' : ''));
      return true;
    }

    /* ---------- melee: a quick punch, a heavy lunge (hold), and a parry that stuns whoever punches you ---------- */
    const meleeDmg = (e, heavy) => (heavy ? 116 : 63) * (1 + .045 * (e.level - 1)) * (1 + (e.S.ml || 0)) * (gatorOn(e.team) ? 1.2 : 1);
    function meleeTry(e, a, heavy) {
      if (!e.alive || e.melCD > 0 || e.mel || e.stun > 0 || e.chan || e.chanL > 0 || e.leap || e.ultSpin > 0 || e.zip) return false;
      e.melCD = heavy ? 1.15 : .6; e.mel = { t: heavy ? .3 : .09, a, heavy, ph: 0 }; e.ang = a; if (e.urn) dropUrn(e); if (e.invisT > 0 && !CL()) e.invisT = 0;
      ev({ k: 'fx', t: 'mel', id: e.id, h: heavy ? 1 : 0 }); if (e === player || dist(e.x, e.y, cam.x, cam.y) < 1000) sx(heavy ? 'mwind' : 'swing', e.x, e.y);
      return true;
    }
    /* local = we move this hero (the lunge), hit = we are the host (the damage) */
    function melTick(e, dt, local, hit) {
      const m = e.mel; if (!m) return; m.t -= dt; if (m.t > 0) return;
      if (m.heavy && !m.ph) { m.ph = 1; m.t = .17; e.swing = .3; if (local && e.root <= 0 && e.stun <= 0) dashL(e, m.a, 230, 1350); return; }
      e.mel = null; e.swing = .25; if (local && !m.heavy && !e.fm && e.root <= 0 && e.stun <= 0) dashL(e, m.a, 55, 700);
      if (hit) meleeHit(e, m.a, m.heavy);
    }
    function meleeHit(e, a, heavy) {
      if (!e.alive || e.stun > 0) return; const R = heavy ? 150 : 130, half = heavy ? 1.05 : .9, dmg = meleeDmg(e, heavy); let n = 0;
      for (const u of near(e.x, e.y, R + 90, [])) {
        if (!targetable(u, e.team) || u.ride) continue; const d = dist(e.x, e.y, u.x, u.y) - u.r; if (d > R) continue; if (d > 24 && Math.abs(angDiff(a, Math.atan2(u.y - e.y, u.x - e.x))) > half) continue;
        if (u.kind === 'hero' && u.parryT > 0) { u.parryT = 0; u.parryCD = .8; stun(e, 2.4); fxRing(u.x, u.y, '#ffffff', .7); ev({ k: 'fx', t: 'ring', x: Math.round(u.x), y: Math.round(u.y), c: '#ffffff', s: .7 }); for (const [w, s, c] of [[u, 'PARRIED!', '#ffffff'], [e, 'YOU GOT PARRIED', '#ff8a7a']]) { if (w === player) { bigMsg = { t: 1.6, s, c }; sx('parry'); } else if (w.remote) MP.to(w.pid, { k: 'msg', s, c }); } return; }
        hurt(u, dmg * (u.kind === 'struct' ? .6 : 1), e, 'gun', { melee: true }); n++;
        if (u.alive && u.kind !== 'struct') { if (e.S.mslow) slow(u, .3, 1.6); if (heavy) force(u, Math.cos(a) * 520, Math.sin(a) * 520, .14); }
      }
      for (let i = 0; i < PHONES.length; i++) { const q = PHONES[i]; if (q.hp <= 0 || dist(e.x, e.y, q.x, q.y) > R + 24) continue; brkHit(i, q.ty === 'slot' ? 1 : dmg, e); n++; }
      if (rejuv && rejuv.t <= 0 && dist(e.x, e.y, rejuv.x, rejuv.y) < R + 70) { claimRejuv(e.team); n++; }
      if (n) { const hx = Math.round(e.x + Math.cos(a) * 60), hy = Math.round(e.y + Math.sin(a) * 60); burst(hx, hy, 7, '#ffffff', 170, .25, 3); ev({ k: 'fx', t: 'hit', x: hx, y: hy }); if (e === player) { shake = Math.max(shake, heavy ? 7 : 4); sx('punch'); } else if (dist(e.x, e.y, cam.x, cam.y) < 900) sx('punch', e.x, e.y); }
    }
    function parryTry(e) { if (!e.alive || e.parryCD > 0 || e.stun > 0) return false; e.parryT = .65; e.parryCD = 4.5; e.pryFx = .65; ev({ k: 'fx', t: 'pry', id: e.id }); if (e === player) sx('parry'); return true; }

    /* ---------- active items (host runs c, the owner runs l) ---------- */
    const ACT = {
      adren: { c(e) { e.frT = Math.max(e.frT, 6); e.frK = Math.max(e.frK, .3); e.hasteT = Math.max(e.hasteT, 6); e.hasteK = Math.max(e.hasteK, .2); } },
      kero: { c(e, a, tx, ty) { const d = Math.max(60, Math.min(600, dist(e.x, e.y, tx, ty))); bullet({ x: e.x, y: e.y, vx: Math.cos(a) * 950, vy: Math.sin(a) * 950, team: e.team, own: e.id, range: d, vis: 12, ghost: 1, noWall: true, life: 3, onEnd: b => zone({ ty: 'fire', x: b.x, y: b.y, r: 140, t: 4, team: e.team, own: e.id, v: (38 + e.S.pow * .3) * spiMul(e), amp: .15 }) }); MP.shots.push([e.id, Math.round(e.x), Math.round(e.y), [Math.round(a * 1000)], 12, Math.round(d)]); } },
      salts: { c(e) { e.regT = Math.max(e.regT, 6); e.regV = Math.max(e.regV || 0, e.mhp * .05); } },
      flask: { c(e) { shield(e, 250 + e.level * 12, 5); e.slowT = 0; e.root = 0; } },
      riot: { c(e) { e.riotT = 3.5; } },
      cold: { c(e) { aoe(e.x, e.y, 300, e.team, u => { hurt(u, (70 + e.S.pow * .6) * spiMul(e), e, 'spi'); slow(u, .4, 3); }); fxRing(e.x, e.y, '#bfe8ff', 1.1); ev({ k: 'fx', t: 'ring', x: Math.round(e.x), y: Math.round(e.y), c: '#bfe8ff', s: 1.1 }); } },
      trap: { c(e) { ev({ k: 'fx', t: 'poof', x: Math.round(e.x), y: Math.round(e.y) }); }, l(e, a) { blinkL(e, e.x + Math.cos(a) * 420, e.y + Math.sin(a) * 420); } },
      black: { c(e, a, tx, ty) { let best = null, bd = 300; for (const h of heroes) { if (!targetable(h, e.team) || (h.invisT > 0 && h.revealT <= 0) || dist(h.x, h.y, e.x, e.y) > 760) continue; const d = dist(h.x, h.y, tx, ty); if (d < bd) { bd = d; best = h; } } if (!best) return false; best.revealT = Math.max(best.revealT, 2); ev({ k: 'fx', t: 'eye', id: best.id }); later(1.3, () => { if (!best.alive) return; stun(best, 1.4); hurt(best, (60 + e.S.pow * .4) * spiMul(e), e, 'spi'); boomFx(best.x, best.y, 90, '#f4ead0'); }); } },
      curtain: { c(e) { for (let i = 0; i < 4; i++) e.cds[i] = 0; fxRing(e.x, e.y, '#ffe9a6', 1.2); ev({ k: 'fx', t: 'ring', x: Math.round(e.x), y: Math.round(e.y), c: '#ffe9a6', s: 1.2 }); } },
    };
    const actives = e => e.items.filter(id => IBY[id] && IBY[id].act).slice(0, 4);
    function useItem(e, id, a, tx, ty) {
      const it = IBY[id]; if (!it || !it.act || !e.items.includes(id) || !e.alive || e.stun > 0 || (e.act[id] || 0) > 0) return false;
      const r = ACT[id].c(e, a, tx, ty); if (r === false) return false;
      e.act[id] = it.act.cd; if (ACT[id].l && !e.remote) ACT[id].l(e, a, tx, ty); ev({ k: 'fx', t: 'shield', id: e.id }); if (e === player || dist(e.x, e.y, cam.x, cam.y) < 1000) sx('ab', e.x, e.y);
      return true;
    }
    /* ---------- ziplines ---------- */
    /* how far along a lane a team's zipline runs: up to its furthest goon (or its furthest standing tower if the goons are gone) */
    const ZL = { t: -1, v: [[0, 0, 0], [0, 0, 0]] };
    function zipLimit(team, li) {
      if (ZL.t !== time) { ZL.t = time; for (let t = 0; t < 2; t++) for (let l = 0; l < 3; l++) { const L = LANES[l], dir = t ? -1 : 1; let best = t ? L.total : 0;
        for (const s of STRUCTS) if (s.alive && s.team === t && s.lane === l) { const p = laneProj(L, s.x, s.y)[0]; if (dir > 0 ? p > best : p < best) best = p; }
        for (const u of units) { if (!u.alive || u.kind !== 'goon' || u.team !== t || u.ride) continue; const [p, d] = laneProj(L, u.x, u.y); if (d < 320 && (dir > 0 ? p > best : p < best)) best = p; }
        ZL.v[t][l] = best + dir * 120; } }
      return ZL.v[team][li];
    }
    const pastFront = (e, li, s, dir) => { if (e.team > 1 || dir !== (e.team ? -1 : 1)) return false; const lim = zipLimit(e.team, li); return dir > 0 ? s >= lim : s <= lim; };
    function zipBlocked(e, li, s, dir) { if (pastFront(e, li, s, dir)) return 'front'; const p = laneAt(LANES[li], s + dir * 240); for (const st of STRUCTS) if (st.alive && st.team !== e.team && STYPE[st.st].range && dist(p[0], p[1], st.x, st.y) < STYPE[st.st].range * .8) return true; return false; }
    /* the spawn deck: from it you zip straight into a lane (pick it by moving / aiming west, north or east, bots take their own) */
    const DECK_R = 300, onDeck = e => e.team < 2 && dist(e.x, e.y, SPAWN[e.team][0], SPAWN[e.team][1]) < DECK_R;
    const laneStart = (team, li) => team ? LANES[li].total - 40 : 40;
    function deckLane(e, mx, my) { if (e.isBot) return e.lane; const a = Math.hypot(mx, my) > .3 ? Math.atan2(my, mx) : e.ang, dx = Math.cos(a); return dx < -.38 ? 0 : dx > .38 ? 2 : 1; }
    function nearZip(e, mx, my) { if (onDeck(e)) { const li = deckLane(e, mx || 0, my || 0); return { L: li, s: laneStart(e.team, li), deck: true }; } let best = -1, bd = 140, bs = 0; LANES.forEach((L, li) => { const [s, d] = laneProj(L, e.x, e.y); if (d < bd) { bd = d; best = li; bs = s; } }); return best < 0 ? null : { L: best, s: bs }; }
    function zipToggle(e, mx, my) {
      if (!e.alive) return false; if (e.zip) { e.zip = null; sx('zipoff'); return true; }
      if (e.stun > 0 || e.root > 0 || e.chan || e.leap) return false;
      if (e.urn || (CL() && urn.st === 2 && urn.car === e.id)) { if (e === player) toast('You can\'t ride the zipline with the urn', '#ffb0a0'); return false; }
      const z = nearZip(e, mx, my); if (!z) { if (e === player) toast('Get closer to a zipline (the cable over the lane)', '#ffe9a6'); return false; }
      const L = LANES[z.L], p = laneAt(L, z.s); let dir = e.team ? -1 : 1;
      if (Math.hypot(mx, my) > .3 && !z.deck) dir = Math.cos(angDiff(p[2], Math.atan2(my, mx))) >= 0 ? 1 : -1;
      if (z.deck && e === player) toast('Riding to ' + LANES[z.L].name, LANES[z.L].col);
      const zb = zipBlocked(e, z.L, z.s, dir); if (zb) { if (e === player) toast(zb === 'front' ? 'Your goons don\'t hold the lane past here' : 'Enemy defenses ahead, the zipline is cut', '#ffb0a0'); return false; }
      e.zip = { L: z.L, s: z.s, dir }; e.fm = null; if (e === player) sx('zip'); return true;
    }
    function zipMove(e, dt) {
      const z = e.zip, L = LANES[z.L], sp = 980 * (1 + (e.S.ms || 0)) * (gatorOn(e.team) ? 1.1 : 1);
      if (!z.on) { /* first glide along the spawn-deck cable (or onto the cable from where you stand) */ const p = laneAt(L, z.s), dx = p[0] - e.x, dy = p[1] - e.y, d = Math.hypot(dx, dy); if (d > 50) { const m = Math.min(d, sp * 1.25 * dt); e.vx = dx / d * sp; e.vy = dy / d * sp; e.x += dx / d * m; e.y += dy / d * m; return; } z.on = 1; }
      z.s += z.dir * sp * dt;
      if (z.s <= 0 || z.s >= L.total) { z.s = clamp(z.s, 0, L.total); e.zip = null; }
      else { const zb = zipBlocked(e, z.L, z.s, z.dir); if (zb) { e.zip = null; if (e === player) toast(zb === 'front' ? 'End of the line: your goons are fighting here' : 'Enemy defenses ahead', '#ffb0a0'); } }
      const p = laneAt(L, z.s); e.vx = (p[0] - e.x) / Math.max(dt, 1e-3); e.vy = (p[1] - e.y) / Math.max(dt, 1e-3); e.x = p[0]; e.y = p[1];
      if (!e.zip) collide(e);
    }
    function dashTry(e, mx, my) {
      if (!e.alive || e.stam < 1 || e.stun > 0 || e.root > 0 || e.chan || e.chanL > 0 || e.leap || e.fm) return false;
      const a = Math.hypot(mx, my) > .2 ? Math.atan2(my, mx) : e.ang; e.stam -= 1; e.zip = null; e.fm = { vx: Math.cos(a) * 1250, vy: Math.sin(a) * 1250, t: .2 }; burst(e.x, e.y, 8, 'rgba(230,220,200,.8)', 120, .35, 4); if (e === player) sx('dash'); return true;
    }
    /* movement for heroes whose position we own (ours, bots, and the host's own) */
    function moveHero(e, mx, my, dt) {
      if (e.leap) { const L = e.leap; L.t += dt; const k = clamp(L.t / L.d, 0, 1); e.x = lerp(L.x0, L.x1, k); e.y = lerp(L.y0, L.y1, k); e.z = Math.sin(k * Math.PI) * 80; if (k >= 1) { e.leap = null; e.z = 0; collide(e); shake = Math.max(shake, e === player ? 10 : 0); } e.vx = e.vy = 0; return; }
      if (e.fm) { const f = e.fm, t = Math.min(dt, f.t); moveU(e, f.vx, f.vy, t); e.vx = f.vx; e.vy = f.vy; f.t -= dt; if (f.t <= 0) e.fm = null; return; }
      if (e.zip) { zipMove(e, dt); return; }
      if (e.stun > 0 || e.root > 0 || e.chan || e.chanL > 0) { e.vx = e.vy = 0; return; }
      const sp = CL() && e === player && e.spdNet ? e.spdNet : speedOf(e), l = Math.hypot(mx, my); if (l > 1) { mx /= l; my /= l; }
      const tvx = mx * sp, tvy = my * sp, k = Math.min(1, dt * 14); e.vx += (tvx - e.vx) * k; e.vy += (tvy - e.vy) * k;
      if (Math.abs(e.vx) + Math.abs(e.vy) > 1) moveU(e, e.vx, e.vy, dt);
    }

    /* ---------- shop ---------- */
    const atShop = e => !e.alive || BASE_IN(e.team, e.x, e.y) || STANDS.some(s => dist(s[0], s[1], e.x, e.y) < 260);
    const priceOf = (e, it) => it.cost - (it.from && e.items.includes(it.from) ? IBY[it.from].cost : 0);
    function canBuy(e, it) { return e.souls >= priceOf(e, it) && (e.items.length < slotsOf(e) || (it.from && e.items.includes(it.from))) && !e.items.includes(it.id) && atShop(e); }
    function buy(e, id) { const it = IBY[id]; if (!it || !canBuy(e, it)) return false; e.souls -= priceOf(e, it); if (it.from) { const k = e.items.indexOf(it.from); if (k >= 0) e.items.splice(k, 1); } e.items.push(id); calc(e); if (e === player) sx('buy'); return true; }
    function sell(e, id) { const k = e.items.indexOf(id); if (k < 0 || !atShop(e)) return false; e.items.splice(k, 1); e.souls += Math.round(IBY[id].cost * .5); calc(e); return true; }

    /* ---------- per-hero upkeep (host) ---------- */
    function heroTimers(e, dt) {
      if (e.cds) { const k = PU(e, 1) ? 1.3 : 1; for (let i = 0; i < 4; i++) if (e.cds[i] > 0) e.cds[i] = Math.max(0, e.cds[i] - dt * k); for (const id in e.act) if (e.act[id] > 0) e.act[id] = Math.max(0, e.act[id] - dt); }
      for (const k of ['stun', 'root', 'sil', 'slowT', 'invisT', 'hasteT', 'ampT', 'hexT', 'curseT', 'frT', 'resT', 'regT', 'untargT', 'revealT', 'angelCD', 'muralT', 'chanL', 'hitT', 'flash', 'puT', 'parryT', 'parryCD', 'melCD', 'tpCD', 'riotT', 'pryFx', 'windFx']) if (e[k] > 0) e[k] = Math.max(0, e[k] - dt);
      if (e.shT > 0) { e.shT -= dt; if (e.shT <= 0) e.shV = 0; }
      if (e.slowT <= 0) e.slowK = 0; if (e.hasteT <= 0) e.hasteK = 0; if (e.frT <= 0) e.frK = 0; if (e.regT <= 0) e.regV = 0;
      if (e.kind === 'hero') { if (e.cool > 0) e.cool -= dt; if (e.reload > 0) { e.reload -= dt; if (e.reload <= 0) { e.reload = 0; e.ammo = e.S.mag; } } if (e.stam < e.S.dashes) e.stam = Math.min(e.S.dashes, e.stam + dt / 4.5 * (PU(e, 3) ? 2.5 : 1)); if (e.bloom > 0) e.bloom = Math.max(0, e.bloom - dt * .1); if (e.swing > 0) e.swing -= dt; }
    }
    function heroHost(e, dt) {
      if (!e.alive) { e.rsp -= dt; if (e.rsp <= 0) respawn(e); return; }
      if (e.burnT > 0) { e.burnT -= dt; e.burnAcc = (e.burnAcc || 0) + e.burnV * dt; if (e.burnAcc > 12 || e.burnT <= 0) { hurt(e, e.burnAcc, UBY.get(e.burnBy) || null, 'spi'); e.burnAcc = 0; } }
      if (!e.alive) return;
      if (e.fateT > 0) { e.fateT -= dt; if (e.fateT <= 0) { hurt(e, e.fateV + .3 * (e.mhp - e.hp), UBY.get(e.fateBy) || null, 'spi'); boomFx(e.x, e.y, 90, '#3ac9a6'); } }
      if (!e.alive) return;
      let reg = e.S.reg + (e.regT > 0 ? e.regV : 0); if (time - e.lastHurt > 7) reg += e.mhp * .015; if (PU(e, 2)) reg += e.mhp * .02;
      melTick(e, dt, !e.remote, true);
      if (BASE_IN(e.team, e.x, e.y) && time - e.lastHurt > 3) { reg += e.mhp * .14; if (e.reload <= 0) e.ammo = e.S.mag; }
      if (e.hp < e.mhp) e.hp = Math.min(e.mhp, e.hp + reg * dt);
      e.passive = (e.passive || 0) + dt * (3 + matchT / 300); if (e.passive >= 10) { give(e, e.passive); e.passive = 0; }
      if (e.chan) { e.chan.t -= dt; if (e.chan.t <= 0) { const f = e.chan.fn; f(); e.chan = null; } }
      if (e.ultSpin > 0) { e.ultSpin -= dt; e.spinT -= dt; while (e.spinT <= 0 && e.ultSpin > 0) { e.spinT += 1 / 26; e.spinA += .53; const a = e.spinA; bullet({ x: e.x + Math.cos(a) * 30, y: e.y + Math.sin(a) * 30, vx: Math.cos(a) * 1600, vy: Math.sin(a) * 1600, team: e.team, own: e.id, dmg: (12 + e.S.pow * .09) * spinK(e) * spiMul(e), range: 650, vis: 0, hero: true, col: e.H.col }); MP.shots.push([e.id, Math.round(e.x), Math.round(e.y), [Math.round(a * 1000)], 0]); } }
      if (e.dashHit && e.dashT > 0) { e.dashT -= dt; for (const u of near(e.x, e.y, e.r + 40, [])) { if (!targetable(u, e.team) || e.dashSet.has(u.id) || dist(u.x, u.y, e.x, e.y) > u.r + e.r + 12) continue; e.dashSet.add(u.id); if (e.dashHit) e.dashHit(u); else break; } if (e.dashT <= 0) e.dashHit = null; }
    }
    function respawn(e) { const sp = SPAWN[e.team]; e.alive = true; e.hp = e.mhp; e.shV = 0; e.stun = e.root = e.sil = e.slowT = e.burnT = e.fateT = e.curseT = 0; e.ammo = e.S.mag; e.reload = 0; e.stam = e.S.dashes; e.zip = null; e.fm = null; e.leap = null; e.mel = null; e.urn = false; tele(e, sp[0] + rand(-90, 90), sp[1] + rand(-20, 20)); e.untargT = 1.5; if (e === player) { bigMsg = { t: 2, s: 'BACK IN THE FIGHT', c: '#fff' }; } if (e.remote) MP.to(e.pid, { k: 'rs' }); e.bmode = null; }

    /* ---------- bots ---------- */
    const AIM_ERR = [.17, .09, .045], REACT = [.55, .32, .18];
    function frontline(team, li) {
      const L = LANES[li], dir = team ? -1 : 1; let best = null;
      for (const u of units) if (u.alive && u.kind === 'goon' && !u.ride && u.team === team && u.lane === li) { if (best == null || (dir > 0 ? u.s > best : u.s < best)) best = u.s; }
      let tower = team ? L.total : 0; for (const s of STRUCTS) if (s.alive && s.team === team && s.lane === li) { const p = laneProj(L, s.x, s.y)[0]; if (dir > 0 ? p > tower : p < tower) tower = p; }
      if (best == null) return tower; return dir > 0 ? Math.max(best, tower - 200) : Math.min(best, tower + 200);
    }
    function towerDanger(e, x, y) { for (const s of STRUCTS) { if (!s.alive || s.team === e.team || !STYPE[s.st].range) continue; const R = STYPE[s.st].range + 60; if (dist(x, y, s.x, s.y) > R) continue; if (s.hp < s.mhp * .2 && !s.inv) continue; let tank = 0; for (const u of near(s.x, s.y, R, [])) if (u.kind === 'goon' && u.team === e.team) tank++; if (tank < 2) return s; } return null; }
    const owns = (e, id) => e.items.includes(id) || ITEMS.some(o => o.from === id && owns(e, o.id));
    function botShop(e) { if (!atShop(e)) return; const B = BUILD[e.H.role] || BUILD.Brawler; for (const id of B) { if (owns(e, id)) continue; const it = IBY[id]; if (canBuy(e, it)) buy(e, id); break; } }
    function botItems(e, foe, fighting) { for (const id of actives(e)) { if ((e.act[id] || 0) > 0) continue; const hp = e.hp / e.mhp, fd = foe ? dist(foe.x, foe.y, e.x, e.y) : 1e9, a = foe ? Math.atan2(foe.y - e.y, foe.x - e.x) : e.ang, hero = !!foe && foe.kind === 'hero';
      const go = id === 'salts' ? hp < .55 : id === 'flask' ? hp < .5 && fighting : id === 'riot' ? hp < .5 && fighting : id === 'adren' ? fighting && fd < 700 : id === 'cold' ? fd < 260 : id === 'kero' ? fighting && fd < 560 : id === 'black' ? hero && fd < 650 : id === 'curtain' ? fighting && e.cds[3] > 20 : id === 'trap' ? e.bmode === 'retreat' && hp < .4 : false;
      if (go) { useItem(e, id, id === 'trap' ? Math.atan2(SPAWN[e.team][1] - e.y, SPAWN[e.team][0] - e.x) : a, foe ? foe.x : e.x, foe ? foe.y : e.y); return; } } }
    function botAim(e, t) { const d = dist(e.x, e.y, t.x, t.y), sp = e.H.gun.speed, lead = d / sp; const tx = t.x + (t.vx || 0) * lead * .8, ty = t.y + (t.vy || 0) * lead * .8; e.aimErr = (e.aimErr || 0) * .9 + rand(-1, 1) * AIM_ERR[DIFF] * .5; return Math.atan2(ty - e.y, tx - e.x) + e.aimErr; }
    function botCast(e, foe, fighting) {
      const U = BOTUSE[e.H.key];
      for (let i = 3; i >= 0; i--) {
        if (!canCast(e, i) || Math.random() > (DIFF === 2 ? .5 : DIFF ? .25 : .1)) continue; const A = e.H.ab[i], kind = U[i], R = (A.range || 400) * .9;
        if (kind === 'heal') { if (heroes.some(h => h.alive && h.team === e.team && h.hp < h.mhp * .6 && dist(h.x, h.y, e.x, e.y) < 330)) { cast(e, i, e.ang, e.x, e.y); return; } continue; }
        if (kind === 'buff') { if ((fighting && foe && dist(foe.x, foe.y, e.x, e.y) < (i === 3 ? 520 : 700)) || (e.H.key === 'rosie' && e.hp < e.mhp * .5)) { cast(e, i, foe ? Math.atan2(foe.y - e.y, foe.x - e.x) : e.ang, e.x, e.y); return; } continue; }
        if (kind === 'sum') { if (fighting || (foe && foe.kind !== 'hero')) { const tx = foe ? lerp(e.x, foe.x, .5) : e.x, ty = foe ? lerp(e.y, foe.y, .5) : e.y; cast(e, i, e.ang, tx, ty); return; } continue; }
        if (!foe) continue;
        const d = dist(foe.x, foe.y, e.x, e.y); if (foe.kind !== 'hero' && kind !== 'zone') continue; if (i === 3 && foe.kind !== 'hero') continue;
        if (kind === 'mob') { if (e.bmode === 'retreat' && i !== 0) { const sp = SPAWN[e.team], a = Math.atan2(sp[1] - e.y, sp[0] - e.x); cast(e, i, a, e.x + Math.cos(a) * 600, e.y + Math.sin(a) * 600); return; } if (d < R && e.hp > e.mhp * .45) { cast(e, i, Math.atan2(foe.y - e.y, foe.x - e.x), foe.x, foe.y); return; } continue; }
        if (kind === 'zone' && foe.kind !== 'hero') { let n = 0; for (const u of near(foe.x, foe.y, 200, [])) if (u.kind === 'goon' && u.team !== e.team) n++; if (n < 3 || i === 3) continue; }
        if (d < R && los(e.x, e.y, foe.x, foe.y)) { const a = botAim(e, foe); cast(e, i, a, foe.x + (foe.vx || 0) * .35, foe.y + (foe.vy || 0) * .35); return; }
      }
    }
    function botThink(e, dt) {
      e.laneT = (e.laneT || 20 + Math.random() * 20) - dt;
      if (e.laneT <= 0) { e.laneT = 30; const open = [0, 1, 2].filter(li => STRUCTS.some(s => s.team !== e.team && s.st === 'gate' && s.lane === li && !s.alive)); if (open.length && Math.random() < .5) e.lane = pick(open); else if (matchT > 600 && Math.random() < .25) { const weak = [0, 1, 2].map(li => STRUCTS.filter(s => s.team !== e.team && s.lane === li && s.alive).length); const m = Math.min(...weak); e.lane = weak.indexOf(m); } }
      e.bt -= dt; const L = LANES[e.lane], dir = e.team ? -1 : 1;
      if (e.bt <= 0) {
        e.bt = REACT[DIFF] * rand(.7, 1.3);
        const hpR = e.hp / e.mhp;
        if (e.bmode === 'retreat') { if (BASE_IN(e.team, e.x, e.y) && hpR > .95) e.bmode = null; }
        else if (hpR < (DIFF === 2 ? .28 : .34) && !BASE_IN(e.team, e.x, e.y)) { e.bmode = 'retreat'; e.zip = null; }
        if (e.souls > 500 && !e.bmode && hpR < .6 && e.souls > 1250 && !BASE_IN(e.team, e.x, e.y)) e.bmode = 'retreat';
        botShop(e); botUp(e);
        if (!e.orbT) for (const o of orbs) { if (o.seen.has(e.id)) continue; o.seen.add(e.id); if (dist(o.x, o.y, e.x, e.y) < e.H.gun.range * .8 && Math.random() < [.12, .35, .6][DIFF] && los(e.x, e.y, o.x, o.y)) { e.orbT = o.id; break; } }
        /* pick a target */
        let foe = null, fd = 1e9, gt = null, gd = 1e9;
        for (const u of near(e.x, e.y, 900, [])) {
          if (!targetable(u, e.team) || (u.invisT > 0 && u.revealT <= 0 && dist(u.x, u.y, e.x, e.y) > 160)) continue; const d = dist(u.x, u.y, e.x, e.y);
          if (u.kind === 'hero') { if (d < fd && los(e.x, e.y, u.x, u.y)) { fd = d; foe = u; } }
          else if (u.kind === 'struct') { if (!u.inv && d < e.H.gun.range + u.r && !towerDanger(e, e.x, e.y)) { const w = d + 150; if (w < gd) { gd = w; gt = u; } } }
          else if (u.team !== 2 || (e.bmode === 'camp' && u.camp === e.campI) || (u.aggro === e.id)) { const w = d * (.5 + u.hp / u.mhp); if (w < gd && los(e.x, e.y, u.x, u.y)) { gd = w; gt = u; } }
        }
        e.foe = foe ? foe.id : 0; e.gt = gt ? gt.id : 0;
        /* jungling when the lane is quiet */
        if (!e.bmode && !foe && !gt && hpR > .65 && e.level >= 2 && Math.random() < .3) { let bi = -1, bd = 1300; CAMPS.forEach((cp, ci) => { if (!cp.alive) return; const d = dist(cp.x, cp.y, e.x, e.y); if (d < bd && (cp.y > WH / 2) === (e.team === 0) ) { bd = d; bi = ci; } }); if (bi >= 0) { e.bmode = 'camp'; e.campI = bi; } }
        if (e.bmode === 'camp' && (!CAMPS[e.campI].alive || hpR < .45 || foe)) e.bmode = null;
        /* go for the gator as a team after the first few minutes */
        if (!e.bmode && gatorU && gatorU.alive && e.gatorPlan > time) e.bmode = 'gator';
        if (e.bmode === 'gator' && (!gatorU || !gatorU.alive || hpR < .4 || e.gatorPlan < time)) e.bmode = null;
      }
      const foe = e.foe ? UBY.get(e.foe) : null, gt = e.gt ? UBY.get(e.gt) : null;
      let goalX, goalY, mx = 0, my = 0, aimT = null, wantFire = false;
      const fighting = foe && foe.alive && dist(foe.x, foe.y, e.x, e.y) < 820 && e.bmode !== 'retreat';
      if (e.bmode === 'retreat') { goalX = SPAWN[e.team][0]; goalY = SPAWN[e.team][1] - dir * 150; if (foe && foe.alive && dist(foe.x, foe.y, e.x, e.y) < e.H.gun.range) { aimT = foe; wantFire = true; } }
      else if (fighting) {
        const d = dist(foe.x, foe.y, e.x, e.y), want = Math.min(e.H.gun.range * .62, 520), a = Math.atan2(foe.y - e.y, foe.x - e.x);
        const st = Math.sin(time * 1.7 + e.id) * .9; goalX = e.x + Math.cos(a) * (d - want) + Math.cos(a + Math.PI / 2) * st * 140; goalY = e.y + Math.sin(a) * (d - want) + Math.sin(a + Math.PI / 2) * st * 140;
        aimT = foe; wantFire = d < e.H.gun.range * .95;
        const td = towerDanger(e, goalX, goalY); if (td) { const b = Math.atan2(e.y - td.y, e.x - td.x); goalX = e.x + Math.cos(b) * 200; goalY = e.y + Math.sin(b) * 200; }
      } else if (e.bmode === 'camp') { const cp = CAMPS[e.campI]; goalX = cp.x; goalY = cp.y; if (gt && gt.alive) { aimT = gt; wantFire = dist(gt.x, gt.y, e.x, e.y) < e.H.gun.range; } }
      else if (e.bmode === 'gator') { goalX = PIT[0] - 60; goalY = PIT[1] + (e.team ? -140 : 140); const g = gatorU; if (g && g.alive && dist(g.x, g.y, e.x, e.y) < 900) { aimT = g; wantFire = true; } }
      else {
        const s = frontline(e.team, e.lane) - dir * 220, p = laneAt(L, s), pa = p[2] + Math.PI / 2;
        goalX = p[0] + Math.cos(pa) * e.side * 120; goalY = p[1] + Math.sin(pa) * e.side * 120;
        if (gt && gt.alive) { aimT = gt; wantFire = dist(gt.x, gt.y, e.x, e.y) < e.H.gun.range; const d = dist(gt.x, gt.y, e.x, e.y); if (d > e.H.gun.range * .8) { goalX = gt.x; goalY = gt.y; } }
        const td = towerDanger(e, goalX, goalY); if (td) { const b = Math.atan2(goalY - td.y, goalX - td.x), R = STYPE[td.st].range + 90; goalX = td.x + Math.cos(b) * R; goalY = td.y + Math.sin(b) * R; }
      }
      /* the gator's heart, the soul urn, soul orbs */
      if (e.urn && e.bmode !== 'urn') dropUrn(e);
      if (rejuv && e.bmode !== 'retreat' && dist(e.x, e.y, rejuv.x, rejuv.y) < 1300) { goalX = rejuv.x; goalY = rejuv.y + (e.team ? -70 : 70); if (rejuv.t <= 0 && dist(e.x, e.y, rejuv.x, rejuv.y) < 150) meleeTry(e, Math.atan2(rejuv.y - e.y, rejuv.x - e.x), false); }
      else if (e.bmode === 'urn') { if (urn.st === 1) { goalX = urn.x; goalY = urn.y; } else if (urn.st === 2 && urn.car === e.id) { const g = urnGoal(); goalX = g[0]; goalY = g[1]; aimT = null; wantFire = false; } else e.bmode = null; }
      if (!aimT && e.orbT) { const o = orbs.find(q => q.id === e.orbT); if (o && o.alive) { aimT = o; wantFire = true; } else e.orbT = 0; }
      /* zipline for long trips */
      const far = dist(goalX, goalY, e.x, e.y);
      if (e.zip) { const pp = laneAt(LANES[e.zip.L], e.zip.s); if (dist(pp[0], pp[1], goalX, goalY) < 500 || fighting || (e.zip.dir === dir && e.bmode === 'retreat')) e.zip = null; }
      else if (far > 900 && !fighting && e.stun <= 0 && onDeck(e) && e.bmode !== 'retreat') { zipToggle(e, 0, 0); }
      else if (far > 1700 && !fighting && e.stun <= 0) { const z = nearZip(e); if (z && !z.deck) { const zl = LANES[z.L], gs = laneProj(zl, goalX, goalY); if (gs[1] < 700 && Math.abs(gs[0] - z.s) > 1200) { const zd = gs[0] > z.s ? 1 : -1; if (!zipBlocked(e, z.L, z.s, zd)) e.zip = { L: z.L, s: z.s, dir: zd }; } } }
      if (!e.zip && far > 30) { const pd = pathDir(e.x, e.y, goalX, goalY); mx = pd[0]; my = pd[1]; if (far < 90) { mx *= far / 90; my *= far / 90; } }
      if (aimT && aimT.alive) { const a = botAim(e, aimT); e.ang += angDiff(e.ang, a) * Math.min(1, dt * (8 + DIFF * 6)); if (wantFire && Math.abs(angDiff(e.ang, a)) < .25 && los(e.x, e.y, aimT.x, aimT.y)) tryFire(e, e.ang); }
      else if (Math.hypot(mx, my) > .2) e.ang += angDiff(e.ang, Math.atan2(my, mx)) * Math.min(1, dt * 6);
      if (e.ammo < e.S.mag * .3 && !aimT) startReload(e);
      if (fighting || (gt && gt.alive)) botCast(e, fighting ? foe : gt, fighting);
      if (Math.random() < dt * 2) botItems(e, fighting ? foe : null, fighting);
      { /* punches: last-hit goons, heavy on stunned heroes, sometimes parry a heavy that is coming */
        const tt = fighting ? foe : (gt && gt.alive ? gt : null);
        if (tt && e.melCD <= 0 && !e.mel && !e.urn) { const d = dist(tt.x, tt.y, e.x, e.y) - tt.r, a = Math.atan2(tt.y - e.y, tt.x - e.x);
          if (tt.kind === 'goon' && d < 105 && tt.hp < meleeDmg(e, false) && DIFF > 0) meleeTry(e, a, false);
          else if (tt.kind === 'hero' && tt.stun > .5 && d < 290 && DIFF > 0) meleeTry(e, a, true);
          else if (tt.kind === 'hero' && d < 95 && Math.random() < dt * (.6 + DIFF * .7)) meleeTry(e, a, Math.random() < .3); }
        if (foe && foe.alive && foe.mel && foe.mel.heavy && !foe.mel.bs && dist(foe.x, foe.y, e.x, e.y) < 330) { foe.mel.bs = 1; if (Math.random() < [.05, .3, .6][DIFF]) parryTry(e); } }
      if (fighting && e.stam >= 1 && e.hp < e.mhp * .5 && Math.random() < dt * (DIFF + .5) * .6) dashTry(e, Math.cos(e.ang + Math.PI / 2), Math.sin(e.ang + Math.PI / 2));
      moveHero(e, mx, my, dt);
    }

    /* ---------- effects (cosmetic, everyone) ---------- */
    const burst = (x, y, n, col, sp = 160, life = .5, size = 3) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = (.3 + Math.random() * .7) * sp; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: (.5 + Math.random() * .5) * life, max: life, col, size: (.6 + Math.random() * .6) * size }); } if (parts.length > 900) parts.splice(0, parts.length - 900); };
    const fxRing = (x, y, col, s = 1) => parts.push({ x, y, r: 10, ring: true, life: .5 * s, max: .5 * s, col, grow: 520 * s });
    const zap = (x0, y0, x1, y1) => parts.push({ zap: [x0, y0, x1, y1], life: .14, max: .14, col: '#cfe8ff', x: x0, y: y0 });
    const fxCone = (x, y, a, r, h, col) => parts.push({ cone: [a, r, h], x, y, life: .35, max: .35, col });
    const boomFx = (x, y, r, col) => { fxRing(x, y, col, r / 300); burst(x, y, 30, col, r * 1.3, .7, 6); burst(x, y, 12, '#fff', r, .4, 4); if (player && dist(player.x, player.y, x, y) < 900) shake = Math.max(shake, 9); sx('boom', x, y); if (!CL()) ev({ k: 'fx', t: 'boom', x: Math.round(x), y: Math.round(y), r, c: col }); };
    const coins = (x, y) => { for (let i = 0; i < 14; i++) { const a = Math.random() * TAU, s = rand(80, 240); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: .9, max: .9, col: '#ffd34a', size: 4, coin: true }); } sx('coin', x, y); };
    const toast = (s, c = '#fff') => { if (toasts.length && toasts[toasts.length - 1].s === s) { toasts[toasts.length - 1].t = 2.2; return; } toasts.push({ s, c, t: 2.2 }); if (toasts.length > 3) toasts.shift(); };
    function fxEvent(v) {
      const u = v.id ? UBY.get(v.id) : null;
      if (v.t === 'boom') { fxRing(v.x, v.y, v.c, v.r / 300); burst(v.x, v.y, 30, v.c, v.r * 1.3, .7, 6); if (player && dist(player.x, player.y, v.x, v.y) < 900) shake = Math.max(shake, 9); sx('boom', v.x, v.y); }
      else if (v.t === 'ring') fxRing(v.x, v.y, v.c, v.s);
      else if (v.t === 'cone') fxCone(v.x, v.y, v.a / 1000, v.r, v.h / 1000, v.c);
      else if (v.t === 'zap') zap(v.a[0], v.a[1], v.a[2], v.a[3]);
      else if (v.t === 'die') { burst(v.x, v.y, 26, v.c, 260, .9, 5); }
      else if (v.t === 'trap') fxRing(v.x, v.y, '#ffe9a6', .8);
      else if (v.t === 'poof') burst(v.x, v.y, 14, '#c9b6ff', 160, .5, 4);
      else if (u && v.t === 'lvl') fxRing(u.x, u.y, '#ffe9a6', 1);
      else if (u && v.t === 'shield') fxRing(u.x, u.y, '#e8e0ff', .5);
      else if (u && v.t === 'angel') fxRing(u.x, u.y, '#fff6c8', 1.2);
      else if (u && v.t === 'eye') { u.curseT = 5; burst(u.x, u.y, 12, '#3ac9a6', 120, .6, 4); }
      else if (u && v.t === 'fate') u.fateT = 2;
      else if (u && v.t === 'bite') u.swing = .35;
      else if (v.t === 'hit') burst(v.x, v.y, 7, '#ffffff', 170, .25, 3);
      else if (u && v.t === 'mel') { if (u !== player) { if (v.h) u.windFx = .3; else u.swing = .25; if (dist(u.x, u.y, cam.x, cam.y) < 1000) sx(v.h ? 'mwind' : 'swing', u.x, u.y); } }
      else if (u && v.t === 'pry') { if (u !== player) u.pryFx = .65; }
      else if (u && v.t === 'cast') { if (u !== player && dist(u.x, u.y, cam.x, cam.y) < 1300) sx('ab' + (v.i === 3 ? 'u' : ''), u.x, u.y); if (u.H && u.H.key === 'hal' && v.i === 3) u.chanFx = 1.2; if (u.H && u.H.key === 'rosie' && v.i === 3 && u !== player) u.leapFx = .6; }
    }

    /* ---------- sound (shares GregSnap's audio context and mute button) ---------- */
    let NB = null;
    function sx(k, x, y) {
      try {
        if (!soundOn || !ac || ac.state !== 'running' || sfxN > 9) return;
        let v = 1; if (x != null) { const d = dist(x, y, cam.x, cam.y); v = 1 - d / 1400; if (v <= 0) return; v *= v; }
        sfxN++; const t = ac.currentTime, out = ac.destination;
        if (!NB) { const len = ac.sampleRate * .6 | 0; NB = ac.createBuffer(1, len, ac.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; }
        const noise = (freq, dur, vol, type = 'lowpass') => { const s = ac.createBufferSource(); s.buffer = NB; const f = ac.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq * 2, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, freq * .3), t + dur); const g = ac.createGain(); g.gain.setValueAtTime(vol * .3, t); g.gain.exponentialRampToValueAtTime(.0005, t + dur); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur + .02); };
        const tone = (t0, f0, f1, dur, vol, type = 'sine') => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur); const g = ac.createGain(); g.gain.setValueAtTime(vol * .3, t0); g.gain.exponentialRampToValueAtTime(.0005, t0 + dur); o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + dur + .02); };
        const GS = { g0: [2000, .07, .28], g1: [2600, .1, .25], g2: [700, .45, .8], g3: [600, .3, .75], g4: [1500, .1, .25], g5: [3200, .05, .2], g6: [2400, .06, .22], g7: [1800, .12, .25] };
        if (GS[k]) { const [f, d, vol] = GS[k]; noise(f, d, vol * v); if (k === 'g1') tone(t, 880, 660, .12, .25 * v, 'triangle'); else if (k === 'g5') tone(t, 1600, 300, .06, .2 * v, 'sawtooth'); else if (k === 'g7') tone(t, 1300, 2100, .1, .18 * v, 'triangle'); else tone(t, 160, 40, .1, .3 * v * vol); return; }
        switch (k) {
          case 'ab': tone(t, 300, 700, .18, .3 * v, 'triangle'); noise(1400, .15, .25 * v, 'bandpass'); break;
          case 'abu': tone(t, 140, 520, .5, .4 * v, 'sawtooth'); noise(500, .6, .4 * v); break;
          case 'boom': noise(260, .8, 1 * v); tone(t, 110, 30, .6, .5 * v); break;
          case 'lvl': [523, 659, 784, 1046].forEach((f, i) => tone(t + i * .07, f, f, .2, .22, 'triangle')); break;
          case 'dead': tone(t, 400, 110, .7, .3, 'sawtooth'); break;
          case 'elim': tone(t, 660, 660, .1, .25, 'triangle'); tone(t + .1, 990, 990, .2, .25, 'triangle'); break;
          case 'zip': noise(2600, .5, .25, 'bandpass'); tone(t, 600, 1400, .4, .12, 'sine'); break; case 'zipoff': tone(t, 900, 300, .15, .15); break;
          case 'dash': noise(900, .18, .3, 'bandpass'); break; case 'buy': tone(t, 1200, 1800, .08, .2, 'square'); tone(t + .08, 1800, 2400, .1, .18, 'square'); break;
          case 'reload': tone(t, 300, 200, .05, .2, 'square'); tone(t + .14, 420, 520, .05, .18, 'square'); break;
          case 'coin': [1300, 1700, 2100].forEach((f, i) => tone(t + i * .05, f, f, .1, .15 * v, 'square')); break;
          case 'click': tone(t, 700, 900, .04, .15, 'square'); break;
          case 'win': [392, 523, 659, 784, 1046].forEach((f, i) => tone(t + i * .13, f, f, .4, .25, 'triangle')); break;
          case 'lose': [392, 349, 311, 262].forEach((f, i) => tone(t + i * .18, f, f * .98, .4, .25, 'sawtooth')); break;
          case 'flap': noise(1800, .35, .18 * v, 'bandpass'); break;
          case 'horn': tone(t, 220, 220, .5, .25, 'sawtooth'); tone(t, 277, 277, .5, .2, 'sawtooth'); break;
          case 'orb': tone(t, 1250, 1900, .12, .16 * v, 'sine'); tone(t + .06, 1900, 2500, .12, .12 * v, 'sine'); break;
          case 'deny': tone(t, 300, 120, .22, .28 * v, 'square'); break;
          case 'crit': tone(t, 2100, 2100, .07, .2, 'triangle'); tone(t + .04, 3100, 3100, .1, .16, 'triangle'); break;
          case 'swing': noise(1500, .14, .3 * v, 'bandpass'); break;
          case 'mwind': tone(t, 140, 420, .3, .25 * v, 'sawtooth'); noise(700, .3, .2 * v, 'bandpass'); break;
          case 'punch': noise(320, .16, .9 * v); tone(t, 150, 60, .14, .5 * v); break;
          case 'parry': tone(t, 2400, 1700, .18, .3, 'square'); tone(t + .03, 3300, 2600, .2, .2, 'triangle'); break;
        }
      } catch (_) {}
    }

    /* ---------- multiplayer glue ---------- */
    const MP = { role: 'solo', live: false, evq: [], shots: [], dn: new Map(), hurt: new Set(), snapT: 0, meT: 0, inT: 0, q: [], me: 'me', players: [], picks: {}, pickT: 0, roster: null, ready: new Set(),
      to(id, d) { if (this.role === 'host') NET.to(id, d); }, send(d, fast) { if (this.role === 'client') NET.send(d, fast); },
      reset() { this.live = false; this.evq = []; this.shots = []; this.dn = new Map(); this.hurt = new Set(); this.q = []; this.picks = {}; this.roster = null; this.ready = new Set(); } };
    const ev = e => { if (MP.role === 'host' && MP.live) MP.evq.push(e); };
    const UCODE = { rifle: 1, brute: 2, rat: 3, ghoul: 4, wraith: 5, gator: 6, hound: 7, coil: 8, medic: 9 }, UDEC = ['', 'rifle', 'brute', 'rat', 'ghoul', 'wraith', 'gator', 'hound', 'coil', 'medic'];
    const hFlags = e => (e.alive ? 1 : 0) | (e.stun > 0 ? 2 : 0) | (e.root > 0 ? 4 : 0) | (e.sil > 0 ? 8 : 0) | (e.invisT > 0 ? 16 : 0) | (e.slowT > 0 ? 32 : 0) | (e.zip ? 64 : 0) | (e.chan || e.chanL > 0 ? 128 : 0) | (e.ultSpin > 0 ? 256 : 0) | (e.untargT > 0 ? 512 : 0) | (e.revealT > 0 ? 1024 : 0) | (e.curseT > 0 || e.burnT > 0 ? 2048 : 0) | (e.fateT > 0 ? 4096 : 0) | (e.flash > 0 ? 8192 : 0) | (e.shV > 0 ? 16384 : 0) | (e.muralT > 0 || e.hasteT > 0 ? 32768 : 0) | (e.leap || e.leapFx > 0 ? 65536 : 0) | (e.ampT > 0 ? 131072 : 0);
    function hostFlush(dt) {
      if (!MP.live || !NET.s) { MP.shots.length = 0; return; }
      if (MP.evq.length) { NET.bcast({ k: 'E', l: MP.evq }); MP.evq = []; }
      MP.dn.forEach((q, pid) => NET.to(pid, { k: 'dn', l: q.slice(0, 30) })); MP.dn.clear();
      MP.hurt.forEach(pid => NET.to(pid, { k: 'hit' })); MP.hurt.clear();
      MP.snapT += dt;
      if (MP.snapT >= .1) { MP.snapT = 0;
        const h = heroes.map(e => [e.id, Math.round(e.x), Math.round(e.y), Math.round(e.ang * 100), Math.round(e.hp), e.mhp, hFlags(e), e.level, e.kills, e.deaths, e.assists, Math.round(e.rsp * 10), Math.round(speedOf(e)), Math.round(e.shV), e.items.length, e.puT > 0 ? e.pu + 1 : 0, (e.riotT > 0 ? 1 : 0) | (e.parryT > 0 ? 2 : 0)]);
        const u = []; for (const o of units) { if (!o.alive || o.kind === 'hero' || o.kind === 'struct') continue; u.push([o.id, UCODE[o.gt || o.nt || o.su] * 3 + o.team, Math.round(o.x), Math.round(o.y), Math.max(1, Math.round(o.hp / o.mhp * 100)), Math.round(o.ang * 10), o.kind === 'goon' ? (o.ride ? 1 : 0) : o.owner || 0]); }
        NET.bcast({ k: 'S', T: Math.round(matchT * 10) / 10, h, u, s: STRUCTS.map(s => s.alive ? Math.ceil(s.hp) : 0), sh: MP.shots.splice(0), gb: gatorBuff.map(v => Math.round(v)), w: Math.round(waveT) }, true);
      } else if (MP.shots.length > 60) MP.shots.splice(0, MP.shots.length - 60);
      MP.meT += dt;
      if (MP.meT >= .25) { MP.meT = 0; for (const e of heroes) if (e.remote) NET.to(e.pid, { k: 'me', s: Math.floor(e.souls), e: Math.floor(e.earned), it: e.items, cd: e.cds.map(v => Math.round(v * 10) / 10), dd: Math.round(e.dmgDone || 0), ab: e.ab, ap: e.ap, un: e.unl, pm: e.perm, ac: e.act, pu: Math.ceil(e.puT || 0) }); }
    }
    function hostMsg(from, d) {
      if (d.k === 'pk') { if (G.state === 'pick') pickHero(from, d.h | 0); return; }
      if (d.k === 'rd') { MP.ready.add(from); return; }
      const e = heroes.find(h => h.pid === from); if (!e || !MP.live) return;
      if (d.k === 'i') { if (!e.alive) return; if (walk(d.x, d.y) || cellAt(d.x, d.y) === 2) { e.tx = d.x; e.ty = d.y; } e.vx = d.vx || 0; e.vy = d.vy || 0; e.ang = (d.a || 0) / 1000; e.netT = time; e.zipNet = !!d.z; return; }
      if (d.k === 'b') { buy(e, d.id); return; }
      if (d.k === 'sl') { sell(e, d.id); return; }
      if (d.k === 'up') { upgrade(e, d.i | 0); return; }
      if (!e.alive) return;
      if (d.k === 'm') { meleeTry(e, (d.a || 0) / 1000, !!d.h); return; }
      if (d.k === 'pa') { parryTry(e); return; }
      if (d.k === 'ud') { dropUrn(e); return; }
      if (d.k === 'ai') { const ox = e.x, oy = e.y; if (dist(d.ox, d.oy, e.x, e.y) < 350) { e.x = d.ox; e.y = d.oy; } if (!useItem(e, String(d.id), (d.a || 0) / 1000, +d.x || 0, +d.y || 0)) { e.x = ox; e.y = oy; } return; }
      if (d.k === 'f') { if (e.stun > 0 || e.mel || !Array.isArray(d.a)) return; if (e.urn) { dropUrn(e); return; } e.netShots = (e.netShots || 0) + 1; const g = e.H.gun; if (e.netShots > g.rate * 2.2 * frOf(e) + 3) return; e.flash = .06; if (e.invisT > 0) e.invisT = 0; const angs = d.a.slice(0, g.pel).map(v => v / 1000); spawnShots(e, angs, d.x, d.y, false); MP.shots.push([e.id, d.x, d.y, d.a.slice(0, g.pel), g.vis]); return; }
      if (d.k === 'c') { const ox = e.x, oy = e.y; if (dist(d.ox, d.oy, e.x, e.y) < 350) { e.x = d.ox; e.y = d.oy; } const ok = cast(e, d.i | 0, (d.a || 0) / 1000, +d.x || 0, +d.y || 0); if (!ok) { e.x = ox; e.y = oy; } return; }
    }
    function clientMsg(d) {
      if (d.k === 'pks') { MP.picks = d.p; MP.pickT = d.t; return; }
      if (d.k === 'go') { startFromRoster(d.r, MP.me, d.o); return; }
      if (!MP.live) { MP.q.push(d); return; }
      if (d.k === 'S') { applySnap(d); return; }
      if (d.k === 'E') { for (const v of d.l || []) clientEv(v); return; }
      const p = player; if (!p) return;
      if (d.k === 'msg') { bigMsg = { t: 2.4, s: d.s, c: d.c }; return; }
      if (d.k === 'toast') { toast(d.s, d.c); return; }
      if (d.k === 'me') { p.souls = d.s; p.earned = d.e; p.dmgDone = d.dd; if (d.ab) { p.ab = d.ab; p.ap = d.ap; p.unl = d.un; p.puT = d.pu || 0; for (const id in d.ac || {}) if (Math.abs((p.act[id] || 0) - d.ac[id]) > .6) p.act[id] = d.ac[id]; } const it = (d.it || []).join(','), pm = (d.pm || []).join(','); if (it !== p.items.join(',') || pm !== p.perm.join(',')) { p.items = d.it.slice(); if (d.pm) p.perm = d.pm; calc(p); } d.cd.forEach((v, i) => { if (Math.abs(v - p.cds[i]) > .35) p.cds[i] = v; }); return; }
      if (d.k === 'fm') { p.fm = { vx: d.vx, vy: d.vy, t: d.t }; p.zip = null; return; }
      if (d.k === 'tp') { p.x = d.x; p.y = d.y; p.zip = null; p.fm = null; p.leap = null; return; }
      if (d.k === 'dn') { for (const q of d.l) { nums.push({ x: q[0] + rand(-14, 14), y: q[1] - 10, v: q[2] + (q[3] === 3 ? '!' : ''), col: q[3] === 3 ? '#ffd23d' : q[3] === 1 ? '#d6b8ff' : q[3] === 2 ? '#ffffff' : '#ffe3a0', life: .8, vy: -70, big: q[3] === 3 }); if (q[3] === 3) sx('crit'); } hitm = .15; return; }
      if (d.k === 'hit') { hurtFx = Math.min(1, hurtFx + .25); return; }
      if (d.k === 'dead') { p.alive = false; p.zip = null; p.fm = null; bigMsg = { t: 3, s: 'YOU WERE TAKEN OUT', c: '#ff8a7a' }; sx('dead'); return; }
      if (d.k === 'rs') { p.alive = true; p.ammo = p.S.mag; p.reload = 0; p.stam = p.S.dashes; bigMsg = { t: 2, s: 'BACK IN THE FIGHT', c: '#fff' }; return; }
    }
    function clientEv(v) {
      if (v.k === 'fx') fxEvent(v);
      else if (v.k === 'kf') { addFeed(v.a, v.v, v.at, v.vt); if (player && v.v === player.name) {} else if (player && v.a === player.name) { bigMsg = { t: 2, s: 'TOOK OUT ' + String(v.v).toUpperCase(), c: '#ffe08a' }; sx('elim'); } }
      else if (v.k === 'z') { if (!zones.some(z => z.id === v.z.id)) zones.push(Object.assign({ tick: 0, age: 0 }, v.z, { follow: v.z.ty === 'heal' ? v.z.own : 0 })); }
      else if (v.k === 'sd') { const s = UBY.get(v.id); if (s && s.alive) { s.alive = false; s.hp = 0; burst(s.x, s.y, 50, TCOL[s.team], 380, 1.2, 7); fxRing(s.x, s.y, '#fff', 2); structMsg(s, (s.lane >= 0 ? LANES[s.lane].name + ' ' : '') + STYPE[s.st].name); } }
      else if (v.k === 'gator') { gatorBuff[v.tm] = 180; rejuv = null; gatorMsg(v.tm); }
      else if (v.k === 'rj') rejuv = v.on ? { x: PIT[0], y: PIT[1], t: 3.5, life: 34 } : null;
      else if (v.k === 'ob') orbs.push({ id: v.o[0], x: v.o[1], y: v.o[2], team: v.o[3], t: 2.8, alive: true, r: 18 });
      else if (v.k === 'ox') { const i = orbs.findIndex(o => o.id === v.i); if (i >= 0) { const o = orbs[i]; orbs.splice(i, 1); orbFx(o, v.r); } }
      else if (v.k === 'pu') { const q = PUPS[v.i]; if (q) { q.on = !!v.on; q.k = v.kk; } const h = v.id ? UBY.get(v.id) : null; if (h) { h.pu = v.kk; h.puT = 70; pupMsg(h, v.kk); } }
      else if (v.k === 'urn') { urn.st = v.u[0]; urn.x = v.u[1]; urn.y = v.u[2]; urn.side = v.u[3]; urn.car = v.u[4]; for (const h of heroes) h.urn = urn.st === 2 && urn.car === h.id; }
      else if (v.k === 'ip') { const s = UBY.get(v.id); if (s) { s.ph2 = true; s.mhp = v.m; s.hp = v.m; burst(s.x, s.y, 60, TCOL[s.team], 420, 1.2, 7); fxRing(s.x, s.y, '#fff', 2.2); shake = Math.max(shake, 12); sx('boom', s.x, s.y); } }
      else if (v.k === 'msg') bigMsg = { t: 3, s: v.s, c: v.c };
      else if (v.k === 'ph') { const p = PHONES[v.i]; if (p) { if (p.hp > 0 && v.h < p.hp) brkFx(p, !v.h); p.hp = v.h; } }
      else if (v.k === 'end') endMatch(v.w);
    }
    function applySnap(m) {
      matchT = m.T; MP.lastSnap = time; waveT = m.w; gatorBuff = m.gb || gatorBuff;
      for (const r of m.h) {
        const e = UBY.get(r[0]); if (!e) continue; const f = r[6];
        e.hp = r[4]; e.mhp = r[5]; const lv = r[7]; if (lv !== e.level) { if (lv > e.level && e === player) { bigMsg = { t: 2, s: 'LEVEL ' + lv + (lv === ULT_LVL ? ' · ULTIMATE READY' : ''), c: '#ffe9a6' }; sx('lvl'); } e.level = lv; calc(e); e.hp = r[4]; e.mhp = r[5]; }
        e.kills = r[8]; e.deaths = r[9]; e.assists = r[10]; e.rsp = r[11] / 10; e.spdNet = r[12]; e.shV = r[13]; if (r[15]) e.pu = r[15] - 1; if (e !== player) { e.puT = r[15] ? .3 : 0; e.pryFx = r[16] & 2 ? .2 : e.pryFx; } e.riotT = r[16] & 1 ? .3 : 0;
        e.stun = f & 2 ? .2 : 0; e.root = f & 4 ? .2 : 0; e.sil = f & 8 ? .2 : 0; e.invisT = f & 16 ? .2 : 0; e.slowT = f & 32 ? .2 : 0; e.untargT = f & 512 ? .2 : 0; e.revealT = f & 1024 ? .2 : 0; e.burnT = f & 2048 ? .2 : 0; e.curseT = e.burnT; e.fateT = f & 4096 ? Math.max(e.fateT, .2) : 0; e.muralT = f & 32768 ? .2 : 0; e.ampT = f & 131072 ? .2 : 0; e.ultSpin = f & 256 ? .2 : 0;
        if (e === player) { const alive = !!(f & 1); if (alive !== e.alive && !alive) { e.alive = false; e.zip = null; } else if (alive && !e.alive) e.alive = true; if (f & 128 && !e.chanL) {} continue; }
        e.alive = !!(f & 1); if (f & 8192) e.flash = .06; e.zipFx = !!(f & 64); e.chanFx = f & 128 ? .2 : 0; e.leapFx = f & 65536 ? .2 : 0;
        e.ta = r[3] / 100; if (!e.snapT || Math.abs(e.x - r[1]) + Math.abs(e.y - r[2]) > 700) { e.x = r[1]; e.y = r[2]; e.ang = e.ta; }
        e.pvx = e.tx != null ? (r[1] - e.tx) / Math.max(.05, time - (e.snapT || time - .1)) : 0; e.pvy = e.ty != null ? (r[2] - e.ty) / Math.max(.05, time - (e.snapT || time - .1)) : 0;
        e.tx = r[1]; e.ty = r[2]; e.snapT = time;
      }
      const seen = new Set();
      for (const r of m.u) {
        seen.add(r[0]); let u = UBY.get(r[0]);
        const code = Math.floor(r[1] / 3), team = r[1] % 3, ty = UDEC[code];
        if (!u) { const isG = ty === 'rifle' || ty === 'brute' || ty === 'medic', isS = ty === 'hound' || ty === 'coil'; u = addUnit({ id: r[0], kind: isG ? 'goon' : isS ? 'sum' : 'neut', gt: isG ? ty : undefined, nt: !isG && !isS ? ty : undefined, su: isS ? ty : undefined, team, x: r[2], y: r[3], r: isG ? GOON[ty].r : isS ? (ty === 'coil' ? 22 : 18) : NTYPE[ty].r, hp: r[4], mhp: 100, owner: isG ? 0 : r[6], ride: isG && r[6] === 1 ? 1 : 0 }); if (ty === 'gator') gatorU = u; }
        if (u.kind === 'goon') { const rd = r[6] === 1 ? 1 : 0; if (u.ride && !rd) burst(u.x, u.y, 6, '#d8c8a8', 120, .35, 3); u.ride = rd; }
        u.hp = r[4]; u.mhp = 100; u.tx = r[2]; u.ty = r[3]; u.ta = r[5] / 10;
      }
      for (const u of units) if (u.alive && (u.kind === 'goon' || u.kind === 'neut' || u.kind === 'sum') && !seen.has(u.id)) { delUnit(u); burst(u.x, u.y, 10, u.kind === 'goon' ? (u.team ? '#7fb6ff' : '#ffc66a') : '#c9b6ff', 160, .5, 3); }
      m.s.forEach((hp, i) => { const s = STRUCTS[i]; if (!s) return; if (hp <= 0 && s.alive) { s.alive = false; } else if (hp > 0) { if (hp < s.hp) s.hitT = .3; s.hp = hp; } });
      for (const q of m.sh || []) {
        const o = UBY.get(q[0]); if (!o || o === player) continue; const vis = q[4];
        if (vis <= 7 && o.kind === 'hero') { spawnShots(o, q[3].map(v => v / 1000), q[1], q[2], true); o.flash = .06; if (dist(o.x, o.y, cam.x, cam.y) < 1300) sx('g' + vis, o.x, o.y); continue; }
        const a = (Array.isArray(q[3]) ? q[3] : [q[3]]).map(v => v / 1000);
        for (const b of a) {
          const P = { x: q[1], y: q[2], team: o.team, own: o.id, cos: true, vis, col: o.H ? o.H.col : TCOL[o.team] || '#c9b6ff' };
          if (vis === 8) bullet(Object.assign(P, { vx: Math.cos(b) * 1300, vy: Math.sin(b) * 1300, range: 520 }));
          else if (vis === 9) bullet(Object.assign(P, { y: q[2] - 20, vx: Math.cos(b) * 1150, vy: Math.sin(b) * 1150, range: 1100, home: q[5], turn: 12, noWall: true, r: 10, life: 1.6 }));
          else if (vis === 10) bullet(Object.assign(P, { vx: Math.cos(b) * 900, vy: Math.sin(b) * 900, range: 460, r: 9 }));
          else if (vis === 11) bullet(Object.assign(P, { vx: Math.cos(b) * 1600, vy: Math.sin(b) * 1600, range: 760, r: 15, hero: true }));
          else if (vis === 12) bullet(Object.assign(P, { vx: Math.cos(b) * 950, vy: Math.sin(b) * 950, range: q[5] || 400, ghost: 1, noWall: true }));
          else if (vis === 13) bullet(Object.assign(P, { vx: Math.cos(b) * 1500, vy: Math.sin(b) * 1500, range: 820, r: 10, hero: true }));
          else if (vis === 14) bullet(Object.assign(P, { vx: Math.cos(b) * 1700, vy: Math.sin(b) * 1700, range: 780, r: 13, hero: true }));
          else if (vis === 15) { bullet(Object.assign(P, { vx: Math.cos(b) * 4200, vy: Math.sin(b) * 4200, range: 2200, r: 14, noWall: true, pierce: 99, hero: true })); sx('boom', q[1], q[2]); }
          else if (vis === 0) bullet(Object.assign(P, { vx: Math.cos(b) * 1600, vy: Math.sin(b) * 1600, range: 650, hero: true }));
        }
      }
    }
    function smooth(u, dt) { if (u.tx == null) return; const k = Math.min(1, dt * (u.kind === 'hero' ? 12 : 9)), lag = u.kind === 'hero' ? Math.min(.1, time - (u.snapT || time)) : 0; u.x += (u.tx + (u.pvx || 0) * lag - u.x) * k; u.y += (u.ty + (u.pvy || 0) * lag - u.y) * k; if (u.ta != null) u.ang += angDiff(u.ang, u.ta) * k; }

    /* ---------- match setup ---------- */
    function buildRoster(humans, opts) {
      /* humans: [{ pid, name, hi }] -> 12 slots, 6 per team, bots fill with heroes not yet on that team */
      const R = [], teams = [[], []];
      humans.forEach((h, i) => { let t = opts.versus ? i % 2 : 0; if (teams[t].length >= 6) t = 1 - t; teams[t].push(h); });
      let id = 1001; const used = new Set();
      for (let t = 0; t < 2; t++) {
        const taken = new Set(teams[t].map(h => h.hi));
        const lanes = [1, 0, 2, 1, 0, 2];
        teams[t].forEach((h, i) => R.push({ id: id++, name: h.name, hi: h.hi, team: t, pid: h.pid, bot: false, lane: lanes[i] }));
        const free = [0, 1, 2, 3, 4, 5, 6, 7].filter(i => !taken.has(i)).sort(() => Math.random() - .5);
        for (let i = teams[t].length; i < 6; i++) { let nm; do nm = pick(BOTN); while (used.has(nm)); used.add(nm); R.push({ id: id++, name: nm, hi: free.pop(), team: t, pid: null, bot: true, lane: lanes[i] }); }
      }
      return R;
    }
    function resetWorld() {
      units = []; UBY.clear(); heroes = []; bullets = []; zones = []; parts = []; nums = []; feed = []; toasts = []; laters = [];
      time = 0; matchT = 0; NID = 2000; waveT = 1; waveN = 0; gatorT = 240; gatorBuff = [0, 0]; winner = -1; overT = 0; gatorU = null; statsDone = false; banner = null; bigMsg = null; lastArea = ''; shake = 0; hurtFx = 0; planT = 30;
      makeStructs(); for (const c of CAMPS) { c.alive = 0; c.timer = [25, 80, 170][c.tier - 1]; } for (const p of PHONES) { p.hp = BFIRST[p.ty] ? 0 : BHP[p.ty]; p.timer = BFIRST[p.ty]; }
      orbs = []; rejuv = null; flex = [0, 0]; urn = { st: 0, x: 0, y: 0, side: Math.random() < .5 ? 0 : 1, car: 0, t: 210, cool: 0, idle: 0 }; for (const q of PUPS) { q.on = false; q.t = 150; } melHold = 0; shopSel = null;
    }
    let planT = 30;
    function startFromRoster(roster, meId, opts) {
      resetWorld(); DIFF = opts && opts.d != null ? opts.d : DIFF; const host = MP.role === 'host';
      for (const r of roster) makeHero(r.hi, r.team, r.name, { id: r.id, bot: r.bot, pid: r.pid, remote: host && !!r.pid && r.pid !== 'h', lane: r.lane });
      player = heroes.find(h => MP.role === 'solo' ? !h.isBot : h.pid === meId) || heroes[0];
      structInv(); cam.x = player.x; cam.y = player.y; chunks.clear();
      G.state = 'run'; G.pickOpen = false; shopOpen = false; showMap = false; myStats = null;
      if (MP.role !== 'solo') { MP.live = true; window.__mpGame = G; }
      if (MP.role === 'client') { const q = MP.q; MP.q = []; q.forEach(clientMsg); }
      bigMsg = { t: 3.5, s: 'DESTROY THE ENEMY IDOL', c: '#ffe9a6' }; sx('horn');
    }
    function endMatch(w) { if (winner >= 0) return; winner = w; overT = 2.5; if (!CL()) ev({ k: 'end', w }); const win = player && player.team === w; bigMsg = { t: 3, s: win ? 'VICTORY' : 'DEFEAT', c: win ? '#ffe08a' : '#ff8a7a' }; sx(win ? 'win' : 'lose'); saveStats(win); }
    const statsKey = 'gregsnap_gridlock_v1';
    const loadStats = () => { try { return Object.assign({ wins: 0, games: 0, kills: 0, hero: 0, diff: 1, versus: 0 }, JSON.parse(localStorage.getItem(statsKey)) || {}); } catch (_) { return { wins: 0, games: 0, kills: 0, hero: 0, diff: 1, versus: 0 }; } };
    let STATS = loadStats(); DIFF = STATS.diff;
    function saveStats(win) { if (statsDone) return; statsDone = true; STATS.games++; if (win) STATS.wins++; STATS.kills += player ? player.kills : 0; try { localStorage.setItem(statsKey, JSON.stringify(STATS)); } catch (_) {} }
    const saveOpts = () => { try { localStorage.setItem(statsKey, JSON.stringify(STATS)); } catch (_) {} };

    /* ---------- the main update ---------- */
    let structT = 0, cleanT = 0;
    function update(dt) {
      time += dt; sfxN = 0;
      if (G.state !== 'run' && G.state !== 'over') return;
      const host = !CL();
      if (host && winner < 0) matchT += dt; else if (!host && winner < 0) matchT += dt;
      sgBuild();
      structT -= dt; if (structT <= 0) { structT = .4; structInv(); }
      if (host && winner < 0) {
        waveT -= dt; if (waveT <= 0) { waveT = waveGap(); spawnWave(); }
        for (let i = 0; i < CAMPS.length; i++) { const c = CAMPS[i]; if (c.alive > 0) continue; c.timer -= dt; if (c.timer <= 0) spawnCamp(i); }
        if (!gatorU || !gatorU.alive) { gatorT -= dt; if (gatorT <= 0) { gatorT = 1e9; spawnGator(); } }
        gatorBuff[0] = Math.max(0, gatorBuff[0] - dt); gatorBuff[1] = Math.max(0, gatorBuff[1] - dt);
        if (matchT > 660 && matchT - dt <= 660) { bigMsg = { t: 4, s: 'OVERTIME · THE CITY IS BURNING · TOWERS WEAKEN', c: '#ffb36b' }; ev({ k: 'msg', s: 'OVERTIME · THE CITY IS BURNING · TOWERS WEAKEN', c: '#ffb36b' }); sx('horn'); }
        planT -= dt; if (planT <= 0) { planT = 20; if (gatorU && gatorU.alive && matchT > 330) for (let t = 0; t < 2; t++) { const mine = heroes.filter(h => h.team === t && h.alive); const lvl = mine.reduce((a, h) => a + h.level, 0) / Math.max(1, mine.length); if (mine.length >= 4 && lvl >= 6 && Math.random() < .3) for (const h of mine) if (h.isBot && Math.random() < .8) h.gatorPlan = time + 40; } }
        for (let i = laters.length - 1; i >= 0; i--) { const l = laters[i]; l.t -= dt; if (l.t <= 0) { laters.splice(i, 1); try { l.fn(); } catch (e) { console.error(e); } } }
      }
      playerControl(dt);
      for (const u of units) {
        if (!u.alive && u.kind !== 'hero') continue;
        if (!host) { if (u !== player) { if (u.kind === 'struct') { if (u.hitT > 0) u.hitT -= dt; continue; } smooth(u, dt); if (u.flash > 0) u.flash -= dt; if (u.swing > 0) u.swing -= dt; if (u.hitT > 0) u.hitT -= dt; if (u.chanFx > 0) u.chanFx -= dt; if (u.leapFx > 0) u.leapFx -= dt; if (u.pryFx > 0) u.pryFx -= dt; if (u.windFx > 0) u.windFx -= dt; } continue; }
        heroTimers(u, dt);
        if (winner >= 0) continue;
        if (u.kind === 'hero') { heroHost(u, dt); if (!u.alive) continue; if (u.isBot) botThink(u, dt); else if (u.remote) { if (u.tx != null) { const k = Math.min(1, dt * 16); u.x += (u.tx - u.x) * k; u.y += (u.ty - u.y) * k; } u.netShots = Math.max(0, (u.netShots || 0) - dt * u.H.gun.rate * 1.1 * frOf(u)); if (u.fm) { u.fm.t -= dt; if (u.fm.t <= 0) u.fm = null; } } }
        else if (u.kind === 'goon') updGoon(u, dt);
        else if (u.kind === 'neut') updNeut(u, dt);
        else if (u.kind === 'struct') updStruct(u, dt);
        else if (u.kind === 'sum') updSum(u, dt);
      }
      if (host) { separate(); updPhones(dt); if (winner < 0) { updPups(dt); updUrn(dt); updTele(dt); if (rejuv) { rejuv.t -= dt; rejuv.life -= dt; if (rejuv.life <= 0) { rejuv = null; gatorT = 200; ev({ k: 'rj', on: 0 }); } } } } else if (rejuv) rejuv.t -= dt;
      updOrbs(dt);
      updBullets(dt); updZones(dt);
      cleanT -= dt; if (cleanT <= 0) { cleanT = 1; units = units.filter(u => !u.gone); }
      for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.life -= dt; if (q.life <= 0) { parts.splice(i, 1); continue; } if (q.ring) { q.r += dt * q.grow; continue; } if (q.vx != null) { q.x += q.vx * dt; q.y += q.vy * dt; const f = Math.pow(.05, dt); q.vx *= f; q.vy *= f; } }
      for (let i = nums.length - 1; i >= 0; i--) { const n = nums[i]; n.life -= dt; n.y += n.vy * dt; n.vy *= Math.pow(.1, dt); if (n.life <= 0) nums.splice(i, 1); }
      for (const f of feed) f.t -= dt; for (let i = toasts.length - 1; i >= 0; i--) { toasts[i].t -= dt; if (toasts[i].t <= 0) toasts.splice(i, 1); }
      if (bigMsg) { bigMsg.t -= dt; if (bigMsg.t <= 0) bigMsg = null; } if (banner) { banner.t -= dt; if (banner.t <= 0) banner = null; }
      hitm = Math.max(0, hitm - dt); hurtFx = Math.max(0, hurtFx - dt * 1.5); shake *= Math.pow(.003, dt);
      if (overT > 0) { overT -= dt; if (overT <= 0) { G.state = 'over'; myStats = player ? { k: player.kills, d: player.deaths, a: player.assists, dd: Math.round(player.dmgDone || 0), s: Math.round(player.earned), lv: player.level } : null; } }
      if (MP.role === 'host') hostFlush(dt);
      if (!host && MP.live && player) { MP.inT += dt; if (MP.inT >= 1 / 20) { MP.inT = 0; const p = player; if (p.alive) MP.send({ k: 'i', x: Math.round(p.x), y: Math.round(p.y), vx: Math.round(p.vx), vy: Math.round(p.vy), a: Math.round(p.ang * 1000), z: p.zip ? 1 : 0 }, true); } }
      /* camera */
      const f = player; if (f) {
        let tx = f.x, ty = f.y; if (!f.alive) { tx = SPAWN[f.team][0]; ty = SPAWN[f.team][1] - (f.team ? -300 : 300); }
        else if (mouse.on && !G.touchMode && !shopOpen && !showMap) { const [wx, wy] = s2w(mouse.x, mouse.y); tx += (wx - f.x) * .18; ty += (wy - f.y) * .18; }
        else if (TS.r) { tx += Math.cos(f.ang) * 110; ty += Math.sin(f.ang) * 110; }
        cam.x = lerp(cam.x, tx, Math.min(1, dt * 7)); cam.y = lerp(cam.y, ty, Math.min(1, dt * 7));
        cam.zoom = lerp(cam.zoom, viewZoom() * (f.zip ? .9 : 1), Math.min(1, dt * 3));
        const hw = W / 2 / cam.zoom, hh = H / 2 / cam.zoom; if (WW > hw * 2) cam.x = clamp(cam.x, hw - 60, WW - hw + 60); if (WH > hh * 2) cam.y = clamp(cam.y, hh - 60, WH - hh + 60);
        const an = areaName(f.x, f.y); if (an !== lastArea && f.alive) { lastArea = an; banner = { t: 2.6, s: an }; }
      }
    }

    /* ---------- view ---------- */
    let W = 0, H = 0, ctx = null, FLIP = false, BTN = [];
    const U = () => clamp(Math.min(W, H) / 560, .7, 1.25);
    const viewZoom = () => { const t = G.touchMode; return Math.max(Math.max(W, H) / (t ? 1100 : 1500), Math.min(W, H) / (t ? 720 : 760)); };
    function w2s(x, y) { let dx = (x - cam.x) * cam.zoom, dy = (y - cam.y) * cam.zoom; if (FLIP) { dx = -dx; dy = -dy; } return [W / 2 + dx, H / 2 + dy]; }
    function s2w(px, py) { let dx = (px - W / 2) / cam.zoom, dy = (py - H / 2) / cam.zoom; if (FLIP) { dx = -dx; dy = -dy; } return [cam.x + dx, cam.y + dy]; }
    const FS = () => FLIP ? -1 : 1; /* screen vector -> world vector */

    /* ---------- the city, painted into cached 500x500 chunks ----------
       Light comes from the north-west: buildings, trees, towers and cars cast shadows to the south-east, roofs get a lit
       top-left edge. Every detail is placed with hash() so all phones (and every repaint of a chunk) look the same. */
    const CHK = 500, chunks = new Map(); let chunkK = 1, chunkBudget = 0;
    const NEONW = ['HOTEL', 'EAT', 'JAZZ', 'BAR', 'CINEMA', 'DINER', 'RADIO', 'DANCE', 'GRILL', 'MOTEL', 'BOWL', 'CAFE', 'LIVE', 'OPEN', 'TAXI', 'DELI'];
    const NEONC = ['#ff4f8b', '#4ff0ff', '#ffd23d', '#7dff6a', '#ff7a2e', '#c38bff'];
    const MARQ = ['PLAYHOUSE', 'BIJOU', 'REGAL', 'ROXY', 'ODEON', 'LYRIC', 'BELASCO', 'STRAND'];
    const SIGNS = []; /* drawn live so the words never turn upside down for the north team */
    for (const L of LOTS) {
      if (L.z === 'neon' && L.s < .8) SIGNS.push({ x: L.x + L.w / 2, y: L.y + L.h * (L.s < .3 ? .3 : .72), s: NEONW[Math.floor(hash(L.x, L.y, 11) * NEONW.length)], c: NEONC[Math.floor(hash(L.x, L.y, 12) * NEONC.length)], f: hash(L.x, L.y, 13) < .25, k: 1.35 });
      if (L.z === 'theater' && L.s < .55) SIGNS.push({ x: L.x + L.w / 2, y: L.y + L.h / 2, s: MARQ[Math.floor(hash(L.x, L.y, 14) * MARQ.length)], c: '#ffe08a', f: false, k: .8, bulbs: true });
    }
    for (const s of STANDS) SIGNS.push({ x: s[0], y: s[1] - 34, s: 'NEWS', c: '#fff2c0', k: .5, news: true });
    for (const B of BLDS) SIGNS.push({ x: B.x + B.w / 2, y: B.y + B.h / 2, s: BSIGN[B.k][B.q], c: NEONC[(B.k + B.q) % NEONC.length], f: false, k: B.w < 500 || B.h < 400 ? .62 : .95, B });
    const VENTS = []; for (const L of LANES) { let side = 1; for (let s = 380; s < L.total - 300; s += 640) { const p = laneAt(L, s), a = p[2] + Math.PI / 2, x = p[0] + Math.cos(a) * 120 * side, y = p[1] + Math.sin(a) * 120 * side; if (walk(x, y)) VENTS.push({ x, y, h: hash(x | 0, y | 0, 5) }); side = -side; } }
    const SCELL = (cx, cy) => (cx < 0 || cy < 0 || cx >= MW || cy >= MH) ? 1 : SOL[cy * MW + cx];
    const inPitA = (x, y) => x > WW / 2 - 300 && x < WW / 2 + 300 && y > 4200 && y < 4800;
    const heightOf = L => { const k = L.s; switch (L.z) { case 'neon': return 95 + k * 70; case 'dock': return k < .55 ? 38 : 22; case 'park': return 50; case 'lot': return 40 + k * 30; case 'plaza': return 55 + k * 35; case 'lantern': return 42 + k * 20; case 'theater': return 60 + k * 20; case 'baseA': case 'baseB': return 34; default: return 80; } };
    const isGrove = L => { if (L.z !== 'park') return false; const cy = L.y + L.h / 2, third = cy > 6200 || cy < 2800 ? 0 : 1; return third === 1 || L.s < .45; };

    /* street furniture, placed once */
    const DEC = { lamps: [], cars: [], items: [], trees: [], puddles: [], fires: [], birds: [] };
    for (let cy = 0; cy < MH; cy++) for (let cx = 0; cx < MW; cx++) {
      if (SCELL(cx, cy) !== 0 || ROOF[cy * MW + cx]) continue; const px = cx * C + 50, py = cy * C + 50, z = zoneAt(px, py), h = hash(cx, cy, 21);
      if (inPitA(px, py) || dist(px, py, PIT[0], PIT[1]) < 420) continue;
      const edges = [[0, -1], [0, 1], [-1, 0], [1, 0]].filter(([dx, dy]) => SCELL(cx + dx, cy + dy) === 1 && !ROOF[(cy + dy) * MW + cx + dx]), base = z === 'baseA' || z === 'baseB';
      if (edges.length) {
        const [dx, dy] = edges[Math.floor(hash(cx, cy, 23) * edges.length)], ax = dy ? 1 : 0, ay = dx ? 1 : 0, along = (hash(cx, cy, 24) - .5) * 50;
        if ((cx * 7 + cy * 3) % 4 === 0 && h < .7) DEC.lamps.push({ x: px + dx * 36 + ax * along, y: py + dy * 36 + ay * along, z });
        else if (!base && z !== 'plaza' && h < .3) DEC.cars.push({ x: px + dx * 12 + ax * along * .4, y: py + dy * 12 + ay * along * .4, rot: dx ? Math.PI / 2 : 0, h: hash(cx, cy, 22) });
        else if (h < .4) DEC.items.push({ t: 'hydrant', x: px + dx * 34 + ax * along, y: py + dy * 34 + ay * along });
        else if (h < .46) DEC.items.push({ t: 'mailbox', x: px + dx * 36 + ax * along, y: py + dy * 36 + ay * along, rot: dx ? Math.PI / 2 : 0 });
        else if (h < .54) DEC.items.push({ t: 'trash', x: px + dx * 36 + ax * along, y: py + dy * 36 + ay * along });
        else if (h < .58 && !base) DEC.items.push({ t: 'newsbox', x: px + dx * 36 + ax * along, y: py + dy * 36 + ay * along, c: ['#c94a3a', '#2f6aa8', '#e8c040'][Math.floor(hash(cx, cy, 25) * 3)] });
        else if (h < .72 && (z === 'park' || z === 'plaza' || z === 'theater' || z === 'neon')) DEC.trees.push({ x: px + dx * 36 + ax * along, y: py + dy * 36 + ay * along, r: 26 + hash(cx, cy, 26) * 10, h: hash(cx, cy, 27), pit: true });
      } else if (!base && h > .84 && (z === 'neon' || z === 'theater')) DEC.puddles.push({ x: px + (hash(cx, cy, 28) - .5) * 60, y: py + (hash(cx, cy, 29) - .5) * 60, rx: 30 + hash(cx, cy, 30) * 40, ry: 14 + hash(cx, cy, 31) * 14, c: z === 'neon' || z === 'theater' ? NEONC[Math.floor(hash(cx, cy, 32) * NEONC.length)] : null });
      if ((z === 'plaza' || z === 'park' || base) && h > .93) DEC.birds.push({ x: px, y: py, n: 4 + Math.floor(hash(cx, cy, 33) * 4), gone: 0, t: hash(cx, cy, 34) * 9 });
    }
    for (const t of [0, 1]) for (const [x, y] of [[QX(1500), 7800], [MX(QX(1500)), 7800], [QX(1500), 8800], [MX(QX(1500)), 8800], [WW / 2 - 350, 8520], [WW / 2 + 350, 8520]]) DEC.fires.push({ x, y: t ? MY(y) : y, team: t });
    for (const L of LANES) for (let s = 200; s < L.total; s += 420) { const p = laneAt(L, s); DEC.lamps.push({ x: p[0], y: p[1], z: 'pole', pole: true, col: L.col }); }

    /* small repeating textures (one tile each, used as canvas patterns) */
    const TILE = {};
    function tile(name) {
      if (TILE[name]) return TILE[name];
      const S = name === 'cobble' || name === 'brick' || name === 'plank' ? 64 : name === 'slab' ? 80 : name === 'stone' ? 100 : 128, cv = mkc(S, S), x = cv.getContext('2d'), R = (a, b, k) => hash(a, b, k + name.length * 31);
      const speck = (n, a, b, c1, c2, sz) => { for (let i = 0; i < n; i++) { x.fillStyle = R(i, 1, a) < .5 ? c1 : c2; const s = sz * (.5 + R(i, 2, b)); x.fillRect(R(i, 3, a) * S, R(i, 4, b) * S, s, s); } };
      if (name === 'asph') { x.fillStyle = '#808080'; x.fillRect(0, 0, S, S); speck(1400, 1, 2, 'rgba(0,0,0,.22)', 'rgba(255,255,255,.12)', 2); x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 1; for (let k = 0; k < 3; k++) { x.beginPath(); let px = R(k, 9, 1) * S, py = R(k, 9, 2) * S; x.moveTo(px, py); for (let j = 0; j < 5; j++) { px += (R(k, j, 3) - .5) * 30; py += (R(k, j, 4) - .5) * 30; x.lineTo(px, py); } x.stroke(); } }
      else if (name === 'slab') { x.fillStyle = '#808080'; x.fillRect(0, 0, S, S); speck(300, 5, 6, 'rgba(0,0,0,.12)', 'rgba(255,255,255,.12)', 2); x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(0, 0, S, 2); x.fillRect(0, 0, 2, S); x.fillStyle = 'rgba(255,255,255,.1)'; x.fillRect(0, 2, S, 1); x.fillRect(2, 0, 1, S); }
      else if (name === 'cobble') { x.fillStyle = '#555'; x.fillRect(0, 0, S, S); for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { const ox = (r % 2) * 7 + c * 14 - 3, oy = r * 16 + 8, v = 105 + R(r, c, 1) * 50; x.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; x.beginPath(); x.ellipse(ox + 7, oy, 6.2, 6.5, 0, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,.2)'; x.beginPath(); x.ellipse(ox + 5.5, oy - 2, 3, 2.5, 0, 0, TAU); x.fill(); } }
      else if (name === 'brick') { x.fillStyle = '#555'; x.fillRect(0, 0, S, S); for (let r = 0; r < 8; r++) for (let c = -1; c < 4; c++) { const ox = c * 20 + (r % 2) * 10, v = 110 + R(r, c, 2) * 40; x.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; x.fillRect(ox + 1, r * 8 + 1, 18, 6); } }
      else if (name === 'grass') { x.fillStyle = '#808080'; x.fillRect(0, 0, S, S); for (let i = 0; i < 700; i++) { const v = R(i, 7, 1); x.strokeStyle = v < .5 ? 'rgba(0,0,0,.18)' : 'rgba(255,255,255,.14)'; x.lineWidth = 1.2; const gx = R(i, 8, 2) * S, gy = R(i, 9, 3) * S; x.beginPath(); x.moveTo(gx, gy); x.lineTo(gx + (R(i, 1, 4) - .5) * 4, gy - 4 - R(i, 2, 5) * 4); x.stroke(); } }
      else if (name === 'plank') { x.fillStyle = '#808080'; x.fillRect(0, 0, S, S); for (let r = 0; r < 6; r++) { const v = R(r, 0, 1) * .14 - .07; x.fillStyle = v > 0 ? 'rgba(255,255,255,' + v + ')' : 'rgba(0,0,0,' + (-v) + ')'; x.fillRect(0, r * 10.67, S, 10.67); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, r * 10.67, S, 1.5); x.fillRect(R(r, 1, 2) * S, r * 10.67, 1.5, 10.67); x.fillStyle = 'rgba(0,0,0,.4)'; circ(x, R(r, 2, 3) * S, r * 10.67 + 5, 1); } }
      else if (name === 'stone') { x.fillStyle = '#808080'; x.fillRect(0, 0, S, S); speck(250, 8, 9, 'rgba(0,0,0,.08)', 'rgba(255,255,255,.12)', 2); x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 1.5; x.strokeRect(.75, .75, 49, 49); x.strokeRect(50.75, .75, 49, 49); x.strokeRect(.75, 50.75, 49, 49); x.strokeRect(50.75, 50.75, 49, 49); }
      else if (name === 'tar') { x.fillStyle = '#808080'; x.fillRect(0, 0, S, S); speck(900, 3, 4, 'rgba(0,0,0,.14)', 'rgba(255,255,255,.08)', 2.5); for (let k = 0; k < 4; k++) { x.fillStyle = 'rgba(0,0,0,.08)'; circ(x, R(k, 5, 6) * S, R(k, 6, 7) * S, 8 + R(k, 7, 8) * 14); } }
      return TILE[name] = cv;
    }
    /* fill a rect with a flat colour, then a texture multiplied over it */
    function texFill(x, name, col, rx, ry, rw, rh, alpha = .55) { x.fillStyle = col; x.fillRect(rx, ry, rw, rh); const p = x.createPattern(tile(name), 'repeat'); x.save(); x.globalAlpha = alpha; x.globalCompositeOperation = 'overlay'; x.fillStyle = p; x.fillRect(rx, ry, rw, rh); x.restore(); }
    const GROUND = { dock: ['asph', '#3c3a37'], neon: ['asph', '#2b2830'], park: ['asph', '#3a3934'], lot: ['asph', '#3f3830'], plaza: ['stone', '#8a8274'], lantern: ['brick', '#5a3a32'], theater: ['asph', '#2e2930'], baseA: ['cobble', '#6a5e50'], baseB: ['cobble', '#545d6a'] };
    let SHM = null;
    function getChunk(i, j) {
      const k = i + j * 64; let c = chunks.get(k); if (c) { chunks.delete(k); chunks.set(k, c); return c; }
      if (chunkBudget <= 0) return null; chunkBudget--;
      c = mkc(CHK * chunkK, CHK * chunkK); const x = c.getContext('2d'); x.scale(chunkK, chunkK); x.translate(-i * CHK, -j * CHK); paintArea(x, i * CHK, j * CHK);
      chunks.set(k, c); if (chunks.size > 16) chunks.delete(chunks.keys().next().value); return c;
    }
    const near2 = (o, X, Y, m) => o.x > X - m && o.x < X + CHK + m && o.y > Y - m && o.y < Y + CHK + m;
    function paintArea(x, X, Y) {
      x.save(); x.beginPath(); x.rect(X, Y, CHK, CHK); x.clip();
      const c0 = Math.floor(X / C) - 1, c1 = Math.floor((X + CHK) / C) + 1, r0 = Math.floor(Y / C) - 1, r1 = Math.floor((Y + CHK) / C) + 1, S = SCELL, RF = (cx, cy) => cx >= 0 && cy >= 0 && cx < MW && cy < MH && ROOF[cy * MW + cx] > 0;
      /* 1. ground */
      for (let cy = r0; cy <= r1; cy++) for (let cx = c0; cx <= c1; cx++) {
        const v = S(cx, cy), px = cx * C, py = cy * C, mx = px + 50, my = py + 50;
        if (v === 1 || (v === 0 && RF(cx, cy))) { x.fillStyle = '#191614'; x.fillRect(px, py, C, C); continue; }
        if (v === 2) { paintWater(x, cx, cy); continue; }
        const z = zoneAt(mx, my); let [tn, col] = GROUND[z] || GROUND.dock;
        if (inPitA(mx, my)) { tn = 'cobble'; col = '#36423a'; }
        else if (z === 'dock' && cx % 50 === 4) { tn = 'plank'; col = '#6e5236'; }
        else if (z === 'park' && cx === 45) { tn = 'grass'; col = '#43603a'; }
        else if (z === 'park' && Math.min(...LANES.map(L => laneProj(L, mx, my)[1])) > 240) { tn = 'asph'; col = '#7a6e5a'; }
        texFill(x, tn, col, px, py, C, C);
        if (z === 'park' && cx === 45) { x.fillStyle = '#9d907a'; x.beginPath(); x.moveTo(px + 30 + Math.sin(cy) * 8, py); x.lineTo(px + 70 + Math.sin(cy) * 8, py); x.lineTo(px + 70 + Math.sin(cy + 1) * 8, py + C); x.lineTo(px + 30 + Math.sin(cy + 1) * 8, py + C); x.fill(); }
      }
      /* the Grand Circle and the base floors: concentric art-deco paving */
      const ringFloor = (cxp, cyp, R0, cols, rays) => { if (cxp + R0 < X || cxp - R0 > X + CHK || cyp + R0 < Y || cyp - R0 > Y + CHK) return; x.save(); x.beginPath(); for (let cy = r0; cy <= r1; cy++) for (let cx = c0; cx <= c1; cx++) if (S(cx, cy) === 0 && !inPitA(cx * C + 50, cy * C + 50)) x.rect(cx * C, cy * C, C, C); x.clip(); for (let r = R0, k = 0; r > 20; r -= 38, k++) { x.fillStyle = cols[k % cols.length]; circ(x, cxp, cyp, r); } if (rays) { x.strokeStyle = rays; x.lineWidth = 4; for (let a = 0; a < 24; a++) { const b = a / 24 * TAU; x.beginPath(); x.moveTo(cxp + Math.cos(b) * 60, cyp + Math.sin(b) * 60); x.lineTo(cxp + Math.cos(b) * R0, cyp + Math.sin(b) * R0); x.stroke(); } } const p = x.createPattern(tile('stone'), 'repeat'); x.globalAlpha = .35; x.globalCompositeOperation = 'overlay'; x.fillStyle = p; x.fillRect(cxp - R0, cyp - R0, R0 * 2, R0 * 2); x.restore(); };
      ringFloor(PIT[0], PIT[1], 700, ['#5a5450', '#6e675f', '#4c4642'], 'rgba(30,26,24,.35)');
      ringFloor(IDOL[0][0], IDOL[0][1], 520, ['#665846', '#716250', '#5e5242', '#7e6a48'], 'rgba(242,179,61,.22)');
      ringFloor(IDOL[1][0], IDOL[1][1], 520, ['#4c5462', '#56606e', '#464e5a', '#4e6280'], 'rgba(90,180,255,.22)');
      /* 2. sidewalks and curbs */
      for (let cy = r0; cy <= r1; cy++) for (let cx = c0; cx <= c1; cx++) {
        if (S(cx, cy) !== 0 || RF(cx, cy)) continue; const px = cx * C, py = cy * C, z = zoneAt(px + 50, py + 50); if (inPitA(px + 50, py + 50)) continue;
        const SW = 22, scol = z === 'plaza' || z === 'baseA' || z === 'baseB' ? '#8f8778' : z === 'lantern' ? '#7d6a60' : '#7a746c';
        const rects = []; const N = S(cx, cy - 1) === 1, So = S(cx, cy + 1) === 1, Wt = S(cx - 1, cy) === 1, E = S(cx + 1, cy) === 1;
        if (N) rects.push([px, py, C, SW, 0, 1]); if (So) rects.push([px, py + C - SW, C, SW, 0, -1]); if (Wt) rects.push([px, py, SW, C, 1, 0]); if (E) rects.push([px + C - SW, py, SW, C, -1, 0]);
        if (!N && !Wt && S(cx - 1, cy - 1) === 1) rects.push([px, py, SW, SW, 0, 0]); if (!N && !E && S(cx + 1, cy - 1) === 1) rects.push([px + C - SW, py, SW, SW, 0, 0]);
        if (!So && !Wt && S(cx - 1, cy + 1) === 1) rects.push([px, py + C - SW, SW, SW, 0, 0]); if (!So && !E && S(cx + 1, cy + 1) === 1) rects.push([px + C - SW, py + C - SW, SW, SW, 0, 0]);
        for (const [rx, ry, rw, rh] of rects) z === 'park' ? texFill(x, 'grass', '#3f5e34', rx, ry, rw, rh, .6) : texFill(x, 'slab', scol, rx, ry, rw, rh, .5);
        for (const [rx, ry, rw, rh, nx, ny] of rects) { if (!nx && !ny) continue; x.fillStyle = 'rgba(255,255,255,.18)'; if (ny) x.fillRect(rx, ny > 0 ? ry + rh - 2 : ry, rw, 2); else x.fillRect(nx > 0 ? rx + rw - 2 : rx, ry, 2, rh); x.fillStyle = 'rgba(0,0,0,.35)'; if (ny) x.fillRect(rx, ny > 0 ? ry + rh : ry - 4, rw, 4); else x.fillRect(nx > 0 ? rx + rw : rx - 4, ry, 4, rh); }
      }
      /* 3. street details */
      for (let cy = r0; cy <= r1; cy++) for (let cx = c0; cx <= c1; cx++) {
        if (S(cx, cy) !== 0 || RF(cx, cy)) continue; const px = cx * C, py = cy * C, z = zoneAt(px + 50, py + 50), h = hash(cx, cy, 41); if (inPitA(px + 50, py + 50) || z === 'baseA' || z === 'baseB' || z === 'plaza') continue;
        if (h < .1) { x.fillStyle = 'rgba(0,0,0,.12)'; x.beginPath(); x.ellipse(px + 20 + hash(cx, cy, 42) * 60, py + 20 + hash(cx, cy, 43) * 60, 8 + h * 120, 5 + h * 60, hash(cx, cy, 44) * 3, 0, TAU); x.fill(); }
        else if (h < .26) { x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 6; x.beginPath(); const a = hash(cx, cy, 45) * 3, sx2 = px + 50, sy2 = py + 50; x.moveTo(sx2 - Math.cos(a) * 40, sy2 - Math.sin(a) * 40); x.quadraticCurveTo(sx2, sy2 + 10, sx2 + Math.cos(a) * 40, sy2 + Math.sin(a) * 40); x.stroke(); }
        else if (h > .96 && z !== 'park') { x.fillStyle = '#e8e0cc'; x.save(); x.translate(px + 30 + h * 40, py + 40); x.rotate(h * 9); x.fillRect(-7, -5, 14, 10); x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(-5, -3, 10, 1); x.fillRect(-5, 0, 7, 1); x.restore(); }
        if (z === 'neon' || z === 'theater') { if (hash(cx, cy, 61) < .3) x.drawImage(poolOf(NEONC[Math.floor(hash(cx, cy, 62) * NEONC.length)]), px - 150, py - 150, 300, 300); }
      }
      for (const p of DEC.puddles) { if (!near2(p, X, Y, 80)) continue; x.fillStyle = 'rgba(40,46,64,.32)'; x.beginPath(); x.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, TAU); x.fill(); x.fillStyle = p.c ? hexA(p.c, .16) : 'rgba(200,210,240,.08)'; x.beginPath(); x.ellipse(p.x - p.rx * .1, p.y - p.ry * .1, p.rx * .75, p.ry * .6, 0, 0, TAU); x.fill(); x.strokeStyle = p.c ? hexA(p.c, .5) : 'rgba(220,230,255,.22)'; x.lineWidth = 2; x.beginPath(); x.ellipse(p.x - p.rx * .15, p.y - p.ry * .1, p.rx * .6, p.ry * .45, 0, Math.PI * 1.05, Math.PI * 1.9); x.stroke(); }
      /* worn tyre tracks along every lane */
      for (const L of LANES) { x.save(); x.strokeStyle = 'rgba(0,0,0,.09)'; x.lineWidth = 46; x.lineJoin = 'round'; for (const o of [-95, 95]) { x.beginPath(); L.pts.forEach((p, i) => { const q = L.pts[Math.min(i + 1, L.pts.length - 1)], r = L.pts[Math.max(i - 1, 0)], a = Math.atan2(q[1] - r[1], q[0] - r[0]) + Math.PI / 2; i ? x.lineTo(p[0] + Math.cos(a) * o, p[1] + Math.sin(a) * o) : x.moveTo(p[0] + Math.cos(a) * o, p[1] + Math.sin(a) * o); }); x.stroke(); } x.restore(); }
      /* lane centre lines, crosswalks at the alley mouths, stop lines */
      for (const L of LANES) { x.save(); x.strokeStyle = 'rgba(232,196,96,.7)'; x.lineWidth = 3; x.setLineDash([40, 28]); for (const o of [-5, 5]) { x.beginPath(); L.pts.forEach((p, i) => { const q = L.pts[Math.min(i + 1, L.pts.length - 1)], r = L.pts[Math.max(i - 1, 0)], a = Math.atan2(q[1] - r[1], q[0] - r[0]) + Math.PI / 2; i ? x.lineTo(p[0] + Math.cos(a) * o, p[1] + Math.sin(a) * o) : x.moveTo(p[0] + Math.cos(a) * o, p[1] + Math.sin(a) * o); }); x.stroke(); } x.restore(); }
      for (const [r, c] of [[9, 19], [18, 19], [9, 31], [18, 31], [0, 19], [27, 22]]) for (const [mr, mc] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const col = mc ? MW - 1 - c : c, row0 = mr ? 44 - r - (r === 0 ? 0 : 1) : 45 + r, px = col * C, py = row0 * C; if (px + C < X || px > X + CHK || py + 200 < Y || py > Y + CHK) continue;
        x.fillStyle = 'rgba(232,226,210,.62)'; for (let k = 10; k < 190; k += 22) x.fillRect(px + 14, py + k, 72, 11);
      }
      for (const v of VENTS) { if (!near2(v, X, Y, 60)) continue; x.fillStyle = '#1c1a1a'; circ(x, v.x, v.y, 18); x.strokeStyle = '#555049'; x.lineWidth = 3; x.beginPath(); x.arc(v.x, v.y, 15, 0, TAU); x.stroke(); x.lineWidth = 2; x.beginPath(); for (let k = -9; k <= 9; k += 6) { x.moveTo(v.x + k, v.y - 12); x.lineTo(v.x + k, v.y + 12); } x.stroke(); }
      /* 4. street furniture */
      for (const t of DEC.items) if (near2(t, X, Y, 30)) prop(x, t);
      for (const c of DEC.cars) if (near2(c, X, Y, 60)) car(x, c.x, c.y, c.rot, c.h);
      for (const l of DEC.lamps) if (near2(l, X, Y, 40) && !l.pole) { x.fillStyle = 'rgba(0,0,0,.35)'; circ(x, l.x + 4, l.y + 5, 6); x.fillStyle = '#1e1d1f'; circ(x, l.x, l.y, 6); x.fillStyle = '#3a3836'; circ(x, l.x - 1, l.y - 1, 3.5); }
      /* 5. shadows of buildings and trees, through one mask so overlaps don't double up */
      if (!SHM || SHM.width !== Math.round(CHK * chunkK)) SHM = mkc(CHK * chunkK, CHK * chunkK);
      const sm = SHM.getContext('2d'); sm.setTransform(1, 0, 0, 1, 0, 0); sm.clearRect(0, 0, SHM.width, SHM.height); sm.setTransform(chunkK, 0, 0, chunkK, -X * chunkK, -Y * chunkK); sm.fillStyle = '#000';
      for (const L of LOTS) { if (L.x > X + CHK + 10 || L.y > Y + CHK + 10 || L.x + L.w + 160 < X || L.y + L.h + 160 < Y) continue; if (L.border) continue; const ht = heightOf(L), dx = ht * .55, dy = ht * .75, i = isGrove(L) ? 18 : 4;
        if (isGrove(L)) { const n = Math.floor(L.w * L.h / 2600) + 2; for (let k = 0; k < n; k++) { const t = groveTree(L, k); sm.beginPath(); sm.ellipse(t.x + t.r * .5, t.y + t.r * .7, t.r, t.r * .9, 0, 0, TAU); sm.fill(); } continue; }
        sm.beginPath(); sm.moveTo(L.x + i, L.y + i); sm.lineTo(L.x + L.w - i, L.y + i); sm.lineTo(L.x + L.w - i + dx, L.y + i + dy); sm.lineTo(L.x + L.w - i + dx, L.y + L.h - i + dy); sm.lineTo(L.x + i + dx, L.y + L.h - i + dy); sm.lineTo(L.x + i, L.y + L.h - i); sm.closePath(); sm.fill(); }
      for (const B of BLDS) { if (B.x > X + CHK + 10 || B.y > Y + CHK + 10 || B.x + B.w + 60 < X || B.y + B.h + 60 < Y) continue; const dx = 26, dy = 36; sm.beginPath(); sm.moveTo(B.x + B.w, B.y); sm.lineTo(B.x + B.w + dx, B.y + dy); sm.lineTo(B.x + B.w + dx, B.y + B.h + dy); sm.lineTo(B.x + dx, B.y + B.h + dy); sm.lineTo(B.x, B.y + B.h); sm.lineTo(B.x + B.w, B.y + B.h); sm.closePath(); sm.fill(); }
      for (const t of DEC.trees) if (near2(t, X, Y, 80)) { sm.beginPath(); sm.ellipse(t.x + t.r * .55, t.y + t.r * .75, t.r, t.r * .9, 0, 0, TAU); sm.fill(); }
      x.save(); x.globalAlpha = .42; x.drawImage(SHM, X, Y, CHK, CHK); x.restore();
      /* 6. buildings */
      for (const L of LOTS) { if (L.x > X + CHK + 16 || L.y > Y + CHK + 16 || L.x + L.w < X - 16 || L.y + L.h < Y - 16) continue; paintLot(x, L); }
      for (const B of BLDS) { if (B.x > X + CHK || B.y > Y + CHK || B.x + B.w < X || B.y + B.h < Y) continue; paintInside(x, B); }
      for (const f of DEC.fires) if (near2(f, X, Y, 40)) { x.fillStyle = 'rgba(0,0,0,.35)'; circ(x, f.x + 8, f.y + 11, 17); x.fillStyle = '#2a2420'; circ(x, f.x, f.y, 17); x.fillStyle = f.team ? '#4a6fa0' : '#a8823a'; circ(x, f.x, f.y, 14); x.fillStyle = '#1a1210'; circ(x, f.x, f.y, 10); }
      for (const t of DEC.trees) if (near2(t, X, Y, 60)) { x.fillStyle = '#3a3026'; x.fillRect(t.x - 14, t.y - 14, 28, 28); x.fillStyle = '#2a2018'; x.fillRect(t.x - 11, t.y - 11, 22, 22); treeTop(x, t.x, t.y, t.r, t.h); }
      /* 7. water extras: piers, boats, the pond, the pit */
      for (let cy = r0; cy <= r1; cy++) for (let cx = c0; cx <= c1; cx++) {
        if (S(cx, cy) !== 2) continue; const px = cx * C, py = cy * C;
        if (px > WW / 2 - 450 && px < WW / 2 + 450 && py > 4150 && py < 4850) { railing(x, cx, cy); continue; }
        if (px < WW / 2 && cx === 3 && cy % 6 === 1) { pier(x, px - 200, py + 30, 300, 40); }
        if (px < WW / 2 && cx === 2 && cy % 11 === 5) boat(x, px + 50, py + 40, hash(cx, cy, 31));
        if (px > WW / 2 && cx === MW - 3 && cy % 13 === 6) rowboat(x, px + 50, py + 50, hash(cx, cy, 35));
      }
      if (near2({ x: PIT[0], y: PIT[1] }, X, Y, 420)) pitArt(x);
      for (const f of FOUNTAINS) if (near2(f, X, Y, f.r + 40)) fountain(x, f.x, f.y, f.r);
      /* 7b. the spawn decks: a raised round deck behind each Idol with a cable to every lane */
      for (let t = 0; t < 2; t++) { const [sxp, syp] = SPAWN[t], up = t ? 1 : -1, tc = TCOL[t]; if (!near2({ x: sxp, y: syp }, X, Y, DECK_R + 800)) continue;
        x.save(); x.fillStyle = 'rgba(0,0,0,.35)'; circ(x, sxp + 22, syp + 28, DECK_R - 70); const gd = x.createRadialGradient(sxp, syp, 20, sxp, syp, DECK_R - 70); gd.addColorStop(0, shade(tc, -.35)); gd.addColorStop(.6, shade(tc, -.62)); gd.addColorStop(1, '#1a1612'); x.fillStyle = gd; circ(x, sxp, syp, DECK_R - 70);
        x.strokeStyle = '#2a241c'; x.lineWidth = 16; x.beginPath(); x.arc(sxp, syp, DECK_R - 78, 0, TAU); x.stroke(); x.strokeStyle = hexA(tc, .8); x.lineWidth = 4; x.beginPath(); x.arc(sxp, syp, DECK_R - 78, 0, TAU); x.stroke();
        x.strokeStyle = hexA('#f4ead0', .25); x.lineWidth = 2; for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; x.beginPath(); x.moveTo(sxp + Math.cos(a) * 70, syp + Math.sin(a) * 70); x.lineTo(sxp + Math.cos(a) * (DECK_R - 90), syp + Math.sin(a) * (DECK_R - 90)); x.stroke(); }
        x.fillStyle = hexA(tc, .5); circ(x, sxp, syp, 64); x.fillStyle = '#f4ead0'; circ(x, sxp, syp, 22);
        for (let li = 0; li < 3; li++) { const L = LANES[li], q = laneAt(L, laneStart(t, li)), a = [-2.75, -1.95, -.4][li] * (t ? -1 : 1), bx = sxp + Math.cos(a) * (DECK_R - 110), by = syp + Math.sin(a) * (DECK_R - 110);
          x.fillStyle = '#15130f'; circ(x, bx, by, 34); x.fillStyle = L.col; circ(x, bx, by, 24); x.fillStyle = 'rgba(255,255,255,.35)'; circ(x, bx - 6, by - 6, 8);
          x.lineCap = 'round'; x.strokeStyle = 'rgba(0,0,0,.28)'; x.lineWidth = 6; x.beginPath(); x.moveTo(bx + 26, by + 34); x.lineTo(q[0] + 26, q[1] + 34); x.stroke(); x.strokeStyle = '#141316'; x.lineWidth = 5; x.beginPath(); x.moveTo(bx, by); x.lineTo(q[0], q[1]); x.stroke(); x.strokeStyle = hexA(L.col, .75); x.lineWidth = 2; x.stroke(); }
        x.restore(); }
      /* 8. ziplines (overhead: cable shadow, cable, poles) */
      for (const L of LANES) {
        x.save(); x.lineCap = 'round'; x.lineJoin = 'round';
        x.strokeStyle = 'rgba(0,0,0,.28)'; x.lineWidth = 6; x.beginPath(); L.pts.forEach((p, i) => i ? x.lineTo(p[0] + 26, p[1] + 34) : x.moveTo(p[0] + 26, p[1] + 34)); x.stroke();
        x.strokeStyle = '#141316'; x.lineWidth = 5; x.beginPath(); L.pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke();
        x.strokeStyle = hexA(L.col, .6); x.lineWidth = 1.6; x.stroke();
        for (let s = 200; s < L.total; s += 420) { const p = laneAt(L, s); if (!near2({ x: p[0], y: p[1] }, X, Y, 40)) continue; x.fillStyle = 'rgba(0,0,0,.35)'; circ(x, p[0] + 10, p[1] + 13, 12); x.fillStyle = '#121112'; circ(x, p[0], p[1], 12); x.fillStyle = shade(L.col, -.35); circ(x, p[0], p[1], 8); x.fillStyle = 'rgba(255,255,255,.4)'; circ(x, p[0] - 2.5, p[1] - 2.5, 3); }
        x.restore();
      }
      /* newsstands */
      for (const s of STANDS) { if (Math.abs(s[0] - X - 250) > 400 || Math.abs(s[1] - Y - 250) > 400) continue; newsstand(x, s[0], s[1]); }
      x.restore();
    }
    function paintWater(x, cx, cy) {
      const px = cx * C, py = cy * C, mx = px + 50, my = py + 50;
      if (mx > WW / 2 - 450 && mx < WW / 2 + 450 && my > 4150 && my < 4850) { texFill(x, 'cobble', '#36423a', px, py, C, C); return; }
      const pond = mx > WW / 2, shore = pond ? MW - 1 - cx : cx, depth = clamp((4 - shore) / 3, 0, 1);
      const g = x.createLinearGradient(pond ? px + C : px, 0, pond ? px : px + C, 0);
      if (pond) { g.addColorStop(0, depth > .9 ? '#1d4a48' : '#255a56'); g.addColorStop(1, shore === 3 ? '#3a7a6a' : '#255a56'); }
      else { g.addColorStop(0, depth > .9 ? '#132c3a' : '#18384a'); g.addColorStop(1, shore === 3 ? '#2a5868' : '#18384a'); }
      x.fillStyle = g; x.fillRect(px, py, C, C);
      x.strokeStyle = pond ? 'rgba(190,240,220,.13)' : 'rgba(180,220,240,.12)'; x.lineWidth = 2.5;
      for (let k = 0; k < 4; k++) { const wy = py + 12 + k * 25 + hash(cx, cy, k) * 8, wx = px + hash(cx, cy, k + 9) * 40; x.beginPath(); x.moveTo(wx, wy); x.quadraticCurveTo(wx + 15, wy - 5, wx + 30, wy); x.quadraticCurveTo(wx + 45, wy + 5, wx + 60, wy); x.stroke(); }
      if (shore === 3) { x.strokeStyle = 'rgba(240,248,255,.35)'; x.lineWidth = 3; x.setLineDash([10, 8]); x.beginPath(); const ex = pond ? px + 4 : px + C - 4; x.moveTo(ex, py); x.lineTo(ex, py + C); x.stroke(); x.setLineDash([]); }
      if (pond) {
        if (shore === 3) { x.strokeStyle = '#4f7a3a'; x.lineWidth = 2; for (let k = 0; k < 7; k++) { const rx = px + 6 + hash(cx, cy, 50 + k) * 18, ry = py + hash(cx, cy, 60 + k) * 100; x.beginPath(); x.moveTo(rx, ry); x.lineTo(rx - 4, ry - 12); x.moveTo(rx, ry); x.lineTo(rx + 3, ry - 10); x.stroke(); } }
        for (let k = 0; k < 3; k++) if (hash(cx, cy, 70 + k) < .45) { const lx = px + 20 + hash(cx, cy, 80 + k) * 60, ly = py + 20 + hash(cx, cy, 90 + k) * 60, r = 8 + hash(cx, cy, 95 + k) * 6; x.fillStyle = '#3f7a3a'; x.beginPath(); x.moveTo(lx, ly); x.arc(lx, ly, r, .4, TAU - .1); x.closePath(); x.fill(); x.fillStyle = 'rgba(255,255,255,.12)'; circ(x, lx - 2, ly - 2, r * .4); if (hash(cx, cy, 99 + k) < .3) { x.fillStyle = '#f0c0d8'; circ(x, lx + 3, ly - 3, 3.5); x.fillStyle = '#fff0b0'; circ(x, lx + 3, ly - 3, 1.4); } }
      }
    }
    function railing(x, cx, cy) {
      const px = cx * C, py = cy * C; texFill(x, 'cobble', '#36423a', px, py, C, C);
      const vert = SCELL(cx, cy - 1) === 2 || SCELL(cx, cy + 1) === 2;
      x.fillStyle = 'rgba(0,0,0,.35)'; vert ? x.fillRect(px + 46, py, 14, C) : x.fillRect(px, py + 46, C, 14);
      x.fillStyle = '#5c5a56'; vert ? x.fillRect(px + 40, py, 12, C) : x.fillRect(px, py + 40, C, 12);
      x.fillStyle = '#8a8680'; vert ? x.fillRect(px + 40, py, 4, C) : x.fillRect(px, py + 40, C, 4);
      x.fillStyle = '#2a2826'; for (let k = 10; k < 100; k += 30) { vert ? circ(x, px + 46, py + k, 7) : circ(x, px + k, py + 46, 7); }
      x.fillStyle = '#c8a24a'; for (let k = 10; k < 100; k += 30) { vert ? circ(x, px + 45, py + k - 1, 3) : circ(x, px + k - 1, py + 45, 3); }
    }
    const FOUNTAINS = [{ x: QX(1400), y: MY(5500), r: 120 }, { x: QX(1850), y: MY(6850), r: 80 }, { x: QX(1000), y: MY(5950), r: 70 }];
    function fountain(x, fx, fy, r) {
      x.fillStyle = 'rgba(0,0,0,.35)'; circ(x, fx + r * .25, fy + r * .35, r);
      x.fillStyle = '#9a9080'; x.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + Math.PI / 8; x.lineTo(fx + Math.cos(a) * r, fy + Math.sin(a) * r); } x.closePath(); x.fill();
      x.fillStyle = '#c8bea8'; x.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + Math.PI / 8; x.lineTo(fx + Math.cos(a) * r * .92 - 2, fy + Math.sin(a) * r * .92 - 2); } x.closePath(); x.fill();
      const g = x.createRadialGradient(fx - r * .2, fy - r * .2, 4, fx, fy, r * .82); g.addColorStop(0, '#5aa0b0'); g.addColorStop(1, '#244a5a'); x.fillStyle = g; x.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + Math.PI / 8; x.lineTo(fx + Math.cos(a) * r * .8, fy + Math.sin(a) * r * .8); } x.closePath(); x.fill();
      x.strokeStyle = 'rgba(230,245,255,.35)'; x.lineWidth = 2; for (let k = 1; k < 4; k++) { x.beginPath(); x.arc(fx, fy, r * .2 * k + 6, 0, TAU); x.stroke(); }
      x.fillStyle = '#b8ae98'; circ(x, fx, fy, r * .22); x.fillStyle = '#d8d0bc'; circ(x, fx - 2, fy - 2, r * .15); x.fillStyle = '#e8f4ff'; circ(x, fx - 2, fy - 2, r * .06);
      x.fillStyle = 'rgba(255,215,90,.75)'; for (let k = 0; k < 7; k++) circ(x, fx + Math.cos(k * 2.3) * r * .55, fy + Math.sin(k * 2.3) * r * .5, 2);
    }
    function pitArt(x) {
      const [cx, cy] = PIT; x.save();
      const g = x.createRadialGradient(cx, cy, 20, cx, cy, 260); g.addColorStop(0, 'rgba(30,50,26,.75)'); g.addColorStop(.7, 'rgba(36,52,34,.45)'); g.addColorStop(1, 'rgba(36,52,34,0)'); x.fillStyle = g; circ(x, cx, cy, 260);
      x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = 4; for (let k = -2; k <= 2; k++) { x.beginPath(); x.moveTo(cx - 170, cy + k * 60); x.lineTo(cx + 170, cy + k * 60); x.stroke(); x.beginPath(); x.moveTo(cx + k * 60, cy - 170); x.lineTo(cx + k * 60, cy + 170); x.stroke(); }
      x.fillStyle = 'rgba(120,210,90,.16)'; for (let k = 0; k < 14; k++) { const a = hash(k, 3, 7) * TAU, d = hash(k, 4, 7) * 190; x.beginPath(); x.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 20 + hash(k, 5, 7) * 30, 10 + hash(k, 6, 7) * 14, a, 0, TAU); x.fill(); }
      x.fillStyle = '#2c2a28'; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { x.fillRect(cx + a * 240 - 22, cy + b * 240 - 22, 44, 44); x.fillStyle = '#121212'; x.fillRect(cx + a * 240 - 16, cy + b * 240 - 16, 32, 32); x.fillStyle = 'rgba(140,220,90,.25)'; circ(x, cx + a * 240, cy + b * 240, 10); x.fillStyle = '#2c2a28'; }
      x.restore();
    }
    function groveTree(L, k) { const i = 18; return { x: L.x + i + 18 + hash(L.x, L.y, 40 + k) * (L.w - 2 * i - 36), y: L.y + i + 18 + hash(L.x, L.y, 80 + k) * (L.h - 2 * i - 36), r: 24 + hash(L.x, L.y, 120 + k) * 18, h: hash(L.x, L.y, 160 + k) }; }
    function treeTop(x, tx, ty, r, h) {
      const autumn = h > .86, base = autumn ? ['#7a3a1e', '#a8542a', '#d08a3a'] : h > .5 ? ['#244f2a', '#356a34', '#4f8a3e'] : ['#2b5a30', '#3e7a3a', '#5e9a46'];
      x.fillStyle = base[0]; for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + h * 5; circ(x, tx + Math.cos(a) * r * .45, ty + Math.sin(a) * r * .45, r * .58); } circ(x, tx, ty, r * .7);
      x.fillStyle = base[1]; for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + h * 3; circ(x, tx + Math.cos(a) * r * .32 - r * .1, ty + Math.sin(a) * r * .32 - r * .12, r * .45); }
      x.fillStyle = base[2]; for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + h * 7; circ(x, tx + Math.cos(a) * r * .22 - r * .22, ty + Math.sin(a) * r * .22 - r * .25, r * .26); }
      x.fillStyle = 'rgba(255,255,230,.14)'; circ(x, tx - r * .35, ty - r * .38, r * .16);
    }
    function prop(x, t) {
      x.save(); x.translate(t.x, t.y);
      if (t.t === 'hydrant') { x.fillStyle = 'rgba(0,0,0,.35)'; circ(x, 3, 4, 7); x.fillStyle = '#9e2a22'; circ(x, 0, 0, 7); x.fillStyle = '#d6463a'; circ(x, -1, -1, 4.5); x.fillStyle = '#f0c0a0'; circ(x, -2, -2, 1.5); x.fillStyle = '#9e2a22'; x.fillRect(-10, -2, 20, 4); }
      else if (t.t === 'mailbox') { x.rotate(t.rot); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(-8, -5, 20, 16); x.fillStyle = '#1f4a8a'; rr(x, -10, -8, 20, 16, 7); x.fill(); x.fillStyle = '#3a6ab0'; rr(x, -8, -7, 16, 6, 3); x.fill(); x.fillStyle = '#e8e0cc'; x.fillRect(-4, 2, 8, 2); }
      else if (t.t === 'trash') { x.fillStyle = 'rgba(0,0,0,.35)'; circ(x, 3, 4, 9); x.fillStyle = '#5a5e60'; circ(x, 0, 0, 9); x.strokeStyle = '#3a3c3e'; x.lineWidth = 1.5; x.beginPath(); x.arc(0, 0, 6, 0, TAU); x.stroke(); x.fillStyle = '#7a7e80'; circ(x, -1.5, -1.5, 3); }
      else if (t.t === 'newsbox') { x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(-6, -5, 16, 14); x.fillStyle = t.c; x.fillRect(-8, -8, 16, 14); x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(-5, -5, 10, 6); }
      x.restore();
    }
    function car(x, cx, cy, rot, h) {
      const cols = ['#e8dcc0', '#8fc9c0', '#c8463c', '#7fae8a', '#e6b84a', '#3a4a6a', '#d79fb4', '#efe9de'], cab = h < .2, col = cab ? '#f2c230' : cols[Math.floor(h * 8) % 8];
      x.save(); x.translate(cx, cy); x.fillStyle = 'rgba(0,0,0,.4)'; x.save(); x.translate(10, 13); x.rotate(rot + (h > .5 ? Math.PI : 0)); rr(x, -38, -16, 76, 32, 12); x.fill(); x.restore();
      x.rotate(rot + (h > .5 ? Math.PI : 0));
      x.fillStyle = shade(col, -.35); rr(x, -39, -17, 78, 34, 12); x.fill();
      x.fillStyle = col; rr(x, -38, -16, 76, 31, 12); x.fill();
      x.fillStyle = 'rgba(255,255,255,.22)'; rr(x, -34, -14, 68, 7, 4); x.fill();
      if (h > .3 && h < .55 && !cab) { x.fillStyle = '#f2ede0'; rr(x, -12, -11, 26, 22, 5); x.fill(); }
      x.fillStyle = '#1e2a32'; rr(x, -14, -12, 30, 24, 6); x.fill(); x.fillStyle = col; rr(x, -6, -10, 14, 20, 3); x.fill(); x.fillStyle = 'rgba(160,200,230,.35)'; x.fillRect(12, -10, 3, 20);
      x.fillStyle = '#e4e4dc'; x.fillRect(36, -13, 3, 26); x.fillRect(-39, -13, 3, 26); x.fillStyle = '#fff6c8'; circ(x, 37, -10, 2.5); circ(x, 37, 10, 2.5); x.fillStyle = '#c8382c'; x.fillRect(-39, -12, 2, 4); x.fillRect(-39, 8, 2, 4);
      if (cab) { x.fillStyle = '#222'; for (let k = -30; k < 30; k += 8) { x.fillRect(k, -16, 4, 3); x.fillRect(k + 4, 13, 4, 3); } x.fillStyle = '#fff2b0'; x.fillRect(-4, -4, 8, 8); }
      x.restore();
    }
    function boat(x, cx, cy, h) { x.save(); x.translate(cx, cy); x.rotate(h < .5 ? .1 : -.1); x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(10, 14, 30, 72, 0, 0, TAU); x.fill(); x.strokeStyle = 'rgba(230,240,255,.25)'; x.lineWidth = 3; x.beginPath(); x.ellipse(0, 0, 36, 86, 0, 0, TAU); x.stroke(); x.fillStyle = shade(h < .5 ? '#b8392c' : '#2c4c6a', -.3); x.beginPath(); x.moveTo(0, -80); x.quadraticCurveTo(32, -40, 30, 52); x.lineTo(-30, 52); x.quadraticCurveTo(-32, -40, 0, -80); x.fill(); x.fillStyle = h < .5 ? '#b8392c' : '#2c4c6a'; x.beginPath(); x.moveTo(0, -76); x.quadraticCurveTo(28, -40, 26, 48); x.lineTo(-26, 48); x.quadraticCurveTo(-28, -40, 0, -76); x.fill(); x.fillStyle = '#2a2a2a'; for (let k = -1; k <= 1; k += 2) circ(x, k * 26, 20, 5); x.fillStyle = '#e8e0d0'; x.fillRect(-16, -12, 32, 38); x.fillStyle = '#c8c0b0'; x.fillRect(-16, -12, 32, 5); x.fillStyle = '#2a2a2a'; x.fillRect(-7, -30, 14, 16); x.fillStyle = '#d8c060'; x.fillRect(-7, -34, 14, 5); x.fillStyle = 'rgba(255,220,140,.8)'; for (let k = -10; k <= 10; k += 10) x.fillRect(k - 3, 2, 6, 6); x.restore(); }
    function rowboat(x, cx, cy, h) { x.save(); x.translate(cx, cy); x.rotate(h * 2); x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.ellipse(6, 8, 14, 34, 0, 0, TAU); x.fill(); x.fillStyle = '#8a5a34'; x.beginPath(); x.ellipse(0, 0, 14, 34, 0, 0, TAU); x.fill(); x.fillStyle = '#b07a48'; x.beginPath(); x.ellipse(0, 0, 10, 29, 0, 0, TAU); x.fill(); x.fillStyle = '#6a4224'; x.fillRect(-10, -6, 20, 4); x.fillRect(-10, 10, 20, 4); x.strokeStyle = '#5a3a20'; x.lineWidth = 3; x.beginPath(); x.moveTo(-30, -2); x.lineTo(30, 6); x.stroke(); x.restore(); }
    function pier(x, px, py, w, h) { x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(px + 10, py + 14, w, h); texFill(x, 'plank', '#6e5236', px, py, w, h, .6); x.fillStyle = '#3a2a1a'; for (let k = 10; k < w; k += 46) { circ(x, px + k, py + 3, 5); circ(x, px + k, py + h - 3, 5); } x.fillStyle = '#d8d0c0'; circ(x, px + 30, py + h / 2, 3); x.strokeStyle = '#c8b890'; x.lineWidth = 2; x.beginPath(); x.moveTo(px + 30, py + h / 2); x.quadraticCurveTo(px + 10, py + h + 20, px - 20, py + h + 30); x.stroke(); }
    function newsstand(x, sx2, sy2) {
      x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(sx2 - 34, sy2 - 14, 100, 62);
      x.fillStyle = '#244a34'; x.fillRect(sx2 - 50, sy2 - 32, 100, 60); x.fillStyle = '#2f5f42'; x.fillRect(sx2 - 46, sy2 - 28, 92, 26);
      x.fillStyle = '#c94a3a'; x.fillRect(sx2 - 52, sy2 - 36, 104, 10); x.fillStyle = '#e8d8b8'; for (let k = -48; k < 48; k += 12) x.fillRect(sx2 + k, sy2 - 26, 6, 4);
      const cc = ['#e7dcc0', '#d9534a', '#4a7fd9', '#f2c94a', '#7ac08a', '#e7dcc0', '#c38bff'];
      for (let k = 0; k < 7; k++) { x.fillStyle = cc[k]; x.fillRect(sx2 - 44 + k * 13, sy2 + 2, 11, 16); x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(sx2 - 44 + k * 13, sy2 + 6, 11, 2); }
      x.fillStyle = '#d8c8a0'; x.fillRect(sx2 - 50, sy2 + 22, 100, 6);
    }
    let LAMPG = null;
    function lampGlow() { if (!LAMPG) { LAMPG = mkc(128, 128); const g = LAMPG.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,206,130,.55)'); gr.addColorStop(.35, 'rgba(255,190,110,.2)'); gr.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); } return LAMPG; }
    const POOLS = {}; const poolOf = c => { if (POOLS[c]) return POOLS[c]; const cv = mkc(128, 128), g = cv.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, hexA(c, .26)); gr.addColorStop(1, hexA(c, 0)); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return POOLS[c] = cv; };

    /* ---------- roofs ---------- */
    function paintLot(x, L) {
      const { z, s } = L, i = 4, X = L.x + i, Y = L.y + i, w = L.w - i * 2, h = L.h - i * 2, H1 = k => hash(L.x, L.y, k), vert = h > w;
      /* a flat roof with a parapet lit from the north-west */
      const roof = (c, tex = 'tar') => { x.fillStyle = shade(c, -.45); x.fillRect(X, Y, w, h); texFill(x, tex, c, X + 6, Y + 6, w - 12, h - 12, .5); x.fillStyle = shade(c, .28); x.fillRect(X, Y, w, 4); x.fillRect(X, Y, 4, h); x.fillStyle = shade(c, -.6); x.fillRect(X, Y + h - 3, w, 3); x.fillRect(X + w - 3, Y, 3, h); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(X + 6, Y + 6, w - 12, 3); x.fillRect(X + 6, Y + 6, 3, h - 12); };
      /* a hip roof: four slopes, light on the north and west faces */
      const hip = (c, rx = X, ry = Y, rw = w, rh = h, lines) => { const r = Math.min(rw, rh) / 2, cxm = rx + rw / 2, cym = ry + rh / 2, tl = [rx, ry], tr = [rx + rw, ry], bl = [rx, ry + rh], br = [rx + rw, ry + rh], horiz = rw >= rh, a1 = horiz ? [rx + r, cym] : [cxm, ry + r], a2 = horiz ? [rx + rw - r, cym] : [cxm, ry + rh - r];
        const face = (pts, k) => { x.fillStyle = shade(c, k); x.beginPath(); pts.forEach((p, j) => j ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill(); };
        if (horiz) { face([tl, tr, a2, a1], .2); face([bl, a1, a2, br], -.32); face([tl, a1, bl], .06); face([tr, br, a2], -.2); } else { face([tl, a1, a2, bl], .08); face([tr, br, a2, a1], -.24); face([tl, tr, a1], .22); face([bl, a2, br], -.34); }
        if (lines) { x.save(); x.strokeStyle = 'rgba(0,0,0,.16)'; x.lineWidth = 1.5; for (let k = 7; k < r; k += 7) { x.strokeRect(rx + k, ry + k, rw - 2 * k, rh - 2 * k); } x.restore(); }
        x.strokeStyle = shade(c, .4); x.lineWidth = 2.5; x.beginPath(); x.moveTo(a1[0], a1[1]); x.lineTo(a2[0], a2[1]); for (const [p, q] of [[tl, a1], [bl, a1], [tr, a2], [br, a2]]) { x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); } x.stroke(); };
      const shadowOf = (ox, oy, ow, oh, ht) => { x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.moveTo(ox + ow, oy); x.lineTo(ox + ow + ht * .55, oy + ht * .75); x.lineTo(ox + ow + ht * .55, oy + oh + ht * .75); x.lineTo(ox + ht * .55, oy + oh + ht * .75); x.lineTo(ox, oy + oh); x.lineTo(ox + ow, oy + oh); x.closePath(); x.fill(); };
      const tower = (tx, ty, r) => { x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(tx + r * .9, ty + r * 1.2, r, r * .95, 0, 0, TAU); x.fill(); x.fillStyle = '#2a2018'; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) x.fillRect(tx + a * r * .7 - 2, ty + b * r * .7 - 2, 4, 4); x.fillStyle = '#5a3a22'; circ(x, tx, ty, r); x.strokeStyle = '#3a2614'; x.lineWidth = 1.5; for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; x.beginPath(); x.moveTo(tx + Math.cos(a) * r * .55, ty + Math.sin(a) * r * .55); x.lineTo(tx + Math.cos(a) * r, ty + Math.sin(a) * r); x.stroke(); } x.strokeStyle = '#2a2a2a'; x.lineWidth = 2; x.beginPath(); x.arc(tx, ty, r * .8, 0, TAU); x.stroke(); const g = x.createRadialGradient(tx - r * .3, ty - r * .3, 1, tx, ty, r * .6); g.addColorStop(0, '#9a6a3e'); g.addColorStop(1, '#5a3a22'); x.fillStyle = g; circ(x, tx, ty, r * .55); x.fillStyle = '#2a2018'; circ(x, tx, ty, 2.5); };
      const ac = (ax, ay) => { shadowOf(ax, ay, 24, 18, 12); x.fillStyle = '#6a6c70'; x.fillRect(ax, ay, 24, 18); x.fillStyle = '#8a8c90'; x.fillRect(ax, ay, 24, 3); x.fillRect(ax, ay, 3, 18); x.fillStyle = '#3a3c40'; circ(x, ax + 12, ay + 10, 6); x.strokeStyle = '#8a8c90'; x.lineWidth = 1; x.beginPath(); x.moveTo(ax + 6, ay + 10); x.lineTo(ax + 18, ay + 10); x.moveTo(ax + 12, ay + 4); x.lineTo(ax + 12, ay + 16); x.stroke(); };
      const sky = (sx2, sy2, sw, sh) => { shadowOf(sx2, sy2, sw, sh, 6); x.fillStyle = '#3a4048'; x.fillRect(sx2, sy2, sw, sh); const g = x.createLinearGradient(sx2, sy2, sx2 + sw, sy2 + sh); g.addColorStop(0, '#a8c4d8'); g.addColorStop(.5, '#5a7088'); g.addColorStop(1, '#3a4a5a'); x.fillStyle = g; x.fillRect(sx2 + 2, sy2 + 2, sw - 4, sh - 4); x.strokeStyle = 'rgba(30,30,40,.6)'; x.lineWidth = 1; for (let k = sx2 + 8; k < sx2 + sw; k += 8) { x.beginPath(); x.moveTo(k, sy2 + 2); x.lineTo(k, sy2 + sh - 2); x.stroke(); } };
      const hut = (hx, hy, hw, hh, c) => { shadowOf(hx, hy, hw, hh, 18); x.fillStyle = shade(c, -.2); x.fillRect(hx, hy, hw, hh); x.fillStyle = shade(c, .15); x.fillRect(hx, hy, hw, 3); x.fillRect(hx, hy, 3, hh); x.fillStyle = '#2a2420'; x.fillRect(hx + hw * .3, hy + hh - 4, hw * .4, 4); };
      const chimney = (cx2, cy2) => { shadowOf(cx2, cy2, 14, 14, 22); x.fillStyle = '#7a3a2c'; x.fillRect(cx2, cy2, 14, 14); x.fillStyle = '#9a5a44'; x.fillRect(cx2, cy2, 14, 3); x.fillStyle = '#1a1414'; x.fillRect(cx2 + 3, cy2 + 4, 8, 7); };
      const escapes = () => { /* fire escapes hang off the street-facing walls */ x.strokeStyle = '#1a1a1c'; x.lineWidth = 2; for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { const ex = dx ? (dx < 0 ? L.x - 2 : L.x + L.w + 2) : L.x, ey = dy ? (dy < 0 ? L.y - 2 : L.y + L.h + 2) : L.y; const cx2 = Math.floor((ex + (dx ? 0 : L.w / 2)) / C), cy2 = Math.floor((ey + (dy ? 0 : L.h / 2)) / C); if (SCELL(cx2, cy2) !== 0 || H1(200 + dx + dy * 3) < .5) continue; const n = Math.floor((dx ? L.h : L.w) / 70); for (let k = 0; k < n; k++) { const t = (k + .5) / n; if (dy) { const fx = L.x + L.w * t - 16, fy = dy < 0 ? L.y - 12 : L.y + L.h; x.fillStyle = 'rgba(20,20,22,.85)'; x.fillRect(fx, fy, 32, 12); x.strokeStyle = '#4a4a4c'; x.lineWidth = 1; for (let q = 3; q < 32; q += 4) { x.beginPath(); x.moveTo(fx + q, fy); x.lineTo(fx + q, fy + 12); x.stroke(); } } else { const fx = dx < 0 ? L.x - 12 : L.x + L.w, fy = L.y + L.h * t - 16; x.fillStyle = 'rgba(20,20,22,.85)'; x.fillRect(fx, fy, 12, 32); x.strokeStyle = '#4a4a4c'; x.lineWidth = 1; for (let q = 3; q < 32; q += 4) { x.beginPath(); x.moveTo(fx, fy + q); x.lineTo(fx + 12, fy + q); x.stroke(); } } } } };
      const laundry = () => { x.strokeStyle = 'rgba(230,230,220,.55)'; x.lineWidth = 1; const ly = Y + h * (.3 + H1(210) * .4); x.beginPath(); x.moveTo(X + 8, ly); x.quadraticCurveTo(X + w / 2, ly + 10, X + w - 8, ly); x.stroke(); const cs = ['#f2ede0', '#d9534a', '#4a7fd9', '#f2c94a', '#e8a0b8']; for (let k = 1; k < 7; k++) { const t = k / 7, lx = X + 8 + (w - 16) * t, yy = ly + Math.sin(t * Math.PI) * 10 * .9; x.fillStyle = cs[Math.floor(hash(L.x + k, L.y, 211) * cs.length)]; x.fillRect(lx - 5, yy, 10, 12); } };
      if (L.border) { roof('#2a2624'); if (H1(1) < .5) tower(X + w * .5, Y + h * .5, 15); return; }
      if (z === 'dock') {
        if (s < .55) { /* warehouse with a sawtooth roof */
          const c = ['#7a4630', '#46666e', '#66625c', '#6e5236'][Math.floor(H1(1) * 4)]; x.fillStyle = shade(c, -.5); x.fillRect(X, Y, w, h);
          const n = Math.max(3, Math.round((vert ? h : w) / 26)), step = (vert ? h : w) / n;
          for (let k = 0; k < n; k++) { const a = k * step; if (vert) { x.fillStyle = shade(c, .12); x.fillRect(X + 3, Y + a + 2, w - 6, step * .55); x.fillStyle = shade(c, -.25); x.fillRect(X + 3, Y + a + 2 + step * .55, w - 6, step * .45 - 2); x.fillStyle = 'rgba(160,190,200,.35)'; x.fillRect(X + 3, Y + a + step * .55, w - 6, 3); } else { x.fillStyle = shade(c, .12); x.fillRect(X + a + 2, Y + 3, step * .55, h - 6); x.fillStyle = shade(c, -.25); x.fillRect(X + a + 2 + step * .55, Y + 3, step * .45 - 2, h - 6); x.fillStyle = 'rgba(160,190,200,.35)'; x.fillRect(X + a + step * .55, Y + 3, 3, h - 6); } }
          x.fillStyle = shade(c, .3); x.fillRect(X, Y, w, 3); x.fillRect(X, Y, 3, h);
        }
        else { /* container yard */
          texFill(x, 'asph', '#55514a', X, Y, w, h, .5); const cc = ['#b5482f', '#2f6f8f', '#c99a2e', '#4a7a4a', '#7a3f6a', '#8a8a8a', '#c86a2a'];
          for (let a = 6; a < (vert ? h : w) - 34; a += 36) for (let b = 6; b < (vert ? w : h) - 22; b += 30) { const col = cc[Math.floor(hash(L.x + a, L.y + b, 3) * cc.length)], stack = hash(L.x + a, L.y + b, 4) < .4 ? 2 : 1, rx = vert ? X + b : X + a, ry = vert ? Y + a : Y + b, rw = vert ? 26 : 32, rh = vert ? 32 : 26;
            shadowOf(rx, ry, rw, rh, 10 * stack); x.fillStyle = shade(col, -.35); x.fillRect(rx, ry, rw, rh); x.fillStyle = shade(col, stack > 1 ? .12 : 0); x.fillRect(rx + 2, ry + 2, rw - 4, rh - 4); x.fillStyle = 'rgba(0,0,0,.28)'; for (let k = 4; k < (vert ? rh : rw) - 2; k += 4) vert ? x.fillRect(rx + 2, ry + k, rw - 4, 1.2) : x.fillRect(rx + k, ry + 2, 1.2, rh - 4); x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(rx + 2, ry + 2, rw - 4, 2); }
          if (H1(6) < .45) { /* a gantry crane */ const gx = vert ? X + w / 2 : X + w * .5, gy = vert ? Y + h * .5 : Y + h / 2; x.fillStyle = 'rgba(0,0,0,.3)'; vert ? x.fillRect(X - 40 + 30, gy - 6 + 40, w + 80, 14) : x.fillRect(gx - 6 + 30, Y - 40 + 40, 14, h + 80); x.fillStyle = '#c8962a'; vert ? x.fillRect(X - 40, gy - 7, w + 80, 14) : x.fillRect(gx - 7, Y - 40, 14, h + 80); x.fillStyle = '#e8b84a'; vert ? x.fillRect(X - 40, gy - 7, w + 80, 3) : x.fillRect(gx - 7, Y - 40, 3, h + 80); x.fillStyle = '#3a3026'; x.fillRect(gx - 10, gy - 10, 20, 20); } }
      } else if (z === 'neon') {
        const c = ['#2e2a36', '#36292c', '#2a3038', '#3a3230', '#30343a'][Math.floor(H1(1) * 5)]; roof(c);
        x.strokeStyle = 'rgba(255,255,255,.07)'; x.lineWidth = 2; x.strokeRect(X + 14, Y + 14, w - 28, h - 28);
        if (s > .3) tower(X + w * (H1(2) < .5 ? .28 : .72), Y + h * (H1(3) < .5 ? .3 : .7), 18);
        hut(X + w * .12, Y + h * .55, 34, 26, c); ac(X + w * .55, Y + h * .18); if (w > 150) ac(X + w * .18, Y + h * .22);
        sky(X + w * .6, Y + h * .55, 30, 22);
        const westSide = L.x + L.w <= WW / 2 - 200, eastSide = L.x >= WW / 2 + 200;
        if (westSide || eastSide) { const bc = NEONC[Math.floor(H1(15) * NEONC.length)], bx = westSide ? X + w - 20 : X + 2, by = Y + h * .12, bh = h * .76; x.fillStyle = '#0e0d10'; x.fillRect(bx - 3, by - 3, 22, bh + 6); const g = x.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, shade(bc, .3)); g.addColorStop(.5, bc); g.addColorStop(1, shade(bc, -.5)); x.fillStyle = g; x.fillRect(bx, by, 16, bh); x.fillStyle = 'rgba(255,255,255,.6)'; for (let k = 0; k < 3; k++) x.fillRect(bx + 3, by + 10 + k * bh / 3, 10, 5); x.fillStyle = hexA(bc, .2); x.fillRect(westSide ? bx + 16 : bx - 46, by, 46, bh); x.fillStyle = '#ffe9a6'; for (let k = 4; k < bh; k += 8) { circ(x, bx - 3, by + k, 1.7); circ(x, bx + 19, by + k, 1.7); } }
      } else if (z === 'park') {
        const cyL = L.y + L.h / 2, third = cyL > 6200 || cyL < 2800 ? (cyL > 4500 ? 0 : 2) : 1;
        if (isGrove(L)) { /* a park grove: lawn, a path, benches, trees */
          x.fillStyle = '#2c4426'; x.fillRect(L.x, L.y, L.w, L.h); texFill(x, 'grass', '#3f5e34', L.x + 6, L.y + 6, L.w - 12, L.h - 12, .6);
          x.strokeStyle = '#8a7e66'; x.lineWidth = 12; x.lineCap = 'round'; x.beginPath(); x.moveTo(L.x + 14, L.y + L.h * (.2 + H1(3) * .6)); x.bezierCurveTo(L.x + L.w * .4, L.y + L.h * H1(4), L.x + L.w * .6, L.y + L.h * (1 - H1(5)), L.x + L.w - 14, L.y + L.h * (.2 + H1(6) * .6)); x.stroke(); x.strokeStyle = '#a89a7e'; x.lineWidth = 8; x.stroke(); x.lineCap = 'butt';
          x.fillStyle = '#6a4a2a'; for (let k = 0; k < 2; k++) { const bx = L.x + 30 + H1(7 + k) * (L.w - 60), by = L.y + 30 + H1(9 + k) * (L.h - 60); x.fillRect(bx, by, 26, 7); x.fillStyle = '#2a2220'; x.fillRect(bx, by + 7, 26, 3); x.fillStyle = '#6a4a2a'; }
          x.fillStyle = '#7a8a5a'; for (let k = 0; k < 6; k++) { circ(x, L.x + 10 + H1(20 + k) * (L.w - 20), L.y + 10 + H1(30 + k) * (L.h - 20), 3); }
          const n = Math.floor(L.w * L.h / 2600) + 2; for (let k = 0; k < n; k++) { const t = groveTree(L, k); treeTop(x, t.x, t.y, t.r, t.h); }
        } else if (third === 2) { /* Ashford College: brick halls with copper hip roofs and a clock tower */
          x.fillStyle = '#5a2a20'; x.fillRect(X, Y, w, h); hip('#5f9e88', X + 4, Y + 4, w - 8, h - 8, true);
          if (s < .75) { const tx = X + w / 2, ty = Y + h / 2; shadowOf(tx - 18, ty - 18, 36, 36, 60); x.fillStyle = '#c8bca0'; x.fillRect(tx - 18, ty - 18, 36, 36); x.fillStyle = '#e8dcc0'; x.fillRect(tx - 18, ty - 18, 36, 4); x.fillStyle = '#f6efdc'; circ(x, tx, ty, 12); x.strokeStyle = '#3a3026'; x.lineWidth = 2; x.beginPath(); x.arc(tx, ty, 12, 0, TAU); x.moveTo(tx, ty); x.lineTo(tx, ty - 9); x.moveTo(tx, ty); x.lineTo(tx + 6, ty + 2); x.stroke(); }
        } else { /* brownstone row: a strip of town houses */
          const n = Math.max(2, Math.round((vert ? h : w) / 46)); for (let k = 0; k < n; k++) { const a = k / n, b = (k + 1) / n, rx = vert ? X : X + w * a, ry = vert ? Y + h * a : Y, rw = vert ? w : w * (b - a), rh = vert ? h * (b - a) : h, c = ['#6b4434', '#5e3c2e', '#74493a', '#6a4030'][(k + Math.floor(H1(1) * 4)) % 4];
            x.fillStyle = shade(c, -.45); x.fillRect(rx, ry, rw, rh); texFill(x, 'tar', c, rx + 3, ry + 3, rw - 6, rh - 6, .45); x.fillStyle = shade(c, .25); x.fillRect(rx, ry, rw, 3); x.fillRect(rx, ry, 3, rh);
            chimney(rx + rw * .15, ry + rh * .18); if (hash(L.x + k, L.y, 5) < .6) sky(rx + rw * .5, ry + rh * .5, 16, 14); if (hash(L.x + k, L.y, 6) < .35) { x.fillStyle = '#3f6a34'; for (let q = 0; q < 4; q++) circ(x, rx + rw * .3 + q * 7, ry + rh * .8, 4); } }
        }
      } else if (z === 'lot') { /* Rag & Bone Lot: crumbling tenements */
        roof(['#3d3a36', '#45403a', '#36332f'][Math.floor(H1(1) * 3)]);
        for (let k = 0; k < 3; k++) { if (H1(10 + k) < .55) { const hx = X + 15 + H1(20 + k) * (w - 50), hy = Y + 15 + H1(30 + k) * (h - 50); x.fillStyle = '#100e0c'; x.beginPath(); x.moveTo(hx, hy); x.lineTo(hx + 30, hy + 6); x.lineTo(hx + 22, hy + 28); x.lineTo(hx - 4, hy + 20); x.fill(); x.strokeStyle = '#5a4a36'; x.lineWidth = 3; x.beginPath(); x.moveTo(hx - 6, hy + 8); x.lineTo(hx + 34, hy + 14); x.moveTo(hx + 2, hy + 24); x.lineTo(hx + 26, hy - 2); x.stroke(); } }
        x.fillStyle = '#6a5a44'; for (let k = 0; k < 2; k++) { const bx = X + 10 + H1(50 + k) * (w - 60); x.save(); x.translate(bx, Y + 14 + k * 24); x.rotate((H1(55 + k) - .5) * .4); x.fillRect(0, 0, 50, 7); x.restore(); }
        if (H1(60) < .5) laundry(); if (H1(61) < .4) hut(X + w * .65, Y + h * .6, 30, 24, '#4a443c');
        x.fillStyle = 'rgba(150,110,220,.07)'; circ(x, X + w / 2, Y + h / 2, Math.min(w, h) * .45);
        escapes();
      } else if (z === 'plaza') { /* Fountain Plaza: limestone civic buildings with domes */
        roof('#a69c86', 'tar'); x.strokeStyle = '#8c826d'; x.lineWidth = 3; x.strokeRect(X + 12, Y + 12, w - 24, h - 24);
        x.fillStyle = '#c8bea6'; for (let k = 14; k < w - 10; k += 18) { circ(x, X + k, Y + 9, 4); circ(x, X + k, Y + h - 9, 4); }
        if (s < .45) { const r = Math.min(w, h) * .3, dx = X + w / 2, dy = Y + h / 2; x.fillStyle = 'rgba(0,0,0,.3)'; circ(x, dx + r * .35, dy + r * .45, r); const g = x.createRadialGradient(dx - r * .35, dy - r * .35, r * .1, dx, dy, r); g.addColorStop(0, '#b8d8c6'); g.addColorStop(.6, '#6f9a86'); g.addColorStop(1, '#3f6456'); x.fillStyle = g; circ(x, dx, dy, r); x.strokeStyle = 'rgba(40,70,60,.6)'; x.lineWidth = 2; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; x.beginPath(); x.moveTo(dx + Math.cos(a) * r * .18, dy + Math.sin(a) * r * .18); x.lineTo(dx + Math.cos(a) * r, dy + Math.sin(a) * r); x.stroke(); } x.fillStyle = '#d8b44a'; circ(x, dx, dy, r * .14); }
        else { ac(X + w * .3, Y + h * .4); x.fillStyle = '#5a5248'; x.fillRect(X + w * .7, Y + h * .3, 3, 3); x.fillStyle = H1(70) < .5 ? '#c94a3a' : '#2f6aa8'; x.fillRect(X + w * .7 + 3, Y + h * .3, 18, 11); }
      } else if (z === 'lantern') { /* Lantern Row: red tiled hip roofs with gold ridges, lantern strings */
        x.fillStyle = '#3a1410'; x.fillRect(X, Y, w, h); hip('#9a3428', X + 2, Y + 2, w - 4, h - 4, true);
        x.fillStyle = '#d9a03a'; for (const [ax, ay] of [[X + 4, Y + 4], [X + w - 4, Y + 4], [X + 4, Y + h - 4], [X + w - 4, Y + h - 4]]) circ(x, ax, ay, 5);
        x.strokeStyle = 'rgba(30,20,20,.8)'; x.lineWidth = 1.5; for (const fy of [.3, .72]) { x.beginPath(); x.moveTo(L.x - 4, Y + h * fy); x.quadraticCurveTo(X + w / 2, Y + h * (fy + .14), L.x + L.w + 4, Y + h * fy); x.stroke(); for (let k = 1; k < 7; k++) { const t = k / 7, lx = X + w * t, ly = Y + h * fy + Math.sin(t * Math.PI) * h * .07; x.fillStyle = 'rgba(255,90,60,.28)'; circ(x, lx, ly + 3, 13); x.fillStyle = '#e8402c'; x.beginPath(); x.ellipse(lx, ly + 4, 5, 6.5, 0, 0, TAU); x.fill(); x.fillStyle = '#ffd36a'; x.fillRect(lx - 2.5, ly - 3, 5, 2); } }
        escapes();
      } else if (z === 'theater') { /* Playhouse Row: dark roofs, fly towers, marquees with bulbs */
        roof('#2a2228'); const fx = X + w * .2, fy = Y + h * .2; shadowOf(fx, fy, w * .45, h * .45, 40); x.fillStyle = '#3a2c34'; x.fillRect(fx, fy, w * .45, h * .45); x.fillStyle = '#4a3a44'; x.fillRect(fx, fy, w * .45, 4); x.fillRect(fx, fy, 4, h * .45);
        if (s < .55) { x.fillStyle = '#5a1e2a'; x.fillRect(X + 4, Y + h - 24, w - 8, 20); x.fillStyle = '#ffe08a'; for (let k = 10; k < w - 6; k += 10) { circ(x, X + k, Y + h - 26, 2.6); circ(x, X + k, Y + h - 2, 2.6); } }
        ac(X + w * .72, Y + h * .25); escapes();
      } else if (z === 'baseA' || z === 'baseB') { /* base walls: crenellated stone, team banners */
        const tc = z === 'baseA' ? 0 : 1; roof('#6a6058', 'tar');
        x.fillStyle = '#7d736a'; for (let k = 6; k < w - 6; k += 22) { x.fillRect(X + k, Y + 2, 14, 10); x.fillRect(X + k, Y + h - 12, 14, 10); } for (let k = 6; k < h - 6; k += 22) { x.fillRect(X + 2, Y + k, 10, 14); x.fillRect(X + w - 12, Y + k, 10, 14); }
        x.fillStyle = TCOLD[tc]; for (let k = 30; k < w - 30; k += 90) x.fillRect(X + k, Y + 16, 24, 38); x.fillStyle = TCOL[tc]; for (let k = 30; k < w - 30; k += 90) { x.fillRect(X + k + 4, Y + 20, 16, 26); x.fillStyle = TCOLD[tc]; x.beginPath(); x.moveTo(X + k + 4, Y + 46); x.lineTo(X + k + 12, Y + 40); x.lineTo(X + k + 20, Y + 46); x.fill(); x.fillStyle = TCOL[tc]; }
      } else roof('#3a3632');
    }

    /* ---------- inside the walk-in buildings: floor, walls, furniture (all just decoration, nothing blocks) ---------- */
    function paintInside(x, B) {
      const T = BTH[B.k][B.q], c0 = B.x / C, r0 = B.y / C, cw = B.w / C, rh = B.h / C, ix = B.x + C, iy = B.y + C, iw = B.w - 2 * C, ih = B.h - 2 * C;
      for (let r = r0; r < r0 + rh; r++) for (let c = c0; c < c0 + cw; c++) { const px = c * C, py = r * C; if (SOL[r * MW + c] === 1) texFill(x, 'brick', T[2], px, py, C, C, .45); else texFill(x, T[0], T[1], px, py, C, C, .5); }
      x.fillStyle = 'rgba(255,255,255,.1)'; x.fillRect(B.x, B.y, B.w, 5); x.fillRect(B.x, B.y, 5, B.h); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(B.x, B.y + B.h - 5, B.w, 5); x.fillRect(B.x + B.w - 5, B.y, 5, B.h);
      x.fillStyle = 'rgba(0,0,0,.38)'; x.fillRect(ix, iy, iw, 14); x.fillRect(ix, iy, 14, ih); x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(ix - 4, iy - 4, iw + 8, 4); x.fillRect(ix - 4, iy - 4, 4, ih + 8); x.fillRect(ix - 4, iy + ih, iw + 8, 4); x.fillRect(ix + iw, iy - 4, 4, ih + 8);
      for (const [dc, dr] of B.doors) { const px = dc * C, py = dr * C, horiz = dr * C < iy || dr * C >= iy + ih; texFill(x, 'plank', '#7a5a38', px + (horiz ? 14 : -6), py + (horiz ? -6 : 14), horiz ? C - 28 : C + 12, horiz ? C + 12 : C - 28, .5); x.fillStyle = '#c8a24a'; if (horiz) { x.fillRect(px + 10, py, 5, C); x.fillRect(px + C - 15, py, 5, C); } else { x.fillRect(px, py + 10, C, 5); x.fillRect(px, py + C - 15, C, 5); } }
      x.save(); x.beginPath(); x.rect(ix, iy, iw, ih); x.clip(); furnish(x, B, T[3], ix, iy, iw, ih); x.restore();
    }
    function furnish(x, B, kind, X, Y, w, h) {
      const R = k => hash(B.x, B.y, 500 + k), cx = X + w / 2, cy = Y + h / 2, tall = h >= w;
      const sh = (a, b, c, d) => { x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(a + 5, b + 6, c, d); };
      const box = (a, b, c, d, col) => { sh(a, b, c, d); x.fillStyle = shade(col, -.3); x.fillRect(a, b, c, d); x.fillStyle = col; x.fillRect(a + 2, b + 2, c - 4, d - 4); x.fillStyle = 'rgba(255,255,255,.14)'; x.fillRect(a + 2, b + 2, c - 4, 2); };
      const tbl = (a, b, r, col) => { x.fillStyle = 'rgba(0,0,0,.28)'; circ(x, a + 5, b + 6, r); x.fillStyle = shade(col, -.3); circ(x, a, b, r); x.fillStyle = col; circ(x, a, b, r - 2.5); for (let k = 0; k < 4; k++) { const an = k * TAU / 4 + .6; x.fillStyle = shade(col, -.45); circ(x, a + Math.cos(an) * (r + 9), b + Math.sin(an) * (r + 9), 5.5); } };
      const rug = (a, b, c, d, col) => { x.fillStyle = shade(col, -.3); x.fillRect(a, b, c, d); x.fillStyle = col; x.fillRect(a + 5, b + 5, c - 10, d - 10); x.strokeStyle = 'rgba(255,230,170,.35)'; x.lineWidth = 2; x.strokeRect(a + 10, b + 10, c - 20, d - 20); };
      const along = (n, f) => { for (let k = 0; k < n; k++) { const t = (k + .5) / n; f(tall ? X + 18 : X + t * w, tall ? Y + t * h : Y + 18, tall ? X + w - 18 : X + t * w, tall ? Y + t * h : Y + h - 18, k); } };
      const shelf = (a, b, c, d, cols) => { box(a, b, c, d, '#4a3424'); const n = Math.floor(Math.max(c, d) / 9); for (let k = 0; k < n; k++) { x.fillStyle = cols[Math.floor(hash(a + k, b, 7) * cols.length)]; c > d ? x.fillRect(a + 3 + k * 9, b + 3, 7, d - 6) : x.fillRect(a + 3, b + 3 + k * 9, c - 6, 7); } };
      const BOOK = ['#8a3a2a', '#2a5a7a', '#c8a24a', '#3a6a3a', '#6a3a6a', '#d8c8a8'], JUNK = ['#8a8a8a', '#b5482f', '#c99a2e', '#4a7a8a', '#6a5a4a'];
      switch (kind) {
        case 'fish': along(Math.max(2, Math.floor((tall ? h : w) / 120)), (a, b, c, d, k) => { for (const [px, py] of [[a, b], [c, d]]) { box(px - 14, py - 30, 44, 60, '#d8e4e8'); for (let q = 0; q < 4; q++) { x.fillStyle = ['#c86a5a', '#8aa0b0', '#e8b08a', '#6a8a9a'][(q + k) % 4]; x.beginPath(); x.ellipse(px + 8, py - 20 + q * 13, 14, 4.5, .2, 0, TAU); x.fill(); } } }); box(cx - 16, cy - 16, 32, 32, '#8a6a44'); break;
        case 'carousel': { const r = Math.min(w, h) * .42; x.fillStyle = 'rgba(0,0,0,.3)'; circ(x, cx + 6, cy + 8, r); for (let k = 0; k < 12; k++) { x.fillStyle = k % 2 ? '#e8d8b0' : '#c8423a'; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, r, k * TAU / 12, (k + 1) * TAU / 12); x.fill(); } x.fillStyle = '#c8a24a'; circ(x, cx, cy, r * .22); for (let k = 0; k < 6; k++) { const an = k * TAU / 6 + .3; x.fillStyle = ['#f4ead0', '#5a3a2a', '#2a2a2a'][k % 3]; x.beginPath(); x.ellipse(cx + Math.cos(an) * r * .68, cy + Math.sin(an) * r * .68, 11, 5.5, an + 1.57, 0, TAU); x.fill(); } break; }
        case 'desks': along(Math.max(2, Math.floor((tall ? h : w) / 110)), (a, b, c, d, k) => { box(a - 8, b - 14, 46, 30, '#6a4a2c'); x.fillStyle = '#e8e0cc'; x.fillRect(a, b - 8, 12, 9); x.fillRect(a + 16, b - 4, 10, 8); box(c - 30, d - 14, 30, 30, '#5a5a52'); }); rug(cx - 30, cy - 50, 60, 100, '#7a2a2a'); break;
        case 'books': along(Math.max(2, Math.floor((tall ? h : w) / 80)), (a, b, c, d) => { shelf(a - 12, b - 30, 20, 60, BOOK); shelf(c - 8, d - 30, 20, 60, BOOK); }); tbl(cx, cy - h * .2, 20, '#6a4a2c'); tbl(cx, cy + h * .2, 20, '#6a4a2c'); x.fillStyle = '#7ad08a'; x.fillRect(cx - 5, cy - h * .2 - 4, 10, 6); break;
        case 'scrap': case 'racks': case 'shops': case 'noodle': { const n = Math.floor(w / 70); for (let k = 0; k < n; k++) { const px = X + 30 + k * 70 + R(k) * 14, top = k % 2 === 0;
            if (kind === 'scrap') { for (let q = 0; q < 4; q++) { x.fillStyle = JUNK[Math.floor(R(k * 9 + q) * JUNK.length)]; x.save(); x.translate(px + q * 6, top ? Y + 14 + q * 3 : Y + h - 16 - q * 3); x.rotate(R(k + q) * 3); x.fillRect(-9, -5, 18, 10); x.restore(); } }
            else if (kind === 'racks') { box(px - 4, top ? Y + 6 : Y + h - 22, 40, 16, '#2a2228'); for (let q = 0; q < 5; q++) { x.fillStyle = ['#c8423a', '#e8c040', '#4a7fd9', '#e8a0b8', '#f4ead0'][q]; x.fillRect(px + q * 7, top ? Y + 9 : Y + h - 19, 5, 10); } }
            else if (kind === 'shops') { box(px - 6, top ? Y + 4 : Y + h - 22, 46, 18, '#c8bea6'); x.fillStyle = 'rgba(160,210,230,.6)'; x.fillRect(px - 2, top ? Y + 8 : Y + h - 18, 38, 10); }
            else { box(px - 6, top ? Y + 6 : Y + h - 24, 46, 18, '#8a2a20'); for (let q = 0; q < 3; q++) { x.fillStyle = '#f4ead0'; circ(x, px + 2 + q * 15, top ? Y + 15 : Y + h - 15, 5); x.fillStyle = '#c8823a'; circ(x, px + 2 + q * 15, top ? Y + 15 : Y + h - 15, 3); x.fillStyle = '#3a2420'; circ(x, px + 2 + q * 15, top ? Y + 36 : Y + h - 36, 5); } } }
          if (kind === 'shops') { x.fillStyle = 'rgba(255,255,255,.12)'; for (let k = 0; k < w; k += 40) x.fillRect(X + k, cy - 2, 20, 4); } break; }
        case 'cars': { car(x, X + w * .25, Y + h * .26, 0, R(1)); car(x, X + w * .75, Y + h * .26, 0, R(2)); car(x, X + w * .25, Y + h * .76, Math.PI / 2, R(3)); box(X + w - 60, Y + h - 44, 52, 22, '#7a2a20'); box(X + 8, Y + h * .48, 22, 60, '#5a5a52'); for (let k = 0; k < 4; k++) { x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.ellipse(X + 60 + R(10 + k) * (w - 120), Y + 60 + R(20 + k) * (h - 120), 20, 12, R(k) * 3, 0, TAU); x.fill(); } x.fillStyle = '#1a1a1a'; for (let k = 0; k < 3; k++) { circ(x, X + w * .7 + k * 18, Y + h * .62, 9); x.fillStyle = '#5a5a5a'; circ(x, X + w * .7 + k * 18, Y + h * .62, 4); x.fillStyle = '#1a1a1a'; } break; }
        case 'tea': rug(cx - w * .32, cy - h * .32, w * .64, h * .64, '#8a2a20'); for (const [fx, fy] of [[.2, .2], [.8, .2], [.2, .8], [.8, .8], [.5, .5]]) tbl(X + w * fx, Y + h * fy, fx === .5 ? 26 : 17, '#3a1a14'); x.fillStyle = '#e8c040'; circ(x, cx, cy, 8); box(cx - 50, Y + 6, 100, 16, '#5a2420'); break;
        case 'vault': { box(X + 10, cy - 12, w - 20, 24, '#6a4a2c'); for (let k = 0; k < 5; k++) { x.fillStyle = '#c8a24a'; x.fillRect(X + 24 + k * (w - 48) / 5, cy - 8, 4, 16); } const vx = cx, vy = Y + 44; x.fillStyle = 'rgba(0,0,0,.3)'; circ(x, vx + 5, vy + 6, 40); x.fillStyle = '#7a7e84'; circ(x, vx, vy, 40); x.fillStyle = '#a8acb2'; circ(x, vx, vy, 32); x.strokeStyle = '#5a5e64'; x.lineWidth = 4; for (let k = 0; k < 6; k++) { x.beginPath(); x.moveTo(vx, vy); x.lineTo(vx + Math.cos(k * TAU / 6) * 26, vy + Math.sin(k * TAU / 6) * 26); x.stroke(); } x.fillStyle = '#5a5e64'; circ(x, vx, vy, 8); for (let k = 0; k < 6; k++) box(X + 14 + (k % 3) * 22, Y + h - 50 + Math.floor(k / 3) * 16, 20, 12, '#e8c040'); rug(cx - 26, cy + 24, 52, h * .3, '#2a4a3a'); break; }
        case 'stage': { x.fillStyle = '#2a1a14'; x.fillRect(X, Y, w, h * .3); texFill(x, 'plank', '#8a6a44', X + 6, Y + 6, w - 12, h * .3 - 12, .5); for (let k = 0; k < w; k += 16) { x.fillStyle = k % 32 ? '#8a1e2a' : '#6a1420'; x.fillRect(X + k, Y, 16, 12); } x.fillStyle = '#ffe08a'; for (let k = 10; k < w; k += 18) circ(x, X + k, Y + h * .3, 3); for (let r = 0; r < 4; r++) for (let k = 0; k < Math.floor(w / 34); k++) { const px = X + 14 + k * 34, py = Y + h * .42 + r * 46; if (Math.abs(px + 10 - cx) < 30) continue; box(px, py, 22, 20, '#7a1e2a'); } break; }
        case 'hall': along(Math.max(3, Math.floor((tall ? h : w) / 70)), (a, b, c, d) => { box(a - 10, b - 8, tall ? w * .32 : 16, tall ? 16 : h * .32, '#6a4a2c'); box(tall ? c - w * .32 + 10 : c - 8, tall ? d - 8 : d - h * .32 + 10, tall ? w * .32 : 16, tall ? 16 : h * .32, '#6a4a2c'); }); x.fillStyle = '#c8423a'; x.fillRect(cx - 14, Y + 6, 28, 16); x.fillStyle = '#f4ead0'; x.fillRect(cx - 10, Y + 9, 20, 4); break;
        case 'plants': { x.fillStyle = '#3a6a8a'; x.beginPath(); x.ellipse(cx, cy, w * .22, h * .14, 0, 0, TAU); x.fill(); x.fillStyle = 'rgba(200,230,255,.35)'; x.beginPath(); x.ellipse(cx - 6, cy - 4, w * .12, h * .06, 0, 0, TAU); x.fill(); for (let k = 0; k < 9; k++) { const px = X + 24 + R(k) * (w - 48), py = Y + 24 + R(k + 30) * (h - 48); if (Math.abs(px - cx) < w * .25 && Math.abs(py - cy) < h * .18) continue; box(px - 12, py - 12, 24, 24, '#8a5a3a'); treeTop(x, px, py, 15 + R(k + 60) * 8, R(k + 90)); } x.strokeStyle = 'rgba(220,240,255,.25)'; x.lineWidth = 2; for (let k = 40; k < h; k += 60) { x.beginPath(); x.moveTo(X, Y + k); x.lineTo(X + w, Y + k); x.stroke(); } break; }
        case 'ice': for (let r = 0; r < Math.floor(h / 80); r++) for (let k = 0; k < Math.floor(w / 64); k++) { if (hash(B.x + k, B.y + r, 77) < .35) continue; const px = X + 14 + k * 64 + (r % 2) * 12, py = Y + 20 + r * 80; sh(px, py, 40, 34); x.fillStyle = '#b8dcec'; x.fillRect(px, py, 40, 34); x.fillStyle = '#e8f8ff'; x.fillRect(px + 3, py + 3, 34, 8); x.fillStyle = 'rgba(120,170,200,.6)'; x.fillRect(px + 3, py + 24, 34, 7); } break;
        case 'scope': { rug(cx - w * .3, cy - w * .3, w * .6, w * .6, '#2a2a4a'); x.fillStyle = 'rgba(0,0,0,.3)'; circ(x, cx + 5, cy + 7, 30); x.fillStyle = '#8a6a2a'; circ(x, cx, cy, 30); x.fillStyle = '#c8a24a'; circ(x, cx, cy, 22); x.save(); x.translate(cx, cy); x.rotate(-.7); x.fillStyle = '#3a3a44'; x.fillRect(-12, -70, 24, 100); x.fillStyle = '#7ab0d8'; x.fillRect(-10, -70, 20, 8); x.restore(); for (let k = 0; k < 14; k++) { x.fillStyle = 'rgba(255,255,220,.7)'; circ(x, X + R(k) * w, Y + R(k + 20) * h, 1.6); } shelf(X + 6, Y + h - 30, w * .5, 20, BOOK); break; }
        case 'pawn': shelf(X + 6, Y + 6, w - 12, 20, JUNK); box(X + 10, Y + h - 34, w * .6, 22, '#6a4a2c'); x.fillStyle = '#e8c040'; circ(x, X + w * .8, Y + h - 24, 9); x.fillStyle = '#c8423a'; x.fillRect(X + w * .3, cy - 8, 30, 16); break;
        case 'rockets': for (let k = 0; k < 6; k++) { const px = X + 14 + (k % 3) * (w - 60) / 2, py = Y + 12 + Math.floor(k / 2) * (h - 50) / 2 * (k % 2 ? 1 : .4); box(px, py, 34, 26, ['#c8423a', '#e8c040', '#3a8a5a'][k % 3]); x.fillStyle = '#f4ead0'; for (let q = 0; q < 3; q++) x.fillRect(px + 5 + q * 9, py + 5, 4, 16); } break;
        case 'boats': rowboat(x, X + w * .28, Y + h * .3, .1); rowboat(x, X + w * .7, Y + h * .34, .9); rowboat(x, X + w * .5, Y + h * .72, .5); box(X + 8, Y + h - 30, 60, 18, '#6a4a2c'); for (let k = 0; k < 4; k++) { x.strokeStyle = '#c8a24a'; x.lineWidth = 3; x.beginPath(); x.moveTo(X + w - 20 - k * 12, Y + 10); x.lineTo(X + w - 20 - k * 12, Y + 70); x.stroke(); } break;
        case 'coach': car(x, X + w * .3, Y + h * .3, 0, .3); car(x, X + w * .7, Y + h * .7, 0, .7); for (let k = 0; k < 5; k++) { x.fillStyle = '#c8a850'; x.fillRect(X + 10 + R(k) * (w - 60), Y + 10 + R(k + 9) * (h - 40), 36, 24); x.fillStyle = '#a88a3a'; x.fillRect(X + 10 + R(k) * (w - 60), Y + 20 + R(k + 9) * (h - 40), 36, 3); } break;
        case 'club': rug(cx - w * .3, cy - h * .3, w * .6, h * .6, '#2a4a3a'); box(cx - 44, cy - 24, 88, 48, '#2a6a3a'); x.fillStyle = '#f4ead0'; circ(x, cx - 14, cy, 4); x.fillStyle = '#c8423a'; circ(x, cx + 10, cy - 6, 4); x.fillStyle = '#e8c040'; circ(x, cx + 18, cy + 8, 4); for (const [fx, fy] of [[.14, .16], [.86, .16], [.14, .84], [.86, .84]]) box(X + w * fx - 16, Y + h * fy - 16, 32, 32, '#7a3a2a'); box(cx - 60, Y + 6, 120, 18, '#4a2a1a'); break;
      }
    }
    /* roofs of the walk-in buildings, drawn live over everything inside (so you can't see in from the street) */
    const ROOFS = new Map();
    function roofOf(B) {
      let c = ROOFS.get(B.i); if (c) return c;
      const K = .5; c = mkc(B.w * K, B.h * K); const x = c.getContext('2d'); x.scale(K, K); x.translate(-B.x, -B.y);
      const rz = BROOF[B.k][B.q]; paintLot(x, { x: B.x, y: B.y, w: B.w, h: B.h, z: rz[0], s: rz[1], border: false });
      ROOFS.set(B.i, c); if (ROOFS.size > 8) ROOFS.delete(ROOFS.keys().next().value); return c;
    }
    /* the minimap image: one pixel per cell */
    let MINI = null;
    function makeMini() { MINI = mkc(MW, MH); const x = MINI.getContext('2d'), im = x.createImageData(MW, MH); for (let i = 0; i < MW * MH; i++) { const v = SOL[i], cx = i % MW, cy = (i / MW) | 0, z = zoneAt(cx * C + 50, cy * C + 50); let c = v === 1 ? (ROOF[i] ? [64, 52, 40] : [36, 32, 30]) : v === 2 ? (cx * C > WW / 2 - 450 && cx * C < WW / 2 + 450 && cy * C > 4100 && cy * C < 4900 ? [70, 66, 60] : [34, 66, 80]) : z === 'baseA' ? [120, 96, 60] : z === 'baseB' ? [60, 84, 120] : ROOF[i] ? [124, 104, 78] : [96, 90, 82]; im.data[i * 4] = c[0]; im.data[i * 4 + 1] = c[1]; im.data[i * 4 + 2] = c[2]; im.data[i * 4 + 3] = 255; } x.putImageData(im, 0, 0); }

    /* ---------- drawing people, haunts, statues ---------- */
    function hat(x, H, s) {
      const L = H.look;
      if (L === 'fedora') { x.fillStyle = 'rgba(0,0,0,.25)'; circ(x, 1, 1, 14 * s); x.fillStyle = H.hat; circ(x, 0, 0, 13.5 * s); x.fillStyle = shade(H.hat, .12); circ(x, -1 * s, 0, 8.5 * s); x.strokeStyle = H.band; x.lineWidth = 2.2 * s; x.beginPath(); x.arc(-1 * s, 0, 8.5 * s, 0, TAU); x.stroke(); x.strokeStyle = shade(H.hat, -.3); x.lineWidth = 1.5 * s; x.beginPath(); x.moveTo(-6 * s, 0); x.lineTo(4 * s, 0); x.stroke(); }
      else if (L === 'cloche') { x.fillStyle = H.hat; circ(x, 0, 0, 11 * s); x.fillStyle = shade(H.hat, .15); circ(x, -2 * s, 0, 8 * s); x.strokeStyle = H.band; x.lineWidth = 2.6 * s; x.beginPath(); x.arc(0, 0, 9.5 * s, -2.2, 2.2); x.stroke(); x.fillStyle = H.band; circ(x, -6 * s, 6 * s, 2.8 * s); }
      else if (L === 'bowler') { x.fillStyle = H.hat; circ(x, 0, 0, 12.5 * s); x.fillStyle = shade(H.hat, .18); circ(x, -1 * s, 0, 9 * s); x.fillStyle = 'rgba(255,255,255,.18)'; circ(x, -4 * s, -3 * s, 3 * s); x.strokeStyle = H.band; x.lineWidth = 1.6 * s; x.beginPath(); x.arc(-1 * s, 0, 9 * s, 0, TAU); x.stroke(); }
      else if (L === 'bandana') { x.fillStyle = '#4a2c1e'; circ(x, -2 * s, 0, 9.5 * s); x.fillStyle = H.hat; circ(x, 0, 0, 8.5 * s); x.fillStyle = H.band; for (let k = 0; k < 5; k++) circ(x, Math.cos(k * 1.3) * 5 * s, Math.sin(k * 1.3) * 5 * s, 1.3 * s); x.fillStyle = H.hat; circ(x, -9 * s, 3 * s, 3 * s); circ(x, -10 * s, -2 * s, 2.5 * s); }
      else if (L === 'cap') { x.fillStyle = H.hat; x.beginPath(); x.ellipse(6 * s, 0, 8 * s, 9 * s, 0, -Math.PI / 2, Math.PI / 2); x.fill(); circ(x, 0, 0, 9.5 * s); x.fillStyle = shade(H.hat, .2); circ(x, -1 * s, 0, 6 * s); x.fillStyle = H.band; circ(x, -1 * s, 0, 2 * s); }
      else if (L === 'turban') { x.fillStyle = H.hat; circ(x, 0, 0, 12 * s); x.strokeStyle = shade(H.hat, -.25); x.lineWidth = 2 * s; for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(0, 0, (4 + k * 3) * s, -1 + k, 1.6 + k); x.stroke(); } x.fillStyle = H.band; circ(x, 7 * s, 0, 3 * s); x.fillStyle = '#ff4f6a'; circ(x, 7 * s, 0, 1.6 * s); }
    }
    function gunShape(x, v, s, col) {
      x.save(); x.scale(s, s);
      if (v === 0) { x.fillStyle = '#2a2420'; x.fillRect(8, -3, 30, 6); x.fillStyle = '#6a4a2e'; x.fillRect(4, -4, 10, 8); x.fillStyle = '#1e1a18'; circ(x, 18, 6, 6); x.fillStyle = '#3a342e'; circ(x, 18, 6, 3); }
      else if (v === 1) { x.fillStyle = '#d8b04a'; x.fillRect(8, -2.5, 18, 5); x.fillStyle = '#9fd6ff'; circ(x, 26, 0, 3); }
      else if (v === 2) { x.fillStyle = '#5a3a22'; x.fillRect(2, -3, 18, 6); x.fillStyle = '#3a3a3e'; x.fillRect(18, -2, 30, 4); x.fillStyle = '#222'; x.fillRect(16, -5, 9, 3); }
      else if (v === 3) { x.fillStyle = '#5a3a22'; x.fillRect(2, -4, 14, 8); x.fillStyle = '#3a3a3e'; x.fillRect(14, -4, 22, 3.6); x.fillRect(14, .4, 22, 3.6); }
      else if (v === 4) { x.fillStyle = '#3a2a4a'; x.fillRect(4, 4, 14, 11); x.fillStyle = '#e8e0ff'; x.fillRect(10, -2, 13, 3.5); x.fillStyle = 'rgba(200,180,255,.5)'; circ(x, 24, 0, 4); }
      else if (v === 5) { x.fillStyle = '#5a5a50'; x.fillRect(4, -5, 22, 10); x.strokeStyle = '#d8a83a'; x.lineWidth = 2; for (let k = 10; k < 26; k += 5) { x.beginPath(); x.moveTo(k, -6); x.lineTo(k, 6); x.stroke(); } x.fillStyle = '#9fe8ff'; circ(x, 28, 0, 3); }
      else if (v === 6) { x.fillStyle = '#ff5ab4'; x.fillRect(8, -3, 18, 6); x.fillStyle = '#2a8a7a'; circ(x, 10, 7, 5); x.fillStyle = '#fff27a'; x.fillRect(24, -1.5, 6, 3); }
      else if (v === 7) { x.fillStyle = 'rgba(58,201,166,.35)'; circ(x, 20, 0, 10); x.fillStyle = '#7ff0d6'; circ(x, 20, 0, 6.5); x.fillStyle = 'rgba(255,255,255,.7)'; circ(x, 18, -2, 2); }
      else if (v === 8) { x.fillStyle = '#4a3a2a'; x.fillRect(4, -2.5, 14, 5); x.fillStyle = '#333'; x.fillRect(16, -1.8, 16, 3.6); }
      x.restore();
    }
    function person(x, H, s, o = {}) {
      /* facing +x; s = scale (1 = r 22) */
      const coat = o.coat || H.coat, skin = H.skin || '#e0b090';
      x.fillStyle = 'rgba(0,0,0,.32)'; x.beginPath(); x.ellipse(4 * s, 5 * s, 16 * s, 19 * s, 0, 0, TAU); x.fill();
      if (o.gun != null && o.gun >= 0) gunShape(x, o.gun, s, H.col);
      x.fillStyle = shade(coat, -.25); x.beginPath(); x.ellipse(-3 * s, 0, 12.5 * s, 17.5 * s, 0, 0, TAU); x.fill();
      x.fillStyle = coat; x.beginPath(); x.ellipse(-2 * s, 0, 11 * s, 16 * s, 0, 0, TAU); x.fill();
      x.strokeStyle = shade(coat, -.35); x.lineWidth = 1.4 * s; x.beginPath(); x.moveTo(4 * s, -9 * s); x.lineTo(-2 * s, 0); x.lineTo(4 * s, 9 * s); x.stroke();
      x.strokeStyle = coat; x.lineCap = 'round'; x.lineWidth = 6 * s; x.beginPath(); x.moveTo(0, -12 * s); x.lineTo(11 * s, (o.fists ? -10 : -5) * s); x.moveTo(0, 12 * s); x.lineTo(11 * s, (o.fists ? 10 : 5) * s); x.stroke(); x.lineCap = 'butt';
      x.fillStyle = skin; circ(x, 12 * s, (o.fists ? -10 : -5) * s, 3.4 * s); circ(x, 12 * s, (o.fists ? 10 : 5) * s, 3.4 * s);
      x.fillStyle = skin; circ(x, 1 * s, 0, 8.6 * s);
      hat(x, H, s);
    }
    const GOONH = [{ look: 'fedora', hat: '#3a2a1a', band: '#f2b33d', coat: '#7a5a2a', skin: '#e0b48c', col: '#f2b33d' }, { look: 'fedora', hat: '#1a2436', band: '#5ab4ff', coat: '#2a3a5a', skin: '#d8a880', col: '#5ab4ff' }];
    const MEDH = [{ look: 'cap', hat: '#f4efe2', band: '#f2b33d', coat: '#ece4d2', skin: '#e0b48c' }, { look: 'cap', hat: '#f4efe2', band: '#5ab4ff', coat: '#dfe4ea', skin: '#d8a880' }];
    const BRUTEH = [{ look: 'bowler', hat: '#2a1e14', band: '#f2b33d', coat: '#8a5a24', skin: '#d8a070' }, { look: 'bowler', hat: '#121a28', band: '#5ab4ff', coat: '#24324e', skin: '#c89070' }];
    function drawUnit(x, u) {
      const a = u.ang;
      if (u.kind === 'goon') { x.save(); x.translate(u.x, u.y); x.rotate(a); const H = u.gt === 'brute' ? BRUTEH[u.team] : u.gt === 'medic' ? MEDH[u.team] : GOONH[u.team], tc = u.team ? '#5ab4ff' : '#f2b33d';
        if (u.ride) { x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.ellipse(10, 14, 26, 18, 0, 0, TAU); x.fill(); x.fillStyle = '#c49a52'; x.strokeStyle = '#3a2a14'; x.lineWidth = 2.5; x.beginPath(); x.roundRect(-22, -17, 44, 34, 7); x.fill(); x.stroke(); x.fillStyle = tc; x.fillRect(-21, -5, 42, 10); x.fillStyle = '#f6e7b8'; x.fillRect(-17, -14, 6, 6); x.fillRect(11, -14, 6, 6); x.fillRect(-17, 8, 6, 6); x.fillRect(11, 8, 6, 6); x.strokeStyle = '#9a9a9a'; x.lineWidth = 3; x.beginPath(); x.moveTo(-26, 0); x.lineTo(26, 0); x.stroke(); }
        if (u.gt === 'medic') { x.fillStyle = tc; x.fillRect(-21, -8, 9, 16); x.fillStyle = '#fff'; x.fillRect(-18, -6, 3, 12); x.fillRect(-21, -1.5, 9, 3); }
        person(x, H, u.r / 22 * (u.ride ? .85 : 1), { gun: u.gt === 'brute' ? -1 : 8, fists: u.gt === 'brute' && u.swing > 0 });
        if (u.gt === 'medic') { x.fillStyle = '#e0302a'; x.fillRect(-6, -1.5, 8, 3); x.fillRect(-3.5, -4, 3, 8); }
        x.restore(); }
      else if (u.kind === 'neut') {
        x.save(); x.translate(u.x, u.y); x.rotate(a); const T = NTYPE[u.nt];
        if (u.nt === 'rat') { x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(3, 4, 18, 10, 0, 0, TAU); x.fill(); x.strokeStyle = '#c99a8a'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(-14, 0); x.quadraticCurveTo(-30, Math.sin(time * 8 + u.id) * 10, -38, 4); x.stroke(); x.fillStyle = '#6a5a4c'; x.beginPath(); x.ellipse(0, 0, 17, 10, 0, 0, TAU); x.fill(); x.fillStyle = '#7a6a5c'; x.beginPath(); x.ellipse(13, 0, 8, 6, 0, 0, TAU); x.fill(); x.fillStyle = '#c99a8a'; circ(x, 8, -7, 3.5); circ(x, 8, 7, 3.5); x.fillStyle = '#ff3a2a'; circ(x, 16, -3, 1.6); circ(x, 16, 3, 1.6); }
        else if (u.nt === 'ghoul') { x.fillStyle = 'rgba(0,0,0,.3)'; circ(x, 4, 5, 24); x.fillStyle = '#5a6a52'; x.beginPath(); x.ellipse(-3, 0, 15, 22, 0, 0, TAU); x.fill(); x.strokeStyle = '#8fae8a'; x.lineWidth = 6; x.lineCap = 'round'; const sw = u.swing > 0 ? 8 : 0; x.beginPath(); x.moveTo(0, -14); x.lineTo(22 + sw, -12); x.moveTo(0, 14); x.lineTo(22 + sw, 12); x.stroke(); x.lineCap = 'butt'; x.fillStyle = '#c8e0b0'; for (const yy of [-12, 12]) for (let k = -1; k <= 1; k++) circ(x, 25 + sw, yy + k * 3, 1.6); x.fillStyle = '#9fbe94'; circ(x, 4, 0, 11); x.fillStyle = '#ffef6a'; circ(x, 10, -4, 2); circ(x, 10, 4, 2); }
        else if (u.nt === 'wraith') { const t = time * 3 + u.id; x.globalAlpha = .82; for (let k = 4; k >= 0; k--) { x.fillStyle = k % 2 ? 'rgba(150,120,220,.35)' : 'rgba(200,180,255,.45)'; circ(x, -k * 9 + Math.sin(t + k) * 3, Math.cos(t * .7 + k) * 4, 30 - k * 3); } x.fillStyle = '#e8e0ff'; circ(x, 6, 0, 15); x.fillStyle = '#2a1a4a'; circ(x, 11, -5, 3.5); circ(x, 11, 5, 3.5); x.fillStyle = '#c8a8ff'; circ(x, 11, -5, 1.5); circ(x, 11, 5, 1.5); x.globalAlpha = 1; }
        else if (u.nt === 'gator') {
          const sw = u.swing > 0 ? u.swing / .35 : 0, wig = Math.sin(time * 3) * .15;
          x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(8, 10, 120, 50, 0, 0, TAU); x.fill();
          x.fillStyle = '#3e5a30'; for (let k = 0; k < 6; k++) { const tx = -90 - k * 26, ty = Math.sin(time * 2 + k * .6) * (6 + k * 3), r = 26 - k * 3.6; circ(x, tx, ty, r); }
          x.fillStyle = '#34502a'; for (const [lx, ly] of [[40, -48], [40, 48], [-50, -46], [-50, 46]]) { x.beginPath(); x.ellipse(lx, ly + (ly > 0 ? wig * 20 : -wig * 20), 16, 10, 0, 0, TAU); x.fill(); }
          x.fillStyle = '#466a36'; x.beginPath(); x.ellipse(-10, 0, 92, 44, 0, 0, TAU); x.fill();
          x.fillStyle = '#5a7f44'; for (let k = -70; k < 60; k += 18) { circ(x, k, -14, 6); circ(x, k, 14, 6); circ(x, k + 9, 0, 5); }
          x.save(); x.translate(80, 0); x.fillStyle = '#4a6e38'; rr(x, 0, -24 - sw * 10, 78, 20, 8); x.fill(); rr(x, 0, 4 + sw * 10, 78, 20, 8); x.fill();
          x.fillStyle = '#f2ead0'; for (let k = 8; k < 74; k += 9) { x.beginPath(); x.moveTo(k, -4 - sw * 10); x.lineTo(k + 4, 2 - sw * 10); x.lineTo(k + 8, -4 - sw * 10); x.fill(); x.beginPath(); x.moveTo(k, 4 + sw * 10); x.lineTo(k + 4, -2 + sw * 10); x.lineTo(k + 8, 4 + sw * 10); x.fill(); }
          x.fillStyle = '#5a7f44'; circ(x, 4, -20, 13); circ(x, 4, 20, 13); x.fillStyle = '#ffd23a'; circ(x, 6, -20, 6); circ(x, 6, 20, 6); x.fillStyle = '#111'; x.fillRect(5, -25, 2, 10); x.fillRect(5, 15, 2, 10); x.restore();
        }
        x.restore();
      } else if (u.kind === 'sum') {
        x.save(); x.translate(u.x, u.y);
        if (u.su === 'coil') { x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(-18, -12, 40, 36); x.fillStyle = '#4a4a40'; x.fillRect(-20, -16, 40, 36); x.strokeStyle = '#d8a83a'; x.lineWidth = 3; for (let k = 0; k < 4; k++) { x.beginPath(); x.ellipse(0, 2 - k * 8, 12 - k * 2, 5, 0, 0, TAU); x.stroke(); } x.fillStyle = '#bff0ff'; circ(x, 0, -30, 6 + Math.sin(time * 20) * 2); x.strokeStyle = 'rgba(190,240,255,.7)'; x.lineWidth = 1.5; x.beginPath(); for (let k = 0; k < 3; k++) { const b = time * 9 + k * 2.1; x.moveTo(0, -30); x.lineTo(Math.cos(b) * 14, -30 + Math.sin(b) * 14); } x.stroke(); }
        else { x.rotate(u.ang); x.globalAlpha = .85; x.fillStyle = 'rgba(167,122,216,.35)'; x.beginPath(); x.ellipse(-4, 0, 26, 14, 0, 0, TAU); x.fill(); x.fillStyle = '#c9b6ff'; x.beginPath(); x.ellipse(-2, 0, 18, 9, 0, 0, TAU); x.fill(); circ(x, 16, 0, 8); x.fillStyle = '#e8e0ff'; x.beginPath(); x.moveTo(12, -6); x.lineTo(16, -13); x.lineTo(19, -5); x.moveTo(12, 6); x.lineTo(16, 13); x.lineTo(19, 5); x.fill(); x.fillStyle = '#ff5ab4'; circ(x, 20, -3, 1.6); circ(x, 20, 3, 1.6); x.globalAlpha = 1; }
        x.restore();
      }
    }
    function drawStruct(x, s) {
      const T = STYPE[s.st], tc = TCOL[s.team], td = TCOLD[s.team], r = s.r, pulse = .5 + Math.sin(time * 3 + s.id) * .5;
      x.save(); x.translate(s.x, s.y);
      if (!s.alive) { x.fillStyle = 'rgba(0,0,0,.35)'; circ(x, 0, 0, r * .9); x.fillStyle = '#4a4440'; for (let k = 0; k < 7; k++) circ(x, Math.cos(k * 2.1) * r * .5, Math.sin(k * 2.1) * r * .5, r * .22); x.restore(); return; }
      x.fillStyle = 'rgba(0,0,0,.35)'; circ(x, 8, 10, r * 1.05);
      if (s.st === 'gate') {
        x.fillStyle = '#5e564e'; x.fillRect(-r * 1.4, -r * .35, r * 2.8, r * .7); x.fillStyle = '#776e64'; x.fillRect(-r * 1.4, -r * .28, r * 2.8, r * .2);
        for (const sx2 of [-1, 1]) { x.fillStyle = '#6d655c'; circ(x, sx2 * r * 1.2, 0, r * .5); x.fillStyle = td; circ(x, sx2 * r * 1.2, 0, r * .34); x.fillStyle = tc; circ(x, sx2 * r * 1.2, 0, r * .18 + pulse * 2); }
        x.fillStyle = td; x.fillRect(-r * .25, -r * .5, r * .5, r); x.fillStyle = tc; x.fillRect(-r * .18, -r * .42, r * .36, r * .84);
      } else if (s.st === 'shrine') {
        x.rotate(Math.PI / 4); x.fillStyle = '#5e564e'; x.fillRect(-r * .8, -r * .8, r * 1.6, r * 1.6); x.fillStyle = '#7a7268'; x.fillRect(-r * .6, -r * .6, r * 1.2, r * 1.2); x.rotate(-Math.PI / 4);
        x.fillStyle = hexA(tc, .25 + pulse * .2); circ(x, 0, 0, r * .75); x.fillStyle = tc; x.beginPath(); x.moveTo(0, -r * .5); x.lineTo(r * .3, 0); x.lineTo(0, r * .5); x.lineTo(-r * .3, 0); x.fill(); x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.moveTo(0, -r * .45); x.lineTo(r * .1, 0); x.lineTo(0, r * .1); x.fill();
      } else {
        const base = s.st === 'idol' ? '#7a6a4a' : '#6d655c', bronze = s.team ? '#8a96a6' : '#a8823a';
        x.fillStyle = base; x.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + Math.PI / 8; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill();
        x.strokeStyle = td; x.lineWidth = 5; x.stroke(); x.fillStyle = shade(base, .12); circ(x, 0, 0, r * .78);
        x.rotate((s.ang || (s.team ? Math.PI / 2 : -Math.PI / 2)));
        const k = s.st === 'colo' ? 1.5 : s.st === 'idol' ? 1.9 : 1;
        x.fillStyle = shade(bronze, -.3); x.beginPath(); x.ellipse(-4 * k, 0, 18 * k, 30 * k, 0, 0, TAU); x.fill();
        x.fillStyle = bronze; x.beginPath(); x.ellipse(-2 * k, 0, 15 * k, 27 * k, 0, 0, TAU); x.fill();
        x.strokeStyle = bronze; x.lineWidth = 9 * k; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, -20 * k); x.lineTo(22 * k, -14 * k); x.moveTo(0, 20 * k); x.lineTo(20 * k, 16 * k); x.stroke(); x.lineCap = 'butt';
        x.fillStyle = shade(bronze, .2); circ(x, 2 * k, 0, 12 * k);
        x.fillStyle = hexA(tc, .3 + pulse * .25); circ(x, 26 * k, -14 * k, 14 * k); x.fillStyle = tc; circ(x, 26 * k, -14 * k, 7 * k); x.fillStyle = '#fff'; circ(x, 26 * k, -14 * k, 3 * k);
        if (s.st === 'idol') { x.fillStyle = hexA(tc, .18 + pulse * .12); circ(x, 0, 0, r * 1.2); }
      }
      if (s.inv) { x.strokeStyle = 'rgba(220,235,255,' + (.25 + pulse * .15) + ')'; x.lineWidth = 4; x.setLineDash([12, 10]); x.beginPath(); x.arc(0, 0, r * 1.15, time * .4, time * .4 + TAU); x.stroke(); x.setLineDash([]); }
      if (s.hitT > 0) { x.fillStyle = 'rgba(255,255,255,' + s.hitT + ')'; circ(x, 0, 0, r * .6); }
      x.restore();
    }
    function drawHero(x, e) {
      const ally = player && e.team === player.team, inv = e.invisT > 0 && e.revealT <= 0;
      if (inv && !ally && !(player && dist(player.x, player.y, e.x, e.y) < 170)) return;
      x.save(); x.translate(e.x, e.y); if (inv) x.globalAlpha = ally ? .45 : .25;
      const lift = e.z || (e.leapFx > 0 ? 40 : 0); if (lift) { x.fillStyle = 'rgba(0,0,0,.3)'; circ(x, 0, 0, 22); x.translate(0, -lift * .35); x.scale(1 + lift / 200, 1 + lift / 200); }
      x.strokeStyle = TCOL[e.team]; x.lineWidth = 3; x.globalAlpha *= .9; x.beginPath(); x.arc(0, 0, 27, 0, TAU); x.stroke(); x.globalAlpha = inv ? (ally ? .45 : .25) : 1;
      if (e === player) { x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1.5; x.beginPath(); x.arc(0, 0, 31, 0, TAU); x.stroke(); }
      if (e.zip || e.zipFx) { x.strokeStyle = '#9a9a9a'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -1); x.stroke(); }
      x.rotate(e.ultSpin > 0 ? time * 18 : e.ang);
      person(x, e.H, 1, { gun: e.H.gun.vis });
      if (e.flash > 0) { x.fillStyle = 'rgba(255,230,150,.9)'; circ(x, 50, 0, 7); x.fillStyle = 'rgba(255,255,255,.9)'; circ(x, 50, 0, 3.5); }
      x.restore();
      x.save(); x.translate(e.x, e.y);
      if (e.shV > 0) { x.strokeStyle = 'rgba(230,224,255,.75)'; x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 32, 0, TAU); x.stroke(); x.fillStyle = 'rgba(230,224,255,.1)'; circ(x, 0, 0, 32); }
      if (e.stun > 0) { x.fillStyle = '#ffe08a'; for (let k = 0; k < 3; k++) { const a = time * 5 + k * 2.1; circ(x, Math.cos(a) * 18, Math.sin(a) * 18 - 4, 4); } }
      if (e.root > 0) { x.strokeStyle = '#c9a36a'; x.lineWidth = 3; x.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; x.moveTo(Math.cos(a) * 14, Math.sin(a) * 14); x.lineTo(Math.cos(a) * 30, Math.sin(a) * 30); } x.stroke(); }
      if (e.slowT > 0) { x.strokeStyle = 'rgba(120,180,255,.6)'; x.lineWidth = 2; x.setLineDash([5, 5]); x.beginPath(); x.arc(0, 0, 25, 0, TAU); x.stroke(); x.setLineDash([]); }
      if (e.sil > 0) { x.strokeStyle = '#ff6a8a'; x.lineWidth = 3; x.beginPath(); x.arc(0, -36, 7, 0, TAU); x.moveTo(-5, -31); x.lineTo(5, -41); x.stroke(); }
      if (e.curseT > 0 || e.burnT > 0) { x.fillStyle = 'rgba(58,201,166,.7)'; x.beginPath(); x.ellipse(0, -36, 9, 5, 0, 0, TAU); x.fill(); x.fillStyle = '#123'; circ(x, 0, -36, 2.5); }
      if (e.fateT > 0) { x.strokeStyle = 'rgba(58,201,166,.9)'; x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 38, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(e.fateT / 2, 0, 1)); x.stroke(); }
      if (e.ampT > 0) { x.fillStyle = 'rgba(255,90,180,.75)'; for (let k = 0; k < 5; k++) circ(x, Math.cos(k * 1.7) * 12, Math.sin(k * 2.3) * 12, 4); }
      if (e.riotT > 0) { x.strokeStyle = 'rgba(200,225,245,.9)'; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 36, 0, TAU); x.stroke(); }
      if (e.puT > 0) { x.strokeStyle = hexA(PUC[e.pu] || '#fff', .85); x.lineWidth = 3; x.setLineDash([5, 7]); x.beginPath(); x.arc(0, 0, 41, time * 2, time * 2 + TAU); x.stroke(); x.setLineDash([]); }
      if (e.parryT > 0 || e.pryFx > 0) { x.fillStyle = 'rgba(255,255,255,.16)'; circ(x, 0, 0, 34); x.strokeStyle = '#ffffff'; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 34, e.ang - 1.15, e.ang + 1.15); x.stroke(); }
      if ((e.mel && e.mel.heavy && !e.mel.ph) || e.windFx > 0) { x.fillStyle = 'rgba(255,120,60,.4)'; circ(x, Math.cos(e.ang) * 22, Math.sin(e.ang) * 22, 22 + Math.sin(time * 30) * 3); }
      if (e.swing > 0) { const k = clamp(e.swing / .3, 0, 1); x.strokeStyle = 'rgba(255,255,255,' + k + ')'; x.lineWidth = 9 * k + 2; x.lineCap = 'round'; x.beginPath(); x.arc(0, 0, 60, e.ang - .3 - .8 * (1 - k), e.ang + .3 + .8 * (1 - k)); x.stroke(); x.lineCap = 'butt'; }
      if (e.untargT > 0 && e.alive && e.leapFx <= 0 && !e.leap) { x.strokeStyle = 'rgba(255,246,200,.7)'; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, 34 + Math.sin(time * 10) * 2, 0, TAU); x.stroke(); }
      x.restore();
      if (e.chan || e.chanL > 0 || e.chanFx > 0) { const a = e.chan ? e.chan.a : e.ang; x.strokeStyle = 'rgba(255,60,40,.7)'; x.lineWidth = 2; x.beginPath(); x.moveTo(e.x, e.y); x.lineTo(e.x + Math.cos(a) * 2200, e.y + Math.sin(a) * 2200); x.stroke(); }
    }
    function drawBullet(x, b) {
      const a = Math.atan2(b.vy, b.vx), v = b.vis;
      x.save(); x.translate(b.x, b.y); x.rotate(a);
      if (v === 0 || v === 2 || v === 8) { const L = v === 2 ? 46 : v === 8 ? 16 : 20; x.strokeStyle = v === 8 ? b.col : '#fff3c4'; x.lineWidth = v === 2 ? 4 : 3; x.globalAlpha = .35; x.beginPath(); x.moveTo(-L, 0); x.lineTo(-L * .45, 0); x.stroke(); x.globalAlpha = 1; x.beginPath(); x.moveTo(-L * .45, 0); x.lineTo(0, 0); x.stroke(); }
      else if (v === 1) { x.rotate(-a); x.fillStyle = 'rgba(159,214,255,.35)'; circ(x, 0, 0, 10); x.fillStyle = '#e8f4ff'; x.beginPath(); x.ellipse(0, 3, 5, 4, -.4, 0, TAU); x.fill(); x.fillRect(3.5, -10, 2, 13); x.fillRect(3.5, -10, 6, 2.5); }
      else if (v === 3) { x.fillStyle = '#ffe9a6'; circ(x, 0, 0, 3.2); }
      else if (v === 4) { x.fillStyle = 'rgba(240,235,255,.35)'; circ(x, -10, 0, 7); x.fillStyle = '#f4f0ff'; circ(x, 0, 0, 6); }
      else if (v === 5) { x.strokeStyle = '#bff0ff'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(-26, 0); for (let k = -20; k <= 0; k += 6) x.lineTo(k, (Math.random() - .5) * 10); x.stroke(); }
      else if (v === 6) { x.fillStyle = '#ff5ab4'; circ(x, 0, 0, 6); x.fillStyle = 'rgba(255,90,180,.4)'; circ(x, -9, 0, 5); }
      else if (v === 7) { x.fillStyle = 'rgba(58,201,166,.4)'; circ(x, 0, 0, 11); x.fillStyle = '#9ff6e0'; x.beginPath(); x.moveTo(9, 0); x.lineTo(0, -6); x.lineTo(-9, 0); x.lineTo(0, 6); x.fill(); }
      else if (v === 9) { x.fillStyle = hexA(b.col, .35); circ(x, 0, 0, 16); x.fillStyle = b.col; circ(x, 0, 0, 9); x.fillStyle = '#fff'; circ(x, 0, 0, 4); }
      else if (v === 10) { x.fillStyle = 'rgba(200,180,255,.4)'; circ(x, 0, 0, 13); x.fillStyle = '#e8e0ff'; circ(x, 0, 0, 7); }
      else if (v === 11) { x.restore(); const o = UBY.get(b.own); if (o) { x.strokeStyle = '#8a8a8a'; x.lineWidth = 4; x.setLineDash([8, 4]); x.beginPath(); x.moveTo(o.x, o.y); x.lineTo(b.x, b.y); x.stroke(); x.setLineDash([]); } x.save(); x.translate(b.x, b.y); x.rotate(a); x.strokeStyle = '#d8d8d8'; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 11, -1.8, 1.8); x.stroke(); }
      else if (v === 12) { x.rotate(time * 14); x.fillStyle = '#4a8a4a'; x.fillRect(-9, -4, 18, 8); x.fillStyle = '#ff9a3a'; circ(x, 11, 0, 5 + Math.random() * 2); }
      else if (v === 13) { x.rotate(time * 12); x.fillStyle = '#f4ead8'; x.fillRect(-7, -10, 14, 20); x.fillStyle = '#b8282a'; x.fillRect(-4, -6, 8, 12); x.fillStyle = '#3ac9a6'; circ(x, 0, 0, 2.5); }
      else if (v === 14) { x.fillStyle = 'rgba(255,90,180,.45)'; circ(x, -10, 0, 9); x.fillStyle = '#ff5ab4'; rr(x, -6, -5, 14, 10, 3); x.fill(); x.fillStyle = '#fff27a'; x.fillRect(8, -2, 3, 4); }
      else if (v === 15) { x.strokeStyle = 'rgba(255,240,180,.5)'; x.lineWidth = 16; x.beginPath(); x.moveTo(-140, 0); x.lineTo(0, 0); x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = 5; x.stroke(); }
      x.restore();
    }
    function drawZone(x, z, top) {
      const mine = player && z.team === player.team, k = clamp(z.t / .4, 0, 1), aIn = clamp(z.age / .2, 0, 1) * k;
      if (z.ty === 'smoke') { if (!top) return; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + z.id, rr2 = z.r * (.35 + hash(z.id, i) * .5); x.fillStyle = 'rgba(170,170,165,' + (.5 * aIn) + ')'; circ(x, z.x + Math.cos(a) * rr2 + Math.sin(time + i) * 8, z.y + Math.sin(a) * rr2, z.r * .45); } return; }
      if (top) return;
      x.save(); x.globalAlpha = aIn;
      if (z.ty === 'fire') { x.fillStyle = 'rgba(255,120,30,.22)'; circ(x, z.x, z.y, z.r); for (let i = 0; i < 12; i++) { const a = hash(z.id, i) * TAU, d = Math.sqrt(hash(i, z.id)) * z.r * .85, f = .6 + Math.sin(time * 12 + i * 1.7) * .4; x.fillStyle = i % 3 ? 'rgba(255,150,40,.75)' : 'rgba(255,230,120,.85)'; circ(x, z.x + Math.cos(a) * d, z.y + Math.sin(a) * d, 12 * f + 6); } }
      else if (z.ty === 'heal') { x.fillStyle = 'rgba(90,180,255,.12)'; circ(x, z.x, z.y, z.r); x.strokeStyle = 'rgba(159,214,255,.6)'; x.lineWidth = 3; x.beginPath(); x.arc(z.x, z.y, z.r, 0, TAU); x.stroke(); x.fillStyle = 'rgba(220,240,255,.8)'; for (let i = 0; i < 6; i++) { const a = time * .8 + i, d = z.r * (.3 + (i % 3) * .2); x.font = '22px serif'; x.textAlign = 'center'; x.fillText('♪', z.x + Math.cos(a) * d, z.y + Math.sin(a) * d - ((time * 30 + i * 20) % 40)); } }
      else if (z.ty === 'hex') { x.fillStyle = 'rgba(167,122,216,.16)'; circ(x, z.x, z.y, z.r); x.strokeStyle = 'rgba(200,170,255,.8)'; x.lineWidth = 3; x.beginPath(); x.arc(z.x, z.y, z.r, 0, TAU); x.stroke(); x.save(); x.translate(z.x, z.y); x.rotate(time * .8); x.beginPath(); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU * 2; x.lineTo(Math.cos(a) * z.r * .8, Math.sin(a) * z.r * .8); } x.closePath(); x.stroke(); x.restore(); }
      else if (z.ty === 'rail') { x.strokeStyle = 'rgba(160,230,255,.25)'; x.lineWidth = z.w; x.lineCap = 'round'; x.beginPath(); x.moveTo(z.x, z.y); x.lineTo(z.x2, z.y2); x.stroke(); x.strokeStyle = '#d8a83a'; x.lineWidth = 6; x.stroke(); x.strokeStyle = '#e8fbff'; x.lineWidth = 2.5; x.beginPath(); const n = 18; for (let i = 0; i <= n; i++) { const t = i / n, px = lerp(z.x, z.x2, t), py = lerp(z.y, z.y2, t), a = Math.atan2(z.y2 - z.y, z.x2 - z.x) + Math.PI / 2, o = (Math.random() - .5) * 26; i ? x.lineTo(px + Math.cos(a) * o, py + Math.sin(a) * o) : x.moveTo(px, py); } x.stroke(); x.lineCap = 'butt'; }
      else if (z.ty === 'trap') { if (mine || z.fired) { x.strokeStyle = 'rgba(255,233,166,.7)'; x.lineWidth = 2; x.setLineDash([6, 6]); x.beginPath(); x.arc(z.x, z.y, z.r, 0, TAU); x.stroke(); x.setLineDash([]); x.fillStyle = '#c9a36a'; circ(x, z.x, z.y, 7); } }
      else if (z.ty === 'black') { x.fillStyle = 'rgba(5,5,12,.6)'; circ(x, z.x, z.y, z.r); x.strokeStyle = 'rgba(244,224,74,.8)'; x.lineWidth = 2.5; for (let i = 0; i < 3; i++) { const a = Math.random() * TAU, b = a + rand(.3, .8); x.beginPath(); x.arc(z.x, z.y, z.r * rand(.4, .95), a, b); x.stroke(); } }
      else if (z.ty === 'mural') { for (let i = 0; i < 14; i++) { const a = hash(z.id, i) * TAU, d = Math.sqrt(hash(i, z.id)) * z.r * .9; x.fillStyle = ['rgba(255,90,180,.28)', 'rgba(255,242,122,.28)', 'rgba(42,200,180,.28)', 'rgba(120,140,255,.28)'][i % 4]; circ(x, z.x + Math.cos(a) * d, z.y + Math.sin(a) * d, 40 + hash(i, i, z.id) * 40); } x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 3; x.setLineDash([14, 10]); x.beginPath(); x.arc(z.x, z.y, z.r, 0, TAU); x.stroke(); x.setLineDash([]); }
      else if (z.ty === 'show') { const p = clamp(z.age / 1, 0, 1); x.fillStyle = 'rgba(90,180,255,' + (.1 + p * .2) + ')'; circ(x, z.x, z.y, z.r); x.strokeStyle = '#9fd6ff'; x.lineWidth = 4; x.beginPath(); x.arc(z.x, z.y, z.r * p, 0, TAU); x.stroke(); x.beginPath(); x.arc(z.x, z.y, z.r, 0, TAU); x.stroke(); }
      else if (z.ty === 'rock') { const q = clamp(z.age / 1, 0, 1); x.fillStyle = 'rgba(255,70,50,' + (.1 + q * .22) + ')'; circ(x, z.x, z.y, z.r); x.strokeStyle = '#ff8a6a'; x.lineWidth = 4; x.beginPath(); x.arc(z.x, z.y, z.r, 0, TAU); x.stroke(); x.beginPath(); x.arc(z.x, z.y, z.r * q, 0, TAU); x.stroke(); x.fillStyle = 'rgba(40,36,34,' + q + ')'; circ(x, z.x, z.y - FS() * (1 - q) * 300, 26 + q * 10); }
      else if (z.ty === 'seance') { x.strokeStyle = 'rgba(167,122,216,.7)'; x.lineWidth = 4; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(z.x, z.y, z.r * (1 - ((z.age * 2 + i * .25) % 1)), i, i + 2.5); x.stroke(); } }
      x.restore();
    }
    function drawParts(x) {
      for (const q of parts) {
        const k = clamp(q.life / q.max, 0, 1);
        if (q.ring) { x.strokeStyle = q.col; x.globalAlpha = k; x.lineWidth = 5 * k + 1; x.beginPath(); x.arc(q.x, q.y, q.r, 0, TAU); x.stroke(); x.globalAlpha = 1; continue; }
        if (q.zap) { x.strokeStyle = q.col; x.lineWidth = 3; x.globalAlpha = k; x.beginPath(); x.moveTo(q.zap[0], q.zap[1]); for (let i = 1; i <= 6; i++) { const t = i / 6; x.lineTo(lerp(q.zap[0], q.zap[2], t) + (i < 6 ? rand(-14, 14) : 0), lerp(q.zap[1], q.zap[3], t) + (i < 6 ? rand(-14, 14) : 0)); } x.stroke(); x.globalAlpha = 1; continue; }
        if (q.cone) { const [a, r, h] = q.cone; x.fillStyle = q.col; x.globalAlpha = k * .45; x.beginPath(); x.moveTo(q.x, q.y); x.arc(q.x, q.y, r, a - h, a + h); x.closePath(); x.fill(); x.globalAlpha = 1; continue; }
        x.globalAlpha = k; x.fillStyle = q.col; if (q.coin) { x.fillRect(q.x - 3, q.y - 3, 6, 6); } else circ(x, q.x, q.y, q.size * (.4 + k * .6)); x.globalAlpha = 1;
      }
    }

    /* ---------- breakables, subway entrances, power-ups, the urn, orbs, the gator's heart ---------- */
    function drawBrk(x, p) {
      const live = p.hp > 0, X = p.x, Y = p.y;
      if (p.ty === 'phone') { x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(X - 12, Y - 10, 30, 30); if (live) { x.fillStyle = '#9a9a96'; x.fillRect(X - 14, Y - 14, 28, 28); x.fillStyle = '#c8392c'; x.fillRect(X - 14, Y - 14, 28, 7); x.fillStyle = '#2a2a2a'; x.fillRect(X - 7, Y - 4, 14, 12); x.fillStyle = 'rgba(255,211,74,' + (.4 + Math.sin(time * 4 + X) * .3) + ')'; circ(x, X + 9, Y - 9, 3); } else { x.fillStyle = '#5a5a56'; x.fillRect(X - 14, Y - 4, 28, 14); } }
      else if (p.ty === 'crate') { if (!live) { x.fillStyle = 'rgba(70,50,30,.55)'; x.fillRect(X - 16, Y - 2, 14, 6); x.fillRect(X + 3, Y + 5, 12, 5); x.fillRect(X - 4, Y - 10, 10, 5); return; } x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(X - 12, Y - 10, 34, 34); x.fillStyle = '#5e4020'; x.fillRect(X - 17, Y - 17, 34, 34); x.fillStyle = '#a87c42'; x.fillRect(X - 14, Y - 14, 28, 28); x.strokeStyle = '#5e4020'; x.lineWidth = 3; x.beginPath(); x.moveTo(X - 14, Y - 14); x.lineTo(X + 14, Y + 14); x.moveTo(X + 14, Y - 14); x.lineTo(X - 14, Y + 14); x.stroke(); x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(X - 14, Y - 14, 28, 3); }
      else if (p.ty === 'statue') { x.fillStyle = 'rgba(0,0,0,.35)'; circ(x, X + 6, Y + 8, 24); x.fillStyle = '#5a5248'; circ(x, X, Y, 24); x.fillStyle = '#7e746a'; circ(x, X, Y, 19); if (!live) { x.fillStyle = '#4a443c'; circ(x, X, Y, 9); return; } const g = x.createRadialGradient(X - 5, Y - 5, 2, X, Y, 16); g.addColorStop(0, '#fff6c0'); g.addColorStop(.5, '#ffd23d'); g.addColorStop(1, '#a8781a'); x.fillStyle = g; circ(x, X, Y, 13); x.fillStyle = '#c8962a'; x.fillRect(X - 15, Y - 3, 30, 6); x.fillStyle = '#fff6c0'; circ(x, X - 3, Y - 3, 4); const sp = (time * 1.4 + X) % 1; x.strokeStyle = 'rgba(255,246,192,' + (1 - sp) + ')'; x.lineWidth = 2; x.beginPath(); x.arc(X, Y, 16 + sp * 16, 0, TAU); x.stroke(); }
      else if (p.ty === 'slot') { x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(X - 15, Y - 17, 40, 46); x.fillStyle = live ? '#b8282a' : '#4a3a3a'; x.fillRect(X - 20, Y - 24, 40, 46); x.fillStyle = live ? '#e8c040' : '#6a6050'; x.fillRect(X - 20, Y - 24, 40, 6); x.fillRect(X - 20, Y + 16, 40, 6); x.fillStyle = '#141014'; x.fillRect(X - 15, Y - 13, 30, 18); if (live) { for (let k = 0; k < 3; k++) { x.fillStyle = ['#ff5ab4', '#7dff6a', '#ffd23d'][Math.floor(time * 5 + k * 1.7 + X) % 3]; x.fillRect(X - 13 + k * 10, Y - 11, 7, 14); } x.fillStyle = '#d8d8d8'; x.fillRect(X + 20, Y - 12, 4, 20); x.fillStyle = '#ff4f4f'; circ(x, X + 22, Y - 14, 5); x.fillStyle = '#ffe08a'; for (let k = 0; k < p.hp; k++) circ(x, X - 10 + k * 10, Y + 10, 3); } }
    }
    function drawPlaces(x) {
      for (const tp of TPS) { const X = tp[0], Y = tp[1], open = matchT >= TP_OPEN; x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(X - 44, Y - 30, 96, 70); x.fillStyle = '#3a3a3c'; x.fillRect(X - 50, Y - 36, 100, 72); for (let k = 0; k < 6; k++) { x.fillStyle = 'rgb(' + (24 + k * 12) + ',' + (24 + k * 12) + ',' + (28 + k * 12) + ')'; x.fillRect(X - 42 + k * 14, Y - 28, 14, 56); } x.strokeStyle = '#2f7a44'; x.lineWidth = 5; x.strokeRect(X - 50, Y - 36, 100, 72); if (!open) { x.strokeStyle = '#c8a24a'; x.lineWidth = 3; for (let k = -40; k <= 40; k += 16) { x.beginPath(); x.moveTo(X + k, Y - 30); x.lineTo(X + k, Y + 30); x.stroke(); } } for (const sy of [-36, 36]) { x.fillStyle = '#1a1a1a'; circ(x, X - 50, Y + sy, 8); x.fillStyle = open ? '#7dff9a' : '#3a6a48'; circ(x, X - 50, Y + sy, 6); }
        if (open && player && player.alive && dist(player.x, player.y, X, Y) < 64 && !(player.tpCD > 0)) { x.strokeStyle = '#9dffb0'; x.lineWidth = 5; x.beginPath(); x.arc(X, Y, 70, -Math.PI / 2, -Math.PI / 2 + TAU * clamp((player.tpT || 0) / 1.2, 0, 1)); x.stroke(); } }
      for (const q of PUPS) { x.fillStyle = 'rgba(0,0,0,.3)'; circ(x, q.x, q.y, 40); x.strokeStyle = q.on ? PUC[q.k] : 'rgba(200,200,200,.25)'; x.lineWidth = 4; x.setLineDash([10, 8]); x.beginPath(); x.arc(q.x, q.y, 40, time * (q.on ? 1.5 : 0), time * (q.on ? 1.5 : 0) + TAU); x.stroke(); x.setLineDash([]); if (!q.on) continue; const bob = Math.sin(time * 3) * 5; x.save(); x.translate(q.x, q.y + bob); x.rotate(Math.PI / 4); x.fillStyle = shade(PUC[q.k], -.4); x.fillRect(-19, -19, 38, 38); x.fillStyle = PUC[q.k]; x.fillRect(-15, -15, 30, 30); x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(-15, -15, 30, 7); x.restore(); }
      if (urn.st > 0) { const g = urnGoal(), ph = (time * .8) % 1; x.strokeStyle = 'rgba(159,240,255,' + (1 - ph) + ')'; x.lineWidth = 5; x.beginPath(); x.arc(g[0], g[1], 40 + ph * 80, 0, TAU); x.stroke(); x.strokeStyle = '#9ff0ff'; x.lineWidth = 4; x.setLineDash([12, 10]); x.beginPath(); x.arc(g[0], g[1], 110, 0, TAU); x.stroke(); x.setLineDash([]); }
    }
    function urnArt(x, X, Y, s) { x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(X + 5 * s, Y + 8 * s, 15 * s, 9 * s, 0, 0, TAU); x.fill(); x.fillStyle = '#2a6a7a'; x.beginPath(); x.ellipse(X, Y, 15 * s, 18 * s, 0, 0, TAU); x.fill(); x.fillStyle = '#4ff0ff'; x.beginPath(); x.ellipse(X, Y - 2 * s, 11 * s, 13 * s, 0, 0, TAU); x.fill(); x.fillStyle = '#c8a24a'; x.fillRect(X - 9 * s, Y - 22 * s, 18 * s, 6 * s); x.fillStyle = 'rgba(255,255,255,.7)'; circ(x, X - 4 * s, Y - 6 * s, 3.5 * s); }
    function drawLoose(x) {
      for (const o of orbs) { if (hid(o)) continue; const mine = player && o.team === player.team, k = clamp(o.t / 2.8, 0, 1), bob = Math.sin(time * 7 + o.id) * 3, c = mine ? '#9ff0ff' : '#ff9a6a'; x.fillStyle = hexA(c, .25); circ(x, o.x, o.y + bob, 22); x.fillStyle = c; circ(x, o.x, o.y + bob, 11); x.fillStyle = '#ffffff'; circ(x, o.x - 3, o.y + bob - 3, 4.5); x.strokeStyle = c; x.lineWidth = 3; x.beginPath(); x.arc(o.x, o.y + bob, 19, -Math.PI / 2, -Math.PI / 2 + TAU * k); x.stroke(); }
      if (urn.st === 1) urnArt(x, urn.x, urn.y + Math.sin(time * 3) * 4, 1.25);
      else if (urn.st === 2) { const c = UBY.get(urn.car); if (c && !hid(c)) urnArt(x, c.x, c.y - FS() * 34, .9); }
      if (rejuv) { const f = clamp(rejuv.t / 3.5, 0, 1), s = 1 + f * 2.2, X = rejuv.x, Y = rejuv.y; x.fillStyle = 'rgba(0,0,0,' + (.35 * (1 - f * .6)) + ')'; x.beginPath(); x.ellipse(X, Y + 10, 46, 26, 0, 0, TAU); x.fill(); x.save(); x.translate(X, Y - FS() * f * 240); x.scale(s, s); x.globalAlpha = 1 - f * .5; const pl = 1 + Math.sin(time * 6) * .08; x.scale(pl, pl); x.fillStyle = '#1e5a2a'; x.beginPath(); x.moveTo(0, 36); x.bezierCurveTo(-50, 0, -34, -40, 0, -16); x.bezierCurveTo(34, -40, 50, 0, 0, 36); x.fill(); x.fillStyle = '#7dff6a'; x.beginPath(); x.moveTo(0, 28); x.bezierCurveTo(-38, 0, -26, -30, 0, -10); x.bezierCurveTo(26, -30, 38, 0, 0, 28); x.fill(); x.fillStyle = 'rgba(255,255,255,.6)'; circ(x, -12, -8, 6); x.restore(); }
    }
    /* ---------- the world ---------- */
    let VIG = null, GRAIN = null;
    function drawWorld() {
      ctx.fillStyle = '#16131a'; ctx.fillRect(0, 0, W, H);
      FLIP = !!(player && player.team === 1);
      const tK = clamp(Math.round(cam.zoom * (G.d || 1) * 10) / 10, .5, 1.25); if (Math.abs(tK - chunkK) > .3 || !chunks.size) { if (Math.abs(tK - chunkK) > .3) chunks.clear(); chunkK = tK; }
      const sk = shake > .3 ? [rand(-shake, shake), rand(-shake, shake)] : [0, 0];
      const a = s2w(0, 0), b = s2w(W, H), x0 = Math.min(a[0], b[0]) - 60, x1 = Math.max(a[0], b[0]) + 60, y0 = Math.min(a[1], b[1]) - 60, y1 = Math.max(a[1], b[1]) + 60;
      const vis = u => u.x > x0 - u.r - 120 && u.x < x1 + u.r + 120 && u.y > y0 - u.r - 120 && u.y < y1 + u.r + 120;
      ctx.save(); ctx.translate(W / 2 + sk[0], H / 2 + sk[1]); ctx.scale(cam.zoom, cam.zoom); if (FLIP) ctx.rotate(Math.PI); ctx.translate(-cam.x, -cam.y);
      chunkBudget = 2;
      { /* paint one chunk just outside the view ahead of time, so walking never shows a blank square */ const m = 220, a0 = Math.max(0, Math.floor((x0 - m) / CHK)), a1 = Math.min(Math.ceil(WW / CHK) - 1, Math.floor((x1 + m) / CHK)), b0 = Math.max(0, Math.floor((y0 - m) / CHK)), b1 = Math.min(Math.ceil(WH / CHK) - 1, Math.floor((y1 + m) / CHK)); let missingVisible = false;
        for (let j = Math.max(0, Math.floor(y0 / CHK)); j <= Math.min(Math.ceil(WH / CHK) - 1, Math.floor(y1 / CHK)) && !missingVisible; j++) for (let i = Math.max(0, Math.floor(x0 / CHK)); i <= Math.min(Math.ceil(WW / CHK) - 1, Math.floor(x1 / CHK)); i++) if (!chunks.has(i + j * 64)) { missingVisible = true; break; }
        for (const k of [...chunks.keys()]) { const ci = k % 64, cj = Math.floor(k / 64); if (ci < a0 - 1 || ci > a1 + 1 || cj < b0 - 1 || cj > b1 + 1) chunks.delete(k); }
        if (!missingVisible) { chunkBudget = 1; outer: for (let j = b0; j <= b1; j++) for (let i = a0; i <= a1; i++) if (!chunks.has(i + j * 64)) { getChunk(i, j); break outer; } chunkBudget = 2; } }
      for (let j = Math.max(0, Math.floor(y0 / CHK)); j <= Math.min(Math.ceil(WH / CHK) - 1, Math.floor(y1 / CHK)); j++) for (let i = Math.max(0, Math.floor(x0 / CHK)); i <= Math.min(Math.ceil(WW / CHK) - 1, Math.floor(x1 / CHK)); i++) { const c = getChunk(i, j); if (c) ctx.drawImage(c, i * CHK, j * CHK, CHK + .5, CHK + .5); else { ctx.fillStyle = '#2a2622'; ctx.fillRect(i * CHK, j * CHK, CHK, CHK); } }
      for (const p of PHONES) { if (p.x < x0 - 40 || p.x > x1 + 40 || p.y < y0 - 40 || p.y > y1 + 40) continue; drawBrk(ctx, p); }
      drawPlaces(ctx);
      /* water glints, brazier flames, pigeons */
      for (let cy = Math.max(0, Math.floor(y0 / C)); cy <= Math.min(MH - 1, Math.floor(y1 / C)); cy++) for (let cx = Math.max(0, Math.floor(x0 / C)); cx <= Math.min(MW - 1, Math.floor(x1 / C)); cx++) { if (SOL[cy * MW + cx] !== 2 || inPitA(cx * C + 50, cy * C + 50)) continue; for (let k = 0; k < 3; k++) { const ph = (time * .5 + hash(cx, cy, 300 + k)) % 1, a = Math.sin(ph * Math.PI); ctx.strokeStyle = 'rgba(235,245,255,' + (a * .45) + ')'; ctx.lineWidth = 2; const gx = cx * C + 10 + hash(cx, cy, 310 + k) * 80, gy = cy * C + 10 + hash(cx, cy, 320 + k) * 80 + ph * 8; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + 10 + a * 8, gy); ctx.stroke(); } }
      for (const f of DEC.fires) { if (f.x < x0 - 40 || f.x > x1 + 40 || f.y < y0 - 40 || f.y > y1 + 40) continue; for (let k = 0; k < 6; k++) { const ph = (time * 1.6 + k / 6) % 1, fx = f.x + Math.sin(time * 7 + k * 2.3) * 5, fy = f.y - FS() * ph * 22; ctx.fillStyle = ph < .4 ? 'rgba(255,240,170,' + (1 - ph) + ')' : 'rgba(255,130,40,' + (1 - ph) * .9 + ')'; circ(ctx, fx, fy, 10 * (1 - ph) + 3); } }
      const flying = [];
      for (const b of DEC.birds) { if (b.x < x0 - 60 || b.x > x1 + 60 || b.y < y0 - 60 || b.y > y1 + 60) continue; const since = time - (b.fly || -99); if (since > 30) { for (const u of units) if (u.alive && (u.kind === 'hero' || u.kind === 'goon') && Math.abs(u.x - b.x) < 160 && Math.abs(u.y - b.y) < 160) { b.fly = time; sx('flap', b.x, b.y); break; } }
        const s2 = time - (b.fly || -99); for (let k = 0; k < b.n; k++) { const bx = b.x + (hash(k, b.n, b.x | 0) - .5) * 70, by = b.y + (hash(k, 3, b.y | 0) - .5) * 70; if (s2 < 1.8) flying.push([bx, by, k, s2, b]); else if (s2 > 30) { const peck = Math.sin(time * 6 + k * 1.7) > .6; ctx.save(); ctx.translate(bx, by); ctx.rotate(hash(k, 9, b.x | 0) * TAU); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(2, 3, 7, 4.5, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#8a8a92'; ctx.beginPath(); ctx.ellipse(0, 0, 7, 4.5, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#5a6a7a'; circ(ctx, peck ? 8 : 6, 0, 3); ctx.fillStyle = '#6a6a74'; ctx.fillRect(-9, -2, 4, 4); ctx.restore(); } } }
      const up = -FS(); for (const v of VENTS) { if (v.x < x0 || v.x > x1 || v.y < y0 - 80 || v.y > y1 + 80) continue; for (let k = 0; k < 5; k++) { const ph = (time * .45 + k / 5 + v.h) % 1; ctx.fillStyle = 'rgba(230,226,220,' + (.16 * (1 - ph)) + ')'; circ(ctx, v.x + Math.sin(time * 1.3 + k * 2 + v.h * 9) * 12 * ph, v.y + up * ph * 90, 12 + ph * 34); } }
      /* your team's zipline: lit up as far as your goons hold each lane */
      if (player) { ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; const t = player.team;
        for (let li = 0; li < 3; li++) { const L = LANES[li], lim = clamp(zipLimit(t, li), 0, L.total), a = t ? lim : 0, b = t ? L.total : lim; if (b <= a) continue; const pts = [laneAt(L, a)]; for (let i = 1; i < L.pts.length - 1; i++) if (L.len[i] > a && L.len[i] < b) pts.push(L.pts[i]); pts.push(laneAt(L, b));
          const pulse = .55 + Math.sin(time * 3) * .15; ctx.strokeStyle = hexA(TCOL[t], .25 * pulse); ctx.lineWidth = 14; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.strokeStyle = hexA(TCOL[t], .85); ctx.lineWidth = 3; ctx.stroke();
          const e = laneAt(L, t ? a : b); ctx.fillStyle = TCOL[t]; circ(ctx, e[0], e[1], 9 + Math.sin(time * 5) * 2); ctx.fillStyle = '#fff'; circ(ctx, e[0], e[1], 4); }
        ctx.restore(); }
      for (const z of zones) drawZone(ctx, z, false);
      for (const s of STRUCTS) if (vis(s)) drawStruct(ctx, s);
      for (const u of units) if (u.alive && u.kind !== 'hero' && u.kind !== 'struct' && vis(u)) drawUnit(ctx, u);
      for (const e of heroes) if (e.alive && vis(e)) drawHero(ctx, e);
      for (const bl of bullets) if (bl.x > x0 && bl.x < x1 && bl.y > y0 && bl.y < y1) drawBullet(ctx, bl);
      drawLoose(ctx);
      drawParts(ctx);
      for (const z of zones) drawZone(ctx, z, true);
      for (const [bx, by, k, s2] of flying) { const a = hash(k, 7, bx | 0) * TAU, d = s2 * 260, fx = bx + Math.cos(a) * d, fy = by + Math.sin(a) * d, sc = 1 + s2 * .8, wing = Math.sin(time * 30 + k) * 6 * sc; ctx.globalAlpha = clamp(1.8 - s2, 0, 1); ctx.strokeStyle = '#9a9aa2'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fx - 8 * sc, fy + wing); ctx.lineTo(fx, fy); ctx.lineTo(fx + 8 * sc, fy + wing); ctx.stroke(); ctx.globalAlpha = 1; }
      /* roofs: gone while you're inside, solid from the street */
      for (const B of BLDS) { const ins = !!player && roofAt(cam.x, cam.y) === B.i + 1 && (!player.alive || roofAt(player.x, player.y) === B.i + 1); B.a += ((ins ? 0 : 1) - B.a) * .16; if (B.a < .02 || B.x > x1 || B.x + B.w < x0 || B.y > y1 || B.y + B.h < y0) continue; ctx.globalAlpha = B.a; ctx.drawImage(roofOf(B), B.x, B.y, B.w, B.h); ctx.globalAlpha = 1; }
      drawAim(ctx);
      ctx.restore();
      /* dusk: tint the whole street blue-violet, then add the lights back on top */
      ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#c6badf'; ctx.fillRect(0, 0, W, H); ctx.restore();
      ctx.save(); ctx.translate(W / 2 + sk[0], H / 2 + sk[1]); ctx.scale(cam.zoom, cam.zoom); if (FLIP) ctx.rotate(Math.PI); ctx.translate(-cam.x, -cam.y); ctx.globalCompositeOperation = 'lighter';
      const LG = lampGlow();
      for (const l of DEC.lamps) { if (l.x < x0 - 120 || l.x > x1 + 120 || l.y < y0 - 120 || l.y > y1 + 120) continue; if (l.pole) { ctx.globalAlpha = .35; ctx.drawImage(poolOf(l.col), l.x - 60, l.y - 60, 120, 120); continue; } ctx.globalAlpha = .85 + Math.sin(time * 9 + l.x) * .05; ctx.drawImage(LG, l.x - 140, l.y - 140, 280, 280); }
      for (const f of DEC.fires) { if (f.x < x0 - 200 || f.x > x1 + 200 || f.y < y0 - 200 || f.y > y1 + 200) continue; ctx.globalAlpha = .75 + Math.sin(time * 11 + f.x) * .12; ctx.drawImage(LG, f.x - 190, f.y - 190, 380, 380); }
      for (const sg of SIGNS) { if (sg.news || (sg.B && sg.B.a < .6) || sg.x < x0 - 200 || sg.x > x1 + 200 || sg.y < y0 - 200 || sg.y > y1 + 200) continue; const on = !sg.f || Math.sin(time * 13 + sg.x) > -.6 || Math.sin(time * 2.1 + sg.y) > 0; if (!on) continue; ctx.globalAlpha = .55; ctx.drawImage(poolOf(sg.c), sg.x - 170, sg.y - 140, 340, 280); }
      for (const p of PHONES) if (p.hp > 0 && (p.ty === 'phone' || p.ty === 'statue' || p.ty === 'slot') && !hid(p) && p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1) { ctx.globalAlpha = .3 + Math.sin(time * 4 + p.x) * .15; ctx.drawImage(poolOf(p.ty === 'slot' ? '#ff4f8b' : '#ffd23d'), p.x - 40, p.y - 40, 80, 80); }
      for (const o of orbs) if (!hid(o)) { ctx.globalAlpha = .6; ctx.drawImage(poolOf(player && o.team === player.team ? '#4ff0ff' : '#ff7a2e'), o.x - 46, o.y - 46, 92, 92); }
      for (const q of PUPS) if (q.on) { ctx.globalAlpha = .7; ctx.drawImage(poolOf(PUC[q.k]), q.x - 90, q.y - 90, 180, 180); }
      if (urn.st === 1) { ctx.globalAlpha = .7; ctx.drawImage(poolOf('#4ff0ff'), urn.x - 80, urn.y - 80, 160, 160); }
      if (rejuv) { ctx.globalAlpha = .8; ctx.drawImage(poolOf('#7dff6a'), rejuv.x - 150, rejuv.y - 150, 300, 300); }
      for (const B of BLDS) if (B.a < .5 && B.x < x1 && B.x + B.w > x0 && B.y < y1 && B.y + B.h > y0) { ctx.globalAlpha = (1 - B.a) * .5; ctx.drawImage(LG, B.x - B.w * .15, B.y - B.h * .15, B.w * 1.3, B.h * 1.3); }
      for (const z of zones) if (z.ty === 'fire' || z.ty === 'heal' || z.ty === 'hex' || z.ty === 'rail' || z.ty === 'mural') { const c = { fire: '#ff8a2a', heal: '#5ab4ff', hex: '#a77ad8', rail: '#9fe8ff', mural: '#ff5ab4' }[z.ty], r = (z.r || 120) * 1.4, zx = z.x2 != null ? (z.x + z.x2) / 2 : z.x, zy = z.y2 != null ? (z.y + z.y2) / 2 : z.y, rr2 = z.x2 != null ? dist(z.x, z.y, z.x2, z.y2) * .7 : r; ctx.globalAlpha = .5; ctx.drawImage(poolOf(c), zx - rr2, zy - rr2, rr2 * 2, rr2 * 2); }
      for (const bl of bullets) if (bl.vis === 9 && bl.x > x0 && bl.x < x1 && bl.y > y0 && bl.y < y1) { ctx.globalAlpha = .7; ctx.drawImage(poolOf(bl.col || '#fff'), bl.x - 50, bl.y - 50, 100, 100); }
      ctx.restore();
      /* screen-space: signs, bars, names, numbers */
      const z = cam.zoom;
      for (const sg of SIGNS) { if ((sg.B && sg.B.a < .6) || sg.x < x0 - 100 || sg.x > x1 + 100 || sg.y < y0 - 40 || sg.y > y1 + 40) continue; const [px, py] = w2s(sg.x, sg.y), fs = Math.max(7, 26 * z * sg.k); ctx.font = (sg.news ? '700 ' : '') + fs + 'px ' + (sg.news ? FU : FT); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const on = !sg.f || Math.sin(time * 13 + sg.x) > -.6 || Math.sin(time * 2.1 + sg.y) > 0; if (sg.news) { ctx.fillStyle = '#c94a3a'; const tw = ctx.measureText(sg.s).width; ctx.fillRect(px - tw / 2 - 4, py - fs * .6, tw + 8, fs * 1.2); ctx.fillStyle = '#fff2c0'; ctx.fillText(sg.s, px, py); continue; } ctx.lineJoin = 'round'; ctx.strokeStyle = on ? hexA(sg.c, .35) : 'rgba(40,40,40,.6)'; ctx.lineWidth = fs * .35; ctx.strokeText(sg.s, px, py); ctx.fillStyle = on ? '#fff8ee' : '#555'; ctx.fillText(sg.s, px, py); if (on) { ctx.strokeStyle = sg.c; ctx.lineWidth = Math.max(1, fs * .08); ctx.strokeText(sg.s, px, py); } if (sg.bulbs) { ctx.fillStyle = Math.sin(time * 6) > 0 ? '#ffe08a' : '#a8803a'; const tw = ctx.measureText(sg.s).width; for (let k = -tw / 2 - 6; k <= tw / 2 + 6; k += 8) { circ(ctx, px + k, py - fs * .7, 1.6); circ(ctx, px + k, py + fs * .7, 1.6); } } }
      { const lab = (wx, wy, s, col, fs = 10) => { if (wx < x0 || wx > x1 || wy < y0 || wy > y1) return; const [px, py] = w2s(wx, wy); ctx.font = '700 ' + Math.round(fs * U()) + 'px ' + FU; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.strokeText(s, px, py); ctx.fillStyle = col; ctx.fillText(s, px, py); };
        const dn = FS() * 58;
        for (const q of PUPS) if (q.on) lab(q.x, q.y + dn, PUN[q.k], PUC[q.k]);
        for (const tp of TPS) lab(tp[0], tp[1] + dn, matchT < TP_OPEN ? 'SUBWAY · OPENS ' + fmtT(TP_OPEN) : 'SUBWAY · STAND HERE', '#9dffb0', 9);
        if (urn.st === 1) lab(urn.x, urn.y + dn, 'SOUL URN', '#9ff0ff');
        if (urn.st > 0) { const g = urnGoal(); lab(g[0], g[1] + dn, 'URN GOES HERE', '#9ff0ff'); }
        if (rejuv) lab(rejuv.x, rejuv.y + FS() * 96, rejuv.t > 0 ? 'THE HEART IS DROPPING' : 'PUNCH THE HEART!', '#a6ff8a', 12);
        for (const p of PHONES) if (p.ty === 'slot' && p.hp > 0 && !hid(p)) lab(p.x, p.y + dn * .8, 'PUNCH FOR SOULS', '#ffd23d', 8.5);
        for (const s of STRUCTS) if (s.alive && s.ph2) lab(s.x, s.y + FS() * (s.r + 30), 'CRACKED OPEN', '#ffb36b', 10); }
      const bar = (px, py, w, h, k, col, sh) => { ctx.fillStyle = 'rgba(10,8,8,.75)'; ctx.fillRect(px - w / 2 - 1, py - 1, w + 2, h + 2); ctx.fillStyle = col; ctx.fillRect(px - w / 2, py, w * clamp(k, 0, 1), h); if (sh) { ctx.fillStyle = 'rgba(235,230,255,.85)'; ctx.fillRect(px - w / 2 + w * clamp(k, 0, 1), py, w * clamp(sh, 0, 1 - clamp(k, 0, 1)), h); } };
      const u0 = U();
      for (const s of STRUCTS) { if (!s.alive || !vis(s)) continue; const [px, py] = w2s(s.x, s.y); const w = clamp(s.r * z * 1.8, 40, 140); bar(px, py - s.r * z - 16, w, 6, s.hp / s.mhp, player && s.team === player.team ? '#8fe07a' : '#ff6a5a'); if (s.inv) { ctx.fillStyle = 'rgba(220,235,255,.9)'; ctx.font = '700 ' + Math.round(10 * u0) + 'px ' + FU; ctx.textAlign = 'center'; ctx.fillText('PROTECTED', px, py - s.r * z - 26); } }
      for (const u of units) { if (!u.alive || u.kind === 'hero' || u.kind === 'struct' || !vis(u) || hid(u)) continue; if (u.hp >= u.mhp && u.nt !== 'gator') continue; const [px, py] = w2s(u.x, u.y); const w = u.nt === 'gator' ? 120 : u.kind === 'neut' ? 40 : 30; bar(px, py - u.r * z - 10, w, u.nt === 'gator' ? 7 : 4, u.hp / u.mhp, u.team === 2 ? '#e8c66a' : player && u.team === player.team ? '#8fe07a' : '#ff6a5a'); }
      for (const e of heroes) { if (!e.alive || !vis(e) || (hid(e) && e !== player)) continue; const ally = player && e.team === player.team; if (e.invisT > 0 && e.revealT <= 0 && !ally && !(player && dist(player.x, player.y, e.x, e.y) < 170)) continue; const [px, py] = w2s(e.x, e.y), w = 56 * u0, by = py - 34 * z - 16 * u0; bar(px, by, w, 6 * u0, e.hp / e.mhp, e === player ? '#a6f07a' : ally ? '#8fe07a' : '#ff6a5a', e.shV / e.mhp); ctx.fillStyle = TCOL[e.team]; ctx.fillRect(px - w / 2 - 16 * u0, by - 3 * u0, 13 * u0, 12 * u0); ctx.fillStyle = '#111'; ctx.font = '700 ' + Math.round(9 * u0) + 'px ' + FU; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e.level, px - w / 2 - 9.5 * u0, by + 3 * u0); if (e !== player) { ctx.font = '600 ' + Math.round(10.5 * u0) + 'px ' + FU; ctx.fillStyle = ally ? '#e8f4e0' : '#ffd0c8'; ctx.fillText(e.name, px, by - 9 * u0); } }
      for (const n of nums) { if (hid(n)) continue; const [px, py] = w2s(n.x, n.y); ctx.globalAlpha = clamp(n.life * 2, 0, 1); ctx.font = '700 ' + Math.round((n.small ? 12 : n.big ? 20 : 15) * u0) + 'px ' + FU; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.strokeText(n.v, px, py); ctx.fillStyle = n.col; ctx.fillText(n.v, px, py); ctx.globalAlpha = 1; }
      /* dusk lighting + film grain */
      if (!VIG || VIG.width !== Math.round(W / 3) || VIG.height !== Math.round(H / 3)) { VIG = mkc(Math.round(W / 3), Math.round(H / 3)); const v = VIG.getContext('2d'), g = v.createRadialGradient(VIG.width / 2, VIG.height / 2, Math.min(VIG.width, VIG.height) * .3, VIG.width / 2, VIG.height / 2, Math.max(VIG.width, VIG.height) * .72); g.addColorStop(0, 'rgba(30,18,40,0)'); g.addColorStop(1, 'rgba(14,8,20,.55)'); v.fillStyle = g; v.fillRect(0, 0, VIG.width, VIG.height); }
      ctx.drawImage(VIG, 0, 0, W, H);
      if (!GRAIN) { GRAIN = mkc(160, 160); const g = GRAIN.getContext('2d'); for (let i = 0; i < 2200; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(255,240,220,.5)' : 'rgba(0,0,0,.6)'; g.fillRect(Math.random() * 160, Math.random() * 160, 1, 1); } }
      ctx.save(); ctx.globalAlpha = .07; const gx = -Math.random() * 160, gy = -Math.random() * 160; for (let yy = gy; yy < H; yy += 160) for (let xx = gx; xx < W; xx += 160) ctx.drawImage(GRAIN, xx, yy); ctx.restore();
      if (hurtFx > 0) { ctx.fillStyle = 'rgba(200,30,20,' + hurtFx * .35 + ')'; ctx.fillRect(0, 0, W, H); }
    }
    /* phone ability aiming preview */
    function drawAim(x) {
      const A = TS.ab, p = player; if (!A || !p || !p.alive) return; const ab = Object.assign({}, p.H.ab[A.i], { range: rngOf(p, A.i) }), aim = abAim(A);
      x.save(); x.globalAlpha = .8; x.strokeStyle = A.cancel ? 'rgba(255,90,90,.8)' : 'rgba(255,240,200,.75)'; x.fillStyle = A.cancel ? 'rgba(255,90,90,.12)' : 'rgba(255,240,200,.12)'; x.lineWidth = 4;
      if (ab.range && ab.k !== 'self') { x.setLineDash([10, 10]); x.beginPath(); x.arc(p.x, p.y, ab.range, 0, TAU); x.stroke(); x.setLineDash([]); }
      if (ab.k === 'dir') { const L = Math.min(ab.range || 400, 900), ex = p.x + Math.cos(aim.a) * L, ey = p.y + Math.sin(aim.a) * L; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(ex, ey); x.lineWidth = 26; x.globalAlpha = .4; x.strokeStyle = '#fff4d0'; x.stroke(); x.globalAlpha = .95; x.lineWidth = 4; x.strokeStyle = '#ffd860'; x.stroke(); x.fillStyle = '#ffd860'; x.beginPath(); x.moveTo(ex + Math.cos(aim.a) * 34, ey + Math.sin(aim.a) * 34); x.lineTo(ex + Math.cos(aim.a + 2.4) * 30, ey + Math.sin(aim.a + 2.4) * 30); x.lineTo(ex + Math.cos(aim.a - 2.4) * 30, ey + Math.sin(aim.a - 2.4) * 30); x.fill(); }
      else if (ab.k === 'point') { x.globalAlpha = .9; x.strokeStyle = '#ffd860'; x.fillStyle = 'rgba(255,216,96,.18)'; x.beginPath(); x.arc(aim.x, aim.y, 80, 0, TAU); x.fill(); x.lineWidth = 4; x.stroke(); x.setLineDash([8, 8]); x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(aim.x, aim.y); x.stroke(); x.setLineDash([]); }
      else { x.beginPath(); x.arc(p.x, p.y, 120, 0, TAU); x.fill(); x.stroke(); }
      x.restore();
    }

    /* ---------- UI helpers (art-deco menus: gold double frames, Limelight + Oswald) ---------- */
    function tx(s, x, y, size, col, align = 'center', font = FU, w = 600) { ctx.font = w + ' ' + size + 'px ' + font; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(2, size / 5); ctx.strokeStyle = 'rgba(8,6,10,.7)'; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y); }
    function deco(x, y, w, h, o = {}) {
      const g = o.gold || '#d9b45a';
      ctx.fillStyle = o.fill || 'rgba(14,12,20,.86)'; ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = g; ctx.lineWidth = o.on ? 3 : 1.6; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
      ctx.strokeStyle = hexA(g.length === 7 ? g : '#d9b45a', .45); ctx.lineWidth = 1; ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
      const k = Math.min(10, w / 8, h / 4); ctx.fillStyle = g; for (const [cx, cy, sx2, sy2] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + sx2 * k, cy); ctx.lineTo(cx, cy + sy2 * k); ctx.fill(); }
      if (o.on) { ctx.fillStyle = hexA('#d9b45a', .12); ctx.fillRect(x + 5, y + 5, w - 10, h - 10); }
    }
    function button(id, x, y, w, h, label, o = {}) {
      BTN.push({ id, x, y, w, h, fn: o.fn });
      if (o.round) { ctx.save(); ctx.fillStyle = o.fill || 'rgba(14,12,20,.62)'; circ(ctx, x + w / 2, y + h / 2, w / 2); ctx.strokeStyle = o.on ? '#ffe9a6' : o.col || 'rgba(217,180,90,.85)'; ctx.lineWidth = o.on ? 3 : 2; ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, w / 2 - 1, 0, TAU); ctx.stroke(); ctx.restore(); if (label) tx(label, x + w / 2, y + h / 2, o.fs || h * .3, o.tc || '#f4ead0', 'center', FU, 700); return; }
      deco(x, y, w, h, { fill: o.fill || (o.alt ? 'rgba(18,30,52,.92)' : o.dim ? 'rgba(20,18,24,.8)' : 'rgba(40,28,14,.92)'), gold: o.alt ? '#8fc4ff' : o.dim ? 'rgba(160,150,130,.6)' : '#e6c068', on: o.on });
      if (label) tx(label, x + w / 2, y + h / 2 + 1, o.fs || Math.min(h * .44, w / Math.max(4, label.length * .62)), o.tc || (o.alt ? '#dceaff' : o.dim ? '#a8a090' : '#ffe9b0'), 'center', o.font || FU, 600);
    }
    function wrap(s, maxW, font) { ctx.font = font; const words = String(s).split(' '), out = []; let l = ''; for (const w of words) { const t = l ? l + ' ' + w : w; if (ctx.measureText(t).width > maxW && l) { out.push(l); l = w; } else l = t; } if (l) out.push(l); return out; }

    /* ---------- HUD ---------- */
    const hid = u => { const r = roofAt(u.x, u.y); return r > 0 && BLDS[r - 1].a > .5; };
    function seenByMe(e) { if (!player) return false; if (e.team === player.team) return true; if (e.invisT > 0 && e.revealT <= 0) return false; if (hid(e) && e.revealT <= 0) return false; for (const h of heroes) if (h.alive && h.team === player.team && dist(h.x, h.y, e.x, e.y) < 1100) return true; for (const s of STRUCTS) if (s.alive && s.team === player.team && dist(s.x, s.y, e.x, e.y) < 900) return true; return e.revealT > 0; }
    function miniDraw(mx, my, mw, mh, big) {
      ctx.save(); ctx.fillStyle = 'rgba(10,8,12,.8)'; ctx.fillRect(mx - 3, my - 3, mw + 6, mh + 6); ctx.strokeStyle = '#d9b45a'; ctx.lineWidth = 1.5; ctx.strokeRect(mx - 3, my - 3, mw + 6, mh + 6);
      ctx.beginPath(); ctx.rect(mx, my, mw, mh); ctx.clip();
      if (FLIP) { ctx.translate(mx * 2 + mw, my * 2 + mh); ctx.rotate(Math.PI); }
      if (!MINI) makeMini(); ctx.imageSmoothingEnabled = false; ctx.drawImage(MINI, mx, my, mw, mh); ctx.imageSmoothingEnabled = true;
      const k = mw / WW, P = (x, y) => [mx + x * k, my + y * k];
      for (const L of LANES) { ctx.strokeStyle = hexA(L.col, .8); ctx.lineWidth = big ? 3 : 1.6; ctx.beginPath(); L.pts.forEach((p, i) => { const q = P(p[0], p[1]); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke(); }
      for (const c of CAMPS) if (c.alive > 0 || (CL() && units.some(u => u.alive && u.kind === 'neut' && dist(u.x, u.y, c.x, c.y) < 200))) { const q = P(c.x, c.y); ctx.fillStyle = '#e8c66a'; circ(ctx, q[0], q[1], big ? 4 : 1.8); }
      for (const s of STANDS) { const q = P(s[0], s[1]); ctx.fillStyle = '#fff2c0'; ctx.fillRect(q[0] - (big ? 4 : 2), q[1] - (big ? 4 : 2), big ? 8 : 4, big ? 8 : 4); }
      for (const q0 of PUPS) if (q0.on) { const q = P(q0.x, q0.y); ctx.fillStyle = PUC[q0.k]; ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(Math.PI / 4); ctx.fillRect(-(big ? 4 : 2.2), -(big ? 4 : 2.2), big ? 8 : 4.4, big ? 8 : 4.4); ctx.restore(); }
      if (matchT >= TP_OPEN) for (const tp of TPS) { const q = P(tp[0], tp[1]); ctx.fillStyle = '#7dff9a'; ctx.fillRect(q[0] - (big ? 3 : 1.6), q[1] - (big ? 3 : 1.6), big ? 6 : 3.2, big ? 6 : 3.2); }
      if (urn.st > 0) { const g = urnGoal(), q = P(urn.x, urn.y), q2 = P(g[0], g[1]); ctx.strokeStyle = '#9ff0ff'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(q2[0], q2[1], big ? 7 : 3.5, 0, TAU); ctx.stroke(); ctx.fillStyle = '#9ff0ff'; circ(ctx, q[0], q[1], (big ? 5 : 2.8) + Math.sin(time * 6) * .8); }
      if (rejuv) { const q = P(PIT[0], PIT[1]); ctx.fillStyle = '#a6ff8a'; circ(ctx, q[0], q[1], (big ? 7 : 3.5) + Math.sin(time * 8)); }
      if (gatorU && gatorU.alive) { const q = P(PIT[0], PIT[1]); ctx.fillStyle = '#7fd05a'; circ(ctx, q[0], q[1], big ? 7 : 3.5); }
      for (const s of STRUCTS) { const q = P(s.x, s.y), r = (s.st === 'idol' ? 4.5 : s.st === 'shrine' ? 3 : 2.6) * (big ? 2 : 1); ctx.fillStyle = s.alive ? TCOL[s.team] : 'rgba(120,120,120,.6)'; ctx.fillRect(q[0] - r, q[1] - r, r * 2, r * 2); if (s.alive) { ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.strokeRect(q[0] - r, q[1] - r, r * 2, r * 2); } }
      for (const u of units) if (u.alive && u.kind === 'goon' && player && (u.team === player.team || seenByMe(u))) { const q = P(u.x, u.y); ctx.fillStyle = u.team ? '#7fb6ff' : '#ffc66a'; ctx.fillRect(q[0] - .9, q[1] - .9, 1.8, 1.8); }
      for (const e of heroes) { if (!e.alive || e === player || !seenByMe(e)) continue; const q = P(e.x, e.y); ctx.fillStyle = e.team === player.team ? e.H.col : '#ff4a3a'; circ(ctx, q[0], q[1], big ? 6 : 3); ctx.strokeStyle = e.team === player.team ? '#fff' : '#000'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(q[0], q[1], big ? 6 : 3, 0, TAU); ctx.stroke(); }
      if (player && player.alive) { const q = P(player.x, player.y); ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(player.ang); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1; const s = big ? 2 : 1; ctx.beginPath(); ctx.moveTo(6 * s, 0); ctx.lineTo(-4 * s, -4 * s); ctx.lineTo(-2 * s, 0); ctx.lineTo(-4 * s, 4 * s); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
      const vw = W / cam.zoom * k, vh = H / cam.zoom * k, q = P(cam.x, cam.y); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1; ctx.strokeRect(q[0] - vw / 2, q[1] - vh / 2, vw, vh);
      ctx.restore();
    }
    function hud() {
      const u = U(), T = G.touchMode, p = player; if (!p) return;
      /* scoreboard */
      const kills = [0, 0]; heroes.forEach(h => { kills[h.team] += h.kills; }); const me = p.team, op = 1 - me;
      const sw = Math.min(W - 16, 300 * u), sh = 36 * u, sx0 = (W - sw) / 2, sy0 = 6 * u;
      deco(sx0, sy0, sw, sh, { fill: 'rgba(12,10,16,.82)' }); BTN.push({ id: 'board', x: sx0, y: sy0, w: sw, h: sh, fn: () => { showBoard = !showBoard; } });
      const idolK = t => { const s = STRUCTS.find(o => o.st === 'idol' && o.team === t); return s && s.alive ? s.hp / s.mhp : 0; };
      for (const [t, side] of [[me, -1], [op, 1]]) { const cx = W / 2 + side * sw * .3; tx(String(kills[t]), cx, sy0 + sh * .42, 18 * u, TCOL[t], 'center', FU, 700); ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(cx - sw * .15, sy0 + sh - 9 * u, sw * .3, 4 * u); ctx.fillStyle = TCOL[t]; ctx.fillRect(cx - sw * .15, sy0 + sh - 9 * u, sw * .3 * idolK(t), 4 * u); tx(t === me ? 'YOU' : 'THEM', cx + side * sw * .1, sy0 + sh * .42, 8.5 * u, 'rgba(240,230,210,.6)', 'center', FU, 500); }
      tx(fmtT(matchT), W / 2, sy0 + sh * .42, 14 * u, '#f4ead0', 'center', FU, 600); tx(gatorOn(me) ? 'GATOR ' + Math.ceil(gatorBuff[me]) : 'WAVE ' + Math.max(0, Math.ceil(waveT)), W / 2, sy0 + sh * .8, 8 * u, gatorOn(me) ? '#a6ff8a' : 'rgba(240,230,210,.55)', 'center', FU, 500);
      /* minimap */
      const mh = T ? clamp(H * .2, 90, 170) : clamp(H * .3, 130, 260), mw = mh * WW / WH, mmx = 8 * u, mmy = sy0 + sh + 10 * u;
      miniDraw(mmx, mmy, mw, mh, false); BTN.push({ id: 'map', x: mmx - 4, y: mmy - 4, w: mw + 8, h: mh + 8, fn: () => { showMap = true; } });
      /* shop button + feed */
      const shopW = 74 * u, shopH = 30 * u, shx = W - shopW - 8 * u, shy = sy0 + sh + 10 * u, cheap = ITEMS.some(it => !owns(p, it.id) && p.souls >= priceOf(p, it) && (p.items.length < slotsOf(p) || (it.from && p.items.includes(it.from))));
      button('shop', shx, shy, shopW, shopH, 'SHOP' + (T ? '' : ' (B)'), { fs: 12 * u, on: cheap && atShop(p), fn: () => { shopOpen = true; } });
      tx('✦ ' + Math.floor(p.souls).toLocaleString(), shx + shopW / 2, shy + shopH + 10 * u, 11 * u, '#9ff0ff', 'center', FU, 600);
      let fy = shy + shopH + 26 * u; for (const f of feed) { if (f.t <= 0) continue; ctx.globalAlpha = clamp(f.t, 0, 1); const s = f.a + '   ›   ' + f.v; ctx.font = '600 ' + Math.round(10.5 * u) + 'px ' + FU; const w = ctx.measureText(s).width + 14; ctx.fillStyle = 'rgba(10,8,12,.7)'; ctx.fillRect(W - w - 8 * u, fy - 9 * u, w, 18 * u); tx(f.a, W - w - 8 * u + 7, fy, 10.5 * u, TCOL[f.at] || '#e8c66a', 'left', FU, 600); tx(f.v, W - 8 * u - 7, fy, 10.5 * u, TCOL[f.vt] || '#ddd', 'right', FU, 600); ctx.font = '600 ' + Math.round(10.5 * u) + 'px ' + FU; tx('›', W - 8 * u - 7 - ctx.measureText(f.v).width - 9 * u, fy, 11 * u, '#f4ead0', 'center', FU, 600); ctx.globalAlpha = 1; fy += 21 * u; }
      /* messages */
      if (banner) { ctx.globalAlpha = clamp(banner.t, 0, 1); tx(banner.s.toUpperCase(), W / 2, sy0 + sh + 22 * u, 15 * u, '#f4ead0', 'center', FT, 400); ctx.globalAlpha = 1; }
      if (bigMsg) { ctx.globalAlpha = clamp(bigMsg.t * 1.5, 0, 1); const fs = Math.min(24 * u, (W - 12) / (bigMsg.s.length * .66)); tx(bigMsg.s, W / 2, H * .3, fs, bigMsg.c, 'center', FU, 700); ctx.globalAlpha = 1; }
      toasts.forEach((t, i) => { ctx.globalAlpha = clamp(t.t, 0, 1); tx(t.s, W / 2, H * (T ? .62 : .7) + i * 18 * u, 12 * u, t.c, 'center', FU, 600); ctx.globalAlpha = 1; });
      { /* what you're holding: power-up, urn, ability points */
        const lines = []; if (p.puT > 0) lines.push([PUN[p.pu] + ' ' + Math.ceil(p.puT) + 's', PUC[p.pu]]);
        if (urn.st === 2 && urn.car === p.id) lines.push(['CARRYING THE URN · follow the blue ring on the map · shooting drops it', '#9ff0ff']);
        if (p.alive && [0, 1, 2, 3].some(i => canUp(p, i))) lines.push([p.unl > 0 && p.ab.slice(0, 3).some(v => !v) ? (T ? 'TAP + TO UNLOCK AN ABILITY' : 'UNLOCK AN ABILITY: ALT+1-3 OR CLICK +') : (T ? 'ABILITY POINT: TAP + TO UPGRADE' : p.ap + ' ABILITY POINT' + (p.ap > 1 ? 'S' : '') + ': ALT+1-4 OR CLICK +'), '#ffe9a6']);
        lines.forEach(([s, c], i) => tx(s, W / 2, sy0 + sh + (banner ? 40 : 22) * u + i * 15 * u, Math.min(10.5 * u, W / (s.length * .52)), c, 'center', FU, 700)); }
      if (!p.alive) { ctx.fillStyle = 'rgba(10,6,14,.45)'; ctx.fillRect(0, H * .38, W, 80 * u); tx('BACK IN ' + Math.max(1, Math.ceil(p.rsp)), W / 2, H * .38 + 30 * u, 26 * u, '#f4ead0', 'center', FT, 400); tx('Spend your souls in the SHOP while you wait', W / 2, H * .38 + 60 * u, 11 * u, 'rgba(240,230,210,.75)', 'center', FU, 500); }
      /* hp / level / souls */
      const lvlK = p.level >= LV.length ? 1 : (p.earned - LV[p.level - 1]) / (LV[p.level] - LV[p.level - 1]);
      const narrow = !T && W < 860, ar = (narrow ? 21 : 25) * u, ay = H - ar - (narrow ? 22 : 26) * u;
      const hpW = T ? Math.min(W * .3, 150 * u) : narrow ? Math.min(W * .56, 280 * u) : 240 * u, hpH = (T ? 10 : 13) * u, hx = T ? 10 * u : narrow ? (W - hpW) / 2 : 82 * u, hy = T ? H - hpH - 10 * u : narrow ? ay - ar - hpH - 20 * u : H - hpH - 22 * u;
      if (!T && !narrow) { const pcx = 40 * u, pcy = H - 42 * u; ctx.fillStyle = 'rgba(12,10,16,.85)'; circ(ctx, pcx, pcy, 32 * u); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 5 * u; ctx.beginPath(); ctx.arc(pcx, pcy, 30 * u, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#ffe9a6'; ctx.beginPath(); ctx.arc(pcx, pcy, 30 * u, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(lvlK, 0, 1)); ctx.stroke(); ctx.save(); ctx.translate(pcx, pcy); ctx.rotate(-Math.PI / 2); person(ctx, p.H, 1.1 * u, { gun: p.H.gun.vis }); ctx.restore(); ctx.fillStyle = '#ffe9a6'; circ(ctx, pcx + 22 * u, pcy + 22 * u, 10 * u); tx(String(p.level), pcx + 22 * u, pcy + 22 * u, 11 * u, '#1a1408', 'center', FU, 700); }
      ctx.fillStyle = 'rgba(10,8,12,.8)'; ctx.fillRect(hx - 2, hy - 2, hpW + 4, hpH + 4); ctx.fillStyle = '#3a1a18'; ctx.fillRect(hx, hy, hpW, hpH); ctx.fillStyle = '#7ddc5a'; ctx.fillRect(hx, hy, hpW * clamp(p.hp / p.mhp, 0, 1), hpH); if (p.shV > 0) { ctx.fillStyle = 'rgba(235,230,255,.85)'; ctx.fillRect(hx + hpW * clamp(p.hp / p.mhp, 0, 1), hy, hpW * clamp(p.shV / p.mhp, 0, 1 - p.hp / p.mhp), hpH); }
      tx(Math.ceil(p.hp) + ' / ' + p.mhp, hx + hpW / 2, hy + hpH / 2 + .5, hpH * .78, '#fff', 'center', FU, 600);
      if (T || narrow) { tx('LV ' + p.level, hx, hy - 10 * u, 11 * u, '#ffe9a6', 'left', FU, 700); ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(hx + 34 * u, hy - 12 * u, 50 * u, 4 * u); ctx.fillStyle = '#ffe9a6'; ctx.fillRect(hx + 34 * u, hy - 12 * u, 50 * u * clamp(lvlK, 0, 1), 4 * u); }
      else { tx(p.name + ' · ' + p.H.name.toUpperCase(), hx, hy - 30 * u, 12 * u, '#f4ead0', 'left', FU, 600); tx('✦ ' + Math.floor(p.souls).toLocaleString() + ' souls', hx, hy - 13 * u, 11 * u, '#9ff0ff', 'left', FU, 500); }
      if (!T) { const pip = p.S.dashes; for (let i = 0; i < pip; i++) { const f = clamp(p.stam - i, 0, 1); ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(hx + hpW - (pip - i) * 22 * u, hy - 18 * u + (narrow ? 4 * u : 0), 18 * u, 5 * u); ctx.fillStyle = '#ffe9a6'; ctx.fillRect(hx + hpW - (pip - i) * 22 * u, hy - 18 * u + (narrow ? 4 * u : 0), 18 * u * f, 5 * u); } }
      /* abilities */
      const icon = (i, cx, cy, r) => {
        const A = p.H.ab[i], cd = p.cds[i], locked = p.ab[i] < 1, cdm = cdOf(p, i);
        ctx.fillStyle = 'rgba(14,12,20,.78)'; circ(ctx, cx, cy, r); ctx.fillStyle = hexA(p.H.col, locked ? .15 : .35); circ(ctx, cx, cy, r * .82);
        abIcon(p.H.key, i, cx, cy, r * .55, locked ? '#777' : '#fff');
        if (cd > 0 && !locked) { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r * .82, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(cd / cdm, 0, 1)); ctx.closePath(); ctx.fill(); tx(cd > 1 ? String(Math.ceil(cd)) : cd.toFixed(1), cx, cy, r * .55, '#fff', 'center', FU, 700); }
        if (locked) tx(i === 3 ? 'LV' + ULT_LVL : 'LOCKED', cx, cy + r * .45, r * (i === 3 ? .32 : .26), '#bbb', 'center', FU, 700);
        for (let k = 0; k < 3; k++) { ctx.fillStyle = p.ab[i] - 1 > k ? '#ffe08a' : 'rgba(0,0,0,.65)'; ctx.strokeStyle = '#d9b45a'; ctx.lineWidth = 1; const qx = cx + (k - 1) * r * .42, qy = cy + r * .98; ctx.beginPath(); ctx.moveTo(qx, qy - r * .17); ctx.lineTo(qx + r * .17, qy); ctx.lineTo(qx, qy + r * .17); ctx.lineTo(qx - r * .17, qy); ctx.closePath(); ctx.fill(); ctx.stroke(); }
        if (p.alive && canUp(p, i)) { const pr = Math.max(9, r * .42), qx = cx - r * .72, qy = cy - r * .86, pl = 1 + Math.sin(time * 6) * .08; ctx.fillStyle = '#1a1408'; circ(ctx, qx, qy, pr * pl + 2); ctx.fillStyle = '#ffd23d'; circ(ctx, qx, qy, pr * pl); tx('+', qx, qy + .5, pr * 1.6, '#1a1408', 'center', FU, 700); UPB.push({ id: 'up' + i, x: qx - pr - 5, y: qy - pr - 5, w: pr * 2 + 10, h: pr * 2 + 10, fn: () => uiUp(i) }); }
        ctx.strokeStyle = i === 3 ? '#ffe9a6' : '#d9b45a'; ctx.lineWidth = i === 3 ? 3 : 2; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke();
        if (p.sil > 0) { ctx.strokeStyle = '#ff6a8a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - r * .6, cy - r * .6); ctx.lineTo(cx + r * .6, cy + r * .6); ctx.stroke(); }
      };
      UPB = [];
      if (!T) {
        const r = ar, gap = (narrow ? 16 : 12) * u, tot = 4 * r * 2 + 3 * gap, ax = W / 2 - tot / 2 + r;
        for (let i = 0; i < 4; i++) { const cx = ax + i * (r * 2 + gap); icon(i, cx, ay, r); tx(String(i + 1), cx - r * .8, ay - r * .8, 10 * u, '#ffe9a6', 'center', FU, 700); if (!narrow) tx(p.H.ab[i].n, cx, ay + r + 10 * u, 9 * u, 'rgba(240,230,210,.8)', 'center', FU, 500); BTN.push({ id: 'ab' + i, x: cx - r, y: ay - r, w: r * 2, h: r * 2, fn: () => { const [wx, wy] = s2w(mouse.x, mouse.y); doCast(i, Math.atan2(wy - p.y, wx - p.x), wx, wy); } }); }
        const rx = W - 14 * u; tx(p.reload > 0 ? 'RELOADING' : p.ammo + ' / ' + p.S.mag, rx, H - (narrow ? 36 : 46) * u, p.reload > 0 ? 13 * u : (narrow ? 17 : 22) * u, p.ammo <= p.S.mag * .2 ? '#ff9a7a' : '#f4ead0', 'right', FU, 700); tx(p.H.gun.name.toUpperCase(), rx, H - (narrow ? 18 : 24) * u, 9.5 * u, 'rgba(240,230,210,.7)', 'right', FU, 500);
        const z = nearZip(p, ...moveVec()); if (p.alive && (z || p.zip)) tx(p.zip ? 'SHIFT · LET GO OF THE ZIPLINE' : z && z.deck ? (G.touchMode ? 'ZIP' : 'SHIFT') + ' · ZIP TO ' + LANES[z.L].name.toUpperCase() + ' (STEER WEST / NORTH / EAST)' : 'SHIFT · RIDE THE ZIPLINE', W / 2, (narrow ? hy - 28 * u : H - 100 * u), 11 * u, '#ffe9a6', 'center', FU, 600);
        /* punch + parry */
        const mr = r * .62, mx0 = ax - r - gap - mr; [['Q', p.melCD, .6, 'fist'], ['F', p.parryCD, 4.5, 'parry']].forEach(([key, cd, full, ic], k) => { const cx = mx0 - k * (mr * 2 + 6 * u), cy = ay + r - mr; ctx.fillStyle = 'rgba(14,12,20,.78)'; circ(ctx, cx, cy, mr); ctx.strokeStyle = '#d9b45a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, mr, 0, TAU); ctx.stroke(); miniIcon(ic, cx, cy, mr * .55); if (cd > 0) { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, mr, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(cd / full, 0, 1)); ctx.closePath(); ctx.fill(); } tx(key, cx - mr * .8, cy - mr * .8, 9 * u, '#ffe9a6', 'center', FU, 700); BTN.push({ id: 'm' + k, x: cx - mr, y: cy - mr, w: mr * 2, h: mr * 2, fn: () => k ? uiParry() : uiMelee(false) }); });
        /* active items */
        const acts = actives(p), ar2 = r * .7; acts.forEach((id, k) => { const cx = narrow ? W - 12 * u - ar2 - (acts.length - 1 - k) * (ar2 * 2 + 5 * u) : ax + 3 * (r * 2 + gap) + r + gap * 2 + ar2 + k * (ar2 * 2 + 6 * u), cy = narrow ? H - 62 * u - ar2 : ay + r - ar2; itemBtn(id, k, cx, cy, ar2, 'ZXCV'[k]); });
        /* tooltip for the ability under the mouse */
        if (mouse.on && !shopOpen && !showMap) for (let i = 0; i < 4; i++) { const cx = ax + i * (r * 2 + gap); if (Math.hypot(mouse.x - cx, mouse.y - ay) < r * 1.25) abTip(i, cx, ay - r - 14 * u); }
      } else touchHud(icon);
      BTN.push(...UPB);
      if (showBoard) drawBoard(); if (showMap) drawBigMap(); if (shopOpen) drawShop();
    }
    let UPB = [];
    function miniIcon(ic, cx, cy, s) { ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = '#f4ead0'; ctx.strokeStyle = '#f4ead0'; ctx.lineWidth = Math.max(1.5, s * .22); ctx.lineCap = 'round';
      if (ic === 'fist') { rr(ctx, -s * .8, -s * .55, s * 1.5, s * 1.1, s * .3); ctx.fill(); ctx.fillRect(-s * .2, s * .4, s * .7, s * .6); ctx.fillStyle = 'rgba(14,12,20,.7)'; for (let k = 0; k < 3; k++) ctx.fillRect(-s * .45 + k * s * .4, -s * .55, s * .08, s * .5); }
      else { ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * .85, -s * .55); ctx.lineTo(s * .7, s * .4); ctx.lineTo(0, s); ctx.lineTo(-s * .7, s * .4); ctx.lineTo(-s * .85, -s * .55); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -s * .5); ctx.lineTo(0, s * .5); ctx.stroke(); }
      ctx.restore(); }
    function itemBtn(id, k, cx, cy, r, key) { const p = player, it = IBY[id], cd = p.act[id] || 0, col = CAT[it.c].col; ctx.fillStyle = 'rgba(14,12,20,.82)'; rr(ctx, cx - r, cy - r, r * 2, r * 2, 5); ctx.fill(); ctx.fillStyle = hexA(col, cd > 0 ? .15 : .4); rr(ctx, cx - r + 2, cy - r + 2, r * 2 - 4, r * 2 - 4, 4); ctx.fill(); tx(it.n.split(' ').map(w => w[0]).join(''), cx, cy + (key ? r * .12 : 0), r * .78, cd > 0 ? '#8a8478' : '#fff', 'center', FU, 700); if (cd > 0) { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(cx - r, cy - r, r * 2, r * 2 * clamp(cd / it.act.cd, 0, 1)); tx(String(Math.ceil(cd)), cx, cy, r * .8, '#fff', 'center', FU, 700); } ctx.strokeStyle = col; ctx.lineWidth = 1.5; rr(ctx, cx - r, cy - r, r * 2, r * 2, 5); ctx.stroke(); if (key) tx(key, cx - r * .62, cy - r * .62, r * .5, '#ffe9a6', 'center', FU, 700); BTN.push({ id: 'act' + k, x: cx - r, y: cy - r, w: r * 2, h: r * 2, fn: () => uiItem(k) }); }
    function abTip(i, cx, by) { const p = player, A = p.H.ab[i], u = U(), w = 250 * u, lh = 14 * u, h = 44 * u + 3 * lh + 8 * u, x = clamp(cx - w / 2, 6, W - w - 6), y = by - h; deco(x, y, w, h, { fill: 'rgba(16,13,20,.96)' }); tx(A.n.toUpperCase(), x + 10 * u, y + 15 * u, 12 * u, '#ffe9a6', 'left', FU, 700); tx(Math.round(cdOf(p, i)) + 's', x + w - 10 * u, y + 15 * u, 10 * u, 'rgba(240,230,210,.7)', 'right', FU, 600); tx(A.d, x + 10 * u, y + 31 * u, 10 * u, '#f4ead0', 'left', FU, 500); A.u.forEach((s, k) => { const have = p.ab[i] - 1 > k; tx((have ? '◆ ' : '◇ ') + s, x + 10 * u, y + 48 * u + k * lh, 9.5 * u, have ? '#ffe08a' : 'rgba(240,230,210,.6)', 'left', FU, 500); if (!have) tx(UPC[k + 1] + ' AP', x + w - 10 * u, y + 48 * u + k * lh, 9 * u, 'rgba(240,230,210,.5)', 'right', FU, 600); }); }
    function uiUp(i) { const p = player; if (!p || !canUp(p, i)) return; if (CL()) MP.send({ k: 'up', i }); upgrade(p, i); sx('buy'); toast(p.H.ab[i].n + (p.ab[i] === 1 ? ' unlocked' : ' upgraded: ' + p.H.ab[i].u[p.ab[i] - 2]), '#ffe9a6'); }
    function meleeAim(p) { if (!G.touchMode) return p.ang; let best = p.ang, bd = 230; for (const o of units) { if (!o.alive || o.team === p.team || o.untargT > 0 || o.ride) continue; const d = dist(p.x, p.y, o.x, o.y) - o.r; if (d < bd) { bd = d; best = Math.atan2(o.y - p.y, o.x - p.x); } } if (rejuv && dist(p.x, p.y, rejuv.x, rejuv.y) < 230) best = Math.atan2(rejuv.y - p.y, rejuv.x - p.x); return best; }
    function uiMelee(heavy) { const p = player; if (!p || !p.alive || winner >= 0) return; const a = meleeAim(p); if (meleeTry(p, a, heavy) && CL()) MP.send({ k: 'm', a: Math.round(a * 1000), h: heavy ? 1 : 0 }); }
    function uiParry() { const p = player; if (!p || !p.alive || winner >= 0) return; if (p.parryCD > 0) { toast('Parry is not ready', '#ffb0a0'); return; } if (parryTry(p) && CL()) MP.send({ k: 'pa' }); }
    function uiItem(k) {
      const p = player; if (!p || !p.alive || winner >= 0) return; const id = actives(p)[k]; if (!id) return; const it = IBY[id];
      if ((p.act[id] || 0) > 0) { toast(it.n + ' is not ready', '#ffb0a0'); return; } if (p.stun > 0) return;
      let a = p.ang, tx_, ty_; if (!G.touchMode && mouse.on) { [tx_, ty_] = s2w(mouse.x, mouse.y); a = Math.atan2(ty_ - p.y, tx_ - p.x); } else { const t = autoTarget(p, (it.act.range || 500) * 1.1); if (t) { tx_ = t.x; ty_ = t.y; a = Math.atan2(t.y - p.y, t.x - p.x); } else { tx_ = p.x + Math.cos(a) * 300; ty_ = p.y + Math.sin(a) * 300; } }
      if (CL()) { MP.send({ k: 'ai', id, a: Math.round(a * 1000), x: Math.round(tx_), y: Math.round(ty_), ox: Math.round(p.x), oy: Math.round(p.y) }); p.act[id] = it.act.cd; if (ACT[id].l) ACT[id].l(p, a, tx_, ty_); sx('ab'); }
      else if (!useItem(p, id, a, tx_, ty_) && id === 'black') toast('No enemy hero there', '#ffb0a0');
    }
    function touchGeom() { const u = U(), R0 = 40 * u, ax = W - R0 - 16 * u, ay = H - R0 - 34 * u, br = Math.max(20, 23 * u), RA = Math.max(R0 + br + 10 * u, (2 * br + 8) / .6014); return { u, R0, ax, ay, br, RA }; }
    function abPos(i) { const g = touchGeom(), ang = [170, 205, 240, 275][i] * Math.PI / 180; return [g.ax + Math.cos(ang) * g.RA, g.ay + Math.sin(ang) * g.RA, i === 3 ? g.br * 1.12 : g.br]; }
    function melPos() { const g = touchGeom(), u = g.u, dz = Math.max(17, 18 * u), dx = g.ax - g.RA - g.br - dz - 12 * u, dy = g.ay + g.R0 * .8; return [dx - dz * 2 - 8 * u, dy, dz]; }
    function touchHud(icon) {
      const p = player, g = touchGeom(), u = g.u;
      if (!p.alive) return;
      for (let i = 0; i < 4; i++) { const [cx, cy, r] = abPos(i); icon(i, cx, cy, r); if (TS.ab && TS.ab.i === i) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, TAU); ctx.stroke(); } }
      /* aim stick */
      const s = TS.r, v = s ? stickVec(s) : [0, 0], fire = Math.hypot(v[0], v[1]) > .55;
      ctx.fillStyle = s ? 'rgba(255,255,255,.14)' : 'rgba(14,12,20,.38)'; ctx.strokeStyle = 'rgba(217,180,90,.8)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(g.ax, g.ay, g.R0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.setLineDash([4, 5]); ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(g.ax, g.ay, g.R0 * .55, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = fire ? 'rgba(255,110,80,.85)' : 'rgba(255,240,210,.7)'; circ(ctx, g.ax + v[0] * g.R0, g.ay + v[1] * g.R0, g.R0 * .4);
      /* dash, zip, reload */
      const dz = Math.max(17, 18 * u), dx = g.ax - g.RA - g.br - dz - 12 * u, dy = g.ay + g.R0 * .8;
      button('dash', dx - dz, dy - dz, dz * 2, dz * 2, 'DASH', { round: true, fs: 9.5 * u, on: p.stam >= 1, fn: () => dashTry(p, ...moveVec()) });
      const nz = nearZip(p, ...moveVec()), [zx, zy] = abPos(3); button('zip', Math.min(W - dz * 2 - 4, zx - dz), zy - g.br - dz * 2 - 8 * u, dz * 2, dz * 2, p.zip ? 'DROP' : 'ZIP', { round: true, fs: 10 * u, on: !!(nz || p.zip), col: nz || p.zip ? '#ffe9a6' : 'rgba(150,140,120,.6)', fn: () => zipToggle(p, ...moveVec()) });
      { const [mx_, my_, mr] = melPos(); const hold = TS.mel ? clamp((time - melHold) / .26, 0, 1) : 0; ctx.fillStyle = 'rgba(14,12,20,.78)'; circ(ctx, mx_, my_, mr); if (hold > 0) { ctx.fillStyle = 'rgba(255,120,60,.6)'; circ(ctx, mx_, my_, mr * hold); } ctx.strokeStyle = p.melCD > 0 ? 'rgba(150,140,120,.6)' : '#ffe9a6'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(mx_, my_, mr, 0, TAU); ctx.stroke(); miniIcon('fist', mx_, my_ - 2 * u, mr * .5); tx('PUNCH', mx_, my_ + mr * .62, 6.5 * u, '#f4ead0', 'center', FU, 700);
        button('parry', dx - dz, dy - dz * 3 - 8 * u, dz * 2, dz * 2, 'PARRY', { round: true, fs: 8.5 * u, on: p.parryCD <= 0, col: p.parryCD <= 0 ? '#ffe9a6' : 'rgba(150,140,120,.6)', fn: () => uiParry() });
        const acts = actives(p), ir = Math.max(11, 12 * u); acts.forEach((id, k) => itemBtn(id, k, 8 * u + ir + k * (ir * 2 + 3), H - 58 * u - ir, ir, '')); }
      tx(p.reload > 0 ? 'RELOAD…' : p.ammo + '/' + p.S.mag, g.ax, g.ay + g.R0 + 13 * u, 10 * u, p.ammo <= p.S.mag * .2 ? '#ff9a7a' : '#f4ead0', 'center', FU, 700); BTN.push({ id: 'rl', x: g.ax - 30 * u, y: g.ay + g.R0, w: 60 * u, h: 24 * u, fn: () => startReload(p) });
      for (let i = 0; i < p.S.dashes; i++) { ctx.fillStyle = p.stam >= i + 1 ? '#ffe9a6' : 'rgba(255,255,255,.25)'; circ(ctx, dx - 8 * u + i * 8 * u, dy + dz + 6 * u, 2.6 * u); }
      for (const st of [TS.l]) { if (!st) continue; const R0 = g.R0 * 1.05; ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(st.ox, st.oy, R0, 0, TAU); ctx.fill(); ctx.stroke(); const mv = stickVec(st, R0); ctx.fillStyle = 'rgba(255,255,255,.6)'; circ(ctx, st.ox + mv[0] * R0, st.oy + mv[1] * R0, R0 * .42); }
      if (!TS.l && !TS.r && matchT < 40) { ctx.globalAlpha = .7; tx('drag here to move', W * .24, H * .6, 11 * u, '#fff'); tx('drag an ability to aim it, tap to auto-aim', W * .5, H * .53, 10.5 * u, '#fff'); tx('shoot the glowing orbs · PUNCH a weak goon to keep all its souls', W * .5, H * .47, 9.5 * u, '#9ff0ff'); ctx.globalAlpha = 1; }
    }
    function abIcon(key, i, cx, cy, r, col) {
      ctx.save(); ctx.translate(cx, cy); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = Math.max(1.5, r * .16); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const k = key + i, L = (a, b, c, d) => { ctx.beginPath(); ctx.moveTo(a * r, b * r); ctx.lineTo(c * r, d * r); ctx.stroke(); }, O = (a, b, rr2, f) => { ctx.beginPath(); ctx.arc(a * r, b * r, rr2 * r, 0, TAU); f ? ctx.fill() : ctx.stroke(); };
      switch (k) {
        case 'vinnie0': ctx.strokeRect(-.25 * r, -.2 * r, .5 * r, .9 * r); L(0, -.2, 0, -.6); O(0, -.75, .15, 1); break;
        case 'vinnie1': L(-.8, .5, .6, -.4); L(.2, -.6, .6, -.4); L(.6, -.4, .4, 0); break;
        case 'vinnie2': ctx.font = '700 ' + r * 1.4 + 'px ' + FU; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, .05 * r); break;
        case 'vinnie3': for (let a = 0; a < 8; a++) { const b = a / 8 * TAU; L(Math.cos(b) * .3, Math.sin(b) * .3, Math.cos(b) * .85, Math.sin(b) * .85); } break;
        case 'dot0': ctx.beginPath(); ctx.moveTo(-.7 * r, 0); ctx.arc(-.7 * r, 0, 1.4 * r, -.5, .5); ctx.closePath(); ctx.stroke(); break;
        case 'dot1': case 'dot3': ctx.font = (i === 3 ? 700 : 400) + ' ' + r * 1.6 + 'px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(i === 3 ? '★' : '♪', 0, .05 * r); break;
        case 'dot2': O(-.45, .3, .2, 1); O(.45, -.3, .2, 0); ctx.setLineDash([3, 3]); L(-.3, .2, .3, -.2); ctx.setLineDash([]); break;
        case 'hal0': O(0, 0, .35, 1); for (let a = 0; a < 8; a++) { const b = a / 8 * TAU; L(Math.cos(b) * .5, Math.sin(b) * .5, Math.cos(b) * .85, Math.sin(b) * .85); } break;
        case 'hal1': ctx.beginPath(); ctx.ellipse(0, 0, .85 * r, .45 * r, 0, 0, TAU); ctx.stroke(); L(-.8, .6, .8, -.6); break;
        case 'hal2': L(-.8, .3, .8, .3); O(-.8, .3, .12, 1); O(.8, .3, .12, 1); L(0, .3, 0, -.5); break;
        case 'hal3': O(0, 0, .7, 0); O(0, 0, .3, 0); L(0, -.95, 0, .95); L(-.95, 0, .95, 0); break;
        case 'rosie0': ctx.beginPath(); ctx.arc(0, .1 * r, .45 * r, 0, Math.PI); ctx.stroke(); L(.45, .1, .45, -.7); L(-.45, .1, -.6, -.1); break;
        case 'rosie1': L(-.7, 0, .5, 0); L(.2, -.4, .6, 0); L(.2, .4, .6, 0); L(-.7, -.4, -.4, -.4); L(-.7, .4, -.4, .4); break;
        case 'rosie2': ctx.beginPath(); ctx.moveTo(0, -.8 * r); ctx.lineTo(.65 * r, -.45 * r); ctx.lineTo(.5 * r, .4 * r); ctx.lineTo(0, .8 * r); ctx.lineTo(-.5 * r, .4 * r); ctx.lineTo(-.65 * r, -.45 * r); ctx.closePath(); ctx.stroke(); break;
        case 'rosie3': O(0, 0, .45, 1); L(0, -.45, 0, -.95); break;
        case 'ash0': O(0, 0, .75, 0); ctx.beginPath(); for (let a = 0; a < 5; a++) { const b = a / 5 * TAU * 2 - Math.PI / 2; ctx.lineTo(Math.cos(b) * .7 * r, Math.sin(b) * .7 * r); } ctx.closePath(); ctx.stroke(); break;
        case 'ash1': ctx.beginPath(); ctx.ellipse(-.1 * r, .1 * r, .6 * r, .3 * r, 0, 0, TAU); ctx.stroke(); O(.55, -.25, .22, 0); L(.45, -.45, .4, -.75); break;
        case 'ash2': ctx.beginPath(); ctx.arc(0, 0, .75 * r, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); L(0, -.2, 0, .8); break;
        case 'ash3': for (let a = 0; a < 3; a++) { ctx.beginPath(); ctx.arc(0, 0, (.3 + a * .25) * r, a, a + 4); ctx.stroke(); } break;
        case 'sparky0': ctx.beginPath(); ctx.moveTo(-.8 * r, .4 * r); ctx.lineTo(-.2 * r, -.1 * r); ctx.lineTo(.1 * r, .2 * r); ctx.lineTo(.8 * r, -.4 * r); ctx.stroke(); break;
        case 'sparky1': ctx.strokeRect(-.4 * r, .3 * r, .8 * r, .45 * r); for (let a = 0; a < 3; a++) L(-.3 + a * .05, .1 - a * .3, .3 - a * .05, .1 - a * .3); break;
        case 'sparky2': ctx.beginPath(); ctx.moveTo(.2 * r, -.9 * r); ctx.lineTo(-.4 * r, .1 * r); ctx.lineTo(.05 * r, .1 * r); ctx.lineTo(-.2 * r, .9 * r); ctx.lineTo(.45 * r, -.15 * r); ctx.lineTo(0, -.15 * r); ctx.closePath(); ctx.fill(); break;
        case 'sparky3': O(0, 0, .7, 1); ctx.fillStyle = '#111'; O(.25, -.15, .55, 1); break;
        case 'neon0': ctx.strokeRect(-.25 * r, -.3 * r, .5 * r, .9 * r); L(-.1, -.3, -.1, -.55); L(-.1, -.55, .35, -.55); O(.6, -.55, .1, 1); O(.75, -.3, .08, 1); break;
        case 'neon1': O(-.45, .5, .18, 1); O(.45, .5, .18, 1); L(-.7, .2, .7, .2); L(-.4, .2, -.1, -.6); break;
        case 'neon2': for (let a = 0; a < 4; a++) O(Math.cos(a * 1.6) * .35, Math.sin(a * 1.6) * .35, .32, 0); break;
        case 'neon3': ctx.strokeRect(-.8 * r, -.6 * r, 1.6 * r, 1.2 * r); O(-.2, 0, .25, 1); O(.35, -.1, .18, 1); break;
        case 'zora0': ctx.save(); for (let a = -1; a <= 1; a++) { ctx.save(); ctx.rotate(a * .45); ctx.strokeRect(-.22 * r, -.75 * r, .44 * r, .7 * r); ctx.restore(); } ctx.restore(); break;
        case 'zora1': ctx.beginPath(); ctx.ellipse(0, 0, .85 * r, .45 * r, 0, 0, TAU); ctx.stroke(); O(0, 0, .25, 1); break;
        case 'zora2': ctx.strokeRect(-.6 * r, -.8 * r, .7 * r, 1.4 * r); ctx.setLineDash([3, 3]); ctx.strokeRect(-.05 * r, -.6 * r, .7 * r, 1.4 * r); ctx.setLineDash([]); break;
        case 'zora3': O(0, 0, .7, 0); L(0, 0, 0, -.55); L(0, 0, .4, .25); break;
      }
      ctx.restore();
    }
    function drawBoard() {
      const u = U(), pw = Math.min(W - 16, 560 * u), rows = 6, rh = 20 * u, ph = rows * rh * 2 + 90 * u, px = (W - pw) / 2, py = Math.max(8, (H - ph) / 2);
      ctx.fillStyle = 'rgba(6,4,10,.5)'; ctx.fillRect(0, 0, W, H); BTN.push({ id: 'boardx', x: 0, y: 0, w: W, h: H, fn: () => { showBoard = false; } });
      deco(px, py, pw, ph, {}); tx('SCOREBOARD', W / 2, py + 22 * u, 16 * u, '#ffe9a6', 'center', FT, 400);
      let y = py + 46 * u; for (const t of [player.team, 1 - player.team]) { tx(TEAMN[t].toUpperCase(), px + 16 * u, y, 11 * u, TCOL[t], 'left', FU, 700); tx('LV   K / D / A   ITEMS', px + pw - 16 * u, y, 9.5 * u, 'rgba(240,230,210,.6)', 'right', FU, 500); y += rh * .9;
        for (const e of heroes.filter(h => h.team === t)) { if (e === player) { ctx.fillStyle = 'rgba(255,233,166,.1)'; ctx.fillRect(px + 8, y - rh / 2, pw - 16, rh); } tx(e.name + (e.isBot ? '' : ' ★') + ' · ' + e.H.name, px + 16 * u, y, 10.5 * u, e.alive ? '#f4ead0' : '#8a8478', 'left', FU, 500); tx(e.level + '   ' + e.kills + ' / ' + e.deaths + ' / ' + e.assists + '   ' + (e === player || e.team === player.team ? e.items.length || '-' : '?'), px + pw - 16 * u, y, 10.5 * u, '#f4ead0', 'right', FU, 500); y += rh; }
        y += 10 * u; }
      tx(G.touchMode ? 'tap to close' : 'TAB to close', W / 2, py + ph - 14 * u, 10 * u, 'rgba(240,230,210,.6)', 'center', FU, 500);
    }
    function drawBigMap() {
      const u = U(); ctx.fillStyle = 'rgba(6,4,10,.78)'; ctx.fillRect(0, 0, W, H); BTN.push({ id: 'mapx', x: 0, y: 0, w: W, h: H, fn: () => { showMap = false; } });
      const mh = Math.min(H - 70 * u, (W - 30) * WH / WW), mw = mh * WW / WH, mx = (W - mw) / 2, my = (H - mh) / 2 + 10 * u;
      miniDraw(mx, my, mw, mh, true);
      const lab = (s, x, y, c) => { let [qx, qy] = [mx + x / WW * mw, my + y / WH * mh]; if (FLIP) { qx = mx * 2 + mw - qx; qy = my * 2 + mh - qy; } tx(s, qx, qy, Math.max(8, 9.5 * u), c, 'center', FU, 600); };
      lab('DOCKSIDE', 600, 4500, '#f2b33d'); lab('NEON MILE', WW / 2, 3500, '#5ab4ff'); lab('PARKWAY', WW - 600, 4500, '#6fd477'); lab('SEWER GATOR', WW / 2, 4230, '#a6ff8a');
      lab('Rag & Bone Lot', QX(1500), 6100, '#d8cdb8'); lab('Fountain Plaza', QX(1500), 2900, '#d8cdb8'); lab('Lantern Row', MX(QX(1500)), 6100, '#d8cdb8'); lab('Playhouse Row', MX(QX(1500)), 2900, '#d8cdb8');
      tx('MAP · squares are towers, ▪ newsstands sell items · tap to close', W / 2, my - 14 * u, 10 * u, '#f4ead0', 'center', FU, 500);
    }
    let shopTab = 0, sellPick = null;

    /* ---------- shop item icons: one small drawing per item ---------- */
    const ICO = { drum: 'drum', hollow: 'bullet', hands: 'reload', brass: 'knuckles', tune: 'wrench', blood: 'drop', scope: 'scope', adren: 'syringe', type: 'keys', silver: 'bullet2', cross: 'xbullets', kero: 'lamp', lucky: 'seven', rico: 'zigzag',
      tonic: 'bottle', leather: 'jacket', sneak: 'shoe', salts: 'vial', corset: 'hourglass', rosary: 'cross', elixir: 'heart', flask: 'flask', vest: 'vest', medal: 'medal', riot: 'shield', jugg: 'helmet', angel: 'wings',
      charm: 'amulet', watch: 'watch', lantern: 'lantern', cold: 'snow', crystal: 'orb', ouija: 'board', mojo: 'bag', trap: 'trapdoor', shadows: 'book', clock: 'gclock', hexbag: 'hexbag', black: 'club', grim: 'eyebook', curtain: 'curtain' };
    function itemIcon(c, x, y, s, it, dim) {
      const cat = CAT[it.c], col = cat.col, hi = '#fff3d6', k = s / 20;
      c.save(); rr(c, x - s, y - s, s * 2, s * 2, s * .32); const g = c.createLinearGradient(x, y - s, x, y + s); g.addColorStop(0, shade(col, -.45)); g.addColorStop(1, shade(col, -.78)); c.fillStyle = g; c.fill(); c.lineWidth = Math.max(1, 1.4 * k); c.strokeStyle = hexA(col, .9); c.stroke();
      c.translate(x, y); c.scale(k, k); c.lineWidth = 2.2; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = hi; c.fillStyle = hi; if (dim) c.globalAlpha = .45;
      const P = (pts, close, fill) => { c.beginPath(); pts.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); if (close) c.closePath(); fill ? c.fill() : c.stroke(); };
      const ring = (a, b, r, fill) => { c.beginPath(); c.arc(a, b, Math.max(0, r), 0, TAU); fill ? c.fill() : c.stroke(); };
      const bullet = (dx, rot, f) => { c.save(); c.rotate(rot || 0); c.translate(dx || 0, 0); c.fillStyle = f || hi; c.beginPath(); c.moveTo(-4, 10); c.lineTo(-4, -3); c.quadraticCurveTo(0, -13, 4, -3); c.lineTo(4, 10); c.closePath(); c.fill(); c.fillStyle = shade(col, -.5); c.fillRect(-4, 4, 8, 2); c.restore(); };
      switch (ICO[it.id]) {
        case 'drum': ring(0, 0, 11); for (let i = 0; i < 6; i++) ring(Math.cos(i * TAU / 6) * 6, Math.sin(i * TAU / 6) * 6, 2.2, true); break;
        case 'bullet': bullet(); break;
        case 'bullet2': bullet(0, 0, '#dfe8f2'); c.strokeStyle = '#ffffff'; P([[8, -10], [11, -13]]); P([[9, -6], [13, -6]]); break;
        case 'xbullets': bullet(0, -.6); bullet(0, .6); break;
        case 'reload': c.beginPath(); c.arc(0, 0, 10, -.4, Math.PI * 1.3); c.stroke(); P([[9, -10], [9, -3], [2, -4]], true, true); break;
        case 'knuckles': for (let i = 0; i < 4; i++) ring(-9 + i * 6, -3, 3); rr(c, -12, 1, 24, 7, 3); c.stroke(); break;
        case 'wrench': c.lineWidth = 4; P([[-9, 9], [5, -5]]); c.lineWidth = 2.2; c.beginPath(); c.arc(7, -7, 5, .9, Math.PI * 2.2); c.stroke(); break;
        case 'drop': c.beginPath(); c.moveTo(0, -12); c.quadraticCurveTo(10, 2, 0, 11); c.quadraticCurveTo(-10, 2, 0, -12); c.fillStyle = '#ff6a6a'; c.fill(); break;
        case 'scope': ring(0, 0, 10); P([[0, -13], [0, -4]]); P([[0, 4], [0, 13]]); P([[-13, 0], [-4, 0]]); P([[4, 0], [13, 0]]); ring(0, 0, 1.6, true); break;
        case 'syringe': c.save(); c.rotate(-.8); rr(c, -4, -8, 8, 16, 2); c.stroke(); P([[0, 8], [0, 14]]); P([[-6, -10], [6, -10]]); P([[0, -10], [0, -14]]); c.fillStyle = '#ff9a6a'; c.fillRect(-2.5, 0, 5, 7); c.restore(); break;
        case 'keys': rr(c, -12, -2, 24, 12, 3); c.stroke(); for (let i = 0; i < 4; i++) ring(-7.5 + i * 5, 3, 1.5, true); rr(c, -8, -12, 16, 8, 2); c.stroke(); break;
        case 'lamp': rr(c, -6, -4, 12, 14, 3); c.stroke(); P([[-4, -4], [0, -11], [4, -4]]); c.fillStyle = '#ffb04a'; c.beginPath(); c.moveTo(0, 7); c.quadraticCurveTo(-4, 2, 0, -2); c.quadraticCurveTo(4, 2, 0, 7); c.fill(); break;
        case 'seven': c.font = '900 24px ' + FT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('7', 0, 1); break;
        case 'zigzag': P([[-12, 8], [-4, -6], [3, 6], [11, -8]]); P([[11, -8], [6, -7]]); P([[11, -8], [11, -3]]); break;
        case 'bottle': rr(c, -7, -3, 14, 15, 3); c.stroke(); P([[-3, -3], [-3, -9], [3, -9], [3, -3]]); c.fillRect(-4, -13, 8, 4); break;
        case 'vial': rr(c, -5, -6, 10, 17, 4); c.stroke(); c.fillRect(-4, -11, 8, 4); for (const [a, b] of [[-11, -8], [10, -4], [9, 8]]) ring(a, b, 1.5, true); break;
        case 'jacket': P([[-12, -8], [-5, -11], [0, -4], [5, -11], [12, -8], [12, 11], [-12, 11]], true); P([[0, -4], [0, 11]]); break;
        case 'vest': P([[-10, -11], [-4, -11], [0, -6], [4, -11], [10, -11], [11, 11], [-11, 11]], true); c.fillRect(-7, -2, 5, 5); c.fillRect(2, -2, 5, 5); c.fillRect(-7, 5, 5, 4); c.fillRect(2, 5, 5, 4); break;
        case 'shoe': P([[-12, 6], [-12, -6], [-4, -6], [0, 0], [11, 3], [12, 8], [-12, 8]], true); P([[-4, -1], [2, -1]]); break;
        case 'hourglass': P([[-8, -11], [8, -11], [-8, 11], [8, 11]], true); break;
        case 'cross': c.lineWidth = 3.5; P([[0, -12], [0, 12]]); P([[-7, -4], [7, -4]]); c.lineWidth = 1.5; for (let i = 0; i < 7; i++) ring(Math.cos(i * .9 + .4) * 12, Math.sin(i * .9 + .4) * 12, 1.4, true); break;
        case 'heart': c.beginPath(); c.moveTo(0, 11); c.bezierCurveTo(-16, 0, -8, -14, 0, -5); c.bezierCurveTo(8, -14, 16, 0, 0, 11); c.fillStyle = '#ff7a8a'; c.fill(); break;
        case 'flask': rr(c, -9, -6, 18, 18, 5); c.stroke(); c.fillRect(-3, -12, 6, 6); P([[-6, 3], [6, 3]]); break;
        case 'medal': P([[-7, -13], [0, -2], [7, -13]]); ring(0, 4, 8); c.font = '900 10px ' + FU; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('★', 0, 4.5); break;
        case 'shield': c.beginPath(); c.moveTo(0, -12); c.lineTo(11, -8); c.quadraticCurveTo(10, 6, 0, 13); c.quadraticCurveTo(-10, 6, -11, -8); c.closePath(); c.stroke(); P([[0, -8], [0, 9]]); break;
        case 'helmet': c.beginPath(); c.arc(0, 2, 11, Math.PI, 0); c.stroke(); P([[-13, 2], [13, 2]]); c.fillRect(-2, -9, 4, 11); break;
        case 'wings': for (const m of [-1, 1]) { c.beginPath(); c.moveTo(m * 2, 4); c.quadraticCurveTo(m * 14, 0, m * 12, -10); c.quadraticCurveTo(m * 8, -2, m * 2, -2); c.closePath(); c.fill(); } ring(0, -9, 3); break;
        case 'amulet': P([[-8, -12], [0, -3], [8, -12]]); c.beginPath(); c.moveTo(0, -3); c.lineTo(7, 4); c.lineTo(0, 12); c.lineTo(-7, 4); c.closePath(); c.fill(); break;
        case 'watch': ring(0, 2, 10); ring(0, -10, 2.5); P([[0, 2], [0, -4]]); P([[0, 2], [5, 4]]); break;
        case 'lantern': rr(c, -7, -6, 14, 16, 3); c.stroke(); P([[-4, -6], [0, -12], [4, -6]]); c.fillStyle = '#c9a8ff'; ring(0, 2, 4, true); break;
        case 'snow': for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; P([[Math.cos(a) * 12, Math.sin(a) * 12], [-Math.cos(a) * 12, -Math.sin(a) * 12]]); } ring(0, 0, 3); break;
        case 'orb': ring(0, -2, 9); c.fillStyle = 'rgba(214,190,255,.5)'; ring(0, -2, 8, true); c.fillStyle = hi; ring(-3, -5, 2.5, true); P([[-8, 11], [8, 11]]); P([[-5, 7], [-6, 11]]); P([[5, 7], [6, 11]]); break;
        case 'board': rr(c, -12, -8, 24, 16, 3); c.stroke(); c.font = '700 6px ' + FU; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('YES  NO', 0, -3); ring(2, 4, 3); break;
        case 'bag': c.beginPath(); c.moveTo(-9, 11); c.quadraticCurveTo(-12, -2, -4, -6); c.lineTo(4, -6); c.quadraticCurveTo(12, -2, 9, 11); c.closePath(); c.stroke(); P([[-4, -6], [-6, -11], [6, -11], [4, -6]]); break;
        case 'hexbag': c.beginPath(); c.moveTo(-9, 11); c.quadraticCurveTo(-12, -2, -4, -6); c.lineTo(4, -6); c.quadraticCurveTo(12, -2, 9, 11); c.closePath(); c.stroke(); c.font = '900 10px ' + FU; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('✶', 0, 3); break;
        case 'trapdoor': rr(c, -11, -3, 22, 14, 2); c.stroke(); P([[0, -13], [0, 4]]); P([[-5, -1], [0, 4], [5, -1]]); break;
        case 'book': rr(c, -10, -12, 20, 24, 2); c.stroke(); P([[-6, -12], [-6, 12]]); ring(2, 0, 3); break;
        case 'eyebook': rr(c, -10, -12, 20, 24, 2); c.stroke(); c.beginPath(); c.ellipse(1, 0, 6, 3.5, 0, 0, TAU); c.stroke(); ring(1, 0, 1.8, true); break;
        case 'gclock': rr(c, -7, -13, 14, 26, 3); c.stroke(); ring(0, -5, 5); P([[0, 3], [0, 9]]); ring(0, 9, 2, true); break;
        case 'club': ring(0, -6, 5, true); ring(-6, 1, 5, true); ring(6, 1, 5, true); c.fillRect(-1.5, 2, 3, 10); break;
        case 'curtain': P([[-12, -12], [12, -12]]); for (const m of [-1, 1]) { c.beginPath(); c.moveTo(m * 12, -12); c.quadraticCurveTo(m * 2, -12, m * 3, 12); c.lineTo(m * 12, 12); c.closePath(); c.fillStyle = '#d84a5a'; c.fill(); } break;
        default: ring(0, 0, 8, true);
      }
      c.restore();
    }
    function drawShop() {
      const u = U(), p = player, pw = Math.min(W - 10, 620 * u), ph = Math.min(H - 10, 560 * u), px = (W - pw) / 2, py = (H - ph) / 2, here = atShop(p), slots = slotsOf(p), pad = 12 * u;
      ctx.fillStyle = 'rgba(6,4,10,.55)'; ctx.fillRect(0, 0, W, H); BTN.push({ id: 'shopbg', x: 0, y: 0, w: W, h: H, fn: () => {} });
      deco(px, py, pw, ph, { fill: 'rgba(16,13,20,.96)' });
      tx(BASE_IN(p.team, p.x, p.y) || !p.alive ? 'THE SUPPLY ROOM' : 'THE NEWSSTAND', px + pad + 2 * u, py + 20 * u, 14 * u, '#ffe9a6', 'left', FT, 400);
      tx('✦ ' + Math.floor(p.souls).toLocaleString(), px + pw - 50 * u, py + 20 * u, 14 * u, '#9ff0ff', 'right', FU, 700);
      button('shopx', px + pw - 40 * u, py + 6 * u, 30 * u, 28 * u, '×', { fs: 18 * u, fn: () => { shopOpen = false; sellPick = null; } });
      const tw = (pw - pad * 2) / 3; CAT.forEach((c, i) => { button('tab' + i, px + pad + i * tw, py + 38 * u, tw - 5 * u, 30 * u, '', { on: shopTab === i, fn: () => { shopTab = i; shopSel = null; } }); tx(c.name, px + pad + i * tw + (tw - 5 * u) / 2, py + 48 * u, 10.5 * u, c.col, 'center', FU, 700); const n = p.S.inv ? p.S.inv[i] : 0; tx(n ? c.bonus.replace(/[\d.]+/, v => Math.round(+v * n * 10) / 10) : c.bonus + ' per ✦800', px + pad + i * tw + (tw - 5 * u) / 2, py + 60 * u, 7.5 * u, n ? '#f4ead0' : 'rgba(240,230,210,.5)', 'center', FU, 500); });
      const gy = py + 74 * u, detH = 62 * u, slotH = 50 * u, lw = 26 * u, gap = 4 * u, gridH = ph - (gy - py) - detH - slotH - 10 * u, gh = gridH / 4 - gap, gw = (pw - pad * 2 - lw - gap * 3) / 4, gx = px + pad + lw;
      const list = ITEMS.filter(it => it.c === shopTab), cat = CAT[shopTab]; if (!shopSel || IBY[shopSel].c !== shopTab) shopSel = (list.find(it => !owns(p, it.id) && p.souls >= priceOf(p, it)) || list[0]).id;
      for (let t = 0; t < 4; t++) { const y = gy + t * (gh + gap); tx(['I', 'II', 'III', 'IV'][t], px + pad + lw / 2 - 2 * u, y + gh / 2 - 6 * u, 12 * u, cat.col, 'center', FT, 400); tx(String(COST[t]), px + pad + lw / 2 - 2 * u, y + gh / 2 + 8 * u, 7.5 * u, '#9ff0ff', 'center', FU, 600);
        list.filter(it => it.t === t).forEach((it, k) => {
          const x = gx + k * (gw + gap), own = p.items.includes(it.id), had = !own && owns(p, it.id), pr = priceOf(p, it), afford = p.souls >= pr, sel = shopSel === it.id;
          button('it' + it.id, x, y, gw, gh, '', { dim: !own && !sel && (!afford || had), on: own || sel, fn: () => { if (sel && !own && !had) uiBuy(it.id); else { shopSel = it.id; sx('click'); } } });
          { const g2 = ctx.createLinearGradient(x, y, x, y + gh); g2.addColorStop(0, hexA(cat.col, own ? .24 : sel ? .16 : .07)); g2.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g2; ctx.fillRect(x + 3, y + 3, gw - 6, gh - 6); }
          ctx.fillStyle = cat.col; ctx.fillRect(x + 3, y + 3, gw - 6, 2.5);
          const roomy = gh > 64 * u && gw > 92 * u, ic = clamp(Math.min(gh * (roomy ? .3 : .34), gw * .3), 10 * u, 22 * u), icx = x + 6 * u + ic, icy = y + 8 * u + ic;
          itemIcon(ctx, icx, icy, ic, it, !own && !afford && !had);
          const nx = icx + ic + 5 * u, nw = x + gw - 5 * u - nx; let fs = clamp(Math.min(10.5 * u, gw / 8.6), 7, 13); ctx.font = '700 ' + Math.round(fs) + 'px ' + FU; { const lw2 = Math.max(...it.n.split(' ').map(w => ctx.measureText(w).width)); if (lw2 > nw) fs = Math.max(6, Math.floor(fs * nw / lw2 * .92)); } const lines = wrap(it.n, nw, '700 ' + Math.round(fs) + 'px ' + FU);
          lines.slice(0, 2).forEach((l, j) => tx(l, nx, y + 8 * u + fs * .62 + j * fs * 1.12, fs, own ? '#ffe9a6' : '#f4ead0', 'left', FU, 700));
          if (roomy) { const st = (it.act ? '◆ ' : '') + it.d.replace(/^ACTIVE: /, '').split(/[.,]/)[0].trim(); let sf = clamp(8.2 * u, 7, 10.5); ctx.font = '500 ' + Math.round(sf) + 'px ' + FU; const sw2 = ctx.measureText(st).width, tall = gh > 92 * u; if (!tall && sw2 > gw - 12 * u) sf = Math.max(6, Math.floor(sf * (gw - 12 * u) / sw2 * .94)); const sl = wrap(st, gw - 12 * u, '500 ' + Math.round(sf) + 'px ' + FU); sl.slice(0, tall ? 2 : 1).forEach((l, j) => tx(l, x + 6 * u, icy + ic + 7 * u + j * sf * 1.15, sf, it.act ? '#ffd86a' : 'rgba(240,230,210,.66)', 'left', FU, 500)); }
          if (sel) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, gw - 2, gh - 2); }
          if (it.act && !roomy) { ctx.fillStyle = '#ffd23d'; ctx.beginPath(); ctx.moveTo(x + gw - 9, y + 7); ctx.lineTo(x + gw - 4, y + 12); ctx.lineTo(x + gw - 9, y + 17); ctx.lineTo(x + gw - 14, y + 12); ctx.closePath(); ctx.fill(); }
          const upg = it.from && p.items.includes(it.from), pf = clamp(Math.min(9.5 * u, gw / 8), 7, 12), plab = own ? '✓ OWNED' : had ? '✓ BUILT' : '✦ ' + pr;
          ctx.font = '700 ' + Math.round(pf) + 'px ' + FU; const pwid = ctx.measureText(plab).width + 10 * u, ppx = x + gw - 5 * u - pwid, ppy = y + gh - 6 * u - pf * 1.5;
          rr(ctx, ppx, ppy, pwid, pf * 1.5, pf * .75); ctx.fillStyle = own || had ? 'rgba(80,140,60,.35)' : afford && here ? 'rgba(60,140,170,.3)' : 'rgba(0,0,0,.35)'; ctx.fill();
          tx(plab, ppx + pwid / 2, ppy + pf * .78, pf, own || had ? '#a6f07a' : afford ? '#9ff0ff' : '#a08a80', 'center', FU, 700);
          if (upg && !own) tx('▲ UPGRADE', x + 6 * u, ppy + pf * .78, Math.max(6.5, pf * .8), '#ffd86a', 'left', FU, 700);
        }); }
      /* the selected item */
      const dy = gy + 4 * (gh + gap) + 2 * u, it = IBY[shopSel], own = p.items.includes(it.id), had = !own && owns(p, it.id), pr = priceOf(p, it), bw = 86 * u;
      ctx.fillStyle = 'rgba(30,24,30,.9)'; ctx.fillRect(px + pad, dy, pw - pad * 2, detH - 4 * u); ctx.fillStyle = cat.col; ctx.fillRect(px + pad, dy, 3, detH - 4 * u);
      const dI = Math.min(18 * u, (detH - 12 * u) / 2); itemIcon(ctx, px + pad + 10 * u + dI, dy + (detH - 4 * u) / 2, dI, it, false);
      ctx.save(); ctx.translate(dI * 2 + 8 * u, 0);
      tx(it.n + (it.act ? '  ◆ ACTIVE' : ''), px + pad + 10 * u, dy + 11 * u, 11.5 * u, '#ffe9a6', 'left', FU, 700);
      const dl = wrap(it.d + (it.from ? ' · Built from ' + IBY[it.from].n + (p.items.includes(it.from) ? ' (you have it: ✦' + IBY[it.from].cost + ' off)' : '') : ''), pw - pad * 2 - bw - 34 * u - dI * 2, '500 ' + Math.round(9.5 * u) + 'px ' + FU); dl.slice(0, 3).forEach((l, j) => tx(l, px + pad + 10 * u, dy + 26 * u + j * 11.5 * u, 9.5 * u, 'rgba(240,230,210,.82)', 'left', FU, 500)); ctx.restore();
      if (own || had) tx(own ? 'OWNED' : 'BUILT INTO A BETTER ITEM', px + pw - pad - bw / 2 - 4 * u, dy + (detH - 4 * u) / 2, 9.5 * u, '#a6f07a', 'center', FU, 700);
      else button('buy', px + pw - pad - bw - 4 * u, dy + 8 * u, bw, detH - 20 * u, (here ? 'BUY ' : '') + '✦ ' + pr, { fs: 12 * u, dim: !here || p.souls < pr, on: here && p.souls >= pr, fn: () => uiBuy(it.id) });
      if (!here) tx('Buy at your base or a newsstand', px + pw - pad - bw / 2 - 4 * u, dy + detH - 9 * u, 7.5 * u, '#ffb0a0', 'center', FU, 600);
      /* your pockets: 8 slots, and 4 more as enemy towers fall */
      const sy = py + ph - slotH + 2 * u; tx('YOUR ITEMS ' + p.items.length + '/' + slots + (p.items.length ? ' · tap twice to sell for half' : '') + (slots < 12 ? ' · locked slots open as enemy towers fall' : ''), px + pad, sy, Math.min(9 * u, pw / 62), 'rgba(240,230,210,.7)', 'left', FU, 500);
      const sw = (pw - pad * 2) / 12;
      for (let i = 0; i < 12; i++) { const id = p.items[i], x = px + pad + i * sw, y = sy + 9 * u, it2 = id ? IBY[id] : null, lock = i >= slots; button('slot' + i, x, y, sw - 3 * u, 30 * u, '', { dim: !it2, on: sellPick === id && !!id, fn: () => { if (!id) return; if (sellPick === id) { uiSell(id); sellPick = null; } else sellPick = id; } }); if (it2) { if (sellPick === id) { ctx.fillStyle = 'rgba(120,30,20,.5)'; ctx.fillRect(x + 2, y + 2, sw - 7 * u, 26 * u); tx('SELL', x + (sw - 3 * u) / 2, y + 16 * u, Math.min(10.5 * u, sw * .34), '#ffb0a0', 'center', FU, 700); } else itemIcon(ctx, x + (sw - 3 * u) / 2, y + 15 * u, Math.min(11.5 * u, sw * .38), it2, false); } else if (lock) { ctx.strokeStyle = 'rgba(200,190,170,.45)'; ctx.lineWidth = 1.5; const cx = x + (sw - 3 * u) / 2, cy = y + 16 * u; ctx.strokeRect(cx - 4 * u, cy - 1 * u, 8 * u, 6 * u); ctx.beginPath(); ctx.arc(cx, cy - 1 * u, 2.6 * u, Math.PI, 0); ctx.stroke(); } }
    }
    function uiBuy(id) { const p = player, it = IBY[id], pr = priceOf(p, it), up = it.from && p.items.includes(it.from); if (!atShop(p)) { toast('Go to your base or a newsstand to buy', '#ffb0a0'); return; } if (owns(p, id)) return; if (p.items.length >= slotsOf(p) && !up) { toast(slotsOf(p) < 12 ? 'No free slot: destroy enemy towers for more, or sell one' : 'No free slot: sell an item first', '#ffb0a0'); return; } if (p.souls < pr) { toast('Not enough souls', '#ffb0a0'); return; } if (CL()) { MP.send({ k: 'b', id }); p.souls -= pr; if (up) p.items.splice(p.items.indexOf(it.from), 1); p.items.push(id); calc(p); sx('buy'); } else buy(p, id); }
    function uiSell(id) { if (CL()) { MP.send({ k: 'sl', id }); const k = player.items.indexOf(id); if (k >= 0) { player.items.splice(k, 1); calc(player); } } else sell(player, id); }

    /* ---------- title, hero pick, results ---------- */
    let SKY = null;
    function skyline(dim) {
      const key = W + 'x' + H; if (!SKY || SKY.key !== key) { SKY = { key, cv: mkc(W, H) }; const x = SKY.cv.getContext('2d');
        const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0c1424'); g.addColorStop(.45, '#2a2140'); g.addColorStop(.72, '#7a3a48'); g.addColorStop(.86, '#e0784a'); g.addColorStop(1, '#f2a85a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        x.fillStyle = 'rgba(255,250,235,.9)'; for (let i = 0; i < 70; i++) circ(x, hash(i, 1) * W, hash(i, 2) * H * .45, hash(i, 3) * 1.3);
        x.fillStyle = '#f6efd8'; circ(x, W * .78, H * .18, Math.min(W, H) * .06); x.fillStyle = 'rgba(246,239,216,.12)'; circ(x, W * .78, H * .18, Math.min(W, H) * .11);
        const layer = (base, hMax, col, win, seed) => { let bx = -10; while (bx < W + 10) { const bw = 26 + hash(bx | 0, seed) * 60, bh = hMax * (.35 + hash(seed, bx | 0) * .65), top = base - bh; x.fillStyle = col; x.fillRect(bx, top, bw, bh + H); if (hash(bx | 0, seed, 9) < .25) { x.fillRect(bx + bw * .3, top - bh * .18, bw * .4, bh * .2); x.fillRect(bx + bw * .46, top - bh * .35, bw * .08, bh * .2); } if (hash(bx | 0, seed, 5) < .3) { x.fillRect(bx + bw * .6, top - 14, 12, 12); x.beginPath(); x.moveTo(bx + bw * .6 - 2, top - 14); x.lineTo(bx + bw * .6 + 6, top - 22); x.lineTo(bx + bw * .6 + 14, top - 14); x.fill(); x.fillRect(bx + bw * .6 + 1, top - 2, 2, 4); x.fillRect(bx + bw * .6 + 9, top - 2, 2, 4); } if (win) for (let wy = top + 8; wy < base + H; wy += 9) for (let wx = bx + 4; wx < bx + bw - 4; wx += 7) if (hash(wx | 0, wy | 0, seed) < win) { x.fillStyle = hash(wx | 0, wy | 0, 77) < .2 ? '#ffd88a' : 'rgba(255,214,140,.75)'; x.fillRect(wx, wy, 3, 4); x.fillStyle = col; } bx += bw + 2; } };
        layer(H * .74, H * .34, '#241a2c', .08, 1); layer(H * .82, H * .3, '#17111c', .14, 2); layer(H * .92, H * .22, '#0d0a10', .2, 3);
        x.fillStyle = '#0a080c'; x.fillRect(0, H * .9, W, H * .1); x.strokeStyle = '#1e1820'; x.lineWidth = 4; for (let k = 0; k < W; k += 30) { x.beginPath(); x.moveTo(k, H * .9); x.lineTo(k + 15, H); x.stroke(); }
      }
      ctx.drawImage(SKY.cv, 0, 0, W, H);
      const t = G.t; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 2; i++) { const a = -Math.PI / 2 + Math.sin(t * .35 + i * 2.2) * .5, x0 = W * (.25 + i * .5), y0 = H * .9; ctx.fillStyle = 'rgba(255,240,200,.06)'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + Math.cos(a - .05) * H * 1.4, y0 + Math.sin(a - .05) * H * 1.4); ctx.lineTo(x0 + Math.cos(a + .05) * H * 1.4, y0 + Math.sin(a + .05) * H * 1.4); ctx.fill(); } ctx.restore();
      /* the elevated train */
      const tw = Math.min(W * .9, 520), trx = ((t * 70) % (W + tw * 1.4)) - tw, try_ = H * .86; ctx.fillStyle = '#0a080c'; ctx.fillRect(0, try_ + 18, W, 5); for (let k = 0; k < W; k += 60) ctx.fillRect(k, try_ + 18, 5, H); for (let c = 0; c < 4; c++) { const cx = trx + c * tw / 4; ctx.fillStyle = '#16121a'; ctx.fillRect(cx, try_, tw / 4 - 5, 18); ctx.fillStyle = '#ffd88a'; for (let w = 6; w < tw / 4 - 10; w += 11) ctx.fillRect(cx + w, try_ + 4, 6, 6); }
      const ns = [['HOTEL', .14, .66, '#ff4f8b'], ['JAZZ', .52, .7, '#4ff0ff'], ['EAT', .86, .74, '#ffd23d']]; for (const [s, fx, fy, c] of ns) { const on = Math.sin(t * 11 + fx * 20) > -.7; ctx.font = Math.round(Math.min(W, H) * .045) + 'px ' + FT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 6; ctx.strokeStyle = on ? hexA(c, .35) : 'rgba(30,30,30,.6)'; ctx.strokeText(s, W * fx, H * fy); ctx.fillStyle = on ? '#fff8ee' : '#444'; ctx.fillText(s, W * fx, H * fy); }
      if (dim) { ctx.fillStyle = 'rgba(8,6,12,' + dim + ')'; ctx.fillRect(0, 0, W, H); }
    }
    function drawTitle() {
      skyline(0); const u = U(), cx = W / 2, T = G.touchMode;
      const ts = Math.min(W / 6, 74 * u); ctx.save(); ctx.font = ts + 'px ' + FT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillText('GRIDLOCK', cx + 4, H * .16 + 5); const g = ctx.createLinearGradient(0, H * .16 - ts / 2, 0, H * .16 + ts / 2); g.addColorStop(0, '#fff2c0'); g.addColorStop(.5, '#e6b850'); g.addColorStop(1, '#a8701a'); ctx.fillStyle = g; ctx.fillText('GRIDLOCK', cx, H * .16); ctx.restore();
      ctx.strokeStyle = '#d9b45a'; ctx.lineWidth = 1.5; const lw = Math.min(W * .7, ts * 4.6); ctx.beginPath(); ctx.moveTo(cx - lw / 2, H * .16 + ts * .62); ctx.lineTo(cx + lw / 2, H * .16 + ts * .62); ctx.stroke();
      tx('NEW YORK · 1960 · 6 ON 6 · THREE LANES', cx, H * .16 + ts * .9, Math.min(13 * u, W / 30), '#f4ead0', 'center', FW, 400);
      const bw = Math.min(W * .78, 290 * u), bh = 50 * u, by = H * .42;
      button('bots', cx - bw / 2, by, bw, bh, 'VS BOTS', { fs: 20 * u, fn: () => openPick('solo') });
      tx('BOTS', cx - bw / 2, by + bh + 16 * u, 9.5 * u, 'rgba(240,230,210,.7)', 'left', FU, 600);
      const dw = (bw - 40 * u) / 3; ['EASY', 'NORMAL', 'HARD'].forEach((s, i) => button('d' + i, cx - bw / 2 + 40 * u + i * dw, by + bh + 6 * u, dw - 4 * u, 22 * u, s, { fs: 10 * u, on: DIFF === i, dim: DIFF !== i, fn: () => { DIFF = i; STATS.diff = i; saveOpts(); sx('click'); } }));
      const inL = NET.s && NET.s.kind === G.mpKind, fy = by + bh + 50 * u;
      button('mp', cx - bw / 2, fy, bw, bh, inL ? 'LOBBY ' + NET.s.code + ' (' + NET.s.players.length + ')' : 'VS FRIENDS', { alt: true, fs: 20 * u, fn: () => LOBBY.open(G) });
      const vw = (bw - 40 * u) / 2; ['SAME TEAM', 'HEAD TO HEAD'].forEach((s, i) => button('v' + i, cx - bw / 2 + 40 * u + i * vw, fy + bh + 6 * u, vw - 4 * u, 22 * u, s, { fs: 10 * u, alt: true, on: (STATS.versus ? 1 : 0) === i, dim: (STATS.versus ? 1 : 0) !== i, fn: () => { STATS.versus = i; saveOpts(); sx('click'); if (LOBBY.isOpen()) LOBBY.render(); } }));
      tx('TEAM', cx - bw / 2, fy + bh + 16 * u, 9.5 * u, 'rgba(240,230,210,.7)', 'left', FU, 600);
      const st = STATS.games ? 'Wins ' + STATS.wins + ' · Matches ' + STATS.games + ' · Takedowns ' + STATS.kills : 'Push a lane. Kill the Idol. Own the city.';
      tx(st, cx, fy + bh + 50 * u, 11.5 * u, '#f4ead0', 'center', FU, 500);
      const hint = T ? ['Left thumb moves · aim circle shoots · drag abilities to aim', 'Shoot soul orbs to keep them · PUNCH (hold = heavy) · PARRY a punch', 'Tap + to unlock and upgrade abilities · ZIP rides the lane cable'] : ['WASD move · mouse aim & shoot · 1 2 3 4 abilities · SPACE dash', 'Q punch (hold = heavy) · F parry · Z X C V items · ALT+1-4 upgrade', 'SHIFT zipline · B shop · M map · TAB score · R reload'];
      hint.forEach((h, i) => tx(h, cx, H - 52 * u + i * 15 * u, Math.min(10 * u, W / (h.length * .5)), 'rgba(240,230,210,.75)', 'center', FU, 500));
      if (G.note) tx(G.note, cx, fy + bh + 70 * u, 11 * u, '#ff9aa8', 'center', FU, 600);
    }
    let pickSel = 0, pickLocked = false;
    function openPick(role) { if (role === 'solo') { MP.role = 'solo'; MP.reset(); } G.state = 'pick'; pickLocked = false; pickSel = clamp(STATS.hero | 0, 0, HEROES.length - 1); shopOpen = showMap = showBoard = false; }
    function myTeamIdx(pid) { const pl = MP.players || [], i = pl.findIndex(p => p.id === pid); if (i < 0) return 0; const versus = MP.opts && MP.opts.versus; let t = versus ? i % 2 : 0; if (!versus && i >= 6) t = 1; return t; }
    function takenBy(hi) { if (MP.role === 'solo') return null; const mine = myTeamIdx(MP.me); for (const pid in MP.picks) if (MP.picks[pid] === hi && pid !== MP.me && myTeamIdx(pid) === mine) { const p = (MP.players || []).find(q => q.id === pid); return p ? p.name : 'a friend'; } return null; }
    function pickHero(pid, hi) { if (hi < 0 || hi >= HEROES.length) return; const t = myTeamIdx(pid); for (const q in MP.picks) if (q !== pid && MP.picks[q] === hi && myTeamIdx(q) === t) return; MP.picks[pid] = hi; NET.bcast({ k: 'pks', p: MP.picks, t: Math.round(MP.pickT) }); }
    function lockIn() {
      STATS.hero = pickSel; saveOpts(); sx('click');
      if (MP.role === 'solo') { const nm = (() => { try { return localStorage.getItem('gregsnap_name_v1') || 'You'; } catch (_) { return 'You'; } })(); const R = buildRoster([{ pid: null, name: nm, hi: pickSel }], { versus: false }); startFromRoster(R, null, { d: DIFF }); return; }
      if (takenBy(pickSel)) { toast('A teammate already took that hero', '#ffb0a0'); return; }
      pickLocked = true; if (MP.role === 'host') pickHero('h', pickSel); else { MP.picks[MP.me] = pickSel; MP.send({ k: 'pk', h: pickSel }); }
    }
    let pksT = 0;
    function pickTick(dt) {
      if (MP.role === 'solo') return; MP.pickT -= dt;
      if (MP.role !== 'host') return;
      pksT -= dt; if (pksT <= 0) { pksT = 1; NET.bcast({ k: 'pks', p: MP.picks, t: Math.round(MP.pickT) }); }
      const pl = MP.players || [], all = pl.every(p => MP.picks[p.id] != null);
      if (all && MP.pickT > 3) MP.pickT = 3;
      if (MP.pickT <= 0) {
        const humans = pl.map(p => ({ pid: p.id, name: p.name, hi: MP.picks[p.id] }));
        /* anyone who didn't pick gets a free hero */
        humans.forEach(h => { if (h.hi != null) return; const t = myTeamIdx(h.pid), used = new Set(humans.filter(o => o.hi != null && myTeamIdx(o.pid) === t).map(o => o.hi)); const free = [0, 1, 2, 3, 4, 5, 6, 7].filter(i => !used.has(i)); h.hi = free[Math.floor(Math.random() * free.length)]; });
        /* buildRoster puts humans on teams in list order, the same rule myTeamIdx uses */
        const R = buildRoster(humans, { versus: !!(MP.opts && MP.opts.versus) });
        NET.bcast({ k: 'go', r: R, o: { d: DIFF } }); startFromRoster(R, 'h', { d: DIFF });
      }
    }
    function drawPick() {
      skyline(.62); const u = U(), cx = W / 2, land = W > H * 1.1;
      tx('CHOOSE YOUR HERO', cx, 26 * u, Math.min(22 * u, W / 14), '#ffe9a6', 'center', FT, 400);
      if (MP.role !== 'solo') tx((pickLocked ? 'LOCKED IN · ' : '') + 'STARTS IN ' + Math.max(0, Math.ceil(MP.pickT)), cx, 48 * u, 11 * u, '#f4ead0', 'center', FU, 600);
      const cols = land ? 4 : 2, rows = HEROES.length / cols, detH = land ? 132 * u : 170 * u, top = 62 * u, gap = 8 * u, gw = Math.min(W - 20 * u, land ? 820 * u : 420 * u), cw = (gw - gap * (cols - 1)) / cols, ch = Math.min(cw * 1.05, (H - top - detH - 20 * u - gap * (rows - 1)) / rows), gx = (W - gw) / 2;
      HEROES.forEach((h, i) => {
        const c = i % cols, r = Math.floor(i / cols), x = gx + c * (cw + gap), y = top + r * (ch + gap), sel = pickSel === i, tk = takenBy(i);
        button('h' + i, x, y, cw, ch, '', { on: sel, dim: !!tk, fn: () => { if (pickLocked) return; pickSel = i; sx('click'); } });
        ctx.fillStyle = hexA(h.col, sel ? .3 : .14); ctx.fillRect(x + 6, y + 6, cw - 12, ch - 12);
        ctx.save(); ctx.beginPath(); ctx.rect(x + 4, y + 4, cw - 8, ch - 8); ctx.clip(); ctx.translate(x + cw / 2, y + ch * .5); ctx.rotate(-Math.PI / 2 + Math.sin(G.t * 1.5 + i) * .15); person(ctx, h, Math.min(ch / 50, cw / 62), { gun: h.gun.vis }); ctx.restore();
        tx(h.name.toUpperCase(), x + cw / 2, y + ch - 24 * u, Math.min(11 * u, cw / (h.name.length * .55)), sel ? '#ffe9a6' : '#f4ead0', 'center', FU, 600);
        tx(tk ? 'TAKEN · ' + tk : h.role, x + cw / 2, y + ch - 11 * u, 9 * u, tk ? '#ffb0a0' : hexA(h.col, 1), 'center', FW, 400);
        if (MP.role !== 'solo') { const who = Object.keys(MP.picks).filter(pid => MP.picks[pid] === i).map(pid => { const p = (MP.players || []).find(q => q.id === pid); return p ? p.name : '?'; }); if (who.length) tx(who.join(', '), x + cw / 2, y + 14 * u, 9 * u, '#9ff0ff', 'center', FU, 600); }
      });
      const H0 = HEROES[pickSel], dy = H - detH - 8 * u, dx = (W - gw) / 2;
      deco(dx, dy, gw, detH, {});
      tx(H0.name.toUpperCase() + ' · ' + H0.role.toUpperCase(), dx + 14 * u, dy + 18 * u, 13 * u, H0.col, 'left', FU, 700);
      tx(H0.line + ' ' + H0.gun.name + '.', dx + 14 * u, dy + 36 * u, 10 * u, 'rgba(240,230,210,.8)', 'left', FW, 400);
      const aw = land ? (gw - 28 * u - 150 * u) / 2 : gw - 28 * u;
      H0.ab.forEach((a, i) => { const col = land ? i % 2 : 0, row = land ? Math.floor(i / 2) : i; const ax = dx + 14 * u + col * aw, ay = dy + 56 * u + row * 17 * u; tx((i === 3 ? 'ULT ' : (i + 1) + '  ') + a.n, ax, ay, 10.5 * u, i === 3 ? '#ffe9a6' : '#f4ead0', 'left', FU, 600); ctx.font = '600 ' + Math.round(10.5 * u) + 'px ' + FU; const w = ctx.measureText((i === 3 ? 'ULT ' : (i + 1) + '  ') + a.n).width; tx(' — ' + a.d, ax + w, ay, 9.5 * u, 'rgba(240,230,210,.65)', 'left', FU, 400); });
      const lbw = land ? 130 * u : gw - 28 * u, lbx = land ? dx + gw - lbw - 14 * u : dx + 14 * u, lby = land ? dy + detH - 50 * u : dy + detH - 42 * u;
      button('lock', lbx, lby, lbw, 36 * u, pickLocked ? 'LOCKED IN' : MP.role === 'solo' ? 'HIT THE STREETS' : 'LOCK IN', { fs: 14 * u, on: pickLocked, fn: () => { if (!pickLocked) lockIn(); } });
      if (MP.role === 'solo') button('back', 8 * u, 8 * u, 64 * u, 26 * u, '‹ BACK', { fs: 10 * u, dim: true, fn: () => { G.state = 'ready'; } });
    }
    function endButton(menu) {
      if (MP.role === 'solo' || !NET.s) { MP.role = 'solo'; if (menu) G.state = 'ready'; else openPick('solo'); return; }
      if (MP.role === 'host') { MP.live = false; NET.toLobby(); G.state = 'ready'; LOBBY.open(G); return; }
      G.state = 'ready'; LOBBY.open(G);
    }
    function drawOver() {
      const u = U(), win = player && winner === player.team; ctx.fillStyle = 'rgba(8,6,12,.62)'; ctx.fillRect(0, 0, W, H);
      const pw = Math.min(W - 20, 420 * u), ph = Math.min(H - 20, 320 * u), px = (W - pw) / 2, py = (H - ph) / 2;
      deco(px, py, pw, ph, { fill: 'rgba(16,13,20,.95)' });
      tx(win ? 'VICTORY' : 'DEFEAT', W / 2, py + 44 * u, Math.min(40 * u, pw / 5), win ? '#ffe08a' : '#ff8a7a', 'center', FT, 400);
      tx(win ? 'The ' + TEAMN[winner] + ' run the city tonight.' : 'Your Idol fell. The ' + TEAMN[winner] + ' take the city.', W / 2, py + 78 * u, 11 * u, '#f4ead0', 'center', FW, 400);
      const s = myStats || { k: 0, d: 0, a: 0, dd: 0, s: 0, lv: 1 }, boxes = [['K / D / A', s.k + ' / ' + s.d + ' / ' + s.a], ['DAMAGE', s.dd.toLocaleString()], ['SOULS', s.s.toLocaleString()]], bw = (pw - 40) / 3;
      boxes.forEach(([l, v], i) => { const bx = px + 14 + i * (bw + 6), by = py + 100 * u; deco(bx, by, bw, 64 * u, { fill: 'rgba(30,24,30,.9)' }); tx(l, bx + bw / 2, by + 18 * u, 9.5 * u, 'rgba(240,230,210,.7)', 'center', FU, 600); tx(v, bx + bw / 2, by + 42 * u, Math.min(20 * u, bw / (v.length * .5)), '#fff', 'center', FU, 700); });
      tx(fmtT(matchT) + ' · ' + (player ? player.H.name + ' · level ' + s.lv : ''), W / 2, py + 184 * u, 10.5 * u, 'rgba(240,230,210,.7)', 'center', FU, 500);
      const host = MP.role === 'host', cl = MP.role === 'client' && NET.s, lab = MP.role === 'solo' || !NET.s ? 'PLAY AGAIN' : host ? 'BACK TO LOBBY' : 'LOBBY', bh = 44 * u, by = py + ph - bh - 18 * u;
      if (MP.role === 'solo' || !NET.s) { button('again', px + 20, by, (pw - 52) * .6, bh, lab, { fs: 16 * u, fn: () => endButton(false) }); button('menu', px + 32 + (pw - 52) * .6, by, (pw - 52) * .4, bh, 'MENU', { fs: 14 * u, dim: true, fn: () => endButton(true) }); }
      else button('again', px + 20, by, pw - 40, bh, lab, { fs: 16 * u, fn: () => endButton(false) });
      if (cl) tx('The host starts the next match', W / 2, by - 12 * u, 10 * u, 'rgba(240,230,210,.6)', 'center', FU, 500);
    }

    /* ---------- input ---------- */
    const keys = {}, mouse = { x: 0, y: 0, down: false, on: false }, TS = { l: null, r: null, ab: null, mel: null };
    function stickVec(s, R) { const R0 = R || touchGeom().R0, dx = s.x - s.ox, dy = s.y - s.oy, d = Math.hypot(dx, dy); if (d < 4) return [0, 0]; const m = Math.min(1, d / R0); return [dx / d * m, dy / d * m]; }
    function moveVec() { let mx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), my = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0); if (TS.l) { const v = stickVec(TS.l, touchGeom().R0 * 1.05); mx = v[0]; my = v[1]; } const l = Math.hypot(mx, my); if (l > 1) { mx /= l; my /= l; } return [mx * FS(), my * FS()]; }
    function assist(p, a, R = 800) { let best = a, bd = .26; for (const o of units) { if (!o.alive || o.team === p.team || o.kind === 'struct' || o.untargT > 0 || (o.kind === 'hero' && o.invisT > 0 && o.revealT <= 0)) continue; const d = dist(p.x, p.y, o.x, o.y); if (d > R) continue; const oa = Math.atan2(o.y - p.y, o.x - p.x), df = Math.abs(angDiff(a, oa)) * (o.kind === 'hero' ? .7 : 1); if (df < bd && los(p.x, p.y, o.x, o.y)) { bd = df; best = oa; } } return best; }
    function autoTarget(p, R) { let best = null, bd = 1e9; for (const h of heroes) { if (!h.alive || h.team === p.team || h.untargT > 0 || (h.invisT > 0 && h.revealT <= 0)) continue; const d = dist(p.x, p.y, h.x, h.y); if (d < R && d < bd && los(p.x, p.y, h.x, h.y)) { bd = d; best = h; } } return best; }
    function abAim(A) {
      const p = player, ab = Object.assign({}, p.H.ab[A.i], { range: rngOf(p, A.i) }), g = touchGeom(), dx = A.x - A.ox, dy = A.y - A.oy, m = Math.min(1, Math.hypot(dx, dy) / (70 * g.u));
      if (m < .2) { const t = autoTarget(p, (ab.range || 600) * 1.1); if (t) { const a = Math.atan2(t.y - p.y, t.x - p.x); return { a, x: t.x, y: t.y, auto: true }; } const a = p.ang, R = Math.min(ab.range || 300, 320); return { a, x: p.x + Math.cos(a) * R, y: p.y + Math.sin(a) * R, auto: true }; }
      const a = Math.atan2(dy * FS(), dx * FS()), R = (ab.range || 300) * m; return { a, x: p.x + Math.cos(a) * R, y: p.y + Math.sin(a) * R };
    }
    function doCast(i, a, tx_, ty_) {
      const p = player; if (!p || !p.alive) return;
      if (p.ab[i] < 1) { toast(i === 3 ? 'Your ultimate unlocks at level ' + ULT_LVL : p.unl > 0 ? 'Locked: ' + (G.touchMode ? 'tap the + on it' : 'press Alt+' + (i + 1) + ' or click the +') + ' to unlock it' : 'Locked: you unlock another ability next level', '#ffe9a6'); return; }
      if (p.sil > 0) { toast('Silenced!', '#ff9aa8'); return; } if (p.stun > 0) return;
      if (p.cds[i] > 0) { toast(p.H.ab[i].n + ' is not ready', '#ffb0a0'); return; }
      const ok = CL() ? castLocal(p, i, a, tx_, ty_) : cast(p, i, a, tx_, ty_);
      if (!ok && p.H.key === 'zora' && i === 1 && !CL()) toast('No enemy hero in range', '#ffb0a0');
    }
    function playerControl(dt) {
      const p = player; if (!p) return;
      if (melHold && time - melHold > .26) { melHold = 0; uiMelee(true); }
      if (CL() && p.alive && matchT >= TP_OPEN) { p.tpT = TPS.some(tp => dist(p.x, p.y, tp[0], tp[1]) < 64) && !(p.tpCD > 0) ? (p.tpT || 0) + dt : 0; }
      if (CL()) { heroTimers(p, dt); melTick(p, dt, true, false); }
      if (!p.alive || winner >= 0) { TS.ab = null; melHold = 0; return; }
      const [mx, my] = moveVec();
      let fire = false;
      if (TS.r) { const v = stickVec(TS.r), m = Math.hypot(v[0], v[1]); if (m > .15) { const a = assist(p, Math.atan2(v[1] * FS(), v[0] * FS()), p.H.gun.range); p.ang = a; fire = m > .55; } }
      else if (mouse.on && !G.touchMode && !shopOpen && !showMap) { const [wx, wy] = s2w(mouse.x, mouse.y); p.ang = Math.atan2(wy - p.y, wx - p.x); fire = mouse.down; }
      else if (Math.hypot(mx, my) > .2 && !TS.ab) p.ang += angDiff(p.ang, Math.atan2(my, mx)) * Math.min(1, dt * 10);
      if (TS.ab) { const aim = abAim(TS.ab); p.ang = aim.a; }
      moveHero(p, mx, my, dt);
      if (fire && !shopOpen) tryFire(p, p.ang);
      if (p.ammo <= 0 && p.reload <= 0) startReload(p);
    }
    function scrollToMe() { try { const i = games.indexOf(G), f = document.getElementById('feed'); if (i >= 0 && f && Math.abs(f.scrollTop - i * f.clientHeight) > 4) f.scrollTo({ top: i * f.clientHeight }); } catch (_) {} }

    /* ---------- the GregSnap game object ---------- */
    G = Object.assign({
      sk, hold: true, noVeil: true, title: 'Gridlock', how: 'Pick a hero, last-hit goons and secure their souls, buy items, take down towers and destroy the enemy Idol.',
      mp: true, mpKind: 'gridlock', mpSub: 'up to 8 friends · 6v6, bots fill the rest',
      get mpNote() { return (STATS.versus ? 'Head to head: friends are split across both teams.' : 'Same team: you and your friends play together against bots.') + ' Change it on the title screen (TEAM). Empty spots are filled with bots.'; },
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [], t: 0, touchMode: matchMedia('(pointer: coarse)').matches, note: '', pickOpen: false,
      layout() { SKY = null; VIG = null; }, reset() { if (!['run', 'pick', 'over'].includes(this.state)) this.state = 'ready'; },
      enter() { for (const k in keys) keys[k] = false; mouse.down = false; TS.l = TS.r = TS.ab = null; if (!mouse.on) { try { this.touchMode = matchMedia('(pointer: coarse)').matches; } catch (_) {} } },
      bind(cv) {
        this.cv = cv;
        const pos = ev => { const r = cv.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; };
        cv.addEventListener('pointerdown', ev => {
          const p = pos(ev), touch = ev.pointerType !== 'mouse'; this.touchMode = touch;
          if (!touch) { mouse.on = true; mouse.x = p.x; mouse.y = p.y; }
          if (this.state === 'run' && touch && player && player.alive && !shopOpen && !showMap && !showBoard) { for (const b of UPB) if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { b.fn(); ev.preventDefault(); return; }
            { const [mx_, my_, mr] = melPos(); if (Math.hypot(p.x - mx_, p.y - my_) < mr * 1.2) { if (!TS.mel) { TS.mel = { id: ev.pointerId }; melHold = time; try { cv.setPointerCapture(ev.pointerId); } catch (_) {} } ev.preventDefault(); return; } }
            for (let i = 0; i < 4; i++) { const [cx, cy, r] = abPos(i); if (Math.hypot(p.x - cx, p.y - cy) < r * 1.15) { if (!TS.ab) { TS.ab = { id: ev.pointerId, i, ox: cx, oy: cy, x: p.x, y: p.y }; try { cv.setPointerCapture(ev.pointerId); } catch (_) {} } ev.preventDefault(); return; } } }
          for (let i = BTN.length - 1; i >= 0; i--) { const b = BTN[i]; if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h && b.fn) { b.fn(); ev.preventDefault(); return; } }
          if (this.state !== 'run' || !player || shopOpen || showMap || showBoard) return;
          if (touch) {
            const g = touchGeom(); let side = p.x < W * .5 ? 'l' : 'r';
            if (Math.hypot(p.x - g.ax, p.y - g.ay) < g.R0 * 1.6) side = 'r'; else if (side === 'r') return;
            if (TS[side]) return;
            TS[side] = side === 'r' ? { id: ev.pointerId, ox: g.ax, oy: g.ay, x: p.x, y: p.y } : { id: ev.pointerId, ox: p.x, oy: p.y, x: p.x, y: p.y };
            try { cv.setPointerCapture(ev.pointerId); } catch (_) {}
          } else if (ev.button === 0) mouse.down = true; else if (ev.button === 2 && player) zipToggle(player, ...moveVec());
        });
        cv.addEventListener('pointermove', ev => {
          const p = pos(ev);
          if (ev.pointerType === 'mouse') { mouse.x = p.x; mouse.y = p.y; mouse.on = true; this.touchMode = false; return; }
          if (TS.ab && TS.ab.id === ev.pointerId) { TS.ab.x = p.x; TS.ab.y = p.y; return; }
          for (const k of ['l', 'r']) { const s = TS[k]; if (!s || s.id !== ev.pointerId) continue; s.x = p.x; s.y = p.y; if (k === 'l') { const R0 = touchGeom().R0 * 1.4, dx = s.x - s.ox, dy = s.y - s.oy, d = Math.hypot(dx, dy); if (d > R0) { s.ox += dx / d * (d - R0); s.oy += dy / d * (d - R0); } } }
        });
        const up = ev => {
          if (TS.mel && TS.mel.id === ev.pointerId) { TS.mel = null; if (melHold && ev.type === 'pointerup') uiMelee(false); melHold = 0; }
          if (TS.ab && TS.ab.id === ev.pointerId) { const A = TS.ab; TS.ab = null; if (ev.type === 'pointerup' && player && player.alive) { const aim = abAim(A); doCast(A.i, aim.a, aim.x, aim.y); } }
          for (const k of ['l', 'r']) if (TS[k] && TS[k].id === ev.pointerId) TS[k] = null;
          if (ev.pointerType === 'mouse' && (ev.button === 0 || ev.type !== 'pointerup')) mouse.down = false;
        };
        ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, up));
        addEventListener('pointerup', ev => { if (ev.pointerType === 'mouse' && ev.button === 0) mouse.down = false; });
        cv.addEventListener('contextmenu', e => e.preventDefault());
        addEventListener('blur', () => { for (const k in keys) keys[k] = false; mouse.down = false; TS.l = TS.r = TS.ab = TS.mel = null; melHold = 0; });
      },
      key(e) {
        const down = e.type === 'keydown', c = e.code;
        if (LOBBY.isOpen()) return false;
        if (this.state === 'ready') { if (down && c === 'Enter') { openPick('solo'); return true; } return false; }
        if (this.state === 'pick') { if (!down) return false; if (c === 'Enter' || c === 'Space') { if (!pickLocked) lockIn(); return true; } const cols = W > H * 1.1 ? 4 : 2; if (!pickLocked) { if (c === 'ArrowRight' || c === 'KeyD') { pickSel = (pickSel + 1) % 8; return true; } if (c === 'ArrowLeft' || c === 'KeyA') { pickSel = (pickSel + 7) % 8; return true; } if (c === 'ArrowDown' || c === 'KeyS') { pickSel = (pickSel + cols) % 8; return true; } if (c === 'ArrowUp' || c === 'KeyW') { pickSel = (pickSel + 8 - cols) % 8; return true; } } if (c === 'Escape' && MP.role === 'solo') { this.state = 'ready'; return true; } return false; }
        if (this.state === 'over') { if (down && c === 'Enter') { endButton(false); return true; } return false; }
        if (this.state !== 'run') return false;
        this.touchMode = false;
        if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(c) >= 0) { keys[c] = down; return true; }
        if (c === 'Tab') { showBoard = down; return true; }
        if (!down) { if (c === 'KeyQ' && melHold) { melHold = 0; uiMelee(false); } return /^(Digit[1-4]|Key[QEFGRBMZXCV]|Space|ShiftLeft|ShiftRight|AltLeft|AltRight|Escape)$/.test(c); }
        if (c === 'Escape') { shopOpen = false; showMap = false; showBoard = false; return true; }
        if (c === 'KeyB') { shopOpen = !shopOpen; sellPick = null; return true; }
        if (c === 'KeyM') { showMap = !showMap; return true; }
        const p = player; if (!p || e.repeat) return /^(Digit[1-4]|Key[QEFGRZXCV]|Space|ShiftLeft|ShiftRight|AltLeft|AltRight)$/.test(c);
        if (c === 'AltLeft' || c === 'AltRight') return true;
        const abk = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3 }[c];
        if (abk != null) { if (e.altKey) { if (canUp(p, abk)) uiUp(abk); else toast(p.ab[abk] >= 4 ? 'Fully upgraded' : p.ab[abk] ? 'Needs ' + UPC[p.ab[abk]] + ' ability points' : 'No unlock yet', '#ffb0a0'); return true; } const [wx, wy] = s2w(mouse.x, mouse.y); doCast(abk, Math.atan2(wy - p.y, wx - p.x), wx, wy); return true; }
        if (c === 'KeyQ') { if (!shopOpen) melHold = time; return true; }
        if (c === 'KeyF') { uiParry(); return true; }
        { const ik = { KeyZ: 0, KeyX: 1, KeyC: 2, KeyV: 3 }[c]; if (ik != null) { uiItem(ik); return true; } }
        if (c === 'Space') { dashTry(p, ...moveVec()); return true; }
        if (c === 'ShiftLeft' || c === 'ShiftRight' || c === 'KeyE') { zipToggle(p, ...moveVec()); return true; }
        if (c === 'KeyR') { startReload(p); return true; }
        return false;
      },
      tick(dt) { this.t += dt; if (this.state === 'pick') pickTick(dt); if (this.state === 'run' || this.state === 'over') update(dt); },
      draw() {
        ctx = this.ctx; W = this.w; H = this.h; BTN = [];
        const hide = this.state === 'run' && mouse.on && !this.touchMode && player && player.alive && !shopOpen && !showMap && !showBoard;
        if (this.cv && this._cur !== hide) { this._cur = hide; this.cv.style.cursor = hide ? 'crosshair' : ''; }
        if (this.state === 'ready') { drawTitle(); return; }
        if (this.state === 'pick') { drawPick(); return; }
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); drawWorld(); hud(); ctx.restore();
        if (this.state === 'over') drawOver();
      },
      /* multiplayer hooks (see GregNet) */
      mpHostStart(players) { MP.reset(); MP.role = 'host'; MP.me = 'h'; MP.players = players.slice(); MP.opts = { versus: !!STATS.versus }; MP.pickT = 25; window.__mpGame = G; openPick('mp'); scrollToMe(); return { players: MP.players, versus: MP.opts.versus }; },
      mpClientStart(data, me) { MP.reset(); MP.role = 'client'; MP.me = me; MP.players = data.players || []; MP.opts = { versus: !!data.versus }; MP.pickT = 25; window.__mpGame = G; openPick('mp'); scrollToMe(); },
      mpMsg(from, d) { if (!d || typeof d !== 'object') return; if (MP.role === 'host') hostMsg(from, d); else if (MP.role === 'client') clientMsg(d); },
      mpLeft(id) { if (MP.role !== 'host') return; delete MP.picks[id]; MP.players = (MP.players || []).filter(p => p.id !== id); const e = heroes.find(h => h.pid === id); if (e) { e.isBot = true; e.remote = false; e.pid = null; e.name += ' (bot)'; e.bt = 0; } },
      mpLobby() { MP.live = false; G.state = 'ready'; },
      mpEnd(reason) { const was = MP.role !== 'solo'; MP.reset(); MP.role = 'solo'; window.__mpGame = null; if (was && G.state !== 'ready') G.state = 'ready'; G.note = reason || ''; },
      mpPlayers(p) { if (MP.role === 'host' && G.state !== 'pick') MP.players = p; },
      _dbg: { DEC, BLDS, ROOF, PHONES, PUPS, TPS, ITEMS, get orbs() { return orbs; }, get urn() { return urn; }, get rejuv() { return rejuv; }, get flex() { return flex; }, upgrade, canUp, uiUp, uiMelee, uiParry, uiItem, meleeTry, parryTry, useItem, melPos: () => melPos(), get UPB() { return UPB; }, setShop: v => { shopOpen = v; }, update: dt => update(dt), clearChunks: () => chunks.clear(), chunkCount: () => chunks.size, touchGeom: () => touchGeom(), abPos: i => abPos(i), get shopOpen() { return shopOpen; }, BTN: () => BTN, openLobby: () => LOBBY.open(G), pick: i => { pickSel = i; }, setVersus: v => { STATS.versus = v; }, tryFire: a => tryFire(player, a), uiBuy: id => uiBuy(id), get player() { return player; }, get heroes() { return heroes; }, get units() { return units; }, get STRUCTS() { return STRUCTS; }, get zones() { return zones; }, get bullets() { return bullets; }, get MP() { return MP; }, get matchT() { return matchT; }, set matchT(v) { matchT = v; }, get winner() { return winner; }, keys, mouse, TS, openPick, lockIn, cast, doCast, give, buy, zipToggle, dashTry, LANES, SOL, MW, MH, walk, endMatch, NET, setDiff: d => { DIFF = d; }, s2w, w2s, cam, get gatorU() { return gatorU; }, spawnGator, CAMPS, get parts() { return parts; } },
    }, MIX);
    /* free the cached city chunks when GregSnap puts this slide to sleep (see canvas sleep) */
    { let sleepFn = null; Object.defineProperty(G, '_sleep', { configurable: true, get() { return () => { chunks.clear(); ROOFS.clear(); SKY = null; VIG = null; if (sleepFn) sleepFn(); }; }, set(f) { sleepFn = f; } }); }
    return G;
  }
  skin('gridlock', {
    bg: ['#1a1424', '#0c0a12'], pat: 'none', fg: '#f4ead0', dim: '#c8b89a', panel: '#141018', pfg: '#f4ead0', dark: true,
    line: '#d9b45a', lw: 0, r: 4, pal: ['#f2b33d', '#5ab4ff', '#6fd477', '#d9b45a'], good: '#8fe07a', bad: '#ff6a5a',
    font: '"Limelight","Playfair Display",Georgia,serif', fw: 400, fs: 1, mono: '"Oswald","Archivo",sans-serif', mw: 500, ms: 0.95,
    tsize: 28, tfw: 400, tls: '.04em', tcase: 'uppercase'
  });
  NEW_SLIDES.push(mk(makeGridlock(SKINS.gridlock), 'Gridlock', SKINS.gridlock, 'A 6v6 hero shooter in 1960 New York, top-down. Three lanes, eight heroes with abilities you unlock and upgrade, goons whose souls you have to secure (or deny), punches and parries, a four-tier item shop, 24 buildings you can walk into, golden statues, slot machines, a soul urn to carry across town, subway shortcuts, a sewer gator whose heart you punch to claim, and an Idol to crack open. Play vs bots or tap VS FRIENDS and squad up.', '#moba #heroshooter #6v6 #newyork #multiplayer #withfriends', 18.4e9, 5.2e9, 3.1e9, 'gridlock'));

