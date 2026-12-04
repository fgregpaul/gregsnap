  /* ===== Hatch Run: top-down extraction raids drawn like an old handheld RPG (inspired by PvPvE extraction shooters).
     Burrow (hub) -> raid on a seeded surface map -> loot containers, fight machines and rival raiders -> extract at a hatch or lose
     what you carried. Solo (bots) or online (GregNet, host-authoritative: host runs machines, bots, bullets and damage; every
     phone moves its own raider). Everything is drawn into a small pixel buffer (16 px tiles) and scaled up with smoothing off. ===== */
  function makeHatch(sk) {
    const KEY = 'hatchrun', T = 16, MW = 88, MH = 88, RAID = 540, NBOT = 6, EXT = 6, SPD = 58;
    const KF = {"A": "01110100011000111111100011000110001", "B": "11110100011000111110100011000111110", "C": "01110100011000010000100001000101110", "D": "11110100011000110001100011000111110", "E": "11111100001000011110100001000011111", "F": "11111100001000011110100001000010000", "G": "01110100011000010111100011000101111", "H": "10001100011000111111100011000110001", "I": "01110001000010000100001000010001110", "J": "00111000100001000010000101001001100", "K": "10001100101010011000101001001010001", "L": "10000100001000010000100001000011111", "M": "10001110111010110101100011000110001", "N": "10001100011100110101100111000110001", "O": "01110100011000110001100011000101110", "P": "11110100011000111110100001000010000", "Q": "01110100011000110001101011001001101", "R": "11110100011000111110101001001010001", "S": "01111100001000001110000010000111110", "T": "11111001000010000100001000010000100", "U": "10001100011000110001100011000101110", "V": "10001100011000110001100010101000100", "W": "10001100011000110101101011010101010", "X": "10001100010101000100010101000110001", "Y": "10001100010101000100001000010000100", "Z": "11111000010001000100010001000011111", "0": "01110100011001110101110011000101110", "1": "00100011000010000100001000010001110", "2": "01110100010000100010001000100011111", "3": "11111000100010000010000011000101110", "4": "00010001100101010010111110001000010", "5": "11111100001111000001000011000101110", "6": "00110010001000011110100011000101110", "7": "11111000010001000100010000100001000", "8": "01110100011000101110100011000101110", "9": "01110100011000101111000010001001100", ".": "00000000000000000000000000110001100", ":": "00000011000110000000011000110000000", "'": "00100001000100000000000000000000000", "\"": "01010010101010000000000000000000000", "-": "00000000000000011111000000000000000", "!": "00100001000010000100001000000000100", "?": "01110100010000100010001000000000100", "+": "00000001000010011111001000010000000", "/": "00001000010001000100010001000010000", "(": "00010001000100001000010000010000010", ")": "01000001000001000010000100010001000", "·": "00000000000000001100011000000000000", "<": "00001000110011101111001110001100001", ">": "10000110001110011110111001100010000", "{": "00000001000111011111000000000000000", "}": "00000000000000011111011100010000000", "#": "01010111110101001010010101111101010", "&": "01100100101010001000101011001001101", ",": "00000000000000000000011000010001000"};
    const F3 = { '0': [7, 5, 5, 5, 7], '1': [2, 6, 2, 2, 7], '2': [7, 1, 7, 4, 7], '3': [7, 1, 3, 1, 7], '4': [5, 5, 7, 1, 1], '5': [7, 4, 7, 1, 7], '6': [7, 4, 7, 5, 7], '7': [7, 1, 1, 2, 2], '8': [7, 5, 7, 5, 7], '9': [7, 5, 7, 1, 7],
      A: [2, 5, 7, 5, 5], B: [6, 5, 6, 5, 6], C: [3, 4, 4, 4, 3], D: [6, 5, 5, 5, 6], E: [7, 4, 6, 4, 7], F: [7, 4, 6, 4, 4], G: [3, 4, 5, 5, 3], H: [5, 5, 7, 5, 5], I: [7, 2, 2, 2, 7], J: [1, 1, 1, 5, 2], K: [5, 5, 6, 5, 5], L: [4, 4, 4, 4, 7], M: [5, 7, 7, 5, 5], N: [6, 5, 5, 5, 5], O: [2, 5, 5, 5, 2], P: [6, 5, 6, 4, 4], Q: [2, 5, 5, 6, 3], R: [6, 5, 6, 5, 5], S: [3, 4, 2, 1, 6], T: [7, 2, 2, 2, 2], U: [5, 5, 5, 5, 7], V: [5, 5, 5, 5, 2], W: [5, 5, 7, 7, 5], X: [5, 5, 2, 5, 5], Y: [5, 5, 2, 2, 2], Z: [7, 1, 2, 4, 7],
      ' ': [0, 0, 0, 0, 0], '.': [0, 0, 0, 0, 2], ',': [0, 0, 0, 2, 4], ':': [0, 2, 0, 2, 0], '-': [0, 0, 7, 0, 0], '+': [0, 2, 7, 2, 0], '!': [2, 2, 2, 0, 2], '?': [6, 1, 2, 0, 2], '/': [1, 1, 2, 4, 4], "'": [2, 2, 0, 0, 0], '(': [1, 2, 2, 2, 1], ')': [4, 2, 2, 2, 4], '*': [0, 5, 2, 5, 0], '<': [1, 2, 4, 2, 1], '>': [4, 2, 1, 2, 4], '=': [0, 7, 0, 7, 0], '#': [5, 7, 5, 7, 5], '%': [5, 1, 2, 4, 5], '&': [2, 5, 2, 5, 3] };
    const SV = Object.assign({ cr: 300, guns: { pea: 1 }, band: 2, cells: 1, ammo: 120, gun: 'pea', raids: 0, ex: 0, best: 0, mode: 0 }, QG.load(KEY, null) || {});
    if (!SV.guns || typeof SV.guns !== 'object') SV.guns = {}; SV.guns.pea = 1;
    const save = () => QG.save(KEY, SV);
    const GUNS = {
      pea: { n: 'PEASHOOTER', dmg: 13, rof: 3.2, mag: 12, rl: 1.1, sp: 330, rng: 118, spr: 0.05, pel: 1, cost: 0, val: 0, f: 760 },
      rattler: { n: 'RATTLER', dmg: 8, rof: 10, mag: 30, rl: 1.6, sp: 350, rng: 112, spr: 0.12, pel: 1, cost: 450, val: 120, f: 980 },
      rivet: { n: 'RIVET', dmg: 15, rof: 6, mag: 24, rl: 1.8, sp: 400, rng: 150, spr: 0.06, pel: 1, cost: 800, val: 220, f: 620 },
      scatter: { n: 'SCATTERGUN', dmg: 9, rof: 1.2, mag: 6, rl: 2.2, sp: 320, rng: 74, spr: 0.3, pel: 6, cost: 650, val: 180, f: 240 },
      longneck: { n: 'LONGNECK', dmg: 38, rof: 1.4, mag: 6, rl: 2.4, sp: 520, rng: 200, spr: 0.01, pel: 1, cost: 1200, val: 320, f: 420 },
    };
    const GORD = ['pea', 'rattler', 'rivet', 'scatter', 'longneck'];
    const IT = [['SCRAP', 10, '#9aa3ad'], ['WIRES', 20, '#e0a030'], ['BATTERY', 40, '#5fc46a'], ['CIRCUIT', 70, '#4aa3e0'], ['GEARBOX', 120, '#c07040'], ['OPTIC', 200, '#e04848'], ['RARE CORE', 600, '#b070ff'], ['STOMPER HEART', 1500, '#ff4080']];
    const iVal = c => c < 100 ? (IT[c] ? IT[c][1] : 0) : c < 200 ? (GUNS[GORD[c - 100]] || { val: 0 }).val : 0;
    const iName = c => c < 100 ? (IT[c] ? IT[c][0] : '?') : c < 200 ? (GUNS[GORD[c - 100]] || { n: '?' }).n : ['BANDAGE', 'SHIELD CELL', 'AMMO'][c - 200] || '?';
    const iCol = c => c < 100 ? (IT[c] ? IT[c][2] : '#fff') : c < 200 ? '#e8e0c8' : ['#f0f0f0', '#60b0ff', '#e0c050'][c - 200] || '#fff';
    const okItem = c => Number.isInteger(c) && ((c >= 0 && c < IT.length) || (c >= 101 && c < 100 + GORD.length) || (c >= 200 && c <= 202));
    const LT = { crate: [[0, 40], [1, 25], [2, 14], [202, 14], [200, 7]], locker: [[1, 18], [2, 20], [3, 18], [4, 8], [200, 12], [201, 10], [202, 10], ['g', 5]], wreck: [[3, 24], [4, 20], [5, 14], [2, 18], [6, 4], [201, 6]] };
    const roll = tbl => { let r = Math.random() * tbl.reduce((a, e) => a + e[1], 0); for (const e of tbl) { r -= e[1]; if (r <= 0) return e[0] === 'g' ? 101 + ((Math.random() * 4) | 0) : e[0]; } return 0; };
    const MD = {
      sc: { n: 'SCUTTLER', hp: 45, agg: 96, r: 6, sp: 50, drop: [[0, 5], [1, 4], [2, 1]], nd: 1 },
      gn: { n: 'GNAT', hp: 55, agg: 112, r: 6, sp: 42, drop: [[2, 4], [3, 3], [5, 1]], nd: 1 },
      wd: { n: 'WARDEN', hp: 170, agg: 128, r: 7, sp: 0, drop: [[4, 4], [5, 3], [6, 1]], nd: 2 },
      st: { n: 'STOMPER', hp: 900, agg: 140, r: 14, sp: 22, drop: [], nd: 0 },
    };
    const MT = ['sc', 'gn', 'wd', 'st'];
    const BOTN = ['RUSTY', 'MAPLE', 'JUNO', 'PIKE', 'BRAMBLE', 'COBB', 'WREN', 'SOOT', 'TALLY', 'DUNE', 'FENN', 'MOSS'];
    /* tiles */
    const GR = 0, TA = 1, DI = 2, AS = 3, SA = 4, WA = 5, TR = 6, BU = 7, RO = 8, WL = 9, FL = 10, FE = 11, BR = 12, RU = 13, FW = 14;
    const SM = new Uint8Array(16), SB = new Uint8Array(16); [TR, BU, RO, WL, WA, FE].forEach(t => SM[t] = 1); [TR, BU, RO, WL].forEach(t => SB[t] = 1);
    const DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1];
    const cv = (w, h) => { const o = document.createElement('canvas'); o.width = w; o.height = h; return [o, o.getContext('2d')]; };
    const outline = (o, col) => {
      const c = o.getContext('2d'), d = c.getImageData(0, 0, o.width, o.height), a = d.data, W = o.width, H = o.height, add = [];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (a[(y * W + x) * 4 + 3]) continue; const n = (xx, yy) => xx >= 0 && yy >= 0 && xx < W && yy < H && a[(yy * W + xx) * 4 + 3] > 0; if (n(x - 1, y) || n(x + 1, y) || n(x, y - 1) || n(x, y + 1)) add.push(x, y); }
      c.fillStyle = col; for (let i = 0; i < add.length; i += 2) c.fillRect(add[i], add[i + 1], 1, 1);
    };
    /* ---------- tile atlas (drawn once, pixel by pixel) ---------- */
    let ATL = null;
    function atlas() {
      if (ATL) return ATL; const [o, c] = cv(20 * 16, 16), R = mulberry(77);
      const P = (i, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(i * 16 + x, y, w, h); };
      const grass = i => { P(i, 0, 0, 16, 16, '#78c850'); for (let k = 0; k < 14; k++) { const x = (R() * 16) | 0, y = (R() * 15) | 0; P(i, x, y, 1, 2, '#58a838'); if (R() < 0.4) P(i, x, y - 1, 1, 1, '#98e070'); } };
      grass(0);
      grass(1); [[3, 4], [10, 10]].forEach(([x, y]) => { P(1, x, y, 1, 2, '#3f9030'); P(1, x + 2, y, 1, 2, '#3f9030'); P(1, x + 1, y + 1, 1, 2, '#3f9030'); P(1, x + 1, y - 1, 1, 1, '#a8f080'); });
      grass(2); [[3, 3, '#f05050'], [11, 6, '#ffffff'], [6, 11, '#f8d030']].forEach(([x, y, col]) => { P(2, x, y - 1, 1, 1, col); P(2, x - 1, y, 1, 1, col); P(2, x + 1, y, 1, 1, col); P(2, x, y + 1, 1, 1, col); P(2, x, y, 1, 1, '#f8f0a0'); });
      P(3, 0, 0, 16, 16, '#3f9a38'); for (let by = 0; by < 16; by += 4) for (let bx = 0; bx < 16; bx += 4) { const ox = (by / 4) % 2 ? 2 : 0; P(3, (bx + ox) % 16, by + 2, 1, 2, '#256e1e'); P(3, (bx + ox + 1) % 16, by, 1, 3, '#58b048'); P(3, (bx + ox + 2) % 16, by + 1, 1, 3, '#6cc45a'); P(3, (bx + ox + 1) % 16, by, 1, 1, '#9ae878'); }
      P(4, 0, 0, 16, 16, '#d8b070'); for (let k = 0; k < 10; k++) { const x = (R() * 15) | 0, y = (R() * 15) | 0; P(4, x, y, 2, 1, '#b89050'); P(4, x, y - 1, 1, 1, '#ecd09a'); }
      P(5, 0, 0, 16, 16, '#7c7c88'); for (let k = 0; k < 18; k++) P(5, (R() * 16) | 0, (R() * 16) | 0, 1, 1, R() < 0.5 ? '#6c6c78' : '#8e8e9a');
      P(6, 0, 0, 16, 16, '#7c7c88'); for (let k = 0; k < 14; k++) P(6, (R() * 16) | 0, (R() * 16) | 0, 1, 1, R() < 0.5 ? '#6c6c78' : '#8e8e9a'); [[2, 3], [3, 4], [4, 4], [5, 5], [6, 5], [7, 6], [7, 7], [8, 8]].forEach(([x, y]) => P(6, x, y, 1, 1, '#55555f')); P(6, 11, 11, 1, 2, '#58a838'); P(6, 12, 10, 1, 3, '#68b848');
      P(7, 0, 0, 16, 16, '#f0dc98'); for (let k = 0; k < 12; k++) P(7, (R() * 16) | 0, (R() * 16) | 0, 1, 1, R() < 0.6 ? '#d8c080' : '#fff2c4');
      for (let f = 0; f < 2; f++) { const i = 8 + f; P(i, 0, 0, 16, 16, '#3c84e8'); [[1, 3], [9, 3], [5, 9], [12, 9], [2, 14], [10, 14]].forEach(([x, y]) => P(i, (x + f * 2) % 14, y, 3, 1, '#74b4ff')); P(i, (6 + f * 5) % 15, 6, 1, 1, '#d8f0ff'); }
      grass(10); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = Math.hypot(x - 7.5, y - 6.5); if (d <= 7.3 && y < 14) P(10, x, y, 1, 1, d > 6.3 ? '#1f4f22' : '#2f8030'); }
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { if (Math.hypot(x - 5, y - 4) < 3) P(10, x, y, 1, 1, '#4aa442'); } [[9, 3], [11, 6], [4, 8], [8, 9]].forEach(([x, y]) => P(10, x, y, 2, 1, '#62c052')); P(10, 6, 13, 4, 3, '#6a4820'); P(10, 6, 13, 1, 3, '#4a3010');
      grass(11); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = Math.hypot(x - 7.5, (y - 9) * 1.15); if (d <= 6.6) P(11, x, y, 1, 1, d > 5.6 ? '#245a24' : '#40a040'); } P(11, 4, 6, 3, 2, '#62c058'); P(11, 9, 8, 2, 1, '#62c058'); P(11, 5, 10, 1, 1, '#e04040'); P(11, 10, 11, 1, 1, '#e04040');
      grass(12); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = Math.hypot((x - 8) / 6.5, (y - 9) / 5.2); if (d <= 1) P(12, x, y, 1, 1, d > 0.82 ? '#545462' : y < 7 ? '#c0c0cc' : '#9898a8'); } P(12, 6, 9, 3, 1, '#707080'); P(12, 8, 10, 1, 2, '#707080');
      P(13, 0, 0, 16, 16, '#d8c0a0'); P(13, 0, 0, 16, 1, '#ecdcc0'); P(13, 0, 15, 16, 1, '#b89c78'); for (let k = 0; k < 8; k++) P(13, (R() * 16) | 0, (R() * 16) | 0, 1, 1, '#c4aa86');
      P(14, 0, 0, 16, 16, '#d6b49c'); P(14, 0, 0, 16, 2, '#ecdcc0'); for (let r = 0; r < 4; r++) { const y = 2 + r * 3.5 | 0, off = r % 2 ? 3 : 0; for (let bx = -off; bx < 16; bx += 6) { P(14, Math.max(0, bx), y, Math.min(5, 16 - Math.max(0, bx), bx + 5), 3, '#b86848'); P(14, Math.max(0, bx), y + 2, Math.min(5, 16 - Math.max(0, bx)), 1, '#9a5038'); } }
      for (let r = 0; r < 4; r++) { P(15, 0, r * 4, 16, 4, r % 2 ? '#bc8c50' : '#c8985a'); P(15, 0, r * 4 + 3, 16, 1, '#8c6030'); P(15, (r * 7 + 3) % 16, r * 4, 1, 3, '#8c6030'); P(15, (r * 5 + 11) % 16, r * 4 + 1, 1, 1, '#6a4820'); }
      grass(16); P(16, 0, 5, 16, 2, '#f0e8d0'); P(16, 0, 7, 16, 1, '#b8a888'); P(16, 0, 10, 16, 2, '#f0e8d0'); P(16, 0, 12, 16, 1, '#b8a888'); P(16, 2, 3, 2, 11, '#f8f2e0'); P(16, 12, 3, 2, 11, '#f8f2e0'); P(16, 3, 3, 1, 11, '#c8b898'); P(16, 13, 3, 1, 11, '#c8b898');
      for (let x = 0; x < 16; x += 3) { P(17, x, 0, 3, 16, (x / 3) % 2 ? '#986030' : '#a87038'); P(17, x + 2, 0, 1, 16, '#704818'); } P(17, 0, 0, 16, 2, '#5a3a18'); P(17, 0, 14, 16, 2, '#5a3a18');
      for (let r = 0; r < 4; r++) { P(18, 0, r * 4, 16, 4, r % 2 ? '#b08450' : '#bc8f58'); P(18, 0, r * 4 + 3, 16, 1, '#8c6030'); } [[2, 3, 4, 3], [9, 8, 5, 4], [4, 11, 3, 2], [12, 2, 3, 2]].forEach(([x, y, w, h]) => { P(18, x, y, w, h, '#8a8a98'); P(18, x, y, w, 1, '#b0b0bc'); P(18, x + w - 1, y + 1, 1, h - 1, '#64646f'); });
      ATL = o; return o;
    }
    /* ---------- sprites ---------- */
    const pal = (coat, coat2, hair, gog, lens) => ({ coat, coat2, hair, gog, lens: lens || '#a8e8ff', skin: '#f8c8a0', pants: '#384058', pants2: '#2c3248', boot: '#3a2a20', belt: '#2a2430', pack: '#a07040', pack2: '#785030' });
    const HPAL = [pal('#e05038', '#b03828', '#5a3020', '#3a3a48'), pal('#3878e0', '#2858b0', '#2a2018', '#3a3a48'), pal('#40b060', '#2c8848', '#c8a040', '#3a3a48'), pal('#e0a020', '#b07810', '#2a2018', '#3a3a48'), pal('#9058d0', '#6c40a8', '#f0e0c0', '#3a3a48'), pal('#20b0b0', '#108888', '#502818', '#3a3a48')];
    const BPAL = [pal('#8a6a4a', '#6a4e34', '#2a2018', '#583030', '#ff6050'), pal('#6a7a40', '#4e5c2c', '#3a2a18', '#583030', '#ff6050'), pal('#7a7a86', '#5c5c68', '#202020', '#583030', '#ff6050'), pal('#8a3a3a', '#682828', '#2a2018', '#583030', '#ff6050')];
    function rFrame(c, X, Y, dir, f, P) {
      const p = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(X + x, Y + y, w, h); };
      if (dir < 2) {
        const lA = f === 1 ? -1 : 0, lB = f === 2 ? -1 : 0, aA = f === 1 ? 1 : 0, aB = f === 2 ? 1 : 0;
        p(5, 12 + lA, 2, 3, P.pants); p(9, 12 + lB, 2, 3, P.pants); p(5, 15 + lA, 2, 1, P.boot); p(9, 15 + lB, 2, 1, P.boot);
        p(4, 8, 8, 5, P.coat); p(4, 8, 1, 5, P.coat2); p(11, 8, 1, 5, P.coat2); p(4, 12, 8, 1, P.belt);
        p(3, 8 + aB, 1, 4, P.coat2); p(3, 12 + aB, 1, 1, P.skin); p(12, 8 + aA, 1, 4, P.coat2); p(12, 12 + aA, 1, 1, P.skin);
        if (dir === 0) {
          p(7, 8, 2, 3, P.coat2); p(4, 2, 8, 6, P.skin); p(4, 1, 8, 2, P.hair); p(3, 2, 1, 4, P.hair); p(12, 2, 1, 4, P.hair); p(4, 3, 1, 2, P.hair); p(11, 3, 1, 2, P.hair);
          p(4, 3, 8, 1, P.gog); p(5, 2, 2, 2, P.lens); p(9, 2, 2, 2, P.lens); p(6, 5, 1, 2, '#202030'); p(9, 5, 1, 2, '#202030'); p(5, 7, 1, 1, '#f0a080'); p(10, 7, 1, 1, '#f0a080');
        } else { p(4, 1, 8, 7, P.hair); p(3, 2, 1, 4, P.hair); p(12, 2, 1, 4, P.hair); p(4, 3, 8, 1, P.gog); p(4, 7, 8, 5, P.pack); p(5, 8, 6, 1, P.pack2); p(5, 11, 6, 1, P.pack2); p(7, 9, 2, 1, P.pack2); }
      } else {
        if (f === 0) { p(6, 12, 4, 3, P.pants); p(6, 15, 4, 1, P.boot); } else { p(4, 12, 2, 3, f === 1 ? P.pants : P.pants2); p(9, 12, 2, 3, f === 1 ? P.pants2 : P.pants); p(4, 15, 2, 1, P.boot); p(9, 15, 2, 1, P.boot); }
        p(9, 7, 3, 5, P.pack); p(10, 8, 1, 3, P.pack2); p(5, 8, 5, 5, P.coat); p(5, 12, 5, 1, P.belt);
        const ax = f === 1 ? 5 : f === 2 ? 8 : 6; p(ax, 8, 2, 4, P.coat2); p(ax, 12, 2, 1, P.skin);
        p(4, 2, 7, 6, P.skin); p(5, 1, 7, 2, P.hair); p(8, 2, 4, 4, P.hair); p(4, 3, 8, 1, P.gog); p(4, 2, 2, 2, P.lens); p(5, 5, 1, 2, '#202030'); p(4, 7, 1, 1, '#f0a080');
      }
    }
    const SHEETS = new Map();
    function sheet(P) {
      if (SHEETS.has(P)) return SHEETS.get(P); const [o, c] = cv(48, 64);
      for (let d = 0; d < 3; d++) for (let f = 0; f < 3; f++) rFrame(c, f * 16, d * 16, d, f, P);
      c.save(); c.translate(48, 0); c.scale(-1, 1); for (let f = 0; f < 3; f++) c.drawImage(o, f * 16, 32, 16, 16, 32 - f * 16, 48, 16, 16); c.restore();
      outline(o, '#1c1c2c'); SHEETS.set(P, o); return o;
    }
    let MSP = null;
    function machSprites() {
      if (MSP) return MSP; const [o, c] = cv(160, 32); const p = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
      for (let f = 0; f < 2; f++) { const X = f * 16; for (let k = 0; k < 3; k++) { const ly = 5 + k * 3, sw = (k + f) % 2 ? 1 : 0; p(X + 2 - sw, ly, 2, 1, '#3a3e48'); p(X + 12 + sw, ly, 2, 1, '#3a3e48'); p(X + 1 - sw, ly + 1, 1, 1, '#3a3e48'); p(X + 14 + sw, ly + 1, 1, 1, '#3a3e48'); }
        p(X + 4, 4, 8, 8, '#5a6070'); p(X + 5, 3, 6, 10, '#5a6070'); p(X + 5, 4, 6, 4, '#8890a0'); p(X + 6, 4, 3, 1, '#c0c8d8'); p(X + 7, 9, 2, 2, '#3a3e48'); }
      for (let f = 0; f < 2; f++) { const X = 32 + f * 16; [[1, 1], [11, 1], [1, 11], [11, 11]].forEach(([x, y]) => { p(X + x, y + 1, 4, 2, '#606878'); if (f) p(X + x + 1, y, 2, 4, '#9aa2b2'); else p(X + x, y + 1, 4, 1, '#9aa2b2'); });
        p(X + 4, 4, 2, 2, '#4a505c'); p(X + 10, 4, 2, 2, '#4a505c'); p(X + 4, 10, 2, 2, '#4a505c'); p(X + 10, 10, 2, 2, '#4a505c'); p(X + 5, 5, 6, 6, '#d0a040'); p(X + 6, 5, 4, 2, '#f0d070'); p(X + 6, 10, 4, 1, '#a07820'); }
      { const X = 64; p(X + 2, 3, 12, 12, '#6a6e7a'); p(X + 3, 4, 10, 10, '#8a8e9a'); for (let k = 0; k < 4; k++) p(X + 3 + k * 3, 13, 2, 1, k % 2 ? '#e0c020' : '#2a2a2a'); [[3, 4], [12, 4], [3, 12], [12, 12]].forEach(([x, y]) => p(X + x, y, 1, 1, '#c8ccd8')); }
      for (let f = 0; f < 2; f++) { const X = 96 + f * 32, s = f ? 3 : -3;
        p(X + 4, 6 + s, 6, 8, '#4a4e5a'); p(X + 22, 6 - s, 6, 8, '#4a4e5a'); p(X + 3, 4 + s, 8, 3, '#5a5e6a'); p(X + 21, 4 - s, 8, 3, '#5a5e6a'); p(X + 4, 22 - s, 6, 7, '#4a4e5a'); p(X + 22, 22 + s, 6, 7, '#4a4e5a'); p(X + 3, 27 - s, 8, 3, '#5a5e6a'); p(X + 21, 27 + s, 8, 3, '#5a5e6a');
        p(X + 8, 7, 16, 18, '#707888'); p(X + 6, 10, 20, 12, '#707888'); p(X + 9, 8, 14, 5, '#9aa2b2'); p(X + 10, 8, 6, 1, '#c8d0e0'); p(X + 6, 11, 4, 6, '#585e6a'); p(X + 22, 11, 4, 6, '#585e6a');
        p(X + 7, 12, 2, 1, '#e04040'); p(X + 23, 12, 2, 1, '#e04040'); p(X + 13, 15, 6, 6, '#3a2030'); p(X + 14, 16, 4, 4, '#ff5070'); p(X + 15, 17, 2, 1, '#ffd0e0'); }
      outline(o, '#181822'); MSP = o; return o;
    }
    let OSP = null;
    function objSprites() {
      if (OSP) return OSP; const [o, c] = cv(160, 32); const p = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
      const crate = (X, open) => { p(X + 2, 4, 12, 10, '#b07838'); p(X + 2, 4, 12, 1, '#d09858'); p(X + 2, 8, 12, 1, '#805428'); p(X + 2, 13, 12, 1, '#704818'); p(X + 3, 5, 1, 8, '#805428'); p(X + 12, 5, 1, 8, '#805428'); if (open) { p(X + 3, 5, 10, 3, '#3a2410'); p(X + 2, 1, 12, 3, '#c08848'); } };
      crate(0, 0); crate(16, 1);
      const lock = (X, open) => { p(X + 3, 1, 10, 14, '#6878a0'); p(X + 3, 1, 10, 1, '#98a8d0'); p(X + 7, 2, 1, 12, '#485878'); p(X + 4, 3, 2, 1, '#485878'); p(X + 9, 3, 2, 1, '#485878'); p(X + 4, 5, 2, 1, '#485878'); p(X + 9, 5, 2, 1, '#485878'); p(X + 6, 8, 1, 2, '#e0c050'); if (open) { p(X + 8, 2, 4, 12, '#262c3c'); p(X + 12, 1, 3, 14, '#7888b0'); } };
      lock(32, 0); lock(48, 1);
      const wreck = (X, open) => { p(X + 1, 7, 14, 7, '#585e6a'); p(X + 3, 5, 9, 4, '#707888'); p(X + 4, 5, 4, 1, '#a0a8b8'); p(X + 11, 9, 3, 2, open ? '#3a3a3a' : '#ff5050'); p(X + 2, 12, 3, 2, '#3a3e48'); p(X + 13, 4, 1, 3, '#3a3e48'); p(X + 14, 3, 1, 1, '#ffb040'); if (open) p(X + 5, 9, 5, 3, '#2a2a30'); };
      wreck(64, 0); wreck(80, 1);
      p(98, 6, 8, 8, '#c8a868'); p(99, 5, 6, 1, '#c8a868'); p(100, 4, 4, 1, '#8a6a38'); p(99, 7, 6, 1, '#e0c890'); p(101, 9, 2, 2, '#8a6a38');
      for (let k = 0; k < 2; k++) { const X = 112 + k * 24, cx = X + 12, cy = 16;
        for (let y = 0; y < 32; y++) for (let x = 0; x < 24; x++) { const d = Math.hypot(X + x - cx, y - cy); if (d < 11) p(X + x, y, 1, 1, d > 9.6 ? '#2a2e38' : d > 8 ? ((Math.floor((Math.atan2(y - cy, X + x - cx) + 7) * 2.6) % 2) ? '#e0c020' : '#2a2a2a') : k ? '#1a2a30' : '#7a808e'); }
        if (!k) { p(cx - 6, cy - 1, 12, 2, '#5a606c'); p(cx - 1, cy - 6, 2, 12, '#5a606c'); p(cx - 2, cy - 2, 4, 4, '#a0a8b8'); } else { p(cx - 5, cy - 5, 10, 10, '#2a4048'); p(cx - 3, cy - 3, 6, 6, '#58d8a0'); } }
      outline(o, '#181822'); OSP = o; return o;
    }
    /* ---------- seeded map ---------- */
    let MAP = null, CONT = [], HAT = [], SPAWN = [], MSPN = [], MINI = null, BLD = [];
    const tAt = (x, y) => (x < 0 || y < 0 || x >= MW || y >= MH) ? TR : MAP[y * MW + x];
    function gen(sd) {
      MSPN = []; const R = mulberry(sd), M = new Uint8Array(MW * MH), A = (x, y) => (x < 0 || y < 0 || x >= MW || y >= MH) ? TR : M[y * MW + x], S = (x, y, v) => { if (x >= 0 && y >= 0 && x < MW && y < MH) M[y * MW + x] = v; };
      const noise = cell => { const gw = Math.ceil(MW / cell) + 2, g = []; for (let i = 0; i < gw * gw; i++) g.push(R()); return (x, y) => { const fx = x / cell, fy = y / cell, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy, a = g[iy * gw + ix], b = g[iy * gw + ix + 1], c = g[(iy + 1) * gw + ix], d = g[(iy + 1) * gw + ix + 1], sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty); return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy; }; };
      const nf = noise(9), ng = noise(6);
      for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const v = nf(x, y), g = ng(x, y), r = R(); let t = GR; if (v > 0.67) t = TR; else if (v > 0.61) t = r < 0.4 ? BU : GR; else if (g > 0.64) t = TA; else if (r < 0.05) t = FW; if (t === GR && R() < 0.012) t = RO; M[y * MW + x] = t; }
      for (let y = 18; y < 70; y++) for (let x = 18; x < 70; x++) { const t = A(x, y); if ((t === TR || t === BU) && R() < 0.88) S(x, y, GR); }
      for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const d = Math.min(x, y, MW - 1 - x, MH - 1 - y); if (d < 2 || (d < 4 && R() < 0.55)) S(x, y, TR); }
      const ry = 40 + ((R() * 8) | 0), rx = 40 + ((R() * 8) | 0);
      for (let x = 2; x < MW - 2; x++) { S(x, ry, AS); S(x, ry + 1, AS); } for (let y = 2; y < MH - 2; y++) { S(rx, y, AS); S(rx + 1, y, AS); }
      let wx = R() < 0.5 ? 12 + R() * 6 : 68 + R() * 6;
      for (let y = 0; y < MH; y++) { wx = Math.max(8, Math.min(MW - 12, wx + (R() - 0.5) * 1.6)); const x0 = Math.floor(wx); for (let k = -1; k <= 3; k++) { const x = x0 + k, cur = A(x, y); if (k >= 0 && k <= 2) S(x, y, cur === AS ? BR : WA); else if (cur !== AS && cur !== WA && cur !== BR) S(x, y, SA); } }
      BLD = [];
      for (let k = 0; k < 60 && BLD.length < 11; k++) {
        const bw = 5 + ((R() * 5) | 0), bh = 4 + ((R() * 4) | 0), bx = 22 + ((R() * (44 - bw)) | 0), by = 22 + ((R() * (44 - bh)) | 0);
        let ok = true; for (let y = by - 1; y <= by + bh && ok; y++) for (let x = bx - 1; x <= bx + bw && ok; x++) { const t = A(x, y); if (t === AS || t === WA || t === BR || t === WL || t === FL || t === RU || t === SA) ok = false; } if (!ok) continue;
        for (let y = by; y < by + bh; y++) for (let x = bx; x < bx + bw; x++) S(x, y, (x === bx || y === by || x === bx + bw - 1 || y === by + bh - 1) ? WL : (R() < 0.1 ? RU : FL));
        const nd = 1 + ((R() * 2) | 0); for (let d = 0; d < nd; d++) { const side = (R() * 4) | 0; let x, y, ox = 0, oy = 0; if (side < 2) { x = bx + 1 + ((R() * (bw - 2)) | 0); y = side ? by + bh - 1 : by; oy = side ? 1 : -1; } else { y = by + 1 + ((R() * (bh - 2)) | 0); x = side === 3 ? bx + bw - 1 : bx; ox = side === 3 ? 1 : -1; } S(x, y, FL); if (SM[A(x + ox, y + oy)]) S(x + ox, y + oy, GR); }
        const nr = (R() * 3) | 0; for (let d = 0; d < nr; d++) { if (R() < 0.5) S(bx + 1 + ((R() * (bw - 2)) | 0), R() < 0.5 ? by : by + bh - 1, RU); else S(R() < 0.5 ? bx : bx + bw - 1, by + 1 + ((R() * (bh - 2)) | 0), RU); }
        BLD.push({ x: bx, y: by, w: bw, h: bh });
      }
      CONT = []; const addC = (x, y, type) => { const t = A(x, y); if (SM[t] || CONT.some(c => Math.abs(c.x - x) + Math.abs(c.y - y) < 2)) return false; CONT.push({ id: CONT.length, x, y, type, open: false, items: null }); return true; };
      const clearR = (cx, cy, r, t) => { for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) { if ((x - cx) * (x - cx) + (y - cy) * (y - cy) > r * r + r) continue; const cur = A(x, y); if (x < 3 || y < 3 || x > MW - 4 || y > MH - 4 || cur === WA || cur === BR || cur === AS || cur === WL || cur === FL) continue; S(x, y, typeof t === 'function' ? t() : t); } };
      BLD.forEach(b => { const n = b.w * b.h > 30 ? 3 : 2; for (let k = 0; k < 12 && n > CONT.filter(c => c.x > b.x && c.x < b.x + b.w - 1 && c.y > b.y && c.y < b.y + b.h - 1).length; k++) addC(b.x + 1 + ((R() * (b.w - 2)) | 0), b.y + 1 + ((R() * (b.h - 2)) | 0), R() < 0.6 ? 'locker' : 'crate'); });
      const far = (x, y) => Math.abs(x - 44) > 16 || Math.abs(y - 44) > 16;
      const spot = (cond, tries) => { for (let k = 0; k < (tries || 200); k++) { const x = 6 + ((R() * (MW - 12)) | 0), y = 6 + ((R() * (MH - 12)) | 0), t = A(x, y); if (t !== WA && t !== BR && t !== AS && t !== WL && t !== FL && t !== SA && cond(x, y)) return [x, y]; } return null; };
      { const s = spot((x, y) => far(x, y) && x > 8 && y > 8 && x < MW - 19 && y < MH - 16 && Array.from({ length: 8 }, (_, i) => A(x + i * 1.4 | 0, y + (i % 4) * 2)).every(t => t !== WA && t !== AS && t !== BR)); if (s) { const [fx, fy] = s; for (let y = fy; y < fy + 7; y++) for (let x = fx; x < fx + 10; x++) S(x, y, (x === fx || y === fy || x === fx + 9 || y === fy + 6) ? FE : DI); S(fx + 4, fy + 6, DI); S(fx + 5, fy + 6, DI); clearR(fx + 4, fy + 8, 1, GR); addC(fx + 2, fy + 2, 'crate'); addC(fx + 7, fy + 3, 'crate'); addC(fx + 4, fy + 4, 'locker'); } }
      for (let k = 0; k < 2; k++) { const s = spot((x, y) => far(x, y)); if (!s) continue; const [cx, cy] = s; clearR(cx, cy, 3, () => R() < 0.25 ? RU : R() < 0.5 ? SA : DI); addC(cx, cy, 'wreck'); addC(cx + 2, cy + 1, 'wreck'); MSPN.push({ t: 'wd', x: cx - 2, y: cy - 1 }); }
      for (let k = 0; k < 14; k++) { const s = spot(() => true); if (s) addC(s[0], s[1], R() < 0.15 ? 'wreck' : 'crate'); }
      HAT = []; const opens = [RAID - 120, RAID - 230, RAID - 330, RAID - 410].sort(() => R() - 0.5);
      for (let q = 0; q < 4; q++) { let hx = (q % 2 ? 64 : 24) + ((R() * 10) | 0) - 5, hy = (q < 2 ? 24 : 64) + ((R() * 10) | 0) - 5; for (let k = 0; k < 30; k++) { const t = A(hx, hy); if (t !== WA && t !== BR && t !== SA && t !== WL && t !== FL && t !== AS) break; hx += q % 2 ? 1 : -1; } clearR(hx, hy, 2, DI); HAT.push({ i: q, tx: hx, ty: hy, x: hx * T + 8, y: hy * T + 8, at: Math.min(opens[q], RAID - 60) - ((R() * 40) | 0), open: false }); }
      SPAWN = []; for (let k = 0; k < 12; k++) { const side = k % 4, u = 10 + ((R() * (MW - 20)) | 0); let x = side === 0 ? 5 : side === 1 ? MW - 6 : u, y = side === 2 ? 5 : side === 3 ? MH - 6 : u; for (let j = 0; j < 20 && (A(x, y) === WA || A(x, y) === BR || A(x, y) === SA); j++) { if (side < 2) y += 2; else x += 2; } clearR(x, y, 1, GR); SPAWN.push([x, y]); }
      MSPN = MSPN.filter(m => m.t === 'wd');
      MSPN.push({ t: 'wd', x: rx - 1, y: ry - 1 }, { t: 'wd', x: rx + 3, y: ry + 3 });
      for (let k = 0; k < 5; k++) { const b = BLD[(R() * BLD.length) | 0], s = b ? [b.x + ((R() * b.w) | 0), b.y + b.h + 1] : spot(() => true); for (let j = 0; j < 3; j++) MSPN.push({ t: 'sc', x: s[0] + j - 1, y: s[1] + (j % 2) }); }
      for (let k = 0; k < 6; k++) { const s = spot(() => true); if (s) MSPN.push({ t: 'gn', x: s[0], y: s[1] }); }
      { const s = spot((x, y) => far(x, y) && SPAWN.every(p => Math.abs(p[0] - x) + Math.abs(p[1] - y) > 16)); if (s) { clearR(s[0], s[1], 2, GR); MSPN.push({ t: 'st', x: s[0], y: s[1] }); } }
      // connectivity: everything important must be reachable from the crossroads
      const seen = new Uint8Array(MW * MH), q = [ry * MW + rx]; seen[q[0]] = 1;
      const flood = () => { while (q.length) { const c = q.pop(), x = c % MW, y = (c / MW) | 0; for (let k = 0; k < 4; k++) { const nx = x + DX[k], ny = y + DY[k], ni = ny * MW + nx; if (nx < 0 || ny < 0 || nx >= MW || ny >= MH || seen[ni] || SM[M[ni]]) continue; seen[ni] = 1; q.push(ni); } } };
      flood();
      const reach = (x, y) => { if (seen[y * MW + x]) return; let cx = x, cy = y; while (!seen[cy * MW + cx]) { const t = A(cx, cy); if (SM[t]) S(cx, cy, t === WA ? BR : t === WL ? RU : DI); seen[cy * MW + cx] = 1; q.push(cy * MW + cx); if (cx !== rx) cx += cx < rx ? 1 : -1; else if (cy !== ry) cy += cy < ry ? 1 : -1; else break; } flood(); };
      HAT.forEach(h => reach(h.tx, h.ty)); SPAWN.forEach(s => reach(s[0], s[1])); CONT.forEach(c => reach(c.x, c.y)); MSPN.forEach(m => { if (m.t !== 'gn' && !SM[A(m.x, m.y)]) reach(m.x, m.y); });
      MSPN = MSPN.filter(m => m.t === 'gn' || !SM[A(m.x, m.y)]);
      MAP = M; MINI = null; HAT.forEach(h => h.open = false);
    }
    function mini() {
      if (MINI) return MINI; const [o, c] = cv(MW, MH), id = c.createImageData(MW, MH), COLS = { [GR]: [120, 200, 80], [TA]: [63, 154, 56], [DI]: [216, 176, 112], [AS]: [124, 124, 136], [SA]: [240, 220, 152], [WA]: [60, 132, 232], [TR]: [31, 90, 40], [BU]: [50, 130, 50], [RO]: [150, 150, 160], [WL]: [184, 104, 72], [FL]: [200, 152, 90], [FE]: [240, 232, 208], [BR]: [168, 112, 56], [RU]: [176, 132, 80], [FW]: [130, 205, 90] };
      for (let i = 0; i < MW * MH; i++) { const k = COLS[MAP[i]] || [0, 0, 0]; id.data[i * 4] = k[0]; id.data[i * 4 + 1] = k[1]; id.data[i * 4 + 2] = k[2]; id.data[i * 4 + 3] = 255; } c.putImageData(id, 0, 0); MINI = o; return o;
    }
    /* ---------- raid state ---------- */
    let RR = [], MACH = [], BUL = [], FX = [], FEED = [], DN = [], BAGS = [], evq = [], me = null, net = null, tLeft = RAID, mode = 0, seed = 1, nextId = 5000, sweep = false, overT = 0, overSent = false, result = null, resT = 0, mpOver = null, kit = null, camX = 0, camY = 0, msg = [], hurtFlash = 0, shakeT = 0;
    const PV = new Int32Array(MW * MH), Q = new Int32Array(MW * MH);
    const tileOf = v => Math.max(0, Math.min(MW - 1, Math.floor(v / T)));
    const solidAt = (px, py) => { const tx = Math.floor(px / T), ty = Math.floor(py / T); if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return true; return SM[MAP[ty * MW + tx]] === 1; };
    const tallAt = e => MAP[tileOf(e.y) * MW + tileOf(e.x)] === TA;
    function moveE(e, dx, dy, r) {
      if (dx) { const nx = e.x + dx, sx = nx + (dx > 0 ? r : -r); if (!solidAt(sx, e.y - r * 0.6) && !solidAt(sx, e.y + r * 0.6)) e.x = nx; }
      if (dy) { const ny = e.y + dy, sy = ny + (dy > 0 ? r : -r); if (!solidAt(e.x - r * 0.6, sy) && !solidAt(e.x + r * 0.6, sy)) e.y = ny; }
    }
    function los(x0, y0, x1, y1) { const dx = x1 - x0, dy = y1 - y0, n = Math.ceil(Math.hypot(dx, dy) / 5); for (let i = 1; i < n; i++) { const tx = Math.floor((x0 + dx * i / n) / T), ty = Math.floor((y0 + dy * i / n) / T); if (tx < 0 || ty < 0 || tx >= MW || ty >= MH || SB[MAP[ty * MW + tx]]) return false; } return true; }
    function bfs(sx, sy, tx, ty, lim) {
      if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return null; const s = sy * MW + sx, g = ty * MW + tx; if (SM[MAP[g]]) return null;
      PV.fill(-1); PV[s] = s; let h = 0, t = 0, n = 0; Q[t++] = s;
      while (h < t) { const c = Q[h++]; if (c === g) break; if (++n > lim) return null; const cx = c % MW, cy = (c / MW) | 0;
        for (let k = 0; k < 8; k++) { const nx = cx + DX[k], ny = cy + DY[k]; if (nx < 0 || ny < 0 || nx >= MW || ny >= MH) continue; const ni = ny * MW + nx; if (PV[ni] >= 0 || SM[MAP[ni]]) continue; if (k > 3 && (SM[MAP[cy * MW + nx]] || SM[MAP[ny * MW + cx]])) continue; PV[ni] = c; Q[t++] = ni; } }
      if (PV[g] < 0) return null; const out = []; let c = g; while (c !== s) { out.push(c); c = PV[c]; } return out.reverse();
    }
    function setPath(e, tx, ty, lim) { e.path = bfs(tileOf(e.x), tileOf(e.y), tx, ty, lim || 5000); e.pi = 0; e.pT = 0; }
    function followPath(e, sp, dt, r) {
      if (!e.path || e.pi >= e.path.length) return false; const ti = e.path[e.pi], tx = (ti % MW) * T + 8, ty = ((ti / MW) | 0) * T + 8, dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy);
      if (d < 3) { e.pi++; return true; } const vx = dx / d * sp * dt, vy = dy / d * sp * dt; moveE(e, vx, vy, r); e.a = Math.atan2(dy, dx); e.mvA = e.a; return true;
    }
    const faceOf = a => { const c = Math.cos(a), s = Math.sin(a); return Math.abs(c) > Math.abs(s) ? (c < 0 ? 2 : 3) : (s < 0 ? 1 : 0); };
    const d2 = (a, b) => (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y);
    const isHost = () => !net || net.host;
    const rById = id => RR.find(r => r.id === id);
    const inWorld = r => r && r.alive && !r.out;
    function say(s) { msg.push({ s, t: 0 }); if (msg.length > 3) msg.shift(); }
    function feed(s) { FEED.push({ s, t: 0 }); if (FEED.length > 4) FEED.shift(); }
    /* cosmetic effects (every phone) */
    function fxOnly(e) {
      const k = e[0];
      if (k === 'x') { FX.push({ k: 'boom', x: e[1], y: e[2], r: e[3], t: 0 }); for (let i = 0; i < 14; i++) { const a = Math.random() * TAU, v = 30 + Math.random() * 90; FX.push({ k: 'p', x: e[1], y: e[2], vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 0.4 + Math.random() * 0.4, c: pick(['#ffd060', '#ff8030', '#fff4c0', '#606068']) }); } if (me && Math.hypot(e[1] - me.x, e[2] - me.y) < 160) { shakeT = Math.max(shakeT, 0.3); sfx(90, 0.3, 0.07, 'sawtooth'); } }
      else if (k === 'dn') DN.push({ x: e[1], y: e[2], s: String(e[3]), c: e[4] ? '#ffe060' : '#ffffff', t: 0 });
      else if (k === 'kf') feed(e[1]);
      else if (k === 'sp') { for (let i = 0; i < 3; i++) FX.push({ k: 'p', x: e[1], y: e[2], vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 60, t: 0, life: 0.2, c: '#fff0b0' }); }
      else if (k === 'md') { FX.push({ k: 'boom', x: e[2], y: e[3], r: 10, t: 0 }); for (let i = 0; i < 10; i++) { const a = Math.random() * TAU, v = 20 + Math.random() * 70; FX.push({ k: 'p', x: e[2], y: e[3], vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 0.5, c: pick(['#8890a0', '#5a6070', '#ffb040']) }); } if (me && Math.hypot(e[2] - me.x, e[3] - me.y) < 160) sfx(140, 0.2, 0.05, 'square'); }
    }
    function ev(e) { fxOnly(e); if (net && net.host) evq.push(e); }
    function mkR(id, name, pid, bot, team, sx, sy, P, gun) {
      return { id, name, pid, bot, human: !bot, team, x: sx * T + 8, y: sy * T + 8, a: 0, mvA: 0, face: 0, mv: 0, anim: 0, hp: 100, sh: 0, alive: true, out: false, gun, mag: GUNS[gun].mag, ammo: 999, band: 1, cells: 0, inv: [], cd: 0, rl: 0, med: 0, medK: '', srch: null, ex: null, path: null, pi: 0, pT: 0, think: Math.random(), foe: null, nx: null, ny: null, hurtT: 0, hitAgo: 9, P, skill: 0.05 + Math.random() * 0.08, strafe: 1, stT: 0, goal: null, goalT: 0, lootN: 0, lx: 0, ly: 0, stuck: 0, shots: 0, exT: 0 };
    }
    function startRaid(sd, md, humans, myPid) {
      seed = sd | 0; mode = md ? 1 : 0; gen(seed); const R = mulberry(seed ^ 0x5bd1e995), sp = SPAWN.slice();
      for (let i = sp.length - 1; i > 0; i--) { const j = (R() * (i + 1)) | 0; const t = sp[i]; sp[i] = sp[j]; sp[j] = t; }
      RR = []; let id = 1, si = 0;
      humans.forEach(([pid, nm], i) => { const s = mode === 0 ? sp[0] : sp[si++]; const r = mkR(id++, nm, pid, false, mode === 0 ? 0 : i + 1, s[0], s[1], HPAL[i % HPAL.length], 'pea'); r.x += (i % 3 - 1) * 12; r.y += (Math.floor(i / 3)) * 12; if (solidAt(r.x, r.y)) { r.x = s[0] * T + 8; r.y = s[1] * T + 8; } RR.push(r); });
      if (mode === 0) si = 1;
      const used = sp.slice(0, si), rest = sp.slice(si).sort((p, q) => Math.min(...used.map(u => Math.abs(u[0] - q[0]) + Math.abs(u[1] - q[1]))) - Math.min(...used.map(u => Math.abs(u[0] - p[0]) + Math.abs(u[1] - p[1]))));
      for (let k = 0; k < NBOT; k++) { const s = rest[k % rest.length], g = GORD[(R() * GORD.length) | 0], r = mkR(id++, BOTN[(seed + k * 5) % BOTN.length], null, true, 10 + k, s[0], s[1], BPAL[k % BPAL.length], g); r.band = 1 + ((R() * 2) | 0); r.skill = 0.07 + R() * 0.1; r.calm = 25 + R() * 15; RR.push(r); }
      MACH = MSPN.map((m, i) => ({ id: i + 1, type: m.t, x: m.x * T + 8, y: m.y * T + 8, hx: m.x * T + 8, hy: m.y * T + 8, a: R() * TAU, hp: MD[m.t].hp, max: MD[m.t].hp, cd: 1 + R() * 2, think: R(), tgt: null, alert: null, path: null, pi: 0, pT: 0, anim: R() * 4, burst: 0, wT: 0, nx: null, ny: null, hurtT: 0 }));
      me = RR.find(r => r.pid === myPid) || null;
      if (me) { kit = { gun: SV.guns[SV.gun] ? SV.gun : 'pea', band: Math.min(SV.band, 4), cells: Math.min(SV.cells, 3), ammo: Math.min(SV.ammo, 240) }; if (kit.gun === 'pea' && kit.ammo < 60) kit.ammo = 60; SV.band -= kit.band; SV.cells -= kit.cells; SV.ammo = Math.max(0, SV.ammo - kit.ammo); SV.raids++; save();
        me.gun = kit.gun; me.mag = GUNS[me.gun].mag; me.ammo = kit.ammo; me.band = kit.band; me.cells = kit.cells; me.sh = kit.cells ? 20 : 0; camX = me.x; camY = me.y; }
      tLeft = RAID; BUL = []; FX = []; FEED = []; DN = []; BAGS = []; evq = []; msg = []; sweep = false; overT = 0; overSent = false; result = null; resT = 0; mpOver = null; nextId = 5000;
      G.scr = 'raid'; G.ui = null; say(mode === 0 && humans.length > 1 ? 'SQUAD DEPLOYED. FIND LOOT, THEN A HATCH.' : 'DEPLOYED. FIND LOOT, THEN A HATCH.');
    }
    /* ---------- host-side world ---------- */
    function hostShot(r, A) {
      const g = GUNS[r.gun] || GUNS.pea;
      for (const a of A) { const ca = Math.cos(a), sa = Math.sin(a), x = r.x + ca * 7, y = r.y - 5 + sa * 7; BUL.push({ x, y, vx: ca * g.sp, vy: sa * g.sp, life: g.rng / g.sp, dmg: g.dmg, team: r.team, own: r.id, k: 'r' }); if (net && net.host) evq.push(['b', Math.round(x), Math.round(y), Math.round(a * 1000) / 1000, g.sp, Math.round(g.rng / g.sp * 100) / 100, 'r', r.id]); }
      for (const m of MACH) if (d2(m, r) < 170 * 170) m.alert = r;
      if (me && r !== me && Math.hypot(r.x - me.x, r.y - me.y) < 200) sfx(g.f * 0.8, 0.03, 0.02 * (1 - Math.hypot(r.x - me.x, r.y - me.y) / 220), 'square');
    }
    function mShot(m, a, sp, dmg, k, life) { const ca = Math.cos(a), sa = Math.sin(a), x = m.x + ca * 8, y = m.y - 4 + sa * 8; BUL.push({ x, y, vx: ca * sp, vy: sa * sp, life: life || 1.4, dmg, team: -1, own: -m.id, k }); if (net && net.host) evq.push(['b', Math.round(x), Math.round(y), Math.round(a * 1000) / 1000, sp, Math.round((life || 1.4) * 100) / 100, k, -m.id]); }
    function mkBag(x, y, items) { if (!items.length) return; const id = nextId++; BAGS.push({ id, x: Math.round(x), y: Math.round(y), items }); if (net && net.host) evq.push(['bg', id, Math.round(x), Math.round(y)]); }
    function hurtR(r, dmg, src) {
      if (!inWorld(r)) return; if (src && src.team !== undefined && src.team === r.team && src !== r && src.id > 0 && !src.type) return;
      let ab = 0; if (r.sh > 0) { ab = Math.min(r.sh, dmg * 0.65); r.sh -= ab; } r.hp -= dmg - ab; r.hurtT = 0.15; r.hitAgo = 0;
      ev(['dn', Math.round(r.x), Math.round(r.y - 14), Math.max(1, Math.round(dmg)), 0]);
      if (r.bot) { if (src && src !== r && (src.type || inWorld(src))) { r.foe = src; r.calm = 0; } r.srch = null; r.ex = null; }
      if (r.hp <= 0) killR(r, src);
    }
    function killR(r, src) {
      r.alive = false; r.hp = 0; r.srch = null; r.ex = null; const by = src ? (src.type ? MD[src.type].n : src.name) : 'THE SWEEP';
      ev(['kf', by + ' > ' + r.name]);
      if (r.bot) { const it = r.inv.slice(); if (r.gun !== 'pea') it.push(100 + GORD.indexOf(r.gun)); if (Math.random() < 0.6) it.push(202); if (r.band) it.push(200); mkBag(r.x, r.y, it); }
      else if (r === me) localDied(by);
      else if (r.pid && net && net.host) NET.to(r.pid, { k: 'dead', n: net.n, by });
    }
    function hurtM(m, dmg, src) {
      if (m.hp <= 0) return; m.hp -= dmg; m.hurtT = 0.12; if (src && src.alive) { m.alert = src; if (!m.tgt) m.tgt = src; }
      ev(['dn', Math.round(m.x), Math.round(m.y - 14), Math.round(dmg), 1]);
      if (m.hp <= 0) { const D = MD[m.type]; MACH = MACH.filter(q => q !== m); ev(['md', m.id, Math.round(m.x), Math.round(m.y), m.type]); if (m.type === 'st') ev(['x', Math.round(m.x), Math.round(m.y), 30]);
        const it = []; if (m.type === 'st') it.push(7, 6, 6, 4); else for (let k = 0; k < D.nd; k++) it.push(roll(D.drop)); mkBag(m.x, m.y, it); if (src && src.name) ev(['kf', src.name + ' > ' + D.n]); }
    }
    function boom(x, y, R, dmg, src) { ev(['x', Math.round(x), Math.round(y), R]); for (const r of RR) { if (!inWorld(r)) continue; const d = Math.hypot(r.x - x, r.y - 5 - y); if (d < R) hurtR(r, dmg * (1 - d / R * 0.6), src); } }
    function hostSearch(r, id, free, bag) {
      free = Math.max(0, Math.min(14, free | 0));
      if (bag) { const b = BAGS.find(q => q.id === id); if (!b || Math.hypot(b.x - r.x, b.y - r.y) > 40) return []; const give = []; for (let i = 0; i < b.items.length && give.length < free + 6;) { const c = b.items[i]; if (c >= 200 || give.filter(q => q < 200).length < free) { give.push(c); b.items.splice(i, 1); } else i++; } if (!b.items.length) { BAGS = BAGS.filter(q => q !== b); if (net && net.host) evq.push(['br', id]); } return give; }
      const c = CONT[id]; if (!c || c.open || Math.hypot(c.x * T + 8 - r.x, c.y * T + 8 - r.y) > 40) return [];
      if (!c.items) { c.items = []; const n = c.type === 'crate' ? 1 + (Math.random() < 0.55 ? 1 : 0) : 2 + (Math.random() < 0.5 ? 1 : 0); for (let k = 0; k < n; k++) c.items.push(roll(LT[c.type])); }
      const give = []; for (let i = 0; i < c.items.length;) { const it = c.items[i]; if (it >= 200 || give.filter(q => q < 200).length < free) { give.push(it); c.items.splice(i, 1); } else i++; }
      if (!c.items.length) { c.open = true; if (net && net.host) evq.push(['co', id]); }
      return give;
    }
    function medDone(r, k) { if (!inWorld(r)) return; if (k === 'c') r.sh = Math.min(60, r.sh + 40); else r.hp = Math.min(100, r.hp + 40); }
    function nearestFoe(src, range, fromM) {
      let best = null, bd = range * range;
      for (const r of RR) { if (!inWorld(r) || r === src || (!fromM && r.team === src.team) || (src.calm > 0 && r.human)) continue; let rr = range; if (tallAt(r) && !(r.mv && r.cd > -0.3)) rr *= 0.55; const dd = d2(r, src); if (dd < bd && dd < rr * rr && los(src.x, src.y - 4, r.x, r.y - 5)) { bd = dd; best = r; } }
      if (!fromM) for (const m of MACH) { const dd = d2(m, src); if (dd < bd * 0.8 && dd < range * range * 0.7 && los(src.x, src.y - 4, m.x, m.y - 4)) { bd = dd; best = m; } }
      return best;
    }
    function machAI(m, dt) {
      const D = MD[m.type]; m.cd -= dt; m.anim += dt; m.hurtT = Math.max(0, m.hurtT - dt); m.think -= dt;
      if (m.think <= 0) { m.think = 0.35 + Math.random() * 0.2; const f = nearestFoe(m, D.agg, true); if (f) m.tgt = f; else if (m.tgt && (!inWorld(m.tgt) || d2(m, m.tgt) > (D.agg * 1.7) ** 2)) m.tgt = null; if (!m.tgt && m.alert && inWorld(m.alert) && d2(m, m.alert) < (D.agg * 1.6) ** 2) m.tgt = m.alert; m.alert = null; }
      const t = inWorld(m.tgt) ? m.tgt : null, dist = t ? Math.hypot(t.x - m.x, t.y - m.y) : 0, ang = t ? Math.atan2(t.y - 5 - m.y, t.x - m.x) : 0;
      if (m.type === 'sc') {
        if (t) { if (dist > 10) { m.pT -= dt; if (los(m.x, m.y, t.x, t.y) && dist < 70) { moveE(m, Math.cos(ang) * D.sp * dt, Math.sin(ang) * D.sp * dt, 5); m.a = ang; } else { if (m.pT <= 0 || !m.path) { m.pT = 0.8; setPath(m, tileOf(t.x), tileOf(t.y), 1500); } followPath(m, D.sp, dt, 5); } } else if (m.cd <= 0) { m.cd = 0.7; hurtR(t, 12, m); sfx(300, 0.05, 0.03, 'square'); } }
        else { m.wT -= dt; if (m.wT <= 0) { m.wT = 2 + Math.random() * 3; m.wa = Math.random() * TAU; m.wv = Math.random() < 0.4 ? 0 : 18; } if (Math.hypot(m.x - m.hx, m.y - m.hy) > 60) m.wa = Math.atan2(m.hy - m.y, m.hx - m.x); moveE(m, Math.cos(m.wa) * m.wv * dt, Math.sin(m.wa) * m.wv * dt, 5); m.a = m.wa; }
      } else if (m.type === 'gn') {
        let vx = 0, vy = 0;
        if (t) { const want = 62, k = dist > want + 10 ? 1 : dist < want - 10 ? -1 : 0; vx = Math.cos(ang) * k + Math.cos(ang + Math.PI / 2) * 0.7; vy = Math.sin(ang) * k + Math.sin(ang + Math.PI / 2) * 0.7; m.a = ang; if (m.cd <= 0 && dist < 120 && los(m.x, m.y - 4, t.x, t.y - 5)) { m.cd = 1.15 + Math.random() * 0.4; mShot(m, ang + (Math.random() - 0.5) * 0.12, 130, 8, 'p', 1.1); } }
        else { m.wT -= dt; if (m.wT <= 0) { m.wT = 3; m.wa = Math.atan2(m.hy - m.y, m.hx - m.x) + (Math.random() - 0.5) * 2; } vx = Math.cos(m.wa) * 0.5; vy = Math.sin(m.wa) * 0.5; }
        m.x = clamp(m.x + vx * D.sp * dt, 40, MW * T - 40); m.y = clamp(m.y + vy * D.sp * dt, 40, MH * T - 40);
      } else if (m.type === 'wd') {
        if (t && dist < D.agg && los(m.x, m.y - 4, t.x, t.y - 5)) { const da = QG.ad(ang, m.a); m.a += clamp(da, -3 * dt, 3 * dt); if (Math.abs(da) < 0.15 && m.cd <= 0 && !m.burst) { m.burst = 3; m.bT = 0; m.cd = 1.7; } }
        else m.a += 0.9 * dt;
        if (m.burst) { m.bT -= dt; if (m.bT <= 0) { m.bT = 0.12; m.burst--; mShot(m, m.a + (Math.random() - 0.5) * 0.08, 220, 9, 'w', 0.62); } }
      } else if (m.type === 'st') {
        if (t) { if (dist > 26) { m.pT -= dt; if (m.pT <= 0 || !m.path) { m.pT = 1.2; setPath(m, tileOf(t.x), tileOf(t.y), 2500); } followPath(m, D.sp, dt, 9); } m.a = ang;
          if (m.cd <= 0) { if (dist < 34) { m.cd = 2.4; boom(m.x, m.y, 40, 26, m); } else if (dist < 150) { m.cd = 3.2; for (let k = -1; k <= 1; k++) mShot(m, ang + k * 0.25, 95, 24, 'm', Math.min(1.6, dist / 95 + 0.2)); } } }
        else { m.wT -= dt; if (m.wT <= 0) { m.wT = 4; m.wa = Math.random() * TAU; } if (Math.hypot(m.x - m.hx, m.y - m.hy) > 80) m.wa = Math.atan2(m.hy - m.y, m.hx - m.x); moveE(m, Math.cos(m.wa) * 10 * dt, Math.sin(m.wa) * 10 * dt, 9); m.a = m.wa; }
      }
    }
    function pickGoal(r) {
      r.goalT = 8 + Math.random() * 6;
      if (tLeft < 150 || r.inv.length >= 7 || r.lootN >= 5) { const hs = HAT.slice().sort((a, b) => (b.open - a.open) || (d2(a, r) - d2(b, r))); const h = hs[0]; r.goal = { k: 'hatch', h }; setPath(r, h.tx, h.ty); return; }
      let best = null, bd = 1e12; for (const c of CONT) { if (c.open || c.claim && c.claim !== r.id) continue; const dd = (c.x * T + 8 - r.x) ** 2 + (c.y * T + 8 - r.y) ** 2 + Math.random() * 6000; if (dd < bd && dd < (34 * T) ** 2) { bd = dd; best = c; } }
      if (best) { best.claim = r.id; r.goal = { k: 'loot', c: best }; setPath(r, best.x, best.y); if (!r.path) { r.goal = null; best.claim = 0; } return; }
      const tx = 8 + ((Math.random() * (MW - 16)) | 0), ty = 8 + ((Math.random() * (MH - 16)) | 0); r.goal = { k: 'roam' }; setPath(r, tx, ty);
    }
    function botAI(r, dt) {
      const g = GUNS[r.gun]; r.cd -= dt; r.hitAgo += dt; if (r.calm > 0) r.calm -= dt; r.hurtT = Math.max(0, r.hurtT - dt); r.mv = 0;
      if (r.rl > 0) { r.rl -= dt; if (r.rl <= 0) r.mag = g.mag; }
      if (r.med > 0) { r.med -= dt; if (r.med <= 0) medDone(r, 'b'); return; }
      r.think -= dt; if (r.think <= 0) { r.think = 0.3; const f = nearestFoe(r, 100, false); if (f && f !== r.foe) r.cd = Math.max(r.cd, 0.45 + Math.random() * 0.45); if (f) r.foe = f; else if (r.foe && (!(r.foe.type ? r.foe.hp > 0 : inWorld(r.foe)) || d2(r, r.foe) > 200 * 200)) r.foe = null; }
      const f = r.foe && (r.foe.type ? r.foe.hp > 0 && MACH.includes(r.foe) : inWorld(r.foe)) ? r.foe : null;
      if (r.hp < 40 && r.band > 0 && (!f || r.hitAgo > 2.5)) { r.band--; r.med = 1.8; return; }
      if (r.ex) { const h = r.ex.h; if (Math.hypot(h.x - r.x, h.y - r.y) > 26) r.ex = null; else { r.ex.t -= dt; r.exT = r.ex.t; if (r.ex.t <= 0) { r.out = true; ev(['kf', r.name + ' EXTRACTED']); } return; } }
      if (f) {
        const dist = Math.hypot(f.x - r.x, f.y - r.y), a = Math.atan2(f.y - 5 - (r.y - 5), f.x - r.x), see = los(r.x, r.y - 5, f.x, f.y - 5); r.a = a; r.face = faceOf(a);
        if (r.mag <= 0 && r.rl <= 0) r.rl = g.rl;
        if (see && r.cd <= 0 && r.mag > 0 && r.rl <= 0 && dist < g.rng * 0.95) { r.cd = 1 / g.rof * (1.15 + Math.random() * 0.6); r.mag--; const A = []; for (let p = 0; p < g.pel; p++) A.push(a + (Math.random() - 0.5) * 2 * (g.spr + r.skill)); hostShot(r, A); }
        r.stT -= dt; if (r.stT <= 0) { r.stT = 0.7 + Math.random() * 1.3; r.strafe = Math.random() < 0.5 ? -1 : 1; }
        if (!see || dist > g.rng * 0.9) { r.pT -= dt; if (r.pT <= 0 || !r.path) { r.pT = 1; setPath(r, tileOf(f.x), tileOf(f.y), 2500); } if (followPath(r, SPD * 0.9, dt, 5)) r.mv = 1; }
        else { const want = g.rng * 0.6, k = dist > want + 14 ? 1 : dist < want - 14 ? -1 : 0, vx = Math.cos(a) * k + Math.cos(a + Math.PI / 2) * r.strafe * 0.8, vy = Math.sin(a) * k + Math.sin(a + Math.PI / 2) * r.strafe * 0.8, L = Math.hypot(vx, vy) || 1; moveE(r, vx / L * SPD * 0.8 * dt, vy / L * SPD * 0.8 * dt, 5); r.mv = 1; }
        r.anim += dt * r.mv; return;
      }
      if (r.srch) { r.srch.t -= dt; if (r.srch.t <= 0) { const got = hostSearch(r, r.srch.id, 10 - r.inv.length, false); got.forEach(c => { if (c === 200) r.band++; else if (c < 200) r.inv.push(c); }); r.lootN++; r.srch = null; r.goal = null; } return; }
      r.goalT -= dt; if (!r.goal || r.goalT <= 0 || (r.goal.k === 'loot' && r.goal.c.open)) pickGoal(r);
      const G0 = r.goal;
      if (G0 && G0.k === 'loot' && Math.hypot(G0.c.x * T + 8 - r.x, G0.c.y * T + 8 - r.y) < 15) { r.srch = { id: G0.c.id, t: G0.c.type === 'crate' ? 1.2 : 1.8 }; return; }
      if (G0 && G0.k === 'hatch' && Math.hypot(G0.h.x - r.x, G0.h.y - r.y) < 18) { if (G0.h.open) r.ex = { h: G0.h, t: EXT }; return; }
      if (followPath(r, SPD * 0.85, dt, 5)) { r.mv = 1; r.face = faceOf(r.a); } else if (G0) r.goal = null;
      r.pT += dt; if (r.pT > 1.2) { r.pT = 0; if (Math.hypot(r.x - r.lx, r.y - r.ly) < 3) { r.goal = null; if (G0 && G0.c) G0.c.claim = 0; } r.lx = r.x; r.ly = r.y; }
      r.anim += dt * r.mv;
    }
    function stepBullets(dt, real) {
      for (const b of BUL) {
        b.life -= dt; const ox = b.x, oy = b.y; b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.life <= 0) { if (real && b.k === 'm') boom(b.x, b.y, 24, b.dmg, MACH.find(m => m.id === -b.own) || { type: 'st' }); b.dead = 1; continue; }
        const tx = Math.floor(b.x / T), ty = Math.floor(b.y / T); if (tx < 0 || ty < 0 || tx >= MW || ty >= MH || SB[MAP[ty * MW + tx]]) { if (real && b.k === 'm') boom(ox, oy, 24, b.dmg, { type: 'st' }); else if (real) ev(['sp', Math.round(ox), Math.round(oy)]); else fxOnly(['sp', ox, oy]); b.dead = 1; continue; }
        for (const r of RR) { if (!inWorld(r) || r.id === b.own || (b.team >= 0 && r.team === b.team)) continue; const dx = r.x - b.x, dy = r.y - 6 - b.y; if (dx * dx + dy * dy < 42) { b.dead = 1; if (real) { const src = b.own > 0 ? rById(b.own) : MACH.find(m => m.id === -b.own) || { type: b.k === 'm' ? 'st' : b.k === 'w' ? 'wd' : 'gn' }; if (b.k === 'm') boom(b.x, b.y, 24, b.dmg, src); else hurtR(r, b.dmg, src); } break; } }
        if (b.dead || b.team === -1) continue;
        for (const m of MACH) { const rad = MD[m.type].r + 2, dx = m.x - b.x, dy = m.y - 4 - b.y; if (dx * dx + dy * dy < rad * rad) { b.dead = 1; if (real) hurtM(m, b.dmg, rById(b.own)); break; } }
      }
      BUL = BUL.filter(b => !b.dead);
    }
    function hostTick(dt) {
      for (const r of RR) { if (!inWorld(r)) continue; if (r.bot) botAI(r, dt); else if (r !== me) follow(r, dt); }
      for (const m of MACH.slice()) machAI(m, dt);
      stepBullets(dt, true);
      if (tLeft <= 0 && !sweep) { sweep = true; ev(['kf', 'THE SWEEP HAS BEGUN']); for (const r of RR) if (inWorld(r)) killR(r, null); }
      if (net) {
        const humansIn = RR.filter(r => r.human && inWorld(r)).length;
        if (!humansIn && !overSent) { overT += dt; if (overT > 2.5) { overSent = true; const L = RR.filter(r => r.human).map(r => [r.name, r.out ? 1 : 0]); NET.bcast({ k: 'over', n: net.n, L }); onOver(L); } }
        net.snapT -= dt; if (net.snapT <= 0) { net.snapT = 0.08; NET.bcast({ k: 'S', n: net.n, T: Math.round(tLeft * 10) / 10, R: RR.map(r => [r.id, Math.round(r.x), Math.round(r.y), Math.round(r.a * 100) / 100, Math.round(r.hp), Math.round(r.sh), (r.alive ? 1 : 0) | (r.out ? 2 : 0) | (r.med > 0 ? 4 : 0) | (r.srch ? 8 : 0), GORD.indexOf(r.gun), r.face, r.mv ? 1 : 0, r.ex ? Math.ceil(r.ex.t) : 0]), M: MACH.map(m => [m.id, Math.round(m.x), Math.round(m.y), Math.round(m.a * 100) / 100, Math.round(m.hp)]) }, true); }
        net.evT = (net.evT || 0) - dt; if (net.evT <= 0 && evq.length) { net.evT = 0.1; NET.bcast({ k: 'E', n: net.n, l: evq }); evq = []; }
      }
    }
    function follow(e, dt) { if (e.nx == null) return; const dx = e.nx - e.x, dy = e.ny - e.y; if (dx * dx + dy * dy > 80 * 80) { e.x = e.nx; e.y = e.ny; } else { const f = Math.min(1, dt * 12); e.x += dx * f; e.y += dy * f; } if (e.mv) e.anim = (e.anim || 0) + dt; }
    /* ---------- the local raider ---------- */
    function gotItems(items, what) {
      const names = []; let full = 0;
      for (const c of items || []) { if (!okItem(c)) continue; if (c === 200) { me.band = Math.min(6, me.band + 1); names.push('BANDAGE'); } else if (c === 201) { me.cells = Math.min(4, me.cells + 1); names.push('SHIELD CELL'); } else if (c === 202) { me.ammo += 40; names.push('AMMO'); } else if (me.inv.length < 12) { me.inv.push(c); names.push(iName(c)); } else full++; }
      if (names.length) { say('FOUND ' + names.slice(0, 3).join(', ') + (names.length > 3 ? ' +' + (names.length - 3) : '')); sfx(880, 0.05, 0.04, 'square'); setTimeout(() => sfx(1320, 0.06, 0.03, 'square'), 70); }
      else say(full ? 'YOUR BAG IS FULL.' : (what || 'IT\'S EMPTY.'));
    }
    function finishLocal(ok, why) {
      if (!me || result) return; const val = me.inv.filter(c => c < 100).reduce((a, c) => a + iVal(c), 0), guns = me.inv.filter(c => c >= 100 && c < 200).map(c => GORD[c - 100]);
      if (ok) { SV.cr += val; guns.forEach(g => SV.guns[g] = (SV.guns[g] || 0) + 1); SV.band += me.band; SV.cells += me.cells; SV.ammo += me.ammo + me.mag; SV.ex++; SV.best = Math.max(SV.best, val); JING('win'); }
      else { if (kit && kit.gun !== 'pea') { SV.guns[kit.gun] = (SV.guns[kit.gun] || 1) - 1; if (SV.guns[kit.gun] <= 0) delete SV.guns[kit.gun]; if (!SV.guns[SV.gun]) SV.gun = 'pea'; } JING('over'); }
      save(); result = { ok, why, items: me.inv.slice(), val, lost: ok ? null : kit && kit.gun !== 'pea' ? GUNS[kit.gun].n : null, band: me.band, cells: me.cells }; resT = 0;
    }
    function localDied(by) {
      if (!me || !me.alive && result) return; me.alive = false; me.hp = 0; me.srch = null; me.ex = null; me.med = 0; hurtFlash = 1; shakeT = 0.5; sfx(110, 0.5, 0.08, 'sawtooth');
      const items = me.inv.slice(); if (me.gun !== 'pea') items.push(100 + GORD.indexOf(me.gun)); for (let i = 0; i < me.band; i++) items.push(200); for (let i = 0; i < me.cells; i++) items.push(201); if (me.ammo > 20) items.push(202);
      if (isHost()) mkBag(me.x, me.y, items); else NET.send({ k: 'bag', n: net.n, items, x: Math.round(me.x), y: Math.round(me.y) });
      finishLocal(false, by === 'THE SWEEP' ? 'LOST IN THE SWEEP' : 'DOWNED BY ' + by);
    }
    function nearUse() {
      if (!inWorld(me)) return null; let best = null, bd = 18 * 18;
      for (const b of BAGS) { const dd = (b.x - me.x) ** 2 + (b.y - me.y) ** 2; if (dd < bd) { bd = dd; best = { k: 'bag', id: b.id, x: b.x, y: b.y, n: 'LOOT BAG', dur: 0.8 }; } }
      for (const c of CONT) { if (c.open) continue; const x = c.x * T + 8, y = c.y * T + 8, dd = (x - me.x) ** 2 + (y - me.y) ** 2; if (dd < bd) { bd = dd; best = { k: 'c', id: c.id, x, y, n: c.type.toUpperCase(), dur: c.type === 'crate' ? 1.1 : c.type === 'locker' ? 1.6 : 2.2 }; } }
      for (const h of HAT) { const dd = (h.x - me.x) ** 2 + (h.y - me.y) ** 2; if (dd < 24 * 24) return { k: 'h', h, x: h.x, y: h.y, n: 'HATCH' }; }
      return best;
    }
    function doUse() {
      if (!inWorld(me) || me.srch || me.ex || me.med) return; const u = nearUse(); if (!u) return;
      if (u.k === 'h') { if (!u.h.open) { say('THIS HATCH OPENS IN ' + fmt(Math.max(0, tLeft - u.h.at)) + '.'); return; } me.ex = { h: u.h, t: EXT }; say('LIFT CALLED! HOLD THE HATCH.'); sfx(220, 0.4, 0.05, 'triangle'); return; }
      me.srch = { k: u.k, id: u.id, t: 0, dur: u.dur, x: me.x, y: me.y }; sfx(500, 0.03, 0.02, 'triangle');
    }
    function doMed() {
      if (!inWorld(me) || me.med > 0) return; let k = '';
      if (me.hp < 70 && me.band > 0) k = 'b'; else if (me.sh < 60 && me.cells > 0) k = 'c'; else if (me.hp < 100 && me.band > 0) k = 'b';
      if (!k) { say(me.band || me.cells ? 'YOU DON\'T NEED THAT.' : 'NO BANDAGES OR CELLS.'); return; }
      if (k === 'b') me.band--; else me.cells--; me.med = k === 'b' ? 1.8 : 1.3; me.medK = k; me.srch = null; sfx(400, 0.1, 0.03, 'sine');
    }
    function doReload() { const g = GUNS[me.gun]; if (!inWorld(me) || me.rl > 0 || me.mag >= g.mag || me.ammo <= 0) return; me.rl = g.rl; sfx(300, 0.05, 0.03, 'square'); }
    function localTick(dt) {
      if (!inWorld(me)) return; const g = GUNS[me.gun], I = G.inp;
      me.hurtT = Math.max(0, me.hurtT - dt);
      let mx = I.mx, my = I.my; const ml = Math.hypot(mx, my); if (ml > 1) { mx /= ml; my /= ml; }
      let sp = SPD * (tallAt(me) ? 0.85 : 1) * (me.med > 0 ? 0.45 : 1) * (me.ex ? 0.6 : 1); if (ml > 0.15) { moveE(me, mx * sp * dt, my * sp * dt, 5); me.mv = 1; me.mvA = Math.atan2(my, mx); me.anim += dt * Math.min(1, ml); } else me.mv = 0;
      if (I.aim) { me.a = I.aa; me.face = faceOf(me.a); } else if (me.mv) { me.a = me.mvA; me.face = faceOf(me.a); }
      me.cd -= dt;
      if (me.rl > 0) { me.rl -= dt; if (me.rl <= 0) { const need = g.mag - me.mag, take = Math.min(need, me.ammo); me.mag += take; me.ammo -= take; } }
      if (I.fire && me.med <= 0 && !me.srch && me.rl <= 0 && me.cd <= 0) {
        if (me.mag > 0) {
          me.cd = 1 / g.rof; me.mag--; let a = me.a;
          if (I.assist) { let best = null, bd = 0.3; const cand = RR.filter(r => inWorld(r) && r !== me && r.team !== me.team).concat(MACH); for (const e of cand) { const dd = Math.hypot(e.x - me.x, e.y - me.y); if (dd > g.rng) continue; const da = Math.abs(QG.ad(Math.atan2(e.y - 5 - (me.y - 5), e.x - me.x), a)); if (da < bd) { bd = da; best = e; } } if (best) a = a + QG.ad(Math.atan2(best.y - 5 - (me.y - 5), best.x - me.x), a) * 0.6; }
          const A = []; for (let p = 0; p < g.pel; p++) A.push(Math.round((a + (Math.random() - 0.5) * 2 * g.spr * (me.mv ? 1.35 : 1)) * 1000) / 1000);
          if (isHost()) hostShot(me, A); else { for (const q of A) { const ca = Math.cos(q), sa = Math.sin(q); BUL.push({ x: me.x + ca * 7, y: me.y - 5 + sa * 7, vx: ca * g.sp, vy: sa * g.sp, life: g.rng / g.sp, team: me.team, own: me.id, k: 'r' }); } NET.send({ k: 'f', n: net.n, A, x: Math.round(me.x), y: Math.round(me.y) }); }
          sfx(g.f, 0.04, 0.035, 'square'); if (g.pel > 1) sfx(g.f * 0.5, 0.08, 0.04, 'sawtooth'); shakeT = Math.max(shakeT, 0.06);
          if (me.mag === 0 && me.ammo > 0) me.rl = g.rl;
        } else if (me.ammo > 0) me.rl = g.rl; else if (!G.clickT) { G.clickT = 0.4; sfx(150, 0.03, 0.03, 'square'); say('OUT OF AMMO.'); }
      }
      G.clickT = Math.max(0, (G.clickT || 0) - dt);
      if (me.srch) { const s = me.srch; if (Math.hypot(me.x - s.x, me.y - s.y) > 6) { me.srch = null; say('SEARCH STOPPED.'); } else { s.t += dt; if (s.t >= s.dur) { me.srch = null; const free = 12 - me.inv.length; if (isHost()) gotItems(hostSearch(me, s.id, free, s.k === 'bag')); else NET.send({ k: 'srch', n: net.n, id: s.id, bag: s.k === 'bag' ? 1 : 0, free }); } } }
      if (me.med > 0) { me.med -= dt; if (me.med <= 0) { if (isHost()) medDone(me, me.medK); else NET.send({ k: 'med', n: net.n, t: me.medK }); sfx(700, 0.08, 0.03, 'sine'); } }
      if (me.ex) { const h = me.ex.h; if (Math.hypot(h.x - me.x, h.y - me.y) > 26) { me.ex = null; say('YOU LEFT THE HATCH.'); } else { const was = Math.ceil(me.ex.t); me.ex.t -= dt; me.exT = me.ex.t; if (Math.ceil(me.ex.t) !== was) sfx(600 + was * 40, 0.05, 0.03, 'square'); if (me.ex.t <= 0) { me.out = true; me.ex = null; if (isHost()) ev(['kf', me.name + ' EXTRACTED']); else NET.send({ k: 'out', n: net.n }); finishLocal(true, 'EXTRACTED'); } } }
      if (net && !net.host) { net.sendT -= dt; if (net.sendT <= 0) { net.sendT = 0.05; NET.send({ k: 'p', n: net.n, s: [Math.round(me.x * 10) / 10, Math.round(me.y * 10) / 10, Math.round(me.a * 100) / 100, me.face, me.mv, GORD.indexOf(me.gun)] }, true); } }
    }
    const fmt = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    /* ---------- network ---------- */
    function onOver(L) { if (me && inWorld(me)) { me.alive = false; finishLocal(false, 'LOST IN THE SWEEP'); } mpOver = { L: Array.isArray(L) ? L.slice(0, 8) : [], t: 0 }; }
    function begin(data, myPid) {
      net = { host: myPid === 'h', me: myPid, n: data.n, snapT: 0, sendT: 0, evT: 0 }; window.__mpGame = self;
      const list = (Array.isArray(data.list) ? data.list : []).filter(e => Array.isArray(e)).map(e => [e[0], String(e[1] || 'RAIDER').slice(0, 10)]);
      startRaid(data.seed | 0, data.mode ? 1 : 0, list, myPid); self.state = 'run';
    }
    function stop() { if (me && inWorld(me) && G.scr === 'raid' && !result) finishLocal(false, 'LEFT THE RAID'); net = null; if (window.__mpGame === self) window.__mpGame = null; toHub(); }
    function toHub() { G.scr = 'hub'; G.ui = null; G.bag = false; RR = []; MACH = []; BUL = []; me = null; result = null; mpOver = null; self.state = 'ready'; G.mv = G.am = null; G.inp.fire = false; }
    function hostMsg(from, d) {
      const r = RR.find(q => q.pid === from); if (!r) return; const fin = v => typeof v === 'number' && isFinite(v);
      if (d.k === 'p') { if (!inWorld(r) || !Array.isArray(d.s)) return; const s = d.s; if (!fin(s[0]) || !fin(s[1])) return; r.nx = clamp(s[0], 8, MW * T - 8); r.ny = clamp(s[1], 8, MH * T - 8); if (r.x == null || !isFinite(r.x)) { r.x = r.nx; r.y = r.ny; } r.a = fin(s[2]) ? s[2] : 0; r.face = s[3] & 3; r.mv = s[4] ? 1 : 0; r.gun = GORD[s[5]] || 'pea'; }
      else if (d.k === 'f') { if (!inWorld(r) || !Array.isArray(d.A)) return; const now = G.t; r.fw = (r.fw || []).filter(t => now - t < 1); if (r.fw.length > 14) return; r.fw.push(now); if (fin(d.x) && fin(d.y) && Math.hypot(d.x - r.x, d.y - r.y) < 40) { r.x = d.x; r.y = d.y; } hostShot(r, d.A.slice(0, 8).filter(fin)); }
      else if (d.k === 'srch') NET.to(from, { k: 'got', n: net.n, items: inWorld(r) ? hostSearch(r, d.id | 0, d.free, !!d.bag) : [] });
      else if (d.k === 'med') medDone(r, d.t === 'c' ? 'c' : 'b');
      else if (d.k === 'bag') { if (Array.isArray(d.items)) mkBag(fin(d.x) ? clamp(d.x, 8, MW * T - 8) : r.x, fin(d.y) ? clamp(d.y, 8, MH * T - 8) : r.y, d.items.filter(okItem).slice(0, 24)); }
      else if (d.k === 'out') { if (inWorld(r)) { r.out = true; ev(['kf', r.name + ' EXTRACTED']); } }
    }
    function clientMsg(d) {
      if (d.k === 'S') {
        if (typeof d.T === 'number') tLeft = d.T;
        if (Array.isArray(d.R)) for (const e of d.R) { const r = rById(e[0]); if (!r) continue; const f = e[6] | 0;
          if (r === me) { me.hp = e[4]; me.sh = e[5]; if (!(f & 1) && me.alive && !me.out) localDied('?'); continue; }
          r.nx = e[1]; r.ny = e[2]; r.a = e[3]; r.hp = e[4]; r.sh = e[5]; r.alive = !!(f & 1); r.out = !!(f & 2); r.medF = f & 4; r.srchF = f & 8; r.gun = GORD[e[7]] || 'pea'; r.face = e[8] & 3; r.mv = e[9]; r.exT = e[10]; }
        if (Array.isArray(d.M)) { const ids = new Set(); for (const e of d.M) { ids.add(e[0]); const m = MACH.find(q => q.id === e[0]); if (!m) continue; if (m.hp > e[4]) m.hurtT = 0.12; m.nx = e[1]; m.ny = e[2]; m.a = e[3]; m.hp = e[4]; } MACH = MACH.filter(m => ids.has(m.id)); }
      } else if (d.k === 'E' && Array.isArray(d.l)) d.l.forEach(applyEv);
      else if (d.k === 'got') gotItems(d.items);
      else if (d.k === 'dead') { if (me && me.alive && !me.out) localDied(String(d.by || '?').slice(0, 14)); }
      else if (d.k === 'over') onOver(d.L);
    }
    function applyEv(e) {
      if (!Array.isArray(e)) return; const k = e[0];
      if (k === 'b') { if (me && e[7] === me.id) return; const a = e[3], ow = rById(e[7]); BUL.push({ x: e[1], y: e[2], vx: Math.cos(a) * e[4], vy: Math.sin(a) * e[4], life: e[5], team: e[7] > 0 ? (ow ? ow.team : 99) : -1, own: e[7], k: e[6] }); if (me && Math.hypot(e[1] - me.x, e[2] - me.y) < 200) sfx(e[6] === 'r' ? 520 : 300, 0.03, 0.015, 'square'); }
      else if (k === 'co') { if (CONT[e[1]]) CONT[e[1]].open = true; }
      else if (k === 'bg') BAGS.push({ id: e[1], x: e[2], y: e[3], items: [] });
      else if (k === 'br') BAGS = BAGS.filter(b => b.id !== e[1]);
      else if (k === 'md') { MACH = MACH.filter(m => m.id !== e[1]); fxOnly(e); }
      else fxOnly(e);
    }
    /* ---------- screen, input ---------- */
    const G = { scr: 'hub', ui: null, sel: 0, t: 0, inp: { mx: 0, my: 0, aim: false, aa: 0, fire: false, assist: false }, keys: new Set(), mouse: null, mv: null, am: null, s: 2, bw: 1, bh: 1, buf: null, bc: null, menu: [], clickT: 0, lastMouse: false, cache: new Map(), bag: false, toast: null, hubBg: null, lastHp: 100 };
    let self = null;
    function lay() {
      const S = self, s = Math.max(2, Math.round(Math.min(S.W || 390, S.H || 700) / 200)), bw = Math.ceil((S.W || 390) / s), bh = Math.ceil((S.H || 700) / s);
      G.s = s; G.px = (S.ox || 0) / s; G.py = (S.oy || 0) / s; G.pw = (S.w || 390) / s; G.ph = (S.h || 600) / s;
      if (!G.buf || G.bw !== bw || G.bh !== bh) { G.bw = bw; G.bh = bh; if (G.buf) { G.buf.width = bw; G.buf.height = bh; } G.hubBg = null; }
    }
    function bufc() { if (!G.buf) { const [o, c] = cv(G.bw, G.bh); G.buf = o; G.bc = c; } return G.bc; }
    const twid = s => { let w = 0; for (const ch of String(s).toUpperCase()) w += (ch === ' ' || !KF[ch]) ? 4 : 6; return Math.max(0, w - 1); };
    function tx(b, str, x, y, col, al, sc, sh) {
      sc = sc || 1; str = String(str).toUpperCase(); const key = str + '|' + col + '|' + sc + '|' + (sh || ''); let o = G.cache.get(key);
      if (!o) { if (G.cache.size > 600) G.cache.clear(); const [c0, c] = cv(Math.max(1, twid(str) * sc + (sh ? sc : 0)), 7 * sc + (sh ? sc : 0));
        const dr = (ox, oy, colr) => { c.fillStyle = colr; let cx = 0; for (const ch of str) { const g = KF[ch]; if (ch === ' ' || !g) { cx += 4; continue; } for (let i = 0; i < 35; i++) if (g[i] === '1') c.fillRect(ox + (cx + i % 5) * sc, oy + ((i / 5) | 0) * sc, sc, sc); cx += 6; } };
        if (sh) dr(sc, sc, sh); dr(0, 0, col); o = c0; G.cache.set(key, o); }
      b.drawImage(o, Math.round(al === 'center' ? x - o.width / 2 : al === 'right' ? x - o.width : x), Math.round(y)); return o.width;
    }
    const swid = s => Math.max(0, String(s).length * 4 - 1);
    function ts(b, str, x, y, col, al, sh) {
      str = String(str).toUpperCase(); const key = '~' + str + '|' + col + '|' + (sh || ''); let o = G.cache.get(key);
      if (!o) { if (G.cache.size > 600) G.cache.clear(); const [c0, c] = cv(Math.max(1, swid(str) + (sh ? 1 : 0)), 5 + (sh ? 1 : 0));
        const dr = (ox, oy, colr) => { c.fillStyle = colr; let cx = 0; for (const ch of str) { const g = F3[ch]; if (g) for (let r = 0; r < 5; r++) for (let k = 0; k < 3; k++) if (g[r] & (4 >> k)) c.fillRect(ox + cx + k, oy + r, 1, 1); cx += 4; } };
        if (sh) dr(1, 1, sh); dr(0, 0, col); o = c0; G.cache.set(key, o); }
      b.drawImage(o, Math.round(al === 'center' ? x - o.width / 2 : al === 'right' ? x - o.width : x), Math.round(y)); return o.width;
    }
    function win(b, x, y, w, h, fill) { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); b.fillStyle = '#1d2238'; b.fillRect(x + 1, y, w - 2, h); b.fillRect(x, y + 1, w, h - 2); b.fillStyle = '#8aa0d8'; b.fillRect(x + 1, y + 1, w - 2, h - 2); b.fillStyle = '#1d2238'; b.fillRect(x + 2, y + 2, w - 4, h - 4); b.fillStyle = fill || '#fbf3dc'; b.fillRect(x + 3, y + 3, w - 6, h - 6); }
    function btn(b, r, label, on, fill, fg) { win(b, r.x, r.y, r.w, r.h, on ? '#ffe28a' : fill || '#fbf3dc'); tx(b, label, r.x + r.w / 2, r.y + Math.round(r.h / 2) - 3, fg || '#283048', 'center'); if (r.fn) G.menu.push(r); }
    const inR = (p, r) => p[0] >= r.x && p[0] <= r.x + r.w && p[1] >= r.y && p[1] <= r.y + r.h;
    function toast(s) { G.toast = { s, t: 2.2 }; }
    function ctl() { const ac = { x: G.px + G.pw - 30, y: G.py + G.ph - 36, r: 20 }; return { ac, use: { x: ac.x - 46, y: ac.y + 6, r: 14 }, med: { x: ac.x - 38, y: ac.y - 30, r: 10 }, rld: { x: ac.x - 4, y: ac.y - 44, r: 10 }, bag: { x: G.px + 4, y: G.py + 30, w: 46, h: 13 } }; }
    const inC = (p, c, k) => Math.hypot(p[0] - c.x, p[1] - c.y) < c.r * (k || 1.25);
    function soloRaid() { startRaid((Math.random() * 1e9) | 0, 0, [['solo', 'YOU']], 'solo'); self.state = 'run'; }
    function leaveRaidSolo() { toHub(); }
    function dropItem(i) { const c = me.inv.splice(i, 1)[0]; if (c == null) return; if (isHost()) mkBag(me.x, me.y + 4, [c]); else NET.send({ k: 'bag', n: net.n, items: [c], x: Math.round(me.x), y: Math.round(me.y + 4) }); say('DROPPED ' + iName(c) + '.'); }
    function camTarget() { if (inWorld(me)) return me; return RR.find(r => inWorld(r) && r.human && me && r.team === me.team) || RR.find(r => inWorld(r) && r.human) || RR.find(inWorld) || me; }
    function readInput() {
      const I = G.inp, K = G.keys; let mx = 0, my = 0;
      if (K.has('KeyA') || K.has('ArrowLeft')) mx--; if (K.has('KeyD') || K.has('ArrowRight')) mx++; if (K.has('KeyW') || K.has('ArrowUp')) my--; if (K.has('KeyS') || K.has('ArrowDown')) my++;
      if (G.mv) { const dx = G.mv.x - G.mv.cx, dy = G.mv.y - G.mv.cy, L = Math.hypot(dx, dy); if (L > 2) { mx = dx / Math.max(L, 18); my = dy / Math.max(L, 18); } }
      I.mx = mx; I.my = my; I.assist = false;
      if (G.am) { const c = ctl().ac, dx = G.am.x - c.x, dy = G.am.y - c.y, L = Math.hypot(dx, dy); I.aim = L > 3; if (I.aim) I.aa = Math.atan2(dy, dx); I.fire = L > c.r * 0.5; I.assist = true; }
      else if (G.mouse && inWorld(me)) { I.aim = true; I.aa = Math.atan2(G.mouse[1] - (me.y - 6 - Math.round(camY)), G.mouse[0] - (me.x - Math.round(camX))); I.fire = !!G.mdown; }
      else { I.aim = false; I.fire = false; }
    }
    function tapUI(p) {
      for (let i = G.menu.length - 1; i >= 0; i--) { const r = G.menu[i]; if (inR(p, r)) { sfx(660, 0.03, 0.03, 'square'); r.fn(); return true; } }
      return false;
    }
    function pDown(e) {
      const pp = ptrPos(G.cvs, e), p = [(pp[0] + self.ox) / G.s, (pp[1] + self.oy) / G.s]; G.lastMouse = e.pointerType === 'mouse';
      if (G.scr !== 'raid' || G.bag || (result && resT > 1.2 && !result.closed) || (mpOver && mpOver.t > 0.6)) { tapUI(p); return; }
      if (!inWorld(me)) { tapUI(p); return; }
      const C = ctl();
      if (inR(p, C.bag)) { G.bag = true; return; }
      if (inC(p, C.use)) { doUse(); return; } if (inC(p, C.med)) { doMed(); return; } if (inC(p, C.rld)) { doReload(); return; }
      if (G.lastMouse) { G.mouse = p; if (e.button === 0) G.mdown = true; if (e.button === 2) doUse(); return; }
      if (Math.hypot(p[0] - C.ac.x, p[1] - C.ac.y) < C.ac.r * 1.9 && !G.am) { G.am = { id: e.pointerId, x: p[0], y: p[1] }; return; }
      if (p[0] < G.px + G.pw * 0.62 && !G.mv) G.mv = { id: e.pointerId, cx: p[0], cy: p[1], x: p[0], y: p[1] };
    }
    function pMove(e) {
      const pp = ptrPos(G.cvs, e), p = [(pp[0] + self.ox) / G.s, (pp[1] + self.oy) / G.s];
      if (e.pointerType === 'mouse') { G.mouse = p; G.lastMouse = true; }
      if (G.mv && G.mv.id === e.pointerId) { G.mv.x = p[0]; G.mv.y = p[1]; const dx = p[0] - G.mv.cx, dy = p[1] - G.mv.cy, L = Math.hypot(dx, dy); if (L > 26) { G.mv.cx = p[0] - dx / L * 26; G.mv.cy = p[1] - dy / L * 26; } }
      if (G.am && G.am.id === e.pointerId) { G.am.x = p[0]; G.am.y = p[1]; }
    }
    function pUp(e) { if (G.mv && G.mv.id === e.pointerId) G.mv = null; if (G.am && G.am.id === e.pointerId) G.am = null; if (e.pointerType === 'mouse') G.mdown = false; }
    /* ---------- drawing: world ---------- */
    function drawWorld(b) {
      const atl = atlas(), cx = Math.round(camX), cy = Math.round(camY), bw = G.bw, bh = G.bh, fr = Math.floor(G.t * 2) % 2;
      b.fillStyle = '#1f4f22'; b.fillRect(0, 0, bw, bh);
      const x0 = Math.floor(cx / T), y0 = Math.floor(cy / T), x1 = Math.ceil((cx + bw) / T), y1 = Math.ceil((cy + bh) / T);
      for (let ty = y0; ty <= y1; ty++) for (let tx2 = x0; tx2 <= x1; tx2++) {
        const t = tAt(tx2, ty), sx = tx2 * T - cx, sy = ty * T - cy; let ai = 0;
        if (t === GR) ai = ((tx2 * 73856093 ^ ty * 19349663) >>> 0) % 11 === 0 ? 1 : 0; else if (t === FW) ai = 2; else if (t === TA) ai = 3; else if (t === DI) ai = 4; else if (t === AS) ai = ((tx2 * 7 + ty * 3) % 13 === 0) ? 6 : 5; else if (t === SA) ai = 7; else if (t === WA) ai = 8 + ((fr + tx2 + ty) & 1); else if (t === TR) ai = 10; else if (t === BU) ai = 11; else if (t === RO) ai = 12; else if (t === WL) ai = tAt(tx2, ty + 1) === WL ? 13 : 14; else if (t === FL) ai = 15; else if (t === FE) ai = 16; else if (t === BR) ai = 17; else if (t === RU) ai = 18;
        b.drawImage(atl, ai * 16, 0, 16, 16, sx, sy, 16, 16);
        if (t === WA) { b.fillStyle = '#d8ecff'; const w2 = q => q !== WA && q !== BR; if (w2(tAt(tx2, ty - 1))) b.fillRect(sx, sy, 16, 1); if (w2(tAt(tx2, ty + 1))) b.fillRect(sx, sy + 15, 16, 1); if (w2(tAt(tx2 - 1, ty))) b.fillRect(sx, sy, 1, 16); if (w2(tAt(tx2 + 1, ty))) b.fillRect(sx + 15, sy, 1, 16); }
      }
      const osp = objSprites(), msp = machSprites();
      for (const h of HAT) { const sx = h.x - cx, sy = h.y - cy; if (sx < -20 || sy < -20 || sx > bw + 20 || sy > bh + 20) continue; b.drawImage(osp, h.open ? 136 : 112, 0, 24, 32, sx - 12, sy - 16, 24, 32); if (h.open) { b.globalAlpha = 0.25 + 0.15 * Math.sin(G.t * 5); b.fillStyle = '#80ffc0'; b.fillRect(sx - 6, sy - 40, 12, 32); b.globalAlpha = 1; ts(b, 'OPEN', sx, sy - 24, '#80ffc0', 'center', '#103020'); } else ts(b, fmt(tLeft - h.at), sx, sy - 22, '#ffffff', 'center', '#202030'); }
      for (const c of CONT) { const sx = c.x * T - cx, sy = c.y * T - cy; if (sx < -16 || sy < -16 || sx > bw || sy > bh) continue; const k = c.type === 'crate' ? 0 : c.type === 'locker' ? 2 : 4; b.drawImage(osp, (k + (c.open ? 1 : 0)) * 16, 0, 16, 16, sx, sy, 16, 16); }
      for (const g of BAGS) { const sx = g.x - cx, sy = g.y - cy; if (sx < -16 || sy < -16 || sx > bw + 16 || sy > bh + 16) continue; b.drawImage(osp, 96, 0, 16, 16, sx - 8, sy - 10, 16, 16); if (Math.floor(G.t * 3) % 2) { b.fillStyle = '#fff6a0'; b.fillRect(sx + 3, sy - 10, 1, 1); } }
      const ents = []; for (const r of RR) if (inWorld(r)) ents.push(r); for (const m of MACH) ents.push(m); ents.sort((a, c) => a.y - c.y);
      for (const e of ents) {
        const sx = Math.round(e.x - cx), sy = Math.round(e.y - cy); if (sx < -32 || sy < -32 || sx > bw + 32 || sy > bh + 40) continue;
        if (e.type) {
          const D = MD[e.type], f = Math.floor(e.anim * 8) % 2, flash = e.hurtT > 0 && Math.floor(G.t * 30) % 2;
          b.fillStyle = 'rgba(0,0,0,.28)';
          if (e.type === 'sc') { b.fillRect(sx - 5, sy + 2, 10, 2); b.drawImage(msp, f * 16, 0, 16, 16, sx - 8, sy - 12, 16, 16); b.fillStyle = '#ff3030'; b.fillRect(sx - 1 + Math.round(Math.cos(e.a) * 3), sy - 5 + Math.round(Math.sin(e.a) * 2), 2, 1); }
          else if (e.type === 'gn') { const bob = Math.round(Math.sin(G.t * 4 + e.id) * 1.5); b.fillRect(sx - 4, sy + 2, 8, 2); b.drawImage(msp, 32 + f * 16, 0, 16, 16, sx - 8, sy - 18 + bob, 16, 16); b.fillStyle = '#ff3030'; b.fillRect(sx - 1 + Math.round(Math.cos(e.a) * 2), sy - 11 + bob + Math.round(Math.sin(e.a) * 2), 2, 2); }
          else if (e.type === 'wd') { b.fillRect(sx - 7, sy + 2, 14, 2); b.drawImage(msp, 64, 0, 16, 16, sx - 8, sy - 13, 16, 16); b.fillStyle = '#3a3e48'; b.fillRect(sx - 3, sy - 8, 6, 6); for (let i = 2; i < 8; i++) b.fillRect(Math.round(sx + Math.cos(e.a) * i) - 1, Math.round(sy - 5 + Math.sin(e.a) * i) - 1, 2, 2); b.fillStyle = e.burst ? '#ffe060' : '#ff4040'; b.fillRect(Math.round(sx + Math.cos(e.a) * 8) - 1, Math.round(sy - 5 + Math.sin(e.a) * 8) - 1, 2, 2); }
          else { b.fillStyle = 'rgba(0,0,0,.3)'; b.fillRect(sx - 12, sy + 2, 24, 3); b.drawImage(msp, 96 + f * 32, 0, 32, 32, sx - 16, sy - 28, 32, 32); }
          if (flash) { b.globalAlpha = 0.6; b.fillStyle = '#ffffff'; b.fillRect(sx - D.r, sy - D.r * 2 - 2, D.r * 2, D.r * 2); b.globalAlpha = 1; }
          if (e.hp < e.max) { const w = e.type === 'st' ? 26 : 12; b.fillStyle = '#202030'; b.fillRect(sx - w / 2 - 1, sy - (e.type === 'st' ? 33 : 18), w + 2, 3); b.fillStyle = '#ff5050'; b.fillRect(sx - w / 2, sy - (e.type === 'st' ? 32 : 17), Math.max(1, w * e.hp / e.max), 1); }
        } else {
          const sh = sheet(e.P), f = e.mv ? 1 + (Math.floor(e.anim * 8) % 2) : 0, row = e.face & 3;
          b.fillStyle = 'rgba(0,0,0,.28)'; b.fillRect(sx - 4, sy, 8, 2);
          if (!(e.hurtT > 0 && Math.floor(G.t * 30) % 2)) b.drawImage(sh, f * 16, row * 16, 16, 16, sx - 8, sy - 15, 16, 16);
          b.fillStyle = '#2a2a34'; const ga = e.a; if (row !== 1) for (let i = 4; i < 8; i++) b.fillRect(Math.round(sx + Math.cos(ga) * i), Math.round(sy - 6 + Math.sin(ga) * i), 1, 1);
          if (tallAt(e)) b.drawImage(atlas(), 48, 9, 16, 7, Math.round(e.x - 8 - cx), sy - 6, 16, 7);
          const busy = e === me ? (me.srch ? me.srch.t / me.srch.dur : me.med > 0 ? 1 - me.med / (me.medK === 'b' ? 1.8 : 1.3) : -1) : (e.srchF || e.medF ? (G.t % 1) : -1);
          if (busy >= 0) { b.fillStyle = '#202030'; b.fillRect(sx - 7, sy - 20, 14, 3); b.fillStyle = e.medF || (e === me && me.med > 0) ? '#60e080' : '#ffe060'; b.fillRect(sx - 6, sy - 19, Math.round(12 * busy), 1); }
          if (me && e !== me && e.team === me.team && e.human) ts(b, e.name, sx, sy - 24, '#80ffc0', 'center', '#103020');
          else if (e.hp < 100) { b.fillStyle = '#202030'; b.fillRect(sx - 6, sy - 19, 12, 3); b.fillStyle = '#ff5050'; b.fillRect(sx - 5, sy - 18, Math.max(1, Math.round(10 * e.hp / 100)), 1); if (e.sh > 0) { b.fillStyle = '#60b0ff'; b.fillRect(sx - 5, sy - 19, Math.round(10 * e.sh / 60), 1); } }
          if ((e === me ? me.ex : e.exT > 0)) { const n = e === me ? Math.ceil(me.ex.t) : e.exT; ts(b, String(n), sx, sy - 30, '#80ffc0', 'center', '#103020'); }
        }
      }
      for (const q of BUL) { const sx = Math.round(q.x - cx), sy = Math.round(q.y - cy); if (q.k === 'r') { b.fillStyle = '#b08030'; b.fillRect(sx - Math.round(q.vx / 140), sy - Math.round(q.vy / 140), 1, 1); b.fillStyle = '#fff2a0'; b.fillRect(sx, sy, 2, 1); } else if (q.k === 'p') { b.fillStyle = '#ff9040'; b.fillRect(sx - 1, sy - 1, 3, 3); b.fillStyle = '#fff0c0'; b.fillRect(sx, sy, 1, 1); } else if (q.k === 'w') { b.fillStyle = '#ff5050'; b.fillRect(sx, sy, 2, 2); } else { b.fillStyle = '#d04040'; b.fillRect(sx - 1, sy - 1, 4, 3); b.fillStyle = '#ffd060'; b.fillRect(sx + 1, sy, 1, 1); } }
      for (const f of FX) { const sx = f.x - cx, sy = f.y - cy; if (f.k === 'p') { b.globalAlpha = Math.max(0, 1 - f.t / f.life); b.fillStyle = f.c; b.fillRect(Math.round(sx), Math.round(sy), 2, 2); } else { const k = f.t / 0.45; b.globalAlpha = Math.max(0, 1 - k); b.fillStyle = '#ffd060'; b.beginPath(); b.arc(Math.round(sx), Math.round(sy), Math.max(0, f.r * (0.4 + k * 0.8)), 0, TAU); b.fill(); b.fillStyle = '#fff6d0'; b.beginPath(); b.arc(Math.round(sx), Math.round(sy), Math.max(0, f.r * 0.4 * (1 - k)), 0, TAU); b.fill(); } }
      b.globalAlpha = 1;
      for (const n of DN) { b.globalAlpha = Math.max(0, 1 - n.t / 0.8); ts(b, n.s, n.x - cx, n.y - cy - n.t * 22, n.c, 'center', '#202030'); } b.globalAlpha = 1;
      const k = clamp(1 - tLeft / RAID, 0, 1); b.globalCompositeOperation = 'multiply'; b.fillStyle = 'rgb(255,' + Math.round(255 - 40 * k) + ',' + Math.round(255 - 80 * k) + ')'; b.fillRect(0, 0, bw, bh); b.globalCompositeOperation = 'source-over';
      if (tLeft < 60) { b.globalAlpha = 0.08 + 0.06 * Math.sin(G.t * 4); b.fillStyle = '#ff2020'; b.fillRect(0, 0, bw, bh); b.globalAlpha = 1; }
      if (hurtFlash > 0) { b.globalAlpha = hurtFlash * 0.35; b.fillStyle = '#ff2020'; b.fillRect(0, 0, bw, bh); b.globalAlpha = 1; }
    }
    function drawHUD(b) {
      const px = Math.round(G.px), py = Math.round(G.py), pw = Math.floor(G.pw), ph = Math.floor(G.ph); G.menu = [];
      if (me) {
        b.fillStyle = '#1d2238'; b.fillRect(px + 3, py + 3, 54, 12); b.fillStyle = '#3a2030'; b.fillRect(px + 4, py + 4, 52, 6); b.fillStyle = me.hp > 50 ? '#60d060' : me.hp > 25 ? '#e0c040' : '#e04848'; b.fillRect(px + 4, py + 4, Math.max(0, Math.round(52 * me.hp / 100)), 6); b.fillStyle = 'rgba(255,255,255,.35)'; b.fillRect(px + 4, py + 4, Math.round(52 * me.hp / 100), 1);
        b.fillStyle = '#20304a'; b.fillRect(px + 4, py + 11, 52, 3); b.fillStyle = '#60b0ff'; b.fillRect(px + 4, py + 11, Math.round(52 * me.sh / 60), 3);
        ts(b, Math.max(0, Math.round(me.hp)) + '', px + 59, py + 5, '#ffffff', 'left', '#202030');
      }
      const tcol = tLeft < 60 ? '#ff6060' : '#ffffff'; tx(b, fmt(tLeft), px + 4, py + 18, tcol, 'left', 1, '#202030');
      const nOpen = HAT.filter(h => h.open).length; ts(b, nOpen ? nOpen + ' HATCH' + (nOpen > 1 ? 'ES' : '') + ' OPEN' : 'HATCHES CLOSED', px + 32, py + 19, nOpen ? '#80ffc0' : '#c8c8d8', 'left', '#202030');
      FEED.forEach((f, i) => { b.globalAlpha = Math.max(0, Math.min(1, (6 - f.t))); ts(b, f.s, px + 4, py + 48 + i * 7, '#ffe8a0', 'left', '#202030'); }); b.globalAlpha = 1;
      const mm = 38, mx = px + pw - mm - 4, my = py + 3; win(b, mx - 3, my - 1, mm + 6, mm + 6, '#203020'); b.imageSmoothingEnabled = false; b.drawImage(mini(), mx, my + 2, mm, mm);
      const sc = mm / (MW * T); HAT.forEach(h => { b.fillStyle = h.open ? '#80ffc0' : '#607070'; b.fillRect(Math.round(mx + h.x * sc) - 1, Math.round(my + 2 + h.y * sc) - 1, 3, 3); });
      RR.forEach(r => { if (!inWorld(r) || !me || r === me || r.team !== me.team || !r.human) return; b.fillStyle = '#80e0ff'; b.fillRect(Math.round(mx + r.x * sc), Math.round(my + 2 + r.y * sc), 2, 2); });
      if (inWorld(me) && Math.floor(G.t * 4) % 2) { b.fillStyle = '#ffffff'; b.fillRect(Math.round(mx + me.x * sc) - 1, Math.round(my + 2 + me.y * sc) - 1, 2, 2); }
      const M0 = msg[msg.length - 1]; if (M0 && M0.t < 3.2) { const bw = Math.min(pw - 8, swid(M0.s) + 14), bx = px + (pw - bw) / 2, by = py + ph - (G.lastMouse ? 48 : 100); win(b, bx, by, bw, 13); ts(b, M0.s.slice(0, Math.floor(M0.t * 40)), bx + 7, by + 4, '#283048'); }
      if (!me) { ts(b, 'SPECTATING', px + pw / 2, py + ph - 20, '#ffffff', 'center', '#202030'); return; }
      if (!inWorld(me)) { if (!me.out) tx(b, 'YOU WERE DOWNED', px + pw / 2, py + ph * 0.4, '#ff6060', 'center', 1, '#200808'); else tx(b, 'EXTRACTED', px + pw / 2, py + ph * 0.4, '#80ffc0', 'center', 2, '#082010'); if (result && result.closed) ts(b, 'SPECTATING THE RAID', px + pw / 2, py + ph - 20, '#ffffff', 'center', '#202030'); return; }
      if (me.ex) tx(b, 'LIFT IN ' + Math.ceil(me.ex.t), px + pw / 2, py + ph * 0.3, '#80ffc0', 'center', 2, '#082010');
      const C = ctl(), g = GUNS[me.gun], u = nearUse();
      win(b, C.bag.x, C.bag.y, C.bag.w, C.bag.h, me.inv.length >= 12 ? '#ffd0c0' : '#fbf3dc'); ts(b, 'BAG ' + me.inv.length + '/12', C.bag.x + C.bag.w / 2, C.bag.y + 4, '#283048', 'center');
      const circ = (c, label, on, col) => { b.globalAlpha = on ? 0.95 : 0.55; b.fillStyle = '#1d2238'; b.beginPath(); b.arc(c.x, c.y, c.r + 1, 0, TAU); b.fill(); b.fillStyle = col || '#fbf3dc'; b.beginPath(); b.arc(c.x, c.y, c.r - 1, 0, TAU); b.fill(); b.globalAlpha = 1; ts(b, label, c.x, c.y - 2, '#283048', 'center'); };
      circ(C.use, u ? (u.k === 'h' ? 'LIFT' : 'LOOT') : 'USE', !!u, u ? '#ffe28a' : null);
      circ(C.med, 'MED', me.band + me.cells > 0); ts(b, 'B' + me.band + ' C' + me.cells, C.med.x, C.med.y + C.med.r + 2, '#ffffff', 'center', '#202030');
      circ(C.rld, me.rl > 0 ? '...' : 'RLD', me.mag < g.mag && me.ammo > 0);
      const ammoT = me.rl > 0 ? 'RELOADING' : me.mag + '/' + me.ammo;
      if (!G.lastMouse) {
        const a = C.ac; b.globalAlpha = 0.5; b.strokeStyle = '#fbf3dc'; b.lineWidth = 1; b.beginPath(); b.arc(a.x + 0.5, a.y + 0.5, a.r, 0, TAU); b.stroke(); b.setLineDash([2, 2]); b.beginPath(); b.arc(a.x + 0.5, a.y + 0.5, a.r * 0.5, 0, TAU); b.stroke(); b.setLineDash([]); b.globalAlpha = 1;
        let kx = a.x, ky = a.y; if (G.am) { const dx = G.am.x - a.x, dy = G.am.y - a.y, L = Math.hypot(dx, dy), k2 = Math.min(1, a.r / Math.max(1, L)); kx = a.x + dx * k2; ky = a.y + dy * k2; } b.fillStyle = G.inp.fire ? '#ff8060' : '#fbf3dc'; b.beginPath(); b.arc(kx, ky, 6, 0, TAU); b.fill();
        ts(b, ammoT, a.x, a.y + a.r + 3, '#ffffff', 'center', '#202030');
        if (G.mv) { b.globalAlpha = 0.45; b.strokeStyle = '#fbf3dc'; b.beginPath(); b.arc(G.mv.cx, G.mv.cy, 22, 0, TAU); b.stroke(); b.fillStyle = '#fbf3dc'; b.beginPath(); b.arc(G.mv.x, G.mv.y, 7, 0, TAU); b.fill(); b.globalAlpha = 1; }
        else if (G.t < 20) ts(b, 'DRAG HERE TO MOVE', px + 6, py + ph - 14, 'rgba(255,255,255,.8)', 'left', '#202030');
      } else { ts(b, g.n + '  ' + ammoT, px + 6, py + ph - 10, '#ffffff', 'left', '#202030'); if (G.mouse) { const [mx2, my2] = G.mouse; b.fillStyle = '#ffffff'; b.fillRect(Math.round(mx2) - 3, Math.round(my2), 2, 1); b.fillRect(Math.round(mx2) + 2, Math.round(my2), 2, 1); b.fillRect(Math.round(mx2), Math.round(my2) - 3, 1, 2); b.fillRect(Math.round(mx2), Math.round(my2) + 2, 1, 2); } if (G.t < 25) { if (pw < 230) { ts(b, 'WASD MOVE  CLICK SHOOT  E USE', px + pw / 2, py + ph - 27, 'rgba(255,255,255,.85)', 'center', '#202030'); ts(b, 'Q MED  R RELOAD  TAB BAG', px + pw / 2, py + ph - 20, 'rgba(255,255,255,.85)', 'center', '#202030'); } else ts(b, 'WASD MOVE  CLICK SHOOT  E USE  Q MED  R RELOAD  TAB BAG', px + pw / 2, py + ph - 20, 'rgba(255,255,255,.85)', 'center', '#202030'); } }
    }
    function drawBag(b) {
      const px = G.px, py = G.py, pw = G.pw, ph = G.ph, w = Math.min(pw - 10, 190), h = Math.min(ph - 20, 40 + 12 * 12 + 30), x = px + (pw - w) / 2, y = py + (ph - h) / 2; G.menu = [];
      win(b, x, y, w, h); tx(b, 'BACKPACK', x + 8, y + 7, '#283048'); const val = me.inv.filter(c => c < 100).reduce((a, c) => a + iVal(c), 0); tx(b, val + ' CR', x + w - 8, y + 7, '#a06010', 'right');
      ts(b, 'TAP AN ITEM TO DROP IT', x + 8, y + 18, '#8890a8');
      me.inv.forEach((c, i) => { const r = { x: x + 6, y: y + 27 + i * 12, w: w - 12, h: 11, fn: () => dropItem(i) }; b.fillStyle = i % 2 ? '#f3e8c8' : '#fbf3dc'; b.fillRect(r.x, r.y, r.w, r.h); b.fillStyle = iCol(c); b.fillRect(r.x + 2, r.y + 3, 5, 5); tx(b, iName(c), r.x + 10, r.y + 2, '#283048'); tx(b, iVal(c) + '', r.x + r.w - 2, r.y + 2, '#a06010', 'right'); G.menu.push(r); });
      if (!me.inv.length) tx(b, 'NOTHING YET', x + w / 2, y + 40, '#8890a8', 'center');
      ts(b, 'BANDAGES ' + me.band + '  CELLS ' + me.cells + '  AMMO ' + me.ammo, x + w / 2, y + h - 31, '#283048', 'center');
      btn(b, { x: x + w / 2 - 30, y: y + h - 21, w: 60, h: 15, fn: () => { G.bag = false; } }, 'CLOSE');
    }
    function drawResult(b) {
      const R = result, px = G.px, py = G.py, pw = G.pw, ph = G.ph, w = Math.min(pw - 10, 200), n = Math.min(8, R.items.length), h = 92 + n * 10, x = px + (pw - w) / 2, y = py + Math.max(6, (ph - h) / 2); G.menu = [];
      win(b, x, y, w, h); tx(b, R.ok ? 'EXTRACTED!' : 'RAID FAILED', x + w / 2, y + 8, R.ok ? '#208040' : '#c03030', 'center', 2); ts(b, R.why, x + w / 2, y + 27, '#606880', 'center');
      R.items.slice(0, 8).forEach((c, i) => { tx(b, iName(c), x + 10, y + 38 + i * 10, R.ok ? '#283048' : '#a0a0b0'); tx(b, c < 100 ? iVal(c) + '' : 'GUN', x + w - 10, y + 38 + i * 10, R.ok ? '#a06010' : '#a0a0b0', 'right'); });
      if (R.items.length > 8) tx(b, '+' + (R.items.length - 8) + ' MORE', x + 10, y + 38 + n * 10 - 2, '#606880');
      const yy = y + 42 + n * 10; (R.ok ? tx : ts)(b, R.ok ? '+' + R.val + ' CREDITS' : (R.items.length ? 'YOUR LOOT WAS LEFT BEHIND' : 'NOTHING LOST BUT TIME'), x + w / 2, yy, R.ok ? '#a06010' : '#c03030', 'center');
      if (!R.ok && R.lost) ts(b, 'LOST YOUR ' + R.lost, x + w / 2, yy + 11, '#c03030', 'center');
      const bw = 70; if (!net) btn(b, { x: x + w / 2 - bw / 2, y: y + h - 22, w: bw, h: 16, fn: leaveRaidSolo }, 'CONTINUE');
      else btn(b, { x: x + w / 2 - bw / 2, y: y + h - 22, w: bw, h: 16, fn: () => { result.closed = true; } }, 'SPECTATE');
    }
    function drawOver(b) {
      const px = G.px, py = G.py, pw = G.pw, ph = G.ph, L = mpOver.L, w = Math.min(pw - 10, 190), h = 70 + L.length * 10, x = px + (pw - w) / 2, y = py + (ph - h) / 2; G.menu = [];
      win(b, x, y, w, h); tx(b, 'RAID OVER', x + w / 2, y + 8, '#283048', 'center', 2);
      L.forEach((e, i) => { tx(b, String(e[0]).slice(0, 10), x + 10, y + 28 + i * 10, '#283048'); tx(b, e[1] ? 'EXTRACTED' : 'DOWNED', x + w - 10, y + 28 + i * 10, e[1] ? '#208040' : '#c03030', 'right'); });
      if (net && net.host) { btn(b, { x: x + 8, y: y + h - 22, w: w / 2 - 12, h: 16, fn: () => self.mpRematch() }, 'NEXT RAID'); btn(b, { x: x + w / 2 + 4, y: y + h - 22, w: w / 2 - 12, h: 16, fn: () => self.mpToLobby() }, 'LOBBY'); }
      else { ts(b, 'WAITING FOR THE HOST', x + w / 2, y + h - 29, '#606880', 'center'); btn(b, { x: x + w / 2 - 30, y: y + h - 20, w: 60, h: 14, fn: () => { try { NET.leave(); } catch (_) {} stop(); } }, 'LEAVE'); }
    }
    /* ---------- drawing: the burrow ---------- */
    function hubBg() {
      if (G.hubBg) return G.hubBg; const [o, c] = cv(G.bw, G.bh), R = mulberry(9); c.fillStyle = '#2a2238'; c.fillRect(0, 0, G.bw, G.bh);
      for (let y = 0; y < G.bh; y += 8) for (let x = (y / 8) % 2 ? -6 : 0; x < G.bw; x += 12) { c.fillStyle = R() < 0.5 ? '#362c48' : '#30283f'; c.fillRect(x + 1, y + 1, 10, 6); c.fillStyle = '#40365a'; c.fillRect(x + 1, y + 1, 10, 1); }
      const fy = Math.round(G.py + G.ph - 24); c.fillStyle = '#4a3a2a'; c.fillRect(0, fy, G.bw, G.bh - fy); for (let x = 0; x < G.bw; x += 8) { c.fillStyle = (x / 8) % 2 ? '#5a4632' : '#524030'; c.fillRect(x, fy, 8, 3); }
      const lx = Math.round(G.px + G.pw / 2); c.fillStyle = '#5a606c'; c.fillRect(lx - 22, 0, 3, fy); c.fillRect(lx + 19, 0, 3, fy); c.fillStyle = '#3a3e48'; for (let y = 0; y < fy; y += 6) { c.fillRect(lx - 22, y, 3, 1); c.fillRect(lx + 19, y, 3, 1); }
      c.fillStyle = '#707888'; c.fillRect(lx - 19, fy - 6, 38, 6); c.fillStyle = '#e0c020'; for (let x = lx - 19; x < lx + 19; x += 6) c.fillRect(x, fy - 6, 3, 2); c.fillStyle = '#a0a8b8'; c.fillRect(lx - 1, 0, 2, fy - 6);
      G.hubBg = o; return o;
    }
    function drawHub(b) {
      const px = G.px, py = G.py, pw = G.pw, ph = G.ph; G.menu = []; b.drawImage(hubBg(), 0, 0);
      [0.12, 0.88].forEach((k, i) => { const x = Math.round(px + pw * k), y = Math.round(py + ph - 44), fl = 0.8 + 0.2 * Math.sin(G.t * 9 + i * 3) * Math.sin(G.t * 5.3 + i); b.globalAlpha = 0.18 * fl; b.fillStyle = '#ffc060'; b.beginPath(); b.arc(x, y - 6, 22, 0, TAU); b.fill(); b.globalAlpha = 1; b.fillStyle = '#3a2a1a'; b.fillRect(x - 1, y - 2, 2, 22); b.fillStyle = '#ffd070'; b.fillRect(x - 2, y - 8, 4, 5); b.fillStyle = '#fff4c0'; b.fillRect(x - 1, y - 7, 2, 3); });
      const cw = Math.min(pw - 10, 200), x = Math.round(px + (pw - cw) / 2); let y = Math.round(py + 8);
      if (G.scr === 'hub') {
        tx(b, 'HATCH RUN', px + pw / 2, y, '#ffd060', 'center', 2, '#5a2010'); y += 18; ts(b, 'RAID THE SURFACE. GET OUT ALIVE.', px + pw / 2, y, '#d8c8f0', 'center', '#1a1428'); y += 10;
        win(b, x, y, cw, 36); b.fillStyle = '#e0b020'; b.fillRect(x + 8, y + 7, 5, 5); b.fillStyle = '#fff0a0'; b.fillRect(x + 9, y + 8, 2, 2); tx(b, SV.cr + ' CREDITS', x + 17, y + 7, '#283048'); ts(b, 'RAIDS ' + SV.raids + '  OUT ' + SV.ex, x + cw - 8, y + 8, '#606880', 'right');
        ts(b, 'KIT: ' + GUNS[SV.guns[SV.gun] ? SV.gun : 'pea'].n, x + 8, y + 19, '#283048'); ts(b, 'BANDAGES ' + Math.min(SV.band, 4) + '  CELLS ' + Math.min(SV.cells, 3) + '  AMMO ' + Math.max(Math.min(SV.ammo, 240), SV.gun === 'pea' ? 60 : 0), x + 8, y + 26, '#505878'); y += 40;
        const inL = typeof NET !== 'undefined' && NET.s && NET.s.kind === 'extract';
        const items = [['RAID VS BOTS', soloRaid], [inL ? 'LOBBY ' + NET.s.code + ' (' + NET.s.players.length + ')' : 'RAID WITH FRIENDS', () => LOBBY.open(self)], ['FRIENDS: ' + (SV.mode ? 'FREE-FOR-ALL' : 'SQUAD'), () => { SV.mode = SV.mode ? 0 : 1; save(); }], ['LOADOUT', () => { G.scr = 'loadout'; G.sel = 0; }], ['TRADER', () => { G.scr = 'trader'; G.sel = 0; }]];
        const rh = 15, mh = items.length * rh + 8; win(b, x, y, cw, mh); G.sel = clamp(G.sel, 0, items.length - 1);
        items.forEach((it, i) => { const r = { x: x + 4, y: y + 4 + i * rh, w: cw - 8, h: rh - 1, fn: it[1] }; if (i === G.sel) { b.fillStyle = '#ffe28a'; b.fillRect(r.x, r.y, r.w, r.h); if (Math.floor(G.t * 3) % 2) { b.fillStyle = '#283048'; for (let k = 0; k < 4; k++) b.fillRect(r.x + 3 + k, r.y + 3 + k, 1, 7 - k * 2); } } tx(b, it[0], r.x + 12, r.y + 4, i < 2 ? '#283048' : '#505878'); G.menu.push(r); });
        G.items = items; y += mh + 4;
        if (y + 24 < py + ph - 30) { win(b, x, y, cw, 24, '#f0e6c8'); ts(b, SV.mode ? 'FREE-FOR-ALL: FRIENDS ARE RIVALS.' : 'SQUAD: FRIENDS FIGHT TOGETHER.', x + 8, y + 6, '#505878'); ts(b, 'DIE AND YOU LOSE WHAT YOU CARRY.', x + 8, y + 13, '#a04040'); }
      } else if (G.scr === 'loadout') {
        tx(b, 'LOADOUT', px + pw / 2, y, '#ffd060', 'center', 2, '#5a2010'); y += 20;
        const own = GORD.filter(g => SV.guns[g]), h = own.length * 14 + 10; win(b, x, y, cw, h);
        own.forEach((g, i) => { const r = { x: x + 4, y: y + 5 + i * 14, w: cw - 8, h: 13, fn: () => { SV.gun = g; save(); } }; if (SV.gun === g) { b.fillStyle = '#ffe28a'; b.fillRect(r.x, r.y, r.w, r.h); } tx(b, GUNS[g].n, r.x + 6, r.y + 3, '#283048'); tx(b, g === 'pea' ? 'FREE' : 'X' + SV.guns[g], r.x + r.w - 4, r.y + 3, '#606880', 'right'); G.menu.push(r); });
        y += h + 4; const g = GUNS[SV.guns[SV.gun] ? SV.gun : 'pea']; win(b, x, y, cw, 58);
        [['DAMAGE', g.dmg * g.pel / 54], ['FIRE RATE', g.rof / 10], ['RANGE', g.rng / 200], ['MAGAZINE', g.mag / 30]].forEach(([n, v], i) => { ts(b, n, x + 8, y + 8 + i * 11, '#283048'); b.fillStyle = '#d8d0b8'; b.fillRect(x + 72, y + 8 + i * 11, cw - 82, 5); b.fillStyle = '#d06030'; b.fillRect(x + 72, y + 8 + i * 11, Math.round((cw - 82) * clamp(v, 0.05, 1)), 5); });
        y += 62; win(b, x, y, cw, 26, '#f0e6c8'); ts(b, 'BRINGS ' + Math.min(SV.band, 4) + ' BANDAGES, ' + Math.min(SV.cells, 3) + ' CELLS', x + 8, y + 6, '#283048'); ts(b, 'AND ' + Math.max(Math.min(SV.ammo, 240), g === GUNS.pea ? 60 : 0) + ' AMMO. LOST IF YOU GO DOWN.', x + 8, y + 14, '#a04040');
        btn(b, { x: px + pw / 2 - 30, y: Math.min(py + ph - 22, y + 32), w: 60, h: 16, fn: () => { G.scr = 'hub'; G.sel = 3; } }, 'BACK');
      } else if (G.scr === 'trader') {
        tx(b, 'TRADER', px + pw / 2, y, '#ffd060', 'center', 2, '#5a2010'); y += 18; tx(b, SV.cr + ' CREDITS', px + pw / 2, y, '#ffe8a0', 'center', 1, '#1a1428'); y += 11;
        const buy = (cost, fn, nm) => () => { if (SV.cr < cost) { toast('NOT ENOUGH CREDITS'); sfx(150, 0.08, 0.04, 'square'); return; } SV.cr -= cost; fn(); save(); toast('BOUGHT ' + nm); sfx(990, 0.06, 0.04, 'square'); };
        const rows = GORD.filter(g => g !== 'pea').map(g => [GUNS[g].n, GUNS[g].cost, buy(GUNS[g].cost, () => SV.guns[g] = (SV.guns[g] || 0) + 1, GUNS[g].n), SV.guns[g] || 0]).concat([['BANDAGE', 60, buy(60, () => SV.band++, 'BANDAGE'), SV.band], ['SHIELD CELL', 90, buy(90, () => SV.cells++, 'SHIELD CELL'), SV.cells], ['AMMO +60', 40, buy(40, () => SV.ammo += 60, 'AMMO'), SV.ammo]]);
        const h = rows.length * 14 + 10; win(b, x, y, cw, h);
        rows.forEach((rw, i) => { const r = { x: x + 4, y: y + 5 + i * 14, w: cw - 8, h: 13, fn: rw[2] }; b.fillStyle = i % 2 ? '#f3e8c8' : '#fbf3dc'; b.fillRect(r.x, r.y, r.w, r.h); tx(b, rw[0], r.x + 6, r.y + 3, '#283048'); ts(b, 'HAVE ' + rw[3], r.x + r.w - 34, r.y + 4, '#8890a8', 'right'); tx(b, rw[1] + '', r.x + r.w - 4, r.y + 3, SV.cr >= rw[1] ? '#a06010' : '#c0a0a0', 'right'); G.menu.push(r); });
        y += h + 4; btn(b, { x: px + pw / 2 - 30, y: Math.min(py + ph - 22, y + 2), w: 60, h: 16, fn: () => { G.scr = 'hub'; G.sel = 4; } }, 'BACK');
      }
      if (G.toast && G.toast.t > 0) { const w2 = swid(G.toast.s) + 14; win(b, px + (pw - w2) / 2, py + ph - 40, w2, 13); ts(b, G.toast.s, px + pw / 2, py + ph - 36, '#283048', 'center'); }
      ts(b, 'A GREG PAUL PRODUCTION', px + pw / 2, py + ph - 9, 'rgba(255,255,255,.4)', 'center');
    }
    /* ---------- the game object ---------- */
    self = Object.assign({
      sk, hold: true, noVeil: true, title: 'Hatch Run', how: 'Raid the surface, loot what you can, get to a hatch before the sweep.',
      state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
      mp: true, mpKind: 'extract', mpMin: 2, mpSub: 'squad or free-for-all, up to 6 raiders', mpNote: 'Rival bot raiders and machines fill the map. Everyone brings their own kit and keeps what they extract. Pick SQUAD or FREE-FOR-ALL in the Burrow before you make the lobby.',
      layout() { lay(); },
      reset() { if (G.scr !== 'raid') G.scr = G.scr || 'hub'; },
      enter() { lay(); },
      bind(c) {
        G.cvs = c; c.addEventListener('pointerdown', e => { try { c.setPointerCapture && c.setPointerCapture(e.pointerId); } catch (_) {} pDown(e); });
        c.addEventListener('pointermove', pMove); c.addEventListener('pointerup', pUp); c.addEventListener('pointercancel', pUp); c.addEventListener('contextmenu', e => e.preventDefault());
      },
      key(e) {
        const dn = e.type === 'keydown', code = e.code;
        if (G.scr !== 'raid') { if (!dn) return false; if (G.scr === 'hub' && G.items) { if (code === 'ArrowUp' || code === 'KeyW') { G.sel = (G.sel + G.items.length - 1) % G.items.length; return true; } if (code === 'ArrowDown' || code === 'KeyS') { G.sel = (G.sel + 1) % G.items.length; return true; } if (code === 'Enter' || code === 'Space') { G.items[G.sel][1](); return true; } } if (code === 'Escape' || code === 'Backspace') { G.scr = 'hub'; return true; } return false; }
        if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) { if (dn) G.keys.add(code); else G.keys.delete(code); G.lastMouse = true; return true; }
        if (!dn) return ['KeyE', 'KeyQ', 'KeyR', 'Tab', 'KeyB', 'Space'].includes(code);
        if (code === 'KeyE' || code === 'Space') { if (result && resT > 1.2 && !result.closed) { if (!net) leaveRaidSolo(); else result.closed = true; } else doUse(); return true; }
        if (code === 'KeyQ') { doMed(); return true; } if (code === 'KeyR') { doReload(); return true; } if (code === 'Tab' || code === 'KeyB') { if (inWorld(me)) G.bag = !G.bag; return true; } if (code === 'Escape') { G.bag = false; return true; }
        return false;
      },
      tick(dt) {
        G.t += dt; dt = Math.min(dt, 0.05); if (G.toast) G.toast.t -= dt;
        if (G.scr !== 'raid') return;
        readInput();
        tLeft -= dt; HAT.forEach(h => h.open = tLeft <= h.at);
        if (isHost()) { localTick(dt); hostTick(dt); }
        else { for (const r of RR) if (r !== me && inWorld(r)) follow(r, dt); for (const m of MACH) { follow(m, dt); m.anim += dt; m.hurtT = Math.max(0, m.hurtT - dt); } stepBullets(dt, false); localTick(dt); }
        for (const f of FX) { f.t += dt; if (f.k === 'p') { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.92; f.vy *= 0.92; } } FX = FX.filter(f => f.k === 'p' ? f.t < f.life : f.t < 0.45);
        DN.forEach(n => n.t += dt); DN = DN.filter(n => n.t < 0.8); FEED.forEach(f => f.t += dt); FEED = FEED.filter(f => f.t < 6); msg.forEach(m => m.t += dt);
        if (me) { if (me.hp < G.lastHp - 0.5 && inWorld(me)) { hurtFlash = Math.min(1, hurtFlash + 0.5); buzz(25); } G.lastHp = me.hp; }
        hurtFlash = Math.max(0, hurtFlash - dt * 2.5); shakeT = Math.max(0, shakeT - dt);
        const f = camTarget(); if (f) { const tx0 = f.x - (G.px + G.pw / 2), ty0 = f.y - 8 - (G.py + G.ph * 0.46); const mxX = Math.max(0, MW * T - G.bw), mxY = Math.max(0, MH * T - G.bh); camX += (clamp(tx0, 0, mxX) - camX) * Math.min(1, dt * 9); camY += (clamp(ty0, 0, mxY) - camY) * Math.min(1, dt * 9); }
        if (result) resT += dt; if (mpOver) mpOver.t += dt;
        this.score = SV.ex;
      },
      draw() {
        lay(); const b = bufc(), c = this.ctx; b.imageSmoothingEnabled = false;
        if (G.scr === 'raid' && MAP) {
          const sx = shakeT > 0 ? Math.round((Math.random() - 0.5) * 4 * shakeT * 4) : 0, sy = shakeT > 0 ? Math.round((Math.random() - 0.5) * 4 * shakeT * 4) : 0;
          camX += sx; camY += sy; drawWorld(b); camX -= sx; camY -= sy; drawHUD(b);
          if (G.bag && inWorld(me)) drawBag(b); else if (mpOver && mpOver.t > 0.6) drawOver(b); else if (result && resT > 1.2 && !result.closed) drawResult(b);
        } else drawHub(b);
        c.save(); c.imageSmoothingEnabled = false; c.drawImage(G.buf, 0, 0, G.bw, G.bh, -this.ox, -this.oy, G.bw * G.s, G.bh * G.s); c.restore();
      },
      mpHostStart(players) {
        const n = ((net && net.n) || 0) + 1, list = players.slice(0, 6).map(p => [p.id, (String(p.name || 'RAIDER').toUpperCase().replace(/[^A-Z0-9 ]/g, '').trim().slice(0, 10)) || 'RAIDER']);
        if (G.scr === 'raid' && me && inWorld(me) && !result) finishLocal(false, 'LEFT THE RAID');
        const data = { n, seed: (Math.random() * 1e9) | 0, mode: SV.mode ? 1 : 0, list }; begin(data, 'h'); return data;
      },
      mpClientStart(data, id) { if (G.scr === 'raid' && me && inWorld(me) && !result) finishLocal(false, 'LEFT THE RAID'); begin(data, id); },
      mpRematch() { if (net && net.host && NET.s) { const d = this.mpHostStart(NET.s.players); if (d) NET.start(d); } },
      mpToLobby() { if (net && net.host && NET.s) { try { NET.toLobby(); } catch (_) {} } stop(); LOBBY.open(this); },
      mpMsg(from, d) { if (!net || !d || typeof d !== 'object' || d.n !== net.n) return; if (net.host) hostMsg(from, d); else clientMsg(d); },
      mpLeft(id) { if (!net || !net.host) return; const r = RR.find(q => q.pid === id); if (r) { r.human = false; r.pid = null; if (inWorld(r)) { r.bot = true; r.goal = null; r.inv = r.inv || []; } } },
      mpLobby() { stop(); },
      mpEnd(reason) { stop(); if (reason) toast(String(reason).toUpperCase().replace(/[^A-Z0-9 .!?']/g, '').slice(0, 34)); },
      _dbg: { G, get RR() { return RR; }, get MACH() { return MACH; }, get me() { return me; }, get BAGS() { return BAGS; }, get CONT() { return CONT; }, get HAT() { return HAT; }, get tLeft() { return tLeft; }, set tLeft(v) { tLeft = v; }, get net() { return net; }, get result() { return result; }, get mpOver() { return mpOver; }, SV, soloRaid, startRaid, gen, nearUse, doUse, bfs, get MAP() { return MAP; } },
    }, MIX);
    return self;
  }
  skin('hatchrun', { bg: ['#2a2238', '#1a1428'], pat: 'none', patc: 'rgba(0,0,0,0)', fg: '#fbf3dc', dim: '#a898c8', panel: '#fbf3dc', pfg: '#283048', dark: true, line: '#8aa0d8', lw: 0, r: 4, pal: ['#d06030', '#ffd060', '#60b0ff', '#80ffc0'], good: '#80ffc0', bad: '#ff6060', font: '"Press Start 2P",monospace', fw: 400, fs: 0.62, mono: '"Silkscreen",monospace', mw: 400, ms: 1, veil: 'rgba(26,20,40,.8)', vfg: '#fbf3dc', slide: '#1a1428', sbgc: '#1a1428', sfg: '#fbf3dc', sdim: '#a898c8', stag: '#ffd060', tsize: 22, tfw: 400, tls: '0', frame: '' });
  NEW_SLIDES.push(mk(makeHatch(SKINS.hatchrun), 'Hatch Run', SKINS.hatchrun, 'A pixel-art extraction raid. Leave the Burrow, loot the surface, dodge machines and rival raiders, and get to a hatch before the sweep. Die and you drop everything. Solo vs bots or raid with friends.', '#extraction #pvpve #pixelart #multiplayer', 21.4e9, 5.2e9, 3.9e9, 'extract'));
