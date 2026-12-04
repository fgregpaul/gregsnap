  /* ===== Magic City: an original 90s-style top-down crime game set in Miami (inspired by the early overhead crime-sandbox games).
     Fixed hand-laid city (mainland grid, Biscayne Bay causeways, Port, Star Island, Miami Beach). Buildings are tile-aligned boxes
     drawn in fake 3D: the roof is the footprint scaled away from the camera centre by height, walls join the two. The world renders
     into a pixel buffer with zoom (zooms out with speed), then a HUD on top. Traffic follows a lane graph built from the roads. ===== */
  function makeMiami(sk) {
    const KEY = 'magiccity', T = 16, MW = 128, MH = 124;
    const KF = {"A": "01110100011000111111100011000110001", "B": "11110100011000111110100011000111110", "C": "01110100011000010000100001000101110", "D": "11110100011000110001100011000111110", "E": "11111100001000011110100001000011111", "F": "11111100001000011110100001000010000", "G": "01110100011000010111100011000101111", "H": "10001100011000111111100011000110001", "I": "01110001000010000100001000010001110", "J": "00111000100001000010000101001001100", "K": "10001100101010011000101001001010001", "L": "10000100001000010000100001000011111", "M": "10001110111010110101100011000110001", "N": "10001100011100110101100111000110001", "O": "01110100011000110001100011000101110", "P": "11110100011000111110100001000010000", "Q": "01110100011000110001101011001001101", "R": "11110100011000111110101001001010001", "S": "01111100001000001110000010000111110", "T": "11111001000010000100001000010000100", "U": "10001100011000110001100011000101110", "V": "10001100011000110001100010101000100", "W": "10001100011000110101101011010101010", "X": "10001100010101000100010101000110001", "Y": "10001100010101000100001000010000100", "Z": "11111000010001000100010001000011111", "0": "01110100011001110101110011000101110", "1": "00100011000010000100001000010001110", "2": "01110100010000100010001000100011111", "3": "11111000100010000010000011000101110", "4": "00010001100101010010111110001000010", "5": "11111100001111000001000011000101110", "6": "00110010001000011110100011000101110", "7": "11111000010001000100010000100001000", "8": "01110100011000101110100011000101110", "9": "01110100011000101111000010001001100", ".": "00000000000000000000000000110001100", ":": "00000011000110000000011000110000000", "'": "00100001000100000000000000000000000", "\"": "01010010101010000000000000000000000", "-": "00000000000000011111000000000000000", "!": "00100001000010000100001000000000100", "?": "01110100010000100010001000000000100", "+": "00000001000010011111001000010000000", "/": "00001000010001000100010001000010000", "(": "00010001000100001000010000010000010", ")": "01000001000001000010000100010001000", "·": "00000000000000001100011000000000000", "<": "00001000110011101111001110001100001", ">": "10000110001110011110111001100010000", "{": "00000001000111011111000000000000000", "}": "00000000000000011111011100010000000", "#": "01010111110101001010010101111101010", "&": "01100100101010001000101011001001101", ",": "00000000000000000000011000010001000"};
    const F3 = { '0': [7, 5, 5, 5, 7], '1': [2, 6, 2, 2, 7], '2': [7, 1, 7, 4, 7], '3': [7, 1, 3, 1, 7], '4': [5, 5, 7, 1, 1], '5': [7, 4, 7, 1, 7], '6': [7, 4, 7, 5, 7], '7': [7, 1, 1, 2, 2], '8': [7, 5, 7, 5, 7], '9': [7, 5, 7, 1, 7],
      A: [2, 5, 7, 5, 5], B: [6, 5, 6, 5, 6], C: [3, 4, 4, 4, 3], D: [6, 5, 5, 5, 6], E: [7, 4, 6, 4, 7], F: [7, 4, 6, 4, 4], G: [3, 4, 5, 5, 3], H: [5, 5, 7, 5, 5], I: [7, 2, 2, 2, 7], J: [1, 1, 1, 5, 2], K: [5, 5, 6, 5, 5], L: [4, 4, 4, 4, 7], M: [5, 7, 7, 5, 5], N: [6, 5, 5, 5, 5], O: [2, 5, 5, 5, 2], P: [6, 5, 6, 4, 4], Q: [2, 5, 5, 6, 3], R: [6, 5, 6, 5, 5], S: [3, 4, 2, 1, 6], T: [7, 2, 2, 2, 2], U: [5, 5, 5, 5, 7], V: [5, 5, 5, 5, 2], W: [5, 5, 7, 7, 5], X: [5, 5, 2, 5, 5], Y: [5, 5, 2, 2, 2], Z: [7, 1, 2, 4, 7],
      ' ': [0, 0, 0, 0, 0], '.': [0, 0, 0, 0, 2], ',': [0, 0, 0, 2, 4], ':': [0, 2, 0, 2, 0], '-': [0, 0, 7, 0, 0], '+': [0, 2, 7, 2, 0], '!': [2, 2, 2, 0, 2], '?': [6, 1, 2, 0, 2], '/': [1, 1, 2, 4, 4], "'": [2, 2, 0, 0, 0], '(': [1, 2, 2, 2, 1], ')': [4, 2, 2, 2, 4], '*': [0, 5, 2, 5, 0], '<': [1, 2, 4, 2, 1], '>': [4, 2, 1, 2, 4], '=': [0, 7, 0, 7, 0], '#': [5, 7, 5, 7, 5], '%': [5, 1, 2, 4, 5], '&': [2, 5, 2, 5, 3] };
    const SV = Object.assign({ money: 0, best: 0, fl: [], done: 0 }, QG.load(KEY, null) || {}); if (!Array.isArray(SV.fl)) SV.fl = [];
    const save = () => QG.save(KEY, SV);
    const WA = 0, OC = 1, SA = 2, GR = 3, SW = 4, RD = 5, PK = 6, PZ = 7, LT = 8, BRG = 9, DK = 10, MR = 11;
    const cv = (w, h) => { const o = document.createElement('canvas'); o.width = w; o.height = h; return [o, o.getContext('2d')]; };
    /* ---------- the city ---------- */
    const VXM = [6, 16, 26, 36, 46, 56, 66], HY = [6, 16, 26, 36, 46, 56, 66, 76, 86, 96, 106, 116], VXI = [90, 100, 110];
    let MAP, SOL, RF, BLD = [], PALMS = [], LIGHTS = [], NODES = [], EDGES = [], PHONES = [], FLAM = [], PICK = [], LOTS = [], SPRAY = [], GARAGE = null, HOSP = null, COPS0 = null, START = null;
    const tAt = (x, y) => (x < 0 || y < 0 || x >= MW || y >= MH) ? OC : MAP[y * MW + x];
    function district(tx, ty) {
      if (tx >= 87) { if (tx >= 113) return 'OCEAN DRIVE'; return ty > 64 ? 'SOUTH BEACH' : 'MID-BEACH'; }
      if (tx >= 72 && tx <= 85 && ty >= 37 && ty <= 51) return 'THE PORT'; if (tx >= 72 && tx <= 82 && ty >= 83 && ty <= 92) return 'STAR ISLAND';
      if (tx >= 68) return 'THE CAUSEWAY';
      if (ty < 36) return tx < 46 ? 'WYNWOOD' : 'EDGEWATER'; if (ty < 66) return tx >= 36 ? 'DOWNTOWN' : 'ALLAPATTAH'; if (ty < 96) return tx >= 36 ? 'BRICKELL' : 'LITTLE HAVANA'; return 'COCONUT GROVE';
    }
    const PASTEL = ['#ff9ec8', '#8fe3c8', '#c9a6ff', '#ffc89a', '#8fd0ff', '#fff09a', '#ffb3a8'], NEON = ['#ff3fb0', '#2ff0e0', '#b36bff', '#ffde3f', '#ff6a3f'];
    function genCity() {
      const R = mulberry(1987), M = new Uint8Array(MW * MH).fill(WA), S = (x, y, v) => { if (x >= 0 && y >= 0 && x < MW && y < MH) M[y * MW + x] = v; }, A = (x, y) => (x < 0 || y < 0 || x >= MW || y >= MH) ? OC : M[y * MW + x];
      const fill = (x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) S(x, y, v); };
      fill(87, 0, MW - 1, MH - 1, OC); fill(0, 0, 69, MH - 1, GR); fill(0, 0, 2, MH - 1, MR); fill(87, 10, 119, 113, GR); fill(114, 10, 119, 113, SA); fill(73, 38, 85, 50, DK); fill(73, 84, 81, 91, GR);
      fill(0, 120, 69, MH - 1, WA); fill(3, 118, 69, 119, SA);
      SOL = new Uint8Array(MW * MH); RF = new Uint8Array(MW * MH); BLD = []; PALMS = []; LIGHTS = []; PHONES = []; FLAM = []; PICK = []; LOTS = []; SPRAY = [];
      const ROADS = []; VXM.forEach(c => ROADS.push({ o: 'v', c, a: 6, b: 117 })); HY.forEach(c => ROADS.push({ o: 'h', c, a: 6, b: 67 }));
      VXI.forEach(c => ROADS.push({ o: 'v', c, a: 16, b: 107 })); HY.filter(c => c >= 16 && c <= 106).forEach(c => ROADS.push({ o: 'h', c, a: 90, b: 111 }));
      [26, 66, 96].forEach(c => ROADS.push({ o: 'h', c, a: 66, b: 91 })); ROADS.push({ o: 'h', c: 46, a: 66, b: 84 }, { o: 'v', c: 78, a: 40, b: 47 }, { o: 'v', c: 77, a: 86, b: 97 });
      const land = t => t === GR || t === DK || t === SA || t === MR || t === PZ || t === PK;
      for (const r of ROADS) for (let k = r.a - 1; k <= r.b + 2; k++) for (const o of [-1, 2]) { const x = r.o === 'v' ? r.c + o : k, y = r.o === 'v' ? k : r.c + o; if (land(A(x, y))) S(x, y, SW); }
      for (const r of ROADS) for (let k = r.a; k <= r.b + 1; k++) for (const o of [0, 1]) { const x = r.o === 'v' ? r.c + o : k, y = r.o === 'v' ? k : r.c + o, t = A(x, y); S(x, y, t === WA || t === OC || t === BRG ? BRG : RD); RF[y * MW + x] |= r.o === 'v' ? 1 : 2; }
      const solid = (x, y, w, h) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) SOL[yy * MW + xx] = 1; };
      const bld = (x, y, w, h, H, kind, col, wall, extra) => { const b = Object.assign({ x, y, w, h, H, kind, col, wall: wall || shade(col, -0.25), wall2: shade(wall || shade(col, -0.25), -0.15) }, extra || {}); BLD.push(b); solid(x, y, w, h); for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) M[yy * MW + xx] = LT; return b; };
      const palm = (x, y) => PALMS.push({ x: x * T + 4 + R() * 8, y: y * T + 4 + R() * 8, h: 10 + R() * 8, r: R() * TAU });
      const blk = (x0, y0, kind) => {
        const w = 6, h = 6;
        if (kind === 'park') { fill(x0, y0, x0 + 5, y0 + 5, PK); for (let k = 0; k < 6; k++) palm(x0 + ((R() * 6) | 0), y0 + ((R() * 6) | 0)); fill(x0 + 2, y0, x0 + 3, y0 + 5, PZ); return; }
        if (kind === 'lot') { fill(x0, y0, x0 + 5, y0 + 5, LT); LOTS.push({ x: x0, y: y0 }); return; }
        fill(x0, y0, x0 + 5, y0 + 5, PZ);
        if (kind === 'tower') { const n = R() < 0.4 ? 2 : 1; if (n === 1) { const s = 4 + ((R() * 2) | 0); bld(x0 + ((6 - s) >> 1), y0 + ((6 - s) >> 1), s, s, 44 + R() * 70, 'tower', pick(['#7fa8c8', '#5f8fb0', '#9ab8c8', '#6fb0b8', '#8a98b8']), null, { pad: R() < 0.3 }); } else { bld(x0, y0, 6, 2, 30 + R() * 30, 'tower', pick(['#9ab8c8', '#7fa8c8']), null, {}); bld(x0 + 1, y0 + 3, 4, 3, 50 + R() * 50, 'tower', pick(['#5f8fb0', '#6fb0b8']), null, { pad: R() < 0.4 }); } palm(x0, y0 + 5); palm(x0 + 5, y0); return; }
        if (kind === 'deco') { let x = x0; while (x < x0 + 6) { const bw = Math.min(x0 + 6 - x, 2 + ((R() * 2) | 0)); const c = pick(PASTEL); bld(x, y0 + 1, bw, 4, 10 + R() * 12, 'deco', c, shade(c, -0.12), { neon: pick(NEON), pool: R() < 0.3 && bw >= 2 }); x += bw; } return; }
        if (kind === 'ware') { const c = pick(['#b8b0a0', '#a8a098', '#c0b8a8']); if (R() < 0.5) bld(x0, y0, 6, 6, 8 + R() * 5, 'ware', c, pick(['#ff5a7a', '#3fc8ff', '#ffd23f', '#8a5aff', '#3fe08a', '#ff8a3f'])); else { bld(x0, y0, 6, 3, 9, 'ware', c, pick(['#ff5a7a', '#3fc8ff', '#ffd23f'])); bld(x0, y0 + 4, 4, 2, 7, 'ware', c, pick(['#8a5aff', '#3fe08a', '#ff8a3f'])); } return; }
        if (kind === 'house') { fill(x0, y0, x0 + 5, y0 + 5, GR); for (const [hx, hy] of [[0, 0], [3, 0], [0, 3], [3, 3]]) { if (R() < 0.15) { palm(x0 + hx + 1, y0 + hy + 1); continue; } bld(x0 + hx, y0 + hy, 2 + (R() < 0.4 ? 1 : 0), 2, 5 + R() * 3, 'house', pick(['#c8684a', '#d88a5a', '#e8c8a0', '#a8d8c8', '#f0b0a0', '#d0a0d0']), pick(['#f0e0c8', '#ffd8b0', '#d8f0e0', '#fff0d0'])); } palm(x0 + 2, y0 + 2); return; }
        if (kind === 'port') { for (let yy = 0; yy < 6; yy += 2) for (let xx = 0; xx < 6; xx += 3) if (R() < 0.75) bld(x0 + xx, y0 + yy, 2 + (R() < 0.5 ? 1 : 0), 1, 4 + ((R() * 3) | 0) * 3, 'box', pick(['#c83838', '#3878c8', '#38a858', '#e8a828', '#e86828', '#787878']), null); return; }
        if (kind === 'mansion') { fill(x0, y0, x0 + 5, y0 + 5, GR); bld(x0 + 1, y0 + 1, 4, 3, 8, 'mansion', '#f4f0e8', '#e0dcd0', { pool: true }); palm(x0, y0 + 5); palm(x0 + 5, y0 + 5); return; }
      };
      // mainland
      for (let i = 0; i < VXM.length - 1; i++) for (let j = 0; j < HY.length - 1; j++) {
        const x0 = VXM[i] + 3, y0 = HY[j] + 3, d = district(x0, y0); let k;
        if (d === 'WYNWOOD' || d === 'EDGEWATER') k = R() < 0.12 ? 'lot' : d === 'EDGEWATER' && R() < 0.5 ? 'tower' : 'ware';
        else if (d === 'DOWNTOWN' || d === 'BRICKELL') k = R() < 0.1 ? 'park' : R() < 0.08 ? 'lot' : 'tower';
        else if (d === 'COCONUT GROVE') k = R() < 0.25 ? 'park' : 'house';
        else k = R() < 0.1 ? 'park' : R() < 0.08 ? 'lot' : 'house';
        blk(x0, y0, k);
      }
      // island
      for (let i = 0; i < VXI.length - 1; i++) for (let j = 0; j < HY.length - 1; j++) { const y0 = HY[j] + 3; if (HY[j] < 16 || HY[j + 1] > 106) continue; const x0 = VXI[i] + 3; blk(x0, y0, i === 1 ? (R() < 0.1 ? 'park' : 'deco') : (R() < 0.15 ? 'lot' : R() < 0.5 ? 'deco' : 'tower')); }
      fill(113, 10, 113, 113, PK); for (let y = 12; y < 112; y += 3) if (A(113, y) === PK) palm(113, y); for (let y = 11; y < 113; y += 9) PALMS.push({ x: 116 * T + 8, y: y * T + 8, h: 4, r: 0, um: pick(['#ff5a7a', '#3fc8ff', '#ffd23f', '#3fe08a']) });
      for (let y = 10; y < 114; y++) { if (A(87, y) === GR) S(87, y, PZ); if (A(88, y) === GR) S(88, y, PZ); } for (let y = 12; y < 112; y += 4) palm(87, y);
      for (let y = 2; y < 118; y++) { if (A(69, y) === GR) S(69, y, PZ); } for (let y = 4; y < 116; y += 5) if (A(69, y) === PZ) palm(69, y);
      fill(89, 10, 112, 15, PK); fill(89, 108, 112, 113, PK); for (let k = 0; k < 14; k++) palm(89 + ((R() * 23) | 0), R() < 0.5 ? 11 + ((R() * 4) | 0) : 109 + ((R() * 4) | 0));
      // port + star island
      blk(73, 38, 'port'); blk(80, 38, 'port'); fill(73, 49, 85, 50, DK); blk(79, 41, 'port');
      for (let y = 36; y <= 52; y++) for (let x = 72; x <= 86; x++) if (A(x, y) === GR) S(x, y, DK);
      blk(74, 84, 'mansion'); PALMS.push({ x: 81 * T, y: 90 * T, h: 14, r: 1 });
      // special buildings (replace whatever stood there)
      const special = (x0, y0, kind, col, H, label) => { for (let i = BLD.length - 1; i >= 0; i--) { const b = BLD[i]; if (b.x >= x0 && b.x < x0 + 6 && b.y >= y0 && b.y < y0 + 6) { for (let yy = b.y; yy < b.y + b.h; yy++) for (let xx = b.x; xx < b.x + b.w; xx++) SOL[yy * MW + xx] = 0; BLD.splice(i, 1); } } fill(x0, y0, x0 + 5, y0 + 5, PZ); return bld(x0, y0, 6, 4, H, kind, col, null, { label }); };
      COPS0 = special(49, 49, 'police', '#e8ecf4', 18, 'POLICE'); HOSP = special(19, 59, 'hospital', '#f4f4f4', 22, '+');
      for (const [x0, y0] of [[29, 19], [93, 79]]) { const b = special(x0, y0, 'spray', '#ffd23f', 7, 'REPAINT'); fill(x0, y0 + 4, x0 + 5, y0 + 5, LT); SPRAY.push({ x: (x0 + 3) * T, y: (y0 + 5) * T, b }); }
      { for (let i = BLD.length - 1; i >= 0; i--) { const b = BLD[i]; if (b.x >= 80 && b.x < 86 && b.y >= 38 && b.y < 44) { for (let yy = b.y; yy < b.y + b.h; yy++) for (let xx = b.x; xx < b.x + b.w; xx++) SOL[yy * MW + xx] = 0; BLD.splice(i, 1); } } fill(80, 38, 85, 43, DK); bld(81, 38, 4, 3, 10, 'garage', '#8a8a92', null, { label: 'GARAGE' }); GARAGE = { x: 83 * T, y: 42 * T + 8 }; }
      for (let y = 36; y <= 52; y++) for (let x = 72; x <= 86; x++) if (A(x, y) === LT && !SOL[y * MW + x]) S(x, y, DK);
      // lights along sidewalks, payphones, pickups, flamingos
      for (const r of ROADS) for (let k = r.a + 2; k <= r.b; k += 5) { const x = r.o === 'v' ? r.c - 1 : k, y = r.o === 'v' ? k : r.c - 1; if (A(x, y) === SW) LIGHTS.push({ x: x * T + 8, y: y * T + 8 }); const x2 = r.o === 'v' ? r.c + 2 : k, y2 = r.o === 'v' ? k : r.c + 2; if (A(x2, y2) === SW && (k / 5) % 2) LIGHTS.push({ x: x2 * T + 8, y: y2 * T + 8 }); }
      [[17, 12], [45, 32], [35, 72], [55, 101], [101, 42], [111, 89], [83, 46], [9, 92]].forEach(([x, y]) => { let tx = x, ty = y; for (let k = 0; k < 20 && A(tx, ty) !== SW; k++) tx++; PHONES.push({ x: tx * T + 8, y: ty * T + 8 }); });
      const kinds = ['pistol', 'smg', 'shotgun', 'rocket', 'heart', 'armor'];
      [[12, 30], [40, 14], [62, 40], [30, 52], [58, 80], [12, 100], [42, 112], [96, 22], [106, 62], [117, 40], [117, 98], [80, 88], [84, 48], [94, 104]].forEach(([x, y], i) => { let tx = x, ty = y; for (let k = 0; k < 30 && (SOL[ty * MW + tx] || A(tx, ty) === WA || A(tx, ty) === OC || A(tx, ty) === RD || A(tx, ty) === BRG); k++) ty++; PICK.push({ x: tx * T + 8, y: ty * T + 8, k: kinds[i % kinds.length], t: 0 }); });
      [[118, 20], [113, 70], [78, 86], [3, 60], [33, 120], [85, 49], [69, 30], [88, 100], [12, 8], [100, 112]].forEach(([x, y]) => { let tx = x, ty = y; for (let k = 0; k < 30 && (SOL[ty * MW + tx] || A(tx, ty) === WA || A(tx, ty) === OC); k++) tx--; FLAM.push({ x: tx * T + 8, y: ty * T + 8 }); });
      for (let i = 0; i < MW * MH; i++) { const t = M[i]; if (t === WA || t === OC) SOL[i] = 2; }
      START = { x: 112 * T + 8, y: 70 * T + 8 };
      // lane graph
      NODES = []; EDGES = []; const key = new Map(), node = (x, y) => { const k = x + ',' + y; if (!key.has(k)) { key.set(k, NODES.length); NODES.push({ x, y, out: [] }); } return key.get(k); };
      const V = ROADS.filter(r => r.o === 'v'), H = ROADS.filter(r => r.o === 'h');
      for (const r of ROADS) {
        const pts = [];
        for (const q of (r.o === 'v' ? H : V)) if (q.c >= r.a && q.c <= r.b && r.c >= q.a && r.c <= q.b) pts.push(q.c);
        if (!pts.includes(r.a)) pts.push(r.o === 'v' ? r.a - 0.5 : r.a - 0.5); if (!pts.includes(r.b)) pts.push(r.b + 0.5); pts.sort((a, b) => a - b);
        const ids = [...new Set(pts)].filter(p => p >= r.a - 0.5 && p <= r.b + 0.5).map(p => r.o === 'v' ? node((r.c + 1) * T, (p + 1) * T) : node((p + 1) * T, (r.c + 1) * T));
        for (let i = 0; i < ids.length - 1; i++) for (const [a, b] of [[ids[i], ids[i + 1]], [ids[i + 1], ids[i]]]) { const A0 = NODES[a], B0 = NODES[b], L = Math.hypot(B0.x - A0.x, B0.y - A0.y); if (L < 1) continue; EDGES.push({ a, b, dx: (B0.x - A0.x) / L, dy: (B0.y - A0.y) / L, L }); A0.out.push(EDGES.length - 1); }
      }
      MAP = M;
    }
    function shade(hex, k) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; if (k < 0) { r *= 1 + k; g *= 1 + k; b *= 1 + k; } else { r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; } return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
    /* ---------- tiles ---------- */
    let ATL = null;
    function atlas() {
      if (ATL) return ATL; const [o, c] = cv(16 * 16, 16), R = mulberry(31); const P = (i, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(i * 16 + x, y, w, h); };
      const speck = (i, base, cols, n) => { P(i, 0, 0, 16, 16, base); for (let k = 0; k < n; k++) P(i, (R() * 16) | 0, (R() * 16) | 0, 1, 1, cols[k % cols.length]); };
      for (let f = 0; f < 2; f++) { P(f, 0, 0, 16, 16, '#2f8fc8'); [[2, 3], [10, 5], [5, 10], [12, 13]].forEach(([x, y]) => P(f, (x + f * 3) % 14, y, 3, 1, '#5fb8e8')); }
      for (let f = 0; f < 2; f++) { P(2 + f, 0, 0, 16, 16, '#1f6fb0'); [[1, 4], [9, 2], [4, 11], [11, 9]].forEach(([x, y]) => P(2 + f, (x + f * 4) % 13, y, 4, 1, '#4f98d8')); }
      speck(4, '#f2dca0', ['#e0c888', '#fff2c8'], 14);
      speck(5, '#6cb850', ['#58a040', '#84cc64'], 18);
      P(6, 0, 0, 16, 16, '#c8c4bc'); P(6, 0, 0, 16, 1, '#b0aca4'); P(6, 0, 0, 1, 16, '#b0aca4'); P(6, 8, 0, 1, 16, '#bab6ae'); P(6, 0, 8, 16, 1, '#bab6ae');
      speck(7, '#4a4a52', ['#424248', '#55555e'], 22);
      speck(8, '#5aa848', ['#4a9038', '#70c058'], 14);
      P(9, 0, 0, 16, 16, '#e8d8c0'); for (let y = 0; y < 16; y += 4) for (let x = (y / 4) % 2 ? 2 : 0; x < 16; x += 4) P(9, x, y, 3, 3, '#f0e4d0');
      speck(10, '#3c3c44', ['#34343a', '#46464e'], 18); P(10, 0, 7, 16, 1, '#e8e8e0');
      P(11, 0, 0, 16, 16, '#6a6058'); for (let y = 1; y < 16; y += 3) P(11, 0, y, 16, 1, '#58504a'); P(11, 0, 0, 16, 1, '#9a9088'); P(11, 0, 15, 16, 1, '#3a342e');
      speck(12, '#9a9a98', ['#8a8a88', '#aaaaa8'], 16);
      speck(13, '#6a8a48', ['#5a7a38', '#7a9a50', '#4a7a8a'], 22);
      ATL = o; return o;
    }
    /* ---------- sprites ---------- */
    const CARS = {
      sedan: { n: 'SEDAN', len: 24, w: 12, top: 1, max: 190, acc: 260, grip: 7, turn: 2.6, hp: 100, cols: ['#d84848', '#4878d8', '#e8e8e8', '#383840', '#58a858', '#c8a048'] },
      taxi: { n: 'TAXI', len: 24, w: 12, top: 1, max: 185, acc: 250, grip: 7, turn: 2.6, hp: 100, cols: ['#f8c828'] },
      cop: { n: 'POLICE CRUISER', len: 25, w: 12, top: 1, max: 225, acc: 320, grip: 8, turn: 2.8, hp: 140, cols: ['#f4f4f8'] },
      sports: { n: 'SPORTS CAR', len: 23, w: 12, top: 0, max: 265, acc: 380, grip: 8.5, turn: 3.0, hp: 80, cols: ['#ff4fa0', '#2fe0d8', '#ffffff', '#ff7a2f', '#b36bff'] },
      van: { n: 'VAN', len: 28, w: 13, top: 2, max: 155, acc: 190, grip: 6, turn: 2.1, hp: 150, cols: ['#e8e8e8', '#88a8c8', '#c8b888'] },
      ice: { n: 'ICE CREAM TRUCK', len: 27, w: 13, top: 3, max: 140, acc: 170, grip: 6, turn: 2.0, hp: 140, cols: ['#ffd0e8'] },
      pickup: { n: 'PICKUP', len: 25, w: 12, top: 4, max: 185, acc: 260, grip: 6.5, turn: 2.4, hp: 130, cols: ['#a84838', '#385878', '#787050', '#e8e0d0'] },
    };
    const SPR = new Map();
    function carSprite(type, col) {
      const k = type + col; if (SPR.has(k)) return SPR.get(k); const D = CARS[type], W = D.w, L = D.len, [o, c] = cv(W + 2, L + 2), p = (x, y, w, h, cc) => { c.fillStyle = cc; c.fillRect(x + 1, y + 1, w, h); };
      const dk = shade(col, -0.3), lt = shade(col, 0.3);
      p(1, 0, W - 2, L, col); p(0, 2, W, L - 4, col); p(1, 1, W - 2, 1, lt); p(0, 3, 1, L - 6, dk); p(W - 1, 3, 1, L - 6, dk);
      p(2, 1, 2, 1, '#fff8c0'); p(W - 4, 1, 2, 1, '#fff8c0'); p(2, L - 1, 2, 1, '#e02020'); p(W - 4, L - 1, 2, 1, '#e02020');
      if (D.top === 0) { p(2, 7, W - 4, 2, '#4a6a90'); p(2, 9, W - 4, 8, '#3a2a20'); p(3, 10, 2, 3, '#c8a878'); p(W - 5, 10, 2, 3, '#c8a878'); p(2, 18, W - 4, 1, dk); p(1, L - 3, W - 2, 1, dk); }
      else if (D.top === 2 || D.top === 3) { p(2, 3, W - 4, 3, '#304868'); p(3, 3, 2, 1, '#7898c0'); p(1, 7, W - 2, L - 9, lt); p(1, 7, W - 2, 1, dk); if (D.top === 3) { p(3, 11, W - 6, 6, '#8fe3c8'); p(W / 2 - 1, 8, 2, 3, '#e8b878'); p(W / 2 - 2, 7, 4, 2, '#fff0f8'); p(2, L - 6, W - 4, 2, '#ff9ec8'); } }
      else if (D.top === 4) { p(2, 5, W - 4, 3, '#304868'); p(2, 8, W - 4, 4, lt); p(2, 13, W - 4, L - 15, dk); for (let y = 14; y < L - 2; y += 3) p(2, y, W - 4, 1, shade(col, -0.45)); }
      else { p(2, 5, W - 4, 4, '#304868'); p(3, 5, 2, 2, '#7898c0'); p(2, 9, W - 4, 7, lt); p(2, 16, W - 4, 3, '#304868'); p(1, 8, W - 2, 1, dk); }
      if (type === 'taxi') { p(W / 2 - 2, 11, 4, 2, '#ffffff'); p(W / 2 - 2, 12, 4, 1, '#202020'); for (let y = 3; y < L - 2; y += 2) { p(0, y, 1, 1, '#202020'); p(W - 1, y, 1, 1, '#202020'); } }
      if (type === 'cop') { p(1, 0, W - 2, 4, '#202028'); p(1, L - 4, W - 2, 4, '#202028'); p(2, 18, W - 4, 2, '#202028'); }
      const so = document.createElement('canvas'); so.width = o.width; so.height = o.height; const sc = so.getContext('2d'); sc.drawImage(o, 0, 0); sc.globalCompositeOperation = 'source-in'; sc.fillStyle = '#1a1a1e'; sc.fillRect(0, 0, so.width, so.height);
      const out = { o, burnt: so }; SPR.set(k, out); return out;
    }
    const PEDP = [['#e85a7a', '#5a3a28', '#f0c8a0'], ['#4aa8e8', '#202020', '#c89070'], ['#ffd23f', '#a05030', '#f0c8a0'], ['#ffffff', '#f0d080', '#f0d0b0'], ['#3fc88a', '#202020', '#8a5a3a'], ['#b36bff', '#3a2010', '#d8a880'], ['#ff8a3f', '#101010', '#6a4028'], ['#e8e0c8', '#808080', '#f0c8a0']];
    const PSPR = new Map();
    function pedSprite(shirt, hair, skin, f, cop) {
      const k = shirt + hair + f + (cop ? 1 : 0); if (PSPR.has(k)) return PSPR.get(k); const [o, c] = cv(10, 10), p = (x, y, w, h, cc) => { c.fillStyle = cc; c.fillRect(x, y, w, h); };
      const leg = f === 1 ? -2 : f === 2 ? 2 : 0; p(6 + leg, 3, 2, 1, '#2a2a34'); p(6 - leg, 6, 2, 1, '#2a2a34');
      p(2, 2, 5, 6, shirt); p(3, 1, 3, 8, shirt); p(4 + (f ? 1 : 0), 0, 2, 2, skin); p(4 - (f ? 1 : 0), 8, 2, 2, skin);
      p(3, 3, 4, 4, hair); p(6, 4, 1, 2, skin); if (cop) { p(3, 3, 4, 4, '#2a3a8a'); p(6, 3, 2, 4, '#1a2a6a'); }
      if (!cop && shirt === '#e85a7a') { p(3, 2, 1, 1, '#ffd23f'); p(5, 7, 1, 1, '#3fe08a'); p(2, 5, 1, 1, '#ffffff'); }
      PSPR.set(k, o); return o;
    }
    let GLOW = null;
    function glow(col) { GLOW = GLOW || new Map(); if (GLOW.has(col)) return GLOW.get(col); const [o, c] = cv(64, 64), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); GLOW.set(col, o); return o; }
    /* ---------- world state ---------- */
    const WEP = [
      { n: 'FISTS', rof: 2.6, dmg: 34, melee: 1 },
      { n: 'PISTOL', rof: 3, dmg: 26, sp: 440, spr: 0.04, pel: 1, add: 24, snd: 700 },
      { n: 'SMG', rof: 10, dmg: 12, sp: 440, spr: 0.1, pel: 1, add: 90, snd: 950 },
      { n: 'SHOTGUN', rof: 1.1, dmg: 14, sp: 380, spr: 0.28, pel: 6, add: 12, snd: 230 },
      { n: 'ROCKETS', rof: 0.7, dmg: 0, sp: 250, spr: 0, pel: 1, add: 4, rocket: 1, snd: 160 },
    ];
    const PK2W = { pistol: 1, smg: 2, shotgun: 3, rocket: 4 };
    let P = null, CARS_ = [], PEDS = [], BUL = [], FX = [], SKID = [], HELI = null, heat = 0, loseT = 0, M = null, ring = 0, ringT = 0, pager = null, dist0 = '', distT = 0, tod = 0.4, spawnT = 0, nid = 1, over = null, msgCar = null, mshow = 0, sprayCD = 0, flash = 0, shake = 0, attract = true;
    const solidPx = (x, y) => { const tx = Math.floor(x / T), ty = Math.floor(y / T); if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return 2; return SOL[ty * MW + tx]; };
    const walkT = t => t === SW || t === PZ || t === PK || t === SA || t === LT || t === DK || t === GR || t === MR;
    const stars = () => heat >= 250 ? 5 : heat >= 160 ? 4 : heat >= 90 ? 3 : heat >= 40 ? 2 : heat >= 1 ? 1 : 0;
    const HT = [0, 1, 40, 90, 160, 250];
    const angD = (a, b) => { let d = a - b; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; };
    function los(x0, y0, x1, y1) { const dx = x1 - x0, dy = y1 - y0, n = Math.ceil(Math.hypot(dx, dy) / 8); for (let i = 1; i < n; i++) if (solidPx(x0 + dx * i / n, y0 + dy * i / n) === 1) return false; return true; }
    function newPlayer(x, y) { P = { x, y, a: -Math.PI / 2, car: null, hp: 100, ar: 0, w: 0, ammo: [Infinity, 0, 0, 0, 0], cd: 0, anim: 0, mv: 0, ko: 0, punch: 0 }; }
    function mkCar(type, x, y, h, col, drv) { const D = CARS[type]; const c = { id: nid++, type, col: col || pick(D.cols), x, y, h, vx: 0, vy: 0, hp: D.hp, max: D.hp, drv: drv || null, e: -1, nx: -1, burn: 0, dead: false, stuck: 0, honk: 0, sir: 0, want: 70 + Math.random() * 35, path: null, pT: 0, rev: 0, dep: false, mt: false }; CARS_.push(c); return c; }
    function mkPed(x, y, kind) { const pal = pick(PEDP); const p = { id: nid++, x, y, a: Math.random() * TAU, vx: 0, vy: 0, kind: kind || 'ped', pal, hp: kind === 'cop' ? 70 : 40, down: 0, flee: 0, fx: 0, fy: 0, d: (Math.random() * 4) | 0, sp: 18 + Math.random() * 10, anim: Math.random() * 3, cd: 1, arrest: 0 }; PEDS.push(p); return p; }
    const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    function crime(n, x, y) { const seen = CARS_.some(c => c.drv === 'cop' && Math.hypot(c.x - x, c.y - y) < 300) || PEDS.some(p => p.kind === 'cop' && !p.down && Math.hypot(p.x - x, p.y - y) < 300); heat = Math.min(320, heat + (seen ? n : Math.min(n * 0.5, Math.max(0, 1.5 - heat)))); if (seen) loseT = 0; }
    function say(s, t) { pager = { s: String(s).toUpperCase(), t: 0, life: t || 6 }; sfx(1800, 0.05, 0.03, 'square'); setTimeout(() => sfx(1800, 0.05, 0.03, 'square'), 120); }
    function money(n) { SV.money = Math.max(0, Math.round(SV.money + n)); SV.best = Math.max(SV.best, SV.money); save(); }
    /* ---------- car physics ---------- */
    function carPts(c) { const D = CARS[c.type], fx = Math.cos(c.h), fy = Math.sin(c.h), L = D.len / 2 - 1, W = D.w / 2 - 1; return [[c.x + fx * L + -fy * W, c.y + fy * L + fx * W], [c.x + fx * L - -fy * W, c.y + fy * L - fx * W], [c.x - fx * L + -fy * W, c.y - fy * L + fx * W], [c.x - fx * L - -fy * W, c.y - fy * L - fx * W], [c.x + fx * L, c.y + fy * L]]; }
    const carHit = c => carPts(c).some(p => solidPx(p[0], p[1]));
    function carStep(c, thr, steer, hb, dt) {
      const D = CARS[c.type]; if (c.dead) { thr = 0; steer = 0; }
      const fx = Math.cos(c.h), fy = Math.sin(c.h); let fs = c.vx * fx + c.vy * fy, ls = -c.vx * fy + c.vy * fx;
      if (thr > 0) { if (fs < D.max) fs += D.acc * thr * dt * (fs < 0 ? 2 : 1); } else if (thr < 0) { if (fs > 8) fs -= 560 * -thr * dt; else fs = Math.max(-D.max * 0.35, fs + D.acc * 0.7 * thr * dt); }
      fs -= fs * 0.3 * dt; if (!thr) { const r = 55 * dt; fs = Math.abs(fs) < r ? 0 : fs - Math.sign(fs) * r; }
      if (hb) fs -= Math.sign(fs) * Math.min(Math.abs(fs), 120 * dt);
      ls -= ls * Math.min(1, (hb ? 1.1 : D.grip) * dt);
      const sp = Math.abs(fs), k = Math.min(1, sp / 55) * (1 - Math.min(0.4, sp / D.max * 0.32)), oh = c.h;
      c.h += steer * D.turn * k * (fs < 0 ? -1 : 1) * dt * (hb ? 1.4 : 1); if (carHit(c)) c.h = oh;
      c.vx = fx * fs - fy * ls; c.vy = fy * fs + fx * ls;
      if ((Math.abs(ls) > 55 || (hb && sp > 70)) && Math.random() < 0.7) { const b = carPts(c); SKID.push({ x0: b[2][0], y0: b[2][1], x1: b[2][0] - c.vx * dt * 1.5, y1: b[2][1] - c.vy * dt * 1.5, t: 0 }, { x0: b[3][0], y0: b[3][1], x1: b[3][0] - c.vx * dt * 1.5, y1: b[3][1] - c.vy * dt * 1.5, t: 0 }); if (c.drv === 'player' && Math.random() < 0.08) sfx(180 + Math.random() * 60, 0.06, 0.012, 'sawtooth'); }
      let imp = 0; c.x += c.vx * dt; if (carHit(c)) { c.x -= c.vx * dt; imp = Math.max(imp, Math.abs(c.vx)); c.vx = -c.vx * 0.3; }
      c.y += c.vy * dt; if (carHit(c)) { c.y -= c.vy * dt; imp = Math.max(imp, Math.abs(c.vy)); c.vy = -c.vy * 0.3; }
      if (imp > 70) { hurtCar(c, (imp - 70) * 0.22, c.drv === 'player' ? 'p' : null); if (c.drv === 'player') { shake = Math.min(1, imp / 260); sfx(90, 0.12, Math.min(0.08, imp / 3000), 'square'); } }
      return imp;
    }
    function hurtCar(c, d, by) {
      if (c.dead || d <= 0) return; c.hp -= d; if (by === 'p' && c.drv === 'cop') crime(d * 0.6, c.x, c.y); if (by === 'p' && c.mt && M && M.k === 'wreck') {}
      if (c.hp <= 0 && !c.burn) { c.burn = 2.6; c.hp = 0; if (c.drv === 'ai' || c.drv === 'cop') { const pd = mkPed(c.x - Math.sin(c.h) * 10, c.y + Math.cos(c.h) * 10, c.drv === 'cop' ? 'cop' : 'ped'); pd.flee = 6; pd.fx = c.x; pd.fy = c.y; c.drv = null; } }
    }
    function boom(x, y, r, src) {
      FX.push({ k: 'boom', x, y, r, t: 0 }); for (let i = 0; i < 24; i++) { const a = Math.random() * TAU, v = 40 + Math.random() * 160; FX.push({ k: 'p', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 0.4 + Math.random() * 0.6, c: pick(['#ffd060', '#ff8030', '#fff4c0', '#505058']) }); }
      if (P && Math.hypot(P.x - x, P.y - y) < 400) { shake = Math.max(shake, 0.8); sfx(70, 0.5, 0.09, 'sawtooth'); sfx(45, 0.6, 0.07, 'square'); buzz(40); }
      for (const c of CARS_) { const d = Math.hypot(c.x - x, c.y - y); if (d < r && !c.dead) { hurtCar(c, 140 * (1 - d / r), src); const k = (1 - d / r) * 220 / (d || 1); c.vx += (c.x - x) * k; c.vy += (c.y - y) * k; } }
      for (const p of PEDS) { const d = Math.hypot(p.x - x, p.y - y); if (d < r) knock(p, 999, x, y, src); }
      if (P && !P.car && !P.ko) { const d = Math.hypot(P.x - x, P.y - y); if (d < r) hurtP(70 * (1 - d / r)); }
      if (src === 'p') crime(25, x, y);
    }
    function knock(p, dmg, fx, fy, by) {
      if (p.down > 0) { p.down = Math.max(p.down, 4); return; } p.hp -= dmg; const a = Math.atan2(p.y - fy, p.x - fx); p.vx = Math.cos(a) * 90; p.vy = Math.sin(a) * 90;
      if (p.hp <= 0) { p.down = 9; p.hp = p.kind === 'cop' ? 70 : 40; if (by === 'p') { crime(p.kind === 'cop' ? 45 : 10, p.x, p.y); money(p.kind === 'cop' ? 0 : 10); } sfx(200, 0.12, 0.05, 'square'); }
      else { p.flee = 5; p.fx = fx; p.fy = fy; if (by === 'p') crime(p.kind === 'cop' ? 20 : 4, p.x, p.y); }
    }
    function hurtP(d) { if (!P || P.ko) return; if (P.ar > 0) { const a = Math.min(P.ar, d * 0.6); P.ar -= a; d -= a; } P.hp -= d; flash = Math.max(flash, 0.35); buzz(20); if (P.hp <= 0) ko('KNOCKED OUT'); }
    function ko(why) {
      if (!P || P.ko) return; P.ko = 3.2; P.why = why; if (P.car) { P.car.drv = null; P.car = null; } sfx(110, 0.6, 0.08, 'sawtooth');
      if (M) endMission(false, why === 'ARRESTED' ? 'YOU GOT ARRESTED.' : 'YOU GOT KNOCKED OUT.');
    }
    function respawn() {
      const arrested = P.why === 'ARRESTED', b = arrested ? COPS0 : HOSP, fine = arrested ? Math.max(100, Math.round(SV.money * 0.1)) : Math.min(SV.money, 200);
      money(-fine); newPlayer((b.x + b.w / 2) * T, (b.y + b.h) * T + 10); heat = 0; HELI = null;
      for (const c of CARS_) if (c.drv === 'cop') c.drv = 'ai'; PEDS = PEDS.filter(p => p.kind !== 'cop');
      say(arrested ? 'THE JUDGE TOOK $' + fine + ' AND YOUR GUNS. BEHAVE.' : 'THE HOSPITAL BILL WAS $' + fine + '. YOUR GUNS ARE GONE.', 5);
    }
    /* ---------- traffic ---------- */
    function laneAt(e, t) { const E = EDGES[e], A = NODES[E.a]; return [A.x - E.dy * 8 + E.dx * t, A.y + E.dx * 8 + E.dy * t]; }
    function nextEdge(e) { const E = EDGES[e], outs = NODES[E.b].out.filter(o => EDGES[o].b !== E.a); if (!outs.length) return NODES[E.b].out[0]; const st = outs.find(o => EDGES[o].dx === E.dx && EDGES[o].dy === E.dy); return st != null && Math.random() < 0.5 ? st : pick(outs); }
    function nearestEdge(x, y) { let best = -1, bd = 1e9, bt = 0; for (let i = 0; i < EDGES.length; i++) { const E = EDGES[i], A = NODES[E.a], lx = A.x - E.dy * 8, ly = A.y + E.dx * 8, t = clamp((x - lx) * E.dx + (y - ly) * E.dy, 0, E.L), px = lx + E.dx * t, py = ly + E.dy * t, d = (px - x) ** 2 + (py - y) ** 2; if (d < bd) { bd = d; best = i; bt = t; } } return [best, bt, Math.sqrt(bd)]; }
    function blocked(c, look) {
      const fx = Math.cos(c.h), fy = Math.sin(c.h), L = CARS[c.type].len / 2;
      const test = (x, y, r) => { const dx = x - c.x, dy = y - c.y, f = dx * fx + dy * fy, s = -dx * fy + dy * fx; return f > L - 2 && f < L + look && Math.abs(s) < 7 + r; };
      for (const o of CARS_) if (o !== c && Math.abs(o.x - c.x) < 60 && Math.abs(o.y - c.y) < 60 && test(o.x, o.y, 5)) return o;
      if (P && !P.ko) { const px = P.car ? P.car.x : P.x, py = P.car ? P.car.y : P.y; if (test(px, py, P.car ? 5 : 1)) return 'p'; }
      for (const p of PEDS) if (!p.down && Math.abs(p.x - c.x) < 40 && Math.abs(p.y - c.y) < 40 && test(p.x, p.y, 1)) return p;
      return null;
    }
    function aiDrive(c, dt) {
      if (c.e < 0 || c.lost) { const [e, t, d] = nearestEdge(c.x, c.y); c.e = e; c.nx = -1; c.lost = d > 40; }
      const E = EDGES[c.e], A = NODES[E.a], lx = A.x - E.dy * 8, ly = A.y + E.dx * 8, t = (c.x - lx) * E.dx + (c.y - ly) * E.dy;
      if (c.nx < 0 && t > E.L - 34) c.nx = nextEdge(c.e);
      if (t > E.L - 6 && c.nx >= 0) { c.e = c.nx; c.nx = -1; return aiDrive(c, 0) || undefined; }
      let tg; const la = 22 + Math.abs(c.vx * Math.cos(c.h) + c.vy * Math.sin(c.h)) * 0.12;
      if (t + la > E.L && c.nx >= 0) tg = laneAt(c.nx, t + la - E.L); else tg = laneAt(c.e, Math.max(0, t + la));
      const want = Math.atan2(tg[1] - c.y, tg[0] - c.x), steer = clamp(angD(want, c.h) * 2.4, -1, 1), fs = c.vx * Math.cos(c.h) + c.vy * Math.sin(c.h);
      let vmax = c.want; if (c.nx >= 0 && (EDGES[c.nx].dx * E.dx + EDGES[c.nx].dy * E.dy) < 0.5 && E.L - t < 46) vmax = 38;
      const bl = blocked(c, 26 + Math.max(0, fs) * 0.25);
      let thr = fs < vmax ? 1 : fs > vmax + 12 ? -0.4 : 0;
      if (bl) { thr = fs > 3 ? -1 : 0; c.stuck += dt; if (c.stuck > 2.5 && bl === 'p' && c.honk <= 0) { c.honk = 3; if (P && Math.hypot(P.x - c.x, P.y - c.y) < 220) { sfx(420, 0.18, 0.035, 'square'); sfx(330, 0.18, 0.03, 'square'); } } if (c.stuck > 7) { c.stuck = 0; c.lost = true; } } else c.stuck = 0;
      c.honk -= dt; carStep(c, thr, steer, false, dt);
      if (Math.hypot(tg[0] - c.x, tg[1] - c.y) > 70) c.lost = true;
    }
    function nearNode(x, y) { let b = 0, bd = 1e12; NODES.forEach((n, i) => { const d = (n.x - x) ** 2 + (n.y - y) ** 2; if (d < bd) { bd = d; b = i; } }); return b; }
    function nodePath(a, b) { const prev = new Int32Array(NODES.length).fill(-1), q = [a]; prev[a] = a; while (q.length) { const n = q.shift(); if (n === b) break; for (const e of NODES[n].out) { const m = EDGES[e].b; if (prev[m] < 0) { prev[m] = n; q.push(m); } } } if (prev[b] < 0) return null; const out = []; let n = b; while (n !== a) { out.push(n); n = prev[n]; } return out.reverse(); }
    function copDrive(c, dt) {
      const tx = P.car ? P.car.x + P.car.vx * 0.4 : P.x, ty = P.car ? P.car.y + P.car.vy * 0.4 : P.y, d = Math.hypot(tx - c.x, ty - c.y);
      let gx = tx, gy = ty;
      if (d > 60 && !(d < 230 && los(c.x, c.y, tx, ty))) { c.pT -= dt; if (c.pT <= 0 || !c.path || !c.path.length) { c.pT = 1.2; c.path = nodePath(nearNode(c.x, c.y), nearNode(tx, ty)); } if (c.path && c.path.length) { const n = NODES[c.path[0]]; gx = n.x; gy = n.y; if (Math.hypot(gx - c.x, gy - c.y) < 26) c.path.shift(); } }
      const fs = c.vx * Math.cos(c.h) + c.vy * Math.sin(c.h); let steer = clamp(angD(Math.atan2(gy - c.y, gx - c.x), c.h) * 2.6, -1, 1), thr = 1;
      if (c.rev > 0) { c.rev -= dt; thr = -1; steer = -steer; } else if (Math.abs(fs) < 12) { c.stuck += dt; if (c.stuck > 1.4) { c.stuck = 0; c.rev = 0.9; } } else c.stuck = 0;
      if (!P.car && d < 46) { thr = fs > 3 ? -1 : 0; if (!c.dep && Math.abs(fs) < 20) { c.dep = true; for (const s of [-1, 1]) { const p = mkPed(c.x - Math.sin(c.h) * 10 * s, c.y + Math.cos(c.h) * 10 * s, 'cop'); p.cop = c; } } }
      c.sir += dt; if (Math.floor(c.sir * 2.5) !== Math.floor((c.sir - dt) * 2.5) && P && d < 320) sfx(Math.floor(c.sir * 2.5) % 2 ? 980 : 760, 0.18, 0.012, 'triangle');
      carStep(c, thr, steer, false, dt);
    }
    /* ---------- people ---------- */
    function pedStep(p, dt) {
      p.anim += dt; if (p.down > 0) { p.down -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.9; p.vy *= 0.9; if (p.down <= 0) { p.flee = 4; p.fx = P ? P.x : p.x; p.fy = P ? P.y : p.y; } return; }
      let vx, vy, sp;
      if (p.kind === 'cop' && P && !P.ko) {
        const tx = P.car ? P.car.x : P.x, ty = P.car ? P.car.y : P.y, d = Math.hypot(tx - p.x, ty - p.y), s = stars(); p.a = Math.atan2(ty - p.y, tx - p.x);
        if (s === 0 && !P.car) { p.kind = 'ped'; p.cop = null; return; }
        p.cd -= dt; if (s >= (P.car ? 2 : 3) && d < 170 && p.cd <= 0 && los(p.x, p.y, tx, ty)) { p.cd = 0.9 + Math.random() * 0.5; shoot(p.x, p.y, p.a + (Math.random() - 0.5) * 0.2, 'c', WEP[1]); }
        if (!P.car && d < 9) { p.arrest += dt; if (p.arrest > 1.1) { ko('ARRESTED'); return; } } else p.arrest = Math.max(0, p.arrest - dt);
        sp = d > 12 ? 60 : 0; vx = Math.cos(p.a) * sp; vy = Math.sin(p.a) * sp;
        if (P.car && d > 200 && p.cop && !p.cop.dead && !p.cop.drv) { const cd = Math.hypot(p.cop.x - p.x, p.cop.y - p.y); if (cd < 14) { p.cop.drv = 'cop'; p.cop.dep = false; p.gone = 1; return; } p.a = Math.atan2(p.cop.y - p.y, p.cop.x - p.x); vx = Math.cos(p.a) * 60; vy = Math.sin(p.a) * 60; }
      } else if (p.flee > 0) { p.flee -= dt; const a = Math.atan2(p.y - p.fy, p.x - p.fx) + Math.sin(p.anim * 3) * 0.4; p.a = a; sp = 58; vx = Math.cos(a) * sp; vy = Math.sin(a) * sp; }
      else {
        const [dx, dy] = DIRS[p.d], ax = p.x + dx * 7, ay = p.y + dy * 7, tt = tAt(Math.floor(ax / T), Math.floor(ay / T));
        const crossing = p.cross > 0; if (crossing) p.cross -= dt;
        if ((!walkT(tt) && !(crossing && (tt === RD || tt === BRG))) || solidPx(ax, ay)) { const opts = [0, 1, 2, 3].filter(k => { const q = tAt(Math.floor((p.x + DIRS[k][0] * 9) / T), Math.floor((p.y + DIRS[k][1] * 9) / T)); return walkT(q) && !solidPx(p.x + DIRS[k][0] * 9, p.y + DIRS[k][1] * 9); }); const nr = opts.filter(k => k !== (p.d + 2) % 4); if (tt === RD && Math.random() < 0.004) p.cross = 1.6; else p.d = nr.length ? pick(nr) : opts.length ? opts[0] : (p.d + 2) % 4; }
        else if (Math.random() < dt * 0.08) p.d = (p.d + (Math.random() < 0.5 ? 1 : 3)) % 4;
        p.a = Math.atan2(DIRS[p.d][1], DIRS[p.d][0]); sp = p.sp; vx = DIRS[p.d][0] * sp; vy = DIRS[p.d][1] * sp;
      }
      const nx = p.x + vx * dt, ny = p.y + vy * dt; if (!solidPx(nx, p.y)) p.x = nx; else if (p.d != null) p.d = (p.d + 1) % 4; if (!solidPx(p.x, ny)) p.y = ny;
      p.mv = sp > 0;
    }
    function shoot(x, y, a, own, W) {
      for (let k = 0; k < (W.pel || 1); k++) { const aa = a + (Math.random() - 0.5) * 2 * (W.spr || 0); BUL.push({ x: x + Math.cos(aa) * 6, y: y + Math.sin(aa) * 6, vx: Math.cos(aa) * W.sp, vy: Math.sin(aa) * W.sp, life: W.rocket ? 2.2 : 0.55, dmg: W.dmg, own, rk: !!W.rocket }); }
      if (P && Math.hypot(P.x - x, P.y - y) < 300) sfx(W.snd || 600, 0.04, own === 'p' ? 0.04 : 0.022, W.rocket ? 'sawtooth' : 'square');
      for (const p of PEDS) if (p.kind === 'ped' && !p.down && Math.hypot(p.x - x, p.y - y) < 120) { p.flee = 5; p.fx = x; p.fy = y; }
      if (own === 'p') crime(W.rocket ? 6 : 1.5, x, y);
    }
    function stepBullets(dt) {
      for (const b of BUL) {
        b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.rk && Math.random() < 0.8) FX.push({ k: 'p', x: b.x, y: b.y, vx: (Math.random() - 0.5) * 20, vy: (Math.random() - 0.5) * 20, t: 0, life: 0.5, c: 'rgba(200,200,200,.7)' });
        let hit = b.life <= 0 || solidPx(b.x, b.y) === 1;
        if (!hit) for (const c of CARS_) { if (c.dead || Math.abs(c.x - b.x) > 16 || Math.abs(c.y - b.y) > 16 || (P && P.car === c && b.own === 'p')) continue; const dx = b.x - c.x, dy = b.y - c.y, f = dx * Math.cos(c.h) + dy * Math.sin(c.h), s = -dx * Math.sin(c.h) + dy * Math.cos(c.h); if (Math.abs(f) < CARS[c.type].len / 2 && Math.abs(s) < CARS[c.type].w / 2) { hit = true; if (!b.rk) { hurtCar(c, b.dmg * 0.4, b.own); if (b.own === 'p' && c.drv === 'ai') crime(1, c.x, c.y); FX.push({ k: 'p', x: b.x, y: b.y, vx: 0, vy: 0, t: 0, life: 0.15, c: '#fff4c0' }); } break; } }
        if (!hit) for (const p of PEDS) { if (p.down > 0 || (b.own === 'c' && p.kind === 'cop')) continue; if ((p.x - b.x) ** 2 + (p.y - b.y) ** 2 < 25) { hit = true; if (!b.rk) knock(p, b.dmg, b.x - b.vx * 0.05, b.y - b.vy * 0.05, b.own); break; } }
        if (!hit && P && !P.ko && b.own !== 'p') { const tx = P.car ? P.car.x : P.x, ty = P.car ? P.car.y : P.y; if ((tx - b.x) ** 2 + (ty - b.y) ** 2 < (P.car ? 100 : 25)) { hit = true; if (P.car) hurtCar(P.car, b.dmg * 0.5, 'c'); else hurtP(b.dmg * 0.55); } }
        if (!hit && HELI && b.own === 'p' && (HELI.x - b.x) ** 2 + (HELI.y - 20 - b.y) ** 2 < 200) { hit = true; HELI.hp -= b.rk ? 150 : b.dmg; if (HELI.hp <= 0) { boom(HELI.x, HELI.y, 50, 'p'); HELI = null; money(500); say('YOU DOWNED THE CHOPPER. +$500', 3); } }
        if (hit) { b.dead = true; if (b.rk) boom(b.x, b.y, 46, b.own); }
      }
      BUL = BUL.filter(b => !b.dead);
    }
    /* ---------- missions ---------- */
    const MT = ['deliver', 'steal', 'wreck', 'race', 'heat'];
    function farPoint(min, max) { for (let k = 0; k < 200; k++) { const n = NODES[(Math.random() * NODES.length) | 0], d = Math.hypot(n.x - P.x, n.y - P.y); if (d > min && d < max) { const nx = n.x + (Math.random() < 0.5 ? -24 : 24), ny = n.y + (Math.random() < 0.5 ? -24 : 24); if (!solidPx(nx, ny)) return { x: nx, y: ny }; return { x: n.x, y: n.y }; } } const n = NODES[0]; return { x: n.x, y: n.y }; }
    function spawnTraffic(type, col, min, max) { for (let k = 0; k < 300; k++) { const e = (Math.random() * EDGES.length) | 0, E = EDGES[e], t = 10 + Math.random() * Math.max(1, E.L - 20), [x, y] = laneAt(e, t), d = P ? Math.hypot(x - P.x, y - P.y) : 999; if (d < min || d > max) continue; if (CARS_.some(c => Math.abs(c.x - x) < 30 && Math.abs(c.y - y) < 30)) continue; const c = mkCar(type, x, y, Math.atan2(E.dy, E.dx), col, 'ai'); c.e = e; const v = 40; c.vx = E.dx * v; c.vy = E.dy * v; return c; } return null; }
    function startMission() {
      const k = MT[(SV.done + ((Math.random() * 3) | 0)) % MT.length], rew = Math.round((350 + MT.indexOf(k) * 120) * (1 + SV.done * 0.12) / 50) * 50;
      M = { k, rew, st: 0, t: null };
      if (k === 'deliver') { const tg = farPoint(700, 1300); M.tg = tg; M.t = Math.round(Math.hypot(tg.x - P.x, tg.y - P.y) / 120 + 25); const c = spawnTraffic('sports', null, 30, 140); say('GOT A PACKAGE FOR A FRIEND IN ' + district(Math.floor(tg.x / T), Math.floor(tg.y / T)) + '. YOU HAVE ' + M.t + ' SECONDS. DON\'T ASK WHAT\'S IN IT.' + (c ? ' A RIDE IS PARKED CLOSE BY.' : ''), 8); }
      else if (k === 'steal') { const ty = pick(['sports', 'ice', 'taxi', 'van', 'pickup']); M.car = spawnTraffic(ty, null, 220, 520); if (!M.car) { M = null; return; } M.car.mt = true; say('MY CLIENT WANTS A ' + CARS[ty].n + '. FIND ONE, BRING IT TO THE GARAGE AT THE PORT. NO DENTS.', 8); }
      else if (k === 'wreck') { M.car = spawnTraffic(pick(['sedan', 'pickup', 'van']), '#8a3ac8', 380, 760); if (!M.car) { M = null; return; } M.car.mt = true; M.car.want = 110; M.car.hp = M.car.max = CARS[M.car.type].hp * 1.5; M.t = 150; say('THE GUY IN THE PURPLE ' + CARS[M.car.type].n + ' OWES ME MONEY. MAKE SURE HE NEVER DRIVES AGAIN.', 8); }
      else if (k === 'race') { const cps = []; let n = nearNode(P.x, P.y), tot = 0, px = P.x, py = P.y; for (let i = 0; i < 5; i++) { for (let j = 0; j < 4 + ((Math.random() * 3) | 0); j++) { const o = NODES[n].out; n = EDGES[pick(o)].b; } const q = NODES[n]; tot += Math.hypot(q.x - px, q.y - py); px = q.x; py = q.y; cps.push({ x: q.x, y: q.y }); } M.cps = cps; M.t = Math.round(tot / 110 + 20); say('THINK YOU CAN DRIVE? HIT ALL FIVE FLAGS BEFORE THE CLOCK DOES. ' + M.t + ' SECONDS.', 7); }
      else { M.t = 200; say('I NEED THE COPS BUSY TONIGHT. GET THREE STARS ON YOU, THEN SHAKE THEM.', 8); }
      sfx(660, 0.1, 0.04, 'square');
    }
    function endMission(ok, why) {
      if (!M) return; if (M.car) M.car.mt = false;
      if (ok) { money(M.rew); SV.done++; save(); say('NICE WORK. $' + M.rew + ' IS ON ITS WAY.' + (SV.done % 5 === 0 ? ' THE WHOLE CITY KNOWS YOUR NAME NOW.' : ''), 5); JING('win'); }
      else { say((why || 'MISSION FAILED.') + ' DON\'T CALL ME FOR A WHILE.', 5); JING('over'); }
      M = null; ringT = 6; ring = -1;
    }
    function missionTick(dt) {
      if (!M) { if (ring < 0) { ringT -= dt; if (ringT <= 0) { ring = (Math.random() * PHONES.length) | 0; if (P && Math.hypot(PHONES[ring].x - P.x, PHONES[ring].y - P.y) < 80) ring = (ring + 1) % PHONES.length; } } return; }
      if (M.t != null) { M.t -= dt; if (M.t <= 0) { endMission(false, 'TOO SLOW.'); return; } }
      const px = P.car ? P.car.x : P.x, py = P.car ? P.car.y : P.y;
      if (M.k === 'deliver') { if (Math.hypot(M.tg.x - px, M.tg.y - py) < 26) endMission(true); }
      else if (M.k === 'steal') { const c = M.car; if (!c || c.dead || c.burn || !CARS_.includes(c)) { endMission(false, 'THAT CAR IS RUINED.'); return; } if (M.st === 0 && P.car === c) { M.st = 1; say('THAT\'S THE ONE. NOW GET IT TO THE GARAGE AT THE PORT.', 4); } if (M.st === 1 && P.car !== c && !P.ko) M.st = 0; if (M.st === 1 && Math.hypot(GARAGE.x - c.x, GARAGE.y - c.y) < 30) { if (c.hp < c.max * 0.3) endMission(false, 'IT\'S A WRECK. MY CLIENT WON\'T TAKE IT.'); else { const bonus = Math.round(M.rew * (c.hp / c.max - 0.5)); M.rew += Math.max(0, bonus); P.car = null; c.drv = null; c.vx = c.vy = 0; P.x = c.x; P.y = c.y + 22; CARS_ = CARS_.filter(q => q !== c); endMission(true); } } }
      else if (M.k === 'wreck') { const c = M.car; if (!c || !CARS_.includes(c)) { endMission(false, 'HE GOT AWAY.'); return; } if (c.burn || c.dead) endMission(true); else if (Math.hypot(c.x - px, c.y - py) < 160 && c.drv === 'ai') c.want = 150; }
      else if (M.k === 'race') { const cp = M.cps[M.st]; if (Math.hypot(cp.x - px, cp.y - py) < 34) { M.st++; sfx(880 + M.st * 100, 0.08, 0.04, 'square'); if (M.st >= M.cps.length) endMission(true); else M.t += 3; } }
      else if (M.k === 'heat') { if (M.st === 0 && stars() >= 3) { M.st = 1; say('THAT\'S THE HEAT I WANTED. NOW LOSE THEM.', 4); } if (M.st === 1 && stars() === 0) endMission(true); }
    }
    function mTarget() {
      if (!M) return ring >= 0 ? { x: PHONES[ring].x, y: PHONES[ring].y, col: '#3fe08a' } : null;
      if (M.k === 'deliver') return { x: M.tg.x, y: M.tg.y, col: '#ffd23f' };
      if (M.k === 'steal') return M.st === 0 && M.car ? { x: M.car.x, y: M.car.y, col: '#ff6ad0' } : { x: GARAGE.x, y: GARAGE.y, col: '#ffd23f' };
      if (M.k === 'wreck' && M.car) return { x: M.car.x, y: M.car.y, col: '#ff4040' };
      if (M.k === 'race') return { x: M.cps[M.st].x, y: M.cps[M.st].y, col: '#ffd23f' };
      return null;
    }
    /* ---------- the player ---------- */
    function enterExit() {
      if (!P || P.ko) return;
      if (P.car) { const c = P.car, sp = Math.hypot(c.vx, c.vy); for (const s of [-1, 1]) { const x = c.x - Math.sin(c.h) * 11 * s, y = c.y + Math.cos(c.h) * 11 * s; if (!solidPx(x, y)) { P.x = x; P.y = y; break; } } if (sp > 60) hurtP(sp * 0.08); c.drv = null; P.car = null; return; }
      let best = null, bd = 22; for (const c of CARS_) { if (c.dead || c.burn) continue; const d = Math.hypot(c.x - P.x, c.y - P.y); if (d < bd) { bd = d; best = c; } } if (!best) return;
      const c = best; if (c.drv === 'ai' || c.drv === 'cop') { const p = mkPed(c.x - Math.sin(c.h) * 11, c.y + Math.cos(c.h) * 11, c.drv === 'cop' ? 'cop' : 'ped'); p.flee = 6; p.fx = P.x; p.fy = P.y; if (c.drv === 'cop') { crime(45, c.x, c.y); heat = Math.max(heat, 41); } else crime(5, c.x, c.y); sfx(300, 0.08, 0.04, 'square'); }
      c.drv = 'player'; P.car = c; c.e = -1; c.lost = true; msgCar = { s: CARS[c.type].n, t: 2.5 }; sfx(520, 0.05, 0.03, 'triangle');
    }
    function attack() {
      if (!P || P.ko || P.car || P.cd > 0) return; const W = WEP[P.w]; P.cd = 1 / W.rof;
      if (W.melee) { P.punch = 0.18; sfx(260, 0.05, 0.03, 'square'); for (const p of PEDS) if (!p.down && Math.hypot(p.x - P.x, p.y - P.y) < 14 && Math.abs(angD(Math.atan2(p.y - P.y, p.x - P.x), P.a)) < 1.1) { knock(p, W.dmg, P.x, P.y, 'p'); break; } for (const c of CARS_) if (Math.hypot(c.x - P.x, c.y - P.y) < 16) hurtCar(c, 2, 'p'); return; }
      if (P.ammo[P.w] <= 0) { P.w = 0; return; } P.ammo[P.w]--;
      let a = P.a; if (G.assist) { let best = null, bd = 0.45; const tg = PEDS.filter(p => !p.down).map(p => [p, p.x, p.y, p.kind === 'cop' ? 0.2 : 0]).concat(CARS_.filter(c => !c.dead && c.drv).map(c => [c, c.x, c.y, 0])); for (const [e, x, y, bias] of tg) { const d = Math.hypot(x - P.x, y - P.y); if (d > 180) continue; const da = Math.abs(angD(Math.atan2(y - P.y, x - P.x), a)) - bias; if (da < bd) { bd = da; best = [x, y]; } } if (best) a = Math.atan2(best[1] - P.y, best[0] - P.x); }
      shoot(P.x, P.y, a, 'p', W); shake = Math.max(shake, W.rocket ? 0.3 : 0.08); if (!P.ammo[P.w]) { P.w = 0; say('OUT OF AMMO.', 2); }
    }
    function cycleWep() { if (!P) return; for (let k = 1; k <= 5; k++) { const w = (P.w + k) % 5; if (w === 0 || P.ammo[w] > 0) { P.w = w; sfx(500, 0.03, 0.03, 'triangle'); return; } } }
    function playerTick(dt) {
      if (!P) return; if (P.ko) { P.ko -= dt; if (P.ko <= 0) respawn(); return; }
      P.cd -= dt; P.punch = Math.max(0, P.punch - dt);
      const I = G.inp;
      if (P.car) {
        const c = P.car; let thr = 0, steer = 0, hb = I.hb;
        if (I.kb) { thr = I.up ? 1 : I.dn ? -1 : 0; steer = I.lt ? -1 : I.rt ? 1 : 0; }
        else if (I.mag > 0.15) { const want = Math.atan2(I.my, I.mx), fs = c.vx * Math.cos(c.h) + c.vy * Math.sin(c.h), d = angD(want, c.h); if (Math.abs(d) > 2.3 && fs < 30) { thr = -I.mag; steer = clamp(-angD(want + Math.PI, c.h) * 2, -1, 1); } else { thr = I.mag * (Math.abs(d) > 1.6 ? 0.4 : 1); steer = clamp(d * 2.2, -1, 1); } }
        if (I.brake) thr = -1;
        carStep(c, thr, steer, hb, dt); P.x = c.x; P.y = c.y; P.a = c.h;
        if (c.burn && c.burn < 1.2 && Math.random() < dt * 2) say('GET OUT! IT\'S GONNA BLOW!', 1.5);
        for (const s of SPRAY) if (Math.hypot(s.x - c.x, s.y - c.y) < 26 && sprayCD <= 0) { sprayCD = 6; if (stars() > 0) { if (SV.money >= 100) { money(-100); heat = 0; HELI = null; c.hp = c.max; c.col = pick(CARS[c.type].cols.concat(PASTEL)); say('NEW PAINT, NEW YOU. -$100', 3); sfx(990, 0.2, 0.04, 'triangle'); for (const q of CARS_) if (q.drv === 'cop') { q.drv = 'ai'; q.e = -1; } } else say('YOU NEED $100 FOR A REPAINT.', 3); } else say('COME BACK WHEN THE COPS ARE ON YOU.', 3); }
      } else {
        let mx = I.mx, my = I.my; const L = Math.hypot(mx, my); if (L > 1) { mx /= L; my /= L; }
        const sp = 66; if (L > 0.12) { const nx = P.x + mx * sp * dt, ny = P.y + my * sp * dt; if (!solidPx(nx, P.y)) P.x = nx; if (!solidPx(P.x, ny)) P.y = ny; P.mv = 1; P.anim += dt; if (!I.aim) P.a = Math.atan2(my, mx); } else P.mv = 0;
        if (I.aim) P.a = I.aa;
        if (I.fire) attack();
        for (const k of PICK) { if (k.t > 0 || Math.hypot(k.x - P.x, k.y - P.y) > 11) continue; k.t = 40; if (k.k === 'heart') { P.hp = 100; say('FEELING BETTER.', 2); } else if (k.k === 'armor') { P.ar = 100; say('BODY ARMOR.', 2); } else { const w = PK2W[k.k]; P.ammo[w] += WEP[w].add; P.w = w; say(WEP[w].n + ' +' + WEP[w].add, 2); } sfx(990, 0.06, 0.04, 'square'); setTimeout(() => sfx(1320, 0.08, 0.03, 'square'), 80); }
        FLAM.forEach((f, i) => { if (SV.fl.includes(i) || Math.hypot(f.x - P.x, f.y - P.y) > 12) return; SV.fl.push(i); money(250); say('PINK FLAMINGO ' + SV.fl.length + ' OF ' + FLAM.length + '! +$250', 3); JING('win'); });
        if (!M && ring >= 0 && Math.hypot(PHONES[ring].x - P.x, PHONES[ring].y - P.y) < 14) { ring = -1; startMission(); }
      }
      const d = district(Math.floor(P.x / T), Math.floor(P.y / T)); if (d !== dist0) { dist0 = d; distT = 3; }
    }
    /* ---------- world tick ---------- */
    const MASS = { sedan: 1, taxi: 1, cop: 1.2, sports: 0.9, van: 1.6, ice: 1.6, pickup: 1.3 };
    function circles(c) { const D = CARS[c.type], fx = Math.cos(c.h), fy = Math.sin(c.h), o = D.len * 0.26, r = D.w / 2 + 1; return [[c.x + fx * o, c.y + fy * o, r], [c.x - fx * o, c.y - fy * o, r]]; }
    function collide() {
      for (let i = 0; i < CARS_.length; i++) { const a = CARS_[i]; for (let j = i + 1; j < CARS_.length; j++) { const b = CARS_[j]; if (Math.abs(a.x - b.x) > 34 || Math.abs(a.y - b.y) > 34) continue;
        for (const ca of circles(a)) for (const cb of circles(b)) { const dx = cb[0] - ca[0], dy = cb[1] - ca[1], d = Math.hypot(dx, dy), rr = ca[2] + cb[2]; if (d >= rr || d < 0.01) continue; const nx = dx / d, ny = dy / d, ov = rr - d, ma = MASS[a.type], mb = MASS[b.type];
          a.x -= nx * ov * mb / (ma + mb); a.y -= ny * ov * mb / (ma + mb); b.x += nx * ov * ma / (ma + mb); b.y += ny * ov * ma / (ma + mb);
          const rv = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (rv <= 0) continue; const J = rv * 1.35 / (1 / ma + 1 / mb); a.vx -= nx * J / ma; a.vy -= ny * J / ma; b.vx += nx * J / mb; b.vy += ny * J / mb;
          if (rv > 45) { const pl = a.drv === 'player' || b.drv === 'player'; hurtCar(a, rv * 0.12, pl ? 'p' : null); hurtCar(b, rv * 0.12, pl ? 'p' : null); if (pl) { shake = Math.max(shake, Math.min(0.8, rv / 300)); sfx(110, 0.1, Math.min(0.07, rv / 3000), 'square'); const o = a.drv === 'player' ? b : a; if (o.drv === 'ai') o.lost = true; if (rv > 120 && o.drv) crime(o.drv === 'cop' ? 12 : 2, o.x, o.y); } } } } }
      for (const c of CARS_) { const sp = Math.hypot(c.vx, c.vy); if (sp < 6) continue; const fx = Math.cos(c.h), fy = Math.sin(c.h), D = CARS[c.type];
        for (const p of PEDS) { if (Math.abs(p.x - c.x) > 18 || Math.abs(p.y - c.y) > 18) continue; const dx = p.x - c.x, dy = p.y - c.y, f = dx * fx + dy * fy, s = -dx * fy + dy * fx; if (Math.abs(f) < D.len / 2 + 2 && Math.abs(s) < D.w / 2 + 2) { if (sp > 32) { if (p.down <= 0) { knock(p, sp > 90 ? 999 : 30, c.x - c.vx, c.y - c.vy, c.drv === 'player' ? 'p' : null); p.vx = c.vx * 0.8; p.vy = c.vy * 0.8; } } else { p.x += -fy * Math.sign(s || 1) * 2; p.y += fx * Math.sign(s || 1) * 2; } } }
        if (P && !P.car && !P.ko && P.car !== c) { const dx = P.x - c.x, dy = P.y - c.y, f = dx * fx + dy * fy, s = -dx * fy + dy * fx; if (Math.abs(f) < D.len / 2 + 2 && Math.abs(s) < D.w / 2 + 2) { if (sp > 40) { hurtP(sp * 0.12); P.x += c.vx * 0.08; P.y += c.vy * 0.08; c.vx *= 0.8; c.vy *= 0.8; } else { P.x += -fy * Math.sign(s || 1) * 1.5; P.y += fx * Math.sign(s || 1) * 1.5; } } } }
    }
    function view() { const z = G.z; return { x0: G.camL - 40, y0: G.camT - 40, x1: G.camL + G.bw / z + 40, y1: G.camT + G.bh / z + 40 }; }
    const offscr = (x, y) => { const v = view(); return x < v.x0 || x > v.x1 || y < v.y0 || y > v.y1; };
    function spawner() {
      if (!P) return; const near = (o, r) => (o.x - P.x) ** 2 + (o.y - P.y) ** 2 < r * r;
      CARS_ = CARS_.filter(c => c === P.car || c.mt || near(c, 720)); PEDS = PEDS.filter(p => !p.gone && near(p, 620));
      const traffic = CARS_.filter(c => c.drv === 'ai' && near(c, 560)).length, nTarget = 16;
      for (let k = 0; k < 2 && traffic + k < nTarget; k++) { const ty = Math.random() < 0.18 ? 'taxi' : Math.random() < 0.12 ? 'van' : Math.random() < 0.1 ? 'pickup' : Math.random() < 0.1 ? 'sports' : Math.random() < 0.04 ? 'ice' : 'sedan'; const c = spawnTraffic(ty, null, 260, 520); if (c && !offscr(c.x, c.y)) CARS_ = CARS_.filter(q => q !== c); }
      const want = [0, 1, 2, 3, 4, 5][stars()], cops = CARS_.filter(c => c.drv === 'cop').length;
      if (cops < want) { const c = spawnTraffic('cop', null, 300, 520); if (c) { if (!offscr(c.x, c.y)) CARS_ = CARS_.filter(q => q !== c); else c.drv = 'cop'; } }
      if (stars() === 0) for (const c of CARS_) if (c.drv === 'cop' && !near(c, 200)) { c.drv = 'ai'; c.e = -1; }
      if (PEDS.filter(p => p.kind === 'ped' && near(p, 480)).length < 26) for (let k = 0; k < 20; k++) { const a = Math.random() * TAU, d = 200 + Math.random() * 260, x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d, t = tAt(Math.floor(x / T), Math.floor(y / T)); if ((t === SW || t === PZ || t === SA || t === PK) && !solidPx(x, y) && offscr(x, y)) { mkPed(x, y); break; } }
      for (const L of LOTS) { const cx = (L.x + 3) * T, cy = (L.y + 3) * T, d = Math.hypot(cx - P.x, cy - P.y); if (d > 520 || !offscr(cx, cy)) continue; if (CARS_.some(c => Math.abs(c.x - cx) < 48 && Math.abs(c.y - cy) < 48)) continue; for (let k = 0; k < 2; k++) mkCar(pick(['sedan', 'sedan', 'sports', 'pickup', 'van']), (L.x + 1 + k * 3) * T + 8, (L.y + 2) * T + 8, Math.PI / 2, null, null); }
    }
    function heliTick(dt) {
      if (stars() >= 4 && !HELI && P && !P.ko) HELI = { x: P.x + 340, y: P.y - 260, a: 0, hp: 320, cd: 3, r: 0 };
      if (!HELI) return; const h = HELI; h.r += dt * 30;
      const tx = (P.car ? P.car.x : P.x) + Math.cos(G.t * 0.6) * 70, ty = (P.car ? P.car.y : P.y) + Math.sin(G.t * 0.6) * 50 - 20; const leave = stars() < 4 || !P || P.ko;
      const ax = leave ? h.x + 300 : tx, ay = leave ? h.y - 300 : ty, d = Math.hypot(ax - h.x, ay - h.y), sp = Math.min(150, d * 1.5); if (d > 1) { h.x += (ax - h.x) / d * sp * dt; h.y += (ay - h.y) / d * sp * dt; } h.a = Math.atan2(ay - h.y, ax - h.x);
      if (leave && P && Math.hypot(h.x - P.x, h.y - P.y) > 700) { HELI = null; return; }
      h.cd -= dt; if (!leave && h.cd <= 0 && Math.hypot(tx - h.x, ty - h.y) < 200) { h.cd = 3.2; const a = Math.atan2((P.car ? P.car.y : P.y) - h.y, (P.car ? P.car.x : P.x) - h.x); for (let k = 0; k < 3; k++) setTimeout(() => { if (HELI && P) shoot(h.x, h.y, a + (Math.random() - 0.5) * 0.25, 'c', WEP[2]); }, k * 110); }
      if (Math.floor(h.r / 3) !== Math.floor((h.r - dt * 30) / 3) && P && Math.hypot(h.x - P.x, h.y - P.y) < 400) sfx(60, 0.05, 0.02, 'square');
    }
    function worldTick(dt) {
      tod = (tod + dt / 480) % 1; sprayCD -= dt; flash = Math.max(0, flash - dt * 1.5); shake = Math.max(0, shake - dt * 2.5);
      spawnT -= dt; if (spawnT <= 0) { spawnT = 0.3; spawner(); }
      if (!attract) playerTick(dt);
      for (const c of CARS_) {
        if (c.burn && !c.dead) { c.burn -= dt; if (Math.random() < 0.6) FX.push({ k: 'p', x: c.x + (Math.random() - 0.5) * 8, y: c.y + (Math.random() - 0.5) * 8, vx: (Math.random() - 0.5) * 20, vy: -20 - Math.random() * 20, t: 0, life: 0.5, c: pick(['#ff8030', '#ffd060', '#ff4020']) }); if (c.burn <= 0) { c.dead = true; boom(c.x, c.y, 46, P && P.car === c ? null : 'x'); if (P && P.car === c) { P.car = null; c.drv = null; P.hp = 0; ko('KNOCKED OUT'); } if (c.mt && M && M.k === 'wreck') {} } }
        else if (!c.dead && c.hp < c.max * 0.4 && Math.random() < 0.15) FX.push({ k: 'p', x: c.x + Math.cos(c.h) * 8, y: c.y + Math.sin(c.h) * 8, vx: (Math.random() - 0.5) * 10, vy: -12, t: 0, life: 0.8, c: c.hp < c.max * 0.2 ? 'rgba(40,40,40,.7)' : 'rgba(180,180,180,.6)' });
        if (P && c === P.car) continue;
        if (c.dead || !c.drv) carStep(c, 0, 0, false, dt);
        else if (c.drv === 'ai') aiDrive(c, dt);
        else if (c.drv === 'cop') { if (P && !P.ko && stars() > 0) copDrive(c, dt); else { c.drv = 'ai'; c.e = -1; } }
      }
      collide();
      for (const p of PEDS) pedStep(p, dt);
      stepBullets(dt); heliTick(dt);
      if (P && !P.ko && heat > 0) { const px = P.x, py = P.y, seen = CARS_.some(c => c.drv === 'cop' && Math.hypot(c.x - px, c.y - py) < 250 && los(c.x, c.y, px, py)) || PEDS.some(p => p.kind === 'cop' && !p.down && Math.hypot(p.x - px, p.y - py) < 220) || (HELI && Math.hypot(HELI.x - px, HELI.y - py) < 260); if (seen) loseT = 0; else { loseT += dt; if (loseT > 4) heat = Math.max(0, heat - 14 * dt); } }
      if (!attract && P && !P.ko) missionTick(dt);
      for (const f of FX) { f.t += dt; if (f.k === 'p') { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.94; f.vy *= 0.94; } } FX = FX.filter(f => f.k === 'p' ? f.t < f.life : f.t < 0.5);
      SKID.forEach(s => s.t += dt); if (SKID.length > 500) SKID.splice(0, SKID.length - 500); SKID = SKID.filter(s => s.t < 14);
      PICK.forEach(k => k.t -= dt);
      if (pager) pager.t += dt; distT -= dt; if (msgCar) msgCar.t -= dt;
      mshow += (SV.money - mshow) * Math.min(1, dt * 4); if (Math.abs(SV.money - mshow) < 1) mshow = SV.money;
    }
    /* ---------- screen + input ---------- */
    const G = { t: 0, s: 1, U: 2, bw: 1, bh: 1, buf: null, bc: null, wb: null, wc: null, z: 1, camX: 0, camY: 0, camL: 0, camT: 0, cache: new Map(), inp: { mx: 0, my: 0, mag: 0, kb: false, up: 0, dn: 0, lt: 0, rt: 0, hb: false, brake: false, fire: false, aim: false, aa: 0 }, keys: new Set(), mv: null, atk: null, brk: null, mouse: null, mdown: false, lastMouse: false, assist: false };
    let self = null;
    function lay() {
      const S = self, s = Math.max(1, Math.round(Math.min(S.W || 390, S.H || 700) / 380)), bw = Math.ceil((S.W || 390) / s), bh = Math.ceil((S.H || 700) / s);
      G.s = s; G.U = s === 1 ? 2 : 1; G.px = (S.ox || 0) / s; G.py = (S.oy || 0) / s; G.pw = (S.w || 390) / s; G.ph = (S.h || 600) / s;
      if (G.bw !== bw || G.bh !== bh || !G.buf) { G.bw = bw; G.bh = bh; if (G.buf) { G.buf.width = bw; G.buf.height = bh; } const ww = Math.ceil(bw / 0.6) + 4, wh = Math.ceil(bh / 0.6) + 4; if (G.wb) { G.wb.width = ww; G.wb.height = wh; } }
    }
    function bufs() { if (!G.buf) { const [o, c] = cv(G.bw, G.bh); G.buf = o; G.bc = c; } if (!G.wb) { const [o, c] = cv(Math.ceil(G.bw / 0.6) + 4, Math.ceil(G.bh / 0.6) + 4); G.wb = o; G.wc = c; } }
    const twid = s => { let w = 0; for (const ch of String(s).toUpperCase()) w += (ch === ' ' || !KF[ch]) ? 4 : 6; return Math.max(0, w - 1); };
    function tx(b, str, x, y, col, al, sc, sh) {
      sc = sc || 1; str = String(str).toUpperCase(); const key = str + '|' + col + '|' + sc + '|' + (sh || ''); let o = G.cache.get(key);
      if (!o) { if (G.cache.size > 600) G.cache.clear(); const [c0, c] = cv(Math.max(1, twid(str) * sc + (sh ? sc : 0)), 7 * sc + (sh ? sc : 0)); const dr = (ox, oy, colr) => { c.fillStyle = colr; let cx = 0; for (const ch of str) { const g = KF[ch]; if (ch === ' ' || !g) { cx += 4; continue; } for (let i = 0; i < 35; i++) if (g[i] === '1') c.fillRect(ox + (cx + i % 5) * sc, oy + ((i / 5) | 0) * sc, sc, sc); cx += 6; } }; if (sh) dr(sc, sc, sh); dr(0, 0, col); o = c0; G.cache.set(key, o); }
      b.drawImage(o, Math.round(al === 'center' ? x - o.width / 2 : al === 'right' ? x - o.width : x), Math.round(y)); return o.width;
    }
    const swid = (s, sc) => Math.max(0, String(s).length * 4 - 1) * (sc || 1);
    function ts(b, str, x, y, col, al, sc, sh) {
      sc = sc || 1; str = String(str).toUpperCase(); const key = '~' + str + '|' + col + '|' + sc + '|' + (sh || ''); let o = G.cache.get(key);
      if (!o) { if (G.cache.size > 600) G.cache.clear(); const [c0, c] = cv(Math.max(1, swid(str, sc) + (sh ? sc : 0)), 5 * sc + (sh ? sc : 0)); const dr = (ox, oy, colr) => { c.fillStyle = colr; let cx = 0; for (const ch of str) { const g = F3[ch]; if (g) for (let r = 0; r < 5; r++) for (let k = 0; k < 3; k++) if (g[r] & (4 >> k)) c.fillRect(ox + (cx + k) * sc, oy + r * sc, sc, sc); cx += 4; } }; if (sh) dr(sc, sc, sh); dr(0, 0, col); o = c0; G.cache.set(key, o); }
      b.drawImage(o, Math.round(al === 'center' ? x - o.width / 2 : al === 'right' ? x - o.width : x), Math.round(y)); return o.width;
    }
    function ctl() { const U = G.U, ax = G.px + G.pw - 32 * U, ay = G.py + G.ph - 40 * U; return { atk: { x: ax, y: ay, r: 20 * U }, car: { x: ax - 44 * U, y: ay + 8 * U, r: 14 * U }, brk: { x: ax - 34 * U, y: ay - 34 * U, r: 13 * U }, wpn: { x: ax + 4 * U, y: ay - 44 * U, r: 11 * U } }; }
    const inC = (p, c) => Math.hypot(p[0] - c.x, p[1] - c.y) < c.r * 1.25;
    function bp(e) { const pp = ptrPos(G.cvs, e); return [(pp[0] + self.ox) / G.s, (pp[1] + self.oy) / G.s]; }
    function startGame() { attract = false; newPlayer(START.x, START.y); heat = 0; M = null; ring = -1; ringT = 2; self.state = 'run'; dist0 = ''; say('WELCOME TO MIAMI. FIND A RINGING PAYPHONE FOR WORK. ANY CAR IS YOURS IF YOU TAKE IT.', 6); JING('start'); }
    function pDown(e) {
      const p = bp(e); G.lastMouse = e.pointerType === 'mouse';
      if (attract) { startGame(); return; }
      if (!P || P.ko) return; const C = ctl();
      if (inC(p, C.car)) { enterExit(); return; }
      if (P.car && inC(p, C.brk)) { G.brk = e.pointerId; return; }
      if (!P.car && inC(p, C.wpn)) { cycleWep(); return; }
      if (inC(p, C.atk)) { G.atk = e.pointerId; return; }
      if (G.lastMouse) { G.mouse = p; if (e.button === 0) G.mdown = true; if (e.button === 2) enterExit(); return; }
      if (!G.mv && p[0] < G.px + G.pw * 0.62) G.mv = { id: e.pointerId, cx: p[0], cy: p[1], x: p[0], y: p[1] };
    }
    function pMove(e) { const p = bp(e); if (e.pointerType === 'mouse') { G.mouse = p; G.lastMouse = true; } if (G.mv && G.mv.id === e.pointerId) { G.mv.x = p[0]; G.mv.y = p[1]; const dx = p[0] - G.mv.cx, dy = p[1] - G.mv.cy, L = Math.hypot(dx, dy), R = 28 * G.U; if (L > R) { G.mv.cx = p[0] - dx / L * R; G.mv.cy = p[1] - dy / L * R; } } }
    function pUp(e) { if (G.mv && G.mv.id === e.pointerId) G.mv = null; if (G.atk === e.pointerId) G.atk = null; if (G.brk === e.pointerId) G.brk = null; if (e.pointerType === 'mouse') G.mdown = false; }
    function readInput() {
      const I = G.inp, K = G.keys, up = K.has('KeyW') || K.has('ArrowUp'), dn = K.has('KeyS') || K.has('ArrowDown'), lt = K.has('KeyA') || K.has('ArrowLeft'), rt = K.has('KeyD') || K.has('ArrowRight');
      I.kb = up || dn || lt || rt; I.up = up; I.dn = dn; I.lt = lt; I.rt = rt; I.mx = (rt ? 1 : 0) - (lt ? 1 : 0); I.my = (dn ? 1 : 0) - (up ? 1 : 0); I.mag = Math.min(1, Math.hypot(I.mx, I.my));
      if (G.mv) { const dx = G.mv.x - G.mv.cx, dy = G.mv.y - G.mv.cy, L = Math.hypot(dx, dy), R = 24 * G.U; I.kb = false; if (L > 2) { I.mx = dx / Math.max(L, R); I.my = dy / Math.max(L, R); I.mag = Math.min(1, L / R); } else { I.mx = I.my = I.mag = 0; } }
      I.hb = K.has('Space') && !!(P && P.car); I.brake = G.brk != null; if (I.brake && P && P.car) { const c = P.car, fs = c.vx * Math.cos(c.h) + c.vy * Math.sin(c.h); if (fs > 90 && I.mag > 0.3) { I.hb = true; I.brake = false; } }
      I.fire = G.atk != null || G.mdown || (K.has('Space') && !(P && P.car)); G.assist = G.atk != null;
      I.aim = false; if (G.lastMouse && G.mouse && P && !P.car) { const z = G.z, sx = (P.x - G.camL) * z, sy = (P.y - G.camT) * z; I.aim = true; I.aa = Math.atan2(G.mouse[1] - sy, G.mouse[0] - sx); }
    }
    /* ---------- drawing ---------- */
    function nightK() { const t = tod; if (t < 0.42) return 0; if (t < 0.56) return (t - 0.42) / 0.14; if (t < 0.88) return 1; return 1 - (t - 0.88) / 0.12; }
    function sunsetK() { const t = tod; return t > 0.36 && t < 0.6 ? Math.sin((t - 0.36) / 0.24 * Math.PI) : t > 0.86 && t < 0.98 ? Math.sin((t - 0.86) / 0.12 * Math.PI) * 0.6 : 0; }
    function drawBuilding(c, b, ccx, ccy, n) {
      const x0 = b.x * T, y0 = b.y * T, x1 = (b.x + b.w) * T, y1 = (b.y + b.h) * T, k = 1 + b.H * 0.005, r = (px, py) => [Math.round(ccx + (px - ccx) * k), Math.round(ccy + (py - ccy) * k)];
      const [X0, Y0] = r(x0, y0), [X1, Y1] = r(x1, y1);
      const quad = (ax, ay, bx2, by2, cx2, cy2, dx2, dy2, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx2, by2); c.lineTo(cx2, cy2); c.lineTo(dx2, dy2); c.closePath(); c.fill(); };
      quad(x0, y0, x1, y0, X1, Y0, X0, Y0, b.wall); quad(x0, y1, x1, y1, X1, Y1, X0, Y1, b.wall); quad(x0, y0, x0, y1, X0, Y1, X0, Y0, b.wall2); quad(x1, y0, x1, y1, X1, Y1, X1, Y0, b.wall2);
      if (b.kind === 'tower' || b.kind === 'deco' || b.kind === 'police' || b.kind === 'hospital') {
        const nb = b.kind === 'tower' ? Math.max(2, Math.floor(b.H / 9)) : 2; c.strokeStyle = n > 0.3 ? 'rgba(255,232,150,' + (0.35 + n * 0.5) + ')' : b.kind === 'deco' ? 'rgba(255,255,255,.55)' : 'rgba(30,45,70,.45)'; c.lineWidth = 1.2; c.beginPath();
        for (let i = 1; i <= nb; i++) { const t = i / (nb + 1), L = (a, B) => [a + (B - a) * t]; const E = [[x0, y0, x1, y0, X0, Y0, X1, Y1 === Y1 ? Y0 : Y0], [x0, y1, x1, y1, X0, Y1, X1, Y1], [x0, y0, x0, y1, X0, Y0, X0, Y1], [x1, y0, x1, y1, X1, Y0, X1, Y1]]; for (const [ax, ay, bx2, by2, AX, AY, BX, BY] of E) { c.moveTo(ax + (AX - ax) * t, ay + (AY - ay) * t); c.lineTo(bx2 + (BX - bx2) * t, by2 + (BY - by2) * t); } }
        c.stroke();
      }
      const W = X1 - X0, H = Y1 - Y0; c.fillStyle = b.col; c.fillRect(X0, Y0, W, H);
      const k2 = b.kind; c.fillStyle = shade(b.col, 0.25); c.fillRect(X0, Y0, W, 1); c.fillRect(X0, Y0, 1, H);
      if (k2 === 'tower') { c.fillStyle = shade(b.col, -0.18); c.fillRect(X0 + 2, Y0 + 2, W - 4, 1); c.fillRect(X0 + 2, Y1 - 3, W - 4, 1); c.fillRect(X0 + 2, Y0 + 2, 1, H - 4); c.fillRect(X1 - 3, Y0 + 2, 1, H - 4); c.fillStyle = '#9aa0a8'; c.fillRect(X0 + 5, Y0 + 5, 5, 4); c.fillRect(X1 - 10, Y1 - 9, 4, 4); c.fillStyle = '#6a7078'; c.fillRect(X0 + 5, Y0 + 8, 5, 1);
        if (b.pad) { const cx = (X0 + X1) >> 1, cy = (Y0 + Y1) >> 1; c.strokeStyle = '#f0f0f0'; c.lineWidth = 1; c.beginPath(); c.arc(cx + 0.5, cy + 0.5, Math.min(W, H) * 0.3, 0, TAU); c.stroke(); tx(c, 'H', cx, cy - 3, '#f0f0f0', 'center'); } }
      else if (k2 === 'deco') { c.fillStyle = '#ffffff'; c.fillRect(X0, Y0, W, 2); c.fillRect(X0, Y1 - 2, W, 2); c.fillRect(X0, Y0, 2, H); c.fillRect(X1 - 2, Y0, 2, H); if (b.pool) { c.fillStyle = '#4fc8f0'; c.fillRect(X0 + 5, Y0 + 6, W - 10, Math.max(4, H * 0.35)); c.fillStyle = '#a8ecff'; c.fillRect(X0 + 5, Y0 + 6, W - 10, 1); } else { c.fillStyle = shade(b.col, -0.15); c.fillRect(X0 + 4, Y0 + 4, 4, 4); } c.fillStyle = b.neon; c.fillRect(X0 + 3, Y1 - 5, Math.min(14, W - 6), 2); }
      else if (k2 === 'ware') { c.fillStyle = '#9fd0e8'; for (let x = X0 + 4; x < X1 - 6; x += 10) c.fillRect(x, Y0 + 4, 5, H - 8); c.fillStyle = shade(b.col, -0.12); for (let x = X0 + 9; x < X1 - 6; x += 10) c.fillRect(x, Y0 + 4, 1, H - 8); }
      else if (k2 === 'house') { c.fillStyle = shade(b.col, -0.2); if (W >= H) c.fillRect(X0 + 1, ((Y0 + Y1) >> 1), W - 2, 1); else c.fillRect(((X0 + X1) >> 1), Y0 + 1, 1, H - 2); c.fillStyle = shade(b.col, 0.12); for (let y = Y0 + 3; y < Y1 - 1; y += 3) c.fillRect(X0 + 1, y, W - 2, 1); }
      else if (k2 === 'box') { c.fillStyle = shade(b.col, -0.2); for (let x = X0 + 2; x < X1 - 1; x += 3) c.fillRect(x, Y0 + 1, 1, H - 2); }
      else if (k2 === 'mansion') { c.fillStyle = '#d8d4c8'; c.fillRect(X0 + 2, Y0 + 2, W - 4, 1); c.fillStyle = '#4fc8f0'; c.fillRect(X0 + 8, Y1 - 14, W - 16, 8); c.fillStyle = '#a8ecff'; c.fillRect(X0 + 8, Y1 - 14, W - 16, 1); }
      else if (k2 === 'police') { c.fillStyle = '#2a4aa8'; c.fillRect(X0, Y0 + 4, W, 6); tx(c, 'POLICE', (X0 + X1) >> 1, ((Y0 + Y1) >> 1) - 1, '#2a4aa8', 'center'); }
      else if (k2 === 'hospital') { const cx = (X0 + X1) >> 1, cy = (Y0 + Y1) >> 1; c.fillStyle = '#e02828'; c.fillRect(cx - 12, cy - 4, 24, 8); c.fillRect(cx - 4, cy - 12, 8, 24); }
      else if (k2 === 'spray') { c.fillStyle = '#202020'; for (let x = X0; x < X1; x += 8) c.fillRect(x, Y1 - 5, 4, 5); tx(c, 'REPAINT', (X0 + X1) >> 1, ((Y0 + Y1) >> 1) - 5, '#202020', 'center'); }
      else if (k2 === 'garage') { c.fillStyle = '#5a5a62'; for (let y = Y0 + 3; y < Y1 - 2; y += 4) c.fillRect(X0 + 2, y, W - 4, 1); tx(c, 'GARAGE', (X0 + X1) >> 1, ((Y0 + Y1) >> 1) - 3, '#ffd23f', 'center', 1, '#202020'); }
      if (n > 0.2 && b.neon) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = n * 0.9; c.strokeStyle = b.neon; c.lineWidth = 2; c.strokeRect(X0 + 1, Y0 + 1, W - 2, H - 2); c.globalAlpha = n * 0.5; c.drawImage(glow(b.neon), X0 - 10, Y0 - 10, W + 20, H + 20); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
    }
    function icon(c, k, x, y) {
      const p = (a, b2, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x + a), Math.round(y + b2), w, h); };
      if (k === 'heart') { p(-4, -2, 3, 3, '#ff3050'); p(1, -2, 3, 3, '#ff3050'); p(-3, 0, 6, 2, '#ff3050'); p(-2, 2, 4, 1, '#ff3050'); p(-1, 3, 2, 1, '#ff3050'); p(-3, -2, 1, 1, '#ffb0c0'); }
      else if (k === 'armor') { p(-4, -4, 8, 5, '#3a78e8'); p(-3, 1, 6, 2, '#3a78e8'); p(-2, 3, 4, 1, '#3a78e8'); p(-3, -3, 2, 2, '#a8c8ff'); }
      else if (k === 'pistol') { p(-4, -2, 8, 2, '#b8bcc8'); p(-4, 0, 3, 3, '#585c68'); }
      else if (k === 'smg') { p(-5, -2, 10, 2, '#585c68'); p(-2, 0, 2, 4, '#383c48'); p(2, 0, 2, 2, '#383c48'); }
      else if (k === 'shotgun') { p(-6, -1, 12, 2, '#8a5a30'); p(-6, -1, 5, 2, '#585c68'); }
      else if (k === 'rocket') { p(-6, -2, 12, 3, '#4a7a3a'); p(5, -2, 2, 3, '#e04040'); }
    }
    function flamingo(c, x, y) { const p = (a, b2, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x + a), Math.round(y + b2), w, h); }; p(-3, -2, 6, 4, '#ff7ab8'); p(-2, -3, 4, 1, '#ffa8d0'); p(2, -7, 1, 5, '#ff7ab8'); p(2, -8, 3, 2, '#ff7ab8'); p(5, -7, 1, 1, '#202020'); p(-1, 2, 1, 4, '#e05a90'); p(1, 2, 1, 4, '#e05a90'); }
    function drawWorld() {
      const c = G.wc, z = G.z, rw = Math.ceil(G.bw / z) + 2, rh = Math.ceil(G.bh / z) + 2, L = G.camL, Tp = G.camT, ccx = G.camX, ccy = G.camY, n = nightK(), atl = atlas(), fr = Math.floor(G.t * 1.6) % 2;
      c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; c.fillStyle = '#1f6fb0'; c.fillRect(0, 0, rw, rh); c.setTransform(1, 0, 0, 1, -L, -Tp);
      const x0 = Math.floor(L / T), y0 = Math.floor(Tp / T), x1 = Math.ceil((L + rw) / T), y1 = Math.ceil((Tp + rh) / T);
      for (let ty = y0; ty <= y1; ty++) for (let tx2 = x0; tx2 <= x1; tx2++) {
        if (tx2 < 0 || ty < 0 || tx2 >= MW || ty >= MH) { c.drawImage(atl, (2 + fr) * 16, 0, 16, 16, tx2 * T, ty * T, 16, 16); continue; }
        const i = ty * MW + tx2, t = MAP[i], X = tx2 * T, Y = ty * T; let ai = 5;
        if (t === WA) ai = (fr + tx2 + ty) & 1; else if (t === OC) ai = 2 + ((fr + tx2) & 1); else if (t === SA) ai = 4; else if (t === GR) ai = 5; else if (t === SW) ai = 6; else if (t === RD) ai = 7; else if (t === PK) ai = 8; else if (t === PZ) ai = 9; else if (t === BRG) ai = 7; else if (t === DK) ai = 11; else if (t === LT) ai = 12; else if (t === MR) ai = 13;
        c.drawImage(atl, ai * 16, 0, 16, 16, X, Y, 16, 16);
        if (t === RD || t === BRG) { const f = RF[i];
          if (f === 1) { if ((RF[i + 1] & 1) && !(RF[i - 1] & 1)) { c.fillStyle = '#e8c838'; if (ty % 2) c.fillRect(X + 15, Y + 2, 2, 9); } if (RF[i - MW] === 3 || RF[i + MW] === 3) { c.fillStyle = '#e8e8e0'; for (let k = 1; k < 16; k += 4) c.fillRect(X + k, Y + 3, 2, 10); } }
          else if (f === 2) { if ((RF[i + MW] & 2) && !(RF[i - MW] & 2)) { c.fillStyle = '#e8c838'; if (tx2 % 2) c.fillRect(X + 2, Y + 15, 9, 2); } if (RF[i - 1] === 3 || RF[i + 1] === 3) { c.fillStyle = '#e8e8e0'; for (let k = 1; k < 16; k += 4) c.fillRect(X + 3, Y + k, 10, 2); } }
          if (t === BRG) { c.fillStyle = '#b8b8c0'; const nb = q => q !== BRG && q !== RD; if (nb(tAt(tx2, ty - 1))) c.fillRect(X, Y, 16, 2); if (nb(tAt(tx2, ty + 1))) c.fillRect(X, Y + 14, 16, 2); if (nb(tAt(tx2 - 1, ty))) c.fillRect(X, Y, 2, 16); if (nb(tAt(tx2 + 1, ty))) c.fillRect(X + 14, Y, 2, 16); } }
        else if (t === SA && tAt(tx2 + 1, ty) === OC) { c.fillStyle = 'rgba(255,255,255,.85)'; const o = Math.round(Math.sin(G.t * 1.5 + ty * 0.7) * 2); c.fillRect(X + 13 + o, Y, 3 - o, 16); }
        else if (t === LT && !SOL[i]) { c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(X, Y + 2, 1, 7); }
        else if ((t === GR || t === PZ) && (tAt(tx2 + 1, ty) === WA || tAt(tx2 - 1, ty) === WA)) { c.fillStyle = '#a8a8b0'; c.fillRect(tAt(tx2 + 1, ty) === WA ? X + 14 : X, Y, 2, 16); }
      }
      c.strokeStyle = 'rgba(20,20,24,.45)'; c.lineWidth = 2; c.beginPath(); for (const s of SKID) { if (s.x0 < L - 20 || s.x0 > L + rw + 20 || s.y0 < Tp - 20 || s.y0 > Tp + rh + 20) continue; c.moveTo(s.x0, s.y0); c.lineTo(s.x1, s.y1); } c.stroke();
      for (const s of SPRAY) { c.fillStyle = 'rgba(255,210,63,.35)'; c.fillRect(s.x - 24, s.y - 14, 48, 28); c.fillStyle = 'rgba(32,32,32,.4)'; for (let k = -24; k < 24; k += 8) c.fillRect(s.x + k, s.y - 14, 4, 28); }
      if (GARAGE) { c.fillStyle = 'rgba(255,210,63,.3)'; c.fillRect(GARAGE.x - 22, GARAGE.y - 14, 44, 28); }
      for (const k of PICK) if (k.t <= 0) { const bob = Math.round(Math.sin(G.t * 4 + k.x) * 1.5); c.globalAlpha = 0.35; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(k.x, k.y, 7, 0, TAU); c.fill(); c.globalAlpha = 1; icon(c, k.k, k.x, k.y + bob); }
      FLAM.forEach((f, i) => { if (!SV.fl.includes(i)) flamingo(c, f.x, f.y + Math.round(Math.sin(G.t * 3 + i) * 1)); });
      PHONES.forEach((p, i) => { c.fillStyle = '#2a5ac8'; c.fillRect(p.x - 3, p.y - 5, 6, 9); c.fillStyle = '#c8d8ff'; c.fillRect(p.x - 2, p.y - 4, 4, 3); c.fillStyle = '#202020'; c.fillRect(p.x - 1, p.y, 2, 3); if (i === ring && !M) { const k = (G.t * 2) % 1; c.strokeStyle = 'rgba(63,224,138,' + (1 - k) + ')'; c.lineWidth = 2; c.beginPath(); c.arc(p.x, p.y, 6 + k * 16, 0, TAU); c.stroke(); if (Math.floor(G.t * 6) % 2) ts(c, 'RING', p.x, p.y - 14, '#3fe08a', 'center', 1, '#103020'); } });
      const tg = mTarget(); if (tg && M) { const k = (G.t * 1.5) % 1; c.strokeStyle = tg.col; c.lineWidth = 2; c.globalAlpha = 1 - k * 0.8; c.beginPath(); c.arc(tg.x, tg.y, 8 + k * 14, 0, TAU); c.stroke(); c.globalAlpha = 1; if (M.k === 'race') M.cps.forEach((q, i) => { if (i < M.st) return; c.fillStyle = '#e8e8e8'; c.fillRect(q.x, q.y - 14, 1, 14); for (let a = 0; a < 4; a++) for (let bq = 0; bq < 2; bq++) { c.fillStyle = (a + bq) % 2 ? '#202020' : '#ffffff'; c.fillRect(q.x + 1 + a * 2, q.y - 14 + bq * 2, 2, 2); } ts(c, String(i + 1), q.x + 6, q.y - 4, '#ffd23f', 'left', 1, '#202020'); }); }
      for (const p of PEDS) if (p.down > 0) { c.save(); c.translate(Math.round(p.x), Math.round(p.y)); c.rotate(p.a + Math.PI / 2); c.drawImage(pedSprite(p.kind === 'cop' ? '#2a3a8a' : p.pal[0], p.pal[1], p.pal[2], 0, p.kind === 'cop'), -5, -5, 10, 10); c.restore(); if (Math.floor(G.t * 4 + p.x) % 2) { c.fillStyle = '#ffd23f'; c.fillRect(Math.round(p.x) - 3, Math.round(p.y) - 7, 1, 1); c.fillRect(Math.round(p.x) + 3, Math.round(p.y) - 6, 1, 1); } }
      for (const q of CARS_) { if (q.x < L - 30 || q.x > L + rw + 30 || q.y < Tp - 30 || q.y > Tp + rh + 30) continue; const sp = carSprite(q.type, q.col); c.save(); c.translate(Math.round(q.x), Math.round(q.y)); c.rotate(q.h + Math.PI / 2); c.globalAlpha = 0.3; c.drawImage(sp.burnt, -sp.o.width / 2 + 2, -sp.o.height / 2 + 2); c.globalAlpha = 1; c.drawImage(q.dead ? sp.burnt : sp.o, -sp.o.width / 2, -sp.o.height / 2); if (q.type === 'cop' && !q.dead) { const on = Math.floor(G.t * 6) % 2; c.fillStyle = on ? '#ff2828' : '#2858ff'; c.fillRect(-4, -1, 3, 2); c.fillStyle = on ? '#2858ff' : '#ff2828'; c.fillRect(1, -1, 3, 2); } if (q.mt && M) { c.strokeStyle = M.k === 'wreck' ? '#ff4040' : '#ff6ad0'; c.lineWidth = 1; c.strokeRect(-sp.o.width / 2 - 2, -sp.o.height / 2 - 2, sp.o.width + 4, sp.o.height + 4); } c.restore(); }
      for (const p of PEDS) if (p.down <= 0) { c.save(); c.translate(Math.round(p.x), Math.round(p.y)); c.rotate(p.a); c.drawImage(pedSprite(p.kind === 'cop' ? '#2a3a8a' : p.pal[0], p.pal[1], p.pal[2], p.mv ? 1 + (Math.floor(p.anim * 7) % 2) : 0, p.kind === 'cop'), -5, -5); c.restore(); }
      if (P && !P.car && !P.ko) { c.save(); c.translate(Math.round(P.x), Math.round(P.y)); c.rotate(P.a); c.drawImage(pedSprite('#e85a7a', '#2a1a10', '#f0c8a0', P.mv ? 1 + (Math.floor(P.anim * 8) % 2) : 0, false), -5, -5); if (P.w > 0) { c.fillStyle = '#383c48'; c.fillRect(4, 3, P.w === 3 || P.w === 4 ? 7 : 5, 2); } if (P.punch > 0) { c.fillStyle = '#f0c8a0'; c.fillRect(6, 1, 3, 2); } c.restore(); }
      for (const q of BUL) { c.fillStyle = q.rk ? '#e04040' : '#fff2a0'; c.fillRect(Math.round(q.x), Math.round(q.y), q.rk ? 3 : 2, q.rk ? 3 : 2); }
      for (const f of FX) { if (f.k === 'p') { c.globalAlpha = Math.max(0, 1 - f.t / f.life); c.fillStyle = f.c; c.fillRect(Math.round(f.x), Math.round(f.y), 2, 2); } else { const k = f.t / 0.5; c.globalAlpha = Math.max(0, 1 - k); c.fillStyle = '#ffd060'; c.beginPath(); c.arc(f.x, f.y, f.r * (0.3 + k * 0.8), 0, TAU); c.fill(); c.fillStyle = '#fff8d8'; c.beginPath(); c.arc(f.x, f.y, Math.max(0, f.r * 0.4 * (1 - k)), 0, TAU); c.fill(); } } c.globalAlpha = 1;
      if (HELI) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(HELI.x + 16, HELI.y + 26, 10, 5, 0, 0, TAU); c.fill(); }
      const vis = BLD.filter(b => (b.x + b.w) * T > L - 160 && b.x * T < L + rw + 160 && (b.y + b.h) * T > Tp - 160 && b.y * T < Tp + rh + 160);
      vis.sort((a, b) => ((a.x + a.w / 2) * T - ccx) ** 2 + ((a.y + a.h / 2) * T - ccy) ** 2 - (((b.x + b.w / 2) * T - ccx) ** 2 + ((b.y + b.h / 2) * T - ccy) ** 2));
      for (const b of vis) drawBuilding(c, b, ccx, ccy, n);
      for (const p of PALMS) { if (p.x < L - 40 || p.x > L + rw + 40 || p.y < Tp - 40 || p.y > Tp + rh + 40) continue; const k = 1 + p.h * 0.005, X = Math.round(ccx + (p.x - ccx) * k), Y = Math.round(ccy + (p.y - ccy) * k);
        if (p.um) { c.fillStyle = p.um; c.beginPath(); c.arc(X, Y, 7, 0, TAU); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(X, Y); c.arc(X, Y, 7, 0, TAU / 6); c.fill(); c.beginPath(); c.moveTo(X, Y); c.arc(X, Y, 7, TAU / 3, TAU / 2); c.fill(); c.beginPath(); c.moveTo(X, Y); c.arc(X, Y, 7, TAU * 2 / 3, TAU * 5 / 6); c.fill(); continue; }
        c.strokeStyle = '#8a6a40'; c.lineWidth = 2; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(X, Y); c.stroke(); for (let i = 0; i < 6; i++) { const a = p.r + i * TAU / 6 + Math.sin(G.t + p.x) * 0.06; c.strokeStyle = i % 2 ? '#2f8a3a' : '#48b048'; c.lineWidth = 2; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + Math.cos(a) * 9, Y + Math.sin(a) * 9); c.lineTo(X + Math.cos(a + 0.3) * 11, Y + Math.sin(a + 0.3) * 11 + 1); c.stroke(); } c.fillStyle = '#6a4a20'; c.fillRect(X - 1, Y - 1, 2, 2); }
      if (P && !P.ko) { const o = P.car; c.globalAlpha = 0.4; if (o) { const sp = carSprite(o.type, o.col); c.save(); c.translate(Math.round(o.x), Math.round(o.y)); c.rotate(o.h + Math.PI / 2); c.drawImage(sp.o, -sp.o.width / 2, -sp.o.height / 2); c.restore(); } else { c.save(); c.translate(Math.round(P.x), Math.round(P.y)); c.rotate(P.a); c.drawImage(pedSprite('#e85a7a', '#2a1a10', '#f0c8a0', 0, false), -5, -5); c.restore(); } c.globalAlpha = 1; }
      if (HELI) { c.save(); c.translate(Math.round(HELI.x), Math.round(HELI.y)); c.rotate(HELI.a); c.fillStyle = '#2a3a6a'; c.beginPath(); c.ellipse(0, 0, 9, 5, 0, 0, TAU); c.fill(); c.fillRect(-20, -1, 12, 2); c.fillStyle = '#9ad0ff'; c.fillRect(4, -3, 4, 6); c.strokeStyle = 'rgba(30,30,40,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(Math.cos(HELI.r) * -16, Math.sin(HELI.r) * -16); c.lineTo(Math.cos(HELI.r) * 16, Math.sin(HELI.r) * 16); c.moveTo(Math.cos(HELI.r + 1.57) * -16, Math.sin(HELI.r + 1.57) * -16); c.lineTo(Math.cos(HELI.r + 1.57) * 16, Math.sin(HELI.r + 1.57) * 16); c.stroke(); c.restore(); }
      // light
      const ss = sunsetK(); c.setTransform(1, 0, 0, 1, 0, 0);
      if (n > 0.01 || ss > 0.01) { c.globalCompositeOperation = 'multiply'; const r0 = Math.round(255 - n * 175 + ss * 0), g0 = Math.round(255 - n * 160 - ss * 70), b0 = Math.round(255 - n * 95 - ss * 110); c.fillStyle = 'rgb(' + Math.max(40, r0) + ',' + Math.max(40, g0) + ',' + Math.max(60, b0) + ')'; c.fillRect(0, 0, rw, rh); c.globalCompositeOperation = 'source-over'; }
      if (ss > 0.01) { c.globalAlpha = ss * 0.18; c.fillStyle = '#ff7a9a'; c.fillRect(0, 0, rw, rh); c.globalAlpha = 1; }
      if (n > 0.05) {
        c.setTransform(1, 0, 0, 1, -L, -Tp); c.globalCompositeOperation = 'lighter';
        c.globalAlpha = n * 0.38; const gl = glow('#ffc070'); for (const l of LIGHTS) if (l.x > L - 40 && l.x < L + rw + 40 && l.y > Tp - 40 && l.y < Tp + rh + 40) c.drawImage(gl, l.x - 26, l.y - 26, 52, 52);
        const hl = glow('#fff2c8'), tl = glow('#ff3030');
        for (const q of CARS_) { if (!q.drv || q.dead || q.x < L - 60 || q.x > L + rw + 60 || q.y < Tp - 60 || q.y > Tp + rh + 60) continue; const fx = Math.cos(q.h), fy = Math.sin(q.h), Lh = CARS[q.type].len / 2; c.globalAlpha = n * 0.7; for (const s of [-3, 3]) c.drawImage(hl, q.x + fx * (Lh + 16) - fy * s - 16, q.y + fy * (Lh + 16) + fx * s - 16, 32, 32); c.globalAlpha = n * 0.5; c.drawImage(tl, q.x - fx * Lh - 6, q.y - fy * Lh - 6, 12, 12); if (q.type === 'cop' && q.drv === 'cop') { c.globalAlpha = n * 0.8; c.drawImage(glow(Math.floor(G.t * 6) % 2 ? '#ff2828' : '#2858ff'), q.x - 22, q.y - 22, 44, 44); } }
        if (HELI && P) { c.globalAlpha = n * 0.5; c.drawImage(glow('#e8f0ff'), (P.car ? P.car.x : P.x) - 40, (P.car ? P.car.y : P.y) - 40, 80, 80); }
        for (const k of PICK) if (k.t <= 0) { c.globalAlpha = n * 0.5; c.drawImage(glow('#ffffff'), k.x - 12, k.y - 12, 24, 24); }
        c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      }
      c.setTransform(1, 0, 0, 1, 0, 0);
      return [rw, rh];
    }
    function star(b, x, y, r, on, col) { b.fillStyle = on ? col : 'rgba(0,0,0,.35)'; b.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; b.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } b.closePath(); b.fill(); if (on) { b.strokeStyle = '#3a2800'; b.lineWidth = 1; b.stroke(); } }
    function drawHUD(b) {
      const U = G.U, px = G.px, py = G.py, pw = G.pw, ph = G.ph;
      if (attract) {
        b.fillStyle = 'rgba(20,8,40,.45)'; b.fillRect(px, py + ph * 0.18, pw, ph * 0.36);
        const sc = Math.max(2, Math.floor(pw / 62)); tx(b, 'MAGIC CITY', px + pw / 2 + sc, py + ph * 0.24 + sc, '#2ff0e0', 'center', sc); tx(b, 'MAGIC CITY', px + pw / 2, py + ph * 0.24, '#ff4fa0', 'center', sc, '#40103a');
        ts(b, 'A TOP-DOWN CRIME STORY IN MIAMI', px + pw / 2, py + ph * 0.24 + sc * 9 + 4 * U, '#fff0d0', 'center', U, '#2a0a30');
        ts(b, '$' + SV.money + '    FLAMINGOS ' + SV.fl.length + '/' + FLAM.length + '    JOBS ' + SV.done, px + pw / 2, py + ph * 0.24 + sc * 9 + 14 * U, '#ffd23f', 'center', U, '#2a0a30');
        if (Math.floor(G.t * 2) % 2) tx(b, G.lastMouse ? 'CLICK TO PLAY' : 'TAP TO PLAY', px + pw / 2, py + ph * 0.46, '#ffffff', 'center', U, '#2a0a30');
        ts(b, 'A GREG PAUL PRODUCTION', px + pw / 2, py + ph - 10 * U, 'rgba(255,255,255,.6)', 'center', U); return;
      }
      if (!P) return;
      { const dx = px + pw - 6 * U - twid(String(Math.round(mshow)).padStart(7, '0')) * 2 - 14, dy = py + 5 * U; tx(b, 'S', dx, dy, '#ffd23f', 'left', 2, '#3a2800'); b.fillStyle = '#3a2800'; b.fillRect(dx + 6, dy - 1, 2, 18); b.fillStyle = '#ffd23f'; b.fillRect(dx + 4, dy - 2, 2, 18); }
      tx(b, String(Math.round(mshow)).padStart(7, '0'), px + pw - 6 * U, py + 5 * U, '#ffd23f', 'right', 2, '#3a2800');
      const st = stars(), fl = loseT > 2 && st > 0 && Math.floor(G.t * 4) % 2; for (let i = 0; i < 5; i++) star(b, px + pw - 10 * U - (4 - i) * 12 * U, py + 26 * U, 5 * U, i < st && !fl, '#ffd23f');
      b.fillStyle = 'rgba(0,0,0,.45)'; b.fillRect(px + 6 * U, py + 6 * U, 52 * U, 7 * U); b.fillStyle = P.hp > 50 ? '#40e070' : P.hp > 25 ? '#ffd23f' : '#ff4040'; b.fillRect(px + 7 * U, py + 7 * U, Math.max(0, 50 * U * P.hp / 100), 5 * U);
      if (P.ar > 0) { b.fillStyle = '#3a78e8'; b.fillRect(px + 7 * U, py + 14 * U, 50 * U * P.ar / 100, 2 * U); }
      const W = WEP[P.w]; ts(b, P.car ? CARS[P.car.type].n + ' ' + Math.max(0, Math.round(P.car.hp / P.car.max * 100)) + '%' : W.n + (P.w ? ' ' + P.ammo[P.w] : ''), px + 6 * U, py + 18 * U, '#ffffff', 'left', U, '#202020');
      if (pager) { const a = Math.min(1, (pager.life - pager.t) * 2); if (a > 0) { const w = Math.min(pw - 12 * U, 170 * U), x = px + (pw - w) / 2, cpl = Math.floor((w - 10 * U) / (4 * U)), words = pager.s.split(' '), lines = []; let cur = ''; for (const wd of words) { if ((cur + ' ' + wd).trim().length > cpl) { lines.push(cur.trim()); cur = wd; } else cur += ' ' + wd; } if (cur.trim()) lines.push(cur.trim()); const shown = Math.floor(pager.t * 45), h = (lines.length * 7 + 8) * U, y = py + 38 * U;
        b.globalAlpha = a; b.fillStyle = '#2a2a2a'; b.fillRect(x - 2 * U, y - 2 * U, w + 4 * U, h + 4 * U); b.fillStyle = '#9bbc0f'; b.fillRect(x, y, w, h); b.fillStyle = '#8bac0f'; b.fillRect(x, y, w, U); let k = 0; lines.forEach((ln, i) => { const vis = ln.slice(0, Math.max(0, shown - k)); k += ln.length + 1; ts(b, vis, x + 5 * U, y + 4 * U + i * 7 * U, '#0f380f', 'left', U); }); b.globalAlpha = 1; } }
      if (M && M.t != null) tx(b, Math.floor(M.t / 60) + ':' + String(Math.floor(M.t % 60)).padStart(2, '0'), px + pw / 2, py + 26 * U, M.t < 10 ? '#ff4040' : '#ffffff', 'center', U, '#202020');
      if (distT > 0) { const a = Math.min(1, distT, (3 - distT) * 3); b.globalAlpha = Math.max(0, a); tx(b, dist0, px + pw / 2, py + ph * 0.66, '#ffffff', 'center', U, '#ff4fa0'); b.globalAlpha = 1; }
      if (msgCar && msgCar.t > 0) ts(b, msgCar.s, px + pw / 2, py + ph * 0.66 + 14 * U, '#ffd23f', 'center', U, '#202020');
      const tg = mTarget(); if (tg) { const z = G.z, sx = (tg.x - G.camL) * z, sy = (tg.y - G.camT) * z, m = 18 * U, inside = sx > px + m && sx < px + pw - m && sy > py + m * 2 && sy < py + ph - m * 3;
        b.fillStyle = tg.col; if (inside) { const bob = Math.sin(G.t * 6) * 3 * U, y = sy - 16 * U + bob; b.beginPath(); b.moveTo(sx - 5 * U, y); b.lineTo(sx + 5 * U, y); b.lineTo(sx, y + 7 * U); b.closePath(); b.fill(); }
        else { const cx = px + pw / 2, cy = py + ph / 2, a = Math.atan2(sy - cy, sx - cx), ex = clamp(sx, px + m, px + pw - m), ey = clamp(sy, py + m * 2, py + ph - m * 3); b.save(); b.translate(ex, ey); b.rotate(a); b.beginPath(); b.moveTo(8 * U, 0); b.lineTo(-5 * U, -6 * U); b.lineTo(-2 * U, 0); b.lineTo(-5 * U, 6 * U); b.closePath(); b.fill(); b.strokeStyle = '#202020'; b.lineWidth = U; b.stroke(); b.restore(); } }
      if (P.ko) { const ar = P.why === 'ARRESTED'; b.globalAlpha = Math.min(1, (3.2 - P.ko) * 2); tx(b, ar ? 'ARRESTED' : 'KNOCKED OUT', px + pw / 2, py + ph * 0.4, ar ? '#5a8aff' : '#ff4040', 'center', 2 * U, '#101010'); b.globalAlpha = 1; return; }
      if (flash > 0) { b.globalAlpha = flash * 0.5; b.fillStyle = '#ff2020'; b.fillRect(px, py, pw, ph); b.globalAlpha = 1; }
      const C = ctl(), circ = (c2, label, on, col) => { b.globalAlpha = on ? 0.9 : 0.55; b.fillStyle = 'rgba(20,10,30,.8)'; b.beginPath(); b.arc(c2.x, c2.y, c2.r + U, 0, TAU); b.fill(); b.fillStyle = col; b.beginPath(); b.arc(c2.x, c2.y, c2.r - U, 0, TAU); b.fill(); b.globalAlpha = 1; ts(b, label, c2.x, c2.y - 2 * U, '#20102a', 'center', U); };
      const nearCar = !P.car && CARS_.some(c => !c.dead && !c.burn && Math.hypot(c.x - P.x, c.y - P.y) < 22);
      if (!G.lastMouse) {
        circ(C.atk, P.car ? 'HORN' : P.w ? 'SHOOT' : 'PUNCH', G.atk != null, '#ff4fa0'); circ(C.car, P.car ? 'EXIT' : 'CAR', P.car || nearCar, nearCar ? '#ffd23f' : '#2ff0e0');
        if (P.car) circ(C.brk, 'BRAKE', G.brk != null, '#fff0d0'); else circ(C.wpn, 'WPN', P.ammo.some((a, i) => i && a > 0), '#fff0d0');
        if (G.mv) { b.globalAlpha = 0.45; b.strokeStyle = '#ffffff'; b.lineWidth = U; b.beginPath(); b.arc(G.mv.cx, G.mv.cy, 24 * U, 0, TAU); b.stroke(); b.fillStyle = '#ffffff'; b.beginPath(); b.arc(G.mv.x, G.mv.y, 8 * U, 0, TAU); b.fill(); b.globalAlpha = 1; }
        else if (G.t - (G.t0 || 0) < 25) ts(b, P.car ? 'DRAG WHERE YOU WANT TO DRIVE' : 'DRAG HERE TO WALK', px + 6 * U, py + ph - 12 * U, 'rgba(255,255,255,.85)', 'left', U, '#202020');
      } else if (G.t - (G.t0 || 0) < 30) { ts(b, P.car ? 'W/S GAS+BRAKE  A/D STEER  SPACE HANDBRAKE  E EXIT' : 'WASD WALK  MOUSE AIM  CLICK SHOOT  E ENTER CAR  Q WEAPON', px + pw / 2, py + ph - 12 * U, 'rgba(255,255,255,.9)', 'center', U, '#202020'); }
    }
    /* ---------- the game object ---------- */
    self = Object.assign({
      sk, hold: true, noVeil: true, title: 'Magic City', how: 'Steal cars, take payphone jobs, stay ahead of the cops.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      layout() { lay(); }, reset() {}, enter() { lay(); },
      bind(c) { G.cvs = c; c.addEventListener('pointerdown', e => { try { c.setPointerCapture && c.setPointerCapture(e.pointerId); } catch (_) {} pDown(e); }); c.addEventListener('pointermove', pMove); c.addEventListener('pointerup', pUp); c.addEventListener('pointercancel', pUp); c.addEventListener('contextmenu', e => e.preventDefault()); },
      key(e) {
        const dn = e.type === 'keydown', code = e.code;
        if (attract) { if (dn && (code === 'Enter' || code === 'Space')) { G.lastMouse = true; startGame(); return true; } return false; }
        if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) { if (dn) G.keys.add(code); else G.keys.delete(code); G.lastMouse = true; return true; }
        if (!dn) return ['KeyE', 'KeyF', 'KeyQ', 'Tab', 'Enter', 'KeyH'].includes(code);
        if (code === 'KeyE' || code === 'KeyF' || code === 'Enter') { enterExit(); return true; } if (code === 'KeyQ' || code === 'Tab') { cycleWep(); return true; }
        if (code === 'KeyH' && P && P.car) { sfx(420, 0.2, 0.04, 'square'); sfx(330, 0.2, 0.035, 'square'); return true; }
        return false;
      },
      tick(dt) {
        if (!MAP) genCity(); G.t += dt; dt = Math.min(dt, 0.04);
        if (attract) { G.camX = 112 * T + Math.sin(G.t * 0.1) * 60; G.camY = 20 * T + ((G.t * 26) % (88 * T)); if (!P) newPlayer(G.camX, G.camY); P.x = G.camX; P.y = G.camY; }
        readInput(); worldTick(dt);
        if (!attract && P) { const o = P.car || P, sp = P.car ? Math.hypot(P.car.vx, P.car.vy) : 0, zt = P.car ? 1 - 0.34 * clamp((sp - 40) / 200, 0, 1) : 1; G.z += (zt - G.z) * Math.min(1, dt * 1.6); const lx = P.car ? P.car.vx * 0.42 : 0, ly = P.car ? P.car.vy * 0.42 : 0; G.camX += (o.x + lx - G.camX) * Math.min(1, dt * 5); G.camY += (o.y + ly - G.camY) * Math.min(1, dt * 5); }
        if (G.atk != null && P && P.car && Math.floor(G.t * 3) !== Math.floor((G.t - dt) * 3)) { sfx(420, 0.15, 0.03, 'square'); for (const p of PEDS) if (Math.hypot(p.x - P.x, p.y - P.y) < 50 && p.kind === 'ped') { p.flee = 2; p.fx = P.x; p.fy = P.y; } }
        const z = G.z; G.camL = Math.round(G.camX - (G.px + G.pw / 2) / z + (shake > 0 ? (Math.random() - 0.5) * shake * 8 : 0)); G.camT = Math.round(G.camY - (G.py + G.ph / 2) / z + (shake > 0 ? (Math.random() - 0.5) * shake * 8 : 0));
        this.score = SV.money; this.best = SV.best;
      },
      draw() {
        lay(); bufs(); if (!MAP) genCity(); const b = G.bc, c = this.ctx;
        const [rw, rh] = drawWorld(); b.imageSmoothingEnabled = G.z < 0.995; b.clearRect(0, 0, G.bw, G.bh); b.drawImage(G.wb, 0, 0, rw, rh, 0, 0, rw * G.z, rh * G.z); b.imageSmoothingEnabled = false;
        drawHUD(b);
        c.save(); c.imageSmoothingEnabled = false; c.drawImage(G.buf, 0, 0, G.bw, G.bh, -this.ox, -this.oy, G.bw * G.s, G.bh * G.s); c.restore();
      },
      _dbg: { G, get P() { return P; }, get CARS() { return CARS_; }, get PEDS() { return PEDS; }, get M() { return M; }, get heat() { return heat; }, set heat(v) { heat = v; }, get ring() { return ring; }, PHONES: () => PHONES, NODES: () => NODES, EDGES: () => EDGES, BLD: () => BLD, startGame, enterExit, startMission, stars, get tod() { return tod; }, set tod(v) { tod = v; }, get HELI() { return HELI; }, SV, FLAM: () => FLAM, spawnTraffic },
    }, MIX);
    G.t0 = 0; return self;
  }
  skin('magiccity', { bg: ['#ff7aa8', '#3a1a5a'], pat: 'none', patc: 'rgba(0,0,0,0)', fg: '#fff0d0', dim: '#ffc0e0', panel: '#2a0a30', pfg: '#fff0d0', dark: true, line: '#2ff0e0', lw: 0, r: 6, pal: ['#ff4fa0', '#2ff0e0', '#ffd23f', '#b36bff'], good: '#2ff0e0', bad: '#ff4040', font: '"Press Start 2P",monospace', fw: 400, fs: 0.62, mono: '"Silkscreen",monospace', mw: 400, ms: 1, veil: 'rgba(42,10,48,.75)', vfg: '#fff0d0', slide: '#2a0a30', sbgc: '#2a0a30', sfg: '#fff0d0', sdim: '#ffc0e0', stag: '#2ff0e0', tsize: 22, tfw: 400, tls: '0', frame: '' });
  NEW_SLIDES.push(mk(makeMiami(SKINS.magiccity), 'Magic City', SKINS.magiccity, 'A 90s-style top-down crime game set in Miami. Steal anything with wheels, answer ringing payphones for jobs, outrun five stars of cops across the causeways, and hunt the ten pink flamingos.', '#miami #topdown #retro #openworld', 24.6e9, 6.1e9, 4.8e9, 'magic'));
