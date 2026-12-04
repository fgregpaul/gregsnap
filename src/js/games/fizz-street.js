  /* ===== Fizz Street: top-down pixel-art weed hustle (inspired by Schedule I, all original names/art).
     A 144x112-tile city (Northtown, Downtown, Westville, Uptown, The Docks) drawn into a pixel buffer. Grow strains in pots
     (soil, water, fertilizer), mix buds with corner-store ingredients to stack effects (rules in ING[].r), package into
     baggies/jars, sell to a customer network (samples unlock friends of friends, texted deals at meet spots), hire dealers,
     buy bigger properties, rank up. Cops walk beats with vision cones, body-search after curfew, chase on heat. Pickpocket
     anyone from behind (timing bar), pawn the loot. Save: gregsnap_fizzstreet_v1. _dbg is the test hook. ===== */
  function makeFizzStreet(sk) {
    const KEY = 'fizzstreet', T = 16, MW = 144, MH = 112, HOURSEC = 25;
    const KF = {"A": "01110100011000111111100011000110001", "B": "11110100011000111110100011000111110", "C": "01110100011000010000100001000101110", "D": "11110100011000110001100011000111110", "E": "11111100001000011110100001000011111", "F": "11111100001000011110100001000010000", "G": "01110100011000010111100011000101111", "H": "10001100011000111111100011000110001", "I": "01110001000010000100001000010001110", "J": "00111000100001000010000101001001100", "K": "10001100101010011000101001001010001", "L": "10000100001000010000100001000011111", "M": "10001110111010110101100011000110001", "N": "10001100011100110101100111000110001", "O": "01110100011000110001100011000101110", "P": "11110100011000111110100001000010000", "Q": "01110100011000110001101011001001101", "R": "11110100011000111110101001001010001", "S": "01111100001000001110000010000111110", "T": "11111001000010000100001000010000100", "U": "10001100011000110001100011000101110", "V": "10001100011000110001100010101000100", "W": "10001100011000110101101011010101010", "X": "10001100010101000100010101000110001", "Y": "10001100010101000100001000010000100", "Z": "11111000010001000100010001000011111", "0": "01110100011001110101110011000101110", "1": "00100011000010000100001000010001110", "2": "01110100010000100010001000100011111", "3": "11111000100010000010000011000101110", "4": "00010001100101010010111110001000010", "5": "11111100001111000001000011000101110", "6": "00110010001000011110100011000101110", "7": "11111000010001000100010000100001000", "8": "01110100011000101110100011000101110", "9": "01110100011000101111000010001001100", ".": "00000000000000000000000000110001100", ":": "00000011000110000000011000110000000", "'": "00100001000100000000000000000000000", "\"": "01010010101010000000000000000000000", "-": "00000000000000011111000000000000000", "!": "00100001000010000100001000000000100", "?": "01110100010000100010001000000000100", "+": "00000001000010011111001000010000000", "/": "00001000010001000100010001000010000", "(": "00010001000100001000010000010000010", ")": "01000001000001000010000100010001000", "·": "00000000000000001100011000000000000", "<": "00001000110011101111001110001100001", ">": "10000110001110011110111001100010000", "{": "00000001000111011111000000000000000", "}": "00000000000000011111011100010000000", "#": "01010111110101001010010101111101010", "&": "01100100101010001000101011001001101", ",": "00000000000000000000011000010001000"};
    const F3 = { '0': [7, 5, 5, 5, 7], '1': [2, 6, 2, 2, 7], '2': [7, 1, 7, 4, 7], '3': [7, 1, 3, 1, 7], '4': [5, 5, 7, 1, 1], '5': [7, 4, 7, 1, 7], '6': [7, 4, 7, 5, 7], '7': [7, 1, 1, 2, 2], '8': [7, 5, 7, 5, 7], '9': [7, 5, 7, 1, 7],
      A: [2, 5, 7, 5, 5], B: [6, 5, 6, 5, 6], C: [3, 4, 4, 4, 3], D: [6, 5, 5, 5, 6], E: [7, 4, 6, 4, 7], F: [7, 4, 6, 4, 4], G: [3, 4, 5, 5, 3], H: [5, 5, 7, 5, 5], I: [7, 2, 2, 2, 7], J: [1, 1, 1, 5, 2], K: [5, 5, 6, 5, 5], L: [4, 4, 4, 4, 7], M: [5, 7, 7, 5, 5], N: [6, 5, 5, 5, 5], O: [2, 5, 5, 5, 2], P: [6, 5, 6, 4, 4], Q: [2, 5, 5, 6, 3], R: [6, 5, 6, 5, 5], S: [3, 4, 2, 1, 6], T: [7, 2, 2, 2, 2], U: [5, 5, 5, 5, 7], V: [5, 5, 5, 5, 2], W: [5, 5, 7, 7, 5], X: [5, 5, 2, 5, 5], Y: [5, 5, 2, 2, 2], Z: [7, 1, 2, 4, 7],
      ' ': [0, 0, 0, 0, 0], '.': [0, 0, 0, 0, 2], ',': [0, 0, 0, 2, 4], ':': [0, 2, 0, 2, 0], '-': [0, 0, 7, 0, 0], '+': [0, 2, 7, 2, 0], '!': [2, 2, 2, 0, 2], '?': [6, 1, 2, 0, 2], '/': [1, 1, 2, 4, 4], "'": [2, 2, 0, 0, 0], '(': [1, 2, 2, 2, 1], ')': [4, 2, 2, 2, 4], '*': [0, 5, 2, 5, 0], '<': [1, 2, 4, 2, 1], '>': [4, 2, 1, 2, 4], '=': [0, 7, 0, 7, 0], '#': [5, 7, 5, 7, 5], '%': [5, 1, 2, 4, 5], '&': [2, 5, 2, 5, 3] };
    KF['$'] = '00100011111010001110001011111000100'; KF[':'] = '00000001000000000000001000000000000';
    F3['$'] = [3, 6, 2, 3, 6]; F3["'"] = [2, 2, 0, 0, 0]; F3['^'] = [2, 5, 0, 0, 0]; F3['@'] = [7, 5, 7, 4, 7];
    const cv = (w, h) => { const o = document.createElement('canvas'); o.width = Math.max(1, w | 0); o.height = Math.max(1, h | 0); return [o, o.getContext('2d')]; };
    const hsh = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const rnd = (a, b) => a + Math.random() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1)), pk = a => a[(Math.random() * a.length) | 0];
    const dst = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const fmt = n => { n = Math.round(n); const s = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (n < 0 ? '-$' : '$') + s; };
    const hh = h => { h = ((h % 24) + 24) % 24; const H = Math.floor(h), M = Math.floor((h - H) * 60 / 10) * 10; return (H % 12 || 12) + ':' + String(M).padStart(2, '0') + (H < 12 ? 'AM' : 'PM'); };
    const hs = h => { h = ((Math.round(h) % 24) + 24) % 24; return (h % 12 || 12) + (h < 12 ? 'AM' : 'PM'); };

    /* ---------- data ---------- */
    const DNAME = ['NORTHTOWN', 'DOWNTOWN', 'WESTVILLE', 'UPTOWN', 'THE DOCKS'], DRANK = [0, 2, 1, 4, 3], DRICH = [1, 1.25, 1.05, 1.6, 1.15];
    // effects: name, value bonus, colour
    const EF = [['CHILL', 0.10, '#8fd0ff'], ['GIGGLY', 0.15, '#ffd23f'], ['MUNCHIES', 0.12, '#ff9a4a'], ['SLEEPY', 0.10, '#9a8aff'], ['FOCUSED', 0.16, '#4ae0c8'], ['ENERGIZED', 0.22, '#c8ff3a'], ['SMOOTH', 0.30, '#e8e8f8'],
      ['SNEAKY', 0.24, '#8a9aa8'], ['EUPHORIC', 0.20, '#ff8ad8'], ['TINGLY', 0.26, '#ff6aa0'], ['ZESTY', 0.28, '#f0ff6a'], ['SPICY', 0.38, '#ff4a3a'], ['GLOWING', 0.34, '#a8ff8a'], ['BRIGHT EYED', 0.40, '#fff6c0'],
      ['ELECTRIC', 0.50, '#5ae8ff'], ['COSMIC', 0.48, '#c06aff'], ['GOLD RUSH', 0.55, '#ffc23a'], ['ANTI-GRAVITY', 0.54, '#9affe8'], ['ZOMBIE', 0.58, '#7ac86a'], ['FOGGY', 0.04, '#a0a0a0'], ['PARANOID', -0.20, '#c84a4a'], ['TOXIC', -0.30, '#6a8a2a']];
    const EI = {}; EF.forEach((e, i) => { EI[e[0]] = i; });
    const ADJ = ['MELLOW', 'GIGGLE', 'SNACK', 'DOZY', 'LASER', 'TURBO', 'SILK', 'SHADOW', 'BLISS', 'BUZZY', 'ZING', 'FIRE', 'GLOW', 'WIDE', 'VOLT', 'GALAXY', 'GOLDEN', 'FLOATY', 'ZOMBIE', 'HAZY', 'SKETCHY', 'SLUDGE'];
    // strains: name, short, seed price, base unit value, grow hours, start effect, rank, leaf colour
    const STR = [
      { n: 'GREG KUSH', s: 'KUSH', p: 10, v: 32, g: 7, fx: 0, r: 0, c: '#5ac84a', c2: '#3a8a2a' },
      { n: 'SOUR GALAXY', s: 'GALAXY', p: 25, v: 44, g: 8, fx: 5, r: 2, c: '#8ad84a', c2: '#5a9a2a' },
      { n: 'GRANDPA PURPLE', s: 'PURPLE', p: 40, v: 56, g: 9, fx: 3, r: 4, c: '#8a5ac8', c2: '#5a3a8a' },
      { n: 'FAZED OG', s: 'OG', p: 65, v: 72, g: 10, fx: 8, r: 6, c: '#c8e84a', c2: '#7a9a2a' }];
    const QN = ['STREET', 'PREMIUM', 'TOP SHELF'], QM = [0.85, 1, 1.3], QC = ['#a8a8a8', '#5ae0ff', '#ffd23f'];
    // ingredients: adds effect a, rules r: [from, to]
    const ING = {
      soda: { n: 'FIZZ SODA', p: 3, a: 'GIGGLY', r: [['CHILL', 'TINGLY'], ['SLEEPY', 'ENERGIZED'], ['FOGGY', 'BRIGHT EYED']], c: '#ff5a7a', rk: 0 },
      banana: { n: 'BANANA', p: 2, a: 'MUNCHIES', r: [['FOCUSED', 'GIGGLY'], ['TINGLY', 'GLOWING'], ['SNEAKY', 'EUPHORIC']], c: '#ffe04a', rk: 0 },
      mint: { n: 'MINT GUM', p: 3, a: 'SMOOTH', r: [['PARANOID', 'CHILL'], ['SPICY', 'ZESTY'], ['ENERGIZED', 'FOCUSED']], c: '#6affc0', rk: 0 },
      coffee: { n: 'ICED COFFEE', p: 4, a: 'ENERGIZED', r: [['SLEEPY', 'FOGGY'], ['GIGGLY', 'BRIGHT EYED'], ['EUPHORIC', 'FOCUSED']], c: '#a8784a', rk: 0 },
      cuke: { n: 'CUCUMBER', p: 2, a: 'CHILL', r: [['ENERGIZED', 'EUPHORIC'], ['PARANOID', 'SNEAKY'], ['FOGGY', 'SMOOTH']], c: '#4ab84a', rk: 0 },
      chili: { n: 'HOT CHILI', p: 5, a: 'SPICY', r: [['SMOOTH', 'ZESTY'], ['MUNCHIES', 'ENERGIZED'], ['GLOWING', 'ELECTRIC']], c: '#e8382a', rk: 1 },
      oil: { n: 'MOTOR OIL', p: 8, a: 'SNEAKY', r: [['CHILL', 'PARANOID'], ['EUPHORIC', 'COSMIC'], ['ZESTY', 'TOXIC']], c: '#3a3a2a', rk: 2 },
      drops: { n: 'COUGH DROPS', p: 5, a: 'FOGGY', r: [['ENERGIZED', 'SLEEPY'], ['ELECTRIC', 'ANTI-GRAVITY'], ['BRIGHT EYED', 'ZOMBIE']], c: '#c84ae8', rk: 2 },
      battery: { n: 'BATTERY', p: 10, a: 'ELECTRIC', r: [['MUNCHIES', 'TINGLY'], ['FOCUSED', 'ZOMBIE'], ['SLEEPY', 'ANTI-GRAVITY']], c: '#e8c83a', rk: 3 },
      honey: { n: 'HONEY', p: 6, a: 'EUPHORIC', r: [['SPICY', 'GLOWING'], ['PARANOID', 'GIGGLY'], ['TOXIC', 'SMOOTH']], c: '#ffb02a', rk: 3 },
      glitter: { n: 'GLITTER', p: 7, a: 'GLOWING', r: [['CHILL', 'EUPHORIC'], ['ELECTRIC', 'COSMIC'], ['SNEAKY', 'GOLD RUSH']], c: '#ff8aff', rk: 4 },
    };
    const IT = {
      pot: { n: 'PLANT POT', st: 10, c: '#c8683a' }, soil: { n: 'SOIL', st: 10, c: '#7a5232', q: 0 }, psoil: { n: 'PREMIUM SOIL', st: 10, c: '#5a3a5a', q: 1 }, gsoil: { n: 'GOLD SOIL', st: 10, c: '#c8a03a', q: 2 },
      fert: { n: 'FERTILIZER', st: 10, c: '#4a8ac8' }, gro: { n: 'SPEED-GRO', st: 10, c: '#4ae86a' }, bag: { n: 'EMPTY BAGGIE', st: 50, c: '#d8e8f0' }, jar: { n: 'EMPTY JAR', st: 20, c: '#a8d8e8' },
      watch: { n: 'WRISTWATCH', st: 10, c: '#c8c8d8', pawn: 45 }, phone: { n: 'PHONE', st: 10, c: '#2a2a3a', pawn: 70 }, ring: { n: 'DIAMOND RING', st: 10, c: '#f0f0ff', pawn: 120 }, chain: { n: 'GOLD CHAIN', st: 10, c: '#ffc83a', pawn: 170 },
    };
    STR.forEach((s, i) => { IT['seed' + i] = { n: s.n + ' SEED', st: 20, c: s.c }; });
    Object.keys(ING).forEach(k => { IT['i_' + k] = { n: ING[k].n, st: 20, c: ING[k].c }; });
    const RANKS = ['STREET RAT', 'CORNER KID', 'PEDDLER', 'HUSTLER', 'BAGMAN', 'SUPPLIER', 'SHOT CALLER', 'BLOCK BOSS', 'KINGPIN', 'LEGEND'];
    const RXP = [0, 120, 400, 900, 1700, 2900, 4600, 7000, 10500, 15000];
    const UNL = [['GREG KUSH SEEDS', 'NORTHTOWN CUSTOMERS'], ['FERTILIZER, JARS, HOT CHILI', 'WESTVILLE CUSTOMERS'], ['SOUR GALAXY SEEDS', 'PREMIUM SOIL, MOTOR OIL, COUGH DROPS', 'DOWNTOWN CUSTOMERS', 'HIRE BENJI'],
      ['SPEED-GRO, BATTERY, HONEY', 'THE BUNGALOW', 'DOCKS CUSTOMERS'], ['GRANDPA PURPLE SEEDS', 'GLITTER', 'UPTOWN CUSTOMERS', 'HIRE MOLLY'], ['GOLD SOIL', 'THE BARN'], ['FAZED OG SEEDS', 'HIRE RAY'], ['CUSTOMERS PAY +5%'], ['CUSTOMERS PAY +10%'], ['CUSTOMERS PAY +15%']];
    // properties: name, price, rank, building size, station layout (relative tiles; door is at w>>1 on the bottom row)
    const PROPS_DEF = [
      { n: 'MOTEL ROOM', p: 0, r: 0, w: 7, h: 6, st: [['bed', 1, 1], ['bed2', 2, 1], ['sink', 4, 1], ['stash', 5, 1], ['mix', 1, 3], ['pot', 4, 3], ['pot', 5, 3], ['pack', 1, 4]] },
      { n: 'STORAGE SHED', p: 800, r: 1, w: 9, h: 7, st: [['sink', 1, 1], ['stash', 2, 1], ['pot', 4, 1], ['pot', 5, 1], ['pot', 6, 1], ['pot', 7, 1], ['mix', 1, 3], ['pack', 7, 3]] },
      { n: 'THE BUNGALOW', p: 3500, r: 3, w: 11, h: 8, st: [['bed', 1, 1], ['bed2', 2, 1], ['sink', 4, 1], ['stash', 5, 1], ['mix', 7, 1], ['pack', 9, 1], ['pot', 1, 3], ['pot', 2, 3], ['pot', 3, 3], ['pot', 4, 3], ['pot', 6, 3], ['pot', 7, 3], ['pot', 8, 3], ['pot', 9, 3]] },
      { n: 'THE BARN', p: 9000, r: 5, w: 14, h: 9, st: [['sink', 1, 1], ['stash', 2, 1], ['bed', 4, 1], ['bed2', 5, 1], ['mix', 9, 1], ['mix', 10, 1], ['pack', 11, 1], ['pack', 12, 1], ['pot', 1, 3], ['pot', 2, 3], ['pot', 3, 3], ['pot', 4, 3], ['pot', 5, 3], ['pot', 8, 3], ['pot', 9, 3], ['pot', 10, 3], ['pot', 11, 3], ['pot', 12, 3], ['pot', 1, 5], ['pot', 2, 5], ['pot', 3, 5], ['pot', 10, 5], ['pot', 11, 5], ['pot', 12, 5]] }];
    const SHOPDEF = {
      mart: { n: 'CORNER MART', open: [7, 23], it: [['i_soda', 3], ['i_banana', 2], ['i_mint', 3], ['i_coffee', 4], ['i_cuke', 2], ['i_chili', 5, 1], ['i_honey', 6, 3]] },
      haze: { n: 'HAZE HUT', open: [9, 26], it: [['bag', 1], ['jar', 4, 1]] },
      hard: { n: 'BOLT & BARROW', open: [7, 21], it: [['pot', 20], ['soil', 10], ['fert', 15, 1], ['psoil', 30, 2], ['gro', 25, 3], ['gsoil', 60, 5], ['up_can', 80]] },
      pill: { n: 'PILLBOX PHARMACY', open: [8, 22], it: [['i_drops', 5, 2], ['i_coffee', 4], ['i_mint', 3], ['i_glitter', 7, 4]] },
      gas: { n: "GAS 'N' GO", open: [0, 24], it: [['i_soda', 3], ['i_coffee', 4], ['i_oil', 8, 2], ['i_battery', 10, 3], ['i_chili', 5, 1]] },
      umkt: { n: 'UPTOWN MARKET', open: [8, 21], it: [['i_honey', 6, 3], ['i_glitter', 7, 4], ['i_cuke', 2], ['i_banana', 2], ['i_mint', 3]] },
      pawn: { n: 'LUCKY PAWN', open: [9, 22], it: [['up_pack', 300], ['up_shoes', 150], ['up_board', 250]] },
      seeds: { n: 'MOSSY', open: [10, 27], it: [['seed0', 10], ['seed1', 25, 2], ['seed2', 40, 4], ['seed3', 65, 6]] },
    };
    const UPS = { up_can: ['BIG WATERING CAN', 'HOLDS 10 WATERINGS'], up_pack: ['BIG BACKPACK', '+6 BAG SLOTS'], up_shoes: ['RUNNING SHOES', 'RUN LONGER'], up_board: ['SKATEBOARD', 'MOVE A LOT FASTER'] };
    const DEALDEF = [{ n: 'BENJI', r: 2, p: 600, d: 0 }, { n: 'MOLLY', r: 4, p: 2000, d: 2 }, { n: 'RAY', r: 6, p: 5000, d: 4 }];
    const CNAMES = [['KYLE', 'TASHA', 'RUDY', 'MARCO', 'JEN', 'BIG LOU', 'PETE', 'DANA'], ['PRIYA', 'VICTOR', 'CHAD', 'MONIQUE', 'ALAN', 'SOFIA', 'DEREK', 'YUKI'], ['HANK', 'BECKY', 'TYLER', 'LORRAINE', 'CODY', 'ROSA', 'EARL', 'MISSY'], ['PRESTON', 'VANESSA', 'CHARLES', 'MARGO', 'STERLING', 'BIANCA'], ['SAL', 'IVAN', 'DMITRI', 'LENA', 'OTIS', 'FISH']];
    const DPREF = [[0, 1, 2, 3, 5, 19, 9, 4], [4, 5, 6, 13, 14, 7, 10, 12], [0, 2, 3, 1, 8, 11, 9, 6], [6, 8, 12, 15, 16, 17, 13, 10], [7, 11, 14, 18, 5, 15, 9, 17]];

    /* ---------- tiles ---------- */
    const GR = 0, RD = 1, SW = 2, PZ = 3, FL = 4, TF = 5, WL = 6, WA = 7, BR = 8, DT = 9, LT = 10, DK = 11, TR = 12, FN = 13, DR = 14, BS = 15, CP = 16, FD = 17, PL = 18, SN = 19, CT = 20;
    const SOLID_T = [0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 0];
    const VX = [8, 32, 56, 80, 104], HY = [8, 30, 52, 74, 96], DOCKX = 131;
    const BXS = [[11, 30], [35, 54], [59, 78], [83, 102], [107, 113]], BYS = [[11, 28], [33, 50], [55, 72], [77, 94], [99, 109]];
    const distOf = (tx, ty) => tx >= 115 ? 4 : ty >= 52 ? (tx >= 56 ? 3 : 2) : (tx >= 56 ? 1 : 0);
    let MAP = null, SOL, BID, RF, PW, BLD, PROPS, LAMPS, SPOTS, SHOPS, PROPB, STATIONS, START, COPHQ, PEDTILES, DEALSPOT, MOSSY, WALKT, MINI = null;
    const tAt = (x, y) => (x < 0 || y < 0 || x >= MW || y >= MH) ? TR : MAP[y * MW + x];

    function genWorld() {
      const R = mulberry(4207), pick = a => a[(R() * a.length) | 0];
      MAP = new Uint8Array(MW * MH); SOL = new Uint8Array(MW * MH); BID = new Int16Array(MW * MH); RF = new Uint8Array(MW * MH);
      BLD = []; PROPS = []; LAMPS = []; SPOTS = []; SHOPS = []; PROPB = []; STATIONS = [];
      const S = (x, y, v) => { if (x >= 0 && y >= 0 && x < MW && y < MH) MAP[y * MW + x] = v; }, A = tAt;
      const fill = (x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) S(x, y, v); };
      const prop = (k, x, y, o) => { const p = Object.assign({ k, x, y, w: 1, h: 1, solid: true }, o || {}); PROPS.push(p); return p; };
      fill(0, 0, MW - 1, MH - 1, GR);
      for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (x < 6 || y < 6 || y >= 110) { const r = R(); S(x, y, r < 0.5 ? TR : r < 0.6 ? BS : GR); }
      fill(116, 0, 121, MH - 1, WA); fill(141, 0, MW - 1, MH - 1, WA); fill(115, 0, 115, MH - 1, DK); fill(122, 0, 122, MH - 1, DK);
      const ROADS = []; VX.forEach(c => ROADS.push({ o: 'v', c, a: HY[0], b: HY[4] + 1 })); HY.forEach(c => ROADS.push({ o: 'h', c, a: VX[0], b: 139 })); ROADS.push({ o: 'v', c: DOCKX, a: HY[0], b: HY[4] + 1 });
      const land = t => t !== WA && t !== RD && t !== BR;
      for (const r of ROADS) for (let k = r.a - 1; k <= r.b + 2; k++) for (const o of [-1, 2]) { const x = r.o === 'v' ? r.c + o : k, y = r.o === 'v' ? k : r.c + o; if (land(A(x, y))) S(x, y, SW); else if (A(x, y) === WA && r.o === 'h' && x > 114 && x < 123) S(x, y, BR); }
      for (const r of ROADS) for (let k = r.a; k <= r.b + 1; k++) for (const o of [0, 1]) { const x = r.o === 'v' ? r.c + o : k, y = r.o === 'v' ? k : r.c + o, t = A(x, y); S(x, y, t === WA || t === BR ? BR : RD); RF[y * MW + x] |= r.o === 'v' ? 1 : 2; }
      const bld = (x, y, w, h, o) => {
        const b = Object.assign({ x, y, w, h, fh: 1, id: BLD.length, roof: '#8a8a92', wall: '#c8b8a0', style: 'flat' }, o || {}); if (b.dx == null) b.dx = w >> 1;
        BLD.push(b); b.door = { x: x + b.dx, y: y + h - 1 };
        for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) { BID[yy * MW + xx] = b.id + 1; const edge = xx === x || yy === y || xx === x + w - 1 || yy === y + h - 1; S(xx, yy, !b.enter || edge ? WL : (b.floor || FL)); }
        if (b.enter) S(b.door.x, b.door.y, DR);
        return b;
      };
      const RCOL = ['#7a4a3a', '#5a5a6a', '#6a4a5a', '#3a5a6a', '#7a6a4a', '#4a6a4a'], WCOL = ['#c88a6a', '#d8c8a8', '#a8b8c8', '#c8a8a8', '#b8c8a8', '#e8d8b8', '#9a8a7a'];
      const TCOL = ['#8a96a8', '#7a8898', '#9aa4b0', '#6a7a8a', '#a8a8b0'], GCOL = ['#6aa8d8', '#5a98c8', '#7ab8d8', '#4a88b8'];
      const lamp = (x, y) => LAMPS.push({ x: x * T + 8, y: y * T + 8 });
      const randRow = (xs, xe, y, h, style) => {
        let x = xs; while (x <= xe) { let w = Math.min(xe - x + 1, 4 + ((R() * 5) | 0)); if (xe - x + 1 - w < 4 && xe - x + 1 - w > 0) w = xe - x + 1; if (w < 3) { x += w; continue; }
          if (style === 'down') bld(x, y, w, h, { fh: 2, roof: TCOL[(R() * TCOL.length) | 0], wall: GCOL[(R() * GCOL.length) | 0], style: 'tower' });
          else if (style === 'dock') bld(x, y, w, h, { fh: 2, roof: pick(['#8a6a4a', '#6a7a8a', '#9a5a3a']), wall: pick(['#a8a090', '#8a9aa0']), style: 'ware' });
          else bld(x, y, w, h, { fh: 1, roof: RCOL[(R() * RCOL.length) | 0], wall: WCOL[(R() * WCOL.length) | 0], style: R() < 0.5 ? 'brick' : 'flat' });
          x += w + (R() < 0.35 ? 1 : 0); }
      };
      const town = (bx, by, style, specials) => { // two rows of buildings with an alley; specials: [{row:'A'|'B', x, w, o}]
        const [x0, x1] = BXS[bx], [y0, y1] = BYS[by]; fill(x0, y0, x1, y1, PZ);
        for (const row of ['A', 'B']) { const y = row === 'A' ? y0 : y0 + 10, h = row === 'A' ? 8 : y1 - y0 - 9; let x = x0; const sp = (specials || []).filter(s => s.row === row).sort((a, b) => a.x - b.x);
          for (const s of sp) { const sx = x0 + s.x, sh = s.h || h, sy = row === 'A' ? y + h - sh : y + h - sh; if (sx - 1 >= x) randRow(x, sx - 1, y, h, style); const b = bld(sx, sy, s.w, sh, s.o); s.b = b; x = sx + s.w; if (sh < h) fill(sx, y, sx + s.w - 1, sy - 1, PZ); }
          if (x <= x1) randRow(x, x1, y, h, style); }
        for (let x = x0 + 2; x < x1; x += 6) lamp(x, y0 + 8);
      };
      const houses = (bx, by, up) => {
        const [x0, x1] = BXS[bx], [y0, y1] = BYS[by], wd = x1 - x0 + 1; fill(x0, y0, x1, y1, GR);
        const lots = []; for (let ly = y0; ly + 8 <= y1 + 1; ly += 9) for (let lx = x0; lx + 9 <= x1 + 1; lx += up ? wd : 10) lots.push([lx, ly]);
        if (wd < 10) lots.length = 0, lots.push([x0, y0], [x0, y0 + 9]);
        for (const [lx, ly] of lots) {
          if (up && wd >= 18) { const b = bld(lx + 2, ly + 1, 9, 6, { roof: pick(['#e8e0d0', '#d8d0c0', '#c8b8a8', '#a8b8c8']), wall: pick(['#f8f0e0', '#f0e8f0', '#e8f0f8']), style: 'villa' }); fill(lx + 12, ly + 2, lx + 16, ly + 4, PL); fill(lx + 11, ly + 1, lx + 17, ly + 1, BS); fill(lx + 11, ly + 5, lx + 17, ly + 5, PZ); for (let k = lx; k < lx + wd; k += 2) if (R() < 0.6) S(k, ly + 8 > y1 ? y1 : ly + 8, BS); fill(lx + 6, ly + 7, lx + 6, ly + 8, PZ); continue; }
          const hw = wd < 10 ? 6 : 6, hx = lx + (wd < 10 ? 1 : 2); bld(hx, ly + 1, hw, 5, { roof: RCOL[(R() * RCOL.length) | 0], wall: WCOL[(R() * WCOL.length) | 0], style: 'house' });
          fill(hx + 3, ly + 6, hx + 3, ly + 8, DT); if (R() < 0.6) S(lx + (R() < 0.5 ? 0 : 9), ly + 2 + ((R() * 5) | 0), TR); if (R() < 0.5) S(hx + 6 < x1 ? hx + 7 : lx, ly + 7, BS); if (R() < 0.4) for (let k = lx; k < lx + 3; k++) S(k, ly + 8, FN);
        }
      };
      const park = (bx, by, name) => {
        const [x0, x1] = BXS[bx], [y0, y1] = BYS[by], cx = (x0 + x1) >> 1, cy = (y0 + y1) >> 1; fill(x0, y0, x1, y1, GR); fill(cx - 1, y0, cx, y1, DT); fill(x0, cy, x1, cy + 1, DT);
        fill(cx - 3, cy - 2, cx + 2, cy + 3, PZ); prop('fountain', cx - 1, cy, { w: 2, h: 2 }); SPOTS.push({ n: name, x: cx * T, y: (cy + 3) * T + 8, d: distOf(cx, cy) });
        for (let k = 0; k < 26; k++) { const x = x0 + ((R() * (x1 - x0 + 1)) | 0), y = y0 + ((R() * (y1 - y0 + 1)) | 0); if (A(x, y) === GR && Math.abs(x - cx) > 3 && Math.abs(y - cy) > 3) S(x, y, R() < 0.7 ? TR : BS); }
        prop('bench', cx - 3, cy - 3, { solid: false }); prop('bench', cx + 2, cy + 4, { solid: false }); lamp(cx - 3, cy + 3); lamp(cx + 2, cy - 2);
        return { cx, cy, x0, y0, x1, y1 };
      };
      const lot = (x0, y0, x1, y1) => { fill(x0, y0, x1, y1, LT); for (let x = x0 + 1; x <= x1 - 1; x += 2) for (const y of [y0, y1 - 1]) if (R() < 0.55) prop('pcar', x, y, { w: 1, h: 2, col: pick(['#c83a3a', '#3a6ac8', '#e8e8e8', '#2a2a2a', '#3aa85a', '#e8c83a', '#8a3ac8']), v: true }); };
      /* --- Northtown --- */
      { const [x0, x1] = BXS[0], [y0, y1] = BYS[0]; fill(x0, y0, x1, y1, PZ);
        bld(x0, y0, 11, 8, { roof: '#a85a4a', wall: '#e8c898', style: 'motel', sign: 'SUNSET MOTEL' });
        const m = bld(x0 + 12, y0 + 2, 7, 6, { enter: true, prop: 0, roof: '#a85a4a', wall: '#e8c898', style: 'motel', floor: CP, sign: 'ROOM 6' }); PROPB[0] = m;
        lot(x0, y0 + 10, x1, y1); SPOTS.push({ n: 'MOTEL LOT', x: (x0 + 10) * T, y: (y0 + 14) * T, d: 0 }); lamp(x0 + 4, y0 + 9); lamp(x0 + 14, y0 + 9); lamp(x1, y0 + 14);
        START = { x: (m.door.x) * T + 8, y: (m.door.y + 1) * T + 8 }; }
      town(1, 0, 'north', [{ row: 'B', x: 1, w: 8, h: 6, o: { enter: true, shop: 'mart', roof: '#3a6a8a', wall: '#e8e8e0', floor: TF, sign: 'CORNER MART', awn: '#e83a3a' } }, { row: 'B', x: 12, w: 7, h: 6, o: { enter: true, shop: 'haze', roof: '#4a3a5a', wall: '#6a5a8a', floor: CP, sign: 'HAZE HUT', awn: '#5ac84a' } }]);
      town(0, 1, 'north', [{ row: 'A', x: 6, w: 9, h: 7, o: { enter: true, prop: 1, roof: '#6a6a5a', wall: '#a8a890', style: 'shed', sign: 'STORAGE' } }, { row: 'B', x: 0, w: 8, h: 6, o: { roof: '#4a6a8a', wall: '#d8e8f0', sign: 'SPIN CITY LAUNDRY', awn: '#3a8ae8' } }, { row: 'B', x: 11, w: 8, h: 6, o: { enter: true, shop: 'pawn', roof: '#5a4a2a', wall: '#c8a868', floor: FL, sign: 'LUCKY PAWN', awn: '#e8c83a' } }]);
      { const b = BLD.find(q => q.prop === 1); PROPB[1] = b; MOSSY = { x: (b.x - 2) * T + 8, y: (b.y + b.h) * T + 8 }; SPOTS.push({ n: 'BACK ALLEY', x: (b.x + b.w + 2) * T, y: (b.y + b.h) * T + 8, d: 0 }); prop('dumpster', b.x - 6, b.y + b.h, { w: 2, h: 1 }); }
      SPOTS.push({ n: 'LAUNDROMAT', x: (BXS[0][0] + 4) * T, y: (BYS[1][1] + 1) * T + 8, d: 0 });
      { const p = park(1, 1, 'RUST PARK'); fill(p.x0 + 1, p.y0 + 1, p.x0 + 6, p.y0 + 5, PZ); prop('hoop', p.x0 + 3, p.y0 + 1, { solid: false }); DEALSPOT = [{ x: (p.cx + 3) * T, y: (p.cy - 4) * T }]; }
      /* --- Downtown --- */
      town(2, 0, 'down', [{ row: 'B', x: 6, w: 9, h: 8, o: { roof: '#d8dce8', wall: '#3a5aa8', fh: 2, style: 'police', sign: 'POLICE' } }]);
      { const b = BLD[BLD.length - 1].sign === 'POLICE' ? BLD[BLD.length - 1] : BLD.find(q => q.sign === 'POLICE'); COPHQ = { x: b.door.x * T + 8, y: (b.door.y + 1) * T + 8 }; }
      town(3, 0, 'down', [{ row: 'B', x: 7, w: 8, h: 8, o: { roof: '#c8c0a8', wall: '#e8e0c8', fh: 2, style: 'bank', sign: 'CITY BANK' } }]);
      town(2, 1, 'down', [{ row: 'B', x: 1, w: 9, h: 6, o: { enter: true, shop: 'hard', roof: '#c86a2a', wall: '#e8d8b8', floor: FL, sign: 'BOLT & BARROW', awn: '#e86a2a' } }, { row: 'B', x: 12, w: 7, h: 6, o: { enter: true, shop: 'pill', roof: '#e8e8f0', wall: '#ffffff', floor: TF, sign: 'PILLBOX', awn: '#3ac86a' } }]);
      { const [x0, x1] = BXS[3], [y0, y1] = BYS[1], cx = (x0 + x1) >> 1, cy = (y0 + y1) >> 1; fill(x0, y0, x1, y1, PZ); prop('bigfountain', cx - 2, cy - 1, { w: 4, h: 3 }); SPOTS.push({ n: 'CITY PLAZA', x: cx * T, y: (cy + 3) * T, d: 1 });
        for (let x = x0 + 1; x < x1; x += 4) { S(x, y0 + 1, BS); S(x, y1 - 1, BS); } for (const [bx, by] of [[cx - 5, cy - 3], [cx + 4, cy - 3], [cx - 5, cy + 3], [cx + 4, cy + 3]]) prop('bench', bx, by, { solid: false }); for (let x = x0 + 2; x < x1; x += 5) { lamp(x, y0 + 3); lamp(x, y1 - 3); } }
      for (const by of [0, 1]) { const [x0, x1] = BXS[4], [y0, y1] = BYS[by]; fill(x0, y0, x1, y1, PZ); bld(x0, y0, 7, 8, { fh: 2, roof: TCOL[by + 1], wall: GCOL[by], style: 'tower' }); bld(x0, y0 + 10, 7, y1 - y0 - 9, { fh: 2, roof: TCOL[by + 2], wall: GCOL[by + 1], style: 'tower' }); }
      /* --- Westville --- */
      houses(0, 2, false);
      { const [x0, x1] = BXS[1], [y0, y1] = BYS[2]; fill(x0, y0, x1, y1, GR); houses(1, 2, false); fill(x0, y0 + 9, x1, y1, LT); for (let x = x0; x <= x1; x++) for (let y = y0 + 9; y <= y1; y++) { BID[y * MW + x] = 0; }
        for (let k = BLD.length - 1; k >= 0; k--) { const b = BLD[k]; if (b.x >= x0 && b.x <= x1 && b.y >= y0 + 9 && b.y <= y1) BLD.splice(k, 1); }
        const g = bld(x0 + 1, y1 - 5, 8, 6, { enter: true, shop: 'gas', roof: '#e8e8e8', wall: '#e83a3a', floor: TF, sign: "GAS 'N' GO", awn: '#e8c83a' });
        fill(x0 + 11, y0 + 11, x1 - 1, y0 + 13, PZ); for (const x of [x0 + 12, x0 + 15, x0 + 18]) prop('pump', x, y0 + 12); prop('canopy', x0 + 11, y0 + 11, { w: x1 - x0 - 11, h: 3, solid: false, over: true });
        SPOTS.push({ n: "GAS 'N' GO", x: (x0 + 13) * T, y: (y1 - 1) * T, d: 2 }); lamp(x0 + 10, y1); lamp(x1, y0 + 10); }
      { houses(0, 3, false); const [x0, x1] = BXS[0], [y0, y1] = BYS[3]; for (let k = BLD.length - 1; k >= 0; k--) { const b = BLD[k]; if (b.x >= x0 + 9 && b.x <= x1 && b.y >= y0 + 8 && b.y <= y1) { for (let yy = b.y; yy < b.y + b.h; yy++) for (let xx = b.x; xx < b.x + b.w; xx++) { BID[yy * MW + xx] = 0; } BLD.splice(k, 1); } }
        fill(x0 + 9, y0 + 9, x1, y1, GR); const b = bld(x0 + 9, y1 - 7, 11, 8, { enter: true, prop: 2, roof: '#5a7a9a', wall: '#e8d8c0', style: 'house', floor: FL, sign: 'FOR SALE' }); PROPB[2] = b; fill(x0 + 9, y0 + 9, x1, y0 + 9, FN); S(x1, y0 + 11, TR); }
      { houses(1, 3, false); }
      for (let k = 0; k < BLD.length; k++) BLD[k].id = k;
      /* trailer park + farm (south strip) */
      { const [x0, x1] = BXS[0], [y0, y1] = BYS[4]; fill(x0, y0, x1, y1, DT); for (let y = y0 + 1; y + 3 <= y1; y += 5) for (let x = x0 + 1; x + 6 <= x1; x += 8) bld(x, y, 6, 3, { roof: pick(['#d8d8d0', '#c8d8e0', '#e8d8b8', '#b8c8b0']), wall: pick(['#a8b8c0', '#c8b8a0']), style: 'trailer' });
        SPOTS.push({ n: 'TRAILER PARK', x: (x0 + 8) * T, y: (y0 + 4) * T + 8, d: 2 }); DEALSPOT.push({ x: (x0 + 15) * T, y: (y0 + 9) * T }); lamp(x0 + 7, y0 + 4); }
      { const [x0, x1] = BXS[1], [y0, y1] = BYS[4]; fill(x0, y0, x1, y1, FD); fill(x0, y0, x0 + 14, y0, DT); fill(x0, y0, x0, y1, FN); fill(x1, y0, x1, y1, FN);
        const b = bld(x0 + 3, y0 + 1, 14, 9, { enter: true, prop: 3, roof: '#a83a2a', wall: '#c84a3a', style: 'barn', floor: DT, sign: 'FOR SALE' }); PROPB[3] = b; fill(x0 + 1, y1, x1 - 1, y1, DT); fill(b.door.x, b.door.y + 1, b.door.x, y1, DT); }
      /* --- Uptown --- */
      town(2, 2, 'north', [{ row: 'B', x: 5, w: 9, h: 6, o: { enter: true, shop: 'umkt', roof: '#3a5a4a', wall: '#f0e8d8', floor: TF, sign: 'UPTOWN MARKET', awn: '#2a8a5a' } }]);
      { const b = BLD.find(q => q.shop === 'umkt'); SPOTS.push({ n: 'UPTOWN MARKET', x: b.door.x * T + 40, y: (b.door.y + 2) * T, d: 3 }); }
      houses(3, 2, true); houses(2, 3, true);
      { const [x0, x1] = BXS[3], [y0, y1] = BYS[3]; fill(x0, y0, x1, y1, GR); fill(x0 + 1, y0 + 1, x1 - 1, y0 + 7, CT); fill(x0 + 1, y0 + 10, x1 - 1, y0 + 16, CT); for (let x = x0; x <= x1; x++) { S(x, y0, FN); S(x, y0 + 8, FN); S(x, y0 + 9, FN); S(x, y1, FN); } for (const x of [x0 + 5, x0 + 15]) { S(x, y0 + 8, GR); S(x, y0 + 9, GR); } S(x0 + 10, y1, GR); S(x0 + 10, y0, GR);
        prop('net', x0 + 1, y0 + 4, { w: x1 - x0 - 1, h: 1, solid: false }); prop('net', x0 + 1, y0 + 13, { w: x1 - x0 - 1, h: 1, solid: false }); SPOTS.push({ n: 'TENNIS CLUB', x: (x0 + 5) * T + 8, y: (y0 + 8) * T + 8, d: 3 }); }
      for (const by of [2, 3, 4]) { const [x0, x1] = BXS[4], [y0, y1] = BYS[by]; fill(x0, y0, x1, y1, GR); bld(x0, y0 + 1, 7, 6, { roof: '#e8e0d0', wall: '#f8f0e0', style: 'villa' }); if (y1 - y0 > 12) bld(x0, y0 + 10, 7, 6, { roof: '#c8b8a8', wall: '#f0e8f0', style: 'villa' }); }
      { const x0 = BXS[2][0], x1 = BXS[3][1], [y0, y1] = BYS[4]; fill(x0, y0, x1, y1, GR); for (let k = 0; k < 7; k++) { const cx = x0 + 4 + k * 6, cy = y0 + 2 + ((k * 7) % 6); for (let yy = -1; yy <= 1; yy++) for (let xx = -2; xx <= 2; xx++) if (Math.abs(xx) + Math.abs(yy) < 3) S(cx + xx, cy + yy, SN); }
        for (let yy = y0 + 5; yy <= y0 + 8; yy++) for (let xx = x0 + 18; xx <= x0 + 25; xx++) if ((xx - x0 - 21.5) ** 2 / 16 + (yy - y0 - 6.5) ** 2 / 4 < 1) S(xx, yy, WA);
        for (let k = 0; k < 30; k++) { const x = x0 + ((R() * (x1 - x0)) | 0), y = y0 + ((R() * (y1 - y0)) | 0); if (A(x, y) === GR) S(x, y, TR); }
        const cb = bld(x1 - 9, y0, 9, 6, { roof: '#2a5a3a', wall: '#f0e8d8', style: 'villa', sign: 'GOLF CLUB' }); fill(cb.x, cb.y + 6, cb.x + 8, cb.y + 7, PZ); SPOTS.push({ n: 'GOLF CLUB', x: (cb.door.x) * T + 8, y: (cb.y + 7) * T + 8, d: 3 }); prop('flag', x0 + 9, y0 + 7, { solid: false }); prop('flag', x0 + 30, y0 + 3, { solid: false }); }
      /* --- Docks --- */
      for (let by = 0; by < 5; by++) { const [y0, y1] = BYS[by];
        for (const [x0, x1] of [[123, 129], [134, 140]]) { fill(x0, y0, x1, y1, DK);
          if (x0 === 134 && by === 2) { SPOTS.push({ n: 'PIER 9', x: 138 * T, y: (y0 + 8) * T, d: 4 }); prop('crane', 136, y0 + 2, { w: 3, h: 3 }); DEALSPOT.push({ x: 135 * T, y: (y0 + 12) * T }); continue; }
          if (by === 4) { for (let x = x0; x <= x1; x += 3) prop('crate', x, y0 + 2 + ((x * 3) % 4)); continue; }
          bld(x0, y0, x1 - x0 + 1, 8, { fh: 2, roof: pick(['#8a6a4a', '#6a7a8a', '#9a5a3a', '#5a6a5a']), wall: pick(['#a8a090', '#8a9aa0', '#b0a080']), style: 'ware' });
          for (let y = y0 + 10; y <= y1 - 1; y += 3) prop('container', x0 + ((y * 7) % 2), y, { w: 4, h: 2, col: pick(['#c83838', '#3878c8', '#38a858', '#e8a828', '#e86828']) }); } }
      SPOTS.push({ n: 'CANAL WALK', x: 122 * T + 8, y: 62 * T, d: 4 });
      for (let y = 4; y < MH - 4; y += 7) { lamp(115, y); lamp(122, y + 3); }
      /* street lamps on sidewalks */
      for (const r of ROADS) for (let k = r.a + 3; k <= r.b; k += 6) { const x = r.o === 'v' ? r.c - 1 : k, y = r.o === 'v' ? k : r.c - 1; if (A(x, y) === SW && !RF[y * MW + x]) LAMPS.push({ x: x * T + 3, y: y * T + 8, st: 1 }); }
      BLD.forEach((b, k) => { b.id = k; });
      // interiors: stations + shop counters
      for (const b of BLD) { if (!b.enter) continue;
        if (b.prop != null) { const D = PROPS_DEF[b.prop]; D.st.forEach(([k, rx, ry]) => { const p = prop(k, b.x + rx, b.y + ry, { b: b.id, pr: b.prop }); if (k === 'pot') { p.pi = STATIONS.filter(s => s.k === 'pot' && s.pr === b.prop).length; } STATIONS.push(p); }); }
        if (b.shop) { const y = b.y + 2; for (let x = b.x + 1; x <= b.x + b.w - 2; x++) prop('counter', x, y, { b: b.id, cnt: true }); SHOPS.push({ k: b.shop, b, x: (b.x + 2) * T + 8, y: (b.y + 1) * T + 8 }); prop('shelf', b.x + 1, b.y + b.h - 2, { b: b.id }); prop('shelf', b.x + b.w - 2, b.y + b.h - 2, { b: b.id }); }
      }
      SHOPS.push({ k: 'seeds', b: null, x: MOSSY.x, y: MOSSY.y, npc: true });
      for (const b of BLD) for (let yy = b.y; yy < b.y + b.h; yy++) for (let xx = b.x; xx < b.x + b.w; xx++) BID[yy * MW + xx] = b.id + 1;
      // solids, ped walk graph
      for (let i = 0; i < MW * MH; i++) SOL[i] = SOLID_T[MAP[i]];
      for (const p of PROPS) if (p.solid) for (let yy = p.y; yy < p.y + p.h; yy++) for (let xx = p.x; xx < p.x + p.w; xx++) if (xx >= 0 && yy >= 0 && xx < MW && yy < MH) SOL[yy * MW + xx] = 1;
      PW = new Uint8Array(MW * MH); PEDTILES = []; WALKT = [];
      const isS = (x, y) => tAt(x, y) === SW;
      for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const i = y * MW + x, t = MAP[i]; let ok = !SOL[i] && !BID[i] && (t === SW || t === PZ || t === DT || t === DK || (t === BR && !RF[i]));
        if (!ok && RF[i] && RF[i] !== 3) { if (RF[i] === 1) { const a = (RF[i - 1] & 1) ? x - 1 : x; ok = isS(a - 1, y) && isS(a - 2, y) && isS(a + 2, y) && isS(a + 3, y); } else { const a = (RF[i - MW] & 2) ? y - 1 : y; ok = isS(x, a - 1) && isS(x, a - 2) && isS(x, a + 2) && isS(x, a + 3); } }
        if (ok) { PW[i] = 1; if (t === SW || t === PZ) PEDTILES.push(i); } if (!SOL[i] && !BID[i] && t !== WA) WALKT.push(i); }
      MINI = null;
    }
    /* ---------- art: tiles ---------- */
    let ATL = null;
    function atlas() {
      if (ATL) return ATL; const [o, c] = cv(21 * 16, 4 * 16); ATL = o;
      for (let t = 0; t < 21; t++) for (let v = 0; v < 4; v++) {
        const X = t * 16, Y = v * 16, r = mulberry(t * 31 + v * 7 + 1);
        const px = (x, y, col) => { c.fillStyle = col; c.fillRect(X + x, Y + y, 1, 1); }, rc = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(X + x, Y + y, w, h); };
        const base = col => rc(0, 0, 16, 16, col), spk = (n, cols) => { for (let k = 0; k < n; k++) px((r() * 16) | 0, (r() * 16) | 0, cols[(r() * cols.length) | 0]); };
        const grass = () => { base('#5c9e3f'); spk(20, ['#4e8c34', '#6cb04c', '#548f38', '#64a646']); if (v === 3) { px(4, 5, '#ffe86a'); px(11, 10, '#ffffff'); px(12, 10, '#ffffff'); } };
        switch (t) {
          case GR: grass(); break;
          case RD: base('#3c3e46'); spk(16, ['#35373e', '#44464e', '#393b42']); break;
          case SW: base('#b8b2a4'); rc(0, 15, 16, 1, '#a39d8f'); rc(15, 0, 1, 16, '#a39d8f'); rc(0, 7, 16, 1, v & 1 ? '#aca698' : '#b8b2a4'); spk(6, ['#c4beb0', '#aaa496']); break;
          case PZ: base('#cfc6b2'); rc(0, 0, 8, 8, '#c4bba6'); rc(8, 8, 8, 8, '#c4bba6'); spk(5, ['#d8d0bc', '#bab19c']); break;
          case FL: base('#a8703e'); for (let k = 0; k < 4; k++) { rc(0, k * 4 + 3, 16, 1, '#8e5c32'); rc((k * 5 + v * 3) % 14, k * 4, 1, 3, '#8e5c32'); } spk(4, ['#b47a46']); break;
          case TF: base('#ece8dc'); rc(0, 0, 8, 8, '#d8d2c2'); rc(8, 8, 8, 8, '#d8d2c2'); break;
          case WL: base('#4e3e36'); rc(0, 0, 16, 2, '#6a5648'); rc(0, 14, 16, 2, '#3e302a'); break;
          case WA: base('#2e6ea6'); for (let k = 0; k < 4; k++) rc(((k * 5 + v * 4) % 13), (k * 4 + 1 + v) % 16, 3, 1, '#4a8ac0'); spk(3, ['#2a6298']); break;
          case BR: base('#8c877c'); for (let k = 0; k < 16; k += 4) rc(k, 0, 1, 16, '#7a756a'); spk(4, ['#9a958a']); break;
          case DT: base('#a8865a'); spk(18, ['#96764e', '#b8966a', '#8a6a44']); break;
          case LT: base('#47494f'); spk(10, ['#41434a', '#4d4f56']); break;
          case DK: base('#8c6c46'); for (let k = 0; k < 16; k += 4) rc(k, 0, 1, 16, '#74583a'); rc(((v * 4) + 2) % 16, 0, 1, 16, '#7e6040'); px(2, 3, '#5a4a3a'); px(10, 12, '#5a4a3a'); break;
          case TR: grass(); c.fillStyle = 'rgba(20,50,20,.45)'; c.beginPath(); c.ellipse(X + 8, Y + 12, 7, 3, 0, 0, TAU); c.fill(); break;
          case FN: grass(); for (const x of [1, 8, 14]) rc(x, 3, 2, 11, '#7a5a3a'); rc(0, 5, 16, 2, '#a8845a'); rc(0, 10, 16, 2, '#a8845a'); rc(0, 5, 16, 1, '#c8a47a'); break;
          case DR: base('#6a4a2a'); rc(3, 4, 10, 8, '#a83a3a'); rc(4, 5, 8, 6, '#c84a4a'); break;
          case BS: grass(); c.fillStyle = '#2e6a28'; c.beginPath(); c.ellipse(X + 8, Y + 10, 7, 5, 0, 0, TAU); c.fill(); c.fillStyle = '#3e8a34'; c.beginPath(); c.ellipse(X + 8, Y + 8, 7, 6, 0, 0, TAU); c.fill(); spk(0, []); for (let k = 0; k < 7; k++) px(3 + ((r() * 10) | 0), 4 + ((r() * 6) | 0), '#5aa848'); break;
          case CP: base('#7a3e4e'); for (let y = 1; y < 16; y += 4) for (let x = (y >> 2) & 1 ? 1 : 3; x < 16; x += 4) px(x, y, '#8e5262'); break;
          case FD: base('#6a4a2e'); for (let y = 1; y < 16; y += 4) { rc(0, y + 2, 16, 1, '#563a22'); for (let x = 1; x < 16; x += 3) { px(x, y, '#4ea83a'); px(x + 1, y + 1, '#3a8a2a'); px(x, y + 1, '#6ac84a'); } } break;
          case PL: base('#4ec0e8'); for (let k = 0; k < 4; k++) rc((k * 6 + v * 3) % 12, (k * 4 + 2) % 16, 4, 1, '#8ae0f8'); break;
          case SN: base('#e2d094'); spk(14, ['#d4c284', '#ece0a8']); break;
          case CT: base('#3a8a6a'); spk(8, ['#348060', '#40946e']); break;
        }
      }
      return ATL;
    }
    /* ---------- art: characters ---------- */
    const SKIN = ['#f2cfa8', '#e0b088', '#c88a5a', '#a86a42', '#7a4a2a', '#5a3a22'], HAIR = ['#2a1a10', '#4a2a1a', '#8a5a2a', '#d8b86a', '#1a1a1a', '#a83a2a', '#e8e8e8', '#6a4aa8'];
    const SHIRT = ['#e83a3a', '#3a6ae8', '#3ac86a', '#e8c83a', '#e8e8e8', '#2a2a2a', '#c84ae8', '#e8883a', '#4ac8e8', '#8a5a3a', '#e86aa8', '#5a8a3a'], PANTS = ['#3a4a7a', '#2a2a32', '#8a7a5a', '#4a5a8a', '#5a4a3a', '#6a6a72'];
    function mkLook(R, o) { const r = R || Math.random; const l = Object.assign({ sk: SKIN[(r() * SKIN.length) | 0], hr: HAIR[(r() * HAIR.length) | 0], hs: (r() * 6) | 0, sh: SHIRT[(r() * SHIRT.length) | 0], pa: PANTS[(r() * PANTS.length) | 0], so: r() < 0.5 ? '#2a2a2a' : '#e8e8e8', cap: SHIRT[(r() * SHIRT.length) | 0] }, o || {}); l.key = [l.sk, l.hr, l.hs, l.sh, l.pa, l.so, l.cap, l.cop ? 1 : 0].join(''); return l; }
    const SPR = new Map();
    function charSprite(L, dir, fr) {
      const key = L.key + dir + fr; let o = SPR.get(key); if (o) return o; if (SPR.size > 900) SPR.clear();
      const [cc, c] = cv(12, 18); o = cc; SPR.set(key, o);
      const p = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x + 1, y + 1, w, h); };
      const side = dir === 1 || dir === 2; if (dir === 1) { c.translate(12, 0); c.scale(-1, 1); }
      const lg = fr === 1 ? 1 : fr === 2 ? -1 : 0;
      // legs + shoes
      if (side) { p(3 + (lg > 0 ? 1 : 0), 11, 2, 3 - (lg < 0 ? 1 : 0), L.pa); p(5 - (lg > 0 ? 1 : 0), 11, 2, 3 - (lg > 0 ? 1 : 0), L.pa); p(3 + (lg > 0 ? 1 : 0), 14 - (lg < 0 ? 1 : 0), 3, 1, L.so); p(5 - (lg > 0 ? 1 : 0), 14 - (lg > 0 ? 1 : 0), 3, 1, L.so); }
      else { p(2, 11, 6, 1, L.pa); p(2, 12, 3, lg > 0 ? 1 : 2, L.pa); p(5, 12, 3, lg < 0 ? 1 : 2, L.pa); p(2, lg > 0 ? 13 : 14, 3, 1, L.so); p(5, lg < 0 ? 13 : 14, 3, 1, L.so); }
      // body
      if (side) { p(3, 7, 4, 4, L.sh); p(4 + (lg > 0 ? 1 : lg < 0 ? -1 : 0), 8, 2, 3, L.cop ? '#22306a' : shadeC(L.sh, -0.18)); p(4 + (lg > 0 ? 1 : lg < 0 ? -1 : 0), 10, 2, 1, L.sk); }
      else { p(2, 7, 6, 4, L.sh); p(1, 7 + (lg > 0 ? 1 : 0), 1, 3, L.sh); p(8, 7 + (lg < 0 ? 1 : 0), 1, 3, L.sh); p(1, 10 + (lg > 0 ? 1 : 0), 1, 1, L.sk); p(8, 10 + (lg < 0 ? 1 : 0), 1, 1, L.sk); if (L.cop) { p(dir === 3 ? 3 : 6, 8, 1, 1, '#ffd23f'); p(2, 10, 6, 1, '#1a1a22'); } if (L.pk) p(dir === 3 ? 2 : 1, 7, dir === 3 ? 6 : 1, dir === 3 ? 4 : 2, L.pk); }
      // head
      if (side) { p(3, 2, 5, 5, L.sk); p(6, 4, 1, 1, '#1a1a1a'); p(7, 5, 1, 1, shadeC(L.sk, -0.15)); }
      else { p(2, 2, 6, 5, L.sk); if (dir === 0) { p(3, 4, 1, 1, '#1a1a1a'); p(6, 4, 1, 1, '#1a1a1a'); p(4, 6, 2, 1, shadeC(L.sk, -0.2)); } }
      // hair / hats
      const hr = L.hr, hs = L.cop ? 3 : L.hs, capc = L.cop ? '#1e2a5a' : L.cap;
      if (hs === 0) { if (side) { p(3, 1, 5, 2, hr); p(3, 3, 2, 2, hr); } else { p(2, 1, 6, 2, hr); if (dir === 3) p(2, 3, 6, 3, hr); else { p(2, 3, 1, 1, hr); p(7, 3, 1, 1, hr); } } }
      else if (hs === 1) { if (side) { p(3, 1, 5, 2, hr); p(2, 3, 3, 5, hr); } else { p(2, 1, 6, 2, hr); p(1, 3, 1, 5, hr); p(8, 3, 1, 5, hr); if (dir === 3) p(2, 3, 6, 5, hr); } }
      else if (hs === 2) { if (dir === 3 || side) p(side ? 3 : 2, 2, side ? 2 : 6, 1, shadeC(L.sk, -0.1)); }
      else if (hs === 3) { if (side) { p(3, 1, 5, 2, capc); p(7, 3, 2, 1, shadeC(capc, -0.25)); p(3, 3, 1, 2, hr); } else { p(2, 1, 6, 2, capc); if (dir === 0) p(2, 3, 6, 1, shadeC(capc, -0.25)); else p(2, 3, 6, 2, hr); } if (L.cop && !side) p(4, 1, 2, 1, '#ffd23f'); }
      else if (hs === 4) { if (side) { p(3, 0, 5, 3, capc); p(3, 3, 5, 1, shadeC(capc, -0.2)); } else { p(2, 0, 6, 3, capc); p(2, 3, 6, 1, shadeC(capc, -0.2)); p(4, -1, 2, 1, shadeC(capc, 0.2)); if (dir === 3) p(2, 4, 6, 2, hr); } }
      else { if (side) { p(2, 0, 6, 3, hr); p(2, 3, 3, 3, hr); } else { p(1, 0, 8, 3, hr); p(1, 3, 1, 3, hr); p(8, 3, 1, 3, hr); if (dir === 3) p(1, 3, 8, 4, hr); } }
      return o;
    }
    function shadeC(hex, k) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; if (k < 0) { r *= 1 + k; g *= 1 + k; b *= 1 + k; } else { r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; } return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
    function carSprite(col, dir, cop) {
      const key = 'car' + col + dir + (cop ? 1 : 0); let o = SPR.get(key); if (o) return o;
      const vert = dir === 1 || dir === 3, [cc, c] = cv(vert ? 11 : 19, vert ? 19 : 11); o = cc; SPR.set(key, o);
      c.save(); if (dir === 0) { c.translate(19, 0); c.rotate(Math.PI / 2); } else if (dir === 2) { c.translate(0, 11); c.rotate(-Math.PI / 2); } else if (dir === 1) { c.translate(11, 19); c.rotate(Math.PI); }
      const p = (x, y, w, h, cl) => { c.fillStyle = cl; c.fillRect(x, y, w, h); };
      p(1, 1, 9, 17, shadeC(col, -0.35)); p(1, 2, 9, 15, col); p(0, 4, 1, 3, '#1a1a1a'); p(10, 4, 1, 3, '#1a1a1a'); p(0, 13, 1, 3, '#1a1a1a'); p(10, 13, 1, 3, '#1a1a1a');
      p(2, 4, 7, 3, '#2a3a5a'); p(3, 4, 2, 1, '#6a8ab8'); p(2, 13, 7, 2, '#2a3a5a'); p(2, 7, 7, 6, shadeC(col, 0.15)); p(2, 1, 2, 1, '#fff2a0'); p(7, 1, 2, 1, '#fff2a0'); p(2, 17, 2, 1, '#e83a3a'); p(7, 17, 2, 1, '#e83a3a');
      if (cop) { p(2, 9, 3, 2, '#e82a2a'); p(6, 9, 3, 2, '#2a5ae8'); p(1, 2, 9, 2, '#1a1a2a'); }
      c.restore(); return o;
    }
    /* ---------- art: icons ---------- */
    function icon(c, k, x, y) {
      const p = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(x + a, y + b, w, h); };
      if (!k) return; const kind = k[0] === 'b' && k[1] === ':' ? 'bud' : k[0] === 'g' && k[1] === ':' ? 'bagp' : k[0] === 'j' && k[1] === ':' ? 'jarp' : k;
      const prod = kind === 'bud' || kind === 'bagp' || kind === 'jarp' ? PRODS()[k.slice(2)] : null, leaf = prod ? STR[prod.s].c : '#5ac84a', leaf2 = prod ? STR[prod.s].c2 : '#3a8a2a';
      if (kind === 'bud') { p(2, 1, 4, 6, leaf2); p(1, 2, 6, 4, leaf); p(3, 2, 1, 1, '#e8ffd0'); p(5, 4, 1, 1, '#ff9a4a'); p(2, 5, 1, 1, '#e8ffd0'); }
      else if (kind === 'bagp') { p(1, 1, 6, 7, '#d8e8f0'); p(1, 1, 6, 1, '#e83a3a'); p(2, 3, 4, 4, leaf); p(3, 4, 1, 1, leaf2); }
      else if (kind === 'jarp') { p(1, 0, 6, 2, '#2a2a2a'); p(1, 2, 6, 6, '#a8d8e8'); p(2, 3, 4, 4, leaf); p(2, 2, 1, 5, '#e8f8ff'); }
      else if (kind === 'bag') { p(1, 1, 6, 7, '#d8e8f0'); p(1, 1, 6, 1, '#e83a3a'); p(2, 3, 1, 4, '#ffffff'); }
      else if (kind === 'jar') { p(1, 0, 6, 2, '#2a2a2a'); p(1, 2, 6, 6, '#a8d8e8'); p(2, 2, 1, 5, '#e8f8ff'); }
      else if (kind.startsWith('seed')) { const s = STR[+kind[4]]; p(1, 1, 6, 7, '#e8d8b8'); p(1, 1, 6, 2, s.c2); p(3, 4, 2, 3, '#7a5a2a'); p(3, 4, 1, 1, '#a8885a'); }
      else if (kind === 'soil' || kind === 'psoil' || kind === 'gsoil') { p(1, 1, 6, 7, IT[kind].c); p(1, 1, 6, 1, shadeC(IT[kind].c, 0.3)); p(2, 3, 4, 2, '#3a2a1a'); }
      else if (kind === 'pot') { p(1, 2, 6, 1, '#e8885a'); p(1, 3, 6, 4, '#c8683a'); p(2, 7, 4, 1, '#a8582a'); }
      else if (kind === 'fert' || kind === 'gro') { p(2, 0, 4, 2, '#e8e8e8'); p(1, 2, 6, 6, IT[kind].c); p(2, 4, 4, 1, '#ffffff'); }
      else if (kind.startsWith('i_')) { const g = ING[kind.slice(2)], cl = g.c; if (kind === 'i_banana') { p(1, 5, 2, 2, cl); p(2, 3, 2, 3, cl); p(4, 1, 2, 3, cl); p(5, 0, 1, 1, '#5a3a1a'); } else if (kind === 'i_cuke') { p(2, 1, 4, 7, cl); p(3, 2, 1, 4, '#8ae86a'); } else if (kind === 'i_chili') { p(4, 0, 1, 2, '#3a8a2a'); p(3, 2, 3, 3, cl); p(2, 5, 2, 2, cl); p(1, 7, 1, 1, cl); } else if (kind === 'i_battery') { p(2, 0, 4, 1, '#8a8a8a'); p(1, 1, 6, 7, '#2a2a2a'); p(1, 1, 6, 3, cl); } else if (kind === 'i_glitter') { p(2, 0, 4, 2, '#e8e8e8'); p(1, 2, 6, 6, cl); p(2, 3, 1, 1, '#ffffff'); p(5, 5, 1, 1, '#ffffff'); p(3, 6, 1, 1, '#ffff8a'); } else if (kind === 'i_honey') { p(2, 0, 4, 2, '#a8682a'); p(1, 2, 6, 6, cl); p(2, 3, 1, 3, '#ffe08a'); } else if (kind === 'i_mint') { p(0, 2, 8, 4, cl); p(1, 3, 6, 2, '#e8fff0'); } else { p(2, 0, 4, 1, '#c8c8c8'); p(1, 1, 6, 7, cl); p(2, 3, 4, 2, '#ffffff'); } }
      else if (kind === 'watch') { p(3, 0, 2, 8, '#5a4a3a'); p(1, 2, 6, 4, '#c8c8d8'); p(2, 3, 4, 2, '#f8f8ff'); p(4, 3, 1, 1, '#1a1a1a'); }
      else if (kind === 'phone') { p(2, 0, 5, 8, '#2a2a3a'); p(3, 1, 3, 5, '#5ab8e8'); }
      else if (kind === 'ring') { p(2, 3, 4, 1, '#ffc83a'); p(1, 4, 1, 3, '#ffc83a'); p(6, 4, 1, 3, '#ffc83a'); p(2, 7, 4, 1, '#ffc83a'); p(3, 1, 2, 2, '#e8f8ff'); }
      else if (kind === 'chain') { for (let i = 0; i < 6; i++) p(1 + i, 2 + Math.abs(3 - i), 1, 1, '#ffc83a'); p(3, 6, 2, 2, '#ffe08a'); }
      else if (kind === 'cash') { p(0, 2, 8, 5, '#3a8a3a'); p(1, 3, 6, 3, '#6ac86a'); p(3, 3, 2, 3, '#2a6a2a'); }
      else { p(1, 1, 6, 6, '#888888'); }
    }
    const isProd = k => k && k[1] === ':', prodOf = k => isProd(k) ? k.slice(2) : null, unitsOf = k => k[0] === 'j' ? 5 : 1;
    function itemName(k) { if (isProd(k)) { const P = PRODS()[k.slice(2)]; return (P ? P.n : '???') + (k[0] === 'b' ? ' (BUD)' : k[0] === 'g' ? ' BAGGIE' : ' JAR'); } if (UPS[k]) return UPS[k][0]; return IT[k] ? IT[k].n : k.toUpperCase(); }
    function glowC(col, r) { const key = 'glow' + col + r; let o = SPR.get(key); if (o) return o; const [cc, c] = cv(r * 2, r * 2); const g = c.createRadialGradient(r, r, 0, r, r, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, r * 2, r * 2); SPR.set(key, cc); return cc; }
    /* ---------- state ---------- */
    let ST = null, CUST = [], NPCS = [], CARS = [], P = null, self = null;
    const PRODS = () => (ST ? ST.prods : {});
    const G = { t: 0, s: 2, bw: 1, bh: 1, buf: null, bc: null, camX: 0, camY: 0, camL: 0, camT: 0, cache: new Map(), keys: new Set(), mv: null, use: null, run: null, menus: [], toasts: [], heat: 0, lost: 0, pick: null, search: null, arrestT: 0, hint: null, lastMouse: false, pff: null, pffT: 0, pffTile: -1, mode: 'title', hourMark: -1, saveT: 0, fx: [], wins: [], tut: 0, flash: 0, shake: 0, siren: 0 };
    const DIRV = [[0, 1], [-1, 0], [1, 0], [0, -1]], MD2S = [2, 0, 1, 3], MDV = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    const QUEST = [['PLANT A SEED IN A POT AT YOUR MOTEL ROOM', () => ST.pots.some(a => a.some(p => p.s >= 0)), 20],
      ['WATER IT WITH THE WATERING CAN', () => ST.pots.some(a => a.some(p => p.s >= 0 && p.w > 0)), 20],
      ['WAIT FOR IT TO GROW, THEN HARVEST', () => ST.stats.harv > 0, 40],
      ['PACK BUDS INTO BAGGIES AT THE PACKING TABLE', () => ST.stats.packed > 0, 30],
      ['SELL TO A CUSTOMER. CHECK YOUR PHONE FOR TEXTS', () => ST.stats.sold > 0, 60],
      ['MIX A NEW PRODUCT AT THE MIXING TABLE', () => ST.stats.mixes > 0, 60],
      ['UNLOCK A NEW CUSTOMER WITH A FREE SAMPLE', () => ST.stats.samples > 0, 100],
      ['BUY THE STORAGE SHED IN NORTHTOWN', () => ST.own[1], 250]];
    function newState() {
      return { v: 1, money: 150, day: 1, hr: 7.5, xp: 0, inv: [['seed0', 3], ['soil', 2], ['bag', 10], ['i_banana', 2]], stash: [], can: 5, own: [1, 0, 0, 0], bed: 0,
        pots: PROPS_DEF.map((D, k) => D.st.filter(s => s[0] === 'pot').map(() => ({ has: k === 0 ? 1 : 0, soil: -1, s: -1, g: 0, w: 0, fert: 0, gro: 0 }))),
        prods: {}, cust: CUST.map((c, i) => ({ u: i < 2 ? 1 : 0, aff: i < 2 ? 35 : 0, add: 0, cd: i === 0 ? 0 : ri(3, 9), samp: -9, bt: 0, dl: -1 })), offers: [], msgs: [], oid: 1,
        dealers: DEALDEF.map(() => ({ h: 0, inv: [], cash: 0, cust: [] })), up: {}, stats: { sold: 0, earned: 0, picks: 0, units: 0, arrests: 0, harv: 0, packed: 0, mixes: 0, samples: 0 }, quest: 0, pos: null, wp: null, unread: 0 };
    }
    function load() { const s = QG.load(KEY, null); if (s && s.v === 1 && s.cust && s.cust.length === CUST.length) { const b = newState(); ST = Object.assign(b, s); ST.stats = Object.assign(b.stats, s.stats || {}); return true; } return false; }
    function save() { if (!ST || G.mode !== 'play') return; ST.pos = P ? [Math.round(P.x), Math.round(P.y)] : null; QG.save(KEY, ST); }
    function initCustomers() {
      const R = mulberry(777); CUST = []; let id = 0; const byD = [[], [], [], [], []];
      CNAMES.forEach((names, d) => names.forEach(n => { const pool = DPREF[d].slice(), pr = []; while (pr.length < 3) pr.push(pool.splice((R() * pool.length) | 0, 1)[0]);
        const c = { id, n, d, look: mkLook(R), pref: pr, minQ: d === 3 ? (R() < 0.5 ? 2 : 1) : d === 1 ? (R() < 0.4 ? 1 : 0) : (R() < 0.15 ? 1 : 0), bud: [[50, 130], [110, 260], [70, 190], [220, 560], [90, 240]][d], fr: [] }; CUST.push(c); byD[d].push(id); id++; }));
      const link = (a, b) => { if (a === b || CUST[a].fr.includes(b)) return; CUST[a].fr.push(b); CUST[b].fr.push(a); };
      byD.forEach(L => { for (let k = 0; k + 1 < L.length; k++) link(L[k], L[k + 1]); for (let k = 0; k < 2; k++) link(L[(R() * L.length) | 0], L[(R() * L.length) | 0]); });
      const order = [0, 2, 1, 4, 3]; for (let k = 0; k + 1 < order.length; k++) { const A = byD[order[k]], B = byD[order[k + 1]]; link(A[A.length - 1], B[0]); link(A[(R() * A.length) | 0], B[1]); }
    }
    const rank = () => { let r = 0; for (let i = 0; i < RXP.length; i++) if (ST.xp >= RXP[i]) r = i; return r; };
    const payB = () => 1 + Math.max(0, rank() - 6) * 0.05;
    function addXP(n) { const r0 = rank(); ST.xp += Math.round(n); const r1 = rank(); if (r1 > r0) { toast('RANK UP: ' + RANKS[r1], '#ffd23f', 4); msg(-1, 'NEW RANK: ' + RANKS[r1] + '. UNLOCKED: ' + UNL[r1].join(', ')); sfx(660, 0.12, 0.05, 'square'); setTimeout(() => sfx(880, 0.2, 0.05, 'square'), 120); } }
    function toast(s, col, t) { const last = G.toasts[G.toasts.length - 1]; if (last && last.s.replace(/ X\d+$/, '') === s) { last.n = (last.n || 1) + 1; last.s = s + ' X' + last.n; last.t = t || 2.6; return; } G.toasts.push({ s, col: col || '#ffffff', t: t || 2.6, a: 0 }); if (G.toasts.length > 4) G.toasts.shift(); }
    function msg(from, s, oid) { ST.msgs.unshift({ f: from, s, o: oid || 0, d: ST.day, h: ST.hr }); if (ST.msgs.length > 60) ST.msgs.length = 60; ST.unread++; if (from >= 0 || from === -2) { toast('TEXT FROM ' + (from === -2 ? 'UNCLE NICK' : CUST[from].n), '#8affc8'); sfx(1200, 0.05, 0.04, 'square'); setTimeout(() => sfx(1500, 0.06, 0.04, 'square'), 90); } }
    /* inventory */
    const slots = () => 10 + (ST.up.up_pack ? 6 : 0);
    const stackOf = k => isProd(k) ? (k[0] === 'j' ? 10 : 20) : IT[k] ? IT[k].st : 10;
    const cnt = (arr, k) => { let n = 0; for (const s of arr) if (s[0] === k) n += s[1]; return n; };
    function canAdd(arr, k, n, max) { const st = stackOf(k); let room = 0; for (const s of arr) if (s[0] === k) room += st - s[1]; room += Math.max(0, (max == null ? 999 : max) - arr.length) * st; return room >= n; }
    function addTo(arr, k, n, max) { const st = stackOf(k); for (const s of arr) if (s[0] === k && s[1] < st) { const a = Math.min(n, st - s[1]); s[1] += a; n -= a; if (!n) return 0; } while (n > 0 && (max == null || arr.length < max)) { const a = Math.min(n, st); arr.push([k, a]); n -= a; } return n; }
    function takeFrom(arr, k, n) { if (cnt(arr, k) < n) return false; for (let i = arr.length - 1; i >= 0 && n > 0; i--) { if (arr[i][0] !== k) continue; const a = Math.min(n, arr[i][1]); arr[i][1] -= a; n -= a; if (!arr[i][1]) arr.splice(i, 1); } return true; }
    const have = k => cnt(ST.inv, k), give = (k, n) => { const left = addTo(ST.inv, k, n, slots()); if (left) toast('BAG FULL - ' + left + ' LEFT BEHIND', '#ff6a5a'); return n - left; }, take = (k, n) => takeFrom(ST.inv, k, n);
    /* products */
    function unitVal(Pp) { let m = 1; Pp.fx.forEach(e => { m += EF[e][1]; }); return Math.max(5, Math.round(STR[Pp.s].v * m * QM[Pp.q])); }
    function nameFor(s, fx, q) { let n; if (fx.length === 1 && fx[0] === STR[s].fx) n = STR[s].n; else { let b = fx[fx.length - 1]; fx.forEach(e => { if (EF[e][1] > EF[b][1]) b = e; }); n = ADJ[b] + ' ' + STR[s].s; } n += q === 1 ? '+' : q === 2 ? '++' : '';
      const used = new Set(Object.values(ST.prods).map(p => p.n)); if (!used.has(n)) return n; for (let k = 2; k < 99; k++) if (!used.has(n + ' ' + k)) return n + ' ' + k; return n; }
    function getProd(s, q, fx) { const id = s + '.' + q + '.' + fx.slice().sort((a, b) => a - b).join('-'); let Pp = ST.prods[id]; if (!Pp) { Pp = { id, s, q, fx: fx.slice(), n: nameFor(s, fx, q), ask: 0, l: 1 }; Pp.ask = unitVal(Pp); ST.prods[id] = Pp; G.isNew = Pp; } return Pp; }
    function mixFx(fx, k) { const g = ING[k], out = fx.slice(); for (const [a, b] of g.r) { const ia = EI[a], ib = EI[b], j = out.indexOf(ia); if (fx.includes(ia) && j >= 0 && !out.includes(ib)) out[j] = ib; } const ad = EI[g.a]; if (!out.includes(ad) && out.length < 6) out.push(ad); return out; }
    const units = (arr, pid) => cnt(arr, 'g:' + pid) + cnt(arr, 'j:' + pid) * 5;
    function takeUnits(pid, n) { if (units(ST.inv, pid) < n) return false; let j = cnt(ST.inv, 'j:' + pid), g = cnt(ST.inv, 'g:' + pid); let tj = Math.min(j, Math.floor(n / 5)), rest = n - tj * 5; if (rest > g) { tj++; rest = 0; } take('j:' + pid, tj); take('g:' + pid, Math.min(g, rest)); return true; }
    const matchN = (ci, Pp) => Pp.fx.reduce((a, e) => a + (CUST[ci].pref.includes(e) ? 1 : 0), 0);
    function willing(ci, Pp) { const c = CUST[ci], s = ST.cust[ci], m = matchN(ci, Pp); return unitVal(Pp) * (0.8 + 0.22 * m) * (Pp.q >= c.minQ ? 1 : 0.55) * DRICH[c.d] * (0.9 + s.aff / 500) * (1 + s.add * 0.3) * payB(); }
    function bestProd(ci, pool) { let best = null, bs = -1e9; for (const Pp of pool) { const w = willing(ci, Pp); if (Pp.ask > w * 1.5) continue; const sc = matchN(ci, Pp) * 1.5 + (Pp.q >= CUST[ci].minQ ? 1 : -1) - Math.max(0, Pp.ask / w - 1) * 3 + Math.random() * 0.4; if (sc > bs) { bs = sc; best = Pp; } } return best; }
    /* ---------- world population ---------- */
    function onPed(R) { for (let k = 0; k < 200; k++) { const i = PEDTILES[(R() * PEDTILES.length) | 0]; if (i != null) return { x: (i % MW) * T + 8, y: ((i / MW) | 0) * T + 8 }; } return { x: START.x, y: START.y }; }
    function npc(kind, x, y, look, o) { const n = Object.assign({ kind, x, y, dir: 0, md: 1, tx: x, ty: y, mv: false, anim: 0, look, area: -1, sp: 26 + Math.random() * 10, say: null, sayT: 0, pocket: null, pday: -1, alarm: 0, stop: 0, act: true, wake: 6 + Math.random() * 2.5, bed: 21 + Math.random() * 4, ci: -1 }, o || {}); NPCS.push(n); return n; }
    function populate() {
      NPCS = []; CARS = []; const R = mulberry(31337);
      for (let k = 0; k < 74; k++) { const p = onPed(R); npc('ped', p.x, p.y, mkLook(R)); }
      CUST.forEach(c => { let p = null; for (let k = 0; k < 300; k++) { const q = onPed(R); if (distOf((q.x / T) | 0, (q.y / T) | 0) === c.d) { p = q; break; } } p = p || onPed(R); npc('cust', p.x, p.y, c.look, { ci: c.id, area: c.d, sp: 24 + R() * 8, wake: 7 + R() * 2, bed: 22 + R() * 3 }); });
      const beats = [0, 0, 1, 1, 2, 3, 4, 1];
      beats.forEach((d, k) => { let p = null; for (let j = 0; j < 300; j++) { const q = onPed(R); if (distOf((q.x / T) | 0, (q.y / T) | 0) === d) { p = q; break; } } p = p || onPed(R); npc('cop', p.x, p.y, mkLook(R, { cop: true, sh: '#2a3a8a', pa: '#1a2040', so: '#1a1a1a' }), { area: d, sp: 30, st: 'patrol', cd: 0, seen: 0 }); });
      SHOPS.forEach(s => { if (s.npc) npc('mossy', s.x, s.y, mkLook(R, { sh: '#3a5a2a', hs: 4, cap: '#5a8a3a', pa: '#3a3a2a' }), { sp: 0 }); else npc('keeper', s.x, s.y, mkLook(R), { sp: 0, shop: s.k }); });
      DEALDEF.forEach((D, i) => { const sp = DEALSPOT[i]; npc('dealer', sp.x + 8, sp.y + 8, mkLook(R, { hs: 3, cap: ['#e83a3a', '#e86aa8', '#2a2a2a'][i] }), { sp: 0, di: i }); });
      for (let k = 0; k < 16; k++) spawnCar(R);
    }
    function spawnCar(R, near) {
      for (let k = 0; k < 400; k++) { const x = (R() * MW) | 0, y = (R() * MH) | 0, i = y * MW + x; if (!(MAP[i] === RD) || RF[i] === 3 || !RF[i]) continue;
        if (near && Math.hypot(x * T - P.x, y * T - P.y) < 260) continue;
        let dir, cx = x * T + 8, cy = y * T + 8; if (RF[i] === 1) { const left = (RF[i - 1] & 1) === 0; dir = left ? 1 : 3; } else { const top = (RF[i - MW] & 2) === 0; dir = top ? 2 : 0; }
        CARS.push({ x: cx, y: cy, dir, v: 0, max: 50 + R() * 25, col: ['#c83a3a', '#3a6ac8', '#e8e8e8', '#2a2a2a', '#3aa85a', '#e8c83a', '#8a3ac8', '#e8883a', '#6ac8e8'][(R() * 9) | 0], inX: false, turn: null }); return; }
    }
    /* flow fields */
    const FF = new Map();
    function bfs(ti, d) { d.fill(-1); const q = new Int32Array(MW * MH); let h = 0, tl = 0; d[ti] = 0; q[tl++] = ti; while (h < tl) { const i = q[h++], x = i % MW, nd = d[i] + 1; if (nd > 30000) break; const ns = [x > 0 ? i - 1 : -1, x < MW - 1 ? i + 1 : -1, i - MW, i + MW]; for (const j of ns) { if (j < 0 || j >= MW * MH || d[j] >= 0 || SOL[j]) continue; d[j] = nd; q[tl++] = j; } } return d; }
    function field(ti) { let f = FF.get(ti); if (f) return f; if (FF.size > 20) FF.delete(FF.keys().next().value); f = bfs(ti, new Int16Array(MW * MH)); FF.set(ti, f); return f; }
    function stepField(n, f, sp, dt) {
      const tx = (n.x / T) | 0, ty = (n.y / T) | 0, i = ty * MW + tx; let best = i, bd = f[i] < 0 ? 1e9 : f[i];
      for (const j of [i - 1, i + 1, i - MW, i + MW]) if (j >= 0 && j < MW * MH && f[j] >= 0 && f[j] < bd) { bd = f[j]; best = j; }
      const gx = best === i ? n.gx : (best % MW) * T + 8, gy = best === i ? n.gy : ((best / MW) | 0) * T + 8; if (gx == null) return false;
      return moveTo(n, gx, gy, sp, dt);
    }
    function moveTo(n, gx, gy, sp, dt) { const dx = gx - n.x, dy = gy - n.y, d = Math.hypot(dx, dy); if (d < 1) { n.mv = false; return true; } const s = Math.min(d, sp * dt); n.x += dx / d * s; n.y += dy / d * s; n.mv = true; n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 1) : (dy > 0 ? 0 : 3); n.anim += dt * sp / 10; return d < 2; }
    function los(x0, y0, x1, y1) { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 6); for (let k = 1; k < n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n, i = ((y / T) | 0) * MW + ((x / T) | 0), t = MAP[i]; if (SOL[i] && t !== WA && t !== FN && t !== BS && t !== PL) return false; } return true; }
    /* ---------- the ped walker ---------- */
    function pedNext(n) {
      const cx = (n.x / T) | 0, cy = (n.y / T) | 0, opts = [];
      for (let k = 0; k < 4; k++) { const nx = cx + MDV[k][0], ny = cy + MDV[k][1]; if (nx < 0 || ny < 0 || nx >= MW || ny >= MH) continue; const i = ny * MW + nx; if (PW[i] && (n.area < 0 || distOf(nx, ny) === n.area)) opts.push(k); }
      const rev = (n.md + 2) % 4; let c = opts.filter(k => k !== rev); if (!c.length) c = opts;
      if (!c.length) { const i = PEDTILES[(Math.random() * PEDTILES.length) | 0]; n.x = (i % MW) * T + 8; n.y = ((i / MW) | 0) * T + 8; n.tx = n.x; n.ty = n.y; return; }
      const k = c.includes(n.md) && Math.random() < 0.82 ? n.md : c[(Math.random() * c.length) | 0]; n.md = k; n.tx = (cx + MDV[k][0]) * T + 8; n.ty = (cy + MDV[k][1]) * T + 8;
    }
    function pocketOf(n) {
      if (n.pday === ST.day && n.pocket) return n.pocket; n.pday = ST.day; const d = distOf((n.x / T) | 0, (n.y / T) | 0), rich = [1, 1.6, 1.1, 3, 1.4][d], items = [], k = ri(1, 4);
      for (let i = 0; i < k; i++) { const r = Math.random(); if (r < 0.55) items.push(['cash', Math.round(rnd(3, 28) * rich)]); else if (r < 0.67) items.push(['watch', 1]); else if (r < 0.77) items.push(['phone', 1]); else if (r < 0.81 && d === 3) items.push(['ring', 1]); else if (r < 0.84 && (d === 3 || d === 4)) items.push(['chain', 1]); else items.push(['i_' + pk(Object.keys(ING).filter(q => ING[q].rk <= 2)), 1]); }
      n.pocket = items; return items;
    }
    function say(n, s, t) { n.say = s; n.sayT = t || 2.2; }
    /* ---------- time ---------- */
    const abs = () => ST.day * 24 + ST.hr;
    const night = () => { const h = ST.hr; return h >= 20.5 || h < 6.5; };
    const curfew = () => ST.hr >= 22 || ST.hr < 5;
    function nightK() { const h = ST.hr % 24; if (h >= 6 && h < 18) return 0; if (h >= 18 && h < 21) return (h - 18) / 3; if (h >= 21 || h < 5) return 1; return 1 - (h - 5); }
    function growPots(hrs) {
      ST.pots.forEach((arr, pr) => { if (!ST.own[pr]) return; arr.forEach(p => { if (p.s < 0) return; let left = hrs; while (left > 0) { const st = Math.min(0.25, left); left -= st; if (p.w > 0) { p.g += st * (p.gro ? 1.4 : 1); p.w = Math.max(0, p.w - st / 11); } } }); });
    }
    const growH = p => STR[p.s].g;
    function hourly(hNow) {
      const A = abs(), H = ST.hr;
      for (const o of ST.offers) { if (o.st === 'offer' && A > o.exp) { o.st = 'exp'; } else if (o.st === 'acc' && A > o.t1) { o.st = 'miss'; const s = ST.cust[o.c]; s.aff = Math.max(0, s.aff - 12); msg(o.c, pk(['U NEVER SHOWED UP', 'WOW. I WAITED FOR NOTHING', 'NOT COOL. WHERE WERE U', 'GUESS U FORGOT ABOUT ME'])); } }
      ST.offers = ST.offers.filter(o => !(o.st !== 'offer' && o.st !== 'acc' && A - (o.t1 || o.exp) > 30));
      const listed = Object.values(ST.prods).filter(q => q.l);
      if (H >= 8 && H <= 21 && listed.length) {
        for (let ci = 0; ci < CUST.length; ci++) { const s = ST.cust[ci]; if (!s.u || s.dl >= 0) continue; if (s.cd > 0) { s.cd--; continue; } if (ST.offers.some(o => o.c === ci && (o.st === 'offer' || o.st === 'acc'))) continue;
          if (ST.offers.filter(o => o.st === 'offer' || o.st === 'acc').length >= 3 + (rank() >> 1)) break;
          const force = ST.quest === 4 && ci === 0 && !ST.offers.some(o => o.st === 'offer' || o.st === 'acc'); if (!force && Math.random() > 0.18 + s.add * 0.4) continue;
          const pool = force ? listed.filter(q => units(ST.inv, q.id) + units(ST.stash, q.id) > 0) : listed; const Pp = bestProd(ci, pool.length ? pool : listed); if (!Pp) continue;
          const c = CUST[ci], unit = Math.min(Pp.ask, willing(ci, Pp)); let qty = force ? 2 : Math.max(1, Math.min(12, Math.floor(rnd(c.bud[0], c.bud[1]) * (1 + s.add * 0.6) / unit)));
          const price = Math.max(5, Math.round(unit * qty / 5) * 5), sp = SPOTS.map((q, i) => i).filter(i => SPOTS[i].d === c.d), si = sp.length ? pk(sp) : 0;
          const t0 = Math.min(22, Math.ceil(H) + 1 + ri(0, 2)), base = ST.day * 24, o = { id: ST.oid++, c: ci, pid: Pp.id, qty, price, spot: si, t0: base + t0, t1: base + t0 + 2.5, exp: A + 1.6, st: 'offer' };
          ST.offers.push(o); msg(ci, pk(['YO', 'HEY', 'SUP', 'HI', 'U AROUND?']) + ' CAN U BRING ' + qty + 'X ' + Pp.n + '? ' + fmt(price) + '. ' + SPOTS[si].n + ' ' + hs(t0) + '-' + hs(t0 + 2.5), o.id);
          s.cd = Math.round(rnd(6, 14) * (1 - s.add * 0.5)); }
      }
      // dealers sell for you
      ST.dealers.forEach((D, di) => { if (!D.h || H < 9) return; for (const ci of D.cust) { const s = ST.cust[ci]; if (!s.u || Math.random() > 0.14 + s.add * 0.3) continue; const pool = []; for (const [k] of D.inv) if (k[0] === 'g' || k[0] === 'j') { const Pp = ST.prods[k.slice(2)]; if (Pp && !pool.includes(Pp)) pool.push(Pp); } const Pp = bestProd(ci, pool); if (!Pp) continue;
        const c = CUST[ci], unit = Math.min(Pp.ask, willing(ci, Pp)); let want = Math.max(1, Math.min(6, Math.floor(rnd(c.bud[0], c.bud[1]) / unit))); const have2 = units(D.inv, Pp.id); want = Math.min(want, have2); if (!want) continue;
        let left = want; while (left >= 5 && cnt(D.inv, 'j:' + Pp.id)) { takeFrom(D.inv, 'j:' + Pp.id, 1); left -= 5; } const g = Math.min(left, cnt(D.inv, 'g:' + Pp.id)); takeFrom(D.inv, 'g:' + Pp.id, g); left -= g; if (left > 0 && cnt(D.inv, 'j:' + Pp.id)) { takeFrom(D.inv, 'j:' + Pp.id, 1); left = 0; }
        const price = Math.round(unit * want); D.cash += Math.round(price * 0.8); s.aff = Math.min(100, s.aff + 2); s.add = Math.min(1, s.add + 0.03); ST.stats.units += want; addXP(price / 8); } });
      if (H === 21) toast('CURFEW AT 10PM. COPS STOP ANYONE OUTSIDE', '#8ab8ff', 3.5);
    }
    function newDay() {
      ST.cust.forEach(s => { s.bt = 0; s.add = Math.max(0, s.add - 0.02); });
      NPCS.forEach(n => { n.pocket = null; n.alarm = 0; });
      save();
    }
    function advanceTo7() { const hrs = ST.hr < 24 ? 31 - ST.hr : 31 - ST.hr; growPots(hrs); ST.day++; ST.hr = 7; G.hourMark = 7; newDay(); }
    function bedPos() { const pr = ST.own[ST.bed] && PROPS_DEF[ST.bed].st.some(s => s[0] === 'bed') ? ST.bed : 0; const b = PROPB[pr]; return { x: b.door.x * T + 8, y: (b.door.y - 1) * T + 8, pr }; }
    function sleep() { const earned0 = ST.stats.earned; advanceTo7(); const q = bedPos(); P.x = q.x; P.y = q.y; P.dir = 0; G.heat = 0; G.dark = 1.2; toast('DAY ' + ST.day + '. RISE AND GRIND', '#ffd23f', 3); sfx(330, 0.3, 0.04, 'sine'); }
    function passOut() { const lost = Math.round(ST.money * 0.1); ST.money -= lost; advanceTo7(); const q = bedPos(); P.x = q.x; P.y = q.y; G.heat = 0; G.dark = 1.5; msg(-1, 'YOU PASSED OUT ON THE STREET AT 4AM. WOKE UP AT HOME MISSING ' + fmt(lost) + '. SLEEP IN A BED BEFORE 4AM.'); toast('YOU PASSED OUT', '#ff6a5a', 3); }
    /* ---------- player ---------- */
    function blockedAt(x, y) { const tx = Math.floor(x / T), ty = Math.floor(y / T); if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return true; const i = ty * MW + tx; if (SOL[i]) return true; if (MAP[i] === DR) { const b = BLD[BID[i] - 1]; if (b && b.prop != null && !ST.own[b.prop]) return true; } return false; }
    function carAt(x, y) { for (const q of CARS) { if (Math.abs(q.x - x) > 22 || Math.abs(q.y - y) > 22) continue; const v = q.dir === 1 || q.dir === 3, hx = (v ? 5 : 9) + 4, hy = (v ? 9 : 5) + 3; if (Math.abs(q.x - x) < hx && Math.abs(q.y - y) < hy) return true; } return false; }
    const hitAny = (x, y) => blockedAt(x - 4, y - 3) || blockedAt(x + 4, y - 3) || blockedAt(x - 4, y + 2) || blockedAt(x + 4, y + 2) || carAt(x, y);
    const tileI = o => ((o.y / T) | 0) * MW + ((o.x / T) | 0);
    function input() {
      let ix = 0, iy = 0; const K = G.keys; if (K.has('ArrowLeft') || K.has('KeyA')) ix--; if (K.has('ArrowRight') || K.has('KeyD')) ix++; if (K.has('ArrowUp') || K.has('KeyW')) iy--; if (K.has('ArrowDown') || K.has('KeyS')) iy++;
      if (G.mv) { const dx = G.mv.x - G.mv.cx, dy = G.mv.y - G.mv.cy, L = Math.hypot(dx, dy); if (L > 3) { const k = Math.min(1, L / 18); ix = dx / L * k; iy = dy / L * k; } }
      const L = Math.hypot(ix, iy); if (L > 1) { ix /= L; iy /= L; } return [ix, iy];
    }
    function playerTick(dt) {
      const [ix, iy] = input(), mag = Math.hypot(ix, iy);
      if (G.pick && mag > 0.35) endPick();
      if (G.search && G.search.sT > 0 && mag > 0.3) { /* moving during a search counts as running once you get away */ }
      const running = (G.run != null || G.keys.has('ShiftLeft') || G.keys.has('ShiftRight')) && mag > 0.2 && P.st > 0 && !G.pick;
      const base = ST.up.up_board ? 80 : 52, sp = (running ? base * 1.55 : base) * (G.pick ? 0 : 1);
      if (running) P.st = Math.max(0, P.st - dt * (ST.up.up_shoes ? 10 : 20)); else P.st = Math.min(100, P.st + dt * 14);
      if (mag > 0.05 && sp > 0) {
        const vx = ix * sp, vy = iy * sp, nx = P.x + vx * dt, ny = P.y + vy * dt;
        if (!hitAny(nx, P.y)) P.x = nx; else if (Math.abs(iy) < 0.3) { for (const o of [4, -4]) if (!hitAny(nx, P.y + o) && !hitAny(P.x, P.y + o * 0.5)) { P.y += Math.sign(o) * Math.min(1, sp * dt); break; } }
        if (!hitAny(P.x, ny)) P.y = ny; else if (Math.abs(ix) < 0.3) { for (const o of [4, -4]) if (!hitAny(P.x + o, ny) && !hitAny(P.x + o * 0.5, P.y)) { P.x += Math.sign(o) * Math.min(1, sp * dt); break; } }
        P.dir = Math.abs(ix) > Math.abs(iy) ? (ix > 0 ? 2 : 1) : (iy > 0 ? 0 : 3); P.mv = true; P.anim += dt * sp / 9; P.run = running;
      } else { P.mv = false; P.run = false; }
      const i = tileI(P); P.bid = BID[i] ? BID[i] - 1 : -1; P.dist = distOf((P.x / T) | 0, (P.y / T) | 0);
    }
    /* ---------- npcs ---------- */
    const camOff = n => Math.abs(n.x - G.camX) > G.pw / 2 + 48 || Math.abs(n.y - G.camY) > G.ph / 2 + 48;
    function nearPed(n) { const cx = (n.x / T) | 0, cy = (n.y / T) | 0; let best = -1, bd = 1e9; for (const i of PEDTILES) { const x = i % MW, y = (i / MW) | 0; if (n.area >= 0 && distOf(x, y) !== n.area) continue; const d = Math.abs(x - cx) + Math.abs(y - cy); if (d < bd) { bd = d; best = i; } } return best; }
    function backToWalk(n, dt) { if (n.backI == null) n.backI = nearPed(n); if (n.backI < 0) { n.back = false; return; } const tx = (n.backI % MW) * T + 8, ty = ((n.backI / MW) | 0) * T + 8; if (Math.hypot(tx - n.x, ty - n.y) < 3) { n.x = tx; n.y = ty; n.tx = tx; n.ty = ty; n.back = false; n.backI = null; return; } stepField(n, field(n.backI), n.sp, dt) || 0; }
    function activeDeal(ci) { for (const o of ST.offers) if (o.c === ci && o.st === 'acc') return o; return null; }
    function npcTick(n, dt) {
      if (n.sayT > 0) n.sayT -= dt;
      if (n.kind === 'keeper') { n.dir = 0; n.act = true; return; }
      if (n.kind === 'mossy') { n.act = ST.hr >= 10; n.dir = 0; return; }
      if (n.kind === 'dealer') { n.act = ST.hr >= 9 || ST.hr < 4; n.dir = 0; return; }
      if (n.kind === 'cop') return copTick(n, dt);
      const deal = n.kind === 'cust' ? activeDeal(n.ci) : null, inWin = deal && abs() >= deal.t0 - 0.75;
      const awake = inWin || (ST.hr >= n.wake && ST.hr < n.bed) || (n.kind === 'cust' && ST.cust[n.ci].dl >= 0 && false);
      if (!awake) { if (n.act && camOff(n)) n.act = false; } else if (!n.act && camOff(n)) { n.act = true; }
      if (!n.act) return;
      if (n.stop > 0) { n.stop -= dt; n.mv = false; return; }
      if (n.alarm > 0) { n.alarm -= dt; const dx = n.x - P.x, dy = n.y - P.y, d = Math.hypot(dx, dy) || 1, s = 62 * dt, nx = n.x + dx / d * s, ny = n.y + dy / d * s; if (!blockedAt(nx, n.y)) n.x = nx; if (!blockedAt(n.x, ny)) n.y = ny; n.mv = true; n.anim += dt * 6; n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 1) : (dy > 0 ? 0 : 3); if (n.alarm <= 0) n.back = true; return; }
      if (inWin) { const sp = SPOTS[deal.spot], d = Math.hypot(sp.x - n.x, sp.y - n.y);
        if (d > 18) { if (d > 260 && camOff(n)) { for (let k = 0; k < 40; k++) { const x = ((sp.x / T) | 0) + ri(-3, 3), y = ((sp.y / T) | 0) + ri(-3, 3), i = y * MW + x; if (x > 0 && y > 0 && x < MW && y < MH && !SOL[i] && !BID[i] && MAP[i] !== WA) { n.x = x * T + 8; n.y = y * T + 8; break; } } }
          else stepField(n, field(((sp.y / T) | 0) * MW + ((sp.x / T) | 0)), n.sp * 1.4, dt); }
        else { n.mv = false; n.dir = 0; } n.back = true; n.backI = null; return; }
      if (n.back) { backToWalk(n, dt); return; }
      if (moveTo(n, n.tx, n.ty, n.sp, dt)) pedNext(n);
    }
    /* ---------- police ---------- */
    function canSee(n, rng, cone) { const dx = P.x - n.x, dy = P.y - n.y, d = Math.hypot(dx, dy); if (d > rng) return false; if (cone) { const f = DIRV[n.dir]; if ((dx * f[0] + dy * f[1]) / (d || 1) < Math.cos(cone)) return false; } return los(n.x, n.y - 6, P.x, P.y - 6); }
    function pField() { const ti = tileI(P); if (!G.pff) G.pff = new Int16Array(MW * MH); if (ti !== G.pffTile && G.t - G.pffT > 0.25) { bfs(ti, G.pff); G.pffTile = ti; G.pffT = G.t; } return G.pff; }
    const copSeesPlayer = r => NPCS.some(n => n.kind === 'cop' && n.act && dst(n, P) < r && canSee(n, r, 1.1));
    function raiseHeat(h, why) {
      if (h <= G.heat) { G.lost = 0; return; } G.heat = h; G.lost = 0; toast('WANTED: ' + why, '#ff4a4a', 3); G.siren = 2; G.search = null;
      NPCS.forEach(n => { if (n.kind === 'cop' && dst(n, P) < 260) n.st = 'chase'; });
      const want = h >= 3 ? 4 : h >= 2 ? 2 : 0, now = NPCS.filter(n => n.hunt).length;
      for (let k = now; k < want; k++) { for (let j = 0; j < 200; j++) { const i = PEDTILES[(Math.random() * PEDTILES.length) | 0], x = (i % MW) * T + 8, y = ((i / MW) | 0) * T + 8, d = Math.hypot(x - P.x, y - P.y); if (d > 230 && d < 380) { npc('cop', x, y, mkLook(null, { cop: true, sh: '#2a3a8a', pa: '#1a2040', so: '#1a1a1a' }), { sp: 30, st: 'chase', hunt: true, cd: 0 }); break; } } }
    }
    function copTick(n, dt) {
      n.act = true; const d = dst(n, P); if (n.cd > 0) n.cd -= dt;
      if (n.st === 'patrol') {
        n.vt = (n.vt || 0) - dt;
        if (n.vt <= 0 && d < 240) { n.vt = 0.18; const fl = night() ? 92 : 78;
          if (G.heat > 0 && canSee(n, 130, null)) { n.st = 'chase'; say(n, pk(['STOP RIGHT THERE!', 'FREEZE!', "THAT'S THEM!"])); }
          else if (G.heat === 0 && !G.search && curfew() && P.bid < 0 && n.cd <= 0 && (G.searchCD || 0) <= 0 && canSee(n, fl, 0.85)) { n.st = 'search'; n.sT = 0; n.said2 = false; G.search = n; say(n, "HEY! IT'S PAST CURFEW."); sfx(520, 0.08, 0.04, 'square'); } }
        if (n.st === 'patrol') { if (n.hunt) { n.act = !camOff(n); if (camOff(n)) n.dead = true; return; } if (n.back) { backToWalk(n, dt); return; } if (moveTo(n, n.tx, n.ty, n.sp, dt)) pedNext(n); }
        return;
      }
      if (n.st === 'search') {
        if (G.heat > 0) { n.st = 'chase'; return; }
        if (G.search !== n) { n.st = 'patrol'; n.back = true; return; }
        if (n.sT <= 0 && d > 13) { if (los(n.x, n.y, P.x, P.y)) moveTo(n, P.x, P.y, 48, dt); else stepField(n, pField(), 48, dt); if (d > 200) { n.st = 'patrol'; n.back = true; G.search = null; } return; }
        n.mv = false; n.dir = Math.abs(P.x - n.x) > Math.abs(P.y - n.y) ? (P.x > n.x ? 2 : 1) : (P.y > n.y ? 0 : 3); n.sT += dt;
        if (n.sT > 0.3 && !n.said2) { say(n, 'BODY SEARCH. HOLD STILL.', 2.6); n.said2 = true; }
        if (d > 30) { G.search = null; raiseHeat(2, 'RAN FROM A SEARCH'); n.st = 'chase'; return; }
        if (n.sT >= 2.8) { const u = ST.inv.reduce((a, s) => a + (isProd(s[0]) ? s[1] * unitsOf(s[0]) : 0), 0); G.search = null; n.said2 = false;
          if (u > 0 && Math.random() < Math.min(0.92, 0.35 + u * 0.04)) { say(n, "WHAT'S THIS?! YOU'RE UNDER ARREST!", 2.5); G.heat = 0; raiseHeat(3, 'POSSESSION'); n.st = 'chase'; }
          else { say(n, u ? 'HUH. ALRIGHT, GET HOME.' : "YOU'RE CLEAN. GET HOME, IT'S LATE.", 2.5); n.st = 'patrol'; n.cd = 45; G.searchCD = 30; n.back = true; } }
        return;
      }
      if (n.st === 'chase') {
        if (G.heat === 0) { n.st = 'patrol'; n.back = true; n.backI = null; return; }
        n.vt = (n.vt || 0) - dt; if (n.vt <= 0) { n.vt = 0.15; n.sees = d < 170 && canSee(n, 170, null); } if (n.sees) G.lost = 0;
        const sp = 70 + G.heat * 3; if (n.sees && d < 90) moveTo(n, P.x, P.y, sp, dt); else if (d < 700) stepField(n, pField(), sp, dt);
        if (d < 11 && !P.inv) G.touch = true;
      }
    }
    function arrest() {
      G.arrestT = 0; G.heat = 0; G.search = null; let lost = 0; ST.inv = ST.inv.filter(s => { if (isProd(s[0])) { lost += s[1] * unitsOf(s[0]); return false; } return true; });
      const fine = Math.round(Math.min(ST.money, 100 + ST.money * 0.2)); ST.money -= fine; ST.stats.arrests++; P.x = COPHQ.x; P.y = COPHQ.y; ST.hr += 4; growPots(4); if (ST.hr >= 28) advanceTo7();
      NPCS = NPCS.filter(n => !n.hunt); NPCS.forEach(n => { if (n.kind === 'cop') { n.st = 'patrol'; n.back = true; n.backI = null; } }); G.dark = 1.6; G.flash = 0.6;
      msg(-1, 'ARRESTED. ' + (lost ? lost + ' UNITS SEIZED, ' : '') + 'FINED ' + fmt(fine) + '. RELEASED 4 HOURS LATER.'); toast('BUSTED', '#ff4a4a', 3); JING('over', self); save();
    }
    /* ---------- traffic ---------- */
    const roadAt = (x, y) => { const t = tAt(x, y); return t === RD || t === BR; };
    function carTick(q, dt) {
      const fx = [1, 0, -1, 0][q.dir], fy = [0, 1, 0, -1][q.dir], ax = q.x + fx * 16, ay = q.y + fy * 16; let blocked = Math.hypot(P.x - ax, P.y - ay) < 13;
      if (!blocked) for (const o of CARS) if (o !== q && Math.hypot(o.x - ax, o.y - ay) < 13) { blocked = true; break; }
      if (!blocked) for (const n of NPCS) if (n.act && Math.abs(n.x - ax) < 9 && Math.abs(n.y - ay) < 9) { blocked = true; break; }
      q.v += ((blocked ? 0 : q.max) - q.v) * Math.min(1, dt * (blocked ? 8 : 2)); const s = q.v * dt; q.x += fx * s; q.y += fy * s;
      const tx = (q.x / T) | 0, ty = (q.y / T) | 0, i = ty * MW + tx;
      if (RF[i] === 3 && !q.inX) { q.inX = true; const c = tx - (RF[i - 1] === 3 ? 1 : 0), r = ty - (RF[i - MW] === 3 ? 1 : 0), opts = [];
        if (roadAt(c + 2, r)) opts.push(0); if (roadAt(c, r + 2)) opts.push(1); if (roadAt(c - 1, r)) opts.push(2); if (roadAt(c, r - 1)) opts.push(3);
        const rev = (q.dir + 2) % 4, ok = opts.filter(k => k !== rev); let nd = ok.includes(q.dir) && Math.random() < 0.55 ? q.dir : ok.length ? pk(ok) : rev;
        q.turn = nd === q.dir ? null : { d: nd, v: nd === 0 ? (r + 1) * T + 8 : nd === 2 ? r * T + 8 : nd === 1 ? c * T + 8 : (c + 1) * T + 8 }; }
      if (RF[i] !== 3) q.inX = false;
      if (q.turn) { const tv = q.turn.v, hit = fx > 0 ? q.x >= tv : fx < 0 ? q.x <= tv : fy > 0 ? q.y >= tv : q.y <= tv; if (hit) { if (fx) q.x = tv; else q.y = tv; q.dir = q.turn.d; q.turn = null; } }
      else if (!roadAt(((q.x + fx * 10) / T) | 0, ((q.y + fy * 10) / T) | 0)) { if (q.dir === 0) q.y -= T; else if (q.dir === 2) q.y += T; else if (q.dir === 1) q.x += T; else q.x -= T; q.dir = (q.dir + 2) % 4; q.v = 0; }
    }
    /* ---------- pickpocketing ---------- */
    function pickTarget() { if (G.pick || G.menus.length) return null; let best = null, bd = 17; for (const n of NPCS) { if (!n.act || (n.kind !== 'ped' && n.kind !== 'cust') || n.alarm > 0 || n.pickD === ST.day) continue; const d = dst(n, P); if (d > bd) continue; const f = DIRV[n.dir], vx = (P.x - n.x) / (d || 1), vy = (P.y - n.y) / (d || 1); if (f[0] * vx + f[1] * vy > -0.25) continue; bd = d; best = n; } return best; }
    function pickZone(Pk) { Pk.w = Math.max(0.075, Pk.w); Pk.z0 = rnd(0.08, 0.92 - Pk.w); Pk.z1 = Pk.z0 + Pk.w; }
    function startPick(n) { const items = pocketOf(n); if (!items.length) { toast('POCKETS ARE EMPTY', '#c8c8c8'); n.pickD = ST.day; return; } G.pick = { n, pos: 0, dir: 1, spd: 0.75, w: 0.24, t: 0, got: 0, vt: 0 }; pickZone(G.pick); n.stop = 99; n.mv = false; sfx(900, 0.03, 0.03, 'square'); }
    function endPick(why) { const Pk = G.pick; if (!Pk) return; G.pick = null; Pk.n.stop = 0.8; Pk.n.pickD = Pk.got ? ST.day : Pk.n.pickD; if (why) toast(why, '#c8ffc8'); }
    function pickTap() {
      const Pk = G.pick; if (!Pk) return; const n = Pk.n, items = n.pocket;
      if (Pk.pos >= Pk.z0 && Pk.pos <= Pk.z1) { const it = items.shift(); Pk.got++; ST.stats.picks++; addXP(3);
        if (it[0] === 'cash') { ST.money += it[1]; toast('+' + fmt(it[1]), '#6aff8a', 1.4); sfx(1300, 0.05, 0.04, 'square'); } else { const g = give(it[0], it[1]); if (g) toast('GOT ' + IT[it[0]].n, '#c8ffc8', 1.4); sfx(1000, 0.05, 0.04, 'square'); }
        if (!items.length) { endPick('POCKETS EMPTY'); n.pickD = ST.day; return; } Pk.w *= 0.8; Pk.spd *= 1.2; pickZone(Pk); }
      else caught(n, false);
    }
    function caught(n, byCop) {
      G.pick = null; n.stop = 0; n.alarm = 3.2; n.pickD = ST.day; say(n, pk(['HEY! THIEF!', 'GET YOUR HANDS OFF ME!', 'HELP! POLICE!']), 2.4); G.flash = 0.3; sfx(240, 0.25, 0.05, 'square');
      if (n.ci >= 0) { const s = ST.cust[n.ci]; s.aff = Math.max(0, s.aff - 25); }
      if (byCop || NPCS.some(c => c.kind === 'cop' && c.act && dst(c, P) < 170)) raiseHeat(byCop ? 2 : 1, 'PICKPOCKETING');
    }
    function pickTick(dt) {
      const Pk = G.pick; if (!Pk) return; if (!Pk.n.act || dst(Pk.n, P) > 26) { endPick(); return; }
      Pk.pos += Pk.dir * Pk.spd * dt; if (Pk.pos > 1) { Pk.pos = 1; Pk.dir = -1; } if (Pk.pos < 0) { Pk.pos = 0; Pk.dir = 1; } Pk.t += dt;
      Pk.vt -= dt; if (Pk.vt <= 0) { Pk.vt = 0.25; if (NPCS.some(c => c.kind === 'cop' && c.act && dst(c, P) < 110 && canSee(c, 110, 1.1))) caught(Pk.n, true); }
      if (Pk.t > 9) caught(Pk.n, false);
    }
    /* ---------- interactions ---------- */
    function useTarget() {
      if (G.pick) return null; let best = null, bs = 1e9; const f = DIRV[P.dir];
      const cand = (o, x, y, r) => { const dx = x - P.x, dy = y - P.y, d = Math.hypot(dx, dy); if (d > r) return; const face = (dx * f[0] + dy * f[1]) / (d || 1), sc = d - face * 8; if (sc < bs) { bs = sc; best = o; } };
      for (const n of NPCS) { if (!n.act || n.kind === 'cop' || n.alarm > 0) continue; if (n.kind === 'keeper') { const b = SHOPS.find(s => s.k === n.shop).b; if (P.bid !== b.id) continue; cand({ k: 'npc', n }, n.x, n.y, 40); } else cand({ k: 'npc', n }, n.x, n.y - 4, 22); }
      for (const s of STATIONS) { if (P.bid !== s.b) continue; cand({ k: 'st', s }, s.x * T + 8, s.y * T + 8, 22); }
      for (let pr = 1; pr < 4; pr++) { if (ST.own[pr]) continue; const b = PROPB[pr]; cand({ k: 'buy', pr }, b.door.x * T + 8, b.door.y * T + 10, 26); }
      return best;
    }
    function label(t) {
      if (!t) return ''; if (t.k === 'buy') { const D = PROPS_DEF[t.pr]; return 'BUY ' + D.n + ' ' + fmt(D.p); }
      if (t.k === 'st') { const s = t.s; if (s.k === 'pot') { const p = ST.pots[s.pr][s.pi]; if (!p.has) return 'EMPTY POT SPOT'; if (p.soil < 0) return 'POT: ADD SOIL'; if (p.s < 0) return 'POT: PLANT SEED'; if (p.g >= growH(p)) return 'HARVEST'; return 'PLANT ' + Math.floor(Math.min(1, p.g / growH(p)) * 100) + '%' + (p.w <= 0 ? ' - NEEDS WATER' : ''); }
        return { mix: 'MIXING TABLE', pack: 'PACKING TABLE', stash: 'STASH', sink: 'SINK: FILL CAN', bed: 'BED', bed2: 'BED' }[s.k] || ''; }
      const n = t.n; if (n.kind === 'keeper') return SHOPDEF[n.shop].n; if (n.kind === 'mossy') return 'MOSSY: SEEDS'; if (n.kind === 'dealer') return (ST.dealers[n.di].h ? 'DEALER ' : 'HIRE ') + DEALDEF[n.di].n;
      if (n.kind === 'cust') { const s = ST.cust[n.ci], o = activeDeal(n.ci); if (o && abs() >= o.t0 - 1) return 'DEAL: ' + CUST[n.ci].n; return (s.u ? 'SELL: ' : 'SAMPLE: ') + CUST[n.ci].n; }
      return 'TALK';
    }
    function doUse() {
      if (G.pick) { pickTap(); return; } const t = useTarget(); if (!t) return;
      if (t.k === 'buy') return buyMenu(t.pr);
      if (t.k === 'st') { const s = t.s;
        if (s.k === 'pot') { const p = ST.pots[s.pr][s.pi]; if (p.s >= 0 && p.g >= growH(p)) return harvest(p); return potMenu(s); }
        if (s.k === 'mix') return mixMenu(); if (s.k === 'pack') return packMenu(); if (s.k === 'stash') return stashMenu();
        if (s.k === 'sink') { const mx = ST.up.up_can ? 10 : 5; if (ST.can >= mx) toast('CAN IS ALREADY FULL'); else { ST.can = mx; toast('WATERING CAN FILLED (' + mx + ')', '#8ad8ff'); sfx(400, 0.2, 0.03, 'sine'); } return; }
        if (s.k === 'bed' || s.k === 'bed2') { if (ST.hr >= 18 || ST.hr < 5) { ST.bed = s.pr; sleep(); } else toast('NOT TIRED. YOU CAN SLEEP AFTER 6PM'); return; } }
      const n = t.n; if (n.kind === 'keeper') return shopMenu(n.shop); if (n.kind === 'mossy') return shopMenu('seeds'); if (n.kind === 'dealer') return dealerMenu(n.di); if (n.kind === 'cust') return custMenu(n.ci, n);
      say(n, pk(['WHAT?', 'HEY.', 'NICE DAY, HUH?', 'DO I KNOW YOU?', 'NOT INTERESTED.', 'SPARE CHANGE? NO? OK.', 'COOL SHOES.', 'I GOTTA GO.']));
    }
    function harvest(p) { const n = 6 + Math.max(0, p.soil) * 2 + p.fert * 3 + ri(0, 2), Pp = getProd(p.s, Math.max(0, p.soil), [STR[p.s].fx]); const g = give('b:' + Pp.id, n); ST.stats.harv++; addXP(6); toast('HARVESTED ' + g + ' ' + Pp.n, '#8aff6a'); sfx(700, 0.08, 0.04, 'square'); setTimeout(() => sfx(900, 0.1, 0.04, 'square'), 80); Object.assign(p, { soil: -1, s: -1, g: 0, w: 0, fert: 0, gro: 0 }); G.isNew = null; }
    function witness(cust) { if (copSeesPlayer(95)) { const c = NPCS.find(n => n.kind === 'cop' && n.act && dst(n, P) < 95 && canSee(n, 95, 1.1)); if (c && !G.search && G.heat === 0) { c.st = 'search'; c.sT = 0; c.said2 = false; G.search = c; say(c, 'HEY! WHAT DID YOU JUST HAND THEM?'); } } }
    /* ---------- menus (content) ---------- */
    function openMenu(m) { m.scroll = 0; m.sel = -1; G.menus.push(m); sfx(760, 0.03, 0.03, 'square'); return m; }
    const back = () => { G.menus.pop(); sfx(560, 0.03, 0.03, 'square'); };
    const closeAll = () => { G.menus.length = 0; };
    const fxRow = fx => fx.map(e => EF[e][0]).join(', ');
    const isOpen = k => { const o = SHOPDEF[k].open, h = ST.hr; return (o[0] === 0 && o[1] === 24) || (h >= o[0] && h < o[1]) || (h + 24 >= o[0] && h + 24 < o[1]); };
    function info(t, c) { return { t, c: c || '#c8c8d8', info: true }; }
    function shopMenu(k) {
      const D = SHOPDEF[k];
      if (!isOpen(k)) { toast(D.n + ' IS CLOSED. OPEN ' + hs(D.open[0]) + '-' + hs(D.open[1]), '#ffb03a'); return; }
      openMenu({ title: D.n, rows: () => {
        const rows = [info('CASH ' + fmt(ST.money) + '   BAG ' + ST.inv.length + '/' + slots(), '#8aff8a')];
        if (k === 'pawn') { const loot = ['watch', 'phone', 'ring', 'chain'].filter(q => have(q)); if (loot.length) rows.push({ head: true, t: 'SELL STOLEN STUFF' }); loot.forEach(q => rows.push({ ic: q, t: IT[q].n + ' X' + have(q), r: fmt(IT[q].pawn) + ' EA', b: [{ t: 'SELL 1', f: () => { take(q, 1); ST.money += IT[q].pawn; sfx(1100, 0.05, 0.04, 'square'); } }, { t: 'ALL', f: () => { const n = have(q); take(q, n); ST.money += IT[q].pawn * n; toast('+' + fmt(IT[q].pawn * n), '#6aff8a'); } }] })); rows.push({ head: true, t: 'BUY' }); }
        D.it.forEach(([it, price, rk]) => { const locked = (rk || 0) > rank(); const up = UPS[it];
          if (up) { const own = ST.up[it]; rows.push({ t: up[0], sub: up[1], r: own ? 'OWNED' : locked ? 'RANK ' + rk : fmt(price), c: own ? '#8a8a9a' : '#ffffff', dis: own || locked, f: () => { if (ST.money < price) return toast('NOT ENOUGH CASH', '#ff6a5a'); ST.money -= price; ST.up[it] = 1; if (it === 'up_can') ST.can = 10; toast('BOUGHT ' + up[0], '#8aff8a'); JING('coin', self); } }); return; }
          const buy = n => { if (locked) return; if (ST.money < price * n) return toast('NOT ENOUGH CASH', '#ff6a5a'); if (!canAdd(ST.inv, it, n, slots())) return toast('BAG FULL', '#ff6a5a'); ST.money -= price * n; give(it, n); sfx(1000, 0.04, 0.035, 'square'); };
          const sub = it.startsWith('i_') ? 'ADDS ' + ING[it.slice(2)].a : it.startsWith('seed') ? 'GROWS IN ' + STR[+it[4]].g + ' HRS. ' + EF[STR[+it[4]].fx][0] : { pot: 'PLACE IN AN EMPTY POT SPOT', soil: 'STREET QUALITY', psoil: 'PREMIUM QUALITY, +2 YIELD', gsoil: 'TOP SHELF QUALITY, +4 YIELD', fert: '+3 YIELD FOR ONE PLANT', gro: 'GROWS 40% FASTER', bag: 'HOLDS 1 UNIT', jar: 'HOLDS 5 UNITS' }[it] || '';
          rows.push({ ic: it, t: IT[it].n + (have(it) ? ' (' + have(it) + ')' : ''), sub: locked ? 'UNLOCKS AT RANK ' + RANKS[rk] : sub, c: locked ? '#6a6a7a' : '#ffffff', r: locked ? '' : fmt(price), dis: locked, f: () => buy(1), b: locked ? [] : [{ t: 'X5', f: () => buy(5) }, { t: 'X10', f: () => buy(10) }] }); });
        return rows; } });
    }
    function potMenu(s) {
      const p = ST.pots[s.pr][s.pi];
      openMenu({ title: 'PLANT POT', rows: () => {
        const rows = [];
        if (!p.has) { rows.push(info('AN EMPTY SPOT FOR A POT.')); rows.push({ ic: 'pot', t: 'PLACE A POT', r: 'HAVE ' + have('pot'), dis: !have('pot'), f: () => { if (take('pot', 1)) { p.has = 1; sfx(500, 0.05, 0.04, 'square'); } }, sub: have('pot') ? '' : 'BUY POTS AT BOLT & BARROW' }); return rows; }
        if (p.soil < 0) { rows.push(info('THE POT NEEDS SOIL.')); let any = false; ['soil', 'psoil', 'gsoil'].forEach((k, q) => { if (!have(k)) return; any = true; rows.push({ ic: k, t: 'ADD ' + IT[k].n, sub: QN[q] + ' QUALITY', r: 'HAVE ' + have(k), f: () => { if (take(k, 1)) { p.soil = q; sfx(300, 0.08, 0.04, 'sine'); back(); potMenu(s); } } }); }); if (!any) rows.push(info('NO SOIL. BUY SOME AT BOLT & BARROW.', '#ff8a6a')); return rows; }
        if (p.s < 0) { rows.push(info('SOIL: ' + QN[p.soil] + '. PICK A SEED.')); let any = false; STR.forEach((S, i) => { if (!have('seed' + i)) return; any = true; rows.push({ ic: 'seed' + i, t: 'PLANT ' + S.n, sub: S.g + ' HOURS. ' + EF[S.fx][0], r: 'HAVE ' + have('seed' + i), f: () => { if (take('seed' + i, 1)) { p.s = i; p.g = 0; sfx(600, 0.06, 0.04, 'square'); back(); potMenu(s); } } }); }); if (!any) rows.push(info('NO SEEDS. MOSSY SELLS THEM IN THE NORTHTOWN ALLEY.', '#ff8a6a')); return rows; }
        const gh = growH(p), k = Math.min(1, p.g / gh), left = Math.max(0, (gh - p.g) / (p.gro ? 1.4 : 1));
        rows.push({ t: STR[p.s].n, sub: QN[p.soil] + ' SOIL' + (p.fert ? ', FERTILIZED' : '') + (p.gro ? ', SPEED-GRO' : ''), c: STR[p.s].c, info: true });
        rows.push({ t: 'GROWTH ' + Math.floor(k * 100) + '%', r: k >= 1 ? 'READY!' : '~' + left.toFixed(1) + ' HRS LEFT', bar: [k, '#6ae84a'], info: true });
        rows.push({ t: 'WATER ' + Math.round(p.w * 100) + '%', r: p.w <= 0 ? 'NOT GROWING!' : '', bar: [p.w, '#4ab8ff'], info: true, c: p.w <= 0 ? '#ff8a6a' : '#ffffff' });
        if (k >= 1) rows.push({ t: 'HARVEST', c: '#8aff6a', f: () => { harvest(p); back(); } });
        rows.push({ t: 'WATER IT', r: 'CAN ' + ST.can + '/' + (ST.up.up_can ? 10 : 5), dis: !ST.can || p.w > 0.95, sub: ST.can ? '' : 'FILL THE CAN AT A SINK', f: () => { if (!ST.can) return toast('CAN IS EMPTY. USE A SINK', '#ff8a6a'); ST.can--; p.w = 1; sfx(360, 0.18, 0.03, 'sine'); } });
        if (!p.fert && have('fert')) rows.push({ ic: 'fert', t: 'ADD FERTILIZER', sub: '+3 BUDS', f: () => { if (take('fert', 1)) p.fert = 1; } });
        if (!p.gro && have('gro')) rows.push({ ic: 'gro', t: 'ADD SPEED-GRO', sub: 'GROWS 40% FASTER', f: () => { if (take('gro', 1)) p.gro = 1; } });
        rows.push({ t: 'DIG IT UP', sub: 'LOSES THE PLANT AND SOIL', c: '#ff8a6a', f: () => { Object.assign(p, { soil: -1, s: -1, g: 0, w: 0, fert: 0, gro: 0 }); back(); } });
        return rows; } });
    }
    function budList() { const out = []; for (const [k, n] of ST.inv) if (k[0] === 'b' && k[1] === ':' && !out.some(o => o.k === k)) out.push({ k, P: ST.prods[k.slice(2)], n: have(k) }); return out.filter(o => o.P); }
    function fxRows(fx, rows, old) { for (let i = 0; i < fx.length; i += 2) { const a = fx[i], b = fx[i + 1]; rows.push({ info: true, fxl: [a, b].filter(e => e != null), old }); } }
    function mixMenu() {
      const buds = budList(); if (!buds.length) return toast('NO BUDS TO MIX. HARVEST A PLANT FIRST', '#ff8a6a');
      openMenu({ title: 'MIXING TABLE - PICK BUDS', rows: () => { const rows = [info('MIX BUDS WITH AN INGREDIENT TO ADD AND CHANGE EFFECTS.')]; budList().forEach(o => rows.push({ ic: o.k, t: o.P.n, sub: fxRow(o.P.fx), r: 'X' + o.n, c: QC[o.P.q], f: () => mixStep2(o.k) })); return rows; } });
    }
    function mixStep2(bk) {
      openMenu({ title: 'PICK AN INGREDIENT', rows: () => { const Pp = ST.prods[bk.slice(2)], rows = [info('BUDS: ' + Pp.n + ' (' + have(bk) + ')', QC[Pp.q])]; let any = false;
        Object.keys(ING).forEach(k => { const n = have('i_' + k); if (!n) return; any = true; const fx = mixFx(Pp.fx, k), same = fx.join() === Pp.fx.join(); const id = Pp.s + '.' + Pp.q + '.' + fx.slice().sort((a, b) => a - b).join('-'), known = ST.prods[id];
          rows.push({ ic: 'i_' + k, t: ING[k].n + ' X' + n, sub: same ? 'NO CHANGE' : known ? '= ' + known.n : 'NEW: ' + fxRow(fx), subc: same ? '#8a8a9a' : known ? '#c8c8d8' : '#8aff8a', dis: same, f: () => mixStep3(bk, k) }); });
        if (!any) rows.push(info('NO INGREDIENTS. CORNER MART, GAS N GO, PILLBOX AND UPTOWN MARKET SELL THEM.', '#ff8a6a')); return rows; } });
    }
    function mixStep3(bk, k) {
      const m = openMenu({ title: 'MIX', q: 1, rows: () => { const Pp = ST.prods[bk.slice(2)], fx = mixFx(Pp.fx, k), id = Pp.s + '.' + Pp.q + '.' + fx.slice().sort((a, b) => a - b).join('-'), known = ST.prods[id], mx = Math.min(have(bk), have('i_' + k));
        m.q = Math.max(1, Math.min(m.q, mx)); const val = unitVal({ s: Pp.s, q: Pp.q, fx }), rows = [];
        rows.push({ info: true, t: Pp.n + ' + ' + ING[k].n, c: '#ffffff' }); rows.push({ info: true, t: 'BEFORE: ' + fmt(unitVal(Pp)) + ' EACH' }); fxRows(Pp.fx, rows, true);
        rows.push({ info: true, t: 'AFTER: ' + (known ? known.n : 'NEW PRODUCT!') + '  ' + fmt(val) + ' EACH', c: known ? '#ffffff' : '#8aff8a' }); fxRows(fx, rows, false);
        rows.push({ t: 'AMOUNT: ' + m.q, r: 'MAX ' + mx, b: [{ t: '-', f: () => { m.q = Math.max(1, m.q - 1); } }, { t: '+', f: () => { m.q = Math.min(mx, m.q + 1); } }, { t: 'MAX', f: () => { m.q = mx; } }] });
        rows.push({ t: 'MIX ' + m.q, c: '#8aff6a', f: () => { if (!take(bk, m.q) || !take('i_' + k, m.q)) return; const np = getProd(Pp.s, Pp.q, fx), nw = G.isNew === np; give('b:' + np.id, m.q); ST.stats.mixes++; addXP(nw ? 30 : 2); G.isNew = null; sfx(500, 0.1, 0.04, 'square'); setTimeout(() => sfx(800, 0.12, 0.04, 'square'), 90); toast(nw ? 'NEW PRODUCT: ' + np.n : 'MIXED ' + m.q + ' ' + np.n, nw ? '#8aff8a' : '#ffffff', 3); closeAll(); if (nw) msg(-1, 'NEW PRODUCT: ' + np.n + ' (' + fxRow(np.fx) + '). WORTH ABOUT ' + fmt(unitVal(np)) + ' A UNIT. SET ITS PRICE IN THE PHONE.'); } });
        return rows; } });
    }
    function packMenu() {
      openMenu({ title: 'PACKING TABLE', rows: () => { const rows = [info('BAGGIES ' + have('bag') + '   JARS ' + have('jar') + '   (1 BAGGIE = 1 BUD, 1 JAR = 5)')]; const buds = budList();
        if (!buds.length) rows.push(info('NO LOOSE BUDS. HARVEST OR MIX FIRST.', '#ff8a6a'));
        buds.forEach(o => { const pid = o.P.id, b = have('bag'), j = have('jar');
          const pack = (kind, n) => { const need = kind === 'g' ? n : n * 5; if (have(o.k) < need) return toast('NOT ENOUGH BUDS', '#ff8a6a'); if (have(kind === 'g' ? 'bag' : 'jar') < n) return toast(kind === 'g' ? 'NO EMPTY BAGGIES. HAZE HUT SELLS THEM' : 'NO EMPTY JARS. HAZE HUT SELLS THEM', '#ff8a6a'); if (!canAdd(ST.inv, kind + ':' + pid, n, slots() + 1)) return toast('BAG FULL', '#ff6a5a'); take(o.k, need); take(kind === 'g' ? 'bag' : 'jar', n); give(kind + ':' + pid, n); ST.stats.packed += n; sfx(820, 0.04, 0.035, 'square'); };
          rows.push({ ic: o.k, t: o.P.n + ' X' + o.n, sub: fmt(o.P.ask) + ' EACH. ' + fxRow(o.P.fx), c: QC[o.P.q], b: [{ t: 'BAG 1', f: () => pack('g', 1), dis: !b }, { t: 'BAG ALL', f: () => pack('g', Math.min(have(o.k), have('bag'))), dis: !b }, { t: 'JAR', f: () => pack('j', 1), dis: !j || o.n < 5 }] }); });
        return rows; } });
    }
    function stashMenu() {
      openMenu({ title: 'STASH', tabs: ['YOUR BAG', 'STASH'], tab: 0, rows: m => { const rows = [], src = m.tab ? ST.stash : ST.inv;
        rows.push(info(m.tab ? 'TAP TO TAKE. THE STASH IS SHARED BY ALL YOUR PLACES.' : 'TAP TO STORE. COPS CAN\'T FIND WHAT\'S IN THE STASH.')); if (!src.length) rows.push(info('EMPTY.'));
        src.forEach((s, i) => rows.push({ ic: s[0], t: itemName(s[0]), r: 'X' + s[1], c: isProd(s[0]) ? QC[(ST.prods[s[0].slice(2)] || { q: 0 }).q] : '#ffffff', f: () => { if (m.tab) { const left = addTo(ST.inv, s[0], s[1], slots()); const moved = s[1] - left; takeFrom(ST.stash, s[0], moved); if (left) toast('BAG FULL', '#ff6a5a'); } else { addTo(ST.stash, s[0], s[1]); ST.inv.splice(i, 1); } sfx(700, 0.03, 0.03, 'square'); } }));
        if (!m.tab && src.length) rows.push({ t: 'STORE ALL PRODUCT', c: '#8aff8a', f: () => { ST.inv = ST.inv.filter(s => { if (isProd(s[0])) { addTo(ST.stash, s[0], s[1]); return false; } return true; }); } });
        return rows; } });
    }
    function buyMenu(pr) {
      const D = PROPS_DEF[pr]; openMenu({ title: D.n, rows: () => { const rows = [info('FOR SALE. ' + D.st.filter(s => s[0] === 'pot').length + ' POT SPOTS, MIXING + PACKING TABLES' + (D.st.some(s => s[0] === 'bed') ? ', A BED' : '') + '.')];
        if (rank() < D.r) rows.push(info('THE OWNER WANTS A ' + RANKS[D.r] + ' OR BETTER.', '#ff8a6a'));
        else rows.push({ t: 'BUY FOR ' + fmt(D.p), c: '#8aff8a', dis: ST.money < D.p, sub: ST.money < D.p ? 'YOU NEED ' + fmt(D.p - ST.money) + ' MORE' : '', f: () => { if (ST.money < D.p) return; ST.money -= D.p; ST.own[pr] = 1; addXP(50); toast('YOU BOUGHT ' + D.n + '!', '#ffd23f', 3.5); JING('win', self); closeAll(); save(); } });
        return rows; } });
    }
    function custMenu(ci, n) {
      const c = CUST[ci], s = ST.cust[ci]; n.stop = 0.5; n.dir = Math.abs(P.x - n.x) > Math.abs(P.y - n.y) ? (P.x > n.x ? 2 : 1) : (P.y > n.y ? 0 : 3);
      openMenu({ title: c.n, rows: () => { n.stop = 0.5; const rows = [];
        rows.push({ info: true, t: DNAME[c.d] + (s.u ? '   LIKES YOU ' + Math.round(s.aff) + '%' : '   STRANGER'), bar: s.u ? [s.aff / 100, '#ff6aa8'] : null });
        rows.push({ info: true, t: 'WANTS: ' + c.pref.map(e => EF[e][0]).join(', '), c: '#c8c8ff' }); rows.push({ info: true, t: 'QUALITY: ' + QN[c.minQ] + ' OR BETTER' + (s.u ? '   HOOKED ' + Math.round(s.add * 100) + '%' : ''), c: QC[c.minQ] });
        const prods = []; for (const [k] of ST.inv) if ((k[0] === 'g' || k[0] === 'j') && k[1] === ':') { const Pp = ST.prods[k.slice(2)]; if (Pp && !prods.includes(Pp)) prods.push(Pp); }
        if (!s.u) {
          if (rank() < DRANK[c.d]) { rows.push(info('"WHO ARE YOU? COME BACK WHEN YOU\'RE SOMEBODY."', '#ff8a6a')); rows.push(info('NEEDS RANK ' + RANKS[DRANK[c.d]])); return rows; }
          const fr = c.fr.filter(f => ST.cust[f].u); if (!fr.length) { rows.push(info('"I DON\'T KNOW YOU, MAN."', '#ff8a6a')); rows.push(info('KNOWS: ' + c.fr.map(f => CUST[f].n).join(', ') + '. UNLOCK ONE OF THEM FIRST.')); return rows; }
          if (s.samp === ST.day) { rows.push(info('"I ALREADY SAID NO. MAYBE TOMORROW."', '#ff8a6a')); return rows; }
          rows.push(info('"' + CUST[fr[0]].n + ' SAYS YOU\'RE COOL. WHAT YOU GOT?"', '#ffffff')); rows.push({ head: true, t: 'GIVE A FREE SAMPLE (1 UNIT)' });
          if (!prods.length) rows.push(info('YOU HAVE NO PACKAGED PRODUCT ON YOU.', '#ff8a6a'));
          prods.forEach(Pp => { const m = matchN(ci, Pp), ch = clamp(0.3 + 0.18 * m + (Pp.q >= c.minQ ? 0.2 : -0.25) + rank() * 0.02, 0.05, 0.95);
            rows.push({ ic: (units(ST.inv, Pp.id) && cnt(ST.inv, 'g:' + Pp.id) ? 'g:' : 'j:') + Pp.id, t: Pp.n, sub: fxRow(Pp.fx), c: QC[Pp.q], r: Math.round(ch * 100) + '% LIKE', f: () => {
              if (cnt(ST.inv, 'g:' + Pp.id)) take('g:' + Pp.id, 1); else take('j:' + Pp.id, 1); witness();
              if (Math.random() < ch) { s.u = 1; s.aff = 30; s.add = 0.1; s.cd = ri(2, 5); ST.stats.samples++; addXP(40); say(n, pk(['OH WOW. OK, HIT ME UP.', 'THAT IS GOOD STUFF.', 'YEAH I\'M IN.']), 2.5); toast('NEW CUSTOMER: ' + c.n, '#8aff8a', 3); msg(ci, 'THAT SAMPLE WAS GOOD. I\'LL TEXT U WHEN I NEED MORE'); JING('win', self); }
              else { s.samp = ST.day; say(n, pk(['NAH. NOT FEELING IT.', 'MEH. NOT MY THING.', 'THAT\'S NOT WHAT I LIKE.']), 2.5); sfx(220, 0.2, 0.04, 'square'); }
              closeAll(); } }); });
          return rows;
        }
        const o = activeDeal(ci);
        if (o) { const Pp = ST.prods[o.pid], win = abs() >= o.t0 - 1, u = units(ST.inv, o.pid);
          rows.push({ head: true, t: 'DEAL: ' + o.qty + 'X ' + (Pp ? Pp.n : '???') + ' FOR ' + fmt(o.price) });
          if (!win) rows.push(info('"NOT YET. ' + SPOTS[o.spot].n + ' AT ' + hs(o.t0 % 24) + '."'));
          else rows.push({ t: 'HAND IT OVER', sub: 'YOU HAVE ' + u + ' UNITS', c: u >= o.qty ? '#8aff6a' : '#ff8a6a', dis: u < o.qty, f: () => { if (!takeUnits(o.pid, o.qty)) return toast('YOU DON\'T HAVE ENOUGH', '#ff8a6a'); const m = matchN(ci, Pp); ST.money += o.price; ST.stats.sold++; ST.stats.earned += o.price; ST.stats.units += o.qty; s.aff = Math.min(100, s.aff + 5 + m * 3); s.add = Math.min(1, s.add + 0.06 + 0.04 * m); o.st = 'done'; addXP(o.price / 4); say(n, pk(['APPRECIATE IT.', 'PLEASURE DOING BUSINESS.', 'U DA BEST.', 'SEE YA.']), 2); toast('+' + fmt(o.price), '#6aff8a', 2.5); JING('coin', self); witness(); closeAll(); } });
        }
        if (s.dl >= 0) { rows.push(info('"I BUY FROM ' + DEALDEF[s.dl].n + ' NOW."')); return rows; }
        rows.push({ head: true, t: 'SELL (THEY BOUGHT ' + s.bt + ' TIMES TODAY)' });
        if (!prods.length) rows.push(info('YOU HAVE NO PACKAGED PRODUCT ON YOU.', '#ff8a6a'));
        prods.forEach(Pp => { const unit = Math.max(1, Math.round(Math.min(Pp.ask, willing(ci, Pp)) * 0.92)), u = units(ST.inv, Pp.id), budget = c.bud[1] * (1 + s.add * 0.6), maxq = Math.max(1, Math.floor(budget / unit));
          const sell = q => { q = Math.min(q, u, maxq); if (s.bt >= 2) { say(n, "I'M GOOD FOR TODAY.", 2); closeAll(); return; } const m = matchN(ci, Pp), ch = 0.42 + s.add * 0.4 + s.aff / 250 + m * 0.1 - (Pp.q < c.minQ ? 0.3 : 0);
            if (Math.random() > ch) { say(n, pk(['NOT RIGHT NOW.', 'NAH, MAYBE LATER.', 'I\'M BROKE TODAY.']), 2); s.bt++; closeAll(); return; }
            takeUnits(Pp.id, q); const price = unit * q; ST.money += price; ST.stats.sold++; ST.stats.earned += price; ST.stats.units += q; s.bt++; s.aff = Math.min(100, s.aff + 2 + m); s.add = Math.min(1, s.add + 0.03 + 0.02 * m); addXP(price / 5); say(n, pk(['THANKS.', 'NICE.', 'COOL COOL.']), 1.6); toast('+' + fmt(price), '#6aff8a', 2); JING('coin', self); witness(); closeAll(); };
          rows.push({ ic: 'g:' + Pp.id, t: Pp.n + ' (' + u + ')', sub: fmt(unit) + ' EACH. ' + matchN(ci, Pp) + ' EFFECTS THEY LIKE', c: QC[Pp.q], b: [{ t: '1', f: () => sell(1) }, { t: '3', f: () => sell(3), dis: u < 3 }, { t: 'MAX', f: () => sell(u) }] }); });
        return rows; } });
    }
    function dealerMenu(di) {
      const D = DEALDEF[di], S = ST.dealers[di];
      openMenu({ title: 'DEALER: ' + D.n, tabs: S.h ? ['STATUS', 'GIVE', 'CUSTOMERS'] : null, tab: 0, rows: m => { const rows = [];
        if (!S.h) { rows.push(info('"I CAN MOVE YOUR PRODUCT TO YOUR CUSTOMERS. I KEEP 20%."')); rows.push(info('WORKS ' + DNAME[D.d] + ' AND ANYWHERE YOU SEND ME.'));
          if (rank() < D.r) rows.push(info('NEEDS RANK ' + RANKS[D.r], '#ff8a6a')); else rows.push({ t: 'HIRE FOR ' + fmt(D.p), c: '#8aff8a', dis: ST.money < D.p, f: () => { if (ST.money < D.p) return toast('NOT ENOUGH CASH', '#ff6a5a'); ST.money -= D.p; S.h = 1; addXP(60); toast(D.n + ' WORKS FOR YOU NOW', '#ffd23f', 3); back(); dealerMenu(di); } }); return rows; }
        if (m.tab === 0) { rows.push({ t: 'CASH WAITING: ' + fmt(S.cash), c: '#8aff8a', dis: !S.cash, f: () => { ST.money += S.cash; toast('+' + fmt(S.cash), '#6aff8a'); S.cash = 0; JING('coin', self); }, sub: 'TAP TO COLLECT' });
          rows.push(info(S.cust.length + ' CUSTOMERS. ' + S.inv.reduce((a, s) => a + s[1] * unitsOf(s[0]), 0) + ' UNITS IN STOCK.')); rows.push({ head: true, t: 'STOCK (TAP TO TAKE BACK)' });
          S.inv.forEach((s, i) => rows.push({ ic: s[0], t: itemName(s[0]), r: 'X' + s[1], f: () => { const left = addTo(ST.inv, s[0], s[1], slots()); const mv = s[1] - left; takeFrom(S.inv, s[0], mv); } })); return rows; }
        if (m.tab === 1) { rows.push(info('TAP PACKAGED PRODUCT TO HAND IT TO ' + D.n + '.')); let any = false; ST.inv.forEach((s, i) => { if (!(s[0][0] === 'g' || s[0][0] === 'j') || s[0][1] !== ':') return; any = true; rows.push({ ic: s[0], t: itemName(s[0]), r: 'X' + s[1], f: () => { if (S.inv.length >= 8 && !S.inv.some(q => q[0] === s[0])) return toast(D.n + "'S BAG IS FULL", '#ff8a6a'); addTo(S.inv, s[0], s[1]); ST.inv.splice(i, 1); } }); }); if (!any) rows.push(info('NO PACKAGED PRODUCT ON YOU.', '#ff8a6a')); return rows; }
        rows.push(info('ASSIGNED CUSTOMERS STOP TEXTING YOU AND BUY FROM ' + D.n + '. MAX 8.')); CUST.forEach((c, ci) => { const s = ST.cust[ci]; if (!s.u) return; const mine = s.dl === di, other = s.dl >= 0 && !mine;
          rows.push({ t: c.n, sub: DNAME[c.d] + (other ? ' - WITH ' + DEALDEF[s.dl].n : ''), r: mine ? 'ASSIGNED' : '', c: mine ? '#8aff8a' : other ? '#6a6a7a' : '#ffffff', dis: other, f: () => { if (mine) { s.dl = -1; S.cust = S.cust.filter(q => q !== ci); } else { if (S.cust.length >= 8) return toast('MAX 8 CUSTOMERS', '#ff8a6a'); s.dl = di; S.cust.push(ci); } } }); });
        return rows; } });
    }
    function phoneMenu(tab) {
      ST.unread = 0; openMenu({ title: 'PHONE', phone: true, tabs: ['MSG', 'BAG', 'PROD', 'PPL', 'MAP', 'ME'], tab: tab || 0, rows: m => { const rows = [];
        if (m.tab === 0) { const act = ST.offers.filter(o => o.st === 'acc'); if (act.length) rows.push({ head: true, t: 'DEALS TODAY' });
          act.forEach(o => { const Pp = ST.prods[o.pid], u = units(ST.inv, o.pid); rows.push({ t: CUST[o.c].n + ': ' + o.qty + 'X ' + (Pp ? Pp.n : '?'), sub: SPOTS[o.spot].n + ' ' + hs(o.t0 % 24) + '-' + hs(o.t1 % 24) + '  ' + fmt(o.price) + '  (HAVE ' + u + ')', subc: u >= o.qty ? '#8aff8a' : '#ff8a6a', b: [{ t: 'MARK', f: () => { ST.wp = { x: SPOTS[o.spot].x, y: SPOTS[o.spot].y, n: SPOTS[o.spot].n }; closeAll(); } }] }); });
          rows.push({ head: true, t: 'MESSAGES' }); if (!ST.msgs.length) rows.push(info('NO MESSAGES.'));
          ST.msgs.slice(0, 40).forEach(M => { const o = M.o ? ST.offers.find(q => q.id === M.o) : null, who = M.f >= 0 ? CUST[M.f].n : M.f === -2 ? 'UNCLE NICK' : 'FIZZ STREET';
            const r = { t: who, r: 'DAY ' + M.d + ' ' + hs(M.h), msg: M.s, c: M.f >= 0 ? '#8affc8' : M.f === -2 ? '#ffd23f' : '#c8c8ff' };
            if (o && o.st === 'offer') r.b = [{ t: 'YES', c: '#8aff8a', f: () => { o.st = 'acc'; msg(o.c, pk(['OK SEE U THERE', 'BET', 'COOL. DONT BE LATE'])); sfx(900, 0.05, 0.04, 'square'); } }, { t: '+15%', f: () => { const Pp = ST.prods[o.pid], w = Pp ? willing(o.c, Pp) * o.qty : o.price, np = Math.round(o.price * 1.15 / 5) * 5, ch = clamp(1 - (np / w - 0.95) * 2.5, 0.08, 0.9); if (Math.random() < ch) { o.price = np; o.st = 'acc'; msg(o.c, 'FINE. ' + fmt(np) + '. SEE U THERE'); } else { o.st = 'dec'; msg(o.c, 'NAH TOO MUCH. FORGET IT'); } } }, { t: 'NO', c: '#ff8a6a', f: () => { o.st = 'dec'; ST.cust[o.c].aff = Math.max(0, ST.cust[o.c].aff - 2); msg(o.c, 'OK NVM'); } }];
            else if (o) r.r = { acc: 'ACCEPTED', done: 'DONE', miss: 'MISSED', dec: 'DECLINED', exp: 'EXPIRED' }[o.st] || '';
            rows.push(r); }); return rows; }
        if (m.tab === 1) { rows.push(info('CASH ' + fmt(ST.money) + '   SLOTS ' + ST.inv.length + '/' + slots() + '   CAN ' + ST.can + '/' + (ST.up.up_can ? 10 : 5), '#8aff8a')); if (!ST.inv.length) rows.push(info('YOUR BAG IS EMPTY.'));
          ST.inv.forEach(s => rows.push({ ic: s[0], t: itemName(s[0]), r: 'X' + s[1], c: isProd(s[0]) ? QC[(ST.prods[s[0].slice(2)] || { q: 0 }).q] : '#ffffff', sub: isProd(s[0]) ? fxRow((ST.prods[s[0].slice(2)] || { fx: [] }).fx) : '' })); return rows; }
        if (m.tab === 2) { const L = Object.values(ST.prods); rows.push(info('SET YOUR ASKING PRICE PER UNIT. CUSTOMERS ONLY ORDER LISTED PRODUCTS.')); if (!L.length) rows.push(info('NO PRODUCTS YET. GROW SOMETHING!'));
          L.forEach(Pp => { const v = unitVal(Pp); rows.push({ t: Pp.n, c: QC[Pp.q], sub: 'ASK ' + fmt(Pp.ask) + '  VALUE ' + fmt(v) + '  STOCK ' + (units(ST.inv, Pp.id) + units(ST.stash, Pp.id) + cnt(ST.inv, 'b:' + Pp.id) + cnt(ST.stash, 'b:' + Pp.id)), subc: Pp.ask > v * 1.25 ? '#ff8a6a' : '#c8c8d8', b: [{ t: '-', f: () => { Pp.ask = Math.max(1, Pp.ask - Math.max(1, Math.round(Pp.ask * 0.05))); } }, { t: '+', f: () => { Pp.ask += Math.max(1, Math.round(Pp.ask * 0.05)); } }, { t: Pp.l ? 'ON' : 'OFF', c: Pp.l ? '#8aff8a' : '#ff8a6a', f: () => { Pp.l = Pp.l ? 0 : 1; } }] }); fxRows(Pp.fx, rows, false); }); return rows; }
        if (m.tab === 3) { const known = CUST.map((c, i) => i).filter(i => ST.cust[i].u || CUST[i].fr.some(f => ST.cust[f].u)); rows.push(info(ST.cust.filter(s => s.u).length + ' CUSTOMERS. FRIENDS OF CUSTOMERS CAN BE SAMPLED.'));
          known.sort((a, b) => ST.cust[b].u - ST.cust[a].u).forEach(ci => { const c = CUST[ci], s = ST.cust[ci], n = NPCS.find(q => q.ci === ci);
            rows.push({ t: c.n + (s.u ? '' : ' (NOT A CUSTOMER)'), c: s.u ? '#ffffff' : '#a8a8b8', sub: DNAME[c.d] + ' - ' + c.pref.map(e => EF[e][0]).join(', ') + ' - ' + QN[c.minQ], bar: s.u ? [s.aff / 100, '#ff6aa8'] : null, b: n ? [{ t: 'FIND', f: () => { ST.wp = { x: n.x, y: n.y, n: c.n, ci }; closeAll(); } }] : [] }); }); return rows; }
        if (m.tab === 4) { rows.push({ map: true }); return rows; }
        const r = rank(), nx = RXP[r + 1]; rows.push({ info: true, t: RANKS[r], c: '#ffd23f', bar: nx ? [(ST.xp - RXP[r]) / (nx - RXP[r]), '#ffd23f'] : [1, '#ffd23f'] }); rows.push(info(nx ? ST.xp + ' / ' + nx + ' XP' : ST.xp + ' XP. MAXED OUT.'));
        if (nx) { rows.push({ head: true, t: 'NEXT: ' + RANKS[r + 1] }); UNL[r + 1].forEach(u => rows.push(info('- ' + u))); }
        if (ST.quest < QUEST.length) rows.push({ head: true, t: 'GOAL: ' + QUEST[ST.quest][0] });
        rows.push({ head: true, t: 'STATS' }); const S = ST.stats; [['SALES', S.sold], ['MONEY MADE', fmt(S.earned)], ['UNITS SOLD', S.units], ['POCKETS PICKED', S.picks], ['TIMES ARRESTED', S.arrests], ['PRODUCTS FOUND', Object.keys(ST.prods).length], ['DAY', ST.day]].forEach(([a, b]) => rows.push({ info: true, t: a, r: String(b) }));
        rows.push({ t: 'SAVE AND QUIT TO TITLE', c: '#ffd23f', f: () => { save(); closeAll(); G.mode = 'title'; self.state = 'ready'; } });
        return rows; } });
    }
    /* ---------- buffer + text ---------- */
    function lay() {
      const S = self, W = S.W || 390, H = S.H || 700, s = Math.max(2, Math.round(Math.min(W, H) / 210)), bw = Math.ceil(W / s), bh = Math.ceil(H / s);
      G.s = s; G.px = Math.floor((S.ox || 0) / s); G.py = Math.floor((S.oy || 0) / s); G.pw = Math.floor((S.w || W) / s); G.ph = Math.floor((S.h || H) / s);
      if (G.bw !== bw || G.bh !== bh || !G.buf) { G.bw = bw; G.bh = bh; if (G.buf) { G.buf.width = bw; G.buf.height = bh; } }
    }
    function bufs() { if (!G.buf) { const [o, c] = cv(G.bw, G.bh); G.buf = o; G.bc = c; } }
    const twid = s => { let w = 0; for (const ch of String(s).toUpperCase()) w += (ch === ' ' || !KF[ch]) ? 4 : 6; return Math.max(0, w - 1); };
    function tx(b, str, x, y, col, al, sc, sh) {
      sc = sc || 1; str = String(str).toUpperCase(); const key = str + '|' + col + '|' + sc + '|' + (sh || ''); let o = G.cache.get(key);
      if (!o) { if (G.cache.size > 700) G.cache.clear(); const [c0, c] = cv(Math.max(1, twid(str) * sc + (sh ? sc : 0)), 7 * sc + (sh ? sc : 0)); const dr = (ox, oy, colr) => { c.fillStyle = colr; let cx = 0; for (const ch of str) { const g = KF[ch]; if (ch === ' ' || !g) { cx += 4; continue; } for (let i = 0; i < 35; i++) if (g[i] === '1') c.fillRect(ox + (cx + i % 5) * sc, oy + ((i / 5) | 0) * sc, sc, sc); cx += 6; } }; if (sh) dr(sc, sc, sh); dr(0, 0, col); o = c0; G.cache.set(key, o); }
      b.drawImage(o, Math.round(al === 'center' ? x - o.width / 2 : al === 'right' ? x - o.width : x), Math.round(y)); return o.width;
    }
    const swid = (s, sc) => Math.max(0, String(s).length * 4 - 1) * (sc || 1);
    function ts(b, str, x, y, col, al, sc, sh) {
      sc = sc || 1; str = String(str).toUpperCase(); const key = '~' + str + '|' + col + '|' + sc + '|' + (sh || ''); let o = G.cache.get(key);
      if (!o) { if (G.cache.size > 700) G.cache.clear(); const [c0, c] = cv(Math.max(1, swid(str, sc) + (sh ? sc : 0)), 5 * sc + (sh ? sc : 0)); const dr = (ox, oy, colr) => { c.fillStyle = colr; let cx = 0; for (const ch of str) { const g = F3[ch]; if (g) for (let r = 0; r < 5; r++) for (let k = 0; k < 3; k++) if (g[r] & (4 >> k)) c.fillRect(ox + (cx + k) * sc, oy + r * sc, sc, sc); cx += 4; } }; if (sh) dr(sc, sc, sh); dr(0, 0, col); o = c0; G.cache.set(key, o); }
      b.drawImage(o, Math.round(al === 'center' ? x - o.width / 2 : al === 'right' ? x - o.width : x), Math.round(y)); return o.width;
    }
    function wrap(s, w) { const cpl = Math.max(4, Math.floor((w + 1) / 4)), out = []; let cur = ''; for (const wd of String(s).split(' ')) { if ((cur + ' ' + wd).trim().length > cpl) { if (cur) out.push(cur); cur = wd; while (cur.length > cpl) { out.push(cur.slice(0, cpl)); cur = cur.slice(cpl); } } else cur = (cur + ' ' + wd).trim(); } if (cur) out.push(cur); return out; }
    const box = (b, x, y, w, h, f, l) => { b.fillStyle = l || '#000'; b.fillRect(x, y, w, h); b.fillStyle = f; b.fillRect(x + 1, y + 1, w - 2, h - 2); };
    /* ---------- world drawing ---------- */
    function drawPot(c, X, Y, p) {
      if (!p.has) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(X + 3, Y + 6, 10, 7); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(X + 4, Y + 7, 8, 1); return; }
      c.fillStyle = '#a8582a'; c.fillRect(X + 3, Y + 7, 10, 7); c.fillStyle = '#c8683a'; c.fillRect(X + 3, Y + 7, 10, 5); c.fillStyle = '#e8885a'; c.fillRect(X + 2, Y + 6, 12, 2);
      if (p.soil >= 0) { c.fillStyle = p.w > 0 ? '#3a2616' : '#7a5a3a'; c.fillRect(X + 3, Y + 6, 10, 1); if (p.soil === 2) { c.fillStyle = '#ffd23f'; c.fillRect(X + 5, Y + 6, 1, 1); } if (p.soil === 1) { c.fillStyle = '#c86aff'; c.fillRect(X + 9, Y + 6, 1, 1); } }
      if (p.s < 0) return; const S = STR[p.s], k = Math.min(1, p.g / growH(p)), A = S.c, B = S.c2;
      const px = (x, y, col) => { c.fillStyle = col; c.fillRect(X + x, Y + y, 1, 1); };
      if (k < 0.15) { px(8, 5, A); px(7, 4, A); px(9, 4, A); }
      else if (k < 0.5) { c.fillStyle = B; c.fillRect(X + 8, Y + 1, 1, 5); for (const [x, y] of [[6, 3], [5, 2], [10, 3], [11, 2], [7, 1], [9, 1], [6, 4], [10, 4]]) px(x, y, A); }
      else { const h = k >= 1 ? 9 : 7; c.fillStyle = B; c.fillRect(X + 8, Y - h + 6, 1, h); for (let i = 0; i < h; i += 2) { const y = 6 - h + i; c.fillStyle = A; c.fillRect(X + 4 + (i >> 2), Y + y, 4, 1); c.fillRect(X + 9, Y + y + 1, 4 - (i >> 2), 1); c.fillStyle = B; c.fillRect(X + 5, Y + y + 1, 2, 1); }
        if (k >= 1) { const tw = Math.floor(G.t * 3) % 2; for (const [x, y] of [[8, -4], [5, -1], [11, 0], [7, 2]]) { px(x, y, '#e8ffd0'); px(x + 1, y, p.s === 2 ? '#c88aff' : '#ffb04a'); } if (tw) px(12, -5, '#ffffff'); } }
      if (k < 1 && p.w <= 0 && Math.floor(G.t * 2) % 2) { c.fillStyle = '#4ab8ff'; c.fillRect(X + 12, Y - 3, 2, 3); c.fillRect(X + 11, Y - 1, 4, 2); }
    }
    function drawProp(c, p) {
      const X = p.x * T, Y = p.y * T, r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(X + x, Y + y, w, h); };
      switch (p.k) {
        case 'pcar': c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(X + 4, Y + 9, 11, 19); c.drawImage(carSprite(p.col, (p.x * 7 + p.y) % 2 ? 3 : 1), X + 3, Y + 7); break;
        case 'fountain': case 'bigfountain': { const w = p.w * T, h = p.h * T, cx = X + w / 2, cy = Y + h / 2; c.fillStyle = '#8a8a90'; c.beginPath(); c.ellipse(cx, cy, w / 2, h / 2, 0, 0, TAU); c.fill(); c.fillStyle = '#a8a8b0'; c.beginPath(); c.ellipse(cx, cy - 1, w / 2 - 1, h / 2 - 1, 0, 0, TAU); c.fill(); c.fillStyle = '#3a8ac8'; c.beginPath(); c.ellipse(cx, cy, w / 2 - 4, h / 2 - 4, 0, 0, TAU); c.fill();
          c.fillStyle = '#8ad8ff'; for (let k = 0; k < 6; k++) { const a = G.t * 2 + k, rr = (w / 2 - 6) * ((G.t * 0.7 + k / 6) % 1); c.fillRect(Math.round(cx + Math.cos(a) * rr), Math.round(cy + Math.sin(a) * rr * h / w), 1, 1); } c.fillStyle = '#c8c8d0'; c.fillRect(cx - 2, cy - 6, 4, 8); c.fillStyle = '#e8f8ff'; c.fillRect(cx - 1, cy - 9 - (Math.floor(G.t * 6) % 2), 2, 4); break; }
        case 'bench': r(1, 6, 14, 2, '#8a5a3a'); r(1, 9, 14, 2, '#8a5a3a'); r(2, 11, 1, 3, '#3a3a3a'); r(13, 11, 1, 3, '#3a3a3a'); r(1, 6, 14, 1, '#a87a4a'); break;
        case 'dumpster': r(1, 2, 30, 13, '#2a6a3a'); r(1, 2, 30, 3, '#3a8a4a'); r(3, 6, 26, 1, '#1a4a2a'); r(4, 15, 3, 1, '#1a1a1a'); r(25, 15, 3, 1, '#1a1a1a'); break;
        case 'counter': r(0, 2, 16, 12, '#6a4028'); r(0, 2, 16, 5, '#a86a3a'); r(0, 2, 16, 1, '#c88a5a'); if ((p.x + p.y) % 4 === 0) { r(4, -2, 8, 5, '#3a3a42'); r(5, -1, 6, 2, '#6ae88a'); } break;
        case 'shelf': r(1, 0, 14, 15, '#6a4a2a'); for (let k = 0; k < 3; k++) { r(2, 1 + k * 5, 12, 4, '#3a2a1a'); for (let j = 0; j < 4; j++) r(3 + j * 3, 2 + k * 5, 2, 3, ['#e83a3a', '#3a8ae8', '#e8c83a', '#3ac86a', '#e8e8e8'][(p.x + j + k * 2) % 5]); } break;
        case 'bed': r(1, 2, 30, 12, '#4a3a2a'); r(2, 3, 28, 10, '#e8e8f0'); r(3, 4, 7, 8, '#ffffff'); r(11, 3, 19, 10, '#4a6ac8'); r(11, 3, 19, 2, '#6a8ae8'); break;
        case 'bed2': break;
        case 'sink': r(2, 2, 12, 11, '#c8c8d0'); r(3, 4, 10, 7, '#8a98a8'); r(7, 1, 2, 4, '#a8a8b0'); r(4, 5, 8, 5, '#6a98c8'); break;
        case 'stash': r(1, 0, 14, 15, '#5a3a22'); r(2, 1, 12, 6, '#8a5a32'); r(2, 8, 12, 6, '#8a5a32'); r(3, 2, 5, 4, '#c8a878'); r(9, 9, 4, 4, '#c8a878'); r(7, 3, 2, 1, '#3a2a1a'); r(4, 10, 3, 3, '#5ac84a'); break;
        case 'mix': r(0, 3, 16, 10, '#7a7a82'); r(0, 3, 16, 2, '#a8a8b0'); r(2, -1, 5, 6, '#c8e8ff'); r(3, 0, 3, 3, '#6ae88a'); r(2, 5, 5, 2, '#3a3a42'); r(9, 4, 5, 3, '#e8e8e8'); r(10, 5, 3, 1, '#ff6a8a'); r(1, 13, 2, 2, '#4a4a52'); r(13, 13, 2, 2, '#4a4a52'); break;
        case 'pack': r(0, 3, 16, 10, '#8a6a4a'); r(0, 3, 16, 2, '#a8885a'); r(2, 2, 6, 4, '#c8c8d0'); r(3, 1, 4, 1, '#3a3a42'); r(4, 3, 2, 1, '#ff3a3a'); r(10, 4, 4, 5, '#d8e8f0'); r(10, 4, 4, 1, '#e83a3a'); r(11, 6, 2, 2, '#5ac84a'); break;
        case 'pot': drawPot(c, X, Y, ST.pots[p.pr][p.pi]); break;
        case 'pump': r(3, 1, 10, 14, '#c83a3a'); r(4, 3, 8, 4, '#2a2a2a'); r(5, 4, 6, 2, '#6ae88a'); r(13, 6, 2, 6, '#3a3a3a'); break;
        case 'net': c.fillStyle = '#e8e8e8'; c.fillRect(X, Y + 7, p.w * T, 2); c.fillStyle = 'rgba(30,30,30,.5)'; for (let x = 0; x < p.w * T; x += 3) c.fillRect(X + x, Y + 9, 1, 2); break;
        case 'crate': r(2, 2, 12, 12, '#a87a4a'); r(2, 2, 12, 1, '#c89a6a'); r(2, 7, 12, 1, '#7a5a32'); r(7, 2, 1, 12, '#7a5a32'); break;
        case 'container': { const w = p.w * T, h = p.h * T; c.fillStyle = shadeC(p.col, -0.3); c.fillRect(X, Y, w, h); c.fillStyle = p.col; c.fillRect(X, Y, w, h - 3); c.fillStyle = shadeC(p.col, -0.15); for (let x = 2; x < w; x += 3) c.fillRect(X + x, Y + 1, 1, h - 5); c.fillStyle = shadeC(p.col, 0.2); c.fillRect(X, Y, w, 1); break; }
        case 'hoop': r(7, -14, 2, 22, '#5a5a62'); r(2, -18, 12, 7, '#f0f0f0'); r(5, -13, 6, 1, '#e83a3a'); break;
        case 'flag': r(7, -12, 1, 18, '#e8e8e8'); r(8, -12, 6, 4, '#e83a3a'); r(5, 5, 5, 2, '#2a2a2a'); break;
        case 'crane': r(4, 4, 40, 40, 'rgba(0,0,0,.2)'); r(6, 6, 6, 36, '#e8b82a'); r(36, 6, 6, 36, '#e8b82a'); r(6, 6, 36, 6, '#e8b82a'); r(20, -30, 8, 40, '#e8b82a'); r(-30, -30, 90, 6, '#f0c83a'); r(54, -30, 2, 30, '#2a2a2a'); r(50, 0, 10, 5, '#3a3a3a'); break;
        case 'canopy': c.fillStyle = 'rgba(232,232,232,.92)'; c.fillRect(X, Y - 4, p.w * T, p.h * T - 4); c.fillStyle = '#e83a3a'; c.fillRect(X, Y + p.h * T - 10, p.w * T, 3); c.fillStyle = '#ffd23f'; c.fillRect(X, Y - 4, p.w * T, 2); break;
      }
    }
    const SPRITE_PROPS = { hoop: 1, flag: 1, crane: 1 };
    function drawBld(c, b) {
      const X = b.x * T, Y = b.y * T, W = b.w * T, H = b.h * T, fh = b.fh * T, RH = H - fh, fy = Y + RH, st = b.style;
      c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(X + W, Y + 5, 5, H - 3); c.fillRect(X + 4, Y + H, W + 1, 3);
      // facade
      c.fillStyle = b.wall; c.fillRect(X, fy, W, fh); c.fillStyle = shadeC(b.wall, -0.25); c.fillRect(X, fy + fh - 1, W, 1); c.fillRect(X, fy, W, 1);
      if (st === 'brick' || st === 'motel' || st === 'barn') { c.fillStyle = shadeC(b.wall, -0.12); for (let y = fy + 3; y < fy + fh - 1; y += 3) c.fillRect(X, y, W, 1); for (let y = fy + 1; y < fy + fh - 1; y += 3) for (let x = X + ((y / 3) & 1) * 3; x < X + W; x += 6) c.fillRect(x, y, 1, 2); }
      if (st === 'ware') { c.fillStyle = shadeC(b.wall, -0.15); for (let x = X; x < X + W; x += 3) c.fillRect(x, fy, 1, fh); }
      const dX = (b.x + b.dx) * T; const glass = st === 'tower' || st === 'police' || st === 'bank' ? '#6aa0c8' : '#5a8ab0';
      if (st === 'tower') { for (let y = fy + 3; y < fy + fh - 4; y += 9) { c.fillStyle = '#3a5a7a'; c.fillRect(X + 2, y, W - 4, 6); c.fillStyle = glass; for (let x = X + 3; x < X + W - 4; x += 5) { c.fillRect(x, y + 1, 4, 4); G.wins.push([x, y + 1, 4, 4, hsh(b.id * 13 + x, y) < 0.45]); } } }
      else if (st === 'ware') { for (let x = X + 6; x + 18 < X + W; x += 30) { c.fillStyle = '#6a6a72'; c.fillRect(x, fy + fh - 16, 18, 16); c.fillStyle = '#8a8a92'; for (let y = fy + fh - 15; y < fy + fh; y += 2) c.fillRect(x + 1, y, 16, 1); } }
      else { for (let x = X + 4; x + 9 <= X + W - 2; x += 14) { if (Math.abs(x + 4 - (dX + 8)) < 12) continue; const wy = fy + Math.max(3, (fh - 9) >> 1); c.fillStyle = shadeC(b.wall, -0.35); c.fillRect(x - 1, wy - 1, 10, 8); c.fillStyle = glass; c.fillRect(x, wy, 8, 6); c.fillStyle = '#a8d0e8'; c.fillRect(x, wy, 3, 2); G.wins.push([x, wy, 8, 6, hsh(b.id * 7 + x, wy) < 0.6]); if (st === 'house' || st === 'villa') { c.fillStyle = '#5a7a3a'; c.fillRect(x - 1, wy + 7, 10, 2); } } }
      if (st !== 'tower' && st !== 'trailer') { const dy = fy + fh - 13, open = b.enter; c.fillStyle = '#2a1a10'; c.fillRect(dX + 2, dy - 1, 12, 14); c.fillStyle = open ? (b.shop ? '#a8d0e8' : '#7a4a2a') : '#6a4a32'; c.fillRect(dX + 3, dy, 10, 13); if (b.shop) { c.fillStyle = '#e8f4ff'; c.fillRect(dX + 4, dy + 1, 3, 4); c.fillStyle = '#6a8aa8'; c.fillRect(dX + 7, dy, 1, 13); } else { c.fillStyle = '#ffd23f'; c.fillRect(dX + 11, dy + 7, 1, 1); } if (b.prop != null && !ST.own[b.prop]) { c.fillStyle = '#c8c8c8'; c.fillRect(dX + 4, dy + 5, 8, 1); c.fillRect(dX + 4, dy + 8, 8, 1); } }
      else if (st === 'tower') { c.fillStyle = '#2a3a4a'; c.fillRect(dX + 2, fy + fh - 11, 12, 11); c.fillStyle = '#8ac8e8'; c.fillRect(dX + 3, fy + fh - 10, 4, 10); c.fillRect(dX + 9, fy + fh - 10, 4, 10); }
      if (b.awn) { const ax = b.shop ? X + 2 : dX - 8, aw = b.shop ? W - 4 : 32; for (let x = 0; x < aw; x += 4) { c.fillStyle = (x >> 2) % 2 ? '#f8f8f8' : b.awn; c.fillRect(ax + x, fy, 4, 4); } c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(ax, fy + 4, aw, 1); }
      // roof
      const R = b.roof; c.fillStyle = R; c.fillRect(X, Y, W, RH);
      if (st === 'house' || st === 'villa' || st === 'shed' || st === 'barn' || st === 'motel') {
        const mid = Y + (RH >> 1); c.fillStyle = shadeC(R, 0.14); c.fillRect(X, Y, W, mid - Y); c.fillStyle = shadeC(R, -0.1); c.fillRect(X, mid, W, Y + RH - mid);
        c.fillStyle = shadeC(R, -0.22); for (let y = Y + 2; y < Y + RH; y += 3) { if (Math.abs(y - mid) < 2) continue; c.fillRect(X, y, W, 1); for (let x = X + ((y / 3) & 1) * 2; x < X + W; x += 5) c.fillRect(x, y - 2, 1, 2); }
        c.fillStyle = st === 'barn' ? '#f0f0f0' : shadeC(R, 0.3); c.fillRect(X, mid - 1, W, 2); c.fillStyle = shadeC(R, -0.35); c.fillRect(X, Y + RH - 1, W, 1); c.fillRect(X, Y, 1, RH); c.fillRect(X + W - 1, Y, 1, RH);
        if (st === 'house' || st === 'villa') { const cx = X + W - 14 - (b.id % 3) * 8; c.fillStyle = '#7a4a3a'; c.fillRect(cx, Y + 2, 6, 7); c.fillStyle = '#5a3a2a'; c.fillRect(cx, Y + 2, 6, 2); }
        if (st === 'barn') { c.fillStyle = '#f0f0f0'; c.fillRect(X, Y, W, 1); c.fillRect(X, Y + RH - 2, W, 1); }
      } else if (st === 'trailer') { c.fillStyle = shadeC(R, -0.12); for (let x = X + 2; x < X + W; x += 4) c.fillRect(x, Y, 1, RH); c.fillStyle = shadeC(R, -0.3); c.fillRect(X, Y + RH - 1, W, 1); }
      else if (st === 'ware') { c.fillStyle = shadeC(R, -0.14); for (let x = X + 1; x < X + W; x += 3) c.fillRect(x, Y, 1, RH); c.fillStyle = shadeC(R, 0.2); c.fillRect(X, Y, W, 2); c.fillStyle = shadeC(R, -0.3); c.fillRect(X, Y + RH - 2, W, 2); }
      else { c.fillStyle = shadeC(R, 0.2); c.fillRect(X, Y, W, 2); c.fillRect(X, Y, 2, RH); c.fillStyle = shadeC(R, -0.25); c.fillRect(X, Y + RH - 2, W, 2); c.fillRect(X + W - 2, Y, 2, RH); c.fillStyle = shadeC(R, -0.06); c.fillRect(X + 4, Y + 4, W - 8, RH - 8);
        const r1 = hsh(b.id, 3), r2 = hsh(b.id, 9); if (W > 40 && RH > 30) { c.fillStyle = '#a8a8b0'; c.fillRect(X + 8 + ((r1 * (W - 30)) | 0), Y + 8 + ((r2 * (RH - 26)) | 0), 10, 8); c.fillStyle = '#6a6a72'; c.fillRect(X + 10 + ((r1 * (W - 30)) | 0), Y + 10 + ((r2 * (RH - 26)) | 0), 6, 4); }
        if (W > 24) { c.fillStyle = shadeC(R, -0.3); c.fillRect(X + W - 12 - ((r2 * 10) | 0), Y + RH - 12, 5, 5); }
        if (st === 'police') { c.fillStyle = '#2a4aa8'; c.fillRect(X + 4, Y + RH / 2 - 5, W - 8, 10); ts(c, 'POLICE', X + W / 2, Y + RH / 2 - 2, '#ffffff', 'center'); }
        if (st === 'tower' && W >= 96 && RH >= 64) { c.strokeStyle = '#e8e8e8'; c.lineWidth = 1; c.beginPath(); c.arc(X + W / 2, Y + RH / 2, 12, 0, TAU); c.stroke(); ts(c, 'H', X + W / 2, Y + RH / 2 - 2, '#e8e8e8', 'center'); } }
      // sign
      let sg = b.sign; if (b.prop != null) sg = ST.own[b.prop] ? PROPS_DEF[b.prop].n : 'FOR SALE ' + fmt(PROPS_DEF[b.prop].p);
      if (sg && st !== 'police') { const w = swid(sg) + 6, sx = Math.round(X + W / 2 - w / 2), sy = fy - 9; c.fillStyle = '#1a1a22'; c.fillRect(sx, sy, w, 9); c.fillStyle = b.prop != null && !ST.own[b.prop] ? '#e83a3a' : '#2a2a38'; c.fillRect(sx + 1, sy + 1, w - 2, 7); ts(c, sg, sx + 3, sy + 2, b.prop != null && !ST.own[b.prop] ? '#ffffff' : '#ffe08a'); G.wins.push([sx + 1, sy + 1, w - 2, 7, 'sign']); }
    }
    function drawChar(c, n, L, sel) {
      const x = Math.round(n.x), y = Math.round(n.y), fr = n.mv ? 1 + (Math.floor(n.anim) % 2) : 0;
      c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x - 4, y - 1, 8, 2); c.fillRect(x - 3, y - 2, 6, 4);
      if (n === P && ST.up.up_board && P.mv) { c.fillStyle = '#e83a3a'; if (P.dir === 1 || P.dir === 2) c.fillRect(x - 6, y - 1, 12, 3); else c.fillRect(x - 2, y - 6, 4, 11); c.fillStyle = '#1a1a1a'; c.fillRect(x - 5, y + 1, 2, 1); c.fillRect(x + 3, y + 1, 2, 1); }
      c.drawImage(charSprite(L, n.dir, fr), x - 6, y - 17 - (n === P && ST.up.up_board && P.mv ? 2 : 0));
    }
    function bubble(c, s, x, y, col) { const lines = wrap(s, 70), w = Math.max(...lines.map(l => swid(l))) + 6, h = lines.length * 6 + 4, bx = Math.round(x - w / 2), by = Math.round(y - h); c.fillStyle = '#1a1a1a'; c.fillRect(bx - 1, by - 1, w + 2, h + 2); c.fillStyle = col || '#ffffff'; c.fillRect(bx, by, w, h); c.fillRect(Math.round(x) - 1, by + h, 3, 2); lines.forEach((l, i) => ts(c, l, bx + 3, by + 2 + i * 6, '#1a1a1a')); }
    function drawWorld(b) {
      const L = G.camL, Tp = G.camT, vw = G.pw, vh = G.ph, ox = G.px, oy = G.py, atl = atlas(), fr = Math.floor(G.t * 1.5);
      b.save(); b.beginPath(); b.rect(ox, oy, vw, vh); b.clip(); b.translate(ox - L, oy - Tp); G.wins.length = 0;
      const x0 = Math.max(0, Math.floor(L / T)), y0 = Math.max(0, Math.floor(Tp / T)), x1 = Math.min(MW - 1, Math.floor((L + vw) / T)), y1 = Math.min(MH - 1, Math.floor((Tp + vh) / T));
      for (let ty = y0; ty <= y1; ty++) for (let tx2 = x0; tx2 <= x1; tx2++) { const i = ty * MW + tx2, t = MAP[i]; let v = (hsh(tx2, ty) * 4) | 0; if (t === WA || t === PL) v = (v + fr) & 3; b.drawImage(atl, t * 16, v * 16, 16, 16, tx2 * T, ty * T, 16, 16);
        const X = tx2 * T, Y = ty * T;
        if (t === RD || t === BR) { const f = RF[i]; if (PW[i]) { b.fillStyle = 'rgba(232,232,224,.85)'; if (f === 1) for (let k = 1; k < 16; k += 4) b.fillRect(X + k, Y + 3, 2, 10); else for (let k = 1; k < 16; k += 4) b.fillRect(X + 3, Y + k, 10, 2); }
          else if (f === 1 && (RF[i + 1] & 1) && RF[i + 1] !== 3 && (ty & 1)) { b.fillStyle = '#d8b838'; b.fillRect(X + 15, Y + 2, 2, 10); } else if (f === 2 && (RF[i + MW] & 2) && RF[i + MW] !== 3 && (tx2 & 1)) { b.fillStyle = '#d8b838'; b.fillRect(X + 2, Y + 15, 10, 2); }
          if (t === BR && !f) { const n1 = tAt(tx2, ty - 1), n2 = tAt(tx2, ty + 1); b.fillStyle = '#c8c8d0'; if (n1 === WA) b.fillRect(X, Y, 16, 2); if (n2 === WA) b.fillRect(X, Y + 14, 16, 2); } }
        else if (t === SW) { b.fillStyle = '#8a8478'; if (RF[i - 1] && MAP[i - 1] !== SW) b.fillRect(X, Y, 1, 16); if (RF[i + 1] && MAP[i + 1] !== SW) b.fillRect(X + 15, Y, 1, 16); if (RF[i - MW] && MAP[i - MW] !== SW) b.fillRect(X, Y, 16, 1); if (RF[i + MW] && MAP[i + MW] !== SW) b.fillRect(X, Y + 15, 16, 1); }
        else if (t === PL) { b.fillStyle = '#f0f0f0'; if (MAP[i - 1] !== PL) b.fillRect(X, Y, 2, 16); if (MAP[i + 1] !== PL) b.fillRect(X + 14, Y, 2, 16); if (MAP[i - MW] !== PL) b.fillRect(X, Y, 16, 2); if (MAP[i + MW] !== PL) b.fillRect(X, Y + 14, 16, 2); }
        else if (t === WA) { b.fillStyle = 'rgba(200,232,255,.5)'; const L2 = q => q !== WA && q !== BR && q !== PL; if (L2(tAt(tx2, ty - 1))) b.fillRect(X, Y, 16, 1); if (L2(tAt(tx2 - 1, ty))) b.fillRect(X, Y, 1, 16); if (L2(tAt(tx2 + 1, ty))) b.fillRect(X + 15, Y, 1, 16); }
        else if (t === LT && (tx2 & 1) && tAt(tx2, ty - 1) !== LT) { b.fillStyle = 'rgba(255,255,255,.55)'; b.fillRect(X, Y, 1, 12); }
        else if (t === CT) { b.fillStyle = '#e8e8e8'; if (MAP[i - 1] !== CT) b.fillRect(X, Y, 1, 16); if (MAP[i + 1] !== CT) b.fillRect(X + 15, Y, 1, 16); if (MAP[i - MW] !== CT) b.fillRect(X, Y, 16, 1); if (MAP[i + MW] !== CT) b.fillRect(X, Y + 15, 16, 1); } }
      const inV = (x, y, m) => x > L - m && x < L + vw + m && y > Tp - m && y < Tp + vh + m;
      for (const p of PROPS) if (!SPRITE_PROPS[p.k] && p.k !== 'canopy' && inV(p.x * T, p.y * T, 48)) { if (p.b != null && p.b !== P.bid) continue; drawProp(b, p); }
      for (const q of BLD) { if (q.id === P.bid) continue; if (!inV(q.x * T + q.w * 8, q.y * T + q.h * 8, q.w * 8 + q.h * 8 + 20)) continue; drawBld(b, q); }
      // sprites
      const S = [];
      for (const n of NPCS) { if (!n.act || !inV(n.x, n.y, 24)) continue; const bi = BID[tileI(n)]; if (bi && bi - 1 !== P.bid) continue; S.push([n.y, 0, n]); }
      if (P) S.push([P.y, 1, P]);
      for (const q of CARS) if (inV(q.x, q.y, 24)) S.push([q.y + 4, 2, q]);
      for (const l of LAMPS) if (inV(l.x, l.y, 40)) S.push([l.y, 3, l]);
      for (const p of PROPS) if (SPRITE_PROPS[p.k] && inV(p.x * T, p.y * T, 80)) S.push([p.y * T + 14, 4, p]);
      S.sort((a, b2) => a[0] - b2[0]);
      for (const [, k, o] of S) {
        if (k === 0) drawChar(b, o, o.look);
        else if (k === 1) drawChar(b, o, PLOOK);
        else if (k === 2) { const sp = carSprite(o.col, o.dir); b.fillStyle = 'rgba(0,0,0,.28)'; b.fillRect(Math.round(o.x - sp.width / 2) + 2, Math.round(o.y - sp.height / 2) + 2, sp.width, sp.height); b.drawImage(sp, Math.round(o.x - sp.width / 2), Math.round(o.y - sp.height / 2)); }
        else if (k === 3) { b.fillStyle = 'rgba(0,0,0,.25)'; b.fillRect(o.x - 1, o.y, 4, 2); b.fillStyle = '#4a4a52'; b.fillRect(o.x, o.y - 22, 2, 23); b.fillRect(o.x, o.y - 22, 6, 2); b.fillStyle = '#ffe8a0'; b.fillRect(o.x + 4, o.y - 21, 3, 2); }
        else drawProp(b, o);
      }
      // tree crowns
      for (let ty = y0; ty <= Math.min(MH - 1, y1 + 2); ty++) for (let tx2 = x0 - 1; tx2 <= x1 + 1; tx2++) { if (tAt(tx2, ty) !== TR) continue; const X = tx2 * T + 8, Y = ty * T + 4, h = hsh(tx2, ty), cr = h < 0.3 ? '#2e7a2e' : h < 0.6 ? '#3a8a34' : '#4a8a2a', sw = Math.round(Math.sin(G.t * 1.2 + tx2) * 0.6);
        b.fillStyle = '#6a4a2a'; b.fillRect(X - 1, Y + 2, 3, 7); b.fillStyle = shadeC(cr, -0.25); b.beginPath(); b.arc(X + sw, Y - 1, 9, 0, TAU); b.fill(); b.fillStyle = cr; b.beginPath(); b.arc(X + sw - 1, Y - 3, 8, 0, TAU); b.fill(); b.fillStyle = shadeC(cr, 0.25); b.fillRect(X - 5 + sw, Y - 8, 3, 2); b.fillRect(X + 1 + sw, Y - 6, 2, 2); }
      for (const p of PROPS) if (p.k === 'canopy' && inV(p.x * T, p.y * T, 80)) drawProp(b, p);
      // names, alerts, bubbles
      for (const n of NPCS) { if (!n.act || !inV(n.x, n.y, 30)) continue; const bi = BID[tileI(n)]; if (bi && bi - 1 !== P.bid) continue; const d = dst(n, P);
        if (n.kind === 'cust') { const s = ST.cust[n.ci], o = activeDeal(n.ci), win = o && abs() >= o.t0 - 1; if (win) { const by = Math.round(n.y - 26 + Math.sin(G.t * 5) * 1.5); b.fillStyle = '#1a1a1a'; b.fillRect(n.x - 2, by - 1, 5, 9); b.fillStyle = '#ffd23f'; b.fillRect(n.x - 1, by, 3, 5); b.fillRect(n.x - 1, by + 6, 3, 1); }
          if (d < 60) { const known = s.u || CUST[n.ci].fr.some(f => ST.cust[f].u); if (known) ts(b, CUST[n.ci].n, n.x, n.y - 24 - (win ? 10 : 0), s.u ? '#8aff8a' : '#c8c8c8', 'center', 1, '#1a1a1a'); } }
        if (n.kind === 'dealer' || n.kind === 'mossy') if (d < 70) ts(b, n.kind === 'mossy' ? 'MOSSY' : DEALDEF[n.di].n, n.x, n.y - 24, '#ffb04a', 'center', 1, '#1a1a1a');
        if (n.kind === 'cop' && n.st !== 'patrol') { const on = Math.floor(G.t * 6) % 2; b.fillStyle = n.st === 'search' ? '#ffd23f' : on ? '#ff2a2a' : '#2a5aff'; b.fillRect(n.x - 1, n.y - 23, 3, 3); }
        if (n.say && n.sayT > 0) bubble(b, n.say, n.x, n.y - 22, n.kind === 'cop' ? '#c8d8ff' : '#ffffff'); }
      if (P && G.pick) { const Pk = G.pick; ts(b, '...', Pk.n.x, Pk.n.y - 24, '#ffffff', 'center', 1, '#1a1a1a'); }
      // waypoint marker in the world
      const wp = target(); if (wp && inV(wp.x, wp.y, 0)) { const k = (G.t * 1.5) % 1; b.strokeStyle = 'rgba(255,210,63,' + (1 - k) + ')'; b.lineWidth = 1; b.beginPath(); b.ellipse(wp.x, wp.y, 6 + k * 10, 3 + k * 5, 0, 0, TAU); b.stroke(); }
      // light
      const nk = nightK();
      if (nk > 0.02) {
        b.globalCompositeOperation = 'multiply'; b.fillStyle = 'rgb(' + Math.round(255 - nk * 175) + ',' + Math.round(255 - nk * 160) + ',' + Math.round(255 - nk * 90) + ')'; b.fillRect(L, Tp, vw, vh);
        b.globalCompositeOperation = 'lighter'; b.globalAlpha = nk * 0.42; const gl = glowC('#ffc070', 30);
        for (const l of LAMPS) if (inV(l.x, l.y, 40)) b.drawImage(gl, l.x + 5 - 30, l.y - 20 - 18, 60, 60);
        b.globalAlpha = nk * 0.5; const hl = glowC('#fff2c8', 14); for (const q of CARS) { if (!inV(q.x, q.y, 50)) continue; const fx = [1, 0, -1, 0][q.dir], fy = [0, 1, 0, -1][q.dir]; b.drawImage(hl, q.x + fx * 22 - 14, q.y + fy * 22 - 14, 28, 28); }
        for (const n of NPCS) if (n.kind === 'cop' && n.act && inV(n.x, n.y, 80)) { const f = DIRV[n.dir]; b.globalAlpha = nk * 0.5; b.drawImage(glowC('#e8f0ff', 20), n.x + f[0] * 34 - 20, n.y - 6 + f[1] * 34 - 20, 40, 40); b.drawImage(glowC('#e8f0ff', 12), n.x + f[0] * 16 - 12, n.y - 6 + f[1] * 16 - 12, 24, 24); }
        if (P) { b.globalAlpha = nk * 0.25; b.drawImage(glowC('#ffe8c8', 26), P.x - 26, P.y - 32, 52, 52); }
        if (P && P.bid >= 0) { const q = BLD[P.bid]; b.globalAlpha = nk * 0.55; b.fillStyle = '#c8a070'; b.fillRect(q.x * T, q.y * T, q.w * T, q.h * T); }
        b.globalCompositeOperation = 'source-over'; b.globalAlpha = Math.min(1, nk * 1.2);
        for (const w of G.wins) { if (w[4] === 'sign') { b.globalAlpha = nk * 0.5; b.fillStyle = '#ffe08a'; b.fillRect(w[0] - 1, w[1] - 1, w[2] + 2, 1); b.globalAlpha = Math.min(1, nk * 1.2); continue; } if (!w[4]) continue; b.fillStyle = '#ffd890'; b.fillRect(w[0], w[1], w[2], w[3]); b.fillStyle = '#fff2c8'; b.fillRect(w[0], w[1], Math.max(1, w[2] >> 1), 1); }
        b.globalAlpha = 1;
      }
      if (P && P.bid >= 0) { const q = BLD[P.bid], X = q.x * T, Y = q.y * T, W = q.w * T, H = q.h * T; b.fillStyle = 'rgba(8,6,16,.62)'; b.fillRect(L, Tp, vw, Y - Tp); b.fillRect(L, Y + H, vw, Tp + vh - Y - H); b.fillRect(L, Y, X - L, H); b.fillRect(X + W, Y, L + vw - X - W, H); }
      b.restore();
    }
    const PLOOK = mkLook(null, { sk: '#e0b088', hr: '#2a1a10', hs: 4, cap: '#3a8a3a', sh: '#e8e8e8', pa: '#3a4a6a', so: '#e83a3a' });
    function target() { if (!ST) return null; const A = abs(); let best = null; for (const o of ST.offers) if (o.st === 'acc' && A >= o.t0 - 1.5 && (!best || o.t0 < best.t0)) best = o; if (best) return { x: SPOTS[best.spot].x, y: SPOTS[best.spot].y, n: SPOTS[best.spot].n, col: '#ffd23f' }; if (ST.wp) { if (ST.wp.ci != null) { const q = NPCS.find(n => n.ci === ST.wp.ci); if (q) { ST.wp.x = q.x; ST.wp.y = q.y; } } if (P && Math.hypot(ST.wp.x - P.x, ST.wp.y - P.y) < 24) { ST.wp = null; return null; } return ST.wp && Object.assign({ col: '#ff6aa8' }, ST.wp); } return null; }
    /* ---------- HUD ---------- */
    const trunc = (s, n) => { s = String(s); return n <= 1 ? '' : s.length > n ? s.slice(0, n - 1) + '.' : s; };
    function ctl() { const x = G.px + G.pw, y = G.py + G.ph; return { use: { x: x - 25, y: y - 30, r: 15 }, run: { x: x - 58, y: y - 18, r: 10 }, pick: { x: x - 25, y: y - 66, r: 11 }, phone: { x: x - 21, y: G.py + 4, w: 17, h: 21 } }; }
    const inC = (p, c) => Math.hypot(p[0] - c.x, p[1] - c.y) < c.r * 1.3, inR = (p, r) => p[0] >= r.x && p[0] <= r.x + r.w && p[1] >= r.y && p[1] <= r.y + r.h;
    function circ(b, c, label, on, col) { b.globalAlpha = on ? 0.95 : 0.55; b.fillStyle = 'rgba(10,10,20,.85)'; b.beginPath(); b.arc(c.x, c.y, c.r + 1, 0, TAU); b.fill(); b.fillStyle = col; b.beginPath(); b.arc(c.x, c.y, c.r - 1, 0, TAU); b.fill(); b.fillStyle = 'rgba(255,255,255,.25)'; b.fillRect(c.x - c.r * 0.5, c.y - c.r * 0.7, c.r, 1); b.globalAlpha = 1; ts(b, label, c.x, c.y - 2, '#14121c', 'center'); }
    function drawHUD(b) {
      const px = G.px, py = G.py, pw = G.pw, ph = G.ph, C = ctl(), touch = !G.lastMouse;
      b.fillStyle = 'rgba(10,8,20,.55)'; b.fillRect(px + 2, py + 2, Math.max(62, twid(fmt(ST.money)) + 8), 33);
      tx(b, fmt(ST.money), px + 5, py + 5, '#8aff6a', 'left', 1, '#0a2a0a');
      ts(b, 'DAY ' + ST.day + ' ' + hh(ST.hr), px + 5, py + 15, curfew() ? '#8ab8ff' : '#ffffff', 'left', 1, '#1a1a1a');
      ts(b, P.bid >= 0 ? (BLD[P.bid].shop ? SHOPDEF[BLD[P.bid].shop].n : BLD[P.bid].prop != null ? PROPS_DEF[BLD[P.bid].prop].n : DNAME[P.dist]) : DNAME[P.dist], px + 5, py + 22, '#c8c8d8', 'left', 1, '#1a1a1a');
      { const r = rank(), nx = RXP[r + 1] || RXP[r], k = nx === RXP[r] ? 1 : (ST.xp - RXP[r]) / (nx - RXP[r]); b.fillStyle = '#0a0a12'; b.fillRect(px + 5, py + 30, 50, 2); b.fillStyle = '#ffd23f'; b.fillRect(px + 5, py + 30, Math.round(50 * k), 2); }
      if (ST.quest < QUEST.length) { const lines = wrap('GOAL: ' + QUEST[ST.quest][0], Math.min(150, pw - 34)); b.fillStyle = 'rgba(10,8,20,.45)'; b.fillRect(px + 2, py + 36, Math.min(154, pw - 30), lines.length * 6 + 3); lines.forEach((l, i) => ts(b, l, px + 5, py + 38 + i * 6, '#ffe08a')); }
      // phone
      { const r = C.phone, on = ST.unread > 0; box(b, r.x, r.y, r.w, r.h, '#1a1a24', '#c8c8d8'); b.fillStyle = on ? '#3a8a5a' : '#2a4a6a'; b.fillRect(r.x + 2, r.y + 3, r.w - 4, r.h - 7); b.fillStyle = '#c8c8d8'; b.fillRect(r.x + 7, r.y + r.h - 3, 3, 1);
        if (on) { b.fillStyle = '#e83a3a'; b.fillRect(r.x - 3, r.y - 2, 8, 7); ts(b, String(Math.min(9, ST.unread)), r.x + 1, r.y - 1, '#ffffff', 'center'); } else ts(b, '...', r.x + r.w / 2, r.y + 8, '#c8e8ff', 'center'); }
      // heat
      for (let i = 0; i < 3; i++) { const x = px + pw - 46 + i * 9, y = py + 28, on = i < G.heat, fl = on && G.lost > 4 && Math.floor(G.t * 4) % 2; b.fillStyle = on && !fl ? (Math.floor(G.t * 5) % 2 ? '#ff3a3a' : '#3a6aff') : 'rgba(0,0,0,.35)'; b.fillRect(x, y, 7, 7); b.fillStyle = on && !fl ? '#ffffff' : 'rgba(255,255,255,.15)'; b.fillRect(x + 3, y + 1, 1, 5); b.fillRect(x + 1, y + 3, 5, 1); }
      // toasts
      let ty = py + Math.max(48, 40 + (ST.quest < QUEST.length ? 14 : 0));
      for (const t of G.toasts) { const a = Math.min(1, t.t * 2, (t.a + 0.01) * 5); b.globalAlpha = a; const lines = wrap(t.s, pw - 30), w = Math.max(...lines.map(l => swid(l))) + 8, x = px + (pw - w) / 2; b.fillStyle = 'rgba(10,8,20,.8)'; b.fillRect(x, ty, w, lines.length * 6 + 4); lines.forEach((l, i) => ts(b, l, x + 4, ty + 2 + i * 6, t.col)); ty += lines.length * 6 + 6; b.globalAlpha = 1; }
      // target arrow
      const tg = target(); if (tg) { const sx = px + tg.x - G.camL, sy = py + tg.y - G.camT, m = 14, inside = sx > px + m && sx < px + pw - m && sy > py + 40 && sy < py + ph - 46;
        if (!inside) { const cx = px + pw / 2, cy = py + ph / 2, a = Math.atan2(sy - cy, sx - cx), ex = clamp(sx, px + m, px + pw - m), ey = clamp(sy, py + 44, py + ph - 50); b.save(); b.translate(Math.round(ex), Math.round(ey)); b.rotate(a); b.fillStyle = '#1a1a1a'; b.beginPath(); b.moveTo(8, 0); b.lineTo(-6, -6); b.lineTo(-3, 0); b.lineTo(-6, 6); b.closePath(); b.fill(); b.fillStyle = tg.col; b.beginPath(); b.moveTo(6, 0); b.lineTo(-4, -4); b.lineTo(-2, 0); b.lineTo(-4, 4); b.closePath(); b.fill(); b.restore(); ts(b, tg.n, clamp(ex, px + 4 + swid(tg.n) / 2, px + pw - 4 - swid(tg.n) / 2), ey + (ey > py + ph / 2 ? -12 : 9), tg.col, 'center', 1, '#1a1a1a'); }
        else ts(b, tg.n, sx, sy - 14, tg.col, 'center', 1, '#1a1a1a'); }
      // pickpocket bar
      if (G.pick) { const Pk = G.pick, bw = Math.min(150, pw - 40), bx = Math.round(px + (pw - bw) / 2), by = Math.round(py + ph - 86);
        box(b, bx - 4, by - 14, bw + 8, 34, '#16141f', '#d8c89a'); ts(b, 'PICKPOCKET  ' + (Pk.n.pocket ? Pk.n.pocket.length : 0) + ' LEFT', bx, by - 10, '#ffe08a'); ts(b, touch ? 'TAP' : 'E', bx + bw, by - 10, '#8aff8a', 'right');
        b.fillStyle = '#0a0a12'; b.fillRect(bx, by, bw, 9); b.fillStyle = '#3ac86a'; b.fillRect(bx + Math.round(Pk.z0 * bw), by, Math.max(2, Math.round(Pk.w * bw)), 9); b.fillStyle = '#8affa8'; b.fillRect(bx + Math.round(Pk.z0 * bw), by, Math.max(2, Math.round(Pk.w * bw)), 1);
        const cx = bx + Math.round(Pk.pos * bw); b.fillStyle = '#ffffff'; b.fillRect(cx - 1, by - 2, 2, 13); ts(b, 'GRAB IN THE GREEN. MOVE TO STOP.', bx, by + 12, '#9a94b8'); }
      if (G.search && G.search.sT > 0) { const k = clamp(G.search.sT / 2.8, 0, 1), bw = 90, bx = Math.round(px + (pw - bw) / 2), by = Math.round(py + ph * 0.32); box(b, bx - 3, by - 10, bw + 6, 18, '#16141f', '#8ab8ff'); ts(b, 'BODY SEARCH - STAY PUT OR RUN', px + pw / 2, by - 7, '#c8d8ff', 'center'); b.fillStyle = '#0a0a12'; b.fillRect(bx, by, bw, 4); b.fillStyle = '#8ab8ff'; b.fillRect(bx, by, Math.round(bw * k), 4); }
      if (G.arrestT > 0) { const k = clamp(G.arrestT / 1.1, 0, 1), bw = 80, bx = Math.round(px + (pw - bw) / 2), by = Math.round(py + ph * 0.32 + 14); ts(b, 'GETTING CUFFED!', px + pw / 2, by - 7, '#ff6a6a', 'center', 1, '#1a1a1a'); b.fillStyle = '#0a0a12'; b.fillRect(bx, by, bw, 4); b.fillStyle = '#ff3a3a'; b.fillRect(bx, by, Math.round(bw * k), 4); }
      if (P.st < 99) { const sx = px + P.x - G.camL, sy = py + P.y - G.camT; b.fillStyle = '#0a0a12'; b.fillRect(Math.round(sx - 8), Math.round(sy + 4), 16, 2); b.fillStyle = P.st > 25 ? '#ffe04a' : '#ff6a3a'; b.fillRect(Math.round(sx - 8), Math.round(sy + 4), Math.round(16 * P.st / 100), 2); }
      if (G.heat > 0 && G.siren > 0) { b.globalAlpha = Math.min(0.35, G.siren * 0.2) * (Math.floor(G.t * 6) % 2 ? 1 : 0.4); b.fillStyle = Math.floor(G.t * 3) % 2 ? '#ff2a2a' : '#2a5aff'; b.fillRect(px, py, pw, 2); b.fillRect(px, py + ph - 2, pw, 2); b.fillRect(px, py, 2, ph); b.fillRect(px + pw - 2, py, 2, ph); b.globalAlpha = 1; }
      // hint + controls
      const t = G.menus.length ? null : useTarget(), lab = G.pick ? '' : label(t), pt = !G.pick && pickTarget();
      if (touch) {
        circ(b, C.use, G.pick ? 'GRAB' : 'USE', !!t || !!G.pick, G.pick ? '#8aff8a' : t ? '#ffd23f' : '#c8c8d8'); circ(b, C.run, 'RUN', G.run != null, '#8ad8ff'); if (pt) circ(b, C.pick, 'PICK', true, '#ff8ad8');
        if (lab) { const w = swid(lab) + 8, x = Math.round(Math.max(px + 4, C.use.x - C.use.r - 6 - w)), y = Math.round(C.use.y - C.use.r - 12); b.fillStyle = 'rgba(10,8,20,.8)'; b.fillRect(x, y, w, 9); ts(b, lab, x + 4, y + 2, '#ffe08a'); }
        if (G.mv) { b.globalAlpha = 0.45; b.strokeStyle = '#ffffff'; b.lineWidth = 1; b.beginPath(); b.arc(G.mv.cx, G.mv.cy, 20, 0, TAU); b.stroke(); b.fillStyle = '#ffffff'; b.beginPath(); b.arc(G.mv.x, G.mv.y, 7, 0, TAU); b.fill(); b.globalAlpha = 1; }
        else if (G.t - G.t0 < 20) ts(b, 'DRAG HERE TO WALK', px + 6, py + ph - 12, 'rgba(255,255,255,.85)', 'left', 1, '#1a1a1a');
      } else {
        const hint = (lab ? '[E] ' + lab + '   ' : '') + (pt ? '[Q] PICKPOCKET' : ''); if (hint) { const w = swid(hint) + 8, x = Math.round(px + (pw - w) / 2), y = py + ph - 22; b.fillStyle = 'rgba(10,8,20,.8)'; b.fillRect(x, y, w, 9); ts(b, hint, x + 4, y + 2, '#ffe08a'); }
        if (G.t - G.t0 < 30) wrap('WASD MOVE  SHIFT RUN  E USE  Q PICKPOCKET  TAB PHONE  M MAP', pw - 10).reverse().forEach((l, k) => ts(b, l, px + pw / 2, py + ph - 10 - k * 7, 'rgba(255,255,255,.85)', 'center', 1, '#1a1a1a'));
      }
    }
    /* ---------- menu drawing ---------- */
    let MINIC = null;
    function miniMap() { if (MINIC) return MINIC; const [o, c] = cv(MW, MH), img = c.createImageData(MW, MH), col = { [GR]: 0x4e8a36, [RD]: 0x34363c, [SW]: 0x9a9488, [PZ]: 0xb0a894, [FL]: 0x7a6a62, [TF]: 0x7a6a62, [WL]: 0x7a6a62, [WA]: 0x2e6ea6, [BR]: 0x7a756a, [DT]: 0x8a6e4a, [LT]: 0x3e4046, [DK]: 0x7a5e3c, [TR]: 0x2e6a28, [FN]: 0x6a5a3a, [DR]: 0x7a6a62, [BS]: 0x3a7a30, [CP]: 0x7a6a62, [FD]: 0x5a3e26, [PL]: 0x4ec0e8, [SN]: 0xd8c68a, [CT]: 0x2e7a5a };
      for (let i = 0; i < MW * MH; i++) { let v = col[MAP[i]] || 0; if (BID[i]) { const q = BLD[BID[i] - 1]; v = parseInt(shadeC(q.roof, -0.1).slice(1), 16); } img.data[i * 4] = v >> 16; img.data[i * 4 + 1] = (v >> 8) & 255; img.data[i * 4 + 2] = v & 255; img.data[i * 4 + 3] = 255; }
      c.putImageData(img, 0, 0); MINIC = o; return o; }
    function drawMap(b, x, y, w, h) {
      const sc = Math.min((w - 4) / MW, (h - 16) / MH), mw = Math.floor(MW * sc), mh = Math.floor(MH * sc), mx = Math.round(x + (w - mw) / 2), my = y + 2;
      b.imageSmoothingEnabled = false; b.drawImage(miniMap(), mx, my, mw, mh); const W2 = (wx, wy) => [Math.round(mx + wx / T * sc), Math.round(my + wy / T * sc)];
      const dot = (wx, wy, col, s) => { const [a, c2] = W2(wx, wy); b.fillStyle = '#0a0a12'; b.fillRect(a - 1 - (s >> 1), c2 - 1 - (s >> 1), s + 2, s + 2); b.fillStyle = col; b.fillRect(a - (s >> 1), c2 - (s >> 1), s, s); };
      PROPB.forEach((q, i) => dot(q.door.x * T, q.door.y * T, ST.own[i] ? '#6aff6a' : '#8a8a9a', 3)); SHOPS.forEach(s => dot(s.x, s.y, '#ffd23f', 2)); DEALDEF.forEach((D, i) => dot(DEALSPOT[i].x, DEALSPOT[i].y, '#ff9a3a', 2)); dot(COPHQ.x, COPHQ.y, '#5a8aff', 3);
      ST.offers.filter(o => o.st === 'acc').forEach(o => dot(SPOTS[o.spot].x, SPOTS[o.spot].y, '#ff6aa8', 3)); if (ST.wp) dot(ST.wp.x, ST.wp.y, '#ff3a3a', 3);
      if (Math.floor(G.t * 3) % 2) dot(P.x, P.y, '#ffffff', 3);
      DNAME.forEach((n, d) => { const c0 = [[20, 28], [80, 28], [20, 80], [80, 80], [128, 55]][d]; const [a, c2] = W2(c0[0] * T, c0[1] * T); ts(b, n, a, c2, 'rgba(255,255,255,.85)', 'center', 1, '#0a0a12'); });
      let lx = x + 4; const ly = my + mh + 4; for (const [c2, n] of [['#ffffff', 'YOU'], ['#6aff6a', 'HOME'], ['#ffd23f', 'SHOP'], ['#ff6aa8', 'DEAL'], ['#ff9a3a', 'DEALER'], ['#5a8aff', 'COPS'], ['#ff3a3a', 'MARK']]) { b.fillStyle = c2; b.fillRect(lx, ly + 1, 3, 3); ts(b, n, lx + 5, ly, '#c8c8d8'); lx += swid(n) + 10; }
      G.hits.push({ x: mx, y: my, w: mw, h: mh, f: p => { const wx = (p[0] - mx) / sc * T, wy = (p[1] - my) / sc * T; ST.wp = { x: wx, y: wy, n: 'MARK' }; toast('WAYPOINT SET', '#ff6aa8'); } });
    }
    function rowH(r, w, H) { if (r.map) return Math.max(80, H - 4); if (r.head) return 11; if (r.msg) return 10 + wrap(r.msg, w - 10).length * 6; if (r.fxl) return 8; if (r.info && !r.sub && !r.bar) return 6 + wrap(r.t, w - 10).length * 6; let h = (r.sub || r.bar) ? 19 : 12; if (r.sub && r.bar) h = 22; return h; }
    function drawMenu(b, m) {
      G.hits = []; const x = G.px + 3, y = G.py + 3, w = G.pw - 6, h = G.ph - 6, ph = m.phone;
      b.fillStyle = 'rgba(0,0,0,.5)'; b.fillRect(G.px, G.py, G.pw, G.ph); box(b, x, y, w, h, ph ? '#14121c' : '#1a1828', ph ? '#6a6a7a' : '#d8c89a');
      b.fillStyle = ph ? '#262434' : '#2c2644'; b.fillRect(x + 1, y + 1, w - 2, 12); ts(b, m.title, x + (G.menus.length > 1 ? 15 : 5), y + 4, '#ffe08a');
      if (ph) ts(b, hh(ST.hr) + '  ' + fmt(ST.money), x + w - 16, y + 4, '#8aff8a', 'right');
      const cx = x + w - 12; box(b, cx, y + 2, 10, 9, '#5a2a3a', '#c86a7a'); ts(b, 'X', cx + 4, y + 4, '#ffffff'); G.hits.push({ x: cx - 3, y, w: 16, h: 14, f: closeAll });
      if (G.menus.length > 1) { box(b, x + 2, y + 2, 10, 9, '#3a3458', '#8a84b8'); ts(b, '<', x + 5, y + 4, '#ffffff'); G.hits.push({ x, y, w: 15, h: 14, f: back }); }
      let cy = y + 14;
      if (m.tabs) { const tw = (w - 4) / m.tabs.length; m.tabs.forEach((t, i) => { const t0 = Math.round(x + 2 + i * tw), tw2 = Math.round(x + 2 + (i + 1) * tw) - t0 - 1, on = m.tab === i; b.fillStyle = on ? '#4a4470' : '#262236'; b.fillRect(t0, cy, tw2, 10); ts(b, t, t0 + tw2 / 2, cy + 3, on ? '#ffffff' : '#9a94b8', 'center'); G.hits.push({ x: t0, y: cy, w: tw2, h: 10, f: () => { m.tab = i; m.scroll = 0; m.sel = -1; } }); }); cy += 12; }
      const top = cy, H = y + h - 2 - top, rows = m.rows(m), rx = x + 2, rw = w - 4; let tot = 0;
      const Lr = rows.map(r => { const o = { r, h: rowH(r, rw, H), y: tot }; tot += o.h + 1; return o; }); m.max = Math.max(0, tot - H); m.scroll = clamp(m.scroll, 0, m.max); m._L = Lr;
      b.save(); b.beginPath(); b.rect(x + 1, top, w - 2, H); b.clip();
      Lr.forEach((o, idx) => { const r = o.r, ry = Math.round(top + o.y - m.scroll); if (ry + o.h < top || ry > top + H) return; const vis = (yy, hh2) => yy + hh2 > top && yy < top + H;
        if (r.head) { b.fillStyle = '#3a3256'; b.fillRect(rx, ry + 1, rw, 9); ts(b, trunc(r.t, Math.floor(rw / 4) - 1), rx + 3, ry + 3, '#ffd23f'); return; }
        if (r.map) { drawMap(b, rx, ry, rw, o.h); return; }
        const click = r.f && !r.info; b.fillStyle = r.dis ? '#1c1a28' : click ? (m.sel === idx ? '#4a4470' : '#262238') : 'rgba(0,0,0,0)'; b.fillRect(rx, ry, rw, o.h);
        if (click && !r.dis && vis(ry, o.h)) G.hits.push({ x: rx, y: Math.max(ry, top), w: rw, h: Math.min(o.h, top + H - ry), f: r.f });
        let t0 = rx + 3; if (r.ic) { b.fillStyle = 'rgba(0,0,0,.35)'; b.fillRect(rx + 2, ry + 1, 10, 10); icon(b, r.ic, rx + 3, ry + 2); t0 = rx + 15; }
        let bxr = rx + rw - 2; const btns = r.b || []; for (let k = btns.length - 1; k >= 0; k--) { const B = btns[k], bw = swid(B.t) + 6; bxr -= bw; box(b, bxr, ry + 2, bw, 9, B.dis ? '#24222e' : '#3e3866', B.dis ? '#3a3848' : '#9a92d0'); ts(b, B.t, bxr + 3, ry + 4, B.dis ? '#5a5868' : (B.c || '#ffffff')); if (!B.dis && vis(ry, 12)) G.hits.push({ x: bxr - 1, y: ry, w: bw + 2, h: 13, f: B.f }); bxr -= 2; }
        if (r.fxl) { r.fxl.forEach((e, k) => { const ex = t0 + 2 + k * Math.floor((rw - 12) / 2); b.fillStyle = EF[e][2]; b.globalAlpha = r.old ? 0.55 : 1; b.fillRect(ex, ry + 2, 3, 3); ts(b, EF[e][0], ex + 5, ry + 1, EF[e][2]); b.globalAlpha = 1; }); return; }
        if (r.info && !r.sub && !r.bar && !r.r) { wrap(r.t, rw - 10).forEach((l, i) => ts(b, l, t0, ry + 3 + i * 6, r.c || '#c8c8d8')); return; }
        let rr = 0; if (r.r) rr = ts(b, r.r, bxr - 2, ry + 3, r.dis ? '#5a5868' : '#c8c8d8', 'right') + 6;
        ts(b, trunc(r.t, Math.floor((bxr - rr - t0) / 4)), t0, ry + 3, r.dis ? '#6a6878' : (r.c || '#ffffff'));
        if (r.sub) ts(b, trunc(r.sub, Math.floor((rx + rw - t0 - 2) / 4)), t0, ry + 10, r.subc || '#8a88a8');
        if (r.msg) wrap(r.msg, rw - 10).forEach((l, i) => ts(b, l, rx + 5, ry + 10 + i * 6, '#e8e8f0'));
        if (r.bar) { const by = ry + o.h - 4, bw = rx + rw - 4 - t0; b.fillStyle = '#0a0a12'; b.fillRect(t0, by, bw, 2); b.fillStyle = r.bar[1]; b.fillRect(t0, by, Math.round(bw * clamp(r.bar[0], 0, 1)), 2); }
      });
      b.restore();
      if (m.max > 0) { const k = m.scroll / m.max, bh = Math.max(10, H * H / tot); b.fillStyle = '#3a3656'; b.fillRect(x + w - 3, top, 2, H); b.fillStyle = '#9a92d0'; b.fillRect(x + w - 3, Math.round(top + (H - bh) * k), 2, Math.round(bh)); }
    }
    function menuKey(code) {
      const m = G.menus[G.menus.length - 1]; if (!m) return false; const L = m._L || [];
      const ok = i => L[i] && L[i].r.f && !L[i].r.info && !L[i].r.dis;
      if (code === 'Escape' || code === 'Backspace') { back(); return true; }
      if (code === 'ArrowDown' || code === 'KeyS' || code === 'ArrowUp' || code === 'KeyW') { const d = code === 'ArrowDown' || code === 'KeyS' ? 1 : -1; let i = m.sel; for (let k = 0; k < L.length; k++) { i = (i + d + L.length) % L.length; if (ok(i)) break; } if (ok(i)) { m.sel = i; const o = L[i], H = G.ph - 30; if (o.y < m.scroll) m.scroll = o.y; if (o.y + o.h > m.scroll + H) m.scroll = o.y + o.h - H; } else m.scroll = clamp(m.scroll + d * 20, 0, m.max || 0); return true; }
      if ((code === 'ArrowLeft' || code === 'ArrowRight' || code === 'KeyA' || code === 'KeyD' || code === 'KeyQ' || code === 'KeyE') && m.tabs) { const d = code === 'ArrowRight' || code === 'KeyD' || code === 'KeyE' ? 1 : -1; m.tab = (m.tab + d + m.tabs.length) % m.tabs.length; m.scroll = 0; m.sel = -1; return true; }
      if (code === 'Enter' || code === 'Space') { if (ok(m.sel)) { L[m.sel].r.f(); sfx(820, 0.03, 0.03, 'square'); } return true; }
      if (/^Digit[1-4]$/.test(code) && L[m.sel] && L[m.sel].r.b) { const B = L[m.sel].r.b[+code[5] - 1]; if (B && !B.dis) B.f(); return true; }
      if (code === 'Tab' && m.phone) { closeAll(); return true; }
      return true;
    }
    /* ---------- title ---------- */
    function drawTitle(b) {
      const px = G.px, py = G.py, pw = G.pw, ph = G.ph; b.fillStyle = 'rgba(10,8,24,.45)'; b.fillRect(px, py, pw, ph); G.tb = [];
      const sc = pw >= 200 ? 4 : 3, y0 = py + Math.round(ph * 0.17);
      for (const [s, dy] of [['FIZZ', 0], ['STREET', 9 * sc]]) { tx(b, s, px + pw / 2 + sc, y0 + dy + sc, '#0a2a0a', 'center', sc); tx(b, s, px + pw / 2, y0 + dy, dy ? '#ffffff' : '#8aff4a', 'center', sc, '#1a4a1a'); }
      { const lx = px + pw / 2, ly = y0 - 14; b.fillStyle = '#3a8a2a'; for (let k = -3; k <= 3; k++) { const a = -Math.PI / 2 + k * 0.38, L = 11 - Math.abs(k) * 2; for (let j = 0; j < L; j++) b.fillRect(Math.round(lx + Math.cos(a) * j), Math.round(ly + 6 + Math.sin(a) * j), 2, 2); } b.fillStyle = '#5ac84a'; b.fillRect(lx, ly + 6, 1, 8); }
      wrap("GROW IT. MIX IT. SELL IT. DON'T GET CAUGHT.", pw - 20).forEach((l, i) => ts(b, l, px + pw / 2, y0 + 19 * sc + i * 7, '#ffe08a', 'center', 1, '#1a1a1a'));
      const bw = Math.min(140, pw - 30), bx = Math.round(px + (pw - bw) / 2); let by = Math.round(py + ph * 0.55);
      const btn = (label, sub, f, col) => { box(b, bx, by, bw, sub ? 22 : 16, '#1a1828', col); tx(b, label, bx + bw / 2, by + 4, col, 'center'); if (sub) ts(b, sub, bx + bw / 2, by + 13, '#c8c8d8', 'center'); G.tb.push({ x: bx, y: by, w: bw, h: sub ? 22 : 16, f }); by += (sub ? 22 : 16) + 6; };
      if (G.hasSave) { btn('CONTINUE', 'DAY ' + ST.day + '  ' + fmt(ST.money) + '  ' + RANKS[rank()], () => startGame(false), '#8aff4a'); btn(G.wipe ? 'TAP AGAIN TO WIPE' : 'NEW GAME', null, () => { if (!G.wipe) { G.wipe = 2.5; return; } startGame(true); }, G.wipe ? '#ff6a5a' : '#ffffff'); }
      else btn('NEW GAME', 'START IN A MOTEL ROOM WITH 2 POTS', () => startGame(true), '#8aff4a');
      if (Math.floor(G.t * 2) % 2) ts(b, G.lastMouse ? 'CLICK OR PRESS ENTER' : 'TAP A BUTTON', px + pw / 2, by + 4, 'rgba(255,255,255,.75)', 'center');
      ts(b, 'A GREG PAUL PRODUCTION', px + pw / 2, py + ph - 12, 'rgba(255,255,255,.6)', 'center');
    }
    function startGame(fresh) {
      G.wipe = 0;
      if (fresh) { ST = newState(); G.hasSave = true; G.toasts = []; populate();
        msg(-2, 'HEARD YOU GOT KICKED OUT. I LEFT YOU MY OLD ROOM AT THE SUNSET MOTEL. 2 POTS, SOME SOIL, SEEDS AND BAGGIES. DON\'T MAKE ME REGRET IT.');
        msg(-2, 'GROW SOME GREG KUSH, BAG IT UP, SELL IT. KYLE AND TASHA BUY. FRIENDS OF CUSTOMERS WILL TRY A FREE SAMPLE.');
        msg(-2, 'STAY INSIDE AFTER 10PM. COPS SEARCH ANYONE OUT PAST CURFEW. KEEP PRODUCT IN THE STASH, NOT YOUR POCKETS.'); ST.unread = 3; }
      let x = START.x, y = START.y; if (!fresh && ST.pos) { const [a, c] = ST.pos; if (!hitAny(a, c)) { x = a; y = c; } }
      P = { x, y, dir: 0, mv: false, anim: 0, st: 100, bid: -1, dist: 0, run: false }; playerTick(0);
      G.mode = 'play'; self.state = 'run'; G.heat = 0; G.search = null; G.pick = null; G.menus.length = 0; G.hourMark = Math.floor(ST.hr); G.dark = 0.8; G.t0 = G.t; G.camX = P.x; G.camY = P.y; NPCS = NPCS.filter(n => !n.hunt);
      NPCS.forEach(n => { if (n.kind === 'cop') { n.st = 'patrol'; } }); try { JING('start', self); } catch (_) {} save();
    }
    /* ---------- input ---------- */
    function bp(e) { const pp = ptrPos(G.cvs, e); return [(pp[0] + self.ox) / G.s, (pp[1] + self.oy) / G.s]; }
    function pDown(e) {
      const p = bp(e); G.lastMouse = e.pointerType === 'mouse';
      if (G.mode === 'title') { const h = (G.tb || []).find(r => inR(p, r)); if (h) { h.f(); sfx(700, 0.05, 0.04, 'square'); } return; }
      if (G.menus.length) { const m = G.menus[G.menus.length - 1]; G.drag = { id: e.pointerId, y0: p[1], s0: m.scroll, moved: false }; return; }
      const C = ctl();
      if (inR(p, { x: C.phone.x - 4, y: C.phone.y - 4, w: C.phone.w + 8, h: C.phone.h + 8 })) { phoneMenu(); return; }
      if (G.pick) { pickTap(); return; }
      if (!G.lastMouse) {
        if (inC(p, C.use)) { doUse(); return; } if (inC(p, C.run)) { G.run = e.pointerId; return; }
        const pt = pickTarget(); if (pt && inC(p, C.pick)) { startPick(pt); return; }
        if (!G.mv && p[0] < G.px + G.pw * 0.62) G.mv = { id: e.pointerId, cx: p[0], cy: p[1], x: p[0], y: p[1] };
      } else doUse();
    }
    function pMove(e) { const p = bp(e);
      if (G.drag && G.drag.id === e.pointerId) { const m = G.menus[G.menus.length - 1]; const dy = p[1] - G.drag.y0; if (Math.abs(dy) > 3) G.drag.moved = true; if (m && G.drag.moved) m.scroll = clamp(G.drag.s0 - dy, 0, m.max || 0); return; }
      if (G.mv && G.mv.id === e.pointerId) { G.mv.x = p[0]; G.mv.y = p[1]; const dx = p[0] - G.mv.cx, dy = p[1] - G.mv.cy, L = Math.hypot(dx, dy), R = 22; if (L > R) { G.mv.cx = p[0] - dx / L * R; G.mv.cy = p[1] - dy / L * R; } } }
    function pUp(e) { const p = bp(e);
      if (G.drag && G.drag.id === e.pointerId) { const d = G.drag; G.drag = null; if (!d.moved && G.menus.length) { for (let i = G.hits.length - 1; i >= 0; i--) { const h = G.hits[i]; if (inR(p, h)) { h.f(p); sfx(820, 0.03, 0.03, 'square'); break; } } } return; }
      if (G.mv && G.mv.id === e.pointerId) G.mv = null; if (G.run === e.pointerId) G.run = null; }
    /* ---------- main loop ---------- */
    function init() { genWorld(); initCustomers(); G.hasSave = load(); if (!G.hasSave) ST = newState(); P = { x: START.x, y: START.y, dir: 0, mv: false, anim: 0, st: 100, bid: -1, dist: 0 }; populate(); G.camX = 23 * T; G.camY = 20 * T; }
    function camTick(dt, x, y) { G.camX += (x - G.camX) * Math.min(1, dt * 6); G.camY += (y - G.camY) * Math.min(1, dt * 6); G.camL = Math.round(clamp(G.camX - G.pw / 2, 0, MW * T - G.pw)); G.camT = Math.round(clamp(G.camY - G.ph / 2, 0, MH * T - G.ph)); }
    function step(dt) {
      ST.hr += dt / HOURSEC; growPots(dt / HOURSEC); const hn = Math.floor(ST.hr); if (hn !== G.hourMark) { G.hourMark = hn; hourly(hn); }
      if (ST.hr >= 28) { passOut(); return; }
      if (G.searchCD > 0) G.searchCD -= dt;
      playerTick(dt); pickTick(dt);
      G.touch = false; for (const n of NPCS) npcTick(n, dt); if (NPCS.some(n => n.dead)) NPCS = NPCS.filter(n => !n.dead);
      if (G.touch && G.heat > 0) { G.arrestT += dt; if (G.arrestT >= 1.1) arrest(); } else G.arrestT = Math.max(0, G.arrestT - dt * 0.7);
      if (G.heat > 0) { G.lost += dt; if (G.lost > 9 + G.heat * 5) { G.heat--; G.lost = 0; toast(G.heat ? 'HEAT DROPPING...' : 'YOU LOST THEM', '#8aff8a'); }
        G.sirT = (G.sirT || 0) - dt; if (G.sirT <= 0 && NPCS.some(n => n.kind === 'cop' && n.st === 'chase' && dst(n, P) < 220)) { G.sirT = 0.5; G.sirA = !G.sirA; sfx(G.sirA ? 760 : 560, 0.4, 0.012, 'triangle'); } }
      if (G.siren > 0) G.siren -= dt;
      for (const q of CARS) carTick(q, dt);
      if (ST.quest < QUEST.length && QUEST[ST.quest][1]()) { const rw = QUEST[ST.quest][2]; ST.money += rw; ST.quest++; addXP(15); toast('GOAL DONE! +' + fmt(rw), '#ffd23f', 3); sfx(990, 0.1, 0.04, 'square'); if (ST.quest === 4) msg(-2, 'NICE. NOW KEEP SOME BAGGIES ON YOU AND WAIT FOR A TEXT. ACCEPT IT IN YOUR PHONE AND MEET THEM.'); if (ST.quest === 5) msg(-2, 'MIXING BUDS WITH STUFF FROM THE CORNER MART ADDS EFFECTS. MORE EFFECTS = MORE MONEY. TRY A BANANA.'); if (ST.quest === 6) msg(-2, 'WALK UP TO A FRIEND OF YOUR CUSTOMERS AND GIVE THEM A FREE SAMPLE. THEIR NAME SHOWS IN GREY.'); }
      G.saveT += dt; if (G.saveT > 20) { G.saveT = 0; save(); }
    }
    self = Object.assign({
      sk, hold: true, noVeil: true, title: 'Fizz Street', how: 'Grow weed, mix it, bag it, sell it to your customers. Pickpocket people from behind. Stay inside after curfew.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      layout() { lay(); }, reset() {}, enter() { lay(); },
      bind(c) { G.cvs = c; c.addEventListener('pointerdown', e => { try { c.setPointerCapture && c.setPointerCapture(e.pointerId); } catch (_) {} pDown(e); }); c.addEventListener('pointermove', pMove); c.addEventListener('pointerup', pUp); c.addEventListener('pointercancel', pUp); c.addEventListener('contextmenu', e => e.preventDefault()); },
      key(e) {
        if (!MAP) return false; const dn = e.type === 'keydown', code = e.code;
        if (G.mode === 'title') { if (dn && (code === 'Enter' || code === 'Space')) { G.lastMouse = true; startGame(!G.hasSave); return true; } return false; }
        if (G.menus.length) { if (dn) { G.lastMouse = true; return menuKey(code); } return true; }
        const MOVE = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'];
        if (MOVE.includes(code)) { if (dn) G.keys.add(code); else G.keys.delete(code); G.lastMouse = true; return true; }
        const ACT = ['KeyE', 'Space', 'Enter', 'KeyQ', 'Tab', 'KeyP', 'KeyM', 'KeyI', 'KeyB', 'Escape']; if (!ACT.includes(code)) return false; if (!dn) return true; G.lastMouse = true;
        if (code === 'KeyE' || code === 'Space' || code === 'Enter') doUse();
        else if (code === 'KeyQ') { if (G.pick) pickTap(); else { const pt = pickTarget(); if (pt) startPick(pt); } }
        else if (code === 'Tab' || code === 'KeyP') phoneMenu(0); else if (code === 'KeyM') phoneMenu(4); else if (code === 'KeyI' || code === 'KeyB') phoneMenu(1); else if (code === 'Escape' && G.pick) endPick();
        return true;
      },
      tick(dt) {
        if (!MAP) init(); lay(); dt = Math.min(dt, 0.05); G.t += dt;
        for (const t of G.toasts) { t.t -= dt; t.a += dt; } G.toasts = G.toasts.filter(t => t.t > 0); if (G.dark > 0) G.dark -= dt; if (G.wipe > 0) G.wipe -= dt;
        if (G.mode === 'title') { const k = G.t * 0.04; camTick(1, 30 * T + Math.sin(k) * 260, 30 * T + Math.cos(k * 0.7) * 160); for (const q of CARS) carTick(q, dt); this.score = ST.money; return; }
        if (!G.menus.length) step(dt); else { for (const n of NPCS) if (n.sayT > 0) n.sayT -= dt; }
        camTick(dt, P.x, P.y); this.score = ST.money; this.best = Math.max(this.best, ST.stats.earned);
      },
      draw() {
        if (!MAP) init(); lay(); bufs(); const b = G.bc, c = this.ctx; b.imageSmoothingEnabled = false;
        if (G.camL == null || isNaN(G.camL)) camTick(1, G.camX, G.camY); b.fillStyle = '#101018'; b.fillRect(0, 0, G.bw, G.bh);
        if (G.mode === 'title') { const sv = P; P = Object.assign({}, P, { bid: -9 }); drawWorld(b); P = sv; drawTitle(b); }
        else { drawWorld(b); drawHUD(b); if (G.menus.length) drawMenu(b, G.menus[G.menus.length - 1]); }
        if (G.dark > 0) { b.fillStyle = 'rgba(0,0,0,' + Math.min(1, G.dark) + ')'; b.fillRect(0, 0, G.bw, G.bh); }
        if (G.flash > 0) { G.flash -= 1 / 60; b.fillStyle = 'rgba(255,40,40,' + Math.min(0.4, G.flash) + ')'; b.fillRect(G.px, G.py, G.pw, G.ph); }
        c.save(); c.imageSmoothingEnabled = false; c.drawImage(G.buf, 0, 0, G.bw, G.bh, -this.ox, -this.oy, G.bw * G.s, G.bh * G.s); c.restore();
      },
      _dbg: { G, get ST() { return ST; }, set ST(v) { ST = v; }, get P() { return P; }, get NPCS() { return NPCS; }, get CARS() { return CARS; }, get CUST() { return CUST; }, get BLD() { return BLD; }, get SPOTS() { return SPOTS; }, get STATIONS() { return STATIONS; }, get SHOPS() { return SHOPS; }, get PROPB() { return PROPB; }, get MAP() { return MAP; }, get SOL() { return SOL; }, get PW() { return PW; },
        init: () => { if (!MAP) init(); }, startGame, doUse, useTarget, label, pickTarget, startPick, pickTap, hourly, sleep, mixFx, getProd, unitVal, phoneMenu, shopMenu, custMenu, potMenu, mixMenu, packMenu, stashMenu, dealerMenu, buyMenu, raiseHeat, arrest, harvest, growPots, give, have, step, save, load, closeAll, hitAny, willing, T, MW, MH },
    }, MIX);
    { let sl = null; Object.defineProperty(self, '_sleep', { configurable: true, get() { return () => { save(); SPR.clear(); G.cache.clear(); MINIC = null; if (G.buf) { G.buf.width = 1; G.buf.height = 1; G.buf = null; G.bw = 0; } ATL = null; if (sl) sl(); }; }, set(f) { sl = f; } }); }
    G.t0 = 0; return self;
  }
  skin('fizzst', { bg: ['#2a4a2a', '#14241a'], pat: 'none', patc: 'rgba(0,0,0,0)', fg: '#e8ffd8', dim: '#a8d8a0', panel: '#16141f', pfg: '#e8ffd8', dark: true, line: '#8aff4a', lw: 0, r: 4, pal: ['#8aff4a', '#ffd23f', '#ff6aa8', '#5ad8ff'], good: '#8aff4a', bad: '#ff4a4a', font: '"Press Start 2P",monospace', fw: 400, fs: 0.62, mono: '"Silkscreen",monospace', mw: 400, ms: 1, veil: 'rgba(16,20,24,.75)', vfg: '#e8ffd8', slide: '#14241a', sbgc: '#14241a', sfg: '#e8ffd8', sdim: '#a8d8a0', stag: '#8aff4a', tsize: 22, tfw: 400, tls: '0', frame: '' });
  NEW_SLIDES.push(mk(makeFizzStreet(SKINS.fizzst), 'Fizz Street', SKINS.fizzst, 'A whole pixel city to hustle in. Grow weed in your motel room, mix it with corner-store stuff for wild effects, bag it, and sell to a growing list of customers. Pickpocket people, hire dealers, buy bigger places, and stay inside after curfew.', '#openworld #pixelart #hustle #tycoon', 21.4e9, 7.2e9, 3.9e9, 'fizz'));
